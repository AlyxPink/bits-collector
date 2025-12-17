<script lang="ts">
	import {
		resonance,
		type ResonanceState,
		type ResonanceConfig,
	} from "$lib/currency/implementations/ResonanceCurrency";
	import { pixels } from "$lib/currency/implementations/PixelsCurrency";
	import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
	import { audio } from "$lib/stores/audio";
	import GameCard from "$lib/components/ui/GameCard.svelte";
	import GameButton from "$lib/components/ui/GameButton.svelte";
	import type { ColorVariant } from "$lib/utils/colors";

	interface Props {
		resonanceData: { id: string; config: ResonanceConfig; state: ResonanceState };
	}

	let { resonanceData }: Props = $props();
	let isPurchasing = $state(false);

	let unlockCost = $derived(resonance.getUnlockCost(resonanceData.id));
	let canAfford = $derived(resonance.canAffordUnlock(resonanceData.id));
	let isActive = $derived(resonanceData.state.active);
	let isUnlocked = $derived(resonanceData.state.unlocked);

	// Get advanced colors for displaying current counts
	let advancedColorsState = $derived($advancedColors);

	// Calculate if requirements are met
	let requirementsMet = $derived(() => {
		if (!isUnlocked) return false;

		for (const [colorId, required] of Object.entries(resonanceData.config.requiredColors)) {
			const color = advancedColorsState[colorId];
			if (!color || color.count < required) {
				return false;
			}
		}
		return true;
	});

	// Determine card variant based on state
	let cardVariant = $derived<ColorVariant>(
		isActive ? "yellow" : isUnlocked ? "gray" : "gray"
	);

	function handleUnlock() {
		if (!canAfford || isPurchasing || isUnlocked) return;

		isPurchasing = true;
		const success = resonance.unlockResonance(resonanceData.id);

		if (success) {
			audio.playPixelSound("green");
		} else {
			audio.playPixelSound("red");
		}

		setTimeout(() => {
			isPurchasing = false;
		}, 300);
	}
</script>

<GameCard variant={cardVariant} animated={isPurchasing}>
	<div class="flex justify-between items-start mb-3">
		<div class="flex-1">
			<h3 class="text-lg font-bold uppercase tracking-wide glow-text flex items-center gap-2">
				{#if isActive}
					<span class="text-green-400">✓</span>
				{:else if isUnlocked}
					<span class="text-gray-500">○</span>
				{:else}
					<span class="text-red-500">🔒</span>
				{/if}
				{resonanceData.config.name}
			</h3>
			<p class="text-xs opacity-75 mt-1">
				{resonanceData.config.description}
			</p>
		</div>

		<div class="text-right ml-2">
			{#if isActive}
				<div class="text-xs text-green-400 font-bold">ACTIVE</div>
			{:else if isUnlocked}
				<div class="text-xs text-gray-500">INACTIVE</div>
			{:else}
				<div class="text-xs text-red-400">LOCKED</div>
			{/if}
		</div>
	</div>

	<!-- Required Colors Display -->
	<div class="mb-4 p-3 bg-black/30 rounded">
		<div class="text-xs font-bold opacity-75 mb-2">Required Colors:</div>
		<div class="grid grid-cols-2 gap-2">
			{#each Object.entries(resonanceData.config.requiredColors) as [colorId, required]}
				{@const color = advancedColorsState[colorId]}
				{@const current = color?.count || 0}
				{@const hasSufficient = current >= required}
				<div class="flex items-center justify-between text-xs">
					<span class="capitalize opacity-75">{colorId}:</span>
					<span class="font-bold tabular-nums {hasSufficient ? 'text-green-400' : 'text-red-400'}">
						{current}/{required}
					</span>
				</div>
			{/each}
		</div>
	</div>

	<!-- Bonus Display -->
	<div class="mb-4 p-3 {isActive ? 'bg-green-500/20 border border-green-500/50' : 'bg-black/30'} rounded">
		<div class="text-xs font-bold opacity-75 mb-1">
			{#if isActive}
				<span class="text-green-400">Active Bonus:</span>
			{:else}
				<span>Bonus Effect:</span>
			{/if}
		</div>
		<div class="text-sm font-bold {isActive ? 'text-green-300' : 'text-yellow-400'}">
			{#if resonanceData.config.bonus.type === "whiteConversion"}
				+{resonanceData.config.bonus.value}% White Conversion Rate
			{:else if resonanceData.config.bonus.type === "lumenGen"}
				+{resonanceData.config.bonus.value}% Lumen Generation
			{:else if resonanceData.config.bonus.type === "generatorOutput"}
				+{resonanceData.config.bonus.value}% Generator Output
			{:else if resonanceData.config.bonus.type === "mixingSpeed"}
				+{resonanceData.config.bonus.value}% Mixing Speed
			{:else if resonanceData.config.bonus.type === "synthesizerSpeed"}
				+{resonanceData.config.bonus.value}% Synthesizer Speed
			{:else if resonanceData.config.bonus.type === "allProduction"}
				+{resonanceData.config.bonus.value}% All Production
			{:else if resonanceData.config.bonus.type === "lumenCap"}
				{resonanceData.config.bonus.value}x Lumen Cap
			{/if}
		</div>
	</div>

	<!-- Unlock Button or Status -->
	{#if isUnlocked}
		{#if requirementsMet()}
			<div class="w-full p-3 bg-green-500/10 border-2 border-green-500/50 rounded text-center">
				<span class="text-green-400 font-bold">✓ REQUIREMENTS MET</span>
			</div>
		{:else}
			<div class="w-full p-3 bg-orange-500/10 border border-orange-500/30 rounded text-center">
				<span class="text-orange-400 font-bold">⚠ Insufficient Colors</span>
			</div>
		{/if}
	{:else}
		<div class="mb-3">
			<div class="text-xs font-bold opacity-75 mb-2">Unlock Cost:</div>
			<div class="flex flex-wrap gap-2">
				<!-- White Pixel Cost -->
				{#if unlockCost?.white}
					<div class="flex items-center gap-1 text-sm">
						<div class="w-3 h-3 bg-white rounded-full shadow-lg shadow-white/50"></div>
						<span class="font-bold tabular-nums {$pixels.white >= unlockCost.white ? 'text-white' : 'text-red-400'}">
							{unlockCost.white}
						</span>
					</div>
				{/if}

				<!-- Color Costs -->
				{#if unlockCost?.colors}
					{#each Object.entries(unlockCost.colors) as [colorId, amount]}
						{@const color = advancedColorsState[colorId]}
						{@const current = color?.count || 0}
						{@const canAffordColor = current >= amount}
						<div class="flex items-center gap-1 text-sm">
							<span class="capitalize text-xs opacity-75">{colorId}:</span>
							<span class="font-bold tabular-nums {canAffordColor ? 'text-green-400' : 'text-red-400'}">
								{amount}
							</span>
						</div>
					{/each}
				{/if}
			</div>
		</div>

		<GameButton
			color="yellow"
			disabled={!canAfford}
			loading={isPurchasing}
			onclick={handleUnlock}
			class="w-full"
		>
			<div class="flex items-center justify-center">
				<span class="font-bold">UNLOCK RESONANCE</span>
			</div>
		</GameButton>
	{/if}
</GameCard>
