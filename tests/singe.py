# Test « singe » : parties aléatoires, actions tirées parmi celles que le moteur propose.
#   python3 tests/singe.py dist/valdren-v0.9.6.4.html 24
# Demande Playwright (pip install playwright ; playwright install chromium) ou un Chrome local (CHROME=/chemin).
import asyncio, os, sys, pathlib
from playwright.async_api import async_playwright
URL=pathlib.Path(sys.argv[1]).resolve().as_uri()
CHROME=os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
JS="""async ({graine, pas, orig})=>{ let rnd=graine; const r=()=>{ rnd=(rnd*16807)%2147483647; return rnd/2147483647; };
  const erreurs=[], vus=new Set(), portraits=new Set(); S=nouvellePartie(); MOTEUR_action(orig); 
  for(let i=0;i<pas;i++){ let html;
    try{ MOTEUR_resoudre(); html=MOTEUR_html(); }catch(e){ erreurs.push('html '+S.scene.t+' : '+e.message); break; }
    vus.add(S.scene.t); (html.match(/alt="([^"]+)"/g)||[]).forEach(a=>portraits.add(a.slice(5,-1)));
    if(S.fin){ break; }
    const d=document.createElement('div'); d.innerHTML=html;
    let acts=[...d.querySelectorAll('[data-a]:not([disabled])')].map(b=>b.dataset.a).filter(a=>!/^(rejouer|banc)/.test(a));
    if(S.scene.t==='combat'){ const c=S.scene.c; acts=['c-att','c-def','c-esq'].concat(acts.filter(a=>a.startsWith('c-'))); }
    if(!acts.length) acts=['continuer','retour'];
    const a=acts[Math.floor(r()*acts.length)];
    try{ MOTEUR_action(a); }catch(e){ erreurs.push('action '+a+' ('+S.scene.t+') : '+e.message); break; }
    if(i%25===0){ try{ VG.main.rendre({}); }catch(e){ erreurs.push('rendu '+S.scene.t+' : '+e.message); } }
  }
  return {erreurs, jour:S.jour, fin:S.fin&&S.fin.type, scenes:[...vus].length, portraits:[...portraits]}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        pg=await b.new_page(viewport={"width":844,"height":390})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000)
        await pg.click('#t-btns [data-ui="nouvelle"]'); await pg.wait_for_timeout(500)
        tous=set(); nerr=0
        for g in range(int(sys.argv[2]) if len(sys.argv)>2 else 12):
            res=await pg.evaluate(JS, {"graine": 1000+g*7919, "pas": 900, "orig": "orig-acad" if g%2==0 else "orig-aven"})
            tous|=set(res["portraits"]); nerr+=len(res["erreurs"])
            print(f"partie {g+1}: jour {res['jour']}, fin {res['fin']}, {res['scenes']} types de scènes, erreurs {res['erreurs']}")
        print("portraits vus :", sorted(tous))
        print("erreurs de page :", errs[:5], "| total erreurs moteur :", nerr)
        await b.close()
        sys.exit(1 if nerr or errs else 0)
asyncio.run(main())
