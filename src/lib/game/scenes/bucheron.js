// ============================================================
// Clairière de Brumevieille : nuit, lune, brume, feu de camp.
// (scène d'origine de la maquette a-plus, redessinée au pixel fin)
// ============================================================
import { backdrop, rng, GLOW, trace } from '../engine.js';
import { W, H, sky, stars, moonDisc, mountains, farFog, lowFog, pine, tufts, pebbles, flames, embers, riseEmbers, fall, burst } from '../decor.js';
import { hero, gesture } from '../heroes.js';

const HORIZON = 62;
const MOON = { x: 128, y: 17 };
const FIRE = { x: 90, y: 81 };
const G = gesture('bucheron');
/** Là où la hache mord : point de départ des gains affichés à l'écran. */
export const IMPACT = { x: 75, y: 74 };
/**
 * Cadrage : on ne montre que la partie utile du monde (96×54 sur 160×90).
 * Le personnage paraît 1,7 fois plus grand, la lune sort du champ et le feu, juste à côté,
 * devient la lumière principale : l'œil va droit au geste et à ce qu'il rapporte.
 */
export const CAMERA = { x: 30, y: 36, w: 96, h: 54 };

/** Rondin vu de bout : écorce, cernes, cœur plus sombre. */
function logEnd(f, cx, cy, R, depth) {
  f.each(cx - R, cy - R, cx + R, cy + R, (x, y, i, j) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > R) return;
    if (d > R - 0.6) f.px(i, j, 'wood', 1 + ((x - cx) / R) * 0.4 - ((y - cy) / R) * 0.4, depth);
    else f.px(i, j, 'ring', d < 0.5 ? 0.7 : 2.4 - (Math.floor(d * 2.2) % 2) * 0.6 - ((y - cy) / R) * 0.3, depth);
  });
}

function stone(f, cx, cy, rx, ry, depth) {
  f.each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) f.px(i, j, 'stone', 1.3 + ((cy - y) / ry) * 0.6 + ((x - cx) / rx) * 0.3, depth);
  });
}

// Décor fixe : dessiné une fois, recopié à chaque image
const background = backdrop(W, H, (f) => {
  const r = rng(12);
  sky(f, HORIZON, MOON);
  moonDisc(f, MOON);
  mountains(f, HORIZON);

  // Forêts : lointaine puis moyenne, avec une clairière au milieu
  for (let n = 0; n < 26; n++) pine(f, Math.floor(r() * W), HORIZON + 1, 14 + Math.floor(r() * 8), 'pineFar', 5, rng(n), 0.6);
  for (let n = 0; n < 12; n++) {
    const x = Math.floor(r() * W);
    if (x > 60 && x < 115) continue;
    pine(f, x, HORIZON + 4, 24 + Math.floor(r() * 12), 'pine', 4, rng(100 + n), 0.8);
  }

  // Sol : herbe, chemin qui mène au feu
  f.each(0, HORIZON + 2, W, H, (x, y, i, j) => {
    const path = Math.abs(x - (72 + (y - 70) * 1.6)) < 9 + (y - HORIZON) * 0.6;
    f.px(i, j, path ? 'ground' : 'grass', 0.8 + ((y - HORIZON) / 28) * 1.2 + (r() - 0.5) * 0.6, 3);
  });
  pebbles(f, [[66, 88], [118, 86], [104, 79], [140, 80], [31, 88]]);

  // Feu de camp : cercle de pierres, deux bûches croisées
  for (let a = -6; a <= 6; a += 2) stone(f, FIRE.x + a + 0.5, FIRE.y + 2.5, 1.1, 0.8, 2);
  for (const [x0, y0, x1, y1] of [[-5, 2, 4, 0.5], [-4, 0.5, 5, 2]])
    trace(FIRE.x + x0, FIRE.y + y0, FIRE.x + x1, FIRE.y + y1, (i, j) => { f.px(i, j, 'wood', 1.6, 2); f.px(i, j + 1, 'wood', 0.7, 2); });

  // Souche : écorce striée, cernes sur le dessus
  f.each(70, 76, 80, 85, (x, y, i, j) => {
    if (x < 70.5 || x > 79.5) f.px(i, j, 'out', 0, 2);
    else if (y < 77) f.px(i, j, 'ring', 2.4 - (Math.floor(Math.hypot((x - 75) / 2.4, (y - 76.5) * 2) * 2) % 2) * 0.6, 2);
    else f.px(i, j, 'wood', 0.9 + (x - 70) / 9 - (i % 3 === 0 ? 0.4 : 0), 2);
  });
  // Ombre portée du bûcheron (opposée au feu)
  f.each(36, 85, 54, 88, (x, y, i, j) => { if (((x - 45) / 9) ** 2 + ((y - 86.5) / 1.6) ** 2 < 1) f.px(i, j, 'ground', 0.1, 3); });

  // Premier plan : grands sapins noirs qui encadrent la scène
  pine(f, 4, H + 4, 70, 'pine', 0, rng(7), 0.1);
  pine(f, 158, H + 6, 62, 'pine', 0, rng(9), 0.1);
});

