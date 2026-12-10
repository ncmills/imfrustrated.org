-- Run against a scratch DB with all migrations applied. Prints "T<n> ok" per passing case; any
-- failed assertion raises and stops (ON_ERROR_STOP).
\set ON_ERROR_STOP 1
create or replace function pg_temp.mk(p_letter text) returns uuid language plpgsql as $$
declare c uuid; begin
  insert into imf_chat_cases (token_hash, is_test, letter) values (encode(sha256(gen_random_uuid()::text::bytea),'hex'), true, p_letter) returning id into c;
  return c; end $$;
create or replace function pg_temp.failed_rerun(c uuid) returns void language plpgsql as $$
begin
  perform imf_chat_review(c, 1, 'rerun', 'missed_fact');
  update imf_chat_jobs set status = 'failed' where case_id = c and kind = 'rerun'; end $$;
create or replace function pg_temp.throws(q text) returns boolean language plpgsql as $$
begin execute q; return false; exception when others then return true; end $$;

do $$ declare c uuid; n int; begin
  -- T1 (the bug): no letter, rerun failed -> a new review is accepted, old one superseded
  c := pg_temp.mk(null); perform pg_temp.failed_rerun(c);
  perform imf_chat_review(c, 1, 'rerun', 'missed_fact');
  select count(*) into n from imf_chat_reviews where case_id = c and superseded; assert n = 1, 'T1 superseded';
  select count(*) into n from imf_chat_reviews where case_id = c and not superseded; assert n = 1, 'T1 live';
  raise notice 'T1 ok';
  -- T2 (negative): letter exists -> one-review rule holds even though the rerun failed
  c := pg_temp.mk('Dear X'); perform pg_temp.failed_rerun(c);
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T2 must refuse';
  raise notice 'T2 ok';
  -- T3 (negative): no letter, rerun job still queued (not failed) -> refused
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'rerun', 'tone');
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T3 must refuse';
  raise notice 'T3 ok';
  -- T4 (negative): an ok review is never superseded
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'ok');
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T4 must refuse';
  raise notice 'T4 ok';
  -- T5 (negative): a close is never superseded
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'close');
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''close'')', c)), 'T5 must refuse';
  raise notice 'T5 ok';
  -- T6: still append-only for everything else
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'ok');
  assert pg_temp.throws(format('update imf_chat_reviews set note = ''x'' where case_id = %L', c)), 'T6 update';
  assert pg_temp.throws(format('update imf_chat_reviews set superseded = true where case_id = %L', c)), 'T6 supersede from outside';
  assert pg_temp.throws(format('delete from imf_chat_reviews where case_id = %L', c)), 'T6 delete';
  raise notice 'T6 ok';
  -- T7: the version guard is unchanged
  c := pg_temp.mk(null);
  assert pg_temp.throws(format('select imf_chat_review(%L, 2, ''ok'')', c)), 'T7 wrong version';
  raise notice 'T7 ok';
  -- T8: no letter, failed rerun, but a NEW rerun already done after it -> that failed row stays live-blocking
  c := pg_temp.mk(null); perform pg_temp.failed_rerun(c);
  perform imf_chat_review(c, 1, 'rerun', 'tone');           -- supersedes the first
  update imf_chat_jobs set status = 'done' where case_id = c and status = 'queued';
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T8 done rerun, no letter written: still one live review';
  raise notice 'T8 ok';
end $$;
