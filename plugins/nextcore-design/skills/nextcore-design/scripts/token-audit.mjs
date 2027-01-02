#!/usr/bin/env node
// token-audit — check a CSS design-token file the way a browser would see it. Zero dependencies.
//
//   node token-audit.mjs <tokens.css> [--src <dir>]... [--pair fg:bg]... [--json] [--warn-only]
//
// Token files: CSS custom properties (incl. Tailwind v4 @theme), SCSS `$vars`, LESS `@vars`,
//   WordPress theme.json (settings.color.palette → --wp--preset--color--<slug>; pass a style variation such as
//   styles/dark.json as a second file — a variation whose title says dark/night is read as the dark theme),
//   Tailwind v3 tailwind.config.{js,cjs,mjs,ts} (theme.colors / theme.extend.colors → --color-<group>-<shade>;
//   read as text, never executed — values that are not literal colours are skipped and counted).
//   Android values/colors.xml and values-night/colors.xml (→ --android-color-<name>; ARGB and @color references).
//   iOS *.xcassets/**/*.colorset/Contents.json (→ --ios-color-<name>; sRGB / display-P3 floats, 0–255 ints, hex; luminosity: dark).
//   Flutter .dart files with ColorScheme(...) / ThemeData(...) (→ --flutter-<role>; Color(0xAARRGGBB) & Colors.<name>; darkTheme / Brightness.dark).
//   Jetpack Compose .kt files with lightColorScheme(...) / darkColorScheme(...) and val X = Color(0xFF...) (→ --compose-<role>).
//   MUI / styled-components / Emotion theme files (.js/.ts/.mjs/.cjs with createTheme({ palette }) or exported theme object → --palette-<group>-<key>).
//   Style Dictionary / Tokens Studio / DTCG / Figma variables JSON (nested color groups → --group-name; dot-path aliases, Tokens Studio `dark` sets, DTCG `$extensions` modes, Figma `Dark` modes).
//
// Checks
//   contrast      WCAG 2.x contrast of text tokens on the backgrounds they are meant for, in EVERY theme
//                 (light, [data-theme=dark], .dark, prefers-color-scheme: dark). Pairs come from naming
//                 conventions (X-fg on X, X-ink on X-soft, ink/text on bg/surface…) plus --pair a:b.
//                 < 3:1 = error, < 4.5:1 = warn (fine only for ≥24px / bold ≥18.7px text).
//   dark-missing  a near-white / near-black colour token with no dark-theme value: it will be invisible
//                 (or blinding) in dark mode. Only reported when the file has a dark theme at all.
//   undefined-var var(--x) used in --src files with no definition anywhere and no fallback.
//
// Exit 1 when an error exists (CI / pre-commit), 0 otherwise.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative, basename, dirname } from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  const head = readFileSync(new URL(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  console.log(head.slice(0, head.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const flag = (name) => args.flatMap((a, i) => (args[i - 1] === name ? [a] : []));
const asJson = args.includes('--json');
const warnOnly = args.includes('--warn-only');
const srcDirs = flag('--src');
const extraPairs = flag('--pair').map((p) => p.split(':').map((s) => s.trim().replace(/^--/, '')));
const tokenFiles = args.filter((a, i) => !a.startsWith('--') && !['--src', '--pair'].includes(args[i - 1]));
if (!tokenFiles.length) {
  console.error('usage: token-audit.mjs <tokens.css> [--src <dir>] [--pair fg:bg] [--json] [--warn-only]');
  process.exit(2);
}

// ---------- parsing ----------
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));

/** Walk CSS blocks; return [{ theme, props: Map<name, value> }]. Theme = 'light' | 'dark' | null (ignored). */
function themedBlocks(css) {
  const out = [];
  const stack = [];
  let selStart = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      stack.push({ selector: css.slice(selStart, i).trim(), start: i + 1 });
      selStart = i + 1;
    } else if (ch === '}') {
      const top = stack.pop();
      selStart = i + 1;
      if (!top) continue;
      const chain = [...stack.map((s) => s.selector), top.selector].join(' ');
      const body = css.slice(top.start, i).replace(/\{[^{}]*\}/g, ''); // drop nested rule bodies
      const props = new Map();
      for (const m of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);?/g)) props.set(m[1], m[2].trim());
      if (!props.size) continue;
      const dark = /data-theme\s*=\s*["']?dark|\.dark\b|prefers-color-scheme\s*:\s*dark/.test(chain);
      const root = /(^|[\s,(])(:root|html|body|\.light|\[data-theme[^\]]*\]|@theme)/.test(chain);
      out.push({ theme: dark ? 'dark' : root ? 'light' : null, props });
    } else if (ch === ';' && !stack.length) {
      selStart = i + 1;
    }
  }
  return out;
}

