// Two-way tests: every check must fire on the bad fixtures, nothing may fire on the good ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const fx = (...p) => join(here, 'fixtures', ...p);
const tool = (name, ...args) => {
  const r = spawnSync(process.execPath, [join(here, '..', 'skills', 'nextcore-design', 'scripts', name), ...args], { encoding: 'utf8' });
  return { code: r.status, json: args.includes('--json') ? JSON.parse(r.stdout) : null, out: r.stdout };
};

test('slop-check: all 13 rules fire on bad fixtures', () => {
  const rules = new Set(tool('slop-check.mjs', fx('bad'), '--json', '--warn-only').json.map((f) => f.rule));
  for (const r of ['color-literal', 'rgb-literal', 'purple-gradient', 'transition-all', 'break-all', 'grid-1fr', 'italic-heading', 'emoji-icon', 'placeholder-data', 'round-number', 'pixel-patch', 'focus-removed', 'missing-a11y-name']) {
    assert.ok(rules.has(r), `rule ${r} did not fire`);
  }
});

test('slop-check: zero findings on good fixtures (tokens, fallbacks, logos, placeholders)', () => {
  assert.deepEqual(tool('slop-check.mjs', fx('good'), '--json').json, []);
});

test('slop-check: exits 1 on errors, 0 with --warn-only', () => {
  assert.equal(tool('slop-check.mjs', fx('bad')).code, 1);
  assert.equal(tool('slop-check.mjs', fx('bad'), '--warn-only').code, 0);
});

test('token-audit: catches low contrast, missing dark value, undefined var', () => {
  const r = tool('token-audit.mjs', fx('tokens', 'bad.css'), '--src', fx('tokens', 'bad-src'), '--json');
  const got = r.json.findings.map((f) => `${f.rule} ${f.where}`);
  assert.ok(got.some((g) => g.includes('contrast') && g.includes('--ds-warning-fg on --ds-warning')), 'fg-on-fill contrast');
  assert.ok(got.some((g) => g.includes('contrast') && g.includes('--ds-ink-muted on --ds-bg')), 'muted text contrast');
  assert.ok(got.some((g) => g.startsWith('dark-missing --ds-bg-muted')), 'near-white surface without dark value');
  assert.ok(got.some((g) => g.startsWith('undefined-var')), 'undefined var()');
  assert.equal(r.code, 1);
});

test('token-audit: clean token file + JS-defined vars (next/font, chart --color-${key}) pass', () => {
  const r = tool('token-audit.mjs', fx('tokens', 'good.css'), '--src', fx('tokens', 'good-src'), '--json');
  assert.deepEqual(r.json.findings, []);
  assert.equal(r.json.pairsChecked, 6);
  assert.equal(r.code, 0);
});

const card = (kind) => tool('design-card.mjs', fx('drawings', kind), '--tokens', fx('tokens', 'good.css'), '--fonts', 'Inter,Fraunces', '--app', fx('app'), '--json', '--strict');

test('design-card: a complete drawing passes every check', () => {
  const r = card('good');
  assert.equal(r.json.length, 1);
  assert.deepEqual(r.json[0].problems, []);
  assert.equal(r.code, 0);
});

test('design-card: an incomplete drawing reports every gap', () => {
  const r = card('bad');
  const p = r.json[0].problems.join(' | ');
  for (const want of ['no phone artboard', 'no tablet artboard', 'no empty state', 'no loading state', 'no error state', 'no success state', 'on token', 'off-brand font: poppins', 'route /settings/billing has no page']) {
    assert.ok(p.includes(want), `missing problem: ${want}`);
  }
  assert.equal(r.code, 1);
});

