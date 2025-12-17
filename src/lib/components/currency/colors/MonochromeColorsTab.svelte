<script lang="ts">
  import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import AdvancedColorButton from "$lib/components/currency/pixels/AdvancedColorButton.svelte";

  // Subscribe to the store to get reactive updates
  let monochromeList = $derived(
    Object.values($advancedColors).filter(c => c.type === "monochrome")
  );
  let unlockedCount = $derived(monochromeList.filter(c => c.unlocked).length);
  let totalMonochromeColors = 5;
  let nextToUnlock = $derived(monochromeList.find(c => !c.unlocked) ?? null);
</script>

<div class="h-full flex flex-col justify-center items-center gap-8">
  <div class="text-center">
    <h2 class="text-2xl font-bold uppercase tracking-wider text-slate-400 glow-text mb-2">
      Monochrome Colors
    </h2>
    <div class="text-sm text-slate-300 opacity-75">
      {unlockedCount}/{totalMonochromeColors} Unlocked
      {#if nextToUnlock}
        • Next: {nextToUnlock.name}
      {/if}
    </div>
  </div>


  <!-- Monochrome colors grid (2x3 layout) -->
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
    {#each monochromeList as color}
      <AdvancedColorButton {color} store={advancedColors} />
    {/each}
  </div>

  <!-- Instructions -->
  <div class="text-center mt-8 opacity-60 text-sm space-y-3 max-w-2xl">
    <p class="text-slate-400 uppercase tracking-wider font-bold text-xs">
      Monochrome Color System:
    </p>
    <p>🔒 First color starts unlocked, mix to unlock progression</p>
    <p>⚪ Combine RGB pixels and Pure colors to create grayscale tones</p>
    <p>✨ Required for higher-tier Metallic and Translucent colors</p>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4 text-xs">
      <div class="bg-gray-200/20 border border-gray-200/30 rounded p-3">
        <p class="text-gray-100 font-bold">⚪ Ivory</p>
        <p class="text-gray-300">10R + 10G + 10B → Ivory</p>
        <p class="text-gray-400 text-xs mt-1">(White light)</p>
      </div>
      <div class="bg-gray-900/20 border border-gray-900/30 rounded p-3">
        <p class="text-gray-800 font-bold">⚫ Onyx</p>
        <p class="text-gray-300">1 Crimson + 1 Emerald + 1 Sapphire → Onyx</p>
        <p class="text-gray-400 text-xs mt-1">(Absorbed light)</p>
      </div>
      <div class="bg-gray-500/20 border border-gray-500/30 rounded p-3">
        <p class="text-gray-400 font-bold">◼️ Ash</p>
        <p class="text-gray-300">1 Ivory + 1 Onyx → Ash</p>
        <p class="text-gray-400 text-xs mt-1">(Balance)</p>
      </div>
      <div class="bg-slate-600/20 border border-slate-600/30 rounded p-3">
        <p class="text-slate-500 font-bold">◾ Slate</p>
        <p class="text-gray-300">2 Ash + 100☀️ → Slate</p>
        <p class="text-gray-400 text-xs mt-1">(Refined)</p>
      </div>
      <div class="bg-gray-300/20 border border-gray-300/30 rounded p-3">
        <p class="text-gray-200 font-bold">◻️ Pearl</p>
        <p class="text-gray-300">2 Ivory + 100☀️ → Pearl</p>
        <p class="text-gray-400 text-xs mt-1">(Lustrous)</p>
      </div>
    </div>

    {#if unlockedCount < totalMonochromeColors}
      <div class="bg-slate-900/20 border border-slate-500/30 rounded p-3 mt-3 text-xs">
        <p class="text-slate-400 font-bold">✨ Next Tier Preview</p>
        <p class="text-gray-300">Get 150 lifetime ⚪ to unlock Gem Colors!</p>
      </div>
    {/if}
  </div>
</div>
