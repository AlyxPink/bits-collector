<script lang="ts">
	import Flag from 'lucide-svelte/icons/flag';
	import Check from 'lucide-svelte/icons/check';
	import type { scoreGoal } from '../game/goals';
	import { fmt } from '../game/format';

	let { goal, white }: { goal: ReturnType<typeof scoreGoal>; white: number } = $props();
	const target = $derived(goal.target.toLocaleString('en-US'));
	const segments = $derived(Math.round(Math.log10(goal.target)));
	const nextTick = $derived(10 ** Math.max(1, Math.floor(Math.log10(goal.total)) + 1));
	const hint = $derived(
		goal.reached
			? 'First Light complete. You can keep playing after any reset.'
			: goal.total >= goal.target
				? 'Play an echo to finish First Light.'
				: 'Only current bits count. Each mark is ×10. Next at ' + nextTick.toLocaleString('en-US') + ' bits.',
	);
</script>

<div class="score-goal" class:reached={goal.reached} title={hint}>
	<div class="caption">
		{#if goal.reached}<Check size={15} />{:else}<Flag size={14} />{/if}
		<span>
			{goal.reached ? 'Reached' : 'Reach'}
			<strong class="full">{target}</strong><strong class="compact">{fmt(goal.target, 0)}</strong> bits
		</span>
	</div>
	<div
		class="track"
		role="progressbar"
		aria-label="First Light goal with an echo, logarithmic scale"
		aria-valuenow={Math.floor(goal.progress * 100)}
		aria-valuetext={goal.reached
			? 'First Light complete'
			: Math.floor(goal.total).toLocaleString('en-US') + ' of ' + target + ' bits this run'}
	>
		<div class="fill" style:transform={'scaleX(' + goal.progress + ')'}></div>
		{#each Array(segments - 1) as _, i}<i style:left={((i + 1) / segments) * 100 + '%'}></i>{/each}
	</div>
	<small>
		{#if goal.reached}First Light complete · Free play
		{:else if white > 0}Echo on · White light +{fmt(white)} bits/s
		{:else}In one run with an echo playing{/if}
	</small>
</div>

<style>
	.score-goal {
		display: grid;
		gap: 5px;
		width: max-content;
		min-width: clamp(355px, 22vw, 400px);
		flex: none;
		text-align: center;
	}
	.caption {
		display: flex;
		gap: 8px;
		justify-content: center;
		align-items: center;
		color: #c1c6d5;
		font-size: 15px;
		line-height: 1;
		white-space: nowrap;
	}
	strong {
		color: var(--ink);
		font-weight: 650;
		font-size: 17px;
		font-variant-numeric: tabular-nums;
	}
	.compact {
		display: none;
	}
	@media (max-width: 999px) {
		.score-goal {
			min-width: 240px;
		}
		.full {
			display: none;
		}
		.compact {
			display: inline;
		}
	}
	.track {
		background: #303440;
		height: 4px;
		border-radius: 2px;
		position: relative;
		overflow: hidden;
	}
	.fill {
		height: 100%;
		background: var(--ink);
		transform-origin: left;
	}
	i {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 2px;
		background: var(--bg);
	}
	small {
		font-size: 11px;
		line-height: 1;
	}
	.reached .caption,
	.reached strong {
		color: #71efaa;
	}
	.reached .fill {
		background: #71efaa;
	}
	@media (max-width: 780px) {
		.score-goal {
			order: 2;
			margin: 5px auto;
			width: min(100%, 300px);
		}
	}
</style>
