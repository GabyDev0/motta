export const RIDER_PENDING_MESSAGE =
  "Tu solicitud para ser rider está en revisión. El proceso puede tardar desde unas pocas horas hasta varios días.";

export type RiderActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string };
