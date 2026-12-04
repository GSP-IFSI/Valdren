# J-04 · Une partie complète jouée au doigt, sur téléphone en paysage (844×390, écran tactile).
#   python3 tests/partie-tel.py dist/valdren-<version>.html [graine] [dossier-captures]
# Les choix sont tirés au hasard parmi les boutons visibles, touchés en leur centre (sans défilement automatique).
# Relevés : cibles tactiles trop petites, plus petit corps de texte, éléments visibles hors de l'écran, erreurs de page.
# La chauffe et la tenue de la batterie ne se mesurent que sur un vrai téléphone.
import asyncio, os, sys, pathlib, json, random
from playwright.async_api import async_playwright
URL = pathlib.Path(sys.argv[1]).resolve().as_uri()
GRAINE = int(sys.argv[2]) if len(sys.argv) > 2 else 7
OUT = (sys.argv[3].rstrip("/") + "/") if len(sys.argv) > 3 else None
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
CIBLE_MIN = 40      # px CSS : en dessous, une cible tactile est signalée (Apple conseille 44 pt, Google 48 dp)
TEXTE_MIN = 11      # px CSS : en dessous, un texte est signalé
PAS_MAX = int(os.environ.get("PAS_MAX", 2500))

RELEVE = """([cmin, tmin])=>{ const W=innerWidth, H=innerHeight, vis=e=>{ const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05) return false; const r=e.getBoundingClientRect(); return r.width>1&&r.height>1&&r.right>0&&r.bottom>0&&r.left<W&&r.top<H; };
  const nom=e=>(e.dataset.a||e.dataset.ui||e.id||e.className||e.tagName).toString().slice(0,40);
  const btns=[...document.querySelectorAll('[data-a]:not([disabled]),[data-ui]:not([disabled])')].filter(vis);
  const petits=btns.map(e=>{ const r=e.getBoundingClientRect(); return [nom(e), Math.round(r.width), Math.round(r.height)]; }).filter(([n,w,h])=>Math.min(w,h)<cmin);
  let tpm=99, tpe=''; const textes=[];
  for (const e of document.querySelectorAll('#jeu *')) { if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) continue; if(!vis(e)) continue; const f=parseFloat(getComputedStyle(e).fontSize); if(f<tpm){ tpm=f; tpe=e.textContent.trim().slice(0,30); } if(f<tmin) textes.push([e.textContent.trim().slice(0,30), f]); }
  const hors=[...document.querySelectorAll('#panneau-in .act, #c-cmd button, .carte-pins [data-a]')].filter(e=>{ const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none') return false; const r=e.getBoundingClientRect(); return r.width>1&&(r.right>W+2||r.bottom>H+2||r.left<-2||r.top<-2) && !e.closest('#panneau-in'); }).map(nom);
  return {scene:S.scene.t, mode:VG.ui.modeCourant, petits, texteMin:[tpm,tpe], textes:textes.slice(0,5), hors}; }"""

# un bouton est « touchable » si un point de sa partie visible (centre, ou milieu de sa part dans l'écran) le désigne bien sous le doigt
CHOIX = """()=>{ const W=innerWidth, H=innerHeight, out=[];
  for (const e of document.querySelectorAll('[data-a]:not([disabled]),[data-lieu]')) { const a=e.dataset.a||('lieu:'+e.dataset.lieu); if(/^(rejouer|banc|archives|nouvelle)/.test(a)) continue; const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05) continue;
    const r=e.getBoundingClientRect(); if(r.width<2||r.height<2) continue; const x=Math.min(Math.max(r.left+r.width/2,2),W-2), y=(Math.max(r.top,0)+Math.min(r.bottom,H))/2; if(y<=0||y>=H||r.right<=0||r.left>=W) continue;
    const t=document.elementFromPoint(x,y); if(t&&(t===e||e.contains(t))) out.push({a, x, y}); }
  return out; }"""

