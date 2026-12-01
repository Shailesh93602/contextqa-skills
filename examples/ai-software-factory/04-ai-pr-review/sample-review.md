# Sample review (from video 4, shortened)

The review an agent posted on the GrowthBook fix PR, using ContextQA's runs as evidence. Test and run numbers are
from that demo workspace.

---

## Journey review: Inconclusive

**Is there a regression from this PR's code changes? None found.**
- No failure happened at a step this diff changes.
- Every failure has a cause outside the diff (below).
- The journeys that delete rules passed.

The verdict stays **Inconclusive** for one reason: the journey for the new behaviour (deleting a shared rule from a
single environment tab, TC-212) still hasn't reached the delete.

## What was tested

- Commit `0962083`, environment `default_environment`. Environment version unverified: the image tag doesn't name
  the commit, only that the running build has the PR's changes.
- 24 journeys affected: 4 must re-run, 20 should re-run, 3 coverage gaps. Risk: medium.
- Run 280: 16 passed, 8 failed. Earlier runs on the same commit: 3 passed and 21 failed, then 5 passed and 19 failed.

## Regression check

| Question | Answer | Evidence |
|---|---|---|
| Does deleting a rule still work? | Yes | TC-411 creates a rule, opens Delete, sees the warning text, saves the deletion, and the rule is gone. |
| Did adding, editing, reordering, publishing or switching tabs break? | No | The tests for each passed in run 280. |

## Failures

| Test | What happened | Why it isn't this PR |
|---|---|---|
| TC-212 | Step 11, "Click on Draft card menu": no draft on `shared-rule-test` to discard | The journey's own setup, 22 steps before the delete. Other tests had edited the same flag. |
| A publish | 400 "something changed while you were reviewing the draft" (stale-draft check) | Other tests edited the same flag at the same time. |
| A Save to Draft | "can only make changes to draft revisions" | Another test published that draft mid-run. Creating rules isn't in the diff, and it passed in the earlier runs. |
| Two tests | The Add Rule modal didn't open (in one, the locator matched the wrong button) | Not in the diff. |
| One test | A step was skipped | Not in the diff. |

ContextQA's first label on some failures was "app bug". The reviewer checked each one against the diff before
deciding.

## Code reading (the reviewer agent's reading, not ContextQA's)

Without an environment, the delete behaves exactly as before. No path found where existing callers change.

## Needs a person

1. Get TC-212 to reach the delete: give it its own data, then re-run it.
2. Create the 3 coverage gaps. They are approved, but only created when the PR merges.

**Caveats:** TC-212's setup has a hard-coded URL; there is no baseline run from before the PR; the environment
version is unverified; 24 tests share the same flags and run in parallel.

---

*Advisory review by an agent using ContextQA evidence. A person makes the merge call.*
