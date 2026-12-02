// ============================================================
// Champs de Hautevent : blés sous la lune, moulin sur la colline,
// chaumière éclairée, lanterne pendue à un piquet. Dessinée au pixel fin.
// ============================================================
import { backdrop, rng, GLOW, sprite, trace, S } from '../engine.js';
import { W, H, sky, stars, moonDisc, farFog, lowFog, fireflies, bats, lantern, fall, burst } from '../decor.js';
import { hero } from '../heroes.js';

const HORIZON = 58;
const MOON = { x: 124, y: 15 };
const LAMP = { x: 89, y: 61 }; // crochet de la lanterne
const EDGE = 78; // lisière des blés encore debout
/** Là où la faux tranche les épis : point de départ des gains affichés à l'écran. */
export const IMPACT = { x: EDGE, y: 80 };

const SHEAF = ['y.y.y', '.yyy.', 'yYyYy', '.yYy.', '.bbb.', '.yYy.', '.yYyy', 'yYyYy', 'Y.Y.Y'];
const SACK = ['..b..', '.oyo.', 'oyyYo', 'oyyYo', 'oyYYo', '.ooo.'];
const MAT = { o: ['out', 0], y: ['straw', 2], Y: ['straw', 1.1], b: ['leather', 0.8] };
const SACK_MAT = { o: ['out', 0], y: ['hood', 2], Y: ['hood', 1.1], b: ['leather', 0.8] };

/** Tour du moulin (fixe) : torchis plus étroit en haut, toit conique de chaume, fenêtre éclairée. */
function windmillTower(f, cx, base) {
  f.each(cx - 5, base - 14, cx + 6, base, (x, y, i, j) => {
    const dx = x - cx - 0.5, half = 2 + ((y - base + 14) / 14) * 2.5;
    if (Math.abs(dx) <= half) f.px(i, j, 'daub', 1 + ((dx + half) / (2 * half)) * 1.2, 5);
  });
  f.each(cx - 6, base - 19.5, cx + 7, base - 14, (x, y, i, j) => {
    const dx = x - cx - 0.5, half = 0.5 + (y - base + 19.5) * 1.05;
    if (Math.abs(dx) <= half) f.px(i, j, 'straw', 0.6 + (dx > 0 ? 0.6 : 0) - ((i + j) % 3 === 0 ? 0.3 : 0), 5);
  });
  f.each(cx, base - 2.5, cx + 1, base, (x, y, i, j) => f.px(i, j, 'out', 0, 5));
  f.spark(cx + 1.5, base - 9, GLOW.window[1], 5); f.spark(cx + 1.5, base - 8.5, GLOW.window[0], 5);
}

/**
 * Ailes du moulin : longeron + toile à lattes. Elles tournent par crans de 7,5° :
 * assez fin pour paraître fluide, assez franc pour ne pas « grouiller ».
 */
function windmillSails(f, t, cx, base) {
  const hx = cx + 0.5, hy = base - 14.5;
  for (let k = 0; k < 4; k++) {
    const a = Math.floor(t / 3) * (Math.PI / 24) + (k * Math.PI) / 2, ca = Math.cos(a), sa = Math.sin(a);
    for (let d = 3.5; d <= 13; d += 0.3) for (let w = 0.3; w <= 3; w += 0.3) {
      const lath = Math.abs(d - Math.round(d / 2.4) * 2.4) < 0.25 || w > 2.7;
      f.dot(hx + ca * d - sa * w, hy + sa * d + ca * w, 'sail', lath ? 1 : 2.2, 5);
    }
    trace(hx, hy, hx + ca * 13.5, hy + sa * 13.5, (i, j) => f.px(i, j, 'wood', 0.8, 5));
  }
  f.dot(hx, hy, 'out', 0, 5);
}

function tree(f, cx, base, rx, ry, depth, r, shade = 0.6) {
  f.each(cx, base - 3, cx + 1, base + 1, (x, y, i, j) => f.px(i, j, 'bark', 0.8, depth));
  const cy = base - 3 - ry;
  f.each(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y, i, j) => {
    const dx = (x - cx - 0.5) / rx, dy = (y - cy - 0.5) / ry;
    if (dx * dx + dy * dy > 1 - r() * 0.3) return;
    f.px(i, j, 'pineFar', shade + ((dx + 1) / 2) * 1.1 - dy * 0.3, depth);
  });
}

