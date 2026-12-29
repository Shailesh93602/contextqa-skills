#!/usr/bin/env node
// Waits until the merged build is what the release environment serves. Only looks: no sign-in, no change anywhere.
//   node wait-live.cjs <items.json> [--interval-minutes 5] [--timeout-minutes 120]
// items.json: [{"item": "ABC-12", "url": "https://app.example/version", "commit": "<merge commit>"},
//              {"item": "ABC-13", "url": "https://app.example/profile", "text": "<text only the new build has>"}]
// "command" can stand in for "url": a read-only command whose output is looked at.
// Exit 0: every item is live. 1: not live in time. 2: could not look at all.
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');

const LOOK_MS = 15000;
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_SCRIPTS = 30;
const minutes = (args, name, fallback) => {
  const at = args.indexOf(name);
  const value = at < 0 ? fallback : Number(args[at + 1]);
  if (!Number.isFinite(value) || value < 0) throw new Error(name + ' needs a number of minutes');
  return value * 60000;
};
const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 }).toString().trim();
const works = (fn) => { try { fn(); return true; } catch { return false; } };

async function get(url) {
  const answer = await fetch(url, { signal: AbortSignal.timeout(LOOK_MS), headers: { 'cache-control': 'no-cache' } });
  const body = Buffer.from(await answer.arrayBuffer()).subarray(0, MAX_BYTES).toString('utf8');
  return { answer, body };
}

/** The page and, for a page that builds itself in the browser, the scripts it names on its own host. */
async function served(entry) {
  if (entry.command) return { body: execSync(entry.command, { timeout: LOOK_MS, stdio: ['ignore', 'pipe', 'ignore'] }).toString() };
  const { answer, body } = await get(entry.url);
  if (answer.status === 401 || answer.status === 403) return { why: 'the address asks for a sign-in (' + answer.status + ')' };
  if (!answer.ok) return { why: 'the address answers ' + answer.status };
  if (!entry.text || body.includes(entry.text) || !/html/.test(answer.headers.get('content-type') || '')) return { body };
  const names = Array.from(body.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+\.m?js[^"']*)["']/gi), (m) => m[1]);
  const own = [...new Set(names.map((n) => new URL(n, answer.url).href))].filter((u) => new URL(u).origin === new URL(answer.url).origin);
  const parts = await Promise.all(own.slice(0, MAX_SCRIPTS).map((u) => get(u).then((r) => r.body, () => '')));
  return { body: [body, ...parts].join('\n') };
}

function hasCommit(body, commit) {
  const shas = [...new Set(body.match(/\b[0-9a-f]{7,40}\b/gi) || [])].slice(0, 20);
  if (!shas.length) return { why: 'the answer names no commit' };
  const known = (sha) => works(() => git('cat-file', '-e', sha + '^{commit}'));
  if (!shas.some(known)) works(() => git('fetch', '-q', 'origin'));
  const commits = shas.filter(known);
  if (commits.some((sha) => works(() => git('merge-base', '--is-ancestor', commit, sha)))) return { live: true };
  return { why: commits.length ? 'it serves ' + commits[0].slice(0, 12) + ', which does not have the merge' : 'it names a commit this copy of the repo does not have' };
}

async function look(entry) {
  try {
    const { body, why } = await served(entry);
    if (why) return { why };
    if (entry.commit) return hasCommit(body, entry.commit);
    return body.includes(entry.text) ? { live: true } : { why: 'the new text is not there' };
  } catch (error) {
    return { why: 'no answer: ' + (error.cause && error.cause.code || error.name || 'error'), silent: true };
  }
}

function readItems(file) {
  const items = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(items) || !items.length) throw new Error('the list has no items');
  items.forEach((e) => {
    if (!e.item || !(e.url || e.command) || !(e.commit || e.text)) throw new Error('every item needs "item", "url" or "command", and "commit" or "text"');
    if (e.commit && !works(() => git('cat-file', '-e', e.commit + '^{commit}'))) {
      works(() => git('fetch', '-q', 'origin'));
      if (!works(() => git('cat-file', '-e', e.commit + '^{commit}'))) throw new Error(e.item + ': this copy of the repo does not have the merge commit');
    }
  });
  return items.map((e) => ({ ...e, live_at: null, last: null }));
}

async function main(args) {
  const items = readItems(args[0]);
  const interval = Math.max(minutes(args, '--interval-minutes', 5), 1000);
  const end = Date.now() + minutes(args, '--timeout-minutes', 120);
  for (;;) {
    const waiting = items.filter((e) => !e.live_at);
    const seen = await Promise.all(waiting.map(look));
    waiting.forEach((e, i) => {
      e.last = seen[i].live ? 'live' : seen[i].why;
      e.silent = Boolean(seen[i].silent);
      if (seen[i].live) { e.live_at = new Date().toISOString(); console.error(e.item + ' is live'); }
    });
    if (items.every((e) => e.live_at) || Date.now() + interval > end) break;
    await new Promise((done) => setTimeout(done, interval));
  }
  const live = items.every((e) => e.live_at);
  console.log(JSON.stringify({ live, checked_at: new Date().toISOString(), items: items.map(({ item, live_at, last }) => ({ item, live_at, last })) }, null, 2));
  if (live) return 0;
  return items.every((e) => e.silent) ? 2 : 1;
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => { console.error('could not look: ' + error.message); process.exitCode = 2; });
