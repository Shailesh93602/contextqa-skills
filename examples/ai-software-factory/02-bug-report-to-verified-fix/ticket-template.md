# Ticket template

The shape of the ticket in the video (GRO-12, GrowthBook issue #6663). Copy it and replace the details.

```
Title: Deleting a shared rule from the staging tab also deletes it from production

Precondition:
- Feature flag "shared-rule-test" exists with one targeting rule applied to staging and production.
  If the rule already exists, skip creating it. If there is an open draft, discard it first.

Steps:
1. Sign in and open Features.
2. Open the flag "shared-rule-test".
3. Go to the "staging" environment tab.
4. On the rule, open the three-dot menu and click Delete.
5. Confirm the deletion.
6. Click "Save deletion".
7. Open the "production" environment tab.

Expected: the staging tab shows 0 rules, the production tab still shows 1 rule.
Actual: both tabs show 0 rules. The rule is gone from production too.
```

Avoid tickets like "deleting rules is broken": an AI agent can't follow them, and neither can a new teammate.
