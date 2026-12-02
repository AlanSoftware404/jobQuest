<!--
  Remise à zéro de la partie, en deux clics (pas de fenêtre de confirmation du navigateur) :
  le premier arme le bouton, le second efface. Il se désarme seul au bout de 4 secondes.
-->
<script>
  import { reset } from '../game/game.svelte.js';

  let armed = $state(false);
  let timer;

  function click() {
    if (armed) return reset();
    armed = true;
    clearTimeout(timer);
    timer = setTimeout(() => (armed = false), 4000);
  }
</script>

<button class="reset" class:armed onclick={click}>
  {armed ? 'Tout effacer ? Cliquer pour confirmer' : '↺ Recommencer la partie'}
</button>

<style>
  .reset {
    display: block;
    width: 100%;
    margin-top: 14px;
    padding: 6px 10px;
    font: 17px var(--font);
    color: var(--dim);
    background: transparent;
    border: 1px dashed #3a2c1e;
    cursor: pointer;
  }
  .reset:hover { color: var(--text); border-color: var(--brass-lo); }
  .reset.armed { color: #ffe8b0; background: #3a160e; border: 2px solid #b0603a; }
</style>
