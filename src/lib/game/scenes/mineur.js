// ============================================================
// Mine de Roche-Grise : falaise, galerie étayée, wagonnet sur rails,
// rocher veiné de minerai, brasero sur trépied. Dessinée au pixel fin.
// ============================================================
import { backdrop, rng, GLOW, trace, S } from '../engine.js';
import { W, H, sky, stars, moonDisc, mountains, farFog, lowFog, pine, tufts, fireflies, bat, flames, embers, riseEmbers, fall, burst } from '../decor.js';
import { hero } from '../heroes.js';

const HORIZON = 62;
const MOON = { x: 134, y: 15 };
const FLOOR = 86; // pieds du mineur
const BRAZIER = { x: 110, y: 77 }; // base des flammes
const ROCK = { x: 89, y: 79, rx: 8, ry: 7 };
/** Là où la pioche frappe le rocher : point de départ des gains affichés à l'écran. */
export const IMPACT = { x: ROCK.x - ROCK.rx + 1, y: ROCK.y - 2 };

const cliffTop = (x) => 14 + x * 0.3 + 5 * Math.sin(x / 9) + 2 * Math.sin(x / 3.3);
const cliffEdge = (y) => 92 + 3 * Math.sin(y / 5) + 2 * Math.sin(y / 2.1) + (y > 56 ? (y - 56) * 0.3 : 0);

// La falaise ne bouge pas : ses facettes (cellules de Voronoï) sont calculées une fois, au pixel fin
let FACETS = null;
function facets() {
  if (FACETS) return FACETS;
  const r = rng(404);
  const seeds = Array.from({ length: 46 }, () => ({ x: r() * 104, y: 8 + r() * 80, s: r() }));
  const w = 104 * S, h = FLOOR * S;
  FACETS = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5) / S, y = (j + 0.5) / S;
    let d1 = Infinity, d2 = Infinity, near = null;
    for (const p of seeds) {
      const d = Math.hypot((x - p.x) * 0.8, y - p.y);
      if (d < d1) { d2 = d1; d1 = d; near = p; } else if (d < d2) d2 = d;
    }
    // Arête sombre (un pixel fin) entre deux facettes, sinon facette éclairée par le haut à droite
    FACETS[j * w + i] = d2 - d1 < 0.6 ? 0.05 : 0.55 + near.s * 0.7 + ((x - near.x) * 0.5 - (y - near.y)) * 0.035;
  }
  return FACETS;
}

function cliff(f, r) {
  const fc = facets(), w = 104 * S;
  f.each(0, 0, 104, FLOOR, (x, y, i, j) => {
    const edge = cliffEdge(y);
    if (x < edge && y >= cliffTop(x)) f.px(i, j, 'stone', fc[j * w + i] + (x / edge) * 0.4 + (r() - 0.5) * 0.3, 3);
  });
  // Quelques filons près de la galerie
  for (const [x, y, len] of [[44, 50, 4], [52, 56, 3], [9, 64, 3], [62, 47, 4], [70, 60, 3], [48, 66, 2]])
    trace(x, y, x + len, y + 1, (i, j, k) => { f.px(i, j, 'ore', 2.4 - k * 0.6, 3); f.px(i, j + 1, 'ore', 1.4, 3); });
  // Sapins accrochés au sommet
  for (const [x, h] of [[14, 11], [34, 9], [60, 13], [78, 9]]) pine(f, x, Math.floor(cliffTop(x)) + 2, h, 'pineFar', 4, rng(x), 0.7);
}

