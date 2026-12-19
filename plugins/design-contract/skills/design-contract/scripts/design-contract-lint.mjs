#!/usr/bin/env node
// design-contract-lint — gate a page or stylesheet against the design contract (tokens · names · motion). Zero dependencies.
//
//   node design-contract-lint.mjs <file|dir>... [--tokens <tokens.css>]... [--scope <prefix>] [--strict] [--json] [--skip rule,rule]
//
// Reads .html (inline <style>, style="", <script>, SVG colour attributes, local <link rel=stylesheet>) and .css. Directories are walked.
// A page and the local stylesheets it links form one unit; every unit is judged on its own.
//
// Rules (E = error, W = warning; exit 1 on any error, or on any warning with --strict)
//   hex-outside-token  E  a hex colour anywhere except a custom-property declaration inside a token scope (:root, html, [data-theme],
//                         .dark, @theme, or a --tokens file). Includes SVG fill/stroke attributes and quoted hex in inline scripts.
//   raw-color-fn       W  rgb()/hsl()/oklch()… with literal numbers outside a token scope (var(), color-mix() and relative colour are fine)
//   token-redeclared   E  a custom property that a --tokens file owns is declared again in a page or component stylesheet
//   undefined-var      E  var(--x) with no fallback and no declaration of --x anywhere in the unit
//   important          E  !important, except inside @media (prefers-reduced-motion)
//   transition-all     E  transition: all / transition-property: all / a transition with no property named
//   motion-layout      E  a transition or keyframe that animates a layout property (width, height, top, margin, padding, font-size…)
//   motion-paint       W  a transition or keyframe that animates a paint property (background, box-shadow, color…); only
//                         transform, opacity, translate, rotate, scale, visibility are free
//   loop-infinite      E  animation: infinite outside :hover/:focus/:active, unless the unit also pauses when idle
//                         (IntersectionObserver, visibilitychange or animation-play-state)
//   reduced-motion     E  transitions or animations used but no @media (prefers-reduced-motion) block
//   reduced-motion-empty W the reduced-motion block turns off neither animation nor transition
//   class-redeclared   E  a root class selector (.x { }) declared twice outside @media/@supports: one class, one address
//   class-name         E in .css, W in .html: not {block}__{element}--{modifier} (lowercase, hyphen inside a part; with --scope
//                         the class must start with "<scope>-"); is-*, has-*, js-* state hooks are allowed
//
// Examples
//   node design-contract-lint.mjs page.html --tokens tokens.css --scope acme
//   node design-contract-lint.mjs src/styles --tokens src/styles/tokens.css --strict
//
// Limits: a static reader. It does not run the page, resolve @import, expand Sass/PostCSS, or judge contrast, spacing or taste.

import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from 'node:fs';
import { dirname, resolve, relative, extname, join } from 'node:path';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  const head = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  console.log(head.slice(0, head.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const VALUE_FLAGS = ['--tokens', '--scope', '--skip'];
const flag = (n) => argv.flatMap((a, i) => (argv[i - 1] === n ? [a] : []));
const asJson = argv.includes('--json');
const strict = argv.includes('--strict');
const scope = flag('--scope')[0] || '';
const skip = new Set(flag('--skip').flatMap((s) => s.split(',').map((x) => x.trim()).filter(Boolean)));
const inputs = argv.filter((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(argv[i - 1]));
if (!inputs.length) { console.error('design-contract-lint: give a .html/.css file or a directory (see --help)'); process.exit(2); }

const real = (p) => { try { return realpathSync(p); } catch { return resolve(p); } };
const tokenFiles = new Set(flag('--tokens').map((p) => real(p)));
for (const t of tokenFiles) if (!existsSync(t)) { console.error(`design-contract-lint: --tokens file not found: ${t}`); process.exit(2); }

// ---------- reading helpers ----------
const blank = (s) => s.replace(/[^\n]/g, ' ');
const lineIndex = (src) => { const nl = []; for (let i = 0; i < src.length; i++) if (src[i] === '\n') nl.push(i); return nl; };
const makeLineOf = (src, base = 1) => { const nl = lineIndex(src); return (i) => { let lo = 0, hi = nl.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < i) lo = m + 1; else hi = m; } return base + lo; }; };
const splitTop = (s, sep) => { // split on a separator outside parentheses and quotes
  const out = []; let depth = 0, q = '', cur = '';
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = ''; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && (sep === ' ' ? /\s/.test(ch) : ch === sep)) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
};

