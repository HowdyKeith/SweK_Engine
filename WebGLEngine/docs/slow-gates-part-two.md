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
