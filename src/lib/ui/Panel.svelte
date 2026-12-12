<script lang="ts">
	import Check from 'lucide-svelte/icons/check';
	import ArrowUp from 'lucide-svelte/icons/arrow-up';
	import {
		type Game,
		type Rates,
		BITS_PER_PRIMARY,
		upgrade,
		canUpgrade,
		lightBudget,
		usesLumen,
		badge,
		buy,
		funds,
		quote,
		revealed,
		toggleLoop,
	} from '../game/engine';
	import { nodes, machines, upgrades, milestones, units } from '../game/content';
	import { experiment, effectNow, previewPurchase } from '../game/insights';
	import { fmt, live, time } from '../game/format';
	import Controls from './Controls.svelte';
	import Prism from './Prism.svelte';
	let {
		s,
		q,
		id,
		change,
		record,
		bulk = $bindable(true),
	}: {
		s: Game;
		q: Rates;
		id: number;
		change: (message?: string) => void;
		record: () => void;
		bulk: boolean;
	} = $props();
	function unit(id: number, v: number) {
		return v === 1 && [0, 7].includes(id) ? units[id].slice(0, -1) : units[id];
	}
	let installed = $state('');
	const node = $derived(nodes[id]);
	const trial = $derived(experiment(s, q, id));
	const shown = $derived(upgrades[id].filter((_, k) => revealed(s, id, k)).length);
	const rank = $derived(badge(s, id));
	const amount = $derived(funds(s, id));
	const hasPrimary = $derived(s.open[1] || s.open[2] || s.open[3]);
	const autoScope = $derived(s.open[7] && id <= 3 ? 'each generator' : machines[id][0][0]);
	const autoDetail = $derived(
		'Buy one level of ' + autoScope + ' per second. Each purchase can cost up to 45% of the current balance.' +
			(id <= 3 && !s.open[7] ? ' Open all mixes to automate every generator here.' : ''),
	);
	let hovered = $state<{ panel: number; k: number; oneTime: boolean }>();
	const preview = $derived(
		hovered?.panel === id
			? previewPurchase(s, q, id, hovered.k, hovered.oneTime, bulk && rank > 0 && id !== 7)
			: undefined,
	);
	function explain(k: number, oneTime: boolean) {
		const show = () => (hovered = { panel: id, k, oneTime });
		const clear = () => {
			if (hovered?.k === k && hovered.oneTime === oneTime) hovered = undefined;
		};
		return { onmouseenter: show, onfocus: show, onmouseleave: clear, onblur: clear };
	}
	const messages = $derived(
		id === 7
			? [
					'Your latest echo automatically plays in the new run.',
					'Your second recording unlocks a new build to swap in.',
					'Earn double shards starting with your fourth echo.',
				]
			: [
					'Buy multiple levels in one purchase.',
					'Unlock automatic purchases of ' + autoScope + '.',
					'Double ' + (id === 0 ? 'clock' : node.name) + ' production.',
				],
	);
	const available = $derived(upgrades[id].filter((_, i) => canUpgrade(s, id, i)).length);
	const budget = $derived(lightBudget(s));
</script>

