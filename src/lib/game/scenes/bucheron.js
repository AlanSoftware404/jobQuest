// ============================================================
// Clairière de Brumevieille : nuit, lune, brume, feu de camp.
// (scène d'origine de la maquette a-plus, redessinée au pixel fin)
// ============================================================
import { backdrop, rng, GLOW, trace, bayer, S } from '../engine.js';
import { W, H, sky, stars, moonDisc, mountains, farFog, lowFog, pine, tufts, pebbles, flames, embers, riseEmbers, fall, burst, bat } from '../decor.js';
import { TREE, RULES, JOB } from '../jobs.js';
import { hero, gesture } from '../heroes.js';

const HORIZON = 62;
const MOON = { x: 128, y: 17 };
const FIRE = { x: 102, y: 78 };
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
    f.px(i, j, path ? 'ground' : 'grass', 0.8 + ((y - HORIZON) / 28) * 1.2 + (r() - 0.5) * 0.3, 3);
  });
  pebbles(f, [[66, 88], [118, 86], [104, 79], [140, 80], [31, 88]]);

  // Feu de camp : cercle de pierres, deux bûches croisées
  for (let a = -6; a <= 6; a += 2) stone(f, FIRE.x + a + 0.5, FIRE.y + 2.5, 1.1, 0.8, 2);
  for (const [x0, y0, x1, y1] of [[-5, 2, 4, 0.5], [-4, 0.5, 5, 2]])
    trace(FIRE.x + x0, FIRE.y + y0, FIRE.x + x1, FIRE.y + y1, (i, j) => { f.px(i, j, 'wood', 1.6, 2); f.px(i, j + 1, 'wood', 0.7, 2); });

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

  tree(f, t, v);

  // La hache tenue est celle de la forge : son métal change à chaque nouvel outil
  const metal = JOB.bucheron.tools[Math.max(0, v.tier - 1)]?.metal ?? 'metal';
  const { head } = hero(f, 'bucheron', v.ms, v.from, 52, 63, 1, metal);
  // Frénésie : la hache s'embrase (flammes qui lèchent le fer)
  if (v.frenzy) for (let k = 0; k < 7; k++) {
    const a = t * 0.9 + k * 0.9, r = 1.2 + ((t + k * 3) % 5) * 0.45;
    f.spark(head.x + Math.cos(a) * r * 0.8, head.y - Math.abs(Math.sin(a)) * r, k % 3 === 0 ? GLOW.fire[4] : k % 3 === 1 ? GLOW.fire[3] : GLOW.fire[2], 0);
  }
  // Hache toute neuve : elle brille un moment (éclats qui tournent autour du fer)
  const since = performance.now() - (v.forgedAt ?? -1e9);
  if (since < 2200) {
    const n = since < 900 ? 6 : 3;
    for (let k = 0; k < n; k++) {
      const a = since / 140 + (k * Math.PI * 2) / n, r = 2.2 + Math.sin(since / 90 + k) * 0.6;
      f.spark(head.x + Math.cos(a) * r, head.y + Math.sin(a) * r, k % 2 ? GLOW.star[2] : '#ffe8b0', 0);
    }
  }
  for (const c of v.chips) { f.dot(c.x, c.y, 'ring', 3.2, 1); f.dot(c.x + 0.5, c.y, 'ring', 2.6, 1); }
  for (const l of v.leaves ?? []) f.dot(l.x, l.y, l.mat, 2.4 + (l.life % 6 < 3 ? 0.6 : 0), 1);
  for (const d of v.dust ?? []) puff(f, d);
  for (const b of v.birds ?? []) bat(f, b.x, b.y, Math.floor(b.life / 3) % 2 === 0, 1);
  return f;
}

export function lights(t) {
  // Respiration lente du feu : pas de hasard image par image, sinon le bord tramé du halo grésille
  const breath = 1 + Math.sin(t * 0.23) * 0.05 + Math.sin(t * 0.61 + 1.3) * 0.03;
  return [{ x: FIRE.x, y: FIRE.y - 4, radius: 16, power: 1.0 * breath }]; // halo resserré : la lumière éclaire, elle n'attire plus l'œil
}

