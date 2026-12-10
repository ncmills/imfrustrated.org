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
  c := pg_temp.mk('Dear X'); perform imf_chat_review(c, 1, 'ok');
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T4 must refuse';
  raise notice 'T4 ok';
  -- T5 (negative): a close is never superseded
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'close');
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''close'')', c)), 'T5 must refuse';
  raise notice 'T5 ok';
  -- T6: still append-only for everything else
  c := pg_temp.mk('Dear X'); perform imf_chat_review(c, 1, 'ok');
  assert pg_temp.throws(format('update imf_chat_reviews set note = ''x'' where case_id = %L', c)), 'T6 update';
  assert pg_temp.throws(format('update imf_chat_reviews set superseded = true where case_id = %L', c)), 'T6 supersede from outside';
  assert pg_temp.throws(format('delete from imf_chat_reviews where case_id = %L', c)), 'T6 delete';
  raise notice 'T6 ok';
  -- T7: the version guard is unchanged
  c := pg_temp.mk(null);
  assert pg_temp.throws(format('select imf_chat_review(%L, 2, ''ok'')', c)), 'T7 wrong version';
  raise notice 'T7 ok';
  -- T8 (RF1210P5, was: done rerun stays blocking): no letter, rerun job DONE but the redraft was HELD
  -- (letter still null on the site) -> the rerun review is superseded; a new rerun AND ok-less flow is open.
  c := pg_temp.mk(null); perform imf_chat_review(c, 1, 'rerun', 'tone');
  update imf_chat_jobs set status = 'done' where case_id = c and status = 'queued';
  perform imf_chat_review(c, 1, 'rerun', 'missed_fact');    -- would have raised 409 before
  select count(*) into n from imf_chat_reviews where case_id = c and superseded; assert n = 1, 'T8 superseded';
  raise notice 'T8 ok';
  -- T9 (the ruling): letter on v1, rerun review, redraft WRITTEN -> it is v2; ok on v2 releases;
  -- ok on v1 is refused (stale); a second ok on v2 is refused (one review per version).
  declare j bigint; v int; begin
    c := pg_temp.mk('Dear X'); perform imf_chat_review(c, 1, 'rerun', 'tone');
    select id into j from imf_chat_jobs where case_id = c and kind = 'rerun';
    update imf_chat_jobs set status = 'claimed' where id = j;
    v := imf_write_result(j, 'pass', 'PASS', 'Dear Y', 'cover', '[]'::jsonb, 0.1, true);
    assert v = 2, 'T9 redraft is v2, got ' || v;
    assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T9 ok on stale v1';
    perform imf_chat_review(c, 2, 'ok');
    assert pg_temp.throws(format('select imf_chat_review(%L, 2, ''ok'')', c)), 'T9 second ok on v2';
    raise notice 'T9 ok';
  end;
  -- T10 (negatives for the new rule): ok on a case with no letter is refused; a still-queued
  -- rerun keeps blocking; with a letter, a done rerun never supersedes.
  c := pg_temp.mk(null);
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''ok'')', c)), 'T10 ok with no letter';
  perform imf_chat_review(c, 1, 'rerun', 'tone');           -- job queued
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''rerun'', ''tone'')', c)), 'T10 queued blocks';
  c := pg_temp.mk('Dear X'); perform imf_chat_review(c, 1, 'rerun', 'tone');
  update imf_chat_jobs set status = 'done' where case_id = c and status = 'queued';
  assert pg_temp.throws(format('select imf_chat_review(%L, 1, ''rerun'', ''tone'')', c)), 'T10 letter present: one review';
  raise notice 'T10 ok';
end $$;
