import { describe, expect, test } from 'bun:test';
import { bestLens } from '../scripts/balance';
import { median, play, routes } from '../scripts/strategy';
import { mixerTrial } from '../scripts/mixers';
import { mixed, prisms } from '../src/lib/game/content';
import {
	STAGE_GOAL, WINDOW, advance, awaken, buy, collapse, cost, echoLimit, fresh, gate, previewEcho,
	rates, readyCore, recordEcho, refract, timeToSignal, toggleLoop, upgrade, lightBudget, lend,
} from '../src/lib/game/engine';
import { goal, scoreGoal } from '../src/lib/game/goals';
import { decode, encode } from '../src/lib/game/save';

function spectrum() {
	const s = fresh();
	awaken(s);
	s.open.fill(true);
	s.collapses = 1;
	s.owned[0][1] = true;
	s.bank[0] = 999;
	return s;
}

describe('When to reset', () => {
	test('a few extra collapses beat waiting, but the fastest Clock does not reach the first color first', () => {
		const s = fresh();
		awaken(s);
		advance(s, 8);
		collapse(s);
		buy(s, 0, 0);
		advance(s, 11);
		collapse(s);
		upgrade(s, 0, 0);
		const pushes = [];
		while (s.levels[0][0] <= 6) {
			pushes.push(s.time + timeToSignal(s, rates(s), gate(s, 1)));
			while (readyCore(s) + s.bank[0] < cost(s, 0, 0)) advance(s, 1);
			expect(collapse(s) && buy(s, 0, 0)).toBe(true);
		}
		expect(pushes[3]).toBeLessThan(pushes[0] * 0.8);
		expect(pushes[3]).toBeLessThan(pushes[5]);
	});

	test('refracting early can beat pushing, but a late refraction delays the same branch', () => {
		const s = spectrum();
		s.open.fill(false, 2);
		s.levels[1][0] = 100;
		const target = gate(s, 2);
		const race = (bits: number) => {
			const run = decode(encode(s, 0), 0).game;
			run.bits = run.bits.add(bits);
			const push = timeToSignal(run, rates(run), target);
			const payout = readyCore(run);
			expect(refract(run)).toBe(true);
			expect(run.cores).toBe(payout);
			expect(run.bits.eq(0)).toBe(true);
			expect(run.levels[1][0]).toBe(100);
			expect(refract(run)).toBe(false);
			return timeToSignal(run, rates(run), target) - push;
		};
		expect(race(prisms[0].cost)).toBeLessThan(0);
		expect(race(target * 0.95)).toBeGreaterThan(0);
	});

	test('the last mix unlocks wider automation while preserving the per-purchase reserve', () => {
		const s = spectrum();
		s.open[7] = s.open[6] = false;
		s.auto[3] = true;
		s.peak[3] = 7;
		s.bank[3] = 1000;
		advance(s, 1);
		expect(s.levels[3]).toEqual([1, 0, 0]);
		s.open[7] = s.open[6] = true;
		s.bank[3] = 110;
		advance(s, 1);
		expect(s.levels[3]).toEqual([2, 1, 0]);
		s.bank[3] = 1000;
		advance(s, 1);
		expect(s.levels[3]).toEqual([3, 2, 1]);
	});
});

