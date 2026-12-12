import { scoreGoal } from '../src/lib/game/goals';
import { previewPurchase } from '../src/lib/game/insights';
import { describe, expect, test } from 'bun:test';
import {
	advance,
	awaken,
	badge,
	buy,
	canOpen,
	choose,
	collapse,
	coreFactor,
	fresh,
	gate,
	lend,
	nextCore,
	previewEcho,
	rates,
	readyCore,
	recordEcho,
	revealed,
	signal,
	toggleLoop,
	unlock,
	upgrade,
	WINDOW,
} from '../src/lib/game/engine';
import { decode, encode } from '../src/lib/game/save';
import { machines, mixed, primary, upgrades } from '../src/lib/game/content';
import { orders, simulate } from '../scripts/balance';

function running() {
	const s = fresh();
	awaken(s);
	return s;
}
function rig() {
	const s = running();
	s.open.fill(true);
	return s;
}

describe('First light', () => {
	test('no production before ignition, even on restore', () => {
		const s = fresh();
		advance(s, 5000);
		expect(s.bits.toNumber()).toBe(1);
		expect(decode(encode(s, 0), 86400000).game.time).toBe(0);
		expect(awaken(s)).toBe(true);
		expect(awaken(s)).toBe(false);
		expect(s.bits.toNumber()).toBe(0);
		expect(readyCore(s)).toBe(0);
		expect(unlock(s, 1)).toBe(false);
		advance(s, 7.99);
		expect(collapse(s)).toBe(false);
		advance(s, 0.01);
		expect(readyCore(s)).toBe(1);
		expect(nextCore(s)).toBe(32);
		expect(collapse(s)).toBe(true);
		expect(collapse(s)).toBe(false);
		expect(nextCore(s)).toBe(8);
		expect(buy(s, 0, 0)).toBe(true);
		expect(s.bank[0]).toBe(0);
		expect(unlock(s, 1)).toBe(false);
		expect(rates(s).score).toBe(3);
		advance(s, 11);
		expect(readyCore(s)).toBe(2);
		expect(collapse(s)).toBe(true);
		expect(s.levels[0][0]).toBe(1);
		expect(upgrade(s, 0, 0)).toBe(true);
		expect(rates(s).score).toBe(9);
		expect(gate(s, 1)).toBe(160);
		advance(s, 12);
		expect(canOpen(s, 1)).toBe(false);
		advance(s, 1);
		expect(primary.every((i) => canOpen(s, i))).toBe(true);
	});
	test('Momentum crosses its cap at the same time offline and on a high-refresh screen', () => {
		const s = running();
		s.levels[0][0] = 1;
		s.owned[0][0] = true;
		const saved = encode(s, 0);
		const fast = decode(saved, 0).game;
		advance(s, (Math.log(2) * 160) / 9);
		expect(s.bits.toNumber()).toBeCloseTo(160, 8);
		expect(rates(s).clockRate).toBeCloseTo(18);
		const offline = decode(saved, 16000).game;
		for (let i = 0; i < 16 * 144; i++) advance(fast, 1 / 144);
		expect(fast.bits.toNumber()).toBeCloseTo(offline.bits.toNumber(), 7);
		expect(fast.lifetime.toNumber()).toBeCloseTo(160 + 18 * (16 - (Math.log(2) * 160) / 9), 7);
	});
	test('the signal fills each new core interval, then follows the next branch', () => {
		const s = running();
		advance(s, 4);
		expect(signal(s)).toEqual({ from: 0, to: 8, progress: 0.5 });
		advance(s, 4);
		expect(signal(s)).toEqual({ from: 8, to: 32, progress: 0 });
		advance(s, 12);
		expect(signal(s).progress).toBeCloseTo(0.5);
		advance(s, 52);
		expect(readyCore(s)).toBe(3);
		expect(signal(s)).toEqual({ from: 72, to: 128, progress: 0 });
		collapse(s);
		expect(signal(s)).toEqual({ from: 0, to: 8, progress: 0 });
		advance(s, 160);
		expect(unlock(s, 3)).toBe(true);
		const target = gate(s, 2);
		expect(signal(s)).toEqual({ from: 0, to: target, progress: 0 });
		s.bits = s.bits.add(target / 2);
		expect(signal(s).progress).toBeCloseTo(0.5);
		s.bits = s.bits.add(target);
		expect(signal(s).progress).toBe(1);
	});
	test('the first collapse is required even if a player waited past the first color', () => {
		const s = running();
		advance(s, 200);
		expect(unlock(s, 3)).toBe(false);
		expect(collapse(s)).toBe(true);
		expect(s.bank[0]).toBe(5);
		expect(unlock(s, 3)).toBe(false);
	});
	test('a purchase commits to one choice even after overshooting the entire row', () => {
		const s = running();
		advance(s, 8);
		collapse(s);
		buy(s, 0, 0);
		for (const row of [primary, mixed]) {
			for (const [k, id] of row.entries()) {
				const price = gate(s, id);
				s.bits = s.bits.add(price - 1);
				expect(unlock(s, id)).toBe(false);
				s.bits = s.bits.add(1);
				expect(row.filter((i) => canOpen(s, i))).toEqual(row.slice(k));
				s.bits = s.bits.mul(1e6);
				if (row === primary) expect(mixed.some((i) => canOpen(s, i))).toBe(false);
				const kept = s.bank.slice(1);
				const paid = s.bank[0] + readyCore(s);
				expect(unlock(s, id)).toBe(true);
				expect(unlock(s, id)).toBe(false);
				expect(s.bits.toNumber()).toBe(0);
				expect(s.bank[0]).toBe(paid);
				expect(s.bank.slice(1)).toEqual(kept);
				expect(s.levels[0][0]).toBe(1);
				expect(row.some((i) => canOpen(s, i))).toBe(false);
				if (k < 2) expect(gate(s, row[k + 1])).toBeGreaterThan(price);
				expect(s.open[7]).toBe(id === mixed.at(-1));
				s.bank[id] = 1;
			}
		}
		expect(signal(s).progress).toBe(0);
	});
	test('automatic cores pay only new records, including after spending and branching', () => {
		const s = running();
		advance(s, 8);
		collapse(s);
		advance(s, 160);
		unlock(s, 1);
		const before = s.cores;
		expect(buy(s, 0, 0)).toBe(true);
		advance(s, 1);
		expect(s.cores).toBe(before);
		expect(s.bank[0]).toBe(before - 1);
		expect(collapse(s)).toBe(false);
		s.bits = s.bits.add(gate(s, 2));
		advance(s, 1);
		const after = s.cores;
		expect(after).toBeGreaterThan(before);
		expect(readyCore(s)).toBe(0);
		expect(unlock(s, 2)).toBe(true);
		advance(s, 1);
		expect(s.cores).toBe(after);
		expect(s.bank[0]).toBe(after - 1);
	});
});

