<!--
  Scène éclairée du métier affiché, construite comme un écran de jeu :
  1. le geste et son impact (au centre, dans la lumière du feu),
  2. ce qu'il rapporte (le compteur),
  3. le prochain objectif (une seule jauge, qui pulse quand on peut l'atteindre),
  le décor ne venant qu'après. Effets de récolte : éclair, « +N », icônes qui volent,
  secousse au coup donné à la main, pièces du marchand qui remplissent la jauge.
-->
<script>
  import { untrack } from 'svelte';
  import { SCENES, W, H, S, light } from '../game/scenes/index.js';
  import { JOB, TREE, RULES, fmt, fmtRate, rateFor, hitFor, critFor, logsFor, rank, pointsLeft, nextGoal } from '../game/jobs.js';
  import { sfx } from '../game/sfx.js';
  import { icon, drawIcon } from '../game/icons.js';
  import { game, views, onEvent, strike, buy, inFrenzy } from '../game/game.svelte.js';

  let { job } = $props();
  let canvas, stage, counterIcon, goalBar;

  const p = $derived(game.jobs[job]);
  const res = $derived(JOB[job].res);
  const scene = $derived(SCENES[job]);
  // Cadrage : seulement si la scène en déclare un (sinon tout le monde 160×90)
  const cam = $derived(scene.CAMERA ?? { x: 0, y: 0, w: W, h: H });
  const focused = $derived(!!scene.CAMERA);
  const goal = $derived(nextGoal(JOB[job], p, game.coins));
  const tree = $derived(JOB[job].mode === 'tree' ? p.tree : null);
  const sp = $derived(tree ? TREE[tree.id] : null);
  let muted = $state(sfx.muted);
  let freezeUntil = 0; // hit-stop : l'image se fige un court instant au coup final

  let floaters = $state([]);
  let banners = $state([]);
  let flashes = $state([]);
  let pop = $state(0);
  let goalPop = $state(0);
  let shake = $state(false);
  let quake = $state(''); // secousse de la chute : '', 'fall' ou 'rare'
  let frenzy = $state(false); // Frénésie en cours (pour l'habillage de la scène)
  const hasElan = $derived(!!JOB[job].talents && rank(p, 'frenesie') > 0);
  let uid = 0;

  // Invitation à cliquer, jusqu'au premier coup donné à la main
  const HINT_KEY = 'jobquest:hint-done';
  let hint = $state(readHint());
  function readHint() {
    try { return !localStorage.getItem(HINT_KEY); } catch { return true; }
  }

  // Boucle de rendu : l'image complète est calculée hors écran, puis on n'en copie que le cadrage
  $effect(() => {
    const id = job, c = cam; // on relance la boucle quand le métier (donc le cadrage) change
    return untrack(() => {
      const sc = SCENES[id], v = views[id], q = game.jobs[id];
      const off = document.createElement('canvas');
      off.width = W * S; off.height = H * S;
      const octx = off.getContext('2d');
      const ctx = canvas.getContext('2d');
      const img = octx.createImageData(W * S, H * S);
      const pixels = new Uint32Array(img.data.buffer);
      let t = 0;
      const frame = () => {
        // Les tas (bûches, gerbes…) suivent le stock réel ; le geste suit l'horloge, pas les images
        if (performance.now() < freezeUntil) return; // hit-stop
        v.stock = q.stock; v.by = q.by; v.tier = q.tier; v.tree = q.tree;
        v.ms = v.start == null ? Infinity : (performance.now() - v.start) * (v.speed ?? JOB[id].speed ?? 1);
        v.frenzy = inFrenzy(id);
        sc.step(v);
        light(sc.build(t, v), pixels, { lights: sc.lights(t) });
        octx.putImageData(img, 0, 0);
        ctx.drawImage(off, c.x * S, c.y * S, c.w * S, c.h * S, 0, 0, c.w * S, c.h * S);
        t++;
      };
      frame();
      const timer = setInterval(frame, 90);
      return () => clearInterval(timer);
    });
  });

  // Effets, seulement pour le métier affiché
  $effect(() => onEvent((e) => {
    if (e.id !== job) return;
    if (e.type === 'buy') { views[job].forgedAt = performance.now(); banner(`${e.tool.name} forgée !`, 'big'); sfx.fanfare(); }
    else if (e.type === 'sell') sell(e.coins);
    else if (e.type === 'hit') hitFx(e);
    else if (e.type === 'fell') fellFx(e);
    else if (e.type === 'level') levelFx(e);
    else if (e.type === 'frenzy') { frenzy = true; banner(`${JOB[job].frenzy?.name ?? 'Frénésie'} !`, 'big'); sfx.frenzy(); }
    else if (e.type === 'frenzy-end') frenzy = false;
    else if (e.type === 'talent') sfx.level();
    else harvest(e);
  }));

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Point monde → pourcentage dans le cadre affiché. */
  const pct = (at) => ({ x: ((at.x - cam.x) / cam.w) * 100, y: ((at.y - cam.y) / cam.h) * 100 });

  function harvest({ n, manual, lvl }) {
    const at = pct(scene.IMPACT), id = uid++;
    floaters.push({ id, n, x: at.x + (Math.random() - 0.5) * 6, y: at.y, big: manual });
    setTimeout(() => (floaters = floaters.filter((f) => f.id !== id)), 1000);
    if (focused) {
      flashes.push({ id, x: at.x, y: at.y, big: manual });
      setTimeout(() => (flashes = flashes.filter((f) => f.id !== id)), 260);
    }
    pop++;
    if (manual && !still()) { shake = true; setTimeout(() => (shake = false), 200); }
    fly(scene.IMPACT, manual ? Math.min(3, n) : 1);
    if (lvl) banner(`Niveau ${lvl} !`);
  }

  /** Un coup sur l'arbre : son qui monte quand il faiblit, petit éclair, légère secousse. */
  function hitFx({ hp, max, crit, dmg }) {
    doneHint(); // le premier coup, quel que soit le moyen (clic, bouton, barre d'espace), retire l'invitation
    sfx.hit(1 - hp / max);
    if (crit) sfx.crit();
    const at = pct(scene.IMPACT), id = uid++;
    flashes.push({ id, x: at.x, y: at.y, big: crit });
    // Coup net : on le dit, en doré, là où la hache a mordu
    if (crit) { floaters.push({ id, n: `Coup net ! −${dmg}`, x: at.x - 4, y: at.y - 4, crit: true }); setTimeout(() => (floaters = floaters.filter((f) => f.id !== id)), 900); }
    setTimeout(() => (flashes = flashes.filter((f) => f.id !== id)), 260);
    if (!still()) { shake = true; setTimeout(() => (shake = false), 120); }
  }

  /**
   * L'arbre tombe, en trois temps : gel de l'image + craquement, bascule + souffle,
   * impact au sol + secousse + bûches qui filent au compteur. Plus fort pour un arbre rare.
   */
  function fellFx({ n, rare, resin, tree: t, stop, fallMs }) {
    freezeUntil = performance.now() + stop;
    sfx.crack(rare);
    setTimeout(() => sfx.whoosh(fallMs), stop);
    setTimeout(() => {
      sfx.thud(rare);
      if (!still()) { quake = rare ? 'rare' : 'fall'; setTimeout(() => (quake = ''), rare ? 420 : 300); }
      const land = { x: scene.IMPACT.x + 16, y: scene.IMPACT.y + 8 };
      const at = pct(land), id = uid++;
      floaters.push({ id, n, x: at.x, y: at.y - 6, big: true });
      setTimeout(() => (floaters = floaters.filter((f) => f.id !== id)), 1000);
      pop++;
      fly(land, Math.min(rare ? 8 : 4, n));
      if (rare) { sfx.chime(); banner(`✦ ${t.rare.name} ! +1 ${t.rare.res}`, 'big'); }
      if (resin) {
        const rid = uid++;
        floaters.push({ id: rid, n: '+1 résine', x: at.x + 8, y: at.y - 2, find: true });
        setTimeout(() => (floaters = floaters.filter((f) => f.id !== rid)), 1200);
        setTimeout(() => sfx.find(), 120);
      }
    }, stop + fallMs);
  }

  /** Le marchand paie : des pièces partent du compteur et remplissent la jauge d'objectif. */
  function sell(coins) {
    goalPop++;
    sfx.coin();
    if (!stage || !goalBar || !counterIcon || still()) return;
    const box = stage.getBoundingClientRect(), a = counterIcon.getBoundingClientRect(), b = goalBar.getBoundingClientRect();
    const sx = a.left - box.left + a.width / 2 - 10, sy = a.top - box.top + a.height / 2 - 10;
    const ex = b.left - box.left + b.width * Math.min(1, goal.have / goal.need) - 10, ey = b.top - box.top + b.height / 2 - 10;
    for (let k = 0; k < Math.min(3, coins); k++) launch('coin', sx, sy, ex, ey, sx + 30 + k * 12, sy + 10, 20, 420 + k * 70, k * 60);
  }

  /**
   * Passage de niveau, en deux tailles :
   *  - palier (un outil se débloque) : grande bannière, fanfare ;
   *  - niveau ordinaire : petite bannière discrète, avec le bonus gagné.
   */
  function levelFx({ lvl, unlock, talent }) {
    if (unlock) { banner(`Niveau ${lvl} · ${unlock.name} à forger !`, 'big'); sfx.fanfare(); }
    else { banner(`Niveau ${lvl}${talent ? ' · +1 point de talent' : ''}`, 'small'); sfx.level(); }
  }

  function banner(text, size = 'big') {
    const id = uid++;
    banners.push({ id, text, size });
    setTimeout(() => (banners = banners.filter((b) => b.id !== id)), size === 'big' ? 2200 : 1400);
  }

  /** Icônes de la ressource qui volent en arc du point d'impact jusqu'au compteur. */
  function fly(at, count) {
    if (!stage || !counterIcon || still()) return;
    const box = stage.getBoundingClientRect(), cv = canvas.getBoundingClientRect(), to = counterIcon.getBoundingClientRect();
    const sx = cv.left - box.left + ((at.x - cam.x) / cam.w) * cv.width - 12, sy = cv.top - box.top + ((at.y - cam.y) / cam.h) * cv.height - 12;
    const ex = to.left - box.left + to.width / 2 - 12, ey = to.top - box.top + to.height / 2 - 12;
    for (let k = 0; k < count; k++) {
      const mx = (sx + ex) / 2 + (k - 1) * 40, my = Math.min(sy, ey) - 40 - k * 16;
      launch(res.icon, sx, sy, ex, ey, mx, my, 24, 560 + k * 80, k * 70, () =>
        counterIcon?.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' }));
    }
  }

  function launch(name, sx, sy, ex, ey, mx, my, size, duration, delay, done) {
    const el = document.createElement('canvas');
    drawIcon(el, name, 2);
    Object.assign(el.style, { position: 'absolute', left: '0', top: '0', width: `${size}px`, height: `${size}px`, pointerEvents: 'none', imageRendering: 'pixelated', zIndex: 4 });
    stage.append(el);
    const frames = Array.from({ length: 11 }, (_, s) => {
      const u = s / 10, a = (1 - u) ** 2, b = 2 * (1 - u) * u, c = u * u;
      return { transform: `translate(${a * sx + b * mx + c * ex}px, ${a * sy + b * my + c * ey}px) scale(${1.3 - u * 0.5})` };
    });
    const anim = el.animate(frames, { duration, delay, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' });
    anim.onfinish = () => { el.remove(); done?.(); };
  }

  /** Cliquer dans la scène = donner un coup à la main. */
  function hit() {
    strike(true);
  }
  function doneHint() {
    if (hint) { hint = false; try { localStorage.setItem(HINT_KEY, '1'); } catch { /* tant pis */ } }
  }
  function buyGoal(e) {
    e.stopPropagation();
    if ((goal.kind === 'tool' || goal.kind === 'forge') && goal.ready) buy(job, goal.k);
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<!-- (le bouton d'action sous la scène fait la même chose au clavier) -->
<div class="stage" class:frenzy class:shake class:focused class:quake={quake === 'fall'} class:quake-rare={quake === 'rare'} bind:this={stage} onclick={hit}>
  <div role="img" aria-label="Scène de nuit : {JOB[job].place}">
    <canvas class="scene" bind:this={canvas} width={cam.w * S} height={cam.h * S}></canvas>
  </div>
  {#if focused}<div class="vignette" aria-hidden="true" style:--fx="{pct(scene.IMPACT).x}%" style:--fy="{pct(scene.IMPACT).y}%"></div>{/if}

  {#each flashes as fl (fl.id)}
    <span class="flash" class:big={fl.big} style:left="{fl.x}%" style:top="{fl.y}%" aria-hidden="true"></span>
  {/each}

  <div class="hud">
    <div class="counter">
      <canvas aria-hidden="true" bind:this={counterIcon} {@attach icon(res.icon, 4)}></canvas>
      <div>
        {#key pop}<b class:pop={pop > 0}>{fmt(p.stock)}</b>{/key}
        <span>{sp ? `${res.short ?? res.label} · ${logsFor(sp, p, tree.rare)} / arbre` : `${res.label} · +${fmtRate(rateFor(p))} / s`}</span>
      </div>
    </div>

    <!-- Le prochain objectif : une seule chose à viser à la fois -->
    <button class="goal" class:ready={goal.ready} disabled={!goal.ready} onclick={buyGoal}
      aria-label="{goal.kind === 'tool' ? 'Prochain outil' : 'Prochain niveau'} : {goal.label}, {goal.have} sur {goal.need}">
      {#key goal.icon + goal.locked}<canvas aria-hidden="true" {@attach icon(goal.icon, 3, { silhouette: goal.locked })}></canvas>{/key}
      <span class="g-text">
        <span class="g-top">
          <small>{goal.ready ? (goal.kind === 'forge' ? 'Prêt à forger !' : 'Prêt à acheter !') : { tool: 'Prochain outil', unlock: goal.sub, forge: 'À forger', level: 'Prochain niveau' }[goal.kind]}</small>
          {#if goal.kind !== 'forge'}<span class="g-num">{fmt(goal.have)} <small>/ {fmt(goal.need)} {goal.unit}</small></span>{/if}
        </span>
        <em>{goal.label}</em>
        {#if goal.parts}
          <span class="g-parts">{#each goal.parts as pt (pt.key)}<span class:ok={pt.have >= pt.need}>{fmt(pt.have)}/{fmt(pt.need)} {pt.short}</span>{/each}</span>
        {/if}
        <span class="g-bar" bind:this={goalBar}>
          {#key goalPop}<i class:pop={goalPop > 0} style:width="{(goal.have / goal.need) * 100}%"></i>{/key}
        </span>
      </span>
    </button>

    <!-- Jauge d'élan : se remplit en frappant ; pleine, elle déclenche la Frénésie -->
    {#if hasElan}
      <div class="elan" class:on={frenzy} aria-label="{JOB[job].frenzy.gauge} : {Math.round(p.elan)} sur {RULES.elanMax}">
        <span class="e-name">{frenzy ? `${JOB[job].frenzy.name} !` : JOB[job].frenzy.gauge}</span>
        <span class="e-bar"><i style:width="{frenzy ? 100 : (p.elan / RULES.elanMax) * 100}%"></i></span>
      </div>
    {/if}
  </div>

  <!-- Vie de l'arbre : ce que chaque coup fait avancer -->
  {#if tree && sp}
    <div class="treehp" class:rare={tree.rare} class:gone={tree.fellAt} style:left="{pct({ x: 103, y: 0 }).x}%" aria-label="{tree.rare ? sp.rare.name : sp.name} : {tree.hp} points de vie sur {tree.max}">
      <span class="tname">{tree.rare ? `✦ ${sp.rare.name}` : sp.name}</span>
      <span class="hpbar"><i style:width="{(tree.hp / tree.max) * 100}%"></i></span>
      <span class="hpnum">{tree.hp} / {tree.max} PV · coup {hitFor(JOB[job], p)} · net {Math.round(critFor(p) * 100)} %</span>
    </div>
  {/if}

  <button class="mute" onclick={(e) => { e.stopPropagation(); muted = sfx.toggle(); }} aria-label={muted ? 'Activer le son' : 'Couper le son'} title={muted ? 'Activer le son' : 'Couper le son'}>{muted ? '♪̸' : '♪'}</button>

  {#if hint && tree}
    <div class="hint" style:left="{pct(scene.IMPACT).x}%" style:top="{pct(scene.IMPACT).y}%" aria-hidden="true">
      <span>Frappe !</span>▼
    </div>
  {/if}

  {#each floaters as fl (fl.id)}
    <span class="float" class:big={fl.big} class:crit={fl.crit} class:find={fl.find} style:left="{fl.x}%" style:top="{fl.y}%" aria-hidden="true">{typeof fl.n === 'number' ? `+${fl.n}` : fl.n}</span>
  {/each}
  {#each banners as b (b.id)}
    <div class="banner {b.size}" aria-live="polite">{b.text}</div>
  {/each}
</div>

<style>
  .stage { position: relative; overflow: hidden; border: 3px solid var(--ink); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
  .scene { display: block; width: 100%; height: auto; }
  .stage.shake { animation: shake 0.2s steps(4); }
  .stage.quake { animation: quake 0.3s steps(6); }
  .stage.quake-rare { animation: quake-rare 0.42s steps(8); }
  @keyframes quake {
    0% { transform: translate(0, 5px); }
    20% { transform: translate(-4px, -3px); }
    40% { transform: translate(3px, 2px); }
    60% { transform: translate(-2px, -1px); }
    80% { transform: translate(1px, 1px); }
  }
  @keyframes quake-rare {
    0% { transform: translate(0, 8px); }
    15% { transform: translate(-6px, -5px); }
    30% { transform: translate(5px, 3px); }
    45% { transform: translate(-4px, -2px); }
    60% { transform: translate(3px, 2px); }
    80% { transform: translate(-1px, -1px); }
  }

  /* Vie de l'arbre, au-dessus de la cime */
  .treehp {
    position: absolute;
    top: 8px;
    transform: translateX(-50%);
    width: min(30%, 200px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    pointer-events: none;
    transition: opacity 0.2s;
  }
  .treehp.gone { opacity: 0; }
  .tname { font: 24px var(--title); color: var(--brass-hi); text-shadow: 2px 2px 0 #000; line-height: 1; }
  .treehp.rare .tname { color: #fff1c2; text-shadow: 2px 2px 0 #000, 0 0 12px rgba(244, 210, 120, 0.9); }
  .hpbar { width: 100%; height: 10px; background: #070505; border: 2px solid #000; box-shadow: 0 0 0 1px var(--brass-lo); position: relative; }
  .hpbar i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#ffb070 0 30%, #d0602c 30% 70%, #8e2b1e 70%); transition: width 0.12s steps(3); }
  .treehp.rare .hpbar i { background: linear-gradient(#fff1c2 0 30%, #e6c47a 30% 70%, #a8822e 70%); }
  .hpnum { font-size: 15px; color: var(--dim); text-shadow: 1px 1px 0 #000; }

  .mute {
    position: absolute;
    right: 8px;
    top: 8px;
    width: 30px;
    height: 30px;
    font: 20px var(--font);
    color: var(--brass-hi);
    background: rgba(10, 8, 7, 0.8);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px var(--brass-lo);
    cursor: pointer;
    z-index: 3;
  }

  @keyframes shake {
    0% { transform: translate(3px, 2px); }
    25% { transform: translate(-3px, -1px); }
    50% { transform: translate(2px, -2px); }
    75% { transform: translate(-1px, 1px); }
  }

  /* Frénésie : la scène s'embrase sur les bords */
  .stage.frenzy::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 40px 6px rgba(244, 120, 40, 0.55);
    animation: blaze 0.5s steps(3) infinite alternate;
  }
  @keyframes blaze { to { box-shadow: inset 0 0 60px 10px rgba(255, 170, 60, 0.7); } }

  .elan { display: flex; align-items: center; gap: 8px; padding: 4px 10px 4px 8px; background: rgba(10, 8, 7, 0.82); border: 2px solid var(--ink); box-shadow: inset 0 0 0 1px #3a2c1e; }
  .e-name { font-size: 16px; color: var(--text); min-width: 4.5em; }
  .e-bar { flex: 1; height: 10px; position: relative; background: #070505; border: 1px solid #000; box-shadow: 0 0 0 1px var(--brass-lo); }
  .e-bar i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#ffd27a 0 30%, #e0702a 30% 70%, #9c3410 70%); transition: width 0.15s steps(4); }
  .elan.on { box-shadow: inset 0 0 0 2px var(--ember), 0 0 18px rgba(244, 120, 40, 0.6); }
  .elan.on .e-name { color: #ffe08a; font: 20px var(--title); }
  .elan.on .e-bar i { animation: burn 0.3s steps(2) infinite alternate; }
  @keyframes burn { to { filter: brightness(1.4); } }

  /* Vignette : les bords s'éteignent, la lumière reste sur le geste */
  .vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse 62% 70% at var(--fx) calc(var(--fy) + 4%), transparent 45%, rgba(4, 3, 3, 0.55) 80%, rgba(4, 3, 3, 0.82) 100%);
  }

  /* Éclair à l'impact */
  .flash {
    position: absolute;
    width: 90px;
    height: 90px;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle, rgba(255, 242, 176, 0.9) 0 10%, rgba(244, 172, 52, 0.45) 30%, transparent 65%);
    mix-blend-mode: screen;
    pointer-events: none;
    animation: flash 0.26s steps(4) forwards;
  }
  .flash.big { width: 150px; height: 150px; }
  @keyframes flash { from { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } to { opacity: 0; transform: translate(-50%, -50%) scale(1.25); } }

  /* HUD : compteur puis objectif, empilés en haut à gauche */
  .hud { position: absolute; left: 10px; top: 10px; display: flex; flex-direction: column; gap: 6px; align-items: stretch; width: min(40%, 300px); }
  .counter {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 16px 6px 8px;
    background: rgba(10, 8, 7, 0.82);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo), 0 6px 14px rgba(0, 0, 0, 0.45);
  }
  .counter canvas { width: 44px; height: 44px; flex: none; }
  .counter b {
    display: block;
    font-weight: normal;
    font-size: 50px;
    line-height: 0.8;
    color: var(--brass-hi);
    text-shadow: 2px 2px 0 #000, 0 0 14px rgba(244, 172, 52, 0.25);
  }
  .counter b.pop { animation: pop 0.28s steps(4); }
  @keyframes pop { 0% { transform: scale(1.35); color: #fff1c2; text-shadow: 2px 2px 0 #000, 0 0 22px rgba(244, 172, 52, 0.8); } }
  .counter span { font-size: 18px; color: var(--text); letter-spacing: 0.05em; }

  .goal {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px 6px 8px;
    font: inherit;
    color: var(--text);
    text-align: left;
    background: rgba(10, 8, 7, 0.82);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px #3a2c1e, 0 6px 14px rgba(0, 0, 0, 0.45);
    cursor: default;
  }
  .goal canvas { width: 36px; height: 36px; flex: none; }
  .g-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .g-text small { font-size: 15px; letter-spacing: 0.06em; color: var(--text); }
  .g-text em { font-style: normal; font-size: 21px; color: var(--brass-hi); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1; }
  .g-parts { display: flex; flex-wrap: wrap; gap: 2px 10px; font-size: 16px; color: var(--dim); }
  .g-parts .ok { color: #9ab87a; }
  .g-bar { position: relative; display: block; height: 10px; background: #070505; border: 1px solid #000; box-shadow: 0 0 0 1px var(--brass-lo); }
  .g-bar i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#fff1c2 0 25%, #e6b04a 25% 65%, #a86a1e 65%); transition: width 0.35s steps(6); }
  .g-bar i.pop { animation: barpop 0.3s steps(3); }
  @keyframes barpop { 0% { filter: brightness(1.8); box-shadow: 0 0 10px rgba(244, 172, 52, 0.9); } }
  .g-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .g-num { font-size: 22px; color: var(--brass-hi); white-space: nowrap; line-height: 0.9; }
  .g-num small { font-size: 14px; color: var(--dim); letter-spacing: 0; text-transform: none; }

  /* Objectif atteignable : c'est le SEUL élément de l'écran qui pulse */
  .goal.ready { cursor: pointer; box-shadow: inset 0 0 0 2px var(--ember), 0 0 0 2px #000; animation: ready 1.1s steps(6) infinite; }
  .goal.ready small { color: #ffe8b0; }
  @keyframes ready { 50% { box-shadow: inset 0 0 0 2px #fff1c2, 0 0 0 2px #000, 0 0 26px rgba(244, 172, 52, 0.75); } }

  /* Invitation au premier clic */
  .hint {
    position: absolute;
    transform: translate(-50%, -190%);
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #ffe8b0;
    font: 30px var(--title);
    text-shadow: 2px 2px 0 #000;
    pointer-events: none;
    animation: bob 0.9s steps(4) infinite alternate;
  }
  .hint span { padding: 0 12px 2px; background: rgba(10, 8, 7, 0.8); border: 2px solid var(--ember); }
  @keyframes bob { to { transform: translate(-50%, -165%); } }

  /* « +N » qui monte du point d'impact */
  .float {
    position: absolute;
    transform: translate(-50%, -100%);
    font-size: 30px;
    color: var(--brass-hi);
    text-shadow: 2px 2px 0 #000, -1px -1px 0 #000;
    pointer-events: none;
    animation: rise 1s steps(10) forwards;
  }
  .float.big { font-size: 50px; color: #fff1c2; text-shadow: 3px 3px 0 #000, -2px -2px 0 #000, 0 0 16px rgba(244, 172, 52, 0.8); animation-name: rise-big; }
  .float.crit { font: 26px var(--title); color: #ffe08a; text-shadow: 2px 2px 0 #000, 0 0 12px rgba(244, 172, 52, 0.9); white-space: nowrap; animation-duration: 0.9s; }
  .float.find { font-size: 22px; color: #f2b440; white-space: nowrap; animation-duration: 1.2s; }
  @keyframes rise {
    from { transform: translate(-50%, -100%); opacity: 1; }
    70% { opacity: 1; }
    to { transform: translate(-50%, -280%); opacity: 0; }
  }
  @keyframes rise-big {
    0% { transform: translate(-50%, -80%) scale(0.5); opacity: 1; }
    15% { transform: translate(-50%, -130%) scale(1.25); }
    30% { transform: translate(-50%, -150%) scale(1); }
    75% { opacity: 1; }
    100% { transform: translate(-50%, -260%) scale(1); opacity: 0; }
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
    z-index: 5;
    animation: banner 1.6s steps(8) forwards;
  }
  /* Niveau ordinaire : discret, en bas de la scène, ne coupe pas l'action */
  .banner.small {
    top: auto;
    bottom: 10px;
    padding: 2px 14px 3px;
    font: 20px var(--font);
    color: var(--brass-hi);
    background: rgba(10, 8, 7, 0.85);
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px var(--brass-lo);
    animation: toast 1.4s steps(6) forwards;
  }
  @keyframes toast { 0% { transform: translate(-50%, 30%); opacity: 0; } 15% { transform: translate(-50%, 0); opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes banner {
    0% { transform: translate(-50%, -30%) scale(1.4); opacity: 0; }
    15% { transform: translate(-50%, 0) scale(1); opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translate(-50%, -20%); opacity: 0; }
  }

  @media (max-width: 520px) {
    /* Sur téléphone, le HUD passe en bandeau sous l'image : la scène reste entièrement visible */
    .stage { background: #0d0a09; }
    .hud { position: static; flex-direction: row; width: auto; gap: 4px; padding: 4px; }
    .counter { flex: none; gap: 6px; padding: 4px 8px 4px 4px; }
    .counter canvas { width: 28px; height: 28px; }
    .counter b { font-size: 30px; }
    .counter span { font-size: 12px; }
    .goal { flex: 1; min-width: 0; padding: 3px 6px; gap: 5px; }
    .goal canvas { width: 24px; height: 24px; }
    .g-text small { font-size: 12px; }
    .g-text em { font-size: 15px; }
    .g-parts { font-size: 12px; }
    .elan { padding: 3px 6px; }
    .e-name { font-size: 12px; }
    .g-bar { height: 5px; }
    .g-num { font-size: 14px; }
    .g-num small { font-size: 10px; }
    .hint { font-size: 20px; }
    .tname { font-size: 16px; }
    .hpbar { height: 6px; }
    .hpnum { font-size: 11px; }
    .mute { top: 6px; width: 24px; height: 24px; font-size: 15px; }
    .float { font-size: 22px; }
    .float.big { font-size: 34px; }
    .banner { font-size: 24px; }
  }
</style>
