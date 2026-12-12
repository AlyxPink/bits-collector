import {
	advance,
	awaken,
	badge,
	buy,
	canOpen,
	choose,
	collapse,
	cost,
	echoLimit,
	fresh,
	funds,
	previewEcho,
	rates,
	recordEcho,
	readyCore,
	refract,
	unlock,
	upgrade,
	type Game,
} from '../src/lib/game/engine';
import { lightThresholds, machines, mixed, nodes, primary, upgrades } from '../src/lib/game/content';
import { time, fmt } from '../src/lib/game/format';

const marks = (ids: number[]) => ids.map((i) => nodes[i].mark).join('');
// Compare the reachable outcome of each setting without mutating the run.
// When mixing for an echo, optimise the slowest ETA instead of points/sec.
export function bestLens(s: Game) {
	const value = (lens: number) => {
		const q = rates({ ...s, lens });
		return s.open[7] && !s.resets ? -echoLimit(s, q).seconds : q.score;
	};
	const previous = value(s.lens);
	let best = s.lens, current = previous;
	for (const i of [0, ...primary]) {
		if (!s.open[i] || i === s.lens) continue;
		const score = value(i);
		if (score > current) {
			best = i;
			current = score;
		}
	}
	return current - previous > Math.abs(previous) * 0.1 ? best : s.lens;
}

function randomPurchaser(s: Game, seed: number, route: number[]) {
	let x = seed;
	const actions = [0, ...route].flatMap(id => [
		...machines[id].map((_, k) => () => buy(s, id, k)),
		...upgrades[id].map((_, k) => () => upgrade(s, id, k)),
	]);
	return () => {
		const pool = actions.slice();
		while (pool.length) {
			x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
			const [attempt] = pool.splice(Math.floor(x / 2**32 * pool.length), 1);
			if (attempt()) return true;
		}
		return false;
	};
}
export const orders = (row: number[]) =>
	row.flatMap((a) => row.filter((b) => b !== a).map((b) => [a, b, ...row.filter((c) => c !== a && c !== b)]));

// One slider or switch per decision, only when visible on the selected panel.
function tune(s: Game, id: number) {
	const q = rates(s);
	switch (id) {
		case 1: {
			const drive =
				!s.discoveries[1] && q.emitters >= 8 ? (s.owned[1][0] ? 300 : 200) : Math.round(q.peak * 200) / 2;
			if (s.drive !== drive) {
				s.drive = drive;
				return 'Drive ' + drive + '%';
			}
			break;
		}
		case 2: {
			let best = q.size;
			let bestRate = q.native[1];
			for (let k = 1; k <= q.maxSize; k++) {
				if (!s.discoveries[2] && choose(q.available, k) >= 20) {
					best = k;
					break;
				}
				const output = rates({ ...s, size: k }).native[1];
				if (output > bestRate) {
					best = k;
					bestRate = output;
				}
			}
			if (q.size !== best) {
				s.size = best;
				return 'Groups of ' + best;
			}
			break;
		}
		case 3: {
			const d = Math.max(1, Math.floor(q.capacity / 4));
			if (q.d !== d) {
				s.dict = d;
				return 'Dictionary ' + d;
			}
			if (s.owned[3][2] && !s.cache) {
				s.cache = 20;
				return 'Receipts 20%';
			}
			break;
		}
		case 4: {
			// Compare unfocused output to avoid bouncing between focused channels.
			const unbiased = q.gross.map(
				(v, i) => v / (1 + q.brass * (s.target === i + 1 ? 1 : s.owned[4][1] ? 0.2 : 0)),
			);
			const target = 1 + unbiased.indexOf(Math.min(...unbiased));
			if (q.brass && target !== s.target) {
				s.target = target;
				return 'Focus ' + nodes[target].name;
			}
			break;
		}
		case 5:
			if (!s.discoveries[5] && s.recycle !== 100) {
				s.recycle = 100;
				return 'Reclaim 100%';
			}
			break;
		case 6: {
			const record = q.resonance >= 2 && !s.discoveries[6];
			if (record !== s.record) {
				s.record = record;
				return record ? 'Recording' : 'Live RGB';
			}
		}
	}
	return automate(s, id);
}

// Inspect the displayed ETAs one slider at a time. Leave enough input to
// keep the generators on the other two nodes running.
function tuneMixer(s: Game) {
	const eta = (trial: Game) => echoLimit(trial, rates(trial)).seconds;
	let best = eta(s) * 0.9;
	let move: (() => string) | undefined;
	for (const i of mixed) {
		const route = s.route.slice();
		for (let share = 5; share <= 45; share += 5) {
			route[i - 4] = share;
			const time = eta({ ...s, route });
			if (time < best) {
				best = time;
				move = () => {
					s.route[i - 4] = share;
					return nodes[i].name + ' share ' + share + '%';
				};
			}
		}
	}
	if (s.discoveries[5]) {
		for (let recycle = 0; recycle <= 100; recycle += 5) {
			const time = eta({ ...s, recycle });
			if (time < best) {
				best = time;
				move = () => {
					s.recycle = recycle;
					return 'Reclaim ' + recycle + '%';
				};
			}
		}
	}
	return move?.();
}

