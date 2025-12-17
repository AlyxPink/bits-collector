// ============================================================================
// Infusion System Configuration
// ============================================================================
//
// Infusions provide a permanent progression sink for accumulated advanced colors.
// Players sacrifice colors to gain stacking bonuses that persist through any reset.
//
// Key Features:
// - Repeatable infusions with max stack limits
// - One-time milestone infusions (Stellar tiers)
// - Category-based color consumption (any color in category)
// - Permanent bonuses that never reset
// - Strategic tension with Resonance system (consume vs keep colors)

// ============================================================================
// Effect Type Constants
// ============================================================================

export const INFUSION_EFFECT_TYPES = {
	GENERATOR_SPEED: "generatorSpeed",
	LUMEN_GEN: "lumenGen",
	WHITE_VALUE: "whiteValue",
	CONVERTER_SPEED: "converterSpeed",
	GLOBAL_PRODUCTION: "globalProduction",
	UNLOCK_THEME: "unlockTheme",
	INFUSION_BOOST: "infusionBoost",
	UNLOCK_RADIANCE: "unlockRadiance",
	RESONANCE_BOOST: "resonanceBoost",
} as const;

export type InfusionEffectType = typeof INFUSION_EFFECT_TYPES[keyof typeof INFUSION_EFFECT_TYPES];

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface InfusionCost {
	count: number;
	specificColor?: string; // If undefined, any color in category works
}

export interface InfusionEffect {
	type: InfusionEffectType;
	value: number; // Percentage or multiplier depending on effect type
}

export interface InfusionUnlockCondition {
	infusionId?: string; // Requires this infusion to be unlocked first
	stacks?: number; // Requires specific number of stacks on that infusion
}

export interface InfusionConfig {
	id: string;
	name: string;
	description: string;
	category: "monochrome" | "gem" | "metallic" | "translucent" | "celestial" | "stellar";
	cost: InfusionCost;
	effect: InfusionEffect;
	maxStacks: number;
	isOneTime: boolean;
	unlockCondition?: InfusionUnlockCondition;
}

// ============================================================================
// Infusion Definitions
// ============================================================================

export const INFUSION_CONFIG: Record<string, InfusionConfig> = {
	// ------------------------------------------------------------------------
	// REPEATABLE INFUSIONS
	// ------------------------------------------------------------------------

	infuse_mono: {
		id: "infuse_mono",
		name: "Monochrome Infusion",
		description: "Consume 5 Monochrome colors to permanently increase RGB generator speed by 2%",
		category: "monochrome",
		cost: {
			count: 5,
			// No specificColor - player can choose any monochrome color
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.GENERATOR_SPEED,
			value: 2, // 2% per stack
		},
		maxStacks: 25, // Total: +50% RGB generator speed
		isOneTime: false,
	},

	infuse_gem: {
		id: "infuse_gem",
		name: "Gem Infusion",
		description: "Consume 3 Gem colors to permanently increase Lumen generation by 3%",
		category: "gem",
		cost: {
			count: 3,
			// No specificColor - player can choose any gem color
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.LUMEN_GEN,
			value: 3, // 3% per stack
		},
		maxStacks: 20, // Total: +60% Lumen generation
		isOneTime: false,
	},

	infuse_metal: {
		id: "infuse_metal",
		name: "Metallic Infusion",
		description: "Consume 2 Metallic colors to permanently increase white pixel value by 4%",
		category: "metallic",
		cost: {
			count: 2,
			// No specificColor - player can choose any metallic color
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.WHITE_VALUE,
			value: 4, // 4% per stack
		},
		maxStacks: 15, // Total: +60% white pixel value
		isOneTime: false,
	},

	infuse_trans: {
		id: "infuse_trans",
		name: "Translucent Infusion",
		description: "Consume 2 Translucent colors to permanently increase auto-converter speed by 5%",
		category: "translucent",
		cost: {
			count: 2,
			// No specificColor - player can choose any translucent color
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.CONVERTER_SPEED,
			value: 5, // 5% per stack
		},
		maxStacks: 10, // Total: +50% auto-converter speed
		isOneTime: false,
	},

	infuse_celest: {
		id: "infuse_celest",
		name: "Celestial Infusion",
		description: "Consume 1 Celestial color to permanently increase global production by 10%",
		category: "celestial",
		cost: {
			count: 1,
			// No specificColor - player can choose any celestial color
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.GLOBAL_PRODUCTION,
			value: 10, // 10% per stack
		},
		maxStacks: 5, // Total: +50% global production
		isOneTime: false,
	},

	// ------------------------------------------------------------------------
	// STELLAR ONE-TIME INFUSIONS (Progression Milestones)
	// ------------------------------------------------------------------------

	infuse_stellar_1: {
		id: "infuse_stellar_1",
		name: "Stellar Infusion I",
		description: "Consume 1 Stellar to unlock the 'Radiant' visual theme",
		category: "stellar",
		cost: {
			count: 1,
			specificColor: "stellar", // Must be Stellar specifically
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.UNLOCK_THEME,
			value: 1, // Theme ID or boolean flag
		},
		maxStacks: 1,
		isOneTime: true,
	},

	infuse_stellar_2: {
		id: "infuse_stellar_2",
		name: "Stellar Infusion II",
		description: "Consume 2 Stellar to increase all infusion effects by 25%",
		category: "stellar",
		cost: {
			count: 2,
			specificColor: "stellar",
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.INFUSION_BOOST,
			value: 25, // 25% boost to all infusion bonuses
		},
		maxStacks: 1,
		isOneTime: true,
		unlockCondition: {
			infusionId: "infuse_stellar_1",
			stacks: 1,
		},
	},

	infuse_stellar_3: {
		id: "infuse_stellar_3",
		name: "Stellar Infusion III",
		description: "Consume 3 Stellar to unlock the Radiance tab",
		category: "stellar",
		cost: {
			count: 3,
			specificColor: "stellar",
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.UNLOCK_RADIANCE,
			value: 1, // Boolean unlock flag
		},
		maxStacks: 1,
		isOneTime: true,
		unlockCondition: {
			infusionId: "infuse_stellar_2",
			stacks: 1,
		},
	},

	infuse_stellar_4: {
		id: "infuse_stellar_4",
		name: "Stellar Infusion IV",
		description: "Consume 5 Stellar to double all resonance bonuses",
		category: "stellar",
		cost: {
			count: 5,
			specificColor: "stellar",
		},
		effect: {
			type: INFUSION_EFFECT_TYPES.RESONANCE_BOOST,
			value: 100, // 100% = double all resonance bonuses
		},
		maxStacks: 1,
		isOneTime: true,
		unlockCondition: {
			infusionId: "infuse_stellar_3",
			stacks: 1,
		},
	},
};

