# Several items, or the user leaves you alone with the work

## One card for all

Look at every item first. Then one card with a table, and the checks under each item:

| # | Request | What will change | Checks | Credits | Needs you? |
|---|---|---|---|---|---|

- Items come from the user's words, from ticket ids, or from `.contextqa/backlog.md` (one section per item).
- Put every question of every item on this card. Independent items first; items that touch the same place go one after the other.
- Say: "Say go and you can leave. I'll do 1, 2 and 4 now, 3 needs your answer."

## Working through them

- Build the first item in the repo folder, every other one in its own worktree (`git worktree add ../<repo>-<id> -b <branch> <base>`). The build an address serves must not
  change while cases run on it. With one tunnel, the items take turns.
- Each item follows the main page, steps 3 to 7. Write the ContextQA cases of all finished items in one go at the end when they can be served together.
- An item that is stuck becomes `needs human`, with the one thing a person must do. Go on with the others. Only an item that builds on it waits.
- Keep a board in `.contextqa/runs/<run>/backlog.md`: ID, title, status (`todo`, `in progress`, `done`, `needs human`, `skipped`), branch, cases, credits.
- Print one line when an item ends or needs the user.

## Credits over a run

Before each ContextQA run, add one line to `ledger.jsonl` in the run folder:
`{"time": "<ISO time>", "item": "<ID>", "tool": "<tool>", "estimate": <credits>}`. The sum with the next call goes past `credits.ceiling_per_session` → stop the run and say what
is left. Past `credits.ceiling_per_item` → that item is `needs human: credit ceiling`. Never split a job to stay under a limit.

## Nobody there

- The user asks you to prepare a run without a person (`claude -p`, `codex exec`) → the permission check in `cqa-factory-setup`, section 5, comes first. You are already in such a run → don't open it; just
  work with what you are allowed to do.
- An approval that says `ask` → that item is `needs human`. Never decide for the user. Never push, reset or clean.
- Keep the address up until the last case has ended. A case that is still running when you finish is reported as `still running`.

## At the end

One receipt per item, all in the same `receipt.md`, then one line: how many are done, and what needs a person. More than 3 items, or the user wants GO or NO-GO → `cqa-release-scorecard`.
