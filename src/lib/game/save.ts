import Decimal from 'break_eternity.js';
import { advance, fresh, type Game } from './engine';
import { machines, prisms } from './content';

export const KEY = 'bits-collector:first-light:1';
export const BACKUP = KEY + ':backup';
export const encode = (game: Game, now = Date.now()) => JSON.stringify({ version: 1, game, now });
function valid(value: unknown, base: unknown): boolean {
	if (typeof base === 'number')
		return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value < 1e100;
	if (typeof base === 'boolean') return typeof value === 'boolean';
	if (base instanceof Decimal)
		return (
			typeof value === 'string' &&
			/^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(value) &&
			Number.isFinite(Number(value)) &&
			Number(value) < 1e100
		);
	if (Array.isArray(base))
		return Array.isArray(value) && value.length === base.length && value.every((v, i) => valid(v, base[i]));
	return (
		!!value &&
		typeof value === 'object' &&
		Object.entries(base as object).every(([k, v]) => valid((value as Record<string, unknown>)[k], v))
	);
}

export function decode(text: string, now = Date.now()) {
	const reject = () => {
		throw new Error('Invalid or incompatible First Light save.');
	};
	if (text.length > 100000) reject();
	const data = JSON.parse(text);
	const s: Game = data?.game;
	if (s && typeof s === 'object') {
		if (s.prisms === undefined) s.prisms = 0;
		if (s.lens === undefined) s.lens = 0;
		if (s.completed === undefined) s.completed = false;
		if (s.light === undefined) s.light = 0;
	}
	if (s && typeof s === 'object' && s.lent === undefined) s.lent = s.loan > 0;
	if (s && typeof s === 'object' && s.discoveries === undefined) s.discoveries = fresh().discoveries;
	if (
		data?.version !== 1 ||
		!Number.isFinite(data?.now) ||
		!s ||
		!valid({ ...s, loops: [], samples: [], active: [] }, fresh())
	)
		reject();
	for (const key of ['bits', 'lifetime', 'best'] as const) s[key] = new Decimal(s[key]);
	const integer = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;
	if (
		!s.open[0] ||
		!integer(s.prisms, prisms.length) ||
		!integer(s.lens, 3) ||
		!s.open[s.lens] ||
		s.fraction >= 1 ||
		!integer(s.drive * 2, s.owned[1][0] ? 600 : 400) ||
		s.drive < 5 ||
		!integer(s.size, 33) ||
		s.size < 1 ||
		!integer(s.dict, 400) ||
		!integer(s.loan, 2 + s.levels[2][0] + (s.owned[7][2] ? 2 : 0)) ||
		!integer(s.cache, 90) ||
		!integer(s.recycle, 100) ||
		!integer(s.target, 3) ||
		s.target === 0 ||
		s.route.some((n) => !integer(n, 45)) ||
		s.levels.some((arr, i) => arr.some((v, j) => !integer(v, machines[i][j][4])))
	)
		reject();
	if (!Array.isArray(s.samples) || s.samples.length > 30 || s.samples.some((row) => !valid(row, [0, 0, 0])))
		reject();
	if (
		!Array.isArray(s.loops) ||
		s.loops.length > 3 ||
		s.loops.some((v) => !valid(v, { id: 0, native: [0, 0, 0], duration: 0 })) ||
		!Array.isArray(s.active) ||
		s.active.length > (s.owned[7][0] ? 2 : 1) ||
		s.active.some((id) => !s.loops.some((v) => v.id === id))
	)
		reject();
	const elapsed = s.started ? Math.min(28800, Math.max(0, (now - data.now) / 1000)) : 0;
	const completed = s.completed;
	advance(s, elapsed);
	return { game: s, elapsed, wonOffline: !completed && s.completed };
}
