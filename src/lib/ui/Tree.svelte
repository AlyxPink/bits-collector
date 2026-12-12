<script lang="ts">
	import AudioLines from 'lucide-svelte/icons/audio-lines';
	import Box from 'lucide-svelte/icons/box';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import {
		type Game,
		type Rates,
		canOpen,
		count,
		gate,
		canUpgrade,
		lightBudget,
		previewEcho,
		readyCore,
	} from '../game/engine';
	import { nodes, mixed, primary, prisms, upgrades } from '../game/content';
	import { fmt, live } from '../game/format';
	let { s, q, selected, pick }: { s: Game; q: Rates; selected: number; pick: (id: number) => void } =
		$props();
	const full = $derived(count(s, primary) === 3);
	const prismReady = $derived(
		count(s, primary) > 0 && !!prisms[s.prisms] && s.bits.gte(prisms[s.prisms].cost),
	);
	const corners = $derived(
		full
			? [
					[50, 12],
					[18, 37],
					[50, 37],
					[82, 37],
					[18, 62],
					[50, 62],
					[82, 62],
					[50, 87],
				]
			: [
					[50, 28],
					[18, 68],
					[50, 68],
					[82, 68],
				],
	);
	const wires = $derived(
		full
			? [
					[0, 1, 'M50 12V24H18V37'],
					[0, 2, 'M50 12V37'],
					[0, 3, 'M50 12V24H82V37'],
					[1, 4, 'M18 37V62'],
					[2, 4, 'M50 37V50H18V62'],
					[2, 5, 'M50 37V62'],
					[3, 5, 'M82 37V50H50V62'],
					[3, 6, 'M82 37V62'],
					[1, 6, 'M18 37H4V74H82V62'],
					[4, 7, 'M18 62V74H50V87'],
					[5, 7, 'M50 62V87'],
					[6, 7, 'M82 62V74H50V87'],
				]
			: [
					[0, 1, 'M50 28V48H18V68'],
					[0, 2, 'M50 28V68'],
					[0, 3, 'M50 28V48H82V68'],
				],
	);
	const echo = $derived(previewEcho(s));
	const lumens = $derived(lightBudget(s).available);
	function visible(i: number) {
		return i !== 7 || s.open[7];
	}
	function notify(i: number) {
		return (
			(i === 7 && echo.ready) ||
			(i === 0 && (prismReady || (!count(s, primary) && readyCore(s) > 0))) ||
			upgrades[i].some((_, k) => (i === 7 || k < 4) && canUpgrade(s, i, k))
		);
	}
</script>

