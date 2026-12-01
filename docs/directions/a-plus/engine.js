// ============================================================
// Moteur d'éclairage pixel : chaque pixel = { matière, ombre, profondeur }.
// Les couleurs viennent de "rampes" par matière (sombre → clair),
// plus 2 teintes chaudes utilisées quand le feu éclaire le pixel.
// Résultat : lumière de lune en contre-jour + halo du feu, calculés, pas dessinés.
// ============================================================

export const RAMPS = {
  out: ['#0a0807'],
  sky: ['#0a0c15', '#10142a', '#171d36', '#212945'],
  star: ['#7a7668', '#d8d2b8', '#fffbe6'],
  moon: ['#6e6a5c', '#b0a98e', '#d9d0b0', '#f2ead0'],
  mtn: ['#0d1019', '#131826', '#1a2031', '#252d42'],
  fog: ['#1a1f2c', '#232a3a', '#2d3547', '#394256'],
  pineFar: ['#0a100e', '#0f1814', '#15211b', '#1d2c24'],
  pine: ['#090e0b', '#111c16', '#19291f', '#25392b', '#4a3e1c', '#7d6428'],
  bark: ['#0f0b08', '#1c140e', '#2a1e15', '#3a2b1f', '#6a3f1f', '#a6652b'],
  ground: ['#0c0a08', '#15120d', '#1f1a13', '#2b241a', '#5c3a1c', '#935c27'],
  grass: ['#0c110b', '#141d12', '#1e2b1a', '#2b3d24', '#5f5a22', '#9c8c36'],
  stone: ['#101013', '#1a1a1f', '#27272e', '#383843', '#6a4a34', '#a87452'],
  skin: ['#2e1c13', '#5e3a2a', '#8f604a', '#b88a6e', '#d48c5a', '#f2b47c'],
  hair: ['#0f0a07', '#1c130d', '#2a1d14', '#3b2b1d', '#6a3e1e', '#965a2a'],
  cloth: ['#1a0a09', '#30130e', '#4a1d16', '#652b21', '#9c3b1e', '#d0602c'],
  leather: ['#100b08', '#1d140e', '#2b1e15', '#3c2a1d', '#6a3e1e', '#9e5e2d'],
  metal: ['#16181d', '#353943', '#646a78', '#a1a7b4', '#c99262', '#f4cf98'],
  wood: ['#17100b', '#2e2018', '#493424', '#644932', '#a6692f', '#e39d4c'],
  ring: ['#2a1d12', '#4f3826', '#6e5236', '#8d6c48', '#c48a42', '#f0bd6a'],
  fire: ['#4a1408', '#9c3410', '#dc6a1e', '#f4ac34', '#fff2b0'],
  eye: ['#5a4a10', '#e8c84a'],
  fly: ['#4a5a20', '#c8e870'],
};

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
export const bayer = (x, y) => BAYER[y & 3][x & 3];

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export class Frame {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.mat = new Array(w * h).fill('sky');
    this.shade = new Float32Array(w * h);
    this.depth = new Uint8Array(w * h).fill(9);
    this.emit = new Array(w * h).fill(null); // pixels qui émettent leur propre couleur (feu, yeux, étoiles)
  }
  put(x, y, mat, shade, depth) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.mat[i] = mat; this.shade[i] = shade; this.depth[i] = depth; this.emit[i] = null;
  }
  glow(x, y, color, depth = 0) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.emit[i] = color; this.depth[i] = depth;
  }
  depthAt(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 9 : this.depth[y * this.w + x];
  }
}

/**
 * Passe de lumière : contre-jour lunaire (bord droit des silhouettes),
 * puis lumière du feu (rayon + vacillement), puis quantification tramée.
 */
export function light(f, ctx, scale, fire) {
  const { w, h } = f;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let color = f.emit[i];
      if (!color) {
        const mat = f.mat[i];
        const ramp = RAMPS[mat];
        const d = f.depth[i];
        let s = f.shade[i];
        // Contre-jour : le voisin de droite (ou du dessus) est plus lointain → bord éclairé par la lune
        if (mat !== 'sky' && mat !== 'out' && (f.depthAt(x + 1, y) > d || f.depthAt(x + 1, y - 1) > d)) s += 1.1;
        let q = Math.max(0, Math.min(3, Math.floor(s + bayer(x, y) - 0.5)));
        if (ramp.length === 1) q = 0;
        else if (ramp.length < 4) q = Math.min(q, ramp.length - 1);
        // Lumière du feu : seulement sur les plans proches et les matières qui ont des teintes chaudes
        if (fire && ramp.length >= 6 && d <= 3) {
          const dx = x - fire.x, dy = (y - fire.y) * 1.6;
          const fl = fire.power * Math.exp(-(dx * dx + dy * dy) / (2 * fire.radius * fire.radius));
          // Les faces tournées vers le feu prennent plus de lumière
          const facing = Math.sign(dx) === Math.sign(-1) ? 1 : 0.75;
          const v = fl * facing;
          if (v + bayer(x + 1, y + 2) * 0.3 > 0.72) q = v > 0.9 ? 5 : 4;
          else if (v + bayer(x, y) * 0.3 > 0.4) q = Math.min(3, q + 1);
        }
        color = ramp[q];
      }
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}
