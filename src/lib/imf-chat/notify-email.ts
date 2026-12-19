// IFDO-EMAIL-1219: the optional notify email on the letter chat. Pure, no I/O.
// The whole email path (template email at submit, custom letter on release) stays behind
// IMF_EMAIL_FLOW=1, which is OFF unless set, so nothing is collected or sent until Control turns it on.
import type { FlagEnv } from "./flags";

export const emailFlowOn = (env: FlagEnv): boolean => env.IMF_EMAIL_FLOW?.trim() === "1";

const SHAPE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Returns the trimmed, lower-cased address, or null when it is not a plausible email.
// Same rule as the notify_email check constraint in the migration (length 6 to 254, one @, a dot).
export const cleanNotifyEmail = (raw: unknown): string | null => {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase();
  if (v.length < 6 || v.length > 254) return null;
  return SHAPE.test(v) ? v : null;
};

// The create action's rule. Flag off: input ignored, nothing stored. Flag on: absent or blank = no email;
// a value that is not plausible = refused (ok false), so the visitor is asked again, never stored.
export const notifyEmailField = (env: FlagEnv, raw: unknown): { ok: true; email: string | null } | { ok: false } => {
  if (!emailFlowOn(env)) return { ok: true, email: null };
  if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) return { ok: true, email: null };
  const email = cleanNotifyEmail(raw);
  return email ? { ok: true, email } : { ok: false };
};
