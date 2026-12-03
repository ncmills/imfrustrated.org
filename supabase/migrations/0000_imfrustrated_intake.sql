-- RECONSTRUCTED FROM CODE, compare to live before applying
-- Migration: 0000_imfrustrated_intake
-- No CREATE for this table existed in the repo. Column names come from the insert in
-- src/app/api/intake/route.ts; TYPES, DEFAULTS, id/created_at and any indexes are GUESSES.
-- Do NOT apply. Diff against the live table (information_schema.columns) first.
-- Written by /api/intake with the service role.

create table if not exists imfrustrated_intake (
  id          bigint generated always as identity primary key, -- guess: not written by code
  created_at  timestamptz not null default now(),              -- guess: not written by code
  email       text not null,
  state       text,         -- 2-letter uppercase or null
  issue_type  text,         -- one of ALLOWED_ISSUE_TYPES or null
  message     text,         -- max 2000 chars or null
  ip          text,         -- 'unknown' when no header
  is_test     boolean not null default false
);

alter table imfrustrated_intake enable row level security;
revoke all on imfrustrated_intake from anon, authenticated;
