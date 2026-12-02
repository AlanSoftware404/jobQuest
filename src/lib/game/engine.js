// ============================================================
// Moteur d'éclairage pixel : chaque pixel = { matière, ombre, profondeur }.
// Les scènes se décrivent sur une grille « monde » de 160×90 ; l'image est rendue
// S fois plus fine (320×180) : dégradés, trames et détails gagnent en finesse.
// Les couleurs viennent de « rampes » par matière (sombre → clair),
// plus 2 teintes chaudes utilisées quand une flamme éclaire le pixel.
// Résultat : contre-jour lunaire + halo des flammes, calculés, pas dessinés.
//
// Profondeurs : 8 ciel · 7 montagnes · 6 brume lointaine · 5 forêt lointaine
//               4 plan moyen · 3 sol/décor · 2 objets · 1 personnage · 0 premier plan
// ============================================================

export const RAMPS = {
  out: ['#0a0807'],
  sky: ['#0a0c15', '#10142a', '#171d36', '#212945'],
  moon: ['#6e6a5c', '#b0a98e', '#d9d0b0', '#f2ead0'],
  mtn: ['#0d1019', '#131826', '#1a2031', '#252d42'],
  hill: ['#0b0f12', '#10171a', '#162024', '#1f2b2e'],
  fog: ['#1a1f2c', '#232a3a', '#2d3547', '#394256'],
  sail: ['#0e0e12', '#18181e', '#24242c', '#33333d'],
  pineFar: ['#0a100e', '#0f1814', '#15211b', '#1d2c24'],
  pine: ['#090e0b', '#111c16', '#19291f', '#25392b', '#4a3e1c', '#7d6428'],
  bark: ['#0f0b08', '#1c140e', '#2a1e15', '#3a2b1f', '#6a3f1f', '#a6652b'],
  post: ['#0f0b08', '#1c140e', '#2a1e15', '#3a2b1f'], // bois qui reste dans l'ombre des flammes
  ground: ['#0c0a08', '#15120d', '#1f1a13', '#2b241a', '#5c3a1c', '#935c27'],
  grass: ['#0c110b', '#141d12', '#1e2b1a', '#2b3d24', '#5f5a22', '#9c8c36'],
  stone: ['#101013', '#1a1a1f', '#27272e', '#383843', '#6a4a34', '#a87452'],
  ore: ['#140f0a', '#2e2112', '#4f3a1a', '#76582a', '#c08a3a', '#f2c46a'],
  water: ['#06080d', '#0b111b', '#121c2a', '#1c2b3d', '#5a4424', '#a87838'],
  reed: ['#0b0f0a', '#141c12', '#1f2a1a', '#2c3a24', '#5e5222', '#9a8434'],
  wheat: ['#100e08', '#1d1a0e', '#2d2814', '#433b1e', '#7a5a22', '#b88a36'],
  straw: ['#14100a', '#261e10', '#3a2e18', '#544426', '#a8782e', '#eab65a'],
  daub: ['#100f0d', '#1d1b18', '#2c2925', '#3e3a34', '#7a5e44', '#b88e62'],
  skin: ['#2e1c13', '#5e3a2a', '#8f604a', '#b88a6e', '#d48c5a', '#f2b47c'],
  hair: ['#0f0a07', '#1c130d', '#2a1d14', '#3b2b1d', '#6a3e1e', '#965a2a'],
  ash: ['#141414', '#2a2a2c', '#47474b', '#6e6e72', '#a08a6e', '#dcc4a2'],
  cloth: ['#1a0a09', '#30130e', '#4a1d16', '#652b21', '#9c3b1e', '#d0602c'],
  woad: ['#0c0f16', '#151b28', '#202a3e', '#2f3d58', '#6a5040', '#a87c58'],
  ochre: ['#13100a', '#241d10', '#3a2f19', '#524427', '#9c6e2a', '#d89e48'],
  wool: ['#0e0e11', '#1a1a1f', '#29292f', '#3b3b44', '#6e5a4a', '#a8866a'],
  hood: ['#16140f', '#2a2720', '#433e33', '#635c4c', '#a8865c', '#e8c48e'],
  leather: ['#100b08', '#1d140e', '#2b1e15', '#3c2a1d', '#6a3e1e', '#9e5e2d'],
  metal: ['#16181d', '#353943', '#646a78', '#a1a7b4', '#c99262', '#f4cf98'],
  // Métaux des haches de la forge (le fer, c'est « metal »)
  flint: ['#141210', '#2e2a25', '#55504a', '#8a847a', '#b08660', '#e0b88a'],
  copper: ['#1e0e08', '#4a2010', '#8a4422', '#d0753e', '#e89a5a', '#ffc890'],
  bronze: ['#1c1408', '#45320f', '#7e5e22', '#c49a48', '#e0b060', '#ffe09a'],
  argent: ['#1a1e26', '#4a5466', '#8e9ab0', '#e2e8f2', '#e8d0b0', '#fff6e0'],
  wood: ['#17100b', '#2e2018', '#493424', '#644932', '#a6692f', '#e39d4c'],
  ring: ['#2a1d12', '#4f3826', '#6e5236', '#8d6c48', '#c48a42', '#f0bd6a'],
  fish: ['#0e1216', '#1c252c', '#2e3c46', '#4a5e6a', '#a08a6a', '#e6d2a8'],
  // Arbres à abattre
  birch: ['#151517', '#3e3e43', '#7c7a78', '#b0aba0', '#b88458', '#d8b488'], // teintes chaudes adoucies : le tronc ne sature plus près du feu
  leaf: ['#0f170c', '#1f3216', '#33501f', '#53722c', '#8a8226', '#c8b444'], // bouleau : feuillage clair, il se détache des sapins
  oakleaf: ['#0b100a', '#131c10', '#1d2b16', '#2a3d1f', '#5e5222', '#9a8434'],
  // Variantes rares : feuillage d'argent, feuillage d'or
  silver: ['#12161e', '#28303e', '#4a5668', '#8494ac', '#c8a878', '#f4e6bc'],
  goldleaf: ['#1a1408', '#352a10', '#5c481a', '#8e7128', '#d4a440', '#ffe294'],
};

