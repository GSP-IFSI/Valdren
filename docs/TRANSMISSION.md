# Valdren — Feuille de transmission à CC (v2)

**Date :** 4 déc. 2026. Elle remplace la feuille du 27 nov.
**De :** GSP (rédaction Claude), **pour :** CC (Claude Code, modèle Fable).
**Base de travail :** branche `v0.9.6.4` du dépôt `GSP-IFSI/Valdren`. Le dépôt est désormais la référence : sources, portraits, `build.py`, tests. Lis d'abord `CLAUDE.md`.
**Objectif :** clore le banc Valdren (série 0.9.6). Cette feuille rassemble ce qui reste : les graphismes (dont le lissage et les angles de combat, demandés par GSP le 4 déc.), l'ergonomie, l'histoire et l'équilibrage. GSP fixe le numéro de la prochaine version (proposition : v0.9.6.5).

## Statuts

- **[Prêt]** : validé par GSP. À implémenter.
- **[À valider]** : proposition non tranchée. **Ne pas coder sans feu vert.** GSP coche la case ☐ des points qu'il valide avant d'envoyer cette feuille.
- **[À concevoir]** : décision de fond à prendre avec GSP. Ne pas coder. CC peut préparer un audit ou une proposition.
- **[Réserve]** : hors du banc. Ne pas implémenter.
- **[Fait]** : livré dans la v0.9.6.4, rien à refaire.

Les règles de travail (identifiants internes, dépendances cachées, couches, tests, constantes) sont dans `CLAUDE.md`.

---

## 0. Ce que la v0.9.6.4 a déjà fait [Fait]

- **Sources.** Le HTML autonome v0.9.6.3 a été découpé en sources (`src/`) et en portraits (`assets/`). `build.py` reconstruit la v0.9.6.3 à l'octet près à partir du premier commit : la découpe n'a rien changé.
- **Portraits (2.A).** 64 portraits validés intégrés (onze personnages et les deux héros), plus les trois du dragon, conservés. L'identifiant de portrait `ilva` devient `hilda` ; l'action `ilva` du moteur ne change pas. La correspondance image par image est dans `docs/portraits-sources.json`.
- **Libellés d'humeur** pour chaque expression, dans une seule table `HUMEURS` (elle remplace `HUM_SEL`, `HUM_KAEL`, `HUM_ILVA`).
- **Portrait à chaque interaction avec un personnage nommé** dans les panneaux du récit (E-04, en partie) : conseil fermé et accusations, face-à-face avec un suspect, Varek au moulin, au fort, en cellule, en forêt, au verdict et à la charge, Orsan (Guilde, proposition, convocation, vérité, faux, marché), les adjoints qui vérifient vos dires, Hilda, Ysolde (carte du lieu et ses réponses), l'agent double. Un écran d'issue prend un portrait par le champ `por:[id, expression]`.
- **Histoire et textes :** H-01 (Mathurin, Hadric), H-02 (Ours à crinière), H-03 (Varek le vengeur, Varek le sanguinaire), H-04 (Ysolde « femme aux cheveux d'argent »).
- **Constantes créées :** `VAREK_COLERE = 0.6` (part de ses PV sous laquelle Varek passe du défi à la colère), `HILDA_REPROCHE = 0.5` (part de vos PV sous laquelle Hilda vous reçoit avec un reproche).
- **Tests :** les 67 portraits se chargent ; 24 parties aléatoires (académicien et aventurier) sans erreur ; captures en paysage 844×390.

### 0.1 Ce qui reste sur les portraits

| Point | État | Qui |
|---|---|---|
| `maelys` | aucun portrait : `portrait("maelys", …)` ne renvoie rien, le jeu reste correct | GSP produit la série |
| `darian` · méfiance | intégrée, mais elle se lit « sournoise » plus que « retenue » : à refaire si GSP le confirme | GSP |
| `orsan` · méfiance | très proche du neutre : à contrôler à la taille de l'encadré | CC (captures) |
| Héros | portraits dans `assets/`, **non affichés** : leurs règles d'affichage restent ☐ [À valider] (voir 2.A) | GSP |
| Expressions sans déclencheur | `selena` analyse et amertume, `kael` colère et faille, `hilda` sollicitude, `mathurin` confiance : prêtes, mais aucune scène ne les appelle encore | voir ☐ P-02 |

☐ **P-01 · Libellés d'humeur** [À valider]. Choisis par Claude. Ceux qui touchent au secret : la culpabilité d'Orsan s'affiche « Sombre » (pour garder la double lecture du portrait), la fidélité de Darian « Fidèle » (un innocent comme un traître peut l'être). Les autres : Varek (Froid, Méfiant, Colère contenue, Provocant, Amer, Respectueux), Orsan (Posé, Méfiant, Confiant, Autoritaire, Sombre, Menaçant, En colère), Ysolde (Observatrice, Méfiante, Bienveillante, Glaciale, Amusée, Troublée), Séléna (Réservée, Méfiante, Respect, Dédaigneuse, Analyse, Amère), Kael (Narquois, Méfiant, Confiant, Rusé, En colère, Grave), Hilda (Préoccupée, Sceptique, Confiante, Attentionnée, Réprobatrice), Mathurin (Jovial, Méfiant, Chaleureux, Démasqué, Indigné), Hadric (Impassible, Méfiant, Confiant, Démasqué, Indigné), Darian (Attentif, Méfiant, Confiant, Fidèle, Démasqué, Indigné).

