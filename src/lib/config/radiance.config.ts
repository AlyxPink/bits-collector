// ============================================================================
// Radiance System Configuration
// ============================================================================
//
// End-game prestige system providing permanent progression through Celestial
// sacrifice. Players sacrifice celestial colors to earn Radiance Points (RP),
// which unlock Light Levels granting powerful permanent bonuses.
//
// Unlock Requirement: Stellar Infusion III completed (6 Stellar total spent)
//
// ============================================================================

// ============================================================================
// Type Definitions
// ============================================================================

export type RadianceBonusType =
	| "globalProductionPerLevel"  // +1% per Light Level
	| "startingRGB"               // Start with 10 of each RGB pixel
	| "unlockReduction"           // All unlock requirements -10%
	| "unlockCelestialSynth"      // Unlock Celestial Synthesizer
	| "resonanceBoost"            // +100% resonance bonuses
	| "infusionStackBoost"        // Double infusion max stacks
	| "costReduction"             // All costs -25%
	| "stellarAutoSynth";         // Auto-synthesize Stellar (1/hour)

export interface RadianceLevelConfig {
	level: number;
	rpRequired: number;
	cumulativeRP: number;
	bonus: {
		type: RadianceBonusType;
		value: number;
	};
	title?: string;
	visualUnlock?: string;
}

export interface RadiancePointValue {
	colorId: string;
	rpValue: number;
}

export interface RadianceState {
	totalRP: number;
	currentLevel: number;
	unlockedBonuses: RadianceBonusType[];
	sacrificeHistory: Record<string, number>; // colorId -> total sacrificed
}

// ============================================================================
// Radiance Point Values (RP per Celestial Color)
// ============================================================================

export const RADIANCE_POINT_VALUES: Record<string, number> = {
	sol: 10,
	luna: 10,
	nova: 25,
	aurora: 25,
	eclipse: 50,
	stellar: 100,
} as const;

export const RADIANCE_POINT_VALUES_ARRAY: RadiancePointValue[] = [
	{ colorId: "sol", rpValue: 10 },
	{ colorId: "luna", rpValue: 10 },
	{ colorId: "nova", rpValue: 25 },
	{ colorId: "aurora", rpValue: 25 },
	{ colorId: "eclipse", rpValue: 50 },
	{ colorId: "stellar", rpValue: 100 },
] as const;

// ============================================================================
// Light Level Configuration
// ============================================================================

export const RADIANCE_LEVELS: RadianceLevelConfig[] = [
	{
		level: 1,
		rpRequired: 100,
		cumulativeRP: 100,
		bonus: {
			type: "globalProductionPerLevel",
			value: 1, // +1% per level
		},
	},
	{
		level: 2,
		rpRequired: 150,
		cumulativeRP: 250,
		bonus: {
			type: "startingRGB",
			value: 10, // 10 of each RGB pixel
		},
	},
	{
		level: 3,
		rpRequired: 250,
		cumulativeRP: 500,
		bonus: {
			type: "unlockReduction",
			value: 10, // -10%
		},
		title: "Lightbearer",
	},
	{
		level: 4,
		rpRequired: 500,
		cumulativeRP: 1000,
		bonus: {
			type: "unlockCelestialSynth",
			value: 1, // Unlock feature
		},
	},
	{
		level: 5,
		rpRequired: 1000,
		cumulativeRP: 2000,
		bonus: {
			type: "resonanceBoost",
			value: 100, // +100%
		},
		title: "Luminary",
	},
	{
		level: 6,
		rpRequired: 3000,
		cumulativeRP: 5000,
		bonus: {
			type: "infusionStackBoost",
			value: 2, // 2x stacks
		},
	},
	{
		level: 7,
		rpRequired: 5000,
		cumulativeRP: 10000,
		bonus: {
			type: "costReduction",
			value: 25, // -25%
		},
		title: "Radiant One",
	},
	{
		level: 8,
		rpRequired: 15000,
		cumulativeRP: 25000,
		bonus: {
			type: "stellarAutoSynth",
			value: 1, // 1 per hour
		},
		title: "Master of Stellar Light",
		visualUnlock: "radiant-stellar-theme",
	},
] as const;

// ============================================================================
// Helper Constants
// ============================================================================

export const MAX_RADIANCE_LEVEL = RADIANCE_LEVELS.length;

