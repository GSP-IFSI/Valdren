# Évaluation de la v0.9.6.5 et pistes d'amélioration

11 déc. 2026. Ce document propose ; il ne tranche rien. Les points marqués [À valider] ou [À concevoir] dans la feuille de transmission restent des décisions de GSP : j'y apporte des chiffres.

**Méthode.** 400 parties simulées par le moteur (`tests/equilibre.py`, nouvel outil : 200 au hasard, 200 avec un combat joué avec bon sens) ; deux parties complètes jouées au doigt en 844×390 (`tests/partie-tel.py`) ; 480 écrans examinés pour la typographie ; captures à 844×390 et 1280×720 ; lecture du code.

**Limites.** Un automate n'est pas un joueur : les choix de récit sont tirés au hasard, donc les chiffres décrivent le combat et la progression, pas le plaisir de l'enquête. Rien n'a été mesuré sur un vrai téléphone (chauffe, batterie, toucher réel).

## En bref

- **Le cœur du jeu fonctionne.** Lire l'intention de l'adversaire change tout : à niveau égal, on gagne 80 % des combats en parant comme le jeu le conseille, contre 29 % en frappant au hasard. Aucune erreur du moteur sur 400 parties ; 13 issues différentes atteintes.
- **Trois points freinent le joueur** : un écran d'ouverture de 385 mots avant le premier choix ; ce que le héros sait, réparti entre quatre endroits (le décrochage déjà relevé par GSP, H-12) ; un aventurier qui meurt de la main de Varek dans près d'une partie sur trois.
- **Deux risques techniques** : les animations de combat lisent le texte du journal (63 expressions régulières) ; la partie, gardée dans le seul stockage du navigateur, peut être effacée par Safari sur iPhone.
- **Pour J-01**, les simulations montrent que Varek suit déjà le héros jusqu'à son plafond de 45 : c'est ce plafond, plus que le déclencheur, qui rend le combat facile au niveau 53.

## 1. Ce qui fonctionne

- **Stabilité** : 0 erreur du moteur sur 400 parties simulées, 24 parties `singe`, deux parties au doigt (2 033 gestes). Sauvegarde et reprise en plein combat sûres depuis la v0.9.6.5.
- **Un combat qui récompense l'attention** (profil « tacticien » contre « hasard », 200 parties chacun) :

  | Écart (niveau adverse − niveau du héros) | Hasard | Tacticien |
  |---|---|---|
  | −4 à −1 | 41 % | 82 % |
  | 0 à +3 | 29 % | 80 % |
  | +4 à +7 | 17 % | 66 % |
  | +8 et plus | 3 % | 40 % |

  On peut battre plus fort que soi en jouant bien, sans que ce soit gratuit : c'est la bonne courbe.
- **Un récit ramifié** : 13 issues atteintes, une cinquantaine de types de scènes.
- **Un fichier autonome** de 1,95 Mo (dont la moitié de portraits), sans image externe pour les décors, et désormais lisible en téléphone couché.

## 2. Équilibre (mesuré)

### 2.1 Les deux origines ne jouent pas le même jeu

| 200 parties « tacticien » | Académicien | Aventurier |
|---|---|---|
| Niveau final médian (p25 · p90 · max) | 23 (21 · 32 · 39) | 34 (25 · 46 · 61) |
| Jour de fin médian | 36 | 33 |
| Tué par Varek | **1 %** | **31 %** |

L'aventurier progresse plus vite, mais il meurt de la main de Varek presque une partie sur trois. Cette fin (`mortVarek`) suit un avertissement en jeu (« il n'y aurait pas de seconde fois », après un otage repris ou une évasion) : la règle est annoncée. L'écart entre les origines est pourtant fort. **À confirmer par GSP** : est-ce voulu (l'aventurier joue avec le feu), ou faut-il rendre l'avertissement plus présent au moment du choix risqué ?

### 2.2 Varek et le haut niveau (pour J-01, [À valider])

| Niveau final du héros | Varek à la fin (médiane) | Écart héros − Varek |
|---|---|---|
| moins de 20 | 31 | −15 |
| 20 à 29 | 33 | −9,5 |
| 30 à 39 | 39 | −6 |
| 40 et plus | 43 | +2 |

Varek monte déjà avec le héros (par le renom) et plafonne à 45 (jamais plus dans les 400 parties). Au-delà, le héros le dépasse ; et dès 5 niveaux d'avance, le tacticien gagne 100 % de ses combats. La proposition de J-01 (« niveau du héros − 8, borné entre 34 et 45 ») **garde ce plafond** :
- elle relèverait Varek face au joueur moyen (académicien médian au niveau 23 : Varek à 34 au moins, soit 11 niveaux au-dessus) ;
- elle ne changerait rien au cas du 19 nov. (héros au niveau 53 : Varek reste à 45).

