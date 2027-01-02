# The engine's upscalers on a real graphics card (2027-01-01)

`tools/ship/upscalerCardRun.mjs` opens the engine page at 1920 x 1080 on the machine's graphics card and compares native, bilinear, FSR 1 and FSR 2
from three views of the land, with the camera moving. It installs nothing, sends nothing and refuses a software renderer.

Run it on each machine from a Windows command prompt, with no game, video or other SweK test going: whatever else the card does is in the numbers.
It uses a new folder and one commit, so no other clone is touched. `<commit>` is a full hash of a commit that holds the tool.

```
mkdir C:\SweK_upscalers
cd /d C:\SweK_upscalers
git init
git remote add origin https://github.com/HowdyKeith/SweK_Engine.git
git fetch --depth 1 origin <commit>
git checkout --detach FETCH_HEAD
cd WebGLEngine
node tools\ship\upscalerCardRun.mjs
```

It ends with `DONE` and names the files to send back, all in `WebGLEngine\rig-out`: one `.json` and three `.jpg`. `STOPPED` or `TROUBLE` says why not.

- **ms a frame** is the processor's work and the card's together, the card made to finish every frame. Half the frames were that fast or faster.
- **on the card** is the card's own clock, where the browser offers one, and the last figure the upscaler's own pass.
- **The sheets** show the middle of the screen, every screen pixel as two, each mode standing still and moving.

When both are in, the folder can be deleted.

**With things that move in view:** `node tools\ship\upscalerCardRun.mjs --movers`. Three views: 18 creatures walking and 6 capes; in the grass under the clouds; and a scan of
60,000 splats with smoke beside it. FSR 2 twice: told where each bone, square of cloth, blade and cloud was a frame ago and what the picture was before the scan and the smoke, and not told (`fsr2untold`). The difference in its pass is what that costs the card; what they
cost the processor is said beside it, and is in both. In its pictures "standing still" is the camera: the creatures walk on. It leaves one `.json` and three `.jpg`.

## The first runs (2027-01-01, commit a85efb2f)

`render/upscalers-rig-gtx1080.json` and `render/upscalers-rig-intel.json`, as they came. Half the frames were this fast or faster, in milliseconds:

| card | view | native | bilinear | FSR 1 | FSR 2 | FSR 1's pass | FSR 2's pass |
|---|---|---|---|---|---|---|---|
| GTX 1080 | on the ground | 7.8 | 7.0 | 7.3 | 8.8 | 0.25 | 0.98 |
| GTX 1080 | from a hill | 13.6 | 9.6 | 9.9 | 10.8 | 0.26 | 1.01 |
| GTX 1080 | from high up | 10.5 | 7.9 | 8.2 | 9.2 | 0.26 | 1.01 |
| Intel UHD 620 | on the ground | 66.6 | 38.4 | 50.1 | 76.4 | 12.9 | 35.7 |
| Intel UHD 620 | from a hill (second run) | 193.8 | 103.2 | 113.0 | 137.1 | 10.5 | 29.3 |
| Intel UHD 620 | from high up (second run) | 123.4 | 71.8 | 83.8 | 109.0 | 11.2 | 30.6 |

**The Intel's hill and high views are from a second run** (`--from 2`, commit 006ca1f4, `render/upscalers-rig-intel-from2.json`). In the first the engine had gone
idle: after five minutes without input it draws one frame in eight (`engine/VisibilityManager.js`), and the script said so. It gives the page a sign of life now, and the
second run drew every frame it counted.

What it says: on both cards the heavier the view, the more an upscaler pays. On the 1080 both pay where the land is heavy, and FSR 2's picture is the smoothest of the
three. On the Intel the passes themselves are dear, about 11 ms and 30: FSR 1 gives back 11 to 41 % of what the smaller picture saves, and still takes 25 to 42 % off the
frame; FSR 2 costs 15 % on the ground and takes 29 and 12 % off the other two. Bilinear is the quickest everywhere, 42 to 47 % off.

**And what the pictures showed.** FSR 2's view from high up had pale specks along the edges of the ground: fog had just lifted, and the locked pixels still held its color.
Put right the same day (`render/fsr2Pass.js`, `FSR2_LOCK_LIGHT`; the check is in `tools/ship/fsr2Pass-selfcheck.mjs`). The times above are from before that, and the fix
adds a little to the pass, not measured on a card.

## The movers (2027-01-01, commit 2cac4b20, before the grass and the clouds)

`render/upscalers-rig-gtx1080-movers.json` and `render/upscalers-rig-intel-movers.json`, as they came. The GTX 1080, 18 creatures and 6 capes in view, half the frames this fast
or faster: native 15.3 ms, bilinear 11.1, FSR 2 not told 12.6, FSR 2 told 12.8. Its pass took 0.99 ms told and 0.94 not: 192 boxes cost the card 0.05 ms, and the processor 0.25.
The pictures were taken at different moments of the walk, so they do not say which looks better; the gate's numbers do.

**The Intel's run stopped** (`TROUBLE: Timeout 60000ms`) and measured nothing. That was the script's fault: it waited for the creatures before it stood the camera in front of them,
and what the camera does not see is not loaded. Put right the same day; the Intel's numbers are still wanted.

