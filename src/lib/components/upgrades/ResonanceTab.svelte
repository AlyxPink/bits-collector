<script lang="ts">
	import {
		resonance,
		activeResonances,
		unlockedResonances,
	} from "$lib/currency/implementations/ResonanceCurrency";
	import { RESONANCE_CONFIG, RESONANCE_ORDER } from "$lib/config/resonance.config";
	import ResonanceUpgrade from "./ResonanceUpgrade.svelte";

	let resonancesList = $derived(
		RESONANCE_ORDER.map((id) => ({
			id,
			config: RESONANCE_CONFIG[id],
			state: $resonance[id],
		})),
	);

	let activeCount = $derived($activeResonances);
	let unlockedCount = $derived($unlockedResonances);
	let hasUnlockedResonances = $derived(unlockedCount > 0);
</script>

<div class="h-full flex flex-col">
	<div class="mb-6 text-center">
		<h2
			class="text-2xl font-bold uppercase tracking-wider text-purple-400 glow-text mb-2"
		>
			Resonance
		</h2>
		{#if activeCount > 0}
			<div class="text-sm text-green-400 mb-3">
				{activeCount} active resonance{activeCount === 1 ? "" : "s"}
			</div>
		{:else if hasUnlockedResonances}
			<div class="text-sm text-yellow-400 mb-3">
				{unlockedCount} unlocked, none active
			</div>
		{:else}
			<div class="text-sm text-gray-400 mb-3">No resonances unlocked</div>
		{/if}
	</div>

	{#if resonancesList.length === 0}
		<div class="flex-1 flex items-center justify-center">
			<div class="text-center opacity-60 space-y-4">
				<div class="text-4xl">🔮</div>
				<div>
					<p class="text-lg mb-2">Resonance System Locked</p>
					<p class="text-sm">
						Create advanced colors to unlock resonance upgrades!
					</p>
				</div>
			</div>
		</div>
	{:else}
		<!-- Resonances Grid -->
		<div class="flex-1 overflow-y-auto">
			<div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
				{#each resonancesList as resonanceData}
					<ResonanceUpgrade {resonanceData} />
				{/each}
			</div>
		</div>

		<!-- Information Panel -->
		<div class="mt-6 p-4 bg-black/20 rounded-lg border border-gray-700/50">
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
				<!-- How Resonances Work -->
				<div class="bg-purple-500/5 border border-purple-500/20 rounded p-3">
					<p class="text-purple-400 font-bold mb-1">🔮 How Resonance Works</p>
					<p class="text-gray-300 mb-2">
						Strategic color retention system with dynamic activation
					</p>
					<p class="text-gray-400">• Unlock: Pay white pixels + colors</p>
					<p class="text-gray-400">• Active: When color requirements are met</p>
					<p class="text-gray-400">
						• Stacking: Multiple resonances can be active
					</p>
				</div>

				<!-- Strategic Tension -->
				<div class="bg-yellow-500/5 border border-yellow-500/20 rounded p-3">
					<p class="text-yellow-400 font-bold mb-1">⚖️ Strategic Balance</p>
					<p class="text-gray-300 mb-2">
						Choose between consuming colors or keeping them
					</p>
					<p class="text-gray-400">
						• Infusion: Spend colors for permanent upgrades
					</p>
					<p class="text-gray-400">
						• Resonance: Keep colors for temporary bonuses
					</p>
					<p class="text-gray-400">• Balance both for optimal progress</p>
				</div>
			</div>

			<div class="mt-4 pt-3 border-t border-gray-700/50">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
					<div>
						<p class="text-cyan-400 font-bold mb-2">💡 Tips:</p>
						<ul class="text-gray-400 space-y-1">
							<li>• Resonances activate/deactivate automatically</li>
							<li>• Keep required colors to maintain bonuses</li>
							<li>• Plan your color usage carefully</li>
						</ul>
					</div>
					<div>
						<p class="text-green-400 font-bold mb-2">⚡ Strategy:</p>
						<ul class="text-gray-400 space-y-1">
							<li>• Early resonances provide targeted bonuses</li>
							<li>• Late resonances require category mastery</li>
							<li>• Stack bonuses for maximum efficiency</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