function gallery(f) {
  // Bouche de la galerie : noire au fond (la lueur de lampe est animée, voir build)
  f.each(15, 60, 37, FLOOR, (x, y, i, j) => {
    if (!(y < 64 && Math.abs(x - 26) > 8 + (y - 60) * 2)) f.px(i, j, 'out', 0, 4);
  });
  // Étais : deux montants veinés et un chapeau
  for (const x0 of [13, 36]) f.each(x0, 59, x0 + 3, FLOOR, (x, y, i, j) => f.px(i, j, 'wood', 1.8 - (x - x0) * 0.45 - (j % 7 === 0 ? 0.4 : 0), 2));
  f.each(11, 57, 41, 60, (x, y, i, j) => f.px(i, j, 'wood', y < 57.5 ? 2.3 : y < 59 ? 1.3 - (i % 9 === 0 ? 0.4 : 0) : 0.6, 2));
  // Rails qui sortent de la mine : traverses, puis rail d'un pixel fin brillant
  for (let x = 18; x < 62; x += 2.5) f.each(x, FLOOR - 0.5, x + 1.5, FLOOR + 0.5, (px, py, i, j) => f.px(i, j, 'wood', 1, 2));
  f.each(18, FLOOR - 1, 62, FLOOR - 0.5, (x, y, i, j) => f.px(i, j, 'metal', 2.4, 2));
  f.each(18, FLOOR - 0.5, 62, FLOOR, (x, y, i, j) => f.px(i, j, 'metal', 1.1, 2));
}

function cart(f, x0, y0, ore) {
  // Tas de minerai qui dépasse du wagonnet, plus haut avec le stock
  for (let n = 0; n < ore; n++) {
    const row = Math.floor(n / 4), cx = x0 + 3.5 + row + (n % 4) * 3, cy = y0 - 1 - row * 1.5;
    f.each(cx - 1.2, cy - 1.2, cx + 1.4, cy + 1, (x, y, i, j) => {
      if (Math.hypot(x - cx, (y - cy) * 1.3) > 1.3) return;
      const gold = (i + j * 3) % 7 === 0;
      f.px(i, j, gold ? 'ore' : 'stone', gold ? 2.8 : 1.4 + (cx - x) * 0.3 + (cy - y) * 0.6, 2);
    });
  }
  // Caisse : planches, bandes de fer, contour d'un pixel fin
  f.each(x0, y0, x0 + 18, y0 + 8, (x, y, i, j) => {
    const row = y - y0, inset = row > 6 ? (row - 6) * 1.5 : 0;
    if (x < x0 + inset || x > x0 + 18 - inset) return;
    const edge = x < x0 + inset + 0.5 || x > x0 + 17.5 - inset || row > 7.5 || row < 0.5;
    const band = Math.abs(x - x0 - 4.25) < 0.75 || Math.abs(x - x0 - 13.25) < 0.75;
    f.px(i, j, edge ? (row < 0.5 ? 'wood' : 'out') : band ? 'metal' : 'wood',
      edge ? (row < 0.5 ? 2.3 : 0) : band ? 1 + (x % 1 < 0.5 ? 0.4 : 0) : 1.2 + ((x - x0) / 18) * 0.8 - (j % 5 === 0 ? 0.5 : 0), 2);
  });
  // Roues : jante, rayons, moyeu
  for (const wx of [4.5, 13.5]) f.each(x0 + wx - 1.6, y0 + 8, x0 + wx + 1.6, y0 + 11.2, (x, y, i, j) => {
    const d = Math.hypot(x - x0 - wx, y - y0 - 9.6);
    if (d > 1.6) return;
    f.px(i, j, d < 0.5 ? 'out' : 'metal', d < 0.5 ? 0 : d > 1.1 ? 1.5 : 0.8, 2);
  });
}

