// Valdren graphique : espace de noms et outils communs.
// Tout le code graphique vit sous VG pour ne jamais heurter les noms du moteur (S, K, F, E, $, esc…).
const VG = { v: "1.0" };

VG.u = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIn = t => Math.pow(clamp(t, 0, 1), 3);
  const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const backOut = t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  // cloche 0→1→0, sommet en p
  const bell = (t, p = .5) => { t = clamp(t, 0, 1); return t < p ? smooth(t / p) : smooth((1 - t) / (1 - p)); };
  const TAU = Math.PI * 2;

  // hasard reproductible
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = (typeof seed === "number" ? seed : hash(seed)) | 0;
    const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.r = (a, b) => a + f() * (b - a);
    f.i = (a, b) => Math.floor(a + f() * (b - a + 1));
    f.pick = arr => arr[Math.floor(f() * arr.length)];
    f.chance = p => f() < p;
    return f; };

  // bruit de valeur 1D / 2D, et sa version fractale
  const h1 = (i, s) => { let x = Math.imul(i ^ (s * 374761393), 668265263); x = (x ^ x >>> 13) * 1274126177; return ((x ^ x >>> 16) >>> 0) / 4294967296; };
  const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i, s), h1(i + 1, s), u); };
  const fbm1 = (x, s = 0, oct = 4, gain = .5) => { let a = 1, f = 1, v = 0, n = 0; for (let o = 0; o < oct; o++) { v += a * noise1(x * f, s + o * 17); n += a; a *= gain; f *= 2; } return v / n; };
  const h2 = (i, j, s) => h1(i * 73856093 ^ j * 19349663, s);
  const noise2 = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), ux), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), ux), uy); };

  // couleurs : "#rrggbb" -> [r,g,b]
  const hex = c => { if (Array.isArray(c)) return c; c = c.replace("#", ""); if (c.length === 3) c = c.split("").map(x => x + x).join(""); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (c, a = 1) => { const [r, g, b] = hex(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]; };
  const mixc = (a, b, t, al = 1) => rgba(mix(a, b, t), al);
  const shade = (c, k) => k >= 0 ? mix(c, "#ffffff", k) : mix(c, "#000000", -k);

  return { clamp, lerp, smooth, easeOut, easeIn, easeInOut, backOut, bell, TAU, hash, rng, noise1, fbm1, noise2, hex, rgba, mix, mixc, shade };
})();

