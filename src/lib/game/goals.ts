import { canOpen, count, gate, previewEcho, readyCore, badge, type Game } from './engine';
import { fmt } from './format';
import { mixed, nodes, primary, upgrades } from './content';

export const FIRST_SCORE_GOAL = 1_000_000_000;

// Count all bits produced, including the ones spent on earlier branches.
// The first nine orders of magnitude share a track. In free play each
// subsequent track covers a single order of magnitude.
export function scoreGoal(s: Game) {
	const total = s.lifetime.toNumber();
	let target = FIRST_SCORE_GOAL;
	if (s.resets) {
		while (total >= target) target *= 10;
	}
	const start = target === FIRST_SCORE_GOAL ? 1 : target / 10;
	// Start moving at ignition while keeping the first tick exactly at ten bits.
	const value = total < 10 ? 1 + 0.9 * total : total;
	const progress = Math.log(value / start) / Math.log(target / start);
	return { total, target, progress: Math.min(1, progress), reached: total >= target };
}

export function goal(s: Game) {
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
					label: 'Momentum triples your Clock. Save your bits after buying it to keep accelerating.',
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
			return { label: 'Keep your bits until ' + fmt(gate(s, next)) + ' to choose your first color.', id: 0 };
		}
		const experiment = row.find((i) => s.open[i] && !s.discoveries[i]);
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
	const echo = previewEcho(s);
	if (echo.ready) return { label: 'Echo ready. Record your signal and start a new run.', id: 7 };
	const idle = mixed.find((i) => !s.route[i - 4] && s.made[i] < echo.goal);
	if (idle)
		return {
			label: 'Raise Input share in ' + nodes[idle].name + ' to start producing this mix again.',
			id: idle,
		};
	const bottleneck = mixed.find((i) => s.made[i] === echo.total)!;
	return {
		label:
			echo.total >= echo.goal
				? 'Fill the 30-second recording with all three signals.'
				: 'Produce ' +
					fmt(echo.goal) +
					' of each mix for an echo. ' +
					nodes[bottleneck].name +
					' is at ' +
					fmt(echo.total) +
					'.',
		id: 7,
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
		['Duet', 'Unlock the second playback deck.', s.owned[7][0]],
		['Completionist', 'Own every upgrade.', upgrades.every((row, i) => row.every((_, j) => s.owned[i][j]))],
	] as const;
}
