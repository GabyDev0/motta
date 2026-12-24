"use server";
import { FunctionsHttpError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PENDING_VERIFICATION_MESSAGE,
  type VerifyActionResult,
} from "@/lib/verify";

const CI_PATTERN = /^\d{5,10}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getFile(formData: FormData, name: string): File | null {
  const value = formData.get(name);

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  return value;
}

function isValidDateOfBirth(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date.getTime() <= Date.now()
  );
}

function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Las fotos deben ser imágenes JPG, PNG o WebP.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Cada foto debe pesar menos de 4 MB.";
  }

  return null;
}

export async function submitVerification(formData: FormData): Promise<VerifyActionResult> {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const ci = getText(formData, "ci");
  const fullName = getText(formData, "full_name");
  const dateOfBirth = getText(formData, "date_of_birth");
  const ciImage = getFile(formData, "ci_image");
  const faceImage = getFile(formData, "face_image");

  if (!CI_PATTERN.test(ci)) {
    return {
      ok: false,
      message: "Ingresa una cédula válida (solo números, entre 5 y 10 dígitos).",
    };
  }

  if (!fullName) {
    return { ok: false, message: "Ingresa tu nombre completo." };
  }

  if (fullName.length > 150) {
    return { ok: false, message: "El nombre completo es demasiado largo." };
  }

  if (!isValidDateOfBirth(dateOfBirth)) {
    return { ok: false, message: "Ingresa una fecha de nacimiento válida." };
  }

  if (!ciImage) {
    return { ok: false, message: "Falta la foto de tu cédula." };
  }

  const ciImageError = validateImage(ciImage);
  if (ciImageError) {
    return { ok: false, message: ciImageError };
  }

  if (!faceImage) {
    return { ok: false, message: "Falta la foto de tu rostro." };
  }

  const faceImageError = validateImage(faceImage);
  if (faceImageError) {
    return { ok: false, message: faceImageError };
  }

  const { data: profile, error: profileError } = await supabase
    .from("username")
    .select("phone, status")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("No se pudo leer el perfil para verificar:", profileError);
    return { ok: false, message: "No pudimos validar tu cuenta. Inténtalo de nuevo." };
  }

  if (!profile?.phone) {
    return {
      ok: false,
      message: "Primero debes registrar tu teléfono para poder verificar tu identidad.",
    };
  }

  if (profile.status === "Suspended" || profile.status === "Blocked") {
    return {
      ok: false,
      message: "Tu cuenta no está habilitada para enviar una verificación.",
    };
  }

  const { data: pendingData, error: pendingError } = await supabase.rpc("is_pending_verify");

  if (pendingError) {
    console.error("No se pudo comprobar la verificación pendiente:", pendingError);
    return { ok: false, message: "No pudimos comprobar tu verificación. Inténtalo de nuevo." };
  }

  if (pendingData === true) {
    return { ok: true, message: PENDING_VERIFICATION_MESSAGE };
  }

  if (pendingData === false && profile.status === "Active") {
    return { ok: false, message: "Tu identidad ya está verificada." };
  }

  const payload = new FormData();
  payload.set("ci", ci);
  payload.set("full_name", fullName);
  payload.set("date_of_birth", dateOfBirth);
  payload.set("ci_image", ciImage, ciImage.name || "ci_image.jpg");
  payload.set("face_image", faceImage, faceImage.name || "face_image.jpg");

  try {
    const { error: functionError } = await supabase.functions.invoke("verify_user", {
      body: payload,
    });

    if (functionError) {
      if (functionError instanceof FunctionsHttpError) {
        const body = await functionError.context.text();
        console.error("verify_user:", functionError.context.status, body);
      } else {
        console.error("verify_user:", functionError);
      }
      return {
        ok: false,
        message: "No pudimos enviar tu verificación. Inténtalo de nuevo en unos minutos.",
      };
    }
  } catch (error) {
    console.error("Error al invocar verify_user:", error);
    return {
      ok: false,
      message: "No pudimos enviar tu verificación. Inténtalo de nuevo en unos minutos.",
    };
  }

  revalidatePath("/verify");

  return { ok: true, message: PENDING_VERIFICATION_MESSAGE };
}
