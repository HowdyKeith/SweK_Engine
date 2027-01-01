# Upscaling and headset work: handoff, 2027-01-01

For the chat that picks this up. The work is on branch `ccr-6c3eeb7c-pxz6kx`, which was level with main (v4955) plus its own commits when this was
written. It is **not released**: Keith has a different chat do the publishing.

## Done
- **FSR 1 in the main engine** (`fe9151af4`). Native is still the default.
- **Round 103, the relit history:** passed on the GTX 1080 and the Intel (sections 229 and 230). Nothing is switched on.
- **The engine in a headset** (`2736c313d`): it no longer freezes after VR, and the post chain works there but is off.

## Next, in order
Each is a row in `tools/ship/nextRounds.mjs`, with the details.

| | Row | Waits on |
|---|---|---|
| 1 | `fsr4-relit-default` | Keith's yes: asked, not answered |
| 2 | `engine-fsr1-rig` | Keith's readings on both cards |
| 3 | `engine-vr-post` | the seam line can be fixed now; the rest needs a real headset |
| 4 | `engine-fsr2` | nothing; the next big job |
| 5 | `fsr4-relit-next` | nothing; one registered round each |
| 6 | `towns-fsr1` | the release of `claude/focused-allen-haxlqm` |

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
- `main.js` is at about 594,000 characters and its limit is 600,000 (`tools/ship/mainParts-selfcheck.mjs`).
