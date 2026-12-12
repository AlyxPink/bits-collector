<script lang="ts">
	import {
		lend,
		type Game,
		type Rates,
		green,
		rates,
		previewEcho,
		echoLimit,
		readyCore,
		signal,
		nextCore,
		timeToSignal,
		count,
		collapse,
		gate,
		buy,
	} from '../game/engine';
	import { nodes, pairs, primary, mixed } from '../game/content';
	import { fmt, live } from '../game/format';
	import { estimate } from '../game/goals';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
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
	const mixGoal = $derived(echo.ready ? echo.nextTier : echo.goal);
	const clockRace = $derived.by(() => {
		if (n || !s.owned[0][0] || !readyCore(s)) return '';
		const copy = {
			...s, bank: s.bank.slice(), made: s.made.slice(), peak: s.peak.slice(),
			levels: [s.levels[0].slice(), ...s.levels.slice(1)],
		};
		if (!collapse(copy) || !buy(copy, 0, 0)) return '';
		const target = gate(s, 1);
		const keep = timeToSignal(s, q, target);
		const reset = timeToSignal(copy, rates(copy), target);
		return `First color · Push ${fmt(keep)}s · Reset & buy Clock ${fmt(reset)}s`;
	});

	function mixTime(i: number) {
		const remaining = mixGoal - s.made[i];
		if (remaining <= 0) return 'Ready';
		return q.flow[i] ? estimate(remaining / q.flow[i]) : 'Paused';
	}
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
		{#if clockRace}<p class="small">{clockRace}</p>{/if}
	{/if}
	<div class="line muted">
		<span>Clock +{fmt(q.clockRate)} bits/s</span><span>
			{fmt(s.cores)} total {s.cores === 1 ? 'core' : 'cores'}
		</span>
	</div>
	{#if s.owned[0][1] && n}
		{@const predictEcho = s.open[7] && !s.resets && echo.total < echo.goal}
		<div class="line">
			<span>Route interest <b>×{fmt(q.interest, 2)}</b></span>
			<small>Projected bits/s{predictEcho ? ' · Mix ETA' : ''}</small>
		</div>
		<div class="lens">
			{#each [0, ...primary].filter((i) => s.open[i]) as i}
				{@const name = i === 0 ? 'Clock' : nodes[i].name}
				{@const projection = s.lens === i ? q : rates({ ...s, lens: i })}
				<button
					class="chip"
					class:on={s.lens === i}
					style:--tone={nodes[i].color}
					aria-pressed={s.lens === i}
					aria-label={'Route interest to ' + name}
					title={i === 0
						? fmt(projection.clockRate) + ' bits/s from the Clock'
						: fmt(projection.native[i - 1]) + ' live ' + nodes[i].mark + '/s'}
					onclick={() => {
						s.lens = i;
						change('Unspent cores now boost ' + name + '.');
					}}
				>
					{name}<small>{fmt(projection.score)}</small>
					{#if predictEcho}<small>{estimate(echoLimit(s, projection).seconds)}</small>{/if}
				</button>
			{/each}
		</div>
	{/if}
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
		{#if mixed.some(i => s.open[i])}
			<span title="Less heat leaves more cooling for all three mixes.">Mix cooling <b>{fmt(q.cooling)}</b></span>
		{/if}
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
		<p class="small">Each loan trades a growing cell for 2 slots and 1 port · {fmt(q.native[2])} B/s</p>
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
		<span class="spacer"></span><strong>+{fmt(q.flow[id] * (s.discoveries[4] ? 9 : 3))} bits/s</strong>
	</div>
	<div class="line muted">
		<span title="Before input recovery">Draws {fmt(q.feeds[id - 4])}/s each</span>
		<span>Limited by {nodes[q.gross[pair[0] - 1] <= q.gross[pair[1] - 1] ? pair[0] : pair[1]].name}</span>
	</div>
	<div class="mixer" class:timed={s.open[7]}>
		<div class="mix-row muted">
			<span>Input share</span><span>Output/s</span>
			{#if s.open[7]}<span>{echo.ready ? 'Tier' : 'Echo'} ETA</span>{/if}
		</div>
		{#each mixed.filter((i) => s.open[i]) as i (i)}
			<label class="mix-row" style:--tone={nodes[i].color}>
				<b>{nodes[i].mark}</b><b>{s.route[i - 4]}%</b>
				<input
					type="range" min="0" max="45" step="5" value={s.route[i - 4]}
					aria-label={nodes[i].name + ' input share'}
					oninput={(evt) => {
						s.route[i - 4] = evt.currentTarget.valueAsNumber;
						change();
					}}
				/>
				<b>{fmt(q.flow[i])}</b>
				{#if s.open[7]}<span>{mixTime(i)}</span>{/if}
			</label>
		{/each}
		<div class="line muted" title="Efficiency = 1 / (1 + (load / cooling)³)">
			<span>Load {q.load} · Cooling {fmt(q.cooling)}</span>
			<span class:overloaded={q.load > q.cooling}>Efficiency {fmt(100 * q.efficiency)}%</span>
		</div>
		<small>{q.load > q.cooling
			? 'Overloaded. Reduce input or Red heat, or raise Reclaim.'
			: 'More input adds load and lowers every mix’s efficiency.'}</small>
	</div>
	{#if s.prisms >= 4}
		{@const other = primary.find((i) => !pair.includes(i))!}
		<div class="line muted">
			<span>Afterimage · 2× share × efficiency</span>
			<b style:color={nodes[other].color}>+{fmt((q.afterimage[other - 1] - 1) * 100)}% live {nodes[other].name}</b>
		</div>
	{/if}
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
			{fmt((0.2 + 0.04 * s.levels[5][1]) * s.recycle + (s.discoveries[5] ? 10 : 0))}% returned · ×{fmt(q.cyanYield, 2)} cyan · Reclaim adds cooling
		</p>
	{:else}
		<div class="line">
			<span>{s.owned[6][5] ? 'Tape loop' : 'Amplifier'}</span>
			<button
				class="chip"
				disabled={s.owned[6][5]}
				class:on={!s.record || s.owned[6][5]}
				onclick={() => {
					s.record = false;
					change();
				}}
			>
				Live RGB ×{fmt(q.resonance, 2)}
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
				Recording ×{fmt(q.resonance ** 2, 2)}
			</button>
		</div>
		<p class="small">
			{s.owned[6][5]
				? 'Both boosts apply. The recording already includes the live boost.'
				: 'Live also boosts samples. Recording trades the live boost for its square on samples.'}
		</p>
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
			<b>{nodes[i].mark}</b>{@render meter(s.made[i] / mixGoal)}
			<span>{live(s.made[i])}</span>
			<span title={fmt(q.flow[i]) + '/s · Time remaining at this rate'}>{mixTime(i)}</span>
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
	{#if s.active.length}
		<div class="white">
			<div class="line">
				<span>White light</span><strong>+{fmt(q.white)} bits/s</strong>
			</div>
			<div class="line muted">
				<span>Echo <b style:color={nodes[q.whiteSource].color}>{nodes[q.whiteSource].mark}</b>
					{fmt(q.echoes[q.whiteSource - 1])}</span>
				×
				<span>Weaker live <b style:color={nodes[q.whiteLimit].color}>{nodes[q.whiteLimit].mark}</b>
					{fmt(q.native[q.whiteLimit - 1])}</span>
			</div>
		</div>
	{:else if s.resets}
		<p class="small">Select a recording to restore white light.</p>
	{:else}
		<p class="small">A strong red echo pairs with live green and blue. Boost the weaker of the two.</p>
	{/if}
{/if}

<style>
	.mixer {
		display: grid;
		gap: 5px;
	}
	.overloaded {
		color: #ffb286;
	}
	@media (max-height: 820px) {
		.mixer {
			gap: 3px;
		}
	}
	.mix-row {
		display: grid;
		align-items: center;
		gap: 7px;
		grid-template-columns: 1ch 3ch minmax(0, 1fr) 8ch;
		text-align: right;
		font: 500 13px var(--mono);
	}
	.timed .mix-row {
		grid-template-columns: 1ch 3ch minmax(0, 1fr) 8ch 8ch;
	}
	.mix-row.muted span:first-child {
		grid-column: span 3;
		text-align: left;
	}
	.mix-row b {
		font: inherit;
	}
	.mix-row input {
		min-width: 0;
	}
	.lens {
		display: flex;
		gap: 6px;
	}
	.lens button {
		flex: 1;
		min-width: 0;
		flex-direction: column;
		gap: 2px;
		padding: 6px 0;
		color: var(--tone);
	}
	.lens button.on small {
		color: var(--ink);
	}
	.white {
		display: grid;
		gap: 6px;
		padding-top: 9px;
		border-top: 1px solid var(--line);
		--tone: var(--ink);
	}
</style>
