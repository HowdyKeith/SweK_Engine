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
