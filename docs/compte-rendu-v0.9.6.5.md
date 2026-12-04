# Compte rendu · v0.9.6.5 (numéro provisoire, à fixer par GSP)

Feuille de transmission du 4 déc. 2026, traitée dans l'ordre recommandé. Branche `claude/gracious-galileo-82gpji`, un commit par lot. HTML construit : `dist/valdren-v0.9.6.5.html` (1,95 Mo).

## Point par point

| Id | Statut feuille | Fait | Ce qui a été fait | Constantes créées |
|---|---|---|---|---|
| 0.1 · `orsan` méfiance | contrôle CC | **oui** | Contrôlée à la taille de l'encadré (200 px, 844×390). Sourcils plus bas et regard en coin : on la distingue du « Posé » côte à côte, mais de peu ; le libellé « Méfiant » porte la lecture. Rien n'est changé (le portrait appartient à GSP). | — |
| E-06 | Prêt | **oui** | Sur la carte comme dans le récit, en paysage, les alertes et les notifications s'arrêtent avant le portrait ; s'il ne reste pas 200 px, le portrait descend sous les alertes. Alerte tronquée : la troisième ligne ne déborde plus ; l'alerte « mal en point » reprend la couleur or voulue par le moteur. | `ESPACE_PORTRAIT = 10`, `LARGEUR_MIN_ALERTE = 200` (`60-ui.js`) |
| G-01 | Prêt | **oui** | Audit dans `docs/audit-graphique.md` (11 constats, causes, suites) ; outil `tests/captures.py` (mêmes scènes sur six écrans, définition de la toile et temps d'image). | — |
| G-02 | Prêt | **oui** | Plafond de 5,2 Mpx sur ordinateur (Retina 1440×900 rendu à 2× au lieu de 1,36×), 2,4 Mpx sur téléphone comme avant. La qualité adaptative décide sur la médiane, remonte quand les images redeviennent rapides, double son délai à chaque rechute et ne bouge pas pendant un échange. | `VG.K.TOILE_*`, `QUALITE_*`, `IMAGE_LENTE_MS`, `IMAGE_VIVE_MS` |
| E-05 | Prêt | **oui** | Combat en téléphone couché : bande haute (plaques, tour, intention), bande basse (journal à gauche, commandes à droite), scène sur toute la largeur entre les deux. Journal estompé au lieu de coupé. À 640×360, commandes sans description. Après les relevés J-04 : commandes secondaires, menu et caméra portés de 36 à 40 px ; niveau, PV, tour, intention et descriptions des commandes remontés entre 11,2 et 12,2 px (valeurs de la v0.9.6.4 ou presque), pastilles d'état à 9,9 px comme en v0.9.6.4 ; sur un écran étroit, les pastilles en trop s'estompent à droite au lieu d'être rognées à gauche. | `VG.K.ZONE_GAIN` |
| G-05 | Prêt (quatre modes) | **oui** | Bouton caméra translucide, sans texte, visible en combat seulement. Profil ; trois quarts côté héros ; trois quarts côté adversaire ; animée (rapproché à l'élan, recul à l'impact, plan large aux tours de lecture, travelling lent entre les tours). Les combattants restent toujours dans la zone libre. Mode gardé dans les réglages, pas dans la sauvegarde. | `VG.K.CAM_MODES`, `CAM34_*`, `CAM_*` |
| G-03 | Prêt | **oui** | Fondu enchaîné des décors sans image vide ; fondu du portrait quand l'expression change ; postures de l'adversaire en transition ; sursaut d'un seul tenant ; élans, esquive et retours à entrée et sortie douces ; personnages au sous-pixel en mouvement, calés sur le pixel au repos. La respiration au repos existait déjà pour tous les pantins. | `VG.K.FONDU_DECOR`, `FONDU_PORTRAIT`, `POSTURE_MS`, `TOUCHE_MS` |
| E-04 | Prêt | **oui** | `dire(texte, classe, [id, expression])` : la notification montre un petit portrait. Soins d'Hilda (même humeur que son encadré), nuit à l'auberge (Mathurin, s'il est là), ronde où Hadric vous reconnaît, Hilda qui vous couvre, Orsan qui laisse la porte ouverte. Forge d'Ivan : sans portrait (Réserve). Champ facultatif : anciennes sauvegardes valides, clé `KEY` inchangée. | — |
| E-01 | Prêt | **oui** | Marais, gorge, Gué, vieux moulin, route du nord : un nom et une ligne au survol ou au toucher. Après les relevés J-04 : zone tactile d'au moins 40 px (31 px auparavant sur téléphone) ; le repère de la route du nord recouvre désormais son étiquette peinte sur tous les formats. | `VG.K.REPERE_MS`, `VG.K.REPERE_CIBLE = 40` |
| E-02 | Prêt | **oui** | Antre la nuit bien plus sombre ; une seule source de lumière, le lit de braises. | `VG.K.ANTRE_NUIT_OMBRE` |
| E-03 | Prêt | **oui** | Parade en vrai choc d'acier (partiels inharmoniques, attaque nette, frottement), environ 0,9 s. | — |
| 2.B Ysolde | Prêt | **oui** | Chignon tressé bas ; dague à la hanche droite le jour où elle combat (option `combat` du dessin : elle ne combat dans aucune scène actuelle, la dague n'apparaît donc pas encore). | — |
| 2.B Hilda | Prêt | **oui** | Chignon lâche, tablier de lin écru, besace à gauche (bandoulière sur l'épaule droite), serpette à droite. | — |
| 2.B Kael | Prêt | **oui** | Cape à ourlet recousu (bande d'une autre toile, points de couture), bords effilochés en simple texture ; deux dagues croisées dans le bas du dos (rangées hors combat, fourreaux vides visibles en combat) ; ceinture rouge nouée. | — |
| 2.B Séléna | Prêt | **oui** | Épaulière à gauche, tresse sur l'épaule droite (dessinée par-dessus l'épaule). L'épée droite à garde simple était déjà conforme. | — |
| 2.B Hadric | Prêt | **oui** | Nouveau dessin : garde de la Guilde à la lance, tabard bleu délavé uni, chapel à large bord, lanterne de ronde à la ceinture ; hors combat, la lance droite au sol ; au combat, en fente, la lance à deux mains. Il n'avait pas de dessin propre : il est montré dans la confrontation qui le concerne (`confront`, `k = sergent`), ailleurs rien ne change. | — |
| 2.B Varek | Prêt (vigilance) | **oui** | Cheveux mi-longs, jusqu'à la nuque. Le col de fourrure couvre l'essentiel : la différence se voit surtout de dos et en mouvement. | — |
| 2.B Ours à crinière | Prêt | **oui** | Dessin distinct de l'Ours brun : épaisse fourrure autour du cou et des épaules. Couleur, gabarit et crinière qui gonfle : non faits (☐ À valider). Le choix du dessin reste fondé sur « ours » dans le nom. | — |
| 2.C | Prêt | **oui** | Ysolde relevée à ×0,97 (1,72 m) ; Hilda à ×0,91 (1,62 m), la plus petite des personnages nommés. Les autres facteurs ne bougent pas (échelle stricte : ☐ À valider). | `ECHELLE = { ysolde: .97, hilda: .91 }` (`30-sprites.js`) |
| H-10 | À concevoir (audit) | **audit seul** | `docs/audit-H10.md` : toutes les répliques sur la radiation, la commission et le rôle d'Orsan, classées conforme / contredit / à arbitrer. Aucune modification. | — |
| J-03 | Prêt | **oui** | Seuil, recharge, charges, coups d'opportunité, multiplicateurs des trois coups désespérés et prime d'XP exposés en constantes, sans changer une valeur. Comportement vérifié identique à la v0.9.6.4 (charges, boutons, textes, nombre de coups). L'équilibre des trois armes était déjà dans `ARMES`. | `SPECIAL = { seuil: .3, recharge: 3, charges: 2, bonusXp: .1, epee: { mult: 2, engourdi: 2 }, dague: { coups: [5, 7], mult: .4 }, arc: { coups: [4, 6], mult: .45 }, proba: { flecheInsolente: .12, chargeBouclier: .12 } }` (`moteur.js`) |
| J-04 | Prêt | **oui** (voir plus bas) | Sauvegarde et reprise en plein combat : un défaut trouvé et corrigé. Partie complète au doigt en paysage téléphone : deux reculs de ce lot trouvés et corrigés (cibles du combat en paysage, repères de la carte), le reste relevé pour GSP. | `CIBLE_MIN = 40`, `TEXTE_MIN = 11` (seuils du test `tests/partie-tel.py`) |
| J-01, J-02 | À valider | non | Pas de feu vert. | — |
| P-01, P-02, portraits des héros, illustrations de scène, G-04, G-06, H-11 à H-15, cases ☐ de 2.B et 2.C | À valider, À concevoir, Réserve | non | Rien n'est tranché. | — |

Toutes les valeurs de `VG.K` sont commentées une à une dans `src/graphique/00-vg.js`.

## J-04 · Ce qui a été vérifié

**Sauvegarde et reprise en plein combat** (`tests/reprise.py`, 844×390, écran tactile ; bête, contrat, Varek, dragon) :
- reprise après un tour entier : l'état du combat est retrouvé à l'identique (PV des deux côtés, tour, intention, charges), le journal montre les lignes du dernier tour, les commandes répondent ;
- **défaut trouvé** : la partie n'était enregistrée qu'à la fin de l'animation du tour, alors que le moteur l'avait déjà résolu. Une page fermée ou rechargée en plein échange (fréquent sur téléphone : appel, changement d'application) revenait au tour d'avant : le tour était perdu et pouvait être rejoué. **Corrigé** : le tour est enregistré dès que le moteur l'a résolu (`80-combat.js`, `jouer`). Les quatre combats passent désormais les trois contrôles (après un tour, au milieu de l'animation, suite du combat) ;
- par précaution, le conteneur du jeu ne peut plus défiler (`overflow: clip`) : le panneau latéral caché le rendait plus large que l'écran, et un défilement provoqué (outil de test, focus clavier) décalait toute l'interface. Un vrai doigt ne le provoquait pas.

**Partie complète au doigt** (`tests/partie-tel.py`, 844×390, choix au hasard parmi les boutons réellement touchables, touchés en leur centre) : voir la section « Relevés de la partie au doigt » ci-dessous.

## Relevés de la partie au doigt

`tests/partie-tel.py`, graine 7, 844×390, écran tactile : chaque geste touche le centre d'un bouton réellement visible et non recouvert, sans défilement automatique ; le panneau de récit défile au doigt.

**Partie** : 940 gestes, du choix de l'origine au bilan du jour 35 (défaite : Varek charge au matin du trente-sixième jour ; un joueur au hasard ne prépare pas la défense). 17 types de scènes traversés (carte, récit, combats, boutique, atelier, raid, confrontation, conseil, bataille finale, bilan…). **Aucune erreur de page, aucune commande hors de l'écran, aucun blocage.**

**Cibles tactiles sous 40 px** (Apple conseille 44 pt, Google 48 dp) :

| Cible | Scène | Taille relevée | Origine | Suite |
|---|---|---|---|---|
| Commandes secondaires du combat (fuir, coup désespéré, escorte, changement d'arme, fioles) | combat | 36 px de haut | **E-05, ce lot** (48 px en v0.9.6.4) | **corrigé** : 40 px |
| Menu et caméra en combat | combat | 36 × 36 | **E-05 et G-05, ce lot** | **corrigé** : 40 × 40 |
| Repères des lieux sans action | carte | 54 × 31 | **E-01, ce lot** | **corrigé** : au moins 40 px (`VG.K.REPERE_CIBLE`) |
| Commandes principales du combat (attaquer, se couvrir, esquiver, observer) | combat | 44 px de haut | E-05 (48 px en v0.9.6.4) | gardé : 44 px est le minimum conseillé, et la scène y gagne |
| Volet gauche, volet droit, menu | carte | 38 px | v0.9.6.4 | non modifié (hors feuille) |
| Bouton « fermer le lieu » | carte | 36 × 36 | v0.9.6.4 | non modifié (hors feuille) |
| Les confins (point d'interrogation) | carte | 30 × 30 | v0.9.6.4 | non modifié (hors feuille) |
| Pièces à conviction (accuser) | accuser | 350 × 30 | v0.9.6.4 | non modifié (hors feuille) |

**Plus petits textes** : 8,6 px dans les pastilles d'état des plaques de combat (« riposte prête », « à bout · XP +15 % », « charge ×1 »), 9,0 px pour « tour N », 9,3 px pour « niv. N », 9,9 px pour les descriptions des commandes, 10,9 px pour les PV : toutes des réductions d'E-05. Comparées à la v0.9.6.4 dans le même combat, puis **remontées** : niveau 11,2 px, PV 12,2 px, tour, intention et descriptions 11,2 px (11,8 px en v0.9.6.4 pour les descriptions, la commande garde ainsi sa hauteur de 44 px) ; pastilles d'état 9,9 px, leur taille en v0.9.6.4. Restent sous 11 px, comme en v0.9.6.4 : les légendes des épingles de la carte (« Sûr », « Interdit », 9,6 px), les surtitres des panneaux (10,9 px), les humeurs sous les portraits (10,2 px). Les agrandir changerait la mise en page de tous les panneaux : à décider par GSP.

**Après correction**, les tailles ont été remesurées (combat avec coup désespéré et fuite ; carte) : plus aucune commande de combat ni aucun repère sous 40 px ; en combat, seules les pastilles d'état restent sous 11 px (9,9 px, comme en v0.9.6.4). Contrôlé à l'image à 844×390 et 640×360 : tout tient dans les deux bandes. Les repères ne masquent aucune épingle : chaque épingle et chaque piste reste touchable en son centre.

**Seconde partie, sur la version finale** (même test, même graine ; les gestes diffèrent puisque la mise en page a changé) : 1 093 gestes, jusqu'au bilan « Varek vous doit la vie » (après le jour 35), 21 types de scènes traversés, **aucune erreur de page, aucune commande hors de l'écran, aucun blocage**. Il ne reste sous 40 px que les cibles de la v0.9.6.4 du tableau ci-dessus (volets, menu de la carte, confins, fermer le lieu, pièces à conviction) ; plus petit texte 9,6 px (légendes des épingles de la carte, v0.9.6.4), 9,9 px en combat (pastilles d'état).

**Chauffe** : elle ne se mesure pas dans ce banc (rendu logiciel, sans processeur graphique). À contrôler sur un vrai téléphone.

## Tests passés

- Scénarios ciblés sur chaque branche touchée, lot par lot (caméras sur tous les types de combat, fondus, notifications avec portrait, repères, antre, parade, dessins dans leurs scènes, constantes J-03, reprise J-04).
- `tests/singe.py` : 24 parties aléatoires sans erreur après chaque lot.
- `tests/captures.py` : captures avant (v0.9.6.4) et après (v0.9.6.5) sur 844×390 (DPR 2 et 3), 640×360, 1280×720, 1440×900 et 1920×1080. Planches avant/après dans `docs/captures/` : `tel-844x390-combats.jpg`, `tel-844x390-recit.jpg`, `pc-1280x720-combats.jpg`, `pc-1280x720-recit.jpg`.
- `tests/reprise.py` : reprise en plein combat, quatre types de combat, trois contrôles chacun.
- `tests/partie-tel.py` : deux parties complètes au doigt, avant et après la correction des cibles (voir les relevés).
- `tests/portraits.py` : 67 portraits, aucun problème.
- Sur la version finale : `tests/singe.py` (24 parties, aucune erreur), `tests/reprise.py` (tout passe), `tests/portraits.py`, `tests/partie-tel.py`.

## À signaler

1. **Gué et route du nord (E-01)** : leurs lignes ont été écrites pour la carte (« Le passage de la rivière, au pied de Valdren. » ; « La route qui quitte la vallée vers le nord. » avant le convoi). À relire par GSP. Marais, gorge et vieux moulin reprennent des textes du moteur.
2. **E-04** : les expressions des notifications sont prises parmi celles que le moteur utilise déjà pour ces personnages (P-02, sollicitude et confiance, non appliqué).
3. **Portraits un peu mous sur ordinateur Retina** (sources de 256 px pour un cadre de 400 px physiques) : à trancher par GSP (poids du HTML). Voir `docs/audit-graphique.md`, point 10.
4. **Téléphone tenu debout** : en combat, la bulle d'intention chevauche les pastilles de la plaque adverse. Déjà présent en v0.9.6.4, hors du périmètre paysage.
5. **« mouvement » coupé** : caméra fixe, sans fondu ni respiration ; seul le sursaut d'un coup reçu reste animé, parce qu'il renseigne le joueur.
6. **Clé de sauvegarde** : inchangée. Le seul ajout à l'état (le portrait d'une entrée du journal) est facultatif ; le mode de caméra va dans les réglages graphiques.
7. **Hadric** n'avait pas de dessin propre : il apparaît dans sa confrontation. Le montrer ailleurs (porte, ronde) relève des illustrations de scène, À concevoir.
8. **Ysolde** : la dague à la hanche n'apparaîtra que le jour où une scène la fera combattre.
9. **Coquille existante** : le bouton de changement d'arme écrit « Passer à la épée » (au lieu de « à l'épée »). Présent en v0.9.6.4, non corrigé (hors feuille).
10. **Icône** : `icons/icon-192.png` est cherchée à côté du HTML (icône d'application, attendue au déploiement). Déjà le cas en v0.9.6.4.
11. **H-10** : l'audit relève des contradictions de fond avec le V1-01 (branche « silence » d'Orsan, cause « rations des recrues », profil sanguinaire). Détail et synthèse dans `docs/audit-H10.md`.
12. **Notification sur l'écran de bilan** : une notification arrivée juste avant la fin (par exemple « Une nuit à l'auberge du Gué ») passe quelques secondes par-dessus le titre du bilan. La position des notifications hors récit et hors carte est celle de la v0.9.6.4 (E-06 ne visait que la carte et le récit).
13. **Version** : v0.9.6.5 est le numéro proposé par la feuille ; la ligne de journal au-dessus de `MOTEUR_VERSION` est rédigée, à renuméroter si GSP en décide autrement.
