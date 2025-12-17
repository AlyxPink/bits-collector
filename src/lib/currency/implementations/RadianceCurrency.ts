/**
 * Radiance Currency Implementation
 *
 * End-game prestige system managing Radiance Points (RP) earned through
 * sacrificing Celestial colors. Provides permanent progression through Light Levels
 * that grant powerful global bonuses. Radiance persists through game resets.
 *
 * Unlock Requirement: Stellar Infusion III completed (6 Stellar total spent)
 */

import { writable, derived, get } from "svelte/store";
import { CurrencyBase } from "../core/CurrencyBase";
import type { ICurrency, CurrencyConfig } from "../core/interfaces";
import { advancedColors } from "./AdvancedColorsCurrency";
import {
	DEFAULT_RADIANCE_STATE,
	RADIANCE_POINT_VALUES,
	CELESTIAL_COLOR_IDS,
	RADIANCE_LEVELS,
	MAX_RADIANCE_LEVEL,
	RADIANCE_TITLES,
	type RadianceState,
	type RadianceBonusType,
	isCelestialColor,
	getRPValue,
	calculateCurrentLevel,
	getRPForNextLevel,
	getLevelTitle,
	getUnlockedBonuses,
	calculateGlobalProductionMultiplier,
} from "$lib/config/radiance.config";
import type { GameSystem } from "$lib/stores/gameLoop";

// ============================================================================
// Type Definitions
// ============================================================================

export type { RadianceState, RadianceBonusType };

/**
 * Extended Radiance state with timing information for auto-synth
 */
interface RadianceStoreState extends RadianceState {
	lastStellarAutoSynth: number; // Timestamp for Level 8 auto-synth timing
}

/**
 * Result of a sacrifice operation
 */
export interface SacrificeResult {
	success: boolean;
	rpGained: number;
	newLevel?: number;
	levelUp?: boolean;
}

/**
 * Level progress information
 */
export interface LevelProgress {
	currentRP: number;
	nextLevelRP: number;
	percentComplete: number;
	isMaxLevel: boolean;
}

// ============================================================================
// Default State
// ============================================================================

const DEFAULT_RADIANCE_STORE_STATE: RadianceStoreState = {
	...DEFAULT_RADIANCE_STATE,
	lastStellarAutoSynth: Date.now(),
};

// ============================================================================
// Radiance Currency Implementation
// ============================================================================

/**
 * Radiance Currency class extending CurrencyBase
 */
class RadianceCurrencyImpl extends CurrencyBase<RadianceStoreState> implements ICurrency, GameSystem {
	/**
	 * Expose update method for external modifications
	 */
	update = this.store.update;

	/**
	 * Get count of a specific celestial color from advancedColors store
	 */
	getColorCount(colorId: string): number {
		if (!isCelestialColor(colorId)) return 0;

		const currentColors = get(advancedColors);
		const color = currentColors[colorId];
		return color?.count ?? 0;
	}

	/**
	 * Get RP value for a celestial color
	 */
	getRPValue(colorId: string): number {
		return getRPValue(colorId);
	}

	/**
	 * Get current level progress
	 */
	getLevelProgress(): LevelProgress {
		const state = this.getCurrentState();
		const currentRP = state.totalRP;
		const currentLevel = state.currentLevel;

		if (currentLevel >= MAX_RADIANCE_LEVEL) {
			return {
				currentRP,
				nextLevelRP: currentRP,
				percentComplete: 100,
				isMaxLevel: true,
			};
		}

		const nextLevelRP = getRPForNextLevel(currentLevel);
		const prevLevelRP = currentLevel === 0 ? 0 : RADIANCE_LEVELS[currentLevel - 1].cumulativeRP;
		const rpIntoLevel = currentRP - prevLevelRP;
		const rpNeededForLevel = nextLevelRP - prevLevelRP;
		const percentComplete = (rpIntoLevel / rpNeededForLevel) * 100;

		return {
			currentRP,
			nextLevelRP,
			percentComplete: Math.min(100, Math.max(0, percentComplete)),
			isMaxLevel: false,
		};
	}

	/**
	 * Check if a specific bonus is unlocked
	 */
	hasBonus(type: RadianceBonusType): boolean {
		const state = this.getCurrentState();
		return state.unlockedBonuses.includes(type);
	}

