/* Local stand-in for the Apps Script web app: runs Code.gs on the mock and serves the page,
   so several browser pages (phones, leaders, projector) share one backend in tests. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const port = Number(process.argv[2] || 8765);
const ctx = { console, TextEncoder, Date, Math, JSON, Object, Array, String, Number, RegExp, Error, crypto: require('crypto').webcrypto, setTimeout };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'gas-mock.js'), 'utf8'), ctx);
ctx.ScriptApp = { getService: () => ({ getUrl: () => 'http://localhost:' + port + '/exec' }) };
ctx.HtmlService = { createTemplateFromFile: () => { const tpl = {}; tpl.evaluate = () => { const o = { tpl }; o.setTitle = () => o; o.addMetaTag = () => o; return o; }; return tpl; } };
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8'), ctx);
// The mock cache runs on its own clock; keep it in step with real time.
setInterval(() => { ctx.__mock.clock.now = Date.now(); }, 200);

const g = ctx;
g.setup();
const P = g.PropertiesService.getScriptProperties();
P.setProperty('DIRECTOR_PIN', '135790'); P.setProperty('PASTOR_PIN', '111222');
P.setProperty('SECRETARY_PIN', '555666'); P.setProperty('TREASURER_PIN', '333444');
g.__mock.sheet('Config').rows.find((r) => r[0] === 'seconds_per_position')[1] = Number(process.env.SECS || 6);
g.__mock.sheet('Config').rows.find((r) => r[0] === 'seconds_for_proposals')[1] = Number(process.env.PSECS || 8);
g.__mock.setRows('Members', [
  ['', 'Ana Torres', '(352) 555-1234', 'Mujer', 'No', '', 'Aprobado'],
  ['', 'Juan Carlos Pérez Rivera', '(352) 555-0123', 'Hombre', 'No', '', 'Aprobado'],
  ['', 'Pedro Muñoz', '(352) 555-0042', 'Hombre', 'No', '', 'Aprobado'],
  ['', 'Rosa Martínez', '(352) 555-9876', 'Mujer', 'No', '', 'Aprobado'],
  ['', 'Daniel Colón', '(352) 555-7777', 'Hombre', 'Sí', '', 'Aprobado'],
  ['', 'Luis Méndez', '(352) 555-5678', 'Hombre', 'No', '', 'Pendiente'],
  ['', 'Noemí Ramos', '(407) 555-2020', 'Mujer', 'No', '12 Oak St, Minneola', 'Pendiente'],
  ['', 'Marta Cruz', '(352) 555-3030', 'Mujer', 'No', '', 'Pendiente']
]);
// Rosa is the current (2026) Vicepresidenta de Damas: an incumbent row, Por confirmar
g.__mock.sheet('Candidates').rows.push(['C0901', 'Damas', 'Vicepresidenta', 'Hna. Rosa Martínez', '', 'Actual 2026', 'Por confirmar', 'Carga 2026']);
g.CacheService.getScriptCache().remove('CANDS');
g.__mock.setRows('Lista de miembros', [   // the church's member list: Marta (pending registration) and two men to nominate
  ['Hna. Marta Cruz', '', 'Mujer', ''], ['Hno. Tomás Vega', '', 'Hombre', 'No'], ['Hno. Luis Soto', '', 'Hombre', 'No']
]);
// one more position everyone votes on, for the husband-and-wife ballots on one phone
g.__mock.sheet('Positions').rows.push(['General', 'Ujieres', 'Ushers', 'Todos', 1]);
g.CacheService.getScriptCache().removeAll(['POSITIONS']);
const D = g.staffSignIn('111222').token;   // only the Pastor adds names
const add = (key, names) => names.forEach((n) => { if (!g.staffAddCandidate(D, key, n).ok) throw new Error('seed failed: ' + n); });
add('caballeros|presidente', ['Hno. Samuel Cruz', 'Hno. Ángel Rivera']);
add('caballeros|vicepresidente', ['Hno. Samuel Cruz']);   // runs for both; once elected President he drops off Vicepresidente
add('damas|presidenta', ['Hna. Lydia Vega', 'Hna. Iris Colón', 'Hna. Gloria Díaz']);
add('general|obreros', ['Hno. Efraín Torres', 'Hna. Noemí Ramos', 'Hno. David Ortiz', 'Hna. Carmen Ortiz', 'Hno. José Santiago']);
add('general|lider de los ninos', ['Hna. Rut Méndez']);   // the only candidate: the Pastor declares her elected
add('general|ujieres', ['Hno. Marcos Pérez', 'Hna. Elsa Ríos']);
g.staffSignOut(D);

const index = fs.readFileSync(path.join(__dirname, '..', 'dist', 'Index.html'), 'utf8');
const shim = `<script>
(function () {
  function runner(ok, bad) {
    return new Proxy({}, { get: function (_, fn) {
      if (fn === 'withSuccessHandler') return function (f) { return runner(f, bad); };
      if (fn === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () {
        var args = Array.prototype.slice.call(arguments);
        fetch('/call', { method: 'POST', body: JSON.stringify({ fn: fn, args: args }) })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (j.error) { bad && bad(new Error(j.error)); } else { ok && ok(j.result); } })
          .catch(function (e) { bad && bad(e); });
      };
    } });
  }
  window.google = { script: { run: runner() } };
})();
</script>`;

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/call') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      let out;
      try {
        const { fn, args } = JSON.parse(body);
        if (typeof g[fn] !== 'function' || /_$/.test(fn)) throw new Error('no such function ' + fn);
        out = { result: JSON.parse(JSON.stringify(g[fn].apply(null, args) ?? null)) };
      } catch (e) { out = { error: String(e && e.message || e) }; }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(out));
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api') {   // what Apps Script doPost does
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const out = g.doPost({ postData: { contents: body } });
      res.writeHead(200, { 'content-type': out.mime });
      res.end(out.getContent());
    });
    return;
  }
  if (url.pathname === '/site/') {   // the GitHub Pages page, pointed at this server's /api
    const site = fs.readFileSync(path.join(__dirname, '..', 'docs', 'index.html'), 'utf8')
      .replace(/api: "https:\/\/script\.google\.com\/[^"]+"/, 'api: "http://localhost:' + port + '/api"');
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(site);
    return;
  }
  if (url.pathname === '/peek') {   // test-only: read the mock state
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ props: g.__mock.props(), sheets: Object.fromEntries(Object.entries(g.__mock.book.sheets).map(([k, v]) => [k, v.rows])) }));
    return;
  }
  if (url.pathname === '/exec') {
    const out = g.doGet({ parameter: Object.fromEntries(url.searchParams) });
    const html = index.replace('<script>var BOOT = <?!= boot ?>;</script>', shim + '<script>var BOOT = ' + out.tpl.boot + ';</script>');
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }
  res.writeHead(404); res.end();
}).listen(port, () => console.log('listening ' + port));