describe('Discoveries', () => {
	test('cross-channel upgrades only become available when both ends exist', () => {
		const s = running();
		s.open[1] = true;
		s.bank[1] = 1e6;
		expect(revealed(s, 1, 0)).toBe(true);
		expect(upgrade(s, 1, 1)).toBe(false);
		expect(upgrade(s, 1, 2)).toBe(false);
		s.open[2] = true;
		expect(upgrade(s, 1, 1)).toBe(true);
		expect(revealed(s, 1, 2)).toBe(false);
		s.open[3] = true;
		expect(upgrade(s, 1, 2)).toBe(true);
		expect(revealed(s, 5, 2)).toBe(false);
		s.bank[3] = 1e6;
		upgrade(s, 3, 2);
		s.open[5] = true;
		expect(revealed(s, 5, 2)).toBe(true);
		expect(upgrade(s, 1, 4)).toBe(false);
		s.resets = 1;
		expect(upgrade(s, 1, 4)).toBe(true);
	});
	test('primary experiments require actual tuning and keep rewarding a different build', () => {
		const s = rig();
		s.levels[1][0] = 7;
		s.levels[2] = [3, 1, 0];
		s.levels[3] = [5, 2, 0];
		s.dict = 3;
		advance(s, 1);
		expect(s.discoveries.some(Boolean)).toBe(false);
		const before = rates(s);
		const factor = coreFactor(s);
		s.drive = 200;
		s.size = 3;
		s.levels[3][2] = 1;
		advance(s, 1);
		expect(s.discoveries.slice(1, 4)).toEqual([true, true, true]);
		expect(coreFactor(s)).toBe(2 * factor);
		s.drive = 100;
		s.size = 1;
		s.dict = 0;
		advance(s, 1);
		expect(s.discoveries.slice(1, 4)).toEqual([true, true, true]);
		expect(rates(s).clockRate).toBeGreaterThan(before.clockRate);
		expect(rates(s).native[0]).toBeGreaterThan(before.native[0]);
	});
	test('focus, recovery and recording each unlock a lasting mix effect', () => {
		const s = rig();
		s.levels[4][0] = 5;
		s.levels[5][1] = 5;
		s.levels[6][0] = 13;
		advance(s, 1);
		expect(s.discoveries.some(Boolean)).toBe(false);
		s.levels[4][1] = 1;
		s.recycle = 100;
		s.record = true;
		const before = rates(s);
		advance(s, 1);
		expect(s.discoveries.slice(4, 7)).toEqual([true, true, true]);
		const after = rates(s);
		expect(after.mixScore).toBeCloseTo(6 * before.mixScore);
		for (const i of primary) expect(after.flow[i]).toBeGreaterThan(before.flow[i]);
		for (const i of mixed) expect(after.flow[i]).toBeCloseTo(2 * before.flow[i]);
	});
});