function boulder(f, r) {
  const { x: cx, y: cy, rx, ry } = ROCK;
  f.each(cx - rx - 2, cy - ry - 2, cx + rx + 3, FLOOR + 1, (x, y, i, j) => {
    const dx = x - cx - 0.5, dy = y - cy - 0.5;
    // Rayon bosselé : un vrai rocher, pas une boule
    const a = Math.atan2(dy, dx), bump = 1 + 0.14 * Math.sin(3 * a + 1) + 0.09 * Math.sin(5 * a + 2);
    const d = ((dx / rx) ** 2 + (dy / ry) ** 2) / (bump * bump);
    if (d > 1) return;
    const facet = Math.sin(dx * 0.7 + dy * 0.4) > 0.6 ? -0.3 : 0;
    // Contour sombre côté ombre (gauche, bas) ; côté lune, le contre-jour suffit
    const shadow = d > 0.9 && (dx < -1 || dy > 1);
    f.px(i, j, shadow ? 'out' : 'stone', shadow ? 0 : 2 + ((dx + rx) / (2 * rx)) * 0.6 - (dy / ry) * 0.7 + facet + (r() - 0.5) * 0.4, 2);
  });
  for (const [x, y] of VEINS) for (const [dx, dy] of [[0, 0], [0.5, 0], [0, 0.5]]) f.dot(cx + x + dx, cy + y + dy, 'ore', 2.6 - dx - dy, 2);
}

// Veines de minerai du rocher, qui accrochent la lumière tour à tour
const VEINS = [[-5, -3], [-4, -2], [-3, -2], [-6, 1], [-2, 3], [-1, 3], [2, -5], [3, -4], [4, 0], [1, 1], [-3, 5]];
function veinGlints(f, t) {
  VEINS.forEach(([x, y], n) => {
    if ((t + n * 13) % 50 >= 2) return;
    for (const [dx, dy] of [[0, 0], [0.5, 0], [0, 0.5]]) f.spark(ROCK.x + x + dx, ROCK.y + y + dy, '#f2c46a', 2);
  });
}

/** Trépied du brasero : trois pieds fins, panier de fer (les flammes sont animées, voir build). */
function brazierStand(f) {
  const { x, y } = BRAZIER;
  for (const [dx, s] of [[-6, 1.1], [0, 0.9], [6, 0.7]]) trace(x + 0.5, y + 1, x + 0.5 + dx, y + 10.5, (i, j) => f.px(i, j, 'metal', s, 2));
  f.each(x - 4, y, x + 5, y + 1.5, (px, py, i, j) => {
    if (py > y + 1 && (px < x - 3 || px > x + 4)) return;
    f.px(i, j, 'metal', py < y + 0.5 ? 1.8 : 0.8, 2);
  });
  f.each(x - 5, y - 1, x - 4, y, (px, py, i, j) => f.px(i, j, 'metal', 1.6, 2));
  f.each(x + 5, y - 1, x + 6, y, (px, py, i, j) => f.px(i, j, 'metal', 1, 2));
}

// Décor fixe : dessiné une fois, recopié à chaque image
const background = backdrop(W, H, (f) => {
  const r = rng(71);
  sky(f, HORIZON, MOON);
  moonDisc(f, MOON);
  mountains(f, HORIZON, { base: 24, phase: 0.5 });
  for (let n = 0; n < 18; n++) pine(f, 92 + Math.floor(r() * 68), HORIZON + 1, 10 + Math.floor(r() * 8), 'pineFar', 5, rng(300 + n), 0.6);

  // Sol : gravier devant la mine, herbe rase plus loin
  f.each(0, HORIZON + 1, W, H, (x, y, i, j) => {
    const yard = x < 104 - (y - HORIZON) * 0.3;
    f.px(i, j, yard ? 'ground' : 'grass', 0.8 + ((y - HORIZON) / 28) * 1.1 + (r() - 0.5) * 0.7, 3);
  });
  for (let n = 0; n < 90; n++) { const x = r() * 110, y = FLOOR - 4 + r() * 8; f.dot(x, y, 'stone', 1.6 + r(), 3); f.dot(x + 0.5, y, 'stone', 1.2, 3); }
  tufts(f, 0, r, 60, HORIZON + 6, H, 'grass');

  cliff(f, r);
  gallery(f);
  boulder(f, r);
  brazierStand(f);
  f.each(52, 85, 70, 88, (x, y, i, j) => { if (((x - 61) / 9) ** 2 + ((y - 86.5) / 1.6) ** 2 < 1) f.px(i, j, 'ground', 0.1, 3); });

  // Premier plan : rochers noirs et un sapin
  f.each(0, 80, 16, H, (x, y, i, j) => { if (x < 16 - (y < 84 ? (84 - y) * 2 : 0)) f.px(i, j, 'stone', 0.1 + (x / 16) * 0.5, 0); });
  pine(f, 156, H + 6, 66, 'pine', 0, rng(11), 0.1);
});

