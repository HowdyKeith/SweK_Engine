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
