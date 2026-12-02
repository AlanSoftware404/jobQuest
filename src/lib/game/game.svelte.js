// ============================================================
// État du jeu (réactif), boucle idle et sauvegarde locale.
// Les 4 métiers travaillent en continu ; seul celui affiché est animé.
// ============================================================
import { untrack } from 'svelte';
import { JOBS, JOB, RULES, xpFor, intervalFor, yieldFor } from './jobs.js';
import { SCENES, newView } from './scenes/index.js';
import { gesture, pose } from './heroes.js';

const KEY = 'jobquest:v1';

const freshJob = () => ({ lvl: 1, xp: 0, stock: 0, by: 0, tier: 1, pending: 0, byPending: 0 });
const fresh = () => ({
  active: JOBS[0].id,
  coins: 0,
  jobs: Object.fromEntries(JOBS.map((j) => [j.id, freshJob()])),
});

/** Relit la sauvegarde en la complétant avec les valeurs par défaut (nouveaux champs, nouveaux métiers). */
function load() {
  const base = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!saved) return base;
    for (const id of Object.keys(base.jobs)) {
      const p = saved.jobs?.[id] ?? {};
      for (const k of Object.keys(base.jobs[id])) if (Number.isFinite(p[k])) base.jobs[id][k] = p[k];
    }
    return { ...base, active: JOB[saved.active] ? saved.active : base.active, coins: Number(saved.coins) || 0 };
  } catch {
    return base;
  }
}

export const game = $state(load());

/** Vues des scènes (pose, particules) : changent 11 fois par seconde, donc hors du réactif. */
export const views = Object.fromEntries(JOBS.map((j) => [j.id, newView()]));

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify($state.snapshot(game))); } catch { /* stockage indisponible : tant pis */ }
}

// Événements de récolte et d'achat, pour les effets à l'écran (chiffres qui s'envolent, bannières…)
const listeners = new Set();
/** fn({ type: 'harvest' | 'sell' | 'buy', id, n, manual, lvl, coins, tool }) ; renvoie la fonction de désabonnement. */
export function onEvent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const emit = (e) => listeners.forEach((fn) => fn(e));

/** Un geste de travail : production, ventes au marchand, maîtrise. */
function work(id, manual) {
  const p = game.jobs[id];
  const n = yieldFor(p.tier, manual);
  p.stock += n;
  p.pending += n;
  let sold = 0;
  while (p.pending >= RULES.sell.every) { p.pending -= RULES.sell.every; game.coins += RULES.sell.price; sold += RULES.sell.price; }
  if (p.tier >= 3) {
    p.byPending += n;
    while (p.byPending >= RULES.by.every) { p.byPending -= RULES.by.every; p.by++; game.coins += RULES.by.price; sold += RULES.by.price; }
  }
  p.xp += RULES.xpPerWork;
  let lvl = null;
  while (p.xp >= xpFor(p.lvl)) {
    p.xp -= xpFor(p.lvl);
    lvl = ++p.lvl;
  }
  emit({ type: 'harvest', id, n, manual, lvl });
  if (sold) emit({ type: 'sell', id, coins: sold });
}

/**
 * Geste animé du métier affiché : le fer touche au moment `impact` du geste, et on peut relancer
 * dès `lock` ; le nouveau geste repart alors de la pose courante (retour au repos interrompu).
 */
export function strike(manual = false) {
  const id = game.active, v = views[id], g = gesture(id);
  const now = performance.now();
  const ms = v.start == null ? Infinity : now - v.start;
  if (ms < g.lock) return false;
  v.from = ms < g.keys[g.keys.length - 1][0] ? pose(id, ms, v.from) : null;
  v.start = now;
  v.ms = 0;
  setTimeout(() => {
    SCENES[id].impact(v);
    work(id, manual);
  }, g.impact);
  return true;
}

export function select(id) {
  game.active = id;
}

/** Achète l'outil k du métier : il faut avoir les précédents et assez de deniers. */
export function buy(id, k) {
  const p = game.jobs[id], tool = JOB[id].tools[k];
  if (k !== p.tier || !tool || game.coins < tool.cost) return;
  game.coins -= tool.cost;
  p.tier = k + 1;
  emit({ type: 'buy', id, tool });
}

/** Lance la boucle idle (10 tours par seconde). Renvoie la fonction d'arrêt. */
export function start() {
  return untrack(() => {
    let last = performance.now(), savedAt = last;
    const timers = Object.fromEntries(JOBS.map((j) => [j.id, 0]));
    const loop = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, 60_000); // onglet en arrière-plan : on rattrape, dans une limite
      last = now;
      for (const job of JOBS) {
        const every = intervalFor(game.jobs[job.id].lvl);
        timers[job.id] += dt;
        const due = Math.floor(timers[job.id] / every);
        if (!due) continue;
        for (let k = 1; k < due; k++) work(job.id, false);
        timers[job.id] -= (due - 1) * every;
        if (job.id !== game.active || document.hidden) work(job.id, false);
        else if (!strike(false)) continue; // geste déjà en cours : on réessaie au prochain tour
        timers[job.id] -= every;
      }
      if (now - savedAt > 5000) { savedAt = now; save(); }
    }, 100);
    const onHide = () => document.hidden && save();
    document.addEventListener('visibilitychange', onHide);
    addEventListener('pagehide', save);
    return () => {
      clearInterval(loop);
      document.removeEventListener('visibilitychange', onHide);
      removeEventListener('pagehide', save);
      save();
    };
  });
}