	/**
	 * Get the value of a specific bonus
	 */
	getBonusValue(type: RadianceBonusType): number {
		const state = this.getCurrentState();
		if (!this.hasBonus(type)) return 0;

		// Find the level config that grants this bonus
		const levelConfig = RADIANCE_LEVELS.find((config) => config.bonus.type === type);
		return levelConfig?.bonus.value ?? 0;
	}

	/**
	 * Get current title based on level
	 */
	getTitle(): string | undefined {
		const state = this.getCurrentState();
		return getLevelTitle(state.currentLevel);
	}

	/**
	 * Sacrifice celestial colors for Radiance Points
	 */
	sacrificeColor(colorId: string, count: number): SacrificeResult {
		// Validate celestial color
		if (!isCelestialColor(colorId)) {
			return { success: false, rpGained: 0 };
		}

		// Check if player has enough colors
		const availableCount = this.getColorCount(colorId);
		if (availableCount < count) {
			return { success: false, rpGained: 0 };
		}

		// Calculate RP gained
		const rpPerColor = RADIANCE_POINT_VALUES[colorId] ?? 0;
		const rpGained = rpPerColor * count;

		// Deduct colors from advancedColors store
		advancedColors.update((state) => {
			const color = state[colorId];
			if (!color) return state;

			return {
				...state,
				[colorId]: {
					...color,
					count: color.count - count,
				},
			};
		});

		// Add RP and check for level up
		let levelUp = false;
		let newLevel = 0;

		this.update((state) => {
			const newRP = state.totalRP + rpGained;
			newLevel = calculateCurrentLevel(newRP);
			levelUp = newLevel > state.currentLevel;
			const newBonuses = getUnlockedBonuses(newLevel);

			return {
				...state,
				totalRP: newRP,
				currentLevel: newLevel,
				unlockedBonuses: newBonuses,
				sacrificeHistory: {
					...state.sacrificeHistory,
					[colorId]: (state.sacrificeHistory[colorId] || 0) + count,
				},
			};
		});

		return {
			success: true,
			rpGained,
			newLevel,
			levelUp,
		};
	}

	/**
	 * Get global production multiplier from Radiance levels
	 */
	getGlobalProductionMultiplier(): number {
		if (!this.hasBonus("globalProductionPerLevel")) return 1;

		const state = this.getCurrentState();
		return calculateGlobalProductionMultiplier(state.currentLevel);
	}

	/**
	 * Get cost reduction percentage
	 */
	getCostReduction(): number {
		if (!this.hasBonus("costReduction")) return 0;
		return 25; // -25% all costs
	}

	/**
	 * Get resonance boost percentage
	 */
	getResonanceBoost(): number {
		if (!this.hasBonus("resonanceBoost")) return 0;
		return 100; // +100% resonance bonuses
	}

	/**
	 * Get infusion stack multiplier
	 */
	getInfusionStackMultiplier(): number {
		if (!this.hasBonus("infusionStackBoost")) return 1;
		return 2; // Double max stacks
	}

	/**
	 * Get starting RGB pixel bonus
	 */
	getStartingRGBBonus(): number {
		if (!this.hasBonus("startingRGB")) return 0;
		return 10; // 10 of each RGB pixel
	}

	/**
	 * Get unlock requirement reduction percentage
	 */
	getUnlockReduction(): number {
		if (!this.hasBonus("unlockReduction")) return 0;
		return 10; // -10% unlock requirements
	}

	/**
	 * Check if Celestial Synthesizer is unlocked
	 */
	hasCelestialSynth(): boolean {
		return this.hasBonus("unlockCelestialSynth");
	}

	/**
	 * Check if Stellar auto-synth is unlocked
	 */
	hasStellarAutoSynth(): boolean {
		return this.hasBonus("stellarAutoSynth");
	}

	/**
	 * Game loop tick for Level 8 auto-synth (1 Stellar per hour)
	 */
	tick(deltaTime: number): void {
		const state = this.getCurrentState();

		// Only process if Level 8 is unlocked
		if (state.currentLevel < 8) return;

		const now = Date.now();
		const hourMs = 60 * 60 * 1000;

		// Check if an hour has passed since last auto-synth
		if (now - state.lastStellarAutoSynth >= hourMs) {
			// Calculate how many hours have passed (for offline progress)
			const hoursPassed = Math.floor((now - state.lastStellarAutoSynth) / hourMs);

			if (hoursPassed > 0) {
				// Add Stellar to advancedColors
				advancedColors.update((colors) => {
					const stellar = colors.stellar;
					if (!stellar) return colors;

					return {
						...colors,
						stellar: {
							...stellar,
							count: stellar.count + hoursPassed,
						},
					};
				});

				// Update last auto-synth timestamp
				this.update((s) => ({
					...s,
					lastStellarAutoSynth: now,
				}));

				console.log(`Stellar Auto-Synth: Generated ${hoursPassed} Stellar (Level 8 bonus)`);
			}
		}
	}

