<!--
  Scène éclairée du métier affiché, avec son compteur de ressource bien en vue
  et les effets de récolte : « +N » qui monte, icônes qui volent jusqu'au compteur,
  secousse au coup donné à la main, bannière au passage de niveau.
-->
<script>
  import { untrack } from 'svelte';
  import { SCENES, W, H, S, light } from '../game/scenes/index.js';
  import { JOB, fmt, fmtRate, rateFor } from '../game/jobs.js';
  import { icon, drawIcon } from '../game/icons.js';
  import { game, views, onEvent } from '../game/game.svelte.js';

  let { job } = $props();
  let canvas, stage, counterIcon;

  const p = $derived(game.jobs[job]);
  const res = $derived(JOB[job].res);

  let floaters = $state([]);
  let banners = $state([]);
  let pop = $state(0);
  let shake = $state(false);
  let uid = 0;

  // Boucle de rendu : construite et rallumée 11 fois par seconde
  $effect(() => {
    const id = job; // seule dépendance : on relance la boucle quand le métier change
    return untrack(() => {
      const scene = SCENES[id], v = views[id], q = game.jobs[id];
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(W * S, H * S);
      const pixels = new Uint32Array(img.data.buffer);
      let t = 0;
      const frame = () => {
        // Les tas (bûches, gerbes…) suivent le stock réel ; le geste suit l'horloge, pas les images
        v.stock = q.stock; v.by = q.by; v.tier = q.tier;
        v.ms = v.start == null ? Infinity : performance.now() - v.start;
        scene.step(v);
        light(scene.build(t, v), pixels, { lights: scene.lights(t) });
        ctx.putImageData(img, 0, 0);
        t++;
      };
      frame();
      const timer = setInterval(frame, 90);
      return () => clearInterval(timer);
    });
  });

  // Effets de récolte, seulement pour le métier affiché
  $effect(() => onEvent((e) => {
    if (e.id !== job) return;
    if (e.type === 'buy') banner(`Nouvel outil : ${e.tool.name}`);
    else harvest(e);
  }));

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function harvest({ n, manual, lvl }) {
    const at = SCENES[job].IMPACT, id = uid++;
    floaters.push({ id, n, x: (at.x / W) * 100, y: (at.y / H) * 100, big: manual });
    setTimeout(() => (floaters = floaters.filter((f) => f.id !== id)), 950);
    pop++;
    if (manual && !still()) { shake = true; setTimeout(() => (shake = false), 170); }
    fly(at, manual ? Math.min(3, n) : 1);
    if (lvl) banner(`Niveau ${lvl} !`);
  }

  function banner(text) {
    const id = uid++;
    banners.push({ id, text });
    setTimeout(() => (banners = banners.filter((b) => b.id !== id)), 1600);
  }

  /** Icônes de la ressource qui volent en arc du point d'impact jusqu'au compteur. */
  function fly(at, count) {
    if (!stage || !counterIcon || still()) return;
    const box = stage.getBoundingClientRect(), cv = canvas.getBoundingClientRect(), to = counterIcon.getBoundingClientRect();
    const sx = cv.left - box.left + (at.x / W) * cv.width - 12, sy = cv.top - box.top + (at.y / H) * cv.height - 12;
    const ex = to.left - box.left + to.width / 2 - 12, ey = to.top - box.top + to.height / 2 - 12;
    for (let k = 0; k < count; k++) {
      const el = document.createElement('canvas');
      drawIcon(el, res.icon, 2);
      Object.assign(el.style, { position: 'absolute', left: '0', top: '0', width: '24px', height: '24px', pointerEvents: 'none', imageRendering: 'pixelated', zIndex: 3 });
      stage.append(el);
      const mx = (sx + ex) / 2 + (k - 1) * 40, my = Math.min(sy, ey) - 40 - k * 16;
      const frames = Array.from({ length: 11 }, (_, s) => {
        const u = s / 10, a = (1 - u) ** 2, b = 2 * (1 - u) * u, c = u * u;
        return { transform: `translate(${a * sx + b * mx + c * ex}px, ${a * sy + b * my + c * ey}px) scale(${1.3 - u * 0.5})` };
      });
      const anim = el.animate(frames, { duration: 560 + k * 80, delay: k * 70, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' });
      anim.onfinish = () => {
        el.remove();
        counterIcon?.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
      };
    }
  }
</script>

<div class="stage" class:shake bind:this={stage}>
  <div role="img" aria-label="Scène de nuit : {JOB[job].place}">
    <canvas class="scene" bind:this={canvas} width={W * S} height={H * S}></canvas>
  </div>

  <div class="counter">
    <canvas aria-hidden="true" bind:this={counterIcon} {@attach icon(res.icon, 4)}></canvas>
    <div>
      {#key pop}<b class:pop={pop > 0}>{fmt(p.stock)}</b>{/key}
      <span>{res.label} · +{fmtRate(rateFor(p))} / s</span>
    </div>
  </div>

  {#each floaters as fl (fl.id)}
    <span class="float" class:big={fl.big} style:left="{fl.x}%" style:top="{fl.y}%" aria-hidden="true">+{fl.n}</span>
  {/each}
  {#each banners as b (b.id)}
    <div class="banner" aria-live="polite">{b.text}</div>
  {/each}
</div>

<style>
  .stage { position: relative; overflow: hidden; border: 3px solid var(--ink); }
  .scene { width: 100%; height: auto; }
  .stage.shake { animation: shake 0.17s steps(3); }
  @keyframes shake {
    0% { transform: translate(2px, 1px); }
    33% { transform: translate(-2px, -1px); }
    66% { transform: translate(1px, -1px); }
  }

  /* Compteur de la ressource : ce qu'on récolte d'abord, l'animation ensuite */
  .counter {
    position: absolute;
    left: 10px;
    top: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 16px 6px 8px;
    background: rgba(10, 8, 7, 0.78);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo), 0 6px 14px rgba(0, 0, 0, 0.45);
  }
  .counter canvas { width: 56px; height: 56px; }
  .counter b {
    display: block;
    font-weight: normal;
    font-size: 58px;
    line-height: 0.8;
    color: var(--brass-hi);
    text-shadow: 2px 2px 0 #000, 0 0 14px rgba(244, 172, 52, 0.25);
  }
  .counter b.pop { animation: pop 0.25s steps(3); }
  @keyframes pop { 0% { transform: scale(1.25); color: #fff1c2; } }
  .counter span { font-size: 18px; color: var(--text); letter-spacing: 0.05em; }

  /* « +N » qui monte du point d'impact */
  .float {
    position: absolute;
    transform: translate(-50%, -100%);
    font-size: 24px;
    color: var(--brass-hi);
    text-shadow: 2px 2px 0 #000;
    pointer-events: none;
    animation: rise 0.95s steps(10) forwards;
  }
  .float.big { font-size: 36px; color: #fff1c2; }
  @keyframes rise {
    from { transform: translate(-50%, -100%); opacity: 1; }
    70% { opacity: 1; }
    to { transform: translate(-50%, -260%); opacity: 0; }
  }

  /* Bannière : niveau atteint, outil acquis */
  .banner {
    position: absolute;
    left: 50%;
    top: 16%;
    transform: translateX(-50%);
    padding: 4px 22px 6px;
    font: 34px var(--title);
    white-space: nowrap;
    color: #ffe8b0;
    text-shadow: 2px 2px 0 #000;
    background: linear-gradient(#5a2a1a, #3a160e);
    border: 3px solid var(--ink);
    box-shadow: inset 0 0 0 2px #b0603a, 0 0 24px rgba(244, 172, 52, 0.35);
    pointer-events: none;
    animation: banner 1.6s steps(8) forwards;
  }
  @keyframes banner {
    0% { transform: translate(-50%, -30%) scale(1.4); opacity: 0; }
    15% { transform: translate(-50%, 0) scale(1); opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translate(-50%, -20%); opacity: 0; }
  }

  @media (max-width: 520px) {
    .counter { left: 6px; top: 6px; gap: 6px; padding: 4px 10px 4px 6px; }
    .counter canvas { width: 32px; height: 32px; }
    .counter b { font-size: 30px; }
    .counter span { font-size: 13px; }
    .banner { font-size: 24px; }
  }
</style>