## The movers, the grass and the clouds (2027-01-01, commit b8c217fc, before the splats and the smoke)

`render/upscalers-rig-gtx1080-movers2.json` and `render/upscalers-rig-intel-movers2.json`, as they came. Half the frames this fast or faster, in milliseconds, and in brackets FSR 2's own pass:

| | native | bilinear | FSR 2 not told | FSR 2 told |
|---|---|---|---|---|
| GTX 1080, creatures and capes | 15.4 | 11.2 | 12.6 (0.93) | 13.1 (1.21) |
| Intel UHD 620, creatures and capes | 211.7 | 108.6 | 156.8 (33.4) | 155.8 (38.2) |
| GTX 1080, second view | 8.7 | 7.9 | 9.4 (0.95) | 9.4 (1.03) |
| Intel UHD 620, second view | 70.1 | 38.6 | 75.5 (33.8) | 77.1 (35.3) |

- **Telling it of all that moves** costs the 1080 0.28 ms with about 200 boxes and the grass in view (the boxes alone were 0.05), and the Intel 5 ms of 156, less than its rounds differ by.
- **The second view is not what its name says.** The pictures show the camera inside a hillside: no grass and no clouds. What they cost in a view full of them is still not measured. The script looks for an open meadow now.
- **On the Intel FSR 2's pass takes 33 ms whatever is in view**, so it saves time only where the scene is heavy, and bilinear is quicker everywhere. FAST staying on bilinear holds.

## All of it: the movers, a meadow under the clouds, and a scan with smoke (2027-01-02, commit 1850503f)

`render/upscalers-rig-gtx1080-movers3.json` and `render/upscalers-rig-intel-movers3.json`, as they came. Half the frames this fast or faster, in milliseconds, and in brackets FSR 2's own pass:

| | native | bilinear | FSR 2 not told | FSR 2 told |
|---|---|---|---|---|
| GTX 1080, creatures and capes | 15.5 | 11.3 | 12.5 (0.96) | 13.1 (1.23) |
| GTX 1080, in the grass, under the clouds | 18.8 | 12.7 | 12.7 (1.00) | 13.0 (1.35) |
| GTX 1080, a scan and smoke | 26.3 | 22.9 | 23.9 (0.99) | 24.6 (1.49) |
| Intel UHD 620, creatures and capes | 192.3 | 105.2 | 139.9 (31.4) | 145.6 (37.3) |
| Intel UHD 620, in the grass, under the clouds | 199.0 | 111.9 | 137.7 (32.6) | 154.3 (45.4) |
| Intel UHD 620, a scan and smoke | 217.1 | 118.3 | 157.6 (32.3) | 170.2 (44.9) |

- **Telling it costs its pass** 0.27, 0.35 and 0.50 ms on the 1080, and 6, 13 and 13 ms on the Intel. The boxes cost the processor 0.34 and 0.56 ms.
- **Told, FSR 2 is quicker than native everywhere here**: 15, 31 and 6 % on the 1080, 24, 22 and 22 % on the Intel. Bilinear is quickest everywhere, so FAST stays on it.
- **The meadow on the 1080 is the least sure row**: native's rounds run from 14.6 to 20.5 ms and bilinear's from 10.8 to 17.3, by turns. The passes' own times do not swing so.
- **The pictures**, on both cards: not told, the walked-past scan has a dotted edge and torn squares; told, its edge and squares are clean.

## The outlines after the upscale (2027-01-02)

All the times above are from when the composite drew the outlines into the smaller picture, before the upscaler. Since 2027-01-02 FSR 1 and FSR 2 draw them in their last step, at the display's size
(`render/outlineLate.mjs`): FSR 1 finds them there, 9 to 22 reads of the depth and the picture at every display pixel near an edge and 9 elsewhere; FSR 2 finds them while it gathers, and keeps them in
a channel it already had. The composite reads 9 less at every scene pixel. What that comes to on the cards is below. In the container, on two views of the land, standing still:

| dB from native | lines before the upscale | lines after |
|---|---|---|
| FSR 1, from above | 18.5 | 19.8 |
| FSR 1, near the ground | 20.7 | 22.1 |
| FSR 2, from above | 19.1 | 21.3 |
| FSR 2, near the ground | 20.2 | 22.7 |

Walking past the first view, FSR 2 comes from 19.5 to 21.2. Where only a thing moves and the eye stands, and the pass is told of it as it is of every creature, its outline goes with it: a post going by at one to four
pixels a frame comes from 34 to 36 dB to 42 to 48. At half a pixel a frame its line is a third too light, and still nearer to native than before, 32 to 28.

The run is `node tools/ship/upscalerCardRun.mjs`, whose passes were 0.26 and 1.0 ms on the GTX 1080 and about 11 and 30 on the Intel.

### On both cards (2027-01-02, commit bdf0e2bd)

`render/upscalers-rig-gtx1080-outlines.json` and `render/upscalers-rig-intel-outlines.json`, as they came; every frame drawn, no trouble. Half the frames this fast or faster, in milliseconds, and in brackets the
upscaler's own pass, before the arrow in the first run of 2027-01-01:

