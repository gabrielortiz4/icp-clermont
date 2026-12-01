/* Minimal in-memory stand-ins for the Google Apps Script services Code.gs uses.
   Works in Node (vm context) and in a browser page. Test-only. */
(function (root) {
  'use strict';
  var clock = { now: Date.now() };

  /* ---- SHA-256 (sync, for Utilities.computeDigest) ---- */
  function utf8(str) { return Array.from(new TextEncoder().encode(str)); }
  function signed(arr) { return arr.map(function (v) { return v > 127 ? v - 256 : v; }); }
  function sha256Bytes(str) { return signed(sha256Raw(utf8(str))); }
  function hmac(msg, key) {
    var k = utf8(key);
    if (k.length > 64) k = sha256Raw(k);
    while (k.length < 64) k.push(0);
    var inner = sha256Raw(k.map(function (b) { return b ^ 0x36; }).concat(utf8(msg)));
    return signed(sha256Raw(k.map(function (b) { return b ^ 0x5c; }).concat(inner)));
  }
  function sha256Raw(input) {
    var bytes = input.slice();
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var l = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    for (var s = 56; s >= 0; s -= 8) bytes.push(s >= 32 ? 0 : (l >>> s) & 0xff);
    var W = new Array(64);
    for (var o = 0; o < bytes.length; o += 64) {
      for (var i = 0; i < 16; i++) W[i] = (bytes[o + 4 * i] << 24) | (bytes[o + 4 * i + 1] << 16) | (bytes[o + 4 * i + 2] << 8) | bytes[o + 4 * i + 3];
      for (i = 16; i < 64; i++) {
        var a0 = W[i - 15], a1 = W[i - 2];
        var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3);
        var s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + W[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = [];
    H.forEach(function (x) { out.push((x >>> 24) & 0xff, (x >>> 16) & 0xff, (x >>> 8) & 0xff, x & 0xff); });
    return out;
  }

  /* ---- Spreadsheet ---- */
  function colIndex(letters) { var n = 0; for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64); return n; }
  function Sheet(name) { this.name = name; this.rows = []; this.textCols = {}; this.frozen = 0; }
  Sheet.prototype.getName = function () { return this.name; };
  Sheet.prototype.getLastRow = function () {
    for (var r = this.rows.length; r > 0; r--) if ((this.rows[r - 1] || []).some(function (v) { return v !== '' && v != null; })) return r;
    return 0;
  };
  Sheet.prototype.getLastColumn = function () { var m = 0; this.rows.forEach(function (r) { for (var c = r.length; c > 0; c--) if (r[c - 1] !== '' && r[c - 1] != null) { m = Math.max(m, c); break; } }); return m; };
  Sheet.prototype.setFrozenRows = function (n) { this.frozen = n; };
  Sheet.prototype.clearContents = function () { this.rows = []; return this; };
  Sheet.prototype.appendRow = function (vals) { var r = this.getLastRow() + 1; this.getRange(r, 1, 1, vals.length).setValues([vals]); return this; };
  Sheet.prototype.getRange = function (a, b, c, d) {
    if (typeof a === 'string') {
      var m = /^([A-Z]+):([A-Z]+)$/.exec(a);
      if (m) return new Range(this, 1, colIndex(m[1]), 1000, colIndex(m[2]) - colIndex(m[1]) + 1, true);
      throw new Error('mock: unsupported A1 ' + a);
    }
    return new Range(this, a, b, c || 1, d || 1);
  };
  Sheet.prototype.cell = function (r, c) { var row = this.rows[r - 1]; return row ? row[c - 1] : undefined; };
  Sheet.prototype.put = function (r, c, v) {
    while (this.rows.length < r) this.rows.push([]);
    var row = this.rows[r - 1];
    while (row.length < c) row.push('');
    if (this.textCols[c] && typeof v === 'number') v = String(v);
    if (!this.textCols[c] && typeof v === 'string' && /^\d+$/.test(v)) v = Number(v); // Sheets drops leading zeros
    row[c - 1] = v;
  };
  function Range(sh, r, c, nr, nc, wholeCol) { this.sh = sh; this.r = r; this.c = c; this.nr = nr; this.nc = nc; this.wholeCol = wholeCol; }
  Range.prototype.getValues = function () {
    var out = [];
    for (var i = 0; i < this.nr; i++) { var row = []; for (var j = 0; j < this.nc; j++) { var v = this.sh.cell(this.r + i, this.c + j); row.push(v == null ? '' : v); } out.push(row); }
    return out;
  };
  Range.prototype.getDisplayValues = function () {
    return this.getValues().map(function (r) { return r.map(function (v) { return v instanceof Date ? v.toISOString() : String(v); }); });
  };
  Range.prototype.setValues = function (vals) {
    if (vals.length !== this.nr || vals[0].length !== this.nc) throw new Error('mock: setValues size mismatch ' + vals.length + 'x' + vals[0].length + ' vs ' + this.nr + 'x' + this.nc);
    for (var i = 0; i < this.nr; i++) for (var j = 0; j < this.nc; j++) this.sh.put(this.r + i, this.c + j, vals[i][j]);
    return this;
  };
  Range.prototype.setValue = function (v) { this.sh.put(this.r, this.c, v); return this; };
  Range.prototype.getDisplayValue = function () { var v = this.sh.cell(this.r, this.c); return v == null ? '' : String(v); };
  Range.prototype.setFontWeight = function () { return this; };
  Range.prototype.setNumberFormat = function (f) { if (f === '@') for (var j = 0; j < this.nc; j++) this.sh.textCols[this.c + j] = true; return this; };
  Range.prototype.clearContent = function () { for (var i = 0; i < this.nr; i++) for (var j = 0; j < this.nc; j++) { var row = this.sh.rows[this.r + i - 1]; if (row && row.length >= this.c + j) row[this.c + j - 1] = ''; } return this; };

  var book = { sheets: {} };
  var SS = {
    getSheetByName: function (n) { return book.sheets[n] || null; },
    insertSheet: function (n) { book.sheets[n] = new Sheet(n); return book.sheets[n]; },
    getSpreadsheetTimeZone: function () { return 'America/New_York'; }
  };

  /* ---- Properties / Cache / Lock ---- */
  var propStore = {};
  var propOps = { n: 0 };
  var Props = {
    getProperty: function (k) { propOps.n++; return Object.prototype.hasOwnProperty.call(propStore, k) ? propStore[k] : null; },
    setProperty: function (k, v) { propOps.n++; propStore[k] = String(v); return Props; },
    getProperties: function () { propOps.n++; return Object.assign({}, propStore); },
    setProperties: function (obj, deleteAllOthers) {
      propOps.n++;
      if (deleteAllOthers) propStore = {};
      Object.keys(obj).forEach(function (k) { propStore[k] = String(obj[k]); });
      return Props;
    },
    deleteProperty: function (k) { propOps.n++; delete propStore[k]; return Props; },
    getKeys: function () { return Object.keys(propStore); }
  };
  var cacheStore = {};
  var Cache = {
    get: function (k) { var e = cacheStore[k]; if (!e) return null; if (e.exp <= clock.now) { delete cacheStore[k]; return null; } return e.v; },
    put: function (k, v, ttl) {
      if (String(v).length > 100 * 1024) throw new Error('mock: cache value too big');
      cacheStore[k] = { v: String(v), exp: clock.now + Math.min(ttl || 600, 21600) * 1000 };
    },
    remove: function (k) { delete cacheStore[k]; },
    removeAll: function (keys) { keys.forEach(function (k) { delete cacheStore[k]; }); }
  };
  var lockHeld = false;
  var Lock = {
    tryLock: function () { if (lockHeld) return false; lockHeld = true; return true; },
    releaseLock: function () { lockHeld = false; }
  };

  function uuid() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (ch) { var r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); });
  }

  root.SpreadsheetApp = { getActiveSpreadsheet: function () { return SS; } };
  root.PropertiesService = { getScriptProperties: function () { return Props; } };
  root.CacheService = { getScriptCache: function () { return Cache; } };
  root.LockService = { getScriptLock: function () { return Lock; } };
  root.Utilities = {
    DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
    computeDigest: function (alg, s) { return sha256Bytes(String(s)); },
    computeHmacSha256Signature: function (value, key) { return hmac(String(value), String(key)); },
    getUuid: uuid,
    formatDate: function (d) { return d.toISOString().replace('T', ' ').slice(0, 16); }
  };
  root.ContentService = { MimeType: { JSON: 'application/json' }, createTextOutput: function (text) {
    var o = { text: String(text), mime: 'text/plain', setMimeType: function (m) { o.mime = m; return o; }, getContent: function () { return o.text; } };
    return o;
  } };
  root.ScriptApp = { getService: function () { return { getUrl: function () { return 'https://script.google.com/macros/s/EXAMPLE-DEPLOYMENT-ID/exec'; } }; } };
  root.__mock = {
    book: book, clock: clock, propOps: propOps, props: function () { return propStore; }, cache: cacheStore,
    advance: function (sec) { clock.now += sec * 1000; },
    holdLock: function (v) { lockHeld = v; },
    sheet: function (n) { return book.sheets[n]; },
    setRows: function (n, rows) { var sh = book.sheets[n]; var keep = sh.rows[0]; sh.rows = [keep]; rows.forEach(function (r, i) { r.forEach(function (v, j) { sh.put(i + 2, j + 1, v); }); }); Cache.remove('ROSTER'); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