test('design-review: one sheet, four squint views per artboard, 5-second questions per drawing', async () => {
  const { mkdtempSync, readFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const out = join(mkdtempSync(join(tmpdir(), 'ncd-')), 'review.html');
  const r = tool('design-review.mjs', fx('drawings'), '--out', out);
  assert.equal(r.code, 0);
  const html = readFileSync(out, 'utf8');
  const count = (s) => html.split(s).length - 1;
  // 7 artboards in good + 1 in bad
  for (const view of ['distance 50%', 'distance 25%', 'grayscale', 'no decoration']) assert.equal(count(`<figcaption>${view}</figcaption>`), 8, view);
  assert.equal(count('5-second test'), 2);
  assert.ok(html.includes('html{filter:grayscale(1)!important}'), 'no-decoration view stays grayscale');
});

test('multi-stack: Blade/Twig/SCSS scanned; SCSS tokens audited; Laravel and plain route lists understood', () => {
  const bad = tool('slop-check.mjs', fx('bad'), '--json', '--warn-only').json;
  assert.ok(bad.some((f) => f.file.endsWith('view.blade.php') && f.rule === 'color-literal'), 'Blade inline hex');
  assert.ok(bad.some((f) => f.file.endsWith('view.blade.php') && f.rule === 'placeholder-data'), 'Blade fake data');
  // good/ holds a Blade view, a Twig template and SCSS token declarations — all must stay silent (asserted above too)
  const scss = tool('token-audit.mjs', fx('tokens', 'bad.scss'), '--json').json.findings.map((f) => f.where);
  assert.ok(scss.some((w) => w.includes('$warning-fg on $warning')), 'SCSS $warning-fg: $bg resolved, reported with its $ sigil');
  for (const routes of [fx('laravel', 'routes', 'web.php'), fx('routes.txt')]) {
    const cards = tool('design-card.mjs', fx('drawings'), '--tokens', fx('tokens', 'good.css'), '--fonts', 'Inter,Fraunces', '--routes', routes, '--json').json;
    const all = Object.fromEntries(cards.flatMap((c) => c.routes.map((r) => [r.route, r.exists])));
    assert.deepEqual(all, { '/settings': true, '/settings/billing': false }, routes);
  }
});

test('purple-gradient also catches the hex form (#667eea → #764ba2) but not brand blues', () => {
  const bad = tool('slop-check.mjs', fx('bad'), '--json', '--warn-only').json;
  assert.ok(bad.some((f) => f.rule === 'purple-gradient' && f.snippet.includes('#764ba2')));
  assert.deepEqual(tool('slop-check.mjs', fx('good'), '--json').json, []);
});

test('token-audit: WordPress theme.json palette (+ dark style variation) — bad fails, good stays silent', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'wp-bad', 'theme.json'), '--json');
  const got = bad.json.findings.map((f) => f.where);
  assert.ok(got.includes('light: --wp--preset--color--contrast on --wp--preset--color--base'), 'contrast on base');
  assert.ok(got.includes('light: --wp--preset--color--accent-fg on --wp--preset--color--accent'), 'accent-fg on accent');
  assert.equal(bad.code, 1);
  const good = tool('token-audit.mjs', fx('tokens', 'wp-good', 'theme.json'), fx('tokens', 'wp-good', 'styles', 'dark.json'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.darkTokens, 2, 'dark variation read as the dark theme');
  assert.equal(good.code, 0);
});

test('token-audit: Android colors.xml resolves @color references and ARGB; values-night is dark', () => {
  const bad = tool(
    'token-audit.mjs',
    fx('tokens', 'android', 'bad', 'values', 'colors.xml'),
    fx('tokens', 'android', 'bad', 'values-night', 'colors.xml'),
    '--json',
  );
  const got = bad.json.findings;
  assert.ok(got.some((f) => f.rule === 'contrast' && f.where === 'light: --android-color-foreground on --android-color-background'), 'low contrast through @color alias');
  assert.ok(got.some((f) => f.rule === 'dark-missing' && f.where === '--android-color-pale-surface'), 'missing dark counterpart');
  assert.equal(bad.code, 1);

  const good = tool(
    'token-audit.mjs',
    fx('tokens', 'android', 'good', 'values', 'colors.xml'),
    fx('tokens', 'android', 'good', 'values-night', 'colors.xml'),
    '--json',
  );
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.tokens, 4);
  assert.equal(good.code, 0);
});