export function build(t, v) {
  const f = background();
  const r = rng(13);

  stars(f, t, r, MOON);
  farFog(f, t, HORIZON);
  lowFog(f, t, HORIZON);

  // Yeux dans la forêt : rares, pour qu'ils restent une surprise et pas un mouvement de plus
  if (t % 900 > 860 && t % 900 < 896) for (const x of [116, 119]) { f.spark(x, 60, GLOW.eye, 4); f.spark(x + 0.5, 60, GLOW.eye, 4); }
  tufts(f, t, r, 150, HORIZON + 4, HORIZON + 28);

  // Tas de bûches, juste derrière le bûcheron : 1 bûche visible pour 5 en stock, 10 au plus
  const shown = Math.min(10, Math.ceil(v.stock / 5));
  let k = 0;
  for (let row = 0; k < shown && row < 4; row++)
    for (let c = 0; c < 4 - row && k < shown; c++, k++) logEnd(f, 34 + c * 5 + row * 2.5, 85 - row * 4.4, 2.4, 2);

  // Planches sciées, empilées près du feu (après la scie de long)
  const planks = Math.min(3, Math.ceil(v.by / 4));
  for (let p = 0; p < planks; p++) {
    const x0 = 104 + (p % 2) * 0.5, y0 = 87 - p * 2;
    f.each(x0, y0, x0 + 14, y0 + 2, (x, y, i, j) => {
      const top = y < y0 + 0.5, under = y > y0 + 1.5;
      f.px(i, j, top ? 'ring' : 'wood', top ? 2.4 : under ? 0.5 : 1.6 - (Math.floor((x - x0) * 1.4) % 7 === 0 ? 0.5 : 0), 2);
    });
  }

  flames(f, t, FIRE.x, FIRE.y, 13);
  embers(f, v.embers);

  // Bûche posée sur la souche ; à l'impact, elle se fend en deux
  const split = v.ms >= G.impact && v.ms < G.impact + 260;
  for (const [x0, x1, dx] of split ? [[71, 74.5, -1], [75.5, 79, 1]] : [[71, 79, 0]])
    f.each(x0 + dx, 73.5, x1 + dx, 76, (x, y, i, j) => {
      const outline = y < 74 || x < x0 + dx + 0.5 || x > x1 + dx - 0.5;
      f.px(i, j, outline ? 'out' : 'wood', outline ? 0 : 2.2 - (y - 74) * 0.6, 2);
    });

  hero(f, 'bucheron', v.ms, v.from, 52, 63);
  for (const c of v.chips) { f.dot(c.x, c.y, 'ring', 3.2, 1); f.dot(c.x + 0.5, c.y, 'ring', 2.6, 1); }
  return f;
}

export function lights(t) {
  // Respiration lente du feu : pas de hasard image par image, sinon le bord tramé du halo grésille
  const breath = 1 + Math.sin(t * 0.23) * 0.05 + Math.sin(t * 0.61 + 1.3) * 0.03;
  return [{ x: FIRE.x, y: FIRE.y - 4, radius: 23, power: 1.15 * breath }];
}

export function step(v) {
  v.embers = riseEmbers(v.embers, FIRE.x, FIRE.y - 8);
  v.chips = fall(v.chips);
}

export function impact(v) {
  burst(v.chips, IMPACT.x, IMPACT.y, 16, { vx: [-1.2, 1.9], vy: [-1.8, -4], life: 16 });
}
