// ============================================================
// État du jeu (réactif), boucle idle et sauvegarde locale.
// Les 4 métiers travaillent en continu ; seul celui affiché est animé.
// ============================================================
import { untrack } from 'svelte';
import { JOBS, JOB, RULES, TREE, xpFor, intervalFor, yieldFor, critFor, critMultFor, hitFor, logsFor, resinChanceFor, rareChanceFor, frenzyMsFor, elanDecayFor, rank, canLearn, unlockAt, canPay, newTree } from './jobs.js';
import { SCENES, newView } from './scenes/index.js';
import { gesture, pose } from './heroes.js';

const KEY = 'jobquest:v1';
/** Travail automatique des métiers. Coupé pendant qu'on peaufine la récolte à la main du bûcheron. */
const IDLE = false;

const freshJob = () => ({ lvl: 1, xp: 0, stock: 0, by: 0, tier: 1, pending: 0, byPending: 0, rare: 0, resin: 0, dry: 0, elan: 0, skills: {} });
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
      if (p.skills && typeof p.skills === 'object') for (const [k, v] of Object.entries(p.skills)) if (Number.isFinite(v)) base.jobs[id].skills[k] = v;
    }
    return { ...base, active: JOB[saved.active]?.mode === 'tree' ? saved.active : base.active, coins: Number(saved.coins) || 0 };
  } catch {
    return base;
  }
}

export const game = $state(load());
// Métiers « arbre » : un arbre debout dès le départ (il n'est pas sauvegardé, on en fait pousser un neuf)
for (const j of JOBS) if (j.mode === 'tree') { const q = game.jobs[j.id]; q.tree = newTree(q.lvl, q.dry >= RULES.pity, rareChanceFor(q)); q.elan = 0; q.frenzyUntil = 0; }
/** La Frénésie est-elle en cours pour ce métier ? */
export const inFrenzy = (id) => (game.jobs[id].frenzyUntil ?? 0) > performance.now();
let lastHit = 0;

/** Vues des scènes (pose, particules) : changent 11 fois par seconde, donc hors du réactif. */
export const views = Object.fromEntries(JOBS.map((j) => [j.id, newView()]));

let resetting = false;
export function save() {
  if (resetting) return; // sinon la sauvegarde de fermeture de page réécrirait la partie effacée
  try { localStorage.setItem(KEY, JSON.stringify($state.snapshot(game))); } catch { /* stockage indisponible : tant pis */ }
}

/** Efface toute la progression (et l'invitation du premier clic), puis recharge la page. */
export function reset() {
  resetting = true;
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('jobquest:') && k !== 'jobquest:muted') localStorage.removeItem(k);
  } catch { /* tant pis */ }
  location.reload();
}

// Événements de récolte et d'achat, pour les effets à l'écran (chiffres qui s'envolent, bannières…)
const listeners = new Set();
/** fn({ type: 'harvest' | 'hit' | 'fell' | 'level' | 'sell' | 'buy', id, … }) ; renvoie la fonction de désabonnement. */
export function onEvent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const emit = (e) => listeners.forEach((fn) => fn(e));

/** Ajoute n unités au stock ; le marchand en achète une partie. Renvoie les deniers gagnés. */
function gain(p, n) {
  p.stock += n;
  p.pending += n;
  let sold = 0;
  while (p.pending >= RULES.sell.every) { p.pending -= RULES.sell.every; game.coins += RULES.sell.price; sold += RULES.sell.price; }
  if (p.tier >= 3) {
    p.byPending += n;
    while (p.byPending >= RULES.by.every) { p.byPending -= RULES.by.every; p.by++; game.coins += RULES.by.price; sold += RULES.by.price; }
  }
  return sold;
}

/** Ajoute de la maîtrise ; renvoie le nouveau niveau s'il y en a un. */
function learn(p, xp) {
  p.xp += xp;
  let lvl = null;
  while (p.xp >= xpFor(p.lvl)) {
    p.xp -= xpFor(p.lvl);
    lvl = ++p.lvl;
  }
  return lvl;
}

/** Un geste de travail : production, ventes au marchand, maîtrise. */
function work(id, manual) {
  const p = game.jobs[id];
  const n = yieldFor(p.tier, manual);
  const sold = gain(p, n);
  const lvl = learn(p, RULES.xpPerWork);
  emit({ type: 'harvest', id, n, manual, lvl });
  if (sold) emit({ type: 'sell', id, coins: sold });
}

/** Annonce les niveaux gagnés : palier (un outil se débloque) ou simple niveau (bonus de coup net). */
function announce(id, from, to) {
  const job = JOB[id];
  for (let l = from + 1; l <= to; l++) emit({ type: 'level', id, lvl: l, unlock: job.mode === 'tree' ? unlockAt(job, l) : null, talent: !!job.talents });
}

/**
 * Un coup de hache sur l'arbre : il perd des PV (double sur un coup net). Au dernier, il tombe :
 * gel d'image (hit-stop), bascule, puis les bûches et parfois une trouvaille. Un nouvel arbre pousse peu après.
 */
