/**
 * PostHog-only capture events (MAX-DATA-NO-COOKIES ruling).
 * Fixed props only: no typed values, no letter text, no email/state/issue/message.
 */
import posthog from "posthog-js";

export const EVENT_NAMES = {
  letterOpened: "letter_opened",
  letterCopied: "letter_copied",
  intakeStarted: "intake_started",
  intakeSubmitted: "intake_submitted",
  intakeError: "intake_error",
  ctaClicked: "cta_clicked",
  chatStarted: "chat_started",
  letterGenerated: "letter_generated",
  emailCaptured: "email_captured",
} as const;

export type IntakeErrorKind = "validation" | "api" | "network";
export type LetterCopyOutcome = "copied" | "failed";

function capture(event: string, props?: Record<string, unknown>) {
  try {
    if (typeof window !== "undefined" && posthog.__loaded) posthog.capture(event, props);
  } catch {}
}

/** `category` is the public letter category (e.g. "landlord"), never the slug: slugs name personal situations (CAPTURE-GAPS-1121). */
export function trackLetterOpened(category: string) {
  capture(EVENT_NAMES.letterOpened, { category });
}
export function trackLetterCopied(category: string, outcome: LetterCopyOutcome) {
  capture(EVENT_NAMES.letterCopied, { category, outcome });
}
export function trackIntakeStarted() {
  capture(EVENT_NAMES.intakeStarted, { form: "intake" });
}
export function trackIntakeSubmitted() {
  capture(EVENT_NAMES.intakeSubmitted, {});
}
export function trackIntakeError(kind: IntakeErrorKind) {
  capture(EVENT_NAMES.intakeError, { form: "intake", kind });
}
export function trackCtaClicked(target: string) {
  capture(EVENT_NAMES.ctaClicked, { target });
}

/** Letter chat funnel (SEO-CONV-GAPS-1219): fixed props only, no visitor text. */
export function trackChatStarted() {
  capture(EVENT_NAMES.chatStarted, {});
}
export function trackLetterGenerated() {
  capture(EVENT_NAMES.letterGenerated, {});
}
export function trackEmailCaptured() {
  capture(EVENT_NAMES.emailCaptured, {});
}
