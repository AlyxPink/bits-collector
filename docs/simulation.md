# First Light pacing simulator

Run these commands from the repository root with the preview service running.

```sh
docker --context rootless compose exec preview bun scripts/balance.ts
docker --context rootless compose exec preview bun scripts/balance.ts --trace --route=GBRMYC
docker --context rootless compose exec preview bun scripts/balance.ts --interval=3
docker --context rootless compose exec preview bun scripts/balance.ts --basic
docker --context rootless compose exec preview bun scripts/balance.ts --focus --trace --route=RGBYCM
```

The default run plays all 36 combinations of the six primary orders and the six mix orders. Use `--route` to choose a single path. `--trace` prints decisions and observed discoveries for the first selected path, including the score rate, gross RGB output and net yield of each mix. Opening a channel or recording an echo can reset resources, so each trace entry shows the state **after** the action.

## How the simulated player decides

1. Start a fresh save and ignite. Check the first two resets once per second. Collect at 8 bits for Clock and 32 bits for Momentum, spending the cores immediately each time. Save up for the first color.
2. After buying the first color, take one decision every eight seconds. `--interval=N` changes the cadence to any positive whole number of seconds. The game advances normally between decisions, including automatic purchases.
3. Open the next channel in the selected order as soon as the engine allows it. Record an echo as soon as the engine considers it ready. Otherwise rotate among open panels until a legal action succeeds. The newest panel gets the first visit.
4. Try one adjustment on that panel. Red tests high drive for heat, then returns to peak output. Green compares group sizes and tries to complete its discovery. Blue assigns about a quarter of capacity to the dictionary and enables receipt processing. Mixes increase their input share, focus the weakest primary, reclaim inputs or switch resonance modes. Enable automation once earned.
5. If no adjustment is due, try the first affordable visible upgrade, then the cheapest available generator. Use bulk purchases only on colors with the appropriate milestone. Preserve a reserve by buying individual Clock or Bus levels only when the price is at most 45% of current cores. Deck modules are always individual purchases.

`--basic` skips step 4, leaving sliders and automation at their defaults. Compare it with the same route and cadence to estimate the benefit of interacting with controls.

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

## Stage 1 baseline

These are simulated medians across 36 routes, rounded to whole seconds. Echo 2 measures only the second run. They are useful for comparing builds, not a forecast of human session length.

| Profile | Decision interval | First echo | Second echo |
| --- | ---: | ---: | ---: |
| Focus on the newest experiment | 3 s | 8m 41s | 1m 24s |
| Focus on the newest experiment | 8 s | 17m 44s | 3m 12s |
| Rotate between all open nodes | 8 s | 18m 24s | 4m 00s |
| Keep sliders at their defaults | 8 s | 29m 04s | 4m 00s |

The focused eight-second profile reaches the first, second and third primary at median times of 0m 32s, 2m 56s and 6m 48s. The three mixes follow at 9m 28s, 12m 16s and 15m 44s. All six experiments are achievable before their next opening on all 36 routes with this profile. The rotating profile often reaches later branches with experiments left to revisit.
