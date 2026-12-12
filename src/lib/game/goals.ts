import { canOpen, count, gate, nextCore, previewEcho, readyCore, badge, type Game } from './engine';
import { fmt } from './format';
import { mixed, nodes, primary, upgrades } from './content';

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
				label: 'Choose a ' + type + ' on the map. Buying one raises the price of the others.',
				id: next,
			};
		if (row === primary && !count(s, primary))
			return {
				label:
					'Spend cores to speed up your clock, then save ' +
					fmt(gate(s, next)) +
					' bits to choose your first color.',
				id: 0,
			};
		const experiment = [...row].find((i) => s.open[i] && !s.discoveries[i]);
		return {
			label:
				'Next ' +
				type +
				' at ' +
				fmt(gate(s, next)) +
				' bits.' +
				(experiment
					? ' Try the ' + nodes[experiment].name + ' experiment for a permanent bonus.'
					: ' Follow the dots to find available upgrades.'),
			id: experiment ?? 0,
		};
	}
	const echo = previewEcho(s);
	if (echo.ready) return { label: 'Echo ready. Record your signal and start a new run.', id: 7 };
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
