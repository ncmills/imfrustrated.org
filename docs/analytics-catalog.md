# IFDO analytics catalog (from the repo's migrations, not production)

Built from supabase/migrations on origin/main. Columns are read from the create-table statements; a table or column that the live database has but the repo does not is not listed here. Read-only; no live database was queried.

## imfrustrated_intake  (0000_imfrustrated_intake.sql)
Columns: id, created_at, email, state, issue_type, message, ip, is_test

## imfrustrated_page_counts  (0001_imfrustrated_page_counts.sql)
Columns: path, day, count

## public.imf_chat_cases  (20261101120000_imf_chat.sql)
Columns: id, token_hash, created_at, is_test, review_fixture, disclaimer_v, state, category, counterparty, amount_usd, key_dates, turns, status, stop_reason, verdict, letter, cover, sources, followups, cost_usd, held_for_nick, letter_version, review, review_reason, review_at, purge_after

## public.imf_chat_jobs  (20261101120000_imf_chat.sql)
Columns: id, case_id, kind, status, created_at, claimed_at, heartbeat_at, attempts, is_test

## public.imf_chat_rl  (20261101120000_imf_chat.sql)
Columns: key, scope, window_secs, window_start, count

## public.imf_chat_reviews  (20261101120000_imf_chat.sql)
Columns: id, case_id, letter_version, review, rerun_reason, note, reviewed_at

## public.imf_chat_worker_state  (20261102150000_imf_day_cap_signal.sql)
Columns: id, paused_reason, updated_at

