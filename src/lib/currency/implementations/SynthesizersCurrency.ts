/**
 * Synthesizers Currency Implementation
 *
 * Auto-synthesis system for advanced colors. Synthesizers automatically mix
 * advanced colors at regular intervals using Lumen.
 */

import { derived, get } from "svelte/store";
import { MultiCurrencyBase, type MultiCurrencyConfig } from "../core/MultiCurrency";
import type { ICurrency } from "../core/interfaces";
import {
	SYNTHESIZER_CONFIG,
	SYNTHESIZER_UPGRADE_CONFIG,
	DEFAULT_SYNTHESIZER_STATE,
	DEFAULT_SYNTHESIZER_UPGRADE_STATE,
	calculateSynthesizerInterval,
	calculateLumenCost,
	checkSynthesizerUnlock,
	checkUpgradeUnlock,
	type SynthesizerConfig,
	type SynthesizerUpgradeConfig,
} from "$lib/config/synthesizers.config";
import { lumen } from "./LumenCurrency";
import { advancedColors } from "./AdvancedColorsCurrency";
import { pixels } from "./PixelsCurrency";

// ============================================================================
// Type Definitions
// ============================================================================

export interface Synthesizer {
	id: string;
	level: number;
	lastSynthesis: number; // timestamp
	enabled: boolean;
	targetColorId: string; // Current target color for synthesis
}

export interface SynthesizerUpgrade {
	id: string;
	level: number;
}

export interface SynthesizersState {
	synthesizers: Record<string, Synthesizer>;
	upgrades: Record<string, SynthesizerUpgrade>;
}

// ============================================================================
// Default State
// ============================================================================

function createDefaultState(): SynthesizersState {
	const synthesizers: Record<string, Synthesizer> = {};
	const upgrades: Record<string, SynthesizerUpgrade> = {};

	// Initialize synthesizers from config
	Object.entries(SYNTHESIZER_CONFIG).forEach(([id, config]) => {
		synthesizers[id] = {
			id,
			level: DEFAULT_SYNTHESIZER_STATE[id]?.level || 0,
			lastSynthesis: DEFAULT_SYNTHESIZER_STATE[id]?.lastSynthesis || 0,
			enabled: false,
			targetColorId: config.targetColorId,
		};
	});

	// Initialize upgrades from config
	Object.entries(SYNTHESIZER_UPGRADE_CONFIG).forEach(([id]) => {
		upgrades[id] = {
			id,
			level: DEFAULT_SYNTHESIZER_UPGRADE_STATE[id]?.level || 0,
		};
	});

	return { synthesizers, upgrades };
}

// ============================================================================
// Load from localStorage
// ============================================================================

function loadSynthesizersState(): SynthesizersState {
	if (typeof window === "undefined") {
		return createDefaultState();
	}

	const saved = localStorage.getItem("synthesizers");
	if (saved) {
		try {
			const parsed = JSON.parse(saved);
			const defaults = createDefaultState();

			// Merge with defaults to handle new synthesizers/upgrades
			return {
				synthesizers: { ...defaults.synthesizers, ...parsed.synthesizers },
				upgrades: { ...defaults.upgrades, ...parsed.upgrades },
			};
		} catch {
			return createDefaultState();
		}
	}
	return createDefaultState();
}

// ============================================================================
// Synthesizers Currency Implementation
// ============================================================================

class SynthesizersCurrencyImpl extends MultiCurrencyBase<SynthesizersState> {
	constructor() {
		const config: MultiCurrencyConfig<SynthesizersState> = {
			id: "synthesizers",
			type: "multi-currency",
			displayName: "Synthesizers",
			storageKey: "synthesizers",
			defaultState: loadSynthesizersState(),
			persistence: true,
			resetOnGameReset: true,
		};

		super(config);

		// Auto-save on changes
		this.subscribe((value) => {
			if (typeof window !== "undefined") {
				localStorage.setItem("synthesizers", JSON.stringify(value));
			}
		});
	}

	// ========================================================================
	// ICurrency Interface Implementation
	// ========================================================================

	getAmount(): number {
		const state = this.getState();
		return Object.values(state.synthesizers).reduce((total, synth) => total + synth.level, 0);
	}

	addAmount(): void {
		throw new Error("addAmount not applicable for synthesizers currency");
	}

	spendAmount(): boolean {
		throw new Error("spendAmount not applicable for synthesizers currency");
	}

	canAfford(): boolean {
		throw new Error("canAfford not applicable for synthesizers currency");
	}

	// ========================================================================
	// Synthesizer-Specific Methods
	// ========================================================================

	/**
	 * Get cost to purchase/upgrade a synthesizer
	 */
	getSynthesizerCost(id: string): number {
		const state = this.getState();
		const synth = state.synthesizers[id];
		const config = SYNTHESIZER_CONFIG[id];

		if (!synth || !config) return 0;
		if (synth.level >= config.maxLevel) return Infinity;

		return Math.floor(config.baseCost * Math.pow(config.costMultiplier, synth.level));
	}

