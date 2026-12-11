/**
 * ICP Clermont — Registro de miembros y Votación en vivo
 * Member registration + live officer voting — Google Apps Script web app (Code.gs)
 *
 * Two links, one app:
 *   .../exec?page=registro   Members register before voting day, update their information,
 *                            and say which positions they want to run for. New and changed
 *                            records wait as "Pendiente" until a code holder approves them.
 *   .../exec                 Voting day. A code holder opens the meeting and the app shows a
 *                            4-digit room code on the screen. Members sign in with their name,
 *                            the last 4 digits of their phone, Caballero/Dama/Joven and the room
 *                            code. Code holders run each position live: add names from the floor,
 *                            withdraw anyone who will not run, start the 15-second timer, see the
 *                            tally, and run a tie-break if needed.
 *
 * Personal codes, set in Project Settings > Script properties (never in this code), 6+ digits, all different:
 *   DIRECTOR_PIN (you), PASTOR_PIN, SECRETARY_PIN, TREASURER_PIN
 *
 * Secrecy: while a position is open, a vote is stored under a scrambled code so a second tap
 * replaces the first. When the position closes the app counts the votes, keeps only the
 * anonymous choices, and erases the scrambled codes.
 *
 * Sheet tabs created by setup(): Config, Members, Positions, Candidates, Results, Ballots, Attendance, Log
 */

var APP = {
  // The public page (GitHub Pages). QR codes and links point here. It calls this script through doPost.
  PUBLIC_URL: 'https://gabrielortiz4.github.io/icp-clermont/',
  MAX_NAME_FAILS: 5,
  PIN_MAX_FAILS: 5,
  PIN_PAUSE_SECONDS: 15 * 60,
  PIN_MIN_LENGTH: 6,
  STAFF_SESSION_SECONDS: 6 * 60 * 60,
  VOTER_SESSION_SECONDS: 6 * 60 * 60,
  UPDATE_SESSION_SECONDS: 20 * 60,
  ROSTER_CACHE_SECONDS: 20,
  REGISTRATIONS_PER_HOUR: 120,
  WALKINS_PER_HOUR: 300,
  GRACE_MS: 0                 // no votes after the timer ends (Pastor's rule); leaders may add time before it ends
};

var TAB = {
  config: 'Config', members: 'Members', positions: 'Positions', candidates: 'Candidates',
  results: 'Results', ballots: 'Ballots', attendance: 'Attendance', log: 'Log', list: 'Lista de miembros'
};

var STAFF = [
  { prop: 'DIRECTOR_PIN', role: 'director', who: 'Director' },
  { prop: 'PASTOR_PIN', role: 'pastor', who: 'Pastor' },
  { prop: 'SECRETARY_PIN', role: 'secretary', who: 'Secretario(a)' },
  { prop: 'TREASURER_PIN', role: 'treasurer', who: 'Tesorero(a)' }
];
// Who may do what (Pastor's rules, Dec 2 2026).
var CAN = {
  members: ['director', 'pastor', 'secretary', 'treasurer'],   // approve, add, edit members, Sacar
  rounds: ['director', 'pastor', 'secretary', 'treasurer'],    // start the vote, add time, show the winner
  publish: ['director', 'pastor', 'secretary', 'treasurer'],   // publish the list of winners
  candidates: ['pastor'],                                      // close nominations, add a name, Acepta/No acepta, Sigue/No sigue, Retirar, declare an only candidate elected
  meeting: ['director', 'pastor', 'secretary'],                // open/close the meeting, new room code
  manual: ['pastor', 'secretary'],                             // a result by hand when the technology fails
  final: ['director', 'pastor', 'secretary']                   // Borrar la votación
};

// Members tab columns (1-based)
var MC = { id: 1, name: 2, phone: 3, gender: 4, youth: 5, address: 6, status: 7, registered: 8, updated: 9, notes: 10 };
var MC_COUNT = 10;
// Candidates tab columns
var CC = { id: 1, lista: 2, puesto: 3, name: 4, member: 5, source: 6, status: 7, updated: 8 };
var CC_COUNT = 8;

var STATUS_LABEL = { pending: 'Pendiente', approved: 'Aprobado', inactive: 'Inactivo' };
var GENDER_LABEL = { men: 'Hombre', women: 'Mujer' };
var HOW_LABEL = { reg: 'Registrado antes', list: 'Aprobado parcial: en la Lista, sin registro', door: 'Aprobado por un líder en la puerta' };
var GROUP_LABEL = { men: 'Caballero', women: 'Dama', youth: 'Joven' };
var WHO_LABEL = { all: 'Todos', men: 'Caballeros', women: 'Damas', youth: 'Jóvenes' };
var NAME_STOPWORDS = { de: 1, del: 1, la: 1, las: 1, los: 1, y: 1, e: 1, da: 1, das: 1, 'do': 1, dos: 1 };

/* ------------------------------------------------------------------ */
/* Web app entry                                                       */
/* ------------------------------------------------------------------ */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var isReg = function (v) { return /^(registro|register)$/i.test(v || ''); };
  var page = p.page === 'qr' ? (isReg(p['for']) ? 'qrRegister' : 'qr') : (isReg(p.page) ? 'register' : 'vote');
  var cfg = readConfig_();
  var t = HtmlService.createTemplateFromFile('Index');
  t.boot = JSON.stringify({ page: page, url: APP.PUBLIC_URL || ScriptApp.getService().getUrl(), config: cfg })
    .replace(/</g, '\\u003c');
  var title = page === 'register' || page === 'qrRegister' ? 'Registro de miembros' :
    (cfg.default_language === 'en' ? cfg.title_en : cfg.title_es);
  if (cfg.church_name) title = cfg.church_name + ' · ' + title;
  return t.evaluate()
    .setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/* ------------------------------------------------------------------ */
/* Public JSON API for the page on GitHub Pages                        */
/* ------------------------------------------------------------------ */
// Browsers call this without Google sign-in cookies, so it works even when a phone or
// computer is signed into several Google accounts (the reason the script.google.com
// link fails in regular browsers). Only the functions listed here can be called.
var API_FUNCTIONS = ['getBoot', 'getRegisterInfo', 'publicRegister', 'memberLookup', 'memberUpdate',
  'getPublicState', 'liveState', 'voterSignIn', 'voterVote', 'voterNominate', 'staffStartNominations',
  'staffSignIn', 'staffSignOut', 'staffOverview', 'staffListPending', 'staffFindMember', 'staffSaveMember',
  'staffSetStatus', 'staffUnlock', 'staffCandidates', 'staffAddCandidate', 'staffSetCandidate',
  'staffOpenMeeting', 'staffCloseMeeting', 'staffLive', 'staffStartRound', 'staffAddTime', 'staffStopNow',
  'staffCloseRound', 'staffShowResult', 'staffPublishFinal', 'staffReset',
  'staffNewRoomCode', 'staffPresent', 'staffKick', 'staffAllow', 'staffManualResult', 'staffApproveListed',
  'voterNominationInfo', 'voterSaveNominations', 'staffCloseNominations', 'voterIncumbentAnswer', 'staffDeclareElected',
  'voterCheckinPoll', 'staffCheckin'];

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var fn = String(req.fn || '');
    var args = Array.isArray(req.args) ? req.args.slice(0, 8) : [];
    out = API_FUNCTIONS.indexOf(fn) < 0 ? fail_('server') : apiFunction_(fn).apply(null, args);
  } catch (err) {
    out = fail_('server');
  }
  return ContentService.createTextOutput(JSON.stringify(out == null ? fail_('server') : out))
    .setMimeType(ContentService.MimeType.JSON);
}

function apiFunction_(name) {
  return {
    getBoot: getBoot, getRegisterInfo: getRegisterInfo, publicRegister: publicRegister, memberLookup: memberLookup,
    memberUpdate: memberUpdate, getPublicState: getPublicState, liveState: liveState, voterSignIn: voterSignIn,
    voterVote: voterVote, voterNominate: voterNominate, staffStartNominations: staffStartNominations, staffSignIn: staffSignIn, staffSignOut: staffSignOut, staffOverview: staffOverview,
    staffListPending: staffListPending, staffFindMember: staffFindMember, staffSaveMember: staffSaveMember,
    staffSetStatus: staffSetStatus, staffUnlock: staffUnlock, staffCandidates: staffCandidates,
    staffAddCandidate: staffAddCandidate, staffSetCandidate: staffSetCandidate, staffOpenMeeting: staffOpenMeeting,
    staffCloseMeeting: staffCloseMeeting, staffLive: staffLive, staffStartRound: staffStartRound,
    staffAddTime: staffAddTime, staffStopNow: staffStopNow, staffCloseRound: staffCloseRound,
    staffShowResult: staffShowResult, staffPublishFinal: staffPublishFinal, staffReset: staffReset,
    staffNewRoomCode: staffNewRoomCode, staffPresent: staffPresent, staffKick: staffKick, staffAllow: staffAllow,
    staffManualResult: staffManualResult, staffApproveListed: staffApproveListed, staffDeclareElected: staffDeclareElected,
    voterCheckinPoll: voterCheckinPoll, staffCheckin: staffCheckin,
    voterNominationInfo: voterNominationInfo, voterSaveNominations: voterSaveNominations, staffCloseNominations: staffCloseNominations,
    voterIncumbentAnswer: voterIncumbentAnswer
  }[name];
}

// The first thing the GitHub Pages page asks for: church name, titles, language, timer.
function getBoot() {
  return { ok: true, config: readConfig_() };
}

/* ------------------------------------------------------------------ */
/* Public: registration page                                           */
/* ------------------------------------------------------------------ */

function getRegisterInfo() {
  var cfg = readConfig_();
  return { ok: true, config: cfg, positions: readPositions_().positions.map(publicPosition_) };
}

// Registration asks only for first name, last name(s) and the last 4 digits of the phone (Pastor, Dec 11 2026).
// A husband and wife can register together; the second person may use the same 4 digits (one shared phone).
function publicRegister(form) {
  return withLock_(function () {
    form = form || {};
    if (!readConfig_().registration_open) return fail_('registrationClosed');
    var C = cache_();
    var n = Number(C.get('REG_COUNT')) || 0;
    if (n >= APP.REGISTRATIONS_PER_HOUR) return fail_('busy');
    var a = personFrom_(form);
    if (a.code) return fail_(a.code);
    var pf = form.partner, b = null;
    if (pf && (pf.first || pf.last || pf.name)) {
      b = personFrom_(pf);
      if (b.code) return { ok: false, code: b.code, partner: true };
      if (b.full === a.full) return { ok: false, code: 'samePerson', partner: true };
    }
    var members = loadMembers_();
    var dup = function (v) { return members.some(function (m) { return m.full === v.full && m.last4 === v.last4; }); };
    if (dup(a)) return fail_('alreadyRegistered');
    if (b && dup(b)) return { ok: false, code: 'alreadyRegistered', partner: true };

    var people = [a].concat(b ? [b] : []), when = stamp_();
    people.forEach(function (v) { v.id = nextMemberId_(members); v.chk = listCheck_(v, members, null); v.status = v.chk.kind === 'match' ? 'approved' : 'pending'; });
    var rows = people.map(function (v, i) {
      var other = people[1 - i];
      return [v.id, v.name, v.last4, GENDER_LABEL[v.gender] || '', v.youthSet ? (v.youth ? 'Sí' : 'No') : '', '',
        STATUS_LABEL[v.status], when, '', 'Se registró en línea' + LIST_NOTE[v.chk.kind] + (other ? ' · registró junto con ' + other.name + ' (' + other.id + ')' : '')];
    });
    var sh = sheet_(TAB.members);
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, MC_COUNT).setValues(rows);
    cache_().remove('ROSTER');
    C.put('REG_COUNT', String(n + people.length), 3600);
    log_('Miembro', 'Self-registration', people.map(function (v) { return v.name + ' (' + v.id + ')' + (v.status === 'approved' ? ': approved, on the member list' : ''); }).join('; '));
    return { ok: true, approved: a.status === 'approved', people: people.map(function (v) { return { name: v.name, approved: v.status === 'approved' }; }) };
  });
}

// "Update my information": the member proves who they are with name + last 4 digits, then can fix
// their first name, last name(s) or the 4 digits. Nothing else is asked any more.
function memberLookup(name, last4) {
  return withLock_(function () {
    if (meetingOpen_()) return fail_('meetingOpen');
    var found = findMember_(name, last4);
    if (found.code) return fail_(found.code);
    var m = found.member;
    if (m.status === 'inactive') return fail_('notEligible');
    var token = newId_();
    cache_().put('U_' + token, m.id, APP.UPDATE_SESSION_SECONDS);
    var parts = splitName_(m.name);
    return { ok: true, token: token, member: { first: parts.first, last: parts.last, phoneLast4: m.last4, status: m.status } };
  });
}

function memberUpdate(token, form) {
  return withLock_(function () {
    if (meetingOpen_()) return fail_('meetingOpen');
    var id = token ? cache_().get('U_' + token) : null;
    if (!id) return fail_('sessionExpired');
    var m = memberById_(id);
    if (!m) return fail_('memberNotFound');
    form = form || {};
    var keepDigits = !String(form.last4 == null ? '' : form.last4).replace(/\D/g, '');   // blank = keep
    var v = personFrom_({ first: form.first, last: form.last, name: form.name, last4: keepDigits ? m.last4 : form.last4 });
    if (v.code) return fail_(v.code);
    var members = loadMembers_();
    if (members.some(function (x) { return x.id !== m.id && x.full === v.full && x.last4 === v.last4; })) return fail_('alreadyRegistered');
    var identityChanged = m.full !== v.full || m.last4 !== v.last4;
    var status = identityChanged && m.status === 'approved' ? 'pending' : m.status;
    var probe = { full: v.full, last4: v.last4, gender: m.gender, youth: m.youth, youthSet: m.youthSet };
    if (status === 'pending' && listCheck_(probe, members, m.id).kind === 'match') status = 'approved';   // still matches the member list
    var sh = sheet_(TAB.members);
    sh.getRange(m.row, MC.name, 1, 2).setValues([[v.name, keepDigits ? m.phone : v.last4]]);
    sh.getRange(m.row, MC.status).setValue(STATUS_LABEL[status]);
    sh.getRange(m.row, MC.updated).setValue('Miembro · ' + stamp_());
    cache_().remove('ROSTER');
    log_('Miembro', 'Updated own record', v.name + ' (' + m.id + ')' + (status !== m.status ? ': back to Pendiente' : ''));
    return { ok: true, status: status, needsApproval: status === 'pending' };
  });
}

