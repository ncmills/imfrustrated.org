// Loads next.config.ts the way Next does and returns the redirects it resolves to,
// each with the HTTP status Next will actually send. Used by the redirect tests.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import nextRedirectStatus from "next/dist/lib/redirect-status.js";

const { getRedirectStatus } = nextRedirectStatus;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function statusOf(route) {
  return getRedirectStatus(route);
}

export async function resolvedRedirects() {
  const src = readFileSync(join(root, "next.config.ts"), "utf8");
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  const list = await mod.default.redirects();
  return list.map((r) => ({ source: r.source, destination: r.destination, status: statusOf(r) }));
}
