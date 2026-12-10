-- RF1208P (Nick 12-09 IFDO-REVIEW-RESET): a review whose rerun produced no letter must not block the
-- next review of the same version. Cause: unique (case_id, letter_version) on imf_chat_reviews
-- (20261101120000) let a rerun whose job FAILED burn the only review a case would ever get.
--
-- Rule: when a new review is inserted for the case's current version, earlier 'rerun' reviews of that
-- same version are marked superseded IF the case has no letter (letter null/blank), a rerun job
-- failed after the review, no rerun job was done after it, and no job is queued or claimed. A case
-- that HAS a letter keeps the one-review rule exactly as before; 'ok' and 'close' are never
-- superseded. The table stays append-only: the only UPDATE it allows is superseded false -> true,
-- issued from inside this guard (session flag imf.supersede), nothing else changes.
alter table public.imf_chat_reviews add column if not exists superseded boolean not null default false;

alter table public.imf_chat_reviews drop constraint if exists imf_chat_reviews_one_per_version;
create unique index if not exists imf_chat_reviews_one_live_per_version
  on public.imf_chat_reviews (case_id, letter_version) where not superseded;

create or replace function public.imf_chat_reviews_guard() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare cur integer; v_letter text;
begin
  if tg_op = 'INSERT' then
    select letter_version, letter into cur, v_letter from public.imf_chat_cases where id = new.case_id for update;
    if cur is null or new.letter_version <> cur then
      raise exception 'review must target the current letter_version (%), got %', cur, new.letter_version;
    end if;
    new.superseded := false;
    if btrim(coalesce(v_letter, '')) = '' then
      perform set_config('imf.supersede', '1', true);
      update public.imf_chat_reviews r set superseded = true
       where r.case_id = new.case_id and r.letter_version = new.letter_version
         and not r.superseded and r.review = 'rerun'
         and exists (select 1 from public.imf_chat_jobs j
                      where j.case_id = r.case_id and j.kind = 'rerun' and j.status = 'failed'
                        and j.created_at >= r.reviewed_at)
         and not exists (select 1 from public.imf_chat_jobs j
                          where j.case_id = r.case_id
                            and (j.status in ('queued', 'claimed')
                                 or (j.kind = 'rerun' and j.status = 'done' and j.created_at >= r.reviewed_at)));
      perform set_config('imf.supersede', '', true);
    end if;
    new.reviewed_at := now();
    update public.imf_chat_cases
       set review = new.review, review_reason = new.rerun_reason, review_at = new.reviewed_at
     where id = new.case_id;
    return new;
  end if;
  if tg_op = 'UPDATE' and current_setting('imf.supersede', true) = '1'
     and old.superseded = false and new.superseded = true
     and (new.id, new.case_id, new.letter_version, new.review, new.rerun_reason, new.note, new.reviewed_at)
         is not distinct from (old.id, old.case_id, old.letter_version, old.review, old.rerun_reason, old.note, old.reviewed_at) then
    return new;
  end if;
  if tg_op = 'DELETE' and not exists (select 1 from public.imf_chat_cases where id = old.case_id) then
    return old;  -- cascade from the purge of the parent case is the only allowed delete
  end if;
  raise exception 'imf_chat_reviews is append-only (% rejected)', tg_op;
end $$;
