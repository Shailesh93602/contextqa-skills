// The release check starts only when the merged build is really served.
// Run: node --test tests/*.test.cjs
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const script = path.join(__dirname, '..', 'skills', 'cqa-release-scorecard', 'scripts', 'wait-live.cjs');

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'live-'));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: dir }).toString().trim();
  git('init', '-q');
  const commit = (m) => { git('-c', 'core.hooksPath=/dev/null', 'commit', '-q', '--allow-empty', '-m', m); return git('rev-parse', 'HEAD'); };
  return { dir, before: commit('before'), merge: commit('merge'), after: commit('after') };
}

async function withServer(answer, use) {
  const server = http.createServer(answer);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try { return await use('http://127.0.0.1:' + server.address().port); } finally { server.closeAllConnections(); server.close(); }
}

function run(dir, items, ...args) {
  const file = path.join(dir, 'items.json');
  fs.writeFileSync(file, JSON.stringify(items));
  return new Promise((done) => {
    const child = spawn(process.execPath, [script, file, ...args], { cwd: dir });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.on('close', (status) => done({ status, result: out ? JSON.parse(out) : null }));
  });
}
const once = ['--timeout-minutes', '0'];

test('a later build than the merge is live, an older one is not', async () => {
  const r = repo();
  let sha = r.before;
  await withServer((q, s) => s.end(JSON.stringify({ commit: sha })), async (url) => {
    const items = [{ item: 'A-1', url, commit: r.merge }];
    const old = await run(r.dir, items, ...once);
    assert.equal(old.status, 1);
    assert.match(old.result.items[0].last, /does not have the merge/);
    sha = r.after;
    const now = await run(r.dir, items, ...once);
    assert.equal(now.status, 0);
    assert.ok(now.result.items[0].live_at);
  });
});

test('a page that answers 200 without the new text is not live', async () => {
  const r = repo();
  await withServer((q, s) => { s.setHeader('content-type', 'text/html'); s.end('<div id="app"></div>'); }, async (url) => {
    const { status, result } = await run(r.dir, [{ item: 'A-1', url: url + '/any/path', text: 'Archive list' }], ...once);
    assert.equal(status, 1);
    assert.equal(result.items[0].last, 'the new text is not there');
  });
});

test('the text may be in a script the page loads from its own host', async () => {
  const r = repo();
  await withServer((q, s) => {
    if (q.url === '/assets/a1.js') return s.end('x("Archive list")');
    s.setHeader('content-type', 'text/html');
    return s.end('<script type="module" src="/assets/a1.js"></script>');
  }, async (url) => assert.equal((await run(r.dir, [{ item: 'A-1', url, text: 'Archive list' }], ...once)).status, 0));
});

test('it waits, and each item gets its own time', async () => {
  const r = repo();
  let looks = 0;
  await withServer((q, s) => { looks += q.url === '/b' ? 1 : 0; s.end(q.url === '/a' || looks > 1 ? 'new' : 'old'); }, async (url) => {
    const items = [{ item: 'A-1', url: url + '/a', text: 'new' }, { item: 'A-2', url: url + '/b', text: 'new' }];
    const { status, result } = await run(r.dir, items, '--interval-minutes', '0.01', '--timeout-minutes', '0.5');
    assert.equal(status, 0);
    assert.ok(result.items[0].live_at < result.items[1].live_at);
  });
});

test('a sign-in page, a dead address and a bad list are never "live"', async () => {
  const r = repo();
  await withServer((q, s) => { s.statusCode = 401; s.end('new'); }, async (url) => {
    const { status, result } = await run(r.dir, [{ item: 'A-1', url, text: 'new' }], ...once);
    assert.equal(status, 1);
    assert.match(result.items[0].last, /sign-in/);
  });
  assert.equal((await run(r.dir, [{ item: 'A-1', url: 'http://127.0.0.1:1', text: 'new' }], ...once)).status, 2);
  assert.equal((await run(r.dir, [{ item: 'A-1', url: 'http://127.0.0.1:1' }], ...once)).status, 2);
});
