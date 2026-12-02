// ============================================================
// Rive du Lac Morne : ponton, lanterne, reflet de lune sur l'eau,
// barque amarrée, roseaux. Le fil de pêche part du bout de la canne.
// Dessinée au pixel fin : fil, reflets et roseaux d'un seul pixel.
// ============================================================
import { backdrop, rng, GLOW, strand, S } from '../engine.js';
import { W, H, sky, stars, moonDisc, mountains, farFog, lowFog, pine, fireflies, lantern, fall, burst } from '../decor.js';
import { hero, gesture } from '../heroes.js';

const HORIZON = 50;
const MOON = { x: 112, y: 13 };
const DECK = 79; // dessus du ponton
const LAMP = { x: 43, y: 57 };
const BOB = { x: 122, y: 76 }; // bouchon
const CREEL = { x: 24, y: 70 };
const LINE = '#5a5648';
const MOONLIT = ['#2d3547', '#4a4c5a', '#8a8676', '#d9d0b0'];
const G = gesture('pecheur');
/** Là où tombe le poisson (le panier) : point de départ des gains affichés à l'écran. */
export const IMPACT = { x: CREEL.x + 5, y: CREEL.y - 2 };

function water(f, t) {
  // Profondeur 4 : l'eau ne prend pas la lumière en halo, elle la reflète (voir plus bas)
  f.each(0, HORIZON + 1, W, H, (x, y, i, j) => {
    const near = (y - HORIZON) / (H - HORIZON);
    const ripple = Math.sin(x / (3 + near * 6) + t * 0.15 + y * 1.3) + Math.sin(x / 11 - t * 0.08 + y * 0.7);
    f.px(i, j, 'water', 0.8 + near * 0.9 + ripple * 0.35, 4);
  });
  // Reflet de la rive d'en face : on relit la silhouette de la forêt, à l'envers
  const hj = HORIZON * S;
  for (let i = 0; i < W * S; i++) {
    let k = 0;
    while (k < 16 * S && f.depthAt(i, hj - k) <= 5) k++;
    const shift = Math.round(Math.sin(t * 0.08 + i * 0.25) * 1.2);
    for (let d = S; d <= Math.ceil(k * 0.7); d++) if ((i + d) % 3) f.px(i + shift, hj + d, 'water', 0.2, 4);
  }
  // Chemin de lune : tirets horizontaux qui scintillent, plus larges vers le bord
  glints(f, t, MOON.x, HORIZON + 2, H - 3, 1.5, 4.5, MOONLIT);
}

/** Reflets brisés sur l'eau : quelques tirets d'un pixel fin de haut par ligne, qui dérivent lentement. */
function glints(f, t, cx, y0, y1, w0, spread, colors) {
  for (let j = Math.floor(y0 * S); j < y1 * S; j++) {
    const y = j / S;
    const half = w0 + (y - y0) / spread;
    const n = 1 + Math.floor(half / 3.5);
    for (let k = 0; k < n; k++) {
      const seed = Math.sin(j * 12.9898 + k * 78.233) * 43758.5453;
      const rnd = seed - Math.floor(seed); // fixe pour une ligne et un tiret donnés
      if (rnd < 0.35) continue;
      const center = cx + Math.sin(rnd * 6.283 + t * 0.06 * (0.5 + rnd)) * half * (0.3 + 0.7 * rnd);
      const len = Math.round((1 + rnd * 2 + half / 4) * S * 0.8);
      const edge = Math.abs(center - cx) / half;
      const c = colors[Math.max(0, Math.min(colors.length - 1, Math.floor((1 - edge) * (colors.length - 1) + rnd - 0.35)))];
      const i0 = Math.round(center * S - len / 2);
      for (let i = 0; i < len; i++) f.pxGlow(i0 + i, j, c, 4);
    }
  }
}

function boat(f, t, x0, y0) {
  const bob = Math.round(Math.sin(t / 11) * 2) / 2;
  // Coque : rangs de bordages, plus étroits vers la quille
  f.each(x0, y0 + bob, x0 + 28, y0 + bob + 4, (x, y, i, j) => {
    const row = y - y0 - bob, inset = row < 1 ? 2 - row : row < 2 ? 1 : (row - 2) * 2 + 3;
    if (x < x0 + inset || x > x0 + 27 - inset) return;
    f.px(i, j, 'wood', (row < 0.5 ? 2.2 : 1.3 - row * 0.2) + ((x - x0) / 28) * 0.6 - (j % 2 ? 0 : 0.2), 3);
  });
  for (let x = 6; x < 22; x += 5) f.dot(x0 + x, y0 + bob + 0.25, 'out', 0, 3);
  // Rame posée en travers
  trace2(f, x0 + 8, y0 + bob - 2, x0 + 22, y0 + bob, 'wood', 1.8, 3);
}

