import { get } from "svelte/store";
import { pixels } from "$lib/currency/implementations/PixelsCurrency";
import { upgrades } from "$lib/currency/implementations/UpgradesCurrency";
import { lumen } from "$lib/currency/implementations/LumenCurrency";

export interface RecipeComponents {
	red: number;
	green: number;
	blue: number;
}

// Generic color interface that works for both mixed and pure colors
export interface ColorWithRecipe {
	name: string;
	recipe: RecipeComponents;
}

/**
 * Format recipe components into a readable string
 * @param components The RGB components of the recipe
 * @param separator The separator between components (default: " + ")
 * @returns Formatted recipe string like "2R + 1G" or "1R, 1G, 1B"
 */
export function formatRecipeComponents(
	components: RecipeComponents,
	separator: string = " + "
): string {
	const parts: string[] = [];
	if (components.red > 0) parts.push(`${components.red}R`);
	if (components.green > 0) parts.push(`${components.green}G`);
	if (components.blue > 0) parts.push(`${components.blue}B`);
	return parts.join(separator);
}

/**
 * Get the current white conversion recipe based on game state
 * @param includeOutput Whether to include the output (→ 1W)
 * @returns Recipe string like "3R + 3G + 3B → 1W"
 */
export function getWhiteConversionRecipe(includeOutput: boolean = true): string {
	const currentUpgrades = get(upgrades);
	const lumenCostReduction = lumen.getConversionCostReduction();
	const cost = pixels.getConversionCost(
		currentUpgrades.breakthroughs,
		lumenCostReduction
	);
	
	const recipe = formatRecipeComponents(cost);
	return includeOutput ? `${recipe} → 1W` : recipe;
}

/**
 * Get recipe text for a color (works with both mixed and pure colors)
 * @param color The color configuration
 * @param includeOutput Whether to include the output arrow and name
 * @returns Recipe string like "2R + 1G → Orange"
 */
export function getColorRecipe(
	color: ColorWithRecipe,
	includeOutput: boolean = true
): string {
	const recipe = formatRecipeComponents(color.recipe);
	return includeOutput ? `${recipe} → 1 ${color.name}` : recipe;
}

/**
 * @deprecated Use getColorRecipe instead - keeping for backward compatibility
 */
export function getCompositeColorRecipe(
	color: ColorWithRecipe,
	includeOutput: boolean = true
): string {
	return getColorRecipe(color, includeOutput);
}

/**
 * Get recipe text for auto-converters
 * Handles white, pure, and mixed converter types
 */
export function getAutoConverterRecipe(
	converterType: "white" | "pure" | "mixed",
	targetColor?: string
): string {
	if (converterType === "white") {
		return getWhiteConversionRecipe();
	}

	if (converterType === "pure") {
		switch (targetColor) {
			case "crimson": return "3R → 1 Crimson";
			case "emerald": return "3G → 1 Emerald";
			case "sapphire": return "3B → 1 Sapphire";
			default: return "";
		}
	}

	if (converterType === "mixed") {
		switch (targetColor) {
			case "orange": return "2R + 1G → 1 Orange";
			case "purple": return "2R + 1B → 1 Purple";
			case "yellow": return "1R + 2G → 1 Yellow";
			case "cyan": return "1G + 2B → 1 Cyan";
			case "magenta": return "1R + 2B → 1 Magenta";
			case "lime": return "2G + 1B → 1 Lime";
			default: return "";
		}
	}

	return "";
}

/**
 * Advanced color recipe interface
 */
export interface AdvancedRecipeComponents {
	// RGB pixels
	red?: number;
	green?: number;
	blue?: number;
	// Mixed colors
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

/**
 * Format advanced color recipe components into a readable string
 * Handles RGB, mixed colors, pure colors, advanced colors, and lumen
 * @param components The recipe components
 * @param separator The separator between components (default: " + ")
 * @returns Formatted recipe string like "2 Ivory + 1 Pearl + 200☀️"
 */
export function formatAdvancedRecipeComponents(
	components: AdvancedRecipeComponents,
	separator: string = " + "
): string {
	const parts: string[] = [];

	// RGB pixels
	if (components.red) parts.push(`${components.red}R`);
	if (components.green) parts.push(`${components.green}G`);
	if (components.blue) parts.push(`${components.blue}B`);

	// Mixed colors
	if (components.orange) parts.push(`${components.orange} Orange`);
	if (components.yellow) parts.push(`${components.yellow} Yellow`);
	if (components.cyan) parts.push(`${components.cyan} Cyan`);
	if (components.purple) parts.push(`${components.purple} Purple`);
	if (components.magenta) parts.push(`${components.magenta} Magenta`);
	if (components.lime) parts.push(`${components.lime} Lime`);

	// Pure colors
	if (components.crimson) parts.push(`${components.crimson} Crimson`);
	if (components.emerald) parts.push(`${components.emerald} Emerald`);
	if (components.sapphire) parts.push(`${components.sapphire} Sapphire`);

	// Monochrome colors
	if (components.ivory) parts.push(`${components.ivory} Ivory`);
	if (components.onyx) parts.push(`${components.onyx} Onyx`);
	if (components.ash) parts.push(`${components.ash} Ash`);
	if (components.slate) parts.push(`${components.slate} Slate`);
	if (components.pearl) parts.push(`${components.pearl} Pearl`);

	// Gem colors
	if (components.amber) parts.push(`${components.amber} Amber`);
	if (components.amethyst) parts.push(`${components.amethyst} Amethyst`);
	if (components.topaz) parts.push(`${components.topaz} Topaz`);
	if (components.jade) parts.push(`${components.jade} Jade`);
	if (components.garnet) parts.push(`${components.garnet} Garnet`);
	if (components.peridot) parts.push(`${components.peridot} Peridot`);

	// Metallic colors
	if (components.gold) parts.push(`${components.gold} Gold`);
	if (components.silver) parts.push(`${components.silver} Silver`);
	if (components.bronze) parts.push(`${components.bronze} Bronze`);
	if (components.copper) parts.push(`${components.copper} Copper`);
	if (components.chrome) parts.push(`${components.chrome} Chrome`);
	if (components.platinum) parts.push(`${components.platinum} Platinum`);

	// Lumen
	if (components.lumen) parts.push(`${components.lumen}☀️`);

	return parts.join(separator);
}

/**
 * Format advanced color recipe with output
 * @param components The recipe components
 * @param colorName The name of the resulting color (optional)
 * @returns Formatted recipe string like "2 Ivory + 100☀️ → Pearl"
 */
export function formatAdvancedColorRecipe(
	components: AdvancedRecipeComponents,
	colorName?: string
): string {
	const recipe = formatAdvancedRecipeComponents(components);
	return colorName ? `${recipe} → ${colorName}` : recipe;
}