// ---------- CSS parser: rules with their at-rule context ----------
function parseCss(src, file, baseLine = 1) {
  const lineOf = makeLineOf(src, baseLine);
  const text = src.replace(/\/\*[\s\S]*?\*\//g, blank);
  const rules = [];
  let i = 0;
  const newRule = (sel, ctx, inKf) => { const r = { sel, ctx, inKf, decls: [], line: lineOf(i), file }; rules.push(r); return r; };
  const addDecl = (rule, raw, start) => {
    const c = raw.indexOf(':'); if (c < 0 || !rule) return;
    let prop = raw.slice(0, c).trim(); if (!prop.startsWith('--')) prop = prop.toLowerCase();
    let value = raw.slice(c + 1).trim(); const important = /!\s*important\s*$/i.test(value);
    value = value.replace(/!\s*important\s*$/i, '').trim();
    rule.decls.push({ prop, value, important, line: lineOf(start + (raw.length - raw.trimStart().length)) });
  };
  const nest = (parent, prelude) => splitTop(prelude, ',').map((p) => (p.includes('&') ? p.replace(/&/g, parent) : `${parent} ${p}`)).join(', ');
  function body(ctx, parent, inKf) {
    let buf = '', start = i;
    while (i < text.length) {
      const c = text[i];
      if (c === '"' || c === "'") { const q = c; buf += c; i++; while (i < text.length && text[i] !== q) { buf += text[i]; i++; } buf += text[i] || ''; i++; continue; }
      if (c === '(') { let d = 0; while (i < text.length) { buf += text[i]; if (text[i] === '(') d++; else if (text[i] === ')' && --d === 0) { i++; break; } i++; } continue; }
      if (c === ';') { if (buf.trim()) addDecl(parent, buf, start); buf = ''; i++; start = i; continue; }
      if (c === '}') { if (buf.trim()) addDecl(parent, buf, start); i++; return; }
      if (c === '{') {
        const prelude = buf.trim().replace(/\s+/g, ' '); i++;
        if (prelude.startsWith('@')) {
          const name = (/^@([\w-]+)/.exec(prelude)?.[1] || '').toLowerCase();
          if (/keyframes$/.test(name)) body([...ctx, prelude], null, true);
          else if (['media', 'supports', 'layer', 'container', 'scope', 'document', 'starting-style'].includes(name)) body([...ctx, prelude], parent, inKf);
          else body(ctx, newRule(prelude, ctx, false), false);
        } else body(ctx, newRule(parent && !inKf ? nest(parent.sel, prelude) : prelude, ctx, inKf), inKf);
        buf = ''; start = i; continue;
      }
      buf += c; i++;
    }
    if (buf.trim() && parent) addDecl(parent, buf, start);
  }
  body([], null, false);
  return rules;
}

// ---------- unit loading ----------
const EXT = new Set(['.html', '.htm', '.css']);
const walk = (p) => {
  if (!existsSync(p)) { console.error(`design-contract-lint: not found: ${p}`); process.exit(2); }
  if (!statSync(p).isDirectory()) return [p];
  return readdirSync(p).sort().flatMap((n) => (['node_modules', '.git', 'dist', 'build'].includes(n) ? [] : walk(join(p, n))));
};
const files = [...new Set(inputs.flatMap(walk).filter((f) => EXT.has(extname(f).toLowerCase())).map(real))];

const cssCache = new Map();
const loadCss = (f) => { if (!cssCache.has(f)) cssCache.set(f, { file: f, isToken: tokenFiles.has(f), rules: parseCss(readFileSync(f, 'utf8'), f) }); return cssCache.get(f); };

function loadHtml(f) {
  const raw = readFileSync(f, 'utf8');
  const html = raw.replace(/<!--[\s\S]*?-->/g, blank);
  const lineOf = makeLineOf(html);
  const sheets = [], scripts = [];
  let markup = html;
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const at = m.index + m[0].indexOf(m[1]);
    sheets.push({ file: f, isToken: false, rules: parseCss(m[1], f, lineOf(at)) });
    markup = markup.replace(m[0], blank);
  }
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    scripts.push({ file: f, text: m[2], line: lineOf(m.index + m[0].indexOf(m[2])) });
    markup = markup.replace(m[0], blank);
  }
  const linked = [];
  for (const m of markup.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(m[0])) continue;
    const href = /href\s*=\s*["']([^"']+)["']/i.exec(m[0])?.[1];
    if (!href || /^(https?:)?\/\//i.test(href) || href.startsWith('data:')) continue;
    const p = resolve(dirname(f), href.split(/[?#]/)[0]);
    if (existsSync(p)) linked.push(real(p));
  }
  const attrs = []; // style="" and class="" and svg colour attributes
  for (const m of markup.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) sheets.push({ file: f, isToken: false, rules: parseCss(`[style]{${m[1] ?? m[2]}}`, f, lineOf(m.index)) });
  const classes = [];
  for (const m of markup.matchAll(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) for (const c of (m[1] ?? m[2]).split(/\s+/)) if (c && !/[{$<%]/.test(c)) classes.push({ c, line: lineOf(m.index) });
  for (const m of markup.matchAll(/\s(fill|stroke|stop-color|flood-color|lighting-color|color)\s*=\s*["'](#[0-9a-f]{3,8})["']/gi)) attrs.push({ attr: m[1], hex: m[2], line: lineOf(m.index) });
  return { file: f, sheets, scripts, linked, classes, attrs };
}

// ---------- analysis ----------
const issues = [];
const seen = new Set();
const report = (file, line, sev, rule, msg) => {
  if (skip.has(rule)) return;
  const k = `${file}:${line}:${rule}:${msg}`; if (seen.has(k)) return; seen.add(k);
  issues.push({ file: relative(process.cwd(), file) || file, line, severity: sev, rule, message: msg });
};

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![0-9a-z_-])/gi;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*(?!from\b)(?!var\()[^)]*\d/i;
const TOKEN_SCOPE = /^(?:(?::root|html|:host)(?:\[[^\]]*\]|\.[\w-]+|:[\w-]+(?:\([^)]*\))?)*|\[data-theme[^\]]*\]|\.(?:dark|light)|@(?:theme|property)\b.*)$/;
const isTokenScope = (r) => splitTop(r.sel, ',').every((s) => TOKEN_SCOPE.test(s));
const ALLOWED_MOTION = /^(transform|translate|rotate|scale|opacity|visibility)$/;
const LAYOUT_MOTION = /^(width|height|min-|max-|top$|left$|right$|bottom$|inset|margin|padding|border(-[a-z]+)*-width$|font-size|line-height|letter-spacing|flex|grid|gap|display|position)/;
const TIMING = new Set(['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'step-start', 'step-end', 'normal', 'allow-discrete']);
const transitionProps = (value) => splitTop(value, ',').flatMap((seg) => {
  const toks = splitTop(seg, ' ');
  for (const t of toks) {
    if (/^-?[\d.]+m?s$/.test(t) || TIMING.has(t.toLowerCase()) || /^(cubic-bezier|steps|linear)\(/i.test(t) || t.startsWith('var(')) continue;
    return /^(none|initial|inherit|unset|revert)$/i.test(t) ? [] : [t.toLowerCase()];
  }
  return toks.some((t) => t.startsWith('var(')) ? [] : ['all']; // only a duration/easing = every property
});
const inReduced = (r) => r.ctx.some((c) => /prefers-reduced-motion/i.test(c));
const REAL_CLASS = /^\.([A-Za-z_][\w-]*)$/;
const BEM = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
const STATE = /^(is|has|js)-[a-z0-9-]+$/;

function analyse(unit) {
  const sheets = unit.sheets;
  const scriptText = unit.scripts.map((s) => s.text).join('\n');
  const allDecls = sheets.flatMap((s) => s.rules.flatMap((r) => r.decls.map((d) => ({ ...d, rule: r, sheet: s }))));
  const ownedTokens = new Set(sheets.filter((s) => s.isToken).flatMap((s) => s.rules.flatMap((r) => r.decls.filter((d) => d.prop.startsWith('--')).map((d) => d.prop))));

  // colours
  for (const d of allDecls) {
    const tokenDecl = d.prop.startsWith('--') && (d.sheet.isToken || isTokenScope(d.rule));
    const val = d.value.replace(/url\([^)]*\)/gi, '');
    if (!tokenDecl) {
      for (const m of val.matchAll(HEX)) report(d.sheet.file, d.line, 'error', 'hex-outside-token', `${m[0]} in "${d.prop}" — use var(--token); hex lives only in the token file`);
      if (COLOR_FN.test(val)) report(d.sheet.file, d.line, 'warn', 'raw-color-fn', `literal colour function in "${d.prop}" — derive it from a token (color-mix(in srgb, var(--token) 40%, transparent))`);
    }
    if (d.important && !inReduced(d.rule)) report(d.sheet.file, d.line, 'error', 'important', `!important on "${d.prop}" — win by order or selector, not force`);
    if (d.prop.startsWith('--') && !d.sheet.isToken && ownedTokens.has(d.prop) && isTokenScope(d.rule)) report(d.sheet.file, d.line, 'error', 'token-redeclared', `${d.prop} belongs to the token file — change it there`);
  }
  for (const a of unit.attrs) report(unit.html, a.line, 'error', 'hex-outside-token', `${a.attr}="${a.hex}" — use ${a.attr}="var(--token)" or currentColor`);
  for (const s of unit.scripts) for (const m of s.text.matchAll(/(["'`])(#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3}))\1/gi)) report(s.file, s.line + s.text.slice(0, m.index).split('\n').length - 1, 'error', 'hex-outside-token', `"${m[2]}" in a script — read the token (getComputedStyle) or write var(--token)`);

  // variables
  const defined = new Set(allDecls.filter((d) => d.prop.startsWith('--')).map((d) => d.prop));
  for (const m of scriptText.matchAll(/setProperty\(\s*["'](--[\w-]+)["']/g)) defined.add(m[1]);
  const useVar = (text, file, line) => { for (const m of text.matchAll(/var\(\s*(--[\w-]+)\s*([,)])/g)) if (m[2] === ')' && !defined.has(m[1])) report(file, line, 'error', 'undefined-var', `var(${m[1]}) is declared nowhere in this page and has no fallback`); };
  for (const d of allDecls) useVar(d.value, d.sheet.file, d.line);
  for (const s of unit.scripts) for (const m of s.text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!defined.has(m[1])) report(s.file, s.line + s.text.slice(0, m.index).split('\n').length - 1, 'error', 'undefined-var', `var(${m[1]}) is declared nowhere in this page and has no fallback`);

  // motion
  let usesMotion = false, hasReduced = false, reducedDisables = false;
  const idle = /IntersectionObserver|visibilitychange/.test(scriptText) || allDecls.some((d) => d.prop === 'animation-play-state');
  for (const r of sheets.flatMap((s) => s.rules)) {
    if (inReduced(r)) { hasReduced = true; if (r.decls.some((d) => /^(animation|transition)/.test(d.prop))) reducedDisables = true; continue; }
    if (r.ctx.some((c) => /keyframes/i.test(c))) usesMotion = true;
    for (const d of r.decls) {
      if (/^(transition|animation)(-|$)/.test(d.prop)) usesMotion = true;
      const check = (prop, where) => {
        if (prop === 'all') return report(r.file, d.line, 'error', 'transition-all', `${where} animates every property — name them (transform, opacity)`);
        if (ALLOWED_MOTION.test(prop) || prop.startsWith('--')) return;
        if (LAYOUT_MOTION.test(prop)) report(r.file, d.line, 'error', 'motion-layout', `${where} animates "${prop}" — a layout property reflows the page every frame; use transform/opacity`);
        else report(r.file, d.line, 'warn', 'motion-paint', `${where} animates "${prop}" — repaints every frame; keep it to short hover states or move it to transform/opacity`);
      };
      if (d.prop === 'transition') for (const p of transitionProps(d.value)) check(p, `transition on ${r.sel}`);
      if (d.prop === 'transition-property') for (const p of splitTop(d.value, ',').map((x) => x.toLowerCase()).filter((x) => x !== 'none')) check(p, `transition on ${r.sel}`);
      if (r.inKf && d.prop !== 'animation-timing-function' && !/^animation/.test(d.prop)) check(d.prop, `@keyframes frame ${r.sel}`);
      if ((d.prop === 'animation' || d.prop === 'animation-iteration-count') && /\binfinite\b/.test(d.value)) {
        const hoverOnly = splitTop(r.sel, ',').every((s) => /:(hover|focus|focus-visible|focus-within|active)\b/.test(s));
        if (!hoverOnly && !idle) report(r.file, d.line, 'error', 'loop-infinite', `${r.sel}: infinite animation runs while idle — pause it off-screen (IntersectionObserver / visibilitychange / animation-play-state) or play it only on :hover/:focus`);
      }
    }
  }
  if (usesMotion && !hasReduced) report(unit.html || sheets[0]?.file || '', 1, 'error', 'reduced-motion', 'transitions/animations are used but there is no @media (prefers-reduced-motion: reduce) block');
  if (usesMotion && hasReduced && !reducedDisables) report(unit.html || sheets[0]?.file || '', 1, 'warn', 'reduced-motion-empty', 'the prefers-reduced-motion block does not switch off animation or transition');

  // one class, one address — base declarations (no @media/@supports) of a bare .class selector
  const base = new Map();
  for (const s of sheets) for (const r of s.rules) {
    if (r.ctx.length || r.inKf) continue;
    for (const part of splitTop(r.sel, ',')) { const m = REAL_CLASS.exec(part); if (m) { (base.get(m[1]) || base.set(m[1], []).get(m[1])).push({ file: s.file, line: r.line }); } }
  }
  for (const [c, at] of base) if (at.length > 1) for (const a of at.slice(1)) report(a.file, a.line, 'error', 'class-redeclared', `.${c} is already declared at ${relative(process.cwd(), at[0].file)}:${at[0].line} — one class, one address; override with a scoped selector or @media`);

  // names
  const names = new Map(); // class → {file,line,html}
  for (const s of sheets) for (const r of s.rules) if (!r.inKf) for (const m of r.sel.replace(/\[[^\]]*\]|"[^"]*"|'[^']*'/g, '').matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) if (!names.has(m[1])) names.set(m[1], { file: s.file, line: r.line });
  for (const c of unit.classes) if (!names.has(c.c)) names.set(c.c, { file: unit.html, line: c.line });
  for (const [c, at] of names) {
    if (STATE.test(c)) continue;
    const okShape = BEM.test(c), okScope = !scope || c === scope || c.startsWith(`${scope}-`);
    if (okShape && okScope) continue;
    const sev = /\.css$/i.test(at.file) ? 'error' : 'warn';
    report(at.file, at.line, sev, 'class-name', `.${c} — ${okShape ? `must start with "${scope}-"` : `expected ${scope ? `${scope}-` : ''}{block}__{element}--{modifier}, lowercase`}`);
  }
}

// ---------- run: build units ----------
const htmlFiles = files.filter((f) => /\.html?$/i.test(f));
const used = new Set();
const units = [];
for (const f of htmlFiles) {
  const h = loadHtml(f);
  const css = h.linked.map(loadCss);
  h.linked.forEach((l) => used.add(l));
  units.push({ html: f, sheets: [...css, ...h.sheets], scripts: h.scripts, classes: h.classes, attrs: h.attrs, });
}
const tokenSheets = [...tokenFiles].map(loadCss);
for (const f of files.filter((x) => /\.css$/i.test(x) && !used.has(x))) {
  const s = loadCss(f);
  units.push({ html: '', sheets: [s, ...(s.isToken ? [] : tokenSheets)], scripts: [], classes: [], attrs: [] });
}
// token files are visible to every unit so token-redeclared and undefined-var see them
for (const u of units) for (const t of tokenSheets) if (!u.sheets.includes(t)) u.sheets.push(t);
for (const u of units) analyse(u);

issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const errors = issues.filter((i) => i.severity === 'error').length;
const warns = issues.length - errors;
const fail = errors > 0 || (strict && warns > 0);
if (asJson) console.log(JSON.stringify({ files: files.length, errors, warnings: warns, issues }, null, 2));
else {
  for (const i of issues) console.log(`${i.file}:${i.line}  ${i.severity === 'error' ? 'error' : 'warn '}  ${i.rule}  ${i.message}`);
  console.log(`design-contract-lint: ${errors} error(s), ${warns} warning(s) in ${files.length} file(s)${fail ? ' — FAIL' : ' — ok'}`);
}
process.exit(fail ? 1 : 0);