/* ------------------------------------------------------------------ */
/* Public: voting page                                                 */
/* ------------------------------------------------------------------ */

function getPublicState() {
  var all = props_().getProperties();
  var meeting = all.MEETING ? JSON.parse(all.MEETING) : null;
  var out = { ok: true, config: readConfig_(), meetingOpen: !!(meeting && meeting.open) };
  // Members get the winners' names only. Vote counts stay with the four code holders.
  if (all.FINAL_PUBLIC === '1') out.summary = buildSummary_(all).map(function (p) { delete p.last; return p; });
  return out;
}

// Polled by every phone in the room every few seconds: reads the cache only.
function liveState() {
  var live = readLive_();
  return { ok: true, now: Date.now(), live: live };
}

// Voting day. A registered, approved member goes straight in. Someone registered but still Pendiente waits for
// one of the 4 leaders. Someone who never registered: if the name is on the church's member list they go in
// at once, "aprobado parcial" (marked for the leaders, who can still take them out); if not, they wait for a leader.
function voterSignIn(name, last4, group, roomCode) {
  return withLock_(function () {
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    if (String(roomCode || '').replace(/\D/g, '') !== meeting.code) return fail_('badRoomCode');
    if (['men', 'women', 'youth'].indexOf(group) < 0) return fail_('needGroup');
    var found = findMember_(name, last4);
    var lv = readLive_();
    if (found.code === 'notFound' && !found.nameHit) return walkIn_(name, last4, group, meeting);
    if (found.code) return fail_(found.code);
    var m = found.member;
    if (lv && lv.kicked && lv.kicked.indexOf(m.id) >= 0) return fail_('removed');
    if (m.status === 'inactive') return fail_('notEligible');
    if (m.youthSet && (m.gender || m.youth) && group !== groupOf_(m.gender, m.youth)) return fail_('groupMismatch');   // older records say Hombre/Mujer/Joven
    if (m.status === 'pending') return checkinTicket_(m, group, meeting, 'pending');
    return issueVoter_(m, group, meeting, 'reg');
  });
}

// The voter's session: a signed token, plus the attendance record the leaders see.
// how: reg = registered before the day; list = not registered, on the member list (aprobado parcial); door = a leader let them in.
function issueVoter_(m, group, meeting, how) {
  var P = props_();
  var exp = Date.now() + APP.VOTER_SESSION_SECONDS * 1000;
  var token = signToken_([meeting.id, m.id, group, exp].join('.'));
  var at = {}, before = P.getProperty('AT_' + m.id), n = 1, w = how;
  if (before) { try { var b = JSON.parse(before); n = (b.n || 1) + 1; w = b.w || how; } catch (e) { /* keep 1 */ } }
  at['AT_' + m.id] = JSON.stringify({ g: group, t: stamp_(), n: n, w: w });   // n > 1: the same name signed in again
  P.setProperties(at);
  rememberGroup_(m, group);
  return { ok: true, token: token, voterName: m.name, group: group, partial: w === 'list' };
}

// Registration no longer asks Hombre/Mujer or Joven: the group chosen when signing in is saved on the record,
// so the nomination lists know who can hold a Damas, Caballeros or Jóvenes position.
function rememberGroup_(m, group) {
  if (m.gender || m.youthSet) return;
  var sh = sheet_(TAB.members);
  sh.getRange(m.row, MC.gender, 1, 2).setValues([[group === 'youth' ? '' : GENDER_LABEL[group], group === 'youth' ? 'Sí' : 'No']]);
  cache_().removeAll(['ROSTER', 'NPOOL']);
}

function walkIn_(name, last4, group, meeting) {
  var C = cache_(), n = Number(C.get('WALKINS')) || 0;
  if (n >= APP.WALKINS_PER_HOUR) return fail_('busy');
  var v = personFrom_({ name: name, last4: last4 });
  if (v.code) return fail_(v.code);
  v.gender = group === 'youth' ? '' : group; v.youth = group === 'youth'; v.youthSet = true;
  var members = loadMembers_();
  var chk = listCheck_(v, members, null), onList = chk.kind === 'match';
  var id = nextMemberId_(members);
  appendRow_(TAB.members, MC_COUNT, [id, v.name, v.last4, GENDER_LABEL[v.gender] || '', v.youth ? 'Sí' : 'No', '',
    STATUS_LABEL[onList ? 'approved' : 'pending'], stamp_(), '',
    'Día de la votación, sin registro previo' + (onList ? ' · aprobado parcial: está en la Lista de miembros' : ' · espera a un líder' + LIST_NOTE[chk.kind])]);
  C.put('WALKINS', String(n + 1), 3600);
  var m = memberById_(id);
  log_('Miembro', onList ? 'Voting-day sign-in, partial approval (on the member list)' : 'Voting-day sign-in, waiting for a leader', v.name + ' (' + id + ')');
  return onList ? issueVoter_(m, group, meeting, 'list') : checkinTicket_(m, group, meeting, chk.kind);
}

// A phone waiting at the door. The ticket is a secret only that phone has; it polls voterCheckinPoll.
function checkinTicket_(m, group, meeting, why) {
  var P = props_(), all = P.getProperties();
  var old = Object.keys(all).filter(function (k) { return k.indexOf('CI_') === 0 && JSON.parse(all[k]).id === m.id; });
  old.forEach(function (k) { P.deleteProperty(k); });   // one waiting phone per person: the newest one
  var ticket = newId_();
  P.setProperty('CI_' + ticket, JSON.stringify({ id: m.id, g: group, mt: meeting.id, t: Date.now(), why: why, s: 'wait' }));
  return { ok: true, waiting: true, ticket: ticket, voterName: m.name };
}

// Polled every few seconds by a phone at the door. Reads without the lock until there is an answer.
function voterCheckinPoll(ticket) {
  var key = 'CI_' + String(ticket || '').replace(/[^a-f0-9]/gi, '');
  var look = function () {
    var P = props_(), raw = P.getProperty(key);
    if (!raw) return { gone: true };
    var c = JSON.parse(raw), meeting = JSON.parse(P.getProperty('MEETING') || 'null'), m = memberById_(c.id);
    return { c: c, meeting: meeting, m: m, done: !meeting || !meeting.open || meeting.id !== c.mt || !m || c.s !== 'wait' || m.status !== 'pending' };
  };
  var first = look();
  if (first.gone) return fail_('checkinGone');
  if (!first.done) return { ok: true, waiting: true, voterName: first.m.name };
  return withLock_(function () {
    var x = look(), P = props_();
    if (x.gone) return fail_('checkinGone');
    if (!x.meeting || !x.meeting.open || x.meeting.id !== x.c.mt) { P.deleteProperty(key); return fail_('notOpen'); }
    if (!x.m || x.c.s === 'no' || x.m.status === 'inactive') { P.deleteProperty(key); return fail_('checkinDenied'); }
    if (x.c.s === 'ok' || x.m.status === 'approved') { P.deleteProperty(key); return issueVoter_(x.m, x.c.g, x.meeting, 'door'); }
    return { ok: true, waiting: true, voterName: x.m.name };
  });
}

// A leader answers a phone waiting at the door: yes approves the record; no marks it Inactivo.
function staffCheckin(token, ticket, yes) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_(), key = 'CI_' + String(ticket || '').replace(/[^a-f0-9]/gi, '');
    var raw = P.getProperty(key);
    if (!raw) return fail_('checkinGone');
    var c = JSON.parse(raw), m = memberById_(c.id);
    if (!m) { P.deleteProperty(key); return fail_('memberNotFound'); }
    c.s = yes ? 'ok' : 'no';
    P.setProperty(key, JSON.stringify(c));
    var sh = sheet_(TAB.members);
    sh.getRange(m.row, MC.status).setValue(STATUS_LABEL[yes ? 'approved' : 'inactive']);
    sh.getRange(m.row, MC.updated).setValue(s.who + ' · ' + stamp_() + (yes ? ' · aprobado en la puerta' : ' · no aprobado en la puerta'));
    cache_().remove('ROSTER');
    log_(s.who, yes ? 'Let in at the door' : 'Did not let in at the door', m.name + ' (' + m.id + ')');
    return { ok: true };
  });
}

function checkinsWaiting_(all) {
  var byId = null, members = [], out = [];
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('CI_') !== 0) return;
    var c = JSON.parse(all[k]);
    if (c.s !== 'wait') return;
    if (!byId) { byId = {}; members = loadMembers_(); members.forEach(function (x) { byId[x.id] = x; }); }
    var m = byId[c.id];
    var same = m ? members.filter(function (x) { return x.id !== m.id && x.last4 === m.last4 && x.status !== 'inactive'; }).slice(0, 2).map(function (x) { return x.name; }) : [];
    out.push({ ticket: k.slice(3), id: c.id, name: m ? m.name : c.id, last4: m ? m.last4 : '', group: c.g, why: c.why, t: c.t, same: same });   // same: other records with these 4 digits (a typo in the name?)
  });
  return out.sort(function (a, b) { return a.t - b.t; });
}

// No lock: each member's vote has its own key, so a second tap simply replaces the first.
function voterVote(token, roundId, picks) {
  var t = verifyToken_(token);
  if (!t) return fail_('sessionExpired');
  var live = readLive_();
  if (!live || live.meetingId !== t.meetingId) return fail_('sessionExpired');
  var r = live.round;
  if (live.kicked && live.kicked.indexOf(t.memberId) >= 0) return fail_('removed');
  if (!r || r.id !== roundId || r.status !== 'open' || r.kind === 'nominate') return fail_('roundClosed');
  if (Date.now() > r.endsAt + APP.GRACE_MS) return fail_('roundClosed');
  if (!(r.who === 'all' || r.who === t.group)) return fail_('notYourList');
  if (!Array.isArray(picks)) return fail_('badBallot');
  var seen = {}, clean = [];
  for (var i = 0; i < picks.length; i++) {
    var c = Number(picks[i]);
    if (!(c >= 0 && c < r.candidates.length && Math.floor(c) === c) || seen[c]) return fail_('badBallot');
    seen[c] = true;
    clean.push(c);
  }
  if (!clean.length || clean.length > r.seats) return fail_('badBallot');
  props_().setProperty('RV_' + r.id + '_' + hash_(t.memberId + '|' + r.id), JSON.stringify(clean.sort(function (a, b) { return a - b; })));
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Staff: sign-in, members                                             */
/* ------------------------------------------------------------------ */

function staffSignIn(pin) {
  return withLock_(function () {
    var C = cache_();
    var fails = Number(C.get('PIN_FAILS')) || 0;
    if (fails >= APP.PIN_MAX_FAILS) return fail_('pinPaused');
    var codes = staffCodes_();
    if (codes.problem) return fail_(codes.problem);
    pin = String(pin == null ? '' : pin).trim();
    var match = pin ? codes.list.filter(function (s) { return s.pin === pin; })[0] : null;
    if (!match) {
      C.put('PIN_FAILS', String(fails + 1), APP.PIN_PAUSE_SECONDS);
      return fail_('badPin');
    }
    C.remove('PIN_FAILS');
    var token = newId_();
    C.put('T_' + token, JSON.stringify({ role: match.role, who: match.who }), APP.STAFF_SESSION_SECONDS);
    log_(match.who, 'Signed in', '');
    return { ok: true, token: token, role: match.role, who: match.who, can: canList_(match.role) };
  });
}

function staffSignOut(token) {
  if (token) cache_().remove('T_' + token);
  return { ok: true };
}

function staffOverview(token) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  idsReady_();
  var members = loadMembers_();
  var n = { approved: 0, pending: 0, inactive: 0 };
  var all = props_().getProperties();
  var locked = [];
  members.forEach(function (m) {
    n[m.status]++;
    if ((Number(all['F_' + m.id]) || 0) >= APP.MAX_NAME_FAILS) locked.push({ id: m.id, name: m.name });
  });
  var pos = readPositions_();
  var cands = loadCandidates_();
  var elected = electedNow_();
  return {
    ok: true, role: s.role, who: s.who, can: canList_(s.role),
    counts: n, locked: locked,
    registrationOpen: readConfig_().registration_open,
    finalPublic: all.FINAL_PUBLIC === '1',
    positions: pos.positions.map(function (p) {
      var list = candidatesFor_(p, cands, members, elected);
      return { key: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats, active: list.filter(function (c) { return c.state === 'active'; }).length };
    }),
    positionIssues: pos.issues,
    rosterIssues: rosterIssues_(members)
  };
}

function staffListPending(token) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  idsReady_();
  var all = props_().getProperties();
  var cands = loadCandidates_();
  var members = loadMembers_();
  return { ok: true, hasList: !!loadList_(), members: members.filter(function (m) { return m.status === 'pending'; }).slice(0, 200).map(function (m) {
    var rec = record_(m, all, cands);
    rec.list = listCheck_(m, members, m.id).kind;   // match | nomatch | ambiguous | used | nolist
    return rec;
  }) };
}

function staffFindMember(token, query) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  var q = foldText_(query).split(' ').filter(String);
  var qDigits = String(query || '').replace(/\D/g, '');
  if (!q.length) return { ok: true, members: [] };
  idsReady_();
  var all = props_().getProperties();
  var cands = loadCandidates_();
  var members = loadMembers_().filter(function (m) {
    if (qDigits.length >= 3 && q.length === 1 && m.phoneDigits.indexOf(qDigits) >= 0) return true;
    if (foldText_(m.id) === q.join(' ')) return true;
    return q.every(function (part) { return m.allTokens.some(function (t) { return t.indexOf(part) === 0; }); });
  }).slice(0, 20).map(function (m) { return record_(m, all, cands); });
  return { ok: true, members: members };
}

