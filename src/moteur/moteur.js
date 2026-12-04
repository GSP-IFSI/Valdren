
// ---------- RÈGLES (aucun accès à la page : testables seules) ----------
const JOURS=35, CAP=3, DIM=[1,.6,.35,.2], CALME=3;
const NOM_DRAGON="Azharel", NOM_CREATURE="Le Veilleur d’écorce, un Morghal";
// Morghal reste une silhouette sans nom tant que personne (Azharel) ne l'a nommé. Son niveau n'est jamais affiché tel quel.
const morghalNomme=()=>!!(S.camp&&S.camp.morghalNomme);
const creatureNom=()=>morghalNomme()?NOM_CREATURE:"La créature aux bois noirs";
const creatureCourt=()=>morghalNomme()?"Morghal":"la créature";
function impressionMorghal(){ const d=Math.max(22,varekNiv()+2)-S.niv+7; /* 2,5× PV et seconde phase */ return d>=8?"Elle vous dépasse de très loin.":d>=3?"Elle vous dépasse nettement.":d>=-2?"Un combat à égalité, peut-être.":"Vous pourriez la tenir, au prix d'un long combat."; }
// Banc d'essai : en partie normale, profil de Varek et informateur sont tirés au hasard et cachés au joueur.
let BANC={ouvert:false,doctrine:"aleatoire",espion:"aleatoire",profil:"aucun",graine:""};
const hashStr=s=>{ let h=2166136261; for(const c of String(s)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; };
const mulberry=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const nouvelleGraine=()=>Math.random().toString(36).slice(2,8).toUpperCase();
// Ceux qui connaissent les dates de départ d'Orsan : l'un d'eux renseigne Varek.
const SUSPECTS={aubergiste:{nom:"Mathurin",Nom:"Mathurin",adj:false,fait:"Mathurin, l'aubergiste du Gué, prépare les provisions d'Orsan la veille de chaque départ."},
  sergent:{nom:"Hadric",Nom:"Hadric",adj:false,fait:"Hadric, le sergent de garde, tient le registre des portes : il sait quand Orsan quitte le Gué."},
  maelys:{nom:"Maëlys",Nom:"Maëlys",adj:true,fait:"Maëlys reçoit les ordres de mission d'Orsan pour organiser la relève."},
  darian:{nom:"Darian",Nom:"Darian",adj:true,fait:"Darian a servi sous les ordres de Varek avant sa radiation, et ne l'a jamais renié."},
  ysolde:{nom:"Ysolde, la messagère",Nom:"Ysolde, la messagère",adj:false,fait:"Ysolde porte les plis de la Guilde et les bons de commande des artisans : elle connaît les départs d'Orsan comme les convois d'Ivan."}};
const ADJ=["maelys","darian"], CONFIDENTS=["orsan","maelys","darian","sergent","aubergiste","ysolde"];
const NOMS_P={varek:"Varek",orsan:"Orsan",ivan:"Ivan",hilda:"Hilda",aubergiste:"Mathurin",sergent:"Hadric",maelys:"Maëlys",darian:"Darian",ysolde:"Ysolde",milicien:"un milicien du fort",prisonnier:"un prisonnier de la Guilde",azharel:"Azharel",selena:"Séléna",kael:"Kael"};
const aNom=k=>{ const n=NOMS_P[k]; return n.startsWith("le ")?"au "+n.slice(3):"à "+n; };
const Maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
// v0.9.6.3 · Les adjoints réellement en poste : un adjoint démasqué ou détenu ne paraît plus dans la colonne, au conseil ni au Gué.
const NOM_ADJ={maelys:"Maëlys",darian:"Darian"}, NOM_COURT={aubergiste:"Mathurin",sergent:"Hadric",maelys:"Maëlys",darian:"Darian",ysolde:"Ysolde"};
function adjEnPoste(){ return ADJ.filter(k=>S.garnison[k]!=="parti"&&!statut(k)); }
function adjNoms(){ const a=adjEnPoste().map(k=>NOM_ADJ[k]); return a.length?a.join(" et "):"la garnison"; }
const adjVb=(p,s)=>adjEnPoste().length>=2?p:s;
function adjPref(k,repli){ const a=adjEnPoste(); return a.includes(k)?NOM_ADJ[k]:a.length?NOM_ADJ[a[0]]:(repli||"Orsan"); }
function leNom(n){ const l=n.charAt(0).toLowerCase()+n.slice(1); if(/^(sbires|renégats|hommes|gardes|sentinelles)/i.test(n)) return "les "+l; if(/^(garde noire|milice|seconde milice|escorte)/i.test(n)) return "la "+l; if(/^[aeiouéèh]/i.test(n)) return "l'"+l; return "le "+l; }
const dresse=n=>/^(sbires|renégats|hommes|gardes|sentinelles)/i.test(n)?"se dressent":"se dresse";
const SUJETS={failles:"Ce qui marche la nuit",varek:"Qui est Varek ?",fuite:"La fuite",guilde:"La Guilde",fort:"Le fort de Varek"};
const VILLAGE_K={ivan:"forgeron",hilda:"guerisseuse",aubergiste:"aubergiste"};
const DRAGON={niv:150,pvMax:3000,def:150,soin:120,recule:.12,grace:.35};
const SEUILS=[30,55,80];
const FORET_SEUIL=6, DOMINE=.7;
// v02 : rejoue les règles de combat et de niveaux de la v0.2 (mesure de référence).
const K={rip:2,ripG:2.5,blk:.5,blkG:.3,lu:1.25,alea:.15,chefPv:1.15,attJ:10,pvJ:60,v02:false};
// J-03 · Attaques spéciales : paramètres en test, exposés ici sans changer les valeurs (l'équilibre des trois armes est dans ARMES).
// seuil : part des PV sous laquelle un coup désespéré se libère ; recharge : tours sous le seuil pour une charge de plus ; charges : maximum ;
// bonusXp : prime d'XP d'une victoire par un coup désespéré ; proba : chances des coups d'opportunité (flèche insolente, charge au bouclier).
const SPECIAL={seuil:.3,recharge:3,charges:2,bonusXp:.1,
  epee:{mult:2,engourdi:2},dague:{coups:[5,7],mult:.4},arc:{coups:[4,6],mult:.45},
  proba:{flecheInsolente:.12,chargeBouclier:.12}};
const pctTexte=x=>Math.round(x*100)+" %";
const VAREK=[
  {niv:22,prep:"Aucune préparation. Il ne sait pas que vous existez."},
  {niv:26,prep:"Sentinelles doublées."},
  {niv:30,prep:"Sentinelles doublées, armure trempée, pièges dans la cour."},
  {niv:34,prep:"Sentinelles, armure trempée, pièges et un sort de braise. Sa préparation ne peut pas aller plus loin."}];
const RUMEURS_VAREK=[null,
  "« On dit que Varek double ses sentinelles depuis qu'on parle de quelqu'un dans la vallée. »",
  "« Un armurier venu d'on ne sait où est monté au fort avec trois chariots. Varek se fait tremper une armure et piège sa cour. »",
  "« Varek a payé un mage de braise. Les anciens disent qu'il ne peut pas devenir plus fort que ça. »"];
const RANGS=[
  {k:"C",d:-2,renom:1,mult:1,style:"brut",noms:["Meute de loups cendrés","Sanglier des ronces","Rôdeur des champs"]},
  {k:"B",d:1,renom:2,mult:1.1,style:"codifie",noms:["Pillard de Varek","Déserteur de la garde","Bretteur à gages"]},
  {k:"A",d:4,renom:4,mult:1.2,style:"codifie",noms:["Lieutenant de Varek","Maître d'armes renégat"]},
  {k:"S",d:9,renom:8,mult:1.4,style:"ruse",noms:["Chimère de mauvais augure","Errant sans bannière"]}];
const SECTEURS={
  lisiere:{nom:"Lisière des ronces",d:2,style:"brut",noms:["Ours à crinière","Loup des ronces","Ours brun des ronces","Cerf aux bois de fer","Sanglier géant"],risque:"Aucune exigence. Le bon endroit pour apprendre."},
  marais:{nom:"Marais de la Guivre",d:4,style:"brut",noms:["Guivre des marais","Crapaud-bouclier"],risque:"L'eau noire ronge à chaque tour qui n'a pas d'herbes d'Hilda."},
  gorge:{nom:"Gorge des Traqueurs",d:6,style:"ruse",noms:["Traqueur silencieux","Lynx des corniches","Ogre brise-pierre"],risque:"Les traqueurs frappent les premiers qui ne les sent pas venir (flair, ou un loup à vos côtés)."}};
const STYLES={
  brut:{frappe:.55,lourd:.2,brise:.1,feinte:0,garde:.15},
  codifie:{frappe:.35,lourd:.25,brise:.1,feinte:.1,garde:.2},
  ruse:{frappe:.3,lourd:.15,brise:.2,feinte:.25,garde:.1}};
const INTENTS={frappe:"un coup direct",lourd:"un coup lourd",brise:"un coup brise-garde",feinte:"une feinte",garde:"une garde fermée"};
const prepare=it=>it==="garde"?"Il ne prépare aucun coup : il se ramasse derrière sa garde.":"Il prépare "+INTENTS[it]+".";
const PARADE={frappe:"se couvrir (riposte ensuite)",lourd:"se couvrir, ou esquiver",brise:"esquiver : il traverse toute garde",feinte:"attaquer : vous la coupez net",garde:"observer, ou frapper à moitié"};
const TSEUIL=[2,5,9];
const TRAITS={force:"Force",agilite:"Agilité",flair:"Flair",tenacite:"Ténacité",volonte:"Volonté"};
const TDESC={force:"attaque +8 % par rang",agilite:"esquive et fuite plus sûres",flair:"rang 1 : brise-garde et embuscades sentis · rang 2 : garde adverse lue d'emblée",tenacite:"PV +7 % par rang",volonte:"sous 30 % de PV, attaque +10 % par rang"};
const ARTISANS={forgeron:"Ivan, déjà à l'enclume avant l'aube, vous a vu vous entraîner.",guerisseuse:"Hilda, qui rentrait de cueillir, vous a vu seul à la lueur des braises.",aubergiste:"Mathurin, l'aubergiste du Gué, qui ouvre ses volets avant tout le monde, vous a vu rentrer trempé de sueur."};
const RECO={forgeron:"il forgera désormais en secret en un seul moment",guerisseuse:"elle vous soignera entièrement et ajoutera une herbe",aubergiste:"une nuit chez lui refermera aussi une journée de blessure"};
const RIVAL={acad:{nom:"Kael",qui:"aventurier",style:"ruse"},aven:{nom:"Séléna",qui:"académicienne",style:"codifie"}};
const FAITS={
  zone:[40,"Vous connaissez le sentier de la Crête et l'entrée de l'antre."],
  etat_eveille:[25,"Vous avez vu le dragon éveillé, en pleine possession de ses moyens."],
  etat_chasse:[25,"Certains jours il part chasser : l'antre reste vide."],
  etat_blesse:[25,"Il revient parfois blessé d'un combat contre un rival."],
  etat_endormi:[25,"Il dort la nuit."],
  rythme:[50,"Vous comprenez son rythme : éveillé, en chasse, éveillé, blessé, puis le cycle reprend. Il dort chaque nuit."],
  faible:[120,"Point faible : une écaille fendue sous l'aile gauche. Vos coups ignorent désormais sa défense."],
  blessure1:[100,"Première blessure infligée à un dragon."],
  fouille1:[80,"Un Braise-cœur dans l'antre : vous apprenez le Souffle de braise."],
  fouille2:[30,"Une mue entière : une écaille de plus."],
  peau:[60,"Peau durcie : vous avez tenu trois assauts d'un dragon."],
  repousse:[400,"Vous avez fait reculer un dragon."],
  cuisines:[120,"Vous connaissez les rondes du fort : ses sentinelles et ses pièges ne vous atteindront plus."],
  marais:[40,"Le marais ronge qui n'a pas d'herbes. On apprend où poser le pied en y revenant."],
  gorge:[40,"Dans la gorge, les traqueurs frappent les premiers. Le flair, un loup ou l'habitude des lieux vous en gardent."],
  dragon_interdit:[60,"Vous savez qu'un dragon vit sur la Crête, même si l'académie vous l'interdit."],
  mentor:[50,"Un haut gradé de la guilde a vu votre force brute. Il vous entraînera, et se portera garant de vous."]};
const ETATS={eveille:"Éveillé, en pleine possession de ses moyens",chasse:"Parti chasser : l'antre est vide",blesse:"Éveillé mais blessé : il revient d'un combat contre un rival",endormi:"Endormi","endormi-blesse":"Endormi et blessé",colere:"En colère : il vous attendait",parti:"Il a fui la Crête : l'antre est vide"};
const HUMEUR={joue:.35,serieux:.7,colere:1.5,accule:.85,about:.5,exercice:.3};
const METS={marais:{nom:"gibier du marais",eff:1},ogre:{nom:"quartier d'ogre",eff:2},lisiere:{nom:"gibier de la lisière",eff:-1}};

const xpNeed=n=>50+9*n, pvMaxOf=n=>K.pvJ+7*n, attOf=n=>K.attJ+2*n, defOf=n=>n;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const durTxt=m=>{ const d=Math.floor(m/2),h=m%2; return (d?d+" j":"")+(h?(d?" ½":"½ j"):""); };
let S;
// ----- armes, matériaux, remèdes -----
// L'épée est la référence. La dague échange de la force contre l'esquive et la fuite. L'arc tient l'adversaire à distance : il rate plus souvent, on fuit mieux, mais on frappe moins fort et on pare mal.
const ARMES={
  epee:{nom:"Épée",att:1,blk:0,esq:0,fuite:0,mat:"carapace",desc:"L'arme standard, neutre : ni bonus ni malus. Accepte un bouclier."},
  dague:{nom:"Dague",att:.95,blk:.15,esq:.3,fuite:.15,mat:"crocs",desc:"Rapide : esquive +30 %, chaque esquive réussie ouvre un contre à ×1,8. Corps à corps : défense ×0,8."},
  arc:{nom:"Arc",att:.8,blk:.2,esq:.1,fuite:.25,mat:"bois",desc:"Attaque ×0,8. Esquive automatique : l'adversaire vous manque plus d'une fois sur quatre. Flèches élémentaires possibles."}};
const RANGS_ARME=["C","B","A","S"], COUT_ARME=[2,4,6];
const MATS={bois:"bois de fer",crocs:"crocs",carapace:"carapaces",bons:"bons de forge",nuit:"bois nocturnes"};
const PLANTES={ronce:"ronce-miel",mousse:"mousse noire",lichen:"lichen des cimes",cendre:"fleur de cendre",simple:"simples",lune:"sève lunaire"};
const PLANTE_SECTEUR={lisiere:"ronce",marais:"mousse",gorge:"lichen"};
const REMEDES={
  baume:{nom:"Baume de ronce-miel",cout:"ronce",desc:"Rend 40 % des PV. Utilisable en combat (prend le tour)."},
  tisane:{nom:"Tisane de simples",cout:"simple",desc:"Rend 25 % des PV. Utilisable en combat (prend le tour)."},
  onguent:{nom:"Onguent noir",cout:"mousse",desc:"À passer sur la lame avant un combat : l'adversaire perd 5 % de ses forces à chaque tour (1 % pour le dragon)."},
  infusion:{nom:"Infusion de lichen",cout:"lichen",desc:"À boire avant un combat : garde adverse lue d'emblée, esquive +15 %."},
  elixir:{nom:"Élixir de cendre",cout:"cendre",desc:"Soin complet et blessure refermée. Hors combat."},
  voile:{nom:"Voile lunaire",cout:"lune",desc:"À préparer avant le combat : le premier coup ennemi inflige moitié moins de dégâts."}};
const dextR=w=>[3,7,12].filter(x=>S.dext[w]>=x).length;
const affinite=w=>acad()?w==="epee":w!=="epee";
const esqBonus=c=>ARMES[S.arme].esq+(S.arme==="dague"?.05*dextR("dague"):0)+(c&&c.infusion?.15:0)+(S.tech.pasNuit?.12:0);
const rateArc=()=>S.arme==="arc"?.27+.05*dextR("arc"):0;
const armeMax=()=>acad()?S.rang:Math.min(3,Math.max(S.mentor?2:1,(S.stats.entrNuit||0)>0?2:1,(S.stats.entrNuit||0)>0&&S.ivanInedit?3:1)+(S.role?1:0));
// v0.9.6.3 · L'éclaireur de la Guilde paie Ivan en matériaux ou en bons de forge, au choix et cumulés ; Ivan forge pour lui un rang plus haut.
const mixte=()=>!acad()&&!!S.role;
const dispoMat=cur=>(S.mat[cur]||0)+(mixte()&&cur!=="bons"?(S.mat.bons||0):0);
const matTxt=(n,cur)=>n+" "+MATS[cur]+(mixte()&&cur!=="bons"?" ou bons":"");
function payer(cur,n){ const a=Math.min(S.mat[cur]||0,n); S.mat[cur]-=a; if(n>a) S.mat.bons-=n-a; }
function coutArme(w){ const lvl=S.armes[w],cur=acad()?"bons":ARMES[w].mat;
  { const ec=enCours(w); if(ec) return {n:0,cur,off:ec}; }
  if(lvl<0) return {n:1,cur,off:dispoMat(cur)>=1?false:"Il vous faut "+matTxt(1,cur)+"."};
  if(lvl>=3) return {n:0,cur,off:"Elle ne peut pas être meilleure."};
  if(lvl>=armeMax()) return {n:COUT_ARME[lvl],cur,off:acad()?"Le forgeron ne travaille pour la guilde qu'à hauteur de votre rang ("+RANGS[S.rang].k+").":(S.role?"Pour l'éclaireur de la Guilde, Ivan forge un rang plus haut, pas davantage.":S.mentor?"Même avec un garant, on ne forge pas au-delà du rang A pour un non-diplômé.":"Sans diplôme ni garant, le forgeron ne vous fera rien au-delà du rang B.")};
  const n=COUT_ARME[lvl]; return {n,cur,off:dispoMat(cur)>=n?false:"Il vous faut "+matTxt(n,cur)+" (vous en avez "+dispoMat(cur)+")."}; }
// v0.9.0 · Forge : plusieurs rangs d'un coup (1 rang : à l'aube · 2 rangs : 24 h de plus · 3 rangs : 48 h de plus).
// Dans les bonnes grâces d'Ivan : un jour de moins, et autant de commandes que vous voulez.
function commandes(){ if(S.commandeArme!=null){ S.commandes=[{w:S.commandeArme,n:1,jour:S.jour+1}]; S.commandeArme=null; } return S.commandes=S.commandes||[]; }
function enCours(w){ const L=commandes(); if(L.some(o=>o.w===w)) return "Cette arme est déjà sur l'enclume."; if(!S.ivanFaveur&&L.length) return "Ivan travaille déjà sur une commande : une à la fois."; return false; }
function coutArmeN(w,n){ const lvl=S.armes[w],cur=acad()?"bons":ARMES[w].mat, ec=enCours(w);
  let c=0; for(let i=0;i<n;i++) c+=COUT_ARME[lvl+i]||99;
  if(ec) return {n:c,cur,off:ec}; if(lvl<0||lvl+n>3) return {n:c,cur,off:"Impossible."};
  if(lvl+n>armeMax()) return {n:c,cur,off:"Au-delà de ce qu'Ivan peut forger pour vous."};
  return {n:c,cur,off:dispoMat(cur)>=c?false:"Il vous faut "+matTxt(c,cur)+" (vous en avez "+dispoMat(cur)+")."}; }
const delaiForge=n=>Math.max(0,n-1-(S.ivanFaveur?1:0));
function forgerArme(w,n,gratuit){ n=n||1; const k=n===1?coutArme(w):coutArmeN(w,n); if(!gratuit) payer(k.cur,k.n); const neuf=S.armes[w]<0, d=delaiForge(n);
  commandes().push({w,n,jour:S.jour+1+d});
  aller({t:"issue",titre:"Commande passée chez Ivan",cls:"ok",xp:null,
    texte:neuf?"Ivan prend vos matériaux et hoche la tête. « Repasse demain à l'aube. »":n>1?"Ivan pèse le travail. « "+n+" rangs d'un coup ? Ça se fait, mais il me faudra "+(d?d*24+" heures de plus":"jusqu'à l'aube")+". »":"Ivan reprend votre "+ARMES[w].nom.toLowerCase()+". « Je la retrempe cette nuit. Demain à l'aube, elle sera prête. »",
    appris:["Aucun temps perdu pour vous : prête "+(d?"dans "+(d+1)+" jours, à l'aube":"demain à l'aube")+"."+(neuf?"":" D'ici là, vous gardez l'ancienne en main.")]}); }
function livrerCommande(){ if(ferme("forgeron")) return; const L=commandes(), prets=L.filter(o=>S.jour>=o.jour);
  prets.forEach(o=>{ const w=o.w, neuf=S.armes[w]<0; S.armes[w]=neuf?0:Math.min(3,S.armes[w]+o.n); if(neuf) S.arme=w;
    dire(neuf?"Ivan vous a fait porter votre "+ARMES[w].nom.toLowerCase()+". "+ARMES[w].desc:"Ivan a fini : "+ARMES[w].nom.toLowerCase()+" de rang "+RANGS_ARME[S.armes[w]]+", attaque +"+3*S.armes[w]+".","good"); });
  S.commandes=L.filter(o=>S.jour<o.jour); }
// ===== v0.9.0 · Le convoi de Bram : une même affaire, trois vérités =====
// Le minerai de rang A et S d'Ivan disparaît. Varek a le minerai, mais pas l'artisan qui sait le travailler : voilà pourquoi il enlève Ivan.
const profilOK=m=>!S.profil||S.profil===m;
function convoiMatin(){ if(S.convoi) return; const j=8+(hashStr(S.graine||"x")%5); if(S.jour<j) return;
  S.convoi={jour:S.jour,bram:true,contact:S.jour+1}; // contact du lieutenant avec l'informateur, 48 h avant que Varek puisse viser Ivan
  S.evt.push({t:"convoiScene"});
  addInfo({id:"convoi",sujet:"varek",texte:"Le convoi de minerai rare destiné à Ivan a disparu sur la route du nord, avec Bram, son convoyeur. L'affaire reste discrète.",source:"Ivan",sk:"ivan",vrai:true}); }
function carteConvoi(){ const C=S.convoi; if(!C) return "";
  const b=[];
  if(!C.voie){
    if(profilOK("force")) b.push(actBtn("cv0-exploit","Reprendre le minerai sur la route du fort","Combat contre l'escorte de Varek. Ivan récompense un exploit.","risqué"),actBtn("cv0-exiger","Exiger quand même la pièce maîtresse","Ivan cédera. Il ne l'oubliera pas.",""));
    if(profilOK("ruse")) b.push(actBtn("cv0-registres","Éplucher les registres de la route","Une journée. Qui savait, et pourquoi ce convoi-là ?",""));
    if(profilOK("alliance")) b.push(actBtn("cv0-famille","Aller voir la famille de Bram","Une journée. Ce que cette disparition coûte à des gens.",""));
  }
  if(C.reaction==="loyal") b.push(actBtn("cv0-loyal","Dire à Ivan que vous avez testé la loyauté de Bram","Il a refusé de lui cacher quoi que ce soit.",""));
  if(C.ivanArmeA&&!C.armeAFaite) Object.keys(ARMES).filter(w=>S.armes[w]<2).forEach(w=>b.push(actBtn("armeA-"+w,"Rang A offert : "+ARMES[w].nom,"","",enCours(w))));
  if(C.ivanSait&&(S.sauves||{}).forgeron&&!C.trempeFaite) b.push(actBtn("cv0-trempe","Trempe de confiance sur votre "+ARMES[S.arme].nom.toLowerCase(),"Ivan se souvient de Bram, et vous l'avez sorti du fort lui aussi.",""));
  if(C.maitresse&&!C.maitresseFaite) Object.keys(ARMES).filter(w=>S.armes[w]>=0&&S.armes[w]<3).forEach(w=>b.push(actBtn("maitresse-"+w,"Pièce maîtresse : "+ARMES[w].nom,"Offerte, un rang au-dessus, même au-delà de ce qu'Ivan forge d'ordinaire.","",enCours(w))));
  if(C.plastron&&!S.obj.plastron) b.push(actBtn("cv0-plastron","Recevoir le plastron d'Ivan","Une pièce de rang S, qu'on ne forge que pour les plus hauts gradés. Défense renforcée.",""));
  return b.length?`<h3 class="sujet">Le convoi perdu</h3><div class="acts">${b.join("")}</div>`:""; }
function convoiChoix(a){ const C=S.convoi;
  if(a==="assaut"){ const c=ennemi("bramjour","Garde du fort",Math.max(S.niv,varekNiv()-3),"brut"); c.lignes=[["them","La garde du fort barre l'entrée. Derrière elle, Bram."]]; return engagerC(c); }
  if(a==="visite"){ C.temoin=true; bramV(); const ap=bramTemoin("relache"); return aller({t:"issue",titre:"Bram",cls:"mid",xp:null,texte:"Bram vous reçoit sur le pas de sa porte. Il parle lentement, comme quelqu'un qui n'est pas sûr de ce dont il se souvient.",appris:ap}); }
  if(a==="bramnews"){ C.newsJ=S.jour; const L=sujetsEcoute(), x=pick(L); addInfo({id:"bram-"+x.t+"-"+S.jour,sujet:x.sujet,texte:x.txt,source:"Bram (sur les routes)",vrai:x.vrai}); return aller({t:"issue",titre:"Ce que Bram a vu",cls:"mid",xp:null,texte:x.txt,appris:["Ajouté à vos archives."]}); }
  if(a==="bramachat"){ S.or-=40; const m=acad()?"bons":pick(["bois","crocs","carapace"]); S.mat[m]=(S.mat[m]||0)+1; return aller({t:"issue",titre:"Minerai de Bram",cls:"ok",xp:null,texte:"Bram vous tend un lingot enveloppé de toile. « Ivan saura quoi en faire. »",appris:["+1 "+MATS[m]+"."]}); }
  if(a==="loyal"){ C.ivanArmeA=true; C.reaction="loyalDit"; return aller({t:"issue",titre:"Ivan apprend",cls:"gold",xp:null,texte:"« Tu as testé Bram ? Et il a refusé de me cacher quoi que ce soit. » Ivan rit, pour la première fois depuis longtemps. « Choisis une arme. Je te la monte au rang A. »",appris:["Arme de rang A offerte : à choisir à la forge."]}); }
  if(a==="trempe"){ C.trempeFaite=true; return aller({t:"issue",titre:"Trempe de confiance",cls:"gold",xp:null,texte:"Ivan retrempe votre "+ARMES[S.arme].nom.toLowerCase()+" lui-même. « Pour Bram. Et pour moi. »",appris:["Trempe de confiance : attaque +5 % avec cette arme, pour toujours."]}),(S.trempe=S.trempe||{})[S.arme]=true; }
  if(a==="exploit"){ const c=ennemi("convoi","Escorte de Varek",Math.max(S.niv+1,varekNiv()-4),"brut"); c.lignes=[["them","Sur la route du fort, des chariots lourds et une escorte. Le minerai est là."]]; return engagerC(c); }
  if(a==="exiger"){ C.voie="exiger"; C.froid=true; C.maitresse=true; perso("J'ai obligé Ivan à forger malgré tout. Il l'a fait sans un mot.");
    return aller({t:"issue",titre:"Ivan cède",cls:"mid",xp:null,texte:"Ivan vous regarde longuement, puis tire son dernier lingot de réserve. « Tu l'auras. » Il ne sourit pas.",appris:["Pièce maîtresse disponible à la forge.","Ivan vous en veut : pas de faveur de sa part, et il n'aidera pas les défenseurs."]}); }
  if(a==="registres"){ C.voie="ruse"; avancer(2); const E=S.espion, trio=[E.qui,S.leurre].map(k=>SUSPECTS[k].nom).concat(["Ivan lui-même"]).sort(()=>Math.random()-.5);
    addInfo({id:"convoi-pourquoi",sujet:"varek",texte:"Le minerai volé est de rang A et S. Varek a pris la matière, mais pas l'artisan qui sait la travailler : il voudra Ivan.",source:"Registres de la route",vrai:true});
    addInfo({id:"convoi-garde",sujet:"fort",texte:"Les relèves de la garde du fort suivent le passage des chariots de ravitaillement : la nuit, la porte de l'est reste sans guetteur un long moment. Bram y serait retenu.",source:"Registres de la route",vrai:true});
    addInfo({id:"convoi-trajet",sujet:"fuite",texte:"D'après les registres, en dehors de Bram, le trajet du convoi n'était connu que de trois personnes : "+trio.join(", ")+".",source:"Registres de la route",vrai:true,ev:{src:"registres",set:[E.qui,S.leurre]}});
    perso("Les registres ne mentent pas : ce convoi a été visé. Trois personnes connaissaient le trajet.");
    return aller({t:"issue",titre:"Ce que disent les registres",cls:"ok",xp:null,texte:"Dates, poids, itinéraires. Le convoi transportait le minerai le plus rare de la région, et il a été attaqué au seul endroit où la route quitte le couvert. Quelqu'un savait.",appris:["Pourquoi : priver la Guilde, et préparer l'enlèvement d'Ivan.","Trois personnes connaissaient le trajet. Voir vos archives.","Vous savez quand la garde du fort se relâche : une évasion de nuit devient possible, avec peu de risque."]}); }
  if(a==="famille"&&!C.bram){ C.voie="alliance"; C.histoire=true; avancer(2); if(acad()) C.defenses=true; else C.plastron=true;
    addInfo({id:"convoi-bram",sujet:"varek",texte:"Bram, spécialiste du minerai de rang A et S, est rentré du fort. Il dort mal et ne parle presque pas de sa détention.",source:"La famille de Bram",vrai:true});
    perso("J'ai rendu visite à Bram et aux siens. Il est rentré, mais une part de lui est restée au fort.");
    return aller({t:"issue",titre:"Chez Bram",cls:"gold",xp:null,texte:"Bram est rentré, mais il ne dit presque rien. Sa femme vous remercie d'être venu : personne d'autre ne l'a fait. Ivan l'apprend le soir même. « Tu t'es occupé d'eux. Laisse-moi faire ma part. »",
      appris:[acad()?"Ivan renforcera l'équipement des défenseurs du Gué pour la bataille.":"Ivan vous forge un plastron de rang S : passez à la forge.","Bram est libre : pas de dette à honorer."]}); }
  if(a==="famille"){ C.voie="alliance"; C.histoire=true; avancer(2); if(acad()) C.defenses=true; else C.plastron=true;
    addInfo({id:"convoi-bram",sujet:"varek",texte:"Bram, le convoyeur, est un spécialiste du minerai de rang A et S. Sa famille sait qu'il est retenu au fort de Varek.",source:"La famille de Bram",vrai:true});
    perso("La famille de Bram m'a tout raconté. Il est vivant, retenu au fort. Ivan me l'a demandé : le ramener.");
    return aller({t:"issue",titre:"La famille de Bram",cls:"gold",xp:null,texte:"Une ferme qui n'a plus de quoi payer ses semences. La femme de Bram vous raconte son mari, qui connaît le minerai mieux que personne. Ivan l'apprend le soir même. « Ramène-le. En attendant, laisse-moi faire ma part. »",
      appris:[acad()?"Ivan renforcera l'équipement des défenseurs du Gué pour la bataille.":"Ivan vous forge un plastron de rang S : passez à la forge.","Dette : ramener Bram. Vous pourrez tenter de le faire évader de nuit."]}); }
  if(a==="plastron"){ S.obj.plastron=true; return aller({t:"issue",titre:"Le plastron d'Ivan",cls:"gold",xp:null,texte:"« Ça, on ne le forge que pour les rangs S. Toi, tu n'as pas de rang. Tu l'as mérité quand même. »",appris:["Plastron de rang S : défense +26 et coups du dragon −28 % (il remplace la cuirasse si elle protège moins)."]}); }
  if(a==="evasion"){ if(!C.bram) return; const ok=Math.random()>=risqueEvasion()/100; if(ok){ bramV(); C.ap=bramTemoin("nuit"); bramLibere("nuit"); avancer(1); perso("J'ai fait sortir Bram du fort, de nuit. Personne ne sait comment.");
      if(!C.froid) C.ap.push("Faveur d'Ivan : chaque commande prend un jour de moins, et il travaille sur toutes vos armes en même temps."); C.dlg="debut"; return aller({t:"bramRetour"}); }
    avancer(1); S.pv=Math.max(1,Math.round(S.pv*.6)); return aller({t:"issue",titre:"Repéré au fort",cls:"bad",xp:null,texte:"Une sentinelle donne l'alerte. Vous fuyez sous les flèches.",appris:["Vous pourrez retenter une autre nuit."]}); } }
function finConvoi(issue){ const C=S.convoi, c=S.scene.c;
  if(issue==="victoire"){ C.voie="exploit"; C.maitresse=true; const g=gagnerXP(11*c.niv);
    addInfo({id:"convoi-qui",sujet:"varek",texte:"Le chef d'escorte, vaincu : « Ordre de Varek. On savait par où passerait le convoi. Le convoyeur ? Au fort. »",source:"Le chef de l'escorte",vrai:true});
    perso("J'ai repris le minerai à l'escorte de Varek. Le chef a parlé : ils savaient par où passerait le convoi.");
    return aller({t:"issue",titre:"Le minerai est repris",cls:"ok",texte:"L'escorte se disperse. Vous ramenez les chariots au village. Ivan pose la main sur le minerai comme sur un vieil ami.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:["Qui : les hommes de Varek, renseignés.","Ivan vous forgera une pièce maîtresse, offerte.","Bram est retenu au fort : vous pouvez l'en arracher de jour."]}); }
  if(issue==="fuite"){ avancer(1); return aller({t:"issue",titre:"Vous rompez le combat",cls:"mid",xp:null,texte:"L'escorte garde ses chariots.",appris:["Vous pourrez retenter."]}); }
  S.pv=Math.round(pvMax()*.4); avancer(2); S.blessure=Math.max(S.blessure,2); return aller({t:"issue",titre:"L'escorte vous repousse",cls:"bad",xp:null,texte:"Vous vous réveillez dans un fossé. Les chariots sont loin.",appris:["Une journée perdue."]}); }

function rConvoiScene(){ return `<div class="card"><div class="eyebrow">Village de Valdren · au petit matin</div><h2>Le convoi n'est pas arrivé</h2>
  <p>Ivan fait les cent pas devant sa forge éteinte. « Trois jours de retard. Bram n'a jamais eu un jour de retard en dix ans. » Il transporte le minerai le plus rare de la région, celui des lames de rang A et S.</p>
  <p>Au marché, un charretier dit avoir vu des traces de roues quitter la route du nord, vers les bois. Dans une ferme de la lisière, la famille de Bram attend, et commence à perdre espoir.</p>
  <div class="acts">${actBtn("cvs-ivan","Aller voir Ivan","Ce qu'on peut faire, à la forge.","sans temps")}${actBtn("retour","Plus tard","L'affaire restera ouverte à la forge.","sans temps")}</div></div>`; }
// v0.9.1 · Captivité évolutive : Varek relâche quand le captif ne lui sert plus. Durée selon la personne et le profil de Varek.
function dureeCaptif(k){ const r=doctrinal(); return k==="guerisseuse"?(r?6:9):k==="forgeron"?(r?8:12):(r?10:14); }
function relacheMatin(){ const V=S.varek; if(V.vaincu) return;
  V.captifs.slice().forEach(k=>{ if(S.jour-(V.capJour[k]||S.jour)>=dureeCaptif(k)){ V.captifs=V.captifs.filter(x=>x!==k); libJ(k);
    dire(k==="forgeron"?(doctrinal()?"Ivan est rentré au village. Varek l'a relâché, son travail achevé : « Je n'ai rien contre toi, forgeron. »":"Ivan est rentré, amaigri. Varek l'a renvoyé quand ses apprentis ont su faire sans lui."):(doctrinal()?"Hilda est rentrée : Varek l'a relâchée quand ses blessés ont été soignés.":"Hilda est rentrée, épuisée. Elle ne servait plus à rien, lui a-t-on dit."),"rum");
    temoignageOtage(k); } });
  const C=S.convoi; if(C&&C.bram&&C.jour&&S.jour-C.jour>=dureeCaptif("bram")){ C.bram=false; C.relache=true; if(S.infos.some(i=>i.id==="convoi-bram")) addInfo({id:"bram-relache",sujet:"varek",texte:"Bram a été relâché par les hommes de Varek et il est rentré chez lui.",source:"Rumeur du village",vrai:true}); dire("Bram est rentré chez lui, relâché par les hommes de Varek. Il ne parle à personne.","rum"); } }
// ===== v0.9.2 · Bram : sa personnalité, ce qu'il a entendu, ce qu'il en fera =====
const FEMMES=["maelys","ysolde"];
const ROLE_INDICE={aubergiste:"quelqu'un qui nourrit la Guilde",sergent:"quelqu'un qui tient les portes du Gué",maelys:"quelqu'un qui siège au conseil d'Orsan",darian:"quelqu'un qui siège au conseil d'Orsan",ysolde:"quelqu'un qui porte les plis de la Guilde"};
function bramV(){ const C=S.convoi; if(C.v) return C.v; const r=mulberry(hashStr((S.graine||"x")+"bram"));
  return C.v={confiance:.3+.4*r()+(C.histoire?.2:0),loyaute:.3+.6*r(),peur:.2+.4*r()+(doctrinal()?0:.3),solidarite:.3+.5*r()}; }
// Ce que Bram a entendu dépend de sa durée de captivité et de la manière dont il est sorti.
function bramTemoin(mode){ const C=S.convoi, E=S.espion, k=E.qui, dur=S.jour-C.jour, ap=[];
  const femme=FEMMES.includes(k), trompe=mode==="relache"&&Math.random()<.3, f2=trompe?!femme:femme, aEntendu=S.jour>(C.contact||C.jour+1);
  if(!aEntendu){ perso("Bram n'a rien entendu de particulier au fort : il en est sorti trop tôt."); return ["Bram n'a rien surpris d'utile : il est sorti du fort trop tôt."]; }
  addInfo({id:"bram-voix",sujet:"fuite",texte:"Bram : un soir, au fort, une voix du village parlait avec un lieutenant de Varek. "+(f2?"Une voix de femme":"Une voix d'homme")+(mode==="nuit"?", il en est certain.":", croit-il."),source:"Bram",vrai:!trompe,ev:{src:"bram",set:Object.keys(SUSPECTS).filter(x=>FEMMES.includes(x)===f2)}});
  ap.push("Bram a entendu une voix du village au fort. Voir vos archives.");
  if(mode==="nuit"&&dur>=5){ addInfo({id:"bram-gardes",sujet:"fuite",texte:"Des gardes éméchés, au fort : l'informateur ne voit jamais Varek, seulement un lieutenant. « C'est "+ROLE_INDICE[k]+". »",source:"Bram (gardes du fort)",vrai:true,ev:{src:"bram",set:Object.keys(SUSPECTS).filter(x=>ROLE_INDICE[x]===ROLE_INDICE[k])}}); ap.push("Des gardes ont laissé filer un détail sur l'informateur."); }
  if(!C.rapt&&!pris("forgeron")&&S.jour>=(C.contact||C.jour+1)){ addInfo({id:"bram-plan",sujet:"guilde",texte:"Bram : le lieutenant et sa voix du village parlaient d'« aller chercher le forgeron », qui saurait travailler le minerai.",source:"Bram",vrai:true}); ap.push("Ils préparent l'enlèvement d'Ivan."); }
  else if(pris("forgeron")) ap.push(doctrinal()?"Bram a vu Ivan au fort : on le traitait avec égards.":"Bram a vu les apprentis forgerons travailler jusqu'à s'effondrer. Ivan, lui, était ménagé.");
  perso("Bram m'a raconté ce qu'il a entendu au fort."); return ap; }
const risqueEvasion=()=>S.convoi.voie==="ruse"?15:acad()?45:30;
function bramLibere(mode){ const C=S.convoi; C.bram=false; C.sortie=mode; if(!C.froid) S.ivanFaveur=true; if(mode==="jour") C.ivanSait=true; }
function carteBram(){ const C=S.convoi; if(!C) return "";
  if(C.bram&&S.varek.vaincu){ bramLibere("fort"); dire("Bram est sorti du fort avec les autres prisonniers."+(C.froid?"":" Ivan ne l'oublie pas : il travaillera plus vite pour vous."),"good"); return ""; }
  const b=[];
  const connu=C.histoire||C.voie==="ruse"||C.voie==="exploit";
  if(C.bram&&connu){ if(S.moment===1&&(C.histoire||C.voie==="ruse")) b.push(actBtn("cv0-evasion","Le faire évader, de nuit",(C.voie==="ruse"?"Vous connaissez la relève des gardes. ":"")+"Personne ne saura comment il est sorti. Risque d'être repéré ("+risqueEvasion()+" %).","risqué"));
    else if(S.moment!==1) b.push(actBtn("cv0-assaut","L'arracher au fort, de jour","Un combat contre la garde. Tout le village saura.","risqué")); }
  if(!C.bram&&C.relache&&!C.temoin) b.push(actBtn("cv0-visite","Rendre visite à Bram","Il ne parle à personne. Peut-être à vous.","sans temps"));
  if(C.v&&C.allie&&!C.bram) b.push(actBtn("cv0-bramnews","Demander à Bram ce qu'il a vu sur les routes","Une fois par jour.","sans temps",C.newsJ===S.jour?"Déjà fait aujourd'hui.":false),actBtn("cv0-bramachat","Acheter du minerai à Bram (40 or)","Un matériau de forge de grande qualité.","",(S.or||0)<40?"Pas assez d'or.":false));
  return b.length?`<div class="lieu"><div><div class="eyebrow">${C.bram?"Fort de Varek":"Ferme de la lisière"}</div><h3>Bram, le convoyeur</h3></div><div class="acts">${b.join("")}</div></div>`:""; }
function rBramRetour(){ const C=S.convoi, st=C.dlg||"debut";
  const ap=(C.ap||[]).map(x=>`<li>${esc(x)}</li>`).join("");
  if(st==="debut") return `<div class="card night"><div class="eyebrow">Sur le chemin du retour · de nuit</div><h2>Bram parle</h2><p>Dans le noir, Bram retrouve sa voix. Il vous raconte ce qu'il a vu et entendu au fort.</p><ul>${ap}</ul>
    <p>Personne ne sait comment il est sorti. Ce qu'il sait, en revanche, peut circuler.</p>
    <div class="acts">${actBtn("br-taire","Lui demander de se taire","Ce silence peut servir l'enquête.","")}${actBtn("br-dire","Lui dire d'en parler à Ivan et à la Guilde","Tout le monde saura. L'informateur aussi.","")}</div></div>`;
  return `<div class="card night"><div class="eyebrow">Sur le chemin du retour</div><h2>Bram refuse</h2><p>« Me taire ? Après ce qu'ils m'ont fait ? Ivan doit savoir. »</p>
    <div class="acts">${actBtn("br-securite","Insister : sa sécurité","« Si tu parles, l'informateur le saura. La Guilde aussi, et ça pourrait se retourner contre toi et les tiens. »","")}${actBtn("br-village","Insister : l'intérêt du village","« Varek ne te fera rien, tu es trop précieux. Mais se taire est notre seul moyen d'en savoir plus sur celui qui menace Valdren. »","")}${actBtn("br-laisser","Le laisser faire","","")}</div></div>`; }
function bramChoix(a){ const C=S.convoi, V=bramV(), fin=(t,cls,txt,ap)=>{ C.dlg=null; return aller({t:"issue",titre:t,cls,xp:null,texte:txt,appris:ap}); };
  if(a==="dire"){ S.espion.alerte=true; return fin("Bram parlera","mid","Bram hoche la tête. Au matin, Ivan et la Guilde sauront ce qu'il a entendu. Celui qu'il a entendu aussi, sans doute.",["L'informateur sera sur ses gardes."]); }
  if(a==="taire"){ if(doctrinal()?V.peur>.55:(V.confiance>.88||V.peur>.88)){ C.reaction="oubli"; return fin("Bram se taira","mid","« Je veux juste oublier. » Il ne dira rien. Il veut seulement tourner la page.",["Bram gardera le silence."]); } C.dlg="refus"; return aller({t:"bramRetour"}); }
  if(a==="laisser") return bramChoix("dire");
  if(a==="securite"){ if(V.loyaute<.55){ C.reaction="interet"; perso("Bram a accepté de se taire quand je lui ai parlé de sa sécurité. Il pense d'abord à lui."); return fin("Bram accepte","mid","Il réfléchit, puis baisse les yeux. « D'accord. Pour les miens. »",["Vous comprenez qu'il fait passer ses intérêts avant ceux d'Ivan. Cela pourra servir."]); }
    C.reaction="loyal"; perso("Bram a refusé de se taire, même pour sa sécurité. Il ne cachera rien à Ivan."); return fin("Bram refuse","mid","« Ivan m'a tout appris. Je ne lui cacherai rien, quoi qu'il m'en coûte. »",["Bram est d'une loyauté sans faille. Vous pourriez le dire à Ivan."]); }
  if(a==="village"){ if(V.solidarite+V.confiance-(doctrinal()?0:.2)>1){ C.reaction="allie"; C.allie=true; perso("Bram a compris pourquoi il fallait se taire. Il m'aidera : des nouvelles des routes et du minerai.");
      return fin("Un allié","gold","Bram vous regarde longuement. « Tu ne penses pas qu'à toi. D'accord. Je me tairai, et je t'aiderai. Je vois beaucoup de choses sur les routes. »",["Bram devient votre allié : nouvelles des routes et minerai de qualité, contre de l'or.","Vous le trouverez à sa ferme."]); }
    C.reaction="mefiant"; S.espion.alerte=S.espion.alerte; perso("Bram n'a pas compris ce que je lui demandais. Il se méfie de moi et en parlera à Ivan seulement."); return fin("Bram se méfie","bad","« Je ne sais pas qui tu sers. J'en parlerai à Ivan, à lui seul. »",["Bram ne sera ni informateur ni fournisseur. Ivan, lui, comprend votre démarche et ne vous en tient pas rigueur."]); } }
function finBramJour(issue){ const C=S.convoi, c=S.scene.c;
  if(issue==="victoire"){ bramLibere("jour"); avancer(1); S.renom=clamp(S.renom+5,0,100); const g=gagnerXP(11*c.niv), ap=bramTemoin("jour");
    return aller({t:"issue",titre:"Bram est libre",cls:"ok",texte:"La garde rompt. Vous ramenez Bram au village en plein jour, sous les regards de tous.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:ap.concat(["Renom +5. Ivan sait que c'est vous, et s'en souviendra."])}); }
  if(issue==="fuite"){ avancer(1); return aller({t:"issue",titre:"Vous battez en retraite",cls:"mid",xp:null,texte:"La garde tient bon.",appris:[]}); }
  S.pv=Math.round(pvMax()*.4); avancer(2); return aller({t:"issue",titre:"Repoussé",cls:"bad",xp:null,texte:"Vous vous réveillez loin du fort.",appris:["Une journée perdue."]}); }

// ===== v0.9.3 · L'enquête : des pièces, des sources, des preuves =====
// Une pièce désigne un ensemble de suspects compatibles. Deux pièces de sources indépendantes dont le recoupement ne laisse
// qu'un nom forment une preuve. Deux personnes qui répètent la même rumeur ne font pas deux sources. Connaître le nom ne suffit pas.
const SRC_NOM={bram:"Bram",registres:"Registres",convoc:"Convocation",piege:"Piège",guet:"Guet au moulin"};
const srcNom=s=>SRC_NOM[s]||(s.startsWith("conf-")?"Confidence à "+NOMS_P[s.slice(5)]:s);
const pieces=()=>S.infos.filter(i=>i.ev);
const SECRETS={darian:"« Darian retrouve un ancien frère d'armes à la lisière, la nuit. Ils boivent et parlent du bon vieux temps. »",
  sergent:"« Hadric a gratté une page du registre des portes. Une ronde qu'il n'a pas faite, paraît-il. »",
  aubergiste:"« Mathurin vend du vin sans payer la taxe de la Guilde. Tout le monde le sait, personne ne dit rien. »",
  maelys:"« Maëlys écrit chaque semaine à quelqu'un hors de Valdren. Elle cache ses lettres. »",
  ysolde:"« Ysolde garde un dossier de l'Académie, emporté à son départ. Elle ne le montre à personne. »"};
const TRAITS_GUET={aubergiste:"une odeur de fumée de cuisine",sergent:"la lanterne de ronde de la garde des portes",maelys:"une cape d'officier de la Guilde",darian:"une cape d'officier de la Guilde",ysolde:"une sacoche de messagère"};
const guetOuvert=()=>S.infos.some(i=>i.id==="bram-gardes"||/^(ec-.*-moulin|fuite-)/.test(i.id));
const PIEGES=["Orsan partira par le pont nord, à l'aube.","Le minerai de remplacement passera par le gué des saules.","La Guilde garde ses réserves dans le vieux grenier."];
function carteEnquete(){ const E=S.espion; if(E.demasque) return ""; const P=S.piege, b=[];
  if(S.moment===0) b.push(actBtn("enq-piege","Tendre un piège informationnel","Confier une fausse nouvelle à un suspect, puis observer si Varek y réagit.","sans temps",P&&!P.fait?"Un piège est déjà tendu (jusqu'au jour "+(P.j+2)+").":false));
  if(S.moment===0&&pieces().length>=2) b.push(actBtn("enq-prive","Confronter un suspect en privé","Sans Orsan. Ce que vous apprendrez restera entre vous.","risqué"));
  Object.keys(S.confrontEnSuspens||{}).forEach(k=>{ if(S.confrontEnSuspens[k]&&!statut(k)&&!(S.agent&&S.agent.k===k)) b.push(actBtn("enq-reprendre-"+k,"Reprendre le face-à-face avec "+SUSPECTS[k].nom,"Il sait que vous savez.","")); });
  if(S.moment===1&&guetOuvert()) b.push(actBtn("enq-guet","Guetter le vieux moulin","Une lanterne y brille certaines nuits. Une nuit à l'affût.","risqué"));
  return b.length?`<div class="lieu"><div><div class="eyebrow">Votre enquête</div><h3>Qui renseigne Varek ?</h3></div><div class="acts">${b.join("")}</div></div>`:""; }
function rPiegeInfo(){ return `<div class="card"><div class="eyebrow">Piège informationnel</div><h2>À qui confier une fausse nouvelle ?</h2>
  <p>« ${esc(PIEGES[S.jour%PIEGES.length])} » Si Varek s'y prépare dans les 48 heures, vous saurez d'où ça vient. S'il ne se passe rien, ce suspect sera probablement innocent, à moins qu'il n'ait flairé le piège.</p>
  <div class="acts">${Object.keys(SUSPECTS).filter(k=>S.garnison[k]!=="parti").map(k=>actBtn("pg-"+k,SUSPECTS[k].Nom,(S.pieges||[]).includes(k)?"Déjà testé.":"","",(S.pieges||[]).includes(k)||S.muets[k]?(S.muets[k]?"Ne vous parle plus.":"Déjà testé."):false)).join("")}${actBtn("retour","Renoncer","","sans temps")}</div></div>`; }
function tendrePiege(k){ S.piege={k,j:S.jour,txt:PIEGES[S.jour%PIEGES.length],fait:false}; S.pieges=(S.pieges||[]).concat(k);
  perso("J'ai confié une fausse nouvelle à "+NOMS_P[k]+" : « "+S.piege.txt+" »");
  aller({t:"issue",titre:"Le piège est tendu",cls:"mid",xp:null,texte:Maj(NOMS_P[k])+" vous écoute et hoche la tête. Reste à attendre.",appris:["Résultat dans les 48 heures."]}); }
function piegeMatin(){ const P=S.piege, E=S.espion; if(!P||P.fait) return; const k=P.k;
  if(k===E.qui&&E.actif&&S.jour>=P.j+1){ if(P.flaire==null) P.flaire=!!(E.alerte&&Math.random()<.5); if(!P.flaire){ P.fait=true;
      dire("Des hommes de Varek ont été aperçus là où vous l'aviez dit : « "+P.txt+" » La nouvelle était fausse. Elle n'a circulé que par une bouche.","bad");
      addInfo({id:"piege-"+k,sujet:"fuite",texte:"Piège : la fausse nouvelle confiée "+aNom(k)+" (J"+P.j+") a fait bouger les hommes de Varek.",source:"Votre piège",vrai:true,ev:{src:"piege",set:[k]}}); return; } }
  if(S.jour>=P.j+2){ P.fait=true; addInfo({id:"piege-"+k,sujet:"fuite",texte:"Piège : rien n'a bougé après la fausse nouvelle confiée "+aNom(k)+" (J"+P.j+").",source:"Votre piège",vrai:k!==E.qui,ev:{src:"piege",set:Object.keys(SUSPECTS).filter(x=>x!==k)}}); if(P.flaire) E.alerte=true; } }
function guetter(){ const E=S.espion; avancer(1); const r=Math.random();
  if(!E.actif||r<.25) return aller({t:"issue",titre:"Rien",cls:"mid",xp:null,texte:"Le moulin reste noir toute la nuit.",appris:["Une autre nuit, peut-être."]});
  if(r<.4){ E.alerte=true; return aller({t:"issue",titre:"Repéré",cls:"bad",xp:null,texte:"Une branche craque sous votre pied. La lanterne s'éteint aussitôt. Quelqu'un sait désormais qu'on le guette.",appris:["L'informateur sera plus prudent."]}); }
  const t=TRAITS_GUET[E.qui]; addInfo({id:"guet-"+S.jour,sujet:"fuite",texte:"Guet au vieux moulin : une silhouette encapuchonnée rejoint un cavalier. Vous distinguez "+t+".",source:"Votre guet",vrai:true,ev:{src:"guet",set:Object.keys(SUSPECTS).filter(x=>TRAITS_GUET[x]===t)}});
  perso("Au vieux moulin, j'ai vu l'informateur rejoindre un cavalier. J'ai distingué "+t+".");
  return aller({t:"issue",titre:"Une silhouette",cls:"ok",xp:null,texte:"Une silhouette encapuchonnée rejoint un cavalier de Varek. Elle repart vite, mais vous distinguez "+t+".",appris:["Ajouté à vos archives et aux dossiers."]}); }
// Les dossiers : ce qui désigne, ce qui disculpe, et les secrets qui ne prouvent rien.
function rDossiers(){ const P=pieces();
  return Object.keys(SUSPECTS).map(k=>{ const pour=P.filter(i=>i.ev.set.includes(k)), contre=P.filter(i=>!i.ev.set.includes(k)), pistes=S.infos.filter(i=>i.piste===k);
    const l=(a,lab)=>a.length?`<div class="small"><b>${lab}</b><ul>${a.map(i=>`<li>${esc(i.texte)} <span class="muted">(${esc(i.ev?srcNom(i.ev.src):i.source)})</span></li>`).join("")}</ul></div>`:"";
    return `<div class="info"><h3 class="sujet">${esc(SUSPECTS[k].Nom)}${(S.accuses||[]).includes(k)?" · accusé à tort":""}</h3><p class="small muted">${esc(SUSPECTS[k].fait)}</p>${l(pour,"Éléments compatibles avec ce suspect")}${l(contre,"Éléments semblant l'écarter")}${l(pistes,"A quelque chose à cacher")}${!pour.length&&!contre.length&&!pistes.length?'<p class="small muted">Rien encore.</p>':""}</div>`; }).join("")+'<p class="small muted">Une preuve : au moins deux pièces de sources différentes dont le recoupement ne laisse qu\'un nom. Un secret n\'est pas une preuve.</p>'; }
// L'accusation : on choisit les pièces qu'on présente.
function rAccuser(){ const sc=S.scene;
  if(!sc.k) return sc.prive?`<div class="card"><div class="eyebrow">Votre enquête · en privé</div><h2>Confronter un suspect</h2>
  <p>Seul à seul, sans Orsan. Si vos pièces tiennent, vous serez seul à connaître la vérité, et à décider quoi en faire.</p>
  <div class="acts">${Object.keys(SUSPECTS).map(k=>{ const off=statut(k)?"Plus accessible.":S.garnison[k]==="parti"?"Démis.":S.muets[k]?"Ne vous parle plus.":false; return actBtn("acck-"+k,"Confronter "+SUSPECTS[k].nom,"","",off); }).join("")}${actBtn("retour","Renoncer","","sans temps")}</div></div>`:`<div class="card bad"><div class="withp">${portrait("orsan","autorite")}<div><div class="eyebrow">Guilde · conseil fermé</div><h2>Qui renseigne Varek ?</h2></div></div>
  <p>Orsan vous écoute. « Un nom, et au moins deux faits qui ne viennent pas de la même bouche. Une fausse accusation salit un innocent, et prévient le coupable. »</p>
  <div class="acts">${Object.keys(SUSPECTS).map(k=>{ const off=(S.accuses||[]).includes(k)?"Déjà accusé à tort.":S.garnison[k]==="parti"?"Démis.":false; return actBtn("acck-"+k,"Accuser "+SUSPECTS[k].nom,"","",off); }).join("")}${actBtn("orsan-retour","Ne rien dire pour l'instant","","sans temps")}</div></div>`;
  const sel=sc.sel||[], P=pieces();
  return `<div class="card bad"><div class="withp">${portrait(sc.k,"mefiance")}<div><div class="eyebrow">${sc.prive?"Votre enquête · en privé":"Guilde · conseil fermé"}</div><h2>${sc.prive?"Face à ":"Contre "}${esc(SUSPECTS[sc.k].nom)}</h2></div></div><p class="small muted">${sc.prive?"Choisissez ce que vous lui mettez sous les yeux.":"Choisissez ce que vous présentez à Orsan."}</p>
  <div class="acts">${P.length?P.map(i=>`<button class="pill ${sel.includes(i.id)?"ok":""}" data-a="accp-${i.id}">${sel.includes(i.id)?"☑":"☐"} ${esc(i.texte)} <span class="muted">· ${esc(srcNom(i.ev.src))}</span></button>`).join(""):'<p class="muted">Vous n\'avez encore aucune pièce.</p>'}</div>
  <div class="acts">${actBtn("acc-go",sc.prive?"Le confronter":"Présenter à Orsan",sc.prive?"Une demi-journée. Orsan n'en saura rien.":"Une journée entière. Procédure officielle.","",sel.length?false:"Choisissez au moins une pièce.")}${actBtn("acc-retour","Revenir","","sans temps")}</div></div>`; }
function accuserV3(){ const sc=S.scene,k=sc.k,E=S.espion,G=S.garnison,Pz=SUSPECTS[k], sel=pieces().filter(i=>(sc.sel||[]).includes(i.id));
  const srcs=new Set(sel.map(i=>i.ev.src)), contre=sel.some(i=>!i.ev.set.includes(k));
  let inter=Object.keys(SUSPECTS); sel.forEach(i=>{ inter=inter.filter(x=>i.ev.set.includes(x)); });
  const valide=!contre&&srcs.size>=2&&inter.length===1&&inter[0]===k, prive=!!sc.prive; avancer(prive?1:2);
  if(valide&&k===E.qui){ perso("Devant les pièces, "+SUSPECTS[k].nom+" n'a pas pu nier."); if(prive) return aller({t:"confront",k}); return denoncer(k); }
  if(prive){ E.alerte=true;
    if(valide) return aller({t:"issue",titre:"Un alibi",por:[k,"indignation"],cls:"mid",xp:null,texte:Pz.Nom+" vous écoute, puis vous prouve où il était chaque soir de contact. L'un de vos témoins s'est trompé, de bonne foi.",appris:["Une pièce sincère peut être fausse. Laquelle ?","Personne d'autre ne le sait. Mais le véritable informateur se doute qu'on le cherche."]});
    if(k===E.qui) return aller({t:"issue",titre:"Il nie",por:[k,"neutre"],cls:"mid",xp:null,texte:Pz.Nom+" nie, sans s'émouvoir. "+(contre?"Vos propres pièces se contredisent.":srcs.size<2?"Tout vient de la même source.":"Vos pièces désignent encore plusieurs personnes."),appris:["S'il est coupable, il sera désormais sur ses gardes."]});
    S.muets[k]=true; return aller({t:"issue",titre:"Vous l'avez offensé",por:[k,"indignation"],cls:"bad",xp:null,texte:Pz.Nom+" vous dévisage. « Vous me soupçonnez ? » Il ne vous adressera plus la parole. Orsan, lui, n'en saura rien.",appris:["Une accusation, même privée, se paie."]}); }
  E.alerte=true;
  if(valide) return aller({t:"issue",titre:"Un alibi",por:[k,"indignation"],cls:"mid",xp:null,texte:"Vos pièces se tenaient. Mais "+Pz.nom+" prouve où il était chaque soir de contact. L'un de vos témoins s'est trompé, de bonne foi. Orsan ne vous en veut pas.",appris:["Une pièce sincère peut être fausse. Laquelle ?","Le véritable informateur sait maintenant qu'on le cherche."]});
  if(k===E.qui){ if(Pz.adj) G.relation=Math.max(0,G.relation-1); return aller({t:"issue",titre:"Il nie",por:[k,"neutre"],cls:"mid",xp:null,texte:Pz.Nom+" nie tout, calmement. Orsan secoue la tête : « "+(contre?"Tes propres pièces se contredisent.":srcs.size<2?"Tout ça vient de la même source. Il m'en faut deux.":"Ça désigne encore plusieurs personnes.")+" »",appris:["S'il est coupable, il sera désormais sur ses gardes."]}); }
  G.relation=Math.max(0,G.relation-(Pz.adj?2:1)); S.muets[k]=true; S.accuses=(S.accuses||[]).concat(k);
  return aller({t:"issue",titre:"Une accusation de trop",por:[k,"indignation"],cls:"bad",xp:null,texte:Pz.Nom+" passe une journée aux arrêts, puis Orsan lève l'accusation. "+Pz.Nom+" ne vous adressera plus la parole"+(k==="ysolde"?", et ne portera plus rien pour vous":"")+". Et quelque part, quelqu'un a compris qu'on le cherchait.",appris:["Confiance d'Orsan −"+(Pz.adj?2:1)+".","Le véritable informateur se méfie : ses réactions deviendront moins fiables."]}); }

// ===== v0.9.4 · Démasquer, c'est obtenir une vérité ; retourner, c'est entrer dans une relation de pouvoir =====
const MOTIF={aubergiste:["peur","peur"],sergent:["argent","argent"],maelys:["conviction","argent"],darian:["conviction","peur"],ysolde:["strategie","strategie"]};
const motif=k=>MOTIF[k][doctrinal()?0:1];
const FIAB={peur:.9,argent:.75,conviction:.55,strategie:.85};
const MOTS={aubergiste:["« Il m'a promis qu'on ne toucherait pas à l'auberge. J'ai une famille, moi. »","« Ses hommes savent où dorment mes enfants. Qu'auriez-vous fait ? »"],
  sergent:["« Mes dettes ne se paient pas avec une solde de sergent. »","« Il paie bien. Et il gagnera, vous verrez. »"],
  maelys:["« Il a raison sur l'Académie. Vous le savez aussi, Orsan. »","« Quand il aura le Gué, il lui faudra quelqu'un pour le tenir. Pourquoi pas moi ? »"],
  darian:["« J'ai servi sous ses ordres. On ne renie pas son capitaine parce qu'une commission l'a jugé. »","« Vous ne savez pas ce qu'il fait à ceux qui lui disent non. »"],
  ysolde:["Elle sourit, sans la moindre gêne. « Je voulais savoir ce qu'il était devenu. Je le sais maintenant. »","Elle ne baisse pas les yeux. « Je n'ai jamais travaillé pour lui. J'ai travaillé sur lui. Nuance. »"]};
const mot=k=>MOTS[k][doctrinal()?0:1];
const statut=k=>(S.statut||{})[k]||null;
function setStatut(k,v){ (S.statut=S.statut||{})[k]=v; if(v==="detenu"||v==="cache") S.muets[k]=true; }
function rConfront(){ const k=S.scene.k, P=SUSPECTS[k];
  return `<div class="card bad"><div class="withp">${portrait(k,"demasque")}<div><div class="eyebrow">Face à face · avant Orsan</div><h2>${esc(P.Nom)} ne peut plus nier</h2></div></div><p>${esc(mot(k))}</p>
  <p class="small muted">Vous êtes seul à le savoir, pour quelques heures encore.</p>
  <div class="acts">${actBtn("cf-denoncer","Le livrer à Orsan","La vérité éclate. Varek perd ses yeux au village.","")}${actBtn("cf-marchander","Marchander votre silence","Qu'il continue de renseigner Varek, mais qu'il travaille pour vous.","risqué")}${actBtn("cf-suspendre","Interrompre, et revenir plus tard","Il saura que vous détenez des preuves contre lui.","sans temps")}</div></div>`; }
function denoncer(k){ const E=S.espion,G=S.garnison,P=SUSPECTS[k]; E.actif=false; E.demasque=true; G.relation+=2; renomRoute(8,"un informateur de Varek démasqué");
  if(P.adj) G[k]="parti"; setStatut(k,"detenu");
  return aller({t:"issue",titre:"L'informateur est livré",por:[k,"demasque"],cls:"gold",texte:P.Nom+" est conduit devant Orsan."+(P.adj?" Orsan lui retire son insigne et "+(k==="maelys"?"la":"le")+" fait enfermer sous la Guilde : la garnison perd un défenseur, mais Varek perd ses yeux.":" Orsan "+(k==="ysolde"?"la":"le")+" fait garder sous la Guilde."),appris:["Varek ne connaît plus les départs d'Orsan : sa menace baisse.","Orsan vous fait pleinement confiance. Il veut vous parler."],suite:"role"}); }
const rangJ=()=>acad()?S.rang:(S.mentor?S.rang:-1);
const rangAdj=k=>S.garnison[k]==="S"?3:2;
function retourner(k,fiab,note){ const E=S.espion; if(S.confrontEnSuspens) S.confrontEnSuspens[k]=false; E.retourne=true; S.agent={k,motif:motif(k),fiab,etat:"actif",dernier:S.jour,rapport:null}; S.varek.soupcon=S.varek.soupcon||0;
  perso("J'ai retourné "+SUSPECTS[k].nom+". Il renseigne toujours Varek, mais il travaille pour moi.");
  return aller({t:"issue",titre:"Un agent double",por:[k,"neutre"],cls:"gold",xp:null,texte:note,appris:["Votre agent vous rapportera ce qu'il apprend des projets de Varek. À vous de choisir quoi en faire.","Si Varek remarque trop d'opérations ratées, il soupçonnera une fuite."]}); }
function marchander(k){ const P=SUSPECTS[k], m=motif(k), G=S.garnison;
  if(P.adj&&rangJ()<rangAdj(k)){
    if(!acad()&&!S.mentor&&S.renom>=60&&Math.random()<.5) return retourner(k,FIAB[m]-.15,P.Nom+" vous jauge. Votre réputation le fait hésiter, pas votre autorité. « Je vous dirai ce que je veux bien dire. » Une collaboration limitée.");
    if(Math.random()<.5){ G.relation=Math.max(0,G.relation-2); S.espion.alerte=true; avancer(6);
      return aller({t:"issue",titre:"Dénoncé le premier",por:[k,"indignation"],cls:"bad",xp:null,texte:P.Nom+" ne vous laisse pas le temps : il court chez Orsan et vous accuse de chantage. Vous passez trois jours aux arrêts avant d'être relâché, faute de preuve. Lui reste en place.",appris:["Un adjoint d'un rang supérieur au vôtre ne se laisse pas tenir.","Trois jours perdus. Confiance d'Orsan −2."]}); }
    const c=ennemi("adjoint",P.Nom,Math.max(S.niv+2,20),"ruse"); c.adjK=k; c.lignes=[["them",P.Nom+" tire son épée. « Personne ne saura. »"]]; return engagerC(c); }
  if(m==="argent"){ if((S.or||0)>=60){ S.or-=60; return retourner(k,FIAB[m],P.Nom+" compte les pièces deux fois. « Varek paie, vous payez. Je vous dirai ce qu'il prépare. »"); }
    return aller({t:"issue",titre:"Pas sans contrepartie",por:[k,"demasque"],cls:"mid",xp:null,texte:P.Nom+" hausse les épaules. « Varek paie. Vous, vous menacez. » Il faudrait 60 pièces d'or pour le convaincre.",appris:["Vous pouvez encore le livrer à Orsan, ou revenir avec de l'or."],suite:"confront-"+k}); }
  if(m==="conviction"&&Math.random()<.5){ return aller({t:"issue",titre:"Il refuse",por:[k,"demasque"],cls:"mid",xp:null,texte:P.Nom+" relève la tête. « Livrez-moi. Je préfère la caserne à la trahison. »",appris:["Il ne travaillera jamais pour vous."],suite:"denonce-"+k}); }
  if(m==="strategie") return retourner(k,FIAB[m],"Ysolde vous resserre une tisane. « Vous croyez me tenir ? Disons plutôt que nos intérêts se croisent. Je vous dirai ce qu'il prépare. Pas tout. »");
  return retourner(k,FIAB[m],P.Nom+" baisse les yeux. « D'accord. Je continuerai de lui parler, et je vous dirai tout. »"); }
function finAdjoint(issue){ const c=S.scene.c, k=c.adjK;
  if(issue==="victoire"){ S.garnison.relation++; return denoncer(k); }
  S.garnison.relation=Math.max(0,S.garnison.relation-2); S.espion.alerte=true; S.pv=Math.round(pvMax()*.3); avancer(6);
  return aller({t:"issue",titre:"Vaincu, puis accusé",cls:"bad",xp:null,texte:SUSPECTS[k].Nom+" vous laisse au sol et vous accuse d'agression. Trois jours aux arrêts.",appris:["Il reste en place, et il sait que vous savez."]}); }
// Les rapports de l'agent et la suspicion de Varek. Varek ne raisonne que sur ce qu'il observe : les opérations qui échouent.
function cibleRapt(){ const V=S.varek; let k=V.dernierRapt==="forgeron"?"guerisseuse":"forgeron"; if(k==="forgeron"&&!(S.convoi&&S.jour>=S.convoi.jour+3)) k="guerisseuse"; return k; }
function hausseSoupcon(n){ const V=S.varek; V.soupcon=(V.soupcon||0)+n; verifSoupcon(); }
function verifSoupcon(){ const A=S.agent, V=S.varek; if(!A||A.etat==="compromis") return;
  if(V.soupcon>=85){ A.etat="compromis"; S.espion.actif=false; const P=SUSPECTS[A.k]; if(P.adj) S.garnison[A.k]="parti"; else setStatut(A.k,"cache");
    dire(P.Nom+(P.adj?" a déserté la Guilde dans la nuit.":" a disparu du village.")+" Varek avait compris.","bad"); perso("Mon agent a été démasqué par Varek. Il a fui."); return; }
  if(V.soupcon>=50&&A.etat==="actif"){ A.etat="soupconne"; dire("Votre agent vous fait savoir qu'un lieutenant de Varek vérifie tout ce qu'il rapporte. Il sera plus lent, et plus prudent.","rum"); }
  else if(V.soupcon<35&&A.etat==="soupconne") A.etat="actif"; }
function agentMatin(){ const A=S.agent, V=S.varek; if(!A||A.etat==="compromis") return;
  verifSoupcon(); if(A.etat==="compromis") return; V.soupcon=Math.max(0,(V.soupcon||0)-3);
  ravitoMatin();
  if(S.jour-A.dernier<(A.etat==="soupconne"?3:2)) return; A.dernier=S.jour;
  const G=S.garnison, mi=(G.missions||[]).findIndex(m=>m[0]>S.jour&&m[0]-S.jour<=4), P=SUSPECTS[A.k];
  if(mi>=0&&!G.raptTente[mi]&&(!A.rapport||A.rapport.mi!==mi)){ const vrai=Math.random()<A.fiab, c=cibleRapt(), cible=vrai?c:(c==="forgeron"?"guerisseuse":"forgeron");
    const retenu=A.motif==="strategie"&&Math.random()<.3;
    if(retenu){ A.rapport=null; addInfo({id:"agent-tait-"+S.jour,sujet:"fort",texte:"Ysolde vous parle de tout, sauf de la prochaine mission d'Orsan. Elle change de sujet avec élégance.",source:"Ysolde",sk:"ysolde",vrai:true}); return; }
    A.rapport={mi,jour:G.missions[mi][0],cible,vrai,choix:null}; A.nb=(A.nb||0)+1;
    addInfo({id:"agent-r-"+mi,sujet:"fort",texte:"Votre agent : Varek frappera le premier jour de la prochaine mission d'Orsan (jour "+G.missions[mi][0]+"). Cible : "+(cible==="forgeron"?"Ivan":"Hilda")+".",source:"Votre agent ("+P.nom+")",vrai}); return; }
  if(!A.ravito&&!V.vaincu&&Math.random()<.6){ const vrai=Math.random()<A.fiab, j=S.jour+1+Math.floor(Math.random()*2);
    A.ravito={jour:j,vrai,choix:null}; A.nb=(A.nb||0)+1; addInfo({id:"agent-rav-"+S.jour,sujet:"fort",texte:"Votre agent : un convoi de ravitaillement du fort passera par la route du nord, la nuit du jour "+j+".",source:"Votre agent ("+P.nom+")",vrai}); return; }
  const faits=[["Le fort compte "+(4+V.milice)+" postes de garde la nuit. Le lieutenant les inspecte à l'aube.",true],["Varek a reçu "+(V.milice||0)+" lots d'armes depuis le début du mois.",true],[V.captifs.length?"Les captifs sont gardés dans la tour basse, côté est.":"Le fort ne retient plus personne, pour l'instant.",true]];
  const f=pick(faits); A.nb=(A.nb||0)+1; addInfo({id:"agent-f-"+S.jour,sujet:"fort",texte:"Votre agent : "+f[0],source:"Votre agent ("+P.nom+")",vrai:Math.random()<A.fiab}); }
// Le ravitaillement du fort : une occasion de plus de gêner Varek, et de faire monter ses soupçons.
function ravitoMatin(){ const A=S.agent, R=A.ravito; if(!R||S.jour<=R.jour) return; A.ravito=null; const V=S.varek;
  if(!R.choix||R.choix==="rien") return;
  if(!R.vrai){ dire("La route du nord est restée vide toute la nuit. Votre agent s'était trompé, ou vous a menti.","bad"); return; }
  if(R.choix==="guilde"){ V.milice=Math.max(0,V.milice-1); xpGarnison(1,"en interceptant un convoi de Varek"); dire("La Guilde a intercepté le convoi de ravitaillement du fort. La milice de Varek s'affaiblit.","good"); hausseSoupcon(25); return; }
  if(!heroDispo()){ dire("Vous n'avez pas pu être sur la route du nord cette nuit-là.","bad"); return; }
  if(Math.random()<clamp(.55+.03*(S.niv-varekNiv()),.2,.9)){ V.milice=Math.max(0,V.milice-1); gagnerOr(30,"convoi de Varek"); dire("Vous avez attaqué le convoi du fort. Les charrettes brûlent sur la route du nord.","good"); hausseSoupcon(15); }
  else { S.pv=Math.max(1,Math.round(S.pv*.6)); dire("L'escorte du convoi était plus forte que prévu. Vous battez en retraite.","bad"); } }
const heroDispo=()=>(S.lieu||"village")==="village"&&!(S.camp&&S.camp.eloigne)&&S.scene.t!=="cellule"&&S.scene.suite!=="cellule";
function carteAgent(){ const A=S.agent; if(!A||A.etat==="compromis") return ""; const R=A.rapport, P=SUSPECTS[A.k], RV=A.ravito;
  const etat=A.etat==="soupconne"?"Il se sait surveillé.":"Sa couverture tient.";
  const b=R&&!R.choix&&S.jour<R.jour?actBtn("ag-rien","Ne rien faire","Personne ne saura que vous saviez.","sûr")+actBtn("ag-veille","Monter la garde vous-même","Vous défendrez la cible. Si vous la sauvez, cela peut passer pour de la chance.","risqué")+actBtn("ag-guilde","Prévenir la Guilde anonymement","La Guilde sera prête. Varek remarquera que son plan était connu.",""):"";
  const b2=RV&&!RV.choix&&S.jour<=RV.jour?actBtn("agr-rien","Convoi : ne rien faire","","sûr")+actBtn("agr-attaque","Attaquer le convoi vous-même","Une nuit sur la route du nord.","risqué")+actBtn("agr-guilde","Signaler le convoi à la Guilde","Anonymement. Varek se demandera comment on savait.",""):"";
  return `<div class="lieu"><div class="withp">${portrait(A.k,A.etat==="soupconne"?"mefiance":"neutre")}<div><div class="eyebrow">Votre agent double</div><h3>${esc(P.Nom)}</h3></div></div><p class="small muted">${etat}${R&&R.choix?" Votre décision pour le jour "+R.jour+" : "+({rien:"ne rien faire",veille:"monter la garde",guilde:"prévenir la Guilde"})[R.choix]+".":""}</p>${b?`<div class="acts">${b}</div>`:""}${b2?`<p class="small">Convoi du fort, nuit du jour ${RV.jour} :</p><div class="acts">${b2}</div>`:""}</div>`; }
function agentChoixRavito(a){ const R=S.agent.ravito; if(!R) return; R.choix=a; aller({t:"issue",titre:"Décision prise",cls:"mid",xp:null,texte:a==="rien"?"Vous laissez passer le convoi.":a==="attaque"?"Vous serez sur la route du nord.":"Un pli sans signature partira pour la Guilde.",appris:[]}); }
function agentChoix(a){ const R=S.agent.rapport; if(!R) return; R.choix=a; aller({t:"issue",titre:"Décision prise",cls:"mid",xp:null,texte:a==="rien"?"Vous gardez l'information pour vous.":a==="veille"?"Vous serez là, le jour venu.":"Un pli sans signature partira ce soir pour la Guilde.",appris:[]}); }
// Appelé au moment où Varek frappe : la décision du joueur peut déjouer l'opération.
function raptDejoue(){ const A=S.agent; if(!A||!A.rapport||!peutRapt()) return false; const R=A.rapport, mi=missionIndex(); if(R.mi!==mi||!R.choix||R.choix==="rien") return false;
  const juste=R.vrai&&R.cible===cibleRapt(), V=S.varek;
  if(!juste){ dire("Vous attendiez les hommes de Varek ailleurs. Votre agent s'était trompé, ou vous a menti.","bad"); return false; }
  if(R.choix==="guilde"){ hausseSoupcon(30); xpGarnison(1,"en déjouant un enlèvement"); dire("Les sentinelles de la Guilde attendaient les hommes de Varek. L'enlèvement échoue.","good"); perso("Grâce à mon agent, la Guilde a déjoué un enlèvement. Varek va se poser des questions."); return true; }
  if(!heroDispo()){ dire("Vous deviez monter la garde, mais vous n'étiez pas au village.","bad"); return false; }
  const p=clamp(.5+.03*(S.niv-varekNiv()),.2,.9);
  if(Math.random()<p){ hausseSoupcon(12); gagnerXP(8*S.niv); dire("Vous étiez là. Les hommes de Varek repartent les mains vides.","good"); perso("J'ai défendu "+(R.cible==="forgeron"?"Ivan":"Hilda")+" moi-même. Pour Varek, ça peut passer pour de la chance."); return true; }
  S.pv=Math.max(1,Math.round(S.pv*.5)); dire("Vous étiez là, mais ils étaient trop nombreux.","bad"); return false; }

// ===== v0.9.5 · Varek, interlocuteur =====
// Deux chemins : l'infiltration (le héros force la porte) ou l'invitation (Varek a appris que le héros garde ses secrets).
// Varek dit ce qui sert ses intérêts. L'ancien révolté veut que l'Académie reconnaisse l'injustice ; le despote veut affaiblir la Guilde.
function varekMatin(){ const A=S.agent, R=S.rdv=S.rdv||{}; if(!A||A.etat==="compromis"||R.vu||R.ferme||R.invite||S.varek.vaincu) return;
  if(S.jour>=15&&(A.nb||0)>=2){ R.invite=S.jour; S.evt.push({t:"invitVarek"}); } }
function rInvitVarek(){ return `<div class="card night"><div class="eyebrow">Sous votre porte, au matin</div><h2>Un pli sans cachet</h2>
  <p>Une écriture serrée, militaire. « On me dit que vous gardez pour vous ce que d'autres courraient raconter à Orsan. Cela m'intéresse. Le vieux moulin, à la nuit tombée. Seul. — V. »</p>
  <p class="small muted">Il sait donc qui vous êtes. Et il sait quelque chose de ce que vous faites.</p>
  <div class="acts">${actBtn("retour","Garder le pli","Vous pourrez vous rendre au moulin une prochaine nuit.","sans temps")}</div></div>`; }
function carteVarekNuit(){ const A=S.agent, R=S.rdv||{}; if(!A||R.ferme||S.varek.vaincu||S.moment!==1) return ""; const b=[];
  if(R.invite&&!R.vu) b.push(actBtn("vk-moulin","Se rendre au vieux moulin","Varek vous y attend. Seul, a-t-il écrit.","risqué"));
  else if(R.contact) b.push(actBtn("vk-moulin","Retourner au vieux moulin","« La porte reste ouverte », avait-il dit.","risqué",S.jour<R.prochaine?"Pas avant le jour "+R.prochaine+".":false));
  if(!R.vu&&A.etat!=="compromis"&&(A.nb||0)>=3) b.push(actBtn("vk-infil","Se glisser dans le fort jusqu'à Varek","Votre agent vous a appris assez pour passer. Une sentinelle, peut-être.","risqué"));
  return b.length?`<div class="lieu"><div><div class="eyebrow">De nuit</div><h3>Voir Varek en face</h3></div><div class="acts">${b.join("")}</div></div>`:""; }
function infiltrer(){ const c=ennemi("sentinelle","Sentinelle du fort",Math.max(S.niv,varekNiv()-6),"brut"); c.lignes=[["them","Une sentinelle, seule, au pied de la tour. Il faut la faire taire sans bruit."]]; engagerC(c); }
function finSentinelle(issue){ if(issue==="victoire"){ (S.rdv=S.rdv||{}).route="infil"; return aller({t:"varekNuit",st:0}); }
  avancer(1); S.pv=Math.max(1,Math.round(S.pv*.5)); return aller({t:"issue",titre:"L'alerte est donnée",cls:"bad",xp:null,texte:"La sentinelle crie. Vous fuyez sous les torches.",appris:["Varek saura que quelqu'un a tenté d'entrer."]}); }
const VK={ intro:{infil:()=>"Vous poussez la porte de sa chambre dans le noir. Varek se redresse sur sa couche. Son épée est accrochée au mur, trop loin. Il ne tente rien. « Assieds-toi. Si tu voulais me tuer, ce serait fait. »",
    invite:()=>"Une silhouette attend contre la meule. Varek, sans arme visible. « Tu es venu. Et seul, en plus. Tu n'es pas comme eux. »"},
  intentions:()=>doctrinal()?"« Je ne veux pas le Gué. Je veux que l'Académie dise ce qu'elle a fait. Qu'un homme a été radié pour avoir dit non à une exécution. Orsan était là. Il s'est tu. »":"« Le Gué tiendra mieux sous ma main que sous la sienne. Orsan obéit à des gens qui ne viendront jamais ici. Moi, je suis là. »",
  offre:()=>doctrinal()?"« Aide-moi à faire parler Orsan. Devant la Guilde, devant l'Académie. Ensuite, je partirai. »":"« Aide-moi à écarter Orsan. Sans lui, la Guilde se divise, et personne n'a besoin de mourir au gué. »"};
function rVarekNuit(){ const sc=S.scene, R=S.rdv;
  if(sc.st===0&&R.vu) sc.st=1, sc.msg="« Tu as réfléchi ? » Il n'a pas bougé depuis la dernière fois.";
  if(sc.st===0) return `<div class="card night"><div class="withp">${portrait("varek","neutre")}<div><div class="eyebrow">${R.route==="infil"?"Fort de Varek · sa chambre":"Le vieux moulin · de nuit"}</div><h2>Varek</h2></div></div><p>${VK.intro[R.route]()}</p>
    <div class="acts">${actBtn("vkn-citer","Lui exposer ce que vous savez, en nommant votre source","Il saura que son informateur travaille pour vous.","risqué")}${actBtn("vkn-taire","Lui exposer ce que vous savez, sans votre source","Il cherchera d'où vous le tenez.","")}${actBtn("vkn-ecouter","Le laisser parler","","")}</div></div>`;
  return `<div class="card night"><div class="withp">${portrait("varek",doctrinal()?"trahison":"defi")}<div><div class="eyebrow">${R.route==="infil"?"Fort de Varek · sa chambre":"Le vieux moulin · de nuit"}</div><h2>Ce qu'il veut</h2></div></div><p>${esc(sc.msg||"")}</p><p>${VK.intentions()}</p><p>${VK.offre()}</p>
    <p class="small muted">Ce qu'il dit est dans vos archives. Rien ne vous oblige à le croire.</p>
    <div class="acts">${actBtn("vkn-partir","Partir sans un mot","","")}${actBtn("vkn-refuser","Refuser, mais garder le contact","« La porte reste ouverte », dira-t-il.","")}${actBtn("vkn-pacte","Accepter de faire tomber Orsan","Un pacte avec Varek. Il sert d'abord ses intérêts.","risqué")}${R.route==="infil"?actBtn("vkn-tuer","Tenter de le tuer","Il est désarmé. Son lieutenant dort à côté.","mortel"):""}</div></div>`; }
function varekNuitChoix(a){ const sc=S.scene, R=S.rdv=S.rdv||{}, V=S.varek, A=S.agent, P=A?SUSPECTS[A.k]:null;
  if(sc.st===0){ let msg="";
    if(a==="citer"){ V.respect++; msg="« "+(P?P.Nom:"Mon informateur")+"… » Il rit doucement. « Tu ne mens pas. C'est rare. Je m'en souviendrai. Lui aussi. »"; hausseSoupcon(100); perso("J'ai dit à Varek que son informateur travaillait pour moi. Il ne l'oubliera pas."); }
    else if(a==="taire"){ msg=doctrinal()?"« Tu protèges ta source. Bien. Un homme qui protège les siens, on peut lui parler. »":"« Qui te l'a dit ? » Il vous fixe longtemps. Vous ne répondez pas. Il note quelque chose, quelque part."; if(!doctrinal()) hausseSoupcon(20); }
    else msg="Il parle d'abord, longtemps, comme quelqu'un qui n'a pas parlé depuis des semaines.";
    const om=orsanMent();
    addInfo({id:"vk-orsan",sujet:"varek",texte:doctrinal()&&!om?"Varek, de nuit : « Orsan n'a pas signé le rapport. Mais il était dans la salle, et il s'est tu. »":"Varek, de nuit : « Orsan a signé le rapport qui m'a radié. »",source:"Varek, en face",sk:"varek",vrai:doctrinal()?true:om});
    addInfo({id:"vk-morts",sujet:"varek",texte:"Varek, de nuit : « Je n'ai jamais voulu un seul mort au gué. »",source:"Varek, en face",sk:"varek",vrai:doctrinal()});
    addInfo({id:"vk-acad",sujet:"varek",texte:"Varek, de nuit : « J'ai été radié pour avoir refusé une exécution. »",source:"Varek, en face",sk:"varek",vrai:doctrinal()});
    perso("J'ai vu Varek, de nuit. Il m'a dit ce qu'il voulait, et m'a proposé de faire tomber Orsan.");
    return aller({t:"varekNuit",st:1,msg}); }
  const j0=S.jour; R.vu=true; R.fait=true; avancer(1); if(a!=="refuser") R.ferme=true;
  if(a==="partir") return aller({t:"issue",titre:"Sans un mot",por:["varek","neutre"],cls:"night",xp:null,texte:"Vous vous levez et partez. Il ne vous retient pas. « Tu reviendras. Ils reviennent tous. »",appris:[]});
  if(a==="refuser"){ if(!R.contact) V.respect++; R.contact=true; R.prochaine=j0+3; return aller({t:"issue",titre:"La porte reste ouverte",por:["varek","respect"],cls:"night",xp:null,texte:"« Non. » Il hoche la tête, sans colère. « La porte reste ouverte. Pas longtemps. »",appris:["Vous pourrez revenir au moulin dans trois jours."]}); }
  if(a==="pacte"){ R.pacte=true; const om=orsanMent(), faux=!doctrinal();
    R.doc=faux?"faux":om?"signe":"commission";
    addInfo({id:"vk-rapport",sujet:"varek",texte:R.doc==="commission"?"Copie du rapport de la commission qui a radié Varek, remise par Varek. Orsan ne l'a pas signé, mais son nom figure parmi les témoins présents.":"Copie du rapport de radiation de Varek, avec la signature d'Orsan, remise par Varek.",source:"Varek",sk:"varek",vrai:!faux});
    if(doctrinal()) V.treve=S.jour+5; else { V.utilise=true; V.opPacte=j0+2; }
    perso("J'ai accepté le marché de Varek. Il m'a remis "+(R.doc==="commission"?"le rapport de la commission : Orsan n'a pas signé, mais il figure parmi les témoins.":"une copie du rapport, signée d'Orsan.")+(doctrinal()?" Il promet de ne plus toucher au village pendant cinq jours.":""));
    return aller({t:"issue",titre:"Un pacte",por:["varek","defi"],cls:"bad",xp:null,texte:"Il sort un papier plié d'une sacoche. "+(R.doc==="commission"?"« Le rapport de la commission. Ce n'est pas sa signature. Lis la liste des témoins. »":"« Le rapport. Avec sa signature. Montre-le à qui tu veux. »")+(doctrinal()?" « Et pendant cinq jours, personne ne sera enlevé. Tu as ma parole. »":" Il sourit. « Fais-en bon usage. »"),appris:["Copie du rapport ajoutée à vos archives. Est-elle authentique ? Quelqu'un qui connaît les papiers de l'Académie saurait le dire.",doctrinal()?"Trêve de cinq jours.":"Vous ne savez pas encore ce que Varek fera de votre accord."]}); }
  if(a==="tuer"){ const c=ennemi("lieutenant","Lieutenant de Varek",Math.max(S.niv+2,varekNiv()-2),"ruse"); c.lignes=[["them","La porte s'ouvre à la volée. Son lieutenant, épée nue. Varek, lui, ne bouge pas."]]; return engagerC(c); } }
function finLieutenant(issue){ if(issue==="victoire"){ S.varek.crainte=true; perso("J'ai vaincu le lieutenant de Varek dans sa propre chambre, puis j'ai fui."); return aller({t:"issue",titre:"Vous fuyez",cls:"mid",texte:"Le lieutenant tombe. Varek a déjà décroché son épée. Vous sautez par la fenêtre et disparaissez dans le noir.",xp:null,appris:["Varek vous craint désormais. Il ne vous fera plus jamais confiance."]}); }
  S.pv=Math.round(pvMax()*.3); return aller({t:"issue",titre:"Capturé",cls:"bad",texte:"Le lieutenant vous désarme. On vous traîne dans une cellule. Varek passe devant la grille sans un mot.",xp:null,appris:[],suite:"cellule"}); }
// Ysolde reconnaît les papiers de l'Académie. Elle peut se tromper, rarement.
function ysoldeRapport(){ const i=S.infos.find(x=>x.id==="vk-rapport"); if(!i||i.verifY) return; i.verifY=true; const juste=Math.random()<.85, dit=juste?i.vrai:!i.vrai;
  const com=S.rdv&&S.rdv.doc==="commission", vraiTxt=com?"Le papier et le sceau de la commission. Authentique. Orsan était là, son nom le dit. Ce qu'il savait, ce papier ne le dit pas.":"Le papier, le sceau, la main d'Orsan. C'est authentique.";
  addInfo({id:"ys-rapport",sujet:"varek",texte:"Ysolde, après avoir examiné la copie du rapport : « "+(dit?vraiTxt:"Le sceau est trop net, et cette main n'est pas la bonne. C'est un faux, et un bon.")+" »",source:"Ysolde",sk:"ysolde",vrai:juste});
  return aller({t:"issue",titre:"Ysolde examine le rapport",por:["ysolde","mefiance"],cls:"mid",xp:null,texte:"Elle le tient longtemps à la lumière. "+(dit?(com?"« C'est authentique. » Elle pose le doigt sur la liste des témoins. « Orsan était dans la salle. Ce qu'il savait, ce papier ne le dit pas. »":"« C'est authentique. » Elle replie le papier sans un mot de plus sur Orsan."):"« C'est un faux. » Elle sourit à peine. « Il a toujours su ce que les gens voulaient voir. »"),appris:["Ajouté à vos archives."]}); }
// ===== v0.9.2 · Ysolde : une habitante de Valdren, d'abord =====
function ysoldeLieu(){ if(S.moment===1) return S.jour%3===0?null:"l'auberge du Gué"; return S.jour%2?"la Guilde":"la forge d'Ivan"; }
const Y=()=>S.ysolde=S.ysolde||{parle:0,varek:0,jour:0,news:0,msg:-9};
const Y_LIGNES=["« Les convois, voyez-vous, c'est comme les gens : on sait tout d'eux en regardant leurs retards. »","Elle vous sert une tisane sans vous demander votre avis. « Vous avez l'air de quelqu'un qui dort mal. »","« Orsan m'a fait sortir de ma retraite. Je n'ai jamais su lui dire non. Un défaut. »","« Vous écoutez plus que vous ne parlez. C'est rare, à votre âge. »","Elle classe des plis sans les regarder. « Le jour où une lettre arrivera en avance, je saurai que quelque chose ne va pas. »"];
function carteYsolde(){ const L=ysoldeLieu(); if(!L) return ""; const y=Y(), deja=y.jour===S.jour;
  if(statut("ysolde")==="detenu") return `<div class="lieu"><div class="withp">${portrait("ysolde","froideur")}<div><div class="eyebrow">La caserne</div><h3>Ysolde</h3></div></div><p class="small muted">Elle est gardée à la caserne. On dit qu'elle y reçoit, l'air de rien, la moitié du village.</p></div>`;
  if(statut("ysolde")==="cache") return "";
  if(S.muets.ysolde) return `<div class="lieu"><div class="withp">${portrait("ysolde","mefiance")}<div><div class="eyebrow">${Maj(L)}</div><h3>Ysolde</h3></div></div><p class="small muted">Elle vous salue d'un signe de tête, sans s'arrêter.</p></div>`;
  const rap=S.infos.find(x=>x.id==="vk-rapport"&&!x.verifY);
  return `<div class="lieu"><div class="withp">${portrait("ysolde","neutre")}<div><div class="eyebrow">${Maj(L)}</div><h3>Ysolde</h3></div></div><p class="small muted">Une femme aux cheveux d'argent qui organise les convois et les plis de la Guilde.</p><div class="acts">${rap?actBtn("ys-rapport","Lui montrer la copie du rapport","Elle connaît les papiers de l'Académie.","sans temps"):""}${actBtn("ys-bavarder","Bavarder","","sans temps",deja?"Elle est occupée. Revenez demain.":false)}${actBtn("ys-routes","Demander des nouvelles des routes","","sans temps",y.news===S.jour?"Déjà fait aujourd'hui.":false)}${actBtn("ys-message","Lui confier un message pour Orsan","Elle le portera sans dire de qui il vient.","sans temps",S.jour-y.msg<3?"Elle porte déjà le vôtre.":false)}${actBtn("ys-varek","Évoquer Varek","","sans temps",deja?"Pas aujourd'hui.":false)}${S.infos.some(i=>i.id==="ysolde-dossier")&&!y.papiers?actBtn("ys-papiers","Lui demander ses papiers de l'Académie","Elle a dit les avoir gardés. Pas pour vous. Pas encore.","sans temps",deja?"Pas aujourd'hui.":false):""}</div></div>`; }
function ysoldeChoix(a){ const y=Y();
  if(a==="bavarder"){ y.jour=S.jour; y.parle++; const force=S.niv>=25&&(S.stats.obs||0)<3;
    return aller({t:"issue",titre:"Ysolde",por:["ysolde",force&&y.parle===2?"amusement":"bienveillance"],cls:"mid",xp:null,texte:force&&y.parle===2?"Elle vous détaille de haut en bas. « Vous êtes peut-être capable de vaincre dix hommes. Mais savez-vous lequel des dix vous ment ? »":Y_LIGNES[(y.parle-1)%Y_LIGNES.length],appris:[]}); }
  if(a==="routes"){ y.news=S.jour; const C=S.convoi;
    if(C&&!y.bram){ y.bram=true; addInfo({id:"ysolde-route",sujet:"varek",texte:"Ysolde : « Bram n'aurait jamais pris la route du nord avec une telle cargaison. Pas sans raison. Et certainement pas sans en avertir quelqu'un. »",source:"Ysolde",sk:"ysolde",vrai:true});
      return aller({t:"issue",titre:"Une anomalie",por:["ysolde","mefiance"],cls:"ok",xp:null,texte:"Ysolde pose sa plume. « Bram n'aurait jamais pris la route du nord avec une telle cargaison. Pas sans raison. Et certainement pas sans en avertir quelqu'un. »",appris:["Ajouté à vos archives."]}); }
    const L=sujetsEcoute().filter(x=>x.vrai&&["raid","foret","dragon"].includes(x.t)), x=L.length?pick(L):null;
    if(x) addInfo({id:"ysolde-"+x.t,sujet:x.sujet,texte:x.txt,source:"Ysolde (nouvelles des routes)",sk:"ysolde",vrai:true});
    return aller({t:"issue",titre:"Les routes",por:["ysolde","neutre"],cls:"mid",xp:null,texte:x?"Ysolde vous résume les nouvelles des messagers. "+x.txt:"« Rien qui vaille d'être répété. C'est déjà une nouvelle. »",appris:x?["Ajouté à vos archives."]:[]}); }
  if(a==="message"){ y.msg=S.jour; S.garnison.relation++; return aller({t:"issue",titre:"Un pli pour Orsan",por:["ysolde","bienveillance"],cls:"ok",xp:null,texte:"Ysolde glisse votre message parmi les siens. « Il saura ce qu'il doit savoir. Pas de qui ça vient. »",appris:["Orsan reçoit votre avis : confiance +1."]}); }
  if(a==="rapport") return ysoldeRapport();
  if(a==="papiers"){ y.jour=S.jour; const raison=(S.rdv&&S.rdv.vu)||S.infos.some(i=>["vk-orsan","recitVarek","jv-orsan"].includes(i.id));
    if(!raison) return aller({t:"issue",titre:"Ysolde",por:["ysolde","froideur"],cls:"night",xp:null,texte:"« Pour y chercher quoi ? » Elle referme son écritoire. « Revenez quand vous saurez ce que vous cherchez. »",appris:[]});
    y.papiers=true; addInfo({id:"ys-liste",sujet:"varek",texte:"Liste des présents à la commission qui a radié Varek, gardée par Ysolde : le nom d'Orsan y figure.",source:"Ysolde, ses papiers de l'Académie",sk:"ysolde",vrai:true});
    perso("Ysolde m'a donné une page de son dossier : la liste des présents à la commission. Orsan y était. Le reste, elle le garde.");
    return aller({t:"issue",titre:"Une page jaunie",por:["ysolde","faille"],cls:"ok",xp:null,texte:"Elle sort une feuille d'un coffret, et une seule. « La liste des présents à la commission. Le reste, je le garde. » Elle vous la tend sans la lâcher tout de suite. « Je ne vous la donne pas pour perdre Orsan. Je vous la donne pour qu'on entende Varek, une fois. »",appris:["Ajouté à vos archives. Ce papier prouve une présence, pas une signature."]}); }
  if(a==="varek"&&S.rdv&&S.rdv.vu&&!y.apresRdv){ y.jour=S.jour; y.apresRdv=true; const t=doctrinal()?"Vous lui dites que vous l'avez vu. Elle se tait longtemps. « Il dit vrai sur l'Académie. Sur lui-même, je ne sais plus. »":"Vous lui dites que vous l'avez vu. « Il t'a dit ce que tu voulais entendre. C'était déjà son talent à seize ans. » Elle n'ajoute rien."; perso("Ysolde, sur ma rencontre avec Varek : « "+t.split("« ")[1].split(" »")[0]+" »"); return aller({t:"issue",titre:"Ysolde",cls:"night",xp:null,texte:t,appris:[]}); }
  if(a==="varek"){ y.jour=S.jour; y.varek++; const t=y.varek===1?"Elle se tait un instant. « Varek… On en dit beaucoup. Peu le connaissent. » Puis elle parle d'autre chose.":
      doctrinal()?(y.varek===2?"« L'Académie a la mémoire courte quand ça l'arrange. » Elle n'en dira pas plus.":"Elle regarde longtemps vers le nord. « Il y a des fautes qu'on ne répare pas en les oubliant. »"):(y.varek===2?"« Il n'a pas toujours été ce qu'on raconte. » Sa voix se brise à peine.":"« Je ne pardonne pas ce qu'il fait. Je me souviens seulement de ce qu'il était. »");
    if(y.varek>=3&&y.msg>0) addInfo({id:"ysolde-dossier",sujet:"fuite",texte:"Ysolde, à mi-voix : « J'ai gardé des papiers de l'Académie. Pas pour vous. Pas encore. »",source:"Ysolde",sk:"ysolde",vrai:true,piste:"ysolde"});
    perso(y.varek===1?"Ysolde a réagi étrangement quand j'ai parlé de Varek.":"Ysolde, encore, sur Varek : « "+t.split("« ")[1]?.split(" »")[0]+" »");
    return aller({t:"issue",titre:"Ysolde",por:["ysolde",y.varek>=2?"faille":"neutre"],cls:"night",xp:null,texte:t,appris:[]}); } }
function preparer(k){ S.plantes[REMEDES[k].cout]--; S.remedes[k]++; S.scene.msg="Hilda pile, filtre, et vous tend un flacon : "+REMEDES[k].nom.toLowerCase()+"."; }
function boire(k){ S.remedes[k]--;
  if(k==="baume"||k==="tisane"){ S.pv=Math.min(pvMax(),S.pv+Math.round(pvMax()*(k==="baume"?.4:.25))); dire(REMEDES[k].nom+" : vos forces remontent.","good"); }
  else if(k==="elixir"){ S.pv=pvMax(); S.blessure=0; dire("Élixir de cendre : soigné entièrement, blessure refermée.","good"); }
  else { S.prep[k]=true; dire(REMEDES[k].nom+" : prêt pour votre prochain combat.","good"); } }
function appliquerPrep(c){ const dr=c.kind==="dragon";
  if(S.prep.onguent){ S.prep.onguent=false; c.venin=dr?.01:.05; c.lignes.push(["good","Onguent noir sur la lame : chaque tour lui coûtera "+(dr?1:5)+" % de ses forces."]); }
  if(S.prep.infusion){ S.prep.infusion=false; c.infusion=true; c.lu=true; c.lignes.push(["good","Infusion de lichen : tout ralentit. Vous lisez sa garde, vos appuis sont plus légers."]); }
  if(S.prep.voile){ S.prep.voile=false; c.voile=true; c.lignes.push(["good","Voile lunaire : le premier coup encaissé sera réduit de moitié."]); }
  if(S.arme==="arc"&&!dr&&c.pv>1){ const d=Math.min(c.pv-1,Math.max(1,Math.round(attJ()*1.4*rnd(.85,1.15)))); c.pv-=d; c.inflige+=d; c.lignes.push(["you","Vous tirez avant le contact : "+d+" dégâts."]); } }
function gainDext(ap){ const w=S.arme,av=dextR(w); S.dext[w]+=affinite(w)?1.5:1; if(dextR(w)>av) ap.push("Dextérité à "+(w==="arc"?"l'arc":"la "+ARMES[w].nom.toLowerCase())+" rang "+dextR(w)+" : attaque +4 %"+(w==="dague"?", esquive +5 %":w==="arc"?", l'adversaire vous manque plus souvent":", garde plus sûre")+"."); }
// Varek : 22 au départ, +4 par palier de préparation, +2 par otage repris, +1 tous les six jours. Plafond 45.
const OTAGES={forgeron:"Ivan le forgeron",guerisseuse:"Hilda la guérisseuse"}, RAPTS=[8,15,22], RENOM_DEPART=60;
function varekNiv(){ const V=S.varek; return Math.min(45,22+4*V.stage+2*V.repris+V.milice+Math.floor((Math.min(S.jour,JOURS)-1)/6)); }
function sortVarek(){ const V=S.varek; if(V.evade||V.repris>=1) return "mort"; if(V.defaites===0&&S.renom<30) return "relache"; return "capture"; }
const pris=k=>S.varek.captifs.includes(k);
// La Guilde est une antenne indépendante de l'Académie régionale : Valdren n'est pas sans défense.
// Les missions d'Orsan sont tirées avec la graine ; les adjoints montent en grade par ce qu'ils vivent, pas par le calendrier.
function orsanAbsent(j=S.jour){ return suspendu(j)||(S.garnison.missions||[]).some(m=>j>=m[0]&&j<=m[1]); }
function missionIndex(j=S.jour){ return (S.garnison.missions||[]).findIndex(m=>j>=m[0]&&j<=m[1]); }
const missionJourUn=()=>(S.garnison.missions||[]).some(m=>m[0]===S.jour);
function heroRangS(){ return acad()&&S.rang===3; }
const nbS=()=>ADJ.filter(k=>S.garnison[k]==="S").length, nbA=()=>ADJ.filter(k=>S.garnison[k]==="A").length;
function defenseVillage(){ const G=S.garnison; return Math.max(0,cmdBonus()+2*nbA()+4*nbS()+G.fortif*2+(heroRangS()?4:0)-2*G.pertes); }
const espionActif=()=>!!(S.espion&&S.espion.actif);
function menaceVarek(){ return 6+S.varek.stage*2+Math.ceil(S.varek.milice/2)+S.varek.herbesGuerre+(espionActif()?3:0); }
// Orsan ignore la fuite : tant que l'informateur agit, son estimation est trop optimiste.
function menaceSelonOrsan(){ return menaceVarek()-(espionActif()?3:0); }
function nombreProtecteurs(){ return nbS()+(orsanAbsent()?0:1)+(heroRangS()?1:0); }
function peutRapt(){ return !(S.varek.treve&&S.jour<S.varek.treve)&&!heroRangS()&&(orsanAbsent()||S.varek.forceRapt)&&S.varek.rapts<2&&nbS()<2&&defenseVillage()<=menaceVarek()+1; }
function peutRaid(){ return defenseVillage()<menaceVarek()&&!heroRangS()&&!S.varek.raidFait; }
function doctrinal(){ return S.doctrine==="injustice"; }
function alliésGuilde(final=false){ const a=[];
  if(destitue()){ if(!orsanAbsent()||final) a.push({nom:"Commandant Morvan · rang A",f:.35,h:true}); a.push({nom:"Orsan · rang S, sans commandement",f:.6,h:true}); }
  else if(!orsanAbsent()||final) a.push({nom:"Orsan · rang S",f:.72,h:true});
  adjEnPoste().forEach(k=>{ const r=S.garnison[k]; if(r!=="parti") a.push({nom:SUSPECTS[k].Nom+" · rang "+r,f:r==="S"?.55:.25,h:true}); });
  return a; }
function xpGarnison(n,pourquoi){ const G=S.garnison; G.xp=Math.max(0,G.xp+n);
  if(G.maelys==="A"&&G.xp>=G.seuils[0]){ G.maelys="S"; dire("Maëlys accède au rang S"+(pourquoi?", "+pourquoi:"")+". La défense de Valdren change de visage.","good"); }
  if(G.darian==="A"&&G.maelys!=="A"&&G.xp>=G.seuils[1]){ G.darian="S"; dire("Darian accède à son tour au rang S"+(pourquoi?", "+pourquoi:"")+". Les brigands évitent désormais les portes de Valdren.","good"); } }
function nouvellesGuilde(){ const G=S.garnison,j=S.jour;
  G.missions.forEach((m,i)=>{
    if(j===m[0]-1){ dire(Chef()+" partira demain en mission pour l'Académie, jusqu'au jour "+m[1]+".","rum");
      addInfo({id:"mission"+i+(destitue()?"m":""),sujet:"guilde",texte:Chef()+" quitte Valdren du jour "+m[0]+" au jour "+m[1]+". "+Maj(adjNoms())+" "+adjVb("tiendront","tiendra")+" le Gué"+(destitue()?" ; Orsan, démis, reste au village.":"."),source:"La Guilde, au comptoir",vrai:true,village:true}); }
    if(j===m[0]) dire(Chef()+" est parti en mission. "+Maj(adjNoms())+" "+adjVb("assurent","assure")+" la protection du Gué"+(destitue()?", et Orsan fait ses propres rondes.":"."),"rum");
    if(j===m[1]+1) dire(Chef()+" est rentré de mission et reprend la Guilde.","rum"); });
  if(orsanAbsent()) xpGarnison(1,"après avoir tenu le Gué sans "+(destitue()?"commandant":"Orsan")); }
function tentativeRapt(){ const V=S.varek; if(!peutRapt()){ dire(V.rapts>=2?"Varek juge les enlèvements supplémentaires inutiles : sa guerre se porte désormais vers les Guildes.":"Les éclaireurs de Varek renoncent à leur coup de main : la réputation des académiciens et les sentinelles les dissuadent.","good"); return; }
  let k=V.dernierRapt==="forgeron"?"guerisseuse":"forgeron";
  const pret=S.convoi&&S.jour>=S.convoi.jour+3; /* contact à J+1, puis 48 h de préparation */ if(k==="forgeron"&&!pret){ if(V.dernierRapt!=="guerisseuse"&&!pris("guerisseuse")) k="guerisseuse"; else { dire("Les éclaireurs de Varek rôdent sans frapper. Ils attendent quelque chose.","rum"); return; } }
  if(k==="forgeron"&&S.convoi) S.convoi.rapt=S.jour;
  if(pris(k)){ dire("Les chasseurs de Varek surveillent les chemins, sans pouvoir surprendre leur nouvelle cible.","rum"); return; }
  V.captifs.push(k); V.rapts++; V.dernierRapt=k; V.capJour[k]=S.jour;
  dire(k==="forgeron"?"Ivan a été intercepté sur la route des minerais, loin du village. Varek l'oblige à travailler pour sa milice ; chaque jour de captivité renforce son arsenal.":"Hilda a été capturée en cueillant des plantes hors des murs. Varek veut ses remèdes pour ses hommes.","bad");
  if(k==="forgeron") dire(doctrinal()?"On le dit traité avec égards : Varek a le minerai de Bram, mais il lui faut un maître pour le travailler. Il respecte l'art d'Ivan.":"On dit qu'au fort, les apprentis forgerons travaillent double sous les ordres d'Ivan. Certains s'effondrent, d'autres passent la nuit au cachot. Ivan, lui, est ménagé, tant qu'on a besoin de lui.","rum");
  if(espionActif()&&missionJourUn()) addInfo({id:"pattern",sujet:"fuite",texte:"Les hommes de Varek ont frappé au premier jour de la mission d'Orsan. Ils savaient qu'il partait.",source:"Votre observation",vrai:true}); }
function artisansCaptifs(){ const V=S.varek;
  if(pris("forgeron")){ V.joursForge++; const n=Math.min(6,Math.floor(V.joursForge/2)); if(n>V.milice){ V.milice=n; dire("La milice de Varek reçoit des armes sorties de la forge d'Ivan : puissance +1 (plafond +6).","bad"); } }
  if(pris("guerisseuse")&&S.jour%3===0&&V.herbesGuerre<3){ V.herbesGuerre++; dire("Les soins forcés de Hilda aguerrissent les miliciens de Varek.","bad"); } }
// Le monde n'attend pas le joueur : la garnison tente une fois de libérer un captif retenu depuis plusieurs jours.
function initiativeGarnison(){ const V=S.varek,G=S.garnison; if(G.tente||orsanAbsent()||!V.captifs.length) return;
  const k=V.captifs.find(x=>S.jour-(V.capJour[x]||S.jour)>=4); if(!k||Math.random()>.4) return; G.tente=true;
  if(nbS()>=1||G.fortif>=2||Math.random()<.4){ V.captifs=V.captifs.filter(x=>x!==k); libJ(k); xpGarnison(2,"après un coup de main réussi");
    dire("Sans attendre personne, Orsan et ses adjoints ont mené un coup de main nocturne au fort : "+OTAGES[k]+" est libre.","good"); temoignageOtage(k); }
  else { G.pertes=Math.min(2,G.pertes+1); xpGarnison(-1); dire("Orsan a tenté de libérer "+OTAGES[k]+" sans vous. L'opération a échoué : la garnison compte des blessés.","bad"); } }

// Un artisan est indisponible s'il est prisonnier de Varek ou blessé par le dragon.
const ferme=k=>pris(k)||S.village[k]>=S.jour;
const fermeTxt=k=>pris(k)?"prisonnier au fort":S.menace&&S.menace[k]?"terré chez lui après une menace, jusqu'au jour "+S.village[k]:"blessé par le dragon, alité jusqu'au jour "+S.village[k];

function nouvellePartie(origine){ const graine=(BANC.graine||"").trim().toUpperCase()||nouvelleGraine(), Rg=mulberry(hashStr(graine));
  const doctrine=BANC.doctrine==="aleatoire"?(Rg()<.5?"injustice":"domination"):BANC.doctrine;
  const sk=Object.keys(SUSPECTS), espion=BANC.espion==="aleatoire"?sk[Math.floor(Rg()*sk.length)]:BANC.espion;
  const missions=[6,13,20].map(d=>{ const a=d+Math.floor(Rg()*3); return [a,a+1+(Rg()<.5?1:0)]; });
  const seuils=[7+Math.floor(Rg()*3),13+Math.floor(Rg()*3)];
  const innocents=sk.filter(x=>x!==espion), leurre=innocents[Math.floor(Rg()*innocents.length)];
  const jRumeur=8+Math.floor(Rg()*3), jLeurre=10+Math.floor(Rg()*4);
  return {
  v:85,graine,banc:BANC.doctrine!=="aleatoire"||BANC.espion!=="aleatoire",espion:{qui:espion,actif:true,demasque:false,alerte:false},leurre,jRumeur,jLeurre,confidences:[],dernConf:0,preuves:[],muets:{},menace:{},
  infos:[{id:"proclamation",sujet:"varek",j:1,texte:"Varek a été radié de l'Académie pour violences répétées envers des recrues.",sk:null,source:"Proclamation de l'Académie, affichée à la Guilde",vrai:doctrine==="domination",retenue:false,avis:"",note:""}],arme:"epee",armes:{epee:0,dague:-1,arc:-1},dext:{epee:0,dague:0,arc:0},mat:{bois:0,crocs:0,carapace:0,bons:0,nuit:0},plantes:{ronce:0,mousse:0,lichen:0,cendre:0,simple:0,lune:0},remedes:{baume:0,tisane:0,onguent:0,infusion:0,elixir:0,voile:0},prep:{onguent:false,infusion:false,voile:false},charge:false,evt:[],feuVert:false,orsan:0,leconJour:0,gibier:{marais:0,ogre:0,lisiere:0},village:{forgeron:0,guerisseuse:0,aubergiste:0},garnison:{maelys:"A",darian:"A",xp:0,seuils,missions,raptTente:[],fortif:0,conseil:false,relation:0,pertes:0,tente:false},camp:{nuits:0,eloigne:false,absences:0,morghalVu:false,morghalVaincu:false,morghalFui:0},doctrine,origine:origine||null,jour:1,moment:0,niv:10,xp:0,pv:pvMaxOf(10),blessure:0,evasion:0,renom:0,route:0,motivation:false,
  tp:{force:0,agilite:0,flair:0,tenacite:0,volonte:0},notes:[],
  rang:0,parRang:[0,0,0,0],mentor:false,herbes:0,
  nuit:{sorties:0,interdit:false,entr:0,interdictionEntr:0,bateau:false},
  reco:{forgeron:false,guerisseuse:false,aubergiste:false},
  secteurs:{lisiere:{m:0,v:0},marais:{m:0,v:0},gorge:{m:0,v:0}},
  loup:{soin:0,allie:false,mort:false},betes:[],
  foret:{crainte:0,merci:0,sang:0,evt:false,meute:false,adoube:false},
  rival:{vu:0,op:0,mepris:false,jmepris:false,bonus:0,allie:false,jour:0,crete:0,pts:0,absences:0},
  varek:{stage:0,faille:false,vu:-1,vuNiv:0,direct:0,connu:null,repris:0,captifs:[],capJour:{},respect:0,orsanSait:false,rapts:0,dernierRapt:null,joursForge:0,milice:0,herbesGuerre:0,batailleAvant:false,defaites:0,evade:false,traqueJour:0,traqueFait:false,raidJour:0,raidFait:false},
  dragon:{pv:DRAGON.pvMax,mefiance:0,rencontres:0,calme:0,etatsVus:[],visites:0,rythme:false,faible:false,obs:0,fouilles:0,partiJusqua:0,laisse:0,ko:0,mort:false,pacte:false,bravoure:false,soins:0,confiance:false,lien:0,parole:false,tributJour:0,partenaire:false,indiff:0,agressions:0,exoJour:0,vus:{},don1:false,don2:false},
  faits:[],pend:[],tech:{peau:false,braise:false,garde:false,instinct:false,gardeApprise:false,pas:false,pasNuit:false,langueDraconique:false},
  obj:{ecailles:0,cuirasse:0,croc:false,venin:false,griffe:false,oeil:false,dette:false,coeur:false,lameNuit:false},
  stats:{guilde:0,chasse:0,dragon:0,captures:0,fuites:0,defaites:0,nuits:0,duels:0,surpris:0,domines:0},
  log:[{j:1,t:"« Les bergers disent que la bête de la Crête dort la nuit, et qu'elle part chasser certains jours. »",c:"rum"},
       {j:1,t:(doctrine==="domination"?"« Varek essaiera de soumettre Valdren au matin du trente-sixième jour. »":"« Varek a juré de prendre la Guilde de Valdren avant d’attaquer le commandement régional. »"),c:"rum"}],
  scene:{t:"carte"},tuto:true,fin:null}; }

const acad=()=>S.origine==="acad";
const tl=k=>TSEUIL.filter(x=>S.tp[k]>=x).length;
const pvMax=()=>Math.round(pvMaxOf(S.niv)*(1+.07*tl("tenacite")));
function attJ(){ const A=ARMES[S.arme]; let a=(attOf(S.niv)+3*Math.max(0,S.armes[S.arme])+(S.obj.croc?10:0)+(S.obj.griffe?8:0)+(S.obj.venin?6:0)+(S.obj.lameNuit?6:0)+(S.obj.lameVarek?5:0)+(S.obj.donAzharel?8:0)+(S.obj.lameOrsan?5:0))*A.att*(1+.04*dextR(S.arme))*(1+affinite2(S.arme)+((S.trempe||{})[S.arme]?.05:0))*(1+.08*tl("force"))*(S.blessure>0?.8:1);
  if(S.pv<pvMax()*.3) a*=1+.1*tl("volonte"); return Math.round(a); }
function defJ(){ const c=S.scene&&S.scene.c; let d=defOf(S.niv)+Math.max([0,12,18][Math.min(2,S.obj.cuirasse)],S.obj.plastron?26:0); if(c&&c.kind==="rival"&&c.sousEstime) d*=.5; if(S.arme==="dague") d*=.8; return Math.round(d); }
// Persévérance : gagner ou s'en sortir à bout de forces rapporte davantage (15 % sous 35 % de PV, jusqu'à 25 %).
const persev=()=>{ const r=S.pv/pvMax(); return r<=.35?Math.round(15+10*(1-r/.35)):0; };
const aGarde=()=>S.tech.garde||S.tech.gardeApprise;
const blk=()=>clamp((aGarde()?K.blkG:K.blk)+ARMES[S.arme].blk-(S.arme==="epee"?.03*dextR("epee"):0)-(S.arme==="epee"&&S.equip&&S.equip.bouclier?.12:0)+(S.arme==="dague"&&S.equip&&S.equip.dague2?.1:0),.15,.9);
const rangMax=()=>!acad()&&!S.mentor&&!S.role?1:3;
const soutien=()=>(S.rival.allie&&(!acad()||S.feuVert))||S.renom>=40;
/* E-04 : p = [id, expression] facultatif, quand la ligne vient d'un personnage nommé ; la notification montre son portrait. Les anciennes sauvegardes (sans p) restent valides. */
function dire(t,c,p){ const l={j:S.jour,t,c:c||""}; if(p) l.p=p; S.log.unshift(l); if(S.log.length>60) S.log.pop(); }
const noter=t=>S.notes.push(t);
function fait(k){ if(S.faits.includes(k)) return 0; S.faits.push(k); S.pend.push(k); gainT("flair",1); return FAITS[k][0]; }
function gainT(k,n){ if(K.v02) return; const f=acad()&&S.moment===0?.5:1, av=tl(k); S.tp[k]+=n*f; const ap=tl(k);
  if(ap>av) noter(TRAITS[k]+" rang "+ap+" : "+TDESC[k]+"."); }
function renomRoute(n,pourquoi){ S.route+=n; if(n) dire((n>0?"Une rumeur part sur les routes":"On vous croit diminué")+" ("+pourquoi+") : renom "+(n>0?"+":"")+n+" demain matin.",n>0?"rum":""); }
function aller(o){ if(S.bonusSp&&o.t!=="issue"&&o.t!=="combat"){ dire("+"+S.bonusSp+" XP : coup désespéré (prise de risque, +"+pctTexte(SPECIAL.bonusXp)+").","good"); S.bonusSp=0; }
  if(o.t==="issue"&&S.bonusSp){ if(o.xp&&o.xp.g){ o.xp.special=S.bonusSp; o.xp.g=Object.assign({},o.xp.g,{total:o.xp.g.total+S.bonusSp}); } else S.notes.push("+"+S.bonusSp+" XP : coup désespéré (prise de risque, +"+pctTexte(SPECIAL.bonusXp)+")."); S.bonusSp=0; }
  if(o.t==="issue"){ o.appris=(o.appris||[]).concat(S.notes); S.notes=[]; } const L=o.t==="varekNuit"?(S.rdv&&S.rdv.route==="infil"?"fort":"dehors"):LIEU_SCENE[o.t]; if(L) S.lieu=L; S.scene=(S.fin&&o.t!=="issue")?{t:"fin"}:o; }
// v0.9.5 · Où se trouve physiquement le héros (les scènes « issue » et « combat » ne changent pas de lieu).
const LIEU_SCENE={carte:"village",atelier:"village",herbo:"village",boutique:"village",orsan:"village",conseil:"village",confier:"village",accuser:"village",convoc:"village",verif:"village",confront:"village",convoiScene:"village",role:"village",prison:"village",achat:"village",charge:"village",verdict:"village",piegeInfo:"village",verite:"village",fauxCircule:"village",
  dehors:"dehors",foret:"dehors",veilleForet:"dehors",varekForet:"dehors",loup:"dehors",traque:"dehors",fumee:"dehors",bramRetour:"dehors",
  fort:"fort",cellules:"fort",raidA:"fort",raidB:"fort",assaut:"fort",antre:"antre",ami:"antre",parole:"antre",reveil:"antre",tenir:"antre",cellule:"cellule"};
function finir(type){ if(!S.fin) S.fin={type,jour:S.post?S.jour:Math.min(S.jour,JOURS),varek:varekNiv()}; }

function gagnerXP(x,cap){ cap=Infinity; /* v0.8.7.2 : la prise de risque n'est jamais plafonnée */ x=Math.round(x*(S.motivation?1.15:1)); let n=0,perdu=0; S.xp+=x;
  while(S.xp>=xpNeed(S.niv)){ if(n>=cap){ perdu=S.xp-(xpNeed(S.niv)-1); S.xp=xpNeed(S.niv)-1; break; }
    S.xp-=xpNeed(S.niv); S.niv++; n++; S.pv+=7; }
  return {total:x,n,perdu}; }

function matin(){
  if(S.route){ S.renom=clamp(S.renom+S.route,0,100);S.route=0;dire("Les rumeurs de la veille sont arrivées. Renom : "+S.renom+" / 100."); }
  const cible=Math.min(3,SEUILS.filter(s=>S.renom>=s).length+S.varek.direct);
  while(cible>S.varek.stage){S.varek.stage++;dire(RUMEURS_VAREK[S.varek.stage],"rum");}
  nouvellesGuilde();if(!S.varek.vaincu){artisansCaptifs();initiativeGarnison();}evenementsInfos();resoudreConfidences();raidGuildeMatin();livrerCommande();convoiMatin();piegeMatin();agentMatin();varekMatin();relacheMatin();convocMatin();verifMatin();disparitionMatin();epilogueMatin();enqueteMatin();
  const D=S.dragon;
  if(!D.mort){ D.pv=Math.min(DRAGON.pvMax,D.pv+DRAGON.soin);D.calme++;
    if(D.calme>=CALME&&D.mefiance>0){D.mefiance--;D.calme=0;dire("Le dragon ne vous a pas revu depuis "+CALME+" jours : il baisse un peu sa garde.");} }
  if(!D.mort&&!D.pacte&&D.agressions>=3){const k=Object.keys(OTAGES).find(x=>!ferme(x));D.agressions=0;if(k)S.village[k]=S.jour+2;S.renom=clamp(S.renom-10,0,100);dire("Le dragon est descendu sur Valdren : les habitants se terrent. Renom −10.","bad");}
  if(S.nuit.interdictionEntr>0)S.nuit.interdictionEntr--;
  if(S.varek.vaincu||S.fin) return;
  // v0.9.5.1 · Le despote exploite le pacte : il fait circuler le faux en vous désignant, puis frappe pendant que la Guilde se déchire.
  { const V=S.varek; if(V.opPacte&&S.jour>=V.opPacte){ V.opPacte=0; S.garnison.relation=Math.max(0,S.garnison.relation-2); S.renom=clamp(S.renom-5,0,100);
      dire("Des copies du rapport de radiation sont clouées aux portes du Gué. On dit qu'elles viennent de vous. Orsan vous fait appeler, glacial.","bad"); if(!destitue()) S.evt.push({t:"fauxCircule"});
      addInfo({id:"vk-faux-circule",sujet:"varek",texte:"Le rapport que Varek vous a remis circule au village, et l'on vous en attribue la diffusion.",source:"Votre observation",vrai:true});
      perso("Varek s'est servi de moi : le rapport circule, et c'est moi qu'on accuse. La Guilde se déchire."); V.opPacteRapt=S.jour+1; }
    if(V.opPacteRapt&&S.jour>=V.opPacteRapt){ V.opPacteRapt=0; V.forceRapt=true; if(peutRapt()){ dire("Pendant que la Guilde se dispute, les hommes de Varek frappent, en plein jour et Orsan présent.","bad"); tentativeRapt(); } V.forceRapt=false; } }
  // Avec un informateur, Varek frappe au premier jour de chaque mission d'Orsan ; sans lui, il tente sa chance.
  if(!K.v02&&orsanAbsent()&&missionIndex()>=0){ const mi=missionIndex(),G=S.garnison;
    if(!G.raptTente[mi]&&(espionActif()?missionJourUn():Math.random()<.3)){ G.raptTente[mi]=true; if(!raptDejoue()) tentativeRapt(); } }
  const V=S.varek;
  if(V.traqueJour&&S.jour>=V.traqueJour&&!V.traqueFait&&S.jour<=JOURS){V.traqueFait=true;if(heroRangS())dire("Les chasseurs de primes ont refusé le contrat : affronter un académicien de rang S serait suicidaire.","good");else S.evt.push({t:"traque"});}
  if(!V.raidFait&&S.jour<=JOURS&&((V.raidJour&&S.jour>=V.raidJour)||S.jour>=24||(espionActif()&&orsanAbsent()&&S.jour>=20))){
    if(peutRaid()){ V.raidFait="en cours"; S.evt.push(S.camp.eloigne?{t:"fumee",j:S.jour}:{t:"raid"}); dire("Les éclaireurs annoncent une offensive contre la Guilde"+(orsanAbsent()?", en pleine absence d'Orsan":"")+".","bad");
      if(espionActif()&&orsanAbsent()) addInfo({id:"pattern2",sujet:"fuite",texte:"L'offensive de Varek tombe pendant une mission d'Orsan. Encore.",source:"Votre observation",vrai:true}); }
    else if(S.jour>=28){ V.raidFait="évité"; dire("Varek renonce à un assaut frontal : la défense du Gué lui coûterait trop cher.","good"); }
  }
  // Varek ne quitte pas la région sans s'être présenté face à la Guilde. Le Gué ne décide que des forces qui l'atteignent.
  if(S.jour>JOURS) S.charge=true;
}
// La blessure se compte en demi-journées : elle recule à chaque moment qui passe.
function avancer(n){ for(let i=0;i<(n||1);i++){ if(S.fin||S.charge) return;
  if(S.blessure>0){ S.blessure--; if(!S.blessure) dire("Votre blessure est refermée.","good"); }
  S.moment++; if(S.moment>1){ S.moment=0; S.jour++; matin(); }
  if(S.moment===1){ const R=raidGuilde(); if(S.jour===R.jour&&!R.fait&&!S.varek.vaincu) raidSansVous(); if(S.orsan2&&S.orsan2.sicaire===S.jour&&!S.orsan2.sicaireFait){ S.orsan2.sicaireFait=true; S.evt.push({t:"sicaire"}); } } } }
function jusquAuMatin(){ const j=S.jour; while(S.jour===j&&!S.fin&&!S.charge) avancer(1); }
function etatDragon(jour,moment){ const D=S.dragon;
  if(D.partiJusqua>=jour) return "parti";
  if(D.mefiance>=3) return "colere";
  const c=["eveille","chasse","eveille","blesse"][(jour-1)%4];
  if(moment===1) return c==="blesse"?"endormi-blesse":"endormi";
  return c; }

// ----- village -----
function repos(){ S.camp.eloigne=false; let t;
  if(ferme("aubergiste")){ S.pv=Math.max(S.pv,Math.round(pvMax()*.6)); t="L'auberge du Gué tourne sans son patron : un lit froid, pas de repas. Vous ne récupérez qu'à moitié."; }
  else { S.pv=pvMax(); t="Une nuit à l'auberge du Gué. Vos forces sont revenues."; }
  if(S.reco.aubergiste&&S.blessure>0){ S.blessure=Math.max(0,S.blessure-2); t+=" Mathurin a laissé une bouillotte et un bouillon : votre blessure se referme plus vite."; }
  dire(t,"",ferme("aubergiste")?null:["aubergiste","neutre"]); avancer(1); }
function ilva(){ const r=S.reco.guerisseuse, h=humeurHilda(); S.blessure=0; S.pv=r?pvMax():Math.min(pvMax(),S.pv+Math.round(pvMax()*.5)); S.herbes+=r?3:2;
  dire(r?"Hilda ne vous laisse rien payer. Elle vous a vu vous entraîner à l'aube. Soigné entièrement, trois herbes du marais en poche.":"Hilda vous soigne et vous donne deux herbes contre l'eau du marais.","good",["hilda",h]); avancer(1); }
function forge(secret){ S.obj.ecailles--; S.obj.cuirasse++; const dv=[0,12,18][Math.min(2,S.obj.cuirasse)];
  if(secret){ const vite=S.reco.forgeron; dire((vite?"Le forgeron vous ouvre l'atelier avant l'aube, sans un mot.":"Deux veilles derrière la forge, volets clos.")+" Personne n'a vu l'écaille. Cuirasse d'écaille : défense +"+dv+".","good"); avancer(vite?1:2); }
  else { dire("Le forgeron travaille l'écaille devant tout le marché. Cuirasse d'écaille : défense +"+dv+".","good"); renomRoute(25,"une écaille de dragon sur l'enclume"); avancer(1); } }

function lecon(){ S.orsan++; S.leconJour=S.jour; const g=gagnerXP(40); avancer(1);
  aller({t:"issue",titre:"Leçon du capitaine Orsan",por:["orsan","confiance"],cls:"ok",xp:{combat:0,risque:0,decouverte:0,maitrise:g.total,g},
    texte:S.orsan===1?"Une matinée dans la cour d'armes, à refaire vingt fois les mêmes ouvertures. « Tout homme formé commence de la même façon. Regarde ses pieds. »":"« Une feinte, c'est un coup qui ne part pas. Ne réponds pas au geste, réponds au poids. » Il vous fait tomber six fois avant que vous compreniez.",
    appris:[S.orsan===1?"Lecture d'école : vous lisez d'emblée la garde de tout combattant formé (brigands, lieutenants, Varek).":"Contre-feinte : votre couverture n'est plus trompée par une feinte. Elle la bloque et prépare la riposte."]}); }
// ----- la nuit -----
function entrainer(){ const n=S.nuit.entr++, ap=[]; let texte,cls="night",titre="Entraînement nocturne",detenu=false; S.pend=[]; S.stats.nuits++; S.stats.entrNuit=(S.stats.entrNuit||0)+1;
  const pP=persev();
  S.pv=Math.max(1,S.pv-Math.round(pvMax()*.1));
  gainT("volonte",2); if(acad()) gainT("tenacite",1);
  if(acad()) texte="Seul, à l'abri des regards, vous répétez les gestes de l'académie jusqu'à ce qu'ils ne vous coûtent plus rien. Pas de sommeil cette nuit : vous perdez un peu de forces.";
  else { texte="Vous empruntez la cour d'armes de la guilde, ses mannequins et ses lames d'exercice, réservés aux diplômés. Pas de sommeil cette nuit.";
    if(S.nuit.entr>=2&&!S.tech.gardeApprise){ S.tech.gardeApprise=true; ap.push("Garde apprise : vous savez maintenant ce qu'on enseigne aux diplômés. Se couvrir bloque 70 %, riposte ×2,5. Et chez vous, ce geste reste imprévisible : on le lit moins vite."); } }
  const libres=Object.keys(ARTISANS).filter(k=>!S.reco[k]&&!ferme(k)); // v0.9.6.3 · un captif ou un alité ne voit rien
  let recoK=null; if(libres.length&&Math.random()<.4){ const k=pick(libres); S.reco[k]=true; recoK=k; ap.push(ARTISANS[k]+(k==="guerisseuse"?" Elle":" Il")+" ne dira rien, mais "+RECO[k]+"."); }
  if(!acad()&&Math.random()<.25){
    if(!S.mentor&&Math.random()<.4){ S.mentor=true; fait("mentor"); ap.push("Un haut gradé vous surprend. Au lieu de donner l'alerte, il reprend votre garde de sa propre lame. Il veut vous entraîner en secret, et son nom sur la liste vous ouvre désormais les contrats de rang A et S."); titre="Surpris par un haut gradé"; }
    else { detenu=true; cls="bad"; S.stats.entrNuit--; S.nuit.entr--; if(recoK){ S.reco[recoK]=false; ap.splice(ap.findIndex(x=>x.startsWith(ARTISANS[recoK])),1); } titre="Détenu pour usage de matériel interdit"; texte="Un haut gradé vous surprend dans la cour d'armes. Une journée en cellule pour usage de matériel réservé. Vous n'y progressez pas, mais l'injustice nourrit quelque chose en vous."; gainT("volonte",3); gainT("tenacite",1); } }
  const brut=detenu?0:30*DIM[Math.min(n,3)], pers=Math.round(brut*pP/100);
  const g=gagnerXP(brut+pers);
  const rencontre=!detenu&&S.rival.jour!==S.jour&&Math.random()<.3;
  const issue={t:"issue",titre,texte,cls,xp:{combat:0,risque:0,decouverte:0,maitrise:Math.round(brut),pers,pPct:pP,g},appris:ap};
  // v0.9.6.3 · La rencontre a lieu pendant l'entraînement, de nuit ; le compte rendu de l'entraînement vient ensuite, à l'aube.
  if(rencontre){ issue.appris=ap.concat(S.notes); S.notes=[]; S.apresRival={adv:1,issue}; return ouvrirRival(); }
  avancer(detenu?3:1);
  aller(issue); }
function sortir(){ S.stats.nuits++; const p=chanceSurpris(false);
  if(Math.random()<p&&!indulgence(false)) return sanction(false);
  S.nuit.sorties++;
  if(S.nuit.sorties===2&&!S.nuit.interdit) dire("Au retour de votre deuxième sortie, vous apercevez une lueur sur la Crête. L'académie l'interdit, mais vous savez maintenant où mène le sentier.","nuit");
  aller({t:"dehors"}); }
const GARDE_RANG=[.36,.27,.18,.09]; // C, B, A, S
const chanceSurpris=dragon=>acad()?GARDE_RANG[S.rang||0]:clamp((dragon?.35:.18)-.04*S.evasion-.03*tl("agilite"),.03,.6);
// Rang A : les gardes ferment les yeux deux fois, la troisième est sanctionnée. Rang S : jamais sanctionné, mais on en parle.
function indulgence(dragon){ if(!acad()||S.rang<2) return false; S.nuit.vu=(S.nuit.vu||0)+1;
  if(S.rang>=3){ S.nuit.soupcon=(S.nuit.soupcon||0)+1; dire("Une sentinelle vous a vu passer"+(dragon?" vers la Crête":"")+". Elle salue un rang S et se tait. Mais au matin, on murmure sur vos sorties nocturnes.","rum"); return true; }
  S.nuit.prisA=(S.nuit.prisA||0)+1; if(S.nuit.prisA>=3){ S.nuit.prisA=0; return false; }
  dire("Hadric, le sergent de garde, vous reconnaît : rang A. « Je n'ai rien vu. » Encore une fois, et il devra faire son rapport ("+S.nuit.prisA+" / 3).","nuit",["sergent","neutre"]); return true; }
function sanction(dragon){ S.stats.surpris++; let txt;
  if(S.renom>=40) txt="Hadric, le sergent de garde, vous reconnaît. Une tape sur l'épaule : « Pas vu, pas pris. Rentre. » Votre renom vous vaut un passe-droit.";
  else if(Math.random()<.5){ S.nuit.bateau=true; txt="Les gardes vous ramènent. Sanction : votre prochain contrat sera une mission bateau, payée moitié."; }
  else { S.nuit.interdictionEntr=2; txt="Les gardes vous ramènent. Sanction : entraînement interdit pendant deux jours."; }
  const ap=[]; S.pend=[];
  if(dragon){ S.nuit.interdit=true; S.motivation=true; fait("dragon_interdit"); S.pend=[];
    ap.push("L'académie vous interdit désormais la Crête. Mais vous savez qu'il existe : vous voulez devenir digne de lui. Toute votre expérience est majorée de 15 % jusqu'à la fin."); }
  avancer(1); aller({t:"issue",titre:dragon?"Surpris sur le sentier de la Crête":"Surpris hors les murs",texte:txt,cls:"bad",xp:null,appris:ap}); }
function versCrete(){ if(Math.random()<chanceSurpris(true)&&!indulgence(true)) return sanction(true); arriverAntre(); }

// ----- combats -----
function ennemi(kind,nom,niv,style){ const lu=!!S.tech.instinct||tl("flair")>=2||(S.orsan>=1&&style==="codifie");
  const bete=/loup/i.test(nom)?"Loup":/ours/i.test(nom)?"Ours":null;
  return {kind,nom,niv,bete,pv:30+8*niv,pvMax:30+8*niv,att:6+2*niv,def:niv,tour:0,lu,riposte:false,defend:false,esquive:false,braise:false,inflige:0,subi:0,lignes:[],lourd:1.8,style:style||"brut",hist:[],intent:"frappe",allies:[]}; }
// Séléna, bloquée au rang B par la guilde, ne monte que par son alliance cachée avec l'aventurier.
const selenaRang=()=>S.rival.pts>=4?2:S.rival.pts>=2?1:0;
const rivalF=()=>acad()?.5:[.4,.5,.65][selenaRang()];
// dehors : bois et Crête. Au village et en mission, l'académicien n'a droit qu'à un seul animal, un loup.
// Kael, non reconnu par la guilde, ne marche avec l'académicien que sur feu vert d'Orsan, ou le jour de la charge.
function allies(humains,dehors){ const a=[]; let b=[]; if(S.loup.allie) b.push({nom:"Le loup cendré",f:.3,type:"Loup"});
  S.betes.forEach(x=>b.push({nom:x.nom,f:x.f,type:x.type}));
  if(acad()&&!dehors){ const l=b.find(x=>x.type==="Loup"); b=l?[l]:[]; }
  b.forEach(x=>a.push({nom:x.nom,f:x.f}));
  if(S.foret.meute&&(!acad()||dehors)) a.push({nom:"La meute",f:.5});
  if(humains){ const ok=!acad()||S.feuVert||humains==="final";
    if(S.rival.allie&&ok) a.push({nom:RIVAL[S.origine].nom,f:rivalF(),h:true});
    else if(S.renom>=40&&(humains==="escouade"||humains==="final")) a.push({nom:"Votre escouade",f:.4,h:true}); }
  return a; }
function selenaProgresse(c,ap){ if(acad()||!c.allies.some(a=>a.h&&a.nom===RIVAL.aven.nom)) return; const av=selenaRang(); S.rival.pts++;
  if(selenaRang()>av) ap.push("Séléna a combattu à vos côtés une fois de plus. La guilde la croit toujours de rang B : elle vaut désormais un rang "+["B","A","S"][selenaRang()]+", et frappe en conséquence."); }
const geolierNiv=()=>Math.max(12,varekNiv()-3);
function choisirIntent(c){ if(K.v02) return (c.tour+1)%3===0?"lourd":"frappe";
  const w=Object.assign({},STYLES[c.style]), h=c.hist.slice(-3), nd=h.filter(x=>x==="def").length, na=h.filter(x=>x==="att"||x==="braise").length;
  const seuil=c.lit?1:(acad()?2:(S.tech.gardeApprise?3:2));
  c.adapte=null;
  if(nd>=seuil){ w.brise+=.25; w.feinte+=.2; c.adapte="def"; }
  if(na>=3){ w.garde+=.25; w.lourd+=.1; c.adapte="att"; }
  if(c.connu==="def"){ w.brise+=.12; w.feinte+=.1; } else if(c.connu==="att"){ w.garde+=.15; } else if(c.connu==="esq"){ w.frappe+=.2; w.feinte+=.1; }
  if(c.mepris||c.phase2) w.garde=0;
  if(c.phase2){ w.lourd+=.2; w.frappe+=.1; }
  let tot=0; for(const k in w) tot+=w[k]; let r=Math.random()*tot;
  for(const k in w){ r-=w[k]; if(r<=0) return k; } return "frappe"; }
function tellVisible(c){ if(K.v02) return c.intent==="lourd"; return c.lu||c.intent==="lourd"||(c.intent==="brise"&&tl("flair")>=1); }
function annoncer(c){ if(c.pv<=0||S.pv<=0) return;
  if(c.adapte&&!K.v02) c.lignes.push(["tell",c.adapte==="def"?c.nom+" a lu votre façon de vous couvrir : il cherche à la contourner.":c.nom+" a compris que vous ne faites qu'attaquer : il se protège et attend."]);
  if(tellVisible(c)) c.lignes.push(["tell",K.v02?c.nom+" ramasse ses appuis : coup lourd au prochain tour.":prepare(c.intent)]);
  else if(!K.v02) c.lignes.push(["muted","Difficile de lire ce qu'il prépare. Observer vous le dirait."]); }
// v0.9.6.3 · Ceux qu'on voit aux côtés du chef se battent aussi, plus faiblement. Le chef tombé, ils fuient (bêtes) ou se rendent (hommes).
function escortePour(c){ const k=c.kind, n=(c.nom||"").toLowerCase();
  if(["dragon","morghal","varek","rival","adjoint"].includes(k)||/vieux gris/.test(n)) return [];
  if(/meute/.test(n)) return ["loup cendré","loup cendré"];
  if(/loup|sanglier|ours|cerf|guivre|crapaud|lynx|ogre|chimère|errant|traqueur|rôdeur|pillard|déserteur|bretteur|maître d'armes|chasseur|tueur/.test(n)) return [];
  if(/geôliers/.test(n)) return ["garde des cellules"];
  if(/geôlier|lieutenant|second|bras droit/.test(n)) return [];
  if(/capitaine|avant-garde|garde noire/.test(n)) return [/garde noire/.test(n)?"garde noir":"renégat"];
  if(/escorte|milice|sbires|hommes|renégats|pillards|gardes/.test(n)) return /sbires/.test(n)?["sbire","sbire"]:/renégats/.test(n)?["renégat","renégat"]:["milicien","milicien"];
  if(/sentinelle|garde/.test(n)) return [];
  if(k==="assaut"||k==="raid") return ["milicien"];
  return []; }
function creerEscorte(c){ if(c.escorte) return; const L=escortePour(c), lv=Math.max(4,c.niv-8);
  c.escorte=L.map((b,i)=>{ const pv=Math.round((30+8*lv)*.45);
    return {nom:L.length>1?(i?"L'autre "+b:"Un "+b):(/^[aeiouéèh]/i.test(b)?"L'":"Le ")+b,base:b,niv:lv,pv,pvMax:pv,att:Math.round((6+2*lv)*.55),def:Math.round(lv*.5),etat:"actif",bete:/loup/.test(b)}; }); }
const minus=t=>t.charAt(0).toLowerCase()+t.slice(1);
function frapperEscorte(i){ const c=S.scene.c, e=(c.escorte||[])[i]; if(!e||e.etat!=="actif") return frapper(1);
  let m=1; if(c.riposte){ m*=S.arme==="arc"?1.3:S.arme==="dague"?1.8:(aGarde()?K.ripG:K.rip); c.riposte=false; c.parade=false; }
  const d=Math.min(e.pv,Math.max(1,Math.round((attJ()*m-e.def*.5)*rnd(1-K.alea,1+K.alea)))); e.pv-=d;
  c.lignes.push(["you","Vous frappez "+minus(e.nom)+" : "+d+" dégâts.",{esc:i}]); if(e.pv<=0) escorteTombe(c,i); }
function escorteTombe(c,i){ const e=c.escorte[i]; e.etat="mort"; e.pv=0; c.xpEsc=(c.xpEsc||0)+3*e.niv; c.lignes.push(["good",e.nom+" s'effondre.",{esc:i}]); }
function coupsEscorte(c){ (c.escorte||[]).forEach((e,i)=>{ if(e.etat!=="actif"||S.pv<=0||c.pv<=0) return;
  if(c.esquive&&Math.random()<.5){ c.lignes.push(["good",e.nom+" vous manque.",{esc:i}]); return; }
  const d=Math.max(1,Math.round((e.att-defJ()*.5)*(c.defend?blk():1)*(S.tech.peau?.75:1)*rnd(.85,1.15)));
  S.pv-=d; c.subi+=d; c.lignes.push(["them",e.nom+" vous frappe"+(c.defend?" (couvert)":"")+" : "+d+" dégâts.",{esc:i}]); }); }
function engagerC(c){
  if(c.kind==="varek"&&S.varek.styleConnu&&!c.lu){ c.lu=true; c.lignes.push(["good","Vous savez comment il ouvre un combat, Darian vous l'a dit : vous lisez sa garde d'emblée."]); }
  creerEscorte(c); if(c.escorte.length){ const b=c.escorte[0].base, pl=b==="loup cendré"?"loups cendrés":b.replace(/^garde /,"gardes ")+(b.startsWith("garde ")?"":"s"); c.lignes.push(["",c.escorte.length>1?"Deux "+pl+" l'accompagnent. Plus faibles, ils frapperont aussi.":c.escorte[0].nom+" l'accompagne. Plus faible, il frappera aussi."]); }
  appliquerPrep(c); if(S.pv<pvMax()*.3){ c.sousSeuil=true; c.chg=1; c.cpt=0; }
  if(c.bete) c.lignes.push(["tell","Un seul coup qui lui ôte "+Math.round(DOMINE*100)+" % de ses forces le fera plier au lieu de mourir. Une riposte bien préparée y suffit parfois."]);
  c.intent=choisirIntent(c); annoncer(c); aller({t:"combat",c}); }

function mission(r){ const R=RANGS[r], niv=K.v02?Math.max(6,S.niv-1):Math.max(6,S.niv+R.d);
  const c=ennemi("guilde",pick(R.noms),niv,K.v02?"brut":R.style); c.rang=r; c.allies=allies(r===3?"escouade":false);
  if(r===3){ c.pv=c.pvMax=Math.round(c.pvMax*1.3); }
  c.lignes=[["",`Contrat de rang ${R.k} signé à votre nom. Cible : ${c.nom}, niveau ${c.niv}.`+(S.nuit.bateau?" Une mission bateau : la guilde vous le fait payer.":"")]];
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" combat à vos côtés."]));
  engagerC(c); }
function secteur(k){ const Z=SECTEURS[k],z=S.secteurs[k],F=S.foret; S.pend=[]; z.v++;
  if(!F.evt&&F.crainte>=FORET_SEUIL&&!K.v02){ F.evt=true; return aller({t:"foret",k}); }
  if(k!=="lisiere"&&!K.v02) fait(k);
  if(k==="lisiere"&&!K.v02&&!S.loup.allie&&!S.loup.mort&&Math.random()<.3) return aller({t:"loup"});
  const c=ennemi("secteur",pick(Z.noms),S.niv+(K.v02?2:Z.d),K.v02?"brut":Z.style); c.secteur=k; c.allies=allies(false,true); c.nuit=S.moment===1;
  c.lignes=[["",(S.moment?"De nuit, ":"")+Z.nom+", hors de tout registre : "+c.nom+", niveau "+c.niv+"."]];
  if(F.adoube){ c.pv=c.pvMax=Math.round(c.pvMax*.8); c.lignes.push(["good","Elle reconnaît l'odeur du Vieux Gris sur vous : elle hésite, déjà diminuée."]); }
  if(!K.v02){
    if(k==="marais"){ if(S.herbes>0){ S.herbes--; c.lignes.push(["good","Vous mâchez une herbe d'Hilda : l'eau noire ne vous ronge pas."]); }
      else if(z.m>=2) c.lignes.push(["good","Vous savez maintenant où poser le pied : l'eau noire ne vous atteint plus."]);
      else { c.poison=z.m>=1?.025:.05; c.lignes.push(["them","Sans herbes, l'eau noire vous ronge : "+Math.round(c.poison*100)+" % de vos PV à chaque tour."+(z.m?" Vous commencez à savoir où marcher.":"")]); } }
    if(k==="gorge"){ const sent=tl("flair")>=1||S.loup.allie||F.meute||S.betes.some(b=>b.type==="Loup")||z.m>=2;
      if(sent) c.lignes.push(["good",tl("flair")>=1||z.m>=2?"Vous le sentez venir avant qu'il frappe.":"Le loup grogne avant vous : vous le voyez venir."]);
      else { const d=Math.max(1,Math.round((c.att-defJ()*.5)*1.5*(S.tech.peau?.75:1))); S.pv=Math.max(1,S.pv-d); c.subi+=d; c.lignes.push(["them","Il tombe sur vous depuis les rochers : "+d+" dégâts avant même de le voir."]); } }
    z.m=Math.min(3,z.m+1); }
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est avec vous."]));
  engagerC(c); }
function chefDeMeute(){ const c=ennemi("secteur","Le Vieux Gris, chef de meute",S.niv+5,"ruse"); c.bete=null; c.chef=true; c.secteur="lisiere"; c.nuit=S.moment===1;
  c.pv=c.pvMax=Math.round(c.pvMax*1.3); c.allies=allies(false,true).filter(a=>a.nom!=="La meute");
  c.lignes=[["them","Un loup gris, haut comme un poulain, sort des ronces. La meute forme le cercle et regarde. Niveau "+c.niv+"."]];
  engagerC(c); }
function traque(face){ const c=ennemi("traque","Chasseur de primes de Varek",Math.max(12,varekNiv()-4),"ruse"); c.allies=allies(true); c.lignes=[];
  if(!face){ if(Math.random()<clamp(.45+.1*S.evasion+.08*tl("agilite"),.05,.95)){ S.evasion=Math.min(5,S.evasion+1); S.stats.fuites++; avancer(1);
      return aller({t:"issue",titre:"Vous le semez",texte:"Vous coupez par les jardins, puis par le lit du ruisseau. Il perd votre trace avant le pont.",cls:"ok",xp:null,appris:["Votre Évasion progresse : "+S.evasion+" / 5."]}); }
    const d=Math.max(1,Math.round((c.att-defJ()*.5)*1.3)); S.pv=Math.max(1,S.pv-d); c.subi+=d; c.lignes.push(["them","Il vous rattrape au pont et frappe le premier : "+d+" dégâts."]); }
  c.lignes.push(["","Un homme sec, sans insigne, qui ne dit rien. Niveau "+c.niv+"."]); c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est avec vous."]));
  engagerC(c); }
function raid(){const c=ennemi("raid",doctrinal()?"Capitaine des renégats":"Lieutenant de Varek",varekNiv()+2,"codifie");c.sansFuite=true;c.pv=c.pvMax=Math.round(c.pvMax*1.5);c.lourd=2.2;c.allies=allies(true).concat(alliésGuilde());c.lignes=[["","Une avant-garde de Varek approche du Gué. Elle cherche d’abord à neutraliser la Guilde, pas à défier votre héros en duel. Niveau "+c.niv+"."]];c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" tient la ligne avec vous."]));engagerC(c);}

function raidPerdu(combattu){const V=S.varek,ap=[];V.raidFait="perdu";S.garnison.pertes=Math.min(2,S.garnison.pertes+1);xpGarnison(-2);
  if(doctrinal()){ap.push("La Guilde recule, son registre est brûlé. Varek refuse de piller les maisons, mais ses hommes arrachent les insignes des académiciens vaincus.");}
  else{ap.push("La milice de Varek impose un tribut au quartier du Gué, malgré le repli des défenseurs.");}
  if(!orsanAbsent())ap.push("Orsan est blessé en couvrant les siens.");else ap.push("Orsan est encore en mission : ses deux adjoints ont dû organiser la retraite.");
  if(acad()&&!S.feuVert){S.feuVert=true;ap.push("Orsan autorise Kael, s'il est votre allié, à marcher aux côtés de l'Académie.");}
  if(!acad()&&!combattu){S.rival.op=clamp(S.rival.op-1,-3,3);ap.push("Séléna a vu votre absence. Elle s'en souviendra.");}
  return ap;}

function raidAbstenir(){ const ap=raidPerdu(false); avancer(1);
  return aller({t:"issue",titre:"La Guilde recule",texte:"Vous ne prenez pas part à la bataille. "+Maj(adjNoms())+" "+adjVb("tiennent","tient")+" la porte aussi longtemps que possible, puis "+adjVb("se replient","se replie")+" avec les blessés.",cls:"bad",xp:null,appris:ap}); }
function arriverFort(){ S.varek.vu=S.varek.stage; S.varek.vuNiv=varekNiv(); aller({t:"fort"}); }
function sauvetage(){ const rp=S.varek.repris+(S.varek.reprisNuit||0), c=ennemi("geolier",rp?"Geôliers de Varek":"Geôlier de Varek",geolierNiv(),"codifie"); c.allies=allies(true); c.lignes=[]; c.nuit=S.moment===1;
  c.pv=c.pvMax=Math.round(c.pvMax*(1+.25*rp));
  if(S.varek.faille) c.lignes.push(["good","Vous passez par la poterne des cuisines. Personne ne vous voit entrer."]);
  else if(S.varek.stage>=1){ const d=Math.round(pvMax()*.15); S.pv=Math.max(1,S.pv-d); c.subi+=d; c.lignes.push(["them","Les sentinelles doublées vous repèrent sur le mur : "+d+" dégâts."]); }
  c.lignes.push(["","Vous contournez la cour jusqu'aux cellules. Un geôlier vous barre le passage. Niveau "+c.niv+". Varek, lui, est dans la tour."]);
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est monté avec vous."]));
  engagerC(c); }
function defier(final){ const st=S.varek.stage,c=ennemi("varek",doctrinal()?"Varek, chef des renégats":"Varek, seigneur-brigand",varekNiv(),"codifie"); c.stage=st; c.lignes=[]; c.final=!!final; c.sort=sortVarek();
  c.pv=c.pvMax=Math.round(c.pvMax*K.chefPv*(final?1.35+.2*nbS():1+.08*S.varek.milice)); c.def+=S.varek.milice*2+S.varek.herbesGuerre; if(st>=2) c.def+=8; if(st>=3) c.lourd=2.4;
  c.lit=!K.v02&&acad()&&st>=1; c.connu=K.v02?null:S.varek.connu; c.allies=K.v02?[]:allies(final?"final":true);
  if(final)c.allies=c.allies.concat(alliésGuilde(true)); else c.lignes.push(["them","Les miliciens restent aux côtés de Varek : vous affrontez son escorte autant que leur chef."]);
   const ombre=S.obj.dette;
  if(ombre){ S.obj.dette=false; const d=Math.round(c.pvMax*.25); c.pv-=d; c.inflige+=d;
    c.lignes.push(["ally","Une ombre immense passe sur le fort. Le dragon paie sa dette : les sentinelles fuient, un pan de mur s'effondre sur Varek ("+d+" dégâts)."]); }
  else if(st>=1&&!final){ if(S.varek.faille) c.lignes.push(["good","Vous passez par la poterne des cuisines. Les sentinelles regardent du mauvais côté."]);
    else { const d=Math.round(pvMax()*.15); S.pv=Math.max(1,S.pv-d); c.subi+=d; c.lignes.push(["them","Les sentinelles doublées vous criblent avant le duel : "+d+" dégâts."]); } }
  c.lignes.push(["",(final?"Après la bataille du Gué, Varek vous affronte devant Orsan et les survivants. Ses guerriers se replient, mais vos alliés restent dans la mêlée. Niveau ":"Varek descend dans la cour du fort. Niveau ")+c.niv+"."]);
  if(c.lit) c.lignes.push(["tell","Il a entendu parler de vous, donc de l'académie : il connaît ses codes et lira vite votre garde."]);
  if(c.connu) c.lignes.push(["tell","Il vous a déjà vu combattre. Il a préparé une réponse à votre façon de "+({def:"vous couvrir",att:"attaquer",esq:"esquiver"}[c.connu])+"."]);
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est monté avec vous."]));
  engagerC(c); }
function duel(){ const R=S.rival,o=RIVAL[S.origine],c=ennemi("rival",o.nom,Math.min(S.niv+4,S.niv+R.bonus),o.style); c.bete=null;
  c.mepris=R.mepris; c.sousEstime=R.jmepris; R.mepris=false; R.jmepris=false; c.lignes=[["",o.nom+" tire sa lame. Niveau "+c.niv+"."]];
  if(c.mepris) c.lignes.push(["good",o.nom+" vous méprise depuis votre dernier duel : sa garde est basse, vos coups ignoreront sa défense."]);
  if(c.sousEstime) c.lignes.push(["them","Vous le sous-estimez depuis votre victoire facile : votre garde est basse (défense −50 %). Lui s'est entraîné."]);
  engagerC(c); }

function arriverAntre(){ const D=S.dragon; S.pend=[]; D.visites++; fait("zone");
  if(D.parti&&D.partiJusqua>=9999) return finVisite("L'antre est scellé","Des rochers obstruent l'entrée. "+(D.parole?"Azharel est parti avertir les siens.":"Il n'y a plus rien ici."),"mid");
  // v0.8.8.1 · Après une victoire sur Morghal, monter à l'antre avant son départ ouvre aussi la révélation.
  if(D.apresMorghal&&!D.reco&&!D.mort&&!D.rival){ D.apresMorghal=false; D.disparait=0; const k=casDragon();
    perso("Je suis monté à la Crête après avoir abattu la bête. Le dragon m'attendait.");
    if(k==="C") return revelation(true); D.reco=k==="B"?"B1":"A1";
    if(k==="B") return aller({t:"issue",titre:"Il sait",cls:"gold",xp:null,texte:"Le dragon flaire la sève de la bête sur vos vêtements. Il a senti sa mort, cette nuit-là. Il ne gronde pas.",appris:[],suite:"revelation"}); }
  if(D.reco&&!D.mort) return azharelSuite();
  if(D.confiance&&!D.pacte&&!D.mort){ D.pacte=true; D.mefiance=0; D.agressions=0; S.obj.coeur=true; S.obj.dette=!acad(); D.tributJour=S.jour+1; S.pend=[];
    const g=gagnerXP(600,4); avancer(1);
    return aller({t:"issue",titre:"Le dragon vous accepte",cls:"gold",xp:{combat:0,risque:0,decouverte:600,maitrise:0,g},
      texte:"Il vous attendait. Il se lève, vous flaire longuement, puis détache de son poitrail une écaille sombre et tiède, qui bat comme un pouls. Aucune lame n'aurait pu la lui prendre.",
      appris:["Écaille-cœur : une fois par combat, le coup qui devait vous abattre vous laisse debout à 1 PV. On ne l'obtient pas en le combattant.","Pacte conclu sans une goutte de sang. Il vous donnera un tribut tous les trois jours, et vous pouvez lui porter des mets ou vous entraîner avec lui.","Dette du dragon : le jour où vous défierez Varek, il viendra."]}); }
  if(D.pacte){ if(acad()) return finVisite("Le dragon vous regarde passer","Il lève une paupière, vous reconnaît, et la referme. Entre vous, il n'y a plus de combat. Il n'y a pas d'amitié non plus : il n'aime ni votre village ni votre guilde.","gold");
    let msg="Il lève la tête à votre approche et la repose. Vous êtes chez vous ici, autant qu'un humain peut l'être.";
    if(D.lien<=-2) msg="Il vous tourne le dos. Vos derniers présents l'ont offensé.";
    else if(S.jour>=D.tributJour){ D.tributJour=S.jour+3; S.herbes+=2; S.plantes.cendre++; S.pv=pvMax(); S.blessure=0;
      msg="Il pousse vers vous une touffe de fleurs de cendre, de celles qui ne poussent que sous son souffle. Vous en mâchez une : vos forces reviennent, votre blessure se referme. Vous gardez le reste : deux herbes, et une fleur entière qu'Hilda saura préparer."; }
    return aller({t:"ami",msg}); }
  const e=etatDragon(S.jour,S.moment);
  if(e!=="colere"&&e!=="parti"){ e.split("-").forEach(x=>fait("etat_"+x)); if(!D.etatsVus.includes(e)) D.etatsVus.push(e); }
  if(!D.rythme&&(K.v02?(D.etatsVus.length>=3||D.visites>=3):D.etatsVus.length>=3)){ D.rythme=true; fait("rythme"); }
  if(e==="colere") return engager(e);
  aller({t:"antre",e}); }
function dragonC(e){ const D=S.dragon,temp=e.includes("blesse")?900:0;
  return {kind:"dragon",nom:D.parole?"Azharel, dragon de la Crête":"Le dragon de la Crête",niv:DRAGON.niv,pvMax:DRAGON.pvMax,pv:Math.max(150,D.pv-temp),def:DRAGON.def,
    tour:0,lu:false,riposte:false,defend:false,esquive:false,braise:false,inflige:0,subi:0,lignes:[],hist:[],allies:allies(false,true).filter(a=>a.nom!=="La meute").concat(S.rival.allie?[{nom:RIVAL[S.origine].nom,f:Math.min(.8,.5+.05*S.rival.crete),h:true}]:[]),
    endormi:e.startsWith("endormi"),blesse:temp>0,humeur:e==="colere"?"colere":(D.mefiance>=2?"serieux":"joue"),survecus:0,exploite:temp>0,eveille:false,etat:e,
    choix:null,recule:false,sansGrace:false}; }
function engager(e){ const c=dragonC(e);
  if(c.endormi) c.lignes.push(["","Il dort, enroulé sur lui-même. Chaque souffle soulève la cendre."]);
  else { c.eveille=true; c.lignes.push(["them",e==="colere"?"Il vous attendait. Il ne joue plus.":(c.humeur==="joue"?"Il vous regarde entrer comme on regarde un insecte. Il ne se bat pas sérieusement.":"Il vous reconnaît. Il se dresse aussitôt.")]); }
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est monté avec vous."]));
  if(S.tech.instinct){ c.lu=true;
    if(!S.dragon.faible){ S.dragon.obs++;
      if(S.dragon.obs>=2){ S.dragon.faible=true; fait("faible"); c.lignes.push(["good","Votre instinct de chasseur achève le tableau : une écaille fendue, sous l'aile gauche."]); }
      else c.lignes.push(["good","Instinct du chasseur : au premier regard, vous notez sa façon de bouger. Une observation de gagnée (1 / 2)."]); } }
  appliquerPrep(c);
  aller({t:"combat",c}); }
function soignerDragon(){ const D=S.dragon; S.herbes--; D.soins++; D.pv=Math.min(DRAGON.pvMax,D.pv+400); S.pend=[];
  const x={combat:0,risque:0,decouverte:80,maitrise:0};
  if(D.soins===1){ const p=chanceChasse();
    if(Math.random()<p){ const d=Math.round(pvMax()*.2); S.pv=Math.max(1,S.pv-d); x.g=gagnerXP(80); avancer(1);
      return aller({t:"issue",titre:"Il vous chasse",cls:"mid",xp:x,texte:"Vous posez l'herbe sur la plaie. Il se laisse faire, puis se redresse d'un coup et vous balaie hors de l'antre d'un revers d'aile ("+d+" dégâts). Il ne vous a pas tué. La plaie, elle, est pansée.",
        appris:["Premier soin donné. Il ne sait pas encore quoi penser de vous. Un second soin, un jour où il sera de nouveau affaibli, vaudrait pacte."]}); }
    D.mefiance=Math.max(0,D.mefiance-1); x.g=gagnerXP(80); avancer(1);
    return aller({t:"issue",titre:"Il vous laisse faire",cls:"ok",xp:x,texte:"Vous posez l'herbe sur la plaie. Il gronde, un œil sur vos mains, mais ne bouge pas. Quand vous reculez, il ne vous quitte pas du regard.",
      appris:["Premier soin donné. Sa méfiance retombe d'un cran. Un second soin, un jour où il sera de nouveau affaibli, vaudrait pacte."]}); }
  D.mefiance=0; D.calme=0; gagnerXP(80); aller({t:"veille"}); }
const chanceChasse=()=>clamp(.2+.2*S.dragon.mefiance-(S.loup.allie||S.betes.length||S.foret.meute?.15:0),.05,.9);
function veille(ch){ const D=S.dragon;
  if(ch==="att"){ D.mefiance=3; return engager("colere"); }
  D.confiance=true; S.pend=[]; const ap=["À votre prochaine visite, il vous aura jugé."];
  if(ch==="obs"){ D.obs++; if(!D.faible&&D.obs>=2){ D.faible=true; fait("faible"); S.pend=[]; ap.unshift(FAITS.faible[1]); } }
  avancer(1); aller({t:"issue",titre:ch==="obs"?"Vous veillez près de lui":"Vous le laissez à son repos",cls:"night",xp:null,
    texte:ch==="obs"?"Vous vous asseyez à dix pas et vous le regardez respirer jusqu'à ce que la plaie cesse de suinter. Il vous laisse là.":"Vous ramassez vos affaires et redescendez sans vous retourner. Derrière vous, rien ne bouge.",appris:ap}); }
function offrir(k){ const D=S.dragon,M=METS[k],sc=S.scene; S.gibier[k]--; D.lien=clamp(D.lien+M.eff,-2,6); let msg;
  if(!D.vus[k]){ D.vus[k]=true; gagnerXP(60); }
  if(M.eff>0){ msg="Il flaire le "+M.nom+", puis l'engloutit"+(k==="ogre"?" avec un grondement de plaisir que vous sentez dans vos côtes.":". Il a l'air satisfait.");
    if(D.lien>=2&&!D.don1){ D.don1=true; S.obj.ecailles++; msg+=" Il gratte le sol et fait rouler vers vous une écaille tombée : à faire forger."; }
    if(D.lien>=4&&!D.don2){ D.don2=true; if(!S.tech.braise){ S.tech.braise=true; msg+=" Puis il souffle sur une pierre jusqu'à ce qu'elle batte comme un cœur, et vous la laisse : vous apprenez le Souffle de braise."; } else { S.obj.ecailles++; msg+=" Il vous laisse une seconde écaille."; } } }
  else msg="Il flaire le "+M.nom+" et détourne la tête. Les bêtes de la lisière sont ses voisines, pas son gibier. Votre lien s'en ressent.";
  sc.msg=msg; aller(sc); }
function exercice(){ const D=S.dragon,c=dragonC("eveille"); c.exo=true; c.humeur="exercice"; c.eveille=true; D.exoJour=S.jour; c.seuil=4*attJ();
  c.lignes=[["them","Il se dresse, sans colère, et vous fait signe du museau. Il retiendra ses flammes. Montrez-lui ce que vous valez."]];
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" s'entraîne avec vous."]));
  aller({t:"combat",c}); }
function finExo(res){ const c=S.scene.c,D=S.dragon,ap=[]; let titre,texte,cls="night"; const g=gagnerXP(60+20*Math.min(c.survecus,5));
  if(c.allies.some(a=>a.h)){ S.rival.crete++; ap.push(RIVAL[S.origine].nom+" progresse lui aussi à chaque séance."); }
  if(D.partenaire){ titre="Entraînement avec le dragon"; texte="Il vous pousse un peu plus loin qu'hier, puis s'arrête de lui-même."; }
  else if(res==="brave"){ D.partenaire=true; S.obj.dette=true; titre="Reconnu Brave"; cls="gold";
    texte="Quatre assauts tenus, et des coups qui ont porté. Il s'arrête, incline la tête jusqu'à toucher le sol, et pousse vers vous une griffe.";
    if(!S.obj.griffe){ S.obj.griffe=true; ap.push("Griffe de dragon : attaque +8."); }
    ap.push("Le dragon est désormais votre partenaire. Il ne combattra pas à votre place, mais le jour où vous affronterez Varek, son ombre passera sur le combat : la peur fera le reste. Vous pouvez vous entraîner avec lui chaque jour."); }
  else { D.indiff=S.jour+3; titre="Il se désintéresse de vous"; cls="mid";
    texte=res==="ko"?"Vous tombez avant d'avoir rien montré. Il se recouche et ferme les yeux.":"Six échanges, et rien qui l'ait impressionné. Il bâille et se recouche.";
    ap.push("Il faut tenir quatre assauts et placer "+c.seuil+" dégâts en six tours : l'équivalent de quatre coups francs, donc des ripostes, et sa faille connue. Vous pourrez retenter à partir du jour "+D.indiff+"."); }
  if(res==="ko"){ S.pv=Math.round(pvMax()*.3); avancer(1); S.blessure=Math.max(S.blessure,1); } else avancer(1);
  aller({t:"issue",titre,texte,cls,xp:{combat:0,risque:0,decouverte:0,maitrise:g.total,g},appris:ap}); }
function fouiller(){ const D=S.dragon,e=S.scene.e; let txt=""; gagnerOr(20+Math.floor(Math.random()*30),"antre du dragon");
  if(D.laisse>0){ S.obj.ecailles+=D.laisse; txt+="Vous retrouvez les "+D.laisse+" écaille(s) abandonnée(s) lors de votre dernière défaite. "; D.laisse=0; }
  if(D.fouilles===0){ S.tech.braise=true; fait("fouille1"); txt+="Sous la cendre, une pierre chaude qui bat comme un cœur."; }
  else if(D.fouilles===1){ S.obj.ecailles++; fait("fouille2"); txt+="Au fond, une mue entière. Vous en détachez une écaille intacte."; }
  else txt+="Vous avez déjà pris tout ce qui pouvait l'être.";
  const risque=e==="parti"?0:clamp(.25*(D.fouilles+1),0,.75); D.fouilles++;
  if(Math.random()<risque){ const c=dragonC("eveille"); c.eveille=true; c.humeur="serieux";
    c.lignes=[["",txt],["them","Une ombre couvre l'entrée. Il est revenu, et il vous a vu fouiller."]]; return aller({t:"combat",c}); }
  finVisite("Antre fouillé",txt+" Vous redescendez avant son retour.","ok"); }
function finVisite(titre,texte,cls){ const dec=S.pend.reduce((s,k)=>s+FAITS[k][0],0); const g=gagnerXP(dec);
  const appris=S.pend.map(k=>FAITS[k][1]); S.pend=[];
  aller({t:"issue",titre,texte,cls,xp:{combat:0,risque:0,decouverte:dec,maitrise:0,g},appris}); avancer(1); }

function chanceFuite(){ const c=S.scene.c; let p;
  if(c.kind==="dragon") p={joue:.55,serieux:.35,colere:.1,accule:.25,about:.5,exercice:.9}[c.humeur]+(c.blesse?.2:0);
  else if(c.kind==="varek") p=.5-(c.stage>=2&&!S.varek.faille?.25:0); else p=.7;
  return clamp(p+S.evasion*.1+.08*tl("agilite")+ARMES[S.arme].fuite,.05,.95); }
function frapper(mult,ignore){ const c=S.scene.c; let m=mult;
  if(c.riposte){ m*=S.arme==="arc"?1.3:S.arme==="dague"?1.8:(aGarde()?K.ripG:K.rip); if(c.parade){ m*=1.25; c.parade=false; } c.riposte=false; } if(c.lu) m*=K.lu;
  const ign=ignore||c.mepris||(c.kind==="dragon"&&S.dragon.faible);
  let d=Math.max(1,Math.round((attJ()*m-(ign?0:c.def*.5))*rnd(1-K.alea,1+K.alea)));
  if(c.bete&&!K.v02&&d>=DOMINE*c.pvMax){ c.soumis=true; d=Math.max(0,Math.min(d,c.pv-1)); }
  d=Math.min(d,c.pv); c.pv-=d; c.inflige+=d;
  c.lignes.push(["you",(d<=3&&c.kind==="dragon"?"Votre lame glisse sur les écailles : ":"Vous frappez : ")+d+" dégâts."]); return d; }
function coupDragon(){ const c=S.scene.c; c.eveille=true; if(effetsDebut(c)||c.pv<=0) return; const mEng=multEngourdi(c);
  if(c.humeur==="joue"&&(c.inflige>=DRAGON.pvMax*.04||c.survecus>=2)){ c.humeur="serieux"; c.lignes.push(["tell","Le dragon cesse de jouer."]); }
  if(c.esquive&&Math.random()<clamp(.25+.1*tl("agilite")+(S.tech.pas?.15:0)+esqBonus(c),.05,.85)){ c.survecus++; gainT("agilite",1); if(S.arme==="dague") c.riposte=true; c.lignes.push(["good","Vous roulez sous les flammes. Rien ne vous touche."+(S.arme==="dague"?" Contre prêt.":"")]); return; }
  const garde=c.defend?blk():1, peau=S.tech.peau?.75:1;
  const d=Math.round(mEng*HUMEUR[c.humeur]*pvMax()*(c.blesse?.8:1)*Math.min([1,.88,.8][Math.min(2,S.obj.cuirasse)],S.obj.plastron?.72:1)*(c.allies.some(a=>a.h)?.8:1)*(c.voile&&c.tour===1?.5:1)*garde*peau*rnd(.95,1.05));
  S.pv-=d; c.subi+=d;
  c.lignes.push(["them",(c.humeur==="joue"?"Un revers de queue, presque distrait : ":c.humeur==="about"?"Un dernier sursaut de flammes : ":"Les flammes vous prennent : ")+d+" dégâts"+(c.defend?" (vous étiez couvert).":c.esquive?" (esquive manquée).":".")]);
  if(S.pv>0){ c.survecus++;
    if(c.survecus>=3&&!S.tech.peau){ S.tech.peau=true; fait("peau"); c.lignes.push(["good","Trois assauts, et vous êtes debout. Votre corps a appris quelque chose : Peau durcie."]); } } }
// Le dragon ne fuit plus d'office : au seuil, c'est le joueur qui décide.
function dragonSeuil(c){
  if(!c.recule&&c.inflige>=DRAGON.pvMax*DRAGON.recule){ c.choix="recule"; c.eveille=true; c.endormi=false;
    c.lignes.push(["tell","Le dragon recule vers la brèche du toit, une aile ouverte. Il veut rompre le combat."]); return true; }
  if(c.recule&&!c.sansGrace&&c.pv<=DRAGON.pvMax*DRAGON.grace){ c.choix="grace";
    c.lignes.push(["tell","Il s'affaisse, pose la gueule dans la cendre, et parle pour la première fois : « Assez. Épargne-moi, et ce que j'ai de plus rare est à toi. »"]); return true; }
  return false; }
function coupEnnemi(){ const c=S.scene.c; if(effetsDebut(c)||c.pv<=0) return; if(c.gardeBrisee&&c.intent==="garde"){ c.intent="frappe"; } c.gardeBrisee=false; const it=c.intent; const mEng=multEngourdi(c);
  if(it==="garde"){ c.contre=true; c.lignes.push(["them","Il reste derrière sa garde. Son prochain coup partira plus fort."+(c.defend?" Votre couverture n'a rien arrêté : pas de riposte.":"")]); return; }
  if(rateArc()&&Math.random()<rateArc()){ c.contre=false; c.lignes.push(["good","Vous le tenez à distance : son coup vous manque."]); if(Math.random()<SPECIAL.proba.flecheInsolente){ c.lignes.push(["good","Flèche insolente !"]); frapper(c.esquive?1.6:.8); } return; }
  let m={frappe:1,lourd:c.lourd,brise:1.2,feinte:1}[it]*mEng, note="";
  if(c.contre){ m*=1.5; c.contre=false; note=" (contre préparé)"; }
  if(c.esquive){ const p=clamp(.4+.1*tl("agilite")+(S.tech.pas?.15:0)+({brise:.3,lourd:.15,feinte:-.1,frappe:0}[it])+esqBonus(c),.05,.95);
    if(Math.random()<p){ gainT("agilite",1); if(S.arme==="dague") c.riposte=true; c.lignes.push(["good","Vous esquivez "+INTENTS[it]+". Rien ne vous touche."+(S.arme==="dague"?" Vous êtes dans son dos : contre prêt.":"")]); return; }
    note+=" (esquive manquée)"; }
  else if(c.defend){
    if(K.v02) m*=blk();
    else if(it==="brise"){ m*=1.5; note+=" : il brise votre garde"; }
    else if(it==="feinte"){ if(S.orsan>=2){ m*=blk(); c.riposte=true; note+=" (feinte lue, riposte prête)"; } else note+=" : il feinte, votre garde se ferme sur le vide"; }
    else { m*=blk(); c.riposte=true; note+=" (couvert, riposte prête)"; } }
  if(c.sousEstime) m*=1.25;
  if(c.allies.some(a=>a.h)) m*=.8;
  if(S.obj.oeil) m*=.85;
  const d=Math.max(1,Math.round((c.att-defJ()*.5)*m*(S.tech.peau?.75:1)*(c.voile&&c.tour===1?.5:1)*rnd(1-K.alea,1+K.alea)));
  S.pv-=d; c.subi+=d;
  c.lignes.push(["them",(it==="lourd"?(c.lourd>2?"Le mur de braise s'abat":"Coup lourd"):it==="brise"?"Brise-garde":it==="feinte"?"Feinte":"Il frappe")+note+" : "+d+" dégâts."]);
  // v0.9.6.3 · La charge au bouclier vient après le coup encaissé ; la riposte reste prête pour l'attaque suivante.
  if(c.bouclierPret&&c.riposte&&S.pv>0&&c.pv>0&&Math.random()<SPECIAL.proba.chargeBouclier){ c.lignes.push(["good","Vous encaissez au bouclier, puis vous le repoussez : charge au bouclier !"]); const rp=c.riposte; c.riposte=false; frapper(1.5); c.riposte=rp; } }
function coupsAllies(){ const c=S.scene.c; for(const a of c.allies){ if(c.pv<=0) return;
  const d0=Math.max(1,Math.round(attOf(S.niv)*a.f*rnd(.85,1.15))), i=(c.escorte||[]).findIndex(e=>e.etat==="actif");
  // Les alliés s'occupent d'abord de ceux qui accompagnent le chef.
  if(i>=0){ const e=c.escorte[i], d=Math.min(e.pv,d0); e.pv-=d; c.lignes.push(["ally",a.nom+" frappe "+minus(e.nom)+" : "+d+" dégâts.",{esc:i}]); if(e.pv<=0) escorteTombe(c,i); continue; }
  const d=Math.min(c.pv,d0); c.pv-=d; c.inflige+=d; c.lignes.push(["ally",a.nom+" frappe : "+d+" dégâts."]); } }
function observer(){ const c=S.scene.c,D=S.dragon; S.stats.obs=(S.stats.obs||0)+1;
  if(c.kind==="dragon"){ D.obs++;
    if(!D.faible&&D.obs>=2){ D.faible=true; fait("faible"); c.lignes.push(["good","Là, sous l'aile gauche : une écaille fendue. Vous savez où frapper."]); }
    else if(!D.faible) c.lignes.push(["you","Vous étudiez sa façon de bouger. Encore une observation et vous trouverez la faille."]);
    else c.lignes.push(["you","Vous ne voyez rien de plus que l'écaille fendue."]); }
  if(!c.lu){ c.lu=true; if(c.kind!=="dragon") c.lignes.push(["you","Vous lisez sa garde : vous voyez venir chacun de ses coups, et les vôtres porteront "+Math.round((K.lu-1)*100)+" % plus fort."]); }
  else if(c.kind!=="dragon") c.lignes.push(["you","Vous n'apprenez rien de plus."]); }
function agir(a){ const c=S.scene.c, dr=c.kind==="dragon"; c.lignes=[];
  if(a.startsWith("arme-")){ S.arme=a.slice(5); c.riposte=false; c.lignes.push(["you","Vous passez à "+(S.arme==="arc"?"l'arc":"la "+ARMES[S.arme].nom.toLowerCase())+"."]); return; }
  if(dr&&c.epreuve){ c.tour++; c.defend=false; c.esquive=false;
    if(a==="att"||a==="braise") return finEpreuve("att"); if(a==="fuir") return finEpreuve("ko");
    if(a==="def"){ c.defend=true; c.lignes.push(["you","Vous vous couvrez, sans riposter."]); } else if(a==="esq"){ c.esquive=true; c.lignes.push(["you","Vous restez sur vos appuis."]); } else if(a==="obs") observer();
    else if(a==="baume"||a==="tisane"){ S.remedes[a]--; const g=Math.round(pvMax()*(a==="baume"?.4:.25)); S.pv=Math.min(pvMax(),S.pv+g); c.lignes.push(["good","+"+g+" PV."]); }
    coupDragon(); if(S.pv<=0) return finEpreuve("ko");
    c.tenus=(c.tenus||0)+1; if(c.tenus>=4) return finEpreuve("ok"); c.lignes.push(["tell","Échange "+c.tenus+" / 4. Il vous observe."]); return; }
  if(dr&&c.choix){ const ch=c.choix;
    if(ch==="recule"&&a==="laisser"){ c.choix=null; return finDragon("repousse"); }
    if(ch==="recule"&&a==="barrer"){ c.choix=null; c.recule=true; c.humeur="accule"; c.lignes.push(["them","Vous vous placez sous la brèche. Il n'a plus d'issue : il se battra pour sa vie. S'il vous abat maintenant, il ne vous épargnera pas."]); return; }
    if(ch==="grace"&&a==="epargner"){ c.choix=null; return finDragon("pacte"); }
    if(ch==="grace"&&a==="achever"){ c.choix=null; c.sansGrace=true; c.humeur="about"; c.lignes.push(["them","Vous levez votre lame. Il comprend, et rassemble ce qui lui reste."]); return; }
    return; }
  if(dr&&c.endormi){
    if(a==="retirer") return finDragon("retrait");
    if(a==="surprise"){ c.exploite=true; c.endormi=false; c.eveille=true; frapper([4,2.5,1.5][Math.min(S.dragon.mefiance,2)]); c.lignes.push(["them","Il s'éveille dans un hurlement."]); }
    else if(a==="obs"){ observer(); if(Math.random()<.2+.15*S.dragon.mefiance){ c.endormi=false; c.eveille=true; c.lignes.push(["them","Une pierre roule. Une paupière se lève."]); } else c.lignes.push(["","Il dort toujours."]); }
    if(c.pv<=0) return finDragon("victoire"); dragonSeuil(c); return; }
  c.tour++; c.defend=false; c.esquive=false; c.bouclierPret=false; c.hist.push(a); const it=c.intent; let coupe=false;
  if(a==="att"){ let m=1;
    if(!K.v02&&!dr){ if(it==="garde"){ m=.5; c.lignes.push(["them","Il pare à moitié."]); } else if(it==="feinte"){ m=S.arme==="dague"?1.6:1.3; coupe=true; c.lignes.push(["good","Vous coupez sa feinte avant qu'elle parte."]); } }
    frapper(m); }
  else if(a==="braise"){ c.braise=true; c.lignes.push(["you","Vous soufflez sur le Braise-cœur."]); frapper(2.5,true); if(it==="feinte") coupe=true; }
  else if(a==="desespere") coupDesespere(c);
  else if(a.startsWith("fl-")) tirElem(c,a.slice(3));
  else if(a.startsWith("esc-")) frapperEscorte(+a.slice(4));
  else if(a==="obs") observer();
  else if(a==="baume"||a==="tisane"){ S.remedes[a]--; const g=Math.round(pvMax()*(a==="baume"?.4:.25)); S.pv=Math.min(pvMax(),S.pv+g); c.lignes.push(["good","Vous avalez "+(a==="baume"?"le baume":"la tisane")+" : +"+g+" PV."]); }
  else if(a==="def"){ c.defend=true; if(K.v02||dr) c.riposte=true; c.lignes.push(["you","Vous vous couvrez."]);
    if(S.arme==="dague"&&E().dague2){ c.riposte=true; c.parade=true; c.lignes.push(["you","Seconde dague levée : parade, contre prêt."]); }
    if(S.arme==="epee"&&E().bouclier) c.bouclierPret=true; }
  else if(a==="esq"){ c.esquive=true; c.lignes.push(["you","Vous restez léger sur vos appuis, prêt à esquiver."]); }
  else if(a==="fuir"){ if(Math.random()<chanceFuite()){ S.evasion=Math.min(5,S.evasion+1); S.stats.fuites++; gainT("agilite",2); return dr?(c.exo?finExo("non"):finDragon("fuite")):finCombat("fuite"); } c.lignes.push(["you","Vous cherchez une issue. Il vous coupe la route."]); }
  if(c.soumis) return aller({t:"soumis",c});
  if(c.kind==="morghal"&&!c.phase2&&c.pv>0&&c.pv<c.pvMax*.5){ c.phase2=true; c.att=Math.round(c.att*1.3); c.lourd=2.6; c.lignes.push(["tell","L'écorce se fend sur son dos. Une lueur pâle en sort. Elle ne se défend plus : elle chasse."],["tell","Vous le sentez : même mourante, cette chose frappera une dernière fois."]); }
  if(c.pv<=0) return dr?finDragon("victoire"):finCombat("victoire");
  if(!dr&&tenteFuiteVarek(c)) return finCombat("evade");
  if(dr&&!c.exo&&dragonSeuil(c)) return;
  // Une bête très diminuée peut rompre le combat et porter la nouvelle dans les bois.
  if(!dr&&!K.v02&&c.kind==="secteur"&&!c.chef&&c.style==="brut"&&c.pv<c.pvMax*.2&&Math.random()<.35){ c.soumisCh="echappe"; return finCombat("victoire"); }
  if(dr) coupDragon(); else { if(!coupe) coupEnnemi(); coupsEscorte(c); }
  if(c.pv<=0) return dr?finDragon("victoire"):finCombat("victoire");
  chargesTour(c);
  if(c.poison&&S.pv>0){ const d=Math.max(1,Math.round(pvMax()*c.poison)); S.pv-=d; c.lignes.push(["them","L'eau noire vous ronge : "+d+" dégâts."]); }
  if(S.pv<=0){
    if(S.obj.coeur&&!c.coeurUse){ c.coeurUse=true; S.pv=1; c.lignes.push(["good","L'Écaille-cœur brûle contre votre poitrine : ce coup devait vous abattre, et vous êtes debout."]); }
    else { S.pv=0; return dr?(c.exo?finExo("ko"):finDragon("ko")):finCombat("ko"); } }
  if(c.venin&&c.pv>0){ const d=Math.min(c.pv,Math.max(1,Math.round(c.pvMax*c.venin))); c.pv-=d; c.inflige+=d; c.lignes.push(["good","Le poison travaille : "+d+" dégâts."]); }
  if(dr){ coupsAllies(); if(c.pv<=0) return finDragon("victoire");
    if(c.exo){ if(c.survecus>=4&&c.inflige>=c.seuil) return finExo("brave"); if(c.tour>=6) return finExo("non"); }
    else if(dragonSeuil(c)) return; }
  if(!dr){ coupsAllies(); if(c.pv<=0) return finCombat("victoire"); if(tenteFuiteVarek(c)) return finCombat("evade"); c.intent=choisirIntent(c); annoncer(c); } }
const dominant=h=>{ const n={def:0,att:0,esq:0}; h.forEach(x=>{ if(x==="braise") n.att++; else if(n[x]!==undefined) n[x]++; }); return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]; };
function soumettre(ch){ const c=S.scene.c; c.soumisCh=ch; if(ch==="tuer") c.pv=0; finCombat("victoire"); }

function finCombat(issue){ const c=S.scene.c;
  if(issue==="victoire"&&!c.reddition&&(c.escorte||[]).some(e=>e.etat==="actif")){
    if(c.escorte.every(e=>e.etat!=="actif"||e.bete)){ c.escorte.forEach(e=>{ if(e.etat==="actif") e.etat="fui"; }); c.reddition="fuite"; noter(c.escorte.filter(e=>e.etat==="fui").length>1?"Leur chef à terre, les autres loups s'enfuient dans les ronces.":"Son chef à terre, l'autre loup s'enfuit dans les ronces."); }
    else { c.reddition="attente"; c.rendus=Math.random()<.7; return aller({t:"reddition",c}); } }
  if(issue==="victoire"&&!c.solde){ c.solde=true; (S.affin=S.affin||{})[S.arme]=((S.affin||{})[S.arme]||0)+1; gagnerOr(orCombat(c),"butin"); if(c.special){ const b=Math.round(11*c.niv*SPECIAL.bonusXp); S.bonusSp=gagnerXP(b).total||b; } } if(c.kind==="adjoint") return finAdjoint(issue); if(c.kind==="sentinelle") return finSentinelle(issue); if(c.kind==="lieutenant") return finLieutenant(issue); if(c.kind==="convoi") return finConvoi(issue); if(c.kind==="bramjour") return finBramJour(issue); if(c.kind==="rival") return finRival(issue); if(c.kind==="sicaire") return finSicaire(issue); if(c.kind==="secours") return finSecours(issue);
  const base=(c.kind==="guilde"?10.2*(K.v02?1:RANGS[c.rang].mult):11)*c.niv, F=S.foret; let xp=0,titre,texte,cls,appris=[],suite=null,pers=0,pP=0;
  if(c.kind==="morghal")return finMorghal(issue);
   if(c.kind==="assaut") return finPhase(c,issue);
   if(c.kind==="traque"){
    if(issue==="victoire"){ selenaProgresse(c,appris); xp=base*1.1; pP=persev(); pers=Math.round(xp*pP/100); const g=gagnerXP(xp+pers); renomRoute(5,"le chasseur de Varek n'est pas rentré"); avancer(1);
      return aller({t:"issue",titre:"Le chasseur ne rentrera pas",texte:"Vous le laissez au bord du chemin. Varek comprendra le message.",cls:"ok",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},appris}); }
    if(issue==="fuite"){ avancer(1); return aller({t:"issue",titre:"Vous rompez le combat",texte:"Vous le laissez derrière vous. Il reviendra peut-être.",cls:"mid",xp:null,appris:["Votre Évasion progresse : "+S.evasion+" / 5."]}); }
    xp=base*(c.inflige/c.pvMax)*.5; const g=gagnerXP(xp); S.stats.captures++; S.stats.defaites++; S.varek.defaites++; S.pv=Math.round(pvMax()*.4); jusquAuMatin();
    return aller({t:"issue",titre:"Livré à Varek",texte:"Il vous charge en travers de sa selle. Vous vous réveillez dans une cellule du fort.",cls:"bad",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,g},appris:[],suite:"cellule"}); }
  if(c.kind==="raid"){
    if(issue==="victoire"){ S.varek.raidFait="gagne"; selenaProgresse(c,appris); xp=base*1.3; pP=persev(); pers=Math.round(xp*pP/100); const g=gagnerXP(xp+pers); renomRoute(12,"vous avez tenu la barrière du Gué");
      if(!acad()&&!S.mentor){ S.mentor=true; appris.push("Le capitaine Orsan vous a vu sonner la charge. Il se porte garant de vous : la guilde vous ouvre les rangs A et S, et il vous donnera des leçons."); }
      else appris.push("Le capitaine Orsan vous doit la barrière. Tout Valdren le sait.");
      avancer(1);
      xpGarnison(3,"après avoir repoussé l'offensive"); S.garnison.relation++;
      return aller({t:"issue",titre:"L’assaut est repoussé",texte:"Les académiciens de Valdren ont tenu ensemble. Les guerriers de Varek se dispersent ; aucune maison n’a été prise.",cls:"gold",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},appris}); }
    xp=base*(c.inflige/c.pvMax)*.5; const g=gagnerXP(xp); S.stats.defaites++; S.pv=Math.round(pvMax()*.3); const ap=raidPerdu(true); jusquAuMatin(); S.blessure=Math.max(S.blessure,2);
    return aller({t:"issue",titre:"La Guilde a cédé",texte:"Vous tombez en protégeant les rangs A. Quand vous rouvrez les yeux, Varek a rappelé ses hommes. Blessure : une journée.",cls:"bad",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,g},appris:ap}); }
  if(c.kind==="geolier"){ const k=S.varek.captifs[0];
    // De nuit, personne ne voit votre visage : Varek perd un otage sans savoir qui le lui a pris.
    if(issue==="victoire"&&c.nuit){ S.varek.captifs.shift(); S.varek.reprisNuit=(S.varek.reprisNuit||0)+1; libJ(k); (S.sauves=S.sauves||{})[k]="nuit"; selenaProgresse(c,appris);
      xp=base*1.2; pP=persev(); pers=Math.round(xp*pP/100); const g=gagnerXP(xp+pers); avancer(1); temoignageOtage(k);
      return aller({t:"issue",titre:"Otage libéré, sans un témoin",texte:"Dans le noir, personne ne voit votre visage. Vous redescendez avec "+OTAGES[k]+" par le ravin. Au matin, Varek trouvera une cellule vide, sans savoir qui l'a ouverte.",cls:"gold",
        xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},
        appris:appris.concat(["Anonymat préservé : Varek ne gagne pas de niveau contre vous, ne met pas votre tête à prix et ne sait pas qui frapper.","Le village ignore qui a ramené "+OTAGES[k]+" : pas de renom.","Il double tout de même ses geôliers."])}); }
    if(issue==="victoire"){ S.varek.captifs.shift(); S.varek.repris++; libJ(k); (S.sauves=S.sauves||{})[k]="jour"; selenaProgresse(c,appris);
      if(S.varek.repris===1) S.varek.traqueJour=S.jour+1; if(S.varek.repris===2&&!S.varek.raidJour) S.varek.raidJour=S.jour+2; xp=base*1.2; pP=persev(); pers=Math.round(xp*pP/100); const g=gagnerXP(xp+pers);
      renomRoute(10,"vous avez ramené "+OTAGES[k]); avancer(1); temoignageOtage(k);
      return aller({t:"issue",titre:"Otage libéré",texte:"Vous brisez la serrure et redescendez avec "+OTAGES[k]+" avant que Varek ne sorte de la tour. Vous ne l'avez pas combattu : vous lui avez repris ce qu'il tenait.",cls:"gold",
        xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},
        appris:appris.concat(["Varek sait maintenant que quelqu'un ose. Il gagne deux niveaux.",S.varek.repris===1?"Il met votre tête à prix : attendez-vous à être suivi.":(doctrinal()?"Il ne s'en prendra plus seulement à vous. La Guilde va payer.":"Il ne s'en prendra plus seulement à vous. Valdren va payer."),"Désormais, si vous tombez devant lui, il ne vous laissera pas vivre."])}); }
    if(issue==="fuite"){ avancer(1); return aller({t:"issue",titre:"Vous renoncez",texte:"Vous repassez le mur sans l'otage. Il est toujours là-haut.",cls:"mid",xp:null,appris:["Votre Évasion progresse : "+S.evasion+" / 5."]}); }
    xp=base*(c.inflige/c.pvMax)*.5; const g=gagnerXP(xp); S.stats.captures++; S.stats.defaites++; S.varek.defaites++; S.pv=Math.round(pvMax()*.4); jusquAuMatin();
    return aller({t:"issue",titre:"Pris sur le fait",texte:"Le geôlier vous assomme. Vous vous réveillez dans la cellule voisine de celle que vous veniez ouvrir.",cls:"bad",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,g},appris:[],suite:"cellule"}); }
  if(c.kind==="varek"){
    // Comment le combat s'est terminé pèse sur le verdict : un duel serré lui inspire du respect, une domination nette de la crainte.
    if(issue==="victoire"){ const r=S.pv/pvMax(), V=S.varek; if(!c.decisif) return repliVarek(c,r);
      S.bataille=null; S.charge=false; V.crainte=V.crainte||r>=.5; if(r<.25) V.respect++; const auFort=!!(S.scene.c&&S.scene.c.lieuFort); if(auFort) obtenirTresors(); return aller({t:"verdict",serre:r<.25,lieu:auFort?"fort":"gue"}); }
    if(issue==="evade") return evasionVarek();
    if(c.decisif){ const B=S.bataille||{type:"final"}; if(B.type!=="commando"||issue==="fuite") return echecBataille(c,issue); S.bataille=null; }
    if(c.final){ finir("defaite"); return aller({t:"fin"}); }
    if(issue==="ko"&&c.sort==="mort"){ finir("mortVarek"); return aller({t:"fin"}); }
    if(!K.v02){ S.varek.direct=Math.min(3,S.varek.direct+1); S.varek.connu=dominant(c.hist);
      appris.push("Varek a vu votre visage et votre façon de combattre. Il se prépare dès demain, quel que soit votre renom, et contre votre manière de "+({def:"vous couvrir",att:"attaquer",esq:"esquiver"}[S.varek.connu])+"."); }
    if(issue==="fuite"){ avancer(1); appris.push("Votre Évasion progresse : "+S.evasion+" / 5."); return aller({t:"issue",titre:"Vous quittez le fort",texte:"Vous sautez le mur d'enceinte avant que la cour se referme.",cls:"mid",xp:null,appris}); }
    xp=base*(c.inflige/c.pvMax)*.5; const g=gagnerXP(xp); S.stats.defaites++; S.varek.defaites++;
    if(c.sort==="relache"){ S.pv=Math.round(pvMax()*.3); jusquAuMatin(); S.blessure=Math.max(S.blessure,2);
      return aller({t:"issue",titre:"Relâché",texte:"Varek vous regarde à terre, hausse les épaules, et vous fait jeter hors du fort. Vous ne valez ni une cellule ni une corde. Blessure : une journée.",cls:"bad",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,g},appris:appris.concat(["Il ne sera pas aussi indulgent une seconde fois."])}); }
    S.stats.captures++; S.pv=Math.round(pvMax()*.4);
    renomRoute(15,"Varek a vu votre visage"); jusquAuMatin();
    return aller({t:"issue",titre:"Capturé",texte:"Varek ne vous tue pas. Un prisonnier qui a osé monter vaut plus cher vivant. Vous vous réveillez dans une cellule du fort.",cls:"bad",xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,g},appris,suite:"cellule"}); }
  if(issue==="victoire"){ xp=base; pP=persev(); selenaProgresse(c,appris); gainDext(appris);
    if(c.kind==="guilde"){ S.stats.guilde++; const r=c.rang;
      if(S.nuit.bateau){ xp*=.5; S.nuit.bateau=false; appris.push("Mission bateau : la moitié de l'expérience, comme convenu."); }
      renomRoute(K.v02?2+Math.max(0,S.niv-18):RANGS[r].renom+Math.floor(Math.max(0,S.niv-18)/2),"contrat de rang "+RANGS[r].k+" au registre");
      if(!K.v02){ S.parRang[r]++;
        if(r===S.rang&&S.parRang[r]>=2&&S.rang<3){ if(S.rang<rangMax()){ S.rang++; if(acad()&&!S.mentor){ S.mentor=true; noter("Le capitaine Orsan, haut gradé de la guilde, a remarqué vos progrès. Il vous donnera des leçons, de jour, au village."); } appris.push("Promotion : la guilde vous ouvre les contrats de rang "+RANGS[S.rang].k+"."+(S.rang===3?" Mais elle ne les confie pas à qui vient seul : il vous faudra un allié, ou assez de renom (40) pour qu'on vous donne une escouade.":"")); }
          else if(S.parRang[r]===2) appris.push("La guilde ne promeut pas les non-diplômés au-delà du rang B. Seul un haut gradé pourrait se porter garant de vous."); } }
      if((acad()||K.v02)&&S.stats.guilde===4){ S.tech.garde=true; appris.push("L'académie vous enseigne la Garde ferme : se couvrir bloque 70 %, riposte ×2,5. Un geste codifié : les ennemis qui connaissent l'académie le liront vite."); }
      if(!K.v02){ S.mat.bons+=1+(r>=2?1:0); appris.push("La guilde vous remet "+(r>=2?"deux bons":"un bon")+" de forge.");
        if(Math.random()<.5){ S.plantes.simple++; appris.push("Sur le chemin du retour, vous ramassez des simples (pour Hilda)."); } }
      titre="Contrat de rang "+RANGS[r].k+" rempli"; cls="ok"; texte=r===3?"La guilde inscrit votre nom en haut du registre. Personne ne réussit cela seul.":"La guilde paie ce qui était prévu, ni plus ni moins."; }
    else { S.stats.chasse++; renomRoute(1,"des peaux vendues sans nom"); const k=c.secteur;
      if(c.niv>=S.niv+3) gainT("force",1);
      if(k==="marais"&&!S.obj.venin){ S.obj.venin=true; appris.push("Vous prélevez le venin de la guivre : lame enduite, attaque +6."); }
      if(k==="gorge"&&!S.tech.pas){ S.tech.pas=true; appris.push("Vous avez appris le Pas du traqueur en le regardant bouger : esquive +15 %."); }
      if(S.stats.chasse===3&&!S.tech.instinct){ S.tech.instinct=true; appris.push("Trois bêtes plus fortes que vous, lues puis abattues : Instinct du chasseur. Vous lisez la garde de tout adversaire dès le premier regard."); }
      { const pk=PLANTE_SECTEUR[k]; S.plantes[pk]++; appris.push("Vous cueillez en repartant : "+PLANTES[pk]+" (pour Hilda)."); }
      titre="Chasse réussie · "+SECTEURS[k].nom; cls="ok"; texte="Personne ne vous a vu. L'écart de niveau a payé.";
      if(c.chef){ F.adoube=true; F.crainte=FORET_SEUIL; titre="Adoubé par la forêt"; cls="gold"; xp*=1.5;
        texte="Le Vieux Gris plie les pattes devant vous. Un à un, les loups du cercle baissent la tête, puis se fondent dans les ronces.";
        appris.push("Adoubé par la forêt : toute bête des bois vous aborde désormais diminuée de 20 %. On ne vous y traquera plus."); }
      else if(!c.soumisCh){ F.sang++; F.crainte++;
        const mk=/Cerf/.test(c.nom)?"bois":/Guivre|Crapaud|Ogre/.test(c.nom)?"carapace":"crocs"; S.mat[mk]++; appris.push("Matériau : "+MATS[mk]+" (pour le forgeron).");
        const gk=/Ogre/.test(c.nom)?"ogre":k==="marais"?"marais":k==="lisiere"?"lisiere":null;
        if(gk){ S.gibier[gk]++; appris.push("Vous emportez un "+METS[gk].nom+"."); } }
      if(c.nuit&&!c.chef&&S.rival.jour!==S.jour&&Math.random()<.25) suite="rival"; }
    // Bête dominée ou en fuite : l'issue dépend de ce que le joueur en fait.
    const ch=c.soumisCh;
    if(ch==="lier"){ xp*=.8; F.merci++; F.crainte++; S.stats.domines++; if(S.betes.length>=2) S.betes.shift();
      S.betes.push({nom:c.bete==="Loup"?"Le loup soumis":"L'ours soumis",type:c.bete,f:c.bete==="Loup"?.3:.45});
      titre=c.bete+" apprivoisé"; cls="gold"; texte="Sous votre coup, la bête a plié. Vous baissez votre lame et lui tendez la main. Elle se range derrière vous.";
      appris.push(c.bete+" apprivoisé : il frappe à vos côtés dans les bois, en contrat et au fort (deux bêtes au plus)."); }
    else if(ch==="fuir"){ xp*=.8; F.merci++; F.crainte+=3; S.stats.domines++;
      titre="Vous la laissez partir"; cls="ok"; texte="Elle recule, sans vous quitter des yeux, puis disparaît. Ce soir, toute la forêt saura qu'un humain l'a tenue à sa merci et l'a laissée vivre.";
      appris.push("Crainte dans la forêt +3. Les bêtes retiennent aussi que vous savez épargner."); }
    else if(ch==="tuer"){ F.crainte+=2; S.stats.domines++;
      titre="Dominée, puis achevée"; cls="ok"; texte="Elle avait plié. Vous frappez quand même. Les bois ont vu."; appris.push("Crainte dans la forêt +2. Personne n'y a vu de pitié."); }
    else if(ch==="echappe"){ xp*=.7; F.crainte+=2;
      titre="La bête s'enfuit"; cls="ok"; texte="Trop diminuée pour continuer, elle rompt et s'enfonce dans les fourrés. Elle portera la nouvelle : un humain dangereux rôde ici.";
      appris.push("Crainte dans la forêt +2."); }
    if(c.kind==="secteur"&&!F.evt&&F.crainte>=FORET_SEUIL&&!F.adoube) appris.push("La forêt entière parle de vous. À votre prochaine entrée dans les bois, quelqu'un viendra à votre rencontre.");
    pers=Math.round(xp*pP/100); xp+=pers;
    if(S.pv<pvMax()*.15) gainT("tenacite",2); }
  else if(issue==="fuite"){ titre="Vous rompez le combat"; cls="mid"; texte="Vous décrochez sans dommage de plus."; appris.push("Votre Évasion progresse : "+S.evasion+" / 5."); }
  else { xp=base*(c.inflige/c.pvMax)*.5; S.stats.defaites++; titre="Ramené sur une civière"; cls="bad"; gainT("tenacite",1);
    c.dur=(c.kind==="guilde"&&c.rang===0)||c.bete==="Loup"?1:2;
    texte="Des bûcherons vous ramassent au bord du chemin. Vous perdez le reste de la journée, vous garderez une blessure ("+(c.dur===1?"une demi-journée":"une journée")+"), et tout Valdren vous a vu passer sur la civière.";
    if(c.chef){ F.evt=false; F.crainte=FORET_SEUIL-2; texte+=" Le Vieux Gris vous a laissé vivre. Il reviendra."; }
    S.pv=Math.round(pvMax()*.3); renomRoute(-4,"la civière"); }
  const g=gagnerXP(xp+(issue==="victoire"?(c.xpEsc||0):0)); if(issue==="ko"){ jusquAuMatin(); S.blessure=Math.max(S.blessure,c.dur); } else if(suite==="rival") S.apresRival={adv:1}; else avancer(1);
  aller({t:"issue",titre,texte,cls,xp:{combat:Math.round(xp-pers),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},appris,suite}); }

function respectTexte(r,gagnant){ return r<.1?"Le combat s'est joué à un souffle : "+gagnant+" en garde un respect profond.":r<.25?"Un combat serré : le respect grandit.":r<.5?"Un vrai combat : chacun considère l'autre.":"Une victoire facile : le vainqueur méprise, le vaincu craint. Et le vaincu va s'entraîner."; }
function finRival(issue){ const c=S.scene.c,R=S.rival,o=RIVAL[S.origine],ap=[]; S.stats.duels++; let titre,texte,cls,xp=0;
  if(issue==="fuite"){ return aller({t:"issue",titre:"Vous rompez le duel",texte:o.nom+" vous regarde partir sans vous poursuivre. Son opinion de vous ne change pas.",cls:"mid",xp:null,appris:["Votre Évasion progresse : "+S.evasion+" / 5."]}); }
  const gagne=issue==="victoire", r=gagne?S.pv/pvMax():c.pv/c.pvMax;
  if(r<.1) R.op+=2; else if(r<.25) R.op+=1;
  else if(r>=.5){ R.op-=1; if(gagne){ R.jmepris=true; R.bonus=Math.min(4,R.bonus+2); ap.push("Vous risquez de le sous-estimer la prochaine fois. Lui va s'entraîner : il aura deux niveaux de plus."); }
    else { R.mepris=true; gainT("volonte",2); gainT("tenacite",1); ap.push(o.nom+" vous méprise. La prochaine fois, sa garde sera basse, et vous vous serez entraîné."); } }
  R.op=clamp(R.op,-3,3);
  ap.unshift(respectTexte(r,gagne?o.nom:"vous"));
  if(R.op>=2&&!R.allie){ R.allie=true; ap.push(o.nom+" vous tend la main : il combattra à vos côtés contre Varek et dans les contrats de rang S."); }
  if(R.op<=-2&&R.allie){ R.allie=false; ap.push(o.nom+" ne vous suivra plus."); }
  if(gagne){ xp=10*c.niv; titre="Vous gagnez le duel"; cls="ok"; texte="Vous restez debout, à "+Math.round(r*100)+" % de vos forces."; }
  else { xp=10*c.niv*(c.inflige/c.pvMax)*.5; titre="Vous perdez le duel"; cls="bad"; texte=o.nom+" reste debout, à "+Math.round(r*100)+" % de ses forces. Vous rentrez meurtri."; S.pv=Math.max(1,Math.round(pvMax()*.2)); S.blessure=Math.max(S.blessure,1); }
  const pP=gagne?persev():0, pers=Math.round(xp*pP/100);
  if(Math.random()<.3) renomRoute(5,"un duel nocturne a eu des témoins");
  const g=gagnerXP(xp+pers);
  aller({t:"issue",titre,texte,cls,xp:{combat:Math.round(xp),risque:0,decouverte:0,maitrise:0,pers,pPct:pP,g},appris:ap}); }
function entrainerEnsemble(){ const R=S.rival,o=RIVAL[S.origine],ap=[]; R.op=clamp(R.op+1,-3,3); gainT("volonte",1); gainT(acad()?"agilite":"tenacite",1);
  ap.push(acad()?o.nom+" vous montre des gestes qu'aucune académie n'enseigne.":o.nom+" vous corrige la garde avec une patience de professeur.");
  if(R.op>=2&&!R.allie){ R.allie=true; ap.push(o.nom+" vous tend la main : il combattra à vos côtés contre Varek et dans les contrats de rang S."); }
  if(Math.random()<.25) renomRoute(3,"on vous a vus ensemble à l'aube");
  const g=gagnerXP(25); aller({t:"issue",titre:"Entraînement à deux",texte:"Une heure volée à la nuit, en cachette.",cls:"night",xp:{combat:0,risque:0,decouverte:0,maitrise:g.total,g},appris:ap}); }

function finDragon(issue){ const c=S.scene.c,D=S.dragon,combatEu=c.eveille||c.inflige>0,jour=S.moment===0;
  const dim=DIM[Math.min(D.rencontres,3)], pct=c.inflige/DRAGON.pvMax*100; let appris=[],gains=[],cap=CAP,bonus=0,bl=0;
  const pP=issue==="ko"||issue==="retrait"?0:persev();
  if(c.inflige>=30) fait("blessure1");
  if(c.inflige>=90){ S.obj.ecailles++; gains.push("Une écaille de dragon arrachée dans la mêlée."); }
  let titre,texte,cls;
  if(issue==="victoire"){ D.mort=true; D.pv=0; bonus=2000; cap=6; S.obj.croc=true; S.obj.griffe=true; S.obj.oeil=true; renomRoute(60,"le dragon est mort");
    titre="Le dragon est mort"; cls="gold"; texte="Personne n'avait écrit cela. Vous l'avez fait quand même.";
    gains.push("Croc de dragon : attaque +10."); gains.push("Griffe de dragon : attaque +8."); gains.push("Œil de dragon, porté en pendentif : tout adversaire qui le voit frappe 15 % moins fort."); }
  else if(issue==="pacte"){ D.pacte=true; D.mefiance=0; bonus=1200; cap=5; S.obj.oeil=true; S.obj.dette=!acad(); D.tributJour=S.jour+1;
    titre="Le pacte"; cls="gold"; texte="Vous baissez votre lame. Le dragon vous regarde longuement, puis s'arrache lui-même une écaille de la paupière et la pose devant vous. Personne dans la vallée n'en saura rien.";
    gains.push("Œil de dragon, porté en pendentif : tout adversaire qui le voit frappe 15 % moins fort."); gains.push(acad()?"Un pacte de non-agression, rien de plus : il respecte votre bravoure, pas votre village ni votre guilde. Il ne se battra pas pour vous.":"Dette du dragon : le jour où vous défierez Varek, il viendra. Sentinelles et pièges balayés, Varek entamé d'un quart."); }
  else if(issue==="repousse"){ fait("repousse"); D.partiJusqua=S.jour+2; if(!S.obj.croc){ S.obj.croc=true; gains.push("Un croc brisé reste dans la cendre : attaque +10."); } renomRoute(35,"toute la vallée l'a vu fuir"); titre="Le dragon s'enfuit"; cls="gold"; texte="Vous le laissez passer. Il arrache le toit de l'antre en s'envolant. Il ne reviendra pas avant deux jours."; }
  else if(issue==="fuite"){ titre="Vous vous échappez de l'antre"; cls="ok"; texte="Vous dévalez la Crête, le souffle court, vivant."; appris.push("Votre Évasion progresse : "+S.evasion+" / 5."); }
  else if(issue==="retrait"){ titre="Vous repartez sans bruit"; cls="mid"; texte="Vous quittez l'antre comme vous y êtes entré."; }
  else {
    if(c.humeur==="colere"||c.humeur==="accule"||c.humeur==="about"){ D.pv=Math.max(0,D.pv-c.inflige); finir("mort"); return aller({t:"fin"}); }
    S.stats.defaites++; D.ko++; gainT("tenacite",2); bl=3;
    if(!D.bravoure&&c.inflige>=30&&c.survecus>=3){ D.bravoure=true; S.obj.griffe=true; titre="Reconnu"; cls="mid"; S.pv=Math.round(pvMax()*.15);
      texte="Vous tombez après l'avoir blessé et avoir tenu trois assauts. Il vous observe un moment, puis pousse vers vous, du bout du museau, une griffe tombée de sa patte. Il a vu du courage. Blessure : un jour et demi.";
      gains.push("Griffe de dragon : attaque +8. Un dragon vous l'a donnée."); }
    else if(D.ko===1){ titre="Épargné"; cls="bad"; S.pv=Math.round(pvMax()*.15);
      texte="Il vous retourne du bout d'une griffe, souffle, et vous jette hors de l'antre. Vous ne valez pas l'effort de vous tuer. Blessure : attaque réduite pendant un jour et demi."; }
    else { titre="Laissé pour mort"; cls="bad"; S.pv=Math.round(pvMax()*.1);
      texte="Vous rampez jusqu'au sentier. Blessure : attaque réduite pendant un jour et demi.";
      if(S.obj.ecailles>0){ D.laisse+=S.obj.ecailles; texte+=" Vos "+S.obj.ecailles+" écaille(s) brute(s) sont restées dans l'antre."; S.obj.ecailles=0; } } }
  const xc=pct*60*dim, xr=Math.min(c.survecus,5)*(DRAGON.niv-S.niv)*.25*dim;
  const xd=S.pend.reduce((s,k)=>s+FAITS[k][0],0);
  const xm=(c.exploite&&c.inflige>0?40:0)+(issue==="fuite"?30:0)+(c.subi===0&&c.inflige>0?30:0);
  const pers=Math.round((xc+xr+xd+xm)*pP/100);
  appris=S.pend.map(k=>FAITS[k][1]).concat(appris); S.pend=[];
  D.pv=Math.max(0,D.pv-c.inflige);
  if(combatEu){ D.rencontres++; S.stats.dragon++; D.calme=0; if(!D.mort&&!D.pacte) D.mefiance=Math.min(3,D.mefiance+1);
    if(!D.mort&&!D.pacte&&c.inflige>=30){ D.agressions++;
      if(D.agressions===2) appris.push("Le dragon tourne désormais au-dessus de Valdren la nuit. Blessez-le encore sans conclure de pacte, et c'est le village qui paiera.");
      if(D.agressions>=3) appris.push("Vous l'avez blessé une fois de trop sans rien conclure. Cette nuit, il descendra sur Valdren."); }
    if(c.allies.some(a=>a.h)){ S.rival.crete++; appris.push(RIVAL[S.origine].nom+" a tenu face à un dragon. Chaque montée l'aguerrit : il frappera plus fort la prochaine fois."); }
    if(jour&&issue!=="victoire"&&issue!=="repousse"&&issue!=="pacte") renomRoute(6,"des bergers vous ont vu redescendre de la Crête");
    if(D.mefiance>=3&&!D.mort) appris.push("Le dragon vous connaît maintenant. Il est en colère : y retourner avant qu'il se calme, c'est risquer la mort."); }
  const g=gagnerXP(xc+xr+xd+xm+bonus+pers,cap);
  aller({t:"issue",titre,texte,cls,xp:{combat:Math.round(xc+bonus),risque:Math.round(xr),decouverte:xd,maitrise:xm,pers,pPct:pP,g,dim:combatEu?dim:1,pct},appris,gains});
  if(issue==="ko"){ jusquAuMatin(); S.blessure=Math.max(S.blessure,bl); } else avancer(1); }

function loupSoigner(){ const L=S.loup; let t;
  if(S.herbes>0){ S.herbes--; L.soin++; S.foret.merci++; t="Vous posez une herbe d'Hilda sur la patte prise au piège et lui laissez la moitié de vos provisions."; }
  else if(Math.random()<.5){ L.soin++; S.foret.merci++; t="Sans herbes, vous desserrez le piège à mains nues et lui laissez à manger. Il vous laisse faire."; }
  else { S.pv=Math.max(1,S.pv-Math.round(pvMax()*.1)); t="Sans herbes, il ne vous laisse pas approcher : il vous mord et file sous les ronces."; }
  const ap=[]; if(L.soin>=2&&!L.allie){ L.allie=true; ap.push("Le loup cendré vous suit désormais. Il mord à vos côtés dans chaque combat hors de la Crête, et il sent les traqueurs avant vous."); }
  else if(L.soin===1) ap.push("Il vous a regardé partir. Revenez le soigner encore une fois.");
  avancer(1); aller({t:"issue",titre:"Le loup blessé",texte:t,cls:"night",xp:null,appris:ap}); }
function loupAchever(){ S.loup.mort=true; S.foret.sang++; S.foret.crainte++; gainT("force",1); const g=gagnerXP(40); avancer(1);
  aller({t:"issue",titre:"Le loup achevé",texte:"Un coup net. Il ne souffrira plus. Vous ne saurez jamais ce qu'il serait devenu.",cls:"mid",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:[]}); }
// La forêt a sa propre mémoire : ce que les bêtes savent de vous décide de qui vient à votre rencontre.
const foretAmie=()=>S.foret.merci>=2;
function foretAccepter(){ S.foret.meute=true; avancer(1);
  aller({t:"issue",titre:"Protégé de la meute",texte:"Vous posez un genou à terre. Le Vieux Gris vous flaire la main, puis hurle une fois. La meute répond de partout.",cls:"gold",xp:null,
    appris:["La meute combat à vos côtés dans les bois, en contrat et au fort. Elle sent aussi les traqueurs avant vous."]}); }
function foretRefuser(){ avancer(1); aller({t:"issue",titre:"Vous passez votre chemin",texte:"Le Vieux Gris vous regarde partir. La forêt vous craint toujours, mais elle ne vous doit rien.",cls:"mid",xp:null,appris:[]}); }
function foretEsquiver(){ S.foret.evt=false; S.foret.crainte=FORET_SEUIL-2; avancer(1);
  aller({t:"issue",titre:"Vous rebroussez chemin",texte:"Vous sortez des bois à reculons. Il ne vous suit pas au-delà de la lisière. Il reviendra quand la forêt reparlera de vous.",cls:"mid",xp:null,appris:[]}); }

function chanceEvasion(){ const s=S.scene; return clamp(.45+.12*S.evasion+(S.varek.faille?.25:0)+.1*(s.essais||0),.05,.95); }
function evasion(){ const s=S.scene;
  if(Math.random()<chanceEvasion()){ S.evasion=Math.min(5,S.evasion+1); S.stats.fuites++; S.varek.evade=true; const g=gagnerXP(60); avancer(1);
    return aller({t:"issue",titre:"Évadé",texte:"Un barreau descellé, une corde de draps, la poterne. Au matin, votre cellule est vide.",cls:"ok",xp:{combat:0,risque:0,decouverte:0,maitrise:60,g},appris:["Votre Évasion progresse : "+S.evasion+" / 5.","Varek n'oubliera pas une évasion. Si vous tombez devant lui désormais, il ne vous laissera pas vivre."]}); }
  s.essais=(s.essais||0)+1; s.msg="Un garde vous cueille dans l'escalier. Vous y laissez une côte et une journée. Vous connaissez mieux les couloirs."; avancer(2); S.blessure=Math.max(S.blessure,2); aller(s); }
function cuisines(){ const s=S.scene; S.varek.faille=true;
  addInfo({id:"milicien",sujet:"varek",texte:doctrinal()?"« Le chef nous interdit de toucher aux villageois. Celui qui pille est renvoyé. »":"« Le chef nous paie en butin. Les villages, c'est notre solde. »",sk:"milicien",source:"Un milicien, aux cuisines du fort",vrai:true}); S.varek.vu=S.varek.stage; S.pend=[]; const x=fait("cuisines"); S.pend=[]; gagnerXP(x);
  s.msg="On vous met aux cuisines. Une journée à porter des seaux et à compter les rondes. Vous savez maintenant par où passer, et où sont les pièges. (Découverte : +"+x+" XP)"; avancer(2); aller(s); }

// ----- Guildes, forêt habitée et nouveaux embranchements -----
function visiterOrsan(){aller({t:"orsan"});}
function fortifier(){if(S.garnison.fortif>=3||orsanAbsent())return;S.garnison.fortif++;if(!destitue())S.garnison.relation++;xpGarnison(1,"en organisant la défense");dire((destitue()?"Morvan supervise les tours de garde avec "+adjNoms()+" ; Orsan corrige en silence ce qui cloche.":"Orsan supervise les tours de garde avec "+adjNoms()+".")+" Défense du village +2.","good");avancer(1);aller({t:"issue",titre:"Une garnison plus forte",cls:"ok",texte:"Orsan ne vous demande pas de protéger Valdren seul. Il distribue les rôles, renforce les sentinelles et laisse les habitants vaquer à leurs travaux.",appris:["Préparation "+S.garnison.fortif+" / 3. Protection du village : "+defenseVillage()+"."]});}
function parlerOrsan(){ const G=S.garnison; G.conseil=true;
  addInfo({id:"freres",sujet:"varek",texte:"Orsan et Varek ont servi dans la même infanterie de l'Académie. L'un est resté, l'autre la combat.",sk:"orsan",source:"Orsan",vrai:true});
  if(G.relation>=2&&!S.muets.orsan) addInfo({id:"confidence",sujet:"varek",texte:doctrinal()?"Varek a dénoncé un commandant qui revendait les rations des recrues. Le tribunal l'a radié pour insubordination. Orsan était témoin, et s'est tu.":"Varek a battu à mort un prisonnier désarmé. Orsan était là. La proclamation dit vrai, mais elle ne dit pas tout.",sk:"orsan",source:"Orsan, en confidence",vrai:true});
  aller({t:"conseil"}); }
function parlerFuites(){ const E=S.espion, tr=E.demasque?E.qui:null, trAdj=!!(tr&&SUSPECTS[tr].adj), adj=adjEnPoste();
  const noms=adj.map(k=>NOM_ADJ[k]).concat(S.role?["toi"]:[],["sergent","aubergiste","ysolde"].filter(k=>!statut(k)&&k!==tr).map(k=>k==="sergent"?"Hadric, à la porte":k==="aubergiste"?"Mathurin, qui prépare mes provisions":"Ysolde, qui porte mes plis"));
  const liste=noms.length>1?noms.slice(0,-1).join(", ")+" et "+noms[noms.length-1]:(noms[0]||"plus personne");
  if(!tr){ addInfo({id:"quisait",sujet:"fuite",texte:"Seuls mes adjoints, Hadric, le sergent de garde, Mathurin, l'aubergiste, qui prépare mes provisions, et Ysolde, qui porte mes plis, connaissent mes dates de départ. Et je réponds de mes adjoints.",sk:"orsan",source:"Orsan",vrai:!SUSPECTS[S.espion.qui].adj});
    return aller({t:"issue",titre:"Qui connaît mes départs ?",por:["orsan",trAdj?"mefiance":"neutre"],cls:"mid",texte:"Orsan compte sur ses doigts. « "+Maj(liste)+". Personne d'autre."+(adj.length?" "+(adj.length>1?"Mes adjoints":"Mon adjoint"+(adj[0]==="maelys"?"e":""))+", j'en réponds sur mon rang.":"")+" » Il ne vous regarde pas en le disant.",appris:["Orsan comprend l'institution, pas forcément les hommes : son jugement sur ses adjoints n'est pas une preuve.","Une confidence bien placée, puis deux jours d'observation, peuvent en dire plus qu'un interrogatoire."]}); }
  const elle=tr==="maelys"||tr==="ysolde", N=Maj(NOM_COURT[tr]);
  if(trAdj) return aller({t:"issue",titre:"Qui connaît mes départs ?",por:["orsan",trAdj?"mefiance":"neutre"],cls:"mid",texte:"Orsan compte sur ses doigts, plus lentement qu'avant. « "+Maj(liste)+". » Il s'arrête. « "+N+" les connaissait aussi. Je répondais "+(elle?"d'elle":"de lui")+" sur mon rang. » Un silence. « Je ne réponds plus de personne sans regarder. »",appris:["Trahi par un adjoint, Orsan ne place plus sa confiance d'office : ses proches doivent la mériter, comme les autres.","Depuis l'arrestation de "+NOM_COURT[tr]+", plus rien ne filtre de ses départs."]});
  return aller({t:"issue",titre:"Qui connaît mes départs ?",por:["orsan",trAdj?"mefiance":"neutre"],cls:"mid",texte:"Orsan compte sur ses doigts. « "+Maj(liste)+". "+N+" les connaissait aussi : "+(elle?"elle":"il")+" est sous bonne garde, maintenant. »"+(adj.length?" Il ajoute : « "+(adj.length>1?"Mes adjoints":"Mon adjoint"+(adj[0]==="maelys"?"e":""))+", j'en réponds toujours. »":""),appris:["Depuis l'arrestation de "+NOM_COURT[tr]+", plus rien ne filtre de ses départs."]}); }
const autoriseCamp=()=>S.foret.adoube||S.foret.meute||S.betes.some(b=>b.type==="Ours");
function dormirForet(){if(!autoriseCamp())return;const C=S.camp;C.nuits++;C.eloigne=true;C.absences++;
  if(S.post&&S.post.libere&&!S.post.vuForet&&!S.post.parti){ S.post.vuForet=true; S.pv=pvMax(); return aller({t:"varekForet"}); }
  S.pv=pvMax();const soin=C.nuits>=2?2:1;S.blessure=Math.max(0,S.blessure-soin);
  if(C.nuits%2===0){ const R=S.rival,nm=RIVAL[S.origine].nom; R.absences++;
    if(R.allie) dire(nm+" a tenté de vous retrouver, en vain. Votre alliance tient, malgré vos absences.","rum");
    else if(R.vu&&R.op>0){ R.op--; dire(nm+" vous a cherché et ne vous a pas trouvé. Vos chemins s'éloignent : "+opNom(R.op).toLowerCase()+".","rum"); }
    else dire(nm+" a demandé de vos nouvelles au village. Personne ne savait où vous étiez.","rum"); }
  const n=S.moment===0?2:1;avancer(n);
  // Un événement urgent (fumée, traque) passe avant toute rencontre facultative : cette nuit-là, la créature ne vient pas.
  const urgent=S.evt.some(e=>e.t==="fumee"||e.t==="raid"||e.t==="traque");
  const risque=!urgent&&!C.morghalVaincu&&Math.random()<(C.morghalVu?.33:.5);
  if(risque){C.morghalVu=true;return aller({t:"veilleForet"});}
  aller({t:"issue",titre:"Une nuit sous les arbres",cls:"night",texte:"Les loups reconnaissent votre odeur ; l'ours veille à distance. Loin de Valdren, vous récupérez vos forces mais ignorez ce qui se passe à la Guilde.",appris:["Nuits à la belle étoile : "+C.nuits+". Si le village est attaqué, seul un panache de fumée peut vous avertir."]});
}
function morghal(){perso(morghalNomme()?"J'ai affronté le Veilleur d'écorce, un Morghal.":"Une bête inconnue, couverte d'écorce, aux bois noirs. Même la meute s'est tue.");const c=ennemi("morghal",creatureNom(),Math.max(22,varekNiv()+2),"ruse");c.pv=c.pvMax=Math.round(c.pvMax*2.5);c.lourd=2.15;c.allies=allies(false,true);c.lignes=[["them","Les branches s'écartent sans bruit. Des bois noirs coupent la lune. "+(morghalNomme()?"Morghal":"La créature")+" ne craint pas le Vieux Gris. "+impressionMorghal()]];c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" garde votre flanc."]));engagerC(c);}
function fuirMorghal(){S.camp.morghalFui++;S.evasion=Math.min(5,S.evasion+1);gainT("agilite",1);aller({t:"issue",titre:"La course dans le noir",cls:"night",texte:"Vous gagnez le ruisseau et coupez la piste de "+creatureCourt()+". Elle vous regarde partir. Elle restera dans ces bois.",appris:["Fuite sans combat. Évasion : "+S.evasion+" / 5."]});}
function finMorghal(issue){const c=S.scene.c;const victoire=issue==="victoire",fuite=issue==="fuite";
  if(fuite){S.camp.morghalFui++;avancer(1);perso("J'ai fui la bête aux bois noirs. Elle ne m'a pas suivi au-delà des pierres dressées.");return aller({t:"issue",titre:"Vous lui échappez",cls:"mid",texte:"Le Veilleur ne vous poursuit pas au-delà des pierres dressées. La forêt garde son mystère.",appris:[(morghalNomme()?"Morghal":"La créature")+" pourra revenir lors d'une autre nuit."]});}
  // v0.8.8 · Victoire ou défaite, le dernier coup vous assomme : 24 à 36 heures d'absence.
  const D=S.dragon; S.camp.eloigne=true;
  if(victoire){S.camp.morghalVaincu=true;S.tech.pasNuit=true;S.mat.nuit++;S.plantes.lune+=2;S.stats.chasse++;const g=gagnerXP(13*c.niv);
    S.pv=Math.max(1,Math.round(pvMax()*.25)); avancer(3); S.blessure=Math.max(S.blessure,2); const manque=fumeeManquee(); prevoirDisparition(); if(!D.mort) D.apresMorghal=true;
    perso("J'ai abattu la bête. Dans son dernier souffle, ses bois m'ont frappé : une sève froide dans la plaie, puis le noir.","Au réveil, des animaux m'entouraient : un cerf, un ours, le loup gris. Ils sont partis sans bruit quand j'ai ouvert les yeux.");
    return aller({t:"issue",titre:morghalNomme()?"Morghal s'effondre":"La créature s'effondre",cls:"gold",texte:"La bête s'effondre. Dans un dernier sursaut, ses bois vous lacèrent l'épaule : une sève glacée, et le noir. Vous vous réveillez un jour et demi plus tard, entouré d'un cerf, d'un ours et du loup gris, qui s'éloignent paisiblement.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:["Temps perdu : un jour et demi.",...manque,"Pas du Veilleur : esquive +12 % en permanence.","Bois nocturne : Ivan peut en forger une arme rare (+6 attaque).","Sève lunaire : Hilda peut préparer un Voile lunaire."]});}
  S.stats.defaites++;S.pv=Math.round(pvMax()*.35);const retard=S.foret.meute||S.betes.length||S.loup.allie?2:3;
  avancer(retard);S.blessure=Math.max(S.blessure,retard);
  const manque=fumeeManquee(), duree=retard===2?"Un jour entier a passé.":"Un jour et demi a passé.";
  if(D.mort){ perso("Avant de perdre connaissance, j'ai vu l'ombre d'une silhouette. Une forme que je ne connais pas.","Je me suis réveillé dans la forêt. Quelque chose s'éloignait très vite entre les arbres. Une hallucination ?");
    return aller({t:"issue",titre:"Une ombre inconnue",cls:"bad",texte:"En perdant connaissance, votre dernière vision fut l'ombre d'une silhouette, d'une forme inconnue. Vous vous réveillez dans la forêt. Entre les troncs, quelque chose s'éloigne à toute vitesse. "+duree,appris:["Temps perdu : "+retard/2+" jour(s).",...manque,"Qui, ou quoi, vous a sauvé ? Vous n'en savez rien."]}); }
  perso("En perdant connaissance, ma dernière vision fut l'ombre d'un dragon.");
  S.evt.unshift({t:"reveil"});
  return aller({t:"issue",titre:"L'ombre d'un dragon",cls:"bad",texte:"La bête vous a brisé. En perdant connaissance, votre dernière vision fut l'ombre d'un dragon. "+duree,appris:["Temps perdu : "+retard/2+" jour(s).",...manque]});
}
// ===== v0.8.8 · Journal personnel et Azharel après Morghal =====
function perso(...l){ S.perso=S.perso||[]; l.forEach(t=>S.perso.push({j:S.jour,t})); }
const casDragon=()=>{ const D=S.dragon; return D.pacte||D.parole?"C":(S.stats.dragon>0||D.agressions>0||D.mefiance>0)?"A":"B"; };
const nomDragon=()=>S.dragon.parole?"Azharel":"Le dragon de la Crête";
function prevoirDisparition(){ const D=S.dragon; if(!D.mort&&!D.parole&&!D.pacte&&!D.reco) D.disparait=S.jour+2; }
function disparitionMatin(){ const D=S.dragon; if(D.disparait&&S.jour>=D.disparait&&!D.parti&&!D.reco&&!D.mort){ D.parti=true; D.partiJusqua=9999; perso("Le dragon de la Crête a disparu, et son antre avec lui. Juste après la bête aux bois noirs. Une coïncidence ?"); dire("Les bergers le disent : la Crête est silencieuse. Le dragon est parti.","rum"); } }
function revelation(don){ const D=S.dragon; D.parole=true; S.tech.langueDraconique=true; S.camp.morghalNomme=true; D.parti=true; D.partiJusqua=9999;
  S.herbes+=3; S.plantes.cendre+=2; S.obj.ecailles++; if(don) S.obj.donAzharel=true;
  addInfo({id:"morghal-race",sujet:"failles",texte:"Azharel : la bête est un Morghal, une race venue d'une Faille. Celui-ci n'est qu'un animal ordinaire de son espèce.",sk:"azharel",source:"Azharel",vrai:true});
  addInfo({id:"guerre-failles",sujet:"failles",texte:"Azharel a connu une guerre des Failles il y a deux siècles, enfant. Les dragons s'y sont battus, puis ont transmis ce qu'ils avaient appris.",sk:"azharel",source:"Azharel",vrai:true});
  perso("Azharel m'a parlé. La bête était un Morghal. Il part avertir les siens.");
  return aller({t:"issue",titre:"Azharel s'en va",cls:"gold",xp:null,texte:"« Je m'appelle Azharel. Ce qui t'a brisé est un Morghal. Ils viennent d'une Faille. J'en ai vu, il y a deux cents ans, quand je n'étais qu'un enfant. Ceux-là n'étaient que des bêtes, comme celle-ci. Ce qui venait derrière ne l'était pas. Je dois prévenir les miens. » Il vous laisse puiser dans son trésor, puis scelle l'entrée de l'antre derrière lui."+(don?" Avant de partir, il pose sa griffe sur votre poitrine. « Tu devras te défendre sans moi. »":""),
    appris:["Trésor d'Azharel : trois herbes, deux fleurs de cendre, une écaille.",...(don?["Don d'Azharel : attaque +8, pour toujours. Seuls ses amis d'avant la bête le reçoivent."]:[]),"L'antre est scellé. Votre journal personnel garde la trace de tout cela."]}); }
function rReveil(){ const k=casDragon(), n=nomDragon();
  const txt={C:"Vous vous réveillez dans l'antre, contre la chaleur des écailles. "+n+" vous regarde. Pour la première fois, il n'attend pas : il parle.",
    B:"Vous vous réveillez dans l'antre. Le dragon vous observe, sans hostilité. Il a vu un humain défendre la forêt contre une chose qui n'en fait pas partie.",
    A:"Vous vous réveillez dans l'antre, faible. Le dragon vous a sauvé, et pour une raison inconnue, il ne vous a pas tué. Mais il reste méfiant : il vous surveille, prêt à frapper."}[k];
  const b=k==="C"?actBtn("rv-ecouter","L'écouter","",""):k==="B"?actBtn("rv-partir","Accepter son présent et partir","Il vous fait comprendre que vous devez quitter l'antre.",""):
    actBtn("rv-observer","L'observer, sans bouger","",""+"")+actBtn("rv-partir","Partir sans un geste","La porte ne se ferme pas pour autant.","")+actBtn("rv-attaquer","L'attaquer","Vous êtes à bout de forces.","mortel");
  return `<div class="card night"><div class="eyebrow">L'antre de la Crête · au réveil</div><h2>${n}</h2><p>${txt}</p><div class="acts">${b}</div></div>`; }
function reveilChoix(a){ const D=S.dragon, k=casDragon();
  if(a==="ecouter") return revelation(true);
  if(k==="B"){ D.reco="B1"; S.plantes.cendre++; S.herbes+=2; perso("Le dragon m'a sauvé, puis m'a laissé une fleur de cendre. Il m'a fait comprendre de partir. Il n'était pas hostile.");
    return aller({t:"issue",titre:"Un présent pour votre bravoure",cls:"gold",xp:null,texte:"Il pousse vers vous une fleur de cendre et deux herbes, puis tourne la tête vers la sortie. Ce n'est pas un congé hostile.",appris:["La prochaine fois, il vous accueillera autrement."]}); }
  if(a==="attaquer"){ D.reco=null; D.rival=true; D.mefiance=3; S.pv=1; perso("J'ai levé la main sur le dragon qui m'avait sauvé. Il m'a jeté hors de l'antre. Il ne l'oubliera pas.");
    return aller({t:"issue",titre:"Rivaux pour toujours",cls:"bad",xp:null,texte:"Il vous frappe une seule fois. Vous roulez hors de l'antre, la vie suspendue à un fil. Désormais, il vous attendra.",appris:["Le dragon est votre rival jusqu'à la fin."]}); }
  if(a==="observer"){ D.reco="A1"; perso("Je l'ai observé sans bouger. Sa méfiance a baissé, puis il s'est endormi. Il se passe quelque chose avec lui, mais je ne sais pas quoi.");
    return aller({t:"issue",titre:"Il s'endort",cls:"night",xp:null,texte:"Vous ne bougez pas. Peu à peu, ses paupières tombent. Il s'endort, là, devant vous. Épuisé ? Blessé par la bête ? Vous repartez sans bruit.",appris:["Noté dans votre journal personnel. Revenez le voir."]}); }
  D.reco="A1"; return finVisite("Vous quittez l'antre","Il vous regarde partir sans bouger. Rien n'est fermé entre vous.","mid"); }
// Visites suivantes : A en trois temps, B en deux.
function azharelSuite(){ const D=S.dragon;
  if(D.reco==="B1"||D.reco==="A2") return aller({t:"issue",titre:"Il vous reconnaît",cls:"gold",xp:null,texte:"Il vous accueille sans un grondement. Puis une pensée de feu traverse la vôtre.",appris:[],suite:"revelation"});
  return aller({t:"tenir"}); }
function rTenir(){ return `<div class="card bad"><div class="eyebrow">L'antre de la Crête</div><h2>Le dragon se dresse</h2><p>Il gronde, la gueule entrouverte. Il attend de voir ce que vous ferez.</p>
  <div class="acts">${actBtn("tn-tenir","Tenir sans attaquer","Garde, esquive, observation : quatre échanges sans riposter.","risqué")}${actBtn("tn-partir","Redescendre","","")}</div></div>`; }
function tenirChoix(a){ const D=S.dragon; if(a==="partir") return finVisite("Vous redescendez","Il vous suit des yeux jusqu'au sentier.","mid");
  const c=dragonC("eveille"); c.epreuve=true; c.humeur="serieux"; c.eveille=true; c.endormi=false; c.allies=[];
  c.lignes=[["them","Il se dresse et frappe. Pas pour jouer."],["tell","Tenez quatre échanges sans attaquer : garde, esquive, observation. Un seul coup de votre part, et il vous tiendra pour ennemi."]];
  aller({t:"combat",c}); }
function finEpreuve(res){ const D=S.dragon; avancer(1);
  if(res==="ok"){ D.reco="A2"; S.herbes++; perso("Je l'ai laissé frapper sans répondre. Au quatrième échange, il s'est calmé et m'a jeté une herbe.");
    return aller({t:"issue",titre:"Il comprend",cls:"gold",xp:null,texte:"Au quatrième échange, il s'arrête. Il vous jette une herbe de soin, puis tourne la tête vers la sortie.",appris:["La prochaine rencontre sera différente."]}); }
  if(res==="att"){ D.reco=null; D.rival=true; D.mefiance=3; perso("J'ai frappé le dragon pendant l'épreuve. Il ne me le pardonnera pas.");
    return aller({t:"issue",titre:"Rivaux pour toujours",cls:"bad",xp:null,texte:"Votre lame touche. Ses yeux changent. Vous fuyez l'antre de justesse.",appris:["Le dragon est votre rival jusqu'à la fin."]}); }
  S.pv=Math.max(1,S.pv); return aller({t:"issue",titre:"Vous n'avez pas tenu",cls:"bad",xp:null,texte:"Vous vous retrouvez au pied de la Crête, sans savoir comment. Il ne vous a pas achevé.",appris:["Rien n'est perdu : revenez quand vous serez prêt."]}); }

function ecouterDragon(){const D=S.dragon;D.parole=true;S.tech.langueDraconique=true;dire("Le dragon révèle son nom : Azharel. Vous comprenez désormais ses images et ses avertissements.","good");aller({t:"parole"});}
function interrogerDragon(k){ const R=Object.assign({},S.scene.rep||{}); if(R[k]) return;
  let t;
  if(k==="guerre"){ t=doctrinal()?"Azharel perçoit chez Varek une colère tournée contre un système, pas contre des hommes.":"Azharel perçoit chez Varek une faim : régner, et que tous le sachent.";
    addInfo({id:"azharel",sujet:"varek",texte:t,sk:"azharel",source:"Azharel",vrai:true}); dire(t,"rum"); }
  else{ S.camp.morghalNomme=true; t="Azharel évoque les Morghals : une race venue d'une Faille. Celui qui marche ici, le Veilleur d’écorce, n'est qu'une bête ordinaire parmi les siens. Il est déjà aussi dangereux que Varek."; dire(t,"rum"); }
  R[k]=t; aller({t:"parole",rep:R}); }
function forgerNuit(){if(!S.mat.nuit||S.obj.lameNuit||ferme("forgeron"))return;S.mat.nuit--;S.ivanInedit=true;S.obj.lameNuit=true;avancer(1);aller({t:"issue",titre:"Ivan forge la lame de nuit",cls:"gold",texte:"La ramure de Morghal ne brûle pas : Ivan la travaille jusqu'à l'ombre des braises. Le résultat traverse les défenses ordinaires.",appris:["Lame de nuit : attaque +6, avec toutes les armes."]});}
function batailleFinale(){const c=ennemi("assaut",doctrinal()?"Avant-garde des renégats":"Garde noire de Varek",Math.max(23,varekNiv()-2),"ruse");c.final=true;c.sansFuite=true;c.pv=c.pvMax=Math.round(c.pvMax*1.65*(S.convoi&&S.convoi.defenses?.88:1));c.allies=allies("final").concat(alliésGuilde(true));c.lignes=[["them","La guerre commence au gué : éclaireurs, archers et guerriers renégats ouvrent le passage. Pour atteindre Varek, vous devez tenir la première ligne."]];c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" rejoint la bataille."]));engagerC(c);}
// Une alerte de fumée ne vaut que pour le matin où elle monte. Si du temps a passé, l'attaque a eu lieu sans vous.
function fumeeManquee(){ const i=S.evt.findIndex(e=>e.t==="fumee"); if(i<0) return []; S.evt.splice(i,1); S.camp.eloigne=false;
  return ["Pendant votre inconscience, une fumée est montée de Valdren. Personne n'a pu vous prévenir."].concat(raidPerdu(false)); }
// ----- Batailles décisives -----
// L'assaut n'a de sens qu'à l'approche du dénouement : à partir de J-5, Varek n'a plus le temps de se réorganiser.
const J_ASSAUT=JOURS-4;
const nomLieut=()=>doctrinal()?"Capitaine des renégats":"Lieutenant de Varek";
const nomSbires=()=>doctrinal()?"Renégats de la palissade":"Sbires de Varek";
const libJ=k=>{ (S.varek.libJour=S.varek.libJour||{})[k]=S.jour; };
const libre=k=>!!S.varek.capJour[k]&&!pris(k);
// Les jours où la garde du fort se relâche : tirés avec la graine, connus seulement de ceux qui ont vécu en cellule.
function joursFaibles(){ const V=S.varek; if(!V.faibles){ const r=mulberry(hashStr(S.graine+"·fort")), a=J_ASSAUT+Math.floor(r()*5); let b=a; while(b===a) b=J_ASSAUT+Math.floor(r()*5); V.faibles={forgeron:a,guerisseuse:r()<.5?a:b}; } return V.faibles; }
function relache(j=S.jour){ const f=joursFaibles(); return (f.forgeron===j?1:0)+(f.guerisseuse===j?1:0); }
function captivite(){ const V=S.varek; return Object.keys(OTAGES).reduce((n,k)=>n+(V.capJour[k]?(((V.libJour||{})[k])||S.jour)-V.capJour[k]:0),0); }
// Ce à quoi Varek s'attend : votre renom lui annonce que la Guilde ne restera pas passive ; s'il connaît votre visage, il vous guette.
function attenteVarek(){ const V=S.varek; return (S.renom>=SEUILS[1]?1:0)+(S.renom>=SEUILS[2]?1:0)+(V.direct>0||V.repris>0?1:0); }
const phase=(nom,niv,pv,lourd,renfort)=>({nom,niv,pv,lourd:lourd||0,renfort:!!renfort});
function phasesBataille(type,B){ const n=varekNiv(), ph=[]; let a=attenteVarek();
  if(type==="piege") return [phase(nomSbires(),Math.max(16,n-4),1.1),{varek:true}];
  if(type==="commando"){ a-=relache(); if(a>=2) ph.push(phase(nomSbires(),Math.max(16,n-4),1.2)); if(a>=1) ph.push(phase(nomLieut(),n,a>=3?1.4:1.2,2)); ph.push({varek:true,surpris:a<=0}); return ph; }
  if(type==="guilde"){ if(B&&B.renfort) ph.push(phase("Seconde milice, appelée en renfort",Math.max(18,n-2),1.5,0,true)); if(a>=1) ph.push(phase(nomSbires(),Math.max(16,n-4),1.3)); ph.push(phase(nomLieut(),n+1,1.4,2.2)); ph.push({varek:true}); return ph; }
  // Dernier matin : il vient toujours. La défense du Gué décide de ce qui l'atteint ; votre renom, de ce qu'il amène.
  const marge=defenseVillage()-menaceVarek();
  if(marge<0) ph.push(phase(nomSbires(),Math.max(16,n-4),1.4));
  if(marge<5) ph.push(phase(doctrinal()?"Avant-garde des renégats":"Garde noire de Varek",Math.max(23,n-2),marge>=2?1.15:1.65));
  if(a>=1) ph.push(phase(nomLieut(),n+1,1.3,2.2));
  ph.push({varek:true}); return ph; }
function chargeExplication(){ const m=defenseVillage()-menaceVarek();
  return (m>=5?"Le Gué tient : son avant-garde s'est brisée sur les défenses avant d'arriver jusqu'à vous.":m>=2?"Le Gué résiste : son avant-garde arrive affaiblie.":m>=0?"Le Gué tient de justesse.":"Le Gué cède : ses sbires passent avant même son avant-garde.")+(attenteVarek()>=1?" Votre renom l'a prévenu : il amène son lieutenant.":""); }
function alliesBataille(type){ if(type==="commando"||type==="piege") return allies(true);
  if(type==="guilde"){ const a=allies("final").concat(alliésGuilde(true).filter(x=>!x.nom.startsWith("Orsan"))); return a; }
  return allies("final").concat(alliésGuilde(true)); }
function offAssautGuilde(){ const G=S.garnison;
  if(S.jour<J_ASSAUT) return "Trop tôt : Orsan n'attaquera qu'à l'approche du dénouement, à partir du jour "+J_ASSAUT+".";
  if(G.chargeFaite) return "La Guilde a déjà tenté l'assaut."; if(orsanAbsent()) return "Orsan est en mission.";
  if(!S.role&&defenseVillage()<menaceSelonOrsan()) return "Orsan juge la Guilde pas encore prête : renforcez la garnison.";
  return false; }
// Si l'informateur agit encore, Varek apprend l'assaut : le despote appelle une seconde milice, le doctrinal frappe la Guilde dans le dos.
function preparerAssaut(type){ const B={type,i:0};
  if(type==="guilde"&&espionActif()){ if(doctrinal()) B.piege=true; else B.renfort=true; }
  B.phases=phasesBataille(type,B); S.bataille=B; aller({t:"assaut",retour:S.scene.t}); }
function annulerAssaut(){ const t=S.scene.retour; S.bataille=null; aller({t:t==="orsan"?"orsan":t==="fort"?"fort":"carte"}); }
function lancerBataille(type){ S.bataille={type,i:0}; S.bataille.phases=phasesBataille(type,S.bataille); lancerPhase(); }
function introBataille(B){ return {commando:B.phases[0].varek?"Il ne vous attendait pas : vous franchissez la palissade sans une alerte.":"Une cloche sonne dans le fort : il vous attendait.",
  guilde:Maj(adjNoms())+" "+adjVb("mènent","mène")+" la colonne jusqu'au fort."+(S.role?" Orsan marche à vos côtés.":" Orsan est resté tenir la Guilde."),
  final:"La guerre commence au Gué."}[B.type]; }
function lancerPhase(){ const B=S.bataille; if(!B) return aller({t:"carte"});
  if(B.i===0&&!B.lance){ B.lance=true; if(B.type==="guilde") S.garnison.chargeFaite=true;
    if(B.piege||B.renfort) addInfo({id:"pattern3",sujet:"fuite",texte:"Varek savait pour l'assaut de la Guilde avant qu'il ne parte.",source:"Votre observation",vrai:true});
    if(B.piege) return aller({t:"piege"}); }
  const ph=B.phases[B.i]; if(!ph) return aller({t:"carte"});
  if(ph.varek) return varekDecisif(ph);
  const c=ennemi("assaut",ph.nom,ph.niv,"codifie"); c.pv=c.pvMax=Math.round(c.pvMax*ph.pv); if(ph.lourd) c.lourd=ph.lourd;
  c.final=B.type==="final"; c.sansFuite=B.type!=="commando"; c.allies=alliesBataille(B.type); c.lignes=[];
  if(B.i===0) c.lignes.push(["",introBataille(B)]);
  if(ph.renfort) c.lignes.push(["them","Derrière les palissades, une seconde milice attend. Varek savait que vous veniez."]);
  c.lignes.push(["","Étape "+(B.i+1)+" / "+B.phases.length+" · "+ph.nom+". Niveau "+c.niv+"."]);
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est à vos côtés."]));
  engagerC(c); }
// Azharel ne combat pas : son ombre suffit. Les 25 % représentent la frayeur de voir un dragon au-dessus du champ de bataille.
function frayeurDragon(c){ if(!S.obj.dette) return; S.obj.dette=false; const d=Math.round(c.pvMax*.25); c.pv-=d; c.inflige+=d;
  c.lignes.push(["ally","Une ombre immense passe au-dessus du combat. Azharel ne descend pas : il n'en a pas besoin. La peur fait vaciller Varek ("+d+" dégâts)."]); }
function varekDecisif(ph){ const B=S.bataille, st=S.varek.stage, c=ennemi("varek",doctrinal()?"Varek, chef des renégats":"Varek, seigneur-brigand",varekNiv(),"codifie");
  c.stage=st; c.lignes=[]; c.decisif=true; c.final=B.type==="final"; c.sort=sortVarek(); c.sansFuite=B.type==="final"||B.type==="guilde";
  const mult={final:1.35+.2*nbS(),guilde:1.25,commando:1+.08*S.varek.milice,piege:1.1}[B.type]*(ph&&ph.surpris?.85:1);
  c.pv=c.pvMax=Math.round(c.pvMax*K.chefPv*mult); c.def+=S.varek.milice*2+S.varek.herbesGuerre; if(st>=2) c.def+=8; if(st>=3) c.lourd=2.4;
  c.lit=acad()&&st>=1; c.connu=S.varek.connu; c.allies=alliesBataille(B.type); c.lieuFort=B.type==="commando"||B.type==="guilde";
  if(ph&&ph.surpris) c.lignes.push(["good","Varek ne vous attendait pas : il sort de la tour sans son armure de cour."]);
  frayeurDragon(c);
  c.lignes.push(["",{final:"Après la bataille du Gué, Varek vous fait face, devant Orsan et les survivants.",guilde:"Dans la cour du fort, sous les yeux de la Guilde, Varek tire son arme.",commando:"Varek descend dans la cour du fort.",piege:"Dans la cour de la Guilde, Varek tient Orsan blessé sous sa lame. Il le lâche pour vous faire face."}[B.type]+" Niveau "+c.niv+"."]);
  if(c.lit) c.lignes.push(["tell","Il a entendu parler de vous, donc de l'académie : il connaît ses codes et lira vite votre garde."]);
  if(c.connu) c.lignes.push(["tell","Il vous a déjà vu combattre. Il a préparé une réponse à votre façon de "+({def:"vous couvrir",att:"attaquer",esq:"esquiver"}[c.connu])+"."]);
  c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est à vos côtés."]));
  engagerC(c); }
// Varek ne fuit qu'au cœur de l'affrontement, une seule fois, quand il sent le combat perdu. Ce qui l'entoure peut lui couper la route.
function tenteFuiteVarek(c){ if(c.kind!=="varek"||!c.decisif||c.fuiteTentee||c.pv<=0||c.pv>=c.pvMax*.3) return false; c.fuiteTentee=true;
  const B=S.bataille||{type:"final"}, barre=[];
  if(S.foret.meute||S.loup.allie||S.betes.length) barre.push("vos bêtes");
  if(S.rival.allie) barre.push(RIVAL[S.origine].nom);
  if(B.type==="guilde"||B.type==="final") barre.push("les académiciens");
  if(S.varek.faille&&(B.type==="commando"||B.type==="guilde")) barre.push("votre connaissance des rondes");
  const p=clamp(.65-.18*barre.length-.05*S.evasion+(doctrinal()?-.1:.1),.1,.85);
  c.lignes.push(["tell","Varek rompt d'un coup et cherche une issue."]);
  if(Math.random()<p){ c.lignes.push(["them","Il franchit la brèche avant que quiconque ne le rattrape."]); return true; }
  c.lignes.push(["good",(barre.length?barre.join(", ")+(barre.length>1?" lui coupent":" lui coupe")+" la route":"Vous lui coupez la route")+". Il n'a plus d'autre choix que de se battre."]); return false; }
function evasionVarek(){ const B=S.bataille||{type:"final"}; S.bataille=null; return commencerEpilogue(B.type==="piege"?"orsanSauve":"fuite"); }
function finPhase(c,issue){ const B=S.bataille;
  if(issue==="victoire"){ const g=gagnerXP(8*c.niv+(c.xpEsc||0)); S.pv=Math.min(pvMax(),S.pv+Math.round(pvMax()*(B.type==="commando"?.3:.4))); B.i++; const pro=B.phases[B.i];
    return aller({t:"issue",titre:c.nom+" : la ligne cède",cls:"gold",texte:pro&&pro.varek?"Le passage est ouvert. Varek vous attend.":"Pas de répit : "+(pro?leNom(pro.nom)+" "+dresse(pro.nom):"la suite se dresse")+" devant vous.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:["Étape "+B.i+" / "+B.phases.length+" franchie. Vous récupérez une partie de vos forces."],suite:"phase"}); }
  return echecBataille(c,issue); }
function echecBataille(c,issue){ const B=S.bataille||{type:"final"}, xp=Math.round(11*c.niv*(c.inflige/c.pvMax)*.5), g=gagnerXP(xp), X={combat:xp,risque:0,decouverte:0,maitrise:0,g}; S.bataille=null;
  if(B.type==="final"){ finir("defaite"); return aller({t:"fin"}); }
  if(B.type==="piege"){ finir("orsanEnleve"); return aller({t:"fin"}); }
  if(B.type==="guilde"){ S.garnison.pertes=Math.min(2,S.garnison.pertes+1); xpGarnison(-2); S.pv=Math.max(1,Math.round(pvMax()*.3)); S.blessure=Math.max(S.blessure,2); jusquAuMatin();
    return aller({t:"issue",titre:"L'assaut de la Guilde est repoussé",cls:"bad",texte:"Maëlys sonne la retraite et vous ramène, à moitié porté. Varek a tenu son fort. Il viendra au Gué au dernier matin, et il le sait plus fragile.",xp:X,appris:["La garnison compte des blessés : défense du Gué −2."]}); }
  S.varek.direct=Math.min(3,S.varek.direct+1);
  if(issue==="fuite"){ avancer(1); return aller({t:"issue",titre:"Vous rompez l'assaut",cls:"mid",texte:"Vous repassez la palissade. Varek sait maintenant qu'on vient le chercher.",xp:null,appris:["Votre Évasion progresse : "+S.evasion+" / 5.","Il vous attendra : la prochaine tentative trouvera une garde de plus."]}); }
  S.stats.defaites++; S.varek.defaites++; const so=sortVarek();
  if(so==="mort"){ finir("mortVarek"); return aller({t:"fin"}); }
  if(so==="relache"){ S.pv=Math.round(pvMax()*.3); jusquAuMatin(); S.blessure=Math.max(S.blessure,2);
    return aller({t:"issue",titre:"Relâché",texte:"Ses hommes vous jettent hors du fort. Varek ne s'est même pas déplacé. Blessure : une journée.",cls:"bad",xp:X,appris:["Il ne sera pas aussi indulgent une seconde fois."]}); }
  S.stats.captures++; S.pv=Math.round(pvMax()*.4); jusquAuMatin();
  return aller({t:"issue",titre:"Capturé",texte:"L'assaut a échoué. Vous vous réveillez dans une cellule du fort.",cls:"bad",xp:X,appris:[],suite:"cellule"}); }
// Avant J-5, un duel gagné humilie Varek sans clore l'arc : il doit encore se présenter face à la Guilde.
function repliVarek(c,r){ const V=S.varek; V.direct=Math.min(3,V.direct+1); V.replis=(V.replis||0)+1; if(r<.25) V.respect++; else if(r>=.5) V.crainte=true;
  V.milice=Math.max(0,V.milice-1); const g=gagnerXP(11*c.niv); renomRoute(12,"Varek a plié dans sa propre cour"); avancer(1);
  return aller({t:"issue",titre:"Varek plie, mais ne tombe pas",cls:"gold",texte:"Varek pose un genou à terre. Avant que vous ne l'atteigniez, ses miliciens referment la cour et l'emportent dans la tour. Il n'a pas fini : il se présentera devant la Guilde.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},
    appris:[r<.25?"Un combat à un souffle : il vous respecte davantage.":r>=.5?"Vous l'avez dominé devant ses hommes : il vous craint.":"Il a vu votre visage et votre style : il se prépare.","Sa milice a vu son chef plier : puissance −1.","La confrontation viendra : un assaut à partir du jour "+J_ASSAUT+", ou sa charge au dernier matin."]}); }
function lancerPiege(){ S.bataille.type="piege"; varekDecisif(null); }
function laisserPiege(){ S.bataille=null; finir("orsanEnleve"); aller({t:"fin"}); }
function rAssaut(){ const B=S.bataille, vis=B.phases.filter(p=>!p.renfort), al=alliesBataille(B.type), rl=relache(), sait=S.infos.some(i=>i.id.startsWith("faible-"));
  const att=B.type==="commando"?(B.phases[0].varek?"Il ne vous attend pas. Vous pourriez atteindre Varek directement.":vis.length>=3?"Il s'attend à une attaque : ses sbires, son lieutenant, puis lui.":"Il se méfie : son lieutenant veille."):Maj(adjNoms())+" "+adjVb("mènent","mène")+" la colonne."+(S.role?" Orsan marche avec vous.":" Orsan reste tenir la Guilde.");
  return `<div class="card bad"><div class="eyebrow">Fort de Varek · jour ${S.jour}</div><h2>${B.type==="commando"?"Assaut sur le fort":"La Guilde marche sur le fort"}</h2><p>${att}</p>
  ${rl&&sait?`<p>Les anciens captifs l'avaient dit : aujourd'hui, la garde du fort se relâche${rl>=2?". Ils étaient deux à le dire : elle sera au plus bas":""}.</p>`:""}
  <p class="small muted">Étapes : ${vis.map(p=>p.varek?"Varek":p.nom).join(" → ")}. Avec vous : ${al.length?al.map(a=>a.nom).join(", "):"personne"}.${B.type==="commando"?" Vous pourrez rompre l'assaut, mais Varek saura qu'on vient le chercher.":" Une fois lancé, l'assaut ne se rompt pas."}${S.obj.dette?" Azharel vous doit une dette : son ombre passera sur Varek.":""}</p>
  <div class="acts">${actBtn("assaut-go","Lancer l'assaut","C'est la confrontation : le battre décide du sort de Varek.","décisif")}${actBtn("assaut-annuler","Pas aujourd'hui","","sans temps")}</div></div>`; }
function rPiege(){ return `<div class="card bad"><div class="eyebrow">Fort de Varek · cour déserte</div><h2>Le fort est vide</h2>
  <p>Les palissades sont gardées par trois vieillards et des mannequins de paille. Au loin, une fumée monte du Gué : Varek a contourné la colonne par les marais. Orsan est seul à la Guilde.</p>
  <p class="small muted">Varek savait. Quelqu'un lui a donné l'heure de l'assaut.</p>
  <div class="acts">${actBtn("piege-laisser","Redescendre au Gué","Vous courez, et vous le savez déjà : vous arriverez trop tard.","")}</div></div>`; }
function rRole(){ const ttl=acad()?"Lieutenant d'Orsan":"Éclaireur attitré de la Guilde";
  return `<div class="card gold"><div class="withp">${portrait("orsan","confiance")}<div><div class="eyebrow">Guilde · conseil fermé</div><h2>Orsan vous fait une proposition</h2></div></div>
  <p>« Tu as vu ce que je refusais de voir. ${acad()?"Je veux un lieutenant qui regarde les hommes, pas seulement les rangs.":"La Guilde n'a jamais compté d'aventurier dans ses rangs. Elle pourrait commencer par toi."} » Il vous propose le titre de <b>${ttl}</b>.</p>
  <p class="small muted">Accepter : vous siégerez au conseil de guerre, et les plans de la Guilde vous seront confiés en premier. ${acad()?"Les cellules de la Guilde vous seront ouvertes : vous pourrez écouter les prisonniers, et interroger ceux qu'on y garde.":"La Guilde vous ouvrira ses contrats de rang A et S, et Ivan acceptera ses bons de forge en plus de vos matériaux : il forgera pour vous un rang plus haut."} Refuser : vous restez maître de vos choix, et Orsan ne vous en voudra pas.</p>
  <div class="acts">${actBtn("role-oui","Accepter le titre","","")}${actBtn("role-non",acad()?"Décliner, pour l'instant":"Rester un aventurier libre","","")}</div></div>`; }
function roleRepondre(oui){ if(oui){ S.role=true; S.garnison.relation++; renomRoute(5,"Orsan vous a confié un titre"); dire("Vous voilà "+(acad()?"lieutenant d'Orsan":"éclaireur attitré de la Guilde")+". Orsan vous fait entrer au conseil de guerre.","good");
    if(acad()) dire("Les cellules de la Guilde vous sont ouvertes : on vous y laissera écouter et interroger les prisonniers.","good");
    else { dire("La Guilde vous ouvre ses contrats de rang A et S. Ivan acceptera désormais ses bons de forge, et forgera pour vous un rang plus haut.","good");
      if(S.rang===1&&S.parRang[1]>=2){ S.rang=2; dire("Vos deux contrats de rang B suffisent : la Guilde vous promeut au rang A.","good"); } } }
  else dire("Vous déclinez. Orsan hoche la tête : « La porte reste ouverte. »","rum",["orsan","neutre"]); aller({t:"carte"}); }
// Les anciens captifs ont vu tourner la garde. Il faut 7 jours de captivité à eux deux pour qu'ils aient compris ses habitudes.
function interrogerCaptif(k){ const V=S.varek, f=joursFaibles(), nom=k==="forgeron"?"Ivan":"Hilda", autre=k==="forgeron"?"guerisseuse":"forgeron", nomA=k==="forgeron"?"Hilda":"Ivan", n=captivite();
  if(n<7){ const tenus=Object.keys(OTAGES).filter(x=>V.capJour[x]).map(x=>x==="forgeron"?"Ivan":"Hilda");
    const qui=tenus.length>1?"À eux deux, "+tenus.join(" et ")+" n'ont passé que "+n+" jour(s) au fort. Il en faudrait 7 pour qu'ils aient vu tourner la garde.":tenus[0]+" n'est "+(tenus[0]==="Hilda"?"restée":"resté")+" que "+n+" jour(s) au fort. Il en faudrait 7 pour voir tourner la garde.";
    return aller({t:"issue",titre:nom+" ne sait pas grand-chose",cls:"mid",texte:"« Je n'y suis pas "+(k==="guerisseuse"?"restée":"resté")+" assez longtemps pour comprendre leurs habitudes. Les relèves, les absences… tout se ressemblait. »",appris:[qui]}); }
  V.interroge=V.interroge||{}; V.interroge[k]=true; const j=f[k], ja=V.interroge[autre]?f[autre]:null;
  addInfo({id:"faible-"+k,sujet:"fort",texte:"Au fort, la garde se relâche le jour "+j+(k==="forgeron"?" : les sentinelles boivent la paie de la milice.":" : la moitié des hommes descend chercher des vivres."),sk:k,source:nom+", après sa captivité",vrai:true});
  const rec=ja===null?"":ja===j?" "+nomA+" avait dit le même jour : l'information se confirme, et ce jour-là la garde sera au plus bas.":" "+nomA+" avait parlé du jour "+ja+" : deux fenêtres, chacune moins profonde.";
  return aller({t:"issue",titre:nom+" se souvient du fort",cls:"ok",texte:(k==="forgeron"?"« Le jour "+j+", les sentinelles boivent la paie. Je les entendais chanter jusqu'à l'aube. »":"« Le jour "+j+", la moitié des hommes descend aux vivres. Il ne restait que deux gardes devant les cellules. »")+rec,appris:["Un assaut lancé le jour "+j+" trouvera une garde affaiblie."]}); }
// ===== v0.8.7 · le raid de la Guilde =====
// La Guilde fixe elle-même sa date. Le message arrive au comptoir trois jours avant : qui dort en forêt peut le manquer.
function raidGuilde(){ const V=S.varek; if(!V.raidG){ const r=mulberry(hashStr(S.graine+"·raid")); const j=J_ASSAUT+1+Math.floor(r()*3); V.raidG={jour:j,annonce:j-3,fait:false}; } return V.raidG; }
const raidAujourdhui=()=>{ const R=raidGuilde(); return S.jour===R.jour&&S.moment===0&&!R.fait&&!S.varek.vaincu&&!S.camp.eloigne; };
function raidGuildeMatin(){ const R=raidGuilde(); if(S.varek.vaincu||R.fait) return;
  if(S.jour>=R.annonce&&S.jour<R.jour){ const ok=addInfo({id:"raidguilde",sujet:"guilde",texte:"La Guilde attaquera le fort de Varek au jour "+R.jour+", à l'aube. Les volontaires sont attendus au Gué. Orsan tiendra la Guilde.",source:"Message de la Guilde, au comptoir",vrai:true,village:true});
    if(ok&&S.role){ const i=S.infos.find(x=>x.id==="raidguilde"); i.retenue=true; dire("Orsan vous a fait porter le plan avant tout le monde.","good"); } }
  const i=S.infos.find(x=>x.id==="raidguilde");
  if(S.jour===R.jour-1&&i&&i.retenue) dire("Rappel de votre journal : demain à l'aube, la Guilde attaque le fort de Varek.","info");
  if(S.jour===R.jour&&S.camp.eloigne){ dire("Vous vous réveillez en forêt : la colonne de la Guilde est partie sans vous.","nuit"); raidSansVous(); } }
const anticipe=()=>espionActif();
function participerRaid(){ const R=raidGuilde(); R.fait=true; R.avecVous=true;
  if(anticipe()&&doctrinal()){ S.bataille={type:"guilde",i:0,piege:true,lance:true,phases:[]}; addInfo({id:"pattern3",sujet:"fuite",texte:"Varek savait pour le raid de la Guilde avant qu'il ne parte.",source:"Votre observation",vrai:true}); return aller({t:"piege"}); }
  S.bataille={type:"guilde",i:0,renfort:anticipe()}; S.bataille.phases=phasesBataille("guilde",S.bataille); lancerPhase(); }
// Sans vous : sans fuite, la Guilde prend le fort ou échoue selon ses forces ; avec fuite, Varek frappe le Gué ou écrase la colonne.
function raidSansVous(){ const R=raidGuilde(); if(R.fait) return; R.fait=true; R.avecVous=false; const G=S.garnison;
  if(anticipe()&&doctrinal()){ addInfo({id:"pattern3",sujet:"fuite",texte:"Varek savait pour le raid de la Guilde avant qu'il ne parte.",source:"Votre observation",vrai:true}); S.evt.push({t:"raidA",j:S.jour,m:S.moment}); return; }
  if(anticipe()){ G.pertes=2; xpGarnison(-3); S.varek.milice=Math.min(8,S.varek.milice+2); addInfo({id:"pattern3",sujet:"fuite",texte:"Varek savait pour le raid de la Guilde avant qu'il ne parte.",source:"Votre observation",vrai:true}); S.evt.push({t:"raidB",j:S.jour,m:S.moment}); return; }
  if(nbS()>=1||G.fortif>=2){ xpGarnison(3,"après la prise du fort"); S.evt.push({t:"issue",titre:"La Guilde a pris le fort sans vous",cls:"mid",texte:""+Maj(adjNoms())+" "+adjVb("ont","a")+" forcé les palissades à l'aube. Varek a été ramené enchaîné aux cellules du Gué. Vous n'y étiez pas : ses coffres ont été saisis par la Guilde.",appris:["Varek attend son transfert à l'Académie : cinq jours.","Ce qu'il dira dans sa cellule, et ce que vous en ferez, vous appartient encore."]}); prisonSansVous(); return; }
  G.pertes=Math.min(2,G.pertes+1); xpGarnison(-2); S.evt.push({t:"issue",titre:"Le raid de la Guilde a échoué",cls:"bad",texte:"La colonne est revenue à midi, avec ses blessés. Varek tient toujours son fort. Il viendra au Gué au dernier matin.",appris:["La garnison compte des blessés : défense du Gué −2."]}); }

// ===== v0.8.7.3 · La convocation d'Orsan : premiers pas de la communication =====
// Déclenchée par les rumeurs sur les sorties nocturnes. Deux temps : Orsan, puis ses adjoints.
// Ce que vous dites peut être vrai ou faux ; un adjoint informateur peut se trahir par un tic.
function convocMatin(){ if(!acad()||destitue()||S.convoc||(S.nuit.soupcon||0)<2||orsanAbsent()||S.varek.vaincu) return;
  S.convoc={etape:1}; S.evt.push({t:"convoc"}); dire("Un messager de la Guilde frappe à votre porte : Orsan vous convoque, avec ses deux adjoints.","rum"); }
const CV_REP={
  azharel:{l:"Parler d'Azharel",d:"La vérité, si vous l'avez approché. Un secret que l'Académie interdit.",vrai:()=>S.dragon.visites>0},
  herbes:{l:"Cueillir pour Hilda",d:"Des plantes qu'on ne trouve que la nuit, pour ses remèdes.",vrai:()=>Object.values(S.plantes).some(n=>n>0)||Object.values(S.remedes||{}).some(n=>n>0)},
  entrainement:{l:"S'entraîner, prendre de l'expérience",d:"Loin des regards de la cour d'armes.",vrai:()=>S.stats.nuits>0},
  balade:{l:"Se balader",d:"Rien de plus. Est-ce crédible pour un rang S ?",vrai:()=>true},
  silence:{l:"Ne rien dire",d:"« Mes nuits m'appartiennent. »",vrai:()=>true},
  defensive:{l:"Se braquer",d:"Retourner la question : de quel droit vous surveille-t-on ?",vrai:()=>true}};
function tic(){ return pick(["se raidit et regarde la porte.","change aussitôt de sujet : « Et les rondes du Gué, on en parle ? »","marque un silence. Un silence trop long."]); }
function convocChoix(k){ const C=S.convoc, G=S.garnison, E=S.espion, ap=[];
  if(C.etape===1){ const R=CV_REP[k]; C.r1=k; let t;
    if(k==="azharel"){ if(R.vrai()){ G.relation++; C.dragonDit=true; t="Orsan se tait longtemps. « Un dragon. Et tu en reviens vivant. » Il ne sanctionne pas un rang S, mais il sait, désormais. Et ses adjoints aussi."; ap.push("Orsan apprécie votre franchise : confiance +1.","Ceux qui étaient dans la pièce connaissent maintenant l'existence du dragon.");
        if(E.actif&&ADJ.includes(E.qui)) addInfo({id:"cv-dragon",sujet:"fuite",texte:"Vous avez parlé du dragon devant Maëlys et Darian. Si l'un d'eux renseigne Varek, il le saura bientôt.",source:"Votre réflexion",vrai:true}); }
      else { C.mensonges=(C.mensonges||0)+1; t="« Un dragon ? » "+adjPref("darian")+" éclate de rire. Personne ne vous croit, ce qui vous arrange peut-être."; } }
    else if(k==="silence"){ G.relation=Math.max(0,G.relation-1); t="Vous ne dites rien. Orsan hoche la tête lentement. « Comme tu voudras. » La confiance se refroidit."; ap.push("Confiance d'Orsan −1."); }
    else if(k==="defensive"){ G.relation=Math.max(0,G.relation-1); C.braque=true; t="« De quel droit me fait-on suivre ? » Le ton monte. Orsan lève la main : « Personne ne te fait suivre. On parle, c'est tout. »"; ap.push("Confiance d'Orsan −1. Mais vous avez repris la main : les adjoints seront plus prudents."); }
    else { const vrai=R.vrai(), doute=!vrai&&Math.random()<(k==="balade"?.6:.4);
      if(!vrai){ C.mensonges=(C.mensonges||0)+1; if(!doute&&(k==="herbes"||k==="entrainement")) C.verif={k,jour:S.jour+2+Math.floor(Math.random()*2)}; }
      if(doute){ G.relation=Math.max(0,G.relation-1); t=adjPref("maelys")+" fronce les sourcils. « Curieux. On ne vous a jamais vu revenir avec rien de tel. » Votre version sonne creux."; ap.push("Mensonge éventé : confiance d'Orsan −1."); }
      else t=k==="balade"?"Orsan vous regarde, sceptique, mais n'insiste pas.":"Orsan acquiesce. L'explication tient."+(vrai?"":" Pour l'instant."); }
    C.etape=2; C.t1=t; C.ap1=ap; return; }
  // Deuxième temps : les adjoints prennent la parole.
  C.r2=k; let t; const espAdj=E.actif&&ADJ.includes(E.qui)?E.qui:null, autre=ADJ.find(x=>x!==espAdj);
  if(k==="enquete"||k==="bluff"){
    const preuve=S.infos.some(i=>i.sujet==="fuite"&&i.vrai), bluff=k==="bluff";
    t=bluff?"« En vérité, je cherche qui renseigne Varek. Et je crois l'avoir presque trouvé. »":"« Je cherche qui renseigne Varek. C'est pour ça que je sors la nuit. »";
    t+=" Orsan se penche en avant.";
    if(espAdj){ const n=SUSPECTS[espAdj].Nom, react=bluff||Math.random()<.5?tic():null;
      t+=" "+n+" "+(react||"ne bronche pas.")+" "+SUSPECTS[autre].Nom+" vous écoute avec intérêt.";
      addInfo({id:"cv-tic",sujet:"fuite",texte:"Pendant la convocation, quand vous avez parlé de l'informateur, "+(react?n+" "+react:"aucun adjoint n'a réagi."),source:"Votre observation, à la convocation",vrai:true,ev:react?{src:"convoc",set:[espAdj]}:null}); }
    else { t+=adjEnPoste().length>=2?" Ni Maëlys ni Darian ne bronchent. Ils semblent même soulagés qu'on s'en occupe.":adjEnPoste().length?" "+adjPref("darian")+" ne bronche pas.":" Personne ne bronche.";
      addInfo({id:"cv-tic",sujet:"fuite",texte:"Pendant la convocation, "+(adjEnPoste().length>=2?"ni Maëlys ni Darian n'ont":adjEnPoste().length?adjPref("darian")+" n'a":"personne n'a")+" réagi quand vous avez parlé de l'informateur"+(bluff?", même quand vous avez prétendu tenir le coupable.":"."),source:"Votre observation, à la convocation",vrai:true,ev:bluff?{src:"convoc",set:Object.keys(SUSPECTS).filter(x=>!ADJ.includes(x))}:null}); }
    if(bluff&&!preuve){ C.mensonges=(C.mensonges||0)+1; E.alerte=E.actif?true:E.alerte; ap.push("C'était du bluff. S'il y a un informateur, il sait maintenant qu'on le cherche."); }
    else { G.relation++; ap.push("Orsan : « Tiens-moi au courant, et à moi seul. » Confiance +1."); } }
  else if(k==="nier"){ t="« Je n'ai rien à ajouter. » "+(adjEnPoste().length>=2?"Darian insiste, Maëlys aussi.":adjPref("darian")+" insiste.")+" Vous tenez bon."+(C.braque?" Après votre éclat, ils n'osent pas pousser plus loin.":""); if(!C.braque){ G.relation=Math.max(0,G.relation-1); ap.push("Confiance d'Orsan −1."); } }
  else { t="Vous répétez votre version, mot pour mot. Les adjoints échangent un regard, puis laissent tomber."; }
  S.nuit.soupcon=0; C.fini=true;
  aller({t:"issue",titre:"Fin de la convocation",cls:"mid",xp:null,texte:C.t1+" Puis les adjoints prennent la parole. "+t,appris:(C.ap1||[]).concat(ap,["Ce que vous avez dit dans cette pièce sera répété, vrai ou faux."])}); }

// v0.8.7.4 · Un mensonge non éventé peut être vérifié quelques jours plus tard.
// Hilda, libérée par vous, peut vous couvrir (sûrement si c'était de nuit) et vous prévient la veille.
// Avoir du matériel sur soi au moment de l'accusation lève tout soupçon.
function hildaCouvre(){ const s=(S.sauves||{}).guerisseuse; if(!s||ferme("guerisseuse")) return false; return s==="nuit"?true:(S.convoc.couvreTire??(S.convoc.couvreTire=Math.random()<.5)); }
function materiel(k){ return k==="herbes"?Object.values(S.plantes).some(n=>n>0)||Object.values(S.remedes||{}).some(n=>n>0):S.stats.nuits>0; }
function verifMatin(){ const C=S.convoc; if(!C||!C.verif||C.verif.fait) return; const V=C.verif;
  if(V.k==="herbes"&&hildaCouvre()&&S.jour===V.jour-1&&!V.prevenu){ V.prevenu=true; dire("Hilda vous retient par la manche : « Les adjoints d'Orsan posent des questions sur toi. Je leur dirai ce qu'il faut. »","good",["hilda","confiance"]); }
  if(S.jour<V.jour||orsanAbsent()) return; V.fait=true; S.evt.push({t:"verif"}); }
function rVerif(){ const V=S.convoc.verif, couvre=V.k==="herbes"&&hildaCouvre();
  return `<div class="card bad"><div class="withp">${portrait(V.k==="herbes"?verificateur():"sergent","mefiance")}<div><div class="eyebrow">Guilde · ${adjPref("darian","Hadric")} vous attend</div><h2>« Ta version ne tient pas »</h2></div></div>
  <p>${V.k==="herbes"?(couvre?adjPref("darian","Hadric")+" est allé voir Hilda. Elle a juré que vous lui apportiez des plantes toutes les semaines, et l'a renvoyé avec un pot de baume.":adjPref("darian","Hadric")+" est allé voir Hilda. Elle n'a jamais reçu la moindre plante de vous."):"Hadric jure ne vous avoir jamais vu à la cour d'armes la nuit."} ${couvre?"":"« Tu as menti devant Orsan. Pourquoi ? »"}</p>
  <div class="acts">${couvre?actBtn("vf-ok","Hocher la tête","Hilda vous a couvert.",""):actBtn("vf-montrer","Montrer ce que vous portez",materiel(V.k)?"Vous avez de quoi prouver vos dires.":"Vous n'avez rien sur vous.","",materiel(V.k)?false:"Rien à montrer.")+actBtn("vf-avouer","Reconnaître le mensonge","Orsan l'apprendra.","")}</div></div>`; }
function verifChoix(a){ const G=S.garnison, C=S.convoc;
  if(a==="ok"){ S.hildaDette=true; return aller({t:"issue",titre:"Hilda vous couvre",por:["hilda","confiance"],cls:"gold",xp:null,texte:adjPref("darian","Hadric")+" repart bredouille. Hilda n'a rien oublié de la nuit où vous l'avez sortie de là.",appris:["Hilda a menti pour vous. Le soupçon est levé."]}); }
  if(a==="montrer"){ S.nuit.soupcon=0; C.mensonges=0; G.relation++; return aller({t:"issue",titre:"Soupçons levés",por:[verificateur(),"confiance"],cls:"ok",xp:null,texte:"Vous videz votre besace sur la table. "+adjPref("darian","Hadric")+" reste muet, puis s'excuse du bout des lèvres. Orsan, informé, classe l'affaire.",appris:["Tout soupçon vous concernant est levé. Confiance d'Orsan +1."]}); }
  G.relation=Math.max(0,G.relation-2); return aller({t:"issue",titre:"Mensonge reconnu",por:[verificateur(),"mefiance"],cls:"bad",xp:null,texte:"Vous ne niez pas. "+adjPref("darian","Hadric")+" hoche la tête, sans triomphe. Le soir même, Orsan le sait.",appris:["Confiance d'Orsan −2. On vérifiera désormais ce que vous dites."]}); }
function rConvoc(){ const C=S.convoc;
  if(C.etape===1) return `<div class="card"><div class="withp">${portrait("orsan","autorite")}<div><div class="eyebrow">Guilde · bureau d'Orsan · convocation</div><h2>« Où vas-tu, la nuit ? »</h2></div></div>
  <p>Orsan est assis. ${adjEnPoste().length>=2?"Maëlys et Darian se tiennent de part et d'autre.":adjEnPoste().length?adjPref("darian")+" se tient à côté de lui.":"Il est seul."} « On parle de tes sorties. Je préfère l'entendre de toi. »</p>
  <div class="acts">${Object.keys(CV_REP).map(k=>actBtn("cv-"+k,CV_REP[k].l,CV_REP[k].d,"")).join("")}</div></div>`;
  return `<div class="card"><div class="withp">${portrait(verificateur(),"mefiance")}<div><div class="eyebrow">Guilde · bureau d'Orsan · deuxième temps</div><h2>Les adjoints insistent</h2></div></div>
  <p>${esc(C.t1)}</p><p>${adjEnPoste().length>=2?"Darian croise les bras : « Il y a autre chose. » Maëlys attend votre réponse.":adjPref("darian")+" croise les bras : « Il y a autre chose. »"}</p>
  <p class="small muted">Vous pouvez dire la vérité, bluffer, ou tenir votre position. Observez leurs réactions : elles pourraient vous en apprendre plus que vos mots.</p>
  <div class="acts">${actBtn("cv-enquete","Dire que vous enquêtez sur l'informateur de Varek","Orsan aimera l'entendre. Quelqu'un dans la pièce, peut-être moins.","")}${actBtn("cv-bluff","Bluffer : « J'ai presque trouvé le coupable »","Vrai ou faux, observez qui réagit. Sans élément, l'informateur sera sur ses gardes.","risqué")}${actBtn("cv-maintenir","Maintenir votre version","","")}${actBtn("cv-nier","Ne rien ajouter, rester sur la défensive","","")}</div></div>`; }


// ===== v0.8.7.5 · Tendre l'oreille : auberge, forge, herboristerie =====
// Chaque lieu donne sa propre version. Le vrai revient plus souvent que le faux : c'est en croisant qu'on y voit clair.
const ECOUTE={odile:{lieu:"la boutique d'Odile",qui:["Une cliente qui marchande","Deux colporteurs","Un garde qui achète du tabac"]},aubergiste:{lieu:"l'auberge du Gué",qui:["Deux voyageurs, à la table du fond","Un milicien éméché","Des bergers, au comptoir"]},
  forgeron:{lieu:"la forge d'Ivan",qui:["Un académicien qui attend sa lame","Deux apprentis, près du soufflet","Un charretier venu ferrer ses bêtes"]},
  guerisseuse:{lieu:"l'herboristerie d'Hilda",qui:["Une patiente, derrière le rideau","Une mère venue chercher un sirop","Un blessé de la Guilde"]}};
function sujetsEcoute(){ const L=[], E=S.espion, R=raidGuilde(), sus=Object.keys(SUSPECTS);
  if(E.actif){ const vrai=Math.random()<.55, k=vrai?E.qui:pick(sus.filter(x=>x!==E.qui)); L.push({t:"fuite",sujet:"fuite",vrai,txt:"« "+Maj(SUSPECTS[k].nom)+" pose beaucoup de questions sur les départs d'Orsan, ces temps-ci. »"}); }
  { const vrai=Math.random()<.65, d=vrai===doctrinal(); L.push({t:"varek",sujet:"varek",vrai,txt:d?"« Varek ne touche pas aux fermes. Il en veut à l'Académie, pas à nous. »":"« Varek prend ce qu'il veut, et il aime qu'on le craigne. »"}); }
  { const vrai=Math.random()<.6, m=vrai?orsanMent():!orsanMent(); L.push({t:"orsan",sujet:"guilde",vrai,txt:m?"« Orsan et Varek ? Il paraît qu'Orsan a signé quelque chose, à l'époque. »":"« Orsan n'a jamais trahi personne. Il s'est tu, voilà tout. »"}); }
  if(!S.varek.vaincu&&!R.fait&&S.jour>=R.annonce-2) L.push({t:"raid",sujet:"guilde",vrai:true,txt:"« La Guilde prépare quelque chose contre le fort, vers le jour "+R.jour+". »"});
  if(!S.dragon.mort) L.push({t:"dragon",sujet:"varek",vrai:true,txt:"« La bête de la Crête dort la nuit. Mais certains jours, elle rentre blessée de la chasse. »"});
  L.push({t:"foret",sujet:"varek",vrai:true,txt:"« Même les loups évitent les pierres dressées, la nuit. Quelque chose y marche. »"});
  if(E.actif) L.push({t:"moulin",sujet:"fuite",vrai:true,txt:"« Une lanterne brille au vieux moulin, certaines nuits. Il n'y a plus de meunier depuis des années. »"});
  { const k=pick(sus.filter(x=>S.garnison[x]!=="parti")); if(k) L.push({t:"secret-"+k,sujet:"fuite",vrai:true,piste:k,txt:SECRETS[k]}); }
  return L; }
function ecouter(k){ const E=S.ecoute=S.ecoute||{}; if(E[k]===S.jour) return; E[k]=S.jour;
  const L=sujetsEcoute().filter(x=>!S.infos.some(i=>i.id==="ec-"+k+"-"+x.t)); const L2=ECOUTE[k];
  if(!L.length){ return aller({t:"issue",titre:"Rien de neuf",cls:"mid",xp:null,texte:"Vous tendez l'oreille à "+L2.lieu+". On ressasse ce que vous savez déjà.",appris:[]}); }
  const x=pick(L), qui=pick(L2.qui);
  addInfo({id:"ec-"+k+"-"+x.t,sujet:x.sujet,texte:x.txt,source:qui+", à "+L2.lieu+" (conversation surprise)",vrai:x.vrai,village:true,piste:x.piste||null});
  aller({t:"issue",titre:"Une conversation surprise",cls:"mid",xp:null,texte:qui+" parle sans savoir que vous écoutez. "+x.txt,appris:["Ajouté à vos archives. Une seule conversation ne prouve rien : comparez avec ce qu'on dit ailleurs."]}); }
function btnEcouter(k){ const E=S.ecoute||{}; return actBtn("ecouter-"+k,"Tendre l'oreille","Ce qui se dit à "+ECOUTE[k].lieu+" aujourd'hui.","sans temps",ferme(k)?"Fermé.":k==="aubergiste"&&statut("aubergiste")?"On se tait quand vous entrez, depuis l'arrestation de Mathurin.":E[k]===S.jour?"Déjà fait aujourd'hui : revenez demain.":false); }

// ===== v0.8.9 · Or, boutique d'Odile, armes et coups désespérés =====
const affinite2=w=>Math.min(.15,.01*((S.affin||{})[w]||0));
const E=()=>S.equip=S.equip||{bouclier:false,dague2:false};
const FL=()=>S.fleches=S.fleches||{feu:0,glace:0,foudre:0};
const remise=()=>Math.min(.3,(S.renom||0)*.004);
const prix=b=>Math.round(b*(1-remise()));
const BOUTIQUE={bouclier:{nom:"Bouclier",base:120,desc:"Pour l'épée : meilleure garde, et parfois une contre-attaque chargée (12 %)."},
  dague2:{nom:"Seconde dague",base:120,desc:"Ambidextre : en vous couvrant à la dague, vous parez et préparez un contre (+25 % de dégâts), au prix de 10 % de garde."},
  feu:{nom:"Flèches de feu ×3",base:30,desc:"Dégâts accrus. Peut brûler (dégâts sur 3 tours)."},
  glace:{nom:"Flèches de glace ×3",base:30,desc:"Dégâts accrus. Peut geler l'adversaire un tour."},
  foudre:{nom:"Flèches de foudre ×3",base:30,desc:"Dégâts accrus. Peut engourdir : ses coups faiblissent deux tours."}};
const VENTE={bois:12,crocs:12,carapace:12,ronce:6,mousse:6,lichen:8,simple:5};
function gagnerOr(n,quoi){ if(!n) return; S.or=(S.or||0)+n; dire("+"+n+" pièces d'or"+(quoi?" ("+quoi+")":"")+".","good"); }
function orCombat(c){ if(c.kind==="guilde") return Math.round(3*c.niv*(K.v02?1:RANGS[c.rang].mult)); if(["secteur","traque","garde","assaut"].includes(c.kind)) return Math.round(1.5*c.niv); return 0; }
function rBoutique(){ const or=S.or||0, r=remise();
  const ach=Object.keys(BOUTIQUE).map(k=>{ const B=BOUTIQUE[k], p=prix(B.base), deja=(k==="bouclier"||k==="dague2")&&E()[k];
    return actBtn("bt-achat-"+k,B.nom+" · "+p+" or",B.desc,["feu","glace","foudre"].includes(k)?"en stock : "+FL()[k]:"",deja?"Déjà acheté.":or<p?"Pas assez d'or.":false); }).join("");
  const ven=Object.keys(VENTE).filter(k=>(S.mat[k]||S.plantes[k]||0)>0).map(k=>actBtn("bt-vente-"+k,"Vendre : "+(MATS[k]||PLANTES[k]),"+"+VENTE[k]+" or l'unité.","×"+(S.mat[k]||S.plantes[k]))).join("");
  return `<div class="card"><div class="eyebrow">Village de Valdren · la boutique d'Odile</div><h2>Odile</h2>
  <p>« Tout se vend, tout s'achète. Et tout se raconte, à qui sait écouter. »</p>
  <p class="small muted">Vous avez <b>${or}</b> pièces d'or.${r>0?" Votre renom vous vaut "+Math.round(r*100)+" % de remise.":""}</p>
  <div class="acts">${ach}</div>${ven?`<h3 class="sujet">Vendre</h3><div class="acts">${ven}</div>`:""}<div class="acts">${btnEcouter("odile")}${actBtn("retour","Revenir au village","","sans temps")}</div></div>`; }
function boutique(a){ const [op,k]=a.split("-");
  if(op==="achat"){ const p=prix(BOUTIQUE[k].base); if((S.or||0)<p) return; S.or-=p; if(k==="bouclier"||k==="dague2") E()[k]=true; else FL()[k]+=3; }
  else if(op==="vente"){ if(S.mat[k]>0) S.mat[k]--; else if(S.plantes[k]>0) S.plantes[k]--; else return; S.or=(S.or||0)+VENTE[k]; }
  aller({t:"boutique"}); }
function chargesTour(c){ if(S.pv<=0) return; const sous=S.pv<pvMax()*SPECIAL.seuil;
  if(sous&&!c.sousSeuil){ c.sousSeuil=true; c.chg=Math.min(SPECIAL.charges,(c.chg||0)+1); c.cpt=0; c.lignes.push(["tell","Quelque chose se libère en vous. Un coup désespéré est possible."]); }
  else if(sous){ c.cpt=(c.cpt||0)+1; if(c.cpt>=SPECIAL.recharge){ c.cpt=0; if((c.chg||0)<SPECIAL.charges){ c.chg=(c.chg||0)+1; c.lignes.push(["tell","Une nouvelle charge monte : "+c.chg+" / "+SPECIAL.charges+"."]); } } } }
function coupDesespere(c){ c.chg--; c.special=true;
  const coups=([a,b])=>a+Math.floor(Math.random()*(b-a+1));
  if(S.arme==="epee"){ frapper(SPECIAL.epee.mult); c.engourdi=SPECIAL.epee.engourdi; c.gardeBrisee=true; c.lignes.push(["good","Coup fatal : sa garde vole en éclats, ses bras s'engourdissent."]); }
  else if(S.arme==="dague"){ const n=coups(SPECIAL.dague.coups); c.lignes.push(["good","Rafale écarlate : "+n+" coups."]); for(let i=0;i<n&&c.pv>0;i++) frapper(SPECIAL.dague.mult); }
  else { const n=coups(SPECIAL.arc.coups); c.lignes.push(["good","Pluie de flèches : "+n+" traits."]); for(let i=0;i<n&&c.pv>0;i++) frapper(SPECIAL.arc.mult); } }
const IMMUN=c=>c.kind==="dragon"?{feu:"immun"}:c.kind==="morghal"?{feu:"sensible"}:{};
function tirElem(c,el){ FL()[el]--; const im=IMMUN(c)[el]; frapper(im==="immun"?1:im==="sensible"?1.6:1.3);
  if(im==="immun"){ c.lignes.push(["them","Le feu glisse sur ses écailles : il y est insensible."]); return; }
  if(Math.random()<(im==="sensible"?.6:.3)){ if(el==="feu"){ c.brule=3; c.brulePct=im==="sensible"?.06:.04; c.lignes.push(["good","Il prend feu."]); } else if(el==="glace"){ c.gel=1; c.lignes.push(["good","Le givre le fige."]); } else { c.engourdi=2; c.lignes.push(["good","La foudre l'engourdit."]); } } }
function effetsDebut(c){ if(c.brule>0&&c.pv>0){ const d=Math.max(1,Math.round(c.pvMax*c.brulePct)); c.pv=Math.max(0,c.pv-d); c.inflige+=d; c.brule--; c.lignes.push(["good","Il brûle : "+d+" dégâts."]); }
  if(c.gel>0){ c.gel--; c.lignes.push(["good","Gelé, il ne peut pas frapper."]); return true; } return false; }
const multEngourdi=c=>c.engourdi>0?(c.engourdi--,.7):1;
// v0.8.7.1 · Si vous étiez inconscient ou loin pendant le raid (Morghal, par exemple), il a eu lieu sans vous.
const raidPasse=e=>(e.t==="raidA"||e.t==="raidB")&&e.j!=null&&(S.jour>e.j||(S.jour===e.j&&S.moment>e.m));
function raidManque(e){
  if(e.t==="raidA"){ finir("orsanEnleve"); return {t:"issue",titre:"Orsan a été enlevé",cls:"bad",texte:"Pendant votre absence, Varek est entré au Gué au moment où la colonne atteignait son fort. Personne n'a pu l'arrêter : il a emmené Orsan.",xp:null,appris:["Vous n'étiez pas là quand il le fallait. Valdren s'en souviendra."]}; }
  S.rival.op=clamp(S.rival.op-2,-3,3);
  return {t:"issue",titre:"La Guilde est rentrée décimée",cls:"bad",texte:"Pendant votre absence, une seconde milice a pris la colonne à revers. "+rivalNom()+" s'en est sorti"+(rivalElle()?"e":"")+" seul"+(rivalElle()?"e":"")+", de justesse. Varek s'est renforcé pour le dernier matin.",xp:null,appris:["Opinion −2."]}; }
function prisonSansVous(){ const V=S.varek; V.vaincu=true; V.captifs.forEach(libJ); V.captifs=[]; S.post={type:"prison",fin:S.jour+5,debut:S.jour}; }
const rivalNom=()=>RIVAL[S.origine].nom, rivalElle=()=>!acad();
function rRaidA(){ return `<div class="card bad"><div class="eyebrow">Le Gué · pendant le raid</div><h2>Des ombres entrent dans la Guilde</h2>
  <p>${S.camp.eloigne?"En rentrant de la forêt, vous":"Resté au village, vous"} voyez une vingtaine d'hommes franchir la palissade par les marais, au moment même où la colonne atteint le fort. Varek est avec eux. Orsan est seul.</p>
  <p class="small muted">Varek savait : quelqu'un lui a donné l'heure du raid. Vous pouvez encore l'empêcher d'emmener Orsan.</p>
  <div class="acts">${actBtn("raidA-go","Surprendre Varek","Ses sbires, puis lui. Vos alliés hors des rangs vous suivent.","combat")}${actBtn("raidA-laisser","Ne pas intervenir","Varek emmènera Orsan.","")}</div></div>`; }
function rRaidB(){ const n=rivalNom(); return `<div class="card bad"><div class="eyebrow">Route du fort · pendant le raid</div><h2>La colonne est prise à revers</h2>
  <p>Une seconde milice attendait la Guilde. Les académiciens refluent en désordre. ${n} ${acad()?"avait suivi la colonne de loin, et se retrouve":"est restée en arrière-garde, et se retrouve"} encerclé${rivalElle()?"e":""} par le lieutenant de Varek.</p>
  <p class="small muted">Vous n'étiez pas dans la colonne. Vous pouvez encore ${rivalElle()?"la":"le"} sortir de là, mais ${rivalElle()?"elle":"il"} saura que vous n'étiez pas là quand il le fallait.</p>
  <div class="acts">${actBtn("raidB-go","Courir "+(rivalElle()?"la":"le")+" sauver","Un combat contre le lieutenant de Varek.","combat")}${actBtn("raidB-laisser","Rester à l'écart","","")}</div></div>`; }
function secoursRival(){ const c=ennemi("secours",nomLieut(),varekNiv(),"codifie"); c.pv=c.pvMax=Math.round(c.pvMax*1.2); c.lourd=2; c.allies=allies(false,true); c.lignes=[["",nomLieut()+" lève son arme sur "+rivalNom()+". Niveau "+c.niv+"."]]; c.allies.forEach(a=>c.lignes.push(["ally",a.nom+" est à vos côtés."])); engagerC(c); }
function finSecours(issue){ const R=S.rival, n=rivalNom(), xp=issue==="victoire"?11*S.scene.c.niv:0, g=gagnerXP(xp); avancer(1);
  if(issue==="victoire"){ R.op=clamp(R.op-1,-3,3); R.rattrape=Math.min(S.jour+2,raidGuilde().jour+2);
    return aller({t:"issue",titre:n+" est sauvé"+(rivalElle()?"e":""),cls:"mid",texte:"Le lieutenant recule. "+n+" se relève sans vous remercier. « Où étais-tu, quand la colonne est partie ? » Le temps arrangera peut-être les choses : vous l'avez sauvé"+(rivalElle()?"e":"")+".",xp:{combat:xp,risque:0,decouverte:0,maitrise:0,g},appris:["Opinion −1 pour l'instant. Dans deux jours, elle remontera : on n'oublie pas qui vous a sauvé.","La Guilde a perdu beaucoup de forces. Varek s'est renforcé pour le dernier matin."]}); }
  R.op=clamp(R.op-2,-3,3); S.pv=Math.max(1,Math.round(pvMax()*.3));
  return aller({t:"issue",titre:"Vous arrivez trop tard",cls:"bad",texte:n+" est blessé"+(rivalElle()?"e":"")+" et ramené"+(rivalElle()?"e":"")+" par les survivants. "+(rivalElle()?"Elle":"Il")+" ne vous adresse pas un regard.",xp:null,appris:["Opinion −2."]}); }
function abandonRival(){ S.rival.op=clamp(S.rival.op-2,-3,3); aller({t:"issue",titre:"La Guilde rentre décimée",cls:"bad",texte:rivalNom()+" s'en est sorti"+(rivalElle()?"e":"")+" seul"+(rivalElle()?"e":"")+", de justesse. Varek s'est renforcé pour le dernier matin.",appris:["Opinion −2."]}); }
function bandeauxArc(){ const R=raidGuilde(), i=S.infos.find(x=>x.id==="raidguilde"); let h="";
  if(!S.varek.vaincu&&!R.fait&&i&&i.retenue&&(S.jour===R.jour-1||S.jour===R.jour)) h+=`<div class="warn" style="border-color:var(--gold,#e0b95a)"><b>Raid de la Guilde : ${S.jour===R.jour?"aujourd'hui, à l'aube":"demain à l'aube"}.</b> ${S.jour===R.jour?"Allez au fort pour y participer, ou restez au Gué.":"Dormez au village si vous voulez partir avec la colonne."}</div>`;
  if(S.post) h+=`<div class="warn" style="border-color:var(--steel,#7aa2c8)"><b>${{prison:"Varek est dans les cellules de la Guilde.",libre:"Varek est libre, et vous seul savez pourquoi.",mort:"Varek est mort.",fuite:"Varek s'est enfui.",orsanSauve:"Varek s'est enfui. Orsan est vivant."}[S.post.libere?"libre":S.post.type]}</b> ${S.post.type==="prison"&&!S.post.libere&&!S.post.tueNuit?"Transfert à l'Académie au jour "+S.post.fin+".":"L'histoire se refermera au jour "+S.post.fin+"."}</div>`;
  return h; }
function carteArc(){ let h=carteFort(); const P=S.post, nuit=S.moment===1;
  if(P&&P.type==="prison"&&!P.libere&&!P.tueNuit) h+=`<div class="lieu fort"><div><div class="eyebrow">${nuit?"La nuit, la garde somnole":"Sous bonne garde"}</div><h3>Cellules de la Guilde</h3></div><div class="acts">${actBtn("cellules","Descendre aux cellules",nuit?"Personne ne vous verra. Ce que vous ferez là-bas ne regarde que vous.":"Seulement la nuit, sans témoin.","sans témoin",nuit?false:"Seulement la nuit.")}</div></div>`;
  if(S.jv){ const R=S.rival, O=S.orsan2||{}; h+=`<div class="lieu"><div><div class="eyebrow">Ce que vous avez rapporté du fort</div><h3>Le journal de Varek</h3></div><p class="small muted">${S.jv.arrachee?"Plusieurs pages ont été arrachées, juste après le récit de sa radiation.":"Il raconte sa radiation, et ce qu'Orsan y a fait."} Vous ne pouvez vous en ouvrir qu'à une personne : ${rivalNom()}.</p>
    <div class="acts">${actBtn("confier-journal","Montrer le journal à "+rivalNom(),"Ce qu'"+(rivalElle()?"elle":"il")+" en pense, et ce qu'"+(rivalElle()?"elle":"il")+" sait.","sans temps",O.confie?"Déjà fait.":R.op<=-2?(rivalElle()?"Elle":"Il")+" refuse de vous parler.":false)}</div></div>`; }
  return h; }

// ===== v0.8.8.2 · Le fort de Varek après la bataille =====
// Gardé par la Guilde : accès de jour pour les rangs A et plus, de nuit en se faufilant pour les autres.
// Varek, visité la nuit dans sa cellule, peut révéler la pièce secrète.
const F=()=>S.fort=S.fort||{fouille:false,secret:false,secretFouille:false};
const accesFort=()=>acad()&&S.rang>=2;
function carteFort(){ if(!S.varek.vaincu) return ""; const f=F(), nuit=S.moment===1, ok=accesFort();
  if(f.fouille&&(!(f.secret||f.indice)||f.secretFouille)) return `<div class="lieu fort"><div><div class="eyebrow">Vestige</div><h3>Le fort de Varek</h3></div><p class="small muted">Des agents de la Guilde montent la garde sur des salles vides.</p></div>`;
  const off=ok?false:nuit?false:"Réservé aux rangs A et plus. De nuit, on peut tenter de se faufiler.";
  const desc=ok?"La garde vous salue : un rang A et plus entre où il veut.":"Les gardes de la Guilde ne vous laisseront pas passer. De nuit, vous pouvez tenter votre chance (risque 30 %).";
  return `<div class="lieu fort"><div><div class="eyebrow">Gardé par des agents de la Guilde</div><h3>Le fort de Varek</h3></div><div class="acts">${!f.fouille?actBtn("fort-fouiller","Fouiller le fort",desc,ok?"":"risqué",off):""}${(f.secret||(f.indice&&f.fouille))&&!f.secretFouille?actBtn("fort-secret","Chercher la pièce secrète",f.secret&&!f.indice?"Derrière le râtelier d'armes, a dit Varek.":"Ce qu'un captif a entendu : près de l'armurerie.",ok?"":"risqué",off):""}</div></div>`; }
function entrerFort(){ if(accesFort()) return true; if(Math.random()<.3){ S.renom=clamp(S.renom-5,0,100); avancer(1);
  aller({t:"issue",titre:"Repéré par la garde",cls:"bad",xp:null,texte:"Un agent de la Guilde vous surprend dans la cour. On vous raccompagne au village, sans ménagement.",appris:["Renom −5. Vous pourrez retenter une autre nuit."]}); return false; } return true; }
function fouillerFort(){ if(!entrerFort()) return; const f=F(); f.fouille=true; const vu=f.indice&&!f.secret; if(f.indice) f.secret=true; const avait=!!S.jv; obtenirTresors(); avancer(1);
  if(acad()) S.mat.bons+=3; else { S.mat.bois++; S.mat.crocs++; S.mat.carapace++; } S.herbes+=2;
  perso("J'ai fouillé le fort de Varek. Des salles nues, des râteliers vides. Pourtant, les murs sont plus épais que les pièces ne le laissent croire.");
  aller({t:"issue",titre:"Le fort de Varek",cls:"ok",xp:null,texte:"Vous fouillez salle après salle. Les hommes de Varek ont emporté l'essentiel, mais pas tout."+(avait?"":" Dans la tour, vous trouvez sa lame et son journal."),appris:[...(avait?[]:["Lame de Varek (attaque +5) et journal de bord."]),acad()?"Trois bons de forge.":"Du bois de fer, des crocs, de la carapace.","Deux herbes.",vu?"Grâce à ce qu'un captif a entendu, vous regardez autrement : des traces de pas s'arrêtent devant le râtelier d'armes. La pièce secrète est là.":"Les murs semblent plus épais que les pièces. Varek seul sait pourquoi."]}); }
function fouillerSecret(){ if(!entrerFort()) return; const f=F(); f.secretFouille=true; obtenirTresors(); avancer(1);
  S.obj.cuirasse=Math.max(S.obj.cuirasse,2); S.herbes+=3; const om=orsanMent(), pages=S.jv&&S.jv.arrachee;
  addInfo({id:"jv-copie",sujet:"varek",texte:"Copie cachée du journal de Varek : "+(om?"« Orsan a signé le rapport qui m'a radié. Il savait tout, et il a choisi l'uniforme. »":"« Orsan s'est tu. Mais il n'a jamais menti sur ce qu'il a vu. »"),sk:"varek",source:"Pièce secrète du fort de Varek",vrai:true});
  perso("Derrière le râtelier, la pièce secrète. Une armure, des remèdes, et une copie de son journal"+(pages?", avec les pages qu'on avait arrachées.":"."));
  aller({t:"issue",titre:"La pièce secrète",cls:"gold",xp:null,texte:"Derrière le râtelier d'armes, une pierre bascule. La pièce est minuscule : une armure de commandant, des remèdes, et une copie de son journal, recopiée de sa main."+(pages?" Les pages arrachées y sont toutes.":""),appris:["Armure de commandant : vos dégâts subis baissent de 20 %.","Trois herbes.","Copie du journal : ajoutée à vos archives, avec Varek comme source."]}); }
function parlerVarekCellule(){ const V=S.varek, f=F(); V.parle=(V.parle||0)+1; avancer(1);
  if(V.respect>=1||V.parle>=2){ f.secret=true; perso("Varek m'a parlé d'une pièce secrète dans son fort, derrière le râtelier d'armes.");
    return aller({t:"issue",titre:"« Derrière le râtelier »",cls:"night",xp:null,texte:"Il vous regarde longuement. « Vous revenez. Les autres ne reviennent jamais. » Puis, à voix basse : « Dans mon fort, derrière le râtelier d'armes. Ce que l'Académie n'aura jamais. Prenez-le avant eux. »",appris:["La pièce secrète du fort vous est ouverte."]}); }
  return aller({t:"issue",titre:"Varek se tait",por:["varek","mefiance"],cls:"night",xp:null,texte:"« Pourquoi vous dirais-je quoi que ce soit ? » Il se tourne vers le mur. Mais il ne vous a pas demandé de partir.",appris:["Il faudra peut-être revenir."]}); }
// ===== v0.8.7 · le sort de Varek et les jours d'après =====
function conseilsVarek(){ const L=[], R=S.rival, n=rivalNom(), D=S.dragon;
  if(R.allie||R.op>=1) L.push(n+" : "+(doctrinal()?"« Hilda dit qu'il a puni un de ses hommes pour elle. Ce n'est pas un boucher. »":"« Il a laissé mourir un prisonnier sans soins. Ne le laisse pas repartir. »"));
  if(S.garnison.maelys!=="parti") L.push("Maëlys : "+(S.espion.demasque&&S.espion.qui==="maelys"?"":"« Orsan voudra qu'il soit jugé par l'Académie. Il y tient beaucoup. »"));
  if(S.loup.allie) L.push(doctrinal()?"Le loup cendré renifle Varek, puis se couche à ses pieds.":"Le loup cendré montre les crocs : il sent le sang sur lui.");
  if(S.betes.some(b=>b.type==="Ours")) L.push("L'ours se place entre vous et Varek, sans un grognement.");
  if(D.parole&&D.pacte) L.push("Azharel, dans vos pensées : "+(doctrinal()?"« Celui-là a été trahi par les siens. »":"« Celui-là a faim de règne. Il reviendra. »"));
  const l=L.filter(x=>!/: $/.test(x)); return l.length?`<div class="small" style="border-left:3px solid var(--line);padding-left:8px;margin:6px 0">${l.map(x=>`<p>${esc(x)}</p>`).join("")}<p class="muted">Ils disent ce qu'ils savent. Vous en savez peut-être davantage.</p></div>`:""; }
function rGrace(){ return `<div class="card bad"><div class="withp">${portrait("varek",doctrinal()?"trahison":"mefiance")}<div><div class="eyebrow">Le Gué · devant témoins</div><h2>Varek demande la vie sauve</h2></div></div>
  <p>${doctrinal()?"« Tuez-moi, et personne ne saura jamais ce qu'Orsan a tu. Laissez-moi vivre, et un jour vous comprendrez. »":"« Je connais chaque brigand de la vallée, chaque passage, chaque prix. Vivant, je vous suis utile. Mort, je ne suis qu'un cadavre de plus. »"}</p>
  <div class="acts">${actBtn("grace-oui","L'épargner","Vous choisirez autrement son sort.","")}${actBtn("grace-non","L'achever","","définitif")}</div></div>`; }
function commencerEpilogue(type){ const V=S.varek; V.vaincu=true; S.charge=false; S.bataille=null; V.captifs.forEach(libJ); V.captifs=[];
  S.post={type,fin:S.jour+(type==="prison"?5:2),debut:S.jour};
  const T={prison:["Varek aux cellules du Gué","On l'enferme sous la Guilde. Une escorte de l'Académie viendra le chercher dans cinq jours.","D'ici là, vous pouvez apprendre la vérité, et décider de ce que vous en ferez."],
    libre:["Une fuite bien camouflée","Vous desserrez ses liens à la nuit tombée et détournez les sentinelles. Au matin, on parlera d'une évasion.","Vos compagnons d'armes savent ce que vous avez fait."],
    mort:["Varek est mort","Votre lame ne tremble pas. Les témoins se taisent.","Ce qu'il savait est mort avec lui."],
    fuite:["Varek a fui","Il a franchi la brèche. Ses hommes, eux, sont dispersés.","Deux jours pour voir comment Valdren s'en remet, et confronter qui doit l'être."],
    orsanSauve:["Orsan est vivant","Varek a lâché Orsan pour vous faire face, puis s'est enfui par les marais.","Orsan vous doit la vie. Et quelqu'un a donné à Varek l'heure du raid."]}[type];
  return aller({t:"issue",titre:T[0],cls:type==="mort"?"bad":"gold",texte:T[1],appris:[T[2],"L'histoire se refermera au jour "+S.post.fin+"."]}); }
function epilogueMatin(){ const P=S.post, R=S.rival;
  if(R.rattrape&&S.jour>=R.rattrape){ R.rattrape=0; R.op=clamp(R.op+1,-3,3); dire(rivalNom()+" vient vous trouver : « Tu m'as sauvé"+(rivalElle()?"e":"")+", quand même. » Opinion +1.","good"); }
  if(!P) return;
  if(S.jour>=P.fin&&!S.fin) finir(P.type==="prison"?(P.tueNuit?"executeNuit":P.libere?"redevable":"transfere"):{libre:"libere",mort:"tue",fuite:"fuite",orsanSauve:"orsanSauve"}[P.type]); }
// ===== v0.9.6.3 · Les vaincus qui se rendent ; la prison de la Guilde ; Ysolde chez Varek =====
function rReddition(){ const c=S.scene.c, R=c.escorte.filter(e=>e.etat==="actif"), n=R.length, pl=n>1, rendus=c.rendus;
  const qui=pl?R.map(e=>minus(e.nom)).join(" et "):minus(R[0].nom);
  return `<div class="card"><div class="eyebrow">${c.nom} · le plus fort est à terre</div><h2>${rendus?(pl?"Ils jettent leurs armes":"Il jette son arme"):(pl?"Ils tournent les talons":"Il tourne les talons")}</h2>
  <p>${rendus?Maj(qui)+(pl?" lèvent les mains. Sans leur chef, ils ne se battront plus.":" lève les mains. Sans son chef, il ne se battra plus."):Maj(qui)+(pl?" lâchent prise et cherchent une issue.":" lâche prise et cherche une issue.")}</p>
  <div class="acts">${actBtn("red-capturer",rendus?(pl?"Les faire prisonniers":"Le faire prisonnier"):(pl?"Les rattraper":"Le rattraper"),(rendus?"":"Vous ne les aurez peut-être pas tous. ")+"Ils seront conduits aux cellules de la Guilde. Un prisonnier finit souvent par parler.","")}${actBtn("red-fuir",pl?"Les laisser partir":"Le laisser partir","On racontera que vous épargnez les vaincus.","renom +3")}${actBtn("red-achever",pl?"Les achever":"L'achever","Personne n'en racontera rien. Ceux qui sont à vos côtés l'auront vu.","")}</div></div>`; }
function redditionChoix(ch){ const c=S.scene.c, R=c.escorte.filter(e=>e.etat==="actif"), pl=R.length>1;
  if(ch==="capturer"){ const pris=c.rendus?R:R.filter(()=>Math.random()<.6); S.prisonniers=S.prisonniers||[];
    pris.forEach(e=>{ e.etat="capture"; S.prisonniers.push({id:"p"+(S.prisonniers.length+1),nom:Maj(e.base),jour:S.jour,int:false}); });
    R.filter(e=>e.etat==="actif").forEach(e=>e.etat="fui");
    if(pris.length) renomRoute(2,"des hommes de Varek ramenés vivants");
    noter(pris.length?(pris.length>1?pris.length+" prisonniers":"Un prisonnier")+" pour les cellules de la Guilde"+(pris.length<R.length?" ; un autre a filé dans la nuit":"")+"."+(acad()&&S.role?" Vous pourrez les interroger.":""):"Ils vous filent entre les doigts."); }
  else if(ch==="fuir"){ R.forEach(e=>e.etat="fui"); renomRoute(3,"vous avez épargné des vaincus"); noter(pl?"Vous les laissez partir. Ils raconteront ce qu'ils ont vu.":"Vous le laissez partir. Il racontera ce qu'il a vu."); }
  else { R.forEach(e=>{ e.etat="mort"; }); noter(pl?"Vous les achevez. Le silence retombe.":"Vous l'achevez. Le silence retombe."); }
  c.reddition="faite"; return finCombat("victoire"); }
const detenus=()=>Object.keys(SUSPECTS).filter(k=>statut(k)==="detenu");
const RUM_PRISON=[
  {id:"pr-releve",sujet:"fort",vrai:()=>true,t:()=>"« Le lieutenant fait sa ronde à l'aube. Avant ça, il n'y a que deux sentinelles dans la cour. »"},
  {id:"pr-armurier",sujet:"fort",vrai:()=>true,t:()=>"« L'armurier aux trois chariots ne parlait à personne. Il est reparti par où il était venu, vers les confins. »"},
  {id:"pr-secret",sujet:"fort",vrai:()=>true,t:()=>"« Près de l'armurerie, il y a une porte que seul le chef ouvre. »",eff:()=>{ F().indice=true; }},
  {id:"pr-paie",sujet:"varek",vrai:()=>true,t:()=>doctrinal()?"« Le chef paie peu, mais il paie. Et il renvoie ceux qui pillent. »":"« Le chef paie en butin. Pas de village, pas de solde. »"},
  {id:"pr-frere",sujet:"varek",vrai:()=>false,t:()=>"« Varek a un frère à l'Académie régionale. C'est lui qui le renseigne sur tout. »"},
  {id:"pr-moral",sujet:"varek",vrai:()=>true,t:()=>S.varek.milice>=3?"« Depuis que la forge tourne pour nous, la milice se croit invincible. »":"« La moitié des hommes partiraient s'ils osaient. »"},
  {id:"pr-orsan",sujet:"varek",vrai:()=>true,t:()=>orsanMent()?"« Le chef répète que votre Orsan a signé sa radiation. »":"« Le chef dit que votre Orsan était dans la salle, le jour de son jugement, et qu'il n'a rien dit. »"}];
const rumeursRestantes=()=>RUM_PRISON.filter(r=>!S.infos.some(i=>i.id===r.id));
function prisonEtat(){ return S.prison=S.prison||{det:{},ecoute:0}; }
function rPrison(){ const P=prisonEtat(), L=S.prisonniers||[], D=detenus(), vide=!L.length&&!D.length, rr=rumeursRestantes().length;
  let b=actBtn("pr-ecouter","Écouter les prisonniers","Ce qu'ils se disent d'une cellule à l'autre, quand ils croient que personne n'écoute. Une fois par jour.","sans temps",!L.length?"Aucun homme de Varek dans les cellules.":P.ecoute===S.jour?"Déjà fait aujourd'hui. Revenez demain.":!rr?"Ils n'ont plus rien de neuf à dire.":false);
  L.forEach(p=>{ b+=actBtn("pr-int-"+p.id,"Interroger : "+minus(p.nom)+" capturé le jour "+p.jour,"Un homme de Varek, seul face à vous.","sans temps",p.int?"Déjà interrogé.":!rr?"Il n'a plus rien à vous apprendre.":false); });
  D.forEach(k=>{ b+=actBtn("pr-det-"+k,"Interroger "+NOM_COURT[k],k==="darian"?"Il a servi sous les ordres de Varek.":"Gardé depuis son arrestation.","sans temps",P.det[k]?"Déjà fait.":false); });
  b+=actBtn("retour","Remonter","","sans temps");
  return `<div class="card"><div class="eyebrow">Sous la Guilde · les cellules</div><h2>Les prisonniers de la Guilde</h2>
  <p>${vide?"Les cellules sont vides. Le geôlier joue aux dés avec lui-même.":"Le geôlier vous salue et décroche sa lanterne. "+[L.length?L.length+" homme"+(L.length>1?"s":"")+" de Varek":"",D.length?D.map(k=>NOM_COURT[k]).join(", "):""].filter(Boolean).join(", et ")+"."}</p>
  <p class="small muted">Votre titre de lieutenant vous ouvre cette porte. Ce qu'on entend ici n'est pas toujours vrai : jugez-le dans vos archives.</p>
  <div class="acts">${b}</div></div>`; }
function rumeurPrison(src,prefFort){ let L=rumeursRestantes(); if(prefFort&&L.some(r=>r.sujet==="fort")) L=L.filter(r=>r.sujet==="fort"); const r=pick(L);
  addInfo({id:r.id,sujet:r.sujet,texte:r.t(),sk:"prisonnier",source:src,vrai:r.vrai()}); if(r.eff) r.eff(); return r; }
function ecouterPrisonniers(){ const P=prisonEtat(); P.ecoute=S.jour; const r=rumeurPrison("Les prisonniers de la Guilde, entre eux",false);
  return aller({t:"issue",titre:"Ce qu'on dit dans les cellules",cls:"ok",xp:null,texte:"Vous restez dans l'ombre de l'escalier. Une voix, d'une cellule à l'autre : "+r.t(),appris:["Information archivée. Un prisonnier peut se tromper, ou mentir pour se rendre intéressant."].concat(r.id==="pr-secret"?["Une porte que seul Varek ouvre, près de l'armurerie : la pièce secrète existe."]:[])}); }
function interrogerPrisonnier(id){ const p=(S.prisonniers||[]).find(x=>x.id===id); if(!p) return aller({t:"carte"}); p.int=true;
  if(doctrinal()&&Math.random()<.35) return aller({t:"issue",titre:"Il se tait",cls:"mid",xp:null,texte:"« Le chef ne m'a jamais menti. Je ne vais pas commencer à mentir pour vous. » Il se tourne vers le mur.",appris:["Les hommes de Varek le vengeur lui sont fidèles par conviction : ils parlent moins."]});
  const r=rumeurPrison("Un prisonnier, interrogé par vous",true);
  return aller({t:"issue",titre:"Il parle",cls:"ok",xp:null,texte:(doctrinal()?"Il hésite longtemps. ":"Il ne se fait pas prier. ")+r.t(),appris:["Information archivée."].concat(r.id==="pr-secret"?["La pièce secrète du fort existe, près de l'armurerie."]:[])}); }
function interrogerDetenu(k){ const P=prisonEtat(); P.det[k]=true; const E=S.espion, inf=E.qui===k, ap=[]; let t;
  if(inf){ t=k==="ysolde"?"Ysolde vous sert une tisane froide à travers les barreaux. « Je voulais savoir ce qu'il était devenu. Je le sais. "+(doctrinal()?"Il ne veut pas Valdren : il veut que l'Académie rende des comptes.":"Il veut le Gué pour ses hommes, puis les autres Guildes.")+" »":
      "« Je lui disais quand Orsan partait. Rien d'autre. » Un temps. « "+(doctrinal()?"Il ne veut pas Valdren. Il veut que l'Académie rende des comptes.":"Il veut le Gué pour ses hommes. Après, il ira plus loin.")+" »";
    addInfo({id:"det-but",sujet:"varek",texte:doctrinal()?"Varek ne vise pas Valdren : il veut que l'Académie rende des comptes.":"Varek veut le Gué pour ses hommes, puis les autres Guildes de la région.",sk:k,source:Maj(NOM_COURT[k])+", en cellule",vrai:true}); ap.push("Ce que Varek veut vraiment : archivé."); }
  else t="« Vous savez que ce n'était pas moi. » "+Maj(NOM_COURT[k])+" ne vous apprend rien de plus sur Varek.";
  if(k==="darian"){ t+=" "+souvenirDarian(); ap.push(...connaitreStyleVarek()); }
  return aller({t:"issue",titre:Maj(NOM_COURT[k])+", derrière les barreaux",cls:inf?"ok":"mid",xp:null,texte:t,appris:ap}); }
function souvenirDarian(){ return doctrinal()?"« Sous ses ordres, il marchait devant, toujours. Il partageait sa ration avec les recrues et ne frappait jamais le premier. Au combat, il ouvre par le côté de la garde : il cherche la faute, pas la force. »":"« C'était le meilleur sabre de la compagnie. Puis il y a eu ce prisonnier : il n'a pas arrêté de frapper, même quand on le tirait en arrière. Au combat, il ouvre par le côté de la garde : il cherche la faute, pas la force. »"; }
function connaitreStyleVarek(){ const ap=[]; if(!S.varek.styleConnu){ S.varek.styleConnu=true; ap.push("Vous savez comment Varek ouvre un combat : face à lui, sa garde sera lue d'emblée."); }
  addInfo({id:"darian-varek",sujet:"varek",texte:doctrinal()?"Darian : sous ses ordres, Varek partageait sa ration avec les recrues et ne frappait jamais le premier.":"Darian : Varek a continué de frapper un prisonnier même quand on le tirait en arrière.",sk:"darian",source:"Darian, ancien subordonné de Varek",vrai:true}); return ap; }
function interrogerDarian(){ const D=S.darianV=S.darianV||{}; D.libre=true; const inf=S.espion.qui==="darian"&&espionActif(), ap=connaitreStyleVarek();
  if(inf){ addInfo({id:"darian-glisse",sujet:"fuite",texte:"Darian sait que Varek garde ses captifs dans la tour basse. Il dit pourtant ne plus l'avoir vu depuis sa radiation.",sk:"darian",source:"Votre observation",vrai:true}); ap.push("Darian en sait plus qu'il ne devrait sur le fort d'aujourd'hui."); }
  return aller({t:"issue",titre:"Darian se souvient",por:["darian","fidelite"],cls:"ok",xp:null,texte:souvenirDarian()+(inf?" Il ajoute, sans y penser : « Il doit garder ses prisonniers dans la tour basse. »":""),appris:ap}); }
const ysCellulePossible=()=>{ const P=S.post; return !!(P&&P.type==="prison"&&!P.libere&&!P.tueNuit&&!P.ysVu&&!statut("ysolde")&&!(S.espion.qui==="ysolde"&&S.espion.demasque)); };
function rYsCellule(){ const om=orsanMent(), d=doctrinal();
  const ech=d?(om?["« Tu aurais pu venir me voir, au lieu de brûler des granges. »","« Et te dire quoi ? Que ton meilleur élève a signé ma radiation ? »","Ysolde se tait longtemps. « Je l'ai toujours su. Je n'ai jamais pu le prouver. »"]
      :["« Il était dans la salle, Ysolde. Il n'a rien dit. »","« Il n'a rien signé non plus. J'ai lu ces papiers avant de partir. Son silence, c'est sa faute. Pas sa main. »","Varek ne répond pas. Elle lui passe un morceau de pain entre les barreaux, comme autrefois."])
    :(om?["« Tu as battu cet homme à mort. Orsan a signé ta radiation, et il a eu raison. »","« Alors pourquoi l'a-t-il caché ? »","« Parce qu'il avait peur que tu viennes le chercher ici. Tu es venu. »"]
      :["« Orsan n'a rien signé. Il a laissé les autres le faire, et il s'est tu. C'est tout ce qu'il a fait. »","« C'est déjà trop. »","« Pour toi, tout est toujours trop. » Elle se lève. « Mange. Tu partiras dans quatre jours. »"]);
  return `<div class="card night"><div class="withp">${portrait("varek","respect")}<div><div class="eyebrow">Sous la Guilde · au plus noir de la nuit</div><h2>Quelqu'un est descendu avant vous</h2></div></div>
  <p>Une lanterne brûle déjà devant la cellule de Varek. Ysolde est assise sur un tabouret, sa sacoche sur les genoux. Vous restez dans l'escalier. Ni l'un ni l'autre ne vous a entendu.</p>
  ${ech.map(x=>`<p style="border-left:3px solid var(--steel,#7aa2c8);padding-left:10px"><i>${esc(x)}</i></p>`).join("")}
  <p class="small muted">Ysolde a formé Orsan et Varek, ensemble. Varek l'écoute sans sommation.</p>
  <div class="acts">${actBtn("ysc-suite","Attendre qu'elle remonte","Puis descendre à votre tour.","")}</div></div>`; }
function ysCelluleVue(){ const P=S.post; P.ysVu=true; const om=orsanMent();
  addInfo({id:"ys-cellule",sujet:"varek",texte:om?"Ysolde, devant la cellule de Varek : Orsan a signé sa radiation. Elle dit l'avoir toujours su.":"Ysolde, devant la cellule de Varek : Orsan n'a rien signé ; il s'est tu.",sk:"ysolde",source:"Ysolde et Varek, entendus depuis l'escalier",vrai:true});
  aller({t:"cellules"}); }
function rCellules(){ return `<div class="card night"><div class="withp">${portrait("varek",S.infos.some(i=>i.id==="recitVarek"||i.id==="jv-orsan")?"trahison":"defi")}<div><div class="eyebrow">Sous la Guilde · au plus noir de la nuit</div><h2>Varek ne dort pas</h2></div></div>
  <p>${S.infos.some(i=>i.id==="recitVarek"||i.id==="jv-orsan")?"« Vous savez, maintenant. Ce qu'Orsan a fait, et ce que l'Académie fera de moi. »":"« Vous êtes venu voir la bête dans sa cage ? »"} Le geôlier ronfle au bout du couloir. La clé pend à sa ceinture.</p>
  <div class="acts">${actBtn("cell-liberer","Le libérer avant son transfert","Il disparaîtra cette nuit. Il vous devra la vie, quoi qu'il devienne.","")}${actBtn("cell-parler","Lui parler","Ce qu'il a laissé derrière lui, peut-être.","")}${actBtn("cell-tuer","Le tuer dans sa cellule","Personne ne vous a vu descendre.","définitif")}${actBtn("cell-partir","Remonter","","sans temps")}</div></div>`; }
function libererVarek(){ const P=S.post; P.libere=true; avancer(1); aller({t:"issue",titre:"Une cellule ouverte",por:["varek","respect"],cls:"night",texte:"Vous décrochez la clé sans un bruit. Varek vous regarde longtemps avant de passer la porte. « Je n'oublie jamais une dette. »",appris:["Si vous dormez à la belle étoile avant son départ, vous le croiserez peut-être en forêt."]}); }
function tuerEnCellule(){ S.post.tueNuit=true; avancer(1); aller({t:"issue",titre:"Le silence sous la Guilde",cls:"bad",texte:"Varek ne crie pas. Au matin, on trouvera la cellule ensanglantée.",appris:["Personne ne vous a vu. Mais quelqu'un, à la Guilde, se demandera à qui sa mort profite."]}); }
function rVarekForet(){ const om=orsanMent(); return `<div class="card night"><div class="withp">${portrait("varek","trahison")}<div><div class="eyebrow">Bois profond · avant l'exil</div><h2>Varek, près du feu</h2></div></div>
  <p>Il ne se lève pas quand vous approchez. Il vous tend une gourde, et parle jusqu'à l'aube.</p>
  <p><i>${doctrinal()?"« J'ai dénoncé un commandant qui revendait les rations des recrues. Le tribunal m'a radié. ":"« J'ai frappé ce prisonnier jusqu'à ce qu'il se taise. Je ne m'en cache pas. "}${om?"Orsan n'a pas seulement regardé : c'est lui qui a signé le rapport. Il a choisi l'uniforme, et il en a été payé.":"Orsan s'est tu, ce jour-là. Mais il n'a jamais menti sur ce qu'il a vu. Je ne peux pas lui en vouloir pour ça."} »</i></p>
  <div class="acts">${actBtn("foret-varek","Le laisser partir à l'aube","","")}</div></div>`; }
function noterRecit(){ if(S.infos.some(i=>i.id==="recitVarek")) return; S.infos.push({id:"recitVarek",sujet:"varek",j:S.jour,texte:orsanMent()?"Varek, près du feu : « Orsan a signé le rapport qui m'a radié. »":"Varek, près du feu : « Orsan s'est tu, mais n'a jamais menti. »",sk:"varek",source:"Varek, avant son exil",vrai:true,retenue:false,avis:"",note:""}); }
// ===== v0.8.7 · le journal de Varek et la vérité d'Orsan =====
// Tirés avec la graine : Orsan a-t-il menti sur la radiation de Varek ? Le journal dit-il le sang ou la trahison ? Une page a-t-elle disparu ?
function orsanMent(){ const r=mulberry(hashStr(S.graine+"·orsan")); return r()<.5; }
function obtenirTresors(){ if(S.jv) return; const r=mulberry(hashStr(S.graine+"·journal")), om=orsanMent();
  S.obj.lameVarek=true; S.jv={ton:r()<.5?"sang":"trahi",arrachee:r()<.35,voleur:(V=>V[Math.floor(r()*V.length)])(acad()?["maelys","darian","kael","perdue"]:["maelys","darian","perdue"])};
  addInfo({id:"jv-ton",sujet:"varek",texte:S.jv.ton==="sang"?"Journal de Varek : « Je ne regrette aucun coup. La peur est le seul ordre que les hommes respectent. »":"Journal de Varek : « J'ai servi dix ans. Il a suffi d'une vérité dite trop fort pour qu'ils effacent mon nom. »",source:"Journal de Varek, trouvé dans son fort",vrai:true});
  if(!S.jv.arrachee) addInfo({id:"jv-orsan",sujet:"varek",texte:om?"Journal de Varek : « Orsan a signé le rapport qui m'a radié. Il savait tout, et il a choisi l'uniforme. »":"Journal de Varek : « Orsan s'est tu. Mais il n'a jamais menti sur ce qu'il a vu. »",sk:"varek",source:"Journal de Varek, trouvé dans son fort",vrai:true});
  dire("Dans la tour : la lame de Varek (attaque +5) et son journal de bord. "+(S.jv.arrachee?"Des pages ont été arrachées.":"Il parle d'Orsan."),"good"); }
function confierJournal(){ const O=S.orsan2=S.orsan2||{}; O.confie=true; const om=orsanMent(), n=rivalNom(), J=S.jv;
  const t=J.arrachee?"« Quelqu'un a voulu qu'on ne lise pas ces pages. Et ce quelqu'un savait où chercher. »":om?"« Je l'ai vu détourner les yeux chaque fois qu'on prononce le nom de Varek. Il a peur de quelque chose. »":"« Ça ressemble à ce qu'Orsan t'a dit. Il n'y a peut-être rien de plus. »";
  addInfo({id:"avis-rival",sujet:"varek",texte:n+", sur le journal : "+t,sk:null,source:n+", en confidence",vrai:J.arrachee||!om?true:true});
  aller({t:"issue",titre:n+" lit le journal",cls:"mid",texte:t,appris:["Personne d'autre ne sait ce que vous avez lu."]}); }
// ===== v0.9.6 · La vérité et le pouvoir =====
// Une signature authentique, une présence attestée et une parole ne se valent pas. Culpabilité, responsabilité et loyauté sont trois questions.
const PIECES_ORSAN=["jv-orsan","recitVarek","vk-orsan","vk-rapport","ys-liste"];
function niveauPiece(id){ if(id==="vk-rapport") return S.rdv&&S.rdv.doc==="commission"?2:3; return id==="ys-liste"?2:1; }
const suspendu=(j=S.jour)=>{ const E=S.enquete; return !!(E&&E.etat==="enquete"&&j>=E.debut&&j<=E.fin); };
const destitue=()=>!!S.garnison.sanction, CHEF="le commandant Morvan", chef=()=>destitue()?CHEF:"Orsan", Chef=()=>destitue()?"Le commandant Morvan":"Orsan";
// Après la destitution, Morvan commande (et part en mission à la place d'Orsan) ; Orsan reste à Valdren et dissuade encore un peu par sa seule présence.
function cmdBonus(){ if(suspendu()) return 2; if(destitue()) return orsanAbsent()?1:3; return orsanAbsent()?0:5; }
// Ce que le héros peut transmettre : une pièce écrite, ou deux sources indépendantes qui se recoupent. Il n'envoie pas ce qu'il croit faux.
function dossierOrsan(){ const has=id=>S.infos.some(i=>i.id===id), O=S.orsan2||{};
  const ysFaux=S.infos.some(i=>i.id==="ys-rapport"&&/un faux/.test(i.texte)), doc=has("vk-rapport")&&!has("orsan-faux")&&!ysFaux;
  const liste=has("ys-liste"), parole=["jv-orsan","recitVarek","vk-orsan"].some(has), aveu=!!O.etabli;
  return {doc,liste,parole,aveu,faux:doc&&S.rdv&&S.rdv.doc==="faux",ok:doc||liste||(parole&&aveu)}; }
function academieOff(){ const E=S.enquete; if(E) return E.etat==="enquete"?"Une enquête est déjà en cours.":"L'Académie a déjà rendu son avis.";
  if(S.varek.vaincu) return "L'affaire est désormais entre les mains du commandement.";
  return dossierOrsan().ok?false:"Des mots seuls ne font pas un dossier : il faut une pièce écrite, ou deux sources qui se recoupent."; }
function confronterOrsan(id){ id=id||"jv-orsan"; const O=S.orsan2=S.orsan2||{}, G=S.garnison, om=orsanMent(), niv=niveauPiece(id), doc=id==="vk-rapport"?(S.rdv||{}).doc:null; O.confronte=true; O.niv=niv; O.piece=id;
  const fin=o=>aller(Object.assign({t:"issue",cls:"mid",xp:null,appris:[]},o)), src="Orsan, confronté "+(id==="vk-rapport"?"au rapport":id==="ys-liste"?"à la liste de la commission":"à ce qu'a dit Varek");
  // Un faux : Orsan le reconnaît pour tel. Ce qu'il dit du reste dépend de ce qu'il a fait.
  if(doc==="faux"){ O.faux=true; addInfo({id:"orsan-faux",sujet:"guilde",texte:"Orsan, devant la copie : « Ce n'est pas ma main. Ce papier est un faux. »",source:src,vrai:true});
    if(om){ O.issue="faux-nie"; addInfo({id:"orsan-jamais",sujet:"guilde",texte:"Orsan affirme n'avoir jamais signé la radiation de Varek.",source:src,vrai:false});
      return fin({titre:"« Ce n'est pas ma main »",texte:"Orsan tient la copie à la lumière. « Ce n'est pas ma main. Je n'ai jamais signé la radiation de Varek. » Il vous la rend. « Qui te l'a donnée, et pourquoi : voilà la vraie question. »",appris:["Le document est un faux, et Orsan le dit. Pour le reste, vous n'avez que sa parole."]}); }
    O.issue="faux-silence"; O.etabli="silence"; G.relation++; addInfo({id:"orsan-confirme",sujet:"guilde",texte:"Orsan : « Ce papier est un faux. Mais j'étais dans la salle, et je me suis tu. »",source:src,vrai:true});
    return fin({titre:"Un faux, et un aveu",cls:"gold",texte:"« Ce n'est pas ma main. » Il pose la copie. « Mais Varek ne ment pas sur tout. J'étais dans la salle, et je me suis tu. Merci d'être venu me voir avant de montrer ça à d'autres. »",appris:["Confiance d'Orsan +1."],suite:"verite"}); }
  // Orsan ne s'est que tu : devant une pièce sérieuse, il le reconnaît. Il ne reconnaît pas ce qu'il n'a pas fait.
  if(!om){ O.issue="vrai"; O.etabli="silence"; G.relation++; addInfo({id:"orsan-confirme",sujet:"guilde",texte:"Orsan reconnaît qu'il s'est tu devant la commission qui a radié Varek. Il n'a rien signé.",source:src,vrai:true});
    return fin({titre:"Orsan ne se dérobe pas",cls:"gold",texte:niv>=2?"Orsan lit, longtemps. « Oui. J'étais dans la salle. Je n'ai rien signé, et je n'ai rien dit non plus. C'est ma faute, et c'est la seule. »":"Orsan écoute jusqu'au bout. « C'est vrai. Je me suis tu. Tu sais tout ce que je sais, maintenant. »",appris:["Sa version et celle de Varek concordent sur le silence. Confiance d'Orsan +1."],suite:"verite"}); }
  // Orsan a signé. Devant sa propre signature, il ne nie pas.
  if(doc==="signe"){ O.etabli=doctrinal()?"signature-injuste":"signature-juste";
    if(!doctrinal()){ O.issue="reconnu"; G.relation++; addInfo({id:"orsan-reconnu",sujet:"guilde",texte:"Orsan reconnaît avoir signé la radiation de Varek, et l'avoir caché : « Je la signerais encore. Ce que j'ai caché, c'est mon nom. »",source:src,vrai:true});
      return fin({titre:"« Je la signerais encore »",cls:"gold",texte:"Orsan ne regarde même pas la copie. « Oui, j'ai signé. Il avait battu un prisonnier à mort. Je la signerais encore. » Il soupire. « Ce que j'ai caché, c'est mon nom. Je ne voulais pas qu'il vienne le chercher ici. Il est venu quand même. »",appris:["Sa faute n'est pas la signature : c'est le mensonge. Confiance d'Orsan +1."],suite:"verite"}); }
    const rr=mulberry(hashStr("aveu·"+S.graine)); if(rr()<.5){ O.issue="achat"; return aller({t:"achat"}); }
    O.issue="reconnu"; addInfo({id:"orsan-reconnu",sujet:"guilde",texte:"Orsan reconnaît avoir signé la radiation de Varek : « On m'a dit que c'était lui ou la Guilde de Valdren. »",source:src,vrai:true});
    return fin({titre:"Orsan reconnaît sa signature",cls:"bad",texte:"Orsan pose la main à plat sur sa signature. « Oui. On m'a dit que c'était lui ou la Guilde de Valdren. J'ai choisi la Guilde. » Un temps. « Varek avait raison sur le fond. Ça ne lui donne pas raison sur ce qu'il fait aujourd'hui. »",appris:["Une faute grave, reconnue. Elle ne fait pas de Varek un innocent."],suite:"verite"}); }
  // Une présence attestée, quand il a signé : il concède ce qu'on lui prouve, rien de plus.
  if(id==="ys-liste"||doc==="commission"){ O.issue="present"; addInfo({id:"orsan-present",sujet:"guilde",texte:"Orsan : « J'étais présent, comme vingt autres. Je n'ai rien signé. »",source:src,vrai:false});
    return fin({titre:"« Comme vingt autres »",texte:"Orsan parcourt la liste. « J'étais présent, comme vingt autres. Je n'ai rien signé. » Il vous la rend sans hâte. « Si c'est tout ce que tu as, c'est peu. »",appris:["Il concède sa présence. Pour la signature, il vous faudrait une autre pièce."]}); }
  // Une simple parole : il peut nier, ou négocier.
  const rr=mulberry(hashStr("reaction·"+S.graine+"·orsan")); rr(); const r=rr();
  if(r<.5){ O.issue="nie"; G.relation=Math.max(0,G.relation-2); O.sicaire=S.jour+1; addInfo({id:"orsan-nie",sujet:"guilde",texte:"Orsan nie : « Varek dit ce qui l'arrange. »",source:src,vrai:false});
    return fin({titre:"Orsan nie",cls:"bad",texte:"« Un renégat dit ce qui l'arrange. » Orsan ne vous regarde plus. En sortant, vous croisez "+adjPref("darian","un garde")+", qui vous suit des yeux.",appris:["Confiance d'Orsan −2. Il se méfie de vous, désormais.","Seule une pièce écrite pourrait le faire changer de ton."]}); }
  O.issue="achat"; return aller({t:"achat"}); }
function rVerite(){ const O=S.orsan2||{}, e=O.etabli;
  const txt={silence:"Orsan s'est tu quand la commission a radié Varek. Il le reconnaît, et ne reconnaît rien de plus.","signature-injuste":"Orsan a signé la radiation de Varek, qui avait dénoncé un abus. Il le reconnaît.","signature-juste":"Orsan a signé une radiation méritée, puis l'a caché. Il le reconnaît."}[e];
  return `<div class="card"><div class="withp">${portrait("orsan","culpabilite")}<div><div class="eyebrow">Guilde · après la porte fermée</div><h2>Ce que vous faites de la vérité</h2></div></div><p>${txt}</p>
  <p class="small muted">Aucune voie n'est la bonne d'avance. Chacune a un prix, pour lui, pour vous, ou pour Valdren.</p>
  <div class="acts">${actBtn("vt-public","Le couvrir, s'il le dit devant la Guilde","Pas d'Académie. Mais un aveu, devant ses propres hommes.","")}${actBtn("vt-academie","Saisir l'Académie","Une enquête officielle de trois jours. Orsan sera suspendu, et la Guilde sans son commandant.","risqué",academieOff())}${actBtn("vt-garder","Garder cela pour vous","Vos archives s'en souviendront. Vous pourrez toujours écrire à l'Académie.","")}</div></div>`; }
function veriteChoix(a){ const O=S.orsan2, G=S.garnison, V=S.varek, e=O.etabli;
  if(a==="academie") return saisirAcademie();
  if(a==="garder"){ O.garde=true; return aller({t:"issue",titre:"Entre vous deux",por:["orsan","culpabilite"],cls:"mid",xp:null,texte:"Vous ne dites rien de plus. Orsan non plus. Vous savez tous les deux ce que l'autre sait.",appris:["L'Académie reste possible depuis vos archives."]}); }
  if(e==="signature-injuste"&&G.relation<3){ O.public="refuse"; return aller({t:"issue",titre:"« Tu me demandes de me pendre »",por:["orsan","colere"],cls:"bad",xp:null,texte:"« Devant mes hommes ? » Orsan secoue la tête. « Tu me demandes de me pendre moi-même. Écris à l'Académie si tu veux. Je ne t'en empêcherai pas. »",appris:["Il ne vous fait pas assez confiance pour ça (confiance "+G.relation+" / 3)."]}); }
  O.public=true; avancer(1); const ap=[];
  if(e==="silence"){ G.relation++; S.renom=clamp(S.renom+3,0,100); ap.push("Confiance d'Orsan +1. Renom +3."); }
  else if(e==="signature-injuste"){ S.renom=clamp(S.renom+3,0,100); xpGarnison(-1,"le doute s'installe dans la Guilde"); V.respect=(V.respect||0)+1; ap.push("Renom +3. Certains académiciens doutent de leur chef.","Varek l'apprendra. Un aveu ne lui rend pas dix ans, ni ne lave ce qu'il a fait depuis."); }
  else { G.relation++; S.renom=clamp(S.renom+2,0,100); ap.push("Confiance d'Orsan +1. Renom +2."); }
  addInfo({id:"orsan-public",sujet:"guilde",texte:"Orsan a reconnu devant la Guilde "+(e==="silence"?"s'être tu devant la commission qui a radié Varek.":e==="signature-injuste"?"avoir signé la radiation injuste de Varek.":"avoir caché sa signature au bas de la radiation de Varek."),source:"Toute la Guilde l'a entendu",vrai:true});
  perso("Orsan a parlé devant ses hommes. Je l'ai couvert, mais il a dû le dire.");
  return aller({t:"issue",titre:"Devant la Guilde",por:["orsan","culpabilite"],cls:"gold",xp:null,texte:{silence:"Au rassemblement du matin, Orsan prend la parole. « J'étais là quand on a radié Varek. Je me suis tu. » Personne ne bouge. Puis Hadric hoche la tête, et les autres après lui.","signature-injuste":"Au rassemblement du matin, Orsan lit sa propre signature à voix haute. « J'ai choisi la Guilde contre un homme qui disait vrai. » Le silence dure. Certains ne le regardent plus de la même façon.","signature-juste":"Au rassemblement du matin, Orsan le dit sans détour : « J'ai signé la radiation de Varek. Je l'ai caché par peur pour vous. Je n'aurais pas dû. » On l'applaudit presque."}[e],appris:ap}); }
// Saisir l'Académie : le héros joint au pli tout ce qu'il croit vrai sur Orsan. L'Académie, elle, consulte ses propres archives.
function saisirAcademie(){ const D=dossierOrsan(); if(academieOff()) return;
  S.enquete={jour:S.jour,debut:S.jour+1,fin:S.jour+3,etat:"enquete",faux:D.faux}; S.dernConf=S.jour;
  perso("J'ai écrit à l'Académie. Orsan sera suspendu le temps de l'enquête.");
  return aller({t:"issue",titre:"Un pli pour l'Académie",cls:"night",xp:null,texte:"Le pli part ce soir, scellé, avec "+[D.doc?"la copie du rapport":null,D.liste?"la liste de la commission":null,D.parole?"ce que Varek a dit ou écrit":null,D.aveu?"ce qu'Orsan vous a reconnu":null].filter(Boolean).join(", ")+". Demain, un inspecteur sera là. Orsan sera suspendu trois jours, et la Guilde commandée par un homme qui ne connaît pas la vallée.",appris:["Pendant l'enquête, Valdren est moins bien défendu : Varek le verra.","Verdict dans quatre jours."]}); }
function enqueteMatin(){ const E=S.enquete; if(!E||E.etat!=="enquete"||S.fin) return;
  if(S.jour===E.debut) dire("Un inspecteur de l'Académie s'installe à la Guilde. Orsan est suspendu : il reste chez lui, et la Guilde n'a plus son commandant.","bad");
  if(suspendu()&&!E.raptTente&&!S.varek.vaincu&&(espionActif()||S.jour===E.fin||Math.random()<.5)){ E.raptTente=true; dire("Varek a vu l'inspecteur arriver, et Orsan rester chez lui. Ses hommes en profitent.","bad"); if(!raptDejoue()) tentativeRapt(); }
  if(S.jour>E.fin) verdictAcademie(); }
// L'Académie juge sur ses archives : ce qu'Orsan a fait, et ce que valait la radiation. Pas sur ce que le héros a voulu prouver.
function verdictAcademie(){ const E=S.enquete, G=S.garnison, V=S.varek, om=orsanMent(), d=doctrinal(), ap=[]; let t;
  E.etat="rendu"; E.issue=d?(om?"sanction":"blame"):(om?"blame":"rehabilite");
  if(E.issue==="sanction"){ G.sanction=true; G.relation=Math.max(0,G.relation-3); S.renom=clamp(S.renom+5,0,100);
    t="L'Académie a retrouvé l'original : Orsan a signé la radiation de Varek, et l'abus que Varek dénonçait était réel. Orsan est démis de son commandement. Il reste à Valdren, simple académicien. Un commandant venu de l'Académie prend la Guilde, sans connaître la vallée.";
    ap.push("La défense du village s'en ressent : le nouveau commandant vaut moins qu'Orsan.","Confiance d'Orsan −3. Renom +5."); }
  else if(E.issue==="blame"){ G.relation=Math.max(0,G.relation-1); if(d) S.renom=clamp(S.renom+2,0,100);
    t=d?"L'Académie blâme Orsan pour son silence devant la commission. Il reprend son commandement, diminué.":"L'Académie confirme que la radiation de Varek était méritée. Mais Orsan avait caché sa signature : il reçoit un blâme pour ce mensonge, et reprend son commandement.";
    ap.push("Confiance d'Orsan −1"+(d?". Renom +2.":".")); }
  else { G.relation=Math.max(0,G.relation-2); S.renom=clamp(S.renom-3,0,100);
    t="L'Académie blanchit Orsan : la radiation de Varek était méritée, et Orsan n'a rien caché qui compte. Il reprend son commandement, conforté.";
    ap.push("Confiance d'Orsan −2. Renom −3 : vous avez mis en cause un homme que l'Académie a blanchi."); }
  if(E.faux){ S.renom=clamp(S.renom-5,0,100); t+=" L'inspecteur a relevé un faux dans votre pli, et vous demande d'où il vient."; ap.push("Vous avez transmis un faux : renom −5."); }
  if(d){ V.respect=(V.respect||0)+1; t+=" La radiation de Varek est annulée. Le mandat contre lui pour les enlèvements, lui, tient toujours."; }
  else t+=" La radiation de Varek est confirmée. Au fort, dit-on, il a brisé une table en l'apprenant.";
  addInfo({id:"acad-verdict",sujet:"guilde",texte:"Verdict de l'Académie : Orsan "+{sanction:"démis",blame:"blâmé",rehabilite:"blanchi"}[E.issue]+" ; radiation de Varek "+(d?"annulée, mandat maintenu":"confirmée")+".",source:"L'Académie",vrai:true});
  perso("L'Académie a rendu son avis : Orsan "+{sanction:"est démis",blame:"est blâmé",rehabilite:"est blanchi"}[E.issue]+". Varek "+(d?"avait raison sur le passé, pas sur le présent.":"n'avait pas raison."));
  S.evt.push({t:"issue",titre:"L'Académie a rendu son avis",cls:E.issue==="sanction"?"gold":"mid",xp:null,texte:t,appris:ap}); }
// Le faux du despote circule : on peut le démonter, si l'on sait que c'en est un.
function fauxProuve(){ return S.infos.some(i=>i.id==="orsan-faux")?"orsan":S.infos.some(i=>i.id==="ys-rapport"&&/un faux/.test(i.texte))?"ysolde":null; }
function rFauxCircule(){ const p=fauxProuve();
  return `<div class="card bad"><div class="withp">${portrait("orsan","mefiance")}<div><div class="eyebrow">Guilde · bureau d'Orsan</div><h2>« Ces copies viennent de toi ? »</h2></div></div>
  <p>Orsan pose sur la table une copie arrachée à la porte du Gué. ${adjEnPoste().length>=2?"Maëlys et Darian se tiennent derrière lui.":adjEnPoste().length?adjPref("darian")+" se tient derrière lui.":""}</p>
  <div class="acts">${actBtn("fx-prouver","Montrer que c'est un faux",p==="orsan"?"Orsan l'a lui-même reconnu devant vous.":"Ysolde l'a examiné.","",p?false:"Rien ne vous permet de dire que c'est un faux.")}${actBtn("fx-avouer","Reconnaître que Varek vous l'a remis","Vous avez traité avec lui. Vous n'avez rien cloué.","")}${actBtn("fx-nier","Nier en bloc","","")}</div></div>`; }
function fauxChoix(a){ const G=S.garnison, V=S.varek, ap=[]; let t, cls="mid";
  if(a==="prouver"&&fauxProuve()){ G.relation+=2; S.renom=clamp(S.renom+3,0,100); V.opPacteRapt=0; cls="gold";
    addInfo({id:"vk-faux-demonte",sujet:"varek",texte:"Le rapport cloué au Gué était un faux : Varek voulait diviser la Guilde.",source:"Ce que vous avez démontré",vrai:true});
    t=(fauxProuve()==="orsan"?"« Tu me l'avais montré avant tout le monde. »":"Ysolde, appelée, confirme d'un mot.")+" Orsan compare l'écriture avec ses propres ordres, puis fait arracher les copies. Le soir même, tout le village sait que Varek a voulu diviser la Guilde.";
    ap.push("Confiance d'Orsan rétablie (+2). Renom +3.","La Guilde reste unie : Varek perd l'occasion qu'il attendait."); perso("J'ai démontré que le rapport était un faux. La manœuvre de Varek a échoué."); }
  else if(a==="avouer"){ if(G.relation>=2){ G.relation++; V.opPacteRapt=0; cls="ok"; t="« Il te l'a donné pour qu'on se déchire. » Orsan froisse la copie. « On ne lui fera pas ce plaisir. »"; ap.push("Orsan vous croit : confiance +1. La Guilde ne se divise pas."); }
    else { G.relation=Math.max(0,G.relation-1); t="« Tu as traité avec lui. » Orsan ne dit rien de plus. "+adjPref("darian","Morvan")+", si."; ap.push("Confiance d'Orsan −1. La Guilde se divise : Varek pourrait en profiter."); } }
  else { t="« Je n'ai rien à voir avec ça. » Orsan vous regarde longtemps. Il ne vous croit qu'à moitié."; ap.push("La Guilde reste divisée : Varek pourrait en profiter."); }
  return aller({t:"issue",titre:"Le faux du Gué",cls,xp:null,texte:t,appris:ap}); }
function rAchat(){ return `<div class="card bad"><div class="withp">${portrait("orsan","menace")}<div><div class="eyebrow">Guilde · porte fermée</div><h2>Orsan vous propose un marché</h2></div></div>
  <p>Il ne nie pas. Il pose sur la table une lame de rang A et une lettre de recommandation. « ${acad()?"Une place au conseil, et le rang qui va avec.":"Une place dans la Guilde, sans garant."} ${S.orsan2&&S.orsan2.piece==="vk-rapport"?"Ce papier":"Ce journal"} brûle ce soir. Tout le monde y gagne. »</p>
  <div class="acts">${actBtn("achat-oui","Accepter","Une lame (attaque +5), et le silence.","")}${actBtn("achat-non","Refuser","Vous gardez le journal. Orsan sait que vous savez.","")}</div></div>`; }
function achatRepondre(oui){ const O=S.orsan2, G=S.garnison;
  if(oui){ O.issue="achete"; S.obj.lameOrsan=true; const pap=O.piece==="vk-rapport"; if(pap) S.infos=S.infos.filter(i=>i.id!=="vk-rapport"); else S.jv=null; addInfo({id:"orsan-achat",sujet:"guilde",texte:"Orsan vous a acheté votre silence.",source:"Ce que vous avez fait",vrai:true});
    return aller({t:"issue",titre:pap?"Le rapport brûle":"Le journal brûle",cls:"mid",texte:(pap?"La copie se recroqueville":"Le journal se recroqueville")+" dans l'âtre. Orsan vous serre la main. Il ne vous quittera plus des yeux.",appris:["Lame offerte par Orsan : attaque +5."]}); }
  O.issue="refuse"; G.relation=Math.max(0,G.relation-2); O.sicaire=S.jour+1; const pieceRestee=O.piece==="vk-rapport"?"Il n'a rien avoué : un marché n'est pas un aveu. Votre copie, elle, reste une pièce que l'Académie peut recevoir.":"Il n'a rien avoué : un marché n'est pas un aveu.";
  aller({t:"issue",titre:O.piece==="vk-rapport"?"Vous gardez le rapport":"Vous gardez le journal",cls:"bad",texte:"Orsan range la lame. « Comme tu voudras. » Sa voix n'a pas changé. C'est ce qui vous inquiète.",appris:["Confiance d'Orsan −2. Méfiez-vous des ruelles, la nuit.",pieceRestee]}); }
function rSicaire(){ return `<div class="card bad"><div class="eyebrow">Ruelle du Gué · nuit</div><h2>Une silhouette sans insigne</h2><p>Elle vous attendait. La lame est déjà sortie.</p>
  <div class="acts">${actBtn("sicaire-face","Lui faire face","","combat")}${actBtn("sicaire-fuir","Fuir par les toits",`Chance : ${Math.round(clamp(.5+S.evasion*.1,.05,.95)*100)} %.`,"")}</div></div>`; }
function combatSicaire(){ const c=ennemi("sicaire","Tueur sans insigne",S.niv+2,"codifie"); c.lignes=[["","Il ne dit rien. Il frappe. Niveau "+c.niv+"."]]; engagerC(c); }
function fuirSicaire(){ if(Math.random()<clamp(.5+S.evasion*.1,.05,.95)){ S.evasion=Math.min(5,S.evasion+1); return aller({t:"issue",titre:"Vous lui échappez",cls:"mid",texte:"Vous filez par les toits. Il ne vous suit pas. Il n'en a pas besoin : il sait où vous dormez.",appris:["Évasion : "+S.evasion+" / 5."]}); } combatSicaire(); S.scene.c.lignes.push(["them","Il vous rattrape au bout de la ruelle."]); }
function finSicaire(issue){ const c=S.scene.c;
  if(issue==="victoire"){ const g=gagnerXP(10*c.niv); addInfo({id:"sicaire",sujet:"guilde",texte:"Le tueur de la ruelle portait une bague de la Guilde.",source:"Ce que vous avez trouvé sur lui",vrai:true});
    return aller({t:"issue",titre:"Le tueur ne rentrera pas",cls:"ok",texte:"Sur sa main, une bague à l'emblème de la Guilde.",xp:{combat:g.total,risque:0,decouverte:0,maitrise:0,g},appris:["Quelqu'un à la Guilde vous voulait mort."]}); }
  if(issue==="fuite") return aller({t:"issue",titre:"Vous lui échappez",cls:"mid",texte:"Vous rompez le combat dans le noir.",appris:[]});
  S.pv=Math.max(1,Math.round(pvMax()*.25)); S.blessure=Math.max(S.blessure,3); jusquAuMatin();
  return aller({t:"issue",titre:"Laissé pour mort",cls:"bad",texte:"Vous vous réveillez à l'aube, dans une flaque. Hilda vous recoud sans poser de questions.",appris:["Blessure : un jour et demi."]}); }
function revelationOrsan(){ const om=orsanMent(), O=S.orsan2||{};
  const iss={vrai:"il a reconnu son silence",nie:"il a nié",achete:"il vous a acheté",refuse:"vous avez refusé son marché","nie-sans-preuve":"il a nié, faute de preuve",reconnu:"il a reconnu sa signature","faux-nie":"il a dénoncé le faux, et nié le reste","faux-silence":"il a dénoncé le faux, et reconnu son silence",present:"il a reconnu sa présence, pas sa signature"}[O.issue], E=S.enquete;
  return `<li>${O.confronte&&(om?O.issue!=="nie-sans-preuve":true)?"☑":"☐"} La vérité d'Orsan : <b>${om?(doctrinal()?"il a signé la radiation injuste de Varek, puis l'a caché":"il a signé une radiation méritée, puis l'a caché"):(doctrinal()?"il s'est tu devant une injustice":"il s'est seulement tu, et la radiation était méritée")}</b>. ${O.confronte?"Confronté, "+iss+"."+(O.public===true?" Il l'a dit devant la Guilde.":O.public==="refuse"?" Il a refusé de le dire devant la Guilde.":"")+(E&&E.issue?" L'Académie l'a "+{sanction:"démis",blame:"blâmé",rehabilite:"blanchi"}[E.issue]+".":""):E&&E.issue?"L'Académie l'a "+{sanction:"démis",blame:"blâmé",rehabilite:"blanchi"}[E.issue]+", sans que vous l'ayez confronté.":S.jv||S.infos.some(i=>i.id==="recitVarek")?"Vous ne l'avez jamais confronté.":"Vous n'avez jamais eu de quoi le confronter."}${S.jv&&S.jv.arrachee?" Des pages manquaient : "+({maelys:"Maëlys les avait arrachées pour protéger Orsan.",darian:"Darian les avait arrachées pour protéger Orsan.",kael:"Kael les avait prises, pour des raisons qui lui appartiennent.",perdue:"elles n'existaient plus."}[S.jv.voleur]):""}</li>`; }
function fumeeRetour(){S.camp.eloigne=false;aller({t:"raid"});}
function fumeeIgnorer(){S.camp.eloigne=false;raidAbstenir();}
// ----- Journal d'intelligence -----
// Le jeu enregistre ce que le héros a appris (avec sa vérité cachée). Le joueur choisit ce qu'il retient, ce qu'il croit, et à qui il le confie.
function addInfo(o){ if(S.infos.some(i=>i.id===o.id)) return false;
  if(o.village&&S.camp&&S.camp.eloigne){ dire("Une nouvelle a circulé au village pendant votre nuit en forêt. Vous l'avez manquée.","nuit"); return false; }
  S.infos.push({id:o.id,sujet:o.sujet,j:S.jour,texte:o.texte,sk:o.sk||null,source:o.source,vrai:!!o.vrai,retenue:false,avis:"",note:"",ev:o.ev||null,piste:o.piste||null});
  dire("Information archivée · "+SUJETS[o.sujet]+" : "+o.texte,"info"); return true; }

// v0.8.8.3 · Tant que Morghal n'a pas été affronté, la forêt parle de plus en plus fort.
const RUMEURS_FORET=[[8,"Un bûcheron jure avoir vu, à la lisière, un cerf ouvert en deux. Pas par des crocs."],[12,"Les loups de la forêt rôdent plus près du village. On dit qu'ils fuient quelque chose."],[16,"Un berger n'est pas rentré de la forêt. On a retrouvé son bâton près des pierres dressées."],[20,"Trois chasseurs sont partis vers le marais. Un seul est revenu, et il ne parle plus."],[24,"Un ours entier, vidé, pendu dans un arbre. Aucune bête de Valdren ne fait ça."],[28,"Des familles des fermes de lisière quittent leurs maisons. La nuit, quelque chose marche autour des clôtures."],[32,"Les loups ne hurlent plus. La forêt entière se tait."]];
function rumeursForet(){ if(S.camp.morghalVaincu||(S.camp.morghalFui||0)>0||S.stats.defaites&&S.perso&&S.perso.some(p=>/bête/.test(p.t))) return;
  RUMEURS_FORET.forEach(([j,t],n)=>{ if(S.jour===j) addInfo({id:"foret-r"+n,sujet:"failles",texte:t,source:n<3?"Rumeur de marché":"Tout le village en parle",vrai:true,village:true}); }); }
function evenementsInfos(){ rumeursForet();
  if(S.jour===S.jRumeur) addInfo({id:"execution",sujet:"varek",texte:"Varek aurait fait exécuter des soldats désarmés, à la frontière du Nord.",source:"Rumeur de marché, d'origine inconnue",vrai:!doctrinal(),village:true});
  if(S.jour===S.jLeurre) addInfo({id:"leurre",sujet:"fuite",texte:"On a vu "+SUSPECTS[S.leurre].nom+" rôder près du sentier du fort, à la nuit tombée.",source:"Rumeur de marché",vrai:false,village:true}); }
function temoignageOtage(k){ F().indice=true;
  addInfo({id:"secret-"+k,sujet:"fort",texte:k==="forgeron"?"« Les gardes parlaient d'une pièce que Varek était seul à ouvrir. Quelque part près de l'armurerie. »":"« Un milicien a parlé d'une salle cachée dans le fort, où Varek gardait ses vrais trésors. »",sk:k==="forgeron"?"ivan":"hilda",source:k==="forgeron"?"Ivan, après sa captivité":"Hilda, après sa captivité",vrai:true});
  if(k==="forgeron") addInfo({id:"ivan",sujet:"varek",texte:doctrinal()?"« Varek m'a fait forger sous bonne garde. Mais il m'a nourri, et il n'a laissé personne lever la main sur moi. »":"« Ses hommes fouettaient ceux qui ralentissaient. Varek regardait, et ça lui plaisait. »",sk:"ivan",source:"Ivan, après sa captivité",vrai:true});
  else addInfo({id:"hilda",sujet:"varek",texte:doctrinal()?"« On m'a laissée soigner aussi les prisonniers. Varek a puni un milicien qui m'avait bousculée. »":"« Ils m'ont fait soigner leurs hommes, et laissé mourir un prisonnier sans soins. »",sk:"hilda",source:"Hilda, après sa captivité",vrai:true}); }
function ouvrirArchives(){ const prev=(S.scene.t==="archives"||S.scene.t==="confier")?S.scene.prev:S.scene; aller({t:"archives",prev,onglet:S.scene.onglet}); }
function quitterArchives(){ S.infos.forEach(i=>i.lu=true); S.scene=S.scene.prev&&S.scene.prev.t?S.scene.prev:{t:"carte"}; }
function peutConfier(){ const p=S.scene.prev; return !p||p.t==="carte"; }
// Confier : à qui, et en nommant ou non sa source. Un informateur fait circuler ce qu'il apprend ; on le voit dans les 48 heures.
function confier(k){ const sc=S.scene,i=S.infos.find(x=>x.id===sc.info),citer=!!(sc.citer&&i.sk),E=S.espion,traitre=k===E.qui&&E.actif;
  // v0.8.7.2 : opposer à Orsan ce que Varek a écrit ou dit, en nommant Varek, revient à le confronter.
  if(k==="academie"){ if(academieOff()||S.dernConf===S.jour) return; return saisirAcademie(); }
  if(k==="orsan"&&PIECES_ORSAN.includes(i.id)&&!(S.orsan2&&(S.orsan2.issue==="achete"||S.orsan2.etabli))&&niveauPiece(i.id)>((S.orsan2&&S.orsan2.niv)||0)){
    if(citer){ S.dernConf=S.jour; return confronterOrsan(i.id); }
    S.dernConf=S.jour; return aller({t:"issue",titre:"« Qui t'a dit ça ? »",por:["orsan","mefiance"],cls:"mid",xp:null,texte:"Orsan vous écoute sans ciller. « Des mots sans source ne valent rien. Dis-moi d'où tu tiens ça, ou laisse-moi travailler. »",appris:["Orsan ne réagit qu'aux sources nommées. Cochez « Nommer ma source » : "+NOMS_P[i.sk]+"."]}); }
  S.dernConf=S.jour; S.confidences.push({j:S.jour,a:k,info:i.id,citer,rj:S.jour+(Math.random()<.5?1:2),fait:false});
  const nm=NOMS_P[k],Nm=Maj(nm),ap=[]; let texte;
  if(citer){
    if(traitre){ const pool=Object.keys(SUSPECTS).filter(x=>x!==k), cible=pool[Math.floor(Math.random()*pool.length)];
      texte=Nm+" vous écoute avec attention et vous remercie de votre confiance. En retour, vous recevez un renseignement.";
      addInfo({id:"tuyau-"+S.jour,sujet:"fuite",texte:"On a vu "+SUSPECTS[cible].nom+" parler à un cavalier inconnu, à la lisière.",sk:k,source:Nm,vrai:false}); }
    else if(k==="orsan"){ S.garnison.relation++; texte="Orsan apprécie que vous nommiez votre source. « Voilà qui change le poids de ce que tu dis. » Il vous fait davantage confiance."; }
    else { const pool=Object.keys(SUSPECTS).filter(x=>x!==k&&!S.infos.some(j=>j.id==="fait-"+x)), f=pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
      texte=Nm+" vous écoute avec attention et vous remercie de votre confiance."+(f?" En retour, vous recevez un renseignement.":"");
      if(f) addInfo({id:"fait-"+f,sujet:"fuite",texte:SUSPECTS[f].fait,sk:k,source:Nm,vrai:true}); }
  } else texte=Nm+" vous écoute sans s'engager. Sans savoir d'où vous tenez cela, "+(k==="orsan"?"il":"on")+" garde pour soi ce qu'on sait.";
  lectures(k,traitre,ap);
  ap.push("Observez les deux prochains jours : si quelque chose arrive, l'information a circulé. Si rien n'arrive, c'est aussi une réponse.");
  aller({t:"issue",titre:"Confidence "+aNom(k),por:[k,"neutre"],cls:"night",texte,appris:ap}); }
// Lire les gens : le flair du héros, et l'intelligence de Séléna (ou l'instinct de Kael). Aucune lecture n'est infaillible.
function lectures(k,traitre,ap){ const Nm=Maj(NOMS_P[k]);
  const lire=(acc,src,coupable,sincere)=>{ const juste=Math.random()<acc, louche=juste?traitre:!traitre, t=louche?coupable:sincere;
    ap.push(t); addInfo({id:"lecture-"+src+"-"+S.jour,sujet:"fuite",texte:t,source:src==="flair"?"Votre flair":RIVAL[S.origine].nom,sk:src==="flair"?null:(acad()?"kael":"selena"),vrai:juste}); };
  if(tl("flair")>=1) lire(.55+.1*tl("flair"),"flair","Votre flair : "+Nm+" a souri un peu trop vite.","Votre flair : "+Nm+" a paru sincèrement surpris.");
  const R=S.rival; if(R.vu&&R.op>=1){
    if(acad()) lire(.6,"rival","Kael, plus tard : « Ton "+Nm+" sent le mensonge. »","Kael, plus tard : « "+Nm+" ? Droit comme une lance. »");
    else lire(.65+.1*selenaRang(),"rival","Séléna, plus tard : « "+Nm+" a cherché à savoir qui d'autre était au courant. Ce n'est pas de la curiosité. »","Séléna, plus tard : « "+Nm+" s'inquiétait pour vous, pas pour lui-même. »"); } }
function resoudreConfidences(){ const E=S.espion; S.confidences.forEach(c=>{ if(c.fait) return; const nm=NOMS_P[c.a];
  if(c.a===E.qui&&E.actif&&!E.alerte&&S.jour>=c.rj){ c.fait=true; reactionFuite(c); return; }
  if(S.jour>=c.j+2){ c.fait=true; addInfo({id:"calme-"+c.j,sujet:"fuite",texte:"Deux jours après votre confidence "+aNom(c.a)+" (J"+c.j+") : rien ne s'est produit.",source:"Votre observation",vrai:c.a!==E.qui,ev:SUSPECTS[c.a]?{src:"conf-"+c.a,set:Object.keys(SUSPECTS).filter(x=>x!==c.a)}:null}); } }); }
function reactionFuite(c){ const i=S.infos.find(x=>x.id===c.info)||{},nm=NOMS_P[c.a]; let t;
  if(!S.preuves.includes(c.a)) S.preuves.push(c.a);
  if(c.citer&&i.sk){ const s=i.sk,vk=VILLAGE_K[s];
    if(vk&&!pris(vk)){ S.village[vk]=S.jour+2; S.menace[vk]=true;
      t=s==="ivan"?"Ivan a trouvé un poignard planté dans son établi. Il ferme la forge deux jours.":s==="hilda"?"Quelqu'un a saccagé le jardin de simples d'Hilda. Un mot : « Les guérisseuses qui parlent ne guérissent plus. » Elle se terre deux jours.":"L'auberge du Gué a été visitée cette nuit. Mathurin garde ses volets clos deux jours."; }
    else if(s==="orsan"){ S.garnison.relation=Math.max(0,S.garnison.relation-2); t="Une lettre de Varek est arrivée à la Guilde. Elle cite mot pour mot les confidences d'Orsan. Orsan sait de qui vous les teniez : il vous parle désormais du bout des lèvres."; }
    else if(s==="azharel") t="Varek fait savoir au village qu'il ne craint pas les dragons, ni ceux qui leur parlent.";
    else { S.muets[s]=true; t=Maj(NOMS_P[s])+" a été pris à partie par des inconnus : quelqu'un sait qu'on vous a parlé. Plus un mot ne sortira de là."; } }
  else if(c.info==="milicien"&&S.varek.faille){ S.varek.faille=false; t="Les rondes du fort ont changé du tout au tout : ce que vous saviez des sentinelles ne vaut plus rien."; }
  else t="Un message de Varek a été cloué à la porte de la Guilde. Il répond, presque mot pour mot, à ce que vous aviez confié "+aNom(c.a)+".";
  dire(t,"bad");
  addInfo({id:"fuite-"+c.j,sujet:"fuite",texte:"J"+S.jour+", après votre confidence "+aNom(c.a)+" (J"+c.j+") : "+t,source:"Votre observation",vrai:true,ev:{src:"conf-"+c.a,set:[c.a]}}); }
// Verdict : on choisit ce qu'on oppose à Varek. Le vrai le touche, le faux le fait mépriser ; nommer Orsan change ce qu'il sait.
const REP_VAREK={
  confidence:()=>doctrinal()?"« Le commandant a été promu l'année suivante. Moi, on m'a radié. » Pour la première fois, Varek parle sans colère.":"« Oui. Il m'avait craché au visage. Je recommencerais. »",
  proclamation:()=>"« Violences ? Ils appellent ça ainsi quand c'est l'un des leurs qui frappe. » Il ne nie pas.",
  execution:()=>"« Des soldats désarmés restent des soldats. » Il ne nie pas.",
  freres:()=>"« Orsan et moi avons tenu la même ligne. Il a choisi l'uniforme. »",
  ivan:()=>doctrinal()?"« J'ai pris des bras, pas des vies. Je sais ce que ça vaut, et ce que ça me coûte. »":"« La peur fait travailler plus vite. »",
  hilda:()=>doctrinal()?"« J'ai pris des bras, pas des vies. Je sais ce que ça vaut, et ce que ça me coûte. »":"« Un prisonnier de moins à nourrir. »",
  milicien:()=>doctrinal()?"« Mes hommes savent pourquoi ils se battent. »":"« Mes hommes savent pour qui ils se battent : pour celui qui paie. »",
  azharel:()=>"Varek se tait un long moment. « Les dragons voient loin. »"};
function parlerVarek(){ const sc=S.scene,V=S.varek; sc.lignes=[];
  sc.choix.forEach(id=>{ const i=S.infos.find(x=>x.id===id); if(!i) return;
    if(i.vrai){ V.respect++; sc.lignes.push(REP_VAREK[id]?REP_VAREK[id]():"Varek ne nie pas."); }
    else { V.respect--; sc.lignes.push("« Vous répétez leurs proclamations. » Varek vous regarde comme on regarde un messager de l'Académie."); }
    if(sc.citer&&i.sk==="orsan"){ V.orsanSait=true; S.garnison.relation=Math.max(0,S.garnison.relation-1); sc.lignes.push(doctrinal()?"« Orsan savait… et il s'est tu. » Quelque chose se brise, ou se règle, entre eux.":"« Orsan était là. Il a toujours su ce que je suis. »"); }
    else if(sc.citer&&i.sk) sc.lignes.push("Il retient le nom de "+NOMS_P[i.sk]+".");
    else if(i.sk) sc.lignes.push("« Qui vous a dit ça ? » Vous ne répondez pas."); });
  if(sc.choix.includes("confidence")&&!recoupeVarek()) sc.lignes.push("Varek attend une suite qui ne vient pas. Vous tenez un fragment de son histoire, pas encore l'ensemble.");
  sc.parle=true; }
function comprehension(){ const jug=S.infos.filter(i=>i.sujet==="varek"&&i.avis), bons=jug.filter(i=>(i.avis==="crois")===i.vrai).length;
  return {profil:jug.length>=2&&bons===jug.length,espion:S.espion.demasque,rupture:["temoignage","verite"].includes(S.fin&&S.fin.type)||S.infos.some(i=>i.id==="confidence"),bons,jug:jug.length}; }

// ----- écrans du journal -----
const ONGLETS={dossiers:["Dossiers",i=>false],perso:["Journal personnel",i=>false],tout:["Tout",i=>true],nonlu:["Non lues",i=>!i.lu],ret:["Retenues",i=>i.retenue],crois:["J'y crois",i=>i.avis==="crois"],doute:["Je n'y crois pas",i=>i.avis==="doute"]};
function rArchives(){ const sc=S.scene,ong=ONGLETS[sc.onglet]?sc.onglet:"tout",conf=peutConfier();
  const li=i=>`<li class="info ${i.retenue?"ret":""}"><div class="small"><span class="mono muted">J${i.j}</span>${i.lu?"":` <span class="pill ok">nouveau</span>`} ${esc(i.texte)}</div>
    <div class="small muted">Source : ${esc(i.source)}${i.sk&&S.muets[i.sk]?" · ne vous parle plus":""}</div>
    <div class="row small"><button class="pill ${i.retenue?"ok":""}" data-a="iret-${i.id}">${i.retenue?"☑ Retenue":"☐ Retenir"}</button><button class="pill ${i.avis==="crois"?"ok":""}" data-a="iavis-crois-${i.id}">J'y crois</button><button class="pill ${i.avis==="doute"?"bad":""}" data-a="iavis-doute-${i.id}">Je n'y crois pas</button>${conf?`<button class="pill steel" data-a="iconf-${i.id}">Confier…</button>`:""}</div>
    <input class="champ" data-note="${i.id}" value="${escA(i.note||"")}" placeholder="Votre note…" maxlength="200"></li>`;
  const groupes=Object.keys(SUJETS).map(k=>{ const l=S.infos.filter(i=>i.sujet===k&&ONGLETS[ong][1](i)); return l.length?`<h3 class="sujet">${SUJETS[k]}</h3><ul class="plain">${l.slice().reverse().map(li).join("")}</ul>`:""; }).join("");
  const persoH=ong==="perso"?((S.perso||[]).length?`<ul class="plain">${S.perso.slice().reverse().map(p=>`<li class="info"><div class="small"><span class="mono muted">J${p.j}</span> ${esc(p.t)}</div></li>`).join("")}</ul>`:'<p class="muted">Ce que vous vivez vous-même s\'inscrira ici.</p>'):"";
  return `<div class="card"><div class="eyebrow">Vos archives · ${S.infos.length} information(s), ${S.infos.filter(i=>i.retenue).length} retenue(s)</div><h2>Ce que vous savez, ou croyez savoir</h2>
  <p class="small muted">Le héros consigne ce qu'il entend. À vous de juger ce qui compte et ce que vous croyez. Retenir une information ne la rend pas vraie.${conf?"":" (On ne confie rien en plein milieu d'une action : revenez-y depuis le village.)"}</p>
  <div class="row">${Object.keys(ONGLETS).map(k=>`<button class="pill ${ong===k?"ok":""}" data-a="arch-tab-${k}">${ONGLETS[k][0]} (${k==="perso"?(S.perso||[]).length:k==="dossiers"?pieces().length:S.infos.filter(ONGLETS[k][1]).length})</button>`).join("")}<button class="btn ghost" data-a="arch-retour">Revenir</button></div>
  ${ong==="dossiers"?rDossiers():ong==="perso"?persoH:(groupes||'<p class="muted">Rien à afficher.</p>')}</div>`; }
function rConfier(){ const sc=S.scene,i=S.infos.find(x=>x.id===sc.info),deja=S.dernConf===S.jour,citer=!!(sc.citer&&i.sk);
  const qui=CONFIDENTS.map(k=>{ let off=false;
    if(k===i.sk) off="C'est de là que vous le tenez.";
    else if(k==="orsan"&&orsanAbsent()&&!destitue()) off=suspendu()?"Orsan est suspendu le temps de l'enquête.":"Orsan est en mission.";
    else if(S.muets[k]) off=Maj(NOMS_P[k])+" ne vous adresse plus la parole.";
    else if(S.garnison[k]==="parti") off="Démis par Orsan.";
    else if(k==="aubergiste"&&ferme("aubergiste")) off="L'auberge est fermée.";
    else if(deja) off="Une confidence par jour : laissez à chacun le temps de réagir.";
    return actBtn("conf-"+k,"Le confier "+aNom(k),citer?"En nommant "+NOMS_P[i.sk]+".":"Sans dire d'où vous le tenez.","sans temps",off); }).join("");
  return `<div class="card"><div class="eyebrow">Archives · confier une information</div><h2>À qui le dire ?</h2>
  <p class="small">${i.texte.startsWith("«")?esc(i.texte):"« "+esc(i.texte)+" »"}</p><p class="small muted">Source : ${esc(i.source)}</p>
  <div class="row"><button class="pill ${citer?"ok":""}" data-a="conf-citer" ${i.sk?"":"disabled"}>${citer?"☑":"☐"} Nommer ma source</button><span class="small muted">${i.sk?"Nommer "+NOMS_P[i.sk]+" peut inviter l'autre à vous en dire plus… ou mettre "+NOMS_P[i.sk]+" en danger.":"Pas de source à protéger : rumeur ou observation."}</span></div>
  <div class="acts">${qui}${PIECES_ORSAN.concat(["orsan-confirme","orsan-reconnu","orsan-present","orsan-faux"]).includes(i.id)?actBtn("conf-academie","Saisir l'Académie","Vous joignez au pli tout ce que vous croyez vrai sur Orsan. Trois jours d'enquête, Orsan suspendu.","risqué",academieOff()||(deja?"Une confidence par jour : laissez à chacun le temps de réagir.":false)):""}${actBtn("archives","Revenir aux archives","","sans temps")}</div></div>`; }
// Varek vaincu reste libre de refuser. L'arrestation s'impose ; l'armistice et le témoignage demandent son accord.
// Le doctrinal cède au respect ; le despote cède au respect ou à la crainte.
const REFUS_VAREK={
  paix:()=>doctrinal()?"« Un armistice ? Vous parlez comme leurs proclamations. Je ne signe rien avec l'Académie, ni avec ses messagers. »":"« L'exil, sur votre parole ? » Il rit. « Je reviendrai avant la fonte des neiges. » Orsan refuse de le relâcher sur une promesse.",
  rupture:()=>"« Témoigner, à côté d'Orsan ? Pour que vous puissiez dire que justice est faite ? » Il secoue la tête. Il ne vous fait pas assez confiance pour ça."};
function accepteVarek(k){ const V=S.varek; if(k==="paix") return doctrinal()?V.respect>=0:(V.respect>=0||V.crainte); if(k==="rupture") return doctrinal()?V.respect>=1:true; return true; }
function verdict(k){ const sc=S.scene;
  if(k==="arret") return commencerEpilogue("prison"); if(k==="libre") return commencerEpilogue("libre"); if(k==="tuer") return aller({t:"grace",prev:sc});
  if(k!=="arret"&&!accepteVarek(k)){ sc.refus=sc.refus||{}; sc.refus[k]=true; sc.refusTexte=REFUS_VAREK[k](); return; }
  if(k==="arret")finir("victoire");else if(k==="rupture")finir(doctrinal()?"temoignage":"verite");else finir(doctrinal()?"armistice":"exil");aller({t:"fin"});}
// A : l'issue exceptionnelle demande un vrai recoupement, pas la seule possession de la confidence.
// Il faut avoir jugé la confidence crédible ET avoir correctement jugé la proclamation qu'elle complète ou contredit.
function recoupeVarek(){ const c=S.infos.find(i=>i.id==="confidence"), p=S.infos.find(i=>i.id==="proclamation");
  return !!(c&&c.avis==="crois"&&p&&p.avis&&(p.avis==="crois")===p.vrai); }

// ---------- AFFICHAGE ----------
const $=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[m])), escA=s=>esc(s).replace(/"/g,"&quot;");
const fr=x=>String(x).replace(".",",");
const pc=(a,b)=>Math.round(clamp(a/b,0,1)*100);
const renomNom=r=>r>=80?"Redouté":r>=55?"On parle de vous":r>=30?"On murmure":"Inconnu";
const opNom=o=>o>=2?"Respect":o===1?"Considération":o===0?"Indifférence":o===-1?"Crainte, ou rancune":"Hostile";
const mefNom=["Confiant : il ne vous prend pas au sérieux","Méfiant : il dort moins bien","Sur ses gardes : il se battra sérieusement","EN COLÈRE : il vous traque"];
const coutRenom=n=>{ const av=S.renom+S.route; return "renom +"+n+(SEUILS.some(x=>av<x&&av+n>=x)?" · alerte Varek":""); };
function palierTexte(){ const st=S.varek.stage; if(st>=3) return "Votre renom ne peut plus renforcer Varek. Il s'endurcit encore avec le temps et à chaque otage repris, jusqu'au niveau 45.";
  const seuil=SEUILS[st-S.varek.direct]; const nv=varekNiv()+4;
  if(seuil===undefined) return "";
  if(S.renom>=seuil) return `Votre renom a dépassé ${seuil} : Varek sera niveau ${nv} demain matin.`;
  return `Prochain palier de renom à ${seuil} : encore ${seuil-S.renom} et Varek passe niveau ${nv}.`+(S.renom+S.route>=seuil?' <span class="pill mid">franchi demain matin</span>':""); }
function foretTexte(){ const F=S.foret;
  if(F.adoube) return "<b>Adoubé</b> : le Vieux Gris a plié devant vous. Les bêtes vous abordent diminuées.";
  if(F.meute) return "<b>Protégé de la meute</b> : elle combat à vos côtés.";
  const n=Math.min(F.crainte,FORET_SEUIL);
  return `Crainte <b>${n} / ${FORET_SEUIL}</b> · ${foretAmie()?"les bêtes savent que vous épargnez":"les bêtes ne vous connaissent que par le sang"}.`
    +(n>=FORET_SEUIL&&!F.evt?" Quelqu'un vous attend dans les bois.":` À ${FORET_SEUIL}, ${foretAmie()?"la meute viendra chercher votre alliance":"le chef de meute viendra vous traquer"}.`); }
const actBtn=(a,t,d,c,off)=>`<button class="act" data-a="${a}" ${off?"disabled":""}><span class="t">${t}</span><span class="c">${c||""}</span><span class="d">${off&&off!==true?off:d}</span></button>`;

function rClock(){ let d=""; for(let i=1;i<=JOURS;i++) d+=`<i class="${i<S.jour?"past":i===S.jour?"cur":""}"></i>`;
  $("#clock").innerHTML=`<span>${S.post?`Après la bataille · jour <b>${S.jour}</b> · encore ${Math.max(0,S.post.fin-S.jour)} j`:`Jour <b>${Math.min(S.jour,JOURS)}</b> / ${JOURS}`} · <b>${S.moment?"nuit":"jour"}</b></span><span class="days" title="Varek décidera au matin du jour 36">${d}</span>`;
  $("#mini").innerHTML=S.origine?`<span>Niv. <b>${S.niv}</b></span><span>PV <b>${S.pv}/${pvMax()}</b></span><span>Renom <b>${S.renom}</b></span><span>Or <b>${S.or||0}</b></span><span>Varek <b>${S.varek.vu<0?"?":S.varek.vuNiv}</b></span>`:"";
  document.body.classList.toggle("nuit",S.moment===1); }

function rFiche(){ const t=S.tech,o=S.obj; let ac="";
  if(!S.origine){ $("#fiche").innerHTML=`<div class="eyebrow">Votre personnage</div><p class="small muted">Choisissez d'abord d'où vous venez.</p>`; return; }
  if(t.garde) ac+=`<li class="item guilde"><b>Garde ferme</b> · académie<br><span class="muted">Bloque 70 %, riposte ×2,5. Geste codifié : vite lu.</span></li>`;
  if(t.gardeApprise) ac+=`<li class="item nuit"><b>Garde apprise</b> · cour d'armes, la nuit<br><span class="muted">Bloque 70 %, riposte ×2,5. Lu moins vite.</span></li>`;
  if(S.dragon.faible) ac+=`<li class="item rare"><b>L'écaille fendue</b> · savoir<br><span class="muted">Vos coups ignorent la défense du dragon.</span></li>`;
  if(t.peau) ac+=`<li class="item rare"><b>Peau durcie</b> · technique<br><span class="muted">Tous les dégâts subis −25 %.</span></li>`;
  if(t.instinct) ac+=`<li class="item rare"><b>Instinct du chasseur</b> · technique<br><span class="muted">Garde adverse lue d'emblée.</span></li>`;
  if(t.pas) ac+=`<li class="item rare"><b>Pas du traqueur</b> · technique<br><span class="muted">Esquive +15 %.</span></li>`;
  if(t.braise) ac+=`<li class="item rare"><b>Souffle de braise</b> · technique<br><span class="muted">Une fois par combat : ×2,5, ignore la défense.</span></li>`;
  if(o.cuirasse) ac+=`<li class="item rare"><b>Cuirasse d'écaille${o.cuirasse>1?" renforcée":""}</b> · objet<br><span class="muted">Défense +${[0,12,18][Math.min(2,o.cuirasse)]}, flammes atténuées.</span></li>`;
  if(o.plastron) ac+=`<li class="item rare"><b>Plastron de rang S</b> · forgé par Ivan<br><span class="muted">Défense +26, coups du dragon −28 %. Remplace la cuirasse quand il protège mieux.</span></li>`;
  if(o.croc) ac+=`<li class="item rare"><b>Croc de dragon</b> · objet<br><span class="muted">Attaque +10.</span></li>`;
  if(o.griffe) ac+=`<li class="item rare"><b>Griffe de dragon</b> · objet<br><span class="muted">Attaque +8.</span></li>`;
  if(o.oeil) ac+=`<li class="item rare"><b>Œil de dragon</b> · pendentif<br><span class="muted">Intimide : les adversaires frappent 15 % moins fort.</span></li>`;
  if(o.coeur) ac+=`<li class="item rare"><b>Écaille-cœur</b> · don du dragon<br><span class="muted">Une fois par combat, le coup fatal vous laisse à 1 PV.</span></li>`;
  const gib=Object.keys(METS).filter(k=>S.gibier[k]>0).map(k=>S.gibier[k]+" "+METS[k].nom);
  if(gib.length) ac+=`<li class="item"><b>Gibier</b><br><span class="muted">${gib.join(", ")}. À porter au dragon, s'il vous y autorise.</span></li>`;
  { const ml=(acad()?["bons","nuit"]:["bois","crocs","carapace","nuit"]).filter(k=>S.mat[k]>0).map(k=>S.mat[k]+" "+MATS[k]), pl=Object.keys(PLANTES).filter(k=>S.plantes[k]>0).map(k=>S.plantes[k]+" "+PLANTES[k]), rl=Object.keys(REMEDES).filter(k=>S.remedes[k]>0).map(k=>S.remedes[k]+" "+REMEDES[k].nom.toLowerCase());
    if(ml.length) ac+=`<li class="item"><b>Pour le forgeron</b><br><span class="muted">${ml.join(", ")}</span></li>`;
    if(pl.length) ac+=`<li class="item"><b>Pour Hilda</b><br><span class="muted">${pl.join(", ")}</span></li>`;
    if(rl.length) ac+=`<li class="item"><b>Remèdes</b><br><span class="muted">${rl.join(", ")}${S.prep.onguent?" · onguent sur la lame":""}${S.prep.infusion?" · infusion bue":""}</span></li>`; }
  if(o.dette) ac+=`<li class="item rare"><b>Dette du dragon</b> · pacte<br><span class="muted">Il ne combattra pas : son ombre passera sur Varek, et la peur fera le reste.</span></li>`;
  if(t.pasNuit) ac+=`<li class="item nuit"><b>Pas du Veilleur</b> · ${morghalNomme()?"Morghal":"la créature aux bois noirs"}<br><span class="muted">Esquive +12 %.</span></li>`;
   if(t.langueDraconique) ac+=`<li class="item rare"><b>Écoute des Cendres</b> · dragon<br><span class="muted">Comprendre Azharel, ses souvenirs et ses avertissements.</span></li>`;
   if(o.lameNuit) ac+=`<li class="item rare"><b>Lame de nuit</b> · Ivan<br><span class="muted">Attaque +6.</span></li>`;
   if(o.venin) ac+=`<li class="item rare"><b>Lame venimeuse</b> · objet<br><span class="muted">Attaque +6.</span></li>`;
  if(o.ecailles) ac+=`<li class="item rare"><b>${o.ecailles} écaille${o.ecailles>1?"s":""} brute${o.ecailles>1?"s":""}</b><br><span class="muted">À faire forger au village.</span></li>`;
  if(S.herbes) ac+=`<li class="item"><b>${S.herbes} herbe${S.herbes>1?"s":""} d'Hilda</b><br><span class="muted">Protège de l'eau du marais, soigne un loup.</span></li>`;
  if(S.varek.faille) ac+=`<li class="item rare"><b>Les rondes du fort</b> · savoir<br><span class="muted">Sentinelles et pièges de Varek sans effet.</span></li>`;
  if(S.motivation) ac+=`<li class="item nuit"><b>Devenir digne du dragon</b> · motivation<br><span class="muted">Expérience +15 %.</span></li>`;
  const tr=Object.keys(TRAITS).map(k=>`<span title="${TDESC[k]}">${TRAITS[k]}</span><span class="pips">${[0,1,2].map(i=>`<i class="${i<tl(k)?"on":""}"></i>`).join("")}</span>`).join("");
  const al=[S.rival.allie&&RIVAL[S.origine].nom,S.loup.allie&&"le loup cendré",S.foret.meute&&"la meute"].concat(S.betes.map(b=>b.nom.toLowerCase())).filter(Boolean);
  const pP=persev();
  $("#fiche").innerHTML=`
    <div><div class="eyebrow">${acad()?"Académicien · rang "+RANGS[S.rang].k:"Aventurier"+(S.mentor?" · garanti par un mentor":"")}</div>
      <div class="niv"><b>${S.niv}</b><span class="muted">niveau</span>${S.blessure?`<span class="pill bad">blessé · ${durTxt(S.blessure)}</span>`:""}${pP?`<span class="pill mid">à bout · XP +${pP} %</span>`:""}</div></div>
    <div class="gauge"><div class="lab"><span>Expérience${S.motivation?" (+15 %)":""}</span><span class="mono">${S.xp} / ${xpNeed(S.niv)}</span></div><div class="bar"><i style="width:${pc(S.xp,xpNeed(S.niv))}%"></i></div></div>
    <div class="gauge"><div class="lab"><span>Points de vie</span><span class="mono">${S.pv} / ${pvMax()}</span></div><div class="bar pv"><i style="width:${pc(S.pv,pvMax())}%"></i></div></div>
    <div class="stats">
      <div class="stat"><b>${attJ()}</b><span>Attaque${S.blessure?" (−20 %)":""}</span></div>
      <div class="stat"><b>${defJ()}</b><span>Défense</span></div>
      <div class="stat"><b>${S.evasion} / 5</b><span>Évasion</span></div>
      <div class="stat"><b>${S.stats.guilde} · ${S.stats.chasse} · ${S.stats.dragon}</b><span>Guilde · bois · dragon</span></div>
    </div>
    <div><div class="eyebrow" style="margin-bottom:6px">Armes</div><ul class="plain">${Object.keys(ARMES).filter(w=>S.armes[w]>=0).map(w=>`<li class="item ${w===S.arme?"rare":""}"><b>${ARMES[w].nom} de rang ${RANGS_ARME[S.armes[w]]}</b>${w===S.arme?" · en main":""} · dextérité ${dextR(w)} / 3${affinite(w)?" · affinité":""}<br><span class="muted">${ARMES[w].desc}</span>${w!==S.arme&&S.scene.t!=="combat"?`<br><button class="btn ghost" style="padding:3px 10px;margin-top:4px;font-size:.8rem" data-a="equiper-${w}">Prendre en main</button>`:""}</li>`).join("")}</ul></div>
    <div><div class="eyebrow" style="margin-bottom:6px">Ce que votre vécu a forgé</div><div class="traits">${tr}</div>
      <p class="small muted" style="margin-top:4px">${acad()?"De jour, l'académie encadre vos gestes : vos traits n'y grandissent qu'à moitié. La nuit, ils grandissent pleinement.":"Vos traits grandissent avec ce que vous vivez."}</p></div>
    ${al.length?`<p class="small">Alliés : <b>${al.join(", ")}</b></p>`:""}
    <div><div class="eyebrow" style="margin-bottom:6px">Ce que vous avez acquis</div>
      ${ac?`<ul class="plain">${ac}</ul>`:`<p class="small muted">Rien encore.</p>`}</div>`; }

function rMonde(){ const D=S.dragon,V=S.varek,R=S.rival,F=S.foret; let prev="";
  if(D.mort) prev="Mort.";
  else if(D.pacte) prev="Il ne vous combattra plus.";
  else if(D.rythme) prev=`Aujourd'hui : ${ETATS[etatDragon(S.jour,0)].toLowerCase()} le jour, ${ETATS[etatDragon(S.jour,1)].toLowerCase()} la nuit.<br>Demain : ${ETATS[etatDragon(S.jour+1,0)].toLowerCase()} le jour.`;
  else prev="Vous ne connaissez pas encore son rythme. Il faut l'avoir vu dans trois états différents.";
  const vk=V.vu<0?`<dd>Vous ne l'avez jamais vu. Les rumeurs vous diront s'il se prépare.</dd>`:
    `<dd>Niveau ${V.vuNiv} lors de votre dernière visite. ${VAREK[V.vu].prep}${V.vu<V.stage?" <span class='pill mid'>il a changé depuis</span>":""}${V.connu?`<br><span class="small">Il vous a vu combattre : il prépare une réponse à votre façon de ${({def:"vous couvrir",att:"attaquer",esq:"esquiver"}[V.connu])}.</span>`:""}</dd>`;
  const rv=R.vu?`<dt>${RIVAL[S.origine].nom}</dt><dd>${RIVAL[S.origine].qui}${acad()?(R.allie?(S.feuVert?", autorisé par Orsan":", non reconnu par la guilde"):""):", rang "+["B","A","S"][selenaRang()]+(selenaRang()?" (la guilde la croit B)":"")} · <b>${opNom(R.op)}</b>${R.allie?' <span class="pill ok">allié</span>':""}${R.mepris?'<br><span class="small">Il vous méprise : sa garde sera basse.</span>':""}${R.jmepris?'<br><span class="small">Vous le sous-estimez : votre garde sera basse.</span>':""}</dd>`:"";
  const reco=Object.keys(S.reco).filter(k=>S.reco[k]);
  const fo=F.crainte>0||F.merci>0||F.meute||F.adoube?`<dt>Forêt</dt><dd class="small">${foretTexte()}</dd>`:"";
   const G=S.garnison, estime=defenseVillage()>=menaceSelonOrsan();
   const defense=`<dt>Guilde</dt><dd>${destitue()?"Commandant Morvan · rang A ("+(orsanAbsent()?"en mission":"présent")+"). Orsan · rang S, démis, toujours à Valdren.":"Orsan · rang S ("+(suspendu()?"suspendu":orsanAbsent()?"en mission":"présent")+")."} ${ADJ.map(k=>SUSPECTS[k].Nom+" : "+(G[k]==="parti"?"démis":"rang "+G[k])).join(" ; ")}.<br>Défense du Gué : ${defenseVillage()} · fortifications ${G.fortif}/3.<br><span class="small muted">${destitue()?"Morvan juge la défense selon le règlement. Orsan, lui, la juge "+(estime?"tenable":"trop mince")+", et le dit.":G.conseil?"Orsan juge la défense "+(estime?"suffisante":"insuffisante")+" face à ce qu'il sait de Varek.":"Rencontrez Orsan pour connaître son estimation."}</span></dd>${V.milice?`<dt>Milice</dt><dd class="small">Renforcée de +${V.milice}/6 par la forge d'Ivan.</dd>`:""}`;
   $("#monde").innerHTML=`
    <div><div class="eyebrow">Ce que le monde sait de vous</div>
      <div class="gauge" style="margin-top:6px"><div class="lab"><span><b>${renomNom(S.renom)}</b></span><span class="mono">${S.renom} / 100</span></div>
      <div class="bar renom"><i style="width:${S.renom}%"></i>${SEUILS.map(s=>`<span class="tick" style="left:${s}%"></span>`).join("")}</div></div>
      <p class="small" style="margin-top:6px">${palierTexte()}</p>
      <p class="small muted" style="margin-top:4px">${S.route?`Rumeurs en route : ${S.route>0?"+":""}${S.route} demain matin. `:""}Varek réagit à ce qu'il sait : votre renom, ce qu'il a vu de ses yeux, les otages qu'on lui reprend. Au dernier matin, il se présentera devant la Guilde, quoi qu'il arrive : la défense du Gué décide des forces qui l'atteignent, votre renom de ce à quoi il s'attend. À partir du jour ${J_ASSAUT}, vous pouvez aussi porter la guerre à son fort.</p></div>
    <dl class="kv">${defense}<dt>Varek</dt>${vk}
      <dt>Dragon</dt><dd>${D.mort?"Mort.":D.pacte?(D.partenaire?"Votre partenaire.":"Lié à vous par un pacte."+(acad()?" Non-agression seulement.":" Lien : "+D.lien+".")):`Niveau 150 · ${pc(D.pv,DRAGON.pvMax)} % de ses forces<br><span class="pill wrap ${D.mefiance>=3?"bad":D.mefiance?"mid":"ok"}">${mefNom[D.mefiance]}</span>${D.agressions?`<br><span class="small" style="color:var(--bad)">Blessé ${D.agressions} fois sans pacte. À 3, il descend sur Valdren.</span>`:""}${D.soins?`<br><span class="small">Soigné ${D.soins} fois.${D.confiance?" Il vous attend.":""}</span>`:""}`}</dd>
      <dt>Rythme</dt><dd class="small">${prev}</dd>${fo}${rv}
      ${V.captifs.length?`<dt>Otages</dt><dd class="small" style="color:var(--bad)">Au fort : ${V.captifs.map(k=>OTAGES[k]).join(", ")}.</dd>`:V.repris?`<dt>Otages</dt><dd class="small">${V.repris} repris à Varek.</dd>`:""}
      ${reco.length?`<dt>Ont vu vos efforts</dt><dd class="small">${reco.map(k=>({forgeron:"le forgeron",guerisseuse:"Hilda",aubergiste:"Mathurin"}[k])).join(", ")}</dd>`:""}</dl>
    <div class="journal"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="eyebrow">Rumeurs et journal</span>${S.origine&&!S.fin?`<button class="lnk" data-a="archives">Archives · ${S.infos.length}</button>`:""}</div>
      <ul class="plain scroll">${S.log.map(l=>`<li class="${l.c}"><small>J${l.j}</small>${esc(l.t)}</li>`).join("")}</ul></div>`; }

function rOrigine(){ return `<div class="card gold"><h2>Trente-cinq jours avant l’offensive</h2>
  <p>Vous êtes niveau 10. Varek, ancien académicien, commence niveau 22. Sa milice, ses rencontres et son expérience peuvent le conduire jusqu'au niveau 45. Pourquoi il a rompu avec l'Académie, et ce qu'il est vraiment, personne ne vous le dira d'emblée.</p>
  <p>Varek combat l’Académie et ses Guildes. Ivan ou Hilda risquent d’être interceptés hors des murs lorsque la garnison est dégarnie. Orsan, chef de Guilde de rang S, et ses adjoints de rang A sont de véritables protecteurs. Ils progresseront au fil des jours.</p>
  <p>Au jour 36, la force de Varek, votre réputation et la défense du village décideront de son prochain mouvement. Une bataille finale se déroule en plusieurs phases, pas en duel isolé.</p>
  <p>Chaque journée compte deux moments, le jour et la nuit. Ce que vous faites en public voyage par la rumeur, et Varek écoute. La nuit, on peut sortir de son rôle, mais quelqu'un voit toujours, ou presque.</p>
  <p>Ce que vous apprenez s'archive : rumeurs, proclamations, confidences. Toutes ne sont pas vraies. Vous pouvez ne jamais ouvrir vos archives et finir l'aventure, ou vous en servir pour la comprendre.</p>
  <p class="small muted">Gagner à bout de forces rapporte plus d'expérience (jusqu'à +25 % sous 35 % de PV). Tomber coûte une blessure : une demi-journée face à un loup ou en contrat de rang C, une journée face à un ours ou un brigand, une journée et demie face au dragon.</p>
  <p><b>D'où venez-vous ?</b></p>
  <div class="origines">
    <button class="origine" data-a="orig-acad"><b>Académicien</b><span>Sorti de l'académie, inscrit à la guilde. Des contrats de rang C à S, une Garde ferme au 4ᵉ contrat, les leçons du capitaine Orsan dès le rang B. Mais vos gestes sont codifiés, donc lisibles. Les bois et la Crête vous sont interdits : vous n'y irez que la nuit. Au village, un seul animal toléré : un loup. Et Varek est une mission de rang S, qu'on ne confie pas à qui vient seul.</span></button>
    <button class="origine" data-a="orig-aven"><b>Aventurier</b><span>Personne ne vous a appris. Les bois et la Crête sont à vous, de jour comme de nuit. Vos traits grandissent avec chaque blessure et chaque réussite. Loups, ours et meute vous suivent partout. La guilde ne vous confie que les rangs C et B, sauf si un haut gradé se porte garant de vous. Rien ne vous interdit de monter au fort.</span></button>
  </div>${rBanc()}</div>`; }
function rBanc(){ if(!BANC.ouvert) return `<button class="lnk" data-a="banc">Mode banc d'essai (pour les testeurs)</button>`;
  const opt=(k,v,l)=>`<button class="pill ${BANC[k]===v?"ok":""}" data-a="banc-${k}-${v}">${l}</button>`;
  return `<div class="card"><div class="eyebrow">Mode banc d'essai</div>
  <p class="small muted">Pour vérifier chaque scénario. En partie normale, laissez tout « au hasard » : le joueur ne connaît ni le profil de Varek ni l'informateur.</p>
  <div class="row small"><b>Profil de Varek</b>${opt("doctrine","aleatoire","au hasard")}${opt("doctrine","injustice","Varek le vengeur")}${opt("doctrine","domination","Varek le sanguinaire")}</div>
  <div class="row small"><b>Informateur</b>${opt("espion","aleatoire","au hasard")}${Object.keys(SUSPECTS).map(k=>opt("espion",k,SUSPECTS[k].nom)).join("")}</div>
  <div class="row small"><b>Profil pur (test)</b>${opt("profil","aucun","aucun")}${opt("profil","force","Force")}${opt("profil","ruse","Ruse")}${opt("profil","alliance","Alliance")}<span class="muted">Réservé au banc : limite les méthodes à celles du profil, sans figer de classe.</span></div>
  <div class="row small"><b>Graine</b><input class="champ" style="max-width:150px" data-banc="graine" value="${escA(BANC.graine)}" placeholder="vide = nouvelle" maxlength="12"><span class="muted">Même graine, même configuration : profil, informateur, missions d'Orsan.</span></div>
  <button class="lnk" data-a="banc">Refermer</button></div>`; }

function rCarte(){ if(!S.origine) return rOrigine();
  const D=S.dragon,nuit=S.moment===1,bas=S.pv<pvMax()*.45; let h="";
  if(D.mefiance>=3&&!D.mort) h+=`<div class="warn"><b>Le dragon est en colère.</b> Il vous attend. Si vous tombez dans l'antre maintenant, la partie s'arrête. Il se calme après trois jours sans vous voir.</div>`;
  h+=bandeauxArc(); h+=carteBram(); h+=carteYsolde(); h+=carteEnquete(); h+=carteAgent(); h+=carteVarekNuit();
  if(S.varek.captifs.length) h+=`<div class="warn"><b>Varek tient ${S.varek.captifs.map(k=>OTAGES[k]).join(" et ")}.</b> ${pris("forgeron")?"La forge est froide. ":""}${pris("guerisseuse")?"Personne ne soigne plus. ":""}${pris("aubergiste")?"L'auberge ne repose qu'à moitié. ":""}Montez au fort pour les reprendre.</div>`;
  { const bl=Object.keys(OTAGES).filter(k=>!pris(k)&&S.village[k]>=S.jour&&!S.menace[k]);
    if(bl.length) h+=`<div class="warn"><b>Le dragon est descendu sur le village.</b> ${bl.map(k=>OTAGES[k]+" est alité jusqu'au jour "+S.village[k]).join(", ")}. Conséquence de vos blessures répétées, sans pacte.</div>`; }
  if(bas) h+=`<div class="warn" style="border-color:var(--mid);background:#2a2410">Vous êtes mal en point (${S.pv} PV). Un combat gagné dans cet état rapporte ${persev()?"+"+persev()+" % d'expérience":"un peu plus d'expérience sous 35 % de PV"}, mais une chute coûte une blessure.</div>`;
  const ec=S.obj.ecailles>0&&S.obj.cuirasse<2, ecOff=ferme("forgeron")?"Ivan est "+fermeTxt("forgeron")+".":ec?false:(S.obj.cuirasse>=2?"Votre cuirasse ne peut plus être renforcée.":"Il vous faut une écaille de dragon.");
  let contrats="";
  if(!nuit) RANGS.forEach((R,r)=>{ const niv=Math.max(6,S.niv+R.d); let off=false;
    if(r>rangMax()) off=acad()?false:"Réservé aux diplômés. Seul un haut gradé pourrait se porter garant de vous.";
    if(!off&&r>S.rang) off=`Pas encore : deux contrats de rang ${RANGS[S.rang].k} réussis vous feront promouvoir (${S.parRang[S.rang]} / 2).`;
    if(!off&&r===3&&!soutien()) off="Plafond de verre : la guilde ne confie pas le rang S à qui vient seul. Il vous faut un allié, ou 40 de renom pour qu'on vous donne une escouade.";
    if(r>S.rang+1) return;
    contrats+=actBtn("mission-"+r,`Contrat de rang ${R.k}`,`Un adversaire de niveau ${niv}${r===3?", plus robuste que tout ce que la guilde propose":""}. ${R.style==="brut"?"Une bête : brutale, prévisible.":R.style==="codifie"?"Un combattant formé : des gestes codifiés, une vraie garde.":"Un adversaire rusé : feintes et brise-garde."}${acad()&&r===S.rang&&S.stats.guilde<4?" Garde ferme au 4ᵉ contrat ("+S.stats.guilde+" / 4).":""}${S.nuit.bateau?" Prochaine mission : bateau, moitié de l'expérience.":""}`,coutRenom(R.renom+Math.floor(Math.max(0,S.niv-18)/2)),off); });
  const entrOff=acad()&&S.nuit.interdictionEntr>0?"Sanction : entraînement interdit encore "+S.nuit.interdictionEntr+" jour(s).":false;
  h+=`<div class="lieu village"><div><div class="eyebrow">${nuit?"La nuit · peu de témoins":"Sûr · public"}</div><h3>Village de Valdren</h3></div><div class="acts">
    ${actBtn("archives","Consulter vos archives",S.infos.length+" information"+(S.infos.length>1?"s":"")+" recueillie"+(S.infos.length>1?"s":"")+". Retenir, annoter, confier à quelqu'un.","sans temps")}
    ${nuit?"":contrats||""}
    ${destitue()?actBtn("orsan-visite","Passer à la Guilde","Le commandant Morvan y commande désormais. Orsan, démis, s'y montre encore.",""):actBtn("orsan-visite","Rencontrer Orsan et ses adjoints","Le chef de Guilde est un rang S, mais il n’est pas le plus haut gradé de l’Académie. Comprendre les défenses et l’histoire de Varek.","",orsanAbsent()?(suspendu()?"Orsan est suspendu le temps de l'enquête. Un inspecteur tient la Guilde.":"Orsan est en mission. Ses adjoints assurent la garde."):false)}
     ${actBtn("boutique","Entrer chez Odile","La boutique : armes, flèches, et ce qu'on y raconte. Vous avez "+(S.or||0)+" or.","sans temps")}${btnEcouter("aubergiste")}${actBtn("repos","Dormir à l'auberge du Gué",ferme("aubergiste")?"Sans Mathurin, vous ne remontez qu'à 60 % de vos points de vie.":"Tous vos points de vie reviennent.","sans témoin")}
    ${nuit?actBtn("entrainer","S'entraîner en cachette",acad()?"Seul, sans dormir : volonté et ténacité grandissent, un peu d'expérience. Les artisans de l'aube voient parfois vos efforts.":"Dans la cour d'armes réservée aux diplômés. Volonté, et la Garde apprise à la 2ᵉ nuit. Un haut gradé peut vous surprendre : cellule, ou mentor.","fatigue −10 % PV",entrOff):""}
    ${nuit?"":actBtn("ilva","Voir Hilda la guérisseuse","Soigne la blessure, rend la moitié des PV, et deux herbes contre l'eau du marais.","sans témoin",ferme("guerisseuse")?"Hilda est "+(pris("guerisseuse")?"prisonnière au fort":"blessée par le dragon, alitée jusqu'au jour "+S.village.guerisseuse)+".":false)}
    ${!nuit&&S.mentor&&S.orsan<2?actBtn("lecon","Leçon du capitaine Orsan",S.orsan===0?"Lecture d'école : lire d'emblée la garde de tout combattant formé, Varek compris.":"Contre-feinte : votre couverture ne sera plus trompée par les feintes.","une matinée",orsanAbsent()?"Orsan est absent, en mission de l’Académie.":S.leconJour===S.jour?"Une leçon par jour.":false):""}
    ${nuit?"":actBtn("atelier","Atelier du forgeron : les armes","Faire forger une dague ou un arc, ou améliorer une arme. "+(acad()?"Payé en bons de forge de la guilde, jusqu'à votre rang.":mixte()?"Payé en matériaux de la forêt ou en bons de la Guilde : pour l'éclaireur de la Guilde, Ivan forge un rang plus haut.":"Payé en matériaux de la forêt, jusqu'au rang B sans garant."),"",ferme("forgeron")?"Ivan est "+fermeTxt("forgeron")+".":false)}
    ${nuit?"":actBtn("herbo","Herboristerie d'Hilda : les remèdes","Elle prépare ce que vous lui apportez : plantes des bois, simples ramassés en mission, fleurs de cendre.","",ferme("guerisseuse")?"Hilda n'est pas là.":false)}
    ${nuit?"":["forgeron","guerisseuse"].filter(k=>libre(k)&&!(S.varek.interroge||{})[k]&&!ferme(k)).map(k=>actBtn("interroger-"+k,"Interroger "+(k==="forgeron"?"Ivan":"Hilda")+" sur le fort","Ce qu'on voit d'une cellule : les relèves, les absences, les jours où la garde se relâche.","sans temps")).join("")}
    ${nuit?"":actBtn("forge-pub","Faire forger une écaille au marché","Cuirasse d'écaille en un seul moment. Tout le marché regarde.",coutRenom(25),ecOff)}
    ${actBtn("forge-sec","Faire forger une écaille en secret",`Même cuirasse, volets clos. ${S.reco.forgeron?"Le forgeron vous ouvre avant l'aube : un seul moment.":"Prend deux moments."}`,"sans témoin",ecOff)}
  </div></div>`;
  if(acad()&&S.role){ const L=S.prisonniers||[], D=detenus();
    h+=`<div class="lieu"><div><div class="eyebrow">Lieutenant d'Orsan</div><h3>Les prisonniers de la Guilde</h3></div><p class="small muted">${L.length||D.length?[L.length?L.length+" homme"+(L.length>1?"s":"")+" de Varek":"",D.map(k=>NOM_COURT[k]).join(", ")].filter(Boolean).join(" · "):"Les cellules sont vides pour l'instant. Un homme de Varek capturé y sera conduit."}</p><div class="acts">${actBtn("prison","Descendre aux cellules","Écouter les prisonniers, interroger ceux qu'on y garde.","sans temps")}</div></div>`; }
  if(acad()){
    h+=`<div class="lieu ${nuit?"nuitl":"bois"}"><div><div class="eyebrow">${nuit?"Interdit · de nuit":"Interdit par l'académie"}</div><h3>Hors les murs</h3></div>
      <p class="small muted">${nuit?`Bois profond${S.nuit.sorties>=2&&!S.nuit.interdit?" et Crête de cendre":""}. Les gardes font des rondes : risque d'être surpris ${Math.round(chanceSurpris(false)*100)} %.${S.renom>=40?" Votre renom vous vaudrait un passe-droit.":""}`:"De jour, votre place est au comptoir de la guilde. La nuit, personne ne vous regarde… presque."}</p>
      <div class="acts">${actBtn("sortir","Sortir hors les murs","Vous choisirez où aller une fois dehors.","sanction si surpris",nuit?false:"Seulement la nuit.")}</div></div>`;
    if(S.nuit.interdit) h+=`<div class="lieu dragon"><div><div class="eyebrow">Interdit</div><h3>Crête de cendre</h3></div><p class="small muted">L'académie vous a surpris sur le sentier. La Crête vous est fermée. Il ne vous reste que l'envie d'être digne de ce qui vit là-haut.</p></div>`;
  } else {
    const ss=Object.keys(SECTEURS).map(k=>{ const Z=SECTEURS[k],z=S.secteurs[k];
      return actBtn("sect-"+k,Z.nom,`Un adversaire de niveau ${S.niv+Z.d}. ${Z.risque}${z.v?" Maîtrise des lieux : "+z.m+" / 3.":""}${k==="lisiere"?" Loups et ours peuvent être dominés d'un seul grand coup.":""}${k==="lisiere"&&S.stats.chasse<3?" Instinct du chasseur à la 3ᵉ chasse réussie ("+S.stats.chasse+" / 3).":""}`,coutRenom(1)); }).join("");
    h+=`<div class="lieu bois"><div><div class="eyebrow">Risqué · discret</div><h3>Bois profond</h3></div><p class="small muted">${foretTexte()}</p><div class="acts">${ss}${autoriseCamp()?actBtn("camper","Dormir à la belle étoile","La forêt vous reconnaît. Les animaux veillent ; vous récupérez vos PV, mais perdez le fil des nouvelles de Valdren. Une présence nocturne rôde.","une nuit"):""}</div></div>
    <div class="lieu dragon"><div><div class="eyebrow">Démesuré · rien ne vous l'interdit</div><h3>Crête de cendre</h3></div>
      <p class="small muted">${D.mort?"L'antre est vide pour toujours.":D.pacte?"Le dragon vous y attend : tribut tous les trois jours, mets à lui porter, entraînement.":"Un dragon de niveau 150. Vous verrez son état en arrivant et pourrez encore rebrousser chemin. "+(nuit?"De nuit, personne ne vous verra monter.":"De jour, les bergers vous verront redescendre si vous combattez (renom +6).")}</p>
      <div class="acts">${actBtn("antre","Monter à l'antre du dragon",D.mefiance>=3?"Il est en colère et vous attend.":(D.rythme?"En ce moment : "+ETATS[etatDragon(S.jour,S.moment)].toLowerCase()+".":"Vous ne savez pas dans quel état vous le trouverez."),nuit?"sans témoin":coutRenom(6)+" si combat",D.mort?"Le dragon est mort.":false)}</div></div>`; }
  { const rk=Object.keys(REMEDES).filter(k=>S.remedes[k]>0);
    if(rk.length) h=h+`<div class="lieu"><div><div class="eyebrow">Votre sac</div><h3>Remèdes</h3></div><div class="acts">${rk.map(k=>actBtn("boire-"+k,(k==="onguent"?"Passer sur la lame : ":k==="infusion"?"Boire avant le combat : ":"Prendre : ")+REMEDES[k].nom,REMEDES[k].desc,"×"+S.remedes[k],(k==="onguent"||k==="infusion")&&S.prep[k]?"Déjà prêt pour le prochain combat.":(k==="baume"||k==="tisane")&&S.pv>=pvMax()?"Vous êtes en pleine forme.":false)).join("")}</div></div>`; }
  h+=`<div class="lieu fort"><div><div class="eyebrow">L'objectif</div><h3>Fort de Varek</h3></div>
    <div class="acts">${S.varek.vaincu?`<p class="small muted">Le fort est tombé. Ses palissades ne gardent plus personne.</p>`:raidAujourdhui()?actBtn("raid-participer","Participer au raid de la Guilde","La colonne de "+adjNoms()+" part à l'aube."+(S.role?" Orsan marche avec vous.":" Orsan reste tenir la Guilde."),"bataille"):actBtn("fort","Monter au fort","Vous verrez sa préparation avant de décider. Si vous perdez, il vous capture. S'il vous voit, il se souviendra.","")}</div></div>${carteArc()}`;
  return h; }

function rDehors(){ const D=S.dragon; let b=Object.keys(SECTEURS).map(k=>{ const Z=SECTEURS[k],z=S.secteurs[k];
    return actBtn("sect-"+k,Z.nom,`Un adversaire de niveau ${S.niv+Z.d}. ${Z.risque}${z.v?" Maîtrise : "+z.m+" / 3.":""}`,""); }).join("");
  if(S.nuit.sorties>=2&&(!S.nuit.interdit||(acad()&&S.rang>=3))&&!D.mort) b+=actBtn("crete","Prendre le sentier de la Crête",`La nuit, le dragon dort. Une patrouille de l'académie surveille le sentier : risque ${Math.round(chanceSurpris(true)*100)} %. ${acad()&&S.rang>=3?"Rang S : on ne vous arrêtera pas, mais on parlera.":acad()&&S.rang===2?"Rang A : les gardes ferment les yeux deux fois ("+(S.nuit.prisA||0)+" / 3).":"Surpris, la Crête vous sera interdite pour toujours."}`,"interdit");
   if(autoriseCamp())b+=actBtn("camper","Camper sous les arbres","Les loups et les ours veilleront. "+(S.camp.morghalVu?"Mais "+creatureCourt()+" peut surgir.":"Mais quelque chose rôde dans les bois profonds.")+" Une nuit loin du village.","une nuit");
  b+=actBtn("rentrer","Rentrer sans bruit","La nuit passe.","");
  return `<div class="card night"><div class="eyebrow">Hors les murs · nuit</div><h2>Vous êtes sorti sans être vu</h2>
    <p>Les bois sont noirs. Personne ne vous a appris ce qui vit ici.</p><p class="small muted">${foretTexte()}</p><div class="acts">${b}</div></div>`; }

function rLoup(){ return `<div class="card night"><div class="eyebrow">Lisière des ronces</div><h2>Un loup cendré, pris au piège</h2>
  <p>La patte serrée dans les mâchoires d'un piège de braconnier. Il montre les dents, mais il n'a plus la force de mordre bien fort.${S.loup.soin?" Il vous reconnaît.":""}</p>
  <div class="acts">${actBtn("loup-soin","Le soigner et le nourrir",S.herbes?"Une herbe d'Hilda suffira.":"Sans herbe d'Hilda, il risque de vous mordre.","")}${actBtn("loup-tuer","L'achever","Un peu d'expérience, et c'est fini. La forêt s'en souviendra.","")}${actBtn("loup-laisser","Passer votre chemin","La nuit, ou la journée, passe.","")}</div></div>`; }

function rSoumis(){ const c=S.scene.c;
  return `<div class="card gold"><div class="eyebrow">${c.kind==="guilde"?"Contrat de rang "+RANGS[c.rang].k:SECTEURS[c.secteur].nom} · bête dominée</div><h2>${c.nom} plie devant vous</h2>
  <p>Un seul coup lui a ôté plus de ${Math.round(DOMINE*100)} % de ses forces. Elle se couche, la gorge offerte. Elle ne se battra plus. Ce que vous faites maintenant, la forêt le saura.</p>
  <div class="acts">
    ${actBtn("soumis-lier","L'apprivoiser",`${c.bete==="Loup"?"Un loup":"Un ours"} à vos côtés dans les combats (deux bêtes au plus). Expérience à 80 %.`,"crainte +1 · merci")}
    ${actBtn("soumis-fuir","La laisser partir","Elle portera la nouvelle : un humain l'a tenue à sa merci et l'a laissée vivre. Expérience à 80 %.","crainte +3 · merci")}
    ${actBtn("soumis-tuer","L'achever","Toute l'expérience. Les bêtes ne retiendront que le sang.","crainte +2")}
  </div></div>`; }

function rForet(){ const ami=foretAmie();
  return ami?`<div class="card gold"><div class="eyebrow">Bois profond · la forêt a parlé de vous</div><h2>La meute vient à vous</h2>
    <p>Ils sortent des ronces sans un bruit, une douzaine, et s'arrêtent à dix pas. Au milieu, un loup gris haut comme un poulain. Il ne montre pas les dents. Les bêtes que vous avez épargnées ont parlé pour vous.</p>
    <div class="acts">${actBtn("foret-ok","Accepter leur protection","La meute combattra à vos côtés dans les bois, en contrat et au fort.","")}${actBtn("foret-non","Refuser et passer","Vous ne devez rien à personne. Rien ne change.","")}</div></div>`
  :`<div class="card bad"><div class="eyebrow">Bois profond · la forêt a parlé de vous</div><h2>Le chef de meute vous traque</h2>
    <p>Trop de sang, et personne pour dire que vous savez épargner. Le Vieux Gris est venu régler la question lui-même. Il est plus fort que tout ce que vous avez croisé ici, et il ne se laissera pas dominer d'un coup.</p>
    <p class="small muted">Vaincu, vous finirez sur une civière, pas dans une tombe. Vainqueur, la forêt vous adoubera.</p>
    <div class="acts">${actBtn("foret-face","Lui faire face","Niveau "+(S.niv+5)+", rusé, robuste. Votre meilleure garde lue sera nécessaire.","")}${actBtn("foret-fuir","Rebrousser chemin","Il vous laisse sortir des bois. Il reviendra.","")}</div></div>`; }

function rVeille(){ return `<div class="card night"><div class="eyebrow">Crête de cendre · second soin</div><h2>Il vous laisse panser la plaie</h2>
  <p>Cette fois il ne gronde pas. Il pose la tête sur ses pattes et ferme à demi les yeux. Il est à votre merci, et il le sait. Ce que vous faites maintenant, il s'en souviendra.</p>
  <div class="acts">${actBtn("veille-obs","Rester et l'observer","Vous veillez près de lui. Vous en apprendrez un peu sur sa façon de bouger.","")}${actBtn("veille-partir","Partir sans bruit","Vous le laissez à son repos.","")}${actBtn("veille-att","L'attaquer maintenant","Une trahison. Il entrera en colère : s'il vous abat, la partie s'arrête.","danger de mort")}</div></div>`; }
function rAmi(){ const D=S.dragon,sc=S.scene; let b="";
  Object.keys(METS).forEach(k=>{ if(S.gibier[k]>0) b+=actBtn("offrir-"+k,"Lui porter un "+METS[k].nom,D.vus[k]?(METS[k].eff>0?"Il l'a apprécié la dernière fois.":"Il l'a refusé la dernière fois."):"Vous ne savez pas s'il l'appréciera.","×"+S.gibier[k]); });
  const exoOff=D.lien<=-2?"Il vous tourne le dos.":!D.partenaire&&S.jour<D.indiff?"Il ne vous regarde plus. Revenez à partir du jour "+D.indiff+".":D.exoJour===S.jour?"Une séance par jour.":false;
  b+=actBtn("exo","S'entraîner avec lui",D.partenaire?"Il retient ses flammes. De l'expérience, sans danger de mort.":"Tenez quatre assauts et placez "+4*attJ()+" dégâts en six tours (quatre coups francs : il faut des ripostes, et connaître sa faille) : il vous reconnaîtra Brave et deviendra votre partenaire. Sinon il se désintéressera de vous pendant trois jours.","",exoOff);
  if(!D.parole&&(D.lien>=2||D.soins>=2||D.partenaire))b+=actBtn("ecoute-dragon","Écouter ce que dit le dragon","Une capacité rare : comprendre ses pensées et découvrir son véritable nom.","don de confiance");
   if(D.parole)b+=actBtn("parler-dragon","Communiquer avec Azharel","Il vous transmettra ce qu’il sait de Varek et de la forêt.","");
   b+=actBtn("ami-partir","Redescendre","Le moment passe.","");
  return `<div class="card gold"><div class="withp">${portrait("dragon",D.lien<=-2?"agacement":"indifference")}<div><div class="eyebrow">Crête de cendre · ${D.partenaire?"votre partenaire":"le pacte"}</div><h2>${D.parole?"Azharel, le dragon de la Crête":"Le dragon de la Crête"}</h2></div></div>
    <p>${esc(sc.msg)}</p>
    <p class="small muted">Autour de l'antre : des carapaces de crapauds-boucliers, des mues de guivre, et des os bien trop gros pour un cerf. Aucune trace de loup ni d'ours. Lien : ${D.lien} · prochain tribut : ${D.lien<=-2?"aucun tant qu'il est offensé":S.jour>=D.tributJour?"aujourd'hui":"jour "+D.tributJour}.</p>
    <div class="acts">${b}</div></div>`; }
function rRival(){ const R=S.rival,o=RIVAL[S.origine],force=R.op<=-2;
  return `<div class="card night"><div class="withp">${portrait(rivalKey(),humeurRival())}<div><div class="eyebrow">Une rencontre dans la nuit</div><h2>${o.nom}, ${o.qui}</h2></div></div>
  <p>${R.vu>1?"Vous le reconnaissez.":acad()?"Un aventurier, de ceux que l'académie méprise. Il vous a vu sortir.":"Une académicienne, de ceux qui ont eu ce qu'on vous a refusé. Elle vous a vu dans la cour d'armes."} Son opinion de vous : <b>${opNom(R.op)}</b>.</p>
  ${R.mepris?`<p class="small" style="color:var(--ok)">Il vous méprise depuis votre dernier duel : sa garde sera basse.</p>`:""}
  ${R.jmepris?`<p class="small" style="color:var(--bad)">Vous le sous-estimez depuis votre victoire facile : votre garde sera basse.</p>`:""}
  <p class="small muted">En duel, ce qui reste au vainqueur fixe le respect : sous 10 % de ses PV, un respect profond. Au-dessus de 50 %, le vainqueur méprise et le vaincu craint, puis s'entraîne.</p>
  <div class="acts">${force?actBtn("duel","Il ne vous laisse pas le choix","Le duel commence.",""):
    actBtn("ensemble","S'entraîner ensemble","Opinion +1. Une alliance naît du respect.","",R.op<=-1?"Il refuse : il vous craint, ou vous en veut.":false)+actBtn("duel","Le provoquer en duel","Personne ne meurt. Mais chacun se souviendra.","")+actBtn("eviter","Passer votre chemin","Rien ne change.","")}</div></div>`; }

function rAntre(){ const e=S.scene.e,D=S.dragon; let b="";
  if(e==="chasse"||e==="parti") b=actBtn("fouiller","Fouiller l'antre",e==="parti"?"Il ne reviendra pas aujourd'hui.":`Il peut revenir à tout moment (risque : ${Math.round(clamp(.25*(D.fouilles+1),0,.75)*100)} %).`,"")+actBtn("rebrousser","Redescendre","Vous gardez ce que vous avez appris en chemin.","");
  else if(e.startsWith("endormi")) b=actBtn("engager","Approcher sans bruit","Vous pourrez l'observer, le frapper par surprise, ou repartir.","")+actBtn("rebrousser","Redescendre","Vous gardez ce que vous avez appris en chemin.","");
  else b=actBtn("engager","Entrer et l'affronter",D.mefiance>=2?"Il se battra sérieusement dès le premier instant.":"Il ne vous prend pas au sérieux. Pour l'instant.","")+actBtn("rebrousser","Rebrousser chemin","Il vous regarde partir. Vous gardez ce que vous avez appris.","");
  if(!acad()&&e.includes("blesse")&&!D.confiance) b=actBtn("soin","Le soigner",D.soins===0?`Une herbe d'Hilda sur la plaie. Vous ne savez pas comment il le prendra : il peut vous chasser (risque ${Math.round(chanceChasse()*100)} %, selon sa méfiance et les bêtes qui vous accompagnent).`:"Il a déjà senti vos mains une fois. Un second soin est une manière de pacte.","1 herbe",S.herbes?false:"Il vous faut une herbe d'Hilda.")+b;
  return `<div class="card"><div class="withp">${e==="chasse"||e==="parti"?"":portrait("dragon",humeurDragon())}<div><div class="eyebrow">Crête de cendre · lecture du danger</div><h2 style="color:var(--ember)">${ETATS[e]}</h2></div></div>
    <p>${e==="blesse"||e==="endormi-blesse"?"Du sang frais sur la roche, une aile qui traîne. Il a perdu près d'un tiers de ses forces pour aujourd'hui.":e==="chasse"?"Des os, de la cendre tiède, et personne.":e==="parti"?"Le toit est arraché. Il n'y a plus de gardien.":e==="endormi"?"Une montagne d'écailles qui respire lentement.":"Il est là, lové sur son or, un œil ouvert sur l'entrée."}</p>
    <p class="small muted">Dragon : niveau 150, ${pc(D.pv,DRAGON.pvMax)} % de ses forces. Vous : niveau ${S.niv}. ${D.faible?"Vous connaissez son point faible.":"Sans connaître son point faible, vos coups ne feront presque rien."} Entamé de ${Math.round(DRAGON.recule*100)} % dans un combat, il cherchera à fuir : vous pourrez le laisser partir ou lui barrer la route.</p>
    <div class="acts">${b}</div></div>`; }

// v0.9.6.4 · Portraits validés (nov. 2026) : fichiers assets/portraits/<id>/<expression>.webp, encodés au build.
// Les portraits des héros sont prêts mais pas encore affichés : leurs règles d'affichage restent à valider.
const PORTRAITS={varek:{neutre:"@asset:assets/portraits/varek/neutre.webp",mefiance:"@asset:assets/portraits/varek/mefiance.webp",colere:"@asset:assets/portraits/varek/colere.webp",defi:"@asset:assets/portraits/varek/defi.webp",trahison:"@asset:assets/portraits/varek/trahison.webp",respect:"@asset:assets/portraits/varek/respect.webp"},
 orsan:{neutre:"@asset:assets/portraits/orsan/neutre.webp",mefiance:"@asset:assets/portraits/orsan/mefiance.webp",confiance:"@asset:assets/portraits/orsan/confiance.webp",autorite:"@asset:assets/portraits/orsan/autorite.webp",culpabilite:"@asset:assets/portraits/orsan/culpabilite.webp",menace:"@asset:assets/portraits/orsan/menace.webp",colere:"@asset:assets/portraits/orsan/colere.webp"},
 ysolde:{neutre:"@asset:assets/portraits/ysolde/neutre.webp",mefiance:"@asset:assets/portraits/ysolde/mefiance.webp",bienveillance:"@asset:assets/portraits/ysolde/bienveillance.webp",froideur:"@asset:assets/portraits/ysolde/froideur.webp",amusement:"@asset:assets/portraits/ysolde/amusement.webp",faille:"@asset:assets/portraits/ysolde/faille.webp"},
 selena:{neutre:"@asset:assets/portraits/selena/neutre.webp",mefiance:"@asset:assets/portraits/selena/mefiance.webp",respect:"@asset:assets/portraits/selena/respect.webp",dedain:"@asset:assets/portraits/selena/dedain.webp",analyse:"@asset:assets/portraits/selena/analyse.webp",amertume:"@asset:assets/portraits/selena/amertume.webp"},
 kael:{neutre:"@asset:assets/portraits/kael/neutre.webp",mefiance:"@asset:assets/portraits/kael/mefiance.webp",confiance:"@asset:assets/portraits/kael/confiance.webp",ruse:"@asset:assets/portraits/kael/ruse.webp",colere:"@asset:assets/portraits/kael/colere.webp",faille:"@asset:assets/portraits/kael/faille.webp"},
 hilda:{neutre:"@asset:assets/portraits/hilda/neutre.webp",mefiance:"@asset:assets/portraits/hilda/mefiance.webp",confiance:"@asset:assets/portraits/hilda/confiance.webp",sollicitude:"@asset:assets/portraits/hilda/sollicitude.webp",reproche:"@asset:assets/portraits/hilda/reproche.webp"},
 mathurin:{neutre:"@asset:assets/portraits/mathurin/neutre.webp",mefiance:"@asset:assets/portraits/mathurin/mefiance.webp",confiance:"@asset:assets/portraits/mathurin/confiance.webp",demasque:"@asset:assets/portraits/mathurin/demasque.webp",indignation:"@asset:assets/portraits/mathurin/indignation.webp"},
 hadric:{neutre:"@asset:assets/portraits/hadric/neutre.webp",mefiance:"@asset:assets/portraits/hadric/mefiance.webp",confiance:"@asset:assets/portraits/hadric/confiance.webp",demasque:"@asset:assets/portraits/hadric/demasque.webp",indignation:"@asset:assets/portraits/hadric/indignation.webp"},
 darian:{neutre:"@asset:assets/portraits/darian/neutre.webp",mefiance:"@asset:assets/portraits/darian/mefiance.webp",confiance:"@asset:assets/portraits/darian/confiance.webp",fidelite:"@asset:assets/portraits/darian/fidelite.webp",demasque:"@asset:assets/portraits/darian/demasque.webp",indignation:"@asset:assets/portraits/darian/indignation.webp"},
 dragon:{indifference:"@asset:assets/portraits/dragon/indifference.webp",agacement:"@asset:assets/portraits/dragon/agacement.webp",agressivite:"@asset:assets/portraits/dragon/agressivite.webp"},
 "heros-academicien":{neutre:"@asset:assets/portraits/heros-academicien/neutre.webp",determine:"@asset:assets/portraits/heros-academicien/determine.webp",mefiant:"@asset:assets/portraits/heros-academicien/mefiant.webp",bienveillant:"@asset:assets/portraits/heros-academicien/bienveillant.webp",dur:"@asset:assets/portraits/heros-academicien/dur.webp",calcul:"@asset:assets/portraits/heros-academicien/calcul.webp"},
 "heros-aventurier":{neutre:"@asset:assets/portraits/heros-aventurier/neutre.webp",determine:"@asset:assets/portraits/heros-aventurier/determine.webp",mefiant:"@asset:assets/portraits/heros-aventurier/mefiant.webp",bienveillant:"@asset:assets/portraits/heros-aventurier/bienveillant.webp",dur:"@asset:assets/portraits/heros-aventurier/dur.webp",calcul:"@asset:assets/portraits/heros-aventurier/calcul.webp"}
};
const HUMEURS={varek:{neutre:"Froid",mefiance:"Méfiant",colere:"Colère contenue",defi:"Provocant",trahison:"Amer",respect:"Respectueux"},
 orsan:{neutre:"Posé",mefiance:"Méfiant",confiance:"Confiant",autorite:"Autoritaire",culpabilite:"Sombre",menace:"Menaçant",colere:"En colère"},
 ysolde:{neutre:"Observatrice",mefiance:"Méfiante",bienveillance:"Bienveillante",froideur:"Glaciale",amusement:"Amusée",faille:"Troublée"},
 selena:{neutre:"Réservée",mefiance:"Méfiante",respect:"Respect",dedain:"Dédaigneuse",analyse:"Analyse",amertume:"Amère"},
 kael:{neutre:"Narquois",mefiance:"Méfiant",confiance:"Confiant",ruse:"Rusé",colere:"En colère",faille:"Grave"},
 hilda:{neutre:"Préoccupée",mefiance:"Sceptique",confiance:"Confiante",sollicitude:"Attentionnée",reproche:"Réprobatrice"},
 mathurin:{neutre:"Jovial",mefiance:"Méfiant",confiance:"Chaleureux",demasque:"Démasqué",indignation:"Indigné"},
 hadric:{neutre:"Impassible",mefiance:"Méfiant",confiance:"Confiant",demasque:"Démasqué",indignation:"Indigné"},
 darian:{neutre:"Attentif",mefiance:"Méfiant",confiance:"Confiant",fidelite:"Fidèle",demasque:"Démasqué",indignation:"Indigné"},
 dragon:{indifference:"Indifférent",agacement:"Agacé",agressivite:"Agressif"},
 "heros-academicien":{neutre:"Neutre",determine:"Déterminé",mefiant:"Méfiant",bienveillant:"Bienveillant",dur:"Dur",calcul:"Calculateur"},
 "heros-aventurier":{neutre:"Neutre",determine:"Déterminé",mefiant:"Méfiant",bienveillant:"Bienveillant",dur:"Dur",calcul:"Calculateur"}
};
const NOM_PORTRAIT={varek:"Varek",orsan:"Orsan",ysolde:"Ysolde",selena:"Séléna",kael:"Kael",hilda:"Hilda",mathurin:"Mathurin",hadric:"Hadric",darian:"Darian",maelys:"Maëlys",dragon:"Le dragon","heros-academicien":"Vous","heros-aventurier":"Vous"};
// Clé interne d'un personnage (suspects, confidents) → identifiant de son portrait. Maëlys n'a pas encore de portrait : rien ne s'affiche.
const PID={aubergiste:"mathurin",sergent:"hadric",ilva:"hilda",guerisseuse:"hilda"};
// Séléna toise l'aventurier tant qu'il ne l'a pas gagnée ; Kael garde un coup d'avance en combat.
function humeurRival(c){ const op=S.rival.op, sel=!acad(); if(op>=2) return sel?"respect":"confiance"; if(c) return sel?"mefiance":"ruse"; if(op<=-1) return "mefiance"; return sel&&op<=0?"dedain":"neutre"; }
const rivalKey=()=>acad()?"kael":"selena";
function humeurDragon(c){ const D=S.dragon; if(c){ if(c.choix) return "agacement"; if(c.endormi) return "indifference"; return "agressivite"; } return D.mefiance>=2?"agacement":"indifference"; }
// En combat : le défi, puis la colère quand il est entamé. Hors combat : il se méfie, puis il vous attend.
function humeurVarek(c){ const st=S.varek.stage; if(c&&c.pvMax) return c.pv/c.pvMax<VAREK_COLERE?"colere":"defi"; if(S.varek.repris) return "colere"; return st>=2?"defi":st>=1?"mefiance":"neutre"; }
const VAREK_COLERE=.6; // part de ses PV sous laquelle Varek passe du défi à la colère (valeur réglable)
function portrait(nom,h){ nom=PID[nom]||nom; const p=PORTRAITS[nom]; if(!p) return ""; const k=p[h]?h:p.neutre?"neutre":"indifference"; const lib=(HUMEURS[nom]||{})[k]||""; return `<div class="portrait"><img src="${p[k]}" alt="${NOM_PORTRAIT[nom]||nom} · ${lib}"><span>${lib}</span></div>`; }
// Les adjoints qui vérifient vos dires : Darian s'il est en poste, sinon l'autre adjoint, sinon le sergent de garde.
function verificateur(){ const a=adjEnPoste(); return a.includes("darian")?"darian":a.length?a[0]:"sergent"; }
function rFort(){ const st=S.varek.stage,v=VAREK[st],V=S.varek,so=sortVarek();
  const sortTxt={relache:"Si vous tombez : il vous jugera trop faible et vous fera jeter dehors, blessé.",capture:"Si vous tombez : il vous capture.",mort:"Si vous tombez : il vous tue. Vous lui avez déjà trop pris."}[so];
  return `<div class="card"><div class="withp">${portrait("varek",humeurVarek())}<div><div class="eyebrow">Fort de Varek · lecture du danger</div><h2 style="color:var(--steel)">Varek, niveau ${varekNiv()}</h2></div></div>
    <p>${v.prep} ${V.milice?"Ivan a déjà renforcé sa milice de "+V.milice+" points.":""} ${V.repris?" Il a renforcé sa garde depuis qu'on lui reprend ses otages.":""}</p>
    ${V.captifs.length?`<p>Dans les cellules : <b>${V.captifs.map(k=>OTAGES[k]).join(", ")}</b>.</p>`:""}
    <p class="small muted">${st===0?"Il n'a entendu parler de personne.":S.varek.direct?"Il se prépare parce qu'il vous a vu de ses yeux"+(S.renom>=SEUILS[0]?", et parce que votre renom est monté jusqu'à lui.":"."):"Il s'est préparé parce que votre renom est monté jusqu'à lui."} ${acad()&&st>=1?"Il sait que vous sortez de l'académie : il en connaît les codes.":""} Vous : niveau ${S.niv}.${S.varek.faille?" Vous connaissez les rondes : sentinelles et pièges ne compteront pas.":""}${S.rival.allie||S.loup.allie||S.betes.length||S.foret.meute?" Vos alliés monteront avec vous.":""}${S.obj.dette?" Azharel vous doit une dette : son ombre passera sur Varek, et la peur fera le reste.":""}</p>
    <div class="acts">${V.captifs.length?actBtn("sauver","Libérer "+OTAGES[V.captifs[0]],(V.repris||V.reprisNuit?"La garde des cellules est renforcée : des geôliers de niveau ":"Un geôlier de niveau ")+geolierNiv()+" à passer, puis vous fuyez avec l'otage sans affronter Varek. Vos alliés montent avec vous. Si vous tombez, vous êtes capturé."+(S.moment===1?" De nuit, personne ne saura que c'était vous.":" De jour, Varek saura qui l'a défié."),S.moment===1?"anonyme":"renom +10"):""}${S.jour>=J_ASSAUT?actBtn("assaut","Lancer l'assaut sur le fort",sortTxt+" "+(attenteVarek()-relache()<=0?"Il ne vous attend pas : vous pourriez l'atteindre directement.":attenteVarek()-relache()>=2?"Il s'attend à une attaque : ses sbires, son lieutenant, puis lui.":"Il se méfie : son lieutenant veille.")+" C'est la confrontation : le battre décide du sort de Varek.","décisif",acad()&&!(S.rang===3&&soutien())?"Varek est une mission de rang S. La guilde n'y envoie qu'un rang S accompagné : une escouade (40 de renom) ou un allié reconnu. Vous êtes rang "+RANGS[S.rang].k+".":false):actBtn("defier","Défier Varek en duel",sortTxt+" S'il vous voit combattre, il se souviendra de votre style. Le battre l'humilie, mais ses hommes l'emporteront dans la tour : la confrontation viendra à partir du jour "+J_ASSAUT+".",so==="mort"?"danger de mort":"",acad()&&!(S.rang===3&&soutien())?"Varek est une mission de rang S. La guilde n'y envoie qu'un rang S accompagné : une escouade (40 de renom) ou un allié reconnu. Vous êtes rang "+RANGS[S.rang].k+"."+(S.rival.allie&&!S.feuVert?" Kael n'est pas reconnu par la guilde : il faudrait le feu vert d'Orsan.":""):false)}${actBtn("repartir","Redescendre","Vous avez vu ce que vous vouliez voir. Le moment est consommé.","")}</div></div>`; }

function rCombat(){ const c=S.scene.c,dr=c.kind==="dragon"; let b="",lecture="";
  if(dr&&c.choix==="recule") b=actBtn("c-laisser","Le laisser fuir","Le combat s'arrête. Vous avez fait reculer un dragon : toute la vallée le verra s'envoler (renom +35).","")
     +actBtn("c-barrer","Lui barrer la route","Le combat continue. Acculé, il frappe plus fort, et s'il vous abat il ne vous épargnera pas : la partie s'arrêterait. Sous "+Math.round(DRAGON.grace*100)+" % de ses forces, il demandera grâce.","danger de mort");
  else if(dr&&c.choix==="grace") b=actBtn("c-epargner","L'épargner","Un pacte : l'Œil de dragon en pendentif, et sa dette le jour où vous défierez Varek. Personne n'en saura rien.","")
     +actBtn("c-achever","L'achever","Le combat continue jusqu'au bout. À bout de forces, il frappe moins fort, mais il peut encore vous tuer. Sa mort vaut croc, griffe, œil, et un renom immense.","danger de mort");
  else if(dr&&c.endormi){ const m=[4,2.5,1.5][Math.min(S.dragon.mefiance,2)];
    b=actBtn("c-surprise","Frapper par surprise",`Un seul coup à ×${fr(m)}. Il se réveillera.`,"")
     +actBtn("c-obs","L'observer en silence",`${S.dragon.faible?"Vous connaissez déjà sa faille.":"Deux observations révèlent son point faible ("+Math.min(S.dragon.obs,2)+" / 2)."} Risque de réveil : ${Math.round((.2+.15*S.dragon.mefiance)*100)} %.`,"")
     +actBtn("c-retirer","Repartir sans bruit","Aucune conséquence.",""); }
  else { const ripo=c.riposte?"Riposte prête : coup ×"+fr(S.arme==="arc"?1.3:S.arme==="dague"?1.8:(aGarde()?K.ripG:K.rip))+".":"Un coup franc.";
    b=actBtn("c-att","Attaquer",ripo,"")
     +actBtn("c-def","Se couvrir",`Bloque ${Math.round((1-blk())*100)} % d'un coup direct ou lourd, puis riposte. Inutile contre une feinte, brisé par un brise-garde.`,"")
     +actBtn("c-esq","Esquiver",dr?"Rouler sous les flammes. Réussite : rien ne vous touche.":"Le meilleur choix contre un brise-garde. Pas de riposte.","")
     +actBtn("c-obs","Observer",dr?(S.dragon.faible?"Rien de plus à apprendre.":"Chercher son point faible ("+Math.min(S.dragon.obs,2)+" / 2)."):(c.lu?"Sa garde est déjà lue.":"Lire sa garde : vous verrez venir chacun de ses coups, +"+Math.round((K.lu-1)*100)+" % de dégâts."),"")
     +((c.chg||0)>0?actBtn("c-desespere",S.arme==="epee"?"Coup fatal":S.arme==="dague"?"Rafale écarlate":"Pluie de flèches",S.arme==="epee"?"×"+SPECIAL.epee.mult+", engourdit et brise sa garde.":S.arme==="dague"?SPECIAL.dague.coups.join(" à ")+" coups rapides.":SPECIAL.arc.coups.join(" à ")+" flèches.","charges : "+c.chg):"")
     +(S.arme==="arc"?["feu","glace","foudre"].filter(k=>FL()[k]>0).map(k=>actBtn("c-fl-"+k,"Flèche de "+k,BOUTIQUE[k].desc,"×"+FL()[k])).join(""):"")
     +(S.tech.braise?actBtn("c-braise","Souffle de braise","×2,5, ignore la défense. Une fois par combat.","",c.braise?"Déjà utilisé dans ce combat.":false):"")
     +Object.keys(ARMES).filter(w=>S.armes[w]>=0&&w!==S.arme).map(w=>actBtn("c-arme-"+w,"Passer à "+(w==="arc"?"l'arc":"la "+ARMES[w].nom.toLowerCase()),"Sans perdre le tour. "+ARMES[w].desc,"")).join("")
     +["baume","tisane"].filter(k=>S.remedes[k]>0).map(k=>actBtn("c-"+k,REMEDES[k].nom,"Rend "+(k==="baume"?40:25)+" % des PV. Prend le tour.","×"+S.remedes[k])).join("")
     +(c.escorte||[]).map((e,i)=>e.etat==="actif"?actBtn("c-esc-"+i,"Frapper "+minus(e.nom),"Niveau "+e.niv+" · "+e.pv+" / "+e.pvMax+" PV. Pendant ce temps, le plus fort frappera quand même.",""):"").join("")
     +(c.final||c.sansFuite?"":actBtn("c-fuir",`Fuir (${Math.round(chanceFuite()*100)} %)`,"Si vous échouez, il frappe.",""));
    if(!dr) lecture=`<div class="intent">${tellVisible(c)?`<span><b>${prepare(c.intent)}</b></span><span class="small muted">Réponse sûre : ${PARADE[c.intent]}.</span>`:`<span class="muted">Vous ne lisez pas ce qu'il prépare.</span><span class="small muted">Observer révèle chacun de ses coups. Couverture contre coups directs et lourds · esquive contre brise-garde · attaque contre feinte.</span>`}${c.bete?`<span class="small muted">Pour la dominer : un coup d'au moins ${Math.ceil(DOMINE*c.pvMax)} dégâts.</span>`:""}</div>`; }
  if(dr&&!c.endormi&&!c.choix){ const D=S.dragon;
    if(c.exo) lecture=`<div class="intent"><span><b>Pour être reconnu Brave</b> : assauts tenus ${Math.min(c.survecus,4)} / 4 · dégâts placés ${Math.min(c.inflige,c.seuil)} / ${c.seuil} · tour ${c.tour} / 6.</span><span class="small muted">Il retient ses flammes. Tomber ici ne coûte qu'une demi-journée de blessure.</span></div>`;
    else if(!D.bravoure&&c.humeur!=="colere"&&c.humeur!=="accule"&&c.humeur!=="about") lecture=`<div class="intent"><span><b>Bravoure</b> : blessure placée ${c.inflige>=30?"oui":"non ("+c.inflige+" / 30)"} · assauts tenus ${Math.min(c.survecus,3)} / 3.</span><span class="small muted">Tomber après avoir rempli les deux lui inspire du respect : il vous laissera une griffe.${D.agressions?" Blessé "+D.agressions+" fois sans pacte : à 3, il descend sur le village.":""}</span></div>`; }
  const hum=dr&&!c.endormi?`<span class="pill ${c.humeur==="joue"||c.humeur==="exercice"?"ok":c.humeur==="serieux"||c.humeur==="about"?"mid":"bad"}">${{joue:"il joue avec vous",serieux:"il se bat sérieusement",colere:"en colère : la mort est possible",accule:"acculé : la mort est possible",about:"à bout : la mort reste possible",exercice:"entraînement : il retient ses flammes"}[c.humeur]}</span>`:"";
  const lieu=dr?"Crête de cendre":c.kind==="varek"?(c.final?"Valdren · la charge":"Fort de Varek"):c.kind==="geolier"?"Fort de Varek · les cellules":c.kind==="traque"?"Chemin de Valdren · la traque":c.kind==="raid"?"Valdren · le raid":c.kind==="assaut"?"Valdren · bataille du Gué":c.kind==="morghal"?"Bois profond · le Veilleur":c.kind==="guilde"?"Contrat de rang "+RANGS[c.rang].k:c.kind==="rival"?"Duel nocturne":c.kind==="secours"?"Route du fort · le raid":c.kind==="sicaire"?"Ruelle du Gué":SECTEURS[c.secteur]?SECTEURS[c.secteur].nom:"";
  return `<div class="foe"><div class="head"><div class="${c.kind==="varek"||c.kind==="rival"||dr?"withp":""}">${c.kind==="varek"?portrait("varek",humeurVarek(c)):c.kind==="rival"?portrait(rivalKey(),humeurRival(c)):dr?portrait("dragon",humeurDragon(c)):""}<div><div class="eyebrow">${lieu} · tour ${c.tour}</div><h2>${c.nom}</h2></div></div>
      <div class="row"><span class="pill ember">${c.kind==="morghal"?(morghalNomme()?"aussi fort que Varek":"force inconnue"):"niveau "+c.niv}</span>${dr&&c.endormi?'<span class="pill steel">endormi</span>':""}${dr&&c.blesse?'<span class="pill mid">blessé</span>':""}${!dr&&c.lu?'<span class="pill ok">garde lue</span>':""}${c.allies.map(a=>`<span class="pill steel">${a.nom}</span>`).join("")}${(c.escorte||[]).map(e=>e.etat==="actif"?`<span class="pill ember">${e.nom} · ${e.pv}/${e.pvMax}</span>`:e.etat==="mort"?`<span class="pill">${e.nom} · à terre</span>`:"").join("")}${hum}</div></div>
    <div class="gauge"><div class="lab"><span>Ses forces</span><span class="mono">${c.pv} / ${c.pvMax}</span></div><div class="bar foe"><i style="width:${pc(c.pv,c.pvMax)}%"></i></div></div>
    <div class="gauge"><div class="lab"><span>Vos points de vie${persev()?" · à bout : XP +"+persev()+" % si vous gagnez":""}</span><span class="mono">${S.pv} / ${pvMax()}</span></div><div class="bar pv"><i style="width:${pc(S.pv,pvMax())}%"></i></div></div></div>
    <div class="clog">${c.lignes.map(l=>`<span class="${l[0]}">${esc(l[1])}</span>`).join("")}</div>
    ${lecture}
    <div class="cbtns">${b}</div>`; }

function rIssue(){ const s=S.scene,x=s.xp; let t="";
  if(x){ const g=x.g;
    t=`<table class="xp">
      ${x.combat?`<tr><td>Combat${x.pct?` (${x.pct.toFixed(1).replace(".",",")} % de ses forces entamées)`:""}</td><td>${x.combat}</td></tr>`:""}
      ${x.risque?`<tr><td>Risque (assauts survécus face à plus fort)</td><td>${x.risque}</td></tr>`:""}
      ${x.decouverte?`<tr><td>Découverte (ce que vous voyez pour la première fois)</td><td>${x.decouverte}</td></tr>`:""}
      ${x.maitrise?`<tr><td>Maîtrise (circonstance exploitée, effort, fuite réussie)</td><td>${x.maitrise}</td></tr>`:""}
      ${x.pers?`<tr><td>Persévérance (réussi à bout de forces, +${x.pPct} %)</td><td>${x.pers}</td></tr>`:""}
      ${x.special?`<tr><td>Prise de risque (victoire par un coup désespéré, +${pctTexte(SPECIAL.bonusXp)})</td><td>${x.special}</td></tr>`:""}
      <tr class="tot"><td>Expérience gagnée${S.motivation?" (motivation +15 % incluse)":""}</td><td>+${g.total}</td></tr></table>
      ${x.dim&&x.dim<1?`<p class="small muted">Combat et risque comptés à ${Math.round(x.dim*100)} % : affronter de nouveau la même créature rapporte de moins en moins.</p>`:""}
      ${g.n?`<p><span class="pill ok">+${g.n} niveau${g.n>1?"x":""}</span> Vous êtes niveau ${S.niv}.</p>`:""}
      ${g.perdu?`<p class="small muted">Plafond atteint : pas plus de ${g.n} niveaux en une seule rencontre. ${g.perdu} XP sont perdus.</p>`:""}`; }
  const ap=(s.appris||[]).concat(s.gains||[]);
  return `<div class="card ${s.cls}">${s.por?`<div class="withp">${portrait(s.por[0],s.por[1])}<div><h2>${s.titre}</h2></div></div>`:`<h2>${s.titre}</h2>`}<p>${esc(s.texte)}</p>${t}
    ${ap.length?`<div class="learn"><b>Ce que vous en retirez</b><ul>${ap.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></div>`:""}
    <div class="row"><button class="btn" data-a="continuer">Continuer</button></div></div>`; }

function rCellule(){ const s=S.scene;
  return `<div class="card"><div class="eyebrow">Fort de Varek · cellule</div><h2 style="color:var(--steel)">Prisonnier</h2>
    <p>${esc(s.msg||"De la paille, une lucarne, un garde qui s'ennuie. Varek veut savoir qui vous envoie. Les jours passent.")}</p>
    <div class="acts">
      ${actBtn("evasion",`Tenter l'évasion (${Math.round(chanceEvasion()*100)} %)`,"Réussite : libre au prochain moment. Échec : blessure d'une journée et une journée perdue.","")}
      ${actBtn("cuisines","Se faire mettre aux cuisines et observer","Une journée entière. Vous apprendrez les rondes : sentinelles et pièges ne compteront plus.","",S.varek.faille?"Vous connaissez déjà les rondes.":false)}
    </div></div>`; }

const HKEY="epreuve-valdren-parties"; let HIST=null;
function parties(){ if(!HIST){ try{ const a=JSON.parse(localStorage.getItem(HKEY)); HIST=Array.isArray(a)?a:[]; }catch(e){ HIST=[]; } } return HIST; }
function acquis(){ const t=S.tech,o=S.obj,F=S.foret; return [S.dragon.faible&&"L'écaille fendue",t.peau&&"Peau durcie",t.braise&&"Souffle de braise",t.instinct&&"Instinct du chasseur",t.pas&&"Pas du traqueur",t.pasNuit&&"Pas du Veilleur",t.langueDraconique&&"Écoute des Cendres",o.lameNuit&&"Lame de nuit",o.lameVarek&&"Lame de Varek",S.jv&&"Journal de Varek",o.lameOrsan&&"Lame offerte par Orsan",t.gardeApprise&&"Garde apprise",o.cuirasse&&"Cuirasse d'écaille",o.plastron&&"Plastron de rang S (Ivan)",o.croc&&"Croc de dragon",o.griffe&&"Griffe de dragon",o.oeil&&"Œil de dragon",o.coeur&&"Écaille-cœur",S.dragon.partenaire&&"Dragon partenaire",S.dragon.pacte&&"Pacte avec le dragon",o.venin&&"Lame venimeuse",S.varek.faille&&"Les rondes du fort",S.loup.allie&&"Le loup cendré",S.betes.length&&S.betes.length+" bête(s) apprivoisée(s)",F.meute&&"Protégé de la meute",F.adoube&&"Adoubé par la forêt",S.rival.allie&&RIVAL[S.origine].nom+" (allié)"].filter(Boolean); }
function archiver(){ if(!S.fin||S.fin.archive) return; S.fin.archive=true; const P=parties(),st=S.stats;
  P.push({n:(P.length?P[P.length-1].n:0)+1,o:acad()?"Académicien":"Aventurier",type:S.fin.type,jour:S.fin.jour,niv:S.niv,renom:S.renom,varek:S.fin.varek,dragon:st.dragon,guilde:st.guilde,chasse:st.chasse,nuits:st.nuits,acquis:acquis().length});
  if(P.length>8) P.splice(0,P.length-8);
  try{ localStorage.setItem(HKEY,JSON.stringify(P)); }catch(e){} }
function rParties(){ const P=parties(); if(P.length<2) return `<p class="small muted">Rejouez avec l'autre origine : cet écran comparera vos parties.</p>`;
  const iss=p=>({victoire:"Varek arrêté, j"+p.jour,temoignage:"Procès de l'Académie",verite:"Jugé au grand jour",armistice:"Armistice",exil:"Varek banni",depart:"Varek parti",fuite:"Varek en fuite",transfere:"Transféré",redevable:"Varek libéré par vous",executeNuit:"Tué en cellule",libere:"Fuite camouflée",tue:"Varek tué",orsanSauve:"Orsan sauvé",orsanEnleve:"Orsan enlevé",defaite:"Valdren tombé",mortVarek:"Tué par Varek",tribut:"Tribut levé",mort:"Tué par le dragon"}[p.type]);
  return `<div><div class="eyebrow" style="margin-bottom:4px">Vos parties</div><div class="tscroll"><table class="cmp">
    <thead><tr><th>N°</th><th>Origine</th><th>Niv.</th><th>Renom</th><th>Varek</th><th>Guilde</th><th>Bois</th><th>Dragon</th><th>Nuits</th><th>Rares</th><th>Issue</th></tr></thead>
    <tbody>${P.map((p,i)=>`<tr class="${i===P.length-1?"cur":""}"><td>${p.n}</td><td>${p.o||"—"}</td><td>${p.niv}</td><td>${p.renom}</td><td>${p.varek}</td><td>${p.guilde}</td><td>${p.chasse}</td><td>${p.dragon}</td><td>${p.nuits??"—"}</td><td>${p.acquis}</td><td>${iss(p)}</td></tr>`).join("")}</tbody></table></div></div>`; }
function rRevelations(){ const C=comprehension(),n=[C.profil,C.espion,C.rupture].filter(Boolean).length,E=S.espion;
  const lst=S.infos.filter(i=>i.sujet!=="guilde"&&!i.id.startsWith("calme-")&&!i.id.startsWith("fuite-"));
  return `<div class="learn"><b>Terminer n'est pas comprendre · ${n} / 3</b><ul>
    <li>${C.profil?"☑":"☐"} Qui est Varek : <b>${doctrinal()?"Varek le vengeur, radié après avoir dénoncé un abus":"Varek le sanguinaire, radié pour violence"}</b>. ${C.jug?`Vous avez jugé ${C.jug} information(s) sur lui, dont ${C.bons} à juste titre.`:"Vous n'avez jugé aucune information sur lui."}</li>
    <li>${C.espion?"☑":"☐"} L'informateur : <b>${SUSPECTS[E.qui].nom}</b>. ${E.demasque?"Démasqué.":E.alerte?"Il s'est méfié après une fausse accusation.":"Il a renseigné Varek jusqu'au bout."}</li>
    <li>${C.rupture?"☑":"☐"} La rupture entre Varek et l'Académie : ${S.infos.some(i=>i.id==="confidence")?"Orsan vous l'a confiée.":"Orsan ne vous l'a jamais confiée."}</li>${revelationOrsan()}</ul>
    <p class="small muted" style="margin-top:6px">Graine de cette partie : <span class="mono">${S.graine}</span>${S.banc?" · configuration choisie en mode banc":""}. ${["victoire","temoignage","verite","armistice","exil"].includes(S.fin.type)?"Varek, au moment du verdict : "+respectNom(S.varek.respect)+".":""}</p></div>
  ${lst.length?`<div><div class="eyebrow" style="margin-bottom:4px">Vos archives, à la lumière de la fin</div><ul class="plain">${lst.map(i=>`<li class="item"><span class="verite ${i.vrai?"v":"f"}">${i.vrai?"VRAI":"FAUX"}</span> ${esc(i.texte)} <span class="small muted">· ${esc(i.source)}${i.avis?" · vous "+(i.avis==="crois"?"y croyiez":"en doutiez"):""}${i.note?" · votre note : « "+esc(i.note)+" »":""}</span></li>`).join("")}</ul></div>`:""}`; }
// v0.9.6 · Clôture du banc : ce que Valdren vous laisse pour la suite.
function rHeritage(){ const C=S.convoi, V=S.varek, D=S.dragon, G=S.garnison, O=S.orsan2||{}, E=S.enquete, y=S.ysolde||{}, R=S.rdv||{};
  const L=[["La forge",pris("forgeron")?"Ivan est toujours au fort. Sans lui, ni rang A ni rang S.":S.ivanFaveur?"Ivan vous doit beaucoup : il forgera ce que vous lui rapporterez.":"Ivan forge pour Valdren, et pour vous."],
    ["Le minerai",!C?"Aucun convoi n'est passé par le Gué.":C.allie?"Bram, libéré, vous ouvre ses routes et son minerai de rang A et S.":C.bram===false?"Bram est libre. Il se souviendra de qui l'a sorti de là.":"Le minerai de Bram nourrit la milice de Varek."],
    ["La Guilde",G.sanction?"Orsan est démis. Un commandant de l'Académie tient la Guilde, sans connaître la vallée.":E&&E.issue==="blame"?"Orsan, blâmé, commande encore.":E&&E.issue==="rehabilite"?"Orsan, blanchi, commande plus sûr de lui que jamais.":O.public===true?"Orsan a dit la vérité devant ses hommes. Ils le suivent autrement.":O.issue==="achete"?"Orsan vous a acheté. Vous vous tenez l'un l'autre.":"Orsan commande. Sa confiance en vous : "+G.relation+"."],
    ["Varek",(R.pacte?"Vous avez traité avec lui. ":"")+(V.vaincu?"Il ne menace plus Valdren.":"Il est toujours là, quelque part au nord.")],
    ["Ysolde",y.papiers?"Elle vous a confié une page de son dossier. Le reste, elle le garde.":"Elle garde ses papiers, et ses souvenirs."],
    ["Le dragon",D.parole?"Azharel est parti avertir les siens. Vous savez ce qu'est un Morghal, et qu'une guerre des Failles a déjà eu lieu.":D.pacte?"Le dragon de la Crête vous est lié.":D.mort?"Le dragon est mort. Ce qu'il savait est mort avec lui.":"Le dragon reste une énigme."],
    ["La bête des bois noirs",S.camp.morghalVaincu?"Vaincue. Ce n'était qu'un animal de son espèce.":"Elle rôde toujours."]];
  return `<div class="learn"><b>Ce que Valdren vous laisse</b><dl class="kv" style="font-size:.92rem">${L.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
  <p class="small" style="margin-top:6px">Valdren n'était qu'un poste au bord de la carte. Pendant que Guilde, Académie et renégats se disputaient le passé, quelque chose était sorti d'une Faille, dans les bois noirs. Ce qui vient derrière ne sera pas un animal. Ce que vous avez noué ici, alliances, dettes et savoirs, c'est ce que vous emporterez au-delà.</p>
  <p class="small muted">Fin du banc d'essai de Valdren. Les Chroniques des Failles reprendront ailleurs.</p></div>`; }
function rFin(){ const f=S.fin,st=S.stats,D=S.dragon,F=S.foret;
  const titre={victoire:"Varek arrêté",temoignage:"Le procès de l'Académie",verite:"Varek jugé au grand jour",armistice:"Un armistice difficile",exil:"Varek quitte la région",depart:"Varek quitte la région",fuite:"Varek a fui le champ de bataille",transfere:"Varek est transféré à l'Académie",redevable:"Varek vous doit la vie",executeNuit:"Varek ne verra pas l'Académie",libere:"Varek s'est « échappé »",tue:"Varek est mort au Gué",orsanSauve:"Orsan est sauvé, Varek en fuite",orsanEnleve:"Varek a enlevé Orsan",defaite:"Valdren est tombé",mortVarek:"Varek ne vous a pas laissé vivre",mort:"Le dragon ne vous a pas épargné"}[f.type];
  const texte={victoire:`Varek, de niveau ${f.varek}, est remis au commandement régional. Le passé entre Orsan, Varek et l’Académie sera désormais connu.`,temoignage:"Varek accepte de se livrer, à une condition : qu'Orsan témoigne avec lui devant le commandement régional. "+(S.garnison.relation>=2?"Orsan accepte. Le procès de l'Académie commence, et le sien avec.":"Orsan hésite. Le procès aura lieu, mais personne ne sait ce qu'il dira."),
    verite:"Devant Valdren rassemblé, Varek ne nie rien. Le village sait désormais ce qu'il est, et ce que la proclamation taisait : Orsan était là. Varek est remis au commandement régional.",
    armistice:"Orsan accepte de transmettre les accusations de Varek au commandement. Les Guildes sont épargnées pour l’instant, et la violence s’arrête.",exil:"Varek et ses survivants se retirent. La vallée n’est pas conquise ; l’Académie devra continuer sa garde.",
    transfere:"Au cinquième matin, une escorte de l'Académie emmène Varek enchaîné. Ce qu'il dira au commandement régional, personne à Valdren ne le saura.",
    redevable:"Une nuit, une cellule de la Guilde s'est ouverte. Varek a disparu vers le nord. Où qu'il aille, quoi qu'il devienne, il vous doit la vie, et il ne l'oubliera pas.",
    executeNuit:"On l'a retrouvé au matin, la gorge tranchée. La Guilde parle d'un règlement de comptes. Vous savez ce qu'il en est.",
    libere:"Officiellement, Varek a profité d'une nuit sans lune pour s'échapper. Ceux qui étaient là savent que vous l'avez laissé partir.",
    tue:"Varek est mort au Gué, de votre main. Ses hommes se sont dispersés. Ce qu'il savait est mort avec lui.",
    fuite:"Battu devant la Guilde, Varek a rompu le combat et s'est jeté dans la brèche. Ses hommes sont dispersés, Valdren respire. Lui court encore : on reparlera de lui.",
    orsanSauve:"Vous arrivez à temps. Varek lâche Orsan pour vous faire face, puis s'enfuit par les marais quand le combat tourne. Orsan est blessé, mais vivant. Quelqu'un avait donné à Varek l'heure de l'assaut.",
    orsanEnleve:"Quand "+adjNoms()+" "+adjVb("reviennent","revient")+" du fort vide, la Guilde fume encore. Varek a emporté Orsan. Sa guerre contre l'Académie commence, et Valdren n'en était que le prélude. Quelqu'un lui avait donné l'heure de l'assaut.",
    depart:"Au matin du trente-sixième jour, le fort est vide. Varek a pesé votre nom, compté ses cellules vides, et choisi de partir. Pour le moment.",
    defaite:`Au matin du trente-sixième jour, Varek a chargé. ${S.renom<RENOM_DEPART?"Il vous sous-estimait.":"Il tenait encore des otages : il n'avait aucune raison de reculer."} Il était niveau ${f.varek}, et vous êtes tombé au milieu de la rue.`,
    mortVarek:"Vous lui aviez repris un otage, ou vous vous étiez évadé de son fort. Il vous l'avait fait savoir : il n'y aurait pas de seconde fois.",
    mort:"En colère ou acculé, un dragon n'épargne pas, et vous le saviez. Le monde ne punit pas la curiosité, mais il ne ment pas sur le danger."}[f.type];
  const ined=acquis(); archiver();
  return `<div class="card ${["victoire","depart","armistice","exil","temoignage","verite","fuite","orsanSauve","transfere","redevable","executeNuit","libere","tue"].includes(f.type)?"gold":"bad"}"><div class="eyebrow">Bilan · jour ${f.jour}</div><h2>${titre}</h2><p>${texte}</p>
    <dl class="kv" style="font-size:.95rem">
      <dt>Origine</dt><dd><b>${acad()?"Académicien, rang "+RANGS[S.rang].k:"Aventurier"+(S.mentor?", garanti par un mentor":"")}</b> · ${st.guilde} contrats, ${st.chasse} chasses, ${st.dragon} rencontres avec le dragon, ${st.nuits} nuits hors du lit</dd>
      <dt>Niveau final</dt><dd>${S.niv} (départ : 10)</dd>
      <dt>Traits</dt><dd>${Object.keys(TRAITS).map(k=>TRAITS[k]+" "+tl(k)).join(" · ")}</dd>
      <dt>Armes</dt><dd>${Object.keys(ARMES).filter(w=>S.armes[w]>=0).map(w=>ARMES[w].nom+" "+RANGS_ARME[S.armes[w]]+" (dextérité "+dextR(w)+")").join(" · ")}</dd>
      <dt>Renom</dt><dd>${S.renom} / 100 · ${renomNom(S.renom)}</dd>
      <dt>Forêt</dt><dd>${F.adoube?"adoubé":F.meute?"protégé de la meute":"crainte "+Math.min(F.crainte,FORET_SEUIL)+" / "+FORET_SEUIL} · ${st.domines} bête(s) dominée(s), ${F.merci} geste(s) de merci</dd>
      <dt>Varek</dt><dd>niveau ${f.varek}${S.varek.direct?" · vous avait vu "+S.varek.direct+" fois":""} · otages repris : ${S.varek.repris}, restés au fort : ${S.varek.captifs.length}</dd>
      <dt>Acquis rares</dt><dd>${ined.length?ined.join(", "):"aucun"}</dd>
      <dt>Défaites sans mort</dt><dd>${st.defaites} · fuites : ${st.fuites} · captures : ${st.captures} · surpris la nuit : ${st.surpris}</dd>
      <dt>Dragon</dt><dd>${D.mort?"mort":D.pacte?"lié par un pacte":pc(D.pv,DRAGON.pvMax)+" % de ses forces"}</dd></dl>
    ${rRevelations()}
    ${rHeritage()}
    ${rParties()}
    <div class="learn"><b>Questions pour le test</b><ul>
      <li>Avec le dragon : combat, soin ou entraînement ? Qu'est-ce qui vous a fait choisir cette voie ?</li>
      <li>La forêt vous a-t-elle craint, traqué ou adopté ? L'aviez-vous vu venir ?</li>
      <li>Êtes-vous monté reprendre un otage ? Qu'est-ce qui vous a décidé, ou retenu ?</li>
      <li>Quelle arme avez-vous gardée en main, et avez-vous changé en cours de combat ? Les remèdes d'Hilda ont-ils compté ?</li>
      <li>Quand Varek s'en est pris à vous, puis au village, qu'avez-vous fait, et avec qui ?</li>
      <li>Devant la vérité sur Orsan, qu'avez-vous choisi : le couvrir, l'Académie, le silence ? Pourquoi ?</li>
      <li>Avez-vous envie d'aller voir au-delà de Valdren ? Qu'est-ce qui vous a le plus intrigué ?</li>
      <li>Avez-vous ouvert vos archives ? Une confidence, ou son silence, vous a-t-elle appris quelque chose ?</li>
      <li>La fin obtenue vous a-t-elle paru découler de vos choix ?</li></ul></div>
    <div class="row"><button class="btn" data-a="rejouer">Rejouer autrement</button></div></div>`; }

function rTraque(){ return `<div class="card bad"><div class="eyebrow">Au matin · Varek a mis votre tête à prix</div><h2>Quelqu'un vous suit</h2>
  <p>Depuis la sortie de l'auberge, le même pas derrière le vôtre. Varek n'a pas digéré qu'on lui reprenne un otage. Il a payé un homme pour vous ramener.</p>
  <div class="acts">${actBtn("traque-face","Vous retourner et lui faire face","Chasseur de primes de niveau "+Math.max(12,varekNiv()-4)+", rusé. Si vous tombez, il vous livre au fort.","")}${actBtn("traque-fuir",`Le semer (${Math.round(clamp(.45+.1*S.evasion+.08*tl("agilite"),.05,.95)*100)} %)`,"Si vous échouez, il vous rattrape et frappe le premier.","")}</div></div>`; }
function rRaid(){const al=allies(true).map(a=>a.nom.toLowerCase()),abs=orsanAbsent();return `<div class="card bad"><div class="eyebrow">Au matin · offensive contre la Guilde</div><h2>La défense du Gué</h2>
  <p>${doctrinal()?"Varek ne vient pas piller les maisons. Ses renégats visent la caserne et le registre des Guildes.":"Les miliciens de Varek avancent pour soumettre Valdren et prendre la caserne."} ${abs?"Orsan est en mission. "+Maj(adjNoms())+" "+adjVb("tiennent","tient")+" la barrière.":"Orsan revient sur les remparts avec ses adjoints."} La garnison se bat, même sans vous.</p>
  <p class="small muted">Défense du Gué : ${defenseVillage()}. ${al.length?"Vos alliés : "+al.join(", ")+". ":""}Vous pouvez leur venir en aide ou rester à l’écart. La réputation d’un rang S dissuade la plupart des assauts.</p>
  <div class="acts">${actBtn("raid-face","Secourir la garnison","Affronter l'avant-garde avec les académiciens disponibles.","")}${actBtn("raid-non","Ne pas intervenir","Les rangs A couvriront la retraite. Ils subiront des pertes.","")}</div></div>`; }
function rOrsanDemis(fuite){ const G=S.garnison, r=G.relation;
  const posture=r>=3?"Orsan vous retrouve dans la cour. « Morvan double les rondes au sud. Varek viendra par le gué nord, il l'a toujours fait. Je le surveille moi-même, que ça lui plaise ou non. »":r>=1?"Orsan vous salue d'un signe de tête, sans un mot. On le voit chaque soir sur le chemin du gué nord, seul, sans ordres de personne.":"Orsan vous tourne le dos quand vous entrez. Il n'a pas oublié qui a écrit à l'Académie. Mais il est toujours là, et il garde le Gué à sa façon.";
  return `<div class="card"><div class="eyebrow">Guilde de Valdren · nouveau commandement</div><h2>Le commandant Morvan · rang A</h2>
  <p>Envoyé par l'Académie après le verdict, Morvan applique le règlement à la lettre et ne connaît pas la vallée. Orsan, démis, reste à Valdren : un académicien de rang S, sans ordres à donner, qui ne se prive pas de dire ce qu'il pense de ceux qu'on donne.</p>
  <p>${posture}</p>
  <p class="small muted">Défense du Gué : ${defenseVillage()}. Rang S présents : ${nbS()+1} (Orsan compris, sans commandement). Fortifications : ${G.fortif}/3.</p>
  <div class="acts">${actBtn("orsan-histoire","Parler à Orsan de Varek",r>=1?"Il n'a plus rien à protéger en se taisant.":"Il vous en veut. Il parlera peut-être quand même.","")}
  ${fuite?actBtn("orsan-fuites","Parler des fuites à Morvan","Varek frappe quand le commandant s'absente. Qui connaît ses dates de départ ?",""):""}
  ${fuite&&!S.espion.demasque?actBtn("accuser","Dénoncer un informateur","Une accusation se paie, juste ou fausse.",""):""}
  ${actBtn("orsan-fort","Aider Morvan à renforcer la garnison","Une demi-journée. Défense +2. Morvan accepte l'aide, pas les conseils.","une demi-journée",G.fortif>=3?"Village fortifié au maximum.":orsanAbsent()?"Morvan est en mission.":false)}
  ${actBtn("retour","Revenir au village","","sans temps")}</div></div>`; }
function rOrsan(){ const G=S.garnison, fuite=S.infos.some(i=>i.id==="pattern"||i.id==="pattern2")||pieces().length>0; if(destitue()) return rOrsanDemis(fuite);
  return `<div class="card"><div class="withp">${portrait("orsan",G.relation>=2?"confiance":S.nuit.soupcon>0?"mefiance":"neutre")}<div><div class="eyebrow">Guilde de Valdren · chaîne de commandement</div><h2>Orsan, chef de Guilde · rang S</h2></div></div>
  <p>Orsan commande cette antenne de l'Académie, corps d'élite autonome vis-à-vis des villages et des rois. Il répond à un commandement régional, dont il n'est pas le plus haut gradé. ${(()=>{ const a=adjEnPoste(); return a.length>=2?"Ses adjoints, Maëlys et Darian, s'aguerrissent en tenant le Gué, avec ou sans vous.":a.length===1?"Son adjoint"+(a[0]==="maelys"?"e":"")+", "+NOM_ADJ[a[0]]+", tient le Gué"+(S.role?" avec vous, "+(acad()?"son nouveau lieutenant":"l'éclaireur de la Guilde"):"")+".":"Ses deux adjoints ne sont plus là : la garnison tient le Gué sans eux."; })()}</p>
  <p class="small muted">Défense du Gué : ${defenseVillage()}. Rang S dans la garnison : ${nbS()+1} (Orsan compris). Fortifications : ${G.fortif}/3. Orsan juge la défense ${defenseVillage()>=menaceSelonOrsan()?"suffisante":"insuffisante"} face à ce qu'il sait de Varek.</p>
  <div class="acts">${actBtn("orsan-histoire","Interroger Orsan sur Varek","Ils ont servi dans la même infanterie. Orsan ne se confie qu'à ceux qui ont défendu le Gué à ses côtés.","")}
  ${adjEnPoste().includes("darian")&&!S.muets.darian?actBtn("darian-varek","Interroger Darian sur Varek","Il a servi sous ses ordres, avant la radiation.","sans temps",(S.darianV||{}).libre?"Déjà fait.":false):""}
  ${fuite?actBtn("orsan-fuites","Lui parler des fuites","Varek frappe quand Orsan part. Qui connaît ses dates de départ ?",""):""}
  ${fuite&&!S.espion.demasque?actBtn("accuser","Dénoncer un informateur","Une accusation se paie, juste ou fausse.",""):""}
  ${S.jv&&!(S.orsan2&&S.orsan2.confronte)?actBtn("confronter","Le confronter au journal de Varek","Mettre sa version face à celle que Varek a écrite. Il n'y aura pas de retour en arrière.",""):""}
  ${actBtn("orsan-fort","Renforcer la garnison","Une demi-journée pour organiser sentinelles, patrouilles et fortifications. Défense +2, et la garnison s'aguerrit.","une demi-journée",G.fortif>=3?"Village fortifié au maximum.":false)}
  ${actBtn("retour","Revenir au village","","sans temps")}</div></div>`; }
function rConseil(){ const conf=S.infos.some(i=>i.id==="confidence");
  const parole=conf?(doctrinal()?"« Varek et moi avons tenu la même ligne. Quand il a dénoncé le commandant qui revendait les rations des recrues, le tribunal l'a fait taire. J'étais là. J'aurais dû parler. Sa colère a des raisons, mais les enlèvements restent ses choix. »":"« Varek et moi avons tenu la même ligne. Un jour, il a battu à mort un prisonnier désarmé. J'étais là. La proclamation dit vrai, mais pas que je n'ai rien fait pour l'en empêcher. »")
    :"« La proclamation dit ce qu'il y a à dire. Nous avons tenu la même ligne, autrefois. Le reste ne regarde que l'Académie. »";
  return `<div class="card"><div class="eyebrow">Archives de la Guilde</div><h2>Deux soldats, deux chemins</h2><p>${parole}</p>
  ${conf?"":`<p class="small muted">Orsan se ferme. Il ne se livrera qu'à quelqu'un qui aura défendu le Gué à ses côtés (fortifications, offensive repoussée), ou qui lui aura parlé franchement.</p>`}
  <p>Orsan ajoute : « Une Guilde protège les routes et les habitants. Ce n'est pas un royaume. Et un rang S n'est pas invincible, seulement assez dissuasif pour changer la décision d'un assaillant. »</p><div class="acts">${actBtn("orsan-retour","Revenir au conseil","","sans temps")}</div></div>`; }
function rVeilleForet(){return `<div class="card night"><div class="eyebrow">Campement · au plus noir de la nuit</div><h2>Quelque chose marche entre les arbres</h2><p>La meute se tait. L'ours ne bouge plus. Au-dessus des fougères apparaissent deux bois noirs, puis une silhouette immense couverte d'écorce. ${morghalNomme()?"C'est "+NOM_CREATURE+", dont Azharel vous a parlé.":"Vous n'avez jamais rien vu de tel, et personne à Valdren ne vous en a parlé."} Elle ne fait pas partie de la meute.</p><p class="small muted">${impressionMorghal()} Affronter cette créature est facultatif. Une défaite vous coûtera 24 à 48 heures, mais les animaux vous soigneront.</p><div class="acts">${actBtn("morghal-face","Tenir sa position","Combat de niveau élevé. Une victoire offre une technique et des matériaux inconnus.","risqué")}${actBtn("morghal-fuir","Déguerpir dans les sous-bois","Éviter l'affrontement et progresser en évasion.","sûr")}</div></div>`;}
function rFumee(){return `<div class="card bad"><div class="eyebrow">Lisière · au petit matin</div><h2>Une fumée épaisse monte de Valdren</h2><p>Vous avez dormi en forêt. Ni les cloches, ni les messagers de la Guilde ne peuvent vous atteindre. Mais au loin, au-dessus du Gué, une fumée anormale s'élève : Varek attaque les défenses de la Guilde ${orsanAbsent()?"pendant l’absence d’Orsan":"malgré la présence d’Orsan"}.</p><div class="acts">${actBtn("fumee-retour","Courir défendre le village","Rejoindre "+(adjEnPoste().length?adjNoms()+" et ":"")+"les défenseurs.","urgence")}${actBtn("fumee-rester","Rester dans les bois","La défense combattra sans vous, avec un risque de pertes.","")}</div></div>`;}
function rParole(){return `<div class="card gold"><div class="withp">${portrait("dragon","indifference")}<div><div class="eyebrow">Écoute des Cendres · langage rare</div><h2>Azharel</h2></div></div><p>Ce n'est pas une voix humaine. Une pensée de feu traverse vos souvenirs. « Azharel », comprenez-vous enfin : son nom. Cette capacité n'appartient qu'aux êtres qu'il a admis près de lui.</p>${Object.values(S.scene.rep||{}).map(x=>`<p style="border-left:3px solid var(--gold,#e0b95a);padding-left:10px"><i>${esc(x)}</i></p>`).join("")}<div class="acts">${actBtn("parole-guerre","Lui demander ce qu'il sait de Varek","Les dragons perçoivent les intentions anciennes.","",(S.scene.rep||{}).guerre?"Déjà demandé : voir votre journal.":false)}${actBtn("parole-foret","Lui demander ce qui marche la nuit","Une créature qui inquiète même le Vieux Gris.","",(S.scene.rep||{}).foret?"Déjà demandé.":false)}${actBtn("parole-retour","Retourner à l'antre","","sans temps")}</div></div>`;}
function rVerdict(){ const sc=S.scene; sc.choix=sc.choix||[]; const V=S.varek;
  const fin=`${conseilsVarek()}<div class="acts">${actBtn("verdict-arret","L'arrêter : prison de la Guilde, puis transfert à l'Académie","Cinq jours avant le transfert. D'ici là, il reste dans les cellules du Gué.","")}${actBtn("verdict-libre","Le laisser partir, en camouflant sa fuite","Officiellement, il s'est échappé. Vos compagnons d'armes, eux, sauront.","")}${sc.grace?"":actBtn("verdict-tuer","Le tuer","Il n'y aura ni procès, ni transfert. Il y aura des témoins.","")}${actBtn("verdict-paix",doctrinal()?"Négocier un armistice":"Le bannir de la région",doctrinal()?"La Guilde est sauve, mais ses accusations devront être examinées.":"Vous lui imposez l'exil plutôt qu'une prison.","",(sc.refus&&sc.refus.paix)?"Il a refusé.":false)}${sc.parle&&sc.choix.includes("confidence")&&recoupeVarek()?actBtn("verdict-rupture",doctrinal()?"Lui proposer de témoigner, avec Orsan, devant le commandement":"Le juger devant Valdren, au grand jour",doctrinal()?"Faire juger l'injustice qui l'a fait basculer, et pas seulement ses actes.":"Que le village sache ce qu'il est, et ce que la proclamation taisait.","",(sc.refus&&sc.refus.rupture)?"Il a refusé.":false):""}</div>`;
  const refus=sc.refusTexte?`<p class="small" style="border-left:3px solid var(--line);padding-left:8px">${esc(sc.refusTexte)}</p>`:"";
  if(sc.parle) return `<div class="card gold"><div class="withp">${portrait("varek",V.respect>=2?"respect":V.respect<0?"defi":"neutre")}<div><h2>Varek est vaincu, pas son histoire</h2></div></div>${sc.lignes.map(l=>`<p>${esc(l)}</p>`).join("")}${refus}<p class="small muted">Varek : ${respectNom(V.respect)}.</p>${fin}</div>`;
  const sujets=S.infos.filter(i=>i.sujet==="varek");
  return `<div class="card gold"><h2>Varek est vaincu, pas son histoire</h2><p>${sc.lieu==='fort'?'Ses hommes jettent leurs armes dans la cour du fort.':'La milice recule, Orsan reprend la tête de la Guilde.'} Face à vous, Varek dépose son arme.${S.jv&&sc.lieu==='fort'?' Dans la tour, vous trouvez sa lame et son journal de bord.':''}${sc.serre?" Le combat s'est joué à un souffle : il le sait, et vous regarde autrement.":S.varek.crainte?" Vous l'avez dominé. Il évite votre regard.":""} Que lui dire, avant de décider de son sort ?</p>${refus}
  ${sujets.length?`<p class="small muted">Choisissez jusqu'à deux choses que vous savez, ou croyez savoir, sur lui. Ce que vous lui opposez dira aussi qui vous êtes.</p>
  <ul class="plain">${sujets.map(i=>`<li><button class="pill ${sc.choix.includes(i.id)?"ok":""}" data-a="vsel-${i.id}" style="text-align:left;white-space:normal;font-family:var(--body);font-size:.84rem;padding:5px 10px" ${!sc.choix.includes(i.id)&&sc.choix.length>=2?"disabled":""}>${sc.choix.includes(i.id)?"☑":"☐"} ${esc(i.texte)} <span class="muted">· ${esc(i.source)}${i.avis?" · vous "+(i.avis==="crois"?"y croyez":"en doutez"):""}</span></button></li>`).join("")}</ul>
  <div class="row"><button class="pill ${sc.citer?"ok":""}" data-a="vciter">${sc.citer?"☑":"☐"} Nommer mes sources</button><button class="btn" data-a="vparler" ${sc.choix.length?"":"disabled"}>Lui parler</button></div>`:`<p class="small muted">Vous ne savez rien de lui, sinon ce qu'en dit la proclamation.</p>`}
  <div class="eyebrow" style="margin-top:6px">Ou décider sans un mot</div>${fin}</div>`; }
const respectNom=r=>r>=2?"il vous respecte":r===1?"il vous écoute":r===0?"il vous jauge":"il vous méprise";
function rAtelier(){ let b="";
  Object.keys(ARMES).forEach(w=>{ const lvl=S.armes[w],k=coutArme(w),A=ARMES[w];
    const plus=[2,3].filter(n=>lvl>=0&&lvl+n<=3&&lvl+n<=armeMax()).map(n=>{ const k2=coutArmeN(w,n), d=delaiForge(n); return actBtn("forgeN-"+n+"-"+w,"Forge intense : "+A.nom+" +"+n+" rangs","Prête "+(d?"dans "+(d+1)+" jours":"demain à l'aube")+".",matTxt(k2.n,k2.cur),k2.off); }).join("");
    b+=plus; b+=actBtn("forger-"+w,lvl<0?"Faire forger : "+A.nom:lvl>=3?A.nom+" de rang S":"Améliorer : "+A.nom+" (rang "+RANGS_ARME[lvl]+" → "+RANGS_ARME[lvl+1]+")",A.desc+(lvl>=0&&lvl<3?" Chaque rang : attaque +3.":""),k.n?matTxt(k.n,k.cur):"",k.off); });
  b+=actBtn("retour","Repartir","Sans rien commander. Le temps ne passe pas.","");
  if(S.mat.nuit&&!S.obj.lameNuit)b+=actBtn("forger-nuit","Façonner la lame de nuit","La ramure de Morghal devient un équipement exceptionnel : attaque +6.","1 bois nocturne");
   return `<div class="card"><div class="eyebrow">Village de Valdren · l'atelier</div><h2>Ivan, maître forgeron</h2>
    <p>${acad()?"« La guilde paie en bons. Je forge pour ses gens à hauteur de leur rang, pas au-dessus. »":mixte()?"« L'éclaireur de la Guilde, maintenant ? Alors je prends tout : tes crocs, ton bois, ta carapace, et les bons de la Guilde. Avec les deux, je peux monter plus haut. »":"« Pas de registre, pas de bons. Apporte-moi de quoi travailler : des crocs pour une dague, du bois de fer pour un arc, de la carapace pour une lame. »"}</p>
    <p class="small muted">Vous avez : ${acad()?S.mat.bons+" bons de forge":["bois","crocs","carapace"].map(k=>S.mat[k]+" "+MATS[k]).join(", ")+(mixte()?", "+(S.mat.bons||0)+" bons de forge":"")}. Une commande ne vous coûte pas de temps : elle est prête le lendemain à l'aube.${affinite("epee")?" Votre école est celle de l'épée : vous y progressez plus vite.":" Personne ne vous a appris l'épée : vous progressez plus vite à la dague et à l'arc."}</p>
    ${commandes().length?`<div class="small"><b>Sur l'enclume :</b> ${commandes().map(o=>ARMES[o.w].nom+(S.armes[o.w]<0?" (neuve)":" → rang "+RANGS_ARME[Math.min(3,S.armes[o.w]+o.n)])+", prête le jour "+o.jour+" à l'aube").join(" · ")}</div>`:""}
    <div class="acts">${b}${btnEcouter("forgeron")}</div>${carteConvoi()}</div>`; }
const HILDA_REPROCHE=.5; // sous cette part de vos PV, Hilda vous reçoit avec un reproche (valeur réglable)
const humeurHilda=()=>S.pv<pvMax()*HILDA_REPROCHE?"reproche":S.reco.guerisseuse?"confiance":acad()?"mefiance":"neutre";
function rHerbo(){ let b=""; const sc=S.scene;
  Object.keys(REMEDES).forEach(k=>{ const R=REMEDES[k]; b+=actBtn("remede-"+k,R.nom,R.desc,"1 "+PLANTES[R.cout]+" · vous : "+S.plantes[R.cout],S.plantes[R.cout]>0?false:"Il vous faut 1 "+PLANTES[R.cout]+"."); });
  b+=actBtn("retour","Repartir","Le temps ne passe pas.","");
  return `<div class="card"><div class="withp">${portrait("hilda",humeurHilda())}<div><div class="eyebrow">Village de Valdren · l'herboristerie</div><h2>Hilda</h2></div></div>
    <p>${esc(sc.msg||(acad()?"« Tu ne me rapportes que ce qui pousse au bord des chemins. Sors un peu, la nuit, et je te ferai mieux. »":"« Montre-moi ce que tu as trouvé là où personne ne va. »"))}</p>
    <p class="small muted">La ronce-miel vient de la lisière, la mousse noire du marais, le lichen de la gorge, les simples des chemins de mission, la fleur de cendre du dragon.</p>
    <div class="acts">${b}${btnEcouter("guerisseuse")}</div></div>`; }
function rCharge(){const al=alliesBataille("final");return `<div class="card bad"><div class="withp">${portrait("varek","defi")}<div><div class="eyebrow">Matin du trente-sixième jour</div><h2>Varek engage ses dernières forces</h2></div></div>
  <p>Varek ne partira pas sans s'être présenté face à la Guilde. ${doctrinal()?"Son objectif est la Guilde et, ensuite, le commandement régional de l’Académie.":"Il veut établir son pouvoir sur la vallée."}</p>
  <p class="small muted">${chargeExplication()} Étapes : ${phasesBataille("final").map(p=>p.varek?"Varek":p.nom).join(" → ")}. Avec vous : ${al.map(a=>a.nom).join(", ")}. Le village n'est pas défendu par un seul aventurier.</p><div class="acts">${actBtn("charge","Rejoindre la bataille","Les lignes de la Guilde se déploient autour de vous.","bataille finale")}</div></div>`;}

function MOTEUR_resoudre(){
  if(!S.fin&&S.scene.t==="carte"&&S.evt.length&&S.evt[0].t==="reveil") S.scene=S.evt.shift();
  else if(S.fin&&S.scene.t!=="issue"&&S.scene.t!=="fin") S.scene={t:"fin"};
  else if(S.charge&&!S.fin&&S.scene.t!=="issue"&&S.scene.t!=="reveil"&&!(S.scene.t==="combat"&&(S.scene.c.final||S.scene.c.epreuve))&&S.scene.t!=="verdict") S.scene={t:"charge"};
  else if(!S.fin&&S.origine&&S.scene.t==="carte"&&S.evt.length){ const e=S.evt[0];
    if(e.t==="fumee"&&e.j!=null&&S.jour>e.j){ const ap=fumeeManquee(); S.scene={t:"issue",titre:"Trop tard pour la fumée",cls:"bad",texte:"Quand vous regagnez la lisière, la fumée est retombée depuis longtemps. Varek a frappé la Guilde sans vous.",xp:null,appris:ap.concat(S.notes)}; S.notes=[]; }
    else if(raidPasse(e)){ S.evt.shift(); const sc=raidManque(e); sc.appris=sc.appris.concat(S.notes); S.notes=[]; S.scene=sc; }
    else S.scene=S.evt.shift(); }
  }
function MOTEUR_html(){ const t=S.scene.t;
  return t==="carte"?rCarte():t==="antre"?rAntre():t==="fort"?rFort():t==="combat"?rCombat():t==="issue"?rIssue():t==="cellule"?rCellule():t==="dehors"?rDehors():t==="loup"?rLoup():t==="rival"?rRival():t==="soumis"?rSoumis():t==="foret"?rForet():t==="charge"?rCharge():t==="grace"?rGrace():t==="convoc"?rConvoc():t==="invitVarek"?rInvitVarek():t==="varekNuit"?rVarekNuit():t==="verite"?rVerite():t==="fauxCircule"?rFauxCircule():t==="confront"?rConfront():t==="piegeInfo"?rPiegeInfo():t==="bramRetour"?rBramRetour():t==="convoiScene"?rConvoiScene():t==="boutique"?rBoutique():t==="reveil"?rReveil():t==="tenir"?rTenir():t==="verif"?rVerif():t==="raidA"?rRaidA():t==="raidB"?rRaidB():t==="cellules"?rCellules():t==="varekForet"?rVarekForet():t==="sicaire"?rSicaire():t==="achat"?rAchat():t==="assaut"?rAssaut():t==="piege"?rPiege():t==="role"?rRole():t==="veille"?rVeille():t==="ami"?rAmi():t==="traque"?rTraque():t==="raid"?rRaid():t==="orsan"?rOrsan():t==="conseil"?rConseil():t==="veilleForet"?rVeilleForet():t==="fumee"?rFumee():t==="parole"?rParole():t==="verdict"?rVerdict():t==="archives"?rArchives():t==="confier"?rConfier():t==="accuser"?rAccuser():t==="atelier"?rAtelier():t==="herbo"?rHerbo():t==="reddition"?rReddition():t==="prison"?rPrison():t==="ysCellule"?rYsCellule():rFin(); }

const KEY="epreuve-valdren-v089", KEY_0883="epreuve-valdren-v0883", KEY_0882="epreuve-valdren-v0882", KEY_0881="epreuve-valdren-v0881", KEY_088="epreuve-valdren-v088", KEY_0875="epreuve-valdren-v0875", KEY_0874="epreuve-valdren-v0874", KEY_0873="epreuve-valdren-v0873", KEY_0872="epreuve-valdren-v0872", KEY_ANCIENNE="epreuve-valdren-v085", KEY_0871="epreuve-valdren-v0871";
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function load(){ try{ let o=JSON.parse(localStorage.getItem(KEY));
  if(!o){ o=JSON.parse(localStorage.getItem(KEY_0883)||localStorage.getItem(KEY_0882)||localStorage.getItem(KEY_0881)||localStorage.getItem(KEY_088)||localStorage.getItem(KEY_0875)||localStorage.getItem(KEY_0874)||localStorage.getItem(KEY_0873)||localStorage.getItem(KEY_0872)||localStorage.getItem(KEY_0871)||localStorage.getItem(KEY_ANCIENNE)); if(o&&o.v===85&&o.scene){ localStorage.setItem(KEY,JSON.stringify(o)); } }
  if(o&&o.v===85&&o.scene) return o; }catch(e){} return null; }
function ouvrirRival(){ S.rival.vu++; S.rival.jour=S.jour; aller({t:"rival"}); }
// Après une rencontre nocturne : le jour se lève seulement maintenant, puis le compte rendu mis de côté s'affiche.
function apresRencontre(){ const d=S.apresRival; if(!d) return false; S.apresRival=null; avancer(d.adv||0); if(d.issue){ aller(d.issue); return true; } return false; }


function MOTEUR_action(a){
if(a==="orig-acad"||a==="orig-aven"){ S=nouvellePartie(a.slice(5)); S.tuto=false; S.profil=BANC.profil==="aucun"?null:BANC.profil; }
    else if(a==="banc") BANC.ouvert=!BANC.ouvert;
    else if(a.startsWith("banc-doctrine-")) BANC.doctrine=a.slice(14);
    else if(a.startsWith("banc-espion-")) BANC.espion=a.slice(12);
    else if(a.startsWith("banc-profil-")) BANC.profil=a.slice(12);
    else if(a==="archives") ouvrirArchives(); else if(a==="arch-retour") quitterArchives(); else if(a.startsWith("arch-tab-")) S.scene.onglet=a.slice(9);
    else if(a.startsWith("iret-")){ const i=S.infos.find(x=>x.id===a.slice(5)); if(i) i.retenue=!i.retenue; }
    else if(a.startsWith("iavis-")){ const v=a.slice(6,11), i=S.infos.find(x=>x.id===a.slice(12)); if(i) i.avis=i.avis===v?"":v; }
    else if(a.startsWith("iconf-")) aller({t:"confier",info:a.slice(6),citer:false,prev:S.scene.prev});
    else if(a==="conf-citer") S.scene.citer=!S.scene.citer;
    else if(a.startsWith("cv-")) convocChoix(a.slice(3));
    else if(a==="boutique") aller({t:"boutique"}); else if(a.startsWith("bt-")) boutique(a.slice(3));
    else if(a.startsWith("rv-")) reveilChoix(a.slice(3)); else if(a.startsWith("tn-")) tenirChoix(a.slice(3));
    else if(a.startsWith("ecouter-")) ecouter(a.slice(8));
    else if(a.startsWith("vf-")) verifChoix(a.slice(3));
    else if(a.startsWith("conf-")) confier(a.slice(5));
    else if(a==="orsan-fuites") parlerFuites(); else if(a==="accuser") aller({t:"accuser"}); else if(a.startsWith("acck-")) aller({t:"accuser",k:a.slice(5),sel:[],prive:S.scene.prive}); else if(a==="acc-retour") aller({t:"accuser",prive:S.scene.prive}); else if(a==="enq-prive") aller({t:"accuser",prive:true}); else if(a.startsWith("accp-")){ const id=a.slice(5),L=S.scene.sel=S.scene.sel||[]; S.scene.sel=L.includes(id)?L.filter(x=>x!==id):L.concat(id); } else if(a==="acc-go") accuserV3();
    else if(a==="enq-piege") aller({t:"piegeInfo"}); else if(a==="cf-denoncer"){ const k=S.scene.k; (S.confrontEnSuspens||{})[k]=false; denoncer(k); } else if(a==="cf-suspendre"){ const k=S.scene.k; (S.confrontEnSuspens=S.confrontEnSuspens||{})[k]=true; S.espion.alerte=true; perso("J'ai laissé "+SUSPECTS[k].nom+" repartir. Il sait que je sais."); aller({t:"carte"}); } else if(a.startsWith("enq-reprendre-")) aller({t:"confront",k:a.slice(14)}); else if(a==="cf-marchander") marchander(S.scene.k); else if(a.startsWith("agr-")) agentChoixRavito(a.slice(4)); else if(a==="vk-moulin"){ (S.rdv=S.rdv||{}).route="invite"; aller({t:"varekNuit",st:0}); } else if(a==="vk-infil") infiltrer(); else if(a.startsWith("vkn-")) varekNuitChoix(a.slice(4)); else if(a.startsWith("ag-")) agentChoix(a.slice(3)); else if(a.startsWith("pg-")) tendrePiege(a.slice(3)); else if(a==="enq-guet") guetter();
    else if(a.startsWith("vsel-")){ const id=a.slice(5),c=S.scene.choix=S.scene.choix||[]; if(c.includes(id)) S.scene.choix=c.filter(x=>x!==id); else if(c.length<2) c.push(id); }
    else if(a==="vciter") S.scene.citer=!S.scene.citer; else if(a==="vparler") parlerVarek();
    else if(a==="rejouer") S=nouvellePartie();
    else if(a.startsWith("mission-")) mission(+a.slice(8));
    else if(a.startsWith("sect-")) secteur(a.slice(5));
    else if(a==="repos") repos(); else if(a==="ilva") ilva(); else if(a==="orsan-visite") visiterOrsan();else if(a==="orsan-histoire") parlerOrsan();else if(a==="orsan-fort") fortifier();else if(a==="orsan-retour") visiterOrsan(); else if(a==="entrainer") entrainer();
    else if(a==="forge-pub") forge(false); else if(a==="forge-sec") forge(true);
    else if(a==="sortir") sortir(); else if(a==="crete") versCrete();
    else if(a==="rentrer"){ avancer(1); aller({t:"carte"}); }else if(a==="camper") dormirForet();else if(a==="morghal-face") morghal();else if(a==="morghal-fuir") fuirMorghal();else if(a==="fumee-retour") fumeeRetour();else if(a==="fumee-rester") fumeeIgnorer();
    else if(a==="loup-soin") loupSoigner(); else if(a==="loup-tuer") loupAchever(); else if(a==="loup-laisser"){ avancer(1); aller({t:"carte"}); }
    else if(a.startsWith("soumis-")) soumettre(a.slice(7));
    else if(a==="foret-ok") foretAccepter(); else if(a==="foret-non") foretRefuser(); else if(a==="foret-face") chefDeMeute(); else if(a==="foret-fuir") foretEsquiver();
    else if(a==="duel") duel(); else if(a==="ensemble") entrainerEnsemble(); else if(a==="eviter"){ if(!apresRencontre()) aller({t:"carte"}); }
    else if(a==="antre") arriverAntre(); else if(a==="engager") engager(S.scene.e);
    else if(a==="rebrousser") finVisite("Vous redescendez de la Crête","Vous n'avez pas combattu, mais vous ne revenez pas les mains vides : vous savez un peu mieux ce qui vit là-haut.","mid");
    else if(a==="fouiller") fouiller(); else if(a==="soin") soignerDragon(); else if(a.startsWith("veille-")) veille(a.slice(7)); else if(a.startsWith("offrir-")) offrir(a.slice(7)); else if(a==="exo") exercice(); else if(a==="ami-partir"){ avancer(1); aller({t:"carte"}); }else if(a==="ecoute-dragon") ecouterDragon();else if(a==="parler-dragon") aller({t:"parole"});else if(a.startsWith("parole-")&&a!=="parole-retour") interrogerDragon(a.slice(7));else if(a==="parole-retour") aller({t:"ami",msg:"Azharel referme les yeux, mais le dialogue peut reprendre."});
    else if(a==="fort") arriverFort(); else if(a==="defier") defier(); else if(a==="sauver") sauvetage(); else if(a==="traque-face") traque(true); else if(a==="traque-fuir") traque(false); else if(a==="raid-face") raid(); else if(a==="raid-non") raidAbstenir(); else if(a==="lecon") lecon(); else if(a==="atelier") aller({t:"atelier"}); else if(a==="herbo") aller({t:"herbo"}); else if(a==="retour") aller({t:"carte"}); else if(a==="forger-nuit")forgerNuit();else if(a.startsWith("forgeN-")){ const p=a.split("-"); forgerArme(p[2],+p[1]); } else if(a.startsWith("maitresse-")){ S.convoi.maitresseFaite=true; forgerArme(a.slice(10),1,true); } else if(a.startsWith("cv0-")) convoiChoix(a.slice(4)); else if(a==="cvs-ivan") aller({t:"atelier"}); else if(a.startsWith("br-")) bramChoix(a.slice(3)); else if(a.startsWith("ys-")) ysoldeChoix(a.slice(3)); else if(a.startsWith("vt-")) veriteChoix(a.slice(3)); else if(a.startsWith("fx-")) fauxChoix(a.slice(3)); else if(a.startsWith("armeA-")){ const w=a.slice(6); S.convoi.armeAFaite=true; const n=Math.max(1,2-Math.max(0,S.armes[w])); if(S.armes[w]<0){ S.armes[w]=0; } commandes().push({w,n:S.armes[w]<0?1:2-S.armes[w],jour:S.jour+1}); aller({t:"issue",titre:"Ivan s'y met",cls:"ok",xp:null,texte:"Ivan prend votre "+ARMES[w].nom.toLowerCase()+". « Demain, à l'aube. »",appris:["Rang A demain matin."]}); }else if(a.startsWith("forger-")) forgerArme(a.slice(7)); else if(a.startsWith("remede-")) preparer(a.slice(7)); else if(a.startsWith("boire-")) boire(a.slice(6)); else if(a.startsWith("equiper-")) S.arme=a.slice(8); else if(a==="charge") lancerBataille("final"); else if(a==="raid-participer") participerRaid(); else if(a==="raidA-go") lancerBataille("piege"); else if(a==="raidA-laisser"){ finir("orsanEnleve"); aller({t:"fin"}); } else if(a==="raidB-go") secoursRival(); else if(a==="raidB-laisser") abandonRival(); else if(a==="verdict-libre") verdict("libre"); else if(a==="verdict-tuer") verdict("tuer"); else if(a==="grace-oui"){ const p=S.scene.prev; p.grace=true; S.scene=p; } else if(a==="grace-non") commencerEpilogue("mort"); else if(a==="cellules"){ if(ysCellulePossible()) aller({t:"ysCellule"}); else aller({t:"cellules"}); } else if(a==="cell-liberer") libererVarek(); else if(a==="cell-tuer") tuerEnCellule(); else if(a==="cell-parler") parlerVarekCellule(); else if(a==="fort-fouiller") fouillerFort(); else if(a==="fort-secret") fouillerSecret(); else if(a==="cell-partir") aller({t:"carte"}); else if(a==="foret-varek") { noterRecit(); S.post.parti=true; avancer(1); aller({t:"carte"}); } else if(a==="confier-journal") confierJournal(); else if(a==="confronter") confronterOrsan(); else if(a==="achat-oui") achatRepondre(true); else if(a==="achat-non") achatRepondre(false); else if(a==="sicaire-face") combatSicaire(); else if(a==="sicaire-fuir") fuirSicaire(); else if(a==="assaut") preparerAssaut("commando"); else if(a==="assaut-guilde") preparerAssaut("guilde"); else if(a==="assaut-go") lancerPhase(); else if(a==="assaut-annuler") annulerAssaut(); else if(a==="piege-courir") lancerPiege(); else if(a==="piege-laisser") laisserPiege(); else if(a==="role-oui") roleRepondre(true); else if(a==="role-non") roleRepondre(false); else if(a.startsWith("interroger-")) interrogerCaptif(a.slice(11)); else if(a==="repartir"){ avancer(1); aller({t:"carte"}); }
    else if(a.startsWith("red-")) redditionChoix(a.slice(4)); else if(a==="prison") aller({t:"prison"}); else if(a==="pr-ecouter") ecouterPrisonniers(); else if(a.startsWith("pr-int-")) interrogerPrisonnier(a.slice(7)); else if(a.startsWith("pr-det-")) interrogerDetenu(a.slice(7)); else if(a==="darian-varek") interrogerDarian(); else if(a==="ysc-suite") ysCelluleVue();
    else if(a.startsWith("c-")) agir(a.slice(2));
    else if(a==="continuer"){ const su=S.scene.suite; if(su==="rival"&&!S.fin) ouvrirRival();else if(su==="duelFinal")defier(true);else if(su==="phase")lancerPhase();else if(su==="role")aller({t:"role"});else if(su==="revelation")revelation(false);else if(su==="verite")aller({t:"verite"});else if(su&&su.startsWith("confront-"))aller({t:"confront",k:su.slice(9)});else if(su&&su.startsWith("denonce-"))denoncer(su.slice(8));else { if(!S.evt.some(e=>e.t==="fumee"))S.camp.eloigne=false; if(su==="cellule"||!apresRencontre()) aller(su==="cellule"?{t:"cellule"}:{t:"carte"}); } }
    else if(a==="evasion") evasion(); else if(a==="cuisines") cuisines();else if(a==="verdict-arret")verdict("arret");else if(a==="verdict-paix")verdict("paix");else if(a==="verdict-rupture")verdict("rupture");
}
// v0.9.6.2 · Noms populaires : plus aucune créature ni figure ordinaire ne porte le nom des Failles (Ours dominant, Lynx des corniches, Ogre brise-pierre, Traqueur silencieux, Chimère de mauvais augure, Errant sans bannière, armurier venu d'on ne sait où). Sur la carte, « les confins » et leur « ? ». Identifiants internes inchangés.
// v0.9.6.3 · Rencontre nocturne avant l'aube, témoins présents au village, captivité nommée, confiance d'Orsan selon les faits, adjoint détenu hors de la colonne, charge au bouclier après le coup, combattants secondaires, reddition (capturer, laisser fuir, achever), avantages du titre, prison de la Guilde, Ysolde chez Varek.
// v0.9.6.4 · Portraits validés de onze personnages, affichés à chaque interaction avec un personnage nommé (écrans d'issue compris) ; Ilva devient Hilda dans les portraits ; Mathurin et Hadric nommés ; Ours à crinière ; Varek le vengeur et Varek le sanguinaire ; Ysolde n'est plus « une vieille dame ».
// v0.9.6.5 · Banc graphique : toile nette sur écran Retina et qualité qui remonte (G-02) ; combat lisible en paysage téléphone (E-05) ; quatre caméras de combat (G-05) ; élans, postures, portraits et fondus sans à-coups (G-03) ; portrait dans les notifications (E-04) ; repères de la carte (E-01) ; antre de nuit plus sombre (E-02) ; parade qui sonne l'acier (E-03) ; Ysolde, Hilda, Kael, Séléna, Hadric, Varek et l'Ours à crinière redessinés, Ysolde relevée, Hilda la plus petite (2.B, 2.C) ; attaques spéciales en constantes, sans changer les valeurs (J-03) ; le tour de combat est enregistré dès qu'il est résolu, cibles tactiles du combat et de la carte portées à 40 px (J-04).
const MOTEUR_VERSION="v0.9.6.5";

