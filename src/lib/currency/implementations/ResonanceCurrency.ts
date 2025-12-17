/**
 * Resonance Currency Implementation
 *
 * Strategic color retention reward system that creates tension between
 * consuming colors (Infusion) and keeping them (Resonance). Multiple
 * resonances can be active simultaneously, providing stackable bonuses.
 *
 * Mechanics:
 * 1. Unlock: Pay white pixels + colors to unlock the resonance slot
 * 2. Activation: Automatically active when color requirements are met
 * 3. Deactivation: If color count drops below requirement, bonus is lost
 * 4. Stacking: Multiple resonances can be active simultaneously
 */

import { derived, get } from "svelte/store";
import { CurrencyBase } from "../core/CurrencyBase";
import type { ICurrency, CurrencyConfig } from "../core/interfaces";
import { pixels } from "./PixelsCurrency";
import { advancedColors } from "./AdvancedColorsCurrency";
import {
	RESONANCE_CONFIG,
	RESONANCE_ORDER,
	DEFAULT_RESONANCE_STATE,
	type ResonanceGameState,
	type ResonanceState,
	type ResonanceConfig,
	type ResonanceBonusType,
	type ResonanceId
} from "$lib/config/resonance.config";

// ============================================================================
// Type Exports
// ============================================================================

export type { ResonanceGameState, ResonanceState, ResonanceConfig, ResonanceBonusType, ResonanceId };

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Check if player has enough colors to meet resonance requirements
 */
function hasRequiredColors(config: ResonanceConfig): boolean {
	const advancedColorsState = get(advancedColors);

	for (const [colorId, required] of Object.entries(config.requiredColors)) {
		const color = advancedColorsState[colorId];
		if (!color || color.count < required) {
			return false;
		}
	}

	return true;
}

/**
 * Check if player can afford the unlock cost
 */
function canAffordUnlockCost(config: ResonanceConfig): boolean {
	const currentPixels = get(pixels);

	// Check white pixel cost
	if (currentPixels.white < config.unlockCost.white) {
		return false;
	}

	// Check color costs
	if (config.unlockCost.colors) {
		const advancedColorsState = get(advancedColors);

		for (const [colorId, required] of Object.entries(config.unlockCost.colors)) {
			const color = advancedColorsState[colorId];
			if (!color || color.count < required) {
				return false;
			}
		}
	}

	return true;
}

/**
 * Deduct unlock cost from resources
 */
function deductUnlockCost(config: ResonanceConfig): void {
	// Deduct white pixels
	pixels.spendAmount(config.unlockCost.white, "white");

	// Deduct colors if required
	if (config.unlockCost.colors) {
		for (const [colorId, amount] of Object.entries(config.unlockCost.colors)) {
			advancedColors.update((state) => {
				const color = state[colorId];
				if (color) {
					return {
						...state,
						[colorId]: {
							...color,
							count: color.count - amount
						}
					};
				}
				return state;
			});
		}
	}
}

// ============================================================================
// Resonance Currency Implementation
// ============================================================================

/**
 * Resonance Currency class extending CurrencyBase
 */
class ResonanceCurrencyImpl extends CurrencyBase<ResonanceGameState> implements ICurrency {
	private unsubscribeColors: (() => void) | null = null;

	constructor(config: CurrencyConfig<ResonanceGameState>) {
		super(config);

		// Subscribe to advancedColors to automatically re-check resonances when colors change
		this.setupColorSubscription();
	}

	/**
	 * Setup subscription to advancedColors for automatic activation checks
	 */
	private setupColorSubscription(): void {
		this.unsubscribeColors = advancedColors.subscribe(() => {
			this.checkAllResonances();
		});
	}

	/**
	 * Check all unlocked resonances and update active status based on current color counts
	 */
	checkAllResonances(): void {
		this.update((resonances) => {
			const updated = { ...resonances };

			for (const [id, resonance] of Object.entries(resonances)) {
				if (!resonance.unlocked) continue;

				const config = RESONANCE_CONFIG[id];
				if (!config) continue;

				// Check if all required colors are available
				const active = hasRequiredColors(config);

				updated[id] = {
					...resonance,
					active
				};
			}

			return updated;
		});
	}

	/**
	 * Get unlock cost details for a specific resonance
	 */
	getUnlockCost(id: string): { white: number; colors?: Record<string, number> } | null {
		const config = RESONANCE_CONFIG[id];
		if (!config) return null;

		return config.unlockCost;
	}

	/**
	 * Check if player can afford to unlock a specific resonance
	 */
	canAffordUnlock(id: string): boolean {
		const config = RESONANCE_CONFIG[id];
		if (!config) return false;

		const resonance = this.getCurrentState()[id];
		if (!resonance || resonance.unlocked) return false;

		// Check unlock conditions
		if (config.unlockCondition?.resonanceId) {
			const requiredResonance = this.getCurrentState()[config.unlockCondition.resonanceId];
			if (!requiredResonance || !requiredResonance.unlocked) {
				return false;
			}
		}

		return canAffordUnlockCost(config);
	}