function staffSaveMember(token, form) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    form = form || {};
    var v = validateMember_(form, false);
    if (v.code) return fail_(v.code);
    var status = parseStatus_(form.status) || 'approved';
    ensureIds_();
    var members = loadMembers_();
    if (members.some(function (m) { return m.full === v.full && m.last4 === v.last4 && m.id !== form.id; })) return fail_('alreadyRegistered');
    var notes = cleanCell_(form.notes, 300);
    if (form.id) {
      var m = memberById_(form.id);
      if (!m) return fail_('memberNotFound');
      var sh = sheet_(TAB.members);
      sh.getRange(m.row, MC.name, 1, 6).setValues([[v.name, v.phone, GENDER_LABEL[v.gender], v.youth ? 'Sí' : 'No', v.address, STATUS_LABEL[status]]]);
      sh.getRange(m.row, MC.updated, 1, 2).setValues([[s.who + ' · ' + stamp_(), notes]]);
      cache_().remove('ROSTER');
      if (form.runFor) setNominations_({ id: m.id, name: v.name, group: groupOf_(v.gender, v.youth) }, form.runFor, s.who);
      log_(s.who, 'Edited member', v.name + ' (' + m.id + ')');
      return { ok: true, id: m.id };
    }
    var id = nextMemberId_(members);
    appendRow_(TAB.members, MC_COUNT, [id, v.name, v.phone, GENDER_LABEL[v.gender], v.youth ? 'Sí' : 'No', v.address,
      STATUS_LABEL[status], stamp_(), s.who + ' · ' + stamp_(), notes || 'Agregado por ' + s.who]);
    if (form.runFor) setNominations_({ id: id, name: v.name, group: groupOf_(v.gender, v.youth) }, form.runFor, s.who);
    log_(s.who, 'Added member', v.name + ' (' + id + ') as ' + STATUS_LABEL[status]);
    return { ok: true, id: id };
  });
}

function staffSetStatus(token, id, status) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var st = parseStatus_(status);
    if (!st) return fail_('badStatus');
    var m = memberById_(id);
    if (!m) return fail_('memberNotFound');
    if (st === 'approved' && (m.last4.length !== 4 || m.tokens.length < 2)) return fail_('incompleteRecord');
    var sh = sheet_(TAB.members);
    sh.getRange(m.row, MC.status).setValue(STATUS_LABEL[st]);
    sh.getRange(m.row, MC.updated).setValue(s.who + ' · ' + stamp_());
    cache_().remove('ROSTER');
    log_(s.who, 'Set status ' + STATUS_LABEL[st], m.name + ' (' + m.id + ')');
    return { ok: true };
  });
}

function staffUnlock(token, id) {
  return withLock_(function () {
    var s = staff_(token);
    if (!s) return fail_('staffExpired');
    var m = memberById_(id);
    if (!m) return fail_('memberNotFound');
    props_().deleteProperty('F_' + m.id);
    log_(s.who, 'Unlocked member', m.name + ' (' + m.id + ')');
    return { ok: true };
  });
}

/* ------------------------------------------------------------------ */
/* Staff: candidates                                                   */
/* ------------------------------------------------------------------ */

function staffCandidates(token, posKey) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  var p = positionByKey_(posKey);
  if (!p) return fail_('positionNotFound');
  var req = readIReq_();
  return { ok: true, position: publicPosition_(p), candidates: candidatesFor_(p, loadCandidates_(), loadMembers_()).map(function (c) {
    if (c.incumbent && req[c.id]) { c.request = req[c.id].a; c.requestAt = req[c.id].t; }
    return c;
  }) };
}

function staffAddCandidate(token, posKey, name) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'candidates')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var clean = cleanCell_(name, 80);
    if (nameTokens_(clean).length < 1) return fail_('needFullName');
    var took = takenFor_(p, clean, electedNow_());
    if (took) return takenFail_(took);
    var existing = candidatesFor_(p, loadCandidates_(), loadMembers_());
    var dup = existing.filter(function (c) { return foldText_(c.name) === foldText_(clean); })[0];
    if (dup && dup.state === 'active') return fail_('alreadyCandidate');
    if (dup) return setCandidateState_(s, dup.id, 'Activo');
    appendRow_(TAB.candidates, CC_COUNT, [nextCandidateId_(), p.lista, p.es, clean, '', 'En la reunión', 'Activo', s.who + ' · ' + stamp_()]);
    cache_().remove('CANDS');
    refreshNominees_(p.key);
    log_(s.who, 'Added candidate from the floor', clean + ' → ' + p.lista + ' · ' + p.es);
    return { ok: true };
  });
}

function staffSetCandidate(token, candidateId, active) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'candidates')) return fail_(s ? 'notAllowed' : 'staffExpired');
    return setCandidateState_(s, candidateId, active ? 'Activo' : 'Retirado');
  });
}

/* ------------------------------------------------------------------ */
/* Staff: the live meeting                                             */
/* ------------------------------------------------------------------ */

function staffOpenMeeting(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'meeting')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (meeting && meeting.open) return { ok: true, code: meeting.code };
    var code = String(1000 + Math.floor(Math.random() * 9000));
    meeting = { id: newId_().slice(0, 12), code: code, open: true, openedAt: stamp_(), by: s.who };
    var all = P.getProperties(), keep = {};
    Object.keys(all).forEach(function (k) { if (k.indexOf('AT_') !== 0 && k.indexOf('PN_') !== 0 && k.indexOf('CI_') !== 0) keep[k] = all[k]; });
    keep.MEETING = JSON.stringify(meeting); keep.FINAL_PUBLIC = '0';
    P.setProperties(keep, true);
    writeLive_({ meetingId: meeting.id, open: true, round: null, show: null });
    log_(s.who, 'Opened voting meeting', '');
    return { ok: true, code: code };
  });
}

function staffCloseMeeting(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'meeting')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') return fail_('roundRunning');
    meeting.open = false;
    meeting.closedAt = stamp_();
    P.setProperty('MEETING', JSON.stringify(meeting));
    writeLive_({ meetingId: meeting.id, open: false, round: null, show: null });
    writeAttendance_();
    log_(s.who, 'Closed voting meeting', '');
    return { ok: true };
  });
}

// The control screen polls this. Reads properties, so only code holders call it.
function staffLive(token) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  var all = props_().getProperties();
  var meeting = all.MEETING ? JSON.parse(all.MEETING) : null;
  var live = readLive_();
  var present = { men: 0, women: 0, youth: 0, total: 0 };
  var votes = 0;
  var prefix = live && live.round ? (live.round.kind === 'nominate' ? 'NM_' : 'RV_') + live.round.id + '_' : null;
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('AT_') === 0) { var a = JSON.parse(all[k]); present[a.g]++; present.total++; if (a.w === 'list') present.partial = (present.partial || 0) + 1; }
    else if (prefix && k.indexOf(prefix) === 0) votes++;
  });
  var noms = nominationCounts_(all, (live && live.nomClosed) || []);
  var summary = buildSummary_(all);
  var out = {
    ok: true, now: Date.now(), role: s.role, who: s.who, can: canList_(s.role),
    meeting: meeting ? { open: meeting.open, code: meeting.open ? meeting.code : '', openedAt: meeting.openedAt, closedAt: meeting.closedAt || '' } : null,
    live: live, votesReceived: votes, present: present, nominations: noms,
    summary: summary, checkins: checkinsWaiting_(all)
  };
  if (!prefix || live.round.status !== 'open') out.cands = candNamesByPos_(summary);   // skipped while a vote runs, to keep that poll light
  return out;
}

// The names on each position so far (registrations, current holders, names the Pastor added), so leaders
// see them as soon as someone signs up, weeks before voting day. w = registration not approved yet, q = Por confirmar.
function candNamesByPos_(positions) {
  var cands = loadCandidates_(), members = loadMembers_(), elected = electedNow_(), out = {};
  positions.forEach(function (p) {
    out[p.key] = candidatesFor_(p, cands, members, elected).filter(function (c) {
      return c.state === 'active' || c.state === 'waiting' || c.state === 'proposed';
    }).map(function (c) { return { n: c.name, w: c.state === 'waiting' ? 1 : 0, q: c.state === 'proposed' ? 1 : 0 }; });
  });
  return out;
}

function staffStartRound(token, posKey, tieOf) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') {
      if (Date.now() <= live.round.endsAt + APP.GRACE_MS + 1000) return fail_('roundRunning');
      closeRoundNow_(s);   // the previous position's time is up but nobody counted it yet
      live = readLive_();
    }
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var seats = p.seats, carry = [], names;
    if (tieOf) {
      var parent = JSON.parse(P.getProperty('ROUND_' + tieOf) || 'null');
      if (!parent || parent.posKey !== p.key) return fail_('positionNotFound');
      var tb = tieInfo_(parent);
      if (!tb.tied.length) return fail_('noTie');
      var el = electedNow_();
      names = tb.tied.filter(function (nm) { return !takenFor_(p, nm, el); });
      carry = tb.carry;
      seats = parent.seats - parent.carry.length - tb.clear.length;
    } else {
      var list = candidatesFor_(p, loadCandidates_(), loadMembers_());
      if (list.some(function (c) { return c.state === 'proposed'; })) return fail_('pendingProposals');
      names = list.filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
    }
    if (!names.length) return fail_('noCandidates');
    seats = Math.max(1, Math.min(seats, names.length));
    var secs = readConfig_().seconds_per_position;
    var n = (Number(P.getProperty('ROUND_SEQ')) || 0) + 1;
    var now = Date.now();
    var round = {
      id: 'R' + n, posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: seats,
      candidates: names, carry: carry, tieOf: tieOf || null, startedAt: now, endsAt: now + secs * 1000,
      seconds: secs, status: 'open', by: s.who
    };
    P.setProperty('ROUND_SEQ', String(n));
    var nextLive = carry_({ meetingId: meeting.id, open: true, round: round, show: null });
    nextLive.nomClosed = (nextLive.nomClosed || []).filter(function (k) { return k !== p.key; }).concat([p.key]);   // nominations for this position end when its vote starts
    writeLive_(nextLive);
    log_(s.who, 'Started ' + round.id, p.lista + ' · ' + p.es + (tieOf ? ' (desempate)' : '') + ': ' + names.join(', '));
    return { ok: true, round: round };
  });
}

/* ------------------------------------------------------------------ */
/* Proposals from the floor: members type names on their phones        */
/* ------------------------------------------------------------------ */
// A leader opens proposals for one position (30 s by default). Members of the group that votes
// for it type a name. When time is up the names become "Por confirmar" candidates; leaders ask
// each person and tap Acepta / No acepta. The vote cannot start until every name is answered.
function staffStartNominations(token, posKey) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') {
      if (Date.now() <= live.round.endsAt + APP.GRACE_MS + 1000) return fail_('roundRunning');
      closeRoundNow_(s);
    }
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var secs = readConfig_().seconds_for_proposals;
    var n = (Number(P.getProperty('ROUND_SEQ')) || 0) + 1;
    var now = Date.now();
    var round = {
      id: 'N' + n, kind: 'nominate', posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats,
      candidates: [], carry: [], tieOf: null, startedAt: now, endsAt: now + secs * 1000, seconds: secs, status: 'open', by: s.who
    };
    P.setProperty('ROUND_SEQ', String(n));
    writeLive_(carry_({ meetingId: meeting.id, open: true, round: round, show: null }));
    log_(s.who, 'Opened proposals ' + round.id, p.lista + ' · ' + p.es);
    return { ok: true, round: round };
  });
}

// No lock: each member's proposal has its own key, so sending again replaces the first one.
function voterNominate(token, roundId, name) {
  var t = verifyToken_(token);
  if (!t) return fail_('sessionExpired');
  var live = readLive_();
  if (!live || live.meetingId !== t.meetingId) return fail_('sessionExpired');
  var r = live.round;
  if (live.kicked && live.kicked.indexOf(t.memberId) >= 0) return fail_('removed');
  if (!r || r.id !== roundId || r.status !== 'open' || r.kind !== 'nominate') return fail_('roundClosed');
  if (Date.now() > r.endsAt + APP.GRACE_MS) return fail_('roundClosed');
  if (!(r.who === 'all' || r.who === t.group)) return fail_('notYourList');
  var clean = cleanCell_(name, 60);
  if (foldText_(clean).replace(/[^a-z]/g, '').length < 3) return fail_('needName');
  if (takenFor_({ key: r.posKey, lista: r.lista }, clean, electedNow_())) return fail_('alreadyElected');
  props_().setProperty('NM_' + r.id + '_' + hash_(t.memberId + '|' + r.id), clean);
  return { ok: true, name: clean };
}

// "Hno. Juan Pérez", "juan perez" and "Hermano Juan Perez" are the same person.
function proposalKey_(name) {
  return foldText_(name).replace(/[^a-z ]/g, ' ').split(/\s+/)
    .filter(function (w) { return w && !/^(hno|hna|hermano|hermana|herm|sr|sra|srta|don|dona)$/.test(w); }).join(' ');
}

function closeProposalsNow_(s) {
  var P = props_();
  var all = P.getProperties();
  var live = readLive_();
  var r = live.round;
  var prefix = 'NM_' + r.id + '_';
  var groups = {}, order = [], keep = {};
  Object.keys(all).forEach(function (k) {
    if (k.indexOf(prefix) !== 0) { keep[k] = all[k]; return; }
    var name = all[k], key = proposalKey_(name);
    if (!key) return;
    if (!groups[key]) { groups[key] = { name: name, count: 0 }; order.push(key); }
    groups[key].count++;
  });
  var p = positionByKey_(r.posKey) || { key: r.posKey, lista: r.lista, es: r.es };
  var who = s ? s.who : '';
  var merged = mergeProposed_(p, groups, order, who), names = merged.names, skipped = merged.skipped, elected = merged.elected;
  var result = { id: r.id, kind: 'nominate', posKey: r.posKey, lista: r.lista, es: r.es, en: r.en, names: names, closedAt: Date.now(), by: who };
  r.status = 'closed';
  live.round = r;
  live.show = null;
  // Phones and the church screen list only confirmed candidates: a proposed name appears once a leader taps Acepta.
  live.nominees = candidatesFor_(p, loadCandidates_(), loadMembers_(), elected).filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
  live.updatedAt = Date.now();
  keep['NOM_' + r.id] = JSON.stringify(result);
  keep.LIVE = JSON.stringify(live);
  P.setProperties(keep, true);     // one write: saves the result and erases this round's proposal keys
  cache_().put('LIVE', keep.LIVE, 21600);
  log_(who, 'Closed proposals ' + r.id, r.lista + ' · ' + r.es + ': ' + names.map(function (x) { return x.name + ' (' + x.count + ')'; }).join(', ') +
    (skipped.length ? ' · skipped, already elected: ' + skipped.join(', ') : ''));
  return result;
}