<section class="panel" style:--tone={node.color} aria-label={node.name + ' controls'}>
	<div class="panel-content">
		<div class="line">
			<span class="eyebrow">
				{String(id + 1).padStart(2, '0')} / {node.kind}
				{#if id > 0 && s.owned[0][1] && s.lens === id} · Interest ×{fmt(q.interest, 2)}{/if}
			</span>
			{#if id > 0 && id < 7}<b>
					{#if id <= 3}{fmt(q.gross[id - 1] * BITS_PER_PRIMARY)} bits/s ·
					{/if}+{fmt(q.flow[id])}
					{node.mark}/s
				</b>{/if}
		</div>
		<div class="line title">
			<h1>{node.name}</h1>
			<strong>{id === 0 || id === 7 ? fmt(s.bank[id], 0) : live(s.bank[id])} {unit(id, s.bank[id])}</strong>
		</div>
		<p class="hint">
			{#if id === 0 && hasPrimary}
				New signal records pay cores automatically. {s.owned[0][1]
					? 'Unspent cores boost one live channel or your Clock. Switch freely.'
					: 'Spending cores keeps your bits intact.'}
			{:else if id === 7 && s.resets}
				White light uses the best pairing of one echo color and the weaker of the other two live colors.
			{:else}
				{node.hint}
			{/if}
		</p>
		<div class="workbench" class:with-prism={id === 0 && hasPrimary}>
			<div class="tune">
				<Controls {s} {q} {id} {change} {record} />
			</div>
			<div class="shop-column">
				<div class="line shop">
					<span class="eyebrow">{id === 7 ? 'Deck modules' : 'Generators'}</span>
					{#if id === 1 && s.credit > 0}<small>+{fmt(s.credit)} credit</small>{/if}
					<span class="spacer"></span>
					{#if rank >= 2 && id !== 7}
						<button
							class="chip"
							class:on={s.auto[id]}
							title={autoDetail}
							aria-pressed={s.auto[id]}
							onclick={() => {
								s.auto[id] = !s.auto[id];
								change(s.auto[id] ? autoDetail : 'Automatic purchases off for ' + node.name + '.');
							}}
						>
							Auto {s.auto[id] ? 'on' : 'off'}
						</button>
					{/if}
					{#if rank && id !== 7}<button class="chip" class:on={bulk} onclick={() => (bulk = !bulk)}>
							Buy {bulk ? 'max' : '×1'}
						</button>{/if}
				</div>
				<div class="purchases">
					{#each machines[id] as [name, effect], k}
						{@const deal = quote(s, id, k, bulk && rank > 0 && id !== 7)}
						{#if id !== 0 || !k || hasPrimary}
							<button
								class="purchase"
								{...explain(k, false)}
								disabled={amount < deal.price}
								onclick={() => {
									const before = badge(s, id);
									if (buy(s, id, k, bulk && rank > 0 && id !== 7))
										change(
											badge(s, id) > before
												? 'Milestone · ' + messages[badge(s, id) - 1]
												: name + ' +' + deal.amount,
										);
								}}
							>
								<div>
									<h3>{name} <small>Lv. {s.levels[id][k]}</small></h3>
									<span>{effect}</span>
								</div>
								<b>
									{#if Number.isFinite(deal.price)}{fmt(deal.price, 0)}
										{unit(id, deal.price)} <span class="plus">+{deal.amount}</span>{:else}Max{/if}
								</b>
							</button>
						{/if}
					{/each}
				</div>
				{#if id === 7}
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
							{#if s.active.includes(loop.id)}<Check size={16} />{/if}Echo {loop.id}
							<small>{time(loop.duration)}</small><span class="spacer"></span>
							{#each loop.native as v, i}<b style:color={nodes[i + 1].color}>+{fmt(v * q.playback)}</b>{/each}
						</button>
					{/each}
				{:else if rank >= 2}
					<small title={autoDetail}>Auto · {autoScope} · +1/s at ≤45% of balance</small>
				{/if}
			</div>
		</div>
		{#if id === 0 && hasPrimary}
			<Prism {s} {q} {change} />
		{/if}
		{#if trial}
			<div class="experiment" class:done={s.discoveries[id]}>
				{#if s.discoveries[id]}
					<b><Check size={15} /> Discovered</b><span>{trial.reward}</span><b>{trial.effect}</b>
				{:else}
					<b>Experiment</b><span>{trial.task} <strong>{trial.reward}.</strong></span><b>{trial.value}</b>
				{/if}
			</div>
		{/if}
		<div class="line">
			<span class="eyebrow">
				Upgrades {#if available}<em>{available}</em>{/if}
			</span>{#if preview}<small class="preview" class:loss={preview.negative}>
					{preview.text}
				</small>{:else if s.resets && (budget.next || budget.available)}
				<small>{budget.available} shared {budget.available === 1 ? 'lumen' : 'lumens'}{#if budget.next} · {fmt(s.light)} / {fmt(budget.next)} white light{/if}</small>
			{:else}<small>Kept through resets</small>{/if}
		</div>
		<div class="cards" class:first-run={!s.resets} style:--columns={Math.max(1, shown)}>
			{#each upgrades[id].slice(0, s.resets ? 6 : 4) as [name, effect, price], k}
				{@const owned = s.owned[id][k]}
				{#if revealed(s, id, k)}
					<button
						class="upgrade"
						{...explain(k, true)}
						class:owned
						class:fresh={installed === name}
						onanimationend={() => {
							if (installed === name) installed = '';
						}}
						disabled={!canUpgrade(s, id, k)}
						onclick={() => {
							if (upgrade(s, id, k)) {
								installed = name;
								change(name + (usesLumen(id, k) ? ' installed for 1 shared lumen.' : ' installed.'));
							}
						}}
					>
						<h3>{name}</h3>
						<span>
							{#if id === 0 && k === 2 && s.prisms >= 3}
								With Alignment, gain {q.matchFactor}× your lowest RGB rate as extra bits/s.
							{:else}
								{effect}
							{/if}
						</span>
						<b>
							{#if owned}<Check size={15} /> {effectNow(s, q, id, k) ?? 'Installed'}{:else}<ArrowUp
									size={15}
								/>{fmt(price, 0)}
								{usesLumen(id, k) ? 'lumen' : unit(id, price)}{/if}
						</b>
					</button>
				{/if}
			{/each}
			{#if id === 7 && !s.resets}<p class="hint">Record your first echo to unlock deck upgrades.</p>{/if}
		</div>
		<div class="line">
			<span class="eyebrow">Milestones</span><small>
				{id === 7 ? 'Recordings' : machines[id][0][0] + ' levels'} · Best {s.peak[id]}
			</small>
		</div>
		<div class="steps">
			{#each milestones[id] as threshold, k}
				<div class="step" class:done={k < rank} title={messages[k]}>
					<b>
						{#if k < rank}<Check size={16} />{:else}{threshold}{/if}
					</b>
					<span>
						{id === 7
							? ['Auto playback', 'Second recording', 'Double shards'][k]
							: ['Buy max', 'Auto buy', 'Double output'][k]}
					</span>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.workbench.with-prism {
		border-bottom: 0;
		margin-bottom: 0;
		padding-bottom: 0;
	}
</style>
