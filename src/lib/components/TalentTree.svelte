<!--
  Arbre de talents, ouvert en grand par-dessus le jeu.
  Une souche en bas, quatre branches (Puissance, Rendement, Flair, Élan) qui montent vers les talents.
  Les branches s'allument en or à mesure qu'on prend les talents. Clic sur un nœud = sa fiche ; bouton pour le prendre.
-->
<script>
  import Frame from './Frame.svelte';
  import { icon } from '../game/icons.js';
  import { BRANCHES, rank, pointsLeft, canLearn } from '../game/jobs.js';
  import { game, learnTalent } from '../game/game.svelte.js';

  let { job, onclose } = $props();
  const p = $derived(game.jobs[job.id]);
  const pts = $derived(pointsLeft(p));
  const W = 800, H = 470, ROOT = [400, 452];

  let sel = $state(null);
  let hover = $state(null); // talent survolé (infobulle)
  const hovT = $derived(job.talents.find((t) => t.key === hover) ?? null);
  const selT = $derived(job.talents.find((t) => t.key === sel) ?? null);
  const byKey = $derived(Object.fromEntries(job.talents.map((t) => [t.key, t])));

  const nodeState = (t) => {
    const r = rank(p, t.key);
    if (r >= t.max) return 'max';
    if (r > 0) return canLearn(p, t) ? 'owned can' : 'owned';
    if (t.req && rank(p, t.req[0]) < t.req[1]) return 'locked';
    return canLearn(p, t) ? 'can' : 'open';
  };

  // Branches : souche → base de chaque branche → premiers talents ; puis prérequis → talent
  const segments = $derived.by(() => {
    const segs = [];
    for (const br of BRANCHES) {
      const firsts = job.talents.filter((t) => t.branch === br.key && !t.req);
      const lit = firsts.some((t) => rank(p, t.key) > 0);
      segs.push({ d: `M${ROOT[0]} ${ROOT[1]} C ${ROOT[0]} ${br.at[1] + 30}, ${br.at[0]} ${br.at[1] + 40}, ${br.at[0]} ${br.at[1]}`, lit, w: 16 });
      for (const t of firsts) segs.push({ d: `M${br.at[0]} ${br.at[1]} C ${br.at[0]} ${br.at[1] - 50}, ${t.at[0]} ${t.at[1] + 60}, ${t.at[0]} ${t.at[1]}`, lit: rank(p, t.key) > 0, w: 11 });
    }
    for (const t of job.talents) if (t.req) {
      const a = byKey[t.req[0]].at;
      segs.push({ d: `M${a[0]} ${a[1]} C ${a[0]} ${a[1] - 60}, ${t.at[0]} ${t.at[1] + 60}, ${t.at[0]} ${t.at[1]}`, lit: rank(p, t.key) > 0, w: 8 });
    }
    return segs;
  });

  function onkey(e) {
    if (e.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={onkey} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={onclose}>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="box" role="dialog" aria-modal="true" aria-label="Talents du {job.name.toLowerCase()}" tabindex="-1" onclick={(e) => e.stopPropagation()}>
    <Frame>
      <header>
        <h2>Talents du {job.name.toLowerCase()}</h2>
        <span class="pts" class:has={pts > 0}>{pts} point{pts > 1 ? 's' : ''}</span>
        <button class="close" onclick={onclose} aria-label="Fermer">✕</button>
      </header>

      <div class="scroll">
      <div class="tree" style:aspect-ratio="{W} / {H}">
        <svg viewBox="0 0 {W} {H}" aria-hidden="true">
          <!-- Branches : contour sombre, bois, puis or quand elles sont « allumées » -->
          {#each segments as s, i (i)}
            <path d={s.d} stroke="#0a0807" stroke-width={s.w + 6} fill="none" stroke-linecap="round" />
            <path d={s.d} stroke={s.lit ? '#b08a4a' : '#3a2b1f'} stroke-width={s.w} fill="none" stroke-linecap="round" />
            <path d={s.d} stroke={s.lit ? '#fff1c2' : '#5a4430'} stroke-width={Math.max(2, s.w / 4)} fill="none" stroke-linecap="round" opacity={s.lit ? 0.8 : 0.6} transform="translate(-2 -2)" />
          {/each}
          <!-- Souche -->
          <path d="M360 470 L372 432 Q400 418 428 432 L440 470 Z" fill="#3a2b1f" stroke="#0a0807" stroke-width="5" />
          <ellipse cx="400" cy="434" rx="28" ry="7" fill="#8d6c48" stroke="#0a0807" stroke-width="4" />
          <ellipse cx="400" cy="434" rx="14" ry="3.5" fill="none" stroke="#4f3826" stroke-width="2" />
        </svg>

        {#each BRANCHES as br (br.key)}
          <span class="blabel" style:left="{(br.at[0] / W) * 100}%" style:top="{(br.at[1] / H) * 100}%">{br.name}</span>
        {/each}

        {#each job.talents as t (t.key)}
          {@const r = rank(p, t.key)}
          <button class="node {nodeState(t)}" class:sel={sel === t.key} style:left="{(t.at[0] / W) * 100}%" style:top="{(t.at[1] / H) * 100}%"
            onclick={() => (sel = t.key)} aria-label="{t.name}, rang {r} sur {t.max}"
            onpointerenter={(e) => e.pointerType === 'mouse' && (hover = t.key)} onpointerleave={() => (hover = null)}
            onfocus={() => (hover = t.key)} onblur={() => (hover = null)}>
            <span class="medal"><canvas aria-hidden="true" {@attach icon(t.icon, 3, { silhouette: nodeState(t) === 'locked' })}></canvas></span>
            <span class="rank" class:zero={r === 0}>{r} / {t.max}</span>
            <span class="pips">{#each Array(t.max) as _, i (i)}<i class:on={i < r}></i>{/each}</span>
            <span class="name">{t.name}</span>
          </button>
        {/each}
        <!-- Infobulle au survol : tout le détail, sans cliquer -->
        {#if hovT}
          {@const r = rank(p, hovT.key)}
          {@const locked = hovT.req && rank(p, hovT.req[0]) < hovT.req[1]}
          {@const top = hovT.at[1] < 220}
          {@const side = top ? (hovT.at[0] > W / 2 ? 'left' : 'right') : ''}
          <!-- Rangée du haut : l'infobulle se met à côté du losange, pour ne pas cacher la rangée du dessous -->
          <div class="tip {side}" style:left="{side ? (hovT.at[0] / W) * 100 : Math.min(82, Math.max(18, (hovT.at[0] / W) * 100))}%" style:top="{(hovT.at[1] / H) * 100}%" role="tooltip">
            <b>{hovT.name}</b>
            <span class="tip-rank">Rang {r} / {hovT.max}</span>
            <span>{hovT.desc}{hovT.max > 1 ? ' (par rang)' : ''}</span>
            {#if locked}<em>Requiert : {byKey[hovT.req[0]].name} rang {hovT.req[1]}</em>
            {:else if r >= hovT.max}<span class="ok">Maîtrisé</span>
            {:else if pts > 0}<span class="ok">Clic pour le choisir · 1 point</span>
            {:else}<span class="dim">Il faut un point de talent (prochain niveau)</span>{/if}
          </div>
        {/if}
      </div>
      </div>

      <!-- Fiche du talent choisi -->
      <div class="sheet">
        {#if selT}
          {@const r = rank(p, selT.key)}
          {@const locked = selT.req && rank(p, selT.req[0]) < selT.req[1]}
          <canvas aria-hidden="true" {@attach icon(selT.icon, 3)}></canvas>
          <div class="txt">
            <b>{selT.name} <small>rang {r} / {selT.max}</small></b>
            <span>{selT.desc}</span>
            {#if locked}<em>Requiert : {byKey[selT.req[0]].name} rang {selT.req[1]}</em>{/if}
          </div>
          <button class="take" disabled={!canLearn(p, selT)} onclick={() => learnTalent(job.id, selT.key)}>
            {r >= selT.max ? 'Maîtrisé' : locked ? 'Verrouillé' : pts > 0 ? 'Prendre · 1 point' : 'Pas de point'}
          </button>
        {:else}
          <span class="help">Choisis un talent pour voir ce qu'il apporte. Chaque niveau rapporte 1 point.</span>
        {/if}
      </div>
    </Frame>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(4, 3, 3, 0.78);
    animation: fade 0.15s steps(3);
  }
  @keyframes fade { from { opacity: 0; } }
  /* Marge intérieure = place des coins ornementés du cadre (ils dépassent de 12 px) :
     sans elle, la fenêtre « déborde » et des barres de défilement apparaissent */
  /* Largeur bornée aussi par la hauteur d'écran : l'arbre tient toujours entier, sans défiler */
  .box { width: min(944px, 100%, calc((100dvh - 250px) * 800 / 470 + 74px)); max-height: 100%; padding: 12px; overflow: hidden auto; }
  @media (max-width: 600px) { .box { width: 100%; } }

  header { display: flex; align-items: center; gap: 14px; margin: 2px 4px 6px; }
  h2 { flex: 1; margin: 0; font: normal clamp(26px, 4vw, 38px) var(--title); color: var(--brass-hi); text-shadow: 2px 2px 0 #000; }
  .pts { font-size: 20px; color: var(--dim); padding: 2px 10px; border: 2px solid #2e241b; }
  .pts.has { color: #fff1c2; background: var(--blood); border-color: #000; animation: glow 1s steps(4) infinite alternate; }
  @keyframes glow { to { box-shadow: 0 0 14px rgba(244, 172, 52, 0.8); } }
  .close { font: 22px var(--font); width: 36px; height: 36px; color: var(--brass-hi); background: #120e0c; border: 2px solid var(--ink); box-shadow: inset 0 0 0 1px var(--brass-lo); cursor: pointer; }

  .tree {
    position: relative;
    width: 100%;
    background:
      radial-gradient(ellipse at 50% 100%, rgba(244, 172, 52, 0.08), transparent 60%),
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.015) 0 2px, transparent 2px 6px),
      #0d0a09;
    border: 3px solid var(--ink);
    box-shadow: inset 0 0 0 2px #2e241b;
  }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }

  .blabel {
    position: absolute;
    transform: translate(-50%, -50%);
    padding: 1px 10px 3px;
    font: 20px var(--title);
    color: var(--brass);
    background: #120e0c;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px var(--brass-lo);
    white-space: nowrap;
  }

  .node {
    position: absolute;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    padding: 0;
    font: inherit;
    color: var(--dim);
    background: none;
    border: none;
    cursor: pointer;
    width: 120px;
  }
  .medal {
    display: grid;
    place-items: center;
    width: clamp(40px, 7.5vw, 66px);
    aspect-ratio: 1;
    background: radial-gradient(circle at 40% 35%, #2a211a, #0d0a09);
    border: 3px solid #000;
    box-shadow: 0 0 0 3px #3a2b1f, inset 0 0 0 2px #1a1411;
    transform: rotate(45deg); /* losange, comme une pierre sertie */
  }
  .medal canvas { width: 62%; transform: rotate(-45deg); }
  /* Rang : pastille chiffrée sur le coin du losange + jauge de pastilles bien dégagée dessous */
  .rank {
    position: absolute;
    top: -6px;
    left: calc(50% + 18px);
    padding: 0 6px 1px;
    white-space: nowrap;
    line-height: 1.1;
    font-size: 16px;
    color: #000;
    background: var(--brass-hi);
    border: 2px solid #000;
    z-index: 1;
  }
  .rank.zero { color: var(--dim); background: #1a1411; border-color: #3a2b1f; }
  .node.max .rank { background: #fff1c2; }
  .pips { display: flex; gap: 3px; margin-top: 14px; }
  .pips i { width: 11px; height: 11px; background: #070505; border: 2px solid #5a4430; }
  .pips i.on { background: var(--brass-hi); border-color: #000; box-shadow: 0 0 6px rgba(244, 172, 52, 0.8); }
  .name { font-size: clamp(12px, 1.8vw, 16px); line-height: 1; text-shadow: 1px 1px 0 #000; white-space: nowrap; }

  /* États */
  .node.locked { opacity: 0.45; }
  .node.open .medal { box-shadow: 0 0 0 3px #5a4430, inset 0 0 0 2px #1a1411; }
  .node.can .medal { box-shadow: 0 0 0 3px var(--brass), 0 0 14px rgba(244, 172, 52, 0.55); animation: can 1s steps(4) infinite alternate; }
  .node.can .name { color: #ffe8b0; }
  @keyframes can { to { box-shadow: 0 0 0 3px #fff1c2, 0 0 22px rgba(244, 172, 52, 0.85); } }
  .node.owned .medal, .node.max .medal { background: radial-gradient(circle at 40% 35%, #6e5236, #2a1d12); box-shadow: 0 0 0 3px var(--brass), inset 0 0 0 2px #8d6c48; }
  .node.owned .name, .node.max .name { color: var(--brass-hi); }
  .node.max .medal { box-shadow: 0 0 0 3px #fff1c2, 0 0 16px rgba(244, 172, 52, 0.6), inset 0 0 0 2px #c48a42; }
  .node.sel .medal { outline: 2px dashed #fff1c2; outline-offset: 6px; }
  .node:focus-visible { outline: none; }
  .node:focus-visible .medal { outline: 2px dashed #fff1c2; outline-offset: 6px; }

  /* Infobulle */
  .tip {
    position: absolute;
    z-index: 3;
    width: 250px;
    transform: translate(-50%, calc(-100% - 52px));
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 8px 12px 10px;
    font-size: 16px;
    color: var(--text);
    background: #1c1612;
    border: 2px solid #000;
    box-shadow: inset 0 0 0 2px var(--brass-lo), 0 10px 24px rgba(0, 0, 0, 0.7);
    pointer-events: none;
    animation: tip 0.12s steps(2);
  }
  .tip.right { transform: translate(52px, -50%); }
  .tip.left { transform: translate(calc(-100% - 52px), -50%); }
  @keyframes tip { from { opacity: 0; } }
  .tip b { font: normal 22px var(--title); color: var(--brass-hi); }
  .tip-rank { font-size: 14px; color: var(--dim); }
  .tip em { font-style: normal; color: #c0442e; }
  .tip .ok { color: #9ab87a; }
  .tip .dim { color: var(--dim); }
  @media (hover: none) { .tip { display: none; } }

  /* Fiche */
  .sheet { display: flex; align-items: center; gap: 12px; min-height: 64px; margin-top: 10px; padding: 8px 12px; background: #120e0c; border: 2px solid var(--ink); box-shadow: inset 0 0 0 1px #2e241b; }
  .sheet canvas { width: 40px; height: 40px; flex: none; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .txt b { font: normal 24px var(--title); color: var(--brass-hi); }
  .txt small { font: 15px var(--font); color: var(--dim); margin-left: 8px; }
  .txt span { font-size: 18px; color: var(--text); }
  .txt em { font-style: normal; font-size: 16px; color: #c0442e; }
  .help { color: var(--dim); font-size: 17px; }
  .take { font: 22px var(--title); color: #ffe8b0; padding: 8px 16px 6px; cursor: pointer; background: linear-gradient(#5a2a1a, #3a160e); border: 3px solid var(--ink); box-shadow: inset 0 0 0 2px #b0603a; text-shadow: 2px 2px 0 #000; white-space: nowrap; }
  .take:disabled { color: var(--dim); background: #1a1411; box-shadow: inset 0 0 0 1px #2e241b; cursor: default; }

  /* Sur petit écran, l'arbre garde sa taille et défile horizontalement */
  @media (max-width: 600px) {
    .scroll { overflow-x: auto; }
    .backdrop { padding: 6px; }
    .tree { min-width: 640px; }
    .medal { width: 52px; }
    .name { font-size: 13px; }
    .sheet { flex-wrap: wrap; }
    .take { width: 100%; }
  }
</style>
