# J-04 · Sauvegarde et reprise en plein combat, en paysage téléphone (844×390, écran tactile).
#   python3 tests/reprise.py dist/valdren-<version>.html [dossier-captures]
# Pour chaque type de combat : un tour joué au doigt, rechargement de la page, « Continuer » ;
# puis un tour interrompu au milieu de l'animation par un rechargement. Après chaque reprise,
# l'état du combat doit être celui que le moteur avait calculé, et le combat doit se poursuivre.
import asyncio, os, sys, pathlib, json
from playwright.async_api import async_playwright
URL = pathlib.Path(sys.argv[1]).resolve().as_uri()
OUT = (sys.argv[2].rstrip("/") + "/") if len(sys.argv) > 2 else None
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
PREP = "S.niv=Math.max(S.niv,24); S.pv=pvMax(); S.moment=0; S.lieu='village'; S.scene={t:'carte'};"
COMBATS = [
    ("bete", "const r=Math.random; let n=0; Math.random=()=>(n++===0?.95:.5); secteur('lisiere'); Math.random=r;"),
    ("contrat", "mission(1)"),
    ("varek", "defier(false)"),
    ("dragon", "engager('eveille')"),
]
ETAT = """()=>{ const c=S.scene.c||{}; return {t:S.scene.t, nom:c.nom, pv:c.pv, tour:c.tour, hpv:S.pv, chg:c.chg||0, intent:c.intent||null}; }"""


async def attendre_fin(pg):
    for _ in range(80):
        if not await pg.evaluate("()=>VG.combat.actif()"):
            return
        await pg.wait_for_timeout(150)


async def reprendre(pg):
    await pg.reload()
    await pg.wait_for_timeout(900)
    await pg.tap('#t-btns [data-ui="continuer"]')
    await pg.wait_for_timeout(1500)


async def main():
    ok = True
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 844, "height": 390}, device_scale_factor=1, has_touch=True)
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL)
        await pg.wait_for_timeout(900)
        for nom, js in COMBATS:
            await pg.evaluate("()=>localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
            await pg.tap('#t-btns [data-ui="nouvelle"]'); await pg.wait_for_timeout(400)
            await pg.tap('[data-a="orig-acad"]'); await pg.wait_for_timeout(1200)
            for _ in range(6):
                if await pg.evaluate("S.scene.t") == "carte":
                    break
                await pg.evaluate("MOTEUR_action('continuer'); VG.main.rendre({})"); await pg.wait_for_timeout(250)
            await pg.evaluate(f"()=>{{ {PREP} {js}; VG.main.rendre({{}}); }}")
            await pg.wait_for_timeout(1800)
            if await pg.evaluate("S.scene.t") != "combat":
                print(nom, ": pas de combat"); ok = False; continue
            # 1. un tour entier, puis rechargement
            await pg.tap('#c-cmd [data-a="c-att"]'); await attendre_fin(pg); await pg.wait_for_timeout(300)
            if await pg.evaluate("S.scene.t") != "combat":
                print(nom, ": combat fini en un tour, essai suivant"); continue
            a = await pg.evaluate(ETAT)
            await reprendre(pg)
            b1 = await pg.evaluate(ETAT)
            ui1 = await pg.evaluate("()=>({combat:!!VG.combat.courant, boutons:[...document.querySelectorAll('#c-cmd button:not([disabled])')].length})")
            if OUT:
                await pg.screenshot(path=f"{OUT}reprise-{nom}.png")
            r1 = a == b1 and ui1["combat"] and ui1["boutons"] >= 4
            # 2. rechargement au milieu de l'animation du tour suivant
            await pg.tap('#c-cmd [data-a="c-att"]'); await pg.wait_for_timeout(180)
            milieu = await pg.evaluate("()=>VG.combat.actif()")
            a2 = await pg.evaluate(ETAT)
            await reprendre(pg)
            b2 = await pg.evaluate(ETAT)
            r2 = a2 == b2 or (b2["t"] != "combat" and a2["t"] != "combat")
            # 3. le combat se poursuit
            r3 = True
            if b2["t"] == "combat":
                await pg.tap('#c-cmd [data-a="c-att"]'); await attendre_fin(pg)
                c3 = await pg.evaluate(ETAT)
                r3 = c3["t"] != "combat" or c3["tour"] == b2["tour"] + 1
            print(f"{nom} : reprise après un tour {'ok' if r1 else 'ÉCHEC'} ; reprise au milieu de l'animation (animation en cours : {milieu}) {'ok' if r2 else 'ÉCHEC'} ; suite du combat {'ok' if r3 else 'ÉCHEC'}")
            if not (r1 and r2 and r3):
                print("   avant :", json.dumps(a, ensure_ascii=False), "\n   après :", json.dumps(b1, ensure_ascii=False), ui1,
                      "\n   milieu, moteur :", json.dumps(a2, ensure_ascii=False), "\n   milieu, repris :", json.dumps(b2, ensure_ascii=False))
                ok = False
        print("erreurs de page :", errs[:5])
        await b.close()
    sys.exit(0 if ok and not errs else 1)

asyncio.run(main())