// Proposed names (from the floor or from phone nominations) become "Por confirmar" candidates.
// groups: proposalKey -> { name, count }. Anyone already elected to another position is skipped.
function mergeProposed_(p, groups, order, who) {
  var P = props_();
  order = order.slice().sort(function (a, b) { return groups[b].count - groups[a].count || (a < b ? -1 : 1); });
  var elected = electedNow_(), skipped = [];
  order = order.filter(function (key) {
    if (!takenFor_(p, groups[key].name, elected)) return true;
    skipped.push(groups[key].name);
    return false;
  });
  var existing = candidatesFor_(p, loadCandidates_(), loadMembers_(), elected);
  var byKey = {};
  existing.forEach(function (c) { byKey[proposalKey_(c.name)] = c; });
  var names = [], newRows = [], when = stamp_();
  var rows = loadCandidates_(), rowOf = {};
  rows.forEach(function (c) { rowOf[c.id] = c.row; });
  var startId = maxSeq_(rows.map(function (c) { return c.id; }), 'C', 'LAST_CANDIDATE_ID');
  order.forEach(function (key) {
    var g = groups[key], c = byKey[key];
    if (c && c.incumbent && c.state === 'withdrawn') { skipped.push(c.name); return; }   // the incumbent declined: not asked again
    names.push({ name: c ? c.name : g.name, count: g.count });
    if (c && (c.state === 'active' || c.state === 'proposed' || c.state === 'waiting')) return;   // already on the list
    if (c) { sheet_(TAB.candidates).getRange(rowOf[c.id], CC.source, 1, 3).setValues([['Propuesta · ' + g.count, 'Por confirmar', who + ' · ' + when]]); return; }   // declined earlier, proposed again
    startId++;
    newRows.push(['C' + ('0000' + startId).slice(-4), p.lista, p.es, g.name, '', 'Propuesta · ' + g.count, 'Por confirmar', who + ' · ' + when]);
  });
  if (newRows.length) {
    appendRows_(TAB.candidates, newRows);
    P.setProperty('LAST_CANDIDATE_ID', String(startId));
  }
  cache_().remove('CANDS');
  return { names: names, skipped: skipped, elected: elected };
}

/* ------------------------------------------------------------------ */
/* Nominations on the phone: right after signing in, each member may    */
/* pick one name from the member list for each position they vote on   */
/* ------------------------------------------------------------------ */
// The names offered: the church's member list plus approved registrations (names only, never phones).
// g: men | women | '' (unknown), y: true (Jóvenes) | false | null (unknown).
function nominationPool_() {
  var C = cache_();
  var hit = C.get('NPOOL');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var out = [];
  var same = function (a, b) { return a.length >= 2 && b.length >= 2 && (isSubset_(a, b) || isSubset_(b, a)); };
  (loadList_() || []).forEach(function (r) { out.push({ n: r.name, g: r.gender || '', y: r.youthSet ? r.youth : null, t: r.tokens }); });
  loadMembers_().forEach(function (m) {
    if (m.status !== 'approved' || /^ejemplo/i.test(m.name)) return;
    var mt = plainTokens_(m.tokens || []);
    var hitRow = out.filter(function (x) { return same(x.t, mt); })[0];
    if (hitRow) { if (!hitRow.g) hitRow.g = m.gender || ''; if (hitRow.y === null && m.youthSet) hitRow.y = !!m.youth; return; }
    out.push({ n: m.name, g: m.gender || '', y: m.youthSet ? !!m.youth : null, t: mt });
  });
  out.sort(function (a, b) { return a.n.localeCompare(b.n); });
  out = out.map(function (x) { return { n: x.n, g: x.g, y: x.y }; });
  try { C.put('NPOOL', JSON.stringify(out), 120); } catch (e) { /* too big to cache */ }
  return out;
}
// Who can be nominated for a position: Caballeros = men (not Jóvenes), Damas = women (not Jóvenes),
// Jóvenes = youth, Todos = anyone. Unknown gender or age is allowed (a leader still asks the person).
function nomEligible_(x, who) {
  if (who === 'all') return true;
  if (who === 'youth') return x.y !== false;
  if (x.y === true) return false;
  if (who === 'men') return x.g !== 'women';
  if (who === 'women') return x.g !== 'men';
  return true;
}
function positionsCached_() {
  var C = cache_();
  var hit = C.get('POSITIONS');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var list = readPositions_().positions.map(publicPosition_);
  try { C.put('POSITIONS', JSON.stringify(list), 120); } catch (e) { /* ignore */ }
  return list;
}
function nomKey_(t) { return 'PN_' + hash_(t.memberId + '|N|' + t.meetingId); }

// Phones ask for this right after signing in: the positions this member votes on whose nominations are
// still open, the names to choose from, and what they already picked.
function voterNominationInfo(token) {
  var t = verifyToken_(token);
  if (!t) return fail_('sessionExpired');
  var cfg = readConfig_();
  var live = readLive_();
  if (!live || !live.open || live.meetingId !== t.meetingId) return fail_('notOpen');
  var cands = loadCandidates_(), req = readIReq_(), byKey = {};
  positionsCached_().forEach(function (p) { byKey[p.key] = p; });
  var m = memberById_(t.memberId);
  var incumbent = (m ? incumbentsOf_(m, cands) : []).filter(function (c) { return byKey[c.posKey]; }).map(function (c) {
    var p = byKey[c.posKey];
    return { id: c.id, key: p.key, lista: p.lista, es: p.es, en: p.en, name: c.name, state: c.status, answer: req[c.id] ? req[c.id].a : '' };
  });
  if (!cfg.nominations_on_phone) return { ok: true, on: false, positions: [], pool: [], mine: {}, incumbent: incumbent };
  var closed = live.nomClosed || [];
  var elected = electedNow_();
  var poolRaw = nominationPool_(), declined = declinedIncumbents_(cands, req);
  var positions = positionsCached_().filter(function (p) { return (p.who === 'all' || p.who === t.group) && closed.indexOf(p.key) < 0; }).map(function (p) {
    var dl = declined[p.key];
    if (!dl) return p;
    var q = JSON.parse(JSON.stringify(p));
    q.no = poolRaw.filter(function (x) { var xt = nameKeyTokens_(x.n); return dl.some(function (nm) { return isPerson_(nm, xt); }); }).map(function (x) { return x.n; });   // said no to running again
    return q;
  });
  var pool = poolRaw.map(function (x) {
    var hits = elected.scope === 'off' ? [] : (elected.map[proposalKey_(x.n)] || []).filter(function (h) { return ruleApplies_(elected, h.lista); });
    return { n: x.n, g: x.g, y: x.y, e: hits.map(function (h) { return elected.scope === 'all' ? '*' : h.lista; }) };   // e: lists where this person already won
  });
  var mine = {};
  try { mine = (JSON.parse(props_().getProperty(nomKey_(t)) || '{}').p) || {}; } catch (e) { mine = {}; }
  return { ok: true, on: true, positions: positions, pool: pool, mine: mine, incumbent: incumbent };
}

// No lock: each member's nominations live under their own scrambled key.
// picks: { positionKey: name, or '' for Nadie }. Only the positions sent change; only names from the member
// list, only open positions they vote on. Returns what this call accepted.
function voterSaveNominations(token, picks) {
  var t = verifyToken_(token);
  if (!t) return fail_('sessionExpired');
  var live = readLive_();
  if (!live || !live.open || live.meetingId !== t.meetingId) return fail_('notOpen');
  if (live.kicked && live.kicked.indexOf(t.memberId) >= 0) return fail_('removed');
  if (!readConfig_().nominations_on_phone) return fail_('notOpen');
  var closed = live.nomClosed || [], byKey = {}, byName = {};
  positionsCached_().forEach(function (p) { byKey[p.key] = p; });
  nominationPool_().forEach(function (x) { byName[x.n] = x; });
  var P = props_(), key = nomKey_(t), doc = {}, elected = electedNow_(), saved = {}, declined = declinedIncumbents_(loadCandidates_(), readIReq_());
  try { doc = (JSON.parse(P.getProperty(key) || '{}').p) || {}; } catch (e) { doc = {}; }
  Object.keys(picks && typeof picks === 'object' ? picks : {}).forEach(function (k) {
    var p = byKey[k], name = String(picks[k] || ''), x = byName[name];
    if (!p || closed.indexOf(k) >= 0 || !(p.who === 'all' || p.who === t.group)) return;
    if (doc[k]) return;                                     // already sent: a nomination cannot be changed
    if (!name) return;                                      // Nadie / No sé: nothing to send
    if (!x || !nomEligible_(x, p.who) || takenFor_(p, name, elected)) return;
    if ((declined[k] || []).some(function (nm) { return isPerson_(nm, nameKeyTokens_(name)); })) return;   // that incumbent said no
    doc[k] = name; saved[k] = name;
  });
  P.setProperty(key, JSON.stringify({ p: doc }));
  return { ok: true, saved: saved, mine: doc };
}

// Code holders: how many people nominated for each open position, and the top names (counts never go to phones).
function nominationCounts_(all, closed) {
  var out = {};
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('PN_') !== 0) return;
    var doc; try { doc = JSON.parse(all[k]); } catch (e) { return; }
    Object.keys((doc && doc.p) || {}).forEach(function (pk) {
      if (closed.indexOf(pk) >= 0) return;
      var name = doc.p[pk], key = proposalKey_(name);
      if (!key) return;
      var o = out[pk] = out[pk] || { people: 0, by: {} };
      o.people++;
      o.by[key] = o.by[key] || { name: name, count: 0 };
      o.by[key].count++;
    });
  });
  Object.keys(out).forEach(function (pk) {
    out[pk] = { people: out[pk].people, top: Object.keys(out[pk].by).map(function (k) { return out[pk].by[k]; }).sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); }).slice(0, 12) };
  });
  return out;
}
// True while a position still has phone nominations nobody has closed (its vote must wait).
function nominationsWaiting_(posKey, live) {
  if (!readConfig_().nominations_on_phone) return false;
  if (live && (live.nomClosed || []).indexOf(posKey) >= 0) return false;
  var all = props_().getProperties();
  return Object.keys(all).some(function (k) {
    if (k.indexOf('PN_') !== 0) return false;
    try { var doc = JSON.parse(all[k]); return !!(doc && doc.p && doc.p[posKey]); } catch (e) { return false; }
  });
}

// A leader closes nominations for one position: every name nominated (at least min_nominations times)
// becomes "Por confirmar"; leaders ask each person, Acepta / No acepta, then the vote.
function staffCloseNominations(token, posKey) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'candidates')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') return fail_('roundRunning');
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var closed = (live && live.nomClosed) || [];
    if (closed.indexOf(p.key) >= 0) return fail_('nominationsClosed');
    var min = readConfig_().min_nominations, all = P.getProperties(), groups = {}, order = [], low = [];
    Object.keys(all).forEach(function (k) {
      if (k.indexOf('PN_') !== 0) return;
      var doc; try { doc = JSON.parse(all[k]); } catch (e) { return; }
      var name = doc && doc.p && doc.p[p.key], key = name && proposalKey_(name);
      if (!key) return;
      if (!groups[key]) { groups[key] = { name: name, count: 0 }; order.push(key); }
      groups[key].count++;
    });
    order = order.filter(function (k) { if (groups[k].count >= min) return true; low.push(groups[k].name); return false; });
    var merged = mergeProposed_(p, groups, order, s.who);
    var n = (Number(P.getProperty('ROUND_SEQ')) || 0) + 1, now = Date.now();
    var r = { id: 'N' + n, kind: 'nominate', source: 'phones', posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats,
      candidates: [], carry: [], tieOf: null, startedAt: now, endsAt: now, seconds: 0, status: 'closed', by: s.who };
    var next = carry_({ meetingId: meeting.id, open: true, round: r, show: null });
    next.nomClosed = (next.nomClosed || []).concat([p.key]);
    next.nominees = candidatesFor_(p, loadCandidates_(), loadMembers_(), merged.elected).filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
    var w = { ROUND_SEQ: String(n) };
    w['NOM_' + r.id] = JSON.stringify({ id: r.id, kind: 'nominate', source: 'phones', posKey: p.key, lista: p.lista, es: p.es, en: p.en, names: merged.names, closedAt: now, by: s.who });
    P.setProperties(w);
    writeLive_(next);
    log_(s.who, 'Closed phone nominations ' + r.id, p.lista + ' · ' + p.es + ': ' + merged.names.map(function (x) { return x.name + ' (' + x.count + ')'; }).join(', ') +
      (low.length ? ' · below the minimum: ' + low.join(', ') : '') + (merged.skipped.length ? ' · skipped, already elected: ' + merged.skipped.join(', ') : ''));
    return { ok: true, names: merged.names, below: low };
  });
}

function staffAddTime(token, seconds) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var live = readLive_();
    if (!live || !live.round || live.round.status !== 'open') return fail_('roundClosed');
    var add = Math.max(5, Math.min(60, Number(seconds) || 15)) * 1000;
    live.round.endsAt = Math.max(live.round.endsAt, Date.now()) + add;
    writeLive_(live);
    return { ok: true, round: live.round };
  });
}

function staffStopNow(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var live = readLive_();
    if (!live || !live.round || live.round.status !== 'open') return fail_('roundClosed');
    live.round.endsAt = Math.min(live.round.endsAt, Date.now());
    writeLive_(live);
    return { ok: true, round: live.round };
  });
}

// Counts the votes once the timer (plus the short phone delay) has passed.
function staffCloseRound(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var live = readLive_();
    if (!live || !live.round) return fail_('roundClosed');
    if (live.round.status === 'closed') return { ok: true, result: JSON.parse(props_().getProperty('ROUND_' + live.round.id) || 'null') };
    if (Date.now() <= live.round.endsAt + APP.GRACE_MS + 1000) return fail_('roundRunning');
    return { ok: true, result: closeRoundNow_(s) };
  });
}

function staffShowResult(token, show) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'rounds')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var live = readLive_();
    if (!live || !live.round || live.round.status !== 'closed') return fail_('roundRunning');
    live.show = show ? winnerCard_(JSON.parse(props_().getProperty('ROUND_' + live.round.id))) : null;
    writeLive_(live);
    return { ok: true };
  });
}