describe('Choosing the next investment', () => {
	test('a loan can free a read bottleneck and costs real groups', () => {
		const s = spectrum();
		s.levels[2][0] = 4;
		s.size = 2;
		s.dict = 1;
		const idle = rates(s);
		lend(s, 1);
		const lent = rates(s);
		expect(lent.ceiling).toBe(32);
		expect(lent.native[2]).toBeGreaterThan(idle.native[2]);
		expect(lent.native[1]).toBeLessThan(idle.native[1]);
	});

	test('Reclaim has an interior optimum that moves with load, and Red competes for cooling', () => {
		const s = spectrum();
		s.levels[5][1] = 15;
		function bestReclaim(share: number) {
			s.route.fill(share);
			const yields = Array.from({ length: 21 }, (_, k) => rates({ ...s, recycle: k * 5 }).flow[5]);
			return yields.indexOf(Math.max(...yields)) * 5;
		}
		const low = bestReclaim(10);
		const high = bestReclaim(30);
		expect(low).toBeGreaterThan(0);
		expect(high).toBeGreaterThan(low + 10);
		expect(high).toBeLessThan(100);
		const cool = rates(s);
		s.drive = 200;
		expect(rates(s).cooling).toBeLessThan(cool.cooling);
		expect(rates(s).flow[5]).toBeLessThan(cool.flow[5]);
	});

	test('retuning through a change in interest beats the best of 21,000 fixed mixer settings', () => {
		const trial = mixerTrial();
		expect(trial.combinations).toBe(21000);
		expect(trial.fixed).toBeCloseTo(trial.best);
		expect(trial.adaptive).toBeGreaterThan(trial.fixed * 1.2);
		expect(trial.fixed).toBeGreaterThan(trial.maxed);
	});

	test('highest score and fastest recording call for different uses of the same cores', () => {
		const s = spectrum();
		s.made[5] = s.made[6] = previewEcho(s).goal;
		const blue = rates({...s, lens: 3});
		const green = rates({...s, lens: 2});
		expect(blue.score).toBeGreaterThan(green.score);
		expect(echoLimit(s, green).seconds).toBeLessThan(echoLimit(s, blue).seconds / 3);
		expect(bestLens(s)).toBe(2);
		s.route[0] = 0;
		expect(echoLimit(s, rates(s))).toEqual({id: 4, seconds: Infinity});
		expect(goal(s).id).toBe(4);
	});

	test('Afterimage redirects a mix investment back into the missing primary', () => {
		const s = spectrum();
		s.prisms = 4;
		const before = rates(s);
		s.route[0] = 45;
		const after = rates(s);
		expect(after.native[2] / before.native[2]).toBeCloseTo(
			(1 + 0.9 * after.efficiency) / (1 + 0.4 * before.efficiency),
		);
		expect(after.native[0]).toBeLessThan(before.native[0]);
		expect(after.flow[1]).toBeLessThan(before.flow[1]);
	});

	test('Magenta can sacrifice live rate to record a stronger build, then Tape loop removes the sacrifice', () => {
		const s = spectrum();
		s.levels[6][0] = 13;
		const live = rates(s);
		advance(s, WINDOW);
		const sample = previewEcho(s).native[0];
		s.record = true;
		expect(rates(s).native[0]).toBeLessThan(live.native[0]);
		advance(s, WINDOW);
		expect(previewEcho(s).native[0]).toBeCloseTo(sample * live.resonance);
		s.owned[6][5] = true;
		advance(s, WINDOW);
		expect(rates(s).native[0]).toBeCloseTo(live.native[0]);
		expect(previewEcho(s).native[0]).toBeCloseTo(sample * live.resonance);
	});

	test('equal strength red and green echoes reverse which live channel is worth boosting', () => {
		const s = spectrum();
		s.resets = 2;
		s.loops = [[1e5, 1, 1], [1, 1e5, 1]].map((native, id) => ({ id: id + 1, native, duration: 60 }));
		toggleLoop(s, 1);
		expect(bestLens(s)).toBe(2);
		expect(rates(s).whiteSource).toBe(1);
		expect(rates(s).whiteLimit).toBe(2);
		expect(rates(s).white).toBeCloseTo(8000 * 0.3);
		toggleLoop(s, 2);
		expect(bestLens(s)).toBe(1);
		expect(rates(s).whiteSource).toBe(2);
		expect(rates(s).whiteLimit).toBe(1);
		toggleLoop(s, 2);
		expect(rates(s).white).toBe(0);
	});
});

