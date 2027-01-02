# Lightning in three dimensions, and a real cloud sky

Keith, 2027-01-02: "1, 4, 5, 6" -- of these, 4 is lightning built from real physics for the rain scenes, and 5 is the cloud skies. Written before the code; the looks that came first are named as such.

## 1. What is there

avatar-town.html and my-town.html share `world/townWeather.mjs` (a bolt grown in a flat grid, 25 x 34) and `world/townScene.mjs` (a dome with painted noise for clouds). The rain garden has its own flash, `world/stormLight.mjs`, and a sky of its own; its fly was tested with both, so **neither is touched here**.

## 2. The lightning

`world/bolt3d.mjs`: the same published growth (Niemeyer, Pietronero and Wiesmann 1984) in a box and not in a sheet, on a grid 21 x 21 x 34: Laplace's equation solved round what has grown, the next cell drawn with the field to the power eta, here 2.

* **It fades upward.** In the MTLE model of a return stroke (Nucci and others 1988) the current falls by 1/e in about 2 km of height. Light falls faster: Jordan and Uman (1983) measured later strokes' first light peak to fall by 1/e in 0.6 to 0.8 km. The picture goes by light: 0.7 km for a later stroke, and 2 km for the first, which is a choice and not a measurement (nobody I found has measured the first stroke's). The town's bolt is 78 m tall and stands for 1,500 m.
* **Only the first stroke lights the branches,** as in the rain garden.
* **It comes out of the cloud:** it begins above the cloud's base and its first tenth is hidden by the cloud's own light.

| id | forecast | odds |
|---|---|---|
| B1 | the bolt is not flat: over 40 seeds the narrower of its two widths is, in the median, at least half of the wider one | 80 % |
| B2 | eta branches it: over 20 seeds the mean number of cells falls from eta 1 to 2 and from 2 to 3 | 90 % |
| B3 | one bolt grows in less than 250 ms in this box's Node (median of 20) | 65 % |
| B4 | every bolt of 200 seeds reaches the ground in one piece, and the same seed gives the same bolt | 95 % |

If B3 misses, it grows a little in every frame while the last thunder rolls. The flat one goes out of the towns in either case.

## 3. The cloud sky

`vendor/cloud-lab/` is lovisdotio/cloud-lab's `engine/` (MIT, commit ca81df11147cdfc32b9a65cac83fc8c7dc6e5ba3), unchanged, with its licence and its own tests. `ui/cloudLabSky.mjs` draws with it on a canvas of its own and hands over the five upper sides of a cube; the towns' dome shows them in place of its painted clouds.

**Looked at before this was written:** it runs on this box's software renderer, 192 x 192 a side: about 1.2 s for the first side of a new sky and 0.05 to 0.23 s for every other one. From below, mammatus covers the whole sky and stratocumulus nearly so; a cumulus is one cloud on one side.

* Storm: mammatus. Rain, cloudy, fog, snow: stratocumulus, the denser the more cover. Fine: one cumulus far off. Raining fire keeps the painted sky.
* One side is drawn at a time, with a pause between them, so the clouds move slowly and no frame has to wait for all five. New sides are faded in.
* The sun stands where the town's stands. By night the moon's light.
* **A box to tick, off at first** ("Real clouds"), until Keith's card has been timed. If WebGL 2 is missing or the sky fails, the painted one stays and the page says so.

| id | forecast | odds |
|---|---|---|
| C1 | at 384 x 384 a side and quality 0, a side takes at most 4 ms on the GTX 1080, by the clock until a pixel has been read back (median) | 60 % |
| C2 | a new sky's first side takes at most 60 ms there | 60 % |
| C3 | where two sides meet, the step between them is no more than three times the step between neighbours inside a side (mean over all seams, storm) | 65 % |

The box is ticked from the start only if C1 and C2 both hold.

## 4. What came out (2027-01-02, this box)

