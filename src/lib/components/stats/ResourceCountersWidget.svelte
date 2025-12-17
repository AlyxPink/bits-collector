<script lang="ts">
	import { pixels } from "$lib/currency/implementations/PixelsCurrency";
	import { compositeColors } from "$lib/currency/implementations/CompositeColorsCurrency";
	import { mixedColorsUnlocked } from "$lib/currency/implementations/MixedColorsCurrency";
	import { pureColorsUnlocked } from "$lib/currency/implementations/PureColorsCurrency";
	import {
		advancedColors,
		advancedColorsUnlocked,
	} from "$lib/currency/implementations/AdvancedColorsCurrency";
	import { lumen } from "$lib/currency/implementations/LumenCurrency";
	import { MIXED_COLOR_UNLOCK_ORDER } from "$lib/config/mixedColors.config";
	import { PURE_COLOR_UNLOCK_ORDER } from "$lib/config/pureColors.config";

	// Reactive derived values for mixed colors with counts > 0
	let mixedWithCounts = $derived(
		MIXED_COLOR_UNLOCK_ORDER
			.map(id => $compositeColors[id])
			.filter(c => c && c.unlocked && c.count > 0)
	);

	// Reactive derived values for pure colors with counts > 0
	let pureWithCounts = $derived(
		PURE_COLOR_UNLOCK_ORDER
			.map(id => $compositeColors[id])
			.filter(c => c && c.unlocked && c.count > 0)
	);

	// Reactive derived values for advanced colors by category
	let monochromeWithCounts = $derived(
		Object.values($advancedColors).filter(c => c.type === 'monochrome' && c.count > 0)
	);

	let gemWithCounts = $derived(
		Object.values($advancedColors).filter(c => c.type === 'gem' && c.count > 0)
	);

	let metallicWithCounts = $derived(
		Object.values($advancedColors).filter(c => c.type === 'metallic' && c.count > 0)
	);

	let translucentWithCounts = $derived(
		Object.values($advancedColors).filter(c => c.type === 'translucent' && c.count > 0)
	);

	let celestialWithCounts = $derived(
		Object.values($advancedColors).filter(c => c.type === 'celestial' && c.count > 0)
	);

	// Format numbers with thousand separators for better readability
	function formatNumber(value: number): string {
		if (value >= 100000) {
			return value.toLocaleString('en-US');
		}
		return Math.floor(value).toString();
	}
</script>

