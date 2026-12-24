export const PENDING_VERIFICATION_MESSAGE =
  "Verificación realizada correctamente. Espere a que atendamos su caso, suele tardar 12-24 horas.";

export type VerifyActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string };