function automate(s: Game, id: number) {
	if (id < 7 && badge(s, id) >= 2 && !s.auto[id]) {
		s.auto[id] = true;
		return 'Auto on';
	}
}

function purchase(s: Game, id: number, choices: number[]) {
	// Favor the cheapest available generator. Don't empty the core bank every visit.
	const options = choices.sort((a, b) => cost(s, id, a) - cost(s, id, b));
	for (const k of options) {
		if (id === 0 && cost(s, id, k) > funds(s, id) * 0.45) continue;
		const bulk = id !== 0 && id !== 7 && badge(s, id) > 0;
		if (buy(s, id, k, bulk)) return machines[id][k][0] + ' ' + s.levels[id][k];
	}
}

// Save this panel's currency for the experiment. Other panels can use the
// decision when nothing useful is affordable here.
function experiment(s: Game, id: number) {
	const q = rates(s);
	switch (id) {
		case 1:
			return q.emitters < 8 ? purchase(s, id, [0]) : tune(s, id);
		case 2:
			return tune(s, id) ?? purchase(s, id, q.available < 6 ? [0] : [1]);
		case 3:
			if (q.d === 0) return tune(s, id);
			if (q.ceiling < 32) return purchase(s, id, [2]);
			// Adjust the dictionary as new banks arrive. Both generators improve potential reads.
			return tune(s, id) ?? purchase(s, id, [0, 1]);
		case 4:
			return purchase(s, id, [0, 1]);
		case 5:
			if (s.recycle < 100) return tune(s, id);
			return purchase(s, id, [1]);
		case 6:
			if (q.resonance >= 2) return tune(s, id);
			return purchase(s, id, [0, 1]);
	}
}

function decide(s: Game, id: number, smart: boolean, shopper = false) {
	if (smart) {
		const action = shopper ? automate(s, id) : tune(s, id);
		if (action) return action;
	}
	for (const [k, [name]] of upgrades[id].entries()) {
		if (upgrade(s, id, k)) return name;
	}
	return purchase(
		s,
		id,
		machines[id].map((_, k) => k),
	);
}

export function simulate(
	order: number[],
	interval: number,
	verbose = false,
	smart = true,
	mixOrder = mixed,
	focus = false,
	options: {
		randomSeed?: number;
		finish?: boolean;
		limit?: number;
		noLens?: boolean;
		noPrisms?: boolean;
		shopper?: boolean;
		recoverAtRGB?: boolean;
	} = {},
) {
	if (!Number.isInteger(interval) || interval < 1) throw Error('Expected positive whole seconds');
	if (focus && !smart) throw Error('Choose either --basic or --focus');
	const route = [...order, ...mixOrder];
	const s = fresh();
	const random = options.randomSeed === undefined ? undefined : randomPurchaser(s, options.randomSeed, route);
	const deadline = options.limit ?? 14400;
	const opened: number[] = [];
	const lumenTimes: number[] = [];
	const discoveries = nodes.map(() => 0);
	let lastLensCheck = 0,
		lastMixCheck = 0,
		actions = 0,
		lastAction = 0,
		longestGap = 0,
		cursor = 0;
	const log = (msg: string) => {
		if (!verbose) return;
		const q = rates(s);
		console.log(
			time(s.time),
			msg,
			fmt(s.bits) + ' bits',
			fmt(q.score) + '/s',
			'RGB',
			q.gross.map((v) => fmt(v)).join(' '),
			'YCM',
			q.flow
				.slice(4, 7)
				.map((v) => fmt(v))
				.join(' '),
		);
	};
	function action(msg: string) {
		actions++;
		longestGap = Math.max(longestGap, s.time - lastAction);
		lastAction = s.time;
		log(msg);
	}
	awaken(s);
	action('Ignite');
	for (const [target, label] of [
		[8, 'Clock'],
		[32, 'Momentum'],
	] as const) {
		while (s.bits.lt(target) && s.time < 14400) advance(s, 1);
		if (!collapse(s)) throw Error('Unreachable opening reset');
		action('Collapse');
		if (!(target === 8 ? buy(s, 0, 0) : upgrade(s, 0, 0))) throw Error('Unreachable ' + label);
		action(label);
	}
	// Plan three more short collapses before pushing for the branch.
	// All comparison profiles share this opening.
	while (s.levels[0][0] < 4) {
		const price = cost(s, 0, 0);
		while (readyCore(s) + s.bank[0] < price && s.time < deadline) advance(s, 1);
		if (!collapse(s)) throw Error('Unreachable opening reset');
		action('Collapse');
		if (!buy(s, 0, 0)) throw Error('Unreachable opening Clock');
		action('Clock');
	}

	while (s.time < deadline && (options.finish ? !s.completed : s.resets < 2)) {
		advance(s, opened.length ? interval : 1);
		while (s.light >= lightThresholds[lumenTimes.length]) lumenTimes.push(s.time - s.firstEcho);
		if (options.finish && s.completed) break;
		for (const id of route) {
			if (s.discoveries[id] && !discoveries[id]) {
				discoveries[id] = s.time;
				log(nodes[id].name + ' discovery');
			}
		}
		const next = route[opened.length];
		if (next !== undefined && canOpen(s, next) && unlock(s, next)) {
			opened.push(s.time);
			cursor = opened.length;
			action('Open ' + nodes[next].name);
			continue;
		}
		if (!opened.length) continue;
		if ((!options.finish || !s.resets) && previewEcho(s).ready && recordEcho(s)) {
			action('Echo ' + s.resets);
			cursor = 7;
			continue;
		}
		if ((smart || random) && !s.resets && !options.noPrisms && refract(s)) {
			action('Prism ' + s.prisms);
			continue;
		}
		if (random && !(options.recoverAtRGB && opened.length >= 3)) {
			if (random()) action('Random purchase');
			continue;
		}
		if (smart && s.owned[0][1] && !options.noLens && s.time - lastLensCheck >= 3 * interval) {
			lastLensCheck = s.time;
			const lens = bestLens(s);
			if (lens !== s.lens) {
				s.lens = lens;
				action('Interest ' + nodes[lens].name);
				continue;
			}
		}
		const active = [0, ...route.slice(0, opened.length)];
		if (smart && !options.shopper && s.open[7] && !s.resets && s.time - lastMixCheck >= interval * 3) {
			lastMixCheck = s.time;
			const move = tuneMixer(s);
			if (move) {
				action(move);
				continue;
			}
		}
		if (s.resets) active.push(7);
		const latest = route[opened.length - 1];
		const exploring = focus && !s.resets && !s.discoveries[latest];
		if (exploring) {
			const result = experiment(s, latest);
			if (result) {
				action(nodes[latest].mark + ' ' + result);
				continue;
			}
		}
		for (let i = 0; i < active.length; i++) {
			const id = active[cursor++ % active.length];
			if (exploring && id === latest) continue;
			const result = decide(s, id, smart, options.shopper);
			if (result) {
				action(nodes[id].mark + ' ' + result);
				break;
			}
		}
	}
	const first = s.firstEcho,
		second = s.resets === 2 ? s.loops[0].duration : 0;
	const early = route.filter((id, i) => discoveries[id] && discoveries[id] <= (opened[i + 1] ?? first));
	return {
		order: marks(route),
		interval,
		smart,
		focus,
		opened,
		lumenTimes,
		finished: s.completed ? s.time : 0,
		prisms: s.prisms,
		discoveries,
		early,
		first: time(first),
		next: time(second),
		firstSeconds: first,
		nextSeconds: second,
		echoes: s.resets,
		actions,
		longestGap: Math.max(longestGap, s.time - lastAction),
	};
}

