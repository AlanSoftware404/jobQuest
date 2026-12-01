<!-- Affiche n'importe quelle grille de pixels sur un canvas net (pas de flou). -->
<script>
  import { draw } from '../assets/pixel.js';

  let { grid, scale = 4, season = 'printemps', label = '' } = $props();
  let canvas;

  $effect(() => {
    if (canvas && grid) draw(canvas, grid, scale, season);
  });
</script>

<span role="img" aria-label={label}><canvas bind:this={canvas}></canvas></span>

<style>
  canvas {
    display: block;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
  }
</style>