export function build(t, v) {
  const f = background();
  const r = rng(72);

  stars(f, t, r, MOON, 70, 40);
  farFog(f, t, HORIZON);
  lowFog(f, t, HORIZON);

  // Lueur d'une lampe, très loin au fond de la galerie
  const far = Math.sin(t * 0.5) > -0.8;
  f.spark(27, 72, far ? GLOW.fire[2] : GLOW.fire[1], 4); f.spark(27.5, 72, GLOW.fire[1], 4); f.spark(27, 72.5, GLOW.fire[0], 4);

  // Chauves-souris qui sortent de la galerie
  const run = t % 220;
  if (run < 100) for (let k = 0; k < 2; k++)
    bat(f, 26 + run * 1.7 + k * 6, 68 - run * 0.75 + Math.sin((run + k * 4) / 3) * 2 + k * 3, (t + k) % 4 < 2, 2);

  cart(f, 40, 73, Math.min(12, Math.ceil(v.stock / 5)));
  // Lingots empilés (après le creuset)
  const ingots = Math.min(6, Math.ceil(v.by / 3));
  for (let n = 0; n < ingots; n++) {
    const row = n < 3 ? 0 : n < 5 ? 1 : 2, col = n < 3 ? n : n < 5 ? n - 3 : 0;
    const x0 = 125 + col * 5 + row * 2, y0 = 87 - row * 2;
    f.each(x0, y0, x0 + 4, y0 + 2, (x, y, i, j) => {
      if (y < y0 + 0.5 && (x < x0 + 0.5 || x > x0 + 3.5)) return; // arêtes biseautées
      f.px(i, j, 'ore', y < y0 + 0.5 ? 2.8 : y < y0 + 1.5 ? 2.1 : 1.2, 2);
    });
  }

  veinGlints(f, t);
  flames(f, t, BRAZIER.x, BRAZIER.y - 1, 9);
  embers(f, v.embers);

  hero(f, 'mineur', v.ms, v.from, 58, FLOOR - 23);
  for (const c of v.chips) {
    if (c.spark) f.spark(c.x, c.y, c.life > 5 ? GLOW.fire[4] : GLOW.fire[2], 1);
    else { f.dot(c.x, c.y, 'stone', 2.4, 1); f.dot(c.x + 0.5, c.y, 'stone', 1.8, 1); }
  }
  fireflies(f, t, { x0: 100, span: 56, y0: 60, amp: 6, n: 4 });
  return f;
}

export function lights(t) {
  // Respiration lente du brasero : pas de hasard image par image, sinon le bord tramé du halo grésille
  const breath = 1 + Math.sin(t * 0.27) * 0.05 + Math.sin(t * 0.71 + 0.4) * 0.03;
  return [{ x: BRAZIER.x, y: BRAZIER.y - 3, radius: 18, power: 1.06 * breath }];
}

export function step(v) {
  v.embers = riseEmbers(v.embers, BRAZIER.x, BRAZIER.y - 6, 5, 0.5);
  v.chips = fall(v.chips);
}

export function impact(v) {
  burst(v.chips, IMPACT.x, IMPACT.y, 8, { vx: [-1.8, 0.4], vy: [-1.2, -3], life: 13 });
  burst(v.chips, IMPACT.x, IMPACT.y, 10, { vx: [-2.2, 1], vy: [-0.8, -2.6], life: 8, spark: true });
}
