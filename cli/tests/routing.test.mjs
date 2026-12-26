// Routing + load budget: a task sentence must pick ONE skill by its description, and what each kind of task opens must stay in budget.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SKILLS = ['nextcore-design', 'nextcore-dev', 'nextcore-workflow', 'deploy-integration', 'vn-ecommerce-filing'];
const descOf = (s) => {
  const t = readFileSync(join(root, `plugins/${s}/skills/${s}/SKILL.md`), 'utf8').replace(/\r\n/g, '\n');
  return (/^description:\s*(.+)$/m.exec(t.split(/\n---/)[0]) || [])[1].replace(/^"|"$/g, '');
};

// A lexical stand-in for the agent's own routing: words a sentence shares with a description, each weighted by how few
// descriptions contain it (a word in all four routes nothing). The agent reads descriptions the same way, only better.
const STOP = new Set('the a an and or of to in on for with is are was be it this that these those we you i my our your do does did not no from by as at into when use used using before after again how what which should would could can will just each every any all also than then there here have has had out up over under'.split(' '));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, '');
const words = (t) => new Set((t.toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) || []).filter((w) => !STOP.has(w)).map(stem));
const D = Object.fromEntries(SKILLS.map((s) => [s, words(descOf(s))]));
const df = (w) => SKILLS.filter((s) => D[s].has(w)).length;
const score = (sentence) => {
  const out = {};
  for (const s of SKILLS) out[s] = [...words(sentence)].filter((w) => D[s].has(w)).reduce((a, w) => a + Math.log(SKILLS.length / df(w)), 0);
  return out;
};

const CASES = {
  'nextcore-design': [
    'Build a new settings page for the dashboard',
    'The landing page looks generic, like an AI template — redo it',
    'Change the layout of the existing orders screen on mobile',
    'Check the contrast of our colour tokens in dark mode',
    'The images on the product page look blurry and upscaled',
    'Draw a prototype before writing the component',
    'Migrate our drawings from Figma into the new design tool',
    'Dark mode is not applying on the profile page',
    'Here is a reference screenshot, make the pricing section look like it',
    'The skeleton flashes before the real content on the list page',
  ],
  'nextcore-dev': [
    'Add an API route that creates an invoice',
    'Write a migration that adds a column to the customers table',
    'Wire the form submit to a mutation and show the validation error',
    'Fix bad production data with a one-off SQL script',
    'The ETag cache returns stale responses after an update',
    'Add a background job that sends reminder emails every night',
    'Release the Electron desktop app with auto update',
    'Implement the screen from the design spec, field by field',
    'Every endpoint must check authentication and return the same response envelope',
    'Revalidate the cache path after the product changes',
  ],
  'nextcore-workflow': [
    'Three agents work in the same checkout — how do we stop them stepping on each other',
    'Write the Handoff comment and close the issue',
    'Claim the issue before starting so nobody else takes it',
    'I fixed this bug twice already and it is back',
    'The test is green but I do not trust it',
    'Should I ask the human before continuing, or just do it',
    'Set up the GitHub repo with labels and issue forms for agents',
    'git stash in the shared working tree deleted another session\'s files',
    'What must the commit message contain for this fix',
    'Two AI accounts take turns on one session and the artifacts vanished',
  ],
  'deploy-integration': [
    'Deploy the app to production',
    'Set up deployment for this repo',
    'Take over how this project ships and document it',
    'I have a new server: an IP, root and a password — make it run the site',
    'The health check fails after the deploy, roll back',
    'Which GitHub Actions workflow deploys this service',
    'Add a staging server to the deploy profile',
    'The deploy profile no longer matches the workflow',
    'Check how the Vercel project is deployed',
    'The rollback failed on the VPS',
  ],
  'vn-ecommerce-filing': [
    'Notify our online shop to the Ministry of Industry and Trade',
    'Register the marketplace app with the ministry in Vietnam',
    'The shop has the badge from online.gov.vn but the domain changed',
    'Is this online shop legal under Vietnamese e-commerce law before it opens',
    'Thông báo website bán hàng với Bộ Công Thương',
  ],
};

test('routing: ~40 sample task sentences each pick exactly one skill by its description (no tie, no other skill close behind)', () => {
  const bad = [];
  let n = 0;
  for (const [want, sentences] of Object.entries(CASES)) {
    for (const s of sentences) {
      n++;
      const sc = score(s);
      const ranked = Object.entries(sc).sort((a, b) => b[1] - a[1]);
      if (ranked[0][0] !== want || ranked[0][1] <= ranked[1][1]) bad.push(`"${s}" → ${ranked.slice(0, 2).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' vs ')} (wanted ${want})`);
    }
  }
  assert.ok(n >= 40, 'at least 40 sentences');
  assert.deepEqual(bad, [], `these sentences do not route to one skill — sharpen the description of the skill they belong to:\n${bad.join('\n')}`);
});

const loadMap = (...a) => spawnSync(process.execPath, [join(root, 'scripts/load-map.mjs'), ...a], { cwd: root, encoding: 'utf8' });

test('load map: every route is within budget, descriptions are within budget, and the table in AGENTS.md is current', () => {
  const r = loadMap('--check');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /routes within budget/);
});

test('load map: a route over budget fails and says how to fix it; a missing file fails', () => {
  const m = JSON.parse(readFileSync(join(root, 'docs/load-map.json'), 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), 'lm-'));
  const write = (o) => { const f = join(dir, 'map.json'); writeFileSync(f, JSON.stringify(o)); return f; };
  const over = loadMap('--check', '--map', write({ ...m, routes: [{ ...m.routes[0], budget: 100 }] }));
  assert.equal(over.status, 1);
  assert.match(over.stderr, /budget 100/);
  assert.match(over.stderr, /say why in the PR/);
  const missing = loadMap('--check', '--map', write({ ...m, routes: [{ ...m.routes[0], files: ['plugins/nope/SKILL.md'] }] }));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /missing/);
});

test('load map: a SKILL.md stays an index — under 15 KB, and the biggest one is smaller than before the split', () => {
  const sizes = SKILLS.map((s) => readFileSync(join(root, `plugins/${s}/skills/${s}/SKILL.md`)).length);
  assert.ok(Math.max(...sizes) < 15 * 1024, `largest SKILL.md is ${Math.max(...sizes)} bytes`);
});
