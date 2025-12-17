<script lang="ts">
  import { pixels } from "$lib/currency/implementations/PixelsCurrency";
  import { compositeColors } from "$lib/currency/implementations/CompositeColorsCurrency";
  import { mixedColorsUnlocked } from "$lib/currency/implementations/MixedColorsCurrency";
  import { pureColorsUnlocked } from "$lib/currency/implementations/PureColorsCurrency";
  import {
    advancedColors,
    advancedColorsUnlocked,
  } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import {
    lux,
    formatLux,
    WINNING_GOAL,
  } from "$lib/currency/implementations/LuxCurrency";
  import { lumen } from "$lib/currency/implementations/LumenCurrency";
  import SettingsButton from "$lib/components/settings/SettingsButton.svelte";
  import { MIXED_COLOR_UNLOCK_ORDER } from "$lib/config/mixedColors.config";
  import { PURE_COLOR_UNLOCK_ORDER } from "$lib/config/pureColors.config";

  interface Props {
    onSettingsClick: () => void;
  }

  let { onSettingsClick }: Props = $props();

  // Reactive derived values for mixed colors with counts > 0
  let mixedWithCounts = $derived(
    MIXED_COLOR_UNLOCK_ORDER
      .map(id => $compositeColors[id])
      .filter(c => c && c.unlocked && c.count > 0)
  );

  // Reactive derived values for pure colors with counts > 0
  let pureWithCounts = $derived(
    PURE_COLOR_UNLOCK_ORDER
      .map(id => $compositeColors[id])
      .filter(c => c && c.unlocked && c.count > 0)
  );

  // Reactive derived values for advanced colors by category
  let monochromeWithCounts = $derived(
    Object.values($advancedColors).filter(c => c.type === 'monochrome' && c.count > 0)
  );

  let gemWithCounts = $derived(
    Object.values($advancedColors).filter(c => c.type === 'gem' && c.count > 0)
  );

  let metallicWithCounts = $derived(
    Object.values($advancedColors).filter(c => c.type === 'metallic' && c.count > 0)
  );

  let translucentWithCounts = $derived(
    Object.values($advancedColors).filter(c => c.type === 'translucent' && c.count > 0)
  );

  let celestialWithCounts = $derived(
    Object.values($advancedColors).filter(c => c.type === 'celestial' && c.count > 0)
  );

  // Format numbers with thousand separators for better readability
  function formatNumber(value: number): string {
    if (value >= 100000) {
      return value.toLocaleString('en-US');
    }
    return Math.floor(value).toString();
  }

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
    <div class="flex justify-between items-start">
      <!-- Left: Multi-row Currency Display -->
      <div class="flex flex-col gap-1 flex-shrink-0">
        <!-- Lumen Display -->
        <div class="flex items-center gap-2 sm:gap-3">
          <span class="text-xs text-gray-400 min-w-[3rem]">Lumen</span>
          <div class="flex items-center gap-1">
            <div
              class="w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-lg shadow-yellow-500/50"
            ></div>
            <span
              class="font-bold text-yellow-300 text-sm min-w-[2rem] text-right"
              >{formatNumber($lumen.total)}</span
            >
          </div>
        </div>

        <!-- Row 1: RGB + White (always visible) -->
        <div class="flex items-center gap-2 sm:gap-3">
          <span class="text-xs text-gray-400 min-w-[3rem]">RGB</span>
          <div class="flex items-center gap-1">
            <div
              class="w-2 h-2 bg-red-500 rounded-full shadow-lg shadow-red-500/50"
            ></div>
            <span class="font-bold text-white text-sm min-w-[1.5rem] text-right"
              >{formatNumber($pixels.red)}</span
            >
          </div>

          <div class="flex items-center gap-1">
            <div
              class="w-2 h-2 bg-green-500 rounded-full shadow-lg shadow-green-500/50"
            ></div>
            <span class="font-bold text-white text-sm min-w-[1.5rem] text-right"
              >{formatNumber($pixels.green)}</span
            >
          </div>

          <div class="flex items-center gap-1">
            <div
              class="w-2 h-2 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"
            ></div>
            <span class="font-bold text-white text-sm min-w-[1.5rem] text-right"
              >{formatNumber($pixels.blue)}</span
            >
          </div>

          <div class="w-px h-4 bg-gray-600"></div>

          <div class="flex items-center gap-1">
            <div
              class="w-3 h-3 bg-white rounded-full shadow-lg shadow-white/50"
            ></div>
            <span
              class="font-bold text-white text-base min-w-[1.5rem] text-right"
              >{formatNumber($pixels.white)}</span
            >
          </div>
        </div>

        <!-- Row 2: Mixed Colors (visible when unlocked and any owned) -->
        {#if $mixedColorsUnlocked && mixedWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Mixed</span>
            {#each mixedWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor} {color.shadowColor}"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 3: Pure Colors (visible when unlocked and any owned) -->
        {#if $pureColorsUnlocked && pureWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Pure</span>
            {#each pureWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor} {color.shadowColor}"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 4: Monochrome Colors (visible when unlocked and any owned) -->
        {#if $advancedColorsUnlocked && monochromeWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Mono</span>
            {#each monochromeWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor}"
                  style="box-shadow: 0 0 8px rgba({color.shadowColor}, 0.5);"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 5: Gem Colors -->
        {#if $advancedColorsUnlocked && gemWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Gem</span>
            {#each gemWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor}"
                  style="box-shadow: 0 0 8px rgba({color.shadowColor}, 0.5);"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 6: Metallic Colors -->
        {#if $advancedColorsUnlocked && metallicWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Metal</span>
            {#each metallicWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor}"
                  style="box-shadow: 0 0 8px rgba({color.shadowColor}, 0.5);"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 7: Translucent Colors -->
        {#if $advancedColorsUnlocked && translucentWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Trans</span>
            {#each translucentWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor}"
                  style="box-shadow: 0 0 8px rgba({color.shadowColor}, 0.5);"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}

        <!-- Row 8: Celestial Colors -->
        {#if $advancedColorsUnlocked && celestialWithCounts.length > 0}
          <div class="flex items-center gap-2 sm:gap-3">
            <span class="text-xs text-gray-400 min-w-[3rem]">Celest</span>
            {#each celestialWithCounts as color}
              <div class="flex items-center gap-1">
                <div
                  class="w-2 h-2 rounded-full shadow-lg {color.circleColor}"
                  style="box-shadow: 0 0 8px rgba({color.shadowColor}, 0.5);"
                ></div>
                <span
                  class="font-bold text-white text-sm min-w-[1.5rem] text-right"
                  >{formatNumber(color.count)}</span
                >
              </div>
            {/each}
          </div>
        {/if}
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
