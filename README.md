# ICP Clermont: registro y votación

Member registration and live officer voting for Iglesia Cristiana Pentecostal de Clermont.

- **Voting page:** https://gabrielortiz4.github.io/icp-clermont/
- **Registration page:** https://gabrielortiz4.github.io/icp-clermont/?page=registro
- **Registration poster (QR):** https://gabrielortiz4.github.io/icp-clermont/?page=qr&for=registro

## How it works

| Part | Where it lives | What it does |
|---|---|---|
| Page | GitHub Pages (`docs/index.html`) | What members, leaders and the church screen see |
| Server | Google Apps Script (`Code.gs`), bound to the Google Sheet "ICP Clermont Votación" | Members, candidates, timer, vote counting |
| Data | The Google Sheet + Apps Script properties | Nothing personal is stored in this repository |

The page calls the Apps Script `doPost` API without Google sign-in cookies. That is why it opens in regular
browsers, even on phones and computers signed into several Google accounts (the plain `script.google.com`
link fails there because of how Google handles multiple accounts).

**Church screen.** A leader opens *Modo pantalla* on the laptop connected to the TV. It has its own wide layout:
names numbered on the left (same numbers as on the phones), the countdown ring in the bottom-right corner, the
room code in the header, and the winner shown big. Phones keep the phone layout. No vote counts are ever on the TV.

**Practice mode.** `https://gabrielortiz4.github.io/icp-clermont/?practica` runs the real `Code.gs` inside the
browser (`docs/practica.js`, built from `test/gas-mock.js` + `Code.gs` + `src/practica-server.js`) on made-up people.
No codes to type, nothing is sent to Google, the real sheet is never touched. A bar at the bottom switches between
Líder, Miembro and Pantalla, simulates the congregation (nominations or votes) and resets. Tabs in the same browser
share one practice meeting, so a laptop can show the TV in one window and a phone-sized window in another.

The four leader codes live only in Apps Script **Project Settings > Script properties**
(`DIRECTOR_PIN`, `PASTOR_PIN`, `SECRETARY_PIN`, `TREASURER_PIN`). They are never in this repository.

## Changing the app

1. Edit `src/` (page) or `Code.gs` (server).
2. `node build.js` builds `docs/index.html` (GitHub Pages) and `dist/Index.html` + `dist/Code.gs` (Apps Script).
3. `node test/server.test.js` runs the server tests. `python3 test/e2e_live.py` runs the 5-phone browser test
   inside the Google version; `MODE=site PORT=8767 python3 test/e2e_live.py` runs it on the GitHub Pages version.
   `python3 test/e2e_practice.py` runs practice mode (phone + 1920x1080 church screen).
4. Commit `docs/index.html` with the source. GitHub Pages publishes it from `main` / `docs`.
5. If `Code.gs` or `dist/Index.html` changed, paste them into the Apps Script project and use
   **Deploy > Manage deployments > Edit > New version**. The web app address stays the same.

The `checks` workflow rebuilds the page on every push, fails if `docs/index.html` or `docs/practica.js` is out of date, and runs the server tests.

## Credits

QR codes: qrcode-generator by Kazuhiko Arase, MIT license (`vendor/LICENSE-qrcode-generator.txt`).
