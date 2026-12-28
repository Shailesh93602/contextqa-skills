# A ContextQA case is red

**Judge first, repair second.** A red case says that something is different. It does not say that the app is broken. In our own small measurement on app upgrades, 10 of 17
red cases were screens that had changed on purpose.

## 1. Did it run at all?

`investigate_failure` with `result_id`, once per red case, all in one message.

- **0 steps, a crash, 503, a timeout, or a failed sign-in** → nothing was learned about the app. Find out first if a run is still active (`get_execution_status`): an
  active or unknown run is never started twice. Really ended → start it once more, alone, and keep both run links. Red again for such a reason → `blocked`, with the reason.
- **Several cases stop at the same step or the same control** → one cause. Judge it once.
- ContextQA adds its own verdict ("app bug" or "test needs update") and a confidence. Use it as a hint only. There it was right for 13 of 17 failures, and
  the four wrong ones were just as confident.

## 2. What changed?

Look at three things: the failed step and its screenshot, the page of the current app, and the code change between the last commit the case passed on (`passed_on`) and
now. Then do the failed step by hand, in a local browser: **can a user still do this and get the same outcome?**

| What you see | Verdict | Then |
|---|---|---|
| Yes, under another name, in another place or in another shape, and the change was meant (the request, a commit or a release note shows it) | **Screen changed on purpose** | Repair how the case finds the control (section 3) |
| Yes, but nothing shows that the change was meant | Unclear | Show it to the user. No repair yet |
| No, or the outcome is different from what the case checks | **App bug** | Leave the case as it is. Fix the app, or report the bug |
| The request itself changes that outcome | A new expectation | Show the old and the new outcome. Change the check only after the user's yes |
| It also fails on the old build, or on data an earlier run left behind | Not this change | Say so. Data → make the case set its own |
| You can't tell | Treat it as an app bug | Report it with what you saw |

Write the verdict and its evidence (the step, the old and the new control, the commit) in the receipt **before** you change a case.

## 3. Repair

- **A repair may change how a control is found or reached. It never changes what is checked**: not the expected value, not the check, not the order, and no step made optional
  or removed.
- Repair a control everywhere at once: `search_test_steps` with `query="element:<name>,"` finds every step that uses it. Then one `manage_test_step`
  `action="bulk_update"` per case with `test_case_id` and `update_steps=[{"id": <step>, "event": {<the whole event, with the new pwLocator>}}]`. Shared steps such as the sign-in are
  repaired once, in their own case.
- The new locator matches exactly one element and names its area. "strict mode violation" means it matched several. Healing does not start then.
- A text you got wrong when you wrote the case may be corrected once, when the request shows the right text. Write down the old and the new value.
- Run the repaired case again on the same build, to its end. A step hides everything after it, so the next red step is a new question: start again at section 1.

## 4. A step marked as healed

ContextQA found the control by itself. Open the step (`get_test_step_results`) and look: is it the right control? Yes → save the new locator as in section 3, so the next run does
not search again. No → the pass does not count.

## 5. Report

One line per red case: `<case>: app bug | changed on purpose, repaired | new expectation, needs your yes | did not run | unclear`, with the run link and the evidence. A repair is not a
catch. An app bug that the local checks had missed is one.