function trace2(f, x0, y0, x1, y1, mat, shade, depth) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * S);
  for (let k = 0; k <= n; k++) f.dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, mat, shade, depth);
}

function creel(f, x, y, fish) {
  // Panier d'osier : tressage d'un pixel fin, rebord clair
  f.each(x, y, x + 10, y + 9, (px, py, i, j) => {
    const edge = px < x + 0.5 || px > x + 9.5 || py > y + 8.5;
    if (edge) f.px(i, j, 'out', 0, 2);
    else if (py < y + 1) f.px(i, j, 'straw', 2.4 - (i % 2) * 0.3, 2);
    else f.px(i, j, 'straw', ((i + j) % 4 < 2 ? 1.1 : 1.9) + (px - x) * 0.08, 2);
  });
  // Poissons qui dépassent du panier : queues en V
  for (let n = 0; n < fish; n++) {
    const fx = x + 1.5 + ((n * 3) % 8), fy = y - 0.5 - (n > 2 ? 1 : 0);
    f.dot(fx, fy, 'fish', 2.6, 2); f.dot(fx, fy - 0.5, 'fish', 2.2, 2); f.dot(fx, fy - 1, 'fish', 1.6, 2);
    f.dot(fx - 0.5, fy - 1.5, 'fish', 2.4, 2); f.dot(fx + 0.5, fy - 1.5, 'fish', 2.4, 2);
    f.dot(fx - 1, fy - 2, 'fish', 2, 2); f.dot(fx + 1, fy - 2, 'fish', 2, 2);
  }
}

/** Roseaux d'un pixel fin, massette brune au bout d'une tige sur deux. */
function reeds(f, t, r, x0, x1, base, hmin, hmax, depth, shade) {
  for (let x = x0; x < x1; x += 1 + r() * 1.5) {
    const h = (hmin + r() * (hmax - hmin)) * S, sway = Math.sin(t / 18 + x * 0.3) * 1.3 * S;
    const i0 = Math.floor(x * S), j0 = Math.floor(base * S);
    for (let k = 0; k < h; k++) f.px(i0 + Math.round((k / h) ** 2 * sway), j0 - k, 'reed', shade + (k / h) * 0.6, depth);
    if (r() < 0.5) for (let k = 0; k < 5; k++) {
      const i = i0 + Math.round(sway), j = j0 - Math.floor(h) + k;
      f.px(i, j, 'hair', 1.4, depth); f.px(i + 1, j, 'hair', 0.9, depth);
    }
  }
}

// Décor fixe : dessiné une fois, recopié à chaque image
const background = backdrop(W, H, (f) => {
  const r = rng(53);
  sky(f, HORIZON, MOON);
  moonDisc(f, MOON);
  mountains(f, HORIZON, { base: 15, phase: 4 });
  for (let n = 0; n < 34; n++) pine(f, Math.floor(r() * W), HORIZON + 1, 7 + Math.floor(r() * 7), 'pineFar', 5, rng(200 + n), 0.6);

  // Rive de gauche
  f.each(0, 63, 34, H, (x, y, i, j) => {
    const top = 64 + x * 0.45 + Math.sin(x / 4) * 1.2;
    if (y < top) return;
    f.px(i, j, y < top + 1.5 ? 'grass' : 'ground', (y < top + 1.5 ? 1.8 : 0.9) + (r() - 0.5) * 0.6, 3);
  });

  // Ponton : planches (jointures d'un pixel fin), poteau de la lanterne
  f.each(0, DECK, 93, DECK + 3, (x, y, i, j) => {
    const joint = i % 11 === 0, top = y < DECK + 0.5;
    f.px(i, j, 'wood', top ? (joint ? 1.2 : 2.2) : y > DECK + 2.5 ? 0.4 : joint ? 0.2 : 1.1, 2);
  });
  f.each(LAMP.x - 3, LAMP.y - 2, LAMP.x - 1.5, H, (x, y, i, j) => f.px(i, j, x < LAMP.x - 2.5 ? 'post' : 'wood', x < LAMP.x - 2.5 ? 1.4 : x < LAMP.x - 2 ? 1.2 : 0.6, 2));
  f.each(LAMP.x - 3, LAMP.y - 2, LAMP.x + 1, LAMP.y - 1, (x, y, i, j) => f.px(i, j, 'wood', y < LAMP.y - 1.5 ? 1.9 : 1, 2));
});

