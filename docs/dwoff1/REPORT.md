# DWOFF1: DoppelWriter is off I'm Frustrated (ready, not pushed)

**Verdict:** ready. No built page, public file or page source names it. Engine gates pass.

**Count differs from the brief:** the site had four offerings, not five (the volunteer-attorney one
was already gone). So it is now three.

## Changed
- `src/app/page.tsx`: card 04 "DoppelWriter" (badge "Free voice rewriter", its link and description) removed. "Four free ways" is now "Three free ways". Tool grid is two columns, not three. Two code comments recounted.
- `src/app/free-tools/page.tsx`: card 04 and its feature list removed. Grid is three across on wide screens.
- `src/app/layout.tsx`: `https://doppelwriter.com` removed from `sameAs`.
- `src/lib/network-sites.ts`: comment only (it still claimed the site linked it).
- `CLAUDE.md`: "all five things ... 04 DoppelWriter, 05 Ask a Volunteer Attorney" is now "the three things ... 01, 02, 03". "four cards ... DoppelWriter" is now "three cards", plus one line saying never to list it.
- `scripts/front-door.test.mjs`: expects two sister-site cards, not three.
- `scripts/no-doppelwriter.test.mjs`: new.

## Proof
- Red first: the new test listed four source files; on a build of the old source it listed built pages.
- Green: after a rebuild both checks pass, 0 skipped; `grep -rli doppel` over build pages, static files and `public` finds nothing.
- `npm run test:wording`: 82 tests, 0 fail (2 skipped, run before the build existed; one is the built-page check).
- `python3 -m engine check imfrustrated`: every gate pass.
- Pictures: `dwoff1-home-390.png`, `dwoff1-home-1280.png` (no sideways scroll). The bar across them is the sticky header.

## Not done / not verified
- No picture of /free-tools: it already 301s to `/#offerings` (also live), so visitors cannot see it.
- Old notes in `docs/superpowers/specs/` and test files still name it. They are not public.
- Nothing checked on the live site after the change; nothing pushed.
- Off-site mentions (search results, other sites) untouched.

## Integrator
Land branch `lane/dwoff1` through the engine, then load https://imfrustrated.org and confirm no "DoppelWriter".