function farm(f, x0, base) {
  const w = 22;
  // Murs à colombages : poutres d'un pixel fin
  f.each(x0, base - 10, x0 + w, base, (x, y, i, j) => {
    const beam = (x - x0) % 7 < 0.5 || y < base - 9.5 || Math.abs((x - x0) % 7 - (y - base + 10) * 0.7) < 0.3;
    f.px(i, j, beam ? 'wood' : 'daub', beam ? 0.6 : 1.1 + ((x - x0) / w) * 0.8, 4);
  });
  // Toit de chaume, rangs de paille
  f.each(x0 - 3, base - 23, x0 + w + 3, base - 10, (x, y, i, j) => {
    const row = base - 10 - y, inset = row * 0.7;
    if (x < x0 - 3 + inset || x > x0 + w + 3 - inset) return;
    f.px(i, j, 'straw', 0.5 + (j % 3 === 0 ? 0.4 : 0) + ((x - x0) / w) * 0.6 - (i % 5 === 0 ? 0.2 : 0), 4);
  });
  f.each(x0 + 15, base - 26, x0 + 17, base - 17, (x, y, i, j) => f.px(i, j, 'stone', (x > x0 + 16 ? 1.9 : 1.2) - (j % 3 === 0 ? 0.4 : 0), 4));
  f.each(x0 + 10, base - 7, x0 + 13, base, (x, y, i, j) => f.px(i, j, 'wood', 0.5 + (i % 2 ? 0.2 : 0), 4));
}

/** Ce qui bouge à la ferme : la fumée de la cheminée, le feu derrière la fenêtre. */
function farmLife(f, t, x0, base) {
  for (let k = 0; k < 12; k++) {
    const age = (t * 0.5 + k * 5.3) % 64;
    const x = x0 + 15.5 + age * 0.35 + Math.sin(age / 6 + k), y = base - 27 - age * 0.4;
    f.dot(x, y, 'fog', 2.6 - age / 28, 4); f.dot(x + 0.5, y, 'fog', 2.3 - age / 28, 4);
  }
  const lit = Math.sin(t * 0.7) > -0.7 ? 2 : 1;
  f.each(x0 + 3, base - 7, x0 + 7, base - 3, (x, y, i, j) => {
    const bar = Math.abs(x - x0 - 5) < 0.3 || Math.abs(y - base + 5) < 0.3;
    if (bar) f.px(i, j, 'out', 0, 4); else f.pxGlow(i, j, GLOW.window[lit], 4);
  });
}

function scarecrow(f, t, x, base) {
  f.each(x, base - 22, x + 1, base + 1, (px, py, i, j) => f.px(i, j, 'wood', px > x + 0.5 ? 0.7 : 1.2, 3));
  f.each(x - 7, base - 16, x + 8, base - 15.5, (px, py, i, j) => f.px(i, j, 'wood', 1.4, 3));
  // Haillons : tunique déchirée, manches qui pendent
  f.each(x - 3, base - 15.5, x + 4, base - 7, (px, py, i, j) => {
    if (py > base - 9 && (i + Math.floor(py)) % 3 === 0) return;
    f.px(i, j, 'wool', 0.8 + (px - x + 3) / 6, 3);
  });
  for (const [sx, len] of [[-6, 3], [-5, 4.5], [5, 4], [6, 2.5]]) f.each(x + sx, base - 15.5, x + sx + 1, base - 15.5 + len, (px, py, i, j) => f.px(i, j, 'wool', 1.2, 3));
  // Tête en sac, yeux cousus, chapeau
  f.each(x - 2, base - 21, x + 3, base - 16, (px, py, i, j) => f.px(i, j, 'straw', 1.3 + (px - x + 2) / 4, 3));
  f.dot(x - 0.5, base - 19, 'out', 0, 3); f.dot(x + 1.5, base - 19, 'out', 0, 3);
  f.each(x - 4, base - 22, x + 5, base - 21, (px, py, i, j) => f.px(i, j, 'straw', 0.9, 3));
  f.each(x - 2, base - 24, x + 3, base - 22, (px, py, i, j) => f.px(i, j, 'straw', 1.1, 3));
  // Chouette perchée au bout du bras, yeux qui clignent
  f.each(x + 5, base - 20, x + 8, base - 16, (px, py, i, j) => f.px(i, j, 'hair', 1.2 + (px - x - 5) * 0.5, 3));
  if (t % 90 >= 3) { f.spark(x + 5.5, base - 19, GLOW.eye, 3); f.spark(x + 7, base - 19, GLOW.eye, 3); }
}

