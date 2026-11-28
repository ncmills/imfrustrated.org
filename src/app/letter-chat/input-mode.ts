// IFDO FIRM-A: which intake steps show the free-text box. Pure, so the tests can pin it.
// "recipient" (the one re-ask for a named recipient) is a normal text step.
// "no_name" (kind "end") is a line of text only: no input, no submit button.
export function showsTextInput(step: string, kind: string | undefined, inKnownTextSteps: boolean): boolean {
  if (step === "no_name" || kind === "end") return false;
  return inKnownTextSteps || kind === "text" || step === "recipient";
}
