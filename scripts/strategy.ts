import { orders, simulate } from './balance';
import { mixed, primary } from '../src/lib/game/content';

export const routes = orders(primary).flatMap((rgb) => orders(mixed).map((mixes) => ({ rgb, mixes })));
type Route = (typeof routes)[number];
const policies = ['focused', 'fixedLens', 'skipPrisms', 'shopper', 'shopperLens', 'random', 'recover'] as const;
export type Policy = (typeof policies)[number];

export function play(route: Route, policy: Policy, interval = 1, seed = 1, limit = 1800) {
	const plans = policy !== 'random';
	const shopper = policy === 'shopper' || policy === 'shopperLens';
	return simulate(route.rgb, interval, false, plans, route.mixes, plans && !shopper, {
		finish: true,
		limit,
		noPrisms: policy === 'skipPrisms',
		noLens: policy === 'fixedLens' || policy === 'shopper',
		shopper,
		randomSeed: policy === 'recover' || !plans ? seed : undefined,
		recoverAtRGB: policy === 'recover',
	});
}

export function median(values: number[]) {
	return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

if (import.meta.main) {
	for (const interval of [1, 3, 8]) {
		for (const policy of policies) {
			if (interval !== 1 && policy !== 'focused') continue;
			const limit = interval === 1 ? 1800 : 3600;
			const rows = routes.flatMap(route =>
				Array.from({ length: policy === 'random' ? 5 : 1 }, (_, i) =>
					play(route, policy, interval, i + 1, limit)),
			);
			function report(values: number[]) {
				const observed = values.filter(Boolean);
				const stats = observed.length
					? ' (' + [Math.min(...observed), median(observed), Math.max(...observed)].join('/') + 's)'
					: '';
				return observed.length + '/' + rows.length + stats;
			}
			console.log(policy, interval + 's decisions, limit', limit + 's',
				'| all RGB', report(rows.map(r => r.opened[2])),
				'| first mix', report(rows.map(r => r.opened[3])),
				'| all mixes', report(rows.map(r => r.opened[5])),
				'| echo', report(rows.map(r => r.firstSeconds)),
				'| win', report(rows.map(r => r.finished)),
				'| post-echo', report(rows.map(r => r.finished ? r.finished - r.firstSeconds : 0)),
				'| RGB to win', report(rows.map(r => r.finished ? r.finished - r.opened[2] : 0)),
			);
		}
	}
}