test('token-audit: iOS asset catalog colorsets read sRGB / display-P3, ints, hex and dark appearance', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'ios', 'bad', 'Assets.xcassets'), '--json');
  const got = bad.json.findings;
  assert.ok(got.some((f) => f.rule === 'contrast' && f.where === 'light: --ios-color-foreground on --ios-color-background'), 'low contrast pair');
  assert.ok(got.some((f) => f.rule === 'dark-missing' && f.where === '--ios-color-pale-surface'), 'missing dark counterpart');
  assert.ok(bad.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), bad.json.sources.join(' | '));
  assert.equal(bad.code, 1);

  const good = tool('token-audit.mjs', fx('tokens', 'ios', 'good', 'Assets.xcassets'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.tokens, 4);
  assert.equal(good.json.darkTokens, 4);
  assert.equal(good.json.pairsChecked, 2);
  assert.ok(good.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), good.json.sources.join(' | '));
  assert.equal(good.code, 0);

  // passing a single Contents.json file directly also works
  const single = tool('token-audit.mjs', fx('tokens', 'ios', 'good', 'Assets.xcassets', 'Background.colorset', 'Contents.json'), fx('tokens', 'ios', 'good', 'Assets.xcassets', 'Foreground.colorset', 'Contents.json'), '--json');
  assert.deepEqual(single.json.findings, []);
  assert.equal(single.json.tokens, 2);
  assert.equal(single.code, 0);
});

test('token-audit: Flutter ThemeData / ColorScheme reads hex & Colors.*, pairs onX on X, skips fromSeed', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'flutter', 'bad.dart'), '--json');
  const got = bad.json.findings;
  assert.ok(got.some((f) => f.rule === 'contrast' && f.where === 'light: --flutter-on-primary on --flutter-primary'), 'low contrast onPrimary on primary');
  assert.ok(got.some((f) => f.rule === 'dark-missing' && f.where === '--flutter-surface-container-highest'), 'missing dark counterpart');
  assert.ok(bad.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), bad.json.sources.join(' | '));
  assert.equal(bad.code, 1);

  const good = tool('token-audit.mjs', fx('tokens', 'flutter', 'good.dart'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.tokens, 8);
  assert.equal(good.json.darkTokens, 8);
  assert.equal(good.json.pairsChecked, 4);
  assert.ok(good.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), good.json.sources.join(' | '));
  assert.equal(good.code, 0);
});

test('token-audit: Jetpack Compose lightColorScheme / darkColorScheme resolves val Color constants', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'compose', 'bad.kt'), '--json');
  const got = bad.json.findings;
  assert.ok(got.some((f) => f.rule === 'contrast' && f.where === 'light: --compose-on-primary on --compose-primary'), 'low contrast onPrimary on primary');
  assert.ok(got.some((f) => f.rule === 'dark-missing' && f.where === '--compose-surface-variant'), 'missing dark counterpart');
  assert.ok(bad.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), bad.json.sources.join(' | '));
  assert.equal(bad.code, 1);

  const good = tool('token-audit.mjs', fx('tokens', 'compose', 'good.kt'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.tokens, 6);
  assert.equal(good.json.darkTokens, 6);
  assert.equal(good.json.pairsChecked, 3);
  assert.equal(good.code, 0);
});

test('token-audit: MUI / Emotion theme objects read palette, mode: dark, text on background', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'mui', 'bad.ts'), '--json');
  const got = bad.json.findings;
  assert.ok(got.some((f) => f.rule === 'contrast' && f.where === 'light: --palette-text-primary on --palette-background-default'), 'low contrast text on background');
  assert.ok(got.some((f) => f.rule === 'dark-missing' && f.where === '--palette-background-paper'), 'missing dark counterpart');
  assert.ok(bad.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), bad.json.sources.join(' | '));
  assert.equal(bad.code, 1);

  const good = tool('token-audit.mjs', fx('tokens', 'mui', 'good.ts'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.tokens, 6);
  assert.equal(good.json.darkTokens, 6);
  assert.equal(good.json.pairsChecked, 5);
  assert.ok(good.json.sources.some((s) => s.includes('1 skipped (not a literal colour)')), good.json.sources.join(' | '));
  assert.equal(good.code, 0);
});

test('token-audit: Style Dictionary and Tokens Studio JSON flatten groups and resolve aliases', () => {
  for (const format of ['style-dictionary', 'tokens-studio']) {
    const bad = tool('token-audit.mjs', fx('tokens', format, 'bad.json'), '--json');
    assert.ok(
      bad.json.findings.some((f) => f.rule === 'contrast' && f.where === 'light: --color-foreground on --color-background'),
      `${format}: low-contrast alias was not reported`,
    );
    assert.equal(bad.code, 1);

    const good = tool('token-audit.mjs', fx('tokens', format, 'good.json'), '--json');
    assert.deepEqual(good.json.findings, [], `${format}: good tokens should stay silent`);
    assert.equal(good.code, 0);
  }
});

