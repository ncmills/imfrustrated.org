// The installed Next.js must be at or above the December 2026 security release floor (16.5.2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const FLOOR = [16, 5, 2];
const atLeast = (v) => {
  const p = v.replace(/^[^0-9]*/, "").split(".").map((n) => parseInt(n, 10));
  for (let i = 0; i < 3; i++) if (p[i] !== FLOOR[i]) return p[i] > FLOOR[i];
  return true;
};
const json = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));

test("next and eslint-config-next are at or above 16.5.2 in package.json and the lockfile", () => {
  const pkg = json("package.json");
  const lock = json("package-lock.json").packages;
  for (const name of ["next", "eslint-config-next"]) {
    const declared = pkg.dependencies[name] ?? pkg.devDependencies[name];
    assert.ok(atLeast(declared), `${name} declared ${declared}`);
    assert.ok(atLeast(lock[`node_modules/${name}`].version), `${name} locked ${lock[`node_modules/${name}`].version}`);
  }
});
