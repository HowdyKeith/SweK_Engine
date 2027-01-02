# The lifelike fly in the air, and its first picture (registered 2027-01-01, before the code of either)

Keith, 2027-01-01, from a list of rounds: "1, 2, and 3, and 5". These are the first two. The rig's GTX 1080 read both on 2027-01-01 (`docs/fly-real-light.md`, 7.2): a fly in the air takes it 23.34 ms a picture at 1920 x 1080 (taking off 23.45, singing 9.46, every other state about 6), and the first finished picture comes 2.66 s after the page is opened, where 2 s were asked for.

## 1. What was seen first (practice, in software)

**The wings.** In the air both wings are drawn as 32 see-through copies, one for each moment of the stroke, over 760,000 of the picture's 2,073,600 dots, with four samples a dot. Fewer copies were tried, at one moment of a flight; the mean difference from 32 copies over the wings' dots, of 255: 24 copies 1.75, 16 copies 2.37, 12 copies 3.73, 8 copies 4.69. Looked at beside each other, 16 copies begin to show single wings and 8 plainly do. **So fewer copies are not taken.**

**The start.** The page's own time marks, one run here: the model is asked for 0.09 s after the page is opened, and the worker begins at 1.62 s, 0.01 s after the card's side is ready. A browser starts a module worker with the help of the page's own thread, and that thread was busy making the card ready. So the early start of the last round and the model wait for each other. Whether the rig does the same was not read; the model that came into memory later there (2.36 s in place of 1.59) fits it.

## 2. What is built

* **A. A layer of its own for the haze.** While the fly moves, its wings beat in full (the state in which they have no veins any more) and the picture is large, the 32 copies are drawn into a picture of half the width and half the height, with one sample a dot, and that is laid over the sharp fly. What stands in front of a wing still hides it: the layer is drawn against the fly's own depth, and along the fly's edges each dot takes the haze from those neighbours that lie at its own depth. A still picture, the small panel and every other state are drawn as today.
* **B. The worker first.** The page waits with the card's side until the worker says that it has begun, and not longer than a quarter of a second. The worker says so before it fetches anything.

## 3. Forecasts

| id | row | chance |
|---|---|---|
| RA1 | **HARD.** Every picture that does not use the layer is to the last bit as before: still pictures, the panel, and the large view of a fly that rests, walks or sings | 88 |
| RA2 | In the air at 1920 x 1080 the picture with the layer is nearly the one without it: over the wings' dots the mean difference is at most 0.6 of 255, and at most a quarter of what 16 copies differ | 70 |
| RA3 | No seam along the body: within 4 dots of the body's outline 99 of 100 dots differ by at most 10 of 255 | 55 |
| RA4 | The first picture in the air needs no program that was not made before the first picture of all | 80 |
| RA5 | On the rig: a fly in the air at 1920 x 1080 takes at most 14 ms, the median | 75 |
| RA6 | and at most 10 ms | 45 |
| RA7 | On the rig: every other state within a tenth of the last reading (5.93, 5.93, 5.93, 6.14, 6.03, 9.46, 5.72) | 72 |
| RB1 | Here, in software: the worker begins before the card's side is begun, and the model is in memory at least 0.5 s sooner than in the same page without the wait | 85 |
| RB2 | On the rig: the first finished picture comes within 2.0 s of opening the page (row FD6 again) | 45 |
| RB3 | and at least 0.3 s sooner than 2.66 s | 65 |

**What the outcomes mean, written now.** RA2 or RA3 missed: the layer is not used as it is; a gentler one (three quarters of the size) is tried once and scored against the same rows, and if that misses too the fly stays as it is. RA5 held: the backlog's entry is closed. RA5 missed: the layer stays if it is faster at all and RA2 and RA3 hold, and the entry says what is left. RB2 missed with RB3 held: the wait was worth it and what is left is named from the page's marks. The bound of 2 s is not moved.

## RESULT, the rows read here (2027-01-01)

| id | asked | came | |
|---|---|---|---|
| RA1 (hard) | every picture without the layer as before, to the last bit | rest, walk, singing, taking off, every still picture and the panel: 0 dots differ | held |
| RA2 | mean difference at most 0.6 of 255 and a quarter of what 16 copies differ | 0.19 and 0.18, against 2.37 and 2.39 | held |
| RA3 | 99 of 100 dots along the body's outline differ by at most 10 | 9 and 10 | held, one of the two moments at the bound itself |
| RA4 | no new program for the first picture in the air | 11 before, 11 after | held |
| RB1 | the worker begins before the card's side; the model at least 0.5 s sooner | begun at 106 ms, the card's side at 133; 1,675 ms against 2,909 | held |
| RA5, RA6, RA7, RB2, RB3 | on the rig | below | |

Said plainly: RA3's number was seen in practice before it was scored. The first version read 11 along the outline, one over; the mixing at the rim was added because of it, and the numbers above are of the version with it. At 1600 x 900, a size no row asks for, one moment read 11 in practice.

## RESULT, the rig (2027-01-01; GTX 1080, commit 1ab0ee50b, card quiet, read once)

| id | asked | came | |
|---|---|---|---|
| **RA5** | a fly in the air at most 14 ms | **10.08 ms** (was 23.34); taking off 10.06 (was 23.45) | held |
| RA6 | at most 10 ms | 10.08 | missed by 0.08 |
| RA7 | every other state within a tenth of the last reading | 5.96, 5.94, 5.98, 6.17, 6.09, 9.53, 5.82 | held |
| RB2 | the first finished picture within 2.0 s | 2.08 s | missed by 0.08 |
| RB3 | and at least 0.3 s sooner than 2.66 s | 0.58 s sooner | held |

With RA1 to RA5 held, the layer stays and the backlog's entry on flight is closed. The card now gives a flying fly some 99 pictures a second where it gave 43. FD1 to FD5 held again in the same run.

**What is left of the start, from the page's own marks** (the second job: four new browsers, shown after 1.90 to 1.97 s by the page's own clock, which starts later than FD6's). Two things run side by side and end together, at about 1.65 and 1.70 s:

* the surroundings that light the fly ("room"): 1.06 to 1.16 s in a new browser and only 0.04 to 0.06 s when the page is opened again in the same one, so it is probably the driver making that program for the first time;
* the worker that builds the model: 1.25 to 1.28 s in a new browser, 1.01 to 1.04 s afterwards.

Mending one alone gains next to nothing. Before both stand some 0.25 s for finding out which card there is. Opened again in the same browser, the fly is there after 1.26 to 1.36 s. The bound of 2 s was not moved.
