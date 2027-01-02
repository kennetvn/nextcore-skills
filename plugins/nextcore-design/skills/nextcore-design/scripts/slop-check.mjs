#!/usr/bin/env node
// slop-check — find mechanical "AI slop" tells in UI source files. Zero dependencies.
//
//   node slop-check.mjs [paths...] [--json] [--warn-only] [--ignore <substring>]...
//
// Exit code 1 when an ERROR-level finding exists (use in CI / pre-commit), 0 otherwise.
// Colour literals are allowed inside token blocks (:root, [data-theme], @theme, .dark, .light, html)
// and in files whose name contains "token", "theme" or "variables".

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, basename, relative } from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  const head = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  console.log(head.slice(0, head.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const asJson = args.includes('--json');
const warnOnly = args.includes('--warn-only');
const ignores = args.flatMap((a, i) => (args[i - 1] === '--ignore' ? [a] : []));
const roots = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--ignore');
if (!roots.length) roots.push('.');

const STYLE_EXT = new Set(['.css', '.scss', '.sass', '.less', '.styl', '.pcss']);
// Any stack that renders HTML: React/Vue/Svelte/Astro, MDX, PHP/Laravel Blade/WordPress, Twig/Symfony, Rails ERB,
// Django/Jinja, Nunjucks, Handlebars/Mustache, Liquid/Shopify, EJS, ASP.NET Razor, Phoenix HEEx/EEx, Go templ, Pug.
const MARKUP_EXT = new Set(['.tsx', '.jsx', '.html', '.htm', '.vue', '.svelte', '.astro', '.mdx', '.php', '.twig', '.erb', '.jinja', '.jinja2', '.j2', '.njk', '.hbs', '.handlebars', '.mustache', '.liquid', '.ejs', '.cshtml', '.razor', '.heex', '.eex', '.templ', '.pug']);
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '.turbo', 'vendor']);
const TOKEN_FILE = /token|theme|variables/i;
const TOKEN_SELECTOR = /(^|[\s,])(:root|html|\.dark|\.light|\[data-theme[^\]]*\])\s*$|@theme\b/;

// Violet/indigo hue (≈235–300°) with real saturation — the "AI default" gradient family.
function isViolet(hex) {
  const h6 = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h6.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.15 || max < 0.25) return false;
  const hue = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  const h = (hue + 360) % 360;
  return h >= 235 && h <= 300;
}

