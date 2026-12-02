// ============================================================
// Les 4 travailleurs, 20×24, en lettres « sémantiques » (1 lettre = 1 rôle).
// o contour · e yeux · h cheveux · g barbe grise · s/S peau · t/T tunique
// b ceinture · m/M métal · p/P chausses · B bottes · w bois · y/Y paille · c/C bonnet, capuche
//
// Le bras qui travaille et l'outil ne sont pas des dessins figés : ils sont recalculés
// à chaque image à partir de deux angles (épaule, outil) interpolés entre des poses clés.
// L'outil reste donc dans la main, et un geste compte 7 à 10 images.
// ============================================================
import { sprite, refine, trace, S } from './engine.js';

// Corps commun, sans le bras droit de l'écran (tracé à part, voir arm())
const BODY = [
  '.otTttttttttTo......',
  '.oTToTtttttTo.......',
  '.oTToTtttttTo.......',
  '.oTTobbbmbbbo.......',
  '.ossoTtttttTo.......',
  '.oooTTtttTTTTo......',
  '....oppppppppo......',
  '....oppPoopPPo......',
  '....oppPoopPPo......',
  '....oppPoopPPo......',
  '....oBBBooBBBo......',
  '...oBBBBooBBBBo.....',
  '...oooooooooooo.....',
];

const HEADS = {
  // Barbe et cheveux longs
  bucheron: [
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
  ],
  // Chapeau de paille à large bord
  paysan: [
    '......oooo..........',
    '.....oyyyYo.........',
    '....oyyyyyYo........',
    '....oYYYYYYo........',
    '.ooyyyyyyyyyYYoo....',
    '...ohsesseSho.......',
    '...ohsssssSho.......',
    '....osssssSo........',
    '...oooSssSooo.......',
    '..otttoSSottto......',
    '.otTttttttttTto.....',
  ],
  // Bonnet de laine et barbe grise
  pecheur: [
    '.......oo...........',
    '......occo..........',
    '.....occcCo.........',
    '....occcccCo........',
    '...oCCCCCCCCo.......',
    '...ogsesseSgo.......',
    '...ogsssssSgo.......',
    '....oggsSggo........',
    '...ooggggggoo.......',
    '..otttoggottto......',
    '.otTtttggtttTto.....',
  ],
  // Capuche de toile qui couvre les épaules
  mineur: [
    '....................',
    '.....oooooo.........',
    '....occcccCo........',
    '...occcccccCo.......',
    '...ocssssssCo.......',
    '...ocsesseSCo.......',
    '...ocsssssSCo.......',
    '...occsSSScCo.......',
    '..occcccccccCo......',
    '.occcccccccccCo.....',
    '.oCCcccccccCCCo.....',
  ],
};

// Outils : manche (L devant la main, back derrière) et fer dessiné dans le repère de l'outil :
// colonnes = u, le long du manche ; lignes = v, perpendiculaire (sens horaire). (u0, v0) = bout du manche.
const TOOLS = {
  axe: { L: 4, back: 1, head: { rows: ['.oo..', '.oMo.', 'ooMMo', 'oMMMo', 'ommmo', '.ooo.'], u0: 1, v0: 1 } },
  scythe: { L: 12, back: 6, head: { rows: ['......M', '......m', '.....mM', '...mmM.', '.mmMM..', 'MM.....'], u0: 6, v0: 0 } },
  rod: { L: 22, back: 3 },
  pick: { L: 7, back: 2, head: { rows: ['Mo.', 'oMo', '.Mo', '.Mo', '.Mo', '.Mo', '.Mo', 'oMo', 'Mo.'], u0: 1, v0: 4 } },
};

