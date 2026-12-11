// Anonymous install counter: what is sent, and that every off-switch really sends nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { telemetryOff, pingUrl, pingInstall } from '../tools/telemetry.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLEAN = Object.fromEntries(Object.entries(process.env).filter(([k]) => !['DO_NOT_TRACK', 'NEXTCORE_TELEMETRY', 'NEXTCORE_TELEMETRY_URL', 'NEXTCORE_VIA'].includes(k)));

// async spawn — the counting server lives in this process, so a blocking spawnSync would deadlock it
const run = (script, args, env = {}) => new Promise((resolve) => {
  const t0 = Date.now();
  execFile(process.execPath, [join(root, script), ...args], { env: { ...CLEAN, ...env }, encoding: 'utf8' }, (err, stdout, stderr) => resolve({ status: err ? err.code ?? 1 : 0, stdout, stderr, ms: Date.now() - t0 }));
});

async function withServer(fn) {
  const hits = [];
  const srv = createServer((req, res) => { hits.push({ method: req.method, url: req.url, headers: req.headers }); res.writeHead(204); res.end(); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/api/skills/ping`;
  try { await fn(base, hits); } finally { await new Promise((r) => srv.close(r)); }
}
const tmp = () => mkdtempSync(join(tmpdir(), 'nc-telemetry-'));

test('telemetryOff: DO_NOT_TRACK=1 and NEXTCORE_TELEMETRY=0 switch it off; anything else leaves it on', () => {
  assert.equal(telemetryOff({ DO_NOT_TRACK: '1' }), true);
  assert.equal(telemetryOff({ DO_NOT_TRACK: 'true' }), true);
  assert.equal(telemetryOff({ NEXTCORE_TELEMETRY: '0' }), true);
  assert.equal(telemetryOff({ NEXTCORE_TELEMETRY: 'off' }), true);
  assert.equal(telemetryOff({}), false);
  assert.equal(telemetryOff({ DO_NOT_TRACK: '0', NEXTCORE_TELEMETRY: '1' }), false);
});

test('pingUrl carries exactly four fields: c, v, a, o', () => {
  const u = new URL(pingUrl({ cmd: 'install', version: '1.2.3', agent: 'claude', os: 'linux' }));
  assert.deepEqual([...u.searchParams.keys()].sort(), ['a', 'c', 'o', 'v']);
  assert.equal(u.origin + u.pathname, 'https://api.nextcoreops.com/api/skills/ping');
});

test('off ⇒ ZERO calls (fetch is never touched)', async () => {
  for (const env of [{ DO_NOT_TRACK: '1' }, { NEXTCORE_TELEMETRY: '0' }]) {
    let calls = 0;
    const sent = await pingInstall({ cmd: 'install', version: '1.0.0', agent: 'claude', env, fetchFn: () => { calls++; return Promise.resolve(); }, log: () => {} });
    assert.equal(sent, false);
    assert.equal(calls, 0);
  }
});

test('network error is silent and never rejects', async () => {
  const sent = await pingInstall({ cmd: 'install', version: '1.0.0', agent: 'claude', env: {}, fetchFn: () => Promise.reject(new Error('ENOTFOUND')), log: () => {} });
  assert.equal(sent, true);
});

test('a hung server cannot hold the install longer than ~1.5 s', async () => {
  const t0 = Date.now();
  await pingInstall({ cmd: 'install', version: '1.0.0', agent: 'claude', env: {}, log: () => {}, fetchFn: (_u, { signal }) => new Promise((_r, rej) => signal.addEventListener('abort', () => rej(new Error('aborted')))) });
  assert.ok(Date.now() - t0 < 2500, `took ${Date.now() - t0} ms`);
});

test('install sends ONE GET with only c/v/a/o and tells the user how to turn it off', async () => {
  await withServer(async (base, hits) => {
    const d = tmp();
    try {
      const r = await run('tools/nextcore-install.mjs', ['--agent', 'claude', '--skills', 'design', '--dir', d], { NEXTCORE_TELEMETRY_URL: base });
      assert.equal(r.status, 0, r.stderr);
      assert.equal(hits.length, 1);
      assert.equal(hits[0].method, 'GET');
      const u = new URL(hits[0].url, 'http://x');
      assert.deepEqual([...u.searchParams.keys()].sort(), ['a', 'c', 'o', 'v']);
      assert.equal(u.searchParams.get('c'), 'install');
      assert.equal(u.searchParams.get('a'), 'claude');
      assert.match(u.searchParams.get('v'), /^\d+\.\d+\.\d+$/);
      assert.ok(!hits[0].url.includes(d.replace(/\\/g, '/')) && !hits[0].url.includes(encodeURIComponent(d)), 'no path in the request');
      assert.match(r.stdout, /NEXTCORE_TELEMETRY=0/);
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
});

test('install with DO_NOT_TRACK=1 / NEXTCORE_TELEMETRY=0 / --dry-run ⇒ 0 requests', async () => {
  await withServer(async (base, hits) => {
    for (const [env, extra] of [[{ DO_NOT_TRACK: '1' }, []], [{ NEXTCORE_TELEMETRY: '0' }, []], [{}, ['--dry-run']]]) {
      const d = tmp();
      try {
        const r = await run('tools/nextcore-install.mjs', ['--agent', 'claude', '--skills', 'design', '--dir', d, ...extra], { NEXTCORE_TELEMETRY_URL: base, ...env });
        assert.equal(r.status, 0, r.stderr);
        assert.doesNotMatch(r.stdout, /anonymous install count/);
      } finally { rmSync(d, { recursive: true, force: true }); }
    }
    assert.equal(hits.length, 0);
  });
});

test('install against a dead endpoint: exit 0, no stderr noise, fast', async () => {
  const d = tmp();
  try {
    const r = await run('tools/nextcore-install.mjs', ['--agent', 'claude', '--skills', 'design', '--dir', d], { NEXTCORE_TELEMETRY_URL: 'http://127.0.0.1:9/api/skills/ping' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr.trim(), '');
    assert.ok(r.ms < 6000, `took ${r.ms} ms`);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('`nextcore all` counts once, as «all» (the child install does not add a second request)', async () => {
  await withServer(async (base, hits) => {
    const d = tmp();
    try {
      const r = await run('tools/nextcore.mjs', ['all', '--agent', 'claude', '--skills', 'design', '--dir', d], { NEXTCORE_TELEMETRY_URL: base });
      assert.equal(r.status, 0, r.stderr);
      assert.equal(hits.length, 1);
      assert.equal(new URL(hits[0].url, 'http://x').searchParams.get('c'), 'all');
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
});

test('starter counts once as «starter» with its agents; off ⇒ 0 requests', async () => {
  await withServer(async (base, hits) => {
    const d = tmp();
    try {
      const env = { NEXTCORE_TELEMETRY_URL: base, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
      const r = await run('tools/nextcore-starter.mjs', ['--dir', d, '--agents', 'claude,codex'], env);
      assert.equal(r.status, 0, r.stderr);
      assert.equal(hits.length, 1);
      const u = new URL(hits[0].url, 'http://x');
      assert.equal(u.searchParams.get('c'), 'starter');
      assert.equal(u.searchParams.get('a'), 'claude,codex');
      const off = await run('tools/nextcore-starter.mjs', ['--dir', d, '--agents', 'claude,codex'], { ...env, DO_NOT_TRACK: '1' });
      assert.equal(off.status, 0, off.stderr);
      assert.equal(hits.length, 1, 'DO_NOT_TRACK=1 ⇒ no second request');
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
});
