// Stand-in for a Gitea / Forgejo server used by tests: node fake-gitea.mjs → prints "PORT <n>" and serves /api/v1 from memory.
// Requires the header `authorization: token <anything>`. GET /__state returns the whole state (for assertions).
import { createServer } from 'node:http';

const s = { login: 'gitea-dev', labels: [], issues: {}, nextId: 500, nextLabel: 1, calls: [] };
const issue = (n) => s.issues[n] || (s.issues[n] = { body: '', state: 'open', comments: [], labels: [], assignees: [] });
const send = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(o === undefined ? '' : JSON.stringify(o)); };

createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/__state') return send(res, 200, s);
    if (!/^token \S+/.test(req.headers.authorization || '')) return send(res, 401, { message: 'no token' });
    const body = raw ? JSON.parse(raw) : {};
    const p = url.pathname.replace(/^\/api\/v1\//, '').split('/'); // repos o r issues n …
    s.calls.push(`${req.method} ${url.pathname}${url.search}`);
    if (p[0] === 'user') return send(res, 200, { login: s.login, id: 1 });
    const page = Number(url.searchParams.get('page') || 1), limit = Number(url.searchParams.get('limit') || 30);
    if (p[0] !== 'repos' || p[1] !== 'acme' || p[2] !== 'shop') return send(res, 404, { message: 'repo not found' });
    if (p[3] === 'labels') {
      if (req.method === 'GET') return send(res, 200, s.labels.slice((page - 1) * limit, page * limit));
      const l = { id: s.nextLabel++, name: body.name, color: body.color }; s.labels.push(l); return send(res, 201, l);
    }
    if (p[3] === 'issues' && p[4] === 'comments') { // DELETE repos/o/r/issues/comments/<id>
      for (const i of Object.values(s.issues)) i.comments = i.comments.filter((c) => String(c.id) !== p[5]);
      return send(res, 204);
    }
    if (p[3] !== 'issues') return send(res, 404, { message: 'unhandled' });
    const it = issue(p[4]);
    if (!p[5]) {
      if (req.method === 'PATCH') {
        if (body.state) it.state = body.state;
        if (body.body !== undefined) it.body = body.body;
        if (body.assignees) it.assignees = body.assignees;
      }
      return send(res, 200, { number: Number(p[4]), body: it.body, state: it.state, assignees: it.assignees.map((login) => ({ login })) });
    }
    if (p[5] === 'comments') {
      if (req.method === 'GET') return send(res, 200, it.comments.slice((page - 1) * limit, page * limit));
      const c = { id: s.nextId++, body: body.body, created_at: new Date().toISOString(), user: { login: s.login } };
      it.comments.push(c); return send(res, 201, c);
    }
    if (p[5] === 'labels') {
      if (req.method === 'POST') it.labels = [...new Set([...it.labels, ...body.labels])];
      else it.labels = it.labels.filter((id) => String(id) !== p[6]);
      return send(res, 200, []);
    }
    return send(res, 404, { message: 'unhandled' });
  });
}).listen(0, '127.0.0.1', function () { console.log(`PORT ${this.address().port}`); });
