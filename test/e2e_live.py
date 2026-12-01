"""End-to-end: registration page, leaders' console, 5 phones and a projector sharing one backend."""
import json, pathlib, re, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright, expect

HERE = pathlib.Path(__file__).parent
SHOTS = HERE.parent / ("shots" if __import__("os").environ.get("MODE", "exec") == "exec" else "shots-site"); SHOTS.mkdir(exist_ok=True)
for f in SHOTS.glob("*.png"): f.unlink()
import os
MODE = os.environ.get("MODE", "exec")          # exec = inside Google, site = GitHub Pages version
PORT = int(os.environ.get("PORT", "8766"))
BASE = f"http://localhost:{PORT}/exec" if MODE == "exec" else f"http://localhost:{PORT}/site/"
print("mode:", MODE)
srv = subprocess.Popen(["node", str(HERE / "live-server.js"), str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env={"SECS": "10", "PATH": "/usr/bin:/bin:/usr/local/bin"})
time.sleep(1.5)
errors, results = [], []

def check(name, cond):
    results.append((name, bool(cond))); print(("  ok  " if cond else "  FAIL ") + name)
def peek():
    return json.loads(urllib.request.urlopen(f"http://localhost:{PORT}/peek").read())
def shot(page, name, full=True):
    page.screenshot(path=SHOTS / f"{name}.png", full_page=full)

try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    def phone(dark=False):
        c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme="dark" if dark else "light")
        pg = c.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e) + " | " + (e.stack or "")[:300]))
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        return pg

    # ---------------- Registration page ----------------
    reg = phone()
    reg.goto(BASE + "?page=registro")
    expect(reg.get_by_role("button", name="Registrarme por primera vez")).to_be_visible()
    shot(reg, "01-registro-inicio")
    reg.get_by_role("button", name="Registrarme por primera vez").click()
    reg.fill("#rn", "Efraín Torres Vega")
    reg.fill("#rp", "(407) 555-3434")
    expect(reg.get_by_text("Escoja primero Hombre o Mujer")).to_be_visible()
    reg.locator("[data-seg=gender][data-val=men]").click()
    expect(reg.locator(".grouphead")).to_have_text(["Caballeros", "General"])
    reg.get_by_role("checkbox", name="Soy de los Jóvenes").click()
    expect(reg.locator(".grouphead")).to_have_text(["Jóvenes", "General"])
    check("typed name kept when the group changes", reg.input_value("#rn") == "Efraín Torres Vega")
    reg.get_by_role("checkbox", name="Soy de los Jóvenes").click()
    reg.locator("[data-key='caballeros|vicepresidente']").click()
    reg.locator("[data-key='general|obreros']").click()
    reg.fill("#ra", "45 Lake Ave, Minneola")
    shot(reg, "02-registro-formulario")
    reg.get_by_role("button", name="Enviar mi registro").click()
    expect(reg.get_by_text("¡Gracias! Recibimos su registro.")).to_be_visible()
    shot(reg, "03-registro-gracias")
    st = peek()
    row = [r for r in st["sheets"]["Members"] if r[1] == "Efraín Torres Vega"][0]
    check("registration saved as Pendiente with phone, group and address", row[2] == "(407) 555-3434" and row[3] == "Hombre" and row[4] == "No" and row[5] == "45 Lake Ave, Minneola" and row[6] == "Pendiente")
    cands = [r for r in st["sheets"]["Candidates"] if r[4] == row[0]]
    check("he is a candidate for Caballeros Vicepresidente and Obreros", sorted(r[2] for r in cands) == ["Obreros", "Vicepresidente"])
    # update flow
    reg.get_by_role("button", name="Listo").click()
    reg.get_by_role("button", name="Actualizar mis datos").click()
    reg.fill("#nm", "Pedro Munoz"); reg.fill("#dg", "0042")
    reg.get_by_role("button", name="Continuar").click()
    expect(reg.get_by_text("Termina en 0042")).to_be_visible()
    check("update form is prefilled with the name and group", reg.input_value("#rn") == "Pedro Muñoz" and reg.locator("[data-seg=gender][data-val=men]").get_attribute("aria-pressed") == "true")
    reg.fill("#ra", "7 Palm Ct, Clermont")
    reg.locator("[data-key='caballeros|tesorero']").click()
    shot(reg, "04-actualizar-datos")
    reg.get_by_role("button", name="Guardar cambios").click()
    expect(reg.get_by_text("No necesita hacer nada más.")).to_be_visible()
    st = peek()
    prow = [r for r in st["sheets"]["Members"] if r[1] == "Pedro Muñoz"][0]
    check("address update keeps him Aprobado", prow[5] == "7 Palm Ct, Clermont" and prow[6] == "Aprobado")

    # ---------------- Leaders open the meeting ----------------
    adm = b.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=2).new_page()
    adm.on("pageerror", lambda e: errors.append("ADMIN " + str(e) + " | " + (e.stack or "")[:300]))
    adm.goto(BASE)
    expect(adm.get_by_text("La votación no está abierta")).to_be_visible()
    adm.get_by_role("button", name="Líderes").click()
    adm.fill("#pin", "000000"); adm.click("#pinBtn")
    expect(adm.get_by_text("Código incorrecto.")).to_be_visible()
    adm.fill("#pin", "135790"); adm.click("#pinBtn")
    expect(adm.get_by_role("button", name="Abrir la reunión de votación")).to_be_visible()
    shot(adm, "05-lideres-antes")
    adm.get_by_role("button", name="Abrir la reunión de votación").click()
    adm.locator("#mYes").click()
    expect(adm.locator(".roomcode")).to_be_visible()
    room = adm.locator(".roomcode").inner_text().strip()
    check("room code shown to leaders", len(room) == 4 and room.isdigit())

    # projector (Pastor)
    proj = b.new_context(viewport={"width": 1280, "height": 720}).new_page()
    proj.on("pageerror", lambda e: errors.append("PROJ " + str(e)))
    proj.goto(BASE)
    proj.get_by_role("button", name="Líderes").click()
    proj.fill("#pin", "111222"); proj.click("#pinBtn")
    proj.get_by_role("button", name="Modo pantalla (proyector)").click()
    expect(proj.locator(".proj .roomcode")).to_have_text(room)
    check("screen tells people what to do if the link will not open", proj.get_by_text("ventana privada").count() == 1)
    shot(proj, "06-pantalla-codigo", full=False)

    # ---------------- Phones sign in ----------------
    def sign_in(pg, name, digits, group, code=room):
        pg.goto(BASE)
        expect(pg.get_by_text("Entrar a votar")).to_be_visible()
        pg.fill("#nm", name); pg.fill("#dg", digits); pg.fill("#rc", code)
        pg.locator(f"[data-seg=group][data-val={group}]").click()
        pg.click("#signBtn")
    ana, rosa, pedro, juan, daniel = phone(), phone(dark=True), phone(), phone(), phone()
    sign_in(ana, "Ana Torres", "1234", "women", code="0000" if room != "0000" else "1111")
    expect(ana.get_by_text("Ese no es el código de la sala")).to_be_visible()
    check("wrong room code refused", True)
    sign_in(ana, "Ana Torres", "1234", "women")
    sign_in(pedro, "Pedro Munoz", "0042", "women")
    expect(pedro.get_by_text("Ese grupo no coincide con su registro")).to_be_visible()
    check("a man cannot sign in as Dama", True)
    pedro.locator("[data-seg=group][data-val=men]").click(); pedro.click("#signBtn")
    sign_in(rosa, "Rosa Martinez", "9876", "women")
    sign_in(juan, "Juan Carlos Perez Rivera", "0123", "men")
    sign_in(daniel, "Daniel Colon", "7777", "youth")
    for pg in (ana, rosa, pedro, juan, daniel):
        expect(pg.get_by_text("Esperando el próximo puesto…")).to_be_visible(timeout=8000)
    shot(ana, "07-telefono-esperando")
    expect(adm.locator("#presTotal")).to_have_text("5", timeout=8000)
    check("leaders see 5 present", True)

    # ---------------- Damas: withdraw, add from floor, vote ----------------
    adm.locator("[data-key='damas|presidenta']").first.click()
    expect(adm.get_by_text("Hna. Gloria Díaz")).to_be_visible()
    adm.locator(".member", has_text="Hna. Gloria Díaz").get_by_role("button", name="Retirar").click()
    expect(adm.locator(".member", has_text="Hna. Gloria Díaz").get_by_text("Retirado")).to_be_visible()
    adm.fill("#addName", "Hna. Marta Ruiz"); adm.get_by_role("button", name="Agregar").click()
    expect(adm.locator(".member", has_text="Hna. Marta Ruiz")).to_be_visible()
    check("leaders get a list of positions, then one screen per position", adm.locator(".backbtn").count() == 1 and adm.locator(".tile").count() == 0)
    shot(adm, "08-lideres-candidatos")
    adm.get_by_role("button", name="Empezar la votación (10 s)").click()
    expect(adm.locator(".namelist li")).to_have_count(3, timeout=6000)
    check("leaders see the names in large type during the vote", adm.locator(".namelist").inner_text().count("Hna.") == 3)
    expect(ana.get_by_role("radio", name="Hna. Iris Colón")).to_be_visible(timeout=6000)
    check("withdrawn name is not on the ballot", ana.get_by_role("radio", name="Hna. Gloria Díaz").count() == 0)
    check("floor nomination is on the ballot", ana.get_by_role("radio", name="Hna. Marta Ruiz").count() == 1)
    expect(pedro.get_by_text("Esta votación es solo para Damas")).to_be_visible(timeout=6000)
    expect(daniel.get_by_text("Esta votación es solo para Damas")).to_be_visible(timeout=6000)
    ana.get_by_role("radio", name="Hna. Iris Colón").click(); ana.click("#voteBtn")
    expect(ana.get_by_text("Gracias por votar")).to_be_visible()
    shot(ana, "09-telefono-voto-enviado")
    ana.get_by_role("radio", name="Hna. Lydia Vega").click()   # taps another name but has not saved it yet
    expect(ana.get_by_text("Todavía cuenta su voto anterior")).to_be_visible()
    check("phone warns until the changed vote is saved", ana.locator("#sentOk").is_hidden())
    shot(ana, "09b-telefono-cambio-sin-guardar")
    ana.click("#voteBtn")   # saves the change
    expect(ana.get_by_text("Gracias por votar")).to_be_visible()
    check("thank-you shows again after changing the vote", ana.locator("#sentChanged").is_hidden())
    expect(rosa.get_by_role("radio", name="Hna. Lydia Vega")).to_be_visible(timeout=6000)
    rosa.get_by_role("radio", name="Hna. Lydia Vega").click(); rosa.click("#voteBtn")
    expect(rosa.get_by_text("Gracias por votar")).to_be_visible()
    shot(adm, "10-lideres-votando", full=False)
    check("church logo on the screen while voting", proj.locator("img.plogo").count() == 1)
    shot(proj, "11-pantalla-votando", full=False)
    shot(pedro, "12-telefono-no-le-toca")
    expect(adm.get_by_role("button", name="Ocultar ganador")).to_be_visible(timeout=15000)   # winner went up on its own
    expect(adm.locator(".res-row").first).to_contain_text("Hna. Lydia Vega")
    check("leaders see the tally: Lydia 2 votes", "2 votos" in adm.locator(".res-row").first.inner_text())
    shot(adm, "13-lideres-resultado")
    for pg in (proj, ana, pedro):
        expect(pg.locator(".win-name")).to_have_text(["Hna. Lydia Vega"], timeout=8000)
    check("winner shows automatically on phones and screen", True)
    check("church logo on every winner card", all(pg.locator(".winner img.win-logo").count() == 1 for pg in (proj, ana, pedro)))
    check("Damas winner says Electa", ana.locator(".win-label").inner_text().strip().lower() == "electa")
    for pg, nm in ((ana, "phone"), (pedro, "other group's phone"), (proj, "church screen")):
        txt = pg.locator("#app").inner_text()
        check(nm + " shows no vote counts", pg.locator(".res-row").count() == 0 and not re.search(r"\d+\s*votos?\b|\d%", txt))
    proj.wait_for_timeout(1500)
    shot(proj, "14-pantalla-ganador", full=False)
    for pg in (ana, proj):
        pg.locator(".winner").evaluate("el => { el.__tag = 1; }")
    ana.wait_for_timeout(24000)   # longer than the screen's 20-second full refresh
    check("phone winner card is not redrawn by polling (no flicker)", ana.locator(".winner").evaluate("el => el.__tag === 1"))
    check("church screen winner card is not redrawn by polling (no flicker)", proj.locator(".winner").evaluate("el => el.__tag === 1"))
    adm.get_by_role("button", name="Ocultar ganador").click()
    expect(ana.locator(".win-name")).to_have_count(0, timeout=8000)
    check("leaders can hide the winner", True)
    adm.get_by_role("button", name="Mostrar ganador a todos").click()
    expect(ana.locator(".win-name")).to_have_text(["Hna. Lydia Vega"], timeout=8000)
    ana.get_by_role("button", name="English").click()
    expect(ana.get_by_text("Wait for the next position.")).to_be_visible()
    check("winner label in English", ana.locator(".win-label").inner_text().strip().lower() == "elected")
    check("phone switches to English mid-meeting", ana.get_by_text("God bless you, Ana Torres").count() == 1)
    ana.get_by_role("button", name="Español").click()
    ana.wait_for_timeout(2200)   # let the entrance animation settle
    shot(ana, "15-telefono-ganador")
    st = peek()
    check("scrambled vote keys erased after counting", not any(k.startswith("RV_") for k in st["props"]))
    check("anonymous ballots saved", sorted(r[3] for r in st["sheets"]["Ballots"][1:]) == ["Hna. Lydia Vega", "Hna. Lydia Vega"])

    expect(adm.get_by_role("button", name=re.compile("Siguiente:"))).to_be_visible()
    check("after a winner, leaders get a Next position button", True)
    adm.locator(".backbtn").click()
    gold = adm.locator(".tile.done[data-key='damas|presidenta']")
    expect(gold).to_contain_text("Hna. Lydia Vega")
    check("finished position turns gold with the winner's name", "Lydia" in gold.inner_text())
    check("list shows progress", adm.get_by_text("Puestos listos: 1 de").count() == 1)
    shot(adm, "16a-lideres-lista-dorada")

    # ---------------- Caballeros: tie, then tie-break ----------------
    adm.locator("[data-key='caballeros|presidente']").first.click()
    expect(adm.get_by_role("button", name="Empezar la votación (10 s)")).to_be_enabled()
    adm.get_by_role("button", name="Empezar la votación (10 s)").click()
    for pg, nm in ((pedro, "Hno. Samuel Cruz"), (juan, "Hno. Ángel Rivera")):
        expect(pg.get_by_role("radio", name=nm)).to_be_visible(timeout=6000)
        pg.get_by_role("radio", name=nm).click(); pg.click("#voteBtn")
        expect(pg.get_by_text("Gracias por votar")).to_be_visible()
    expect(adm.get_by_role("button", name="Votación de desempate")).to_be_visible(timeout=15000)
    shot(adm, "16-lideres-empate")
    expect(proj.locator(".win-tie")).to_be_visible(timeout=8000)
    check("tie shows on the church screen without counts", not re.search(r"\d+\s*votos?\b|\d%", proj.locator("#app").inner_text()))
    proj.wait_for_timeout(1500)
    shot(proj, "16c-pantalla-empate", full=False)
    adm.get_by_role("button", name="Votación de desempate").click()
    for pg in (pedro, juan):
        expect(pg.get_by_role("radio", name="Hno. Samuel Cruz")).to_be_visible(timeout=6000)
        pg.get_by_role("radio", name="Hno. Samuel Cruz").click(); pg.click("#voteBtn")
        expect(pg.get_by_text("Gracias por votar")).to_be_visible()
    expect(adm.get_by_role("button", name="Ocultar ganador")).to_be_visible(timeout=15000)
    expect(pedro.locator(".win-name")).to_have_text(["Hno. Samuel Cruz"], timeout=8000)
    check("tie-break winner shows on phones", True)
    pedro.wait_for_timeout(2200)   # let the entrance animation settle
    shot(pedro, "16b-telefono-ganador-desempate")

    # ---------------- Obreros: everyone, up to 4 ----------------
    adm.locator(".backbtn").click()
    adm.locator("[data-key='general|obreros']").first.click()
    expect(adm.get_by_role("button", name="Empezar la votación (10 s)")).to_be_enabled()
    adm.get_by_role("button", name="Empezar la votación (10 s)").click()
    expect(daniel.get_by_role("checkbox", name="Hno. Efraín Torres")).to_be_visible(timeout=6000)
    for nm in ("Hno. Efraín Torres", "Hna. Noemí Ramos", "Hno. David Ortiz", "Hna. Carmen Ortiz", "Hno. José Santiago"):
        daniel.get_by_role("checkbox", name=nm).click()
    expect(daniel.get_by_text("Ya escogió 4")).to_be_visible()
    shot(daniel, "17-telefono-obreros")
    daniel.click("#voteBtn")
    expect(daniel.get_by_text("Gracias por votar")).to_be_visible()
    expect(adm.get_by_role("button", name="Ocultar ganador")).to_be_visible(timeout=15000)
    expect(daniel.locator(".win-name")).to_have_count(4, timeout=8000)
    check("Obreros: 4 winners shown, label Electos", daniel.locator(".win-label").inner_text().strip().lower() == "electos")
    daniel.wait_for_timeout(2200)   # let the entrance animation settle
    shot(daniel, "17b-telefono-obreros-ganadores")

    # ---------------- Results, close, publish ----------------
    adm.get_by_role("tab", name="Resultados").click()
    expect(adm.get_by_text("Hno. Samuel Cruz").first).to_be_visible()
    shot(adm, "18-lideres-resultados")
    summary = adm.locator(".member", has_text="Presidente").first.inner_text()
    check("Caballeros Presidente decided by tie-break", "Hno. Samuel Cruz" in summary)
    adm.get_by_role("tab", name="Reunión").click()
    adm.get_by_role("button", name="Cerrar la reunión").click(); adm.locator("#mYes").click()
    expect(ana.get_by_text("La reunión de votación terminó")).to_be_visible(timeout=8000)
    check("phones told the meeting ended", True)
    st = peek()
    check("attendance saved for 5 people", len([r for r in st["sheets"]["Attendance"][1:] if r[0]]) == 5)
    adm.get_by_role("tab", name="Resultados").click()
    adm.get_by_role("button", name="Publicar resultados finales a los miembros").click()
    expect(adm.get_by_text("Los miembros ven los resultados finales")).to_be_visible()
    fresh = phone(); fresh.goto(BASE)
    expect(fresh.get_by_text("Hna. Lydia Vega")).to_be_visible()
    shot(fresh, "19-publico-resultados")

    # ---------------- Members tab ----------------
    adm.get_by_role("tab", name="Miembros").click()
    expect(adm.locator(".member", has_text="Efraín Torres Vega")).to_be_visible()
    shot(adm, "20-lideres-miembros")
    adm.locator(".member", has_text="Luis Méndez").get_by_role("button", name="Aprobar").click()
    expect(adm.locator(".member", has_text="Luis Méndez")).to_have_count(0, timeout=8000)
    adm.locator(".member", has_text="Noemí Ramos").get_by_role("button", name="Editar").click()
    expect(adm.get_by_role("heading", name="Editar miembro")).to_be_visible()
    shot(adm, "21-lideres-editar")
    adm.fill("#ep", "(407) 555-2121")
    adm.locator("[data-seg=estatus][data-val=approved]").click()
    adm.get_by_role("button", name="Guardar").click()
    expect(adm.locator(".member", has_text="Noemí Ramos")).to_have_count(0, timeout=8000)
    st = peek()
    nrow = [r for r in st["sheets"]["Members"] if r[1] == "Noemí Ramos"][0]
    check("edit saved with who changed it", nrow[2] == "(407) 555-2121" and nrow[6] == "Aprobado" and nrow[8].startswith("Director ·"))

    # posters
    q = phone(); q.goto(BASE + "?page=qr&for=registro")
    expect(q.get_by_text("Escanee para registrarse")).to_be_visible()
    shot(q, "22-cartel-registro")
    b.close()
finally:
    srv.terminate()

check("no JavaScript errors", not errors)
if errors: print("\n".join(errors[:10]))
fails = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(fails)}/{len(results)} checks passed")
sys.exit(1 if fails else 0)
