<script lang="ts">
	import {
		lend,
		type Game,
		type Rates,
		green,
		previewEcho,
		toggleLoop,
		readyCore,
		signal,
		nextCore,
		timeToSignal,
		count,
		collapse,
	} from '../game/engine';
	import { nodes, pairs, primary, mixed } from '../game/content';
	import { fmt, live, time } from '../game/format';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import Check from 'lucide-svelte/icons/check';
	import Disc3 from 'lucide-svelte/icons/disc-3';
	import RotateCw from 'lucide-svelte/icons/rotate-cw';
	import Zap from 'lucide-svelte/icons/zap';
	let {
		s,
		q,
		id,
		change,
		record,
	}: { s: Game; q: Rates; id: number; change: (message?: string) => void; record: () => void } = $props();
	const echo = $derived(previewEcho(s));
	const groups = $derived(
		Array.from({ length: q.maxSize }, (_, i) => green(s, q.available, i + 1, q.heat) * q.greenAmp),
	);
	const n = $derived(count(s, primary));
</script>

{#snippet slider(
	label: string,
	value: number,
	min: number,
	max: number,
	step: number,
	unit: string,
	update: (value: number) => void,
)}
	<label class="slider">
		<span>{label} <strong>{value}{unit}</strong></span>
		<input
			type="range"
			{min}
			{max}
			{step}
			{value}
			disabled={min === max}
			aria-label={label}
			oninput={(evt) => {
				update(evt.currentTarget.valueAsNumber);
				change();
			}}
		/>
	</label>
{/snippet}
{#snippet meter(value: number)}
	<div class="meter"><div style:transform={'scaleX(' + Math.min(1, value) + ')'}></div></div>
{/snippet}

{#if id === 0}
	{@const track = signal(s)}
	{@const eta = timeToSignal(s, q, track.to)}
	{@const goal = !n ? 'Next core' : n < 3 ? 'Next color' : !s.open[7] ? 'Next mix' : 'Next power of 10'}
	<div class="line"><span>Signal</span><strong>{live(s.bits)} bits</strong></div>
	{@render meter(track.progress)}
	<div class="line muted">
		<span>{goal} · {fmt(track.to)} bits</span>
		<span>{track.progress >= 1 ? 'Ready' : eta < 0.1 ? '<0.1s left' : fmt(eta) + 's left'}</span>
	</div>
	{#if n > 0}
		<p class="note">
			<Zap size={16} />Auto · {#if readyCore(s)}+{fmt(readyCore(s), 0)}
				{readyCore(s) === 1 ? 'core' : 'cores'} queued{:else}Next payout at {fmt(nextCore(s))} bits{/if}
		</p>
	{:else}
		<button
			class="primary wide"
			disabled={!readyCore(s)}
			onclick={() => {
				if (collapse(s)) change('Bits reset. Clock levels and upgrades kept.');
			}}
		>
			<RotateCw size={17} />
			{readyCore(s)
				? 'Reset bits for +' + fmt(readyCore(s)) + (readyCore(s) === 1 ? ' core' : ' cores')
				: 'Reset at ' + fmt(track.to) + ' bits'}
		</button>
	{/if}
	<div class="line muted">
		<span>Clock +{fmt(q.clockRate)} bits/s</span><span>
			{fmt(s.cores)} total {s.cores === 1 ? 'core' : 'cores'}
		</span>
	</div>
{:else if id === 1}
	<div class="line">
		<span>Power curve</span><strong>{q.emitters} {q.emitters === 1 ? 'emitter' : 'emitters'}</strong>
	</div>
	<div class="histogram" aria-hidden="true">
		{#each Array(s.owned[1][0] ? 60 : 40) as _, i}
			{@const x = (i + 1) / 20 / q.peak}
			<i style:height={(200 * x) / (1 + x * x) + '%'} class:bright={(i + 1) * 5 <= s.drive}></i>
		{/each}
	</div>
	{@render slider('Drive', s.drive, 5, s.owned[1][0] ? 300 : 200, 2.5, '%', (v) => (s.drive = v))}
	<div class="line">
		<span>Heat <b>{fmt(q.heat * 100)}%</b></span>
		<button
			class="chip"
			onclick={() => {
				s.drive = Math.min(Math.round(q.peak * 200) / 2, s.owned[1][0] ? 300 : 200);
				change();
			}}
		>
			Peak {fmt(q.peak * 100)}%
		</button>
		{#if s.owned[1][4]}<button
				class="chip"
				class:on={s.split}
				onclick={() => {
					s.split = !s.split;
					change();
				}}
			>
				Split rail
			</button>{/if}
	</div>
{:else if id === 2}
	<div class="line"><span>{q.available} living cells</span><strong>+{fmt(q.native[1])} G/s</strong></div>
	<div class="histogram">
		{#each groups as rate, i}
			<button
				style:height={Math.max(14, (100 * rate) / Math.max(...groups)) + '%'}
				class:bright={i + 1 === q.size}
				title={'Group ' + (i + 1) + ' · ' + fmt(rate) + ' G/s'}
				aria-label={'Group of ' + (i + 1)}
				onclick={() => {
					s.size = i + 1;
					change();
				}}
			></button>
		{/each}
	</div>
	{@render slider('Group size', q.size, 1, q.maxSize, 1, '', (v) => (s.size = v))}
	{#if s.open[3]}
		{@render slider('Lend cells to Blue', s.loan, 0, q.cells - 1, 1, '', (v) => lend(s, v))}
	{:else}<p class="small">The bars compare production at each group size.</p>{/if}
{:else if id === 3}
	<div class="line">
		<span>{q.slots} slots · {q.data} data</span><strong>{fmt(q.potential)} / {fmt(q.ceiling)} reads/s</strong>
	</div>
	<div class="memory" aria-hidden="true">
		{#each Array(q.slots) as _, i}<i class:bright={i < q.d} class:header={s.local && i === q.slots - 1}
			></i>{/each}
	</div>
	{@render slider('Dictionary slots', q.d, 0, q.capacity - (s.local ? 2 : 1), 1, '', (v) => (s.dict = v))}
	<div class="line">
		<span class="small">
			{q.potential > q.ceiling ? 'Read ports are limiting output.' : 'Compression within capacity.'}
		</span>
		{#if s.owned[3][4]}<button
				class="chip"
				class:on={s.local}
				onclick={() => {
					s.local = !s.local;
					change();
				}}
			>
				Partitions
			</button>{/if}
	</div>
	{#if s.owned[3][2]}
		{@render slider('Process red receipts', s.cache, 0, 90, 5, '%', (v) => (s.cache = v))}
		<p class="small">
			{live(s.pending)} R queued · {live(s.credit)} R credit · costs {fmt(q.processing)} B/s
		</p>
	{/if}
{:else if mixed.includes(id)}
	{@const pair = pairs[id - 4]}
	<div class="recipe">
		{#each pair as input, i}
			{#if i}+{/if}<b style:color={nodes[input].color}>{nodes[input].mark}</b>
		{/each}
		<ArrowRight size={18} /><b style:color={nodes[id].color}>{nodes[id].mark}</b>
		<span class="spacer"></span><strong>+{fmt(q.flow[id])}/s</strong>
	</div>
	{@render slider('Input share', s.route[id - 4], 0, 45, 5, '%', (v) => (s.route[id - 4] = v))}
	<p class="small">Draws {fmt(q.feeds[id - 4])}/s from each color before recovery.</p>
	<div class="line muted">
		<span>Limited by {nodes[q.gross[pair[0] - 1] <= q.gross[pair[1] - 1] ? pair[0] : pair[1]].name}</span><b>
			+{fmt(q.flow[id] * (s.discoveries[4] ? 9 : 3))} bits/s
		</b>
	</div>
	{#if id === 4}
		<div class="line">
			<span>Focus +{fmt(q.brass * 100)}%</span>
			{#each primary as i}<button
					class="chip"
					class:on={s.target === i}
					onclick={() => {
						s.target = i;
						change();
					}}
				>
					{nodes[i].name}
				</button>{/each}
		</div>
	{:else if id === 5}
		{@render slider('Reclaim inputs', s.recycle, 0, 100, 5, '%', (v) => (s.recycle = v))}
		<p class="small">
			{fmt((0.2 + 0.04 * s.levels[5][1]) * s.recycle + (s.discoveries[5] ? 10 : 0))}% returned · ×{fmt(
				2 - s.recycle / 100,
				2,
			)} cyan
		</p>
	{:else}
		<div class="line">
			<span>×{fmt(q.resonance, 2)} amplifier</span>
			<button
				class="chip"
				disabled={s.owned[6][5]}
				class:on={!s.record || s.owned[6][5]}
				onclick={() => {
					s.record = false;
					change();
				}}
			>
				Live RGB
			</button>
			<button
				class="chip"
				disabled={s.owned[6][5]}
				class:on={s.record || s.owned[6][5]}
				onclick={() => {
					s.record = true;
					change();
				}}
			>
				Recording
			</button>
		</div>
	{/if}
{:else}
	<div class="line">
		<span>
			{echo.ready
				? 'Next +' + echo.shardStep + ' at ' + fmt(echo.nextTier) + ' each'
				: 'Produce ' + fmt(echo.goal) + ' of each mix'}
		</span>
		<small>Spending is safe</small>
	</div>
	{#each mixed as i}
		<div class="goal" style:--tone={nodes[i].color}>
			<b>{nodes[i].mark}</b>{@render meter(s.made[i] / (echo.ready ? echo.nextTier : echo.goal))}
			<span>{s.made[i] >= (echo.ready ? echo.nextTier : echo.goal) ? 'Ready' : live(s.made[i])}</span>
		</div>
	{/each}
	<button class="primary wide" disabled={!echo.ready} onclick={record}>
		<Disc3 size={19} />{echo.ready
			? 'Record echo · +' + fmt(echo.shards) + (echo.shards === 1 ? ' shard' : ' shards')
			: 'Complete the signal'}
	</button>
	<div class="line muted">
		<span>Last {s.samples.length}s · {fmt(q.playback * 100)}% replay</span>
		{#each echo.native as v, i}<b style:color={nodes[i + 1].color}>+{fmt(v * q.playback)}/s</b>{/each}
	</div>
	{#each s.loops as loop}
		<button
			class="loop"
			class:on={s.active.includes(loop.id)}
			aria-pressed={s.active.includes(loop.id)}
			title={s.active.includes(loop.id) ? 'Stop playing this recording' : 'Play this recording'}
			onclick={() => {
				toggleLoop(s, loop.id);
				change();
			}}
		>
			{#if s.active.includes(loop.id)}<Check size={16} />{/if}Echo {loop.id}<small>
				{time(loop.duration)}
			</small><span class="spacer"></span>
			{#each loop.native as v, i}<b style:color={nodes[i + 1].color}>+{fmt(v * q.playback)}</b>{/each}
		</button>
	{/each}
{/if}
