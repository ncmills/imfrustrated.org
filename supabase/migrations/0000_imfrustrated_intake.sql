-- RECONSTRUCTED FROM CODE, compare to live before applying
-- Migration: 0000_imfrustrated_intake
-- No CREATE for this table existed in the repo. Column names come from the insert in
-- src/app/api/intake/route.ts; TYPES, DEFAULTS, id/created_at and any indexes are GUESSES.
-- Do NOT apply. Diff against the live table (information_schema.columns) first.
-- Written by /api/intake with the service role.

-- SAFETY: RLS/revoke below must only touch a table THIS script creates. If the live table already
-- exists (its real policies/grants are unknown), `create table if not exists` no-ops, so we record
-- that up front in a session flag and skip the RLS/revoke block.
do $$
begin
  perform set_config('imf.intake_created', (to_regclass('public.imfrustrated_intake') is null)::text, false);
end $$;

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

-- Only when the create above actually made the table; never alters an existing table's RLS or grants.
do $$
begin
  if current_setting('imf.intake_created', true) = 'true' then
    alter table imfrustrated_intake enable row level security;
    revoke all on imfrustrated_intake from anon, authenticated;
  end if;
end $$;
