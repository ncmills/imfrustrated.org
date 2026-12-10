-- Rollback for 20261209120000_imf_review_supersede.sql. Run as the DB owner in one transaction.
-- It restores the 20261101120000 guard and the unique (case_id, letter_version) constraint. Rows
-- marked superseded would violate that constraint, so they are copied to imf_chat_reviews_superseded_bak
-- (kept, not dropped) and removed from the live table first; the triggers are disabled only for that delete.
begin;
create table if not exists public.imf_chat_reviews_superseded_bak as
  select * from public.imf_chat_reviews where superseded;
alter table public.imf_chat_reviews disable trigger imf_chat_reviews_guard;
delete from public.imf_chat_reviews where superseded;
alter table public.imf_chat_reviews enable trigger imf_chat_reviews_guard;
drop index if exists public.imf_chat_reviews_one_live_per_version;
alter table public.imf_chat_reviews drop column if exists superseded;
alter table public.imf_chat_reviews add constraint imf_chat_reviews_one_per_version unique (case_id, letter_version);
create or replace function public.imf_chat_reviews_guard() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare cur integer;
begin
  if tg_op = 'INSERT' then
    select letter_version into cur from public.imf_chat_cases where id = new.case_id for update;
    if cur is null or new.letter_version <> cur then
      raise exception 'review must target the current letter_version (%), got %', cur, new.letter_version;
    end if;
    new.reviewed_at := now();
    update public.imf_chat_cases
       set review = new.review, review_reason = new.rerun_reason, review_at = new.reviewed_at
     where id = new.case_id;
    return new;
  end if;
  if tg_op = 'DELETE' and not exists (select 1 from public.imf_chat_cases where id = old.case_id) then
    return old;  -- cascade from the purge of the parent case is the only allowed delete
  end if;
  raise exception 'imf_chat_reviews is append-only (% rejected)', tg_op;
end $$;
commit;