	/**
	 * Unlock a resonance by paying white pixels + colors
	 */
	unlockResonance(id: string): boolean {
		const config = RESONANCE_CONFIG[id];
		if (!config) return false;

		const resonance = this.getCurrentState()[id];
		if (!resonance || resonance.unlocked) return false;

		// Check unlock conditions
		if (config.unlockCondition?.resonanceId) {
			const requiredResonance = this.getCurrentState()[config.unlockCondition.resonanceId];
			if (!requiredResonance || !requiredResonance.unlocked) {
				return false;
			}
		}

		// Check if we can afford
		if (!canAffordUnlockCost(config)) return false;

		// Deduct costs
		deductUnlockCost(config);

		// Unlock the resonance
		this.update((resonances) => ({
			...resonances,
			[id]: {
				...resonances[id],
				unlocked: true,
				active: false // Will be checked in next color update
			}
		}));

		// Immediately check if it should be active
		this.checkAllResonances();

		return true;
	}

	/**
	 * Check if a specific resonance is currently active
	 */
	isResonanceActive(id: string): boolean {
		const resonance = this.getCurrentState()[id];
		return resonance ? resonance.active : false;
	}

	/**
	 * Calculate total bonus from all active resonances of a specific type
	 */
	getResonanceBonus(type: ResonanceBonusType): number {
		const resonances = this.getCurrentState();
		let totalBonus = 0;

		for (const [id, resonance] of Object.entries(resonances)) {
			if (!resonance.active) continue;

			const config = RESONANCE_CONFIG[id];
			if (!config) continue;

			if (config.bonus.type === type) {
				totalBonus += config.bonus.value;
			}
		}

		return totalBonus;
	}

	/**
	 * Get all resonance data as array
	 */
	getAllResonances(): Array<{ id: string; config: ResonanceConfig; state: ResonanceState }> {
		const state = this.getCurrentState();

		return RESONANCE_ORDER.map(id => ({
			id,
			config: RESONANCE_CONFIG[id],
			state: state[id]
		}));
	}

	/**
	 * Get count of unlocked resonances
	 */
	getUnlockedCount(): number {
		const resonances = this.getCurrentState();
		return Object.values(resonances).filter(r => r.unlocked).length;
	}

	/**
	 * Get count of active resonances
	 */
	getActiveCount(): number {
		const resonances = this.getCurrentState();
		return Object.values(resonances).filter(r => r.active).length;
	}

	/**
	 * Cleanup subscriptions
	 */
	destroy(): void {
		if (this.unsubscribeColors) {
			this.unsubscribeColors();
			this.unsubscribeColors = null;
		}
	}
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create resonance currency store
 */
function createResonanceCurrency() {
	const config: CurrencyConfig<ResonanceGameState> = {
		id: "resonance",
		type: "complex",
		displayName: "Resonance",
		storageKey: "resonance",
		defaultState: DEFAULT_RESONANCE_STATE,
		persistence: true,
		resetOnGameReset: true,
	};

	const currency = new ResonanceCurrencyImpl(config);

	return {
		// Standard Svelte store interface
		subscribe: currency.subscribe,

		// Currency methods
		reset: () => currency.reset(),
		save: () => currency.save(),
		load: () => currency.load(),

		// Resonance-specific methods
		unlockResonance: (id: string) => currency.unlockResonance(id),
		checkAllResonances: () => currency.checkAllResonances(),
		getResonanceBonus: (type: ResonanceBonusType) => currency.getResonanceBonus(type),
		isResonanceActive: (id: string) => currency.isResonanceActive(id),
		canAffordUnlock: (id: string) => currency.canAffordUnlock(id),
		getUnlockCost: (id: string) => currency.getUnlockCost(id),
		getAllResonances: () => currency.getAllResonances(),
		getUnlockedCount: () => currency.getUnlockedCount(),
		getActiveCount: () => currency.getActiveCount(),

		// Cleanup
		destroy: () => currency.destroy(),
	};
}

// ============================================================================
// Export - Create Instance
// ============================================================================

/**
 * Resonance store - manages strategic color retention rewards
 */
export const resonance = createResonanceCurrency();

/**
 * Derived store for count of active resonances
 */
export const activeResonances = derived(resonance, ($resonance) =>
	Object.values($resonance).filter(r => r.active).length
);

/**
 * Derived store for count of unlocked resonances
 */
export const unlockedResonances = derived(resonance, ($resonance) =>
	Object.values($resonance).filter(r => r.unlocked).length
);

/**
 * Helper function for other systems to query total bonus by type
 * This allows other systems to easily integrate resonance bonuses without direct store access
 */
export function getTotalBonusByType(type: ResonanceBonusType): number {
	return resonance.getResonanceBonus(type);
}

// Export factory for compatibility
export { createResonanceCurrency };
