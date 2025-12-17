<script lang="ts">
  import {
    lux,
    formatLux,
    WINNING_GOAL,
  } from "$lib/currency/implementations/LuxCurrency";
  import SettingsButton from "$lib/components/settings/SettingsButton.svelte";

  interface Props {
    onSettingsClick: () => void;
  }

  let { onSettingsClick }: Props = $props();

  // Get dynamic styling based on lux amount
  function getLuxStyling(total: number, intensity: number) {
    const baseClasses =
      "text-2xl font-bold bg-gradient-to-r from-purple-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent transition-all duration-500";

    // Add glow effects based on amount
    if (total < 1000) {
      return `${baseClasses} drop-shadow-[0_0_8px_rgba(168,85,247,${0.3 + intensity * 0.2})]`;
    } else if (total < 100000) {
      return `${baseClasses} drop-shadow-[0_0_15px_rgba(168,85,247,${0.4 + intensity * 0.3})] hover:scale-105`;
    } else if (total < 10000000) {
      return `${baseClasses} drop-shadow-[0_0_20px_rgba(168,85,247,${0.5 + intensity * 0.4})] hover:scale-105 animate-pulse`;
    } else {
      return `${baseClasses} drop-shadow-[0_0_25px_rgba(168,85,247,${0.6 + intensity * 0.4})] hover:scale-105 animate-pulse`;
    }
  }

  function getLuxContainerStyling(total: number, intensity: number) {
    const baseClasses =
      "bg-gradient-to-r backdrop-blur-sm border rounded-lg px-4 py-2 transition-all duration-500";

    if (total < 1000) {
      return `${baseClasses} from-purple-900/10 to-cyan-900/10 border-purple-500/20`;
    } else if (total < 100000) {
      return `${baseClasses} from-purple-900/20 to-cyan-900/20 border-purple-500/30`;
    } else {
      return `${baseClasses} from-purple-900/30 to-cyan-900/30 border-purple-500/40 shadow-[0_0_30px_rgba(168,85,247,${0.2 + intensity * 0.3})]`;
    }
  }
</script>

<nav
  class="sticky top-0 bg-black/90 backdrop-blur-sm border-b border-green-500/30 z-50"
>
  <div class="px-4 py-2">
    <div class="flex justify-between items-center">
      <!-- Left: Game Title -->
      <div class="flex-shrink-0">
        <h1 class="text-lg font-bold uppercase tracking-wider text-green-400 glow-text">
          Bits Collector
        </h1>
      </div>

      <!-- Center: Lux Display -->
      <div class="flex-1 text-center">
        <div class="flex items-center justify-center gap-3">
          <div
            class={getLuxContainerStyling(
              $lux.displayTotal,
              lux.getDisplayIntensity(),
            )}
          >
            <span
              class={getLuxStyling(
                $lux.displayTotal,
                lux.getDisplayIntensity(),
              )}
            >
              Lux: {formatLux($lux.displayTotal)}
            </span>
          </div>
        </div>
        <div class="text-xs text-purple-200/70 mt-1">
          Reach {formatLux(WINNING_GOAL)} to transcend reality itself
        </div>
      </div>

      <!-- Right: Settings Button -->
      <div class="flex-shrink-0">
        <SettingsButton onclick={onSettingsClick} />
      </div>
    </div>
  </div>
</nav>

<style>
  .glow-text {
    text-shadow:
      0 0 10px currentColor,
      0 0 20px currentColor;
  }
</style>
