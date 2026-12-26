#!/usr/bin/env node
// filing-check — is a website or app ready to be notified to / registered with the Vietnamese e-commerce authority?
//
//   filing-check init [filing.json]                    write the empty fact file
//   filing-check case filing.json                      which procedure, who confirms it, form, days, deadline, blockers
//   filing-check site <url> [--into filing.json]       read the public pages: which required contents are there or missing
//   filing-check site --dir <folder> [--into ...]      the same on saved .html files (pages drawn by JavaScript)
//   filing-check gate filing.json                      may the dossier go to the person?  exit 0 = ready and approved
//                                                      (or nothing to file and the audit is complete), 3 = ready, not
//                                                      approved for this exact dossier, 1 = not ready
//   [--json] [--today YYYY-MM-DD] [--max 40]
//
// Reads public pages only, sends nothing anywhere, never signs in and never submits. A machine finds words; an agent or a
// person reads them: `site` can mark an item "seen" or "fail", never "pass". Not legal advice.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS, RULES_DATE, classify, gate, requiredItems } from './lib/rules.mjs';
import { crawl, fromDir, inspect, savedOn } from './lib/scan.mjs';

const args = process.argv.slice(2), here = dirname(fileURLToPath(import.meta.url));
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !['--into', '--dir', '--today', '--max'].includes(args[i - 1]));
const die = (m) => { console.error(`filing-check: ${m}`); process.exit(2); };
if (!args.length || args.includes('--help') || args.includes('-h')) {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1);
  console.log(src.slice(0, src.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
// the day in Viet Nam
const today = opt('--today', new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10)), json = args.includes('--json'), [cmd, target] = pos;
if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || Number.isNaN(Date.parse(today))) die(`--today "${today}": write it as YYYY-MM-DD`);
const load = (f) => { if (!f || !existsSync(f)) die(`no such file: ${f || '(name it)'}`); try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { return die(`${f} is not valid JSON: ${e.message}`); } };
const show = (o, print) => (json ? console.log(JSON.stringify(o, null, 2)) : print());

const printCase = (c) => {
  console.log(`Platform type: ${c.type}`);
  for (const b of c.blockers) console.log(`BLOCKED  ${b}`);
  c.steps.forEach((s, i) => console.log(`${i + 1}. ${s.do.toUpperCase()} ${s.name}\n   why       ${s.why}\n   confirmed ${s.authority}, ${s.days} working days from a complete dossier\n   form      ${s.form}   procedure code ${s.code}\n   deadline  ${s.due}\n   law       ${s.law}`));
  if (!c.steps.length) console.log(c.blockers.length ? 'No procedure yet: answer the BLOCKED lines first.' : 'Nothing to file.');
  for (const n of c.notes) console.log(`NOTE     ${n}`);
  if (c.report) console.log(`EVERY YEAR  ${c.report.form}, ${c.report.due} (${c.report.law})`);
  console.log(`(rules as of ${RULES_DATE}: re-check references/law-status.md first)`);
};

