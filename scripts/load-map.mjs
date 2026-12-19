#!/usr/bin/env node
// load-map — what an agent opens for each kind of task, in bytes, and the budget that keeps it from growing unnoticed.
//
//   node scripts/load-map.mjs            print the table
//   node scripts/load-map.mjs --write    rewrite the table in AGENTS.md (between the load-map markers)
//   node scripts/load-map.mjs --check    exit 1 when a file is missing, a route or the descriptions are over budget, or the
//                                        AGENTS.md table is stale (used by the tests)
//   [--map docs/load-map.json] [--agents AGENTS.md]
//
// docs/load-map.json: { descriptionsBudget, routes: [{ id, task, files: [...in the order the agent opens them], budget, before }] }
// `before` = bytes of the same route on the commit before the split (kept so the saving stays visible). A route over budget
// means a PR grew what one kind of task has to read: move the detail behind a "read when" line in references/, or raise the
// budget in docs/load-map.json and say why in the PR. Tokens ≈ bytes / 4 (a planning number, not a tokenizer).
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
if (args.includes('--help') || args.includes('-h')) {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1);
  console.log(src.slice(0, src.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const MAP = resolve(ROOT, opt('--map', 'docs/load-map.json'));
const AGENTS = resolve(ROOT, opt('--agents', 'AGENTS.md'));
const START = '<!-- load-map:start -->', END = '<!-- load-map:end -->';

const map = JSON.parse(readFileSync(MAP, 'utf8'));
const problems = [];
const size = (f) => { const p = join(ROOT, f); if (!existsSync(p)) { problems.push(`${f}: listed in the load map but missing`); return 0; } return statSync(p).size; };
const SKILLS = (map.skills || []);
const descBytes = (f) => {
  const t = existsSync(join(ROOT, f)) ? readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n') : '';
  const m = /^description:\s*(.+)$/m.exec(t.split(/\n---/)[0] || '');
  if (!m) problems.push(`${f}: no description line`);
  return Buffer.byteLength((m?.[1] || '').replace(/^"|"$/g, ''));
};
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const tok = (n) => `~${Math.round(n / 400) * 100}`;
const short = (f) => f.replace(/^plugins\/([^/]+)\/skills\/\1\//, '$1/').replace(/^plugins\/[^/]+\/skills\/([^/]+)\//, '$1/');

const rows = [];
const dTotal = SKILLS.reduce((s, f) => s + descBytes(f), 0);
if (dTotal > map.descriptionsBudget) problems.push(`descriptions: ${dTotal} bytes always loaded, budget ${map.descriptionsBudget} — shorten a description, or raise descriptionsBudget in docs/load-map.json and say why in the PR`);
rows.push({ task: `always loaded: the ${SKILLS.length} skill descriptions`, files: SKILLS.map(short).map((f) => f.replace(/\/SKILL\.md$/, '')), bytes: dTotal, before: map.descriptionsBefore });
for (const r of map.routes) {
  const bytes = r.files.reduce((s, f) => s + size(f), 0);
  if (bytes > r.budget) problems.push(`route "${r.id}": ${bytes} bytes, budget ${r.budget} (${r.files.map((f) => `${short(f)} ${size(f)}`).join(' + ')}) — move detail behind a "read when" line in references/, or raise the budget in docs/load-map.json and say why in the PR`);
  rows.push({ task: r.task, files: r.files.map(short), bytes, before: r.before });
}

const table = [
  '| Task | Opens, in order | Bytes now | Before | ≈ tokens now |',
  '|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.task} | ${r.files.map((f) => `\`${f}\``).join(' → ')} | ${kb(r.bytes)} | ${r.before ? `${kb(r.before)}${Math.round((r.bytes / r.before - 1) * 100) ? ` (${r.bytes < r.before ? '−' : '+'}${Math.abs(Math.round((r.bytes / r.before - 1) * 100))}%)` : ' (same)'}` : '—'} | ${tok(r.bytes)} |`),
].join('\n');
const block = `${START}\n${table}\n${END}`;

const agents = existsSync(AGENTS) ? readFileSync(AGENTS, 'utf8') : '';
const a = agents.indexOf(START), b = agents.indexOf(END);
if (args.includes('--write')) {
  if (a < 0 || b < a) { console.error(`load-map: no ${START} … ${END} markers in ${AGENTS}`); process.exit(1); }
  writeFileSync(AGENTS, agents.slice(0, a) + block + agents.slice(b + END.length));
  console.log(`load-map: wrote ${rows.length} rows to ${AGENTS}`);
} else if (args.includes('--check')) {
  if (a < 0 || b < a) problems.push(`${AGENTS}: no load-map markers`);
  else if (agents.slice(a, b + END.length) !== block) problems.push(`${AGENTS}: the load-map table is stale — run \`node scripts/load-map.mjs --write\``);
  for (const p of problems) console.error(`load-map: ${p}`);
  console.log(problems.length ? `load-map: ${problems.length} problem(s)` : `load-map: ok — ${rows.length - 1} routes within budget, descriptions ${dTotal} bytes`);
  process.exit(problems.length ? 1 : 0);
} else console.log(table);
if (problems.length && !args.includes('--check')) { for (const p of problems) console.error(`load-map: ${p}`); process.exit(1); }
