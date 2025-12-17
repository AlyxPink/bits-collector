<script lang="ts">
  import { advancedColors, type AdvancedColor } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import { audio } from "$lib/stores/audio";
  import { formatAdvancedRecipeComponents } from "$lib/utils/recipes";
  import type { Writable } from "svelte/store";

  interface Props {
    color: AdvancedColor;
    store: typeof advancedColors;
  }

  let { color, store }: Props = $props();

  let isMixing = $state(false);
  let canAfford = $derived(store.canAfford(color.id));
  let canAffordUnlock = $derived(store.canAffordUnlock(color.id));
  let unlockCost = $derived(store.getUnlockCost(color.id));

  // Build recipe display string using utility function
  function getRecipeDisplay() {
    return formatAdvancedRecipeComponents(color.recipe);
  }

  // Helper to get color class for recipe components
  function getColorClass(colorId: string): string {
    const colorClasses: Record<string, string> = {
      red: "bg-red-500",
      green: "bg-green-500",
      blue: "bg-blue-500",
      orange: "bg-orange-500",
      yellow: "bg-yellow-500",
      cyan: "bg-cyan-500",
      purple: "bg-purple-500",
      magenta: "bg-pink-500",
      lime: "bg-lime-500",
      crimson: "bg-red-700",
      emerald: "bg-emerald-600",
      sapphire: "bg-blue-700",
      ivory: "bg-gray-200",
      onyx: "bg-gray-900",
      ash: "bg-gray-500",
      slate: "bg-slate-600",
      pearl: "bg-gray-300",
      amber: "bg-amber-500",
      amethyst: "bg-violet-500",
      topaz: "bg-yellow-500",
      jade: "bg-teal-500",
      garnet: "bg-rose-600",
      peridot: "bg-lime-500",
      gold: "bg-yellow-600",
      silver: "bg-gray-400",
      bronze: "bg-orange-700",
      copper: "bg-orange-600",
      chrome: "bg-slate-400",
      platinum: "bg-slate-300",
    };
    return colorClasses[colorId] || "bg-gray-500";
  }

  // Helper to get color label
  function getColorLabel(colorId: string): string {
    const colorNames: Record<string, string> = {
      orange: "Orange",
      yellow: "Yellow",
      cyan: "Cyan",
      purple: "Purple",
      magenta: "Magenta",
      lime: "Lime",
      crimson: "Crimson",
      emerald: "Emerald",
      sapphire: "Sapphire",
      ivory: "Ivory",
      onyx: "Onyx",
      ash: "Ash",
      slate: "Slate",
      pearl: "Pearl",
      amber: "Amber",
      amethyst: "Amethyst",
      topaz: "Topaz",
      jade: "Jade",
      garnet: "Garnet",
      peridot: "Peridot",
      gold: "Gold",
      silver: "Silver",
      bronze: "Bronze",
      copper: "Copper",
      chrome: "Chrome",
      platinum: "Platinum",
    };
    return colorNames[colorId] || colorId;
  }

  // Build recipe display components with visual indicators
  function getRecipeComponents(): Array<{ amount: number; colorClass: string; label?: string; type: "rgb" | "color" | "lumen" }> {
    const recipe = color.recipe;
    const components: Array<{ amount: number; colorClass: string; label?: string; type: "rgb" | "color" | "lumen" }> = [];

    // RGB pixels
    if (recipe.red) {
      components.push({ amount: recipe.red, colorClass: "bg-red-500", type: "rgb" });
    }
    if (recipe.green) {
      components.push({ amount: recipe.green, colorClass: "bg-green-500", type: "rgb" });
    }
    if (recipe.blue) {
      components.push({ amount: recipe.blue, colorClass: "bg-blue-500", type: "rgb" });
    }

    // All color types
    const colorKeys = [
      "orange", "yellow", "cyan", "purple", "magenta", "lime",
      "crimson", "emerald", "sapphire",
      "ivory", "onyx", "ash", "slate", "pearl",
      "amber", "amethyst", "topaz", "jade", "garnet", "peridot",
      "gold", "silver", "bronze", "copper", "chrome", "platinum"
    ] as const;

    for (const key of colorKeys) {
      if (recipe[key]) {
        components.push({
          amount: recipe[key]!,
          colorClass: getColorClass(key),
          label: getColorLabel(key),
          type: "color"
        });
      }
    }

    // Lumen
    if (recipe.lumen) {
      components.push({
        amount: recipe.lumen,
        colorClass: "bg-yellow-300",
        type: "lumen"
      });
    }

    return components;
  }

  // Build enhanced tooltip with unlock information
  function getTooltipText() {
    if (!color.unlocked) {
      const cost = unlockCost;
      let tooltip = `🔒 LOCKED - Unlock Cost:`;
      tooltip += `\n  ${cost.red} Red + ${cost.green} Green + ${cost.blue} Blue`;
      tooltip += `\n  Total: ${cost.total} RGB pixels`;
      tooltip += `\n\nAfter unlock: ${getRecipeDisplay()} → ${color.name}`;
      return tooltip;
    }

    return `${getRecipeDisplay()} → ${color.name}`;
  }

  // Build button classes in the style of RGB buttons
  function getButtonClasses() {
    if (!color.unlocked) {
      // Locked state - darker and different styling
      const canUnlock = canAffordUnlock;
      return `pixel-button border-gray-600 text-gray-400 bg-gray-800/20 hover:bg-gray-700/30 shadow-lg shadow-gray-600/30 ${canUnlock ? 'cursor-pointer transform hover:scale-105' : 'cursor-not-allowed opacity-50'}`;
    }

    // Unlocked state - normal styling with RGB shadow color
    const canMix = canAfford;
    const shadowClass = color.shadowColor.includes(',')
      ? `shadow-[0_0_15px_rgba(${color.shadowColor},0.5)]`
      : color.shadowColor;

    return `pixel-button ${color.borderColor} ${color.textColor} ${color.bgColor} ${color.hoverBgColor} shadow-lg ${shadowClass} ${canMix ? 'cursor-pointer transform hover:scale-105' : 'cursor-not-allowed opacity-60'}`;
  }

  function handleClick() {
    if (!color.unlocked) {
      // Try to unlock
      if (canAffordUnlock) {
        const success = store.unlockColor(color.id);
        if (success) {
          audio.playConvertSound(); // Reuse convert sound for unlocking

          // Trigger animation
          isMixing = true;
          setTimeout(() => {
            isMixing = false;
          }, 500);
        }
      }
    } else {
      // Try to mix
      if (canAfford) {
        const success = store.mixColor(color.id);
        if (success) {
          audio.playConvertSound(); // Reuse convert sound for mixing

          // Trigger animation
          isMixing = true;
          setTimeout(() => {
            isMixing = false;
          }, 500);
        }
      }
    }
  }
