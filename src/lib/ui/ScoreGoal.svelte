<script lang="ts">
	import Flag from 'lucide-svelte/icons/flag';
	import Check from 'lucide-svelte/icons/check';
	import { FIRST_SCORE_GOAL, type scoreGoal } from '../game/goals';
	import { live } from '../game/format';

	let { goal }: { goal: ReturnType<typeof scoreGoal> } = $props();
	const target = $derived(goal.target.toLocaleString('en-US'));
	const initial = $derived(goal.target === FIRST_SCORE_GOAL);
	const nextTick = $derived(10 ** Math.max(1, Math.floor(Math.log10(goal.total)) + 1));
	const scaleHint = $derived(
		goal.reached
			? 'Goal reached. Record your first echo to start the next target.'
			: 'Lifetime production survives every reset. Logarithmic scale · Next mark at ' +
					nextTick.toLocaleString('en-US') +
					' bits.',
	);
</script>

<div
	class="score-goal"
	class:reached={goal.reached}
	title={initial ? scaleHint : 'Free play · Reach ten times the last lifetime target.'}
>
	<div class="caption">
		{#if goal.reached}<Check size={15} />{:else}<Flag size={14} />{/if}
		<span>
			{goal.reached ? 'Reached' : 'Reach'} <strong>{goal.target < 1e15 ? target : live(goal.target)}</strong> bits
		</span>
	</div>
	<div
		class="track"
		role="progressbar"
		aria-label="Lifetime bit goal, logarithmic scale"
		aria-valuenow={Math.floor(goal.progress * 100)}
		aria-valuetext={Math.floor(goal.total).toLocaleString('en-US') + ' of ' + target + ' lifetime bits'}
	>
		<div class="fill" style:transform={'scaleX(' + goal.progress + ')'}></div>
		{#if initial}
			{#each Array(8) as _, i}<i style:left={((i + 1) / 9) * 100 + '%'}></i>{/each}
		{/if}
	</div>
	<small>{live(goal.total)} lifetime bits</small>
</div>

<style>
	.score-goal {
		display: grid;
		gap: 5px;
		width: clamp(245px, 20vw, 350px);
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
