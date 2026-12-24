import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedOrigin = forwardedHost
    ? `${forwardedProto?.split(",")[0]?.trim() || requestUrl.protocol.replace(":", "")}://${forwardedHost.split(",")[0]?.trim()}`
    : null;
  const origin = forwardedOrigin ?? requestUrl.origin;

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        return NextResponse.redirect(new URL("/app", origin));
      }

      console.error("No se pudo intercambiar el código de Google:", error.message);
    } catch (error) {
      console.error("Error al procesar el callback de Google:", error);
    }
  }

  return NextResponse.redirect(new URL("/login?error=oauth", origin));
}
