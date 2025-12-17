<script lang="ts">
	import {
		stellarTier,
		isRadianceUnlocked,
		infusion,
	} from "$lib/currency/implementations/InfusionCurrency";
	import { INFUSION_CONFIG } from "$lib/config/infusion.config";
	import InfusionUpgrade from "./InfusionUpgrade.svelte";

	// Get all bonuses for summary display
	let allBonuses = $derived(infusion.getAllBonuses());

	// Group infusions by category from config
	let monochromeInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "monochrome",
		),
	);

	let gemInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "gem",
		),
	);

	let metallicInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "metallic",
		),
	);

	let translucentInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "translucent",
		),
	);

	let celestialInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "celestial",
		),
	);

	let stellarInfusions = $derived(
		Object.keys(INFUSION_CONFIG).filter(
			(id) => INFUSION_CONFIG[id].category === "stellar",
		),
	);

	// Calculate active bonuses
	let activeBonusCount = $derived(
		Object.entries(allBonuses).filter(([_, value]) => value > 0).length
	);

	// Get readable bonus descriptions
	function getBonusDescription(type: string, value: number): string {
		switch (type) {
			case "generatorSpeed":
				return `RGB Generators: +${value.toFixed(1)}%`;
			case "lumenGen":
				return `Lumen Generation: +${value.toFixed(1)}%`;
			case "whiteValue":
				return `White Pixel Value: +${value.toFixed(1)}%`;
			case "converterSpeed":
				return `Auto-Converters: +${value.toFixed(1)}%`;
			case "globalProduction":
				return `Global Production: +${value.toFixed(1)}%`;
			case "infusionBoost":
				return `All Infusions: +${value.toFixed(1)}%`;
			case "resonanceBoost":
				return `All Resonance: +${value.toFixed(1)}%`;
			case "unlockTheme":
				return value > 0 ? "Radiant Theme: Unlocked" : "";
			case "unlockRadiance":
				return value > 0 ? "Radiance Tab: Unlocked" : "";
			default:
				return "";
		}
	}
</script>

