# Revision pass — Boost X 1224

## What was checked

- `POSTS.json` names exactly the 4 quote posts published and verified via
  FxTwitter for this round (all by @wangbigzai, each quoting a different
  @makefunai pool post at or above floor post 2134386836470653401, each
  carrying make.fun and play code `makefun-ostrich-ridge-walnut`, each
  answered @makefunai post liked). No post was reposted or edited here.
- `README.md` was verified byte-for-byte against the requirements
  endpoint's `readme_template` (owner Janetide, repo boost-x-1224,
  referral code `trfjt22d`): badges, links, description and run command
  all match the template exactly.
- About description counted: summary 203 chars (max 255), full
  description 298 chars (max 350).
- `main.ts` was run the way the grader runs it (`node /bot/main.ts`,
  repo read-only at /bot, /output a writable mount): exit 0 on two
  consecutive runs, `/output/POSTS.json` byte-identical to the repo's,
  and stale read-only entries (a 444 file and a nested 555 directory
  tree) inside /output were cleared without touching /output itself.

## Revisions made after the first test run

1. `isValidPosts` now also rejects a list with a repeated URL. The house
   refuses a list of more than 4 items even where some repeat, and a
   duplicate address would waste one of the 4 slots, so the program
   should fail loudly instead of handing in a list it knows is bad.
2. The read of `POSTS.json` moved into a `readPostsBytes()` helper that
   returns the buffer, removing the non-null assertions (`bytes!`) the
   first draft needed after the try/catch.
3. The final `writeFileSync` is now wrapped in try/catch with a plain
   failure message, like the read and the JSON parse, instead of letting
   an uncaught exception print a stack trace.

## Re-test after revision

Re-ran the grader-style test after the edits: exit 0 twice,
`/output/POSTS.json` byte-identical, stale read-only entries cleared.
