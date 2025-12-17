import type { BaseColor } from "$lib/currency/implementations/ColorCurrency";

// ============================================================================
// Advanced Color Types
// ============================================================================

export interface AdvancedColorRecipe {
	// RGB pixels (optional - some advanced colors use them)
	red?: number;
	green?: number;
	blue?: number;
	// Mixed colors (optional - used for advanced recipes)
	orange?: number;
	yellow?: number;
	cyan?: number;
	purple?: number;
	magenta?: number;
	lime?: number;
	// Pure colors
	crimson?: number;
	emerald?: number;
	sapphire?: number;
	// Monochrome colors
	ivory?: number;
	onyx?: number;
	ash?: number;
	slate?: number;
	pearl?: number;
	// Gem colors
	amber?: number;
	amethyst?: number;
	topaz?: number;
	jade?: number;
	garnet?: number;
	peridot?: number;
	// Metallic colors
	gold?: number;
	silver?: number;
	bronze?: number;
	copper?: number;
	chrome?: number;
	platinum?: number;
	// Lumen
	lumen?: number;
}

export interface AdvancedColor {
	id: string;
	name: string;
	type: "monochrome" | "gem" | "metallic" | "translucent" | "celestial";
	recipe: AdvancedColorRecipe;
	count: number;
	unlocked: boolean;
	// CSS styling properties for retro button style
	borderColor: string;
	textColor: string;
	bgColor: string;
	hoverBgColor: string;
	shadowColor: string;
	circleColor: string;
}

export type AdvancedColorState = Record<string, AdvancedColor>;

// ============================================================================
// Advanced Color Unlock Requirements
// ============================================================================

export interface AdvancedColorUnlockRequirements {
	monochrome: number; // Lifetime white pixels required
	gem: number;
	metallic: number;
	translucent: number;
	celestial: number;
}

export const ADVANCED_COLOR_UNLOCK_REQUIREMENTS: AdvancedColorUnlockRequirements = {
	monochrome: 100,  // Unlocks after Pure tab at 100 lifetime white
	gem: 150,         // Unlocks at 150 lifetime white
	metallic: 200,    // Unlocks at 200 lifetime white
	translucent: 300, // Unlocks at 300 lifetime white
	celestial: 500,   // Unlocks at 500 lifetime white
};

// ============================================================================
// Default Advanced Colors Configuration
// ============================================================================