☐ **P-02 · Déclencheurs des expressions restantes** [À valider, proposition de Claude] :
- Séléna `analyse` : à chacune de ses lectures d'un confident (fonction `lectures`), l'écran d'issue montre Séléna plutôt que le confident ;
- Séléna `amertume` : quand le rang B ou le plafond de verre est évoqué ;
- Kael `colere` : quand le héros le trahit ou le dénonce ; Kael `faille` : confidence de nuit, une fois l'alliance scellée ;
- Hilda `sollicitude` : pendant les soins (voir E-04 ci-dessous) ;
- Mathurin `confiance` : quand il vous a vu rentrer de l'entraînement à l'aube (`S.reco.aubergiste`).

---

## 1. Histoire et textes

### 1.A [Fait]

H-01 à H-04 sont faits. Pour mémoire : Mathurin et Hadric gardent leurs clés internes `aubergiste` et `sergent` ; le mot « ours » reste dans « Ours à crinière » (il commande le dessin et la soumission).

**H-05 · Canon à ne pas contredire** [Prêt, permanent] (document *V1-01 Chronologie du trio*). Il encadre tout texte que CC écrit ou modifie :
- Ysolde a formé Orsan et Varek dans la même promotion. Ancienne **rang SS**, elle a refusé deux fois le rang SSS. Orsan l'a rappelée de sa retraite pour la logistique de la Guilde. Elle est la seule que Varek écoute sans sommation.
- Varek a été rang S trois ans avant Orsan, puis **commandant de la Guilde de Valdren** pendant trois ans, avec Orsan pour second. Darian servait sous ses ordres.
- La radiation date d'environ dix ans (« l'affaire des captifs du Nord »). Orsan, rang S depuis trois mois, a donné la **voix décisive** d'un vote de la commission (3 contre 2). Il a pris le commandement ensuite.
- Profil vengeur : le jour du départ de Varek, c'est Orsan qui officie à l'exécution des captifs que Varek avait refusé de tuer.
- Varek agit dans l'intérêt d'autrui dans les deux profils. L'Académie l'a sanctionné sur la forme, pas sur le fond.

### 1.B [À valider] et [À concevoir] (inchangés)

☐ **H-10 · Accorder le procès de Varek avec le V1-01** [À concevoir]. Demande à CC : un audit seulement. Relever toutes les répliques qui parlent de la radiation, de la commission ou du rôle d'Orsan, et signaler celles qui contredisent le V1-01. Aucune modification avant l'arbitrage de GSP (section 4).