<section class="map dots" aria-label="Channel map">
	<div class="map-tag"><span class="live"></span> FIRST LIGHT{#if lumens} · {lumens} SHARED {lumens === 1 ? 'LUMEN' : 'LUMENS'}{/if}</div>
	<div class="network">
		<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			{#each wires as [a, b, path]}
				{@const from = Number(a)}
				{@const to = Number(b)}
				{#if visible(to)}
					{@const active = s.open[from] && s.open[to]}
					<path
						d={String(path)}
						stroke={active ? nodes[from].color : '#444959'}
						opacity={active ? 0.48 : 0.6}
					/>
					{#if active}<path
							class="stream"
							class:traced={selected === from || selected === to}
							class:paused={to >= 4 && to <= 6 && !q.feeds[to - 4]}
							d={String(path)}
							stroke={nodes[from].color}
						/>{/if}
				{/if}
			{/each}
		</svg>
		{#each corners as [x, y], i}
			{@const n = nodes[i]}
			{@const open = s.open[i]}
			{@const ready = canOpen(s, i)}
			{#if visible(i)}
				<button
					class="node"
					class:chosen={selected === i}
					class:closed={!open && !ready}
					class:ready
					class:actionable={open && notify(i)}
					style:left={x + '%'}
					style:top={y + '%'}
					style:--tone={n.color}
					aria-label={open ? n.name : (ready ? 'Open ' : 'Locked ') + n.name}
					title={open
						? n.name
						: n.name +
							' · ' +
							n.kind +
							' · Costs ' +
							fmt(gate(s, i)) +
							' bits. Resets bits only. Other branches will cost more.'}
					onclick={() => pick(i)}
				>
					<span class="glyph">
						{#if i === 0}<Box size={32} />{:else if i === 7}<AudioLines size={31} />{:else}{n.mark}{/if}
						{#if open && notify(i)}<span class="ping"></span>{/if}
					</span>
					<span class="tag">
						{#if !open}<span class="branch">{n.name} · {n.kind}</span><span>
								{#if ready}<Sparkles size={12} /> Open ·{' '}
								{/if}{fmt(gate(s, i))} bits
							</span>
						{:else if i === 0 && prismReady}◇ Prism ready
						{:else if i === 0}{fmt(s.bank[0])} {s.bank[0] === 1 ? 'core' : 'cores'}
						{:else if i === 7}{echo.ready
								? 'Ready'
								: fmt(Math.floor(Math.min(100, (echo.total / echo.goal) * 100)), 0) + '%'}
						{:else}+{fmt(q.flow[i])}/s{/if}
					</span>
					{#if s.owned[0][1] && s.lens === i && i > 0}
						<span class="lens" title="Compound interest · Route in Collection">×{fmt(q.interest, 1)}</span>
					{/if}
				</button>
			{/if}
		{/each}
	</div>
	{#if !s.open[7]}
		{@const next = (full ? mixed : primary).find((i) => !s.open[i])}
		{#if next}
			<div class="map-foot">
				<span>
					{canOpen(s, next)
						? ((full ? mixed : primary).filter((i) => !s.open[i]).length === 1
								? 'Open ' + nodes[next].name
								: 'Choose one') + ' · resets bits'
						: live(s.bits) + ' / ' + fmt(gate(s, next)) + ' bits'}
				</span>
				<div class="meter">
					<div style:transform={'scaleX(' + Math.min(1, s.bits.toNumber() / gate(s, next)) + ')'}></div>
				</div>
			</div>
		{/if}
	{/if}
</section>

<style>
	.map {
		display: grid;
		place-items: center;
		position: relative;
		overflow: hidden;
		border-right: 1px solid var(--line);
		background-color: #0a0b10;
	}
	.map-tag,
	.map-foot {
		position: absolute;
		font: 11px var(--mono);
		letter-spacing: 1.6px;
		color: #929aaa;
		display: flex;
		align-items: center;
		gap: 9px;
	}
	.map-tag {
		left: 24px;
		top: 20px;
	}
	.lens {
		position: absolute;
		bottom: calc(100% + 6px);
		font: 500 12px var(--mono);
		background: var(--bg);
		padding: 2px 6px;
		border-radius: 4px;
	}
	.map-foot {
		bottom: 4%;
		letter-spacing: 0;
		font-size: 13px;
		flex-direction: column;
		width: 60%;
	}
	.map-foot .meter {
		width: 100%;
		height: 4px;
	}
	.node.closed .tag,
	.node.ready .tag {
		flex-direction: column;
		gap: 3px;
	}
	.branch {
		font:
			600 15px 'Space Grotesk Variable',
			sans-serif;
	}
	.node.closed .glyph {
		color: var(--tone);
		opacity: 0.64;
	}
	.live {
		width: 7px;
		height: 7px;
		background: #d9dce8;
		box-shadow: 0 0 10px #fff4;
	}
	.network {
		width: min(94%, 1100px);
		height: min(93%, 1300px);
		position: relative;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	path {
		fill: none;
		stroke-width: 1.6;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
	}
	.stream {
		stroke-dasharray: 6 46;
		animation: travel 3s linear infinite;
		opacity: 0.36;
	}
	.stream.traced {
		opacity: 1;
		stroke-width: 2.5;
		animation-duration: 1.55s;
	}
	.stream.paused {
		animation: none;
		opacity: 0;
	}
	@keyframes travel {
		to {
			stroke-dashoffset: -52;
		}
	}
	.node {
		position: absolute;
		translate: -50% -50%;
		flex-direction: column;
		gap: 8px;
		--size: clamp(58px, min(7.5vw, 10vh), 100px);
		width: var(--size);
		height: var(--size);
		border-radius: 16%;
		font-size: calc(var(--size) * 0.51);
		font-weight: 700;
		color: var(--tone);
		border: 2px solid currentColor;
		background: color-mix(in srgb, var(--tone) 6%, #0b0c11);
	}
	.node:hover:enabled {
		color: var(--tone);
		border-color: currentColor;
		background: color-mix(in srgb, var(--tone) 16%, #0b0c11);
	}
	.node.chosen {
		box-shadow:
			0 0 0 4px var(--bg),
			0 0 0 5px currentColor,
			0 0 34px color-mix(in srgb, var(--tone) 24%, transparent);
	}
	.node.closed {
		color: #767d91;
		border-color: #404552;
		background: var(--bg);
	}
	.node.ready {
		border-style: dashed;
	}
	.node.ready .tag {
		color: var(--tone);
	}
	.glyph {
		display: flex;
		align-items: center;
	}
	.tag {
		position: absolute;
		display: flex;
		gap: 5px;
		align-items: center;
		top: calc(100% + 9px);
		background: #0b0c11;
		padding: 2px 6px;
		font: 500 clamp(11px, 1.55vh, 14px) var(--mono);
		white-space: nowrap;
		color: #c7cadd;
		border-radius: 4px;
	}
	.ping {
		position: absolute;
		top: -6px;
		right: -6px;
		border: 3px solid var(--bg);
		background: var(--tone);
		border-radius: 100%;
		width: 15px;
		height: 15px;
		box-shadow: 0 0 11px color-mix(in srgb, var(--tone) 65%, transparent);
	}
	.ping::after {
		content: '';
		position: absolute;
		inset: -3px;
		border: 1.5px solid var(--tone);
		border-radius: 50%;
		animation: ripple 2.4s ease-out infinite;
	}
	.actionable:not(.chosen)::before,
	.ready::before {
		content: '';
		position: absolute;
		inset: -2px;
		border-radius: inherit;
		box-shadow:
			0 0 25px color-mix(in srgb, var(--tone) 38%, transparent),
			inset 0 0 18px color-mix(in srgb, var(--tone) 12%, transparent);
		animation: glow 2.4s ease-in-out infinite;
	}
	@keyframes glow {
		0%,
		100% {
			opacity: 0.22;
		}
		45% {
			opacity: 0.94;
		}
	}
	@keyframes ripple {
		0% {
			transform: scale(0.75);
			opacity: 0;
		}
		14% {
			opacity: 0.95;
		}
		72%,
		100% {
			transform: scale(2.15);
			opacity: 0;
		}
	}
	@media (min-width: 1000px) and (max-width: 1450px) {
		.branch {
			font-size: 14px;
		}
	}
	@media (max-width: 780px) {
		.map {
			min-height: 450px;
			border: 0;
			border-bottom: 1px solid var(--line);
		}
		.node {
			--size: 48px;
		}
		.tag {
			top: calc(100% + 7px);
		}
		.map-tag {
			top: 10px;
			left: 15px;
			font-size: 9px;
		}
	}
</style>
