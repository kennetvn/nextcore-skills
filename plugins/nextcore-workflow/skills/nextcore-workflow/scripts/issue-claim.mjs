#!/usr/bin/env node
// issue-claim — a light claim lock on a GitHub issue or on ONE PHASE of it, no server: comments with an expiry, plus a
// label and an assignee. Also the two messages a team needs while sharing an issue: "I need X" and "this is ready to reuse".
//
// Why: several agents (and people) pick work from the same issue list. Without a claim two of them build the same thing;
// with a claim that never expires, a crashed session holds the issue forever. With one lock per issue, a 10-phase issue
// is worked by one agent at a time while the others idle. The comment is the lock; the label and assignee only make it
// visible in the issue list.
//
//   issue-claim claim 12 [--phase P3] [--ttl 2h] [--as agent-a] [--note "plan in one line"]
//   issue-claim claim 12 --force-with-lease 987654   # take over ONLY the claim whose comment id you read
//   issue-claim renew 12 [--phase P3] --progress "what moved since the last renew" [--ttl 2h]
//   issue-claim status 12 [--phase P3]               # every live claim, open asks, workbench (exit 0 free, 3 held)
//   issue-claim release 12 [--phase P3] [--close]    # drop the claim; --close also closes the issue, refused while
//                                                    # another claim is live or an unchecked "- [ ]" item names no #issue
//   issue-claim ask 12 --need "one concrete thing" [--phase P3]   # ask whoever is closest to it (a wrench, a build, a fact)
//   issue-claim answer 12 <ask-id> --note "where it is / the result"
//   issue-claim bench 12 --note "what is set up and reusable" [--phase P1]   # the door is open: worktree, build, fixture
//   [--repo owner/name] (default: the repo of the current directory)  [--json]
//
// Scopes: a claim without --phase holds the whole issue and blocks every phase; a phase claim blocks the whole-issue claim
// and the same phase, never another phase. Renew needs --progress: a lock kept alive by a timer, not by work, is how one
// tab held an issue for 13 hours. An active claim by someone else blocks (exit 2) until it expires. --force-with-lease
// <comment-id> takes over only if that comment is still the live claim, so you never override a claim you have not read.
// Two agents claiming in the same second: both post, both re-read, the earlier comment wins and the later one deletes itself.
// Identity: --as, else $ISSUE_CLAIM_AS, else your GitHub login. Give each parallel session its own --as.
// Needs the GitHub CLI (gh), signed in. Exit 1 = usage or gh error, 2 = held by someone else, 3 = held / close refused.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  const head = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  console.log(head.slice(0, head.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const [cmd, num] = args;
const asJson = args.includes('--json');
const die = (msg, code = 1) => { console.error(`issue-claim: ${msg}`); process.exit(code); };
if (!['claim', 'renew', 'status', 'release', 'ask', 'answer', 'bench'].includes(cmd)) die(`unknown command "${cmd}" — see --help`);
if (!/^\d+$/.test(num || '')) die('give the issue number, e.g. issue-claim claim 12');
const phase = opt('--phase');
if (phase !== undefined && !/^[\w.-]{1,24}$/.test(phase)) die(`--phase wants a short name such as P3 or api, got "${phase}"`);
const WHOLE = '*';
const scope = phase || WHOLE;
const need = (flag, why) => { const v = opt(flag); if (!v || v.startsWith('--')) die(`${cmd} needs ${flag} "…" — ${why}`); return v; };
if (cmd === 'renew') need('--progress', 'say what moved since the last renew; no progress means release and let someone else in');
if (cmd === 'ask') need('--need', 'one concrete thing, e.g. "run the e2e suite on macOS and paste the summary"');
if (cmd === 'bench') need('--note', 'what is set up and how to reuse it, e.g. "worktree .worktrees/wt-12 has deps installed"');
if (cmd === 'answer') { if (!/^\d+$/.test(args[2] || '')) die('give the ask id, e.g. issue-claim answer 12 987654 --note "…"'); need('--note', 'where the thing is, or the result'); }

