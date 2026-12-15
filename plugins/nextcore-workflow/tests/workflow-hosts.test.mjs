// issue-claim on GitLab (stand-in glab) and Gitea / Forgejo (a local fake server): claim, collision, release --close, host detection.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const tool = join(root, 'plugins/nextcore-workflow/skills/nextcore-workflow/scripts/issue-claim.mjs');
const fixtures = join(root, 'plugins/nextcore-workflow/tests/fixtures');
const ENV = { ...process.env, ISSUE_CLAIM_AS: '', ISSUE_CLAIM_HOST: '', GITEA_TOKEN: 'secret-for-tests' };

// ── GitLab: stand-in glab, state in a JSON file ──
function gitlabWorld(issues = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'gl-'));
  const state = join(dir, 'state.json');
  writeFileSync(state, JSON.stringify({ login: 'gl-dev', id: 7, issues, nextId: 900, calls: [] }));
  const run = (a, env = {}) => spawnSync(process.execPath, [tool, ...a], {
    cwd: dir, encoding: 'utf8', env: { ...ENV, NEXTCORE_GLAB: join(fixtures, 'fake-glab.mjs'), FAKE_GLAB_STATE: state, ...env },
  });
  return { dir, run, state: () => JSON.parse(readFileSync(state, 'utf8')), setBody: (n, d) => { const s = JSON.parse(readFileSync(state, 'utf8')); s.issues[n].description = d; writeFileSync(state, JSON.stringify(s)); } };
}
const glIssue = () => ({ description: '', state: 'opened', notes: [], labels: [], assignees: [] });

// ── Gitea: a real HTTP server in a child process (the tool runs with spawnSync, so the server cannot live in this process) ──
const servers = [];
async function giteaWorld() {
  const child = spawn(process.execPath, [join(fixtures, 'fake-gitea.mjs')], { stdio: ['ignore', 'pipe', 'inherit'] });
  servers.push(child);
  const port = await new Promise((ok, no) => { child.stdout.once('data', (d) => ok(/PORT (\d+)/.exec(String(d))[1])); child.once('error', no); });
  const url = `http://127.0.0.1:${port}`;
  const run = (a, env = {}) => spawnSync(process.execPath, [tool, ...a], { cwd: tmpdir(), encoding: 'utf8', env: { ...ENV, GITEA_URL: url, ...env } });
  const state = async () => (await fetch(`${url}/__state`)).json();
  const patch = (n, body) => fetch(`${url}/api/v1/repos/acme/shop/issues/${n}`, { method: 'PATCH', headers: { authorization: 'token x', 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { run, state, patch };
}
after(() => servers.forEach((c) => c.kill()));

test('issue-claim on GitLab: claim → label + assignee; a second agent is blocked; release --close checks the checklist', () => {
  const w = gitlabWorld({ 12: glIssue() });
  const a = ['--host', 'gitlab', '--repo', 'acme/shop'];
  const r = w.run(['claim', '12', '--as', 'agent-a', '--ttl', '2h', '--json', ...a]);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  const s1 = w.state();
  assert.equal(s1.issues[12].notes.length, 1);
  assert.match(s1.issues[12].notes[0].body, /^<!-- issue-claim \{"op":"claim","by":"agent-a"/);
  assert.deepEqual(s1.issues[12].labels, ['status:in-progress']);
  assert.deepEqual(s1.issues[12].assignees, [7]);
  assert.ok(s1.calls.some((c) => c.startsWith('POST projects/acme%2Fshop/issues/12/notes')), 'the project path is URL-encoded');

  assert.equal(w.run(['status', '12', ...a]).status, 3, 'status exits 3 while held');
  const other = w.run(['claim', '12', '--as', 'agent-b', ...a]);
  assert.equal(other.status, 2);
  assert.match(other.stdout, /claimed by agent-a/);

  w.setBody(12, '- [ ] still to do\n- [x] done');
  const refused = w.run(['release', '12', '--as', 'agent-a', '--close', ...a]);
  assert.equal(refused.status, 3);
  assert.match(refused.stdout, /still to do/);
  w.setBody(12, '- [x] done');
  assert.equal(w.run(['release', '12', '--as', 'agent-a', '--close', ...a]).status, 0);
  const s2 = w.state().issues[12];
  assert.equal(s2.state, 'closed');
  assert.deepEqual(s2.labels, []);
  assert.deepEqual(s2.assignees, []);
  assert.equal(w.run(['status', '12', ...a]).status, 0, 'free after release');
});

test('issue-claim on GitLab: the forge is read from `git remote get-url origin`, nested groups included', () => {
  const w = gitlabWorld({ 3: glIssue() });
  const sh = (...a) => spawnSync('git', a, { cwd: w.dir, encoding: 'utf8' });
  sh('init', '-q');
  sh('remote', 'add', 'origin', 'git@gitlab.example.com:acme/platform/shop.git');
  const r = w.run(['claim', '3', '--as', 'agent-a']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(w.state().calls.some((c) => c.includes('projects/acme%2Fplatform%2Fshop/issues/3/notes')), w.state().calls.join('\n'));
  assert.equal(w.run(['claim', '3', '--as', 'agent-b']).status, 2);
});

test('issue-claim on Gitea / Forgejo: claim, collision, release --close (label created on first use, assignee set and cleared)', async () => {
  const g = await giteaWorld();
  const a = ['--host', 'gitea', '--repo', 'acme/shop'];
  const r = g.run(['claim', '12', '--as', 'agent-a', '--json', ...a]);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  let s = await g.state();
  assert.equal(s.issues[12].comments.length, 1);
  assert.deepEqual(s.labels.map((l) => l.name), ['status:in-progress']);
  assert.deepEqual(s.issues[12].labels, [s.labels[0].id]);
  assert.deepEqual(s.issues[12].assignees, ['gitea-dev']);

  const other = g.run(['claim', '12', '--as', 'agent-b', ...a]);
  assert.equal(other.status, 2);
  assert.match(other.stdout, /claimed by agent-a/);

  await g.patch(12, { body: '- [ ] open item' });
  assert.equal(g.run(['release', '12', '--as', 'agent-a', '--close', ...a]).status, 3);
  await g.patch(12, { body: '- [x] done' });
  assert.equal(g.run(['release', '12', '--as', 'agent-a', '--close', ...a]).status, 0);
  s = await g.state();
  assert.equal(s.issues[12].state, 'closed');
  assert.deepEqual(s.issues[12].labels, []);
  assert.deepEqual(s.issues[12].assignees, []);
});

test('issue-claim on Gitea: no token or an unknown --host is a clear error, not a stack trace', async () => {
  const g = await giteaWorld();
  const noToken = g.run(['status', '1', '--host', 'gitea', '--repo', 'acme/shop'], { GITEA_TOKEN: '', FORGEJO_TOKEN: '' });
  assert.equal(noToken.status, 1);
  assert.match(noToken.stderr, /needs an access token in \$GITEA_TOKEN/);
  const bad = g.run(['status', '1', '--host', 'bitbucket']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /--host wants github, gitlab or gitea/);
});