export function build(t, v) {
  const f = background();
  const r = rng(54);

  stars(f, t, r, MOON, 90, 36);
  farFog(f, t, HORIZON);
  water(f, t);
  glints(f, t, LAMP.x - 2, DECK + 3, H, 0.5, 4, GLOW.fire.slice(0, 4)); // la lanterne se reflète sous le ponton
  lowFog(f, t, HORIZON + 3, 4);

  // Poisson qui saute au loin, puis rond dans l'eau
  const jump = t % 170;
  if (jump < 14) {
    const jx = 138 + jump * 0.6, jy = 66 - Math.sin((jump / 14) * Math.PI) * 6;
    for (const [dx, dy, s] of [[-1, 0.5, 1.6], [-0.5, 0, 2.2], [0, 0, 2.6], [0.5, 0, 2.8], [1, -0.5, 2.2]]) f.dot(jx + dx, jy + dy, 'fish', s, 3);
  } else if (jump < 30) ring(f, 146, 67, (jump - 14) / 2, 3.2);

  reeds(f, t, r, 18, 40, 80, 6, 12, 3, 0.9);
  boat(f, t, 130, 82);

  // Poteaux du ponton, qui ondulent sous l'eau
  for (const px of [6, 26, 46, 66, 88]) f.each(px, DECK + 3, px + 2, H, (x, y, i, j) => {
    const wob = y > DECK + 6 ? Math.round(Math.sin(t * 0.3 + y) * 0.7) : 0;
    f.px(i + wob, j, 'wood', x < px + 1 ? 0.9 : 0.4, 2);
  });

  lantern(f, t, LAMP.x, LAMP.y - 1);
  creel(f, CREEL.x, CREEL.y, Math.min(6, Math.ceil(v.stock / 6)));
  // Nasse d'osier immergée (une fois achetée)
  if (v.tier >= 3) f.each(70, DECK + 4, 80, DECK + 9, (x, y, i, j) => {
    const row = y - DECK - 4;
    if (x < 70 + row || x > 79 - row * 0.2) return;
    if ((i + j) % 3 === 0 || row < 0.5) f.px(i, j, 'straw', 1.4 - row * 0.2, 2);
  });

  // Le pêcheur, sa ligne, et le poisson qui reste au bout du fil
  const { tip } = hero(f, 'pecheur', v.ms, v.from, 58, DECK - 23);
  fishing(f, t, v.ms, tip);
  for (const c of v.chips) f.spark(c.x, c.y, MOONLIT[c.life > 4 ? 3 : 2], 1);
  fireflies(f, t, { x0: 4, span: 50, y0: 56, amp: 5, n: 5 });

  // Premier plan : grands roseaux noirs
  reeds(f, t, rng(8), 0, 22, H - 1, 18, 34, 0, 0.1);
  reeds(f, t, rng(9), 148, 160, H - 1, 14, 26, 0, 0.1);
  return f;
}

/** Bouchon : tête rouge, corps blanc, au pixel fin. */
function bobber(f, x, y) {
  const i = Math.floor(x * S), j = Math.floor(y * S);
  f.pxGlow(i, j - 1, '#c0442e', 2); f.pxGlow(i, j, '#c0442e', 2); f.pxGlow(i + 1, j, '#8e2b1e', 2);
  f.pxGlow(i, j + 1, '#e8dcc0', 2); f.pxGlow(i + 1, j + 1, '#b0a98e', 2); f.pxGlow(i, j + 2, '#e8dcc0', 2);
}

/** Rond dans l'eau : ellipse d'un pixel fin qui s'élargit. */
function ring(f, x, y, rr, shade) {
  const rx = (rr + 2) * S, ry = (rr * 0.25 + 0.5) * S;
  for (let a = 0; a < 40; a++) f.px(Math.round(x * S + Math.cos(a / 6.37) * rx), Math.round(y * S + Math.sin(a / 6.37) * ry), 'water', shade, 4);
}

