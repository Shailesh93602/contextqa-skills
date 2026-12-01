# 2. From Bug Report to Verified Fix with AI

Video: https://youtu.be/kmhSIRRvajs

A real GrowthBook issue, [#6663](https://github.com/growthbook/growthbook/issues/6663): deleting a shared targeting
rule from one environment tab deletes it from every environment. ContextQA reproduces it in a browser, an AI agent
fixes it, and ContextQA re-runs the same test when the ticket moves to QA.

Needs the setup from [video 1](../01-ai-qa-engineer-setup/): the app, a test login, the repo, Linear, and the MCP
server in your coding agent.

## 1. Settings

In ContextQA's **Bug reproduction** settings:

- **Environment:** the environment that holds the app URL and the test login. A ticket can pick another one with a
  label like `env:staging`.
- **Trigger on:** a Bug label being added, the description being edited, or a `/reproduce` comment.
- **Re-validate fixes:** turn it on and pick the trigger statuses (the video uses "In Progress QA" and "Ready for QA").
  When a reproduced ticket moves to one of them, ContextQA re-runs the saved test and comments Fixed, Not fixed or
  Could not verify. Each re-validation is charged as one test run.

## 2. Write the ticket so a machine can reproduce it

See [ticket-template.md](ticket-template.md). What makes it work the first time: a precondition, numbered steps
that name what's on the screen, and an expected result you can check.

## 3. The prompts (Claude Code, with the ContextQA MCP connected)

Reproduce:

```
<Linear ticket URL> reproduce this issue
```

ContextQA posts the verdict on the ticket with a **"Hand off to Claude or Codex"** block. Paste that block into the
agent as the second prompt, and it finds the cause, fixes it and opens a pull request.

Verify: move the ticket to one of the re-validate statuses. No prompt needed.
