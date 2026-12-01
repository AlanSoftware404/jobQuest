// ============================================================
// Décors procéduraux 64×32 : un par métier, animés par `t`.
// Aucun dessin à la main : formes simples + bruit à graine.
// ============================================================
import { character, stamp, rng } from './pixel.js';

export const W = 64;
export const H = 32;
const GROUND = 28; // ligne du sol (pieds du personnage)

const blank = (c = '.') => Array.from({ length: H }, () => Array(W).fill(c));
const rect = (g, x, y, w, h, c) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < W) g[j][i] = c;
};

function sky(g, t, seed) {
  rect(g, 0, 0, W, GROUND, 'l');
  // Nuages qui dérivent lentement
  const r = rng(seed);
  for (let n = 0; n < 2; n++) {
    const x = Math.floor((r() * W + t * 0.25) % (W + 12)) - 12;
    const y = 2 + Math.floor(r() * 6);
    rect(g, x + 1, y, 8, 1, 'L');
    rect(g, x, y + 1, 11, 2, 'L');
  }
}

const SCENES = {
  paysan(g, t) {
    sky(g, t, 11);
    rect(g, 0, GROUND - 6, W, H, 'n');
    // Sillons
    for (let y = GROUND - 5; y < H; y += 2) rect(g, 0, y, W, 1, 'N');
    // Épis de blé qui ondulent (2 états)
    for (let x = 26; x < 62; x += 4)
      for (let y = GROUND - 6; y < H; y += 4) {
        const sway = (Math.floor(t / 6) + x) % 2;
        rect(g, x + sway, y - 3, 1, 2, 'y');
        rect(g, x, y - 1, 1, 2, 'g');
      }
  },

  pecheur(g, t) {
    sky(g, t, 23);
    rect(g, 0, GROUND - 8, W, H, 'C');
    // Reflets de vagues animés
    const r = rng(5);
    for (let n = 0; n < 14; n++) {
      const y = GROUND - 7 + Math.floor(r() * 11);
      const x = Math.floor((r() * W + t * (0.3 + r() * 0.4)) % W);
      rect(g, x, y, 2 + Math.floor(r() * 3), 1, 'c');
    }
    // Ponton
    rect(g, 0, GROUND, 20, 1, 'n');
    rect(g, 0, GROUND + 1, 20, 1, 'N');
    for (let x = 2; x < 20; x += 6) rect(g, x, GROUND + 2, 2, H, 'N');
    // Ligne de pêche + bouchon qui flotte
    const bob = Math.floor(t / 8) % 2;
    rect(g, 23, 17, 1, GROUND - 17 - 4 + bob, 'w');
    rect(g, 23, GROUND - 4 + bob, 1, 1, 'r');
  },

  bucheron(g, t) {
    sky(g, t, 37);
    // Forêt en arrière-plan : sapins à graine
    const r = rng(9);
    for (let n = 0; n < 9; n++) {
      const x = Math.floor(r() * W), h = 8 + Math.floor(r() * 8);
      for (let j = 0; j < h; j++) {
        const half = Math.floor(j / 2) + 1;
        rect(g, x - half, GROUND - h - 1 + j, half * 2 + 1, 1, j % 3 === 2 ? 'G' : 'G');
      }
      rect(g, x, GROUND - 1, 1, 1, 'N');
    }
    // Sapins de premier plan plus clairs
    for (const x of [44, 56]) {
      for (let j = 0; j < 14; j++) {
        const half = Math.floor(j / 2.2) + 1;
        rect(g, x - half, GROUND - 16 + j, half * 2 + 1, 1, j % 4 === 3 ? 'G' : 'g');
      }
      rect(g, x - 1, GROUND - 2, 3, 2, 'N');
    }
    rect(g, 0, GROUND, W, H, 'g');
    rect(g, 0, GROUND + 1, W, H, 'G');
    // Souche + copeaux qui volent quand la hache frappe
    rect(g, 24, GROUND - 3, 6, 3, 'n');
    rect(g, 24, GROUND - 3, 6, 1, 'Y');
    if (Math.floor(t / 12) % 2 === 1) {
      rect(g, 31, GROUND - 6, 1, 1, 'Y');
      rect(g, 33, GROUND - 4, 1, 1, 'Y');
    }
  },

  mineur(g, t) {
    // Paroi de la mine : pierre + filons
    rect(g, 0, 0, W, H, 'A');
    const r = rng(77);
    for (let n = 0; n < 60; n++) rect(g, Math.floor(r() * W), Math.floor(r() * GROUND), 2, 1, 'k');
    for (let n = 0; n < 9; n++) {
      const x = 28 + Math.floor(r() * 34), y = 4 + Math.floor(r() * 18);
      const shine = (Math.floor(t / 10) + n) % 5 === 0;
      rect(g, x, y, 1, 1, shine ? 'w' : 'y');
      rect(g, x + 1, y + 1, 1, 1, 'Y');
    }
    // Étais en bois
    rect(g, 2, 0, 2, GROUND, 'n');
    rect(g, 2, 0, 24, 2, 'n');
    rect(g, 24, 0, 2, GROUND, 'n');
    // Lanterne qui vacille
    rect(g, 13, 2, 1, 2, 'k');
    rect(g, 12, 4, 3, 3, Math.floor(t / 5) % 3 ? 'y' : 'o');
    rect(g, 0, GROUND, W, H, 'a');
    rect(g, 0, GROUND + 1, W, H, 'A');
  },
};

/** Grille complète d'une scène : décor + personnage animé. */
export function scene(job, t = 0) {
  const g = blank();
  SCENES[job](g, t);
  const frame = Math.floor(t / 12) % 2; // le personnage travaille : 2 poses
  stamp(g, character(job, frame), 8, GROUND - 16);
  return g;
}
