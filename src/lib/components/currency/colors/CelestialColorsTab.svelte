<script lang="ts">
  import { advancedColors } from "$lib/currency/implementations/AdvancedColorsCurrency";
  import AdvancedColorButton from "$lib/components/currency/pixels/AdvancedColorButton.svelte";

  // Subscribe to the store to get reactive updates
  let celestialList = $derived(
    Object.values($advancedColors).filter(c => c.type === "celestial")
  );
  let unlockedCount = $derived(celestialList.filter(c => c.unlocked).length);
  let totalCelestialColors = 6;
  let nextToUnlock = $derived(celestialList.find(c => !c.unlocked) ?? null);
</script>

<div class="h-full flex flex-col justify-center items-center gap-8">
  <div class="text-center">
    <h2 class="text-2xl font-bold uppercase tracking-wider text-yellow-300 glow-text mb-2">
      Celestial Colors
    </h2>
    <div class="text-sm text-yellow-200 opacity-75">
      {unlockedCount}/{totalCelestialColors} Unlocked
      {#if nextToUnlock}
        • Next: {nextToUnlock.name}
      {/if}
    </div>
  </div>

  <!-- Celestial colors grid -->
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl">
    {#each celestialList as color}
      <AdvancedColorButton {color} store={advancedColors} />
    {/each}
  </div>

  <!-- Instructions -->
  <div class="text-center mt-8 opacity-60 text-sm space-y-3 max-w-2xl">
    <p class="text-yellow-300 uppercase tracking-wider font-bold text-xs">
      Celestial Color System:
    </p>
    <p>✨ The ultimate tier - harness cosmic light phenomena</p>
    <p>🌟 Requires mastery of all previous color tiers</p>
    <p>🌌 These colors represent the pinnacle of chromatic achievement</p>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4 text-xs">
      <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3">
        <p class="text-yellow-400 font-bold">☀️ Sol</p>
        <p class="text-gray-300">2 Gold + 1 Amber + 500☀️</p>
        <p class="text-yellow-300">Solar radiance</p>
      </div>
      <div class="bg-blue-900/20 border border-blue-500/30 rounded p-3">
        <p class="text-blue-200 font-bold">🌙 Luna</p>
        <p class="text-gray-300">2 Silver + 1 Amethyst + 500☀️</p>
        <p class="text-indigo-300">Lunar glow</p>
      </div>
      <div class="bg-purple-900/20 border border-purple-500/30 rounded p-3">
        <p class="text-purple-400 font-bold">⭐ Nova</p>
        <p class="text-gray-300">1 each Pure + 1 Chrome + 1000☀️</p>
        <p class="text-pink-300">Stellar explosion</p>
      </div>
      <div class="bg-green-900/20 border border-green-500/30 rounded p-3">
        <p class="text-green-400 font-bold">🌈 Aurora</p>
        <p class="text-gray-300">1 Topaz + 1 Jade + 1 Garnet + 1000☀️</p>
        <p class="text-teal-300">Northern lights</p>
      </div>
      <div class="bg-gray-900/20 border border-gray-500/30 rounded p-3">
        <p class="text-gray-300 font-bold">🌑 Eclipse</p>
        <p class="text-gray-300">1 Gold + 1 Onyx + 1500☀️</p>
        <p class="text-amber-300">Shadow and light</p>
      </div>
      <div class="bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20 border border-yellow-500/30 rounded p-3">
        <p class="text-yellow-200 font-bold">🌟 Stellar</p>
        <p class="text-gray-300">1 Platinum + 1 Pearl + 1 Amber + 1 Amethyst + 1 Jade + 2000☀️</p>
        <p class="text-rainbow-gradient">Ultimate</p>
      </div>
    </div>

    <div class="bg-yellow-900/20 border border-yellow-500/30 rounded p-3 mt-4">
      <p class="text-yellow-300 font-bold">🏆 Stellar is the ultimate color - the culmination of all light!</p>
    </div>
  </div>
</div>
