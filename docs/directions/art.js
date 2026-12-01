// Personnage et décor "sémantiques" : chaque lettre = un rôle (peau, tunique…),
// chaque style décide des couleurs et de la façon d'ombrer.

// Bûcheron 20×24 — proportions adultes, barbe, hache à la main
export const HERO = [
  '....................',
  '.....oooooo.........',
  '....ohhhhhho........',
  '...ohhhhhhhho.......',
  '...ohssssssho.......',
  '...ohsesseSho.......',
  '...ohsssssSho.......',
  '....ohhsshho........',
  '...oohhhhhhoo.......',
  '..otttohhottto......',
  '.otTttthhtttTto.....',
  '.otTtttttttttTto....',
  '.oTToTtttttToTTo....',
  '.oTToTtttttToTTo....',
  '.oTTobbbmbbboTTo....',
  '.ossoTtttttToss.o...',
  '.oooTTtttTTTooo.....',
  '....oppppppppo......',
  '....oppPoopPPo......',
  '....oppPoopPPo......',
  '....oppPoopPPo......',
  '....oBBBooBBBo......',
  '...oBBBBooBBBBo.....',
  '...oooooooooooo.....',
];
// Hache tenue dans la main droite (frame 0 : au repos, frame 1 : levée)
export const AXE = [
  { x: 15, y: 10, rows: ['.w...', '.w...', '.w...', '.w...', '.w...', '.w...', '.woo.', '.oMMo', '.oMmo', '.oMMo', '..oo.'] },
  { x: 14, y: 2, rows: ['..oo.', '.oMMo', '.oMmo', 'woMMo', 'w.oo.', 'w....', 'w....', 'w....', 'w....', 'w....', 'w....', 'w....', 'w....'] },
];

export function hero(frame = 0) {
  const g = HERO.map((r) => [...r]);
  const a = AXE[frame];
  a.rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '.') g[a.y + j][a.x + i] = c;
  }));
  return g;
}

// Pseudo-aléatoire à graine
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
export const dither = (x, y, ratio) => ratio > BAYER[y % 4][x % 4];

/** Forêt 112×56 : ciel en dégradé tramé, montagnes, 3 plans d'arbres, sol, souche. */
export function forest(t = 0, hasMoon = false) {
  const W = 112, H = 56, GROUND = 46;
  const g = Array.from({ length: H }, () => Array(W).fill('1'));
  const set = (x, y, c) => { if (g[y] && x >= 0 && x < W) g[y][x] = c; };
  // Ciel : 3 bandes avec transition tramée
  for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) {
    const v = y / 30;
    set(x, y, v < 0.5 ? (dither(x, y, v * 2) ? '2' : '1') : dither(x, y, Math.min((v - 0.5) * 2, 1)) ? '3' : '2');
  }
  if (hasMoon) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17) set(88 + x, 9 + y, (x + 1) * (x + 1) + y * y <= 10 ? '3' : 'L');
  // Montagnes lointaines
  for (let x = 0; x < W; x++) {
    const h = 14 + Math.round(6 * Math.sin(x / 9) + 4 * Math.sin(x / 4.3 + 1));
    for (let y = GROUND - h; y < GROUND; y++) set(x, y, 'm');
  }
  // Arbres : 3 plans, du plus sombre (fond) au plus clair (devant)
  const tree = (cx, base, h, dark, mid, light) => {
    for (let j = 0; j < h; j++) {
      const half = Math.floor((j + 2) / 2.3);
      for (let i = -half; i <= half; i++) {
        const x = cx + i, y = base - h + j;
        // Ombrage : côté droit sombre, côté gauche éclairé, tramé entre les deux
        const side = (i + half) / (2 * half + 1);
        set(x, y, side < 0.3 ? (dither(x, y, side / 0.3) ? mid : light) : side > 0.7 ? (dither(x, y, (side - 0.7) / 0.3) ? dark : mid) : mid);
        if (j % 4 === 3 && Math.abs(i) === half) set(x, y + 1, dark);
      }
    }
    set(cx, base, 'k'); set(cx, base + 1, 'k');
  };
  const r = rng(4);
  for (let n = 0; n < 14; n++) tree(Math.floor(r() * W), GROUND - 4, 14 + Math.floor(r() * 6), 'D', 'D', 'd');
  for (let n = 0; n < 7; n++) tree(Math.floor(r() * W), GROUND - 1, 18 + Math.floor(r() * 8), 'D', 'd', 'f');
  for (const x of [70, 96]) tree(x, GROUND + 1, 30, 'd', 'f', 'F');
  // Sol
  for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) set(x, y, dither(x, y, (y - GROUND) / 10) ? 'G' : 'g');
  for (let n = 0; n < 40; n++) { const x = Math.floor(r() * W), y = GROUND + Math.floor(r() * 9); set(x, y, 'F'); set(x, y - 1, 'F'); }
  // Souche avec la hache plantée + copeaux
  for (let y = GROUND - 4; y < GROUND + 1; y++) for (let x = 36; x < 44; x++) set(x, y, x === 36 || x === 43 ? 'k' : y === GROUND - 4 ? 'w' : 'W');
  for (let x = 37; x < 43; x++) set(x, GROUND - 5, 'k');
  if (Math.floor(t / 6) % 2) { set(46, GROUND - 7, 'w'); set(48, GROUND - 4, 'w'); set(45, GROUND - 9, 'w'); }
  // Personnage
  const h = hero(Math.floor(t / 6) % 2);
  h.forEach((row, j) => row.forEach((c, i) => { if (c !== '.') set(18 + i, GROUND + 1 - 24 + j, c); }));
  return g;
}

