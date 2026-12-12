<script lang="ts">
	import { onMount, tick } from 'svelte';
	import Activity from 'lucide-svelte/icons/activity';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import CircleHelp from 'lucide-svelte/icons/circle-help';
	import Download from 'lucide-svelte/icons/download';
	import FolderUp from 'lucide-svelte/icons/folder-up';
	import Power from 'lucide-svelte/icons/power';
	import RotateCw from 'lucide-svelte/icons/rotate-cw';
	import Settings2 from 'lucide-svelte/icons/settings-2';
	import Trophy from 'lucide-svelte/icons/trophy';
	import Volume2 from 'lucide-svelte/icons/volume-2';
	import VolumeX from 'lucide-svelte/icons/volume-x';
	import X from 'lucide-svelte/icons/x';
	import Bit from '$lib/ui/Bit.svelte';
	import Panel from '$lib/ui/Panel.svelte';
	import Tree from '$lib/ui/Tree.svelte';
	import ScoreGoal from '$lib/ui/ScoreGoal.svelte';
	import {
		fresh,
		advance,
		awaken,
		rates,
		readyCore,
		collapse,
		canOpen,
		unlock,
		gate,
		recordEcho,
		previewEcho,
		signal,
		BITS_PER_PRIMARY,
	} from '$lib/game/engine';
	import { nodes, primary, mixed, channelGates } from '$lib/game/content';
	import { fmt, live, time } from '$lib/game/format';
	import { KEY, BACKUP, encode, decode } from '$lib/game/save';
	import { experiment } from '$lib/game/insights';
	import { goal, awards, scoreGoal } from '$lib/game/goals';

	let s = $state.raw(fresh());
	let selected = $state(0),
		bulk = $state(true);
	let width = $state(1600),
		height = $state(940);
	const scale = $derived(width < 1000 ? 1 : Math.max(0.78, Math.min(1, width / 1560, height / 925)));
	let dialog: HTMLDialogElement;
	let modal = $state(''),
		message = $state(''),
		error = $state(''),
		muted = $state(false);
	let overwrite = $state(0);
	let rateDelta = $state(0);
	let deltaTimer: ReturnType<typeof setTimeout>;
	function signalChange(before: number) {
		const diff = q.score - before;
		if (Math.abs(diff) < 0.01) return;
		clearTimeout(deltaTimer);
		rateDelta = diff;
		deltaTimer = setTimeout(() => (rateDelta = 0), 1800);
	}
	let clock = 0,
		lastSaved = 0,
		backupAt = 0,
		noticeTimer: ReturnType<typeof setTimeout>;
	let audio: AudioContext | undefined;
	const q = $derived(rates(s));
	const echo = $derived(previewEcho(s));
	const achievements = $derived(awards(s));
	const next = $derived(goal(s, q));
	const objective = $derived(scoreGoal(s));
	const target = $derived(objective.target.toLocaleString('en-US'));
	let victoryPending = $state(false);
	const intro = $derived(s.cores === 0 && !s.resets);
	const running = $derived(s.started);
	const meter = $derived(signal(s));
	const ready = $derived(readyCore(s));
	function sound(i = 0) {
		if (muted || !window.AudioContext) return;
		audio ??= new AudioContext();
		const t = audio.currentTime;
		const wave = audio.createOscillator(),
			gain = audio.createGain();
		wave.frequency.value = 261.63 * 2 ** ([0, 2, 4, 7, 9, 11, 12, 16][i] / 12);
		wave.type = 'sine';
		gain.gain.setValueAtTime(0.06, t);
		gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
		wave.connect(gain);
		gain.connect(audio.destination);
		wave.start();
		wave.stop(t + 0.25);
	}
	function notice(text: string) {
		clearTimeout(noticeTimer);
		message = text;
		noticeTimer = setTimeout(() => (message = ''), 3300);
	}
	function save(forceBackup = false) {
		try {
			const snapshot = encode(s, clock);
			if (forceBackup || clock - backupAt >= 60000) {
				const previous = localStorage.getItem(KEY);
				if (previous) localStorage.setItem(BACKUP, previous);
				backupAt = clock;
			}
			localStorage.setItem(KEY, snapshot);
			lastSaved = clock;
		} catch {
			notice('Storage unavailable. Export your save from Settings.');
		}
	}
	function change(text?: string) {
		const before = q.score;
		s = { ...s };
		if (!intro && !modal) signalChange(before);
		if (text) {
			sound(selected);
			notice(text);
		}
		save();
	}
	function update() {
		const now = Date.now();
		const dt = (now - clock) / 1000;
		clock = now;
		if (!s.started || dt <= 0) return;
		const previous = s.discoveries.slice();
		const wasComplete = s.completed;
		advance(s, dt);
		const found = s.discoveries.findIndex((value, i) => value && !previous[i]);
		s = { ...s };
		if (!wasComplete && s.completed) {
			victoryPending = true;
			save();
			sound(7);
		} else if (found !== -1) {
			notice(nodes[found].name + ' discovered · ' + experiment(s, q, found)?.reward + '.');
			sound(found);
		}
		if (now - lastSaved >= 5000) save();
	}
	// If another dialog is open, celebrate when the player closes it.
	$effect(() => {
		if (victoryPending && !modal) {
			victoryPending = false;
			if (s.completed) show('First Light complete');
		}
	});
	// Only the display cadence depends on refresh rate. Elapsed wall time
	// also covers suspended frames, including a return from another tab.
	$effect(() => {
		if (!running) return;
		let frame: number;
		function draw() {
			update();
			frame = requestAnimationFrame(draw);
		}
		frame = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(frame);
	});
	onMount(() => {
		clock = backupAt = lastSaved = Date.now();
		try {
			muted = localStorage.getItem(KEY + ':sound') === 'off';
			const text = localStorage.getItem(KEY);
			if (text) {
				const loaded = decode(text, clock);
				s = loaded.game;
				victoryPending = loaded.wonOffline;
				const previous = Number(sessionStorage.getItem(KEY + ':node'));
				if (s.open[previous]) selected = previous;
				if (loaded.elapsed >= 10)
					notice('Welcome back · ' + time(loaded.elapsed) + ' of production restored.');
			}
		} catch {
			try {
				const loaded = decode(localStorage.getItem(BACKUP) ?? '', clock);
				s = loaded.game;
				victoryPending = loaded.wonOffline;
				notice('Loaded your backup save.');
			} catch {
				notice('Could not read the previous save.');
			}
		}
		const flush = () => {
			update();
			if (s.started) save();
		};
		window.addEventListener('pagehide', flush);
		document.addEventListener('visibilitychange', flush);
		return () => {
			flush();
			clearTimeout(noticeTimer);
			clearTimeout(deltaTimer);
			window.removeEventListener('pagehide', flush);
			document.removeEventListener('visibilitychange', flush);
			audio?.close();
		};
	});
	async function show(name: string) {
		modal = name;
		error = '';
		overwrite = 0;
		await tick();
		if (!dialog.open) dialog.showModal();
	}
	function close() {
		dialog.close();
	}
	function pick(id: number) {
		if (!s.open[id]) {
			if (!canOpen(s, id)) {
				notice(
					nodes[id].kind +
						' costs ' +
						fmt(gate(s, id)) +
						' bits. Opening it resets your bits and keeps other resources.',
				);
				return;
			}
			unlock(s, id);
			selected = id;
			change(
				nodes[id].name +
					' online. ' +
					(primary.filter((k) => s.open[k]).length === 1 && id <= 3
						? 'Core collection is now automatic.'
						: nodes[id].kind + ' unlocked.'),
			);
		} else if (id !== selected) sound(id);
		selected = id;
		try {
			sessionStorage.setItem(KEY + ':node', String(id));
		} catch {}
	}
	function start() {
		if (!s.started) {
			clock = Date.now();
			awaken(s);
			change('Signal online. Your first core forms at 8 bits.');
		} else if (collapse(s)) {
			change('Cores collected. Buy a Clock to speed up the next cycle.');
		}
	}
	function prestige() {
		if (!recordEcho(s, overwrite || undefined)) return;
		selected = 7;
		rateDelta = 0;
		change('Echo ' + s.resets + ' recorded. Your previous signal is playing.');
		show('Recorded');
	}
	function shortcut(e: KeyboardEvent) {
		if (
			dialog?.open ||
			e.ctrlKey ||
			e.metaKey ||
			e.altKey ||
			e.repeat ||
			(e.target instanceof HTMLInputElement && e.target.type !== 'range')
		)
			return;
		const key = e.key.toLowerCase();
		if (intro && key === ' ') {
			e.preventDefault();
			start();
			return;
		}
		if (key === '?') show('How to play');
		if (intro) return;
		const id = '0rgbycme'.indexOf(key);
		if (id !== -1 && s.open[id]) pick(id);
		if (key === 'p' && collapse(s)) change('Signal collapsed.');
	}
	function download() {
		const link = document.createElement('a');
		link.download = 'bits-collector-' + Date.now() + '.json';
		link.href = URL.createObjectURL(new Blob([encode(s, clock)], { type: 'application/json' }));
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}
	function restore(text: string) {
		try {
			const result = decode(text);
			if (!confirm('Replace your current run with this save?')) return;
			s = result.game;
			victoryPending = result.wonOffline;
			selected = 0;
			clock = Date.now();
			save(true);
			close();
			notice('Save restored.');
		} catch {
			error = 'Could not load this save. Your current game is unchanged.';
		}
	}
