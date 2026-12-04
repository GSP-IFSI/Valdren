# Audit H-10 : le procès de Varek face au V1-01

Rapport seulement : **aucune réplique n'a été modifiée.** Les arbitrages reviennent à GSP (section 4, point 1 de la feuille de transmission).

Référence : le canon H-05 (document *V1-01 Chronologie du trio*). Les numéros de ligne renvoient à `src/moteur/moteur.js` dans la v0.9.6.5 (branche de travail).

## Comment le jeu tire l'histoire de la radiation

Deux tirages, faits une fois par partie, décident de ce que disent les répliques :

- **le profil de Varek** : `S.doctrine` vaut `injustice` (« Varek le vengeur, radié après avoir dénoncé un abus ») ou `domination` (« Varek le sanguinaire, radié pour violence ») ; `doctrinal()` est vrai pour le vengeur ;
- **le rôle d'Orsan** : `orsanMent()` (l. 1860), une chance sur deux. Vrai : Orsan a **signé** la radiation et l'a caché (`signature-injuste` pour le vengeur, `signature-juste` pour le sanguinaire). Faux : Orsan était **présent, s'est tu et n'a rien signé** (`silence`).

À part, le ton du journal de Varek (`S.jv.ton`, l. 1862 : « sang » ou « trahi ») est tiré **indépendamment du profil**.

Le canon fixe autre chose : un **vote de commission à 3 contre 2**, dont Orsan, rang S depuis trois mois, donne la **voix décisive**, avant de prendre le commandement ; l'affaire est celle des **captifs du Nord**, il y a une dizaine d'années ; Varek était alors **commandant de la Guilde de Valdren**, avec Orsan pour second ; dans le profil vengeur, Orsan **officie à l'exécution** des captifs que Varek avait refusé de tuer ; dans les deux profils, Varek agit dans l'intérêt d'autrui, et l'Académie l'a sanctionné **sur la forme, pas sur le fond**.

## Répliques relevées

