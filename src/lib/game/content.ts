export const nodes = [
	{
		name: 'Collection',
		mark: '◆',
		kind: 'Source',
		color: '#f4f4f2',
		hint: 'Reset bits for cores. Buy a Clock to earn bits faster, or let bits build up to open a color.',
	},
	{
		name: 'Red',
		mark: 'R',
		kind: 'Power',
		color: '#ff646d',
		hint: 'Set Drive to the peak for the most red. Push past it to trade red for heat.',
	},
	{
		name: 'Green',
		mark: 'G',
		kind: 'Growth',
		color: '#56ec93',
		hint: 'Try different group sizes. Beyond 20 groups of one size, extra groups produce less green.',
	},
	{
		name: 'Blue',
		mark: 'B',
		kind: 'Memory',
		color: '#79a4ff',
		hint: 'A larger dictionary speeds up reads but leaves less room for data. Add ports when reads hit the limit.',
	},
	{
		name: 'Yellow',
		mark: 'Y',
		kind: 'Fusion',
		color: '#ffdb65',
		hint: 'Mix red and green. Focus your sockets on the color that limits your mix.',
	},
	{
		name: 'Cyan',
		mark: 'C',
		kind: 'Recycling',
		color: '#50e3ec',
		hint: 'Mix green and blue. Raise Reclaim to get more of both colors back at the cost of cyan.',
	},
	{
		name: 'Magenta',
		mark: 'M',
		kind: 'Resonance',
		color: '#fa83d9',
		hint: 'Mix red and blue. Live boosts both output and samples. Recording gives up the live boost to apply it twice to samples.',
	},
	{
		name: 'Echoes',
		mark: 'E',
		kind: 'Prestige',
		color: '#ba9bff',
		hint: 'Record the last 30 seconds of live RGB for your next build. Existing echoes stay out of the recording.',
	},
];
export const pairs = [
	[1, 2],
	[2, 3],
	[1, 3],
];
export const primary = [1, 2, 3],
	mixed = [4, 5, 6];
export const channelGates = [600, 120_000, 5_000_000];
export const mixerGates = [160_000_000, 3e9, 40e9];

export const prisms = [
	{ cost: 30_000, name: 'Refraction', effect: 'Double live RGB.' },
	{ cost: 1_500_000, name: 'Dispersion', effect: 'Each discovery adds 25% to the interest multiplier.' },
	{ cost: 50_000_000, name: 'Alignment', effect: 'Multiply the Color match bonus by 10.' },
	{ cost: 1.5e9, name: 'Afterimage', effect: 'Each mix boosts its missing primary by twice its effective share.' },
	{ cost: 12e9, name: 'Exposure', effect: 'Double new recording samples.' },
];

export type Machine = [name: string, effect: string, cost: number, growth: number, limit: number];
export const machines: Machine[][] = [
	[
		['Clock', 'Add 2 bits/s before multipliers.', 1, 1.52, 100],
		['Bus', '+12% to live RGB per level.', 4, 1.78, 60],
	],
	[
		['Emitter', 'Add one emitter at the current Drive.', 5, 1.18, 300],
		['Heat sink', 'Peak Drive +2.5 points, up to 130% or 190% with Overdrive.', 28, 1.37, 36],
	],
	[
		['Mitosis', 'Add a cell to form more groups.', 3, 2.45, 60],
		['Junction', 'Raise the maximum group size by 1.', 9, 4.2, 30],
		['Adaptation', '+8% green per cell after the first in each group.', 35, 2.7, 50],
	],
	[
		['Memory bank', '+2 memory slots.', 15, 1.7, 90],
		['Codec', 'Boost reads per dictionary entry.', 32, 1.95, 70],
		['Read port', 'Base limit = 8 × ports². Includes 1 free port.', 45, 2.2, 50],
	],
	[
		['Socket', '+18% to the color in focus.', 8, 1.65, 70],
		['Temper', 'Make each socket 12% stronger.', 24, 1.88, 50],
	],
	[
		['Coil', '+22% cyan per level.', 8, 1.65, 70],
		['Condenser', 'Raise maximum recovery by 4 points, up to 80%.', 20, 1.85, 15],
	],
	[
		['Harmonic', '+8% to live RGB or your recording.', 8, 1.75, 65],
		['Overtone', 'Make each harmonic 15% stronger.', 28, 2, 55],
	],
	[
		['Gain', 'Add 2 percentage points to echo playback.', 1, 2, 9],
		['Chorus', '+25% to live RGB per level.', 2, 2, 12],
	],
];

