-- Rollback for 20261210120000: restores the 20261209120000 guard function (no schema change to undo).
begin;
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
commit;
