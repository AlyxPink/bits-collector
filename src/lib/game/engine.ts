import Decimal from 'break_eternity.js';
import {
	nodes,
	pairs,
	mixed,
	primary,
	machines,
	upgrades,
	milestones,
	channelGates,
	mixerGates,
	prisms,
	lightThresholds,
} from './content';

const vector = () => nodes.map(() => 0);
const rgb = () => [0, 0, 0];
export const WINDOW = 30;
export const BITS_PER_PRIMARY = 8;
export const GOAL = 1.5e9;
export const STAGE_GOAL = 1e17;
export type Loop = { id: number; native: number[]; duration: number };
export function fresh() {
	return {
		started: false,
		bits: new Decimal(1),
		lifetime: new Decimal(0),
		best: new Decimal(0),
		time: 0,
		run: 0,
		fraction: 0,
		collapses: 0,
		prisms: 0,
		lens: 0,
		completed: false,
		light: 0,
		cores: 0,
		open: nodes.map((_, i) => i === 0),
		bank: vector(),
		made: vector(),
		levels: machines.map((row) => row.map(() => 0)),
		peak: vector(),
		auto: vector().map(() => false),
		owned: upgrades.map((row) => row.map(() => false)),
		drive: 100,
		split: false,
		size: 1,
		loan: 0,
		dict: 0,
		cache: 0,
		local: false,
		pending: 0,
		credit: 0,
		route: [20, 20, 20],
		target: 1,
		recycle: 50,
		record: false,
		samples: [] as number[][],
		partial: rgb(),
		loops: [] as Loop[],
		active: [] as number[],
		resets: 0,
		firstEcho: 0,
		fast: 0,
		lent: false,
		discoveries: vector().map(() => false),
	};
}
export type Game = ReturnType<typeof fresh>;
export const count = (s: Game, ids: number[]) => ids.filter((i) => s.open[i]).length;
export function badge(s: Game, id: number) {
	return milestones[id].filter((value) => s.peak[id] >= value).length;
}
// Opening a primary automates the original reset. Each new record pays
// only its incremental difference, even when a purchase resets the signal.
export const FIRST_CORE = 8;
export function coreFactor(s: Game) {
	return (1 + count(s, primary)) * (s.discoveries[3] ? 2 : 1);
}
export function readyCore(s: Game) {
	const gross = Math.floor(s.bits.div(FIRST_CORE).sqrt().toNumber() + 1e-10) * coreFactor(s);
	return count(s, primary) ? Math.max(0, gross - s.cores) : gross;
}
export function nextCore(s: Game) {
	const reached = count(s, primary) ? s.cores + readyCore(s) : readyCore(s);
	return FIRST_CORE * (Math.floor(reached / coreFactor(s)) + 1) ** 2;
}
// Manual resets measure the distance between two consecutive payouts.
// Automation makes those cycles too short to follow, so track the next
// branch instead. Past the last branch, mark each new order of magnitude.
export function signal(s: Game) {
	const bits = s.bits.toNumber();
	let from = 0,
		to: number;
	if (!count(s, primary)) {
		const paid = readyCore(s);
		from = FIRST_CORE * paid ** 2;
		to = FIRST_CORE * (paid + 1) ** 2;
	} else {
		const next = [...primary, ...mixed].find((i) => !s.open[i]);
		if (next) to = gate(s, next);
		else {
			to = 10 ** Math.max(1, Math.floor(Math.log10(bits)) + 1);
			if (to > 10) from = to / 10;
		}
	}
	return { from, to, progress: Math.max(0, Math.min(1, (bits - from) / (to - from))) };
}

