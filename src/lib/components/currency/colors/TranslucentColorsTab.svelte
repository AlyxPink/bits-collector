<script lang="ts">
  import { advancedColors, type AdvancedColor } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import AdvancedColorButton from "$lib/components/currency/pixels/AdvancedColorButton.svelte";

  // Subscribe to the store to get reactive updates
  let translucentList = $derived(
    Object.values($advancedColors).filter((c): c is AdvancedColor => c.type === "translucent")
  );
  let unlockedCount = $derived(translucentList.filter((c: AdvancedColor) => c.unlocked).length);
  let totalTranslucentColors = 5;
  let nextToUnlock = $derived(translucentList.find((c: AdvancedColor) => !c.unlocked) ?? null);
</script>

<div class="h-full flex flex-col justify-center items-center gap-8">
  <div class="text-center">
    <h2 class="text-2xl font-bold uppercase tracking-wider text-cyan-400 glow-text mb-2">
      Translucent Colors
    </h2>
    <div class="text-sm text-cyan-300 opacity-75">
      {unlockedCount}/{totalTranslucentColors} Unlocked
      {#if nextToUnlock}
        • Next: {nextToUnlock.name}
      {/if}
    </div>
  </div>


  <!-- Translucent colors grid -->
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
    {#each translucentList as color}
      <AdvancedColorButton {color} store={advancedColors} />
    {/each}
  </div>

  <!-- Instructions -->
  <div class="text-center mt-8 opacity-60 text-sm space-y-3 max-w-2xl">
    <p class="text-cyan-400 uppercase tracking-wider font-bold text-xs">
      Translucent Color System:
    </p>
    <p>🌈 Create light-bending colors that interact with illumination</p>
    <p>💫 These ethereal colors require significant Lumen energy</p>
    <p>🔮 Combine Monochrome purity with Gem brilliance</p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-xs">
      <div class="bg-indigo-900/20 border border-indigo-400/30 rounded p-3">
        <p class="text-indigo-400 font-bold">🌈 Prism</p>
        <p class="text-gray-300">20R + 20G + 20B + 200☀️</p>
        <p class="text-indigo-300">Splits light into spectrum</p>
      </div>
      <div class="bg-cyan-900/20 border border-cyan-300/30 rounded p-3">
        <p class="text-cyan-300 font-bold">💎 Crystal</p>
        <p class="text-gray-300">2 Ivory + 1 Pearl + 200☀️</p>
        <p class="text-cyan-200">Pure clarity</p>
      </div>
      <div class="bg-fuchsia-900/20 border border-fuchsia-400/30 rounded p-3">
        <p class="text-fuchsia-400 font-bold">🔮 Opal</p>
        <p class="text-gray-300">1 Pearl + 1 Amber + 500☀️</p>
        <p class="text-fuchsia-300">Iridescent fire</p>
      </div>
      <div class="bg-slate-900/30 border border-slate-600/40 rounded p-3">
        <p class="text-slate-400 font-bold">🌑 Shade</p>
        <p class="text-gray-300">1 Onyx + 1 Amethyst + 100☀️</p>
        <p class="text-slate-300">Light absorption</p>
      </div>
      <div class="bg-yellow-900/20 border border-yellow-200/30 rounded p-3 md:col-span-2">
        <p class="text-yellow-200 font-bold">✨ Tint</p>
        <p class="text-gray-300">1 Ivory + 1 Topaz + 100☀️</p>
        <p class="text-yellow-100">Soft luminescence</p>
      </div>
    </div>

    <div class="bg-purple-900/20 border border-purple-500/30 rounded p-3 mt-4">
      <p class="text-purple-400 font-bold">🌟 Next Tier Unlocked!</p>
      <p class="text-gray-300">Get 500 lifetime ⚪ to unlock Celestial Colors!</p>
    </div>
  </div>
</div>