describe('Channel interactions', () => {
	test('red trades speed for heat. Green counts combinations without duplicating them', () => {
		const s = rig();
		expect(rates(s).heat).toBe(0.5);
		expect(rates(s).native[0]).toBe(1);
		s.drive = 200;
		expect(rates(s).native[0]).toBeCloseTo(0.8);
		expect(rates(s).heat).toBeCloseTo(0.8);
		expect([1, 2, 3, 4, 5, 6].map((k) => choose(6, k))).toEqual([6, 15, 20, 15, 6, 1]);
		s.levels[2] = [3, 1, 0];
		s.size = 3;
		expect(rates(s).native[1]).toBe(2);
		s.owned[2][5] = true;
		expect(rates(s).native[1]).toBe(2);
		lend(s, 1);
		expect(rates(s).available).toBe(5);
		expect(rates(s).slots).toBe(8);
		lend(s, 6);
		expect(s.loan).toBe(1);
	});
	test('blue has a bottleneck, and the two memory layouts exchange the lead', () => {
		const s = rig();
		s.dict = 1;
		expect(rates(s).native[2]).toBe(8);
		s.levels[3][2] = 5;
		expect(rates(s).native[2]).toBe(10);
		s.levels[3][0] = 3;
		s.dict = 3;
		const small = rates(s).native[2];
		s.owned[3][4] = true;
		s.local = true;
		s.dict = 0;
		expect(rates(s).native[2]).toBeGreaterThan(small);
		s.levels[3][0] = 12;
		s.dict = 4;
		const large = rates(s).native[2];
		s.local = false;
		s.dict = 7;
		expect(rates(s).native[2]).toBeGreaterThan(large);
	});
	test('red rebates cost blue over time and cannot refund themselves', () => {
		const s = rig();
		s.owned[3][2] = true;
		s.cache = 50;
		s.bank[1] = 5;
		buy(s, 1, 0);
		expect(s.pending).toBe(1.25);
		expect(s.credit).toBe(0);
		const rate = rates(s);
		advance(s, 1);
		expect(s.credit).toBeCloseTo(1.25);
		expect(s.pending).toBe(0);
		expect(s.bank[3]).toBeCloseTo(rate.flow[3] + rate.processing - 1.25);
		s.bank[1] = 4.75;
		expect(buy(s, 1, 0)).toBe(true);
		expect(s.pending).toBeCloseTo(4.75 / 4);
		expect(s.credit).toBe(0);
	});
	test('an auto purchase at the exact end of a blue queue keeps its new receipt', () => {
		const s = rig();
		s.owned[3][2] = true;
		s.auto[1] = true;
		s.peak[1] = 15;
		s.cache = 50;
		s.bank[1] = 100;
		s.pending = 3;
		expect(rates(s).processing).toBe(3);
		advance(s, 1);
		expect(s.levels[1][0]).toBe(1);
		expect(s.credit).toBe(0);
		expect(s.pending).toBeCloseTo((machines[1][0][2] - 3) * 0.25);
	});
	test('two individually inferior changes improve matched RGB together', () => {
		const s = rig();
		s.levels[1][0] = 14;
		s.levels[2] = [5, 2, 0];
		s.levels[3][2] = 1;
		s.owned[2][2] = true;
		s.size = 4;
		s.dict = 1;
		const white = () => Math.min(...rates(s).native);
		expect(white()).toBe(10);
		s.drive = 200;
		expect(white()).toBe(10);
		s.drive = 100;
		lend(s, 1);
		expect(white()).toBeCloseTo(2 * (1 + Math.log(35 / 20)) * 2.5);
		s.drive = 200;
		expect(white()).toBeCloseTo(2 * (1 + Math.log(35 / 20)) * 3.4);
	});
	test('mixed inputs cannot be spent twice even with all routes open', () => {
		const s = rig();
		s.route.fill(45);
		s.recycle = 0;
		const q = rates(s);
		for (let i = 1; i <= 3; i++) expect(q.flow[i]).toBeGreaterThanOrEqual(q.gross[i - 1] * 0.1 - 1e-10);
		expect(q.feeds[0]).toBeCloseTo(0.3 * 0.45);
		expect(q.flow[6]).toBeCloseTo(0.45);
	});
	test('all purchases are finite, unique upgrades cannot be rebought, automation keeps a reserve', () => {
		const s = rig();
		s.resets = 1;
		s.cores = 1e40;
		for (let i = 0; i < machines.length; i++) {
			s.bank[i] = 1e40;
			for (let j = 0; j < machines[i].length; j++) {
				expect(buy(s, i, j, true)).toBe(true);
				expect(buy(s, i, j)).toBe(false);
			}
			for (let j = 0; j < upgrades[i].length; j++) {
				expect(upgrade(s, i, j)).toBe(true);
				expect(upgrade(s, i, j)).toBe(false);
			}
		}
		expect(Number.isFinite(rates(s).score)).toBe(true);
		const a = rig();
		a.peak[1] = 15;
		a.auto[1] = true;
		expect(badge(a, 1)).toBe(2);
		advance(a, 1);
		expect(a.levels[1][0]).toBe(0);
		a.bank[1] = 15;
		advance(a, 1);
		expect(a.levels[1][0]).toBe(1);
	});
});