/** Ressources (bûche, minerai, poisson, blé, potion) en lettres sémantiques 12×12. */
export const ITEMS = {
  buche: ['............', '............', '............', '..kkkkkkkk..', '.kWwWWwWWkwk', '.kwWWWwWWkWk', '.kWWwWWWwkwk', '..kkkkkkkk..', '............', '............', '............', '............'],
  minerai: ['............', '............', '....kkkk....', '...kmmmmk...', '..kmLmmmMk..', '..kmmmwmMk..', '..kmwmmmMk..', '..kMmmmMMk..', '...kMMMMk...', '....kkkk....', '............', '............'],
  poisson: ['............', '............', '............', '....kkkkk..k', '..kk333332kk', '.k3e3333322k', '.k332222222k', '..kk22222.kk', '....kkkkk..k', '............', '............', '............'],
  ble: ['....w.w.w...', '...wWwWwWw..', '....wWwWw...', '...wWwWwWw..', '....wWwWw...', '.....h.h....', '.....h.h....', '....kbbbbk..', '.....h.h....', '....h..h....', '...h...h....', '............'],
  potion: ['............', '.....kk.....', '.....WW.....', '....kmmk....', '...kttTTk...', '..kttLtTTk..', '..ktttTTTk..', '..kTtttTTk..', '...kTTTTk...', '....kkkk....', '............', '............'],
};

/** Rendu d'une grille sur un canvas avec une palette (lettre → couleur). */
export function render(canvas, grid, pal, scale, post) {
  const h = grid.length, w = grid[0].length;
  canvas.width = w * scale; canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c = grid[y][x];
    if (c === '.') continue;
    let col = pal[c] ?? '#ff00ff';
    if (post) col = post(col, x, y, c);
    ctx.fillStyle = col;
    ctx.fillRect(x * scale, y * scale, scale, scale);
  }
}

/** Post-traitement "gravure" : chaque couleur réduite à 3 encres via une trame. */
export function engrave(inks) {
  return (hex, x, y, c) => {
    if (c === 'o' || c === 'k' || c === 'e') return inks[0];
    const n = parseInt(hex.slice(1), 16);
    const L = (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
    const v = Math.min(L * 1.35, 0.999) * 2;
    const base = Math.floor(v);
    return inks[dither(x, y, v - base) ? base + 1 : base];
  };
}

/** Gravure à partir de tons (0 = encre, 0.5 = sépia, 1 = papier), tramés entre deux encres. */
export function engraveTones(inks) {
  return (tone, x, y) => {
    const v = Math.min(Math.max(Number(tone), 0), 0.999) * 2;
    const base = Math.floor(v);
    return inks[dither(x, y, v - base) ? base + 1 : base];
  };
}

/** Gravure v2 : personnage au trait (tons francs), décor en hachures horizontales/croisées. */
const FIGURE = new Set('ohsSetTbpPBmM');
export function engraveHatch(inks) {
  const [ink, sepia, paper] = inks;
  return (tone, x, y, c) => {
    const v = Number(tone);
    if (FIGURE.has(c)) return v < 0.25 ? ink : v < 0.6 ? sepia : paper;
    if (v >= 0.92) return paper;
    if (v >= 0.75) return y % 4 === 0 ? sepia : paper;
    if (v >= 0.55) return y % 2 === 0 ? sepia : paper;
    if (v >= 0.35) return sepia;
    if (v >= 0.15) return (x + y) % 3 === 0 ? ink : sepia;
    return ink;
  };
}