// ============================================================================
// Infusion Unlock Order
// ============================================================================

export const INFUSION_UNLOCK_ORDER = [
	"infuse_mono",
	"infuse_gem",
	"infuse_metal",
	"infuse_trans",
	"infuse_celest",
	"infuse_stellar_1",
	"infuse_stellar_2",
	"infuse_stellar_3",
	"infuse_stellar_4",
] as const;

// ============================================================================
// Default Infusion State
// ============================================================================

export interface InfusionState {
	stacks: number; // Current number of times this infusion has been performed
	unlocked: boolean; // Whether this infusion is available to perform
}

export type InfusionStateRecord = Record<string, InfusionState>;

export const DEFAULT_INFUSION_STATE: InfusionStateRecord = {
	infuse_mono: {
		stacks: 0,
		unlocked: true, // Available immediately when Infusion tab unlocks
	},
	infuse_gem: {
		stacks: 0,
		unlocked: true,
	},
	infuse_metal: {
		stacks: 0,
		unlocked: true,
	},
	infuse_trans: {
		stacks: 0,
		unlocked: true,
	},
	infuse_celest: {
		stacks: 0,
		unlocked: true,
	},
	infuse_stellar_1: {
		stacks: 0,
		unlocked: true, // First Stellar infusion available immediately
	},
	infuse_stellar_2: {
		stacks: 0,
		unlocked: false, // Requires Stellar I
	},
	infuse_stellar_3: {
		stacks: 0,
		unlocked: false, // Requires Stellar II
	},
	infuse_stellar_4: {
		stacks: 0,
		unlocked: false, // Requires Stellar III
	},
};

// ============================================================================
// Unlock Requirements
// ============================================================================

export const INFUSION_TAB_UNLOCK_REQUIREMENT = {
	lifetimeWhite: 300, // Same as Translucent tab unlock
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Calculate total bonus from infusion stacks
 * @param infusionId - The infusion ID
 * @param stacks - Number of stacks owned
 * @param infusionBoostMultiplier - Multiplier from Stellar Infusion II (1.0 = no boost, 1.25 = +25%)
 * @returns Total bonus percentage or value
 */
export function calculateInfusionBonus(
	infusionId: string,
	stacks: number,
	infusionBoostMultiplier: number = 1.0
): number {
	const config = INFUSION_CONFIG[infusionId];
	if (!config) return 0;

	const baseBonus = config.effect.value * stacks;
	return baseBonus * infusionBoostMultiplier;
}

/**
 * Check if infusion can be unlocked based on dependencies
 * @param infusionId - The infusion ID to check
 * @param infusionStates - Current infusion state record
 * @returns true if unlock conditions are met
 */
export function canUnlockInfusion(
	infusionId: string,
	infusionStates: InfusionStateRecord
): boolean {
	const config = INFUSION_CONFIG[infusionId];
	if (!config) return false;

	// If no unlock condition, it's always available
	if (!config.unlockCondition) return true;

	const { infusionId: requiredId, stacks: requiredStacks } = config.unlockCondition;

	if (!requiredId) return true;

	const requiredInfusion = infusionStates[requiredId];
	if (!requiredInfusion) return false;

	// Check if required infusion has enough stacks
	return requiredInfusion.stacks >= (requiredStacks ?? 1);
}

/**
 * Check if infusion can be performed (not at max stacks)
 * @param infusionId - The infusion ID to check
 * @param currentStacks - Current number of stacks
 * @returns true if more stacks can be added
 */
export function canPerformInfusion(infusionId: string, currentStacks: number): boolean {
	const config = INFUSION_CONFIG[infusionId];
	if (!config) return false;

	return currentStacks < config.maxStacks;
}
