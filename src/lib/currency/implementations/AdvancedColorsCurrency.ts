/**
 * Advanced Colors Currency Implementation
 *
 * Extends the color currency system with multi-resource recipes supporting:
 * - RGB pixels (from PixelsCurrency)
 * - Mixed colors (from CompositeColorsCurrency)
 * - Pure colors (from CompositeColorsCurrency)
 * - Advanced colors (from this store)
 * - Lumen (from LumenCurrency)
 *
 * Organized into 5 categories: monochrome, gem, metallic, translucent, celestial
 */

import { writable, derived, get } from "svelte/store";
import { CurrencyBase } from "../core/CurrencyBase";
import type { ICurrency, CurrencyConfig } from "../core/interfaces";
import { pixels } from "./PixelsCurrency";
import { compositeColors } from "./CompositeColorsCurrency";
import { lumen } from "./LumenCurrency";
import {
	DEFAULT_ADVANCED_COLORS,
	ADVANCED_COLOR_UNLOCK_ORDER,
	MONOCHROME_UNLOCK_ORDER,
	GEM_UNLOCK_ORDER,
	METALLIC_UNLOCK_ORDER,
	TRANSLUCENT_UNLOCK_ORDER,
	CELESTIAL_UNLOCK_ORDER,
	DEFAULT_MONOCHROME_UNLOCKS,
	DEFAULT_GEM_UNLOCKS,
	DEFAULT_METALLIC_UNLOCKS,
	DEFAULT_TRANSLUCENT_UNLOCKS,
	DEFAULT_CELESTIAL_UNLOCKS,
	type AdvancedColor,
	type AdvancedColorState,
	type AdvancedColorRecipe
} from "$lib/config/advancedColors.config";

// ============================================================================
// Type Definitions
// ============================================================================

export type { AdvancedColor, AdvancedColorState, AdvancedColorRecipe };

// Combined default unlocks
const DEFAULT_ADVANCED_UNLOCKS = {
	...DEFAULT_MONOCHROME_UNLOCKS,
	...DEFAULT_GEM_UNLOCKS,
	...DEFAULT_METALLIC_UNLOCKS,
	...DEFAULT_TRANSLUCENT_UNLOCKS,
	...DEFAULT_CELESTIAL_UNLOCKS,
};

// ============================================================================
// Unlock Cost Calculation
// ============================================================================

/**
 * Calculate unlock cost for advanced colors based on category
 * For now, using a simple escalating cost per unlock within category
 */
function calculateAdvancedColorUnlockCost(unlockedCount: number, colorId: string): { red: number; green: number; blue: number; total: number } {
	const color = DEFAULT_ADVANCED_COLORS[colorId];

	if (!color) {
		return { red: 0, green: 0, blue: 0, total: 0 };
	}

	// Base cost increases exponentially per unlock within category
	const baseCost = 50;
	const multiplier = 1.5;
	const cost = Math.floor(baseCost * Math.pow(multiplier, unlockedCount));

	return {
		red: cost,
		green: cost,
		blue: cost,
		total: cost * 3
	};
}

// ============================================================================
// Multi-Resource Recipe Checking
// ============================================================================

/**
 * Check if player can afford a specific advanced color recipe
 * Checks all possible resource types: RGB, mixed colors, pure colors, advanced colors, lumen
 */
