import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The link preview is a fixed picture, opengraph-card.png beside this file.
// It is served through this route so the address /opengraph-image, which pages
// name by hand, does not change.
// Next's cache-buster is a hash of THIS file, not of the picture, so change the
// line below whenever the picture changes (opengraph-card.test checks it).
// card sha256: 6d7a86caf2a9ab36
export const alt = "I'm Frustrated.org: a drawn letter with a cited statute and a signature. Write your own dispute letter, step by step. Not legal advice.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const card = await readFile(join(process.cwd(), "src/app/opengraph-card.png"));
  return new Response(new Uint8Array(card), { headers: { "content-type": contentType } });
}