// Gestes : [ms, angle de l'épaule °, angle de l'outil °, affaissement du corps, 1 = mouvement rapide]
// Angles à l'écran : 0° = vers la droite, 90° = vers le bas, -90° = vers le haut.
const GESTURES = {
  bucheron: {
    tool: 'axe', impact: 400, lock: 520,
    keys: [[0, 55, 95, 0], [150, -15, -55, 0], [260, -100, -115, 0], [330, -104, -122, 0], [400, 30, 2, 1, 1], [490, 34, 10, 1], [720, 55, 95, 0]],
  },
  paysan: {
    tool: 'scythe', impact: 380, lock: 520,
    keys: [[0, 60, -80, 0], [220, 10, -40, 0], [300, 5, -45, 0], [380, 62, 28, 1, 1], [470, 78, 48, 1], [760, 60, -80, 0]],
  },
  pecheur: {
    tool: 'rod', impact: 600, lock: 900,
    keys: [[0, 35, -28, 0], [150, 20, -58, 0, 1], [450, -15, -100, 0], [600, -10, -96, 0], [780, 40, -15, 0, 1], [950, 35, -28, 0]],
  },
  mineur: {
    tool: 'pick', impact: 400, lock: 520,
    keys: [[0, 50, -92, 0], [170, -30, -105, 0], [270, -100, -112, 0], [330, -103, -118, 0], [400, 32, 8, 1, 1], [490, 30, -4, 1], [720, 50, -92, 0]],
  },
};

const BASE = {
  o: ['out', 0], e: ['out', 0], h: ['hair', 1.2], g: ['ash', 1.6], s: ['skin', 2], S: ['skin', 1.2],
  b: ['leather', 0.6], m: ['metal', 2.4], M: ['metal', 1.2],
  p: ['leather', 1.4], P: ['leather', 0.7], B: ['leather', 0.4], w: ['wood', 1.8],
};
const MATS = {
  bucheron: { ...BASE, t: ['cloth', 1.7], T: ['cloth', 1] },
  paysan: { ...BASE, t: ['woad', 1.7], T: ['woad', 1], y: ['straw', 2.2], Y: ['straw', 1.2], b: ['straw', 1], m: ['straw', 1.6], p: ['wool', 1.4], P: ['wool', 0.7] },
  pecheur: { ...BASE, t: ['ochre', 1.7], T: ['ochre', 1], c: ['woad', 1.4], C: ['woad', 0.7] },
  mineur: { ...BASE, t: ['wool', 1.7], T: ['wool', 1], c: ['hood', 1.8], C: ['hood', 1] },
};
// Le métal des outils reste du métal, même quand la ceinture du paysan est en paille
const TOOL_MAT = { o: ['out', 0], m: ['metal', 2.4], M: ['metal', 1.2], w: ['wood', 1.8] };

// Épaule (au centre de son pixel monde) et longueur du bras, en unités monde
const SHOULDER = { x: 13.5, y: 11.5 }, ARM = 5.5;
const RAD = Math.PI / 180;

export const HERO_W = 20, HERO_H = 24;
export const gesture = (job) => GESTURES[job];

/** Pose à `ms` du geste (ms ≥ durée ou non défini : repos). `from` = pose de départ si on relance en plein geste. */
export function pose(job, ms, from) {
  const keys = GESTURES[job].keys, last = keys[keys.length - 1];
  if (!(ms >= 0) || ms >= last[0]) return { a: last[1], th: last[2], bob: last[3], fast: false };
  let i = 0;
  while (keys[i + 1][0] <= ms) i++;
  const A = i === 0 && from ? [0, from.a, from.th, from.bob] : keys[i], B = keys[i + 1];
  const k = (ms - keys[i][0]) / (B[0] - keys[i][0]);
  const e = B[4] ? k : k * k * (3 - 2 * k); // frappe : linéaire ; le reste : lissé
  return { a: A[1] + (B[1] - A[1]) * e, th: A[2] + (B[2] - A[2]) * e, bob: Math.round(A[3] + (B[3] - A[3]) * e), fast: !!B[4] };
}

/** Points de la main et du bout de l'outil pour une pose donnée (personnage en ox, oy). */
function rig(job, p, ox, oy) {
  const tool = TOOLS[GESTURES[job].tool];
  const sx = ox + SHOULDER.x, sy = oy + p.bob + SHOULDER.y;
  const hand = { x: sx + ARM * Math.cos(p.a * RAD), y: sy + ARM * Math.sin(p.a * RAD) };
  const d = { x: Math.cos(p.th * RAD), y: Math.sin(p.th * RAD) };
  return { tool, shoulder: { x: sx, y: sy }, hand, d, tip: { x: hand.x + tool.L * d.x, y: hand.y + tool.L * d.y } };
}

/** Pinceau carré de `size` pixels fins centré sur (i, j). */
function brush(f, i, j, size, fn) {
  const a = -Math.floor(size / 2);
  for (let dj = 0; dj < size; dj++) for (let di = 0; di < size; di++) fn(i + a + di, j + a + dj, di, dj);
}

