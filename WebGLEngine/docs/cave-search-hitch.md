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
