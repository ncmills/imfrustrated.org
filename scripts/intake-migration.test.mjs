// Every column the /api/intake route inserts into imfrustrated_intake must be
// declared by a CREATE TABLE in supabase/migrations. Run: node --test scripts/intake-migration.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const route = fs.readFileSync(path.join(ROOT, "src/app/api/intake/route.ts"), "utf8");
const migDir = path.join(ROOT, "supabase/migrations");
const sql = fs.readdirSync(migDir).filter((f) => f.endsWith(".sql"))
  .map((f) => fs.readFileSync(path.join(migDir, f), "utf8")).join("\n");

test("a migration creates imfrustrated_intake", () => {
  assert.match(sql, /create table (if not exists )?(public\.)?imfrustrated_intake\b/i);
});

test("every column the route inserts is declared in that CREATE", () => {
  const ins = route.match(/from\("imfrustrated_intake"\)\.insert\(\{([\s\S]*?)\}\)/);
  assert.ok(ins, "insert call not found in route");
  const cols = [...ins[1].matchAll(/^\s*(\w+)\s*(?:[:,]|$)/gm)].map((m) => m[1]);
  assert.ok(cols.length >= 6, `expected >=6 columns, got ${cols}`);
  const create = sql.match(/create table (?:if not exists )?(?:public\.)?imfrustrated_intake\s*\(([\s\S]*?)\n\);/i);
  assert.ok(create, "CREATE TABLE imfrustrated_intake not found");
  for (const c of cols) assert.match(create[1], new RegExp(`^\\s*${c}\\b`, "m"), `column ${c} missing`);
});

test("column regex catches a trailing shorthand property", () => {
  const body = "\n  email: a,\n  ip,\n  is_test\n";
  const cols = [...body.matchAll(/^\s*(\w+)\s*(?:[:,]|$)/gm)].map((m) => m[1]);
  assert.deepEqual(cols, ["email", "ip", "is_test"]);
});

test("RLS/revoke only run when the table was just created", () => {
  const i = sql.search(/enable row level security/i);
  assert.ok(i > 0);
  assert.match(sql.slice(Math.max(0, i - 200), i), /imf\.intake_created'?, ?true\) = 'true'/);
});

test("the migration is labelled reconstructed", () => {
  assert.match(sql, /RECONSTRUCTED FROM CODE, compare to live before applying/);
});
