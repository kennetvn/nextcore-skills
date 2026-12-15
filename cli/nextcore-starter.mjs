#!/usr/bin/env node
// nextcore-starter — one command that sets a repo up for AI agents working with GitHub: core rules, workflows, slash
// commands, git hooks and the GitHub workbench (labels, issue forms, PR template). Zero dependencies.
//
//   npx -y -p github:kennetvn/nextcore-skills nextcore-starter [--dir .] [--agents claude,codex,gemini,cursor,copilot,windsurf]
//                                                              [--github] [--no-hooks] [--dry-run] [--force]
//
// What lands in the project
//   .nextcore/starter/rules-core.md + workflows/*.md   the eight core rules and the issue / commit / decision / done workflows
//   .nextcore/tools/*.mjs                              commit-trail · issue-claim · github-bootstrap · doc-drift · third-patch
//   .githooks/commit-msg, pre-commit  + git config core.hooksPath .githooks   (works for every agent: they all use git)
//   .github/ISSUE_TEMPLATE/*, pull_request_template.md  (github-bootstrap --files-only; add --github to also create labels
//                                                         and the Decision inbox issue — needs `gh`, signed in)
//   --agents claude   .claude/commands/{claim,handoff,done,decide}.md + a marked block in CLAUDE.md
//   --agents codex    a marked block in AGENTS.md
//   --agents gemini   a marked block in GEMINI.md + .agent/workflows/*.md   (Antigravity)
//   --agents cursor   a marked block in .cursor/rules/nextcore-starter.mdc   (alwaysApply)
//   --agents copilot  a marked block in .github/copilot-instructions.md
//   --agents windsurf a marked block in .windsurfrules
//   (default: claude,codex,gemini — name cursor, copilot, windsurf to add them)
//
// Idempotent: reruns rewrite only the files above and the text between <!-- nextcore-starter:start --> and
// <!-- nextcore-starter:end -->. Your own files are never touched; a different file at one of these paths is a
// conflict (exit 1) unless --force. Hook bypass in an emergency: NEXTCORE_STARTER_BYPASS=1 git commit …
// Anonymous install count: one GET (command · version · agents · OS) after a successful run. Off: NEXTCORE_TELEMETRY=0 | DO_NOT_TRACK=1. See README.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, chmodSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { pingInstall } from './telemetry.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  const head = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  console.log(head.slice(0, head.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const DIR = opt('--dir', process.cwd());
const AGENTS = opt('--agents', 'claude,codex,gemini').split(',').map((s) => s.trim()).filter(Boolean);
const KNOWN = ['claude', 'codex', 'gemini', 'cursor', 'copilot', 'windsurf'];
const bad = AGENTS.filter((a) => !KNOWN.includes(a));
if (bad.length) { console.error(`nextcore-starter: unknown agent(s): ${bad.join(', ')} (${KNOWN.join(', ')})`); process.exit(2); }
const dry = args.includes('--dry-run');
const force = args.includes('--force');
const wantHooks = !args.includes('--no-hooks');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
const SRC = join(ROOT, 'plugins/nextcore-starter/starter');
const SCRIPTS = join(ROOT, 'plugins/nextcore-workflow/skills/nextcore-workflow/scripts');
const START = '<!-- nextcore-starter:start -->';
const END = '<!-- nextcore-starter:end -->';
const OURS = /^(\.nextcore\/|\.githooks\/(commit-msg|pre-commit)$|\.claude\/commands\/(claim|handoff|done|decide)\.md$|\.agent\/workflows\/(issue-cycle|commit-message|decision-inbox|done-six-points)\.md$)/;

const plan = [];
const want = (path, content, mode) => plan.push({ path: join(DIR, path), content: Buffer.isBuffer(content) ? content : Buffer.from(content), mode });
const read = (...p) => readFileSync(join(...p));
const list = (d) => readdirSync(d).filter((f) => !f.startsWith('.'));

want('.nextcore/starter/rules-core.md', read(SRC, 'rules-core.md'));
for (const f of list(join(SRC, 'workflows'))) want(`.nextcore/starter/workflows/${f}`, read(SRC, 'workflows', f));
for (const t of ['commit-trail', 'issue-claim', 'github-bootstrap', 'doc-drift', 'third-patch']) want(`.nextcore/tools/${t}.mjs`, read(SCRIPTS, `${t}.mjs`));
want('.nextcore/starter/VERSION', `${VERSION}\n`);
if (wantHooks) for (const h of ['commit-msg', 'pre-commit']) want(`.githooks/${h}`, read(SRC, 'hooks', h), 0o755);

