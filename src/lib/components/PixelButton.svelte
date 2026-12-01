<!-- Bouton pixel avec relief qui s'enfonce au clic. -->
<script>
  let { children, onclick, color = 'var(--green)', disabled = false } = $props();
</script>

<button {onclick} {disabled} style:--c={color}>{@render children()}</button>

<style>
  button {
    font: inherit;
    font-weight: 600;
    color: var(--paper-light);
    background: var(--c);
    border: none;
    padding: 0.45rem 0.9rem 0.55rem;
    margin: 4px 4px 8px;
    cursor: pointer;
    text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.3);
    box-shadow:
      0 -4px 0 0 var(--ink),
      0 4px 0 0 var(--ink),
      -4px 0 0 0 var(--ink),
      4px 0 0 0 var(--ink),
      inset 0 -4px 0 0 rgba(0, 0, 0, 0.25),
      inset 0 4px 0 0 rgba(255, 255, 255, 0.25);
    transition: transform 0.05s;
  }
  button:hover:not(:disabled) { filter: brightness(1.1); }
  button:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow:
      0 -4px 0 0 var(--ink),
      0 4px 0 0 var(--ink),
      -4px 0 0 0 var(--ink),
      4px 0 0 0 var(--ink),
      inset 0 4px 0 0 rgba(0, 0, 0, 0.25);
  }
  button:disabled { background: var(--grey); cursor: not-allowed; opacity: 0.7; }
  button:focus-visible { outline: 3px dashed var(--ink); outline-offset: 6px; }
</style>
