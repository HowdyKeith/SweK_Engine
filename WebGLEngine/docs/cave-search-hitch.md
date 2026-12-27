# The cave search that holds up a frame

REGISTERED 2026-12-27, before any of its code. Keith: "Fix the cave search" (backlog cave-search-hitch, from docs/frame-hitch.md section 6).

## 1. What is known

Every 18 s world/caveDwellerSpawns.js looks for caves near the camera, to put two dwellers in them: 81 x 81 columns of land, all in one frame. On the GTX 1080 that frame was traced twice, once with the old water code and once with the new (48.8 ms, where the usual one takes 16). Slow frames near second 12 of a 20 s stretch were seen in all four runs of that job and were not traced.

## 2. What is built

* The search goes on a few columns a frame, and the dwellers are put in when it is finished. It finds what the whole search finds. A place that was filled in or dug open while the search ran is not used.
* A check without a browser, and a peer job that opens the engine page with the old code and with the new: old, new, new, old. In each, five searches 4 s apart (the 18 s shortened, for more readings), every frame in order. Then, with the new code and the 18 s as they are, 26 s under a browser trace.

## 3. The rows

"Over the usual" is the slowest frame from the start of a search to half a second after its dwellers are in, less the median frame of the stretch.

| row | what is asked | hard |
|---|---|---|
| CA1 | The same land, the same centre: the spread search finds the same places in the same order as the old code. Checked without a browser and on the page. | yes |
| CA2 | Over the usual, the middle of the new searches is a quarter or less of the middle of the old ones. | yes |
| CA3 | At most one of the ten new searches has a frame 30 ms or more over the usual. | yes |
| CA4 | The usual frame is not slower by more than 5 percent. | yes |
| CA5 | In the 26 s with the 18 s as they are: which frames are slow, and what ran in them? | reading |

## 4. Forecasts

G1: the slow frame near second 12 was the cave search: with the new code there is none there. G2: a search takes under 3 s from start to finish on the card. G3: putting the dwellers in is not slow itself (under 10 ms).

## 5. What this will not say

As docs/frame-hitch.md section 5: a headless browser with its frame limit off. Dwellers come up to a few seconds later than they did.

## 6. The score (2026-12-27)

Read once on the GTX 1080 ("greener"), 1920 x 1080, by job gate-cavesearchrun-46b97fb9-tqoooa: 8 of 10 green.

| | old | new | new | old |
|---|---|---|---|---|
| over the usual, five searches, ms | 32, 34, 32, 51, 28 | 9, 12, 7, 42, 6 | 7, 76, 57, 6, 8 | 34, 52, 41, 37, 42 |
| usual frame, ms | 15.4 | 16.6 | 16.7 | 15.8 |

- CA1 held: 21 places at 6 centres, none differs.
- CA2 held: 36.7 ms, then 8.6.
- CA3 MISSED: 3 of the ten new searches have a frame 30 ms or more over the usual; one was allowed. (Old: 9 of 10.)
- CA4 MISSED: 15.4 ms, then 16.6, which is 8 percent; 5 were allowed.
- CA5, reading: no slow frame in 26 s of tracing. A search began at 12.35 s of it, and one is noted at 30.35 s, after the frames were read.
- G1 held: a search does begin near second 12, and no frame is slow there now. G2 held: 636 ms at most. G3 held:
  5.9 ms at most.

What the two misses mean is not known from this job. The three slow frames came as a search began, 0.2 s after
one was over, and half a second after one was over; the job did not name what ran in them. The new pages were 0.8 to 1.3 ms slower
in the usual frame, though the search runs in about one frame in seven.

SEEN BEFORE THE READ: in software rendering the first dwellers ever drawn cost a slow frame, old code and new. On
the card they do not (CA5).

## 7. A second reading, registered 2026-12-27 after the score and before its code

CA3 and CA4 stay missed. Old and new were on pages of their own there. Now both take turns on one page: a search every
2.5 s, old, new, old, new, 24 in all, driven from the same place in the frame. Two pages, one beginning with the old
code and one with the new; the second under a browser trace, which names what ran in its slow frames.

| row | what is asked | hard |
|---|---|---|
| CB1 | At most one in ten of the new searches (2 of 24) has a frame 30 ms or more over the usual. | yes |
| CB2 | The median frame of the 2.4 s from the start of a new search is not slower by more than 5 percent than after an old one, on each page. | yes |
| CB3 | What ran in the slow frames that are not the old search? | reading |

Forecasts. G4: there are slow frames that are neither search. G5: they come as often after an old search as after a new
one. G6: CB2 holds; the 8 percent was the difference between openings of the page.

## 8. The score of the second reading (2026-12-27)

Read once on the GTX 1080 by job gate-cavesearchrun-684085c0-tqoppe, 9 of 9 green. 24 old searches and 24 new ones, in
turns on the same two pages.

| | old | new |
|---|---|---|
| over the usual, the middle search | 37.6 ms | 8.4 ms |
| searches with a frame 30 ms or more over the usual | 24 of 24 | 1 of 24 |
| usual frame around a search, first page | 17.70 ms | 17.80 ms |
| usual frame around a search, traced page | 18.20 ms | 18.20 ms |

- CB1 held: 1 of 24, and 2 were allowed. That one came 0.45 s into a new search, on the page without a trace, so what
  ran in it is not known.
- CB2 held on both pages. The 8 percent of CA4 does not come back when both are on one page.
- CB3, reading: of 13 slow frames on the traced page 12 are the old search. The other took 99.9 ms, 2 s after an old
  search: render/skyRenderer.js, in its render, waiting in getParameter.
- G4 held: there are slow frames that are neither search. G5 held as far as so few can say: 3 after an old search was
  over, 2 after a new one. G6 held.

CA3 and CA4 stay missed as they were registered. The second reading says why: slow frames that belong to neither search
come now and then, and two openings of the page differ by more than the search does.

WHAT IS LEFT. About one stray slow frame in 20 to 60 s, 50 to 100 ms long. One of them has a name (the sky's
getParameter); one is not enough to say that they all are that. Backlog: stray-slow-frames.
