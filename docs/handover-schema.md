# Handover: schema for `imfrustrated_intake`

**Result: ABSENT from migrations** (before this branch added a reconstructed one).

Search: `grep -rn imfrustrated_intake` over the repo (excluding node_modules, .git, .next). Matches outside
the route: only a comment in `supabase/migrations/0001_imfrustrated_page_counts.sql:2` (says the table lives
in the shared Supabase project, "not verified"), five throwaway `create table ... (id serial primary key, body text)`
stubs in `scripts/supabase-tests/imf-chat-u*.sh` (test fixtures, not the real shape), and `tests/intake-loud`.
The 10 files in `supabase/migrations/` contain no CREATE for it.

The table was therefore created by hand in the live project. Added
`supabase/migrations/0000_imfrustrated_intake.sql`, headed `RECONSTRUCTED FROM CODE, compare to live before applying`.
**It has not been applied.** Its RLS/revoke run only if the script itself created the table, so it will not alter the live table's policies or grants. Types and defaults are guesses.

## Column map (code -> migration)

The only code touching the table is the insert at `src/app/api/intake/route.ts:140-147`. Nothing in `src` reads it.

| Code key (route.ts) | Column | Type in migration | Source of value |
|---|---|---|---|
| `email` (:141) | `email` | text not null | trimmed, lowercased, validated |
| `state` (:142) | `state` | text null | 2-letter uppercase or null |
| `issue_type` (:143) | `issue_type` | text null | `ALLOWED_ISSUE_TYPES` or null |
| `message` (:144) | `message` | text null | max 2000 chars or null |
| `ip` (:145) | `ip` | text null | first x-forwarded-for / x-real-ip / `"unknown"` |
| `is_test` (:146) | `is_test` | boolean not null default false | secret-gated harness stamp |
| (not written) | `id`, `created_at` | guessed | assumed DB-generated |

Enforced by `scripts/intake-migration.test.mjs` (every inserted column must appear in the CREATE).

## Unknowns to check against live
Real types/defaults, whether `id`/`created_at` exist and their names, RLS and grants, indexes, and any
extra columns added by hand (e.g. a read/handled flag).