DEFILER = """()=>{ const P=document.getElementById('panneau-in'); if(!P||P.scrollHeight<=P.clientHeight+4) return false; const fin=P.scrollTop+P.clientHeight>=P.scrollHeight-4; P.scrollTop=fin?0:P.scrollTop+P.clientHeight*.7; return true; }"""


async def main():
    rnd = random.Random(GRAINE)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 844, "height": 390}, device_scale_factor=1, has_touch=True)
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        bb = await pg.locator('#t-btns [data-ui="nouvelle"]').bounding_box(); await pg.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)
        await pg.wait_for_timeout(500)
        petits, textes, hors, scenes, tmin = {}, {}, {}, set(), [99, ""]
        cul, n, captures = 0, 0, set()
        while n < PAS_MAX:
            n += 1
            r = await pg.evaluate(RELEVE, [CIBLE_MIN, TEXTE_MIN])
            scenes.add(r["scene"])
            for x in r["petits"]: petits.setdefault(x[0], (r["scene"], x[1], x[2]))
            for x in r["textes"]: textes.setdefault(x[0], (r["scene"], x[1]))
            for x in r["hors"]: hors.setdefault(x, r["scene"])
            if r["texteMin"][0] < tmin[0]: tmin = r["texteMin"]
            if OUT and r["scene"] not in captures and len(captures) < 24:
                captures.add(r["scene"]); await pg.screenshot(path=f"{OUT}partie-{len(captures):02d}-{r['scene']}.png")
            if await pg.evaluate("()=>!!S.fin && S.scene.t==='fin'"):
                break
            # le panneau de récit défile au doigt : on le fait défiler quand rien n'est touchable, et parfois pour atteindre les choix du bas
            if rnd.random() < .3 or not await pg.evaluate(CHOIX):
                await pg.evaluate(DEFILER)
                await pg.wait_for_timeout(120)
            L = await pg.evaluate(CHOIX)
            if not L:
                cul += 1
                if cul > 6:  # rien à toucher (fondu, passage de jour) : on attend, puis on avance par le moteur
                    await pg.evaluate("()=>{ MOTEUR_action('continuer'); VG.main.rendre({}); }"); cul = 0
                await pg.wait_for_timeout(400); continue
            cul = 0
            if r["scene"] == "combat":
                pref = [x for x in L if x["a"] in ("c-att", "c-def", "c-esq", "c-obs", "c-desespere")]
                L = pref or L
                if any(x["a"] == "c-desespere" for x in L) and rnd.random() < .7:
                    L = [x for x in L if x["a"] == "c-desespere"]
            acts = [y for y in L if not y["a"].startswith("lieu:")]
            if acts and rnd.random() < .85:  # un lieu ouvert : on y agit plutôt que de rouvrir la carte
                L = acts
            x = rnd.choice(L)
            if os.environ.get("BAVARD"): print(n, r["scene"], r["mode"], x["a"], len(L))
            await pg.touchscreen.tap(x["x"], x["y"])
            if r["scene"] == "combat":
                for _ in range(60):
                    await pg.wait_for_timeout(150)
                    if not await pg.evaluate("()=>VG.combat.actif()"): break
            else:
                await pg.wait_for_timeout(350)
        fin = await pg.evaluate("()=>({jour:S.jour, fin:S.fin&&S.fin.type, scene:S.scene.t})")
        if OUT: await pg.screenshot(path=f"{OUT}partie-fin.png")
        print(f"partie : {n} gestes, jour {fin['jour']}, fin {fin['fin']}, {len(scenes)} types de scènes")
        print(f"cibles tactiles sous {CIBLE_MIN} px :", json.dumps(petits, ensure_ascii=False))
        print(f"plus petit texte : {tmin[0]} px (« {tmin[1]} ») ; textes sous {TEXTE_MIN} px :", json.dumps(textes, ensure_ascii=False))
        print("commandes hors de l'écran :", json.dumps(hors, ensure_ascii=False))
        print("erreurs de page :", errs[:5])
        await b.close()
    sys.exit(1 if errs else 0)

asyncio.run(main())