☐ **H-11 · Relance du fil Morghal** [À valider, proposition de GSP]. Si toutes les intrigues sont résolues sauf Morghal, le jeu pousse vers la nuit (l'académicien par un indice d'enquête, l'aventurier par un bruit étrange), puis une nuit à la belle étoile près du fort. À trancher : dès J-10, ou seulement quand Morghal reste le dernier fil ?

☐ **H-12 · Refonte du journal** [À concevoir]. Seul moment de décrochage relevé par GSP, surtout sur mobile. Pistes : classer par sujet plutôt que par date, mettre en avant les trois dernières informations, marquer celles qui ouvrent un choix.

☐ **H-13 · Scène de la froideur d'Ysolde** [À concevoir]. Si le héros la menace, son ton devient froid et meurtrier et elle le remet à sa place. Le portrait `froideur` est prêt.

☐ **H-14 · Varek s'adapte, volet récit** [À valider]. Voir J-01.

☐ **H-15 · Le fourreau de Darian** [À valider, proposition de Claude]. Son vieux fourreau noirci deviendrait un indice si Ysolde ou Varek le reconnaît.

### 1.C [Réserve] (inchangé)

Le conseil du village et Azharel selon le profil ; les raisons de chaque suspect ; les noms à créer (le SSS, le SS de la juridiction, les deux SS de la commission, le chef-lieu, la femme de Bram). Ne rien inventer.

---

## 2. Graphisme

### 2.A Portraits

Faits pour l'essentiel (section 0). Restent :

**E-04 · Fin : les interactions qui passent par une notification** [Prêt]. Plusieurs actions de la carte ne produisent qu'une notification (`dire` → `VG.ui.toast`), donc aucun encadré : les soins d'Hilda, la nuit à l'auberge (Mathurin), la ronde où Hadric vous reconnaît, la forge d'Ivan (sans portrait, voir Réserve). Demande : un petit portrait dans la notification quand la ligne vient d'un personnage nommé. Piste technique : un troisième paramètre facultatif `dire(texte, classe, [id, expression])`, gardé dans l'entrée du journal, que la notification affiche. Ajout compatible avec les anciennes sauvegardes.

☐ **Portraits des héros, règles d'affichage** [À valider] (inchangé). Chaque choix de réplique porte une étiquette d'intention ; le portrait du héros s'affiche le temps de sa réplique, puis laisse la place au PNJ ; `calcul` n'est montré qu'au joueur ; hors dialogue, des bulles au-dessus du sprite (!, ?, …, goutte) ; miroir de l'image si l'encadré du héros fait face à celui du PNJ.

| Posture | Intentions qui l'appellent |
|---|---|
| `neutre` | question, écoute, réponse factuelle |
| `determine` | accepter, s'engager, défier, annoncer une décision |
| `mefiant` | sonder, douter, recouper une rumeur, taire sa source |
| `bienveillant` | aider, rassurer, remercier, sceller une alliance |
| `dur` | menacer, refuser, intimider, accuser |
| `calcul` | bluffer, manipuler, flatter dans un but, tendre un piège |

**Règle des suspects** [Prêt, permanent] : aucun visage ne doit désigner le coupable. La méfiance de Mathurin, la plus ambiguë, est réservée aux répliques où il doute vraiment.

**Illustrations de scène** [À concevoir]. Les vues en pied validées sont chez GSP (dossier « VALDREN - Décembre ») : Hadric (à la porte, ronde de nuit, vieux moulin), Varek (au fort, en marche, captif), Hilda (cueillette, soin, captive au fort), Ysolde, Orsan, Séléna, Kael. Où les montrer reste à décider. Le vieux moulin attend les quatre autres suspects (même silhouette encapuchonnée, seul l'indice change) : ne pas l'intégrer pour un seul.

### 2.B Dessins du jeu (sprites) (inchangé)

| Personnage | Changement | Statut |
|---|---|---|
| Ysolde | chignon tressé bas ; taille relevée (1,72 m) ; dague à la hanche droite le jour où elle combat | [Prêt] |
| Hilda | chignon lâche ; tablier de lin écru ; besace à gauche, serpette à droite | [Prêt] |
| Kael | cape entière à ourlet recousu, bords effilochés en simple texture ; deux dagues croisées dans le bas du dos ; ceinture de tissu rouge nouée | [Prêt] |
| Séléna | épée droite à garde simple ; épaulière à gauche ; tresse sur l'épaule droite | [Prêt] |
| Hadric | garde de la Guilde à la lance ; tabard bleu délavé uni ; chapel à large bord ; lanterne de ronde à la ceinture ; pose de combat en fente, lance à deux mains | [Prêt] |
| Varek | cheveux mi-longs jusqu'à la nuque | [Prêt] (vigilance) |
| Ours à crinière | dessin distinct de l'Ours brun : épaisse fourrure autour du cou et des épaules | [Prêt] |
| | en plus : pelage brun-noir, crinière qui gonfle quand il se dresse, gabarit environ 20 % plus grand | ☐ [À valider] |
| Darian et Maëlys | dessin générique de la Guilde, cape d'officier bleu nuit à liseré or sur l'épaule gauche ; Maëlys en carrure ×0,9 | ☐ [À valider] |
| Héros aventurier | liseré de cape en laiton terni (vers `#8c7a4a`) | ☐ [À valider] |
| Peaux | Orsan plus clair et rosé ; Séléna claire et dorée ; Kael claire et rosée de roux | ☐ [À valider] |

### 2.C Échelle des tailles (inchangé)

| Personnage | Taille | Facteur actuel | Facteur strict |
|---|---|---|---|
| Varek | 1,90 m | ×1,13 | ×1,07 |
| Orsan | 1,85 m | ×1,08 | ×1,04 |
| Darian | 1,83 m | générique | ×1,03 |
| Hadric | 1,80 m | générique | ×1,01 |
| Héros | 1,78 m | ×1 | ×1 |
| Kael | 1,74 m | — | ×0,98 |
| Ysolde | 1,72 m | ×0,92 | ×0,97 |
| Mathurin | 1,72 m | — | ×0,97 |
| Séléna | 1,70 m | — | ×0,96 |
| Maëlys | 1,68 m | générique | ×0,94 |
| Hilda | 1,62 m | ×0,96 | ×0,91 |

**[Prêt] :** relever Ysolde et rendre Hilda la plus petite des personnages nommés.
☐ **[À valider] :** échelle stricte partout, ou exagération gardée pour la lisibilité.

### 2.D Décors, ergonomie, son

Vérifier l'état avant de refaire (E-01 à E-03 n'étaient dans aucun lot).

- **E-01 · Carte** [Prêt] : pour les lieux sans action (vieux moulin, Gorge des Traqueurs…), un nom et une ligne d'histoire au toucher ou au survol.
- **E-02 · Antre d'Azharel la nuit** [Prêt] : bien plus sombre, une seule source de lumière (braises ou œil du dragon).
- **E-03 · Parade** [Prêt] : un vrai choc de métal, toujours synthétisé en Web Audio, sans fichier.
- **E-05 · Combat en paysage téléphone** [Prêt] : les panneaux couvrent plus de la moitié de l'écran, les personnages sont tassés en bas, le haut du journal de combat est coupé. Cible : paysage plein écran 16:9.
- **E-06 · Notifications sur la carte** [Prêt, constat du 4 déc.] : une alerte de la carte (« Vous êtes mal en point… ») recouvre le haut du portrait quand une piste est ouverte. Décaler l'une ou l'autre.

### 2.E Lissage des graphismes et angles de combat (demande de GSP, 4 déc.)

GSP veut des graphismes plus lisses et un combat plus animé, avec plusieurs angles. Le décor et les personnages sont peints par le code (théâtre d'ombres, `src/graphique/`).

**G-01 · Audit visuel d'abord** [Prêt]. Captures à 844×390 (DPR 2 et 3), 1440×900 (DPR 2) et 1920×1080 (DPR 1) : carte, village, forêt, antre de nuit, fort, un combat de chaque type. Lister ce qui fait « pas lisse » (flou d'agrandissement, crénelage, saccades, coupures nettes entre scènes) avant de corriger, et garder les captures avant/après pour GSP.

**G-02 · Définition de la toile** [Prêt]. Dans `40-scene.js`, `taille()` limite la toile à 2,4 millions de pixels : sur un écran Retina de 1440×900, la toile est rendue à 1,36× au lieu de 2×, puis agrandie, d'où un rendu flou. La qualité adaptative ne fait que baisser et ne remonte jamais. Demande : un plafond en constante, plus haut sur ordinateur (ordre de grandeur 4 à 5 Mpx), une qualité qui remonte quand les images redeviennent rapides, et aucun ralentissement sur téléphone (contrôle de la chauffe, voir J-04).

**G-03 · Mouvement fluide** [Prêt].
- Courbes d'accélération (entrée et sortie douces) sur les élans, coups, esquives et retours en garde.
- Respiration légère au repos pour tous les personnages en scène, pas seulement en combat.
- Fondu enchaîné entre deux décors au lieu d'une coupe nette.
- Fondu du portrait quand l'expression change (aujourd'hui `hisser` remplace l'image d'un coup).
- Tout cela se coupe avec le réglage « mouvement » du menu. Durées en constantes.

