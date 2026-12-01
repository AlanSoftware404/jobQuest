<!-- Scène animée d'un métier (décor + personnage qui travaille). -->
<script>
  import PixelCanvas from './PixelCanvas.svelte';
  import { scene } from '../assets/scenes.js';

  let { job, scale = 6, season = 'printemps', fps = 12 } = $props();
  let t = $state(0);

  $effect(() => {
    const id = setInterval(() => t++, 1000 / fps);
    return () => clearInterval(id);
  });

  const grid = $derived(scene(job, t));
</script>

<div class="frame">
  <PixelCanvas {grid} {scale} {season} label="Scène : {job}" />
</div>

<style>
  .frame {
    width: min(100%, 384px);
    border: 4px solid var(--ink);
    line-height: 0;
  }
  /* La scène s'agrandit avec la carte, en restant nette */
  .frame :global(canvas) { width: 100%; height: auto; }
</style>
