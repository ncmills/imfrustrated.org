import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// RF1208P: the review-supersede migration, proved on a real throwaway Postgres (both directions).
const ROOT = process.cwd();
const MIG = join(ROOT, "supabase/migrations");
const NAME = "20261209120000_imf_review_supersede.sql";
const HELD = "20261210120000_imf_review_supersede_held.sql";
const BIN = ["/opt/homebrew/opt/postgresql@17/bin", "/opt/homebrew/bin", "/usr/local/bin", "/usr/lib/postgresql/17/bin", "/usr/lib/postgresql/16/bin"]
  .find((d) => existsSync(join(d, "initdb")) && existsSync(join(d, "pg_ctl")) && existsSync(join(d, "psql")));

test("migration is new, drops the old unique constraint, keeps the rule for cases with a letter", () => {
  const sql = readFileSync(join(MIG, NAME), "utf8");
  assert.match(sql, /drop constraint if exists imf_chat_reviews_one_per_version/i);
  assert.match(sql, /where not superseded/i);
  assert.match(sql, /btrim\(coalesce\(v_letter, ''\)\) = ''/);
  assert.match(readFileSync(join(MIG, "20261101120000_imf_chat.sql"), "utf8"), /unique \(case_id, letter_version\)/); // applied file untouched
  assert.ok(existsSync(join(ROOT, "supabase/rollback/20261209120000_imf_review_supersede.down.sql")), "rollback SQL present");
});

test("held-latch migration: no schema change, supersedes a DONE rerun with no letter, refuses ok with no letter", () => {
  const sql = readFileSync(join(MIG, HELD), "utf8");
  assert.match(sql, /j\.status in \('failed', 'done'\)/);
  assert.match(sql, /nothing to release/);
  assert.doesNotMatch(sql, /alter table|create (unique )?index|drop (index|constraint)/i);
  assert.ok(existsSync(join(ROOT, "supabase/rollback/20261210120000_imf_review_supersede_held.down.sql")));
});

test("real Postgres: all migrations + review-supersede.sql (10 cases incl. 7 negatives); rollback brings the bug back", { skip: BIN ? false : "no local postgres (initdb/pg_ctl/psql) on this machine" }, () => {
  const dir = mkdtempSync(join(tmpdir(), "imf-pg-"));
  const port = String(55000 + (process.pid % 900));
  const env = { ...process.env, LC_ALL: "en_US.UTF-8", PATH: `${BIN}:${process.env.PATH}` };
  const psql = (args: string[]) =>
    spawnSync("psql", ["-h", dir, "-p", port, "-U", "postgres", "-q", "-v", "ON_ERROR_STOP=1", ...args], { env, encoding: "utf8" });
  try {
    execFileSync("initdb", ["-D", join(dir, "d"), "-U", "postgres", "-A", "trust", "--locale=en_US.UTF-8"], { env, stdio: "ignore" });
    execFileSync("pg_ctl", ["-D", join(dir, "d"), "-o", `-p ${port} -k ${dir}`, "-l", join(dir, "log"), "start", "-w"], { env, stdio: "ignore" });
    assert.equal(psql(["-c", "create database t"]).status, 0);
    assert.equal(psql(["-d", "t", "-c", "create role service_role nologin; create role anon nologin; create role authenticated nologin;"]).status, 0);
    for (const f of readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()) {
      const r = psql(["-d", "t", "-f", join(MIG, f)]);
      assert.equal(r.status, 0, `${f}: ${r.stderr}`);
    }
    const run = psql(["-d", "t", "-f", join(ROOT, "tests/imf-chat/sql/review-supersede.sql")]);
    assert.equal(run.status, 0, run.stderr);
    assert.equal((run.stderr.match(/T\d+ ok/g) ?? []).length, 10);
    // mutant 1 (RF1210P5): roll back ONLY the held-latch migration -> T8 must fail on the live-review unique index
    assert.equal(psql(["-d", "t", "-f", join(ROOT, "supabase/rollback/20261210120000_imf_review_supersede_held.down.sql")]).status, 0);
    const bad1 = psql(["-d", "t", "-f", join(ROOT, "tests/imf-chat/sql/review-supersede.sql")]);
    assert.notEqual(bad1.status, 0);
    assert.match(bad1.stderr, /imf_chat_reviews_one_live_per_version|T4|nothing/);
    assert.doesNotMatch(bad1.stderr, /T8 ok/);
    // mutant: roll back -> the same test must FAIL with the original duplicate-key error
    assert.equal(psql(["-d", "t", "-f", join(ROOT, "supabase/rollback/20261209120000_imf_review_supersede.down.sql")]).status, 0);
    const bad = psql(["-d", "t", "-f", join(ROOT, "tests/imf-chat/sql/review-supersede.sql")]);
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /imf_chat_reviews_one_per_version/);
  } finally {
    spawnSync("pg_ctl", ["-D", join(dir, "d"), "stop", "-m", "immediate"], { env, stdio: "ignore" });
    rmSync(dir, { recursive: true, force: true });
  }
});
