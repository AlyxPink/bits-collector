# First Light rendering

The opening clock produces one bit per second. Players should see the first
fraction of a bit immediately and feel the speed change after buying a Clock.

- `+page.svelte` starts a single `requestAnimationFrame` loop when the signal
  starts. Each frame passes elapsed wall time to `advance`. The engine still
  samples recordings and runs automation on its own one-second boundaries.
- On a visibility change, page exit or component teardown, the game advances
  to the current time and saves. Returning to a suspended tab uses that same
  clock. A reload uses the timestamp in the save. Both paths use the engine's
  eight-hour cap.
- `live` in `format.ts` truncates balances to keep an almost-affordable purchase
  visibly below its price. Fixed decimals and tabular digits keep text stable.
  Larger balances show extra significant digits so that gains remain visible.
- `signal` in `engine.ts` gives the actual fraction of the current interval.
  Before automation each reset reward starts a fresh interval. The opening
  meter draws this fraction directly with no easing or trailing transition.

## Checking the feel

Start a fresh game and wait before pressing Ignite. The single dormant bit
must stay put. After Ignite, sample the counter and meter on successive
animation frames. During the first second, both should change on most frames
at 60 Hz. At eight bits the button becomes active and the meter begins the
next interval. After the first reset, buy a Clock and watch the same eight
bits arrive in roughly a third of the original time. Switching tabs and
returning should credit the elapsed time once.
