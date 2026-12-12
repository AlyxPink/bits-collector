import { buy, upgrade, rates, choose, type Game, type Rates } from './engine';
import { machines, nodes, upgrades } from './content';
import { fmt } from './format';

export function experiment(s: Game, q: Rates, id: number) {
	const recovery = (0.2 + 0.04 * s.levels[5][1]) * s.recycle;
	switch (id) {
		case 1:
			return {
				task: 'Push Drive past its peak with 8 emitters.',
				value: Math.min(q.emitters, 8) + '/8 emitters · ' + Math.floor(q.heat * 100) + '/70% heat',
				reward: 'Heat boosts the clock',
				effect: '×' + fmt(1 + 2 * q.heat, 2) + ' clock',
			};
		case 2:
			return {
				task: 'Try groups of 3 with at least 6 cells.',
				value: fmt(choose(q.available, q.size), 0) + '/20 groups',
				reward: 'Each cell adds 6% to RGB',
				effect: '+' + q.cells * 6 + '% RGB',
			};
		case 3:
			return {
				task: 'Use a dictionary and raise read capacity.',
				value: Math.floor(Math.min(q.potential, q.ceiling)) + '/32 reads/s · ' + q.d + ' indexed',
				reward: 'Double automatic core payouts',
				effect: '×2 cores',
			};
		case 4:
			return {
				task: 'Stack sockets and temper them to double one color.',
				value: '+' + Math.floor(q.brass * 100) + '/100% focus',
				reward: 'Each mix earns 9 bits instead of 3',
				effect: '×3 mix score',
			};
		case 5:
			return {
				task: 'Buy condensers and raise the reclaim slider.',
				value: Math.floor(recovery) + '/40% returned',
				reward: 'Recover another 10% of all mix inputs',
				effect: '+10% recovered',
			};
		case 6:
			return {
				task: 'Send at least ×2 amplification to Recording.',
				value: (s.record ? 'Recording' : 'Live RGB') + ' ×' + fmt(q.resonance, 2),
				reward: 'Double production of all mixes',
				effect: '×2 mixes',
			};
	}
}

// A short readout on installed upgrades shows where a build pays off.
export function effectNow(s: Game, q: Rates, id: number, k: number) {
	const [clock, red, , , ye, cy, ma] = s.levels;
	const harmonics = ma[0] + (s.owned[5][3] ? Math.floor(cy[0] / 4) : 0);
	const x = (value: number) => '×' + fmt(value, 2);
	const pct = (value: number) => '+' + fmt(value) + '%';
	switch (id) {
		case 0:
			return [
				x(q.momentum) + ' clock',
				x(q.interest) + ' ' + (s.lens ? nodes[s.lens].name : 'Clock'),
				'+' + fmt(q.match) + ' bits/s',
				pct(q.badgeCount * 5) + ' RGB',
				pct(15 * Math.min(s.resets, 10)) + ' RGB',
				x(2 ** Math.min(3, Math.floor(clock[0] / 10))) + ' yellow',
			][k];
		case 1:
			return [
				'300% limit',
				pct(Math.floor(red[0] / 5) * 6) + ' green',
				'+' + Math.floor(red[0] / 10) + ' banks',
				pct(red[1] * 6) + ' red',
				s.split ? 'Split' : 'Single rail',
				pct(q.heat * 50) + ' mixes',
			][k];
		case 2:
			return [
				q.available + ' singles',
				q.size % 2 ? 'Odd group' : '×2 main group',
				pct((q.size - 1) * q.heat * 100) + ' group',
				q.size > 1 ? 'Size ' + (q.size - 1) : 'Needs size 2+',
				pct(s.loan * 15) + ' red',
				'Size ' + (q.available - q.size),
			][k];
		case 3:
			return [
				q.d ? 'Indexed' : 'No dictionary',
				fmt(q.ceiling) + ' reads/s',
				fmt(s.credit) + ' R credit',
				undefined,
				s.local ? 'Partitioned' : 'Shared',
				fmt(q.free) + '/s spare',
			][k];
		case 4:
			return [
				x(2) + ' yellow',
				pct(q.brass * 20) + ' off-focus',
				pct(ye[0] * 10) + ' cyan',
				ye[0] >= 5 ? '×2 magenta' : ye[0] + '/5 sockets',
				pct(q.heat * 200) + ' yellow',
				pct(ye[0]) + ' recording',
			][k];
		case 5:
			return [
				x(2) + ' cyan',
				pct(cy[0] * 8) + ' green',
				'×2 processing',
				'+' + Math.floor(cy[0] / 4) + ' harmonics',
				'+' + fmt(q.feeds[0] * 0.1) + ' R/s',
				s.recycle === 100 ? '×1.5 mixes' : 'Needs 100%',
			][k];
		case 6:
			return [
				x(2) + ' magenta',
				pct(harmonics * 5) + ' reads',
				pct(harmonics * 12) + ' yellow',
				pct(ma[1] * 25) + ' cyan',
				x(s.record && !s.owned[6][5] ? 1 : q.resonance) + ' mixes',
				x(q.print) + ' recording',
			][k];
	}
}

// Reuse the purchase and scoring rules on a private copy of the affected
// balances and rows. Hovering can never spend credit or grant a badge.
export function previewPurchase(s: Game, q: Rates, id: number, k: number, oneTime: boolean, bulk: boolean) {
	const copy = {
		...s,
		bank: s.bank.slice(),
		peak: s.peak.slice(),
		levels: s.levels.slice(),
		owned: s.owned.slice(),
	};
	copy.levels[id] = s.levels[id].slice();
	copy.owned[id] = s.owned[id].slice();
	if (!(oneTime ? upgrade(copy, id, k) : buy(copy, id, k, bulk))) return;
	const after = rates(copy);
	const name = oneTime ? upgrades[id][k][0] : machines[id][k][0];
	const change = after.score - q.score;
	if (Math.abs(change) < 0.001) return { text: name + ' · No immediate score change', negative: false };
	return {
		text:
			name +
			' · ' +
			fmt(q.score) +
			' → ' +
			fmt(after.score) +
			' bits/s (' +
			(change > 0 ? '+' : '') +
			fmt(change) +
			')',
		negative: change < 0,
	};
}