function staffPublishFinal(token, publish) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'publish')) return fail_(s ? 'notAllowed' : 'staffExpired');
    props_().setProperty('FINAL_PUBLIC', publish ? '1' : '0');
    log_(s.who, publish ? 'Published final results' : 'Hid final results', '');
    return { ok: true };
  });
}

/* ------------------------------------------------------------------ */
/* Staff: room code, who is present, results by hand                   */
/* ------------------------------------------------------------------ */

// New 4-digit room code. Members already inside stay inside; new sign-ins need the new code.
// Approve every pending registration whose name is on the member list (one tap for the secretary).
function staffApproveListed(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var members = loadMembers_();
    var ok = members.filter(function (m) { return m.status === 'pending' && listCheck_(m, members, m.id).kind === 'match'; });
    if (!ok.length) return { ok: true, approved: 0 };
    var sh = sheet_(TAB.members), n = sh.getLastRow() - 1;
    var st = sh.getRange(2, MC.status, n, 1).getValues(), up = sh.getRange(2, MC.updated, n, 1).getValues(), when = s.who + ' · ' + stamp_();
    ok.forEach(function (m) { st[m.row - 2][0] = STATUS_LABEL.approved; up[m.row - 2][0] = when; });
    sh.getRange(2, MC.status, n, 1).setValues(st);
    sh.getRange(2, MC.updated, n, 1).setValues(up);
    cache_().remove('ROSTER');
    log_(s.who, 'Approved registrations on the member list', ok.map(function (m) { return m.name; }).join(', '));
    return { ok: true, approved: ok.length };
  });
}

function staffNewRoomCode(token) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'meeting')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var code;
    do { code = String(1000 + Math.floor(Math.random() * 9000)); } while (code === meeting.code);
    meeting.code = code;
    P.setProperty('MEETING', JSON.stringify(meeting));
    var live = readLive_();
    if (live) { live.codeAt = Date.now(); writeLive_(live); }   // tells the church screen to fetch the new code (the code itself never goes in the public live state)
    log_(s.who, 'Changed the room code', '');
    return { ok: true, code: code };
  });
}

// Who signed in, by name. n > 1 means the same name signed in more than once.
function staffPresent(token) {
  var s = staff_(token);
  if (!s) return fail_('staffExpired');
  var all = props_().getProperties(), live = readLive_() || {}, byId = {};
  loadMembers_().forEach(function (m) { byId[m.id] = m; });
  var present = [];
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('AT_') !== 0) return;
    var a = JSON.parse(all[k]), id = k.slice(3), m = byId[id];
    present.push({ id: id, name: m ? m.name : id, group: a.g, at: a.t, n: a.n || 1, w: a.w || 'reg' });
  });
  present.sort(function (a, b) { return a.name.localeCompare(b.name); });
  var kicked = (live.kicked || []).map(function (id) { var m = byId[id]; return { id: id, name: m ? m.name : id }; });
  return { ok: true, present: present, kicked: kicked };
}

// Take someone out of the voting: their phone signs out and that name cannot sign in again until a leader allows it.
function staffKick(token, memberId) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var id = String(memberId || '');
    if (!/^M\d+$/.test(id)) return fail_('memberNotFound');
    var live = readLive_();
    if (!live || !live.open) return fail_('notOpen');
    live.kicked = live.kicked || [];
    if (live.kicked.indexOf(id) < 0) live.kicked.push(id);
    writeLive_(live);
    props_().deleteProperty('AT_' + id);
    var m = memberById_(id);
    log_(s.who, 'Removed a sign-in', m ? m.name : id);
    return { ok: true };
  });
}

function staffAllow(token, memberId) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'members')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var id = String(memberId || '');
    var live = readLive_();
    if (!live || !live.kicked || live.kicked.indexOf(id) < 0) return { ok: true };
    live.kicked = live.kicked.filter(function (x) { return x !== id; });
    writeLive_(live);
    var m = memberById_(id);
    log_(s.who, 'Allowed a sign-in again', m ? m.name : id);
    return { ok: true };
  });
}

// Fallback if the internet fails and a position is voted by hand: the Director or Pastor records who won.
function staffManualResult(token, posKey, names) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'manual')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') return fail_('roundRunning');
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var allowed = {};
    candidatesFor_(p, loadCandidates_(), loadMembers_()).forEach(function (c) { if (c.state === 'active') allowed[c.name] = true; });
    var pick = [];
    (Array.isArray(names) ? names : []).forEach(function (n) { n = String(n); if (allowed[n] && pick.indexOf(n) < 0) pick.push(n); });
    if (!pick.length || pick.length > p.seats) return fail_('badBallot');
    var P = props_(), n = (Number(P.getProperty('ROUND_SEQ')) || 0) + 1, now = Date.now();
    var result = {
      id: 'H' + n, posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats, openSeats: p.seats,
      carry: [], tieOf: null, voters: 0, manual: true, startedAt: now, closedAt: now, by: s.who,
      rows: pick.map(function (nm) { return { name: nm, votes: 0, pct: 0, majority: false, mark: 'top' }; })
    };
    var rounds = JSON.parse(P.getProperty('ROUNDS') || '[]');
    rounds.push(result.id);
    var w = { ROUND_SEQ: String(n), ROUNDS: JSON.stringify(rounds) };
    w['ROUND_' + result.id] = JSON.stringify(result);
    P.setProperties(w);
    cache_().remove('ELECTED');
    var when = stamp_();
    appendRows_(TAB.results, pick.map(function (nm) { return [result.id + ' (a mano)', p.lista, p.es, nm, '', '', 'Electo(a) · a mano', '', when]; }));
    log_(s.who, 'Recorded a result by hand', p.lista + ' · ' + p.es + ': ' + pick.join(', '));
    return { ok: true, result: result };
  });
}

// Only candidate (or no more names than seats): no vote. After a member seconds the motion, the Pastor
// declares them elected. Phones and the church screen show the winner like any other position.
function staffDeclareElected(token, posKey) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'candidates')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var P = props_();
    var meeting = JSON.parse(P.getProperty('MEETING') || 'null');
    if (!meeting || !meeting.open) return fail_('notOpen');
    var live = readLive_();
    if (live && live.round && live.round.status === 'open') {
      if (Date.now() <= live.round.endsAt + APP.GRACE_MS + 1000) return fail_('roundRunning');
      closeRoundNow_(s);
    }
    var p = positionByKey_(posKey);
    if (!p) return fail_('positionNotFound');
    var list = candidatesFor_(p, loadCandidates_(), loadMembers_());
    if (list.some(function (c) { return c.state === 'proposed'; })) return fail_('pendingProposals');
    var names = list.filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
    if (!names.length) return fail_('noCandidates');
    if (names.length > p.seats) return fail_('needsVote');
    var n = (Number(P.getProperty('ROUND_SEQ')) || 0) + 1, now = Date.now();
    var result = {
      id: 'D' + n, posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats, openSeats: p.seats,
      carry: [], tieOf: null, voters: 0, manual: true, declared: true, startedAt: now, closedAt: now, by: s.who,
      rows: names.map(function (nm) { return { name: nm, votes: 0, pct: 0, majority: false, mark: 'top' }; })
    };
    var round = { id: result.id, kind: 'declare', posKey: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats,
      candidates: names, carry: [], tieOf: null, startedAt: now, endsAt: now, seconds: 0, status: 'closed', by: s.who };
    var rounds = JSON.parse(P.getProperty('ROUNDS') || '[]');
    rounds.push(result.id);
    var w = { ROUND_SEQ: String(n), ROUNDS: JSON.stringify(rounds) };
    w['ROUND_' + result.id] = JSON.stringify(result);
    P.setProperties(w);
    var next = carry_({ meetingId: meeting.id, open: true, round: round, show: winnerCard_(result) });
    next.nomClosed = (next.nomClosed || []).filter(function (k) { return k !== p.key; }).concat([p.key]);
    writeLive_(next);
    cache_().remove('ELECTED');
    var when = stamp_();
    appendRows_(TAB.results, names.map(function (nm) { return [result.id + ' (moción secundada)', p.lista, p.es, nm, '', '', 'Electo(a) · único candidato', '', when]; }));
    log_(s.who, 'Declared elected (only candidate, seconded motion)', p.lista + ' · ' + p.es + ': ' + names.join(', '));
    return { ok: true, result: result };
  });
}

function staffReset(token, confirmText) {
  return withLock_(function () {
    var s = staff_(token);
    if (!can_(s, 'final')) return fail_(s ? 'notAllowed' : 'staffExpired');
    var word = String(confirmText || '').trim().toUpperCase();
    if (word !== 'RESET' && word !== 'BORRAR') return fail_('confirmWord');
    var P = props_();
    var all = P.getProperties();
    var keep = {};
    Object.keys(all).forEach(function (k) {
      if (/^(RV_|ROUND_|AT_|F_|NM_|NOM_|PN_|CI_|IREQ$)/.test(k)) return;
      if (/^(MEETING|ROUNDS|ROUND_SEQ|FINAL_PUBLIC|LIVE)$/.test(k)) return;
      keep[k] = all[k];
    });
    P.setProperties(keep, true);
    cache_().remove('LIVE');
    cache_().remove('ELECTED');
    [TAB.results, TAB.ballots, TAB.attendance].forEach(function (name) {
      var sh = ss_().getSheetByName(name);
      if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, sh.getLastColumn())).clearContent();
    });
    log_(s.who, 'RESET the voting', 'Rounds, votes, attendance and lockouts erased; members and candidates kept');
    return { ok: true };
  });
}

/* ------------------------------------------------------------------ */
/* One-time setup (run from the editor)                                */
/* ------------------------------------------------------------------ */

function setup() {
  var ss = ss_();
  ensureSheet_(ss, TAB.config, ['Setting', 'Value', 'What it does / Qué hace'], [
    ['church_name', 'ICP Clermont', 'Church name shown at the top of the page'],
    ['title_es', 'Elección de Líderes', 'Election title in Spanish'],
    ['title_en', 'Leader Election', 'Election title in English'],
    ['default_language', 'es', 'es or en: the language the pages open in'],
    ['registration_open', 'Sí', 'Sí = members can register and update; No = registration closed'],
    ['seconds_per_position', 30, 'Seconds members have to vote on each position'],
    ['seconds_for_proposals', 30, 'Seconds members have to propose names for a position'],
    ['one_position_per_person', 'lista', 'lista = someone elected in a list (e.g. Caballeros) leaves the other positions of that list; a list name such as Junta (or Junta, Caballeros) = only in those lists; todas = leaves every other position; no = off'],
    ['nominations_on_phone', 'Sí', 'Sí = after signing in, members nominate one name per position from the member list; No = off'],
    ['min_nominations', 1, 'A nominated name needs at least this many nominations to be asked (Acepta / No acepta)']
  ]);
  ensureSheet_(ss, TAB.members, [
    'ID', 'Nombre completo / Full name', 'Teléfono / Phone', 'Hombre o Mujer', 'Jóvenes (Sí/No)',
    'Dirección / Address', 'Estado: Pendiente / Aprobado / Inactivo', 'Registrado / Registered',
    'Último cambio / Last change', 'Notas / Notes'
  ], [
    ['', 'EJEMPLO Ana Torres', '(352) 555-1234', 'Mujer', 'No', '123 Calle Ejemplo, Clermont FL', 'Aprobado', '', '', 'Borre las filas EJEMPLO antes de la votación real'],
    ['', 'EJEMPLO José Rivera Ortiz', '(352) 555-0042', 'Hombre', 'No', '', 'Aprobado', '', '', 'Dos apellidos: "José Rivera" también funciona'],
    ['', 'EJEMPLO Daniel Colón', '(352) 555-7777', 'Hombre', 'Sí', '', 'Aprobado', '', '', 'Ejemplo de joven'],
    ['', 'EJEMPLO Luis Méndez', '(352) 555-5678', 'Hombre', 'No', '', 'Pendiente', '', '', 'Ejemplo de registro por aprobar']
  ]);
  var lists = [
    ['Caballeros', 'Hombres', [['Presidente', 'President'], ['Vicepresidente', 'Vice President'], ['Tesorero', 'Treasurer'], ['Secretario', 'Secretary']]],
    ['Damas', 'Mujeres', [['Presidenta', 'President'], ['Vicepresidenta', 'Vice President'], ['Tesorera', 'Treasurer'], ['Secretaria', 'Secretary']]],
    ['Jóvenes', 'Jóvenes', [['Presidente', 'President'], ['Vicepresidente', 'Vice President'], ['Tesorero', 'Treasurer'], ['Secretario', 'Secretary']]]
  ];
  var posRows = [];
  lists.forEach(function (l) { l[2].forEach(function (p) { posRows.push([l[0], p[0], p[1] + ' (' + l[0] + ')', l[1], 1]); }); });
  posRows.push(['General', 'Obreros', 'Church Workers', 'Todos', 4]);
  posRows.push(['General', 'Líder de los Niños', "Children's Leader", 'Todos', 1]);
  ensureSheet_(ss, TAB.positions, ['Lista', 'Puesto (español)', 'Position (English)', 'Quién vota: Todos / Hombres / Mujeres / Jóvenes', 'Vote por hasta / Vote for up to'], posRows);
  ensureSheet_(ss, TAB.candidates, ['ID', 'Lista', 'Puesto', 'Candidato(a)', 'ID de miembro', 'Origen', 'Estado: Activo / Retirado', 'Último cambio'], []);
  ensureSheet_(ss, TAB.results, ['Ronda', 'Lista', 'Puesto', 'Candidato(a)', 'Votos', '% de votantes', 'Nota', 'Votantes', 'Hora'], []);
  ensureSheet_(ss, TAB.ballots, ['Ronda', 'Lista', 'Puesto', 'Escogió (sin nombres, en orden aleatorio)'], []);
  ensureSheet_(ss, TAB.attendance, ['ID', 'Nombre', 'Grupo', 'Entró'], []);
  ensureSheet_(ss, TAB.log, ['Time', 'Who', 'Action', 'Detail'], []);
  ensureSheet_(ss, TAB.list, ['Nombre completo', 'Teléfono (opcional)', 'Hombre o Mujer (opcional)', 'Jóvenes Sí/No (opcional)'], []);
  ensureIds_();

  salt_();
  var notes = ['Setup complete. Tabs are ready.'];
  var codes = staffCodes_();
  if (codes.problem === 'pinsNotSet') notes.push('Still to do: add DIRECTOR_PIN (and PASTOR_PIN, SECRETARY_PIN, TREASURER_PIN) in Project Settings > Script properties.');
  else if (codes.problem === 'pinsSame') notes.push('Each code must be different.');
  else notes.push('Codes found for: ' + codes.list.map(function (c) { return c.who; }).join(', ') + '.');
  if (codes.short.length) notes.push('Ignored (shorter than ' + APP.PIN_MIN_LENGTH + ' digits): ' + codes.short.join(', ') + '.');
  var msg = notes.join(' ');
  console.log(msg);
  return msg;
}