export function step(v) {
  v.embers = riseEmbers(v.embers, FIRE.x, FIRE.y - 8);
  v.chips = fall(v.chips);
  // L'arbre touche le sol : poussière, feuilles (et oiseaux pour un arbre rare)
  const tr = v.tree;
  if (tr?.fellAt && v.landed !== tr.fellAt && performance.now() >= tr.fellAt + RULES.fallMs) {
    v.landed = tr.fellAt;
    land(v, tr);
  }
  v.leaves = (v.leaves ?? []).filter((l) => {
    l.vy = Math.min(l.vy + 0.05, 0.45); l.vx *= 0.95;
    l.x += l.vx + Math.sin(l.life / 4 + l.ph) * 0.18; l.y += l.vy;
    return --l.life > 0 && l.y < GROUND + 1;
  });
  v.dust = (v.dust ?? []).filter((d) => ((d.r += 0.28), (d.x += d.vx), (d.y -= 0.05), --d.life > 0));
  v.birds = (v.birds ?? []).filter((b) => ((b.x += b.vx), (b.y += b.vy), (b.vy *= 0.98), --b.life > 0));
}

export function impact(v) {
  burst(v.chips, IMPACT.x + 1, IMPACT.y, 9, { vx: [-1.6, 0.6], vy: [-1.5, -3.4], life: 14 });
}

// ============================================================
// L'arbre : souche fixe + partie haute qui tremble, penche, puis bascule.
// Tout est calculé dans le repère de l'arbre (lx vers la droite, ly vers le haut depuis l'entaille),
// puis tourné : on peut ainsi le faire tomber sans le redessiner.
// ============================================================
const GROUND = 86;
const CUT = { x: 79, y: 74 }; // l'entaille, là où la hache mord
const HALF = 2.4; // demi-largeur du tronc

const hash = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// Houppiers : cercles (cx, cy, rayon) dans le repère de l'arbre ; tout doit tenir dans le cadrage
const CANOPY = {
  slim: [[0, 17, 6.5], [-4.5, 13, 4.5], [4.5, 14, 4.5], [0, 23, 5], [-3, 20, 4], [3, 21, 4]],
  wide: [[0, 16, 10], [-8.5, 12, 6.5], [8.5, 12, 6.5], [-4, 22, 7], [5, 22, 6.5], [0, 26, 5]],
};
const TRUNK = { slim: 15, wide: 12, cone: 6 };

/** Matière et ombre d'un point de l'arbre (repère de l'arbre), ou null s'il n'y a rien. */
function shape(sp, leafMat, lx, ly) {
  const { shape: kind, bark } = sp.look;
  // Feuillage
  let inside = 0;
  if (kind === 'cone') {
    const top = 34;
    if (ly > 4 && ly < top) {
      const half = (top - ly) * 0.3 + ((ly % 5) < 1.6 ? 1.4 : 0);
      if (Math.abs(lx) < half) inside = 1 - Math.abs(lx) / half;
    }
  } else {
    for (const [cx, cy, r] of CANOPY[kind]) {
      const d = Math.hypot(lx - cx, ly - cy) / r;
      if (d < 1) inside = Math.max(inside, 1 - d);
    }
  }
  if (inside > 0) {
    if (inside < 0.07) return ['out', 0]; // contour : l'arbre se détache du fond
    const clump = hash(Math.floor((lx + 40) / 2.2), Math.floor(ly / 2.2)) - 0.5;
    return [leafMat, 1.7 + lx * 0.06 + (ly - 16) * 0.025 + inside * 1.1 + clump * 1.0];
  }
  // Branches qui partent du tronc vers le houppier
  if (kind !== 'cone') {
    for (const [y0, dir] of [[8, -1], [10.5, 1], [12.5, -1]]) {
      const t = ly - y0;
      if (t > 0 && t < 5 && Math.abs(lx - dir * (HALF * 0.6 + t * 0.9)) < 0.55 - t * 0.05) return [bark, bark === 'birch' ? 1.1 : 1.2];
    }
  }
  // Tronc
  const trunkTop = TRUNK[kind];
  const half = HALF - ly * 0.03;
  if (ly >= -0.01 && ly < trunkTop && Math.abs(lx) <= half) {
    if (Math.abs(lx) > half - 0.45) return ['out', 0];
    if (bark === 'birch') {
      const mark = hash(Math.floor(ly * 1.4), Math.floor(lx + 4)) < 0.16;
      return ['birch', mark ? 0.3 : 1.6 + lx * 0.25];
    }
    return [bark, 1 + lx * 0.22 + (hash(Math.floor(lx * 2), Math.floor(ly / 3)) - 0.5) * 0.5];
  }
  return null;
}

