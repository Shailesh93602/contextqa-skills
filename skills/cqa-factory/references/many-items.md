# A list of requirements, or nobody there

The user gives a list, a backlog or a requirements document and comes back to a branch that is ready for release. In between nobody has to help. A person still releases it.

## 1. Read everything before you build anything

- Items come from the user's words, ticket ids, a document, or `.contextqa/backlog.md`. One item = one result a user can see. Keep the user's own text with each item: you check against it at the end.
- Hold the items next to each other and next to how the app works today. Two of them can't both be true, or one takes back what another adds → a question.
- **A question goes to a person only when** two answers give results a user would notice, and the list, the app and its docs don't settle it. A fact only a person knows (a price, a name, a rule, who
  may see something) is always one. Anything smaller: take the choice that fits the app best and write it down as an assumption.
- **Risky items** (step 1 of the main page: sign-in, who may see or change data, money, deleting, secrets): the list asks for exactly that → the "go" covers it. Build it and name it on the receipt under
  "Look at this first". The list doesn't ask for it, but the change would do it → `needs a person`.
- Order: what others need comes first, then the user's order.

One card for all, with every question on it:

| # | Request | What will change | Checks | Needs you? |
|---|---|---|---|---|

Below it: the release branch, the ContextQA cases and credits, and "Say go and you can leave. I'll do 1, 2 and 4 now, 3 needs your answer."

The user already said to go on alone, or `approvals.spec` and `approvals.tests` are both `auto` → write the card into the run folder and start.

## 2. The release branch

- Make it from the latest base: `<git.branch_prefix>release-<YYYYMMDD-HHMM>`. The "go" for the list covers merging finished items into it. It never covers the base branch, a push or a PR.
- **One item at a time, each on its own branch from the release branch**, so every item is built on the ones before it.
- Keep the board in `.contextqa/runs/<run>/backlog.md`: ID, the user's text, status (`todo`, `in progress`, `ready`, `needs a person`, `not done`), branch, commit, assumptions, question. Update it when an
  item ends. **Read the item's text and the board again before you start each item.** A long run forgets; the file doesn't.
- Print one line when an item ends.

## 3. Each item

Steps 3 to 5 of the main page. ContextQA waits for the end of the list. Then, before you merge the item into the release branch:

1. Run its own tests **and every test this run added before it**, on the item's branch.
2. An older test is red:
   - The new item broke it → fix the new item.
   - The new request changes that behaviour in so many words → change the test, and write "changes item <n>" on the board.
   - The two requests can't both hold → `needs a person`. Keep the older one as it was.
3. All green → merge it with `--no-ff`, write the merge commit on the board, status `ready`.

Stuck, unclear, or still red after `limits.fix_rounds` → don't merge. Leave its branch, write the one question or the reason, and go on. Items that need it wait as well. Half an item never goes in.

A blocked item is a good result. A guess that is called ready is the worst one.

## 4. The whole list again, on the final commit

This is what makes the word "ready" true. Do it even when every item was green.

1. The repo's full tests, lint and types. Every test this run added.
2. **A fresh pair of eyes:** start `cqa-reviewer` for a "second look" with the user's texts of all ready items, the address of the running release branch, how to sign in (never the password in the text) and a temporary
   folder. Give it no branch, no diff, no reports and no list of what you checked: with those it reviews your code and not the user's request. It uses the app like a user and says for each item: works, doesn't work, or can't tell. No subagents → do that pass yourself, from the texts only.
3. Fix what is real, each with a test, and run steps 1 and 2 again for what the fix can reach. Can't fix it within `limits.fix_rounds` → take the item out (`git revert -m 1 <merge commit>`), status `not done`, and run
   the tests again.
4. ContextQA, once, on this commit ([cases.md](cases.md)): one case for each ready item that has a screen, the thing that would hurt most if it broke. Over the credit limit → the most harmful ones first, and
   name the rest.

An item is `ready` only when it passed here, on the final commit. What passed earlier in the run doesn't count.

## 5. What the user comes back to

`.contextqa/runs/<run>/receipt.md` and the chat:

```
<n> of <n> ready on <release branch>, commit <full SHA>. Nothing is released.
Ready:          <item> - <what the user sees now>
Needs a person: <item> - <the question>
Not done:       <item> - <why>
I assumed:      <item> - <choice> | nothing
Look at this first: <risky items the list asked for> | nothing
Not checked:    <what, and why> | nothing
Checks on this commit: <n> tests passed, second look <n> of <n>, ContextQA <n> of <n> (<links>)
Cost: about <n> credits, <n> minutes
```

The user answers a question later → that item starts again from the same release branch, and section 4 runs again.

After a person has merged and deployed it, `cqa-release-scorecard` checks the deployed version.

## Credits over a run

Before each ContextQA run, add one line to `ledger.jsonl` in the run folder:
`{"time": "<ISO time>", "item": "<ID>", "tool": "<tool>", "estimate": <credits>}`. The sum with the next call goes past `credits.ceiling_per_session` → stop the ContextQA runs and say what
is left. Never split a job to stay under a limit.

## Nobody there

- The user asks you to prepare a run without a person (`claude -p`, `codex exec`) → the permission check in `cqa-factory-setup`, section 5, comes first. You are already in such a run → don't open it; just
  work with what you are allowed to do.
- The user's start message is the "go" for the list as it is written. It is not a yes to anything it doesn't name: another address, a push, more credits. Those items are `needs a person`.
- Keep the address up until the last case has ended. A case that is still running when you finish is reported as `still running`.
- Independent items may be built side by side in worktrees (`git worktree add ../<repo>-<id> -b <branch> <release branch>`), but they are merged one at a time, with section 3 for each.
