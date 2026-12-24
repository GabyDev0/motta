import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ServerSupabaseClient = Awaited<
  ReturnType<typeof createSupabaseServerClient>
>;

export async function getServerActionUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  return {
    supabase,
    userId: data?.claims?.sub ?? null,
    claimsError: error,
  };
}
