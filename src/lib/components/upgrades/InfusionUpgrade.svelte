<script lang="ts">
	import { infusion } from "$lib/currency/implementations/InfusionCurrency";
	import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
	import { audio } from "$lib/stores/audio";
	import { INFUSION_CONFIG, canPerformInfusion as configCanPerformInfusion } from "$lib/config/infusion.config";
	import GameCard from "$lib/components/ui/GameCard.svelte";
	import GameButton from "$lib/components/ui/GameButton.svelte";
	import type { ColorVariant } from "$lib/utils/colors";

	interface Props {
		infusionId: string;
	}

	let { infusionId }: Props = $props();
	let isPurchasing = $state(false);
	let selectedColors = $state<string[]>([]);
	let showColorPicker = $state(false);

	const config = INFUSION_CONFIG[infusionId];

	// Subscribe to stores reactively using $storeName syntax
	let infusionState = $derived($infusion.infusions[infusionId]);

	// Reactive canPerform - depends on infusion state
	let canPerform = $derived.by(() => {
		const state = $infusion.infusions[infusionId];
		if (!state || !state.unlocked) return false;
		return configCanPerformInfusion(infusionId, state.stacks);
	});

	// Reactive canAfford - depends on advancedColors
	let canAfford = $derived.by(() => {
		if (!config) return false;
		const { category, cost } = config;

		// For stellar infusions with specific color requirements
		if (cost.specificColor) {
			const stellarColor = $advancedColors[cost.specificColor];
			return stellarColor ? stellarColor.count >= cost.count : false;
		}

		// For category-based infusions (any color in category)
		const totalAvailable = Object.values($advancedColors)
			.filter(color => color.type === category && color.unlocked && color.count > 0)
			.reduce((sum, color) => sum + color.count, 0);
		return totalAvailable >= cost.count;
	});

	let canPurchase = $derived(canPerform && canAfford);

	// Get available colors in category for selection - reactive
	let availableColors = $derived(
		config && !config.cost.specificColor
			? Object.entries($advancedColors)
				.filter(([_, color]) => color.type === config.category && color.unlocked && color.count > 0)
				.map(([id, color]) => ({
					id,
					count: color.count,
					name: color.name
				}))
			: []
	);

	// Calculate total bonus from current stacks
	let currentBonus = $derived(
		config && infusionState
			? config.effect.value * infusionState.stacks
			: 0
	);

	// Calculate next stack bonus
	let nextStackBonus = $derived(
		config && infusionState && infusionState.stacks < config.maxStacks
			? config.effect.value * (infusionState.stacks + 1)
			: currentBonus
	);

	// Determine card variant based on infusion type
	let cardVariant: ColorVariant = $derived(
		config?.isOneTime ? "yellow" : "orange"
	);

	// Format effect description
	function getEffectDescription(): string {
		if (!config) return "";

		const { type, value } = config.effect;

		switch (type) {
			case "generatorSpeed":
				return `+${value}% RGB Generator Speed`;
			case "lumenGen":
				return `+${value}% Lumen Generation`;
			case "whiteValue":
				return `+${value}% White Pixel Value`;
			case "converterSpeed":
				return `+${value}% Auto-Converter Speed`;
			case "globalProduction":
				return `+${value}% Global Production`;
			case "unlockTheme":
				return "Unlock 'Radiant' Theme";
			case "infusionBoost":
				return `+${value}% to All Infusion Bonuses`;
			case "unlockRadiance":
				return "Unlock Radiance Tab";
			case "resonanceBoost":
				return `+${value}% to All Resonance Bonuses`;
			default:
				return `+${value}%`;
		}
	}

	// Toggle color selection for category-based infusions
	function toggleColorSelection(colorId: string) {
		if (selectedColors.includes(colorId)) {
			selectedColors = selectedColors.filter(id => id !== colorId);
		} else {
			selectedColors = [...selectedColors, colorId];
		}
	}

	// Calculate how many colors are selected
	let selectedColorCount = $derived(
		selectedColors.reduce((sum, colorId) => {
			const color = availableColors.find(c => c.id === colorId);
			return sum + (color ? color.count : 0);
		}, 0)
	);

	function handleInfuse() {
		if (!canPurchase || isPurchasing || !config) return;

		// For specific color infusions (stellar), pass empty array (store handles it)
		// For category infusions, ensure we have enough selected colors
		if (!config.cost.specificColor) {
			if (selectedColorCount < config.cost.count) {
				audio.playPixelSound("red");
				return;
			}
		}

		isPurchasing = true;
		const success = infusion.performInfusion(infusionId, selectedColors);

		if (success) {
			audio.playPixelSound("green");
			selectedColors = []; // Clear selection after successful infusion
			showColorPicker = false;
		} else {
			audio.playPixelSound("red");
		}

		setTimeout(() => {
			isPurchasing = false;
		}, 300);
	}
</script>