function canAffordAdvancedRecipe(colorId: string, storeState: AdvancedColorState): boolean {
	const color = storeState[colorId];
	if (!color || !color.unlocked) return false;

	const recipe = color.recipe;
	const currentPixels = get(pixels);
	const currentCompositeColors = get(compositeColors);
	const currentLumen = lumen.getAmount();

	// Check RGB pixels
	if (recipe.red && currentPixels.red < recipe.red) return false;
	if (recipe.green && currentPixels.green < recipe.green) return false;
	if (recipe.blue && currentPixels.blue < recipe.blue) return false;

	// Check mixed colors
	if (recipe.orange && (!currentCompositeColors.orange?.unlocked || currentCompositeColors.orange.count < recipe.orange)) return false;
	if (recipe.yellow && (!currentCompositeColors.yellow?.unlocked || currentCompositeColors.yellow.count < recipe.yellow)) return false;
	if (recipe.cyan && (!currentCompositeColors.cyan?.unlocked || currentCompositeColors.cyan.count < recipe.cyan)) return false;
	if (recipe.purple && (!currentCompositeColors.purple?.unlocked || currentCompositeColors.purple.count < recipe.purple)) return false;
	if (recipe.magenta && (!currentCompositeColors.magenta?.unlocked || currentCompositeColors.magenta.count < recipe.magenta)) return false;
	if (recipe.lime && (!currentCompositeColors.lime?.unlocked || currentCompositeColors.lime.count < recipe.lime)) return false;

	// Check pure colors
	if (recipe.crimson && (!currentCompositeColors.crimson?.unlocked || currentCompositeColors.crimson.count < recipe.crimson)) return false;
	if (recipe.emerald && (!currentCompositeColors.emerald?.unlocked || currentCompositeColors.emerald.count < recipe.emerald)) return false;
	if (recipe.sapphire && (!currentCompositeColors.sapphire?.unlocked || currentCompositeColors.sapphire.count < recipe.sapphire)) return false;

	// Check monochrome colors (from this store)
	if (recipe.ivory && (!storeState.ivory?.unlocked || storeState.ivory.count < recipe.ivory)) return false;
	if (recipe.onyx && (!storeState.onyx?.unlocked || storeState.onyx.count < recipe.onyx)) return false;
	if (recipe.ash && (!storeState.ash?.unlocked || storeState.ash.count < recipe.ash)) return false;
	if (recipe.slate && (!storeState.slate?.unlocked || storeState.slate.count < recipe.slate)) return false;
	if (recipe.pearl && (!storeState.pearl?.unlocked || storeState.pearl.count < recipe.pearl)) return false;

	// Check gem colors (from this store)
	if (recipe.amber && (!storeState.amber?.unlocked || storeState.amber.count < recipe.amber)) return false;
	if (recipe.amethyst && (!storeState.amethyst?.unlocked || storeState.amethyst.count < recipe.amethyst)) return false;
	if (recipe.topaz && (!storeState.topaz?.unlocked || storeState.topaz.count < recipe.topaz)) return false;
	if (recipe.jade && (!storeState.jade?.unlocked || storeState.jade.count < recipe.jade)) return false;
	if (recipe.garnet && (!storeState.garnet?.unlocked || storeState.garnet.count < recipe.garnet)) return false;
	if (recipe.peridot && (!storeState.peridot?.unlocked || storeState.peridot.count < recipe.peridot)) return false;

	// Check metallic colors (from this store)
	if (recipe.gold && (!storeState.gold?.unlocked || storeState.gold.count < recipe.gold)) return false;
	if (recipe.silver && (!storeState.silver?.unlocked || storeState.silver.count < recipe.silver)) return false;
	if (recipe.bronze && (!storeState.bronze?.unlocked || storeState.bronze.count < recipe.bronze)) return false;
	if (recipe.copper && (!storeState.copper?.unlocked || storeState.copper.count < recipe.copper)) return false;
	if (recipe.chrome && (!storeState.chrome?.unlocked || storeState.chrome.count < recipe.chrome)) return false;
	if (recipe.platinum && (!storeState.platinum?.unlocked || storeState.platinum.count < recipe.platinum)) return false;

	// Check lumen
	if (recipe.lumen && currentLumen < recipe.lumen) return false;

	return true;
}

/**
 * Mix an advanced color by deducting all required resources
 */
