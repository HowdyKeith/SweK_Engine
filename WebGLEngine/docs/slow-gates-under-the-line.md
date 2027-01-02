# Slow gates under the 3 s line (registered 2027-01-01, before any gate or module was changed)

Keith, 2027-01-01: "1, 2, and 3, and 5"; this is the last. A release's quick sweep runs every gate that took under 3,000 ms at its last timing and leaves the rest to slower rounds. The shared record holds 1,181 of 3,522 gates over that line (33.5%, against a ceiling of 34%), and 118 of them stand between 3.0 and 4.6 s. The aim is to bring as many of these under it as the same work, done faster, allows. No gate loses a row, no bound moves, and no gate is timed again until it happens to read low.

## Seen before this was written

* The 118 were run once each on the cloud computer with a profiler, two other browser gates at work beside them (51 of them read when this was written).
* About a third spend most of their time waiting for a page, and much of that is a fixed pause ("wait 700 ms, then read"). 58 gates under 9 s have such pauses; for 22 of them the pauses written in the file are longer than what they are over the line. `stellarPage` pauses 2.15 s in a run of 3.1 s.
* The rest calculate. The fight and submarine code was written out for speed in an earlier round; what is left there is spread thin. Some loops stand out: `kinetics.mjs` makes new arrays in every step of its integration, `ising.js` works out one of five possible exponentials for every spin, `markerSingleSource` strips the comments of every file although only a few hold the names it looks for, `updateInto` of `pilotSubCircuitState.mjs`, and `aimSolution` of `flightGuns.mjs`, which some forty gates share.
* The scanner that strips comments (522 gates use it) can be had 25% faster with the same bytes over all 9,748 files; the whole tree costs it about a second, so that is a quarter of a second for a gate that reads everything.

## How

1. **Pauses.** A new helper asks the page for what the row reads, again and again, until the row's own condition holds or the old pause is over. So a page that is wrong is waited for as long as before and fails as before. Where a row says that NOTHING happens, or that no error came, the pause stays, or the wait is for frames that were really drawn.
2. **Loops.** Same operations in the same order on plain numbers, so the same bits; each rewritten loop is held against the old one, kept in its gate, with `Object.is`.

## Forecasts

"Under the line" is worked out, as the shared record belongs to another computer: a gate's reading in that record times (its time now / its time before), both the median of three runs here, taken in turn, old and new, on a quiet computer. Under 3,000 counts.

| id | forecast | chance |
|---|---|---|
| SG1 | of the 22 whose pauses are longer than what they are over the line, 17 or more come under it | 0.7 |
| SG2 | by faster loops 8 or more others come under it | 0.55 |
| SG3 | both together: 27 or more | 0.55 |
| SG4 | no gate loses a row: each prints at least the rows it did, all of them passing | 0.95 |
| SG5 | the gates with fewer pauses are as steady: 5 runs each with three others beside them, not one red | 0.75 |
| SG6 | every rewritten loop gives the old one's bits | 0.9 (a hard row: one that does not is not taken) |

## What will be done with it

Everything that holds SG4 to SG6 stays, whether or not its gate comes under the line. The ceiling of `sweepCoverage-selfcheck.mjs` is not touched here: it counts the shared record, which only moves when its own computer times the gates again at a release. The backlog's entry then says what share is expected, and what was not tried.

## What it will not say

That a release check becomes shorter: a gate that comes under the line is run MORE often than before. What it buys is that a break in one of them is seen at once and not rounds later.

## RESULT (2027-01-01)

81 gates were timed: those between 3 and 9 s in the shared record that reach a changed file (of those that only reach the scanner, the twelve under 4 s). Three runs each of the old and the new tree, one at a time, in turn, on the quiet cloud computer: 486 runs.

| id | asked | came | |
|---|---|---|---|
| SG1 | 17 or more of the 22 | **16** | missed by one |
| SG2 | 8 or more others | 8 | held, only just |
| SG3 | 27 or more together | 24 | missed |
| SG4 | no gate loses a row | none did, and not one red in 486 runs | held |
| SG5 | 5 runs with three others beside | 19 gates, 95 runs, not one red | held |
| SG6 | the same bits | every loop, held in `fastLoops-selfcheck.mjs` | held |

The 24 that should come under the line, in ms: the shared record's reading, the old and the new median here, and what the record should say.

| gate | record | old here | new here | expected |
|---|---|---|---|---|
| lensingPage | 4479 | 4431 | 480 | 485 |
| stellarPage | 3146 | 3142 | 685 | 686 |
| frontDoor | 3375 | 3414 | 741 | 733 |
| ecologyPage | 4927 | 5006 | 959 | 944 |
| reactorPage | 4198 | 4165 | 1247 | 1257 |
| dockRows | 4126 | 4086 | 1356 | 1369 |
| recordFloat | 3259 | 3242 | 1498 | 1506 |
| flyConnectomePage | 4636 | 4785 | 1985 | 1923 |
| bellPage | 3258 | 3246 | 1930 | 1937 |
| shipyard | 5361 | 5444 | 2208 | 2174 |
| cameraControls | 3230 | 3296 | 2312 | 2266 |
| gitEconomy | 6897 | 6929 | 2372 | 2361 |
| gpuOrbits | 4049 | 3713 | 2232 | 2434 |
| blobarium | 5497 | 5580 | 2558 | 2520 |
| releasePanelRoute | 6493 | 6607 | 2671 | 2625 |
| ffmpegWasmBridge | 3065 | 3043 | 2838 | 2859 |
| kinetics | 3100 | 3392 | 580 | 530 |
| markerSingleSource | 3487 | 2896 | 714 | 860 |
| bellBind | 4463 | 5228 | 1384 | 1181 |
| cartPole | 5144 | 5380 | 1433 | 1370 |
| seedSpread | 3267 | 2660 | 1163 | 1428 |
| ising | 3496 | 3572 | 1567 | 1534 |
| cartPoleBind | 4393 | 5070 | 3213 | 2784 |
| takeSineHelmNoCannon | 3089 | 2568 | 2480 | 2983 |

* Of the six of the 22 that did not make it, three had no pause that could go: `seaThree` and `snowDeformPage` watch for 2.5 s that nothing happens, `tvOut` measures real time. `verifiedPolygonIntersection` (3,141), `blobulatorSkins` (3,371) and `oceanDefaultPage` (4,070) lost their pauses and really work the rest.
* The eighth of SG2, `takeSineHelmNoCannon` (2,983), is so near the line that the next reading may put it back; it gained 3%. Seven is the safer number.
* Faster without crossing: `binderBudget` went from 4.9 to 2.2 s here and is still expected at 3.8 in the record. The fights that reach `flySteering` gained a tenth or less, and the scanner's quarter a tenth in the gates that read the whole tree. Many of the 57 that reach a changed loop and did not cross show no difference beyond the noise.
* If the record's own computer agrees, the share over the line goes from 33.5% (1,181 of 3,522) to about 32.9%, against the ceiling of 34%: some twenty gates of room, which is what a few weeks of new gates use up.

**Not tried:** the 58 gates with pauses that stand further over the line than their pauses are long; starting one browser for several page gates; and the fights themselves, where no single loop stands out any more.
* Put back, 2027-01-01: one of the seven loops, `mean` in `brain/rl/coactReflex.mjs`, belongs to the fly-training chat and was not mine to edit. It is as that chat left it; the sums were the same either way, and the gates that crossed the line are timed again in part two.