// The final two upgrades on nodes 0–6 use a shared lumen budget.
export const lightThresholds = [
	1e12, 1e14, 1e16, 2e17, 4e17, 8e17, 1.6e18, 3.2e18, 6.4e18, 1.28e19, 2.56e19, 5.12e19, 1.024e20, 2.048e20,
];
export type Upgrade = [name: string, effect: string, cost: number];
export const upgrades: Upgrade[][] = [
	[
		[
			'Momentum',
			'Triple the Clock. It doubles as you approach each primary and keeps the boost when you open it.',
			2,
		],
		['Compound interest', 'Aim 1 + log₁₀(1 + unspent cores) at the Clock or one live color.', 6],
		['Color match', 'Gain 40× your lowest RGB rate as extra bits/s.', 16],
		['Feedback', 'Each milestone adds 5% to live RGB.', 35],
		['Afterglow', '+15% live RGB per echo ever recorded, up to +150%.', 1],
		['Golden clock', 'Double yellow every 10 Clock levels, up to ×8.', 1],
	],
	[
		['Overdrive', 'Allow up to 300% Drive and a 190% peak.', 28],
		['Heat exchange', '+6% green every 5 Emitter levels.', 140],
		['Chromatic debt', 'Every 10 Emitter levels give Blue 2 free slots.', 680],
		['Crossflow', 'Each heat sink also adds 6% red.', 2200],
		['Split rail', 'Let half your emitters stay at peak Drive as you adjust the rest.', 1],
		['Eternal flame', 'Every 2% heat adds 1% to all mixes.', 1],
	],
	[
		['Budding', 'Single cells also produce when you grow larger groups.', 12],
		['Symbiosis', 'Even-sized groups yield twice as much.', 44],
		['Thermotropism', 'Each extra cell adds Red’s heat % to group output.', 160],
		['Mixed culture', 'Also grow groups one size below your setting.', 900],
		['Grafting', 'Each cell lent to Blue adds 15% red.', 1],
		['Mirror colony', 'Also grow the cells left over as a group. Count each size once.', 1],
	],
	[
		['Inline headers', 'The first dictionary slot also holds data.', 42],
		['Burst read', 'Each data slot raises the limit by 1 read/s.', 160],
		['Receipt cache', 'Use blue to process receipts. Get 25% of red spent back as credit.', 580],
		['Sparse index', 'Every 4 data slots add a free dictionary entry.', 2200],
		[
			'Local dictionaries',
			'Spend 1 slot to split memory. Each half gets 2 free entries, up to 4 total per half.',
			1,
		],
		['Cold storage', 'Reads above the limit process receipts for free.', 1],
	],
	[
		['First weld', 'Double yellow yield.', 30],
		['Flywheel', 'The other two colors get 20% of your focus bonus.', 110],
		['Brass filings', '+10% cyan per socket.', 360],
		['Tuning fork', 'Double magenta while you have 5 or more sockets.', 1400],
		['Solar furnace', 'Every 1% heat adds 2% yellow.', 1],
		['Alloy seal', '+1% recording strength per socket.', 1],
	],
	[
		['Gravity feed', 'Double cyan yield.', 30],
		['Root feed', '+8% green per coil.', 110],
		['Fast refunds', 'Blue processes red receipts twice as fast.', 360],
		['Pulse valve', 'Every 4 coils give Magenta a free harmonic.', 1400],
		['Closed loop', 'Recover an extra 10% of the red used by Yellow.', 1],
		['Stillwater', 'Increase shared cooling capacity by 50%.', 1],
	],
	[
		['Hot wire', 'Double magenta yield.', 30],
		['Deep freeze', '+5% blue reads per harmonic, before the limit.', 110],
		['Duet', '+12% yellow per harmonic.', 360],
		['Crossfeed', '+25% cyan per overtone.', 1400],
		['Sideband', 'Your live RGB amplifier also boosts all mixes.', 1],
		['Tape loop', 'Amplify live RGB and your recording at the same time.', 1],
	],
	[
		['Second deck', 'Play two different recordings together.', 2],
		['Hot start', 'Get 8 extra emitters in every run.', 2],
		['Seed library', 'Get 2 extra cells and 1 free junction every run.', 3],
		['Recall', 'Get 2 extra slots and 1 free read port every run.', 3],
		['Crossfade', 'Double the weakest color in your combined playback.', 5],
		['Full spectrum', 'Triple output from all three mixes.', 8],
	],
];
export const milestones = [
	[5, 12, 20],
	[5, 15, 32],
	[3, 7, 10],
	[3, 7, 12],
	[3, 6, 10],
	[3, 6, 10],
	[3, 6, 10],
	[1, 2, 4],
];
export const units = ['cores', 'R', 'G', 'B', 'Y', 'C', 'M', 'shards'];