if (import.meta.main) {
	const paths = orders(primary).flatMap((rgb) => orders(mixed).map((mixes) => ({ rgb, mixes })));
	const trace = Bun.argv.includes('--trace');
	const route = Bun.argv
		.find((a) => a.startsWith('--route='))
		?.split('=')[1]
		.toUpperCase();
	const interval = Number(Bun.argv.find((a) => a.startsWith('--interval='))?.split('=')[1] ?? 8);
	const smart = !Bun.argv.includes('--basic');
	const focus = Bun.argv.includes('--focus');
	const selected = route ? paths.filter((p) => marks([...p.rgb, ...p.mixes]) === route) : paths;
	if (!selected.length) throw Error('Invalid route. Example: --route=RGBYCM');
	const rows = selected.map(({ rgb, mixes }, i) =>
		simulate(rgb, interval, trace && i === 0, smart, mixes, focus),
	);
	console.log(
		'Route   RGB and mix openings (s)           Echo 1    Echo 2    Actions  Max gap  Discoveries  Early',
	);
	for (const r of rows) {
		console.log(
			r.order,
			r.opened.map((v) => String(v).padStart(5)).join(' '),
			r.first,
			r.next,
			r.actions,
			r.longestGap + 's',
			r.discoveries.filter(Boolean).length + '/6',
			marks(r.early) || '-',
			r.echoes < 2 ? 'STALLED' : '',
		);
	}
	const range = (values: number[]) => {
		values.sort((a, b) => a - b);
		return [values[0], values[Math.floor(values.length / 2)], values.at(-1)].join('/');
	};
	console.log(
		'Seconds min/median/max',
		...[0, 1, 2, 3, 4, 5].map((i) => range(rows.map((r) => r.opened[i] ?? 0))),
		'echo 1',
		range(rows.map((r) => r.firstSeconds)),
		'echo 2',
		range(rows.map((r) => r.nextSeconds)),
	);
	console.log(
		'Discovered before next opening or first echo',
		...[...primary, ...mixed].map(
			(id) => nodes[id].mark + ' ' + rows.filter((r) => r.early.includes(id)).length + '/' + rows.length,
		),
	);
	if (rows.some((r) => r.echoes < 2)) process.exitCode = 1;
}
