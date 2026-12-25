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

## 6. Score (written 2026-12-24, after the sandbox read, sixteen sabotage runs, the rig job and afterVerdict)

**Where each number was read.** This sandbox: Linux, 4 cores, HeadlessChrome 158.0.8127.88. The rig (Greener, win32, 12 cores, job gate-flyavatarpaintprobe-548b0bc1-tqinpm at 548b0bc19): HeadlessChrome 161.0.8219.4, exit 0, 71.4 s as a job, 0 failing rows. THE TWO MACHINES RUN DIFFERENT CHROMIUM MAJORS, 158 AND 161; I did not know that when I registered (section 1 says I did not know the rig's build) and it is a confound for every sandbox-to-rig comparison below. The sandbox reading of record is the FIRST run of the gate (before any edit after it was committed unread); the gate was then run seven more times here after its own mistakes were fixed, and those later runs are quoted only to show the spread.

| row | forecast | read | held |
|---|---|---|---|
| PA1 | 95 | 20 frames, size 143, rest from the idle source, 0 errors, 0 outside the origin, on both machines | held |
| PA2 | 85 | the sum of the callbacks against the page's own counter: 0.74 percent here (first read), 0.25 percent on the rig | held |
| PB1 | 70 | FIRST READ HERE: the bare page's cold cadence mean 10.95 ms against the real page's 6.76 ms, ratio 1.62, registered 0.67 to 1.5. Later runs here read 1.34, 1.21 and 1.30; the rig printed 1.79 (a sandbox row, so not scored there) | MISSED |
| PB2 | 60 | the bare page's first cold paint was 40.2 ms against 4.4 ms for the median of its last ten, 9.14 times (rig printed 111.3 against 23.6, 4.72 times) | held |
| PB3 | 55 | the cadence run after 200 hot paints averaged 0.43 times the first cadence run (rig printed 0.22) | held |
| PB4 | 75 | the page's hot paint 2.70 ms against node's 3.04 ms, ratio 0.89 (rig printed 4.60 against 3.42, ratio 1.34) | held |
| PC1 | 80 | the canvas write was 0.89 percent of the page's mean per frame here (0.06 ms of 6.76) and 0.45 percent on the rig (0.09 ms of 19.99) | held |
| PR1 | 75 | the rig's mean per painted frame at rest was 19.99 ms, registered at least 20 ms: MISSED BY 0.01 ms. QC4's own share in the same run was 7.95 percent (20 frames, 398.9 ms in 5.02 s) | MISSED |
| PR2 | 60 | against the first sandbox read the rig's mean per frame is 13.23 ms higher (19.99 against 6.76). By the three named parts: the steady painter 10.00 ms (15.20 against 5.20), the cold excess 3.14 ms (4.70 against 1.56), the canvas write 0.10 ms. The painter is 75.6 percent of the difference, registered 50 or more | held |
| PR3 | 40 | the canvas write's share of the mean per frame is 0.45 percent on the rig and 0.89 percent here, 0.51 times, registered 2 or more | MISSED |
| PH1 | 92 | the page and the six modules it imports are byte-identical to the commit before the round, on this sandbox and on the rig (the same row in the same gate); no bound was moved | held |
| PH2 | 80 | 17.4 s on the first read here, 25.1 s on the rig (71.4 s as a job) | held |
| PH3 | 55 | SIXTEEN RUNS, NONE 0 RED, but not every one went red BY NAME on its first pass: G12 (the page never paints) was red only through the gate's catch-all handler, a thrown 30 s timeout. A named row was added and G12 re-run (2 red). Fifteen of sixteen by name first | NOT HELD as registered |
| PH4 | 60 | afterVerdict at 12 of 122 gates read was cut short (the process was gone when I came back; I do not know why), so it was run again whole: 122 gates, 11 RED. Each of the 11 reads the same red rows on the tree as it was BEFORE the probe's first commit (a throw-away checkout of the commit before it: frontDoor, budgetExile, gateReport, importHealth, inputSets, orphanScan, orreryEjecta, orreryFleet, pageSections, recordDrift, timingKind; inputSets moved 792 to 794 skippable of 1,024 needed, the same red, the gate's count one gate better). None is caused by the probe | held |

