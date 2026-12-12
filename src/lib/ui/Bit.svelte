<script lang="ts">
	let { lit = 0, pulse = 0 } = $props();
</script>

<div class="sprite" class:charged={lit > 0} style:--lit={lit}>
	{#each Array(19) as _, i}
		<i
			style:--x={((i * 73 + 7) % 97) + '%'}
			style:--y={((i * 47 + 11) % 89) + '%'}
			style:--t={-i * 0.49 + 's'}
			style:--size={3 + (i % 4) + 'px'}
		></i>
	{/each}
	<svg class="bit" viewBox="0 0 140 156" aria-hidden="true">
		{#each ['matrix(1 -.5 1 .5 6 36)', 'matrix(1 .5 0 1.15 5 39)', 'matrix(1 -.5 0 1.15 71 71)'] as face, f}
			<g
				transform={face}
				fill={lit > f ? ['#ff606c', '#55ed92', '#659dff'][f] : ['#ffffff', '#c9cedd', '#83899e'][f]}
			>
				{#each Array(16) as _, i}
					<rect
						x={16 * (i % 4)}
						y={16 * Math.floor(i / 4)}
						width="15"
						height="15"
						opacity={0.88 + 0.12 * Math.cos(i + f + pulse)}
					/>
				{/each}
			</g>
		{/each}
	</svg>
</div>

<style>
	.sprite {
		position: relative;
		width: min(365px, 50vh);
		height: min(220px, 29vh);
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.sprite::before {
		content: '';
		position: absolute;
		inset: -35%;
		background: radial-gradient(closest-side, #c1d9ff12, transparent);
	}
	.bit {
		height: 65%;
		animation: float 5s ease-in-out infinite;
		filter: drop-shadow(0 0 24px #fff2);
	}
	.charged .bit {
		filter: drop-shadow(0 0 24px #6991ff33);
	}
	i {
		position: absolute;
		left: var(--x);
		top: var(--y);
		height: var(--size);
		width: var(--size);
		background: #c9d5f7;
		animation: drift 6s var(--t) infinite ease-in-out;
	}
	.charged i:nth-child(3n) {
		background: #ff6767;
	}
	.charged i:nth-child(3n + 1) {
		background: #62f296;
	}
	.charged i:nth-child(3n + 2) {
		background: #6396ff;
	}
	@keyframes float {
		50% {
			transform: translateY(-9px);
		}
	}
	@keyframes drift {
		0%,
		100% {
			opacity: 0;
		}
		50% {
			opacity: 0.6;
			transform: translateY(-16px);
		}
	}
</style>
