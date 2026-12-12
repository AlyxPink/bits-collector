import Decimal from 'break_eternity.js';

// Keep stable decimal places for moving counters. Truncation keeps the
// displayed balance below a price until it can actually be paid.
const counter = (digits: number, notation: 'standard' | 'scientific' = 'standard') =>
	new Intl.NumberFormat('en-US', {
		notation,
		useGrouping: false,
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
		roundingMode: 'trunc',
	});
const small = counter(2),
	thousands = counter(3),
	large = counter(4, 'scientific');
export function live(x: number | Decimal): string {
	const v = x instanceof Decimal ? x.toNumber() : x;
	if (!Number.isFinite(v)) return 'Max';
	if (v < 10_000) return small.format(v);
	if (v < 1_000_000) return thousands.format(v / 1000) + 'k';
	return large.format(v).replace('E', 'e');
}

export function fmt(x: number | Decimal, digits = 1): string {
	if (x instanceof Decimal && x.gte(1e6)) return x.toExponential(2);
	const v = Number(x);
	if (!Number.isFinite(v)) return 'Max';
	if (Math.abs(v) >= 1e6) return v.toExponential(2).replace('+', '');
	if (Math.abs(v) >= 10000) return (v / 1000).toFixed(1) + 'k';
	if (v !== 0 && Math.abs(v) < 0.1) return v.toPrecision(2);
	return v
		.toFixed(digits)
		.replace(/(\.\d*?)0+$/, '$1')
		.replace(/\.$/, '');
}
export function time(x: number) {
	const t = Math.floor(x);
	return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
		.map((n) => String(n).padStart(2, '0'))
		.join(':');
}
