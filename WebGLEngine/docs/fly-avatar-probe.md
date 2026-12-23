# The fly avatar, the paint probe: where does a resting fly's 28 ms a frame go on the rig? (REGISTER, before any code)

Registered 2026-12-23, before the probe exists. Written by Claude, session of the fly avatar rounds Q and R. Not an engine version; a measuring round.

## 0. The request, in Keith's words and mine

Round R's rig read (docs/fly-avatar-r.md section 7, RE1) found Round Q's page gate red on ONE row, QC4: the fly at rest in embed mode for 5 s must spend at most 10 percent of the wall time painting. On the rig (Greener, Windows, GTX 1080) it read **10.58 percent** (19 frames in 5.0 s, 530 ms painting, about 28 ms a frame); on this sandbox the same day it reads **3.66 percent** (183 ms, about 9.6 ms a frame). I asked Keith what to do: probe the page, or raise the bound. **Keith: "Probe the page."** This round is that probe and nothing else. No page, module or threshold is changed in it (PH1).

## 1. What I have seen before registering, said so it is not mistaken for a forecast

* The number QC4 reads is the page's own counter: `paintMs` adds, around ONE call of `paint()`, the cost of `poseAt`, `fitCam`, `paintFly`, `new ImageData` and `putImageData`. At a 143 x 210 viewport (QC4's) the paint size is 143 (the viewport width, device pixel ratio 1), and a resting fly paints every 250 ms.
* In node the same painter at 192 x 192 reads 3.6 to 3.8 ms for the resting state, on both machines (Round R's rig read of Round Q's QB4 row: rest 3.79 ms; this sandbox 3.4 to 3.6). By area (143 squared over 192 squared is 0.555) that is about **2.1 ms** at 143. That is my arithmetic, not a measurement at 143.
* So the page at rest costs about 4.6 times the scaled node painter HERE (9.6 against 2.1 ms) and about 13 times on the rig (28 against 2.1 ms). The painter is the same code and the same bytes on both machines (every pinned hash agrees on win32). The extra is therefore in what the page does that node's loop does not: cold code (a resting fly paints four times a second, so the code may not be hot), the canvas write, or the Chromium on that machine.
* I have NOT seen a per-frame series, a split of the call into its parts, or any reading of the canvas path. I do not know which Chromium build the rig runs (this sandbox's is 158.0.8127.88 by afterVerdict's line); the gate prints the user agent so the two can be compared.

## 2. The design

One new gate, `tools/ship/flyAvatarPaintProbe-selfcheck.mjs`, headless Chromium, no GPU asked for, run alone here and as a peer job on the rig (a peer job runs a gate with no arguments). It MEASURES and prints; its rows are about the measurement being honest (what ran, that the parts add up to the page's counter, that the pictures are the modules' pictures), and NOT about a bound on a time. Three sections, all at the QC4 setup (143 x 210 viewport, size 143):

