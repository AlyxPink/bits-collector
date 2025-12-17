<script lang="ts">
  import {
    unlockedSynthesizers,
    activeSynthesizers,
    synthesizers,
    type Synthesizer,
  } from "$lib/currency/implementations/SynthesizersCurrency";
  import { audio } from "$lib/stores/audio";
  import SynthesizerUpgrade from "./SynthesizerUpgrade.svelte";
  import GameButton from "$lib/components/ui/GameButton.svelte";

  let synthesizersList = $derived($unlockedSynthesizers);
  let activeSynthesizersList = $derived($activeSynthesizers);
  let purchasedSynthesizers = $derived(synthesizersList.filter((s) => s.level > 0));

  // Group synthesizers by category
  let monochromeSynths = $derived(
    synthesizersList.filter((s) => {
      const config = synthesizers.getState().synthesizers[s.id];
      return config && s.targetColorId === "ivory";
    }),
  );

  let gemSynths = $derived(
    synthesizersList.filter((s) => {
      const config = synthesizers.getState().synthesizers[s.id];
      return config && (s.targetColorId === "amber" || s.targetColorId === "topaz" || s.targetColorId === "jade");
    }),
  );

  let metallicSynths = $derived(
    synthesizersList.filter((s) => {
      const config = synthesizers.getState().synthesizers[s.id];
      return config && (s.targetColorId === "gold" || s.targetColorId === "silver" || s.targetColorId === "platinum");
    }),
  );

  let translucentSynths = $derived(
    synthesizersList.filter((s) => {
      const config = synthesizers.getState().synthesizers[s.id];
      return config && (s.targetColorId === "prism" || s.targetColorId === "crystal" || s.targetColorId === "opal");
    }),
  );

  let allSynthesizersPaused = $derived(
    purchasedSynthesizers.length > 0 &&
      purchasedSynthesizers.every((s) => !s.enabled),
  );

  function handlePauseAll() {
    const state = synthesizers.getState();
    Object.keys(state.synthesizers).forEach((id) => {
      const synth = state.synthesizers[id];
      if (synth.level > 0 && synth.enabled) {
        synthesizers.toggleSynthesizer(id);
      }
    });
    audio.playPixelSound("red");
  }

  function handleResumeAll() {
    const state = synthesizers.getState();
    Object.keys(state.synthesizers).forEach((id) => {
      const synth = state.synthesizers[id];
      if (synth.level > 0 && !synth.enabled) {
        synthesizers.toggleSynthesizer(id);
      }
    });
    audio.playPixelSound("blue");
  }
</script>

