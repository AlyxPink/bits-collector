# First Light

First Light has eight nodes. Choose your first primary, learn to combine the three, and record a build. Then use that build to produce white light in a new run. The older [pixel progression notes](progression.md) describe the retired prototype.

## Stage goal

Reach **100,000,000,000,000,000 bits** in a single run with an echo playing. The header has 17 logarithmic segments. Each reset clears current bits. Lifetime production remains in statistics. The footer points to the next decision.

The first victory opens free play and survives future resets. The game also checks for victory offline. Older saves keep their resources, unlocks and recordings, begin with zero prisms and target the Clock with interest. Reaching the previous lifetime goal does not grant the new victory.

## Why the opening works this way

The [Prestige Tree analysis](prestige-tree.md) describes the previous build. This iteration tests whether the best use of an investment changes with the immediate goal. [Strategy simulations](simulation.md) compare policies across all 36 opening orders.

[The Prestige Tree's Booster and Generator definitions](https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L281-L897) informed two decisions. Present the whole row so a player can pick by name, then give that choice time to matter. Automate an earlier loop as the next one asks for attention.

First Light starts with a dormant bit. Ignite starts production once. A reset at 8 bits gives one core, enough for a Clock. At 3 bits/s the next 32 bits take about 10.7 seconds. Resetting then buys Momentum. With one Clock level, Momentum raises output from 9 to 18 bits/s as the signal approaches 600. You can push directly or collapse again to invest in more Clock levels. The extra speed can repay the lost progress early on. Later, the next level costs too much time. Collection previews both arrival times. The simulated opening buys through level four and reaches the first color at 50 seconds.

Opening a color banks any earned cores and resets current bits to zero. Other stocks and purchases survive. Momentum keeps its doubling at each primary unlock. Each gate depends on how many branches on the row are already open.

| Row | First | Second | Third |
| --- | ---: | ---: | ---: |
| Primary | 600 | 120,000 | 5,000,000 |
| Mix | 160,000,000 | 3,000,000,000 | 40,000,000,000 |

Milestones depend on each node's highest first-generator level. At the second milestone, Auto can buy one level of that generator every second. Opening the third mix extends Auto to each generator in Collection and RGB. Each purchase must cost at most 45% of the funds remaining at that point. Auto leaves upgrades, routing and recording to the player.

## Returning to Collection

Compound interest turns idle cores into a multiplier of `1 + log10(1 + unspent cores)`. Aim it at the Clock or a single live primary. Spending cores on a generator lowers that multiplier. Once all mixes are open, compare the effect of each target on both bits/s and time to the last required mix. A surge in Blue can increase the score while leaving a shortage of Yellow untouched.

After the first color, five optional prisms appear in order. Each banks outstanding cores and resets only bits. Rebuilding to the previous record pays no duplicate cores. Collection compares time to the next branch with and without a reset at current rates.

| Prism | Bits | Permanent effect |
| --- | ---: | --- |
| Refraction | 30,000 | Double live RGB. |
| Dispersion | 1,500,000 | Multiply interest by 1 + 0.25 per discovery. |
| Alignment | 50,000,000 | Raise Color match from 40× to 400× the weakest gross primary. |
| Afterimage | 1,500,000,000 | Boost the missing primary by twice the effective share. At 50% efficiency a 40% Yellow share gives +40% live Blue. |
| Exposure | 12,000,000,000 | Double future recording samples. |

## What feeds what

Each open primary adds eight bits per unit of gross production. An active recording contributes to this rate. Mixes draw from the smaller of the two inputs, taking equal amounts of both. Each slider stops at 45%, so two mixes cannot consume an entire primary. The wallet receives net production after routing and recovery. Each mix adds three bits per unit, rising to nine with Yellow's discovery. Color match rewards raising the weakest gross primary.

| Node | Decision | Lasting discovery |
| --- | --- | --- |
| Collection | Spend for more clock speed or save cores for interest. Hover an affordable purchase for its net effect. | The first color enables automatic payouts at new signal records. |
| Red | Drive at peak for red, overshoot for heat. Heat can also benefit Green. | Reach 70% heat with eight emitters to boost the Clock with heat. |
| Green | Compare group sizes or lend cells to Blue for two slots and a read port each. After 20 groups of one size, extra groups have diminishing returns. | Make 20 groups to add 6% live RGB per cell. |
| Blue | Balance dictionary and data slots against read capacity. Queue and process credits on actual red spending. | Use a dictionary at 32 reads/s to double automatic core payouts. |
| Yellow | Focus sockets on the color limiting a mix. | Reach +100% focus to triple the score from mixes. |
| Cyan | Trade yield for input recovery and cooling across all three mixes. | Recover 40% to get an extra 10% back from all mixes. |
| Magenta | Amplify live RGB or the signal being recorded. | Record at ×2 amplification to double all mix output. |
| Echoes | Record now, wait for a better sample, or keep producing for more shards. | Playback begins immediately. A fourth recording doubles shard payouts. |

Experiments are optional. Cross-channel upgrades appear when both sides of the interaction exist. The right panel exposes all of a node's available controls, purchases, upgrades and milestones at once. The status bar handles the next objective and short feedback. The map highlights actionable upgrades and the selected node's paths. Reduced motion disables decorative animation.

## Shared cooling

All open mixers draw on a single cooling loop. Adjust any of their shares from any mix panel. Each row shows the resulting output and, after opening the third mix, time remaining for that mix at the current rate. Time spent making excess Yellow can delay the other two. Keeping some Yellow flowing can still be worthwhile for sockets or the missing-color bonus.

- Load adds the open mixers' input shares in percentage points. At 10% Yellow, 15% Cyan and 20% Magenta the load is 45.
- Cooling starts at 39 minus 24 times Red heat as a fraction. At peak Red drive that gives 27. Each 10 percentage points of Cyan recovery from condensers and Reclaim adds 5.5 cooling. The permanent recovery discovery only affects refunds. Stillwater multiplies cooling by 1.5.
- Efficiency is `1 / (1 + (load / cooling)³)`. At capacity, all mixes produce at 50% efficiency. At twice capacity that drops to about 11%. Inputs are drawn in full before refunds. Efficiency applies to output and Afterimage.
- Reclaim trades Cyan yield for cooling and refunds. With Reclaim set to a fraction `r`, Cyan's own multiplier is `2 − 1.8r²`. A setting that helps under high load can cost Cyan once the other two mixes finish.
- Red heat can help the Clock and Green while hurting mix efficiency. Check cooling in Red before deciding to stay above peak.

[The 60-second mixer trial](simulation.md#controlled-mixer-trial) separates this effect from purchase order and click speed.

## Recording contract

The first echo requires 1.5 billion of **each** mix produced during the run, including amounts already spent. The target grows with later recordings. A full 30-second window of samples is required. The weakest mix determines the shard tier. Waiting for four times the target gives two tiers, nine times gives three.

- Record original RGB output including recording modifiers. Playback from earlier loops never enters the recording directly.
- Keep branches, prisms, the interest target, accumulated white light, permanent upgrades, discoveries, peak levels, automation switches, shards, deck modules and up to three recordings. A full deck requires an explicit replacement.
- Reset current bits, cores, live color balances, per-run production totals, color and Collection generator levels, loans, read allocation, group size, receipt balances and the sampling window.
- Play the new recording alongside the rebuilt live channels. Gain starts at 8%. Second deck allows two simultaneous recordings. The first replay reveals two more upgrades per color and in Collection.

Magenta's Live mode applies resonance to live production, which also enters the samples. Recording gives up this live bonus and applies resonance squared to the samples. Tape loop grants both benefits. At ×3 resonance, the choice is ×3 live and ×3 recorded, or ×1 live and ×9 recorded.

## White light

Playback supplies one primary. The other two come from live production. The best of these three products adds bits/s to normal income.

```text
max(
  playback R × min(live G, live B),
  playback G × min(live R, live B),
  playback B × min(live R, live G)
)
```

With 1,000 red playback, 20 live green and 80 live blue, the red pairing adds 20,000 bits/s. Doubling live blue leaves that pairing unchanged. Doubling live green raises it to 40,000. With green playback instead, the same purchase of live green contributes nothing to that pairing. The Echoes panel identifies the current source and limiting primary. Changing the interest target or switching recordings can change both.

## Spending white light

Only the white light term advances the shared lumen budget. Accumulated white light persists across recordings. The first three lumens arrive at 10¹², 10¹⁴ and 10¹⁶ total white light. Another eleven thresholds starting at 2 × 10¹⁷ allow every upgrade in free play. Multiple recordings can also earn more lumens before winning.

One lumen buys one permanent upgrade from the fourteen revealed in Collection and the six colors. Spending a lumen on Stillwater delays an amplifier purchase elsewhere. Deck modules still use shards. Earlier saves keep installed upgrades, which count as spent lumens. The game begins tracking white light on migration and shows the next threshold above those already spent. No light is inferred from lifetime bits.

## Where to change things

| File | Responsibility |
| --- | --- |
| [content.ts](../src/lib/game/content.ts) | English text, prices, limits, branch gates, milestones |
| [engine.ts](../src/lib/game/engine.ts) | Pure TypeScript state and actions, scoring, routing, exact time integration, recording |
| [insights.ts](../src/lib/game/insights.ts) and [goals.ts](../src/lib/game/goals.ts) | Live effects, purchase previews, experiment goals and achievements |
| [save.ts](../src/lib/game/save.ts) | Versioned local save, validation, migration and offline advancement |
| [UI](../src/lib/ui) and [page](../src/routes/+page.svelte) | Map, controls, sound, dialogs, shortcuts, persistence and display clock |

The simulation and UI share the engine. A balance change should include a trace of a representative route and a comparison across all orders. Look for periods with no decision, a single color dominating the entire score, and discoveries players routinely skip. A human playtest is still needed to judge whether each choice feels interesting.
