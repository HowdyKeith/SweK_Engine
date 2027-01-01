# A lighter lifelike fly for the panel (registered 2026-12-31, before its code)

Keith, 2026-12-31, from a list of rounds: "1 through 4, and 6"; this is the first. The rig read the lifelike fly on 2026-12-25 (`docs/fly-real.md`, 6.4): a moving picture in the 420 x 230 panel took the GTX 1080 5.75 ms where the row asked for 4, and the first picture came after 4.23 s where it asked for 2. Both bounds stay.

## 1. What was measured first

`tools/ship/flyRealSplit-selfcheck.mjs` on the rig, 2026-12-31 (peer job `gate-flyrealsplit-76f901ae-tqxk7q`, approved by Keith). It forecast nothing.

**A moving picture.** The card's time, pictures drawn one after the other:

| what is drawn, 420 x 230 | triangles | ms |
|---|---|---|
| as it is | 1,172,026 | 1.92 |
| without the grown hairs / hairs in half as many steps | 829,178 / 1,000,602 | 1.71 / 1.85 |
| without the body's shadows / shadows of a thin body | 653,838 / 696,650 | 1.70 / 1.86 |
| the body thinned for the eye by 2 / 4 thousandths of a mm | 961,897 / 934,338 | 1.58 / 1.48 |
| no body and no hairs: ground, wings, film | 51,896 | 0.94 |
| all of it thinned (2, 4, one step), and that at 1.5 times the panel's size in place of 2 | 229,385 | 1.41 / 1.01 |
| 1920 x 1080 as it is / thinned | 1,172,026 / 229,385 | 6.22 / 5.39 |

**So the 5.75 ms was mostly not work.** Drawn flat out, the same picture takes the same card 1.92 ms. The log of 2026-12-25 already said so in a line nobody drew a conclusion from: 2.06 ms back to back, 5.75 once a screen refresh. With one small picture every 16.7 ms the card has little to do and lowers its clock, and everything on it takes about three times as long. In this measurement the line "once a refresh" came straight after minutes of full load, when the clock was still up, and read 1.92 too. (That the clock is the cause is my reading: neither job recorded the clock while it drew.) A fly with less to draw is still a gain, to slower cards and to the power this one uses; but what the row reads also depends on how low the card then puts its clock, and nobody but the card decides that.

**The first picture**, page's start to finished, in browsers of their own after the card had been in use: 2.85, 2.96 and 3.02 s. Of that the model's worker 1.1, then (one after the other) the room that shines back 0.82, the card's programs 0.58, the first picture 0.3. With the card's side begun while the worker still builds, 2.69, 2.73 and 2.25 s. The avatar's own page is slower than either (4.23 s in the first browser of a job, 3.28 in the second): a cold start costs about a second more.

## 2. What is built

* **Thin lists of triangles** over the points there are (`render/flyRealThin.mjs`, baked to one small file): for the eye one in which no corner of the skin moves by more than a thousandth of a millimetre and the red eyes keep every facet (130,157 of 259,094 triangles); for the lamps' shadows one of four thousandths (21,406). The grown hairs are drawn in half as many steps. All only while the fly moves and only where a dot of the picture is at least 2 thousandths of a millimetre wide, as in the panel. A still picture, the larger view at its size on a screen and every gate that asks for a full fly get the full one. If the file does not come, the full fly is drawn as today.
* **The panel's moving picture at 1.5 times its size** in place of 2, still with four samples a dot.
* **An early start:** the page makes the card's side ready (context, programs, the room that shines back) while the worker builds the model, and asks for the programs before it draws the room, so that the driver can work on both.
* The male gets all of it too: he has the same points in the same order.

## 3. Seen before this was written (practice, in software)

Panel, a walking and a grooming fly. Mean difference over the fly, of 255, between the moving picture and the finished average of the still one: as it is 7.31 and 7.39; thinned, at twice the size 7.86 and 7.83; thinned and at 1.5 times 7.92 and 7.96. Dots of the outline that differ: 55 and 42 of 7,761. **Tried and left:** 2 thousandths for the eye. By the numbers it was hardly worse, but looked at, the facets of the eyes were gone and their glitter with them; that is why the eyes stay whole.

## 4. Forecasts

