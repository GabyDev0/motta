import { PROFILE_STATUSES, type ProfileStatus } from "@/lib/profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentRider = {
  status: ProfileStatus;
  motorcycleBrand: string | null;
  motorcycleModel: string | null;
  motorcycleColor: string | null;
  plateNumber: string | null;
  ratingAvg: number | null;
  ratingCount: number | null;
  lastPage: string | null;
  debt: number | null;
};

function toNullableString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function toNullableNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

export async function getCurrentRider(userId: string): Promise<CurrentRider | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("riders")
    .select(
      "status, motorcycle_brand, motorcycle_model, motorcycle_color, plate_number, rating_avg, rating_count, last_page, debt",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const status = data.status;

  if (
    typeof status !== "string" ||
    !(PROFILE_STATUSES as readonly string[]).includes(status)
  ) {
    throw new Error(`Estado de rider inválido: ${String(status)}`);
  }

  return {
    status: status as ProfileStatus,
    motorcycleBrand: toNullableString(data.motorcycle_brand),
    motorcycleModel: toNullableString(data.motorcycle_model),
    motorcycleColor: toNullableString(data.motorcycle_color),
    plateNumber: toNullableString(data.plate_number),
    ratingAvg: toNullableNumber(data.rating_avg),
    ratingCount: toNullableNumber(data.rating_count),
    lastPage: toNullableString(data.last_page),
    debt: toNullableNumber(data.debt),
  };
}
