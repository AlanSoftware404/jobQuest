<!-- Fiche du métier affiché : sceau de niveau, maîtrise, outils à acheter. -->
<script>
  import { untrack } from 'svelte';
  import { icon } from '../game/icons.js';
  import { xpFor, rankFor, fmt } from '../game/jobs.js';
  import { game, buy } from '../game/game.svelte.js';

  let { job } = $props();
  const p = $derived(game.jobs[job.id]);
  const need = $derived(xpFor(p.lvl));

  // Le sceau ne s'imprime qu'au passage de niveau, pas en changeant d'onglet
  let stamp = $state(0);
  let last = untrack(() => ({ id: job.id, lvl: p.lvl })); // valeurs de départ, voulues telles quelles
  $effect(() => {
    if (job.id === last.id && p.lvl > last.lvl) stamp++;
    last = { id: job.id, lvl: p.lvl };
  });
</script>

<div class="sheet-head">
  {#key stamp}
    <div class="seal" class:stamp={stamp > 0} role="img" aria-label="Niveau {p.lvl}"><div><small>NIV</small>{p.lvl}</div></div>
  {/key}
  <div>
    <h2>{job.name}</h2>
    <div class="rank">{rankFor(job, p.lvl)}</div>
  </div>
</div>

<div class="tube" role="progressbar" aria-label="Maîtrise" aria-valuemin="0" aria-valuenow={p.xp} aria-valuemax={need}>
  <!-- Nouvelle barre à chaque niveau (et à chaque métier) : sinon elle se viderait à reculons -->
  {#key `${job.id}:${p.lvl}`}
    <i style:width="calc({(p.xp / need) * 100}% - 8px)"></i>
  {/key}
</div>
<div class="xp"><span>Maîtrise</span><span>{p.xp} / {need}</span></div>

<h3>Outils</h3>
<!-- Outils acquis : une ligne compacte d'icônes ; seuls les outils à venir prennent de la place -->
<div class="owned" aria-label="Outils acquis">
  {#each job.tools.slice(0, p.tier) as tool (tool.name)}
    <span class="chip" title="{tool.name} : {tool.desc}"><canvas aria-hidden="true" {@attach icon(tool.icon, 2)}></canvas>{tool.name}</span>
  {/each}
</div>
{#if p.tier >= job.tools.length}<p class="all">Tous les outils sont acquis.</p>{/if}
{#each job.tools as tool, k (tool.name)}
  {#if k >= p.tier}
  {@const owned = k < p.tier}
  {@const next = k === p.tier}
  {@const affordable = next && game.coins >= tool.cost}
  {@const hint = owned ? 'Déjà acquis' : affordable ? `Acheter pour ${fmt(tool.cost)} deniers` : next ? `Il manque ${fmt(tool.cost - game.coins)} deniers` : `Il faut d’abord : ${job.tools[k - 1].name}`}
  <button class="upg" class:done={owned} class:next class:ready={affordable} disabled={!affordable} title={hint} onclick={() => buy(job.id, k)}>
    <canvas aria-hidden="true" {@attach icon(tool.icon)}></canvas>
    <span class="what">{tool.name}<em>{tool.desc}</em></span>
    <span class="cost">{owned ? '✓ acquis' : `${fmt(tool.cost)} ✦`}</span>
  </button>
  {/if}
{/each}

<style>
  .sheet-head { display: flex; align-items: center; gap: 14px; }
  /* Sceau de cire rouge, bord dentelé */
  .seal {
    flex: none;
    width: 62px;
    height: 62px;
    display: grid;
    place-items: center;
    text-align: center;
    background: radial-gradient(circle at 38% 35%, #c0442e, var(--blood) 55%, #4e130d);
    clip-path: polygon(50% 0, 62% 8%, 76% 4%, 82% 18%, 96% 24%, 92% 38%, 100% 50%, 92% 62%, 96% 76%, 82% 82%, 76% 96%, 62% 92%, 50% 100%, 38% 92%, 24% 96%, 18% 82%, 4% 76%, 8% 62%, 0 50%, 8% 38%, 4% 24%, 18% 18%, 24% 4%, 38% 8%);
    color: #f4d6b0;
    text-shadow: 2px 2px 0 #3a0d08;
    font-size: 22px;
    line-height: 0.8;
  }
  .seal.stamp { animation: stamp 0.4s steps(4); }
  .seal small { display: block; font-size: 13px; letter-spacing: 0.1em; opacity: 0.8; }
  @keyframes stamp { from { transform: scale(1.5) rotate(-12deg); opacity: 0; } }
  h2 { font: normal 40px/1 var(--title); color: var(--brass-hi); text-shadow: 2px 2px 0 #000; }
  .rank { color: var(--dim); font-size: 18px; }

  /* Tube de maîtrise : laiton en fusion, graduations tous les 10 % */
  .tube {
    position: relative;
    height: 18px;
    margin: 14px 0 4px;
    background: #070505;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo), 0 0 0 2px #2e241b;
  }
  .tube i {
    position: absolute;
    inset: 4px auto 4px 4px;
    max-width: calc(100% - 8px);
    background: linear-gradient(#fff1c2 0 20%, #e6b04a 20% 60%, #a86a1e 60%);
    box-shadow: 0 0 10px rgba(244, 172, 52, 0.45);
    transition: width 0.3s steps(8);
  }
  .tube::after {
    content: '';
    position: absolute;
    inset: 4px;
    background: repeating-linear-gradient(90deg, transparent 0 calc(10% - 2px), rgba(0, 0, 0, 0.55) calc(10% - 2px) 10%);
  }
  .xp { display: flex; justify-content: space-between; font-size: 18px; color: var(--dim); }

  .owned { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
  .chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 4px; font-size: 16px; color: #9ab87a; background: #120e0c; border: 1px solid #2e3a22; }
  .chip canvas { width: 20px; height: 20px; }
  .all { margin: 0 0 6px; color: var(--dim); font-size: 17px; }

  .upg {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 6px 8px;
    margin-bottom: 6px;
    text-align: left;
    background: #120e0c;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px #2e241b;
  }
  .upg canvas { width: 32px; height: 32px; flex: none; }
  .what { flex: 1; }
  .upg em { display: block; font-style: normal; font-size: 16px; color: var(--dim); }
  .cost { color: var(--dim); white-space: nowrap; }
  .upg.next .cost { color: var(--brass-hi); }
  .upg.ready { cursor: pointer; box-shadow: inset 0 0 0 1px var(--brass-lo); }
  .upg.ready:hover { box-shadow: inset 0 0 0 1px var(--brass), 0 0 14px rgba(244, 172, 52, 0.2); }
  .upg.done { opacity: 0.55; }
  .upg.done .cost { color: #7aa060; }
</style>
