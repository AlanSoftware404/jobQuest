// ============================================================
// Les 4 métiers : textes, rangs, outils, ressources.
// Toutes les règles chiffrées du jeu sont regroupées en bas du fichier.
// ============================================================

export const JOBS = [
  {
    id: 'bucheron',
    name: 'Bûcheron',
    mode: 'tree', // pas de travail automatique : on abat des arbres à la main, coup par coup
    speed: 1.6, // geste accéléré : le clic suivant part vite, le jeu reste réactif
    verb: 'Abattre',
    icon: 'axe@flint',
    place: 'Clairière de Brumevieille',
    ranks: ['Apprenti des bois', 'Valet de coupe', 'Compagnon bûcheron', 'Maître forestier', 'Seigneur des futaies'],
    res: { icon: 'log@birch', label: 'Bûches de bouleau', short: 'bûches' },
    by: { icon: 'plank', label: 'Planches' },
    // Inventaire propre au métier : ce que la forge réclame
    items: [
      { key: 'stock', icon: 'log@birch', label: 'Bûches de bouleau', one: 'Bûche de bouleau', short: 'bûches' },
      { key: 'resin', icon: 'resin', label: 'Résine', short: 'résine', hint: '12 % des arbres' },
      { key: 'rare', icon: 'bark@silver', label: 'Écorce d’argent', short: 'écorce', hint: 'sur un bouleau d’argent' },
    ],
    // Talents : 1 point par niveau gagné. Même modèle pour tous les métiers (Puissance, Rendement, Flair, Élan),
    // seul l'habillage change. `req` = talent requis (et son rang minimum).
    talents: [
      { key: 'bras', icon: 'axe@iron', at: [80, 290], branch: 'puissance', name: 'Bras solide', desc: '+1 dégât par coup', max: 3 },
      { key: 'oeil', icon: 'eye', at: [190, 290], branch: 'puissance', name: 'Œil du bûcheron', desc: '+4 % de coup net', max: 5 },
      { key: 'puissant', icon: 'axe2@silver', at: [190, 150], branch: 'puissance', name: 'Coup puissant', desc: 'Coup net ×3 au lieu de ×2', max: 1, req: ['oeil', 2] },
      { key: 'debitage', icon: 'log@birch', at: [330, 250], branch: 'rendement', name: 'Débitage', desc: '+1 bûche par arbre', max: 3 },
      { key: 'resinier', icon: 'resin', at: [470, 290], branch: 'flair', name: 'Résinier', desc: '+6 % de résine', max: 3 },
      { key: 'argent', icon: 'bark@silver', at: [470, 150], branch: 'flair', name: 'Œil d’argent', desc: '+1 % d’arbres rares', max: 2, req: ['resinier', 1] },
      { key: 'frenesie', icon: 'flame', at: [660, 290], branch: 'elan', name: 'Frénésie', desc: 'Jauge d’élan : pleine, dégâts ×2 et coups plus rapides', max: 1 },
      { key: 'souffle', icon: 'wind', at: [600, 150], branch: 'elan', name: 'Souffle', desc: 'L’élan retombe 30 % moins vite', max: 2, req: ['frenesie', 1] },
      { key: 'ferveur', icon: 'flame@hot', at: [720, 150], branch: 'elan', name: 'Ferveur', desc: '+2 s de Frénésie', max: 2, req: ['frenesie', 1] },
    ],
    frenzy: { name: 'Frénésie', gauge: 'Élan' },
    // Forge : chaque outil se débloque à un niveau, puis se fabrique avec des ressources (équilibré au simulateur)
    tools: [
      { name: 'Hache de silex', metal: 'flint', desc: '1 dégât par coup', icon: 'axe@flint', lvl: 1, dmg: 1, cost: {} },
      { name: 'Hache de cuivre', metal: 'copper', desc: '2 dégâts par coup', icon: 'axe@copper', lvl: 3, dmg: 2, cost: { stock: 15 } },
      { name: 'Hache de bronze', metal: 'bronze', desc: '3 dégâts par coup', icon: 'axe@bronze', lvl: 6, dmg: 3, cost: { stock: 45, resin: 2 } },
      { name: 'Hache de fer', metal: 'metal', desc: '5 dégâts par coup', icon: 'axe2@iron', lvl: 10, dmg: 5, cost: { stock: 120, resin: 6 } },
      { name: 'Hache d’argent', metal: 'argent', desc: '8 dégâts par coup', icon: 'axe2@silver', lvl: 15, dmg: 8, cost: { stock: 300, resin: 12, rare: 1 } },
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
  rareChance: 0.01, // chaque arbre a 1 % de chances d'être une variante rare…
  pity: 100, // …et au plus tard le 100e arbre sans rare en est un (pas de malchance sans fin)
  resinChance: 0.12, // trouvaille : résine sur 12 % des arbres abattus
  critBase: 0.05, // coup net : 5 % de chances (le talent « Œil » en ajoute)
  critMult: 2,
  // Élan → Frénésie
  elanPerHit: 1, elanPerTree: 3, elanMax: 100, // environ 25 s de frappe continue pour la remplir
  elanDecay: 8, // points perdus par seconde quand on ne frappe plus…
  elanGrace: 900, // …après ce délai (ms) sans coup
  frenzyMs: 5000, frenzyDmg: 2, frenzySpeed: 1.4,
  rareLogs: 3, // un arbre rare donne 3 fois plus de bûches, plus sa ressource rare
  xpPerHit: 1, // chaque coup donne un peu de maîtrise, l'arbre abattu en donne autant que ses PV
  hitStop: 80, // gel de l'image au coup final (ms) ; doublé pour un arbre rare
  fallMs: 520, // durée de la bascule
  regrowMs: 1100, // délai avant le nouvel arbre (la chute sert de respiration)
};

/**
 * Essences d'arbres : chaque palier de niveau en débloque une nouvelle, plus dure et plus généreuse.
 * `look` décrit le dessin (écorce, feuillage, silhouette) ; `rare` la variante à 1 %.
 */
export const TREES = [
  { id: 'bouleau', name: 'Bouleau', lvl: 1, hp: 10, logs: 2, look: { bark: 'birch', leaf: 'leaf', shape: 'slim' },
    rare: { name: 'Bouleau d’argent', res: 'Écorce d’argent', leaf: 'silver' } },
  // Désactivés pour l'instant (off) : on peaufine la mécanique et l'interface sur une seule essence
  { id: 'chene', off: true, name: 'Chêne', lvl: 5, hp: 12, logs: 5, look: { bark: 'bark', leaf: 'oakleaf', shape: 'wide' },
    rare: { name: 'Chêne ancien', res: 'Cœur de chêne', leaf: 'goldleaf' } },
  { id: 'if', off: true, name: 'If', lvl: 15, hp: 30, logs: 12, look: { bark: 'post', leaf: 'pine', shape: 'cone' },
    rare: { name: 'If ancestral', res: 'Sève d’if', leaf: 'silver' } },
];
export const TREE = Object.fromEntries(TREES.map((t) => [t.id, t]));
/** Dégâts d'un coup avec le meilleur outil possédé. */
export const damageFor = (job, tier) => job.tools[Math.max(0, tier - 1)]?.dmg ?? tier;
// ---------- Talents ----------
export const BRANCHES = [
  { key: 'puissance', name: 'Puissance', at: [135, 395] },
  { key: 'rendement', name: 'Rendement', at: [330, 395] },
  { key: 'flair', name: 'Flair', at: [470, 395] },
  { key: 'elan', name: 'Élan', at: [660, 395] },
];
/** Rang d'un talent. */
export const rank = (p, key) => p.skills?.[key] ?? 0;
/** Points de talent : 1 par niveau gagné, moins ceux déjà dépensés. */
export const pointsLeft = (p) => p.lvl - 1 - Object.values(p.skills ?? {}).reduce((a, b) => a + b, 0);
/** Peut-on prendre un rang de plus dans ce talent ? */
export const canLearn = (p, t) => pointsLeft(p) > 0 && rank(p, t.key) < t.max && (!t.req || rank(p, t.req[0]) >= t.req[1]);

/** Dégâts d'un coup : outil + talent « Bras solide ». */
export const hitFor = (job, p) => damageFor(job, p.tier) + rank(p, 'bras');
/** Chance de coup net (critique). */
export const critFor = (p) => Math.min(0.6, RULES.critBase + 0.04 * rank(p, 'oeil'));
export const critMultFor = (p) => (rank(p, 'puissant') ? 3 : RULES.critMult);
export const logsFor = (sp, p, rare) => (sp.logs + rank(p, 'debitage')) * (rare ? RULES.rareLogs : 1);
export const resinChanceFor = (p) => RULES.resinChance + 0.06 * rank(p, 'resinier');
export const rareChanceFor = (p) => RULES.rareChance + 0.01 * rank(p, 'argent');
export const frenzyMsFor = (p) => RULES.frenzyMs + 2000 * rank(p, 'ferveur');
export const elanDecayFor = (p) => RULES.elanDecay * (1 - 0.3 * rank(p, 'souffle'));
/** Outil débloqué pile à ce niveau (pour fêter le palier), s'il y en a un. */
export const unlockAt = (job, lvl) => job.tools.find((t) => t.lvl === lvl && t.lvl > 1) ?? null;
/** Le joueur a-t-il de quoi fabriquer cet outil ? */
export const canPay = (p, cost) => Object.entries(cost ?? {}).every(([k, v]) => (p[k] ?? 0) >= v);

/** Pour tester sans attendre : ?rare=0.5 dans l'adresse force 50 % d'arbres rares. */
const rareOverride = (() => {
  try { const v = parseFloat(new URLSearchParams(location.search).get('rare')); return Number.isFinite(v) ? v : null; } catch { return null; }
})();

/** Prochain arbre : surtout la dernière essence débloquée, parfois une plus ancienne ; 1 % de rares. */
export function newTree(lvl, forceRare = false, rareChance = RULES.rareChance) {
  const open = TREES.filter((t) => t.lvl <= lvl && !t.off);
  const sp = Math.random() < 0.65 || open.length === 1 ? open[open.length - 1] : open[Math.floor(Math.random() * (open.length - 1))];
  const rare = forceRare || Math.random() < (rareOverride ?? rareChance);
  const max = rare ? sp.hp * 2 : sp.hp;
  return { id: sp.id, rare, hp: max, max, hitAt: 0, fellAt: 0, spawnAt: performance.now() };
}

export const xpFor = (lvl) => Math.floor(25 * 1.3 ** (lvl - 1));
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
  if (job.mode === 'tree') return forgeGoal(job, p);
  const tool = job.tools[p.tier];
  if (tool) return { kind: 'tool', k: p.tier, icon: tool.icon, label: tool.name, have: Math.min(coins, tool.cost), need: tool.cost, ready: coins >= tool.cost, unit: '✦' };
  // Tous les outils acquis : on vise le niveau suivant, et le rang qu'il apporte s'il en change
  const next = p.lvl + 1;
  const newRank = rankFor(job, next) !== rankFor(job, p.lvl) ? rankFor(job, next) : null;
  return { kind: 'level', icon: job.icon, label: newRank ? `Niveau ${next} : ${newRank}` : `Niveau ${next}`, have: p.xp, need: xpFor(p.lvl), ready: false, unit: 'xp' };
}

/**
 * Objectif d'un métier « forge » : l'outil suivant.
 *  - pas encore débloqué → on vise son niveau (jauge de maîtrise) ;
 *  - débloqué → on vise sa recette (jauge de la ressource la moins avancée) ; « prêt » quand tout y est.
 */
function forgeGoal(job, p) {
  const k = p.tier, tool = job.tools[k];
  if (!tool) {
    const next = p.lvl + 1;
    const newRank = rankFor(job, next) !== rankFor(job, p.lvl) ? rankFor(job, next) : null;
    return { kind: 'level', icon: job.icon, label: newRank ? `Niveau ${next} : ${newRank}` : `Niveau ${next}`, have: p.xp, need: xpFor(p.lvl), ready: false, unit: 'xp' };
  }
  if (p.lvl < tool.lvl) {
    const gap = tool.lvl - p.lvl;
    return { kind: 'unlock', k, icon: tool.icon, label: tool.name, sub: `Niv. ${tool.lvl}${gap > 1 ? ` · encore ${gap} niveaux` : ' · niveau suivant'}`, have: p.xp, need: xpFor(p.lvl), ready: false, unit: 'xp', locked: true };
  }
  const parts = Object.entries(tool.cost).map(([key, need]) => {
    const it = job.items.find((i) => i.key === key);
    return { key, need, have: Math.min(p[key] ?? 0, need), short: it?.short ?? key };
  });
  const worst = parts.reduce((a, b) => (b.have / b.need < a.have / a.need ? b : a), parts[0] ?? { have: 1, need: 1, short: '' });
  return { kind: 'forge', k, icon: tool.icon, label: tool.name, parts, have: worst.have, need: worst.need, unit: worst.short, ready: canPay(p, tool.cost) };
}
