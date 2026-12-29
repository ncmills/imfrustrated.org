// DWOFF1 (Nick, 2026-12-28): DoppelWriter is his own product, not the nonprofit's.
// Its name is on no public page. Scans the sources that become pages, and the built
// pages too whenever a build is present.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (d) =>
  !existsSync(d) ? [] : statSync(d).isDirectory() ? readdirSync(d).flatMap((n) => walk(join(d, n))) : [d];
const named = (files) => files.filter((f) => /doppel/i.test(f) || /doppel ?writer/i.test(readFileSync(f, "utf8")));

test("no source that becomes a page names DoppelWriter", () => {
  const files = ["src", "public", "content"].flatMap(walk);
  assert.ok(files.length > 50, `scan saw only ${files.length} files`);
  assert.deepEqual(named(files), []);
});

// A plain build writes pages under app/, the host's adapter (Next 16.3.8+) under route-cache/.
const built = [".next/server/app", ".next/server/route-cache", ".next/server/pages"].flatMap(walk).filter((f) => /\.(html|rsc|body|meta)$/.test(f));

test("no built page names DoppelWriter", { skip: built.length ? false : "no build here" }, () => {
  assert.ok(built.some((f) => f.endsWith(".html")), "build has no HTML pages");
  assert.deepEqual(named(built), []);
});
