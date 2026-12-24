"use server";

import { FunctionsHttpError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  RIDER_PENDING_MESSAGE,
  type RiderActionResult,
} from "@/lib/rider";
import { getCurrentRider, type CurrentRider } from "@/lib/riders";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function getText(formData: FormData, name: string) {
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

function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Las fotos deben ser imágenes JPG, PNG o WebP.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Cada foto debe pesar menos de 4 MB.";
  }

  return null;
}

function getFunctionErrorDetail(body: string) {
  try {
    const parsed: unknown = JSON.parse(body);

    if (
      parsed &&
      typeof parsed === "object" &&
      "error" in parsed &&
      typeof (parsed as { error?: unknown }).error === "string"
    ) {
      return (parsed as { error: string }).error;
    }
  } catch {
    return null;
  }

  return null;
}

export async function submitRiderVerification(
  formData: FormData,
): Promise<RiderActionResult> {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const motorcycleBrand = getText(formData, "motorcycle_brand");
  const motorcycleModel = getText(formData, "motorcycle_model");
  const motorcycleColor = getText(formData, "motorcycle_color");
  const plateNumber = getText(formData, "plate_number");
  const motorcyclePhoto = getFile(formData, "motorcycle_photo_url");
  const platePhoto = getFile(formData, "plate_url");

  if (!motorcycleBrand) {
    return { ok: false, message: "Ingresa la marca de tu moto." };
  }

  if (!motorcycleModel) {
    return { ok: false, message: "Ingresa el modelo y año de tu moto." };
  }

  if (!motorcycleColor) {
    return { ok: false, message: "Ingresa el color de tu moto." };
  }

  if (!plateNumber) {
    return { ok: false, message: "Ingresa el número de placa de tu moto." };
  }

  if (motorcycleBrand.length > 100 || motorcycleModel.length > 100 || motorcycleColor.length > 100) {
    return { ok: false, message: "Revisa los datos de tu moto; son demasiado largos." };
  }

  if (plateNumber.length > 20) {
    return { ok: false, message: "El número de placa es demasiado largo." };
  }

  if (!platePhoto) {
    return { ok: false, message: "Falta la foto de la placa." };
  }

  const platePhotoError = validateImage(platePhoto);
  if (platePhotoError) {
    return { ok: false, message: platePhotoError };
  }

  if (!motorcyclePhoto) {
    return { ok: false, message: "Falta la foto de tu moto." };
  }

  const motorcyclePhotoError = validateImage(motorcyclePhoto);
  if (motorcyclePhotoError) {
    return { ok: false, message: motorcyclePhotoError };
  }

  const { data: profile, error: profileError } = await supabase
    .from("username")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("No se pudo leer el perfil para verificar al rider:", profileError);
    return { ok: false, message: "No pudimos validar tu cuenta. Inténtalo de nuevo." };
  }

  if (!profile) {
    return { ok: false, message: "No pudimos validar tu cuenta. Inténtalo de nuevo." };
  }

  if (profile.status === "Suspended" || profile.status === "Blocked") {
    return {
      ok: false,
      message: "Tu cuenta no está habilitada para solicitar ser rider.",
    };
  }

  if (profile.status !== "Active") {
    return {
      ok: false,
      message: "Primero debes verificar tu cuenta para poder solicitar ser rider.",
    };
  }

  let currentRider: CurrentRider | null = null;

  try {
    currentRider = await getCurrentRider(userId);
  } catch (error) {
    console.error("No se pudo comprobar el rider actual:", error);
    return { ok: false, message: "No pudimos comprobar tu cuenta de rider. Inténtalo de nuevo." };
  }

  if (currentRider) {
    if (currentRider.status === "PendingVerification") {
      return { ok: true, message: RIDER_PENDING_MESSAGE };
    }

    return { ok: false, message: "Ya tienes una cuenta de rider registrada." };
  }

  const payload = new FormData();
  payload.set("motorcycle_brand", motorcycleBrand);
  payload.set("motorcycle_model", motorcycleModel);
  payload.set("motorcycle_color", motorcycleColor);
  payload.set("plate_number", plateNumber);
  payload.set("motorcycle_photo_url", motorcyclePhoto, motorcyclePhoto.name || "moto.jpg");
  payload.set("plate_url", platePhoto, platePhoto.name || "placa.jpg");

  try {
    const { error: functionError } = await supabase.functions.invoke("verify_rider", {
      body: payload,
    });

    if (functionError) {
      if (functionError instanceof FunctionsHttpError) {
        const status = functionError.context.status;
        const body = await functionError.context.text();
        const detail = getFunctionErrorDetail(body);

        console.error("verify_rider:", status, body);

        if (status === 409) {
          return { ok: true, message: RIDER_PENDING_MESSAGE };
        }

        if (status === 400 && detail) {
          return { ok: false, message: detail };
        }
      } else {
        console.error("verify_rider:", functionError);
      }

      return {
        ok: false,
        message: "No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
      };
    }
  } catch (error) {
    console.error("Error al invocar verify_rider:", error);
    return {
      ok: false,
      message: "No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
    };
  }

  revalidatePath("/rider");
  revalidatePath("/rider/verify");

  return { ok: true, message: RIDER_PENDING_MESSAGE };
}
