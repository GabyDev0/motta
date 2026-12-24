"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getPasswordRequirements } from "@/lib/password";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuthActionResult } from "@/lib/auth-types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getFormValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function getSupabaseClient() {
  try {
    return await createSupabaseServerClient();
  } catch {
    return null;
  }
}

function mapLoginError(code: string | undefined): string {
  switch (code) {
    case "invalid_credentials":
    case "user_not_found":
    case "validation_failed":
      return "Correo o clave incorrectos.";
    case "email_not_confirmed":
      return "Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Demasiados intentos. Espera unos minutos antes de volver a intentarlo.";
    case "user_banned":
      return "Tu cuenta está suspendida.";
    case "email_address_invalid":
      return "Ingresa un correo electrónico válido.";
    default:
      return "No pudimos iniciar sesión. Inténtalo de nuevo.";
  }
}

function mapSignupError(code: string | undefined): string {
  switch (code) {
    case "email_exists":
    case "user_already_exists":
      return "Ya existe una cuenta con ese correo. Inicia sesión.";
    case "weak_password":
      return "La contraseña no cumple los requisitos de seguridad.";
    case "email_address_invalid":
      return "Ingresa un correo electrónico válido.";
    case "email_address_not_authorized":
      return "Ese correo no está autorizado para registrarse.";
    case "signup_disabled":
      return "El registro está deshabilitado en este momento.";
    case "email_provider_disabled":
      return "El registro con correo no está habilitado.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Se alcanzó el límite de intentos. Espera unos minutos antes de intentarlo de nuevo.";
    case "captcha_failed":
      return "No pudimos verificar la solicitud. Inténtalo de nuevo.";
    default:
      return "No pudimos crear tu cuenta. Inténtalo de nuevo.";
  }
}

function mapGoogleError(code: string | undefined): string {
  switch (code) {
    case "provider_disabled":
    case "oauth_provider_not_supported":
      return "El inicio de sesión con Google no está disponible en este momento.";
    case "over_request_rate_limit":
      return "Demasiados intentos. Espera unos minutos antes de volver a intentarlo.";
    default:
      return "No pudimos iniciar sesión con Google. Inténtalo de nuevo.";
  }
}

async function getAuthOrigin(): Promise<string | null> {
  const configuredOrigin =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL;

  if (configuredOrigin) {
    return configuredOrigin.replace(/\/$/, "");
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin");

  if (origin && origin !== "null") {
    return origin;
  }

  const forwardedHost = headerStore.get("x-forwarded-host");
  const host = forwardedHost ?? headerStore.get("host");

  if (!host) {
    return null;
  }

  const forwardedProto = headerStore.get("x-forwarded-proto");
  const protocol =
    forwardedProto?.split(",")[0]?.trim() ||
    (process.env.NODE_ENV === "development" ? "http" : "https");

  return `${protocol}://${host.split(",")[0]?.trim()}`;
}

async function startGoogleOAuth(): Promise<AuthActionResult> {
  const supabase = await getSupabaseClient();

  if (!supabase) {
    return { ok: false, message: "El servicio de autenticación no está disponible." };
  }

  const origin = await getAuthOrigin();

  if (!origin) {
    return {
      ok: false,
      message: "No pudimos preparar el inicio de sesión con Google. Inténtalo de nuevo.",
    };
  }

  let oauthUrl: string | null = null;

  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      return { ok: false, message: mapGoogleError(error.code) };
    }

    oauthUrl = data.url ?? null;
  } catch {
    return {
      ok: false,
      message: "No pudimos conectar con Google. Inténtalo de nuevo en unos minutos.",
    };
  }

  if (!oauthUrl) {
    return { ok: false, message: "No pudimos iniciar sesión con Google. Inténtalo de nuevo." };
  }

  redirect(oauthUrl);
}

/** Inicia sesión con correo y clave. */
export async function loginWithEmail(formData: FormData): Promise<AuthActionResult> {
  const email = getFormValue(formData, "email").trim();
  const password = getFormValue(formData, "password");

  if (!email || !password) {
    return { ok: false, message: "Ingresa tu correo y tu clave." };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, message: "Ingresa un correo electrónico válido." };
  }

  const supabase = await getSupabaseClient();

  if (!supabase) {
    return { ok: false, message: "El servicio de autenticación no está disponible." };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { ok: false, message: mapLoginError(error.code) };
    }

    if (!data.session) {
      return { ok: false, message: "No pudimos iniciar tu sesión. Inténtalo de nuevo." };
    }
  } catch {
    return {
      ok: false,
      message: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
    };
  }

  redirect("/app");
}

/** Inicia sesión con Google. */
export async function loginWithGoogle(): Promise<AuthActionResult> {
  return startGoogleOAuth();
}

/** Registra una cuenta con correo y clave. */
export async function registerWithEmail(formData: FormData): Promise<AuthActionResult> {
  const email = getFormValue(formData, "email").trim();
  const password = getFormValue(formData, "password");
  const confirmPassword = getFormValue(formData, "confirmPassword");

  if (!email) {
    return { ok: false, message: "Ingresa tu correo electrónico." };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, message: "Ingresa un correo electrónico válido." };
  }

  const requirements = getPasswordRequirements(password);

  if (!requirements.isValid) {
    return {
      ok: false,
      message:
        "La contraseña debe tener al menos 6 caracteres, una mayúscula y un número o carácter especial.",
    };
  }

  if (password !== confirmPassword) {
    return { ok: false, message: "Las contraseñas no coinciden." };
  }

  const supabase = await getSupabaseClient();

  if (!supabase) {
    return { ok: false, message: "El servicio de autenticación no está disponible." };
  }

  let hasSession = false;

  try {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return { ok: false, message: mapSignupError(error.code) };
    }

    hasSession = Boolean(data.session);
  } catch {
    return {
      ok: false,
      message: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
    };
  }

  if (hasSession) {
    redirect("/app");
  }

  return {
    ok: true,
    message: `Te enviamos un correo a ${email} para confirmar tu cuenta. Revisa tu bandeja de entrada y luego inicia sesión.`,
  };
}

/** Registra una cuenta con Google. */
export async function registerWithGoogle(): Promise<AuthActionResult> {
  return startGoogleOAuth();
}

/** Cierra la sesión actual y vuelve al login. */
export async function signOut(): Promise<void> {
  const supabase = await getSupabaseClient();

  if (supabase) {
    await supabase.auth.signOut({ scope: "local" });
  }

  redirect("/login");
}
