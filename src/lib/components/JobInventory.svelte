<!-- Besace du métier affiché (bûches, trouvailles, ressources rares), sous la scène. -->
<script>
  import { icon } from '../game/icons.js';
  import { fmt } from '../game/jobs.js';
  import { game } from '../game/game.svelte.js';

  let { job } = $props();
  const p = $derived(game.jobs[job.id]);
</script>

<ul class="inv" aria-label="Besace">
  {#each job.items as it (it.key)}
    {@const n = p[it.key] ?? 0}
    <li class:none={!n} title={it.hint ? `${it.label} — ${it.hint}` : it.label}>
      <canvas aria-hidden="true" {@attach icon(it.icon, 3)}></canvas>
      <b>{fmt(n)}</b>
      <span>{n > 1 ? it.label : (it.one ?? it.label)}</span>
    </li>
  {/each}
</ul>

<style>
  .inv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0 0; padding: 0; list-style: none; }
  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px 4px 6px;
    background: linear-gradient(#2a2018, #1c1612);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo);
  }
  canvas { width: 30px; height: 30px; flex: none; }
  b { font-weight: normal; font-size: 26px; color: var(--brass-hi); line-height: 1; }
  span { font-size: 15px; color: var(--text); line-height: 1.05; }
  li.none canvas { opacity: 0.35; }
  li.none b { color: var(--dim); }
  @media (max-width: 520px) {
    li { flex-direction: column; gap: 2px; padding: 4px; text-align: center; }
    b { font-size: 20px; }
    span { font-size: 12px; }
  }
</style>