☐ **G-04 · Contours des silhouettes** [À valider]. Un liseré de lumière (contre-jour) et un adoucissement léger des bords du théâtre d'ombres. C'est un changement de style : CC propose deux ou trois réglages sur captures, GSP choisit.

**G-05 · Caméras de combat** [Prêt pour quatre modes]. Reprend la décision prise pour l'essai graphique v0.2 : un bouton caméra translucide, sans texte explicatif, qui fait défiler les modes. Le mode choisi va dans `VG.reglages`, pas dans la sauvegarde. Quatre modes fonctionnent avec les dessins de profil actuels :
1. **Profil** : le cadrage actuel.
2. **Trois quarts côté héros** : le héros au premier plan, plus grand et un peu tourné, l'ennemi en retrait et plus petit, avec un décalage de profondeur (parallaxe).
3. **Trois quarts côté ennemi** : l'inverse.
4. **Animé** : la caméra change de cadrage selon l'action. Rapproché sur l'attaquant à l'élan, recul à l'impact, plan large aux tours de lecture, petits travellings entre les tours. La secousse et le coup de zoom existants (`coupDeZoom`) en font partie.

Contraintes : les plaques et le journal ne couvrent jamais les combattants (voir E-05) ; zooms, durées et décalages en constantes ; avec « mouvement » coupé, le mode reste fixe ; les animations lisent toujours le journal de combat du moteur, sans le reformuler.

