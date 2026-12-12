// /api/indexnow must not leak the raw upstream error to the caller. Run: npm run test:indexnow.
// fetch throws -> 502 {error:"submit failed"} only (no `message`), real error goes to console.error.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Module = require("module");
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (req: string, ...rest: unknown[]) {
  return origResolve.call(this, req.startsWith("@/") ? path.join(ROOT, "src", req.slice(2)) : req, ...rest);
};

import { POST } from "../../src/app/api/indexnow/route";

test("submit failure returns generic error, logs real error server-side", async () => {
  const SECRET = "SENTINEL_UPSTREAM_ECONNREFUSED_10.0.0.5";
  const origFetch = globalThis.fetch;
  const origErr = console.error;
  const logged: unknown[][] = [];
  globalThis.fetch = (async () => {
    throw new Error(SECRET);
  }) as typeof fetch;
  console.error = (...a: unknown[]) => void logged.push(a);
  try {
    const res = await POST(
      new Request("http://localhost/api/indexnow", {
        method: "POST",
        body: JSON.stringify({ urls: ["https://imfrustrated.org/"] }),
      })
    );
    assert.equal(res.status, 502);
    const text = await res.text();
    assert.deepEqual(JSON.parse(text), { error: "submit failed" });
    assert.ok(!text.includes(SECRET));
    assert.ok(logged.some((a) => a.some((x) => String(x).includes(SECRET))));
  } finally {
    globalThis.fetch = origFetch;
    console.error = origErr;
  }
});
