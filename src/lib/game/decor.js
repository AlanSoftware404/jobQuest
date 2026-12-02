// ============================================================
// Briques de décor communes aux 4 scènes (grille monde 160×90, rendu au pixel fin).
// Chaque brique reçoit le générateur `r` de la scène quand elle tire
// du hasard : l'ordre des appels fixe le décor, image après image.
// ============================================================
import { GLOW, S } from './engine.js';

export const W = 160, H = 90;

/** Ciel en dégradé, plus clair à l'horizon et autour de la lune. */
export function sky(f, horizon, moon) {
  f.each(0, 0, W, horizon, (x, y, i, j) => {
    const d = Math.hypot(x - moon.x - 0.5, (y - moon.y - 0.5) * 1.2);
    f.px(i, j, 'sky', 0.4 + (y / horizon) * 1.8 + Math.max(0, 1.6 - d / 22), 8);
  });
}

/** Étoiles d'un pixel fin qui scintillent (jamais dans le halo de la lune). */
export function stars(f, t, r, moon, n = 90, maxY = 42) {
  for (let k = 0; k < n; k++) {
    const x = r() * W, y = r() * maxY, tw = (t * 0.7 + k * 13) % 40;
    if (Math.hypot(x - moon.x, y - moon.y) <= 14) continue;
    f.spark(x, y, tw < 2 ? GLOW.star[2] : k % 3 ? GLOW.star[0] : GLOW.star[1], 8);
    if (tw < 2 && k % 4 === 0) {
      // Une étoile sur quatre lance une petite croix quand elle scintille
      const i = Math.floor(x * S), j = Math.floor(y * S);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) f.pxGlow(i + di, j + dj, GLOW.star[1], 8);
    }
  }
}

export function moonDisc(f, moon) {
  const R = 7.1;
  const craters = [[-1.8, -1, 1.3], [2, 2.6, 1.1], [2.8, -2.8, 0.9], [-3, 3, 0.9], [0.4, 0.8, 0.6]];
  f.each(moon.x - R, moon.y - R, moon.x + R + 1, moon.y + R + 1, (x, y, i, j) => {
    const dx = x - moon.x - 0.5, dy = y - moon.y - 0.5;
    if (dx * dx + dy * dy > R * R) return;
    const crater = craters.some(([cx, cy, cr]) => (dx - cx) ** 2 + (dy - cy) ** 2 < cr * cr);
    f.px(i, j, 'moon', crater ? 1.4 : 3 - Math.max(0, (dx + dy) / 9), 8);
  });
}

/** Chaîne de montagnes, sommets enneigés au-dessus de `base + 4`. */
export function mountains(f, horizon, { base = 22, phase = 2 } = {}) {
  f.each(0, horizon - base - 15, W, horizon, (x, y, i, j) => {
    const hgt = base + 7 * Math.sin(x / 13 + phase) + 4 * Math.sin(x / 5.1) + 2 * Math.sin(x / 2.3);
    const top = horizon - hgt;
    if (y < top) return;
    const snow = y < top + 3 && hgt > base + 4;
    f.px(i, j, snow ? 'fog' : 'mtn', snow ? 2.8 : 1.6 - ((y - top) / hgt) * 1.2, 7);
  });
}

/** Brume lointaine qui dérive au ras de l'horizon. */
export function farFog(f, t, horizon) {
  f.each(0, horizon - 16, W, horizon + 2, (x, y, i, j) => {
    const dens = 0.45 + 0.35 * Math.sin((x + t * 0.5) / 13) * Math.cos((x - t * 0.3) / 7 + y / 4);
    const need = 0.75 - (y - horizon + 16) / 36;
    if (dens > need) f.px(i, j, 'fog', dens - need > 0.15 ? 2.2 : 1.6, 6);
  });
}

/** Nappe de brume basse, tramée au pixel fin, qui passe devant le plan moyen. */
export function lowFog(f, t, horizon, depth = 4) {
  f.each(0, horizon - 6, W, horizon + 4, (x, y, i, j) => {
    const d = 0.5 + 0.5 * Math.sin((x + t * 0.8) / 17 + Math.sin(y + t * 0.05));
    if (d > 0.72 + Math.abs(y - horizon + 1) / 12 && (i + j) % 2 === 0) f.px(i, j, 'fog', 2, depth);
  });
}

