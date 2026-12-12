<script lang="ts">
	import Check from 'lucide-svelte/icons/check';
	import ArrowUp from 'lucide-svelte/icons/arrow-up';
	import {
		type Game,
		type Rates,
		BITS_PER_PRIMARY,
		upgrade,
		badge,
		buy,
		funds,
		quote,
		revealed,
	} from '../game/engine';
	import { nodes, machines, upgrades, milestones, units } from '../game/content';
	import { experiment, effectNow, previewPurchase } from '../game/insights';
	import { fmt, live } from '../game/format';
	import Controls from './Controls.svelte';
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
					'Unlock automatic purchases of ' + machines[id][0][0] + '.',
					'Double ' + (id === 0 ? 'clock' : node.name) + ' production.',
				],
	);
	const available = $derived(
		upgrades[id].filter(([, , price], i) => revealed(s, id, i) && !s.owned[id][i] && price <= amount).length,
	);
</script>

<section class="panel" style:--tone={node.color} aria-label={node.name + ' controls'}>
	<div class="panel-content">
		<div class="line">
			<span class="eyebrow">{String(id + 1).padStart(2, '0')} / {node.kind}</span>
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
			{id === 0 && (s.open[1] || s.open[2] || s.open[3])
				? 'Each new signal record pays cores automatically. Spend them freely without resetting your bits.'
				: node.hint}
		</p>
		<div class="workbench">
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
							title="Buy one level of the first generator per second if it costs at most 45% of your funds."
							onclick={() => {
								s.auto[id] = !s.auto[id];
								change('Automatic ' + machines[id][0][0] + ' purchases ' + (s.auto[id] ? 'on' : 'off') + '.');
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
						{#if id !== 0 || !k || s.open[1] || s.open[2] || s.open[3]}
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
			</div>
		</div>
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
				</small>{:else}<small>Kept through resets</small>{/if}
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
						disabled={owned || price > amount}
						onclick={() => {
							if (upgrade(s, id, k)) {
								installed = name;
								change(name + ' installed.');
							}
						}}
					>
						<h3>{name}</h3>
						<span>{effect}</span>
						<b>
							{#if owned}<Check size={15} /> {effectNow(s, q, id, k) ?? 'Installed'}{:else}<ArrowUp
									size={15}
								/>{fmt(price, 0)}
								{unit(id, price)}{/if}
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