function mixAdvancedColor(colorId: string, storeState: AdvancedColorState): boolean {
	const color = storeState[colorId];
	if (!color || !color.unlocked) return false;
	if (!canAffordAdvancedRecipe(colorId, storeState)) return false;

	const recipe = color.recipe;

	// Deduct RGB pixels
	if (recipe.red || recipe.green || recipe.blue) {
		pixels.update((p) => ({
			...p,
			red: p.red - (recipe.red || 0),
			green: p.green - (recipe.green || 0),
			blue: p.blue - (recipe.blue || 0),
		}));
	}

	// Deduct mixed colors
	if (recipe.orange || recipe.yellow || recipe.cyan || recipe.purple || recipe.magenta || recipe.lime) {
		compositeColors.update((colors) => {
			const updated = { ...colors };
			if (recipe.orange && colors.orange) updated.orange = { ...colors.orange, count: colors.orange.count - recipe.orange };
			if (recipe.yellow && colors.yellow) updated.yellow = { ...colors.yellow, count: colors.yellow.count - recipe.yellow };
			if (recipe.cyan && colors.cyan) updated.cyan = { ...colors.cyan, count: colors.cyan.count - recipe.cyan };
			if (recipe.purple && colors.purple) updated.purple = { ...colors.purple, count: colors.purple.count - recipe.purple };
			if (recipe.magenta && colors.magenta) updated.magenta = { ...colors.magenta, count: colors.magenta.count - recipe.magenta };
			if (recipe.lime && colors.lime) updated.lime = { ...colors.lime, count: colors.lime.count - recipe.lime };
			return updated;
		});
	}

	// Deduct pure colors
	if (recipe.crimson || recipe.emerald || recipe.sapphire) {
		compositeColors.update((colors) => {
			const updated = { ...colors };
			if (recipe.crimson && colors.crimson) updated.crimson = { ...colors.crimson, count: colors.crimson.count - recipe.crimson };
			if (recipe.emerald && colors.emerald) updated.emerald = { ...colors.emerald, count: colors.emerald.count - recipe.emerald };
			if (recipe.sapphire && colors.sapphire) updated.sapphire = { ...colors.sapphire, count: colors.sapphire.count - recipe.sapphire };
			return updated;
		});
	}

	// Deduct lumen
	if (recipe.lumen) {
		lumen.spendAmount(recipe.lumen);
	}

	// Advanced color deductions handled by the store update itself

	return true;
}

// ============================================================================
// Advanced Colors Currency Implementation
// ============================================================================

/**
 * Advanced Colors Currency class extending CurrencyBase
 */
class AdvancedColorsCurrencyImpl extends CurrencyBase<AdvancedColorState> implements ICurrency {
	/**
	 * Expose update method for external modifications
	 */
	update = this.store.update;

	/**
	 * Get all colors as array
	 */
	getColors(): AdvancedColor[] {
		const colors = this.getCurrentState();
		return Object.values(colors);
	}

	/**
	 * Get colors with counts > 0
	 */
	getColorsWithCounts(): AdvancedColor[] {
		const colors = this.getCurrentState();
		return Object.values(colors).filter(color => color.count > 0);
	}

	/**
	 * Get unlock cost for a specific color
	 */
	getUnlockCost(colorId: string): { red: number; green: number; blue: number; total: number } {
		const currentColors = this.getColors();
		const color = currentColors.find(c => c.id === colorId);
		if (!color) {
			return { red: 0, green: 0, blue: 0, total: 0 };
		}

		// Count only unlocked colors of the SAME CATEGORY
		const unlockedCount = currentColors.filter(c => c.unlocked && c.type === color.type).length;
		const cost = calculateAdvancedColorUnlockCost(unlockedCount, colorId);

		return cost;
	}

	/**
	 * Check if player can afford to unlock a specific color
	 */
	canAffordUnlock(colorId: string): boolean {
		const currentPixels = get(pixels);
		const currentColors = this.getColors();
		const color = currentColors.find(c => c.id === colorId);
		if (!color) {
			return false;
		}

		// Count only unlocked colors of the SAME CATEGORY
		const unlockedCount = currentColors.filter(c => c.unlocked && c.type === color.type).length;
		const cost = calculateAdvancedColorUnlockCost(unlockedCount, colorId);

		const canAfford = (
			currentPixels.red >= cost.red &&
			currentPixels.green >= cost.green &&
			currentPixels.blue >= cost.blue
		);

		return canAfford;
	}

