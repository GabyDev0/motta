type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

function getSupabaseUrl() {
  return process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
}

/**
 * Credenciales de Supabase para código de servidor.
 *
 * Para autenticar usuarios se usa la publishable key (la antigua anon key),
 * nunca la secret key, que queda reservada para tareas administrativas.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = getSupabaseUrl();
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    return null;
  }

  return { url, publishableKey };
}