1. **The page itself, instrumented without being changed.** The real page, at rest in embed mode for 5 s, with browser functions wrapped by an init script: the `requestAnimationFrame` callback (the whole of a frame's work, timed per frame), `ImageData` construction and `CanvasRenderingContext2D.putImageData` (the canvas write, timed per call). Per painted frame: the callback's total, the write's two parts, and so the rest (the painter and the pose). The per-frame series is printed (19 or so rows) with its first frame, its median over the last ten, and its mean. The sum over the window is compared with the page's own `paintMs` counter.
2. **The same modules in a bare page at the same cadence, cold.** A page the gate serves from its own origin that imports the same `flyBody.mjs` and `flyPaint.mjs`, with a canvas of 143 x 143, painting the resting fly 19 times 250 ms apart. Each paint is split with `performance.now` into pose and camera, `paintFly`, `ImageData` and `putImageData`. This says whether the PAGE adds anything (section 1 against section 2).
3. **The same bare page, hot, and again at the cadence.** 200 back-to-back paints (the cost when the code is hot, split the same way), then 19 more paints 250 ms apart. This separates cold code from cadence: if the second cadence run is far cheaper than the first, it was cold code; if it is not, it is something else. In the same section the gate paints the same fly 200 times in node (hot) at 143, for the figure the browser's hot loop is compared with.

The gate also prints the environment (user agent, `hardwareConcurrency`, `devicePixelRatio`, whether a WebGL context and its renderer string are reported, `getContextAttributes` of the canvas) so the two machines can be compared line by line. It prints a one-paragraph reading of its own (the largest of three named parts of the rig's excess over this sandbox's, by a rule written in the gate) and does NOT assert it.

## 3. The rows

Each row is read once, on this sandbox first, and the rig rows once on the rig after Keith approves the peer job.

| row | what it says | forecast, percent |
|---|---|---|
| PA1 | The instrumented page at rest reproduces QC4's setup: at least 15 painted frames in the 5 s window, size 143, source idle, no page error, nothing outside the origin | 95 |
| PA2 | The probe is honest about the page's counter: the sum over the window of the per-frame callback totals is within 15 percent of the page's own `paintMs` counter over the same window | 85 |
| PB1 | The bare page does not add to the cost: its cold cadence run's mean per paint is within 0.67 to 1.5 times the instrumented page's mean per frame, on this sandbox | 70 |
| PB2 | Cold code is a large part of it: in the bare page's first cadence run the first paint costs at least 3 times the median of the last ten, on this sandbox | 60 |
| PB3 | It is cold code and not cadence: the second cadence run, after the hot loop, has a mean at most 0.6 times the first's, on this sandbox | 55 |
| PB4 | The browser's hot loop is node's: the median per paint of the 200 back-to-back paints in the page is within 0.5 to 2 times the median of the same 200 in node at 143, on this sandbox | 75 |
| PC1 | The canvas write (`ImageData` plus `putImageData`) is at most 15 percent of the instrumented page's mean per frame, on this sandbox | 80 |
| PR1 | On the rig the probe reproduces QC4's excess: the instrumented page's mean per painted frame at rest is at least 20 ms there | 75 |
| PR2 | On the rig the excess over this sandbox's has one dominant cause: the largest of three named parts (cold code: the first-frame excess over the steady median, summed over the series; the canvas write's excess over this sandbox's; the steady painter's excess over this sandbox's) is at least 50 percent of the difference between the two machines' mean per frame | 60 |
| PR3 | On the rig the canvas write's share of the per-frame mean is at least twice its share here | 40 |
| PH1 | **HARD.** Nothing the avatar runs changes: `fly-avatar.html` and the six modules it imports (`flyBody`, `flyPaint`, `flyActivity`, `flyGlow`, `flyAvatarDrive`, `flyAvatarText`) are byte-identical to the commit before this round (sha-256 pinned in the gate), and no bound of any gate is moved | 92 |
| PH2 | The probe gate takes 60 s or less alone here and 120 s or less on the rig | 80 |
| PH3 | Every hand sabotage of the probe goes red by name on its FIRST pass (the list is in its header; a 0-red is a finding, fixed with a row) | 55 |
| PH4 | The records for the one new gate are done with no red caused by it on the record gates' first read after them | 60 |

(14 rows.) Expected: 9.82 of 14. Hard rows: PH1. **Rows I priced lowest because the number rests on a guess:** PR3 (nobody knows whether this Chromium uses the GPU for a 2D canvas on that machine), PB3, PB2 (cold code at four frames a second is my best guess for the sandbox's own 4.6 times, and I have not seen it), PH3.

## 4. What each outcome says and what comes next (not done in this round)

* **PB2 and PB3 hold, and PR2's dominant part is cold code:** the resting fly's cost is the code not being hot. The fix would be on the page's side (paint less often, or a one-off warm-up paint), and the QC4 bound would then be read again; that is a change to the page and is its own round, Keith's call.
* **PC1 misses on the sandbox or PR3 holds:** the canvas write is the part, and the rig's canvas takes a slow path (a GPU-backed 2D canvas whose `putImageData` stalls). The fix would be on the canvas side (a different write path, or `willReadFrequently`), tried in its own round with the probe as its gate.
* **PB1 misses (the bare page is cheaper than the instrumented page by more than a third):** the page adds cost of its own (its frame callback, the status line, the replay check) and the next probe splits the callback.
* **PR2 misses (no part is dominant):** the cost is spread; the answer is then whether the bound should be 10 percent at all, which is Keith's.
* **PR1 misses (the rig reads under 20 ms):** the QC4 red on the rig was not reproduced by the probe, and the first suspect is that QC4's single 5 s window on that machine was disturbed.
* **PH3 missed:** a probe row did not see a break, and the row is added.

## 5. Not in this round

* Any change to the page, a module or a bound; any fix. The probe says where the time goes and Keith decides.
* A GPU read: the page paints with a 2D canvas and the gate asks for no GPU; whether the rig's Chromium accelerates the 2D canvas is printed (the context attributes and the renderer string) and not forced either way.
* The pinned hashes, the painter's work counts and the pure gates, which are the same on the rig (docs/fly-avatar-r.md section 7, RE3).
