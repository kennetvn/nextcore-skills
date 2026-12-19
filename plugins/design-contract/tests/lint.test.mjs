// design-contract-lint: every rule has a bad input that fires and a near-miss that stays silent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const LINT = join(here, '..', 'skills', 'design-contract', 'scripts', 'design-contract-lint.mjs');
const FX = join(here, 'fixtures');
const TOKENS = join(FX, 'good', 'tokens.css');
const lint = (...a) => {
  const r = spawnSync(process.execPath, [LINT, ...a, '--json'], { encoding: 'utf8' });
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* usage error prints text */ }
  return { status: r.status, out, stderr: r.stderr };
};
const rules = (out, sev) => [...new Set(out.issues.filter((i) => !sev || i.severity === sev).map((i) => i.rule))].sort();
const tmpCss = (css, name = 'x.css') => { const d = mkdtempSync(join(tmpdir(), 'dcl-')); const f = join(d, name); writeFileSync(f, css); return f; };

test('good page + tokens: green even with --strict, no issue at all', () => {
  const r = lint(join(FX, 'good'), '--tokens', TOKENS, '--scope', 'acme', '--strict');
  assert.equal(r.status, 0, JSON.stringify(r.out?.issues));
  assert.deepEqual(r.out.issues, []);
});

test('bad page: every error rule fires, exit 1', () => {
  const r = lint(join(FX, 'bad', 'page.html'), '--tokens', TOKENS, '--scope', 'acme');
  assert.equal(r.status, 1);
  assert.deepEqual(rules(r.out, 'error'), ['class-redeclared', 'hex-outside-token', 'important', 'loop-infinite', 'motion-layout', 'reduced-motion', 'token-redeclared', 'transition-all', 'undefined-var']);
  assert.deepEqual(rules(r.out, 'warn'), ['class-name', 'motion-paint', 'raw-color-fn']);
  const hex = r.out.issues.filter((i) => i.rule === 'hex-outside-token');
  assert.equal(hex.length, 4, 'one in a rule, one SVG attribute, two in the script array');
});

test('warnings alone do not fail, --strict makes them fail', () => {
  const f = join(FX, 'warn-only.html');
  assert.equal(lint(f, '--tokens', TOKENS).status, 0);
  assert.equal(lint(f, '--tokens', TOKENS, '--strict').status, 1);
});

test('a stylesheet that animates but has no reduced-motion block fails; one that has it passes', () => {
  assert.deepEqual(rules(lint(join(FX, 'bad', 'no-reduced-motion.css')).out, 'error'), ['reduced-motion']);
  const ok = tmpCss('.a-b { transition: opacity 200ms; }\n@media (prefers-reduced-motion: reduce) { .a-b { transition: none; } }\n');
  assert.equal(lint(ok).status, 0);
});

test('a reduced-motion block that disables nothing is flagged as a warning', () => {
  const r = lint(tmpCss('.a-b { transition: opacity 200ms; }\n@media (prefers-reduced-motion: reduce) { .a-b { opacity: 1; } }\n'));
  assert.deepEqual(rules(r.out), ['reduced-motion-empty']);
  assert.equal(r.status, 0);
});

test('class names: .css is an error, a bare scope prefix and state hooks are fine', () => {
  const r = lint(join(FX, 'bad', 'names.css'), '--tokens', TOKENS, '--scope', 'acme');
  assert.equal(r.status, 1);
  assert.deepEqual(r.out.issues.map((i) => i.rule), ['class-name', 'class-name', 'class-name', 'class-name']);
  const ok = tmpCss('.acme { color: var(--ds-ink); }\n.acme-card__el--mod { color: var(--ds-ink); }\n.is-open { color: var(--ds-ink); }\n.has-error { color: var(--ds-ink); }\na[href$=".pdf"] { color: var(--ds-ink); }\n');
  assert.equal(lint(ok, '--tokens', TOKENS, '--scope', 'acme').status, 0, 'attribute selectors are not classes');
});

test('one class one address: @media override, :hover and descendant selectors are not second addresses', () => {
  const ok = tmpCss('.a-b { color: var(--ds-ink); }\n.a-b:hover { color: var(--ds-ink); }\n.a-c .a-b { color: var(--ds-ink); }\n@media (max-width: 700px) { .a-b { color: var(--ds-ink); } }\n');
  assert.deepEqual(lint(ok, '--tokens', TOKENS).out.issues, []);
  const bad = tmpCss('.a-b { color: var(--ds-ink); }\n.a-b, .a-c { color: var(--ds-ink); }\n');
  assert.deepEqual(rules(lint(bad, '--tokens', TOKENS).out, 'error'), ['class-redeclared']);
});

test('hex: token scopes and url fragments are fine, a component rule is not; a local custom property too', () => {
  const ok = tmpCss(':root { --brand: #FFC83D; }\nhtml[data-theme=dark] { --brand: #eee; }\n.a-b { fill: url(#bed); background: var(--brand); }\n');
  assert.deepEqual(lint(ok).out.issues, []);
  const bad = tmpCss('.a-b { --local: #fff; }\n');
  assert.deepEqual(rules(lint(bad).out, 'error'), ['hex-outside-token']);
});

test('motion: transform/opacity are free, transition without a property name is "all", var() durations are not guessed', () => {
  const rm = '@media (prefers-reduced-motion: reduce) { * { transition: none; animation: none; } }\n';
  assert.deepEqual(lint(tmpCss(`.a-b { transition: transform var(--d) var(--e), opacity .2s; }\n${rm}`), '--tokens', TOKENS).out.issues.map((i) => i.rule), ['undefined-var', 'undefined-var']);
  assert.deepEqual(rules(lint(tmpCss(`.a-b { transition: .3s; }\n${rm}`)).out, 'error'), ['transition-all']);
  assert.deepEqual(rules(lint(tmpCss(`.a-b { transition: var(--t); }\n${rm}`)).out), ['undefined-var']);
  assert.deepEqual(rules(lint(tmpCss(`.a-b { transition: margin-left .3s; }\n${rm}`)).out, 'error'), ['motion-layout']);
});

test('infinite loops: allowed on :hover, or when the page pauses them while idle; otherwise an error', () => {
  const rm = '@media (prefers-reduced-motion: reduce) { * { animation: none; } }\n@keyframes k { to { transform: rotate(1turn); } }\n';
  assert.equal(lint(tmpCss(`.a-b:hover { animation: k 1s infinite; }\n${rm}`)).status, 0);
  assert.equal(lint(tmpCss(`.a-b { animation: k 1s infinite; animation-play-state: paused; }\n${rm}`)).status, 0);
  assert.deepEqual(rules(lint(tmpCss(`.a-b { animation: k 1s infinite; }\n${rm}`)).out, 'error'), ['loop-infinite']);
});

test('--skip silences a rule, --help prints usage, bad input exits 2', () => {
  assert.equal(lint(join(FX, 'bad', 'no-reduced-motion.css'), '--skip', 'reduced-motion').status, 0);
  assert.equal(spawnSync(process.execPath, [LINT, '--help'], { encoding: 'utf8' }).status, 0);
  assert.equal(lint(join(FX, 'does-not-exist')).status, 2);
  assert.equal(lint(join(FX, 'good', 'page.html'), '--tokens', join(FX, 'nope.css')).status, 2);
});
