// Shared result for admin server actions: expected failures are returned, never thrown.
export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };
