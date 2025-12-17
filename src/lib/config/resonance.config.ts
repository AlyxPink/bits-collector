// ============================================================================
// Resonance System Configuration
// ============================================================================
//
// Purpose: Strategic color retention rewards that create tension between
// consuming colors (Infusion) and keeping them (Resonance). Multiple
// resonances can be active simultaneously, providing stackable bonuses.
//
// Mechanics:
// 1. Unlock: Pay white pixels + colors to unlock the resonance slot
// 2. Activation: Automatically active when color requirements are met
// 3. Deactivation: If color count drops below requirement, bonus is lost
// 4. Stacking: Multiple resonances can be active simultaneously

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Bonus types that resonances can provide
 */
export type ResonanceBonusType =
	| "whiteConversion"    // Percentage boost to white pixel conversion rate
	| "lumenGen"           // Percentage boost to Lumen generation
	| "generatorOutput"    // Percentage boost to generator output
	| "mixingSpeed"        // Percentage boost to advanced mixing speed
	| "synthesizerSpeed"   // Percentage boost to synthesizer speed
	| "allProduction"      // Percentage boost to ALL production
	| "lumenCap";          // Multiplier for Lumen cap

/**
 * Configuration for a single resonance upgrade
 */
export interface ResonanceConfig {
	/** Unique identifier for the resonance */
	id: string;

	/** Display name of the resonance */
	name: string;

	/** Description of the resonance's effect */
	description: string;

	/** Colors required to activate this resonance (colorId -> count needed) */
	requiredColors: Record<string, number>;

	/** Cost to unlock the resonance slot */
	unlockCost: {
		/** White pixels consumed */
		white: number;
		/** Advanced colors consumed (colorId -> count consumed) */
		colors?: Record<string, number>;
	};

	/** Bonus provided when resonance is active */
	bonus: {
		/** Type of bonus effect */
		type: ResonanceBonusType;
		/** Bonus value (percentage for most types, multiplier for lumenCap) */
		value: number;
	};

	/** Optional unlock conditions */
	unlockCondition?: {
		/** Requires another resonance to be unlocked first */
		resonanceId?: string;
	};
}

/**
 * State tracking for a single resonance
 */
export interface ResonanceState {
	/** Whether the resonance slot has been unlocked */
	unlocked: boolean;
	/** Whether the resonance is currently active (requirements met) */
	active: boolean;
}

/**
 * Complete resonance state for all resonances
 */
export type ResonanceGameState = Record<string, ResonanceState>;

// ============================================================================
// Resonance Configurations
// ============================================================================