// gh runner. NEXTCORE_GH = path of a stand-in script run with this node (the tests use one; no network).
function gh(a, soft = false) {
  const fake = process.env.NEXTCORE_GH;
  const r = fake ? spawnSync(process.execPath, [fake, ...a], { encoding: 'utf8' }) : spawnSync('gh', a, { encoding: 'utf8' });
  if (r.error) die(r.error.code === 'ENOENT' ? 'GitHub CLI (gh) not found — install it and run `gh auth login`' : r.error.message);
  if (r.status !== 0) {
    if (soft) return null;
    die(`gh ${a.slice(0, 4).join(' ')} failed: ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
  }
  return r.stdout.trim();
}
const api = (a, soft) => { const o = gh(['api', ...a], soft); return o ? JSON.parse(o) : null; };

const repo = opt('--repo') || gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
const login = api(['user']).login;
const me = opt('--as') || process.env.ISSUE_CLAIM_AS || login;
const base = `repos/${repo}/issues/${num}`;
const LABEL = 'status:in-progress';
const MARK = /<!-- issue-claim (\{.*?\}) -->/;

function ttlMs(s) {
  const m = /^(\d+(?:\.\d+)?)([mhd])$/.exec(s || '');
  if (!m) die(`--ttl wants a number with m, h or d (30m, 4h, 1d), got "${s}"`);
  return Number(m[1]) * { m: 6e4, h: 36e5, d: 864e5 }[m[2]];
}

function comments() {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = api([`${base}/comments?per_page=100&page=${page}`]);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

// Locks held by others that a claim on scope `s` by `by` would collide with, at time `at`.
const collide = (locks, s, by, at) =>
  [...locks.entries()].filter(([k, l]) => Date.parse(l.until) > at && l.by !== by && (s === WHOLE || k === WHOLE || k === s)).map(([, l]) => l);

// Replay the issue-claim comments in order. A claim counts when it collides with no live claim at that moment, when it
// carries the lease of the one claim it collides with, or when the holder re-claims. Renew and release count only from
// the holder of that scope. Asks stay open until someone answers them; bench notes are kept as written.
function resolve(list, now = Date.now()) {
  const locks = new Map();
  const asks = new Map();
  const bench = [];
  const sorted = [...list].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || a.id - b.id);
  for (const c of sorted) {
    const m = MARK.exec(c.body || '');
    if (!m) continue;
    let d; try { d = JSON.parse(m[1]); } catch { continue; }
    const at = Date.parse(c.created_at);
    const s = d.phase || WHOLE;
    const cur = locks.get(s);
    const live = cur && Date.parse(cur.until) > at;
    if (d.op === 'claim') {
      const hit = collide(locks, s, d.by, at);
      if (!hit.length || (d.lease && hit.every((l) => String(l.id) === String(d.lease)))) {
        for (const l of hit) for (const [k, v] of locks) if (v === l) locks.delete(k);
        locks.set(s, { id: c.id, by: d.by, until: d.until, ...(d.phase ? { phase: d.phase } : {}) });
      }
    } else if (d.op === 'renew' && live && d.by === cur.by) locks.set(s, { ...cur, until: d.until });
    else if (d.op === 'release' && live && d.by === cur.by) locks.delete(s);
    else if (d.op === 'ask') asks.set(String(c.id), { id: c.id, by: d.by, need: d.need, ...(d.phase ? { phase: d.phase } : {}), at: c.created_at });
    else if (d.op === 'answer') asks.delete(String(d.ask));
    else if (d.op === 'bench') bench.push({ id: c.id, by: d.by, note: d.note, ...(d.phase ? { phase: d.phase } : {}), at: c.created_at });
  }
  for (const [k, l] of locks) if (Date.parse(l.until) <= now) locks.delete(k);
  return { locks, asks: [...asks.values()], bench };
}

const post = (op, extra, text) =>
  api(['-X', 'POST', `${base}/comments`, '-f', `body=<!-- issue-claim ${JSON.stringify({ op, by: me, ...extra })} -->\n${text}`]);
const out = (o, code = 0) => { console.log(asJson ? JSON.stringify(o) : o.text); process.exit(code); };
const where = (l) => `#${num}${l.phase ? ` phase ${l.phase}` : ''}`;
const held = (l) => `${where(l)} is claimed by ${l.by} until ${l.until} (claim comment ${l.id})`;
const label = (s) => (s === WHOLE ? `#${num}` : `#${num} phase ${s}`);
const untilFromTtl = () => new Date(Date.now() + ttlMs(opt('--ttl', '2h'))).toISOString();
const ph = phase ? { phase } : {};

const state = resolve(comments());
const { locks } = state;
const blocking = collide(locks, scope, me, Date.now());

if (cmd === 'status') {
  const all = [...locks.values()];
  const hit = phase ? collide(locks, scope, '', Date.now()) : all;
  const lines = [
    all.length ? all.map(held).join('\n') : `#${num} has no live claim`,
    ...state.asks.map((a) => `ask ${a.id} from ${a.by}${a.phase ? ` (${a.phase})` : ''}: ${a.need}`),
    ...state.bench.map((b) => `bench by ${b.by}${b.phase ? ` (${b.phase})` : ''}: ${b.note}`),
  ];
  const first = hit[0];
  out({ free: !hit.length, ...(first && !phase ? first : {}), claims: all, asks: state.asks, bench: state.bench, text: lines.join('\n') }, hit.length ? 3 : 0);
}

if (cmd === 'claim') {
  const lease = opt('--force-with-lease');
  if (blocking.length) {
    const ids = blocking.map((l) => l.id).join(', ');
    if (!lease) {
      const other = phase ? '' : ' or claim one free phase with --phase';
      out({ ok: false, ...blocking[0], text: `${blocking.map(held).join('\n')} — pick another issue${other}, wait for expiry, ask them by message, or take over with --force-with-lease ${ids}` }, 2);
    }
    if (blocking.length > 1 || String(lease) !== String(blocking[0].id)) {
      out({ ok: false, ...blocking[0], text: `lease ${lease} is stale: the live claim is comment ${ids} by ${blocking.map((l) => l.by).join(', ')} — read it before taking over` }, 2);
    }
  }
  const until = untilFromTtl();
  const note = opt('--note');
  const mine = post('claim', { until, ...ph, ...(lease ? { lease } : {}) },
    `**Claimed** ${phase ? `phase **${phase}** ` : ''}by \`${me}\` until ${until}${lease ? ` (took over claim ${lease})` : ''}.${note ? `\n\n${note}` : ''}`);
  const winner = resolve(comments()).locks.get(scope);
  if (!winner || winner.id !== mine.id) {
    api(['-X', 'DELETE', `repos/${repo}/issues/comments/${mine.id}`], true);
    out({ ok: false, ...(winner || {}), text: `lost the race: ${winner ? held(winner) : 'the claim did not register'}` }, 2);
  }
  api(['-X', 'POST', `${base}/labels`, '-f', `labels[]=${LABEL}`], true);
  api(['-X', 'POST', `${base}/assignees`, '-f', `assignees[]=${login}`], true);
  out({ ok: true, id: mine.id, by: me, until, ...ph, text: `claimed ${label(scope)} as ${me} until ${until} (comment ${mine.id})` });
}

if (cmd === 'renew') {
  const lock = locks.get(scope);
  if (!lock || lock.by !== me) out({ ok: false, text: lock ? held(lock) : `${label(scope)} has no live claim by ${me} — claim it again` }, 2);
  const until = untilFromTtl();
  const progress = opt('--progress');
  post('renew', { until, ...ph, progress }, `Claim on ${label(scope)} by \`${me}\` extended to ${until}. Progress: ${progress}`);
  out({ ok: true, by: me, until, ...ph, text: `renewed ${label(scope)} until ${until}` });
}

if (cmd === 'release') {
  const lock = locks.get(scope);
  if (lock && lock.by !== me) out({ ok: false, ...lock, text: `${held(lock)} — only the holder releases` }, 2);
  const close = args.includes('--close');
  const others = [...locks.values()].filter((l) => l !== lock);
  if (close) {
    if (others.length) out({ ok: false, claims: others, text: `close refused: still claimed —\n${others.map((l) => `  ${held(l)}`).join('\n')}` }, 3);
    const body = api([base]).body || '';
    const open = body.split(/\r?\n/).filter((l) => /^\s*[-*] \[ \]/.test(l) && !/#\d+/.test(l));
    if (open.length) out({ ok: false, open, text: `close refused: ${open.length} unchecked item(s) name no issue they moved to:\n${open.map((l) => `  ${l.trim()}`).join('\n')}\nTick them, or append "→ moved to #n" to each.` }, 3);
  }
  if (lock) post('release', ph, `**Released** ${phase ? `phase **${phase}** ` : ''}by \`${me}\`.`);
  if (!others.length) {
    api(['-X', 'DELETE', `${base}/labels/${encodeURIComponent(LABEL)}`], true);
    api(['-X', 'DELETE', `${base}/assignees`, '-f', `assignees[]=${login}`], true);
  }
  if (close) api(['-X', 'PATCH', base, '-f', 'state=closed']);
  out({ ok: true, text: `released ${label(scope)}${close ? ' and closed it' : ''}` });
}

if (cmd === 'ask') {
  const text = opt('--need');
  const c = post('ask', { need: text, ...ph },
    `**Help wanted**${phase ? ` (phase ${phase})` : ''} from \`${me}\`: ${text}\n\nWhoever has it closest: do it, then \`issue-claim answer ${num} <this comment id> --note "…"\`. The asker keeps the claim.`);
  out({ ok: true, id: c.id, text: `asked on #${num} (ask ${c.id}) — it stays open until someone answers` });
}

if (cmd === 'answer') {
  const id = args[2];
  const a = state.asks.find((x) => String(x.id) === id);
  if (!a) out({ ok: false, text: `ask ${id} is not open on #${num} — already answered, or not an ask` }, 2);
  const note = opt('--note');
  post('answer', { ask: Number(id), note }, `**Answer** to ask ${id} (from \`${a.by}\`) by \`${me}\`: ${note}`);
  out({ ok: true, text: `answered ask ${id} on #${num}` });
}

if (cmd === 'bench') {
  const note = opt('--note');
  const c = post('bench', { note, ...ph }, `**Workbench**${phase ? ` (phase ${phase})` : ''} by \`${me}\` — ready to reuse, check it instead of redoing it: ${note}`);
  out({ ok: true, id: c.id, text: `noted on #${num} (bench ${c.id})` });
}
