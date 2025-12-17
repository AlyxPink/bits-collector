/**
 * Infusion Currency Implementation
 *
 * Manages the permanent color sacrifice progression system.
 * Players sacrifice advanced colors to gain permanent stacking bonuses that persist through resets.
 *
 * Key Features:
 * - Repeatable infusions with max stack limits
 * - One-time Stellar milestone infusions
 * - Category-based color consumption (any color in category)
 * - Permanent bonuses that never reset
 * - Strategic tension with Resonance system
 */

import { derived, get } from "svelte/store";
import { CurrencyBase } from "../core/CurrencyBase";
import type { ICurrency, CurrencyConfig } from "../core/interfaces";
import { advancedColors } from "./AdvancedColorsCurrency";
import {
	INFUSION_CONFIG,
	INFUSION_EFFECT_TYPES,
	DEFAULT_INFUSION_STATE,
	canPerformInfusion as configCanPerformInfusion,
	canUnlockInfusion,
	type InfusionState,
	type InfusionStateRecord,
	type InfusionEffectType
} from "$lib/config/infusion.config";

// ============================================================================
// Type Definitions
// ============================================================================

export type { InfusionState, InfusionStateRecord, InfusionEffectType };

// ============================================================================
// Infusion Store State Interface
// ============================================================================

export interface InfusionStoreState {
	infusions: InfusionStateRecord;
	stellarTier: number; // 0-4, tracks highest stellar infusion completed
	totalStellarSpent: number; // Track total stellar colors spent
}

