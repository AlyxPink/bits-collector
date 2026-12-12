# First Light

This branch implements one stage with eight nodes. The first echo is the stage ending. Play can continue with new builds. Later stages are outside this build. The older [pixel progression notes](progression.md) describe the retired prototype.

## Lifetime goal

The header tracks one billion bits produced across all runs. The first track has nine segments, with endpoints at 10, 100, 1,000 and so on. The first segment starts at zero and the rest each cover a tenfold increase. Hover for the next mark. The footer still points to the next immediate decision.

The stage ending and lifetime goal can happen in either order. The first recording never depends on hitting one billion. Once both are complete, the header tracks the next power of ten in free play. The game derives this from lifetime production and the recording count, so existing saves keep their progress.

## Why the opening works this way

The [Prestige Tree analysis](prestige-tree.md) revisits these assumptions after playtesting. Its suggested experiments are design proposals. This page describes the playable build.

[The Prestige Tree's Booster and Generator definitions](https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L281-L897) informed two decisions. Present the whole row so a player can pick by name, then give that choice time to matter. Automate an earlier loop as the next one asks for attention.

First Light starts with a dormant bit. Ignite starts production once. A reset at 8 bits gives one core, enough for a Clock. At 3 bits/s the next 32 bits take about 10.7 seconds. Resetting then buys Momentum. Production starts at 9 bits/s and rises continuously to 18 as the signal reaches 160 bits, about 12.3 seconds later. Timing assumes immediate purchases. Waiting or taking smaller resets is legal.

Opening a color cashes in earned cores and resets the current bits to zero. This also applies after a long absence, so players cannot accidentally open a whole row at once. Other stocks and purchases survive. Momentum keeps its current doubling at each primary unlock. Milestones depend on the highest first-generator level reached, even after recording. Automatic purchases buy one first-generator level per second if it costs at most 45% of that node's funds.

| Row | First | Second | Third |
| --- | ---: | ---: | ---: |
| Primary | 160 | 28,000 | 520,000 |
| Mix | 1,800,000 | 9,300,000 | 85,000,000 |

## What feeds what

Each open primary adds eight bits per unit of gross production. An active recording contributes to this rate. Mixes draw from the smaller of the two inputs, taking equal amounts of both. Each slider stops at 45%, so two mixes cannot consume an entire primary. The wallet receives net production after routing and recovery. Each mix adds three bits per unit, rising to nine with Yellow's discovery. Color match rewards raising the weakest gross primary.

| Node | Decision | Lasting discovery |
| --- | --- | --- |
| Collection | Spend for more clock speed or save cores for interest. Hover an affordable purchase for its net effect. | The first color enables automatic payouts at new signal records. |
| Red | Drive at peak for red, overshoot for heat. Heat can also benefit Green. | Reach 70% heat with eight emitters to boost the Clock with heat. |
| Green | Compare group sizes or lend cells to Blue. After 20 groups of one size, extra groups have diminishing returns. | Make 20 groups to add 6% live RGB per cell. |
| Blue | Balance dictionary and data slots against read capacity. Queue and process credits on actual red spending. | Use a dictionary at 32 reads/s to double automatic core payouts. |
| Yellow | Focus sockets on the color limiting a mix. | Reach +100% focus to triple the score from mixes. |
| Cyan | Trade yield for a refund on green and blue inputs. | Recover 40% to get an extra 10% back from all mixes. |
| Magenta | Amplify live RGB or the signal being recorded. | Record at ×2 amplification to double all mix output. |
| Echoes | Record now, wait for a better sample, or keep producing for more shards. | Playback begins immediately. A fourth recording doubles shard payouts. |

Experiments are optional. Cross-channel upgrades appear when both sides of the interaction exist. The right panel exposes all of a node's available controls, purchases, upgrades and milestones at once. The status bar handles the next objective and short feedback. The map highlights actionable upgrades and the selected node's paths. Reduced motion disables decorative animation.

## Recording contract

The first echo requires 1.5 million of **each** mix produced during the run, including amounts already spent. The target grows with later recordings. A full 30-second window of samples is required. The weakest mix determines the shard tier. Waiting for four times the target gives two tiers, nine times gives three.

- Record original RGB output including recording modifiers. Playback from earlier loops never enters the recording directly.
- Keep branches, permanent upgrades, discoveries, peak levels, automation switches, shards, deck modules and up to three recordings. A full deck requires an explicit replacement.
- Reset current bits, cores, live color balances, per-run production totals, color and Collection generator levels, loans, read allocation, group size, receipt balances and the sampling window.
- Play the new recording alongside the rebuilt live channels. Gain starts at 8%. Second deck allows two simultaneous recordings. The remaining two upgrades per color and Collection unlock on the first replay.

## Where to change things

| File | Responsibility |
| --- | --- |
| [content.ts](../src/lib/game/content.ts) | English text, prices, limits, branch gates, milestones |
| [engine.ts](../src/lib/game/engine.ts) | Pure TypeScript state and actions, scoring, routing, exact time integration, recording |
| [insights.ts](../src/lib/game/insights.ts) and [goals.ts](../src/lib/game/goals.ts) | Live effects, purchase previews, experiment goals and achievements |
| [save.ts](../src/lib/game/save.ts) | Versioned local save, validation, migration and offline advancement |
| [UI](../src/lib/ui) and [page](../src/routes/+page.svelte) | Map, controls, sound, dialogs, shortcuts, persistence and display clock |

The simulation and UI share the engine. A balance change should include a trace of a representative route and a comparison across all orders. Look for periods with no decision, a single color dominating the entire score, and discoveries players routinely skip. A human playtest is still needed to judge whether each choice feels interesting.