// Each rule: id, level, which files, regex, short advice. `scope: 'all'` = style + markup.
const RULES = [
  { id: 'color-literal', level: 'error', scope: 'style', re: /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, tokenAware: true, advice: 'hex outside tokens — use var(--…)' },
  { id: 'rgb-literal', level: 'warn', scope: 'style', re: /\b(?:rgba?|hsla?)\(\s*\d/gi, tokenAware: true, advice: 'prefer a token (shadow/overlay tokens too)' },
  { id: 'color-literal', level: 'error', scope: 'markup', re: /(?:color|background|bg|border|fill|stroke|shadow|gradient)(?!\s*=)[^;\n]{0,40}?(?<![\w-])#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi, tokenAware: true, advice: 'hex outside tokens — use var(--…)' },
  { id: 'purple-gradient', level: 'warn', scope: 'all', re: /gradient\([^)]*\b(purple|violet|indigo|fuchsia)\b|\b(?:from|via)-(?:purple|violet|indigo|fuchsia)-\d{2,3}\b/gi, advice: 'default AI gradient — use brand tokens' },
  // the same gradient written in hex (the classic #667eea → #764ba2): any stop with a violet hue
  { id: 'purple-gradient', level: 'warn', scope: 'all', re: /gradient\(((?:[^()]|\([^()]*\))*)\)/gi, test: (m) => [...m[1].matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].some(([, h]) => isViolet(h)), advice: 'default AI gradient — use brand tokens' },
  { id: 'transition-all', level: 'error', scope: 'all', re: /transition(?:-property)?\s*:\s*all\b|\btransition-all\b/g, advice: 'list the properties you animate' },
  { id: 'break-all', level: 'error', scope: 'all', re: /word-break\s*:\s*break-all|\bbreak-all\b/g, advice: 'cuts identifiers in half — widen the box or shrink text' },
  { id: 'grid-1fr', level: 'warn', scope: 'style', re: /grid-template-columns\s*:[^;{}]*?(?<!minmax\(\s*0\s*,\s*)\b1fr\b/g, advice: '1fr = minmax(auto,1fr) → horizontal scroll; write minmax(0,1fr)' },
  { id: 'italic-heading', level: 'warn', scope: 'style', re: /h[1-6][^{}]*\{[^}]*font-style\s*:\s*italic/g, advice: 'emphasise with weight/colour of the same font' },
  { id: 'italic-heading', level: 'warn', scope: 'markup', re: /<h[1-6]\b[^>]*>[^<]*<(?:em|i)\b/g, advice: 'emphasise with weight/colour of the same font' },
  { id: 'italic-heading', level: 'warn', scope: 'markup', ext: '.pug', re: /(?:^|\n)[ \t]*h[1-6](?:[.#][\w-]+|\([^)]*\))*[ \t]+.*#\[(?:em|i)\b/g, advice: 'emphasise with weight/colour of the same font' },
  { id: 'emoji-icon', level: 'warn', scope: 'markup', re: /\p{Extended_Pictographic}️?/gu, advice: 'use an icon set, not emoji' },
  { id: 'placeholder-data', level: 'error', scope: 'markup', re: /(?<!placeholder\s*=\s*["'{`][^"'`\n]{0,60})(?:lorem ipsum|\bjohn doe\b|\bjane (?:doe|smith)\b|nguy[eễ]n v[aă]n [ab]\b|\bacme (?:inc|corp)\b)/gi, advice: 'use realistic sample data (a format hint inside placeholder="…" is fine)' },
  // "Design > code": odd pixel spacing (7px, 11px) or an off-scale negative margin (-26px) is usually a patch
  // over a layout problem. On-scale negatives (-4, -8, -16) are legitimate bleeds; 1px/2px hairlines are fine.
  {
    id: 'pixel-patch', level: 'warn', scope: 'style',
    re: /(?:^|[;{\s])(?:margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(?:-[a-z-]+)?\s*:([^;{}]*)/g,
    test: (m) => [...m[1].matchAll(/(?<![\d.\w])(-?)(\d+)px/g)].some(([, neg, n]) => (+n >= 3 && +n % 2 === 1) || (neg && +n >= 2 && +n % 4 !== 0)),
    advice: 'off-scale spacing looks like a pixel patch — fix the layout or use the spacing scale',
  },
  { id: 'round-number', level: 'warn', scope: 'markup', re: />[^<{}]*?(?<![\d.,])(?:[1-9]0{3,}|[1-9]0{0,2}[.,]000)(?![\d.,])[^<{}]*</g, test: (m) => !m[0].includes('%>') && !/^>\s*(?:[1-9]0{3,}|[1-9]0{0,2}[.,]000)\s*\)\s*[\w;!]/.test(m[0]), advice: 'organic numbers read as real (1,247 not 1,000)' },
];

// Blank out comments but keep newlines, so line numbers stay correct.
function stripComments(text, isStyle, ext) {
  const keepNl = (m) => m.replace(/[^\n]/g, ' ');
  let out = text.replace(/\/\*[\s\S]*?\*\//g, keepNl);
  if (!isStyle) {
    if (ext === '.mdx') {
      out = out.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, keepNl);
    }
    if (ext === '.pug') {
      const lines = out.split('\n');
      let commentIndent = -1;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;
        const indent = line.match(/^[ \t]*/)[0].replace(/\t/g, '  ').length;
        if (commentIndent >= 0) {
          if (indent > commentIndent) {
            lines[i] = ' '.repeat(line.length);
            continue;
          }
          commentIndent = -1;
        }
        if (/^[ \t]*\/\/(?:-|\s|$)/.test(line)) {
          commentIndent = indent;
          lines[i] = ' '.repeat(line.length);
        }
      }
      out = lines.join('\n');
    }
    out = out.replace(/<!--[\s\S]*?-->/g, keepNl)
      .replace(/\{\{--[\s\S]*?--\}\}/g, keepNl) // Blade
      .replace(/\{#[\s\S]*?#\}/g, keepNl) // Twig / Jinja / Nunjucks
      .replace(/<%!--[\s\S]*?--%>/g, keepNl) // Phoenix HEEx
      .replace(/<%#[\s\S]*?%>/g, keepNl) // ERB / EJS / EEx
      .replace(/@\*[\s\S]*?\*@/g, keepNl) // Razor
      .replace(/(^|[^:"'`])\/\/[^\n]*/g, (m, p) => p + keepNl(m.slice(p.length)));
  } else {
    out = out.replace(/(^|[^:"'`])\/\/[^\n]*/g, (m, p) => (/^\s*$/.test(p) || p === '' || /[;{}\s]$/.test(p) ? p + keepNl(m.slice(p.length)) : m)); // SCSS/LESS line comments
  }
  // var(--token, <fallback>) is a token use: blank the fallback so its literal is not reported.
  out = out.replace(/var\(\s*--[\w-]+\s*,((?:[^()]|\([^()]*\))*)\)/g, (m, fb) => m.replace(fb, keepNl(fb)));
  return out;
}

// Character ranges inside CSS token blocks (any enclosing selector matches TOKEN_SELECTOR).
function tokenRanges(css) {
  const ranges = [];
  const stack = [];
  let selStart = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      const selector = css.slice(selStart, i).trim();
      stack.push({ isToken: TOKEN_SELECTOR.test(selector), start: i });
      selStart = i + 1;
    } else if (ch === '}') {
      const top = stack.pop();
      if (top && top.isToken && !stack.some((s) => s.isToken)) ranges.push([top.start, i]);
      selStart = i + 1;
    } else if (ch === ';') {
      selStart = i + 1;
    }
  }
  return ranges;
}

function splitSelectors(sel) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      const part = sel.slice(start, i).trim();
      if (part) out.push(part);
      start = i + 1;
    }
  }
  const last = sel.slice(start).trim();
  if (last) out.push(last);
  return out;
}

function baseSelector(sel) {
  return sel
    .replace(/::[\w-]+(?:\([^)]*\))?/g, '')
    .replace(/:not\([^)]*\)/g, '')
    .replace(/:(?:focus-visible|focus-within|focus|hover|active|visited|target)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveSelectors(parent, raw) {
  const parts = splitSelectors(raw);
  if (!parent.length) return parts;
  return parent.flatMap((p) => parts.map((c) => (c.includes('&') ? c.replace(/&/g, p) : `${p} ${c}`)));
}

// Parse CSS blocks into { selectors, body, bodyOffset } for non-at-rule declaration blocks.
function parseCssBlocks(css, baseOffset = 0) {
  const blocks = [];
  const stack = [];
  let selStart = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      const header = css.slice(selStart, i).trim();
      const parent = stack.length ? stack[stack.length - 1] : null;
      const isAt = header.startsWith('@');
      const skip = parent?.skip || /^@keyframes\b/i.test(header);
      const selectors = isAt ? (parent?.selectors || []) : resolveSelectors(parent?.selectors || [], header);
      stack.push({ selectors, isAt, skip, start: i + 1, header });
      selStart = i + 1;
    } else if (ch === '}') {
      const top = stack.pop();
      if (top && !top.isAt && !top.skip && top.selectors.length) {
        blocks.push({ selectors: top.selectors, body: css.slice(top.start, i), bodyOffset: baseOffset + top.start });
      }
      selStart = i + 1;
    } else if (ch === ';') {
      selStart = i + 1;
    }
  }
  return blocks;
}

const OUTLINE_REMOVED_RE = /(?:^|[;{\s])outline(?:-style)?\s*:\s*(?:none|0(?:px)?)(?=\s*(?:[;!}]|$))/gi;

function findFocusRemovedCss(blocks) {
  const focusVisibleBases = new Set();
  for (const b of blocks) {
    for (const s of b.selectors) {
      const withoutNot = s.replace(/:not\([^)]*\)/g, '');
      if (/:focus-visible\b/i.test(withoutNot)) focusVisibleBases.add(baseSelector(s));
    }
  }
  const hits = [];
  for (const b of blocks) {
    const bareBody = b.body.replace(/\{[^{}]*\}/g, (m) => m.replace(/[^\n]/g, ' '));
    for (const m of bareBody.matchAll(OUTLINE_REMOVED_RE)) {
      const uncovered = b.selectors.some((s) => {
        if (/:focus-visible\b/i.test(s)) return false;
        return !focusVisibleBases.has(baseSelector(s));
      });
      if (uncovered) hits.push(b.bodyOffset + m.index + m[0].search(/outline/i));
    }
  }
  return hits;
}

function findMatchingDelim(text, start, open, close) {
  let depth = 0, quote = '';
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === open) depth++;
    else if (ch === close && --depth === 0) return i;
  }
  return -1;
}

function findFocusRemovedMarkup(text, ext) {
  const hits = [];
  const attrRe = /\b(?:className|class|:class|class:list)\s*=\s*/g;
  for (const m of text.matchAll(attrRe)) {
    const vStart = m.index + m[0].length;
    const ch = text[vStart];
    let vEnd = -1;
    if (ch === '"' || ch === "'") {
      vEnd = text.indexOf(ch, vStart + 1);
    } else if (ch === '{') {
      vEnd = findMatchingDelim(text, vStart, '{', '}');
    }
    if (vEnd < 0) continue;
    const val = text.slice(vStart, vEnd + 1);
    if (/\boutline-none\b/.test(val) && !/focus-visible:/.test(val)) {
      hits.push(vStart + val.search(/\boutline-none\b/));
    }
  }
  // Inline style="outline: none" / style={{ outline: 'none' }} unless the same tag adds focus-visible:
  for (const m of text.matchAll(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\{([\s\S]*?)\}\})/g)) {
    const val = m[1] ?? m[2] ?? m[3] ?? '';
    const om = val.match(/\boutline(?:-style)?\s*:\s*['"`]?(?:none|0(?:px)?)['"`]?(?=\s*(?:[;,}]|$))/i);
    if (!om) continue;
    const tagStart = text.lastIndexOf('<', m.index);
    const tagEnd = tagStart >= 0 ? text.indexOf('>', m.index) : -1;
    const tag = tagStart >= 0 && tagEnd > tagStart ? text.slice(tagStart, tagEnd + 1) : '';
    if (/focus-visible:/.test(tag)) continue;
    hits.push(m.index + m[0].indexOf(om[0]));
  }
  // Pug shorthand class: input.outline-none (no class= attribute)
  if (ext === '.pug') {
    const lines = text.split('\n');
    let off = 0;
    for (const line of lines) {
      if (/(?:^|[\s\w)-])\.outline-none(?![\w-])/.test(line) && !/focus-visible:/.test(line)) {
        hits.push(off + line.indexOf('.outline-none') + 1);
      }
      off += line.length + 1;
    }
  }
  return hits;
}

function findTagEnd(text, start) {
  let brace = 0, quote = '';
  for (let i = start + 1; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '<' && text[i + 1] === '%') {
      const end = text.indexOf('%>', i + 2);
      if (end >= 0) { i = end + 1; continue; }
    }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '{') brace++;
    else if (ch === '}') brace = Math.max(0, brace - 1);
    else if (ch === '>' && brace === 0) return i;
  }
  return -1;
}

const A11Y_NAME_ATTR_RE = /(?<![\w-])(?:aria-label|aria-labelledby|title)\s*=/i;
const ALT_ATTR_RE = /(?<![\w-])alt\s*=/i;
const IMG_SRC_ATTR_RE = /(?<![\w-])(?:src|srcset|data-src|ngsrc|th:src)\s*=/i;
const SPREAD_ATTR_RE = /\{\s*\.\.\.|(?<![\w-])v-bind\s*=/;
const ICON_CLASS_RE = /\b(?:fa[srbltd]?|fa-[\w-]+|bi|bi-[\w-]+|icon|lucide[\w-]*|ri-[\w-]+|ti-[\w-]+|mdi-[\w-]+|material-icons(?:-[\w-]+)?|glyphicon)\b/i;

function isIconTagName(name) {
  return name === 'svg' || /^Icon\w*$/.test(name) || /^[A-Z]\w*Icon$/.test(name);
}

// Check whether a <button>'s inner markup holds only icon elements (svg, <Icon…>, or icon-font <i>).
function isIconOnlyInner(inner) {
  if (/aria-label\s*=|aria-labelledby\s*=|\bsr-only\b|\bvisually-hidden\b/i.test(inner)) return false;
  if (/<svg\b[\s\S]*?<title\b[^>]*>\s*[^<\s]/i.test(inner)) return false;
  let pos = 0, icons = 0;
  while (pos < inner.length) {
    while (pos < inner.length && /\s/.test(inner[pos])) pos++;
    if (pos >= inner.length) break;
    if (inner[pos] !== '<') return false;
    const nameMatch = inner.slice(pos + 1).match(/^([A-Za-z][\w.-]*)(?=[\s/>])/);
    if (!nameMatch) return false;
    const name = nameMatch[1];
    const openEnd = findTagEnd(inner, pos);
    if (openEnd < 0) return false;
    const attrs = inner.slice(pos + 1 + name.length, openEnd);
    const selfClosing = inner[openEnd - 1] === '/';
    const isI = name === 'i';
    if (!isIconTagName(name) && !isI) return false;
    let elemEnd = openEnd + 1;
    let content = '';
    if (!selfClosing) {
      const closeRe = new RegExp(`</${name}\\s*>`, 'gi');
      let depth = 1;
      const openRe = new RegExp(`<${name}(?=[\\s/>])`, 'gi');
      let scan = elemEnd;
      while (depth > 0) {
        openRe.lastIndex = scan;
        closeRe.lastIndex = scan;
        const nextOpen = openRe.exec(inner);
        const nextClose = closeRe.exec(inner);
        if (!nextClose) return false;
        if (nextOpen && nextOpen.index < nextClose.index) {
          const nestedEnd = findTagEnd(inner, nextOpen.index);
          if (nestedEnd < 0) return false;
          if (inner[nestedEnd - 1] !== '/') depth++;
          scan = nestedEnd + 1;
        } else {
          depth--;
          if (depth === 0) {
            content = inner.slice(openEnd + 1, nextClose.index);
            elemEnd = nextClose.index + nextClose[0].length;
          } else {
            scan = nextClose.index + nextClose[0].length;
          }
        }
      }
    }
    if (isI) {
      const hasText = content.replace(/<[^>]*>/g, '').trim().length > 0;
      const isIconClass = ICON_CLASS_RE.test(attrs);
      if (!isIconClass && (hasText || (!selfClosing && content.trim().length > 0))) return false;
    }
    icons++;
    pos = elemEnd;
  }
  return icons > 0;
}

function findMissingA11yNames(text) {
  const hits = [];
  for (const m of text.matchAll(/<img(?=[\s/>])/gi)) {
    const tagEnd = findTagEnd(text, m.index);
    if (tagEnd < 0) continue;
    const attrs = text.slice(m.index + 4, tagEnd);
    if (!IMG_SRC_ATTR_RE.test(attrs) || ALT_ATTR_RE.test(attrs) || SPREAD_ATTR_RE.test(attrs)) continue;
    hits.push({ index: m.index, advice: '<img> is missing an alt attribute (use alt="" if decorative)' });
  }
  for (const m of text.matchAll(/<button(?=[\s>])/gi)) {
    const tagEnd = findTagEnd(text, m.index);
    if (tagEnd < 0 || text[tagEnd - 1] === '/') continue;
    const attrs = text.slice(m.index + 7, tagEnd);
    if (A11Y_NAME_ATTR_RE.test(attrs) || SPREAD_ATTR_RE.test(attrs)) continue;
    const closeIdx = text.toLowerCase().indexOf('</button>', tagEnd + 1);
    if (closeIdx < 0) continue;
    const inner = text.slice(tagEnd + 1, closeIdx);
    if (isIconOnlyInner(inner)) {
      hits.push({ index: m.index, advice: 'icon-only <button> has no accessible name (add aria-label or text)' });
    }
  }
  return hits.sort((a, b) => a.index - b.index);
}

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function* walk(path) {
  const st = statSync(path);
  if (st.isFile()) return yield path;
  for (const name of readdirSync(path)) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
    yield* walk(join(path, name));
  }
}

const findings = [];
for (const root of roots) {
  for (const file of walk(root)) {
    const ext = extname(file).toLowerCase();
    const isStyle = STYLE_EXT.has(ext);
    if (!isStyle && !MARKUP_EXT.has(ext)) continue;
    if (ignores.some((s) => file.includes(s))) continue;
    const raw = readFileSync(file, 'utf8');
    const text = stripComments(raw, isStyle, ext);
    const tokenFile = TOKEN_FILE.test(basename(file));
    // markup: token blocks inside <style> elements (a drawing's <helmet><style>:root{--brand:#…}</style>) count too
    const ranges = isStyle ? tokenRanges(text) : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].flatMap((m) => {
      const at = m.index + m[0].indexOf(m[1]);
      return tokenRanges(m[1]).map(([a, b]) => [a + at, b + at]);
    });
    const inToken = (idx) => ranges.some(([a, b]) => idx > a && idx < b);
    for (const rule of RULES) {
      if (rule.scope !== 'all' && rule.scope !== (isStyle ? 'style' : 'markup')) continue;
      if (rule.ext && rule.ext !== ext) continue;
      if (rule.tokenAware && tokenFile) continue;
      for (const m of text.matchAll(rule.re)) {
        if (rule.tokenAware && inToken(m.index)) continue;
        // SCSS `$brand: #0d6efd;` / LESS `@brand: #0d6efd;` declarations ARE the token definitions
        if (rule.tokenAware && /^\s*[$@][\w-]+\s*:/.test(text.slice(text.lastIndexOf('\n', m.index) + 1, m.index))) continue;
        if (rule.test && !rule.test(m)) continue;
        const line = lineOf(text, m.index);
        const snippet = raw.split('\n')[line - 1].trim().slice(0, 120);
        findings.push({ file: relative(process.cwd(), file), line, rule: rule.id, level: rule.level, advice: rule.advice, snippet });
      }
    }
    // focus-removed: outline: none / 0 / outline-none with no :focus-visible replacement for the same element
    const cssBlocks = isStyle
      ? parseCssBlocks(text, 0)
      : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].flatMap((m) => parseCssBlocks(m[1], m.index + m[0].indexOf(m[1])));
    const focusHits = [
      ...findFocusRemovedCss(cssBlocks),
      ...(isStyle ? [] : findFocusRemovedMarkup(text, ext)),
    ];
    for (const idx of focusHits) {
      const line = lineOf(text, idx);
      const snippet = raw.split('\n')[line - 1].trim().slice(0, 120);
      findings.push({ file: relative(process.cwd(), file), line, rule: 'focus-removed', level: 'warn', advice: 'outline removed without a :focus-visible replacement', snippet });
    }
    // missing-a11y-name: icon-only <button> without label and <img> without alt
    if (!isStyle) {
      for (const hit of findMissingA11yNames(text)) {
        const line = lineOf(text, hit.index);
        const snippet = raw.split('\n')[line - 1].trim().slice(0, 120);
        findings.push({ file: relative(process.cwd(), file), line, rule: 'missing-a11y-name', level: 'warn', advice: hit.advice, snippet });
      }
    }
  }
}

if (asJson) {
  console.log(JSON.stringify(findings, null, 2));
} else {
  for (const f of findings) console.log(`${f.level === 'error' ? 'ERROR' : 'warn '}  ${f.file}:${f.line}  [${f.rule}] ${f.advice}\n        ${f.snippet}`);
  const byRule = findings.reduce((acc, f) => ((acc[f.rule] = (acc[f.rule] || 0) + 1), acc), {});
  const errors = findings.filter((f) => f.level === 'error').length;
  console.log(`\nslop-check: ${findings.length} finding(s), ${errors} error(s)` + (findings.length ? ' — ' + Object.entries(byRule).map(([k, v]) => `${k} ${v}`).join(' · ') : ''));
}
process.exitCode = !warnOnly && findings.some((f) => f.level === 'error') ? 1 : 0;
