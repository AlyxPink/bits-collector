import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: { watch: { usePolling: true, interval: 450 }, allowedHosts: ['codex.tailed9b4.ts.net'] },
});
