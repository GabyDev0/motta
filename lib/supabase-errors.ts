export function logSupabaseError(context: string, error: unknown) {
  const record =
    error && typeof error === "object"
      ? (error as { code?: unknown; message?: unknown })
      : null;
  const code = typeof record?.code === "string" ? record.code : null;
  const message = record?.message ?? error;

  if (code === "42501") {
    console.error(`${context} [42501]:`, message);
    return;
  }

  console.error(`${context}${code ? ` [${code}]` : ""}:`, message);
}
