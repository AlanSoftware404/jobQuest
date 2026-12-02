<!-- Onglets du livre des métiers : icône, nom et niveau de chacun. -->
<script>
  import { JOBS } from '../game/jobs.js';
  import { icon } from '../game/icons.js';
  import { game, select } from '../game/game.svelte.js';
</script>

<div class="tabs" role="tablist" aria-label="Métiers">
  {#each JOBS as job (job.id)}
    {@const on = game.active === job.id}
    {@const lvl = game.jobs[job.id].lvl}
    {@const soon = job.mode !== 'tree'}
    <button class="tab" class:on class:soon role="tab" aria-selected={on} disabled={soon} title={soon ? 'Bientôt' : undefined} aria-label="{job.name}, {soon ? 'bientôt' : `niveau ${lvl}`}" onclick={() => select(job.id)}>
      <canvas aria-hidden="true" {@attach icon(job.icon)}></canvas>
      <span class="name">{job.name}</span>
      <span class="lvl" aria-hidden="true">{#if soon}bientôt{:else}niv. <b>{lvl}</b>{/if}</span>
    </button>
  {/each}
</div>

<style>
  .tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }
  .tab {
    position: relative;
    display: grid;
    place-items: center;
    gap: 1px;
    padding: 7px 0 5px;
    cursor: pointer;
    background: #120e0c;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px #2e241b;
    color: var(--dim);
    font-size: 16px;
  }
  .tab:hover { color: var(--text); box-shadow: inset 0 0 0 2px var(--brass-lo); }
  .tab canvas { width: 36px; height: 36px; }
  .tab.on { background: #2a1f17; box-shadow: inset 0 0 0 2px var(--brass); color: var(--brass-hi); }
  .name { line-height: 1; }
  /* Niveau : sous le nom, lisible (et non plus en petit dans le coin, par-dessus l'icône) */
  .lvl { font-size: 15px; line-height: 1; color: var(--text); }
  .lvl b { font-weight: normal; font-size: 20px; color: var(--brass-hi); }
  .tab:not(.on) .lvl b { color: var(--text); }
  .tab.soon { cursor: default; opacity: 0.45; }
  .tab.soon canvas { filter: grayscale(1); }
</style>
