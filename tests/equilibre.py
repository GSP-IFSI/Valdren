# Équilibre : parties simulées par le moteur seul (sans rendu), pour mesurer issues, niveaux et combats.
#   python3 tests/equilibre.py dist/valdren-<version>.html [parties] [profil] [sortie.json]
# profil : « hasard » (toutes les actions au hasard) ou « tacticien » (récit au hasard ; en combat, l'intention lue
# est parée comme le conseille le jeu, sinon on observe ou on frappe ; coup désespéré dès qu'il est prêt ; fuite à bout de forces).
# Les choix de récit restent au hasard : les chiffres décrivent le système de combat et la progression, pas un vrai joueur.
import asyncio, os, sys, pathlib, json, collections, statistics as st
from playwright.async_api import async_playwright
URL = pathlib.Path(sys.argv[1]).resolve().as_uri()
N = int(sys.argv[2]) if len(sys.argv) > 2 else 100
PROFIL = sys.argv[3] if len(sys.argv) > 3 else "tacticien"
SORTIE = sys.argv[4] if len(sys.argv) > 4 else None
CHROME = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
PAS_MAX = 2500           # gestes au plus par partie
FUITE_PV = .2            # tacticien : part des PV sous laquelle il tente de fuir…
FUITE_PROBA = .6         # … avec cette probabilité

# Chaque fin de combat est relevée au passage (sans rien changer au moteur).
ESPION = """()=>{ VG.main.rendre=()=>{}; for(const f of ['finCombat','finPhase','echecBataille']){ const o=window[f]; window[f]=function(){ const c=S.scene&&S.scene.c, a=[...arguments];
  window.__iss.push({issue:typeof a[0]==='string'?a[0]:a[1], nom:c&&c.nom, cniv:c&&c.niv, hniv:S.niv, jour:S.jour, tour:c&&c.tour}); return o.apply(this,a); }; } }"""

PARTIE = """({graine, orig, profil, pasMax, fuitePv, fuiteProba})=>{ let rnd=graine; const r=()=>{ rnd=(rnd*16807)%2147483647; return rnd/2147483647; };
  window.__iss=[]; S=nouvellePartie(); MOTEUR_action(orig); let i, err=null;
  const REP={frappe:'c-def',lourd:'c-def',brise:'c-esq',feinte:'c-att',garde:'c-att'};
  for(i=0;i<pasMax;i++){ let html; try{ MOTEUR_resoudre(); html=MOTEUR_html(); }catch(e){ err='html '+S.scene.t+' : '+e.message; break; }
    if(S.fin) break;
    const d=document.createElement('div'); d.innerHTML=html;
    let acts=[...d.querySelectorAll('[data-a]:not([disabled])')].map(b=>b.dataset.a).filter(a=>!/^(rejouer|banc)/.test(a)), a=null;
    if(S.scene.t==='combat'){ const c=S.scene.c, a0=acts;
      if(profil==='tacticien'){
        if(a0.includes('c-desespere')) a='c-desespere';
        else if(S.pv<pvMax()*fuitePv&&a0.includes('c-fuir')&&r()<fuiteProba) a='c-fuir';
        else if(c&&c.pv>0&&tellVisible(c)&&REP[c.intent]) a=REP[c.intent];
        else a=r()<.5?'c-obs':'c-att';
        if(!a0.includes(a)) a=null; }           // écran de choix en plein combat : on choisit au hasard parmi ce qui est proposé
      if(!a&&profil!=='tacticien') acts=['c-att','c-def','c-esq'].concat(a0.filter(x=>x.startsWith('c-')));
    }
    if(!acts.length) acts=['continuer','retour'];
    if(!a) a=acts[Math.floor(r()*acts.length)];
    try{ MOTEUR_action(a); }catch(e){ err='action '+a+' ('+S.scene.t+') : '+e.message; break; }
  }
  return {err, gestes:i, jour:S.jour, fin:S.fin&&S.fin.type, varek:S.fin&&S.fin.varek, niv:S.niv, renom:S.renom, orig, combats:window.__iss}; }"""


def quantiles(v, qs=(.25, .5, .75, .9)):
    v = sorted(v); return [v[min(len(v) - 1, int(q * len(v)))] for q in qs]


def resume(R):
    n = len(R); print(f"{n} parties, profil « {PROFIL} »")
    print(f"erreurs du moteur : {sum(1 for x in R if x['err'])} ; parties sans fin au bout de {PAS_MAX} gestes : {sum(1 for x in R if not x['fin'])}")
    print("issues :", ", ".join(f"{k} {v}" for k, v in collections.Counter(x['fin'] for x in R).most_common()))
    for o, nom in (("orig-acad", "académicien"), ("orig-aven", "aventurier")):
        S = [x for x in R if x['orig'] == o and x['fin']]
        if not S: continue
        L = [x['niv'] for x in S]
        print(f"{nom} : niveau final p25/p50/p75/p90 {quantiles(L)}, max {max(L)} ; jour de fin médian {st.median(x['jour'] for x in S)} ; "
              f"tué par Varek {sum(1 for x in S if x['fin'] == 'mortVarek')}/{len(S)}")
        d = [(k[-1]['cniv'] - k[-1]['hniv']) for x in S for k in [[i for i in x['combats'] if (i['nom'] or '').startswith('Varek')]] if k]
        if d: print(f"   dernier duel contre Varek : écart de niveau médian {st.median(d):+}")
    I = [i for x in R for i in x['combats']]
    print("fins de combat :", dict(collections.Counter(i['issue'] for i in I)))
    b = collections.defaultdict(lambda: [0, 0]); ordre = ['≤ -5', '-4 à -1', '0 à +3', '+4 à +7', '≥ +8']
    for i in I:
        if i['issue'] in ('victoire', 'ko') and i['cniv'] is not None:
            e = i['cniv'] - i['hniv']; k = ordre[0] if e <= -5 else ordre[1] if e < 0 else ordre[2] if e <= 3 else ordre[3] if e <= 7 else ordre[4]
            b[k][0] += i['issue'] == 'victoire'; b[k][1] += 1
    print("victoires selon l'écart (niveau adverse − niveau du héros) :", " ; ".join(f"{k} : {b[k][0]}/{b[k][1]} ({b[k][0] / b[k][1]:.0%})" for k in ordre if b[k][1]))
    t = [i for i in I if i['issue'] == 'ko' and i['jour'] <= 3]
    print(f"mis à terre dans les trois premiers jours : {len(t)} fois ;", collections.Counter(i['nom'] for i in t).most_common(5))
    print("adversaires qui mettent le plus souvent à terre :", collections.Counter(i['nom'] for i in I if i['issue'] == 'ko').most_common(6))


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
        pg = await b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.evaluate(ESPION)
        R = []
        for g in range(N):
            R.append(await pg.evaluate(PARTIE, {"graine": 5000 + g * 7919, "orig": "orig-acad" if g % 2 == 0 else "orig-aven", "profil": PROFIL,
                                                "pasMax": PAS_MAX, "fuitePv": FUITE_PV, "fuiteProba": FUITE_PROBA}))
        await b.close()
    if SORTIE: json.dump(R, open(SORTIE, "w"), ensure_ascii=False)
    resume(R); print("erreurs de page :", errs[:5])
    sys.exit(1 if errs or any(x['err'] for x in R) else 0)

asyncio.run(main())