Légende : **conforme** ; **contredit** (incompatible avec le V1-01) ; **à arbitrer** (dépend d'une question encore ouverte en section 4).

### 1. Le rôle d'Orsan

| Ligne | Branche | Texte (abrégé) | Verdict | Point du canon |
|---|---|---|---|---|
| 448 | vengeur | « Qu'un homme a été radié pour avoir dit non à une exécution. Orsan était là. Il s'est tu. » | **contredit** | Orsan ne s'est pas tu : il a donné la voix décisive ; et il a officié à l'exécution |
| 463 | silence | Varek : « Orsan n'a pas signé le rapport. Mais il était dans la salle, et il s'est tu. » | **contredit** | voix décisive |
| 463, 1748, 1857, 1864 | signature | Varek : « Orsan a signé le rapport qui m'a radié. » (variante : « Il savait tout, et il a choisi l'uniforme. ») | à arbitrer | une signature n'est pas un vote ; compatible si la signature vaut voix décisive |
| 473, 475, 476 | silence | Rapport de la commission : « Orsan ne l'a pas signé, mais son nom figure parmi les témoins présents. » | **contredit** | Orsan était votant, pas témoin |
| 473, 475, 476 | signature | « Copie du rapport de radiation de Varek, avec la signature d'Orsan. » | à arbitrer | idem 463 |
| 482, 484 | les deux | « Orsan était là, son nom le dit. Ce qu'il savait, ce papier ne le dit pas. » | à arbitrer | un procès-verbal de vote dirait comment il a voté |
| 508 à 510 | les deux | Ysolde : « La liste des présents à la commission. » « Ce papier prouve une présence, pas une signature. » | à arbitrer | idem |
| 1305 | vengeur | Confidence d'Orsan : « … Le tribunal l'a radié pour insubordination. Orsan était témoin, et s'est tu. » | **contredit** | voix décisive (voir aussi 2.) |
| 1305, 2578 | sanguinaire | « Varek a battu à mort un prisonnier désarmé. Orsan était là. » / « … je n'ai rien fait pour l'en empêcher. » | **contredit** | voir 3. |
| 1641 | les deux | Rumeur : « Il paraît qu'Orsan a signé quelque chose, à l'époque. » | conforme | rumeur vague, compatible avec un vote |
| 1801 | signature | « Le chef répète que votre Orsan a signé sa radiation. » | à arbitrer | idem 463 |
| 1836 | les deux | Varek à Ysolde : « Que ton meilleur élève a signé ma radiation ? » | à arbitrer | « meilleur élève » est conforme (Ysolde a formé Orsan) ; « signé », idem 463 |
| 1837, 1839, 1846 | silence | Ysolde : « Il n'a rien signé non plus… Son silence, c'est sa faute. Pas sa main. » / « Il a laissé les autres le faire, et il s'est tu. » | **contredit** | voix décisive |
| 1890, 1891 | signature, devant une copie fausse | Orsan : « Je n'ai jamais signé la radiation de Varek. » (information marquée fausse : il ment) | à arbitrer | cohérent avec la branche signature ; le mensonge porte sur une signature, pas sur un vote |
| 1892 | silence, devant une copie fausse | Orsan : « Ce papier est un faux. Mais j'étais dans la salle, et je me suis tu. » | **contredit** | voix décisive |
| 1895, 1896 | silence | Orsan : « J'étais dans la salle. Je n'ai rien signé, et je n'ai rien dit non plus. » | **contredit** | voix décisive |
| 1899, 1900 | signature-juste | Orsan : « Oui, j'ai signé. Il avait battu un prisonnier à mort. Je la signerais encore. » | **contredit** | voir 3. (le motif) |
| 1902, 1903 | signature-injuste | Orsan : « On m'a dit que c'était lui ou la Guilde de Valdren. J'ai choisi la Guilde. » « Varek avait raison sur le fond. » | à arbitrer | proche du canon (sanction sur la forme) ; « signé » au lieu de « voté » |
| 1905, 1906 | silence | Orsan : « J'étais présent, comme vingt autres. Je n'ai rien signé. » | **contredit** | une commission de cinq votants (3 contre 2), pas vingt présents |
| 1913, 1925, 1927 | les trois | Bilans et aveu public : « Orsan s'est tu quand la commission a radié Varek » / « J'ai signé la radiation de Varek… » | **contredit** (silence) ; à arbitrer (signature) | voix décisive |
| 1941 à 1947 | les trois | Verdicts de l'Académie : démis (signature-injuste), blâmé pour son silence, blâmé pour son mensonge, blanchi | à arbitrer | dépend du rôle retenu pour Orsan |
| 1990 | les quatre | Bilan de fin : « il a signé la radiation injuste… » / « il s'est seulement tu, et la radiation était méritée » | idem | idem |

Aucune réplique ne parle de **vote**, de **voix décisive**, du compte **3 contre 2**, du fait qu'Orsan n'était **rang S que depuis trois mois**, ni qu'il a **pris le commandement ensuite**.

### 2. La cause de la radiation (profil vengeur)

| Ligne | Texte (abrégé) | Verdict | Point du canon |
|---|---|---|---|
| 448, 465 | « radié pour avoir dit non à une exécution » ; « J'ai été radié pour avoir refusé une exécution. » | conforme | captifs du Nord, exécution refusée |
| 1305, 1855, 2578 | « Varek a dénoncé un commandant qui revendait les rations des recrues. Le tribunal l'a radié pour insubordination. » | **contredit** | ce n'est pas l'affaire des captifs du Nord ; et Varek était lui-même le commandant |
| 2060 | Varek : « Le commandant a été promu l'année suivante. Moi, on m'a radié. » | **contredit** | Varek était le commandant ; c'est Orsan qui a pris le commandement |
| 1863 | Journal (ton « trahi ») : « J'ai servi dix ans. Il a suffi d'une vérité dite trop fort pour qu'ils effacent mon nom. » | conforme | dates compatibles |
| 1923 | « Un aveu ne lui rend pas dix ans… » | conforme | radiation il y a une dizaine d'années |

