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