export function awaken(s: Game) {
	if (s.started) return false;
	s.started = true;
	s.bits = new Decimal(0);
	return true;
}
function harvest(s: Game, amount: number) {
	s.cores += amount;
	s.bank[0] += amount;
	s.made[0] += amount;
}
export function collapse(s: Game) {
	const reward = readyCore(s);
	if (!s.started || !reward || count(s, primary) > 0) return false;
	harvest(s, reward);
	s.collapses++;
	s.bits = new Decimal(0);
	return true;
}
// Unlike opening a branch, refracting is optional. Rebuilding the same
// signal cannot pay out the same cores again.
export function refract(s: Game) {
	const prism = prisms[s.prisms];
	if (!s.started || !count(s, primary) || !prism || s.bits.lt(prism.cost)) return false;
	harvest(s, readyCore(s));
	s.bits = new Decimal(0);
	s.prisms++;
	return true;
}
export function gate(s: Game, id: number) {
	if (primary.includes(id)) return channelGates[count(s, primary)] ?? 0;
	if (mixed.includes(id)) return mixerGates[count(s, mixed)] ?? 0;
	return 0;
}
export function canOpen(s: Game, id: number) {
	if (!s.started || !s.collapses || s.open[id] || s.bits.lt(gate(s, id) * (1 - 1e-12))) return false;
	if (primary.includes(id)) return true;
	return mixed.includes(id) && count(s, primary) === 3;
}
export function unlock(s: Game, id: number) {
	if (!canOpen(s, id)) return false;
	harvest(s, readyCore(s));
	s.bits = new Decimal(0);
	s.open[id] = true;
	if (count(s, mixed) === 3) s.open[7] = true;
	return true;
}
export function choose(n: number, k: number) {
	if (k < 1 || k > n) return 0;
	let c = 1;
	for (let i = 1; i <= Math.min(k, n - k); i++) c = (c * (n - i + 1)) / i;
	return Math.round(c);
}
export function green(s: Game, n: number, k: number, heat: number) {
	const u = s.owned[2];
	const sizes = new Set([k]);
	if (u[0]) sizes.add(1);
	if (u[3]) sizes.add(k - 1);
	if (u[5]) sizes.add(n - k);
	let value = 0;
	for (const size of sizes) {
		if (size < 1) continue;
		const bonus = 1 + (size - 1) * (0.08 * s.levels[2][2] + (u[2] ? heat : 0));
		const combinations = choose(n, size);
		const effective = combinations <= 20 ? combinations : 20 * (1 + Math.log(combinations / 20));
		value += 0.1 * effective * bonus * (u[1] && size % 2 === 0 ? 2 : 1);
	}
	return value;
}
export function memory(
	slots: number,
	d: number,
	codec: number,
	inline: boolean,
	sparse: boolean,
	local: boolean,
) {
	const data = slots - d + (inline && d > 0 ? 1 : 0);
	const index = d + (sparse ? Math.floor(data / 4) : 0);
	const entries = local ? Math.min(4, 2 + index) : index;
	return { data, reads: data * (1 + Math.sqrt(entries * (1 + codec))) };
}
export function lend(s: Game, amount: number) {
	const max = 2 + s.levels[2][0] + (s.owned[7][2] ? 2 : 0);
	if (!s.open[2] || !s.open[3] || !Number.isInteger(amount) || amount < 0 || amount > max) return;
	s.loan = amount;
	s.lent ||= amount > 0;
}

export function rates(s: Game) {
	const [base, r, g, b, y, c, m, e] = s.owned;
	const [clock, red, gr, bl, ye, cy, ma, deck] = s.levels;
	const primaries = count(s, primary);
	const badges = nodes.map((_, i) => badge(s, i));
	const badgeCount = badges.reduce((a, v) => a + v, 0);
	const sockets = ye[0],
		coils = cy[0],
		harmonics = ma[0] + (c[3] ? Math.floor(coils / 4) : 0);
	const brass = 0.18 * sockets * (1 + ye[1] * 0.12);
	const resonance = 1 + 0.08 * harmonics * (1 + ma[1] * 0.15);
	const live = s.record && !m[5] ? 1 : resonance;
	const interest = (1 + Math.log10(1 + s.bank[0])) *
		(s.prisms >= 2 ? 1 + 0.25 * s.discoveries.filter(Boolean).length : 1);
	const lens = (id: number) => base[1] && s.lens === id ? interest : 1;
	const emitters = 1 + red[0] + (e[1] ? 8 : 0);
	const peak = 1 + 0.025 * Math.min(red[1], r[0] ? 36 : 12);
	const p = s.drive / 100,
		x = p / peak;
	const split = r[4] && s.split ? 0.5 : 0;
	const heat = s.open[1] ? ((1 - split) * x * x) / (1 + x * x) + split * 0.5 : 0;
	// Each mixer draws from its own pair but heats the same loop. Above
	// capacity, opening another valve can reduce even its own throughput.
	const load = mixed.reduce((sum, id) => sum + (s.open[id] ? s.route[id - 4] : 0), 0);
	const recovery = s.open[5] ? (0.2 + cy[1] * 0.04) * s.recycle / 100 : 0;
	const cooling = (39 - 24 * heat + 55 * recovery) * (c[5] ? 1.5 : 1);
	const efficiency = 1 / (1 + (load / cooling) ** 3);
	const cyanYield = 2 - 1.8 * (s.recycle / 100) ** 2;
	// Yellow feeds Blue, Cyan feeds Red and Magenta feeds Green.
	const afterimage = primary.map((i) => {
		const mix = [5, 6, 4][i - 1];
		return s.prisms >= 4 && s.open[mix] ? 1 + efficiency * s.route[mix - 4] / 50 : 1;
	});
	const boost =
		(s.prisms >= 1 ? 2 : 1) *
		(s.discoveries[2] ? 1 + 0.06 * (gr[0] + 3 + (e[2] ? 2 : 0)) : 1) *
		(1 + 0.12 * clock[1]) *
		(1 + 0.25 * deck[1]) *
		live *
		(base[3] ? 1 + badgeCount * 0.05 : 1) *
		(base[4] ? 1 + 0.15 * Math.min(s.resets, 10) : 1);
	const amp = (i: number) =>
		s.open[i] ? boost * lens(i) * afterimage[i - 1] *
			(1 + brass * (s.target === i ? 1 : y[1] ? 0.2 : 0)) * (badges[i] === 3 ? 2 : 1) : 0;

	const redRate =
		amp(1) *
		emitters *
		(((1 - split) * 2 * p) / (1 + x * x) + split * peak) *
		(r[3] ? 1 + red[1] * 0.06 : 1) *
		(g[4] ? 1 + s.loan * 0.15 : 1);

	const cells = 3 + gr[0] + (e[2] ? 2 : 0);
	const available = cells - s.loan;
	const maxSize = Math.min(available, 2 + gr[1] + (e[2] ? 1 : 0));
	const size = Math.min(s.size, maxSize);
	const greenAmp = amp(2) * (r[1] ? 1 + Math.floor(red[0] / 5) * 0.06 : 1) * (c[1] ? 1 + 0.08 * coils : 1);
	const greenRate = greenAmp * green(s, available, size, heat);

	const slots = 6 + 2 * (bl[0] + s.loan + (r[2] ? Math.floor(red[0] / 10) : 0) + (e[3] ? 1 : 0));
	const codec = bl[1];
	const local = b[4] && s.local;
	const capacity = local ? slots - 1 : slots;
	const d = Math.min(s.dict, capacity - (local ? 2 : 1));
	const partition = (n: number, v: number) => memory(n, v, codec, b[0], b[3], local);
	const left = local ? partition(Math.floor(capacity / 2), Math.floor(d / 2)) : partition(capacity, d);
	const right = local ? partition(Math.ceil(capacity / 2), Math.ceil(d / 2)) : { reads: 0, data: 0 };
	const ceiling = 8 * (1 + bl[2] + s.loan + (e[3] ? 1 : 0)) ** 2 + (b[1] ? left.data + right.data : 0);
	const potential = (left.reads + right.reads) * (m[1] ? 1 + 0.05 * harmonics : 1);
	const rawBlue = Math.min(ceiling, potential) * amp(3);
	const free = b[5] ? Math.max(0, potential - ceiling) * amp(3) : 0;
	const speed = c[2] ? 2 : 1;
	const processing = b[2] && s.pending > 0 && !free ? (rawBlue * s.cache) / 100 : 0;
	const blueRate = rawBlue - processing;
	const native = [redRate, greenRate, blueRate];
	const playback = 0.08 + 0.02 * deck[0];
	const echoes = rgb().map((_, i) =>
		s.loops.reduce((v, loop) => v + (s.active.includes(loop.id) ? loop.native[i] * playback : 0), 0),
	);
	if (e[4]) echoes[echoes.indexOf(Math.min(...echoes))] *= 2;
	const gross = native.map((v, i) => v + echoes[i]);
	const flow = [0, ...gross, 0, 0, 0, 0];
	const mixedAmp =
		(s.discoveries[6] ? 2 : 1) *
		(r[5] ? 1 + heat * 0.5 : 1) *
		(m[4] ? live : 1) *
		(e[5] ? 3 : 1) *
		efficiency;
	const yieldMix = [
		(y[0] ? 2 : 1) *
			(base[5] ? 2 ** Math.min(3, Math.floor(clock[0] / 10)) : 1) *
			(y[4] ? 1 + heat * 2 : 1) *
			(m[2] ? 1 + harmonics * 0.12 : 1),
		(c[0] ? 2 : 1) *
			(1 + 0.22 * coils) *
			(y[2] ? 1 + sockets * 0.1 : 1) *
			(m[3] ? 1 + ma[1] * 0.25 : 1) *
			cyanYield,
		(m[0] ? 2 : 1) * (y[3] && sockets >= 5 ? 2 : 1),
	];
	const feeds = pairs.map(([a, b], i) => {
		const amount = s.open[i + 4] ? (Math.min(gross[a - 1], gross[b - 1]) * s.route[i]) / 100 : 0;
		const recovered = i === 1 ? recovery : 0;
		flow[a] -= amount * (1 - recovered - (s.discoveries[5] ? 0.1 : 0) - (i === 0 && c[4] ? 0.1 : 0));
		flow[b] -= amount * (1 - recovered - (s.discoveries[5] ? 0.1 : 0));
		flow[i + 4] = amount * yieldMix[i] * mixedAmp * (badges[i + 4] === 3 ? 2 : 1);
		return amount;
	});
	// Momentum previews the next permanent doubling while filling each RGB gate.
	const target = channelGates[primaries];
	const charge = target ? Math.min(1, s.bits.toNumber() / target) : 0;
	const multiple = base[0] ? 3 * 2 ** primaries : 1;
	const momentum = multiple * (base[0] ? 1 + charge : 1);
	const baseClock =
		(1 + clock[0] * 2) *
		multiple *
		(s.discoveries[1] ? 1 + 2 * heat : 1) *
		lens(0) *
		(badges[0] === 3 ? 2 : 1);
	const clockRate = baseClock * (base[0] ? 1 + charge : 1);
	const slope = base[0] && target && charge < 1 ? baseClock / target : 0;
	const mixScore = mixed.reduce((sum, id) => sum + flow[id] * (s.discoveries[4] ? 9 : 3), 0);
	const matchFactor = (s.prisms >= 3 ? 50 : 5) * BITS_PER_PRIMARY;
	const match = base[2] ? matchFactor * Math.min(...gross) : 0;
	// An echo supplies one component of white. Only the two other live
	// channels can complete it. Playback never feeds the recording window.
	let white = 0, whiteSource = 1, whiteLimit = 2;
	for (const source of primary) {
		const a = source % 3 + 1, b = a % 3 + 1;
		const limit = native[a - 1] <= native[b - 1] ? a : b;
		const value = echoes[source - 1] * native[limit - 1];
		if (value > white) {
			white = value;
			whiteSource = source;
			whiteLimit = limit;
		}
	}
	const score = s.started
		? clockRate + BITS_PER_PRIMARY * gross.reduce((sum, v) => sum + v, 0) + match + mixScore + white
		: 0;
	// Live already enters the samples once. Sending both stages to tape
	// instead trades current income for stronger playback.
	const tape = m[5] ? resonance : s.record ? resonance ** 2 : 1;
	const print = tape * (y[5] ? 1 + sockets * 0.01 : 1) * (s.prisms >= 5 ? 2 : 1);
	return {
		load,
		cooling,
		efficiency,
		cyanYield,
		white,
		whiteSource,
		whiteLimit,
		afterimage,
		momentum,
		slope,
		target,
		interest,
		data: left.data + right.data,
		badgeCount,
		flow,
		native,
		gross,
		score,
		mixScore,
		match,
		matchFactor,
		heat,
		peak,
		emitters,
		cells,
		available,
		maxSize,
		size,
		greenAmp,
		slots,
		capacity,
		d,
		ceiling,
		potential,
		processing,
		free,
		speed,
		echoes,
		playback,
		brass,
		resonance,
		feeds,
		clockRate,
		print,
	};
}
export type Rates = ReturnType<typeof rates>;
export function discovered(s: Game, q: Rates, i: number) {
	switch (i) {
		case 1:
			return q.emitters >= 8 && q.heat >= 0.7;
		case 2:
			return choose(q.available, q.size) >= 20;
		case 3:
			return Math.min(q.potential, q.ceiling) >= 32 && q.d >= 1;
		case 4:
			return q.brass >= 1;
		case 5:
			return (0.2 + 0.04 * s.levels[5][1]) * s.recycle >= 40;
		case 6:
			return (s.record || s.owned[6][5]) && q.resonance >= 2;
		default:
			return false;
	}
}