| | view | native | bilinear | FSR 1 | FSR 2 |
|---|---|---|---|---|---|
| GTX 1080 | on the ground | 8.5 | 7.7 | 8.1 (0.25 -> 0.39) | 10.0 (0.98 -> 1.37) |
| GTX 1080 | from a hill | 14.4 | 10.6 | 11.0 (0.26 -> 0.43) | 12.5 (1.01 -> 1.70) |
| GTX 1080 | from high up | 10.7 | 8.4 | 9.1 (0.26 -> 0.36) | 10.2 (1.01 -> 1.45) |
| Intel UHD 620 | on the ground | 72.3 | 42.7 | 57.7 (12.9 -> 17.5) | 89.9 (35.7 -> 50.1) |
| Intel UHD 620 | from a hill | 196.4 | 101.5 | 114.9 (10.5 -> 14.5) | 158.6 (29.3 -> 50.8) |
| Intel UHD 620 | from high up | 143.7 | 80.3 | 92.5 (11.2 -> 13.4) | 130.0 (30.6 -> 46.0) |

- **FSR 1's pass** costs 0.10 to 0.17 ms more on the 1080 and 2 to 5 on the Intel. Its pass changed in nothing else, so that is the outlines.
- **FSR 2's pass** costs 0.4 to 0.7 ms more on the 1080 and 14 to 22 on the Intel, and not all of that is the outlines: since the first run it is also told of the grass and the clouds and asks about what is see-through, for
  which the third run of the movers found 0.3 to 0.5 ms and 6 to 13. The outlines alone were not taken apart.
- **Against native** FSR 1 saves 5, 24 and 15 % on the 1080 and 20, 41 and 36 % on the Intel. FSR 2 costs 18 % on the ground on the 1080 and saves 13 and 5; on the Intel it costs 24 % and saves 19 and 10. Bilinear is the quickest
  everywhere, 9 to 26 % and 41 to 48 %, so FAST stays on it.
- Native and bilinear were themselves up to 10 % slower than in the first run on the 1080, and up to 16 on the Intel: compare within a run, not across.
- **The pictures**: FSR 2's outlines stand as native's do, thin and even, with a few missing on faint creases and a stray dark speck here and there on the sand. **FSR 1's slanting lines are jagged**, a row of teeth where native has a
  clean line: thinner than bilinear's, and rougher. The checks in the container asked how near native's picture they come and how much ink they have, and neither sees that.

**FSR 1's teeth, put right the same day.** FSR 2 averages many frames, each of which sees an edge from a little elsewhere; FSR 1 has one, and took a slanting edge for the staircase its pixels make of it. It follows the edge now, up to
eight scene pixels each way, to where it shifts by one, and draws straight from the middle of one shift to the middle of the next (`LINE_STRAIGHT_GLSL` in `render/outlineLate.mjs`). From one row to the next a line jumped 0.30 to 0.49
of a display pixel, at eight slants; now 0.06 to 0.34, where native's own jumps 0.15 to 0.42. On the two views of the land FSR 1 comes from 19.8 and 22.1 dB from native to 20.0 and 22.6. Where the ground bends without a step the
line is still made of short pieces, as native's often is. It reads more of the depth beside an edge and none elsewhere: the times above are from before it, and what it costs is next.

### FSR 1's straight lines, on both cards (2027-01-02, commit 53110a0b)

`render/upscalers-rig-gtx1080-straight.json` and `render/upscalers-rig-intel-straight.json`, as they came; every frame drawn, no trouble. Half the frames this fast or faster, in milliseconds, and in brackets FSR 1's own pass,
before the arrow in the run above:

| | view | native | bilinear | FSR 1 | FSR 2 |
|---|---|---|---|---|---|
| GTX 1080 | on the ground | 9.2 | 8.2 | 8.5 (0.39 -> 0.47) | 10.0 |
| GTX 1080 | from a hill | 14.6 | 10.5 | 11.3 (0.43 -> 0.80) | 12.4 |
| GTX 1080 | from high up | 11.3 | 8.8 | 9.2 (0.36 -> 0.41) | 10.6 |
| Intel UHD 620 | on the ground | 80.2 | 42.2 | 58.7 (17.5 -> 17.2) | 93.1 |
| Intel UHD 620 | from a hill | 199.7 | 105.5 | 122.2 (14.5 -> 16.9) | 160.9 |
| Intel UHD 620 | from high up | 147.2 | 83.2 | 97.3 (13.4 -> 14.4) | 138.1 |

- **Following the edges costs** up to 0.4 ms on the 1080 and up to 2.4 on the Intel, most from the hill, where the picture is full of edges. FSR 2's pass, in which nothing changed, came out within 2 % of the last run on the 1080
  and 6 % on the Intel: that is how far such a difference can be trusted.
- **Against native** FSR 1 still saves 8, 23 and 19 % on the 1080 and 27, 39 and 34 % on the Intel. Bilinear stays the quickest everywhere.
- **The pictures**: the teeth are gone, a long edge has a clean line as native's. Where many thin lines stand close together, on the sand from the hill, they are somewhat more broken up than before.