/** Sapin à étages de branches tombantes, bord dentelé à graine. */
export function pine(f, cx, base, h, mat, depth, r, shadeBase = 1) {
  const ci = Math.floor(cx * S) + S / 2;
  f.each(cx, base - 3, cx + 1, base + 1, (x, y, i, j) => f.px(i, j, 'bark', 1, depth));
  const tiers = Math.max(3, Math.floor(h / 5));
  for (let k = 0; k < tiers; k++) {
    const top = base - h + Math.floor((k * h) / (tiers + 0.6));
    const th = Math.floor(h / tiers) + 3;
    for (let jj = 0; jj < th * S; jj++) {
      const jw = jj / S;
      const half = (((k + 1) / tiers) * (h / 3.2) * ((jw + 1) / th) + 1) * S;
      const last = jj >= (th - 1) * S;
      for (let ii = -Math.floor(half); ii < Math.ceil(half); ii++) {
        if (last && r() < 0.45) continue; // bord dentelé
        const side = (ii + half) / (2 * half);
        f.px(ci + ii, Math.floor(top * S) + jj, mat, shadeBase + side * 1.2 - (jw / th) * 0.5 + (r() - 0.5) * 0.5, depth);
      }
    }
  }
}

/** Touffes d'herbe : deux brins fins qui ondulent au vent. */
export function tufts(f, t, r, n, y0, y1, mat = 'grass', depth = 3) {
  for (let k = 0; k < n; k++) {
    const x = r() * W, y = y0 + r() * (y1 - y0);
    const i = Math.floor(x * S), j = Math.floor(y * S);
    const sway = Math.round(Math.sin(t / 10 + x) * 0.8);
    f.px(i, j, mat, 2.2, depth); f.px(i, j - 1, mat, 2.5, depth); f.px(i + sway, j - 2, mat, 2.8, depth);
    f.px(i + 2, j, mat, 2.1, depth); f.px(i + 2 + sway, j - 1, mat, 2.6, depth);
  }
}

const PEBBLE = ['.12.', '1233', '0122'];
export function pebbles(f, list) {
  for (const [x, y] of list) {
    const i = Math.floor(x * S), j = Math.floor(y * S) - 1;
    PEBBLE.forEach((row, dj) => [...row].forEach((c, di) => { if (c !== '.') f.px(i + di, j + dj, 'stone', 1 + Number(c) * 0.6, 3); }));
  }
}

/** Lucioles qui flottent puis s'éteignent, sur un trajet en boucle (aucun saut d'un bord à l'autre). */
export function fireflies(f, t, { x0 = 20, span = 130, y0 = 55, amp = 8, n = 6 } = {}) {
  for (let k = 0; k < n; k++) {
    if ((t + k * 7) % 30 >= 20) continue;
    const x = x0 + span * (0.5 + 0.5 * Math.sin(t * (0.011 + k * 0.002) + k * 2.4));
    const y = y0 + Math.sin(t / 9 + k * 2) * amp + k * 2;
    const i = Math.floor(x * S), j = Math.floor(y * S);
    f.pxGlow(i, j, GLOW.fly, 1);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) f.pxGlow(i + di, j + dj, '#4a5a20', 1);
  }
}

const BAT = [['o.....o', '.o.o.o.', '..ooo..'], ['..ooo..', '.o.o.o.', 'o.....o']];
/** Une chauve-souris au pixel fin, ailes levées ou baissées. */
export function bat(f, x, y, up, depth) {
  const i0 = Math.floor(x * S) - 3, j0 = Math.floor(y * S) - 1;
  BAT[up ? 0 : 1].forEach((row, dj) => [...row].forEach((c, di) => { if (c === 'o') f.px(i0 + di, j0 + dj, 'out', 0, depth); }));
}

/** Chauves-souris qui traversent le ciel de temps en temps. */
export function bats(f, t, { y = 24, period = 260, n = 3, depth = 7 } = {}) {
  const run = t % period;
  if (run > 120) return;
  for (let k = 0; k < n; k++)
    bat(f, W + 8 - run * 1.6 + k * 9, y + k * 4 + Math.sin((run + k * 5) / 4) * 2, (t + k) % 4 < 2, depth);
}

