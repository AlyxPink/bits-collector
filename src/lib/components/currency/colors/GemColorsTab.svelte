<script lang="ts">
  import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import AdvancedColorButton from "$lib/components/currency/pixels/AdvancedColorButton.svelte";

  // Subscribe to the store to get reactive updates
  let gemList = $derived(
    Object.values($advancedColors).filter(c => c.type === "gem")
  );
  let unlockedCount = $derived(gemList.filter(c => c.unlocked).length);
  let totalGemColors = 6;
  let nextToUnlock = $derived(gemList.find(c => !c.unlocked) ?? null);
</script>

<div class="h-full flex flex-col justify-center items-center gap-8">
  <div class="text-center">
    <h2 class="text-2xl font-bold uppercase tracking-wider text-amber-400 glow-text mb-2">
      Gem Colors
    </h2>
    <div class="text-sm text-amber-300 opacity-75">
      {unlockedCount}/{totalGemColors} Unlocked
      {#if nextToUnlock}
        • Next: {nextToUnlock.name}
      {/if}
    </div>
  </div>


  <!-- Gem colors grid (2x3 layout) -->
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
    {#each gemList as color}
      <AdvancedColorButton {color} store={advancedColors} />
    {/each}
  </div>

  <!-- Instructions -->
  <div class="text-center mt-8 opacity-60 text-sm space-y-3 max-w-2xl">
    <p class="text-amber-400 uppercase tracking-wider font-bold text-xs">
      Gem Color System:
    </p>
    <p>💎 Combine Mixed colors with Pure colors to create precious gems</p>
    <p>✨ Each gem requires 2 mixed + 1 pure of complementary colors</p>
    <p>🔮 Essential ingredients for Celestial tier colors</p>

    <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 mt-4 text-xs">
      <div class="bg-amber-900/20 border border-amber-500/30 rounded p-3">
        <p class="text-amber-400 font-bold">🟠 Amber</p>
        <p class="text-gray-300">2 Orange + 1 Crimson</p>
      </div>
      <div class="bg-violet-900/20 border border-violet-500/30 rounded p-3">
        <p class="text-violet-400 font-bold">🟣 Amethyst</p>
        <p class="text-gray-300">2 Purple + 1 Sapphire</p>
      </div>
      <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3">
        <p class="text-yellow-400 font-bold">🟡 Topaz</p>
        <p class="text-gray-300">2 Yellow + 1 Crimson</p>
      </div>
      <div class="bg-teal-900/20 border border-teal-500/30 rounded p-3">
        <p class="text-teal-400 font-bold">🩵 Jade</p>
        <p class="text-gray-300">2 Cyan + 1 Emerald</p>
      </div>
      <div class="bg-rose-900/20 border border-rose-500/30 rounded p-3">
        <p class="text-rose-400 font-bold">🔴 Garnet</p>
        <p class="text-gray-300">2 Magenta + 1 Crimson</p>
      </div>
      <div class="bg-lime-900/20 border border-lime-500/30 rounded p-3">
        <p class="text-lime-400 font-bold">🟢 Peridot</p>
        <p class="text-gray-300">2 Lime + 1 Emerald</p>
      </div>
    </div>

    <div class="bg-amber-900/20 border border-amber-500/30 rounded p-3 mt-3 text-xs">
      <p class="text-amber-400 font-bold">✨ Next Tier Preview</p>
      <p class="text-gray-300">Get 200 lifetime ⚪ to unlock Metallic Colors!</p>
    </div>
  </div>
</div>
