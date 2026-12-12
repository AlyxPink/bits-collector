import { advance, awaken, fresh, rates } from '../src/lib/game/engine';

// Controlled 60-second comparison. Interest moves from Green to Red after
// 30s in both arms. No purchases, new discoveries or new core records.
function bench() {
	const s = fresh();
	awaken(s);
	s.open.fill(true);
	s.discoveries.fill(true, 1, 7);
	s.owned[0][1] = true;
	s.bank[0] = 9999;
	s.cores = 100000;
	s.prisms = 4;
	s.levels[1][0] = 19;
	s.levels[2] = [7, 1, 14];
	s.size = 3;
	s.levels[3] = [30, 15, 12];
	s.dict = 16;
	s.levels[5][1] = 15;
	s.levels[6][0] = 35;
	s.owned[4][0] = s.owned[6][2] = true;
	s.peak = s.levels.map(row => row[0]);
	return s;
}

export function mixerTrial() {
	const s = bench();
	let best = 0, settings: number[] = [], combinations = 0;
	// In this fixture each half is stationary. Enumerate the full UI grid,
	// then replay the winner on the simulation clock to verify that assumption.
	for (let y = 0; y <= 45; y += 5)
		for (let c = 0; c <= 45; c += 5)
			for (let m = 0; m <= 45; m += 5)
				for (let r = 0; r <= 100; r += 5) {
					combinations++;
					const setup = { ...s, route: [y, c, m], recycle: r };
					const a = rates({ ...setup, lens: 2 }).flow;
					const b = rates({ ...setup, lens: 1 }).flow;
					const total = 30 * Math.min(a[4] + b[4], a[5] + b[5], a[6] + b[6]);
					if (total > best) {
						best = total;
						settings = [y, c, m, r];
					}
				}

	function replay([y, c, m, r]: number[], adapt = false) {
		const run = bench();
		run.route = [y, c, m];
		run.recycle = r;
		run.lens = 2;
		advance(run, 30);
		run.lens = 1;
		if (adapt) {
			// One adjustment each second. Production continues during the switch.
			advance(run, 1);
			run.route[1] = 5;
			advance(run, 1);
			run.recycle = 95;
			advance(run, 1);
			run.route[0] = 25;
			advance(run, 1);
			run.route[2] = 15;
		}
		advance(run, 60 - run.time);
		return Math.min(...run.made.slice(4, 7));
	}

	return {
		combinations, settings, best,
		fixed: replay(settings),
		maxed: replay([45, 45, 45, 100]),
		adaptive: replay([10, 25, 5, 50], true),
	};
}

if (import.meta.main) console.log(mixerTrial());