</script>

<button
  onclick={handleClick}
  disabled={color.unlocked ? !canAfford : !canAffordUnlock}
  class="{getButtonClasses()} {isMixing ? 'animate-pixel-pop' : ''}"
  title={getTooltipText()}
  tabindex="0"
>
  <div class="flex flex-col items-center gap-2">
    {#if !color.unlocked}
      <!-- Locked state -->
      <div class="text-xl font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
        🔒 {color.name}
      </div>

      <!-- Unlock cost -->
      <div class="text-sm text-center leading-tight">
        <div class="text-gray-300 mb-1">Unlock Cost:</div>
        <div class="flex items-center gap-1 justify-center">
          <span class="flex items-center gap-0.5">
            <span>{unlockCost.red}</span>
            <div class="w-2 h-2 bg-red-500 rounded-full"></div>
          </span>
          <span class="text-white/60">+</span>
          <span class="flex items-center gap-0.5">
            <span>{unlockCost.green}</span>
            <div class="w-2 h-2 bg-green-500 rounded-full"></div>
          </span>
          <span class="text-white/60">+</span>
          <span class="flex items-center gap-0.5">
            <span>{unlockCost.blue}</span>
            <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
          </span>
        </div>
      </div>

      <!-- Action hint -->
      <div class="text-xs opacity-75 uppercase">
        {canAffordUnlock ? 'Click to unlock' : 'Need more RGB'}
      </div>
    {:else}
      <!-- Unlocked state - original content -->
      <div class="text-2xl font-bold uppercase tracking-widest glow-text">
        {color.name}
      </div>

      <!-- Count -->
      <div class="text-4xl font-bold tabular-nums">
        {color.count}
      </div>

      <!-- Recipe hint with visual indicators -->
      <div class="text-xs text-center leading-tight flex flex-wrap items-center gap-1 opacity-75 justify-center">
        {#each getRecipeComponents() as component, i}
          {#if i > 0}
            <span class="text-white/60">+</span>
          {/if}
          <span class="flex items-center gap-0.5">
            {#if component.type === "lumen"}
              <span>{component.amount} ☀️</span>
            {:else if component.type === "rgb"}
              <span>{component.amount}×</span>
              <div class="w-2 h-2 {component.colorClass} rounded-full"></div>
            {:else}
              <span>{component.amount}×</span>
              <div class="w-2 h-2 {component.colorClass} rounded-full"></div>
              <span class="text-[10px]">{component.label}</span>
            {/if}
          </span>
        {/each}
      </div>

      <!-- Action hint -->
      <div class="text-xs opacity-75 uppercase">
        {canAfford ? 'Click to mix' : 'Need resources'}
      </div>
    {/if}
  </div>
</button>
