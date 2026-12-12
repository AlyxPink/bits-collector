<script lang="ts">
	import '../app.css';
	import '@fontsource-variable/space-grotesk/index.css';
	import '@fontsource/ibm-plex-mono/latin-500.css';
	let { children } = $props();
</script>

<svelte:head>
	<title>Bits Collector</title>
	<link rel="icon" href="/bit.svg" />
	<meta name="theme-color" content="#0b0c11" />
	<meta
		name="description"
		content="Collect bits, mix signals and record echoes of past builds in this incremental game."
	/>
</svelte:head>

{@render children()}
