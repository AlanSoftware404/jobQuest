<!-- Barre d'XP en segments, comme dans les RPG rétro. -->
<script>
  let { value = 0, max = 100, segments = 20, color = 'var(--yellow)' } = $props();
  const filled = $derived(Math.round(Math.min(value / max, 1) * segments));
</script>

<div class="bar" role="progressbar" aria-valuenow={value} aria-valuemax={max} style:--c={color}>
  {#each Array(segments) as _, i}
    <span class:on={i < filled}></span>
  {/each}
</div>

<style>
  .bar {
    display: flex;
    gap: 2px;
    padding: 3px;
    background: var(--ink);
  }
  span {
    flex: 1;
    height: 10px;
    background: var(--ink-soft);
  }
  span.on {
    background: var(--c);
    box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.35), inset 0 -3px 0 rgba(0, 0, 0, 0.2);
  }
</style>