// Valeurs réglables de la couche graphique (listées dans le compte rendu). Durées en secondes, tailles en pixels CSS.
VG.K = {
  // G-02 · définition de la toile
  TOILE_MPX_ORDI: 5.2e6,   // plafond de pixels de la toile sur ordinateur : un écran Retina de 1440×900 est rendu à 2×
  TOILE_MPX_TEL: 2.4e6,    // plafond sur téléphone et tablette (pointeur tactile) : celui de la v0.9.6.4, rien de plus lourd
  TOILE_DPR_MAX: 2,        // densité d'écran maximale prise en compte
  TOILE_RATIO_MIN: .5,     // définition plancher (pixels de toile par pixel CSS)
  QUALITE_MIN: .55,        // la qualité adaptative ne descend pas sous cette part de la définition visée
  QUALITE_BAISSE: .8,      // facteur appliqué quand les images ralentissent
  QUALITE_HAUSSE: 1.15,    // facteur appliqué quand elles redeviennent rapides (jamais au-delà de 1)
  IMAGE_LENTE_MS: 30,      // intervalle médian entre deux images au-delà duquel on baisse
  IMAGE_VIVE_MS: 20,       // intervalle médian en deçà duquel on remonte
  QUALITE_FENETRE: 90,     // nombre d'images par mesure
  QUALITE_ATTENTE: 4,      // délai minimal entre deux changements ; doublé à chaque rechute (baisse peu après une hausse)
  QUALITE_RECHUTE: 12,     // une baisse moins de 12 s après une hausse compte comme une rechute
  QUALITE_ATTENTE_MAX: 120,
  // E-05 · combat : la zone de la scène s'agrandit en cours de combat si l'interface libère au moins cette part de la hauteur
  ZONE_GAIN: .06,
  // G-03 · fluidité (avec « mouvement » coupé : pas de fondu, pas de respiration, caméra fixe)
  FONDU_DECOR: .5,         // fondu enchaîné entre deux décors, en secondes (0,42 s en v0.9.6.4)
  FONDU_PORTRAIT: .35,     // fondu du portrait quand l'expression ou la personne change, en secondes
  POSTURE_MS: 260,         // passage d'une posture durable à une autre (garde, coup lourd préparé, sommeil du dragon…), en ms
  TOUCHE_MS: 360,          // sursaut d'un personnage touché, d'un seul tenant, en ms
  // G-05 · caméras de combat : profil, trois quarts côté héros, trois quarts côté adversaire, animée
  CAM_MODES: ["profil", "heros34", "ennemi34", "anime"],
  CAM34_K_AVANT: 1.22,     // trois quarts : échelle du combattant au premier plan
  CAM34_K_FOND: .8,        // … du combattant en retrait
  CAM34_Y_AVANT: 2.2,      // … décalage vertical du premier plan, en unités de scène (plus bas, plus près)
  CAM34_Y_FOND: -3,        // … du fond (plus haut, plus loin)
  CAM34_U_AVANT: .04,      // … le premier plan s'écarte vers son bord (part de la largeur)
  CAM34_U_FOND: .05,       // … le fond se rapproche du centre
  CAM34_TOURNE: .9,        // … le premier plan est un peu tassé en largeur : il paraît tourné vers nous
  CAM34_PROF_AVANT: 1.1,   // … parallaxe du premier plan (0,75 pour tous en profil)
  CAM34_PROF_FOND: .45,    // … parallaxe du fond
  CAM34_SUITE: .5,         // … les alliés et les figurants suivent leur camp à moitié
  CAM_TRANSITION: 3.2,     // vitesse du passage d'un cadrage à l'autre (par seconde ; plus haut = plus vif)
  CAM_Z_REPOS: 1.06,       // animée : zoom entre les tours
  CAM_Z_ELAN: 1.28,        // animée : rapproché sur l'attaquant à l'élan (borné pour que les combattants restent dans la zone libre)
  CAM_Z_IMPACT: 1.1,       // animée : recul à l'impact
  CAM_Z_LARGE: 1,          // animée : plan large aux tours de lecture
  CAM_VERS_CIBLE: .3,      // animée : à l'élan, la visée glisse de l'attaquant vers sa cible de cette part
  CAM_V_ELAN: 7,           // animée : vitesses de la caméra (par seconde), à l'élan…
  CAM_V_IMPACT: 4,         // … à l'impact…
  CAM_V_LARGE: 2.5,        // … vers le plan large…
  CAM_V_REPOS: 1.6,        // … et entre les tours
  CAM_TRAVELLING: .035,    // animée : amplitude du travelling entre les tours (part de la largeur de la zone)
  CAM_TRAVELLING_S: 11,    // … durée d'un aller-retour, en secondes
  CAM_MARGE: 8,            // marge gardée entre un combattant et le bord de la zone libre, en pixels CSS
  // E-01 · carte : la bulle d'un lieu sans action, ouverte au toucher, se referme après ce délai (ms)
  REPERE_MS: 5000,
  REPERE_CIBLE: 40,       // … taille minimale de sa zone tactile, en pixels CSS (J-04 : sous 40 px, le doigt la manque sur téléphone)
  // E-02 · antre d'Azharel la nuit : opacité de l'ombre loin du lit de braises (seule source de lumière)
  ANTRE_NUIT_OMBRE: .6,
};

// Réglages du joueur (son, vitesse des combats, qualité), gardés à part de la sauvegarde du moteur.
VG.reglages = (() => {
  const CLE = "valdren-graphique-reglages";
  const def = { son: true, musique: true, vitesse: 1, qualite: "auto", mouvement: true, camera: "profil" };
  let r = Object.assign({}, def);
  try { Object.assign(r, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) r.mouvement = false;
  return { get: k => r[k], set: (k, v) => { r[k] = v; try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) {} }, tout: () => r };
})();

