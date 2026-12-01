// ============================================================
// Moteur pixel art : tout sprite est une grille de caractères.
// Chaque caractère = une couleur de la palette, '.' = transparent.
// Changer une couleur de la palette change tout le jeu d'un coup.
// ============================================================
import DATA from './sprites.json';

export const PALETTE = {
  ...DATA.palette,
  o: '#e07b39', // orange (automne)
  l: '#a8dbe8', // ciel
  L: '#d7eef3', // nuage / ciel clair
};

/** Saisons = remplacement de couleurs, appliqué au rendu. */
export const SEASONS = {
  printemps: {},
  ete: { g: '#8fbf4a', G: '#557d34', l: '#8fd0ea' },
  automne: { g: '#e07b39', G: '#8a2c2e', l: '#c9d6d9' },
  hiver: { g: '#f4ecd6', G: '#a3a3b4', l: '#cfd8e3', c: '#9fc9d6' },
};

export const JOBS = Object.keys(DATA.jobs);
export const ITEMS = DATA.items;

/** Compose un personnage : corps + couleurs du métier + chapeau + outil (frame 0 ou 1). */
export function character(job, frame = 0) {
  const J = DATA.jobs[job];
  const g = DATA.base.map((row) => [...row].map((c) => J.colors[c] ?? c));
  stamp(g, J.hat);
  const tool = J.tool[frame % J.tool.length];
  stamp(g, tool.rows, tool.x, tool.y);
  return g;
}

/** Superpose une grille sur une autre (les '.' laissent voir le dessous). */
export function stamp(target, rows, x = 0, y = 0) {
  rows.forEach((row, j) => {
    [...row].forEach((c, i) => {
      const ty = y + j, tx = x + i;
      if (c !== '.' && target[ty] && tx >= 0 && tx < target[ty].length) target[ty][tx] = c;
    });
  });
  return target;
}

/** Retourne horizontalement une grille (personnage tourné vers la gauche). */
export const flip = (g) => g.map((r) => [...r].reverse());

/** Dessine une grille sur un canvas, à l'échelle, avec une saison optionnelle. */
export function draw(canvas, grid, scale = 4, season = 'printemps') {
  const h = grid.length, w = grid[0].length;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const pal = { ...PALETTE, ...SEASONS[season] };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = grid[y][x];
      if (c === '.' || c === undefined) continue;
      ctx.fillStyle = pal[c] ?? '#ff00ff'; // magenta = couleur inconnue, facile à repérer
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
}

/** Pseudo-aléatoire à graine : même graine = même décor à chaque chargement. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
