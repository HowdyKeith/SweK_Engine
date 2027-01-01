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