test('token-audit: dark modes in Tokens Studio sets, DTCG $extensions, and Figma variables', () => {
  const tsBad = tool('token-audit.mjs', fx('tokens', 'tokens-studio', 'dark-bad.json'), '--json');
  assert.ok(tsBad.json.findings.some((f) => f.rule === 'contrast' && f.where === 'light: --color-foreground on --color-background'), 'Tokens Studio light contrast');
  assert.ok(tsBad.json.findings.some((f) => f.rule === 'dark-missing' && f.where === '--color-surface'), 'Tokens Studio dark-missing');
  assert.equal(tsBad.code, 1);
  const tsGood = tool('token-audit.mjs', fx('tokens', 'tokens-studio', 'dark-good.json'), '--json');
  assert.deepEqual(tsGood.json.findings, []);
  assert.equal(tsGood.json.darkTokens, 3);
  assert.equal(tsGood.code, 0);

  const dtcgBad = tool('token-audit.mjs', fx('tokens', 'dtcg-modes', 'bad.json'), '--json');
  assert.ok(dtcgBad.json.findings.some((f) => f.rule === 'contrast' && f.where === 'dark: --color-foreground on --color-background'), 'DTCG dark contrast');
  assert.ok(dtcgBad.json.findings.some((f) => f.rule === 'dark-missing' && f.where === '--color-surface'), 'DTCG dark-missing');
  assert.equal(dtcgBad.code, 1);
  const dtcgGood = tool('token-audit.mjs', fx('tokens', 'dtcg-modes', 'good.json'), '--json');
  assert.deepEqual(dtcgGood.json.findings, []);
  assert.equal(dtcgGood.json.darkTokens, 3);
  assert.equal(dtcgGood.code, 0);

  const figBad = tool('token-audit.mjs', fx('tokens', 'figma-variables', 'bad.json'), '--json');
  assert.ok(figBad.json.findings.some((f) => f.rule === 'contrast' && f.where === 'dark: --color-foreground on --color-background'), 'Figma dark contrast');
  assert.ok(figBad.json.findings.some((f) => f.rule === 'dark-missing' && f.where === '--color-surface'), 'Figma dark-missing');
  assert.equal(figBad.code, 1);
  const figGood = tool('token-audit.mjs', fx('tokens', 'figma-variables', 'good.json'), '--json');
  assert.deepEqual(figGood.json.findings, []);
  assert.equal(figGood.json.tokens, 3);
  assert.equal(figGood.json.darkTokens, 3);
  assert.equal(figGood.code, 0);
});

test('token-audit: Tailwind v3 config read without executing it — bad fails, good stays silent, skips are counted', () => {
  const bad = tool('token-audit.mjs', fx('tokens', 'tw-bad', 'tailwind.config.js'), '--json');
  const got = bad.json.findings.map((f) => f.where);
  assert.ok(got.includes('light: --color-primary-foreground on --color-primary'), 'DEFAULT flattened to --color-primary');
  assert.ok(got.includes('light: --color-foreground on --color-background'));
  assert.ok(bad.json.sources[0].includes('4 colour(s) read, 1 skipped'), bad.json.sources[0]);
  assert.equal(bad.code, 1);
  const good = tool('token-audit.mjs', fx('tokens', 'tw-good', 'tailwind.config.js'), '--json');
  assert.deepEqual(good.json.findings, []);
  assert.equal(good.json.pairsChecked, 4, 'foreground/background, primary, muted (hsl), card skipped as non-colour');
  assert.ok(good.json.sources[0].includes('11 colour(s) read (1 not a colour value'), good.json.sources[0]);
  assert.ok(good.json.sources[0].endsWith('1 skipped (not a literal value)'), good.json.sources[0]);
  assert.equal(good.code, 0);
});

test('spec-check: a complete MEDIUM spec with its validation report, and a TRIVIAL one-liner, stay silent', () => {
  const r = tool('spec-check.mjs', fx('specs', 'good'), '--json');
  assert.equal(r.json.specs, 2);
  assert.deepEqual(r.json.findings, []);
  assert.equal(r.code, 0);
});

