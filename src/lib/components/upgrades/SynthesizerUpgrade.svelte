<script lang="ts">
  import {
    synthesizers,
    type Synthesizer,
  } from "$lib/currency/implementations/SynthesizersCurrency";
  import { SYNTHESIZER_CONFIG } from "$lib/config/synthesizers.config";
  import { pixels } from "$lib/currency/implementations/PixelsCurrency";
  import { audio } from "$lib/stores/audio";
  import { type ColorVariant } from "$lib/utils/colors";
  import GameCard from "$lib/components/ui/GameCard.svelte";
  import GameButton from "$lib/components/ui/GameButton.svelte";

  interface Props {
    synthesizer: Synthesizer;
  }

  let { synthesizer }: Props = $props();
  let isPurchasing = $state(false);

  let config = $derived(SYNTHESIZER_CONFIG[synthesizer.id]);
  let cost = $derived(synthesizers.getSynthesizerCost(synthesizer.id));
  let canAfford = $derived(
    synthesizers.canAffordSynthesizer(synthesizer.id) &&
    synthesizer.level < config.maxLevel
  );
  let interval = $derived(synthesizers.getSynthesisInterval(synthesizer.id));
  let lumenCost = $derived(synthesizers.getLumenCost(synthesizer.id));
  let isLocked = $derived(!synthesizers.isSynthesizerUnlocked(synthesizer.id));

  // Calculate next level interval
  let nextLevelInterval = $derived(
    synthesizer.level >= config.maxLevel
      ? 0
      : config.baseInterval * Math.pow(config.intervalReduction, synthesizer.level)
  );

  // Get variant color based on target category
  let cardVariant: ColorVariant = $derived(
    config.targetCategory === "monochrome"
      ? "gray"
      : config.targetCategory === "gem"
        ? "yellow"
        : config.targetCategory === "metallic"
          ? "orange"
          : config.targetCategory === "translucent"
            ? "cyan"
            : "white"
  );

  function formatInterval(ms: number): string {
    if (ms === Infinity) return "N/A";
    const seconds = ms / 1000;
    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      if (remainingSeconds === 0) {
        return `${minutes}m`;
      }
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
  }

  function handlePurchase() {
    if (!canAfford || isPurchasing || synthesizer.level >= config.maxLevel || isLocked)
      return;

    isPurchasing = true;
    const success = synthesizers.purchaseSynthesizer(synthesizer.id);

    if (success) {
      audio.playPixelSound("green");
    } else {
      audio.playPixelSound("red");
    }

    setTimeout(() => {
      isPurchasing = false;
    }, 300);
  }

  function handleToggle() {
    if (synthesizer.level === 0) return;
    synthesizers.toggleSynthesizer(synthesizer.id);
    audio.playPixelSound(synthesizer.enabled ? "red" : "blue");
  }
</script>

<GameCard variant={cardVariant} animated={isPurchasing}>
  <div class="flex justify-between items-start mb-3">
    <div>
      <div class="flex items-center gap-2">
        {#if synthesizer.level > 0}
          <button
            onclick={handleToggle}
            class="w-8 h-8 rounded border-2 transition-all duration-200 flex items-center justify-center {synthesizer.enabled
              ? 'bg-green-500 border-green-400 shadow-lg shadow-green-500/50 hover:bg-green-400'
              : 'bg-red-600 border-red-500 shadow-lg shadow-red-500/50 hover:bg-red-500'}"
            title={synthesizer.enabled
              ? "Click to pause synthesizer"
              : "Click to resume synthesizer"}
          >
            <div class="text-white text-sm font-bold">
              {synthesizer.enabled ? "⏸️" : "▶️"}
            </div>
          </button>
        {/if}
        <h3 class="text-lg font-bold uppercase tracking-wide glow-text">
          {config.name}
        </h3>
      </div>
      <p class="text-xs opacity-75 mt-1">
        {config.description}
      </p>
    </div>

    <div class="text-right">
      <div class="text-sm opacity-60">Level</div>
      <div class="text-xl font-bold tabular-nums">
        {synthesizer.level}/{config.maxLevel}
      </div>
    </div>
  </div>

  {#if synthesizer.level > 0}
    <div class="space-y-2 mb-4">
      <div class="flex justify-between items-center text-sm">
        <span class="opacity-75">Synthesis Rate:</span>
        <span
          class="font-bold tabular-nums {synthesizer.enabled
            ? 'text-green-400'
            : 'text-gray-500'}"
        >
          {formatInterval(interval)}
        </span>
      </div>

      <div class="flex justify-between items-center text-sm">
        <span class="opacity-75">Lumen Cost:</span>
        <span class="font-bold tabular-nums text-purple-400">
          {lumenCost} L
        </span>
      </div>

      {#if synthesizer.level < config.maxLevel}
        <div class="flex justify-between text-sm">
          <span class="opacity-75">Next Level:</span>
          <span class="font-bold tabular-nums text-yellow-400">
            {formatInterval(nextLevelInterval)}
          </span>
        </div>
      {/if}

      {#if !synthesizer.enabled}
        <div
          class="text-xs text-orange-400 text-center p-1 bg-orange-500/10 rounded"
        >
          ⚠️ Synthesizer is disabled
        </div>
      {/if}
    </div>
  {:else}
    <div class="mb-4 p-2 bg-black/30 rounded">
      <div class="text-sm opacity-75 mb-1">First Purchase:</div>
      <div class="font-bold text-green-400 mb-1">
        {formatInterval(config.baseInterval)} synthesis rate
      </div>
      <div class="text-xs opacity-75">
        Lumen Cost: {config.baseLumenCost} L
      </div>
    </div>
  {/if}

  {#if synthesizer.level >= config.maxLevel}
    <div
      class="w-full p-3 bg-yellow-500/10 border border-yellow-500/30 rounded text-center"
    >
      <span class="text-yellow-400 font-bold">MAX LEVEL</span>
    </div>
  {:else if isLocked}
    <div
      class="w-full p-3 bg-red-500/10 border border-red-500/30 rounded text-center"
    >
      <div class="text-red-400 font-bold mb-1">🔒 LOCKED</div>
      <div class="text-red-300 text-sm">
        {#if config.unlockCondition?.type === "ownColors"}
          Own {config.unlockCondition.count} {config.unlockCondition.category} colors
        {:else}
          Requirements not met
        {/if}
      </div>
    </div>
  {:else}
    <GameButton
      color={cardVariant}
      disabled={!canAfford}
      loading={isPurchasing}
      onclick={handlePurchase}
      class="w-full"
    >
      <div class="flex items-center justify-between">
        <span class="font-bold">
          {synthesizer.level === 0 ? "PURCHASE" : "UPGRADE"}
        </span>
        <div class="flex items-center gap-2">
          <span class="text-white font-bold tabular-nums">
            {cost}
          </span>
          <div
            class="w-3 h-3 bg-white rounded-full shadow-lg shadow-white/50"
          ></div>
        </div>
      </div>
    </GameButton>
  {/if}
</GameCard>
