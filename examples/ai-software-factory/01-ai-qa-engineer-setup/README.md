# 1. Add an AI QA Engineer to Your Existing App

Video: https://youtu.be/CIH8QBKf6To

The app in the video is [GrowthBook](https://github.com/growthbook/growthbook), an open-source feature-flag and
A/B testing platform, run locally with its own Docker Compose file.

## Before you start

- A URL ContextQA's cloud browser can reach: your staging or QA server, or a tunnel. Not `localhost`.
- A test account without 2FA or CAPTCHA, on test data. The crawler clicks real buttons: it creates, edits and deletes
  records. Never give it production credentials.
- Repo access is read-only. Suggested tests stay drafts until someone approves them.

## 1. Run the app

```bash
git clone https://github.com/growthbook/growthbook.git
cd growthbook
docker compose up -d        # app on http://localhost:3000, API on http://localhost:3100
```

## 2. Give it a public URL

ContextQA's browser runs in the cloud, so it can't open your `localhost`. If you have no staging server, use a
Cloudflare quick tunnel ([install cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/)).
GrowthBook's front end calls its API on a second port, so it needs two tunnels:

```bash
cloudflared tunnel --url http://localhost:3000   # prints https://<app>.trycloudflare.com
cloudflared tunnel --url http://localhost:3100   # prints https://<api>.trycloudflare.com
```

Then tell GrowthBook its public URLs, or the page loads but every API call goes to `localhost` and fails. Copy
[`docker-compose.override.yml`](docker-compose.override.yml) next to GrowthBook's `docker-compose.yml`, put the two
tunnel URLs in it, and restart:

```bash
docker compose up -d
```

Open the app tunnel URL in a browser and create a test account. Quick-tunnel URLs change every time `cloudflared`
restarts; when they do, update the override and the app URL in ContextQA.

If you'd rather not run a tunnel yourself, onboarding's "Localhost, right now" option opens one from your machine.

## 3. Onboarding in ContextQA

Sign up at [ship.contextqa.com](https://ship.contextqa.com), create an organisation, and tick
"add website to knowledge base". Then the seven onboarding steps:

1. **App:** paste the app tunnel URL, click Check connection, write 3–4 sentences about the app (brief it like a new
   QA hire), choose "provide credentials" and enter the test account. ContextQA signs in on its own while you watch.
2. **What hurts today:** pick what matters most.
3. **Code:** connect GitHub (read-only) and pick the repo.
4. **Tickets:** connect Linear (or Jira) and set the bug-reproduction rules. By default only tickets labelled "Bug"
   are reproduced; set per-ticket and per-day limits if you widen it.
5. **AI agent (MCP):** add the MCP server to your coding agent:

   ```bash
   claude mcp add --transport http contextqa https://mcp.contextqa.com/mcp
   ```

   The first tool call opens a browser to sign in. Then check the connection from the agent with this prompt:

   ```
   Which ContextQA organisation and workspace am I connected to?
   ```

6. **Team:** invite people, or skip.
7. **Plan:** start the trial.

Onboarding then starts a code analysis and a crawl of the app. They take a while; the results show on the
Requirements page.
