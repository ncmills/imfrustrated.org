import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "src/app");
const png = readFileSync(join(dir, "opengraph-card.png"));
const src = readFileSync(join(dir, "opengraph-image.tsx"), "utf8");

test("link preview is a 1200 by 630 PNG under 300 KB", () => {
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(png.length < 300 * 1024);
});
test("route names the picture it serves, with a matching cache-buster line", () => {
  assert.ok(src.includes("opengraph-card.png"));
  assert.ok(src.includes("card sha256: " + createHash("sha256").update(png).digest("hex").slice(0, 16)));
  assert.ok(src.includes("\"I'm Frustrated.org: a drawn letter with a cited statute and a signature. Write your own dispute letter, step by step. Not legal advice.\""));
});