function tree(f, t, v) {
  const tr = v.tree;
  const sp = tr && TREE[tr.id];
  const now = performance.now();
  const barkMat = sp?.look.bark ?? 'bark';

  // Entaille : elle se creuse côté bûcheron à mesure que l'arbre perd ses PV
  const depth = sp && !tr.fellAt ? (1 - tr.hp / tr.max) * HALF * 1.7 : 0;
  const w = 0.7 + depth * 0.45;
  const notched = (x, y) => {
    const rel = Math.abs(y - CUT.y);
    if (rel >= w) return 0;
    const edge = CUT.x - HALF + depth * (1 - rel / w);
    return x < edge ? 1 : x < edge + 0.5 ? 2 : 0; // 1 = creusé, 2 = bois frais au bord
  };

  // Souche (toujours là)
  f.each(CUT.x - HALF - 4, CUT.y, CUT.x + HALF + 4, GROUND + 0.5, (x, y, i, j) => {
    // Base évasée : les racines s'élargissent sur les 4 derniers pixels avant le sol
    const flare = Math.max(0, y - (GROUND - 4)) ** 1.6 * 0.45;
    const half = HALF + 0.1 + (y - CUT.y) * 0.03 + flare;
    const ax = Math.abs(x - CUT.x);
    if (ax > half) return;
    if (ax > half - 0.45 && !(tr?.fellAt && y < CUT.y + 0.6)) return f.px(i, j, 'out', 0, 2);
    const n = notched(x, y);
    if (n === 1) return;
    if (n === 2) return f.px(i, j, 'ring', 2.8, 2);
    if (tr?.fellAt && y < CUT.y + 0.6) return f.px(i, j, 'ring', 2.6 - (Math.floor(Math.hypot(x - CUT.x, 0) * 1.6) % 2) * 0.6, 2);
    const lx = x - CUT.x;
    if (barkMat === 'birch') return f.px(i, j, 'birch', hash(Math.floor(y * 1.4), Math.floor(lx + 4)) < 0.16 ? 0.3 : 1.3 + lx * 0.25, 2);
    f.px(i, j, barkMat, 0.8 + lx * 0.22 + (hash(Math.floor(lx * 2), Math.floor(y / 3)) - 0.5) * 0.5, 2);
  });
  if (!sp) return;

  // Pose de la partie haute
  let a = 0, px = CUT.x, py = CUT.y, grow = 1, fade = null;
  const spawn = now - tr.spawnAt;
  if (spawn < 450) grow = 0.55 + 0.45 * (1 - (1 - spawn / 450) ** 3);
  if (tr.fellAt && now >= tr.fellAt) {
    const e = now - tr.fellAt, u = Math.min(1, e / RULES.fallMs);
    a = (Math.PI / 2) * 0.97 * u * u;
    if (e > RULES.fallMs) a -= Math.sin(Math.min(1, (e - RULES.fallMs) / 160) * Math.PI) * 0.06; // petit rebond
    px = CUT.x + 3 * u; py = CUT.y + (GROUND - HALF - CUT.y) * u * u;
    if (e > RULES.fallMs + 60) fade = (e - RULES.fallMs - 60) / 220; // l'arbre couché se change vite en bûches
    if (fade >= 1) return;
  } else {
    const ratio = tr.hp / tr.max;
    const since = now - tr.hitAt;
    if (since < 320) a += Math.sin(since / 32) * (1 - since / 320) * (0.025 + (1 - ratio) * 0.05);
    if (ratio < 0.34) a += 0.05 * (1 - ratio / 0.34); // il penche : la fin est proche
  }

  const leafMat = tr.rare ? sp.rare.leaf : sp.look.leaf;
  const cos = Math.cos(a), sin = Math.sin(a);
  const R = 46;
  f.each(px - 16, py - R, px + R, Math.min(GROUND + 2, py + 16), (x, y, i, j) => {
    const dx = x - px, dy = py - y;
    const lx = dx * cos - dy * sin, ly = (dx * sin + dy * cos) / grow;
    if (ly < 0) return;
    if (spawn < 300 && bayer(i, j) > spawn / 300) return; // apparition tramée
    if (fade != null && hash(i, j) < fade) return; // l'arbre couché se dissout en bûches
    const s = shape(sp, leafMat, lx, ly);
    if (!s) return;
    if (!a && ly < w + 0.5) {
      const n = notched(x, y);
      if (n === 1) return;
      if (n === 2) return f.px(i, j, 'ring', 2.8, 2);
    }
    f.px(i, j, s[0], s[1], 2);
  });

  // Arbre rare : quelques éclats qui scintillent dans le feuillage
  if (tr.rare && !tr.fellAt) for (let k = 0; k < 7; k++) {
    if ((t + k * 7) % 22 > 6) continue;
    const lx = (hash(k, 3) - 0.5) * 18, ly = 16 + hash(k, 9) * 18;
    f.spark(CUT.x + lx, CUT.y - ly * grow, (t + k) % 22 < 3 ? GLOW.star[2] : GLOW.star[1], 1);
  }
}