<div class="h-full flex flex-col">
  <div class="mb-6 text-center">
    <h2
      class="text-2xl font-bold uppercase tracking-wider text-cyan-400 glow-text mb-2"
    >
      Synthesizers
    </h2>
    {#if activeSynthesizersList.length > 0}
      <div class="text-sm text-green-400 mb-3">
        {activeSynthesizersList.length} active synthesizer{activeSynthesizersList.length ===
        1
          ? ""
          : "s"} running
      </div>
    {:else}
      <div class="text-sm text-gray-400 mb-3">No active synthesizers</div>
    {/if}

    {#if purchasedSynthesizers.length > 0}
      <div class="flex justify-center">
        {#if allSynthesizersPaused}
          <GameButton color="blue" onclick={handleResumeAll} class="px-6 py-2">
            <div class="flex items-center gap-2">
              <span>▶️</span>
              <span>Resume All</span>
            </div>
          </GameButton>
        {:else}
          <GameButton color="red" onclick={handlePauseAll} class="px-6 py-2">
            <div class="flex items-center gap-2">
              <span>⏸️</span>
              <span>Pause All</span>
            </div>
          </GameButton>
        {/if}
      </div>
    {/if}
  </div>

  {#if synthesizersList.length === 0}
    <div class="flex-1 flex items-center justify-center">
      <div class="text-center opacity-60 space-y-4">
        <div class="text-4xl">⚗️</div>
        <div>
          <p class="text-lg mb-2">Synthesizers Locked</p>
          <p class="text-sm">
            Unlock advanced colors to access automated synthesis!
          </p>
        </div>
      </div>
    </div>
  {:else}
    <!-- Synthesizers Sections -->
    <div class="flex-1 overflow-y-auto space-y-8">
      <!-- Monochrome Synthesizers -->
      {#if monochromeSynths.length > 0}
        <div>
          <h3
            class="text-lg font-bold uppercase tracking-wide text-gray-300 mb-4 opacity-75"
          >
            Monochrome Synthesizers
          </h3>
          <div class="grid grid-cols-1 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
            {#each monochromeSynths as synthesizer}
              <SynthesizerUpgrade {synthesizer} />
            {/each}
          </div>
        </div>
      {/if}

      <!-- Gem Synthesizers -->
      {#if gemSynths.length > 0}
        <div>
          <h3
            class="text-lg font-bold uppercase tracking-wide text-amber-400 mb-4 opacity-75"
          >
            Gem Synthesizers
          </h3>
          <div class="grid grid-cols-1 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
            {#each gemSynths as synthesizer}
              <SynthesizerUpgrade {synthesizer} />
            {/each}
          </div>
        </div>
      {/if}

      <!-- Metallic Synthesizers -->
      {#if metallicSynths.length > 0}
        <div>
          <h3
            class="text-lg font-bold uppercase tracking-wide text-yellow-400 mb-4 opacity-75"
          >
            Metallic Forges
          </h3>
          <div class="grid grid-cols-1 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
            {#each metallicSynths as synthesizer}
              <SynthesizerUpgrade {synthesizer} />
            {/each}
          </div>
        </div>
      {/if}

      <!-- Translucent Synthesizers -->
      {#if translucentSynths.length > 0}
        <div>
          <h3
            class="text-lg font-bold uppercase tracking-wide text-blue-300 mb-4 opacity-75"
          >
            Translucent Refractors
          </h3>
          <div class="grid grid-cols-1 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
            {#each translucentSynths as synthesizer}
              <SynthesizerUpgrade {synthesizer} />
            {/each}
          </div>
        </div>
      {/if}

      <!-- Upgrade Section -->
      <div>
        <h3
          class="text-lg font-bold uppercase tracking-wide text-cyan-400 mb-4 opacity-75"
        >
          Synthesis Upgrades
        </h3>
        <div class="grid grid-cols-1 2xl:grid-cols-2 3xl:grid-cols-3 gap-4">
          <!-- TODO: Add SynthesizerUpgrade components for efficiency and parallel processing -->
          <div class="p-4 bg-black/20 rounded-lg border border-cyan-500/30 text-center">
            <p class="text-cyan-400 font-bold mb-2">Synthesis Efficiency</p>
            <p class="text-gray-400 text-sm">Coming soon: Reduce Lumen cost per synthesis</p>
          </div>
          <div class="p-4 bg-black/20 rounded-lg border border-cyan-500/30 text-center">
            <p class="text-cyan-400 font-bold mb-2">Parallel Processing</p>
            <p class="text-gray-400 text-sm">Coming soon: Synthesize multiple colors at once</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Information Panel -->
    <div class="mt-6 p-4 bg-black/20 rounded-lg border border-gray-700/50">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <!-- Monochrome Info -->
        <div class="bg-gray-500/5 border border-gray-500/20 rounded p-3">
          <p class="text-gray-300 font-bold mb-1">⚫ Monochrome</p>
          <p class="text-gray-300 mb-2">
            Mix black and white shades
          </p>
          <p class="text-gray-400">• Ivory: W + Blk → Ivory</p>
          <p class="text-gray-400">• Uses Lumen energy</p>
        </div>

        <!-- Gem Info -->
        <div class="bg-amber-500/5 border border-amber-500/20 rounded p-3">
          <p class="text-amber-400 font-bold mb-1">💎 Gem</p>
          <p class="text-gray-300 mb-2">
            Synthesize precious gems
          </p>
          <p class="text-gray-400">• Amber: R + Y → Amber</p>
          <p class="text-gray-400">• Requires Monochrome</p>
        </div>

        <!-- Metallic Info -->
        <div class="bg-yellow-500/5 border border-yellow-500/20 rounded p-3">
          <p class="text-yellow-400 font-bold mb-1">⚙️ Metallic</p>
          <p class="text-gray-300 mb-2">
            Forge metallic colors
          </p>
          <p class="text-gray-400">• Gold: Y + Amb → Gold</p>
          <p class="text-gray-400">• Requires Gems</p>
        </div>

        <!-- Translucent Info -->
        <div class="bg-blue-500/5 border border-blue-500/20 rounded p-3">
          <p class="text-blue-300 font-bold mb-1">✨ Translucent</p>
          <p class="text-gray-300 mb-2">
            Refract light colors
          </p>
          <p class="text-gray-400">• Prism: W + Rnb → Prism</p>
          <p class="text-gray-400">• Requires Metallics</p>
        </div>
      </div>

      <div class="mt-4 pt-3 border-t border-gray-700/50">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <p class="text-yellow-400 font-bold mb-2">💡 Tips:</p>
            <ul class="text-gray-400 space-y-1">
              <li>• Synthesizers consume Lumen per synthesis</li>
              <li>• Higher levels = faster synthesis rates</li>
              <li>• Synthesizers work even when away</li>
            </ul>
          </div>
          <div>
            <p class="text-cyan-400 font-bold mb-2">⚗️ Strategy:</p>
            <ul class="text-gray-400 space-y-1">
              <li>• Unlock categories progressively</li>
              <li>• Efficiency upgrades reduce Lumen cost</li>
              <li>• Parallel processing unlocks multi-color synthesis</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>