	/**
	 * Get cost to purchase/upgrade an upgrade
	 */
	getUpgradeCost(id: string): number {
		const state = this.getState();
		const upgrade = state.upgrades[id];
		const config = SYNTHESIZER_UPGRADE_CONFIG[id];

		if (!upgrade || !config) return 0;
		if (upgrade.level >= config.maxLevel) return Infinity;

		return Math.floor(config.baseCost * Math.pow(config.costMultiplier, upgrade.level));
	}

	/**
	 * Check if player can afford a synthesizer upgrade
	 */
	canAffordSynthesizer(id: string): boolean {
		const cost = this.getSynthesizerCost(id);
		if (cost === Infinity) return false;

		const currentWhite = get(pixels).white;
		return currentWhite >= cost;
	}

	/**
	 * Check if player can afford an upgrade
	 */
	canAffordUpgrade(id: string): boolean {
		const cost = this.getUpgradeCost(id);
		if (cost === Infinity) return false;

		const currentWhite = get(pixels).white;
		return currentWhite >= cost;
	}

	/**
	 * Check if synthesizer is unlocked based on conditions
	 */
	isSynthesizerUnlocked(id: string): boolean {
		const config = SYNTHESIZER_CONFIG[id];
		if (!config) return false;

		const state = this.getState();
		const advancedColorsState = get(advancedColors);

		// Extract owned colors count by category
		const ownedColors: Record<string, number> = {};
		Object.entries(advancedColorsState).forEach(([colorId, color]) => {
			if (color.unlocked) {
				ownedColors[colorId] = color.count;
			}
		});

		// Extract synthesizer levels for upgrade-based unlocks
		const synthesizerLevels: Record<string, number> = {};
		Object.entries(state.synthesizers).forEach(([synthId, synth]) => {
			synthesizerLevels[synthId] = synth.level;
		});

		return checkSynthesizerUnlock(config, ownedColors, synthesizerLevels);
	}

	/**
	 * Check if upgrade is unlocked based on conditions
	 */
	isUpgradeUnlocked(id: string): boolean {
		const config = SYNTHESIZER_UPGRADE_CONFIG[id];
		if (!config) return false;

		const state = this.getState();
		const synthesizerLevels: Record<string, number> = {};
		Object.entries(state.synthesizers).forEach(([synthId, synth]) => {
			synthesizerLevels[synthId] = synth.level;
		});

		return checkUpgradeUnlock(config, synthesizerLevels);
	}

	/**
	 * Purchase or upgrade a synthesizer
	 */
	purchaseSynthesizer(id: string): boolean {
		if (!this.isSynthesizerUnlocked(id)) return false;
		if (!this.canAffordSynthesizer(id)) return false;

		const cost = this.getSynthesizerCost(id);
		const state = this.getState();
		const synth = state.synthesizers[id];
		const config = SYNTHESIZER_CONFIG[id];

		if (!synth || !config) return false;
		if (synth.level >= config.maxLevel) return false;

		// Deduct white pixels
		pixels.update((p) => ({
			...p,
			white: p.white - cost,
		}));

		// Upgrade synthesizer
		this.updateState((current) => ({
			...current,
			synthesizers: {
				...current.synthesizers,
				[id]: {
					...current.synthesizers[id],
					level: current.synthesizers[id].level + 1,
					enabled: true, // Auto-enable when first purchased
				},
			},
		}));

		return true;
	}

	/**
	 * Purchase or upgrade an upgrade
	 */
	purchaseUpgrade(id: string): boolean {
		if (!this.isUpgradeUnlocked(id)) return false;
		if (!this.canAffordUpgrade(id)) return false;

		const cost = this.getUpgradeCost(id);
		const state = this.getState();
		const upgrade = state.upgrades[id];
		const config = SYNTHESIZER_UPGRADE_CONFIG[id];

		if (!upgrade || !config) return false;
		if (upgrade.level >= config.maxLevel) return false;

		// Deduct white pixels
		pixels.update((p) => ({
			...p,
			white: p.white - cost,
		}));

		// Upgrade
		this.updateState((current) => ({
			...current,
			upgrades: {
				...current.upgrades,
				[id]: {
					...current.upgrades[id],
					level: current.upgrades[id].level + 1,
				},
			},
		}));

		return true;
	}

	/**
	 * Toggle synthesizer on/off
	 */
	toggleSynthesizer(id: string): void {
		this.updateState((current) => ({
			...current,
			synthesizers: {
				...current.synthesizers,
				[id]: {
					...current.synthesizers[id],
					enabled: !current.synthesizers[id].enabled,
				},
			},
		}));
	}

