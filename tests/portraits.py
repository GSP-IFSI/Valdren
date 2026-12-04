# Contrôle des portraits : chaque image se charge (256 px) et quelques scènes clés, capturées en paysage téléphone (844×390).
#   python3 tests/portraits.py dist/valdren-v0.9.6.4.html captures/
import asyncio, os, sys, pathlib
from playwright.async_api import async_playwright
URL=pathlib.Path(sys.argv[1]).resolve().as_uri(); OUT=(sys.argv[2] if len(sys.argv)>2 else "captures").rstrip("/")+"/"; os.makedirs(OUT, exist_ok=True)
CHROME=os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        pg=await b.new_page(viewport={"width":844,"height":390}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "ERR_FILE_NOT_FOUND" not in m.text else None)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('#t-btns [data-ui="nouvelle"]'); await pg.wait_for_timeout(800)
        await pg.click('[data-a="orig-acad"]'); await pg.wait_for_timeout(1500)
        async def rendre(js, nom, attente=900):
            await pg.evaluate(js+"; VG.main.rendre({});"); await pg.wait_for_timeout(attente)
            info=await pg.evaluate("""()=>{const b=document.querySelector('#portrait'), i=b&&b.querySelector('img');
              return {vu:b.classList.contains('vu'), alt:i&&i.alt, w:i&&i.naturalWidth, humeur:(b.querySelector('.humeur')||{}).textContent, titre:(document.querySelector('#panneau-in h2,#panneau-in h3')||{}).textContent}}""")
            await pg.screenshot(path=OUT+nom+".png"); print(nom, info)
        # passer les écrans d'ouverture éventuels
        for _ in range(6):
            t=await pg.evaluate("S.scene.t")
            if t=="carte": break
            await pg.evaluate("MOTEUR_action('continuer'); VG.main.rendre({})"); await pg.wait_for_timeout(400)
        print('scène', await pg.evaluate("S.scene.t"))
        # 1. Tous les portraits, via l'écran d'issue
        ids=await pg.evaluate("Object.fromEntries(Object.entries(PORTRAITS).map(([k,v])=>[k,Object.keys(v)]))")
        manques=[]
        for k,exs in ids.items():
            for ex in exs:
                await pg.evaluate(f"S.scene={{t:'issue',titre:'{k} · {ex}',por:['{k}','{ex}'],cls:'mid',xp:null,texte:'Test.',appris:[]}}; VG.main.rendre({{}})")
                await pg.wait_for_timeout(120)
                r=await pg.evaluate("(()=>{const i=document.querySelector('#portrait img');return i?[i.naturalWidth,document.querySelector('#portrait .humeur').textContent]:null})()")
                if not r or r[0]!=256: manques.append((k,ex,r))
        print('portraits testés', sum(len(v) for v in ids.values()), 'problèmes', manques)
        await rendre("S.scene={t:'issue',titre:'Ysolde',por:['ysolde','amusement'],cls:'mid',xp:null,texte:'Elle vous détaille de haut en bas. « Vous êtes peut-être capable de vaincre dix hommes. Mais savez-vous lequel des dix vous ment ? »',appris:[]}", "a_issue_ysolde")
        await rendre("S.scene={t:'carte'}", "b_carte")
        await rendre("S.scene={t:'orsan'}", "c_orsan")
        await rendre("S.scene={t:'accuser',k:'aubergiste',sel:[]}", "d_accuser_mathurin")
        await rendre("S.scene={t:'accuser',sel:[]}", "d2_accuser_orsan")
        await rendre("S.espion=S.espion||{}; S.scene={t:'confront',k:'sergent'}", "e_confront_hadric")
        await rendre("S.rdv={route:'invite'}; S.scene={t:'varekNuit',st:0}", "f_varek_nuit")
        await rendre("S.scene={t:'herbo'}", "g_herbo")
        await rendre("S.pv=Math.round(pvMax()*.3); S.scene={t:'herbo'}", "g2_herbo_reproche")
        await rendre("S.scene={t:'charge'}", "h_charge")
        await rendre("S.scene={t:'issue',titre:'Darian se souvient',por:['darian','fidelite'],cls:'ok',xp:null,texte:'« Il garde ses prisonniers dans la tour basse. »',appris:[]}", "i_darian")
        # carte : ouvrir la piste d'Ysolde si elle existe
        await pg.evaluate("S.scene={t:'carte'}; VG.main.rendre({})"); await pg.wait_for_timeout(600)
        pistes=await pg.eval_on_selector_all("#carte-pistes [data-lieu]", "e=>e.map(x=>x.dataset.lieu)"); print('pistes', pistes)
        y=[p for p in pistes if 'Ysolde' in p]
        if y:
            await pg.click(f'#carte-pistes [data-lieu="{y[0]}"]'); await pg.wait_for_timeout(900)
            info=await pg.evaluate("(()=>{const b=document.querySelector('#portrait');return [b.classList.contains('vu'),(b.querySelector('img')||{}).alt]})()"); print('piste Ysolde', info)
            await pg.screenshot(path=OUT+"j_carte_ysolde.png")
        print('erreurs', errs)
        await b.close()
asyncio.run(main())