describe('Echoes and persistence', () => {
	test('an echo needs every mix and the complete rolling window, then resets only temporary progress', () => {
		const s = rig();
		s.levels[1][0] = 5;
		s.discoveries[1] = true;
		s.route.fill(0);
		const { goal } = previewEcho(s);
		for (const id of mixed) s.made[id] = goal;
		advance(s, WINDOW - 1);
		expect(recordEcho(s)).toBe(false);
		s.made[5]--;
		advance(s, 1);
		expect(recordEcho(s)).toBe(false);
		s.made[5]++;
		s.levels[1][0] = 1;
		const old = rates(s).native[0];
		advance(s, WINDOW);
		expect(previewEcho(s).native[0]).toBeCloseTo(old);
		expect(recordEcho(s)).toBe(true);
		expect(s.discoveries[1]).toBe(true);
		expect(s.bank[7]).toBe(1);
		expect(s.samples).toHaveLength(0);
		expect(s.levels[1][0]).toBe(0);
		expect(s.made.slice(0, 7).every((v) => v === 0)).toBe(true);
		expect(recordEcho(s)).toBe(false);
	});
	test('recording never includes playback and cannot overwrite a full deck implicitly', () => {
		const s = rig();
		s.owned[0][0] = true;
		s.peak[1] = 32;
		const next = () => {
			advance(s, WINDOW);
			for (const i of [4, 5, 6]) s.made[i] = previewEcho(s).goal;
		};
		expect(recordEcho(s)).toBe(false);
		next();
		const first = previewEcho(s).native;
		expect(recordEcho(s)).toBe(true);
		expect(s.open.every(Boolean)).toBe(true);
		expect(s.owned[0][0]).toBe(true);
		expect(s.peak[1]).toBe(32);
		expect(s.cores).toBe(0);
		expect(rates(s).echoes[0]).toBeCloseTo(first[0] * 0.08);
		next();
		expect(previewEcho(s).native).toEqual(first);
		recordEcho(s);
		next();
		recordEcho(s);
		next();
		expect(recordEcho(s)).toBe(false);
		expect(previewEcho(s).shards).toBe(2);
		expect(recordEcho(s, 1)).toBe(true);
		expect(s.active).toEqual([4]);
		expect(s.loops.map((l) => l.id)).toEqual([4, 3, 2]);
		upgrade(s, 7, 0);
		toggleLoop(s, 2);
		expect(s.active).toEqual([2, 4]);
	});
	test('online, split-tick and offline paths agree, including automation and receipts', () => {
		const a = rig();
		a.owned[3][2] = true;
		a.pending = 50;
		a.cache = 40;
		a.peak[1] = 15;
		a.auto[1] = true;
		advance(a, 0.45);
		const saved = encode(a, 0);
		advance(a, 60);
		for (const fps of [0, 60, 144]) {
			const s = decode(saved, fps ? 0 : 60000).game;
			for (let i = 0; i < 60 * fps; i++) advance(s, 1 / fps);
			expect(s.time).toBe(a.time);
			expect(s.fraction).toBeCloseTo(a.fraction, 6);
			expect(s.bits.toNumber()).toBeCloseTo(a.bits.toNumber(), 6);
			expect(s.pending).toBeCloseTo(a.pending, 6);
			expect(s.credit).toBeCloseTo(a.credit, 6);
			expect(s.levels).toEqual(a.levels);
			expect(s.discoveries).toEqual(a.discoveries);
			previewEcho(s).native.forEach((v, i) => expect(v).toBeCloseTo(previewEcho(a).native[i], 6));
			s.bank.forEach((v, i) => expect(v).toBeCloseTo(a.bank[i], 6));
		}
		expect(decode(saved, 99999999).elapsed).toBe(28800);
	});
	test('early saves without discovery or loan history keep their old progress', () => {
		const s = rig();
		s.loan = 1;
		advance(s, 10);
		const early = JSON.parse(encode(s, 0));
		delete early.game.discoveries;
		delete early.game.lent;
		const restored = decode(JSON.stringify(early), 0).game;
		expect(restored.lent).toBe(true);
		expect(restored.discoveries).toEqual(fresh().discoveries);
		expect(restored.bank).toEqual(s.bank);
		expect(restored.open).toEqual(s.open);
		expect(restored.bits.eq(s.bits)).toBe(true);
	});
	test('the largest group enabled by Seed library survives a save round-trip', () => {
		const s = rig();
		s.owned[7][2] = true;
		s.bank[2] = 1e40;
		buy(s, 2, 0, true);
		buy(s, 2, 1, true);
		s.size = rates(s).maxSize;
		expect(decode(encode(s, 0), 0).game.size).toBe(s.size);
	});
	test('reject malformed or incompatible saves', () => {
		const s = rig();
		expect(() => decode('not json')).toThrow();
		expect(() => decode('{}')).toThrow();
		s.loan = 100;
		expect(() => decode(encode(s))).toThrow();
		s.loan = 0;
		s.bank[1] = -1;
		expect(() => decode(encode(s))).toThrow();
	});
	test('each experiment can finish before the next branch when prioritised', () => {
		for (const colors of orders(primary)) {
			for (const mixes of orders(mixed)) {
				const run = simulate(colors, 8, false, true, mixes, true);
				expect(run.early).toEqual([...colors, ...mixes]);
				expect(run.echoes).toBe(2);
			}
		}
	});
	test('all 36 orders reach a first recording and a faster second one from scratch', () => {
		const routes = new Set<string>();
		for (const colors of orders(primary)) {
			for (const mixes of orders(mixed)) {
				const run = simulate(colors, 8, false, true, mixes);
				routes.add(run.order);
				expect(run.opened).toHaveLength(6);
				expect(run.opened.every((t, i) => t > (run.opened[i - 1] ?? 0))).toBe(true);
				expect(run.echoes).toBe(2);
				expect(run.nextSeconds).toBeGreaterThan(0);
				expect(run.nextSeconds).toBeLessThan(run.firstSeconds);
			}
		}
		expect(routes.size).toBe(36);
	});
});