// ---------- colour maths ----------
function parseColor(v) {
  v = v.trim().toLowerCase();
  let m = v.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (k) => parseInt(h.slice(k, k + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const [h, s, l] = [+m[1] / 360, +m[2] / 100, +m[3] / 100];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const ch = (t) => {
      t = (t + 1) % 1;
      const x = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
      return Math.round(x * 255);
    };
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: ch(h + 1 / 3), g: ch(h), b: ch(h - 1 / 3), a };
  }
  if (v === 'white' || v === '#fff') return { r: 255, g: 255, b: 255, a: 1 };
  if (v === 'black') return { r: 0, g: 0, b: 0, a: 1 };
  return null;
}
const over = (c, bg) => ({ r: c.r * c.a + bg.r * (1 - c.a), g: c.g * c.a + bg.g * (1 - c.a), b: c.b * c.a + bg.b * (1 - c.a), a: 1 });
const lum = ({ r, g, b }) => {
  const f = (x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// ---------- non-CSS token sources ----------
/** WordPress theme.json → { dark, colors: [[name, value]] }. */
function themeJson(text) {
  const j = JSON.parse(text);
  const pal = j?.settings?.color?.palette;
  const list = Array.isArray(pal) ? pal : [...(pal?.theme || []), ...(pal?.custom || [])];
  return {
    dark: /dark|night/i.test(j?.title || ''),
    colors: list.filter((p) => p?.slug && p?.color).map((p) => [`wp--preset--color--${p.slug}`, String(p.color)]),
  };
}

const tokenSlug = (name) => String(name)
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
  .replace(/[_\s]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '')
  .toLowerCase();
const androidTokenSlug = tokenSlug;

/** Android values XML → { dark, colors: [[name, value]] }. */
function androidColors(text, file) {
  const xml = text.replace(/<!--[\s\S]*?-->/g, '');
  const tags = [...xml.matchAll(/<color\b([^>]*)>([\s\S]*?)<\/color\s*>/gi)];
  const tagCount = [...xml.matchAll(/<color\b/gi)].length;
  if (tags.length !== tagCount) throw new Error(`${file}: could not parse every <color> element`);
  const colors = tags.map(([, attributes, body]) => {
    const name = attributes.match(/\bname\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!name) throw new Error(`${file}: <color> element is missing its name`);
    const rawName = name[1] || name[2];
    const slug = androidTokenSlug(rawName);
    if (!slug) throw new Error(`${file}: <color> element has an empty name`);
    let value = body.trim();
    if (!value) throw new Error(`${file}: <color name="${rawName}"> has no value`);
    const argb = value.match(/^#([0-9a-f]{8})$/i);
    if (argb) value = `#${argb[1].slice(2)}${argb[1].slice(0, 2)}`;
    const shortArgb = value.match(/^#([0-9a-f]{4})$/i);
    if (shortArgb) {
      const [alpha, red, green, blue] = shortArgb[1];
      value = `#${red}${green}${blue}${alpha}`;
    }
    return [`android-color-${slug}`, value];
  });
  return {
    dark: /(?:^|[\\/])values-night(?:[\\/]|$)/i.test(file),
    colors,
  };
}

/** Style Dictionary / Tokens Studio / DTCG / Figma variables JSON → { lightColors, darkColors, skipped }. */
function designTokenJson(text, file = '') {
  const root = JSON.parse(text);
  const lightColors = [];
  const darkColors = [];
  let skipped = 0;
  const isDarkName = (s) => /(?:^|[\\/_.\s-])(?:dark|night)(?:[\\/_.\s-]|$)/i.test(String(s || ''));
  const isLightName = (s) => /(?:^|[\\/_.\s-])(?:light|day|default)(?:[\\/_.\s-]|$)/i.test(String(s || ''));
  const fileIsDark = isDarkName(basename(file));
  const figmaRgbToHex = (v) => {
    if (!v || typeof v !== 'object' || typeof v.r !== 'number' || typeof v.g !== 'number' || typeof v.b !== 'number') return null;
    const h = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0');
    const a = typeof v.a === 'number' ? Math.min(1, Math.max(0, v.a)) : 1;
    return a < 1 ? `#${h(v.r)}${h(v.g)}${h(v.b)}${h(a)}` : `#${h(v.r)}${h(v.g)}${h(v.b)}`;
  };
  const normFigmaName = (name) => String(name)
    .split(/[/.]+/)
    .filter((p) => p && p !== 'DEFAULT')
    .map(tokenSlug)
    .filter(Boolean)
    .join('-');
  const readFigmaModes = (rawModes) => {
    const map = new Map();
    if (Array.isArray(rawModes)) {
      for (const m of rawModes) if (m?.modeId && m?.name) map.set(String(m.modeId), String(m.name));
    } else if (rawModes && typeof rawModes === 'object') {
      for (const [id, name] of Object.entries(rawModes)) if (typeof name === 'string') map.set(String(id), name);
    }
    return map;
  };
  const readFigmaCollection = (modesMap, variables, allVars) => {
    const idToName = new Map();
    for (const v of allVars) if (v?.id && v?.name) idToName.set(String(v.id), normFigmaName(v.name));
    for (const v of variables) {
      if (!v?.name || !v?.valuesByMode || typeof v.valuesByMode !== 'object') continue;
      if (v.resolvedType && String(v.resolvedType).toUpperCase() !== 'COLOR') continue;
      const name = normFigmaName(v.name);
      if (!name) continue;
      const entries = Object.entries(v.valuesByMode);
      for (const [modeId, rawVal] of entries) {
        const modeName = modesMap.get(String(modeId)) || modeId;
        let resolved = null;
        if (typeof rawVal === 'string' && parseColor(rawVal)) resolved = rawVal;
        else if (rawVal && typeof rawVal === 'object' && rawVal.type === 'VARIABLE_ALIAS' && rawVal.id && idToName.has(String(rawVal.id))) {
          resolved = `{${idToName.get(String(rawVal.id))}}`;
        } else {
          resolved = figmaRgbToHex(rawVal);
        }
        if (!resolved) {
          if (v.resolvedType && String(v.resolvedType).toUpperCase() === 'COLOR') skipped++;
          continue;
        }
        if (isDarkName(modeName)) darkColors.push([name, resolved]);
        else if (isLightName(modeName) || entries.indexOf(entries.find(([id]) => id === modeId)) === 0) lightColors.push([name, resolved]);
      }
    }
  };

  // Figma variable exports (collections[] or top-level variables[])
  const collections = Array.isArray(root?.collections)
    ? root.collections
    : Array.isArray(root?.variables) ? [root] : null;
  if (collections) {
    const allVars = collections.flatMap((c) => (Array.isArray(c?.variables) ? c.variables : []));
    const rootModes = readFigmaModes(root?.modes);
    for (const col of collections) {
      const modesMap = col?.modes ? readFigmaModes(col.modes) : rootModes;
      const vars = Array.isArray(col?.variables) ? col.variables : [];
      readFigmaCollection(modesMap, vars, allVars);
    }
    return { lightColors, darkColors, skipped };
  }

  const isAlias = (v) => typeof v === 'string' && /^\{[^{}]+\}$/.test(v);
  const isColorLike = (v, type) => typeof v === 'string' && (String(type).toLowerCase() === 'color' || Boolean(parseColor(v)) || isAlias(v));
  const tokenName = (parts) => parts.filter((part) => part !== 'DEFAULT').join('-');
  const readExtensionsModes = (name, ext, type) => {
    if (!ext || typeof ext !== 'object') return;
    const candidates = [];
    for (const [k, v] of Object.entries(ext)) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
      if (/^(modes?)$/i.test(k) || /modes?$/i.test(k)) candidates.push(v);
      else if (Object.keys(v).some((mk) => isDarkName(mk) || isLightName(mk))) candidates.push(v);
    }
    for (const modes of candidates) {
      for (const [modeName, val] of Object.entries(modes)) {
        if (!isDarkName(modeName) && !isLightName(modeName)) continue;
        const raw = (val && typeof val === 'object' && ('$value' in val || 'value' in val)) ? (val.$value ?? val.value) : val;
        if (typeof raw === 'string' && (parseColor(raw) || isAlias(raw))) {
          (isDarkName(modeName) ? darkColors : lightColors).push([name, raw]);
        } else if (String(type).toLowerCase() === 'color' && raw !== undefined && raw !== null) {
          skipped++;
        }
      }
    }
  };
  const walk = (node, path = [], isDark = fileIsDark) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const value = node.$value ?? node.value;
    if (value !== undefined) {
      const type = node.$type ?? node.type;
      const name = tokenName(path);
      if (name && isColorLike(value, type)) {
        if (typeof value === 'string' && (parseColor(value) || isAlias(value))) {
          (isDark ? darkColors : lightColors).push([name, value]);
        } else if (String(type).toLowerCase() === 'color') {
          skipped++;
        }
      }
      if (name && node.$extensions) readExtensionsModes(name, node.$extensions, type);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') || ['type', 'description', 'comment'].includes(key)) continue;
      walk(child, [...path, key], isDark);
    }
  };
  // Tokens Studio theme sets at the top level (e.g. "light" / "dark" / "theme/dark")
  const hasThemeSet = Object.keys(root || {}).some((k) => !k.startsWith('$') && (isDarkName(k) || isLightName(k)));
  if (hasThemeSet) {
    for (const [key, child] of Object.entries(root)) {
      if (key.startsWith('$') || ['type', 'description', 'comment'].includes(key)) continue;
      if (isDarkName(key)) walk(child, [], true);
      else if (isLightName(key)) walk(child, [], false);
      else walk(child, [key], fileIsDark);
    }
  } else {
    walk(root, [], fileIsDark);
  }
  return { lightColors, darkColors, skipped };
}

/** Tailwind v3 config → { colors: [[name, value]], skipped }. Tolerant object-literal reader; never executes the file. */
function tailwindConfig(text) {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  const colors = [];
  let skipped = 0;
  let i = 0;
  const ws = () => { while (i < src.length && /[\s,]/.test(src[i])) i++; };
  const str = () => { const q = src[i++]; let s = ''; while (i < src.length && src[i] !== q) s += src[i] === '\\' ? src[++i] : src[i], i++; i++; return s; };
  const skipValue = () => { // to the next , or } at depth 0
    let d = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === '"' || c === "'" || c === '`') { str(); continue; }
      if ('([{'.includes(c)) d++;
      else if (')]}'.includes(c)) { if (!d) return; d--; }
      else if (c === ',' && !d) return;
      i++;
    }
  };
  const obj = (prefix) => { // src[i] === '{'
    i++;
    for (;;) {
      ws();
      if (i >= src.length || src[i] === '}') { i++; return; }
      if (src.startsWith('...', i)) { skipValue(); skipped++; continue; }
      let key;
      if (src[i] === '"' || src[i] === "'") key = str();
      else { const m = src.slice(i).match(/^[\w$-]+/); if (!m) { skipValue(); skipped++; continue; } key = m[0]; i += key.length; }
      ws();
      if (src[i] !== ':') { skipValue(); skipped++; continue; } // shorthand `{ gray }`
      i++; ws();
      const name = key === 'DEFAULT' ? prefix : `${prefix}-${key}`;
      if (src[i] === '{') obj(name);
      else if (src[i] === '"' || src[i] === "'" || (src[i] === '`' && !src.slice(i, src.indexOf('`', i + 1)).includes('${'))) colors.push([name, str()]);
      else { skipValue(); skipped++; }
    }
  };
  for (const m of src.matchAll(/\bcolors\s*:\s*\{/g)) {
    i = m.index + m[0].length - 1;
    obj('color');
  }
  return { colors, skipped };
}

/** iOS asset catalog colorset Contents.json → { lightColors, darkColors, skipped }. */
function iosColorSet(text, file) {
  const j = JSON.parse(text);
  const name = tokenSlug(basename(dirname(file)).replace(/\.colorset$/i, ''));
  const token = `ios-color-${name}`;
  const lightColors = [];
  const darkColors = [];
  let skipped = 0;

  const parseChannel = (raw, asByte) => {
    if (typeof raw === 'number' && Number.isFinite(raw)) return asByte ? raw / 255 : raw;
    if (typeof raw !== 'string') return null;
    const s = raw.trim();
    if (/^0x[0-9a-f]+$/i.test(s)) return parseInt(s, 16) / 255;
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
    const n = parseFloat(s);
    return asByte ? n / 255 : n;
  };
  const p3ToSrgb = (r, g, b) => {
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const enc = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * (c ** (1 / 2.4)) - 0.055);
    const lr = lin(r), lg = lin(g), lb = lin(b);
    const clamp = (x) => Math.min(1, Math.max(0, x));
    return [
      enc(clamp(1.2249401 * lr - 0.2249402 * lg)),
      enc(clamp(-0.0420570 * lr + 1.0420571 * lg)),
      enc(clamp(-0.0196376 * lr - 0.0786361 * lg + 1.0982736 * lb)),
    ];
  };
  const toHex = (r, g, b, a) => {
    const h = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0');
    return a < 1 ? `#${h(r)}${h(g)}${h(b)}${h(a)}` : `#${h(r)}${h(g)}${h(b)}`;
  };
  const decodeColor = (color) => {
    if (!color || typeof color !== 'object') return null;
    if (color.reference || color.platform) return null;
    const space = String(color['color-space'] || 'srgb').toLowerCase();
    const c = color.components;
    if (!c || typeof c !== 'object') return null;
    if (c.red === undefined || c.green === undefined || c.blue === undefined) return null;
    if (!['srgb', 'extended-srgb', 'display-p3'].includes(space)) return null;
    const rgbRaw = [c.red, c.green, c.blue];
    const asByte = rgbRaw.some((v) => {
      if (typeof v === 'number') return v > 1;
      if (typeof v === 'string') return /^0x/i.test(v.trim()) || (!v.includes('.') && parseFloat(v) > 1);
      return false;
    });
    const r = parseChannel(c.red, asByte);
    const g = parseChannel(c.green, asByte);
    const b = parseChannel(c.blue, asByte);
    if (r === null || g === null || b === null) return null;
    let a = 1;
    if (c.alpha !== undefined) {
      const aByte = typeof c.alpha === 'number'
        ? c.alpha > 1
        : /^0x/i.test(String(c.alpha).trim()) || (!String(c.alpha).includes('.') && parseFloat(c.alpha) > 1);
      const parsedA = parseChannel(c.alpha, aByte);
      if (parsedA === null) return null;
      a = parsedA;
    }
    const [sr, sg, sb] = space === 'display-p3' ? p3ToSrgb(r, g, b) : [r, g, b];
    return toHex(sr, sg, sb, a);
  };

  const entries = Array.isArray(j?.colors) ? j.colors : [];
  for (const entry of entries) {
    const appearances = Array.isArray(entry?.appearances) ? entry.appearances : [];
    const isHighContrast = appearances.some((a) => a?.appearance === 'contrast' && String(a?.value).toLowerCase() === 'high');
    if (isHighContrast) continue;
    const hex = decodeColor(entry?.color);
    if (!hex) { skipped++; continue; }
    const isDark = appearances.some((a) => a?.appearance === 'luminosity' && String(a?.value).toLowerCase() === 'dark');
    if (isDark) darkColors.push([token, hex]);
    else lightColors.push([token, hex]);
  }
  return { lightColors, darkColors, skipped };
}