/** Une rangée de blés debout, tige d'un pixel fin ; les rangées proches sont plus hautes. */
function wheatRow(f, t, y, r) {
  const near = (y - HORIZON) / (H - HORIZON);
  const hh = Math.round((3 + near * 10) * S);
  const start = EDGE + Math.round(Math.sin(y * 1.7) * 2);
  const j0 = Math.floor(y * S);
  for (let x = start; x < W + 2; x += 1.5) {
    const jitter = r() * 1.2;
    const gust = Math.max(0, Math.sin((x - t * 1.6) / 15 + y / 9));
    const sway = (Math.sin(t / 16 + x / 11 + y / 6) * 0.6 + gust * 1.6) * S; // seule la rafale couche vraiment les épis
    const i0 = Math.floor((x + jitter) * S);
    for (let k = 0; k <= hh; k++) {
      const i = i0 + Math.round((k / hh) ** 2 * sway); // la tige plie surtout vers le haut
      if (k < hh - 4) f.px(i, j0 - k, 'wheat', 0.5 + k / hh + gust * 0.3, 3);
      else {
        // Épi : plus clair, 2 pixels fins de large sur les rangs proches
        f.px(i, j0 - k, 'wheat', 2.4 + gust * 0.8, 3);
        if (near > 0.2) f.px(i + 1, j0 - k, 'wheat', 1.7 + gust * 0.6, 3);
      }
    }
  }
}

function oak(f, r) {
  f.each(0, 18, 12, H, (x, y, i, j) => { if (x < 5 + Math.max(0, (y - 74) / 3)) f.px(i, j, 'bark', 0.2 + x * 0.06, 0); });
  f.each(0, 0, 34, 26, (x, y, i, j) => {
    if (((x - 8) / 26) ** 2 + ((y - 4) / 19) ** 2 < 1 - r() * 0.35) f.px(i, j, 'pine', 0.1 + r() * 0.35, 0);
  });
  trace(4, 24, 22, 28.5, (i, j) => { f.px(i, j, 'bark', 0.4, 0); f.px(i, j + 1, 'bark', 0.3, 0); });
}

