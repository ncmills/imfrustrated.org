import type { Letter } from "./template-match";

const FROM = "I'm Frustrated <info@imfrustrated.org>";
const RESEND_URL = "https://api.resend.com/emails";
const NICK_ADDRESS = "nicholauscmills@gmail.com";

export interface VisitorMail {
  subject: string;
  text: string;
}

export function buildTemplateEmail({ templateLetter }: { templateLetter: Letter }): VisitorMail {
  return {
    subject: "Your template letter, and your custom letter is on the way",
    text: [
      "Hi, we got your request. Below is the closest letter from our library to your situation. It is a general template, not written for your case, so treat it as a starting point. We are now writing a custom letter for your details and will email it to this address. We aim to send it within 30 minutes.",
      "",
      templateLetter.body,
      "",
      "Not legal advice. Reply to this email if something looks wrong.",
    ].join("\n"),
  };
}

export function buildReleaseEmail({ customLetterText }: { customLetterText: string }): VisitorMail {
  return {
    subject: "Your custom letter",
    text: [
      "Hi, your custom letter is below, written from the details you gave us. Read it through, check every name, date and amount, and fix anything that is not right before you send it.",
      "",
      customLetterText,
      "",
      "Not legal advice. No link to click; everything is in this email.",
    ].join("\n"),
  };
}

export type SendResult = { sent: true } | { sent: false; reason: string };

export async function sendVisitorMail(
  { to, subject, text, isTest }: { to: string; subject: string; text: string; isTest: boolean },
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  const recipient = to.trim().toLowerCase();

  if (isTest) {
    const allow = (process.env.TEST_INBOX_ALLOW ?? "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    // Error text deliberately omits the address.
    if (!allow.includes(recipient) || recipient === NICK_ADDRESS) {
      throw new Error("test send refused: recipient is not on TEST_INBOX_ALLOW");
    }
  }

  const key = (process.env.RESEND_API_KEY ?? "").trim();
  if (!key) return { sent: false, reason: "no key" };

  try {
    const res = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to: [recipient], subject, text }),
    });
    if (!res.ok) return { sent: false, reason: `resend http ${res.status}` };
    return { sent: true };
  } catch {
    return { sent: false, reason: "network error" };
  }
}
