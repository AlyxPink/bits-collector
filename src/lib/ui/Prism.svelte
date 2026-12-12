<script lang="ts">
	import { mixed, primary, prisms } from '../game/content';
	import { gate, rates, refract, type Game, type Rates, timeToSignal } from '../game/engine';
	import { fmt } from '../game/format';
	import { estimate } from '../game/goals';
	import Diamond from 'lucide-svelte/icons/diamond';

	let { s, q, change }: { s: Game; q: Rates; change: (text: string) => void } = $props();
	const next = $derived(prisms[s.prisms]);
	const comparison = $derived.by(() => {
		const branch = [...primary, ...mixed].find(i => !s.open[i]);
		if (!branch || !next || !s.bits.gte(next.cost)) return '';
		const target = gate(s, branch);
		const copy = { ...s, bank: s.bank.slice(), made: s.made.slice() };
		if (!refract(copy)) return '';
		const now = estimate(timeToSignal(s, q, target));
		const reset = estimate(timeToSignal(copy, rates(copy), target));
		return `Next branch at current rates · Keep ${now} / Refract ${reset}`;
	});
</script>

<div class="prism">
	<div class="steps" aria-label={s.prisms + ' of ' + prisms.length + ' prisms'}>
		{#each prisms as prism, i}
			<span class:lit={i < s.prisms} class:current={i === s.prisms} title={prism.name + ' · ' + prism.effect}>
				<Diamond size={14} fill={i < s.prisms ? 'currentColor' : 'none'} />
			</span>
		{/each}
	</div>
	{#if next}
		{@const ready = s.bits.gte(next.cost)}
		<div class="perk">
			<strong>{next.name}</strong> {next.effect}
			<small>Permanent · Resets bits only · {comparison || (ready ? 'Ready' : estimate(timeToSignal(s, q, next.cost)) + ' at current rates')}</small>
		</div>
		<button class="chip" disabled={!ready} onclick={() => {
			const name = next.name;
			if (refract(s)) change(name + ' unlocked. Only bits reset.');
		}}>
			{ready ? 'Refract now' : 'Refract at ' + fmt(next.cost) + ' bits'}
		</button>
	{:else}
		<div class="perk"><strong>Full prism</strong> All five effects are permanent.</div>
	{/if}
</div>

<style>
	.prism, .steps { display: flex; align-items: center; }
	.prism {
		gap: 1em;
		padding: 0.8em 0;
		border-top: 1px solid var(--line);
		font-size: 0.9em;
		color: var(--muted);
	}
	.steps { gap: 2px; color: #555b70; }
	.steps span { display: flex; }
	.lit { color: #b6a1ff; filter: drop-shadow(0 0 5px #b6a1ff88); }
	.current, strong { color: var(--ink); }
	.perk { flex: 1; }
	strong { margin-right: 0.4em; }
	small { display: block; margin-top: 0.3em; }
	button:enabled { color: #dacfff; border-color: #9281c8; }
	@media (max-width: 1200px) { .steps { display: none; } }
</style>
