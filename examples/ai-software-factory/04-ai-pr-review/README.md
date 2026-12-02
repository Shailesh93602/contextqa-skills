# 4. AI Pull Request Review

Video: https://youtu.be/kzq8G4DtBU8

The pull request from [video 2](../02-bug-report-to-verified-fix/) fixes a real GrowthBook bug. This video answers
the reviewer's question: does the fix break anything else, and what was actually tested?

## 1. What ContextQA does on its own

When the PR opens, ContextQA posts its PR impact comment (set up as in [video 3](../03-tests-in-sync-every-pr/)):
the existing tests that cover the change, suggested new tests with a confidence score, an estimated risk, and warnings
about tests whose result would not prove anything on this build (wrong host, missing variable).

## 2. The prompt (Claude Code, with the ContextQA MCP connected)

```
<PR URL> Review this PR, run affected test cases and provide feedback
```

The agent starts a run of the affected tests in ContextQA (you can follow it live there), waits for the results,
and posts a review on the PR.

## 3. The review

[sample-review.md](sample-review.md) is the review from the video, shortened. How to read it:

- **"Regression: none found"** answers "did this diff break something?". Every failure is checked against the
  diff, with its cause.
- **"Inconclusive"** means the test for the new behaviour didn't reach the changed step in this run, so the fix itself
  isn't proven yet. One green run isn't proof either: the same test passed in video 2.
- **"Needs a person"** lists what to do before merging.