describe('One run with an echo', () => {
	test('white light buys a choice across nodes, separate from every local stock and deck shards', () => {
		const s = spectrum();
		s.resets = 1;
		s.bank.fill(1e30);
		for (let node = 0; node < 7; node++)
			for (const k of [4, 5]) expect(upgrade(s, node, k)).toBe(false);
		expect(upgrade(s, 7, 5)).toBe(true);
		expect(lightBudget(s).available).toBe(0);
		s.light = 1e12 - 1;
		s.loops = [{ id: 1, duration: 30, native: [1e4, 1, 1] }];
		s.active = [1];
		const restored = decode(encode(s, 0), 1000).game;
		expect(lightBudget(restored).available).toBe(1);
		expect(upgrade(restored, 5, 5)).toBe(true);
		expect(upgrade(restored, 2, 4)).toBe(false);
		expect(lightBudget(restored)).toEqual({ available: 0, next: 1e14 });
		restored.light = 1e14;
		expect(upgrade(restored, 2, 4)).toBe(true);
		const legacy = JSON.parse(encode(restored, 0));
		delete legacy.game.light;
		const migrated = decode(JSON.stringify(legacy), 0).game;
		expect(migrated.owned[5][5]).toBe(true);
		expect(lightBudget(migrated)).toEqual({ available: 0, next: 1e16 });
	});

	test('current bits reset, lifetime bits persist, neither wins without playback', () => {
		const s = fresh();
		expect(scoreGoal(s)).toEqual({ total: 0, target: STAGE_GOAL, progress: 0, reached: false });
		awaken(s);
		advance(s, 10);
		expect(scoreGoal(s).progress).toBeCloseTo(1 / Math.log10(STAGE_GOAL));
		collapse(s);
		expect(scoreGoal(s).total).toBe(0);
		expect(s.lifetime.toNumber()).toBe(10);
		s.bits = s.bits.add(STAGE_GOAL);
		advance(s, 1);
		expect(scoreGoal(s).reached).toBe(false);
	});

	test('victory fires once, including offline, and survives further recordings', () => {
		const s = spectrum();
		s.prisms = prisms.length;
		s.lens = 3;
		const record = () => {
			advance(s, WINDOW);
			for (const i of mixed) s.made[i] = previewEcho(s).goal;
			expect(recordEcho(s)).toBe(true);
		};
		record();
		expect(s.completed).toBe(false);
		expect(s.prisms).toBe(prisms.length);
		s.bits = s.bits.add(STAGE_GOAL - 1024);
		const offline = decode(encode(s, 0), 300000);
		expect(offline.wonOffline).toBe(true);
		expect(offline.game.lens).toBe(3);
		expect(decode(encode(offline.game, 0), 2000).wonOffline).toBe(false);
		advance(s, 300);
		expect(s.completed).toBe(true);
		record();
		expect(scoreGoal(s).reached).toBe(true);
	});

	test('legacy saves keep progress and invalid prism or lens values are rejected', () => {
		const s = spectrum();
		const data = JSON.parse(encode(s, 0));
		for (const key of ['prisms', 'lens', 'completed', 'light']) delete data.game[key];
		expect(decode(JSON.stringify(data), 0).game).toEqual(s);
		for (const bad of [{lens: 4}, {prisms: 1.5}, {prisms: prisms.length + 1}])
			expect(() => decode(encode({...s, ...bad}, 0), 0)).toThrow();
	});
});

describe('Campaign simulations', () => {
	test('every order wins, and both routing and optional resets materially improve the median', () => {
		const active = routes.map(route => play(route, 'focused'));
		for (const run of active) {
			expect(run.firstSeconds).toBeGreaterThan(0);
			expect(run.finished).toBeGreaterThan(run.firstSeconds + 20);
			expect(run.firstSeconds - run.opened[5]).toBeGreaterThan(10);
			expect(run.longestGap).toBeLessThan(30);
			expect(run.lumenTimes).toHaveLength(3);
			expect(run.lumenTimes[0]).toBeGreaterThan(5);
			expect(run.lumenTimes[1] - run.lumenTimes[0]).toBeGreaterThan(3);
			expect(run.lumenTimes[2] - run.lumenTimes[1]).toBeGreaterThan(3);
		}
		const finish = median(active.map(r => r.finished));
		for (const policy of ['fixedLens', 'skipPrisms'] as const) {
			const times = routes.map(route => play(route, policy).finished);
			expect(times.every(Boolean)).toBe(true);
			expect(median(times)).toBeGreaterThan(finish * 1.25);
		}
	}, 20000);

	test('reallocating interest alone opens the first mix sooner even with Max and Auto', () => {
		const defaultRuns = routes.map(route => play(route, 'shopper'));
		const aimed = routes.map(route => play(route, 'shopperLens'));
		expect(defaultRuns.every(run => run.opened[2])).toBe(true);
		expect(aimed.every(run => run.opened[3])).toBe(true);
		// Treat unseen milestones as censored at the 30-minute cutoff.
		for (const i of [2, 3]) {
			const arrival = (runs: typeof aimed) => median(runs.map(run => run.opened[i] ?? 1800));
			expect(arrival(aimed)).toBeLessThan(arrival(defaultRuns) * 0.75);
		}
		expect(aimed.filter(run => run.finished).length).toBeLessThan(routes.length / 2);
	}, 20000);

	test('switching to deliberate play at full RGB rescues a blind opening without restarting', () => {
		for (const route of routes) {
			const blind = play(route, 'random');
			const recovered = play(route, 'recover');
			expect(blind.opened.length).toBeGreaterThanOrEqual(3);
			expect(recovered.opened.slice(0, 3)).toEqual(blind.opened.slice(0, 3));
			expect(blind.firstSeconds).toBe(0);
			expect(recovered.finished).toBeGreaterThan(0);
			expect(recovered.finished - recovered.opened[2]).toBeLessThan(600);
		}
	}, 20000);
});
