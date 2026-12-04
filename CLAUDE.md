# Valdren — consignes pour Claude Code

L'épreuve de Valdren est le banc d'essai jouable des *Chroniques des Failles* : un RPG au tour par tour, en français, pensé pour le téléphone en paysage (plein écran 16:9). Le travail à faire est décrit dans `docs/TRANSMISSION.md` : lis-le en entier avant de toucher au code.

## Arborescence

- `src/moteur/moteur.js` : le moteur de règles (état `S`, `MOTEUR_action`, `MOTEUR_html`…). Il produit le HTML des panneaux.
- `src/graphique/*.js` : la couche graphique (espace de noms `VG`), chargée dans l'ordre de `src/ordre.txt`. Tout est peint par le code, sans image externe, sauf les portraits.
- `src/page.html` (gabarit), `src/theme.css` (thème).
- `assets/portraits/<id>/<expression>.webp` : portraits, carrés de 256 px, fond brun sombre. Dans les sources, une image s'écrit `"@asset:assets/portraits/varek/neutre.webp"` ; `build.py` l'encode en base64 au dernier moment. Ne colle jamais de base64 dans les sources (environ 10 000 jetons par portrait à chaque lecture).
- `build.py` : produit `dist/valdren-<version>.html`, un fichier autonome. La version vient de `MOTEUR_VERSION` dans le moteur.
- `tests/` : `singe.py` (parties aléatoires) et `portraits.py` (chaque portrait se charge, captures en paysage).

## Commandes

```
python3 build.py
python3 tests/singe.py dist/valdren-<version>.html 24
python3 tests/portraits.py dist/valdren-<version>.html captures/
```

## Règles de travail

1. **Changer seulement ce qui est visible.** Pour un renommage, ne touche ni aux identifiants internes (`aubergiste`, `sergent`, l'action `ilva`, `injustice`, `domination`…), ni aux statistiques, ni aux mécaniques.
2. **Deux dépendances cachées :**
   - le dessin d'un ennemi est choisi d'après son nom (`80-combat.js`, `spritesEnnemi`) : le mot « ours » doit rester dans « Ours à crinière » ;
   - les animations de combat lisent le texte du journal de combat du moteur : reformuler une ligne de combat ou un nom d'ennemi peut casser une animation sans aucune erreur. Contrôle chaque changement à l'écran.
3. **Couches séparées.** Le moteur décide de tout, la couche graphique montre. Un portrait s'affiche quand le HTML du moteur contient `<div class="withp">${portrait(id, expression)}…</div>` : `VG.ui.hisser` le sort du panneau et le place dans la scène. Un écran d'issue prend un portrait avec le champ `por:[id, expression]`.
4. **Ne tranche rien de ce qui est marqué [À valider], [À concevoir] ou [Réserve]** dans la feuille de transmission. Signale-le et passe à la suite.
5. **Sauvegardes.** Change la clé `KEY` si le format de l'état `S` change.
6. **Valeurs réglables.** Tout nouveau seuil, pourcentage ou niveau va dans une constante nommée, listée dans le compte rendu.
7. **Tests.** Scénarios ciblés sur chaque branche touchée, puis `tests/singe.py`, puis captures en paysage téléphone (844×390 et 1280×720).
8. **Versions.** GSP fixe le numéro de version. Ajoute une ligne de journal au-dessus de `MOTEUR_VERSION`.
9. **Langue.** Tout texte visible est en français, sans anglicisme, avec la typographie française (espaces avant « ; : ? ! », guillemets « »).

## Livraison

Un compte rendu point par point (identifiant de la feuille, fait ou non, constantes créées), les captures en paysage, et le HTML construit.
