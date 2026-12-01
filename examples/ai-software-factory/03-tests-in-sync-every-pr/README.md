# 3. Keep Your Tests in Sync with Every Pull Request

Video: https://youtu.be/_digr2k99iI

The app is a payments demo built on the open-source
[Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app), with an existing suite of tests in
ContextQA. Claude Code builds three Linear tickets, one pull request each: add a feature, change one, remove one.
ContextQA checks every pull request against the whole suite before merge and suggests new tests, edits and
retirements. A person approves each change.

## 1. Connect GitHub

In ContextQA, connect GitHub under **Integrations** and install the ContextQA GitHub App on the repo (read access).
Then enable the repo on the **PR Impact** page. Enabling it starts a code analysis of the repo, which maps the code to the
screens your tests use.

## 2. PR impact settings

| Setting | Video | What it does |
|---|---|---|
| Autonomy | **Upsert** | Each suggestion waits for a person. Approved ones are applied when the PR merges. |
| Archive policy | Archive, keep forever | Retired tests are archived with their history, not deleted, and can be restored. |
| Archive sign-off | Always on | Retiring a test always needs a person, in every mode. |

The other autonomy modes: **Read only** (analyse and suggest, change nothing) and **Autonomous** (apply suggestions above a
confidence threshold on merge without a click).

## 3. The prompts (Claude Code)

```
Build CON-38 and open a PR.
Build CON-39 and open a PR.
Build CON-40 and open a PR.
```

The prompts stay one line because the branch, base and PR title rules live in the repo's `CLAUDE.md`. See
[CLAUDE.md.example](CLAUDE.md.example) for the kind of rules it holds.

## 4. What happens on each PR

1. When the PR opens, ContextQA comments "analysing this change", then updates the comment with a table: tests to run
   as they are, tests to update (with the exact step edit), new tests to add, tests to retire, and an estimated risk.
   "Tests not run" means it is analysis only.
2. Review the suggestions in the comment or in ContextQA, and approve the ones you want.
3. Merge. ContextQA posts a second comment with what it applied: new tests are created as drafts, approved edits are
   made to the exact steps, retired tests are archived.

Suggestions you don't approve before the merge are not applied.
