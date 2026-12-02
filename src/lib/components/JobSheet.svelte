<!-- Fiche du métier affiché : sceau de niveau, maîtrise, outils à acheter. -->
<script>
  import { untrack } from 'svelte';
  import { icon } from '../game/icons.js';
  import { xpFor, rankFor, fmt, canPay, BRANCHES, rank, pointsLeft, canLearn } from '../game/jobs.js';
  import { game, buy, learnTalent } from '../game/game.svelte.js';

  let { job } = $props();
  let view = $state('forge'); // onglet du panneau : 'forge' ou 'talents'
  const pts = $derived(job.talents ? pointsLeft(p) : 0);
  const p = $derived(game.jobs[job.id]);
  const need = $derived(xpFor(p.lvl));

  // Le sceau ne s'imprime qu'au passage de niveau, pas en changeant d'onglet
  let stamp = $state(0);
  let last = untrack(() => ({ id: job.id, lvl: p.lvl })); // valeurs de départ, voulues telles quelles
  $effect(() => {
    if (job.id === last.id && p.lvl > last.lvl) stamp++;
    last = { id: job.id, lvl: p.lvl };
  });
</script>

<div class="sheet-head">
  {#key stamp}
    <div class="seal" class:stamp={stamp > 0} role="img" aria-label="Niveau {p.lvl}"><div><small>NIV</small>{p.lvl}</div></div>
  {/key}
  <div>
    <h2>{job.name}</h2>
    <div class="rank">{rankFor(job, p.lvl)}</div>
  </div>
</div>

<div class="tube" role="progressbar" aria-label="Maîtrise" aria-valuemin="0" aria-valuenow={p.xp} aria-valuemax={need}>
  <!-- Nouvelle barre à chaque niveau (et à chaque métier) : sinon elle se viderait à reculons -->
  {#key `${job.id}:${p.lvl}`}
    <i style:width="calc({(p.xp / need) * 100}% - 8px)"></i>
  {/key}
</div>
<div class="xp"><span>Maîtrise</span><span>{p.xp} / {need}</span></div>

{#if job.mode === 'tree'}
  <!-- Métier « forge » : l'inventaire juste au-dessus de la forge, pour voir d'un coup d'œil ce qu'on peut payer -->
  <h3>Besace</h3>
  <ul class="inv">
    {#each job.items as it (it.key)}
      {@const n = p[it.key] ?? 0}
      <li class:none={!n} title={it.hint ? `${it.label} — ${it.hint}` : it.label}>
        <canvas aria-hidden="true" {@attach icon(it.icon, 3)}></canvas>
        <span><b>{fmt(n)}</b>{it.label}</span>
      </li>
    {/each}
  </ul>

  <div class="views" role="tablist" aria-label="Panneau">
    <button role="tab" class:on={view === 'forge'} aria-selected={view === 'forge'} onclick={() => (view = 'forge')}>Forge</button>
    <button role="tab" class:on={view === 'talents'} aria-selected={view === 'talents'} onclick={() => (view = 'talents')}>
      Talents {#if pts > 0}<span class="pts">{pts}</span>{/if}
    </button>
  </div>

  {#if view === 'talents'}
    <p class="pts-line">{pts > 0 ? `${pts} point${pts > 1 ? 's' : ''} à dépenser` : 'Chaque niveau rapporte 1 point de talent.'}</p>
    {#each BRANCHES as br (br.key)}
      <h4>{br.name}</h4>
      {#each job.talents.filter((t) => t.branch === br.key) as t (t.key)}
        {@const r = rank(p, t.key)}
        {@const locked = t.req && rank(p, t.req[0]) < t.req[1]}
        {@const can = canLearn(p, t)}
        <button class="talent" class:locked class:can class:maxed={r >= t.max} disabled={!can} onclick={() => learnTalent(job.id, t.key)}
          title={locked ? `Requiert : ${job.talents.find((x) => x.key === t.req[0]).name} ${t.req[1]}` : can ? 'Prendre ce talent (1 point)' : ''}>
          <span class="t-text">
            <b>{t.name}</b>
            <em>{locked ? `Requiert ${job.talents.find((x) => x.key === t.req[0]).name} (${t.req[1]})` : t.desc}</em>
          </span>
          <span class="pips" aria-label="Rang {r} sur {t.max}">{#each Array(t.max) as _, i (i)}<i class:on={i < r}></i>{/each}</span>
          <span class="plus" aria-hidden="true">{r >= t.max ? '✓' : '+'}</span>
        </button>
      {/each}
    {/each}
  {:else}
  {#if p.tier > 0}
    <div class="owned" aria-label="Outils possédés">
      {#each job.tools.slice(0, p.tier) as tool (tool.name)}
        <span class="chip" class:cur={tool === job.tools[p.tier - 1]} title="{tool.name} : {tool.desc}"><canvas aria-hidden="true" {@attach icon(tool.icon, 2)}></canvas>{tool.name}</span>
      {/each}
    </div>
  {/if}
  {#if p.tier >= job.tools.length}<p class="all">Toutes les haches sont forgées.</p>{/if}
  {#each job.tools as tool, k (tool.name)}
    {#if k >= p.tier}
      {@const open = p.lvl >= tool.lvl}
      {@const next = k === p.tier}
      {@const ready = next && open && canPay(p, tool.cost)}
      {@const known = k <= p.tier + 1}
      <!-- Échelle : l'outil suivant en clair, le suivant en silhouette, les autres en mystère -->
      <button class="upg" class:next class:locked={!open} class:ready class:mystery={!known} disabled={!ready} onclick={() => buy(job.id, k)}
        title={ready ? `Forger : ${tool.name}` : !open ? `Se débloque au niveau ${tool.lvl}` : 'Il manque des ressources'}>
        <canvas aria-hidden="true" {@attach icon(tool.icon, 3, { silhouette: !open })}></canvas>
        <span class="what">
          {known ? tool.name : '???'}
          <em>{#if !open}Niveau {tool.lvl}{#if known} · {tool.desc}{/if}{:else}{tool.desc}{/if}</em>
          {#if open && known}
            <span class="recipe">
              {#each Object.entries(tool.cost) as [key, v] (key)}
                {@const it = job.items.find((i) => i.key === key)}
                <span class:ok={(p[key] ?? 0) >= v}><canvas aria-hidden="true" {@attach icon(it.icon, 2)}></canvas>{fmt(Math.min(p[key] ?? 0, v))}/{fmt(v)}</span>
              {/each}
            </span>
          {/if}
        </span>
        <span class="cost">{ready ? 'Forger' : !open ? `🔒 ${tool.lvl}` : ''}</span>
      </button>
    {/if}
  {/each}
  {/if}
{:else}
<h3>Outils</h3>
<!-- Outils acquis : une ligne compacte d'icônes ; seuls les outils à venir prennent de la place -->
<div class="owned" aria-label="Outils acquis">
  {#each job.tools.slice(0, p.tier) as tool (tool.name)}
    <span class="chip" title="{tool.name} : {tool.desc}"><canvas aria-hidden="true" {@attach icon(tool.icon, 2)}></canvas>{tool.name}</span>
  {/each}
</div>
{#if p.tier >= job.tools.length}<p class="all">Tous les outils sont acquis.</p>{/if}
{#each job.tools as tool, k (tool.name)}
  {#if k >= p.tier}
  {@const owned = k < p.tier}
  {@const next = k === p.tier}
  {@const affordable = next && game.coins >= tool.cost}
  {@const hint = owned ? 'Déjà acquis' : affordable ? `Acheter pour ${fmt(tool.cost)} deniers` : next ? `Il manque ${fmt(tool.cost - game.coins)} deniers` : `Il faut d’abord : ${job.tools[k - 1].name}`}
  <button class="upg" class:done={owned} class:next class:ready={affordable} disabled={!affordable} title={hint} onclick={() => buy(job.id, k)}>
    <canvas aria-hidden="true" {@attach icon(tool.icon)}></canvas>
    <span class="what">{tool.name}<em>{tool.desc}</em></span>
    <span class="cost">{owned ? '✓ acquis' : `${fmt(tool.cost)} ✦`}</span>
  </button>
  {/if}
{/each}

{/if}

<style>
  .sheet-head { display: flex; align-items: center; gap: 14px; }
  /* Sceau de cire rouge, bord dentelé */
  .seal {
    flex: none;
    width: 62px;
    height: 62px;
    display: grid;
    place-items: center;
    text-align: center;
    background: radial-gradient(circle at 38% 35%, #c0442e, var(--blood) 55%, #4e130d);
    clip-path: polygon(50% 0, 62% 8%, 76% 4%, 82% 18%, 96% 24%, 92% 38%, 100% 50%, 92% 62%, 96% 76%, 82% 82%, 76% 96%, 62% 92%, 50% 100%, 38% 92%, 24% 96%, 18% 82%, 4% 76%, 8% 62%, 0 50%, 8% 38%, 4% 24%, 18% 18%, 24% 4%, 38% 8%);
    color: #f4d6b0;
    text-shadow: 2px 2px 0 #3a0d08;
    font-size: 22px;
    line-height: 0.8;
  }
  .seal.stamp { animation: stamp 0.4s steps(4); }
  .seal small { display: block; font-size: 13px; letter-spacing: 0.1em; opacity: 0.8; }
  @keyframes stamp { from { transform: scale(1.5) rotate(-12deg); opacity: 0; } }
  h2 { font: normal 40px/1 var(--title); color: var(--brass-hi); text-shadow: 2px 2px 0 #000; }
  .rank { color: var(--dim); font-size: 18px; }

  /* Tube de maîtrise : laiton en fusion, graduations tous les 10 % */
  .tube {
    position: relative;
    height: 18px;
    margin: 14px 0 4px;
    background: #070505;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 2px var(--brass-lo), 0 0 0 2px #2e241b;
  }
  .tube i {
    position: absolute;
    inset: 4px auto 4px 4px;
    max-width: calc(100% - 8px);
    background: linear-gradient(#fff1c2 0 20%, #e6b04a 20% 60%, #a86a1e 60%);
    box-shadow: 0 0 10px rgba(244, 172, 52, 0.45);
    transition: width 0.3s steps(8);
  }
  .tube::after {
    content: '';
    position: absolute;
    inset: 4px;
    background: repeating-linear-gradient(90deg, transparent 0 calc(10% - 2px), rgba(0, 0, 0, 0.55) calc(10% - 2px) 10%);
  }
  .xp { display: flex; justify-content: space-between; font-size: 18px; color: var(--dim); }

  .owned { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
  .chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 4px; font-size: 16px; color: #9ab87a; background: #120e0c; border: 1px solid #2e3a22; }
  .chip canvas { width: 20px; height: 20px; }
  .all { margin: 0 0 6px; color: var(--dim); font-size: 17px; }

  .upg {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 6px 8px;
    margin-bottom: 6px;
    text-align: left;
    background: #120e0c;
    border: 2px solid var(--ink);
    box-shadow: inset 0 0 0 1px #2e241b;
  }
  .upg canvas { width: 32px; height: 32px; flex: none; }
  .what { flex: 1; }
  .upg em { display: block; font-style: normal; font-size: 16px; color: var(--dim); }
  .cost { color: var(--dim); white-space: nowrap; }
  .upg.next .cost { color: var(--brass-hi); }
  .upg.ready { cursor: pointer; box-shadow: inset 0 0 0 1px var(--brass-lo); }
  .upg.ready:hover { box-shadow: inset 0 0 0 1px var(--brass), 0 0 14px rgba(244, 172, 52, 0.2); }
  .upg.done { opacity: 0.55; }
  .upg.done .cost { color: #7aa060; }

  /* Inventaire du métier */
  .inv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin: 0 0 4px; padding: 0; list-style: none; }
  .inv li { display: flex; align-items: center; gap: 6px; padding: 4px 6px; background: #0d0a09; border: 2px solid var(--ink); box-shadow: inset 2px 2px 0 #000, inset -2px -2px 0 #2e241b; }
  .inv canvas { width: 28px; height: 28px; flex: none; }
  .inv span { display: flex; flex-direction: column; font-size: 13px; color: var(--dim); line-height: 1.05; min-width: 0; }
  .inv b { font-weight: normal; font-size: 22px; color: var(--brass-hi); }
  .inv li.none canvas { opacity: 0.35; }
  .inv li.none b { color: var(--dim); }

  /* Échelle de la forge */
  .chip.cur { color: var(--brass-hi); border-color: var(--brass-lo); }
  .recipe { display: flex; flex-wrap: wrap; gap: 2px 10px; margin-top: 3px; font-size: 16px; color: var(--dim); }
  .recipe span { display: inline-flex; align-items: center; gap: 3px; }
  .recipe canvas { width: 18px; height: 18px; }
  .recipe .ok { color: #9ab87a; }
  .upg.locked { opacity: 0.75; }
  .upg.locked .cost { color: var(--dim); }
  .upg.mystery { opacity: 0.45; }
  /* Onglets du panneau */
  .views { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin: 14px 0 8px; }
  .views button { font: 24px var(--title); color: var(--dim); background: #120e0c; border: 2px solid var(--ink); box-shadow: inset 0 0 0 1px #2e241b; padding: 4px 0 2px; cursor: pointer; }
  .views button.on { color: var(--brass-hi); background: #2a1f17; box-shadow: inset 0 0 0 2px var(--brass); }
  .pts { display: inline-block; min-width: 22px; padding: 0 6px; margin-left: 4px; font: 18px var(--font); color: #fff1c2; background: var(--blood); border: 2px solid #000; vertical-align: 3px; animation: ptspulse 1s steps(4) infinite alternate; }
  @keyframes ptspulse { to { box-shadow: 0 0 12px rgba(244, 172, 52, 0.8); } }
  .pts-line { margin: 0 0 4px; color: var(--text); font-size: 17px; }

  /* Talents */
  h4 { margin: 10px 0 4px; font: normal 20px var(--title); color: var(--brass); }
  .talent { display: flex; align-items: center; gap: 8px; width: 100%; padding: 5px 8px; margin-bottom: 5px; text-align: left; font: inherit; color: var(--text); background: #120e0c; border: 2px solid var(--ink); box-shadow: inset 0 0 0 1px #2e241b; }
  .t-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .t-text b { font-weight: normal; font-size: 18px; color: var(--brass-hi); }
  .t-text em { font-style: normal; font-size: 15px; color: var(--dim); }
  .pips { display: flex; gap: 3px; }
  .pips i { width: 9px; height: 9px; background: #070505; border: 1px solid var(--brass-lo); }
  .pips i.on { background: var(--brass-hi); box-shadow: 0 0 6px rgba(244, 172, 52, 0.6); }
  .plus { width: 26px; text-align: center; font-size: 22px; color: var(--dim); }
  .talent.can { cursor: pointer; box-shadow: inset 0 0 0 1px var(--brass-lo); }
  .talent.can .plus { color: #ffe8b0; }
  .talent.can:hover { box-shadow: inset 0 0 0 2px var(--ember), 0 0 12px rgba(244, 172, 52, 0.3); }
  .talent.locked { opacity: 0.45; }
  .talent.maxed .plus { color: #9ab87a; }

  .upg.ready { animation: forge 1.1s steps(6) infinite; }
  .upg.ready .cost { color: #ffe8b0; font: 22px var(--title); }
  @keyframes forge { 50% { box-shadow: inset 0 0 0 2px var(--ember), 0 0 18px rgba(244, 172, 52, 0.45); } }
</style>