</script>

<svelte:window bind:innerWidth={width} bind:innerHeight={height} onkeydown={shortcut} />
<div class="app" style:--scale={scale}>
	<header>
		<div class="header-left">
			<div class="logo">
				<svg viewBox="0 0 32 32" width="26" aria-hidden="true">
					<path fill={s.open[1] ? nodes[1].color : '#a9abb3'} d="M1 8 16 0 31 8 16 16Z" />
					<path fill={s.open[2] ? nodes[2].color : '#f5f6fb'} d="M1 9 15.5 17 15.5 32 1 24Z" />
					<path fill={s.open[3] ? nodes[3].color : '#c6cad4'} d="M31 9 16.5 17 16.5 32 31 24Z" />
				</svg>Bits Collector
			</div>
			{#if !intro}
				<button class="score" onclick={() => pick(0)}>
					<strong>{live(s.bits)} Bits</strong><small>
						+{fmt(q.score)}/s
						{#if rateDelta}<span class="delta" class:negative={rateDelta < 0}>
								{rateDelta > 0 ? ' +' : ' '}{fmt(rateDelta)}/s
							</span>{/if}
					</small>
				</button>
			{/if}
		</div>
		<ScoreGoal goal={objective} white={q.white} />
		<div class="header-right">
			{#if !intro}
				<div class="wallet">
					{#each [...primary, ...mixed] as i}
						{#if s.open[i]}
							<button title={nodes[i].name} style:--tone={nodes[i].color} onclick={() => pick(i)}>
								<b>{nodes[i].mark}</b>{live(s.bank[i])}
							</button>
						{/if}
					{/each}
				</div>
			{/if}
			<span class="spacer"></span>
			<nav>
				<button aria-label="How to play" title="How to play" onclick={() => show('How to play')}>
					<CircleHelp size={20} />
				</button>
				{#if !intro}
					<button aria-label="Statistics" title="Statistics" onclick={() => show('Statistics')}>
						<Activity size={20} />
					</button>
					<button aria-label="Achievements" title="Achievements" onclick={() => show('Achievements')}>
						<Trophy size={19} />
					</button>
				{/if}
				<button
					aria-label={muted ? 'Enable sound' : 'Mute sound'}
					onclick={() => {
						muted = !muted;
						sound();
						try {
							localStorage.setItem(KEY + ':sound', muted ? 'off' : 'on');
						} catch {}
					}}
				>
					{#if muted}<VolumeX size={20} />{:else}<Volume2 size={20} />{/if}
				</button>
				<button aria-label="Settings" title="Settings" onclick={() => show('Settings')}>
					<Settings2 size={20} />
				</button>
			</nav>
		</div>
	</header>
	{#if intro}
		<main class="intro dots">
			<Bit pulse={Math.floor(s.time / 2)} />
			<h1>{s.started ? live(s.bits) + ' Bits' : '1 Bit'}</h1>
			{#if !s.started}
				<p>A single bit. No signal yet.</p>
				<button class="primary collect" onclick={start}><Power size={19} /> Ignite <kbd>Space</kbd></button>
			{:else}
				<p>+1 bit/s</p>
				<div class="first">
					<div class="meter">
						<div style:transform-origin="left" style:transform={'scaleX(' + meter.progress + ')'}></div>
					</div>
					<div class="line muted"><span>Next core</span><span>{fmt(meter.to)} bits</span></div>
					<button class="primary collect" disabled={!ready} onclick={start}>
						<RotateCw size={18} />{ready
							? 'Reset for +' + fmt(ready) + (ready === 1 ? ' core' : ' cores')
							: 'Forming a core…'}
					</button>
				</div>
			{/if}
		</main>
	{:else}
		<main class="workspace">
			<Tree {s} {q} {selected} {pick} />
			<Panel {s} {q} id={selected} {change} record={() => show('Record echo')} bind:bulk />
		</main>
	{/if}
	<footer>
		<span class="lamp" style:color={nodes[selected].color}></span>
		{#if message}<span role="status">{message}</span>
		{:else if !intro && s.open[next.id]}<button class="target" onclick={() => pick(next.id)}>
				{next.label}<ChevronRight size={14} />
			</button>
		{:else}<span>{next.label}</span>{/if}
		<span class="spacer"></span>
		<small>{intro ? 'FIRST LIGHT' : time(s.time)}</small>
	</footer>
</div>

<dialog style:--scale={scale} bind:this={dialog} onclose={() => (modal = '')}>
	<div class="line">
		<h2>{modal}</h2>
		<button class="close" aria-label="Close" onclick={close}><X size={19} /></button>
	</div>
	{#if modal === 'Record echo'}
		<p>
			Your new echo replays {fmt(q.playback * 100)}% of your average RGB production over the last 30 seconds.
			Previous echoes are excluded.
		</p>
		<div class="line">
			{#each echo.native as v, i}<b style:--tone={nodes[i + 1].color}>
					{nodes[i + 1].mark} +{fmt(v * q.playback)}/s
				</b>{/each}
		</div>
		<p>
			<strong>White light</strong> pairs one recorded color with the other two live colors. A strong red
			recording rewards building up green and blue next. White light earns shared lumens.
		</p>
		<p><strong>Reset</strong> bits, cores, all six color stocks, generators and credits.</p>
		<p>
			<strong>Keep</strong> all channels, prisms, upgrades, discoveries, milestones, automation, deck modules and retained
			recordings.
		</p>
		{#if s.loops.length >= 3}
			<p>Choose a recording to replace. Rates show its contribution at current playback.</p>
			<div class="line">
				{#each s.loops as loop}<button
						class="chip"
						class:on={overwrite === loop.id}
						aria-pressed={overwrite === loop.id}
						onclick={() => (overwrite = loop.id)}
					>
						Echo {loop.id}
						{#each loop.native as v, i}<b style:color={nodes[i + 1].color}>
								{nodes[i + 1].mark}
								{fmt(v * q.playback)}
							</b>{/each}
					</button>{/each}
			</div>
		{/if}
		<button
			class="primary wide"
			disabled={!echo.ready || (s.loops.length >= 3 && !overwrite)}
			onclick={prestige}
		>
			Reset & record · +{fmt(echo.shards)}
			{echo.shards === 1 ? 'shard' : 'shards'}
		</button>
	{:else if modal === 'Recorded'}
		<svg
			class="echo-art"
			viewBox="0 0 29 15"
			role="img"
			aria-label="Two pixel signals overlap"
			shape-rendering="crispEdges"
		>
			{#each [0, 1] as i}
				<g transform={'translate(' + (i * 11 + 3) + ' 1)'} opacity={i ? 1 : 0.6}>
					<path
						fill={i ? '#c6acff' : '#54eccf'}
						d="M3 0H9V1H11V3H12V12H10V11H8V13H6V11H4V12H2V11H0V3H1V1H3Z"
					/>
					<path fill="#13141a" d="M3 4H5V7H3ZM7 4H9V7H7Z" />
				</g>
			{/each}
		</svg>
		<h3>Echo {s.resets} is playing.</h3>
		<p>
			Your strongest combination uses <strong>{nodes[q.whiteSource].name} playback</strong>.
			Grow live <strong>{nodes[q.whiteLimit].name}</strong> to increase white light.
			Spend shards here to improve your recordings. Each lumen earned from white light buys one
			permanent upgrade in Collection or a color. All seven nodes share that budget.
		</p>
		<p>Last run {time(s.loops[0].duration)} · Best {time(s.fast)}</p>
		<button
			class="wide primary"
			onclick={() => {
				close();
				pick(7);
			}}
		>
			Continue <ArrowRight size={16} />
		</button>
	{:else if modal === 'First Light complete'}
		<svg class="white-light" viewBox="0 0 300 92" aria-hidden="true">
			<g fill="none" stroke-width="2">
				{#each primary as i}
					<path stroke={nodes[i].color} d={'M0 ' + (46 + (i - 2) * 31) + ' H70 L132 46'} />
				{/each}
				<path stroke="white" d="M168 46 H300" />
			</g>
			<g fill="white" stroke="#12141d" stroke-width="2">
				<path d="M150 18 178 32 150 46 122 32Z" />
				<path d="M122 32 150 46 150 76 122 62Z" />
				<path d="M150 46 178 32 178 62 150 76Z" />
			</g>
		</svg>
		<p>
			You reached <strong>{target} bits</strong> in a single run with an echo playing.
			Your live colors and a recording created white light.
		</p>
		<p>Keep your progress, experiment with recordings and see how far your signal can go.</p>
		<button class="wide primary" onclick={close}>Continue in free play <ArrowRight size={16} /></button>
	{:else if modal === 'Statistics'}
		<div class="line">Time online & away <b>{time(s.time)}</b></div>
		<div class="line">Lifetime bits <b>{fmt(s.lifetime)}</b></div>
		<div class="line">Best signal <b>{fmt(s.best)}</b></div>
		<div class="line">Clock <b>+{fmt(q.clockRate)}/s</b></div>
		{#each primary as i}
			<div class="line" style:--tone={nodes[i].color}>
				{nodes[i].name} · {fmt(q.native[i - 1])} live + {fmt(q.echoes[i - 1])} echo
				<b>+{fmt(q.gross[i - 1] * BITS_PER_PRIMARY)} bits/s</b>
			</div>
		{/each}
		<div class="line">Bits from mixes <b>+{fmt(q.mixScore)}/s</b></div>
		{#if s.resets}
			<div class="line">White light <b>+{fmt(q.white)}/s</b></div>
		{/if}
		{#if s.owned[0][2]}<div class="line">Color match <b>+{fmt(q.match)}/s</b></div>{/if}
		<div class="line">Collapses / echoes <b>{s.collapses} / {s.resets}</b></div>
		{#if s.resets}<div class="line">First echo <b>{time(s.firstEcho)}</b></div>{/if}
	{:else if modal === 'Achievements'}
		<p>{achievements.filter((a) => a[2]).length} / {achievements.length} discovered</p>
		<div class="badges">
			{#each achievements as [name, desc, done]}<div class:done>
					<h3>{done ? '✓ ' : ''}{name}</h3>
					<span>{desc}</span>
				</div>{/each}
		</div>
	{:else if modal === 'Settings'}
		<p>First Light · Stage 01</p>
		<p>
			Saved in this browser every five seconds and after each action. Progress continues for up to eight hours
			away.
		</p>
		<button class="wide" onclick={download}><Download size={17} />Export save</button>
		<label class="file">
			<FolderUp size={17} />Import save<input
				type="file"
				accept=".json"
				onchange={async (e) => {
					const input = e.currentTarget;
					const f = input.files?.[0];
					if (f && f.size <= 100000) restore(await f.text());
					else error = 'Select a valid save.';
					input.value = '';
				}}
			/>
		</label>
		<button class="wide" onclick={() => restore(localStorage.getItem(BACKUP) ?? '')}>
			Restore local backup
		</button>
		<button class="wide danger" onclick={() => show('Erase run?')}>Start over</button>
		{#if error}<p class="danger">{error}</p>{/if}
	{:else if modal === 'Erase run?'}
		<p>
			This clears your First Light progress including echoes. Other games and older prototypes are untouched.
		</p>
		<button
			class="wide danger"
			onclick={() => {
				s = fresh();
				clock = Date.now();
				save(true);
				selected = 0;
				close();
				notice('New signal.');
			}}
		>
			Erase progress
		</button>
		<button class="wide" onclick={close}>Cancel</button>
	{:else if modal === 'How to play'}
		<p>
			<strong>Reach {target} bits in one run with an echo playing.</strong> Each segment marks a
			tenfold increase. A reset clears the bar. Once you finish First Light, free play stays unlocked.
		</p>
		<p>
			<strong>Ignite once.</strong> Bits accumulate on their own. Reset bits to collect cores. Waiting longer can
			earn more at once. The first 8 bits earn a core. At 32 bits the reward doubles, at 72 it triples. Buy a Clock
			for 1 core to speed up the next cycle.
		</p>
		<p>
			<strong>Choose your order.</strong> Save {fmt(channelGates[0])} bits for your first primary. Opening a color
			or mix resets bits to zero and raises the price of the others in its row. You keep all other resources. Your
			first color automates core collection.
		</p>
		<p>
			<strong>Save or spend.</strong> Compound interest boosts the Clock or one live primary.
			Switch its target in Collection. Spending cores weakens that bonus.
			After your first color, you can reset bits in Collection for permanent prisms.
		</p>
		<p>
			<strong>Follow the signal.</strong> Each unit of RGB adds {BITS_PER_PRIMARY} bits, even when routed to a mix.
			A mix diverts some of its two inputs and adds {s.discoveries[4] ? 9 : 3} bits per unit produced. Adjust the
			shares together. All three mixes share cooling. Efficiency falls to 50% when total load equals
			cooling. Lower Red heat or trade Cyan yield for more cooling. Afterimage boosts the third color by twice
			the input share multiplied by efficiency.
		</p>
		<p>
			<strong>Record an echo.</strong> Produce enough of all three mixes to replay your last 30 seconds
			of live RGB in a new run. White light adds bits/s by multiplying one replayed color by the weaker
			of the two other live colors. The strongest of the three combinations wins automatically.
			White light accumulates across runs. Earn lumens to choose permanent upgrades across all colors
			and Collection. The first three cost 1e12, 1e14 and 1e16 total white light.
		</p>
		<small>0 Collection · R G B Y C M Channels · E Echoes · P Collapse · ? Help</small>
	{/if}
</dialog>

<style>
	.white-light {
		height: 92px;
		filter: drop-shadow(0 0 10px #dceaff55);
	}
	.white-light path[stroke] {
		stroke-dasharray: 150;
		animation: converge 700ms ease-out both;
	}
	.white-light path[stroke='white'] {
		animation-delay: 600ms;
	}
	@keyframes converge {
		from {
			stroke-dashoffset: 150;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	.header-left,
	.header-right {
		display: contents;
	}
	@media (min-width: 781px) {
		header {
			display: grid;
			grid-template-columns: 1fr auto 1fr;
		}
		.header-left,
		.header-right {
			display: flex;
			align-items: center;
			gap: inherit;
		}
		.header-right {
			justify-content: flex-end;
		}
	}
	@media (min-width: 781px) and (max-width: 999px) {
		.header-left .logo {
			font-size: 0;
			gap: 0;
		}
	}
	@media (min-width: 1081px) and (max-width: 2440px) {
		.wallet {
			display: grid;
			grid-template-columns: repeat(3, auto);
			row-gap: 0;
		}
		.wallet button {
			padding-block: 4px;
			font-size: 13px;
		}
	}
	.intro h1,
	.score strong {
		font-variant-numeric: tabular-nums;
	}
	.score {
		justify-content: start;
		min-width: 178px;
	}
	.wallet button {
		min-width: calc(10ch + 25px);
		justify-content: space-between;
	}
	@media (max-width: 780px) {
		.score {
			justify-content: center;
		}
	}
</style>