	/**
	 * Set target color for a synthesizer (for parallel processing)
	 */
	setTargetColor(synthId: string, colorId: string): void {
		const state = this.getState();
		const synth = state.synthesizers[synthId];
		const config = SYNTHESIZER_CONFIG[synthId];

		if (!synth || !config) return;

		// Verify the color is in the correct category
		const advancedColorsState = get(advancedColors);
		const color = advancedColorsState[colorId];

		if (!color || color.type !== config.targetCategory) return;

		this.updateState((current) => ({
			...current,
			synthesizers: {
				...current.synthesizers,
				[synthId]: {
					...current.synthesizers[synthId],
					targetColorId: colorId,
				},
			},
		}));
	}

	/**
	 * Get current synthesis interval for a synthesizer
	 */
	getSynthesisInterval(id: string): number {
		const state = this.getState();
		const synth = state.synthesizers[id];
		const config = SYNTHESIZER_CONFIG[id];

		if (!synth || !config) return Infinity;
		if (synth.level === 0) return Infinity;

		return calculateSynthesizerInterval(config, synth.level);
	}

	/**
	 * Get lumen cost for a synthesis
	 */
	getLumenCost(id: string): number {
		const state = this.getState();
		const config = SYNTHESIZER_CONFIG[id];

		if (!config) return 0;

		const efficiencyLevel = state.upgrades.synth_efficiency?.level || 0;
		return calculateLumenCost(config.baseLumenCost, efficiencyLevel);
	}

	/**
	 * Get parallel processing level
	 */
	getParallelProcessingLevel(): number {
		const state = this.getState();
		return state.upgrades.parallel_proc?.level || 0;
	}

	/**
	 * Get unlocked synthesizers
	 */
	getUnlockedSynthesizers(): Synthesizer[] {
		const state = this.getState();
		return Object.values(state.synthesizers).filter((synth) =>
			this.isSynthesizerUnlocked(synth.id)
		);
	}

	/**
	 * Get active synthesizers (enabled and level > 0)
	 */
	getActiveSynthesizers(): Synthesizer[] {
		const state = this.getState();
		return Object.values(state.synthesizers).filter(
			(synth) => synth.enabled && synth.level > 0
		);
	}

	/**
	 * Helper method to get store state
	 */
	getState(): SynthesizersState {
		return get(this.store);
	}

	// ========================================================================
	// Game Loop Integration
	// ========================================================================

	/**
	 * Process synthesis tick (called from game loop)
	 */
	tick(deltaTime: number): void {
		const now = Date.now();
		const state = this.getState();

		Object.entries(state.synthesizers).forEach(([id, synth]) => {
			// Skip if not enabled or not owned
			if (!synth.enabled || synth.level === 0) return;

			const config = SYNTHESIZER_CONFIG[id];
			if (!config) return;

			// Calculate interval and lumen cost
			const interval = calculateSynthesizerInterval(config, synth.level);
			const lumenCost = this.getLumenCost(id);

			// Check if enough time has passed
			if (now - synth.lastSynthesis < interval) return;

			// Check if player can afford lumen cost
			if (!lumen.canAfford(lumenCost)) return;

			// Check if target color is unlocked and can be mixed
			if (!advancedColors.canAfford(synth.targetColorId)) return;

			// Deduct lumen
			if (!lumen.spendAmount(lumenCost)) return;

			// Mix the color
			if (advancedColors.mixColor(synth.targetColorId)) {
				// Update last synthesis time
				this.updateState((current) => ({
					...current,
					synthesizers: {
						...current.synthesizers,
						[id]: {
							...current.synthesizers[id],
							lastSynthesis: now,
						},
					},
				}));
			}
		});
	}

	// ========================================================================
	// Reset
	// ========================================================================

	reset(): void {
		this.set(createDefaultState());
	}

	// Expose update and set methods
	update = this.store.update;
	set = this.store.set;
}

// ============================================================================
// Export
// ============================================================================

export const synthesizers = new SynthesizersCurrencyImpl();

// Derived stores for UI convenience
export const unlockedSynthesizers = derived(
	synthesizers,
	() => synthesizers.getUnlockedSynthesizers()
);

export const activeSynthesizers = derived(
	synthesizers,
	() => synthesizers.getActiveSynthesizers()
);

// Check if synthesizers system should be unlocked
export const synthesizersUnlocked = derived(
	[advancedColors],
	([$advancedColors]) => {
		// Unlock when player owns at least 1 advanced color
		return Object.values($advancedColors).some(color => color.unlocked);
	}
);

// Register with the unified game loop
if (typeof window !== "undefined") {
	setTimeout(async () => {
		const { gameLoop } = await import("../../stores/gameLoop");
		gameLoop.register({
			tick: (deltaTime: number) => synthesizers.tick(deltaTime)
		});
	}, 0);
}