/** Strip /* ... *\/ and // ... comments while preserving string literals. */
function stripJsComments(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const n = text[i + 1];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      out += c;
      i++;
      while (i < text.length) {
        out += text[i];
        if (text[i] === '\\' && i + 1 < text.length) { out += text[++i]; i++; continue; }
        if (text[i] === q) break;
        i++;
      }
    } else if (c === '/' && n === '*') {
      out += ' ';
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) {
        if (text[i] === '\n') out += '\n';
        i++;
      }
      i++;
    } else if (c === '/' && n === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      if (i < text.length) out += '\n';
    } else {
      out += c;
    }
  }
  return out;
}

/** Match balanced delimiter pair starting at openIdx; returns { body, end } or null. */
function matchBalanced(src, openIdx, open = '(', close = ')') {
  if (src[openIdx] !== open) return null;
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      i++;
      while (i < src.length) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === q) break;
        i++;
      }
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return { body: src.slice(openIdx + 1, i), end: i };
    }
  }
  return null;
}

/** Split text on top-level commas, ignoring nested ()[]{} and quoted strings. */
function splitTopLevelArgs(body) {
  const parts = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      i++;
      while (i < body.length) {
        if (body[i] === '\\') { i += 2; continue; }
        if (body[i] === q) break;
        i++;
      }
      continue;
    }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    else if (c === ',' && depth === 0) {
      const part = body.slice(start, i).trim();
      if (part) parts.push(part);
      start = i + 1;
    }
  }
  const tail = body.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