Le jeu donne donc **deux causes** dans le même profil : l'exécution refusée (conforme) et les rations des recrues (contraire). Le mot « tribunal » (l. 1305, 1855, 2578) désigne la même instance que la « commission » ailleurs.

### 3. Le profil sanguinaire

| Ligne | Texte (abrégé) | Verdict | Point du canon |
|---|---|---|---|
| 596 | Proclamation, vraie dans ce profil : « Varek a été radié de l'Académie pour violences répétées envers des recrues. » | **contredit** | Varek agit dans l'intérêt d'autrui dans les deux profils |
| 1305, 1838, 1900, 2578 | « Varek a battu à mort un prisonnier désarmé. » ; Ysolde : « Tu as battu cet homme à mort. » | **contredit** | idem |
| 2060 | Varek : « Oui. Il m'avait craché au visage. Je recommencerais. » | **contredit** | idem |
| 2005 | Rumeur, vraie dans ce profil : « Varek aurait fait exécuter des soldats désarmés, à la frontière du Nord. » | **contredit** | c'est l'inverse dans le canon : il refusait de tuer des captifs |
| 1913, 1944, 1947, 1951, 1990 | « une radiation méritée » ; « L'Académie confirme que la radiation de Varek était méritée. » | à arbitrer | sanction sur la forme, pas sur le fond ; question ouverte : en profil sanguinaire, même commission et même vote ? |

### 4. Le journal de Varek

| Ligne | Texte | Verdict |
|---|---|---|
| 1863 | Ton « sang » : « Je ne regrette aucun coup. La peur est le seul ordre que les hommes respectent. » | **contredit** dans les deux profils (intérêt d'autrui) ; de plus, ce ton est tiré sans tenir compte du profil, et peut sortir chez le vengeur |

### 5. Ce qui est conforme

- Darian a servi sous les ordres de Varek : l. 19, 349 (« J'ai servi sous ses ordres. On ne renie pas son capitaine »), 1832, 2571.
- Ysolde rappelée de sa retraite par Orsan : l. 488 (« Orsan m'a fait sortir de ma retraite. »).
- Ysolde a formé Orsan : l. 1836 (« ton meilleur élève »).
- Le procès de l'Académie (l. 1937 à 1952, 2479 à 2505) ne nomme pas de juge. Rien ne contredit le canon ; la question « le SSS est-il le juge ? » reste ouverte, et aucun nom n'est à créer avant l'arbitrage.

## Synthèse pour l'arbitrage

1. **La branche « silence » d'Orsan** (une partie sur deux) contredit la voix décisive : une vingtaine de répliques, dans les deux profils.
2. **La branche « signature »** est compatible si la signature vaut vote ; il manque la voix décisive, le 3 contre 2, ses trois mois de rang S et la prise de commandement.
3. **La cause « rations des recrues »** du profil vengeur contredit l'affaire des captifs du Nord et le fait que Varek était le commandant (quatre répliques).
4. **Le profil sanguinaire** est écrit comme celui d'un homme violent pour lui-même (cinq répliques, dont une proclamation et une rumeur tenues pour vraies), contre « l'intérêt d'autrui dans les deux profils ».
5. **Le geste d'Orsan à l'exécution** (profil vengeur) n'apparaît dans aucune réplique.
6. **« Radiation méritée »** dans les verdicts de l'Académie : à confronter avec « sanctionné sur la forme, pas sur le fond ».
7. **« Tribunal » et « commission »** désignent la même instance.

Ces points recoupent la question 1 de la section 4 (« Le procès de Varek »). Rien n'a été modifié.
