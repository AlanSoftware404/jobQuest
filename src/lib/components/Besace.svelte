<!-- Besace : tout ce que les 4 métiers ont produit, plus les deniers. -->
<script>
  import { JOBS, fmt, short } from '../game/jobs.js';
  import { icon } from '../game/icons.js';
  import { game } from '../game/game.svelte.js';

  // Seulement ce qu'on possède : des cases vides et grisées ne font que du bruit
  const slots = $derived.by(() => {
    const items = JOBS.flatMap((j) => [
      { icon: j.res.icon, label: j.res.label, n: game.jobs[j.id].stock },
      { icon: j.by.icon, label: j.by.label, n: game.jobs[j.id].by },
    ]);
    items.push({ icon: 'coin', label: 'Deniers', n: game.coins });
    return items.filter((s) => s.n > 0);
  });
</script>

<h3>Besace</h3>
{#if !slots.length}<p class="empty">Rien encore. Au travail !</p>{/if}
<ul class="slots">
  {#each slots as s, i (i)}
    <li class="slot" class:none={!s.n} title={s.label ? `${s.label} : ${fmt(s.n)}` : undefined} aria-label={s.label ? `${s.label} : ${fmt(s.n)}` : 'Case vide'}>
      <canvas aria-hidden="true" {@attach icon(s.icon)}></canvas>
      {#if s.n}<b aria-hidden="true">{short(s.n)}</b>{/if}
    </li>
  {/each}
</ul>

<style>
  .slots { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; margin: 0; padding: 0; list-style: none; }
  .slot {
    position: relative;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    background: #0d0a09;
    border: 2px solid var(--ink);
    box-shadow: inset 2px 2px 0 #000, inset -2px -2px 0 #2e241b;
  }
  .empty { margin: 0; color: var(--dim); font-size: 17px; }
  .slot canvas { width: 70%; }
  .slot.none canvas { opacity: 0.3; }
  .slot b {
    position: absolute;
    right: 3px;
    bottom: -1px;
    font-weight: normal;
    font-size: 15px;
    color: var(--brass-hi);
    text-shadow: 1px 1px 0 #000;
  }
</style>