const FLUTTER_COLORS = {
  white: '#ffffff', white70: '#ffffffb3', white60: '#ffffff99', white54: '#ffffff8a',
  white38: '#ffffff61', white30: '#ffffff4d', white24: '#ffffff3d', white12: '#ffffff1f', white10: '#ffffff1a',
  black: '#000000', black87: '#000000dd', black54: '#0000008a', black45: '#00000073',
  black38: '#00000061', black26: '#00000042', black12: '#0000001f',
  transparent: '#00000000',
  red: '#f44336', pink: '#e91e63', purple: '#9c27b0', deepPurple: '#673ab7',
  indigo: '#3f51b5', blue: '#2196f3', lightBlue: '#03a9f4', cyan: '#00bcd4',
  teal: '#009688', green: '#4caf50', lightGreen: '#8bc34a', lime: '#cddc39',
  yellow: '#ffeb3b', amber: '#ffc107', orange: '#ff9800', deepOrange: '#ff5722',
  brown: '#795548', grey: '#9e9e9e', blueGrey: '#607d8b',
};

const argbHexToCss = (hex8) => {
  const a = hex8.slice(0, 2).toLowerCase();
  const rgb = hex8.slice(2).toLowerCase();
  return a === 'ff' ? `#${rgb}` : `#${rgb}${a}`;
};