const pointerBlock = (extra = []) => `${START}
## nextcore-starter ${VERSION}

Read \`.nextcore/starter/rules-core.md\` before any task (eight rules, short). Workflows in \`.nextcore/starter/workflows/\`:
issue-cycle (claim → Received → work → Handoff) · commit-message · decision-inbox · done-six-points.
Tools: \`node .nextcore/tools/<commit-trail|issue-claim|github-bootstrap|doc-drift|third-patch>.mjs --help\`.
Git hooks in \`.githooks/\` enforce the commit shape and refuse secret files; emergency bypass \`NEXTCORE_STARTER_BYPASS=1\`.
${extra.join('\n')}${extra.length ? '\n' : ''}${END}
`;
const blocks = [];
if (AGENTS.includes('claude')) {
  for (const f of list(join(SRC, 'commands'))) want(`.claude/commands/${f}`, read(SRC, 'commands', f));
  blocks.push(['CLAUDE.md', pointerBlock(['Slash commands: `/claim <n>` · `/handoff <n>` · `/done` · `/decide <question>`.'])]);
}
if (AGENTS.includes('codex')) blocks.push(['AGENTS.md', pointerBlock()]);
if (AGENTS.includes('gemini')) {
  for (const f of list(join(SRC, 'workflows'))) want(`.agent/workflows/${f}`, read(SRC, 'workflows', f));
  blocks.push(['GEMINI.md', pointerBlock(['Antigravity workflows: `.agent/workflows/` (same files).'])]);
}
if (AGENTS.includes('cursor')) blocks.push(['.cursor/rules/nextcore-starter.mdc', pointerBlock(), '---\ndescription: nextcore-starter rules — read before any task\nalwaysApply: true\n---\n\n']);
if (AGENTS.includes('copilot')) blocks.push(['.github/copilot-instructions.md', pointerBlock()]);
if (AGENTS.includes('windsurf')) blocks.push(['.windsurfrules', pointerBlock()]);

let wrote = 0, same = 0;
const conflicts = [];
const put = (p, buf, mode) => {
  if (!dry) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, buf); if (mode) try { chmodSync(p, mode); } catch {} }
  wrote++;
  if (dry) console.log(`would write ${relative(DIR, p).replace(/\\/g, '/')}`);
};
for (const p of plan) {
  const rel = relative(DIR, p.path).replace(/\\/g, '/');
  if (existsSync(p.path)) {
    if (readFileSync(p.path).equals(p.content)) { same++; if (p.mode && !dry) try { chmodSync(p.path, p.mode); } catch {} continue; }
    if (!OURS.test(rel) && !force) { conflicts.push(rel); continue; }
  }
  put(p.path, p.content, p.mode);
}
for (const [file, blk, head = ''] of blocks) { // head: file start for a file we create (e.g. Cursor's frontmatter)
  const path = join(DIR, file);
  const old = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const base = old || head;
  const a = base.indexOf(START), b = base.indexOf(END);
  const next = a >= 0 && b > a ? base.slice(0, a) + blk + base.slice(b + END.length).replace(/^\r?\n/, '')
    : `${base}${old && !old.endsWith('\n') ? '\n' : ''}${old ? '\n' : ''}${blk}`;
  if (next === old) { same++; continue; }
  put(path, next);
}

const git = (a) => spawnSync('git', a, { cwd: DIR, encoding: 'utf8' });
let hooksNote = '';
if (wantHooks && !dry) {
  if (git(['rev-parse', '--git-dir']).status !== 0) git(['init', '-q']);
  const cur = git(['config', 'core.hooksPath']).stdout.trim();
  if (cur && cur !== '.githooks' && !force) hooksNote = `core.hooksPath is "${cur}" — left alone (hooks are in .githooks/; use --force to point git at them)`;
  else { git(['config', 'core.hooksPath', '.githooks']); hooksNote = 'core.hooksPath = .githooks'; }
}
let ghNote = '';
if (!dry && existsSync(join(DIR, '.nextcore/tools/github-bootstrap.mjs'))) {
  const r = spawnSync(process.execPath, [join(DIR, '.nextcore/tools/github-bootstrap.mjs'), ...(args.includes('--github') ? [] : ['--files-only'])], { cwd: DIR, encoding: 'utf8' });
  ghNote = r.status === 0 ? (args.includes('--github') ? 'GitHub labels + templates + Decision inbox applied' : 'GitHub templates written to .github/ (add --github for labels and the inbox)') : `github-bootstrap: ${(r.stderr || r.stdout).trim().split('\n')[0]}`;
}
for (const c of conflicts) console.error(`conflict: ${c} exists and differs — rerun with --force to overwrite`);
console.log(`nextcore-starter ${VERSION} → ${AGENTS.join(', ')} — ${dry ? 'would write' : 'wrote'} ${wrote}, unchanged ${same}${conflicts.length ? `, ${conflicts.length} conflict(s)` : ''}`);
for (const n of [hooksNote, ghNote]) if (n) console.log(`  ${n}`);
if (!dry) console.log('next: commit these files (the first commit already goes through the new hooks); read .nextcore/starter/rules-core.md');
if (!dry && !conflicts.length) await pingInstall({ cmd: 'starter', version: VERSION, agent: AGENTS.join(',') }); // anonymous count — see cli/telemetry.mjs; off: NEXTCORE_TELEMETRY=0 | DO_NOT_TRACK=1
process.exit(conflicts.length ? 1 : 0);
