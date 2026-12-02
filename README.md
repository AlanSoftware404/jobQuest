# JobQuest

Jeu incrémental de métiers (bûcheron, paysan, pêcheur, mineur) en Svelte 5 + Vite, dans le style
« Chronique sombre » : la nuit, du bois et du laiton.
Toute l'identité graphique est du pixel art **généré par le code** : aucune image à dessiner.

```bash
npm install
npm run dev
```

## Le jeu

- Les 4 métiers travaillent seuls (c'est un jeu idle). Un clic sur le bouton d'action sous la scène (Abattre, Moissonner, Pêcher, Piocher) rapporte double.
- La ressource passe avant l'animation : un grand compteur en haut de la scène, et à chaque récolte un « +N » qui monte du point d'impact et des icônes qui volent jusqu'au compteur.
- Chaque geste donne de la maîtrise : les niveaux font monter le rang et accélèrent le travail.
- Un marchand achète la production contre des deniers. Les deniers paient les outils : le 2e double la production, le 3e débloque un sous-produit (planches, farine, anguilles, lingots).
- La partie est sauvegardée dans le navigateur (`localStorage`, clé `jobquest:v1`).

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `src/lib/game/engine.js` | Moteur d'éclairage : chaque pixel = matière + ombre + profondeur. Rampes de couleurs, contre-jour lunaire, lumière des flammes, trame de Bayer. Les scènes se décrivent sur une grille de 160×90 et sont rendues 2 fois plus fines (320×180, constante `S`) ; les sprites à lettres sont agrandis par Scale2x avec un contour d'un pixel |
| `src/lib/game/decor.js` | Briques de décor communes : ciel, lune, étoiles, montagnes, brume, sapins, flammes, lanterne, particules |
| `src/lib/game/heroes.js` | Les 4 travailleurs (20×24, 1 lettre = 1 rôle). Le bras et l'outil sont calculés à chaque image à partir de deux angles (épaule, outil) interpolés entre des poses clés : 7 à 10 images par geste |
| `src/lib/game/scenes/` | Une scène par métier : décor fixe mis en cache (`backdrop`), puis `build(t, vue)` pour ce qui bouge, `lights(t)`, `step(vue)`, `impact(vue)` et le point d'impact `IMPACT` |
| `src/lib/game/icons.js` | Icônes 12×12 de l'interface (outils, ressources, coins de cadre) |
| `src/lib/game/jobs.js` | Données des métiers (textes, rangs, outils, ressources) et règles chiffrées (`RULES`) |
| `src/lib/game/game.svelte.js` | État réactif, boucle idle, achats, sauvegarde, événements de récolte pour les effets à l'écran |
| `src/lib/components/` | `Frame`, `SceneView` (scène, compteur, effets de récolte), `JobTabs`, `JobSheet`, `Besace` |
| `src/app.css` | Couleurs d'interface (bois, laiton), polices Jacquard 24 et VT323 |

## Ajouter un métier

1. Dans `jobs.js`, ajoute une entrée à `JOBS` : textes, rangs, ressource, sous-produit, 3 outils.
2. Dans `heroes.js`, ajoute sa tête (`HEADS`), ses étoffes (`MATS`), son outil (`TOOLS`) et son geste (`GESTURES` : poses clés en angles, instant de l'impact).
3. Crée sa scène dans `scenes/` (décor fixe dans `backdrop`, le reste dans `build`) et déclare-la dans `scenes/index.js`.
4. Dessine les icônes qui manquent dans `icons.js`.

Règle d'or : **on ne choisit jamais une couleur, on choisit une matière et une ombre** (`RAMPS` dans `engine.js`).
La lune et les flammes font le reste : c'est ce qui garde le style cohérent.
Une matière inconnue s'affiche en magenta pour la repérer tout de suite.

## Directions artistiques

Les maquettes d'origine sont dans `docs/directions/`. Elles chargent des modules JavaScript :
ouvre-les via le serveur de dev (par exemple http://localhost:5173/docs/directions/a-plus/), pas en double-cliquant sur le fichier.

## Crédits

Polices : [Jacquard 24](https://fonts.google.com/specimen/Jacquard+24) et [VT323](https://fonts.google.com/specimen/VT323)
(SIL Open Font License), via Fontsource.