	/**
	 * Reset to default state (Radiance persists through resets)
	 * Only resets lastStellarAutoSynth timestamp
	 */
	reset(): void {
		this.update((state) => ({
			...state,
			lastStellarAutoSynth: Date.now(),
		}));
	}

	/**
	 * Get total Radiance Points
	 */
	getTotalRP(): number {
		return this.getCurrentState().totalRP;
	}

	/**
	 * Get current level
	 */
	getCurrentLevel(): number {
		return this.getCurrentState().currentLevel;
	}

	/**
	 * Get sacrifice history
	 */
	getSacrificeHistory(): Record<string, number> {
		return this.getCurrentState().sacrificeHistory;
	}
}

// ============================================================================
// Radiance Currency Factory
// ============================================================================

/**
 * Create Radiance currency store
 */
function createRadianceCurrency() {
	const config: CurrencyConfig<RadianceStoreState> = {
		id: "radiance",
		type: "prestige",
		displayName: "Radiance",
		storageKey: "radiance_permanent", // Separate key that persists through resets
		defaultState: DEFAULT_RADIANCE_STORE_STATE,
		persistence: true,
		resetOnGameReset: false, // CRITICAL: Radiance is permanent
	};

	const currency = new RadianceCurrencyImpl(config);

	// Return store interface with radiance-specific methods
	return {
		// Standard Svelte store interface
		subscribe: currency.subscribe,
		update: currency.update,

		// Currency methods
		reset: () => currency.reset(),
		save: () => currency.save(),
		load: () => currency.load(),

		// Radiance-specific methods
		sacrificeColor: (colorId: string, count: number) => currency.sacrificeColor(colorId, count),
		getColorCount: (colorId: string) => currency.getColorCount(colorId),
		getRPValue: (colorId: string) => currency.getRPValue(colorId),
		getLevelProgress: () => currency.getLevelProgress(),
		hasBonus: (type: RadianceBonusType) => currency.hasBonus(type),
		getBonusValue: (type: RadianceBonusType) => currency.getBonusValue(type),
		getTitle: () => currency.getTitle(),

		// Bonus query methods for other systems
		getGlobalProductionMultiplier: () => currency.getGlobalProductionMultiplier(),
		getCostReduction: () => currency.getCostReduction(),
		getResonanceBoost: () => currency.getResonanceBoost(),
		getInfusionStackMultiplier: () => currency.getInfusionStackMultiplier(),
		getStartingRGBBonus: () => currency.getStartingRGBBonus(),
		getUnlockReduction: () => currency.getUnlockReduction(),
		hasCelestialSynth: () => currency.hasCelestialSynth(),
		hasStellarAutoSynth: () => currency.hasStellarAutoSynth(),

		// Game loop integration
		tick: (deltaTime: number) => currency.tick(deltaTime),

		// Utility methods
		getTotalRP: () => currency.getTotalRP(),
		getCurrentLevel: () => currency.getCurrentLevel(),
		getSacrificeHistory: () => currency.getSacrificeHistory(),
	};
}

// ============================================================================
// Export - Radiance Store and Derived Stores
// ============================================================================

/**
 * Radiance store - permanent prestige progression system
 */
export const radiance = createRadianceCurrency();

/**
 * Derived store for current radiance level
 */
export const currentRadianceLevel = derived(radiance, ($radiance) => $radiance.currentLevel);

/**
 * Derived store for radiance title
 */
export const radianceTitle = derived(radiance, ($radiance) => {
	const title = getLevelTitle($radiance.currentLevel);
	return title ?? "";
});

/**
 * Derived store for max level status
 */
export const isMaxLevel = derived(radiance, ($radiance) => $radiance.currentLevel >= MAX_RADIANCE_LEVEL);

/**
 * Derived store for level progress
 */
export const radianceLevelProgress = derived(radiance, () => radiance.getLevelProgress());

/**
 * Derived store for all unlocked bonuses
 */
export const unlockedRadianceBonuses = derived(radiance, ($radiance) => $radiance.unlockedBonuses);

// Export factory for compatibility
export { createRadianceCurrency };
