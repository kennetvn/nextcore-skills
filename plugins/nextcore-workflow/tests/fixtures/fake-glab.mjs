// Stand-in for the GitLab CLI used by tests (NEXTCORE_GLAB=<this file>): `glab api <path> --method M [--input - …]`, JSON body on stdin.
// State lives in $FAKE_GLAB_STATE: { login, id, issues: { "<iid>": { description, state, notes: [{id, body, created_at}], labels, assignees: [id] } }, nextId, calls: [] }
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.env.FAKE_GLAB_STATE;
const s = JSON.parse(readFileSync(file, 'utf8'));
const a = process.argv.slice(2);
const save = () => writeFileSync(file, JSON.stringify(s, null, 1));
const print = (o) => { process.stdout.write(JSON.stringify(o)); save(); process.exit(0); };
const fail = (m) => { process.stderr.write(`fake glab: ${m}`); s.calls.push(`FAIL ${m}`); save(); process.exit(1); };
if (a[0] !== 'api') fail(`unsupported ${a[0]}`);
const path = a[1];
const method = a[a.indexOf('--method') + 1] || 'GET';
const body = a.includes('--input') ? JSON.parse(readFileSync(0, 'utf8') || '{}') : {};
s.calls.push(`${method} ${path} ${JSON.stringify(body)}`);

if (path === 'user') print({ id: s.id, username: s.login });
const url = new URL(path, 'https://x/');
const parts = url.pathname.split('/').filter(Boolean); // projects <enc> issues <iid> [notes [id]]
if (parts[0] !== 'projects' || parts[2] !== 'issues') fail(`unhandled ${method} ${path}`);
if (!parts[1].includes('%2F') && !decodeURIComponent(parts[1]).includes('/')) fail('project path must be URL-encoded group/project');
const it = s.issues[parts[3]] || (s.issues[parts[3]] = { description: '', state: 'opened', notes: [], labels: [], assignees: [] });
const page = Number(url.searchParams.get('page') || 1);
if (parts[4] === 'notes') {
  if (parts[5]) { it.notes = it.notes.filter((n) => String(n.id) !== parts[5]); print({}); }
  if (method === 'GET') print(it.notes.slice((page - 1) * 100, page * 100));
  const n = { id: s.nextId++, body: body.body, created_at: new Date(Date.now() + (s.skew || 0)).toISOString(), author: { username: s.login } };
  it.notes.push(n); print(n);
}
if (method === 'PUT') {
  if (body.add_labels) it.labels = [...new Set([...it.labels, body.add_labels])];
  if (body.remove_labels) it.labels = it.labels.filter((l) => l !== body.remove_labels);
  if (body.assignee_ids) it.assignees = body.assignee_ids;
  if (body.state_event === 'close') it.state = 'closed';
}
print({ iid: Number(parts[3]), description: it.description, state: it.state, assignees: it.assignees.map((id) => ({ id })) });