test('spec-check: every rule fires on the bad specs', () => {
  const r = tool('spec-check.mjs', fx('specs', 'bad'), '--json');
  const rules = new Set(r.json.findings.map((f) => f.rule));
  for (const rule of ['missing-spec', 'missing-size', 'missing-product-discovery', 'missing-flow-branch', 'missing-states', 'missing-responsive', 'unresolved-assumption', 'high-impact-unreviewed', 'missing-validation']) {
    assert.ok(rules.has(rule), `rule ${rule} did not fire`);
  }
  const report = r.json.findings.filter((f) => f.file.endsWith('validation-report.md')).map((f) => f.message).join(' | ');
  assert.match(report, /UX validation has empty results/, 'an empty report counts as missing');
  assert.equal(r.code, 1);
});

test('slop-check: token blocks inside a <style> element are exempt by block, not by line; a hex right after one is not', () => {
  assert.deepEqual(tool('slop-check.mjs', fx('good', 'root-block-in-style-tag.html'), '--json').json, []);
  const bad = tool('slop-check.mjs', fx('bad', 'hex-after-root-block.html'), '--json', '--warn-only').json;
  assert.deepEqual(bad.map((f) => `${f.rule}:${f.line}`), ['color-literal:3']);
});

test('slop-check: scans Phoenix HEEx/EEx, Go templ, MDX and Pug templates without false positives', () => {
  const bad = tool('slop-check.mjs', fx('bad'), '--json', '--warn-only').json;
  for (const [file, rule] of [
    ['card.heex', 'color-literal'],
    ['card.heex', 'round-number'],
    ['email.eex', 'color-literal'],
    ['email.eex', 'placeholder-data'],
    ['card.templ', 'color-literal'],
    ['card.templ', 'italic-heading'],
    ['post.mdx', 'purple-gradient'],
    ['post.mdx', 'color-literal'],
    ['card.pug', 'color-literal'],
    ['card.pug', 'italic-heading'],
  ]) {
    assert.ok(bad.some((f) => f.file.endsWith(file) && f.rule === rule), `${file} did not trigger ${rule}`);
  }
  for (const file of ['card.heex', 'email.eex', 'card.templ', 'post.mdx', 'card.pug']) {
    assert.deepEqual(tool('slop-check.mjs', fx('good', file), '--json').json, [], `${file} should stay silent`);
  }
});

test('slop-check: focus-removed flags outline none/0/outline-none without :focus-visible replacement', () => {
  const badCss = tool('slop-check.mjs', fx('bad', 'focus.css'), '--json', '--warn-only').json;
  assert.deepEqual(badCss.map((f) => `${f.rule}:${f.level}:${f.line}`), ['focus-removed:warn:1', 'focus-removed:warn:2', 'focus-removed:warn:3']);
  const badJsx = tool('slop-check.mjs', fx('bad', 'Focus.tsx'), '--json', '--warn-only').json;
  assert.deepEqual(badJsx.map((f) => `${f.rule}:${f.level}:${f.line}`), ['focus-removed:warn:1', 'focus-removed:warn:2']);
  assert.deepEqual(tool('slop-check.mjs', fx('good', 'focus.css'), '--json').json, []);
  assert.deepEqual(tool('slop-check.mjs', fx('good', 'Focus.tsx'), '--json').json, []);
});

test('slop-check: missing-a11y-name flags icon-only buttons and images without alt across JSX and Blade', () => {
  const badJsx = tool('slop-check.mjs', fx('bad', 'A11y.tsx'), '--json', '--warn-only').json;
  assert.deepEqual(badJsx.map((f) => `${f.rule}:${f.level}:${f.line}`), ['missing-a11y-name:warn:2', 'missing-a11y-name:warn:4', 'missing-a11y-name:warn:5']);
  const badBlade = tool('slop-check.mjs', fx('bad', 'a11y.blade.php'), '--json', '--warn-only').json;
  assert.deepEqual(badBlade.map((f) => `${f.rule}:${f.level}:${f.line}`), ['missing-a11y-name:warn:1', 'missing-a11y-name:warn:2']);
  assert.deepEqual(tool('slop-check.mjs', fx('good', 'A11y.tsx'), '--json').json, []);
  assert.deepEqual(tool('slop-check.mjs', fx('good', 'a11y.blade.php'), '--json').json, []);
});