| id | read | held |
|---|---|---|
| B1 | the narrower width is 0.77 of the wider one (median of 40) | yes |
| B2 | 443, 187 and 109 cells at eta 1, 2 and 3 (mean of 20) | yes |
| B3 | 99 ms (median of 20) | yes |
| B4 | 200 of 200 in one piece, and the same again | yes |
| C1 | on the GTX 1080 a side takes 2.0 ms (storm), 2.1 (cloudy) and 0.6 (fine), median of 100; the slowest 2.7 | yes |
| C2 | the first side takes 729 ms for the first sky of all (storm), then 34 (cloudy) and 20 (fine); making the renderer ready took 1.9 s before that | **no** |
| C3 | the step at a seam is 0.97 of the step inside a side at 192 a side (0.81 at 384) | yes |

**So the box stays off at first.** Read on the rig 2027-01-02, job gate-cloudlabsky-555c72e0-tr0x19, card quiet. The storm came first in the list, so its 729 ms hold whatever the card does once for the first picture; the two later kinds were under the 60 ms. That this is the shaders being made ready is likely and was not measured apart. An earlier job, gate-cloudlabsky-d6249b33-tqzwod, had drawn on SwiftShader and timed nothing, because the check did not ask for the card.

`node tools/ship/bolt3d-selfcheck.mjs --all` reads B1 to B4 again; `tools/ship/cloudLabSky-selfcheck.mjs` reads C3, and on a graphics card prints the times for C1 and C2.

**Done otherwise than section 3 says:** cloud-lab's own tests are not in the tree. They ask for its page too, which was not taken. They were run once in its own folder, 8 of 8 passed, and our gate holds the taken files to their bytes.

**Added after the look:** under the painted sky the bolt is 78 m tall. Under the real clouds it is taller (0.8 of its distance), because they begin some 30 degrees up and it should come out of them.

## 5. Real clouds that begin without a stop (registered 2027-01-02, before any code; Keith: "Fix the cloud start")

**What is known:** on the GTX 1080 making ready takes 1.9 s and the first picture 729 ms (C2). Both happen on the page's own thread, so the page stands still for about 2.6 s after the box is ticked. Which part takes the time was not measured apart.

**What is built**, all of it in `ui/`, with `vendor/cloud-lab/` unchanged to the byte:

* The clouds are drawn in a worker on an OffscreenCanvas, and the page gets finished sides.
* A worker alone may not do: every page and worker shares one graphics process. So the worker asks for all shader programs at once and waits for the browser to say that they are done (`KHR_parallel_shader_compile`) before it touches them; and while a new cloud is made, it waits for the card after every slice, so the page's frames fit in between.
* The painted sky stays up until the first whole sheet is there. Without a worker that can draw, it is done on the page as before.

**How it is read:** the town's own page (`avatar-town.html`), storm, 1280 x 720, in a fresh browser with an empty cache. After the town has settled, 5 s are read with the box not ticked; then it is ticked, and every gap between two frames is read until the first whole sheet has been shown for 1 s. Three fresh browsers. The same three times with the way of before, to compare.

| id | forecast | odds |
|---|---|---|
| D1 | on the GTX 1080 the longest gap between two frames is at most 60 ms in each of the three browsers | 50 % |
| D2 | the first whole sheet is there within 6 s of ticking, in each of them | 75 % |
| D3 | the worker's sheet and the page's are the same picture: no colour differs by more than 2 of 255 (this box, each of the three clouds) | 80 % |
| D4 | the way of before has a gap of at least 500 ms on the GTX 1080, in the median of three | 85 % |

If the town has a gap of more than 60 ms in its 5 s before the box is ticked, D1 is not read as the clouds' doing, and that is said. **The box is ticked from the start only if D1 and D2 both hold.** Somebody who has taken the tick out keeps it out.

**Read on this box, 2027-01-02.** D3 held: the worker's sheet and the page's are the same to the byte, for all three clouds (96 pixels a side). On an empty page the longest gap between two frames from the start to the first sheet is 18 to 21 ms with the worker and 1,174 to 1,316 ms on the page (software renderer). In the town itself a software renderer is too slow to say anything: it has gaps of 0.2 s before the tick and of more than a second while the clouds are made, either way. **What it costs:** the first sky comes later there, after 13 to 16 s in place of 8 to 10, because every slice lets a frame of the town go first.