// Couleurs émises (elles ignorent l'éclairage)
export const GLOW = {
  star: ['#4a4c5a', '#8a8676', '#fffbe6'],
  fire: ['#4a1408', '#9c3410', '#dc6a1e', '#f4ac34', '#fff2b0'],
  eye: '#e8c84a',
  fly: '#c8e870',
  window: ['#9c4a14', '#e08a2c', '#f4c060'],
};

const MISSING = ['#ff00ff']; // matière inconnue : magenta, facile à repérer

/** Finesse : pixels réels par pixel « monde ». Les scènes se décrivent en 160×90, l'image fait 320×180. */
export const S = 2;

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
export const bayer = (x, y) => BAYER[y & 3][x & 3];

/** Pseudo-aléatoire à graine : même graine = même décor à chaque image. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const PACKED = new Map();
/** '#rrggbb' → entier ABGR (jamais 0) pour écrire directement dans un ImageData. */
function pack(hex) {
  let v = PACKED.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
    PACKED.set(hex, v);
  }
  return v;
}

// Les matières sont numérotées : l'image se stocke dans des tableaux typés, copiables d'un coup
const MAT_IDS = new Map(), MAT_RAMPS = [];
function matId(name) {
  let id = MAT_IDS.get(name);
  if (id === undefined) {
    id = MAT_RAMPS.length;
    MAT_IDS.set(name, id);
    MAT_RAMPS.push((RAMPS[name] ?? MISSING).map(pack));
  }
  return id;
}
const SKY = matId('sky'), OUT = matId('out');

/**
 * Image à éclairer. Les coordonnées passées aux méthodes sont en pixels « monde » (fractionnaires
 * acceptés) ; l'image elle-même fait S fois plus de pixels dans chaque sens.
 *  - put / glow  : un pixel monde entier (bloc S×S), pour ce qui reste en « gros pixels » ;
 *  - dot / spark : un seul pixel fin, pour les détails (étoiles, fil, brins, étincelles) ;
 *  - each        : parcourt une zone au pixel fin (dégradés, silhouettes, eau…).
 * Avec `ztest`, un pixel n'est posé que s'il est au moins aussi proche que ce qui est déjà là :
 * on peut ainsi dessiner les éléments animés après un décor fixe mis en cache.
 */
