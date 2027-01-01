# Slow gates under the 3 s line, part two (registered 2027-01-01, before any of its gates was changed)

Keith, 2027-01-01: "do the first picture, garden fly misses, and faster release checks, and 5." Part one is `docs/slow-gates-under-the-line.md`. Left from it: the browser gates whose fixed pauses are shorter than what they are over the line, and one browser for several page gates.

## Seen before this was written

* The pauses of 32 gates were read in their files, and the shared record's times. Nothing was timed.
* Four of them (`roundhouseRoutes`, `universeWire`, `universeJournal`, `discovery`) are changed on other chats' branches and are left alone. `aiPresenceOrbWidget` waits out the widget's own holds of 1.2, 4.0 and 4.2 s; `avatarVoice`, `peerJobsBundle`, `flyTv`, `temporalLive`, `pilot6dofMlpPage` and `spaceBackdropPage` measure over real time or already ask again and again. They stay as they are.

## How

As in part one: where a row reads what has come to be, `until` of `tools/ship/askPage.mjs` asks again until the row's own condition holds, for no less time than the old pause. Where a row says that nothing happens, the pause stays or becomes frames that were really drawn.

The 21: `economyLockstep`, `esFleetSize`, `seaPicker`, `stageInfo`, `rigJobs`, `slugRig`, `orreryAuthor`, `demoChrome`, `compassView`, `serverZoom`, `firewallBanner`, `spriteStackRun`, `mpmGpuPage`, `phoneQR`, `cartPolePage`, `dockNotify`, `avatarBodies`, `flyBridgeCold`, `dogfightModels`, `flyBrainPage`, `freshMachine`.

**One browser for several gates.** First only measured: what a start of Chromium and its end cost here, the median of 15, alone. Every gate is a process of its own, so sharing means a browser that outlives them, and then a page that hangs or a crash in one gate reaches the next. It is built only if it would save 0.5 s a gate or more.

## Forecasts

Timing as in part one: old and new three times each, in turn, on a quiet computer; the expected reading is the shared record's times new / old; under 3,000 ms counts.

| id | forecast | chance |
|---|---|---|
| SP1 | 6 or more of the 21 come under the line | 0.5 |
| SP2 | the 21 together take at most 0.75 of their time | 0.6 |
| SP3 | no gate loses a row, and all rows pass | 0.95 (hard: one that does not hold it goes back) |
| SP4 | the changed gates, 5 runs each with three others beside them: not one red | 0.7 |
| SP5 | a browser's start and end cost under 0.5 s, so no shared browser is built | 0.7 |

## What it will not say

The same as part one: a gate under the line is run more often, not less; the saving is that a break is seen at once. The shared record moves only when its own computer times the gates again.

## RESULT (2027-01-01)

| id | asked | came | |
|---|---|---|---|
| SP1 | 6 or more of the 21 | **4** | missed |
| SP2 | at most 0.75 of their time | 0.65 for the eighteen that were changed; about 0.70 with the three that were not | held |
| SP3 | no gate loses a row | none did; 108 runs, old and new in turn, all green in the end (see `stageInfo`) | held |
| SP4 | 5 runs with three beside | 90 runs, not one red | held |
| SP5 | a browser costs under 0.5 s | start and first page 81 ms, end 37 ms (the library 141 ms) | held: no shared browser |

Medians in ms: the shared record, old and new here, and what the record should say.

| gate | record | old here | new here | expected |
|---|---|---|---|---|
| phoneQR | 9896 | 10139 | 841 | **821** |
| rigJobs | 5832 | 5995 | 1012 | **984** |
| orreryAuthor | 5249 | 1934 | 529 | **1436** |
| stageInfo | 6191 | 6563 | 1753 | **1654** |
| slugRig | 4330 | 5791 | 4747 | 3549 |
| economyLockstep | 8872 | 9002 | 4006 | 3948 |
| flyBridgeCold | 4992 | 5269 | 4185 | 3965 |
| freshMachine | 4682 | 4702 | 3985 | 3968 |
| esFleetSize | 7061 | 7674 | 4341 | 3994 |
| serverZoom | 5691 | 5897 | 4291 | 4141 |
| spriteStackRun | 5252 | 5810 | 5155 | 4660 |
| seaPicker | 6763 | 6748 | 5754 | 5767 |
| dogfightModels | 8604 | 6570 | 4456 | 5836 |
| compassView | 7855 | 9148 | 7736 | 6643 |
| dockNotify | 12730 | 14215 | 9697 | 8684 |
| cartPolePage | 13625 | 13749 | 10341 | 10248 |

* Two gained nothing (`firewallBanner`, `avatarBodies`) and are as they were. In three no pause could go: `demoChrome` and `mpmGpuPage` give a page time to throw, `flyBrainPage` watches a paused fly stand still.
* The pages were broken six ways to see the gates still go red: five did. In the sixth, `economyLockstep` with its clock stopped at tick 40, nothing went red, and the old gate's rows would not have either: they ask for more than 20.
* **Found on the way, in the start page and not mended here:** a drawer chip pressed in the first instant, before the info tab has loaded, brings up its panel but leaves the gauges and the avatar standing beside it. `stageInfo` used to pause past that; it now waits for the info tab by name. Mended the same day (backlog: start-page-early-chip).
* What is left over the line by pauses alone is used up: the sixteen now spend their time on real work. This line of work is finished.
