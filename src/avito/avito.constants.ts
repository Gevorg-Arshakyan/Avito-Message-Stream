export const AVITO_STATUS_EVENT = "status";

export type AvitoStatus =
  | "ok"
  | "auth_required"
  | "browser_restarting"
  | "browser_down";
