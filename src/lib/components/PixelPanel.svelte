<!-- Cadre "parchemin" aux coins pixelisés, 100 % CSS. -->
<script>
  let { title = '', children, tone = 'paper' } = $props();
</script>

<section class="panel {tone}">
  {#if title}<h2>{title}</h2>{/if}
  {@render children()}
</section>

<style>
  .panel {
    --b: 4px;
    position: relative;
    background: var(--paper);
    color: var(--ink);
    padding: 1rem 1.1rem 1.1rem;
    margin: var(--b);
    /* Bordure à coins coupés : 4 ombres décalées au lieu d'un border */
    box-shadow:
      0 calc(-1 * var(--b)) 0 0 var(--ink),
      0 var(--b) 0 0 var(--ink),
      calc(-1 * var(--b)) 0 0 0 var(--ink),
      var(--b) 0 0 0 var(--ink),
      0 calc(var(--b) * 2) 0 0 var(--shadow);
  }
  .panel.dark { background: var(--ink-soft); color: var(--paper); }
  .panel::before {
    /* Liseré intérieur clair */
    content: '';
    position: absolute;
    inset: 0;
    border-top: var(--b) solid var(--paper-light);
    border-left: var(--b) solid var(--paper-light);
    pointer-events: none;
  }
  .panel.dark::before { border-color: rgba(255, 255, 255, 0.08); }
  h2 {
    margin: 0 0 0.7rem;
    font-size: 1.1rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
</style>
