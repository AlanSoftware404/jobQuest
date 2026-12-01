<!-- Planche d'identité : tout ce qui s'affiche ici est généré par le code. -->
<script>
  import PixelPanel from './lib/components/PixelPanel.svelte';
  import PixelButton from './lib/components/PixelButton.svelte';
  import PixelCanvas from './lib/components/PixelCanvas.svelte';
  import Scene from './lib/components/Scene.svelte';
  import XpBar from './lib/components/XpBar.svelte';
  import { PALETTE, ITEMS, character } from './lib/assets/pixel.js';

  const JOBS = [
    { id: 'paysan', name: 'Paysan', item: 'ble', itemName: 'blé', color: 'var(--ochre)' },
    { id: 'pecheur', name: 'Pêcheur', item: 'poisson', itemName: 'poisson', color: 'var(--water)' },
    { id: 'bucheron', name: 'Bûcheron', item: 'buche', itemName: 'bûche', color: 'var(--red)' },
    { id: 'mineur', name: 'Mineur', item: 'minerai', itemName: 'minerai', color: 'var(--grey)' },
  ];
  const SEASONS = [
    ['printemps', 'Printemps'],
    ['ete', 'Été'],
    ['automne', 'Automne'],
    ['hiver', 'Hiver'],
  ];

  let season = $state('printemps');
  $effect(() => {
    document.documentElement.dataset.season = season;
  });
  let progress = $state(Object.fromEntries(JOBS.map((j) => [j.id, { lvl: 1, xp: 0, stock: 0 }])));
  let popups = $state([]);
  let popupId = 0;

  // Petit aperçu de progression : chaque niveau demande un peu plus d'XP
  const xpFor = (lvl) => Math.floor(10 * 1.25 ** (lvl - 1));

  function work(job) {
    const p = progress[job.id];
    p.stock++;
    p.xp += 3;
    while (p.xp >= xpFor(p.lvl)) {
      p.xp -= xpFor(p.lvl);
      p.lvl++;
    }
    const id = popupId++;
    popups = [...popups, { id, job: job.id }];
    setTimeout(() => (popups = popups.filter((x) => x.id !== id)), 900);
  }

  // Animation des personnages de la galerie
  let frame = $state(0);
  $effect(() => {
    const id = setInterval(() => (frame = 1 - frame), 500);
    return () => clearInterval(id);
  });

  const toGrid = (rows) => rows.map((r) => [...r]);
</script>

<main>
  <header>
    <h1>Petits Métiers</h1>
    <p>Planche d'identité visuelle — 100 % pixel art généré par le code</p>
  </header>

  <PixelPanel title="Saison">
    <div class="row">
      {#each SEASONS as [id, label]}
        <PixelButton color={season === id ? 'var(--ochre)' : 'var(--green)'} onclick={() => (season = id)}>
          {label}
        </PixelButton>
      {/each}
    </div>
    <p class="hint">Une saison = un échange de couleurs. Aucun sprite à redessiner.</p>
  </PixelPanel>

  <section class="jobs">
    {#each JOBS as job (job.id)}
      {@const p = progress[job.id]}
      <PixelPanel>
        <div class="scene-wrap">
          <Scene job={job.id} {season} />
          {#each popups.filter((x) => x.job === job.id) as pop (pop.id)}
            <div class="popup">
              <PixelCanvas grid={toGrid(ITEMS[job.item])} scale={2} {season} />+1
            </div>
          {/each}
        </div>
        <div class="job-head">
          <h3>{job.name}</h3>
          <span class="lvl" style:background={job.color}>Niv. {p.lvl}</span>
        </div>
        <XpBar value={p.xp} max={xpFor(p.lvl)} color={job.color} />
        <div class="job-foot">
          <span class="stock">
            <PixelCanvas grid={toGrid(ITEMS[job.item])} scale={2} {season} />
            {p.stock} {job.itemName}
          </span>
          <PixelButton onclick={() => work(job)}>Travailler</PixelButton>
        </div>
      </PixelPanel>
    {/each}
  </section>

  <div class="two">
    <PixelPanel title="Personnages">
      <div class="row gallery">
        {#each JOBS as job}
          <figure>
            <PixelCanvas grid={character(job.id, frame)} scale={6} {season} label={job.name} />
            <figcaption>{job.name}</figcaption>
          </figure>
        {/each}
      </div>
    </PixelPanel>

    <PixelPanel title="Ressources">
      <div class="row gallery">
        {#each Object.entries(ITEMS) as [name, rows]}
          <figure>
            <PixelCanvas grid={toGrid(rows)} scale={4} {season} label={name} />
            <figcaption>{name}</figcaption>
          </figure>
        {/each}
      </div>
    </PixelPanel>
  </div>

  <PixelPanel title="Palette" tone="dark">
    <div class="swatches">
      {#each Object.entries(PALETTE) as [key, hex]}
        <div class="swatch" title={hex}>
          <span style:background={hex}></span>
          <code>{key}</code>
        </div>
      {/each}
    </div>
    <p class="hint light">21 couleurs. Chaque sprite n'utilise que celles-ci : c'est ce qui rend le style cohérent.</p>
  </PixelPanel>
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 1.5rem clamp(0.6rem, 3vw, 1.5rem) 3rem;
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }
  header { text-align: center; color: var(--paper-light); padding: 0.5rem 0 0.8rem; }
  h1 {
    font-size: clamp(2.4rem, 8vw, 4.2rem);
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--yellow);
    text-shadow:
      4px 4px 0 var(--ink),
      -2px -2px 0 var(--ink), 2px -2px 0 var(--ink), -2px 2px 0 var(--ink),
      8px 8px 0 var(--shadow);
  }
  header p { margin-top: 0.4rem; text-shadow: 2px 2px 0 var(--ink); }

  .row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: flex-end; }
  .hint { margin-top: 0.5rem; opacity: 0.75; font-size: 0.9rem; }
  .hint.light { color: var(--paper); }

  .jobs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr)); gap: 1.2rem; }
  .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr)); gap: 1.2rem; }

  .scene-wrap { position: relative; display: flex; justify-content: center; }
  .popup {
    position: absolute;
    left: 50%;
    top: 30%;
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
    color: var(--paper-light);
    text-shadow: 2px 2px 0 var(--ink);
    animation: rise 0.9s ease-out forwards;
    pointer-events: none;
  }
  @keyframes rise {
    from { transform: translate(-50%, 0); opacity: 1; }
    to { transform: translate(-50%, -40px); opacity: 0; }
  }

  .job-head { display: flex; justify-content: space-between; align-items: center; margin: 0.8rem 0 0.4rem; }
  h3 { font-size: 1.3rem; }
  .lvl {
    color: var(--paper-light);
    padding: 0.1rem 0.5rem;
    text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.3);
    box-shadow: 0 0 0 3px var(--ink);
  }
  .job-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 0.6rem; }
  .stock { display: flex; align-items: center; gap: 0.4rem; }

  .gallery { gap: 1.2rem; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 0.3rem; }
  figcaption { font-size: 0.9rem; }

  .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap: 0.6rem; }
  .swatch { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; }
  .swatch span { width: 36px; height: 36px; box-shadow: 0 0 0 3px var(--ink), 0 0 0 5px var(--paper); }
  .swatch code { font-family: var(--font); color: var(--paper); }
</style>