// Default state for the store
const DEFAULT_INFUSION_STORE_STATE: InfusionStoreState = {
	infusions: DEFAULT_INFUSION_STATE,
	stellarTier: 0,
	totalStellarSpent: 0,
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get all colors in a specific category from advancedColors store
 */
function getColorCategoryColors(category: string): Array<{ id: string; count: number; name: string }> {
	const advancedColorsState = get(advancedColors);

	return Object.entries(advancedColorsState)
		.filter(([_, color]) => color.type === category && color.unlocked && color.count > 0)
		.map(([id, color]) => ({
			id,
			count: color.count,
			name: color.name
		}));
}

/**
 * Calculate total available colors in a category
 */
function getTotalColorsInCategory(category: string): number {
	const colors = getColorCategoryColors(category);
	return colors.reduce((sum, color) => sum + color.count, 0);
}

// ============================================================================
// Infusion Currency Implementation
// ============================================================================

class InfusionCurrencyImpl extends CurrencyBase<InfusionStoreState> implements ICurrency {
	/**
	 * Expose update method for external modifications
	 */
	update = this.store.update;

	/**
	 * Get current stellar tier based on infusion stacks
	 */
	get stellarTier(): number {
		const state = this.getCurrentState();
		let tier = 0;
		if (state.infusions.infuse_stellar_1?.stacks > 0) tier = 1;
		if (state.infusions.infuse_stellar_2?.stacks > 0) tier = 2;
		if (state.infusions.infuse_stellar_3?.stacks > 0) tier = 3;
		if (state.infusions.infuse_stellar_4?.stacks > 0) tier = 4;
		return tier;
	}

	/**
	 * Get total stellar colors spent across all stellar infusions
	 */
	get totalStellarSpent(): number {
		const state = this.getCurrentState();
		let total = 0;

		// Sum up all stellar infusion costs that have been completed
		if (state.infusions.infuse_stellar_1?.stacks > 0) total += 1;
		if (state.infusions.infuse_stellar_2?.stacks > 0) total += 2;
		if (state.infusions.infuse_stellar_3?.stacks > 0) total += 3;
		if (state.infusions.infuse_stellar_4?.stacks > 0) total += 5;

		return total;
	}

	/**
	 * Check if Radiance tab is unlocked (Stellar III completed)
	 */
	get isRadianceUnlocked(): boolean {
		return this.stellarTier >= 3;
	}

	/**
	 * Get all infusion states
	 */
	getInfusions(): InfusionStateRecord {
		return this.getCurrentState().infusions;
	}

	/**
	 * Get specific infusion state
	 */
	getInfusion(id: string): InfusionState | undefined {
		return this.getCurrentState().infusions[id];
	}

	/**
	 * Check if an infusion has any stacks
	 */
	hasInfusion(id: string): boolean {
		const infusion = this.getInfusion(id);
		return infusion ? infusion.stacks > 0 : false;
	}

	/**
	 * Check if an infusion can be performed (not at max stacks and unlocked)
	 */
	canPerformInfusion(id: string): boolean {
		const state = this.getCurrentState();
		const infusion = state.infusions[id];

		if (!infusion || !infusion.unlocked) return false;

		return configCanPerformInfusion(id, infusion.stacks);
	}

	/**
	 * Get available colors in a category for selection UI
	 */
	getColorCategoryColors(category: string): Array<{ id: string; count: number; name: string }> {
		return getColorCategoryColors(category);
	}

	/**
	 * Check if player has enough colors to perform an infusion
	 */
	canAffordInfusion(id: string): boolean {
		const config = INFUSION_CONFIG[id];
		if (!config) return false;

		const { category, cost } = config;

		// For stellar infusions with specific color requirements
		if (cost.specificColor) {
			const advancedColorsState = get(advancedColors);
			const stellarColor = advancedColorsState[cost.specificColor];
			return stellarColor ? stellarColor.count >= cost.count : false;
		}

		// For category-based infusions (any color in category)
		const totalAvailable = getTotalColorsInCategory(category);
		return totalAvailable >= cost.count;
	}

	/**
	 * Perform an infusion by consuming colors and adding a stack
	 */
	performInfusion(id: string, selectedColorIds: string[]): boolean {
		const config = INFUSION_CONFIG[id];
		if (!config) {
			console.warn(`Invalid infusion ID: ${id}`);
			return false;
		}

		const state = this.getCurrentState();
		const infusion = state.infusions[id];

		// Check if infusion is unlocked and not at max stacks
		if (!infusion || !infusion.unlocked) {
			console.warn(`Infusion ${id} not unlocked`);
			return false;
		}

		if (!configCanPerformInfusion(id, infusion.stacks)) {
			console.warn(`Infusion ${id} already at max stacks`);
			return false;
		}

		// Verify we have enough colors
		const advancedColorsState = get(advancedColors);
		let totalAvailable = 0;

		// For specific color requirements (stellar infusions)
		if (config.cost.specificColor) {
			const specificColor = advancedColorsState[config.cost.specificColor];
			if (!specificColor || specificColor.count < config.cost.count) {
				console.warn(`Not enough ${config.cost.specificColor} colors`);
				return false;
			}
			totalAvailable = specificColor.count;
		} else {
			// For category-based consumption, sum up selected colors
			for (const colorId of selectedColorIds) {
				const color = advancedColorsState[colorId];
				if (color && color.count > 0 && color.type === config.category) {
					totalAvailable += color.count;
				}
			}
		}

		if (totalAvailable < config.cost.count) {
			console.warn(`Not enough colors for infusion ${id}. Need ${config.cost.count}, have ${totalAvailable}`);
			return false;
		}

		// Deduct colors from advancedColors store
		advancedColors.update((colors) => {
			const updated = { ...colors };
			let remaining = config.cost.count;

			// Handle specific color requirement (stellar infusions)
			if (config.cost.specificColor) {
				const colorId = config.cost.specificColor;
				if (updated[colorId]) {
					updated[colorId] = {
						...updated[colorId],
						count: updated[colorId].count - config.cost.count
					};
				}
			} else {
				// Handle category-based consumption
				for (const colorId of selectedColorIds) {
					if (remaining <= 0) break;

					const color = updated[colorId];
					if (color && color.type === config.category) {
						const deduct = Math.min(color.count, remaining);
						updated[colorId] = {
							...color,
							count: color.count - deduct
						};
						remaining -= deduct;
					}
				}
			}

			return updated;
		});

		// Add stack and update stellar tracking
		this.update((state) => {
			const updatedInfusions = {
				...state.infusions,
				[id]: {
					...state.infusions[id],
					stacks: state.infusions[id].stacks + 1
				}
			};

			// Update stellar tier and total spent
			let newStellarTier = state.stellarTier;
			let newTotalStellarSpent = state.totalStellarSpent;

			if (id.startsWith('infuse_stellar_')) {
				// Recalculate stellar tier
				if (updatedInfusions.infuse_stellar_4?.stacks > 0) {
					newStellarTier = 4;
				} else if (updatedInfusions.infuse_stellar_3?.stacks > 0) {
					newStellarTier = 3;
				} else if (updatedInfusions.infuse_stellar_2?.stacks > 0) {
					newStellarTier = 2;
				} else if (updatedInfusions.infuse_stellar_1?.stacks > 0) {
					newStellarTier = 1;
				}

				// Add to total stellar spent
				newTotalStellarSpent += config.cost.count;

				// Check if next stellar infusion should be unlocked
				this.updateStellarUnlocks(updatedInfusions);
			}

			return {
				infusions: updatedInfusions,
				stellarTier: newStellarTier,
				totalStellarSpent: newTotalStellarSpent
			};
		});

		return true;
	}

	/**
	 * Update stellar infusion unlock states based on current progress
	 */
	private updateStellarUnlocks(infusions: InfusionStateRecord): void {
		// Check each stellar infusion's unlock conditions
		const stellarInfusions = ['infuse_stellar_2', 'infuse_stellar_3', 'infuse_stellar_4'];

		for (const infusionId of stellarInfusions) {
			if (!infusions[infusionId].unlocked) {
				if (canUnlockInfusion(infusionId, infusions)) {
					infusions[infusionId] = {
						...infusions[infusionId],
						unlocked: true
					};
				}
			}
		}
	}

	/**
	 * Calculate total bonus from all infusions of a specific effect type
	 * Applies Stellar II boost if unlocked (25% increase to all bonuses)
	 */
	getInfusionBonus(type: InfusionEffectType): number {
		const state = this.getCurrentState();
		let baseBonus = 0;

		// Sum up all bonuses of the requested type
		for (const [id, infusionState] of Object.entries(state.infusions)) {
			const config = INFUSION_CONFIG[id];
			if (config && config.effect.type === type) {
				baseBonus += config.effect.value * infusionState.stacks;
			}
		}

		// Apply Stellar II boost if unlocked (25% increase)
		if (state.infusions.infuse_stellar_2?.stacks > 0) {
			baseBonus *= 1.25;
		}

		return baseBonus;
	}

	/**
	 * Get all bonuses grouped by effect type
	 */
	getAllBonuses(): Record<InfusionEffectType, number> {
		const bonuses: Record<string, number> = {};

		for (const effectType of Object.values(INFUSION_EFFECT_TYPES)) {
			bonuses[effectType] = this.getInfusionBonus(effectType);
		}

		return bonuses as Record<InfusionEffectType, number>;
	}

	/**
	 * Reset to default state
	 * IMPORTANT: Infusions should persist through resets, but this is here for manual reset functionality
	 */
	reset(): void {
		console.warn("Infusion reset called - infusions are meant to be permanent!");
		this.set({ ...DEFAULT_INFUSION_STORE_STATE });
	}
}

// ============================================================================
// Infusion Currency Factory
// ============================================================================

/**
 * Create infusion currency store
 */
function createInfusionCurrency() {
	const config: CurrencyConfig<InfusionStoreState> = {
		id: "infusion",
		type: "prestige",
		displayName: "Infusion",
		storageKey: "infusion_permanent", // Separate key to persist through resets
		defaultState: DEFAULT_INFUSION_STORE_STATE,
		persistence: true,
		resetOnGameReset: false, // CRITICAL: Infusions persist through resets
	};

	const currency = new InfusionCurrencyImpl(config);

	// Return store interface with infusion-specific methods
	return {
		// Standard Svelte store interface
		subscribe: currency.subscribe,
		update: currency.update,

		// Currency methods
		reset: () => currency.reset(),
		save: () => currency.save(),
		load: () => currency.load(),

		// Core infusion methods
		getInfusions: () => currency.getInfusions(),
		getInfusion: (id: string) => currency.getInfusion(id),
		hasInfusion: (id: string) => currency.hasInfusion(id),
		canPerformInfusion: (id: string) => currency.canPerformInfusion(id),
		canAffordInfusion: (id: string) => currency.canAffordInfusion(id),
		performInfusion: (id: string, selectedColorIds: string[]) => currency.performInfusion(id, selectedColorIds),
		getColorCategoryColors: (category: string) => currency.getColorCategoryColors(category),

		// Bonus calculation
		getInfusionBonus: (type: InfusionEffectType) => currency.getInfusionBonus(type),
		getAllBonuses: () => currency.getAllBonuses(),

		// Stellar progression
		getStellarTier: () => currency.stellarTier,
		getTotalStellarSpent: () => currency.totalStellarSpent,
		isRadianceUnlocked: () => currency.isRadianceUnlocked,
	};
}

// ============================================================================
// Exports
// ============================================================================

/**
 * Infusion store - permanent color sacrifice progression system
 */
export const infusion = createInfusionCurrency();

/**
 * Derived store for stellar tier
 */
export const stellarTier = derived(infusion, () => infusion.getStellarTier());

/**
 * Derived store for Radiance unlock status
 */
export const isRadianceUnlocked = derived(infusion, () => infusion.isRadianceUnlocked());

/**
 * Helper function to get infusion bonus by effect type
 */
export function getInfusionBonusByType(type: InfusionEffectType): number {
	return infusion.getInfusionBonus(type);
}

// Export factory for compatibility
export { createInfusionCurrency };
