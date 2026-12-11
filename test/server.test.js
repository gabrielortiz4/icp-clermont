/* Server tests for Code.gs (registration + live rounds), run against the in-memory Apps Script mock. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

function fresh() {
  const ctx = { console: { log() {} }, TextEncoder, Math, JSON, Object, Array, String, Number, RegExp, Error, crypto: require('crypto').webcrypto };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'gas-mock.js'), 'utf8'), ctx);
  const clock = ctx.__mock.clock;
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(clock.now); }
    static now() { return clock.now; }
  }
  ctx.Date = FakeDate;
  ctx.HtmlService = {
    createTemplateFromFile: (f) => {
      const tpl = { file: f };
      tpl.evaluate = () => { const out = { tpl, title: '' }; out.setTitle = (t) => { out.title = t; return out; }; out.addMetaTag = () => out; return out; };
      return tpl;
    }
  };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8'), ctx);
  return ctx;
}

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { console.log('  FAIL ' + name + '\n       ' + (e && e.stack || e)); process.exitCode = 1; }
}
const code = (r) => r && r.code;
const same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);

// [id, name, phone, gender, youth, address, status]
const MEMBERS = [
  ['', 'Juan Carlos Pérez Rivera', '(352) 555-0123', 'Hombre', 'No', '1 Main St', 'Aprobado'],
  ['', 'Juan Pérez López', '352-555-0123', 'Hombre', 'No', '', 'Aprobado'],
  ['', 'Pedro Muñoz', '(352) 555-0042', 'Hombre', 'No', '', 'Aprobado'],
  ['', 'Samuel Cruz', '(352) 555-3333', 'Hombre', 'No', '', 'Aprobado'],
  ['', 'Ana Torres', '(352) 555-1234', 'Mujer', 'No', '', 'Aprobado'],
  ['', 'María de los Ángeles Rodríguez', '3525555555', 'Mujer', '', '', 'Aprobado'],
  ['', 'Daniel Colón', '(352) 555-7777', 'Hombre', 'Sí', '', 'Aprobado'],
  ['', 'Keila Vega', '(352) 555-8888', 'Mujer', 'Sí', '', 'Aprobado'],
  ['', 'Luis Méndez', '(352) 555-5678', 'Hombre', 'No', '', 'Pendiente'],
  ['', 'Old Member', '(352) 555-4444', 'Hombre', 'No', '', 'Inactivo']
];
const ADDR = { street: '9 Elm St', city: 'Clermont', state: 'FL', zip: '34711' };   // the full address is required to register
const PINS = { DIRECTOR_PIN: '135790', PASTOR_PIN: '111222', SECRETARY_PIN: '555666', TREASURER_PIN: '333444' };
const KEY = { cabPres: 'caballeros|presidente', cabTes: 'caballeros|tesorero', cabSec: 'caballeros|secretario', damPres: 'damas|presidenta', jovPres: 'jovenes|presidente', obreros: 'general|obreros', kids: 'general|lider de los ninos' };

function ready() {
  const g = fresh();
  g.setup();
  const P = g.PropertiesService.getScriptProperties();
  Object.entries(PINS).forEach(([k, v]) => P.setProperty(k, v));
  g.__mock.setRows('Members', MEMBERS);
  const tok = (pin) => g.staffSignIn(pin).token;
  return { g, D: tok(PINS.DIRECTOR_PIN), PA: tok(PINS.PASTOR_PIN), SE: tok(PINS.SECRETARY_PIN), TR: tok(PINS.TREASURER_PIN) };
}
const idOf = (g, tok, q) => g.staffFindMember(tok, q).members[0].id;
function meeting(ctx) {
  const code = ctx.g.staffOpenMeeting(ctx.D).code;
  const sign = (name, d, grp) => ctx.g.voterSignIn(name, d, grp, code);
  return { code, sign };
}
function addCands(ctx, key, names) { names.forEach((n) => assert.ok(ctx.g.staffAddCandidate(ctx.PA, key, n).ok, n)); }
function runRound(ctx, key, votes, tieOf) {
  const { g } = ctx;
  const r = g.staffStartRound(ctx.TR, key, tieOf);
  assert.ok(r.ok, JSON.stringify(r));
  votes.forEach(([tok, picks]) => assert.ok(g.voterVote(tok, r.round.id, picks).ok, JSON.stringify(picks)));
  g.__mock.advance(r.round.seconds + 3);   // the timer is over (no grace)
  const c = g.staffCloseRound(ctx.TR);
  assert.ok(c.ok, JSON.stringify(c));
  return c.result;
}

console.log('Setup');
test('setup creates the tabs and your position list', () => {
  const g = fresh();
  assert.match(g.setup(), /DIRECTOR_PIN/);
  ['Config', 'Members', 'Positions', 'Candidates', 'Results', 'Ballots', 'Attendance', 'Log'].forEach((n) => assert.ok(g.__mock.sheet(n), n));
  const pos = g.readPositions_().positions;
  assert.strictEqual(pos.length, 14);
  same(pos.filter((p) => p.lista === 'Caballeros').map((p) => [p.es, p.who]), [['Presidente', 'men'], ['Vicepresidente', 'men'], ['Tesorero', 'men'], ['Secretario', 'men']]);
  same(pos.filter((p) => p.lista === 'Jóvenes').map((p) => p.who), ['youth', 'youth', 'youth', 'youth']);
  same(pos.slice(-2).map((p) => [p.es, p.who, p.seats]), [['Obreros', 'all', 4], ['Líder de los Niños', 'all', 1]]);
  same(g.__mock.sheet('Members').rows.slice(1).map((r) => r[0]), ['M0001', 'M0002', 'M0003', 'M0004']);
  g.setup();
  assert.strictEqual(g.__mock.sheet('Positions').getLastRow(), 15, 'safe to re-run');
});
test('doGet routes vote, registration and both posters', () => {
  const g = fresh(); g.setup();
  const page = (p) => JSON.parse(g.doGet({ parameter: p }).tpl.boot).page;
  same([page({}), page({ page: 'registro' }), page({ page: 'qr' }), page({ page: 'qr', for: 'registro' })], ['vote', 'register', 'qr', 'qrRegister']);
  assert.match(g.doGet({ parameter: { page: 'registro' } }).title, /ICP Clermont · Registro de miembros/);
});

console.log('Registration and updates');
test('registration asks only first name, last name(s) and the last 4 digits (Pastor, Dec 11 2026)', () => {
  const ctx = ready(); const { g, SE } = ctx;
  const res = g.publicRegister({ first: 'Efraín', last: 'Torres', last4: '2020', runFor: [KEY.cabPres] });
  same([res.ok, res.approved], [true, false]);
  const row = g.__mock.sheet('Members').rows.find((x) => x[1] === 'Efraín Torres');
  same(row.slice(1, 7), ['Efraín Torres', '2020', '', '', '', 'Pendiente'], 'no phone, address, Hombre/Mujer or Joven is stored');
  same(g.staffCandidates(SE, KEY.cabPres).candidates.length, 0, 'positions to run for are no longer asked');
  const r = (f) => code(g.publicRegister(Object.assign({ first: 'Nuevo', last: 'Miembro', last4: '9090' }, f)));
  same([r({ first: '' }), r({ last: '' }), r({ last: 'de la' }), r({ last4: '90' }), r({ last4: '90901' })], ['needFirst', 'needLast', 'needLast', 'badDigits', 'badDigits']);
  assert.strictEqual(r({}), undefined);
  assert.strictEqual(r({ first: 'nuevo', last: 'MIEMBRO' }), 'alreadyRegistered');
  assert.ok(g.publicRegister({ first: '=HACK', last: 'Person', last4: '0001' }).ok);
  assert.ok(g.__mock.sheet('Members').rows.some((x) => x[1] === "'=HACK Person"), 'a formula is stored as text');
});
test('a husband and wife register together, with their own 4 digits or the same ones', () => {
  const ctx = ready(); const { g, SE } = ctx;
  const before = g.__mock.sheet('Members').rows.length;
  const bad = g.publicRegister({ first: 'Rosa', last: 'Feliz', last4: '4321', partner: { first: 'Tomás', last: '', last4: '4321' } });
  same([bad.code, bad.partner], ['needLast', true]);
  same(g.__mock.sheet('Members').rows.length, before, 'nothing is saved when either person has a problem');
  same(code(g.publicRegister({ first: 'Rosa', last: 'Feliz', last4: '4321', partner: { first: 'rosa', last: 'FELIZ', last4: '4321' } })), 'samePerson');
  const ok = g.publicRegister({ first: 'Rosa', last: 'Feliz', last4: '4321', partner: { first: 'Tomás', last: 'Feliz', last4: '4321' } });
  same([ok.ok, ok.people.map((x) => x.name)], [true, ['Rosa Feliz', 'Tomás Feliz']]);
  const rows = g.__mock.sheet('Members').rows.slice(-2);
  same(rows.map((x) => [x[1], x[2]]), [['Rosa Feliz', '4321'], ['Tomás Feliz', '4321']], 'one shared phone: same 4 digits');
  assert.match(rows[0][9], /registró junto con Tomás Feliz \(M\d+\)/);
  assert.match(rows[1][9], /registró junto con Rosa Feliz \(M\d+\)/);
  assert.notStrictEqual(rows[0][0], rows[1][0]);
  const again = g.publicRegister({ first: 'Carmen', last: 'Feliz', last4: '7000', partner: { first: 'Tomás', last: 'Feliz', last4: '4321' } });
  same([again.code, again.partner], ['alreadyRegistered', true]);
  same(g.staffFindMember(SE, 'feliz').members.length, 2);
});
test('member updates: names and the 4 digits; a change goes back to Pendiente', () => {
  const { g, SE } = ready();
  assert.strictEqual(code(g.memberLookup('Pedro Munoz', '9999')), 'notFound');
  const L = g.memberLookup('Pedro Munoz', '0042');
  assert.ok(L.ok);
  same([L.member.first, L.member.last, L.member.phoneLast4], ['Pedro', 'Muñoz', '0042']);
  assert.ok(!('address' in L.member), 'address is never shown back');
  const up = g.memberUpdate(L.token, { first: 'Pedro', last: 'Muñoz', last4: '' });
  same([up.ok, up.status], [true, 'approved'], 'nothing changed: still approved');
  same(g.staffFindMember(SE, 'pedro').members[0].phone, '(352) 555-0042', 'blank digits keep the phone on file');
  const up2 = g.memberUpdate(L.token, { first: 'Pedro', last: 'Muñoz Vega', last4: '' });
  same([up2.status, up2.needsApproval], ['pending', true]);
  const up3 = g.memberUpdate(L.token, { first: 'Pedro', last: 'Muñoz Vega', last4: '1111' });
  same(up3.ok, true);
  same(g.staffFindMember(SE, 'pedro').members[0].phone, '1111');
  same(g.memberLookup('Pedro Muñoz Vega', '1111').member.first, 'Pedro');
  const T = g.splitName_('Hna. Lucía Ferrer');
  same([T.first, T.last], ['Hna. Lucía', 'Ferrer'], 'a title stays with the first name');
  g.__mock.advance(21 * 60);
  assert.strictEqual(code(g.memberUpdate(L.token, { first: 'X', last: 'Y' })), 'sessionExpired');
});
test('registration can be closed from Config', () => {
  const { g } = ready();
  const cfg = g.__mock.sheet('Config');
  cfg.rows.find((x) => x[0] === 'registration_open')[1] = 'No';
  assert.strictEqual(code(g.publicRegister({ first: 'Late', last: 'Person', last4: '0002' })), 'registrationClosed');
});

console.log('Codes and permissions');
test('who can do what: the Pastor runs nominations and candidates; the 4 codes start votes and publish', () => {
  const ctx = ready(); const { g, TR, PA, SE, D } = ctx;
  [TR, SE, D].forEach((tk) => assert.strictEqual(code(g.staffAddCandidate(tk, KEY.cabPres, 'Alguien Más')), 'notAllowed', 'only the Pastor adds names'));
  assert.ok(g.staffAddCandidate(PA, KEY.cabPres, 'Hno. Samuel Cruz').ok, 'the Pastor adds names');
  assert.strictEqual(code(g.staffOpenMeeting(TR)), 'notAllowed', 'the Treasurer cannot open the meeting');
  assert.ok(g.staffOpenMeeting(SE).ok, 'the Secretary can open the meeting');
  assert.strictEqual(code(g.staffNewRoomCode(TR)), 'notAllowed');
  assert.ok(g.staffNewRoomCode(D).ok, 'Director, Pastor or Secretary change the room code');
  [D, TR].forEach((tk) => assert.strictEqual(code(g.staffManualResult(tk, KEY.cabPres, ['Hno. Samuel Cruz'])), 'notAllowed', 'a result by hand: Pastor or Secretary only'));
  assert.strictEqual(code(g.staffReset(TR, 'RESET')), 'notAllowed', 'the Treasurer cannot erase the vote');
  assert.ok(g.staffPublishFinal(TR, true).ok, 'any of the 4 publishes the winners');
  assert.ok(g.staffStartRound(TR, KEY.cabPres).ok, 'treasurer starts the timer');
  assert.ok(g.staffSaveMember(TR, { name: 'Nueva Hermana', phone: '1234', gender: 'Mujer', youth: false }).ok, 'treasurer edits records');
  same(g.staffSignIn(PINS.TREASURER_PIN).can, ['members', 'rounds', 'publish']);
  same(g.staffSignIn(PINS.DIRECTOR_PIN).can, ['members', 'rounds', 'publish', 'meeting', 'final']);
  same(g.staffSignIn(PINS.SECRETARY_PIN).can, ['members', 'rounds', 'publish', 'meeting', 'manual', 'final']);
  same(g.staffSignIn(PINS.PASTOR_PIN).can, ['members', 'rounds', 'publish', 'candidates', 'meeting', 'manual', 'final']);
});
test('when the clock reaches zero the vote is closed: no extra seconds, unless a leader adds time first', () => {
  const ctx = ready(); const { g, TR } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  const ana = sign('Ana Torres', '1234', 'women').token;
  const r = g.staffStartRound(TR, KEY.kids).round;
  g.__mock.advance(r.seconds - 1);
  assert.ok(g.voterVote(ana, r.id, [0]).ok, 'one second left: counts');
  assert.ok(g.staffAddTime(TR, 15).ok, 'a leader adds 15 seconds');
  g.__mock.advance(14);
  assert.ok(g.voterVote(ana, r.id, [1]).ok, 'inside the added time');
  g.__mock.advance(2.5);
  assert.strictEqual(code(g.voterVote(ana, r.id, [0])), 'roundClosed', 'half a second after zero: not accepted');
  g.__mock.advance(1);
  same(g.staffCloseRound(TR).result.rows.find((x) => x.mark === 'top').name, 'K Dos', 'her last vote in time counted');
});
test('only candidate: no vote; after the seconded motion only the Pastor declares them elected', () => {
  const ctx = ready(); const { g, TR, PA, SE, D } = ctx;
  addCands(ctx, KEY.kids, ['K Uno']);
  assert.strictEqual(code(g.staffDeclareElected(PA, KEY.kids)), 'notOpen', 'only during the meeting');
  const { sign } = meeting(ctx);
  const ana = sign('Ana Torres', '1234', 'women').token;
  [TR, SE, D].forEach((tk) => assert.strictEqual(code(g.staffDeclareElected(tk, KEY.kids)), 'notAllowed', 'only the Pastor declares'));
  const res = g.staffDeclareElected(PA, KEY.kids);
  assert.ok(res.ok, JSON.stringify(res));
  same([res.result.declared, res.result.rows.map((x) => x.name)], [true, ['K Uno']]);
  const live = g.liveState().live;
  same([live.show.state, live.show.elected, live.round.status, live.round.kind], ['done', ['K Uno'], 'closed', 'declare'], 'phones and the TV show the winner');
  same(g.voterNominationInfo(ana).positions.some((p) => p.key === KEY.kids), false, 'nominations for it are over');
  const sum = g.staffLive(PA).summary.find((p) => p.key === KEY.kids);
  same([sum.state, sum.elected], ['done', ['K Uno']]);
  const rows = g.__mock.sheet('Results').rows.slice(1);
  same(rows.map((x) => [x[3], x[6]]), [['K Uno', 'Electo(a) · único candidato']]);
  assert.match(JSON.stringify(g.__mock.sheet('Log').rows), /Pastor","Declared elected/);
  // two names for one seat: that needs a vote
  addCands(ctx, KEY.cabPres, ['Hno. Uno Dos', 'Hno. Tres Cuatro']);
  assert.strictEqual(code(g.staffDeclareElected(PA, KEY.cabPres)), 'needsVote');
  // a name still waiting for Acepta blocks it, like the vote
  addCands(ctx, KEY.obreros, ['Hno. Cinco Seis']);
  g.__mock.sheet('Candidates').rows.push(['C0990', 'General', 'Obreros', 'Hno. Siete Ocho', '', 'Propuesta · 1', 'Por confirmar', '']);
  g.CacheService.getScriptCache().remove('CANDS');
  assert.strictEqual(code(g.staffDeclareElected(PA, KEY.obreros)), 'pendingProposals');
  // a vote that is running blocks it
  const r = g.staffStartRound(TR, KEY.cabPres).round;
  assert.strictEqual(code(g.staffDeclareElected(PA, KEY.damPres)), 'roundRunning');
  assert.ok(r);
});
test('codes: director required, 6+ digits, all different, pause after 5 wrong', () => {
  const g = fresh(); g.setup();
  const P = g.PropertiesService.getScriptProperties();
  P.setProperty('PASTOR_PIN', '111222');
  assert.strictEqual(code(g.staffSignIn('111222')), 'pinsNotSet');
  P.setProperty('DIRECTOR_PIN', '111222');
  assert.strictEqual(code(g.staffSignIn('111222')), 'pinsSame');
  P.setProperty('DIRECTOR_PIN', '9999');
  assert.match(g.setup(), /Ignored \(shorter than 6 digits\): DIRECTOR_PIN/);
  P.setProperty('DIRECTOR_PIN', '999888');
  for (let i = 0; i < 5; i++) assert.strictEqual(code(g.staffSignIn('000000')), 'badPin');
  assert.strictEqual(code(g.staffSignIn('999888')), 'pinPaused');
  g.__mock.advance(16 * 60);
  assert.strictEqual(g.staffSignIn('999888').role, 'director');
});

console.log('Voting-day sign-in');
test('needs an open meeting, the room code, the right group and an approved record', () => {
  const ctx = ready(); const { g } = ctx;
  assert.strictEqual(code(g.voterSignIn('Ana Torres', '1234', 'women', '0000')), 'notOpen');
  const { code: room, sign } = meeting(ctx);
  assert.match(room, /^\d{4}$/);
  const wrong = String((Number(room) + 1) % 10000).padStart(4, '0');
  assert.strictEqual(code(g.voterSignIn('Ana Torres', '1234', 'women', wrong)), 'badRoomCode');
  assert.strictEqual(code(sign('Ana Torres', '1234', 'men')), 'groupMismatch');
  assert.strictEqual(code(sign('Daniel Colon', '7777', 'men')), 'groupMismatch', 'a young man signs in as Joven');
  assert.ok(sign('Daniel Colon', '7777', 'youth').ok);
  assert.strictEqual(sign('Maria Rodriguez', '5555', 'women').voterName, 'María de los Ángeles Rodríguez');
  assert.strictEqual(code(sign('Juan Perez', '0123', 'men')), 'ambiguous');
  const luis = sign('Luis Mendez', '5678', 'men');
  same([luis.ok, luis.waiting, luis.voterName], [true, true, 'Luis Méndez'], 'registered but Pendiente: waits for a leader at the door');
  assert.strictEqual(code(sign('Old Member', '4444', 'men')), 'notEligible');
  assert.strictEqual(code(sign('Pedro Munoz', '9999', 'men')), 'notFound', 'a registered name with the wrong digits is not a walk-in');
  assert.strictEqual(code(sign('Pedro Munoz', '0042', '')), 'needGroup');
  assert.strictEqual(g.staffLive(ctx.D).present.total, 2);
});
test('voting day: not registered but on the member list goes in at once, partially approved; others wait for a leader', () => {
  const ctx = ready(); const { g, SE, TR } = ctx;
  g.__mock.setRows('Lista de miembros', [['Rosa Ejemplar Prueba', '', '', ''], ['Marta Duplicada', '', '', ''], ['Marta Duplicada', '', '', '']]);
  g.__mock.advance(61);
  const { sign } = meeting(ctx);
  const rosa = sign('Rosa Prueba', '6060', 'women');
  same([rosa.ok, !!rosa.token, rosa.partial], [true, true, true], 'on the list: votes right away');
  const rrow = g.__mock.sheet('Members').rows.find((x) => x[1] === 'Rosa Prueba');
  same([rrow[2], rrow[3], rrow[4], rrow[6]], ['6060', 'Mujer', 'No', 'Aprobado']);
  assert.match(rrow[9], /aprobado parcial/);
  const pres = g.staffPresent(SE).present.find((x) => x.name === 'Rosa Prueba');
  same([pres.w, pres.group], ['list', 'women'], 'leaders see it marked');
  same(g.staffLive(TR).present.partial, 1);
  // not on the list: waits; the phone polls with its ticket
  const z = sign('Zoe Desconocida', '1212', 'youth');
  same([z.ok, z.waiting, !!z.token], [true, true, false]);
  same(g.voterCheckinPoll(z.ticket).waiting, true);
  let door = g.staffLive(TR).checkins;
  same(door.map((c) => [c.name, c.group, c.why]), [['Zoe Desconocida', 'youth', 'nomatch']]);
  assert.strictEqual(code(g.staffCheckin('bad', z.ticket, true)), 'staffExpired');
  assert.ok(g.staffCheckin(TR, z.ticket, true).ok, 'any of the 4 leaders can let her in');
  const zin = g.voterCheckinPoll(z.ticket);
  same([!!zin.token, zin.group], [true, 'youth']);
  same(g.staffPresent(SE).present.find((x) => x.name === 'Zoe Desconocida').w, 'door');
  assert.strictEqual(code(g.voterCheckinPoll(z.ticket)), 'checkinGone', 'a ticket works once');
  // two list rows with the same name: a leader decides; the same 4 digits as someone else is pointed out
  const m2 = sign('Marta Duplicada', '1234', 'women');
  door = g.staffLive(TR).checkins;
  same([door[0].why, door[0].same], ['ambiguous', ['Ana Torres']]);
  assert.ok(g.staffCheckin(TR, m2.ticket, false).ok);
  assert.strictEqual(code(g.voterCheckinPoll(m2.ticket)), 'checkinDenied');
  same(g.staffFindMember(SE, 'marta duplicada').members[0].status, 'inactive');
  // a registered Pendiente member: the leader's yes approves the record too
  const luis = sign('Luis Mendez', '5678', 'men');
  assert.ok(g.staffCheckin(SE, luis.ticket, true).ok);
  assert.ok(g.voterCheckinPoll(luis.ticket).token);
  same(g.staffFindMember(SE, 'luis mendez').members[0].status, 'approved');
  // a second sign-in of the list walk-in finds her record now
  same(sign('Rosa Prueba', '6060', 'women').partial, true, 'still marked partial');
  same(g.staffLive(TR).present.total, 3);
  // closing writes how each person came in
  g.staffCloseMeeting(ctx.D);
  const att = g.__mock.sheet('Attendance').rows;
  same(att[0][4], 'Cómo entró');
  assert.ok(att.some((r) => r[1] === 'Rosa Prueba' && /parcial/.test(r[4])));
  assert.ok(att.some((r) => r[1] === 'Zoe Desconocida' && /puerta/.test(r[4])));
});
test('a husband and wife on one phone: two sign-ins, each with its own vote; their lists stay their own', () => {
  const ctx = ready(); const { g } = ctx;
  assert.ok(g.publicRegister({ first: 'Rosa', last: 'Feliz', last4: '4321', partner: { first: 'Tomás', last: 'Feliz', last4: '4321' } }).ok);
  g.__mock.setRows('Lista de miembros', [['Rosa Feliz', '', '', ''], ['Tomás Feliz', '', '', '']]);
  g.__mock.advance(61);
  const { SE } = ctx;
  assert.ok(g.staffApproveListed(SE).approved >= 2);
  const { sign } = meeting(ctx);
  const rosa = sign('Rosa Feliz', '4321', 'women').token, tomas = sign('Tomas Feliz', '4321', 'men').token;
  assert.ok(rosa && tomas && rosa !== tomas, 'the same 4 digits, two people');
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  addCands(ctx, KEY.damPres, ['D Uno', 'D Dos']);
  const r = g.staffStartRound(ctx.TR, KEY.kids).round;
  assert.ok(g.voterVote(rosa, r.id, [0]).ok); assert.ok(g.voterVote(tomas, r.id, [1]).ok);
  g.__mock.advance(r.seconds + 3);
  same(g.staffCloseRound(ctx.TR).result.rows.map((x) => x.votes), [1, 1], 'two votes from one phone');
  const d = g.staffStartRound(ctx.TR, KEY.damPres).round;
  assert.strictEqual(code(g.voterVote(tomas, d.id, [0])), 'notYourList', 'he does not vote for the Damas');
  assert.ok(g.voterVote(rosa, d.id, [0]).ok);
  const rec = g.staffFindMember(SE, 'tomas feliz').members[0];
  same([rec.gender, rec.youth], ['men', false], 'the group chosen at sign-in is saved on a record that had none');
});
test('5 wrong digit tries lock the member until a code holder unlocks', () => {
  const ctx = ready(); const { g, SE } = ctx;
  const { sign } = meeting(ctx);
  for (let i = 0; i < 5; i++) assert.strictEqual(code(sign('Ana Torres', '000' + i, 'women')), 'notFound');
  assert.strictEqual(code(sign('Ana Torres', '1234', 'women')), 'locked');
  const ov = g.staffOverview(SE);
  same(ov.locked.map((x) => x.name), ['Ana Torres']);
  assert.ok(g.staffUnlock(SE, ov.locked[0].id).ok);
  assert.ok(sign('Ana Torres', '1234', 'women').ok);
});

console.log('Live rounds');
test('only Caballeros vote in a Caballeros position; a second tap replaces the first', () => {
  const ctx = ready(); const { g, TR } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.cabPres, ['Hno. Samuel Cruz', 'Hno. Pedro Muñoz']);
  const man1 = sign('Juan Carlos Perez Rivera', '0123', 'men').token;
  const man2 = sign('Samuel Cruz', '3333', 'men').token;
  const woman = sign('Ana Torres', '1234', 'women').token;
  const youth = sign('Daniel Colon', '7777', 'youth').token;
  const r = g.staffStartRound(TR, KEY.cabPres).round;
  same([r.candidates, r.seats, r.seconds], [['Hno. Samuel Cruz', 'Hno. Pedro Muñoz'], 1, 30], '30-second timer by default');
  assert.strictEqual(g.liveState().live.round.id, r.id);
  assert.ok(!JSON.stringify(g.liveState()).includes(g.staffLive(TR).meeting.code), 'room code never sent to phones');
  assert.strictEqual(code(g.voterVote(woman, r.id, [0])), 'notYourList');
  assert.strictEqual(code(g.voterVote(youth, r.id, [0])), 'notYourList');
  assert.ok(g.voterVote(man1, r.id, [0]).ok);
  assert.ok(g.voterVote(man1, r.id, [1]).ok, 'changed his mind');
  assert.ok(g.voterVote(man2, r.id, [1]).ok);
  assert.strictEqual(code(g.voterVote(man2, r.id, [0, 1])), 'badBallot', 'one seat');
  assert.strictEqual(code(g.voterVote(man2, r.id, [7])), 'badBallot');
  assert.strictEqual(g.staffLive(TR).votesReceived, 2);
  assert.strictEqual(code(g.staffCloseRound(TR)), 'roundRunning');
  g.__mock.advance(30 + 2);   // 30 s timer, no grace
  assert.strictEqual(code(g.voterVote(man2, r.id, [0])), 'roundClosed', 'too late');
  const res = g.staffCloseRound(TR).result;
  same([res.voters, res.rows.map((x) => [x.name, x.votes, x.mark])], [2, [['Hno. Pedro Muñoz', 2, 'top'], ['Hno. Samuel Cruz', 0, '']]]);
  assert.ok(!Object.keys(g.__mock.props()).some((k) => k.startsWith('RV_')), 'scrambled vote keys erased');
  const ballots = g.__mock.sheet('Ballots').rows.slice(1);
  same(ballots.map((x) => x[3]).sort(), ['Hno. Pedro Muñoz', 'Hno. Pedro Muñoz']);
  assert.ok(!/Juan|Samuel Cruz\b(?!.*Hno)/.test(JSON.stringify(ballots.map((x) => x.slice(0, 3)))));
  const results = g.__mock.sheet('Results').rows.slice(1);
  same(results.map((x) => [x[2], x[3], x[4], x[6]]), [['Presidente', 'Hno. Pedro Muñoz', 2, 'Electo(a)'], ['Presidente', 'Hno. Samuel Cruz', 0, '']]);
  assert.strictEqual(g.liveState().live.round.status, 'closed');
});
test('floor nominations and withdrawals change who is on the next round', () => {
  const ctx = ready(); const { g, SE, PA } = ctx;
  meeting(ctx);
  addCands(ctx, KEY.cabPres, ['Efraín Torres', 'Hno. Ángel Rivera']);
  assert.strictEqual(code(g.staffAddCandidate(PA, KEY.cabPres, 'hno angel rivera')), 'alreadyCandidate');
  const list = g.staffCandidates(PA, KEY.cabPres).candidates;
  const efrain = list.find((c) => c.name === 'Efraín Torres');
  assert.ok(g.staffSetCandidate(PA, efrain.id, false).ok, 'incumbent declines to run');
  const r = g.staffStartRound(ctx.TR, KEY.cabPres).round;
  same(r.candidates, ['Hno. Ángel Rivera']);
  assert.match(JSON.stringify(g.__mock.sheet('Log').rows), /Pastor","Withdrew candidate","Efraín Torres/);
});
test('Obreros: everyone votes, up to 4 picks; no candidates means no round', () => {
  const ctx = ready(); const { g, TR } = ctx;
  const { sign } = meeting(ctx);
  assert.strictEqual(code(g.staffStartRound(TR, KEY.obreros)), 'noCandidates');
  addCands(ctx, KEY.obreros, ['A Uno', 'B Dos', 'C Tres', 'D Cuatro', 'E Cinco', 'F Seis']);
  const w = sign('Ana Torres', '1234', 'women').token, y = sign('Keila Vega', '8888', 'youth').token, m = sign('Pedro Munoz', '0042', 'men').token;
  const r = g.staffStartRound(TR, KEY.obreros).round;
  assert.strictEqual(r.seats, 4);
  assert.strictEqual(code(g.voterVote(w, r.id, [0, 1, 2, 3, 4])), 'badBallot');
  assert.ok(g.voterVote(w, r.id, [0, 1, 2, 3]).ok);
  assert.ok(g.voterVote(y, r.id, [0, 1, 4]).ok);
  assert.ok(g.voterVote(m, r.id, [0, 5]).ok);
  g.__mock.advance(40);
  const res = g.staffCloseRound(TR).result;
  same(res.rows.map((x) => [x.name, x.votes, x.mark]), [['A Uno', 3, 'top'], ['B Dos', 2, 'top'], ['C Tres', 1, 'tie'], ['D Cuatro', 1, 'tie'], ['E Cinco', 1, 'tie'], ['F Seis', 1, 'tie']]);
});
test('a tie gets a tie-break round among the tied names only, for the seats left', () => {
  const ctx = ready(); const { g, TR, D } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.obreros, ['A Uno', 'B Dos', 'C Tres', 'D Cuatro', 'E Cinco']);
  const t = ['Ana Torres|1234|women', 'Pedro Munoz|0042|men', 'Samuel Cruz|3333|men', 'Keila Vega|8888|youth'].map((s) => { const [n, d, gr] = s.split('|'); return sign(n, d, gr).token; });
  const first = runRound(ctx, KEY.obreros, [[t[0], [0, 1, 2]], [t[1], [0, 1, 3]], [t[2], [0, 1, 4]], [t[3], [0]]]);
  same(first.rows.filter((x) => x.mark).map((x) => [x.name, x.mark]), [['A Uno', 'top'], ['B Dos', 'top'], ['C Tres', 'tie'], ['D Cuatro', 'tie'], ['E Cinco', 'tie']]);
  let sum = g.staffLive(D).summary.find((p) => p.key === KEY.obreros);
  same([sum.state, sum.elected, sum.tied], ['tie', ['A Uno', 'B Dos'], ['C Tres', 'D Cuatro', 'E Cinco']]);
  let card = g.liveState().live.show;
  same([card.state, card.elected, card.tied], ['tie', ['A Uno', 'B Dos'], ['C Tres', 'D Cuatro', 'E Cinco']]);
  const tb = g.staffStartRound(TR, KEY.obreros, first.id).round;
  same([tb.candidates, tb.seats, tb.carry], [['C Tres', 'D Cuatro', 'E Cinco'], 2, ['A Uno', 'B Dos']]);
  assert.strictEqual(g.liveState().live.show, null, 'winner card clears when the next vote starts');
  [[t[0], [0, 1]], [t[1], [0, 2]], [t[2], [0, 1]]].forEach(([tok, p]) => assert.ok(g.voterVote(tok, tb.id, p).ok));
  g.__mock.advance(40);
  g.staffCloseRound(TR);
  sum = g.staffLive(D).summary.find((p) => p.key === KEY.obreros);
  same([sum.state, sum.elected], ['done', ['A Uno', 'B Dos', 'C Tres', 'D Cuatro']]);
  card = g.liveState().live.show;
  same([card.state, card.elected], ['done', ['A Uno', 'B Dos', 'C Tres', 'D Cuatro']]);
});
test('+15 s and stop-now; starting the next position counts a finished one first', () => {
  const ctx = ready(); const { g, TR } = ctx;
  meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  addCands(ctx, KEY.cabPres, ['P Uno']);
  const r = g.staffStartRound(TR, KEY.kids).round;
  const ext = g.staffAddTime(TR, 15).round;
  assert.strictEqual(ext.endsAt - r.endsAt, 15000);
  assert.strictEqual(code(g.staffStartRound(TR, KEY.cabPres)), 'roundRunning');
  g.staffStopNow(TR);
  g.__mock.advance(7);
  const next = g.staffStartRound(TR, KEY.cabPres);
  assert.ok(next.ok);
  assert.ok(g.staffLive(TR).summary.find((p) => p.key === KEY.kids).rounds === 1, 'kids round was counted');
});
test('tampered or old tokens are refused', () => {
  const ctx = ready(); const { g, PA, TR } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  const tok = sign('Ana Torres', '1234', 'women').token;
  const forged = tok.replace('.women.', '.men.');
  const r = g.staffStartRound(TR, KEY.kids).round;
  assert.strictEqual(code(g.voterVote(forged, r.id, [0])), 'sessionExpired');
  assert.ok(g.voterVote(tok, r.id, [0]).ok);
  g.staffStopNow(TR); g.__mock.advance(7); g.staffCloseRound(TR);
  g.staffCloseMeeting(PA);
  g.staffOpenMeeting(PA);
  const r2 = g.staffStartRound(TR, KEY.kids).round;
  assert.strictEqual(code(g.voterVote(tok, r2.id, [0])), 'sessionExpired', 'token from an earlier meeting');
});
test('GitHub Pages API (doPost): same functions, JSON out, nothing else callable', () => {
  const ctx = ready(); const { g } = ctx;
  const post = (body) => { const o = g.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }); assert.strictEqual(o.mime, 'application/json'); return JSON.parse(o.getContent()); };
  g.API_FUNCTIONS.forEach((fn) => assert.strictEqual(typeof g.apiFunction_(fn), 'function', fn + ' is wired'));
  same(post({ fn: 'getBoot', args: [] }).config.church_name, 'ICP Clermont');
  assert.ok(post({ fn: 'liveState', args: [] }).ok);
  ['setup', 'crearCodigos', 'doGet', 'doPost', 'fail_', 'staffCodes_', 'props_', 'nope', ''].forEach((fn) =>
    same(post({ fn, args: [] }), { ok: false, code: 'server' }));
  same(post('not json'), { ok: false, code: 'server' });
  same(post({ fn: 'staffSignIn', args: ['000000'] }).code, 'badPin');
  const tok = post({ fn: 'staffSignIn', args: [PINS.TREASURER_PIN] }).token;
  assert.ok(tok && post({ fn: 'staffOverview', args: [tok] }).ok, 'a leader can work through the API');
  assert.ok(!post({ fn: 'staffStartRound', args: ['', 'general|kids'] }).ok, 'no token, no countdown');
});
test('proposals: members of the right group type names; leaders confirm each before the vote', () => {
  const ctx = ready(); const { g, TR, PA } = ctx;
  const { sign } = meeting(ctx);
  const pedro = sign('Pedro Munoz', '0042', 'men').token, samuel = sign('Samuel Cruz', '3333', 'men').token;
  const ana = sign('Ana Torres', '1234', 'women').token;
  addCands(ctx, KEY.cabPres, ['Hno. Ya Estaba']);
  const r = g.staffStartNominations(TR, KEY.cabPres).round;
  same([r.kind, r.status, r.seconds], ['nominate', 'open', 30]);
  assert.strictEqual(code(g.voterVote(pedro, r.id, [0])), 'roundClosed', 'no voting during proposals');
  assert.strictEqual(code(g.voterNominate(ana, r.id, 'Hno. Otro')), 'notYourList', 'women cannot propose for Caballeros');
  assert.strictEqual(code(g.voterNominate(pedro, r.id, ' ')), 'needName');
  assert.ok(g.voterNominate(pedro, r.id, 'Hno. Juan Pérez').ok);
  assert.ok(g.voterNominate(samuel, r.id, 'juan perez').ok, 'same name, different spelling');
  assert.ok(g.voterNominate(pedro, r.id, '=Hno. Luis Soto').ok, 'a second send replaces the first (and formulas are made safe)');
  assert.strictEqual(g.staffLive(TR).votesReceived, 2, 'leaders see how many proposals came in');
  assert.strictEqual(code(g.staffStartRound(TR, KEY.cabPres)), 'roundRunning');
  g.__mock.advance(40);
  const res = g.staffCloseRound(TR).result;
  same(res.names.map((x) => [x.name, x.count]).sort(), [["'=Hno. Luis Soto", 1], ['juan perez', 1]]);
  const live = g.liveState().live;
  assert.ok(!/count/.test(JSON.stringify(live)), 'phones never get how many people proposed each name');
  same(live.nominees, ['Hno. Ya Estaba'], 'only confirmed candidates go on phones and the screen; proposed names wait for Acepta');
  let cands = g.staffCandidates(TR, KEY.cabPres).candidates;
  same(cands.filter((c) => c.state === 'proposed').length, 2);
  assert.strictEqual(code(g.staffStartRound(TR, KEY.cabPres)), 'pendingProposals', 'vote waits until every name is answered');
  const juan = cands.find((c) => /juan/.test(c.name)), luis = cands.find((c) => /Luis/.test(c.name));
  assert.ok(g.staffSetCandidate(PA, juan.id, true).ok, 'accepts');
  assert.ok(g.staffSetCandidate(PA, luis.id, false).ok, 'declines');
  same(g.liveState().live.nominees.sort(), ['Hno. Ya Estaba', 'juan perez'], 'an accepted name appears; a declined one never does');
  const vote = g.staffStartRound(TR, KEY.cabPres);
  assert.ok(vote.ok, JSON.stringify(vote));
  same(vote.round.candidates.sort(), ['Hno. Ya Estaba', 'juan perez'].sort());
  // a declined name proposed again comes back as "por confirmar", and nothing is duplicated
  g.staffStopNow(TR); g.__mock.advance(7); g.staffCloseRound(TR);
  const r2 = g.staffStartNominations(TR, KEY.cabPres).round;
  g.voterNominate(samuel, r2.id, 'Hermano Luis Soto');
  g.voterNominate(pedro, r2.id, 'Hno. Ya Estaba');
  g.__mock.advance(40); g.staffCloseRound(TR);
  cands = g.staffCandidates(TR, KEY.cabPres).candidates;
  same(cands.map((c) => [c.name.replace(/^'=/, ''), c.state]).sort(), [['Hno. Luis Soto', 'proposed'], ['Hno. Ya Estaba', 'active'], ['juan perez', 'active']]);
  assert.ok(!Object.keys(g.__mock.props()).some((k) => k.startsWith('NM_')), 'proposal keys erased after closing');
});
test('one person, one position: whoever wins leaves the other positions of that list', () => {
  const ctx = ready(); const { g, TR, PA, SE } = ctx;
  const { sign } = meeting(ctx);
  const pedro = sign('Pedro Munoz', '0042', 'men').token, samuel = sign('Samuel Cruz', '3333', 'men').token;
  const VP = 'caballeros|vicepresidente', TES = 'caballeros|tesorero', SEC = 'caballeros|secretario';
  addCands(ctx, KEY.cabPres, ['Efraín Torres', 'Hno. Luis Soto']);
  addCands(ctx, VP, ['Efraín Torres', 'Hno. Ramón Díaz']);
  addCands(ctx, SEC, ['Efraín Torres', 'Hno. Luis Soto']);
  addCands(ctx, KEY.obreros, ['Efraín Torres', 'Ana Torres']);
  same(g.staffCandidates(TR, VP).candidates.map((c) => c.state), ['active', 'active'], 'before the vote he is on every list');
  const pres = runRound(ctx, KEY.cabPres, [[pedro, [0]], [samuel, [0]]]);
  same(pres.rows[0].name, 'Efraín Torres');
  let vp = g.staffCandidates(TR, VP).candidates;
  const efr = vp.find((c) => /Efra/.test(c.name));
  same([efr.state, efr.takenBy.es], ['taken', 'Presidente'], 'crossed off Vicepresidente');
  same(g.staffCandidates(TR, SEC).candidates.find((c) => /Efra/.test(c.name)).state, 'taken', 'and Secretario');
  same(g.staffCandidates(TR, KEY.cabPres).candidates.find((c) => /Efra/.test(c.name)).state, 'active', 'still shown where he won');
  same(g.staffCandidates(TR, KEY.obreros).candidates.find((c) => /Efra/.test(c.name)).state, 'active', 'other lists are not touched by default');
  assert.strictEqual(code(g.staffSetCandidate(PA, efr.id, true)), 'alreadyElected', 'cannot be put back');
  const add = g.staffAddCandidate(PA, TES, 'Hermano Efrain Torres');
  same([add.code, add.takenBy.es], ['alreadyElected', 'Presidente'], 'cannot be added to another position, any spelling');
  const ov = g.staffOverview(TR).positions.find((p) => p.key === VP);
  same(ov.active, 1, 'overview counts him out');
  // phones cannot propose him either
  const n = g.staffStartNominations(TR, TES).round;
  assert.strictEqual(code(g.voterNominate(pedro, n.id, 'hno efrain torres')), 'alreadyElected');
  assert.ok(g.voterNominate(samuel, n.id, 'Hno. Ramón Díaz').ok);
  g.__mock.advance(40); g.staffCloseRound(TR);
  same(g.liveState().live.nominees, [], 'Ramón is proposed, not confirmed yet');
  // the Vicepresidente ballot leaves him out; when Ramón wins, his pending Tesorero proposal drops off too
  const vr = g.staffStartRound(TR, VP);
  same(vr.round.candidates, ['Hno. Ramón Díaz'], 'ballot leaves the President out');
  g.voterVote(pedro, vr.round.id, [0]); g.__mock.advance(40); g.staffCloseRound(TR);
  same(g.staffCandidates(TR, TES).candidates.map((c) => [c.name, c.state, c.takenBy && c.takenBy.es]), [['Hno. Ramón Díaz', 'taken', 'Vicepresidente']]);
  assert.strictEqual(code(g.staffStartRound(TR, TES)), 'noCandidates', 'no pending names left to answer, nobody left to vote for');
  // a re-vote of President that someone else wins puts Efraín back on the other lists
  runRound(ctx, KEY.cabPres, [[pedro, [1]], [samuel, [1]]]);
  same(g.staffCandidates(TR, SEC).candidates.map((c) => [c.name, c.state]), [['Efraín Torres', 'active'], ['Hno. Luis Soto', 'taken']]);
  // the setting: todas = every position in the church; no = off
  const cfg = g.__mock.sheet('Config').rows.find((r) => r[0] === 'one_position_per_person');
  cfg[1] = 'todas'; g.__mock.advance(61);
  runRound(ctx, KEY.cabPres, [[pedro, [0]], [samuel, [0]]]);
  same(g.staffCandidates(TR, KEY.obreros).candidates.find((c) => /Efra/.test(c.name)).state, 'taken', 'todas reaches Obreros');
  cfg[1] = 'No'; g.__mock.advance(61);
  same(g.staffCandidates(TR, VP).candidates.find((c) => /Efra/.test(c.name)).state, 'active', 'no turns the rule off');
});

test('member list: a registration that matches is approved; anything else waits for a leader', () => {
  const ctx = ready(); const { g, SE } = ctx;
  const reg = (name, phone, gender, youth) => g.publicRegister({ ...ADDR, name, phone, gender, youth: !!youth, runFor: [] });
  same(reg('Rafael Ortiz Luna', '4075550001', 'Hombre').approved, false, 'no list yet: Pendiente as before');
  g.__mock.setRows('Lista de miembros', [
    ['Hno. José Luis Vega', '', '', ''], ['Carmen Díaz', '(407) 555-0202', 'Mujer', ''], ['Juan Pérez', '', '', ''], ['Juan Pérez', '', '', ''], ['Rafael Ortiz', '', '', '']
  ]);
  g.__mock.advance(61);
  same(reg('Jose Luis Vega Santos', '4075550101', 'Hombre').approved, true, 'on the list (accents, title, extra surname): approved');
  same(reg('Carmen Díaz', '4075559999', 'Mujer').approved, false, 'list has her phone and it does not match');
  same(reg('Carmen Diaz', '4075550202', 'Mujer').approved, true, 'phone matches: approved');
  same(reg('Juan Pérez Soto', '4075550303', 'Hombre').approved, false, 'two Juan Pérez on the list: a leader decides');
  same(reg('Pedro Nadie', '4075550404', 'Hombre').approved, false, 'not on the list');
  same(reg('Jose Vega', '4075550505', 'Hombre').approved, false, 'a second registration for the same list name waits');
  const rows = g.__mock.sheet('Members').rows;
  const note = (n) => rows.find((r) => r[1] === n)[9];
  assert.match(note('Jose Luis Vega Santos'), /aprobado: está en la Lista/);
  assert.match(note('Pedro Nadie'), /NO está en la Lista/);
  const pend = g.staffListPending(SE).members;
  same(pend.find((m) => m.name === 'Pedro Nadie').list, 'nomatch');
  same(pend.find((m) => m.name === 'Rafael Ortiz Luna').list, 'match', 'registered before the list arrived: now shows as on the list');
  same(g.staffApproveListed(SE).approved, 1, 'one tap approves him');
  same(g.staffFindMember(SE, 'rafael ortiz').members[0].status, 'approved');
  same(g.staffFindMember(SE, 'pedro nadie').members[0].status, 'pending', 'not on the list stays Pendiente');
});

test('member list: middle initials, a year tag, nicknames and Rvdo. do not get in the way', () => {
  const ctx = ready(); const { g } = ctx;
  const reg = (name, phone, gender) => g.publicRegister({ ...ADDR, name, phone, gender, youth: false, runFor: [] });
  g.__mock.setRows('Lista de miembros', [
    ['Tomás A. Ejemplar', '', '', ''], ['Lidia M. Prueba - Inventada “Lily”', '', '', ''], ['Rvdo. Marcos Ficticio', '', '', ''], ['Nora Simulada 2026', '', '', '']
  ]);
  g.__mock.advance(61);
  same(reg('Tomas Antonio Ejemplar', '4075551001', 'Hombre').approved, true, 'full middle name vs an initial');
  same(reg('Lily Prueba', '4075551002', 'Mujer').approved, true, 'nickname from the list');
  same(reg('Marcos Ficticio', '4075551003', 'Hombre').approved, true, 'Rvdo. is a title');
  same(reg('Nora Simulada Rivera', '4075551004', 'Mujer').approved, true, 'year tag ignored, extra surname ok');
  same(reg('Tomas Ejemplar', '4075551005', 'Hombre').approved, false, 'the same list name a second time waits for a leader');
});

test('during the meeting: new room code, present list, Sacar and Permitir; no self-updates', () => {
  const ctx = ready(); const { g, PA, SE, TR } = ctx;
  const { code: c1, sign } = meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  const ana = sign('Ana Torres', '1234', 'women').token;
  sign('Ana Torres', '1234', 'women');   // same name again, another phone
  const pedro = sign('Pedro Munoz', '0042', 'men').token;
  assert.strictEqual(code(g.memberLookup('Ana Torres', '1234')), 'meetingOpen', 'no "update my details" while voting');
  const pr = g.staffPresent(SE);
  same(pr.present.map((x) => [x.name, x.n]), [['Ana Torres', 2], ['Pedro Muñoz', 1]], 'names, and Ana signed in twice');
  assert.strictEqual(code(g.staffNewRoomCode(TR)), 'notAllowed', 'only Pastor, Secretary or Director change the code');
  const c2 = g.staffNewRoomCode(PA).code;
  assert.ok(c2 && c2 !== c1);
  assert.ok(g.liveState().live.codeAt, 'the church screen is told to refresh');
  assert.ok(!JSON.stringify(g.liveState()).includes(c2), 'the code itself never goes to phones');
  assert.strictEqual(code(g.voterSignIn('Samuel Cruz', '3333', 'men', c1)), 'badRoomCode', 'old code stops working');
  assert.ok(g.voterSignIn('Samuel Cruz', '3333', 'men', c2).ok);
  const anaId = pr.present[0].id;
  assert.ok(g.staffKick(SE, anaId).ok);
  const r = g.staffStartRound(TR, KEY.kids).round;
  assert.strictEqual(code(g.voterVote(ana, r.id, [0])), 'removed', 'her phone cannot vote');
  assert.ok(g.voterVote(pedro, r.id, [0]).ok, 'everyone else can');
  assert.strictEqual(code(g.voterSignIn('Ana Torres', '1234', 'women', c2)), 'removed', 'and she cannot sign in again');
  same(g.staffPresent(SE).kicked.map((x) => x.name), ['Ana Torres']);
  same(g.staffPresent(SE).present.length, 2, 'out of the present count');
  g.__mock.advance(40); g.staffCloseRound(TR);
  assert.ok(g.liveState().live.kicked.includes(anaId), 'starting the next round keeps her out');
  assert.ok(g.staffAllow(SE, anaId).ok);
  assert.ok(g.voterSignIn('Ana Torres', '1234', 'women', c2).ok, 'a leader let her back in');
  g.staffCloseMeeting(PA);
  assert.ok(g.memberLookup('Ana Torres', '1234').ok, 'updates work again after the meeting');
  g.staffOpenMeeting(PA);
  same(g.staffPresent(SE).present.length, 0, 'a new meeting starts with an empty present list');
});

test('result by hand: Director or Pastor only, from the confirmed names; counts as done', () => {
  const ctx = ready(); const { g, PA, TR, D } = ctx;
  meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  assert.strictEqual(code(g.staffManualResult(TR, KEY.kids, ['K Uno'])), 'notAllowed');
  assert.strictEqual(code(g.staffManualResult(ctx.D, KEY.kids, ['K Uno'])), 'notAllowed', 'not the Director either');
  assert.strictEqual(code(g.staffManualResult(PA, KEY.kids, ['Alguien Más'])), 'badBallot', 'only names on the list');
  assert.strictEqual(code(g.staffManualResult(PA, KEY.kids, ['K Uno', 'K Dos'])), 'badBallot', 'one seat');
  const res = g.staffManualResult(PA, KEY.kids, ['K Dos']).result;
  same([res.manual, res.by], [true, 'Pastor']);
  const p = g.staffLive(D).summary.find((x) => x.key === KEY.kids);
  same([p.state, p.elected], ['done', ['K Dos']]);
  assert.match(JSON.stringify(g.__mock.sheet('Results').rows), /a mano/);
  assert.match(JSON.stringify(g.__mock.sheet('Log').rows), /Recorded a result by hand/);
});

test('phone nominations: one name per position from the member list, leaders close and ask, then vote', () => {
  const ctx = ready(); const { g, PA, TR, SE } = ctx;
  g.__mock.setRows('Lista de miembros', [
    ['Hno. Tomás Vega', '', 'Hombre', 'No'], ['Hno. Luis Soto', '', 'Hombre', 'No'], ['Hna. Iris Colón', '', 'Mujer', 'No'], ['Kevin Joven', '', 'Hombre', 'Sí'], ['Sin Datos Persona', '', '', '']
  ]);
  g.__mock.advance(130);
  const { sign } = meeting(ctx);
  const VP = 'caballeros|vicepresidente';
  const pedro = sign('Pedro Munoz', '0042', 'men').token, samuel = sign('Samuel Cruz', '3333', 'men').token, ana = sign('Ana Torres', '1234', 'women').token;
  const info = g.voterNominationInfo(pedro);
  same(info.on, true);
  const lists = [...new Set(info.positions.map((p) => p.lista))].sort();
  same(lists, ['Caballeros', 'General'], 'a Caballero nominates for Caballeros and General positions only');
  const names = info.pool.map((x) => x.n);
  assert.ok(names.includes('Hno. Tomás Vega') && names.includes('Ana Torres'), 'member list plus approved members');
  assert.ok(!JSON.stringify(info).includes('555'), 'no phone numbers go to phones');
  // saving: only list names, only positions they vote on, eligible people only
  const res = g.voterSaveNominations(pedro, { [VP]: 'Hno. Tomás Vega', [KEY.cabPres]: 'Hna. Iris Colón', [KEY.damPres]: 'Hna. Iris Colón', [KEY.kids]: 'Inventado Nombre' });
  same(res.saved, { [VP]: 'Hno. Tomás Vega' }, 'a woman for Caballeros, a Damas position, or a made-up name are dropped');
  assert.ok(g.voterSaveNominations(samuel, { [VP]: 'Hno. Tomás Vega', [KEY.kids]: 'Sin Datos Persona' }).ok);
  assert.ok(g.voterSaveNominations(ana, { [KEY.kids]: 'Kevin Joven' }).ok, 'General: anyone');
  const again = g.voterSaveNominations(pedro, { [VP]: 'Hno. Luis Soto' });
  same([again.saved, again.mine[VP]], [{}, 'Hno. Tomás Vega'], 'once sent, a nomination cannot be changed');
  same(g.voterSaveNominations(ana, { [KEY.kids]: '' }).saved, {}, 'Nadie cannot take a sent nomination back');
  same(g.voterNominationInfo(pedro).mine[VP], 'Hno. Tomás Vega', 'the phone sees what was sent');
  // leaders see counts; the vote waits until nominations close
  const live = g.staffLive(TR);
  same(live.nominations[VP].people, 2);
  same(live.nominations[VP].top.map((x) => [x.name, x.count]), [['Hno. Tomás Vega', 2]]);
  assert.ok(!JSON.stringify(g.liveState()).includes('Luis Soto'), 'phones never see who was nominated or how many times');
  assert.strictEqual(code(g.staffCloseNominations('bad-token', VP)), 'staffExpired', 'only code holders');
  assert.strictEqual(code(g.staffCloseNominations(TR, VP)), 'notAllowed', 'only the Pastor closes nominations');
  const closed = g.staffCloseNominations(PA, VP);
  same(closed.names.map((x) => x.name), ['Hno. Tomás Vega']);
  const vp = g.staffCandidates(TR, VP).candidates;
  same(vp.map((c) => [c.name, c.state, c.source]), [['Hno. Tomás Vega', 'proposed', 'Propuesta · 2']]);
  const lv = g.liveState().live;
  same([lv.round.kind, lv.round.status, lv.nominees], ['nominate', 'closed', []], 'screens wait for Acepta');
  assert.ok(lv.nomClosed.includes(VP));
  same(g.voterSaveNominations(samuel, { [VP]: 'Hno. Luis Soto' }).saved, {}, 'too late for this position');
  assert.ok(!g.voterNominationInfo(samuel).positions.some((p) => p.key === VP), 'and it leaves the phone list');
  assert.strictEqual(code(g.staffCloseNominations(PA, VP)), 'nominationsClosed');
  assert.strictEqual(code(g.staffStartRound(TR, VP)), 'pendingProposals', 'then Acepta / No acepta');
  vp.forEach((c) => g.staffSetCandidate(PA, c.id, c.name === 'Hno. Tomás Vega'));
  same(g.liveState().live.nominees, ['Hno. Tomás Vega']);
  const r = g.staffStartRound(TR, VP).round;
  same(r.candidates, ['Hno. Tomás Vega']);
  assert.ok(g.voterVote(pedro, r.id, [0]).ok);
  // starting a vote also ends nominations for that position, even with none closed by hand
  addCands(ctx, KEY.kids, ['K Uno']);
  g.__mock.advance(40); g.staffCloseRound(TR);
  same(g.staffLive(TR).nominations[KEY.kids].people, 2, 'General had nominations');
  const rk = g.staffStartRound(TR, KEY.kids);
  assert.ok(rk.ok, 'the vote does not wait for phone nominations');
  same(rk.round.candidates, ['K Uno'], 'nominations nobody reviewed are not used');
  g.__mock.advance(40); g.staffCloseRound(TR);
  assert.strictEqual(code(g.staffCloseNominations(PA, KEY.kids)), 'nominationsClosed', 'starting the vote ended them');
  // the minimum: names with fewer nominations are not asked
  const cfg = g.__mock.sheet('Config').rows.find((x) => x[0] === 'min_nominations');
  cfg[1] = '2';
  assert.ok(g.voterSaveNominations(pedro, { [KEY.cabTes]: 'Hno. Luis Soto' }).ok);
  assert.ok(g.voterSaveNominations(samuel, { [KEY.cabTes]: 'Hno. Luis Soto' }).ok);
  same(g.voterSaveNominations(pedro, { [KEY.cabSec]: 'Hno. Tomás Vega' }).saved, {}, 'Tomás won Vicepresidente: he cannot be nominated again in Caballeros');
  assert.ok(g.voterSaveNominations(pedro, { [KEY.cabSec]: 'Sin Datos Persona' }).ok);
  same(g.staffCloseNominations(PA, KEY.cabTes).names.map((x) => x.name), ['Hno. Luis Soto'], 'two nominations: asked');
  same(g.staffCloseNominations(PA, KEY.cabSec).below, ['Sin Datos Persona'], 'one nomination: below the minimum of 2');
  // a winner leaves the pickers for the rest of that list
  const sec = g.voterNominationInfo(pedro).pool.find((x) => x.n === 'Hno. Tomás Vega');
  same(sec.e, ['Caballeros'], 'marked as already elected in Caballeros');
  // turned off: no nominations, the vote does not wait
  g.__mock.sheet('Config').rows.find((x) => x[0] === 'nominations_on_phone')[1] = 'No';
  same(g.voterNominationInfo(pedro).on, false);
});

test('incumbents: Por confirmar until a code holder taps Sigue or No sigue; only they can ask from their phone', () => {
  const ctx = ready(); const { g, PA, TR } = ctx;
  g.__mock.setRows('Candidates', [
    ['C0901', 'Damas', 'Vicepresidenta', 'Hna. Ana Torres', '', 'Actual 2026', 'Por confirmar', 'Carga 2026'],
    ['C0902', 'General', 'Líder de los Niños', 'Hno. Pedro Muñoz', '', 'Actual 2026', 'Por confirmar', 'Carga 2026'],
    ['C0903', 'General', 'Obreros', 'Hno. Samuel y Hna. Iris Cruz', '', 'Actual 2026', 'Por confirmar', 'Carga 2026']
  ]);
  g.__mock.advance(61);
  const { sign } = meeting(ctx);
  const DVP = 'damas|vicepresidenta';
  const ana = sign('Ana Torres', '1234', 'women').token, pedro = sign('Pedro Munoz', '0042', 'men').token, samuel = sign('Samuel Cruz', '3333', 'men').token;
  same(g.voterNominationInfo(ana).incumbent.map((x) => [x.es, x.state, x.answer]), [['Vicepresidenta', 'proposed', '']], 'Ana sees her current position');
  same(g.voterNominationInfo(samuel).incumbent.map((x) => x.name), ['Hno. Samuel y Hna. Iris Cruz'], 'a couple row matches either spouse');
  same(JSON.parse(JSON.stringify(g.incumbentPeople_('Hno. José y Hna. Zulma Flores').slice(0, 2))), [['jose', 'flores'], ['zulma', 'flores']], 'a couple row is two people sharing the surname');
  assert.ok(g.isPerson_('Hno. José y Hna. Zulma Flores', ['zulma', 'flores', 'rivera']), 'a spouse with a second surname still matches');
  assert.ok(!g.isPerson_('Hno. José y Hna. Zulma Flores', ['jose', 'rivera']), 'a different José does not');
  assert.ok(g.isPerson_('Rev. Juan Ejemplo', ['juan', 'ejemplo']), 'Rev. is a title');
  assert.strictEqual(code(g.voterIncumbentAnswer(samuel, 'C0901', 'leave')), 'notIncumbent', 'only the person in that position can ask');
  assert.ok(g.voterIncumbentAnswer(ana, 'C0901', 'leave').ok);
  const c1 = g.staffCandidates(TR, DVP).candidates.find((c) => c.id === 'C0901');
  same([c1.incumbent, c1.state, c1.request], [true, 'proposed', 'leave'], 'leaders see her request; it is not final yet');
  const dvp = g.voterNominationInfo(ana).positions.find((p) => p.key === DVP);
  assert.ok(dvp.no.includes('Ana Torres'), 'she is not offered in phone nominations for that position');
  same(g.voterSaveNominations(ana, { [DVP]: 'Ana Torres' }).saved, {});
  assert.strictEqual(code(g.staffStartRound(TR, DVP)), 'pendingProposals', 'the vote waits for Sigue / No sigue');
  assert.ok(g.staffSetCandidate(PA, 'C0901', false).ok, 'No sigue');
  same(g.staffCandidates(TR, DVP).candidates[0].state, 'withdrawn');
  assert.strictEqual(code(g.voterIncumbentAnswer(ana, 'C0901', 'stay')), 'alreadyConfirmed', 'after a leader confirms, the phone cannot change it');
  same(g.voterNominationInfo(ana).incumbent[0].state, 'withdrawn', 'her phone shows it confirmed');
  assert.ok(g.voterIncumbentAnswer(pedro, 'C0902', 'stay').ok);
  assert.strictEqual(code(g.staffSetCandidate(TR, 'C0902', true)), 'notAllowed', 'only the Pastor answers Sigue');
  assert.ok(g.staffSetCandidate(PA, 'C0902', true).ok, 'Sigue');
  same(g.staffCandidates(TR, KEY.kids).candidates.map((c) => [c.name, c.state, c.request]), [['Hno. Pedro Muñoz', 'active', 'stay']]);
  assert.ok(g.staffStartRound(TR, KEY.kids).ok, 'answered: the vote can start');
});

test('one person, one position can be limited to named lists (e.g. Junta)', () => {
  const ctx = ready(); const { g, TR } = ctx;
  const { sign } = meeting(ctx);
  const pedro = sign('Pedro Munoz', '0042', 'men').token, samuel = sign('Samuel Cruz', '3333', 'men').token;
  const VP = 'caballeros|vicepresidente';
  addCands(ctx, KEY.cabPres, ['Hno. Luis Soto']);
  addCands(ctx, VP, ['Hno. Luis Soto', 'Hno. Otro Nombre']);
  addCands(ctx, KEY.kids, ['Hno. Luis Soto', 'Hno. Tercer Nombre']);
  const cfg = g.__mock.sheet('Config').rows.find((r) => r[0] === 'one_position_per_person');
  cfg[1] = 'General'; g.__mock.advance(61);
  runRound(ctx, KEY.cabPres, [[pedro, [0]], [samuel, [0]]]);
  same(g.staffCandidates(TR, VP).candidates.find((c) => /Luis/.test(c.name)).state, 'active', 'the rule covers only General: he may still run for another Caballeros position');
  cfg[1] = 'Caballeros, Damas'; g.__mock.advance(61);
  same(g.staffCandidates(TR, VP).candidates.find((c) => /Luis/.test(c.name)).state, 'taken', 'Caballeros listed: crossed off');
  same(g.staffCandidates(TR, KEY.kids).candidates.find((c) => /Luis/.test(c.name)).state, 'active', 'another list is never touched');
});

test('only the four code holders can start the countdown', () => {
  const ctx = ready(); const { g } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  const voter = sign('Ana Torres', '1234', 'women').token;
  ['', 'nope', voter, '000000'].forEach((tok) => assert.ok(!g.staffStartRound(tok, KEY.kids).ok, 'refused for ' + (tok ? 'a non-leader token' : 'no token')));
  assert.strictEqual(g.liveState().live.round, null, 'nothing started');
  assert.ok(g.staffStartRound(ctx.TR, KEY.kids).ok, 'a code holder can start it');
});
test('closing the meeting writes attendance; final results can be published', () => {
  const ctx = ready(); const { g, D, PA } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.damPres, ['Hna. Lydia Vega', 'Hna. Iris Colón']);
  const a = sign('Ana Torres', '1234', 'women').token, m = sign('Maria Rodriguez', '5555', 'women').token;
  runRound(ctx, KEY.damPres, [[a, [1]], [m, [1]]]);
  const shown = g.liveState().live.show;   // appears on its own when the round closes
  same([shown.state, shown.elected, shown.tied], ['done', ['Hna. Iris Colón'], []]);
  assert.ok(!/"(votes|voters|rows|pct|majority)"/.test(JSON.stringify(g.liveState())), 'phones never receive vote counts');
  assert.ok(g.staffShowResult(ctx.TR, false).ok);
  assert.strictEqual(g.liveState().live.show, null, 'leaders can hide the winner');
  assert.ok(g.staffShowResult(ctx.TR, true).ok);
  same(g.liveState().live.show.elected, ['Hna. Iris Colón']);
  assert.ok(!/"(votes|voters|rows|pct|majority)"/.test(JSON.stringify(g.liveState())), 'still no counts after showing again');
  assert.ok(g.staffCloseMeeting(PA).ok);
  same(g.__mock.sheet('Attendance').rows.slice(1).map((r) => [r[1], r[2]]).sort(), [['Ana Torres', 'Dama'], ['María de los Ángeles Rodríguez', 'Dama']]);
  assert.strictEqual(g.getPublicState().summary, undefined);
  g.staffPublishFinal(D, true);
  const s = g.getPublicState().summary.find((p) => p.key === KEY.damPres);
  same([s.state, s.elected], ['done', ['Hna. Iris Colón']]);
  assert.ok(!/"(votes|voters|rows|pct|majority|last)"/.test(JSON.stringify(g.getPublicState())), 'published results carry no vote counts');
  assert.ok(g.staffLive(D).summary.find((p) => p.key === KEY.damPres).last.rows[0].votes === 2, 'code holders still see the counts');
});
test('reset erases rounds and votes, keeps members and candidates', () => {
  const ctx = ready(); const { g, D, SE } = ctx;
  const { sign } = meeting(ctx);
  addCands(ctx, KEY.kids, ['K Uno', 'K Dos']);
  runRound(ctx, KEY.kids, [[sign('Ana Torres', '1234', 'women').token, [0]]]);
  assert.strictEqual(code(g.staffReset(D, 'si')), 'confirmWord');
  assert.ok(g.staffReset(D, 'BORRAR').ok);
  const keys = Object.keys(g.__mock.props());
  assert.ok(!keys.some((k) => /^(RV_|ROUND|AT_|MEETING|LIVE)/.test(k)));
  assert.ok(keys.includes('DIRECTOR_PIN'));
  assert.strictEqual(g.staffCandidates(SE, KEY.kids).candidates.length, 2);
  assert.strictEqual(g.__mock.sheet('Members').getLastRow(), MEMBERS.length + 1);
  assert.strictEqual(g.__mock.sheet('Results').getLastRow(), 1);
});

console.log('Scale');
test('300 members sign in and vote in one round; every vote counted once', () => {
  const g = fresh(); g.setup();
  g.PropertiesService.getScriptProperties().setProperty('DIRECTOR_PIN', '135790');
  g.PropertiesService.getScriptProperties().setProperty('PASTOR_PIN', '111222');
  const first = ['Ana', 'Luis', 'José', 'María', 'Carmen', 'Pedro', 'Rosa', 'Juan', 'Elena', 'Jorge'];
  const last = ['Pérez', 'Rivera', 'Ortiz', 'Torres', 'Díaz', 'Cruz', 'Ramos', 'Vega', 'Colón', 'Santiago'];
  const rows = [];
  for (let i = 0; i < 300; i++) rows.push(['', first[i % 10] + ' ' + last[Math.floor(i / 10) % 10] + ' ' + last[Math.floor(i / 100)] + i, '(352) 55' + String(10000 + i), i % 2 ? 'Hombre' : 'Mujer', i % 5 === 0 ? 'Sí' : 'No', '', 'Aprobado']);
  g.__mock.setRows('Members', rows);
  const D = g.staffSignIn('135790').token;
  const room = g.staffOpenMeeting(D).code;
  const PA = g.staffSignIn('111222').token;
  ['A Uno', 'B Dos', 'C Tres'].forEach((n) => assert.ok(g.staffAddCandidate(PA, KEY.kids, n).ok));
  const toks = rows.map((r, i) => g.voterSignIn(r[1], r[2].slice(-4), i % 5 === 0 ? 'youth' : (i % 2 ? 'men' : 'women'), room).token);
  assert.strictEqual(toks.filter(Boolean).length, 300);
  const r = g.staffStartRound(D, KEY.kids).round;
  const t0 = Date.now();
  toks.forEach((t, i) => assert.ok(g.voterVote(t, r.id, [i % 3]).ok));
  toks.slice(0, 50).forEach((t) => g.voterVote(t, r.id, [2]));   // 50 people change their vote
  const ms = Date.now() - t0;
  g.__mock.advance(40);
  const res = g.staffCloseRound(D).result;
  assert.strictEqual(res.voters, 300);
  assert.strictEqual(res.rows.reduce((s, x) => s + x.votes, 0), 300);
  console.log('       (350 votes in ' + ms + ' ms on the mock)');
});

console.log('\n' + passed + ' tests passed' + (process.exitCode ? ', SOME FAILED' : ''));
