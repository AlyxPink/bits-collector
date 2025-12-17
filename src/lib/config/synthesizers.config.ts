/**
 * Synthesizers Configuration
 *
 * Defines auto-synthesis systems for advanced colors, parallel to the Auto Converters system.
 * Synthesizers automatically mix advanced colors at regular intervals using Lumen.
 */

// Synthesizer Configuration Interfaces

export interface SynthesizerUnlockCondition {
	type: "ownColors" | "upgradeLevel";
	category?: "monochrome" | "gem" | "metallic" | "translucent";
	count?: number;
	upgradeId?: string;
	level?: number;
}

export interface SynthesizerConfig {
	id: string;
	name: string;
	description: string;
	targetCategory: "monochrome" | "gem" | "metallic" | "translucent";
	targetColorId: string; // Default color to synthesize
	maxLevel: number;
	baseCost: number; // White pixel cost
	costMultiplier: number;
	baseInterval: number; // ms between syntheses at level 1
	intervalReduction: number; // multiplier per level
	baseLumenCost: number; // Lumen consumed per synthesis
	unlockCondition?: SynthesizerUnlockCondition;
}

export interface SynthesizerUpgradeConfig {
	id: string;
	name: string;
	description: string;
	maxLevel: number;
	baseCost: number;
	costMultiplier: number;
	effect: {
		type: "lumenCostReduction" | "parallelProcessing";
		value: number; // percentage for reduction, slot count for parallel
	};
	unlockCondition?: SynthesizerUnlockCondition;
}

export interface SynthesizerState {
	level: number;
	lastSynthesis: number; // timestamp
}

export interface SynthesizerUpgradeState {
	level: number;
}

// Synthesizer Definitions

export const SYNTHESIZER_CONFIG: Record<string, SynthesizerConfig> = {
	mono_synth: {
		id: "mono_synth",
		name: "Monochrome Synthesizer",
		description: "Automatically synthesize Ivory (White + Black → Ivory)",
		targetCategory: "monochrome",
		targetColorId: "ivory",
		maxLevel: 5,
		baseCost: 50,
		costMultiplier: 2,
		baseInterval: 60000, // 60s at level 1
		intervalReduction: 0.5, // halves each level: 60s → 30s → 15s → 10s → 5s
		baseLumenCost: 10,
	},
	gem_synth: {
		id: "gem_synth",
		name: "Gem Synthesizer",
		description: "Automatically synthesize Amber (Red + Yellow → Amber)",
		targetCategory: "gem",
		targetColorId: "amber",
		maxLevel: 5,
		baseCost: 100,
		costMultiplier: 2,
		baseInterval: 90000, // 90s at level 1
		intervalReduction: 0.5, // halves each level: 90s → 45s → 22.5s → 15s → 7.5s
		baseLumenCost: 25,
		unlockCondition: {
			type: "ownColors",
			category: "monochrome",
			count: 3,
		},
	},
	metal_synth: {
		id: "metal_synth",
		name: "Metallic Forge",
		description: "Automatically forge Gold (Yellow + Amber → Gold)",
		targetCategory: "metallic",
		targetColorId: "gold",
		maxLevel: 5,
		baseCost: 200,
		costMultiplier: 2,
		baseInterval: 120000, // 120s at level 1
		intervalReduction: 0.5, // halves each level: 120s → 60s → 30s → 20s → 10s
		baseLumenCost: 50,
		unlockCondition: {
			type: "ownColors",
			category: "gem",
			count: 3,
		},
	},
	trans_synth: {
		id: "trans_synth",
		name: "Translucent Refractor",
		description: "Automatically refract Prism (White + Rainbow → Prism)",
		targetCategory: "translucent",
		targetColorId: "prism",
		maxLevel: 5,
		baseCost: 400,
		costMultiplier: 2,
		baseInterval: 180000, // 180s at level 1
		intervalReduction: 0.5, // halves each level: 180s → 90s → 45s → 30s → 15s
		baseLumenCost: 100,
		unlockCondition: {
			type: "ownColors",
			category: "metallic",
			count: 3,
		},
	},
};

// Synthesizer-Related Upgrade Definitions