{#if config && infusionState}
	<GameCard variant={cardVariant} animated={isPurchasing}>
		<div class="flex justify-between items-start mb-3">
			<div class="flex-1">
				<div class="flex items-center gap-2 mb-2">
					<h3 class="text-lg font-bold uppercase tracking-wide glow-text">
						{config.name}
					</h3>
					{#if config.isOneTime}
						<span class="text-xs px-2 py-1 bg-amber-500/20 border border-amber-500/40 rounded text-amber-300">
							ONE-TIME
						</span>
					{/if}
				</div>
				<p class="text-xs opacity-75">
					{config.description}
				</p>
			</div>

			<div class="text-right">
				<div class="text-sm opacity-60">Stacks</div>
				<div class="text-xl font-bold tabular-nums">
					{infusionState.stacks}/{config.maxStacks}
				</div>
			</div>
		</div>

		<!-- Progress Bar -->
		{#if !config.isOneTime && config.maxStacks > 1}
			<div class="mb-4">
				<div class="w-full h-2 bg-black/30 rounded-full overflow-hidden">
					<div
						class="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-300"
						style="width: {(infusionState.stacks / config.maxStacks) * 100}%"
					></div>
				</div>
			</div>
		{/if}

		<!-- Current Bonus Display -->
		{#if infusionState.stacks > 0}
			<div class="space-y-2 mb-4">
				<div class="flex justify-between items-center text-sm">
					<span class="opacity-75">Current Bonus:</span>
					<span class="font-bold text-green-400 tabular-nums">
						{getEffectDescription()}
					</span>
				</div>

				{#if infusionState.stacks < config.maxStacks && !config.isOneTime}
					<div class="flex justify-between text-sm">
						<span class="opacity-75">Next Stack:</span>
						<span class="font-bold tabular-nums text-yellow-400">
							+{config.effect.value}% (Total: {nextStackBonus}%)
						</span>
					</div>
				{/if}
			</div>
		{:else}
			<div class="mb-4 p-2 bg-black/30 rounded">
				<div class="text-sm opacity-75 mb-1">Effect:</div>
				<div class="font-bold text-amber-400">
					{getEffectDescription()}
				</div>
			</div>
		{/if}

		<!-- Cost Display -->
		<div class="mb-4 p-3 bg-black/20 rounded border border-orange-500/30">
			<div class="text-sm font-bold text-orange-300 mb-2">Cost:</div>
			{#if config.cost.specificColor}
				<div class="flex items-center gap-2">
					<span class="text-white font-bold">{config.cost.count}x</span>
					<span class="capitalize">{config.cost.specificColor}</span>
				</div>
			{:else}
				<div class="space-y-2">
					<div class="flex items-center gap-2">
						<span class="text-white font-bold">{config.cost.count}x</span>
						<span class="capitalize">{config.category} Colors</span>
					</div>

					{#if availableColors.length > 0 && canPerform}
						<button
							onclick={() => showColorPicker = !showColorPicker}
							class="text-xs text-cyan-400 hover:text-cyan-300 underline"
						>
							{showColorPicker ? "Hide" : "Select"} Colors ({selectedColorCount}/{config.cost.count})
						</button>

						{#if showColorPicker}
							<div class="mt-2 p-2 bg-black/40 rounded border border-cyan-500/30 max-h-32 overflow-y-auto">
								<div class="text-xs text-gray-400 mb-2">Click to select colors to sacrifice:</div>
								<div class="space-y-1">
									{#each availableColors as color}
										<button
											onclick={() => toggleColorSelection(color.id)}
											class="w-full text-left px-2 py-1 rounded transition-colors {selectedColors.includes(color.id)
												? 'bg-cyan-500/30 border border-cyan-400'
												: 'bg-gray-700/30 border border-gray-600 hover:bg-gray-700/50'}"
										>
											<div class="flex justify-between items-center text-xs">
												<span class="capitalize">{color.name}</span>
												<span class="tabular-nums">{color.count}</span>
											</div>
										</button>
									{/each}
								</div>
							</div>
						{/if}
					{/if}
				</div>
			{/if}
		</div>

		<!-- Action Button -->
		{#if infusionState.stacks >= config.maxStacks}
			<div class="w-full p-3 bg-green-500/10 border border-green-500/30 rounded text-center">
				<span class="text-green-400 font-bold">
					{config.isOneTime ? "COMPLETED" : "MAX STACKS"}
				</span>
			</div>
		{:else if !infusionState.unlocked}
			<div class="w-full p-3 bg-red-500/10 border border-red-500/30 rounded text-center">
				<div class="text-red-400 font-bold mb-1">LOCKED</div>
				<div class="text-red-300 text-sm">
					Complete previous Stellar infusion first
				</div>
			</div>
		{:else}
			<GameButton
				color={cardVariant}
				disabled={!canPurchase || (!config.cost.specificColor && selectedColorCount < config.cost.count)}
				loading={isPurchasing}
				onclick={handleInfuse}
				class="w-full"
			>
				<div class="flex items-center justify-center">
					<span class="font-bold">INFUSE</span>
				</div>
			</GameButton>
		{/if}

		{#if !canAfford && canPerform}
			<div class="mt-2 text-xs text-orange-400 text-center">
				Not enough {config.cost.specificColor || config.category} colors
			</div>
		{/if}
	</GameCard>
{/if}
