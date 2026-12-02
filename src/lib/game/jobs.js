// ============================================================
// Les 4 métiers : textes, rangs, outils, ressources.
// Toutes les règles chiffrées du jeu sont regroupées en bas du fichier.
// ============================================================

export const JOBS = [
  {
    id: 'bucheron',
    name: 'Bûcheron',
    verb: 'Abattre',
    icon: 'axe',
    place: 'Clairière de Brumevieille',
    ranks: ['Apprenti des bois', 'Valet de coupe', 'Compagnon bûcheron', 'Maître forestier', 'Seigneur des futaies'],
    res: { icon: 'log', label: 'Bûches' },
    by: { icon: 'plank', label: 'Planches' },
    tools: [
      { name: 'Hache de silex', desc: 'Le premier outil du bûcheron', icon: 'axe' },
      { name: 'Hache de fer forgé', desc: 'Double la production', icon: 'axe2', cost: 120 },
      { name: 'Scie de long', desc: 'Débloque les planches', icon: 'saw', cost: 500 },
    ],
  },
  {
    id: 'paysan',
    name: 'Paysan',
    verb: 'Moissonner',
    icon: 'scythe',
    place: 'Champs de Hautevent',
    ranks: ['Glaneur des sillons', 'Valet de ferme', 'Compagnon laboureur', 'Maître moissonneur', 'Seigneur des blés'],
    res: { icon: 'sheaf', label: 'Gerbes' },
    by: { icon: 'flour', label: 'Sacs de farine' },
    tools: [
      { name: 'Faucille de bronze', desc: 'Le premier outil du paysan', icon: 'sickle' },
      { name: 'Faux d’acier', desc: 'Double la production', icon: 'scythe', cost: 120 },
      { name: 'Meule à bras', desc: 'Débloque la farine', icon: 'quern', cost: 500 },
    ],
  },
  {
    id: 'pecheur',
    name: 'Pêcheur',
    verb: 'Pêcher',
    icon: 'rod',
    place: 'Rive du Lac Morne',
    ranks: ['Mousse des berges', 'Valet de pêche', 'Compagnon pêcheur', 'Maître des filets', 'Seigneur des eaux'],
    res: { icon: 'fish', label: 'Poissons' },
    by: { icon: 'eel', label: 'Anguilles' },
    tools: [
      { name: 'Ligne de crin', desc: 'Le premier outil du pêcheur', icon: 'hook' },
      { name: 'Canne de frêne', desc: 'Double la production', icon: 'rod', cost: 120 },
      { name: 'Nasse d’osier', desc: 'Débloque les anguilles', icon: 'trap', cost: 500 },
    ],
  },
  {
    id: 'mineur',
    name: 'Mineur',
    verb: 'Piocher',
    icon: 'pick',
    place: 'Mine de Roche-Grise',
    ranks: ['Trieur de cailloux', 'Valet de galerie', 'Compagnon mineur', 'Maître des filons', 'Seigneur des profondeurs'],
    res: { icon: 'ore', label: 'Minerai' },
    by: { icon: 'ingot', label: 'Lingots' },
    tools: [
      { name: 'Pioche de bronze', desc: 'Le premier outil du mineur', icon: 'pick' },
      { name: 'Pioche d’acier', desc: 'Double la production', icon: 'pick2', cost: 120 },
      { name: 'Creuset d’argile', desc: 'Débloque les lingots', icon: 'crucible', cost: 500 },
    ],
  },
];

export const JOB = Object.fromEntries(JOBS.map((j) => [j.id, j]));

// ---------- Règles ----------
export const RULES = {
  interval: 2400, // ms entre deux gestes automatiques au niveau 1
  speedup: 0.97, // chaque niveau rend le geste 3 % plus rapide…
  minInterval: 900, // …sans descendre sous ce délai
  xpPerWork: 3,
  manualBonus: 2, // un geste à la main rapporte double
  sell: { every: 7, price: 3 }, // le marchand achète 7 unités pour 3 deniers
  by: { every: 4, price: 2 }, // 1 sous-produit pour 4 unités, vendu 2 deniers
};

export const xpFor = (lvl) => Math.floor(10 * 1.35 ** (lvl - 1));
export const intervalFor = (lvl) => Math.max(RULES.minInterval, RULES.interval * RULES.speedup ** (lvl - 1));
/** Unités produites par geste : ×2 avec le 2e outil. */
export const yieldFor = (tier, manual = false) => (tier >= 2 ? 2 : 1) * (manual ? RULES.manualBonus : 1);
/** Production automatique par seconde (le travail se fait seul, un geste par intervalle). */
export const rateFor = (p) => yieldFor(p.tier) / (intervalFor(p.lvl) / 1000);
export const rankFor = (job, lvl) => job.ranks[Math.min(job.ranks.length - 1, Math.floor((lvl - 1) / 3))];

export const fmt = (n) => n.toLocaleString('fr-FR');
export const fmtRate = (n) => n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Nombre court pour les cases de la besace : 1,2k, 34k… */
export const short = (n) => (n >= 1e4 ? `${Math.floor(n / 1e3)}k` : n >= 1e3 ? `${fmtRate(Math.floor(n / 100) / 10)}k` : String(n));

/**
 * Prochain objectif affiché au joueur, toujours un seul à la fois :
 * d'abord l'outil suivant (en deniers), puis, une fois tous les outils acquis, le rang suivant (en maîtrise).
 */
export function nextGoal(job, p, coins) {
  const tool = job.tools[p.tier];
  if (tool) return { kind: 'tool', k: p.tier, icon: tool.icon, label: tool.name, have: Math.min(coins, tool.cost), need: tool.cost, ready: coins >= tool.cost, unit: '✦' };
  const nextRankLvl = (Math.floor((p.lvl - 1) / 3) + 1) * 3 + 1;
  const rank = job.ranks[Math.min(job.ranks.length - 1, Math.floor((nextRankLvl - 1) / 3))];
  return { kind: 'rank', icon: job.icon, label: `${rank} (niv. ${nextRankLvl})`, have: p.xp, need: xpFor(p.lvl), ready: false, unit: 'xp' };
}
