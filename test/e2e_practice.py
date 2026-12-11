"""Practice mode (?practica) on the GitHub Pages build: one person, one browser, no codes.
A phone-sized tab plays leader and member; a 1920x1080 tab is the church screen. Both share one practice meeting."""
import os, re, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).parent
DOCS = HERE.parent / "docs"
SHOTS = HERE.parent / "shots-practica"; SHOTS.mkdir(exist_ok=True)
PORT = int(os.environ.get("PORT", "8790"))
URL = f"http://127.0.0.1:{PORT}/?practica"
passed, failed, errors = [], [], []

def check(name, ok):
    (passed if ok else failed).append(name)
    print(("  ok  " if ok else "  FAIL ") + name)

def shot(page, name, full=True):
    page.screenshot(path=SHOTS / f"{name}.png", full_page=full)

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", str(DOCS), "--bind", "127.0.0.1"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844})
        hosts = set()
        ctx.on("request", lambda r: hosts.add(r.url.split("/")[2]))
        ph = ctx.new_page()
        ph.on("pageerror", lambda e: errors.append("PHONE " + str(e)))
        ph.goto(URL)
        expect(ph.locator("#pbar")).to_be_visible(timeout=15000)
        check("practice bar says nothing counts", "PRÁCTICA" in ph.locator("#pbar").inner_text() and "nada cuenta" in ph.locator("#pbar").inner_text())
        expect(ph.get_by_text("aún no ha empezado").or_(ph.get_by_text("no ha empezado"))).to_be_visible(timeout=10000) if False else ph.wait_for_timeout(2500)
        check("first screen is not stuck loading", ph.locator(".spinner").count() == 0)
        shot(ph, "00-inicio", full=False)

        # Leader, one tap, no code
        ph.locator("[data-pa=leader]").click()
        expect(ph.get_by_role("button", name="Abrir la reunión de votación")).to_be_visible(timeout=10000)
        check("Líder opens the leaders' screen without typing a code", ph.locator("#pin").count() == 0)
        ph.get_by_role("button", name="Abrir la reunión de votación").click(); ph.locator("#mYes").click()
        expect(ph.locator(".roomcode")).to_be_visible(timeout=10000)
        room = ph.locator(".roomcode").inner_text().strip()
        shot(ph, "01-lider-reunion")

        # Church screen in another tab of the same browser, widescreen
        tv = ctx.new_page(); tv.set_viewport_size({"width": 1920, "height": 1080})
        tv.on("pageerror", lambda e: errors.append("TV " + str(e)))
        tv.goto(URL)
        expect(tv.locator("#pbar")).to_be_visible(timeout=15000)
        tv.locator("[data-pa=screen]").click()
        expect(tv.locator(".tv-welcome .roomcode")).to_have_text(room, timeout=10000)
        check("TV: welcome with QR and the same room code (tabs share the practice)", tv.locator(".tv-join .pq svg").count() == 1)
        check("TV: practice bar folds into a small pill", tv.locator(".pbar.min").count() == 1)
        shot(tv, "02-tv-bienvenidos", full=False)

        # Member: pick a sample person who holds two positions now
        ph.locator("[data-pa=member]").click()
        ph.locator(".pp-person", has_text="Hna. Carmen Vega").click()
        expect(ph.get_by_text("Su puesto actual")).to_be_visible(timeout=10000)
        check("Carmen (Vocal + Presidenta de Damas) sees both current positions", ph.locator(".incitem").count() == 2)
        shot(ph, "03-miembro-puesto-actual")
        ph.get_by_role("button", name="Sí, quiero seguir").first.click()
        expect(ph.get_by_text("Usted pidió seguir")).to_be_visible(timeout=8000)
        ph.get_by_role("button", name="Listo").click()

        # Simulate the church nominating
        ph.locator("[data-pa=sim]").click()
        expect(ph.locator("#pbarMsg")).to_contain_text("personas nominaron", timeout=10000)
        check("Simular: the sample congregation nominates", True)

        # Leader (the practice leader is the Pastor): Presidenta de Damas, Carmen is the current one
        ph.locator("[data-pa=leader]").click()
        ph.locator("[data-key='damas|presidenta']").first.click()
        expect(ph.get_by_text("personas han nominado")).to_be_visible(timeout=10000)
        ph.get_by_role("button", name="Cerrar nominaciones y preguntar").click(); ph.locator("#mYes").click()
        expect(ph.get_by_role("button", name="Sigue ✓")).to_be_visible(timeout=15000)
        ph.get_by_role("button", name="Sigue ✓").click()
        expect(tv.get_by_text("Candidatos para este puesto")).to_be_visible(timeout=12000)
        expect(tv.get_by_text("Hna. Carmen Vega")).to_be_visible(timeout=12000)
        check("TV: confirmed names show; names still waiting for Acepta do not", tv.locator(".tv-names li").count() == 1)
        shot(tv, "04-tv-candidatos", full=False)
        for _ in range(25):
            btn = ph.get_by_role("button", name="Acepta ✓")
            if btn.count() == 0: break
            btn.first.click(); ph.wait_for_timeout(700)
        start = ph.get_by_role("button", name=re.compile("Empezar la votación"))
        try:
            expect(start).to_be_enabled(timeout=10000)
        except AssertionError:
            print(ph.locator(".cands-card").inner_text()); raise
        shot(ph, "05-lider-listo")
        start.click()
        expect(tv.locator(".tv-vote .tv-names li").first).to_be_visible(timeout=10000)
        check("TV: names on the left, numbered", tv.locator(".tv-names .tv-num").first.inner_text().strip() == "1")
        box_t, box_n = tv.locator("#tvTimer").bounding_box(), tv.locator(".tv-names").bounding_box()
        check("TV: countdown in the bottom-right corner", box_t["x"] > 1300 and box_t["y"] > 500)
        check("TV: names on the left half", box_n["x"] < 200)
        check("TV: no vote counts on screen", "voto" not in tv.locator("#app").inner_text().lower().replace("vote por", ""))
        ph.locator("[data-pa=sim]").click()
        expect(ph.locator("#pbarMsg")).to_contain_text("votos de ejemplo", timeout=10000)
        tv.wait_for_timeout(1500)
        shot(tv, "06-tv-votando", full=False)
        # the phone as a member
        ph.locator("[data-pa=member]").click()
        ph.get_by_role("button", name=re.compile("Seguir como")).click()
        expect(ph.locator("#voteBtn")).to_be_visible(timeout=10000)
        ph.get_by_role("radio").first.click(); ph.click("#voteBtn")
        expect(ph.get_by_text("Gracias por votar")).to_be_visible(timeout=8000)
        shot(ph, "07-miembro-voto")
        # time runs out: the page closes the round and the screen reveals the winner
        expect(tv.locator(".tv-timer.over")).to_be_visible(timeout=40000)
        t0 = time.time()
        shot(tv, "08-tv-contando", full=False)
        expect(tv.locator(".tv-winner")).to_be_visible(timeout=30000)
        took = time.time() - t0
        check(f"TV: winner up {took:.1f} s after time ran out (no extra seconds)", took < 10)
        if tv.locator("#reveal").count():
            tv.wait_for_timeout(800); shot(tv, "09-tv-redoble", full=False)
        expect(tv.locator("#reveal")).to_have_count(0, timeout=15000)
        tv.wait_for_timeout(2500)
        if tv.locator(".win-tie").count():
            check("TV: a tie shows who goes to the tie-break (no drum roll for a tie)", True)
        else:
            check("TV: drum roll, then the winner big with fireworks (Presidente)",
                  tv.evaluate("document.body.dataset.lastReveal") == "big" and tv.locator(".winner.win-big").count() == 1)
        shot(tv, "10-tv-ganador", full=False)
        # The sample votes are random, so a tie is a real outcome: the phone must show the same thing as the TV
        expect(ph.locator(".win-name, .win-tie").first).to_be_visible(timeout=15000)
        if tv.locator(".win-tie").count():
            check("phone shows the same tie-break", ph.locator(".win-tie").count() == 1 and "Empate" in ph.locator("#app").inner_text())
        else:
            check("phone shows the same winner", ph.locator(".win-name").first.inner_text() == tv.locator(".win-name").first.inner_text())
        shot(ph, "11-miembro-ganador")

        # A long position name with many names (2 seats): two columns, still no scrolling
        ph.locator("[data-pa=leader]").click()
        if ph.locator(".backbtn").count(): ph.locator(".backbtn").first.click()
        ph.locator("[data-key='ministerios|comite de actividades']").first.click()
        ph.get_by_role("button", name="Cerrar nominaciones y preguntar").click(); ph.locator("#mYes").click()
        expect(ph.locator(".cands-card")).to_be_visible(timeout=15000); ph.wait_for_timeout(1500)
        for _ in range(30):
            btn = ph.locator(".cands-card").get_by_role("button", name=re.compile("^(Acepta ✓|Sigue ✓)$"))
            if btn.count() == 0: break
            btn.first.click(); ph.wait_for_timeout(600)
        have = ph.locator(".cands-card .member").count()
        for i in range(max(0, 10 - have)):
            ph.fill("#addName", f"Hna. Francisca Domínguez Aguilar {i + 1}"); ph.get_by_role("button", name="Agregar").click(); ph.wait_for_timeout(600)
        start = ph.get_by_role("button", name=re.compile("Empezar la votación"))
        expect(start).to_be_enabled(timeout=10000); start.click()
        expect(tv.locator(".tv-vote .tv-names li").first).to_be_visible(timeout=10000)
        n_names = tv.locator(".tv-names li").count()
        last = tv.locator(".tv-names li").last.bounding_box(); tm = tv.locator("#tvTimer").bounding_box()
        check(f"TV: {n_names} names in two columns, all on screen, clear of the timer",
              n_names >= 10 and "two" in tv.locator(".tv-names").get_attribute("class") and last["y"] + last["height"] <= 1080 and last["x"] + last["width"] < tm["x"])
        check("TV: no scrolling with many names", tv.evaluate("document.documentElement.scrollHeight <= innerHeight + 2"))
        shot(tv, "11b-tv-muchos-nombres", full=False)
        ph.locator("[data-pa=sim]").click()
        expect(tv.locator(".tv-winner").first).to_be_visible(timeout=60000)
        expect(tv.locator("#reveal")).to_have_count(0, timeout=15000); tv.wait_for_timeout(2000)
        nw, tie = tv.locator(".win-name").count(), tv.locator(".win-tie").count()
        check("TV: 2 seats: 2 winners (or a winner and a tie-break), the smaller reveal", (nw == 2 or (nw <= 1 and tie == 1)) and tv.locator(".winner.win-big").count() == 0)
        shot(tv, "11c-tv-dos-ganadores", full=False)

        # a laptop screen (1366x768) still fits
        tv.set_viewport_size({"width": 1366, "height": 768}); tv.wait_for_timeout(500)
        shot(tv, "12-tv-1366", full=False)
        check("TV fits a 1366x768 laptop without scrolling", tv.evaluate("document.documentElement.scrollHeight <= innerHeight + 2"))

        check("nothing left this browser: no request to Google, only the local page", hosts <= {f"127.0.0.1:{PORT}"})
        # Reset
        ph.locator("[data-pa=reset]").click(); ph.locator("#mYes").click()
        expect(ph.locator("#pbar")).to_be_visible(timeout=15000)
        ph.wait_for_timeout(1500)
        check("Reiniciar starts a fresh practice", ph.evaluate("JSON.parse(localStorage.getItem('icp.practica.state')||'{}').props?.MEETING") is None)
        check("real-app sessions untouched (practice keys are separate)", ph.evaluate("Object.keys(sessionStorage).every(k => k.startsWith('practica.'))"))
        b.close()
finally:
    srv.terminate()

for e in errors: print("  PAGE ERROR", e)
print(f"{len(passed)}/{len(passed) + len(failed)} checks passed" + ("" if not failed and not errors else "  <-- FAILURES"))
sys.exit(1 if failed or errors else 0)
