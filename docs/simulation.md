# First Light pacing simulator

Run these commands from the repository root with the preview service running.

```sh
docker --context rootless compose exec preview bun scripts/strategy.ts
docker --context rootless compose exec preview bun scripts/mixers.ts
docker --context rootless compose exec preview bun scripts/balance.ts
docker --context rootless compose exec preview bun scripts/balance.ts --trace --route=GBRMYC
docker --context rootless compose exec preview bun scripts/balance.ts --interval=3
docker --context rootless compose exec preview bun scripts/balance.ts --basic
docker --context rootless compose exec preview bun scripts/balance.ts --focus --trace --route=RGBYCM
```

The strategy script runs through victory. The balance script runs through the second echo. The default run plays all 36 combinations of the six primary orders and the six mix orders. Use `--route` to choose a single path. `--trace` prints decisions and observed discoveries for the first selected path, including the score rate, gross RGB output and net yield of each mix. Opening a channel or recording an echo can reset resources, so each trace entry shows the state **after** the action.

## How the simulated player decides

1. Start a fresh save and ignite. Check the first two resets once per second. Collect at 8 bits for Clock and 32 bits for Momentum, spending the cores immediately each time. Collect the price of each of the next three Clock levels in separate runs. Push for the first color at level four.
2. After buying the first color, take one decision every eight seconds. `--interval=N` changes the cadence to any positive whole number of seconds. The game advances normally between decisions, including automatic purchases.
3. Open the next channel in the selected order as soon as the engine allows it. Record an echo as soon as the engine considers it ready. Before the first recording, take an available prism. Check interest at most every third decision. Change targets for more than a 10% gain in bits/s, or a 10% reduction in the slowest mix ETA when preparing the first echo. Otherwise rotate among open panels until a legal action succeeds. The newest panel gets the first visit.
4. Try one adjustment on that panel. Red tests high drive for heat, then returns to peak output. Green compares group sizes and tries to complete its discovery. Blue assigns about a quarter of capacity to the dictionary and enables receipt processing. Mixes focus the weakest primary, reclaim inputs or switch resonance modes. With all mixes open before the first echo, compare the slowest ETA every third opportunity. Adjust one share or Reclaim for at least 10% improvement. Keep a minimum 5% share on each mix and preserve Reclaim until the discovery is complete. Enable automation once earned.
5. If no adjustment is due, try the first affordable visible upgrade, then the cheapest available generator. Use bulk purchases only on colors with the appropriate milestone. Preserve a reserve by buying individual Clock or Bus levels only when the price is at most 45% of current cores. Deck modules are always individual purchases.

`--basic` skips prisms, interest targeting and step 4, leaving sliders and automation at their defaults. Compare it with the same route and cadence to estimate the benefit of interacting with controls.

`--focus` models a player who reads each experiment and tries it immediately. On the first run, after checking for a new opening or a recording, the player gives the newest color priority until its discovery is complete. Each decision still covers just one purchase or adjustment. If the experiment needs more funds, the player saves that color and can spend the decision on another panel. As soon as a new opening is affordable, the player takes it, even if the previous experiment is unfinished. The second run follows the default rotation.

| Color | Experiment strategy |
| --- | --- |
| Red | Build up to eight emitters, then push Drive past peak. |
| Green | Grow six cells, increase group size with Junction and try the group with 20 combinations. |
| Blue | Assign a dictionary slot, raise the read limit, then improve capacity and compression. |
| Yellow | Alternate sockets and Temper according to cost. |
| Cyan | Set Reclaim to maximum and buy condensers. |
| Magenta | Build up resonance with harmonics and overtones, then select Recording. |

Use either `--basic` or `--focus` in a run. All profiles call the real engine for time, resets, unlocks, production and purchases.

## Reading the results

- The six opening times are elapsed seconds since ignition, in route order. The two echo durations are measured independently from the start of their respective runs.
- **Actions** counts successful decisions across both runs. Navigation and changing purchase quantity are excluded. **Max gap** measures the longest time between decisions, including the opening sequence.
- **Discoveries** counts completed experiments through the second echo. **Early** lists the experiments completed by the next opening, or by the first echo for the final mix. A low count can signal that players can move on before they have time to explore the current node.
- The summary reports minimum, median and maximum times across selected paths. For even sample sizes it uses the upper middle value. A path that fails to record two echoes within four simulated hours is flagged `STALLED` and the command exits unsuccessfully. Missing times appear as zero in the summary.
- The script measures reproducible strategies. A person may make several purchases in a burst, leave the game idle, or deliberately delay a reset. Use a real playthrough to judge clarity, perceived speed and enjoyment.

## Comparing policies