function chop(id) {
  const p = game.jobs[id], tr = p.tree, job = JOB[id];
  if (!tr || tr.fellAt) return;
  const now = performance.now();
  const crit = Math.random() < critFor(p);
  const frenzy = inFrenzy(id);
  const dmg = Math.min(tr.hp, hitFor(job, p) * (crit ? critMultFor(p) : 1) * (frenzy ? RULES.frenzyDmg : 1));
  tr.hp -= dmg;
  tr.hitAt = now;
  lastHit = now;
  addElan(id, RULES.elanPerHit);
  const before = p.lvl;
  learn(p, RULES.xpPerHit);
  emit({ type: 'hit', id, dmg, crit, hp: tr.hp, max: tr.max, rare: tr.rare });
  if (tr.hp > 0) return announce(id, before, p.lvl);

  const sp = TREE[tr.id];
  const stop = RULES.hitStop * (tr.rare ? 2 : 1);
  tr.fellAt = now + stop;
  const n = logsFor(sp, p, tr.rare);
  addElan(id, RULES.elanPerTree);
  lastHit = now + stop + RULES.regrowMs; // la chute et la repousse ne comptent pas comme une pause
  p.stock += n; // les bûches restent au joueur : elles paient la forge
  if (tr.rare) { p.rare++; p.dry = 0; } else p.dry++;
  const resin = Math.random() < resinChanceFor(p);
  if (resin) p.resin++;
  learn(p, tr.max);
  emit({ type: 'fell', id, n, rare: tr.rare, resin, tree: sp, stop, fallMs: RULES.fallMs });
  // Les niveaux tombent avec l'arbre (au moment de l'impact au sol, pas avant)
  setTimeout(() => announce(id, before, p.lvl), stop + RULES.fallMs + 150);
  setTimeout(() => { p.tree = newTree(p.lvl, p.dry >= RULES.pity, rareChanceFor(p)); }, stop + RULES.regrowMs);
}

/** Remplit la jauge d'élan (si le talent Frénésie est pris) ; pleine, elle déclenche la Frénésie. */
function addElan(id, n) {
  const p = game.jobs[id];
  if (!rank(p, 'frenesie') || inFrenzy(id)) return;
  p.elan = Math.min(RULES.elanMax, p.elan + n);
  if (p.elan >= RULES.elanMax) {
    p.elan = 0;
    p.frenzyUntil = performance.now() + frenzyMsFor(p);
    emit({ type: 'frenzy', id, ms: frenzyMsFor(p) });
    setTimeout(() => emit({ type: 'frenzy-end', id }), frenzyMsFor(p));
  }
}

/** Prend un rang dans un talent, s'il reste des points et que le prérequis est rempli. */
export function learnTalent(id, key) {
  const p = game.jobs[id], t = JOB[id].talents?.find((x) => x.key === key);
  if (!t || !canLearn(p, t)) return;
  p.skills[key] = rank(p, key) + 1;
  emit({ type: 'talent', id, talent: t, rank: p.skills[key] });
  save();
}

let queued = null;
export function strike(manual = false) {
  const id = game.active, v = views[id], g0 = gesture(id), sp = (JOB[id].speed ?? 1) * (inFrenzy(id) ? RULES.frenzySpeed : 1);
  v.speed = sp; // le rendu joue le geste à la même vitesse
  // Geste accéléré : mêmes poses clés, joué plus vite (le rendu applique le même facteur)
  const g = { ...g0, lock: g0.lock / sp, impact: g0.impact / sp };
  const now = performance.now();
  const ms = v.start == null ? Infinity : now - v.start;
  const treeMode = JOB[id].mode === 'tree';
  if (treeMode && (game.jobs[id].tree?.fellAt || !game.jobs[id].tree)) return false; // l'arbre tombe : on attend le suivant
  if (ms < g.lock) {
    // Un clic trop tôt n'est pas perdu : il part dès que le geste le permet (le jeu reste réactif)
    if (manual && !queued) queued = setTimeout(() => { queued = null; strike(true); }, g.lock - ms + 5);
    return false;
  }
  v.from = ms * sp < g.keys[g.keys.length - 1][0] ? pose(id, ms * sp, v.from) : null;
  v.start = now;
  v.ms = 0;
  setTimeout(() => {
    SCENES[id].impact(v);
    if (treeMode) chop(id);
    else work(id, manual);
  }, g.impact);
  return true;
}

export function select(id) {
  game.active = id;
}

/** Achète l'outil k du métier : il faut avoir les précédents et assez de deniers. */
export function buy(id, k) {
  const job = JOB[id];
  if (job.mode === 'tree') return forge(id, k);
  const p = game.jobs[id], tool = job.tools[k];
  if (k !== p.tier || !tool || game.coins < tool.cost) return;
  game.coins -= tool.cost;
  p.tier = k + 1;
  emit({ type: 'buy', id, tool });
}

/** Forge : l'outil k, s'il est débloqué par le niveau et qu'on a toutes les ressources de sa recette. */
function forge(id, k) {
  const p = game.jobs[id], tool = JOB[id].tools[k];
  if (k !== p.tier || !tool || p.lvl < tool.lvl || !canPay(p, tool.cost)) return;
  for (const [key, v] of Object.entries(tool.cost)) p[key] -= v;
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
      // L'élan retombe quand on arrête de frapper (après un court répit)
      for (const job of JOBS) {
        const q = game.jobs[job.id];
        if (job.mode === 'tree' && q.elan > 0 && !inFrenzy(job.id) && now - lastHit > RULES.elanGrace)
          q.elan = Math.max(0, q.elan - (elanDecayFor(q) * dt) / 1000);
      }
      for (const job of JOBS) {
        if (!IDLE || job.mode === 'tree') continue; // pas d'automatisation pour l'instant : elle viendra plus tard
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