function parseFlutterColor(expr) {
  const s = expr.trim().replace(/^const\s+/, '');
  let m = s.match(/^(?:Color|ui\.Color)\(\s*0x([0-9a-fA-F_]+)\s*\)$/);
  if (m) {
    const h = m[1].replace(/_/g, '');
    if (h.length === 8) return argbHexToCss(h);
    if (h.length === 6) return `#${h.toLowerCase()}`;
    return null;
  }
  m = s.match(/^(?:Color|ui\.Color)\.fromARGB\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
  if (m) {
    const h = (n) => Math.min(255, Math.max(0, Number(n))).toString(16).padStart(2, '0');
    return argbHexToCss(`${h(m[1])}${h(m[2])}${h(m[3])}${h(m[4])}`);
  }
  m = s.match(/^(?:Color|ui\.Color)\.fromRGBO\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/);
  if (m) {
    const h = (n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, '0');
    const a = Math.min(1, Math.max(0, parseFloat(m[4])));
    return a >= 1 ? `#${h(+m[1])}${h(+m[2])}${h(+m[3])}` : `#${h(+m[1])}${h(+m[2])}${h(+m[3])}${h(a * 255)}`;
  }
  m = s.match(/^Colors\.([a-zA-Z0-9]+)$/);
  if (m && FLUTTER_COLORS[m[1]]) return FLUTTER_COLORS[m[1]];
  return null;
}

/** Flutter .dart ThemeData / ColorScheme → { lightColors, darkColors, skipped }. Never executes the file. */
function flutterTheme(text) {
  const src = stripJsComments(text);
  const lightColors = [];
  const darkColors = [];
  let skipped = 0;

  const darkSpans = [];
  for (const m of src.matchAll(/\bThemeData\s*\(/g)) {
    const openIdx = m.index + m[0].length - 1;
    const call = matchBalanced(src, openIdx);
    if (!call) continue;
    const before = src.slice(Math.max(0, m.index - 40), m.index);
    const hasDarkArg = splitTopLevelArgs(call.body).some((a) => /^brightness\s*:\s*Brightness\.dark\b/.test(a));
    if (/darkTheme\s*:\s*$/.test(before) || hasDarkArg) darkSpans.push([openIdx, call.end]);
  }
  const inDarkSpan = (idx) => darkSpans.some(([s, e]) => idx >= s && idx <= e);

  for (const m of src.matchAll(/\bColorScheme(?:\.(light|dark|fromSeed))?\s*\(/g)) {
    const kind = m[1] || '';
    if (kind === 'fromSeed') { skipped++; continue; }
    const openIdx = m.index + m[0].length - 1;
    const call = matchBalanced(src, openIdx);
    if (!call) continue;
    const argsList = splitTopLevelArgs(call.body);
    let isDark = kind === 'dark';
    let explicitBrightness = kind === 'dark' || kind === 'light';
    const entries = [];
    for (const arg of argsList) {
      const kv = arg.match(/^([a-zA-Z_]\w*)\s*:\s*([\s\S]+)$/);
      if (!kv) { skipped++; continue; }
      const [, key, val] = kv;
      if (key === 'brightness') {
        explicitBrightness = true;
        if (/\bBrightness\.dark\b/.test(val)) isDark = true;
        else if (/\bBrightness\.light\b/.test(val)) isDark = false;
        continue;
      }
      const hex = parseFlutterColor(val);
      if (!hex) { skipped++; continue; }
      entries.push([`flutter-${tokenSlug(key)}`, hex]);
    }
    if (!explicitBrightness) {
      const before = src.slice(Math.max(0, m.index - 40), m.index);
      isDark = /darkTheme\s*:\s*$/.test(before) || inDarkSpan(m.index);
    }
    (isDark ? darkColors : lightColors).push(...entries);
  }
  return { lightColors, darkColors, skipped };
}

const COMPOSE_COLORS = {
  White: '#ffffff', Black: '#000000', Transparent: '#00000000',
  Red: '#ff0000', Green: '#00ff00', Blue: '#0000ff',
  Yellow: '#ffff00', Cyan: '#00ffff', Magenta: '#ff00ff',
  Gray: '#888888', DarkGray: '#444444', LightGray: '#cccccc',
};

function parseComposeColor(expr, vals, seen = new Set()) {
  const s = expr.trim();
  let m = s.match(/^(?:androidx\.compose\.ui\.graphics\.)?Color\(\s*0x([0-9a-fA-F_]+)\s*\)$/);
  if (m) {
    const h = m[1].replace(/_/g, '');
    if (h.length === 8) return argbHexToCss(h);
    if (h.length === 6) return `#${h.toLowerCase()}`;
    return null;
  }
  m = s.match(/^(?:androidx\.compose\.ui\.graphics\.)?Color\.([A-Z][a-zA-Z]*)$/);
  if (m && COMPOSE_COLORS[m[1]]) return COMPOSE_COLORS[m[1]];
  if (/^[A-Za-z_]\w*$/.test(s) && vals.has(s) && !seen.has(s)) {
    seen.add(s);
    return parseComposeColor(vals.get(s), vals, seen);
  }
  return null;
}

function collectComposeVals(text, vals) {
  const src = stripJsComments(text);
  for (const m of src.matchAll(/\bval\s+([A-Za-z_]\w*)\s*(?::\s*(?:androidx\.compose\.ui\.graphics\.)?Color\s*)?=\s*([^\n;,()]+(?:\([^)]*\))?)/g)) {
    vals.set(m[1], m[2].trim());
  }
}

/** Jetpack Compose .kt lightColorScheme / darkColorScheme → { lightColors, darkColors, skipped }. Never executes the file. */
function composeTheme(text, vals) {
  const src = stripJsComments(text);
  const lightColors = [];
  const darkColors = [];
  let skipped = 0;

  for (const m of src.matchAll(/\bdynamic(?:Light|Dark)ColorScheme\s*\(/g)) skipped++;

  for (const m of src.matchAll(/\b(light|dark)ColorScheme\s*\(/g)) {
    const isDark = m[1] === 'dark';
    const openIdx = m.index + m[0].length - 1;
    const call = matchBalanced(src, openIdx);
    if (!call) continue;
    for (const arg of splitTopLevelArgs(call.body)) {
      const kv = arg.match(/^([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/);
      if (!kv) { skipped++; continue; }
      const [, key, val] = kv;
      const hex = parseComposeColor(val, vals);
      if (!hex) { skipped++; continue; }
      (isDark ? darkColors : lightColors).push([`compose-${tokenSlug(key)}`, hex]);
    }
  }
  return { lightColors, darkColors, skipped };
}

/** MUI / styled-components / Emotion theme object → { lightColors, darkColors, skipped }. Never executes the file. */
function jsThemePalette(text, file) {
  const src = stripJsComments(text);
  const lightColors = [];
  const darkColors = [];
  let skipped = 0;
  const MUI_META = new Set(['mode', 'type', 'contrastThreshold', 'tonalOffset']);

  const readString = (raw) => {
    const s = raw.trim();
    const m = s.match(/^(?:'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`$\\]*(?:\\.[^`$\\]*)*)`)$/);
    if (!m) return null;
    return (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\(.)/g, '$1');
  };

  const walkObj = (body, prefix, out) => {
    for (const part of splitTopLevelArgs(body)) {
      if (part.startsWith('...')) { skipped++; continue; }
      const colonIdx = (() => {
        let depth = 0;
        for (let i = 0; i < part.length; i++) {
          const c = part[i];
          if (c === '"' || c === "'" || c === '`') {
            const q = c;
            i++;
            while (i < part.length) {
              if (part[i] === '\\') { i += 2; continue; }
              if (part[i] === q) break;
              i++;
            }
            continue;
          }
          if ('([{'.includes(c)) depth++;
          else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
          else if (c === ':' && depth === 0) return i;
        }
        return -1;
      })();
      if (colonIdx === -1) { skipped++; continue; }
      const rawKey = part.slice(0, colonIdx).trim();
      const rawVal = part.slice(colonIdx + 1).trim();
      const key = readString(rawKey) ?? rawKey;
      if (!key) { skipped++; continue; }
      if (prefix === 'palette' && MUI_META.has(key)) continue;
      if (rawVal.startsWith('{')) {
        const inner = matchBalanced(rawVal, 0, '{', '}');
        if (inner) walkObj(inner.body, `${prefix}-${tokenSlug(key)}`, out);
        else skipped++;
      } else {
        const s = readString(rawVal);
        if (s !== null && parseColor(s)) out.push([`${prefix}-${tokenSlug(key)}`, s]);
        else skipped++;
      }
    }
  };

  const fileDark = /dark/i.test(basename(file));
  for (const m of src.matchAll(/\bpalette\s*:\s*\{/g)) {
    const openIdx = m.index + m[0].length - 1;
    const call = matchBalanced(src, openIdx, '{', '}');
    if (!call) continue;
    let isDark = fileDark;
    const modeMatch = call.body.match(/\b(?:mode|type)\s*:\s*(['"])(dark|light)\1/i);
    if (modeMatch) isDark = modeMatch[2].toLowerCase() === 'dark';
    else {
      const before = src.slice(Math.max(0, m.index - 80), m.index);
      if (/\bdark\s*:\s*\{\s*$/.test(before) || /\bdark\w*Theme\b[\s\S]{0,40}$/i.test(before)) isDark = true;
    }
    const entries = [];
    walkObj(call.body, 'palette', entries);
    (isDark ? darkColors : lightColors).push(...entries);
  }
  return { lightColors, darkColors, skipped };
}

/** Expand .xcassets / .colorset directories into sorted Contents.json paths. */
function expandTokenFiles(files) {
  const out = [];
  const walkColorsets = (dir) => {
    for (const entry of readdirSync(dir).sort()) {
      const p = join(dir, entry);
      if (statSync(p).isDirectory()) walkColorsets(p);
      else if (/\.colorset$/i.test(basename(dir)) && entry.toLowerCase() === 'contents.json') out.push(p);
    }
  };
  for (const f of files) {
    if (statSync(f).isDirectory() && /\.(xcassets|colorset)$/i.test(f)) walkColorsets(f);
    else out.push(f);
  }
  return out;
}

// ---------- build themes ----------
const SIGIL = new Map(); // SCSS `$` / LESS `@` tokens keep their own sigil in reports
const tok = (n) => `${SIGIL.get(n) || '--'}${n}`;
const light = new Map();
const dark = new Map();
const sources = []; // non-CSS files: what was read, what was skipped
let hasDark = false;
const expandedFiles = expandTokenFiles(tokenFiles);
const composeVals = new Map();
for (const f of expandedFiles) {
  if (/\.kt$/i.test(f)) collectComposeVals(readFileSync(f, 'utf8'), composeVals);
}
for (const f of expandedFiles) {
  const raw = readFileSync(f, 'utf8');
  if (/\.colorset[\\/]Contents\.json$/i.test(f)) {
    const { lightColors, darkColors, skipped } = iosColorSet(raw, f);
    for (const [k, v] of lightColors) light.set(k, v);
    for (const [k, v] of darkColors) dark.set(k, v);
    if (darkColors.length) hasDark = true;
    sources.push(`${f}: ${lightColors.length + darkColors.length} iOS colour(s)${darkColors.length ? ' (incl. dark)' : ''}${skipped ? `, ${skipped} skipped (not a literal colour)` : ''}`);
    continue;
  }
  if (/\.json$/i.test(f)) {
    const { dark: isDark, colors } = themeJson(raw);
    if (colors.length) {
      for (const [k, v] of colors) (isDark ? dark : light).set(k, v);
      if (isDark) hasDark = true;
      sources.push(`${f}: ${colors.length} palette colour(s)${isDark ? ' (dark)' : ''}`);
    } else {
      const { lightColors, darkColors, skipped } = designTokenJson(raw, f);
      for (const [k, v] of lightColors) light.set(k, v);
      for (const [k, v] of darkColors) dark.set(k, v);
      if (darkColors.length) hasDark = true;
      sources.push(`${f}: ${lightColors.length + darkColors.length} design token colour(s)${darkColors.length ? ' (incl. dark)' : ''}${skipped ? `, ${skipped} skipped (not a literal colour)` : ''}`);
    }
    continue;
  }
  if (/\.xml$/i.test(f)) {
    const { dark: isDark, colors } = androidColors(raw, f);
    for (const [k, v] of colors) (isDark ? dark : light).set(k, v);
    if (isDark && colors.length) hasDark = true;
    sources.push(`${f}: ${colors.length} Android colour(s)${isDark ? ' (dark)' : ''}`);
    continue;
  }
  if (/\.dart$/i.test(f)) {
    const { lightColors, darkColors, skipped } = flutterTheme(raw);
    for (const [k, v] of lightColors) light.set(k, v);
    for (const [k, v] of darkColors) dark.set(k, v);
    if (darkColors.length) hasDark = true;
    sources.push(`${f}: ${lightColors.length + darkColors.length} Flutter colour(s)${darkColors.length ? ' (incl. dark)' : ''}${skipped ? `, ${skipped} skipped (not a literal colour)` : ''}`);
    continue;
  }
  if (/\.kt$/i.test(f)) {
    const { lightColors, darkColors, skipped } = composeTheme(raw, composeVals);
    for (const [k, v] of lightColors) light.set(k, v);
    for (const [k, v] of darkColors) dark.set(k, v);
    if (darkColors.length) hasDark = true;
    sources.push(`${f}: ${lightColors.length + darkColors.length} Compose colour(s)${darkColors.length ? ' (incl. dark)' : ''}${skipped ? `, ${skipped} skipped (not a literal colour)` : ''}`);
    continue;
  }
  if (/tailwind\.config\.[cm]?[jt]s$/i.test(f)) {
    const { colors, skipped } = tailwindConfig(raw);
    for (const [k, v] of colors) light.set(k, v);
    const notColour = colors.filter(([, v]) => !parseColor(v) && !/^(transparent|currentcolor|inherit)$/i.test(v)).length;
    sources.push(`${f}: ${colors.length} colour(s) read${notColour ? ` (${notColour} not a colour value, e.g. hsl(var(--x)))` : ''}, ${skipped} skipped (not a literal value)`);
    continue;
  }
  if (/\.[cm]?[jt]s$/i.test(f)) {
    const { lightColors, darkColors, skipped } = jsThemePalette(raw, f);
    if (lightColors.length || darkColors.length || skipped) {
      for (const [k, v] of lightColors) light.set(k, v);
      for (const [k, v] of darkColors) dark.set(k, v);
      if (darkColors.length) hasDark = true;
      sources.push(`${f}: ${lightColors.length + darkColors.length} theme palette colour(s)${darkColors.length ? ' (incl. dark)' : ''}${skipped ? `, ${skipped} skipped (not a literal colour)` : ''}`);
      continue;
    }
  }
  const css = stripComments(raw);
  // SCSS `$name: value;` / LESS `@name: value;` at the top level are tokens too (light theme)
  if (/\.(scss|sass|less)$/i.test(f)) {
    const top = css.replace(/\{[^{}]*\}/g, '');
    for (const m of top.matchAll(/^\s*([$@])([a-zA-Z][\w-]*)\s*:\s*([^;\n]+?)\s*(?:!default)?\s*;/gm)) {
      light.set(m[2], m[3].trim());
      SIGIL.set(m[2], m[1]);
    }
  }
  for (const blk of themedBlocks(css)) {
    if (blk.theme === 'light') for (const [k, v] of blk.props) light.set(k, v);
    if (blk.theme === 'dark') {
      hasDark = true;
      for (const [k, v] of blk.props) dark.set(k, v);
    }
  }
}
const themes = { light, ...(hasDark ? { dark: new Map([...light, ...dark]) } : {}) };

/** Resolve var() chains inside one theme; returns a colour or null. */
function resolve(theme, name, seen = new Set()) {
  if (seen.has(name)) return null;
  seen.add(name);
  const raw = theme.get(name);
  if (!raw) return null;
  const androidRef = raw.match(/^@color\/([\w.-]+)$/);
  if (androidRef) return resolve(theme, `android-color-${androidTokenSlug(androidRef[1])}`, seen);
  const alias = raw.match(/^\{([^{}]+)\}$/);
  if (alias) return resolve(theme, alias[1].split('.').filter((part) => part !== 'DEFAULT').join('-'), seen);
  const ref = raw.match(/^var\(\s*--([\w-]+)\s*(?:,\s*(.+))?\)$/);
  if (ref) return resolve(theme, ref[1], seen) ?? (ref[2] ? parseColor(ref[2]) : null);
  const sassRef = raw.match(/^[$@]([a-zA-Z][\w-]*)$/);
  if (sassRef) return resolve(theme, sassRef[1], seen);
  return parseColor(raw);
}

// ---------- pairs by convention ----------
const names = [...light.keys()];
const has = (n) => light.has(n);
const pairs = new Map(); // "fg|bg" -> reason
const add = (fg, bg, why) => has(fg) && has(bg) && !pairs.has(`${fg}|${bg}`) && pairs.set(`${fg}|${bg}`, why);
for (const n of names) {
  let m = n.match(/^(.*)-(fg|foreground|on)$/);
  if (m) add(n, m[1], 'X-fg on X');
  m = n.match(/^(.*)-ink$/);
  if (m) add(n, `${m[1]}-soft`, 'X-ink on X-soft');
  m = n.match(/^(flutter|compose)-on-(.+)$/);
  if (m) add(n, `${m[1]}-${m[2]}`, 'onX on X');
  m = n.match(/^palette-(.+)-contrast-text$/);
  if (m) add(n, `palette-${m[1]}-main`, 'contrastText on main');
}
const paletteTexts = names.filter((n) => n.startsWith('palette-text-'));
const paletteBgs = names.filter((n) => n.startsWith('palette-background-'));
for (const t of paletteTexts) for (const g of paletteBgs) add(t, g, 'text on background');
const TEXTS = ['ink', 'ink-soft', 'ink-muted', 'text', 'text-muted', 'foreground', 'fg', 'contrast'];
const GROUNDS = ['bg', 'background', 'surface', 'cream', 'card', 'canvas', 'base'];
// prefix = the first word (ds-…) or everything before a known text/ground suffix (wp--preset--color--…, color-…)
const prefixes = new Set(names.map((n) => (n.match(/^([a-z]+-)/) || ['', ''])[1]));
for (const n of names) {
  for (const s of [...TEXTS, ...GROUNDS]) if (n === s || n.endsWith(`-${s}`)) prefixes.add(n.slice(0, n.length - s.length));
}
for (const p of prefixes) {
  const texts = TEXTS.map((s) => p + s).filter(has);
  const grounds = GROUNDS.map((s) => p + s).filter(has);
  for (const t of texts) for (const g of grounds) add(t, g, 'text on surface');
}
for (const [fg, bg] of extraPairs) {
  if (!has(fg) || !has(bg)) console.error(`token-audit: --pair ${fg}:${bg} — token not found`);
  else pairs.set(`${fg}|${bg}`, '--pair');
}

// ---------- checks ----------
const findings = [];
const push = (rule, level, where, message) => findings.push({ rule, level, where, message });

for (const [key, why] of pairs) {
  const [fg, bg] = key.split('|');
  for (const [tname, theme] of Object.entries(themes)) {
    const b = resolve(theme, bg);
    const f = resolve(theme, fg);
    if (!b || !f) continue;
    const base = tname === 'dark' ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
    const bb = b.a < 1 ? over(b, base) : b;
    const r = ratio(f.a < 1 ? over(f, bb) : f, bb);
    if (r < 4.5) {
      push('contrast', r < 3 ? 'error' : 'warn', `${tname}: ${tok(fg)} on ${tok(bg)}`,
        `${r.toFixed(2)}:1 (${why}) — needs 4.5:1 for body text${r >= 3 ? ', 3:1 only for large text' : ''}`);
    }
  }
}

if (hasDark) {
  for (const n of names) {
    if (dark.has(n)) continue;
    const c = resolve(light, n);
    // -fg / -on tokens sit on a coloured fill, not on the page, so they do not vanish in dark mode.
    if (!c || c.a < 1 || /^var\(/.test(light.get(n)) || /-(fg|on|foreground|contrast-text)$|^(.*-)?(white|black)$/.test(n)) continue;
    const L = lum(c);
    if (L > 0.8 || L < 0.02) push('dark-missing', 'warn', tok(n), `${light.get(n)} has no dark-theme value — near-${L > 0.8 ? 'white' : 'black'} colours vanish or glare in dark mode`);
  }
}

if (srcDirs.length) {
  const defined = new Set([...light.keys(), ...dark.keys()]);
  const dynamic = new Set();
  const uses = [];
  const EXT = new Set(['.css', '.scss', '.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte', '.html', '.astro']);
  const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage']);
  const walk = function* (p) {
    if (statSync(p).isFile()) return yield p;
    for (const n of readdirSync(p)) if (!SKIP.has(n) && !n.startsWith('.')) yield* walk(join(p, n));
  };
  for (const d of srcDirs) {
    for (const file of walk(d)) {
      if (!EXT.has(extname(file))) continue;
      const text = stripComments(readFileSync(file, 'utf8'));
      for (const m of text.matchAll(/--([a-zA-Z][\w-]*)\s*:/g)) defined.add(m[1]);
      // set from JS: next/font `variable: "--font-x"`, style={{ '--x': … }}, setProperty('--x', …)
      for (const m of text.matchAll(/["'`]--([a-zA-Z][\w-]*)["'`]/g)) defined.add(m[1]);
      // generated families: `--color-${key}` (chart libraries) ⇒ every --color-* counts as defined
      for (const m of text.matchAll(/--([a-zA-Z][\w-]*-)\$\{/g)) dynamic.add(m[1]);
      for (const m of text.matchAll(/var\(\s*--([a-zA-Z][\w-]*)\s*([,)])/g)) if (m[2] === ')') uses.push({ file, name: m[1], idx: m.index, text });
    }
  }
  const seen = new Set();
  for (const u of uses) {
    if (defined.has(u.name) || [...dynamic].some((p) => u.name.startsWith(p))) continue;
    const line = u.text.slice(0, u.idx).split('\n').length;
    const k = `${u.file}:${u.name}`;
    if (seen.has(k)) continue;
    seen.add(k);
    push('undefined-var', 'error', `${relative(process.cwd(), u.file)}:${line}`, `var(--${u.name}) is defined nowhere and has no fallback — it resolves to nothing`);
  }
}

// ---------- report ----------
if (asJson) {
  console.log(JSON.stringify({ tokens: light.size, darkTokens: dark.size, pairsChecked: pairs.size, sources, findings }, null, 2));
} else {
  for (const s of sources) console.log(`read ${s}`);
  for (const f of findings) console.log(`${f.level === 'error' ? 'ERROR' : 'warn '}  [${f.rule}] ${f.where}\n        ${f.message}`);
  const errors = findings.filter((f) => f.level === 'error').length;
  console.log(`\ntoken-audit: ${light.size} tokens (${dark.size} with a dark value), ${pairs.size} text/background pairs × ${Object.keys(themes).length} theme(s) — ${findings.length} finding(s), ${errors} error(s)`);
}
process.exit(!warnOnly && findings.some((f) => f.level === 'error') ? 1 : 0);