[The strategy runner](../scripts/strategy.ts) stops at the stage goal. It records once, then pushes for victory. All policies share the opening, always open the next branch when possible and use the same decision cadence. The one-second runs stop at 30 minutes. The slower runs stop at 60 minutes. Reports give the number reaching each milestone and min/upper median/max elapsed seconds among those reaching it. Durations between events are calculated per run before taking the median.

| Policy | Behavior after the opening |
| --- | --- |
| focused | Prioritize the newest experiment and adjust the build as described above. |
| fixedLens | Same policy with interest always on Clock. |
| skipPrisms | Same policy without optional refractions. |
| shopper | Rotate panels, buy available upgrades, use Max when available on colors, enable Auto and take prisms. Keep production settings at their defaults. |
| shopperLens | Add only interest targeting to shopper. |
| random | Take prisms and make one random legal unit purchase or upgrade when possible. No Auto or tuning. Five deterministic seeds per order. |
| recover | Start as random with seed 1. Switch to focused after all three primaries open, keeping the same save. |

### Shared cooling and lumens

These are median times from ignition. A dash means no run reached the milestone before the cutoff.

| Policy | Interval | First echo | Win | Wins |
| --- | ---: | ---: | ---: | ---: |
| focused | 1 s | 7m 19s | 8m 20s | 36/36 |
| fixedLens | 1 s | 12m 45s | 14m 17s | 36/36 |
| skipPrisms | 1 s | 17m 45s | 21m 24s | 36/36 |
| shopper | 1 s | — | — | 0/36 |
| shopperLens | 1 s | 29m 20s (3/36) | — | 0/36 |
| random | 1 s | — | — | 0/180 |
| recover | 1 s | 14m 22s | 15m 19s | 36/36 |
| focused | 3 s | 12m 11s | 13m 44s | 36/36 |
| focused | 8 s | 25m 06s | 28m 34s | 36/36 |

The focused one-second runs received their first three lumens at median times of 9, 17 and 37 seconds after recording. All 36 reached victory with three lumens earned. The recovery runs took a median 5m 30s to win after changing strategy. The eight-second focused runs still completed every experiment before the following opening or the first echo.

### Controlled mixer trial

[The fixture](../scripts/mixers.ts) measures the smallest of the three amounts produced in 60 seconds, the quantity the echo checks. It holds machines, purchases and discoveries constant. Both strategies aim interest at Green for 30 seconds, then Red for 30 seconds. Strong Blue can supply either partner. This creates a window for Cyan followed by a window for Magenta.

1. Evaluate all 10 × 10 × 10 × 21 legal settings for Yellow, Cyan, Magenta and Reclaim. Rates are constant within each half. Replay the best fixed combination on the engine clock to verify the calculation.
2. Start the adaptive run at 10%, 25%, 5% and 50%. Starting one second after the switch, change one setting each second. Reduce Cyan to 5%, raise Reclaim to 95%, raise Yellow to 25%, then Magenta to 15%.
3. All sliders at maximum produced 2,269 units of the limiting mix. The best fixed setting (15%, 20%, 10%, 65%) produced 32,478. The adaptive run produced 43,582, a 34% increase. This is one controlled example of an opportunity to retune. The search covers mixer settings only, with the same interest schedule on both sides. A full campaign may offer different opportunities.

### First white light iteration · 1728770

Median time from ignition unless stated otherwise. The 8-second focused run completed every discovery before the following branch or first recording on every route.

| Policy | Interval | All RGB | First echo | Win | Wins |
| --- | ---: | ---: | ---: | ---: | ---: |
| focused | 1 s | 3m 39s | 6m 41s | 7m 33s | 36/36 |
| fixedLens | 1 s | 5m 04s | 10m 31s | 11m 54s | 36/36 |
| skipPrisms | 1 s | 4m 24s | 12m 46s | 14m 19s | 36/36 |
| shopper | 1 s | 10m 45s | — | — | 0/36 |
| shopperLens | 1 s | 4m 46s | 23m 25s | 24m 53s | 4/36 |
| random | 1 s | 10m 45s | — | — | 0/180 |
| recover | 1 s | 10m 45s | 13m 37s | 14m 32s | 36/36 |
| focused | 3 s | 4m 23s | 11m 20s | 13m 20s | 36/36 |
| focused | 8 s | 7m 22s | 22m 10s | 27m 22s | 36/36 |

Interest targeting alone raised first-mix arrivals from 12/36 to 36/36 for shoppers. Switching to deliberate play after RGB took a median 4m 23s from that point to victory. The blind profile changes several decisions at once. These numbers measure policies, and cannot predict how long a real player will take.
