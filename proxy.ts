import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

const PUBLIC_ROUTES = new Set(["/", "/login", "/signup"]);
const PROTECTED_PREFIXES = ["/app", "/verify", "/rider", "/searchrider", "/trip"];

function isProtectedRoute(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function redirectWithAuthCookies(
  url: URL,
  response: NextResponse,
  authHeaders: Record<string, string>,
) {
  const redirectResponse = NextResponse.redirect(url);

  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  Object.entries(authHeaders).forEach(([key, value]) => {
    redirectResponse.headers.set(key, value);
  });

  return redirectResponse;
}

/**
 * Si el usuario tiene una sesión válida de Supabase y entra en la portada,
 * el login o el signup, lo enviamos a /app. En cualquier otro caso dejamos
 * pasar la petición y devolvemos las cookies que Supabase haya refrescado.
 */
export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig();

  // Sin credenciales no hay sesión que comprobar; así las rutas no se rompen.
  if (!config) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });
  const authHeaders: Record<string, string> = {};

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));

        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );

        Object.assign(authHeaders, headers);
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value),
        );
      },
    },
  });

  // No ejecutes código entre createServerClient y getClaims(): el refresco
  // de la sesión debe resolverse antes de construir la respuesta.
  const { data, error } = await supabase.auth.getClaims();
  const pathname = request.nextUrl.pathname;
  const isAuthenticated = !error && Boolean(data?.claims);

  if (isAuthenticated && PUBLIC_ROUTES.has(pathname)) {
    return redirectWithAuthCookies(
      new URL("/app", request.url),
      supabaseResponse,
      authHeaders,
    );
  }

  if (!isAuthenticated && isProtectedRoute(pathname)) {
    return redirectWithAuthCookies(
      new URL("/login", request.url),
      supabaseResponse,
      authHeaders,
    );
  }

  return supabaseResponse;
}

export const config = {
  // Refresca la sesión de Supabase en las rutas autenticadas.
  matcher: [
    "/",
    "/login",
    "/signup",
    "/app",
    "/verify",
    "/verify/:path*",
    "/rider",
    "/rider/:path*",
    "/searchrider",
    "/searchrider/:path*",
    "/trip",
    "/trip/:path*",
  ],
};
