import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppSession = {
  userId: string;
  email: string;
};

/**
 * Comprueba la sesión de Supabase y devuelve el usuario verificado.
 * Si no hay sesión válida, redirige al login.
 */
export async function getAppSession(): Promise<AppSession> {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/login");
  }

  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
  };
}