export const SYNTHESIZER_UPGRADE_CONFIG: Record<string, SynthesizerUpgradeConfig> = {
	synth_efficiency: {
		id: "synth_efficiency",
		name: "Synthesis Efficiency",
		description: "Reduce Lumen cost per synthesis by 5% per level (max -50%)",
		maxLevel: 10,
		baseCost: 100,
		costMultiplier: 1.5,
		effect: {
			type: "lumenCostReduction",
			value: 0.05, // 5% per level
		},
	},
	parallel_proc: {
		id: "parallel_proc",
		name: "Parallel Processing",
		description: "Unlock additional synthesis slots: Level 1: 2nd color, Level 2: 3rd color, Level 3: Any in category",
		maxLevel: 3,
		baseCost: 500,
		costMultiplier: 4,
		effect: {
			type: "parallelProcessing",
			value: 1, // adds 1 slot per level
		},
		unlockCondition: {
			type: "upgradeLevel",
			upgradeId: "mono_synth",
			level: 3,
		},
	},
};

// Interval progression arrays for reference

export const SYNTHESIZER_INTERVALS = {
	mono_synth: [60000, 30000, 15000, 10000, 5000], // Level 1-5
	gem_synth: [90000, 45000, 22500, 15000, 7500], // Level 1-5
	metal_synth: [120000, 60000, 30000, 20000, 10000], // Level 1-5
	trans_synth: [180000, 90000, 45000, 30000, 15000], // Level 1-5
};

// Interval calculation helper (not strictly needed but useful for validation)
export function calculateSynthesizerInterval(config: SynthesizerConfig, level: number): number {
	if (level === 0) return Infinity;
	if (level === 1) return config.baseInterval;

	// For level 2: baseInterval * intervalReduction
	// For level 3: baseInterval * intervalReduction^2
	// Pattern: baseInterval * (intervalReduction)^(level-1)
	return config.baseInterval * Math.pow(config.intervalReduction, level - 1);
}

// Lumen cost calculation with efficiency upgrade
export function calculateLumenCost(
	baseCost: number,
	efficiencyLevel: number
): number {
	const efficiencyConfig = SYNTHESIZER_UPGRADE_CONFIG.synth_efficiency;
	const reduction = Math.min(efficiencyLevel * efficiencyConfig.effect.value, 0.5); // max 50%
	return Math.floor(baseCost * (1 - reduction));
}

// Default synthesizer state (all at level 0)

export const DEFAULT_SYNTHESIZER_STATE: Record<string, SynthesizerState> = {
	mono_synth: {
		level: 0,
		lastSynthesis: 0,
	},
	gem_synth: {
		level: 0,
		lastSynthesis: 0,
	},
	metal_synth: {
		level: 0,
		lastSynthesis: 0,
	},
	trans_synth: {
		level: 0,
		lastSynthesis: 0,
	},
};

export const DEFAULT_SYNTHESIZER_UPGRADE_STATE: Record<string, SynthesizerUpgradeState> = {
	synth_efficiency: {
		level: 0,
	},
	parallel_proc: {
		level: 0,
	},
};

// Unlock condition checker utilities

export function checkSynthesizerUnlock(
	config: SynthesizerConfig,
	ownedColors: Record<string, number>,
	synthesizerLevels: Record<string, number>
): boolean {
	if (!config.unlockCondition) return true;

	const condition = config.unlockCondition;

	if (condition.type === "ownColors" && condition.category && condition.count) {
		// Count how many colors in the category the player owns
		const categoryColorIds = getCategoryColorIds(condition.category);
		const ownedCount = categoryColorIds.filter(colorId => (ownedColors[colorId] || 0) > 0).length;
		return ownedCount >= condition.count;
	}

	if (condition.type === "upgradeLevel" && condition.upgradeId && condition.level) {
		const currentLevel = synthesizerLevels[condition.upgradeId] || 0;
		return currentLevel >= condition.level;
	}

	return false;
}

export function checkUpgradeUnlock(
	config: SynthesizerUpgradeConfig,
	synthesizerLevels: Record<string, number>
): boolean {
	if (!config.unlockCondition) return true;

	const condition = config.unlockCondition;

	if (condition.type === "upgradeLevel" && condition.upgradeId && condition.level) {
		const currentLevel = synthesizerLevels[condition.upgradeId] || 0;
		return currentLevel >= condition.level;
	}

	return false;
}

// Helper function to get color IDs by category
function getCategoryColorIds(category: string): string[] {
	// This would ideally import from advancedColors.config.ts
	// For now, hardcoded based on the plan
	const categoryMap: Record<string, string[]> = {
		monochrome: ["ivory", "onyx", "ash"],
		gem: ["amber", "topaz", "jade"],
		metallic: ["gold", "silver", "platinum"],
		translucent: ["prism", "crystal", "opal"],
	};
	return categoryMap[category] || [];
}