export function cost(s: Game, id: number, k: number, offset = 0) {
	const [, , base, growth, limit] = machines[id][k];
	const level = s.levels[id][k] + offset;
	if (id === 1 && k === 1 && !s.owned[1][0] && level >= 12) return Infinity;
	return level >= limit ? Infinity : Math.ceil(base * growth ** level);
}
export function funds(s: Game, id: number) {
	return s.bank[id] + (id === 1 ? s.credit : 0);
}
function spend(s: Game, id: number, price: number) {
	if (!Number.isFinite(price) || funds(s, id) < price) return false;
	if (id === 1) {
		const rebate = Math.min(s.credit, price);
		price -= rebate;
		s.credit -= rebate;
		if (s.owned[3][2]) s.pending += price * 0.25;
	}
	s.bank[id] = Math.max(0, s.bank[id] - price);
	return true;
}
export function quote(s: Game, id: number, k: number, bulk: boolean) {
	let amount = 1,
		price = cost(s, id, k);
	if (bulk)
		while (price + cost(s, id, k, amount) <= funds(s, id)) {
			price += cost(s, id, k, amount++);
		}
	return { price, amount };
}
export function buy(s: Game, id: number, k: number, bulk = false) {
	if (!s.open[id] || !machines[id]?.[k]) return false;
	const { price, amount } = quote(s, id, k, bulk);
	if (!spend(s, id, price)) return false;
	s.levels[id][k] += amount;
	if (id !== 7) s.peak[id] = Math.max(s.peak[id], s.levels[id][0]);
	return true;
}
// Only surface an interaction when both ends of it exist.
export function revealed(s: Game, id: number, k: number) {
	if (s.owned[id][k]) return true;
	if (k >= 4) return s.resets > 0;
	const on = s.open;
	switch (id) {
		case 0:
			return [true, s.cores >= 2, count(s, primary) === 3, count(s, primary) >= 1][k];
		case 1:
			return [true, on[2], on[3], s.levels[1][1] > 0][k];
		case 2:
			return [true, s.levels[2][0] >= 1, on[1], s.peak[2] >= 3][k];
		case 3:
			return [true, s.levels[3][2] > 0, on[1], s.peak[3] >= 3][k];
		case 4:
			return [true, s.peak[4] >= 1, on[5], on[6]][k];
		case 5:
			return [true, s.peak[5] >= 1, s.owned[3][2], on[6]][k];
		case 6:
			return [true, s.peak[6] >= 1, on[4], on[5]][k];
		default:
			return s.resets > 0;
	}
}
export const usesLumen = (id: number, k: number) => id < 7 && k >= 4;
export function lightBudget(s: Game) {
	const earned = lightThresholds.filter(threshold => s.light >= threshold).length;
	let spent = 0;
	for (let i = 0; i < 7; i++)
		for (let k = 4; k < 6; k++) if (s.owned[i][k]) spent++;
	return { available: Math.max(0, earned - spent), next: lightThresholds[Math.max(earned, spent)] };
}
export function canUpgrade(s: Game, id: number, k: number) {
	if (!s.open[id] || s.owned[id][k] || !upgrades[id]?.[k] || !revealed(s, id, k)) return false;
	return (usesLumen(id, k) ? lightBudget(s).available : funds(s, id)) >= upgrades[id][k][2];
}
export function upgrade(s: Game, id: number, k: number) {
	if (!canUpgrade(s, id, k)) return false;
	// Lumen spending is derived from installed upgrades, including old saves.
	if (!usesLumen(id, k) && !spend(s, id, upgrades[id][k][2])) return false;
	s.owned[id][k] = true;
	return true;
}