export const DEFAULT_ADVANCED_COLORS: AdvancedColorState = {
	// ------------------------------------------------------------------------
	// MONOCHROME (unlocks at 100 lifetime white)
	// ------------------------------------------------------------------------
	ivory: {
		id: "ivory",
		name: "Ivory",
		type: "monochrome",
		recipe: {
			red: 10,
			green: 10,
			blue: 10,
		},
		count: 0,
		unlocked: true, // First of category unlocked by default
		borderColor: "border-gray-200",
		textColor: "text-gray-100",
		bgColor: "bg-gray-200/10",
		hoverBgColor: "hover:bg-gray-200/20",
		shadowColor: "229, 231, 235",
		circleColor: "bg-gray-200",
	},
	onyx: {
		id: "onyx",
		name: "Onyx",
		type: "monochrome",
		recipe: {
			red: 0,
			green: 0,
			blue: 0,
			crimson: 1,
			emerald: 1,
			sapphire: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-gray-900",
		textColor: "text-gray-800",
		bgColor: "bg-gray-900/10",
		hoverBgColor: "hover:bg-gray-900/20",
		shadowColor: "17, 24, 39",
		circleColor: "bg-gray-900",
	},
	ash: {
		id: "ash",
		name: "Ash",
		type: "monochrome",
		recipe: {
			ivory: 1,
			onyx: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-gray-500",
		textColor: "text-gray-400",
		bgColor: "bg-gray-500/10",
		hoverBgColor: "hover:bg-gray-500/20",
		shadowColor: "107, 114, 128",
		circleColor: "bg-gray-500",
	},
	slate: {
		id: "slate",
		name: "Slate",
		type: "monochrome",
		recipe: {
			ash: 2,
			lumen: 100,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-slate-600",
		textColor: "text-slate-500",
		bgColor: "bg-slate-600/10",
		hoverBgColor: "hover:bg-slate-600/20",
		shadowColor: "71, 85, 105",
		circleColor: "bg-slate-600",
	},
	pearl: {
		id: "pearl",
		name: "Pearl",
		type: "monochrome",
		recipe: {
			ivory: 2,
			lumen: 100,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-gray-300",
		textColor: "text-gray-200",
		bgColor: "bg-gray-300/10",
		hoverBgColor: "hover:bg-gray-300/20",
		shadowColor: "209, 213, 219",
		circleColor: "bg-gray-300",
	},

	// ------------------------------------------------------------------------
	// GEM (unlocks at 150 lifetime white)
	// ------------------------------------------------------------------------
	amber: {
		id: "amber",
		name: "Amber",
		type: "gem",
		recipe: {
			orange: 2,
			crimson: 1,
		},
		count: 0,
		unlocked: true, // First of category unlocked by default
		borderColor: "border-amber-500",
		textColor: "text-amber-400",
		bgColor: "bg-amber-500/10",
		hoverBgColor: "hover:bg-amber-500/20",
		shadowColor: "245, 158, 11",
		circleColor: "bg-amber-500",
	},
	amethyst: {
		id: "amethyst",
		name: "Amethyst",
		type: "gem",
		recipe: {
			purple: 2,
			sapphire: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-violet-500",
		textColor: "text-violet-400",
		bgColor: "bg-violet-500/10",
		hoverBgColor: "hover:bg-violet-500/20",
		shadowColor: "139, 92, 246",
		circleColor: "bg-violet-500",
	},
	topaz: {
		id: "topaz",
		name: "Topaz",
		type: "gem",
		recipe: {
			yellow: 2,
			crimson: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-yellow-500",
		textColor: "text-yellow-400",
		bgColor: "bg-yellow-500/10",
		hoverBgColor: "hover:bg-yellow-500/20",
		shadowColor: "234, 179, 8",
		circleColor: "bg-yellow-500",
	},
	jade: {
		id: "jade",
		name: "Jade",
		type: "gem",
		recipe: {
			cyan: 2,
			emerald: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-teal-500",
		textColor: "text-teal-400",
		bgColor: "bg-teal-500/10",
		hoverBgColor: "hover:bg-teal-500/20",
		shadowColor: "20, 184, 166",
		circleColor: "bg-teal-500",
	},
	garnet: {
		id: "garnet",
		name: "Garnet",
		type: "gem",
		recipe: {
			magenta: 2,
			crimson: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-rose-600",
		textColor: "text-rose-500",
		bgColor: "bg-rose-600/10",
		hoverBgColor: "hover:bg-rose-600/20",
		shadowColor: "225, 29, 72",
		circleColor: "bg-rose-600",
	},
	peridot: {
		id: "peridot",
		name: "Peridot",
		type: "gem",
		recipe: {
			lime: 2,
			emerald: 1,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-lime-500",
		textColor: "text-lime-400",
		bgColor: "bg-lime-500/10",
		hoverBgColor: "hover:bg-lime-500/20",
		shadowColor: "132, 204, 22",
		circleColor: "bg-lime-500",
	},

	// ------------------------------------------------------------------------
	// METALLIC (unlocks at 200 lifetime white)
	// ------------------------------------------------------------------------
	gold: {
		id: "gold",
		name: "Gold",
		type: "metallic",
		recipe: {
			yellow: 3,
			ivory: 1,
			lumen: 50,
		},
		count: 0,
		unlocked: true, // First of category unlocked by default
		borderColor: "border-yellow-600",
		textColor: "text-yellow-500",
		bgColor: "bg-yellow-600/10",
		hoverBgColor: "hover:bg-yellow-600/20",
		shadowColor: "202, 138, 4",
		circleColor: "bg-yellow-600",
	},
	silver: {
		id: "silver",
		name: "Silver",
		type: "metallic",
		recipe: {
			ivory: 2,
			pearl: 1,
			lumen: 50,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-gray-400",
		textColor: "text-gray-300",
		bgColor: "bg-gray-400/10",
		hoverBgColor: "hover:bg-gray-400/20",
		shadowColor: "156, 163, 175",
		circleColor: "bg-gray-400",
	},
	bronze: {
		id: "bronze",
		name: "Bronze",
		type: "metallic",
		recipe: {
			orange: 3,
			ash: 1,
			lumen: 50,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-orange-700",
		textColor: "text-orange-600",
		bgColor: "bg-orange-700/10",
		hoverBgColor: "hover:bg-orange-700/20",
		shadowColor: "194, 65, 12",
		circleColor: "bg-orange-700",
	},
	copper: {
		id: "copper",
		name: "Copper",
		type: "metallic",
		recipe: {
			orange: 2,
			crimson: 1,
			lumen: 50,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-orange-600",
		textColor: "text-orange-500",
		bgColor: "bg-orange-600/10",
		hoverBgColor: "hover:bg-orange-600/20",
		shadowColor: "234, 88, 12",
		circleColor: "bg-orange-600",
	},
	chrome: {
		id: "chrome",
		name: "Chrome",
		type: "metallic",
		recipe: {
			pearl: 1,
			slate: 1,
			lumen: 100,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-slate-400",
		textColor: "text-slate-300",
		bgColor: "bg-slate-400/10",
		hoverBgColor: "hover:bg-slate-400/20",
		shadowColor: "148, 163, 184",
		circleColor: "bg-slate-400",
	},
	platinum: {
		id: "platinum",
		name: "Platinum",
		type: "metallic",
		recipe: {
			pearl: 2,
			slate: 2,
			lumen: 200,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-slate-300",
		textColor: "text-slate-200",
		bgColor: "bg-slate-300/10",
		hoverBgColor: "hover:bg-slate-300/20",
		shadowColor: "203, 213, 225",
		circleColor: "bg-slate-300",
	},

	// ------------------------------------------------------------------------
	// TRANSLUCENT (unlocks at 300 lifetime white)
	// ------------------------------------------------------------------------
	prism: {
		id: "prism",
		name: "Prism",
		type: "translucent",
		recipe: {
			red: 20,
			green: 20,
			blue: 20,
			lumen: 200,
		},
		count: 0,
		unlocked: true, // First of category unlocked by default
		borderColor: "border-indigo-400",
		textColor: "text-indigo-300",
		bgColor: "bg-indigo-400/10",
		hoverBgColor: "hover:bg-indigo-400/20",
		shadowColor: "129, 140, 248", // Hint: Multi-gradient effect in UI
		circleColor: "bg-indigo-400",
	},
	crystal: {
		id: "crystal",
		name: "Crystal",
		type: "translucent",
		recipe: {
			ivory: 2,
			pearl: 1,
			lumen: 200,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-cyan-300",
		textColor: "text-cyan-200",
		bgColor: "bg-cyan-300/10",
		hoverBgColor: "hover:bg-cyan-300/20",
		shadowColor: "103, 232, 249",
		circleColor: "bg-cyan-300",
	},
	opal: {
		id: "opal",
		name: "Opal",
		type: "translucent",
		recipe: {
			pearl: 1,
			amber: 1,
			lumen: 500,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-fuchsia-400",
		textColor: "text-fuchsia-300",
		bgColor: "bg-fuchsia-400/10",
		hoverBgColor: "hover:bg-fuchsia-400/20",
		shadowColor: "232, 121, 249", // Hint: Iridescent multi-color effect
		circleColor: "bg-fuchsia-400",
	},
	shade: {
		id: "shade",
		name: "Shade",
		type: "translucent",
		recipe: {
			onyx: 1,
			amethyst: 1,
			lumen: 100,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-indigo-900",
		textColor: "text-indigo-800",
		bgColor: "bg-indigo-900/10",
		hoverBgColor: "hover:bg-indigo-900/20",
		shadowColor: "49, 46, 129",
		circleColor: "bg-indigo-900",
	},
	tint: {
		id: "tint",
		name: "Tint",
		type: "translucent",
		recipe: {
			ivory: 1,
			topaz: 1,
			lumen: 100,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-cyan-200",
		textColor: "text-cyan-100",
		bgColor: "bg-cyan-200/10",
		hoverBgColor: "hover:bg-cyan-200/20",
		shadowColor: "165, 243, 252",
		circleColor: "bg-cyan-200",
	},

	// ------------------------------------------------------------------------
	// CELESTIAL (unlocks at 500 lifetime white)
	// ------------------------------------------------------------------------
	sol: {
		id: "sol",
		name: "Sol",
		type: "celestial",
		recipe: {
			gold: 2,
			amber: 1,
			lumen: 500,
		},
		count: 0,
		unlocked: true, // First of category unlocked by default
		borderColor: "border-yellow-400",
		textColor: "text-yellow-300",
		bgColor: "bg-yellow-400/10",
		hoverBgColor: "hover:bg-yellow-400/20",
		shadowColor: "250, 204, 21", // Hint: Radial golden gradient
		circleColor: "bg-yellow-400",
	},
	luna: {
		id: "luna",
		name: "Luna",
		type: "celestial",
		recipe: {
			silver: 2,
			amethyst: 1,
			lumen: 500,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-blue-300",
		textColor: "text-blue-200",
		bgColor: "bg-blue-300/10",
		hoverBgColor: "hover:bg-blue-300/20",
		shadowColor: "147, 197, 253", // Hint: Silver-blue gradient
		circleColor: "bg-blue-300",
	},
	nova: {
		id: "nova",
		name: "Nova",
		type: "celestial",
		recipe: {
			crimson: 1,
			emerald: 1,
			sapphire: 1,
			chrome: 1,
			lumen: 1000,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-indigo-300",
		textColor: "text-indigo-200",
		bgColor: "bg-indigo-300/10",
		hoverBgColor: "hover:bg-indigo-300/20",
		shadowColor: "165, 180, 252", // Hint: RGB burst effect
		circleColor: "bg-indigo-300",
	},
	aurora: {
		id: "aurora",
		name: "Aurora",
		type: "celestial",
		recipe: {
			topaz: 1,
			jade: 1,
			garnet: 1,
			lumen: 1000,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-fuchsia-300",
		textColor: "text-fuchsia-200",
		bgColor: "bg-fuchsia-300/10",
		hoverBgColor: "hover:bg-fuchsia-300/20",
		shadowColor: "240, 171, 252", // Hint: Flowing gradient animation
		circleColor: "bg-fuchsia-300",
	},
	eclipse: {
		id: "eclipse",
		name: "Eclipse",
		type: "celestial",
		recipe: {
			gold: 1,
			onyx: 1,
			lumen: 1500,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-orange-900",
		textColor: "text-orange-800",
		bgColor: "bg-orange-900/10",
		hoverBgColor: "hover:bg-orange-900/20",
		shadowColor: "124, 45, 18", // Hint: Dark core with golden corona
		circleColor: "bg-orange-900",
	},
	stellar: {
		id: "stellar",
		name: "Stellar",
		type: "celestial",
		recipe: {
			platinum: 1,
			pearl: 1,
			amber: 1,
			amethyst: 1,
			jade: 1,
			lumen: 2000,
		},
		count: 0,
		unlocked: false,
		borderColor: "border-indigo-200",
		textColor: "text-indigo-100",
		bgColor: "bg-indigo-200/10",
		hoverBgColor: "hover:bg-indigo-200/20",
		shadowColor: "199, 210, 254", // Hint: Starfield sparkle effect
		circleColor: "bg-indigo-200",
	},
};

// ============================================================================
// Unlock Order Arrays
// ============================================================================

export const MONOCHROME_UNLOCK_ORDER = [
	"ivory",
	"onyx",
	"ash",
	"slate",
	"pearl",
] as const;

export const GEM_UNLOCK_ORDER = [
	"amber",
	"amethyst",
	"topaz",
	"jade",
	"garnet",
	"peridot",
] as const;

export const METALLIC_UNLOCK_ORDER = [
	"gold",
	"silver",
	"bronze",
	"copper",
	"chrome",
	"platinum",
] as const;

export const TRANSLUCENT_UNLOCK_ORDER = [
	"prism",
	"crystal",
	"opal",
	"shade",
	"tint",
] as const;

export const CELESTIAL_UNLOCK_ORDER = [
	"sol",
	"luna",
	"nova",
	"aurora",
	"eclipse",
	"stellar",
] as const;

export const ADVANCED_COLOR_UNLOCK_ORDER = [
	...MONOCHROME_UNLOCK_ORDER,
	...GEM_UNLOCK_ORDER,
	...METALLIC_UNLOCK_ORDER,
	...TRANSLUCENT_UNLOCK_ORDER,
	...CELESTIAL_UNLOCK_ORDER,
] as const;

// ============================================================================
// Default Unlock States
// ============================================================================

export const DEFAULT_MONOCHROME_UNLOCKS = {
	ivory: true, // First unlocked by default
	onyx: false,
	ash: false,
	slate: false,
	pearl: false,
};

export const DEFAULT_GEM_UNLOCKS = {
	amber: true, // First unlocked by default
	amethyst: false,
	topaz: false,
	jade: false,
	garnet: false,
	peridot: false,
};

export const DEFAULT_METALLIC_UNLOCKS = {
	gold: true, // First unlocked by default
	silver: false,
	bronze: false,
	copper: false,
	chrome: false,
	platinum: false,
};

export const DEFAULT_TRANSLUCENT_UNLOCKS = {
	prism: true, // First unlocked by default
	crystal: false,
	opal: false,
	shade: false,
	tint: false,
};

export const DEFAULT_CELESTIAL_UNLOCKS = {
	sol: true, // First unlocked by default
	luna: false,
	nova: false,
	aurora: false,
	eclipse: false,
	stellar: false,
};