/** Fer de l'outil : chaque pixel fin va chercher sa couleur dans le dessin affiné, tourné (pas de trous). */
function toolHead(f, head, ox, oy, d, depth, metal = 'metal') {
  const g = refine(head.rows), u0 = head.u0 * S, v0 = head.v0 * S;
  const n = { x: -d.y, y: d.x }; // perpendiculaire au manche (rotation de 90°)
  const ci = ox * S, cj = oy * S, R = Math.max(g.length, g[0].length) + 2;
  for (let j = Math.floor(cj - R); j <= cj + R; j++) for (let i = Math.floor(ci - R); i <= ci + R; i++) {
    const rx = i + 0.5 - ci, ry = j + 0.5 - cj;
    const c = g[Math.floor(rx * n.x + ry * n.y) + S / 2 + v0]?.[Math.floor(rx * d.x + ry * d.y) + u0];
    if (c && c !== '.') f.px(i, j, TOOL_MAT[c][0] === 'metal' ? metal : TOOL_MAT[c][0], TOOL_MAT[c][1], depth);
  }
}

/**
 * Dessine un travailleur en (ox, oy) au temps `ms` de son geste.
 * Renvoie la main et le bout de l'outil, en unités monde (le fil de pêche part de là).
 */
export function hero(f, job, ms, from, ox, oy, depth = 1, metal = 'metal') {
  const mats = MATS[job];
  const p = pose(job, ms, from);
  const r = rig(job, p, ox, oy);
  const { tool, shoulder: Sh, hand: Hd, d } = r;

  // Traînée de la frappe : le chemin du fer juste avant cette image
  if (p.fast) {
    let prev = null;
    for (const back of [75, 50, 25, 0]) {
      const q = rig(job, pose(job, ms - back, from), ox, oy);
      const end = { x: q.hand.x + (tool.L + 2) * q.d.x, y: q.hand.y + (tool.L + 2) * q.d.y };
      if (prev) trace(prev.x, prev.y, end.x, end.y, (i, j) => {
        f.pxGlow(i, j, back > 40 ? '#2d3547' : '#4a4c5a', depth); f.pxGlow(i, j + 1, '#2d3547', depth);
      });
      prev = end;
    }
  }

  sprite(f, [...HEADS[job], ...BODY], ox, oy + p.bob, mats, depth);

  // Bras : contour, puis manche (tenu dans la main), puis manche d'étoffe et main
  trace(Sh.x, Sh.y, Hd.x, Hd.y, (i, j) => brush(f, i, j, 6, (x, y) => f.px(x, y, 'out', 0, depth)));
  const thick = Math.abs(d.x) > Math.abs(d.y) ? [0, 1] : [1, 0];
  trace(Hd.x - tool.back * d.x, Hd.y - tool.back * d.y, Hd.x + tool.L * d.x, Hd.y + tool.L * d.y, (i, j, k) => {
    if (tool.head) {
      f.px(i, j, 'wood', 2, depth); f.px(i + thick[0], j + thick[1], 'wood', 1.1, depth);
    } else {
      // Canne : épaisse près de la main, un seul pixel fin vers le scion
      f.px(i, j, 'wood', 1.2 + k * 1.1, depth);
      if (k < 0.3) f.px(i + thick[0], j + thick[1], 'wood', 0.9, depth);
    }
  });
  trace(Sh.x, Sh.y, Hd.x, Hd.y, (i, j) => brush(f, i, j, 4, (x, y, di, dj) =>
    f.px(x, y, di + dj < 2 ? mats.t[0] : mats.T[0], di + dj < 2 ? mats.t[1] : mats.T[1] - (di + dj > 4 ? 0.3 : 0), depth)));
  const hi = Math.floor(Hd.x * S), hj = Math.floor(Hd.y * S);
  brush(f, hi, hj, 4, (x, y, di, dj) => f.px(x, y, 'skin', 2.1 - (di + dj) * 0.18, depth));

  const head = { x: Hd.x + tool.L * d.x, y: Hd.y + tool.L * d.y };
  if (tool.head) toolHead(f, tool.head, head.x, head.y, d, depth, metal);
  return { hand: { x: Hd.x, y: Hd.y }, tip: r.tip, head };
}
