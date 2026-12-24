"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type PhoneUpdateResult = { ok: true } | { ok: false; message: string };

function getText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function updatePhone(formData: FormData): Promise<PhoneUpdateResult> {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const phone = getText(formData, "phone");
  const confirmPhone = getText(formData, "confirm_phone");

  if (!phone) {
    return { ok: false, message: "Ingresa tu número de teléfono." };
  }

  if (!confirmPhone) {
    return { ok: false, message: "Confirma tu número de teléfono." };
  }

  if (phone !== confirmPhone) {
    return { ok: false, message: "Los números de teléfono no coinciden." };
  }

  const digits = phone.replace(/\D/g, "");

  if (digits.length < 7 || digits.length > 15) {
    return { ok: false, message: "Ingresa un número de teléfono válido." };
  }

  const { error: updateError } = await supabase.rpc("update_phone", {
    p_phone: phone,
  });

  if (updateError) {
    console.error("No se pudo actualizar el teléfono:", updateError);
    return {
      ok: false,
      message: "No pudimos actualizar tu teléfono. Inténtalo de nuevo en unos minutos.",
    };
  }

  revalidatePath("/app");
  revalidatePath("/verify");
  revalidatePath("/verify/phone");

  return { ok: true };
}
