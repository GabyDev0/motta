import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const PROFILE_STATUSES = [
  "Active",
  "Suspended",
  "Blocked",
  "PendingVerification",
] as const;

export type ProfileStatus = (typeof PROFILE_STATUSES)[number];

export type UserProfile = {
  userId: string;
  fullName: string | null;
  avatarUrl: string | null;
  status: ProfileStatus;
  updatedAt: string;
  phone: string | null;
  phoneVerify: boolean;
};

type UsernameRow = {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  status: string;
  updated_at: string;
  phone: string | null;
  phone_verify: boolean;
};

const PROFILE_COLUMNS = "user_id,full_name,avatar_url,status,updated_at,phone,phone_verify";

function isProfileStatus(value: unknown): value is ProfileStatus {
  return (
    typeof value === "string" &&
    (PROFILE_STATUSES as readonly string[]).includes(value)
  );
}

function mapProfile(row: UsernameRow): UserProfile {
  if (!isProfileStatus(row.status)) {
    throw new Error(`Estado de perfil inválido: ${String(row.status)}`);
  }

  return {
    userId: row.user_id,
    fullName: row.full_name?.trim() || null,
    avatarUrl: row.avatar_url?.trim() || null,
    status: row.status,
    updatedAt: row.updated_at,
    phone: row.phone?.trim() || null,
    phoneVerify: Boolean(row.phone_verify),
  };
}

/**
 * Devuelve el perfil de `username` para el usuario autenticado.
 * Si todavía no existe (cuenta recién verificada), la crea mediante el RPC
 * `create_user_profile`, que usa auth.uid(). Todas las operaciones usan el
 * cliente de la sesión, por lo que respetan las políticas RLS de la tabla.
 */
export async function getOrCreateUserProfile(userId: string): Promise<UserProfile> {
  await connection();

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("username")
    .select(PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (data) {
    return mapProfile(data as UsernameRow);
  }

  // La tabla no permite escrituras directas: la creación pasa por el RPC,
  // que necesita la sesión del usuario para resolver auth.uid().
  const { data: created, error: rpcError } = await supabase.rpc("create_user_profile");

  if (rpcError) {
    throw rpcError;
  }

  if (!created) {
    throw new Error("No se pudo crear el perfil del usuario.");
  }

  return mapProfile(created as UsernameRow);
}
