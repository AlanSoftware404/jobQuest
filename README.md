# Petits Métiers

Jeu incrémental de métiers (paysan, pêcheur, bûcheron, mineur…) en Svelte 5 + Vite.
Toute l'identité graphique est du pixel art **généré par le code** : aucune image à dessiner.

```bash
npm install
npm run dev
```

La page d'accueil est la planche d'identité : scènes animées, personnages, ressources, palette, saisons.

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `src/lib/assets/sprites.json` | Palette + sprites 16×16 sous forme de texte (1 caractère = 1 couleur, `.` = transparent) |
| `src/lib/assets/pixel.js` | Composition des personnages (corps + chapeau + outil), saisons, rendu canvas |
| `src/lib/assets/scenes.js` | Décors 64×32 procéduraux et animés (champ, mer, forêt, mine) |
| `src/lib/components/` | `PixelCanvas`, `Scene`, `PixelPanel`, `PixelButton`, `XpBar` |
| `src/app.css` | Couleurs d'interface (les mêmes que la palette), police Pixelify Sans, fond par saison |

## Ajouter un métier

1. Dans `sprites.json`, ajoute une entrée dans `jobs` : couleurs (`T` = haut, `P` = pantalon), chapeau (5 lignes de 16 caractères) et 2 poses d'outil.
2. Ajoute son ressource dans `items` (grille 16×16).
3. Ajoute son décor dans `SCENES` (`scenes.js`).

Règle d'or : **n'utiliser que les couleurs de la palette**. C'est ce qui garde le style cohérent.
Une couleur inconnue s'affiche en magenta pour la repérer tout de suite.

## Crédits

Police : [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) (SIL Open Font License).
