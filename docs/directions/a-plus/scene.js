// ============================================================
// La clairière du bûcheron, 160×90 : nuit, lune, brume, feu de camp.
// Profondeurs : 8 ciel · 7 montagnes · 5 forêt lointaine · 4 forêt
//               3 sol/décor · 2 objets · 1 personnage · 0 premier plan
// ============================================================
import { Frame, rng } from './engine.js';

export const W = 160, H = 90;
const HORIZON = 62;
const FIRE = { x: 100, y: 81 };

// Bûcheron 20×24 (lettres = rôles) — o contour, h cheveux, s/S peau, e yeux,
// t/T tunique, b ceinture, m métal, p/P pantalon, B bottes
const HERO = [
  '....................', '.....oooooo.........', '....ohhhhhho........', '...ohhhhhhhho.......',
  '...ohssssssho.......', '...ohsesseSho.......', '...ohsssssSho.......', '....ohhsshho........',
  '...oohhhhhhoo.......', '..otttohhottto......', '.otTttthhtttTto.....', '.otTtttttttttTto....',
  '.oTToTtttttToTTo....', '.oTToTtttttToTTo....', '.oTTobbbmbbboTTo....', '.ossoTtttttToss.o...',
  '.oooTTtttTTTooo.....', '....oppppppppo......', '....oppPoopPPo......', '....oppPoopPPo......',
  '....oppPoopPPo......', '....oBBBooBBBo......', '...oBBBBooBBBBo.....', '...oooooooooooo.....',
];
// 3 poses de hache : repos, levée, frappe
const AXE = {
  rest: { x: 15, y: 10, rows: ['.w...', '.w...', '.w...', '.w...', '.w...', '.w...', '.woo.', '.oMMo', '.oMmo', '.oMMo', '..oo.'] },
  up: { x: 13, y: 0, rows: ['...oo.', '..oMMo', '..oMmo', '.woMMo', '.w.oo.', '.w....', 'w.....', 'w.....', 'w.....', 'w.....', 'w.....', 'w.....', 'w.....', 'w.....', 'w.....'] },
  hit: { x: 15, y: 13, rows: ['......oo', '.....oMMo', 'wwwwwoMmo', '.....oMMo', '......oo'] },
};
const HERO_MAT = {
  o: ['out', 0], e: ['out', 0], h: ['hair', 1.2], s: ['skin', 2], S: ['skin', 1.2],
  t: ['cloth', 1.7], T: ['cloth', 1], b: ['leather', 0.6], m: ['metal', 2.4], M: ['metal', 1.2],
  p: ['leather', 1.4], P: ['leather', 0.7], B: ['leather', 0.4], w: ['wood', 1.8],
};

function sprite(f, rows, ox, oy, map, depth) {
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '.' && map[c]) f.put(ox + i, oy + j, map[c][0], map[c][1], depth);
  }));
}

function pine(f, cx, base, h, mat, depth, seed, shadeBase = 1) {
  const r = rng(seed);
  // Tronc
  for (let y = base - 3; y <= base; y++) f.put(cx, y, 'bark', 1, depth);
  // Étages de branches qui retombent
  const tiers = Math.max(3, Math.floor(h / 5));
  for (let k = 0; k < tiers; k++) {
    const top = base - h + Math.floor((k * h) / (tiers + 0.6));
    const th = Math.floor(h / tiers) + 3;
    for (let j = 0; j < th; j++) {
      const half = Math.floor(((k + 1) / tiers) * (h / 3.2) * ((j + 1) / th)) + 1;
      for (let i = -half; i <= half; i++) {
        if (j === th - 1 && r() < 0.45) continue; // bord dentelé
        const side = (i + half) / (2 * half + 1);
        f.put(cx + i, top + j, mat, shadeBase + side * 1.2 - (j / th) * 0.5 + (r() - 0.5) * 0.5, depth);
      }
    }
  }
}