/** Éclaboussure en couronne, p de 0 (naissance) à 1 (retombée). */
function splash(f, x, y, p) {
  for (let i = -6; i <= 6; i++) {
    const h = (3 - Math.abs(i) / 2) * 1.4 * Math.sin(p * Math.PI);
    if (h > 0.3) f.spark(x + (i / 2) * (1 + p * 1.5), y - h, MOONLIT[Math.abs(i) < 4 ? 3 : 2], 2);
  }
}

/** Poisson mouillé qui brille sous la lune ; la queue bat. */
function fish(f, x, y, beat) {
  const i = Math.floor(x * S), j = Math.floor(y * S);
  const body = [[-4, 0, '#e6e2d0'], [-3, -1, '#c8ccd4'], [-3, 0, '#c8ccd4'], [-2, -1, '#c8ccd4'], [-2, 0, '#a1a7b4'], [-2, 1, '#7a808e'],
    [-1, -1, '#a1a7b4'], [-1, 0, '#a1a7b4'], [-1, 1, '#7a808e'], [0, -1, '#a1a7b4'], [0, 0, '#7a808e'], [0, 1, '#7a808e'], [1, 0, '#7a808e']];
  for (const [di, dj, c] of body) f.pxGlow(i + di, j + dj, c, 1);
  f.pxGlow(i - 3, j - 1, '#2d3547', 1); // œil
  const up = beat % 2 ? 1 : 0;
  for (const [di, dj] of [[2, -1], [3, -2], [2, 1], [3, 2]]) f.pxGlow(i + di, j + dj - up, '#a1a7b4', 1);
}

/**
 * Le geste de pêche, réglé sur le temps du geste (ms) :
 * ferrer (le bouchon plonge) → le poisson sort et vole au bout du fil jusqu'au panier →
 * on le décroche → on relance (le bouchon file vers l'eau) → il retombe en faisant des ronds.
 */
function fishing(f, t, ms, tip) {
  const into = { x: CREEL.x + 5, y: CREEL.y - 3 };
  if (ms < 150) {
    const k = ms / 150;
    strand(f, tip.x, tip.y, BOB.x, BOB.y + k * 2, LINE, 2);
    splash(f, BOB.x, BOB.y, k);
  } else if (ms < G.impact) {
    const u = (ms - 150) / (G.impact - 150);
    const x = BOB.x + (into.x - BOB.x) * u, y = BOB.y + (into.y - BOB.y) * u - 120 * u * (1 - u);
    strand(f, tip.x, tip.y, x - 2, y, LINE, 2);
    fish(f, x, y, Math.floor(ms / 60));
    if (u < 0.4) splash(f, BOB.x, BOB.y, 0.5 + u * 1.2);
  } else if (ms < G.impact + 50) {
    strand(f, tip.x, tip.y, into.x, into.y, LINE, 2);
  } else if (ms < 900) {
    const u = (ms - G.impact - 50) / (900 - G.impact - 50);
    const x = tip.x + (BOB.x - tip.x) * u, y = tip.y + (BOB.y - tip.y) * u - 48 * u * (1 - u);
    strand(f, tip.x, tip.y, x, y, LINE, 2);
    bobber(f, x, y);
  } else {
    // Au repos : le bouchon dodeline, des ronds s'élargissent ; juste après le lancer, un rond plus net
    const bob = Math.sin(t / 5) * 0.5;
    strand(f, tip.x, tip.y, BOB.x, BOB.y + bob - 1, LINE, 2);
    bobber(f, BOB.x, BOB.y + bob - 1);
    const landed = ms - 900;
    if (landed < 400) ring(f, BOB.x, BOB.y + 1, landed / 50, 3 - landed / 200);
    else ring(f, BOB.x, BOB.y + 1, (t % 40) / 5, 2.6 - (t % 40) / 20);
  }
}

export function lights(t) {
  // Une lanterne ne vacille presque pas : la flamme est protégée par le verre
  return [{ x: LAMP.x - 2, y: LAMP.y + 8, radius: 15, power: 1 + Math.sin(t * 0.29) * 0.02 }];
}

export function step(v) {
  v.chips = fall(v.chips);
}

/** Le poisson tombe dans le panier : quelques gouttes. */
export function impact(v) {
  burst(v.chips, IMPACT.x, IMPACT.y + 1, 8, { vx: [-1, 1], vy: [-0.8, -2], life: 7 });
}
