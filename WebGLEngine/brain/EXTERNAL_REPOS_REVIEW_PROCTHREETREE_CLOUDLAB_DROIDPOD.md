# ProcThreeTree, Cloud Lab and DroidPod: what we can integrate, lift or link

Reviewed 2026-12-16 from shallow clones. I read the READMEs, `package.json`, licence files and file lists, and skimmed `docs/tools.md`, `docs/security.md` and `contract/tool-actions.txt` of DroidPod. **I did not run any of the three and did not read their source in depth**, so "could work" below means "fits on paper".

## 1. Licence: all three are MIT, with a LICENSE file

`samg-coder/procthreetree` (MIT, "Copyright (c) 2026 SamG-Coder and contributors"), `lovisdotio/cloud-lab` (MIT, "Copyright (c) 2026 Lovis Odin") and `hyunseob/droidpod` (MIT, "Copyright (c) 2026 HyunSeob"). Unlike diluuuu10's repos (no licence, see `RAINBOW3D_OPTICS_REVIEW.md`), these may be copied, modified and vendored **provided the copyright notice and licence text travel with the copy**. Any vendored copy goes in its own `vendor/<name>/` folder with its LICENSE file beside it, and this tree's own census gates would need the entry.

One trap in ProcThreeTree: its tree and plant **textures are not all MIT**. `assets/michigan/LICENSES.json` lists per-image sources with CC0 and CC BY licences, so copying those assets carries attribution duties of its own. The code is MIT; take the code, and read that file before taking any image.

## 2. lovisdotio/cloud-lab: the best fit for the rain scenes (code lift is realistic)

* **What it is:** a volumetric cloud renderer in WebGL 2, about 3.5 MB in `engine/` and no build step. Eight cloud families (cumulus, cumulonimbus, cirrus, lenticular, mammatus, stratocumulus, supercell, sea) and seven lighting rigs including `storm`, `moon`, `ember` and `gold`. The form is independent of the light and of the wind (`wind`, `shear`, `lift`, `swirl`). Test script `node --test tests/*.test.mjs` is included.
* **How it integrates:** it owns its own canvas and WebGL context and takes time and a camera from the caller. Its README says to render into a separate canvas and upload that as a background texture when you have another renderer, which is what a rain scene would do: cloud canvas as the sky, rain and ground drawn over it. Its API is three calls (`createCloudRenderer`, `scene`, `frame`) plus `draw(state, camera, seconds)` and `dispose()`.
* **Rain-scene use:** `cumulonimbus`, `mammatus` and `supercell` with the `storm` light for a thunderstorm sky, `stratocumulus` for drizzle, a weather code mapped to a family and density. This pairs with the lightning work: a bolt needs a cloud base to come out of.
* **Cost and unknowns:** `engine/cells.dat` is a 3,538,944 byte noise volume that has to be served next to the modules; the renderer does a heavy per-frame ray march, and I have not measured it on the rig's GTX 1080 or in SwiftShader. His README notes that motion is a time-varying coordinate warp, not a fluid solver, and multiple scattering is approximated. Clouds are rendered, not simulated, so no rain would come from them.
* **Verdict:** vendor into `vendor/cloud-lab/` unmodified, with a thin adapter, after one measurement run. Link now.

## 3. samg-coder/procthreetree (TreeGen Studio): link now; lift only the generator

* **What it is:** a browser studio and a `threejs-tree-gen` module that builds procedural trees, 1,536 listed models (691 trees plus shrubs, flowers, ferns, fungi and rocks), LODs, wind, impostors, export to GLB, FBX, OBJ, USDZ and engine plugins for Unity, Unreal, Godot and Blender. 746 stars, last pushed 2026-12-16, MIT, v2.16.1. The tree library is about 106 MB of repo.
* **Fit:** our `world/treeSpawner.js` places tree GLBs by asset name (`tree_oak`, `tree_pine`, `tree_palm`) with cube placeholders when none is loaded. TreeGen would give those names real meshes with wind, which is useful for a rain scene (trees moving in a storm). Its three-line API is `new ThreeJSTreeGen({species, seed, height})` then `tree.updateWind(t, strength)`.
* **Snags:** it targets `three@^0.187.0` and we vendor r186 (and an r185 WebGPU build), so a version mismatch has to be tested, not assumed; the repo is large; and its textures carry mixed licences (section 1).
* **Verdict:** link now. The cheapest real integration is not code at all: export a few species as GLB from the hosted studio (its "Export anywhere" path) and let `treeSpawner` load them. A code lift of the generator would be a separate round.

## 4. hyunseob/droidpod: an idea and a protocol more than code

* **What it is:** an Android app that turns a spare phone into a remote MCP server (Streamable HTTP and OAuth 2.0 with PKCE, through Tailscale), with a Go server (`tsfunnel/`) and a Java/Kotlin app (`android-app/`). 20 tools: read the screen tree, screenshot, click, type, scroll, open apps, read and reply to notifications, run saved scripts. Security notes are unusually careful: no static key, scoped tokens (`phone:read` and `phone:control`), pairing code with lockout, a "screen lease" and an outcome contract (`sent`, `not_sent`, `unknown`). Early release, one device tested (POCO X3 Pro, Android 17).
* **Fit:** we already have `ai-bridge/androidPeerBridge.js` and `androidInviteBridge.js` (an Android peer that returns verdicts to the peer pool), `phonecamBridge.js`, `phone.html` and `android-peer.html`. DroidPod does something different: it lets an agent operate the phone. It is a complement, not a replacement.
* **What is worth taking:** the **outcome contract** (`sent` / `not_sent` / `unknown`, never resend on `unknown`) is a good rule for any bridge of ours that acts on the world; the scope split read/control; the lockout rule. These are ideas and can be re-implemented without any of his code.
* **What I would not do:** run it as a permanent part of our setup. It gives whoever holds a token the ability to operate the phone, it needs a Tailscale account, and it is an early release. Use is the owner's decision on a spare phone, not ours.
* **Verdict:** link the install page; borrow the contract wording; no code lift.

## 5. Their other repos (only the first page of each profile was readable)

samg-coder has 166 repositories and lovisdotio 41. I could read the 30 most recently updated of each, so **136 and 11 are unseen**. From the 30:

* **samg-coder, relevant and MIT:** `smartcore-monsoon` (a stream across a wet meadow under monsoon cloud, WebGPU with three.js, live demo `https://samg-coder.github.io/smartcore-monsoon/` returns 200: the nearest thing to a rain scene), `smartcore-webgpu` (grass, sky and trees on WebGPU), `SmartImposter` and `SmartImposter-WebGPU` (forests with impostors, 323 and 120 stars), `runeflora` (a vegetation editor with exports), `GPU-JIT`, `regthree`. `BlenderCLI` (GPL-3.0) and the forks are not usable for lifting (GPL would infect the tree).
* **lovisdotio, relevant:** `low-sun` (a browser driving game in raw WebGL2, MIT, updated yesterday), `living-trees` (wind and branch bending; **no licence**, so link only), `motion2code` (MIT, agent skills for SVG motion). His fal.ai tools (`falsprite`, `fal-texture-pbr-generator` and others) are mostly unlicensed or need a paid API.
* **Next look:** `smartcore-monsoon` first, then `low-sun`. I have not cloned either.

## 6. Added to `server.html`

Three outside links, next to the earlier two: Cloud Lab (`https://cloud-lab-lovis.vercel.app/`, 200), TreeGen Studio (`https://samg-coder.github.io/ProcThreeTree/`, 200) and DroidPod's install page (`https://hyunseob.github.io/droidpod/install.html`, 200).