export class Frame {
  constructor(w, h) {
    this.W = w; this.H = h;
    this.w = w * S; this.h = h * S;
    const n = this.w * this.h;
    this.mat = new Uint8Array(n);
    this.shade = new Float32Array(n);
    this.depth = new Uint8Array(n);
    this.emit = new Uint32Array(n); // couleur émise déjà empaquetée, 0 = aucune
    this.ztest = false;
    this.clear();
  }
  clear() {
    this.mat.fill(SKY); this.shade.fill(0); this.depth.fill(9); this.emit.fill(0);
    this.ztest = false;
    return this;
  }
  /** Reprend le contenu d'une autre image de même taille (le décor fixe). */
  copy(src) {
    this.mat.set(src.mat); this.shade.set(src.shade); this.depth.set(src.depth); this.emit.set(src.emit);
    return this;
  }
  /** Pixel fin, coordonnées fines entières. */
  px(i, j, mat, shade, depth) {
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return;
    const k = j * this.w + i;
    if (this.ztest && depth > this.depth[k]) return;
    this.mat[k] = matId(mat); this.shade[k] = shade; this.depth[k] = depth; this.emit[k] = 0;
  }
  pxGlow(i, j, color, depth = 0) {
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return;
    const k = j * this.w + i;
    if (this.ztest && depth > this.depth[k]) return;
    this.emit[k] = pack(color); this.depth[k] = depth;
  }
  put(x, y, mat, shade, depth) {
    const i0 = Math.floor(x) * S, j0 = Math.floor(y) * S;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) this.px(i0 + i, j0 + j, mat, shade, depth);
  }
  glow(x, y, color, depth = 0) {
    const i0 = Math.floor(x) * S, j0 = Math.floor(y) * S;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) this.pxGlow(i0 + i, j0 + j, color, depth);
  }
  dot(x, y, mat, shade, depth) { this.px(Math.floor(x * S), Math.floor(y * S), mat, shade, depth); }
  spark(x, y, color, depth = 0) { this.pxGlow(Math.floor(x * S), Math.floor(y * S), color, depth); }
  /** Parcourt [x0, x1[ × [y0, y1[ au pixel fin : fn(x, y, i, j), x et y au centre du pixel fin, en unités monde. */
  each(x0, y0, x1, y1, fn) {
    const i0 = Math.max(0, Math.floor(x0 * S)), i1 = Math.min(this.w, Math.ceil(x1 * S));
    const j0 = Math.max(0, Math.floor(y0 * S)), j1 = Math.min(this.h, Math.ceil(y1 * S));
    for (let j = j0; j < j1; j++) {
      const y = (j + 0.5) / S;
      for (let i = i0; i < i1; i++) fn((i + 0.5) / S, y, i, j);
    }
  }
  /** Profondeur au pixel fin (hors image : le ciel). */
  depthAt(i, j) {
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? 9 : this.depth[j * this.w + i];
  }
}

/**
 * Décor fixe d'une scène, dessiné une seule fois puis recopié à chaque image.
 * Renvoie une fonction qui donne l'image prête à recevoir les éléments animés (ztest actif).
 */
export function backdrop(w, h, draw) {
  let base = null;
  return () => {
    if (!base) { base = new Frame(w, h); draw(base); }
    const f = frame(w, h).copy(base);
    f.ztest = true;
    return f;
  };
}
const FRAMES = new Map();
export function frame(w, h) {
  const key = `${w}x${h}`;
  if (!FRAMES.has(key)) FRAMES.set(key, new Frame(w, h));
  return FRAMES.get(key).clear();
}

/** Scale2x (EPX) : double un dessin en adoucissant les diagonales, sans inventer de couleur. */
function scale2x(rows) {
  const h = rows.length, w = rows[0].length;
  const at = (x, y) => (y < 0 || y >= h || x < 0 || x >= w ? '.' : rows[y][x]);
  const out = Array.from({ length: h * 2 }, () => new Array(w * 2));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    out[2 * y][2 * x] = C === A && C !== D && A !== B ? A : P;
    out[2 * y][2 * x + 1] = A === B && A !== C && B !== D ? B : P;
    out[2 * y + 1][2 * x] = D === C && D !== B && C !== A ? C : P;
    out[2 * y + 1][2 * x + 1] = B === D && B !== A && D !== C ? D : P;
  }
  return out;
}

/** Affine le contour extérieur (lettre 'o') : 2 pixels fins après agrandissement → 1 seul. */
function thinOutline(g) {
  const h = g.length, w = g[0].length;
  const at = (x, y) => (y < 0 || y >= h || x < 0 || x >= w ? '.' : g[y][x]);
  const out = g.map((r) => [...r]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x] !== 'o' || dirs.some(([dx, dy]) => at(x + dx, y + dy) === '.')) continue;
    for (const [dx, dy] of dirs) {
      const inside = at(x - dx, y - dy);
      if (at(x + dx, y + dy) === 'o' && at(x + 2 * dx, y + 2 * dy) === '.' && inside !== 'o' && inside !== '.') { out[y][x] = inside; break; }
    }
  }
  return out;
}