describe('Purchase previews', () => {
	test('the clock preview includes lost interest without spending cores', () => {
		const s = rig();
		s.levels[0][0] = 10;
		s.owned[0][1] = true;
		s.bank[0] = Math.ceil(1.52 ** 10);
		const before = encode(s, 0);
		const preview = previewPurchase(s, rates(s), 0, 0, false, false);
		expect(preview?.negative).toBe(true);
		expect(encode(s, 0)).toEqual(before);
	});
	test('previewing a red upgrade never consumes credit or creates receipts', () => {
		const s = rig();
		s.credit = 14;
		s.bank[1] = 100;
		s.owned[3][2] = true;
		const before = encode(s, 0);
		expect(previewPurchase(s, rates(s), 1, 0, true, false)).toBeDefined();
		expect(previewPurchase(s, rates(s), 1, 0, false, true)).toBeDefined();
		expect(encode(s, 0)).toEqual(before);
	});
});

describe('Lifetime score target', () => {
	test('starts empty and keeps logarithmic progress through resets and saves', () => {
		const s = fresh();
		expect(scoreGoal(s)).toEqual({ total: 0, target: 1e9, progress: 0, reached: false });
		awaken(s);
		advance(s, 0.5);
		expect(scoreGoal(s).progress).toBeGreaterThan(0);
		advance(s, 9.5);
		expect(scoreGoal(s).progress).toBeCloseTo(1 / 9);
		advance(s, 990);
		const before = scoreGoal(s);
		expect(before.progress).toBeCloseTo(1 / 3);
		expect(collapse(s)).toBe(true);
		expect(scoreGoal(s)).toEqual(before);
		expect(scoreGoal(decode(encode(s, 0), 0).game)).toEqual(before);
	});
	test('keeps the billion visible until both the first echo and the score goal are achieved', () => {
		const s = running();
		s.lifetime = s.lifetime.add(1e9);
		expect(scoreGoal(s)).toEqual({ total: 1e9, target: 1e9, progress: 1, reached: true });
		s.resets = 1;
		expect(scoreGoal(s)).toEqual({ total: 1e9, target: 1e10, progress: 0, reached: false });
		s.lifetime = s.lifetime.mul(125);
		expect(scoreGoal(s).target).toBe(1e12);
		s.lifetime = s.lifetime.div(1000);
		expect(scoreGoal(s).target).toBe(1e9);
	});
});
