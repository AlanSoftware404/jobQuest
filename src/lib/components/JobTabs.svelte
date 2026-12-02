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
    <button class="tab" class:on role="tab" aria-selected={on} aria-label="{job.name}, niveau {lvl}" onclick={() => select(job.id)}>
      <span class="lvl" aria-hidden="true">niv. {lvl}</span>
      <canvas aria-hidden="true" {@attach icon(job.icon)}></canvas>
      {job.name}
    </button>
  {/each}
</div>

<style>
  .tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }
  .tab {
    position: relative;
    display: grid;
    place-items: center;
    padding: 8px 0 4px;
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
  .lvl { position: absolute; top: 2px; right: 4px; font-size: 14px; color: var(--brass-lo); }
  .on .lvl { color: var(--brass); }
</style>
