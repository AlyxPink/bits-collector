import { STAGE_GOAL, canOpen, count, gate, previewEcho, readyCore, badge, rates, echoLimit, lightBudget, type Game } from './engine';
import { fmt, time } from './format';
import { mixed, nodes, pairs, primary, prisms, upgrades } from './content';

export function scoreGoal(s: Game) {
	const total = s.started ? s.bits.toNumber() : 0;
	// Each segment spans a power of ten. Start moving with the first bit.
	const value = total < 10 ? 1 + 0.9 * total : total;
	const progress = s.completed ? 1 : Math.min(1, Math.log(value) / Math.log(STAGE_GOAL));
	return { total, target: STAGE_GOAL, progress, reached: s.completed };
}

export function estimate(seconds: number) {
	if (!Number.isFinite(seconds)) return 'stalled';
	if (seconds >= 86400) return Math.ceil(seconds / 86400) + 'd';
	if (seconds < 60) return Math.ceil(seconds) + 's';
	return time(Math.ceil(seconds));
}

export function goal(s: Game, q = rates(s)) {
	if (!s.started) return { label: 'One bit is waiting for you.', id: 0 };
	if (!s.collapses)
		return {
			label: readyCore(s)
				? 'Reset your bits for a core. Your clock keeps running.'
				: 'Your first core forms at 8 bits.',
			id: 0,
		};
	const row = count(s, primary) === 3 ? mixed : primary;
	const next = row.find((i) => !s.open[i]);
	if (next) {
		const type = row === primary ? 'color' : 'mix';
		if (canOpen(s, next))
			return {
				label:
					row.filter((i) => !s.open[i]).length === 1
						? 'Open ' + nodes[next].name + ' on the map. Only bits reset.'
						: 'Choose one ' + type + ' on the map. Only bits reset. The others will cost more.',
				id: next,
			};
		if (row === primary && !count(s, primary)) {
			const remaining = 2 - s.bank[0];
			if (!s.levels[0][0] && s.bank[0] >= 1)
				return { label: 'Buy a Clock for 1 core to gain 2 more bits per second.', id: 0 };
			if (!s.owned[0][0] && remaining <= 0)
				return {
					label: 'Buy Momentum to triple your Clock. Each new Clock level will get the same boost.',
					id: 0,
				};
			if (!s.owned[0][0] && s.levels[0][0] === 1)
				return {
					label:
						readyCore(s) >= remaining
							? 'Reset now for Momentum or keep building toward your first color.'
							: remaining === 1
								? 'At 8 bits, reset for the last core you need for Momentum.'
								: 'At 32 bits, reset for 2 cores to buy Momentum. Or save for your first color.',
					id: 0,
				};
			return {
				label: 'Reset for another Clock level or push to ' + fmt(gate(s, next)) + ' bits to choose your first color.',
				id: 0,
			};
		}
		const prism = prisms[s.prisms];
		if (prism && s.bits.gte(prism.cost))
			return {
				label: `Reset bits for ${prism.name} in Collection or keep pushing for ${fmt(gate(s, next))} bits.`,
				id: 0,
			};
		// Once the next gate is distant, surface the neglected lever behind
		// the bottleneck, even if its node belongs to a previous row.
		const slow = (gate(s, next) - s.bits.toNumber()) / q.score > 90;
		if (slow && !s.owned[0][1] && s.bank[0] >= 6)
			return { label: 'Compound interest lets you direct unspent cores into a color. Compare rates in Collection.', id: 0 };
		const weakest = q.gross.indexOf(Math.min(...q.gross)) + 1;
		if (slow && row === mixed && s.owned[0][2]) {
			const color = nodes[weakest].name;
			if (weakest === 2 && s.size === 1 && q.available >= 5)
				return { label: 'Green limits Color match. Compare larger groups in Green to multiply your combinations.', id: 2 };
			if (weakest === 3 && q.d === 0)
				return { label: 'Blue limits Color match. Try indexing some data with Dictionary slots.', id: 3 };
			if (s.lens !== weakest && s.owned[0][1])
				return { label: `${color} limits Color match. Compare interest targets in Collection.`, id: 0 };
		}
		const experiment = [...row, ...primary].find((i) => s.open[i] && !s.discoveries[i]);
		if (slow && !experiment && s.owned[0][1] && !s.lens)
			return { label: 'Your Clock has the interest bonus. Compare the projected color rates in Collection.', id: 0 };
		return {
			label:
				'Next ' +
				type +
				' at ' +
				fmt(gate(s, next)) +
				' bits.' +
				(experiment
					? ' Try the ' + nodes[experiment].name + ' experiment for a permanent bonus.'
					: ' Glowing nodes have upgrades ready.'),
			id: experiment ?? 0,
		};
	}
	const lumens = lightBudget(s).available;
	if (lumens)
		return { label: `${lumens} shared ${lumens === 1 ? 'lumen' : 'lumens'} · Choose a permanent upgrade in Collection or any color.`, id: 7 };
	if (s.completed)
		return { label: 'Free play · Try a different recording or push your best signal.', id: 7 };
	if (s.resets) {
		if (!s.active.length)
			return { label: 'Play a recording in Echoes to combine its RGB with your live colors.', id: 7 };
		if (s.bank[7] >= 1 && !s.levels[7][0])
			return { label: 'Spend a shard on Gain in Echoes to strengthen playback and white light.', id: 7 };
		const source = nodes[q.whiteSource].name;
		const limit = nodes[q.whiteLimit].name;
		const eta = estimate(Math.max(0, STAGE_GOAL - s.bits.toNumber()) / q.score);
		return {
			label: `${source} echo · Boost live ${limit} for more white light. ${eta} to goal at this rate.`,
			id: q.whiteLimit,
		};
	}
	const echo = previewEcho(s);
	if (echo.ready) return { label: 'Echo ready. Record your RGB to combine it with your next build.', id: 7 };
	if (echo.total >= echo.goal)
		return { label: 'Fill the 30-second recording with all three signals.', id: 7 };
	const { id, seconds } = echoLimit(s, q);
	const mix = nodes[id].name;
	if (!s.route[id - 4])
		return { label: 'Raise Input share in ' + mix + ' to start producing this mix again.', id };
	const [a, b] = pairs[id - 4];
	const limit = q.gross[a - 1] <= q.gross[b - 1] ? a : b;
	const eta = Number.isFinite(seconds) ? estimate(seconds) + ' left' : 'stalled';
	const routeHint = q.load > q.cooling ? ' or lower the load on other mixes' : ' or rebalance shares';
	return {
		label: `Echo needs ${fmt(echo.goal)} of each mix. ${mix} · ${eta}. Boost ${nodes[limit].name}${routeHint}.`,
		id,
	};
}
export function awards(s: Game) {
	return [
		['First light', 'Activate the dormant bit.', s.started],
		['A little gravity', 'Collapse your first signal.', s.collapses > 0],
		['Full color', 'Open all three primary channels.', count(s, primary) === 3],
		['Waste heat', 'Use red heat to grow cells.', s.owned[2][2] && s.open[1]],
		['Loan agreement', 'Lend a living cell to memory.', s.lent],
		['Closed circuit', 'Learn how to reprocess red receipts.', s.owned[3][2]],
		['Secondary school', 'Unlock every color mix.', count(s, mixed) === 3],
		['Over the clock', 'Reach a million bits.', s.best.gte(1e6)],
		[
			'Hands off',
			'Unlock automation in three channels.',
			nodes.filter((_, i) => badge(s, i) >= 2 && i < 7).length >= 3,
		],
		['Rewind', 'Record an echo.', s.resets > 0],
		['White light', 'Reach ' + STAGE_GOAL.toLocaleString('en-US') + ' bits with an echo playing.', s.completed],
		['Duet', 'Unlock the second playback deck.', s.owned[7][0]],
		['Completionist', 'Own every upgrade.', upgrades.every((row, i) => row.every((_, j) => s.owned[i][j]))],
	] as const;
}