/** Construit l'image complète de la scène à l'instant t. */
export function build(t, state) {
  const f = new Frame(W, H);
  const r = rng(12);

  // ---- Ciel : dégradé + halo lunaire + étoiles qui scintillent
  const moon = { x: 128, y: 17 };
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - moon.x, (y - moon.y) * 1.2);
    f.put(x, y, 'sky', 0.4 + (y / HORIZON) * 1.8 + Math.max(0, 1.6 - d / 22), 8);
  }
  for (let n = 0; n < 55; n++) {
    const x = Math.floor(r() * W), y = Math.floor(r() * 42), tw = (t * 0.7 + n * 13) % 40;
    if (Math.hypot(x - moon.x, y - moon.y) > 14) f.glow(x, y, tw < 2 ? '#fffbe6' : n % 3 ? '#4a4c5a' : '#8a8676', 8);
  }
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
    const d = x * x + y * y;
    if (d <= 50) {
      const crater = (x === -2 && y === -1) || (x === 2 && y === 3) || (x === 3 && y === -3) || (x === -3 && y === 3);
      f.put(moon.x + x, moon.y + y, 'moon', crater ? 1.2 : 3 - Math.max(0, (x + y) / 9), 8);
    }
  }

  // ---- Montagnes
  for (let x = 0; x < W; x++) {
    const hgt = 22 + Math.round(7 * Math.sin(x / 13 + 2) + 4 * Math.sin(x / 5.1) + 2 * Math.sin(x / 2.3));
    for (let y = HORIZON - hgt; y < HORIZON; y++) {
      const snow = y < HORIZON - hgt + 3 && hgt > 26;
      f.put(x, y, snow ? 'fog' : 'mtn', snow ? 2.8 : 1.6 - ((y - (HORIZON - hgt)) / hgt) * 1.2, 7);
    }
  }

  // ---- Brume lointaine qui dérive
  for (let y = HORIZON - 16; y < HORIZON + 2; y++) for (let x = 0; x < W; x++) {
    const dens = 0.45 + 0.35 * Math.sin((x + t * 0.5) / 13) * Math.cos((x - t * 0.3) / 7 + y / 4);
    const need = 0.75 - (y - HORIZON + 16) / 36;
    if (dens > need) f.put(x, y, 'fog', dens - need > 0.15 ? 2.2 : 1.6, 6);
  }

  // ---- Forêts : lointaine puis moyenne
  for (let n = 0; n < 26; n++) pine(f, Math.floor(r() * W), HORIZON + 1, 14 + Math.floor(r() * 8), 'pineFar', 5, n, 0.6);
  for (let n = 0; n < 12; n++) {
    const x = Math.floor(r() * W);
    if (x > 60 && x < 115) continue; // clairière
    pine(f, x, HORIZON + 4, 24 + Math.floor(r() * 12), 'pine', 4, 100 + n, 0.8);
  }

  // ---- Nappe de brume basse qui passe devant la forêt
  for (let y = HORIZON - 6; y < HORIZON + 4; y++) for (let x = 0; x < W; x++) {
    const d = 0.5 + 0.5 * Math.sin((x + t * 0.8) / 17 + Math.sin(y + t * 0.05));
    if (d > 0.72 + Math.abs(y - HORIZON + 1) / 12 && (x + y) % 2 === 0) f.put(x, y, 'fog', 2, 4);
  }

  // ---- Yeux dans la forêt (clignent de temps en temps)
  const blink = (t % 70) < 3;
  if (!blink && (t % 400) < 300) { f.glow(140, 63, '#e8c84a', 4); f.glow(143, 63, '#e8c84a', 4); }

  // ---- Sol : herbe, chemin, cailloux
  for (let y = HORIZON + 2; y < H; y++) for (let x = 0; x < W; x++) {
    const path = Math.abs(x - (85 + (y - 70) * 1.6)) < 9 + (y - HORIZON) * 0.6;
    f.put(x, y, path ? 'ground' : 'grass', 0.8 + ((y - HORIZON) / 28) * 1.2 + (r() - 0.5) * 0.6, 3);
  }
  for (let n = 0; n < 70; n++) {
    const x = Math.floor(r() * W), y = HORIZON + 4 + Math.floor(r() * 24);
    const sway = Math.round(Math.sin(t / 8 + x) * 0.6);
    f.put(x, y, 'grass', 2.3, 3); f.put(x + sway, y - 1, 'grass', 2.6, 3);
  }
  for (const [x, y] of [[68, 84], [118, 86], [30, 78], [140, 80], [52, 88]]) {
    f.put(x, y, 'stone', 1.4, 3); f.put(x + 1, y, 'stone', 2.2, 3); f.put(x, y - 1, 'stone', 2, 3); f.put(x + 1, y - 1, 'stone', 2.8, 3);
  }

  // ---- Tas de bûches : grandit avec le stock (1 bûche visible pour 5 en stock, max 15)
  const shown = Math.min(15, Math.ceil(state.logs / 5));
  let k = 0;
  for (let row = 0; k < shown && row < 5; row++)
    for (let c = 0; c < 5 - row && k < shown; c++, k++) {
      const lx = 14 + c * 6 + row * 3, ly = 84 - row * 5;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
        if (x * x + y * y > 6) continue;
        const edge = x * x + y * y > 3;
        f.put(lx + x, ly + y, edge ? 'wood' : 'ring', edge ? 1.4 : (x === 0 && y === 0 ? 0.6 : 2), 2);
      }
    }

  // ---- Feu de camp : pierres, bûches croisées, flammes animées, braises
  for (let i = -6; i <= 6; i += 2) f.put(FIRE.x + i, FIRE.y + 2, 'stone', 1.5, 2);
  for (let i = -5; i <= 5; i++) { f.put(FIRE.x + i, FIRE.y + 1 - Math.abs(i) * 0.2, 'wood', 1, 2); }
  const flick = Math.sin(t * 1.7) * 0.5 + Math.sin(t * 3.1) * 0.3;
  for (let y = 0; y < 13; y++) {
    const width = Math.max(0, (13 - y) / 2.6 + Math.sin(t * 0.9 + y) * 0.8);
    for (let x = -Math.floor(width); x <= Math.floor(width); x++) {
      const heat = 1 - y / 13 - Math.abs(x) / 10 + flick * 0.08;
      const lick = Math.sin(t * 2.3 + x * 1.7 + y * 0.6) > 0.55 - y / 18;
      if (y > 4 && lick) continue;
      const c = heat > 0.75 ? '#fff2b0' : heat > 0.55 ? '#f4ac34' : heat > 0.35 ? '#dc6a1e' : heat > 0.15 ? '#9c3410' : '#4a1408';
      f.glow(FIRE.x + x + Math.round(Math.sin(t + y) * 0.6 * (y / 6)), FIRE.y - y, c, 2);
    }
  }
  for (const e of state.embers) f.glow(e.x, e.y, e.life > 0.5 ? '#f4ac34' : '#9c3410', 1);

  // ---- Souche + bûche posée dessus
  for (let y = 76; y <= 84; y++) for (let x = 70; x <= 79; x++) {
    const top = y === 76;
    f.put(x, y, x === 70 || x === 79 ? 'out' : top ? 'ring' : 'wood', top ? 2.2 : 1 + (x - 70) / 9, 2);
  }
  if (state.pose !== 'hit' || t % 2) for (let x = 71; x <= 78; x++) { f.put(x, 75, 'wood', 1.8, 2); f.put(x, 74, 'out', 0, 2); }

  // ---- Ombre portée du bûcheron (opposée au feu)
  for (let x = 36; x < 54; x++) for (let y = 85; y < 88; y++) if (((x - 45) / 9) ** 2 + ((y - 86.5) / 1.6) ** 2 < 1) f.put(x, y, 'ground', 0.1, 3);

  // ---- Le bûcheron
  const hero = HERO.map((row) => [...row]);
  const axe = AXE[state.pose];
  axe.rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') hero[axe.y + j][axe.x + i] = c; }));
  sprite(f, hero.map((r) => r.join('')), 52, 63, HERO_MAT, 1);

  // ---- Copeaux qui volent
  for (const c of state.chips) f.put(c.x, c.y, 'ring', 2.5, 1);

  // ---- Lucioles
  for (let n = 0; n < 6; n++) {
    const x = 20 + ((n * 37 + t * 0.4) % 130), y = 55 + Math.sin(t / 9 + n * 2) * 8 + n * 2;
    if ((t + n * 7) % 30 < 20) f.glow(x, y, '#c8e870', 1);
  }

  // ---- Premier plan : grands sapins noirs qui encadrent la scène
  pine(f, 4, H + 4, 70, 'pine', 0, 7, 0.1);
  pine(f, 158, H + 6, 62, 'pine', 0, 9, 0.1);

  return f;
}

/** Fait vivre les particules (braises, copeaux). */
export function step(state) {
  if (Math.random() < 0.5) state.embers.push({ x: FIRE.x + (Math.random() - 0.5) * 6, y: FIRE.y - 8, vx: (Math.random() - 0.5) * 0.4, life: 1 });
  state.embers = state.embers.filter((e) => ((e.y -= 0.8), (e.x += e.vx + Math.sin(e.y / 4) * 0.3), (e.life -= 0.03)) > 0);
  state.chips = state.chips.filter((c) => ((c.x += c.vx), (c.y += c.vy), (c.vy += 0.35), (c.life -= 1)) > 0);
}

export function spawnChips(state) {
  for (let n = 0; n < 6; n++) state.chips.push({ x: 75, y: 74, vx: (Math.random() - 0.3) * 2.4, vy: -1.5 - Math.random() * 2, life: 14 });
}

export { FIRE };
