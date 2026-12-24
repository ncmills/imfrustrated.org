# FLFIX report: Florida deposit demand cut to the owner's one sentence

## Verdict
Done on branch `site/IFDO-FL-1224`, one commit, not pushed. The Florida demand is now exactly
"Please return my $[amount] security deposit." (or "Please return my full security deposit." with no amount).
The other 43 deposit states, the forwarding-address line, the date wording and the "If I don't receive it..." line are unchanged.
In the 528-letter comparison against origin/main, only the 12 Florida letters differ.

## What changed
- `src/lib/imf-chat/compose.ts`, `KINDS.deposit.demand`: the Florida branch returns `Please return ${what}.` only. The long Florida sentence added in 2070675 (15 days, 30 days, certified mail, e-mail, forfeiture) is gone. The general branch for every other state is untouched.
- `tests/imf-chat/fl-deposit-demand.test.ts`:
  - `FL()` helper now builds the owner's sentence.
  - Test "Florida deposit demand reads exactly as approved" and "Florida with no amount keeps the full-deposit wording" now assert the new sentence.
  - New test "Florida demand never contains itemized, forfeit or within 30 days" (amounts 1200 and none).
  - The "every other state" assertion is unchanged.
  - Two header/comment lines updated to match.

## Proof
- Failing first: with the test updated and the code not yet changed, `fl-deposit-demand.test.ts` gave 3 fail, 1 pass. After the change: 4 pass, 0 fail.
- Full `tests/imf-chat` (compiled with `tsc -p tests/imf-chat`, run with `node --test tests/imf-chat/*.test.js`): 344 tests, 322 pass, 21 fail. The same 21 tests fail on origin/main (340 tests, 318 pass, 21 fail), so none are new. The failing names are the same set in both runs. I did not investigate their causes.
- `npx tsc --noEmit`: exit 0.
- 528-letter comparison: 44 deposit-card states x 3 amounts (none, 1200, 850) x date given or not x forwarding address given or not = 528 letters, plain facts, no model call. Before = origin/main source, after = this branch. Result: 528 rows, 12 differ, all in FL. No other state differs, and kind and cover text are identical for all 528. Only the "Please return" paragraph changed in the Florida rows.

## Not done / not verified
- I did not run `next build`, the full project test suite, or any deploy. I did not push.
- The 21 failing tests on origin/main were not analysed. They fail with or without this change.
- The 528 corpus is my own construction matching the grid in the FLREV/IFDO-FL notes. I could not find a saved copy of the owner's exact 528 inputs, so the count is 528 by construction, not a pre-existing file.
- Baseline is origin/main (bb91a52). Commit 2070675 is local only and is not on origin/main, so "before" for Florida is the general demand, not the long 2070675 sentence. The old 2070675 Florida sentence is quoted below.
- The statute quotes that sit above the demand in the letter were not edited. They come from the law card (`deadline_quote`) and are unchanged.

## Old and new Florida demand wording
Old, as of 2070675 (no amount):
> Please return my full security deposit. Under Fla. Stat. § 83.49(3)(a), it is due within 15 days after the rental agreement ended, unless within 30 days you send me written notice of a claim stating its amount and reason, by certified mail to my last known mailing address, or by e-mail if we signed an addendum agreeing to e-mail notices under § 83.505. If you miss the 30-day notice, you forfeit the right to impose a claim upon the security deposit.

Old, origin/main (no amount):
> Please return my full security deposit, or send me a written, itemized list of any deductions together with the rest of the deposit by [date].

New (no amount):
> Please return my full security deposit.

New (amount 1200):
> Please return my $1,200 security deposit.

## Steps for the integrator
1. Review and push `site/IFDO-FL-1224` only if the owner approves. Nothing here is pushed.
2. Pushing to `main` deploys to production (Vercel auto-promote). Do not merge until the owner says so.
3. The branch commit author is the repo identity (Nick Mills). No author was overridden.