Pour ce cas, les leviers sont le plafond lui-même ou les trois alliés prévus par J-01. `tests/equilibre.py` permet de mesurer chaque réglage avant de le valider.

### 2.3 Les premiers jours

Dans les trois premiers jours, le héros (niveau 10) est mis à terre 145 fois au total sur 200 parties, même en combattant bien : Ogre brise-pierre, Guivre des marais, Lynx des corniches, Crapaud-bouclier, Traqueur silencieux (niveaux 14 à 19), et Varek lui-même (niveau 22 à 26), qu'on peut défier dès le premier jour. Être mis à terre n'est pas mortel, mais coûte des jours. L'automate entre partout sans lire les avertissements ; un vrai joueur les lit. **À vérifier en jeu** que le danger d'un lieu se lit avant d'y entrer (l'étiquette « Sûr / Interdit » de la carte ne dit pas le niveau des bêtes).

## 3. Prise en main et lisibilité

1. **Ouverture trop dense.** Avant de choisir son origine, le joueur lit 239 mots en 7 paragraphes, chiffres compris (niveaux 10, 22, 45, jour 36…) ; sur 844×390, le texte fait plus de deux écrans et les boutons d'origine sont sous le pli (à 551 px pour un écran de 390). *Piste* : trois cartes courtes (l'enjeu, le temps, Varek), le choix d'origine visible tout de suite, les règles chiffrées dans le menu.
2. **Ce que le héros sait est éclaté** : les archives (sept filtres avant le premier contenu), le volet « Le monde », le volet « Votre héros », la pastille du journal (« 9+ ») et les notifications. GSP a relevé le journal comme le seul moment de décrochage (H-12, [À concevoir]). *Proposition à discuter* : un seul carnet à trois onglets (« À décider », « Personnes », « Le monde ») ; en tête, les trois dernières informations ; un signe sur celles qui ouvrent un choix ; par défaut, l'onglet « À décider ». Je peux en faire une maquette si GSP le souhaite.
3. **Cibles tactiles restantes** (déjà en v0.9.6.4) : les confins (30 px), les pièces à conviction (30 px de haut), « fermer le lieu » (36 px), les volets et le menu de la carte (38 px). *Piste* : 44 px partout, en CSS, sans toucher à la mise en page.
4. **Petits textes** : légendes des épingles de la carte à 9,6 px, humeurs sous les portraits à 10,2 px, surtitres en capitales à 10,9 px. *Piste* : 11 à 12 px au moins.
5. **Écran titre** : la silhouette du dragon traverse le sous-titre, et « de Valdren », en or, se lit mal sur le soleil couchant. Détail, mais c'est la première image.
6. **Finitions** : une quinzaine de pluriels entre parenthèses (« 19 information(s), 15 retenue(s) », « jour(s) », « bête(s) dominée(s) », « écaille(s) »…) ; la coquille « Passer à la épée ».
7. **Typographie** : aucune espace insécable dans tout le jeu. Vérifié sur 480 écrans : aucun signe ne se retrouve seul en début de ligne, le navigateur s'en charge. L'effet est seulement esthétique (espace pleine au lieu d'une espace fine) : faible priorité.

## 4. Technique

1. **Les animations lisent le texte.** `80-combat.js` choisit dessins et gestes avec 63 expressions régulières sur le nom des adversaires et les lignes du journal (« glisse », « dague levée », « ours »…). C'est la dépendance cachée n° 2 de `CLAUDE.md` : reformuler une ligne casse une animation sans aucune erreur. *Piste* : le moteur joint à chaque ligne un petit événement (`{t: "coup", qui: "h", deg: 51}`), et à chaque adversaire un champ `dessin`. La couche graphique lit ces champs, et le texte redevient libre. C'est le changement qui ferait le plus gagner en sûreté ; il ne change rien à l'écran.
2. **Un moteur d'un seul bloc** : 409 Ko, 365 fonctions et 167 constantes globales, 309 écritures directes dans `S`, 272 lignes de plus de 300 caractères (la plus longue en fait 3 329). Difficile à relire et à comparer d'une version à l'autre. *Piste* : le découper par domaine (combat, enquête, carte, fins, textes), sans changer le comportement (`build.py` recolle les morceaux) ; isoler les textes dans des tables, ce qui faciliterait aussi la réécriture demandée par H-10.
3. **La partie peut disparaître.** Elle tient dans un seul emplacement du stockage du navigateur, sans exportation. Si le jeu est servi par un site et joué dans Safari sur iPhone, WebKit efface ce stockage après sept jours d'utilisation de Safari sans visite du site ; un jeu ajouté à l'écran d'accueil y échappe. Une campagne de 35 jours jouée sur plusieurs semaines y est exposée. *Pistes* : « Exporter / importer ma partie » (un fichier ou un code) ; inviter à ajouter le jeu à l'écran d'accueil ; un numéro de format dans la sauvegarde, avec une migration, au lieu des dix anciennes clés `KEY_*`.
4. **Énergie** : la scène est redessinée à chaque rafraîchissement de l'écran (60 à 120 fois par seconde), même pendant la lecture, qui occupe l'essentiel du temps de jeu. Les couches fixes du décor sont déjà mises en cache, mais tout est recomposé à chaque image. *Piste* : limiter la cadence au repos (par exemple 30 images par seconde hors animation, dans une constante), puis mesurer la chauffe sur un vrai téléphone (J-04, encore ouvert).
5. **Pas d'intégration continue** : les tests existent (`singe`, `reprise`, `portraits`, `partie-tel`, `equilibre`) mais ne tournent qu'à la main. *Piste* : une action GitHub qui construit le HTML et lance `singe` et `reprise` à chaque envoi sur une branche.
6. **Poids** : 1,95 Mo, dont 50 % de portraits (67 portraits de 256 px). Raisonnable. Passer à 384 px pour les écrans Retina ajouterait environ 1 Mo : décision de GSP (déjà signalée).

## 5. Histoire

L'audit H-10 (`docs/audit-H10.md`) relève sept écarts avec le V1-01. Le plus lourd : la branche « silence » d'Orsan, tirée une partie sur deux, contredit la voix décisive dans une vingtaine de répliques. Un arbitrage de la section 4, point 1, débloquerait la réécriture. Un chemin possible, **à trancher par GSP** :
- garder la seule branche « signature », lue comme la voix décisive (3 contre 2) ;
- remplacer la cause « rations des recrues » par l'affaire des captifs du Nord ;
- réécrire le profil sanguinaire pour qu'il agisse dans l'intérêt d'autrui.

## 6. Pistes, par priorité

### A. Pour clore le banc (sans décision de fond)

| Piste | Gain | Taille |
|---|---|---|
| Cibles tactiles restantes à 44 px | toucher sûr sur téléphone | petite |
| Petits textes à 11 px au moins | lisibilité | petite |
| Pluriels accordés, coquille « à la épée » | finition | petite |
| Exporter / importer la partie | aucune campagne perdue | petite |
| Cadence limitée au repos, puis mesure de la chauffe sur téléphone | batterie, chaleur (J-04) | petite |
| Ouverture en trois cartes, origine visible tout de suite | premières minutes | moyenne |

### B. Décisions de GSP, avec ce que j'apporte

| Décision | Statut | Ce que j'apporte |
|---|---|---|
| J-01 : plafond de Varek et alliés | [À valider] | chiffres du 2.2 ; `tests/equilibre.py` pour mesurer chaque réglage |
| J-02 : Azharel trop facile | [À valider] | le même outil peut mesurer le cumul des bonus |
| Aventurier tué par Varek dans 31 % des parties | nouveau | constat du 2.1 : voulu, ou avertissement à renforcer ? |
| H-10 : procès de Varek | [À concevoir] | audit H-10 et chemin proposé au 5 |
| H-12 : forme du journal | [À concevoir] | proposition du 3.2 ; maquette sur demande |

### C. Avant la série suivante (technique, sans effet visible)

| Piste | Gain | Taille |
|---|---|---|
| Événements de combat structurés et champ `dessin` | plus de casse silencieuse des animations | moyenne |
| Découpage du moteur par domaine, textes en tables | relecture, réécritures | moyenne à grande |
| Intégration continue (construction, `singe`, `reprise`) | régressions vues tout de suite | petite |
| Numéro de format de sauvegarde et migration | fin des clés `KEY_*` empilées | petite |

## Reproduire les chiffres

```
python3 build.py
python3 tests/equilibre.py dist/valdren-v0.9.6.5.html 200 tacticien
python3 tests/equilibre.py dist/valdren-v0.9.6.5.html 200 hasard
```

Le moteur tire ses aléas sans graine fixe : d'une série à l'autre, les pourcentages bougent de quelques points.
