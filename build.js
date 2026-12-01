/* Builds dist/Index.html: page template + stylesheet + QR library + app script + logo. */
'use strict';
const fs = require('fs');
const path = require('path');
const here = (...p) => path.join(__dirname, ...p);

const qr = fs.readFileSync(here('vendor', 'qr.min.js'), 'utf8').trim();
const logo = 'data:image/jpeg;base64,' + fs.readFileSync(here('assets', 'logo-240.jpg')).toString('base64');
let html = fs.readFileSync(here('src', 'index.src.html'), 'utf8');
for (const mark of ['/*CSS*/', '/*QR_LIB*/', '/*APP_JS*/']) if (!html.includes(mark)) throw new Error('missing ' + mark);
html = html
  .replace('/*CSS*/', () => fs.readFileSync(here('src', 'style.css'), 'utf8').trim())
  .replace('/*QR_LIB*/', () => '/* QR Code Generator for JavaScript, Copyright (c) 2009 Kazuhiko Arase, MIT license */\n' + qr)
  .replace('/*APP_JS*/', () => fs.readFileSync(here('src', 'app.js'), 'utf8'))
  .split('__LOGO__').join(logo);
fs.mkdirSync(here('dist'), { recursive: true });
fs.writeFileSync(here('dist', 'Index.html'), html);
fs.copyFileSync(here('Code.gs'), here('dist', 'Code.gs'));
console.log('built dist/Index.html', fs.statSync(here('dist', 'Index.html')).size, 'bytes');

// GitHub Pages version (docs/index.html): same page, but it starts itself from the address bar and
// calls the Apps Script through doPost (API_URL) instead of google.script.run.
const API_URL = process.env.API_URL ||
  'https://script.google.com/macros/s/AKfycbzvz9hbWL76SUvTAryARDmCfV-f-0aPhU9R7YVh18yl9VN9W_Yjoa7ZpT5njM4BxepUcQ/exec';
const BOOT_TAG = '<script>var BOOT = <?!= boot ?>;</script>';
if (!html.includes(BOOT_TAG)) throw new Error('missing boot tag');
const siteBoot = `<script>
var BOOT = (function () {
  var q = new URLSearchParams(location.search), reg = /^(registro|register)$/i;
  var page = q.get('page') === 'qr' ? (reg.test(q.get('for') || '') ? 'qrRegister' : 'qr') : (reg.test(q.get('page') || '') ? 'register' : 'vote');
  return { page: page, url: location.origin + location.pathname, api: ${JSON.stringify(API_URL)}, config: null };
})();
</script>`;
const site = html
  .replace(BOOT_TAG, () => siteBoot)
  .replace('<base target="_top">\n', '')
  .replace('<head>\n', () => '<head>\n<title>ICP Clermont · Elección de oficiales</title>\n' +
    '<meta name="robots" content="noindex, nofollow">\n<link rel="icon" href="' + logo + '">\n');
fs.mkdirSync(here('docs'), { recursive: true });
fs.writeFileSync(here('docs', 'index.html'), site);
console.log('built docs/index.html', fs.statSync(here('docs', 'index.html')).size, 'bytes');
