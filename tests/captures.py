# Captures de contrôle visuel (G-01) : mêmes scènes, plusieurs écrans, pour comparer avant / après.
#   python3 tests/captures.py dist/valdren-<version>.html captures/apres [vues] [scènes]
#   vues : liste séparée par des virgules parmi tel2, tel3, ordi, hd, tel169, pc (par défaut : les quatre premières)
#   scènes : filtre facultatif (sous-chaîne du nom de scène)
# Variable QUALITE=fixe : coupe la qualité adaptative (comparaison de la définition seule).
# Variable CAMERA=profil|heros34|ennemi34|anime : mode de caméra des combats (G-05) ; le nom des fichiers le reprend.
# Écrit aussi mesures.json : définition de la toile et temps d'image (médiane, 95e centile) par scène.
import asyncio, json, os, sys, pathlib
from playwright.async_api import async_playwright
URL = pathlib.Path(sys.argv[1]).resolve().as_uri()
OUT = (sys.argv[2] if len(sys.argv) > 2 else "captures").rstrip("/") + "/"
os.makedirs(OUT, exist_ok=True)
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
VUES = {"tel2": (844, 390, 2), "tel3": (844, 390, 3), "ordi": (1440, 900, 2), "hd": (1920, 1080, 1), "tel169": (640, 360, 3), "pc": (1280, 720, 1)}
CHOIX = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] else ["tel2", "tel3", "ordi", "hd"]
FILTRE = sys.argv[4] if len(sys.argv) > 4 else ""
QUALITE = os.environ.get("QUALITE", "auto")  # QUALITE=fixe : pas de qualité adaptative
CAMERA = os.environ.get("CAMERA", "")
SUFFIXE = "" if CAMERA in ("", "profil") else "-" + CAMERA

# (nom, code à exécuter, attente en ms). Les combats passent par les fonctions du moteur.
PREP = "S.niv=Math.max(S.niv,24); S.pv=pvMax(); S.moment=0; S.lieu='village';"
SCENES = [
    ("01-carte", "S.scene={t:'carte'}", 1400),
    ("02-village", "S.scene={t:'issue',titre:'Au village',cls:'mid',xp:null,texte:'Le Gué s’éveille.',appris:[]}", 1400),
    ("03-foret", "S.scene={t:'loup'}", 1400),
    ("04-antre-nuit", "S.moment=1; S.scene={t:'antre',e:'endormi'}", 1400),
    ("05-fort", "S.scene={t:'fort'}", 1400),
    ("06-herbo-portrait", "S.scene={t:'herbo'}", 1400),
    ("10-combat-bete", "secteur('lisiere'); if(S.scene.t!=='combat'){ S.scene={t:'carte'}; secteur('lisiere'); }", 2600),
    ("11-combat-contrat", "mission(1)", 2600),
    ("12-combat-dragon", "engager('eveille')", 2600),
    ("13-combat-varek", "defier(false)", 2600),
    ("14-combat-morghal", "S.moment=1; morghal()", 2600),
    ("15-combat-rival", "S.moment=1; duel()", 2600),
    ("16-combat-groupe", "raid()", 2600),
    ("17-combat-choix", "engager('eveille'); S.scene.c.choix='recule'", 2600),
]


async def scene(pg, nom, js, attente, vue, mesures):
    await pg.evaluate("()=>{ if(VG.combat.courant) VG.combat.quitter(); }")
    await pg.evaluate(f"()=>{{ {PREP} {js}; VG.main.rendre({{}}); }}")
    await pg.wait_for_timeout(attente)
    m = await pg.evaluate("""()=>new Promise(res=>{ const t=[]; let p=performance.now(), n=0;
        const f=now=>{ t.push(now-p); p=now; if(++n<40) requestAnimationFrame(f); else { t.sort((a,b)=>a-b);
          const c=document.getElementById('toile'); res({toile:[c.width,c.height], ratio:+VG.scene.ratio.toFixed(2), dpr:devicePixelRatio,
            mediane:+t[20].toFixed(1), p95:+t[37].toFixed(1), scene:S.scene.t, camera:(VG.reglages.get('camera')||'profil')}); } };
        requestAnimationFrame(f); })""")
    mesures[f"{vue}/{nom}{SUFFIXE}"] = m
    await pg.screenshot(path=f"{OUT}{vue}-{nom}{SUFFIXE}.png")
    # en combat : une capture au milieu d'un échange (élan du héros)
    if m["scene"] == "combat":
        await pg.evaluate("()=>{ VG.main.action('c-att'); }")  # sans attendre la fin du tour
        await pg.wait_for_timeout(260)
        await pg.screenshot(path=f"{OUT}{vue}-{nom}{SUFFIXE}-echange.png")
        for _ in range(40):
            if not await pg.evaluate("()=>VG.combat.actif()"):
                break
            await pg.wait_for_timeout(150)
    print(vue, nom, m)


async def main():
    mesures = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        for vue in CHOIX:
            w, h, dpr = VUES[vue]
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, has_touch=vue.startswith("tel"))
            pg = await ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL)
            await pg.wait_for_timeout(1000)
            await pg.evaluate("()=>{ localStorage.clear(); }")
            reg = {}
            if QUALITE != "auto":  # qualité figée : on compare la définition sans l'adaptation (le rendu logiciel de ce banc est lent)
                reg["qualite"] = QUALITE
            if CAMERA:
                reg["camera"] = CAMERA
            if reg:
                await pg.evaluate("r=>{ localStorage.setItem('valdren-graphique-reglages', JSON.stringify(r)); }", reg)
                await pg.reload(); await pg.wait_for_timeout(1000)
            await pg.click('#t-btns [data-ui="nouvelle"]')
            await pg.wait_for_timeout(500)
            await pg.click('[data-a="orig-acad"]')
            await pg.wait_for_timeout(1800)
            for _ in range(6):
                if await pg.evaluate("S.scene.t") == "carte":
                    break
                await pg.evaluate("MOTEUR_action('continuer'); VG.main.rendre({})")
                await pg.wait_for_timeout(300)
            for nom, js, attente in SCENES:
                if FILTRE and FILTRE not in nom:
                    continue
                await scene(pg, nom, js, attente, vue, mesures)
            if errs:
                print(vue, "erreurs de page :", errs[:5])
            await ctx.close()
        await b.close()
    with open(OUT + f"mesures{SUFFIXE}.json", "w", encoding="utf-8") as f:
        json.dump(mesures, f, ensure_ascii=False, indent=1)

asyncio.run(main())