export const TOTAL_RP_FOR_MAX_LEVEL = RADIANCE_LEVELS[RADIANCE_LEVELS.length - 1].cumulativeRP;

export const RADIANCE_TITLES: Record<number, string> = {
	3: "Lightbearer",
	5: "Luminary",
	7: "Radiant One",
	8: "Master of Stellar Light",
} as const;

// Celestial color IDs for validation and UI display
export const CELESTIAL_COLOR_IDS = ["sol", "luna", "nova", "aurora", "eclipse", "stellar"] as const;

// ============================================================================
// Default Initial State
// ============================================================================

export const DEFAULT_RADIANCE_STATE: RadianceState = {
	totalRP: 0,
	currentLevel: 0,
	unlockedBonuses: [],
	sacrificeHistory: {
		sol: 0,
		luna: 0,
		nova: 0,
		aurora: 0,
		eclipse: 0,
		stellar: 0,
	},
} as const;

// ============================================================================
// Unlock Requirement Constants
// ============================================================================

// Radiance tab unlocks after completing Stellar Infusion III
// This requires a total of 6 Stellar spent on infusions (1 + 2 + 3)
export const RADIANCE_UNLOCK_REQUIREMENT = {
	infusionId: "infuse_stellar_3",
	stellarInfusionTier: 3,
	totalStellarRequired: 6, // 1 + 2 + 3 = 6 Stellar total
} as const;

// ============================================================================
// Bonus Type Descriptions
// ============================================================================

export const BONUS_TYPE_DESCRIPTIONS: Record<RadianceBonusType, string> = {
	globalProductionPerLevel: "Increases all production by 1% per Light Level",
	startingRGB: "Start with 10 of each RGB pixel on any reset",
	unlockReduction: "All unlock requirements reduced by 10%",
	unlockCelestialSynth: "Unlocks Celestial Synthesizer (auto-mix Sol)",
	resonanceBoost: "All resonance bonuses increased by 100%",
	infusionStackBoost: "Double the maximum stacks for all infusions",
	costReduction: "All costs reduced by 25%",
	stellarAutoSynth: "Automatically synthesize 1 Stellar per hour",
} as const;

// ============================================================================
// Validation Helpers
// ============================================================================

/**
 * Check if a color ID is a valid celestial color
 */
export function isCelestialColor(colorId: string): boolean {
	return CELESTIAL_COLOR_IDS.includes(colorId as typeof CELESTIAL_COLOR_IDS[number]);
}

/**
 * Get the RP value for a celestial color
 */
export function getRPValue(colorId: string): number {
	return RADIANCE_POINT_VALUES[colorId] ?? 0;
}

/**
 * Get the level configuration for a specific level
 */
export function getLevelConfig(level: number): RadianceLevelConfig | undefined {
	return RADIANCE_LEVELS.find((config) => config.level === level);
}

/**
 * Calculate the current level based on total RP
 */
export function calculateCurrentLevel(totalRP: number): number {
	let currentLevel = 0;
	for (const levelConfig of RADIANCE_LEVELS) {
		if (totalRP >= levelConfig.cumulativeRP) {
			currentLevel = levelConfig.level;
		} else {
			break;
		}
	}
	return currentLevel;
}

/**
 * Get RP required for next level
 */
export function getRPForNextLevel(currentLevel: number): number {
	if (currentLevel >= MAX_RADIANCE_LEVEL) {
		return 0; // Already at max level
	}
	const nextLevelConfig = RADIANCE_LEVELS[currentLevel];
	return nextLevelConfig ? nextLevelConfig.cumulativeRP : 0;
}

/**
 * Get the title for a specific level
 */
export function getLevelTitle(level: number): string | undefined {
	return RADIANCE_TITLES[level];
}

/**
 * Get all unlocked bonus types for a specific level
 */
export function getUnlockedBonuses(level: number): RadianceBonusType[] {
	return RADIANCE_LEVELS
		.filter((config) => config.level <= level)
		.map((config) => config.bonus.type);
}

/**
 * Calculate the global production multiplier from current level
 */
export function calculateGlobalProductionMultiplier(level: number): number {
	if (level === 0) return 1;
	const bonusPercent = level * 1; // +1% per level
	return 1 + bonusPercent / 100;
}
