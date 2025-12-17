<script lang="ts">
  import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import AdvancedColorButton from "$lib/components/currency/pixels/AdvancedColorButton.svelte";

  // Subscribe to the store to get reactive updates
  let metallicList = $derived(
    Object.values($advancedColors).filter(c => c.type === "metallic")
  );
  let unlockedCount = $derived(metallicList.filter(c => c.unlocked).length);
  let totalMetallicColors = 6;
  let nextToUnlock = $derived(metallicList.find(c => !c.unlocked) ?? null);
</script>

<div class="h-full flex flex-col justify-center items-center gap-8">
  <div class="text-center">
    <h2 class="text-2xl font-bold uppercase tracking-wider text-yellow-400 glow-text mb-2">
      Metallic Colors
    </h2>
    <div class="text-sm text-yellow-300 opacity-75">
      {unlockedCount}/{totalMetallicColors} Unlocked
      {#if nextToUnlock}
        • Next: {nextToUnlock.name}
      {/if}
    </div>
  </div>


  <!-- Metallic colors grid (2x3 layout) -->
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-3xl">
    {#each metallicList as color}
      <AdvancedColorButton {color} store={advancedColors} />
    {/each}
  </div>

  <!-- Instructions -->
  <div class="text-center mt-8 opacity-60 text-sm space-y-3 max-w-2xl">
    <p class="text-yellow-400 uppercase tracking-wider font-bold text-xs">
      Metallic Color System:
    </p>
    <p>⚡ Forge metals by combining Mixed colors, Monochrome, and Lumen energy</p>
    <p>🔥 Each metal requires light energy (Lumen) to forge</p>
    <p>👑 Platinum and Chrome are the pinnacle of metallic refinement</p>

    {#if nextToUnlock}
      <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3 mt-4">
        <p class="text-yellow-300 font-bold">🚀 Strategic Priority:</p>
        <p class="text-gray-300">Forge {nextToUnlock.name} to expand your metallic collection!</p>
      </div>
    {/if}

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-xs">
      <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3">
        <p class="text-yellow-500 font-bold">💛 Gold</p>
        <p class="text-gray-300">3 Yellow + 1 Ivory + 50☀️</p>
        <p class="text-yellow-400">The classic precious metal</p>
      </div>
      <div class="bg-gray-900/20 border border-gray-300/30 rounded p-3">
        <p class="text-gray-300 font-bold">🤍 Silver</p>
        <p class="text-gray-300">2 Ivory + 1 Pearl + 50☀️</p>
        <p class="text-gray-400">Refined luminous metal</p>
      </div>
      <div class="bg-orange-900/20 border border-orange-600/30 rounded p-3">
        <p class="text-orange-600 font-bold">🧡 Bronze</p>
        <p class="text-gray-300">3 Orange + 1 Ash + 50☀️</p>
        <p class="text-orange-500">Ancient alloy metal</p>
      </div>
      <div class="bg-orange-900/20 border border-orange-400/30 rounded p-3">
        <p class="text-orange-400 font-bold">🟠 Copper</p>
        <p class="text-gray-300">2 Orange + 1 Crimson + 50☀️</p>
        <p class="text-orange-500">Conductive warm metal</p>
      </div>
      <div class="bg-slate-900/20 border border-slate-300/30 rounded p-3">
        <p class="text-slate-300 font-bold">⚪ Chrome</p>
        <p class="text-gray-300">1 Pearl + 1 Slate + 100☀️</p>
        <p class="text-slate-400">Mirror-perfect finish</p>
      </div>
      <div class="bg-slate-900/20 border border-slate-200/30 rounded p-3">
        <p class="text-slate-200 font-bold">🤍 Platinum</p>
        <p class="text-gray-300">2 Pearl + 2 Slate + 200☀️</p>
        <p class="text-slate-300">Ultimate precious metal</p>
      </div>
    </div>

    <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3 mt-3 text-xs">
      <p class="text-yellow-400 font-bold">🌟 Energy Requirement</p>
      <p class="text-gray-300">All metallic forging requires Lumen (☀️) energy</p>
      <p class="text-yellow-300">✨ Higher tier metals demand more light to forge!</p>
    </div>

    <div class="text-xs text-gray-400 mt-4">
      <p>💡 Hint: Get 300 lifetime ⚪ to unlock Translucent Colors!</p>
    </div>
  </div>
</div>
