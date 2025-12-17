<script lang="ts">
	import { radiance } from "$lib/currency/implementations/RadianceCurrency";
	import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
	import { audio } from "$lib/stores/audio";
	import GameButton from "$lib/components/ui/GameButton.svelte";

	interface Props {
		colorId: string;
	}

	let { colorId }: Props = $props();

	// Get color data from store
	let colorState = $derived($advancedColors[colorId]);
	let colorName = $derived(colorState?.name ?? colorId);
	let colorCount = $derived(colorState?.count ?? 0);
	let rpValue = $derived(radiance.getRPValue(colorId));

	// Sacrifice amount state
	let sacrificeAmount = $state(1);

	// Derived calculations
	let rpGain = $derived(rpValue * sacrificeAmount);
	let canSacrifice = $derived(colorCount > 0 && sacrificeAmount > 0 && sacrificeAmount <= colorCount);
	let isSacrificing = $state(false);

	// Get color styling from config
	let colorBorder = $derived(colorState?.borderColor ?? "border-gray-500");
	let colorText = $derived(colorState?.textColor ?? "text-gray-400");
	let colorBg = $derived(colorState?.bgColor ?? "bg-gray-500/10");
	let colorCircle = $derived(colorState?.circleColor ?? "bg-gray-500");

	function handleSacrifice() {
		if (!canSacrifice || isSacrificing) return;

		// Simple confirmation for high-value sacrifices
		if (rpGain >= 500) {
			const confirmed = confirm(
				`Sacrifice ${sacrificeAmount} ${colorName} for ${rpGain} RP?\n\nThis action cannot be undone.`,
			);
			if (!confirmed) return;
		}

		isSacrificing = true;

		const result = radiance.sacrificeColor(colorId, sacrificeAmount);

		if (result.success) {
			audio.playPixelSound("green");

			// Show level up notification if applicable
			if (result.levelUp) {
				console.log(
					`🌟 Light Level Up! You reached Level ${result.newLevel}!`,
				);
			}

			// Reset amount to 1 after successful sacrifice
			sacrificeAmount = 1;
		} else {
			audio.playPixelSound("red");
		}

		setTimeout(() => {
			isSacrificing = false;
		}, 300);
	}

	function incrementAmount() {
		if (sacrificeAmount < colorCount) {
			sacrificeAmount++;
		}
	}

	function decrementAmount() {
		if (sacrificeAmount > 1) {
			sacrificeAmount--;
		}
	}

	function maxAmount() {
		sacrificeAmount = colorCount;
	}

	function handleInputChange(event: Event) {
		const target = event.target as HTMLInputElement;
		const value = parseInt(target.value) || 1;
		sacrificeAmount = Math.max(1, Math.min(value, colorCount));
	}
</script>

<div
	class="p-3 border-2 rounded-lg transition-all duration-200 {colorBorder} {colorBg}"
>
	<!-- Color Header -->
	<div class="flex items-center justify-between mb-3">
		<div class="flex items-center gap-2">
			<div
				class="w-4 h-4 rounded-full {colorCircle}"
				style="box-shadow: 0 0 8px rgba({colorState?.shadowColor ?? '128, 128, 128'}, 0.6)"
			></div>
			<div class="{colorText} font-bold">{colorName}</div>
		</div>
		<div class="text-sm {colorText} tabular-nums">
			{colorCount} owned
		</div>
	</div>

	<!-- RP Value Display -->
	<div class="mb-3 text-xs text-gray-400">
		<span>{rpValue} RP per {colorName}</span>
	</div>

	{#if colorCount > 0}
		<!-- Amount Input Controls -->
		<div class="mb-3">
			<div class="flex items-center gap-2 mb-2">
				<button
					onclick={decrementAmount}
					disabled={sacrificeAmount <= 1}
					class="w-8 h-8 bg-gray-700 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed rounded border border-gray-600 text-white font-bold transition-colors"
				>
					-
				</button>

				<input
					type="number"
					min="1"
					max={colorCount}
					value={sacrificeAmount}
					oninput={handleInputChange}
					class="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-center tabular-nums focus:outline-none focus:border-yellow-500 transition-colors"
				/>

				<button
					onclick={incrementAmount}
					disabled={sacrificeAmount >= colorCount}
					class="w-8 h-8 bg-gray-700 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed rounded border border-gray-600 text-white font-bold transition-colors"
				>
					+
				</button>

				<button
					onclick={maxAmount}
					disabled={sacrificeAmount >= colorCount}
					class="px-3 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed rounded border border-gray-600 text-white text-sm font-bold transition-colors"
				>
					MAX
				</button>
			</div>
		</div>

		<!-- RP Gain Preview -->
		<div class="mb-3 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded">
			<div class="text-xs text-gray-400 mb-1">You will gain:</div>
			<div class="text-yellow-400 font-bold text-lg tabular-nums">
				+{rpGain.toLocaleString()} RP
			</div>
		</div>

		<!-- Sacrifice Button -->
		<GameButton
			color="yellow"
			disabled={!canSacrifice}
			loading={isSacrificing}
			onclick={handleSacrifice}
			class="w-full"
		>
			<div class="flex items-center justify-center gap-2">
				<span>✨</span>
				<span class="font-bold">Sacrifice</span>
			</div>
		</GameButton>
	{:else}
		<!-- No Colors Available -->
		<div
			class="p-3 bg-gray-800/50 border border-gray-700 rounded text-center"
		>
			<div class="text-gray-500 text-sm">No {colorName} available</div>
		</div>
	{/if}
</div>