export const RESONANCE_CONFIG: Record<string, ResonanceConfig> = {
	// ------------------------------------------------------------------------
	// Early Game: Duality (Monochrome)
	// ------------------------------------------------------------------------
	duality: {
		id: "duality",
		name: "Duality",
		description: "The balance of light and shadow accelerates convergence. Requires 2 Ivory + 2 Onyx.",
		requiredColors: {
			ivory: 2,
			onyx: 2,
		},
		unlockCost: {
			white: 100,
			colors: {
				ivory: 1,
				onyx: 1,
			},
		},
		bonus: {
			type: "whiteConversion",
			value: 10, // +10% white conversion rate
		},
	},

	// ------------------------------------------------------------------------
	// Mid Game: Precious Trio (Gems)
	// ------------------------------------------------------------------------
	precious_trio: {
		id: "precious_trio",
		name: "Precious Trio",
		description: "Three jewels resonate with cosmic energy. Requires 1 Amber + 1 Topaz + 1 Jade.",
		requiredColors: {
			amber: 1,
			topaz: 1,
			jade: 1,
		},
		unlockCost: {
			white: 200,
			colors: {
				amber: 1,
				topaz: 1,
				jade: 1,
			},
		},
		bonus: {
			type: "lumenGen",
			value: 15, // +15% Lumen generation
		},
	},

	// ------------------------------------------------------------------------
	// Mid Game: Noble Metals (Metallic)
	// ------------------------------------------------------------------------
	noble_metals: {
		id: "noble_metals",
		name: "Noble Metals",
		description: "The trinity of precious metals amplifies production. Requires 1 Gold + 1 Silver + 1 Platinum.",
		requiredColors: {
			gold: 1,
			silver: 1,
			platinum: 1,
		},
		unlockCost: {
			white: 300,
			colors: {
				gold: 1,
				silver: 1,
				platinum: 1,
			},
		},
		bonus: {
			type: "generatorOutput",
			value: 20, // +20% generator output
		},
	},

	// ------------------------------------------------------------------------
	// Advanced: Eclipse Alignment (Celestial)
	// ------------------------------------------------------------------------
	eclipse_align: {
		id: "eclipse_align",
		name: "Eclipse Alignment",
		description: "Sun and moon align to hasten creation. Requires 1 Sol + 1 Luna.",
		requiredColors: {
			sol: 1,
			luna: 1,
		},
		unlockCost: {
			white: 500,
			colors: {
				sol: 1,
				luna: 1,
			},
		},
		bonus: {
			type: "mixingSpeed",
			value: 25, // +25% advanced mixing speed
		},
	},

	// ------------------------------------------------------------------------
	// Advanced: Prismatic Harmony (Translucent)
	// ------------------------------------------------------------------------
	prismatic: {
		id: "prismatic",
		name: "Prismatic Harmony",
		description: "Light refracted through clarity speeds synthesis. Requires 1 Prism + 1 Crystal + 1 Opal.",
		requiredColors: {
			prism: 1,
			crystal: 1,
			opal: 1,
		},
		unlockCost: {
			white: 400,
			colors: {
				prism: 1,
				crystal: 1,
				opal: 1,
			},
		},
		bonus: {
			type: "synthesizerSpeed",
			value: 50, // +50% synthesizer speed
		},
	},

	// ------------------------------------------------------------------------
	// Late Game: Chromatic Mastery
	// ------------------------------------------------------------------------
	chromatic: {
		id: "chromatic",
		name: "Chromatic Mastery",
		description: "Mastery over all color categories amplifies existence itself. Requires 1 of each category (Monochrome, Gem, Metallic, Translucent, Celestial).",
		requiredColors: {
			ivory: 1,    // Monochrome
			amber: 1,    // Gem
			gold: 1,     // Metallic
			prism: 1,    // Translucent
			sol: 1,      // Celestial
		},
		unlockCost: {
			white: 1000,
		},
		bonus: {
			type: "allProduction",
			value: 5, // +5% ALL production
		},
	},

	// ------------------------------------------------------------------------
	// End Game: Ultimate Resonance
	// ------------------------------------------------------------------------
	ultimate: {
		id: "ultimate",
		name: "Ultimate Resonance",
		description: "The pinnacle of color harmony transcends mortal limits. Requires 1 Stellar + 1 Pearl + 1 Platinum + 1 Opal.",
		requiredColors: {
			stellar: 1,
			pearl: 1,
			platinum: 1,
			opal: 1,
		},
		unlockCost: {
			white: 2000,
			colors: {
				stellar: 1,
				pearl: 1,
				platinum: 1,
				opal: 1,
			},
		},
		bonus: {
			type: "lumenCap",
			value: 2, // Double Lumen cap
		},
	},
};

// ============================================================================
// Default State
// ============================================================================

/**
 * Default state for all resonances (all locked and inactive)
 */
export const DEFAULT_RESONANCE_STATE: ResonanceGameState = {
	duality: {
		unlocked: false,
		active: false,
	},
	precious_trio: {
		unlocked: false,
		active: false,
	},
	noble_metals: {
		unlocked: false,
		active: false,
	},
	eclipse_align: {
		unlocked: false,
		active: false,
	},
	prismatic: {
		unlocked: false,
		active: false,
	},
	chromatic: {
		unlocked: false,
		active: false,
	},
	ultimate: {
		unlocked: false,
		active: false,
	},
};

// ============================================================================
// Helper Arrays
// ============================================================================

/**
 * Ordered array of resonance IDs for UI rendering
 */
export const RESONANCE_ORDER = [
	"duality",
	"precious_trio",
	"noble_metals",
	"eclipse_align",
	"prismatic",
	"chromatic",
	"ultimate",
] as const;

/**
 * Type for resonance ID literal type
 */
export type ResonanceId = (typeof RESONANCE_ORDER)[number];