	/**
	 * Unlock a color by spending RGB pixels
	 */
	unlockColor(colorId: string): boolean {
		const currentPixels = get(pixels);
		const currentColors = this.getColors();
		const color = currentColors.find(c => c.id === colorId);

		if (!color) {
			return false;
		}

		if (color.unlocked) {
			return false;
		}

		// Count only unlocked colors of the SAME CATEGORY
		const unlockedCount = currentColors.filter(c => c.unlocked && c.type === color.type).length;
		const cost = calculateAdvancedColorUnlockCost(unlockedCount, colorId);

		// Check if we can afford the unlock
		if (
			currentPixels.red >= cost.red &&
			currentPixels.green >= cost.green &&
			currentPixels.blue >= cost.blue
		) {
			// Deduct RGB pixels
			pixels.update((p) => ({
				...p,
				red: p.red - cost.red,
				green: p.green - cost.green,
				blue: p.blue - cost.blue,
			}));

			// Unlock the color
			this.update((colors: AdvancedColorState) => ({
				...colors,
				[colorId]: {
					...colors[colorId],
					unlocked: true,
				},
			}));

			return true;
		}
		return false;
	}

	/**
	 * Get count of unlocked colors
	 */
	getUnlockedCount(): number {
		const colors = this.getCurrentState();
		return Object.values(colors).filter((color) => color.unlocked).length;
	}

	/**
	 * Get next color to unlock by order
	 */
	getNextToUnlock(): AdvancedColor | null {
		const colors = this.getCurrentState();

		for (const colorId of ADVANCED_COLOR_UNLOCK_ORDER) {
			const color = colors[colorId];
			if (color && !color.unlocked) {
				return color;
			}
		}
		return null;
	}

	/**
	 * Check if player can afford a specific color recipe (multi-resource check)
	 */
	canAfford(colorId: string): boolean {
		const currentColors = this.getCurrentState();
		return canAffordAdvancedRecipe(colorId, currentColors);
	}

	/**
	 * Mix a color by consuming all required resources
	 */
	mixColor(colorId: string): boolean {
		const currentColors = this.getCurrentState();

		// First check if we can afford
		if (!mixAdvancedColor(colorId, currentColors)) {
			return false;
		}

		// Deduct advanced colors from this store (if recipe uses them)
		const color = currentColors[colorId];
		const recipe = color.recipe;

		this.update((state: AdvancedColorState) => {
			const updated = { ...state };

			// Deduct monochrome colors
			if (recipe.ivory && state.ivory) updated.ivory = { ...state.ivory, count: state.ivory.count - recipe.ivory };
			if (recipe.onyx && state.onyx) updated.onyx = { ...state.onyx, count: state.onyx.count - recipe.onyx };
			if (recipe.ash && state.ash) updated.ash = { ...state.ash, count: state.ash.count - recipe.ash };
			if (recipe.slate && state.slate) updated.slate = { ...state.slate, count: state.slate.count - recipe.slate };
			if (recipe.pearl && state.pearl) updated.pearl = { ...state.pearl, count: state.pearl.count - recipe.pearl };

			// Deduct gem colors
			if (recipe.amber && state.amber) updated.amber = { ...state.amber, count: state.amber.count - recipe.amber };
			if (recipe.amethyst && state.amethyst) updated.amethyst = { ...state.amethyst, count: state.amethyst.count - recipe.amethyst };
			if (recipe.topaz && state.topaz) updated.topaz = { ...state.topaz, count: state.topaz.count - recipe.topaz };
			if (recipe.jade && state.jade) updated.jade = { ...state.jade, count: state.jade.count - recipe.jade };
			if (recipe.garnet && state.garnet) updated.garnet = { ...state.garnet, count: state.garnet.count - recipe.garnet };
			if (recipe.peridot && state.peridot) updated.peridot = { ...state.peridot, count: state.peridot.count - recipe.peridot };

			// Deduct metallic colors
			if (recipe.gold && state.gold) updated.gold = { ...state.gold, count: state.gold.count - recipe.gold };
			if (recipe.silver && state.silver) updated.silver = { ...state.silver, count: state.silver.count - recipe.silver };
			if (recipe.bronze && state.bronze) updated.bronze = { ...state.bronze, count: state.bronze.count - recipe.bronze };
			if (recipe.copper && state.copper) updated.copper = { ...state.copper, count: state.copper.count - recipe.copper };
			if (recipe.chrome && state.chrome) updated.chrome = { ...state.chrome, count: state.chrome.count - recipe.chrome };
			if (recipe.platinum && state.platinum) updated.platinum = { ...state.platinum, count: state.platinum.count - recipe.platinum };

			// Increment the crafted color count
			updated[colorId] = {
				...state[colorId],
				count: state[colorId].count + 1
			};

			return updated;
		});

		return true;
	}

