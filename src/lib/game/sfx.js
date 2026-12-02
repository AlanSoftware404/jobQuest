// ============================================================
// Sons générés en direct (Web Audio) : aucun fichier.
// Prototype : pour la chute d'arbre, de vrais enregistrements (CC0) feront encore mieux,
// on pourra les brancher ici sans toucher au reste.
// ============================================================
const KEY = 'jobquest:muted';
let ctx = null, master = null, noiseBuf = null;
let muted = (() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } })();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Bruit filtré : type de filtre, fréquence (départ → fin), durée, volume, attaque. */
function noise({ type = 'bandpass', from = 1000, to = from, q = 1, dur = 0.1, vol = 0.3, attack = 0.002, delay = 0 }) {
  const a = audio(); if (!a || muted) return;
  const t = a.currentTime + delay;
  const src = a.createBufferSource(); src.buffer = noiseBuf;
  const flt = a.createBiquadFilter(); flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(from, t); flt.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt).connect(g).connect(master);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}

/** Oscillateur : forme, fréquence (départ → fin), durée, volume. */
function tone({ type = 'sine', from = 200, to = from, dur = 0.1, vol = 0.3, delay = 0 }) {
  const a = audio(); if (!a || muted) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

const vary = (x, amount = 0.08) => x * (1 + (Math.random() - 0.5) * 2 * amount);

export const sfx = {
  /** Coup de hache : claquement boisé + petit coup sourd ; plus aigu à mesure que l'arbre faiblit (0 → 1). */
  hit(progress = 0) {
    const p = 1 + progress * 0.55;
    noise({ from: vary(1900 * p), to: vary(900 * p), q: 3, dur: 0.07, vol: 0.55 });
    noise({ type: 'highpass', from: 4000, dur: 0.025, vol: 0.18 });
    tone({ from: vary(170 * p), to: 70, dur: 0.09, vol: 0.45 });
  },
  /** Coup final : craquement sec qui se déchire, puis grincement du tronc qui cède. */
  crack(rare = false) {
    noise({ type: 'highpass', from: 2500, to: 1200, dur: 0.05, vol: 0.7 });
    for (let k = 0; k < 6; k++) noise({ type: 'bandpass', from: vary(2400, 0.3), q: 6, dur: 0.03, vol: 0.35, delay: 0.03 + k * 0.035 + Math.random() * 0.02 });
    tone({ type: 'sawtooth', from: rare ? 150 : 190, to: 70, dur: 0.45, vol: 0.06, delay: 0.08 });
  },
  /** Bascule : souffle des branches qui fend l'air. */
  whoosh(ms = 520) {
    noise({ type: 'bandpass', from: 300, to: 1600, q: 0.8, dur: ms / 1000, vol: 0.22, attack: ms / 1600 });
  },
  /** L'arbre touche le sol : impact grave + bruissement des feuilles. */
  thud(rare = false) {
    tone({ from: rare ? 75 : 95, to: 32, dur: rare ? 0.6 : 0.42, vol: 0.9 });
    noise({ type: 'lowpass', from: 500, to: 80, dur: 0.35, vol: 0.7 });
    noise({ type: 'highpass', from: 3000, to: 5000, dur: rare ? 0.9 : 0.55, vol: 0.12, attack: 0.03, delay: 0.04 });
  },
  /** Trouvaille rare : petit carillon montant. */
  chime() {
    [784, 988, 1319, 1568].forEach((f, k) => tone({ type: 'triangle', from: f, dur: 0.35, vol: 0.18, delay: 0.05 + k * 0.08 }));
  },
  /** Coup net : un « ting » métallique par-dessus le coup. */
  crit() {
    tone({ type: 'triangle', from: 1760, to: 1500, dur: 0.18, vol: 0.12 });
    noise({ type: 'highpass', from: 6000, dur: 0.05, vol: 0.12 });
  },
  /** Trouvaille (résine) : deux notes douces. */
  find() {
    tone({ type: 'sine', from: 880, dur: 0.12, vol: 0.14 });
    tone({ type: 'sine', from: 1320, dur: 0.2, vol: 0.12, delay: 0.09 });
  },
  /** Niveau ordinaire : petite note montante. */
  level() {
    tone({ type: 'triangle', from: 660, to: 990, dur: 0.18, vol: 0.12 });
  },
  /** Palier / outil forgé : petite fanfare. */
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, k) => tone({ type: k < 4 ? 'square' : 'triangle', from: f, dur: k === 5 ? 0.45 : 0.13, vol: 0.07, delay: k * 0.09 }));
  },
  /** Frénésie : montée rapide + souffle de flamme. */
  frenzy() {
    [392, 523, 659, 784, 1047].forEach((f, k) => tone({ type: 'sawtooth', from: f, dur: 0.1, vol: 0.05, delay: k * 0.05 }));
    noise({ type: 'bandpass', from: 400, to: 2400, q: 0.7, dur: 0.6, vol: 0.25, attack: 0.15 });
  },
  /** Pièce du marchand. */
  coin() {
    tone({ type: 'square', from: 1318, dur: 0.06, vol: 0.05 });
    tone({ type: 'square', from: 1760, dur: 0.12, vol: 0.05, delay: 0.06 });
  },
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* tant pis */ }
    return muted;
  },
};
