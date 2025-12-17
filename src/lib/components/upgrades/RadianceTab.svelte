<script lang="ts">
	import {
		radiance,
		currentRadianceLevel,
		radianceTitle,
		isMaxLevel,
		radianceLevelProgress,
	} from "$lib/currency/implementations/RadianceCurrency";
	import {
		RADIANCE_LEVELS,
		CELESTIAL_COLOR_IDS,
		BONUS_TYPE_DESCRIPTIONS,
		type RadianceBonusType,
	} from "$lib/config/radiance.config";
	import RadianceSacrifice from "./RadianceSacrifice.svelte";

	let level = $derived($currentRadianceLevel);
	let title = $derived($radianceTitle);
	let maxLevel = $derived($isMaxLevel);
	let progress = $derived($radianceLevelProgress);
	let totalRP = $derived(radiance.getTotalRP());

	// Get unlocked bonuses up to current level
	let unlockedBonuses = $derived(
		RADIANCE_LEVELS.filter((config) => config.level <= level).map(
			(config) => ({
				level: config.level,
				type: config.bonus.type,
				value: config.bonus.value,
				description: BONUS_TYPE_DESCRIPTIONS[config.bonus.type],
			}),
		),
	);

	// Get next bonus (if not max level)
	let nextBonus = $derived(
		!maxLevel && level < RADIANCE_LEVELS.length
			? {
					level: RADIANCE_LEVELS[level].level,
					type: RADIANCE_LEVELS[level].bonus.type,
					value: RADIANCE_LEVELS[level].bonus.value,
					description: BONUS_TYPE_DESCRIPTIONS[RADIANCE_LEVELS[level].bonus.type],
				}
			: null,
	);

	// Format RP value with commas
	function formatRP(value: number): string {
		return value.toLocaleString();
	}
</script>

<div class="h-full flex flex-col">
	<!-- Header Section -->
	<div class="mb-6 text-center">
		<h2
			class="text-3xl font-bold uppercase tracking-wider mb-2"
			style="
				background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
				-webkit-background-clip: text;
				-webkit-text-fill-color: transparent;
				background-clip: text;
				text-shadow: 0 0 30px rgba(251, 191, 36, 0.5);
			"
		>
			✨ Radiance ✨
		</h2>

		<!-- Light Level Display -->
		<div class="mb-4">
			<div class="text-sm text-gray-400 mb-1">Light Level</div>
			<div class="text-4xl font-bold text-yellow-300">
				{#if maxLevel}
					<span class="animate-pulse">MAX</span>
				{:else}
					{level}
				{/if}
			</div>
			{#if title}
				<div class="text-lg text-amber-400 font-semibold mt-1 italic">
					"{title}"
				</div>
			{/if}
		</div>

		<!-- Total RP Display -->
		<div class="text-sm mb-4">
			<span class="text-gray-400">Total Radiance Points:</span>
			<span class="text-yellow-400 font-bold ml-2 text-lg tabular-nums">
				{formatRP(totalRP)} RP
			</span>
		</div>

		<!-- Progress Bar -->
		{#if !maxLevel}
			<div class="max-w-md mx-auto">
				<div class="flex justify-between text-xs text-gray-400 mb-1">
					<span>{formatRP(progress.currentRP)} RP</span>
					<span>{formatRP(progress.nextLevelRP)} RP</span>
				</div>
				<div
					class="h-3 bg-gray-800 rounded-full overflow-hidden border border-yellow-600/30"
				>
					<div
						class="h-full transition-all duration-500"
						style="
							width: {progress.percentComplete}%;
							background: linear-gradient(90deg, #fbbf24 0%, #f59e0b 50%, #fbbf24 100%);
							box-shadow: 0 0 10px rgba(251, 191, 36, 0.6);
						"
					></div>
				</div>
				<div class="text-xs text-yellow-400 mt-1 tabular-nums">
					{progress.percentComplete.toFixed(1)}% to Level {level + 1}
				</div>
			</div>
		{:else}
			<div class="text-yellow-300 text-sm font-bold animate-pulse">
				You have reached maximum Light Level!
			</div>
		{/if}
	</div>

	<!-- Main Content - Scrollable Area -->
	<div class="flex-1 overflow-y-auto space-y-6">
		<!-- Unlocked Bonuses Section -->
		{#if unlockedBonuses.length > 0}
			<div>
				<h3
					class="text-lg font-bold uppercase tracking-wide text-yellow-400 mb-3"
				>
					Unlocked Bonuses
				</h3>
				<div class="space-y-2">
					{#each unlockedBonuses as bonus}
						<div
							class="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded flex items-start gap-3"
						>
							<div class="text-green-400 text-xl flex-shrink-0 mt-0.5">✓</div>
							<div class="flex-1">
								<div class="text-yellow-300 font-semibold text-sm">
									Level {bonus.level}
								</div>
								<div class="text-gray-300 text-sm">{bonus.description}</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Next Bonus Section -->
		{#if nextBonus}
			<div>
				<h3
					class="text-lg font-bold uppercase tracking-wide text-amber-400 mb-3"
				>
					Next Light Level
				</h3>
				<div
					class="p-4 bg-amber-500/5 border-2 border-amber-500/30 rounded relative overflow-hidden"
				>
					<div
						class="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent animate-pulse"
					></div>
					<div class="relative">
						<div class="text-amber-300 font-bold text-base mb-2">
							Level {nextBonus.level}
						</div>
						<div class="text-gray-200 text-sm">{nextBonus.description}</div>
					</div>
				</div>
			</div>
		{/if}

		<!-- Sacrifice Section -->
		<div>
			<h3
				class="text-lg font-bold uppercase tracking-wide text-yellow-400 mb-3"
			>
				Sacrifice Celestial Colors
			</h3>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
				{#each CELESTIAL_COLOR_IDS as colorId}
					<RadianceSacrifice {colorId} />
				{/each}
			</div>
		</div>
	</div>

	<!-- Information Panel -->
	<div class="mt-6 p-4 bg-black/20 rounded-lg border border-yellow-700/30">
		<div class="text-xs space-y-2">
			<div>
				<p class="text-yellow-400 font-bold mb-1">✨ About Radiance</p>
				<p class="text-gray-300">
					Sacrifice Celestial colors to earn permanent Radiance Points (RP).
					Accumulate RP to unlock Light Levels with powerful permanent bonuses.
				</p>
			</div>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
				<div>
					<p class="text-amber-400 font-bold mb-1">💡 How It Works:</p>
					<ul class="text-gray-400 space-y-1">
						<li>• Sacrifice any Celestial color for RP</li>
						<li>• RP persists through all game resets</li>
						<li>• Each Light Level grants a permanent bonus</li>
						<li>• Bonuses stack and apply globally</li>
					</ul>
				</div>
				<div>
					<p class="text-yellow-300 font-bold mb-1">🎯 Strategy Tips:</p>
					<ul class="text-gray-400 space-y-1">
						<li>• Higher tier celestials give more RP</li>
						<li>• Stellar gives the most RP (100 per)</li>
						<li>• Level 8 unlocks auto Stellar synthesis</li>
						<li>• Plan sacrifices for optimal progression</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</div>
