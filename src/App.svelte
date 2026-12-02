<!-- JobQuest : les humbles labeurs. Tout ce qui s'affiche ici est généré par le code. -->
<script>
  import Frame from './lib/components/Frame.svelte';
  import SceneView from './lib/components/SceneView.svelte';
  import JobTabs from './lib/components/JobTabs.svelte';
  import JobSheet from './lib/components/JobSheet.svelte';
  import Besace from './lib/components/Besace.svelte';
  import ResetButton from './lib/components/ResetButton.svelte';
  import JobInventory from './lib/components/JobInventory.svelte';
  import { game, start, strike } from './lib/game/game.svelte.js';
  import { JOB, fmt, yieldFor, hitFor } from './lib/game/jobs.js';
  import { icon } from './lib/game/icons.js';

  const job = $derived(JOB[game.active]);
  const p = $derived(game.jobs[game.active]);

  $effect(() => start());

  // Barre d'espace = un coup (on ignore la répétition automatique de la touche maintenue)
  function onKey(e) {
    if (e.code !== 'Space' || e.repeat || e.target.closest?.('input, textarea')) return;
    e.preventDefault();
    strike(true);
  }
</script>

<svelte:window onkeydown={onKey} />

<main>
  <header>
    <h1>JobQuest</h1>
    <div class="sub">LES HUMBLES LABEURS · <b>AN DE GRÂCE 1347</b></div>
    <div class="rule" aria-hidden="true">✠</div>
  </header>

  <div class="layout">
    <Frame>
      <SceneView job={game.active} />
      <div class="plaque">
        <span>✦ {job.place}</span>
        {#if job.mode !== 'tree'}<span class="coins" title="Deniers"><canvas aria-hidden="true" {@attach icon('coin', 2)}></canvas>{fmt(game.coins)} denier{game.coins > 1 ? 's' : ''}</span>{/if}
      </div>
      <button class="act" onclick={() => strike(true)}>
        {job.verb} <span class="gain">{job.mode === 'tree' ? `−${hitFor(job, p)} PV` : `+${yieldFor(p.tier, true)}`}</span>
        <span class="key" aria-hidden="true">Espace</span>
      </button>
      {#if job.mode === 'tree'}<JobInventory {job} />{/if}
    </Frame>

    <Frame tag="aside" aria-label="Livre des métiers">
      <JobTabs />
      <JobSheet {job} />
      {#if job.mode !== 'tree'}<Besace />{/if}
      <ResetButton />
    </Frame>
  </div>

  <footer>✠ TOUT CE QUI EST VISIBLE ICI EST GÉNÉRÉ PAR LE CODE ✠</footer>
</main>

<style>
  main { max-width: 1180px; margin: 0 auto; padding: 26px clamp(10px, 3vw, 28px) 40px; }

  header { text-align: center; margin-bottom: 20px; }
  h1 {
    font: normal clamp(52px, 9vw, 96px)/0.9 var(--title);
    letter-spacing: 0.01em;
    /* Laiton en bandes, comme une enluminure dorée à la feuille */
    background: linear-gradient(#fff1c2 0 30%, #e6c47a 30% 55%, #b08a4a 55% 78%, #6e4f28 78%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(3px 3px 0 #000) drop-shadow(0 0 18px rgba(244, 172, 52, 0.18));
  }
  .sub { color: var(--dim); letter-spacing: 0.18em; font-size: 18px; margin-top: 4px; }
  .sub b { color: var(--brass); font-weight: normal; }
  .rule { display: flex; align-items: center; gap: 10px; justify-content: center; color: var(--brass-lo); margin-top: 6px; }
  .rule::before, .rule::after {
    content: '';
    height: 2px;
    width: min(180px, 25vw);
    background: repeating-linear-gradient(90deg, var(--brass-lo) 0 6px, transparent 6px 10px);
  }

  .layout { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(300px, 1fr); gap: 28px; align-items: start; }
  @media (max-width: 860px) { .layout { grid-template-columns: minmax(0, 1fr); } }

  .plaque {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 10px;
    padding: 6px 24px;
    background: linear-gradient(#2a2018, #1c1612);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo);
    color: var(--brass-hi);
  }
  .coins { display: flex; align-items: center; gap: 6px; font-size: 24px; }
  .coins canvas { width: 24px; height: 24px; }

  /* Le geste à la main : gros, juste sous la scène et son compteur */
  .act {
    display: block;
    width: 100%;
    margin-top: 10px;
    font: 26px var(--title);
    color: #ffe8b0;
    cursor: pointer;
    padding: 5px 0 4px;
    background: linear-gradient(#5a2a1a, #3a160e);
    border: 3px solid var(--ink);
    box-shadow: inset 0 0 0 2px #b0603a, inset 0 -6px 0 rgba(0, 0, 0, 0.35), 0 0 0 2px #2a1f17;
    text-shadow: 2px 2px 0 #000;
    transition: box-shadow 0.15s, transform 0.05s;
  }
  .act:hover {
    box-shadow: inset 0 0 0 2px var(--ember), inset 0 -6px 0 rgba(0, 0, 0, 0.35), 0 0 0 2px #2a1f17, 0 0 22px rgba(244, 172, 52, 0.35);
  }
  .act:active { transform: translateY(2px); box-shadow: inset 0 0 0 2px var(--ember), inset 0 4px 0 rgba(0, 0, 0, 0.35), 0 0 0 2px #2a1f17; }
  .gain { font: 20px var(--font); color: var(--brass-hi); vertical-align: 2px; }
  .key { font: 14px var(--font); color: var(--dim); margin-left: 10px; padding: 0 6px; border: 1px solid #5a3a28; vertical-align: 3px; }
  @media (hover: none) { .key { display: none; } }

  @media (max-width: 520px) {
    .sub { font-size: 15px; letter-spacing: 0.1em; }
    .plaque { padding: 6px 12px; }
  }

  footer { text-align: center; color: #3e3226; margin-top: 26px; font-size: 16px; letter-spacing: 0.1em; }
</style>