// Décor fixe : dessiné une fois, recopié à chaque image
const background = backdrop(W, H, (f) => {
  const r = rng(31);
  sky(f, HORIZON, MOON);
  moonDisc(f, MOON);

  // Collines lointaines, douces
  f.each(0, HORIZON - 18, W, HORIZON, (x, y, i, j) => {
    const hgt = 10 + 4 * Math.sin(x / 23 + 1) + 2 * Math.sin(x / 9) + Math.sin(x / 3.7);
    if (y >= HORIZON - hgt) f.px(i, j, 'hill', 1.6 - ((y - HORIZON + hgt) / hgt) * 1.2, 7);
  });

  // Colline du moulin (devant la brume lointaine) + arbres ronds sur l'horizon
  f.each(16, HORIZON - 23, 86, HORIZON + 2, (x, y, i, j) => {
    const hgt = 22 * (1 - ((x - 50) / 34) ** 2) + Math.sin(x / 3) * 0.7;
    if (y >= HORIZON - hgt) f.px(i, j, 'hill', 0.9 + (r() - 0.5) * 0.4, 5);
  });
  windmillTower(f, 50, HORIZON - 21);
  tree(f, 88, HORIZON + 1, 5, 4, 5, r);
  tree(f, 98, HORIZON + 1, 3, 3, 5, r, 0.5);
  tree(f, 153, HORIZON + 1, 7, 5, 5, r);
  farm(f, 114, HORIZON + 8);

  // Champs lointains : sillons en perspective (derrière la ferme et les arbres)
  f.each(0, HORIZON, W, HORIZON + 7, (x, y, i, j) => {
    if (f.depthAt(i, j) > 4) f.px(i, j, 'wheat', (j % 3 ? 0.6 : 1.2) + (y - HORIZON) * 0.1, 5);
  });

  // Terre du champ, puis chaume là où le paysan est déjà passé
  f.each(0, HORIZON + 7, W, H, (x, y, i, j) => f.px(i, j, 'ground', 0.7 + ((y - HORIZON) / 32) * 1.1 + (r() - 0.5) * 0.6, 3));
  for (let k = 0; k < 360; k++) {
    const x = r() * EDGE, y = HORIZON + 8 + r() * (H - HORIZON - 8);
    f.dot(x, y, 'straw', 1.3 + (y - HORIZON) / 26, 3);
    if (r() < 0.6) f.dot(x, y - 0.5, 'straw', 1.9, 3);
  }

  // Piquet de la lanterne, ombre du paysan, vieux chêne au premier plan
  f.each(LAMP.x - 3, LAMP.y - 2, LAMP.x - 1.5, 87, (x, y, i, j) => f.px(i, j, x < LAMP.x - 2.5 ? 'post' : 'wood', x < LAMP.x - 2.5 ? 1.3 : x < LAMP.x - 2 ? 1.2 : 0.6, 2));
  f.each(LAMP.x - 3, LAMP.y - 2, LAMP.x + 1, LAMP.y - 1, (x, y, i, j) => f.px(i, j, 'wood', y < LAMP.y - 1.5 ? 1.9 : 1, 2));
  f.each(46, 84, 64, 87, (x, y, i, j) => { if (((x - 55) / 9) ** 2 + ((y - 85.5) / 1.6) ** 2 < 1) f.px(i, j, 'ground', 0.1, 3); });
  oak(f, rng(5));
});

export function build(t, v) {
  const f = background();
  const r = rng(32);

  stars(f, t, r, MOON, 100, 40);
  bats(f, t, { y: 20, period: 320 });
  farFog(f, t, HORIZON);
  windmillSails(f, t, 50, HORIZON - 21);
  farmLife(f, t, 114, HORIZON + 8);
  lowFog(f, t, HORIZON + 4);

  // Blés debout, du fond vers l'avant, l'épouvantail planté au milieu
  for (let y = HORIZON + 8; y <= 76; y += 2) wheatRow(f, t, y, r);
  scarecrow(f, t, 146, 76);
  for (let y = 78; y <= H + 1; y += 2) wheatRow(f, t, y, r);

  // Gerbes liées : 1 gerbe pour 5 en stock, 10 au plus (rang du fond d'abord)
  const shown = Math.min(10, Math.ceil(v.stock / 5));
  for (const i of [5, 6, 7, 8, 9, 0, 1, 2, 3, 4]) {
    if (i >= shown) continue;
    const back = i >= 5;
    sprite(f, SHEAF, 12 + (i % 5) * 7 + (back ? 3 : 0), back ? 70 : 76, MAT, 2);
  }
  // Sacs de farine (après la meule à bras)
  const sacks = Math.min(3, Math.ceil(v.by / 3));
  for (let i = 0; i < sacks; i++) sprite(f, SACK, 16 + i * 6, 84, SACK_MAT, 2);

  lantern(f, t, LAMP.x, LAMP.y - 1);
  hero(f, 'paysan', v.ms, v.from, 52, 62);
  for (const c of v.chips) { f.spark(c.x, c.y, c.life > 7 ? '#e6c47a' : '#b08a4a', 1); f.spark(c.x + 0.5, c.y - 0.5, '#b08a4a', 1); } // brins de paille
  fireflies(f, t, { x0: 70, span: 84, y0: 60, amp: 6, n: 5 });
  return f;
}

export function lights(t) {
  // Une lanterne ne vacille presque pas : la flamme est protégée par le verre
  return [{ x: LAMP.x - 2, y: LAMP.y + 9, radius: 12, power: 1 + Math.sin(t * 0.29) * 0.02 }];
}

export function step(v) {
  v.chips = fall(v.chips);
}

export function impact(v) {
  burst(v.chips, IMPACT.x, IMPACT.y, 12, { vx: [-0.6, 1.8], vy: [-1.2, -3.2], life: 14 });
}