/** L'arbre touche le sol : nuage de poussière, feuilles, copeaux ; des oiseaux s'envolent s'il est rare. */
function land(v, tr) {
  const sp = TREE[tr.id], rare = tr.rare;
  const leafMat = rare ? sp.rare.leaf : sp.look.leaf;
  for (let k = 0; k < (rare ? 9 : 5); k++)
    v.dust.push({ x: CUT.x + 6 + k * 4.5 + Math.random() * 2, y: GROUND - 0.5, r: 0.8, vx: (Math.random() - 0.3) * 0.25, life: 16 + Math.floor(Math.random() * 6) });
  for (let k = 0; k < (rare ? 26 : 10); k++)
    v.leaves.push({ x: CUT.x + 14 + Math.random() * 24, y: GROUND - 6 - Math.random() * 10, vx: (Math.random() - 0.5) * 1.4, vy: -0.4 - Math.random() * 1.2, life: 40 + Math.floor(Math.random() * 25), ph: Math.random() * 6, mat: leafMat });
  burst(v.chips, CUT.x + 12, GROUND - 3, rare ? 14 : 7, { vx: [-1, 1.6], vy: [-1.2, -2.6], life: 13 });
  if (rare) for (let k = 0; k < 3; k++) v.birds.push({ x: CUT.x + 20 + k * 5, y: GROUND - 10 - k * 2, vx: -0.9 - k * 0.2, vy: -0.9, life: 50 });
}

/** Bouffée de poussière tramée (de plus en plus clairsemée). */
function puff(f, d) {
  const fade = d.life / 20;
  f.each(d.x - d.r, d.y - d.r, d.x + d.r, d.y + d.r * 0.6, (x, y, i, j) => {
    if (Math.hypot(x - d.x, (y - d.y) * 1.3) > d.r) return;
    if (hash(i + d.life, j) > fade * 0.7) return;
    f.px(i, j, 'ash', 1.6 + fade, 1);
  });
}