const FINE = new Map();
/** Dessin à lettres prêt pour la finesse S (agrandi, diagonales adoucies, contour fin), mis en cache. */
export function refine(rows) {
  const key = rows.join('\n');
  if (!FINE.has(key)) FINE.set(key, S === 2 ? thinOutline(scale2x(rows)) : rows.map((r) => [...r]));
  return FINE.get(key);
}

/** Pose un sprite à lettres (rôles) en (ox, oy) monde, avec une table lettre → [matière, ombre]. */
export function sprite(f, rows, ox, oy, map, depth) {
  const g = refine(rows), i0 = Math.round(ox * S), j0 = Math.round(oy * S);
  for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
    const c = g[j][i];
    if (c !== '.' && map[c]) f.px(i0 + i, j0 + j, map[c][0], map[c][1], depth);
  }
}

/** Ligne au pixel fin ; fn(i, j, k) reçoit les coordonnées fines et l'avancement 0 → 1. */
export function trace(x0, y0, x1, y1, fn) {
  const a = { x: x0 * S, y: y0 * S }, b = { x: x1 * S, y: y1 * S };
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
  let pi = null, pj = null;
  for (let k = 0; k <= n; k++) {
    const i = Math.round(a.x + ((b.x - a.x) * k) / n), j = Math.round(a.y + ((b.y - a.y) * k) / n);
    if (i !== pi || j !== pj) fn(i, j, k / n);
    pi = i; pj = j;
  }
}

/** Fil émissif d'un pixel fin (fil de pêche, amarre…). */
export function strand(f, x0, y0, x1, y1, color, depth) {
  trace(x0, y0, x1, y1, (i, j) => f.pxGlow(i, j, color, depth));
}

/**
 * Passe de lumière, au pixel fin : contre-jour lunaire (bord des silhouettes côté lune),
 * puis flammes (positions et rayons en unités monde), puis quantification tramée.
 * `out` est la vue Uint32 d'un ImageData de f.w × f.h.
 */
export function light(f, out, { lights = [], rim = 1 } = {}) {
  const { w, h, mat, shade, depth, emit } = f;
  const L = lights.map((l) => ({ x: l.x, y: l.y, p: l.power, k: 1 / (2 * l.radius * l.radius) }));
  for (let j = 0; j < h; j++) {
    const wy = (j + 0.5) / S, row = BAYER[j & 3], row2 = BAYER[(j + 2) & 3];
    for (let i = 0; i < w; i++) {
      const idx = j * w + i;
      const e = emit[idx];
      if (e) { out[idx] = e; continue; }
      const m = mat[idx], ramp = MAT_RAMPS[m], d = depth[idx];
      let s = shade[idx];
      // Contre-jour : le voisin côté lune est plus lointain → bord éclairé
      if (rim && m !== SKY && m !== OUT) {
        const n = i + rim, side = n < 0 || n >= w ? 9 : depth[idx + rim], up = n < 0 || n >= w || j === 0 ? 9 : depth[idx + rim - w];
        if (side > d || up > d) s += 1.1;
      }
      let q = Math.max(0, Math.min(3, Math.floor(s + row[i & 3] - 0.5)));
      if (ramp.length === 1) q = 0;
      else if (ramp.length < 4) q = Math.min(q, ramp.length - 1);
      // Flammes : seulement sur les plans proches et les matières qui ont des teintes chaudes
      if (ramp.length >= 6 && d <= 3 && L.length) {
        const wx = (i + 0.5) / S;
        let v = 0;
        for (const l of L) {
          const dx = wx - l.x, dy = (wy - l.y) * 1.6;
          // Les faces tournées vers la flamme prennent plus de lumière
          // (transition douce de part et d'autre de la flamme : pas de cassure verticale)
          const fl = l.p * Math.exp(-(dx * dx + dy * dy) * l.k) * (1 - 0.25 * Math.min(1, Math.max(0, dx / 6 + 0.5)));
          if (fl > v) v = fl;
        }
        // Lumière chaude : on garde le modelé (cernes, creux, plis restent un cran plus sombres)
        // Trame resserrée (0,14 au lieu de 0,3) : la bordure du halo reste nette au lieu de faire un damier
        if (v + row2[(i + 1) & 3] * 0.14 > 0.74) q = v > 0.9 && s + row[i & 3] > 1.7 ? 5 : s + row[i & 3] > 1.1 ? 4 : 3;
        else if (v + row[i & 3] * 0.14 > 0.42) q = Math.min(3, q + 1);
      }
      out[idx] = ramp[q];
    }
  }
}