**What the time is:** of the 64 slices two are long, the first of the cloud (486 to 566 ms) and the first of its light (215 to 299), every other at most 26. So it is the first use of a program, not the amount of work. Whether a GTX 1080 does that beside the page's frames or in their way is what D1 asks. D1, D2 and D4: job gate-cloudlabsky-a52e71d1-tr10tk.

**Read on the GTX 1080, 2027-01-02** (job gate-cloudlabsky-a52e71d1-tr10tk, card quiet, the town itself, three fresh browsers each way):

| id | read | held |
|---|---|---|
| D1 | the longest gap is 518, 589 and 582 ms; before the tick 34, 28 and 27 | **no** |
| D2 | the first whole sheet after 2.3, 2.4 and 2.4 s | yes |
| D3 | the same to the byte, all three clouds | yes |
| D4 | the way of before: 2,252, 2,454 and 2,274 ms | yes |

So the stop is a quarter of what it was and still there, and the box stays off.

## 6. The rest of the stop (registered 2027-01-02, before its code)

**Where it is:** in all three browsers the first of the 64 slices of the cloud takes 546 to 615 ms and the first of its light 83 to 102; the other 62 at most 21. The 1.3 s of compiling go by beside the page, as meant.

**Why, read in the source of ANGLE** (what Chrome draws with on Windows; libANGLE/renderer/d3d/ProgramExecutableD3D.cpp, `GetDefaultOutputLayoutFromShader` and `getPixelExecutableForCachedOutputLayout`): when a program is linked, its pixel shader is compiled ahead for its FIRST output only. cloud-lab's two baking programs write four slices at once, to four outputs, so at their first draw the shader is compiled again for four, in the graphics process, and everybody waits.

**What is built:** between the engine and WebGL each draw of four slices becomes four draws of one, to the first output, with the number of the slice moved on. That is the version made ready ahead. The card is waited for after each four, as before.

| id | forecast | odds |
|---|---|---|
| E1 | on the GTX 1080, read as D1: the longest gap is at most 60 ms in each of three browsers | 70 % |
| E2 | the first whole sheet within 6 s, in each | 92 % |
| E3 | the picture is still the page's: no colour differs by more than 2 of 255, all three clouds, this box | 85 % |

The box is ticked from the start only if E1 and E2 both hold.

**Done otherwise than registered:** it is done only where the browser draws with Direct3D, which is every Chrome on Windows. Elsewhere nothing is compiled twice, and the four draws would cost up to four times one. So on this box the towns still draw whole, and E3 is read with the slices forced apart. E3 held at 96 pixels a side, the size D3 was read at: the worst colour is off by 1. At 192 a side two values of some 590,000, both in the cloudy sky, are off by more than 2, the worst by 4: the place of a slice is worked out in another order, and one bit of it is another.

**Read on the GTX 1080, 2027-01-02** (job gate-cloudlabsky-9fd0d6cb-tr13da, card quiet, three fresh browsers each way, in a storm in Avatar Town):

| id | read | held |
|---|---|---|
| E1 | the longest gap is 26, 28 and 25 ms; before the tick 27, 30 and 29 | yes |
| E2 | the first whole sheet after 2.0, 1.7 and 1.6 s | yes |
| E3 | above | at 96 pixels, not at 192 |

The stop is gone: nothing tells the tick from the seconds before it. The way of before still stops for 2.3 to 2.4 s in the same browsers. So by the rule the box is ticked from the start, in both towns.

**Three things that the rule did not foresee, decided 2027-01-02:** a computer without a graphics card starts with the painted sky, because there the clouds take every frame; the town that plays on a living room's TV does too, because it would be the second to make clouds; and whoever has taken the tick out keeps it out.
**Not measured:** My Town on a card (the same code, but only Avatar Town was timed), ticked while the town itself is still loading, and any card weaker than a GTX 1080. The E3 that failed at 192 is a difference nobody can see (4 of 255 in two values of 590,000).