const heat = (v) => (v > 0.75 ? GLOW.fire[4] : v > 0.55 ? GLOW.fire[3] : v > 0.35 ? GLOW.fire[2] : v > 0.15 ? GLOW.fire[1] : GLOW.fire[0]);

/** Flammes animées de hauteur `size` (unités monde), posées sur (x, y). */
export function flames(f, t, x0, y0, size = 13, depth = 2) {
  const flick = Math.sin(t * 1.7) * 0.5 + Math.sin(t * 3.1) * 0.3;
  const cx = x0 * S + S / 2, by = y0 * S + S - 1;
  for (let jj = 0; jj < size * S; jj++) {
    const y = jj / S;
    const width = Math.max(0, (size - y) / 2.6 + Math.sin(t * 0.9 + y) * 0.8 * (size / 13)) * S;
    for (let ii = -Math.floor(width); ii <= Math.floor(width); ii++) {
      const x = ii / S;
      const v = 1 - y / size - Math.abs(x) / (size * 0.77) + flick * 0.08;
      const lick = Math.sin(t * 2.3 + x * 1.7 + y * 0.6) > 0.55 - y / (size * 1.4);
      if (y > size * 0.32 && lick) continue;
      f.pxGlow(Math.round(cx + ii + Math.sin(t + y) * 0.6 * (y / 6) * S), by - jj, heat(v), depth);
    }
  }
}

/** Braises qui montent d'un foyer. */
export function embers(f, list) {
  for (const e of list) f.spark(e.x, e.y, e.life > 0.5 ? GLOW.fire[3] : GLOW.fire[1], 1);
}

export function riseEmbers(list, x, y, spread = 6, chance = 0.7) {
  if (Math.random() < chance) list.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 0.4, life: 1 });
  for (const e of list) {
    e.y -= 0.8;
    e.x += e.vx + Math.sin(e.y / 4) * 0.3;
    e.life -= 0.03;
  }
  return list.filter((e) => e.life > 0);
}

/** Éclats qui retombent (copeaux, épis, cailloux, gouttes). */
export function fall(list) {
  for (const c of list) {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.35;
    c.life -= 1;
  }
  return list.filter((c) => c.life > 0);
}

export function burst(list, x, y, n, { vx = [-0.3, 2.1], vy = [-1.5, -3.5], life = 14, ...extra } = {}) {
  for (let k = 0; k < n; k++)
    list.push({ x, y, vx: vx[0] + Math.random() * (vx[1] - vx[0]), vy: vy[0] + Math.random() * (vy[1] - vy[0]), life, ...extra });
}

// Lanterne de fer au pixel fin : a = anneau, c = chapeau, m = montants, f/F = flamme, g = verre
const LANTERN = ['..a..', '..a..', '.ccc.', 'ccccc', 'mgfgm', 'mfFfm', 'mgfgm', 'mgggm', 'ccccc', '.ccc.'];
/** Lanterne suspendue (x, y = crochet, unités monde) : la flamme vacille derrière le verre. */
export function lantern(f, t, x, y, depth = 2) {
  const lit = Math.sin(t * 1.9) + Math.sin(t * 4.3) * 0.5 > -0.9;
  const i0 = Math.floor(x * S) - 2, j0 = Math.floor(y * S);
  LANTERN.forEach((row, dj) => [...row].forEach((c, di) => {
    const i = i0 + di, j = j0 + dj;
    if (c === 'a') f.px(i, j, 'metal', 1.2, depth);
    else if (c === 'c') f.px(i, j, 'metal', dj < 3 ? 1.8 : 0.9, depth);
    else if (c === 'm') f.px(i, j, 'metal', di === 0 ? 1.3 : 0.6, depth);
    else if (c === 'F') f.pxGlow(i, j, lit ? GLOW.fire[4] : GLOW.fire[3], depth);
    else if (c === 'f') f.pxGlow(i, j, GLOW.fire[3], depth);
    else if (c === 'g') f.pxGlow(i, j, GLOW.fire[2], depth);
  }));
}