function echoGoal(s: Game) {
	return GOAL * (1 + Math.min(s.resets, 10)) ** 1.5;
}
export function echoLimit(s: Game, q: Rates) {
	const goal = echoGoal(s);
	let id = mixed[0], seconds = 0;
	for (const i of mixed) {
		if (s.made[i] >= goal) continue;
		const eta = (goal - s.made[i]) / q.flow[i];
		if (eta > seconds) {
			id = i;
			seconds = eta;
		}
	}
	return { id, seconds };
}
export function previewEcho(s: Game) {
	const native = rgb().map((_, i) => s.samples.reduce((sum, row) => sum + row[i], 0) / WINDOW);
	const total = Math.min(...mixed.map((i) => s.made[i]));
	const goal = echoGoal(s);
	const shardStep = s.resets + 1 >= milestones[7][2] ? 2 : 1;
	const tier = Math.floor(Math.sqrt(total / goal));
	const shards = tier * shardStep;
	return {
		native,
		total,
		goal,
		shards,
		shardStep,
		nextTier: goal * (tier + 1) ** 2,
		ready: s.open[7] && shards > 0 && s.samples.length === WINDOW && native.every((x) => x > 0),
	};
}
export function recordEcho(s: Game, replace?: number) {
	const { native, shards, ready } = previewEcho(s);
	if (!ready) return false;
	const overwrite = s.loops.findIndex((v) => v.id === replace);
	if (s.loops.length >= 3 && overwrite < 0) return false;
	const id = s.resets + 1;
	const loop = { id, native, duration: s.run + s.fraction };
	if (overwrite >= 0) s.loops.splice(overwrite, 1);
	s.loops.unshift(loop);
	s.active = [id, ...s.active.filter((x) => x !== replace).slice(0, s.owned[7][0] ? 1 : 0)];
	s.resets = id;
	s.peak[7] = id;
	s.firstEcho ||= loop.duration;
	s.fast = s.fast ? Math.min(s.fast, loop.duration) : loop.duration;
	s.bank[7] += shards;
	s.made[7] += shards;
	// The graph, switches, milestones, upgrades and decks persist across runs.
	s.run = 0;
	s.fraction = 0;
	s.samples = [];
	s.partial = rgb();
	s.bits = new Decimal(0);
	s.cores = 0;
	s.pending = 0;
	s.credit = 0;
	for (let i = 0; i < 7; i++) {
		s.bank[i] = s.made[i] = 0;
		s.levels[i].fill(0);
	}
	s.loan = 0;
	s.dict = 0;
	s.size = 1;
	s.record = false;
	return true;
}
export function toggleLoop(s: Game, id: number) {
	if (!s.loops.some((x) => x.id === id)) return;
	s.active = s.active.includes(id)
		? s.active.filter((x) => x !== id)
		: [id, ...s.active].slice(0, s.owned[7][0] ? 2 : 1);
}