**10 held of 14 (PH4 with the caveat in its row), 4 not held (PB1, PR1, PR3, PH3).** Expected before the reads: 9.82 of 14. So the forecast total was about right and the misses were where I said I was least sure (PR3, PB1, PH3) plus PR1, which was missed by a hundredth of a millisecond: forecasting a threshold of 20 ms from a reading of 28 ms in one earlier job was optimistic.

**Added after the register, said here and in the gate's header.** (1) A spun-gap run, X1: the same 19 paints 250 ms apart with the gap filled by a busy loop instead of slept, no forecast, not scored. (2) Rows: the real page's resting cadence, the identity of the three parts, the bare page's cadence, the named readiness row, and PR1 and PH2 choosing their limit by platform. (3) Idle-penalty lines (printed ratios). No registered threshold moved.

**Mistakes of mine in this round.** The gate's own import-check row read the imports inside the bare page's template string (first fix) and then matched its own regex text (second fix). G12 was found only by the sabotage run (above). The first afterVerdict run was cut short and I did not notice until I came back: it had read 12 of 122 gates.

### What the probe says, and where it stops

1. **It is not the canvas.** The write (the ImageData and the putImageData) is 0.05 to 0.1 ms a frame, under 1 percent of a frame, on both machines (PC1). Anything done about the canvas write cannot matter here.
2. **The painter is the cost, and on the rig it costs about three times what it does here at the page's rhythm.** The rig's page mean is 19.99 ms against 6.76 here (2.96 times); the node painter is 1.12 times (3.42 against 3.04 ms), and the hot loop in the page 1.7 times (4.60 against 2.70 ms). The machines are not three times apart in raw speed; the page's resting rhythm costs three times more there.
3. **It is not the thread sleeping between frames, on the rig.** With the gap SPUN instead of slept the rig's steady painter is 9.0 ms against 9.2 ms slept (1.96 against 2.00 times the hot loop's median). On this sandbox the spun gap did bring the cost down (1.03 times the hot loop against 1.5 times slept, on a later run), so a sleeping core explains the sandbox's own gap and does not explain the rig's.
4. **Warm-up is part of it, and not all.** The bare page needs far fewer ms once it has painted 200 times (35.8 ms mean at the cadence, then 8.0 after the hot loop on the rig, PB3), and its first paint on the rig took 111 ms. In the real page on the rig the 12 frames of the first 3.3 s average 24.5 ms and the next four 11.1 ms, then the last four 15.5 ms, so the cost is not a clean fall to a steady value (frames 17 to 20 are higher again). The lowest stretch, about 10 ms, is still more than twice the hot loop's median.
5. **QC4 on the rig is near its bound and moves.** QC4's two rig readings so far are 10.58 percent (Round R's job) and 7.95 percent (this job's own window): one over the 10 percent bound, one under, on the same machine. The per-frame time inside one 5 s window ranged from 10.0 to 36.5 ms. A bound at 10 percent sits inside this machine's own run-to-run range.

**What this probe cannot say.** (a) Why the painter is slower at the rhythm on the rig: JIT tiering at the Chromium 161 build, the build difference itself, power or scheduler state, and memory allocation are all open; the spun-gap result rules out only the sleeping core. (b) What the cost is after the first 5 s: the gate's window is QC4's, 5 s after load, which is the part that costs most; the real avatar runs for minutes and the probe has not looked at the 30 s mark. (c) Whether any one reading on the rig repeats: this is one job. (d) PR2 is scored by the three parts as the gate defines them; "steady" is the median of the last ten frames, and on the rig those ten frames ran from 10.0 to 22.5 ms, so the label is looser there than on the sandbox.

**Not changed:** the page, the six modules, the 10 percent bound, QC4. The reds in the tree that are not this round's are listed in PH4 and left as they were.

### What I want Keith's words on

1. QC4: extend the probe to read the page at the 30 s mark as well as the first 5 s (a second rig job), or raise QC4's bound for the rig (its two readings straddle 10 percent), or have the page paint less at rest. Section 6 point 5 is the reason the first option is the careful one: if the cost falls after the first seconds, QC4 is measuring warm-up and not idle cost.
2. The still-open words from Round R: RB7 (tick "circuit glow" on the standalone page); QB4 keep timing or make work counts the gate (this probe's spread is another reading for it); whether to record the placement adapter in orphanScan's baseline or wait for the fly world.