<div class="space-y-3 text-xs">
	<!-- Lumen -->
	<div class="border-b border-yellow-500/20 pb-2">
		<div class="text-yellow-400 font-bold mb-1.5 flex items-center gap-1">
			☀️ Lumen
		</div>
		<div class="flex justify-between">
			<span class="text-gray-400">Total:</span>
			<span class="text-yellow-300 font-bold tabular-nums">{formatNumber($lumen.total)}</span>
		</div>
	</div>

	<!-- RGB Pixels -->
	<div class="border-b border-white/20 pb-2">
		<div class="text-white font-bold mb-1.5 flex items-center gap-1">
			🎨 RGB Pixels
		</div>
		<div class="space-y-1">
			<div class="flex justify-between">
				<span class="flex items-center gap-1">
					<div class="w-2 h-2 bg-red-500 rounded-full"></div>
					<span class="text-gray-400">Red:</span>
				</span>
				<span class="text-white tabular-nums">{formatNumber($pixels.red)}</span>
			</div>
			<div class="flex justify-between">
				<span class="flex items-center gap-1">
					<div class="w-2 h-2 bg-green-500 rounded-full"></div>
					<span class="text-gray-400">Green:</span>
				</span>
				<span class="text-white tabular-nums">{formatNumber($pixels.green)}</span>
			</div>
			<div class="flex justify-between">
				<span class="flex items-center gap-1">
					<div class="w-2 h-2 bg-blue-500 rounded-full"></div>
					<span class="text-gray-400">Blue:</span>
				</span>
				<span class="text-white tabular-nums">{formatNumber($pixels.blue)}</span>
			</div>
			<div class="flex justify-between pt-1 border-t border-gray-700/50">
				<span class="flex items-center gap-1">
					<div class="w-2 h-2 bg-white rounded-full"></div>
					<span class="text-gray-400">White:</span>
				</span>
				<span class="text-white font-bold tabular-nums">{formatNumber($pixels.white)}</span>
			</div>
		</div>
	</div>

	<!-- Mixed Colors -->
	{#if $mixedColorsUnlocked && mixedWithCounts.length > 0}
		<div class="border-b border-orange-500/20 pb-2">
			<div class="text-orange-400 font-bold mb-1.5 flex items-center gap-1">
				🔶 Mixed Colors
			</div>
			<div class="space-y-1">
				{#each mixedWithCounts as color}
					<div class="flex justify-between">
						<span class="flex items-center gap-1">
							<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
							<span class="text-gray-400 capitalize">{color.name}:</span>
						</span>
						<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- Pure Colors -->
	{#if $pureColorsUnlocked && pureWithCounts.length > 0}
		<div class="border-b border-purple-500/20 pb-2">
			<div class="text-purple-400 font-bold mb-1.5 flex items-center gap-1">
				💎 Pure Colors
			</div>
			<div class="space-y-1">
				{#each pureWithCounts as color}
					<div class="flex justify-between">
						<span class="flex items-center gap-1">
							<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
							<span class="text-gray-400 capitalize">{color.name}:</span>
						</span>
						<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- Advanced Colors (collapsible sections) -->
	{#if $advancedColorsUnlocked}
		<!-- Monochrome -->
		{#if monochromeWithCounts.length > 0}
			<div class="border-b border-gray-500/20 pb-2">
				<div class="text-gray-300 font-bold mb-1.5 flex items-center gap-1">
					⚪ Monochrome
				</div>
				<div class="space-y-1">
					{#each monochromeWithCounts as color}
						<div class="flex justify-between">
							<span class="flex items-center gap-1">
								<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
								<span class="text-gray-400 capitalize">{color.name}:</span>
							</span>
							<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Gem -->
		{#if gemWithCounts.length > 0}
			<div class="border-b border-amber-500/20 pb-2">
				<div class="text-amber-400 font-bold mb-1.5 flex items-center gap-1">
					💠 Gem
				</div>
				<div class="space-y-1">
					{#each gemWithCounts as color}
						<div class="flex justify-between">
							<span class="flex items-center gap-1">
								<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
								<span class="text-gray-400 capitalize">{color.name}:</span>
							</span>
							<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Metallic -->
		{#if metallicWithCounts.length > 0}
			<div class="border-b border-yellow-500/20 pb-2">
				<div class="text-yellow-300 font-bold mb-1.5 flex items-center gap-1">
					🥇 Metallic
				</div>
				<div class="space-y-1">
					{#each metallicWithCounts as color}
						<div class="flex justify-between">
							<span class="flex items-center gap-1">
								<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
								<span class="text-gray-400 capitalize">{color.name}:</span>
							</span>
							<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Translucent -->
		{#if translucentWithCounts.length > 0}
			<div class="border-b border-cyan-500/20 pb-2">
				<div class="text-cyan-300 font-bold mb-1.5 flex items-center gap-1">
					🌈 Translucent
				</div>
				<div class="space-y-1">
					{#each translucentWithCounts as color}
						<div class="flex justify-between">
							<span class="flex items-center gap-1">
								<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
								<span class="text-gray-400 capitalize">{color.name}:</span>
							</span>
							<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Celestial -->
		{#if celestialWithCounts.length > 0}
			<div class="border-b border-pink-500/20 pb-2">
				<div class="text-pink-300 font-bold mb-1.5 flex items-center gap-1">
					✨ Celestial
				</div>
				<div class="space-y-1">
					{#each celestialWithCounts as color}
						<div class="flex justify-between">
							<span class="flex items-center gap-1">
								<div class="w-2 h-2 rounded-full {color.circleColor}"></div>
								<span class="text-gray-400 capitalize">{color.name}:</span>
							</span>
							<span class="text-white tabular-nums">{formatNumber(color.count)}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>