<div class="h-full flex flex-col">
	<div class="mb-6 text-center">
		<h2
			class="text-2xl font-bold uppercase tracking-wider text-orange-400 glow-text mb-2"
		>
			Infusion
		</h2>

		<!-- Stellar Tier Progress -->
		<div class="mb-3">
			<div class="text-sm text-amber-300 font-bold">
				Stellar Tier: {$stellarTier}/4
			</div>
			<div class="w-64 mx-auto mt-2">
				<div class="flex justify-between mb-1">
					{#each [1, 2, 3, 4] as tier}
						<div
							class="w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold transition-all {$stellarTier >= tier
								? 'bg-amber-500 border-amber-400 text-black shadow-lg shadow-amber-500/50'
								: 'bg-gray-700 border-gray-600 text-gray-400'}"
						>
							{tier}
						</div>
					{/each}
				</div>
				<div class="w-full h-1 bg-gray-700 rounded-full overflow-hidden">
					<div
						class="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
						style="width: {($stellarTier / 4) * 100}%"
					></div>
				</div>
			</div>
		</div>

		<!-- Radiance Unlock Indicator -->
		{#if $isRadianceUnlocked}
			<div class="mt-3 p-2 bg-cyan-500/10 border border-cyan-500/30 rounded">
				<div class="flex items-center justify-center gap-2">
					<span class="text-cyan-400 text-sm">✨</span>
					<span class="text-cyan-400 font-bold text-sm"
						>Radiance Tab Unlocked</span
					>
					<span class="text-cyan-400 text-sm">✨</span>
				</div>
			</div>
		{/if}

		<!-- Active Bonuses Summary -->
		{#if activeBonusCount > 0}
			<div class="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded">
				<div class="text-sm font-bold text-orange-300 mb-2">
					Active Bonuses ({activeBonusCount})
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
					{#each Object.entries(allBonuses) as [type, value]}
						{#if value > 0}
							<div class="text-green-400">
								{getBonusDescription(type, value)}
							</div>
						{/if}
					{/each}
				</div>
			</div>
		{:else}
			<div class="text-sm text-gray-400 mb-3">No active infusions yet</div>
		{/if}
	</div>

	<!-- Infusions Sections -->
	<div class="flex-1 overflow-y-auto space-y-8">
		<!-- Repeatable Infusions Section -->
		<div>
			<h3
				class="text-lg font-bold uppercase tracking-wide text-orange-300 mb-4 opacity-75"
			>
				Repeatable Infusions
			</h3>

			<div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
				{#each monochromeInfusions as infusionId}
					<InfusionUpgrade {infusionId} />
				{/each}
				{#each gemInfusions as infusionId}
					<InfusionUpgrade {infusionId} />
				{/each}
				{#each metallicInfusions as infusionId}
					<InfusionUpgrade {infusionId} />
				{/each}
				{#each translucentInfusions as infusionId}
					<InfusionUpgrade {infusionId} />
				{/each}
				{#each celestialInfusions as infusionId}
					<InfusionUpgrade {infusionId} />
				{/each}
			</div>
		</div>

		<!-- Stellar One-Time Infusions Section -->
		{#if stellarInfusions.length > 0}
			<div>
				<h3
					class="text-lg font-bold uppercase tracking-wide text-amber-400 mb-4 opacity-75"
				>
					Stellar Milestones
				</h3>

				<div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
					{#each stellarInfusions as infusionId}
						<InfusionUpgrade {infusionId} />
					{/each}
				</div>
			</div>
		{/if}
	</div>

	<!-- Information Panel -->
	<div class="mt-6 p-4 bg-black/20 rounded-lg border border-gray-700/50">
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
			<!-- Repeatable Infusions Info -->
			<div class="bg-orange-500/5 border border-orange-500/20 rounded p-3">
				<p class="text-orange-400 font-bold mb-1">🔁 Repeatable Infusions</p>
				<p class="text-gray-300 mb-2">
					Stack bonuses by sacrificing advanced colors
				</p>
				<p class="text-gray-400">• Each stack increases permanent bonus</p>
				<p class="text-gray-400">• Choose which colors to sacrifice</p>
				<p class="text-gray-400">• Max stacks vary by infusion type</p>
			</div>

			<!-- Stellar Milestones Info -->
			<div class="bg-amber-500/5 border border-amber-500/20 rounded p-3">
				<p class="text-amber-400 font-bold mb-1">⭐ Stellar Milestones</p>
				<p class="text-gray-300 mb-2">
					One-time major progression upgrades
				</p>
				<p class="text-gray-400">• Unlock special features and themes</p>
				<p class="text-gray-400">• Boost all other infusion bonuses</p>
				<p class="text-gray-400">• Sequential unlock progression</p>
			</div>

			<!-- Strategic Choice Info -->
			<div class="bg-cyan-500/5 border border-cyan-500/20 rounded p-3">
				<p class="text-cyan-400 font-bold mb-1">🎯 Strategic Choice</p>
				<p class="text-gray-300 mb-2">
					Balance Resonance vs Infusion
				</p>
				<p class="text-gray-400">• Resonance: Keep colors for bonuses</p>
				<p class="text-gray-400">• Infusion: Sacrifice for permanent gains</p>
				<p class="text-gray-400">• Both systems scale with rarity</p>
			</div>
		</div>

		<div class="mt-4 pt-3 border-t border-gray-700/50">
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
				<div>
					<p class="text-yellow-400 font-bold mb-2">💡 Tips:</p>
					<ul class="text-gray-400 space-y-1">
						<li>• Infusion bonuses persist through all resets</li>
						<li>• Stellar II boosts all infusion effects by 25%</li>
						<li>• Select multiple colors to meet infusion cost</li>
					</ul>
				</div>
				<div>
					<p class="text-amber-400 font-bold mb-2">⚙️ Strategy:</p>
					<ul class="text-gray-400 space-y-1">
						<li>• Focus on Stellar progression for major unlocks</li>
						<li>• Repeatable infusions compound over time</li>
						<li>• Consider color rarity when choosing sacrifices</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.glow-text {
		text-shadow:
			0 0 10px currentColor,
			0 0 20px currentColor,
			0 0 30px currentColor;
	}
</style>
