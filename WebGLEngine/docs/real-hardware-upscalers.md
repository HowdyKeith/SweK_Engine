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

## The first runs (2027-01-01, commit a85efb2f)

`render/upscalers-rig-gtx1080.json` and `render/upscalers-rig-intel.json`, as they came. Half the frames were this fast or faster, in milliseconds:

| card | view | native | bilinear | FSR 1 | FSR 2 | FSR 1's pass | FSR 2's pass |
|---|---|---|---|---|---|---|---|
| GTX 1080 | on the ground | 7.8 | 7.0 | 7.3 | 8.8 | 0.25 | 0.98 |
| GTX 1080 | from a hill | 13.6 | 9.6 | 9.9 | 10.8 | 0.26 | 1.01 |
| GTX 1080 | from high up | 10.5 | 7.9 | 8.2 | 9.2 | 0.26 | 1.01 |
| Intel UHD 620 | on the ground | 66.6 | 38.4 | 50.1 | 76.4 | 12.9 | 35.7 |

**The Intel's other two views do not count.** After five minutes without input the engine draws one frame in eight (`engine/VisibilityManager.js`); the run took
eight, and the script said so (`only 156 of 328 frames were drawn`). It gives the page a sign of life now. Of the hill, the four rounds before that stand apart
(native 176 to 247, bilinear 98 to 150, FSR 1 111 to 171, FSR 2 132 to 201), and are a hint, not a reading. What is owed, on the Intel only:
`node tools\ship\upscalerCardRun.mjs --from 2`.

What it says so far: on the 1080 both pay where the land is heavy, and FSR 2's picture is the smoothest of the three. On the Intel the passes themselves are dear:
FSR 1 gives back two fifths of what the smaller picture saves, and FSR 2 more than all of it on the one view read.