if (cmd === 'init') {
  const out = target || 'filing.json';
  if (existsSync(out)) die(`${out} already exists`);
  copyFileSync(join(here, '..', 'templates', 'filing.json'), out);
  console.log(`wrote ${out}. Fill facts and evidence from the code, the database and the certificate, then: filing-check case ${out}`);
} else if (cmd === 'case') {
  const d = load(target), c = classify(d, today), items = requiredItems(d);
  show({ ...c, items: items.map((i) => i.id) }, () => {
    printCase(c);
    if (!items.length) return;
    console.log(`\n${items.length} items to check on the site${c.blockers.length ? ' (the list can change with the BLOCKED lines)' : c.steps.length ? ' before anything is sent' : ' (the law asks for them without a filing)'}:`);
    for (const i of items) console.log(`  ${i.id.padEnd(17)} ${i.law.padEnd(30)} ${i.what}`);
  });
  process.exitCode = c.blockers.length ? 1 : 0;
} else if (cmd === 'site') {
  const dir = opt('--dir'), into = opt('--into'), d = into ? load(into) : null;
  if (!dir && !/^https?:\/\//.test(target || '')) die('site needs a full address (https://...) or --dir <folder>');
  if (dir && !existsSync(dir)) die(`no such folder: ${dir}`);
  const items = d ? requiredItems(d) : ITEMS, r = inspect(dir ? fromDir(dir) : await crawl(target, Number(opt('--max', 40))), items);
  if (!r.pages) die(`no page could be read: ${r.broken.join(', ') || 'no .html file in the folder'}`);
  const no = { sellers: 'othersCanSell', ordering: 'onlineOrdering', livestream: 'livestream' };
  const changed = [], clash = d ? r.signals.filter((s) => no[s.signal] && d.facts?.[no[s.signal]] === false) : [];
  if (d) {
    d.audit ||= {};
    const read = {};
    for (const x of r.rows) {
      const a = d.audit[x.id], [page, was] = (['pass', 'na'].includes(a?.status) && d.scan?.read?.[x.id]) || [x.url], now = r.text[page];
      if (now) read[x.id] = [page, now];
      // read before and different since ⇒ unread again
      if (a?.status === 'pass' && was && now !== was) { d.audit[x.id] = { status: 'seen', evidence: `${page} ${now ? 'changed' : 'could not be opened'} after it was read` }; changed.push(`${x.id}: ${page}${now ? '' : ' (could not be opened)'}`); }
      else if (!['pass', 'na'].includes(a?.status)) d.audit[x.id] = { status: x.status, evidence: x.status === 'seen' ? `${x.url} ${x.quote}` : `missing: ${x.missing.join(', ')}${x.url ? ` (closest page ${x.url})` : ''}` };
    }
    // pages no item points at (contact, about): the two items about every page are open again
    const was = d.scan?.all || {}, moved = d.scan ? [...new Set([...Object.keys(was), ...Object.keys(r.text)])].filter((u) => was[u] !== r.text[u]) : [];
    if (moved.length) for (const id of ['clean-text', 'identity-match']) if (d.audit[id]?.status === 'pass') { d.audit[id] = { status: 'seen', evidence: `${moved.slice(0, 5).join(', ')} changed after they were read` }; changed.push(`${id}: ${moved.slice(0, 5).join(', ')}`); }
    const saved = dir ? savedOn(dir) : today;
    d.scan = { on: saved < today ? saved : today, source: dir || target, pages: r.pages, read, all: r.text };
    writeFileSync(into, `${JSON.stringify(d, null, 2)}\n`);
  }
  const bad = r.rows.filter((x) => x.status === 'fail');
  show({ ...r, clash, changed }, () => {
    console.log(`${r.pages} pages read, html lang "${r.lang || 'none'}"\n`);
    for (const x of r.rows) console.log(`${x.status === 'seen' ? 'seen   ' : 'MISSING'} ${x.id.padEnd(17)} ${x.found}/${x.of} ${x.missing.length ? `no: ${x.missing.join(', ')}` : ''}${x.url ? `\n        ${x.url} (${x.chars} characters outside links) ${x.quote}` : ''}`);
    if (r.signals.length) console.log('\nRead these yourself:');
    for (const s of r.signals) console.log(`  ${s.signal.padEnd(10)} ${s.means}: ${s.url} ${s.quote}`);
    for (const s of clash) console.log(`CLASH    the fact file says ${no[s.signal]} = false, but ${s.url} says ${s.quote}`);
    for (const c of changed) console.log(`CHANGED  ${c} was read as pass before; read it again`);
    for (const b of r.broken) console.log(`BROKEN   ${b}`);
    for (const h of r.http) console.log(`NO HTTPS ${h}`);
    if (r.thin.length) console.log(`\n${r.thin.length} page(s) are drawn by JavaScript and look empty here (${r.thin.slice(0, 3).join(', ')}). Open them in a browser, save the rendered HTML into a folder, run: filing-check site --dir <folder>`);
    console.log(`\nfiling-check: words missing for ${bad.length} content(s), found for ${r.rows.length - bad.length}. Now read those ${r.rows.length - bad.length}: a heading with nothing under it is "seen" too, and that is a FAIL.`);
  });
  process.exitCode = bad.length || clash.length || changed.length || r.broken.length || r.http.length ? 1 : 0;
} else if (cmd === 'gate') {
  const d = load(target), g = gate(d, today);
  show(g, () => {
    printCase(g.case);
    if (g.problems.length) { console.log(`\nNOT READY: ${g.problems.length} open`); for (const p of g.problems) console.log(`  - ${p}`); return; }
    console.log(`\nREADY. Dossier ${g.id}${g.files ? '' : ' (nothing to file: the audit is the result)'}`);
    if (!g.files) return;
    if (g.approvalNote) console.log(`  ${g.approvalNote}`);
    console.log(g.approved ? `  approved by ${d.approval.by} on ${d.approval.on}` : `  not approved: show the person the summary of dossier ${g.id}; only a yes given after that counts`);
  });
  process.exitCode = !g.ready ? 1 : g.approved || !g.files ? 0 : 3;
} else die(`unknown command "${cmd}" (init, case, site, gate)`);