	/**
	 * Reset to default state
	 */
	reset(): void {
		this.set({ ...this.config.defaultState });
	}
}

// ============================================================================
// Advanced Colors Currency Factory
// ============================================================================

/**
 * Create advanced colors currency store
 */
function createAdvancedColorsCurrency() {
	const config: CurrencyConfig<AdvancedColorState> = {
		id: "advancedColors",
		type: "advanced-color",
		displayName: "Advanced Colors",
		storageKey: "advancedColors",
		defaultState: DEFAULT_ADVANCED_COLORS,
		persistence: true,
		resetOnGameReset: true,
	};

	const currency = new AdvancedColorsCurrencyImpl(config);

	// Return store interface with advanced color-specific methods
	return {
		// Standard Svelte store interface
		subscribe: currency.subscribe,
		update: currency.update,

		// Currency methods
		reset: () => currency.reset(),
		save: () => currency.save(),
		load: () => currency.load(),

		// Core color methods
		getUnlockCost: (colorId: string) => currency.getUnlockCost(colorId),
		canAffordUnlock: (colorId: string) => currency.canAffordUnlock(colorId),
		unlockColor: (colorId: string) => currency.unlockColor(colorId),
		getUnlockedCount: () => currency.getUnlockedCount(),
		getNextToUnlock: () => currency.getNextToUnlock(),
		canAfford: (colorId: string) => currency.canAfford(colorId),
		mixColor: (colorId: string) => currency.mixColor(colorId),
		getColors: () => currency.getColors(),
		getColorsWithCounts: () => currency.getColorsWithCounts(),

		// Category-specific methods
		getColorsByCategory: (category: AdvancedColor["type"]) => {
			return currency.getColors().filter(color => color.type === category);
		},

		getUnlockedCountByCategory: (category: AdvancedColor["type"]) => {
			return currency.getColors().filter(color => color.type === category && color.unlocked).length;
		},

		getColorsWithCountsByCategory: (category: AdvancedColor["type"]) => {
			return currency.getColorsWithCounts().filter(color => color.type === category);
		},

		// Category-specific getters
		getMonochromeColors: () => {
			return currency.getColors().filter(color => color.type === "monochrome");
		},

		getGemColors: () => {
			return currency.getColors().filter(color => color.type === "gem");
		},

		getMetallicColors: () => {
			return currency.getColors().filter(color => color.type === "metallic");
		},

		getTranslucentColors: () => {
			return currency.getColors().filter(color => color.type === "translucent");
		},

		getCelestialColors: () => {
			return currency.getColors().filter(color => color.type === "celestial");
		},

		// Bulk add color count (for fast catchup mode in autoConverters)
		addColorBulk: (colorId: string, amount: number): void => {
			currency.update((state: AdvancedColorState) => {
				const color = state[colorId];
				if (color && color.unlocked) {
					return {
						...state,
						[colorId]: {
							...color,
							count: color.count + amount
						}
					};
				}
				return state;
			});
		},
	};
}

// ============================================================================
// Export - Compatibility Layer
// ============================================================================

/**
 * Advanced colors store - unified interface for all 5 color categories
 */
export const advancedColors = createAdvancedColorsCurrency();

/**
 * Derived store for unlocked status
 */
export const advancedColorsUnlocked = derived(advancedColors, ($colors) =>
	Object.values($colors).some(color => color.unlocked)
);

// Export factory for compatibility
export { createAdvancedColorsCurrency };