// Between player actions, receipt boundaries and whole seconds, Momentum
// is the only continuously changing rate. Integrate it exactly up to the
// branch cap, then pay the remaining time at the capped rate.
export function timeToSignal(s: Game, q: Rates, to: number) {
	const gap = Math.max(0, to - s.bits.toNumber());
	if (!q.slope) return gap / q.score;
	const charging = Math.min(gap, q.target - s.bits.toNumber());
	return (
		Math.log1p((q.slope * charging) / q.score) / q.slope + (gap - charging) / (q.score + q.slope * charging)
	);
}
function tick(s: Game, dt: number, finishReceipt = false) {
	const q = rates(s);
	let earned = q.score * dt;
	if (q.slope) {
		const untilFull = timeToSignal(s, q, q.target);
		const gap = q.target - s.bits.toNumber();
		earned =
			dt < untilFull
				? (q.score * Math.expm1(dt * q.slope)) / q.slope
				: gap + (dt - untilFull) * (q.score + q.slope * gap);
	}
	s.bits = s.bits.add(earned);
	s.light += q.white * dt;
	if (!s.completed && q.white > 0 && s.bits.gte(STAGE_GOAL)) s.completed = true;
	s.lifetime = s.lifetime.add(earned);
	s.best = s.best.max(s.bits);
	for (let i = 1; i < 7; i++) {
		s.bank[i] += q.flow[i] * dt;
		s.made[i] += q.flow[i] * dt;
		if (i <= 3) s.partial[i - 1] += q.native[i - 1] * q.print * dt;
	}
	const recovered = finishReceipt ? s.pending : Math.min(s.pending, (q.free + q.processing) * q.speed * dt);
	s.pending -= recovered;
	s.credit += recovered;
	s.fraction += dt;
	if (s.fraction >= 1 - 1e-8) {
		s.fraction = 0;
		s.time++;
		s.run++;
		s.samples.push(s.partial);
		if (s.samples.length > WINDOW) s.samples.shift();
		s.partial = rgb();
		for (const i of [1, 2, 3, 4, 5, 6]) {
			if (s.open[i] && !s.discoveries[i] && discovered(s, q, i)) s.discoveries[i] = true;
		}
		if (count(s, primary)) harvest(s, readyCore(s));
		for (let i = 0; i < 7; i++) {
			if (!s.auto[i] || badge(s, i) < 2) continue;
			const limit = s.open[7] && i <= 3 ? machines[i].length : 1;
			for (let k = 0; k < limit; k++) {
				if (cost(s, i, k) <= funds(s, i) * 0.45) buy(s, i, k);
			}
		}
	}
}

// Stop at exact boundaries, including exhaustion of a receipt queue. The client,
// offline catch-up and balance runner all use this clock.
export function advance(s: Game, seconds: number) {
	if (!s.started || !Number.isFinite(seconds)) return;
	let left = Math.min(8 * 3600, seconds);
	while (left > 1e-8) {
		let dt = Math.min(1 - s.fraction, left);
		if (s.pending > 0) {
			const q = rates(s);
			const finish = s.pending / ((q.processing + q.free) * q.speed);
			if (finish <= dt) {
				dt = finish;
				tick(s, dt, true);
				left -= dt;
				continue;
			}
		}
		tick(s, dt);
		left -= dt;
		if (s.pending < 1e-8) s.pending = 0;
	}
}
