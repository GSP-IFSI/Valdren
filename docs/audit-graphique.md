# Audit visuel G-01 (v0.9.6.4 → v0.9.6.5)

Captures réalisées avec `tests/captures.py`, dans les mêmes scènes, avant (v0.9.6.4) et après (v0.9.6.5) :
- 844×390 en DPR 2 et 3 (téléphone couché) ;
- 1440×900 en DPR 2 (ordinateur Retina) ;
- 1920×1080 en DPR 1 ;
- en plus, 640×360 en DPR 3 (petit téléphone) et 1280×720 ;
- scènes : carte, village, forêt, antre de nuit, fort, une herboristerie avec portrait, et un combat de chaque type (bête, contrat, dragon, Varek, Morghal, rival, groupe, choix final du dragon), chacun aussi saisi au milieu d'un échange.

Les captures sont dans `captures/avant/` et `captures/apres/` (non versionnés ; une sélection compressée est jointe au compte rendu). Elles ont été prises avec la qualité adaptative figée (`QUALITE=fixe`) : dans ce banc, le rendu est logiciel et lent, et la qualité adaptative aurait faussé la comparaison des définitions.

## Ce qui faisait « pas lisse »

| # | Constat | Cause | Suite |
|---|---------|-------|-------|
| 1 | Flou d'agrandissement sur ordinateur Retina | La toile est plafonnée à 2,4 Mpx. À 1440×900 en DPR 2, elle est rendue à 1,36× (1960×1225), puis étirée. | G-02, corrigé : plafond de 5,2 Mpx sur ordinateur, rendu à 2× (2880×1800). |
| 2 | Le flou s'installe pour toute la partie | La qualité adaptative ne fait que baisser. Une baisse passagère (construction d'un décor, onglet en arrière-plan) est définitive : à 1920×1080, elle tombait à 0,51. | G-02, corrigé : décision sur la médiane des intervalles entre images ; remontée quand les images redeviennent rapides ; délai doublé à chaque rechute ; rien ne change pendant un échange de combat. |
| 3 | Petites saccades des personnages pendant les élans | La position est arrondie au pixel à chaque image : un déplacement lent avance par pas d'un pixel. | G-03, corrigé : au sous-pixel en mouvement, calé sur le pixel au repos (net). |
| 4 | Combat en paysage téléphone : les plaques, le journal et les commandes recouvrent les combattants, et la scène se réduit à une bande | La disposition du combat était pensée pour un écran haut. | E-05, corrigé : bande haute de 50 px (plaques, tour et intention au centre), bande basse d'environ 100 px (journal à gauche, commandes à droite), scène sur toute la largeur entre les deux. |
| 5 | Le journal coupe sa première ligne net | Hauteur fixe avec débordement caché. | E-05, corrigé : la première ligne visible s'estompe. |
| 6 | Une image vide passe pendant le fondu quand la toile change de taille (rotation, changement de qualité) | Dans `montrer`, l'instantané du décor précédent est pris après le redimensionnement de la toile. | G-03, corrigé : l'instantané est pris avant le changement de taille et étiré à la nouvelle taille. |
| 7 | Le portrait change d'expression d'un coup | `hisser` remplace l'image. | G-03, corrigé : fondu de 0,35 s. |
| 8 | Les fentes paraissent sèches ; les postures de l'adversaire sautent d'un tour à l'autre ; un coup reçu fait sursauter deux fois | Fentes en accélération pure : au moment de l'éclat de lame, l'attaquant n'a fait que 55 % du chemin. Postures (garde, coup lourd préparé, sommeil du dragon) affectées sans transition. Sursaut animé en deux allers-retours (90 ms, puis 300 ms). | G-03, corrigé : fentes, esquive et retours à entrée et sortie douces ; postures en transition ; sursaut d'un seul tenant. |
| 9 | Antre de nuit trop claire | — | E-02, lot 4. |
| 10 | Portraits un peu mous sur ordinateur Retina | Les sources font 256 px ; le cadre de 200 px CSS en demande 400 en DPR 2. | **À trancher par GSP** : les 67 portraits pèsent aujourd'hui 0,73 Mo ; en 512 px, ils pèseraient environ trois à quatre fois plus dans le HTML autonome (1,9 Mo aujourd'hui). Rien n'est changé. |
| 11 | Crénelage des lames et des lances | Visible seulement quand la définition tombe sous 1 (qualité adaptative au plancher). À 2×, les traits fins sont propres. | Plancher relevé de fait par les points 1 et 2 ; pas d'autre changement. |

La respiration au repos (G-03) existait déjà pour tous les pantins, humains et bêtes, en combat comme hors combat : il n'y a rien à ajouter.

## Mesures (rendu logiciel de ce banc, à titre de comparaison seulement)

Définition de la toile, avant → après :
- 844×390 en DPR 2 et 3 : 1688×780 (2×) → 1688×780 (2×), sans changement sur téléphone ;
- 1440×900 en DPR 2 : 1960×1225 (1,36×) → 2880×1800 (2×) ;
- 1920×1080 en DPR 1 : 1920×1080 (1×) → 1920×1080 (1×).

Les temps d'image mesurés ici (environ 33 ms à 844×390) viennent du rendu logiciel du conteneur et ne disent rien d'un vrai téléphone. Le contrôle de la chauffe se fait sur appareil (J-04).