☐ **G-06 · Vues de dos** [À valider]. Les modes « dos de l'ennemi » et « dos du joueur » de la v0.2 demandent des dessins de dos pour chaque pantin (héros, soldats, Varek, rivaux, bêtes, dragon). Les dessiner pour Valdren, ou les garder pour l'essai graphique v0.2 et ses illustrations maîtresses ?

---

## 3. Jeu et équilibrage (inchangé)

☐ **J-01 · Varek s'adapte au niveau du héros** [validé sur le principe, paramètres À valider]. Constat du 19 nov. : académicien niveau 53, rangs S partout ; Azharel puis Varek deviennent très simples. Voulu : Varek au moins au niveau 40, voire 45, face à un héros de ce niveau. Proposition de Claude, non validée : déclencheur au premier affrontement ou à un seuil de renom ; plafond = niveau du héros − 8, borné entre 34 et 45 ; trois alliés possibles (milice, village, mercenaires), chacun contrable, annoncés par des rumeurs. Toutes les valeurs en constantes.

☐ **J-02 · Azharel trop facile** [À valider]. Endormi, blessé et surpris, il tombe en deux tours face à un héros de niveau 47. Proposition : plafonner le cumul de ces bonus.

**J-03 · Ne pas toucher : paramètres en test** [Prêt]. Seuil des attaques spéciales à 30 % des PV (recharge 3 tours, 2 charges), probabilités de 10 à 15 %, équilibre des trois armes. Les exposer en constantes s'ils ne le sont pas.

