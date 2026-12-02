<!-- Cadre ornementé : bois sombre, liserés de laiton, coins en pixel art. -->
<script>
  import { icon } from '../game/icons.js';

  let { tag = 'div', children, ...rest } = $props();
</script>

<svelte:element this={tag} class="frame" {...rest}>
  {#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
    <canvas class="corner {corner}" aria-hidden="true" {@attach icon('corner')}></canvas>
  {/each}
  {@render children()}
</svelte:element>

<style>
  .frame {
    position: relative;
    padding: 10px;
    background: var(--wood);
    border: 3px solid var(--ink);
    box-shadow:
      inset 0 0 0 3px var(--brass-lo), inset 0 0 0 5px var(--ink), inset 0 0 0 7px #3a2c1e,
      0 0 0 3px #2a2018, 0 0 0 6px var(--ink), 0 14px 30px rgba(0, 0, 0, 0.6);
  }
  .corner { position: absolute; width: 42px; height: 42px; z-index: 2; pointer-events: none; }
  .tl { top: -12px; left: -12px; }
  .tr { top: -12px; right: -12px; transform: scaleX(-1); }
  .bl { bottom: -12px; left: -12px; transform: scaleY(-1); }
  .br { bottom: -12px; right: -12px; transform: scale(-1, -1); }
</style>