| id | row | chance |
|---|---|---|
| LA1 | **HARD.** No corner in the baked lists is off by more than its bound, no list names a point that is not there, and baking again gives the same file | 93 |
| LA2 | **HARD.** The finished still picture of the panel, and the moving one of the larger view at 1920 x 1080, are to the last bit what they were before this round | 85 |
| LA3 | The outline: in nine states, him and her, the panel's moving fly differs from the full one in at most 1.5 percent of its dots | 75 |
| LA4 | The picture: over the same states the moving picture is at most a tenth further from the finished average than today's | 65 |
| LA5 | All the page downloads for the model stays at 3.0 MB or less (row FA4's bound) | 92 |
| LB1 | On the rig, back to back in the panel: at most 1.4 ms a picture (today 2.06) | 75 |
| LB2 | On the rig, row FD3 again: the median moving picture in the panel, once a refresh, at most 4 ms | 55 |
| LB3 | On the rig, row FD4 again (1920 x 1080): at most 10 ms, and within a tenth of 6.28 | 75 |
| LB4 | On the rig, row FD6 again: the first picture within 2.0 s of opening the page | 8 |
| LB5 | and at least 0.7 s sooner than the 4.23 s | 55 |
| LB6 | On the rig, row FD5 again: 95 percent of the moving pictures within 20 ms of the one before | 85 |

## 5. What each outcome says

LB2 missed with LB1 held: the card's clock decides that row and not the fly; then a row that reads the card once a refresh cannot be met by drawing less, and I say so and leave the bound where it is. LB4 missed, as I expect: what is left is the model's building, the cold start and the driver; the split of the time says which. LA3 or LA4 missed: a gentler list. The backlog's entry is closed if LB1, LA3 and LA4 hold, with what is left named.

Not part of this: a fly in the air at 1920 x 1080 costs about 24 ms (32 blurred wing beats, no triangle of the body), and stays in the backlog as its own entry.

## 6. Set right after the registration, before anything was run with it

* Section 2 says "where a dot of the picture is at least 2 thousandths of a millimetre wide". A dot of the 1920 x 1080 picture is 3.5 wide and would have been thinned too, against the same sentence and against LA2. What is meant and built is **5 thousandths** (the panel's dot is 17, on a finely ruled screen 8).
* **What "no corner moves by more than" meant.** The tool of section 1's measurement (`thinIndex`, `most`) bounds an average distance to the planes that met in a corner. The new gate's own sum, over single points, found 1 in 100 of the lamps' list 27 thousandths of a millimetre off and one 66, where the text says 4; the eye's worst was 10 where it says 1. As LA1 is worded that would have been a miss. The thinning now looks at every corner that ran into another and at its neighbours' (`near`), and the text is true as it stands: worst 1.00 and 3.99. The lists grew a little: 134,111 triangles for the eye (130,157) and 24,619 for the lamps (21,406), and the file is 0.40 MB.
* The section on the early start did not say what happens when somebody chooses the other fly meanwhile, or when the model does not come: the look that was made ready goes to the fly that is wanted now, and is let go if none comes. The gate found that letting go of any look threw an error (a name I had removed); mended before anything was pushed.

## 7. What came out

### 7.1 Without a card (2026-12-31, `tools/ship/flyRealThin-selfcheck.mjs`)

| id | | what was read |
|---|---|---|
| LA1 | **HELD** | over every 23rd point (and once over every 7th, 18,765 of them) none is further off than 1.00 and 3.99 thousandths of a millimetre; baked again the file is the same. It held only after the thinning was made to look at single corners: section 6 |
| LA2 | **HELD** | not one number differs, in the panel's finished picture of 32 samples and in the moving one at 1920 x 1080, her and him, against the code as it was at 93a257c5f; the gate holds the same against a fly without the lists |
| LA3 | **HELD** | worst 1.03 percent of her dots and 0.95 of his, both singing |
| LA4 | **HELD** | against an average of 12 samples 8.86 of 255 where it was 8.25 (her), 9.13 where it was 8.58 (him): 7 and 6 percent further |
| LA5 | **HELD** | 2.92 MB |

The gate reads LA4 over four of the nine states where there is no card (all nine take a minute and a half more); the numbers above are of all nine.

### 7.2 On the rig

Read once, 2027-01-01 (GTX 1080, peer jobs `gate-flyrealcost-fdda3744-tqxpk5` and `gate-flyrealthin-e6012cd9-tqxqh1`, the card quiet before and after).

| id | | what was read |
|---|---|---|
| LB1 | **HELD** | 1.32 ms a picture back to back (the stopwatch 1.36), where it was 2.06; the bound is 1.4 |
| LB2 | **MISSED** | 6.07 ms, the median of 1,092 moving pictures once a refresh, where it was 5.75; the bound is 4 |
| LB3 | **HELD** | 6.14 ms at 1920 x 1080, 2 percent under 6.28 |
| LB4 | **MISSED**, as forecast | 2.66 s to the first finished picture; the bound is 2.0 |
| LB5 | **HELD** | that is 1.57 s sooner than 4.23; 0.7 was asked for |
| LB6 | **HELD** | 98.62 percent within 20 ms |

The pictures on Windows (LA1 to LA5) read as in 7.1, over all nine states: 42 of 42 checks.

**What it says.** A third less work, and once a refresh the card takes as long as before. That is the outcome section 4 wrote down: the card's clock decides LB2 and not the fly. It fits that the card was busy only 17.5 percent of the time, but its clock was not read during the run, so this is the likeliest reason and not a measured one. The bound of 4 ms stays where it is and is not met; drawing less will not meet it.

**Beside the rows.** The page's thread is busy 7.17 percent of 40 s where it was 6.04 (row FD2 of docs/fly-real.md, bound 5.7, missed then too); this round forecast nothing for it. The larger view has its first picture after 3.09 s where it was 3.28. The model was in memory 2.36 s after the script began, where it was 1.59: making the card ready may hold the model up, or the machine was slower to start; one run cannot tell. That is where to look first for the 0.66 s that are left.

LB1, LA3 and LA4 held, so the backlog's entry is closed by the rule of section 4. Left: 2.66 s against 2.0, and the fly in the air in the large view (23.3 ms), which has its own entry.