/* ------------------------------------------------------------------ */
/* Internals: plumbing                                                 */
/* ------------------------------------------------------------------ */

function props_() { return PropertiesService.getScriptProperties(); }
function cache_() { return CacheService.getScriptCache(); }
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name) { return ss_().getSheetByName(name); }
function fail_(code) { return { ok: false, code: code }; }
function newId_() { return Utilities.getUuid().replace(/-/g, ''); }

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return fail_('busy');
  try { return fn(); } finally { lock.releaseLock(); }
}

function stamp_() {
  var ss = ss_();
  var tz = ss.getSpreadsheetTimeZone ? ss.getSpreadsheetTimeZone() : 'America/New_York';
  return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd h:mm a');
}

function secret_(name) {
  var C = cache_();
  var hit = C.get('SEC_' + name);
  if (hit) return hit;
  var P = props_();
  var s = P.getProperty(name);
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); P.setProperty(name, s); }
  C.put('SEC_' + name, s, 21600);
  return s;
}
function salt_() { return secret_('SALT'); }

function hex_(bytes) {
  return bytes.map(function (b) { var v = (b < 0 ? b + 256 : b).toString(16); return v.length === 1 ? '0' + v : v; }).join('');
}

function hash_(text) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt_() + '|' + text, Utilities.Charset.UTF_8)).slice(0, 32);
}

function signToken_(payload) {
  var sig = hex_(Utilities.computeHmacSha256Signature(payload, secret_('TOKEN_SECRET'))).slice(0, 40);
  return payload + '.' + sig;
}

function verifyToken_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 5) return null;
  var payload = parts.slice(0, 4).join('.');
  if (signToken_(payload) !== token) return null;
  if (Number(parts[3]) < Date.now()) return null;
  return { meetingId: parts[0], memberId: parts[1], group: parts[2] };
}

function staffCodes_() {
  var P = props_();
  var list = [], short = [], seen = {}, problem = null;
  STAFF.forEach(function (s) {
    var pin = String(P.getProperty(s.prop) || '').trim();
    if (!pin) return;
    if (pin.length < APP.PIN_MIN_LENGTH) { short.push(s.prop); return; }
    if (seen[pin]) problem = 'pinsSame';
    seen[pin] = true;
    list.push({ pin: pin, role: s.role, who: s.who });
  });
  if (!list.some(function (s) { return s.role === 'director'; })) problem = problem || 'pinsNotSet';
  return { list: list, short: short, problem: problem };
}

function staff_(token) {
  if (!token) return null;
  var raw = cache_().get('T_' + token);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}
function can_(s, what) { return !!s && CAN[what].indexOf(s.role) >= 0; }
function canList_(role) { return Object.keys(CAN).filter(function (k) { return CAN[k].indexOf(role) >= 0; }); }

function readLive_() {
  var C = cache_();
  var hit = C.get('LIVE');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* fall through */ } }
  var raw = props_().getProperty('LIVE');
  if (raw) { try { C.put('LIVE', raw, 21600); } catch (e) { /* ignore */ } }
  return raw ? JSON.parse(raw) : null;
}

// Keep the removed list and the room-code stamp when a new round replaces the live state.
function carry_(next) {
  var prev = readLive_();
  if (prev && prev.meetingId === next.meetingId) {
    if (prev.kicked) next.kicked = prev.kicked;
    if (prev.codeAt) next.codeAt = prev.codeAt;
    if (prev.nomClosed) next.nomClosed = prev.nomClosed;
    if (prev.incAt) next.incAt = prev.incAt;
  }
  return next;
}
function meetingOpen_() { var mt = JSON.parse(props_().getProperty('MEETING') || 'null'); return !!(mt && mt.open); }

// After proposals close, phones and the church screen show the confirmed candidates; this keeps that list current.
function refreshNominees_(posKey) {
  var live = readLive_(), r = live && live.round;
  if (!r || r.kind !== 'nominate' || r.status !== 'closed' || r.posKey !== posKey) return;
  var p = positionByKey_(posKey);
  if (!p) return;
  live.nominees = candidatesFor_(p, loadCandidates_(), loadMembers_()).filter(function (c) { return c.state === 'active'; }).map(function (c) { return c.name; });
  writeLive_(live);
}

function writeLive_(live) {
  live.updatedAt = Date.now();
  var raw = JSON.stringify(live);
  props_().setProperty('LIVE', raw);
  cache_().put('LIVE', raw, 21600);
}

/* ------------------------------------------------------------------ */
/* Internals: text and validation                                      */
/* ------------------------------------------------------------------ */