**J-04 · À vérifier** [Prêt]. Sauvegarde et reprise en plein combat ; une partie complète sur téléphone, en paysage (chauffe, lisibilité, cibles tactiles).

---

## 4. Points ouverts : à GSP et CG de trancher

CC ne tranche aucun de ces points. S'il en rencontre un, il le signale.

1. **Le procès de Varek** (V1-01) : le SSS est-il le juge ? En profil sanguinaire, même commission et même vote ? Que savait Orsan ? Son geste à l'exécution ? L'accord des trois issues du jeu (H-10) ; les noms à créer.
2. **Le moment de la relance de Morghal** (H-11).
3. **La forme du journal** (H-12).
4. **Ysolde, cinquième suspecte :** elle n'a ni `demasque` ni `indignation`. Les produire, ou `froideur` et `faille` en tiennent-ils lieu ? (Dans ces deux cas, la v0.9.6.4 retombe sur son portrait neutre.)
5. **Le Traqueur silencieux :** bête ou humanoïde ?
6. **Le violet** des yeux et de la lumière des Failles : signature, ou simple code de l'étrange ?
7. **Azharel** reste le seul portrait détouré : refaire ses trois portraits sur fond brun sombre, ou les garder ?
8. **L'emblème de l'Académie** n'est pas fixé. Les portraits retenus d'Hadric ont un tabard uni ; garder la croix bleu clair sur l'écu des soldats de la Guilde ?
9. **Kael :** foulard et ceinture rouges (la couleur du camp de Varek) ; droitier ou gaucher, à décider avant ses sprites.
10. **Espèces :** les ours soumis sont-ils des Ours bruns des ronces ou des Ours à crinière ? Le loup cendré compagnon est-il de la même espèce que la meute du contrat ?
11. **L'échelle des tailles :** stricte ou exagérée (2.C).
12. **Libellés d'humeur et déclencheurs restants** (P-01, P-02).
13. **Vues de dos en combat** (G-06).

## 5. Hors du banc [Réserve]

- **Essai graphique v0.2 :** exploration à pied, commandes en surimpression, illustrations maîtresses déclinées en sprites. (Les angles de combat réalisables avec les dessins de profil passent dans Valdren à la demande de GSP du 4 déc. : voir G-05.)
- **RPG :** aptitudes, classes, héros prédisposés à un style, rangs de maîtrise par arme, flèches de terre et d'eau.
- **Personnages sans portrait** (Ivan, Odile, Bram et sa femme, Morvan, l'inspecteur, le mentor, le camp de Varek) : garder l'affichage actuel.
- **L'héroïne et le visage personnalisable :** reportés.

## 6. Ordre conseillé

1. **Contrôler la v0.9.6.4** à l'écran : portraits à la taille de l'encadré (méfiance d'Orsan), E-06. Court.
2. **G-01 audit visuel**, puis **G-02 définition** et **E-05 combat en paysage** : la base de tout le reste.
3. **G-05 caméras** (quatre modes) et **G-03 fluidité**.
4. **E-04 fin** (portraits dans les notifications), **E-01**, **E-02**, **E-03**.
5. **Sprites et échelle** (2.B et 2.C, parties [Prêt]).
6. **Audit H-10** : un rapport à GSP, sans modification.
7. **Équilibrage J-01 et J-02**, après feu vert.

**Livraison :** un compte rendu point par point (identifiant, fait ou non, constantes créées), les captures avant/après en paysage, le HTML construit, et un commit par lot sur une branche (pas directement sur `main`).

## Sources

Documents du projet RPG : feuille de transmission du 27 nov., `valdren-encyclopedie-v0.3.md`, `valdren-v1-01-chronologie-trio.md`, `decisions-armes-magasin-morghal-2026-11-15.md`, fiches visuelles v1 (Ysolde, Orsan, Varek, héros, Séléna, Kael, Hilda, Mathurin, Hadric, Darian, Maëlys). Audit de GSP du 19 nov., décisions jusqu'au 4 déc.
