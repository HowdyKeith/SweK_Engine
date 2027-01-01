# Upscaling and headset work: handoff, 2027-01-01

For the chat that picks this up. The newest work is on branch `claude/affectionate-heisenberg-xi0li2`, which holds all of `ccr-6c3eeb7c-pxz6kx`, which was level with main (v4955) plus its own commits when this was
written. It is **not released**: Keith has a different chat do the publishing.

## Done
- **FSR 1 in the main engine** (`fe9151af4`). Native is still the default.
- **FSR 2 in the main engine, its first step** (`?upscaler=fsr2`, off by default): a jittered camera, the camera's own motion from depth, and a history.
  Creatures, projectiles and debris are followed by their boxes (`render/fsr2Movers.js`); water and particles keep less history;
  wires and other things thinner than a scene pixel are locked, so they hold still.
  On the gate's test land it is nearer to the right answer than native, standing still and moving, from 4/9 of the pixels. Nobody has
  timed it on a real card.
- **Round 103, the relit history:** passed on the GTX 1080 and the Intel (sections 229 and 230). On by default for the 1080 class since Keith's yes
  the same day, off for the Intel; `?relit=0` and `?relit=1` overrule it on denoise.html.
- **The engine in a headset** (`2736c313d`): it no longer freezes after VR, and the post chain works there but is off. The dark line at
  each eye's inner edge is gone, and so are sun rays and heat haze at the wrong places.

## Next, in order
Each is a row in `tools/ship/nextRounds.mjs`, with the details.

| | Row | Waits on |
|---|---|---|
| 1 | `engine-fsr1-rig` | Keith's run of `tools/ship/upscalerCardRun.mjs` on both cards (`docs/real-hardware-upscalers.md`) |
| 2 | `engine-vr-post` | a real headset |
| 3 | `engine-fsr2` | Keith's reading of it; then the few movers left |
| 4 | `fsr4-relit-next` | nothing; one registered round each |
| 5 | `towns-fsr1` | the release of `claude/focused-allen-haxlqm` |

## How this work is done
- **Measured rounds:** the section in `render/learned-denoiser-preregistration.md` is committed alone, before any code. Committed text is not edited; corrections
  are added below it. Rig results are committed byte for byte and unread before they are read. The next free section is 231.
- **Commands for Keith's machines** are for the Windows command prompt and pinned to a full commit hash.
- **Every change gets planted faults** in separate worktrees, logged at the foot of its gate.
- **After touching main.js, run every gate that reads it,** and not only the likely ones: about 200, some 20 minutes at three at a time. FSR 1 went in with one red
  (`render/cornerShade-selfcheck.mjs`) because that was skipped.

## Easy to trip over
- Without its server the engine shows an empty stage, and every picture test passes on that. `tools/ship/fsr1Pass-selfcheck.mjs` starts the server and builds land first.
- Anything drawn into the scene that needs the buffer's size reads `gl.swekSceneSize` before the canvas's.
- Something new that moves in the scene tells `fsr2Pass.movers.see(key, box)` before `fsr2Pass.end`, or FSR 2 draws it worse than native does.
- Under FSR 2 the camera's matrices are jittered between `fsr2Pass.begin` and `fsr2Pass.end`: everything the scene draws goes between the two, and anything else reads
  `fsr2Pass.viewProj` there.
- `main.js` is at about 593,000 characters and its limit is 600,000 (`tools/ship/mainParts-selfcheck.mjs`).