function foldText_(s) {
  return String(s == null ? '' : s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’‘`´.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
function nameTokens_(s) { return foldText_(s).split(' ').filter(function (t) { return t && !NAME_STOPWORDS[t]; }); }
function isSubset_(typed, tokens) { return typed.every(function (t) { return tokens.indexOf(t) >= 0; }); }

// Text typed by the public must never be read by Sheets as a formula.
function cleanCell_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (max && s.length > max) s = s.slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function phoneParts_(raw) {
  raw = String(raw == null ? '' : raw).trim();
  var d = raw.replace(/\D/g, '');
  if (d && d.length < 4 && /^\d+$/.test(raw)) d = ('0000' + d).slice(-4);
  if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
  return { digits: d, last4: d.length >= 4 ? d.slice(-4) : d };
}
function formatPhone_(d) { return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : d; }

function parseGender_(v) {
  var f = foldText_(v);
  if (/^(hombre|hombres|h|masculino|male|man|men|caballero|varon)$/.test(f)) return 'men';
  if (/^(mujer|mujeres|f|femenino|female|woman|women|dama)$/.test(f)) return 'women';
  return '';
}
function parseYes_(v) { return /^(si|s|yes|y|true|1|x)$/.test(foldText_(v)); }
function parseStatus_(v) {
  var f = foldText_(v);
  if (/^(aprobado|aprobada|approved|activo|activa|active)$/.test(f)) return 'approved';
  if (/^(pendiente|pending)$/.test(f)) return 'pending';
  if (/^(inactivo|inactiva|inactive|rechazado|rechazada|rejected)$/.test(f)) return 'inactive';
  return '';
}
function parseWho_(v) {
  var f = foldText_(v);
  if (!f || /^(todos|todas|all|everyone|general)$/.test(f)) return 'all';
  if (/^(hombres|hombre|caballeros|caballero|men)$/.test(f)) return 'men';
  if (/^(mujeres|mujer|damas|dama|women)$/.test(f)) return 'women';
  if (/^(jovenes|joven|youth)$/.test(f)) return 'youth';
  return null;
}
// Jóvenes vote only in the youth list (plus Todos); Caballeros/Damas by Hombre/Mujer.
function groupOf_(gender, youth) { return youth ? 'youth' : (gender || ''); }

// Street + apt + city + state + ZIP, as one line for the sheet. Empty when nothing was typed.
function addressFrom_(form) {
  var street = cleanCell_(form.street, 120), apt = cleanCell_(form.apt, 40), city = cleanCell_(form.city, 60);
  var state = String(form.state == null ? '' : form.state).toUpperCase().replace(/[^A-Z]/g, ''), zip = String(form.zip == null ? '' : form.zip).replace(/\D/g, '');
  if (!street && !apt && !city && !zip) return { address: '' };
  if (!/\d/.test(street) || foldText_(street).replace(/[^a-z]/g, '').length < 2) return { code: 'needStreet' };
  if (foldText_(city).replace(/[^a-z]/g, '').length < 2) return { code: 'needCity' };
  if (!/^[A-Z]{2}$/.test(state)) return { code: 'badState' };
  if (!/^\d{5}$/.test(zip.slice(0, 5)) || (zip.length !== 5 && zip.length !== 9)) return { code: 'badZip' };
  return { address: street + (apt ? ', ' + apt : '') + ', ' + city + ', ' + state + ' ' + zip.slice(0, 5) };
}

// First name, last name(s), last 4 digits. Older forms sent name + full phone (+ Hombre/Mujer, Joven): still accepted.
function personFrom_(p) {
  p = p || {};
  var first = cleanCell_(p.first, 40), last = cleanCell_(p.last, 60), split = !!(first || last);
  if (split && !nameTokens_(first).length) return { code: 'needFirst' };
  if (split && !nameTokens_(last).length) return { code: 'needLast' };
  var name = split ? (first + ' ' + last).replace(/\s+/g, ' ').trim() : cleanCell_(p.name, 80);
  var tokens = nameTokens_(name);
  if (tokens.length < 2) return { code: split ? 'needLast' : 'needFullName' };
  var typed = p.last4 != null && String(p.last4) !== '';
  var d = String(typed ? p.last4 : (p.phone || '')).replace(/\D/g, '');
  if (typed ? d.length !== 4 : d.length < 4) return { code: 'badDigits' };
  var youthSet = p.youth === true || p.youth === false || String(p.youth == null ? '' : p.youth).trim() !== '';
  return { name: name, full: tokens.join(' '), last4: d.slice(-4), gender: parseGender_(p.gender), youth: p.youth === true || parseYes_(p.youth), youthSet: youthSet };
}

// "Hna. Lucía Ferrer" -> first "Hna. Lucía", last "Ferrer" (for the update form).
function splitName_(name) {
  var w = String(name || '').trim().split(/\s+/), i = 0;
  while (i < w.length - 1 && TITLE_WORDS.test(foldText_(w[i]))) i++;
  return { first: w.slice(0, i + 1).join(' '), last: w.slice(i + 1).join(' ') };
}

function validateMember_(form, isPublic) {
  var name = cleanCell_(form.name, 80);
  var tokens = nameTokens_(name);
  if (tokens.length < 2) return { code: 'needFullName' };
  var ph = phoneParts_(form.phone);
  if (isPublic ? ph.digits.length !== 10 : !(ph.digits.length === 4 || ph.digits.length >= 10)) return { code: 'badPhone' };
  var gender = parseGender_(form.gender);
  if (!gender && isPublic) return { code: 'needGender' };
  var addr = ('street' in form || 'city' in form || 'zip' in form) ? addressFrom_(form) : { address: cleanCell_(form.address, 200) };
  if (addr.code) return { code: addr.code };
  if (isPublic && !addr.address) return { code: 'needStreet' };   // the church keeps the full address for mailing
  return {
    name: name, full: tokens.join(' '), gender: gender, youth: form.youth === true || parseYes_(form.youth),
    phone: formatPhone_(ph.digits), last4: ph.last4, address: addr.address
  };
}

/* ------------------------------------------------------------------ */
/* Internals: members                                                  */
/* ------------------------------------------------------------------ */

function loadMembers_() {
  var C = cache_();
  var hit = C.get('ROSTER');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var sh = sheet_(TAB.members);
  var out = [];
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, MC_COUNT).getDisplayValues().forEach(function (r, i) {
      var name = String(r[MC.name - 1]).trim();
      if (!name) return;
      var tokens = nameTokens_(name);
      var ph = phoneParts_(r[MC.phone - 1]);
      out.push({
        row: i + 2, id: String(r[MC.id - 1]).trim(), name: name, tokens: tokens, allTokens: foldText_(name).split(' '),
        full: tokens.join(' '), phone: String(r[MC.phone - 1]).trim(), phoneDigits: ph.digits, last4: ph.last4,
        gender: parseGender_(r[MC.gender - 1]), youth: parseYes_(r[MC.youth - 1]), youthSet: String(r[MC.youth - 1]).trim() !== '',
        address: String(r[MC.address - 1]).trim(), status: parseStatus_(r[MC.status - 1]) || 'pending',
        registered: String(r[MC.registered - 1]).trim(), updated: String(r[MC.updated - 1]).trim(),
        notes: String(r[MC.notes - 1]).trim()
      });
    });
  }
  try { C.put('ROSTER', JSON.stringify(out), APP.ROSTER_CACHE_SECONDS); } catch (e) { /* too big to cache */ }
  return out;
}

/* ------------------------------------------------------------------ */
/* The church's member list ("Lista de miembros" tab)                  */
/* ------------------------------------------------------------------ */
// Gabriel pastes the church's members here. A registration that matches one row is approved
// automatically; anything else waits for a leader. Phone, Hombre/Mujer and Jóvenes are optional,
// but when a row has them they must match too.
var LIST_NOTE = {
  match: ' · aprobado: está en la Lista de miembros', nomatch: ' · NO está en la Lista de miembros',
  ambiguous: ' · parecido a varios nombres de la Lista', used: ' · ese nombre de la Lista ya tiene un registro', nolist: ''
};
var TITLE_WORDS = /^(hno|hna|hermano|hermana|herm|sr|sra|srta|don|dona|pastor|pastora|rev|rvdo|rvda|reverendo|reverenda)$/;
function plainTokens_(tokens) { return tokens.filter(function (t) { return !TITLE_WORDS.test(t); }); }
// For the church list: a middle initial ("Pedro J. Soto") or a year tag must not stop "Pedro Juan Soto" from matching.
function listTokens_(tokens) { return plainTokens_(tokens).filter(function (t) { return t.length > 1 && !/^\d+$/.test(t); }); }

function loadList_() {
  var C = cache_();
  var hit = C.get('MLIST');
  if (hit) { try { var o = JSON.parse(hit); return o.length ? o : null; } catch (e) { /* rebuild */ } }
  var sh = sheet_(TAB.list), out = [];
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().forEach(function (r, i) {
      var name = String(r[0]).trim();
      if (!name || /^ejemplo/i.test(name)) return;
      var youthRaw = String(r[3]).trim();
      out.push({ row: i + 2, name: name, tokens: listTokens_(nameTokens_(name)), last4: phoneParts_(r[1]).last4 || '',
        gender: parseGender_(r[2]) || '', youthSet: !!youthRaw, youth: parseYes_(youthRaw) });
    });
  }
  try { C.put('MLIST', JSON.stringify(out), 60); } catch (e) { /* too big to cache */ }
  return out.length ? out : null;
}

// v: a registration or member record (full name tokens, last4, gender, youth). selfId: skip this member when looking for an earlier registration.
function listCheck_(v, members, selfId) {
  var list = loadList_();
  if (!list) return { kind: 'nolist' };
  var vt = listTokens_(String(v.full || '').split(' ').filter(Boolean));
  if (vt.length < 2) return { kind: 'nomatch' };
  var same = function (a, b) { return a.length >= 2 && b.length >= 2 && (isSubset_(a, b) || isSubset_(b, a)); };
  var hits = list.filter(function (r) {
    if (!same(r.tokens, vt)) return false;
    if (r.last4 && r.last4 !== v.last4) return false;
    if (r.gender && v.gender && r.gender !== v.gender) return false;
    if (r.youthSet && v.youthSet && r.youth !== !!v.youth) return false;
    return true;
  });
  if (hits.length !== 1) return { kind: hits.length ? 'ambiguous' : 'nomatch' };
  var row = hits[0];
  var taken = members.some(function (m) {
    return m.id !== selfId && m.status !== 'inactive' && !/^ejemplo/i.test(m.name) && same(row.tokens, listTokens_(m.tokens || [])) &&
      (!row.last4 || m.last4 === row.last4);
  });
  return { kind: taken ? 'used' : 'match', row: row.row };
}

function idsReady_() { if (loadMembers_().some(function (m) { return !m.id; })) withLock_(ensureIds_); }

// Every member gets a permanent ID (M0001...), so fixing a name or phone never breaks anything.
function ensureIds_() {
  var members = loadMembers_();
  var missing = members.filter(function (m) { return !m.id; });
  if (!missing.length) return 0;
  var sh = sheet_(TAB.members);
  var next = maxSeq_(members.map(function (m) { return m.id; }), 'M', 'LAST_MEMBER_ID');
  missing.forEach(function (m) { next++; sh.getRange(m.row, MC.id).setValue(seqId_('M', next, 'LAST_MEMBER_ID')); });
  cache_().remove('ROSTER');
  return missing.length;
}

function maxSeq_(ids, letter, prop) {
  var max = Number(props_().getProperty(prop)) || 0;
  var re = new RegExp('^' + letter + '(\\d+)$', 'i');
  ids.forEach(function (id) { var n = re.exec(id || ''); if (n) max = Math.max(max, Number(n[1])); });
  return max;
}
function seqId_(letter, n, prop) { props_().setProperty(prop, String(n)); return letter + ('0000' + n).slice(-4); }
function nextMemberId_(members) { return seqId_('M', maxSeq_(members.map(function (m) { return m.id; }), 'M', 'LAST_MEMBER_ID') + 1, 'LAST_MEMBER_ID'); }
function nextCandidateId_() { return seqId_('C', maxSeq_(loadCandidates_().map(function (c) { return c.id; }), 'C', 'LAST_CANDIDATE_ID') + 1, 'LAST_CANDIDATE_ID'); }

function appendRow_(tab, width, row) {
  var sh = sheet_(tab);
  sh.getRange(sh.getLastRow() + 1, 1, 1, width).setValues([row]);
  cache_().remove(tab === TAB.members ? 'ROSTER' : 'CANDS');
}

function memberById_(id) {
  if (!id) return null;
  var list = loadMembers_().filter(function (m) { return m.id === id; });
  return list.length ? list[0] : null;
}

// Name + last 4 digits -> one member, with lockout after repeated wrong digits.
function findMember_(name, last4) {
  var typed = nameTokens_(name);
  if (typed.length < 2) return { code: 'needFullName' };
  var digits = String(last4 == null ? '' : last4).replace(/\D/g, '');
  if (digits.length !== 4) return { code: 'badDigits' };
  ensureIds_();
  var members = loadMembers_();
  var nameHits = members.filter(function (m) { return isSubset_(typed, m.tokens); });
  if (!nameHits.length) return { code: 'notFound', nameHit: false };
  var full = typed.join(' ');
  var hits = nameHits.filter(function (m) { return m.last4 === digits; });
  var P = props_();
  if (!hits.length) {
    var exact = nameHits.filter(function (m) { return m.full === full; });
    (exact.length ? exact : nameHits).forEach(function (m) {
      P.setProperty('F_' + m.id, String((Number(P.getProperty('F_' + m.id)) || 0) + 1));
    });
    return { code: 'notFound', nameHit: true };
  }
  if (hits.length > 1) {
    var ex = hits.filter(function (m) { return m.full === full; });
    if (ex.length !== 1) return { code: 'ambiguous' };
    hits = ex;
  }
  var m = hits[0];
  if ((Number(P.getProperty('F_' + m.id)) || 0) >= APP.MAX_NAME_FAILS) return { code: 'locked' };
  if (P.getProperty('F_' + m.id)) P.deleteProperty('F_' + m.id);
  return { member: m };
}

function record_(m, all, cands) {
  return {
    id: m.id, name: m.name, phone: m.phone, gender: m.gender, youth: m.youth, address: m.address,
    status: m.status, registered: m.registered, updated: m.updated, notes: m.notes,
    present: !!all['AT_' + m.id],
    locked: (Number(all['F_' + m.id]) || 0) >= APP.MAX_NAME_FAILS,
    runFor: cands.filter(function (c) { return c.member === m.id && c.status === 'active'; }).map(function (c) { return c.posKey; })
  };
}

function rosterIssues_(members) {
  var issues = [], seen = {};
  members.forEach(function (m) {
    if (m.status === 'inactive') return;
    if (!m.last4) issues.push({ code: 'noDigits', name: m.name, row: m.row });
    else if (m.last4.length !== 4) issues.push({ code: 'badDigits', name: m.name, row: m.row });
    if (m.tokens.length < 2) issues.push({ code: 'oneWordName', name: m.name, row: m.row });
    if (/^(example|ejemplo)\b/i.test(m.name)) issues.push({ code: 'exampleRow', name: m.name, row: m.row });
    var k = m.full + '|' + m.last4;
    if (seen[k]) issues.push({ code: 'duplicate', name: m.name, row: m.row });
    seen[k] = true;
  });
  return issues;
}

/* ------------------------------------------------------------------ */
/* Internals: positions and candidates                                 */
/* ------------------------------------------------------------------ */

function readConfig_() {
  var cfg = { church_name: 'ICP Clermont', title_es: 'Elección de Líderes', title_en: 'Leader Election',
    default_language: 'es', registration_open: 'si', seconds_per_position: '30', seconds_for_proposals: '30',
    one_position_per_person: 'lista', nominations_on_phone: 'si', min_nominations: '1' };
  var sh = sheet_(TAB.config);
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(function (r) {
      var k = String(r[0]).trim();
      if (k && Object.prototype.hasOwnProperty.call(cfg, k) && String(r[1]).trim()) cfg[k] = String(r[1]).trim();
    });
  }
  cfg.default_language = cfg.default_language.toLowerCase().indexOf('en') === 0 ? 'en' : 'es';
  cfg.registration_open = /^(si|yes|y|s|true|1|abierto|open)$/.test(foldText_(cfg.registration_open));
  cfg.seconds_per_position = Math.max(5, Math.min(120, parseInt(cfg.seconds_per_position, 10) || 30));
  cfg.seconds_for_proposals = Math.max(5, Math.min(180, parseInt(cfg.seconds_for_proposals, 10) || 30));
  cfg.one_position_per_person_raw = String(cfg.one_position_per_person == null ? '' : cfg.one_position_per_person);
  var one = foldText_(cfg.one_position_per_person);
  cfg.one_position_lists = [];   // empty = every list; otherwise only these lists (e.g. "Junta")
  if (/^(no|off|apagado|desactivado)$/.test(one)) cfg.one_position_per_person = 'off';
  else if (/^(toda|todas|todo|iglesia|all|church)/.test(one)) cfg.one_position_per_person = 'all';
  else {
    cfg.one_position_per_person = 'list';
    if (one && !/^(lista|listas|list|lists|si|yes)$/.test(one)) cfg.one_position_lists = String(cfg.one_position_per_person_raw).split(/[,;]/).map(foldText_).filter(Boolean);
  }
  cfg.nominations_on_phone = !/^(no|n|false|0|off|apagado)$/.test(foldText_(cfg.nominations_on_phone));
  cfg.min_nominations = Math.max(1, Math.min(50, parseInt(cfg.min_nominations, 10) || 1));
  return cfg;
}

function posKey_(lista, puesto) { return foldText_(lista) + '|' + foldText_(puesto); }

function readPositions_() {
  var sh = sheet_(TAB.positions);
  var positions = [], seen = {}, issues = [];
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 5).getDisplayValues().forEach(function (r, i) {
      var row = i + 2;
      var lista = String(r[0]).trim() || 'General', es = String(r[1]).trim(), en = String(r[2]).trim();
      if (!es && !en) return;
      var who = parseWho_(r[3]);
      if (who === null) { issues.push({ code: 'badWho', row: row, text: String(r[3]).trim() }); who = 'all'; }
      var seatsRaw = String(r[4]).trim(), seats = parseInt(seatsRaw, 10);
      if (seatsRaw && !(seats >= 1)) issues.push({ code: 'badSeats', row: row, text: es || en });
      var key = posKey_(lista, es || en);
      if (seen[key]) { issues.push({ code: 'dupPosition', row: row, text: lista + ' · ' + (es || en) }); return; }
      seen[key] = true;
      positions.push({ key: key, lista: lista, es: es || en, en: en || es, who: who, seats: seats >= 1 ? seats : 1, row: row });
    });
  }
  if (!positions.length) issues.push({ code: 'noPositions' });
  return { positions: positions, issues: issues };
}

function positionByKey_(key) { return readPositions_().positions.filter(function (p) { return p.key === key; })[0] || null; }
function publicPosition_(p) { return { key: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats }; }

function loadCandidates_() {
  var C = cache_();
  var hit = C.get('CANDS');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var sh = sheet_(TAB.candidates);
  var out = [];
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, CC_COUNT).getDisplayValues().forEach(function (r, i) {
      var name = String(r[CC.name - 1]).trim();
      if (!name) return;
      out.push({
        row: i + 2, id: String(r[CC.id - 1]).trim(), posKey: posKey_(r[CC.lista - 1], r[CC.puesto - 1]), name: name,
        member: String(r[CC.member - 1]).trim(), source: String(r[CC.source - 1]).trim(),
        status: /^retir|^withdr|^no$|^no acepta|^declin/i.test(foldText_(r[CC.status - 1])) ? 'withdrawn' :
          (/^por confirmar|^propuest|^proposed|^pending/i.test(foldText_(r[CC.status - 1])) ? 'proposed' : 'active')
      });
    });
  }
  try { C.put('CANDS', JSON.stringify(out), APP.ROSTER_CACHE_SECONDS); } catch (e) { /* ignore */ }
  return out;
}

// state: active | withdrawn | proposed (waiting for Acepta / No acepta) | waiting (member not approved yet)
//        | taken (already elected to another position: one person, one position)
function candidatesFor_(p, cands, members, elected) {
  var byId = {};
  members.forEach(function (m) { byId[m.id] = m; });
  elected = elected || electedNow_();
  return cands.filter(function (c) { return c.posKey === p.key; }).map(function (c) {
    var m = c.member ? byId[c.member] : null;
    var name = m ? m.name : c.name;
    var took = takenFor_(p, name, elected) || (m && m.name !== c.name ? takenFor_(p, c.name, elected) : null);
    var state = took ? 'taken' : c.status === 'withdrawn' ? 'withdrawn' : c.status === 'proposed' ? 'proposed' :
      (c.member && (!m || m.status !== 'approved') ? 'waiting' : 'active');
    var out = { id: c.id, name: name, member: c.member, source: c.source, state: state };
    if (isIncumbent_(c)) out.incumbent = true;
    if (took) out.takenBy = { lista: took.lista, es: took.es, en: took.en };
    return out;
  });
}

// One person, one position. Everyone elected so far, by name, with the position they won.
// Cached for a minute; counting a position clears it.
function electedNow_() {
  var C = cache_();
  var hit = C.get('ELECTED');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var cfg1 = readConfig_(), scope = cfg1.one_position_per_person, lists = cfg1.one_position_lists || [], map = {};
  if (scope !== 'off') {
    buildSummary_(props_().getProperties()).forEach(function (p) {
      p.elected.forEach(function (name) {
        var k = proposalKey_(name);
        if (k) (map[k] = map[k] || []).push({ posKey: p.key, lista: p.lista, es: p.es, en: p.en });
      });
    });
  }
  var out = { scope: scope, map: map, lists: lists };
  try { C.put('ELECTED', JSON.stringify(out), 60); } catch (e) { /* ignore */ }
  return out;
}

// The other position this name already won (same list, or anywhere when the setting says todas), or null.
function takenFor_(p, name, elected) {
  if (!elected || elected.scope === 'off' || !ruleApplies_(elected, p.lista)) return null;
  var hits = elected.map[proposalKey_(name)] || [];
  for (var i = 0; i < hits.length; i++) {
    if (hits[i].posKey === p.key) continue;
    if (elected.scope === 'all' || foldText_(hits[i].lista) === foldText_(p.lista)) return hits[i];
  }
  return null;
}
// With "Junta" in the setting, the rule only covers that list; people can still lead several ministries.
function ruleApplies_(elected, lista) {
  return !(elected.scope === 'list' && elected.lists && elected.lists.length && elected.lists.indexOf(foldText_(lista)) < 0);
}
function sameName_(a, b) { return a.length >= 2 && b.length >= 2 && (isSubset_(a, b) || isSubset_(b, a)); }
function nameKeyTokens_(name) { return plainTokens_(nameTokens_(name)); }

/* ------------------------------------------------------------------ */
/* Incumbents (current holders, source "Actual …" in Candidatos)       */
/* ------------------------------------------------------------------ */
// They start as "Por confirmar": a code holder taps Sigue or No sigue before that position's vote.
// From their phone they may ask to stay or to be taken off; the answer is a request, a leader confirms it.
function isIncumbent_(c) { return /^actual|^current|^incumbent/i.test(String(c.source || '')); }
function readIReq_() { try { return JSON.parse(props_().getProperty('IREQ') || '{}'); } catch (e) { return {}; } }
// The people in an incumbent row. A couple row "Hno. Frank y Hna. Millie Díaz" is two people
// who share the surname: [frank diaz] and [millie diaz], so either spouse matches, even with a second surname.
function incumbentPeople_(name) {
  var parts = String(name || '').split(/\s+(?:y|&|and)\s+/i).map(nameKeyTokens_).filter(function (t) { return t.length; });
  if (parts.length !== 2) return [nameKeyTokens_(name)];
  var a = parts[0], b = parts[1];
  if (a.length === 1 && b.length >= 2) a = a.concat(b.slice(1));
  return [a, b, nameKeyTokens_(name)];
}
function isPerson_(name, tokens) { return incumbentPeople_(name).some(function (tk) { return sameName_(tk, tokens); }); }
// The incumbent rows that are this member.
function incumbentsOf_(m, cands) {
  var mt = plainTokens_(m.tokens || nameTokens_(m.name));
  return cands.filter(function (c) { return isIncumbent_(c) && isPerson_(c.name, mt); });
}
// Per position, the incumbents who said no (confirmed, or asked): they are not offered in phone nominations.
function declinedIncumbents_(cands, req) {
  var out = {};
  cands.forEach(function (c) {
    if (isIncumbent_(c) && (c.status === 'withdrawn' || (req[c.id] && req[c.id].a === 'leave'))) (out[c.posKey] = out[c.posKey] || []).push(c.name);
  });
  return out;
}
function voterIncumbentAnswer(token, candidateId, answer) {
  return withLock_(function () {
    var t = verifyToken_(token);
    if (!t) return fail_('sessionExpired');
    var live = readLive_();
    if (!live || !live.open || live.meetingId !== t.meetingId) return fail_('notOpen');
    if (live.kicked && live.kicked.indexOf(t.memberId) >= 0) return fail_('removed');
    var m = memberById_(t.memberId);
    if (!m) return fail_('sessionExpired');
    var c = incumbentsOf_(m, loadCandidates_()).filter(function (x) { return x.id === String(candidateId); })[0];
    if (!c) return fail_('notIncumbent');
    if (c.status !== 'proposed') return fail_('alreadyConfirmed');
    var a = answer === 'stay' ? 'stay' : (answer === 'leave' ? 'leave' : '');
    if (!a) return fail_('badBallot');
    var P = props_(), req = readIReq_();
    req[c.id] = { a: a, n: m.name, t: stamp_() };
    P.setProperty('IREQ', JSON.stringify(req));
    log_(m.name, 'Incumbent answer', c.name + ' (' + c.posKey + '): ' + (a === 'stay' ? 'wants to stay' : 'asks to be taken off'));
    return { ok: true, answer: a };
  });
}

function takenFail_(took) { return { ok: false, code: 'alreadyElected', takenBy: { lista: took.lista, es: took.es, en: took.en } }; }

function activeNominations_(memberId) {
  return loadCandidates_().filter(function (c) { return c.member === memberId && c.status === 'active'; }).map(function (c) { return c.posKey; });
}

// Make the member's "I want to run for" list match runFor (position keys they may run for).
function setNominations_(member, runFor, who) {
  if (!Array.isArray(runFor)) return;
  var positions = readPositions_().positions;
  var allowed = {};
  positions.forEach(function (p) { if (p.who === 'all' || p.who === member.group) allowed[p.key] = p; });
  var want = {};
  runFor.forEach(function (k) { if (allowed[k]) want[k] = true; });
  var sh = sheet_(TAB.candidates);
  var mine = loadCandidates_().filter(function (c) { return c.member === member.id; });
  mine.forEach(function (c) {
    var should = want[c.posKey] ? 'Activo' : 'Retirado';
    if ((c.status === 'active') !== !!want[c.posKey]) {
      sh.getRange(c.row, CC.status, 1, 2).setValues([[should, who + ' · ' + stamp_()]]);
    }
    delete want[c.posKey];
  });
  Object.keys(want).forEach(function (k) {
    var p = allowed[k];
    sh.getRange(sh.getLastRow() + 1, 1, 1, CC_COUNT).setValues([[nextCandidateId_(), p.lista, p.es, member.name, member.id, 'Registro', 'Activo', who + ' · ' + stamp_()]]);
    cache_().remove('CANDS');
  });
  cache_().remove('CANDS');
}

function setCandidateState_(s, candidateId, state) {
  var c = loadCandidates_().filter(function (x) { return x.id === candidateId; })[0];
  if (!c) return fail_('candidateNotFound');
  if (state === 'Activo') {
    var took = takenFor_({ key: c.posKey, lista: (positionByKey_(c.posKey) || {}).lista || c.posKey.split('|')[0] }, c.name, electedNow_());
    if (took) return takenFail_(took);
  }
  sheet_(TAB.candidates).getRange(c.row, CC.status, 1, 2).setValues([[state, s.who + ' · ' + stamp_()]]);
  cache_().remove('CANDS');
  refreshNominees_(c.posKey);
  if (isIncumbent_(c)) { var lv = readLive_(); if (lv) { lv.incAt = Date.now(); writeLive_(lv); } }   // the incumbent's phone refreshes their answer
  log_(s.who, state === 'Activo' ? (c.status === 'proposed' ? 'Accepted proposed name' : 'Restored candidate') :
    (c.status === 'proposed' ? 'Proposed name declined' : 'Withdrew candidate'), c.name + ' (' + c.id + ')');
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Internals: rounds and results                                       */
/* ------------------------------------------------------------------ */

function closeRoundNow_(s) {
  var lv = readLive_();
  if (lv && lv.round && lv.round.kind === 'nominate') return closeProposalsNow_(s);
  var P = props_();
  var all = P.getProperties();
  var live = readLive_();
  var r = live.round;
  var prefix = 'RV_' + r.id + '_';
  var votes = r.candidates.map(function () { return 0; });
  var choices = [];
  var keep = {};
  Object.keys(all).forEach(function (k) {
    if (k.indexOf(prefix) !== 0) { keep[k] = all[k]; return; }
    var picks = JSON.parse(all[k]);
    picks.forEach(function (ci) { votes[ci]++; });
    choices.push(picks.map(function (ci) { return r.candidates[ci]; }).join(', '));
  });
  var voters = choices.length;
  var rows = r.candidates.map(function (name, ci) { return { name: name, votes: votes[ci], order: ci }; });
  rows.sort(function (a, b) { return b.votes - a.votes || a.order - b.order; });
  var open = r.seats;
  var cutoff = rows[open - 1] ? rows[open - 1].votes : 0;
  var next = rows[open] ? rows[open].votes : -1;
  rows.forEach(function (x) {
    x.pct = voters ? Math.round((x.votes / voters) * 1000) / 10 : 0;
    x.majority = voters > 0 && x.votes * 2 > voters;
    x.mark = x.votes > 0 && x.votes > next ? 'top' : (x.votes > 0 && x.votes === cutoff && cutoff === next ? 'tie' : '');
    delete x.order;
  });
  var result = {
    id: r.id, posKey: r.posKey, lista: r.lista, es: r.es, en: r.en, who: r.who, seats: r.seats + r.carry.length,
    openSeats: r.seats, carry: r.carry, tieOf: r.tieOf, voters: voters, rows: rows,
    startedAt: r.startedAt, closedAt: Date.now(), by: s ? s.who : ''
  };
  for (var i = choices.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = choices[i]; choices[i] = choices[j]; choices[j] = t; }
  var rounds = JSON.parse(all.ROUNDS || '[]');
  rounds.push(r.id);
  keep['ROUND_' + r.id] = JSON.stringify(result);
  keep.ROUNDS = JSON.stringify(rounds);
  r.status = 'closed';
  live.round = r;
  live.show = winnerCard_(result);   // phones and the church screen show the winner right away
  live.updatedAt = Date.now();
  keep.LIVE = JSON.stringify(live);
  P.setProperties(keep, true);     // one write: saves the result and erases this round's scrambled vote keys
  cache_().put('LIVE', keep.LIVE, 21600);
  cache_().remove('ELECTED');

  var when = stamp_();
  var resRows = rows.map(function (x) {
    var note = x.mark === 'top' ? 'Electo(a)' : (x.mark === 'tie' ? 'EMPATE' : '');
    return [r.id + (r.tieOf ? ' (desempate)' : ''), r.lista, r.es, x.name, x.votes, x.pct + '%', note, voters, when];
  });
  if (resRows.length) appendRows_(TAB.results, resRows);
  if (choices.length) appendRows_(TAB.ballots, choices.map(function (c) { return [r.id, r.lista, r.es, c]; }));
  log_(s ? s.who : '', 'Counted ' + r.id, r.lista + ' · ' + r.es + ': ' + voters + ' voters');
  return result;
}

function appendRows_(tab, rows) {
  var sh = sheet_(tab);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

// For a counted round: who is clearly elected, who is tied for the last seats.
function tieInfo_(result) {
  var clear = result.rows.filter(function (x) { return x.mark === 'top'; }).map(function (x) { return x.name; });
  var tied = result.rows.filter(function (x) { return x.mark === 'tie'; }).map(function (x) { return x.name; });
  return { clear: clear, tied: tied, carry: result.carry.concat(clear) };
}

// What phones and the church screen receive after a position closes: the winner's name only.
// Vote counts never leave the leaders' table.
function winnerCard_(result) {
  if (!result) return null;
  var t = tieInfo_(result);
  return {
    id: result.id, posKey: result.posKey, lista: result.lista, es: result.es, en: result.en, who: result.who,
    seats: result.seats, elected: t.carry, tied: t.tied,
    state: t.tied.length ? 'tie' : (result.voters || result.manual ? 'done' : 'empty'),
    at: Date.now()   // when it went up: screens play the reveal once, only while it is fresh
  };
}

function buildSummary_(all) {
  var rounds = JSON.parse(all.ROUNDS || '[]').map(function (id) { return JSON.parse(all['ROUND_' + id] || 'null'); }).filter(Boolean);
  var byPos = {};
  rounds.forEach(function (r) { (byPos[r.posKey] = byPos[r.posKey] || []).push(r); });
  return readPositions_().positions.map(function (p) {
    var list = byPos[p.key] || [];
    var last = list[list.length - 1];
    var out = { key: p.key, lista: p.lista, es: p.es, en: p.en, who: p.who, seats: p.seats, rounds: list.length, state: 'pending', elected: [], tied: [] };
    if (last) {
      var t = tieInfo_(last);
      out.elected = t.carry;
      out.tied = t.tied;
      out.state = t.tied.length ? 'tie' : (last.voters || last.manual ? 'done' : 'empty');
      out.last = last;
    }
    return out;
  });
}

function writeAttendance_() {
  var all = props_().getProperties();
  var byId = {};
  loadMembers_().forEach(function (m) { byId[m.id] = m; });
  var rows = Object.keys(all).filter(function (k) { return k.indexOf('AT_') === 0; }).map(function (k) {
    var a = JSON.parse(all[k]);
    var m = byId[k.slice(3)];
    return [k.slice(3), m ? m.name : '', GROUP_LABEL[a.g] || a.g, a.t, HOW_LABEL[a.w || 'reg']];
  });
  var sh = sheet_(TAB.attendance);
  sh.getRange(1, 5).setValue('Cómo entró');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 5).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, 5).setValues(rows);
}

function ensureSheet_(ss, name, header, exampleRows) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (name === TAB.members) { sh.getRange('A:A').setNumberFormat('@'); sh.getRange('C:C').setNumberFormat('@'); }
    if (exampleRows.length) sh.getRange(2, 1, exampleRows.length, exampleRows[0].length).setValues(exampleRows);
  }
  return sh;
}

function log_(who, action, detail) {
  try {
    var sh = sheet_(TAB.log);
    if (sh) sh.appendRow([new Date(), who, action, detail]);
  } catch (e) { /* logging must never block voting */ }
}


/* ============================================================
 * Leader codes, created for you.
 * Run crearCodigos once from the editor (Run button). It saves four
 * random 6-digit codes (Director, Pastor, Secretario, Tesorero) in
 * Project Settings > Script properties. It never prints the codes.
 * If any leader code already exists, it changes nothing.
 * ============================================================ */
function crearCodigos() {
  var P = props_();
  var existing = STAFF.filter(function (s) { return String(P.getProperty(s.prop) || '').trim(); })
    .map(function (s) { return s.prop; });
  if (existing.length) {
    console.log('Nada cambió. Ya existen: ' + existing.join(', ') +
      '. Para cambiar uno, edítelo en Configuración del proyecto > Propiedades del script.');
    return;
  }
  var used = {}, out = {};
  STAFF.forEach(function (s) {
    var pin;
    do { pin = randomDigits_(APP.PIN_MIN_LENGTH); } while (used[pin] || weakPin_(pin));
    used[pin] = true;
    out[s.prop] = pin;
  });
  P.setProperties(out);
  var check = staffCodes_();
  if (check.list.length !== STAFF.length || check.problem) {
    throw new Error('Los códigos no se guardaron bien. Intente otra vez.');
  }
  console.log('Listo: 4 códigos de líderes guardados (Director, Pastor, Secretario, Tesorero). ' +
    'No se muestran aquí. Véalos en Configuración del proyecto > Propiedades del script.');
}

function randomDigits_(n) {
  var s = '';
  while (s.length < n) {
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid(), Utilities.Charset.UTF_8)
      .forEach(function (b) {
        var v = b < 0 ? b + 256 : b;
        if (v < 250 && s.length < n) s += String(v % 10);
      });
  }
  return s;
}

function weakPin_(pin) {
  if (/^(\d)\1+$/.test(pin)) return true;
  var up = true, down = true;
  for (var i = 1; i < pin.length; i++) {
    var d = pin.charCodeAt(i) - pin.charCodeAt(i - 1);
    if (d !== 1) up = false;
    if (d !== -1) down = false;
  }
  return up || down;
}
