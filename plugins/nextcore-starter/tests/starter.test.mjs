// nextcore-starter: installed into an empty repo it must create the files and hooks, block a bad commit, pass a good one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.env.NEXTCORE_TELEMETRY ??= '0'; // the tool tests must never ping the real counter

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const tool = join(root, 'cli/nextcore-starter.mjs');
const ID = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid' };
const sh = (cmd, a, cwd) => spawnSync(cmd, a, { cwd, encoding: 'utf8', env: { ...process.env, ...ID } });
const install = (dir, extra = []) => sh(process.execPath, [tool, '--dir', dir, ...extra], dir);
const fresh = () => mkdtempSync(join(tmpdir(), 'starter-'));

const GOOD = `fix(cart): #12 keep the coupon when the cart is re-priced

Problem: 41 of 300 checkouts lost the coupon after changing quantity
Root cause: reprice() rebuilds lines from the catalog and drops line.coupon (src/cart.ts:88)
Fix:
  - carry coupon through reprice()
Measured: \`npm test -- cart\` → 18/18
`;

test('starter: empty repo gets rules, workflows, commands, hooks, GitHub templates for all three agents', () => {
  const dir = fresh();
  const r = install(dir);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  for (const f of ['.nextcore/starter/rules-core.md', '.nextcore/starter/workflows/issue-cycle.md', '.nextcore/tools/commit-trail.mjs',
    '.nextcore/tools/issue-claim.mjs', '.githooks/commit-msg', '.githooks/pre-commit', '.claude/commands/handoff.md',
    '.agent/workflows/done-six-points.md', '.github/pull_request_template.md', '.github/ISSUE_TEMPLATE/task.yml']) assert.ok(existsSync(join(dir, f)), f);
  for (const f of ['CLAUDE.md', 'AGENTS.md', 'GEMINI.md']) assert.match(readFileSync(join(dir, f), 'utf8'), /nextcore-starter:start/);
  assert.equal(sh('git', ['config', 'core.hooksPath'], dir).stdout.trim(), '.githooks');
});

test('starter: idempotent — a second run changes nothing and keeps a single block', () => {
  const dir = fresh();
  install(dir);
  const r = install(dir);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /wrote 0/);
  assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8').split('nextcore-starter:start').length, 2);
});

test('starter: the installed hooks block a bad commit and let a good one through', () => {
  const dir = fresh();
  install(dir);
  writeFileSync(join(dir, 'a.txt'), 'x\n');
  sh('git', ['add', 'a.txt'], dir);
  const bad = sh('git', ['commit', '-m', 'fix: change polling.'], dir);
  assert.notEqual(bad.status, 0, 'a bad message must be blocked');
  assert.match(bad.stderr, /Root cause:/);
  const ok = sh('git', ['commit', '-m', GOOD], dir);
  assert.equal(ok.status, 0, ok.stderr);
});

test('starter: pre-commit refuses secret files; .env.example passes', () => {
  const dir = fresh();
  install(dir);
  writeFileSync(join(dir, '.env'), 'TOKEN=x\n');
  sh('git', ['add', '-f', '.env'], dir);
  const r = sh('git', ['commit', '-m', 'chore(env): #1 add env'], dir);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /secret-looking/);
  sh('git', ['reset', '-q'], dir);
  writeFileSync(join(dir, '.env.example'), 'TOKEN=\n');
  sh('git', ['add', '.env.example'], dir);
  assert.equal(sh('git', ['commit', '-m', 'chore(env): #1 add example'], dir).status, 0);
});

test('starter: --agents cursor, copilot, windsurf write one marked block each; re-run changes nothing; the user\'s own text survives', () => {
  const dir = fresh();
  const files = ['.cursor/rules/nextcore-starter.mdc', '.github/copilot-instructions.md', '.windsurfrules'];
  mkdirSync(join(dir, '.github'), { recursive: true });
  writeFileSync(join(dir, '.github/copilot-instructions.md'), 'Our own Copilot rules.\n');
  writeFileSync(join(dir, '.windsurfrules'), 'Our own Windsurf rules');
  const r = install(dir, ['--agents', 'cursor,copilot,windsurf']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  for (const f of files) assert.equal(readFileSync(join(dir, f), 'utf8').split('nextcore-starter:start').length, 2, f);
  assert.match(readFileSync(join(dir, files[0]), 'utf8'), /^---\ndescription: .*\nalwaysApply: true\n---\n\n<!-- nextcore-starter:start -->/);
  assert.match(readFileSync(join(dir, files[1]), 'utf8'), /^Our own Copilot rules\.\n\n<!-- nextcore-starter:start -->/);
  assert.match(readFileSync(join(dir, files[2]), 'utf8'), /^Our own Windsurf rules\n\n<!-- nextcore-starter:start -->/);
  assert.ok(!existsSync(join(dir, 'CLAUDE.md')) && !existsSync(join(dir, 'AGENTS.md')) && !existsSync(join(dir, 'GEMINI.md')));
  const before = files.map((f) => readFileSync(join(dir, f), 'utf8'));
  writeFileSync(join(dir, files[1]), before[1].replace('Our own Copilot rules.', 'Our own Copilot rules, edited.'));
  const again = install(dir, ['--agents', 'cursor,copilot,windsurf']);
  assert.match(again.stdout, /wrote 0/);
  assert.deepEqual([before[0], before[2]], [files[0], files[2]].map((f) => readFileSync(join(dir, f), 'utf8')));
  assert.match(readFileSync(join(dir, files[1]), 'utf8'), /edited\./);
});

test('starter: --agents limits the output; unknown agent is rejected; a foreign hooksPath is left alone', () => {
  const dir = fresh();
  sh('git', ['init', '-q'], dir);
  sh('git', ['config', 'core.hooksPath', '.husky'], dir);
  const r = install(dir, ['--agents', 'codex']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(dir, 'AGENTS.md')));
  assert.ok(!existsSync(join(dir, 'CLAUDE.md')) && !existsSync(join(dir, 'GEMINI.md')));
  assert.equal(sh('git', ['config', 'core.hooksPath'], dir).stdout.trim(), '.husky');
  assert.equal(install(dir, ['--agents', 'nope']).status, 2);
});
