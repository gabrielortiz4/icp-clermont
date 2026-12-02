/* Practice mode (?practica). build.js wraps this together with the test mock and the real Code.gs
   into docs/practica.js, so the page runs the same server code on an in-memory sheet.
   Nothing goes to Google and the real sheet is never touched. Every name here is made up. */

// The mock clock follows the real clock (countdowns and caches need real time here).
(function () {
  var c = __mock.clock, off = 0;
  Object.defineProperty(c, 'now', { get: function () { return Date.now() + off; }, set: function (v) { off = v - Date.now(); } });
  var p2 = function (n) { return ('0' + n).slice(-2); };
  Utilities.formatDate = function (d) {
    var h = d.getHours();
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + ((h % 12) || 12) + ':' + p2(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM');
  };
})();

var PRACTICE_ = {
  pins: { DIRECTOR_PIN: '111111', PASTOR_PIN: '222222', SECRETARY_PIN: '333333', TREASURER_PIN: '444444' },
  positions: [
    ['Junta', 'Presidente(a)', 'President', 'Todos', 1],
    ['Junta', 'Secretario(a)', 'Secretary', 'Todos', 1],
    ['Junta', 'Sub-secretario(a)', 'Assistant Secretary', 'Todos', 1],
    ['Junta', 'Tesorero(a)', 'Treasurer', 'Todos', 1],
    ['Junta', 'Sub-tesorero(a)', 'Assistant Treasurer', 'Todos', 1],
    ['Junta', 'Vocales', 'Board Members', 'Todos', 2],
    ['Damas', 'Presidenta', 'President', 'Damas', 1],
    ['Caballeros', 'Presidente', 'President', 'Caballeros', 1],
    ['Jóvenes', 'Presidente(a)', 'President', 'Jóvenes', 1],
    ['Juveniles', 'Presidente(a)', 'President', 'Jóvenes', 1],
    ['Ministerios', 'Líder de los Niños', "Children's Leader", 'Todos', 1],
    ['Ministerios', 'Edad de Oro', 'Golden Age', 'Todos', 1],
    ['Ministerios', 'Ministerio de las Cárceles', 'Prison Ministry', 'Todos', 1],
    ['Ministerios', 'Centro de Envejecientes', 'Senior Center', 'Todos', 1],
    ['Ministerios', 'Comité de Actividades', 'Activities Committee', 'Todos', 2],
    ['Ministerios', 'Consejeros de Jóvenes', 'Youth Counselors', 'Todos', 2],
    ['Ministerios', 'Misiones', 'Missions', 'Todos', 1],
    ['Ministerios', 'Ujieres', 'Ushers', 'Todos', 1],
    ['Ministerios', 'Adoración y Alabanza', 'Worship', 'Todos', 2],
    ['Ministerios', 'Evangelismo', 'Evangelism', 'Todos', 1],
    ['Ministerios', 'Culto en los Hogares', 'Home Services', 'Todos', 2],
    ['Ministerios', 'Media', 'Media', 'Todos', 1],
    ['Ministerios', 'Sonido', 'Sound', 'Todos', 1]
  ],
  // [title, name, phone, Hombre/Mujer, joven]
  people: [
    ['Rev.', 'Samuel Ortega', '(352) 555-0101', 'Hombre', 'No'],
    ['Hna.', 'Lucía Morales', '(352) 555-0102', 'Mujer', 'No'],
    ['Hna.', 'Elena Cruz', '(352) 555-0103', 'Mujer', 'No'],
    ['Hno.', 'Daniel Rivera', '(352) 555-0104', 'Hombre', 'No'],
    ['Hna.', 'Marta Santos', '(352) 555-0105', 'Mujer', 'No'],
    ['Hna.', 'Carmen Vega', '(352) 555-0106', 'Mujer', 'No'],
    ['Hno.', 'Roberto Luna', '(352) 555-0107', 'Hombre', 'No'],
    ['Hno.', 'Andrés Molina', '(352) 555-0108', 'Hombre', 'No'],
    ['Hna.', 'Sofía Reyes', '(352) 555-0109', 'Mujer', 'Sí'],
    ['Hno.', 'Mateo Castillo', '(352) 555-0110', 'Hombre', 'Sí'],
    ['Hna.', 'Isabel Torres', '(352) 555-0111', 'Mujer', 'No'],
    ['Hno.', 'Pedro Navarro', '(352) 555-0112', 'Hombre', 'No'],
    ['Hna.', 'Luz Navarro', '(352) 555-0113', 'Mujer', 'No'],
    ['Hno.', 'Jorge Medina', '(352) 555-0114', 'Hombre', 'No'],
    ['Hna.', 'Rosa Delgado', '(352) 555-0115', 'Mujer', 'No'],
    ['Hna.', 'Paula Ibarra', '(352) 555-0116', 'Mujer', 'No'],
    ['Hno.', 'Héctor Silva', '(352) 555-0117', 'Hombre', 'No'],
    ['Hno.', 'Javier Peña', '(352) 555-0118', 'Hombre', 'No'],
    ['Hno.', 'Luis Benítez', '(352) 555-0119', 'Hombre', 'No'],
    ['Hna.', 'Ana Benítez', '(352) 555-0120', 'Mujer', 'No'],
    ['Hno.', 'Raúl Mendoza', '(352) 555-0121', 'Hombre', 'No'],
    ['Hno.', 'Tomás Guerrero', '(352) 555-0122', 'Hombre', 'No'],
    ['Hna.', 'Elsa Guerrero', '(352) 555-0123', 'Mujer', 'No'],
    ['Hna.', 'Gloria Paredes', '(352) 555-0124', 'Mujer', 'No'],
    ['Hna.', 'Nilda Rosario', '(352) 555-0125', 'Mujer', 'No'],
    ['Hno.', 'Kevin Soto', '(352) 555-0126', 'Hombre', 'Sí'],
    ['Hno.', 'Ángel Vargas', '(352) 555-0127', 'Hombre', 'No'],
    ['Hna.', 'Valeria Acosta', '(352) 555-0128', 'Mujer', 'Sí'],
    ['Hno.', 'Diego Fuentes', '(352) 555-0129', 'Hombre', 'Sí'],
    ['Hna.', 'Camila Ruiz', '(352) 555-0130', 'Mujer', 'Sí'],
    ['Hno.', 'Miguel Pérez', '(352) 555-0131', 'Hombre', 'No'],
    ['Hna.', 'Teresa Domínguez', '(352) 555-0132', 'Mujer', 'No'],
    ['Hno.', 'Francisco Aguilar', '(352) 555-0133', 'Hombre', 'No'],
    ['Hna.', 'Beatriz Salinas', '(352) 555-0134', 'Mujer', 'No']
  ],
  // current holders (made up), as the January list would be loaded
  incumbents: [
    ['Junta', 'Presidente(a)', 'Rev. Samuel Ortega'],
    ['Junta', 'Secretario(a)', 'Hna. Lucía Morales'],
    ['Junta', 'Sub-secretario(a)', 'Hna. Elena Cruz'],
    ['Junta', 'Tesorero(a)', 'Hno. Daniel Rivera'],
    ['Junta', 'Sub-tesorero(a)', 'Hna. Marta Santos'],
    ['Junta', 'Vocales', 'Hna. Carmen Vega'],
    ['Junta', 'Vocales', 'Hno. Roberto Luna'],
    ['Damas', 'Presidenta', 'Hna. Carmen Vega'],
    ['Caballeros', 'Presidente', 'Hno. Andrés Molina'],
    ['Jóvenes', 'Presidente(a)', 'Hna. Sofía Reyes'],
    ['Juveniles', 'Presidente(a)', 'Hno. Mateo Castillo'],
    ['Ministerios', 'Líder de los Niños', 'Hna. Isabel Torres'],
    ['Ministerios', 'Edad de Oro', 'Hno. Pedro y Hna. Luz Navarro'],
    ['Ministerios', 'Ministerio de las Cárceles', 'Hno. Jorge Medina'],
    ['Ministerios', 'Centro de Envejecientes', 'Hna. Rosa Delgado'],
    ['Ministerios', 'Comité de Actividades', 'Hna. Paula Ibarra'],
    ['Ministerios', 'Comité de Actividades', 'Hno. Héctor Silva'],
    ['Ministerios', 'Consejeros de Jóvenes', 'Hna. Isabel Torres'],
    ['Ministerios', 'Consejeros de Jóvenes', 'Hno. Javier Peña'],
    ['Ministerios', 'Misiones', 'Hno. Luis y Hna. Ana Benítez'],
    ['Ministerios', 'Ujieres', 'Hno. Raúl Mendoza'],
    ['Ministerios', 'Adoración y Alabanza', 'Hna. Sofía Reyes'],
    ['Ministerios', 'Adoración y Alabanza', 'Hno. Andrés Molina'],
    ['Ministerios', 'Evangelismo', 'Hno. Tomás y Hna. Elsa Guerrero'],
    ['Ministerios', 'Culto en los Hogares', 'Hna. Gloria Paredes'],
    ['Ministerios', 'Culto en los Hogares', 'Hna. Nilda Rosario'],
    ['Ministerios', 'Media', 'Hno. Kevin Soto'],
    ['Ministerios', 'Sonido', 'Hno. Ángel Vargas']
  ]
};
var practiceTok_ = null;

function practiceSeed_() {
  var book = __mock.book;
  Object.keys(book.sheets).forEach(function (n) { delete book.sheets[n]; });
  PropertiesService.getScriptProperties().setProperties({}, true);
  Object.keys(__mock.cache).forEach(function (k) { delete __mock.cache[k]; });
  practiceTok_ = null;
  setup();
  var P = props_();
  Object.keys(PRACTICE_.pins).forEach(function (k) { P.setProperty(k, PRACTICE_.pins[k]); });
  __mock.sheet(TAB.config).rows.forEach(function (r) { if (r[0] === 'one_position_per_person') r[1] = 'Junta'; });
  __mock.setRows(TAB.positions, PRACTICE_.positions.map(function (x) { return x.slice(); }));
  __mock.setRows(TAB.members, PRACTICE_.people.map(function (x) { return ['', x[1], x[2], x[3], x[4], '', 'Aprobado']; }));
  __mock.setRows(TAB.list, PRACTICE_.people.map(function (x) { return [x[0] + ' ' + x[1], x[2], x[3], x[4]]; }));
  __mock.setRows(TAB.candidates, PRACTICE_.incumbents.map(function (x, i) {
    return ['C' + ('0000' + (i + 1)).slice(-4), x[0], x[1], x[2], '', 'Actual 2026', 'Por confirmar', 'Práctica'];
  }));
  P.setProperty('LAST_CANDIDATE_ID', String(PRACTICE_.incumbents.length));
  Object.keys(__mock.cache).forEach(function (k) { delete __mock.cache[k]; });
  return { ok: true };
}

function practiceStaff_() {
  if (practiceTok_ && staff_(practiceTok_)) return practiceTok_;
  practiceTok_ = staffSignIn(PRACTICE_.pins.DIRECTOR_PIN).token;
  return practiceTok_;
}
function practiceMeeting_() { return JSON.parse(props_().getProperty('MEETING') || 'null'); }
function practiceGroup_(x) { return x[4] === 'Sí' ? 'youth' : (x[3] === 'Mujer' ? 'women' : 'men'); }

// The made-up people, with the positions they hold now (to try the "Su puesto actual" card).
function practicePeople_() {
  return PRACTICE_.people.map(function (x) {
    var full = x[0] + ' ' + x[1], mt = plainTokens_(nameTokens_(x[1]));
    var holds = PRACTICE_.incumbents.filter(function (c) { return isPerson_(c[2], mt); }).map(function (c) { return c[1] + ' (' + c[0] + ')'; });
    return { name: x[1], title: full, digits: x[2].replace(/\D/g, '').slice(-4), group: practiceGroup_(x), holds: holds };
  });
}

// "Members" button: open the meeting for him if he has not yet, and hand back the room code.
function practiceRoom_() {
  var m = practiceMeeting_();
  if (m && m.open) return { ok: true, code: m.code, opened: false };
  var r = staffOpenMeeting(practiceStaff_());
  return { ok: !!r.ok, code: r.code, opened: true };
}

// The leaders' phones close a round when its time is up. Here nobody else does, so the page does it.
function practiceTick_() {
  var lv = readLive_(), r = lv && lv.round;
  if (!r || r.status !== 'open' || Date.now() <= r.endsAt + APP.GRACE_MS + 1200) return false;
  var res = staffCloseRound(practiceStaff_());
  return !!(res && res.ok);
}

// "Simulate the church": everyone else votes in the open round, or (between rounds) everyone
// picks nominations on their phone. Only made-up people; the one on this device is skipped.
function practiceSimulate_(skipName) {
  var m = practiceMeeting_();
  if (!m || !m.open) return { ok: false, code: 'notOpen' };
  var lv = readLive_() || {}, r = lv.round, skip = foldText_(skipName || '');
  var others = PRACTICE_.people.filter(function (x) { return foldText_(x[1]) !== skip; });
  var signIn = function (x) { var s = voterSignIn(x[1], x[2].replace(/\D/g, '').slice(-4), practiceGroup_(x), m.code); return s && s.ok ? s.token : null; };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var n = 0;
  if (r && r.status === 'open' && r.kind !== 'nominate') {
    if (Date.now() > r.endsAt) return { ok: false, code: 'roundClosed' };
    // a favorite per round so results look like a real vote (sometimes close, rarely a tie)
    var weights = r.candidates.map(function () { return 1 + Math.random() * 3; });
    others.forEach(function (x) {
      if (!(r.who === 'all' || r.who === practiceGroup_(x))) return;
      var tok = signIn(x);
      if (!tok) return;
      var left = r.candidates.map(function (c, i) { return i; }), picks = [];
      var k = Math.min(r.seats, r.candidates.length);
      while (picks.length < k) {
        var sum = left.reduce(function (a, i) { return a + weights[i]; }, 0), roll = Math.random() * sum, at = 0;
        for (var q = 0; q < left.length; q++) { roll -= weights[left[q]]; if (roll <= 0) { at = q; break; } }
        picks.push(left.splice(at, 1)[0]);
      }
      if (voterVote(tok, r.id, picks).ok) n++;
    });
    return { ok: true, kind: 'votes', n: n };
  }
  if (r && r.status === 'open') return { ok: false, code: 'roundRunning' };
  var favs = {};
  others.forEach(function (x) {
    var tok = signIn(x);
    if (!tok) return;
    var info = voterNominationInfo(tok);
    if (!info.ok || !info.on || !info.positions.length) return;
    var picks = {};
    info.positions.forEach(function (p) {
      if (Math.random() < 0.2) return;   // some people skip a position
      var ok = info.pool.filter(function (y) {
        return nomEligible_(y, p.who) && !(y.e && (y.e.indexOf('*') >= 0 || y.e.indexOf(p.lista) >= 0)) && !(p.no && p.no.indexOf(y.n) >= 0) && foldText_(y.n).indexOf(foldText_(x[1])) < 0;
      }).map(function (y) { return y.n; });
      if (!ok.length) return;
      favs[p.key] = favs[p.key] || shuffle(ok.slice()).slice(0, 3);
      var pool = Math.random() < 0.92 ? favs[p.key].filter(function (f) { return ok.indexOf(f) >= 0; }) : ok;
      if (!pool.length) pool = ok;
      picks[p.key] = pool[Math.floor(Math.random() * pool.length)];
    });
    if (Object.keys(picks).length && voterSaveNominations(tok, picks).ok) n++;
  });
  return { ok: true, kind: 'nominations', n: n };
}

var PRACTICE_BOX_ = {
  pins: PRACTICE_.pins,
  seed: practiceSeed_,
  api: function (fn, args) {
    if (API_FUNCTIONS.indexOf(fn) < 0) return fail_('server');
    try { var out = apiFunction_(fn).apply(null, (args || []).slice(0, 8)); return out == null ? fail_('server') : out; }
    catch (e) { if (typeof console !== 'undefined') console.error('[práctica] ' + fn, e); return fail_('server'); }
  },
  helper: function (name, args) {
    var f = { people: practicePeople_, room: practiceRoom_, tick: practiceTick_, simulate: practiceSimulate_ }[name];
    try { return f ? f.apply(null, args || []) : fail_('server'); }
    catch (e) { if (typeof console !== 'undefined') console.error('[práctica] ' + name, e); return fail_('server'); }
  },
  // Only what matters is shared between tabs: the sheets, the properties and the sign-in sessions.
  // Caches that are rebuilt from those (LIVE, CANDS, ...) stay in each tab, so a tab that is only
  // watching (the church screen) never writes and can never undo what another tab just did.
  snapshot: function () {
    var sheets = {}, keep = {};
    Object.keys(__mock.book.sheets).forEach(function (n) { sheets[n] = __mock.book.sheets[n].rows; });
    Object.keys(__mock.cache).forEach(function (k) { if (/^(T_|U_|PIN_FAILS|REG_COUNT)/.test(k)) keep[k] = __mock.cache[k]; });
    return JSON.stringify({ v: 2, sheets: sheets, props: __mock.props(), cache: keep, tok: practiceTok_ });
  },
  restore: function (json) {
    var st = JSON.parse(json), SS = SpreadsheetApp.getActiveSpreadsheet();
    Object.keys(__mock.book.sheets).forEach(function (n) { if (!st.sheets[n]) delete __mock.book.sheets[n]; });
    Object.keys(st.sheets).forEach(function (n) { (__mock.book.sheets[n] || SS.insertSheet(n)).rows = st.sheets[n]; });
    PropertiesService.getScriptProperties().setProperties(st.props || {}, true);
    Object.keys(__mock.cache).forEach(function (k) { delete __mock.cache[k]; });
    Object.keys(st.cache || {}).forEach(function (k) { __mock.cache[k] = st.cache[k]; });
    practiceTok_ = st.tok || null;
  }
};
