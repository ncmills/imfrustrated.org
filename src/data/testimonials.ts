/* Real, named testimonials (Nick, 2026-11-22). Edited 2026-12-08 (Nick approved 'bring back but modify', 2026-11-22): Johnluke L. reworded so it does not imply hands-on representation. Otherwise do not edit a testimonial's words.
 * Only ones that do not mention attorneys, lawyers or advice are listed (ruling IFDO-IMPACT-PAGE).
 * Chloe H., Johnluke L. and Stella B. are cut-only versions (words removed, shown as …), approved by Nick
 * 2026-11-22 (ruling NICK-ANSWERS-1122-1922).
 * Shown on the home page and on /impact. */
export const testimonials: { name: string; text: string }[] = [
  { name: "Riley S. & Isabella H.", text: "Thank you so much for your quick and effective help with our landlord-tenant dispute! We are no longer ‘frustrated.’" },
  { name: "Chloe H.", text: "… They are easy to communicate with and quickly come up with solutions. I would not have been able to navigate my landlord situation without them!" },
  { name: "Johnluke L.", text: "I came to the site with a simple but critical family-law issue and needed a solution ASAP. It was there when I needed it, … and helped me reach resolution quicker than I thought possible!" },
  { name: "Stella B.", text: "… a colleague recommended I reach out. Their guidance has been invaluable — genuine concern for others’ wellbeing. … I’m confident they’ll do their absolute best to help." },
];

/* Job 67 (owner order, 2026-12-24): the two non-landlord notes move off the home page and onto
 * About, under the origin story. Words are unchanged; /impact still shows the full list. */
const ABOUT_NOTE_NAMES = ["Johnluke L.", "Stella B."];
export const aboutNotes = testimonials.filter((t) => ABOUT_NOTE_NAMES.includes(t.name));
export const homeTestimonials = testimonials.filter((t) => !ABOUT_NOTE_NAMES.includes(t.name));
