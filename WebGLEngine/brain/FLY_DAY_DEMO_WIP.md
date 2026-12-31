# A Day in the Life: the fly demo (design, and the registration of stage 1)

**Written 2026-12-21, before any code of this demo exists.** Keith asked for a fresh look at the fly parts and "the ultimate fly demo". This note is the design. Section 6 registers stage 1 (its questions, forecasts and verdict rules), committed before any stage-1 code. Every later stage gets its own registration here before its code. Every number in this note comes from an earlier note, cited by file and section, unless it is marked as a forecast.

## 1. The idea in one paragraph

One fly lives one day in the engine's own scene, and each thing it does is driven by the circuit that does it in a real fly, wired as the connectome wires it:
- it finds its heading with the compass ring;
- it forages between odour sources and learns which one is bad with the mushroom body;
- it escapes a looming predator through the eye → EMD → LPLC2 → Giant Fiber chain on the GPU;
- it follows a passing fly with the tracking circuit;
- it gets back to its home with its home vector;
- at the end of the day the Giant Fiber circuit paints what it did.

The viewer can watch in 3D or through the fly's eye, see the neurons work, and switch neuron classes off to watch a behaviour break. An honesty strip says, for each behaviour, whether it is a published model, connectome-wired, or learned in our rounds, and what our rounds found about it.

## 2. What exists (the parts, on main at d46faf49)

| Part | Module(s) | Status in our notes |
|---|---|---|
| Fly-eye frame from the engine scene (GPU, six faces, one luminance pass) | `brain/flyEyeFrame.mjs`, `flyEngineView.mjs`, `flyMovingField.mjs`, `tools/ship/flyEyeLattice.mjs` | Built and gated; pipelined frame 1.00 ms median on the rig (FLY_ENGINE_VIEW_WIP section 33) |
| The chain: eye frame → bridge → connectome looming model | `brain/flyChain.mjs`, `flyChainFast.mjs`, `flyBridgeFast.mjs`, `flyModelFast.mjs` | The reference chain had a lone median of 3.8 ms (mosaic) and 5.1 ms (smooth), with the model step 2.0 ms (section 47.6). The fast model is bit-equal to the reference (section 48). Section 49 measured the fast chain; I have not read its result for this note |
| Looming model: EMD → LPLC2 at lattice positions → Giant Fiber | `brain/flyEmdLplc2Gf.mjs` (Zhao et al. 2023) | LOOM fires and RECEDE and PASS stay silent, through the card's frame as well (sections 11 to 13, 47) |
| Published Giant Fiber models | `brain/flyGfLoomModel.mjs` (Ache et al. 2019), `brain/vonReynGf.mjs` (von Reyn et al. 2017) | Ports, gated |
| LPLC2 population and topology | `brain/lplc2Population.mjs`, `lplc2Topology.mjs`, `gfVisualTopology.mjs` | Baked from male-cns; FLY_RETINOTOPY_RF_WIP |
| Compass that learns the scene | `brain/rl/compassFly.mjs`, `compassEnv.mjs`, `compassRingTopology.mjs` | SUPPORTED: the learning fly beats turn-counting (p 0.00049) and frozen wiring (p 7.4e-7) (FLY_COMPASS_LEARNS_WIP section 11) |
| Home vector | `brain/rl/homingFly.mjs`, `homeEnv.mjs` | SUPPORTED: the learning fly on the real wiring finds home better than path integration alone (FLY_FINDS_HOME_WIP section 11) |
| Mushroom body, dopamine-taught odour learning | `brain/rl/mushroomFly.mjs`, `odorEnv.mjs` | SUPPORTED: the real teachers beat no teaching (p 7.4e-7) and mixed teachers (FLY_MUSHROOM_BODY_WIP section 11) |
| Steering helm (central complex) | `brain/flySteering.mjs`, `helmCompassPolicy.mjs`, `cxInputsTopology.mjs` | Connectome weights doing the work; STEERING_READOUT_WIP |
| Target tracking (LC10/LC11 pathways) | `brain/flyTracking.mjs` | Gunner policies on the fly's tracking wiring |
| Lesion switchboard | `brain/lesionFlyCx.mjs`, `brain/lesion.mjs` | Built; LESION_TOGGLE_WIP |
| Self-portrait | `brain/flyPortrait.mjs`, `fly-portrait.html` | Built (PAINTING_FLY_WIP) |
| Whole-brain graph | `brain/flywireData.mjs`, `fly-brain.html` | FlyWire v783 as packaged by Shiu et al. 2024 |
| Pages to borrow from | `fly-escape.html` (3D and eye views), `fly-ram.html`, `fly-portrait.html`, `fly-connectome.html` | Built |

**Findings the demo must respect.**
- Training the escape circuit did not help: in the escape round PLAIN, SHUF and FISH scored 0.5173, 0.5176 and 0.5178 (FLY_ESCAPE_WIP section 11). The collision reflex trained on the fly's circuit was indistinguishable from the pilot alone in all 12 draws (FLY_RAM_REFLEX_WIP section 10). So escape in the demo is the REFLEX of the chain and the Giant Fiber, not a learned policy. The honesty strip says so.
- The stealth series (STEALTH_ROUNDS_WIP, 104 rounds) found that no loom model reproduces the crabs' moving-stripe effect in an established held-out way. So the striped-predator toggle in act 3 shows a model prediction, labelled as one.

## 3. The scenario (one day, about 3 to 5 minutes of viewing)

1. **Morning: orient.** The fly sits at its home, a marked spot on the ground of the engine scene. The scene has a sun and landmarks. It turns in place, and the compass ring's bump settles as the ring-to-compass connections learn the scene (compassFly, plastic).
2. **Forage.** Two odour sources (flowers) stand in the scene, each an odour (a set of Kenyon cells, as odorEnv draws them). The fly visits them. One is paired with punishment, and halfway through the day the pairing swaps. The mushroom body learns the bad odour and relearns it after the swap, with the dopamine teachers and the output neurons shown live.
3. **Threat.** A predator (a dark disc or ellipse, optionally with the cuttlefish's moving stripes) approaches on a collision course. The chain runs on every frame: the engine renders the fly-eye frame, the bridge gives the model its frame, EMD → LPLC2 → Giant Fiber, and a Giant Fiber spike triggers the takeoff. A control flight that passes or recedes must not trigger it (the three flights of FLY_ENGINE_VIEW_WIP section 47).
4. **Chase.** A second fly crosses, and the tracking circuit turns the fly after it for a while.
5. **Evening: return.** The home vector takes it back, and the drift between where it thinks home is and where home really is is drawn.
6. **Night: portrait.** The day's Giant Fiber circuit activity becomes the fly's painting (flyPortrait's rule).

## 4. Architecture

- **One world, one clock.** A new `brain/flyDay.mjs` holds the world state: fly pose, home, odour sources, predator, second fly, sun. It also holds a fixed simulation step (10 ms, the looming model's step) and a script of the day's events (seeded, so a day replays bit-for-bit).
- **One adapter per circuit, nothing about the circuit changed.** Each circuit keeps its own module and its own interface. The compass, homing and mushroom flies take an observation and return an action (`act(o)`). The chain takes the eye frame. The tracking circuit takes its features. Each adapter turns the world state into that circuit's observation and the circuit's output into a motor request. The circuits' modules are imported, never edited: their gates stay as they are.
- **Who moves the fly.** One arbiter, written as plain rules and labelled as such: a Giant Fiber spike overrides everything (takeoff); otherwise the active act's circuit steers. The arbiter is a stand-in, not a fly circuit, and the honesty strip says so.
- **Motion.** The fly walks or glides on the ground plane (2D pose plus a takeoff hop). The repo has no 6-DOF fly flight; borrowing `physics/mechanics/flightModel6dof.mjs` is a later option, not part of the first stages.
- **Smell.** There is no rendering of odour. Each source has a radius; inside it the fly "smells" that source's Kenyon-cell set. It is drawn as a soft glow, and the strip calls it a stand-in.
- **Page.** `fly-day.html`, built from `fly-escape.html`'s views. It has the 3D view, the eye view, a neuron panel (compass bump, LPLC2 map, Giant Fiber trace, Kenyon-cell and output activity), the lesion switches, and the honesty strip. Desktop with WebGPU first; a CPU fallback for the chain is a later question.

## 5. Stages (each registered here before its code, gated, with a mutation sweep of its gate)

1. **Stage 1: the threat act alone.** The chain and the Giant Fiber reflex in the engine scene with the eye view: a fly that takes off from a looming predator and not from a passing or receding one, in real time. Registered in section 6.
2. **Stage 2: orient and return.** The compass and home vector in the same world: does the compass fly, moved into the engine scene's landmarks, still lock its bump to the scene, and does the home vector bring it home within a stated error?
3. **Stage 3: forage.** Odour sources and the mushroom body: does it learn and relearn the bad odour within the day's visits?
4. **Stage 4: chase and portrait,** then the full day, the lesion switches and the honesty strip.
5. **Stage 5 (optional): the stealth toggle,** the cuttlefish-striped predator in the engine scene, with the chain's prediction shown beside the stealth series' verdicts.

## 6. STAGE 1 REGISTRATION: the threat act in the engine scene (registered 2026-12-21, before any of its code exists)

**The question.** The chain gives the right answer for three flights in a measuring page (FLY_ENGINE_VIEW_WIP section 47). Does it still give it when the flights happen in a world, with the fly's own takeoff closing the loop? And does a whole simulated frame (world step, render, chain, arbiter, both views drawn) keep up with real time on the rig?

**What I will build.**
- `brain/flyDay.mjs`: the world, the clock and the threat act only.
- `fly-day.html`: the 3D and eye views and the Giant Fiber trace.
- A gate `tools/ship/flyDay-selfcheck.mjs` with a CPU part and a page part.

The predator flights are section 47's three: LOOM on a collision course, RECEDE, and PASS. The fly sits still until the Giant Fiber spikes, then hops away (a scripted takeoff of fixed speed). The chain is used through `flyChainFast` with the MOSAIC variant (the smaller cost in section 47.6).

**What I have seen (said before registering).** The section 47.6 numbers quoted in section 2: lone median 3.8 / 5.1 ms, model step 2.0 ms. Section 48: the fast model is bit-equal to the reference. Section 49's forecasts: F5, the fast step at 0.45 to 1.0 ms, at 70%; F7, the fast lone chain at 2.0 to 3.2 ms mosaic, at 60%. I have NOT read section 49's result, run the chain in a world, or timed anything for this note.

**Questions and verdict rules.**
- **D1 (the answer survives the world).** In the world, LOOM makes the Giant Fiber spike and the fly take off before contact, and RECEDE and PASS do not, on all 10 seeds of each flight. Seeds vary the predator's start azimuth and speed within section 47's range. HELD if 30 of 30 runs are right.
- **D2 (the world adds nothing to the answer).** For a LOOM run in the world with the takeoff disabled, the Giant Fiber's spike train is bit-equal to the same flight run through the measuring path (`flyChain`'s own runner) with the same frames. HELD if bit-equal.
- **D3 (real time).** On the rig, the median wall-clock time of a whole simulated frame (world step, eye frame, bridge, model step, arbiter, both views) is at most 16.7 ms (60 fps), and its 95th percentile at most 33 ms. Measured over the 30 runs in the page.
- **D4 (the takeoff closes the loop).** After takeoff, the predator's angular size on the fly's eye stops growing at the looming rate within 200 ms, for 10 of 10 LOOM runs. This checks that the eye view follows the moved fly, not the old pose.

**Forecasts.** D1 85% (section 47's flights work through the card; the risk is the world's geometry differing from the measuring page's). D2 75% (the risk is any per-frame difference in how the world hands frames over). D3 70% for the median and 55% for the 95th percentile (forecast from 47.6 and 49's F7, plus my guess of 3 to 8 ms for drawing the two views). D4 90%. Stage 1 SUPPORTED (D1 and D2 and D3): 45%.

**Verdict.** Stage 1 is SUPPORTED if D1, D2 and D3 all hold; D4 is reported. Otherwise NOT SUPPORTED, and the failing row says which link to fix before stage 2.

**NOT CHECKED in stage 1:** the SMOOTH variant, the reference (slow) chain in the world, SwiftShader or CPU fallbacks, phones, the striped predator, more than one predator, the other acts, the arbiter's behaviour beyond the takeoff.

### 6.1 Choices fixed before any stage-1 code runs (written 2026-12-21, after reading the chain's code and before writing stage 1's)

Reading `brain/flyChain.mjs`, `brain/flyEyeFrame.mjs`, `brain/flyEyeToFrame.mjs` and `tools/ship/flyChain.mjs` settled details that section 6 left open. They are fixed here before any stage-1 code exists. None of the rows or bounds of section 6 are moved.
- **The Giant Fiber runs online.** The chain runs the Giant Fiber over the whole series AFTER the flight (`gfSimulate` over the N_act series). A takeoff needs it frame by frame, so `brain/flyDay.mjs` gets an online stepper. It must be bit-equal to `gfSimulate` on every series (a gate row): the LIF is causal, so the online run must give the same spikes.
- **The seeds' range.** Section 47 ran one geometry (azimuth 60, elevation 0, 30 cm/s). Section 6 said "within section 47's range", which is a single value, so I fix a narrow band around it now: azimuth uniform from 50 to 70 degrees, elevation from -5 to +5, speed from 25 to 35 cm/s, drawn from seeds 1 to 10 for each flight (a fixed generator, mulberry32). The flights are `flyEyeToFrame.stimulus(kind, { az, el, speed })`.
- **The world.** The predator's world path is the measuring flight's ball centres from the fly's first pose (`flyEngineView.bodyAt(P0, az, el, dist, r)`), so with the takeoff disabled the scene of every frame is the measuring path's scene (a gate row checks that). After the takeoff the predator keeps its world path and the fly's eye moves.
- **The takeoff.** From the frame after the first Giant Fiber spike, the eye moves at 60 cm/s, away from the predator's horizontal direction at the spike, climbing at 30 degrees; the body's orientation is unchanged. This is a scripted stand-in for the jump, labelled as one.
- **Where each row is read.** D1 and D4 are read on the card through `createFlyEyeFrame` in a page (here SwiftShader, on the rig the card). D2 is read in node on the answer key's path (`keyEyeView`, panorama 512, as `flyEyeLattice.keyValues` makes it), at section 47's own geometry (azimuth 60, elevation 0, 30 cm/s), with the world's values computed from the world's own scene and pose. D2 is therefore a check of the world's plumbing (scene, pose, bridge, model and the online Giant Fiber), and it is close to equal by construction. **D3 is a hardware row:** on a software adapter it prints NOT READ, so stage 1's verdict needs a run on the rig. This container has only SwiftShader, so its D3 numbers are printed for information only.
- **D4 made precise.** For each LOOM run with the takeoff, within 20 frames after the takeoff frame there is a frame k with theta_world[k] - theta_world[k-1] <= 0.5 x (theta_loom[k] - theta_loom[k-1]). Here theta_loom is the angle the predator would have had without the takeoff.
- **The whole frame of D3:** the world step, the card's frame, the bridge (MOSAIC), the model's step (`flyModelFast.createFastModel`, bit-equal to the reference by section 48), the online Giant Fiber, and both views drawn on 2D canvases of 480 x 270 pixels, measured on `performance.now()` over every frame of the 30 runs.

### 6.2 Stage 1 built (2026-12-21): what exists, and what I saw before the registered run (said first)

**Files.**
- `brain/flyDay.mjs`: the world, the seeds, the online Giant Fiber, the takeoff, runThreat, d1Of, d4Of. It is pure.
- `brain/flyDayShow.mjs`: the three pictures, drawn on any 2D context.
- `brain/flyDayPage.mjs`: threatActOnCard, which the page and the gate both run.
- `fly-day.html`: the page.
- `tools/ship/flyDay.mjs`: the command. It writes the raw run and prints no row.
- `tools/flyDayStage1Agg.mjs`: the one reader of the raw run.
- `tools/ship/flyDay-selfcheck.mjs`: the pure gate, 57 checks.
- `tools/flyDaySweep.mjs`: the gate's sabotage sweep, 43 mutants over the five files, **43/43 red**. Two mutants were green on the first sweep (the online Giant Fiber's first-frame rule, and the command's re-run scale), and two checks were added to kill them.
- `tools/ship/flyDayRun-selfcheck.mjs`: the page gate, 10 checks here. It runs the command's try-out, loads fly-day.html in the engine's origin and plays it, and on a hardware adapter it makes the registered run and prints it whole on a `DAY_JSON` line. **The rig is asked for D3 by a peer job naming this gate.**

No circuit module was edited.

**Not done here, left for ship time:** the tree's gate registers (`tools/ship/observed-gates.json`, `sweep-rotation.json`, the knowledge index) do not list the two new gates. I do not ship.

**A fix made during the build, found by a try-out.** My first world drove the Giant Fiber with the raw N_act. The chain drives it with N_act x w h / nUnits (`flyChain.readNAct`, the lattice's count as the paper's unit density). The world is now `gf.step(nAct * scale)` with readNAct's arithmetic, and a gate row checks the spikes against `gfSimulate(nAct * scale)`.

**What I saw before the registered run.** Every try-out was on section 47's own geometry (seed null), which is not one of the 30 registered runs, on SwiftShader:
- Cube 64, without the scale: LOOM gave 0 spikes, N_act peak 10. A PASS also gave 0 spikes.
- Cube 256, without the scale: LOOM gave 0 spikes, N_act peak 10.
- Cube 256, with the scale: LOOM gave 20 spikes, the first at 1.5205 s, so the takeoff came at frame 152 (the key path's first-spike frame in section 47 is also 152). The predator's angle fell from 50.5 to 47.2 degrees on the next frame, so D4 would hold at frame 153.
- The whole frame on SwiftShader was about 125 to 180 ms: the card's frame took almost all of it, and drawing took 2.5 to 3.4 ms.
- The page gate's section 2 plays LOOM seed 1 (a registered run) in fly-day.html. Its text is checked against a pattern and never printed. I have not seen its result.

**What this means for the registered rows (an inference).** The LOOM spike comes late in the flight (frame 152 of 157 at 30 cm/s, the ball at 50 degrees, close to contact). D1 needs every LOOM seed to spike before its flight's last frame, so a seed whose first spike falls on the last frame or later misses D1. I had not looked at that when I gave D1 85 percent. D2 is close to equal by construction (6.1): it compares the world's plumbing (scene, pose, the fast model and the online Giant Fiber) against the chain's on the same key values.

**The registered run is made next:** `node tools/ship/flyDay.mjs --out brain/flyDay-stage1.swiftshader.json` (SwiftShader, hearing off, cube 256). It is committed unread, then read once with `node tools/flyDayStage1Agg.mjs`. On this adapter D3 prints NOT READ, so the stage can be at best OPEN until the rig's run comes in.

### 6.3 The registered read (2026-12-21, SwiftShader; the run committed unread at 30d553b3, read once with tools/flyDayStage1Agg.mjs from fe120ff7)

`node tools/flyDayStage1Agg.mjs brain/flyDay-stage1.swiftshader.json` gives:

| row | registered | forecast | result |
|---|---|---|---|
| D1 | 30/30: LOOM takes off before contact; RECEDE and PASS silent | 85% | **MISSED, 28/30.** LOOM took off in 10/10 and RECEDE was silent in 10/10. PASS seeds 1 and 9 fired, 5 spikes each, with an N_act peak of 1 |
| D2 | the world's spike train is bit-equal to flyChain's on the same frames | 75% | **HELD.** 90 spikes in both, first at 1.5205 s; the N_act series are equal; the eye stayed put |
| D3 | on the rig, whole frame median <= 16.7 ms and p95 <= 33 ms | 70% / 55% | **NOT READ** (software adapter). For information only: median 141.8 ms, p95 170.5 ms over 4770 frames; the card's frame is 137.8 ms of it |
| D4 (reported) | after the takeoff, the predator's angle stops growing at the looming rate within 200 ms, 10/10 | 90% | **HELD, 10/10.** The step fell to half or less on the first frame after the takeoff in every run |

**Verdict: NOT SUPPORTED** (D1 missed; stage forecast 45%). D3 being unread does not change this: SUPPORTED needed D1, D2 and D3 to hold. The integrity checks passed: the 30 registered runs, each once, and node's re-run of the Giant Fiber equal to the page's in every run.

LOOM takeoffs, from the reader's lines: first-spike frames 129 to 164, the predator at 33.8 to 50.4 degrees at the takeoff, 5 spikes in every LOOM run.

**What the miss is (a look after the read, labelled as such).** In all 30 runs, the burst comes from **a single frame in which a single LPLC2 unit is active** (N_act = 1 on one frame, 0 elsewhere before the burst):
- Through the chain's scale (N_act x 30000/57 = x 526.3), one unit on for one frame gives the Giant Fiber 5 spikes. The same frame unscaled gives 0. Both computed in node with `gfSimulate`.
- So, at this scale, the chain's Giant Fiber is **a one-unit, one-frame detector**. It has no graded response to how many units are active.
- In LOOM, the first active frame is the takeoff frame: the first unit to turn on, late in the flight.
- In PASS seeds 1 and 9 (azimuth 51.8 and 53.7, the low end of the band), one unit turned on at frames 5 and 3. That is at the start of the flight, when the ball (already 30 degrees across at frame 0) begins to move.
- **Inference, NOT CHECKED:** this is the model's onset transient. The flight starts with the ball already in the frame, with no blank frames before it, and the high-pass filters start on that picture.
- Section 47 ran one geometry (azimuth 60), where PASS made no unit active, so section 47 could not have seen this. This is a property of the chain stage 1 inherits, not of the world's plumbing (D2 held bit for bit).

**What it says for the demo (an inference).** The fly's reflex in the demo is as good as the chain's Giant Fiber, and that Giant Fiber fires on any one unit's flicker. A demo predator that only passes by would make the fly jump in about 2 seeds in 10 at the low end of the azimuth band.

**For D3 (an inference, not a row):** on SwiftShader the frame's non-card parts are bridge 0.2, step 0.8, Giant Fiber 0.0 and drawing 2.8 ms (medians). The card's lone frame on the rig (section 47.6) was part of a 3.8 ms chain. So D3 should hold on the rig, but it is read only from the rig's run: a peer job naming `tools/ship/flyDayRun-selfcheck.mjs` makes it (section 3 of that gate) and prints it whole on a `DAY_JSON` line, to be committed unread and read with the same reader.

**Forecasts scored:** D1 85% missed, D2 75% held, D4 90% held, D3 not read, stage SUPPORTED 45% did not happen.

**NOT CHECKED** (beyond section 6's list):
- whether blank warm-up frames before each flight would remove the PASS transient;
- whether the one-unit sensitivity holds at other cube sizes, and on the card (SwiftShader only here);
- the unscaled Giant Fiber, or any other scale;
- which unit flickered in PASS 1 and 9;
- the rig's D3;
- whether the page's played flights look right to a person (the gate checks only that pixels are drawn).

**What I would register next (not started; Keith's call):** either (a) stage 1b, the same rows with a registered warm-up of blank-sky frames before each flight (a fix to the world, not the circuit); or (b) a chain round on the Giant Fiber's scale, a one-unit detector against a graded one, which is a question about section 47's chain rather than the demo. Either needs its predictions written first.

## 7. STAGE 1b REGISTRATION (2026-12-22, written before any stage-1b code; Keith chose "stage 1b and then the Giant Fiber scale round")

**Why there are two arms.** In 6.3 I guessed that the PASS flicker was an onset transient because "the high-pass filters start on that picture". Reading the model's step (`flyModelFast.createFastModel`, the same as the reference) before writing this shows how the start works:
- The first frame only stores the picture (`xprev`) and returns N_act 0. A still picture after that gives zero high-pass output, so the filters start **settled** on the opening picture.
- What starts abruptly is the motion: the ball goes from rest to full speed between frame 0 and frame 1. So the candidate cause is a **velocity step**.
- Blank-sky frames before the flight, which I offered as option (a), would make the ball appear suddenly on the first flight frame, on top of the same velocity step. A still pattern that appears gives the EMD (motion-detector array) a time-separable response, which is nearly zero except where the rectifier's cut acts. So it may not remove the flicker.

Stage 1b therefore runs two lead-ins, each registered with its own verdict:
- **Arm S (sky):** 50 frames of blank sky before the flight. The ball is hidden at azimuth -120, elevation 0, 1000 cm: 102 degrees from the eye's nearest cell and beyond the card's far plane (400 cm). On the key path this scene's values equal an empty scene's bit for bit, checked once before this registration.
- **Arm R (run-up):** the predator is already moving for 50 frames before the flight, on the same path at the same speed. LOOM comes from 50 x speed x 10 ms further along its line. PASS comes from 50 azimuth steps further back on its circle. RECEDE cannot run up, because its path would pass through the fly. Its lead is the ball **held still** at its first place for 50 frames, which by the model's code leaves the model exactly as in stage 1. The pure gate holds that the N_act series after a held-still lead equals the series with no lead.

Everything else is stage 1: the world, the card, MOSAIC, the fast model, the scaled online Giant Fiber, the takeoff, cube 256, and the same reader rules. The 50 lead frames are part of each run: a spike in them counts for D1, and a LOOM takeoff during them counts as before contact. 50 frames is 500 ms, which is 2 tauHP and 10 tauLP.

**Runs, blind.** Fresh seeds **11 to 20** for every kind (30 runs an arm), drawn from the same band and generator. Also **two extra runs an arm: PASS seeds 1 and 9**. These are the two that fired in stage 1, so they are not blind. They are read only in row E.

**Rows, for each arm:**
- **D1b:** on seeds 11 to 20, LOOM takes off before its last frame (10/10), and RECEDE and PASS do not spike at all (20/20). HELD if 30/30.
- **D2b:** on the key path, section 47's LOOM with this arm's lead and the takeoff off: the world's spike train equals the chain's (`flyChain.readingsOfValues` on `flyEyeLattice.keyValues` of the same rows, lead rows included), bit for bit, and the eye stays put.
- **D3b:** as D3, on the rig only. NOT READ here.
- **D4b (reported):** as D4, 10/10 LOOM runs.
- **E (reported, not blind):** PASS seeds 1 and 9 with this arm's lead give no spike.

**Verdict, each arm:** SUPPORTED if D1b, D2b and D3b hold; OPEN if D1b and D2b hold and D3b is not read; NOT SUPPORTED else. Here on SwiftShader, at best OPEN.

**Forecasts:**

| | arm S (sky) | arm R (run-up) |
|---|---|---|
| LOOM 10/10 take off | 85% | 85% |
| RECEDE 10/10 silent | 75% (an 80-degree disc appears, then contracts) | 95% (the same as stage 1 by construction) |
| PASS 10/10 silent | 45% | 55% |
| D1b | 30% | 45% |
| D2b | 90% | 90% |
| D4b | 85% | 90% |
| E | 35% | 60% |
| arm OPEN or better here | 27% | 40% |

**What a result would mean (an inference, written now):**
- If R's PASS is silent and S's is not, the flicker is the velocity step, and the demo should start the predator already moving.
- If both PASS arms fire on fresh seeds during the steady part of the pass (after frame 50 + 10), it is not an onset, and the Giant Fiber scale round (next) is the place to look.
- Which frame each PASS spike is on is printed by the reader, so these can be told apart.

**NOT CHECKED in 1b:** other lead lengths; a speed ramp instead of a run-up; RECEDE with a real run-up; the card's view of the hidden ball (the page gate checks that two hidden places give the same card values, which is weaker than equality with an empty sky).

### 7.1 Stage 1b built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**Code.**
- `brain/flyDay.mjs` gains `leadRows`, `threatPath(spec, P0, lead)` and `runThreat({ lead })`. With no lead, every path is stage 1's exactly (a gate row).
- `brain/flyDayPage.mjs` passes the lead through and hides the sky lead's ball in the outside view.
- `fly-day.html` gains a lead-in selector, and seeds run 1 to 20.
- The command takes `--stage 1b --lead sky|runup`: one arm a file, 30 fresh runs, the two extras, and D2 with the lead.
- The new reader is `tools/flyDayStage1bAgg.mjs`, which reuses stage 1's reader helpers.

**Gates.**
- Pure gate: **79/79**. New checks: the lead rows; a held-still lead leaves the model's half-detector maps on frames 1 to 20 bit-equal to no lead's (PASS, with the ball in view, motion in 19 of 20 frames); a blank-sky lead does change those maps; on the key path the hidden ball equals an empty sky bit for bit; the command's 1b options; the 1b reader on scripted runs.
- Sweep: **66/66 red**, with 23 new mutants. One was green on the first try (`runThreat` not passing the lead to the path), and a check was added to kill it.
- Page gate: **12/12**. New checks: the run-up try-out, and on the card, the hidden ball's words equal those of a ball hidden elsewhere, while a ball in view changes them. That last check first failed because of my own error: it read the first n of the card's 3n words. Fixed to compare every word.

**What I saw before the runs:**
- In the pure gate's point-sampled check (one ray a cell, not the card), **the blank-sky lead gave the same N_act series as no lead on section 47's LOOM**. The reason is that the 3.5-degree LOOM ball falls between the cells' axes at the start, so its first frames equal the blank sky to that eye. This says nothing about PASS or about the card's cone-gathered eye, where the ball is seen from frame 0.
- The 1b try-out (section 47's LOOM, run-up, cube 64) ran; I checked only its shape (frames, lead, re-run equal), not its spikes.
- I have seen no run of seeds 11 to 20, and no lead-in run of PASS 1 or 9.

**The registered runs, in order, each committed unread:**
- `node tools/ship/flyDay.mjs --stage 1b --lead sky --out brain/flyDay-stage1b-sky.swiftshader.json`
- `node tools/ship/flyDay.mjs --stage 1b --lead runup --out brain/flyDay-stage1b-runup.swiftshader.json`

Each is then read once with `node tools/flyDayStage1bAgg.mjs` on both files.

## 8. THE GIANT FIBER SCALE ROUND: REGISTRATION (2026-12-22, written while stage 1b's runs were running and before either was read; no code for it exists yet)

**The question.** The chain (section 47, `flyChain.readNAct`, from `flyEmdLplc2Gf.runLattice`) drives the Giant Fiber with the 57-unit lattice count x 30000/57 (= 526.3). That is an estimate of the dense count the paper's Giant Fiber was tuned for. After stage 1's read (6.3), one unit for one frame gives 5 spikes. Is the chain's Giant Fiber, as built, a one-unit detector? And does a graded readout pass the threat rows where the chain's missed?

**Known before this registration (said first):**
- Stage 1's read (6.3): every burst came from one unit on one frame.
- In node, the dense model (`flyModelFast.createFastModel` with `units: null`, a unit at every pixel) on the paper's looming square at r/v 0.05 s peaks at N_act 2704, and `loomAnalysis(0.05)` first spikes at 48.3 degrees. I ran both to learn the cost (1.8 ms a frame) before writing this.

**Data.** The answer key's path in node, not the card:
- the values are `flyEngineView.keyEyeView`, panorama 512 x 256, ss 2, as `flyEyeLattice.keyValues`; the MOSAIC bridge; the eye fixed (no world, no takeoff);
- fresh seeds **21 to 30** for each kind (the band and generator of 6.1), plus section 47's own geometry (seed null) for each kind, as an integrity check;
- every frame feeds one frame to two models: the lattice model (57 units) and the dense model (units null), both the fast model;
- recorded: both N_act series, a flight each.

**Three readouts, on the same series:**
- **G0:** `gfSimulate(N_act57 x 30000/57)`, the chain's.
- **G1:** `gfSimulate(N_act57)`, the lattice count unscaled.
- **G2:** `gfSimulate(N_act_dense)`, the paper's dense readout, unscaled.

**Integrity.** G0 on section 47's LOOM (seed null) must give the chain's key-path reading: 90 spikes, the first at 1.5205 s (stage 1's D2, the same values and the same arithmetic). Otherwise the round is NOT READ.

**Rows (all on seeds 21 to 30):**
- **H1, a one-unit trigger (G0):** (a) in every flight where G0 spikes, the first spike's frame (floor(t / 10 ms)) is the first frame with N_act57 >= 1; and (b) N_act57 is exactly 1 on that frame in at least 80 percent of those flights. HELD if (a) and (b) both hold.
- **H2, the threat rows per readout:** LOOM spikes at least once in 10/10, and RECEDE and PASS give 0 spikes in 20/20. Read for G0, G1 and G2 separately.
- **H3, the unscaled lattice is deaf (G1):** LOOM spikes in 0 of 10.
- **H4, the dense readout's timing (G2):** for each LOOM, the first spike's angle is within 10 degrees of `loomAnalysis(r / speed)`'s first-spike angle (the paper's square at that flight's r/v). HELD if at least 8/10.
- **H5 (reported):** under G0, which PASS and RECEDE flights spike, and where: onset (flight frames 0 to 10) or later.

**Forecasts:**

| row | forecast |
|---|---|
| H1 | 75% |
| H2 G0 | 15% (stage 1's card fired in 2 of 10 PASS seeds; the key path may differ in a one-unit flicker) |
| H2 G1 | 3% |
| H2 G2 | 40% |
| H3 | 85% |
| H4 | 45% |
| H5 | 1 to 4 PASS flights fire under G0, all at onset: 40% |

**Claims and verdicts:**
- "The chain's Giant Fiber, as built, is a one-unit detector": SUPPORTED if H1 holds.
- "The paper's dense readout passes the threat rows on the key path": SUPPORTED if H2 holds for G2.
- A reading for the demo, written now: if G2 passes, stage 2 should drive the demo's Giant Fiber from a dense model on the same frame (a second model step a frame, about 1.8 ms). If it does not, the readout question stays open, and the demo keeps the chain's.

**NOT CHECKED:** the card's values (key path only; section 47's C4 is the card-to-key link); other scales between 1 and 526; a denser lattice, or lattice units with receptive fields matched to the dense ones; the left eye; any timing.

**Order.** This round's code and gate are written after stage 1b's runs finish (so as not to load the CPU under them), then the round runs, is committed unread and is read once with its reader. Stage 1b's read comes first.

### 8.1 The scale round's code (written while stage 1b ran; not run)

The code:
- `tools/flyGfScaleRun.mjs`: the runner. It prints no row, and runs four worker processes on the key path.
- `tools/flyGfScaleAgg.mjs`: the one reader. It takes the registered reference (90 spikes, first at 1.5205 s) by default, and a gate may pass a scripted one.
- `tools/ship/flyGfScale-selfcheck.mjs`: the pure gate, **27/27**.
- `tools/flyGfScaleSweep.mjs`: the sweep, **30/30 red**. Eight mutants were green on the first sweep (the key path's settings, G1's scale, frameOf's rounding, the cut-flight and reference-time checks, H3's bound, the two claims), and one did not apply. Checks were added for each.

The gate's runner check uses point-sampled values, plus one key-path frame that is bit-equal to `flyEyeLattice.keyValues` (PASS, the ball in view). No registered flight has been run. The run waits for stage 1b's runs to finish.

### 7.2 Stage 1b, the registered read (2026-12-22; both arms committed unread at 4501a657e and aafd70328, read once with tools/flyDayStage1bAgg.mjs from 10c3654ea)

| row | arm S (sky) | forecast | arm R (run-up) | forecast |
|---|---|---|---|---|
| LOOM 10/10 take off | 10/10 | 85% | 10/10 | 85% |
| RECEDE 10/10 silent | 10/10 | 75% | 10/10 | 95% |
| PASS 10/10 silent | 10/10 | 45% | 10/10 | 55% |
| **D1b** | **HELD 30/30** | 30% | **HELD 30/30** | 45% |
| **D2b** | **HELD** (90 spikes, first at 2.0205 s = stage 1's 1.5205 + the 0.5 s lead; N_act equal; the eye put) | 90% | **HELD** (the same) | 90% |
| D3b | NOT READ (software); info only: median 164.2, p95 215.6 ms over 6777 frames | - | NOT READ; info only: median 157.5, p95 182.6 ms | - |
| D4b (reported) | HELD 10/10, one frame after every takeoff | 85% | HELD 10/10 | 90% |
| E (reported, not blind) | HELD: PASS 1 and 9 silent | 35% | HELD: silent | 60% |

**Verdict: both arms OPEN** (D1b and D2b held; D3b is read on the rig). Forecast 27% for S and 40% for R.

**What else the reader printed:**
- Every fresh RECEDE and PASS run in both arms had N_act 0 on every frame, lead included.
- The ten LOOM runs are the same in both arms, line for line: first-spike flight frames 130 to 172, the predator at 33.8 to 50.7 degrees at the takeoff, N_act peak 1 (8 runs) or 2 (2 runs).
- As in stage 1, every takeoff is a one-unit (or two-unit) event.

**What this says, and what it does not (inferences, after the read):**
- The registered meaning written before the run ("R silent and S not, then the cause is the velocity step") **did not happen**: both arms are silent.
- The sky arm keeps the abrupt start of motion and adds a sudden appearance, yet PASS 1 and 9 went quiet. That weakens my velocity-step explanation.
- What the two arms share is that the card rendered 50 frames of this run, and the model stepped 50 frames, before the flight's first frame.
- In stage 1, each run's first frame followed the previous run's last frame on the same card: PASS 1 followed RECEDE 10, and PASS 9 followed PASS 8.
- So a **carry-over or start-of-run effect on the card** is now a live candidate alongside a model onset. The data here cannot separate them.
- The scale round (section 8) runs on the key path with a fresh model a flight, so no carry-over is possible there. Its H5 shows whether fresh PASS flights flicker at onset without any lead.

**For the demo (an inference):** a 0.5 s lead-in of either kind gives the registered threat rows on SwiftShader. Arm R (the predator already moving) is the natural one for a demo. D3b waits for the rig.

**NOT CHECKED:** whether the lead helps through carry-over or through the model's onset (7.3 registers a check); other lead lengths; the card on hardware.

### 7.3 Where did stage 1's PASS flicker come from? A small check, registered after 7.2's read and before any of its runs (2026-12-22)

All the runs have no lead, and are stage 1's PASS seeds 1 and 9 (not blind: both fired in stage 1). Each card sequence runs in a **fresh page**, through `flyDayPage.threatActOnCard`, with its usual 8-frame warm-up, cube 256 on SwiftShader. The script is `tools/flyDayCarry73.mjs`, committed before its run; it writes `brain/flyDay-carry73.swiftshader.json` and reads it with `--read`.
- **K1:** the key path in node (a fresh lattice model a flight, no card): N_act57 > 0 on a flight frame <= 10, for PASS 1 and for PASS 9.
- **K2:** the card, PASS 1 alone in a fresh page. Does it spike?
- **K3:** the card, RECEDE 10 then PASS 1 in one page (stage 1's order). Does PASS 1 spike?
- **K4:** the card, PASS 8 then PASS 9 in one page (stage 1's order). Does PASS 9 spike?
- **K5:** the card, PASS 9 alone in a fresh page. Does it spike?

**Forecasts:** K3 reproduces stage 1, 75%; K4 reproduces it, 75%; K2 spikes, 40%; K5 spikes, 40%; K1 flickers for both, 30%.

**Readings, written now:**
- K3 and K4 spike while K2 and K5 do not: the flicker is a **carry-over from the previous run on the card**.
- All four spike: it is a start-of-flight effect on the card, and K1 says whether the key path's model shares it.
- K3 and K4 silent: stage 1's flicker did not reproduce, so the card is not deterministic here. That would itself be a finding to chase.

### 8.2 The scale round, the registered read (2026-12-22; the run committed unread at b4b21ae8a, read once with tools/flyGfScaleAgg.mjs from c112083d8)

Integrity passed: 33 flights, whole, and G0 on section 47's LOOM gives the chain's 90 spikes, the first at 1.5205 s.

| row | forecast | result |
|---|---|---|
| H1, G0 a one-unit trigger | 75% | **HELD.** 13 flights spike under G0. (a) The first spike is on the first frame with N_act57 >= 1 in 13/13; (b) N_act57 is exactly 1 there in 12/13 |
| H2 G0 | 15% | **MISSED.** LOOM 10/10, but PASS 23, 24 and 26 fire (17/20 silent) |
| H2 G1 | 3% | **MISSED.** LOOM 0/10 |
| H2 G2 | 40% | **MISSED.** LOOM 10/10, but PASS 23 and 26 fire, one spike each (18/20 silent) |
| H3, G1 deaf | 85% | **HELD.** LOOM 0/10, with N_act57 peaking at 10 to 12 |
| H4, G2's timing within 10 degrees of the paper's square | 45% | **MISSED, 6/10.** G2 fires at 36.8 to 40.3 degrees against the paper's square at 46.7 to 50.7 at the same r/v, about 10 degrees earlier in every flight |
| H5 (reported) | 1 to 4 PASS, all at onset: 40% | **It happened.** PASS 23, 24 and 26 fire under G0, first at flight frames 5, 3 and 3: all at onset |

**Claims:**
- "The chain's Giant Fiber, as built, is a one-unit detector": **SUPPORTED.**
- "The paper's dense readout passes the threat rows on the key path": **NOT SUPPORTED.**

**What it says (inferences, after the read):**
- **The PASS flicker is in the model, not only on the card.** On the key path, with a fresh model for every flight and nothing carried over, 3 of 10 fresh PASS flights fire at onset (frames 3 to 5). All three are at the low end of the azimuth band (52.4, 55.1, 53.4 degrees), as stage 1's PASS 1 and 9 were (51.8, 53.7). The dense model sees the same onsets (dense N_act 353, 124, 234), so the flicker is a real response of the EMD array to a 30-degree ball that starts moving abruptly near the front of the eye. It is not an artefact of the 57-unit sample.
- This **weakens the carry-over candidate of 7.2**. 7.3 (registered before this read, still running) tests it directly on the card.
- **Why both 1b leads silence it is still unexplained.** The run-up removes the abrupt start. The sky lead does not, but it changes what the model saw just before the start (sky, rather than the still ball as on its first frame). NOT CHECKED which part of that matters.
- **The dense readout is graded but not a fix.** It ignores N_act57's one-unit steps, yet it still spikes once on two of the onsets. It also fires about 10 degrees earlier than the paper's square at the same r/v (38 against 49 degrees). Read as a property of this eye and bridge against a crisp square, that is an inference.
- **For the demo:** keep the chain's readout (G0), whose LOOM takeoffs are right in every run so far, and start every threat with the predator already moving (arm R of 1b). The dense readout brings no gain on these rows, and costs a second model step a frame.

**NOT CHECKED:**
- the card (key path only);
- scales between 1 and 526, or a dense readout with a threshold;
- why the azimuth band's low end flickers (the units near the front of the frame, the frame's edge, or the bridge's mosaic);
- the onset with a speed ramp instead of a run-up.

### 7.4 The 7.3 check, read (2026-12-22; the run committed unread, read once with `node tools/flyDayCarry73.mjs --read`)

| row | forecast | result |
|---|---|---|
| K1: the key path flickers by frame 10, for both | 30% | **Yes, for both.** PASS 1 has N_act57 > 0 on flight frames 5 to 10; PASS 9 on frames 3 to 9 |
| K2: PASS 1 alone on the card spikes | 40% | **Yes**, 5 spikes, first at frame 5 |
| K3: RECEDE 10 then PASS 1 reproduces stage 1 | 75% | **Yes**, 5 spikes, first at frame 5 |
| K4: PASS 8 then PASS 9 reproduces stage 1 | 75% | **Yes**, 5 spikes, first at frame 3 |
| K5: PASS 9 alone on the card spikes | 40% | **Yes**, 5 spikes, first at frame 3 |

**Reading (registered):** a start-of-flight effect on the card, which the key path's model shares (K1). **Not a carry-over.** My 7.2 candidate is ruled out.

**What else this shows:**
- Stage 1's two PASS flickers reproduce exactly on the card: same frames, same spike counts, whether a run comes first in a fresh page or follows another run. The card is deterministic here.
- On the key path the same flights are active for 6 or 7 frames, against one frame on the card. That is a card-to-key difference near the units' threshold. Read as the cone gather's small errors (section 47's C4) moving a unit across its threshold, that is an inference, NOT CHECKED.

**Where the three rounds leave the threat act:**
1. The chain's Giant Fiber is a **one-unit detector** (8.2, H1). Every takeoff so far, in all 30 LOOM runs, came on the first frame any of the 57 units was active.
2. A 30-degree ball that **starts to move abruptly** near the low end of the azimuth band (about 51 to 55 degrees) makes one unit flicker 3 to 5 frames after the start, in the model itself (8.2, 7.4), and so fires the Giant Fiber. The dense readout sees the same onsets.
3. **Either 0.5 s lead-in removes it on the card**: 1b, both arms 30/30, with PASS 1 and 9 silent. The run-up, a predator already moving, is the one a demo should use.
4. Still owed: **D3 on the rig**, for stage 1 and both 1b arms.

### 7.5 What the rig is asked for

One peer job naming `tools/ship/flyDayRun-selfcheck.mjs` makes, on a hardware adapter, all four registered sets:
- stage 1, on the `DAY_JSON` line, read with `tools/flyDayStage1Agg.mjs`;
- stage 1b arm S, on the `DAY1B_SKY_JSON` line, read with `tools/flyDayStage1bAgg.mjs`;
- stage 1b arm R, on the `DAY1B_RUNUP_JSON` line, read with `tools/flyDayStage1bAgg.mjs`;
- stage 2's card, on the `DAY2_JSON` line (added with stage 2's build, a6c0faeab), read with `tools/flyDayStage2Agg.mjs` beside the key-path file: T, and a hardware C1 beside SwiftShader's.

Each line is committed unread, then read once. The rows not read here (D3, D3b) are read from those lines. D1, D2, D4 and E on the rig are a second, hardware reading of the same registered rows, and are reported beside the SwiftShader ones.

Section 3 of that gate was extended to the 1b arms after 7.4's read. Only what the gate runs changed; no row or bound did. The page gate still passes 12/12 here, where section 3 is skipped (software).

## 9. STAGE 2 REGISTRATION: orient and return in the engine scene (2026-12-22, written before any stage-2 code exists; Keith chose "Register stage 2")

**The question (section 5's stage 2).**
- The compass round's flies learn, in each life, a map from what their 282 ring neurons see to their heading (FLY_COMPASS_LEARNS_WIP section 11).
- The homing round showed that the compass they learn carries them back toward their door better than path integration alone (FLY_FINDS_HOME_WIP section 11).
- In both rounds the ring neurons' activity came from a formula: each landmark was an azimuth and a strength, and each ring neuron had a drawn tuning (brain/rl/compassEnv.mjs).
- Stage 2 moves the same flies, unchanged and untrained, into the engine's own scene. The two landmarks become bodies in the field, the fly walks on the ground, and its ring neurons' activity is read from the rendered scene.
- It asks:
  - does the compass still lock to the scene (O)?
  - does the home vector still bring the fly back, within a stated error (R, R3)?
  - does the card see what the answer key sees (C1)?
- A second arm, with the landmarks near (NEAR), asks what parallax does.

### 9.1 What was computed before this registration (said first)
Everything below is the abstract life only, on the homing round's own audit lives, which were already run and read. Nothing of the stage-2 world exists. The scratch scripts are not committed.
- **How far the fly walks**, in ticks' walks: PLASTIC draw 1 on the 200 lives 50000001 + 7919 k.
  - The farthest it gets in a life: median 212, p90 372, max 603.
  - At tick 1000: median 160, p90 320.
- **On the first 100 of those lives:**
  - The orient score (defined in 9.3): PLASTIC draw 1 0.718 (per-life sd 0.229), vision off 0.671, the hand rule 0.736. PLASTIC draw 1 is above vision off in 64 of 100 lives.
  - Home: PLASTIC draw 1 0.522, vision off 0.436, the hand rule 0.528. PLASTIC draw 1 is above vision off in 60 of 100 lives.
  - PLASTIC draw 1's home-score quartiles: 0.03, 0.23, 0.59, 0.80, 0.91.
  - PLASTIC draws 1 and 2 differ per life by sd 0.012 (orient) and 0.022 (home).
- **Cost:** the answer key's ray cast costs about 0.2 to 0.35 µs a ray in node.

**What these fixed:**
- the scale (9.2);
- the number of lives and of draws;
- the rows' design. Against vision off, 100 lives give only a weak per-life test (64 and 60 of 100). So the rows compare each world life with the abstract life on the same seed, where two draws differ by only 0.01 to 0.02 a life.

### 9.2 Fixed choices

**The life.**
- The life is the homing round's (brain/rl/homeEnv.mjs, unchanged): 1,500 ticks, a new goal every 50, gusts from tick 500, home from tick 1,000.
- Its draws (the landmarks' azimuths and strengths, the goals, the gusts) come from the life's seed exactly as homeEnv draws them. So a world life and its abstract life share every draw, and differ only in what the ring neurons see.
- One tick is one world step of 10 ms, the demo's one clock. A life is 15 s of world time.

**The world.**
- The fly walks **0.02 cm a tick** (2 cm/s) along its true heading, its eye 2 cm up (FIELD.eye's height), from its door at FIELD.eye. With 9.1's walks, its farthest point is 4.2 cm in a median life and 12.1 cm at most.
- Frames: homeEnv's heading θ (counterclockwise from above) gives forward (cos θ, 0, −sin θ) in the engine's world, with up +y. The life's position (x, y) puts the eye at the door + 0.02 (x, 0, −y).
- **The landmarks:**
  - They are the life's two, drawn as white markers (emissive).
  - A landmark at compass azimuth az has its centre at the door + D (cos e cos az, sin e, −cos e sin az).
  - e is 10° for the first and 25° for the second, so the two never touch as seen from the door.
  - Strength s sets the angular radius α at the door, by cos α = 1 − s (1 − cos 5°). Its solid angle there is then s times that of a disk of 5° radius.
- **FAR:** D 300 cm, inside the card's far plane of 400. **NEAR:** D 20 cm, about 1.7 times the farthest any life of 9.1 got.
- No other body. The ground is drawn on the card for the 3D view, but the ring view never reaches it: its band starts above the horizon.

**The ring view.** It is the same on the key path and on the card.
- **The band:** elevation 1° to 89°, all 360° of azimuth, 1° pixels, 4 × 4 samples a pixel.
- **Each sample:**
  - its luminance L (the key path: flyEngineView.lumaAlong; the card: its captured cube through cubeSampler);
  - its contrast, max(0, L − L_sky), with L_sky 0.68448, the clear colour's;
  - times its solid angle, added into its column's sum.
- **Ring neuron j's activity:** the sum over columns of (the column's sum) × exp(3 (cos(ego − PREF_j) − 1)), divided by (1 − L_sky) Ω_ref.
  - Ω_ref is the solid angle of a 5°-radius disk.
  - ego is the column centre's azimuth counterclockwise, which is minus the fly frame's azimuth.
  - PREF and the tuning of 3 are compassEnv's.
  - So a small marker of strength s, seen from the door, gives s exp(3 (cos(az − θ − PREF_j) − 1)): the formula.
- **Skipping:** samples that can only be sky (outside a conservative box around each landmark's disk) are skipped. The gate checks the skipping version against the whole band.
- **The observation:** the 282 activities, then the goal, then the clock (homeEnv's layout).

**The flies.** All are as committed; nothing is trained.
- PLASTIC draws 1 to 4 (brain/flyCompassRound.jsonl, its sha256 checked as tools/ship/flyHome.mjs checks it), each in brain/rl/homingFly.mjs's wrapper.
- Why 4 draws, not 12: in 9.1 two draws differ by only 0.012 and 0.022 a life. The lives, not the draws, carry the spread.
- The hand rule: a 0.01, b 0, c 1e-5, on the real wiring.
- Vision off: c 0. It never reads its ring neurons.
- Told: the vision-off fly given its true heading before each tick, so it never reads its ring neurons either. **This differs from flyHome.mjs's told floor**, which was the start fly with vision on.

**The lives.**
- 100 fresh lives, seeds 520000001 + 7919 k for k from 0 to 99.
- No committed file holds any of these numbers (checked by an exact search).
- The same 100 lives are used for FAR, NEAR and the abstract life.

**The card.**
- The field and the two markers are built once a life.
- Each tick, a cube at 256 is captured through the engine's own capture (render/liveCubeCapture.mjs), and the band is read from it.

### 9.3 Rows

**Scores.**
- The **orient score** of a life: the mean of cos(true heading − goal) over ticks 500 to 999, the windy half before the fly turns for home. It is 2 × homeEnv's return at tick 1,000.
- The **home score**: homeEnv's score(), which is 1 less the closest the fly comes to its door after tick 1,000, over how far it was at tick 1,000.

| row | what | rule |
|---|---|---|
| **S1** (integrity) | Fed the formula's ring activities, the world's life code gives every fly's orient and home scores bit-equal to homeEnv's on all 100 lives. Vision off and told are also bit-equal across the abstract life, FAR and NEAR | Must hold, or nothing is weighed |
| S2 (reported) | The ring view at the door (each life's first tick, FAR) against the formula | Max abs difference ≤ 0.03 on every life |
| **O** | FAR: the world's orient score, as the mean over PLASTIC 1 to 4 and the 100 lives, against the abstract life's on the same lives | HOLDS if world ≥ abstract − 0.02 |
| **R** | FAR: the same comparison for the home score | HOLDS if world ≥ abstract − 0.02 |
| **R3** (the stated error) | FAR: the median home score over PLASTIC 1 to 4 × 100 lives | HOLDS if ≥ 0.5: in at least half its lives the fly gets within half its distance out. The abstract life's median is printed beside it, so a miss can be put on the move or on the model |
| **C1** | The card (SwiftShader allowed): PLASTIC draw 1, FAR, lives k 0 and 1, each life run on the card's ring view. Every tick, the key path's ring view is computed at the card's own pose | HOLDS if the median over ticks of the per-tick max abs difference is ≤ 0.05, and on every 100th tick the whole band equals the skipping band within 1e-9 |
| T (rig only) | C1's per-tick time on a hardware adapter: the capture, the read, the band, the ring and the fly's step (not the key path) | Median ≤ 10 ms and p95 ≤ 20 ms, so the act runs at the 10 ms clock in real time. NOT READ on a software adapter |
| O_N, R_N, R3_N | The same rows with D 20 cm | The same rules, reported against the forecasts. No demo verdict rests on them |
| L (reported) | The heading error, phi − θ, over ticks 500 to 999: each life's circular mean (offset) and circular spread (wobble), world against abstract, FAR and NEAR | - |
| G (reported) | The world's PLASTIC against vision off (orient and home), the hand rule's world against its abstract, and the closest approach in cm | - |

**The verdict for FAR (the demo's world):**
- **SUPPORTED:** S1, O, R, R3 and C1 hold, and T holds on the rig.
- **OPEN:** all of those hold here, and T waits for the rig.
- **NOT SUPPORTED:** S1 holds, and any of O, R, R3 or C1 misses.

**NEAR's registered prediction:** near landmarks cost more than 0.02, so O_N or R_N misses.

### 9.4 Forecasts (written now, before any stage-2 code)

| row | forecast |
|---|---|
| S1 | 95% |
| S2 | 85% |
| O | 90% |
| R | 90% |
| R3 | 85% (9.1's abstract median of 0.59 was seen) |
| C1 | 70% |
| T | 50% |
| FAR OPEN or better here | 50% |
| O_N holds | 50% |
| R_N holds | 45% |
| R3_N holds | 65% |
| NEAR's prediction (O_N or R_N misses) | 60% |
| L: FAR's wobble within 2° of the abstract's | 85% |
| G: FAR's world PLASTIC above vision off, on both the orient and home means | 90% |

**Why these numbers (inferences).**
- FAR's world differs from the abstract life by:
  - parallax of at most 2.3°;
  - a change in landmark size of at most 9% (Ω goes as 1/d², and d stays within 300 ± 12.1 cm; corrected from "8%" in the same hour, before any stage-2 code);
  - the band's sampling, about 1 to 2% of a landmark's area.
- Each of these should cost well under 0.02.
- NEAR's parallax is 6 to 11° in a typical windy half, and up to about 30° at the farthest. A near landmark also grows as the fly walks toward it, and then dominates the drive.
- A constant heading error would cancel on the way home, but these depend on where the fly is, so they need not cancel.

### 9.5 The build (after this commit), the runs, the cost

**Files to build:**
- `brain/flyDayCompass.mjs` (pure): the landmarks, the ring view from either source, the world life (an advance and observe loop on homeEnv's draws), and the scores.
- `tools/flyDayOrientRun.mjs`: the key-path run in node, on four workers. It writes raw JSON and prints no row.
- `tools/flyDayStage2Agg.mjs`: the one reader.
- The card: an orient-and-return act in fly-day.html. `tools/ship/flyDay.mjs --stage 2` runs C1, and the page gate's hardware section adds T.
- A pure gate and its mutation sweep, and the page gate extended.

**Cost:**
- 1,000 rendered lives (5 flies × 100 lives × 2 arms) at about 1 to 4 ms a tick: about 7 to 25 minutes on four workers.
- The card's two lives: about 5 to 8 minutes on SwiftShader.

Each run is committed unread, then read once with the reader committed before it.

### 9.6 NOT CHECKED (planned)
- **The fly's own field of view.** The ring view sees the whole sky above the horizon, while the generic eye pair covers about ±138° of azimuth.
- **What ring neurons respond to.** Here they respond to brightness above the sky's, anywhere above the horizon. Real ring neurons have small excitatory-inhibitory fields, and some see the sky's polarisation.
- **Richer scenes:** more than two bright spheres, a sky gradient, a sun, clouds, the ground's texture.
- **The compass neurons' ring attractor.** The bump is an angle, as in the compass round.
- **Other walking speeds and distances**, and flies trained in the world.
- **The home vector** is kept by a sum, not by the fan-shaped body (FLY_FINDS_HOME_WIP section 8).
- **The card on hardware**, except T.

### 9.7 Stage 2 built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**Code.**
- `brain/flyDayCompass.mjs` (pure) has the landmarks, the pose, the ring view from either source, the life, the flies and the scores, as 9.2 fixes them.
  - The ring view: `keyView` (the answer key) and `cardRing` (a captured cube) share one band and one ring code.
  - The skipping box has a margin of 0.5°. That is a code choice; 9.2 says only "conservative".
  - The life: `OrientLife` is homeEnv with its observation taken after the move. `runLife` is node's loop and `runLifeAsync` is the page's, the same loop with an async view. `abstractLife` is homeEnv's own loop, the reference.
  - The told fly is told as `flyHome.homeScore` tells it: `phi` is set to the true heading before each tick.
- `tools/flyDayOrientRun.mjs` is the key-path runner: four workers, raw JSON, no row printed. It checks the committed weights' sha256 and decodes them twice.
  - **It renders 7 flies, not the 5 that 9.5's cost assumed.** OFF and TOLD are run on the FAR and NEAR views too, so S1's second half is checked on the views themselves. That makes 1,400 rendered lives, not 1,000. This changes the cost, not a row.
- `tools/flyDayStage2Agg.mjs` is the one reader. It fixes these choices, which 9.3 leaves open:
  - If the key file fails a check (try-out, lives, flies, compass sha256, weights, job order, whole lives, S2), nothing is weighed.
  - If the card file fails a check, C1 and T are not read, and the verdict is INCOMPLETE. With no card file the verdict is also INCOMPLETE.
  - S1 rules on the orient and home scores, as registered. The other four fields (out, closest, offset, wobble) are compared and reported, not ruled.
  - T is NOT READ on a software adapter. If T misses on the rig while everything else holds, the reader says "NOT NAMED BY 9.3" rather than invent a verdict.
  - L reports, over the 400 PLASTIC lives:
    - the mean signed offset;
    - the median size of the offset;
    - the mean wobble. The forecast's test is FAR's mean wobble within 2° of the abstract's.
  - G gives means over the PLASTIC lives, and closest approach and distance out in cm (0.02 cm a tick's walk).
- The card:
  - `brain/flyDayOrientPage.orientActOnCard` builds the field once a life and captures a cube at 256 every tick through `render/liveCubeCapture.mjs`.
  - The life runs on the card's ring view. The key path's view is computed outside the clock at the same pose, and the whole band every 100th tick.
  - The clock covers the capture, the read, the band, the ring and the fly's step. It excludes the key path and the drawing.
  - `brain/flyDayOrientShow.mjs` draws three pictures:
    - the field from above, with the trail, the true and believed headings, where the fly thinks its door is, and the landmarks' directions;
    - the compass rose with the ring neurons;
    - the heading error and the distance from the door.
  - fly-day.html gains an act switch with an orient act:
    - fly PLASTIC 1 to 4, HAND or OFF (not TOLD);
    - landmarks far or near;
    - life 0 to 99 (a registered life by its number);
    - Play, Stop, and "Measure the 2 card lives".
  - `tools/ship/flyDay.mjs --stage 2` runs the two registered card lives and writes raw JSON. With `--tryout` it runs one unregistered life, cut to 30 ticks.

**Gates.**
- Pure gate `tools/ship/flyDayCompass-selfcheck.mjs`: **89/89**, about 27 s. It checks:
  - the constants against 9.2 and 9.3;
  - the landmark geometry (120 lives' worth, worst error 2e-14);
  - the pose and frame conventions;
  - the tuning table;
  - the ring view against the formula at the door, and the skipping against the whole band on 8 poses (random, the seam behind the fly, near the zenith, the band's foot, near landmarks);
  - the skipping box's margin directly: directions 0.45° outside each landmark's disk fall in kept pixels (0 of 1,440 outside);
  - the card's sampler against `flyEngineView.cubeSampler` bit for bit, and its sky;
  - homeEnv bit for bit, all 7 flies;
  - the orient score, offset and wobble recomputed on homeEnv itself, and the home score against `flyHome.homeScore`;
  - the weights through node's and the page's decoders;
  - that OFF and TOLD never read the view, and PLASTIC and HAND do;
  - the page's loop on stand-ins for the device: a lazily cast answer-key cube at 256, and a fake clock that shows the key path is outside T's span;
  - the runner, including its own try-out;
  - the reader on scripted files;
  - the command's stage-2 options on a scripted page;
  - fly-day.html's text.
  Every life it runs is unregistered (610000001 + 7919 k).
- Sweep `tools/flyDayCompassSweep.mjs`: **68/68 red**, with one fix on the way.
  - **M17 (the box's margin set to 0) was green on the first pass.** On the key path the box is the disk's exact bounding box, rounded out to whole pixels, so the skipping stays exact without the margin. Only the card's nearest texel needs it, and no check tested that.
  - The direct check of the margin above was added while the sweep ran, and M17 was re-run red (`--only 17`).
  - M18 to M68 ran with that check in the gate, M1 to M16 without it. Adding a check can only turn a mutant red.
- The stage-1 pure gate used `--stage 2` as its example of a refused stage. Stage 2 now exists, so it uses `--stage 3`.
  - After all the edits: stage-1 pure gate **79/79**, its sweep **66/66 red**, the scale gate **27/27**.
- Page gate `tools/ship/flyDayRun-selfcheck.mjs`: **19/19**, with three new sections:
  - **1c**, the stage-2 try-out's file;
  - **2b**, the page's orient act, Play then Stop;
  - **3**, a DAY2_JSON line for T on a hardware adapter. Its stage-2 line has never run, since no hardware adapter is here.

**What I saw before the runs.** Every life named here is unregistered unless said.
- **The runner's try-out printed scores while I checked the command.** Lives 610000001 and 610007920, PLASTIC-1 and OFF, orient / home:

  | | 610000001 | 610007920 |
  |---|---|---|
  | abstract = formula | 0.778 / 0.900 | 0.772 / 0.409 |
  | FAR | 0.779 / 0.883 | 0.778 / 0.431 |
  | NEAR | 0.799 / 0.688 | 0.844 / 0.990 |

  OFF was equal in all four on both lives. S2 at the doors was 0.0087 and 0.0046.
  - Two lives say little about a mean over 400, and 9.4's forecasts were written before this.
  - But it was seen. *Inference:* it leans toward O and R holding, and toward NEAR moving the home score a long way in both directions.
- **The card's try-out** (610000001, 30 ticks, SwiftShader, cube 256):
  - per-tick max difference from the key path: median 0.0057, max 0.0273;
  - the whole band equal to the skipping band at tick 0;
  - the tick's clock: median 40.2 ms (software). *Inference:* C1's 0.05 looks within reach. T can only be read on the rig.
- **The gate's stand-in cube.** On a cube made from the answer key, the skipping band is exact only when a texel is small next to the box's margin.
  - At 32 texels a face (610000001, 120 ticks): whole band against skipping 0.0038; per-tick difference from the key median 0.086, max 0.264.
  - At 64: 0, and median 0.020, max 0.065.
  - At the registered 256, a texel's half-diagonal is about 0.32°, inside the 0.5° margin, and the gate's checks there are exact.
  - So C1's second clause (the whole band within 1e-9 of the skipping band) depends on the cube being 256. It also assumes the card's markers are drawn no larger than the true disks plus that margin. *Inference:* a sphere mesh drawn inside its true sphere is.
- **Other try-outs on the key path:**
  - lives 11 to 15 and two of the 610000001 lives: the ring view at the door against the formula, 0.0012 to 0.0127; the skipping band equal to the whole band, exactly;
  - one rendered life of 610015839: 3.5 s FAR, 3.6 s NEAR, about 2.3 ms a tick.
- **The page gate's 2b plays registered life 0** (520000001, PLASTIC-1, FAR) on the page for a few ticks and stops it.
  - No score is made, and its text is checked for shape only.
  - The gate prints only counts of light pixels in the three pictures.
  - I did not look at the pictures.
- **No registered life has been run to its end.** No registered score, S2 or card difference has been computed.

**The registered runs, in order, each committed unread:**
- `node tools/flyDayOrientRun.mjs --out brain/flyDay-stage2.key.json --workers 4`
- `node tools/ship/flyDay.mjs --stage 2 --out brain/flyDay-stage2-card.swiftshader.json`

Then both are read once with `node tools/flyDayStage2Agg.mjs brain/flyDay-stage2.key.json brain/flyDay-stage2-card.swiftshader.json`.

### 9.8 The registered read (2026-12-22; the key-path run committed unread at 6ef033870 and the card run at f9764dce5, read once with tools/flyDayStage2Agg.mjs from a6c0faeab)

**The checks held.** Both files are the registered ones:
- the key file: 700 whole jobs on the 100 registered lives, with the committed compass file and weights;
- the card file: the two registered lives, whole, 1,500 ticks each.

An earlier start of the key run was killed by a container restart before it wrote anything. It printed nothing, and nothing of it was seen.

| row | forecast | result |
|---|---|---|
| S1 | 95% | **HELD.** Fed the formula, every fly's orient and home scores are homeEnv's bit for bit on all 700 lives, and OFF and TOLD are bit-equal across the abstract life, FAR and NEAR. All six fields are equal, not only the two scores |
| S2 (reported) | 85% | **HELD.** At the door the max abs difference is 0.0141 (life 520197976, peak 1.41), against a bound of 0.03 |
| O | 90% | **HOLDS.** FAR 0.7228 against the abstract 0.7236: −0.0008, against a bound of −0.02 |
| R | 90% | **HOLDS.** FAR 0.5858 against 0.5875: −0.0017 |
| R3 | 85% | **HOLDS.** FAR's median home score is 0.6522 (bound 0.5); the abstract's is 0.6594 |
| C1 | 70% | **HOLDS.** The per-tick max difference from the key path has a median of 0.0066 over 3,000 ticks (bound 0.05), p95 0.0149, max 0.0250. The whole band equals the skipping band on all 30 checked ticks (max 0) |
| T (rig only) | 50% | **NOT READ.** On SwiftShader, for information only: median 30.1 ms, p95 39.0 ms a tick |
| FAR OPEN or better here | 50% | **Came: OPEN** |
| O_N holds | 50% | **Came.** NEAR 0.7135 against 0.7236: −0.0101 |
| R_N holds | 45% | **Did not come: R_N MISSES.** NEAR 0.5585 against 0.5875: −0.0290 |
| R3_N holds | 65% | **Came.** NEAR's median home score is 0.6218 |
| NEAR's prediction (O_N or R_N misses) | 60% | **Came** (through R_N) |
| L: FAR's wobble within 2° of the abstract's | 85% | **Came.** Abstract / FAR / NEAR: mean wobble 20.1° / 20.1° / 20.4°; mean offset −9.0° / −9.1° / −9.5°; median size of the offset 21.5° / 21.5° / 21.1° |
| G: FAR's PLASTIC above vision off on both means | 90% | **Came.** +0.0333 on orient, +0.1543 on home |

Over the 13 rows read (T aside), 12 came, and the Brier score is 0.090.

**VERDICT for FAR, the demo's world: OPEN.** S1, O, R, R3 and C1 hold here; T waits for the rig.

**The rest of the read:**
- **The card's two lives** (key path's same life in brackets):

  | life | orient | home |
  |---|---|---|
  | 520000001 | 0.8360 (0.8360) | 0.6947 (0.6944) |
  | 520007920 | 0.8071 (0.8071) | 0.7118 (0.7130) |

- **The hand rule, abstract / FAR / NEAR:** orient 0.7599 / 0.7595 / 0.7548; home 0.5668 / 0.5674 / 0.5531.
- **The told fly's home score:** 0.9969.
- **Distances, abstract / FAR / NEAR:**
  - the closest approach after tick 1,000, median (p90): 0.94 cm (2.83) / 0.96 (2.81) / 0.99 (3.12);
  - the distance out at tick 1,000, median: 3.06 / 3.06 / 3.08 cm.

**What it says (inferences, after the read):**
- **At FAR's scale, the compass and the home vector survive the move into the engine's scene.**
  - On the same 400 lives, the world's means are within 0.002 of the abstract life's on both scores, ten times inside the bound.
  - The heading error's spread and offset do not change: about 20° and −9° in both.
  - The card's ring view agrees with the answer key's to a median of 0.0066. The card's own lives score as the key path's do, differing by 0.0003 and 0.0012 on home.
  - The fly's homing is imperfect because of its compass (a wobble of about 20°), not because of the world. Told its true heading, the same home vector scores 0.9969.
- **NEAR costs the home vector more than the heading.** The orient score lost 0.010 (inside the bound), the home score 0.029 (outside it), and the wobble rose only 0.3°.
  - *Inference:* parallax makes the heading error depend on where the fly is, so the error does not cancel on the way home. This is 9.4's reasoning, and NOT CHECKED here.
- **For the demo:**
  - The orient act runs in the engine scene with landmarks at 300 cm, unchanged.
  - Near landmarks can be shown as the parallax case, labelled.
  - Real time needs T on the rig: on SwiftShader a tick takes 30 ms, three times the 10 ms clock.

**Changed after the read (pictures only).** No row, life or clock reads the pictures; the pure gate still passes 89/89.
- The top view now follows the walk: whole centimetres, at least 3, on a 1 cm grid. At a fixed 15 cm, the walk (about 3 cm out) was a scribble.
- The legends were shortened to fit.

**Seen on the page after the read:** registered life 0 played to its end gives the card run's scores (orient 0.836, home 0.695), with no page error.

**NOT CHECKED:**
- T, and the card, on hardware (the rig, 7.5).
- The fly's own field of view: the ring view sees the whole sky above the horizon.
- What ring neurons respond to: here, brightness above the sky's anywhere above the horizon.
- Richer scenes: more landmarks, a sky gradient, a sun, the ground's texture.
- The compass neurons' ring attractor: the bump is an angle.
- Other walking speeds and distances, and flies trained in the world.
- The home vector kept by the fan-shaped body: here it is a sum.
- Why NEAR's cost falls on the home score (the inference above).

## 10. STAGE 3 REGISTRATION: forage (2026-12-22, written before any stage-3 code exists; Keith: "We can also do stage 3 and 4 after stage 2 is completed")

**The question (section 5's stage 3): does the fly learn and relearn the bad odour within the day's visits?**
- In the mushroom round, flies on the real wiring learned within each 30-trial life which of two odours is bad (FLY_MUSHROOM_BODY_WIP section 11). When the meanings swapped halfway (the task REV), they did much worse: PLASTIC scored 0.7757 on ONE and 0.2524 on REV.
- The recovery round gave the fly one more weight: a rate at which its taught connections drift back to their synapse counts (FLY_MUSHROOM_RECOVER_WIP section 10).
  - On REV it scored 0.3785, above the mushroom round's fly (p 0.00086).
  - Two of its twelve REV flies trained the rate to 0.
- In both rounds a trial was abstract: an odour drawn at random, presented, then approached or not.
- Stage 3 puts the flies, unchanged and untrained, into the demo's world:
  - two flowers stand on the ground, each with one of the life's two odours;
  - the fly walks between them, and at each flower its mushroom body decides whether to land or turn away;
  - halfway through the day the pairing swaps.
- It asks:
  - does the recovery round's fly learn the bad flower before the swap (LEARN), and relearn it after (RELEARN)?
  - does the page replay the key path exactly (C1)?
- It also reports, against registered predictions:
  - whether the relearning comes from the recovery (UNDO);
  - whether the mushroom round's fly learns but does not relearn (P0);
  - what the walk's order of visits does (W);
  - the controls.

### 10.1 What was computed before this registration (said first)
- **Where:** all of it ran on the mushroom round's audit lives (9000001 + 7919 k, k 0..199), which both rounds already ran and read, in odorEnv's own order (a coin each trial).
- Nothing of the stage-3 world exists. The scratch script is not committed.
- **D** in a window of trials is the approach rate on good trials minus the approach rate on bad trials. Each rate is pooled over the 200 lives; an arm's D is the mean over its draws.

| fly (REV weights) | trials 1–5 | 6–15 | 16–20 | 21–30 | mean return |
|---|---|---|---|---|---|
| RECOV (12 draws) | 0.385 | 0.699 | −0.233 | 0.357 | 0.379 |
| RECOV with b set to 0 | 0.391 | 0.784 | −0.454 | −0.068 | 0.228 |
| PLASTIC (12) | 0.392 | 0.770 | −0.370 | −0.023 | 0.252 |
| FROZEN (12) | −0.017 | −0.015 | 0.017 | 0.012 | 0.003 |
| the hand rule | 0.520 | 0.970 | −0.739 | −0.200 | 0.222 |
| the hand rule with a recovery of 0.1 | 0.520 | 0.840 | −0.256 | 0.521 | 0.500 |

- **Approach rates, good / bad:**
  - RECOV: 0.822 / 0.124 in trials 6–15; 0.509 / 0.152 in trials 21–30.
  - PLASTIC in trials 21–30: 0.017 / 0.040. After the swap it approaches neither odour.
- **The least D of any single draw:**
  - RECOV: 0.648 in trials 6–15, −0.019 in trials 21–30.
  - PLASTIC: 0.617 and −0.047.
- **The returns match the rounds' committed scores:** 0.3785, 0.2282 and 0.2524; the hand rules 0.2220 and 0.5000.
- **Read from the committed recovery file:**
  - REV draws 1 and 6 have b 0; the other ten have b from 0.062 to 0.108.
  - Draw 1's REV score is the lowest of the twelve (0.2053).
- **Seeds:** an exact search finds no committed file holding 530000001 + 7919 k for k 0..199, nor 630000001 + 7919 k for k 0..19.

**What these fixed:**
- **The lead fly:** RECOV, the only trained fly that relearns at all.
- **The windows.**
- **The bounds:** set well inside what was seen, since the world changes only the order of visits.
- **The card's draw:** not draw 1, which cannot relearn.

### 10.2 Fixed choices

**The world.** Lengths are in cm, in the life's frame (x, y). The door is at (0, 0), as in stage 2 (9.2): FIELD.eye's ground point, with θ counterclockwise from above.
- **The flowers:**
  - Flower 0 is at (−2.5, 2) and flower 1 at (2.5, 2). Each has an odour radius of 0.75.
  - Flower i carries the life's odour i (one of odorEnv's two Kenyon-cell sets). odorEnv's draw says which flower is bad.
- **The walk:**
  - The fly walks 0.02 cm a tick (stage 2's speed; one tick is 10 ms), straight at its target. It turns at once.
  - It starts at the door and walks to its first flower.
  - The walk uses only adds, multiplies and square roots, so node and the browser make the same ticks.
- **The decision:**
  - On the first tick the fly is within the odour radius of the flower it is walking to, it smells. The Kenyon cells fire as odorEnv draws a presentation: each of the flower's cells with P_ON 0.8, every other cell with P_BG 0.01.
  - Its mushroom body decides on that one draw. That is one decision a visit, as odorEnv has one a trial.
- **What follows:**
  - **Approach** (the drive above 0): the fly walks to the flower's centre and lands. On a good flower it is fed and stays 50 ticks. On a bad one it is punished and leaves at once. Either way it then walks to the other flower.
  - **Away** (the drive 0 or below): it turns at once and walks to the other flower.
- **The order of visits:**
  - The first flower is the one odorEnv presents first (the life's first coin).
  - After that the fly always goes to the other flower. So it alternates, and each flower gets 15 of the day's 30 visits.
- **The swap:** from the 16th visit on (t ≥ 15), the meanings swap, as in odorEnv's REV. The fly is told nothing.
- **The end:** the forage ends after the 30th visit's outcome or turn.
- **What the fly sees and gets:** odorEnv's observation, {t (the visit, from 0), x (the firing cells), us (the last visit's outcome)}, and odorEnv's reward of ±1/15 on an approach.
- **The draws:**
  - They are the life's seed's own stream, used exactly as odorEnv uses it: the two odours, the bad one, then for each visit a coin and the nk firing draws. After the first visit the coin is drawn but not used.
  - So a world life and odorEnv's life on the same seed share the odours, the bad flower, the first flower and every firing draw. They differ only in which flower each later visit is at.
  - **That order is the only way the world enters what the fly does. The geometry sets only the time.**
- **The arbiter** (where to walk, how long to stay) is plain rules, labelled as a stand-in, not a fly circuit (section 4).

**The coin order** is the same world code with each visit's flower set by that visit's coin, as odorEnv presents it. It is the abstract life, and its decisions must equal odorEnv's bit for bit.

**The flies.** All are as committed; nothing is trained.
- **RECOV:** the recovery round's REV draws 1–12 (brain/flyMushroomRecoverRound.jsonl, sha256 f49dca61697f1407…), each in brain/rl/mushroomRecoverFly.mjs on the real teachers.
- **RECOV with b off:** the same weights with p_b 0 (flyMushroomRecover.mjs's recoveryOff).
- **PLASTIC and FROZEN:** the mushroom round's REV draws 1–12 (brain/flyMushroomRound.jsonl, sha256 b4d8db8d81395987…), in brain/rl/mushroomFly.mjs.
- **The hand rules:** the mushroom round's (HAND), and the recovery round's with a recovery of 0.1 (HAND_B).
- **The circuit:** vendor/male-cns/mushroom-body-circuit.json (sha256 24b7da49e9c74e9f…).
  - A new pure function reads it, so the page can too.
  - The gate checks it against flyMushroom.mjs's CIRCUIT, teachers and hand rules.
  - No circuit module is edited.

**The lives.**
- 200 fresh lives, seeds 530000001 + 7919 k for k 0..199. They are the same for every fly and both orders.
- Try-outs use 630000001 + 7919 k for k 0..19, never the registered lives.

**The card.**
- The page's forage act runs lives k 0 and 1 with RECOV **draw 9**.
  - Draw 9 has the lower of the two middle committed REV scores (0.3880; b 0.079).
  - The rule was chosen because draw 1 has b 0.
- **Nothing is rendered.** The act draws three things on 2D canvases:
  - a top view;
  - the mushroom body: the output neurons' responses and their teachers;
  - the visit trace.
- The forage's 3D view in the engine scene belongs to stage 4 (the full day).

### 10.3 Rows

**The score.**
- For a fly and a window of visits, D is the approach rate on good visits minus the approach rate on bad visits. Each rate is pooled over the 200 lives; an arm's D is the mean over its draws.
- The windows are visits 1–5, **6–15 (PRE)**, 16–20 and **21–30 (POST)**.
- In the alternating order, every window of 10 holds 5 visits to each flower in every life.

| row | what | rule |
|---|---|---|
| **S1** (integrity) | The coin order against odorEnv: every fly's drives, decisions, outcomes and return, on all 200 lives | Bit-equal, or nothing is weighed |
| **LEARN** | RECOV's D in PRE, in the world | HOLDS if ≥ 0.5 |
| **RELEARN** | RECOV's D in POST, in the world | HOLDS if ≥ 0.25 |
| **C1** | The page, on any adapter, on the card's two lives | HOLDS if every visit's decision tick, flower, drive, decision and outcome, and the return, equal the key path's bit for bit |
| UNDO | RECOV's D in POST less that of RECOV with b off | Predicted ≥ 0.2 |
| P0 | PLASTIC's D in PRE and in POST | Predicted PRE ≥ 0.5 and POST < 0.1 |
| W | RECOV's mean return, the world's order against the coin's, on the same lives | Predicted world ≥ coin − 0.02 |
| N | How many RECOV draws have D in POST ≥ 0.1 | Predicted 10: the ten with b above 0 |
| F0 | FROZEN's D in PRE and in POST | Predicted both within ±0.05 |
| H | The hand rules in the world | Predicted: HAND's PRE ≥ 0.5 and POST < 0.1; HAND_B's POST ≥ 0.25 |
| reported | Every arm's four windows in both orders; the returns; RECOV's D in POST for each draw, beside its b; the ticks a day; the card lives' visit traces | - |

**The verdict:**
- **SUPPORTED:** S1, LEARN, RELEARN and C1 hold.
- **NOT SUPPORTED:** S1 holds, and LEARN, RELEARN or C1 misses.
- There is no rig row: nothing in this act depends on the adapter.

### 10.4 Forecasts (written now, before any stage-3 code)

| row | forecast |
|---|---|
| S1 | 95% |
| LEARN | 95% |
| RELEARN | 85% |
| C1 | 90% |
| SUPPORTED | 70% |
| UNDO | 90% |
| P0 | 85% |
| W | 80% |
| N | 55% |
| F0 | 80% |
| H | 85% |

**Why these numbers (inferences).**
- The world changes only the order of visits.
- Alternating removes runs of one odour. With a recovery of about 0.08 a visit, a lesson fades by about 15% over a gap of two visits, so the order's effect should be a few hundredths at most.
- FROZEN's D swings with the 200 lives' bad flowers, and the twelve draws share those lives. So its spread does not shrink with the draws.
- N: a fly with b above 0 may still fall short of 0.1 in POST. The lowest committed REV score among the ten is 0.3610.

### 10.5 The build (after this commit), the runs, the cost

**Files to build:**
- `brain/flyDayForage.mjs` (pure): the world and the life in both orders, the circuit reader, the weight decoding, the scores.
- `tools/flyDayForageRun.mjs`: the key path in node. It writes raw JSON and prints no row.
- `tools/flyDayStage3Agg.mjs`: the one reader.
- The card: a forage act in fly-day.html. `tools/ship/flyDay.mjs --stage 3` runs C1.
- A pure gate and its mutation sweep, and the page gate extended.

**Cost:**
- About 50 flies × 200 lives × 2 orders, plus S1's odorEnv runs: a minute or two.
- The card's two lives: under a minute.

Each run is committed unread, then read once with the reader committed before it.

### 10.6 NOT CHECKED (planned)
- **Odour plumes.** There is no gradient, wind or mixing: inside a flower's radius the fly smells its whole odour, and outside it nothing.
- **The decision.** It is one draw at the odour's edge. Real flies sample as they walk, and their output neurons bias their steering.
- **The arbiter's rules:** alternation, straight walks, instant turns, 50 ticks of feeding, an immediate flight from punishment.
- **Other orders** (a fly that returns to a good flower, a random walk), other day lengths, and a swap set by the clock rather than by visits.
- **Flies trained in the world.**
- **How the animal undoes a lesson.** FLY_MUSHROOM_RECOVER_WIP section 10's caveat holds.
- **The dopamine neurons.** They are drawn from the teaching rule (which family taught, and when), not modelled.
- **The forage's 3D view in the engine scene** (stage 4).

### 10.7 Stage 3 built: what exists, and what I saw before the registered runs (said first)

**What exists** (committed with this section, before either registered run):
- `brain/flyDayForage.mjs` (pure):
  - the world, and the life in both orders (`ForageLife`);
  - the circuit read from the vendored file (`circuitOf`, `teachOf`, the hand rules);
  - the committed weights (`decodeWeights`, `weightsOf`, and `kitOf`, which refuses a file whose sha256 is not 10.2's);
  - the 50 flies (`flyOf`);
  - odorEnv's own life as the same data (`runOdorEnv`);
  - the scores (`countsOf`, `dOfCounts`).
- `brain/flyDayForagePage.mjs`:
  - `loadKit` fetches the three committed files from the engine's origin and checks their sha256s with crypto.subtle;
  - `forageActOnPage` plays a day one tick at a time with the same `ForageLife`.
- `brain/flyDayForageShow.mjs`: the three pictures, on 2D canvases. They are the ground from above, the 91 output neurons' responses grouped by teacher, and the visit trace.
- `fly-day.html`: a third act, "forage (stage 3)".
  - It has a fly menu (RECOV-9 first, then the other 49) and a day number from 0 to 199 (the registered lives).
  - Play and Stop play a day.
  - Measure plays the two card days and prints their returns. C1 itself is read by the reader, from the command's file.
- `tools/flyDayForageRun.mjs`: the key path (50 flies × 200 lives × three runs: the world, the coin order and odorEnv) and the card block. It prints no row.
- `tools/flyDayStage3Agg.mjs`: the one reader.
- `tools/ship/flyDay.mjs --stage 3`: the card's two days on the page.

**Where the code's words differ from 10.2's** (said before the runs):
- 10.2 says the walk uses only adds, multiplies and square roots. The code also divides: the heading is the step over its length.
  - Division is correctly rounded, as the others are, so node and the browser still make the same ticks.
  - C1 tests exactly that.
- "Within the odour radius" is taken as distance² ≤ radius², so the edge counts.
- When the fly is within one step of a flower's centre, its last step snaps to the centre. So a landing fly is exactly at the centre.
- Fed, the fly stays at the centre for the landing tick and the 50 ticks after it, and walks on the next tick. Punished or turned away, it walks on the next tick.
- In the coin order, two visits in a row can be at the same flower.
  - Then the fly is still inside the radius when it sets off, and it smells on the very next tick.
  - This only sets the time, and no row reads the coin order's time.
- RECOV with b off is set exactly as `flyMushroomRecover.recoveryOff` sets it. The gate checks this weight for weight.

**What I saw before the registered runs.** All of it was on try-out days (630000001 + 7919 k), never on a registered life.
- **The scratch check** (not committed), on 3 try-out lives × 50 flies:
  - the coin order equals odorEnv bit for bit (150 of 150);
  - the world's days took 5310 to 8137 ticks (median 6318).
- **The card's try-out** (day 630000001, RECOV-9): 30 visits in 6166 ticks. The page equals node on every field, the return and the ticks.
- **Two days of RECOV-9 in the world, seen in the pictures.** I played them to check the layout.
  - Day 630000001, stopped at tick 2600: the fly was at visit 15, and its last decision was to turn away (drive −5.932).
  - Day 630007920, whole: before the swap it landed on 0 of 8 good visits and 2 of 7 bad ones; after it, on 4 of 8 good and 1 of 7 bad.
  - So on that one day, RECOV-9 did not prefer the good flower before the swap. In the coin order on the audit lives (10.1), RECOV's pooled rates in trials 6–15 were 0.822 on good trials and 0.124 on bad ones.
  - It is one day of one draw, and it says little about a mean over 12 draws and 200 lives. It points against LEARN.
  - The forecasts in 10.4 stand as committed (5e63b42b2). I computed no D on try-out lives.
- **One sweep mutant ran registered days, unseen.**
  - In the first full sweep, mutant 6 set the try-out seeds to the registered lives. Under it, the gate ran its try-out days on registered lives 0–19, and the runner's try-out on lives 0 and 1.
  - They ran in memory and in a temporary file that the gate deleted. Nothing of them was printed or kept: the sweep prints only each mutant's first failing line, and for M6 that was the constants check.
  - M6 now shifts the try-out seeds along their own sequence, and was re-run alone (below).
- **What the gates print**, on try-out or scripted days: RECOV's b per draw (already in 10.1), the gaps between smells for a fly that never lands (176 to 185 ticks), and call and yield counts. None of these is a row.

**The gates** (all green before the runs):
- `tools/ship/flyDayForage-selfcheck.mjs`, the pure gate: 111 of 111. It checks:
  - the constants against the text of 10.2 and 10.3;
  - the circuit, teachers and hand rules against flyMushroom's and flyMushroomRecover's;
  - the weights, decoded both ways;
  - the flies: their classes, weights, `recoveryOff` and b;
  - the coin order against odorEnv: 50 flies × 6 try-out lives, and `flyMushroom.auditScore`;
  - the alternation and its shared draws;
  - the walk's rules;
  - the scores;
  - the runner's try-out;
  - the reader on scripted files: every verdict, each row's edge, and each prediction coming and not coming;
  - the page's half in node, and the command on a scripted page;
  - the html's text and the pictures.
- `tools/flyDayForageSweep.mjs`: 107 of 107 mutants red.
  - The full run (51 minutes) gave 106 red and 1 green.
  - The green one, M60, stopped the reader's alternation check from looking at visits 1–11. The gate's only broken-alternation file broke at visit 11, and that is still caught at visit 12.
  - I added one check, with breaks at visits 4 and 26, and changed no other. M60 re-run alone is red.
  - M6 was replaced (above) and re-run alone: red.
- `tools/ship/flyDayRun-selfcheck.mjs`, the page gate (on SwiftShader here): 26 of 26, run alone. Its new sections are:
  - 1d: the command's stage-3 try-out day, equal to node's same day on every field;
  - 2c: the forage act plays registered day 0 and is stopped early, so no return is made.
- The older gates, re-run after the changes:
  - stage 1's `flyDay-selfcheck`: 79 of 79, and its sweep 66 of 66 red;
  - stage 2's `flyDayCompass-selfcheck`: 89 of 89; its sweep's 68 mutants all still apply, and the 7 of them on the two files I changed (`tools/ship/flyDay.mjs`, `fly-day.html`) are 7 of 7 red when re-run.
  - Their bad-stage examples now use "9", since "3" is now a stage.

**The runs, in order** (each committed unread, then read once):
1. `node tools/flyDayForageRun.mjs --out brain/flyDay-stage3.key.json`
2. `node tools/ship/flyDay.mjs --stage 3 --out brain/flyDay-stage3-card.swiftshader.json`
3. `node tools/flyDayStage3Agg.mjs brain/flyDay-stage3.key.json brain/flyDay-stage3-card.swiftshader.json`

### 10.8 Stage 3 read: the registered runs, read once with the reader committed before them

**The runs:**
- **Key path:** `brain/flyDay-stage3.key.json` (commit c8bc82ac0, sha256 2d384186e1632ce7…), 43 s on 4 workers.
- **Card:** `brain/flyDay-stage3-card.swiftshader.json` (commit 2d86b07e6, sha256 bc8fa0a25260f252…), SwiftShader, 6 s. Only its shape was looked at before the read.
- **Read once:** `node tools/flyDayStage3Agg.mjs brain/flyDay-stage3.key.json brain/flyDay-stage3-card.swiftshader.json`, the reader of 8c3b39e58.

**VERDICT: SUPPORTED.** S1, LEARN, RELEARN and C1 all hold.

| row | forecast | result | |
|---|---|---|---|
| S1 | 95% | HELD: the coin order equals odorEnv's life bit for bit on all 10,000 fly-days | came |
| LEARN | 95% | HOLDS: RECOV's D in visits 6–15, in the world, 0.696 (bound 0.5); the coin order's 0.698 | came |
| RELEARN | 85% | HOLDS: RECOV's D in visits 21–30, in the world, 0.309 (bound 0.25); the coin order's 0.340 | came |
| C1 | 90% | HOLDS: both card days equal the key path bit for bit on every visit field and the return; their ticks are equal too | came |
| SUPPORTED | 70% | yes | came |
| UNDO | 90% | 0.309 − (−0.058) = 0.367 (predicted ≥ 0.2) | came |
| P0 | 85% | PLASTIC 0.758 in visits 6–15 and −0.012 in 21–30 | came |
| W | 80% | RECOV's mean return: world 0.3502, coin order 0.3814, a difference of −0.0312 (predicted ≥ −0.02) | **did not come** |
| N | 55% | 10 of 12 draws | came |
| F0 | 80% | FROZEN 0.009 and −0.012 | came |
| H | 85% | HAND 0.965 and −0.165; HAND_B 0.423 in visits 21–30 | came |

- **10 of 11 forecasts came. Brier score 0.0968** (computed by code from the table).

**Reported** (the reader's lines): each arm's D in visits 1–5, 6–15, 16–20 and 21–30, then its mean return, as world / coin order.

| arm | 1–5 | 6–15 | 16–20 | 21–30 | mean return |
|---|---|---|---|---|---|
| RECOV | 0.361 / 0.401 | 0.696 / 0.698 | −0.268 / −0.208 | 0.309 / 0.340 | 0.3502 / 0.3814 |
| RECOV with b off | 0.371 / 0.406 | 0.790 / 0.782 | −0.448 / −0.429 | −0.058 / −0.071 | 0.2309 / 0.2373 |
| PLASTIC | 0.341 / 0.389 | 0.758 / 0.755 | −0.350 / −0.336 | −0.012 / −0.016 | 0.2465 / 0.2594 |
| FROZEN | 0.019 / 0.032 | 0.009 / 0.019 | −0.006 / −0.029 | −0.012 / −0.018 | 0.0005 / 0.0035 |
| HAND | 0.499 / 0.522 | 0.965 / 0.933 | −0.739 / −0.685 | −0.165 / −0.190 | 0.2260 / 0.2247 |
| HAND_B | 0.487 / 0.516 | 0.827 / 0.810 | −0.336 / −0.229 | 0.423 / 0.467 | 0.4410 / 0.4767 |

- **RECOV's draws, D in visits 21–30 in the world:**
  - Draws 1 and 6 (b 0): −0.003 and 0.007.
  - The other ten: 0.301 to 0.462. Draw 7, with the largest b (0.108), has the largest D (0.462).
- **The card days (RECOV-9):**
  - Day 530000001: a return of −0.0667, landing on 5 of 30 visits.
  - Day 530007920: a return of 0.3333, landing on 9 of 30.
- **The world's days:** a median of 6368 ticks (63.7 s), from 5236 to 8211.

**What this says (inferences, labelled):**
- **The world.** In the world, the recovery round's fly learns the bad flower before the swap and relearns it after, much as in the abstract life.
- **The relearning comes from the recovery.** With b off, D after the swap is −0.058, and the two draws with b 0 do not relearn.
- **What alternation costs.** It cost the arms that recover the most return:
  - RECOV −0.031 and HAND_B −0.036;
  - against PLASTIC −0.013, RECOV with b off −0.006, FROZEN −0.003 and HAND +0.001.
  - For RECOV the cost is after the swap: D in visits 16–20 is 0.060 lower in the world, and in 21–30 0.031 lower. Before the swap the two orders are within 0.002 in visits 6–15.
- **One explanation, not tested:**
  - In the alternating order the gap between two visits to the same flower is always 2. In the coin order it varies, with a mean of 2.
  - A lesson that fades by (1 − b) a visit keeps (1 − b)^gap of itself. That is convex in the gap, so a varying gap keeps more on average (Jensen).
  - I have not worked out which lessons that helps or hurts after the swap.
- **The forecast that missed.** 10.4's inference ("a few hundredths at most") was right in size, but W's bound of 0.02 was tighter than a few hundredths.
- **The try-out glimpse** (0 of 8 good visits before the swap, one day; 10.7) was not typical of the pooled rows. It is consistent with RECOV-9 landing rarely on some days: the first registered card day lands on 5 of 30 visits.

**NOT CHECKED:**
- Why the alternating order costs the recovering flies. The Jensen idea above is untested.
- RECOV's per-draw D before the swap. The reader reports each draw's D after it only.
- The card on a hardware adapter. C1 does not depend on the adapter, so no rig run is owed for stage 3.
- Everything in 10.6:
  - odour plumes;
  - the one-draw decision;
  - the arbiter's rules;
  - other orders and day lengths;
  - flies trained in the world;
  - how the animal undoes a lesson;
  - the dopamine neurons as models;
  - the forage's 3D view (stage 4).

## 11. STAGE 4a REGISTRATION: the chase (2026-12-22, written before any stage-4a code exists; Keith: "We can also do stage 3 and 4 after stage 2 is completed")

**Stage 4 is split in two.** Section 5's stage 4 is "chase and portrait, then the full day, the lesion switches and the honesty strip". The portrait paints the day's activity, so it belongs with the full day.
- **4a (this section):** the chase act alone.
- **4b (section 12, registered after 4a's read):** the full day in one world and one clock, the portrait, the lesion switches and the honesty strip.

**The question (section 3's act 4): a second fly crosses. Does the tracking circuit, wired as the fly wires it, turn the fly after it and keep it in front?**
- **The circuit** is brain/flyTracking.mjs's:
  - the 275 LC10a cells of the two eyes, onto AOTU019 and AOTU025, onto the steering neurons DNa02 (281 neurons, 6589 edges), with the connectome's signed weights;
  - a target's bearing drives the cells at its place on the dendritic sheet;
  - the read-out S(e) is DNa02 right less left, odd in the bearing, over its own peak.
- **In the ships' gunnery study** (tools/ship/takeFlyWiredGunner.mjs, as flyTracking.mjs's header reads it):
  - the fly-wired gunner led the hand gunner either way round, and could not be told from the sine;
  - the cells' places were worth +0.101 (z 2.7) over the same circuit with none (flat).
- **Stage 4a puts the circuit, unchanged, on the walking fly:** its command turns the fly, and a plain rule walks it.
- **It asks:**
  - does the fly on the fly's wiring keep the passer in front (CHASE), while a fly with no command does not (NULL)?
  - does the page replay the key path exactly (C1)?
- **It also reports, against registered predictions:** the switch (flat), the sine, the places scrambled, the orientation, the shuffled targets, the delay, and the time to acquire.

### 11.1 What was computed before this registration (said first)
- **Where:** scratch scripts, not committed, on throwaway lives 700000001 + 7919 k (k 0..199), never to be registered. Nothing of the stage-4a world exists.
- **The score:** IN FRONT, as 11.3 defines it, over ticks 200–799. "Other world" below is the passer at 0.01 cm a tick with no stop rule.

| world tried | fly:medial | fly:lateral | flat | sine | scrambled | shuffled with IN FRONT ≥ 0.5 | none |
|---|---|---|---|---|---|---|---|
| a straight passer, both flies 0.01 cm a tick, no delay, no stop rule | 0.998 | 0.997 | 0.998 | 0.997 | 0.998 (each of 12) | 5 of 12 | 0.000 |
| the other world: meander 0.2, no delay | 0.954 | 0.953 | 0.972 | 0.925 | 0.966 to 0.969 | 5 of 12 | 0.007 |
| the other world, 30 ms | 0.920 | 0.920 | 0.878 | 0.899 | 0.912 to 0.920 | 5 of 12 | 0.007 |
| the other world, 50 ms | 0.848 | 0.846 | 0.627 | 0.853 | 0.702 to 0.768 | 5 of 12 | 0.007 |
| both flies 0.02 cm a tick, meander 0.2, 30 ms, no stop rule | 0.888 | – | 0.828 | 0.863 | 0.884 (seed 1) | – | 0.000 |
| **the registered world: as above with the stop rule at 0.3 cm** | **0.975** | – | **0.918** | **0.927** | **0.994 (seed 1)** | – | **0.001** |
| the same with meander 0.1 | 1.000 | – | 0.986 | 1.000 | 1.000 (seed 1) | – | 0.000 |
| both flies 0.01 cm a tick, meander 0.2, 30 ms, stop rule 0.3 | 0.994 | – | 0.990 | 0.992 | 0.995 (seed 1) | – | 0.008 |

- **The other world's delays, 0 / 10 / 20 / 30 / 40 / 50 ms:**
  - fly:medial 0.954 0.948 0.937 0.920 0.893 0.848;
  - flat 0.972 0.966 0.941 0.878 0.760 0.627;
  - sine 0.925 0.919 0.911 0.899 0.881 0.853;
  - scrambled:1 0.966 0.961 0.949 0.920 0.865 0.765.
- **Shuffled, in the other world:** seeds 3, 4, 5, 9 and 11 chase (about 0.95); seeds 10 and 12 reach 0.29; the other five 0.000.
- **The registered world on the throwaway lives:**
  - per-life spread of IN FRONT (sd over the 200 lives): fly:medial 0.028, flat 0.032, sine 0.053, scrambled:1 0.014, none 0.005. The standard error of a 200-life mean is about 0.002.
  - paired differences: fly:medial − flat +0.057 (se 0.002); − sine +0.048 (se 0.002); − scrambled:1 −0.019 (se 0.002).
  - the median first in-front tick is 26 for fly:medial, flat, sine and scrambled:1; the median ticks standing are 23, 24, 18 and 29; the median least distance is 0.30 cm.
- **Other variants tried, the fly at 0.01 cm a tick and no delay** (seven arms each: the four wirings, scrambled:1 and 2, shuffled:3):
  - a straight passer at twice the fly's speed: every wiring 1.000, none 0.015;
  - the same with the turn cap at 90°/s: 0.870 to 0.888;
  - meander 0.3 with the passer at 1.5 times the fly's speed: 0.946 to 0.972 at a cap of 360°/s, 0.813 to 0.881 at 180°/s.
- **What these fixed:**
  - **The meander.** With a straight passer, every wiring but none and some shuffled seeds tracks at 0.998, so nothing would be told apart.
  - **The stop rule.** Without it, at the day's speed, the chaser closes to a median least distance of 0.18 cm, less than a body.
  - **The delay was chosen after seeing that it turns the order of flat and the fly's wiring.**
    - Without a delay, the switch tracks best: flat's slope near straight ahead is 4.9 per radian.
    - At 30 ms and more, the switch overshoots.
    - So the whole grid of delays is reported beside the card's one delay. 11.2 says where the 30 ms comes from.
  - **Not seen in the registered world:** fly:lateral; scrambled seeds 2–12; the shuffled seeds; any delay but 30 ms; the mean first in-front ticks.
- **Read from the code** (pure calls, no life). Each wiring's slope of S near straight ahead (S(0.25°) over 0.25°, per radian), and the turning it gives at the turn cap Ω = 2π rad/s with |g| = 3 (2π × 3 × slope, in °/s per degree):

| wiring | slope per radian | turning (°/s per degree) |
|---|---|---|
| fly:medial | 0.883 | 16.6 |
| fly:lateral | 0.941 | 17.7 |
| flat | 4.865 | 91.7 |
| sine | 1.000 | 18.8 |
| scrambled:1 | 1.651 | 31.1 |
| shuffled:3 | 0.752 | 14.2 |

  - fly:medial's S at 175° is 0.293, so a passer straight behind gets tanh(3 × 0.293) = 0.706 of the cap.
- **Seeds:** an exact whole-word search finds no committed file holding 540000001 + 7919 k for k 0..199, nor 640000001 + 7919 k for k 0..19.
- **Read in the literature for the delay and the gain:**
  - **Varennes, Krapp and Viollet 2020** ("Two pursuit strategies for a single sensorimotor control task in blowfly", Scientific Reports; read on PMC, PMC7695743, through a fetching agent: about 40% of the page verbatim). Male blowflies pursue a dummy.
    - Horizontally: "The maximum correlation (R = 0.75) is for ΩP=kp·θE(t-Δt) with kp = 17.4 s-1 and Δt = 10 ms". Vertically: kp 15.6 s⁻¹ and Δt 21 ms.
    - "The fastest trajectory adjustments in the range of 20 ms observed so far were reported for male dipteran flies when pursuing a female conspecific on the wing" (their reference 5).
    - They describe Land and Collett's 1974 housefly model as a proportional-derivative controller with a time delay.
  - **Land and Collett 1974** (J. Comp. Physiol. 89, 331–357). Its page could not be fetched from here. A web search's summary of its abstract gives about 20°/s of turning per degree of error, best correlated at a lag of about 30 ms. **Not read, and not relied on.**
  - **Hindmarsh Sten et al. 2021** (Nature; PMC8973426), the LC10a courtship paper: no lag or gain between the female's angle and the male's turning in the part read.

### 11.2 Fixed choices

**The world.** Lengths are in cm and a tick is 10 ms, in the life's frame (x, y), with θ counterclockwise from above, as in stages 2 and 3.
- **The chaser** (the day's fly) starts at the door (0, 0) facing θ = π/2.
- **The passer** (a second fly) is a path. It does not react to the chaser.
  - From the life's stream it draws a = 2π r, then d = (2 r − 1) π/4. Each r is one draw of odorEnv's `stream(seed)`.
  - It starts at (3 cos a, 3 sin a), heading φ = a + π + d: toward the door, give or take 45°.
- **Each tick t = 0..799, in this order:**
  1. **The bearing** e_t = wrap(atan2(py − y, px − x) − θ), with wrap(α) = atan2(sin α, cos α); positive is to the left. The distance r_t = √(dx² + dy²).
  2. **The circuit sees the bearing of 3 ticks before** (the delay, 30 ms): e_{t−3}. Before tick 3 it sees nothing and the command is 0.
  3. **The turn:** θ ← θ + (2π/100) tanh(g S(e_{t−3})), with g = −3. The cap is Ω = 2π rad/s, a full turn a second.
  4. **The walk:** if r_t > 0.3, the chaser steps 0.02 cm along its new heading; otherwise it stands.
  5. **The passer:** φ ← φ + 0.2 (2 r − 1), one draw; then it steps 0.02 cm along φ.
- **The chase lasts 800 ticks (8 s).** The score counts ticks 200–799.
- **The draws:** a, d, then one a tick. The passer's path is the life's alone, so it is the same for every fly.
- **Where the numbers come from:**
  - **30 ms: chosen.** It is longer than the fastest flying pursuits read (10 ms and about 20 ms, 11.1), because this fly walks. A walking fly's own delay is not known here. The grid of 0 to 50 ms is reported.
  - **Ω: chosen** (a full turn a second) before the literature was read. With |g| = 3, fly:medial turns at 16.6°/s per degree near straight ahead, near the blowfly's kp of 17.4 s⁻¹. That is a comparison, not a fit.
  - **g = −3:** the shipped gunner's gain (flyTracking's SHIPPED9). As there, tanh(g S) is the share of the full rate.
  - **0.02 cm a tick:** the day's walking speed (stage 2's), for both flies.
  - **0.3 cm (about a body), the meander of 0.2 rad, the 3 cm start, the ±45°, and the 800 and 200 ticks: chosen.**
- **The walk-or-stand rule and the passer's path are plain rules**, a stand-in, not a fly circuit (section 4).

**The flies (the arms).** Every one is a wiring of flyTracking.wiringOf, unchanged:
- **fly:medial:** the lead; the shipped gunner's wiring.
- **fly:lateral.**
- **flat:** no places, so the command is a switch.
- **sine:** no circuit; S = −sin e to a quarter turn, held beyond it.
- **scrambled:1..12:** each eye's cells trade places. This is the control for the places.
- **shuffled:1..12:** each pathway's targets shuffled within their type.
- **none:** no command, so the fly walks straight.

**The circuit on the page.**
- The page cannot cheaply import flyTracking.mjs: its gunner's imports pull in the ships' and the race's modules.
- So `brain/flyDayChase.mjs` carries a pure reader of the same circuit, from lc10Topology, lc10Synapses and lc10Places.
- The gate checks the reader against flyTracking.wiringOf for every arm, at the 721 grid bearings and between them, bit for bit.
- The key path uses flyTracking.wiringOf itself.

**The delays.** The registered rows use 3 ticks. The grid runs every arm at 0, 1, 2, 3, 4 and 5 ticks (0–50 ms) on the same lives.

**The lives.**
- 200 fresh lives: seeds 540000001 + 7919 k for k 0..199, the same for every arm and delay.
- Try-outs use 640000001 + 7919 k for k 0..19, never the registered lives.

**The card.**
- The page's chase act runs lives k 0 and 1 with fly:medial at 30 ms.
- **Nothing is rendered.** It draws on 2D canvases:
  - the top view: both flies, their trails, and the chaser's ±15° overlap;
  - the circuit: the 275 LC10a cells of each eye by place, then AOTU019, AOTU025 and DNa02;
  - the bearing trace, with the ±15° band.
- The chase's 3D view in the engine scene belongs to 4b.

### 11.3 Rows

**The score.**
- **IN FRONT:** the share of the scored ticks with |e_t| ≤ 15° (flyTracking's OVERLAP: where the bearing drives both eyes).
- It is pooled over the 200 lives. Every life has 600 scored ticks, so it equals the mean of the lives' shares.
- An arm of 12 seeds scores the mean over its seeds.
- **The first in-front tick** of a life is the first t with |e_t| ≤ 15°, or 800 if there is none.

| row | what | rule |
|---|---|---|
| **S1** (integrity) | For every arm, every delay and every tick of every life, the page's circuit reader against flyTracking.wiringOf at the bearing the circuit sees | Bit-equal, or nothing is weighed |
| **CHASE** | fly:medial's IN FRONT at 30 ms | HOLDS if ≥ 0.85 |
| **NULL** | none's IN FRONT at 30 ms | HOLDS if ≤ 0.05 |
| **C1** | The page, on any adapter, on the card's two lives | HOLDS if each of the following equals the key path's bit for bit: every tick's bearing, seen bearing, command, heading, walk or stand, and both flies' positions; and each life's scores |
| FLAT | fly:medial − flat, 30 ms | Predicted ≥ +0.03 |
| SINE | fly:medial − sine, 30 ms | Predicted ≥ +0.02 |
| SCR | scrambled (the mean of 12) − fly:medial, 30 ms | Predicted ≥ 0: the fly's arrangement of places buys nothing over a scramble of it |
| ORI | fly:medial − fly:lateral, 30 ms | Predicted within ±0.01 |
| SHUF | How many shuffled seeds have IN FRONT ≥ 0.5, 30 ms | Predicted 5 of 12 |
| DELAY | The grid | Predicted: flat ≥ fly:medial at 0 ms, and fly:medial − flat ≥ 0.1 at 50 ms |
| ACQ | The mean first in-front tick, fly:medial − flat, 30 ms | Predicted ≥ +1 tick: flat acquires a passer behind sooner |
| reported | Every arm at every delay: IN FRONT, mean \|e\|, mean first in-front tick, lives never in front, mean ticks standing, median least distance. Each scrambled and shuffled seed at 30 ms. The card lives' traces and scores | - |

**The verdict:**
- **SUPPORTED:** S1, CHASE, NULL and C1 hold.
- **NOT SUPPORTED:** S1 holds, and CHASE, NULL or C1 misses.
- There is no rig row: nothing in this act depends on the adapter.

### 11.4 Forecasts (written now, before any stage-4a code)

| row | forecast |
|---|---|
| S1 | 97% |
| CHASE | 95% |
| NULL | 97% |
| C1 | 90% |
| SUPPORTED | 80% |
| FLAT | 85% |
| SINE | 80% |
| SCR | 75% |
| ORI | 90% |
| SHUF | 75% |
| DELAY | 60% |
| ACQ | 60% |

**Why these numbers (inferences).**
- **CHASE, NULL, FLAT and SINE** were seen in this world on the throwaway lives: 0.975, 0.001, +0.057 and +0.048. Fresh lives should move each by about ±0.006 (three standard errors), and the bounds sit well inside that.
- **SCR:**
  - in this world only scrambled:1 was seen, +0.019 over the fly's;
  - in the other world at 30 ms, the 12 seeds sat between 0.912 and 0.920, against the fly's 0.920.
  - The scrambles' steeper slopes (1.7 per radian for seed 1) suit a 30 ms delay at least as well.
- **ORI:** the orientations' slopes differ by 7%. In the other world they were within 0.002 at every delay.
- **SHUF:** which shuffled seeds chase depends on the sign of the wiring's command at large bearings. So the same five should chase, though the two that reached 0.29 could cross 0.5 here.
- **DELAY:** the order flipped between 20 and 30 ms in the other world. The stop rule changes the close range, so 0 ms is the less certain half.
- **ACQ:** a passer straight behind gets 0.706 of the cap from fly:medial and 0.995 from flat. Over the lives that should average about a tick or two, but the medians were equal.

### 11.5 The build (after this commit), the runs, the cost

**Files to build:**
- `brain/flyDayChase.mjs` (pure, no node import): the constants, the circuit reader, the world, the life, the scores.
- `tools/flyDayChaseRun.mjs`: the key path in node, on flyTracking.wiringOf. It writes raw JSON, with S1's count of mismatches, and prints no row.
- `tools/flyDayStage4aAgg.mjs`: the one reader.
- The card: a chase act in fly-day.html (`brain/flyDayChasePage.mjs`, `brain/flyDayChaseShow.mjs`). `tools/ship/flyDay.mjs --stage 4a` runs C1.
- A pure gate and its mutation sweep, and the page gate extended.

**Cost:**
- 29 arms × 6 delays × 200 lives × 800 ticks is about 28 million ticks: a minute or less in node.
- The card's two lives take seconds.

Each run is committed unread, then read once with the reader committed before it.

### 11.6 NOT CHECKED (planned)
- **The passer is a path, not a fly.** It does not react, flee or court. Its meander is chosen, not measured.
- **The circuit sees one bearing only:** no size, no distance, no motion. flyTracking's header says so: "A real LC10a cell answers a small MOVING object; nothing here moves".
- **The delay** is chosen from flying flies' pursuits and put on a walking Drosophila.
- **Other turn caps, gains and stop distances.** Only the delay is varied.
- **Forward speed.** DNa02 is a steering neuron. The walk is the arbiter's rule, and so is the instant turn.
- **The state that gates the pathway.** Hindmarsh Sten et al. 2021's title is "Sexual arousal gates visual processing during Drosophila courtship". Here nothing gates the pathway, and the gain is fixed.
- **Other cells:** other LC10 subtypes, LC9, and the LC11 pathway.
- **The 3D view in the engine scene, and the passer in the eye view** (4b).

### 11.7 Before any registered run is read: two things to say, and an amendment to C1 (2026-12-22)

**1. The registered run was started once by mistake.**
- **What happened.** I meant to run a try-out. The command `node tools/flyDayChaseRun.mjs --out <scratch file>` lacked `--tryout`, so it ran the registered lives: 174 arm-delays × 200 lives, 18.7 s, a file of 3,631,677 bytes.
- **What was printed and seen:**
  - the file's top-level keys and its byte size;
  - 174 arm-delay entries;
  - S1's counts: **27,753,000 bearings compared, 0 mismatches**;
  - the card block's shape: 2 lives, the fields e, seen, c, th, walk, x, y, px and py, 800 ticks each.
- **What was not seen:** any arm's scores, and any value of the card block. The file was deleted at once, unread beyond that.
- **So S1 is not blind.** Its forecast stands as written (97%) and is scored as it comes.
- **The fix.** The runner now needs `--registered` or `--tryout` to start.

**2. What the try-outs showed** (lives 640000001 and 640007920, never registered):
- **On the key path:** fly:medial on 640000001 had the passer in front on all 600 scored ticks, first in front at tick 48, 2 ticks standing, least distance 0.299 cm. The try-out file's other values were not printed.
- **The page against node on 640000001:** 2,741 of the 7,200 continuous values differ (e, seen, c, th, x, y; the walk and the passer's positions never do), first in the command at tick 7.
  - The largest difference: 2.0e-14 (the command), 5.8e-15 (the bearing), 5.3e-15 (the heading), 1.8e-15 (a position).
  - The in-front ticks, scored ticks, first in-front tick, never and ticks standing are equal. The sum of |e| differs by 5.0e-14; the least distance is equal.
- **Why (a probe, no life involved).** The harness's Chromium (159.0.8154.112) and node (v22.24.0) give different last bits for some arguments of Math.atan2, sin, cos, tanh and exp. Over 20,000 random arguments the counts that differ are 3,545, 665, 576, 1,421 and 1,866. Math.sqrt and Math.hypot never differ.
  - Stage 3's world used only adds, multiplies, divides and square roots for exactly this reason (10.2).
  - **11.3's C1 assumed the two engines' maths agree bit for bit, and they do not.** I took stage 2's C1 holding as proof of that, but stage 2's C1 has a tolerance (9.3).
  - The chase's world cannot avoid angles, and flyTracking's read-out uses Math.exp and Math.atan2 itself. So no page on this harness can replay the key path bit for bit.

**3. The amendment** (written now, before any registered run is read; the key path and S1 are unchanged).
- **C1 as first registered** (every tick's fields and every score bit for bit) **stays as a reported row.** Its forecast of 90% is scored as written: it will almost surely miss.
- **C1′** carries the verdict in its place. On each card life, it HOLDS if:
  - **exactly equal:** every tick's walk or stand and in-front call (|e| ≤ 15°), and each life's in-front ticks, scored ticks, first in-front tick, never and ticks standing;
  - **within 1e-9:** every tick's bearing, seen bearing, command, heading and both positions, and each life's sum of |e| and least distance. (1e-9 cm or rad. The try-out's largest difference was 2.0e-14.)
- **The verdict:** SUPPORTED if S1, CHASE, NULL and C1′ hold. The reader also prints the verdict under the rule first registered, with C1 bit for bit.
- **Forecast for C1′: 93%**, written after the try-out. The risk is a call that flips when a bearing or a distance falls within about 1e-14 of 15° or 0.3 cm on one of the 1,600 card ticks.

### 11.8 Stage 4a built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**What exists.**

| part | file | what it does |
|---|---|---|
| the world, the circuit reader, the life, the scores | `brain/flyDayChase.mjs` | 11.2's world and life (`ChaseLife`, `runChase`); `wiringOf`, a pure reader of `brain/flyTracking.mjs`'s circuit (the page cannot import flyTracking: its gunner pulls in the ships' modules); `scoresOf` |
| the key path | `tools/flyDayChaseRun.mjs --registered \| --tryout` | every arm, delay and registered life on flyTracking's own read-out, the page's reader asked on every seen bearing (S1's counts); the card block; prints no row |
| the reader | `tools/flyDayStage4aAgg.mjs <key> [<card>]` | the integrity checks, S1, CHASE, NULL, C1′ and C1 (11.7), the predictions, the reported table, the verdict under 11.7's rule and under the rule first registered |
| the page's half | `brain/flyDayChasePage.mjs`, `brain/flyDayChaseShow.mjs` | the chase act, one tick at a time on the page's reader, with three pictures: from above, the circuit, the bearing |
| the card command | `tools/ship/flyDay.mjs --stage 4a [--tryout]` | the two card lives on the page; every tick for C1′ |
| the page | `fly-day.html`, act "the chase (stage 4a)" | seven wirings, the six delays, a registered life 0 to 199; Play, Stop, Measure |
| the pure gate | `tools/ship/flyDayChase-selfcheck.mjs` | **89/89.** Only try-out lives (640000001 + 7919 k) are run. It covers the constants against 11.2's text, the reader against flyTracking for every wired arm, the life against 11.2's words written again, the runner, the reader on scripted files, the page's half in node, the command on a scripted page, the page's text and the pictures |
| the page gate | `tools/ship/flyDayRun-selfcheck.mjs` (sections 1e and 2d added) | **33/33.** 1e: the command's try-out against node by C1′. 2d: the chase act played on a registered life and stopped early (no score is made) |
| the sweep | `tools/flyDayChaseSweep.mjs` | **175 mutants, all red.** The first full run gave 174 red and 1 green, M73 (`never: life.first < 0` → `<= 0`). It differs only for a life in front at tick 0, and no gate life was. A new check on try-out 18, which is in front at tick 0, closed it: the gate is 89/89, and M73 re-run alone is red |

The older gates, re-run after `tools/ship/flyDay.mjs` changed: flyDay-selfcheck 79/79, flyDayCompass-selfcheck 89/89, flyDayForage-selfcheck 111/111.

**Where the code says more than 11.2 and 11.3 did** (fixed now, before any registered run is read):
- **S1** compares every bearing the circuit sees, so it starts at the delay: 200 × (800 − delay) bearings an arm. Before the delay the circuit sees nothing and the command is 0.
- **In the reported table:**
  - "mean |e|" is the pooled sum of |e| over the scored ticks, in degrees;
  - "mean ticks standing" counts all 800 ticks;
  - "median least distance" is each life's least distance over the scored ticks (200–799), and the median over lives.
- **The trace:**
  - `walk` is true or false;
  - the seen bearing is null before the delay;
  - the heading and both positions are those after the tick's moves;
  - the bearing and the distance are from before them.
- **The turn per tick** is written `2 * Math.PI / 100`.
- **The gain** is flyTracking's SHIPPED9 gain, −3. The gate checks it against flyTracking's export.
- **The runner refuses to start** unless exactly one of `--registered` and `--tryout` is named (11.7). The refusal is a pure function, `argsOf`, which the gate checks without starting anything. The one command the gate spawns names both flags: a broken refusal there would run the try-out, never the registered lives.

**What I saw before the registered runs** (all on try-out lives, 640000001 + 7919 k, never registered), beyond 11.7's list:
- **fly:medial at 30 ms, ticks standing per try-out life.** I looked these up to choose a gate life that stands:

  | k | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | ticks standing | 2 | 11 | 35 | 11 | 46 | 0 | 23 | 32 | 35 | 5 | 15 | 36 | 0 | 19 | 32 | 26 | 10 | 22 | 32 | 23 |

- **Life 640007920 (k = 1):** fly:medial at 30 ms had 581 of 600 scored ticks in front.
- **Try-out 18 (fly:medial, 30 ms)** is in front at tick 0, so its first in-front tick is 0. I looked for such a life to close M73.
- **No command at all** (S = 0, the same as the arm "none"): 19 of the 20 try-out lives were never in front; the one that was in front at some tick is k = 18. This bears on NULL; its forecast stays as written (97%).
- **The page gate's try-out on Chromium:** the largest page-node difference was 5.0e-14 (the sum of |e|), and 2,741 values were not bit-equal, as 11.7 said.
- **No registered life's score has been seen**, apart from what 11.7 said of the early start: its file's shape and S1's counts.

**The runs, next, each committed unread and read once with `node tools/flyDayStage4aAgg.mjs brain/flyDay-stage4a.key.json brain/flyDay-stage4a-card.swiftshader.json`:**

```
node tools/flyDayChaseRun.mjs --registered --out brain/flyDay-stage4a.key.json
node tools/ship/flyDay.mjs --stage 4a --out brain/flyDay-stage4a-card.swiftshader.json
```

### 11.9 Stage 4a read (2026-12-22): the registered runs, read once with the reader committed before them

**The files:**
- **The key path:** `brain/flyDay-stage4a.key.json`, committed unread at f3c9f6ef0.
- **The card:** `brain/flyDay-stage4a-card.swiftshader.json`, committed unread at a8ef4846c.
- Both were read once with `node tools/flyDayStage4aAgg.mjs brain/flyDay-stage4a.key.json brain/flyDay-stage4a-card.swiftshader.json`, committed at 00a631474.

**The verdict:**
- **SUPPORTED, by 11.7's rule** (S1, CHASE, NULL and C1′).
- **NOT SUPPORTED, by the rule first registered in 11.3** (C1 bit for bit). The page's last bits differ from node's, as 11.7 found on the try-out before any registered run was read.

| row | forecast | result |
|---|---|---|
| S1 | 97% | **HELD.** 27,753,000 seen bearings compared, 0 mismatches. (Not blind: 11.7, item 1) |
| CHASE | 95% | **HOLDS.** fly:medial at 30 ms: 0.980 (bound 0.85) |
| NULL | 97% | **HOLDS.** none at 30 ms: 0.000 (bound 0.05) |
| C1 (as first registered, bit for bit) | 90% | **MISSED.** 5,281 values differ across the two card lives (e, seen, c, th, x, y); the largest difference is 4.3e-14 |
| C1′ (11.7, the verdict's) | 93% | **HOLDS.** Every walk or stand, every in-front call and every integer score is equal; every continuous value is within 1e-9 (largest 4.3e-14) |
| SUPPORTED (as first registered) | 80% | **DID NOT COME** (C1) |
| FLAT | 85% | **CAME.** fly:medial − flat: 0.980 − 0.923 = +0.057 |
| SINE | 80% | **CAME.** 0.980 − 0.938 = +0.042 |
| SCR | 75% | **CAME.** The scrambles' mean − fly:medial: 0.995 − 0.980 = +0.015 |
| ORI | 90% | **CAME.** fly:medial − fly:lateral: 0.980 − 0.980 = −0.000 |
| SHUF | 75% | **CAME.** Exactly 5 of 12 shuffled seeds reach 0.5: seeds 3, 4, 5, 9 and 11 |
| DELAY | 60% | **CAME.** At 0 ms, flat − fly:medial = +0.005. At 50 ms, fly:medial − flat = +0.249 |
| ACQ | 60% | **DID NOT COME.** Mean first in-front tick, fly:medial − flat: 27.5 − 26.9 = +0.57 ticks (predicted ≥ +1) |

**The forecasts' score (Brier, by code from the reader's lines and 11.4's table):**
- 0.1810 over 11.4's 12 rows, of which 9 came.
- 0.1674 with C1′ added (13 rows, 10 came).
- Stage 3's was 0.0968. Most of the cost here is C1 and the verdict that rested on it: two confident forecasts that came to nothing over the engines' last bits.

**Reported (from the reader's table; IN FRONT at each delay, 0 to 50 ms):**

| arm | 0 ms | 10 ms | 20 ms | 30 ms | 40 ms | 50 ms |
|---|---|---|---|---|---|---|
| fly:medial | 0.995 | 0.993 | 0.990 | 0.980 | 0.943 | 0.830 |
| fly:lateral | 0.994 | 0.993 | 0.990 | 0.980 | 0.942 | 0.827 |
| flat | 1.000 | 1.000 | 1.000 | 0.923 | 0.724 | 0.581 |
| sine | 0.970 | 0.964 | 0.954 | 0.938 | 0.903 | 0.835 |
| scrambled (12) | 0.999 | 0.999 | 0.999 | 0.995 | 0.874 | 0.667 |
| shuffled (12) | 0.479 | 0.478 | 0.478 | 0.473 | 0.454 | 0.398 |
| none | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 |

More from the same table:
- **The shuffled seeds at 30 ms:**
  - five chase (0.970 to 0.983);
  - seeds 10 and 12 reach 0.39;
  - the other five reach 0.000 to 0.001.
- **Lives never in front:** none 170 of 200; shuffled 92.9 of 200 on average; 0 for every other arm.
- **Median least distance:** about 0.297 cm for the chasing arms, so they close to the 0.3 cm stop and stand. Shuffled 2.39 cm; none 4.37 cm.
- **The card lives:**
  - 540000001: in front on 0.993 of its scored ticks, first in front at tick 35;
  - 540007920: 1.000, first in front at tick 63.

**Inferences (not rows; for the next round to test, if anyone wants to):**
- **The fly's graded read-out trades a little at short delays for a lot at long ones.**
  - The switch (flat) is perfect to 20 ms, then falls to 0.58 at 50 ms. The fly's read-out falls only to 0.83.
  - The scrambles, whose read-outs are steeper (scrambled:1 turns 31 degrees a second per degree against the fly's 16.6), beat the fly at 30 ms. They lose to it at 40 and 50 ms (0.874 and 0.667 against 0.943 and 0.830).
  - So "the fly's arrangement of places buys nothing over a scramble" (SCR) is true at 30 ms only. Across the grid it reads as a gentler gain that tolerates delay.
  - The same pattern appears in any proportional controller with a lag, where a higher gain leaves less phase margin. It is **not** evidence that the fly's LC10a places were arranged for this.
- **ACQ.** The switch reaches a passer behind only about half a tick sooner on average. A passer starts 3 cm out, and the first tens of ticks are spent turning at or near the cap in both arms (the fly's read-out gives 0.706 of the cap at 175 degrees), so the head start is small.
- **NULL.** With no command, 30 of 200 lives are in front at some tick, for example at tick 0 when the passer starts ahead. None is in front in the scored window: the passer, aimed near the door, crosses and leaves.

**NOT CHECKED:**
- **The delay and the gain:**
  - delays beyond 50 ms;
  - any gain other than flyTracking's −3;
  - a delay in the passer's path or the circuit's own time constants (the circuit is three steps of rate units).
- **The passer and the fly:**
  - a passer that reacts to the chaser;
  - a second chaser;
  - flight (both flies walk);
  - courtship context (LC10a is the male's courtship-pursuit pathway; the passer here is a path, not a female fly).
- **The engines:** whether other Chromium or node versions differ in more than the last bits. One version of each was probed.
- **The rig:** nothing in this act depends on the adapter.

Stage 4a is closed. Stage 4b (the full day, the portrait, the lesion switches and the honesty strip) is registered next, as section 12, before any of its code.

## 12. STAGE 4b REGISTRATION: the day, the lesion switches, the portrait and the honesty strip (2026-12-22, written before any stage-4b code exists; Keith: "We can also do stage 3 and 4 after stage 2 is completed")

Stage 4a (section 11) was the chase. Stage 4b is the rest of stage 4 in section 5:
- **the day:** the acts in order on one clock;
- **the lesion switches:** silencing a named class against matched random sets;
- **the portrait:** the night, the day's record drawn by a rule;
- **the honesty strip.**

This section is committed before any of its code.

### 12.1 What was computed before this registration (said first)

The lesion questions below were tried on throwaway lives, 700000001 + 7919k (60 lives for the chase, 40 for forage). Those lives are not registered anywhere. The scratch code was a copy of flyDayChase's circuit with silenced cells, plus 12.2's teacher rule. It is not committed. **So the lesion rows' forecasts are informed by what follows; they are not blind.** The registered lives are new.

**The chase.** fly:medial at 30 ms. The read-out here was the raw read-out over the intact peak, which is not 12.2's rule (12.2 also subtracts the intact fly's offset).

| lesion | IN FRONT |
|---|---|
| none (stage 4a's fly; this read-out: 0.969) | 0.972 |
| the left eye's LC10a | 0.071 |
| the right eye's LC10a | 0.054 |
| AOTU019 | 0.940 |
| AOTU025 | 0.562 |
| DNa02, left | 0.061 |
| DNa02, right | 0.063 |
| both AOTU types | 0.001 |
| random 135 of the 275 LC10a (6 draws) | 0.750 to 0.798 |
| the medial places (place > 0.7, 83 cells) | 0.558 |
| random 83 (3 draws) | 0.873 to 0.897 |
| the lateral places (< 0.3, 83 cells) | 0.969 |
| the middle places (109 cells) | 0.930 |
| random 109 | 0.823 to 0.848 |
| one AOTU019 | 0.955 |
| one AOTU025 | 0.618 and 0.716 |

**Re-calibrating the read-out hides a lesion.** If the lesioned read-out is made odd again and divided by its own peak (stage 4a's read-out recomputed on the lesioned circuit), the one-eye lesions read 0.977 and 0.964. So 12.2 fixes the read-out stage at the intact fly's.

**Forage.** RECOV draws 1 to 12, the alternating order, teachers silenced as 12.2 says:

| lesion | D in PRE | D in POST |
|---|---|---|
| none | 0.679 | 0.307 |
| PPL1 (16 cells) | 0.136 | 0.022 |
| PAM (316 cells) | 0.486 | 0.183 |
| random 16 of the 340 dopamine neurons (5 draws) | 0.667 to 0.678 | 0.302 to 0.306 |
| random 316 (3 draws) | 0.018 to 0.116 | 0.009 to 0.033 |

**Also computed.**
- The chase circuit's cells: left eye 135, right eye 140, AOTU019 275 and 276, AOTU025 277 and 278, DNa02 280 (left) and 279 (right).
- 92 LC10a have place ≥ 2/3 (45 left, 47 right), and 92 have place ≤ 1/3.
- The mushroom body circuit's dopamine neurons: 16 PPL1, 316 PAM and 8 others. 52 output neurons are PPL1-taught, 36 PAM-taught and 3 neither.
- Stage 1b's sky file holds the LOOM flights at seeds 11 to 20 on the card (57 LPLC2 units, 212 frames, 50 of them the lead-in).

### 12.2 Fixed choices

**The day (day k, k = 0..99; stage 2 has 100 lives).**
1. **Morning.** Stage 2's orient life DAY_ORIENT.lives[k]: PLASTIC draw 1 with its committed weights, the FAR landmarks, ticks 0 to 999 (up to homeEnv's HOME_AT).
2. **Forage.** Stage 3's day DAY_FORAGE.lives[k], with RECOV draw 9 in the alternating order, the whole day (30 visits).
3. **Threat.** A LOOM at seed 11 + (k mod 10), with stage 1b's sky lead-in (arm S), on the page's card chain. **Node has no threat act** (no GPU). In node the day goes from forage straight to the chase, and the record says so.
4. **Chase.** Stage 4a's life DAY_CHASE.lives[k], fly:medial at 30 ms.
5. **Evening.** The orient life's ticks 1000 to 1499 (its homeward half). Then the night.

How the day runs:
- **The clock.** One counter of 10 ms ticks runs through the acts in order. Each act starts on the tick after the last one ended, and the record keeps each act's first and last tick.
- **Nothing carries between acts except the clock and the record.** Each act is its own world with its own seed. The fly's place in one act is not its place in the next. The orient life is held at HOME_AT while the middle acts run, and resumes unchanged.
- **The order is a script** (plain rules, a stand-in), not a fly circuit.
- **On the page**, the morning, the threat and the evening run on the GPU card, as in stages 2 and 1b. Forage and the chase are the pure acts.

**The chase lesions** (flyDayChase.CELLS, 281 cells).
- **The classes:**
  - the left eye's 135 LC10a, and the right eye's 140;
  - FRONT, the 92 LC10a with place ≥ 2/3 (they answer targets near the front), and BACK, the 92 with place ≤ 1/3;
  - AOTU019 (both cells) and AOTU025 (both cells);
  - DNa02 left and DNa02 right.
- **Silencing is exact.** The cell's activity is 0 at the input and after each of the three steps, before the next step reads it.
- **The read-out stage is the intact fly's and is not recalibrated.**
  - S_les(e) = (odd(e) + raw_les(e) − raw(e)) / A, where odd, raw and A are stage 4a's fly:medial (its odd table, its raw read-out and its peak).
  - It is computed on the 1,441 bearings πk/720, k = −720..720, linear between them.
  - With nothing silenced it is stage 4a's S bit for bit. The gate checks this on every grid bearing and between them.
- **Matched random sets.**
  - Each set has the same number of cells, of the same role. The left eye, the right eye, FRONT and BACK each draw from the 275 LC10a of both eyes.
  - Each class gets 19 draws: Fisher–Yates shuffles of the pool in ascending order, by mulberry(seed), taking the first n. The seeds are 4100 + j (left eye), 4200 + j (right eye), 4300 + j (FRONT) and 4400 + j (BACK), j = 1..19.
  - AOTU019, AOTU025 and the DNa02 have no matched set worth the name: their role holds 4 cells, or 2. They are compared with each other or with a bound.
- **The cost** is IN FRONT intact minus IN FRONT lesioned: stage 4a's score, pooled over the lives, fly:medial at 30 ms.
- **p** = (1 + draws costing at least as much as the class) / (1 + draws). With 19 draws the least p is 0.05.

**The forage lesions.**
- **The classes:** PPL1 (16 dopamine neurons) and PAM (316).
- **Silencing a dopamine neuron** removes its synapses from the numerators of its output neurons' teacher shares. Each share's denominator stays the intact total of that output neuron's dopamine synapses: a silenced teacher teaches nothing, and the others teach as before. With nothing silenced it is teachOf bit for bit (the gate checks).
- **Matched random sets:** the same number drawn from the 340 dopamine neurons (one role: all teach), 19 draws each, by mulberry(4500 + j) for PPL1 and (4600 + j) for PAM.
- **The cost** is RECOV's D in PRE (LEARN's measure: the mean over the 12 draws of D pooled over the lives), intact minus lesioned. The same in POST is reported.

**Lives and the threat switch.**
- **The lesion rows' lives (new):** 550000001 + 7919k, k < 200, for the chase and forage both.
- **Try-outs (the gates only):** 650000001 + 7919k, k < 20.
- **The threat switch.** "The Giant Fiber's output cut" stops the takeoff. The Giant Fiber still spikes, but its spikes move nothing. There is no row: this is a switch on the page.

**The portrait (the night).** The day's record drawn by a rule. flyPortrait's rule draws the 34-unit record of a 6-DOF duel. This rule is that one generalised, and flyPortrait itself is not used.
- **Bands.** Five bands from the centre outward, one per act in the day's order. The radius runs from 0.08 to 0.46 of the canvas in five equal bands: the morning innermost, the evening outermost.
- **Spokes.** In each band, the act's recorded cells are one spoke each, evenly spaced from −90 degrees:
  - **morning and evening:** the 46 compass neurons' bump, B_k = exp(3(cos(angle_k − φ) − 1)), after each tick;
  - **forage:** the 91 output neurons' responses at each visit's decision, 0 on other ticks;
  - **threat:** the 57 LPLC2 units' 0/1 per frame, and the Giant Fiber (1 on a frame with a spike);
  - **chase:** the 281 cells' activities at the seen bearing, 0 before the delay.
- **Time** runs outward within the band, from the act's first tick to its last. A spoke has at most 120 points: one every m ticks, m = ceil(ticks / 120). A point carries the largest activity over its m ticks.
- **Activity is the swing of the line's wave**, as in flyPortrait: up to 1.25 places either side of the spoke at the act's largest activity, as the square root of the share, one swing every 9 points. A cell that never fires is a straight spoke.
- **Brushes**, with flyPortrait's BRUSH_OPTS: ribbon for the morning and evening, fur for forage, sketchy for the threat, shaded for the chase. Each act has its own colour.
- **The hash** is FNV-1a over the segments' float32s (flyPortrait.hashFloats).
- **Not the fly expressing itself:** this rule from activity to ink was chosen by a person.

**The honesty strip** has one line per act, and lines for the arbiter, the day and the portrait. Each line says:
- what drives it: a published model, connectome-wired, learned in our rounds, or a stand-in;
- that act's registered verdict in this note, quoted. The gate holds each quote to this note's verdict line.

### 12.3 Rows

| row | what | rule |
|---|---|---|
| **DAY** (integrity, node) | Days k = 0..99. Each act is held against the committed key file of its stage, for the same life and fly: the orient life's six fields against stage 2's FAR record; the forage day's decisions, return and ticks against stage 3's RECOV-9 alternating record; the chase's scores against stage 4a's fly:medial record at 3 ticks | Bit-equal on all 100 days, or nothing is weighed |
| **CARD** (the page) | The day on the page, days k = 0 and 1. Each act by its own registered rule against node: the morning and evening by 9.3's C1; forage by 10.3's C1; the chase by 11.7's C1′; the threat by node's re-run of the Giant Fiber on the page's N_act (equal spikes), and the fly takes off | HOLDS if all hold, on both days |
| **EYE** | Each eye's LC10a: its cost against its 19 matched random sets | HOLDS if p = 0.05 for both eyes |
| **PPL1** | PPL1's cost on D in PRE against its 19 matched random sets | HOLDS if p = 0.05 |
| REPLAY | The day's acts on the page against the committed card files of stages 2, 3, 4a and 1b (sky). These are the same lives, flies and flights. Every field but the clock readings is compared | Predicted: all equal |
| FRONT | FRONT's cost against its 19 random sets | Predicted p = 0.05 |
| BACK | BACK's cost against its 19 random sets | Predicted p = 1 (every draw costs at least as much) |
| AOTU | AOTU025's cost against AOTU019's | Predicted AOTU025's ≥ AOTU019's + 0.2 |
| DNA | Each DNa02 silenced alone | Predicted IN FRONT < 0.2 for both |
| PAM | PAM's cost on D in PRE against its 19 random sets | Predicted p = 1 |
| PORTRAIT | Node's portrait of the page's own day record against the page's portrait | Predicted: the same segment count, and every segment's floats within 1e-6 px. Hash equality reported |
| T (rig only) | The day's per-tick time on a hardware adapter (the card's ticks and frames) | NOT READ here |
| reported | Each class's cost and its draws' costs; D in POST for the forage classes; the day's clock act by act; the portraits' hashes | - |

**The verdict:**
- **SUPPORTED:** DAY, CARD, EYE and PPL1 hold.
- **NOT SUPPORTED:** DAY holds, and CARD, EYE or PPL1 misses.
- If DAY misses, nothing is weighed.

### 12.4 Forecasts (written now, before any stage-4b code)

| row | forecast | why |
|---|---|---|
| DAY | 95% | The day calls the acts as they are. The risk is the composition itself: holding the orient life at HOME_AT, and state shared between acts (the wiring cache, the streams) |
| CARD | 85% | Each act held its own C1 on these lives alone (sections 9.8, 10.8, 11.9). The new risk is one page and one device for every act |
| EYE | 95% | Informed: on the throwaway lives one eye costs about 0.9, and random halves about 0.2 |
| PPL1 | 95% | Informed: about 0.54 against about 0.005 |
| SUPPORTED | 70% | The product of the four, lifted a little because they are not independent |
| REPLAY | 70% | Whether the card repeats to the bit across page loads has not been tried here |
| FRONT | 90% | Informed (83 cells: 0.41 against about 0.1) |
| BACK | 85% | Informed (about 0 against about 0.1) |
| AOTU | 90% | Informed (0.41 against 0.03) |
| DNA | 90% | Informed (about 0.06) |
| PAM | 85% | Informed: random 316 take about 15 of the 16 PPL1 |
| PORTRAIT | 65% | The rule uses cos, sin and sqrt, whose last bits differ between the page and node (11.7). A brush that links points closer than a radius can flip a link. Hash equal: 30% |

### 12.5 The build (after this commit), the runs, the cost

- **The pure modules.**
  - `brain/flyDayLesion.mjs`: the chase circuit with silenced cells, its fixed read-out stage, the classes and the draws, and the forage teachers silenced.
  - `brain/flyDayWhole.mjs`: the day's order, clock and record, the portrait rule and the strip.
- **The page half:** `brain/flyDayWholePage.mjs`, the day on the card. The demo's own page modules may get hooks that change nothing when absent: an orient tick hook, and the threat's per-frame state. The circuits' modules are not edited.
- **The key path:** `tools/flyDayWholeRun.mjs` runs the 100 days (DAY) and the lesion rows into one key file, `brain/flyDay-stage4b.key.json`.
- **The card:** `tools/ship/flyDay.mjs --stage 4b` runs days 0 and 1 into `brain/flyDay-stage4b-card.swiftshader.json`.
- **The reader:** `tools/flyDayStage4bAgg.mjs`, committed before either file.
- **The page:** a new act on `fly-day.html`, "the day (stage 4b)", with the lesion switches, the portrait and the strip.
- **The gates:** `tools/ship/flyDayWhole-selfcheck.mjs` (pure) and `tools/ship/flyDayRun-selfcheck.mjs` (the page), with a mutation sweep of both.
- **Order:** both runs are committed unread, then read once.
- **Estimated cost:** the key file 20 to 30 minutes in one thread, the card about 3 minutes on SwiftShader.

### 12.6 NOT CHECKED (planned)

- **The lesions:**
  - lesions in the morning, the evening or the threat (only the Giant Fiber's output switch, with no row);
  - lesions of the Kenyon cells or the output neurons;
  - a delay other than 30 ms under a lesion;
  - sparing or partial silencing (every silencing here is total).
- **The day:**
  - any carrying of state between acts (by design there is none, and the strip says so);
  - the arbiter as a circuit;
  - the threat in node.
- **The portrait:**
  - whether a viewer can tell a lesioned day's portrait from an intact one (no row asks it);
  - any portrait rule but 12.2's.
- **The rig's time** (T), here.

### 12.7 Stage 4b built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**What exists.**

| part | file | what it does |
|---|---|---|
| the lesions | `brain/flyDayLesion.mjs` | 12.2's chase circuit with silenced cells and its fixed read-out stage (`chaseLibOf`), the classes and the matched draws, p; forage's teachers silenced (`teachLesioned`) and its classes |
| the day, the portrait, the strip | `brain/flyDayWhole.mjs` | 12.2's day in node (`dayInNode`: the orient life held at HOME_AT while forage and the chase run; node has no threat act), the clock and the record, the portrait rule (`portraitOf`), the strip |
| the key path | `tools/flyDayWholeRun.mjs --registered \| --tryout` | the 100 days (DAY) and the lesion rows into one key file, in forked workers; node's whole forage day and chase trace for the two card days (CARD's node side); prints no row |
| the reader | `tools/flyDayStage4bAgg.mjs <key> <card>` | the integrity checks, DAY, CARD, EYE, PPL1, the predictions, the reported figures, the verdict |
| the page's half | `brain/flyDayWholePage.mjs` | the day on the card: the orient life on the GPU card, held at the middle tick while forage, the threat (the card chain) and the chase run, then the evening; the record; the night's portrait, drawn |
| the card command | `tools/ship/flyDay.mjs --stage 4b [--tryout]` | the two card days whole; the page's segments kept for PORTRAIT |
| the page | `fly-day.html`, act "the day (stage 4b)" | a registered day 0 to 99; the switches (a chase class, a forage teacher, the Giant Fiber's output); the portrait, the strip; Play, Stop, Measure |
| the pure gate | `tools/ship/flyDayWhole-selfcheck.mjs` | **95/95.** Only try-out lives are run. It covers the constants against 12.2's and 12.3's text, the silenced circuit and the read-out written again, the teachers and the draws, the day in node against each act's own module, the portrait rule written again, the strip against this note, the runner, the reader on scripted files, the page's half in node, the command on a scripted page, the page's text |
| the page gate | `tools/ship/flyDayRun-selfcheck.mjs` (sections 1f, 1g and 2e added) | **47/47** (all sections; the stage-4b ones alone, `--4b-only`, 20/20). 1f: the command's try-out day against node by each act's own rule, and the page's record and stored segments. 1g: the lesion switches on the card (below). 2e: the day act played on a registered day and stopped in its morning (no act's score is made) |
| the sweep | `tools/flyDayWholeSweep.mjs` | **137 mutants, all red, in the first full run:** 121 against the pure gate and 16 against the page gate's stage-4b sections (`--4b-only`: 1f, 1g and 2e). They include the four hooks below and the page's lesion path. No mutant makes a gate run a registered life |

**The older gates**, re-run after the hooks below and after the last edit of `tools/ship/flyDay.mjs`: flyDay-selfcheck 79/79, flyDayCompass-selfcheck 89/89, flyDayForage-selfcheck 111/111, flyDayChase-selfcheck 89/89.

**The older sweeps.** flyDaySweep was re-run in full: 66/66 red. The compass, forage and chase sweeps were checked to apply, not re-run: each mutant still applies once. One mutant text in flyDayChaseSweep (M151) followed stage 4b's edit of the command's stage list. M151 was re-run alone and is red.

**The hooks** in the earlier acts' page modules change nothing when absent:
- flyDayOrientPage's `onStep`: after each tick, the fly as it now stands;
- flyDayPage's `onState`: each frame's state, the LPLC2 units' 0/1;
- flyDayForagePage's `onEvent`: each smell and landing, with the responses drawn;
- flyDayChasePage's `lib`: a given read-out stage (the lesioned one).

The sweep's page mutants cover each hook.

**Where the code says more than 12.2 and 12.3 did** (fixed now, before any registered run is read):
- **The middle tick.** The orient life's ticks are counted from 1. The morning is the ticks t ≤ 1000 (1000 entries in the record), the evening the 500 after.
- **The record.**
  - Forage records its smells only (the 30 decisions), each with the 91 output neurons' responses.
  - The threat records the 57 units' 0/1 per frame and the frames on which the Giant Fiber spiked.
  - The chase records the seen bearing per tick, null before the delay. Its cells are the read-out stage's: the lesioned one on a lesioned day.
- **A point's time** within a band is the tick × 16, as in flyPortrait (12.2 did not name it). The gate holds it to flyPortrait's text.
- **PORTRAIT's tolerance**, 1e-6, is applied to all six numbers of a segment (x1, y1, x2, y2, alpha, width), not to the positions alone. Alpha and width are not px.
- **CARD's rules** are the earlier readers' own code:
  - stage 2's C1 (`tools/flyDayStage2Agg.cardRows`);
  - stage 3's (`tools/flyDayStage3Agg.cardRows`: the visits' seven fields and the return, bit for bit);
  - stage 4a's C1′ (`tools/flyDayStage4aAgg.cardNear`, 1e-9);
  - the threat: node's re-run of the Giant Fiber on the page's N_act (`rerunGf`, equal spikes) and a whole-numbered takeoff frame.
- **REPLAY** compares every field but the clock readings at the top of each act (ms, msMedian, msP95).
- **The card file** keeps the page's segments (float64, base64). The reader checks them against the page's own hash and count.
- **The strip** has seven lines.
  - The acts: the morning and the evening share one line (one fly, one circuit), then forage, the threat and the chase.
  - Then the arbiter (a stand-in), the day (the acts as they are, on one clock) and the night's portrait (a rule chosen by a person).
  - The arbiter, the day and the portrait have no registered verdict, so their lines quote none.
- **The lesion switches on the page** are checked by the page gate's 1g, on a try-out day:
  - The switches: the left eye's LC10a, PPL1 and the Giant Fiber's output.
  - Each act is held against node's same lesioned day by its own rule.
  - The Giant Fiber still spikes, and nothing takes off.
  - `tools/ship/flyDay.mjs` passes a lesion to the page on a try-out only. The registered card run refuses one, and the reader refuses a lesioned card day.
- **The page gate's hardware section** (3) also runs stage 4b's two card days whole, onto one `DAY4B_JSON` line. This is T. It has no registered bound and no row reads it.
- **A slip, said:**
  - I imported the sweep module to count its mutants, and importing it ran the sweep in the working tree. I stopped it during its second mutant: M2, which moves the try-out lesion lives along their own sequence.
  - That file was restored from a copy taken before, and every swept file was compared with two copies. No registered life was run.
  - The sweep itself was then run in three parts, in the working tree and in two hard-link copies of the engine. Each swept file was a real copy in each. Before any mutant ran there, the pure gate passed in one copy (95/95) and the page gate's stage-4b sections in the other (20/20).

**What I saw before the registered runs** (beyond 12.1):
- **DAY on registered days 0 and 1.** I checked the composition on them in node during the build. Every act was bit-equal to its stage's committed record. DAY's forecast (95%) was written before this.
- **The try-out day on the card** (1f; each stage's try-out lives, the LOOM at seed 21, the middle acts at tick 20, the orient life cut at 40):
  - each act held its own rule against node;
  - PORTRAIT, said, not graded: the same count (113,396 segments, 522 strokes) and 6,692 segments not bit-equal. The largest difference was 6.13e-4, in the chase's alpha. The positions differed by at most 1.71e-13 px. The hashes: page ba3deff4, node 930bc61f.
- **Why the portrait differs** (an inference, tested once). The shaded brush (the chase's) gives a point's alpha as base × (1 − d/r), with base = alpha / sqrt(the number of neighbours within r = 24). A neighbour at the radius flips in or out with a last-bit difference in a position (11.7: the page's and node's atan2, sin and cos differ in the last bits).
  - Nudging the positions by 1e-15 changed 66 alphas.
  - 77 pairs lie within 1e-9 of the radius.
  - **So I expect PORTRAIT to miss on the card days.** Its forecast stays as registered (65%).
- **The lesioned try-out day on the card** (1g; the same day):
  - in node, the left eye silenced moves the chase from 600 of 600 scored ticks in front to 139;
  - PPL1 silenced changes forage's choice at 9 of the 30 visits.
- **The lesion try-outs in the key path** (the runner's try-out, 4 lives, 650000001 + 7919k, k < 4; one draw each):
  - **The chase, IN FRONT pooled:**

    | condition | IN FRONT |
    |---|---|
    | intact | 0.978 |
    | the left eye | 0.510 |
    | the left eye's first matched draw | 0.799 |
    | DNa02 left | 0.066 |

  - **Forage, D in PRE:**

    | condition | D in PRE |
    |---|---|
    | intact | 0.633 |
    | PPL1 | 0.121 |
    | PPL1's first draw | 0.617 |

  - **EYE's forecast rested on a different read-out.** Its "why" (one eye costs about 0.9) came from 12.1's raw read-out. On the registered read-out, one eye costs about 0.47 on these four lives, against 0.18 for one draw. The forecasts stay as written.
- **No registered lesion life's score has been seen,** and no registered card day.

**The runs, next, each committed unread and read once with `node tools/flyDayStage4bAgg.mjs brain/flyDay-stage4b.key.json brain/flyDay-stage4b-card.swiftshader.json`:**

```
node tools/flyDayWholeRun.mjs --registered --out brain/flyDay-stage4b.key.json
node tools/ship/flyDay.mjs --stage 4b --out brain/flyDay-stage4b-card.swiftshader.json
```

### 12.8 Stage 4b read (2026-12-22): the registered runs, read once with the reader committed before them

**The files:**
- **The key path:** `brain/flyDay-stage4b.key.json`, made by `node tools/flyDayWholeRun.mjs --registered --workers 3 --out brain/flyDay-stage4b.key.json` (525 s). 12.7's runs block named no `--workers`; three were used, which changes how the lives are split between processes, not what any life computes.
- **The card:** `brain/flyDay-stage4b-card.swiftshader.json`, `node tools/ship/flyDay.mjs --stage 4b` on SwiftShader (402 s). 16.5 MB, most of it the page's portrait segments.
- Both were committed unread at 1f1227797 (sha256 9f8833cf… and 1ff2abd5…) and read once with `node tools/flyDayStage4bAgg.mjs brain/flyDay-stage4b.key.json brain/flyDay-stage4b-card.swiftshader.json`, the reader of 55341aea7.

**VERDICT: SUPPORTED.** DAY, CARD, EYE and PPL1 all hold.

| row | forecast | result |
|---|---|---|
| DAY | 95% | **HOLDS.** 100 of 100 days bit-equal to the committed key files of stages 2, 3 and 4a. (Not blind for days 0 and 1: 12.7) |
| CARD | 85% | **HOLDS** on both days. The orient life by 9.3's C1 (median per-tick difference 0.0085 and 0.0055, bound 0.05). Forage by 10.3's C1. The chase by 11.7's C1′ (largest difference 3.6e-14 and 4.3e-14). The threat: node's re-run of the Giant Fiber gives the page's 5 spikes, and the fly takes off (frames 206 and 200) |
| EYE | 95% | **HOLDS.** IN FRONT intact 0.976. The left eye's 135 LC10a cost 0.586, the right eye's 140 cost 0.965; p = 0.05 for both (no draw costs as much) |
| PPL1 | 95% | **HOLDS.** D in PRE intact 0.716; PPL1's 16 cost 0.552 (p = 0.05) |
| SUPPORTED | 70% | **came** |
| REPLAY | 70% | **CAME.** Every act on both days equals the committed card files of stages 2, 3, 4a and 1b (sky), every field but the clock readings |
| FRONT | 90% | **CAME.** Cost 0.547, p = 0.05 |
| BACK | 85% | **CAME.** Cost 0.001, p = 1 |
| AOTU | 90% | **CAME.** AOTU025 0.388 against AOTU019 0.038: +0.351 (predicted ≥ +0.2) |
| DNA | 90% | **CAME.** DNa02 left silenced 0.064, right 0.063 (predicted < 0.2) |
| PAM | 85% | **CAME.** Cost 0.185 on D in PRE, p = 1: every one of the 19 random sets of 316 cost more (0.339 to 0.663) |
| PORTRAIT | 65% | **DID NOT COME,** as 12.7 expected before the runs. The same segment counts (124,795 and 122,197), but 7,490 and 7,396 segments not bit-equal, the largest difference 1.09e-3 and 5.88e-4 |
| hash equal | 30% | **did not come** (day 0 node f14eb8e4, page 835c82b5; day 1 node c615e584, page 00e02e88) |
| T | - | NOT READ here (12.3) |

**The forecasts' score** (Brier, by code from the reader's lines and 12.4's table): **0.0613 over 13 rows, of which 11 came.** Stage 2's was 0.090, stage 3's 0.0968, stage 4a's 0.1674 (with C1′). PORTRAIT is scored at its registered 65%, though 12.7 said before the runs that I expected it to miss.

**Reported (from the reader's lines):**

| chase class | IN FRONT silenced | cost | its 19 draws' costs |
|---|---|---|---|
| the left eye (135) | 0.391 | +0.586 | 0.139 to 0.242 |
| the right eye (140) | 0.011 | +0.965 | 0.122 to 0.298 |
| FRONT (92) | 0.429 | +0.547 | 0.050 to 0.153 |
| BACK (92) | 0.976 | +0.001 | 0.058 to 0.124 |
| AOTU019 | 0.939 | +0.038 | - |
| AOTU025 | 0.588 | +0.388 | - |
| DNa02 left | 0.064 | +0.912 | - |
| DNa02 right | 0.063 | +0.914 | - |

| forage | D in PRE | D in POST | cost in PRE / POST | its 19 draws' costs in PRE |
|---|---|---|---|---|
| intact | 0.716 | 0.308 | - | - |
| PPL1 (16) | 0.164 | 0.001 | +0.552 / +0.307 | 0.000 to 0.030 |
| PAM (316) | 0.531 | 0.214 | +0.185 / +0.095 | 0.339 to 0.663 |

- **Node's day clock over the 100 days:** the morning 1,000 ticks, forage 5,376 to 7,471 (median 6,516), the chase 800, the evening 500. Node has no threat act.
- **The page's two days:**
  - day 0: morning 0–999, forage 1000–6706, the threat 6707–6918, the chase 6919–7718, the evening 7719–8218;
  - day 1: morning 0–999, forage 1000–7251, the threat 7252–7459, the chase 7460–8259, the evening 8260–8759.
- **Node's portraits of node's own days** (no threat ring): day 0 0e42d08c (113,467 segments), day 1 a7dde544 (111,230).

**Inferences (not rows; untested here):**
- **The two eyes are not equal under this read-out.** Silencing the right eye's LC10a leaves the fly in front on 0.011 of the scored ticks; silencing the left eye's leaves 0.391. Both are far beyond any draw. Why the right eye costs more was not checked. Two candidates, neither tested:
  - the passer's paths may favour one side;
  - with one eye silent, the read-out's odd (left minus right) term is the other eye's alone, a turn bias that helps on one side.
- **PAM is p = 1 because the draws take PPL1 with them.** A random 316 of the pool, the 340 dopamine neurons, silences about 15 of the 16 PPL1 (316/340 of them on average; 12.4's "why"), and PPL1 is the larger cost. PAM's own +0.185 is still a cost. Whether PAM matters more in a task with more reward than punishment was not checked.
- **PORTRAIT.** On the try-out day 12.7 traced the difference to the shaded brush (the chase's). On days 0 and 1 the reader reports only the largest difference, not which brush holds it, so that cause is not confirmed here.

**What REPLAY says.** The page's acts repeat bit for bit across page loads: this run's orient lives, forage days, chase lives and LOOM flights equal the files committed by stages 2, 3, 4a and 1b, each from its own earlier page load. That is one Chromium and one SwiftShader, on two dates.

**NOT CHECKED (beyond 12.6):**
- why the right eye costs more than the left;
- which brush carries the portrait's differences on the card days;
- a lesioned day on the card in a registered run (the page gate's 1g ran one on a try-out day);
- T on the rig.

**The strip** quotes no stage-4b verdict yet: its lines quote the acts' own stages. A line quoting this verdict is a text change for the next stage's build, held by its gate.

Stage 4b is closed, and with it stage 4. Stage 5 (the stealth toggle) is registered next, as section 13, before any of its code.

## 13. STAGE 5 REGISTRATION: the stealth toggle (2026-12-22, written before any stage-5 code exists; Keith: "after stage 4, lets do stage 5 and stage 6")

Section 5's stage 5 (optional): "the stealth toggle, the cuttlefish-striped predator in the engine scene, with the chain's prediction shown beside the stealth series' verdicts." Section 2 already said what the toggle may claim: no loom model in the stealth series reproduced the crabs' moving-stripe effect, so the toggle shows a model's prediction, labelled as one. This section is committed before any of its code.

**The question.**
- **What the series found.** The stealth series' Round 3 (`brain/STEALTH_ROUNDS_WIP.md`) drove Zhao et al.'s model with screen pixels: a dark ellipse looming in a 200 × 150 frame over 118 × 103 degrees, about 0.6 degrees a pixel, with stripes 3 cycles down its height moving down at 4 cycles a second.
  - On the 57-unit lattice (its detector D), the moving stripes halved the Giant Fiber's spikes at r/v 50 ms (30 to 15) and left them at 45 at 100 ms.
  - The first spike came at the same angle on the plain and the moving ellipse: 70.0 and 63.1 degrees on D, 57.3 on the paper's array (A), from the raw table `brain/stealthRound3-results.txt`.
  - Round 3's verdict was NOT SUPPORTED: the stripes do not mask the loom from the LPLC2 array. The series summary (`brain/STEALTH_SERIES_SUMMARY.md`, section 4, item 1): "The fly's looming array is not fooled by the stripes the way the crabs are."
- **What is different in the demo.** The same model sees through the fly's own eye: 757 cells about 5 degrees apart, each a cone of 5 degrees FWHM, through the MOSAIC bridge.
  - A dark band (below) is 10 degrees of the sphere. Near the face's centre it spans about 4 degrees when the ball subtends 34 degrees and about 7.5 at 51 (the range of stage 1b's sky-arm takeoffs), so the eye's cells partly resolve it there. Toward the top and bottom of the face the bands narrow.
  - At the start of RECEDE (80 degrees) a central band spans about 18 degrees: the eye resolves it.
- **So: does the stealth toggle change the fly's escape, in the engine scene, seen through the fly's own eye?** The hypothesis carried over from the series is that it does not.

### 13.1 What was computed before this registration (said first)

Both probes, and a check of the band arithmetic, are scratch scripts, not committed. The probes used one throwaway LOOM (seed 41, which no registered or try-out flight below uses), with stage 1b's sky lead and no takeoff.

- **Probe 1: what the eye sees of the bands** (the answer key's ray casting, 1024 × 512 at ss 2, plain against striped, at the frames where the ball subtends about 15, 25, 35 and 45 degrees):

  | the ball | cells changed by the stripes | the largest change | the mean of those | the moving bands' largest change in one frame |
  |---|---|---|---|---|
  | 15.0° | 42 | 0.046 | 0.005 | 0.001 |
  | 25.4° | 73 | 0.043 | 0.006 | 0.012 |
  | 36.3° | 94 | 0.092 | 0.010 | 0.014 |
  | 46.2° | 127 | 0.094 | 0.012 | 0.025 |

  The ball's edge against the sky is a step of about 0.35 to 0.5 (the ball's luma 0.336 × its shading, the sky 0.684). Through the eye, the stripes are a small dimming of the ball and a weak flicker.
  - Probe 1's bands moved UP as the phase grew (a sign slip; it measured sizes, which the sign does not change). The design below moves them down, and the gate checks the direction.
- **Probe 2: the striped ball on the card** (SwiftShader, size 256; the field below passed to flyEyeFrame through `pieces.buildMovingFields`; the answer key 512 × 256 at ss 2, as stage 1's key path; every 10th frame after the lead, 15 frames × 757 cells):
  - It renders, with no device or page error.
  - The card against the key, by section 47's C4 measure (100 × |card − key|): moving stripes median 0.000, p95 0.001, max 1.078 (the band mesh at 5 degrees); 1.071 at 2.5 degrees; the plain ball 1.063. C4's bound is 0.02, 1.5 and 4.0.
  - The stripes' change on the card has the key's sign at every cell where the key's change exceeds 0.005 (2, 1, 2, 4 and 14 cells at 3.5 to 18.9 degrees).
  - A frame took 165 ms with the 5-degree mesh, 175 ms with the 2.5-degree mesh and 169 ms for the plain ball (medians, no other load).
  - The probe's own check: its plain key equals `flyEngineView.keyEyeView` to 2.8e-17.
- **Not run before this registration:** the chain (the bridge, the model, the Giant Fiber) on any striped ball, any flight below, and anything in node beyond the probes' pictures. **The forecasts on the chain's behaviour (13.4) are not informed by a run.**

### 13.2 Fixed choices

- **The predator** is stage 1's ball: r 1.5 cm, its red [255, 40, 40], lit by FIELD.lamp, the ground off.
- **The bands** are black (Weber contrast 1 against the ball), a stand-in for the cuttlefish's display:
  - **The axis** is horizontal and perpendicular to the line of sight: los = unit(eye − c), ax = unit(up × los), up = world +y, e3 = ax × up (the horizontal toward the eye).
  - **The pattern.** A point of the ball with unit normal n is dark iff frac(6 φ / 2π + phase) < 1/6, with φ = atan2(n · up, n · e3). That is 6 cycles a turn (3 across the half the fly sees), dark a sixth of a cycle.
  - **The phase** is in cycles: STATIC 0; MOVING 0.04 × k, with k the frame index, lead frames included. That is 4 cycles a second at 10 ms a frame, Santon's rate. As the phase grows the bands move to lower φ: DOWN across the face the fly sees.
  - **The frame follows the eye.** ax and e3 are recomputed every frame from the current eye, so after the takeoff the bands still sweep down as the fly sees them.
  - **Why meridians.** A rigid sphere cannot carry latitude bands that move. These bands converge at the left and right limbs. Santon's stripes run across an ellipse body, 3 cycles down its height.
- **The three arms:**
  - PLAIN: stage 1's ball, kind "ball", drawn by the field's own ball fleet;
  - STATIC: the bands still;
  - MOVING: the bands sweeping down (the cuttlefish's).
- **The flights:**
  - seeds 51 to 60 for LOOM, RECEDE and PASS (threatSpec's draws), stage 1b's sky lead, the takeoff on: 30 flights an arm, 90 in all;
  - on the card in the order PLAIN, STATIC, MOVING; within an arm by kind (loom, recede, pass), seeds ascending;
  - the MOSAIC bridge, the fast model (flyModelFast) with the 57 right-side units, the online Giant Fiber, size 256, the ring 2, hearing off on SwiftShader (stage 1's settings).
  - **Seeds 31 to 40 were avoided.** A stage-4b sweep mutant wrote 31 + i into a try-out list; the pure gate it ran against flies no threat (node has no threat act), but I left them out anyway. 41 is the probes' throwaway.
  - The try-outs are seeds 61 to 65.
- **On the card.** A fourth fleet in the eye frame's field: the band mesh.
  - **The mesh:** a unit sphere gridded every 5 degrees, in the angle from the mesh's x axis and in the angle about it, with four vertices a quad. Each quad is one flat colour: black on the dark bands, the ball's red elsewhere, so every band edge lies on a grid line. That is 5,184 triangles, against the plain ball's 5,120.
  - **Its pipeline:** litSphere's "quat" pipeline. The record's extra is the quaternion that takes the mesh's x, y, z to ax, up, e3 and then turns it about ax by 2π × phase / 6. It is computed in the page each frame in float64 and uploaded as float32.
  - **How it reaches the eye frame:** through `createFlyEyeFrame`'s `pieces.buildMovingFields`. That docstring calls `pieces` a gate's, so this is the first page to pass it.
  - flyEyeFrame, flyMovingField, gpuDriven and litSphere are not edited.
- **The answer key.** radianceAlong's arithmetic, with the band at the hit point:
  - the hit's unit normal is turned into the mesh's frame by the inverse of the same quaternion;
  - it is dark iff frac(6 atan2(m_y, m_z) / 2π) < 1/6. The scratch check of the arithmetic: this agrees with the world-frame test above on 20,000 random normals and phases, and an edge on the face's centre line moves down 0.042 radians per 0.04 of phase (2π × 0.04 / 6).
  - A lit point is shaded as the plain ball's (shadeAt, emissive 0); a dark point is 0.
  - The eye's values are taken from a panorama of 512 × 256 at ss 2, as stage 1's key path.
- **The scene each frame.** `brain/flyDay.runThreat` builds each frame's scene with `worldScene(c)`. Stage 5 adds an option `sceneOf(c, k, P)`; absent, the scene is `worldScene(c)` as now. Stage 1's gates are re-run after it, and flyDaySweep in full.
- **The key path in node:** the same 90 flights through the answer key's eye, the same bridge, model and online Giant Fiber, the takeoff on.
- **What the card file keeps.**
  - Every flight's N_act series, spikes, first-spike and takeoff frames, and eye positions.
  - For the STATIC and MOVING arms' LOOM flights: the page's 757 cell values (float32, base64) at every 10th frame from the end of the lead (k = 50, 60, ...) and at the takeoff frame, with the eye at each.

### 13.3 Rows

| row | what | rule |
|---|---|---|
| **GF** (integrity) | Node's re-run of the Giant Fiber on the page's own N_act, every card flight (`rerunGf`) | Equal spikes on all 90, or nothing is weighed |
| **PLAIN** (integrity) | The PLAIN arm on the card: stage 1's D1 rule (`d1Of`): LOOM takes off before the flight's last frame, RECEDE and PASS do not spike | 30 of 30, or nothing is weighed |
| **PICTURE** | The card's cell values against the striped key's, at the stored frames of the MOVING arm's 10 LOOMs, for the card's own views (its eye at each frame) | Section 47's C4: 100 × \|card − key\| over every stored value, median ≤ 0.02, p95 ≤ 1.5, max ≤ 4.0 |
| **STRIPE** | The MOVING arm on the card, by D1's rule | 30 of 30 |
| **SHIFT** | Each LOOM's takeoff frame on the card, MOVING minus PLAIN | \|difference\| ≤ 2 frames on all 10 |
| STATIC | The STATIC arm on the card, by D1's rule | Predicted 30 of 30 |
| STILL | Each LOOM's takeoff frame on the card, STATIC minus PLAIN | Predicted \|difference\| ≤ 2 on all 10 |
| KEY | The key path's D1 outcome against the card's, every flight of every arm | Predicted equal on all 90 |
| reported | Spikes, the N_act peak, the first-spike angle and the takeoff frame per flight and arm, card and key; STATIC's PICTURE numbers; the key path's SHIFT | - |
| T (rig only) | The striped frame's time on a hardware adapter | NOT READ here |

**The verdict:**
- **SUPPORTED** (the fly's chain is not fooled by the toggle): GF, PLAIN, PICTURE, STRIPE and SHIFT all hold.
- **NOT SUPPORTED:** GF, PLAIN and PICTURE hold, and STRIPE or SHIFT misses. The cuttlefish's moving stripes then change the chain's escape through the fly's own eye: a prediction Round 3's pixels did not make.
- **If PICTURE misses** (GF and PLAIN holding), STRIPE and SHIFT are not weighed. The card does not show the stripes as the key does, so its answer is not the stripes' answer. The key path's rows are reported.
- If GF or PLAIN misses, nothing is weighed.

**What each miss would say:**
- **STRIPE** missing by a false alarm: the moving bands alone drive the LPLC2 array, likely where the eye resolves them (RECEDE's first frames).
- **STRIPE** missing by a lost takeoff: the stripes mask the loom.
- **SHIFT** missing: the stripes move the takeoff by more than 2 frames. The direction is reported. An earlier takeoff would point to the bands' black edges driving the units harder than the ball's own edge; that would be a question for a later round, not a finding of this one.

### 13.4 Forecasts (written now, before any stage-5 code)

| row | forecast | why |
|---|---|---|
| GF | 97% | Equal in every card run so far (stages 1, 1b and 4b) |
| PLAIN | 88% | Stage 1b's sky arm was 30 of 30 on seeds 11 to 20, and the two extras were silent. These are fresh seeds |
| PICTURE | 85% | Probe 2 gave max 1.08 against the bound's 4.0 on one flight. Untested: the views after a takeoff, and nine more flights |
| STRIPE | 75% | No chain has seen a striped ball yet. Zhao's units multiply their four arms' outward motion (Round 3's registration: "the unit needs all four arms"), and the bands move one way, so bands alone should not drive a unit. The risk is where the eye resolves them: RECEDE starts at 80 degrees, where a central band spans about 18 degrees, and the ball appears there out of the sky lead |
| SHIFT | 70% | Through the eye the stripes are a small dimming (probe 1: at most 0.094 a cell, a flicker of at most 0.025 a frame). Round 3's fine pixels did not move the first spike on its looming detectors (A, C and the lattice D); only the additive control B fired earlier, being a motion detector. In the engine view series, changing the ball's contrast (its colour channel) moved the first spike by 0 to 1 frames (FLY_ENGINE_VIEW_WIP section 13, C2 and C5) |
| SUPPORTED | 50% | The product of the five is about 0.38. It is lifted because STRIPE and SHIFT both say "the stripes change little" and are not independent |
| STATIC | 80% | As STRIPE without the motion; static bands only dim the ball |
| STILL | 75% | As SHIFT |
| KEY | 75% | The card and the key gave the same verdicts in section 47's flights, but 90 flights on fresh seeds have not been compared. A borderline flight (stage 1's PASS fired with an N_act peak of 1) can go either way |

### 13.5 The build (after this commit), the runs, the cost

- **The one edit of an older module:** `brain/flyDay.mjs`, runThreat's `sceneOf` option (above), which changes nothing when absent.
- **The pure module:** `brain/flyDayStealth.mjs`. It holds:
  - the bands: the frame, the phase and the quaternion;
  - the band mesh;
  - the striped answer key: radiance and the eye's values;
  - each arm's `sceneOf`;
  - the registered and try-out flights.
- **The page half:** `brain/flyDayStealthPage.mjs`. It holds the striped field and the threat act with an arm (`stealthActOnCard`): stage 1's act, with the arm's field and scenes, keeping the stored frames. The gate holds its PLAIN arm equal to `brain/flyDayPage.threatActOnCard` on try-out flights.
- **The key path:** `tools/flyDayStealthRun.mjs --registered | --tryout`, in forked workers, into `brain/flyDay-stage5.key.json`.
- **The card:** `tools/ship/flyDay.mjs --stage 5 [--tryout]`, into `brain/flyDay-stage5-card.swiftshader.json`.
- **The reader:** `tools/flyDayStage5Agg.mjs <key> <card>`, committed before either file. It computes PICTURE's key values itself, for the card's stored views.
- **The page:** `fly-day.html`.
  - The threat act gets the toggle: plain (stage 1), static stripes, moving stripes (the cuttlefish).
  - Beside the toggle go the series' verdicts, quoted: Round 3's (NOT SUPPORTED: the stripes do not mask the loom from the LPLC2 array), the summary's section 4, item 1, and section 2's note that the toggle shows a model's prediction. This section's verdict follows once it is read.
  - The strip's day line quotes 12.8's verdict, as 12.8 said.
- **The gates:** `tools/ship/flyDayStealth-selfcheck.mjs` (pure) and new sections of `tools/ship/flyDayRun-selfcheck.mjs` (the page), with a mutation sweep of both. The older gates and sweeps are re-run or re-checked after the edits.
- **Order:** both runs are committed unread, then read once.
- **Estimated cost:**
  - the card: 90 flights of about 200 frames at about 0.17 s a frame, about 50 minutes on SwiftShader;
  - the key path: about 0.15 s a frame in node, about 45 minutes in one thread, or 12 on four workers;
  - the reader: about a minute (PICTURE's key frames).

### 13.6 NOT CHECKED (planned)

- **The stripes:**
  - latitude bands on a body that is not rigid;
  - Santon's ellipse body, or any light predator (the demo's ball is darker than the sky);
  - contrasts other than black bands;
  - bands moving up or sideways;
  - other rates, such as one tuned to the approach.
- **The animals:**
  - the crab model in the engine scene (the series' crab results stay where they are);
  - any claim about a real fly or cuttlefish: this is the model's prediction through a model eye.
- **The scene:**
  - the ground on;
  - more than one predator;
  - leads other than the sky lead.
- **The model:**
  - SMOOTH (only MOSAIC);
  - the Giant Fiber after the takeoff, beyond the spike count reported;
  - Zhao's own eye map (the generic eye only, as stage 1).
- **The rig's time** (T), here.

### 13.7 Stage 5 built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**What exists.**

| part | file | what it does |
|---|---|---|
| the bands, the mesh, the key | `brain/flyDayStealth.mjs` | 13.2's constants; the bands' frame, phase and rule; the quaternion that takes the mesh's frame to the bands' (`bandQuat`); the band mesh; the striped answer key (`radianceStriped`, `keyEyeStriped`); each arm's `sceneOf`; the flights, the stored frames, PICTURE's measure |
| the scene option | `brain/flyDay.mjs` (runThreat's `sceneOf`) | frame k's scene from `sceneOf(c, k, P)` when it is given; `worldScene(c)` otherwise, as before |
| the words | `brain/flyDayStealthText.mjs` | the lines beside the toggle, with the series' verdicts quoted, and the check that each quote is in its section of its file. Stage 5's own verdict is null until 13.8 |
| the page's half | `brain/flyDayStealthPage.mjs` | the striped field (the band mesh as a fourth fleet on litSphere's quat pipeline, its quaternion each frame) and `stealthActOnCard`: stage 1's act with an arm, keeping 13.2's stored frames |
| the key path | `tools/flyDayStealthRun.mjs --registered \| --tryout` | the 90 flights through the striped key, in forked workers, into one key file; prints no row |
| the reader | `tools/flyDayStage5Agg.mjs <key> <card>` | the integrity checks, GF, PLAIN, PICTURE (its key values computed here, for the card's stored views), STRIPE, SHIFT, the predictions, the reported figures, the verdict |
| the card command | `tools/ship/flyDay.mjs --stage 5 [--tryout]` | the 90 flights on the card (the try-out: four) |
| the page | `fly-day.html`, the threat act's "predator" toggle | plain (stage 1), still stripes, moving stripes (the cuttlefish); Play runs one flight, Measure the arm's 30 registered flights; the quoted words beside it |
| the pure gate | `tools/ship/flyDayStealth-selfcheck.mjs` | **112/112 checks, about 5 s.** Only try-out flights are run. It covers the constants against 13.2's and 13.3's text, the bands and the quaternions written again, the mesh, the striped key against radianceAlong, the scenes and runThreat's `sceneOf`, the flights and stored frames, PICTURE's measure, the quotes against their files, the page's half in node, the page's text, the runner, the reader on scripted files, the command on a scripted page |
| the page gate | `tools/ship/flyDayRun-selfcheck.mjs` (sections 1h and 2f added, stage 5 in section 3) | **60/60 over all its sections (651 s)**, run after both stage-5 sweeps (the stage-5 sections alone, `--5-only`: 13/13). 1h: the command's try-out against the striped key (below), the PLAIN arm against stage 1's act, the key runner's try-out. 2f: the toggle played on MOVING's LOOM 61 |
| the sweep | `tools/flyDayStealthSweep.mjs` | **141 mutants, every one red on its first full run, none green, none failing to apply:** 127 against the pure gate (about 10 minutes) and 14 against the page gate's stage-5 sections (`--page`: the gate with `--5-only`, about 6.6 minutes a mutant, 92 minutes in all) |

**The older gates** were run after the last edits of `tools/ship/flyDay.mjs`, `brain/flyDayWhole.mjs` and `fly-day.html`, and again after both stage-5 sweeps. The second run: flyDay 79/79 (2 s), flyDayCompass 89/89 (35 s), flyDayForage 111/111 (27 s), flyDayChase 89/89 (10 s), flyDayWhole 95/95 (36 s). The sha256 of all 14 changed and new files was the same before and after it and mutant 151's run below.

**The older sweeps.**
- flyDaySweep in full, since `brain/flyDay.mjs` changed: 66/66 red.
- The others with `--dry` (every mutant still applies once to the edited files): flyDayCompassSweep 68/68, flyDayForageSweep 107/107, flyDayChaseSweep 175/175, flyDayWholeSweep 137/137.
- flyDayChaseSweep's mutant 151, whose text changed with the command's stage list, run alone: red.

**Where the code says more than 13.2 and 13.3** (fixed now, before any registered run is read):
- **A stored frame's view.** A stored frame keeps the fly's eye at that frame. PICTURE's key for it is the flight's scene at that frame, rebuilt from the flight and the stored eye (`viewScene`), seen from the pose of that eye. After a takeoff, runThreat makes the pose from the moved eye with the default orientation, so this is the card's own view.
- **PICTURE's numbers** are flyEngineView's `errorStats` (100 × |card − key|) over every value of every stored frame of the arm's 10 LOOMs, pooled, as section 47's C4.
- **The integrity checks** (any failure: nothing is weighed):
  - the files' rounds and section, neither a try-out;
  - the key's constants equal to 13.2's (`STEALTH`), 57 units, the card at 256 with 757 cells;
  - every flight in 13.2's order, on its registered path (its frames and lead), with whole series and its own D1 the rule's;
  - the stored frames exactly 13.2's, with the flight's eye and 757 values each, and none on the other flights;
  - no page error, and a sha256 recorded for each module the key path is made of.
- **The key file's module hashes are reported against the files, not checked.** A later edit of a module (such as 13.8's text line) does not unmake the run; the reader names the modules that differ.
- **The band mesh's colours** are flat per quad, by the mesh's own rule at the quad's middle. The 5° grid divides the bands' 10°, so every band edge is a grid line. The mesh is still facets against the key's true sphere, which shows in PICTURE at the silhouette and the band edges.
- **The page gate's 1h** grades PICTURE on the try-out's two striped LOOMs (the try-out is no registered flight), and holds the card's MOVING minus STATIC to the key's: correlation at least 0.9 over the cells where either differs.
  - Its first version was a sign test per cell where the key's two arms differ by more than 0.005. That is finer than the card's own error per value. It failed on 1 cell of 137: frame 70, cell 406. There, the key's arms differ by 0.0054 and the card's by −0.0026, and the card's STATIC value is 0.0082 off the key.
  - At twice the card's error, a sign test is implied by PICTURE. So I replaced it with the correlation, before any registered run. This is a change to a gate, not to a row.
- **The gates as first written.** The pure gate's first run failed 8 of its 109 checks. Each was an error in the gate's own arithmetic: a quad's middle at the poles, `/1.5` against `*(1/1.5)`, the base64 length, the stored-frame counts, a tampered flight that never spiked, and an ill-posed test of small differences. While writing the sweep's mutants I then strengthened the pure gate in seven places, before the sweep's first run: the quote check's negative test, the two refusal messages (an arm's and `sceneOf`'s), a module hash that is not hex, the mesh's winding, the marker's size in the key test, and the worker's text with the try-out's takeoff required. The page gate's first `--5-only` run failed its sign test (above).
- **The page's seed box** now goes to 65 (it went to 20), so the try-out seeds 61 to 65 can be played. That reaches stage 1's plain act too; the page is a viewer, and none of its plays is a run of record.
- **The page gate's section 3** (hardware only) also runs stage 5's 90 card flights, onto one `DAY5_JSON` line. This is T. It is not read here.
- **An older module edited beyond 13.5's "one edit"** (said). 13.5's page item listed it, but its "one edit" line did not:
  - `brain/flyDayWhole.mjs`'s strip: the day's line now quotes 12.8's verdict ("VERDICT: SUPPORTED."), as 12.8 said. The edit is text only. The stage-4b key file recorded this module's earlier sha256; stage 4b's reader checks that the hashes are there, not their values, so its reading stands.
  - Three gate files followed: flyDayWhole-selfcheck (its strip rows, seven quotes with 12.8's last, and its refused-stage example, `--stage 6` now that 5 is a stage), flyDayChaseSweep (its mutant of the command's stage list) and flyDayRun-selfcheck (its older sections, skipped under `--5-only` as under `--4b-only`).

**What I saw before the registered runs** (beyond 13.1):
- **The key's try-out** (`node tools/flyDayStealthRun.mjs --tryout --workers 4`, 59 s):
  - PLAIN, STATIC and MOVING on LOOM 61: 187 frames (50 of them the lead), 20 spikes, the first spike and the takeoff at frame 181, D1 met, N_act's peak 2. The three arms gave the same numbers.
  - MOVING on RECEDE 62: 192 frames, no spike, D1 met.
- **The card's try-out** (`node tools/ship/flyDay.mjs --stage 5 --tryout`, 137 s for the four flights):
  - each flight equal to the key's in its spikes (20 on the LOOMs, none on the RECEDE), the N_act peak (2), the first-spike angle (45.18°) and the takeoff frame (181);
  - node's re-run of the Giant Fiber equal on all four;
  - PICTURE: STATIC median 3.0e-6, p95 6.6e-5, max 1.198 over 15 frames; MOVING median 3.0e-6, p95 7.4e-5, max 1.198;
  - the card's STATIC and MOVING differ by up to 0.055 a cell at frame 181, as the key's do (correlation 0.998), and not at all at frames 50 and 150, where MOVING's phase is a whole number of cycles.
- **So on the try-out seed 61, the stripes changed nothing the rows read.** All three arms took off at the same frame. The forecasts stay as written (13.4).
- **The pure gate's one key-path flight** (MOVING's LOOM 61 at a 64 × 32 panorama): 20 spikes, takeoff at 183. Said; it is no row.
- **No registered flight has been run**, on the card or the key path.
- **The cost, measured on the try-outs:** the card about 34 s a flight (about 51 minutes for the 90; 13.5 said 50); the key path about 54 s of CPU a flight (about 20 minutes on four workers; 13.5 said 12).

**NOT CHECKED (added):** the page's Measure with stripes (it would run 30 registered flights; the gate plays one try-out flight); the card on a hardware adapter; hearing on.

**The runs, next, each committed unread and read once with `node tools/flyDayStage5Agg.mjs brain/flyDay-stage5.key.json brain/flyDay-stage5-card.swiftshader.json`:**

```
node tools/flyDayStealthRun.mjs --registered --workers 4 --out brain/flyDay-stage5.key.json
node tools/ship/flyDay.mjs --stage 5 --out brain/flyDay-stage5-card.swiftshader.json
```

### 13.8 Stage 5 read (2026-12-22): the registered runs, read once with the reader committed before them

**The files:**
- **The key path:** `brain/flyDay-stage5.key.json`, made by `node tools/flyDayStealthRun.mjs --registered --workers 4 --out brain/flyDay-stage5.key.json` (1,298 s; 13.7 said about 20 minutes). Committed unread at c76169561 (sha256 8ea80e59…).
- **The card:** `brain/flyDay-stage5-card.swiftshader.json`, `node tools/ship/flyDay.mjs --stage 5` on SwiftShader (3,187 s, 35.4 s a flight; 13.7 measured about 34 on the try-outs). 5.3 MB. Committed unread at 40abf2d47 (sha256 b7938b56…).
- Read once with `node tools/flyDayStage5Agg.mjs brain/flyDay-stage5.key.json brain/flyDay-stage5-card.swiftshader.json`, the reader of 941db2ab5 (72 s).

**VERDICT: SUPPORTED.** GF, PLAIN, PICTURE, STRIPE and SHIFT all hold.

| row | forecast | result |
|---|---|---|
| GF | 97% | **HOLDS.** Node's re-run of the Giant Fiber on each card flight's own N_act gives its spikes on 90 of 90 |
| PLAIN | 88% | **HOLDS.** 30 of 30 by D1's rule |
| PICTURE | 85% | **HOLDS.** MOVING's 10 LOOMs, 172 stored frames, 130,204 values, the card against the striped key: median 0.000, p95 0.000, max 1.185 (bounds 0.02, 1.5 and 4.0) |
| STRIPE | 75% | **HOLDS.** MOVING 30 of 30 by D1's rule |
| SHIFT | 70% | **HOLDS.** MOVING minus PLAIN: 0 frames on all 10 LOOMs |
| SUPPORTED | 50% | **came** |
| STATIC | 80% | **CAME.** 30 of 30 |
| STILL | 75% | **CAME.** STATIC minus PLAIN: 0 frames on all 10 |
| KEY | 75% | **CAME.** The key path's D1 outcome equals the card's on 90 of 90 |
| T | - | NOT READ here (13.3) |

**The forecasts' score** (Brier, by code from the reader's lines and 13.4's table): **0.0673 over 9 rows, all 9 came.** Stage 2's was 0.090, stage 3's 0.0968, stage 4a's 0.1674, stage 4b's 0.0613. With every row coming, the score is the forecasts' own doubt; SUPPORTED's 50% is its largest term.

**Reported (from the reader's lines):**
- STATIC's PICTURE: 172 stored frames, 130,204 values: median 0.000, p95 0.000, max 1.359.
- The key path by D1's rule: PLAIN, STATIC and MOVING 30 of 30 each; MOVING minus PLAIN and STATIC minus PLAIN 0 frames on all 10 LOOMs.
- The key file's modules are the files as they are now (sha256).
- Each flight's line, card | key (its spikes, N_act peak, first-spike angle and takeoff frame): the card's equals the key's on all 90 (by code from the lines). On each of the 30 kind-and-seed pairs, the three arms' lines are equal (by code).
- The LOOMs, the same in all three arms and on both paths:

| seed | spikes | N_act peak | first spike | takeoff frame |
|---|---|---|---|---|
| 51 | 5 | 1 | 36.15° | 177 |
| 52 | 20 | 3 | 51.42° | 190 |
| 53 | 20 | 3 | 52.22° | 192 |
| 54 | 5 | 1 | 34.30° | 205 |
| 55 | 5 | 1 | 41.80° | 185 |
| 56 | 5 | 1 | 39.51° | 220 |
| 57 | 5 | 1 | 38.58° | 223 |
| 58 | 5 | 1 | 39.85° | 202 |
| 59 | 20 | 2 | 51.05° | 230 |
| 60 | 20 | 2 | 53.30° | 210 |

- RECEDE and PASS: no spike in any arm, on either path.

**What it says.** Through the fly's own model eye (the card's, held to the striped key by PICTURE), neither still nor moving stripes changed the chain's escape on these 90 flights. This agrees with the series' summary ("The fly's looming array is not fooled by the stripes the way the crabs are"), now through the engine's scene and the fly's eye rather than Round 3's fine pixels. It is the model's prediction, not a claim about a real fly or cuttlefish. The flights are stage 1's approach: Round 3's partial effect at its fast approach (50 ms) was not tested here.

**Inferences (not rows; untested here):**
- The reader compares the flights' integer summaries. Whether the stripes changed any frame's N_act, or any unit's response below those summaries, was not read.
- Why nothing moved: through the eye the bands are a small dimming (13.4's probe 1: at most 0.094 a cell). Whether wider bands, a slower ball or a nearer start would show an effect was not checked.

**Said before the reading** (in the card file's commit, 40abf2d47):
- For about two minutes of the card run (1797945586 to 1797945719), a stray process ran beside it: the stage-1 sweep (`tools/flyDaySweep.mjs`, which has no `--dry`), started by mistake in a scratch copy of the tree, with a copy of the tree (970 MB) just before it.
- It mutated and restored only the copy's files; git status showed the repository untouched. One gate process ran at a time, on one of the four cores.
- Stage 5's frame times are information only, and no row reads them. At the run's mean pace that window is about flights 35 to 39 (an inference).

**NOT CHECKED (beyond 13.6):**
- the N_act series and the units' responses between arms, frame by frame;
- Round 3's fast approach through the engine's eye;
- other band widths, counts or speeds than 13.2's;
- the striped predator in the day act;
- the card on a hardware adapter (T).

**The page's words now quote this verdict.** `brain/flyDayStealthText.mjs`'s `STAGE5_VERDICT` is the sentence below, quoted from this section. The edit is text only, and the module is outside the key file's modules (13.7).

> SUPPORTED: through the fly's own model eye, neither still nor moving stripes changed the escape. On every seed the striped predator gave the plain one's spikes, peak, first-spike angle and takeoff frame, and no striped RECEDE or PASS spiked.

Its gates hold it to this section: the stealth gate's section 9 (the quote is in 13.8 and not in 13.7, and the page's last line quotes it) and the page gate's 2f (the page's box shows it).

After the edit: the stealth gate 112/112 (5 s); the page gate's stage-5 sections (`--5-only`) 13/13 (342 s). The sweep's mutant 73 now unquotes the verdict, and a new mutant 128 changes a word of the quote. Both are red, and all 142 of the sweep's mutants apply once.

Stage 5 is closed. Stage 6 (the CPU eye) was registered before it was read, as section 14.

## 14. STAGE 6 REGISTRATION: the CPU eye, the threat act without WebGPU (2026-12-22, written before any stage-6 code exists; Keith: "after stage 4, lets do stage 5 and stage 6")

**Stage 6 is defined here.** Section 5 lists five stages, and Keith asked for a sixth. None was written down, so this section takes the item section 4 left open: "Desktop with WebGPU first; a CPU fallback for the chain is a later question." Stage 1's NOT CHECKED list also named "SwiftShader or CPU fallbacks". This reading of "stage 6" is mine, not Keith's. If he meant another stage, this one stands on its own and the other gets its own section.

**Where things stand.**
- fly-day.html's threat act needs a WebGPU device, because the card renders the eye's view. A page with no device gets no threat act.
- On this container's software WebGPU (SwiftShader), a card frame is slow. Stage 5's try-out gave a median of 172 ms for the whole frame, 167 ms of it the eye.
- The views are drawn on 2D canvases. Only the eye needs WebGPU.

**The question.** Can the threat act, with stage 5's toggle, run on the CPU in real time, while showing the fly exactly the eye the answer key shows it?

**The CPU eye** is the answer key made fast: flyEngineView.keyEyeView (for PLAIN) and flyDayStealth.keyEyeStriped (for STATIC and MOVING), at stage 1's key settings of 512 × 256, ss 2.
- With the ground off (the threat act's scenes), every ray that misses the predator returns the sky. A pixel whose sub-samples all miss holds the sky's value, by panoramaFromFunction's own sum.
- So only the pixels near the predator need their rays: those whose centre lies within the ball's angular radius, plus the largest angle from a pixel's centre to one of its sub-samples, plus a margin.
- Each cell's value is flyEyeView's gather: a fixed weighted sum over a fixed list of pixels, in a fixed order. The lists and the weights can be computed once.

### 14.1 What was computed before this registration (said first)

The probes are scratch scripts, not committed.
- **Where they ran.** In a copy of the engine's code taken before stage 5's page sweep, on throwaway flights of seed 66, which no registered or try-out flight below uses. All used stage 1b's sky lead with the takeoff on.
- **Their times are high.** They were measured while stage 5's page sweep or page gate ran on the same four cores.

- **Probe 1: smaller panoramas instead.** keyEyeView at smaller sizes against 512 × 256 at ss 2, on every third frame of LOOM 66 (the flight driven by the full key), by section 47's C4 measure. That measure is 100 × |cpu − key|, with the bounds median 0.02, p95 1.5 and max 4.0:

  | panorama | median | p95 | max |
  |---|---|---|---|
  | 64 × 32, ss 1 | 0.000 | 0.000 | 34.4 |
  | 96 × 48, ss 1 | 0.000 | 0.000 | 19.4 |
  | 128 × 64, ss 1 | 0.000 | 0.000 | 11.7 |
  | 128 × 64, ss 2 | 0.000 | 0.000 | 6.0 |
  | 192 × 96, ss 1 | 0.000 | 0.000 | 7.3 |
  | 256 × 128, ss 1 | 0.000 | 0.000 | 5.6 |

  Most cells see only sky, so the median and p95 are 0. Near the ball every size misses C4's max, because a far, small ball is point-sampled. **So the CPU eye keeps the key's own panorama.**
- **Probe 2: the CPU eye against keyEyeView on PLAIN's LOOM 66.**
  - It was bit-equal on all 54 frames compared (every fourth frame). The flight, driven by the CPU eye's own values, had 213 frames, 5 spikes and the takeoff at 203.
  - Its setup took 201 ms. The largest centre-to-sub-sample angle was 0.2486 degrees (measured); the margin was 0.02 radians.
  - Its time a frame (contended): median 4.18 ms, p95 10.42, max 30.16. Pixels traced: median 102, max 2,584.
- **Probe 3: the page's arithmetic against node's.** 200,000 random inputs each, in this container's headless Chromium and in node (V8 12.4):

  | function | outputs that differ | the largest relative difference |
  |---|---|---|
  | acos | 15,109 | 2.2e-16 |
  | asin | 11,925 | 2.2e-16 |
  | atan2 | 35,727 | 2.2e-16 |
  | sin | 6,622 | 2.2e-16 |
  | cos | 6,555 | 2.2e-16 |
  | exp | 19,268 | 2.2e-16 |
  | pow | 20,013 | 2.2e-16 |
  | sqrt, hypot | 0 | - |

  Each difference is the last bit. **So the page's CPU eye cannot be bit-equal to node's**, and the page is compared with node by outcomes (14.3).
- **Probe 4: the CPU eye with the striped kind** (flyDayStealth.lumaStriped, MOVING's LOOM 66): bit-equal to keyEyeStriped on all 36 frames compared (every sixth). The flight took off at 203. Time a frame (contended): median 4.94 ms, p95 15.97, max 51.64.
- **Probe 5: the work by kind, PLAIN and MOVING on seed 66** (contended):

  | flight | frames | pixels traced: median / p95 / max | frames over 2,000 | ms a frame, PLAIN: median / p95 / max | MOVING |
  |---|---|---|---|---|---|
  | LOOM | 213 | 102 / 1,542 / 2,584 | 5 | 5.17 / 14.19 / 35.55 | 4.81 / 15.29 / 21.50 |
  | RECEDE | 201 | 100 / 2,075 / 14,336 | 11 | 5.48 / 11.29 / 100.40 | 5.50 / 18.11 / 103.03 |
  | PASS | 198 | 1,711 / 1,720 / 1,721 | 0 | 9.28 / 14.48 / 25.36 | 14.39 / 19.63 / 23.55 |

  - RECEDE starts near: 14,336 pixels at its first frame after the lead, 2,330 by its tenth.
  - PASS 66 circles the fly at 5.8 cm (the ball 30 degrees across), from azimuth 95 degrees through the panorama's seam at 180. During the sky lead, 14 pixels are traced (the hidden ball, DAY_THREAT.hide).
  - **Against keyEyeView (PLAIN):** bit-equal at PASS 66's frames 0, 40, 60, 80, 120 and 160, at all 18 of its frames 180 to 197 (the seam), and at all 10 of RECEDE 66's frames 50 to 59.
- **The page's other parts**, from stage 5's card try-out file (753 frames, this container's Chromium):
  - the three views drawn: median 3.40 ms (p95 5.00, max 25.6);
  - the model step: 1.0 ms (p95 1.6);
  - the bridge: 0.2 ms;
  - the Giant Fiber: at most 0.2 ms.
- **Not run before this registration:** the CPU eye in a page, any flight below, and the CPU eye with nothing else running. **The forecast on D3-CPU (14.4) is informed by the probes' contended times.**
- **Stage 5's registered runs** were running while this section was written. None of their results had been read, and nothing here depends on them.

### 14.2 Fixed choices

- **The CPU eye** (`brain/flyDayCpuEye.mjs`, new):
  - **Built once per eye:**
    - each cell's gather list (pixel indices and weights) in flyEyeView.gatherDetail's order and arithmetic, with its weight sum;
    - each pixel's sub-sample directions, as panoramaFromFunction computes them.
  - **Each frame:**
    1. The panorama is filled with the sky's pixel value: panoramaFromFunction's mean of ss × ss sky lumas.
    2. A pixel is traced if its centre is within asin(r / d) + the largest centre-to-sub-sample angle + 0.02 radians of the ball's centre direction, where d is the eye's distance from the ball's centre. A traced pixel's value is panoramaFromFunction's mean of its ss × ss sub-samples, by the arm's luma: flyEngineView.lumaAlong for PLAIN, flyDayStealth.lumaStriped for STATIC and MOVING.
    3. Every cell is gathered from its list. A cell may instead take a value computed once from an all-sky panorama by the same loop, when none of its pixels was traced.
  - An eye within a ball traces every pixel. A scene with the ground on, or more than one ball, is refused.
- **The page** (`brain/flyDayCpuPage.mjs`, new): stage 5's act (13.2's arms, the MOSAIC bridge, flyModelFast on the 57 right-side units, the online Giant Fiber, the takeoff on, stage 1b's sky lead, the views drawn as stage 1's), with its values from the CPU eye instead of the card.
  - It needs no device and no warm-up. The CPU eye is built before the first flight's clock is read. The card's settings (its size, ring and hearing) do not apply.
  - **fly-day.html** offers the eye as a switch on the threat act (the card or the CPU). With no WebGPU device it uses the CPU, and says so. The other acts still need the card. Its seed box goes to 85, so the try-outs can be played.
- **The flights:**
  - PLAIN, STATIC and MOVING × LOOM, RECEDE and PASS × seeds 71 to 80, in stage 5's order: 90 flights.
  - The try-outs are seeds 81 to 85. Seed 66 is the probes' throwaway, and 67 to 70 are not used.
- **The page run:** `tools/ship/flyDay.mjs --stage 6`, in headless Chromium on this container, with no WebGPU device requested.
  - **Stored frames:** every flight's every 10th frame from the end of the lead (k = 50, 60, ...) and its takeoff frame.
  - **The page's own key:** after all 90 flights are run and timed, the page computes the answer key (keyEyeView or keyEyeStriped, 512 × 256 at ss 2) at each stored frame's view, in the same page, and compares it bit for bit with the CPU eye's values there.
  - **The file keeps** every flight's N_act series, spikes, first-spike and takeoff frames, eyes and frame times. It also keeps the CPU eye's values at the stored frames (float64, base64), and the page's key comparison at each.
- **The node run:** `tools/flyDayCpuRun.mjs --registered`, the same 90 flights on the CPU eye in node, in forked workers.
  - At every frame it also computes the answer key and compares it with the CPU eye's values bit for bit.
  - Each flight is driven by the CPU eye's values.
- **The whole frame** of D3-CPU is stage 1's: the world step, the eye, the bridge, the model's step, the online Giant Fiber and the views drawn, on performance.now(). It covers every frame of the 90 flights, with no slow motion.
  - **The machine is this container**: four cores, the page's main thread, nothing else running.
  - It is a CPU, so this is not the rig's T. Its result belongs to this machine and is labelled so.

### 14.3 Rows

| row | what | rule |
|---|---|---|
| **GF** (integrity) | Node's re-run of the Giant Fiber on the page's own N_act, every page flight (`rerunGf`) | Equal spikes on all 90, or nothing is weighed |
| **EXACT** | In node, the CPU eye's values against the answer key's, at every frame of every flight | Bit-equal at every frame of all 90 |
| **EXACT-PAGE** | In the page, the CPU eye's values against the page's own answer key, at the stored frames | Bit-equal at every stored frame of all 90 |
| **D3-CPU** | The page's whole frame on the CPU eye | Median ≤ 16.7 ms and p95 ≤ 33 ms (stage 1's D3; the nearest rank, `flyDayStage1Agg.nearestRank`), over every frame of the 90 flights |
| SAME | The page's N_act series against node's run of the same flight | Predicted: equal at every frame of all 90 |
| D1-SAME | The page's D1 outcome (stage 1's rule, `d1Of`) against node's | Predicted: equal on all 90 |
| reported | the page's stored values against node's CPU eye at the same views (the largest difference); the CPU eye's own time a frame, by arm and kind; the frames over 16.7 ms; D1 by arm, page and node; the setup's time | - |

**The verdict:**
- **SUPPORTED** (the threat act and its toggle run without WebGPU in real time on this machine, showing the fly the answer key's eye): GF, EXACT, EXACT-PAGE and D3-CPU all hold.
- **NOT SUPPORTED:** GF holds, and EXACT, EXACT-PAGE or D3-CPU misses.
- If GF misses, nothing is weighed.

**What each miss would say:**
- **EXACT or EXACT-PAGE** missing: the CPU eye's shortcut leaves out something the key sees. The frames and cells are reported. That would be a fault of this build, not a finding about the fly.
- **D3-CPU** missing: the eye is exact but too slow on this machine. The frames over the budget are reported by kind.

### 14.4 Forecasts (written now, before any stage-6 code)

| row | forecast | why |
|---|---|---|
| GF | 97% | Equal in every page run so far |
| EXACT | 90% | The probes were bit-equal on all 124 frames compared, the seam and RECEDE's near frames among them. Untested: about 18,000 frames, the views after each takeoff, STATIC's bands |
| EXACT-PAGE | 92% | The same code on both sides, in one page's arithmetic. The risk is a step of the key that the CPU eye computes in another order |
| D3-CPU | 80% | The probes' eye times (contended) were a median of about 5 ms on LOOM and RECEDE, and 9 to 14 on PASS. The page's other parts are about 4.6 ms (median) and 7 (p95). PASS is about a quarter of all frames, so the p95 should fall among PASS's frames, about 15 to 25 ms. RECEDE's near frames (100 ms in probe 5) are under 2% of frames. The risks: the page's JS slower than node's, its garbage collector, and the time being this machine's |
| SAME | 85% | The page's values differ from node's in last bits (probe 3). The chain's integer outcomes held through larger differences before: the card against the key (about 1e-2 a value) in stage 5's try-out, and stage 4a's page against node |
| D1-SAME | 95% | A flipped frame rarely changes a flight's outcome |
| SUPPORTED | 65% | 0.97 × 0.90 × 0.92 × 0.80 is 0.64; EXACT and EXACT-PAGE are not independent |

### 14.5 The build (after this commit), the runs, the cost

- **Older files edited:** `fly-day.html` (the eye's switch and the fallback) and `tools/ship/flyDay.mjs` (`--stage 6`). Their gates are re-run after.
- **New:**
  - `brain/flyDayCpuEye.mjs`, the CPU eye (above);
  - `brain/flyDayCpuPage.mjs`, the act on the CPU eye;
  - `tools/flyDayCpuRun.mjs --registered | --tryout`, the node run;
  - `tools/flyDayStage6Agg.mjs <node> <page>`, the reader, committed before either file;
  - `tools/ship/flyDayCpu-selfcheck.mjs`, the pure gate;
  - new sections of `tools/ship/flyDayRun-selfcheck.mjs`, the page gate, among them the page with WebGPU taken away;
  - a mutation sweep of both gates.
- **The files:** `brain/flyDay-stage6.node.json` and `brain/flyDay-stage6-page.json`. Both are committed unread, then read once.
- **Estimated cost:**
  - the node run computes the full key at every frame: about 18,000 frames at about 0.3 s each, 90 minutes in one thread, about 25 on four workers;
  - the page: the 90 flights at about 10 ms a frame (about 3 minutes), then the page's key at about 1,500 stored frames (about 9 minutes).
  - They are run one after the other, so the page has the machine to itself.

### 14.6 NOT CHECKED (planned)

- the ground on (the CPU eye refuses it), more than one predator;
- the other acts (orient, forage, the chase, the day) without WebGPU;
- other machines, phones, other browsers;
- the CPU eye in a worker thread;
- the card's time on the rig (stage 1's T).

### 14.7 Stage 6 built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**What exists.**

| part | file | what it does |
|---|---|---|
| the CPU eye | `brain/flyDayCpuEye.mjs` | 14.2's constants (`CPU_EYE`), the flights (`flights6Of`), the answer key's values for a scene (`keyValuesFor`), the bit-for-bit comparison (`compareBits`: equal, the cells that differ, the largest difference, the first), float64 to base64 and back, and `makeCpuEye`, 14.2's eye |
| the act | `brain/flyDayCpuPage.mjs` | `cpuActOnPage`: stage 5's act with its values from the CPU eye; the stored frames; the page's own key at them after every flight is run and timed; the setup's time |
| the node run | `tools/flyDayCpuRun.mjs --registered \| --tryout [--workers n]` | the 90 flights on the CPU eye in forked workers, the answer key at every frame beside it, into one file with each module's sha256; prints no row |
| the reader | `tools/flyDayStage6Agg.mjs <node> <page>` | the integrity checks, GF, EXACT, EXACT-PAGE, D3-CPU, SAME, D1-SAME, the reported figures, the verdict |
| the page command | `tools/ship/flyDay.mjs --stage 6 [--tryout]` | the 90 flights in headless Chromium with no device asked for (the try-out: four); `--lead`, `--size` and `--hardware` are refused (14.2 fixes them) |
| the page | `fly-day.html` | the threat act's eye switch (the card or the CPU); with the CPU, Play runs one flight and Measure the arm's 30 registered flights on the CPU eye; with no device, or with `?webgpu=off`, the page starts on the CPU eye and says why |
| the pure gate | `tools/ship/flyDayCpu-selfcheck.mjs` | **85/85 checks, about 35 s.** Only try-out flights are run (seeds 81 to 85) |
| the page gate | `tools/ship/flyDayRun-selfcheck.mjs` (sections 1i, 2g and 2h added; `--6-only` runs them alone) | **85/85 over all its sections (673 s)**, run before the sweep; the stage-6 sections alone (`--6-only`): 25/25 (92 s). 1i: the command's try-out and the node runner's try-out, with EXACT and EXACT-PAGE graded on them and SAME and D1-SAME said. 2g: the page with no device, by a launch without the WebGPU flag and by `?webgpu=off`, with forage played there. 2h: the eye switched to the CPU with a device, and back |
| the sweep | `tools/flyDayCpuSweep.mjs` | **134 mutants**: 119 against the pure gate and 15 against the page gate's stage-6 sections (`--page`: the gate with `--6-only`). A gate that times out or is killed counts as STALLED, neither red nor green, and fails the sweep. **Every one red on its first full run, none green, none stalled, none failing to apply.** It ran in four copies of the tree at once: the 119 pure mutants split three ways (36 minutes), and the 15 page mutants in the fourth (36 minutes, about 2.4 a mutant under that load, a load average of about 4 to 7). Each red is on a check about the code mutated. Two ended the gate with an exception it does not catch (the base64 decoder refusing a short buffer, and a property missing from the command's file), which fails it as well. No red was a timeout. Each copy's six swept files came back as they were, and the tree's 13 changed and new files kept their sha256 throughout |

**Where the code says more than 14.2 and 14.3, or differs from it** (fixed now, before any registered run):
- **14.2's "The other acts still need the card" is wrong for two of them.** Forage and the chase render nothing on the card, so with no device they stay on. Only the orient act and the day are off. The page gate plays forage with no device (2g). It does not play the chase there (below).
- **A device with no adapter.** Asked for WebGPU on a machine with no adapter, `gfx/device.requestDevice` does not throw. It answers with its null backend, which draws nothing.
  - The page now takes only a device whose backend is `webgpu`. Anything else is no device, and the page says so.
  - Before stage 6 the page took any device. Every earlier run had an adapter, so no earlier result is touched.
  - The page gate's 2g found this. Its launch without the WebGPU flag got the null backend, and the page called itself ready on the card.
- **The eye switch's id.** I first gave the switch the id `eye`, which the eye view's canvas already has. `el("eye")` then found the switch, and every act's eye view would have failed (`c.getContext is not a function`).
  - The page gate's first run of 2g and 2h found it. The switch is now `eyeKind`.
  - The pure gate now holds every id in the page to one element, and a mutant that brings the collision back is red.
- **`?webgpu=off`.** The page's address can switch WebGPU off, so the fallback can be seen on a machine that has WebGPU. The page gate checks both ways in: the launch without the WebGPU flag, and the address.
- **The yield.** After a frame's clock is read, the act yields once to the page's event loop by a message (`yieldTurn`; a timer would be clamped to 4 ms), so the page can paint. The yield is outside the timed frame. Without it, a flight on the CPU would hold the page for its whole length. The page gate holds a flight to at least 10 turns of a timer (2h).
- **While the CPU is chosen, the lead is the sky and the jump is on, and both are held** (14.2: the flights are stage 5's). This is its own line, after stage 5's lines, which are kept word for word because older gates quote them.
- **The machine.** The command records the cores and the load average before and after the page run. The reader reports them (`machineLine`). It is not a row.
- **The test hooks.** A gate can script the act's CPU eye (`cpuOf`) and the node run's key (`keyOf`). The page's own key is never the CPU eye's. The pure gate uses `cpuOf` to make a CPU eye wrong in one cell: the page's key says so at every stored frame, in that cell only.
- **The pure gate's stripe check, replaced.** Its first version required MOVING's PASS 83 to differ from PLAIN's in N_act, as proof that the runner sees the stripes.
  - But the stripes do not change N_act (13.8), so that check could not catch a runner that drops the stripes. It failed on its first run for that reason, not for a fault in the code.
  - It now logs every frame's scene, in node through the key and in the act through a scripted CPU eye. It holds each to the arm's scene, rebuilt from the flight and that frame's eye.
  - Three new mutants are red under it: the act's `sceneOf` dropped, MOVING's scene swapped for STATIC's, and the runner's scene swapped. This is a change to a gate, not to a row.
- **Older gates and sweeps followed the command's new stage** (as at 13.7):
  - the stealth and whole gates' example of a refused stage is now `--stage 7`;
  - flyDayChaseSweep's mutant 151 and flyDayStealthSweep's mutant 124, whose text is the command's stage list;
  - `PAGE_SCRIPT_6`'s `onRun` is written without braces, so flyDayStealthSweep's mutant 123 still matches one place.
- **The page run's start.** It starts after the node run, once the machine's 1-minute load average is under 1. The command records the load.

**The older gates and sweeps** (after the last edits of `fly-day.html` and `tools/ship/flyDay.mjs`):
- the pure gates: flyDay 79/79 (2 s), flyDayCompass 89/89 (35 s), flyDayForage 111/111 (30 s), flyDayChase 89/89 (10 s), flyDayWhole 95/95 (36 s), flyDayStealth 112/112 (5 s);
- flyDaySweep in full, since `tools/ship/flyDay.mjs` changed: 66/66 red;
- the others with `--dry`: Compass 68/68, Forage 107/107, Chase 175/175, Whole 137/137, Stealth 142/142;
- the older mutants whose text changed, run alone: Chase 151 red; Stealth 123, 124 and 126 red.
- **After this section was written** (the pure gates read the note), all seven pure gates again: flyDay 79/79 (2 s), flyDayCompass 89/89 (35 s), flyDayForage 111/111 (35 s), flyDayChase 89/89 (14 s), flyDayWhole 95/95 (45 s), flyDayStealth 112/112 (6 s), flyDayCpu 85/85 (37 s).

**What I saw before the registered runs:**
- **The command's try-out** (`node tools/ship/flyDay.mjs --stage 6 --tryout`), run by the page gate's 1i on each of three runs. The flights: PLAIN LOOM 81, STATIC RECEDE 82, MOVING PASS 83 and MOVING LOOM 84.
  - EXACT-PAGE: 70 of 70 stored frames bit-equal. EXACT (the node runner's try-out): 867 of 867 frames bit-equal.
  - SAME and D1-SAME: N_act equal and D1 met on all four, page and node. The takeoffs: PLAIN LOOM 81 at frame 212 and MOVING LOOM 84 at 201 on both; neither RECEDE 82 nor PASS 83 took off.
  - The page's stored values against node's CPU eye at the same views: **70 of 70 frames not bit-equal**, as 14.1's probe 3 found. SAME holds through it here.
  - **The whole frame on the try-out** (867 frames each time, nothing else of mine running): median 6.50, 6.30 and 3.60 ms; p95 14.90, 20.50 and 9.90 ms. So this machine's speed varies by about two between runs of the same flights. All six figures are inside D3-CPU's bounds. The try-out is no registered flight.
- **The node runner's try-out** (`node tools/flyDayCpuRun.mjs --tryout --workers 4`, 61 s; its file is in my scratchpad, not committed):
  - PLAIN LOOM 81: 218 frames (50 of them the lead), 20 spikes, the first spike and the takeoff at frame 212, N_act's peak 2;
  - STATIC RECEDE 82: 238 frames, no spike; MOVING PASS 83: 203 frames, no spike;
  - MOVING LOOM 84: 208 frames, 20 spikes, the first spike and the takeoff at 201, peak 2;
  - D1 met on all four, and every frame bit-equal to the key.
  - The pixels traced a frame: a median of 101 to 105 on the LOOMs and the RECEDE, and 1,714 on the PASS; at most 11,749 (on the RECEDE), of 131,072.
- **The act in node, while the pure gate was being written** (MOVING PASS 83: 203 frames, 16 stored, no spike): the whole frame's median 11.08 ms and p95 14.11 ms, with other work running. Said; it is node, not the page.
- **The forecasts stay as written** (14.4).
- **No registered flight has been run**, in node or on the page.

**NOT CHECKED (added):**
- the chase played with no device (2g plays forage);
- the page's Measure on the CPU eye (it would run 30 registered flights; the gate plays one try-out flight);
- a browser that has WebGPU but no adapter for another reason (only this container's launch without the flag, and the address);
- the page's time under another load, or a second page run.

**The runs, next, each committed unread and read once with `node tools/flyDayStage6Agg.mjs brain/flyDay-stage6.node.json brain/flyDay-stage6-page.json`:**

```
node tools/flyDayCpuRun.mjs --registered --workers 4 --out brain/flyDay-stage6.node.json
node tools/ship/flyDay.mjs --stage 6 --out brain/flyDay-stage6-page.json
```

### 14.8 Stage 6 read (2026-12-22): the registered runs, read once with the reader committed before them

**The files:**
- **The node run:** `brain/flyDay-stage6.node.json` (716,436 bytes, sha256 90a6d1cf…), made by `node tools/flyDayCpuRun.mjs --registered --workers 4 --out brain/flyDay-stage6.node.json`. It took 1,259 s; 14.5 said about 25 minutes on four workers.
- **The page run:** `brain/flyDay-stage6-page.json` (15,989,445 bytes, sha256 b432d442…), made by `node tools/ship/flyDay.mjs --stage 6`. It took 526 s; 14.5 said about 12 minutes.
  - It started after the node run, once the 1-minute load average was under 1 (14.7). The wait was 50 s, and the load then was 0.84.
- Both were committed unread at 5fb56f424. They were read once with `node tools/flyDayStage6Agg.mjs brain/flyDay-stage6.node.json brain/flyDay-stage6-page.json`, the reader of e159747c2 (9 s).

**VERDICT: SUPPORTED.** GF, EXACT, EXACT-PAGE and D3-CPU all hold.

| row | forecast | result |
|---|---|---|
| GF | 97% | **HOLDS.** Node's re-run of the Giant Fiber on each page flight's own N_act gives its spikes on 90 of 90 |
| EXACT | 90% | **HOLDS.** In node, the CPU eye against the answer key at every frame: 18,708 frames compared, 0 differ |
| EXACT-PAGE | 92% | **HOLDS.** In the page, the CPU eye against the page's own key at the stored frames: 1,488 frames compared, 0 differ |
| D3-CPU | 80% | **HOLDS.** The page's whole frame on this machine: median 5.30 ms (bound 16.7), p95 14.30 ms (bound 33), over 18,708 frames |
| SUPPORTED | 65% | **came** |
| SAME | 85% | **CAME.** The page's N_act series equals node's on 90 of 90 |
| D1-SAME | 95% | **CAME.** The page's D1 outcome equals node's on 90 of 90 |

**The forecasts' score** (Brier, by code from the reader's lines and 14.4's table): **0.0293 over 7 rows, all 7 came.** Stage 2's was 0.090, stage 3's 0.0968, stage 4a's 0.1674, stage 4b's 0.0613 and stage 5's 0.0673. With every row coming, the score is the forecasts' own doubt, and the largest share is SUPPORTED's 65%.

**Reported (from the reader's lines):**
- The node file's modules are the files as they are now (sha256).
- **The page's stored values against node's CPU eye at the same views:** 1,488 frames, **all 1,488 not bit-equal**, the largest difference 9.10e-15. So the page's arithmetic and node's differ in the last bits at every stored frame, as 14.1's probe 3 found. Each side still equals its own key bit for bit, and the N_act series are equal.
- **The eye's time a frame and the whole frame**, by arm and kind (ms, median / p95 / max):

| arm, kind | eye | whole | frames |
|---|---|---|---|
| plain loom | 0.30 / 5.00 / 11.30 | 3.90 / 9.20 / 33.20 | 2,085 |
| plain recede | 0.40 / 5.80 / 53.90 | 5.40 / 10.90 / 60.40 | 2,095 |
| plain pass | 3.20 / 6.50 / 10.20 | 6.40 / 12.30 / 22.00 | 2,056 |
| static loom | 0.40 / 7.10 / 19.30 | 4.40 / 10.90 / 24.70 | 2,085 |
| static recede | 0.40 / 9.90 / 97.20 | 5.10 / 15.00 / 105.10 | 2,095 |
| static pass | 5.00 / 10.30 / 11.50 | 8.20 / 16.40 / 21.50 | 2,056 |
| moving loom | 0.40 / 6.70 / 22.40 | 3.50 / 10.40 / 28.70 | 2,085 |
| moving recede | 0.40 / 7.50 / 60.60 | 3.60 / 11.80 / 64.90 | 2,095 |
| moving pass | 5.20 / 9.80 / 15.20 | 8.50 / 15.60 / 29.00 | 2,056 |

- **Frames over 16.7 ms**, by kind: LOOM 52 of 6,255, RECEDE 207 of 6,285, PASS 78 of 6,168.
- **D1 by arm:** 30 of 30 in each arm, on the page and in node.
- **The costs:** the CPU eye's build 199.90 ms in the page; the page's own key 388.71 s for 1,488 frames; the node run 1,258.18 s on 4 workers.
- **The machine:** 4 cores, and the page saw 4. The load average (1 / 5 / 15 min) was 0.84 / 2.83 / 3.51 before and 1.08 / 1.36 / 2.44 after. The browser was HeadlessChrome 159.0.8154.112 on Linux x86_64.

**What it says.** On this machine, with the page to itself, the threat act and its stealth toggle ran without WebGPU in real time: a median frame of 5.30 ms and a p95 of 14.30 ms, against stage 1's bounds of 16.7 and 33. And the CPU eye showed the fly the answer key's eye:
- bit for bit at every one of the 18,708 frames in node;
- bit for bit at every one of the 1,488 stored frames in the page, against the page's own key.

The page and node gave the same N_act at every frame of every flight, and the same D1 outcome on all 90. That held although their CPU eyes differ in the last bits at every stored frame compared.

**Inferences (not rows; untested here):**
- **The slowest frames are RECEDE's near ones.** RECEDE's eye maximum (53.90 to 97.20 ms) and its 207 frames over 16.7 ms belong with the frames where the ball is close and the eye traces many pixels. The try-out's most traced was 11,749, on RECEDE 82 (14.7). Read from the times by kind, not by frame.
- **The p95 falls among PASS's frames**, as 14.4 reasoned: PASS's whole-frame p95 is 12.30 to 16.40 ms, against LOOM's 9.20 to 10.90.
- **D3-CPU's margin is this machine's, on this run.** The try-out's three runs of the same flights gave p95s from 9.90 to 20.50 ms (14.7), so a second registered run could differ by about that much. The bound's margin here is a little over two.

**Said before the reading:**
- **The run script's first start ran nothing.** It was not marked executable, and the shell refused it (exit 126). No file was written. It was started again through `bash`, and that is the run above.
- **What else ran.** During the node run, I ran three small read-only node scripts for stage 7's registration: two reads of Part 48's run file, and the check of the lattice's sign. They took a few seconds of one core, and no file of stage 6 was touched. The node run's time is reported, and no row reads it. During the page run, nothing of mine ran except reading its log, the process list and the clock.

**The page's words.** `fly-day.html`'s CPU text says the eye's values are "the key's to the last bit". It was written in the build. EXACT and EXACT-PAGE now support it on these 90 flights. The page quotes no verdict for stage 6, and it is not edited.

**NOT CHECKED (beyond 14.6 and 14.7):**
- a second page run, to measure D3-CPU's spread on the registered flights;
- the frame times by frame (only by arm and kind are read);
- the CPU eye's values against the card's (stage 6 runs no card).

Stage 6 is closed. Stage 7 (the escape's direction) is registered next, as section 15, before any of its code and before the data it tests is fetched.

## 15. STAGE 7 REGISTRATION: the escape's direction, forward or backward, from LC4 onto DNp11 and DNp02 (2026-12-22, written before any stage-7 code exists and before the data it tests is fetched; Keith: "Would we be able to to extend this into stage 7 and stage 8?")

**What stage 7 is.** The model fly jumps when its Giant Fiber spikes, but the jump's direction is a shortcut: `takeoffVelocity` takes the threat's true position. Stage 7 asks whether the connectome can give the direction instead.
- **The paper it rests on:** Dombrovski et al. 2023 (Nature 613:534–542, PMC9849133). Two descending neurons downstream of LC4 set the takeoff's direction: DNp11 forward and DNp02 backward. LC4's synapses onto them run in opposite gradients along the lobula's front-to-back axis.
- **This changes my earlier sketch of stage 7**, which read the direction from the two eyes' LPLC2 activity onto the Giant Fiber. The paper says the Giant Fiber "is not expected to control the escape takeoff direction". So stage 7 is LC4 onto DNp11 and DNp02, and the Giant Fiber only says when. Stages 7 to 10 are my definitions; Keith can redirect them.
- **Stage 7 is node only.** The day act takes the direction in stage 10.

### 15.1 What was read and computed before this registration (said first)

- **Read** (2026-12-22, PMC9849133): the article from its start through Figure 3's legend, word for word, with the references and the data statements. **Not read word for word:** the rest of Figure 3, Extended Data Figures 4 onward, Figures 4 to 6, the Discussion and the Methods.
  - "Activation of DNp11 evoked forward takeoffs ... whereas activation of DNp02 and DNp04 together evoked a strong bias towards backward takeoffs."
  - "As activation of DNp04 alone resulted in omnidirectional takeoffs ... we reasoned that DNp02 was the main contributor to the movements leading to backward takeoff."
  - "antiparallel synaptic number gradients along the lobula anterior–posterior (A–P) axis for DNp02 and DNp11." "The orientation of these gradients corresponds to the backward- and forward-jumping motor outputs of DNp02 and DNp11, respectively."
  - "A–P gradients were not seen in LC4 connectivity onto the GF and DNp04."
  - "GF activation does not drive postural adjustments and is not expected to control the escape takeoff direction."
  - "Flies orient their escape takeoff away from the direction of a looming stimulus" (its reference 28: Card and Dickinson 2008).
  - The stimuli were looms from "the front (azimuth 0°), side (azimuth 90°), or back (azimuth 180°)", at elevation 45° in Extended Data Figure 2. The text read gives no mean takeoff angles, proportions or sample sizes.
  - Its connectomes were FAFB (55 LC4 traced) and the hemibrain (71). **The male CNS, this repository's connectome, is not one of them.**
- **Not read:** Card and Dickinson 2008. It is not on PMC, and its copies are on hosts this container does not allow.
- **My reading of the gradients' direction** (an inference, not a quote): DNp02 makes backward jumps and flies jump away from the loom, so DNp02 should take more synapses from the LC4 cells that view the front. DNp11 should take more from those that view the rear.
- **The data, checked without fetching anything:**
  - `vendor/male-cns/` holds no LC4 synapse onto DNp02 or DNp11. `lc4-loom-circuit.json` is LC4 onto DNp04 only (LC11's rule chose DNp04).
  - DNp02 and DNp11 appear only as Giant Fiber inputs (`giant-fiber-input-signs.json`) and in `lc-inhibition.json`. The Giant Fiber's type in the release is DNp01.
  - The route for a new fetch is the one PROVENANCE.md records: the release's public flat tables (no token) through `tools/maleCnsFlatExtract.py`. With `--check` it reproduced the Neuprint fetches exactly.
- **The geometry, computed** (no LC4-to-DN synapse was read, and no LC4 unit was run):
  - Part 48's committed run (`brain/flyLatticeCalibration48Run.json`) gives every LC4 and LPLC2 cell a calibrated azimuth and elevation in Zhao's frame: azimuth positive to the fly's right, 0 at the front. Zhao's map itself is not committed. The 55 right LC4 cells lie at azimuth 4.4° to 141.1°, elevation −67.0° to 64.7°, and 52 of them are inside the map.
  - **The sign.** Over the fly day's 57 right LPLC2 units, the day's placement (`flyEmdLplc2Gf.latticeUnits`) against Part 48's calibrated azimuth gives Spearman −0.999. Its elevation against Part 48's gives +0.967.
    - So a larger lattice azimuth, a larger frame x, is more frontal.
    - That is also the frame's own projection: `flyEyeToFrame.pixelDirections` puts a direction at azimuth 20° (on the horizon) at frame x 150, 60° at 99 and 100° at 49. So the two conventions agree.
  - Placed by latticeUnits' own rule on their lobula centroids, about the right LPLC2 cells' lobula-plate centre, **31 of the 55 right LC4 cells fall inside the 200 × 150 frame** (x 10.8 to 187.4). Within 20° of the frame point of a loom at azimuth 20°, 60° and 100° (measured on the frame, at its 0.59° a pixel) lie 3, 3 and 4 of them.
  - The frame is centred on the eye's axis (azimuth 60°, elevation 0: `flyEyeView.EYE`, "from memory") and is 118° wide. Stage 1's LOOMs all come from azimuth 50° to 70°.
- **The probes** (stage 6's chain on the CPU eye: the PLAIN arm, the sky lead, the takeoff on; the LPLC2 units and the Giant Fiber only, with no LC4 unit; script in my scratchpad):
  - On the throwaway seed 86 (elevation 0, speed 30), the Giant Fiber spiked at every azimuth tried: 10°, 15°, 20°, 25°, 30°, 40°, 60°, 80°, 90°, 95°, 100°, 105°, 110° and 115°. It gave 5 spikes, and 20 at 60°. The first spike came at frames 182 to 202 of 207.
  - On the throwaway seeds 87 to 90 (their own LOOM elevation and speed), at azimuths 20°, 60° and 100°: it spiked on all 12, the first spike at frames 162 to 192.
  - The fast model's units report only an on-or-off flag, and N_act's peak was 1 or 2 on every probe. That is why the read-out below uses the graded motion, not the flags.
- **No stage-7 code exists**, and no LC4 unit has been run.

### 15.2 Fixed choices

- **The fetch** (new; recorded in PROVENANCE.md as the earlier ones were):
  - from the release's flat tables, the same files and sha256 PROVENANCE.md records: `body-annotations-male-cns-v1.0-minconf-0.5.feather` and `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`;
  - the types LC4, DNp01 (the Giant Fiber), DNp02, DNp04 and DNp11, with every connection among them, by `tools/maleCnsFlatExtract.py`, into `vendor/male-cns/lc4-direction-circuit.json`;
  - it is run twice and must give the same bytes; its LC4-onto-DNp04 edges must equal `lc4-loom-circuit.json`'s.
- **When it is fetched:** after the stage-7 code is built and gated, on made-up weights. It is committed unread. Nothing computes a gradient or a read-out on it before the registered run except the run and the reader.
- **The weights:** w_k,i is right LC4 cell i's synapse count onto the DN type k on the right. It is summed over the type's cells with a right soma.
- **The LC4 units:** the 31 right LC4 cells inside the frame, placed by latticeUnits' rule on their lobula centroids, about the right LPLC2 cells' lobula-plate centre (15.1).
  - **Each unit's activity is LPLC2's motion measure standing in for LC4's.** It reads the LPLC2 model's own summed-area tables (`flyModelFast`'s `tables()`), after that model's step. It takes four boxes of an LPLC2 unit's size and shape at the LC4 cell's place (`boxCorners`, `boxAt`).
  - a_i(t) = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu): each box's outward motion, rectified at 0, with no threshold.
  - LC4's own tuning, to a looming edge's angular speed, is not modelled. The LPLC2 units, their model and the Giant Fiber are not changed.
- **The read-out:** for k = DNp02 and DNp11, the drive is D_k = Σ_t Σ_i w_k,i a_i(t) / Σ_i w_k,i. It sums over the 31 units and over every frame from the lead's end to the Giant Fiber's first spike, inclusive.
  - Each DN's weights are normalised over the 31 units, so a uniform activation drives both alike, and only where the activity is decides.
  - **BACKWARD** if D_DNp02 > D_DNp11; **FORWARD** if D_DNp11 > D_DNp02. **NONE** if they are equal (all activity zero among them), or if the Giant Fiber does not spike.
- **The flights:** each seed's LOOM (`flyDay.threatSpec("loom", seed)`: its elevation and speed) with its azimuth set to one of three:
  - **FRONT** 20°, **SIDE** 60° (the frame's centre) and **REAR** 100°: 40° either side of the centre, on the frame by 15.1.
  - The PLAIN arm, stage 6's sky lead and takeoff, on stage 6's CPU eye (14.8: the answer key's eye bit for bit).
  - **The seeds:** 91 to 100, each flown FRONT, SIDE and REAR, so 30 flights. The try-outs are 101 to 105; 86 to 90 were the probes' throwaways and are not used again.
- **The Giant Fiber is not touched:** the read-out only reads the model's tables. Each flight is also run without the read-out (GF-SAME).
- **GRADIENT's cells:** the right LC4 cells inside Part 48's map (52), each at Part 48's calibrated azimuth. Spearman's ρ uses average ranks for ties.

### 15.3 Rows

| row | what | rule |
|---|---|---|
| **FETCH** (integrity) | The tables' sha256 against PROVENANCE.md's; the extract run twice; its LC4-onto-DNp04 edges against `lc4-loom-circuit.json`'s | All hold, or nothing is weighed |
| **GF-SAME** (integrity) | Each flight's Giant Fiber spikes and takeoff frame, with the read-out and without it | Equal on all 30, or nothing is weighed |
| **GRADIENT** | Spearman ρ between a right LC4 cell's calibrated azimuth and its synapses onto the right DNp02 (ρ02) and the right DNp11 (ρ11), over the 52 cells | ρ02 ≤ −0.3 and ρ11 ≥ +0.3 |
| **FRONT** | The read-out on the 10 FRONT LOOMs | BACKWARD on at least 9 |
| **REAR** | The read-out on the 10 REAR LOOMs | FORWARD on at least 9 |
| FLAT | The same ρ for the Giant Fiber (DNp01) and DNp04 | Predicted: \|ρ\| < 0.3 for both ("A–P gradients were not seen") |
| reported | the SIDE looms' read-outs; D_DNp02 and D_DNp11 on every flight; the Giant Fiber's first spike; ρ over the 31 frame cells by frame x; the left side's ρ (mirrored); each DN's total synapses from the right LC4 cells; what the Giant Fiber's and DNp04's weights would read | - |

**The verdict:**
- **SUPPORTED** (the male CNS carries the paper's gradients, and the model, reading them, jumps away from the loom): FETCH and GF-SAME hold, and GRADIENT, FRONT and REAR all hold.
- **NOT SUPPORTED:** the integrity rows hold and any of GRADIENT, FRONT and REAR misses.
- If an integrity row misses, nothing is weighed.

**What each miss would say:**
- **GRADIENT** missing: the male CNS does not show the gradients at this strength along Part 48's azimuth. That azimuth standing in for the lobula's A–P axis is my inference. It says nothing against the paper's two connectomes.
- **FRONT or REAR** missing with GRADIENT holding: the stand-in units or the read-out lose the gradient. For example, the loom may cover much of the frame before the Giant Fiber spikes.

### 15.4 Forecasts (written now, before any stage-7 code and before the fetch)

| row | forecast | why |
|---|---|---|
| FETCH | 95% | The route reproduced two Neuprint circuits exactly, and the same tables are named |
| GF-SAME | 99% | The read-out writes nothing the chain reads |
| GRADIENT | 70% | The paper saw the gradients in two connectomes. The male CNS is a third animal, male, and Part 48's azimuth is a stand-in for the A–P axis. ±0.3 is a modest bar for 52 cells |
| FRONT | 60% | It needs GRADIENT, and enough of the stand-in's motion near the loom before the first spike. By 15.1, 3 or 4 units lie within 20° of each loom's centre |
| REAR | 60% | The same |
| FLAT | 45% | Both must hold. The paper saw no A–P gradient, but a weak one may still cross 0.3 |
| SUPPORTED | 45% | 0.70 × 0.65: FRONT and REAR given GRADIENT, and the two together |

### 15.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayDirection.mjs`: the constants, the LC4 units' places, the LC4 layer on the model's tables, the read-out, the flights, Spearman's ρ;
  - `tools/flyDayDirectionRun.mjs --registered | --tryout`: the 30 flights in node, each with and without the read-out, into `brain/flyDay-stage7.json`; prints no row;
  - `tools/flyDayStage7Agg.mjs <run>`: the reader, committed before the run. It computes GRADIENT and FLAT from the circuit and Part 48's angles, and reads FETCH's records, GF-SAME, FRONT and REAR;
  - `tools/ship/flyDayDirection-selfcheck.mjs`, the pure gate, on made-up weights and the try-out seeds;
  - `tools/flyDayDirectionSweep.mjs`, its mutation sweep.
- **Then the fetch:** the circuit and its PROVENANCE.md entry, committed unread.
- **Then the run:** `node tools/flyDayDirectionRun.mjs --registered --out brain/flyDay-stage7.json`, committed unread, then read once with `node tools/flyDayStage7Agg.mjs brain/flyDay-stage7.json`.
- **Estimated cost:** the fetch about 0.5 GB from the release bucket (`pyarrow` installed from PyPI); the run about 60 flights at about 2 s each; the sweep about an hour.

### 15.6 NOT CHECKED (planned)

- the takeoff's angle: only its sign, forward or backward, is read;
- the left eye and the left DNs (the left side's ρ is only reported);
- DNp04's part and the mix of DNs, and the posture (the centre of mass) that makes the direction;
- LC4's own tuning: the stand-in is LPLC2's motion measure;
- looms from outside the frame (0° and 180°), and elevations other than stage 1's ±5°;
- inhibition onto the DNs;
- the female connectomes' own numbers;
- the page and the day act (stage 10).

### 15.7 Stage 7 built (2026-12-22): what exists, and what I saw before the fetch and the registered run (said first)

**What exists:**

| file | what |
|---|---|
| `brain/flyDayDirection.mjs` | The constants (`DIRECTION`). The LC4 units (`placeAbout`, `lc4Units`) and the layer (`createLc4Layer`). The weights (`weightsOf`) and the read-out (`driveOf`, `callOf`, `readOut`). Spearman's ρ (`ranks`, `pearson`, `spearman`). The flights (`directionSpec`, `flights7Of`, `directionFlight`). The reader's arithmetic (`canonicalCircuit`, `lc4ToDnp04`, `fetchCheck`, `gfSameOf`, `gradientOf`, `rowsOf`) |
| `tools/flyDayDirectionRun.mjs` | The runner: `--registered` or `--tryout`, one process. Each flight is run with the layer and without it. **It reads no circuit**: it records every frame's activities, and the reader applies the weights |
| `tools/flyDayStage7Agg.mjs` | The reader, committed here, before the fetch and the run |
| `tools/flyDayDirectionFetch.mjs` | The fetch. It hashes the two tables, runs the extract twice, and writes the circuit and its record (`brain/flyDay-stage7.fetch.json`). The tables are downloaded by hand, as PROVENANCE.md records for the earlier circuits |
| `tools/ship/flyDayDirection-selfcheck.mjs` | The pure gate: 101 checks, about 18 s, every flight on the try-out seeds 101 to 105 |
| `tools/flyDayDirectionSweep.mjs` | Its sweep: 133 mutants |

**Where the code says more than the registration** (decided before the fetch):
- **"The same bytes."** The extract writes the time it ran (`fetchedAt`), so two runs never give the same bytes. FETCH compares the two runs, and the committed circuit, without their `fetchedAt`: the JSON parsed, `fetchedAt` dropped, written again (`canonicalCircuit`).
- **FETCH checks two more things than 15.3 names:** the circuit's types are the five, and its LC4 cells are exactly the retinotopy file's 126. Both make the row stricter.
- **A DN whose weights over the 31 units sum to 0 gives no drive, and the call is NONE.** 15.2 does not say what happens then.
- **A spike in the lead would give an empty window, and NONE.** With the sky lead the ball is hidden, so it should not happen.
- **Each run records whether its layer was on**, and the reader refuses a file in which the second run had it on too. Without this, a runner that reused the first run would pass GF-SAME.
- **GF-SAME compares** the spikes' times bit for bit, and the first-spike and takeoff frames.
- **The left side's ρ** (reported) uses Part 48's 70 left LC4 cells inside the map, with the azimuth mirrored (−az), onto the DNs with a left soma.
- **A ρ is null when one side does not vary** (for example, a DN with no synapse from any of the cells). Then GRADIENT misses, or FLAT does not come.
- **The extract runs as `python3 -I`**, with pyarrow 27.0.0 installed from PyPI.

**The layer's timing** (seen on the try-outs). The motion detector needs a frame of delay. So the layer's first activity comes on the frame after the ball appears, frame 51 (the lead is 50 frames), on all 15 try-outs. The window "from the lead's end" therefore loses nothing.

**What I saw before the fetch** (the try-outs, made-up weights only):
- **The layer against the reference.** On try-out 101 FRONT, the layer equals the reference model's own maps (`flyEmdLplc2Gf.createModel`'s half-detector maps, integrated, at each LC4 place) at every unit and frame, bit for bit: 189 of 189 frames.
- **The Giant Fiber** spiked on all 15 try-out looms. The first spikes came at frames:
  - FRONT 101 to 105: 170, 167, 196, 215, 169;
  - SIDE: 184, 185, 212, 223, 181;
  - REAR: 173, 174, 198, 208, 173.
- **GF-SAME** held on all 15.
- **With made-up weights rising linearly toward the front** (DNp02: frame x) **and toward the rear** (DNp11: 199 − x), the try-outs gave:
  - FRONT: BACKWARD on 5 of 5;
  - REAR: FORWARD on 5 of 5;
  - SIDE: BACKWARD on 5 of 5.

  So, given a clean gradient over frame x, the stand-in units and the read-out tell a loom at 20° from one at 100°. The real weights are not that clean gradient. The gate prints this line and does not check it.
- **The forecasts stay as 15.4 wrote them.** An inference, not a row: had I seen the made-up weights' result first, FRONT and REAR given GRADIENT would have been forecast higher.

**Seen after the registration and before the fetch: what the repository already said about FLAT** (said here, before the fetch).
- While checking for this section which vendored files hold LC4 synapses, I found two things:
  - `vendor/male-cns/giant-fiber-visual-circuit.json` (types DNp01, LC4, LPLC2) holds LC4's synapses onto the Giant Fiber. 15.1 missed this file: it named only `lc4-loom-circuit.json` as holding LC4 onto a DN. What 15.1 says of DNp02 and DNp11 stands, since no vendored file holds them.
  - `brain/EVADE_SEAT_REGISTRATION_DRAFT.md` (committed at 14b3ee690, 2026-12-18) says, in its line 23: "Across their sheets: LC4 feeds DNp04 with NO gradient (+0.14 / -0.04: every cell feeds it); LPLC2 feeds the Giant Fiber a little more from the sheet's lateral end (-0.33 / -0.30)". Its line 22 says "LC4 gives DNp01 6,362".
- So FLAT's DNp04 half was computed on the sheet's two axes four days before this registration, and in the repository: the DNp04 numbers are small. Those axes are not Part 48's calibrated azimuth, and the document gives no LC4-onto-Giant-Fiber gradient. **I had not read the document when I registered**, and FLAT's 45% was written without it. The forecast stays. I read lines 21 to 25 of it, and nothing else of it.
- I computed neither of FLAT's two ρ from these files, and the gate's tests use made-up weights for every DN.

**The gates** (all eight, after this section was written): flyDay 79/79 (3 s), flyDayCompass 89/89 (48 s), flyDayForage 111/111 (39 s), flyDayChase 89/89 (15 s), flyDayWhole 95/95 (50 s), flyDayStealth 112/112 (6 s), flyDayCpu 85/85 (47 s), flyDayDirection 101/101 (18 s).

**The sweep** (133 mutants, in four tar copies of the tree, never in the working tree). Each copy's unmutated gate passed first (101 of 101).
- **The first pass: 131 red and 2 green**, none stalled. The swept files in the working tree were unchanged (sha256). Both greens were gaps in the gate:
  - **M117:** a reader that went on past a failed FETCH. Its verdict still said NOT WEIGHED, but it printed the rows of a circuit that had failed. The gate checked only the verdict. It now also checks that no row is printed past a failed integrity row.
  - **M132:** a fetch with its comparison of the two extracts removed. The gate's order check still passed, because a missing step's position is −1, which comes before everything. The gate now checks that each step is there and in order.
- **Both are red against the fixed gate. The whole sweep was then run again**, in four fresh copies, each copy's unmutated gate passing first: **133 of 133 red**, none green, none stalled, in 664 s. The swept files in the working tree were unchanged (sha256).

**NOT CHECKED (added):**
- the new circuit's LC4-onto-Giant-Fiber edges against `giant-fiber-visual-circuit.json`'s (not registered, so not added: FETCH checks DNp04's only);
- the made-up weights' outcome for shapes other than a straight line over frame x;
- the layer on the card's eye (stage 7 uses the CPU eye only).

**The commands, in order:**
1. The tables, by hand, into a new empty directory outside the repository:
   ```
   curl -sS --fail -o <dir>/<file> https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/<file>
   ```
   once for each of the two files.
2. `node tools/flyDayDirectionFetch.mjs --tables <dir>`. Its circuit, its record and the PROVENANCE.md entry are committed unread.
3. `node tools/flyDayDirectionRun.mjs --registered --out brain/flyDay-stage7.json`, committed unread.
4. `node tools/flyDayStage7Agg.mjs brain/flyDay-stage7.json`, once.

### 15.8 Stage 7 read (2026-12-22): the fetch and the registered run, read once with the reader committed before them

**The files:**
- **The circuit:** `vendor/male-cns/lc4-direction-circuit.json` (108,033 bytes, sha256 f26488eb…), with its record `brain/flyDay-stage7.fetch.json`.
  - Made by `node tools/flyDayDirectionFetch.mjs --tables <dir>` (12 s; the two extracts 4.8 s and 5.3 s) from the two tables, which were fetched by hand: 14,483,314 and 502,169,298 bytes, in 4 s. Both tables' sha256 were PROVENANCE.md's.
  - Committed unread at b9643f53d. Only the extract's own line was seen: 134 neurons (LC4 126, DNp01 2, DNp02 2, DNp04 2, DNp11 2) and 5,938 edges.
- **The run:** `brain/flyDay-stage7.json` (992,738 bytes, sha256 bd55ab43…), made by `node tools/flyDayDirectionRun.mjs --registered --out brain/flyDay-stage7.json`.
  - It took 30 s; 15.5 said about 60 flights at about 2 s each. The 1-minute load was 0.73 before it and 0.84 after.
  - Committed unread at 3320347d2.
- Read once with `node tools/flyDayStage7Agg.mjs brain/flyDay-stage7.json`, the reader of faf6d82b3 (under a second).

**VERDICT: SUPPORTED.** FETCH and GF-SAME hold, and GRADIENT, FRONT and REAR all hold.

| row | forecast | result |
|---|---|---|
| FETCH | 95% | **HOLDS.** All eight checks: the two tables are PROVENANCE.md's; the extract ran twice and gave the same circuit but for fetchedAt, and the committed circuit is that one; its types are the five; its LC4-onto-DNp04 edges are `lc4-loom-circuit.json`'s; its LC4 cells are the retinotopy file's 126 |
| GF-SAME | 99% | **HOLDS.** The Giant Fiber's spikes, first-spike and takeoff frames with the LC4 layer equal those without it on 30 of 30 |
| GRADIENT | 70% | **HOLDS.** Over the 52 right LC4 cells inside Part 48's map: ρ02 **−0.832** (bound ≤ −0.3) and ρ11 **+0.802** (bound ≥ +0.3) |
| FRONT | 60% | **HOLDS.** BACKWARD on 10 of 10 FRONT looms (bound 9) |
| REAR | 60% | **HOLDS.** FORWARD on 10 of 10 REAR looms (bound 9) |
| FLAT | 45% | **CAME.** ρ for the Giant Fiber (DNp01) +0.103, for DNp04 −0.271 (predicted \|ρ\| < 0.3 for both) |
| SUPPORTED | 45% | **came** |

**The forecasts' score** (Brier, by code from the reader's lines and 15.4's table): **0.1454 over 7 rows, all 7 came.** Stage 2's was 0.090, stage 3's 0.0968, stage 4a's 0.1674, stage 4b's 0.0613, stage 5's 0.0673 and stage 6's 0.0293. With every row coming, the score is the forecasts' own doubt. Its largest shares are FLAT's and SUPPORTED's 45% (0.3025 each), and FRONT's and REAR's 60% (0.16 each).

**Reported (from the reader's lines):**
- The run's modules are the files as they are now (sha256). The run's 31 LC4 units are `lc4Units`' now.
- **SIDE** (azimuth 60): BACKWARD on 10 of 10.
- **Each flight's drives** (D for DNp02, DNp11, DNp01 and DNp04) are in the reader's output. By code from those lines, D_DNp02 / D_DNp11 is:
  - FRONT: 4.51 to 5.12;
  - SIDE: 1.19 to 1.38;
  - REAR: 0.54 to 0.61.
- **What the Giant Fiber's and DNp04's weights would read** (15.3's reported line): on all 30 flights, both drives lie strictly between DNp02's and DNp11's (by code from the reader's lines).
- **Every window** runs from frame 50 (the lead's end) to the Giant Fiber's first spike: frames 163 to 211 (FRONT), 182 to 224 (SIDE) and 171 to 212 (REAR). The takeoff came on the first spike's frame on all 30.
- **ρ over the 31 frame LC4 units by frame x** (larger x is more frontal): DNp02 +0.867, DNp11 −0.841, DNp01 +0.072, DNp04 +0.128.
- **The left side** (mirrored: −az), over its 70 LC4 cells inside Part 48's map, onto the left DNs: DNp02 −0.758, DNp11 +0.754, DNp01 −0.069, DNp04 −0.106.
- **The right DNs' synapses from the 55 right LC4 cells:**

| DN | synapses | from cells | from the 52 in Part 48's map | from the 31 frame units |
|---|---|---|---|---|
| DNp01 | 2,580 | 55 | 2,427 (52) | 1,536 (31) |
| DNp02 | 1,930 | 54 | 1,898 (51) | 1,159 (31) |
| DNp04 | 4,786 | 55 | 4,470 (52) | 2,499 (31) |
| DNp11 | 1,644 | 53 | 1,460 (50) | 826 (30) |

- **The DN cells:** DNp01 10001 (`DNp01(GF)_R`) and 10010 (`DNp01(GF)_L`); DNp02 10117 (R) and 10197 (L); DNp04 11137 (R) and 531898 (L); DNp11 10106 (R) and 10259 (L).

**What it says.**
- **The connectome.** In the male CNS, LC4's synapses onto DNp02 fall from the front of the eye to the rear, and those onto DNp11 rise. This is what Dombrovski et al. found in two other connectomes (FAFB and the hemibrain). Here ρ is −0.832 and +0.802 along Part 48's calibrated azimuth, and the left eye shows the same (−0.758 and +0.754, reported).
- **The model.** Reading those synapses through its stand-in LC4 units, it jumps backward from every loom at 20° and forward from every loom at 100°, on all 20 of those flights.
- **The Giant Fiber and DNp04** show no such gradient (\|ρ\| < 0.3), as the paper saw in its two ("A–P gradients were not seen").
- **The timing.** The Giant Fiber's timing was not changed by the read-out on any flight.

**Inferences (not rows; untested here):**
- **The read-out's neutral point is behind the frame's centre.** At 60°, the frame's centre, all 10 SIDE looms went BACKWARD, with D_DNp02 1.19 to 1.38 times D_DNp11. So the azimuth where the two drives are equal lies between 60° and 100° for these looms. Where exactly was not run, and neither was the paper's side loom at 90°.
- **The margins are not symmetric.** FRONT's ratio is 4.5 to 5.1, while REAR's inverse is 1.6 to 1.9 (by code: 1 / 0.61 to 1 / 0.54). Why was not checked: the synapses' shape along the axis and where each loom's activity falls among the 31 units both enter.
- **DNp04's ρ, −0.271, is near FLAT's bound.** On the sheet's two axes, the earlier document found +0.14 and −0.04 (15.7). Those axes are not Part 48's azimuth, so the numbers are not the same measure.
- **The earlier document's "LC4 gives DNp01 6,362".** The 2,580 here are the right LC4 cells onto the right Giant Fiber only. Whether 6,362 counts both sides was not checked.
- **What the result rests on.** The stand-in units (LPLC2's motion measure at LC4's places), and Part 48's calibrated azimuth standing in for the lobula's A–P axis (15.3). A model of LC4's own tuning could give other drives. GRADIENT itself is about the synapses alone and needs no model.

**Said before the reading** (in 15.7 and the commits):
- the earlier document's LC4-onto-DNp04 numbers, seen after the registration and before the fetch;
- that `giant-fiber-visual-circuit.json` already held LC4 onto the Giant Fiber;
- the extract's counts, seen at the fetch.

**NOT CHECKED (beyond 15.6 and 15.7):**
- the azimuth where the read-out turns from BACKWARD to FORWARD;
- looms at 90° (the paper's side) or from outside the frame;
- the new circuit's LC4-onto-Giant-Fiber edges against `giant-fiber-visual-circuit.json`'s;
- why the margins are not symmetric.

Stage 7 is closed. Stage 8 (the whole day without WebGPU) is registered next, as section 16, before any of its code.

## 16. STAGE 8 REGISTRATION: the whole day without WebGPU (2026-12-22, written before any stage-8 code exists; Keith: "Would we be able to to extend this into stage 7 and stage 8?")

**Stage 8 is defined here, and this reading is mine.** Stage 6 (section 14) ran the threat act on the CPU, and its NOT CHECKED list (14.6) left "the other acts (orient, forage, the chase, the day) without WebGPU". Stage 8 takes that up. If Keith meant another stage 8, this one stands on its own.

**Where things stand.**
- **The morning and the evening need the card.** Each of their ticks captures a cube on the GPU and reads the ring view from it (`flyDayOrientPage.orientActOnCard`). The day's threat runs on the card's chain (`flyDayPage.threatActOnCard`).
- **With no WebGPU device, fly-day.html turns the orient act and the day off.** Only the threat act has a CPU switch (stage 6).
- **Forage and the chase** render nothing. They are pure already.
- **Node's day has no threat act.** 12.2 says "Node has no threat act (no GPU)", and node's clock marks the threat absent. Stage 6's CPU eye now gives node a threat.

**The question.** Can the whole day run on a page with no WebGPU device, in real time on this machine, and give node's day? The whole day is the morning, forage, the threat, the chase, the evening and the night's portrait. And with the threat on the CPU eye, is node's day whole?

**The CPU morning and evening** use the answer key's own ring view, as node computes it: `flyDayCompass.keyView`, which samples `flyEngineView.lumaAlong` on the skipping band. The orient act gets no new eye. The key is fast enough (16.1), so the page shows the fly the key's ring.

### 16.1 What was computed or seen before this registration (said first)

- **One probe** (a scratch script, not committed): node's time for the key's ring view.
  - It used a throwaway orient life that no stage uses: seed 760000001, FAR, PLASTIC draw 1 with its committed weights.
  - Over 1,500 ticks, the ring view took a median of 2.961 ms, a p95 of 3.210 and a max of 9.837.
  - The whole tick (the ring view and the fly's step, no drawing) took a median of 3.176 ms, a p95 of 3.439 and a max of 15.337.
  - The 1-minute load was 0.01 before it.
- **Not run before this registration:** the page, any CPU orient act, and any day below.
- **Read before, and known:**
  - stage 4b's results, both node's 100 days (their orient, forage and chase records) and the card's days 0 and 1;
  - stage 1b's sky file, the card's LOOM flights at seeds 11 to 20;
  - stage 6's results: the CPU eye on PLAIN, STATIC and MOVING flights at seeds 71 to 80.
- **The day's threat flights** (LOOM, seeds 11 to 20, the sky lead) **have never run on the CPU eye.**

### 16.2 Fixed choices

- **Node's whole day.** `flyDayWhole.dayInNode` gets a new option, `threat`. Absent, the day is stage 4b's, bit for bit.
  - **The threat** is inserted between forage and the chase, as the page's day puts it. It is a LOOM at seed 11 + (k mod 10), PLAIN, with stage 1b's sky lead. The takeoff is on, unless the Giant Fiber's output is cut.
  - It runs on the CPU eye (`flyDayCpuEye.makeCpuEye`), through `flyDay.runThreat`, with the MOSAIC bridge, `flyModelFast` on the 57 right-side LPLC2 units and the online Giant Fiber. This is the chain of stage 6's node flight (`flyDayCpuRun.cpuFlight`).
  - **Its record** keeps the frames, each frame's 57 units' 0/1 (the portrait's threat band), the spike frames, the N_act series, and the first-spike and takeoff frames.
  - **On the clock**, the threat's span is its frames, as the page's day counts them.
- **The CPU day on the page** (`brain/flyDayCpuDay.mjs`, new): `dayOnCard`'s acts in its order, with its hooks, its record and its portrait, but no device.
  - **The morning and evening** come from a new `orientActOnCpu`. It is `orientActOnCard` with the ring view `keyView(lands)(P)` in place of the card's cube, and no card. After each tick's clock is read, it yields one turn of the page's event loop.
  - **The threat** is stage 6's `cpuActOnPage`: PLAIN, the day's LOOM. It gets two new options, and each changes nothing when absent:
    - `takeoff`, the switch;
    - `onState`, each frame's units.
  - **Forage and the chase** run as `dayOnCard` runs them.
- **fly-day.html.** The eye switch (the card or the CPU) applies to the orient act and the day, as well as to the threat.
  - With no WebGPU device, every act runs on the CPU, and the page says so. No act is off.
  - The card's settings (its size and hearing) do not apply on the CPU.
- **The days.**
  - **Node:** days 0 to 99, all of stage 4b's.
  - **The page:** days 0 to 9, which run each of the ten LOOM seeds once. No lesion.
  - **The try-outs** are stage 4b's try-out days (each stage's try-out lives, with the LOOM seeds 21 and 22), for the gates only.
- **The node run:** `tools/flyDayCpuDayRun.mjs --registered`. It runs the 100 days in forked workers.
  - **The key:** at every frame of days 0 to 9's threats, it also computes the answer key (`flyDayCpuEye.keyValuesFor`, 512 × 256 at ss 2) and compares it with the CPU eye's values bit for bit. Those are the ten flights; days 10 to 99 repeat them, and NODE-DAY checks that they do.
  - **Days 0 to 9 are written in full**, for the page's comparison: every tick's φ, the forage visits and the chase's every tick.
- **The page run:** `tools/ship/flyDay.mjs --stage 8`, in headless Chromium on this container.
  - No WebGPU device is requested. The views are drawn, and the run is not paced.
  - **Stored frames:** as stage 6 does, the threat's stored frames are compared with the page's own key after every clock (stage 6's EXACT-PAGE, reported here).
  - **The file keeps, for each day:**
    - the clock;
    - the orient life's six fields, every tick's φ and every tick's time (morning and evening);
    - the forage day and its tick times;
    - the threat's N_act series, spikes, first-spike and takeoff frames, units, whole-frame times and stored-frame comparison;
    - the chase's scores and every tick's trace;
    - the portrait's hash and segment count.
- **The machine:** this container, four cores, the page's main thread, nothing else running. The page runs after the node run, so it has the machine to itself. The result belongs to this machine and is labelled so.

### 16.3 Rows

| row | what | rule |
|---|---|---|
| **NODE-DAY** (integrity, node) | Node's whole day against stage 4b's key file (`brain/flyDay-stage4b.key.json`), days 0 to 99. Checked: the orient life's six fields; the forage day's decisions, flowers, bad flower, return and ticks; the chase's scores. The clock is 4b's with the threat's span (its frames) in place of the absent one, and the chase and the evening moved by that many ticks. Each threat flight is the same on every day that shares its seed | Bit-equal on all 100 days, or nothing is weighed |
| **GF** (integrity, the page) | Node's re-run of the Giant Fiber on each page day's threat N_act (`rerunGf`) | Equal spikes on all 10, or nothing is weighed |
| **EXACT-DAY** (node) | The CPU eye's values against the answer key's, at every frame of the ten threat flights | Bit-equal at every frame of all ten |
| **SAME-DAY** (the page against node) | Each page day against node's same day. Forage by 10.3's C1: every visit's decision tick, flower, drive, decision and outcome, and the return, bit for bit. The chase by 11.7's C1′. The threat by stage 6's SAME: the N_act series at every frame, the spikes, and the first-spike and takeoff frames, equal. The clock, equal | Holds on all 10 days |
| **ORIENT** (the page against node) | The morning and the evening against node's: the orient life's six fields and every tick's φ. `out` must be equal. orient, home, closest and wobble are compared by their difference. offset and φ are compared by the angle between them | Equal within 1e-9, in each field's own unit (degrees for offset and wobble, radians for φ), on all 10 days |
| **D3-DAY** (the page's time) | The morning's and evening's whole ticks: the ring view, the fly's step and the views drawn. This is 9.3's T without the card, plus the drawing. The threat's whole frames, as stage 1's D3 | Ticks: median ≤ 10 ms and p95 ≤ 20 ms. Frames: median ≤ 16.7 ms and p95 ≤ 33 ms. Both over every tick or frame of the 10 days, by the nearest rank (`flyDayStage1Agg.nearestRank`) |
| reported | the page's stored threat frames against its own key; forage's and the chase's tick times; each act's share of the day's time; the portrait's time; the CPU threat against the card's on the same seeds (stage 1b's sky file); D1 on node's 100 threats; the portraits' hashes and segment counts, node's against the page's; the CPU days 0 and 1 against stage 4b's card days; the largest difference in ORIENT's numbers; node's day clock | - |

**The verdict:**
- **SUPPORTED** (the whole day runs without WebGPU, in real time on this machine, and gives node's day): EXACT-DAY, SAME-DAY, ORIENT and D3-DAY all hold.
- **NOT SUPPORTED:** NODE-DAY and GF hold, and one of the four misses.
- If NODE-DAY or GF misses, nothing is weighed.

**What each miss would say:**
- **EXACT-DAY:** the CPU eye leaves out something the key sees on the day's flights. The frames and cells are reported. That would be a fault of this build, not a finding about the fly.
- **SAME-DAY:** a pure act, or one of the threat's whole-number outcomes, differs between the page and node.
- **ORIENT:** a last-bit difference between the page's maths and node's grew through the orient life past 1e-9, or a branch of the life flipped. The first tick that differs is reported.
- **D3-DAY:** the day is exact, but too slow on this machine. The ticks and frames over the budget are reported by act.

### 16.4 Forecasts (written now, before any stage-8 code)

| row | forecast | why |
|---|---|---|
| NODE-DAY | 95% | The threat shares nothing with the other acts but the clock. The risk is state shared through a module's cache (the CPU eye's, the model's) within a worker |
| GF | 97% | Equal in every page run so far |
| EXACT-DAY | 93% | Stage 6 compared 18,708 frames of 90 flights, 10 of them PLAIN LOOMs, and all were bit-equal. These are ten new PLAIN LOOMs with the same lead |
| SAME-DAY | 85% | Stage 6's SAME came on 90 of 90 flights, and stage 4b's CARD held forage and the chase on two days. Here there are ten days. C1′'s risk is a call within about 1e-14 of its threshold (11.7) |
| ORIENT | 75% | The page's ring view and node's are the same code, but their sin, cos, exp and atan2 differ in last bits (14.1's probe 3). Untested: whether such differences stay under 1e-9 through 1,500 ticks of a plastic compass fly that walks. A wobble near 0 would magnify one through its square root |
| D3-DAY | 85% | Node's ring view took a median of 2.96 ms and a p95 of 3.21 (16.1). The drawing is not in that. Stage 6's PLAIN LOOM frames were 3.90 ms (median) and 9.20 (p95) whole. The risks: the page slower than node, the garbage collector, and the drawing of a 1,500-point trail |
| SUPPORTED | 50% | 0.93 × 0.85 × 0.75 × 0.85 is 0.50; the rows are not independent |

### 16.5 The build (after this commit), the runs, the cost

- **Older files edited.** The modules' changes do nothing when their option is absent, and the older gates are re-run after.
  - `brain/flyDayWhole.mjs`: `dayInNode` gets `threat`.
  - `brain/flyDayCpuPage.mjs`: `cpuActOnPage` gets `takeoff` and `onState`.
  - `fly-day.html`: the switch on the orient act and the day, and the fallback.
  - `tools/ship/flyDay.mjs`: `--stage 8`.
- **New:**
  - `brain/flyDayCpuDay.mjs`: the CPU orient act, the CPU day, and node's threat for the day;
  - `tools/flyDayCpuDayRun.mjs --registered | --tryout`: the node run;
  - `tools/flyDayStage8Agg.mjs <node> <page>`: the reader, committed before either file;
  - `tools/ship/flyDayCpuDay-selfcheck.mjs`: the pure gate;
  - new sections of `tools/ship/flyDayRun-selfcheck.mjs` (the page gate): the orient act and the day with WebGPU taken away;
  - a mutation sweep of both gates.
- **The files:** `brain/flyDay-stage8.node.json` and `brain/flyDay-stage8-page.json`. Both are committed unread, then read once.
- **Estimated cost:**
  - **the node run:** about 10 minutes on four workers. That is 100 days at about 5 s each, plus the key at about 2,100 frames at about 0.3 s each;
  - **the page:** the 10 days at about 10 s each, then the page's key at about 160 stored frames (about 45 s).

### 16.6 NOT CHECKED (planned)

- other machines, phones and other browsers (the reason a CPU path matters, but only this container is run);
- the day's lesion switches on the CPU (the page gate tries them; there is no row);
- the NEAR landmarks on the CPU (the day uses FAR; the page gate tries NEAR on the orient act);
- the CPU eye in a worker thread;
- the card's day against the CPU day, beyond the reported lines;
- the rig's time (stage 1's T).

### 16.7 Stage 8 built (2026-12-22): what exists, and what I saw before the registered runs (said first)

**What exists.**

| part | file | what it does |
|---|---|---|
| the CPU day | `brain/flyDayCpuDay.mjs` | 16.2's and 16.3's constants (`CPU_DAY`, `REGISTRATION`). The day's threat in node (`dayThreat`): stage 6's chain, each frame's 57 units as a string of 0s and 1s, the frames the Giant Fiber spiked on, and the key beside it when asked. The CPU orient act (`orientActOnCpu`): `orientActOnCard` with the ring view `keyView(lands)(P)`, its clock, and one turn of the event loop a tick. The CPU day (`dayOnCpu`): `dayOnCard`'s acts, hooks, record and portrait, with no device |
| node's day | `brain/flyDayWhole.mjs` | `dayInNode`'s `threat`. Absent, the day is stage 4b's, bit for bit. Present, the threat runs between forage and the chase, with its span on the clock. `threatOk` checks a threat before the day takes it |
| the threat act | `brain/flyDayCpuPage.mjs` | `cpuActOnPage`'s `takeoff` (by default 14.2's) and `onState` (each frame's state, after the frame's clock is read) |
| the node run | `tools/flyDayCpuDayRun.mjs --registered \| --tryout [--workers n]` | The ten flights on the CPU eye with the key at every frame, then the 100 days with their threats, days 0 to 9 in full. It runs in forked workers and writes one file, with each module's sha256 and the key file's. It prints no row |
| the reader | `tools/flyDayStage8Agg.mjs <node> <page>` | the integrity checks, NODE-DAY, GF, EXACT-DAY, SAME-DAY, ORIENT, D3-DAY, the reported lines, the verdict |
| the page command | `tools/ship/flyDay.mjs --stage 8 [--tryout]` | The 10 days in headless Chromium, with no device asked for. The try-out runs stage 4b's two try-out days. `--lead`, `--size` and `--hardware` are refused (16.2 fixes them) |
| the page | `fly-day.html` | The eye switch now applies to the orient act and the day as well. On the CPU, Play runs one life or one day, and Measure runs the 2 card lives or the 10 days. With no device, every act is on, on the CPU |
| the pure gate | `tools/ship/flyDayCpuDay-selfcheck.mjs` | **137/137 checks**: 86 s alone on the machine, 114 s beside the sweeps (135 before the sweep's three greens, below). Only try-out lives run: stage 4b's try-out days, asked for as day 100 (which `flyDayWhole.daySeeds` refuses), and the LOOM seeds 21 and 22 |
| the page gate | `tools/ship/flyDayRun-selfcheck.mjs` (sections 1j, 1k, 2i and 2j added, 2g changed; `--8-only` runs them alone) | **`--8-only`: 43/43 (about 180 s). All sections: 110/110 (871 s, alone on the machine)**; its section 3, the registered runs on a hardware adapter, said it ran on SwiftShader and ran nothing, as it is written to. 1j: the command's try-out and the node runner's try-out, with GF, EXACT-DAY and SAME-DAY graded on them, and ORIENT and D3-DAY said. 1k: the lesion switches on the CPU, on one try-out day. 2i: with no device, the orient act and the day on the CPU, a registered life and a registered day each played and stopped early, so no score is made (as 2b to 2e do on the card). 2j: with a device, the eye switch on the orient act and the day, and life 50 with the landmarks NEAR, which no row reads, played on the CPU to its end |
| the sweep | `tools/flyDayCpuDaySweep.mjs` | **204 mutants**: 184 against the pure gate and 20 against the page gate's stage-8 sections (`--page`: the gate with `--8-only`). `--part i/k` splits a list between copies of the tree. A gate that times out or is killed counts as STALLED, and fails the sweep. **On its first full run: 201 red, 3 green, none stalled, none failing to apply.** It ran in four copies of the tree at once. The pure list was split three ways (89 to 92 minutes, about 90 s a mutant under that load, a load average of about 5 to 7), and the page list ran in the fourth (74 minutes). The three greens were closed before any registered run (below) |

**The sweep's three greens, and what was done** (each red afterwards, run alone in a fresh copy against the gate as it now is; a check added to a gate cannot turn a red mutant green):
- **Mutant 56: the day's middle run one tick late.** `dayOnCpu` builds the clock and the record from `middleAt`, not from the tick the middle ran at, so no number moved, only the hooks' order. The pure gate now counts the orient act's paces until the morning act ends: 20 on its short day.
- **Mutant 77: `threatOk` taking a threat of no frames.** The gate's no-frames case kept a spike frame, which `threatOk` refuses on its own. That case now has no spike frames.
- **Mutant 131: the reader's GF re-run at one unit more. This mutant is equivalent.**
  - The re-run gives the same spikes with 56, 57 or 58 units on both try-out flights, and on every single rise to 1 to 57 units (0 of 57 differ).
  - Inference: the Giant Fiber's input is the count times its rise, about 1,108 at a rise of one unit with 57 units, so each climb to threshold falls on the same 0.5 ms step either way.
  - A factor shows: flight 21 spikes 5 times with 57 units, once with 114, and 20 times with 28.
  - So the mutant is now the count doubled, and the gate holds GF on flight 21 with 57 units and has it miss with 114 or with 28.
- **Mutant 77's fix changed a case; it did not add one.** A changed case could free a mutant that only the old one caught. So the sweep's other mutants on `threatOk` and its call (66, 67, 71, 72, 73, 75 and 76) were run again, alone, against the gate as it now is. **All seven red.**
- **The pure gate after the three: 137/137.**

**Where the code says more than 16.2 and 16.3, or differs from them** (fixed now, before any registered run):
- **ORIENT's `out` is read as written.** 16.3 says "`out` must be equal", and the four fields after it "are compared by their difference". `out` is the life's distance from its start at tick 1,000 (`HomeEnv.out`, in the world's units; section 9 gives it in cm), a float.
  - The reader takes "equal" literally: bit-equal (`Object.is`). The other five fields are held within 1e-9, offset by the angle between.
  - It also reports `out` by its difference, within 1e-9, as a line. That line is not the row.
- **A frame can hold several spikes.** The Giant Fiber's spike times are in seconds, and several can fall in one frame. Flight 21's five spikes, at 2.161 to 2.169 s, are all in frame 216. So the day's record keeps each spiking frame once, in order. `threatOk` and the reader hold it to that.
- **The threat's span on the clock is the path's length, takeoff or not.** A LOOM runs to the end of its path after a takeoff. N_act differs from the frame after the takeoff on (flight 22: 209 frames, the takeoff at 198). With the Giant Fiber's output cut, the frames are the same.
- **NODE-DAY reads forage by the encoders that wrote stage 4b's key file** (`flyDayForage.goOf` and `flowersOf`, as `tools/flyDayWholeRun.mjs` does), so the comparison is like for like.
- **Each frame's units are 57 characters.** The reader holds each string of the threat's units to the 57 units, as well as to 0s and 1s.
- **Each act's time.** The CPU day records each act's wall time (`actMs`), for 16.3's reported "each act's share of the day's time".
- **The eye switch moved.** It now has its own span (`eyeControls`), shown on the threat, the orient act and the day. Stage 6 had it inside the threat's controls.
- **With no device, no act is off** (16.2). Stage 6's fallback switched the orient act and the day off. Stage 8's turns the eye to the CPU, switches the card's option off, and leaves every act on. The page gate's 2g now expects that.
- **Older gates and sweeps followed these edits:**
  - stage 6's pure gate: the refused stage's message now lists stage 8, and section 7 reads the moved switch and the new fallback;
  - stage 4b's pure gate: its check on the day act's Play and Measure lines, which I found only after the sweep (below);
  - stage 6's sweep: mutants 40, 95, 103, 106 and 116 (pure) and P14 (page), whose text changed;
  - flyDayChaseSweep's mutant 151 and flyDayStealthSweep's 124, whose text is the command's stage list;
  - flyDayCompassSweep's 68, flyDayForageSweep's 105, and flyDayWholeSweep's 107 and 114, whose old text now also appears in stage 8's code. Each now names a longer text, unique again, with the same sabotage.
- **The page gate under `--8-only` skips stage 1's card try-out (section 1)**, as it does under `--5-only` and `--6-only`.
- **The pure gate asks for its days as day 100.** `flyDayWhole.daySeeds` refuses a day outside 0 to 99, so a mutant that drops the try-out's seeds throws instead of running a registered day. The sweep's mutants that would send a try-out to the registered days in the page are in its pure list only.

**The older gates and sweeps** (after the last edits of `fly-day.html`, `tools/ship/flyDay.mjs`, `brain/flyDayWhole.mjs` and `brain/flyDayCpuPage.mjs`):
- **The ten pure gates**, one after another in the main tree, with four sweep copies running beside them (a load average of 6 to 8):
  - flyDay 79/79 (3 s), flyDayCompass 89/89 (77 s), flyDayForage 111/111 (44 s), flyDayChase 89/89 (19 s), flyDayStealth 112/112 (8 s), flyDayCpu 85/85 (49 s), flyDayDirection 101/101 (23 s), flyDayCpuDay 137/137 (87 s), flyGfScale 27/27 (4 s);
  - **flyDayWhole 94/95: stage 8 had broken one of stage 4b's checks, and I saw it only here.**
- **What broke.** Section 11 of `tools/ship/flyDayWhole-selfcheck.mjs` pinned the day act's Play and Measure lines in `fly-day.html` word for word. Stage 8 rewrote both: they now take the CPU's day when the eye switch says "cpu", and the card's otherwise.
  - My `--dry` checks of the older sweeps had shown that their mutants still apply, but `--dry` runs no gate.
  - The check now pins the card's branch whole, the eye switch, and the Measure dispatch. flyDayWhole: 95/95 (52 s).
- **Two retargeted mutants had been run against that failing gate.** The older sweeps make no run without a mutant first, so flyDayWholeSweep's 107 and 114 counted red whatever they did.
  - They were run again against the fixed gate, with the sweep's six mutants on `fly-day.html` (116 to 121). The changed check reads only that file, so only those six could have been caught by it alone. **All eight red**, each on its own check:
    - 117 (the day's stop dropped) and 118 (the registered card days cut to day 0) on the fixed check;
    - 107 and 114 on the command's checks (the registered days whole at HOME_AT; a lesion refused on the registered run);
    - 116, 119, 120 and 121 on the act's controls, the portrait's canvas and the switches' classes.
- **The other retargeted mutants**, each run alone in a fresh copy against a gate that passes with no mutant: flyDayChaseSweep's 151, flyDayCompassSweep's 68, flyDayForageSweep's 105 and flyDayStealthSweep's 124. **All red.**
- **flyDaySweep in full** (stage 1's sweep; `tools/ship/flyDay.mjs` changed): **66/66 red.**
- **Stage 6's sweep in full** (stage 8 changed both its gates: `flyDayCpu-selfcheck` and the page gate's stage-6 sections), each list in a fresh copy:
  - **the pure list: 119/119 red**, in three parts run side by side, about half an hour each;
  - **the page list: 15/15 red** (55 minutes).

**What I saw before the registered runs** (all on try-out days):
- **The command's try-out** (`node tools/ship/flyDay.mjs --stage 8 --tryout`, run by the page gate's 1j): stage 4b's try-out days 0 and 1, whole, with no device.
  - Each day's stored threat frames were equal to the page's own key. GF was equal on both days.
  - EXACT-DAY (the node runner's try-out): 432 of 432 frames bit-equal.
  - SAME-DAY held on both days.
  - **ORIENT** (said, not graded):
    - day 0: `out` 2.5e-12 apart, so not bit-equal. The other five fields were within 1e-9. φ's largest difference was 2.34e-12 rad.
    - day 1: `out` 8.4e-13 apart, the other five within 1e-9. φ's largest difference was 1.24e-8 rad, first past 1e-9 at tick 1,336.
  - **D3-DAY's numbers** (said, not graded): ticks median 3.90 ms and p95 5.80 ms over 3,000 ticks; frames median 5.90 ms and p95 10.50 ms over 432 frames. All inside the bounds. The try-out is no registered day.
- **The node runner's try-out** (`node tools/flyDayCpuDayRun.mjs --tryout`; its file is in my scratchpad, not committed):
  - flight 21: 223 frames, the takeoff at 216;
  - flight 22: 209 frames, the takeoff at 198;
  - every frame bit-equal to the key.
- **The portraits** of the two try-out days: the page's hash differs from node's, with the same segment counts. The φ trails differ in their last bits (above), so the hash is not expected to match. It is a reported line, not a row.
- **The lesioned try-out day** (1k): forage and the chase were node's, the Giant Fiber still spiked, nothing took off, and the orient life's 20 morning and 20 evening ticks were within 1e-9 of node's.
- **What that says about the registered run, said now:** ORIENT will very likely miss.
  - By 16.3's literal "`out` must be equal", it missed on both try-out days.
  - By any reading, φ passed 1e-9 on try-out day 1.
  - So the verdict will very likely be NOT SUPPORTED.
  - **The forecasts stay as written** (16.4: ORIENT 75%, SUPPORTED 50%), and they will be scored as written.
- **No registered day or flight has been run**, in node or on the page.

**NOT CHECKED (added):**
- the page's Measure on the CPU (it would run the 2 card lives or the 10 registered days; the gate checks only its words);
- the day's lesion switches on the page beyond 1k's one try-out day;
- a second page run, or the page under another load.

**The runs, next, each committed unread and read once with `node tools/flyDayStage8Agg.mjs brain/flyDay-stage8.node.json brain/flyDay-stage8-page.json`.** The page run starts after the node run, once the machine's 1-minute load average is under 1:

```
node tools/flyDayCpuDayRun.mjs --registered --workers 4 --out brain/flyDay-stage8.node.json
node tools/ship/flyDay.mjs --stage 8 --out brain/flyDay-stage8-page.json
```

### 16.8 Stage 8 read (2026-12-22): the two registered runs, read once with the reader committed before them

**The files:**
- **The page run:** `brain/flyDay-stage8-page.json` (4,875,455 bytes, sha256 b725863a…), made by `node tools/ship/flyDay.mjs --stage 8 --out brain/flyDay-stage8-page.json`.
  - It took 147 s, with Chromium's launch. The 1-minute load was 0.13 before it (the file's own record) and 0.89 after.
  - Committed unread at 05773f82a.
  - **It ran before the node run, not after it as 16.7 said.** The machine was quiet then, and 16.7's condition was a 1-minute load under 1. Neither run reads the other's file; the reader reads both together.
- **The node run:** `brain/flyDay-stage8.node.json` (3,145,384 bytes, sha256 78fb9394…), made by `node tools/flyDayCpuDayRun.mjs --registered --workers 4 --out brain/flyDay-stage8.node.json`.
  - It took 249 s on 4 workers; 16.5 said about 10 minutes.
  - Committed unread at 81a3fee28.
- Only the commands' own lines were seen before the reading. The page's was read only to "10 page days on the CPU,"; the node's says "10 flights with the key at every frame and 100 days".
- Read once with `node tools/flyDayStage8Agg.mjs brain/flyDay-stage8.node.json brain/flyDay-stage8-page.json`, the reader of 9c296aa9e (unchanged since).
- Section 17, stage 9's registration, was committed before the runs (2f819e461).

**VERDICT: NOT SUPPORTED.** NODE-DAY and GF hold, and EXACT-DAY, SAME-DAY and D3-DAY hold. ORIENT misses.

| row | forecast | result |
|---|---|---|
| NODE-DAY | 95% | **HOLDS.** Node's 100 days against stage 4b's key file, the threat in its place: all bit-equal, and every threat its seed's flight |
| GF | 97% | **HOLDS.** Node's re-run of the Giant Fiber on each page day's N_act gives its spikes on 10 of 10 |
| EXACT-DAY | 93% | **HOLDS.** The CPU eye against the answer key at every frame of the ten flights: 2,065 frames, none differ |
| SAME-DAY | 85% | **HOLDS.** Forage (10.3's C1), the chase (11.7's C1′), the threat and the clock equal node's on 10 of 10 days |
| ORIENT | 75% | **MISSES.** `out` is bit-equal on 1 of 10 days (day 1). The other five fields are within 1e-9 on 10 of 10, and so is every tick's φ |
| D3-DAY | 85% | **HOLDS.** The morning's and evening's whole ticks: median 2.30 ms (bound 10), p95 4.40 ms (bound 20), over 15,000. The threat's whole frames: median 3.60 ms (bound 16.7), p95 7.90 ms (bound 33), over 2,065 |
| SUPPORTED | 50% | **did not come** |

**The forecasts' score** (Brier, by code from the reader's lines and 16.4's table): **0.1237 over 7 rows, of which 5 came.**
- Stage 2's was 0.090, stage 3's 0.0968, stage 4a's 0.1674, stage 4b's 0.0613, stage 5's 0.0673, stage 6's 0.0293 and stage 7's 0.1454.
- ORIENT's 75% gives 0.5625 of the sum of 0.8658, and SUPPORTED's 50% gives 0.25. The other five give 0.0533 together.
- 16.7 said before the runs that ORIENT would very likely miss on its literal reading, and kept the forecasts as written. They are scored as written.

**Reported (from the reader's lines):**
- The node run's modules are the files as they are now (sha256).
- **ORIENT's largest differences over the 10 days:**
  - orient 3.77e-15, home 1.32e-11, `out` 1.82e-12, closest 5.33e-10;
  - offset 1.09e-12 and wobble 1.78e-13 (degrees);
  - `out` within 1e-9 by its difference on 10 of 10 days (16.7's line, not the row).
- **φ:** each day's largest angle runs from 3.55e-15 (day 8) to 5.49e-10 rad (day 5), and is never past 1e-9. Between 67 and 484 of each day's 1,500 ticks are not bit-equal. The six fields are bit-equal together on no day.
- **The threat:**
  - each day's stored frames (14 to 19 a day) equal the page's own key;
  - the CPU threat equals the card's on all 10 seeds, in spikes, takeoff frame and frames (stage 1b's sky file);
  - D1 holds on all 100 of node's threats;
  - the takeoff frames run from 180 (seed 18) to 222 (seed 14); seeds 13 and 20 spiked 20 times, the other eight 5 times.
- **The timing:**
  - 4 of 15,000 ticks are over 10 ms (the largest 27.6 ms), and 18 of 2,065 frames over 16.7 ms (the largest 34.4 ms);
  - the ring view and the step: median 2.00, p95 3.80, max 16.90 ms. The drawing: 0.30, 0.70 and 14.80 ms;
  - each act's time, summed over the 10 days: morning 35.1 s (24.2%), forage 29.9 s (20.6%), the threat 49.8 s (34.3%, with the CPU eye's build and the page's key), the chase 3.9 s (2.7%), evening 23.1 s (16.0%), portrait 3.2 s (2.2%);
  - the CPU eye's build 109 to 186 ms, the page's key 3.0 to 4.5 s, the portrait 260 to 425 ms.
- **The portraits:** the page's hash equals node's on days 4 and 7 and differs on the other eight. The segment counts are the same on all 10.
- **The CPU days 0 and 1 against stage 4b's card days:**
  - forage the same by C1, the chase bit-equal, and the threat's spikes and takeoff equal;
  - the orient life's home 0.69438 against the card's 0.69469 (day 0), and 0.71301 against 0.71180 (day 1).
- **Node's day clock:** forage 5,376 to 7,471 ticks, the threat 188 to 230 frames, the day 7,865 to 10,001 ticks.
- **The page's machine:** 4 cores, HeadlessChrome 159.

**What it says.**
- **The whole day runs in the page with no WebGPU device**, and it is node's day:
  - the CPU eye equals the answer key on every frame of the ten flights;
  - forage, the chase, the threat and the day's clock equal node's on every registered day;
  - the timing bounds hold with room: the median tick is 2.3 ms against 10, and the median frame 3.6 ms against 16.7.
- **The orient life is node's within 1e-9, but not bit for bit.** That holds on every field and every tick, the morning and the evening. `out` differs in its last bits on 9 of the 10 days.
  - ORIENT's registered reading asked for `out` bit for bit, and that is the miss.
  - 16.7 said so before the runs, from the try-out days.

**Inferences (not rows; untested here):**
- **Why the orient life's last bits differ.** Both lives take the key's ring view (`flyDayCompass.keyView`). Node's day runs the life with `flyDayCompass.runLife`, the page's with `runLifeAsync`, in the browser.
  - So the bits part either between those two functions or in the two engines' arithmetic.
  - Which operation first differs, and why, was not checked.
- **The portraits' hashes differ** because the trails they draw differ in their last bits. The segment counts are the same.

**Said before the reading** (in 16.7 and the commits):
- ORIENT would very likely miss on its literal reading, and the verdict would very likely be NOT SUPPORTED. On the try-out days, `out` was 2.5e-12 and 8.4e-13 apart;
- the try-outs' numbers for every row (16.7);
- the commands' own lines (above).

**NOT CHECKED (beyond 16.6 and 16.7):**
- which operation makes the orient life's last bits differ;
- ORIENT under the other reading as a row: `out` by its difference held on 10 of 10 as a reported line only, and no amendment was made;
- a second page run, or the page on another machine, browser or load.

Stage 8 is closed. Stage 9 (both eyes, both Giant Fibers) was registered as section 17, before any of its code, and is being built.

## 17. STAGE 9 REGISTRATION: both eyes, both Giant Fibers (2026-12-22, written before any stage-9 code exists; Keith: "let's do a stage 9 and stage 10 too")

**Stage 9 is defined here, and this reading is mine.** Stages 7 to 10 are my definitions (section 15); Keith can redirect them.

**Where things stand.**
- **The model fly has one eye and one Giant Fiber.**
  - The eye is the generic right eye (`flyEyeView.makeEye`: axis at azimuth 60°, radius 78°, 757 cells).
  - Its frame carries the 57 right LPLC2 units that fall inside it (`loadUnits("R")`).
  - One fiber (`flyDay.createGfOnline`) takes their count, and the fly takes off at its first spike.
- **Every looming ball in the day comes from the right** (azimuth 50° to 70°). A ball on the left would never be seen.
- **The male CNS has two of each.** Its 311 LC4 and LPLC2 cells that synapse onto a Giant Fiber each synapse onto their own side's fiber only (17.1).

**The question.** Add the left eye, its own 58 LPLC2 units and the left Giant Fiber, each side its own chain, with the fly taking off at the first spike of either fiber. Then:
- is the right side's day unchanged?
- does the fly escape a loom on its left, through the left fiber, as it escapes one on its right?
- does each fiber stay silent for the other side's balls, including the part of a ball that crosses into its frame?
- does it escape a loom from straight ahead, where the two frames meet?

**Stage 9 is node only**, as stage 7 was. The day act takes both eyes, with stage 7's direction, in stage 10.

### 17.1 What was computed or seen before this registration (said first)

**A first draft of this section was wrong on the seam, and was corrected before it was committed.** It said a ball straight ahead "falls in a gap 2.3° wide" between the frames, and forecast CROSS at 93% because "the far frame never holds the ball". A second probe (below) showed that each frame's values see about 10° past the midline, and that the far frame sees the start of every PASS. The rows, the forecasts and BLIND (a new integrity row) were then rewritten. No flight had been run.

- **The inputs onto the two fibers** (`vendor/male-cns/giant-fiber-input-signs.json`, its `lcCells`; GF_R is body 10001, GF_L is 10010):

  | type, side | cells | synapses onto its own side's fiber | onto the other fiber |
  |---|---|---|---|
  | LC4, left | 71 | 3,782 | 0 |
  | LC4, right | 55 | 2,580 | 0 |
  | LPLC2, left | 94 | 2,642 | 0 |
  | LPLC2, right | 91 | 2,220 | 0 |

  All 11,224 synapses are onto the cell's own side's fiber. No cell has even one onto the other.
- **Between the two fibers** (`vendor/male-cns/lc4-direction-circuit.json`, stage 7's fetch from the male CNS's significant-only weights, among LC4, DNp01, DNp02, DNp04 and DNp11): one synapse from GF_R onto GF_L, and one from GF_L onto GF_R.
- **The units** (`tools/ship/flyEyeLattice.loadUnits`, by `flyEmdLplc2Gf.latticeUnits`' rule, in each side's 200 x 150 frame, +x toward the front):

  | side | units | x | y | x ≥ 150 (the front quarter) | x ≤ 49 (the back quarter) | the most frontal unit looks at | can ever be active (below) |
  |---|---|---|---|---|---|---|---|
  | right | 57 | 11.3 to 184.3 | 1.6 to 144.8 | 12 | 12 | azimuth 5.42°, elevation 6.33° | 43 (x 18.3 to 180.4) |
  | left | 58 | 12.4 to 187.1 | 6.9 to 148.6 | 11 | 12 | azimuth −4.48°, elevation −5.11° | 46 (x 19.0 to 182.8) |

- **The units that can ever be active** (computed from the model's arm boxes):
  - A unit's value (`flyEmdLplc2Gf`, multiplicative) is the product of its four arms, each over its threshold. Each arm is a box of the 100-pixel receptive field, clipped to the frame (`flyModelFast`'s boxes are the reference's).
  - So a unit with an arm clipped wholly out of the frame can never be active: 14 of the right's 57, and 12 of the left's 58. Both most frontal units are among them.
  - Near the front edge, the live units keep little of their front arm: the right's at x ≥ 150 keep 9% to 88% of it, the left's 3% to 100%.
- **The left side's orientation.** `latticeUnits` uses one rule for both sides: front is (+1, −1)/√2 and up is (+1, +1)/√2 in lattice units.
  - **Read in FLY_RETINOTOPY_RF_WIP.md Part 1:** LPLC2's four lobula-plate sub-fields lie at the same lattice offsets on both sides. Layer 1 (front-to-back) is at (−1.38, +1.37) on the right and (−1.28, +1.30) on the left, and so on.
  - So the rule gives the same anatomical directions on both sides. That is my inference. Part 1 itself says only that the lattice is indexed the same way, not what that means in space.
- **The left eye's geometry** (computed, by a scratch probe):
  - `flyEyeView.mirrorEye(makeEye())`: every left cell's direction is the right cell's with y negated, exactly.
  - The left frame's pixel directions (`flyEyeToFrame.pixelDirections`, whose +x is toward the front on either side) are the right's mirrored, exactly.
  - So the left eye's mosaic map (`makeFrameMap(left, "mosaic")`) is the right's at all 30,000 pixels.
  - The threat's world is a flat sky and the ball, with the ground off (`flyDay.worldScene`), so a flight with every azimuth negated is the mirror image of the original, up to rounding.
- **The frames' reach** (computed, by a second scratch probe: one static ball at a time, at set places 0.25° apart, seen by one eye's CPU eye and frame; no model, and no flight's frame):
  - Each frame's pixel centres run, at the middle row, from azimuth ±118.87° at x = 0 to ±1.13° at x = 199. No pixel centre lies within 1.13° of the midline.
  - **But each frame's values see past the midline.** A frame changes when a ball's near edge comes within 10.0° to 10.7° of the midline from the other side, or crosses it. This holds at elevations −5° to 5°, for balls of 30° and 80°, with no gaps. Inference: the cells' acceptance reaches past the frame's front pixels. The cells themselves reach 18° past the midline.
  - So a ball straight ahead shows in both frames: a 30° ball there changes 4,362 of each frame's 30,000 pixels.
  - Checked on the mirror: the right frame on a mirrored ball changes as many pixels as the left frame on the original.
- **What the far frame can see of each flight** (computed from `threatSpec` and `stimulus` only).
  - g is the angle from the ball's near edge to the midline: asin(cos el · |sin az|) minus the ball's radius. By the reach above, g under 10° is seen, and g of 11° or more is not.
  - **LOOM:** g stays at least 11.68° after any takeoff at up to 78°, on every LOOM of seeds 11 to 20 and 111 to 125, seen from the eye as `runThreat` moves it. So the far frame never sees a LOOM that takes off by then. Without a takeoff, the last frame of LOOM 112 (g 7.1°) would be seen, and of the day's 17 and 18.
  - **RECEDE:** the far frame sees the first frame of RECEDE 115 (g 4.2°) and 118 (5.6°). 111's first frame is at the edge of the reach (10.9°). The other seven are never seen.
  - **PASS: the far frame sees the start of all ten.** A PASS starts 45° in front of its azimuth, at 30°, and sweeps backward.
    - Its first 10 to 33 frames are seen, with 1 or 2 more at the edge of the reach.
    - On seven of the ten, the ball crosses the midline, by up to 9.6° (seed 117).
  - The LEFT flights mirror these exactly, for the right frame.
  - The try-outs: PASS 121 to 125 are seen for 13 to 26 frames, and RECEDE 123 for its first frame.
- **The sky lead's hidden ball** (`DAY_THREAT.hide`: azimuth −120°, distance 1000, angular radius 0.086°):
  - it is 180° from the right eye's axis but 60° from the left's, inside the left eye's 78°;
  - on the CPU eye's panorama (512 x 256 at ss 2), the sub-sample nearest its centre is 0.185° away, so it covers none.
- **The flights' azimuths** (`flyDay.threatSpec("loom", seed)`, computed, not flown):
  - seeds 111 to 120: 63.6, 51.5, 65.1, 64.7, 60.1, 67.5, 64.2, 59.5, 56.9 and 65.0°;
  - so AHEAD (each minus 60°): 3.6, −8.5, 5.1, 4.7, 0.1, 7.5, 4.2, −0.5, −3.1 and 5.0°. Two start within 1.13° of the midline (seeds 115 and 118);
  - try-outs 121 to 125, AHEAD: −9.0, 9.3, −9.2, −8.3 and −7.6°.
- **Each LOOM's centre against the units that can be active.** The centre's frame place is the pixel nearest its direction. The nearest live unit is measured by the larger of |dx| and |dy|; a unit's central square is ±16.7 px.
  - The right's LOOMs that took off: stage 1b's (seeds 11 to 20), 7.1 to 14.1 px; stage 6's PLAIN (71 to 80), 8.6 to 13.1 px.
  - RIGHT (111 to 120), with the right's units: 8.1 to 13.1 px.
  - LEFT, with the left's units at the same frame places: 8.2 to 13.2 px.
  - **AHEAD:**
    - The centre falls in the right frame on 111, 113, 114, 116, 117 and 120. On 112 and 119 it falls in the left frame. 118's nearest pixel is on the left frame's front edge. 115 is in neither (its nearest pixels are 1.0° and 1.2° away).
    - The nearest live unit is 5.1 to 15.6 px off on seven (111: 14.6, 112: 5.1, 113: 10.6, 114: 11.6, 116: 10.1, 117: 15.6, 120: 13.1). It is 19.2 px off on 119 and 26.2 on 118.
    - Each of those units keeps only 12% to 30% of its front arm.
- **Read before, and known:**
  - FLY_RETINOTOPY_RF_WIP.md Parts 52 and 53: in Part 42's population model, at calibrated angles, the left LPLC2 population encodes the same looming size as the right (38.7° against 38.5°). That is another model.
  - all on the right eye:
    - stage 1b's sky-lead flights, seeds 11 to 20: LOOM took off 10 of 10 (at 33.8° to 50.7°, N_act peaking at 1 or 2), and RECEDE and PASS were silent (D1b, 30 of 30);
    - stage 1's flights without a lead: PASS seeds 1 and 9 fired, 5 spikes each (D1, 28 of 30);
    - stage 6's PLAIN flights, seeds 71 to 80: D1, 30 of 30;
    - stage 8's try-out flights 21 and 22 (N_act peak 1; flight 21 spiked 5 times).
- **Not run before this registration:** any model or fiber on any flight below, left or right, and any two-eyed flight.
  - The probes rendered single static balls at set places, not a flight's frames.
  - They read the model's arm boxes, but stepped no model.

### 17.2 Fixed choices

- **The left eye:** `flyEyeView.mirrorEye(flyEyeView.makeEye())`, the generic right eye's mirror image (axis at azimuth −60°).
  - Its values come from stage 6's CPU eye (`flyDayCpuEye.makeCpuEye(left)`), on the same panorama: 512 x 256 at ss 2, the answer key's.
- **The left frame:** `flyEyeToFrame.makeFrameMap(left, "mosaic")`, the bridge the right uses.
- **The left units:** `loadUnits("L")`, the 58 left LPLC2 units inside the frame.
- **The left model:** the right's model, with the 58 units.
- **The left Giant Fiber:** `createGfOnline` with the right's parameters, driven by N_act × 200 · 150 / 58, the right's scale with the left's own count.
  - Both fibers keep the same weight w. The left's 2,642 synapses against the right's 2,220 are reported, not used.
- **The two fibers are independent.** Neither excites or inhibits the other (17.1: one chemical synapse each way).
- **The takeoff:** at the first frame on which either fiber spikes. Both may spike on that frame, and the run records which did.
  - Its velocity is still `takeoffVelocity`'s, away from the predator's true direction. The circuit's direction is stage 10's.
- **The right side's chain is the day's, unchanged:** the same eye, frame, units, model and fiber, and the same frame order.
- **Each side's sky frame** is its frame on a flight's first frame.
  - Every flight starts with the sky lead, whose hidden ball covers no sub-sample on either eye (17.1), so this is the frame of an empty sky.
  - Every frame records, per side, how many of its 30,000 pixels differ from it.
- **The flights**, all on the PLAIN arm with the sky lead and the takeoff, as stage 6 flies them:
  - **DAY:** the day's 10 LOOMs (seeds 11 to 20), each flown twice: one eye, by `flyDayCpuDay.dayThreat` as the day flies it, and both eyes.
  - **RIGHT:** seeds 111 to 120, each LOOM, RECEDE and PASS as `threatSpec` draws it (azimuth 50° to 70°), so 30 flights.
    - Each is flown with both eyes, and with the right eye alone.
  - **LEFT:** the 30 RIGHT flights mirrored: every azimuth on the path negated, the lead's hidden ball's included (to +120°). Each is flown:
    - with both eyes;
    - **for MIRROR**, with the left eye alone carrying the RIGHT's 57 units at their places in the frame, and their fiber.
  - **AHEAD:** seeds 111 to 120, each LOOM with its azimuth minus 60° (17.1), and the day's hidden ball. Flown with both eyes, so 10 flights.
- **The seeds:**
  - 111 to 120 are registered. The try-outs are 121 to 125.
  - 106 to 110 are for the probes' throwaways. This registration's probes flew none.
- **150 flights in all:** DAY 20, RIGHT 60, LEFT 60, AHEAD 10.

### 17.3 Rows

| row | what | rule |
|---|---|---|
| **DAY-SAME** (integrity) | The day's 10 LOOMs with both eyes, against one eye: the right's N_act at every frame, its fiber's spikes and the takeoff frame. And the left fiber | Equal on all 10, with the left fiber silent on all 10; or nothing is weighed |
| **MIRROR** (integrity) | The left eye alone, with the right's 57 units, on each LEFT flight, against the right eye alone on its RIGHT flight | N_act at every frame, the spikes and the takeoff frame equal on all 30; or nothing is weighed |
| **BLIND** (integrity) | Each side, on each of the 150 flights, whose frame equals its sky frame (17.2) on every frame | N_act 0 on every frame, and no spike; or nothing is weighed |
| **LEFT** | The 10 LEFT LOOMs with both eyes | The fly takes off on all 10, each on a frame on which the left fiber spikes |
| **CROSS** | Each fiber on the other side's flights, with both eyes: the left on the 30 RIGHT flights, the right on the 30 LEFT flights | No spike on any of the 60 |
| **AHEAD** | The 10 AHEAD LOOMs with both eyes | The fly takes off on all 10 |
| reported | see below | - |

**Reported, not rows:**
- RIGHT's 10 LOOMs: their takeoffs with one eye and with both;
- the takeoffs on the 20 RECEDEs and PASSes, left against right;
- each LOOM's takeoff frame and first-spike angle, left against right on the same seed;
- each side's N_act peak;
- for CROSS:
  - on each of the 60 flights, the frames on which the far frame differs from its sky frame, and the far side's N_act on them;
  - whether those are the flights 17.1's geometry names: every PASS, and RECEDEs 115 and 118, with 111 at the edge;
- on AHEAD: which fiber spiked first, and whether both did;
- for MIRROR: the largest difference between a left cell's value on a mirrored flight and the right cell's on the original.

**The verdict:**
- **SUPPORTED** (with both eyes, the fly escapes a loom on either side, each side by its own fiber, and the right side's day is unchanged): DAY-SAME, MIRROR and BLIND hold, and LEFT and CROSS hold.
- **NOT SUPPORTED:** the integrity rows hold, and LEFT or CROSS misses.
- If an integrity row misses, nothing is weighed.
- **AHEAD is scored on its own.** It is not in the verdict.

**What each miss would say:**
- **BLIND** missing: a chain moved with no change in its frame. That is a slip in the code.
- **LEFT** missing with MIRROR holding: the left eye's machinery is the right's mirror image, but the left's own 58 units, at their own places, do not drive its fiber to a spike on every loom. That is the left lattice's layout or its orientation (17.1's inference), not the mirror.
- **CROSS** missing, with BLIND holding: the far fiber spiked on a flight whose far frame saw part of the ball.
  - The far side's front units took the other side's ball, at its frame's edge, for a threat.
  - On a PASS or a RECEDE, that is a false alarm by D1's rule.
- **AHEAD** missing: a ball from straight ahead escapes the model on some flights.
  - Its centre falls at or past each frame's front edge, where the units that can be active keep little of their front arm (17.1).
  - The male CNS has no LPLC2 cell onto the other side's fiber, so a real fly would see such a ball with the two eyes' overlap. This model's frames do see about 10° past the midline, but their units there are cut short.

### 17.4 Forecasts (written now, before any stage-9 code)

| row | forecast | why |
|---|---|---|
| DAY-SAME | 97% | The right's chain is the day's code. The left frame cannot see a day LOOM while the fly takes off by 78° (17.1), and stage 1b's took off by 50.7° |
| MIRROR | 88% | The left eye's cells, frame and pixel directions are the right's mirrored, exactly, and the threat's world has no ground (17.1). But the CPU eye sums a mirrored cell's pixels in the other order along a row, so its values may differ in the last bits. N_act counts units over thresholds, and moves only if a value sits on one |
| BLIND | 99% | A frame that never changes gives the model nothing: its first frame only stores the picture, and a still picture gives no high-pass output (`flyDay.leadRows`' note). So a side that never sees the ball should count no unit, and drive its fiber not at all |
| LEFT | 85% | The left's live units put one within 8.2 to 13.2 px of each LEFT LOOM's centre. That is as close as on the right's LOOMs that took off (7.1 to 14.1 px, in stages 1b and 6). But one or two units carry each takeoff (N_act peaked at 1 or 2 on stage 1b's LOOMs, and at 1 on stage 8's try-outs), and the left's are not at the right's places |
| CROSS | 88% | The far frame sees part of the ball on 12 flights a side (17.1): the start of every PASS, and the first frame of two RECEDEs. Inference: what it sees shrinks toward its front edge as the ball leaves. Inward motion inhibits an arm, and a unit fires only with all four arms past threshold. The near eye saw the whole of such balls and stayed silent (stage 1b's and 6's sky-lead PASSes and RECEDEs, 40 of 40). But one unit's rise can fire a fiber (stage 8's try-out flight 21), and stage 1's PASSes without a lead fired 2 of 10 |
| AHEAD | 40% | Both frames see each AHEAD ball from its first frame (17.1), and on seven of the ten a live unit lies within 16.7 px of its centre. But those units sit at the frames' front edges and keep only 12% to 30% of their front arm, which must pass its threshold too. 115's centre is in neither frame, and 118's and 119's nearest live units are 26.2 and 19.2 px off |
| SUPPORTED | 63% | 0.97 × 0.88 × 0.99 × 0.85 × 0.88 = 0.63 |

### 17.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayBinocular.mjs`:
    - the constants and the flights;
    - the mirrored path;
    - the left side's chain;
    - `runThreat2`: one flight with one side or two, each with its own fiber, and one takeoff;
    - per side and frame, the pixels that differ from the side's sky frame;
    - the rows' helpers.
  - `tools/flyDayBinocularRun.mjs --registered | --tryout`: the 150 flights in node, into `brain/flyDay-stage9.json`. It prints no row.
  - `tools/flyDayStage9Agg.mjs <run>`: the reader, committed before the run.
  - `tools/ship/flyDayBinocular-selfcheck.mjs`: the pure gate, on the try-out seeds and on made-up series.
  - `tools/flyDayBinocularSweep.mjs`: its mutation sweep. No mutant makes the gate fly a registered seed.
- **Then the run:** `node tools/flyDayBinocularRun.mjs --registered --out brain/flyDay-stage9.json`, committed unread. It is read once, with `node tools/flyDayStage9Agg.mjs brain/flyDay-stage9.json`.
- **Estimated cost:** the 150 flights at about 2 to 4 s each; the sweep about an hour.

### 17.6 NOT CHECKED (planned)

- the page and the day act (stage 10);
- any coupling between the two fibers: electrical synapses are not in the connectome's tables, and the one chemical synapse each way is left out;
- LC4's part: the fibers are driven by the LPLC2 units only, as before, though 6,362 of the 11,224 synapses are LC4's;
- the left eye's own map: it is the generic right eye's mirror image;
- the left lattice's orientation in space: 17.1's inference, and Part 49's left calibration, which reads IN PART;
- the two sides' synapse counts: both fibers keep the same weight;
- the eyes' overlap in front: here each frame's values see about 10° past the midline, and each eye's cells 18°. This was not compared with the fly's own binocular overlap;
- the arms clipped at the frame's edges: the model's own rule, kept, which leaves 14 right and 12 left units that can never be active;
- looms from behind, from above, or between 10° and 50° to the side;
- a world with the ground on: the threat's world has none, so the mirror is exact;
- the takeoff's direction (stage 10), and what one fiber's spike alone does to the legs.

### 17.7 Stage 9 built (2026-12-22): what exists, and what I saw before the registered run (said first)

**What I saw before the registered run** (all on try-outs: the day's try-out LOOM 21 and seed 123, and for paths only the try-outs 121 to 125 and the throwaways 106 to 110; no registered flight has been flown):
1. **17.1's "a flight with every azimuth negated is the mirror image of the original, up to rounding", and 17.6's "so the mirror is exact", were wrong for the ball's light.** The scene's lamp (`flyEngineView.FIELD.lamp`) is a point light at [10, 30, 5], with ambient 0.25. That is 4.7 cm to the fly's right of the eye (z 0.3), so a mirrored ball is lit from another angle.
   - Along the ray to its centre, a ball at azimuth 60° and elevation 0 has luma 0.2275 on the right at 30 cm, and 0.2562 mirrored. At 100 cm the two are 0.3242 and 0.3251, and at 300 cm both are 0.3349 (by code, a probe with the ball placed by hand at azimuth ±60°). The sky's luma is 0.6845.
   - On the try-out's three mirrored flights (seed 123), the largest difference between a left cell's value and the right cell's was 0.0729 on the LOOM (frame 200), 0.0757 on the RECEDE (frame 54) and 0.0721 on the PASS (frame 159). On those frames the ball was 4.8, 3.2 and 5.8 cm from the eye; the LOOM's path runs from 49.1 to 2.1 cm, and the PASS keeps 5.8 cm.
   - **MIRROR still held on all three:** N_act at every frame, the spikes and the takeoff frame were equal.
   - The eyes, their frames and the world's geometry are exact mirrors. The left frame's map is the right's pixel for pixel (0 of 30,000 differ). The LEFT paths' centres are the RIGHT paths' mirrored about the eye's plane (z = 0.3) to within 1.1e-13 cm: over 6,311 centres, by code, on the try-outs and throwaways, the largest on the lead's hidden ball at 1,000 cm.
   - This was not known when 17.4's MIRROR forecast (88%) was written. Its reason ("its values may differ in the last bits") was wrong in size.
   - **The forecast and the row stay as written**, and they will be scored as written.
2. **The try-out's rows** (15 flights; the try-out is no registered flight):
   - DAY-SAME held on the 1 day LOOM, MIRROR on the 3 mirrored flights, BLIND on the 3 of 23 sides that never saw the ball, LEFT on the 1 LEFT LOOM, CROSS on all 6, and AHEAD on the 1.
   - **DAY 21:** one eye and both alike, the takeoff at 216 by the right fiber. The left frame never changed.
   - **LOOM 123:** RIGHT took off at 200 by the right fiber (the predator at 36.4°), with one eye and with both. LEFT took off at 203 by the left fiber (45.1°), 3 frames after its mirror flight's 200.
   - **CROSS:** on both sides alike, the far frame differed from its sky frame on the RECEDE's first frame (50) and the PASS's first 18 frames (50 to 67), as 17.1 said, and never on the LOOM. The far N_act was 0 on every frame.
   - **AHEAD 123** (azimuth −9.25°): the takeoff at 177 by the left fiber, with the predator at 14.9°. The right fiber never spiked.
3. **What the try-outs cannot show:**
   - **A fiber's scale.** AHEAD 123's left fiber spikes on the same 0.5 ms sub-steps (1.771 to 1.779 s) at 30,000 / 58 and at 30,000 / 57. One unit is active on one frame, and either drive crosses threshold at once. Stage 8's mutant 131 was equivalent for the same reason (16.7).
   - **Spikes in two frames.** On every try-out side that spiked, its 5 spikes fell in one frame, the one frame on which N_act was above 0 (it was 1). So the takeoff kept at the first spiking frame, and the first spike frame kept first, are read in the code but not seen.
   - **Both fibers on the takeoff frame.** No try-out flight had it, so the record of both is not seen either.
4. **Time:** the runner's try-out flew its 15 flights in 11.0 s on 2 workers. So the registered 150 should take about 2 minutes on 2 workers, and less on 4.

**What exists** (committed at 4532dacee, before any registered flight; the gate's added check is committed with this section):
- **`brain/flyDayBinocular.mjs`:**
  - `BINOCULAR`, 17.2 to 17.4's choices, rows, forecasts and 17.1's far-frame lists. Loading it throws if the day's threat is not 17.2's PLAIN LOOM with the sky lead.
  - `flightsOf`, the 150 flights or the try-out's 15.
  - `pathOf`, the paths:
    - RIGHT and DAY are `threatPath`'s;
    - LEFT has every row's azimuth negated (the hidden ball's to +120) and its centres placed again by `bodyAt`;
    - AHEAD is the LOOM turned by −60°.
  - `chainOf`, an eye with stage 6's CPU eye and the bridge's mosaic map. `sideOf`, a chain with its units and a label: R, L, or Lr (the left eye with the right's 57 units, for MIRROR).
  - `runThreat2`, one flight with one side or two:
    - each side keeps `runThreat`'s order on its own fast model and its own online fiber, driven by N_act × 30,000 / its own units;
    - one takeoff, at the first frame on which a side spikes, with the sides that spiked on it;
    - per side and frame, N_act and the pixels that differ from its sky frame.
  - `dayThreatSeen`, `flyDayCpuDay.dayThreat` as the day flies it, with its CPU eye's values only watched.
  - The rows' helpers and `verdictOf`.
- **`tools/flyDayBinocularRun.mjs --registered | --tryout [--workers N]`:**
  - fifty jobs in worker processes. A day job flies one eye, then both. A pair job flies RIGHT with both eyes and with the right eye alone, then LEFT with both and with the mirror, and records MIRROR's value difference. An AHEAD job flies both eyes;
  - the file holds every flight whole, and the modules' and the units' file's sha256s. It prints no row.
- **`tools/flyDayStage9Agg.mjs <run>`:** the one reader.
  - The file's checks: every flight named in order, its sides, every series whole, the spikes in order and in their frames, the takeoff the first spike's and by its sides, the angles, the value difference.
  - Then the six rows, the verdict and 17.3's reported lines.
- **`tools/ship/flyDayBinocular-selfcheck.mjs`:** 111 checks in 19 s (the 111th was added after the sweep, below).
  - It flies only the try-out's seeds.
  - It stops before any flight if one of its checks of the constants, flights, paths, chains, rows, runner or reader fails.
  - It runs the runner's try-out end to end with 2 workers.
- **`tools/flyDayBinocularSweep.mjs`:** 117 mutants. It runs the gate unmutated first, and counts no mutant if that run is red.

**Choices made in the build** (not in 17.2):
- **The sky frame** is kept as the frame's own type (Float32). A NaN pixel counts as equal to a NaN.
- **The one-eyed DAY flight** keeps no angles: `dayThreat` returns none.
- **MIRROR's value difference** is the largest |left − right| over every cell and frame. Two NaNs count as 0 apart, and a NaN against a number as Infinity.
- **When an integrity row misses,** the reader prints the integrity rows, NOT WEIGHED and the reported lines, but not LEFT, CROSS or AHEAD. Stage 8's reader stopped before its reported lines.
- **A try-out mode in the reader**, for the gate. Its every line says TRYOUT, and the reader's command refuses a try-out file.

**The gate and the sweep:**
- **The gate's three first runs** (said here because two changed it):
  1. Its first run failed its check that the left frame's map differs from the right's. They are the same, pixel for pixel. The check now asserts that they are the same, so a mutant giving the left chain the right eye's map is equivalent, and it is not in the sweep.
  2. Its second run failed its check that AHEAD 123's left spikes at 30,000 / 57 differ from those at 30,000 / 58. They are the same (above). That check became a check of the runner's text: each side's drive is N_act × (w·h) / its own units, into its own fiber.
  3. Its third run passed 110/110 in 20 s.
- **The sweep:** 117 mutants, each applying once, in four tar copies of the engine, one part each. In each copy the gate unmutated was green first. The parts took 354 s together; 17.5 said about an hour.
  - **116 red and 1 green: M80**, the mirror flight flown with the left's own 58 units in place of the right's 57.
    - The gate compared the runner's mirror flight with its own on the PASS only, where no unit is ever active.
    - It now does so on the mirrored LOOM 123 too (where a unit is active), keeping the PASS. An added check cannot turn a red mutant green.
    - Against the gate as it now is (111/111 unmutated), M80 alone, in a fresh copy: **red**.
  - No mutant made the gate fly a registered flight: the gate flies only the try-out's seeds, and it stops before any flight when one of its sections 1 to 6 fails. The mutants that move the try-out's seeds or flights are caught there.
- **The older gates:** since they last passed (after 16.8), only stage 9's new files have changed.

**NOT CHECKED (added):**
- a flight on which both fibers spike on the takeoff frame, or whose spikes fall in two frames (above);
- a fiber's scale changing its spikes;
- how much of MIRROR's value differences the lamp makes. The probe compared the rays to the centre and along the disc's horizontal line only;
- the left lattice's units against the right's mirrored places. They are `loadUnits("L")`'s, as 17.2 says.

**The run, next.** It is committed unread and read once:

```
node tools/flyDayBinocularRun.mjs --registered --out brain/flyDay-stage9.json
node tools/flyDayStage9Agg.mjs brain/flyDay-stage9.json
```

### 17.8 Stage 9 read (2026-12-22): the registered run, read once with the reader committed before it

**The file:** `brain/flyDay-stage9.json` (849,570 bytes, sha256 b1685b6f…), made by `node tools/flyDayBinocularRun.mjs --registered --out brain/flyDay-stage9.json`.
- It took 43 s on 4 workers (the file says 42.5 s). The 1-minute load was 0.74 before it and 2.57 after. 17.5 said about 2 to 4 s a flight.
- Committed unread at 89ed9e6e1. Only the runner's own line was seen, and it prints no row.
- Read once with `node tools/flyDayStage9Agg.mjs brain/flyDay-stage9.json`, the reader of 4532dacee (127 ms).

**VERDICT: SUPPORTED.** DAY-SAME, MIRROR and BLIND hold, and LEFT and CROSS hold. AHEAD, scored on its own, holds too.

| row | forecast | result |
|---|---|---|
| DAY-SAME | 97% | **HOLDS.** On the day's 10 LOOMs, both eyes against one: the right's N_act at every frame, its spikes and the takeoff frame were equal on 10 of 10, and the left fiber was silent on 10 |
| MIRROR | 88% | **HOLDS.** The left eye alone with the right's 57 units, on the 30 LEFT flights, against the right eye alone on RIGHT's: N_act at every frame, the spikes and the takeoff frame were equal on 30 of 30 |
| BLIND | 99% | **HOLDS.** 44 of the 230 sides never saw the ball, and every one had N_act 0 at every frame and no spike |
| LEFT | 85% | **HOLDS.** The 10 LEFT LOOMs with both eyes took off on 10, each on a frame on which the left fiber spiked |
| CROSS | 88% | **HOLDS.** No far fiber spiked on any of the 60 flights: the left on RIGHT's 30, the right on LEFT's 30 |
| AHEAD | 40% | **HOLDS.** The 10 AHEAD LOOMs took off on 10 |
| SUPPORTED | 63% | **came** |

**The forecasts' score** (Brier, by code from the reader's lines and 17.4's table): **0.0785 over 7 rows, all 7 came.**
- AHEAD's 40% gave 0.36 of the sum 0.5492, SUPPORTED's 63% 0.1369, and the other five 0.0523.
- Stage 7's was 0.1454 and stage 8's 0.1237.

**Reported** (from the reader's lines; the ranges, medians and counts by code from them):
- **The run's modules** are the files as they are now (sha256).
- **RIGHT's 10 LOOMs:** the takeoff frame with the right eye alone and with both eyes was the same on 10 of 10 (frames 179 to 221), by the right fiber.
- **The RECEDEs and PASSes:** no takeoff on any of the 40, RIGHT or LEFT.
- **Each LOOM, LEFT against RIGHT on the same seed:**
  - LEFT took off by the left fiber at frames 181 to 223, with the predator at 43.0° to 52.0° (median 44.5°);
  - RIGHT took off by the right fiber at frames 179 to 221, at 35.4° to 49.0° (median 46.65°);
  - LEFT's frame less RIGHT's ran from −1 to 3, and was 0 on 114 and 120. LEFT's angle was the larger on 4 seeds, the same on 2 and the smaller on 4.
- **N_act's peaks:**
  - On every LOOM flight one side peaked at 1 or 2, and every other side at 0. On RIGHT's, LEFT's and AHEAD's, that side's fiber is the one the fly took off by.
    - It was 2 on the day's LOOMs 13 and 20 (with one eye and with both) and on LEFT's 114 and 118.
    - It was 1 on all the others: RIGHT's 10, the mirror's 10, AHEAD's 10 and the rest of the day's and LEFT's.
  - On every RECEDE and PASS, every side peaked at 0.
- **CROSS's far frames:**
  - The far frame differed from its sky frame on 26 of the 60 flights. These are the 13 a side that 17.1's geometry names: every PASS, RECEDEs 115 and 118, and 111, which 17.1 put at the edge and which was seen on both sides.
  - On the PASSes it differed on 11 to 33 frames, each time from frame 50 (the lead's end) on; on the RECEDEs on frame 50 alone. The two sides' counts were the same, seed by seed.
  - The far N_act was 0 on every frame of all 60.
- **AHEAD:**
  - The right fiber spiked first on 6 (111, 113, 114, 116, 117, 120) and the left on 4 (112, 115, 118, 119). On every one only one fiber spiked at all.
  - The first spikes came at frames 173 to 214, with the predator at 18.7° to 40.2° at the takeoff.
  - The three 17.4 doubted most took off by the left fiber: 115, whose centre is in neither frame, at 214; 118 and 119, whose nearest live units are 26.2 and 19.2 px off, at 203 and 185.
- **MIRROR's largest value difference:** 0.0782, on RECEDE 112, frame 52, cell 489. By kind, the LOOMs' was 0.0771, the RECEDEs' 0.0782 and the PASSes' 0.0742. The try-outs' was 0.0757 (17.7: the lamp).

**What it says.**
- **With both eyes, the model fly escapes a loom on either side, each side by its own Giant Fiber.** The right side's day is unchanged.
- **Neither fiber fired for the other side's balls.** That includes the 26 flights on which part of the ball crossed into its frame. No side whose frame never changed counted a unit or spiked.
- **The left side's machinery acts as the right's mirror image.** In N_act and in the fibers it did so on all 30 mirrored flights, though the lamp lights a mirrored ball differently.
- **A loom from straight ahead escaped on all 10,** each by one fiber alone: the right on 6, the left on 4.

**Inferences (not rows; untested here):**
- **LEFT's differences from RIGHT come from the left units' own places.**
  - With the right's units, the left eye gave RIGHT's N_act, spikes and takeoffs exactly (MIRROR).
  - With its own 58 units, the takeoff moved by −1 to 3 frames.
  - So, by the rows' design, the differences come from the left lattice's layout, not from the mirrored eye. Which units carried each LEFT takeoff was not read.
- **AHEAD's 40% was too low.** 17.4 doubted the units at the frames' front edges, which keep 12% to 30% of their front arm. Every AHEAD loom drove one unit on one side to a spike anyway. Which units, and how much of their arms they kept, was not read.
- **The lamp's largest difference came early in a RECEDE,** whose ball starts near (RECEDE is LOOM reversed). On the try-outs the largest came with the ball 3 to 6 cm from the eye (17.7). The registered flights' distances were not computed.

**Said before the reading** (in 17.7 and the commits):
- the try-out's flights and rows, which all held;
- the lamp's effect on MIRROR's values, seen on the try-outs;
- the sweep's one green mutant, and the gate's added check;
- the gate's two corrections.

**NOT CHECKED (beyond 17.6 and 17.7):**
- which units carried each takeoff on either side, and how much of their arms AHEAD's kept;
- a second run of the registered flights. The gate compared the try-out's flights in its own process with the runner's;
- where on the registered flights the lamp's differences fall, beyond the largest's place;
- looms between 10° and 50° to either side, or from behind (17.6).

Stage 9 is closed. Stage 10 (the day act with both eyes and stage 7's direction) is registered next, as section 18, before any of its code.

## 18. STAGE 10 REGISTRATION: the day's threat act with both eyes and the circuit's direction (2026-12-22, written before any stage-10 code exists; Keith: "let's do a stage 9 and stage 10 too")

**Stage 10 is defined here, and this reading is mine.** Stages 7 to 10 are my definitions (section 15); Keith can redirect them.

**Where things stand.**
- **The day's threat act** (stages 4b and 8) flies one eye and one Giant Fiber. It jumps by `takeoffVelocity`: away from the predator's true direction, a shortcut.
- **Stage 7** showed that the connectome can give the jump's fore-aft direction. LC4's synapses onto DNp02 (backward) and DNp11 (forward), read through stand-in units, called BACKWARD for every loom at 20° and FORWARD for every loom at 100° (15.8).
- **Stage 9** showed that with both eyes, each with its own Giant Fiber, the fly escapes a loom on either side, and the right side's day is unchanged (17.8).
- Both were node only.

**The question.** Put both into the day:
- the day's threat act flies both eyes and both fibers, as stage 9 does. The day's LOOM comes from the right on half the days and from the left on the other half;
- the jump's direction is the LC4 read-out's call (stage 7), on the side whose fiber fired, in place of `takeoffVelocity`'s;
- in node, and on the page (fly-day.html's day act), as stage 8 did for one eye.

Then:
- is the rest of the day unchanged?
- does each side's read-out call the day's looms backward?
- does the fly still escape, jumping that way?
- does the page fly the same day as node, in real time?

### 18.1 What was computed or seen before this registration (said first)

- **The day's LOOMs** (`flyDay.threatSpec("loom", seed)`, seeds 11 to 20, computed as in every earlier stage):
  - azimuth 50.51° to 69.31°, elevation −4.34° to 4.49°, speed 26.14 to 34.35 cm/s;
  - seeds 15 (69.01°) and 20 (69.31°) are nearest the read-out's neutral point (below), and 12 is at 67.01°.
- **Stage 7's neutral point, by a straight line** (by code from 15.8's reported ratios). D_DNp02 / D_DNp11 ran 1.19 to 1.38 at 60° (SIDE) and 0.54 to 0.61 at 100° (REAR). A straight line through the midpoints (1.285 and 0.575) crosses 1 at 76.06°.
  - This is an inference: no loom between 60° and 100° was flown, and the day's LOOMs have their own elevations and speeds.
- **The left LC4 units** (`flyDayDirection.lc4Units(retino, { side: "L" })`, computed):
  - 42 of the 71 left LC4 cells fall inside the left frame (x 9.6 to 188.1), against the right's 31 of 55;
  - their synapses onto the left DNs: DNp02 1,395 (from 42 units), DNp11 1,054 (from 41), DNp01 2,264 (42) and DNp04 3,659 (42). The right's 31 units give the right DNs 1,159, 826, 1,536 and 2,499 (15.8);
  - they are placed by the right's rule, about the left LPLC2 cells' centre, as stage 9's left LPLC2 units are. 17.1 read that LPLC2's lobula-plate sub-fields lie at the same lattice offsets on both sides. Whether the lobula's lattice, where LC4's places come from, does the same was not read;
  - **no gradient (ρ) was computed over the left frame's units**, and no read-out was run on any left flight.
- **D4 under four jumps, on constructed looms** (a scratch probe: no chain, no fiber, no registered seed).
  - 54 looms over the day's ranges: azimuth 50°, 60° and 70°; elevation −5°, 0° and 5°; speed 25 and 35 cm/s.
  - The takeoff was placed where the loom's angle first reaches 35°, 45° or 55°, and the fly moved from the next frame on.
  - **The true direction** (`takeoffVelocity`): D4 held on 54, on the first frame after the takeoff.
  - **Straight BACKWARD** (the takeoff's speed and climb, along the body's axis): held on 54, on the first frame. The first frame's step was at most 0.441 of the loom's (D4's bound is 0.5).
  - **Straight FORWARD:** held on 45, 3 to 6 frames after the takeoff. The 9 misses were every loom at 35 cm/s with the takeoff at 55°.
  - **Straight up:** held on 54, 2 to 3 frames after the takeoff.
  - For scale: the day's LOOMs took off at 33.8° to 50.7° in stage 1b (17.1), and stage 9's RIGHT and LEFT LOOMs at 35.4° to 52.0° (17.8).
- **Stage 8's one-eyed day** (16.8): the page's threat frame took 3.60 ms at the median and 7.90 ms at p95, with the drawing.
- **Not run before this registration:** the read-out on any day LOOM, on either side; any flight with a jump in the circuit's direction; any two-eyed day.

### 18.2 Fixed choices

- **The day's LOOM** (node's `dayInNode` and the page's `dayOnCpu`):
  - day k's own (seed 11 + k mod 10, PLAIN, the sky lead);
  - **on the right when ⌊k/10⌋ is even, and mirrored to the left when it is odd**, by stage 9's mirrored path (every azimuth negated, the hidden ball's included);
  - so days 0 to 9 are on the right, 10 to 19 on the left, and so on: 50 days a side, each seed on 5 days a side.
- **Both eyes**, as stage 9 flies them:
  - the right chain is the day's: its eye, frame, 57 units, model and fiber;
  - the left chain: `mirrorEye`, its frame, the 58 left units, their model and fiber;
  - each on stage 6's CPU eye, with the takeoff at the first frame on which either fiber spikes.
- **The read-out**, stage 7's, on each side:
  - each side's LC4 units: the right's 31 (stage 7's) and the left's 42, by `lc4Units` on that side;
  - their activity is read from that side's LPLC2 model's tables after its step: stage 7's stand-in (four boxes of an LPLC2 unit's size, outward motion rectified);
  - the weights: each unit's synapses onto that side's DNp02 and DNp11, normalised over the side's units;
  - each side's D_DNp02 and D_DNp11 sum over its units and over the frames from the lead's end to the takeoff frame, inclusive.
- **The call**, at the takeoff frame, over the sides whose fiber spiked on it:
  - D02 is the sum of their D_DNp02, and D11 the sum of their D_DNp11;
  - BACKWARD if D02 > D11, FORWARD if D11 > D02, NONE if they are equal.
- **The jump**, from the next frame on, at `takeoffVelocity`'s speed (60 cm/s) and climb (30°), along the fly's body axis:
  - backward for BACKWARD, forward for FORWARD, straight up for NONE. In world terms (the fly faces +x, and up is +y): (−51.96, 30, 0), (+51.96, 30, 0) and (0, 60, 0) cm/s;
  - it has no sideways part: no lateral DN is modelled.
- **The lesion switch:** the Giant Fibers' output cut (`gfCut`) cuts both. Then there is no takeoff, and no call is used. The registered runs cut nothing.
- **The day's record of the threat:**
  - each frame's units on each side (57 and 58 characters of 0 and 1), and each fiber's spike frames;
  - the call, with both sides' drives, and the side of the day's LOOM.
  - The portrait draws both sides' units and both fibers in the threat's ring. The one-eyed day's record and portrait are unchanged.
- **The page:** fly-day.html's day act gets an eyes switch: ONE (stage 8's day, the default, unchanged) or BOTH (stage 10's).
  - BOTH runs on the CPU eye.
  - It draws the left eye and its frame beside the right's, both fibers, the call with its drives, and the jump.
  - The honesty strip's threat line says that the direction is the read-out's call and that the jump has no sideways part.
- **The flights:**
  - **node's day:** the 100 days, as stage 8's node run, with this threat act;
  - **the 20 day flights** (10 seeds, each side) are also flown with stage 9's takeoff (`flyDayBinocular.runThreat2`: `takeoffVelocity`'s jump), for THREAT-SAME and the reported distances;
  - **the page's day:** days 0 to 19 (10 right, 10 left), BOTH, through the card command, as stage 8's page run.
- **The try-outs:** LOOM seeds 21 and 22, each on either side, in days given their lives, as stage 8's try-outs were. No registered day is flown before the registered runs.

### 18.3 Rows

| row | what | rule |
|---|---|---|
| **ACTS-SAME** (integrity) | Node's 100 days against stage 8's node run (`brain/flyDay-stage8.node.json`): the clock, and every act but the threat. That is the orient life's six fields, forage's and the chase's scores, and the full records of days 0 to 9 | Equal on 100 of 100; or nothing is weighed |
| **THREAT-SAME** (integrity) | The 20 day flights with the read-out and the circuit's jump, against stage 9's on the same path: each side's N_act and spikes up to and including the takeoff frame, the first-spike frames, the takeoff frame and its fibers | Equal on 20 of 20; or nothing is weighed |
| **CALL-R** | The right read-out on the 10 right day LOOMs | BACKWARD on at least 9 |
| **CALL-L** | The left read-out on the 10 mirrored day LOOMs | BACKWARD on at least 9 |
| **ESCAPE** | D4 (section 6) on the 20 day flights with the circuit's jump | Holds on 20 of 20 |
| **PAGE** | The page's BOTH day on days 0 to 19, against node's same days | The threat's record (both sides' units at every frame, both fibers' spike frames), the call, its drives and the takeoff frame equal on 20 of 20 |
| **D3-BOTH** | The page's whole threat frame with both eyes (both CPU eyes' values, bridges, models, fibers and LC4 layers, and the drawing), over the 20 page days | Median ≤ 16.7 ms and p95 ≤ 33 ms (16.3's bounds) |
| reported | see below | - |

**Reported, not rows:**
- each flight's drives (D_DNp02 and D_DNp11 on each side), their ratio and the call;
- for each of the 20 flights, with the circuit's jump and with stage 9's: D4's frame, the fly's closest approach to the ball after the takeoff, and their distance at the last frame;
- the 100 days' sides and calls;
- each two-eyed day's portrait (its hash and segments);
- the page's other acts against node's (stage 8's ORIENT missed on `out`'s last bits);
- the page's tick and frame times, beside stage 8's one-eyed ones.

**The verdict:**
- **SUPPORTED** (the day escapes by the circuit, with both eyes, in node and on the page, in real time): ACTS-SAME and THREAT-SAME hold, and CALL-R, CALL-L, ESCAPE, PAGE and D3-BOTH all hold.
- **NOT SUPPORTED:** the integrity rows hold, and any of the five misses.
- If an integrity row misses, nothing is weighed.

**What each miss would say:**
- **CALL-R** missing: some day LOOMs lie past the right read-out's neutral point. 18.1's line put it near 76°, and seeds 15 and 20 are at 69°.
- **CALL-L** missing with CALL-R holding: the left read-out does not mirror the right's on these looms.
  - The cause is the left LC4 cells' places in the left frame, or the left DNs' synapses over them.
  - The left gradient along Part 48's azimuth was −0.758 and +0.754 (15.8), so the frame's places would be the first suspect.
- **ESCAPE** missing: on that flight, a jump straight along the body's axis, with no sideways part, does not slow the loom's growth within 200 ms. 18.1's probe says that would most likely follow a FORWARD call on a fast loom caught late.
- **PAGE** missing: the page's flight is not node's. That is a slip in the page's act.
- **D3-BOTH** missing: two CPU eyes and two chains do not fit the frame's budget in this machine's browser.

### 18.4 Forecasts (written now, before any stage-10 code)

| row | forecast | why |
|---|---|---|
| ACTS-SAME | 97% | The other acts read nothing of the threat but its frame count, which is the path's length on either side. The risk is a slip in the day's new record |
| THREAT-SAME | 98% | The read-out writes nothing the chain reads (stage 7's GF-SAME held 30 of 30), and the jump acts only after the takeoff frame |
| CALL-R | 85% | Stage 7's SIDE looms (60°) went BACKWARD on 10 of 10 with D02/D11 1.19 to 1.38, and 18.1's line puts the neutral point near 76°. But seeds 15 and 20, at 69°, are nearest it, and the day's LOOMs differ from stage 7's in elevation and speed. One may miss |
| CALL-L | 70% | It needs the left read-out to mirror the right's. The left gradient holds along Part 48's azimuth (15.8), and the left frame places its 42 units by the same rule. But no left read-out has been run, the lobula's lattice on the left was not read (18.1), and the left's neutral point may sit lower: three LOOMs are at 67° to 69° |
| ESCAPE | 93% | With BACKWARD jumps, 18.1's probe held D4 on all 54 constructed looms on the first frame. FORWARD jumps held on 45 of 54; the misses were fast looms caught at 55°, and the day's took off at 33.8° to 52.0° |
| PAGE | 95% | The page runs node's flight code with the drawing beside it, and stage 8's EXACT-DAY and SAME-DAY held |
| D3-BOTH | 85% | Stage 8's one-eyed frame took 3.60 ms at the median and 7.90 ms at p95. Two eyes and two chains should about double that, still under the bounds. But the drawing doubles too, and the machine's load varies |
| SUPPORTED | 42% | 0.97 × 0.98 × 0.85 × 0.70 × 0.93 × 0.95 × 0.85 = 0.42, the rows taken as independent |

### 18.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayEscape.mjs`:
    - the constants;
    - the day's side;
    - the left LC4 units and both sides' weights;
    - `runThreat3`: stage 9's `runThreat2` with each side's LC4 layer and the circuit's jump;
    - the call;
    - the day's threat record;
    - the rows' helpers.
  - `brain/flyDayEscapePage.mjs`: the page's BOTH threat act.
  - `tools/flyDayEscapeRun.mjs --registered | --tryout`: node's 100 days, and the 20 day flights with stage 9's jump, into `brain/flyDay-stage10.node.json`. It prints no row.
  - `tools/flyDayStage10Agg.mjs <node> <page>`: the reader, committed before the runs.
  - `tools/ship/flyDayEscape-selfcheck.mjs`: the pure gate. New sections go into the page gate (`tools/ship/flyDayRun-selfcheck.mjs`).
  - `tools/flyDayEscapeSweep.mjs`: the mutation sweep.
- **Changed** (the old paths kept bit for bit, which the older gates check):
  - `brain/flyDayWhole.mjs`: `threatOk`, `dayInNode`'s record and `activityOf` take the two-eyed record;
  - `brain/flyDayCpuDay.mjs`: `dayOnCpu`'s eyes option;
  - `fly-day.html`: the eyes switch, the left eye's canvas, the call;
  - `tools/ship/flyDay.mjs --stage 10`: the page's 20 days, into `brain/flyDay-stage10-page.json`.
- **Then the runs**, each committed unread:
  - node's: `node tools/flyDayEscapeRun.mjs --registered --out brain/flyDay-stage10.node.json`;
  - the page's: `node tools/ship/flyDay.mjs --stage 10 --out brain/flyDay-stage10-page.json`.
  - They are read once, together, with `node tools/flyDayStage10Agg.mjs brain/flyDay-stage10.node.json brain/flyDay-stage10-page.json`.
- **Estimated cost:** node's 100 days in about 5 minutes on 4 workers (stage 8's took 249 s), and the page's 20 days in about 5 to 8 minutes (stage 8's 10 took 147 s).

### 18.6 NOT CHECKED (planned)

- a sideways part of the jump: no lateral DN is modelled, so a loom at 60° on the right is fled straight back, not back and to the left;
- the DNs' own dynamics: the call sums the stand-in's activity over the whole window, with no DN model and no time constant;
- looms from the front or from behind in the day: the day's are at 50° to 70° on either side;
- the GPU card with both eyes: BOTH runs on the CPU eye only;
- what the legs do when both fibers spike, or when the call is NONE;
- LC4's synapses onto the Giant Fibers (as 17.6);
- the portrait's two-eyed ring as a picture: only its hash and segments are recorded;
- where the left read-out's neutral point lies, and the right's between 60° and 100° (15.8).

### 18.7 Stage 10 built (2026-12-23): what exists, and what I saw before the registered runs (said first)

**What I saw before the registered runs.** All of it is on try-outs: LOOM seeds 21 and 22, each on either side, in stage 4b's two try-out lives. They are asked for as days 100 and 101 (right) and 110 and 111 (left). No registered flight has been flown, and no registered day's threat. One registered day's morning was played on the page and stopped (item 7).

1. **The calls** (node's try-out, the circuit's jump; by code from the try-out file):

| flight | the LOOM's azimuth | takeoff (frame, fiber) | D_DNp02 | D_DNp11 | ratio | call | D4 |
|---|---|---|---|---|---|---|---|
| R 21 | 56.03° | 216, right | 267,534.2 | 192,008.3 | 1.393 | BACKWARD | held, frame 217 |
| R 22 | 68.44° | 198, right | 93,102.8 | 81,104.9 | 1.148 | BACKWARD | held, 199 |
| L 21 | 56.03°, mirrored | 216, left | 308,333.1 | 168,141.9 | 1.834 | BACKWARD | held, 217 |
| L 22 | 68.44°, mirrored | 199, left | 169,094.3 | 132,217.6 | 1.279 | BACKWARD | held, 200 |

   - The drives sum over frames 50 (the lead's end) to the takeoff frame. The side that did not spike had drives of 0 and 0, N_act 0 at every frame, and no spike.
   - **LOOM 22 is at 68.44°**, near the day's seeds 15 (69.01°) and 20 (69.31°). Its right ratio, 1.148, is below stage 7's SIDE range at 60° (1.19 to 1.38), and still BACKWARD. On both seeds the left ratio was higher than the right's.
   - **D4 held on all 8 flights** (4 with the circuit's jump, 4 with stage 9's), each on the frame after the takeoff.
     - With stage 9's jump the ball's angle shrank on that frame on all 4 (by 1.62° to 3.26°).
     - With the circuit's jump it shrank on LOOM 21 (by 0.82°, either side). On LOOM 22 it still grew, by 0.185 of the loom's own step on the right and 0.178 on the left. D4's bound is 0.5, and 18.1's probe of a straight-back jump put this first step at up to 0.441.
   - **This was not known when 18.4 was written.** CALL-R (85%), CALL-L (70%) and ESCAPE (93%) stay as written, and will be scored as written.
2. **One frame.** On every try-out flight, the side that spiked had N_act above 0 on one frame only, the takeoff frame (N_act 1). Its 5 spikes fell in that frame.
   - So, as in 17.7, three cases are read in the code but not seen: the takeoff kept at the first spiking frame, a first spike after the takeoff, and a takeoff by both fibers.
   - L 22 took off at 199, a frame after the unmirrored flight's 198. Stage 9's mirrored LOOM 123 did the same (200 and 203, 17.7).
3. **THREAT-SAME's rule held on the try-out's 4 pairs.** N_act, the spikes, the first-spike frames and the takeoff were equal up to and including the takeoff frame.
   - **After the takeoff, the circuit's jump let the ball come nearer** than stage 9's jump did. The circuit's jump goes straight back, climbing 30°; stage 9's goes away from the ball's centre. Distances are from the eye to the ball's centre:

| flight | closest after the takeoff: circuit / stage 9 | at the last frame: circuit / stage 9 |
|---|---|---|
| R 21 | 3.84 / 4.04 cm | 5.02 / 5.58 cm |
| R 22 | 5.03 / 5.33 cm | 7.02 / 7.94 cm |
| L 21 | 3.84 / 4.04 cm | 5.02 / 5.58 cm |
| L 22 | 4.73 / 5.03 cm | 6.44 / 7.35 cm |

4. **The days in node** (4 days, whole):
   - **The threat:** takeoffs at 216, 198, 216 and 199, each BACKWARD, and D4 held on each.
   - **The side changes nothing else** (a gate check). Days 100 and 110 have the same seeds, clock, orient life, forage, chase and full records, and so do days 101 and 111.
   - **The portraits cannot tell the sides apart on the try-outs.** Days 100 and 110 share one hash (240b1029, 127,539 segments), and days 101 and 111 share another (101c15b9, 133,415).
     - In each, the threat's only activity is one unit and its fiber, at the takeoff frame.
     - That frame's point on the ring is j = 108 (216 / 2) or 99 (198 / 2 and 199 / 2). Both are multiples of the wave's 9 points, where its sine is about 1e-15. So the stroke swings by about 1e-16 rad, which the hash's float32s do not hold.
     - By code: with the threat's units and spikes removed, each try-out record's portrait keeps its hash.
     - A takeoff on another point would swing its stroke (an inference; not seen).
5. **The page's try-out:** the card command's `--stage 10 --tryout`, 4 days on the CPU with both eyes. It ran once alone, and five times in the page gate's 1l.
   - **PAGE's rule held on 4 of 4.** Each day's threat record, its call with its window and drives, and its takeoff frame were node's to the bit.
   - **The other acts:**
     - the clock, forage (by C1) and the chase (by C1') were node's on 4 of 4;
     - the orient life's `out` was not bit-equal on any day. Its other five fields were within 1e-9;
     - φ's largest difference from node's was 2.34e-12 rad on days 100 and 110, and 1.24e-8 on days 101 and 111.
     - Stage 8 saw the same (16.7's ORIENT). No stage-10 row reads these.
   - **The page's whole threat frames** (said, not graded: D3-BOTH is the registered run's). Times are median / p95 / max:

| run | whole frame | the frame's work | the drawing | frames over 16.7 ms |
|---|---|---|---|---|
| alone (load 0.26 before) | 8.10 / 15.70 / 40.80 ms | 3.10 ms median | 4.70 ms median | 37 of 864 |
| the gate's five runs of 1l | 11.20 / 18.10 / 52.60, 9.90 / 23.20 / 44.10, 9.90 / 20.90 / 42.60, 11.80 / 21.90 / 44.80 and 9.95 / 22.80 / 75.50 ms (the last beside the sweeps) | - | - | - |
| the whole page gate's 1l, beside two sweep copies | 12.60 / 28.80 / 54.70 ms | - | - | - |

     - Every run was under the bounds (16.7 and 33 ms). Stage 8's one-eyed frame was 3.60 / 7.90 ms (16.8).
     - **Beside two sweeps, the p95 came to 28.8 ms, near its bound.** The registered page run will be made with nothing else running, as stage 8's was.
     - D3-BOTH's forecast (85%) was written before these were known. It stays as written.
   - **The two CPU eyes' build**, before the first frame: 362.6 to 465.9 ms alone, and 306 to 833 ms in the gate's runs.
   - **The portraits:** the page's hash differed from node's on all 4 days, with the same segment counts. Days 100 and 110 had 62a74c36 against node's 240b1029. Days 101 and 111 had 3aabbff4 against node's 101c15b9.
6. **16.7 and 16.8 gave only part of the reason the portraits' hashes differ.** They said the hashes differ because the φ trails differ in their last bits. By code, on the page file's own records:
   - **Days 101 and 111:** node's portrait of the page's record has the page's hash. With node's φ put in its place, it has node's hash. Here, the φ trails are the whole difference.
   - **Days 100 and 110:** node's portrait of the page's record has node's hash, and the browser's portrait of the same record has the page's.
     - One stroke of 581 differs, the chase's unit 244. Its first point's y is 209.90206838667618 in node and 209.90206838667615 in the browser.
     - The page's `Math.sin` and `Math.cos` differ from node's in the last bit on some arguments. Over the 581 strokes' starting angles, sin differed on 15 and cos on 23. Node is 22.24.0 (V8 12.4); the page's browser is HeadlessChrome 159.
   - I did not look at stage 8's registered days again.
   - **What this means for PAGE** (an inference): PAGE compares the drives to the bit. Any arithmetic in the threat that met such an argument would make PAGE miss. On the try-outs none did: the 4 threats were node's to the bit, as stage 8's EXACT-DAY days were. PAGE's forecast (95%) stays as written.
7. **One registered day's morning, on the page.** The page gate's 2k plays day 12 (LOOM 13, on the left) with both eyes and stops it in its morning. Its threat is never flown, and nothing of the day is kept.
   - **The first two runs** played it at slow 1 (10 ms a tick). The gate waited up to 180 s for the drawing, and as long again for Stop, so a broken Stop would have let the day reach its threat.
     - Stop worked both times. The day stopped in its morning, and the left eye's canvases stayed blank.
   - **2k was then bounded**, before any sweep:
     - slow 5, so the morning alone takes 50 s;
     - Stop pressed within 8 s of Play;
     - the page removed if the day has not stopped 15 s later.
     - In my four runs since, the whole page gate's included, the day drew 159 to 367 ms after Play and stopped 210 to 417 ms after it (the longest beside the sweeps).
   - **2k also ran in each of the page sweep's gate runs:** 25 with a mutant and 2 without. Each time, the bound would remove the page about 17 s after Play, and the morning alone takes 50 s. So none of these runs could reach day 12's threat, whatever its mutant did.
8. **Time.** Node's try-out (8 flights and 4 whole days) took 14.2 s on 4 workers. The page's try-out days took 13.2 to 16.6 s each, with the acts' times summed; the threat act with the eyes' build was 2.4 to 3.5 s of that.
   - So the page's 20 registered days should take about 5 minutes, at the low end of 18.5's estimate (5 to 8 minutes).
   - Node's 100 days and 40 flights should take about 5 minutes on 4 workers (stage 8's 100 days took 249 s).

**What exists** (committed at e62bc73fe and 13dfd0970, before any registered flight; the gates' added checks are committed with this section):
- **`brain/flyDayEscape.mjs`:**
  - `ESCAPE` and `REGISTRATION`: 18.2's choices, 18.3's rows and bounds, and 18.4's forecasts.
  - `daySide(k)` and `pathFor(side, seed)`: stage 9's DAY path on the right, and its LEFT path on the left.
  - Stage 7's read-out (`placeAbout`, `lc4Units`, `createLc4Layer`, `weightsOf`, `driveOf`).
    - It is copied line for line so that the page can load it: `flyDayDirection` imports `node:crypto`.
    - The gate holds each copy to stage 7's, bit for bit, on both sides.
  - `readoutOf(side, retino, circuit)`: one side's LC4 units, their layer, and their synapses onto that side's DNp02 and DNp11. The right has 31 units (DNp02 1,159, DNp11 826) and the left 42 (1,395 and 1,054), as 18.1 said.
  - `callOfSides` (the call) and `jumpOf` (the jump).
  - `runThreat3`: stage 9's `runThreat2` frame loop, with each side's LC4 layer read off its own model's tables after the model's step (it writes nothing the chain reads). At the takeoff frame it makes the drives, the call and the jump: "circuit", or "true" (stage 9's).
  - `dayThreat2`: the day's threat with both eyes, as the record `dayInNode` takes.
  - The rows' helpers: `sameUntilTakeoff` and `threatSameRow`, `callRow`, `escapeRow`, `sameThreat` (PAGE's rule on one day) and `verdictOf`.
- **`brain/flyDayEscapePage.mjs`:** `bothOf`, the BOTH act that `dayOnCpu` takes. It draws the world, both eyes and their frames, both fibers, and the call with its drives.
- **`brain/flyDayWhole.mjs`:**
  - `dayInNode` takes a two-eyed threat (`threat2` and `threatSide`), checked by `threatOk2`;
  - `twoEyedRecordOf` makes the day's record of it;
  - `activityOf` and the portrait's threat ring draw the right's units and fiber, then the left's.
  - The one-eyed day is unchanged.
- **`brain/flyDayCpuDay.mjs`:** `dayOnCpu`'s eyes option: "one" (stage 8's, the default) or "both".
- **`fly-day.html`:** the day act's eyes switch (ONE, the default, or BOTH), with:
  - the left eye's and fiber's canvases and their headings;
  - BOTH's words and the strip's threat line;
  - Play with both eyes;
  - "Measure the 20 days with both eyes".
- **`tools/ship/flyDay.mjs --stage 10 [--tryout]`:** the page's 20 days, written to `brain/flyDay-stage10-page.json`.
- **`tools/flyDayEscapeRun.mjs --registered | --tryout [--workers N]`:** the 40 flights (20 with the circuit's jump, 20 with stage 9's) and the 100 days, written to `brain/flyDay-stage10.node.json`. It prints no row.
- **`tools/flyDayStage10Agg.mjs <node> <page>`:** the one reader. It refuses a try-out file.
- **`tools/ship/flyDayEscape-selfcheck.mjs`:** the pure gate, 166 checks (152 before the sweep), in 38 s alone before the sweep and up to 102 s under the sweeps' load.
  - It flies only the try-outs.
  - It stops before any flight if a check in its sections 1 to 7 fails.
- **`tools/ship/flyDayRun-selfcheck.mjs`:** the page gate's new sections 1l and 2k, run alone with `--10-only` (16 checks in 92 to 112 s).
- **`tools/flyDayEscapeSweep.mjs`:** 254 mutants against the pure gate and 22 against the page gate's `--10-only`. It runs each gate unmutated first, and counts no mutant if that run is red.

**Choices made in the build** (not in 18.2):
- **THREAT-SAME compares the first-spike frames only up to and including the takeoff frame K.**
  - A first spike after K is reported (as the count of whole first spikes that are equal), not compared. After K the two jumps put the fly in different places, so a later spike on the other side can differ.
  - 18.3's row says "the first-spike frames" with no window; this is my reading of it.
  - On the try-outs, no first spike came after K.
- **The call is NONE when a drive is null**, as in stage 7's `callOf`.
  - A drive is null when a DN's weights over a side's units sum to 0, or when the takeoff came in the lead. 18.2 does not say what happens then.
  - Neither happened on the try-outs, and the four weight sums are all over 800.
- **The page's BOTH day has no answer-key check.**
  - Stage 8's one-eyed day checks its CPU eye's values against the page's own key (stage 6's EXACT-PAGE). The BOTH act does not, for either eye.
  - PAGE's comparison with node's threat stands in for it.
- **`dayOnCpu` checks the two-eyed record against the side the record names** (`threatOk2` with the record's own side).
  - The page's act takes the side from `daySide(k)`, and the reader checks each page day's side against `daySide(k)`.
  - `flyDayCpuDay` does not import `flyDayEscape`.
- **`runThreat3` keeps each side's LC4 activity per frame only when asked** (`keepActs`, used by the gate).
- **The page's slow motion and its yield to the event loop come after the frame's clock is read.** So D3-BOTH times only the frame's work and its drawing, as in stage 8.
- **The page gate says ORIENT and does not grade it,** as stage 8's 1j does. It grades the clock, forage and the chase.
- **A wart in the command:** `tools/ship/flyDay.mjs`'s refusal of an unknown stage (e.g. `--stage 9`) still lists the stages up to 8, and not 10.
  - Stage 10 is accepted by a line placed before the old list.
  - The old list's line is kept as it was, because the older gates and mutants read it.

**The gates' first runs** (said because they changed the gates):
- **The page gate's first run passed 14 of 16:**
  1. 1l required the page's orient life's `out` to be bit-equal to node's. It is not, on any try-out day (item 5). ORIENT is now said, not graded.
  2. 2k's check of the left headings looked for "the left eye", but the heading reads "the fly's left eye". The headings are now returned and compared whole.
- **Its second run passed 16 of 16.** 2k was then bounded (item 7), and the gate passed each run since, 16 of 16, in 92 to 112 s.
- **The pure gate** had 129 checks before sections 6b and 6c and 152 with them. It passed all of them each time it was run, and so did each version since the sweep (up to 166 checks).

**The sweep** (276 mutants, each applying once; the pure list in four parts in two tar copies of the engine, the page list in a third; in each copy the gate unmutated was green first):
- **The first full run,** against the gates as they were (the pure gate's 152 checks, the page gate's 16): **248 of 276 red, 28 green**, none stalled, none that did not apply.
  - The pure list: 227 of 254 red and 27 green, in four parts of 1,694, 1,697, 2,132 and 2,122 s. Each red's FAIL line fits its mutant. Six reds printed no FAIL of a check, and each fits:
    - M7 (the try-out seeds 21 and 23): the runner refuses at import a try-out that is not 18.2's, so the gate stopped before its first check, with nothing flown;
    - M96, M125, M201, M215 and M227 ended in an uncaught exception. Their mutants: a left read-out built for the right (`eyesOf` refuses it); a two-eyed portrait drawn as one-eyed; the reader going on past a stage-8 file of 99 days (two mutants); the page's day list frozen and then pushed to.
  - The page list: 21 of 22 red, 1 green, none stalled, in 2,708 s. Each red's FAIL line fits its mutant. P20's red is an uncaught exception, and a fitting one: 2k's day with the fibers cut asks for the middle at tick 20 of 40, and with the command's middle fixed at 1000 the day never reaches its threat.
- **The greens, and what closed each:**
  - **M16**, the strip's last clause cut ("as no lateral DN is modelled"). The gate asked only for "no sideways part"; it now asks for the strip word for word.
  - **M27**, `weightsOf` counting either side's DN. **Equivalent on the circuit's file:** no LC4 unit of either side's read-out has a synapse onto the other side's DNp02 or DNp11 (0 of each, by code). The gate now holds the side's filter on a scripted circuit, one LC4 onto both sides' DNp02 (3 on the right, 5 on the left).
  - **M48**, the left fiber's input scaled by the right's unit count (57 for 58).
    - The bit-for-bit comparison with stage 9's `runThreat2` was on LOOM 21, which the left eye never sees (its N_act is 0 throughout). It now runs on the mirrored LOOM 22 too.
    - **M48 stayed green against that.** On LOOM 22 the left's N_act jumps from 0 to 1 on the takeoff frame alone, and a 1.7% larger input fires the fiber on the same sub-steps of its integrator, so the flight is the same.
    - The gate now also compares each fiber's potential at every frame with a fresh fiber's, fed the side's N_act scaled by its own units. On the takeoff frame the left's is −59.252, and would be −58.875 with 57 units.
  - **M50**, the sky frame taken again at frame 1. The lead's 50 frames are one image, so on every path with the sky lead nothing changes, and the changed pixels go to no file and no row. The gate now compares `runThreat3` with `runThreat2` on LOOM 21's frames with no lead, where the first two frames differ (by 342 pixels on the right).
  - **M51**, the spike frames a frame late. Nothing tied them to the first spike's frame; the gate now asks that each side's begin there, at the takeoff frame on the side that fired.
  - **M55**, the DNp02 drive's window begun a frame after the lead's end. On LOOM 21 the stand-in LC4 activities weigh exactly 0 on the lead's end frame (frame 50), so the drive was the same. The gate now also flies LOOM 21 with the window begun 10 frames before the takeoff, where the frame's DNp02 term is 5,637,945.5.
  - **M63**, the circuit's D4 taken against the flight's own angles in place of the loom's. On LOOM 21 the angle shrinks after the takeoff, and D4 holds there against any step. The gate now checks D4 on the mirrored LOOM 22, where the angle still grows on that frame (by 0.4469°, against the loom's 2.5139°). Unlike M146, M63 is not equivalent.
  - **M66**, `dayThreat2`'s own seed check removed. `threatSpec` still refuses 21.5 with "seed" in its message, which was all the gate asked; but it takes null, and flies section 47's geometry. The check now asks for `dayThreat2`'s own message.
  - **M75**, N_act compared only up to the frame before the takeoff. No scripted pair differed on the takeoff frame alone; one now does.
  - **M78**, THREAT-SAME held without the first-spike frames. On the runner's flights the first spike's frame follows from the spikes, but the reader's file checks do not hold it to them. The row's branches now include a circuit flight whose first spike is a frame earlier with its spikes unchanged: THREAT-SAME misses.
  - **M95**, `bothOf`'s circuit check loosened to "a circuit given". The gate's `/circuit/` also matched the refusal of `weightsOf`, which `bothOf` then reaches. The checks now ask for `bothOf`'s own words.
  - **M108**, `dayInNode` not handing back the two-eyed threat it was given. **No caller reads that field:** the runner keeps the day's record and its own flight. The gate now checks it anyway, on a scripted record.
  - **M111**, `threatOk2` without its takeoff check. The record with the takeoff cut has a null call, so only its takeoff tells it apart, and no check asked for a takeoff on it; one now does.
  - **M136**, the BOTH day's threat act given no wall time. The gate now asks each act of the node day for one.
  - **M146**, stage 9's D4 computed against the flight's own angles in place of the loom's. **Equivalent on every stage-10 flight**, by the speeds (an argument, not a run):
    - stage 9's jump moves the eye away from the ball's centre at 51.96 cm/s along the ground, faster than any day LOOM comes (26.14 to 34.35 cm/s, 18.1);
    - so the ball's angle shrinks on the first frame after the takeoff (by 1.62° to 3.26° on the try-outs), and D4 holds there against any loom's step, the flight's own included.
    - Stage 9's D4 is reported, not a row.
  - **M167, M168, M169, M172, M173 and M177**, six of the reader's file checks loosened. The gate's scripted files had no refusal for any of them, and each now has one:
    - a circuit flight's drive that is not a number;
    - a day's forage flowers a visit short;
    - a full day's chase trace of any length;
    - a stage-9 flight's lead. The gate's one case of a wrong lead was on a circuit flight, whose call's window refuses it too;
    - a flight with no takeoff that names its fibers;
    - a stage-9 flight with a velocity.
  - **M187, M196 and M199**, three more of the reader's day checks, each dropping a clause whose one scripted case another check also refused:
    - a node day whose threat span is not its record's frames. The gate's case broke the clock too; the new one lengthens the span and moves the chase and the evening a tick later, so the clock stays whole;
    - a page day whose threat is not on the day's side. The gate's case moved the threat alone, and the record's own side then refused it; the new one moves both;
    - a page day whose record is shorter than its threat. The gate's case lengthened the record's frames alone, and its units then refused it; the new one shortens the record whole.
  - **M210**, PAGE's row without its own count of days. The page file's checks already refuse a file without the 20 days, so the reading cannot tell; the gate now calls `pageRow` on 19 days itself.
  - **M217**, the reported count of days whose threat is its flight's, without the call. The gate now counts a left day whose call's drive was changed at the same takeoff frame (49 of 100).
  - **M221**, the reader's command taking stage 8's sha256 from the node file in place of the file's bytes. The gate now runs the command with a sha256 that is not the committed file's: stage 8's check refuses it.
  - **P9**, the BOTH act not drawing the world. 2k's ink check counted the ink day 12's morning had left on the world's canvas. 2k now clears the five canvases before the act; the act's own ink is the same as before (8,189 bright pixels on the world).
- **The greens again, against the gates as they now are,** in the same three copies. Each copy was first made equal to the main tree, file for file (17,822 tracked files compared), and each gate was green unmutated first:
  - **26 of the 27 pure greens red**, each on the check written for it. Twenty-five were red against the gate's 165 checks. M48 was still green against those (above), and red against the 166th, the fibers' potentials.
  - **M146 stayed green.** It is equivalent (above).
  - **P7, P8 and P9 red** against the page gate's 16 checks, P9 on the canvases now cleared first.
- **The first run's 248 reds stand** (an argument, with one re-run):
  - an added check can only add a failure;
  - each changed check asks more of the same thing (`dayThreat2`'s and `bothOf`'s own messages, the strip whole), so it fails wherever it failed before;
  - the one changed check that measures is 2k's ink, now on cleared canvases. It was re-run on the two mutants it had caught, P7 and P8: red again.
  - **So 275 of the 276 mutants are red against the gates committed with this section, and the one green, M146, is equivalent.**
- **No mutant made a gate fly a registered flight.**
  - The pure gate flies only the try-outs, and stops before any flight if a check in its sections 1 to 7 fails.
  - The page mutants change neither the try-out's days nor Stop or the pace.
  - 2k is the one place the page plays a registered day (day 12), and its bound (item 7) removes the page long before that day's threat, even under a mutant that broke Stop.

**The older gates and sweeps** (after stage 10's edits of `fly-day.html`, `tools/ship/flyDay.mjs`, `brain/flyDayWhole.mjs` and `brain/flyDayCpuDay.mjs`):
- **The eleven older pure gates**, one after another in the main tree, beside two sweep copies (a load average of 7 to 10). Each passed:
  - flyDay 79/79 (3 s), flyDayCompass 89/89 (71 s), flyDayForage 111/111 (41 s), flyDayChase 89/89 (17 s), flyDayWhole 95/95 (60 s), flyDayStealth 112/112 (10 s);
  - flyDayCpu 85/85 (61 s), flyDayDirection 101/101 (26 s), flyDayCpuDay 137/137 (108 s), flyDayBinocular 111/111 (37 s), flyGfScale 27/27 (6 s).
- **The page gate, whole** (every section, its stage-10 sections included), in the main tree beside two sweep copies: **126/126 in 1,777 s.** Its section 3 found only a software adapter (SwiftShader) and made no registered run, as in the earlier stages.
- **The older sweeps' mutants all still apply once.** Each `--dry` was run in a copy, after its source showed that `--dry` returns before any mutant is written:
  - Compass 68/68, Forage 107/107, Chase 175/175, Whole 137/137, Stealth 142/142, Cpu 134/134, Direction 133/133, CpuDay 204/204, Binocular 117/117 (and stage 10's own 276/276).
  - Stage 1's sweep has no `--dry`. Its 66 mutants were read as text by a short Python reader and counted in their files: 66 of 66 apply once. The same reader counts stage 10's 254 pure mutants as the sweep does.
- `--dry` runs no gate (16.7), so this shows only that each older mutant still finds its text. The older gates passing shows that stage 10's edits broke none of their checks.

**An accident while checking the older sweeps** (said in full):
- **What happened.** After stage 10's changes to `tools/ship/flyDay.mjs`, I checked that every older sweep's mutants still apply, using each sweep's `--dry`.
  - Stage 1's `tools/flyDaySweep.mjs` has no `--dry`. It ignored the flag and ran its sweep in the main tree, under a 120 s timeout.
  - The timeout stopped it while its 57th mutant was applied. That mutant replaces stage 1b's registration field with the plain one in `tools/ship/flyDay.mjs`, so the file was left mutated.
- **How it was put back.**
  - About a minute later I read every one of the sweep's mutants on that file against the file and against HEAD, as text, without importing the sweep. That found the mutated line, and I put it back.
  - Every mutant's text was then as at HEAD. `git status` showed no changed file but stage 10's own. Since the registration (84fdf0ec3), the only lines of `tools/ship/flyDay.mjs` changed or removed are stage 10's two (its usage line and the stage's dispatch).
- **What was affected.**
  - The 56 mutants before it were each applied and put back in turn. Their gate, stage 1's, runs no browser: its page is scripted.
  - Nothing was committed while the file was mutated, and no stage-10 try-out or gate ran with it.
- **Since then,** an older sweep's dry check runs only where the sweep's source shows a `--dry`, and only in a copy.

**NOT CHECKED (added):**
- why the browser's `Math.sin` and `Math.cos` differ from node's, and whether the orient life's last bits (16.7's ORIENT) come from the same difference;
- stage 8's registered portraits against item 6's reason;
- a takeoff by both fibers, a spike in two frames, and a first spike after the takeoff (as 17.7);
- the portrait's ring telling the sides apart (on the try-outs it cannot: item 4);
- stage 9's D4 on a flight whose ball still nears after the takeoff (M146 above: no stage-10 flight can be one);
- the fibers' potentials against stage 9's own: `runThreat2` does not hand them out, so M48's check feeds a fresh fiber by stage 9's rule instead.

**The runs, next.** Each is committed unread, and then the two are read once, together:

```
node tools/flyDayEscapeRun.mjs --registered --out brain/flyDay-stage10.node.json
node tools/ship/flyDay.mjs --stage 10 --out brain/flyDay-stage10-page.json
node tools/flyDayStage10Agg.mjs brain/flyDay-stage10.node.json brain/flyDay-stage10-page.json
```

### 18.8 Stage 10 read (2026-12-23): the registered runs, read once with the reader committed before them

**The files:**
- **Node's:** `brain/flyDay-stage10.node.json` (4,737,075 bytes, sha256 96c9763a…), made by `node tools/flyDayEscapeRun.mjs --registered --out brain/flyDay-stage10.node.json` from a clean tree at 18cbc0c42.
  - It took 109 s on 4 workers (the file says 109.1 s). The 1-minute load was 0.41 before it and 3.47 after. 18.5 said about 5 minutes.
  - Committed unread at cebcefebc.
- **The page's:** `brain/flyDay-stage10-page.json` (6,872,280 bytes, sha256 c4aaa29c…), made by `node tools/ship/flyDay.mjs --stage 10 --out brain/flyDay-stage10-page.json` from a clean tree at cebcefebc, with nothing else running.
  - It took 199 s. The 1-minute load was 0.51 before it and 1.10 after. 18.5 said 5 to 8 minutes.
  - The session's machine restarted after the run and before the commit. The file's size and sha256, printed before the restart, were the same after it.
  - Committed unread at 8aa2c8431.
- Only each command's own line was seen, and neither prints a row.
- Read once with `node tools/flyDayStage10Agg.mjs brain/flyDay-stage10.node.json brain/flyDay-stage10-page.json`, the reader of e62bc73fe (1,599 ms).

**VERDICT: SUPPORTED.** ACTS-SAME and THREAT-SAME hold, and CALL-R, CALL-L, ESCAPE, PAGE and D3-BOTH all hold.

| row | forecast | result |
|---|---|---|
| ACTS-SAME | 97% | **HOLDS.** Node's 100 days equal stage 8's node run on 100 of 100: the seeds, the clock, the orient life, forage, the chase, and days 0 to 9 in full |
| THREAT-SAME | 98% | **HOLDS.** The 20 day flights with the circuit's jump equal stage 9's, up to and including the takeoff frame, on 20 of 20 |
| CALL-R | 85% | **HOLDS.** BACKWARD on 10 of 10 right day LOOMs (bound 9) |
| CALL-L | 70% | **HOLDS.** BACKWARD on 10 of 10 mirrored day LOOMs (bound 9) |
| ESCAPE | 93% | **HOLDS.** D4 on 20 of 20 flights with the circuit's jump |
| PAGE | 95% | **HOLDS.** The page's threat record, call, drives and takeoff equal node's on 20 of 20 days |
| D3-BOTH | 85% | **HOLDS.** Median 6.00 ms (bound 16.7) and p95 12.90 ms (bound 33), over 4,130 frames. The longest took 24.70 ms, and 90 (2.2%) took over 16.7 ms |
| SUPPORTED | 42% | **came** |

**The forecasts' score** (Brier, from the reader's line, checked by code against 18.4's table): **0.0600 over 8 rows, all 8 came.**
- SUPPORTED's 42% gave 0.3364 of the sum 0.4801, CALL-L's 70% gave 0.09, and the other six 0.0537.
- Stage 7's was 0.1454, stage 8's 0.1237 and stage 9's 0.0785.

**Reported** (from the reader's lines; the ranges, medians and counts by code from them):
- **The calls:** BACKWARD on all 20 day flights, and on all 100 days (50 a side).
  - The right's D_DNp02 / D_DNp11 ran from 1.0809 (seed 20) to 1.8883 (seed 17), median 1.2868. The two lowest were seeds 20 and 15, the two that 18.1 put nearest the neutral point (69.31° and 69.01°).
  - The left's ran from 1.2924 (seed 15) to 2.1662 (seed 17), median 1.5996. It was the larger of the two on all 10 seeds, by 1.15 to 1.32 times.
  - On every flight, the side that did not see the ball had both drives 0.
- **The takeoffs:** each flight took off by its own side's fiber, the right's at frames 180 to 222 and the left's at 182 to 223.
  - The left's frame less the right's, seed by seed, ran from −2 to 4. It was 0 on seeds 12, 15 and 19.
  - The first-spike frames over the whole flights, past the takeoff too, were equal to stage 9's on 20 of 20.
- **D4** held on the frame after the takeoff on all 20 flights, with the circuit's jump and with stage 9's.
- **The distances**, from the eye to the ball's centre:
  - With the circuit's jump, the closest after the takeoff was 3.35 to 5.21 cm, and the distance at the last frame 3.62 to 6.98 cm. With stage 9's jump, they were 3.67 to 5.39 cm and 4.34 to 7.52 cm.
  - The circuit's jump left the fly nearer the ball on all 20: at the closest by 0.16 to 0.36 cm (median 0.235), and at the last frame by 0.42 to 0.91 cm (median 0.625).
  - On seeds 12, 15 and 19, where the two sides took off on the same frame, the left's four distances were the right's to the reported digit. On the other 7 seeds they differed.
- **The days:** each day's threat equals its seed's flight on its side (the takeoff frame, and the call with its drives) on 100 of 100.
- **The portraits:** 100 hashes, all different, of 124,431 to 138,660 segments (median 132,121). None has its day's hash in stage 8's one-eyed run.
- **The page's other acts**, against node's on days 0 to 9:
  - forage and the chase were equal on 10 of 10;
  - the orient life (16.7's ORIENT) was equal on 1, with `out` bit for bit on 1, as in stage 8 (16.8);
  - φ's largest angle differed by 3.6e-15 to 5.5e-10.
- **The times on the page:**
  - the ticks of the morning and the evening: median 2.00 ms and p95 2.60 ms, over 30,000;
  - the threat's frames: 6.00 / 12.90 ms over 4,130;
  - the two CPU eyes' build: 282.8 to 401.3 ms.
  - Stage 8's one-eyed page took 2.30 / 4.40 ms a tick over 15,000, and 3.60 / 7.90 ms a frame over 2,065. So the two-eyed frame took 1.67 times the one-eyed at the median and 1.63 times at p95.
- **The machines:** 4 cores for both runs; the browser HeadlessChrome 159.0.8154.112.

**What it says.**
- **The model fly's day now escapes by its circuit, with both eyes.** Each of the 20 day LOOMs, 10 on the right and 10 mirrored on the left, was fled by the Giant Fiber of the side the ball came from.
- **The jump's direction came from the circuit's read-out**, the LC4 cells' synapses onto DNp02 and DNp11: BACKWARD every time, in node and on the page.
- **The left read-out made the right's call** on every mirrored LOOM. It is built from its own 42 LC4 units and the left DNs' synapses, not from the right's 31 (18.1).
- **The straight-back jump slowed the ball's growth on the frame after the takeoff** on all 20, as stage 9's jump away from the ball did.
- **The rest of the day did not change.** The other acts equal stage 8's on 100 of 100 days, and the flights equal stage 9's up to the takeoff on 20 of 20.
- **The page plays the same day,** flight for flight, in real time, with both eyes on the CPU.

**Inferences (not rows; untested here):**
- **The left's larger ratios come from its own read-out.**
  - Each drive divides out its DN's total weight. So a larger ratio means that, compared with the right, the left DNp02's weights sit more on the units the ball drives than DNp11's do.
  - By the totals alone, the left's DNp02-to-DNp11 synapse ratio is the lower one: 1,395 to 1,054 (1.32), against the right's 1,159 to 826 (1.40) (18.1).
  - Which units carried the drives was not read.
- **CALL-L's 70% was too low.** 18.4 doubted the left read-out because none had been run. On these LOOMs its ratios were further from 1 than the right's.
- **The circuit's jump gains less distance than stage 9's**, by the geometry:
  - stage 9's moves the fly straight away from the ball, and the circuit's moves it straight back;
  - these balls come from 50° to 69° off the nose, so only part of the backward jump is away from the ball.
  - D4 asks only that the ball's growth slow on one frame, so it held anyway. A predator that kept coming after the takeoff would test the difference. None does here: the ball's path is fixed.
- **The mirror is exact where the takeoff frames agree.** With no sideways part to the jump, a left flight that takes off on the right's frame is the right's mirror image, and seeds 12, 15 and 19 show it in the distances.
- **The two-eyed frame cost less than 18.4's "about double"** (1.67 times at the median). The ticks, which are the same work in both runs, were also faster in this run (2.00 ms against 2.30). So part of the difference may be the machine's state.

**Said before the reading** (in 18.7 and the commits):
- the try-outs' calls: BACKWARD on all 4 circuit flights, with LOOM 22's right ratio at 1.148, near the neutral point;
- D4 on all 8 try-out flights, and the frame it held on;
- the one frame of N_act on every try-out flight;
- the page's try-out timings, and that the registered page run would be made with nothing else running;
- the sweep's one green, which is equivalent, and the gates' corrections;
- the accident with stage 1's sweep, and how it was put right.

**NOT CHECKED (beyond 18.6 and 18.7):**
- which LC4 units carried each side's drives, and why the left's ratios are the larger;
- a day LOOM past the right's neutral point. The day's go up to 69.31°, and the neutral point near 76° is an inference (18.1);
- a predator that keeps coming after the takeoff;
- which page day's orient life equals node's (the reader counts 1; in stage 8 it was day 1);
- whether the portraits tell the sides apart. The 100 hashes differ, but every day has its own seeds for the other acts, so that says nothing about the sides (18.7 item 4);
- the page's portraits against node's (the reader does not compare them);
- why the registered page run's frames were faster than any of the gate's try-outs (18.7 item 5: medians 9.90 to 12.60 ms);
- a second run of either registered run.

Stage 10 is closed, and no stage 11 is registered. A plume model (odour) and hearing were offered to Keith as the next two; the choice is Keith's.

## 19. STAGE 11a REGISTRATION: the published plume-navigation model, ported, in the measured plume (2026-12-23, written before any stage-11 code exists and before the plume it tests is fetched; Keith: "lets do plume and then hearing")

**Stage 11 is defined here, and this reading is mine.** As with stages 7 to 10 (section 15), Keith can redirect it.

**Where things stand.**
- The day's only odour is the forage act's stand-in (section 4): each flower has a radius inside which the fly smells it. Nothing models how odour spreads.
- Keith chose the plume next, then hearing. The plume I offered was one measured at a walking fly's scale, with a published, fitted model of how walking flies turn and surge in it.

**The model and the plume.**
- Álvarez-Salvado et al. 2018 (eLife 7:e37815; PMC6103744) fitted a model to how walking flies respond to odour in wind:
  - an ON filter (odour arriving, adapting) drives upwind turning and speed, and suppresses random turns;
  - an OFF filter (odour lost) drives random turns and slows the fly;
  - a downwind drive acts all the time.
- They ran it in a plume of acetone measured by PLIF in a wind tunnel at 10 cm/s: 4 min at 15 Hz, 0.74 mm a pixel, up to 30 cm downwind and 8 cm to either side, 6 mm above the floor.
- With the fitted values, 66% of 500 model trials came within 2 cm of the source. Of real flies in a matching tunnel, 37 of 66 did (56%).
- Their code holds the model and its fitted values: github.com/nagellab/AlvarezSalvado_ElementaryTransformations, MIT licence, © 2018 Katherine I Nagel.
- The plume is on Dryad, doi:10.5061/dryad.g27mq71 (CC0).

**The split.**
- **Stage 11a (this section)** ports the model and runs it in the measured plume, in node only. Does the port reproduce the paper's model?
- **Stage 11b** puts the port into the day, as a new act, and onto the page.
  - It needs a copy of the plume small enough to commit and to load on the page, and that copy can only be designed from the data.
  - So 11b is registered after 11a's read, as section 20, before any of its code.
- **Hearing** is stage 12, after 11b.
- **The steering is a behaviour model fitted to flies, not a connectome circuit.** The strip will say so.

### 19.1 What was computed or seen before this registration (said first)

- **Read, not run:** the authors' code at HEAD 46795a6 (2018-06-29):
  - `Code/navigation_model_vec.m`, the model. Its 'Crimaldi' case is the measured plume;
  - `Code/Elifenavmodel_bilateral.m` (Figure 7's bilateral variant) and `Code/runmodel.m` (its parameter sweeps);
  - `Code/MODEL FITTED PARAMETERS Alvarez-Salvado et al. 2018.txt`: "THESE ARE THE FITTED VALUES USED FOR ALL COMPUTATIONAL MODEL SIMULATIONS DONE FOR THE ARTICLE". Its values are the model file's.
  - The repository holds no plume data, and no script that sets Figure 6I's trial length.
  - **The start:** the code draws x uniformly over ±8 cm (`x(1,:) = (rand(1,ntrials).*16)-8;`), but its comment says "gaussian distribution of initial X positions centered around 0, with sigma=4". A commented-out alternative on the same line draws over ±5 cm, and commented-out lines above it load a saved file of starting positions "IF RUNNING MULTIPLE SIMULATIONS TO COMPARE".
- **Read:** the paper's text on PMC. elifesciences.org serves this container a script challenge, which was not worked around.
  - The model: 66% came within 2 cm; 17% "searched but failed to locate the source"; 17% "'missed' the plume and moved downwind" (n = 500).
  - With variable ON and OFF scaling: 45%, 27% and 28%.
  - The SE of a success rate: √(p(1 − p)/n), which is 2.1 points at 66% of 500.
  - On Figure 7D: "almost no flies find the source when the wind coefficients are set to zero".
  - On Figure 6L: "performance increased with both functions, but that ON was more critical for success in the plume".
  - Video 2: "The video shows 3 min long trial" of a model fly in the plume.
- **Not found in the paper or the code:** the model's trial length for Figure 6I, and how its "failed" and "missed" trials were told apart.
- **Read and not used:** Demir et al. 2020 (eLife 9:e57524; PMC7609052) and its code (emonetlab/fly-walk 6a9266e, fly-walk-sims be9bb7a). Their model is fitted to their own plumes, which are also on Dryad.
- **Dryad refuses this container** (403, from both the page and the API). This was not worked around.
- **No plume data has been seen:** no frame, no file listing, no size.
- **Computed** (by code, from the model file):
  - **the 15 Hz values:**
    - τ_Aon 147, τ_Aoff 151.2, τ_ON 10.8, τ_OFF1 9.3 and τ_OFF2 72.6 samples;
    - kup 16.667 and kdown 1.667 degrees a sample;
    - turnbase 0.4, tmodON 0.1, tmodOFF 2.5;
  - **the base speed:** 6 mm/s, or 0.04 cm a sample;
  - **the frame:** 406 rows (y) by 216 columns (x), 30.04 by 15.98 cm.
    - The source is at row 1, column 108.
    - 10 cm downwind is row 136, and 25 cm is row 339.
  - **the file's expected size:** 315,705,600 values, 1.26 GB as float32 or 2.53 GB as float64.
- **Installed:** GNU Octave 8.4.0 (for the gate's cross-check, 19.5) and h5py 3.16.0 (to read the file). None of the authors' code has been run.
- **No trial of the model has been run,** on any plume.

### 19.2 Fixed choices

- **The model:** `navigation_model_vec.m`'s 'Crimaldi' case, ported line for line into `brain/flyPlume.mjs`, with the MIT notice.
  - **Its values:** the fitted ones, converted to 15 Hz as the code does (19.1).
  - **Its loop:** as written (lines 177 to 255), with the order and indices kept:
    - the ON compression C uses Aon(i), from before Aon's update;
    - R and Rh are fed Coff(i), which was computed from odour(i − 1);
    - OFF(i + 1) = max(0, Rh(i) − R(i));
    - the turn probability, the wind terms and the speed use ON(i) and OFF(i);
    - the step moves along heading(i), by v(i)/150 cm.
  - **Its quirks, kept:**
    - the wind index H = round(mod(heading, 359)) + 1;
    - D(H) = −sin(H°);
    - the odour is 0 outside the frame, and each sample is clipped at 0;
    - a NaN sample is read as 0, because MATLAB's max(0, NaN) is 0. JavaScript's Math.max(0, NaN) is NaN, so the port does not use it there.
  - MATLAB's round (halves away from zero) and mod (the divisor's sign), as MATLAB defines them.
- **The random draws:** each trial has its own stream.
  - **The stream:** xoshiro128**, seeded by splitmix32 from the trial's seed. Uniforms carry 53 bits (two 32-bit draws). Normals come from Marsaglia's polar method.
  - **The start**, in the code's order: x = 16u − 8 cm, y = 5u − 30 cm, heading 360u degrees.
  - **Each sample** draws the turn's uniform, then the sign's uniform, then one normal, whether or not the fly turns.
  - MATLAB's streams are not reproduced; only the distributions are.
- **The arithmetic:** + − × ÷, sqrt, floor, abs, max, min and comparisons, with my own pure-JS kernels for sin, cos and log (fdlibm's polynomials, with Sun's notice).
  - This is so that 11b's page can repeat node's trials bit for bit.
  - sin and cos are taken in degrees, after the angle is reduced to [0°, 360°). The code's cos and sin of (heading − 90)·2π/360 are the same up to the last bits.
- **The plume:** the file the code reads, `10302017_10cms_bounded.hdf5` (dataset `/dataset_1`), to be uploaded by Keith from Dryad g27mq71.
  - It goes into a new, empty directory as untrusted data, and is opened only by Python run with `-I`.
  - It is read once, by `tools/plumeToRaw.py` (h5py), into a raw array in the dataset's own order. The sha256 of both is recorded.
  - It is accepted only with the code's extents and no infinite value. The extents are MATLAB's [406 216 3600], which h5py shows as (3600, 216, 406). Otherwise the stage stops, and nothing is run.
  - The value at row y, column x, frame t (1-based, as the code's h5read takes them) is h5py's [t − 1, x − 1, y − 1]. MATLAB's HDF5 reader lists the dimensions in the reverse of h5py's order.
  - The values are kept as stored (float32 or float64). The file is not committed.
- **The trials:**
  - **2000 registered trials**, seeds 770000001 + k (k = 0 to 1999). Every condition below runs the same seeds.
  - **Length:** each runs 3600 samples (4 min, the plume once through), from the plume's first frame, as the code does.
  - **Success** (the rows'): a position at samples 1 to 2700 within 2 cm of the source, √(x² + y²) ≤ 2. The code's y / sin(atan2(y, x)) is the same distance, except at y = 0 exactly.
  - **2700 samples (3 min) is my choice,** after Video 2's model trial: the paper gives no trial length for Figure 6I. Success by sample 3600 is reported beside it.
  - **The classes are mine:** SUCCESS; MISSED (no success, and at sample 2700 the fly is downwind of the frame, y < −30 cm); FAILED (the rest). The paper names its classes but does not define them.
- **The conditions:**
  - **FULL:** the model as published;
  - **NO-ODOUR:** every odour sample 0;
  - **WIND-OFF:** kup = kdown = 0 (Figure 7D's wind coefficients set to zero);
  - **ON×0:** scaleON = 0, and **OFF×0:** scaleOFF = 0 (Figure 6L's scaling factors at zero).
- **The try-outs:** seeds 870000001 + k, on synthetic plumes and on the measured one. No registered seed is run before the registered run.
- **Node only.** Nothing in the day or on the page changes in 11a.

### 19.3 Rows

| row | what | rule |
|---|---|---|
| **AXES** (integrity) | The plume's time-mean over its 3600 frames, as the model samples it (clipped at 0, NaN as 0), in 5 × 5-pixel boxes on the midline (columns 106 to 110): at the source (rows 1 to 5), 10 cm downwind (rows 134 to 138) and 25 cm downwind (rows 337 to 341) | source > 10 cm > 25 cm; or nothing is weighed |
| **PORT** | FULL's success by sample 2700 | Within 7 points of the paper's 66%: 1180 to 1460 of 2000 |
| **NO-ODOUR** | NO-ODOUR's success by sample 2700 | At most 1% (20 of 2000) |
| **WIND-OFF** | WIND-OFF's success by sample 2700 | At most 5% (100 of 2000) |
| **ON×0** | ON×0's success by sample 2700 | At most 5% (100 of 2000) |
| **OFF×0** | OFF×0's success by sample 2700, against FULL's | Lower by at least 3 points (60 trials) |
| reported | see below | - |

**The bounds:**
- PORT's 7 points are about three standard errors of the difference, 2.37 points: the paper's 2.12 (n = 500) and the port's 1.06 (n = 2000), at 66%.
- OFF×0's 3 points are two standard errors of an unpaired difference at these rates (1.5 points). The conditions share their seeds, which narrows it.
- The other three bounds are mine. The paper gives their direction, not numbers.

**Reported, not rows:**
- **the plume file:** its size, dtype and sha256, the share of its values below 0, its count of NaNs, and the time-means in the AXES boxes;
- **each condition:** its success by sample 2700 and by 3600, its classes at 2700, and its median latency;
- **FULL's success** by every 150 samples (10 s);
- **FULL's mean ON and OFF** by distance from the midline. Figure 6J–K found ON highest along the centre, and OFF at the edges;
- **10 of FULL's trials whole** (k = 0 to 9), for 11b's design;
- **the run's time.**

**The verdict:**
- **SUPPORTED** (the port reproduces the published model in the measured plume): AXES holds, and PORT, NO-ODOUR, WIND-OFF, ON×0 and OFF×0 all hold.
- **NOT SUPPORTED:** AXES holds, and any of the five misses.
- **If AXES misses,** nothing is weighed: the file is not being read as the code reads it.

**What each miss would say:**
- **PORT below the band, with success by 3600 inside it:** the paper's trials were probably longer than my choice. That is an inference, and 11a would not test it.
- **PORT missing otherwise:** the port is not the published model, or the paper's runs differed from its code in a way it does not state.
- **NO-ODOUR missing:** the port's flies reach the source without odour, which is a bug.
- **WIND-OFF or ON×0 missing:** the port's flies find the source without the wind terms, or without the ON response, against Figures 7D and 6L. Or my 5% is too tight.
- **OFF×0 missing:** in the port, the OFF response does not help by 3 points in this plume at the fitted values.

### 19.4 Forecasts (written now, before any stage-11 code)

| row | forecast | why |
|---|---|---|
| AXES | 92% | The code's indexing is explicit, and the file is the one it reads. The risk is that the uploaded file is laid out otherwise |
| PORT | 65% | The port is the published loop with the fitted values. But the paper does not state its trial length, and the code's start is in doubt (19.1): its comment names a Gaussian of σ 4 cm, which would start more flies in the plume than the uniform ±8 cm it draws (an inference). MATLAB's streams are not reproduced. A slip in MATLAB's round, mod or indices would show here too |
| NO-ODOUR | 97% | Without odour, only the downwind drive steers. The flies start 25 to 30 cm downwind and drift away |
| WIND-OFF | 88% | Figure 7D's "almost no flies" (read in the text; the figure was not seen). Without the wind terms nothing steers the flies upwind: they wander, and the odour changes only how often they turn and how fast they walk. A 2-cm circle 25 to 30 cm away is a small target in 3 min. That is an inference; nothing was computed |
| ON×0 | 93% | Without ON there is no upwind drive, and the downwind drive carries the flies away |
| OFF×0 | 70% | Figure 6L's text says OFF helps, but not by how much at the fitted values. A gain under 3 points would miss |
| SUPPORTED | 33% | 0.92 × 0.65 × 0.97 × 0.88 × 0.93 × 0.70 = 0.33, the rows taken as independent |

### 19.5 The build (after this commit), the runs, the cost

- **New:**
  - **`brain/fixedMath.mjs`** (pure): the kernels (sin and cos in degrees, and log), xoshiro128** with splitmix32 seeding, 53-bit uniforms and polar normals.
  - **`brain/flyPlume.mjs`** (pure): the port. It holds the constants and the 15 Hz conversion, one sample's update, a trial on a plume, success and the classes, and the conditions. The plume comes in as an array with its extents.
  - **`tools/plumeToRaw.py <hdf5> <dir>`:** the reader (h5py, run with python3 -I), with the extents check. It writes the raw array and a header (dtype, shape, the sha256s), and prints only those.
  - **`tools/flyPlumeRun.mjs --plume <dir> --registered | --tryout --out <file>`:** the conditions' trials, into `brain/flyDay-stage11a.node.json`. It prints no row.
  - **`tools/flyDayStage11aAgg.mjs <file>`:** the reader, committed before the run.
  - **`tools/plumeOctaveRef.m`, with a node driver:** my own Octave transcription of the loop (lines 177 to 255). It is fed the port's draws on a synthetic plume, and its output is committed as `brain/flyPlume-octave-ref.json`.
    - It is a transcription, by me, of code I have read. None of the authors' files is run.
    - What it checks is MATLAB's own round, mod, indexing and pol2cart against the port's.
  - **`tools/ship/flyPlume-selfcheck.mjs`:** the pure gate. It checks:
    - the kernels against Math's on 10^6 arguments each, within 2 ulps;
    - the streams: the same seed gives the same draws, and different seeds different ones;
    - the 15 Hz values, and MATLAB's round, mod and max(0, NaN);
    - each line of the update, on hand-made inputs;
    - the port against the Octave fixture: every turn equal, and x and y within 1e-9 cm, on 20 try-out trials of 900 samples;
    - the conditions' switches, the success rule and the classes;
    - the run file's shape.
  - **`tools/flyPlumeSweep.mjs --dry`:** the mutation sweep, on try-out seeds only.
- **Then the run**, committed unread:
  - `python3 -I tools/plumeToRaw.py <the upload> <a scratch dir>`;
  - `node tools/flyPlumeRun.mjs --plume <the scratch dir> --registered --out brain/flyDay-stage11a.node.json`.
  - It is read once, with `node tools/flyDayStage11aAgg.mjs brain/flyDay-stage11a.node.json`.
- **Estimated cost:** the conversion in a few minutes. The run's 36 million samples (5 conditions × 2000 trials × 3600) should take a few minutes on one thread; that is an estimate.
- **If the plume cannot be had** (the upload is too large, or the file is not the code's), the stage stops before any run, and I say so. A smaller copy made on Keith's side would need an amendment here first.

### 19.6 NOT CHECKED (planned)

- the bilateral model (Figure 7), and the variable ON and OFF scaling (45%, Figure 6I);
- real flies: Dryad's behaviour data are not used, and the 56% is not compared;
- Demir et al. 2020's model and plumes;
- the paper's own trial length, starting positions and random streams, and its classes' definitions;
- the model in its other environments: the 50 Hz odour pulses (Figure 5) and the Gaussian gradient without wind (Figure 6M);
- other plumes (other heights and wind speeds), and the plume past its 4 minutes. The code loops it; 11a's trials end at sample 3600;
- the day act and the page (stage 11b, section 20);
- a connectome circuit for the steering: the ON and OFF filters and the wind drive are fitted to behaviour, not taken from neurons.

### 19.7 The build, and what was computed or seen before the registered run (said first)

**Built after 81f543b47, as 19.5 planned:**
- **`brain/fixedMath.mjs`:**
  - FreeBSD msun's `__kernel_sin` and `__kernel_cos` (with no tail) and its `log`, with Sun's notice;
  - sin and cos in degrees: the angle is reduced to [0°, 360°), then to within 45° of a multiple of 90° (both steps exact), then turned to radians by one product;
  - the streams: xoshiro128** seeded by a 32-bit splitmix, 53-bit uniforms, and polar normals.
- **`brain/flyPlume.mjs`:** the port, with the MIT notice.
- **`tools/plumeToRaw.py`, `tools/flyPlumeRun.mjs` and the reader `tools/flyDayStage11aAgg.mjs`.**
- **The Octave cross-check:** `tools/plumeOctaveRef.m` (my transcription of lines 177 to 255, with the MIT notice) and its driver `tools/plumeOctaveRef.mjs`, which wrote `brain/flyPlume-octave-ref.json`.
- **The gate and the sweep:** `tools/ship/flyPlume-selfcheck.mjs` (120 checks, about 5 s) and `tools/flyPlumeSweep.mjs` (129 mutants).

**Changed from 19.5's plan, before any registered trial:**
- **`plumeToRaw.py` takes `--shape T,X,Y`,** for the gate's small test files, and the header then says `testShape`.
  - The registered command is unchanged.
  - The runner refuses any header that does not give the code's extents, or that is a test file's.
- **The rows' bounds are held in points of the trials** (PORT 59 to 73, NO-ODOUR 1, WIND-OFF 5, ON×0 5, OFF×0 3) and compared in whole numbers.
  - At 2000 trials they are exactly 19.3's counts; the gate checks this.
  - A try-out of another size is read by the same rule.
- **The trace keeps each sample's heading too,** for the gate's line-by-line check.
- **The run file's 10 whole trials** keep x, y, the odour, ON and OFF to 9 significant digits, and the turns as a string of 0s and 1s.
- **`plumeToRaw.py` also prints the names, shapes and types of the file's top-level datasets,** besides the header. It prints no value.

**Checked by the gate, unmutated (120 of 120):**
- **The kernels:**
  - kernelSin and kernelCos are within 1 ulp of Math.sin and Math.cos on 10^6 arguments in [−π/4, π/4];
  - logFixed is within 0 ulps of Math.log on 10^6 arguments;
  - all 22 constants are their words.
- **Sin and cos in degrees:**
  - exact at the multiples of 90°;
  - within 1.3e−15 of Math's on 10^6 angles in [0°, 360°);
  - the same bits for an angle 360k away.
- **The streams:**
  - The first values from five seeds equal an independent Python transcription's (the normals within 2e−15; they were equal).
  - On 10^6 draws, the uniforms' mean was 0.49982 and their variance 0.08329. The normals' mean was −0.00002, their variance 0.99913 and their kurtosis 2.9881.
- **MATLAB's arithmetic, against Octave 8.4.0:** round, mod and max(0, ·) on 26 values give Octave's answers (max(0, −0) aside, below), and the 15 Hz values are Octave's doubles.
  - The port keeps two edges as Octave has them: mod(−1e−20, 359) is 359, so H can be 360; and round(−0.4) is −0.
- **Where the port differs from MATLAB, in the last bits:**
  - **max(0, −0)** is −0 in Octave and +0 in the port. The model only adds and divides the odour, and neither can tell them apart.
  - **D(H):** the code takes −sin(2πH/360) and the port takes −sin(H°). They differ by at most 9.4e−16. At H = 180 the code's value is −1.2e−16 and the port's is 0.
- **Each line of the update**, on 4 hand-made plumes × 5 conditions, 120 samples each, with hand-made draws. The port matches the gate's own statement of the loop, written in the code's array form with Math's sin and cos:
  - every turn is equal;
  - x, y and the heading are within 1e−11 (the largest gaps seen: 6.6e−15 cm and 2.6e−13°);
  - the odour, ON and OFF are within 1e−12 (seen: equal).
- **The Octave cross-check:** 20 try-out trials of 900 samples on the synthetic plume, with Octave fed the port's own draws.
  - All 18,000 turns are equal.
  - x and y agree within 1.87e−13 and 5.7e−14 cm.
  - 131 lookups fell on NaN pixels, and each read 0 on both sides.
  - Octave took 1.4 s.
- **The success rule, the classes and the switches**, on hand-made walks and on try-out trials.
- **The reader**, on scripted files: every row at its bounds, every verdict and the Brier lines.
- **`plumeToRaw.py`**, on small test files: the order of the values, the header, and 8 refusals.
  - Where python3 has no h5py, the gate skips this section and says so in its last line. The sweep refuses to count any mutant after an unmutated gate that skips.
  - Here h5py was present, and nothing was skipped.

**Found while building:**
- **The code's x and y grow to T + 1 rows,** so its success search also covers position T + 1. Its loop writes x(i + 1) at i = T, and the rows are not trimmed.
  - The rows score positions 1 to 2700 (19.2), which this does not touch.
  - The reported "by 3600" covers positions 1 to 3600, one fewer than the code's would.

**Run before the registered run** (try-out seeds only, and nothing on the measured plume):
- **A smoke test**, on an earlier synthetic plume (NaN only where its hash was exactly 7):
  - 200 FULL trials took 303 ms (421 ns a sample). 91 came within 2 cm by sample 2700 (SUCCESS 91, MISSED 79, FAILED 30).
  - 100 trials of each condition, by sample 2700: FULL 45, NO-ODOUR 0, WIND-OFF 0, ON×0 0, OFF×0 38.
- **The reader's try-out:** 200 trials of each condition on the synthetic plume.
  - FULL: 82 by sample 2700, 90 by 3600. NO-ODOUR: 0. WIND-OFF: 0, and 1 by 3600. ON×0: 0. OFF×0: 76 and 80.
  - The synthetic plume is a hash inside a cone, not a plume. Its AXES boxes read 0.4008, 0.4008 and 0.4009, so nothing on it is weighed. These counts say nothing about the measured plume.
- **The gate's own try-outs** (12 to 40 trials of 900 or 2700 samples on the synthetic plume) print only PASS or FAIL lines, plus the reader's verdict on its try-out file.
- **Two full-size test files** at the code's extents, holding synthAt's values: float64 (2.53 GB) and float32 (1.26 GB).
  - Each converted in about 8 s and loaded in 3.4 s.
  - On the float64 file, 150 trials were equal bit for bit to those on the synthetic plume. On the float32 file, 40 trials were equal to those on synthAt rounded to float32.
  - Both files were deleted.
- **One registered seed's stream was drawn.** Before the gate existed, I drew 10^6 uniforms and 10^6 normals, alternately, from seed 770000001's stream (k = 0), and printed only their moments: the uniforms' mean 0.50032 and variance 0.08319; the normals' mean −0.00036, variance 0.99918 and fourth moment 3.0008.
  - No trial was run on that seed, and the draws were not taken in a trial's order. Raw draws say nothing about a trial without the plume.
  - The gate's stream checks now use other seeds.

**The sweep:** 129 mutants, each one exact replacement in fixedMath.mjs, flyPlume.mjs, the runner, the reader or plumeToRaw.py. It ran in two copies of the engine, after the gate ran green unmutated in each.
- 127 turned the gate red on the first pass.
- Two stayed green, and both were equivalent:
  - kernelCos with u = 1 + hz. Its compensated sum u + ((1 − u) − hz) gives 1 − hz either way, to an ulp.
  - A shorter decimal for Lg3 that is the same double.
- Each was replaced (hz = 0.25 z, and a decimal 2 ulps away), and both replacements are red.
- The sweep's header names these two, and the other mutants left out as equivalent.

**The note's gates are now 13:** the twelve, and `flyPlume-selfcheck.mjs`, which reads section 19.

**Still needed: the plume file.** Nothing has been run on it, and nothing about it has been seen.

**Seen since, before the file (2026-12-23, said first).** Keith pasted the deposit's file list, from the Dryad page of g27mq71 (its version of 31 July 2019, 9.47 GB in all):

| file | size |
|---|---|
| `10302017_10cms_bounded_2.h5` | 2.53 GB |
| `10302017_10cms_bounded_README.txt` | 947 B |
| `AlvarezSalvadoBehaviorData.zip` | 6.94 GB |
| `README_for_AlvarezSalvadoBehaviorData.rtf` | 7.83 KB |

- **The plume's name there is not the code's.** The code reads `10302017_10cms_bounded.hdf5`, the name 19.2 gives. The deposit's file is `10302017_10cms_bounded_2.h5`.
  - No step checks the name. `tools/plumeToRaw.py` takes the path it is given and records the name in its header. 19.2's tests decide: `/dataset_1` with the code's extents, a float32 or float64 type, and no infinite value.
  - What `_2` means is not known here. Its README (947 B) may say. It will be read when the file comes, and said before any run.
- **Its size fits the code's extents as float64:** 3600 × 216 × 406 values × 8 bytes = 2,525,644,800 bytes (computed), about 2.53 GB. As float32 it would be half that. This is an inference from the listed size alone.
- **Stage 11a uses neither the behaviour data (the zip) nor its README.**
- **Keith's list also named two other Dryad deposits:** 4j0zpc87z (listed as Demir 2020) and 1ns1rn8xd (listed as Kadakia 2022). They are other plumes, and neither was opened. Stage 11a is registered on g27mq71's plume. Another plume would need a registration of its own.
- **The GitHub repository the list gave with g27mq71, emonetlab/plume-temporal-navigation,** was cloned read-only (HEAD eba94d35d, 26 July 2021).
  - It has 9 Python files, a README and a licence (132 KB), and no data. It has no download link, and does not name `10302017`.
  - Its video run reads a video's frames, `2018_09_12_NA_3_3ds_5do_IS_1-frames.mat`, from a folder outside the repository. Its loader names folders under `mahmut_demir/analysis`, so these are probably Demir's (an inference).
- Nothing was downloaded here: Dryad answers this container with 403. Nothing of the file's contents has been seen.

**The file came (2026-12-23, said first, before any run).** Keith put a copy of `10302017_10cms_bounded_2.h5` on Google Drive and shared it by link (Keith: "does this link work?"). This session was allowed Drive's two download hosts for it.
- **A one-byte request first:** Drive named the file `10302017_10cms_bounded_2.h5` and gave its size as 2,525,646,200 bytes.
- **The download** took 12 s. The file has 2,525,646,200 bytes, and its sha256 is `a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7`.
  - That is 1,400 bytes more than the code's extents as float64 alone (computed). The rest would be the HDF5 file's own structure (an inference).
  - It sits in a new directory of its own, outside the tree, and is not committed (2.5 GB).
- **No checksum from Dryad was seen,** because Dryad answers this container with 403. What says this is the deposit's file is its name, its size against Dryad's listing (2.53 GB), and, at the run, 19.2's tests on its contents.
- **Nothing in it has been read.** The first program to open it will be `tools/plumeToRaw.py`, at the registered run.
- **Its README came next, the same day (said first, before any run).** Keith sent it here as a file (Keith: "readme"). It has 947 bytes, Dryad's listed size, and its sha256 is `db8cddf811740d7a7250760e2d749eb455d9f637d1cb127cf0dfe8fec5c14722`. It is kept outside the tree, and no checksum from Dryad was seen for it either. What it says, against 19.1 and 19.2:
  - **What `_2` means:** the session, "10302017_10cms_bounded" (October 30, 2017, by Erin Connor, shared November 3, 2017), was "10 x 3600 images" at 15 Hz, 4 min a run. The upload's folder holds one run, `10302017_10cms_bounded_2`: "due to start-up transient, runs 1 was omitted; names were left as is for consistency between lab notebooks". So `_2` is the session's second run.
  - That the code's `10302017_10cms_bounded.hdf5` is this run under another name is an inference: the README names no other run. What accepts the file is 19.2's test of its extents and of infinite values.
  - **As 19.1 and 19.2 have it:** 15 Hz; 3600 images a run; 0.74 mm a pixel; 216 × 406 pixels, which it gives as 160 × 300 mm (19.1: 15.98 by 30.04 cm); 10 cm/s; the laser sheet about 6 mm above the bed.
  - **One pixel apart:** it puts the source at (x, y) = (0 mm, 0 mm), "pixel (109,1)". 19.1 computed row 1, column 108 from the code. The port keeps the code's, as 19.2 fixes. AXES's source box, rows 1 to 5 of columns 106 to 110, holds both.
  - **New here:** the flow is "isokinetic, bounded". The plume leaves a tube at the centre of the test section, with a false bed directly below the tube, and a box from the laser to the tunnel's side kept out cross-flow. The carrier gas is 59% air and 41% helium by volume. It does not name the odour, which the paper gives as acetone.
  - **It lists an x vector and a y vector** with the upload. Dryad's listing has neither. The file's 1,400 bytes beyond the values look too few to hold them as well (an inference), and `tools/plumeToRaw.py` will list the file's top-level datasets at the run. The port uses the code's axes (19.1).
  - **Nothing in it changes 19.2 or 19.3,** by my reading, so the run goes ahead as 19.5 says.

**The run stopped at the converter (2026-12-23, said first).** `python3 -I tools/plumeToRaw.py <the file> <a new, empty directory>` ran from a clean tree at e419ce957, with nothing else running. It took 45.1 s and exited 2, writing nothing. Its lines:
- `source 10302017_10cms_bounded_2.h5: 2525646200 bytes, sha256 a45d85c0…`, the download's;
- `/dataset2: dataset (3600, 406, 216) float64`, the file's only top-level object;
- `STOP: no dataset /dataset_1`.

**So the deposit's file is not the code's, as 19.2 accepts it.**
- Its one dataset is `/dataset2`, not `/dataset_1`. h5py shows it as (3600, 406, 216), not (3600, 216, 406). MATLAB's reader would give it as [216 406 3600] against the code's [406 216 3600] (computed: the reverse of h5py's order).
- Its two axes of space are stored in the other order. By the README's 216 × 406 pixels (x by y), the file holds frames, then rows (y), then columns (x). That is an inference from the sizes.
- The x and y vectors the README lists are not in it.
- **No value was read.** The converter stops before it reads any, and it printed only the dataset's name, shape and type.

**As 19.5 says, the stage stops here, before any run.** Going on needs an amendment, registered before any value is read. For example: accept `/dataset2` at (3600, 406, 216), read the value at row y, column x, frame t from h5py's [t − 1, y − 1, x − 1], and have the converter write the code's order. AXES, as registered, would then test the rows' direction. Whether to amend is Keith's call.

### 19.8 AMENDMENT: the deposit's file, read in its own layout (2026-12-24, written after 19.7's stop and before any code for it; no value of the file has been read; Keith: "Amend and run 11a")

**Seen before this amendment (said first):** what 19.7 says of the file, and nothing more:
- its name, its size, its sha256 and its README;
- the converter's lines: its one dataset, `/dataset2`, h5py's shape (3600, 406, 216), float64.

No value of the file has been read or printed. No trial of the model has been run on it.

**What changes:**
- **The file** is the one that came on 2026-12-23: `10302017_10cms_bounded_2.h5`, 2,525,646,200 bytes, sha256 `a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7`. The registered run refuses any other.
- **The dataset** is `/dataset2`, which h5py shows as (3600, 406, 216), in place of `/dataset_1` at (3600, 216, 406).
- **The value at row y, column x, frame t** (1-based) is h5py's [t − 1, y − 1, x − 1], in place of 19.2's [t − 1, x − 1, y − 1].
  - The README supports this (an inference). It gives the field as 216 × 406 pixels, x by y, and MATLAB would show this dataset as [216 406 3600], x then y. It puts the source at pixel (109, 1), so y = 1 is the source's row, as row 1 is the code's.
- **The converter** writes the values in the code's order, with each frame's rows and columns swapped, as it would have written the code's file. The port, the trials and the reader then take the same array as before. The converter still accepts the code's file, for the gate's tests; the registered run does not.
- **19.2's test of the extents** becomes: `/dataset2` at (3600, 406, 216). No infinite value, and float32 or float64, as before.

**What does not change:**
- **19.2 and 19.3:** the model, its values and quirks, the draws, the seeds, the trials, the conditions, the classes, the rows, their bounds, the verdict and what is reported. The values are used as stored, as 19.2 says.
- **19.4's forecasts.** They stand and are scored as written (the precedent of 11.7 and 21.9). Two things are known now that they did not name, or named as a risk:
  - **AXES's 92%** named one risk, that the file is laid out otherwise. It is, and the stage stopped on it. AXES now tests the amended reading: whether row 1 is at the source.
  - **PORT's 65%** did not name this risk: the deposit's values may be in other units than the code's file's. Its README gives none. The model compares the odour with a fixed constant (its β, 0.01), so its answers depend on the scale.

**What AXES cannot tell:**
- **A left-right mirror.** AXES's boxes lie on the midline, which a mirror moves by one column.
  - The README puts the source at column 109, and 19.1 at column 108, from the code. Those are the same column if one of the two axes runs the other way (217 − 109 = 108). So the code's file may be this one mirrored. This is an inference, and nothing here can tell it from a pixel's difference in how the two number their columns.
  - A mirror would change single trials. It should not change the rates much (an inference): the starts are uniform over ±8 cm, the headings are uniform, and the turns' signs are random.
- **The units.** AXES compares the plume with itself, so any scale passes it.

**What a miss would also say now:**
- **AXES:** the rows run the other way, or the file is not laid out as its README says. Nothing would be weighed.
- **PORT, with AXES holding:** 19.3's reasons, or the units. AXES's three time-means are reported, and their size would show a scale unlike a concentration from 0 to 1. That the code's file is such a concentration is my assumption: 19.1 saw no plume data.

**The build (after this commit):**
- `tools/plumeToRaw.py`: the two layouts, the swap, and the stored shape in the header;
- `brain/flyPlume.mjs`: the deposit's file beside the code's;
- `tools/flyPlumeRun.mjs`: the registered run refuses any plume that is not the deposit's file, read this way;
- `tools/flyDayStage11aAgg.mjs`: the plume line's words;
- `tools/ship/flyPlume-selfcheck.mjs`: the new layout's order, header and refusals, on made-up files; and this section's words;
- `tools/flyPlumeSweep.mjs`: mutants for the lines that change. Then every mutant is run again.
- **Then,** as 19.5 says: the conversion and the registered run, committed unread, and the one read (19.10). 19.9 says the build, and what was seen before the run.

**NOT CHECKED (planned):** the units; the mirror; whether the deposit's run is the one the code read (19.7); and all of 19.6.

### 19.9 The build for the deposit's layout, its gate and its sweep (2026-12-24, written before the conversion and the registered run)

**Seen before the run (said first):** no value of the deposit's file has been read or printed. Every test below ran on made-up files. 19.2 allows try-outs on the measured plume; none was run, so nothing is known of how the model does in it.

**What changed** (the port's equations, draws, trials and rows did not):
- **`tools/plumeToRaw.py`** takes either layout, and only one of them in a file:
  - `/dataset_1` stored as (3600, 216, 406), as before;
  - `/dataset2` stored as (3600, 406, 216), with each frame's rows and columns swapped before it is written.
  - `header.json` now says the stored shape and whether the frames were swapped. The raw file's order is the same for both.
- **`brain/flyPlume.mjs`** holds the deposit's file (its name, size, sha256, dataset and shape) beside the code's, and the amendment's commit.
- **`tools/flyPlumeRun.mjs`** refuses a registered run on any file but that one, read that way. It checks this before it opens the raw file.
- **`tools/flyDayStage11aAgg.mjs`** says the stored shape and the swap in its plume line.

**The gate** (`tools/ship/flyPlume-selfcheck.mjs`): 128 checks, 120 before. The new ones cover:
- the deposit's constants, and 19.8's words in this note;
- a small `/dataset2` file giving the same raw file, byte for byte, as the code's layout holding the same values;
- 205 frames of it, so that the converter's joins every 100 frames are crossed (the older tests had 3 frames);
- the refusals: either dataset in the other's layout, both in one file, neither, an infinite value in either;
- the registered run's refusal of another file, another size, another dataset, no swap, or other extents; and the runner refusing one from the command line;
- the reader's line for the deposit's layout.

**The sweep** (`tools/flyPlumeSweep.mjs`): 159 mutants, 129 before. Three of the converter's were rewritten for its new lines, and 30 are new: 13 for the converter's two layouts, 5 for the deposit's constants, 10 for the registered run's refusal and 2 for the reader's line. **All 159 were run again** in three fresh copies of the engine, from 22:04:15 to 22:09:52 UTC, with each copy's gate green before its first mutant: **159 of 159 red.**

**The whole size, on made-up values:** a file of the deposit's shape and type, (3600, 406, 216) float64, holding the gate's synthetic plume, was made, converted (8 s) and loaded (3.5 s).
- **The try-out on it** (60 trials a condition, 3600 samples, seeds 870000001 + k) gave the same trials, ON and OFF by distance, whole trials and AXES means as the runner's own synthetic try-out, by their JSON text.
- This tests the full-size file, its 36 blocks of 100 frames and its memory before the real one. The made-up file and its output were then deleted.

**The registered run, next:**
- the deposit's file, by its size and sha256, through `python3 -I tools/plumeToRaw.py <file> <new empty dir>`;
- `node tools/flyPlumeRun.mjs --plume <dir> --registered --out brain/flyDay-stage11a.node.json`, with nothing else running and the load recorded before and after;
- the run file committed unread, then read once with `tools/flyDayStage11aAgg.mjs` (19.10).

**NOT CHECKED:** the deposit's values in any way (their units, a mirror, whether the run is the one the code read); all of 19.6 and 19.8.

### 19.10 The registered read: the port finds the source of the measured plume about as often as the paper's model, and not without the odour, the wind terms or the ON response

**Said first:** before the read, these were seen:
- the converter's lines: the file's bytes and sha256, its dataset, shape and type, and the raw file's sha256. No value;
- the run's log: each condition's trials and time, and no row;
- the run file's bytes and sha256.

No try-out was run on the measured plume (19.9). Between the build and the read, only the run file was committed.

**Done, in order:**
1. The build was committed (5733cf775), with the 19 note gates green.
2. The deposit's file was converted once, from 22:15:32 to 22:16:26 UTC.
3. The registered run ran once, from 5733cf775 with a clean tree and nothing else running: `node tools/flyPlumeRun.mjs --plume <dir> --registered --out brain/flyDay-stage11a.node.json`. It took 25 s, from 22:16:26 to 22:16:51 UTC, against 19.5's few minutes. The 1-minute load was 0.70 before the conversion and 0.92 after the run, on 4 cores.
   - The file is 4,234,735 bytes, sha256 d1968e2d…. It was committed unread (1bdde2827).
4. The read ran once: `node tools/flyDayStage11aAgg.mjs brain/flyDay-stage11a.node.json`, the reader of 5733cf775.

| row | result | forecast | Brier term |
|---|---|---|---|
| AXES | **HOLDS.** The time-mean was 1.0039 at the source, 0.2145 at 10 cm and 0.0931 at 25 cm | 92% | 0.0064 |
| PORT | **HOLDS.** FULL found the source on 1214 of 2000 by 3 min (60.7%), in 1180 to 1460 | 65% | 0.1225 |
| NO-ODOUR | **HOLDS.** 0 of 2000, against at most 20 | 97% | 0.0009 |
| WIND-OFF | **HOLDS.** 7 of 2000, against at most 100 | 88% | 0.0144 |
| ON×0 | **HOLDS.** 0 of 2000, against at most 100 | 93% | 0.0049 |
| OFF×0 | **HOLDS, by 2 trials.** 1152 of 2000, 62 fewer than FULL, against at least 60 | 70% | 0.0900 |
| SUPPORTED (the verdict) | **SUPPORTED** | 33% | 0.4489 |

**The verdict: SUPPORTED** (19.3: the port reproduces the published model in the measured plume). AXES holds, and so do the other five rows.

**The forecasts' score:** Brier **0.0983 over 7** (sum 0.6880). All six rows went the forecast's way. The verdict did not: it came true against its own 33%, which is the product of the six rows' (0.3323, computed), and gave 65% of the sum (computed). 13b's score was 0.0385, 13a's 0.1094 and 12a″'s 0.0308.

**Reported** (from the reader's lines):

| condition | found by 3 min | found by 4 min | FAILED | MISSED | median time to find it |
|---|---|---|---|---|---|
| FULL | 1214 (60.7%) | 1319 (66.0%) | 25.1% | 14.2% | 72.4 s |
| NO-ODOUR | 0 | 0 | 0.5% | 99.5% | none |
| WIND-OFF | 7 (0.35%) | 14 (0.7%) | 62.9% | 36.8% | 145.7 s |
| ON×0 | 0 | 0 | 1.2% | 98.8% | none |
| OFF×0 | 1152 (57.6%) | 1237 (61.9%) | 25.0% | 17.4% | 68.1 s |

- FAILED and MISSED are at 3 min, by 19.2's rules. The paper's model gave 66%, 17% "searched but failed" and 17% "missed"; it does not define those classes, or say how long its trials ran.
- **FULL by time:** 0.1% by 40 s, 29.1% by 70 s, 49.4% by 110 s, 60.7% by 180 s.
- **ON and OFF by distance from the midline** (FULL, 1-cm bins):
  - ON was highest within 1 cm (0.55) and fell to 0.16 at 7 to 8 cm;
  - OFF was lowest within 1 cm (0.018), highest at 1 to 2 cm (0.049), then fell to 0.028.
  - Figure 6J–K found ON highest along the centre, and OFF at the edges. ON's matches. OFF's peak lies just off the midline.
- **The whole trials kept:** of the first ten, 6 found it, 1 failed and 3 missed.
- **The plume's values:** 9.6% are below 0, which the model takes as 0 (19.2). None is NaN or infinite.

**Looked at after the read** (by scratch scripts on the run file and the raw file; no row reads these):
- **OFF×0 passed by 2 trials, and that is close to luck.** The difference is 3.1 points, with a paired SE of 1.32. With new seeds at the same rates, the row would hold about 54% of the time (a normal approximation).
  - That OFF helps at all is better founded: the 95% interval for its gain runs from 0.5 to 5.7 points by 3 min, and from 1.6 to 6.6 by 4 min.
  - **Added with section 20, the same day:** on the 2000 try-out seeds, run in this plume while 11b's copy was designed, the difference was 131 (20.1). With both, new seeds would pass about 88% of the time, not 54%.
  - Sharing the seeds narrowed that SE less than 19.3 expected, from 1.55 to 1.32 points. Without OFF, 698 of the 2000 flies changed outcome: 380 lost the source, and 318 found it only then.
- **PORT is 34 trials above its lower bound,** 1.6 of its SEs (computed). With new seeds it would hold about 94% of the time. By 4 min the port's rate is the paper's, 66.0%, though nothing says that the paper counted to 4 min.
- **The units** (19.8's worry): the values run from −0.02 to 1.29, and the time-mean at the source is 1.02 to 1.09. That is a concentration scaled to the source's (an inference). It is the scale 19.8 assumed for the code's file.
- **The mirror** (19.8's other one): near the source, the plume's middle is at column 107, where the code has 108 and the README 109. Read as a mirror, it would be 110. So the file is more likely the right way round for the code (a weak inference).
- **The plume leans.** Its middle moves to column 85 at 30 cm, 1.6 cm toward lower x (computed). Flies starting on that side found the source more often: 64.0% against 57.1%, a difference of 6.9 points with an SE of 2.2.

**What it says, and does not:**
- The port does in the deposit's plume what the paper says its model does in the measured plume. It reproduces a published model; it is not new biology, and no real fly is compared (the paper's 37 of 66 are its flies).
- The odour alone is not enough: without the wind terms, 7 flies of 2000 found the source. Without the ON response, the flies did much as they did with no odour.
- It is the walker that stage 11b would put into the day.

**NOT CHECKED:**
- that this run of the plume is the one the code read, and the code's own file;
- the authors' MATLAB (the port was checked against my Octave transcription of it, 19.5);
- OFF's gain in other plumes, and whether other starting places would change the rates;
- all of 19.6, stage 11b with it.

## 20. STAGE 11b REGISTRATION: the walk up the plume, in the day and on the page (2026-12-24, written after 11a's read (19.10) and before any stage-11b code exists; Keith: "Register stage 11b")

**Stage 11b is defined here, and this reading is mine.** Section 19 named it: 11a's walker as a new act in the day and on the page, with a copy of the plume small enough to commit and to load. Keith can redirect it.

**Where things stand** (19.10):
- In node, 11a's walker finds the source of the measured plume about as often as the paper's model: SUPPORTED.
- The raw plume is 2.5 GB, so no page can load it.
- None of this is on the page, and the day has no such act.

**The question:** does the day's fly walk the measured plume on the page as it does in node, from a copy small enough to load, and does it still find the source as it did in the full plume?

### 20.1 What was read, computed or seen before this registration (said first)

- **11a's read** (19.10): every line the reader printed, and the looks after it.
- **The copy's design study,** by scratch scripts that are not committed. The copy can only be designed from the data (19), so the data were read for it. The walker was 11a's, unchanged, on 11a's try-out seeds only (870000001 + k): 2000 trials of 3600 samples each way. **No registered seed was run in any copy.**

| the plume | size | FULL finds it by 3 min | OFF×0 finds it, fewer by |
|---|---|---|---|
| the raw file | 2.5 GB | 1280 | 131 |
| means of 2 × 2 pixels | not measured | 1239 | 116 |
| means of 4 × 4 | not measured | 1239 | 108 |
| 4 × 4, 8 bits | 8.8 MB | 1230 | 95 |
| 4 × 4, 8 bits, every 2nd frame | 5.7 MB | 1202 | 73 |
| means of 6 × 6 | not measured | 1239 | 103 |
| **6 × 6, 8 bits (chosen)** | **3.6 MB** | **1248** | **107** |
| means of 8 × 8 | not measured | 1237 | 111 |
| 8 × 8, 8 bits | 1.9 MB | 1239 | 99 |
| 8 × 8, 8 bits, every 2nd frame | 1.4 MB | 1252 | 119 |

  - The sizes are gzipped: of frame-to-frame differences, except the two with every 2nd frame.
  - In every row, ON×0 never found the source, and WIND-OFF found it 3 to 8 times.
  - Every copy's FULL was below the raw plume's, by 28 to 78 trials, with paired SEs of about 24. All nine are held to the same raw trials, so they are not nine separate signs of a loss.
- **This bears on 19.10's OFF×0.** On these other seeds the raw plume's gain was 131 trials, where 11a's was 62. Together they average 97 (4.8 points, 95% interval 3.0 to 6.7), and a new set of 2000 would pass 19.3's 60 about 88% of the time (computed). 19.10 said 54%, by taking 62 as the true gain.
- **For the build's plan, the code of:** fly-day.html's acts and switches; `brain/flyDayCpuDay.dayOnCpu` and `brain/flyDayWholePage.dayOnCard`; `brain/flyDayWhole.mjs`'s clock, portrait and strip; the chase act's page module; 11a's `runTrial`; the names of the readers' functions for stages 8, 10 and 12b.
- **16.8:** stage 8's ORIENT missed because it held one field, `out`, to the last bit, where Chromium's sine and cosine differ from node's. Its other fields and every tick's φ were within 1e-9.
- **The paper's odour:** its flies followed apple cider vinegar (read in a search's summary of its reviews; PMC now asks for a browser check, which was not worked around). The measured plume is acetone (19).
- **Not run or seen:** no page has loaded a plume or shown a walk.

### 20.2 Fixed choices

**The small copy of the plume** (`vendor/plume/`, made once by `tools/flyPlumeCopy.mjs` from the deposit's file as 19.8 reads it):
- **Its cells** are the means of 6 × 6 pixels (4.44 mm), in every one of the 3600 frames: 36 columns by 68 rows. The last row of cells averages the 4 pixel rows it has.
- **Its values** are 8 bits on a square-root scale: q = round(255 √v), with v held to 0 to 1, read back as (q/255)². Values above 1 are 0.023% of the raw file's pixels (seen after 19.10's read).
- **Its bytes** are each frame's change from the frame before, mod 256, gzipped: about 3.6 MB.
- **The walker** reads, at a pixel, the value of the cell that holds it. Nothing is interpolated.
- Its sha256s, gzipped and unpacked, go into the pure module and a PROVENANCE.md before any registered run. The data are CC0 (Dryad g27mq71).

**A walk:** walk k (0 to 99) is 11a's trial k, seed 770000001 + k, in the copy, by 11a's `runTrial`, unchanged. It ends at n, the first sample within 2 cm of the source (`runTrial`'s `found`, which counts the start as sample 1), or at n = 2700 (3 min) if it has not found it by then.

**The act on the page** (fly-day.html): "the walk upwind (stage 11b)".
- **Its controls:** the walk k, and the walker: whole (the default), no smell, no steering by the wind, no response to smell arriving (ON×0), or none to losing it (OFF×0). These are 11a's five conditions.
- **Its views:**
  - from above: the copy's plume at the fly's own frame (smoothed for the eye only), the wind, the source and its 2 cm circle, the fly, its heading and its path;
  - what it smells: the odour at the fly, ON and OFF, over the last 20 s;
  - its distance from the source, over the walk.
- **The walk is computed whole,** in a few milliseconds, and then shown a sample at a time. Nothing on the page can change it once it has begun.
- **It is shown at ten times the pace chosen,** and the page says so. A walk averages about 120 s of the fly's time (the study's), so at "the fly's time" it takes about 12 s.

**In the day:** the walk comes between the morning and forage, by a switch, "the walk upwind, before forage". On the page it is on by default, as 12b's song is. With it off, and by every module's default, the day is the one registered before.
- **Day k's walk is walk k,** by the whole walker.
- **On the day's clock,** a walk of n samples takes ⌈20n/3⌉ ticks of 10 ms (a sample is 1/15 s).
- **Forage follows whether or not the source was found.** The order is a script (12.2), and nothing carries between the acts: forage's flowers are not at the plume's source.
- **The portrait keeps its five rings.** The walk has no cells to record, and the page says so.
- The day on the card takes the same switch.

**The honesty strip** gets a line for the walk:
- the walker is a published model fitted to walking flies' behaviour (Álvarez-Salvado et al. 2018), not a circuit of neurons, and the wind's direction is handed to it;
- the plume is a measured one, acetone in a wind tunnel at 10 cm/s, in a small copy. The paper's flies followed vinegar;
- the source is not forage's food: the acts share no world;
- 19.10's verdict, quoted.

**Node's run:** `node tools/flyDayPlumeRun.mjs --registered --out brain/flyDay-stage11b.node.json`:
- in the copy, 11a's 2000 trials of each of its five conditions, 3600 samples, as in 19.2;
- walks 0 to 19, each of the five ways: its number of samples, whether it found the source, and the sha256 of every sample's x, y, heading, odour, ON and OFF (float64) and turn.

**The page's run:** `node tools/ship/flyDay.mjs --stage 11b --out brain/flyDay-stage11b-page.json`, in headless Chromium on this container, with no WebGPU device asked for, unpaced, with the machine to itself:
- the copy's loading time, from the fetch to the plume checked and unpacked;
- walks 0 to 19, each of the five ways, with node's fields. The whole walker's are shown, with every sample drawn and timed. The other four ways are computed only. Walks 0 and 1 carry every sample;
- days 0 to 9 with the walk: stage 8's page days, one-eyed, on the CPU, without the song.
- **`--tryout`:** walks on the try-out seeds 870000001 and 870000002, and stage 4b's two try-out days with those walks.

**The records they are held to:** `brain/flyDay-stage11a.node.json` (1bdde2827, sha256 d1968e2d…) and `brain/flyDay-stage8.node.json` (81a3fee28, sha256 78fb9394…), both committed before this section.

### 20.3 Rows

| row | kind | rule |
|---|---|---|
| **FILES** | integrity | The page's copy and node's are the committed one, by both sha256s. Node's 2000 NO-ODOUR trials are 11a's, every field equal (they read no odour, so only a changed port could move them). Node's file holds 2000 trials of each condition, and walks 0 to 19 five ways. The page's holds walks 0 to 19 five ways, and days 0 to 9. Both are in order, and neither is a try-out. 11a's and stage 8's records are the committed ones |
| **COPY** | weighed | In the copy, 19.3's four weighed rules on the plume hold, on 11a's seeds, by sample 2700: PORT (FULL 1180 to 1460 of 2000), WIND-OFF (at most 100), ON×0 (at most 100) and OFF×0 (at least 60 fewer than FULL) |
| **WALKS** | weighed | The page's 100 walks (20, five ways) are node's, bit for bit: the samples, the outcome and the sha256. HOLDS on 100 of 100 |
| **DAY** | weighed | On days 0 to 9 with the walk (below). HOLDS on 10 of 10 |
| **D3-PLUME** | weighed | Over every sample of the 20 shown walks, a sample's drawing, with its share of the walk's computing, takes a median of at most 6.67 ms and a p95 of at most 13.3 ms: one and two samples, as shown at ten times the fly's time. And the copy is ready within 2 s |
| reported | - | FULL by 3 and by 4 min in the copy against 11a's 1214 and 1319, and how many trials changed outcome; OFF×0's gain by 4 min; how many of walks 0 to 99 find the source, and when; the loading time by part; each act's share of a day; the files' sizes; the browser |

**DAY's rule,** for each day:
- **the clock:** six acts, whole from tick 0. The morning is stage 8's; then the walk, ⌈20n/3⌉ ticks; then stage 8's forage, threat, chase and evening, each later by the walk's ticks;
- **the walk** is node's walk k, bit for bit;
- **the other acts** are stage 8's node day: forage by 10.3's C1, the threat by stage 6's SAME, the chase by 11.7's C1′ (16.3's SAME-DAY, without its clock). The morning's and evening's six fields and every tick's φ are within 1e-9. `out` is held to 1e-9 too, not to the last bit (16.8).

**The claim, IN-DAY** ("the day's fly walks the measured plume on the page as in node, from a copy small enough to load, and finds its source as it did in the full plume"):
- **SUPPORTED** if COPY, WALKS, DAY and D3-PLUME hold;
- **NOT SUPPORTED** if one misses;
- **not weighed** if FILES misses.

**What each miss would say:**
- **COPY,** by PORT: the blocks or the 8 bits change how well the walker does, or chance: 11a's own count is 34 above that bound.
- **COPY,** by OFF×0: the gain of OFF is under 3 points in the copy. That is chance, as it nearly was in 11a, or the copy has blurred the gaps in the plume that OFF answers to.
- **COPY,** by WIND-OFF or ON×0: the copy lets a walker in without the wind or the ON response, which the raw plume did not.
- **WALKS:** the page's walk is not node's. The port uses only operations that every engine rounds alike (19.2), so that is a slip in this build.
- **DAY:** the walk moves another act or the clock: a slip in how it joins the day.
- **D3-PLUME:** the walk is right, but this machine cannot show it at ten times the fly's time, or is slow to load it.

**The Brier score:** over the five rows and IN-DAY (6 terms). If FILES misses, over FILES alone.

### 20.4 Forecasts (written now, before any stage-11b code)

| row | forecast |
|---|---|
| FILES | 96% |
| COPY | 80% |
| WALKS | 95% |
| DAY | 90% |
| D3-PLUME | 88% |
| IN-DAY (claim) | 60% |

**The reasons** (inferences):
- **FILES:** the port is not changed. The risk is a slip in the page's record.
- **COPY:** the study's 6 × 6 copy would have passed all four rules on the try-out seeds. On 11a's seeds I expect about 1234 for FULL (SD 29), which is inside PORT's bounds 97% of the time, and about 93 for OFF×0's gain (SD 35), which passes 60 about 83% of the time. WIND-OFF and ON×0 are far from their bounds. (Computed from the study and 19.10, with raw and copy correlated by 0.4 from seed to seed.)
- **WALKS:** 19.2 wrote the port's own sine, cosine and logarithm for this. The copy unpacks to the same whole numbers in both, and (q/255)² is the same double. The risk is a slip.
- **DAY:** stage 8's page matched node on 10 of 10 days, but for `out`'s last bits. Its closest call was day 5's φ, 5.49e-10 against the 1e-9 allowed (16.8), so another browser version could tip it. This container's is still stage 8's (159.0.8154.112). The walk joins between two acts that share nothing. The other risk is a slip in the clock.
- **D3-PLUME:** 13b's whole tick, with its circuit, took a median of 1.7 ms and a p95 of 3.1. The plume's picture is drawn at every sample here, not every tenth, and a walk's path grows to 2700 points.
- **IN-DAY:** COPY × WALKS × DAY × D3-PLUME (computed: 0.602).

### 20.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyPlumeCopy.mjs` (pure): the copy's format, how it is made from the raw plume, and how it is read back as a plume;
  - `tools/flyPlumeCopy.mjs --plume <dir> --out <file>`: makes it, from the deposit's file only. It is made twice and compared;
  - `vendor/plume/`: the copy and its PROVENANCE.md;
  - `brain/flyDayPlume.mjs` (pure): the walk, its clock, its record and its words;
  - `brain/flyDayPlumePage.mjs` (page code, no node import): the copy fetched, checked and unpacked, and the act shown;
  - `tools/flyDayPlumeRun.mjs`: node's run. It prints no row;
  - `tools/flyDayStage11bAgg.mjs`: the one reader, committed before the runs;
  - `tools/ship/flyDayPlume-selfcheck.mjs`: the pure gate, on made-up plumes and walks, with the reader end to end and this section's words;
  - `tools/flyDayPlumeSweep.mjs`: the mutation sweep.
- **Changed:** fly-day.html; `tools/ship/flyDay.mjs` (`--stage 11b [--tryout]`); `dayOnCpu` and `dayOnCard` (the walk's switch, off by default); the page gate (the command's try-out against node, the act played and stopped, and the day with the walk). **No 11a module is changed.**
- **Then:** the try-out (said in 20.7, before the registered runs), node's run and the page's run (each committed unread), and the one read (20.8).
- **Estimated cost:** node's run about half a minute. The page's about 6 minutes: 20 walks of about 1,800 samples at about 4 ms, the ten days (stage 8's took 147 s), and their walks. The files: about 3.6 MB for the copy, 4.3 MB for node's record and 6 MB for the page's.
- **The note's gates** gain this one.

### 20.6 NOT CHECKED (planned)

- **The walker as a circuit:** its filters and its wind drive are fitted to behaviour (19.6). The wind sense and the smell of the day's fly are not in it.
- **The plume beyond the walker:** the copy is judged by what the walker does in it, not by its own statistics against the raw file's.
- **Other plumes,** and other copies as page files (the study's are in 20.1).
- **OFF's gain itself:** 20.1's average is a look, not a registered test.
- **The day on a real graphics card,** other browsers and other machines.
- **The act's pictures by eye:** the page gate checks them for shape only, as for the other acts.
- **What the fly would do after a miss:** in the script, forage follows all the same.
- **Learning which smell is food:** stage 15's first idea, in the backlog.

### 20.7 The build, the gates, the sweep and the try-out (said first)

**Between the registration and the build:** nothing else was committed. The build followed 2a9b226e3, and no word of 20 to 20.6 was changed. f10de8f16, 274df5535 and 6bf902a2d hold the build as work in progress, before its sweep was done.

**No 11a module is changed** (20.5): `git diff 1bdde2827` of `brain/flyPlume.mjs`, `brain/fixedMath.mjs`, `tools/flyPlumeRun.mjs`, `tools/flyDayStage11aAgg.mjs`, `tools/plumeToRaw.py` and 11a's gate is empty.

**Seen for the build:**
- the code of 11a's port, runner and reader; stage 8's page day, runner and reader; 12b's and 13b's page parts; 13b's gate and sweep, to reuse their forms; and the registers of the vendored folders, with their gates;
- **stage 8's two committed records,** once more, for how near its page came to node on the registered days: φ within 5.49e-10 (day 5) and the six fields within 5.33e-10, in the same browser as this container's (159.0.8154.112). 16.8 had said the first;
- the dev checks and the try-out below. **No registered walk was run in the copy, and no registered day with a walk in it.**

**Built** (20.5's list):
- **`brain/flyPlumeCopy.mjs`** (pure): COPY, 20.2's format with the file's two sizes and sha256s; the cells, the levels, the frame-to-frame differences and their undoing; and the copy as a plume the walker reads.
- **`tools/flyPlumeCopy.mjs`:** makes the copy twice from the deposit's file, compares the two, and says whether it is the committed one. It also reads and checks the copy for node.
- **`vendor/plume/`:** `plume-10cms-6x6.bin` (3,526,098 bytes, sha256 77e97987b956960d…; 8,812,800 levels unpacked, sha256 3e590f234f3350bb…) and its PROVENANCE.md.
- **`brain/flyDayPlume.mjs`** (pure): 20.2's choices, 20.3's rows and 20.4's forecasts; a walk (11a's trial, cut at its end), its ticks, its record and its sha256's bytes; the six-act clock; the strip's line and a walk's words; COPY's rules, the rows, the claim and the Brier score.
- **`brain/flyDayPlumePage.mjs`** (page code, no node import): the copy fetched, checked and unpacked, each part timed; the three views; the pace; the act; and the day's walk.
- **The day's switch,** `walk`, off by default: in `brain/flyDayCpuDay.dayOnCpu` and `brain/flyDayWholePage.dayOnCard`.
- **fly-day.html:** the act "the walk upwind (stage 11b)", between the day and the courtship; the day's switch, on; the words; and the strip's line.
- **`tools/flyDayPlumeRun.mjs`:** node's run. It refuses to write if a walk is not its own trial, cut at its end.
- **`tools/ship/flyDay.mjs --stage 11b [--tryout]`:** the page's run.
- **`tools/flyDayStage11bAgg.mjs`:** the one reader, committed before the runs.
- **`tools/ship/flyDayPlume-selfcheck.mjs`:** the pure gate, 175 checks.
- **The page gate** (`tools/ship/flyDayRun-selfcheck.mjs`) gains 1o (the command's try-out against node) and 2n (the act, and the day with its walk, on the CPU and on the card). `--11b-only` runs the two, `--11b-only=1o` or `=2n` one of them, and `--11b-only=2n-A` to `=2n-D` one of 2n's four pages. `--base-only` runs the sections that had no flag of their own, so that the whole gate can be run in parts, side by side.
- **`tools/flyDayPlumeSweep.mjs`:** the sweep, 574 mutants.

**Settled in the build, where 20 did not say.** Each was settled before any registered run:
- **FILES also asks that the records are whole,** so that a broken file misses FILES, and nothing is weighed, rather than breaking the read:
  - each file is stage 11b's own: its round, section, path and registration;
  - the page asked for no device and reported no error, and each part of the copy's loading has a time;
  - every walk's numbers agree with one another: its samples, outcome, ticks, last distance and sha256. Each of node's is its own trial's;
  - each shown walk has every sample shown and timed, and the other four ways none. Walks 0 and 1 have every sample, and its bytes give the walk's sha256;
  - every day is whole by stage 8's own check, and has a whole walk in it. Whether the day's clock is right is DAY's, not FILES's.
- **A sample's time** (D3-PLUME) is its three drawings' calls: a browser may paint later. The first sample's also holds the views' setting up. Its share of the computing is the walk's computing time over its samples.
- **A sample's whole time on the page,** with the page's own turn after each, is reported beside it.
- **The view from above widens** to keep the whole path in sight, and never narrows. On 200 of the try-out seeds, 19% of the whole walker's samples would have been outside a fixed view, and 69% of those of the walker that smells nothing.
- **The scales of the three traces and of the distance** are fixed for each walk, at the least of 0.1 to 0.6 by tenths, 0.8 and 1 (times a power of ten) that holds it. Each is written on its row.
- **Upwind is to the right** in the view from above. The smell is pink, the fly and its responses blue, the source yellow. Each trace has its name on its own row, so nothing rests on colour alone.
- **The day's walk** is given Stop, the pace and the clock of the day it is in. A day stopped in its walk ends there, and the clock's walk is then the ticks of the samples shown.
- **`?walks=tryout`** in the page's address plays the try-out seeds (870000001 + k), and the page says so. The page gate uses it, so that no gate runs a registered walk.
- **The act has no Measure button:** the registered walks are the command's.
- **The try-out's DAY:** the page gate says φ's difference and does not grade it, as 1j does for stage 8's try-out. On try-out day 1, φ is 1.24e-8 rad from node's, without a walk as with one (16.7 recorded the same). The registered row is unchanged: it holds φ to 1e-9.

**The dev checks (said first),** by scratch scripts:
- **The copy:** made twice, the same bytes. A second maker, in Python and numpy, written apart, gave the same 8,812,800 levels.
- **The walker in the copy as committed,** on 11a's 2000 try-out seeds, by 3 and by 4 min: FULL 1248 and 1332, OFF×0 1141 and 1231, WIND-OFF 7 and 20, ON×0 0 and 0. By 3 min these are the study's own figures (20.1).
- **Ranges,** over the five ways on 200 of the try-out seeds: the strongest smell at a fly 0.58, ON 0.87, OFF 0.40, the farthest fly 75 cm from the source.
- **The try-outs' two walks** (seeds 870000001 and 870000002) by the whole walker found the source at samples 1809 and 993. Without its OFF, one found it at 2401 and the other did not. No walk without smell, wind or ON found it.
- **The pictures,** looked at in the page and corrected: the source's name and the distance's number are now kept inside their frames, and the smell's colour was changed from a violet too close to the fly's blue.

**The try-out (said first).** This is `flyDay.mjs --stage 11b --tryout`, run by hand once and by the page gate's 1o since:
- **Every time, the page's 10 walks were node's,** bit for bit, on both seeds and all five ways.
- **Both days** were node's same days with node's walk in them: the clock moved by the walk, forage by C1, the threat by SAME, the chase by C1′, the six fields within 1e-9. φ was within 2.34e-12 rad on day 0 and 1.24e-8 on day 1 (said, not graded: above).
- **The clocks:** day 0's walk took ticks 1000 to 13059 and its evening ended at 20748. Day 1's took 1000 to 7619, and its evening ended at 15046.
- **The times,** each run over 2,802 shown samples:

| run | a sample's drawing, with its share of the computing: median / p95 / max (ms) | the copy ready (ms) | the command (s) |
|---|---|---|---|
| 1, by hand | 0.21 / 0.31 / 8.1 | 125.9 | 43 |
| 2, the gate's first | 0.21 / 0.51 / 13.2 | 126.4 | 43 |
| 3, the gate's second | 0.20 / 0.40 / 7.3 | 106.2 | 52 |
| 4, the whole page gate's, beside two other parts of it | 0.21 / 0.31 / 9.1 | 148.3 | 45 |

  - D3-PLUME's bounds are 6.67 ms, 13.3 ms and 2000 ms. If the registered walks take as long to draw, it will hold (inference: other walks, and ten times as many).
  - Run 1's loading by part: fetched in 30.9 ms, its sha256 in 6.2, unpacked in 71.3, its levels' sha256 in 17.5.
  - Run 1's two walks were shown in 5.0 and 2.1 s: 2.78 and 2.12 ms a sample, the page's own turns with them. So the drawing calls are a small part of a sample's whole time.
  - Run 1's file is 2,705,058 bytes. The 1-minute load was 0.17 before it and 0.66 after.
- **Node's runner** was tried by hand too: 40 trials of each condition on the try-out seeds, in under a second.
- **The reader refuses both try-out files,** for the right reasons. Its row functions, asked for the try-outs' walks and days, take them (the page gate's 1o).
- **20.4's forecasts** are not changed. None of this was known when they were written.

**Found before the sweep,** and fixed:
- **a sha256 in the first draft of COPY was a guess.** It was replaced by the values read from the files, and the gate hashes both;
- **seven mutants of the older sweeps no longer applied.** Six had lost their place to this stage's edits, and those edits were moved. The seventh, M171 of `tools/flyDayChaseSweep.mjs`, had matched twice since stage 13b. Its text is repaired. It then stayed green: the line it breaks, the chase act's seed, has had a twin in the courtship act since 13b, and the chase gate was content with either. The gate now asks for the chase act's own line (89 checks, as before), and M171 is red.
  - **No other older gate was found with such a twin from this stage,** by a search of their quoted texts and patterns: none is met once in the four shared files before this stage and more often after it, but for one that is not used on those files. The older sweeps themselves were not run again;
- **stage 12b's gate pins the song's switch as the last of the day's controls.** The walk's switch now stands before it;
- **two gates of the vendored folders named `plume` until it was declared:** `vendoredLicences` and `importPosition`. It is now in `world/vendoredLicences.mjs`, `world/licenceBodies.mjs` and `world/orreryEjecta.mjs`.

**The gates:**
- **The pure gate** runs walks only in a plume made up there, on 11a's try-out seeds. The committed copy is hashed, and not unpacked. The runner's try-out runs end to end in a small engine of its own whose copy is the made-up one. The reader reads made-up files of the registered size. The command runs only on a scripted page.
  - Its first run passed 162 of 168. Five of the six misses were the gate's own expectations, and one was its clock, whose steps were not exact in binary. All were corrected in the gate. No module changed.
  - Planning the mutants showed gaps, and 6 checks were added before the sweep, with parts added to others: the maker's settings on a plume long enough for them to show; a walk's record, field by field; the view's following of each sample; the browser's own canvas; and a day with a tick of φ missing.
- **The page gate's 1o and 2n:** the first run passed 19 of 20. The miss was φ on try-out day 1, which was being graded (above). It passed 20 of 20 since. 2n's slowest page, the day on the card, was then split into two pages that run side by side.
- **The whole page gate,** in its parts, three at a time, in a copy of the final tree: **every check passed.** The parts hold 33 (`--base-only`), 20 (4b), 13 (5), 25 (6), 37 (8), 16 (10), 17 (12b), 19 (13b) and 20 (11b) checks. Section 1 is in two of them, and 2g in two. It took under 10 min, from 03:39:50 to 03:49:22 (computed).
- **The 19 older gates that read this note:** 18 passed with the counts they had before the stage. `flyDaySong` missed 1 of 143, the song's switch (above). All 19 pass since, with the same counts.
- **The vendored folders' 11 gates** were run before the stage and after it.
  - Six pass: `vendoredLicences`, `licenceBodies`, `provenanceRecord`, `licenceSweep`, `recordProvenance` and `importPosition`.
  - Five were red before it and still are: `copiedOutsideVendor`, `orreryEjecta`, `orrery` and `orreryAuthor`, with the same FAIL lines, and `orreryFleet`, on the same rows. Two of those rows now also name `plume`'s importers and the new size of `vendoredLicences`'s gate.

**The sweep:** 574 mutants, each applying once: 547 against the pure gate and 27 against the page gate's 1o and 2n.
- **No mutant makes a gate run a registered walk or day.** Those that could route a try-out to the registered seeds, walks or days are in the pure list alone, where every walk is in the made-up plume.
- **The first sweep** ran the pure list, then of 548, in four new tar copies of the engine, one part each, with the gate green unmutated in each first (174 of 174). It took 25 min. **535 were red and 13 stayed green.**
  - **11 were gaps in the gate,** and it was made stronger for each: an act whose end is not its ticks'; the view widening upwind of the source; a far sample passed over between two drawings; the showing's whole time, to the clock step; a module that is only passed on (`export … from`); a walk whose samples are not a whole number, with its ticks right for them; a walk said not found where its trial found the source; a try-out's flag and a page's errors, which stage 8's own day check also caught, in the same words (3); and PORT's own verdict beside the whole row's.
  - **2 changed nothing,** and are among those left out below. One of them, base64 pieces a byte short, was replaced by pieces half as long, which would lose bytes of a 2700-sample walk.
- **The second sweep** ran all of the pure list again, against the gate as committed (175 checks), in four new copies, the gate green unmutated in each first. **547 of 547 were red** (137, 137, 137 and 136). It took 22 min, from 00:53:41 to 01:16:03 (computed).
- **The page list's first run** was stopped by hand after 11 of its 27. 10 were red, and **P8 stayed green:** the walk act without its pace. The gate held that walk to 150 samples a second, and with two sweeps running, the page showed fewer than that unpaced. The gate now plays that walk at 5 times slower than the fly, 30 samples a second.
  - The gate was also split then, so that one of 2n's four pages can run alone, and each mutant names the page that must see it. That cut a mutant's time from about 100 s to 10 to 45.
- **All 27 ran again,** in two new copies, each part a copy uses green unmutated there first. **27 of 27 were red** (14 and 13). It took 12 min, from 03:27:06 to 03:38:58 (computed).
- **So all 574 are red against the gates as committed.** No module changed for any of them: every gap was in a gate.

**Left out of the sweep,** as no different on any real use (by reading the code):
- **partsOf's byte offset:** a walk's columns are slices, whose offset is 0;
- **the found flag in the runner's check of a walk against its trial:** the walk's samples already say it;
- **the 49 bytes a sample asked for beside their sha256** in the page file's walks 0 and 1;
- **the runner's "wx" flag:** a file that exists has already been refused;
- **the check that a walk's `found` is true or false:** the next condition on the same line holds it to one of the two, strictly;
- **the browser record's base64 made in pieces a byte short of 32,768:** no part of a walk's bytes is longer than 21,600;
- **sizes and sha256s copied from COPY** in place of the ones found, once each has been held to COPY's;
- **stage 8's clock put back for its own day check** in the reader: the three parts used do not read it;
- **clockOk6's length asked as "at least":** a seventh act has no name to match;
- **what no check reads:** line joins, the picture's smoothing quality, the path's opacity, the sizes of the dots.

**The note's gates** become 20 with this one (175 checks).

**For whoever ships this** (nothing below is needed for the runs):
- `"plume"` in `NON_GITHUB_UPSTREAM_AT_V4778` of `tools/ship/provenanceRecord-selfcheck.mjs`. That gate reads the baked `orrery.json`, so it must land with the bake;
- the bakes of `orrery.json` and `orrery-fleet.json`, and the lists in `world/orreryFleet.mjs` and `world/universeWire.mjs`. `orreryFleet` names `plume` beside the `male-cns` it already named before this stage;
- the gates that were already red before this stage stay red, for the same reasons but for `orreryFleet`'s: `copiedOutsideVendor`, `orrery`, `orreryAuthor`, `orreryEjecta`.

**Not checked by the build (beyond 20.6):**
- **the page gate's walks and days are try-outs.** Nothing there says how the registered ones will do;
- **the act's pictures** are checked for geometry on recording canvases (the pure gate), for ink and change in the page (2n), and by eye on a few samples of try-out walk 1;
- **the pace:** 2n checks that a walk played at 5 times slower than the fly is shown no faster than that, not that a walk at the fly's time keeps up on a slow machine;
- **the other walkers in the page act:** 2n plays the whole one and the one without its OFF. The other three are run by the command, not played;
- **the day on the card with both the walk and the song:** not played. Each was played there without the other;
- **the sweep's mutants** are one-line slips. A gate that catches them all can still miss others.

### 20.8 The registered read: on the page, the day's fly walks the measured plume as it does in node, from a 3.5 MB copy

**Said first:** before the read, these were seen:
- the try-out (20.7): its 10 walks were node's, its two days were node's days, and a sample's drawing was far inside D3-PLUME's bounds;
- each run's printed lines (how long, how many trials, walks and days, and no row), their times and loads, and the two files' bytes and sha256s.

Nothing else of the two files was seen. Between the build and the read, only the two records were committed.

**Done, in order:**
1. The build was committed (f10de8f16 to 6bf902a2d, then 20.7 at 707621109), with the 20 note gates green.
2. Node's run ran once, from 707621109, with nothing else running: `node tools/flyDayPlumeRun.mjs --registered --out brain/flyDay-stage11b.node.json`. It took 13 s, from 03:53:58 to 03:54:11 UTC. The 1-minute load was 0.84 before it and 0.88 after, on 4 cores.
   - The file is 4,311,022 bytes, sha256 85922dba…. It was committed unread (bef80ff38).
3. The page's run ran once, from bef80ff38, with nothing else running: `node tools/ship/flyDay.mjs --stage 11b --out brain/flyDay-stage11b-page.json`. It took 254 s, from 03:54:56 to 03:59:11 UTC, less than 20.5's 6 minutes. The load was 0.49 before it and 0.99 after.
   - The file is 7,613,316 bytes, sha256 b3c4350b…. It was committed unread (e7e8dd7b9).
4. The read ran once: `node tools/flyDayStage11bAgg.mjs brain/flyDay-stage11b.node.json brain/flyDay-stage11b-page.json`, the reader of f10de8f16 (about 1 s). It named no module whose file had changed since the runs.

**FILES HOLDS,** so the rows are weighed:
- the page's copy and node's are the committed one, by both sha256s;
- node's 2000 NO-ODOUR trials are 11a's, every field equal;
- both files are whole and in order, and neither is a try-out;
- 11a's record and stage 8's are the committed ones.

| row | result | forecast | Brier term |
|---|---|---|---|
| FILES | **HOLDS** | 96% | 0.0016 |
| COPY | **HOLDS.** By 3 min, of 2000 trials: FULL 1239 (PORT's bounds are 1180 and 1460), WIND-OFF 4 and ON×0 0 (at most 100 each), and OFF×0 1140, 99 fewer than FULL (at least 60) | 80% | 0.0400 |
| WALKS | **HOLDS.** 100 of the page's 100 walks were node's, bit for bit | 95% | 0.0025 |
| DAY | **HOLDS.** 10 of 10 days | 90% | 0.0100 |
| D3-PLUME | **HOLDS.** Over 32,210 samples, a sample's drawing, with its share of the computing, took 0.20 ms (median) and 0.30 ms (p95), against bounds of 6.67 and 13.3. The copy was ready in 92 ms, against 2000 | 88% | 0.0144 |
| IN-DAY (claim) | **SUPPORTED** | 60% | 0.1600 |

**The claim:** IN-DAY is SUPPORTED, because COPY, WALKS, DAY and D3-PLUME all hold. On this machine, the day's fly walks the measured plume on the page exactly as it does in node, from a copy of 3.5 MB. In that copy, the walker finds the source about as often as it did in the whole 2.5 GB file.

**The forecasts' score:** Brier **0.0381 over 6 terms**, from the reader's line. By code, from 20.4's forecasts and the verdicts: 0.2285 / 6 (computed).
- All six went the forecast's way. IN-DAY, the least sure of them, gave 0.1600 of the sum (70%, computed).
- 13b's score was 0.0385, 13a's 0.1094 and 11a's 0.0983.
- **The counts came near 20.4's:** it expected 1234 for FULL (SD 29), and 1239 came. It expected 93 for OFF×0's gain (SD 35), and 99 came.
- **The try-out came first** (20.7), and on its walks and days WALKS, DAY and D3-PLUME would have held. The forecasts were written before any 11b code (20.4) and were not changed.

**Reported** (from the reader's lines):
- **FULL in the copy against the whole plume,** on the same 2000 seeds:

| by | found in the copy | found in the whole plume (19.10) | trials that changed outcome | OFF×0's gain, copy and whole |
|---|---|---|---|---|
| 3 min | 1239 | 1214 | 579: 302 found it only in the copy, 277 only in the whole plume | 99 and 62 |
| 4 min | 1320 | 1319 | 553: 277 and 276 | 106 and 82 |

- **Walks 0 to 99,** by the whole walker: 67 find the source, after a median of 78.9 s of the fly's time (41.7 to 178.1).
- **The copy's loading,** 91.8 ms: fetched in 17.5, its sha256 in 5.4, unpacked in 55.7, its levels' sha256 in 13.2. It came from this machine's own server.
- **Each act's share of a day's time on the page,** unpaced, on average over the 10 days: the morning 2.86 s (17%), the walk 5.01 (29%), forage 2.94 (17%), the threat 3.99 (23%, the page's own key included), the chase 0.36 (2%), the evening 1.75 (10%), the portrait 0.26 (1%).
- **A shown sample's whole time,** with the page's own turn after it: 2.49 ms on average.
- **The days' largest differences from stage 8's node days,** where DAY allows 1e-9: φ 5.49e-10, the closest approach 5.33e-10, home 1.32e-11, `out` 1.82e-12, the offset 1.09e-12, the wobble 1.78e-13, the orient score 3.77e-15 and the chase's 9.95e-14. The two largest are the ones stage 8's own page had, without a walk (20.7).
- **The browser** was headless Chromium 159.0.8154.112 on 4 cores. WebGPU was present and not asked for.

**Looked at after the read** (by scratch scripts on the committed files, and in the page; no row reads these):
- **The copy against the whole plume,** paired by seed: by 3 min FULL found the source 25 times more in the copy, 1.3 points (95% interval −1.1 to 3.6). By 4 min it was 1 more, 0.1 points (−2.3 to 2.4). On the try-out seeds it was 32 fewer (20.1). So nothing here says the copy helps or harms the walker.
- **Why 29% of the trials changed outcome** (inference): the copy's smell differs a little from the whole plume's at every sample, and a small difference grows along a walk. The outcomes still go together: their correlation is 0.39, and 20.4 had assumed 0.4. With none, about 949 trials would have changed, not 579 (computed).
- **OFF×0's gain** was 5.0 points in the copy (95% 2.4 to 7.5) and 3.1 in the whole plume (0.5 to 5.7). The 37 trials between them have an SE of 29, so that is within chance. Nothing here says the copy blurs the gaps in the plume that OFF answers to.
- **Days 0 to 9:** the walk found the source on five of them (1, 5, 6, 8 and 9). With its walk, a day is 148 to 280 s of the fly's time, and without it 82 to 100. The walks take 60% of the ten days' ticks.
- **The 20 shown walks:** 14 found the source. Walk 4 did not, and ended 2.30 cm from it.
- **The long samples:** 5 of the 32,210 took over 6.67 ms (6.5 was the longest of the walks' first samples, where the views are set up). One was over 13.3 ms: walk 4's sample 625, at 25.9 ms. Nothing recorded says why.
- **A longer path does not slow the drawing** in any way that shows: a walk's first quarter and its last both took a median of 0.2 ms a sample. The page's clock steps 0.1 ms.
- **The page's file** is 1.6 MB over 20.5's estimate. The ten days' records are 5.29 MB of it, and the walks' 2.31.
- **The act played on the page:** walks 1 and 3, and day 1 with its walk and the song. The words were the records' (walk 1 found the source at sample 1168, walk 3 ended 34.7 cm from it), the pictures were looked at and showed nothing wrong, and there was no page error.

**What it adds to 19.10:** no biology. The walk up the plume is now in the day and on the page, and 19.10's result holds in a copy about 716 times smaller than the file (computed). By 3 min, a loss of more than 1.1 points is outside the 95% interval. So a later stage can use the copy in place of the file.

**Not checked:**
- **walks 20 to 99 on the page:** node ran them, and the page ran 0 to 19;
- **the copy's loading over a network:** the 2 s were kept with this machine as its own server. At 10 Mbit/s the fetch alone would take 2.8 s (computed);
- **a paced walk from start to end:** the registered walks were timed unpaced. The page gate plays one at 5 times slower than the fly, and stops it early (20.7);
- **other browsers and machines, a visible window, and a registered day with its walk on a real graphics card:** the times are one run of headless Chromium on this container;
- **why five samples ran long;**
- **other plumes and other winds:** this is one recording, at 10 cm/s;
- **all of 20.6's list:** the walker is still not a circuit, and the wind's direction is handed to it.

## 21. STAGE 12a REGISTRATION: the ear's wiring in the male CNS, against a female brain's (2026-12-23, written before any stage-12 code exists and before the weights it tests are fetched; Keith: "start hearing in 1 hour")

**Stage 12 is defined here, and this reading is mine.** As with stages 7 to 11, Keith can redirect it.

**Why it comes before 11b.**
- Section 19 put hearing after 11b. But 11a's registered run is waiting for the plume file, and 11b can only be registered after 11a's read.
- Asked whether to start registering stage 12 now or to plan stages 13 and 14 first, Keith said "start hearing in 1 hour".
- Section 20 stays 11b's, as 19 says, so this is section 21.

**Where things stand.**
- The model fly has no ears. The engine's "hear" option is a way of reading the GPU back sooner (FLY_ENGINE_VIEW_WIP section 28), not hearing.
- The chase act (section 11) has a second fly, the passer. It makes no sound.
- The Giant Fiber (DNp01) is the day's escape neuron, and every input it has in the day is visual.

**The split, as with stage 11.**
- **12a (this section):** the ear's first synapse, fetched from the male CNS and read in node. Is the male fly's ear wired the way Kim et al. 2020 found in a female brain?
- **12b:** the song in the day. The passer sings, the ear hears it, and the page plays it.
  - It needs 12a's circuit, so it is registered after 12a's read, as section 22, before any of its code.
  - It will also take up whether the ear can steer the chase toward the singer, as walking flies turn toward a song (Batchelor and Wilson 2019).

**The paper this rests on.** Kim et al. 2020 (J Comp Neurol 528:2068–2098; PMC7676477) traced the first auditory synapse on the right side of one female brain: 45 JO-A and 45 JO-B neurons of Johnston's organ (about half of each subgroup), 5 AMMC-B1 neurons and the Giant Fiber (GF).
- **The song relay:** the low-frequency JO-B neurons gave the AMMC-B1 neurons 587 synapses, from 21 of the 45. JO-A gave them 3, from 2.
- **The escape pathway:** the high-frequency JO-A neurons gave the GF 690 synapses, from 14 of the 45. JO-B gave it 251, from 24.
- These are Table 9's totals, read in the page's text by a fetching agent. The cell counts are that agent's count of the table's rows (21.1).

**The question.**
- Does the male CNS show the same split? It is a second animal, of the other sex, with both sides typed.
- Does each half of the song relay hear only its own side's ear? Recordings found that for the AMMC (Patella and Wilson 2018, as Batchelor and Wilson cite it).
- **Why it matters for the day:** if the male's ear feeds the GF as the female's does, a singing passer reaches the escape neuron. 12b must weigh that before the passer sings.

### 21.1 What was read and seen before this registration (said first)

- **Read through fetching agents** (pmc.ncbi.nlm.nih.gov only; the quotes are as the agents gave them):
  - **Batchelor and Wilson 2019** (J Exp Biol 222:jeb191213; PMC6381992), the whole text in two passes.
    - Tethered flies walked on a ball. A speaker 22 cm away played "10 pips at 225 Hz, with an inter-pip interval of 34 ms", at 1.25 mm/s peak particle velocity.
    - "sounds in the front hemifield elicited positive phonotaxis, whereas sounds in the back hemifield elicited negative phonotaxis." At 0°, 90° and 180° the turning was not consistent.
    - "When a sound is in the front hemifield, it is the contralateral antenna that vibrates more."
    - With one antenna's distal joint glued, "every fly steered away from the intact antenna". Their abstract: "the fly steers away from the antenna with the larger vibration amplitude".
    - "phonotaxis was similar in males and females."
    - "the AMMC is unresponsive to vibration of the contralateral antenna" (citing Patella and Wilson 2018); the wedge is "driven by both ipsilateral and contralateral antennae".
    - "Data and analysis routines are available upon request."
  - **Kim et al. 2020** (PMC7676477), the author manuscript: word for word up to Methods 2.7, and Table 9; the rest only as the fetching tool's summary.
    - "We reconstructed neurons located on the right side of the brain." "We traced 45 JO-A and 45 JO-B neurons." "We traced 5 AMMC-B1 neurons." The GF was one neuron, traced by others.
    - The abstract: "low-frequency tuned Johnston's organ (JO)-B neurons and high-frequency tuned JO-A neurons".
    - Table 9's totals: JO-A onto the GF 690, JO-B onto the GF 251, JO-A onto AMMC-B1 3, and JO-B onto AMMC-B1 587 (140, 119, 107, 84 and 137 onto the five).
    - "We did not attempt to identify electrical synapses (gap junctions)".
    - From the summary only, not checked word for word: "no synapses between JO-A and JO-B neurons were observed"; "the AMMC-B1 and GF neurons had no synaptic output to JO neurons"; "8.6% of type-1 JO-A neuron output synapses were connected to the GF neuron"; and the data are "available from the corresponding author upon request".
    - A second agent could not open the PDF (it got a placeholder page). It read Table 9 again in the HTML and found the same four totals.
  - **Zhou et al. 2015** (eLife 4:e08477; PMC4575990), word for word up to Figure 5's legends; the rest only as a summary.
    - "the aPN1-vPN1-pC1 pathway as a labeled line for the processing and transformation of courtship song in males".
    - "vPN1 neurons likely target dsx+ pC1 neurons directly." In their response to review: "our data do not prove that aPN1-vPN1-pC1 neurons are mono-synaptically connected".
    - Males' chaining was highest at a 35 ms inter-pulse interval.
  - **Yamada et al. 2018** (J Neurosci 38:4329; PMC6596007), from Kim's lab: one sentence of the Introduction, "second-order AMMC-B1 (also known as aPN1) neurons".
  - Web searches' summaries of these papers.
- **The release's annotation table.** `body-annotations-male-cns-v1.0-minconf-0.5.feather` was fetched from the bucket into scratch, and its sha256 is PROVENANCE.md's. I read its column names, and the types whose names or synonyms match the ear's, with counts by side. Nothing else.
  - **JO-A:** JO-A1 8, JO-A2 13, JO-A3 2, JO-A4 3 and JO-A-unclear 24. That is 50 cells, 18 with a left root and 32 with a right.
  - **JO-B:** JO-B1_a 17, JO-B1_b 12, JO-B1_c 10, JO-B2 9, JO-B3 12, JO-B4_a 3, JO-B4_b 12 and JO-B-unclear 13. That is 88 cells, 59 left and 29 right.
  - **All JO bodies** (subgroups A to F, mz and unclear): 348 left and 324 right, every one "RT Hard to trace". None has a soma side, and all enter by the antennal nerve.
  - **The song relay:** no type is named AMMC-B1. The synonyms give "Vaughan 2014: aPN1" to four types: CB1078 (3 left, 3 right), CB1542 (1 right), SAD051_a (3 left, 1 right) and SAD051_b (3 left, 3 right). That is 17 cells, 9 left and 8 right.
  - **The GF:** DNp01, one on each side. **DNa02:** one on each side.
  - **Also named:** AMMC-A1 (3 and 3); vPN1, as "Zhou 2015: vPN1": AVLP761m, AVLP762m and AVLP763m; the pC1 types (pC1_10a onward); pC2l and pC2m types; aLN(al) (CB2380); and AMMC001 to AMMC038.
- **`vendor/male-cns/giant-fiber-input-signs.json`** already holds every typed input of the two GFs, made from the same three tables (its sha256s are PROVENANCE.md's). So any JO lines in it are data this stage tests.
  - I read only its layout: its keys, its tables' names and sha256, its two GFs (10001 on the right, 10010 on the left), and the fields of an entry that is not a JO's. That entry was LC4's: 6362 synapses onto the two, from 126 cells.
  - Nothing else in it was read. Earlier sessions made it, and what they saw of its JO inputs is not in my context.
- **Not opened:** the weights table and the neurotransmitter table.
- **No stage-12 code exists.**

### 21.2 Fixed choices

**The fetch** (new, and recorded in PROVENANCE.md as the earlier ones were):
- **The tables:** from the release bucket, the files and sha256 that PROVENANCE.md records, the ones stage 7 used:
  - the annotations (2177e246…);
  - the significant-only weights (`connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather`, 5c536423…);
  - the neurotransmitters (`body-neurotransmitters-male-cns-v1.0.feather`, 95c92892…).
- **The cells,** with every connection among them:
  - **JO:** every body whose type begins "JO-". JO-A is the types beginning "JO-A", and JO-B those beginning "JO-B" (21.1's thirteen types);
  - **the song relay:** CB1078, CB1542, SAD051_a and SAD051_b. They are the release's aPN1, standing in for Kim's AMMC-B1 on Yamada et al.'s "also known as";
  - **the GF:** DNp01;
  - **for the predicted and reported lines:** AMMC-A1; vPN1 (AVLP761m, AVLP762m and AVLP763m); every type beginning "pC1_"; and DNa02, the chase's steering neuron.
- **The tool:** a new `tools/maleCnsEarExtract.py`, after `tools/maleCnsFlatExtract.py`. It also takes types by prefix, and it keeps each body's rootSide and predicted transmitter.
- **The output:** `vendor/male-cns/ear-circuit.json`. The fetch runs twice, and the two must give the same bytes but for `fetchedAt`.
- **When:** after the stage-12a code is built and gated on made-up tables. It is committed unread, and nothing reads it before the reader.

**The sides.** A JO body's side is its rootSide, and any other cell's is its somaSide. A cell with neither, or with "M", counts in the pooled rows and is left out of the side rows.

**The counts.**
- Synapses are the weights table's weights, summed over a group's cells. The GF is both DNp01s and the song relay is all 17 cells, unless a row names a side.
- **Per cell** means a group's synapses divided by its number of typed cells: 50 for JO-A and 88 for JO-B (21.1), counting every cell whether or not it makes the synapse. Kim's per-cell numbers divide by the 45 traced in each subgroup.

### 21.3 Rows

| row | what | rule |
|---|---|---|
| **FETCH** (integrity) | The three tables' sha256 against PROVENANCE.md's. The fetch run twice. Every named type has a cell, and JO-A, JO-B and the song relay have 50, 88 and 17 (21.1). For each JO type, its synapses onto each DNp01 against `giant-fiber-input-signs.json`'s `perGiantFiber`, where a type absent there must give none; the two DNp01s are that file's | All hold, or nothing is weighed |
| **RELAY** | Per cell, JO-B's synapses onto the song relay against JO-A's | JO-B's ≥ 10 × JO-A's, and above 0 (Kim: 13.04 against 0.067, 196 to 1) |
| **ESCAPE** | Per cell, JO-A's synapses onto the GF against JO-B's | JO-A's ≥ 1.5 × JO-B's, and above 0 (Kim: 15.33 against 5.58, 2.75 to 1) |
| **B-SPLIT** | JO-B's synapses onto the song relay against onto the GF | The relay's ≥ the GF's, and above 0 (Kim: 587 against 251) |
| **IPSI** | On each side, the share of the song relay's synapses from JO-A and JO-B that come from its own side's JO | ≥ 95% on both sides; a side with none misses |
| A-SPLIT | JO-A's synapses onto the GF against onto the song relay | Predicted: the GF's ≥ 10 × the relay's (Kim: 690 against 3) |
| NO-FEEDBACK | Synapses from the song relay and the GF onto JO-A and JO-B | Predicted: at most 5 in all (Kim: none) |
| NO-AB | Synapses between JO-A and JO-B, either way | Predicted: at most 5 in all (Kim: none) |
| GF-IPSI | Each GF's share of its synapses from JO-A and JO-B that come from its own side | Predicted: ≥ 95% for both |
| A1 | AMMC-A1's share of its synapses from JO-A and JO-B that come from JO-A | Predicted: ≥ 50%, with the input above 0 |
| ZHOU | The song relay onto vPN1, and vPN1 onto the pC1 types, both pooled | Predicted: at least 10 synapses each |
| reported | each row's numbers on each side; Kim's own form of RELAY and ESCAPE, each target's input shares (Kim: 99.5% and 73.3%); how many cells make each connection; the other JO subgroups onto the song relay and the GF; anything onto DNa02 from these cells; each type's predicted transmitter | - |

**The verdict:**
- **SUPPORTED** (the male's ear makes the female's split): FETCH holds, and RELAY, ESCAPE, B-SPLIT and IPSI all hold.
- **NOT SUPPORTED:** FETCH holds, and any of the four misses.
- If FETCH misses, nothing is weighed.
- The predicted rows are scored, but the verdict does not use them.

**What each miss would say:**
- **RELAY:** the release's aPN1 does not take its ear input from JO-B as Kim's AMMC-B1 did. Either the male differs, or aPN1 is not AMMC-B1 cell for cell: the stand-in rests on one sentence.
- **ESCAPE:** a typed cell at a time, the male's JO-A does not favour the GF over JO-B by even half of Kim's margin. It is another animal and sex, and the release types JO-A and JO-B unevenly from side to side.
- **B-SPLIT:** the male's JO-B gives the GF at least as many synapses as the song relay. A song would reach the escape neuron about as strongly as the relay.
- **IPSI:** the song relay takes JO input from both ears directly, unlike the recordings of the AMMC.

### 21.4 Forecasts (written now, before any stage-12 code and before the fetch)

| row | forecast | why |
|---|---|---|
| FETCH | 92% | The route reproduced Neuprint circuits exactly before. New here: types by prefix, the rootSide, and the cross-check against a file made from the same tables |
| RELAY | 80% | Kim's margin is about 200 to 1 a cell. The risk is the stand-in |
| ESCAPE | 60% | Kim's margin is 2.75 to 1, and the bar is 1.5. The release types JO-A and JO-B unevenly (18 and 59 on the left, 32 and 29 on the right) |
| B-SPLIT | 75% | Kim's 2.3 to 1 came from 5 AMMC-B1 cells; the male's relay has 17 over both sides |
| IPSI | 80% | As I understand them (not read here), JO axons end in their own side's AMMC. A relay cell whose soma lies across from its dendrites would count against it |
| A-SPLIT | 70% | Kim's 230 to 1, and the stand-in again |
| NO-FEEDBACK | 85% | Kim saw none, by the summary |
| NO-AB | 75% | Kim saw none, by the summary. But JO axons have postsynaptic sites, and the male's types may mix |
| GF-IPSI | 85% | An inference: the GF's dendrites lie on its own soma's side |
| A1 | 60% | An inference from the name: zone A of the AMMC is where JO-A ends |
| ZHOU | 45% | Zhou's authors: "our data do not prove that aPN1-vPN1-pC1 neurons are mono-synaptically connected" |
| SUPPORTED | 37% | 0.80 × 0.60 × 0.90 × 0.85: B-SPLIT given RELAY, and IPSI given the rest |

### 21.5 The build (after this commit), the fetch, the read, the cost

- **New:**
  - `tools/maleCnsEarExtract.py`: the fetch's tool (21.2). It downloads nothing: the tables are fetched by hand and checked by sha256, as before;
  - `brain/flyEar.mjs`: the constants (`EAR`: the types, Kim's numbers, the bounds), the groups and sides, the counts, the rows, the verdict and the Brier score;
  - `tools/flyDayStage12aAgg.mjs <circuit> <record>`: the reader, committed before the fetch;
  - `tools/ship/flyEar-selfcheck.mjs`: the pure gate, on made-up tables that pyarrow writes, never the release's;
  - `tools/flyEarSweep.mjs`: its mutation sweep.
- **Then the fetch:** the three tables into scratch, checked by sha256, and the tool run twice. The circuit, its record `brain/flyDay-stage12a.fetch.json` and its PROVENANCE.md entry are committed unread.
- **Then the read:** `node tools/flyDayStage12aAgg.mjs vendor/male-cns/ear-circuit.json brain/flyDay-stage12a.fetch.json`, once, reported as 21.8.
- **Estimated cost:** about 0.56 GB from the bucket; a few minutes an extract (the weights are 25 million rows); the sweep under an hour.

### 21.6 NOT CHECKED (planned)

- whether the release's aPN1 types are Kim's AMMC-B1 cell for cell: the stand-in rests on Yamada et al.'s one sentence;
- the JO cells the release types "unclear" (102), and the other subgroups (C to F, and mz): only reported;
- electrical synapses. The EM shows chemical synapses only, and Kim et al. cite Pézier et al. 2014 for mixed synapses from JO-A onto the GF;
- what the ear hears: JO-A's and JO-B's tuning, and any sound. 12a plays none;
- whether the significant-only table drops weak synapses that Kim counted;
- Kim's numbers beyond Table 9 as the agents read it, and FlyWire's numbers from the same female brain;
- where the two ears meet (the wedge, by Batchelor and Wilson), and the ear's reach to the steering neurons: 12b;
- the song in the day, the page, and turning toward the singer: 12b.

### 21.7 The build, and what was settled before the fetch (said first)

**Built** (after 21's commit, a6d049ed7, and before any table but the annotations was fetched):
- `tools/maleCnsEarExtract.py`: the fetch's tool, after `tools/maleCnsFlatExtract.py` (left as it is). It takes types by prefix as well as by name, keeps each body's rootSide and statusLabel, and joins the transmitter table. It stops, writing nothing, when a selector takes no cell or a body is in the annotations twice. It prints how many cells each selector took and the edge and row counts, no weight.
- `brain/flyEar.mjs`: `EAR` (21's choices), the sides and groups, the counts, the rows, the verdict, the Brier score and FETCH.
- `tools/flyDayStage12aAgg.mjs`: the reader, as 21.5 has it (`<circuit> <record>`). It reads `giant-fiber-input-signs.json` from its place, for FETCH's cross-check only.
- `tools/flyEarFetch.mjs`: **new, not in 21.5's list.** It runs the fetch as stage 7's `tools/flyDayDirectionFetch.mjs` did:
  1. it hashes the three tables and stops unless all three are PROVENANCE.md's;
  2. it runs the extract twice and stops unless the two agree but for `fetchedAt`;
  3. it copies the first extract to `vendor/male-cns/ear-circuit.json` and writes the record `brain/flyDay-stage12a.fetch.json`.
  21.5 said the tool runs twice but named nothing to run it.
- `tools/ship/flyEar-selfcheck.mjs`: the gate. `tools/flyEarSweep.mjs`: its mutation sweep.

**Added to FETCH, before the fetch** (each makes FETCH stricter; 21.3's checks are all still there):
- each table's file name is checked as well as its sha256;
- all the weights' rows were read: 25,568,639, stage 7's count, already in `brain/flyDayDirection.mjs`;
- the record is stage 12a's (its round and section);
- the committed circuit is the extracts' circuit (its sha256 without `fetchedAt`);
- the circuit's cells are 21.2's selectors: the two prefixes and the ten types, in order;
- `giant-fiber-input-signs.json` was made from the same three tables (its sha256s are PROVENANCE.md's);
- every JO type listed in that file is in the circuit. 21.3 asked only that a type absent from the file give no synapses; this asks the reverse too.

So FETCH has 14 checks.

**Settled now, where 21 did not say** (each choice was made before any weight was read):
- **Per cell** is computed by cross-multiplying whole numbers: RELAY holds iff JO-B's synapses × 50 ≥ 10 × JO-A's × 88, and above 0, so a tie is a tie. The 50 and 88 are the circuit's own counts, and FETCH requires them.
- **Sides:** a JO body's side is its rootSide, any other cell's its somaSide. Only "L" and "R" count; "M", anything else or none is no side. IPSI and GF-IPSI count only JO-A and JO-B cells with a side, in both the own-side and cross-side counts. A cell with none counts in the pooled rows only (21.2).
- **A-SPLIT** has no "and above 0", as registered. If JO-A gave neither target any synapse, it would come (0 ≥ 0).
- **GF-IPSI:** a GF with no side, or with no input from JO-A or JO-B cells that have a side, does not come. This is the same as IPSI's "a side with none misses".
- **NO-FEEDBACK** counts the relay's and the GF's synapses onto JO-A and JO-B only, as 21.3 words it. Synapses onto the other JO subgroups are not counted.
- **A1 and ZHOU** pool both sides and every cell of their types.
- **The Brier score** follows 19's reader:
  - FETCH held: FETCH, the ten rows and SUPPORTED, 12 terms;
  - FETCH missed: FETCH's term alone.
- **The reader also reports:** on each side, that side's JO-A and JO-B onto that side's relay and GF, per cell, and whether RELAY's, ESCAPE's and B-SPLIT's rules would hold there; the relay by type and by cell; the other JO subgroups by type; everything onto DNa02 by group; the transmitters by group; the circuit's size.

**The gate** (`tools/ship/flyEar-selfcheck.mjs`): 108 checks, about 5 s.
- **EAR:** against values written in the gate again, and against the note's 21.1 counts, 21.3 rules, 21.4 forecasts and Kim numbers, and PROVENANCE.md's sha256.
- **Groups and sides:** the side rule, including misleading somaSides on JO cells and rootSides on others, and every group by its types.
- **Rows and verdict:** every row at its bound and just past it; each row reading only its own numbers; every verdict; the Brier score.
- **FETCH:** 33 changes, each making FETCH miss by the checks it should break and those alone (one check for 32 of them, two for the last: the circuit and the file with one GF each).
- **The reader:** nine made-up worlds, and one where FETCH misses. The nine: all hold; RELAY, ESCAPE, B-SPLIT or IPSI missing; five predicted rows not coming; and three at the edges of the ratio and the per-side lines (JO-A giving the relay nothing; a side whose JO-B gives its own side nothing; a side under RELAY's bound by its own cells while the pooled row holds). In every world, the weighed rows' lines and each side's line are checked against the gate's own arithmetic, and in the first world every line.
- **The extract:** `python3 -I` on Feather tables that pyarrow writes in the gate, with the weights in batches of 7 rows. Checked: every field; the edges, sorted, none with an untaken cell; every refusal.
- **End to end:** copies of the fetch, the extract and the reader in a temporary directory. The copy of `flyEar.mjs` has EAR's sha256 set to the made-up tables'. The run:
  - the fetch runs and writes the circuit and the record there;
  - the reader reads them, its lines matching the gate's from THE CELLS on;
  - the fetch refuses the real sha256, a missing table, two extracts that differ and an extract that fails.
- **The made-up world:** 186 cells, of which the fetch takes 173, and 208 weight rows. Only the two GF bodyIds (10001 and 10010) come from the release, from `giant-fiber-input-signs.json`'s layout as 21.1 says.
- **Never read:** nothing in the gate reads the release's tables, `ear-circuit.json` or `giant-fiber-input-signs.json`.

**The sweep** (`tools/flyEarSweep.mjs`): 174 mutants across the five files, each one exact replacement, run in two copies of the engine with the gate green unmutated first.
- **The first run, of 172, left 4 green:**
  - three in the reader: the ratio's "against none" and two of the per-side rules. No world of the gate's reached those cases. The gate gained the three edge worlds above and the every-world check of the weighed and per-side lines;
  - one equivalent, in the extract: `not isinstance(t, str)` against `t is None`. The type column is a string column, so a cell's type is a string or none and the two tests are one. It was replaced by a mutant that takes an untyped cell as JO.
- **Two mutants were added** for the per-side guards that the new worlds reach (RELAY's and ESCAPE's "above 0" on a side).
- **The rerun:** 174 of 174 red (87 and 87, one part in each copy), none green, none failing to apply, none stalled. The gate was green unmutated in each copy (108 of 108). The six mutants that are new or replaced each fail on the check meant for it.

**Seen in building:** nothing from the release beyond 21.1. No weight was read. The only numbers from the release in the code are 21.1's counts, the two GF bodyIds, the tables' names and sha256 (PROVENANCE.md's) and stage 7's row count.

**The note's gates are now 14:** the thirteen, and `flyEar-selfcheck.mjs`, which reads section 21.

**Next:** the fetch.
1. Fetch the weights and transmitter tables, each into its own new directory in scratch, and check each sha256 against PROVENANCE.md's. The annotations table fetched for 21.1 is reused.
2. Link the three into one new directory.
3. Run `node tools/flyEarFetch.mjs --tables <dir>` with nothing else running.
4. Commit the circuit, the record and a PROVENANCE.md entry unread.
5. Read once with `node tools/flyDayStage12aAgg.mjs vendor/male-cns/ear-circuit.json brain/flyDay-stage12a.fetch.json`, as 21.8.

### 21.8 The registered read: NOT WEIGHED (FETCH missed on the song relay's count of cells)

**Done, in order:**
1. The build was committed (1d655271a).
2. The weights and transmitter tables were fetched into new directories, and each sha256 and byte count was checked against PROVENANCE.md's. All three tables matched, the annotations included.
3. `node tools/flyEarFetch.mjs --tables <dir>` ran with nothing else running (6 s). The two extracts were the same but for `fetchedAt`.
4. The circuit, the record and the PROVENANCE.md entry were committed unread (ec55c54cf).
5. The registered read ran once: `node tools/flyDayStage12aAgg.mjs vendor/male-cns/ear-circuit.json brain/flyDay-stage12a.fetch.json`.

**Seen before the read:** the extract's own line. It gave the cells by selector: 865 neurons (JO- 672, pC1_ 148, CB1078 8, CB1542 2, SAD051_a 7, SAD051_b 7, DNp01 2, AMMC-A1 6, AVLP761m 4, AVLP762m 5, AVLP763m 2, DNa02 2) and 10,483 edges among them, of 25,568,639 rows read. The four relay types sum to 24 cells there, not 17. So FETCH's count was seen to miss before the read.

**The reader's output, whole:**

```
[flyDayStage12aAgg] stage 12a (section 21): vendor/male-cns/ear-circuit.json, brain/flyDay-stage12a.fetch.json, vendor/male-cns/giant-fiber-input-signs.json
FETCH (integrity) MISSES
  held   the circuit's annotations table is PROVENANCE.md's (body-annotations-male-cns-v1.0-minconf-0.5.feather, 2177e246113e...)
  held   the circuit's weights table is PROVENANCE.md's, all its rows read (connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather, 5c536423a62a... (25568639 rows))
  held   the circuit's neurotransmitters table is PROVENANCE.md's (body-neurotransmitters-male-cns-v1.0.feather, 95c928922066...)
  held   the fetch hashed the same three tables (2177e246113e, 5c536423a62a, 95c928922066)
  held   the record is stage 12a's fetch (fly-day-stage12a, section 21)
  held   the extract ran twice and gave the same circuit but for fetchedAt (78a518f641fe | 78a518f641fe)
  held   the committed circuit is that circuit (78a518f641fe)
  held   its cells are 21.2's: the types beginning JO- or pC1_, and the ten types (["JO-","pC1_"] ["CB1078","CB1542","SAD051_a","SAD051_b","DNp01","AMMC-A1","AVLP761m","AVLP762m","AVLP763m","DNa02"])
  held   every named type has a cell
  MISSED JO-A, JO-B and the song relay have 50, 88 and 17 cells (21.1) (50, 88, 24)
  held   giant-fiber-input-signs.json was made from the same three tables
  held   the two DNp01s are giant-fiber-input-signs.json's (10001, 10010 and 10001, 10010)
  held   each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's (a type absent there gives none) (34 JO types)
  held   every JO type there is in the circuit
VERDICT: NOT WEIGHED (FETCH missed)
BRIER over 1 (FETCH missed: nothing else is weighed): 0.8464 (FETCH 0.92 -> 0)
```

**The verdict, as registered: NOT WEIGHED.** FETCH missed on one check of its fourteen: the song relay has 24 cells, not 17. The other thirteen held:
- the three tables are PROVENANCE.md's, and all the weights' rows were read;
- the two extracts agree, and the committed circuit is theirs;
- the cells are 21.2's selectors, and every named type has a cell;
- the GF file was made from the same tables, its two DNp01s are the circuit's, all 34 JO types' synapses onto each DNp01 are the file's, and every JO type in the file is in the circuit.

So none of the ten rows is weighed or reported, and no synapse count was printed. **The Brier score:** 0.8464 over one term (FETCH 0.92 -> 0), as 21.7 settled.

**Why the count missed (read after the registered read, from the annotations alone).** A scratch script, not committed, read the annotations' bodyId, type, somaSide and synonyms for the four relay types. No weight was read. Of the 24 cells:

| type | cells | carrying "Vaughan 2014: aPN1" (L, R) | carrying only "Cachero 2010: aDT-e" (L, R) |
|---|---|---|---|
| CB1078 | 8 | 6 (3, 3) | 2 (1, 1) |
| CB1542 | 2 | 1 (0, 1) | 1 (1, 0) |
| SAD051_a | 7 | 4 (3, 1) | 3 (1, 2) |
| SAD051_b | 7 | 6 (3, 3) | 1 (1, 0) |
| **all** | **24** | **17 (9, 8)** | **7 (4, 3)** |

21.1's counts ("CB1078 (3 left, 3 right) ... That is 17 cells, 9 left and 8 right") are exactly the cells carrying the aPN1 synonym. 21.1's script counted the synonym hits, and I wrote them down as the types' cells. So 21 contradicted itself:
- 21.2 names the song relay as the four types (24 cells);
- 21.2's "the song relay is all 17 cells", 21.1's count and FETCH's 17 are only the cells labelled aPN1.

FETCH caught the contradiction, as it is meant to. The error was mine, in the registration, not in the fetch.

**What this leaves (inferences, not checked):**
- The data is still unweighed: no synapse count of the circuit has been printed, summed or seen.
- A new registration could weigh it. "Keith" decides whether to make one, and how; nothing is registered here. It would need to choose the song relay:
  - **(a) the four types' 24 cells**, as 21.2 names them. Only FETCH's count changes, to 24. The circuit already committed holds them.
  - **(b) the 17 cells labelled aPN1.** The circuit does not carry the synonyms, so the extract would have to keep that column, and the fetch would be run again.
  - **(c) one of the two weighed, the other reported.**
- A new registration would also break this note's rule that the data is read once, by a second read. The first read printed only FETCH's checks, so in substance nothing tested has been read. But that is the letter of the rule, and the choice is "Keith"'s.

**NOT CHECKED (21.8):**
- every row of 21.3: nothing was weighed;
- whether the 7 cells without the aPN1 label are aPN1 by shape or by wiring (a question for the release's typing, or for Vaughan et al. 2014);
- whether 21.1's other counts were the types' own: JO-A's 50 and JO-B's 88 held here, and the extract's JO- count (672) is not one 21.1 gave;
- whether the other types 21.1 took from synonyms are whole: AMMC-A1's 6 in the extract's line match 21.1's "3 and 3" (and the GF's and DNa02's 2 match), but 21.1 named the vPN1 and pC1 types without counting them, so nothing checks those.

### 21.9 RE-REGISTRATION: the song relay as its four types' 24 cells (2026-12-23, written after 21.8 and before any code for it; no synapse count of the circuit has been read; Keith: "Use all 24 cells")

**Seen before this re-registration (said first):** what 21.8 lists, and nothing more:
- the extract's own line (its cells by selector, its edge count);
- the registered read's output, quoted whole in 21.8: FETCH's fourteen checks (the tables' hashes, the counts 50, 88 and 24, the 34 JO types, the two GF bodyIds), the verdict and the Brier score;
- from the annotations alone, the 24 relay cells' types, soma sides and synonyms (21.8's table).

No synapse count, sum or weight of the circuit has been printed or read.

**The choice ("Keith"'s):** the song relay is every cell of CB1078, CB1542, SAD051_a and SAD051_b, as 21.2 names them. That is 24 cells, 13 left and 11 right: CB1078 8, CB1542 2, SAD051_a 7 and SAD051_b 7. Of them, 17 carry the synonym "Vaughan 2014: aPN1" and 7 carry only "Cachero 2010: aDT-e" (21.8). Where 21.2 says "the song relay is all 17 cells", read "all 24 cells".

**What changes:**
- **FETCH becomes FETCH′:** the same fourteen checks, with the song relay's count 24.
- **FETCH′ is neither forecast nor scored.** It reads the same committed files as 21.8, where its thirteen other checks held and the count was seen to be 24. Its outcome is known before this registration.
- **The Brier score:** the ten rows and SUPPORTED, eleven terms, with 21.4's forecasts. If FETCH′ missed, nothing would be weighed and there would be no score.
- **The verdict:** as 21.3, with FETCH′ for FETCH:
  - SUPPORTED iff FETCH′ holds and RELAY, ESCAPE, B-SPLIT and IPSI all hold;
  - NOT SUPPORTED if FETCH′ holds and any of the four misses;
  - NOT WEIGHED if FETCH′ misses.

**What does not change:**
- **The circuit and its record:** the same files, committed unread at ec55c54cf (sha256 `ef3fe637…` and `bdd920c1…`).
- **Every row of 21.3:** its rule, its bound, its kind. Every choice of 21.2 and 21.7 stands but the count and 21.7's Brier rule.
- **21.4's forecasts:** they were written for a relay of 17 cells, and they stand and are scored as written (the 11.7 precedent). No forecast is made or changed after the fetch.
- **What the 7 more cells can do**, from the rules alone (no data):
  - they can only add synapses onto the relay and from it, so they can only help B-SPLIT and ZHOU, and only hurt A-SPLIT and NO-FEEDBACK;
  - they can move RELAY and IPSI either way;
  - they cannot touch ESCAPE, NO-AB, GF-IPSI or A1.
- **The reader and its command:** the same, `node tools/flyDayStage12aAgg.mjs vendor/male-cns/ear-circuit.json brain/flyDay-stage12a.fetch.json`. It reads EAR, whose count and Brier rule change.

**The second read.** It breaks the letter of this note's rule that data is read once: the read below is the circuit's second. The first printed only FETCH's checks (21.8 quotes it whole), so nothing that a row tests has been read. "Keith" chose it.

**The build (after this commit):**
- `brain/flyEar.mjs`: EAR's relay count 24; FETCH's count check naming 21.9; the Brier score without FETCH; the registration recording 21.9.
- `tools/flyDayStage12aAgg.mjs`: the Brier line's words.
- `tools/ship/flyEar-selfcheck.mjs`: the made-up world's relay as 24 cells (8, 2, 7 and 7); the new count, Brier rule and 21.9's words.
- `tools/flyEarSweep.mjs`: its mutants for the lines that change.
- Then the gate, the sweep and the 14 note gates; 21.10, the build, said first; and the read, once more, as 21.11.

**NOT CHECKED (21.9, planned):**
- the 17 labelled cells against the 7: the circuit carries no synonyms, and the 24 are weighed together;
- whether the 7 are aPN1 by shape or by wiring;
- everything 21.6 lists.

### 21.10 The build of 21.9 (said first)

**Built after 21.9's commit (f86c0ee7a) and before the second read:**
- **`brain/flyEar.mjs`:**
  - EAR records the amendment (`amendedIn` "21.9", `amendedAt` "f86c0ee7a") and the song relay's count, 24;
  - FETCH's count check is named "JO-A, JO-B and the song relay have 50, 88 and 24 cells (21.1; 21.9)";
  - the Brier score is over the ten rows and SUPPORTED (11 terms), with no score when FETCH misses;
  - EAR keeps 21.4's forecast for FETCH (0.92), unused, so that the gate still checks EAR's forecasts against 21.4's table.
- **`tools/flyDayStage12aAgg.mjs`:** its head line names the amendment ("as 21.9 amends it"). Its Brier line says that FETCH is not forecast, or that there is no score.
- **`tools/ship/flyEar-selfcheck.mjs`:** 109 checks, about 4 s.
  - **The made-up world's relay is 24 cells:** CB1078 8, CB1542 2, SAD051_a 7 and SAD051_b 7; 12 left, 11 right and 1 with no side. The 7 new cells are made last and given no synapse. So the world's synapses are 21.7's: 202 edges among the 180 cells taken (of 193), of 208 rows.
  - **New:** 21.9's words are checked in the note (its heading and "Keith"'s words, the 24 cells by side and type, FETCH not forecast, the eleven-term Brier score).
  - **Changed:** the counts; the Brier score (all came: 1.3594 / 11; none when FETCH misses); the reader's head and Brier lines; the counts that the world's cells give.
  - **One slip, caught by the gate before the sweep:** the gate also spelled out the cells by selector in its check of the extract's printed line, and the patch missed it. The gate's first run after the patch failed that check alone (108 of 109). I then changed it to the 24-cell relay's counts.
- **`tools/flyEarSweep.mjs`:** 183 mutants.
  - **Changed for 21.9:** the count's mutants (24 against 49, 89, the old 17, and 23); the Brier score's (FETCH's term put back when FETCH held, and when it missed; a score of 0 for none; the squares; the denominator); the reader's Brier lines and its head.
  - **New:** the amendment's two constants, and FETCH's count check under its old name.
  - **The run:** 183 of 183 red (92 and 91, one part in each of two fresh copies of the engine): none green, none failing to apply, none stalled. The gate was green unmutated in each copy (109 of 109). The mutants new or changed for 21.9 each failed on the check meant for it.

**Seen in building:** nothing of the circuit or the weights. The build used 21.8's and 21.9's counts only.

**The note's 14 gates** passed before this commit.

**Next:** the second read, with nothing else running, reported as 21.11.

### 21.11 The second read, as 21.9 amends 21: NOT SUPPORTED. The song relay is JO-B's, as in the female; the GF's ear input is JO-B's too, unlike hers

**Done, in order:**
1. The build was committed (c195cec28), with the 14 gates green.
2. The circuit and its record were checked unchanged since ec55c54cf (sha256 `ef3fe637…` and `bdd920c1…`), with nothing else running.
3. The read ran once more: `node tools/flyDayStage12aAgg.mjs vendor/male-cns/ear-circuit.json brain/flyDay-stage12a.fetch.json`.

**The reader's output, whole:**

```
[flyDayStage12aAgg] stage 12a (section 21, as 21.9 amends it): vendor/male-cns/ear-circuit.json, brain/flyDay-stage12a.fetch.json, vendor/male-cns/giant-fiber-input-signs.json
FETCH (integrity) HOLDS
  held   the circuit's annotations table is PROVENANCE.md's (body-annotations-male-cns-v1.0-minconf-0.5.feather, 2177e246113e...)
  held   the circuit's weights table is PROVENANCE.md's, all its rows read (connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather, 5c536423a62a... (25568639 rows))
  held   the circuit's neurotransmitters table is PROVENANCE.md's (body-neurotransmitters-male-cns-v1.0.feather, 95c928922066...)
  held   the fetch hashed the same three tables (2177e246113e, 5c536423a62a, 95c928922066)
  held   the record is stage 12a's fetch (fly-day-stage12a, section 21)
  held   the extract ran twice and gave the same circuit but for fetchedAt (78a518f641fe | 78a518f641fe)
  held   the committed circuit is that circuit (78a518f641fe)
  held   its cells are 21.2's: the types beginning JO- or pC1_, and the ten types (["JO-","pC1_"] ["CB1078","CB1542","SAD051_a","SAD051_b","DNp01","AMMC-A1","AVLP761m","AVLP762m","AVLP763m","DNa02"])
  held   every named type has a cell
  held   JO-A, JO-B and the song relay have 50, 88 and 24 cells (21.1; 21.9) (50, 88, 24)
  held   giant-fiber-input-signs.json was made from the same three tables
  held   the two DNp01s are giant-fiber-input-signs.json's (10001, 10010 and 10001, 10010)
  held   each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's (a type absent there gives none) (34 JO types)
  held   every JO type there is in the circuit
THE CELLS (a JO body's side is its rootSide, any other cell's its somaSide): JO-A 50 (L 18, R 32, none 0); JO-B 88 (L 59, R 29, none 0); the other JO 534 (L 271, R 263, none 0); the song relay 24 (L 13, R 11, none 0); the GF 2 (L 1, R 1, none 0); AMMC-A1 6; vPN1 11; pC1 148; DNa02 2
RELAY HOLDS: per cell, JO-B onto the song relay 1440 / 88 = 16.364 against JO-A's 18 / 50 = 0.360, 45.5 to 1 (bound: at least 10 to 1, and above 0; Kim 13.044 against 0.067, 195.7 to 1)
ESCAPE MISSES: per cell, JO-A onto the GF 3 / 50 = 0.060 against JO-B's 695 / 88 = 7.898, 0.0 to 1 (bound: at least 1.5 to 1, and above 0; Kim 15.333 against 5.578, 2.75 to 1)
B-SPLIT HOLDS: JO-B onto the song relay 1440 against onto the GF 695 (bound: the relay's at least the GF's, and above 0; Kim 587 against 251)
IPSI HOLDS: the song relay's synapses from JO-A and JO-B cells with a side that come from its own side: left 1325 of 1325 (100.0%), right 133 of 133 (100.0%) (bound: at least 95.0% on both sides; a side with none misses)
A-SPLIT (predicted) DID NOT COME: JO-A onto the GF 3 against onto the song relay 18 (predicted: the GF's at least 10 x the relay's; Kim 690 against 3)
NO-FEEDBACK (predicted) DID NOT COME: the song relay and the GF onto JO-A and JO-B 11 (predicted: at most 5; Kim none)
NO-AB (predicted) CAME: JO-A onto JO-B 0, JO-B onto JO-A 0, 0 in all (predicted: at most 5; Kim none)
GF-IPSI (predicted) CAME: the GF 10001 (R) 30 of 30 (100.0%); the GF 10010 (L) 668 of 668 (100.0%) (predicted: at least 95.0% from its own side for both)
A1 (predicted) DID NOT COME: AMMC-A1's synapses from JO-A and JO-B that come from JO-A 6 of 52 (11.5%) (predicted: at least 50.0%, the input above 0)
ZHOU (predicted) CAME: the song relay onto vPN1 531, vPN1 onto pC1 1494 (predicted: at least 10 each)
VERDICT: NOT SUPPORTED
BRIER over 11 (the ten rows and SUPPORTED; FETCH is not forecast, 21.9): 0.2363 (RELAY 0.8 -> 1, ESCAPE 0.6 -> 0, B-SPLIT 0.75 -> 1, IPSI 0.8 -> 1, A-SPLIT 0.7 -> 0, NO-FEEDBACK 0.85 -> 0, NO-AB 0.75 -> 1, GF-IPSI 0.85 -> 1, A1 0.6 -> 0, ZHOU 0.45 -> 1, SUPPORTED 0.37 -> 0)
REPORTED:
  the left side, its JO cells onto its own side's (JO-A 18, JO-B 59, the relay 13, the GF 1): JO-B onto the relay 1307 (22.153 a cell), JO-A 18 (1.000); JO-A onto the GF 2 (0.111), JO-B 666 (11.288); RELAY's rule would hold, ESCAPE's would miss, B-SPLIT's would hold (reported)
  the right side, its JO cells onto its own side's (JO-A 32, JO-B 29, the relay 11, the GF 1): JO-B onto the relay 133 (4.586 a cell), JO-A 0 (0.000); JO-A onto the GF 1 (0.031), JO-B 29 (1.000); RELAY's rule would hold, ESCAPE's would miss, B-SPLIT's would hold (reported)
  Kim's form, the input shares: JO-B's share of the song relay's JO-A + JO-B input 98.8% (Kim 99.5%); JO-A's share of the GF's 0.4% (Kim 73.3%)
  the cells that make each connection: JO-A onto the relay 9 of 50 (Kim 2 of 45), JO-B onto the relay 62 of 88 (Kim 21 of 45), JO-A onto the GF 2 of 50 (Kim 14), JO-B onto the GF 24 of 88 (Kim 24)
  the song relay by type (cells, sides; JO-A and JO-B synapses onto it): CB1078 8 (L 4, R 4): JO-A 1, JO-B 178; CB1542 2 (L 1, R 1): JO-A 0, JO-B 214; SAD051_a 7 (L 4, R 3): JO-A 16, JO-B 479; SAD051_b 7 (L 4, R 3): JO-A 1, JO-B 569
  the song relay by cell (JO-B onto each; Kim 140, 119, 107, 84, 137 onto his five): 11275 (L) 53, 11285 (R) 0, 12329 (R) 14, 12496 (R) 4, 13619 (L) 45, 16231 (L) 61, 375384 (L) 0, 512615 (R) 1, 12150 (R) 29, 12530 (L) 185, 10795 (L) 113, 11451 (R) 5, 12040 (R) 13, 12066 (L) 116, 12077 (R) 22, 13546 (L) 104, 522302 (L) 106, 10153 (L) 185, 10784 (R) 14, 11301 (R) 18, 12246 (R) 13, 12820 (L) 129, 13522 (L) 188, 516334 (L) 22
  the other JO subgroups (21 types, 534 cells) onto the song relay 1301 and the GF 11; by type, where any: JO-CA1 (10) 30 and 10, JO-CA2 (9) 16 and 1, JO-CL (19) 208 and 0, JO-CM (30) 108 and 0, JO-DA (5) 68 and 0, JO-ED1 (18) 12 and 0, JO-ED2_a (38) 27 and 0, JO-ED2_b (21) 23 and 0, JO-ED2_c (14) 2 and 0, JO-EV1 (50) 75 and 0, JO-EV2 (36) 1 and 0, JO-EV3 (45) 45 and 0, JO-EV6 (21) 218 and 0, JO-FV (70) 5 and 0, JO-mz (11) 351 and 0, JO-unclear (102) 112 and 0
  onto DNa02 (2 cells): JO-A 0, JO-B 0, the other JO 0, the song relay 0, the GF 0, AMMC-A1 0, vPN1 0, pC1 64
  the predicted transmitters (the release's consensus, cells by transmitter): JO-A: acetylcholine 26, none 18, unclear 6; JO-B: acetylcholine 75, unclear 7, none 6; the other JO: acetylcholine 500, none 34; pC1_10a: acetylcholine 2; pC1_10b: acetylcholine 4; pC1_10c: acetylcholine 4; pC1_10d: acetylcholine 3; pC1_11a: acetylcholine 2; pC1_11b: acetylcholine 2; pC1_12a: acetylcholine 2; pC1_12b: acetylcholine 4; pC1_13a: acetylcholine 2; pC1_13b: acetylcholine 4; pC1_13c: acetylcholine 2; pC1_14a: acetylcholine 6; pC1_14b: acetylcholine 2; pC1_15a: acetylcholine 2; pC1_15b: acetylcholine 2; pC1_15c: acetylcholine 3; pC1_16a: acetylcholine 5; pC1_16b: acetylcholine 8; pC1_17a: acetylcholine 3; pC1_17b: acetylcholine 5; pC1_18a: acetylcholine 2; pC1_18b: acetylcholine 4; pC1_19: acetylcholine 7; pC1_1a: acetylcholine 7; pC1_1b: acetylcholine 2; pC1_2a: acetylcholine 4; pC1_2a/2b: acetylcholine 1; pC1_2b: acetylcholine 2; pC1_2c: acetylcholine 2; pC1_3a: acetylcholine 2; pC1_3b: acetylcholine 2; pC1_3c: acetylcholine 4; pC1_4a: acetylcholine 6; pC1_4b: acetylcholine 2; pC1_5a: acetylcholine 2; pC1_5b: acetylcholine 4; pC1_6a: acetylcholine 6; pC1_6b: acetylcholine 2; pC1_7a: acetylcholine 4; pC1_7b: acetylcholine 4; pC1_8a: acetylcholine 2; pC1_8b: acetylcholine 2; pC1_8c: acetylcholine 2; pC1_9a: acetylcholine 4; pC1_9b: acetylcholine 2; CB1078: acetylcholine 8; CB1542: acetylcholine 2; SAD051_a: acetylcholine 7; SAD051_b: acetylcholine 7; DNp01: acetylcholine 2; AMMC-A1: acetylcholine 6; AVLP761m: gaba 4; AVLP762m: gaba 5; AVLP763m: gaba 2; DNa02: acetylcholine 2
  the circuit: 865 neurons, 10483 edges among them, of 25568639 rows read; fetched 2026-12-23T06:06:30.919927+00:00
```

**The verdict, as 21.9 registered it: NOT SUPPORTED.** FETCH′ held on all fourteen checks. Of the four weighed rows, three held and ESCAPE missed. The numbers are the reader's:

| row | kind | result | the numbers | forecast (21.4) |
|---|---|---|---|---|
| RELAY | weighed | HOLDS | per cell, JO-B 16.364 against JO-A 0.360, 45.5 to 1 (Kim 195.7 to 1) | 80% |
| ESCAPE | weighed | MISSES | per cell, JO-A 0.060 against JO-B 7.898 (Kim 15.333 against 5.578) | 60% |
| B-SPLIT | weighed | HOLDS | JO-B onto the relay 1440 against onto the GF 695 (Kim 587 against 251) | 75% |
| IPSI | weighed | HOLDS | from its own side: left 1325 of 1325, right 133 of 133 | 80% |
| A-SPLIT | predicted | DID NOT COME | JO-A onto the GF 3 against onto the relay 18 (Kim 690 against 3) | 70% |
| NO-FEEDBACK | predicted | DID NOT COME | the relay and the GF onto JO-A and JO-B: 11 | 85% |
| NO-AB | predicted | CAME | 0 either way | 75% |
| GF-IPSI | predicted | CAME | the right GF 30 of 30, the left 668 of 668 | 85% |
| A1 | predicted | DID NOT COME | JO-A's share of AMMC-A1's JO input: 6 of 52 (11.5%) | 60% |
| ZHOU | predicted | CAME | the relay onto vPN1 531, vPN1 onto pC1 1494 | 45% |
| SUPPORTED | verdict | no | ESCAPE missed | 37% |

**The Brier score:** 0.2363 over eleven terms. A forecast of 50% on every row would have scored 0.2500 (computed). This score and 21.8's (0.8464, FETCH's term alone) are separate, and neither replaces the other.

**What it says (inferences, labelled as such):**
- **The song relay is JO-B's, as in Kim's female.** JO-B gives 98.8% of its JO-A + JO-B input (Kim 99.5%). That input comes from the relay's own side on both sides. The relay reaches vPN1 (531) and vPN1 reaches pC1 (1494), so the aPN1 to vPN1 to pC1 chain is there in synapses in this male.
- **ESCAPE's miss is a reversal, not a near miss.** The GF's JO-A + JO-B input is JO-B's: 695 of 698, 99.6%. In the female it was mostly JO-A's: 690 of 941 (73.3%). Here JO-A gives the GF 3 synapses, from 2 of its 50 cells; Kim's JO-A gave 690, from 14 cells.
- **The amendment did not decide the verdict.** ESCAPE counts only JO-A's and JO-B's synapses onto the GF, so it is one of the four rows the 7 cells cannot touch (21.9). With the relay as the 17 labelled cells, ESCAPE would have missed the same, and so would SUPPORTED.
- **Three readings, which this read cannot tell apart:**
  1. the male's ear is wired unlike the female's;
  2. the release's JO-A and JO-B are not Kim's A and B cell for cell (each was typed in its own volume, by its own team);
  3. JO-A is under-built or under-typed in the release. For this: 18 of the 50 JO-A cells have no predicted transmitter (JO-B 6 of 88, the other JO 34 of 534), and JO-A reaches the relay (18), AMMC-A1 (6) and the GF (3) only weakly.
- **The left side carries most of everything.** JO-B gives the left relay 1307 against the right's 133, and the left GF 666 against 29. The right GF has 30 synapses from typed JO-A and JO-B in all. 21.1 counted JO-B's cells 59 left and 29 right, but the counts do not explain it alone: per cell, JO-B gives the left relay 22.153 and the right 4.586, the left GF 11.288 and the right 1.000. Probably the ear is typed or proofread differently on the two sides.
- **B-SPLIT held:** JO-B reaches the relay about twice as strongly as the GF (1440 against 695). But its path onto the GF is not small. For 12b, a song carried by JO-B would reach the escape neuron too, as the wiring stands.
- **The relay takes almost as much from the other JO subgroups** (1301; JO-mz 351, JO-EV6 218, JO-CL 208) as from JO-B. 21.3 did not weigh it, and Kim's Table 9 counts only A and B.

**NOT CHECKED (21.11):**
- which of the three readings is right. It would take JO-A's own outputs (the circuit holds only 21.2's cells), or Kim's zones in this male;
- where JO-A's synapses go, if not to the GF, the relay or AMMC-A1;
- whether the significant-only table drops JO-A's weak synapses onto the GF (Kim counted each synapse);
- the 17 labelled relay cells against the 7 (21.9): the circuit carries no synonyms;
- the other JO subgroups' input to the relay: reported, not weighed;
- vPN1's predicted transmitter. The release predicts GABA for all 11 cells, and what that means for the chain is not asked here;
- electrical synapses, and what the ear hears (21.6).

## 22. STAGE 12b REGISTRATION: the song in the day, through the ear's circuit (2026-12-23, written after 12a's read and before any stage-12b code exists; no model has been run on the ear's circuit; Keith: "Register stage 12b")

**Stage 12b is defined here, and this reading is mine.** As with stages 7 to 12a, Keith can redirect it.

**Where things stand.**
- 12a's circuit (21.11) has two findings for the day:
  - the song relay is JO-B's, as in Kim's female;
  - the left Giant Fiber's ear input is JO-B's too: 666 synapses from the left JO-B cells, against 29 onto the right GF from the right's.
- So a song carried by JO-B reaches the escape neuron as well as the relay. 21 asked that 12b weigh this before the passer sings.
- The chase act's passer makes no sound, and the day's fly has no ears.

**The question.** The passer sings during the chase, and the day's fly hears it through the male CNS's ear circuit, run spike by spike:
- does the song reach the song relay?
- does it leave the escape neuron silent?
- does the page play it and give node's spikes, in real time?

**The circuit's rule** is Shiu et al. 2024's whole-brain leaky integrate-and-fire model: one weight a synapse, signed by the source's transmitter. Its port is `brain/lifShiuWgsl.mjs`. The ear's own circuit is 12a's file, `vendor/male-cns/ear-circuit.json`.

**Changed from 21's plan, and why.**
- **21 gave 12b turning toward the singer** (Batchelor and Wilson 2019). 12a's circuit cannot do it.
  - Nothing of the ear reaches DNa02, the chase's steering neuron: JO, the relay, the GF, AMMC-A1 and vPN1 give it 0 synapses (21.11).
  - Only pC1 reaches it, with 64. pC1 gets the relay's song only through vPN1, which the release predicts is GABA.
  - Steering toward the singer needs the wedge's wiring, where the two ears meet. That needs its own fetch. It is left to a later stage, **12c**, registered after this one's read. Here a predicted row (DNA02-QUIET) asks only that the song move DNa02 not at all.
- **The ear's Giant Fiber is recorded and drawn, and it moves nothing.**
  - The day's takeoff stays the threat act's: Zhao et al.'s Giant Fiber, on the eye's counts.
  - The ear's circuit has its own two DNp01s. Wiring them into the takeoff is decided after this read: 12b asks first whether they would fire. Stage 7 did the same before stage 10 used its call.

**Next, by Keith's request:** "then check where JO-A's synapses go". That is section 23, registered after this one. 12b's rows do not depend on it. 12b takes the release's labels as they stand: the song drives the cells the release calls JO-A and JO-B.

### 22.1 What was read, computed or seen before this registration (said first)

- **12a's read (21.11):** all its numbers. 12b uses these:
  - **onto the left GF:** JO-B 666 and JO-A 2, from the left's 59 JO-B and 18 JO-A cells. **Onto the right GF:** JO-B 29 and JO-A 1, from the right's 29 and 32.
  - **onto the relay:** left JO-B 1307 and JO-A 18, onto the 13 left cells; right JO-B 133 and JO-A 0, onto the 11 right cells.
  - **the most any one relay cell gets from JO-B:** 188 (cell 13522), then 185 (12530 and 10153). On the right the most is 29.
  - AMMC-A1 gets 52 from JO-A and JO-B, 46 of them from JO-B, over its 6 cells.
  - the relay gives vPN1 531, and vPN1 gives pC1 1494. Every vPN1 cell (11) is predicted GABA. Onto DNa02: pC1 64, and nothing from the ear's other cells.
  - the transmitters: every cell in the circuit is predicted acetylcholine, but vPN1 (GABA) and the JO cells with none (58) or unclear (13).
- **Code read, none run:**
  - `brain/lifShiuWgsl.mjs`'s header, its constants (`LIF_PARAMS`: dt 0.1 ms, v_0 and v_rst −52 mV, v_th −45 mV, t_mbr 20 ms, tau 5 ms, t_rfc 2.2 ms, t_dly 1.8 ms, w_syn 0.275 mV, f_poi 250) and its function names. Also `brain/lifShiuPort.mjs`, which defaults to flysim's refractory rule;
  - `brain/flyEmdLplc2Gf.mjs`'s Giant Fiber (`gfInput`, `lifRun`), `brain/flyChain.mjs`'s `readNAct`;
  - `brain/flyDayChase.mjs`'s exports and `brain/flyDayWhole.mjs`'s chase lines. Each day's chase is life `DAY_CHASE.lives[k]`, fly:medial at 3 ticks, and its trace keeps every tick's bearing e and both flies' positions.
  - `tools/ship/takeLifScale.mjs` drives its neurons at 150 Hz.
- **One estimate, by code, before this registration.** It is a mean-field estimate, not a run: no network, no spikes, no 12b code, no life.
  - It used Shiu's constants, with every presynaptic JO-B cell firing at 150 Hz × s under each pip's envelope (22.2's song), and asked for the peak of v − v_0 over a period.

| target, and its synapses from JO-B | peak at s = 1 | s at which the peak reaches 7 mV (v_th − v_0) |
|---|---|---|
| the left GF, 666 | 24.84 mV | 0.282: 1.36 cm away, straight ahead (by 22.2's law) |
| the right GF, 29 | 1.08 mV | never |
| a relay cell with 188 | 7.01 mV | 0.998: 0.89 cm away, straight ahead |
| a relay cell with 129, 104 or 53 | 4.81, 3.88, 1.98 mV | never |
| AMMC-A1, all 46 as if onto one cell | 1.72 mV | never |

  - **So, by this estimate, the left GF is the ear's most excitable cell.** At full drive it is about 3.5 times over the bar, and the best-fed relay cell just reaches it. The estimate leaves out the spikes' scatter, which can carry a cell over the bar on some pips.
  - The forecasts in 22.4 rest on it.
- **The chase's distances, on its try-out lives** (a scratch script, `flyDayChase.runChase` on `DAY_CHASE.tryout`, fly:medial at 3 ticks; no ear, no circuit, no registered life):
  - of the 16,000 ticks, 68.2% have the passer within 0.5 cm, 78.9% within 1 cm and 84.6% within 1.36 cm. It is in the front half on 98.3%;
  - each life's median distance ran from 0.309 to 1.763 cm (median 0.313), and its least from 0.295 to 0.672 cm;
  - every life had the passer within 1.36 cm and 45° of straight ahead by tick 42 to 505.
  - So for most of a chase the song is at full drive: s₀ G is 23.7 at 0.31 cm straight ahead, against the saturation at 1.
- **Not read:** any paper beyond 21.1's; any recording of the Giant Fiber's response to sound. Nothing of the circuit beyond 21.11's output.
- **No stage-12b code exists**, and no model has been run on the ear's circuit.

### 22.2 Fixed choices

**The song** (the passer's):
- **pips at 225 Hz, one every 34 ms:** Batchelor and Wilson's stimulus (21.1: "10 pips at 225 Hz, with an inter-pip interval of 34 ms"), sung all through the chase. The first pip starts at the chase's tick 0, and the interval runs from one pip's start to the next.
- **a pip:** two cycles of a 225 Hz sine (8.89 ms) under a Hann window. **Chosen:** neither the paper's pip shape nor its length was read.
- **its loudness at the chaser:** the near field of a dipole, falling as the cube of the distance r. Its scale is s₀(r) = (1 cm / r)³, with s₀ = 1 at 1 cm. **Chosen:** the song is as loud at 1 cm as the level at which the ear saturates (below).

**The ear** (two antennae, a stand-in):
- **each antenna moves with the component of the air's motion along its own axis:** a figure of eight. The left antenna's axis points 45° to the right of straight ahead, and the right's 45° to the left.
  - With the bearing e positive to the left: G_L(e) = |cos(e + 45°)| and G_R(e) = |cos(e − 45°)|.
  - **Why 45°:** the figure of eight gives Batchelor and Wilson's three quoted facts with any axis between 0° and 90°:
    - in the front half, the far antenna moves more;
    - in the back half, the near one does;
    - the two are equal at 0°, 90° and 180°.
  - 45° is the choice that makes the front and back halves mirror each other. The real axis is not known here.
- **each side's drive:** s_side = min(1, s₀(r_t) G_side(e_t)), from the chase's tick: its distance r_t and its true bearing e_t. Saturating at 1 is chosen.

**The ear's cells** (the release's labels, by rootSide, as in 21):
- every JO-A and JO-B cell on a side fires as a Poisson process at 150 Hz × s_side × the pip's envelope at that step (0 to 1). That is 18 JO-A and 59 JO-B cells on the left, and 32 and 29 on the right.
  - **150 Hz:** the rate at which this repo's LIF rounds drive a neuron (`tools/ship/takeLifScale.mjs`). I recall it as Shiu et al.'s default, but have not checked.
  - **Chosen:** JO-A and JO-B are driven alike. Neither's tuning at 225 Hz is read here.
- every other JO cell (534) is silent but for what the circuit gives it. **Chosen:** subgroups C to F, mz and unclear are not driven by the song.
- every other cell is driven only by the circuit.

**The circuit and its rule:**
- **the network:** `vendor/male-cns/ear-circuit.json` (sha256 ef3fe637…), every cell (865) and every edge (10483), with its synapse count.
- **the sign:** an edge is negative when its source is predicted GABA or glutamate, and positive otherwise (acetylcholine, none, unclear or any other). In this circuit only vPN1's 11 cells inhibit.
  - This is `brain/flySteering.mjs`'s rule, but there every cell that is not acetylcholine is negative. Here, JO cells with no prediction excite: they are sensory neurons, and 601 of the 672 JO cells are predicted acetylcholine.
- **the model:** `brain/lifShiuWgsl.mjs`'s CPU reference, `stepCpu`, with its constants and its default rule (Brian2's, as in Shiu et al.'s code). A JO cell's Poisson events are its "activation" (68.75 mV each). The state starts at rest at the chase's tick 0.
- **the steps:** each tick of the chase is 100 steps of 0.1 ms. A tick's s_side holds over its 100 steps. The pip's envelope is taken at each step's start.
- **the draws:** the model's counter hash, seed 1200000001 + 7919 k for day k.

**What the song moves:** nothing.
- The chase's turns and walk are the chase's own (11.2).
- The ear's GF spikes are recorded and drawn, and no takeoff follows.
- The day's other acts do not hear it.

**The chases:** days 0 to 99, each day's own chase (`DAY_CHASE.lives[k]`, fly:medial at 3 ticks, 800 ticks).

**The grid** (reported, but GF-FIRST reads it):
- the singer held still for 1 s (100 ticks), from a fresh state at rest;
- at the distances 0.3, 0.5, 0.75, 1, 1.25, 1.5, 2 and 3 cm, and the bearings 0°, ±45°, ±90°, ±135° and 180°: 64 cases, the distances outer;
- seed 1400000001 + 7919 j for case j.

**The try-outs:**
- the chase's try-out lives (640000001 + 7919 k, k 0 to 19), with LIF seeds 1300000001 + 7919 k;
- a grid with seeds 1500000001 + 7919 j.
- No registered chase, day or grid case is run before the registered runs.

**The record**, for each chase:
- every tick's s_L and s_R;
- the JO-A and JO-B spike counts on each side;
- every spike of the relay (24), the GF (2), AMMC-A1 (6), vPN1 (11), pC1 (148) and DNa02 (2), as (cell, step);
- each group's first spike on each side, with the tick's distance and bearing;
- and, for the page, the sha256 of the song's samples (below).

**The page** (fly-day.html):
- **the chase, in the chase act and in the day act,** gets a song switch, on by default. The ear's panel draws:
  - the two antennae's drives;
  - the JO cells' firing by side;
  - a raster of the relay, the GF, AMMC-A1, vPN1, pC1 and DNa02. A GF spike is marked "the ear's Giant Fiber: no takeoff (12b)".
- **the sound:** the antennae's motion, as the fly would hear it. Left is s_L and right is s_R, times the pip's waveform, times 0.5, at 44.1 kHz.
  - A Listen button plays it with WebAudio (a browser needs a click to start sound).
  - The samples are computed whether or not they play, and their sha256 is kept.
- **the honesty strip** gets a hearing line:
  - the song is Batchelor and Wilson's synthetic pips;
  - the ear is a stand-in (two figure-of-eight antennae, a near-field law, Poisson rates);
  - the ear's circuit is the male CNS's (12a), run by Shiu et al.'s rule;
  - its Giant Fiber is drawn and not wired to the takeoff.

**The runs:**
- **node:** `tools/flyDaySongRun.mjs --registered`: the 100 chases and the grid, written to `brain/flyDay-stage12b.node.json`.
- **the page:** `tools/ship/flyDay.mjs --stage 12b`, in headless Chromium on this container:
  - days 0 to 19, the BOTH day on the CPU eye (stage 10's page days), with the song, not paced;
  - written to `brain/flyDay-stage12b-page.json`. The page runs after node's run, with the machine to itself.

### 22.3 Rows

| row | what | rule |
|---|---|---|
| **NET** (integrity) | The model's network against `ear-circuit.json`, counted again by the reader: the file's sha256 (21's), 865 cells and 10483 edges, and every edge's signed count by 22.2's rule | All hold, or nothing is weighed |
| **CHASE-SAME** (integrity) | The 100 chases with the song against `brain/flyDay-stage10.node.json`: every chase's scores, and every tick of days 0 to 9's traces | Equal on all, or nothing is weighed |
| **HEARS** | Days with at least one spike of the song relay (either side) during the chase | At least 95 of the 100 |
| **SAFE** | Days with no spike of either GF during the chase | At least 95 of the 100 |
| **PAGE** | The page's days 0 to 19 against node's same days: every tick's s_L and s_R, every recorded spike, the JO counts, and the song's sha256; and the chase's every tick, by 11.7's C1′ | Equal on 20 of 20 |
| **D3-SONG** | The page's chase ticks with the song: the chase's step, the ear, the model's 100 steps, the samples and the drawing, over the 20 days | Median ≤ 10 ms and p95 ≤ 20 ms (16.3's tick bounds) |
| GF-LEFT | The days on which a GF spikes | Predicted: on every one, the left GF spikes first, or alone |
| GF-FIRST | The grid at 0° | Predicted: the left GF spikes at some distance, and no left relay cell spikes at a distance beyond the farthest at which the left GF does |
| RIGHT-QUIET | The right relay (11 cells) | Predicted: no spike on any of the 100 days |
| VPN1 | Days with a vPN1 spike | Predicted: at least 50 of the 100 |
| PC1-QUIET | Days with no pC1 spike | Predicted: at least 95 |
| DNA02-QUIET | Days with no DNa02 spike | Predicted: at least 95 |
| A1-QUIET | Days with no AMMC-A1 spike | Predicted: at least 95 |
| reported | see below | - |

**Reported, not rows:**
- for each day: each group's spikes by side, its first spike's tick, and that tick's distance and bearing; the JO cells' mean rates; the chase's least distance;
- the grid: each group's spikes by side, in every case;
- the page's tick times, with the song's share, beside stage 10's;
- the song's loudness over the chase: the ticks with s_L or s_R at 1, and the median s.

**Two claims, weighed apart** (as section 8 did):
- **HEARD** ("the day's fly hears the song through its ear's circuit, in node and on the page, in real time"): **SUPPORTED** if HEARS, PAGE and D3-SONG hold.
- **SAFE** ("a singing passer leaves the escape neuron silent"): **SUPPORTED** if SAFE holds.
- **NOT SUPPORTED**, for each claim: the integrity rows hold and one of its rows misses.
- If NET or CHASE-SAME misses, nothing is weighed.
- The predicted rows are scored, and neither claim uses them.

**What each miss would say:**
- **HEARS:** by Shiu's rule, the relay's JO-B synapses are spread too thinly over its cells (at most 188 a cell) to fire any of them at the chase's loudness. The relay that 12a found to be JO-B's would not hear the song in this model.
- **SAFE:** by Shiu's rule, the male's 666 JO-B synapses onto the left GF make a singer within about 1.4 cm, straight ahead, an escape trigger (22.1's estimate).
  - Whether a real fly's Giant Fiber fires to a song is not checked here.
  - It would say that the rule, the circuit, or the ear's stand-in lacks something the fly has. Candidates:
    - inhibition from cells outside 12a's circuit;
    - JO-A's electrical synapses, which Kim et al. cite (21.6), against the chemical count used here;
    - what the release's labels mean (section 23).
  - Wiring the ear's GF into the takeoff would then make the day's fly jump away from a singer. That would be decided after the read.
- **PAGE:** the page's song act is not node's. That is a slip in this build.
- **D3-SONG:** the song is exact but too slow on this machine.

### 22.4 Forecasts (written now, before any stage-12b code)

| row | forecast | why |
|---|---|---|
| NET | 97% | The network is built from the file the reader counts again. The risk is the sign rule's "none" and "unclear" |
| CHASE-SAME | 97% | The song writes nothing the chase reads. The risk is a slip in the day's new record |
| HEARS | 80% | By 22.1's estimate, only the best-fed relay cells reach the bar, and only at full drive: 7.01 mV against 7. But on the try-out lives the passer is within 1 cm on 79% of the ticks, about 180 pips a chase, so the spikes' scatter should fire them on nearly every day |
| SAFE | 3% | By 22.1's estimate, the left GF crosses the bar at s = 0.28, 1.36 cm away straight ahead. On every try-out life the passer came that near, in front |
| PAGE | 93% | The page runs node's code. New here: the model on the page, and the samples |
| D3-SONG | 85% | A tick's 100 steps of 865 cells should take well under 2 ms. The drawing grows |
| GF-LEFT | 95% | The right GF's 29 synapses never reach the bar by the estimate |
| GF-FIRST | 90% | 666 against at most 188 |
| RIGHT-QUIET | 85% | The right relay's best-fed cell gets 29 synapses from JO-B |
| VPN1 | 15% | vPN1 has only the relay to drive it, and the relay should fire sparsely |
| PC1-QUIET | 90% | pC1 gets vPN1's inhibition. Any excitation from the relay is not known here, and the relay is sparse |
| DNA02-QUIET | 95% | DNa02's only input in the circuit is pC1's 64 |
| A1-QUIET | 80% | AMMC-A1's whole JO input, put onto one cell, stays under the bar by the estimate |
| HEARD (claim) | 65% | HEARS × PAGE × D3-SONG, about 0.80 × 0.93 × 0.88 (D3-SONG given the rest) |
| SAFE (claim) | 3% | SAFE: the claim is the row |

**The Brier score:** over the thirteen rows and HEARD (14 terms). The SAFE claim is its row, so it is counted once. If an integrity row misses, the score is over NET and CHASE-SAME alone.

### 22.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDaySong.mjs` (pure, no node import). It holds:
    - `SONG`: 22's choices, the registration and the forecasts;
    - the pips and their samples, the loudness, the antennae and the JO rates;
    - the network from the circuit, by 22.2's sign rule;
    - the chase's ear and model, tick by tick;
    - the grid, the record, the rows, the claims and the Brier score.
  - `tools/flyDaySongRun.mjs`: node's run (`--registered` or `--tryout`). It writes raw JSON and prints no row.
  - `tools/flyDayStage12bAgg.mjs <node record> <page record>`: the one reader. It counts NET again from the circuit file.
  - `brain/flyDaySongShow.mjs`: the ear's panel and the sound. The chase act and the day act of fly-day.html get the switch and the panel, and `tools/ship/flyDay.mjs --stage 12b` runs the page.
  - `tools/ship/flyDaySong-selfcheck.mjs`: the pure gate, on made-up circuits and lives, never the registered ones. It checks:
    - the antennae against Batchelor and Wilson's three facts;
    - the model's steps against `lifShiuWgsl.stepCpu` called directly;
    - the reader on made-up records;
    - section 22's words in this note.
  - `tools/flyDaySongSweep.mjs`: its mutation sweep. The page gate gets the song's checks.
- **Then:** node's run, committed unread. Then the page's run, committed unread. Then the read, once, as 22.8.
- **Cost:**
  - node: 100 chases of 80,000 steps of 865 cells, about 7 billion cell steps. With the grid, a minute or two in forked workers;
  - the page: stage 10's 20 days, with about a millisecond more a chase tick.
- **The note's gates** gain this stage's.

### 22.6 NOT CHECKED (planned)

- **The song:**
  - its real level and how it falls with distance;
  - the pip's shape;
  - sine song;
  - a passer that sings all the time, whatever it does.
- **The ear:**
  - the antennae's real axes, and their pattern beyond the three facts;
  - JO-A's and JO-B's real rates and tuning at 225 Hz;
  - the antennae's own active amplification;
  - the other JO subgroups' response to sound.
- **The rule:**
  - one weight per synapse, from a model of a female's brain, on a male's circuit;
  - electrical synapses;
  - the significant-only table's dropped weak synapses.
- **What the circuit leaves out:**
  - the GF's other inputs during the chase (the passer's image on the eye);
  - the inhibition from cells outside 12a's circuit.
- **Whether a real fly's Giant Fiber fires to a song,** or a fly jumps at one.
- **The release's labels:** whether the cells it calls JO-B are the ones a song drives (section 23 asks where JO-A's synapses go).
- **Turning toward the singer, and the wedge:** 12c.
- **The ear's GF wired into the takeoff:** decided after this read.

### 22.7 Stage 12b built (2026-12-23): what exists, and what I saw before the registered runs (said first)

**What I saw before the registered runs.** All of it is on try-outs, and no registered day's song has been computed:
- **node's try-out:** the chase's 20 try-out lives (`DAY_CHASE.tryout[k]`, LIF seeds 1300000001 + 7919 k; lives 0 and 1 in full) and the try-out grid (seeds 1500000001 + 7919 j);
- **the page's try-out:** stage 10's try-out days 100 and 101, whose chases are the chase's try-out lives 0 and 1;
- **the chase act's lives 150 and 151,** in the page gate's 2l (151 stopped early, point 7), and life 150 in two pictures of the ear's panel. The days' chases are lives 0 to 99, so no row reads either. 2l compares life 150's song's words with node's without printing them;
- **one registered day, day 12,** played on the page with both eyes and the song and stopped in its morning, before its chase (2l, as 2k does).

1. **Node's try-out** (`tools/flyDaySongRun.mjs --tryout`: 20 chases and 64 grid cases in 8.6 s on 4 workers; the numbers below by code from its file):
   - **The model is 22.2's:**
     - driven: left JO-A 18 and JO-B 59, right 32 and 29;
     - the recorded groups by side (left / right): relay 13 / 11, GF 1 / 1, AMMC-A1 3 / 3, vPN1 6 / 5, pC1 74 / 74, DNa02 1 / 1, and none without a side;
     - 337 edges are negative.
   - **The left relay and the left GF spiked in all 20 chases:** the relay 45 to 259 spikes a chase, the GF 70 to 221.
     - The GF's first spike came at ticks 28 to 375, at 0.99 to 2.82 cm and bearings −4.2° to 77.9°.
     - The relay's first came at ticks 55 to 677, at 0.74 to 1.06 cm and −6.8° to 7.1°.
     - On all 20, the GF's first spike came before the relay's.
   - **No other recorded group spiked on any chase:** not the right relay, the right GF, AMMC-A1, vPN1, pC1 or DNa02.
   - **The JO cells:** 791 to 2,752 spikes a chase for the left JO-A, 2,672 to 8,720 for the left JO-B, 1,464 to 4,759 and 1,300 to 4,377 on the right. The other JO cells, and the JO-A and JO-B cells with no side, never spiked.
   - **The passer comes close:** its least distance was 0.29 to 0.67 cm. On 12,372 of the 16,000 ticks, s_L or s_R was at 1 (saturated), and both drives' lower medians were 1.
2. **The try-out grid** (the singer held still for 1 s at each of the 64 places):
   - **At 0°:**
     - The left GF spiked at every distance out to 2 cm (30, 29, 30, 27, 13, 8 and 2 spikes from 0.3 to 2 cm), and not at 3 cm.
     - The left relay spiked out to 1 cm (36, 30, 41 and 6), and not from 1.25 cm.
     - So GF-FIRST's rule held on it (flyDaySong.gfFirstOf).
   - **By the left drive** (by code):
     - The left GF spiked in every case with s_L at 0.125 or more, in 2 of the 4 at 0.088 (2 cm at 0°, ±90° and 180°), and in none at 0.037 or less.
     - The left relay spiked in all 24 cases with s_L at 0.707 or 1, in 1 of the 2 at 0.512 (1.25 cm at −45°), and in no other.
   - **s_L is not 0 at +45° and −135°, nor s_R at −45° and 135°.** cos 90° in doubles is 6.1e-17, so those drives are 2.3e-18 to 2.3e-15.
     - In those 32 cases, that side's JO cells never spiked.
     - A chase's bearing is never exactly on those lines, so only the grid meets this (an inference).
   - **Where s_L was near 0 and s_R up to 1** (+45° and −135°), no recorded cell spiked at any distance. The right JO cells did spike there, 1,204 times at 0.3 cm and +45°.
     - So, by these 16 cases, the right side's JO input brings none of the recorded groups to a spike (an inference).
3. **What these say of the forecasts.** By flyDaySong's dayFactsOf over the 20 try-out chases, and gfFirstOf over the try-out grid:

| fact | try-out count |
|---|---|
| heard (a relay spike) | 20 of 20 |
| safe (no GF spike) | 0 of 20 |
| the left GF first | 20 of 20 |
| the right relay spiked | 0 of 20 |
| vPN1 spiked | 0 of 20 |
| pC1 quiet | 20 of 20 |
| DNa02 quiet | 20 of 20 |
| AMMC-A1 quiet | 20 of 20 |
| GF-FIRST's rule (the grid) | held |

   - So on the try-out, SAFE and VPN1 would miss, and the other node rows would hold. This is an inference: the rows count 100 other chases. 22.4 forecast SAFE at 3% and VPN1 at 15%.
   - **Two of 22.1's estimates, which 22.4's reasons use, set the bar too high:**
     - The left GF: 22.1 put its crossing at s = 0.28 (1.36 cm straight ahead). On the grid it spiked at s_L 0.088 (2 cm) in 2 of 4 cases.
     - The relay: 22.1 said its best-fed cells reach the bar only at full drive. On the grid it spiked at s_L 0.707 in 4 of 4 cases, and at 0.512 in 1 of 2.
     - Both estimates left out the spikes' scatter, as 22.1 said.
   - **None of this was known when 22.4 was written.** The forecasts stay as written, and will be scored as written.
4. **The page's try-out** (`tools/ship/flyDay.mjs --stage 12b --tryout`: 19 s alone, and again in each run of the page gate's 1m):
   - **The circuit:** the page hashed the ear's circuit as 12a's (sha256 ef3fe637...; 865 cells, 10,483 edges). There was no page error.
   - **The reader's page checks:** 1m checks that they accept the file relabelled as a registered one, and refuse it as a try-out.
   - **PAGE's rule held on both days.** Every tick's s_L and s_R, every spike, the JO counts and the samples' sha256 were node's, and the chase was node's by C1′. C1′'s largest difference was 4.97e-14 on day 100 and 1.37e-14 on day 101.
   - **The page's whole chase ticks with the song** (said, not graded: D3-SONG is the registered run's). Median / p95 / max over the 1,600 ticks:

| run | the whole tick | the song's share (median / p95) |
|---|---|---|
| the command alone | 1.00 / 1.50 / 9.00 ms | 1.00 / 1.30 ms |
| 1m, before the sweeps | 1.00 / 1.30 / 6.30 ms | 1.00 / 1.10 ms |
| 1m, twice beside two sweep copies | 1.60 / 2.50 / 16.40 and 1.50 / 2.40 / 10.60 ms | 1.60 / 2.10 and 1.50 / 2.10 ms |
| the whole gate's first run, beside the sweep | 1.70 / 2.50 / 21.80 ms | 1.70 / 2.10 ms |
| 1m with point 7's check, beside the sweep | 1.60 / 2.40 / 10.10 ms | 1.50 / 2.10 ms |
| the whole gate's second run | 1.10 / 2.30 / 6.70 ms | 1.10 / 2.10 ms |

     - The song's share is most of each tick. Its median is the whole tick's in six of the seven runs, and 0.10 ms less in the other (computed).
     - The chase act's own line times the chase's step alone. For life 150 it said median 0.000 ms and p95 0.100 ms.
   - **The chase act's life 150** (2l): 800 ticks with the song, as fast as it runs, the chase and the panel drawn every 10th tick.
     - It took 1,168, 1,673, 1,684, 1,415, 1,932 and 1,543 ms in the six runs of the gate, in the table's order.
     - Its song's words were node's.
5. **WebAudio:** a probe in this container's headless Chromium. A button's click created an AudioContext at 44.1 kHz, its state "running", and a buffer started from it ran to its end (its onended fired).
   - In 2l, pressing Listen turned its button to "Stop the sound" with no sound error, and pressing it again turned it back to "Listen".
   - Nothing was heard: this container has no speaker.
6. **Two faults in the page, found and fixed before the sweep:**
   - **The song's words had the antennae's axes on the wrong side.** They said each antenna was "strongest 45 degrees to its own side".
     - 22.2 says the left antenna's axis points 45° to the right of straight ahead, and the right's 45° to the left. The module computes that, and the try-out grid shows it: the left drive is near 0 at +45°.
     - The words now give 22.2's axes. A check in each gate reads them, and a mutant that puts the old words back turns each gate red.
   - **The ear's panel was hard to read at 480 × 200.** The JO cells' heading crossed the drives' curves, and the twelve lanes were 8 pixels high for 10-pixel labels.
     - The panel is now 480 × 280. The heading has its own row, each lane is 13 pixels high, and the GF mark sits between the JO bars and the lanes.
     - A layout check in the pure gate reads this, and three mutants undo it.
     - I looked at life 150's panel, as a picture, before and after the fix. The pictures are not committed.
7. **A fault in an older section of the page gate, found by its first full run** (beside the sweep: 141 of 142 checks in 1,022 s):
   - Section 2d plays stage 4a's chase act and stops it early. Its check wanted the page's text to be "stopped after N ticks" and nothing more.
   - With the song on by default, the song's words now follow that line, as choice 12 says they should. So the check failed, and the page was right.
   - 2e, 2i and 2k passed with the song on: their days are stopped in the morning, before the chase is heard.
   - The four older sections that play an act (2d, 2e, 2i and 2k) now turn the song off first, and play as they did before stage 12b (choice 16).
   - 2l gained a check for the case 2d had hit: life 151 on the chase act, with the song, stopped 1.5 s after its Stop button was enabled.
     - The page said "stopped after 122 ticks", then the song's words, with their own samples' hash, not life 150's.
     - A page mutant that leaves the words out when a chase is stopped early is P22, in the sweep's rerun below.

**What exists.**
- `brain/flyDaySong.mjs` (pure): 22.2's choices; the timing and the tables; the near field and the two antennae; the cells, groups, sides and signs; the model; the ear; node's loops; and the rows, the claims and the Brier score.
- `brain/flyDaySongShow.mjs` (the page's): the circuit fetched and hashed; the ear's panel; the song for the chase act (one hook per chase life); its words; the sound.
- The song in `brain/flyDayChasePage.mjs` (an option, `song`; without it the chase record is stage 4a's), `brain/flyDayCpuDay.mjs` and `brain/flyDayWholePage.mjs` (which hand it to the chase act).
- `tools/flyDaySongRun.mjs` (node's run: `--registered` or `--tryout`, in workers) and `tools/flyDayStage12bAgg.mjs` (the reader).
- `tools/ship/flyDay.mjs --stage 12b` (the page run) and `fly-day.html`:
  - the song's two switches, on by default: the chase act's and the day's;
  - the ear's panel, 480 × 280, after the left Giant Fiber's;
  - the song's words, the hearing line and a Listen button.
- **The gates:**
  - `tools/ship/flyDaySong-selfcheck.mjs` (pure; 143 checks in about 11 s). Every circuit, spike and record in it is made up; it reads no real circuit and no stage-12b run.
  - The page gate's sections 1m and 2l (`tools/ship/flyDayRun-selfcheck.mjs --12b-only`; 17 checks, 49 s beside the sweep).
  - The whole page gate (`tools/ship/flyDayRun-selfcheck.mjs`): its first run, beside the sweep, passed 141 of 142 checks in 1,022 s (point 7). After the fix, its second passed all 143 in 753 s, beside the end of the sweep and its rerun.
  - The older gates that read the changed modules: flyDayChase (89), flyDayCpuDay (137), flyDayWhole (95) and flyDayEscape (166) all passed. They run again among the note's gates.
  - No older sweep's mutant changed its count on the changed files (308 checked).
- **The sweep** (`tools/flyDaySongSweep.mjs`): 268 mutants (247 against the pure gate, and 21 against the page gate's 1m and 2l), each an exact replacement of text.
  - They ran in two copies of the tree, in 1,882 and 1,844 s, each part after its gates passed unmutated.
  - 266 turned their gate red. None stalled, and each applied once.
  - Two did not, both in the reader. They were gaps in the pure gate, not faults in the reader:
    - M203 drops the reader's check of the cells' order. The gate's one order case swapped two cells' ids, which breaks 3 edges too, so the edge check caught it as well.
    - M222 prints SAFE's verdict for HEARD. The gate read the claims' line only where both claims are SUPPORTED.
    - Two checks were added (143): the order alone (two cells swapped, every edge renumbered to match, the one miss naming the order), and the claims' line where HEARD and SAFE differ.
  - One mutant wrote a file in its copy of the tree: z.json, a stage-12b try-out record.
    - The gate's --hardware case did not refuse writes, so the mutant that lets --hardware through wrote it. That it was M226 is an inference from what the file holds.
    - It was red all the same. That case now refuses writes too.
  - M203, M222, M226 and the new page mutant P22 then ran again, in a copy of the tree with these changes, each gate first passing unmutated (143 and 17 checks): all 4 red, in 181 s, and no file written.
  - A first pass, on the files before point 6's fixes, ran 189 mutants, all red, and was stopped.
- **The second sweep:** all 269 mutants (247 pure and 22 page) against the gates as they are committed, in two copies of the tree synced afresh, each part after its gates passed unmutated: **all 269 red** (135 of 135 and 134 of 134, in 1,610 and 1,675 s). None stalled, each applied once, and no file was written in either copy.

**The note's gates** become 16 with this one (143 checks).

**The build's choices** (none changes a row, a bound or a forecast):
1. **The drives and the tables are float32.** Each side's drive is min(1, s₀ G) rounded to float32, and so are the envelope's and the waveform's tables.
   - This is so that the page's and node's drives agree to the bit, although the two engines' doubles differ in their last bits: C1′'s largest difference on the try-out was 4.97e-14.
   - The risk is a float32 rounding boundary falling between the two engines' doubles. At 4.97e-14 against float32's relative step of about 6e-8, that is about 1e-6 a drive (computed).
   - The page has at most 32,000 drives (20 days × 800 ticks × 2 sides, computed). So the chance that one differs is up to about 3% (an estimate). A saturated drive is exactly 1 on both engines.
   - PAGE would then miss on that day.
   - The record's first spikes keep the chase's double r and e. PAGE compares the spikes as cell and step only.
2. **The driven cells have no refractory period:** lifShiuWgsl.inputsOf's rule for activated cells, kept on the steps where their rate is 0 (between the pips).
3. **The timing is in whole numbers,** so that the pips stay 34 ms apart in the model and in the sound, without drift:
   - 340 model steps an interval, the envelope above 0 on steps 1 to 88;
   - audio in units of 1/441,000 s: 14,994 units an interval, 3,920 a pip, 10 a sample, 441 samples a tick.
4. **The grid's order:** the distances outer, the bearings inner as 0, 45, −45, 90, −90, 135, −135 and 180.
5. **GF-LEFT** asks nothing on a day without a GF spike, so it holds when no day has one. "First" is strictly earlier: a tie on the same step is not first.
6. **The model:**
   - M = L + 1 ring slots;
   - each chase's LIF seed from its chase seed (`lifSeedOf`);
   - stepCpu called one step at a time, so the thresholds change every step.
7. **The song is off by default in the modules** (chaseActOnPage, dayOnCpu, dayOnCard), and on by default only in fly-day.html's two switches.
8. **D3-SONG's tick** runs from before the chase's step to after all of the tick's drawing (`song.ms.whole`).
   - The song's share, the ear's tick and the panel's drawing, is `song.ms.song`.
   - The pace's wait and the page's yield are outside both.
9. **The record also keeps:**
   - the other JO cells' counts (`joOther`);
   - the JO-A and JO-B cells with no side, apart (`none`);
   - on full days, the JO counts a tick.
10. **The hearing line is its own paragraph,** beside the honesty strip, as stage 10's line is. A paragraph of the song's words goes with it.
11. **fly-day.html's song paths are separate branches,** so the song-off lines stay as older gates and sweeps pin them.
12. **Listen stays disabled** until a chase with samples has played. A chase stopped early keeps its samples so far, and its words are said.
    - Play does not clear the last samples. During a chase, Listen plays the chase before it.
13. **The ear's panel is 480 × 280,** laid out as point 6 of what I saw says. 22.2 fixes what it draws, not its size or layout.
14. **The song's words count pC1's cells with no side, and leave out the other groups' such cells.** The real circuit has no recorded cell without a side (point 1 of what I saw), so nothing is left out of its words. The record keeps them all.
15. **The reader's page checks are stage 10's:**
    - the units 57 and 58;
    - the day's middle;
    - no cut;
    - the threat with both eyes;
    - each day's seeds, key by key.
16. **The older page sections that play an act turn the song off first** (2d, 2e, 2i and 2k), so each plays as before stage 12b. 2l plays the song.

**NOT CHECKED (the build).**
- The card's day with the song (`dayOnCard` with a device): only its text is checked. No row reads it.
- The one-eyed day with the song: only its text, because a registered day can be played only into its morning.
- Stage 4a's, 4b's, 8's and 10's page sections with the song on: they turn it off (choice 16).
- Whether the sound is heard as pips: the samples' bytes and hash are checked, not by ear.
- Any browser but this container's headless Chromium.

### 22.8 Stage 12b read (2026-12-23): the registered runs, read once with the reader committed before them

**The files:**
- **Node's:** `brain/flyDay-stage12b.node.json` (4,364,020 bytes, sha256 14cb3172…), made by `node tools/flyDaySongRun.mjs --registered --out brain/flyDay-stage12b.node.json` from a clean tree at 89bbd57e3, with nothing else running.
  - It took 19.1 s on 4 workers. The 1-minute load was 0.48 before it and 1.48 after. 22.5 said a minute or two.
  - Committed unread at 6340ef592.
- **The page's:** `brain/flyDay-stage12b-page.json` (7,770,871 bytes, sha256 d9789e26…), made by `node tools/ship/flyDay.mjs --stage 12b --out brain/flyDay-stage12b-page.json` from a clean tree at 6340ef592, with nothing else running.
  - It took 174.0 s. The 1-minute load was 0.32 before it and 0.69 after. Stage 10's page run, which 22.5 compared it with, took 199 s (18.8).
  - Committed unread at 606747b7d.
- Only each command's own line was seen, and neither prints a row.
- Read once with `node tools/flyDayStage12bAgg.mjs brain/flyDay-stage12b.node.json brain/flyDay-stage12b-page.json`, the reader of 89bbd57e3 (262 ms). It names any module whose file differs from the node run's hash, and it named none.

**VERDICT: HEARD SUPPORTED; SAFE NOT SUPPORTED.**
- NET and CHASE-SAME hold. HEARS, PAGE and D3-SONG hold, so the fly's model hears the passer's song, and the page hears it as node does.
- SAFE misses: the left Giant Fiber spiked on all 100 days.

| row | forecast | result |
|---|---|---|
| NET | 97% | **HOLDS.** 12a's circuit (sha256 ef3fe637…; 865 cells, 10,483 edges), every edge's signed count by 22.2's rule. 337 edges are negative, from AVLP761m 148, AVLP762m 136 and AVLP763m 53 |
| CHASE-SAME | 97% | **HOLDS.** The chases with the song equal stage 10's on 100 of 100 (the seven scores, and days 0 to 9's every tick) |
| HEARS | 80% | **HOLDS.** A spike of the song relay on 100 of 100 days (bound 95) |
| SAFE | 3% | **MISSES.** No Giant Fiber spike on 0 of 100 days (bound 95) |
| PAGE | 93% | **HOLDS.** The page's days 0 to 19 equal node's on 20 of 20. C1′'s largest difference was 1.4e-13 |
| D3-SONG | 85% | **HOLDS.** Median 1.20 ms (bound 10) and p95 1.70 ms (bound 20), over 16,000 ticks. The longest took 6.70 ms |
| GF-LEFT | 95% | **HOLDS.** Of the 100 days with a GF spike, the left GF spiked first or alone on 100 |
| GF-FIRST | 90% | **HOLDS.** At 0°, the left GF spiked out to 2 cm, and no left relay cell spiked beyond it |
| RIGHT-QUIET | 85% | **HOLDS.** No day with a spike of the right relay (11 cells) |
| VPN1 | 15% | **MISSES.** No day with a vPN1 spike (bound 50) |
| PC1-QUIET | 90% | **HOLDS.** No pC1 spike on 100 of 100 days (bound 95) |
| DNA02-QUIET | 95% | **HOLDS.** No DNa02 spike on 100 of 100 (bound 95) |
| A1-QUIET | 80% | **HOLDS.** No AMMC-A1 spike on 100 of 100 (bound 95) |
| HEARD (claim) | 65% | **SUPPORTED** |
| SAFE (claim) | 3% | **NOT SUPPORTED** |

**The forecasts' score** (Brier, from the reader's line, checked by code against 22.4's table): **0.0216 over 14 terms** (the thirteen rows and HEARD).
- All 14 went as forecast. The twelve forecast above 50% held or came, and SAFE (3%) and VPN1 (15%) missed.
- HEARD's 65% gave 0.1225 of the sum 0.3026. HEARS's 80% and A1-QUIET's 80% gave 0.04 each.
- Stage 9's score was 0.0785 and stage 10's 0.0600. Stage 12a's second read scored 0.2363, and 12a′'s 0.1996.

**Reported** (from the reader's lines; the ranges, medians and counts by code from them):
- **The relay:** the left relay spiked on all 100 days, 2 to 289 spikes a chase (median 231.5). The right relay never spiked.
  - Its first spike came at ticks 51 to 752 (median 82).
  - The passer was then 0.36 to 1.22 cm away (median 0.88), within 10° of straight ahead (−10.0° to 9.8°).
- **The Giant Fiber:** the left GF spiked on all 100 days, 68 to 225 spikes a chase (median 214). The right GF never spiked.
  - Its first spike came at ticks 8 to 252 (median 55), with the passer 1.03 to 2.99 cm away (median 1.48), at bearings from −85.9° to 144.6°.
- **Which came first:** the left GF's first spike came before the left relay's on all 100 days, by 3 to 500 ticks (median 22.5). No day had them on the same tick.
- **No other recorded group spiked,** on any day: not AMMC-A1, vPN1, pC1 or DNa02.
- **The JO cells' rates** over a chase:

| JO cells | lowest | median | highest |
|---|---|---|---|
| left JO-A | 4.8 Hz | 17.8 Hz | 18.8 Hz |
| left JO-B | 4.8 Hz | 17.8 Hz | 18.7 Hz |
| right JO-A | 4.8 Hz | 17.7 Hz | 19.1 Hz |
| right JO-B | 5.0 Hz | 17.65 Hz | 18.6 Hz |

  - No other JO cell spiked.
- **The passer:** its least distance was 0.178 to 0.966 cm (median 0.297). On 67,482 of the 80,000 ticks (84.35%, computed), s_L or s_R was at 1, and both medians were 1.
- **The grid** (the singer held still for 1 s at each of the 64 places):
  - **At 0°:** the left GF spiked 29, 30, 29, 27, 16, 4 and 2 times from 0.3 to 2 cm, and not at 3 cm. The left relay spiked 35, 23, 32 and 10 times from 0.3 to 1 cm, and not from 1.25 cm.
  - **The left GF by the left drive:** it spiked in every case with s_L at 0.088 or more. It also spiked once in 1 of the 4 cases at 0.026, and once in 1 of the 2 at 0.037: at 3 cm, at 180° and at 135°.
  - **The left relay by the left drive:** it spiked in every case with s_L at 0.707 or 1, in 1 of the 2 at 0.512, in 1 of the 4 at 0.362, and in none below.
  - **In the 16 cases with s_L near 0** (+45° and −135°), the left JO cells never spiked, and no recorded cell spiked, whatever s_R was.
  - Nowhere in the grid did the right relay, the right GF, AMMC-A1, vPN1, pC1 or DNa02 spike.
- **The page's chase ticks with the song:** the song's share had a median of 1.10 ms and a p95 of 1.40 ms, over the same 16,000 ticks. The chase's step alone had a median of 0.000 ms on each of the 20 days, as on stage 10's page.

**What it says** (the inferences labelled):
- **The song is heard, by the left ear.** The relay answered on every chase, the page heard it as node did, and the song's share of a tick was about a millisecond (median 1.10 ms).
- **But the circuit's first answer to the song is the Giant Fiber's.** On every chase the left GF spiked first, from as far as 3 cm away, at bearings from −86° to 145°. So, in this model, a singing passer this close would set off the escape if the ear's GF drove the takeoff (an inference: 12b draws the ear's GF and does not wire it to the jump, which is why CHASE-SAME holds).
- **This is what 22.1 and 22.4 expected.** SAFE was forecast at 3%, and the try-out (22.7) had no safe chase in 20.
- **The courtship side stayed silent.** vPN1, pC1 and DNa02 never spiked. The relay's spikes, as this model sends them, do not bring vPN1 to a spike (an inference from 100 chases and 64 places).
- **The right ear's input moved nothing recorded.** The right JO cells fired at the left's rates, but the right relay and the right GF never spiked, and the 16 grid cases with the right ear alone moved no recorded cell. 22.4's reasons for RIGHT-QUIET (85%) and GF-LEFT (95%) were the right cells' few JO synapses: 29 from JO-B for the right relay's best-fed cell, and 29 for the right GF.
- **Against the try-out:** its 20 chases had shown heard 20, safe 0 and vPN1 0, and the registered 100 agree.
  - On the grid, the left GF spiked at lower drives here than on the try-out: at s_L 0.088 in 4 of 4 cases, against 2 of 4, and once each at 0.026 and 0.037, where the try-out had none.
  - The grid's LIF seeds differ between the two, so this would be the spikes' scatter (an inference).

**NOT CHECKED (the read):**
- Whether a real fly's Giant Fiber answers a song this way. The model's GF is the connectome's cell, run with Shiu et al.'s LIF; it is not a measurement.
- The jump: 12b draws the ear's GF and does not wire it to the takeoff.
- The near field's falloff: 22.2 chose s₀ = (1 cm / r)³, and no other falloff was tried.
- Where the relay's spikes go beyond the recorded groups.
- Whether the sound is heard as pips (no speaker here), and any browser but this container's headless Chromium (as 22.7 says).

## 23. STAGE 12a′ REGISTRATION: where JO-A's synapses go (2026-12-23, written after section 22 and before any code for it; nothing of the JO cells' outputs beyond 21.11's has been read; Keith: "then check where JO-A's synapses go")

**What this is.** A follow-up of 12a, not a stage of the day. 21.11 left three readings of ESCAPE's reversal, which its read could not tell apart:
1. the male's ear is wired unlike the female's;
2. the release's JO-A and JO-B are not Kim's A and B cell for cell;
3. JO-A is under-built or under-typed in the release.

12a's circuit holds only 21.2's cells. In it, JO-A gives the relay 18 synapses, AMMC-A1 6 and the GF 3, from 50 cells. Where the rest of JO-A's synapses go, if there is a rest, is not known.

**The question.** Every output synapse of every JO cell, to any body in the release: how many does JO-A make a cell, against JO-B and the other subgroups, and onto what?
- **Reading 3** says JO-A makes few.
- **Readings 1 and 2** say it makes them elsewhere. The targets would say where, but not which of the two is right.

### 23.1 What was read or seen before this registration (said first)

- **12a's read (21.11), whole.** Of JO-A's outputs, it showed only those onto 21.2's cells outside JO:
  - the relay 18, from 9 of the 50 cells;
  - the GF 3, from 2;
  - AMMC-A1 6;
  - JO-B 0 (NO-AB).
- **The circuit file also holds every edge among the JO cells.** JO-A onto JO-A and onto the other subgroups is in it, but the reader printed none of it, and I have not read it.
- **The transmitters** (21.11): of JO-A's 50 cells, 26 are predicted acetylcholine, 18 have none and 6 unclear. JO-B: 75, 6 and 7, of 88. The other JO: 500 and 34 none, of 534.
- **`giant-fiber-input-signs.json`:** FETCH checked each JO type's synapses onto each DNp01 against it (21.11, check 13). Only "34 JO types" was printed, so no type's count onto the GF has been seen.
- **The three tables** are in scratch as 12a's fetch left them, checked then against PROVENANCE.md's sha256. Nothing has been read from the weights table since 12a's extract.
- **No code for this exists.**

### 23.2 Fixed choices

**The fetch** (new, recorded in PROVENANCE.md as 12a's was):
- **the tables:** 12a's three (21.2), by file name and sha256;
- **the cells:** every body whose type begins "JO-": 21.1's 672, with each one's type, rootSide, statusLabel and predicted transmitter;
- **the edges:** every row of the weights table whose presynaptic body is one of them, onto any body, with its weight;
- **the targets:** each target body's type (none if untyped), instance, somaSide and rootSide, from the annotations;
- **the tool:** a new `tools/maleCnsJoOutExtract.py`, after `tools/maleCnsEarExtract.py` (left as it is). It downloads nothing, stops when a body is in the annotations twice, and prints counts, no weight;
- **the output:** `vendor/male-cns/jo-outputs.json`. It runs twice, and the two must give the same bytes but for `fetchedAt`. It is committed unread with its record, `brain/flyDay-stage12a-jo.fetch.json`.

**The groups.**
- JO-A is the types beginning "JO-A", JO-B those beginning "JO-B", and the other JO every other type beginning "JO-" (21.2).
- A target is **JO** if its type begins "JO-". It is **the circuit** if it is one of 12a's circuit cells that is not JO. Otherwise it is **elsewhere**.
- A JO cell's side is its rootSide. A target's side is its somaSide, or its rootSide if it has none.

**The counts.** A group's output is the sum of its cells' edge weights onto every target. Per cell divides by the group's number of cells: 50, 88 and 534, counting every cell, whether or not it has an edge. Comparisons are by cross-multiplied whole numbers, as in 21.7.

### 23.3 Rows

| row | what | rule |
|---|---|---|
| **FETCH** (integrity) | The three tables' names and sha256 against PROVENANCE.md's, and all 25,568,639 rows read. The extract run twice and equal but for `fetchedAt`, and the committed file is the extract. The record is this section's. The JO cells are the circuit's 672 JO cells: the same bodies, types and sides. Every edge from a JO cell onto a circuit cell is the circuit's, with its weight, and every circuit edge from a JO cell is here | All hold, or nothing is read |
| FEW | Per cell, JO-A's output against JO-B's | Predicted: JO-A's is at most half of JO-B's |
| NT-FEW | Per cell, the output of JO-A's cells with no predicted transmitter, against those predicted acetylcholine | Predicted: at most half |
| TYPED | Per cell, JO-A-unclear's output (24 cells) against the typed JO-A cells' (26) | Predicted: at most half |
| TOP-JO | JO-A's output onto JO targets, as a share of its whole output | Predicted: the largest of the three classes (JO, the circuit, elsewhere) |
| B-TYPE | JO-B's synapses onto the GF (both DNp01s), by JO-B type | Predicted: one type gives at least half |
| reported | see below | - |

**Reported, not rows:**
- every JO group's output per cell, pooled and by side, and each JO type's;
- the share of each group's cells that have no output edge at all;
- JO-A's 20 largest target types, with synapses, cells reached and share, and JO-B's beside them;
- each group's output by class (JO, the circuit, elsewhere), and JO-A's onto JO by subgroup;
- JO-B's synapses onto each GF by JO-B type, and JO-A's by JO-A type;
- each JO-A type's output per cell, and by transmitter (acetylcholine, none, unclear).

**What the read can say** (rules fixed now; inferences, not verdicts):
- **Reading 3 gains** if FEW holds: JO-A makes few synapses a cell, so it makes few onto the GF too. **It loses** if FEW misses.
- **If FEW misses,** JO-A makes its synapses, and the targets say where. Readings 1 and 2 gain, and this read cannot tell them apart.
- **NT-FEW holding** would tie the missing transmitter predictions to missing synapses. Under-built cells make no presynapses to predict from (an inference).
- **B-TYPE holding** would put most of JO-B's input to the GF in one type, which could be cells that Kim would call JO-A. It is a hint toward reading 2, not a test of it.
- There is no verdict and no claim.

### 23.4 Forecasts (written now, before any code for this)

| row | forecast | why |
|---|---|---|
| FETCH | 95% | 12a's route on 12a's tables, with one change: the edges taken by their source alone. The cross-check is strict |
| FEW | 65% | JO-A gives the relay, AMMC-A1 and the GF 27 synapses in all (0.54 a cell), and 36% of its cells have no predicted transmitter, against 7% of JO-B's. But JO-A may make its synapses onto other JO or elsewhere |
| NT-FEW | 80% | A transmitter is predicted from a cell's presynapses. A cell with none predicted should have few |
| TYPED | 65% | A cell left unclear is likely the less complete one. But 24 of JO-A's 50 are unclear, too many to be strays |
| TOP-JO | 50% | JO axons run together in the antennal nerve and the AMMC. But NO-AB found no synapse between JO-A and JO-B |
| B-TYPE | 40% | JO-B has eight types, and 24 of its 88 cells reach the GF (21.11) |

**The Brier score:** over FETCH and the five rows (6 terms). If FETCH misses, nothing is read, and the score is FETCH's alone.

### 23.5 The build (after this commit), the fetch, the read, the cost

- **New:**
  - `tools/maleCnsJoOutExtract.py`: the extract (23.2);
  - `brain/flyJoOut.mjs`: the constants, the groups and classes, FETCH (with the cross-check against `ear-circuit.json`), the rows, the report and the Brier score;
  - `tools/flyJoOutFetch.mjs`: it hashes the tables and stops unless all three are PROVENANCE.md's, runs the extract twice, compares the runs, copies the file and writes the record;
  - `tools/flyDayStage12aJoAgg.mjs <outputs> <record>`: the one reader, committed before the fetch;
  - `tools/ship/flyJoOut-selfcheck.mjs`: the pure gate, on made-up tables that pyarrow writes, never the release's. It also checks this section's words;
  - `tools/flyJoOutSweep.mjs`: its mutation sweep.
- **Then the fetch,** from the tables in scratch, checked by sha256. The file, its record and the PROVENANCE.md entry are committed unread.
- **Then the read:** `node tools/flyDayStage12aJoAgg.mjs vendor/male-cns/jo-outputs.json brain/flyDay-stage12a-jo.fetch.json`, once, as 23.8.
- **Cost:** nothing downloaded. A few minutes an extract (the 25 million rows). The file should be at most a few megabytes. The sweep under an hour.
- **The note's gates** gain this one.

### 23.6 NOT CHECKED (planned)

- **Which of readings 1 and 2 is right.** Outputs alone cannot say. It would take the cells' shapes (the AMMC zones that Kim's names come from) or recordings.
- **JO-A's inputs.**
- **The weak synapses** that the significant-only table drops.
- **Electrical synapses.**
- **What the targets do.** Their types are reported by name only.
- **Whether the right side is under-built** (21.11's left-heavy counts): reported by side, not weighed.

### 23.7 The build, and what was settled before the fetch (said first)

**Built** (after 23's commit, 61ff0b841; the fetch has not run, and nothing of the JO cells' outputs has been read):
- `tools/maleCnsJoOutExtract.py`: the extract (23.2), after `tools/maleCnsEarExtract.py` (left as it is).
  - It keeps a row of the weights table when its presynaptic body is a cell, whatever the target.
  - It writes each target with its annotation, or with all four fields none when no annotation holds it, and counts those.
  - It stops, writing nothing, on an empty prefix, a prefix with no cell, or a cell or a target in the annotations twice.
  - It prints how many cells, edges, targets and rows: no weight.
- `brain/flyJoOut.mjs`: `JOOUT` (23's choices), the groups, sides, transmitters and classes, the counts, the five rows, 23.3's rules for the readings, the Brier score and FETCH.
- `tools/flyJoOutFetch.mjs`: the fetch, as 23.5 has it, after `tools/flyEarFetch.mjs`. It writes `vendor/male-cns/jo-outputs.json` and the record `brain/flyDay-stage12a-jo.fetch.json`.
- `tools/flyDayStage12aJoAgg.mjs`: the reader (`<outputs> <record>`). It reads 12a's circuit from its place, for FETCH's cross-check and the target classes.
- `tools/ship/flyJoOut-selfcheck.mjs`: the gate, 96 checks. `tools/flyJoOutSweep.mjs`: its sweep, 259 mutants.

**Added to FETCH, before the fetch** (each makes it stricter; 23.3's checks are all there):
- each table's file name is checked as well as its sha256, and the record must name the same three tables;
- the outputs and 12a's circuit were made from the same three tables;
- the outputs' prefix is "JO-", and every cell's type begins with it;
- JO-A has 50 cells and JO-B 88, as well as the 672 in all;
- every edge comes from one of the cells, once a pair, with a whole weight above 0, and the targets are exactly the edges' targets, each once;
- every target that is a circuit cell has the circuit's type, instance, somaSide and rootSide, and the counts in the file's head are the file's own.

So FETCH has 13 checks.

**Settled now, where 23 did not say** (each choice was made before any of the outputs were read):
- **A JO cell's side** is its rootSide, as in 21.7: only L and R count. In the by-side report, a cell with neither is counted apart, as "none".
- **A target's side** (23.2): no row uses it, and nothing in 23.3's report does, so nothing computes it. The extract still writes each target's somaSide and rootSide.
- **No predicted transmitter** (NT-FEW) means a cell with no consensus, as 21.11 counted them (18 of JO-A's 50). "Unclear" is its own value, and is on neither side of NT-FEW.
- **TYPED:** the unclear cells are the type `JO-A-unclear`, and the typed cells are every other JO-A type.
- **TOP-JO's "the largest"** is strict: a tie with either other class is not the largest.
- **A type** is the release's type as it stands, so JO-B has eight, as 23.4 counts them: JO-B1_a, JO-B1_b and JO-B1_c are three types, not one.
- **B-TYPE** sums each JO-B type over both GFs. The GFs are the two DNp01s of 12a's circuit.
- **The report:**
  - "JO-A's onto JO by subgroup" is given two ways: by group (JO-A, JO-B, the other JO), and by each JO type it reaches.
  - "each JO-A type's output ... by transmitter" is given pooled and type by type.
  - In the target-type lists, a target with no type, or with no annotation, counts as "(untyped)". A share is of the group's whole output. Ties go by name.
- **The fetch's arguments:** a flag given without its value is refused. The gate caught that the pattern copied from `tools/flyEarFetch.mjs` took a bare `--python` as `python3`. That tool is left as it is.

**The gate** works on a made-up world:
- 672 JO cells: JO-A 50 (24 of them JO-A-unclear), JO-B 88, the other JO 534;
- 12 circuit cells and 6 targets elsewhere, one of them in no annotation;
- two bodies that neither extract may take (`CB10780` and `XJO-A1`).

Every count it expects is written in it by hand. Among its checks:
- each row at its bound, both ways;
- 44 faults, each making FETCH miss exactly its own checks;
- the reader's 30 lines after FETCH, one by one;
- each of the five rows turned alone;
- the extract on made-up Feather tables (pyarrow), and the five cases where it must stop (no prefix, an empty one, one with no cell, a cell or a target twice);
- the fetch and the reader end to end in copies, where 12a's own extract makes the copy's circuit from the same tables.

Its first run passed 94 of 95 checks: the failure was the `--python` case above. Planning the mutants then showed three FETCH sub-checks that no fault reached alone, so three faults and one argument case were added. The gate runs in about 8 seconds.

**The sweep.** The first sweep (two copies of the engine, the gate green unmutated in each) turned 257 of the 259 mutants red. Two stayed green, and each showed a gap in the gate's made-up data:
- **M185** swapped JO-A and JO-B in the reader's line of JO-A's output onto JO by subgroup. In the made-up world JO-A gives each of the two 3 synapses, so the swap printed the same line. The gate gained a check on a world where they differ (5 and 3).
- **M239** made the extract read only the first 600 rows of the transmitter table. The made-up table held the world's cells alone, fewer than 600 rows. It now has 700 rows of other bodies first, as the release's table holds far more bodies than the cells.

That made the gate 96 checks. The second sweep ran all 259 against the gate as committed, in two new copies, with the gate green unmutated in each. **All 259 were red** (130 of 130 and 129 of 129), M185 and M239 each on its new check. The two sweeps took 17 and 18 minutes, by their output files' times.

**The note's gates** become 15 with this one (96 checks).

**Not checked by the build:** the extract on the real tables (that is the fetch), and how long it takes on 25 million rows.

### 23.8 The registered read: FEW did not come. The typed JO-A cells make many synapses, and almost none reach the GF

**Said first:** before the read, the fetch's printed line was seen (672 cells, 51,059 edges, 3,282 targets, 0 not in the annotations, 25,568,639 rows read), as were the record's versions, hashes and times (PROVENANCE.md). Nothing else of the file was seen. 23.7's choices were all made before the fetch.

**Done, in order:**
1. The build was committed (7c4a25e1b), with the 15 note gates green.
2. The fetch ran once, with nothing else running: 16 s, two extracts of 2.2 s each, the same but for `fetchedAt`. The file, its record and the PROVENANCE.md entry were committed unread (4694f68ad), with the six gates that read PROVENANCE.md green.
3. The read ran once: `node tools/flyDayStage12aJoAgg.mjs vendor/male-cns/jo-outputs.json brain/flyDay-stage12a-jo.fetch.json`.

**The reader's output, whole:**

```
[flyDayStage12aJoAgg] stage 12a′ (section 23): vendor/male-cns/jo-outputs.json, brain/flyDay-stage12a-jo.fetch.json, vendor/male-cns/ear-circuit.json
FETCH (integrity) HOLDS
  held   the outputs' annotations table is PROVENANCE.md's (body-annotations-male-cns-v1.0-minconf-0.5.feather, 2177e246113e...)
  held   the outputs' weights table is PROVENANCE.md's, all its rows read (connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather, 5c536423a62a... (25568639 rows))
  held   the outputs' neurotransmitters table is PROVENANCE.md's (body-neurotransmitters-male-cns-v1.0.feather, 95c928922066...)
  held   the fetch hashed the same three tables (2177e246113e, 5c536423a62a, 95c928922066)
  held   the record is stage 12a′'s fetch (fly-day-stage12a-jo, section 23)
  held   the extract ran twice and gave the same outputs but for fetchedAt (28c1327306f2 | 28c1327306f2)
  held   the committed outputs are those outputs (28c1327306f2)
  held   the outputs and 12a's circuit were made from the same three tables
  held   its cells are every body whose type begins JO- ("JO-", 672 cells)
  held   they are 12a's circuit's JO cells, the same bodies, types and sides: 672, JO-A 50 and JO-B 88 (21.1) (672 (circuit 672), 50, 88)
  held   every edge comes from one of its cells, once a pair, and its targets are its edges' targets, each once (51059 edges, 51059 pairs, 3282 targets)
  held   every edge from a JO cell onto a circuit cell is the circuit's, with its weight, and every circuit edge from a JO cell is here (4545 here, 4545 in the circuit)
  held   every target that is a circuit cell has the circuit's type, instance, somaSide and rootSide; the counts in the head are the file's (561 such targets)
THE CELLS: JO-A 50 (L 18, R 32), JO-B 88 (L 59, R 29), the other JO 534 (L 271, R 263); 51059 edges out of them onto 3282 targets (0 not in the annotations)
FEW (predicted) DID NOT COME: JO-A's output per cell 354.980 (17749 synapses, 50 cells) against JO-B's 252.284 (22201, 88) (predicted: at most half of JO-B's)
NT-FEW (predicted) CAME: JO-A's cells with no predicted transmitter 0.000 a cell (0, 18 cells) against those predicted acetylcholine 682.500 (17745, 26) (predicted: at most half)
TYPED (predicted) CAME: JO-A-unclear 0.167 a cell (4, 24 cells) against the typed JO-A cells' 682.500 (17745, 26) (predicted: at most half)
TOP-JO (predicted) DID NOT COME: JO-A's output onto JO 225 (1.3%), the circuit 137 (0.8%), elsewhere 17387 (98.0%) (predicted: JO the largest of the three)
B-TYPE (predicted) CAME: JO-B onto the GF (both DNp01s) 695; the largest type JO-B1_a 545 (78.4%); by type JO-B1_a 545, JO-B1_c 148, JO-B3 2 (predicted: one type gives at least half)
WHAT THE READ CAN SAY (23.3's rules, fixed before the fetch; inferences, not verdicts):
  reading 3 (JO-A under-built or under-typed in the release) LOSES (FEW did not come)
  readings 1 and 2 (the male wired unlike the female; the release's JO-A and JO-B not Kim's A and B) GAIN: JO-A makes its synapses, and the targets say where; this read cannot tell the two apart
  NT-FEW came: the missing transmitter predictions go with missing synapses (under-built cells make no presynapses to predict from: an inference)
  B-TYPE came: most of JO-B's input to the GF is one type's, which could be cells Kim would call JO-A: a hint toward reading 2, not a test of it
  there is no verdict and no claim
BRIER over 6 (FETCH and the five rows): 0.1996 (FETCH 0.95 -> 1, FEW 0.65 -> 0, NT-FEW 0.8 -> 1, TYPED 0.65 -> 1, TOP-JO 0.5 -> 0, B-TYPE 0.4 -> 1)
REPORTED (23.3; not rows):
  output per cell, pooled and by side: JO-A 354.980 (L 937.167 over 18 cells, R 27.500 over 32); JO-B 252.284 (L 357.814 over 59 cells, R 37.586 over 29); the other JO 421.522 (L 588.557 over 271 cells, R 249.407 over 263)
  each JO-A type's output per cell (cells): JO-A-unclear (24) 0.167, JO-A1 (8) 384.250, JO-A2 (13) 778.538, JO-A3 (2) 1818.500, JO-A4 (3) 304.333
  each JO-B type's output per cell (cells): JO-B-unclear (13) 1.308, JO-B1_a (17) 261.059, JO-B1_b (12) 131.333, JO-B1_c (10) 296.000, JO-B2 (9) 310.111, JO-B3 (12) 311.667, JO-B4_a (3) 522.667, JO-B4_b (12) 425.917
  each other JO type's output per cell (cells): JO-CA1 (10) 243.100, JO-CA2 (9) 435.444, JO-CL (19) 319.947, JO-CM (30) 437.600, JO-DA (5) 343.600, JO-DP (3) 257.000, JO-ED1 (18) 457.833, JO-ED2_a (38) 466.421, JO-ED2_b (21) 795.000, JO-ED2_c (14) 703.714, JO-EV1 (50) 577.380, JO-EV2 (36) 534.444, JO-EV3 (45) 751.756, JO-EV4 (1) 542.000, JO-EV5 (23) 632.957, JO-EV6 (21) 531.952, JO-FD1 (4) 554.000, JO-FD2 (4) 387.500, JO-FV (70) 268.114, JO-mz (11) 924.636, JO-unclear (102) 35.500
  cells with no output edge: JO-A 22 of 50 (44.0%), JO-B 7 of 88 (8.0%), the other JO 57 of 534 (10.7%)
  JO-A's output by class: JO 225 (1.3%), the circuit 137 (0.8%), elsewhere 17387 (98.0%)
  JO-B's output by class: JO 870 (3.9%), the circuit 2181 (9.8%), elsewhere 19150 (86.3%)
  the other JO's output by class: JO 6954 (3.1%), the circuit 1344 (0.6%), elsewhere 216795 (96.3%)
  JO-A onto JO, by subgroup: JO-A 221, JO-B 0, the other JO 4; by target type: JO-A2 171, JO-A3 24, JO-A1 23, JO-A4 3, JO-mz 2, JO-DA 1, JO-EV3 1
  JO-A's 20 largest target types (synapses, cells reached, share of its output): SAD108 798, 2, 4.5%; SAD097 717, 2, 4.0%; GNG301 711, 2, 4.0%; AN08B007 529, 2, 3.0%; SAD107 521, 2, 2.9%; CB4176 465, 6, 2.6%; CB0307 460, 2, 2.6%; DNg29 414, 2, 2.3%; CB0591 412, 4, 2.3%; SAD103 395, 1, 2.2%; CB3364 379, 3, 2.1%; WED196 370, 1, 2.1%; AVLP609 359, 2, 2.0%; WED190 345, 1, 1.9%; CB4248 323, 5, 1.8%; SAD096 320, 1, 1.8%; CB3024 307, 7, 1.7%; DNg24 301, 2, 1.7%; WED117 301, 7, 1.7%; SAD112_c 292, 2, 1.6%
  JO-B's 20 largest target types (synapses, cells reached, share of its output): SAD001 991, 10, 4.5%; DNp01 695, 2, 3.1%; AMMC035 691, 9, 3.1%; GNG636 598, 4, 2.7%; CB1076 584, 6, 2.6%; SAD051_b 569, 7, 2.6%; SAD064 560, 6, 2.5%; AMMC034_a 489, 3, 2.2%; SAD051_a 479, 7, 2.2%; SAD057 479, 12, 2.2%; CB0758 413, 4, 1.9%; SAD053 404, 2, 1.8%; DNg29 388, 2, 1.7%; CB2789 386, 4, 1.7%; SAD052 339, 4, 1.5%; AMMC023 336, 4, 1.5%; DNge145 330, 4, 1.5%; WED025 303, 6, 1.4%; CB4094 293, 5, 1.3%; SAD103 279, 1, 1.3%
  onto the GF 10001, by type: JO-A: JO-A-unclear 1; JO-B: JO-B1_a 27, JO-B1_c 2; the other JO: none
  onto the GF 10010, by type: JO-A: JO-A2 2; JO-B: JO-B1_a 518, JO-B1_c 146, JO-B3 2; the other JO: JO-CA1 10, JO-CA2 1
  JO-A by predicted transmitter (cells, output per cell): acetylcholine 26, 682.500; none 18, 0.000; unclear 6, 0.667
  each JO-A type by predicted transmitter (cells, output per cell): JO-A-unclear: none 18, 0.000; unclear 6, 0.667 | JO-A1: acetylcholine 8, 384.250 | JO-A2: acetylcholine 13, 778.538 | JO-A3: acetylcholine 2, 1818.500 | JO-A4: acetylcholine 3, 304.333
  the file: 672 cells, 51059 edges, 3282 targets (0 not in the annotations), of 25568639 rows read; fetched 2026-12-23T14:46:35.266500+00:00
```

**The rows:** FETCH held on all 13 checks. There is no verdict. The numbers are the reader's:

| row | kind | result | the numbers | forecast (23.4) |
|---|---|---|---|---|
| FETCH | integrity | HOLDS | all 13 checks; the 4545 edges from JO cells onto 12a's circuit's cells are the circuit's own, with their weights | 95% |
| FEW | predicted | DID NOT COME | per cell, JO-A 354.980 (17,749 synapses, 50 cells) against JO-B 252.284 (22,201, 88) | 65% |
| NT-FEW | predicted | CAME | JO-A's 18 cells with no predicted transmitter make 0 synapses; its 26 acetylcholine cells make 682.500 a cell | 80% |
| TYPED | predicted | CAME | JO-A-unclear 0.167 a cell (4 synapses, 24 cells) against the typed JO-A cells' 682.500 (17,745, 26) | 65% |
| TOP-JO | predicted | DID NOT COME | JO-A's output onto JO 225 (1.3%), 12a's circuit 137 (0.8%), elsewhere 17,387 (98.0%) | 50% |
| B-TYPE | predicted | CAME | JO-B onto the GF 695, JO-B1_a's 545 of it (78.4%) | 40% |

**The Brier score:** 0.1996 over six terms (FETCH and the five rows). A forecast of 50% on every term would have scored 0.2500 (computed). TOP-JO's term is 0.25 either way, since its forecast was 50%.

**What the read can say, by 23.3's rules (fixed before the fetch):**
- **Reading 3** (JO-A under-built or under-typed in the release) **LOSES:** FEW did not come.
- **Readings 1 and 2** (the male wired unlike the female; the release's JO-A and JO-B not Kim's A and B) **GAIN.** This read cannot tell them apart.
- **NT-FEW came:** the missing transmitter predictions go with missing synapses. JO-A's 18 cells with no prediction have no output synapse in this table.
- **B-TYPE came:** one type, JO-B1_a, gives most of JO-B's input to the GF. It could be cells that Kim would call JO-A. That is a hint toward reading 2, not a test of it.
- There is no verdict and no claim.

**What it says beyond the rules (inferences, labelled as such):**
- **The release's JO-A is two sets of cells.**
  - The 26 typed cells (JO-A1 to JO-A4) make 17,745 of JO-A's 17,749 synapses. That is 682.500 a cell, more than JO-B's 252.284.
  - The 24 JO-A-unclear cells make 4 synapses in all, and 22 of the 50 JO-A cells have no output edge.
  - 23.3's rule took reading 3 as a statement about JO-A as a whole, and on that it loses. As a statement about the unclear half alone, the numbers fit it: TYPED and NT-FEW came. The rule was fixed before the fetch, and it stands.
- **12a's ESCAPE miss does not come from too few synapses.** The 26 typed JO-A cells give the two GFs 2 synapses (JO-A2, onto the left GF 10010), and the unclear cells give 1 (onto the right GF 10001). JO-B gives them 695. The typed cells make their synapses, and almost none of them reach the GF.
- **Their synapses go elsewhere, spread wide.**
  - 98.0% of JO-A's output goes to bodies that are neither JO cells nor 12a's circuit.
  - The largest target type, SAD108, takes 4.5% and the 20th, SAD112_c, 1.6%.
  - By name prefix, counted by code from the list of 20: six SAD types, six CB, three WED, two descending (DNg29, DNg24), and one each of GNG, AVLP and AN.
  - What these targets do is not asked here (23.6).
- **JO-A and JO-B share only two of their 20 largest target types:** DNg29 (JO-A 414, JO-B 388) and SAD103 (395 and 279). JO-B's list holds two of the song relay's four types (SAD051_a and SAD051_b) and the GF (DNp01, its second largest). JO-A's holds none of the relay's types and not the GF.
- **JO-A's synapses onto JO are onto JO-A.** Of its 225 onto JO, 221 are onto JO-A cells (JO-A2 171), 4 onto the other JO, and none onto JO-B.
- **Every group's output is lopsided by side.**
  - Per cell, left against right: JO-A 937.167 against 27.500, JO-B 357.814 against 37.586, the other JO 588.557 against 249.407.
  - Section 23 has no row on sides, and 23.6 left them unweighed. FEW does not turn on them: on each side alone, JO-A's output per cell is more than half of JO-B's (computed from these four numbers).
  - With 21.11's finding that the left carries most of everything, this fits a right side less complete in the release. This read does not weigh that.
- **For 12b** (section 22, registered, not built):
  - Its circuit is 12a's 865 cells. It holds 2.0% of JO-A's output (225 + 137 of 17,749) and 13.7% of JO-B's (870 + 2181 of 22,201), both computed.
  - A song in 12b would drive the GF through JO-B, as 21.11 said. Most of what both subgroups do in this male lies outside the circuit that 12b models.

**The cost** (23.5 estimated a few minutes an extract, a file of at most a few megabytes, and a sweep under an hour):
- the fetch took 16 s, with extracts of 2.2 s each;
- the file is 1.3 MB;
- the two sweeps took 17 and 18 minutes;
- nothing was downloaded.

**NOT CHECKED (23.8):**
- which of readings 1 and 2 is right (23.6). It would take the cells' shapes (the AMMC zones that Kim's names come from) or recordings;
- whether the typed JO-A cells reach the GF in two steps, through their targets. No path longer than one synapse was counted;
- the weak synapses that the significant-only table drops (23.6). A JO-A to GF link made only of weak synapses would not be here;
- electrical synapses (23.6): the tables count chemical synapses only;
- JO-A's inputs (23.6);
- what the targets do (23.6). They are reported by name only;
- whether the right side is under-built (23.6): reported by side, not weighed;
- JO-A's types by side. The report does not split them, so this read does not show which side the 24 unclear cells are on;
- how many targets have no type. All 3,282 are in the annotations, and "(untyped)" is in neither list of 20, but the rest was not looked at.

## 24. STAGE 12a″ REGISTRATION: does JO-A reach the Giant Fiber in two steps? (2026-12-23, written after 23.8's read and before any code for it; no input of any GF input has been computed for this; Keith: "register 2 step check and also build 12b")

**Stage 12a″ is defined here, and this reading is mine.** Keith can redirect it.

**Where things stand.**
- 23.8 found that the release's typed JO-A cells make many synapses, 682.500 a cell, and give the two GFs 2. 98.0% of JO-A's output goes to bodies outside JO and 12a's circuit.
- 23.8's NOT CHECKED asks whether JO-A reaches the GF in two steps, through its targets. That is this section's question.
- 12b (section 22) is built as registered, and does not wait on this. 12b's circuit is 12a's cells, so a two-step route outside them is not in its model. 22.3 names inhibition from cells outside 12a's circuit as the first candidate if SAFE misses.

**The question.** Through the GF's direct inputs, how strongly do JO-A and JO-B reach each GF in two steps, and with which sign?

### 24.1 What was read or seen before this registration (said first)

- **23.8's output, whole.** For this section:
  - JO-A's direct synapses onto the GFs are 3: 2 onto the left (10010), 1 onto the right (10001). JO-B's are 695, and onto the left GF JO-A and JO-B give 668 together (21.11).
  - JO-A's 20 largest target types include **CB0307 (460), SAD096 (320) and SAD107 (521)**.
  - JO-B's include **SAD064 (560), SAD053 (404)**, the relay's SAD051_a and SAD051_b, and DNp01 itself (695).
- **The visual work, read on 2026-11-30 and recalled now from `brain/FLY_VISUAL_INPUTS_WIP.md`** (the same three tables):
  - **FOLLOW-UP 1:** the GFs' inputs are 1,455 rows from 1,261 cells, 36,735 synapses. By the input cell's transmitter: acetylcholine 23,468 (63.9%), GABA 11,191 (30.5%), glutamate 1,928 (5.2%). Its largest types include SAD064, 1,215 synapses, acetylcholine.
  - **FOLLOW-UP 2:** the GABAergic input types with at least 200 synapses onto the GFs are SAD073, CL367, AN12B001, GNG300, SAD109, LHAD1g1, SAD091, **CB0307**, AVLP202, IN00A062, **SAD096**, SAD023, CB4179 and **SAD107**.
  - FOLLOW-UP 2 also weighed what drives those inhibitory inputs, by their synapses onto the GFs. All sensory sources came to 3.7% ("Johnston's organ cells among the top sources of the SAD types"). The largest single sources were LC4, untyped cells, DNg40, SAD051, SAD053, AN19A038 and **JO-A2**.
  - **So three of JO-A's 20 largest target types are GABAergic inputs of the GF, and JO-A2 is among the largest sources of the GF's inhibitory inputs.** The forecasts in 24.4 lean on this.
- **`giant-fiber-input-signs.json`: its layout only, looked at for this registration to word FETCH,** as 21.1 did. Only its key names and its entries' field names were printed, no value. It holds:
  - the two GFs;
  - FOLLOW-UP 1's totals, its counts by transmitter and by type (`Q3`);
  - one row for each of the 311 LC input cells (`lcCells`). It has no row for the other input cells.
- **Not opened for this registration:** `giant-fiber-inhibition.json`, and `jo-outputs.json` beyond its reader's output (23.8).
- **No code for this exists.** No GF input's total input has been computed for this section.

### 24.2 Fixed choices

- **The GFs:** 12a's two DNp01s, 10001 (right) and 10010 (left).
- **An input of a GF:** a body with a row onto it in the significant-only weights (FOLLOW-UP 1's definition).
- **The groups:** JO-A, JO-B and the other JO, by the release's types, as in 23.
- **One step:** D1(S, g) is group S's synapses onto GF g.
- **Two steps,** through each input x of g that is not a JO cell:
  - D2(S, g) = Σ over x of w(x → g) × w(S → x) / in(x), where in(x) is x's input synapses in the table (all its rows). A term with in(x) = 0 is 0.
  - The unit is synapses onto the GF, each weighted by the share of x's input that S gives. A direct synapse counts 1 in it.
  - **Why this measure:** it is FOLLOW-UP 2's weighting ("weighted by synapses onto the Giant Fibers"), taken group by group. It puts a two-step path in the same unit as a direct one. It is a proxy from the wiring, not a model of activity.
- **The sign of a two-step path** is x's predicted transmitter (consensus_nt):
  - E2 through acetylcholine;
  - I2 through GABA or glutamate;
  - O2 through anything else, or none.
  - D2 = E2 + I2 + O2. Unlike 22.2's rule for the ear's circuit, "none" does not count as exciting here: the intermediates are not sensory cells.
- **"The GF"** without a side is both GFs summed.
- **The data:**
  - S → x: `vendor/male-cns/jo-outputs.json` (23's, committed).
  - New: `vendor/male-cns/gf-two-step.json`. It holds every input row of the two GFs. For each input cell it gives the annotation (type, instance, somaSide, rootSide, statusLabel), the predicted transmitter, and the cell's input synapses and input rows in the table.
  - It comes from the same three tables (in scratch, checked by sha256), by a new extract run twice.
- **The numbers** are floating point; the reader prints them to 3 places.

### 24.3 Rows

| row | what | rule |
|---|---|---|
| **FETCH** (integrity) | The three tables' sha256 against PROVENANCE.md's, all the weights' rows read; the extract run twice and equal but for `fetchedAt`; the record this section's. The inputs: FOLLOW-UP 1's counts (1,455 rows, 1,261 cells, 36,735 synapses); the edges onto the GFs from JO cells are `jo-outputs.json`'s, both ways; those from 12a's circuit cells are `ear-circuit.json`'s, both ways; the inputs agree with `giant-fiber-input-signs.json` on its totals, on its counts by transmitter and by type (`Q3`), and on each of its 311 LC cells (the build settles the fields before the fetch). Every input's in(x) is at least its synapses from JO cells | All hold, or nothing is read |
| **TWO-A** | JO-A's two-step drive onto the GF, all signs (D2) | Predicted: at least 10 times its direct drive (D1, 3 in 23.8) |
| **A-INHIB** | JO-A's two-step drive onto the GF, by sign | Predicted: I2 greater than E2 |
| **B-EXCITE** | JO-B onto the GF | Predicted: D1 + E2 greater than I2 |
| **SONG-INHIB** | JO-A and JO-B together, onto the left GF (10010) | Predicted: I2 at least a quarter of their D1 onto it (668 in 21.11, so at least 167) |
| **OUTSIDE** | JO-A's two-step drive onto the GF, by where x is | Predicted: at least half of D2 through cells that are not in 12a's circuit |
| reported | see below | - |

**Reported, not rows:**
- D1, E2, I2 and O2 for each group onto each GF;
- JO-A's and JO-B's 20 largest intermediates by their terms: type, transmitter, cells, synapses from the group, input, and synapses onto each GF;
- D2 by sign for each JO-A type and each JO-B type;
- the GFs' inputs by transmitter;
- how much of each group's D2 passes through 12a's circuit cells, and through which.

**What the read can say** (rules fixed now; inferences, not verdicts):
- **TWO-A holding** says JO-A reaches the GF far more in two steps than in one. **If it misses,** JO-A has no strong route to the GF in two steps either.
- **A-INHIB holding, with TWO-A,** says JO-A's two-step route to the GF runs mostly through inhibitory cells. GABA and glutamate are read as inhibitory by inference. As the wiring stands, JO-A would hold the escape neuron back in this male, not drive it. This read cannot say which of 23.8's readings 1 and 2 that fits.
- **B-EXCITE holding** says JO-B's drive onto the GF is mostly excitatory, with its direct synapses (21.11) at its core.
- **SONG-INHIB holding** says the song's two subgroups drive the left GF's inhibitory inputs at least a quarter as strongly as they drive the GF directly. 12b's SAFE row is then to be read with it: the inhibition 22.3 names as a candidate is in the wiring, at that size. The report says how much of it 12a's circuit holds.
- **OUTSIDE holding** says most of JO-A's two-step route lies outside 12a's circuit, and so outside 12b's model.
- There is no verdict and no claim.

### 24.4 Forecasts (written now, before any code for this)

| row | forecast | why |
|---|---|---|
| FETCH | 93% | A new extract on 12a's tables, checked against FOLLOW-UP 1's counts and three committed files. The risk is a definition of an input that differs from FOLLOW-UP 1's tool |
| TWO-A | 85% | Three of JO-A's 20 largest targets are GABAergic GF inputs of at least 200 synapses a type (FOLLOW-UP 2). JO-A gives them 1,301 synapses (computed). A tenth of each type's input from JO-A would make about 20 apiece |
| A-INHIB | 70% | The same three, and JO-A2 among the largest sources of the GF's inhibitory inputs. None of the largest input types that FOLLOW-UP 1 lists is among JO-A's 20 largest targets |
| B-EXCITE | 95% | JO-B's direct 695 alone. JO-B also reaches SAD064, a cholinergic GF input of 1,215 |
| SONG-INHIB | 25% | FOLLOW-UP 2 put every sensory source together at 3.7% of the GABAergic drive, about 414 weighted synapses onto both GFs (computed from 11,191). The row asks 167 from JO-A and JO-B onto the left GF alone |
| OUTSIDE | 95% | JO-A gives 12a's circuit cells 137 synapses in all (23.8), and none of FOLLOW-UP 2's 14 inhibitory types is a type of 12a's circuit |

**The Brier score:** over FETCH and the five rows (6 terms). If FETCH misses, nothing is read, and the score is FETCH's alone.

### 24.5 The build (after Keith says go), the fetch, the read, the cost

- **New:**
  - `tools/maleCnsGfTwoStepExtract.py`: the extract (24.2);
  - `brain/flyGfTwoStep.mjs`: the measures, the rows, the readings, the Brier score and FETCH;
  - `tools/flyGfTwoStepFetch.mjs`: it hashes the tables and stops unless all three are PROVENANCE.md's, runs the extract twice, compares the runs, copies the file and writes the record;
  - `tools/flyDayStage12aTwoAgg.mjs <inputs> <record>`: the one reader, committed before the fetch. It reads `jo-outputs.json`, `ear-circuit.json` and `giant-fiber-input-signs.json` from their places;
  - `tools/ship/flyGfTwoStep-selfcheck.mjs`: the pure gate, on made-up tables, never the release's. It also checks this section's words;
  - `tools/flyGfTwoStepSweep.mjs`: its mutation sweep.
- **Then the fetch,** from the tables in scratch, checked by sha256. The file, its record and the PROVENANCE.md entry are committed unread.
- **Then the read:** `node tools/flyDayStage12aTwoAgg.mjs vendor/male-cns/gf-two-step.json brain/flyDay-stage12a-two.fetch.json`, once, as 24.8.
- **Cost:** nothing downloaded. Seconds an extract. The file well under a few megabytes (1,261 cells). The sweep under an hour.
- **The note's gates** gain this one.

### 24.6 NOT CHECKED (planned)

- **Paths of three steps or more.** For example JO-B → the relay → an inhibitory input → the GF: FOLLOW-UP 2 named SAD051 and SAD053 among the inhibitors' largest sources.
- **The sign.** GABA and glutamate are read as inhibitory and acetylcholine as exciting, by inference. The transmitters are predictions.
- **The measure.** A share of a cell's input is not a share of its drive. It leaves out each cell's threshold, its other inputs' activity and timing. It is not a model.
- **Electrical synapses,** and the weak synapses that the significant-only table drops.
- **What the intermediates do.** They are reported by name only.
- **Which of 23.8's readings 1 and 2 is right.**
- **The female's two-step paths.** Kim et al. counted direct synapses.

### 24.7 The build, and what was settled before the fetch (said first)

**Between the registration and the build** (after 24's commit, 2414fcdbf). None of these touched this section's data, and none changed a word of 24.1 to 24.6:
- 12b was built, run and read (89bbd57e3 to 54d5f8f1a; 22.7, 22.8). SAFE missed: the left GF spiked on all 100 days, with the passer singing. SONG-INHIB's reading names 12b's SAFE row. 22.8 came after this section was registered.
- 11a's plume file came, its README was read, and the port stopped at the converter (dbc7812dc, e419ce957, b2d529269; 19.7).
- The backlog of the day's stages was written (230b1bd6d, `brain/BACKLOG_2026-12-24_FLY_DAY.md`).

**Seen for the build:** the code of `tools/maleCnsGfInputs.py` (FOLLOW-UP 1's tool), to take its keys, and the code of the three extracts the gate runs. No table, no value of `giant-fiber-input-signs.json` and no line of `jo-outputs.json` was read. `vendor/male-cns/gf-two-step.json` does not exist yet.

**Built:**
- `tools/maleCnsGfTwoStepExtract.py`: the extract (24.2).
  - It finds the two GFs as FOLLOW-UP 1's tool does: the bodies whose type is DNp01.
  - It reads the weights twice, a record batch at a time: first the rows onto the GFs, then every row onto an input.
  - It writes each input with its annotation (or all five fields none), the weights' type_pre, its consensus transmitter, and its own input: synapses and rows.
  - It stops, writing nothing, on an empty `--gf`; on a type without exactly two bodies; when no row is onto them; on a GF or an input twice in the annotations; on an input or a GF twice in the transmitter table; and on an input whose rows give two type_pre.
  - It prints counts, no weight.
- `brain/flyGfTwoStep.mjs`: `TWO` (24's choices), the sign, the keys, the measures, the five rows, 24.3's rules for the readings, the Brier score and FETCH.
- `tools/flyGfTwoStepFetch.mjs`: the fetch, as 24.5 has it, after `tools/flyJoOutFetch.mjs`.
- `tools/flyDayStage12aTwoAgg.mjs`: the reader (`<inputs> <record>`). It reads the three committed files from their places.
- `tools/ship/flyGfTwoStep-selfcheck.mjs`: the gate, 97 checks. `tools/flyGfTwoStepSweep.mjs`: its sweep, 280 mutants.

**Added to FETCH, before the fetch.** Each addition makes it stricter, and 24.3's checks are all there:
- each table's file name is checked as well as its sha256, and the record must name the same three tables;
- the committed inputs are the extracts' (the record's sha256 without `fetchedAt` is the file's);
- `jo-outputs.json`, 12a's circuit and `giant-fiber-input-signs.json` were made from the same three tables;
- the GFs are 10001 (right) and 10010 (left), the same two in the inputs, in the circuit (by somaSide) and in `giant-fiber-input-signs.json`. The inputs' GF type, and each GF's type, is DNp01;
- the file is whole and consistent:
  - every row is onto a GF, with a whole weight above 0, once a pair;
  - the inputs are exactly the rows' sources, each once;
  - each input's own input is whole, its rows are at most its synapses, and it has no row only when it has no synapse;
  - the head's counts are the file's.

So FETCH has 18 checks.

**Settled now, where 24 did not say.** Each choice was made before the fetch:
- **The LC cells' fields** (24.3 left them to the build) are those FOLLOW-UP 1's tool writes:
  - an input is an LC cell when its type key (below) is LC4 or LPLC2;
  - each is compared on its type key, somaSide, statusLabel (as text, or none), transmitter key, and its synapses onto each GF and in all, both ways.
- **The keys are FOLLOW-UP 1's.**
  - An input's type is its annotation's type, else the weights' type_pre, else "(untyped)".
  - A transmitter is the consensus, trimmed and lower-cased, and "unknown" where there is none.
  - Q3's counts by transmitter and by type are compared by these keys, both ways. A type is compared on its synapses onto each GF, in all, and its cells.
- **The right GF is an intermediate of the left.** It is an input of 10010 and not a JO cell, so 24.2's definition takes it. JO's synapses onto 10001 reach 10010 through it, with in(10001) being its whole input. It is one of 12a's circuit cells, so those terms count as through the circuit.
- **12a's circuit cells,** for OUTSIDE and the report, are the circuit's cells that are not JO cells, the GFs included.
- **A JO cell that is an input of a GF** is not an intermediate, so a path through one (JO-A → JO-B → the GF) is not counted. w(S → x) and D1 come from `jo-outputs.json`'s edges; w(x → g) and in(x) come from the inputs.
- **The report:**
  - the intermediate types are ranked by their terms onto the GF, with ties by name;
    - a type's transmitters count the cells the group reaches, by transmitter key;
    - "their input" sums those cells' own input, and "onto" gives their synapses onto each GF;
  - D2 by sign is given for every JO-A and JO-B type in `jo-outputs.json`, by name;
  - each GF's inputs by transmitter: synapses, their share of its input, and cells;
  - "through which" gives each group's I2 through the circuit onto each GF, and each circuit cell with a term above 0, the largest first.
- **SONG-INHIB's line** also gives how much of the I2 onto the left GF passes through 12a's circuit cells. That is the size its reading says 12a's circuit holds.
- **A-INHIB without TWO-A** is scored, but its reading is not read (24.3). The reader says so, and gives the row's outcome.
- **OUTSIDE with D2 = 0** holds (0 ≥ 0). The reader then says that JO-A has no two-step route.
- **The fetch's arguments,** as 12a′'s: a flag without its value is refused.

**The gate** works on a made-up world:
- the two GFs, and 12 JO cells: JO-A 6 (two of them JO-A-unclear, with no transmitter), JO-B 4 and the other JO 2;
- 12a's 10 other cell types, one cell each;
- 11 intermediates outside the circuit:
  - GABA, acetylcholine, dopamine and serotonin cells (the serotonin cell has no input of its own);
  - one untyped cell with a type_pre, and one in no annotation and no transmitter row;
  - three LC cells;
- 1,239 filler inputs, none reached by a JO cell, that bring the world to FOLLOW-UP 1's counts (1,455 rows, 1,261 inputs, 36,735 synapses, 311 LC cells). The right GF's input is 8,192 synapses, so every term is exact.

Every value it expects is worked by hand and written in it. Among its checks:
- section 24's words, and FOLLOW-UP 1's counts in its note;
- each measure by group, GF and sign; the drive outside and through the circuit; the intermediate types; each type's D2 by sign; the GFs' inputs by transmitter;
- each row at its bound, both ways, and each reading with each row alone;
- 71 faults, each making FETCH miss exactly its own checks, with each of the 18 checks missed alone by some fault;
- the reader's 28 lines after FETCH, one by one; each row turned alone; and a world where JO-A has no two-step route;
- the extract on made-up Feather tables (pyarrow), and its nine stops;
- end to end, in copies:
  - the copy's `jo-outputs.json`, 12a circuit and `giant-fiber-input-signs.json` are made from the same tables by their own extracts (12a′'s, 12a's and FOLLOW-UP 1's);
  - then the fetch and the reader run.

**Its first run passed all 96 checks.** Planning the mutants then showed gaps that no check would catch, and the gate gained each one:
- the name, checked whole;
- the readings, each row alone (B-EXCITE and SONG-INHIB came and went together in every case before);
- FETCH faults for a pair of rows twice while the inputs are still the rows' sources, an input with synapses and no row, a row's source that is no input, an input twice, a JO cell missing from `jo-outputs.json`, and a JO cell typed otherwise in the inputs;
- a type whose cells have three transmitters (the order of a type's transmitters);
- filler cells with no rootSide, so that an LC cell's somaSide cannot be confused with it;
- one LC cell whose transmitter is written "Acetylcholine ", so that its key is needed.

That made the gate 97 checks. It ran in about 15 seconds.

**The first try of the sweep was stopped.** It ran at about 38 seconds a mutant, so the two parts would have taken about 90 minutes. The gate's end-to-end section made the three committed files, by their three Python extracts, in five copies, and four of those copies never read them. Now only the copy whose reader runs makes them. 13 mutants of each part had run, all red. The gate still passed 97 of 97, in 10 seconds.

**The sweep:** 280 mutants, each applying once: 171 in the module, 45 in the reader, 26 in the fetch tool and 38 in the extract. Each sweep ran in two new tar copies of the engine, one part each, and the gate was green unmutated in each copy first.
- **The first sweep turned 277 of the 280 red** (25 minutes, by its output files' times). Three stayed green, and each showed a gap in the gate:
  - **M150** dropped the row count from FETCH's check of FOLLOW-UP 1's counts. No fault changed the rows while keeping the inputs and the synapses. A new fault moves one filler's 40 synapses onto the left GF to another filler's row: one row fewer, with the same inputs and synapses.
  - **M206** joined a type's transmitters with ", " instead of " + " in the reader's line. In the world whose lines the gate reads, each type reached has one transmitter, so the join never showed (the type with three is checked in the measures, not in a line). A new check reads a world where SAD107's second cell is glutamate, and asks for "gaba 1 + glutamate 1".
  - **M280** made the extract leave out the newline at the end of its file. The gate parsed the file, so the newline never counted. A new check asks that the file be one line of JSON, ending in one newline.
- That made the gate 99 checks, with 72 faults. **The second sweep ran all 280 against the gate as committed,** in two new copies, with the gate green unmutated in each (99 of 99). **All 280 were red** (140 of 140 in each part), M150, M206 and M280 each on its new check. It took 25 minutes, by its output files' times.

**The note's gates** become 17 with this one (99 checks).

**Not checked by the build:** the extract on the real tables (that is the fetch), and how long it takes on 25 million rows.

### 24.8 The registered read: JO-A reaches the GF in two steps, mostly through inhibitory cells, all outside 12a's circuit; on the left GF the song's inhibition stays under a fifth of its direct drive

**Said first:** before the read, these were seen:
- the fetch's printed lines: the three tables' hashes, and the extract's line twice (2 Giant Fibers, 1455 rows onto them from 1261 inputs, 0 not in the annotations, of 25,568,639 rows read twice);
- the record's versions, hashes and times, and the file's bytes and sha256 (PROVENANCE.md).

Nothing else of the file was seen. 24.7's choices were all made before the fetch. Between the build and the read, Clemens et al. 2015 and Coen and Murthy 2016 were read on PMC for stage 13. Neither bears on these rows.

**Done, in order:**
1. The build was committed (cc1f5f4a5), with the 17 note gates green.
2. The fetch ran once, with nothing else running: 17.5 s, with two extracts of 3.454 s and 3.552 s, the same but for `fetchedAt`. The 1-minute load was 0.43 before it and 0.59 after.
   - The file is `vendor/male-cns/gf-two-step.json` (262,357 bytes, sha256 fd1e6813…).
   - The file, its record and the PROVENANCE.md entry were committed unread (87efb2d2f), with the seven gates that read PROVENANCE.md green.
3. The read ran once: `node tools/flyDayStage12aTwoAgg.mjs vendor/male-cns/gf-two-step.json brain/flyDay-stage12a-two.fetch.json`, the reader of cc1f5f4a5 (150 ms).
4. **One gate was fixed after the read.** The note's gates then ran on this section, and flyGfTwoStep's missed one check. It parsed 24.4's forecasts table from the whole of section 24, and this section's results table has the same form, so it found each forecast twice.
   - The gate now parses 24.4 alone, and it passed 99 of 99.
   - The six mutants that change a forecast were red against it again (`--only 15,16,17,18,19,20`, in a fresh copy of the engine).
   - Nothing the reader prints depends on the gate.

**FETCH HOLDS:** all 18 checks held. Among them:
- the 28 rows onto a GF from JO cells are `jo-outputs.json`'s, and the 48 from 12a's circuit cells are the circuit's;
- the 454 input types and the 311 LC cells agree with `giant-fiber-input-signs.json`;
- 353 inputs take input from JO cells.

| row | forecast | result |
|---|---|---|
| FETCH | 93% | **HOLDS** |
| TWO-A | 85% | **CAME.** JO-A's D2 onto the GF is 197.731 (E2 28.248, I2 169.475, O2 0.009), against its D1 of 3: 65.910 times (bound 10) |
| A-INHIB | 70% | **CAME.** JO-A's I2 is 169.475, against its E2 of 28.248 |
| B-EXCITE | 95% | **CAME.** JO-B's D1 695 + E2 105.610 = 800.610, against its I2 of 33.835 (O2 0.463) |
| SONG-INHIB | 25% | **DID NOT COME.** Onto the left GF (10010), JO-A's and JO-B's I2 is 117.358 (JO-A 93.448, JO-B 23.910), against their D1 of 668 (JO-A 2, JO-B 666): 0.176 of it (bound 0.25). None of that I2 runs through 12a's circuit cells |
| OUTSIDE | 95% | **CAME.** 197.704 of JO-A's D2 of 197.731 runs through cells not in 12a's circuit (100.0%), and 0.027 through the circuit's cells |

**The forecasts' score:** Brier **0.0308 over 6 terms** (FETCH and the five rows), from the reader's line. By code: (0.07² + 0.15² + 0.30² + 0.05² + 0.25² + 0.05²) / 6 = 0.1849 / 6 (computed).
- All six went as forecast. The five forecast above 50% held or came, and SONG-INHIB (25%) did not come.
- A-INHIB's 70% gave 0.09 of the sum, and SONG-INHIB's 25% gave 0.0625.
- Stage 12b's score was 0.0216, 12a′'s 0.1996, and 12a's second read's 0.2363.

**Reported** (from the reader's lines; the counts and shares by code from them):
- **The inputs:** 1,455 rows from 1,261 inputs, 36,735 synapses: 16,051 onto the right GF (10001) and 20,684 onto the left (10010). 1,233 of the inputs are not JO cells, so 28 are (computed).
- **Each group's drive, by GF:**

| group | onto | D1 | E2 | I2 | O2 | D2 |
|---|---|---|---|---|---|---|
| JO-A | the right GF (10001) | 1 | 3.840 | 76.027 | 0.003 | 79.870 |
| JO-A | the left GF (10010) | 2 | 24.407 | 93.448 | 0.006 | 117.861 |
| JO-B | the right GF | 29 | 11.762 | 9.925 | 0.000 | 21.686 |
| JO-B | the left GF | 666 | 93.848 | 23.910 | 0.463 | 118.221 |
| the other JO | the right GF | 0 | 60.485 | 69.475 | 0.001 | 129.960 |
| the other JO | the left GF | 11 | 112.926 | 101.672 | 0.024 | 214.621 |

- **JO-A's 20 largest intermediate types** are 14 GABA types and 6 acetylcholine types (counted by code from the line). The GABA types hold 163.380 of the 20's summed terms of 188.910 (by code). The largest:
  - SAD109 (GABA, 1 cell), 60.990: 226 synapses from JO-A of its 1,334 input, and 179 and 181 onto the right and left GF;
  - SAD096 (GABA, 1), 31.005; CB0307 (GABA, 2), 17.898; SAD107 (GABA, 2), 17.329; DNge130 (acetylcholine, 2), 15.880; SAD103 (GABA, 1), 10.993.
- **JO-B's 20 largest** are 11 GABA types and 9 acetylcholine types (by code). The GABA types hold 25.482 of the 20's 126.787 (by code). The largest:
  - SAD064 (acetylcholine, 6 cells), 61.280: 560 synapses from JO-B of its 11,439 input, and 548 and 667 onto the right and left GF;
  - SAD053 (acetylcholine, 2), 9.742; CB2664 (acetylcholine, 3), 9.460; CB1280 (acetylcholine, 2), 9.393; SAD103 (GABA, 1), 7.764.
- **By JO type:**
  - JO-A2 carries most of JO-A's route (D2 112.917, I2 91.530), then JO-A1 (49.842, I2 48.756) and JO-A3 (29.299). JO-A-unclear has none.
  - Most of JO-B's route is JO-B1_c (40.410), JO-B3 (38.843) and JO-B1_a (29.717).
- **The GFs' inputs by transmitter:**
  - the right GF: acetylcholine 63.0% of its synapses (373 cells), GABA 31.4% (263), glutamate 5.1% (45);
  - the left GF: acetylcholine 64.6% (443), GABA 29.8% (251), glutamate 5.3% (51).
- **Through 12a's circuit cells:** 0.027 of JO-A's D2, 1.061 of JO-B's (0.8%) and 1.041 of the other JO's (0.3%). Every circuit cell on these routes is predicted acetylcholine: SAD051_a, AMMC-A1, CB1542 and the GFs themselves.

**What it says** (the inferences labelled):
- **JO-A's way to the escape neuron is two steps, inhibitory, and outside 12b's model.** In this measure, JO-A reaches the GF 66 times more in two steps than in one. 85.7% of that (computed) runs through GABA or glutamate cells, and none of it through cells of 12a's circuit.
- **So 12b's model left out an inhibition of the Giant Fiber that the wiring holds.** 12b drove JO-A and JO-B alike with the song. In the wiring, JO-A's share of the song would reach the GFs through inhibitory cells (an inference: the transmitters are predictions, and the measure is not a model).
- **But on the left GF, the one the song set off in 12b, that inhibition is small beside the direct drive.** The song's two subgroups give it I2 117.358, against D1 668 and E2 118.255 (computed). In this measure, JO-B's 666 direct synapses outweigh the inhibition.
  - As 24.6 says, the measure leaves out each cell's threshold and activity. An intermediate driven hard could count for more than its share of input. SAD109 has 226 synapses from JO-A and 360 onto the GFs (an inference).
- **23.8's readings 1 and 2:** this read cannot tell them apart, as 24.3 said.
- **For stage 13** (an inference, not a row): whether the song still sets off the GF with these cells in the model is a question for a model, not for this measure. Stage 13's registration takes it up.

**NOT CHECKED (the read):** as 24.6 planned:
- paths of three steps or more;
- the transmitters as signs;
- the measure as drive;
- electrical synapses, and the weak synapses that the significant-only table drops;
- what the intermediates do;
- which of 23.8's readings is right;
- the female's two-step paths.

## 25. STAGE 13a REGISTRATION: courtship (2026-12-24, written after 12a″'s read and before any courtship code exists, with two small tools for its forecasts that run no model; no courtship has been run, and no model has been run on the two-step cells; Keith: "you can kee[ going through stage 13 with my approval, if you can.")

**Stage 13 is split in two,** as stages 4 and 12 were:
- **13a (this section):** the courtship in node. The two flies, the song, her ear's circuit run spike by spike, her slowing, and the rows.
- **13b (registered after 13a's read):** the courtship as an act on the page (fly-day.html), with its sound.

**Stage 13 is defined here, and this reading is mine.** The backlog (`brain/BACKLOG_2026-12-24_FLY_DAY.md`) gave its question. Keith can redirect it.

**The question (the backlog's):** does the day's male follow a moving female and sing to her, and does she slow for the song? And, after 12b and 12a″: does his song set off her escape neuron?
- **He** is the day's fly. The chase's circuit (stage 4a) turns him after her, unchanged. He sings 12b's song when she is near.
- **She** is the chase's passer, now a listener. She hears him with 12b's stand-in ear, through the male CNS's ear circuit run spike by spike, and she slows by a rule fed by her song relay.
- **Her circuit comes in two forms:** 12a's (12b's model), and 12a's with the Giant Fibers' two-step inputs, which 24.8 found outside it.

**The backlog's open items, as this section settles them:**
- the female: the passer's walk, with an ear and a circuit;
- the arousal (P1): not modelled. He courts from the start;
- the song's choice: a threshold on her distance (25.2);
- her slowing: a rule after Clemens et al. 2015 (25.1);
- 12b's Giant Fiber: the rows STAYS and TWO-LESS.

### 25.1 What was read, computed or seen before this registration (said first)

**The two reads this stands on:**
- **12b (22.8):** with the passer singing, the left song relay spiked on all 100 chases, and so did the left Giant Fiber, its first spike before the relay's on every day. vPN1, pC1, DNa02 and AMMC-A1 never spiked. In 12b's grid the left relay spiked in every case with s_L at 0.707 or 1.
- **12a″ (24.8):**
  - JO-A reaches the GFs 66 times more in two steps than in one, 85.7% of it through GABA or glutamate cells, and none through 12a's circuit cells;
  - on the left GF, the song's two-step inhibition is 0.176 of the direct drive, in that measure;
  - JO-A's largest two-step cell is SAD109 (GABA, one cell): 226 synapses from JO-A, and 179 and 181 onto the right and left GF;
  - 353 of the GFs' inputs take input from JO cells.

**Read on PMC for this stage,** after 12a″'s build and before its read:
- **Clemens et al. 2015** (Neuron 87:1332–1343; PMC4629847), its text:
  - "Previously, we showed that the more sine or pulse song a male produces, the more a sexually receptive female slows down (thus producing a negative correlation between song amount and female speed) (Coen et al., 2014)."
  - The correlation of song amount with female speed (ρ = −0.22) "began to saturate at time windows of ~60 seconds", and it "was mostly abrogated by deafening the female".
  - Bout duration "was most strongly correlated with female speed". The inter-pulse interval, within the range the males sang, was not.
  - The females were "pheromone-insensitive and blind". The speeds are z-scored for each male strain, and the text gives no speed in mm/s.
- **Coen and Murthy 2016** (Curr Opin Neurobiol 38:38–45; PMC6846365, an author manuscript), a review:
  - Coen et al. 2014's models found "that males are most sensitive to how far away the female is (her distance) and how fast she moves (her forward speed), and that this information sculpts song structure in real time". Males also change the song's amplitude with her distance.
  - "the roughly 20 P1 neurons in the brain serve as 'command neurons'", triggering sine and pulse song through pIP10 and P2b.
  - "females either slow down or speed up in response to both sine and pulse song, dependent on their receptivity state". The average bout duration, "extending over ~80 s, is the strongest predictor of female speed".
  - The female's pC1 neurons respond to song and to pheromones.
- **Coen et al. 2014 itself** (Nature 507:233–237) is not on PMC: a PMC search found the review only. It was not read. Which song a male sings at which distance is not taken from it.

**Code read for the plan** (nothing run):
- flyDayChase's ChaseLife (its tick, as 11.2; its 800 ticks are fixed in DAY_CHASE);
- flyDaySong's modelOf (it keeps the circuit's order; 22.2's sign rule), Ear (the drives, the 100 model steps a tick, the record) and lifSeedOf;
- lifShiuWgsl's stepCpu with the brian2 rule, which counts each cell's spikes. Its Poisson draw for cell i at model step t is hash3(seed, t, i), so a cell's draws depend on its index and not on how many cells the network has.

**Facts computed from the three committed files,** with `tools/flyDayCourtFacts.py`, committed with this section. It runs no model. The files had been read before: 12a's circuit by 12a (and run by 12b), 12a′'s JO outputs once in 23.8, and 12a″'s two-step file once in 24.8.
- **The GFs' way back to the relay, in 12a's circuit:**
  - the right GF (10001) has 5 edges within the circuit, 4 onto AMMC-A1 (11 synapses) and 1 onto the left GF (1). The left GF (10010) has 7, 6 onto AMMC-A1 (19 synapses) and 1 onto the right GF (1);
  - through AMMC-A1 the two GFs reach 695 of the circuit's cells in any number of steps, all 24 relay cells among them;
  - so the GFs can reach her relay only through AMMC-A1, which never spiked in 12b.
- **Circuit (b), by 25.2's rule:**
  - all 672 JO cells in `jo-outputs.json` are in 12a's circuit;
  - of the GFs' 1,261 inputs, 353 take input from a JO cell, and 317 of those are not in 12a's circuit: the cells added. None of them is a JO cell, a GF, or of a recorded group's type. They are of 159 types;
  - the JO cells' edges onto them: 6,676, with 39,363 synapses. Their rows onto a GF: 373, with 10,778 synapses;
  - their transmitters: GABA 185, acetylcholine 117, glutamate 9, unclear 3, and one each of dopamine, histamine and octopamine. So 194 are negative by 22.2's rule (computed);
  - SAD109 is one of them: one cell, body 11391, GABA;
  - so circuit (b) has 1,182 cells and 17,532 edges.

**The forecasts below rest on** 12b's and 12a″'s reads, and on a mean-field sum of how far a cell rises in a pip under Shiu et al.'s equations: `tools/flyDayCourtPipSum.py`, committed with this section. It reads no data and runs no model, and it has no threshold, reset or noise. Its numbers, and what they suggest (inferences):
- a JO cell fires about 0.667 times a pip at full drive (150 Hz over the Hann window of 8.89 ms). 12b measured a median of 17.8 Hz over a chase;
- a cell with N synapses from fully driven JO cells peaks, a pip, at about 0.037 N mV above rest, with the pips before it still decaying: 8.43 mV for SAD109's 226 synapses from JO-A, 11.94 for SAD096's 320 from JO-A, and 25.14 for SAD103's 674 (395 from JO-A and 279 from JO-B, by 12a″'s read);
- the left GF's 666 synapses from JO-B give it 24.84 mV, the figure 22.1's estimate gave, against the 7 mV from rest to threshold;
- so SAD109 sits a little above threshold, and SAD103 rises with the GF itself.

**Nothing of the courtship exists:** no courtship has been run, and no model has been run on the two-step cells.

### 25.2 Fixed choices

**The world** is the chase's (11.2): lengths in cm, a tick of 10 ms, the life's frame, θ counterclockwise from above.
- **He** (the day's fly) starts at the door (0, 0) facing θ = π/2. Each tick he does 11.2's steps 1 to 4 unchanged: the bearing e_t, the circuit's command on e_{t−3} (fly:medial, stage 4a's read-out `flyDayChase.wiringOf("fly:medial")`; g = −3, Ω = 2π rad/s), the turn, and the walk (0.02 cm a tick, standing when r_t ≤ 0.3 cm).
- **She** (the passer) starts and meanders as 11.2's passer does, from the same draws. Her step on tick t is v_t (below), not 0.02 cm.
- **A courtship lasts 6000 ticks (60 s),** Clemens et al.'s window. The scored ticks are 200 to 5999.
- **The order in a tick:** 11.2's steps 1 to 5, with her step v_t in step 5; then her ear hears the tick.

**The song** is 12b's (22.2): pips at 225 Hz, one every 34 ms, two cycles under a Hann window, on a clock that starts at tick 0.
- **He sings on tick t when r_t ≤ 1 cm,** and is silent otherwise. Chosen: the cue is her distance, as the review tells Coen et al.'s finding, and 1 cm is where 12b's near field reaches the ear's saturation (s₀ = 1). The song's mode (pulse or sine) and its amplitude are not modelled.
- **Its loudness at her:** 12b's near field, s₀(r_t) = (1 cm / r_t)³.

**Her ear** is 12b's stand-in, on her heading φ_t at the tick's start:
- his bearing from her: e′_t = wrap(atan2(y − py, x − px) − φ_t), positive to her left;
- G_L(e′) = |cos(e′ + 45°)| and G_R(e′) = |cos(e′ − 45°)|. Each side's drive is s_side = min(1, s₀(r_t) G_side(e′_t)) while he sings, and 0 while he does not;
- every JO-A and JO-B cell on a side fires as a Poisson process at 150 Hz × s_side × the pip's envelope. Every other cell is driven only by the circuit (22.2's rule).

**Her circuit** is the male CNS's, standing in for hers: there is no female connectome here. It comes in two forms:
- **(a) 12a's:** `vendor/male-cns/ear-circuit.json` (sha256 ef3fe637…; 865 cells, 10,483 edges), as 12b ran it.
- **(b) 12a's with the two-step cells** (by 25.1's count, 317 cells and 7,049 edges added):
  - **the cells:** every input of a GF in `vendor/male-cns/gf-two-step.json` (sha256 fd1e6813…) that takes input from a JO cell in `vendor/male-cns/jo-outputs.json` (sha256 b2237f20…) and is not in 12a's circuit. Each comes with its type, sides and transmitter from gf-two-step.json's inputs;
  - **the edges:** every edge in jo-outputs.json from a JO cell onto one of them, and every row in gf-two-step.json from one of them onto a GF, each with its synapse count;
  - **the order:** 12a's cells first, as in its file, then the added cells by bodyId. 12a's edges first, then the JO cells' edges onto the added cells in jo-outputs.json's order, then the added cells' rows in gf-two-step.json's order;
  - **not added:** the added cells' other inputs, their outputs onto anything but the GFs, and the edges among them.
- **The sign:** 22.2's rule for every edge (negative when its source is predicted GABA or glutamate).
- **Why the order matters:** flyDaySong.modelOf keeps the circuit's order. So every cell of 12a's keeps its index, and with one seed the JO cells' Poisson events are the same on (a) and (b).

**The model** is 12b's: lifShiuWgsl's stepCpu with the brian2 rule, through flyDaySong.Ear, 100 steps of 0.1 ms a tick, the state at rest at tick 0.

**Her slowing** is a stand-in rule, chosen:
- v_t = 0.02 cm × (1 − 0.5 H_t). H_t is the number of ticks before t on which a cell of her song relay (21.9's 24 cells, either side) spiked, over 6000.
- So she slows as the song she hears builds up over the minute, to half her speed at most.
- **Chosen:** the gain (0.5), the window (the courtship's 60 s), and the relay as what she hears. The papers read give no speed in cm/s (they are z-scored), and say the effect depends on her receptivity. She is taken as receptive.

**Her Giant Fibers** are recorded, and no takeoff follows (as in 12b).

**The courtships:** k = 0 to 99, on the chase's lives (DAY_CHASE.lives[k], 12b's days), each run three ways:
- with the song, on circuit (a) and on circuit (b), with the same LIF seed, 1600000001 + 7919 k;
- without the song. No model is run, and she walks at 0.02 cm a tick.

**The try-outs:** the chase's try-out lives (640000001 + 7919 k, k 0 to 19), with LIF seeds 1700000001 + 7919 k. No registered courtship is run before the registered run.

**The record**, for each courtship and way:
- his scores over the scored ticks (11.3's: in front, |e|, the first in-front tick, ticks standing, the least distance), and the ticks he sang;
- her mean step in each 10 s, and H at the end;
- the ticks on which her relay spiked (a count, and a sha256 of the list);
- every recorded group's spikes by side (12b's groups: the relay, the GFs, AMMC-A1, vPN1, pC1, DNa02): counts, and the first spikes with the tick's distance and bearing;
- on (b), every added cell's spike count (from the model's counts);
- without the song: the sha256 of the first 800 ticks' C1 fields (11.3), with that of stage 4a's chase on the same life (flyDayChase.runChase), and the number of ticks on which her step is not 0.02 cm;
- courtships 0 and 1 (the chase's card lives, 11.2) in full, tick by tick, on each way.

### 25.3 Rows

| row | kind | rule |
|---|---|---|
| **NET** | integrity | The record's two networks are 25.2's, edge for edge and sign for sign, built from the three files at their sha256: (a) 865 cells and 10,483 edges, (b) 1,182 cells and 17,532 edges |
| **CHASE-SAME** | integrity | Without the song, on all 100: the first 800 ticks equal stage 4a's chase on the same life, bit for bit (11.3's C1 fields), and her step is 0.02 cm on every tick |
| **FOLLOW** | weighed | On circuit (b), his IN FRONT (11.3: \|e\| ≤ 15°) over ticks 200 to 5999, pooled over the 100. HOLDS if ≥ 0.85 |
| **HEARD** | weighed | On (b), her song relay spikes. HOLDS on ≥ 95 of the 100 |
| **SLOWS** | weighed | On (b), her mean step over ticks 5000 to 5999, pooled over the 100. HOLDS if ≤ 0.019 cm, at least 5% below 0.02 |
| **STAYS** | weighed | On (b), neither of her GFs spikes. HOLDS on ≥ 95 of the 100 |
| SINGS | predicted | On (b), he sings on at least half the scored ticks, pooled |
| GF-12A | predicted | On (a), a GF spikes on ≥ 95 of the 100 (12b's finding, in her) |
| TWO-LESS | predicted | The GFs' spikes on (b), summed over the 100, are fewer than on (a) |
| SAME-PATH | predicted | On all 100, her relay spikes on the same ticks on (b) as on (a), so each courtship's two ways are one path |
| SAD109 | predicted | On (b), SAD109 (JO-A's largest two-step cell in 24.8, GABA) spikes on ≥ 95 of the 100 |
| PC1-QUIET | predicted | On (b), no pC1 cell spikes, on ≥ 95 of the 100 |
| reported | - | For each circuit: the GFs' spikes a courtship (range, median), and their first spike's tick, distance and bearing; the relay's spikes and ticks; H at the end; her mean step in each 10 s; his in-front share in each 10 s; the ticks sung; the least distance. On (b): how many added cells spiked, and the 20 most active types. Without the song: his in-front share. Courtships 0 to 9, tick by tick |

**The claims:**
- **COURTED:** FOLLOW, HEARD and SLOWS hold.
- **UNDISTURBED:** STAYS holds.
- Each is SUPPORTED if its rows hold, and NOT SUPPORTED if one misses. If NET or CHASE-SAME misses, nothing is weighed.

**What the read can say** (fixed now; inferences, not verdicts):
- **COURTED supported:** the chase's circuit keeps the singing male on a slowing female, and her ear, run on the male CNS's circuit, hears him often enough for 25.2's rule to slow her. The rule's numbers are chosen, so the size of her slowing says nothing about a real fly.
- **STAYS holding:** with the two-step cells, the song no longer sets off the GF in this model. It would put 12b's finding down to cells that 12b's model left out.
- **STAYS missing, with TWO-LESS:** the two-step cells hold the GF back but do not silence it.
- **STAYS missing, without TWO-LESS:** the two-step cells do not hold it back.
- **Either way,** this is the male CNS standing in for her, without the two-step cells' other wiring.

**The Brier score:** over the twelve rows and COURTED (13 terms). UNDISTURBED is STAYS, and is counted once. If NET or CHASE-SAME misses, the score is over those two alone.

### 25.4 Forecasts (written now, before any stage-13 code)

| row | forecast |
|---|---|
| NET | 97% |
| CHASE-SAME | 95% |
| FOLLOW | 75% |
| HEARD | 92% |
| SLOWS | 60% |
| STAYS | 10% |
| SINGS | 90% |
| GF-12A | 95% |
| TWO-LESS | 85% |
| SAME-PATH | 90% |
| SAD109 | 65% |
| PC1-QUIET | 90% |
| COURTED (claim) | 45% |

**The reasons** (inferences):
- **FOLLOW:** 4a's CHASE was 0.98 over ticks 200 to 799, with a passer that kept her speed. Here he may stand close beside a slowing female for much of a minute. At 0.3 cm her sideways step can turn her bearing by about 3° a tick, near his top turn of 3.6° a tick (computed: 0.017 cm / 0.3 cm, and 360° / 100).
- **HEARD and SINGS:** in 12b's chases a side's drive was at 1 on 84% of the ticks, so the two flies were within 1 cm most of the time, and the relay spiked on every chase.
- **SLOWS:** in 12b the left relay spiked a median 231.5 times in 800 ticks. If such spikes fall on 10% to 29% of the ticks, H at tick 5000 is about 0.08 to 0.24, and she is 4% to 12% slower. The bound of 5% sits in that range.
- **STAYS, GF-12A and TWO-LESS:** by 25.1's sums, the left GF gets about 25 mV a pip straight from JO-B. The inhibitory cells (SAD103, SAD096, SAD109, CB0307, SAD107) must rise first, and their synapses take 1.8 ms more, so their inhibition reaches it later in the pip. So the GF would still fire early in each pip, and less often. SAD103 rises with the GF, so the race is close enough that STAYS is not ruled out.
- **SAD109:** about 8.4 mV a pip by 25.1's sums, against 7 mV to threshold, over about 1,700 pips at full drive. The sum has no noise, and its peak is a mean.
- **SAME-PATH:** nothing added reaches anything but the GFs, and the GFs reach the relay only through AMMC-A1 (25.1). With fewer GF spikes AMMC-A1 gets less, so it would stay silent, and the two ways stay one path. The risk is a courtship on which AMMC-A1 spikes.
- **PC1-QUIET:** pC1 never spiked in 12b, and nothing added reaches it.
- **COURTED:** FOLLOW, HEARD and SLOWS together.

### 25.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayCourt.mjs`: 25.2's constants, the courtship's life (the chase's tick with her step), circuit (b)'s builder, her slowing, the courtship's loop (with flyDaySong.Ear), the rows, the claims and the Brier score;
  - `tools/flyDayCourtRun.mjs --registered`: the 100 courtships, three ways, on 4 workers, written to `brain/flyDay-stage13a.node.json`. `--tryout` runs the try-outs;
  - `tools/flyDayStage13aAgg.mjs <record>`: the one reader, committed before the run. It reads the three circuit files from their places;
  - `tools/ship/flyDayCourt-selfcheck.mjs`: the pure gate, on made-up circuits and lives. It also checks this section's words;
  - `tools/flyDayCourtSweep.mjs`: its mutation sweep.
- **Then the try-out** (said in 25.7, before the registered run), **the registered run** (committed unread), and **the read** (25.8).
- **Cost:** nothing fetched. 12b's node run took 19.1 s on 4 workers for 86,400 ticks, about 0.88 ms a tick (computed). Circuit (b) is larger. So about 6 s to 8 s a courtship and circuit: about 20 to 30 minutes on one core, 5 to 8 on 4. The record about 5 to 10 MB, most of it the two courtships kept in full.
- **The note's gates** gain this one.

### 25.6 NOT CHECKED (planned)

- **Her ear is the male CNS's.** There is no female connectome here. 21's reversal at the GF, and 23.8's readings, say the two may differ there.
- **The two-step cells' other wiring:** their other inputs, their outputs onto anything but the GFs, and their links with each other and with 12a's cells. Paths of three steps or more.
- **The transmitters as signs:** they are predictions. By 22.2's rule, the added cells that are dopamine, histamine, octopamine or unclear (6) count as excitatory, though histamine usually inhibits in insects.
- **The song:** its mode (pulse or sine) and its amplitude, which Coen et al. 2014 found the male patterns by her distance and speed (as the review tells it). Here there is one threshold on distance.
- **His own hearing of his song,** and the arousal (P1) that starts a courtship.
- **Her receptivity,** which decides whether a female slows or speeds up (the review). The rule makes her slow.
- **Her slowing's gain, window and input** (chosen), against a real fly's minute-long integration.
- **A takeoff by her GF:** it is recorded only.
- **The page:** that is 13b.

### 25.7 The build, the gate, the sweep and the try-out (said first)

**Between the registration and the build:** nothing else was committed. The build followed 138b2592b, and no word of 25.1 to 25.6 was changed.

**Seen for the build:**
- the code of `brain/flyDayChase.mjs` (its life, runChase, the read-outs, columnsOf) and `brain/flyDaySong.mjs` (Ear, modelOf, groupOf, drivesOf, netRecordOf), and 12b's runner and reader, to reuse their parts;
- **circuit (b) on the real files,** built by circuitBOf while checking the module (no model was run, and no courtship): 1,182 cells, 17,532 edges, 317 added, 6,676 JO edges and 373 rows onto the GFs, as 25.1 counted them, built in 25 ms. Made into a model by flyDaySong.modelOf, (b) keeps (a)'s indices and roles, the added cells are all role 0, and the driven cells are (a)'s.

**Built:**
- `brain/flyDayCourt.mjs`:
  - COURT: 25.2's choices and 25.4's forecasts;
  - CourtLife: the chase's life (flyDayChase.ChaseLife), with her step v_t in its step 5 and the courtship's tallies;
  - stepOf (her step), courtSeedOf (the LIF seeds) and circuitBOf (circuit (b));
  - runCourtship: one courtship, a tick at a time, with flyDaySong.Ear or without the song;
  - rowsOf, claimsOf and brierOf.
- `tools/flyDayCourtRun.mjs`: the runner. It checks each circuit file's sha256 before building, records the sha256 of the 12 files it depends on (the court, song, LIF and chase modules, the chase's data and stream, itself and the three circuit files), and runs the courtships on 4 workers unless told otherwise.
- `tools/flyDayStage13aAgg.mjs`: the reader, committed before the run.
- `tools/ship/flyDayCourt-selfcheck.mjs`: the gate, 155 checks. `tools/flyDayCourtSweep.mjs`: its sweep, 278 mutants.
- `tools/flyDayCourtTryoutFacts.mjs`: the try-out's numbers below, with the reader's own functions. It reads only a try-out file, and refuses any other.

**Settled in the build, where 25 did not say.** Each was settled before any courtship was run:
- **A tick:** her ear hears the tick as it starts. r_t and her bearing e′_t are taken before either fly moves, as his own bearing e_t is (11.2). Then he turns and walks, and she meanders and steps v_t.
- **A heard tick** is one on which any of the 24 relay cells spiked, once or more. v_t counts the heard ticks before t, so a tick's own spikes slow her from the next tick.
- **The 10 s windows** are ticks 0 to 999, and so on to 5000 to 5999. Each keeps its ticks, the ticks he was in front (|e_t| ≤ 15°), the ticks he sang, and her summed step. Her mean step in a window is that sum over 1000.
- **His first in-front tick,** if he is never in front, is the courtship's length (6000), and "never" is set. 11.3's rule was for 800 ticks.
- **SINGS** counts the scored ticks (200 to 5999) on which he sang.
- **The GFs' spikes** count both sides and any cell without a side, and so do pC1's.
- **SAD109's spikes** are those of the added cells whose type is SAD109 (one cell, 11391), from the model's own spike counts.
- **SAME-PATH:** a courtship's relay ticks are the same on (a) and (b) when their count and the sha256 of their list are equal.
  - If they are equal but the two ways' paths are not, the reader refuses the file as broken. The path is the sha256 of both flies' positions and headings and her steps, over all 6000 ticks.
  - With the same heard ticks her steps are the same, so the paths must be.
- **NET:** the reader builds both networks with its own code, not circuitBOf or modelOf, from the three files at their sha256s. It compares them with the run's, cell for cell and edge for edge (source, target and signed count), with the run's added bodies, and with 25.1's counts.
- **CHASE-SAME:** for each courtship, the reader runs stage 4a's chase on its life (flyDayChase.runChase).
  - The sha256 of that chase's 800 ticks' C1 fields must be the song-off way's, and the run's own sha256 of stage 4a's chase must be the reader's.
  - Her step must never have left 0.02 cm.
  - For courtships 0 and 1, every tick is compared field by field, and her step on all 6000 ticks.
- **The file is refused, and nothing weighed,** when:
  - it is a try-out, or its round, section or registration is not 13a's;
  - it lacks the modules, the three files' names and sha256s, the networks or the added bodies;
  - it does not hold the 100 courtships in order, each on its life and LIF seed, with 0 and 1 in full;
  - any way of any courtship is not whole. The reader names the first such courtship, and why.
- **The modules:** the reader names any of the 12 files whose sha256 now differs from the run's. That is reported, not refused.

**The gate** works on a made-up world:
- an ear of 29 cells and 27 edges: JO-B and JO-A cells on each side, a JO-CM, a JO-A3 with no side, one relay cell on each side, the two GFs, AMMC-A1, pC1, a GABA vPN1, DNa02 and one other cell;
- a made-up JO file (20 cells, 32 edges) and two-step file (two GFs, 9 inputs, 10 rows):
  - three cells are added: 900 (SAD109, GABA), 901 (acetylcholine) and 905 (glutamate);
  - not the right relay cell 201 (in (a), with JO input), 800 (in (a)), 904 (no JO input), a JO cell or the GFs;
  - so (b) has 32 cells and 49 edges;
- made-up lives 880000001 + 7919 k and LIF seeds 1900000001 + 7919 k.

Among its checks:
- COURT against values written in it and section 25's words, with 25.4's table parsed;
- CourtLife against ChaseLife, bit for bit over 800 ticks, on 8 made-up lives (fly:medial and the sine read-out);
  - her step, her bearing, the song at exactly 1 cm and just past it;
  - the windows and the scores recounted from the trace;
- circuitBOf's cells, edges, order and counts, and each of its refusals;
- one courtship a tick at a time:
  - her step from the heard ticks, the drives, the relay's ticks;
  - every group's first spike against the ear's own spikes, the trace's columns, and the added cells' counts;
  - the ear run again on its own, spike for spike;
- each row at its bound both ways, the claims, and the Brier score worked by hand;
- the runner's pure parts;
- the reader end to end, on a record the runner's own functions make: three courtships of the made-up world run whole, and 97 more whose song-off ways are run and whose (a) and (b) are copies of the third's. It checks each integrity row missed both ways, 35 refusals in 21 checks, and the reader's lines.

**Its first run failed 9 checks.** The gate's own hand counts of its world were wrong: (a) has 29 cells and 27 edges, not 30 and 41. One check then indexed past (b)'s edges and threw. Only the gate was corrected. It then passed 122 of 122, and a check that runs the ear again on its own, spike for spike, made it 124.

**Planning the mutants showed 27 gaps,** and each became a check before the sweep:
- the sides' keys; the song at exactly 1 cm; a first in-front tick at 0;
- an added cell of a recorded type other than the relay's (DNa02); a two-step file without its GFs;
- her steps off 0.02 cm, counted; the courtship's windows recounted from its trace; every group's first spike against the ear's;
- the GFs' spikes on the right side and with no side; a pC1 spike with no side; HEARD reading (b) alone; SAME-PATH counting only a true;
- the try-out flag in the file's head; the runner's three ways against runCourtship's; the reader's own WANT;
- NET missing on (b)'s sources alone and on (a)'s edge count, and NET's line when it misses;
- nine more refusals:
  - a first spike on the side with none, or a first spike recorded without the song;
  - the scored ticks not 5800, or a first in-front tick not whole;
  - a window not 1000 ticks, or a first spike's step outside its tick;
  - a path's sha256 missing, or a full courtship short of 6000 ticks;
  - the added bodies as text, or a courtship numbered out of place;
- the claims' line when the two claims differ.

That made the gate 151 checks, in about 10 seconds.

**Left out of the sweep,** as no different on any made-up world the gate can build (checked first):
- **a first spike's "sings" set to true.** On six made-up lives every group's first spike fell on a sung tick: the silent ticks are his approach, before any spike;
- **the runner's sha256 of stage 4a's chase taken from the song-off way.** It is the same whenever CHASE-SAME holds, which the reader checks on its own;
- **`j < COURT.tryouts` dropped from courtSeedOf.** DAY_CHASE.tryout has exactly 20 lives, so that mutant is `j > 0` instead.

**The sweep:** 278 mutants, each applying once: 176 in the module, 33 in the runner and 69 in the reader. Each sweep ran in two new tar copies of the engine, one part each, and the gate was green unmutated in each copy first.
- **The first sweep turned 274 of the 278 red** (29 minutes, by its output files' times, with the try-out running beside it for 3 of them). Four stayed green, and each showed a gap in the gate:
  - **M101** divided his in-front share by the courtship's ticks, not the scored ticks. No check read the share: the rows pool the in-front ticks themselves, and the reader only asks that the field be there. A new check asks that it be the in-front ticks over the scored ticks, and none when none were scored.
  - **M111** took as added the inputs with JO input that are not a GF, a JO cell or body 800, instead of those not in (a). In the made-up world the only inputs of (a) with JO input were the GFs, so the two rules picked the same cells. The world gains the right relay cell, 201, as a GF input with JO input. It is in (a), so it is not added, but under the mutant it is.
  - **M174** scored COURTED's Brier term by UNDISTURBED's verdict. In every case the gate scored, the two claims had the same verdict. A new check scores the rows with STAYS missing, and with FOLLOW missing.
  - **M236** let a courtship past the third be marked as kept in full. The gate's fault marked courtship 9 so without giving it ticks, and the reader refused it for the missing ticks instead. A new fault gives it ticks too.
- One more check came with them: every group's spikes on every side, against the ear's own. That made the gate 155 checks.
- **The second sweep ran all 278 against the gate as committed,** in two new copies, with the gate green unmutated in each (155 of 155). **All 278 were red** (139 of 139 in each part). M101, M174 and M236 were each caught by its new check. M111 was caught by circuitBOf's own refusal of cell 201 (a relay type), which ended the gate. It took 30 minutes, by its output files' times.

**A correction to 25.3** (no rule changes): its reported row ends "Courtships 0 to 9, tick by tick". That is left over from a draft. 25.2 keeps courtships 0 and 1 in full, so the reader reports those two, by the 10 s window.

**The try-out** (`tools/flyDayCourtRun.mjs --tryout --workers 2`: the chase's 20 try-out lives, LIF seeds 1700000001 + 7919 k, courtships 0 and 1 in full). It took 182 s on 2 workers, run while the first sweep ran on the other two cores. The numbers below are by `tools/flyDayCourtTryoutFacts.mjs` from its file, and by two scratch scripts where said:
1. **The integrity rows' checks, on the try-out's own file:**
   - NET's check held: (a) 865 cells and 10,483 edges, (b) 1,182 and 17,532, with 317 added; 337 and 564 negative edges. The registered run builds its networks with the same code from the same files, so NET's outcome there is all but known (said first).
   - CHASE-SAME's check held on all 20 try-out lives, and no path was broken.
2. **Each row's fact over the 20.** The rows count the registered 100, so none is graded here:

| row | the try-out's fact | its bound |
|---|---|---|
| FOLLOW | in front on 114,013 of 116,000 scored ticks on (b): 0.9829 | ≥ 0.85 |
| HEARD | the relay spiked on 20 of 20 on (b) | ≥ 95 of 100 |
| SLOWS | her pooled step over ticks 5000 to 5999 on (b): 0.018287 cm | ≤ 0.019 cm |
| STAYS | neither GF spiked on 0 of 20 on (b) | ≥ 95 of 100 |
| SINGS | sung on 114,744 of 116,000 scored ticks: 0.9892 | ≥ 0.5 |
| GF-12A | a GF spiked on 20 of 20 on (a) | ≥ 95 of 100 |
| TWO-LESS | the GFs' spikes summed: (b) 38,990, (a) 33,843 | (b) < (a) |
| SAME-PATH | the same relay ticks on 20 of 20 | all 100 |
| SAD109 | spiked on 20 of 20 on (b), 678 to 781 spikes a courtship | ≥ 95 of 100 |
| PC1-QUIET | no pC1 spike on 20 of 20 on (b) | ≥ 95 of 100 |

   - So on the try-out, STAYS and TWO-LESS would miss, and every other row would hold, with COURTED supported. This is an inference: the rows count 100 other courtships.
   - **TWO-LESS went the other way from 25.4's reasons.** With the two-step cells, the GF spiked about 15% more, not less (computed: 38,990 / 33,843 = 1.152). 25.4 forecast TWO-LESS at 85% and STAYS at 10%.
   - **By a scratch script** (the try-out's counts and `gf-two-step.json`): 30 of the 185 GABA cells added spiked, and 26 of the 117 acetylcholine cells. Their spikes times their synapses onto the left GF: 15,443,964 for the GABA cells and 12,271,773 for the acetylcholine cells. So by that sum, the inhibition onto the left GF outweighs the excitation, and still the GF spiked more. When in each pip each arrives is not checked.
   - **On (a) the left GF spiked about once a pip:** 1,558 to 1,737 spikes a courtship, against about 1,765 pips in 60 s (computed: 60 / 0.034). On (b) it spiked 1,766 to 2,020 times.
   - None of this was known when 25.4 was written. The forecasts stay as written, and will be scored as written.
3. **What else the try-out showed:**
   - **Only the left side spiked:** the left GF, and the left relay (1,737 to 2,017 spikes a courtship, the same on both circuits). The right GF and the right relay never spiked, and neither did AMMC-A1, vPN1, pC1 or DNa02, as in 12b's try-out.
   - **The GF's first spike came before the relay's on all 20,** on both circuits: at ticks 55 to 667, 0.71 to 1.00 cm away, while he sang. The relay's first came at ticks 58 to 674.
   - **He stays close.** After his approach he sang on every tick, at 0.29 cm at the least. In the two full courtships he was at most 0.32 cm away after tick 1000 (by a scratch script).
     - So the scored ticks sung were the same with and without the song on all 20, since the approach is the same until her relay first spikes. All the ticks sung were the same on 19; on courtship 18 they differ by 2.
   - **Her slowing:** H at the end was 0.171 to 0.198. Her pooled mean step fell window by window: 0.01989, 0.01957, 0.01925, 0.01893, 0.01861 and 0.01829 cm, the same on (a) and (b), which are one path.
   - **His in-front share** by window was 0.938, 0.974, 0.984, 0.982, 0.983 and 0.989 with the song. Without it, it was 0.937, 0.969, 0.979, 0.972, 0.974 and 0.978 (0.9757 pooled).
   - **The added cells on (b):** 57 of the 317 spiked on some courtship, and 45 to 51 on each. The 20 most active types (spikes over the 20; cells): CB0758 37,105 (3); SAD103 34,178 (1); SAD064 33,946 (6); WED196 33,080 (1); SAD108 32,958 (1); SAD112_b 31,189 (2); SAD053 31,018 (2); CB0307 30,681 (2); SAD107 29,902 (2); SAD112_c 29,253 (2); WED190 27,147 (1); SAD096 25,015 (1); DNg24 24,075 (1); SAD111 20,896 (2); CB1076 19,525 (5); SAD055 19,200 (2); CB2153 17,098 (4); SAD109 14,799 (1); SAD052 11,975 (4); CB3024 11,509 (6).
4. **The size:** a courtship kept in full is about 4.4 MB, and each of the others about 5.2 kB. So the registered file should be about 9.6 MB (computed: the try-out's 9,154,201 bytes plus 80 courtships of 5,215 bytes), inside 25.5's 5 to 10 MB.
5. **The time:** 182 s for 20 courtships on 2 workers, beside the sweep. So the registered run (100 on 4 workers) should take about 8 minutes (computed: 182 s × 5 / 2 = 455 s), near the top of 25.5's 5 to 8.
6. **The reader refused the try-out's file:** "REFUSED: a TRYOUT file: not the registered experiment", and the courtships not 0 to 99. It named no module whose file had changed since the try-out.

**The note's gates** become 18 with this one (155 checks).

**Not checked by the build:** the runner's worker loop and the reader's command line are not in the gate. The try-out ran the first, and the second refused the try-out's file (above).

### 25.8 The registered read: she hears his song and slows, and he stays in front of her; her Giant Fiber fires on every courtship, and more often with the two-step cells

**Said first:** before the read, these were seen:
- the try-out (25.7): on its 20 lives, STAYS and TWO-LESS would miss and every other row would hold;
- the run's printed line (100 courtships, three ways each, no row printed), its time and load, and the file's bytes and sha256.

Nothing else of the file was seen. Between the build and the read, only the record was committed.

**Done, in order:**
1. The build was committed (88baf7d63), with the 18 note gates green.
2. The registered run ran once, with nothing else running: `node tools/flyDayCourtRun.mjs --registered --out brain/flyDay-stage13a.node.json`, on 4 workers. It took 586 s, from 04:04:47 to 04:14:33 UTC. The 1-minute load was 0.46 before it and 3.50 after, from its own 4 workers.
   - The file is 9,555,016 bytes, sha256 96f94cfc…. It was committed unread (f8c411031).
   - **The run took longer than 25.5 said:** 586 s, against 5 to 8 minutes and 25.7's 455 s. That is about 11.7 s a courtship and circuit (computed: 586 s × 4 workers / 200, with the song-off ways counted in), against 25.5's 6 to 8 s. The size is inside 25.5's 5 to 10 MB.
3. The read ran once: `node tools/flyDayStage13aAgg.mjs brain/flyDay-stage13a.node.json`, the reader of 88baf7d63 (348 ms). It named no module whose file had changed since the run.

**NET and CHASE-SAME HOLD,** so the rows are weighed:
- NET: (a) 865 cells and 10,483 edges, (b) 1,182 and 17,532, with 317 added; 337 and 564 negative edges.
- CHASE-SAME: on all 100, the courtship without the song is stage 4a's chase over its first 800 ticks, and her step was 0.02 cm throughout.

| row | result | forecast | Brier term |
|---|---|---|---|
| NET | **HOLDS** | 97% | 0.0009 |
| CHASE-SAME | **HOLDS** | 95% | 0.0025 |
| FOLLOW | **HOLDS.** On (b) he was in front on 570,063 of 580,000 scored ticks: 0.9829 (bound 0.85) | 75% | 0.0625 |
| HEARD | **HOLDS.** On (b) her relay spiked on 100 of 100 (bound 95) | 92% | 0.0064 |
| SLOWS | **HOLDS.** On (b) her mean step over ticks 5000 to 5999: 0.018279 cm (bound 0.019) | 60% | 0.1600 |
| STAYS | **MISSES.** On (b) neither GF spiked on 0 of 100 (bound 95) | 10% | 0.0100 |
| SINGS | **HOLDS.** On (b) he sang on 577,843 of 580,000 scored ticks: 0.9963 (bound 0.5) | 90% | 0.0100 |
| GF-12A | **HOLDS.** On (a) a GF spiked on 100 of 100 (bound 95) | 95% | 0.0025 |
| TWO-LESS | **MISSES.** The GFs' spikes summed: (b) 195,917, (a) 170,571 | 85% | 0.7225 |
| SAME-PATH | **HOLDS.** The relay spiked on the same ticks on (a) and (b) on 100 of 100 | 90% | 0.0100 |
| SAD109 | **HOLDS.** On (b) SAD109 spiked on 100 of 100 (bound 95) | 65% | 0.1225 |
| PC1-QUIET | **HOLDS.** On (b) no pC1 cell spiked on 100 of 100 (bound 95) | 90% | 0.0100 |
| COURTED (claim) | **SUPPORTED** | 45% | 0.3025 |

**The claims:**
- **COURTED is SUPPORTED:** FOLLOW, HEARD and SLOWS hold.
- **UNDISTURBED is NOT SUPPORTED:** STAYS misses. Her GF fired on every courtship.

**The forecasts' score:** Brier **0.1094 over 13 terms**, from the reader's line. By code, from 25.4's forecasts and the verdicts: 1.4223 / 13 (computed).
- 11 of the 13 went the forecast's way. TWO-LESS (85%) missed, and COURTED (45%) was supported.
- TWO-LESS gave 0.7225 of the sum (51%, computed), and COURTED 0.3025 (21%).
- Stage 12a″'s score was 0.0308, 12b's 0.0216, 12a′'s 0.1996, and 12a's second read's 0.2363.
- **The try-out came first** (25.7), and it showed both misses. The forecasts were written before any stage-13 code (25.4) and were not changed, so the score is theirs as written. What 25.7 said the try-out's rows "would" do was not a forecast, and is not scored.

**Reported** (from the reader's lines; the ratios and shares by code from them):
- **Her GF fired on every courtship, the left GF only:**
  - on (a), 1,517 to 1,732 spikes a courtship (median 1,717); on (b), 1,740 to 2,048 (median 1,965.5). The right GF never spiked.
  - (b) over (a): 1.149 summed, and 1.145 by the medians (computed).
  - A minute of song holds about 1,765 pips (computed: 60 s / 34 ms). So on (a) the left GF fired about once a pip. On (b), on at least half the courtships (its median is 1,965.5), it fired more times than there were pips, so it fired twice in some pips (an inference: the song is the model's only drive).
  - Its first spike came at tick 51 to 793 (median 82) on both circuits, while he sang, on all 100. He was 0.58 to 1.00 cm away on (a), and 0.51 to 1.00 on (b).
  - Those distances' ranges, and those of her bearing of him, differ between the two circuits, though each courtship's two ways are one path. So on some courtships the first spike came on another tick on (b) (an inference from the ranges).
- **Her relay** spiked 1,644 to 2,033 times a courtship (median 1,907), on the left only, on 973 to 1,198 ticks (median 1,133). Both are the same on (a) and (b).
- **Her slowing:** H at the end was 0.162 to 0.200 (median 0.189), the relay's ticks over 6000 as 25.2 defines it (computed: 973 / 6000 and 1,198 / 6000). Her pooled mean step fell in each 10 s: 0.01988, 0.01956, 0.01924, 0.01892, 0.01860 and 0.01828 cm, the same on (a) and (b). In the last 10 s she was 8.6% slower than 0.02 cm (computed), inside 25.4's 4% to 12%.
- **His in-front share** in each 10 s was 0.936, 0.978, 0.984, 0.981, 0.987 and 0.987. Without the song, when she keeps her step, it was 0.935, 0.975, 0.978, 0.973, 0.977 and 0.974 (0.9757 pooled, against 0.9829).
- **The ticks sung:** 0.884 of the first 10 s, and all of each other 10 s (1.000 to three places), on both circuits. Without the song he would have sung on 0.9963 of the scored ticks, as with it.
- **The least distance** over the scored ticks was 0.178 to 0.295 cm (median 0.293). He stood on 375 to 532 ticks (median 490.5).
- **AMMC-A1, vPN1, pC1 and DNa02** never spiked, on either circuit.
- **The added cells on (b):** 59 of the 317 spiked on some courtship, and 45 to 53 on each (median 49). The 20 most active types were the try-out's 20, in the same order (spikes over the 100; cells): CB0758 187,318 (3); SAD103 172,481 (1); SAD064 171,794 (6); WED196 166,944 (1); SAD108 166,378 (1); SAD112_b 157,319 (2); SAD053 156,673 (2); CB0307 155,706 (2); SAD107 151,198 (2); SAD112_c 147,704 (2); WED190 137,191 (1); SAD096 126,127 (1); DNg24 121,902 (1); SAD111 105,704 (2); CB1076 98,435 (5); SAD055 96,848 (2); CB2153 86,251 (4); SAD109 74,730 (1); SAD052 59,308 (4); CB3024 57,000 (6).
  - SAD109, JO-A's largest two-step cell by 24.8's measure, was 18th, with about 747 spikes a courtship (computed).
- **Courtships 0 and 1, by the 10 s window:** (a) and (b) agree in every window, and differ only in the GF's spikes: 1,726 and 1,963 on courtship 0, and 1,712 and 1,942 on courtship 1. The relay's ticks were 1,157 and 1,121. Without the song he was in front on fewer ticks in 11 of their 12 windows, and on as many in the other (computed).

**What it says** (25.3's fixed readings, and the inferences labelled):
- **COURTED supported** (25.3's reading): the chase's circuit keeps the singing male on a slowing female, and her ear, run on the male CNS's circuit, hears him often enough for 25.2's rule to slow her. The rule's numbers are chosen, so the size of her slowing says nothing about a real fly.
- **STAYS missing, without TWO-LESS** (25.3's reading): the two-step cells do not hold the GF back. Here it went further: with them, the GF fired about 15% more (computed).
  - So in this model, the inhibition that 24.8 found in the wiring does not keep the GF quiet (an inference). By the try-out's scratch sum (25.7), the added inhibitory cells' spikes times their synapses onto the left GF outweighed the excitatory cells', and still the GF fired more. Why is not checked.
- **Either way** (25.3): this is the male CNS standing in for her, without the two-step cells' other wiring.
- **For 12b's finding** (an inference): in this model, the song sets off her GF on every courtship, with the two-step cells or without them. So 12b's finding does not come from leaving out the two-step cells. It still rests on the male CNS standing in for her (25.6).
- **SAME-PATH held, as 25.4 reasoned:** AMMC-A1 never spiked, so the GF's extra spikes on (b) never reached the relay, and her path did not change.

**NOT CHECKED (the read):** as 25.6 planned:
- her ear is the male CNS's;
- the two-step cells' other wiring, and paths of three steps or more;
- the transmitters as signs;
- the song's mode and amplitude;
- his own hearing of his song, and the arousal that starts a courtship;
- her receptivity;
- her slowing's gain, window and input;
- a takeoff by her GF, which is recorded only;
- the page, which is 13b.

And from this read:
- why the GF fires more with the two-step cells: which added cells add its spikes, and when in each pip their spikes arrive;
- whether it fires twice in some pips on (b): inferred above from the counts, not counted;
- on which courtships its first spike came on another tick on (b);
- why the run took longer than 25.5 said.

## 26. STAGE 13b REGISTRATION: the courtship on the page (2026-12-24, written after 13a's read (25.8) and before any stage-13b code exists; no courtship has been run on the page; Keith: "you can kee[ going through stage 13 with my approval, if you can.")

**Stage 13b is defined here, and this reading is mine.** Section 25 named it: the courtship as an act on the page (fly-day.html), with its sound. Keith can redirect it.

**Where things stand** (25.8):
- In node, the singing male stays in front of a slowing female, and she hears him: COURTED is SUPPORTED.
- Her Giant Fiber fires on every courtship, and more often with the two-step cells: UNDISTURBED is NOT SUPPORTED.
- None of the courtship is on the page yet.

**The question:** does the page play 13a's courtships as node ran them, with her sound, in real time?

### 26.1 What was read or seen before this registration (said first)

- **13a's read** (25.8): every line the reader printed. 25.7's try-out.
- **For the build's plan, the code of:**
  - `brain/flyDayChasePage.mjs` (the chase act), `brain/flyDaySongShow.mjs` (12b's ear panel, its song hook and the sound) and fly-day.html's acts and switches;
  - `tools/ship/flyDay.mjs`'s stage 12b (its page script and its run), and the page gate's section names;
  - `brain/flyDaySong.Ear`: the drives and the samples are float32 (22.7's build choice);
  - `tools/flyDayCourtRun.mjs`: what 13a's record keeps for each courtship and way. That is the scores, the 10 s windows, her steps, the relay's tick count and its list's sha256, the recorded groups' spikes by side and their first spikes, and on (b) the added cells' spikes. It also keeps the sha256s of the first 800 ticks and of the whole path. Courtships 0 and 1 carry every tick.
- **11.7:** the harness's Chromium and node give different last bits for some arguments of Math.atan2, sin, cos, tanh and exp, so no page here can replay a chase bit for bit. C1′'s rule is: the calls and the whole numbers exactly, every other number within 1e-9.
- **12b's page** (22.7, 22.8): every drive, every spike and the samples' sha256 were node's on its page days. Its whole chase tick was 1.00 ms (median), 1.50 (p95) and 9.00 (max) on the command alone, with 12a's 865 cells.
- **13a's run** took about 11.7 s a courtship and circuit on 4 workers (25.8). That is about 1.95 ms a tick (computed: 11.7 s / 6000).
- **Not run or seen:** no page has run a courtship. No time of a courtship tick on the page is known.
- **Between 13a's read and this registration** nothing else was committed. The read is 05dda2ec0.

### 26.2 Fixed choices

**The act** (fly-day.html): a new act, "the courtship (stage 13)".
- **Its controls:** the courtship k (0 to 99: `DAY_CHASE.lives[k]` with LIF seed 1600000001 + 7919 k, 13a's), and her circuit: (b) with the two-step cells (the default), (a), or no song. The page's pace control: at the fly's time a tick is 10 ms, so a courtship is 60 s.
- **Its views:**
  - the two flies from above, with the 1 cm within which he sings;
  - his tracking circuit, as the chase act draws it;
  - her step and H over the courtship;
  - her ear's panel, 12b's over 6000 ticks: her antennae's drives, the JO cells by side, and a raster of her relay, GF, AMMC-A1, vPN1, pC1 and DNa02. A GF spike is marked "her Giant Fiber: no takeoff (13)".
- **Her Giant Fiber moves nothing:** drawn and not wired, as 12b's ear's GF. 13a found it fires on every courtship (25.8), and the act says so.
- **The sound:** what her antennae hear, as 12b's: left s_L and right s_R, times the pip's waveform, times 0.5, at 44.1 kHz. A Listen button plays it.
- **The honesty strip** gets a courtship line:
  - he is the chase's circuit, and sings 12b's pips when she is within 1 cm;
  - she is the chase's passer, with 12b's stand-in ear and the male CNS's circuit, (a) or (b): there is no female connectome;
  - her slowing is a stand-in rule (25.2);
  - her Giant Fiber fires to his song on every courtship in node (25.8). Here it is drawn and moves nothing.

**The code:** the page's courtship is 13a's own.
- `brain/flyDayCourt.mjs`'s CourtLife, stepOf and circuitBOf, and `brain/flyDaySong.mjs`'s Ear and modelOf, are called a tick at a time by a new page module, `brain/flyDayCourtPage.mjs`.
- Each tick is runCourtship's (25.2, 25.7): her step from the heard ticks before it; the life's tick; then the ear, at r_t if he sang and at silence if not, at her bearing of him. Then the tick's samples are filled.
- Its record of each courtship and way has the 13a runner's fields, with its sha256s taken by crypto.subtle.
- No 13a module is changed.

**The page's files:**
- the three circuit files are fetched from the engine's origin, and refused unless their sha256s are 25.2's;
- circuit (b) is built by circuitBOf, and both models by flyDaySong.modelOf.

**The page's run:** `tools/ship/flyDay.mjs --stage 13b`, in headless Chromium on this container, with no WebGPU device asked for. It is not paced, and it draws every 10 ticks, as the chase act does unpaced.
- **Courtships 0 to 9,** each three ways (no song, (a), (b)). Courtships 0 and 1 carry every tick, as 13a kept them. Every way with the song also carries every tick's two drives.
- **Written to `brain/flyDay-stage13b-page.json`,** with every tick's time (the whole tick, and the ear's share), the browser, and the machine's load before and after. It runs with the machine to itself.
- **`--tryout`:** 13a's try-out courtships 0 and 1 (`DAY_CHASE.tryout[0]` and `[1]`, LIF seeds 1700000001 and 1700007920), three ways, every tick. The file says it is a try-out.

**The node record it is held to:** `brain/flyDay-stage13a.node.json` (f8c411031, sha256 96f94cfc…), committed before this section.

### 26.3 Rows

| row | kind | rule |
|---|---|---|
| **FILES** | integrity | The page's three files' sha256s are 25.2's. Its (a) has 865 cells and 10,483 edges, and its (b) 1,182 cells, 17,532 edges and 317 added. The node record is 13a's, by its sha256. The page file holds courtships 0 to 9 in order, three ways each, 0 and 1 with every tick, and is not a try-out |
| **PAGE** | weighed | Every page courtship and way against the same in 13a's record, by C1′ widened to the courtship (below). HOLDS on 10 of 10, all three ways |
| **SOUND** | weighed | On every way with the song, the page's samples' sha256 equals the one node computes from the page's own drives. HOLDS on 20 of 20 |
| **D3-COURT** | weighed | The page's whole tick on (b) over the 60,000 ticks of courtships 0 to 9: his step, her ear and its 100 model steps, the samples, and the drawing. HOLDS if the median ≤ 10 ms and the p95 ≤ 20 ms (16.3's tick bounds, the nearest rank) |
| reported | - | Each way's tick times (median, p95, max), with the ear's share; each continuous field's largest difference from node, and where; how many paths' sha256s equal node's; the file's size; the browser |

**PAGE's rule** (11.7's C1′, widened to the courtship):
- **Exactly equal:**
  - every whole number of the record: the scores' counts and first in-front tick, the windows' counts, her heard ticks and steps off 0.02 cm, the relay's tick count and its list's sha256, every recorded group's spikes by side, each first spike's tick and step and whether he sang, and the added cells' spikes;
  - on courtships 0 and 1, every tick's walk or stand, in-front call (|e| ≤ 15°), whether he sang, the relay's spikes, the GF's spikes by side, and both drives (float32).
- **Within 1e-9:** every other number:
  - the scores' sum of |e|, least distance and share, the windows' and her steps' sums, H, and each first spike's distance and bearing;
  - on courtships 0 and 1, every tick's bearing, seen bearing, command, heading, both flies' positions, distance, her heading, her bearing of him and her step.
- **Not compared:** the sha256s of the paths and of the first 800 ticks. They hash the doubles' last bits, which differ (11.7). They are reported.

**The SOUND rule's node side:** for each tick, the samples are 0.5 × the drive × flyDaySong's waveAt, as float32, left channel then right, the sha256 over their bytes (12b's). On courtships 0 and 1, PAGE also holds the page's drives to node's.

**The claim, ON-PAGE** ("the page plays 13a's courtships as node ran them, with her sound, in real time"):
- **SUPPORTED** if PAGE, SOUND and D3-COURT hold;
- **NOT SUPPORTED** if one misses;
- **not weighed** if FILES misses.

**What each miss would say:**
- **PAGE:** the page's courtship is not node's. That is a slip in this build, or a call that flipped within about 1e-14 of a bound (11.7's risk), or a float32 drive rounded the other way. Her step feeds on her heard ticks, so one flipped spike changes all that follows.
- **SOUND:** the samples are not those of the drives: a slip.
- **D3-COURT:** the courtship is exact, but too slow on this machine to play in real time.

**The Brier score:** over the four rows and ON-PAGE (5 terms). If FILES misses, over FILES alone.

### 26.4 Forecasts (written now, before any stage-13b code)

| row | forecast |
|---|---|
| FILES | 97% |
| PAGE | 85% |
| SOUND | 92% |
| D3-COURT | 80% |
| ON-PAGE (claim) | 65% |

**The reasons** (inferences):
- **FILES:** the page checks the three files as the runner did. The risk is a slip in the page's record.
- **PAGE:** 12b's PAGE held on its 20 page days, every drive and spike exact. Here each courtship is 6000 ticks, 7.5 times a chase, and her step feeds on her ear, so one flipped spike changes the rest. The risks are a flipped call (11.7), a float32 drive rounded the other way (22.7), and slips in a new module.
- **SOUND:** the samples are float32 products of the float32 drives and the float32 wave table, the same in both engines, as 12b's were.
- **D3-COURT:** circuit (b) has 1,182 cells and 17,532 edges, against 12b's 865 and 10,483. 12b's page tick was 1.00 ms (median) and 1.50 (p95). 13a's node run was about 1.95 ms a tick a circuit, beside three other workers. The risk is the p95: the drawing every 10 ticks, her 6000-tick panel, and the garbage collector.
- **ON-PAGE:** PAGE × SOUND × D3-COURT, about 0.85 × 0.95 × 0.80 (computed: 0.646), SOUND given PAGE.

### 26.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayCourtPage.mjs` (page code, no node import): the page's kit (the three files fetched, hashed and built), the courtships a tick at a time (drawn and timed), their records, and the act's views;
  - fly-day.html: the courtship act, its words and the honesty strip's line;
  - `tools/ship/flyDay.mjs --stage 13b [--tryout]`: the page's run;
  - `tools/flyDayStage13bAgg.mjs <node record> <page record>`: the one reader, committed before the run;
  - `tools/ship/flyDayCourtPage-selfcheck.mjs`: the pure gate, on made-up circuits and lives. It checks the page module's courtship against flyDayCourt.runCourtship in node, bit for bit; the record's fields; PAGE's and SOUND's rules on made-up records; the reader end to end; and this section's words;
  - the page gate (`tools/ship/flyDayRun-selfcheck.mjs`) gains two sections: the command's try-out against node, and the act played and stopped early;
  - `tools/flyDayCourtPageSweep.mjs`: the mutation sweep.
- **Then:** the try-out (said in 26.7, before the registered run), the page's registered run (committed unread), and the read (26.8).
- **Cost:** 30 ways of 6000 ticks, 20 with the song. At about 2 to 3 ms a tick with the song, that is about 4 to 6 minutes (computed: 120,000 ticks × 2 to 3 ms). The file is about 12 MB: courtships 0 and 1 in full (about 8.8 MB, as 13a's), the drives (about 2.4 MB) and the tick times.
- **The note's gates** gain this one.

### 26.6 NOT CHECKED (planned)

- **All of 25.6:** her ear is the male CNS's; the two-step cells' other wiring; the transmitters as signs; the song's mode and amplitude; his own hearing and the arousal; her receptivity; her slowing's gain, window and input.
- **Other browsers and machines:** the times are this container's headless Chromium.
- **The sound as heard:** the page computes and plays it, and no one listens here.
- **A paced courtship's real length:** D3-COURT times the ticks unpaced.
- **The act's pictures:** the page gate checks them for shape only, as for the other acts.
- **Her Giant Fiber wired to a takeoff:** not done. By 25.8's first spikes (median tick 82) she would leave in her first second. That is left to Keith.

### 26.7 The build, the gates, the sweep and the try-out (said first)

**Between the registration and the build:** nothing else was committed. The build followed eb0ba240d, and no word of 26.1 to 26.6 was changed.

**Seen for the build:**
- the code of 13a's `brain/flyDayCourt.mjs` and `tools/flyDayCourtRun.mjs`, 12b's page parts (`brain/flyDaySongShow.mjs`, `brain/flyDayChaseShow.mjs`, `tools/ship/flyDay.mjs`'s stage 12b), fly-day.html, and 12b's and 13a's sweeps (`tools/flyDaySongSweep.mjs`, `tools/flyDayCourtSweep.mjs`), to reuse their parts;
- `brain/flyDayChase.mjs`'s wirings, lives and passer step;
- the dev checks and the try-out below. Neither ran any of the page's registered courtships, 0 to 9.

**Built:**
- `brain/flyDayCourtPage.mjs` (page code, no node import):
  - COURT_PAGE: 26.2's choices and 26.4's forecasts. MODULES: the 17 files the page's run depends on (this module; 13a's court module; 12b's song modules; the LIF module; the chase's two modules and the four the chase imports; the command, the harness and fly-day.html; and the three circuit files). The run records their sha256s;
  - courtKitOf: the three circuit files fetched and refused unless their sha256s, by crypto.subtle, are 25.2's. Then circuit (b) is built by circuitBOf and both models by flyDaySong.modelOf;
  - Courtship: runCourtship's tick, one at a time. Its walk is her step from the heard ticks before the tick, then the life's tick. Its listen is the ear at r_t if he sang and at silence if not, at her bearing of him, with the tick's samples, then the tallies;
  - wayRecordOf: the 13a runner's record of a way (its wayOf), with its sha256s by crypto.subtle. samplesShaOf: SOUND's node side (26.3);
  - the views: the two flies from above with the 1 cm ring round her; his circuit, by the chase act's drawCircuit; her step and the ticks her relay spiked; and her ear's panel, 12b's over 6000 ticks, with her GF's first spike marked;
  - courtActOnPage: the act's loop, one courtship and way at a time;
  - courtWords: the act's words. RULE and compareWays: PAGE's rule (26.3). rowsOf, claimOf and brierOf.
- **fly-day.html:** the courtship act (26.2's controls, views and words), the honesty strip's line and Listen.
- **`tools/ship/flyDay.mjs --stage 13b [--tryout]`:** the page's run. It records the 17 files' sha256s, the browser, the machine's cores and load before and after, the run's seconds and the page's errors, and prints no row.
- **`tools/flyDayStage13bAgg.mjs`:** the reader, committed before the run.
- **`tools/ship/flyDayCourtPage-selfcheck.mjs`:** the pure gate, 138 checks.
- **The page gate** (`tools/ship/flyDayRun-selfcheck.mjs`) gains 1n and 2m, 19 checks. `--13b-only` runs those two alone.
- **`tools/flyDayCourtPageSweep.mjs`:** the sweep, 284 mutants.

**Settled in the build, where 26 did not say.** Each was settled before any registered courtship was run:
- **FILES also asks** that the file is 13b's page run: its round, section 26, path "page", and its registration's commit, eb0ba240d. It asks that the page reported no error, and that the three files' names are 25.2's as well as their sha256s.
- **FILES also asks that every way's record is whole:**
  - 6000 ticks, not stopped;
  - the scores, the six windows, her steps, the relay's tick count and the sha256 of its list;
  - both paths' sha256s;
  - every tick's time, and with the song the ear's share of it;
  - with the song: both drives (6000 float32s a side, in [0, 1]), the samples' sha256, the groups and the first spikes. Without it, none of those;
  - on courtships 0 and 1, every tick; on the others, none.

  So a broken file misses FILES, and nothing is weighed, rather than breaking the read. On a FILES miss the reader also reports the page file's size.
- **D3-COURT's median** is flyDayStage1Agg.medianOf (with an even count, the mean of the two middle ticks), as stage 8's reader takes it. Its p95 is the nearest rank (26.3).
- **A tick's time** runs from just before the flies' steps to just after the drawing, on the ticks that draw. It covers her ear and its 100 model steps, the samples, the tallies, the trace's columns and the views' own bookkeeping. The ear's share is the ear's tick alone, with its samples and tallies. The clock is the page's performance.now().
- **The drawing and the yields:** the views draw every 10 ticks inside the timed tick, and once more, untimed, at a Stop. Unpaced, the page yields to the browser every 10 ticks, after the tick's time is taken, so that the pictures paint and Stop is heard.
- **The act** plays one courtship, one way, from the courtship k and her circuit chosen. The first Play fetches and checks the three files. Paced by the page's pace control (at the fly's time, at least 10 ms a tick), it draws every tick. Stop ends it early, and its words then say "(stopped after N ticks)". The act keeps her samples for Listen. The run's file keeps their sha256 and the drives, not the samples. The act has no Measure button: the registered courtships are the command's.
- **The rows' rules are rowsOf's alone.** The reader's PAGE, SOUND and D3-COURT functions return counts and times, and no verdict of their own.

**The dev checks (said first).** These were run before the gates, by scratch scripts, on two made-up courtships of 300 ticks: lives 424242 and 5151, LIF seeds 99 and 7, on the three real circuit files, three ways each:
- **in node,** the page's Courtship against runCourtship. Its result was runCourtship's exactly, field for field, and so were the way records. PAGE's rule held on all 6 ways, and SOUND on the 4 with the song;
- **in headless Chromium,** the page's against node's. PAGE's rule held on all 6, and SOUND on the 4. No path's sha256 was node's, and the largest difference was 1.24e-14 (a sum of |e|). Undrawn, and timed over all 300 ticks at once, (b) took 494.3 and 611.1 ms: 1.65 and 2.04 ms a tick (computed). On (a), 1.19 and 1.47 (computed from 357.3 and 440.5 ms);
- **courtship 50's words** (13a's courtship 50, read in 25.8; no stage-13b row reads courtships 10 to 99). In node, after 150, 300, 500 and 730 ticks, the act's words differed whenever the life was 51, the LIF seed one more, or the way (a). Without the song they differed with life 51. So the page gate's comparison of the words can tell those apart. At 730 ticks on (b) they began "he was in front on 522 of 530 scored ticks (98.5%); he sang on 653 ticks; her relay spiked on 126 ticks (H 0.0210)".

**The try-out (said first).** This is `flyDay.mjs --stage 13b --tryout`, run by the page gate's 1n: 13a's try-out courtships 0 and 1, three ways each, every tick. Node computed the same two courtships with the 13a runner's own functions. It was run four times: three while building, and once more to confirm before the sweep.
- **Each time PAGE's rule held** on both courtships and all three ways, and SOUND on 4 of 4.
- **The paths' sha256s equal to node's:** 0 of 6, and the first 800 ticks' 0 of 6.
- **The largest differences from node,** the same in all four runs:
  - the scores: sum of |e| 1.1e-12, least distance 2.6e-15;
  - the trace: e 2.2e-14, c 8.2e-14, th 1.7e-14, x 7.1e-15, y 5.3e-15, px 3.6e-15, py 5.6e-17, r 6.3e-15, eh 1.7e-14, seen 2.2e-14;
  - the first spikes: r 2.2e-16, eh 8.9e-16.
- **The times:**

| run | (b): median / p95 / max (ms) | the ear's share | (a) | no song | page | node | file (bytes) | load before → after (1 min) |
|---|---|---|---|---|---|---|---|---|
| 1 | 2.00 / 3.70 / 11.10 | 1.90 / 3.50 / 6.80 | 1.40 / 2.70 / 11.30 | 0.00 / 0.70 / 9.90 | 67 s | 36 s | 9,630,250 | 0.03 → 0.81 |
| 2 | 1.90 / 3.40 / 7.30 | 1.90 / 3.20 / 5.50 | 1.50 / 2.60 / 12.20 | 0.00 / 0.70 / 9.00 | 66 s | 30 s | 9,636,187 | 0.12 → 0.89 |
| 3 | 1.90 / 3.20 / 11.90 | 1.90 / 3.10 / 6.10 | 1.40 / 2.60 / 13.90 | 0.00 / 0.70 / 17.20 | 64 s | 29 s | 9,640,026 | 0.08 → 0.91 |
| 4 | 1.90 / 3.10 / 10.10 | 1.90 / 2.90 / 8.10 | 1.40 / 2.40 / 8.10 | 0.00 / 0.70 / 16.60 | 63 s | 28 s | 9,644,562 | 0.03 → 0.83 |

  - Each way's figures are over its 12,000 ticks. The load is that of the whole page-gate run.
  - Every time is a whole number of tenths of a ms: that is this Chromium's clock step. So "0.00" means under 0.1 ms.
  - The ear's median share was 1.90 ms in all four runs, against a median whole tick of 1.90 or 2.00 on (b). So the ear is most of a tick (inference).
  - **D3-COURT's bounds** are 10 ms (median) and 20 ms (p95). The try-out's (b) was 1.9 to 2.0 and 3.1 to 3.7. If the registered courtships take as long, D3-COURT will hold (inference: other courtships, and a 60,000-tick run).
  - **The file's size:** run 4's file is 4,822,281 bytes a courtship in full (computed: 9,644,562 / 2). 13a's try-out file was 4,530,166 a courtship in full (computed from 25.7: 9,154,201 bytes, less 18 courtships of 5,215 bytes, over 2). So the page adds about 292,000 bytes a courtship, its drives and tick times. Then the registered file should be about 12.0 MB (computed: 9,644,562 + 8 × (5,215 + 292,116)), as 26.5 said. That assumes the drives and times take as much room on courtships 2 to 9 (inference).
- **The page gate's 2m** played courtship 50 on (b), unpaced, for 1.5 s, then stopped it: after 750 ticks in run 4. Without the song it played at the fly's time for 2.5 s: 235 ticks in 2,511 ms in run 4.
  - In run 1, 2m's Listen check failed. Its courtship was stopped after 20 ticks, so its sound was 0.2 s long. The sound had ended before the check, 300 ms later, and the button was back to "Listen". The gate now plays 1.5 s before Stop. Only the gate changed.
- **26.4's forecasts** are not changed. None of this was known when they were written.

**Found by reading and by the dev checks, before any gate ran.** Each was fixed in the build:
- **the views' trails** began with a point made up from his heading, and hers on her second tick. Both now start where the flies start, as the chase act's do;
- **compareWays** compared the ticks one by one only when nothing else had missed. Now it compares them whenever the columns are 6000 long, so that every miss is named. It now also names any field of node's record that its rule does not;
- **the command** took the 17 files' list from a module it had not imported. The list moved into the page module (MODULES);
- **12b's gate pins the command's stage-12b line.** Stage 13b's line was put before it, so that line is unchanged.

**The gates:**
- **The pure gate's first run** passed 124 of 124. It uses 13a's gate's made-up world and made-up lives and LIF seeds, and no real circuit.
- **Planning the mutants showed gaps,** and 13 checks were added before the sweep:
  - MODULES, pinned;
  - the top view's words and ring at every drawing, and the views' state against the courtship's own;
  - courtWords, word for word, on each way and when stopped early;
  - more of compareWays's misses: an extra window, or a window's count off; a column a tick too long; the scores or her steps missing; a difference on tick 0, and on the last tick; a first spike with no side, added or taken away;
  - the reader's lines, the claim and the Brier score, word for word;
  - D3-COURT's line, and a median of alternating ticks;
  - the paths' reported line, and the order of the largest differences;
  - a courtship on the wrong seeds;
  - 10 more of FILES's refusals, 42 in all, each with the page file's size reported;
  - the command's record of the page's errors.
- **Two of the new checks failed on their first run.** They expected 40 drawings, and a stopped courtship draws a 41st at the Stop. Only the two checks were corrected.
- **The pure gate:** 137 of 137, in about 48 s, before the sweep. It became 138 checks after the first sweep (below).
- **The page gate's 1n and 2m:**
  - their first run passed 16 of 17 (run 1's Listen, above), and 17 of 17 after the fix;
  - then 2m gained two checks: the act's words against node's same courtship for the same ticks, on (b) and without the song (with courtship 50's dev check, above). Its checks of the pictures and the pace were made stricter: each canvas's pixels must change, her ear's panel must not change without the song, and a paced courtship must be no faster than the fly's time;
  - 19 of 19 since (runs 3 and 4), in about 100 s.

**The sweep:** 284 mutants, each applying once. 251 run against the pure gate: 142 in the module, 73 in the reader, 19 in the command and 17 in fly-day.html's text. 33 run against the page gate's 1n and 2m: 18 in fly-day.html, 11 in the module and 4 in the command.
- **No mutant makes a gate read a registered stage-13b courtship,** or open 13a's node record. The mutants that could route a try-out to the registered courtships are in the pure list alone. No page mutant touches Stop, the pace, or the try-out's courtships or seeds. The act's courtship mutants choose courtships 51 and up.
- **The first sweep ran in two new tar copies of the engine,** one part each, with each gate green unmutated in each copy first (137 of 137; 19 of 19). It took 2 h 29 min (05:31:49 to 08:00:59, computed). **281 of the 284 were red.** Three stayed green:
  - **M98 stayed green:** courtWords counting the two-step cells with more than one spike, in place of any. No made-up cell spikes exactly once, so the word-for-word check could not tell. A new check sets the counts to 0, 1 and 7, and the words must say "2 of the 3", written out in the gate. That made the gate 138 checks. M98 alone, in a new copy with the gate green unmutated first (138 of 138), was then red.
  - **M136 stayed green:** D3-COURT's rule without its check that the p95 is a number. The gate tried a p95 left undefined, and `undefined <= 20` is false in JavaScript, so it could not tell. Only `null` compares as 0. The gate now also tries a p95 of null, and D3-COURT must miss. In the read itself, the reader's medians and p95s are both numbers or both null, so the read could not tell either (inference from its stats function). The check is of rowsOf's own rule.
  - **M33** (below, under left out): equivalent.
- **A second sweep against the gate with both new checks** started at 08:01:40 in three new copies, the pure gate green unmutated in each (138 of 138). It ran 64 of the 284, all red, and then stopped, unfinished. Its three files end between 08:21:29 and 08:22:03, each in the middle of its part, with no last line. When the session resumed at 17:06, its processes were gone and the machine had been up under a minute. So the container was stopped at about 08:22, with the sweep in it (inference from those times). No task of the session was watching the sweep then. That sweep counts for nothing here.
- **The third sweep** ran all 284 against the gate as committed (138 checks), in three more new copies, one part each. **All 284 were red:** 95 of 95, 95 of 95 and 94 of 94. None was green, stalled, unapplied or skipped. M98, M136 and M33 (as replaced) were red in it. Each gate was green unmutated in each copy first (138 of 138; 19 of 19). It took 1 h 43 min, from 17:08:19 to 18:50:56 (computed), with the 1-minute load 0.58 before it and 1.30 after.

**Left out of the sweep,** as no different on any real use (by reading the code):
- **the act's draw at the end ("|| court.done"):** 10 and 1, the two values of `every`, both divide 6000;
- **the samples' sha256 from the ear's own drives,** in place of the ear's bytes: equal whenever the ear's samples are its drives' samples, which SOUND checks from the page's file;
- **Object.is for !==, and !(d ≤ tol) for d > tol, in compareWays:** they differ only on -0 and NaN, which JSON carries as 0 and null;
- **a whole-number field moved between "exactly" and "within 1e-9":** two whole numbers within 1e-9 are equal;
- **FILES's "courtships, not 10" by < for !==:** a longer list misses on its eleventh courtship's k;
- **the kit's sha256s from the list asked for,** in place of the bytes' own: equal once the bytes' sha256 is checked against it;
- **found green in the first sweep (its M33 as first written): the try-outs kept in full by the registered rule alone,** "tryout ? true :" dropped from courtshipsOf. The try-outs are courtships 0 and 1, which the registered rule keeps in full too, so no run, and no gate, can tell the two apart. M33 was then made "tryout ? false :" (the try-outs not kept in full), and run on its own in a third new copy, with the gate green unmutated there first (137 of 137). It was red: "courtshipsOf(true): the try-outs 0 and 1 ... in full" failed.

**The note's gates** become 19 with this one (138 checks).

**Not checked by the build (beyond 26.6):**
- the dev checks ran 300 ticks, and the try-out two courtships. Neither is the registered run;
- **the act's pictures:** checked for shape on recording canvases (the pure gate), and for ink and change in the page (2m), not by eye;
- **the act's pace:** 2m checks that a paced courtship is no faster than the fly's time, not that it keeps up with it;
- **Listen:** 2m checks that it starts and stops a WebAudio source, not what it sounds like;
- **the act on (a), and on courtships other than 50:** not played in the page gate. Its words were checked in node for courtship 50 alone;
- **the sweep's mutants** are one-line slips. A gate that catches them all can still miss others.

### 26.8 The registered read: the page plays 13a's courtships as node ran them, with her sound, in real time

**Said first:** before the read, these were seen:
- the try-out (26.7): on its two courtships, PAGE's rule held on all three ways and SOUND on 4 of 4, and (b)'s ticks were well inside D3-COURT's bounds;
- the run's printed line (10 page courtships, three ways each, no row printed), its time and load, and the file's bytes and sha256.

Nothing else of the file was seen. Between the build and the read, only 26.7 and the record were committed.

**Done, in order:**
1. The build was committed (1f144f9ff to 9870b291b, then 26.7 at 556d54322), with the 19 note gates green.
2. The registered run ran once, from 556d54322, with nothing else running: `node tools/ship/flyDay.mjs --stage 13b --out brain/flyDay-stage13b-page.json`. It took 295 s, from 18:59:17 to 19:04:12 UTC, inside 26.5's 4 to 6 minutes. The 1-minute load was 0.18 before it and 0.91 after, on 4 cores.
   - The file is 13,510,226 bytes, sha256 35a21033…. It was committed unread (c517c769f).
3. The read ran once: `node tools/flyDayStage13bAgg.mjs brain/flyDay-stage13a.node.json brain/flyDay-stage13b-page.json`, the reader of 1f144f9ff (1.5 s). It named no module whose file had changed since the run.

**FILES HOLDS,** so the rows are weighed:
- the page's three circuit files are 25.2's, by their sha256s: (a) 865 cells and 10,483 edges, (b) 1,182 and 17,532, with 317 added;
- the node record is 13a's, by its sha256;
- the file holds courtships 0 to 9 in order, three ways each, with every tick kept on 0 and 1. It is not a try-out.

| row | result | forecast | Brier term |
|---|---|---|---|
| FILES | **HOLDS** | 97% | 0.0009 |
| PAGE | **HOLDS.** On 10 of 10 courtships, all three ways held 26.3's rule | 85% | 0.0225 |
| SOUND | **HOLDS.** On 20 of 20 ways with the song, the page's samples were the ones node computes from the page's own drives | 92% | 0.0064 |
| D3-COURT | **HOLDS.** On (b), over 60,000 ticks, a whole tick took 1.7 ms (median) and 3.1 ms (p95), against bounds of 10 and 20 | 80% | 0.0400 |
| ON-PAGE (claim) | **SUPPORTED** | 65% | 0.1225 |

**The claim:** ON-PAGE is SUPPORTED, because PAGE, SOUND and D3-COURT all hold. On this machine, fly-day.html plays 13a's courtships 0 to 9 as node ran them, with her sound, in real time: at the median and at the p95, a tick on (b) took less than the fly's 10 ms.

**The forecasts' score:** Brier **0.0385 over 5 terms**, from the reader's line. By code, from 26.4's forecasts and the verdicts: 0.1923 / 5 (computed).
- All five went the forecast's way. ON-PAGE, the least sure of them, gave 0.1225 of the sum (64%, computed).
- 13a's score was 0.1094, 12a″'s 0.0308 and 12b's 0.0216.
- **The try-out came first** (26.7), and on its two courtships the three weighed rows would have held. The forecasts were written before any 13b code (26.4) and were not changed.

**Reported** (from the reader's lines):
- **Each field's largest difference from node,** over the 30 ways. PAGE allows 1e-9:
  - the scores: the sum of |e| 3.07e-12 (courtship 6, no song), the least distance 5.88e-15, the share in front 0;
  - her step's sums, the windows' step sums and H: 0;
  - the first spikes: his distance 2.22e-16, her bearing of him 8.88e-16;
  - on courtships 0 and 1, every tick: his bearing of her 4.00e-14, as he sees it 4.00e-14, his command 1.46e-13, his heading 4.66e-14, his place 1.69e-14 (x) and 1.42e-14 (y), hers 1.39e-17 and 1.78e-15, the distance 1.80e-14, her bearing of him 5.15e-14, her heading 0 and her step 0.
  - The largest of all, 3.07e-12, is about 326 times smaller than PAGE allows (computed).
- **The paths' sha256s equalled node's on 0 of 30 ways,** and over the first 800 ticks on 0 of 30. They hash the doubles' last bits, so PAGE does not compare them (26.3).
- **The times,** each way over 60,000 ticks. The page's clock steps 0.1 ms, so 0.0 means under 0.1:

| way | a whole tick: median / p95 / max (ms) | the ear's share: median / p95 / max (ms) |
|---|---|---|
| no song | 0.0 / 0.5 / 4.4 | none |
| (a) | 1.3 / 2.4 / 6.0 | 1.2 / 2.2 / 5.4 |
| (b) | 1.7 / 3.1 / 32.8 | 1.7 / 3.0 / 32.8 |

- **The browser** was headless Chromium 159.0.8154.112 on 4 cores. WebGPU was present and not asked for.

**Looked at after the read** (by scratch scripts on the committed files; no row reads these):
- **The long ticks on (b):** 4 of the 60,000 ran over 10 ms. Two were tick 9 of courtships 5 and 7 (11.5 and 11.7 ms), the act's first drawing. The other two were courtship 8's ticks 2240 and 2490 (17.0 and 32.8 ms). Neither is a drawing (those are ticks 9, 19, 29 and so on), and nothing recorded says why they ran long. On (a) and without the song, no tick ran over 10 ms.
- **A whole courtship on (b)** took 9.9 to 13.9 s of ticks (median 11.8 s), for 60 s of the fly's time. That is 4.3 to 6.0 times faster than the fly (computed), leaving out the yields between ticks. On (a) it took 7.0 to 10.7 s, and without the song 0.3 to 0.4 s.
- **The file's size** is 1,487,016 bytes over 26.7's estimate of 12.0 MB (computed). Courtships 2 to 9 took 485,334 bytes each on average, against the 297,331 the estimate allowed: 429,736 for the tick times and 50,244 for the drives, where the estimate allowed about 292,000 for the two together. Most of the song ways' times are written with up to 18 characters, like 6.699999999254942, since a difference of two clock readings is rarely exactly a tenth of a ms. Every time is within 7.5e-10 ms of one.

**What it adds to 25.8:** no biology. On these ten courtships, the page's act is the courtship 25.8 read: her relay on the same ticks, the same spike counts, the same steps, and the sound that goes with them.

**Not checked:**
- **courtships 10 to 99 on the page:** only courtship 50 was played there, by the page gate, and stopped early (26.7);
- **the drives on courtships 2 to 9** against node's. 13a's record keeps the drives on courtships 0 and 1 alone, where they were node's exactly. On the others, her relay's ticks and the groups' spike counts were node's exactly;
- **other browsers and machines, and a visible window:** the times are one run of headless Chromium on this container;
- **the act at the fly's pace from start to end:** D3-COURT timed it unpaced. The page gate's paced play lasted 2.5 s, without the song (26.7);
- **why the ticks were faster than in the try-out** ((b)'s median 1.7 ms against 1.9 to 2.0), and why two of them ran long;
- **the sound as heard, and the pictures by eye;**
- **all of 26.6's list:** her ear is still the male's, and her Giant Fiber is not wired to a takeoff.

## 27. STAGE 15a REGISTRATION: the smell it learned chooses the plume it follows (2026-12-25, written after 11b's read (20.8) and before any stage-15 code exists; Keith: "Register stage 15")

**Stage 15 is defined here, and this reading is mine.** The backlog (`brain/BACKLOG_2026-12-24_FLY_DAY.md`) offered three, and Keith picked the first: "**Learning that links forage and plume:** the mushroom body learns which odour is food in the forage act, and the plume act then follows only that odour's plume." Keith can redirect it.

**Stage 15 is split in two,** as stages 4, 11, 12 and 13 were:
- **15a (this section):** in node. Two sources in one wind, each carrying one of the forage act's two odours, and the fly's own forage memory deciding which smell reaches the walker. The rows.
- **15b (registered after 15a's read):** the walk after forage in the day, and on the page (fly-day.html), where 11b's walk comes before forage and uses nothing it learned.

**Where things stand:**
- **Stage 3 (10.8):** in the forage act the mushroom body learns which of the life's two odours is bad, and relearns after the meanings swap at the 16th of 30 visits. The day's fly is RECOV draw 9 (12.2).
- **11a (19.10) and 11b (20.8):** the published walker finds the source of the measured plume, in the 2.5 GB file and in the 3.5 MB copy, in node and on the page.
- **Nothing joins them.** 11b's walk is before forage, in one plume, and the fly's memory has no say in what it smells. The day's acts share nothing but the clock and the record (12.2).

**The question:** does the fly that learned in the forage act which smell means food then walk up that smell's plume and not the other's, and does a fly that learned nothing choose between the two sources at chance?

### 27.1 What was read, computed or seen before this registration (said first)

**Read, nothing run:** section 10 and 10.8 (stage 3's registration and read), sections 12.2, 12.8, 19, 20 and 25, `brain/flyDayForage.mjs`, `brain/flyDayWhole.mjs`, `brain/flyDayLesion.mjs`, `brain/flyPlume.mjs`, `brain/rl/odorEnv.mjs`, `brain/rl/mushroomFly.mjs`, `brain/rl/mushroomRecoverFly.mjs`, and `brain/FLY_MUSHROOM_ODOURS_WIP.md`.

**A design study, by scratch scripts that are not committed.** It ran on **no registered seed of any stage**: its forage lives are 9000001 + 7919 k and stage 3's try-out lives (630000001 + 7919 k), and its walks are 11a's try-out walks (870000001 + k) and this section's try-out walks (1810000001 + j). Four parts:

- **(a) What one sniff says, after the day.** The memory was read by a sniff: the Kenyon cells of one odour drawn as the forage act draws them, and the fly's drive on them. 200 lives (seeds 9000001 + 7919 k, which are neither the day's registered lives nor its try-out ones), 100 sniffs of each odour, at the swap and at the day's end, with the last visit's lesson taught as the fly's next act would teach it.

  | the fly | at the swap: a sniff says go, on the food's odour / on the other's | at the day's end |
  |---|---|---|
  | **RECOV, the 12 draws** | 0.860 / 0.121 | 0.627 / 0.135 |
  | RECOV with recovery off | 0.862 / 0.018 | 0.041 / 0.066 |
  | PLASTIC | 0.820 / 0.014 | 0.022 / 0.022 |
  | FROZEN | 0.538 / 0.554 | 0.553 / 0.538 |
  | RECOV, PPL1 silenced | 0.882 / 0.722 | 0.890 / 0.814 |
  | RECOV, PAM silenced | 0.628 / 0.112 | 0.433 / 0.108 |
  | the hand rule | 0.988 / 0.002 | 0.004 / 0.120 |
  | the recovery hand rule | 0.991 / 0.137 | 0.900 / 0.146 |

  RECOV's draws 1 and 6 end the day with a difference of 0.01 between the two odours, as 10.8 found: they do not relearn. The other ten lie from 0.52 to 0.67.

- **(b) Two sources, ideal judges.** 11a's walker, unchanged, in two plumes 2.5 cm either side of the midline, with the smell of each source admitted at its own fixed rate, drawn afresh every sample. 1000 try-out walks a cell, 81 cells. With only the food's smell admitted, 42% of walks ended at the food's source and 0.3% at the other's; with both admitted, 39% and 40%; with neither, none. With only one source's smell admitted, the west source is reached on 36% of walks and the east on 48%; with both admitted, on 38% and 41%. So **the two sources are not equally easy to find.**

- **(c) One plume, part of the smell blocked.** In one plume, letting each sample's smell through with probability p: the source is found on 0% of walks at p ≤ 0.1, 11% at 0.3, 40% at 0.5, 60% at 0.8 and 63% at 1. **Blocking half of the samples costs about a third of the arrivals.** Letting a whole whiff through or blocking it, rather than each sample, is gentler: 7% at p = 0.1, 32% at 0.5.

- **(d) The real mushroom body in the two-source world,** on stage 3's try-out lives (5 of them) and 100 try-out walks an arm at each time, with the day's fly and the controls:

  | arm | at the swap: ends at the food's source / at the other's / the food's share | at the day's end | both walks ended at a source |
  |---|---|---|---|
  | **LEARNED** (RECOV-9) | 30% / 7% / 0.811 | 39% / 6% / **0.867** | 15%, of which 40% differed |
  | FROZEN-9 | 23% / 25% / 0.479 | 25% / 23% / 0.521 | 48%, 0% differed |
  | RECOVOFF-9 | 30% / 0% / 1.000 | **0% / 0%** | 0% |
  | PLASTIC-9 | 37% / 0% / 1.000 | **0% / 0%** | 0% |
  | RECOV-9, PPL1 silenced | 29% / 36% / 0.446 | 39% / 30% / 0.565 | 52%, 13% differed |
  | every sniff admitted | 47% / 38% / 0.553 | 38% / 47% / 0.447 | 85%, 0% differed |

  About half of the learned fly's sniffs got through (50.5%), against 76.6% with PPL1 silenced and 32.8% with recovery off. A walk cost 42 to 71 ms.

- **(e) The build's plan, checked.** The same thing again through a **wrapper plume**, with 11a's `runTrial` and `odourAt` untouched and the sources at whole pixel offsets: on 100 other try-out walks (1810000001 + j), the food's share was 0.750 at the swap and 0.909 at the day's end, with 50.2% of sniffs through, at 58 ms a walk. **So no 11a module has to be changed.**

**Searched for, not read:** **Aso et al. 2023** (eLife 12:e85756) describe a cluster of "UpWiNs" that drive upwind steering and take inhibition from appetitive and excitation from aversive mushroom-body output neurons — read in a search's summary of the paper and its reviews; the paper itself is behind a bot check, which was not worked around. **Matheson et al. 2022** (Nat Commun 13:4613) put odour and wind together in the fan-shaped body, and a 2024 addendum corrects which cell type their driver line labelled; read in a search's summary. **Sehdev et al. 2019** (iScience 13:113–124) report that flies separate an attractive from an aversive odorant by an onset difference of a few milliseconds; read in a search's summary and its preprint's abstract. **None of these is in this stage's model, and whether the male-CNS tables name the UpWiNs was not checked.**

**Not run or seen:** no registered stage-15 seed, and no part of this in the day or on the page.

### 27.2 Fixed choices

**The world:** the copy of the measured plume (`vendor/plume/`, 20.2, CC0, Dryad g27mq71), read by `brain/flyPlumeCopy.mjs` as 11b reads it.
- **Two sources, 34 pixels either side of the frame's midline:** ±2.516 cm, the nearest whole pixel to the forage act's 2.5 cm (10.2). Whole pixels so that a source's plume is the recording's own cells, nothing interpolated.
- **Source 0 (west) carries the life's odour 0, source 1 (east) its odour 1,** as the forage act's flowers do.
- **Source 1's plume is the recording as 11a reads it. Source 0's is the same recording 900 frames (60 s) later,** wrapped at 3600. One wind, one wind speed, one gas.
- **A walk ends** at the first sample at which the fly is within 2 cm of either source, or at sample 2700 (3 min), as 11a scores a trial. Which source it reached is the walk's outcome; a walk that reaches neither has none.

**The sniff,** at every sample at which either plume has odour above 0 at the fly:
- the Kenyon cells of the **stronger** plume's odour fire, as the forage act draws a presentation: each cell of that odour's set with probability 0.8, every other cell with 0.01 (`odorEnv`'s P_ON and P_BG), from the walk's own sniff stream (`odorEnv.stream`);
- the fly's **drive** on those cells, with its connections as the forage act left them — bias + Σ_m v_m (s_m / base_m − 1), the fly's own sum — decides: **above 0 the walker receives that plume's odour at the fly; otherwise it receives 0.**
- **Nothing is taught and nothing drifts during a walk.** There is no food in the plume, and the fly's memory does not change while it walks.
- With no odour from either plume there is no sniff, and the walker receives 0.

**The memory, at two times:**
- **NOON:** the fly's connections as they stand when the day's 15th visit begins — after visits 0 to 14, the meanings about to swap. The food's source is then the life's flower 1 − bad.
- **END:** the connections as the forage act leaves them, after all 30 visits. The food's source is then flower bad.
- At neither time has the last visit's lesson been taught: the fly teaches a visit's lesson at the start of its next decision (10.2), and the forage act makes no further decision. This is the memory the day itself leaves.

**The five arms,** each its own forage day on the same life, then the walks:

| arm | the fly | what it is |
|---|---|---|
| **LEARNED** | RECOV-9 | the day's fly (12.2): it learns and it recovers |
| **FROZEN** | FROZEN-9 | the same weights, never taught |
| **RECOVOFF** | RECOVOFF-9 | it learns and never recovers (p_b = 0) |
| **PPL1** | RECOV-9, the 16 PPL1 dopamine neurons silenced | 12.2's lesion rule (`flyDayLesion.teachLesioned`) |
| **OPEN** | none | every sniff gets through: the world without a mushroom body |

**The run:** days k = 0 to 99, the day's own forage lives (`DAY_FORAGE.lives[k]` = 530000001 + 7919 k) and the alternating order, five walks a day a time — **day k takes walks 5k to 5k + 4** — so 500 walks an arm at each of the two times.
- **Walk j's seed is 1820000001 + j and its sniff stream's seed is 1850000001 + j.** A day's NOON and END walks use the same two seeds, so they differ only in the fly's memory.
- **Reported, not weighed:** all 12 RECOV draws on days 0 to 19, both times, five walks a day.
- **The try-out (`--tryout`):** stage 3's try-out lives (630000001 + 7919 k, k 0 to 19), walks 1810000001 + j and sniffs 1860000001 + j.

**The record,** for each arm, day and time: the outcome of each walk (which source, at which sample), its sniffs and how many got through, the life's bad flower, and the forage day's 30 decisions. Days 0 and 1 of the LEARNED arm carry their first walk at each time in full: every sample's x, y, heading, the odour the walker received, ON, OFF, and whether the fly sniffed and let it through.

**Held to:** `brain/flyDay-stage3.key.json` (the committed forage days) and `vendor/plume/`'s sha256s, as 20.2 fixes them.

### 27.3 Rows

| row | kind | rule |
|---|---|---|
| **FILES** | integrity | The three forage files and the plume copy are the committed ones, by their sha256s (10.2 and 20.2). The record holds five arms × 100 days × 2 times × 5 walks, in order, none a try-out. Each arm whose fly stage 3 ran -- LEARNED (RECOV-9), FROZEN (FROZEN-9) and RECOVOFF (RECOVOFF-9) -- has, on each of the 100 days, the same 30 decisions as that record holds for that fly and life, bit for bit (10.3's C1). PPL1's fly is lesioned and is in no committed record, so its day is not checked against one |
| **SAME-DRIVE** | integrity | The walk's read-out is the fly's own. On the FROZEN arm, whose connections never change, the drive it returns on a visit's firing cells equals the drive the fly's own `act` returned at that visit, bit for bit, at all 3,000 visits; and on the LEARNED arm at the first visit of each of the 100 days (where nothing has been taught yet), 100 of 100 |
| **CHOOSES** | weighed | LEARNED at END: of the walks that ended at a source, the share that ended at the **food's** source is **at least 0.70** |
| **NOON** | weighed | LEARNED at NOON, by the same rule, against the **other** flower, which is the food's before the swap: **at least 0.70** |
| **CHANCE** | weighed | FROZEN at END: that share is **0.40 to 0.60** |
| **STUCK** | weighed | RECOVOFF at END: it ends at a source on **at most 2%** of its 500 walks |
| SWITCH | predicted | Of the days' walks whose NOON and END walk both ended at a source, **more than half** ended at different sources |
| PPL1 | predicted | PPL1 at END: the share is 0.40 to 0.60 |
| OPEN | predicted | OPEN at both times: the share is 0.40 to 0.60 (the world itself does not favour the food's source) |
| FEWER | predicted | LEARNED ends at a source on fewer of its walks than OPEN does |
| reported | - | Each arm's walks by outcome at each time, and the share, with its standard error; how often each source is reached, west and east; the sniffs a walk and how many got through; how long an arriving walk took; D in 10.3's four windows for each arm's forage days; the 12 RECOV draws on days 0 to 19; the two days kept in full; the seconds and the workers |

**The claim, FOLLOWS** ("the fly follows the smell it learned was food, and a fly that learned nothing does not"):
- **SUPPORTED** if CHOOSES, NOON, CHANCE and STUCK hold;
- **NOT SUPPORTED** if one misses;
- **not weighed** if FILES or SAME-DRIVE misses.

**What each miss would say:**
- **CHOOSES:** the relearned memory does not steer the walk. Either it lets the wrong smell through too often (the day's fly approached good and bad at 0.509 and 0.152 late in the day, 10.1), or the geometry decides the walk whatever the smell is.
- **NOON:** the memory before the swap does not steer it, though (a) says one sniff then says go on the food's odour 0.86 of the time and on the other's 0.12.
- **CHANCE:** a fly that never learned still favours one source. That would be the world, not the fly: with one smell admitted, (b) found the east source reached on 48% of walks and the west on 36%.
- **STUCK:** a fly that cannot recover still reaches a source. After the swap its drive is below 0 on both odours ((a): 0.041 and 0.066), so it should let almost nothing through.
- **SWITCH:** the paired walks do not swap sides, though the shares at the two times do. Both walks reach a source on few days, and on those few the fly may be close enough to one source for the geometry to carry it there either way.
- **FEWER:** the memory costs the fly no arrivals, which would mean it blocks almost nothing.

**The Brier score:** over the ten rows and FOLLOWS (11 terms). If FILES or SAME-DRIVE misses, over those two alone.

### 27.4 Forecasts (written now, before any stage-15 code)

| row | forecast |
|---|---|
| FILES | 96% |
| SAME-DRIVE | 92% |
| CHOOSES | 92% |
| NOON | 88% |
| CHANCE | 90% |
| STUCK | 93% |
| SWITCH | 40% |
| PPL1 | 85% |
| OPEN | 88% |
| FEWER | 95% |
| FOLLOWS (claim) | 68% |

**These forecasts stand on 27.1's try-out study, so they are high by construction.** What the registered run can still do is miss on the day's own 100 lives, where the study used 5 and 20.

**The reasons** (inferences):
- **FILES:** the forage act is not changed, and stage 3's days are committed. The risk is a slip in the new record's shape.
- **SAME-DRIVE:** the read-out is a new sum over the same connections, and FROZEN's never change, so the two must agree to the last bit or the sum is wrong. The risk is the bias and the base: the fly's drive counts only output neurons with a non-zero weight and a positive base.
- **CHOOSES:** the study measured 0.867 and 0.909 on 100 try-out walks each, about 45 of which ended at a source: a standard error of about 0.05, so the bound of 0.70 is three to four errors away. Against it: the day's 100 lives are other lives, draws are not at issue (only draw 9 is weighed), and the east source is the easier one, which at END is the food's on only the lives whose bad flower is 1.
- **NOON:** 0.750 and 0.811 in the study, on fewer arrivals (30% and 24%). One sniff is sharper before the swap than after ((a): 0.86/0.12 against 0.63/0.14), but the fly reaches a source less often, so the share rests on fewer walks.
- **CHANCE:** 0.479 and 0.521 in the study, on about 240 arrivals at the registered size: a standard error of about 0.032, so ±0.10 is three errors. The risk is the world's own lopsidedness, which FROZEN inherits.
- **STUCK:** 0 of 100 in the study, twice (RECOVOFF and PLASTIC). At END its drive is below 0 on both odours, so only a run of lucky background firings lets a whiff through, and (c) says a few whiffs are worth 2 to 4% of arrivals. The bound allows 10 of 500.
- **SWITCH:** 40% and 47% of 15 such walks in the study, against the bound of half. If each walk's side were the memory's alone, both walks following the food would be about 0.87 × 0.81 ≈ 0.70 of pairs; the measured 0.4 says the pairs that both arrive are the ones the geometry carries. So this is near a coin, and I expect it to miss.
- **PPL1 and OPEN:** 0.446 to 0.565 in the study, with the same ±0.032 at the registered size. PPL1's risk is that silencing the punishment teachers leaves the PAM teachers a small preference; OPEN's is the world's lopsidedness, which is what this row measures.
- **FEWER:** 45% against 85% in the study. Half the learned fly's sniffs are blocked, and (c) says that costs about a third of the arrivals.
- **FOLLOWS:** CHOOSES × NOON × CHANCE × STUCK (computed: 0.678).

### 27.5 The build (after this commit), the run, the cost

- **New:**
  - `brain/flyDayLearnedPlume.mjs` (pure): 27.2's constants; the two-source wrapper plume; the sniff rule; the drive read-out; the walk (11a's `runTrial` on the wrapper, the arrival in `onSample`); the arms and the two times; 27.3's rows, the claim and the Brier score;
  - `tools/flyDayLearnedPlumeRun.mjs --registered | --tryout [--workers n] [--out file]`: node's run. It prints no row;
  - `tools/flyDayStage15aAgg.mjs <record>`: the one reader, committed before the run;
  - `tools/ship/flyDayLearnedPlume-selfcheck.mjs`: the pure gate, on made-up plumes, made-up circuits and made-up records, with the reader end to end and this section's words. It checks the read-out against the fly's own `act` on every visit of a FROZEN fly, and that a walk with every sniff blocked reaches no source;
  - `tools/flyDayLearnedPlumeSweep.mjs`: the mutation sweep.
- **Changed: nothing.** No 11a module, no forage module, no day module and no page file is touched. 15b changes the day and the page.
- **Then:** the try-out (said in 27.7, before the registered run), the registered run (committed unread), and the one read (27.8).
- **Estimated cost:** 5,000 walks at about 60 ms and 500 forage days: about 5 minutes on one core, about 90 seconds on four workers. The reported 12 draws add 2,400 walks, about 40 seconds on four. The record about 1 to 2 MB, most of it the two days kept in full. Nothing is fetched.
- **The note's gates** gain this one, making 21.

### 27.6 NOT CHECKED (planned)

- **The two plumes are one recording,** the west one 60 s later: they are not independent, they carry the same wind, and a real pair of sources would not be.
- **A mixture.** The fly sniffs the stronger plume only, so it never has to tell two smells apart in one breath. Real flies do, and separate them by an onset difference of a few milliseconds (Sehdev et al. 2019, read in a summary only).
- **No wiring from the mushroom body to the walk.** The memory gates the smell by a rule I chose, not through neurons. Aso et al. 2023's UpWiNs take inhibition from appetitive and excitation from aversive output neurons, which is the shape this rule stands in for; that paper was not read, and whether the male-CNS tables name those cells was not checked. Nor was Matheson et al. 2022's fan-shaped body.
- **The walker is still a behavioural model** (19.6), and the wind's direction is handed to it.
- **The sources are 2.516 cm either side,** not the forage act's 2.5, and they stand where the flowers do only in that spacing.
- **Only RECOV draw 9 is weighed.** Draws 1 and 6 do not relearn (10.8, and 27.1's (a)), and the other ten are reported on 20 days only.
- **The forage act's odours are random Kenyon-cell sets,** not odours through the projection neurons; the odours round found the real projection-neuron wiring codes random glomerular odours no better than a degree-keeping shuffle.
- **Nothing in the day and nothing on the page:** that is 15b.
- **The fly's own reason to walk** — its hunger, what it does on arrival, and whether it would walk at all after a day of being punished.

### 27.7 The build, the gates, the sweep and the try-out (said first)

**Between the registration and the build:** nothing else was committed. The build followed **19ecf90a0**, and no word of 27 to 27.6 was changed.

**Changed: nothing** (27.5). `git diff --name-status 19ecf90a0 2ece845b8` adds five files and touches no other: no 11a module, no forage module, no day module and no page file. The whole of the two-source world is a **wrapper plume** handed to 11a's `runTrial`, which cannot tell it from the recording.

**Seen for the build:** 11a's port and 11b's walk, runner, reader, gate and sweep, and 13a's forked runner, for their forms; `brain/rl/mushroomFly.mjs` and `brain/rl/mushroomRecoverFly.mjs` line by line, to copy the drive; `brain/flyDayForage.mjs` and `brain/flyDayLesion.mjs`, for the life and the lesioned teachers; and 27.1's design study, which ran before the registration. **No registered walk and no registered forage life was run before the registered run:** the try-out below is stage 3's try-out lives and this section's try-out walks.

**Built** (27.5's list):
- **`brain/flyDayLearnedPlume.mjs`** (pure, 255 lines): 27.2's choices, 27.3's rows and bounds, 27.4's forecasts; the five arms and the two times; the seeds and the lives; the sniff (`sniffCells`, `driveOf`) and whether a fly can change at all (`stillFly`); the two sources, the distances and the arrival; `sourceOdour` and `twoPlumeOf`; a walk and its record; the forage act with its two memories and the read-out check (`forageOf`, `walkerOf`); the counters, the rows, the claim, the Brier score and a walk's words.
- **`tools/flyDayLearnedPlumeRun.mjs`** (140 lines): node's run, forked across workers, **a job an arm and a day**. It prints no row and overwrites no file.
- **`tools/flyDayStage15aAgg.mjs`** (230 lines): the one reader, committed before the run.
- **`tools/ship/flyDayLearnedPlume-selfcheck.mjs`** (501 lines): the pure gate.
- **`tools/flyDayLearnedPlumeSweep.mjs`** (252 lines): the sabotage sweep.

**Settled in the build, where 27 did not say.** Each was settled before any registered run:
- **FILES also asks that the file is whole,** so that a broken one misses FILES, and nothing is weighed, rather than breaking the read: the file is stage 15a's own registered node run by its round, stage, section and registration; the 740 jobs are the registered ones **in order**; every walk's numbers agree with one another (its samples, which source, the food's source at its time, whether it found one, and its sniffs against its samples); OPEN has no forage day and the four others have one; FROZEN's connections never change and the other three flies' can; and **the four kept walks are whole** -- six columns of eight bytes a sample, a turn byte and a sniff byte each, the bytes counting the walk's own sniffs, the smell above 0 exactly where the sniff got through, and the last sample where the walk says it ended.
- **A job is an arm and a day,** so each worker runs the forage act once and then its ten walks; 740 jobs across four workers.
- **SAME-DRIVE asks for more than 27.3 said.** 27.3 asked for FROZEN's 3,000 visits and LEARNED's 100 first visits. The row as built asks for **every arm with a fly**: 100 x (30 + 1 + 1 + 1) = **3,300** visits, every one equal, worst difference 0. The read says so.
- **The read-out is held bit for bit** (`Object.is`), not nearly. A fly whose drift is a millionth of a millionth is caught: the gate makes one.
- **The first visit is the one checked** for a fly that learns. Measured over five flies and all 20 try-out lives: the earliest visit whose read-out can differ at all is **visit 2** -- at visit 0 the connections were just set back to the round's own, and at visit 1 no lesson has landed yet.
- **A sniff is counted wherever either plume has odour above 0 at the fly,** blocked or not; a sample where neither has any is no sniff. `through` counts those the memory let through, and a kept walk's sniff byte says which of the three each sample was.
- **The west source's frame wraps at 3600,** so the 900-frame shift is the recording 60 s later and never runs off its end.
- **The reported RECOV draws are counted only** -- walks, food, other, neither at each time -- so that 240 extra days cost the file little.
- **The run file keeps no walk's samples but the four kept ones** (LEARNED, days 0 and 1, the day's first walk, at each time), base64 from node's Buffer, which is why that lives in the runner and not in the pure module.

**The gate** (`tools/ship/flyDayLearnedPlume-selfcheck.mjs`): **71 checks, green**, in 0.4 s. Every plume in it is made up (11a's synthetic one, and a pair of ribbons of steady odour, 30 pixels either side of each source's own column, which a fly can actually climb); every circuit, fly and record is made up; every life is one of stage 3's try-out lives. The only committed files it opens are **section 27, read as text**, and **stage 3's key record, which it hashes and never reads**. Among the checks: `driveOf` against the fly's own `act`, bit for bit, on 32 flies and cell sets and through a whole life of a still fly; that the sniff asks the memory about **the smell of the source it came from**, with a fly tuned so that one odour passes and the other does not; that a drive of exactly 0 is blocked; that a walk with every sniff blocked sniffs as often and reaches neither source; that the reader refuses **22 ways** the file can be wrong, each on a record built to be right in every other way.

**The sweep** (`tools/flyDayLearnedPlumeSweep.mjs`): **178 mutants, every one red**, in four fresh copies of the engine, 38 s. Two rounds of strengthening were needed: the first sweep left 20 green, the second 1. **Two mutants were left out as equal,** with the reason in the sweep's header: SWITCH's `switches.both > 0` guard (`switchesOf` counts a differing pair only inside the branch that counts it as both, so `2 x 0 > 0` is already false), and `forageOf`'s first-visit check spelled `v.t === 1` instead of `v.t === 0` (the measured fact above: both spellings find the same one visit, equal).

**The try-out** (`--tryout`, stage 3's 20 try-out lives, walks 1810000001 + j and sniffs 1860000001 + j): **3,400 walks in 38 s** on four workers of this container's four cores, load 1.09 -> 2.24, 783,360 bytes. It is **not** the registered run, and the one reader refuses it.

| arm | NOON food/other/neither | NOON share | END food/other/neither | END share | sniffs a walk | through |
| --- | --- | --- | --- | --- | --- | --- |
| LEARNED | 27 / 4 / 69 | **0.871** | 27 / 9 / 64 | **0.750** | 970 | 49.5% |
| FROZEN | 17 / 13 / 70 | 0.567 | 13 / 17 / 70 | **0.433** | 1,133 | 40.1% |
| RECOVOFF | 21 / 0 / 79 | 1.000 | 0 / 0 / 100 | -- | 668 | 36.0% |
| PPL1 | 27 / 32 / 41 | 0.458 | 45 / 28 / 27 | **0.616** | 1,123 | 73.7% |
| OPEN | 39 / 38 / 23 | 0.506 | 38 / 39 / 23 | 0.494 | 969 | 100% |

- **SAME-DRIVE: 660 of 660** visits equal, worst difference 0 (20 x 33, the registered run's 3,300 at a fifth of the days).
- **SWITCH: 5 of 12** pairs ended at different sources (0.417; standard error 0.142 on 12). Only 12 of LEARNED's 100 pairs ended at a source at **both** times, which is the thin number 27.4 feared.
- **FEWER:** LEARNED reached a source on 67 of its 200 walks, OPEN on 154.
- **The 12 RECOV draws on days 0 to 19,** NOON/END share: 1: 0.966/--, 2: 0.769/0.865, 3: 0.786/0.771, 4: 0.768/0.813, 5: 0.907/0.778, 6: 0.941/1.000, 7: 0.833/0.709, 8: 0.881/0.795, 9: 0.871/0.750, 10: 0.837/0.886, 11: 0.907/0.905, 12: 0.977/0.647. Draw 1 reached no source at END at all (0 of 100) and draw 6 reached one twice, both at the food's (2 of 100): those are the two draws that do not relearn (10.8), and after the swap they behave like RECOVOFF.
- **On the try-out the rows would read:** FILES, SAME-DRIVE, CHOOSES, NOON, CHANCE, STUCK, OPEN and FEWER hold; **SWITCH and PPL1 miss**; FOLLOWS SUPPORTED, Brier 0.0950 over 11.

**What that does and does not say.** The try-out is a fifth of the registered days, on another family of seeds, so it is an estimate and not a rehearsal of the answer. Two things it does say, and they are said here before the run:
- **CHOOSES is nearer its bound than 27.4 guessed.** 0.750 on 36 arrivals is 0.69 standard errors above 0.70 (computed), where the design study's 0.867 on 45 was 3.3. At five times the days the standard error falls to about 0.032 (computed) -- so if the true share is near 0.75, CHOOSES holds; if it is near 0.70, it is a coin flip. The forecast of 0.92 was too confident, and I am **not** changing it: 27.4 is registered.
- **PPL1 missed, just.** 0.616 on 73 arrivals is 0.29 standard errors above 0.60 (computed). PPL1 was forecast at 0.85.
- It says nothing about whether the day's own fly beats chance at the day's own lives, which is what CHOOSES asks and only the registered run answers.

### 27.8 The one read: FOLLOWS SUPPORTED, and every row held

`brain/flyDay-stage15a.node.json` was committed unread at **245d47320** (1,289,287 bytes, sha256 c92ccd2343d4be64…; 7,400 walks in 76 s on four workers, load 2.65 → 3.66). The reader was committed at **2ece845b8**, before the run existed. `node tools/flyDayStage15aAgg.mjs brain/flyDay-stage15a.node.json` was then run **once**. Its own last line: *the run's modules that differ from the files as they are now: none.*

| row | what came | holds |
| --- | --- | --- |
| FILES | the registered node run; the plume's copy and the three forage files committed; 740 jobs in order; LEARNED's, FROZEN's and RECOVOFF's forage days bit-equal to stage 3's committed days for those flies; the four kept walks whole | **HOLDS** |
| SAME-DRIVE | the read-out is the fly's own at **3,300 of 3,300** visits, worst difference **0** | **HOLDS** |
| CHOOSES | LEARNED at END **0.855** (142 of 166, SE 0.027; 334 of 500 reached neither) — 5.69 SE above 0.70 (computed) | **HOLDS** |
| NOON | LEARNED at NOON **0.842** (176 of 209, SE 0.025) — 5.63 SE above 0.70 (computed) | **HOLDS** |
| CHANCE | FROZEN at END **0.475** (86 of 181, SE 0.037) — 0.67 SE below a half (computed) | **HOLDS** |
| STUCK | RECOVOFF at END reached a source on **8 of 500** walks, against the bound of 10 | **HOLDS** |
| SWITCH | of the **84** pairs that ended at a source at both times, **45** ended at different sources (0.536, SE 0.054; 0.66 SE above a half, computed) | **HOLDS** |
| PPL1 | PPL1 at END **0.537** (172 of 320, SE 0.028) | **HOLDS** |
| OPEN | **0.489** at NOON and **0.511** at END, summing to 1 as they must | **HOLDS** |
| FEWER | LEARNED reached a source on **375 of 1,000** walks, OPEN on **786** | **HOLDS** |
| **FOLLOWS (claim)** | CHOOSES, NOON, CHANCE and STUCK all hold | **SUPPORTED** |

**Brier: 0.0496 over 11 terms** (computed; every forecast came true, so each term is (1 − p)², and the worst single term is SWITCH's 0.36, forecast at 0.40 and held).

**The five arms, at both times** (food / other / neither of 500 walks, and the share):

| arm | NOON | share | END | share | sniffs a walk | through | median arrival |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LEARNED | 176 / 33 / 291 | **0.842** | 142 / 24 / 334 | **0.855** | 950 | 52.7% | 79 s |
| FROZEN | 95 / 86 / 319 | 0.525 | 86 / 95 / 319 | **0.475** | 1,121 | 45.2% | 87 s |
| RECOVOFF | 165 / 8 / 327 | 0.954 | 8 / 0 / 492 | 1.000 | 639 | 38.3% | 76 s |
| PPL1 | 159 / 154 / 187 | 0.508 | 172 / 148 / 180 | **0.537** | 1,017 | 78.8% | 67 s |
| OPEN | 192 / 201 / 107 | 0.489 | 201 / 192 / 107 | 0.511 | 941 | 100% | 62 s |

**What the numbers say.**
- **The memory chooses the plume.** The day's fly walked to the source carrying the food on 0.855 of the walks that arrived at one, after a forage act in which the meanings had swapped at visit 15, and on 0.842 before the swap. The same weights never taught went to the food's source on 0.475 — a coin. **That is stage 15a's claim, and it held.**
- **It costs arrivals.** LEARNED arrived on 375 of 1,000 walks and OPEN on 786: blocking half the whiffs (52.7% through) halves the arrivals, as 27.4's FEWER said it would. The memory buys the right source by giving up more than half the walks.
- **The switch is real but thin.** Only 84 of LEARNED's 500 pairs ended at a source at **both** times, and 45 of those went to different sources. SWITCH held, with 2 walks to spare over "more than half" (43 of 84 would have done it). It was the row I forecast lowest (0.40), and the one that nearly fell.
- **RECOVOFF is the sharpest learner and the most stuck.** Its forage days show the largest D before the swap (PRE 0.748, pooled over 100 days) and a reversed one after it (E2 −0.373); at NOON it reached the food's source on 0.954 of its arrivals, better than the day's own fly. After the swap it reached a source at all on 8 of 500 walks: it had learned both smells were bad and would not follow either. **A fly that cannot forget is the best navigator in the morning and almost housebound in the evening.**
- **PPL1's walks look like chance and its forage days like nothing:** D of 0.084 in PRE, against LEARNED's 0.634 and FROZEN's 0.010, and a walk share of 0.537. It let 78.8% of its sniffs through — the most of any arm with a mushroom body — so it arrived most often (633 of 1,000) and chose worst. Silencing the punishment teachers does not make a fly ignore smells; it makes it follow both.
- **FROZEN is flat in every window** (E1 −0.004, PRE 0.010, E2 −0.007, POST −0.050), which is what a fly that is never taught should look like, and is the check that D is measuring teaching and not the world.
- **The east source is reached more often than the west:** LEARNED 224 east against 151 west, OPEN 434 against 352 (0.552 of its arrivals, computed). The west plume is the same recording 60 s later, and that one recording is not symmetric in time — 27.6's first entry, now measured.
- **The four kept walks show the switch in one seed.** Day 0's walk 0 (seed 1820000001) reached nothing in its 3 minutes at NOON (2,492 sniffs, 230 through) and the east source in 73.3 s at END (1,099 sniffs, 717 through). Day 1's walk 5 reached the east source at NOON (113.3 s) and nothing at END. The same wind, the same sniff stream: only the memory differed.

**The try-out was pessimistic** (27.7): it put CHOOSES at 0.750 on 36 arrivals and had SWITCH and PPL1 missing. The registered run, at five times the days and on the day's own lives, gave 0.855 on 166 and held both. The design study's 0.867 on 45 was the nearer guess.

**Warts in the read, recorded and not fixed here:**
- The kept lines print *"it ended - cm from them"* for a walk that reached neither source: `recordOf` keeps a walk's samples, outcome and sniffs but not its last two distances, so the reader has nothing to put there. The walk's own columns are in the file and give it, unread.
- The reported D uses stage 3's committed flower order for the life, which is the same whatever fly walks it, so PPL1's D is comparable with the others' even though stage 3 never ran a lesioned fly.

**Still not checked** (27.6 stands unchanged): no wiring from the mushroom body to the walk — the memory gates the smell by a rule chosen in 27.2, not through neurons; one recording standing for two sources; no mixture; the walker still behavioural; nothing of this in the day or on the page. **That last one is 15b.**

## 28. STAGE 15b REGISTRATION: the walk it learned, in the day and on the page (2026-12-25, written after 15a's read (27.8) and before any stage-15b code exists; Keith: "Register 15b")

**Stage 15b is defined here, and this reading is mine.** Section 27 named it: 15a's two-source walk as a new act in the day and on the page, after forage. Keith can redirect it.

**Where things stand** (27.8):
- In node, the day's fly walks to the source carrying the smell it learned was food on 0.855 of the walks that arrive at one, and the same weights never taught on 0.475: FOLLOWS SUPPORTED, every row held.
- None of that is in the day or on the page. 15a ran the forage act itself, to get the memory, and threw the day's other acts away.
- The day already has six acts it can run (11b's walk is the sixth, by a switch), and every one of them is held to a record committed before it existed.

**The question:** does the day's own fly, after its own forage act, walk to the source of the smell it learned — on the page exactly as in node, in the day it was already, without changing it?

### 28.1 What was read, computed or seen before this registration (said first)

- **15a's whole read** (27.8), and the figures computed from it.
- **For the build's plan, the code of:** `brain/flyDayWhole.mjs` (the clock, the portrait, the strip), `brain/flyDayCpuDay.dayOnCpu` and `brain/flyDayWholePage.dayOnCard` (where the walk's switch joins), `brain/flyDayPlume.mjs` and `brain/flyDayPlumePage.mjs` (11b's walk, its clock and its act), `brain/flyDayForagePage.forageActOnPage` (what the forage act returns), `brain/flyDayLearnedPlume.mjs` (15a's own module) and `tools/flyDayLearnedPlumeRun.mjs` (what its record keeps of each walk).
- **Four things that bear on the forecasts, read in this note and in the code:**
  - **Nothing in the sniff's arithmetic can differ between engines.** `driveOf` is additions and multiplications of doubles only; the walker (19.2) wrote its own sine, cosine and logarithm for exactly this reason, and uses `Math.sqrt` once, which IEEE 754 rounds exactly. No `exp`, `tanh`, `log` or `pow` is in the path (grepped).
  - **11b's walks were node's, bit for bit, on 100 of 100** (20.8), and its days matched stage 8's on 10 of 10.
  - **The day's forage act is already bit-equal to stage 3's committed record on all 100 days** (12.3's DAY, held), and the page's forage act is bit-equal to node's on 10 of 10 days (16.3's SAME-DAY, held). 15a's forage is bit-equal to the same record (27.8's FILES, held). So all four forage paths agree at every visit's decision — **the weights they end with ought to be the same weights.**
  - **11b's drawing had room to spare:** a sample's drawing took 0.20 ms (median) and 0.30 ms (p95) against bounds of 6.67 and 13.3 (20.8), and a longer path did not slow it.
- **16.8:** stage 8's ORIENT missed because it held `out` to the last bit, where Chromium's sine and cosine differ from node's. Its largest difference on a day was φ 5.49e-10 against the 1e-9 that 20.3's DAY allowed.
- **Not run or seen:** no page has shown a two-source walk, and no day has had a seventh act.

### 28.2 Fixed choices

**The act is 15a's walk, unchanged.** `brain/flyDayLearnedPlume.mjs` is imported as it stands: the same two sources at ±34 px (±2.516 cm), the same wrapper plume, the same gate (a sniff gets through when the fly's read-out of that source's smell is above 0), the same 3-minute cut. **No 11a, 11b or 15a module is changed.**

**Where it goes in the day:** a seventh act, **`follow`**, between forage and the threat, by a switch, "the walk it learned, after forage". On the page it is on by default, as 11b's walk and 12b's song are; by every module's default it is off, so the day registered before is the day that runs.
- **Day k's follow walk is 15a's LEARNED walk 5k at END** — seed 1820000001 + 5k, sniffs 1850000001 + 5k — the first of that day's five walks, at the time after the day's whole forage act.
- **On the day's clock,** it takes ⌈20n/3⌉ ticks of 10 ms, by 11b's own `ticksOf` (a sample is 1/15 s). With both walks on, the day is seven acts, each starting the tick after the last one ended.
- **The threat, the chase and the evening follow unchanged,** whether or not it reached a source.

**The one thing that carries.** Section 12 said: *nothing carries between the acts but the clock and the record.* **15b is the first act for which that is no longer true, and this is the point of it:** the fly the forage act taught is handed to the follow act, and its weights are what gate the sniffs. Nothing flows the other way — the follow act cannot teach, cannot move the fly's weights, and cannot change the forage act's record. The day's other acts still share nothing.

**The act on the page** (fly-day.html): "the walk it learned (stage 15b)".
- **Its controls:** the day k (0 to 9), whose forage act gates the walk, and the arm: the day's own fly (the default), the same weights never taught, it never recovers, its PPL1 dopamine neurons silenced, or no mushroom body at all. These are 15a's five arms.
- **Its views,** on the three canvases every act draws on:
  - **from above:** both sources and their 2 cm circles, each source's own plume at the fly's own frame (the second is the same recording 900 frames on), the wind, the fly, its heading and its path, turned so that upwind is to the right, in a view that widens to keep the whole path in sight;
  - **what it smells,** over the last 20 s: the odour it took in, its ON and its OFF, a row each, and **a fourth row, the drive the memory answered with at each sniff,** marked where the sniff was blocked;
  - **its distance from each source,** two lines over the walk.
- **The walk is computed whole** (about 41 ms, computed from 27.8's 76 s for 7,400 walks on four workers) and only then shown, a sample at a time, at ten times the pace chosen, as 11b's is. Nothing on the page can change it once it has begun.
- **The page says which source carries the food** and that the fly is not told.

**The honesty strip** gets a line for the follow act:
- the memory gates which smell reaches the walker by a rule chosen in 27.2, not through neurons: nothing wires the mushroom body to walking;
- the two sources are one recording twice, 900 frames (60 s) apart, and the east source is reached more often than the west (27.8);
- the walker is a published model fitted to walking flies' behaviour (Álvarez-Salvado et al. 2018);
- this is the one act that is handed anything by another;
- 27.8's verdict, quoted.

**The portrait keeps its five rings.** The follow act has cells to show — the 91 output neurons answer at every sniff — but the portrait's rule is 12.2's and is not changed here. The page says the act is not in it.

**Node's run:** `node tools/flyDayFollowRun.mjs --registered --out brain/flyDay-stage15b.node.json`:
- the follow walk of each of days 0 to 99 by the day's own fly, and of days 0 to 9 by each of the other four arms (140 walks): 15a's record of a walk, and the sha256 of every sample's x, y, heading, odour, ON and OFF (float64), its turns and its sniff bytes;
- the seven-act clock of days 0 to 99, from the committed records' ticks and the walks' own.

**The page's run:** `node tools/ship/flyDay.mjs --stage 15b --out brain/flyDay-stage15b-page.json`, in headless Chromium on this container, with no WebGPU device asked for, unpaced, with the machine to itself:
- the follow act on days 0 to 9, five arms each (50 walks), with node's fields. The day's own fly's are shown, every sample drawn and timed; the other four are computed only. Days 0 and 1 carry every sample's bytes, for the day's own fly;
- days 0 to 9 of the whole day with both walks on: stage 8's page day, one-eyed, on the CPU, without the song.
- **`--tryout`:** 15a's try-out seeds on stage 3's try-out days 0 and 1, and two try-out days with both walks.

### 28.3 Rows

| row | kind | rule |
|---|---|---|
| **FILES** | integrity | Both files are the registered runs, not try-outs, in order, and hold what they say: node's 140 walks and 100 clocks, the page's 50 walks and 10 days, with days 0 and 1 of the day's own fly whole. The five records they are held to are the committed ones, by sha256: stage 15a's (`brain/flyDay-stage15a.node.json`, 245d47320), 11b's (`brain/flyDay-stage11b.node.json`, bef80ff38), stage 8's (`brain/flyDay-stage8.node.json`, 81a3fee28), stage 3's key (`brain/flyDay-stage3.key.json`, c8bc82ac0) and the plume's copy |
| **SAME-15a** | weighed | Every follow walk in both runs is 15a's committed walk for that day and arm: the same number of samples, the same source reached (or none), the same sample it was reached at, the same count of sniffs and the same count through. **HOLDS on 140 of 140 in node and 50 of 50 on the page** |
| **WALKS** | weighed | The page's follow walks are node's, bit for bit: the sha256 over every sample's six columns, the turns and the sniff bytes. **HOLDS on 50 of 50** |
| **DAY** | weighed | On days 0 to 9 with both walks on: the clock is seven acts, whole from tick 0, each starting the tick after the last ended; the five old acts are stage 8's committed node day (the morning and the evening within 1e-9, `out` included, by 16.8); the walk is 11b's committed walk k by the whole walker, bit for bit; the follow walk is node's, bit for bit. **HOLDS on 10 of 10** |
| **MEMORY** | weighed | The memory that gates the day's follow walk is the day's own forage act's, and only that: at every visit the forage act's record is bit-identical with the follow act on and off (it cannot teach backwards), and at every sniff of the day's kept walks the read-out used is the fly's own, by 27.3's SAME-DRIVE check, run in the day. **HOLDS on 10 of 10 days and every sniff checked** |
| **D3-FOLLOW** | weighed | Over every sample of the shown follow walks, a sample's drawing, with its share of the walk's computing, takes a median of at most 6.67 ms and a p95 of at most 13.3 ms: one and two samples, as shown at ten times the fly's time (20.3's bounds, unchanged) |
| reported | - | Which source each day's walk reached and after how long; the sniffs a walk and the share through, by arm; each act's share of a day, and the day's length with neither walk, with one, and with both; how often the day's own fly reached the food's source over the 100 days, against 27.8's 0.855; the files' sizes; the browser |

**The claim, IN-DAY-15b** ("the day's own fly, after its own forage act, walks to the source of the smell it learned, on the page as in node, in the day it was already"):
- **SUPPORTED** if SAME-15a, WALKS, DAY, MEMORY and D3-FOLLOW hold;
- **NOT SUPPORTED** if one misses;
- **not weighed** if FILES misses.

**What each miss would say:**
- **SAME-15a:** the memory the day's forage act leaves is not the memory 15a's own forage left, though every visit's decision agrees. Then either the fly the act hands on is not the fly it taught, or 15a's forage and the day's differ somewhere no row has looked.
- **WALKS:** the page's walk is not node's. Nothing in the arithmetic can differ (28.1), so that is a slip in this build — most likely in how the two plumes' frames are indexed.
- **DAY:** the new act moves another, or the clock. The likeliest is the morning's `out` at 1e-9, which 16.8 showed is a close call on this browser, and which would miss with or without this act.
- **MEMORY:** the follow act changes the forage act's record, which would mean it is teaching when it must not, or the read-out it uses is not the fly's own.
- **D3-FOLLOW:** the walk is right, but two plumes and four rows are too much for this machine at ten times the fly's time.

**The Brier score:** over the six rows and IN-DAY-15b (7 terms). If FILES misses, over FILES alone.

### 28.4 Forecasts (written now, before any stage-15b code)

| row | forecast |
|---|---|
| FILES | 96% |
| SAME-15a | 90% |
| WALKS | 90% |
| DAY | 88% |
| MEMORY | 92% |
| D3-FOLLOW | 92% |
| IN-DAY-15b (claim) | 67% |

**The reasons** (inferences unless marked):
- **FILES:** the house figure for an integrity row of two files. The risk is a slip in the page's record.
- **SAME-15a:** the four forage paths already agree at every visit's decision on 100 days (28.1), and equal decisions with the same teacher ought to leave equal weights. It is not quite proven: no row has ever compared the weights themselves, only the decisions they produce, and a walk's 950 sniffs each ask a `> 0` question that a one-bit difference would flip into a wholly different walk. The risk is the build — getting the fly out of an act that does not hand it out today.
- **WALKS:** 11b's walks were node's on 100 of 100, and nothing in the sniff's arithmetic can differ between engines (28.1). The new work on the page is indexing a second plume 900 frames on and wrapping at 3600. The risk is that slip, not the engine.
- **DAY:** 11b's DAY held on 10 of 10 with the same 1e-9, and its two largest differences were the ones stage 8's own page already had (20.8). This adds a seventh act and a second place the clock can be got wrong. φ's 5.49e-10 against 1e-9 would tip on another browser version; this container's is still stage 8's.
- **MEMORY:** the follow act is written not to teach, and a gate can check that in the day in both directions. The risk is that the act is handed the fly by reference and something in it writes to `fly.w`.
- **D3-FOLLOW:** 11b measured 0.20 ms against a bound of 6.67 (20.8), 33 times under. This doubles the plume drawing, adds a fourth row and a second distance line, and spreads about 41 ms of computing over about 2,130 samples (0.02 ms a sample, computed). Even five times 11b's cost is 1 ms.
- **IN-DAY-15b:** 0.90 × 0.90 × 0.88 × 0.92 × 0.92 = 0.603 (computed) if the five were independent. They are not: SAME-15a and WALKS share the build's one indexing risk, and a build that gets the fly out right is likelier to get the clock right. **67%** allows for that.

### 28.5 The build (after this commit), the runs, the cost

- **New:**
  - `brain/flyDayFollow.mjs` (pure): the act's constants, the seven-act clock (`clockOk7`; `brain/flyDayWhole.clockOk` and `flyDayPlume.clockOk6` are not changed), the day's walk, the strip's line, the rows and the claim;
  - `brain/flyDayFollowPage.mjs` (page code, no node import): the act shown, its four views, and `dayFollowOf`, what `dayOnCpu` and `dayOnCard` take as `follow`;
  - `tools/flyDayFollowRun.mjs`: node's run. It prints no row;
  - `tools/flyDayStage15bAgg.mjs`: the one reader, committed before the runs;
  - `tools/ship/flyDayFollow-selfcheck.mjs`: the pure gate, on made-up plumes, circuits, flies and records, with the reader end to end and this section's words;
  - `tools/flyDayFollowSweep.mjs`: the mutation sweep.
- **Changed:** fly-day.html (the act and the day's switch); `tools/ship/flyDay.mjs` (`--stage 15b [--tryout]`); `dayOnCpu` and `dayOnCard` (the `follow` switch, off by default); `brain/flyDayForagePage.forageActOnPage` (it returns each life's fly as well — one field added, nothing else about it changed); the page gate (new sections: the command's try-out against node, the act played and stopped, and the day with both walks). **No 11a, 11b or 15a module is changed, and no forage module but that one field.**
- **Then:** the try-out (said in 28.7, before the registered runs), node's run and the page's run (each committed unread), and the one read (28.8).
- **Estimated cost** (computed from 27.8 and 20.8): node's run about **10 s** (100 forage lives and 140 walks at about 41 ms, on one core). The page's about **9 minutes**: ten days of about 40 s each (stage 8's 14.7 s, 11b's walk about 11 s, the follow walk about 14 s), the ten shown walks (142 s) and the other 40 computed (2 s). A follow walk averages about 2,130 samples, because 625 of 1,000 reach neither source and run the full 3 minutes (27.8). The files: about 200 KB for node's and about 8 MB for the page's (11b's page file is 7.6 MB, and two walks' bytes add 0.3 MB).
- **The note's gates** gain this one, making 22.

### 28.6 NOT CHECKED (planned)

- **Nothing wires the mushroom body to walking.** The gate is still 27.2's rule: a sniff gets through when the read-out is above 0. No descending neuron carries it, and no published circuit says it should work this way. 15b moves the rule into the day; it does not justify it.
- **One recording stands for two sources,** 60 s apart, and 27.8 measured the asymmetry it leaves: the east source is reached about 1.2 times as often as the west. A second measured plume would be the fix, and none is in hand.
- **No mixture.** Where the two plumes overlap, the fly smells whichever is stronger, and the other is not there at all.
- **The walker is behavioural,** not a circuit, and the wind's direction is handed to it.
- **The forage act's flowers are not at the plume's sources.** The fly learns a smell in one world and follows it in another; only the memory joins them.
- **The portrait does not show the act,** though it has cells that answer.
- **Nothing learns during the walk.** The memory is fixed when forage ends.
- **One day's memory does not reach the next.** Each day's forage act starts from the same weights, as it did before.
- **The clock is still a script.** Nothing in the fly decides to go walking after it has eaten.

### 28.7 The build, the gates, the sweep and the try-out (said first)

**Between the registration and the build:** nothing else was committed. The build followed **eb894d193**, and no word of 28 to 28.6 was changed.

**Seen for the build:** 15a's module, runner, reader, gate and sweep (section 27), 11b's walk, page act and day switch (section 20), stage 8's `dayOnCpu` and page gate sections, and stage 3's forage act on the page, for their forms. **No registered walk and no registered forage life of 15a's own was run before the registered runs:** every walk below is on stage 3's try-out lives, 15a's try-out seeds, or made up in a gate.

**Built** (28.5's list), six new files:
- **`brain/flyDayFollow.mjs`** (pure, 168 lines): 28.2's choices, 28.3's rows and bounds, 28.4's forecasts and the four held records; the day's walk (`walkOfDay`, `dayWalk`) and the two runs' lists; the record, its bytes and the two comparisons (`partsOf`, `recordOf`, `sameAs15a`, `sameWalk`); the seven-act day (`actsOf`, `ACTS7`, `clockWithFollow`, `clockOkActs`, `walkTicks`); the honesty strip; the rows, the claim and the Brier score. **It imports 15a's walk and runs it unchanged.**
- **`brain/flyDayFollowPage.mjs`** (190 lines): the three views (both plumes and both sources from above, four rows of what the fly took in, two distance lines), the act (`followActOnPage`), the memory it is handed (`memoryOf`, `memoryFromDay`, `memoryKeptOf`) and the day's act (`dayFollowOf`).
- **`tools/flyDayFollowRun.mjs`** (134 lines): node's run, forked across workers, **a job a day**. It prints no row and overwrites no file.
- **`tools/flyDayStage15bAgg.mjs`** (259 lines): the one reader, committed before the runs.
- **`tools/ship/flyDayFollow-selfcheck.mjs`** (444 lines): the pure gate.
- **`tools/flyDayFollowSweep.mjs`** (194 lines): the sabotage sweep.

**Changed, six files** (`git diff --name-status eb894d193`, 280 lines added, 40 removed): `fly-day.html` (the act, its controls and the day's switch, on by default); `tools/ship/flyDay.mjs` (`--stage 15b [--tryout]`); `brain/flyDayCpuDay.mjs` and `brain/flyDayWholePage.mjs` (the `follow` switch, off unless a day is given one); `brain/flyDayForagePage.mjs` (**one field**: `forageActOnPage` now returns each life's fly and odours as well, so the day can hand them on); `tools/ship/flyDayRun-selfcheck.mjs` (the page gate's new sections). **No 11a, 11b or 15a module was touched.**

**Amended before the registered runs: 28.2 and 28.3's hundred clocks.** 28.2 asked node's run for "the seven-act clock of days 0 to 99, from the committed records' ticks and the walks' own", and FILES for node's hundred days "with their seven-act clocks". **The committed records cannot give that,** and 28.1 did not check it: stage 8's registered node record holds all 100 days, but **11b's registered node record holds the walk upwind of days 0 to 19 only** (20.2 chose walks 0 to 19, five ways each: 100 walks, 20 of them the whole walker's). The first registered run was started and **stopped at day 23** -- "flyDayFollowRun.runDay: no 11b walk for day 23" -- rather than make a tick count up. The amendment, made before any registered run and with the one reader changed and committed before it too:

- **days 0 to 19 carry the seven-act clock** (stage 8's five acts, 11b's committed walk upwind, this act's own ticks), as registered;
- **days 20 to 99 carry the six-act day** -- the morning, forage, this act, the threat, the chase, the evening -- which is the day registered before with this act in it, the walk upwind being a switch of its own that is off by every module's default;
- **each day says which it carries** (`walkUp`: 11b's ticks, or null), and the reader asks 11b's own committed record, day by day, refusing a day whose clock or `walkUp` does not match what that record holds;
- **DAY is untouched:** it weighs days 0 to 9, all of them inside 11b's twenty, each against stage 8's day, 11b's committed walk and node's follow walk. No other row changes, and the claim's five rows are the registered ones.

For the build this meant `ACTS6` in the module (the day without the walk upwind), one branch in the runner, the day-by-day rule in the reader, three more refusals in the gate and **eight more mutants** in the sweep.

**Settled in the build, where 28 did not say.** Each was settled before any registered run:
- **The fourth row of the smell panel shows the memory's answer, not its drive.** 28.2 said "the drive the memory answered with at each sniff". A walk's record keeps the sniff bytes, not the drives, and 15a's module may not be changed to keep them, so the row shows what the sniff byte says: filled where the memory let the smell through, hollow where it blocked it. The panel's words say so.
- **The memory is handed on as a copy.** `forageActOnPage` returns its flies; the follow act copies the connections into **a fresh fly of its own** (`walkerFor`), so nothing the walk does can reach the fly the forage act taught. Both the runner and the page then check every connection afterwards and keep `memoryKept` in the record; MEMORY reads it.
- **The page hashes the three forage files itself.** `loadKit` refuses any file but the committed one but does not return their sha256s, so the page's script wraps its fetch and hashes the bytes it got. FILES holds both files' three sha256s to 10.2's.
- **The seven-act clock is built from the two inserts, in either order.** `clockWithFollow(clockWithWalk(...))` is what the runner uses; the walk goes in after the morning and this act after forage, so neither moves the other's place (measured: the same clock on all 96 tick counts tried).
- **The act's hidden Measure button does nothing,** as the walk upwind's does: one line in the page's dispatcher. The page gate caught that it was still running the threat's measurement.

**The gate** (`tools/ship/flyDayFollow-selfcheck.mjs`): **61 checks, green**, in 1.3 s. Its plumes are a pair of ribbons made up in it, its circuits and flies are made up, its lives are stage 3's try-out lives, and the five records the reader reads are built in the gate itself. One committed file is opened, **section 28, read as text**; the four held records are **hashed and never read**. Among the checks: the act end to end on stand-in canvases, with and without a memory handed to it, and the walk the same either way; `memoryKeptOf` both ways, and that the fly handed on is a different object from the act's own; the seven-act clock, and a clock refused for a gap, an act out of order, an act too many, and an act too many with no act named at all; the reader refused **13 ways node's file can be wrong and 13 ways the page's can**, each on a record built to be right in every other way.

**The sweep** (`tools/flyDayFollowSweep.mjs`): **136 mutants, every one red**, in four fresh copies of the engine, 78 s (128 before the amendment, in 53 s). Two rounds of strengthening were needed: the first sweep left 13 green, the second 1. **Four mutants were left out as equal,** with the reason in the sweep's header: `FRAMES` as the recording's `frame.loop` against its `frame.frames` (both are 3,600 in the committed plume); the order of the runner's two clock inserts (measured above); the gate's own measurement that `clockOkActs`'s length guard spelled `<` instead of `!==` differs only for a clock with a nameless span -- which the gate now refuses, so that mutant is in the sweep and red; and the reader's filter of 11b's walks by condition, because both the gate's made-up record and the committed one hold all five conditions of every day they walked, so the set of days is the same either way.

**The page gate** (`tools/ship/flyDayRun-selfcheck.mjs`), two new sections, both green: **1p** (8 checks) runs `--stage 15b --tryout` in the browser beside node's same walks and stage 8's same days; **2o** (9 checks) plays the act on fly-day.html with `?walks=tryout`. Its base sections are unchanged (33 of 33).

**The try-out** (`--tryout`, stage 3's try-out lives 0 and 1, 15a's try-out seeds). It is **not** the registered run, and the one reader refuses both files.

| | node | the page |
| --- | --- | --- |
| what ran | 2 days, 10 walks | 10 walks, then 2 days with both walks in them |
| how long | **0.9 s** on 4 workers | **60 s** |
| the file | 8,697 bytes | 1,453,577 bytes |

- **The page's 10 walks are node's, bit for bit** (the sha256 over every sample): 10 of 10.
- **Each day's own walk is the act's own walk for that day, bit for bit**, and node's: the fly the day's own forage act taught walks exactly as the arm's own forage act leaves it. On both days.
- **Every walk kept its memory:** no connection moved, in node's 10 walks and in both the page's days.
- **The two days' clocks** (ticks of 10 ms): day 0 morning 1000, walk 12060, forage 6166, **follow 18000**, threat 223, chase 800, evening 500 (38,749 ticks, 387 s of the fly's time); day 1 morning 1000, walk 6620, forage 5918, **follow 6040**, threat 209, chase 800, evening 500 (21,087 ticks, 211 s).
- **What the page took, act by act:** day 0 morning 3.2 s, walk 4.1 s, forage 2.7 s, follow 12.1 s, threat 3.3 s, chase 0.4 s, evening 1.6 s, portrait 0.2 s; day 1 the same acts in 2.1, 1.7, 2.6, 2.8, 3.1, 0.4, 1.5, 0.2 s.
- **D3-FOLLOW on the try-out** (said, not graded: the row is the registered run's): median **0.39 ms**, p95 **0.59 ms** over 3,606 samples, against bounds of 6.67 and 13.3. The largest single sample was 50.09 ms, the first one, which carries the three views' setting up. The page gate's own run of the same command measured median 0.25 ms, p95 0.45 ms, max 6.25 ms.
- **The orient life's φ on the try-out days** (said, as 1j and 1o already say stage 8's and 11b's): 2.34e-12 rad on day 0 and 1.24e-8 on day 1. Try-out day 1 passes 1e-9 without any walk in it too (16.7); no registered day does (16.8, 20.8).
- **(computed) what the registered runs should cost,** from the try-out's own rates and 15a's registered walk lengths: node's **13 s** (28.5 estimated 10 s); the page's **5.2 min** (28.5 estimated 9 min), from 21,432 samples to show in the act and 21,432 in the ten days at 4.06 ms a shown sample, 40 computed-only walks at 69 ms, and the other acts at the try-out's times.

**NOT CHECKED in this section.** The registered runs have not been made; SAME-15a, WALKS, DAY, MEMORY and D3-FOLLOW are graded on the registered files alone, in 28.8. The try-out above cannot test SAME-15a at all, because 15a's committed record holds no try-out walk. Nothing here says the act is right about a fly: it says the page and node agree, and that the memory the day's forage act leaves is the memory 15a's forage act leaves.

### 28.8 The one read: IN-DAY-15b SUPPORTED

The two registered runs were committed unread -- node's at **69afb5972** (93,662 bytes, 100 days and 140 walks in **2 s** on four workers), the page's at **73f10813d** (6,399,921 bytes, 50 walks and ten days with both walks in them, in **297 s** of headless Chromium with no WebGPU device asked for, unpaced, the machine to itself: load 1.84 before, 1.39 after on four cores). The one reader, `tools/flyDayStage15bAgg.mjs`, was committed at **7f2019f14** and amended at **d8c0abdca**, both before either run. It was then run once:

```
node tools/flyDayStage15bAgg.mjs brain/flyDay-stage15b.node.json brain/flyDay-stage15b-page.json
```

| row | 28.4 | read |
| --- | --- | --- |
| **FILES** | 96% | **HOLDS** -- both registered runs, in order: node's 100 days and 140 walks, 20 of the days with the seven-act clock and 80 with the six-act day 11b's committed record allows (28.7's amendment), the page's 50 walks and ten days, days 0 and 1 whole; the four held records are the committed ones |
| **SAME-15a** | 90% | **HOLDS** -- **190 of 190** walks are 15a's committed walk for their day and arm, on all of n, who, found, sniffs, through (140 in node, 50 on the page) |
| **WALKS** | 90% | **HOLDS** -- **50 of 50** of the page's walks are node's, bit for bit (the sha256 over every sample's six columns, the turns and the sniff bytes) |
| **DAY** | 88% | **HOLDS** -- **10 of 10** days: the seven-act clock whole from tick 0, the five old acts stage 8's committed day, the walk upwind 11b's committed walk, this act's walk node's |
| **MEMORY** | 92% | **HOLDS** -- **10 of 10** days kept the forage act's record and every connection, and sniffed as 15a did |
| **D3-FOLLOW** | 92% | **HOLDS** -- over **21,432** samples, a sample's drawing with its share of the walk's computing took **0.30 ms** (median) and **0.46 ms** (p95), against bounds of 6.67 and 13.3 |
| **IN-DAY-15b (claim)** | 67% | **SUPPORTED** (all five of its rows hold) |

**BRIER over the seven: 0.0225** (every forecast was below 1 and every row held; the claim's own 0.67 -> 1 is the largest single loss).

**The claim stands as registered:** the day's own fly, after its own forage act, walks to the source of the smell it learned, on the page as in node, in the day it was already. The page's 50 walks are node's bit for bit, each day's follow walk is the walk 15a's own act makes from the same memory, and not one connection moved during a walk.

**Reported (not graded).**
- Over node's **100 days**, the day's own fly reached a source on **36 walks and the food's on 32 of them (0.889)**; 27.8 read 0.855 over its 166 reaching walks at END. The other four arms, on days 0 to 9: FROZEN 3 of 10 reached, 2 at the food's; RECOVOFF 0 of 10; PPL1 6 of 10, 5 at the food's; OPEN 8 of 10, 3 at the food's.
- The sniffs and the share the memory let through: LEARNED 816 a walk, **53.5%**; FROZEN 1,203, 48.5%; RECOVOFF 323, **1.4%**; PPL1 1,011, **88.7%**; OPEN 815, **100%**.
- **The day, act by act** (the page's day 0): morning 3.0%, the walk upwind 53.7%, forage 17.0%, **this act 21.8%**, the threat 0.6%, the chase 2.4%, the evening 1.5%. On day 1, whose walk upwind was short and whose follow walk ran the full three minutes: 2.9, 22.5, 18.1, **52.1**, 0.6, 2.3, 1.4%.
- **The day's length** on the ten page days: **36,956 ticks** of 10 ms with both walks (6 min 10 s of the fly's time), 22,668 without this act, **9,067 with neither walk**. The two walks are four fifths of the fly's day.
- Day 0's walk reached the east source, which carried the food, in 73.3 s of the fly's time; days 1 and 2 reached neither in 180 s.
- The browser: HeadlessChrome/159.0.8154.112 on four cores. **The runs' modules that differ from the files as they are now: none.**

**Found by this read, not fixed.** The words of a walk that reached neither source read "it ended **-** cm from them": 15a's `walkWords` prints the two distances from `left`, and this stage's record keeps the five fields SAME-15a compares and not that pair, so the dash stands in for them -- on the page as in the read. No row reads `left`, and both registered runs hold what 28.2 asked for, so neither run was made again for it; the next stage to touch this record should carry the pair.

**NOT CHECKED, still** (28.6 stands, and the two reads above do not touch it). Nothing here says the fly's own brain decides to go walking after it has eaten: the clock is a script, the walker is behavioural, and one day's memory still does not reach the next. The 80 days without the walk upwind carry the six-act day by 28.7's amendment, not a measured walk of their own. D3-FOLLOW is this container's headless Chromium on four cores, with no WebGPU device asked for; no hardware adapter has drawn this act.

## 29. STAGE 16 REGISTRATION: the jump's motor end (2026-12-25, written after 15b's read (28.8) and before any code for it; not one output row of the Giant Fiber has been read, and the three tables are not on this machine; Keith: "Register stage 16")

**Stage 16 is the backlog's** (`brain/BACKLOG_2026-12-24_FLY_DAY.md`, "past stage 15", written 2026-12-24 as an idea with no forecast): "**the jump's motor end.** Does the Giant Fiber reach the jump muscle's motor neuron (TTMn) directly, and the flight muscles' (DLMn) through PSI, as the classic escape pathway has it? A wiring check like 12a′ and 12a″." Keith asked for it by name. It reads the **output** side of the two cells every threat act in this day already spikes.

### 29.1 What was read or seen before this registration (said first)

- **The Giant Fibers' output side has never been read in this tree.** Everything about them so far is their inputs: FOLLOW-UP 1 and 2 of `brain/FLY_VISUAL_INPUTS_WIP.md` (their 1,455 input rows from 1,261 cells, 36,735 synapses, by transmitter and by type), `giant-fiber-input-signs.json`, `giant-fiber-inhibition.json`, 12a's `ear-circuit.json` (the ear's route **into** them) and 12a″'s `gf-two-step.json` (every input row, and each input's own input). `giant-fiber-circuit.json` is the GFC1 to GFC4 types from a Neuprint fetch (34 neurons, 313 edges), not DNp01's targets. **Not one row out of a Giant Fiber has been read, here or anywhere in this branch.**
- **The two cells:** 12a's DNp01 bodies, **10001 (right) and 10010 (left)** (21.2, 24.2). The threat act's Giant Fiber spikes (stages 1 to 10) are a model's, not these bodies' synapses.
- **The nerve cord is in the tables.** 24.1 read that the Giant Fibers' input types include a nerve-cord interneuron (IN00A062) and ascending neurons (AN12B001, AN19A038), so cells of the nerve cord carry rows in these tables (an inference from those names, by the nerve cord's naming as I recall it).
- **The three tables** (`vendor/male-cns/PROVENANCE.md`, read for this): `body-annotations-male-cns-v1.0-minconf-0.5.feather` (14,483,314 bytes, sha256 `2177e246…`), `body-neurotransmitters-male-cns-v1.0.feather` (43,282,834, `95c92892…`), `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather` (502,169,298, `5c536423…`, 25,568,639 rows), from the public release bucket `https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/`, no token and no Neuprint query. **They are not on this machine:** the scratch copy that 12a to 12a″ used is gone (looked for by `find`, none, 2026-12-25), so this stage must download them again -- about **560 MB** -- and check all three by sha256 before anything is extracted. `pyarrow` 27.0.0 is installed (checked).
- **The weights are chemical synapses.** The release's significant-only weights count chemical contacts; **the classic Giant Fiber route to the jump muscle is a mixed synapse, electrical and chemical** (from memory). A small count here would not say the path is weak, and no count here can say it is electrical.
- **The classic escape pathway, from memory, not read:** the Giant Fiber drives **TTMn**, the tergotrochanteral ("jump") muscle's motor neuron, through a mixed synapse on each side; it drives **PSI**, the peripherally synapsing interneuron, which drives the **DLMn**, the dorsal longitudinal (wing downstroke) muscles' motor neurons; the Giant Fiber is not described as driving DLMn directly. No paper for this is in the tree, and nothing of it has been checked against any data.
- **Whether the release names those cells at all is unchecked.** The nerve cord's own release names TTMn and PSI by those names as I recall it, and this release's nerve-cord types may or may not follow it.
- **No code for this exists.** No output row, no type list and no count has been computed for this section.

### 29.2 Fixed choices

- **The Giant Fibers:** the two bodies whose type is DNp01, found as `tools/maleCnsGfInputs.py` finds them (24.2's rule). The extract stops unless the annotations hold exactly two.
- **An output of a Giant Fiber:** a body with a row **from** one of them in the significant-only weights (FOLLOW-UP 1's definition, the other way round).
- **The three groups, by the release's type names**, upper-cased, spaces and underscores dropped:
  - **TTM:** a name that starts with `TTMN`;
  - **PSI:** a name that is `PSI`, or starts with `PSI` followed by a digit or a letter that is not another letter of a word (`PSI1`, `PSIL`; not `PSILOCYBIN`-like names, which is why the match is reported in full);
  - **DLM:** a name that contains `DLM`.
  - **Every matched type is reported with its cells and sides,** so a wrong match is visible in the read, and so is a group with no match.
- **One step:** D1(g → G) is the sum of the weights of g's rows onto group G's cells.
- **Two steps through PSI:** D2(g → G) = Σ over x in PSI of w(g → x) × w(x → G) / in(x), where in(x) is x's input synapses in the table (every row onto it). A term with in(x) = 0 is 0. The unit is synapses onto G weighted by the share of x's input the Giant Fiber gives. **It is 24.2's measure in the other direction,** and the same proxy: it is wiring, not activity.
- **The sign** of a step is the sender's predicted transmitter (`consensus_nt`), as 24.2 reads it: acetylcholine exciting, GABA and glutamate inhibiting, anything else or none neither.
- **Sides:** each cell by `somaSide`, falling back to `rootSide`; "the Giant Fiber" without a side is both summed. A group's cells are reported by side.
- **The data:** new **`vendor/male-cns/gf-outputs.json`**, from the same three tables by a new extract run twice. It holds:
  - the two Giant Fibers, with their annotation and predicted transmitter;
  - **every output row of the two**, with each target's annotation (type, instance, somaSide, rootSide, statusLabel), its `type_pre` fallback, its predicted transmitter, and its own input (`inSynapses`, `inRows`);
  - **every output row of every PSI cell** among those targets, with the same fields for each of their targets, so that D2 can be made without a fourth pass.
- **The numbers** are floating point; the reader prints them to 3 places.

### 29.3 Rows

| row | what | rule |
|---|---|---|
| **FETCH** (integrity) | The three tables' sha256 against PROVENANCE.md's; every output row of the two Giant Fibers read; the extract run twice and equal but for `fetchedAt`; the record this section's; the two Giant Fibers are 12a's bodies 10001 and 10010, typed DNp01 on the sides 12a gives them; every target's `inSynapses` is at least the synapses it takes from the Giant Fibers; the file's own counts agree with its rows | All hold, or nothing is read |
| **NAMED** | The release names the three groups: at least one TTM type, at least one PSI type, at least one DLM type | Predicted: all three are named |
| **TTM** | The Giant Fiber's chemical synapses onto TTM, direct | Predicted: at least one synapse from **each** Giant Fiber onto a TTM cell |
| **PSI** | The Giant Fiber onto PSI, direct | Predicted: at least 10 synapses from **each** Giant Fiber onto a PSI cell |
| **DLM-2** | The Giant Fiber onto DLM, direct against through PSI | Predicted: D2 through PSI is greater than D1 direct |
| **SPREAD** | Where the Giant Fiber's chemical output goes | Predicted: TTM, PSI and DLM together take **less than half** of the Giant Fibers' output synapses |
| reported | see below | - |

**If NAMED misses on a group,** every row that needs that group is **NOT WEIGHED** and said so, as 21.8 did when FETCH missed; the Brier score is then over the rows that could be weighed, and the read says which.

**Reported, not rows:**
- the Giant Fibers' output: rows, targets, synapses, and the 20 largest target types with their cells, synapses and sides;
- for each group: every matched type, its cells, their sides, and the synapses from each Giant Fiber;
- D1 and D2 onto TTM, PSI and DLM, by Giant Fiber and by side, and by sign;
- the PSI cells' 20 largest targets, and how much of each PSI cell's input the Giant Fiber gives;
- the output by the targets' predicted transmitter, and how many targets the annotations do not type;
- how much of the Giant Fibers' output goes to cells that are in 12a's circuit or in `gf-two-step.json`'s inputs (a cell that is both an input and a target).

**What the read can say** (rules fixed now; inferences, not verdicts):
- **TTM and PSI holding** says the classic first synapse is in this male's wiring as a chemical contact too, at a size the read reports. **If either misses, that says nothing about the electrical synapse** the classic account rests on: these tables cannot see it.
- **DLM-2 holding** says the wing muscles' motor neurons are reached through PSI rather than straight from the Giant Fiber, as the classic account has it.
- **SPREAD holding** says the jump's three cells are a small part of what the Giant Fiber's chemical synapses touch, and the report names the rest.
- **NAMED missing** says only that this release does not use those names: the cells may be there under others, and the read would say which types its matches found.
- There is no claim and no verdict: this is a wiring check, like 12a′ and 12a″.

### 29.4 Forecasts (written now, before any code for this and before the download)

| row | forecast | why |
|---|---|---|
| FETCH | 90% | 12a″'s machinery, which held twice, on the same tables; the new risk is the 560 MB download and an output row's definition |
| NAMED | 80% | The nerve cord's own release names TTMn and PSI (from memory), and this release's nerve-cord cells carry its naming (24.1's IN00A062, AN12B001). The risk is DLM: the downstroke motor neurons may be named by hemilineage or as `MN` something |
| TTM | 70% | The synapse is mixed, and the table counts only its chemical half, in a significant-only slice. The classic account is strong, so the contact should be annotated at all; **both** sides are asked for |
| PSI | 55% | The same, with a threshold of 10 a side. I know of no count for it, and PSI's own synapse from the Giant Fiber is described as electrical first |
| DLM-2 | 80% | If PSI is named and reached, its output to the downstroke muscles is its whole point; the direct route is not in the classic account |
| SPREAD | 75% | The Giant Fiber is a large cell with thousands of output synapses in a nerve cord full of interneurons, and the three groups are a handful of cells |

**The Brier score:** over FETCH and the five rows (6 terms). If FETCH misses, nothing is read and the score is FETCH's alone.

### 29.5 The build (after this commit), the fetch, the read, the cost

- **New:**
  - `tools/maleCnsGfOutputsExtract.py`: the extract (29.2), three streamed passes over the weights;
  - `brain/flyGfJump.mjs`: the groups' match rule, the measures, the rows, the readings, the Brier score and FETCH;
  - `tools/flyGfJumpFetch.mjs`: it hashes the three tables and stops unless all three are PROVENANCE.md's, runs the extract twice, compares the runs, copies the file to `vendor/male-cns/gf-outputs.json` and writes the record `brain/flyDay-stage16.fetch.json`;
  - `tools/flyDayStage16Agg.mjs <outputs> <record>`: the one reader, committed before the fetch;
  - `tools/ship/flyGfJump-selfcheck.mjs`: the pure gate, on made-up tables that pyarrow writes, never the release's. It also checks this section's words;
  - `tools/flyGfJumpSweep.mjs`: its mutation sweep.
- **Changed:** `vendor/male-cns/PROVENANCE.md` gains this file's entry. No module of any earlier stage is touched.
- **Then the download and the fetch,** the three tables to a directory of their own outside the repo, checked by sha256; the file, its record and the PROVENANCE.md entry committed unread.
- **Then the read:** `node tools/flyDayStage16Agg.mjs vendor/male-cns/gf-outputs.json brain/flyDay-stage16.fetch.json`, once, as 29.8.
- **Cost:** **about 560 MB downloaded** (the three tables), which 12a to 12a″ had in hand and this session does not; minutes for three streamed passes over 25.6 million rows; the file a few megabytes (the Giant Fibers' targets and the PSI cells'). The sweep in fresh copies, in parts.
- **The note's gates** gain this one, making 23.

### 29.6 NOT CHECKED (planned)

- **Electrical synapses.** The classic route's core. Nothing in these tables sees a gap junction, and no row here can.
- **The muscles.** No muscle is in a connectome: TTM and DLM are read through their motor neurons' names only.
- **Whether the jump happens.** No model is run in this stage; the threat act's Giant Fiber spike (stages 1 to 10) is not connected to anything read here.
- **The sign.** Transmitters are the release's predictions, read as 24.2 reads them.
- **The measure.** A share of a cell's input is not a share of its drive: no threshold, no timing, no other input's activity.
- **Paths of three steps or more,** and any route to the leg or neck motor neurons.
- **The female.** This is the male CNS release only.
- **The weak synapses** the significant-only table drops, and any target the annotations do not type.

### 29.7 The build (2026-12-25, after the registration at 4000c34c7 and before any row of the release is read)

**Six files, as 29.5 said, and nothing of any earlier stage changed.**

| file | lines | what it is |
|---|---|---|
| `tools/maleCnsGfOutputsExtract.py` | 134 | the extract: the two DNp01 bodies, every row OUT of them with each target's annotation, `type_post`, predicted transmitter and own input, and every row out of the targets whose type matches `--via` (PSI). Three streamed passes over the weights, a record batch at a time. It STOPS (exit 2), writing nothing, on ten anomalies |
| `brain/flyGfJump.mjs` | 261 | `JUMP` (29.2's choices), `normType`, `groupsOf` (the three match rules), `matchesKey` (the via key's), `measuresOf` (D1, D2, the spread and everything 29.3 reports), `rowsOf` (null where a group is not named), `readingsOf`, `brierOf`, `fetchCheck` (FETCH's 17 checks) |
| `tools/flyGfJumpFetch.mjs` | 69 | hashes the three tables, stops unless all three are PROVENANCE.md's, runs the extract twice, compares the two without `fetchedAt`, copies the file and writes the record |
| `tools/flyDayStage16Agg.mjs` | 97 | the one reader, committed before the fetch |
| `tools/ship/flyGfJump-selfcheck.mjs` | 426 | the pure gate, on made-up Feather tables pyarrow writes in a temporary directory |
| `tools/flyGfJumpSweep.mjs` | 307 | the sabotage sweep |

**The gate: 158 of 158 checks pass** (about 6 s). It reads nothing of `vendor/male-cns` but PROVENANCE.md; every cell, type and synapse in it is made up (the two Giant Fiber bodyIds aside). It checks section 29's choices written out again, the note's own words, PROVENANCE.md's three hashes, the match rules (`TTMn` yes, `TTM` no, `PSI` yes, `PSILOCYBIN` no, `xPSI` no, `MNdlm01` yes), every measure on a made-up world worked out by hand (D1 TTM 3 and 2, PSI 40 and 12; D2 onto DLM 40 x 24 / 64 = 15 through PSI_R and 12 x 8 / 16 = 6 through PSI_L; the spread 59 of 230), every row at its bound both ways (PSI at ten and at nine a side; SPREAD at exactly half and just under), NOT WEIGHED where a group is unnamed, the readings, the Brier score, FETCH's 17 checks against 37 spoiled files and records, the reader's lines, the fetch tool's pure parts, the extract end to end on made-up tables (its file equal to the gate's own, field by field, all ten of its STOPs, and the same file twice but for `fetchedAt`), and then the extract's own file through the reader.

**The sweep: 201 mutants, every one red.** 2 are left out as equal, with the reason in the sweep's header: `groupsOf`'s empty-name guard (no key matches an empty name either way), and which key `viaOk` reads the via cells by (FETCH's own check holds the file's `viaKey` to PSI, so no file can tell the file's key from the module's). It took three rounds in fresh copies of the engine, four parts at a time:
- **round 1: 28 green.** The gate was strengthened on all 28 (the tables' identity, a name that only holds the key, two via rows onto one target, the side's fallback, a spread of none, the readings on a row that is not weighed, the parse check by name, six new FETCH spoils, the Brier line of a read with rows not weighed, the rows' bounds in the lines, a `--tables` value that is itself a flag, three probes of the via key's own normal form, a via target no Giant Fiber reaches, the time of the fetch, and a via row in the table's last record batch).
- **round 2: 1 green** -- the extract's "one letter left over" rule, which no name in the made-up world and no probe reached. The gate gained a key that leaves one letter (`PS` finds the PSI cells, and still not PSILOCYBIN).
- **round 3: 200 of 200 red** (583 s, four parts at once in cw74 to cw77, the gate green unmutated in each).
- One mutant was added after that round, when the gate gained a check for the extract's tenth STOP (a via cell's target annotated twice, which no made-up table had reached): **it is red too**, run on its own in a fresh copy.

**Two things the sweep found before any data was fetched, both now fixed:**
1. **FETCH's "the extract ran twice" check compared a field the record never holds.** It asked that `extracts[0].bytes === extracts[1].bytes`, and the fetch tool writes no `bytes`: `undefined === undefined` held whatever the two runs gave. It now compares the `canonical` hash the record does hold (each extract's file without `fetchedAt`), and the gate spoils both that hash and its absence.
2. **`viaOk` asked the same question twice.** `groupsOf(type).includes("PSI") || matchesKey(type, file.viaKey)` is one test written twice over, since the group's key is the via key. It now reads the file's own `viaKey` once.

**Said first:** the three release tables were downloaded again in this session (29.1 said they are not on this machine), **about 560 MB**, and **nothing in them has been read**: the only thing taken from them so far is their size in bytes and their sha256, and all three are PROVENANCE.md's --
`body-annotations-male-cns-v1.0-minconf-0.5.feather` 14,483,314 bytes `2177e246...`, `body-neurotransmitters-male-cns-v1.0.feather` 43,282,834 `95c92892...`, `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather` 502,169,298 `5c536423...`. No row, no type and no weight of the release has been read by me or by any tool of this stage. The gate's Feather tables are its own, written by pyarrow in a temporary directory.

**The registration stands as written:** nothing in 29.2, 29.3 or 29.4 was amended for this build. The fetch and the one read follow (29.8), with the file and its record committed unread first.

**NOT CHECKED at this step:** everything 29.6 lists, and the extract against the real tables -- its three passes have only ever run on 29 made-up rows, not on 25,568,639.

### 29.8 THE ONE READ (2026-12-25, `node tools/flyDayStage16Agg.mjs vendor/male-cns/gf-outputs.json brain/flyDay-stage16.fetch.json`, run once; load 1.03 before and after, nothing else running)

**FETCH (integrity) MISSED, so by 29.3's own rule nothing was read.** Sixteen of its seventeen checks held; one did not:

```
  MISSED the extract ran twice and gave the same file (07f3e9e3 and 5309f87f)
```

**BRIER over 1 (FETCH alone: it missed, and nothing is read): 0.8100** (FETCH 0.90 -> 0).

The sixteen that held: the file parses, 12a's circuit and 12a″'s inputs parse, all three tables are the release's by sha256, the weights table's 25,568,639 rows, the file is this section's (`DNp01`, via `PSI`), the record is this section's (`fly-day-stage16`, section 29), the record names the three tables the file does, the two Giant Fibers are 12a's bodies typed `DNp01` on 12a's sides (10001 R, 10010 L), every one of the 655 rows is out of a Giant Fiber onto a target of the file's with a weight of at least 1, the rows and the targets and the via cells are sorted, the counts are the rows' (655 rows, 548 targets, 2 via), every target's own input holds what the Giant Fibers give it, the via cells are the targets whose type matches the key and all of them, and every via row is out of a via cell onto a target the file holds.

**Why it missed: the check asked for more than 29.3 registered, and the fetch is sound.** 29.3 registered "the extract run twice and **equal but for `fetchedAt`**". `tools/flyGfJumpFetch.mjs` tested exactly that and found it true: both runs' canonical hashes (the file without `fetchedAt`) are `0309341f89f3e9a1...`. But `fetchCheck` in `brain/flyGfJump.mjs` demanded that the two runs' **raw** sha256 be equal as well -- and they never can be, because each file carries the second it was written: `07f3e9e3...` and `5309f87f...`. The check was impossible to satisfy, and 29.7's own sweep round could not see it, because the gate's made-up record gave both extracts the same raw hash, which no real record ever has.

**So this is a fault in the reader's own check, not a fault in the data**, and 0.8100 is what it cost: FETCH was forecast at 90%, and the first read of this stage missed it. Nothing of the file was read: the only numbers above that come from it are counts the extract itself printed at the fetch (655 rows, 548 targets, 2 via cells), the two Giant Fibers' bodyIds, types and sides, and the tables' hashes. **No synapse count, no type list, no measure and no row has been read.**

What follows is 12a's path when its FETCH missed (21.8 to 21.11): the check is corrected to the rule 29.3 registered, the gate is made to hold a realistic record so that the old behaviour cannot pass again, the sweep is re-run, and the file is read a second time (29.10), which carries its own Brier score. **29.4's forecasts are not changed, and this read's 0.8100 stands.**

### 29.9 The correction (2026-12-25, after 29.8's read and before the second read; the file in the tree was not touched)

**What 29.8 found was wrong in the reader, and only there.** 29.3 registered "the extract run twice and **equal but for `fetchedAt`**". `fetchCheck` asked for that AND for the two runs' raw sha256 to be equal, which no pair of runs can give.

**The check now reads the registered rule, and one more check was added, so FETCH is stronger than before, not weaker** (17 checks, now 18):

```
  the extract ran twice and gave the same file but for fetchedAt
      -- two extracts, each with a 64-character raw sha256, and the same canonical hash (the file without fetchedAt)
  the file read here is the one the record names, and the first run's            (NEW)
      -- sha256 of the very text being read = the record's outputs.sha256 = the first extract's sha256
```

The new check closes a hole the old one left: nothing before it tied **the file the reader is reading** to the file the fetch wrote. It hashes the text with 12a's own `flyEar.sha256`, and the gate checks that this is the same hash the fetch tool uses.

**What the gate gained, so that 29.8's fault cannot pass again:**
- its made-up record now has the shape a real record has -- the two runs' raw hashes **differ** (`a...` and `b...`) and their canonical hashes are **the same** -- and a check of its own says so, naming 29.8;
- the stale spoil "the two extracts differ" is gone, because a second run's own raw hash differing is not a fault; the gate's head says why it is not in the list;
- eight new spoils: the record names another file's hash; the file read is not the one the record names (one blank added to the text); the record's file hash is not the first run's; an extract's raw hash is missing; an extract's raw hash is not a hash; the record was written with three extracts; and with none at all;
- every spoiled file is now hashed again before FETCH sees it, as the fetch would, so each spoil still misses for its own reason and no other.

**The gate: 167 checks pass** (43 spoiled files and records among them). **The sweep: 207 mutants, every one red** (673 s, in four parts in fresh copies of the engine), eight of them on the corrected check and the new one. It took three rounds. The first left one green -- a loosened count of the extracts, which no record could show, because the new check counted them a second time; the hash check now leaves the counting to the check whose job it is, and a record with three extracts is spoiled. The second left one green -- a guard on the first extract, which only a record with no extract at all could show; the check now reads that extract defensively, so there is no guard to loosen, and a record with no extract is spoiled too (the sweep's header says so).

**Said plainly, because it is a risk the rounds here are built to avoid:** this code was changed **after** the data was fetched and committed and after the registered read. Three things hold it honest. The change makes the code say what 29.3 already said, in 29.3's own words ("equal but for `fetchedAt`"), and 29.3 is committed at 4000c34c7, before the extract existed. The change only **adds** a condition (the file's own hash) and removes one the registration never asked for. And **no row, count, type or weight of `gf-outputs.json` was read while it was made**: the only numbers of the file anyone has seen are 29.8's -- 655 rows, 548 targets, 2 via cells -- which the extract printed at the fetch, before the first read.

**29.4's forecasts are unchanged, and 29.8's 0.8100 stands.** The second read (29.10) carries its own Brier score over FETCH and the rows it can weigh.

*(Added 2026-12-25, when section 30 was registered: the gate's check that section 29 is the note's last section was narrowed to read section 29 alone, since a later stage now follows it. The sweep was run again whole after that change -- **207 mutants, all red, 800 s** -- because a gate change is a gate change, even one no mutant can reach.)*

### 29.10 THE SECOND READ (2026-12-25, `node tools/flyDayStage16Agg.mjs vendor/male-cns/gf-outputs.json brain/flyDay-stage16.fetch.json`, run once; load 0.34 before and after, nothing else running)

**FETCH (integrity) HOLDS -- all eighteen checks**, the two corrected ones among them: "the extract ran twice and gave the same file but for fetchedAt (07f3e9e3 (0309341f) and 5309f87f (0309341f))" -- two raw hashes, one canonical hash -- and "the file read here is the one the record names, and the first run's (07f3e9e3 against 07f3e9e3)". The file is the one committed unread at 0c6b720a9; nothing about it was touched by 29.9.

**What came out of the two Giant Fibers:** 655 rows onto 548 targets, **2543 synapses** (10001 right: 1186 onto 313 targets; 10010 left: 1357 onto 342), and 2 via cells (PSI) with 289 rows onto 258 targets.

| row | forecast | what the file says | verdict |
|---|---|---|---|
| FETCH | 0.90 | all 18 checks hold | **CAME** |
| NAMED | 0.80 | the release names TTM and PSI among the Giant Fibers' targets, **not DLM** | **DID NOT COME** |
| TTM | 0.70 | TTMn takes **90** synapses from the Giant Fibers (right 70, left 20); 2 cells, L 1 + R 1, glutamate | **CAME** |
| PSI | 0.55 | PSI takes **16** (right 5, left 11); the rule asked at least 10 from each | **DID NOT COME** |
| DLM-2 | 0.80 | D2 through PSI **0.653** against the direct D1 **0** -- but DLM is not named among the Giant Fibers' own targets | **NOT WEIGHED** |
| SPREAD | 0.75 | the three groups' 4 cells take **106 of 2543** output synapses (**4.2%**) | **NOT WEIGHED** |

**BRIER over 4 (FETCH and three of the five rows): 0.2606** (computed; FETCH 0.9 -> 1, NAMED 0.8 -> 0, TTM 0.7 -> 1, PSI 0.55 -> 0). 29.8's 0.8100 for the first read stands on its own; this score is this read's.

**No credit is taken for DLM-2 or SPREAD.** Both would have come had they been weighed -- the two-step sum beats the direct one (0.653 against 0) and the three groups take 4.2% of the output, far under half -- and 29.3's rule, fixed before the fetch, says a row needing an unnamed group is not weighed. That is how they are left.

**What the read can say (29.3's rules; inferences, not verdicts):**
- **The shape of the classic escape circuit is in the release, one step further out than 29.2's NAMED rule looked.** The Giant Fibers reach **TTMn** themselves (90 synapses) and reach the wing muscles' motor neurons **through PSI**: the via cells' largest targets are **DLMn c-f (406 synapses onto 8 cells)** and **DLMn a, b (43 onto 2)** -- 449 of the 1223 synapses the two PSI cells put out, **36.7%** (computed). NAMED asked for all three groups among the Giant Fibers' **own** targets, and DLM is not there. That is a fact about the rule as much as about the fly: the direct contact DLMn does not have is exactly what the classic account says it does not have.
- **The first synapse: TTM came and PSI did not.** The Giant Fiber puts 16 chemical synapses onto the two PSI cells, under the 10-from-each the rule asked for (right 5, left 11). **This says nothing about the electrical synapse the classic account rests on** -- these tables count chemical synapses only, which 29.2 said before the fetch.
- **The two PSI cells are small receivers of the Giant Fiber and large senders.** 802401 PSI L takes 12 synapses from the Giant Fibers, 0.2% of its own 5550 inputs, and puts out 540; 903327 PSI R takes 4, 0.1% of 5302, and puts out 683.
- **The Giant Fibers' biggest partners are their own GFC cells**, as the literature has them: GFC2 144 synapses onto 8 cells, GFC4 112 onto 8, DNp11 107 onto 2, IN06B008 101 onto 4, GFC3 97 onto 11; TTMn is sixth at 90.
- **The output is mostly onto cells that feed the Giant Fibers back**: 2126 of 2543 synapses (83.6%) land on cells that are also in 12a″'s input file. Onto 12a's ear circuit: 32 (1.3%).
- By the target's own predicted transmitter: acetylcholine 1519 (59.7%) onto 332 cells, gaba 740 (29.1%) onto 151, glutamate 231 (9.1%) onto 49, unclear 52 (2.0%), serotonin 1.
- **There is no verdict and no claim**: this is a wiring check, like 12a′ and 12a″.

**NOT CHECKED:** the electrical half of the first synapse (the release has no gap junctions); whether DLMn is reached by any route other than PSI; whether the cells the release calls PSI are the PSI of the classic account; the female brain, any other release, and any animal; whether 90 chemical synapses are enough to fire TTMn; the muscles themselves; anything in the day's demo (nothing on the page changed in this stage).

## 30. STAGE 17 REGISTRATION: wind from the antenna (2026-12-25, written after 16's second read (29.10) and before any code for it; not one wind cell has been looked up, and not one page of the four papers Keith sent has been read; Keith: "register stage 17")

**Stage 17 is the backlog's** (`brain/BACKLOG_2026-12-24_FLY_DAY.md`, "past stage 15", written 2026-12-24 as an idea with no forecast): "**wind from the antenna.** The plume act's upwind direction from the JO cells that sense the antenna's deflection, not handed to it." Keith asked for it by name, and sent four papers with the request.

Every plume walk in this day so far has been **handed** the wind: 11a's port, 11b's act, 15a's two-source walk and 15b's follow all take the upwind direction as a given. A fly is not given it. It feels its two antennae bend, and works it out. Stage 17 takes the gift away in two halves:

- **17a, the wiring** (the release's tables, already fetched for 16): does the release name the JO cells that carry wind, how many on each side, and do they reach the cell that steers walking in this tree (DNa02) better in two steps than in one?
- **17b, the walk** (the model): a wind sense built from two antennal deflections, and nothing else, replaces the handed wind in 11a's walker; the same seeds are walked twice, with the true wind and with the estimate, and the two are compared.

### 30.1 What was read or seen before this registration (said first)

- **The walker is handed the wind in every run this day has made.** 19.10, 20.8, 27.8 and 28.8 all ran with the upwind direction given. Nothing in this tree estimates wind from anything.
- **The ear's JO cells that have been read are the hearing ones.** 12a's `ear-circuit.json` is built on **JO-A** (21.9's 24 song-relay cells); 12a′ read where JO-A's synapses go (section 23); 12a″ read the two-step route onto the Giant Fiber (section 24). 21.1 counted **534 other JO cells** in the circuit without typing them. **JO-C and JO-E have never been looked up in this tree, by name or by count.**
- **The three release tables are on this machine**, in a scratch directory, from 16's download: `body-annotations-male-cns-v1.0-minconf-0.5.feather` (14,483,314 bytes, sha256 `2177e246…`), `body-neurotransmitters-male-cns-v1.0.feather` (43,282,834, `95c92892…`), `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather` (502,169,298, `5c536423…`, 25,568,639 rows), all three matched against `vendor/male-cns/PROVENANCE.md` at 29.7. Stage 17 checks all three by sha256 again before it extracts anything, and downloads them again if scratch has been cleared.
- **The four papers Keith sent are hashed and unread.** Their names, sizes, pages and hashes are in `vendor/papers-stage17/PROVENANCE.md`, written for this registration. **Not one page, title, abstract, figure or caption of any of them has been read**, here or anywhere in this branch. What is known of them is what their file names carry: two Nature Communications articles (`41467_2022_Article_32247`, 21 pages, and `41467_2024_Article_46225`, **1 page**), and eLife 85756 in two files (the article, 32 pages, and its figures, 27 pages). They are what was asked for in 27's context -- Aso et al. 2023 eLife 12:e85756, and Matheson et al. 2022 with its 2024 addendum -- but **whether any of them is about wind is unchecked**, and the eLife pair was asked for about learning, not wind.
- **From memory, not read, nothing checked:** JO-C and JO-E carry wind and gravity, JO-A and JO-B carry sound; a walking fly turns upwind while it has an odour and casts across the wind when it loses it; between antenna and leg sit the wedge projection neurons (WPN) and the fan-shaped body's hΔC, with PFL3 steering. **None of those cells has been looked for in this release**, and none is in this tree.
- **No code for this exists.** No wind cell, count, row or weight has been computed for this section.

### 30.2 Fixed choices (before any of it is read)

- **The group rules.** A type name is normalised as in 29.2: upper-cased, with spaces, hyphens and underscores dropped (`JO-C` becomes `JOC`). A name **matches a key** when it starts with the key and what follows is nothing, digits, or a single letter (`JOC`, `JOC1`, `JOCL` match `JOC`; `JOCELYN` and `xJOC` do not).
  - **WIND** = matches `JOC` or `JOE`.
  - **HEAR** = matches `JOA` or `JOB` (for contrast only).
  - **The steering target** = the normalised type is exactly `DNA02`, the turning descending neuron stage 4a's chase already drives.
  - Reported, never a row, because their names in this release are unchecked: `PFL3`, `HDELTAC`, `WPN`.
- **The measures**, as 24.2 fixed them: **D1(g→G)** is g's own synapses onto G's cells; **D2(g→G)** is the two-step sum Σ over every cell x that g reaches of w(g→x) × w(x→G) / in(x), where in(x) is x's whole input in the release; the sign of each middle cell comes from `consensus_nt` (E for acetylcholine, I for GABA and glutamate, O for the rest).
- **The wind sense (17b), fixed now.** The walker is given **two numbers and nothing else**: the deflection of the left antenna and of the right. Each is `cos(wind angle − antenna angle) × speed`, with the two antennae at **±45°** from the fly's heading, plus Gaussian noise of **σ = 0.2 × speed** on each, from the run's own seed. The estimate is the angle those two numbers imply. **The true wind angle is never passed into the walker**, and the gate must show that it is not: in a made-up world where the true wind is turned 180° with the two deflections held, the walker must behave the same.
  - σ = 0.2 is **a model's choice, not a measurement**. A second value, σ = 0.4, is run and **reported**, never scored.
- **The papers' reading is bounded now, to four items and nothing else:**
  1. which JO subgroups a paper calls wind-sensitive (any spelling);
  2. what a walking fly does with wind while it has an odour and after it loses it;
  3. any number a paper gives for how well a fly, or a model, recovers wind direction;
  4. the cells a paper names between the antenna and the walking command.
  Each item is recorded in the note **with its file and page**. Nothing else from the four files enters this stage, and nothing of them is read before this section is committed.
- **If NAMED misses**, 17b's wind sense is built from the papers' account instead of the release's cells, and the note says so plainly; ESTIMATE and FINDS stand either way, with the forecasts written below. No row is re-forecast after any of it is read.
- **The files the build will write:** `vendor/male-cns/wind-outputs.json` (the extract, committed unread), `brain/flyDay-stage17.fetch.json` (its record), `brain/flyWindAnt.mjs` (this registration as code), `tools/maleCnsWindExtract.py`, `tools/flyWindAntFetch.mjs`, `tools/flyDayStage17Agg.mjs` (the one reader), `tools/ship/flyWindAnt-selfcheck.mjs` (the gate) and `tools/flyWindAntSweep.mjs` (its sabotage sweep). 17b adds `brain/flyWindWalk.mjs`, `tools/flyWindWalkRun.mjs`, `tools/flyDayStage17bAgg.mjs` and their gate and sweep.

### 30.3 Rows

Each row is weighed once, in the read that can weigh it. **A row that needs a group the release does not name is NOT WEIGHED** (29.3's rule), and nothing is read at all if FETCH misses.

| row | the question | it comes when | half |
|---|---|---|---|
| **FETCH** | is the file the one the fetch wrote, from the release's own tables? | every integrity check holds (the three tables are PROVENANCE's, the row count is 25,568,639, the file is this section's, the extract ran twice and gave the same file but for `fetchedAt`, and the file read is the record's first run) | 17a |
| **NAMED** | does the release name the wind JO cells? | at least one WIND cell on each side, by 30.2's rule | 17a |
| **SIDES** | are there as many on one side as the other? | the smaller side's count is at least 80% of the larger's | 17a |
| **WIND-2** | does the wind reach the steering cell through something, rather than itself? | onto DNa02, D2 > D1 | 17a |
| **SPLIT** | are the wind cells a different set from the hearing cells, and closer to steering? | no body is in both WIND and HEAR, **and** WIND's D2 onto DNa02 is at least HEAR's | 17a |
| **ESTIMATE** | can two bent antennae say where the wind comes from? | the mean absolute error of the estimate over the registered trials is **at most 30°** | 17b |
| **FINDS** | does the walker still find the source without being told the wind? | it reaches the source in **at least two thirds** as many of the same seeded trials as the walker that is handed the wind | 17b |
| **PAPER-JO** | is my memory of the wind subgroups right? | a paper names JO-C and/or JO-E as wind-sensitive. NOT WEIGHED if no paper names any wind-sensitive subgroup | papers |
| **PAPER-WALK** | is my memory of the behaviour right? | a paper reports upwind turning while the odour is on and casting or across-wind turning after it stops. NOT WEIGHED if no paper reports what a walking fly does in wind | papers |

### 30.4 Forecasts (written now, before any code for this and before any page is read)

| row | forecast | why that number |
|---|---|---|
| FETCH | **0.90** | 16's fetch of the same tables held all eighteen checks, and the extract is the same shape; the download may have to be repeated |
| NAMED | **0.70** | the release names JO-A, so it names JO subgroups; whether it carries C and E is unchecked, and the release's own naming may use one word for all of them |
| SIDES | **0.80** | 16's TTMn and PSI were L 1 + R 1, and 12a's JO-A was near-even; a sense organ's cells are counted on both sides |
| WIND-2 | **0.80** | a sensory neuron reaching a descending neuron directly would be a surprise; 16's DLM-2 was the same shape and would have come |
| SPLIT | **0.65** | the first half is near-certain if both are named; the second is a real claim and could fail either way -- the ear's own route to the Giant Fiber is short (24.8), and hearing may sit no further from steering than wind does |
| ESTIMATE | **0.70** | two cosines at ±45° determine the angle, so the bar is really about the noise: σ = 0.2 is a sixth of the full swing, and 30° is generous |
| FINDS | **0.65** | the walk is a surge-and-cast that leans on the wind at every step; a noisy estimate should cost it something, and two thirds is a low bar, but the plume is a real one and the walker is not robust |
| PAPER-JO | **0.70** | this is a memory test: the subgroup letters are the part I am least sure of |
| PAPER-WALK | **0.85** | upwind-then-cast is the oldest result in this field as I recall it |

**Two scores, kept apart.** The release and model rows carry one Brier score, in the read that weighs them; the two paper rows carry their own. Neither is mixed into the other, and a paper row is never used to excuse a model row.

### 30.5 The build (after this commit), the fetch, the read, the cost

1. This section is committed **before any of stage 17's code**, and before any page of the four papers is read. The module carries this commit's id as `registeredAt`.
2. **17a's build**: the extract, the module, the fetch tool, the reader, the gate and the sweep. The gate runs on a made-up world only; every mutant must be red before the release is touched.
3. **17a's fetch**: all three tables checked by sha256, the extract run twice, the file and its record committed **unread**.
4. **17a's one read**: the reader, run once, its Brier over the rows it can weigh.
5. **The papers, read once**, for 30.2's four items only, each recorded with its file and page, and the paper Brier.
6. **17b's build**: the wind sense, the two walks on the same seeds, its gate and sweep; the run committed unread; one read with its own score.
7. **The cost**: the extract is three streamed passes over 25.6 million rows, about the same as 16's (3 s a run); the download, if scratch has been cleared, is about 560 MB; 17b's two walks are 11a's walker twice over, on the plume copy in `vendor/plume/`.

### 30.6 NOT CHECKED (planned)

- **The electrical half again**: the release counts chemical synapses only. A small count onto or out of the wind cells says nothing about gap junctions.
- **The JO cells' tuning**: no connectome says what deflection a cell answers to. 30.2's cosine and its σ are a model, and the stage's ESTIMATE row is a test of that model, not of the fly.
- **Whether the release's wind cells are the fly's wind cells**: a name match is not a function.
- **The middle cells**: WPN, hΔC and PFL3 are reported if the release names them, and nothing is claimed about them.
- **One plume, one release, one animal**: the deposit of 11a, the male CNS v1.0, no female and no second lab.
- **The papers are four files**: what they say is not what every lab finds, and two of them were asked for about learning.
- **Nothing on the page changes in 17a**; the day's acts are untouched until 17b.

### 30.7 THE PAPERS, READ ONCE (2026-12-25, after the registration at dcfc7fdcb; Keith: "read papers and build 17a")

**The order was changed, and nothing else was.** 30.5 put the papers at step 5, after 17a's build and read; Keith asked for them first. **30.2's rules and 30.4's forecasts are untouched**, and both were committed at dcfc7fdcb before any page was opened. The text was pulled out with `pdftotext -layout` into a directory of its own and read there; the PDFs themselves are untouched, and their hashes are 29 lines of `vendor/papers-stage17/PROVENANCE.md`.

**What the four files are**, from their own first pages:

1. `41467_2022_Article_32247.pdf` -- Matheson AMM, Lanz AJ, Medina AM, Licata AM, Currier TA, Syed MH, Nagel KI (2022), "**A neural circuit for wind-guided olfactory navigation**", *Nature Communications*, doi 10.1038/s41467-022-32247-7. 21 pages, CC-BY 4.0 (its own licence line, p21).
2. `41467_2024_Article_46225.pdf` -- "**Addendum: A neural circuit for wind-guided olfactory navigation**", *Nat Commun* (2024) 15:1903, doi 10.1038/s41467-024-46225-8. 1 page, CC-BY 4.0 (p1).
3. `elife-85756-v3.pdf` -- Aso Y, Yamada D, Bushey D, Hibbard KL, Sammons M, Otsuna H, Shuai Y, Hige T (2023), "**Neural circuit mechanisms for transforming learned olfactory valences into wind-oriented movement**", *eLife* 12:e85756. 32 pages, Creative Commons Attribution License (p1).
4. `elife-85756-figures-v3.pdf` -- the same article's figures and figure supplements. 27 pages; its own text carries no licence line.

**Said first: my memory of what these were was partly wrong, in the stage's favour.** 30.1 recorded, before reading, that "the eLife pair was asked for about **learning**, not wind". It is about both: its title ends "**into wind-oriented movement**", and its screen names a cluster it calls **UpWiNs** -- "a cluster of neurons postsynaptic to the mushroom body output neurons (MBONs) that can trigger robust upwind steering" (p1). The caution was right to write; it fell the lucky way.

**Item 1 -- which JO subgroups a paper calls wind-sensitive. NONE OF THE FOUR NAMES ONE.**
- Aso p18: "Airflow is detected by displacement of aristae and the Johnston organ sensory neurons (Kamikouchi et al., 2006; Yorozu et al., 2009), and left-right asymmetry is computed by the downstream neurons to represent wind direction in the central complex (Matheson et al., 2022; Okubo et al., 2020; Suver et al., 2019)."
- Aso p13-14 ablate "the right side or both sides of aristae", calling the arista "the wind-sensing organ in Drosophila (Yorozu et al., 2009)", and report that bilateral ablation "impaired" the response while UpWiN activation "still initiated turning".
- **Matheson's text never writes "JO" at all**; its wind pathway starts downstream of the antenna.
**PAPER-JO is NOT WEIGHED** by 30.3's own rule, and **my memory of JO-C and JO-E is untested by these files.** 17a's NAMED row is unaffected: it asks what the release names, not what a paper names.

**Item 2 -- what a walking fly does with wind during odour and after it stops. BOTH PAPERS REPORT IT.**
- Aso p18: "Both flying and walking flies turn upwind and increase locomotion speed when they encounter an attractive odor (Álvarez-Salvado et al., 2018; Steck et al., 2012; van Breugel and Dickinson, 2014)."
- Matheson measures exactly two things (p2): **upwind velocity** in the "0-5 s after stimulus ON", and **curvature** (angular over forward velocity) in the "0-2 s after stimulus OFF", which the paper calls "**OFF search**". p3: silencing the olfactory receptor neurons "abolished both upwind and search responses to odor", and the two come apart -- odour without wind gives "OFF search without upwind orientation".
- Matheson p11 fixes the behavioural window for upwind: "probability of orienting upwind (**±10°**)".
**PAPER-WALK CAME**, with one qualification said plainly: **neither paper uses the word "casting"**. What a walking fly does here after the odour stops is turn more sharply in place -- a local search -- which 30.3's row allows as "casting or across-wind turning after it stops". The crosswind casting of flying flies (van Breugel and Dickinson 2014) is cited by both, not measured in either.

**Item 3 -- any number for how well wind direction is recovered. NO ACCURACY FIGURE IN ANY OF THEM.** What there is:
- Matheson p8: "wind-sensitive PFNs (PFNa, PFNp, and PFNm, tuned to **45° left and right** respectively)"; p9: "45° ipsilateral".
- Matheson p5 and p12: classifiers trained on the wind pathway's responses (PFNa, or "the difference between left and right LNa neurons") can "decode if wind was presented from the left, right, or center relative to the fly" significantly better than shuffled labels, while classifiers trained on mushroom-body and lateral-horn responses "performed no better than shuffled controls". **No percentage is given**, only the comparison against shuffled labels.
- p11's ±10° upwind window, above.
**So 30.3's ESTIMATE bar (a mean error of at most 30°) has no published counterpart in these files to be measured against.** It stays a test of this tree's own model, as 30.6 said before the reading.

**Item 4 -- the cells between the antenna and the walking command.** The chain these papers draw, in their words:
**aristae and Johnston's organ** (Aso p18) → "left-right asymmetry is computed by the downstream neurons" (Aso p18) → the lateral accessory lobe "via **LNa** neurons" (Matheson p3) → the columnar **PFNs**, which "provide wind direction input to the FB" (p2), tuned ±45° (p8) → **fan-shaped body local neurons** that combine wind with odour, the odour arriving through **FB5AB**, "the only FB input that receives at least one direct synaptic input from each of the MBON lines with wind navigation phenotypes" (p5) → **PFL3**, whose "heading representation … is shifted by −90° for right PFL3s and +90° for left PFL3s. This allows PFL3 neurons to determine whether a left or right turn will bring the fly in line with the heading specified by the hΔC bump" (p9). Aso adds **UpWiNs**, downstream of the mushroom body, for the learned side (p1).

**The addendum cuts against the 2022 paper's own headline cell, and stage 17 must carry it.** Its single page says the Gal4 line **VT062617**, which the 2022 article took to label **hΔC**, "additionally or perhaps predominantly labels a different fan-shaped body interneuron type known as **hΔK**", so "the sensory responses (Figure 5E-I) and behavioral effects (Figure 6) that we described in the original Article may arise from hΔK rather than hΔC interneurons"; and hΔK, unlike hΔC, does "not receive direct projections from these two neuron types" (FB5AB and PFNa), "although they do receive indirect inputs from them". The connectome half of the 2022 paper (hΔC receiving PFNa and FB5AB) stands; the **recordings and the behaviour** may belong to another cell.

**What this changes in stage 17: nothing in the rules, two things in the reading.**
- **A tension, named before 17a is built:** 30.2 fixed the steering target as **DNa02**, the turning descending neuron this tree already drives in the chase (stage 4a). These papers put **PFL3** at the walking command instead, closer to the fan-shaped body. 30.2 already lists PFL3 as a **reported** group, so 17a's read will report the wind cells' reach onto PFL3, and PFL3's own reach onto DNa02, beside the WIND-2 row. **The row stands exactly as registered**, and if it misses because DNa02 is the wrong target, that is what it will say.
- **A coincidence, said as one:** 30.2 put this tree's two antennae at **±45°** from the heading, chosen and committed before any page was read; Matheson p8 reports the wind-sensitive PFNs tuned to 45° left and right. **They are not the same quantity** -- an antenna's axis is not a neuron's preferred wind direction -- and nothing was changed to match.

**THE PAPER BRIER: 0.0225 over one row** (computed; PAPER-WALK 0.85 → 1, PAPER-JO not weighed). It is kept apart from the release and model rows, as 30.4 fixed.

**The PDFs stay out of the tree.** All four carry Creative Commons Attribution licences, read in the files themselves, so they could be committed with credit; this repository holds no PDF at all and its history is already 1.1 GB, so they stay in scratch with their hashes recorded. Keith holds the originals.

**NOT CHECKED in this reading:** everything outside 30.2's four items -- the papers' figures, statistics, methods and model equations; Aso's learning results (section 27's business, not this stage's); the UpWiNs' own cell types in any connectome; and Hamid et al. 2024, the paper the addendum rests on, which is not in hand.

### 30.8 17a BUILT (2026-12-25, after 30.7; nothing fetched and nothing read; Keith: "read papers and build 17a")

**Written, in this order, with the gate green before anything was fetched:**

| file | lines | what it is |
| --- | --- | --- |
| `tools/maleCnsWindExtract.py` | 173 | the extract: two streamed passes over the 25,568,639-row weights table -- the first over rows **out of** the named cells, the second over rows **into** every cell they reach and into the ends -- writing `vendor/male-cns/wind-outputs.json`. Eleven STOPs (exit 2, writing nothing). It prints counts and no weight. |
| `brain/flyWindAnt.mjs` | 218 | section 30's fixed choices, the normal form and the match rule, the measures, the four rows, the readings, the Brier score and FETCH's 19 checks. |
| `tools/flyWindAntFetch.mjs` | 71 | the fetch: hashes the three tables against `PROVENANCE.md`, runs the extract **twice**, compares the two but for `fetchedAt`, then writes the file and the record `brain/flyDay-stage17.fetch.json`. |
| `tools/flyDayStage17Agg.mjs` | 87 | the one reader: FETCH first; if it misses, nothing is read and the score is FETCH's term alone. |
| `tools/ship/flyWindAnt-selfcheck.mjs` | 522 | the pure gate: **193 checks**, every cell, type, count and synapse in it made up, the three tables' sha256 aside (it reads `PROVENANCE.md`, and nothing else of `vendor/male-cns`). Sections 10 and 11 write made-up Feather tables with pyarrow and run the extract itself, STOPs and all. |
| `tools/flyWindAntSweep.mjs` | 205 mutants | the sabotage sweep: each mutant one exact text replacement, each must turn the gate red. |

**The 24 note-reading gates were run after this was written: 24 of 24 pass**, the same counts as before but for the new one (193).


**The one departure from 30.2, said plainly: a fourth reported group.** 30.2 registered `PFL3`, `hDeltaC` and `WPN` as reported-only. The build adds **`hDeltaK`**, because 30.7 read the 2024 addendum saying the line the 2022 article took for hΔC "additionally or perhaps predominantly labels" hΔK -- so reporting hΔC alone would report the cell the addendum doubts. It is a **reported group, never a row**: it changes no row, no bound, no forecast and no Brier term. The module keeps the three and the one apart (`reportedRegistered`, `reportedAdded`, with the reason in `reportedAddedWhy`), and the reader prints each reported group marked `30.2` or `added after 30.7`, so no later reading can mistake the fourth for a registered choice.

**Two things the build found in 30.2's own rules. Neither was changed.**

- **SPLIT's first half cannot fail with these keys.** The row asks for "no body in both groups AND wind's two-step sum at least hearing's". A normalised name cannot start with both `JOC`/`JOE` and `JOA`/`JOB`, so with 30.2's keys no body can be in both groups, and the first half is satisfied by the rule rather than by the data. The row therefore rests on its second half. It is **left exactly as registered** -- the forecast 0.65 stands and the term is scored as written -- and the gate still tests the first half on a made-up file where one body is put in both lists.
- **The one-letter rule reaches further than a side suffix.** `JOC` matches `JOC`, `JOC1` and `JOCL`; it is the third form that lets a side letter through (`JO-C L`), which is what it was for. The same rule means the key `JO` alone would match every `JO-x` type -- the gate checks exactly that, on made-up cells -- but no key used here is `JO`.

**The sweep found 29 holes in the gate, and they are closed.** The first round turned **176 of 205 mutants red and 29 GREEN** -- sabotage the gate could not see. Each was a check that was too loose, not a fault in the stage's own code: the groups' order and the `top` of 20 were never asserted; `matchesKey`'s empty-key guard, `groupsOf`'s direction and the input-not-a-number fallback had no case that could tell them apart; the made-up world had no cell whose soma side and root side differ, no type with an underscore (`WP_N`), none that merely holds `JOC` inside it (`xJO-C`), none with the key and two letters (`JO-Cab`), and no JO type with two cells on one side -- so eight of the extract's own rules were untested; the readings' own answers, the Brier where FETCH missed with rows in hand, the reader's group lines and its missed-FETCH score were printed but never read; and seven FETCH checks had no spoil that could isolate them (a hash wrong in the file *and* the record, a key spelled another way, neither run's canonical hash, a last row to a cell that is no end, the count of wind cells, a hearing type missing from the JO types, the same body twice in a list). The gate grew from 172 checks to **193**, with six cells added to the made-up world, and **every mutant was then run again from scratch in four fresh copies of the engine: 205 of 205 red, 0 green, 0 stalled** (two rounds, about 13 minutes each).

**The gate was run before any mutant and is green: 193 of 193.** Three faults it caught in the building, all mine: FETCH walked `WIND.tables` with `Object.keys`, which includes the release bucket's `url`, and threw on `url.sha256`; the extract read transmitters only for the cells the groups reach, leaving the named cells' own `consensus_nt` null; and the reader printed the release's whole row count where it meant the rows this run read.

**NOT CHECKED at this point:** nothing is fetched -- the three tables are not re-hashed here (the fetch does that), no release weight, cell or type has been read, and no row has a value. The four rows are read **once**, after the fetch is committed unread, as 30.5 fixed.

### 30.9 17a READ ONCE (2026-12-25, after the fetch was committed unread at 86b79b548)

**Said first, before any number of it.** Two things were seen before the read: **the fetch tool's own printed line** (it prints counts and no weight, as 30.2 fixed) -- 49 wind cells, 47 hearing, 0 in both, 1,802 cells reached, 2 target cells, 75 reported cells, 34 JO types, of 25,568,639 rows read twice -- and, in the same output, that the three tables matched `PROVENANCE.md` by sha256 and that the two extract runs agreed but for `fetchedAt`. **The reader was then run twice, on the same file, and this is said plainly:** the first run's output was piped through `head` and the pipeline killed it at line 43 of 47 (SIGPIPE), so it was run again whole. The reader is pure and takes the file and the record as text; the second run's first 43 lines are **identical** to the first's (checked by `diff`), and the four lines that were lost are reported items, not rows.

**FETCH (integrity) HOLDS: 19 of 19.** The three tables are the release's by sha256, the weights' row count is the release's, the file carries this section's keys (`JO-C`, `JO-E` onto `DNa02`) and reported groups in order, the record is `fly-day-stage17` section 30, the two runs' canonical hashes agree while their raw hashes differ (the shape 29.9 corrected FETCH to expect), the file read is the one the record names and the first run's, every named cell's type matches its group's key, every target cell's type is exactly `DNa02`, every row a middle sends lands on an end, every middle takes at least one synapse from a group, the lists are sorted, and the counts are the file's own lists.

| row | forecast | result | the numbers the read stands on |
| --- | --- | --- | --- |
| **FETCH** | 0.90 | **HELD** | 19 of 19 checks |
| **NAMED** | 0.70 | **CAME** | 49 wind cells, **L 29 + R 20**; 47 hearing cells, L 35 + R 12; 0 in both |
| **SIDES** | 0.80 | **DID NOT COME** | the smaller side is **69.0%** of the larger (20 of 29); the bound was 80% |
| **WIND-2** | 0.80 | **CAME** | onto `DNa02`: two-step **D2 12.444** against the direct **D1 0.000** |
| **SPLIT** | 0.65 | **CAME** | 0 cells in both groups; wind's D2 **12.444** against hearing's **6.664** |

**BRIER: 0.1805 over five terms** (the reader's own figure; (0.01 + 0.09 + 0.64 + 0.04 + 0.1225) / 5 = 0.1805, computed). Nothing was NOT WEIGHED: every group the four rows need is named. 17b's two rows (ESTIMATE, FINDS) are not in it, and the papers' Brier (0.0225, 30.7) is kept apart, as 30.4 fixed.

**What the registered match rule actually caught (computed from the read's own list of 34 JO types).** The annotations hold **672 JO cells in 34 types**. 30.2's rule -- the key, the key and digits, or the key and **one** letter -- matched:

- **WIND, 49 cells in 2 types:** `JO-CL` 19 (L 13 + R 6) and `JO-CM` 30 (L 16 + R 14).
- **HEAR, 47 cells in 6 types:** `JO-A1` 8, `JO-A2` 13, `JO-A3` 2, `JO-A4` 3, `JO-B2` 9, `JO-B3` 12.
- **In no group, 576 cells in 26 types** -- among them **every single JO-E name**: `JO-ED1` 18, `JO-ED2_a` 38, `JO-ED2_b` 21, `JO-ED2_c` 14, `JO-EV1` 50, `JO-EV2` 36, `JO-EV3` 45, `JO-EV4` 1, `JO-EV5` 23, `JO-EV6` 21 -- **267 cells in 10 types, none matched**, because each carries two or more characters after `JOE`. The same rule also left out `JO-CA1` 10 and `JO-CA2` 9, and the subtyped hearing names `JO-B1_a/b/c` and `JO-B4_a/b`, and the 139 cells whose type ends in `-unclear`.

**That is a fact about the rule meeting this release's names, and the rule is not changed here.** It was fixed at dcfc7fdcb before any name was looked up; this read is the first sight of the names. NAMED came on its own terms -- wind cells are named on both sides -- but it came on **49 of the 335 cells whose type name begins with JO-C or JO-E**, and on no JO-E cell at all. Any later stage that wants the JO-E cells must say so in its own registration; 17b's wind sense does not use them (it is built from two antennal deflections, 30.2).

**Three more things the read says, none of them a row.**

- **The wind cells make no direct chemical synapse onto `DNa02` at all: D1 is 0.000.** WIND-2 came, but it came against zero, which is weaker than a contest between two positive numbers. The two-step sum is 12.444 (L 8.888, R 3.556) carried by **70 cells**, and by the middle cell's transmitter it is E 10.819, I 1.625, O 0.000 -- mostly excitatory.
- **The hearing cells reach `DNa02` too**, with a two-step sum of 6.664 through 43 cells. SPLIT came because wind's sum is the larger, not because hearing's is nothing.
- **PFL3 is a large direct input to `DNa02`, and the wind cells barely reach it.** Among the target's own largest input types: `PFL3` **380** synapses onto 10360 and **356** onto 523769 (beside `AN03A008` 717/741, `PS049` 528/492, `PS059` 522/476). But from the wind cells, PFL3's two-step sum is **0.003** (hDeltaK 0.002, hDeltaC 0.000). So 30.7's papers put the command at a cell this release shows wired straight into `DNa02`, while the two-step route from these 49 wind cells to PFL3 is nothing. **`WPN` is NOT NAMED in this release** -- no type matches it.
- The cells carrying the wind onto the target are the mechanosensory ones one would hope for by name: `DNg29` (609 synapses from the wind cells), `DNp33` 455, `WED203` 433 (the wedge), `DNg99` 424, `DNp73` 409, `SAD112_a/b/c`, `AMMC028` (the antennal mechanosensory and motor centre), `CB3320`. By type, the largest are `CB3320` 709 over 6 cells, `DNg29` 690 over 2, `AMMC028` 545 over 4, `WED203` 521 over 2, `DNp33` 516 over 2.

**NOT CHECKED in this read.** Whether any of these cells answers to wind (the release carries no physiology, and a name match is not a function); the electrical synapses, which these tables do not count; the 576 JO cells in no group; every row of 17b (ESTIMATE, FINDS), which needs the walk; whether `JO-CL`/`JO-CM` are the same cells the papers call JO-C; and the sides' labels themselves, which are the release's `somaSide`, else `rootSide`.

### 30.10 17b: what 30.2 left open, fixed now (2026-12-25, before any line of 17b's code and before any walk is run; Keith: "Build 17b")

30.2 fixed the wind sense itself -- two antennae at **±45°** from the heading, each deflection `cos(wind − antenna) × speed`, Gaussian noise of **σ = 0.2 × speed** on each from the run's own seed, the true wind angle never passed into the walker -- and 30.3 fixed the two rows (**ESTIMATE**: the mean absolute error at most 30°; **FINDS**: at least two thirds as many successes as the told-wind walker on the same seeds). It did not say which trials, where the error is measured, or where the noise draws come from. **Those are fixed here, before the code exists, and they are build choices, not new rows: no row, bound or forecast changes.**

- **The trials are 11a's own.** The registered set is **11a's 2,000 FULL trials from seed 770000001** (`flyPlume.PLUME.seed0`, `trials`, `cond: "FULL"`), each walked to sample **2700** (3 minutes at 15 Hz, 11a's `scoreAt`), on the measured plume in `vendor/plume/`. Each seed is walked **twice**: once by 11a's own walker with the published wind table (**told**), once with the wind sense in its place (**sensed**). The build's try-out uses 11a's try-out seeds (870000001) and is reported as a try-out, never scored.
- **The error is measured at every sample of the sensed walk**, up to 2700: the true wind's bearing in the fly's frame is `180 − heading` in the published model's own frame (its table makes upwind heading 180°), and the error is the smallest angle between that and the estimate. ESTIMATE is the **mean over every sample of every registered trial** (computed, reported with its spread).
- **The noise draws come from a second stream of the trial's own seed**: `fixedMath.streamOf(seed + 17000000)`, two Gaussian draws a sample, the left antenna's first. A second stream, because drawing from the walker's own stream would move the model's draws and the two walks would no longer be the same walk. **With σ = 0 the sensed walk is the told walk step for step**, and the gate checks exactly that.
- **The speed is the model's own wind speed, 1** (`ws` is 1 in the plume, as 11a's port records at line 236), so σ = 0.2 × 1 = 0.2, and the second, reported value is 0.4.
- **The estimate.** With `θ` the wind's bearing in the fly's frame, the two deflections are `dL = cos(θ − 45°)` and `dR = cos(θ + 45°)`, so `dL + dR = √2 cos θ` and `dL − dR = √2 sin θ`, and the estimate is `θ̂ = atan2(dL − dR, dL + dR)`, with the sensed wind speed `√(dL² + dR²)` reported beside it. The cosines use 19.2's fixed kernels; **`atan2` is the one piece of new arithmetic that is not 19.2's**, and it is used because 11a's ban on `Math.sin`/`cos`/`round` is there to keep the MATLAB port bit-exact, which this estimate is not part of. The estimate enters the walker only through 11a's own wind table, which rounds to a whole degree, so a last-bit difference in `atan2` changes nothing but at a rounding boundary.
- **The wind term the walker uses is 11a's own table, fed the heading the antennae imply**: `windAt(180 − θ̂)`, the same `D[round(mod(h, 359)) + 1]` lookup lines 236 to 240 make. The walker is handed **a function of the two deflections and nothing else**.
- **One change to a registered module, said plainly.** `brain/flyPlume.mjs` gains an optional `windOf` hook to `runTrial` (default `null`, which keeps the published table) and exports `windAt`. **Nothing else of 11a changes**, and 11a's own gate -- which checks the port against the Octave reference run in `brain/flyPlume-octave-ref.json` -- is run again to show the default path did not move. Every earlier run of 11a, 11b, 13 and 15 used the default path and is unaffected.
- **What is reported, never scored:** the σ = 0.4 pair of rows, the error's spread and its worst case, the sensed wind speed, the successes of each walk, and how far each walk ended from the source.

### 30.11 17b BUILT (2026-12-25, after 30.10 was committed at 01c9bb5c9 and before any registered walk; Keith: "Build 17b")

**Said first: what is known before the registered run.**

- **A try-out was read.** On 11a's first 20 try-out seeds (870000001 on), the mean error was 9.28° at σ = 0.2 and 19.71° at 0.4. The told walker found the source in 12 of 20, the sensed one in 12 at σ = 0.2 and in 14 at 0.4. None of it is scored. Later the finished runner was tried on 200 try-out seeds; the reader refused that file, and its sensed walks were not read.
- **The told half is already known.** 11b walked the same 2,000 seeds, told, in the same copy of the plume, and 20.8 read them: 1,239 found the source by 3 minutes. So **FINDS asks for 826 sensed successes** (computed).
- **ESTIMATE cannot fail unless the code is wrong, and I should have seen that when I registered it.** The two antennae stand at right angles, so equal noise on each is the same in every direction. The estimate's error then depends on σ alone: not on the heading, the plume or the walk. Integrated, the mean error is **9.28° at σ = 0.2**, with a root mean square of 11.72°, and 19.72° at 0.4 (computed). The bound is 30°. The row tests the code, not whether the sense is a good one.
- **FINDS is likely to come too.** An error that size weakens the walker's wind terms by the mean cosine of the error, which is 2% at σ = 0.2 and 10% at 0.4 (computed).
- No row, bound or forecast changes for any of this. It is written here so that two rows that come are not taken for more than they are.

**Where the build is not what was registered.**

1. **The walker is handed a function of the two deflections and of how many whole turns the fly has made.** 30.2 said "two numbers and nothing else", and 30.10 said `windAt(180 − θ̂)`. 30.10 also asked that with σ = 0 the sensed walk be the told walk step for step, and both cannot hold. The published table is looked up mod 359, so each whole turn moves the look-up by one degree, and two deflections cannot say how often a fly has gone round. With 30.10's own formula and σ = 0, **none of 200 try-out walks is the told walk**: 75% of the look-ups land on another entry of the table, whose value differs by 0.17 at most. With the turns, **all 200 are, in each of 3.78 million values** (computed). I kept the step-for-step rule, because it is what makes the two walks comparable. Within a turn the heading changes nothing, and the true wind is not in it; the gate checks both.
2. **Stage 13 does not use 11a's walker.** 30.10 named it among the stages that do. Only 11a, 11b, 15a and 15b do.

**The first form of this build was wrong, though its gate and sweep were clean.** It had 190 checks, and all 189 of its mutants were red after a first round had found 19 holes. Then I read the gate over before committing. Nothing of that form was committed.

- **The registered test could not fail.** The check named "the true wind never reaches it" compared a call with itself. It is now the test 30.2 describes: a walk's deflections are recorded, the true wind is turned 180° with those deflections held, and the walk must be the same in every sample, while every error the scorer sees becomes 180° less the old one. It holds on 8 seeds in the gate, and on 200 try-out seeds over all 2,700 samples in the real copy of the plume.
- **The reader took its expectations from the file it was checking.** A run of 16 trials passed all nine shape checks. The trials, the samples and the σ values now come from the registration.
- **Smaller faults:** the error's spread, which 30.10 lists as reported, was not kept; the runner's list of files left out the runner itself, and was hashed after the walks instead of before.

| file | what it is |
|---|---|
| `brain/flyWindWalk.mjs` | 190 lines, pure: the constants, the two deflections, the estimate, the one number the walker is handed, the told and the sensed walk, the counts, the two rows, the Brier and the run file's shape |
| `tools/flyWindWalkRun.mjs` | 82 lines: walks each seed told and then sensed at each σ, and writes the file raw, with no row, mean or verdict. It never writes over a file |
| `tools/flyDayStage17bAgg.mjs` | 90 lines, **the one reader**: nine shape checks, and if one misses nothing else is read or scored. New since 30.10: each told walk must have found the source at the same sample as 11b's walk of that seed, or missed it as 11b's did |
| `tools/ship/flyWindWalk-selfcheck.mjs` | 291 lines, **192 checks** in 13 sections, all green. It reads no plume and no run: the plume is 11a's synthetic one, and every run file is made up |
| `tools/flyWindWalkSweep.mjs` | 626 lines, **387 mutants**, all red |
| `brain/flyPlume.mjs` | 30.10's one change, 6 lines in and 3 out: `runTrial` takes `windOf`, and `windAt` is exported |

**The sweep, written again with the code.** Its first round had 385 mutants: 378 red and **7 green**. One of the seven was the reader's old fault again: it could still take the walks' length from the file, and the made-up file meant to catch that did not agree with itself. The gate went from 184 to 192 checks, two mutants were added, and **all 387 were run again in four new copies of the engine: 387 red, 0 green, 0 stalled.** Six of them are leaks, a walker quietly handed the true wind. One of the six cannot be seen while the wind blows from 180°, as it does in every registered walk; only the turned wind shows it.

**11a's walker did not move.** Its own gate is green at 128 of 128. 11b's committed run was walked again with the changed file: its 10,000 trials came out the same to the last digit, and so did every sample of its 100 kept walks. Five committed run files record the module's old hash (11b's two, 15a's one, 15b's two), so their readers will now report that it changed; they do not refuse for it.

**Added at the build, reported and never scored:** how the two walks of each seed ended together (both found it, only one, neither), and the difference between them, paired by seed, with its 95% interval.

**NOT CHECKED**

- **Whether a fly senses wind like this.** The ±45°, the cosine and σ are a model's choices (30.2). None was measured, and 17a's wind cells are not in this walker.
- **A harder sense.** The noise is fresh at every sample and has no lasting bias, lag or adaptation. The wind blows from one direction at one speed, so this fly never has to notice that it changed.
- **The whole recording:** the walks are in the 3.5 MB copy only (20.8 compared the two).
- **The page:** 17b is not on it, and no act of the day uses it.

### 30.12 17b READ ONCE (2026-12-25, after the run was committed unread at 333e86e7b)

**The read:** `node tools/flyDayStage17bAgg.mjs`, run once on `brain/flyDay-stage17b.run.json` (933,167 bytes, sha256 09b97ff1…). All nine shape checks hold. The told walks are 11b's: all 2,000 found the source at the sample 11b's did, or missed it as 11b's did.

| row | result | forecast | term |
|---|---|---|---|
| **ESTIMATE** | **CAME.** The mean error is 9.27° over 5,400,000 samples; the bound is 30° | 0.70 | 0.0900 |
| **FINDS** | **CAME.** The sensed walker found the source in **1,201 of 2,000** trials and the told walker in **1,239**; the bound is 826 | 0.65 | 0.1225 |

**BRIER: 0.1063 over the two rows.** All seven of stage 17's release and model rows, 17a's five and these two, score 0.1593 (computed).

**What it says**

- **A fly that works the wind out from two noisy antennae finds the source about as often as a fly that is told the wind.** It found it 38 times fewer in 2,000, which is 1.90 points fewer (95% interval −4.30 to 0.50). This many flies cannot tell that from no difference.
- **Twice the noise costs little more.** At σ = 0.4, reported and never scored, the mean error is 19.71° and the sensed walker found the source 1,195 times.
- **The noise changes which flies find the source more than how many.** On 598 of the 2,000 seeds, 30%, only one of the two walks found it: the told one on 318, the sensed one on 280 (computed).
- **Why so little is lost is an inference, not a result.** The noise is fresh at every sample, 15 times a second, so its errors may largely average out along the walk.

**What it does not say**

- **ESTIMATE was settled by arithmetic before the run** (30.11 worked out 9.28°). It shows that the code does what was meant, and nothing about flies.
- **FINDS had a wide bound.** The sensed walker passed it by 375 (computed). The stage has not found how poor a wind sense this walker can live with.

**Reported, never scored** (the wind's own speed is 1):

| | σ = 0.2 | σ = 0.4 |
|---|---|---|
| the error: mean, root mean square, worst | 9.275°, 11.715°, 84.55° | 19.713°, 26.232°, 179.98° |
| the sensed wind speed, on average | 1.0202 | 1.0845 |
| found by both walks, the told only, the sensed only, neither | 921, 318, 280, 481 | 906, 333, 289, 472 |
| the sensed less the told, paired by seed | −38 (−1.90 points, −4.30 to 0.50) | −44 (−2.20 points, −4.64 to 0.24) |
| distance from the source at the end, on average (the told walk: 14.48 cm) | 14.70 cm | 14.73 cm |

The model walks on after it finds the source, so the last line is where the walk ended, not how close it came.

**The run:** node v22.24.0, 9.7 s. The load average was 2.25 before it and 2.06 after, left by the note gates; no other program was using more than 5% of a core when it started. Nothing in the walk reads a clock.

**To read it again later:** the reader refuses the file once any of the 39 files it records has changed. Check out 333e86e7b and run it there.

**NOT CHECKED**

- 30.11's list stands: whether a fly senses wind like this, a sense with a lasting bias or a lag, a wind that shifts, the whole recording, and the page.
- **One draw of the noise a seed at each σ:** another noise stream would give another count, and the interval above covers that only as chance between seeds.
- **The cells:** nothing here ties 17a's 49 wind cells to this sense. 17a read the wiring and 17b tried the idea, and neither tests the other.

**Stage 17 is closed:** the papers in 30.7, the wiring in 30.9, the walk here.

## 31. STAGE 19 REGISTRATION: sugar, bitter and the proboscis on the male's wiring (2026-12-25, written after 17b's read (30.12) and before any code for it; not one taste cell of the male has been looked up; Keith: "Register stage 19")

**Stage 19 is the backlog's** (`brain/BACKLOG_2026-12-24_FLY_DAY.md`, "past stage 15", written 2026-12-24 as an idea with no forecast), "taste and feeding": "Shiu et al. (Nature 2024, from memory) ran the LIF model this tree runs (`brain/lifShiuWgsl.mjs`) on the FlyWire brain and found sugar-sensing neurons drive the proboscis motor neuron MN9 and bitter ones hold it back. The same test on the male CNS would test the model on a second animal's wiring."

**The row left something out: the female's half is done.** Rounds H142 to H168 (`brain/HEAD_TO_HEAD.md`, 2026-12-17 and 18) ran the published test in this tree, on FlyWire's brain, which is a female's. Nobody here has run it on the male.

**The question:** with the same model, the same constants and the same drive, do the male's sugar cells drive his MN9, and do his bitter cells hold it back? One number has to be settled first. The two connectomes do not count synapses alike, so the stage needs a value for one of his synapses, and 31.2 sets it by a rule that never looks at taste.

- **19a, the cells:** does the release name them, what is the scale, and does the wiring point the right way?
- **19b, the run:** the model on his brain, beside hers.
- **Not registered here:** the meal in the day and on the page. It waits for 19b's read, and needs its own section.

### 31.1 What was read or seen before this registration (said first)

- **The published test on the female, from the earlier rounds.**
  - On the model's present rule (Brian2's, H166), Shiu's 20 sugar cells at 150 Hz drive the two MN9 cells at 57.7 Hz (left) and 77.2 Hz (right).
  - On the older rule only (H146): bitter alone gave 0.0 Hz, sugar with bitter 0.10 times sugar alone, and water 6.9 Hz, which missed its bar of 20.
  - Silencing the CB0553 pair cut MN9 by 74.5%, with the sugar at 100 Hz (H154, re-graded in H166).
  - The twelve LB3b cells on her right side tip her whole brain into runaway firing (H162, H163), and they do it in Shiu's own Brian2 code too (H164).
- **Her arms again, run for this registration** in scratch and not committed: Shiu's v783 files (by hash), this tree's own reader and stepper. The runner gave H166's ten trials to the spike, so it is the same model. LB3c is the type her table calls plain "sugar"; LB1a to LB1d are the four it calls "bitter".

  | arm, each driven cell at 150 Hz | cells | seeds | left MN9 | right MN9 | MN9's rate | spikes a trial |
  |---|---|---|---|---|---|---|
  | Shiu's 20 sugar cells | 20 | 10 | 57.7 | 77.2 | 67.5 Hz | 12,848 |
  | **sugar: LB3c, both sides** | 32 | 5 | 50.6 | 71.8 | 61.2 Hz | 15,493 |
  | LB3c, left only | 20 | 5 | 48.0 | 77.6 | 62.8 Hz | 11,959 |
  | LB3c, right only | 12 | 5 | 9.4 | 6.4 | 7.9 Hz | 3,050 |
  | **bitter: LB1a to LB1d, both sides** | 42 | 5 | 0.0 | 0.0 | 0.0 Hz | 9,250 |
  | **sugar with bitter** | 74 | 5 | 0.0 | 3.0 | 1.5 Hz | 17,499 |
  | **sugar, the CB0553 pair silenced** | 32 | 5 | 0.2 | 2.4 | 1.3 Hz | 11,870 |
  | water: LB3a, both sides | 30 | 5 | 0.0 | 0.2 | 0.1 Hz | 6,575 |
  | Shiu's 20 bitter cells | 20 | 5 | 0.0 | 0.0 | 0.0 Hz | 4,316 |
  | Shiu's sugar and bitter lists together | 40 | 5 | 14.2 | 3.6 | 8.9 Hz | 12,904 |

- **How far off the synapse weight can be** (LB3c on both sides; 3 seeds each, ×1 has 5):

  | weight | ×0.5 | ×0.6 | ×0.65 | ×0.7 | ×0.75 | ×1 | ×1.25 | ×1.5 | ×1.6 | ×1.7 | ×1.8 | ×1.9 | ×2 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | MN9, Hz | 0.0 | 1.3 | 5.3 | 15.7 | 32.5 | 61.2 | 76.2 | 77.5 | 81.2 | 80.7 | 77.8 | 47.0 | 21.3 |
  | spikes a trial | 6,129 | 6,709 | 7,057 | 7,686 | 8,986 | 15,493 | 19,312 | 22,327 | 22,952 | 24,679 | 72,505 | 493,492 | 858,732 |

  - Below about ×0.7 MN9 goes quiet, and from about ×1.9 her whole brain runs away. **So a wrong scale alone could decide this stage, either way.**
- **Her wiring.** LB3c makes no synapse on MN9 or on the CB0553 pair. By 31.2's signed two-step sum, sugar's wiring comes to +24.1 synapses' worth onto the pair, bitter's to −9.1 and water's to +1.6. CB0553 gives MN9 7.8% of its input synapses, the most of any exciting central type.
- **Shiu's lists and her types do not match everywhere.** Of the 20 sugar cells, 9 are LB3c, 5 LB3d, 4 LB4b and 2 LB3b, all on the left. Seven of the 18 water cells are LB3c as well.
- **Of the male, no cell.** What has been seen is the annotation table's column names, how many bodies each `superclass` has (211,577 bodies: 44,877 with none, and 20,429 of the nerve cord alone), and one total: PROVENANCE's 124,039,080 synapses are 744.1 a classed body, against her 393.1 a neuron, 1.89 times (computed).
- **Three of his circuits already in this tree were set beside hers**, to judge the scale:
  - the mushroom body's twelve largest pathways: 2.31 times her synapses together, 0.85 to 3.71 times one by one;
  - all input to the two Giant Fibers: 3.88 times;
  - the LC10a tracking circuit's main steps: 1.25 (AOTU025 onto DNa02) to 6.05 (LC10a onto LC10a).
- **A warning from the ear** (section 23): 22 of his 50 JO-A cells have no output synapse in this release. Some of his taste cells may be blank in the same way.
- **Not opened:** his taste cells, his MN9 and his relay, by any name, class, subclass or receptor value. The only cells of his whose names have been read are the ones in the earlier stages' circuits. A search of this branch, main and the other fly branch found no earlier look.
- **From memory, not read for this:** Shiu et al. 2024, and Tastekin et al. 2026, whose taste types and sub-classes her table carries. No paper was opened.
- **No code for this exists.**

### 31.2 Fixed choices (before any of it is read)

- **The name rule.** A name is normalised: upper-cased, with spaces, hyphens and underscores dropped. A body **is T** when its `type` or its `flywireType` is exactly T and the other column does not name a different type of this list: LB1A to LB1E, LB2A to LB2C, LB3A to LB3D, LB4A, LB4B, MN9 or CB0701 (two names for one cell), CB0553. A body whose two columns name two different types of the list is a CLASH: left out, counted and printed.
- **The groups.**
  - **SUGAR** = LB3c. **BITTER** = LB1a, LB1b, LB1c and LB1d.
  - **MN9** = the bodies of superclass `cb_motor` that are MN9 or CB0701.
  - **RELAY** = CB0553. If neither column names it, RELAY is the `cb_intrinsic` type with the most exciting synapses onto the two MN9 cells. That rule picks CB0553 in the female. The note will say which way it was found.
  - Reported, never a row: LB3a (water), LB3b, LB3d and LB4b.
  - A taste cell's side is its `rootSide`, any other cell's its `somaSide` (12a's rule).
- **Why types, and not Shiu's list.** The list is 20 ids on one side of one animal, so a second animal needs a rule. LB3c drives her MN9 about as well as the list does (61.2 against 67.5 Hz), and it leaves out LB3b, which tips her into runaway.
- **His brain.** Every body with a superclass, except those whose superclass starts with `vnc_` (cells of the nerve cord alone): 146,271 bodies by 31.1's counts, against her 138,639. The edges are the significant-only weights between them. An edge is negative when its source's `consensus_nt` is GABA or glutamate, and positive otherwise (22.2's rule, and Shiu's).
- **The scale, k.** One number, worked out by the extract, fixed before any run and never tuned.
  - Take each type name (her table's `cell_type`, or `hemibrain_type` where that is empty) that she has in central-brain cells only, on both sides, with a mean of at least 100 input synapses a cell. That is 6,418 names, after leaving out 130 that are several names joined by commas.
  - Keep those he has on both sides too, a body counting as T when either of his two name columns is T as written. For each, r is his mean input synapses a cell over hers, each in that animal's own graph.
  - **k is the median of r.** CB0553 is left out. The taste cells and MN9 are not central types, so they are out already.
  - One of his synapses then weighs 0.275 / k mV. The drive's kick stays 0.275 × 250 = 68.75 mV, so his driven cells fire as hers do.
  - With fewer than 500 such types there is no scale, and SCALE is NOT WEIGHED.
  - How good the rule is: her right side over her left, by the same rule, gives 1.10 where 1 would be exact (quartiles 0.96 to 1.27).
- **The two-step sum**, 24.2's D2 with its signs kept: the sum over every cell x of w(g → x) × w(x → G) / in(x), each w signed by its source, with in(x) all of x's input synapses in that animal's graph.
- **The model.** `brain/lifShiuWgsl.mjs`'s `stepCpuActive` on its default rule (Brian2's, H168) and its constants, only `w_syn` scaled as above. A trial is 1 s from rest, 10,000 steps of 0.1 ms. Each driven cell gets 150 Hz, as in H142 and H146. **MN9's rate** is the mean of the two MN9 cells over an arm's seeds.
- **The arms.**
  - The four main arms, his and hers, seeds 0 to 9: sugar; bitter; sugar with bitter; sugar with RELAY silenced. Every SUGAR or BITTER body in the graph is driven, on both sides, blank or not. RELAY silenced means every RELAY body.
  - His sugar arm unscaled (k = 1), seeds 0 to 4.
  - Reported, never a row, seeds 0 to 4: his sugar cells on the left only, and on the right only; water; LB3b; sugar at 50, 100 and 200 Hz; sugar at ×0.5, ×0.75, ×1.25, ×1.5 and ×2 of the scaled weight; sugar, and sugar with bitter, on his whole nervous system (every body with a superclass, 166,700).
  - **The check, not a row:** her arm with Shiu's 20 cells must give H166's ten trials to the spike, or nothing of 19b is read.
- **The bars are the earlier rounds'** where there is one: 20 Hz (H142), 2 Hz and 0.8 times (H146), and runaway at 5 times the sugar arm's spikes a trial (H162; here the female's sugar arm, about 77,000). SAME-PAIR's half and LIKE-HERS's "half to twice" are new.
- **Reported by 19a, never a row:** for each taste type, in both animals, its cells on each side, how many have no output, its output a cell, its transmitters, the release's own class, subclass and receptor labels, and its two-step sums onto RELAY and MN9; k's quartiles and number of types; k over all classes, and over the types that SUGAR or BITTER cells synapse on; his right side over his left; RELAY's share of MN9's input; the clashes.
- **What may still change, and when.** If NAMED misses, or there is no scale, 19b waits for an amendment that settles only that, written after 19a's read and before any run. The bars, the arms and the forecasts do not move either way.
- **The files the build will write:** `tools/maleCnsTasteExtract.py`, `brain/flyTaste.mjs` (this registration as code), `tools/flyTasteFetch.mjs`, `tools/flyTasteRun.mjs`, `tools/flyDayStage19aAgg.mjs` and `tools/flyDayStage19bAgg.mjs` (the two readers), `tools/ship/flyTaste-selfcheck.mjs` (the gate) and `tools/flyTasteSweep.mjs` (its sabotage sweep). The data: `vendor/male-cns/taste-circuit.json`, `brain/flyDay-stage19.fetch.json` and `brain/flyDay-stage19.run.json`.
- **FlyWire's data stays out of the repo** (`brain/FLYSIM_REVIEW.md`): the files here hold only his cells, type names and computed numbers of hers. Cite Shiu et al. 2024, Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026 and Tastekin et al. 2026.

### 31.3 Rows

Each row is weighed once, in the read that can weigh it. **A row that needs a group the release does not name is NOT WEIGHED**, and nothing is read at all if FETCH misses.

| row | the question | it comes when | half |
|---|---|---|---|
| **FETCH** | is the file the one the fetch wrote, from the release's own tables? | every integrity check holds: his three tables are PROVENANCE's with 25,568,639 weight rows, her three files are at their pins, the extract ran twice and gave the same file but for `fetchedAt`, and the file read is the record's | 19a |
| **NAMED** | does the release name the sugar, bitter and MN9 cells? | at least 3 SUGAR and 3 BITTER cells on each side, and exactly one MN9 on each side | 19a |
| **SCALE** | is one of his synapses worth about half of one of hers? | k is between 1.5 and 3.0 | 19a |
| **PATH-SUGAR** | does the sugar cells' wiring push the relay? | SUGAR's two-step sum onto RELAY is above 0 | 19a |
| **PATH-BITTER** | does the bitter cells' wiring hold it back? | BITTER's two-step sum onto RELAY is below 0 | 19a |
| **CALM** | does his brain stay out of runaway at this scale? | each of his four main arms fires at most 5 times the spikes a trial of her sugar arm | 19b |
| **DRIVES** | do his sugar cells drive the proboscis motor neuron? | MN9's rate in the sugar arm is at least 20 Hz, and that arm is calm | 19b |
| **LIKE-HERS** | as hard as hers do? | that rate is between half and twice hers in the same arm, and that arm is calm | 19b |
| **SILENT** | do his bitter cells alone leave it silent? | MN9's rate in the bitter arm is under 2 Hz | 19b |
| **HOLDS** | do his bitter cells hold sugar back? | sugar with bitter gives at most 0.8 times the sugar arm's rate. NOT WEIGHED if DRIVES misses | 19b |
| **SAME-PAIR** | does the drive go through the same pair? | with RELAY silenced the rate is at most half the sugar arm's. NOT WEIGHED if DRIVES misses | 19b |
| **RAW** | did he need a scale at all? | unscaled, his sugar arm fires more than 5 times the spikes a trial of her sugar arm | 19b |

**What the read can say.**

- **DRIVES, SILENT and HOLDS all come:** the published result holds on a second animal's wiring, with one number set by a rule that never looked at taste.
- **DRIVES misses while CALM comes:** at this scale the model does not carry sugar to his MN9. The reported scales show how far off it was. They do not rescue the row.
- **CALM misses:** at this scale the model tips over on his brain, and the arms that ran away say nothing about taste.
- **None of it is a test of a fly.** It asks whether two animals' wiring gives one model the same answer.

### 31.4 Forecasts (written now, before any code for this and before any of his taste cells is looked at)

| row | forecast | why that number |
|---|---|---|
| FETCH | **0.93** | 16's and 17's fetches of the same tables held every check. This one adds her files, which are here and match their pins |
| NAMED | **0.78** | the two tables are made to be matched (his has a `flywireType` column), so the taste types should be in it. MN9 is the weaker half: her own table calls it CB0701, not MN9. A name can also be missing outright: 17a's rule found no JO-E cell |
| SCALE | **0.80** | 1.89 by totals and 2.31 in the mushroom body. Below 1.5 is the likelier miss: some steps between central cells run low (MBON onto MBON 1.31, AOTU025 onto DNa02 1.25) |
| PATH-SUGAR | **0.88** | +24.1 in the female, far from 0 |
| PATH-BITTER | **0.80** | −9.1 in the female. Nearer to 0, and one wrong transmitter on a strong middle cell could turn it |
| CALM | **0.72** | she stays calm up to ×1.8, but one number cannot fit every circuit: his counts run from 0.85 to 6 times hers, so some loops stay stronger than hers after scaling |
| DRIVES | **0.50** | it needs the calm, and the weight right to within about ×0.7 to ×1.8 on this one path. Blank taste cells would halve the drive, and her twelve right-side cells alone gave only 7.9 Hz |
| LIKE-HERS | **0.38** | DRIVES with a higher floor, about 30 Hz. The ceiling hardly matters: her rate flattens near 80 Hz as the weight rises, well under twice 61 |
| SILENT | **0.88** | not one spike in any of her bitter arms. A runaway in his is the main way to miss |
| HOLDS | **0.90** | 0.02 times in the female by these types, 0.13 by Shiu's lists |
| SAME-PAIR | **0.75** | the cut was 98% by these types and 74.5% by Shiu's cells at 100 Hz. His sugar may lean on another cell |
| RAW | **0.60** | her brain tips over between ×1.8 and ×1.9, and his k is likely to be near that |

**Two Brier scores, kept apart:** 19a's five rows at its read, 19b's seven at its own. A row that is NOT WEIGHED enters neither.

### 31.5 The build (after this commit), the fetch, the runs, the reads, the cost

1. This section is committed **before any of stage 19's code**. The module carries this commit's id as `registeredAt`.
2. **The build**, both halves at once: the extract, the module, the fetch tool, the runner, the two readers, the gate and the sweep. The gate runs on made-up brains only, and every mutant must be red before the release is touched.
3. **19a's fetch:** the tables checked by sha256, the extract run twice, the file and its record committed **unread**. His brain's graph is too big for the repo: it is cached outside it, and its sha256 goes in the record.
4. **19a's one read.** If NAMED comes and there is a scale, 19b follows with no further choice to make.
5. **19b's run**, committed **unread**, with nothing else running and the load written down before and after. Then its one read.
6. **The cost:** the release's tables and her files are on this machine already, about 560 MB and 136 MB. 19b is 115 trials of his and 50 of hers; at her 6.15 core-seconds a trial that is about 4 minutes on four cores (computed), and longer if an arm runs away.

### 31.6 NOT CHECKED (planned)

- **The scale is a rule, not a measurement.** One number stands for his whole brain. k over the types next to the taste cells is reported, and sets nothing.
- **Who calls a cell "sugar" or "bitter":** the annotators, by type. How they decided is not checked here, and Shiu's own lists disagree with the types in places (31.1).
- **Male or merely different:** one male and one female, imaged and segmented by different methods. A difference could be the sex, the animal or the method, and this stage cannot tell which.
- **Electrical synapses, neuromodulators and hunger:** none is in the model.
- **The transmitters** are the release's predictions, and a wrong sign on one strong cell could turn a row.
- **Cord synapses:** neurons that cross the neck keep the synapses they make on each other in the cord, which her brain does not have. The whole-nervous-system arms are the only look at that.
- **Water** is reported, not weighed: the model misses it in the female.
- **Nothing on the page changes.**

### 31.7 BUILT (2026-12-26, after the registration at 364441271 and before the release was opened for this stage; Keith: "start stage 19 in 2 hours")

**Said first: what is known before the fetch.**

- **Of him, still nothing.** The gate and its sweep run on two invented animals. No taste cell, MN9 or CB0553 of the release has been looked up, by name, class, subclass or receptor.
- **Her half came out again.** From her three files the extract gives 31.1's numbers: 138,639 neurons and 15,091,983 connections; sugar +24.06 and bitter −9.06 onto the relay; the relay 7.85% of MN9's input; CB0553 as the wiring rule's pick; and right over left 1.10 (0.96 to 1.27). Its count of types for the scale is 6,417, not 6,418, because 31.1's count still held CB0553, which 31.2 leaves out.
- **A rehearsal was run on her brain in his place, and its results were read.** I wrote her wiring as his three tables, with every synapse count doubled and 1,000 invented cord cells added, and took it through the fetch, the run and the checks at full size. There the right answers are known, and all of them came:
  - the two extracts were the same, k was 2.0000 over 6,417 types, and the two sums were doubled;
  - all 165 trials ran in 386 s, with a peak of 1.13 GB. Each of his four main arms gave **the same counts as hers in every one of its ten trials**, with twice the synapses at half the weight. His sugar arm on the whole nervous system gave MN9 the same counts as on the brain. Her arm with Shiu's 20 cells gave H166's ten trials to the spike;
  - every check held but the four that only the release's own tables can pass.

  It shows that the code gives the right answer where that answer is known, and nothing about him. The files were deleted. The code changed in small ways after it, as the sweep asked. The gate covers those changes; the rehearsal was not repeated.
- **So her registered arms have been seen, seeds 0 to 9:**

  | arm | MN9 | spikes a trial |
  |---|---|---|
  | sugar | 62.2 Hz (left 51.9, right 72.4) | 15,491 |
  | bitter | 0.0 Hz | 9,249 |
  | sugar with bitter | 0.8 Hz | 17,444 |
  | sugar, the relay silenced | 1.4 Hz | 11,860 |
  | Shiu's 20 cells | 67.5 Hz | 12,848 |

  The bars that hang on her sugar arm are therefore known before his run: 77,453 spikes a trial for CALM and RAW, and 31.1 to 124.3 Hz for LIKE-HERS. The other arms, run on her brain at 5 seeds, repeated 31.1's picture: at twice the weight 27.7 Hz with 784,133 spikes a trial, a runaway, and her LB3b cells 9.3 Hz with 449,938.
- No row, bound or forecast changes for any of this.

**What 31.2 left open, settled in the code before his cells are looked at**

1. **NAMED counts only bodies of his brain**, because only those can be driven. A named body with no superclass or a `vnc_` one, and an MN9 that is not a `cb_motor` cell, is left out and listed with the reason.
2. **The file lists what the release calls its taste cells, whatever that is:** every body whose name holds one of the list's names or starts with LB and a digit, or whose class or subclass speaks of taste. It is reported and never a row. If NAMED misses, it says what was there instead.
3. **If the relay must be found by its wiring,** its type is read from the `type` column, a tie goes to the first name in the alphabet, and a cell the list already names stays what it is.
4. **"The types that SUGAR or BITTER cells synapse on"** are those touched in either animal. "k over all classes" is the same rule without its central-only condition. His right side over his left is over the types that count for k; hers is over all of hers that could have counted.
5. **Every in(x) is the brain's own.** The whole nervous system is used by its two reported arms and by no sum.
6. **Every type's ratio is in the file,** so the read works the median out again instead of trusting it.
7. **The runner has no try-out mode.** It takes no choice of arm, seed or scale, and it will not start if 19a's file is not whole, if NAMED missed or if there is no scale.
8. **Spike times are not kept.** Each trial keeps MN9's two counts, all the spikes, and how many cells fired.

| file | what it is |
|---|---|
| `brain/flyTaste.mjs` | 338 lines, pure: this registration as code, the name rule, the arms, one trial, the graph's form, the rows, the Brier scores, and the checks of the fetch and of the run |
| `tools/maleCnsTasteExtract.py` | 269 lines: the cells, his graph, the two-step sums and the scale. It holds no rule of its own; the module hands it 31.2's |
| `tools/flyTasteFetch.mjs` | 84 lines: checks the six files' hashes, runs the extract twice, compares, and writes the file and its record. It never writes over a file |
| `tools/flyTasteRun.mjs` | 121 lines: the 165 trials on worker threads that share the three nets. It writes the run raw, with no rate, row or verdict |
| `tools/flyDayStage19aAgg.mjs`, `tools/flyDayStage19bAgg.mjs` | 56 and 48 lines, **the two readers**: the checks first, and if one misses nothing else is read |
| `tools/ship/flyTaste-selfcheck.mjs` | 557 lines, **128 checks** in 12 sections, all green in about 9 s. The last three sections need Python with numpy and pyarrow; without them they are skipped, and the gate says so |
| `tools/flyTasteSweep.mjs` | 445 lines, **781 mutants**, all red |

**The gate's animals** are small (his has 1,094 classed bodies), with every synapse written in the gate and the sums worked by hand beside them. The extract's file is compared with the one worked there, number by number, and his graph byte for byte. One trial of each of the 24 arms is compared, spike for spike, with this tree's plain stepper on nets the gate builds itself.

**The sweep.** Its first round had 785 mutants: 762 red and **23 green**. Four of the 23 were nothing to catch: two changes no run could see, and two conditions the code did not need, which are gone. The other 19 were holes in the gate. The one that mattered most let a net keep edges to cells outside it, and the invented net had no such edge; his brain has many, wherever a neuron goes down the neck. The gate was changed for all 19, and all 781 mutants left were run again in four new copies of the engine: 779 red, **2 green**. Both let her relay count toward the scale, and both got through because of a cell I had added after the first round: a third relay cell with no input, which pulled the relay's mean under the floor and so left it out for the wrong reason. The cell was given inputs, and **all 781 were run a third time in four more new copies: 781 of 781 red.**

**A fault the rehearsal found.** The runner hashes every module it imports. 11b's way of listing them stumbles on the parquet reader's files, which have no semicolons: it reads on into a comment and asks for a file that is not there. This runner has a list of its own. 11b's is unchanged, because its committed runs were made with it.

**NOT CHECKED**

- 31.6's list stands.
- **Names the rule cannot see.** If the release writes several types in one name, or calls a taste cell something the list does not have, the rule leaves it out. Item 2's list is the only place that would show.
- **The rehearsal's male was her,** so it could not show how his tables differ from hers in anything but size and one doubled count.
- **Python's half off this machine:** the extract was run with Python 3.13.18, numpy 2.5.3 and pyarrow 27.0.0 only.

### 31.8 THE READ OF 19a (2026-12-26, once, after the fetch was committed unread at a4fe5bd56): every row came

**The read:** `node tools/flyDayStage19aAgg.mjs` on `vendor/male-cns/taste-circuit.json` (264,601 bytes, sha256 `1f1db2333d7339fc…`). The extract had run twice (13.0 and 13.3 s) and given one file and one graph.

| row | result | forecast | term |
|---|---|---|---|
| FETCH | **CAME**: all 18 checks hold | 0.93 | 0.0049 |
| NAMED | **CAME**: sugar 12 left and 11 right, bitter 19 and 19, MN9 one a side | 0.78 | 0.0484 |
| SCALE | **CAME**: k = 1.7462 over 5,372 types, the middle half 1.40 to 2.23 | 0.80 | 0.0400 |
| PATH-SUGAR | **CAME**: +45.2 synapses' worth onto the relay (hers +24.1) | 0.88 | 0.0144 |
| PATH-BITTER | **CAME**: −29.6 (hers −9.1) | 0.80 | 0.0400 |

**BRIER, 19a: 0.0295 over 5.**

**What it says**

- **The release names every cell the stage needs.** The relay came by its name: the release's `type` for the pair is GNG108, and its `flywireType` is CB0553. There is no clash, no named cell was left out, and no taste cell is blank: the ear's warning (31.1) did not repeat here.
- **One of his synapses is worth 0.573 of hers.** The other cuts agree: 1.754 over every class, and 1.719 over the 250 types that the sugar and bitter cells synapse on.
- **The wiring points the way it does in her.** At the scale, sugar's push onto the relay is 25.9 against her 24.1, almost the same. Bitter's hold is 16.9 against her 9.1, 1.87 times as strong (computed).

**What it does not say:** that any cell fires. A sum over two steps knows nothing of thresholds. That is 19b's question.

**Reported, never scored**

| type | her table calls it | his cells, left + right | hers | his synapses out a cell | hers | his sum onto the relay | at the scale | hers |
|---|---|---|---|---|---|---|---|---|
| LB1a | bitter | 6 + 5 | 8 + 8 | 314 | 98 | −4.8 | −2.7 | −2.5 |
| LB1b | bitter | 3 + 3 | 3 + 4 | 908 | 347 | −3.9 | −2.2 | −2.1 |
| LB1c | bitter | 9 + 7 | 5 + 6 | 817 | 226 | −19.3 | −11.1 | −2.7 |
| LB1d | bitter | 1 + 4 | 5 + 3 | 293 | 136 | −1.6 | −0.9 | −1.7 |
| LB1e | glutamate | 11 + 8 | 11 + 12 | 371 | 274 | −3.5 | −2.0 | −6.1 |
| LB2a | aversive (putative) | 2 + 2 | 2 + 2 | 484 | 322 | 0.0 | 0.0 | −0.2 |
| LB2b | aversive (putative) | 1 + 2 | 2 + 2 | 683 | 422 | 0.0 | 0.0 | +0.1 |
| LB2c | aversive (putative) | 3 + 3 | 3 + 4 | 496 | 321 | +0.1 | 0.0 | 0.0 |
| LB3a | water | 9 + 8 | 15 + 15 | 273 | 132 | +4.2 | +2.4 | +1.6 |
| LB3b | sugar / low salt | 5 + 6 | 13 + 12 | 356 | 148 | +5.2 | +3.0 | +3.9 |
| LB3c | **sugar** | 12 + 11 | 20 + 12 | 480 | 252 | +45.2 | +25.9 | +24.1 |
| LB3d | high salt / heavy metal | 11 + 15 | 15 + 14 | 381 | 241 | +35.7 | +20.4 | +17.0 |
| LB4a | attractive (putative) | 2 + 2 | 2 + 2 | 538 | 434 | +0.1 | 0.0 | 0.0 |
| LB4b | attractive (putative) | 4 + 4 | 4 + 6 | 339 | 247 | +2.0 | +1.2 | +2.8 |

- **He has fewer of the driven cells:** 23 sugar cells against 32, 38 bitter against 42, 17 water against 30, 11 LB3b against 25. The release gives them no taste of its own: its `subclass` says where the bristle is, and its receptor column is empty for all of them.
- **The relay is not his MN9's strongest input.** It gives 5.8% of that input (381 synapses) against 7.8% (900) in her, and is third in his list where it is first in hers. By the wiring rule alone the relay would have been another cell.
- His right side over his left is 1.06; hers is 1.10.

**Seen after the read, and before any run** (from the committed file, his graph, the release's annotations and her files; none of it is a row)

- **The same cells excite MN9 most in both animals.** A descending type, DNge062, comes first in each (556 synapses on his two cells, 1,209 on hers). The next four are the same central types under other names: GNG108 is CB0553, GNG120 is CB0493, GNG117 is CB0216 and GNG234 is CB0893.
- **His right MN9 is a poor reconstruction.** The release marks it "RT Hard to trace". It has 556 input synapses where the left one has 6,012, from the same kinds of cells in small numbers. Hers have 5,886 and 5,579. Six more of his brain's 107 motor neurons carry that mark. NAMED only asks that the cell be there, and it is.
- **So the last step is thin, on the left as well.** At the scale, the relay's synapses on his two MN9 cells come to 218 against her 900, about a quarter. On the left cell alone they come to 203 against 473, 0.43 of hers (computed).
- **This points against DRIVES.** MN9's rate is the mean of the two cells, so if the right one stays silent the left one has to reach 40 Hz alone. The bars, the arms and the forecasts stay as they are: DRIVES keeps its 0.50, which was written before any of this was known.

**One addition, made here, before any run: THE LEFT CELL ALONE.** It is not a row, it has no forecast, and it enters no score. A miss that comes from a broken cell should be told apart from one that comes from the wiring. So the read of 19b will also set his left MN9 beside her left MN9 in the same arms, by the same bars: at least 20 Hz; half to twice hers; under 2 Hz for bitter alone; at most 0.8 times with bitter added; at most half with the relay silenced. The reader prints each side of every arm already, so no code changes for it.

**To read it again later:** the file does not change after a4fe5bd56, and the same command reads it.

**NOT CHECKED**

- 31.6's and 31.7's lists stand.
- **Why the right MN9 is so small.** The mark is the release's own; the images were not looked at.
- **Whether the taste names are right.** They are the release's, matched to hers by its authors. His `flywireType` often holds a wider name (LB3 for all of LB3a to LB3d; LB1a and LB1d together), so the finer split rests on his `type` column alone.

### 31.9 THE READ OF 19b (2026-12-26, once, after the run was committed unread at 94d7eba05): sugar drives his MN9 through the same relay, and bitter tips the model over on his brain

**The read:** `node tools/flyDayStage19bAgg.mjs` on `brain/flyDay-stage19.run.json` (24,559 bytes, sha256 `715d7243057296e7…`). All 8 checks hold. Her arm with Shiu's 20 cells is H166's ten trials to the spike.

| row | result | forecast | term |
|---|---|---|---|
| CALM | **MISSED**: 16,953 spikes a trial with sugar and 15,147 with the relay silenced, but **221,377** with bitter and **148,468** with both. The bar was 77,453 | 0.72 | 0.5184 |
| DRIVES | **CAME**: MN9 at 30.35 Hz (left 60.7, right 0.0). The bar was 20 | 0.50 | 0.2500 |
| LIKE-HERS | **MISSED**: his 30.35 Hz against her 62.15. Half of hers is 31.08 | 0.38 | 0.1444 |
| SILENT | **CAME**: 0.0 Hz, in an arm that ran away | 0.88 | 0.0144 |
| HOLDS | **CAME**: 0.0 Hz with bitter added, in an arm that ran away | 0.90 | 0.0100 |
| SAME-PAIR | **CAME**: 4.35 Hz with the relay silenced, 0.143 times | 0.75 | 0.0625 |
| RAW | **CAME**: with every synapse at her weight, 1,096,425 spikes a trial | 0.60 | 0.1600 |

**BRIER, 19b: 0.1657 over 7.** 19a's 0.0295 over 5 stays apart from it, as registered.

**What it says, by 31.3**

- **Sugar drives the proboscis motor neuron on his wiring too, and through the same relay pair.** Both arms that show it stayed under the bar. The one number that was set came from a rule that never looked at taste.
- **Whether bitter holds it back cannot be said.** SILENT and HOLDS came by their numbers, but both of their arms ran away, and 31.3 fixed before the run that such arms say nothing about taste.
- **So one half of the published result shows on a second animal's wiring, and the other half is open.**
- **He did need a scale.** At her weight a synapse, his sugar arm fires 71 times the spikes of hers.

**The left cell alone** (31.8's addition, fixed before the run; it scores nothing)

| arm | his left MN9 | her left MN9 | by the rows' bars |
|---|---|---|---|
| sugar | 60.7 Hz | 51.9 Hz | over 20 Hz, and 1.17 times hers |
| bitter | 0.0 Hz | 0.0 Hz | under 2 Hz, but the arm ran away |
| sugar with bitter | 0.0 Hz | 0.0 Hz | at most 0.8 times, but the arm ran away |
| sugar, the relay silenced | 8.7 Hz | 0.1 Hz | 0.143 times, under a half |

His right MN9, the one marked hard to trace, did not fire once at the rule's scale. That is why LIKE-HERS missed, by 0.7 Hz: the rate is the mean of both cells. The row stays missed.

**Seen in the single trials, after the read** (the same file; not registered, scores nothing)

- **Bitter seems to hold sugar back where the brain stayed calm.** Of the ten trials with sugar and bitter, five stayed calm (31,036 to 31,846 spikes) and five ran away (157,861 to 398,162). MN9 fired in none of the ten. The same sugar drive alone gives his left cell 52 to 70 spikes. These trials were sorted after the fact, so this is a hint, and it needs a run of its own.
- **Bitter alone went over the bar in 8 trials of ten.**
- **Sugar alone is close to the edge as well.** In one trial of ten (seed 6) 7,222 cells had fired by the end, where the other nine had 507 to 546. Its 53,323 spikes are under the bar, perhaps only because the second was over. The same seed did it with the relay silenced.
- **His window is narrow.** With sugar alone, MN9 is all but silent at ×0.75 of the rule's weight (0.2 Hz), and at ×1.25 his brain runs away (599,893 spikes a trial). Hers works from ×0.75 to ×1.8 (31.1). Those two weights are a k of 2.33 and of 1.40, and the middle half of the types' ratios runs from 1.40 to 2.23 (computed). So a k from either end of that middle half would most likely have missed DRIVES (an inference: of the weights in between, only the rule's own was run).

**Reported, never scored.** Every arm; the last column is how many trials went over the bar.

| his arms, then hers | trials | left MN9 | right MN9 | MN9's rate | spikes a trial | ran away |
|---|---|---|---|---|---|---|
| **sugar** | 10 | 60.7 | 0.0 | 30.4 Hz | 16,953 | 0 |
| **bitter** | 10 | 0.0 | 0.0 | 0.0 Hz | 221,377 | 8 |
| **sugar with bitter** | 10 | 0.0 | 0.0 | 0.0 Hz | 148,468 | 5 |
| **sugar, the relay silenced** | 10 | 8.7 | 0.0 | 4.3 Hz | 15,147 | 0 |
| sugar, every synapse at her weight | 5 | 146.0 | 28.0 | 87.0 Hz | 1,096,425 | 5 |
| sugar, left cells only | 5 | 1.2 | 0.0 | 0.6 Hz | 4,194 | 0 |
| sugar, right cells only | 5 | 26.6 | 0.0 | 13.3 Hz | 5,913 | 0 |
| water (LB3a) | 5 | 0.0 | 0.0 | 0.0 Hz | 3,517 | 0 |
| LB3b | 5 | 0.0 | 0.0 | 0.0 Hz | 2,562 | 0 |
| sugar at 50 Hz | 5 | 0.6 | 0.0 | 0.3 Hz | 2,980 | 0 |
| sugar at 100 Hz | 5 | 29.6 | 0.0 | 14.8 Hz | 7,738 | 0 |
| sugar at 200 Hz | 5 | 74.8 | 0.0 | 37.4 Hz | 362,940 | 5 |
| sugar, weight ×0.5 | 5 | 0.0 | 0.0 | 0.0 Hz | 4,524 | 0 |
| sugar, weight ×0.75 | 5 | 0.4 | 0.0 | 0.2 Hz | 6,506 | 0 |
| sugar, weight ×1.25 | 5 | 87.8 | 0.6 | 44.2 Hz | 599,893 | 5 |
| sugar, weight ×1.5 | 5 | 115.2 | 7.8 | 61.5 Hz | 902,768 | 5 |
| sugar, weight ×2 | 5 | 180.8 | 47.0 | 113.9 Hz | 1,278,420 | 5 |
| sugar, whole nervous system | 5 | 63.4 | 0.0 | 31.7 Hz | 15,982 | 0 |
| sugar with bitter, whole nervous system | 5 | 0.0 | 0.0 | 0.0 Hz | 168,666 | 3 |
| **hers: sugar** | 10 | 51.9 | 72.4 | 62.2 Hz | 15,491 | 0 |
| **hers: bitter** | 10 | 0.0 | 0.0 | 0.0 Hz | 9,249 | 0 |
| **hers: sugar with bitter** | 10 | 0.0 | 1.6 | 0.8 Hz | 17,444 | 0 |
| **hers: sugar, the relay silenced** | 10 | 0.1 | 2.6 | 1.4 Hz | 11,860 | 0 |
| hers: Shiu's 20 cells | 10 | 57.7 | 77.2 | 67.5 Hz | 12,848 | 0 |

- **He needs both sides of his sugar cells:** left alone gives 0.6 Hz and right alone 13.3, against 30.4 together. In her the left cells alone were enough (62.8 Hz, 31.1).
- **LB3b tips her brain over (H162) but leaves his calm,** and water leaves his MN9 silent, as it does hers.
- **The nerve cord changes little:** on his whole nervous system sugar gives 31.7 Hz and stays calm, and with bitter added it runs away there too.

**The run:** 165 trials in 722 s on 4 workers, node v22.24.0, load 0.50 before and 3.85 after, nothing else running. 31.5 reckoned about 4 minutes and longer if an arm ran away; it took 12.

**To read it again later:** the run file does not change after 94d7eba05, and the same command reads it.

**NOT CHECKED**

- **What tips his brain over.** The run kept totals, not which cells fired. Two things in the wiring may be part of it (both computed after the read). At the scale his 38 bitter cells put out 1.77 times the synapses of her 42. And less of his brain inhibits: 36.7% of its synapses come from GABA or glutamate cells, against 40.4% of hers. Cells without a clear transmitter count as exciting by 31.2's rule, but they make only 1.6% of his synapses.
- **Whether a trial longer than one second stays calm** in the arms that did.
- **Whether his right MN9 would fire** if it were whole.
- The lists in 31.6, 31.7 and 31.8 stand. **This is a model run on two wiring diagrams, not a test of a fly.** Nothing on the page changed.

---

## 32. STAGE 14a REGISTRATION: a fly that flies in the rain garden (2026-12-27, written before any stage-14 code is in the tree and after the practice of 32.1; Keith: "Can we continue stage 14, our flies in the rain garden?")

**Why now.** The backlog had stage 14 waiting for another chat's flight environment and for a way in. Both are here: the rain garden (`brain/FLY_RAIN_WORLD_WIP.md`) is on main, and its loop takes any fly that moves itself (`createRainLife`'s `setGuest`, section 17 of that note). None of that chat's files is edited here.

**Stage 14 is split, and the split is mine.** 14a, this section: does the fly in flight turn in saccades away from what expands, and does that keep it out of the tree and away from a predator? 14b, not registered: the plume, surge and cast (van Breugel and Dickinson 2014, doi 10.1016/j.cub.2013.12.023), in the garden's wind.

**What is published** (abstracts read on PubMed; the full texts are not free, so nothing here is quoted from them):
- Flies fly straight and turn in saccades of about 90 degrees in under 100 ms; image expansion triggers them; which side has more of it sets the direction and not the size; once begun, what the fly sees does not change the turn (Tammero and Dickinson 2002, doi 10.1242/jeb.205.3.327). They modelled the expansion with an array of Hassenstein-Reichardt motion detectors summed over a large field.
- From a looming target a flying fly turns away much faster than that, "within a few wingbeats" (Muijres et al. 2014, doi 10.1126/science.1248955).
- A descending neuron that hears the looming cells, DNp03, is active with such turns, and is not the whole story (Buchsbaum and Schnell 2025, doi 10.1016/j.cub.2024.12.001). The model has no DNp03: here the Giant Fiber's spike stands in for it. In the fly the Giant Fiber is known for the jump from the ground.

### 32.1 Seen before this was written (practice, seeds 21 to 42, a scratch script outside the tree)

- **One slip, and what it cost.** The first practice flights read the looming cells' places from `flyLatticeCalibrationRun.json`; the garden uses `flyLatticeCalibration48Run.json`. Every looming figure from them was thrown away and flown again. The figures below are the second ones.
- **Flying does not blind the escape circuit.** Predators on the garden's loom flight, seen hovering and at 25 cm/s, 2 to 60 cm up: the first spike with it 28 to 50 degrees wide in all nine, the same or within a frame or two either way.
- **The escape circuit does not see the birch.** Four straight flights into it, and three more with the fly free to turn: no spike before the leaves were touched. (Without the garden's HUSH rule it fires all the time, with the tree 40 cm off as with it 3 cm off, so it does not tell near from far either.)
- **Motion from front to back, summed over each eye, does.** In arbitrary units: 0 to 5 in open air at 30 cm, 10 and more with leaves within some 10 cm.
- **Free flights with both** (32.2's BOTH, trees 31 to 42): no leaf touched in 12 of 12; with no eyes 6 of the 12 touched. Turning the wrong way: 2 of 6 touched, up to 12 turns a flight. The Giant Fiber alone: 3 of 6 touched.
- **False starts.** In 4 of the 12 the Giant Fiber fired in the first 0.2 s, before its cells had got used to the moving picture. Hence the half second that does not count, below.
- **Predators, free flights:** 11 of 11 from eleven ways escaped, the nearest 2.1 to 5.7 cm between centres, each time turning to the other side; the one from straight behind never seen, 0.08 cm. That one is known: no lens looks there.
- **Open air:** no turn in three dry flights, one false one in two in rain.
- The threshold (12) was the first one tried and was not varied.

### 32.2 What is built

**The body.** Flies level, 30 to 90 cm up (by the seed), 25 cm/s, always the way it faces: no side-slip, no bank, no climbing, and the wind does not carry it. The speed, height and level flight are ours. Every flight's first 0.5 s does not count: it does not turn then.

**When it turns.** A saccade is 90 degrees, always.
- **Alarm:** a Giant Fiber spike turns it away from that side in 50 ms (both sides at once: away from the eye with more flow; as much in each: to the left).
- **Flow:** otherwise, when both eyes' flow together passes 12, it turns away from the eye with more, in 100 ms.
- After a turn it does not turn for 100 ms except on an alarm, and the flow starts afresh when that is over. In every step in which it turns the garden's own rule starts the looming cells afresh.

**The flow.** Each lens's grey against its own slow mean (250 ms), divided by that mean plus 0.05. Pairs of lenses of one eye, one behind the other by 3 to 9 degrees (nearest to 5.5) at about the same height, from 15 to 130 degrees round and within 45 of level: 868 pairs in all. In each pair the delayed signal (35 ms) of the one times the other, less the mirror image: front to back counts up. Mean over an eye's pairs, times 10,000, smoothed over 50 ms. It is the published kind of model, not a circuit of this tree, and it is a sum of backward motion, a stand-in for expansion about the way the fly goes.

**The flies.** BLIND: never turns. LOOM: alarm only. BOTH: alarm and flow. WRONG: as BOTH, every turn to the other side.

**The world** is the garden's own loop with the answer key for eyes (32 looks a lens), both eyes, HUSH, wind 4 m/s, clouds 0.7, pond, no flowers. "Rain" is 25 mm/h, one second old when the flight begins. The tree is not mirrored in the pond (the garden's section 19: that changed nothing for the fly).

**Touching:** the eye within 1.5 cm of the axis of a leaf or of the surface of a piece of wood. The flight ends there.

**The predator** is a ball of 1.5 cm that flies straight at where the fly would be if it flew on straight, so that to a fly that does not turn it is the garden's registered loom flight, from 1 s in; it goes on past for 0.3 s and does not chase. **Escaped:** the centres never come within 1.75 cm.

### 32.3 The runs (seeds from 1001; none flown or looked at)

- **TREE:** the first 16 seeds from 1001 whose BLIND flight touches the birch: from 90 cm off, aimed within 15 cm of the trunk, from any side, 4.2 s. Only BLIND chooses them, and BLIND needs no picture. LOOM, BOTH and WRONG in each, dry.
- **TREE RAIN:** BOTH in the first 8 of them, in rain.
- **TREE FAST:** BOTH in all 16 at 40 cm/s, 2.63 s. Not practised.
- **OPEN:** no tree, BOTH, 5 s: seeds 1201 to 1210 dry, 1211 to 1220 in rain.
- **COME:** no tree, BOTH: seeds 1301 to 1311 from the eleven ways (-150 to 150 degrees, 30 apart) dry, 1321 to 1331 in rain. In each the predator is checked to hit BLIND.
- **BEHIND:** seeds 1341 to 1344, from 180 degrees, two dry and two in rain.

### 32.4 Forecasts

| id | forecast | how sure |
|---|---|---|
| T1 | LOOM touches the birch in at least 12 of 16 | 80 % |
| T2 | BOTH in at most 2 of 16 | 80 % |
| T3 | WRONG in at least 3 more than BOTH | 55 % |
| T4 | WRONG makes more turns than BOTH, in all | 85 % |
| T5 | At BOTH's first turn by flow the nearest leaf or wood is 3 to 15 cm off, in at least 13 of 16 | 70 % |
| T6 | In rain BOTH touches in at most 2 of 8 | 70 % |
| T7 | At 40 cm/s BOTH touches in at most 4 of 16 | 60 % |
| O1 | In open air, dry, at most 2 of 10 flights have a turn | 80 % |
| O2 | In rain at most 5 of 10 | 70 % |
| C1 | It escapes at least 20 of the 22 predators | 80 % |
| C2 | Its first counted turn is away from the predator's side in at least 18 of the 20 that come from a side | 82 % |
| C3 | It escapes at most 2 fewer in rain than dry | 88 % |
| C4 | From straight behind at least 3 of the 4 get it | 90 % |

**The claim,** AWAY-IN-FLIGHT: supported if T2, C1 and C2 hold; refuted if any two of them fail; else undecided. How sure: 60 %.

**What it will not say.** That a fly turns on this sum, this number or a Giant Fiber spike; that a real fly in this garden would miss the tree; anything on how it flies (no wings, no forces). It turns only when made to, where a fly also turns with nothing to see. The seeds were chosen so that BLIND hits, so the counts are of flights that would end in the tree and not of any flight. No threshold or rule will be tried on these seeds.

**Next, not registered:** the flying fly on the garden's page (that chat is changing `rain-garden.html` now); 14b.

### 32.5 Between the registration and the run

Written 2026-12-27, before the run was started. No registered flight has been flown with its eyes open or looked at.

- **Files:** `brain/flyFlight.mjs` (the flow, the fly, how close a leaf is), `brain/flyFlightRuns.mjs` (the garden, the predator, the runs, the score), `tools/ship/flyFlightRun.mjs`. No file of the garden's is changed.
- **The gate** (`tools/ship/flyFlight-selfcheck.mjs`): 38 checks, 35 faults put in one at a time, all noticed, two of them only after a check was made sharper. It caught one slip in the code: with alarms on both sides and no more flow in one eye the fly turned right, where 32.2 says left.
- **BLIND** has been flown in six of the sixteen gardens by the gate, to hold the choice of gardens to the garden's own loop. It has no eyes, and the gardens are chosen because it hits.
- Nothing in 32.2 to 32.4 has changed.

### 32.6 RESULT (one run, 2026-12-27, `brain/flyDay-stage14a.node.json`, committed unread at 082196d67)

118 of 118 runs, 23 minutes. **13 of 13 held. AWAY-IN-FLIGHT SUPPORTED.**

| id | result | what came out | how sure I was |
|---|---|---|---|
| T1 | **HELD** | the Giant Fiber alone: touches the birch in 14 of 16 | 80 % |
| T2 | **HELD** | with the flow too: in 2 of 16, right on its line | 80 % |
| T3 | **HELD** | turning the wrong way: in 9 | 55 % |
| T4 | **HELD** | turns in all: 82 the wrong way, 32 the right way | 85 % |
| T5 | **HELD** | the first turn by flow 3 to 15 cm from the birch in 15 of 16, the middle one 7.4 | 70 % |
| T6 | **HELD** | in rain: touches in 1 of 8 | 70 % |
| T7 | **HELD** | at 40 cm/s, never practised: in 2 of 16 | 60 % |
| O1 | **HELD** | open air, dry: a turn in 0 of 10 | 80 % |
| O2 | **HELD** | in rain: in 0 of 10 | 70 % |
| C1 | **HELD** | escapes 22 of 22 predators | 80 % |
| C2 | **HELD** | first turn away from it in 20 of the 20 from a side | 82 % |
| C3 | **HELD** | dry 11, in rain 11 | 88 % |
| C4 | **HELD** | from straight behind 4 of 4 get it | 90 % |

**What it means.** A fly in flight needs two signals here, and each does one job. The escape circuit that makes the standing fly jump works as well when the fly is flying: every predator it can see is seen in time and turned away from. But that circuit does not see a tree the fly is flying into: it stayed silent in 14 of 16 flights until the leaves were touched, and spoke in the other two with the leaves 5 and 2 cm off. The simple sum of backward motion that Tammero and Dickinson modelled does see it, and turning away from the side with more of it kept the fly out in 14 of 16. The way of the turn matters: the same turns to the other side end in the tree more than four times as often, and there are more of them.

**Seen in the record, not forecast:**

- **The two it hit, it hit in every way it was flown** (1013 dry, in rain and fast; 1029 dry and fast). In 1013 the flow never came to 12 before the touch (9.2 dry, 5.1 in rain, 11.4 fast). In 1029 it did, 3.9 cm off, too late for a turn of a tenth of a second.
- **Twenty-two predators are eleven moments.** The predator flies the same course each time, so the dry one and the one in rain from the same way are nearly the same flight: in eight of the eleven ways the closest approach is the same to 0.1 mm. The rest of the scene hardly matters to it.
- **The closest calls are the ones from 150 degrees round:** seen only at 50 degrees wide, missed by 2.1 cm between centres where 1.75 is a hit. From other ways 3.3 to 6.0.
- **From straight behind the alarm comes after it has gone past.**
- **After the turn from a predator ahead, the flow turns the fly once more,** the predator passing on that side: six of the six from 0 and 30 degrees either way.
- In open air the flow stayed under 1 in 19 of 20 flights; the one at 31 cm up, dry, reached 4.3 of the 12.

**What it does not say.** All that 32.4 says it will not. The gardens were chosen because a blind fly hits the birch in them. T2 held with nothing to spare. No other threshold, speed of turn or height was tried, and a branch thin enough, or come upon from close by, is still hit.

## 33. STAGE 14b REGISTRATION: surge and cast in the garden's wind (2026-12-28, written before any stage-14b code is in the tree and after the practice of 33.1; Keith: "Register stage 14b", "resume stage 14b")

**The question.** 14a's fly flies straight and turns away from things (section 32). Given a smell on the garden's wind, do the reflexes published for flying flies take it to the source, and does the wait before the cast help, as the paper says?

**What is published** (abstracts read on PubMed; one full text, the third, read there too):
- 190 +- 75 ms after meeting a plume a flying fly speeds up and turns upwind. 450 +- 165 ms after losing it, it casts across the wind. After a smell it is drawn to small things it sees. The delays of the cast and that attraction are, the authors write, necessary for finding a source efficiently (van Breugel and Dickinson 2014, doi 10.1016/j.cub.2013.12.023).
- Surge on contact and cast on loss (Budick and Dickinson 2006, doi 10.1242/jeb.02305).
- In a wind of 40 cm/s flies turn upwind in about 100 ms and fly across the wind some 540 ms after the smell ends; in still air they circle instead (Stupski and van Breugel 2024, doi 10.1016/j.cub.2024.07.009). That fly slows at first, which this one does not.

### 33.1 Seen before this was written (practice, a scratch script outside the tree; seeds 1 to 300 in open air, 1 to 24 with the birch)

- **First try:** the smell was too faint to be met at all, or was met with only one of three settings. The limit was lowered twice, and 33.2's is the first at which every fly met it. Nothing else was changed after a look at how many found the source.
- **Open air, no picture, 300 flights each of up to 25 s:** LAG (the published wait) finds the source in 200, 148 of them within 10 s. EAGER (casts at once) finds it in 290, but only 48 within 10 s. A wait of 0.9 s: 126. NOCAST: 24. NOSMELL: none. With the wind doubled LAG 199 and EAGER 287.
- **Why LAG misses:** in 99 of its 100 misses it came within 15 cm of the source, and went on past while it waited.
- **With pictures, open air:** three flights, no turn by the eyes, the source found each time. The two dry ones went tick for tick as without a picture.
- **The birch between:** without a picture 16 of 24 touched it. Of ten of those flown again with the eyes open, 5 touched it and none found the source: the eyes turn it away and the smell brings it back.

### 33.2 What is built

**The wind** is the garden's, set to 0.5 m/s at 2 m: 40 cm/s at the fly's 60 cm by the garden's own profile. (14a's 4 m/s is 3.2 m/s there, more than this fly could be thought to fly against.) It blows the way the seed's garden has it, and the fly is told that way: flies read it by eye, and this eye is not asked to.

**The smell** is ours, a stand-in for a plume. It leaves a point 60 cm up and goes with the wind at 40 cm/s. Each bit keeps the sideways speed it left with, drawn from a gust series (24 waves, 0.1 to 10 Hz, the usual form of the sideways spectrum, a standard deviation of 0.2 of the wind), so the plume snakes. Across it is a Gaussian, 1.5 cm wide at the source and 0.05 cm wider for each cm downwind, and thins as the width squared. The fly smells it above 0.005 of its strength at the source. It does not spread up or down as the fly could tell, since the fly flies at its height; and it passes through the birch as if that were not there.

**The body** is 14a's, at 60 cm and level. It holds its speed over the ground: 25 cm/s, and 40 in a surge.

**What the smell does.** It begins 150 cm downwind of the source and 40 cm to one side, flying across the wind towards the plume's middle line.
- **Surge:** 190 ms after each meeting with the smell it turns upwind and flies at 40 cm/s.
- **Cast:** when it has not smelt it for the wait (450 ms) it turns across the wind, to a side drawn by the seed, at 25 cm/s: 10 cm, then 20 the other way, 30, and so on.
- Turns take 100 ms for each 90 degrees.

**The eyes,** where open, are 14a's BOTH unchanged, and go before the smell. After a turn of theirs the smell does not steer for 400 ms.

**The flies.** LAG: as above. EAGER: no wait (10 ms). NOCAST: never casts, and flies on upwind. NOSMELL: smells nothing. SEES: LAG, and once it has smelt anything, within 15 cm of the source it turns straight to it and flies there at 25 cm/s. SEES is handed the source's place; it stands in for the attraction to small things, and was not practised.

**Found:** within 5 cm of the source. A flight ends there, at a touch (14a's), or when its time is up.

### 33.3 The runs (none flown or looked at)

- **OPEN:** no tree, no picture, seeds 2001 to 2400, 25 s: LAG, EAGER, NOCAST, NOSMELL and SEES.
- **WILD:** the same seeds with the sideways gusts doubled (0.4): LAG and EAGER. Not practised.
- **EYES:** no tree, LAG with the eyes open, in the garden's own loop with 14a's answer key: seeds 2001 to 2006 dry, 2007 to 2012 in rain of 25 mm/h, 25 s.
- **BIRCH:** the birch's trunk on the line, 90 cm downwind of the source; the fly begins 190 cm downwind of it. The first 16 seeds from 3001 whose LAG flight without a picture touches the birch within 15 s, flown again with the eyes open, dry, 15 s.

### 33.4 Forecasts

| id | forecast | how sure |
|---|---|---|
| P1 | LAG finds the source in at least 240 of 400 | 90 % |
| P2 | NOCAST in at most 60 of 400 | 92 % |
| P3 | NOSMELL in none | 97 % |
| P4 | EAGER finds more than LAG in 25 s, by at least 60 | 92 % |
| P5 | LAG finds more than EAGER within 10 s, by at least 60 | 92 % |
| P6 | Of LAG's misses at least 85 % came within 15 cm of the source | 85 % |
| P7 | SEES finds it in at least 360 of 400 | 80 % |
| P8 | SEES finds more than EAGER within 10 s, by at least 100 | 85 % |
| W1 | With the gusts doubled LAG still finds it in at least 160 of 400 | 75 % |
| W2 | and EAGER in more than LAG | 88 % |
| E1 | In open air the eyes turn the fly in at most 3 of 12 flights | 75 % |
| E2 | and it finds the source in at least 6 of the 12 | 72 % |
| B1 | With the eyes open it touches the birch in at most 11 of 16 | 80 % |
| B2 | and finds the source in at most 3 of 16 | 82 % |

**The claims.**
- **SURGE-AND-CAST:** supported if P1, P2 and E2 hold; refuted if any two of them fail; else undecided. How sure: 65 %.
- **THE WAIT PAYS** (the paper's word for the delay, in this model): supported if P5 and P8 hold and P7 holds: a fly that waits is sooner there, and with something to look for it misses little. Refuted if P5 fails. Else undecided. How sure: 65 %.

Most of these repeat what practice showed on other seeds, and are sure for that reason. P7, P8, W1 and W2 were never flown, and E1 and E2 rest on three flights.

**What it will not say.** That a real fly would find this source: the smell, the length of the casts and both speeds are ours. That the delays are what they are for this reason. Anything on up and down, which real flies cast in too, on how the wind is felt, or on slowing down at the smell. SEES is told where the source is. B2 is a forecast that the fly fails: two reflexes that take turns do not make a way round a tree, and no rule for one will be tried on these seeds.

**Next, not registered:** a way round the birch; the flying fly on the garden's page.

### 33.5 Between the registration and the run

Written 2026-12-28, before the run was started.

- **Files:** `brain/flySurge.mjs` (the smell and the fly), `brain/flySurgeRuns.mjs` (the runs and the score), `tools/ship/flySurgeRun.mjs`. No file of the garden's is changed, nor 14a's.
- **The gate** (`tools/ship/flySurge-selfcheck.mjs`): 47 checks; 42 faults put in one at a time, 40 noticed, one of them only after a check was added. The gate's foot says why the other two change nothing.
- **The code against the practice script:** 132 flights without a picture on practice seeds, the same finds, touches, meetings and casts in all.
- **What 33.2 left open, fixed in the code as it was in practice:** the smell's 190 ms go before the wait for the cast, so a smell met and lost again still brings its surge first; after a turn by the eyes the fly goes back to what the smell last had it doing.
- **Flown but not looked at:** the gate flies LAG without a picture from seed 3001 on, to choose the birch's gardens. It prints none of it.
- **The registration could not be pushed when it was written.** GitHub refused this session's sign-in from before it was committed. A bundle of the commit was handed to Keith at once, before any of the code was written.
- **The run was started twice.** The first start stopped before any flight: the command asked the wrong file for the eyes. No check had started the command; one does now.
- Nothing in 33.2 to 33.4 has changed.

### 33.6 RESULT (one run, 2026-12-28, `brain/flyDay-stage14b.node.json`, committed unread at f2536da3a)

2828 of 2828 runs, 16 minutes. **14 of 14 held. SURGE-AND-CAST SUPPORTED. THE WAIT PAYS SUPPORTED,** with the hole in the second said below.

| id | result | what came out | how sure I was |
|---|---|---|---|
| P1 | **HELD** | LAG finds the source in 266 of 400 | 90 % |
| P2 | **HELD** | NOCAST in 27 | 92 % |
| P3 | **HELD** | NOSMELL in none | 97 % |
| P4 | **HELD** | in 25 s EAGER 388, LAG 266 | 92 % |
| P5 | **HELD** | within 10 s LAG 181, EAGER 74 | 92 % |
| P6 | **HELD** | 132 of LAG's 134 misses came within 15 cm | 85 % |
| P7 | **HELD** | SEES, not practised: 398 | 80 % |
| P8 | **HELD** | within 10 s SEES 295, EAGER 74 | 85 % |
| W1 | **HELD** | gusts doubled, not practised: LAG 200 | 75 % |
| W2 | **HELD** | and EAGER 360 | 88 % |
| E1 | **HELD** | open air: the eyes turn it in 0 of 12 | 75 % |
| E2 | **HELD** | it finds the source in 8 of the 12 | 72 % |
| B1 | **HELD** | the birch between: touches it in 5 of 16 | 80 % |
| B2 | **HELD** | and finds the source in none | 82 % |

**What it means.** The two reflexes are enough to follow a snaking smell to its source two times in three, and it takes both: without the cast 27 of 400. The wait before the cast is a trade. The fly that waits is on its way while the other still casts at every gap (10.8 casts a flight against 3.0), and is there by 10 s more than twice as often. But it is also what carries it past the source: nearly all its misses went by within 15 cm. Give it something to go to at the end and the loss is gone: 398 of 400. In this model, then, the paper's three reflexes fit together: the third mends what the second costs.

**The hole in THE WAIT PAYS.** P8 sets a fly with that help against one without. EAGER with the same help was never registered or flown, so it is not shown that the wait still pays once both have it. P5, where neither has it, does show the wait is quicker.

**With the birch in the way it fails, as forecast.** The eyes keep it out of the leaves better than practice had it (11 of 16 untouched, where a blind one hits in all), but the smell brings it back each time and it never gets round: up to 18 turns by the eyes in a flight, and only two flights came nearer the source than 80 cm. Turning away and turning upwind, one after the other, do not add up to a way round.

**Seen in the record, not forecast:**
- With the eyes open the six dry flights found, or missed, the source at the same tick as with them shut.
- Of LAG's 266 finds the middle one took 8.4 s; EAGER's 12.6; SEES's 7.7.
- NOCAST finds it only by a straight run: all 27 within 7.5 s.
- EAGER loses less to doubled gusts (388 to 360) than LAG does (266 to 200).

**What it does not say.** All that 33.4 says it will not. Most of the forecasts were practised, on other seeds of the same made-up plume, so fourteen of fourteen says the practice was steady more than that the model is right.

**Next, not registered:** EAGER with SEES's help; a way round the birch; the flying fly on the garden's page.

## 34. STAGE 14c REGISTRATION: does the wait still pay when both flies have the help? (2026-12-28, written before any code for it, and with its new fly never flown, in practice or otherwise; Keith: "Register that round")

**Why.** 33.6 left a hole. The fly that waits 450 ms before it casts got there sooner than the one that casts at once, and with something to go to at the end it hardly missed. But the one that casts at once was never given that help. This gives it.

### 34.1 What is known already

33.6's record, 400 flights a fly on seeds 2001 to 2400: LAG 266 found, 181 within 10 s; EAGER 388 and 74; SEES (LAG with the help) 398 and 295, its middle find at 7.7 s and EAGER's at 12.6. Only 3 of EAGER's 12 misses came within 15 cm, where the help begins; with the gusts doubled 14 of its 40, and 199 of LAG's 200. The forecasts below come from these. No practice was flown.

### 34.2 What is built

One fly more: **KEEN,** which is EAGER with SEES's help and nothing else changed: once it has smelt anything, within 15 cm of the source it turns straight to it at 25 cm/s. The smell, the wind, the body, the other flies and what counts as found are 33.2's.

### 34.3 The runs (none flown or looked at)

- **FAIR:** seeds 4001 to 4400, no tree, no picture, 25 s: LAG, EAGER, SEES and KEEN.
- **FAIR WILD:** the same seeds with the sideways gusts doubled: SEES and KEEN.

### 34.4 Forecasts

| id | forecast | how sure |
|---|---|---|
| K1 | Within 10 s SEES finds more than KEEN, by at least 100 of 400 | 88 % |
| K2 | KEEN finds the source in at least 380 of 400 in 25 s | 88 % |
| K3 | In 25 s SEES finds at most 12 fewer than KEEN | 88 % |
| K4 | The middle one of SEES's finds is at least 3 s sooner than KEEN's | 85 % |
| K5 | The help gives LAG at least 80 more finds in 25 s | 95 % |
| K6 | and EAGER at most 20 more | 88 % |
| K7 | With the gusts doubled SEES finds it in at least 360 of 400 | 80 % |
| K8 | and within 10 s in more than KEEN, by at least 60 | 82 % |

**The claim,** THE WAIT PAYS, BOTH HELPED: supported if K1 and K3 hold; refuted if within 10 s SEES finds no more than KEEN; else undecided. How sure: 80 %.

**What it will not say.** All that 33.4 says it will not. Both flies are told where the source is when they are near it. "Pays" is about getting there sooner and as often, under this plume and these speeds; it does not weigh what a flight costs the fly.

### 34.5 Between the registration and the run

Nothing registered has moved, and no run of section 34 has been flown or looked at. KEEN is a line in brain/flySurge.mjs; the runs and the score are at the foot of brain/flySurgeRuns.mjs; tools/ship/flySurgeRun.mjs takes --fair. The gate flew KEEN in smells it switches on and off itself, not in the plume. The other flies' lines are untouched: the gate still flies every fortieth of 33.6's flights again and gets the same.

### 34.6 RESULT (one run, 2026-12-28, `brain/flyDay-stage14c.node.json`, committed unread at 0eaa9b3b5)

2400 of 2400 runs. **8 of 8 held. THE WAIT PAYS, BOTH HELPED SUPPORTED.** The hole 33.6 left is closed.

| id | result | what came out | how sure I was |
|---|---|---|---|
| K1 | **HELD** | within 10 s SEES 314, KEEN 71 | 88 % |
| K2 | **HELD** | KEEN finds the source in 390 of 400 | 88 % |
| K3 | **HELD** | in 25 s SEES 400, KEEN 390 | 88 % |
| K4 | **HELD** | the middle find: SEES 7.03 s, KEEN 12.66 s | 85 % |
| K5 | **HELD** | the help takes LAG from 251 to 400 | 95 % |
| K6 | **HELD** | and EAGER from 387 to 390 | 88 % |
| K7 | **HELD** | gusts doubled: SEES 397 | 80 % |
| K8 | **HELD** | gusts doubled, within 10 s: SEES 299, KEEN 55 | 82 % |

**What it means.** The help was not what made the waiting fly quick. With both helped, it is still there by 10 s more than four times as often, and now it misses no more than the other does. The help mends a fault that only the wait has: it is worth 149 finds to the fly that waits and 3 to the one that casts at once, which does not overshoot to begin with. So in this model the wait buys speed, its price is flying past, and the third reflex pays that price.

**Seen in the record, not forecast:** seed for seed, on the same smell and gusts, SEES was the sooner of the two in 375 of 400. KEEN casts 10.6 times a flight, SEES 2.3. The last of KEEN's finds came at 24.86 s, so some of its 10 misses may be flights the clock cut off rather than flights that were lost; the record does not say which.

**What it does not say.** All that 34.4 says it will not. Unlike 33's, none of these was practised with KEEN, but 34.1's numbers made most of them likely.

**Next, not registered:** a way round the birch; the flying fly on the garden's page.

## 35. STAGE 14d REGISTRATION: a way round the birch (2026-12-28, written after the practice of 35.2 and before any of its code is in the tree; Keith: "Work on the birch")

### 35.1 Why, and what is published

In 33.6 the fly found the source in none of 16 gardens with the birch between. The eyes turned it away, the smell brought it back, and its casts, which begin at 10 cm and begin again at each whiff, never took it as far to the side as the crown is wide (about 120 cm at the fly's height).

Nothing published was found on a flying insect that gets round a tree on a smell. The nearest is walking: of cockroaches that met an obstacle in a pheromone plume 56 % did not get round it, "apparently because they could not leave the plume long enough" as the search's summary of it has it (Gray, Willis and Avondet, a meeting abstract, sicb.org/?p=25951; the page itself was not read). Flies near a thing they steered at turn away from it when it fills some 33 degrees (van Breugel and Dickinson 2012, doi 10.1242/jeb.066498, abstract). **So the rule below is ours.** It is not a claim about flies.

### 35.2 Seen before this was written (practice, scratch scripts outside the tree; seeds 1 to 36, gardens where a blind fly hits the birch, 25 s, eyes open; most with 8 looks a lens for speed, not the 32 of the runs)

- **The rule was tuned,** five versions, on eight gardens and then on eight more. 40 cm to the side was too little to clear the crown. A return leg of a fixed 60 cm stopped short of the smell. Memory of where it last smelt it, and a short search once back there, each helped.
- **It did worse on fresh gardens each time.** The version before the last: 5 of 8 where it was tuned, 2 of 8 on fresh ones (at 32 looks). The last: 9 of 15 where it was tuned; on eight fresh ones it got past the birch in 6 and found the source in 2, with 2 touches. The forecasts lean on the fresh ones.
- **The fly without the rule** on those last eight: past the birch in none, source in none, 5 touches. On the first eight: source in 1, 4 touches.
- **Why it misses:** it goes round twice and comes out upwind of the source, where there is no smell to find. This is known and not mended here.

### 35.3 What is built

**ROUND** is SEES (34's fly that waits and is helped near the source) with its eyes open and one thing more. When the eyes turn it, it goes round:
1. **Out:** across the wind at 25 cm/s to the side the eyes turned it to (the side it began its flight on, if that turn left it facing up or down the wind), until it has gone 60 cm.
2. **Up:** 60 cm upwind.
3. **Back:** across the wind towards the place across the wind where it last smelt anything, and 30 cm beyond. If it meets nothing on that leg, a fresh cast (10 cm, 20, 30 ...).

While it goes out and up the smell does not steer it, nor does the help near the source. A turn by the eyes on the way begins the 60 cm out again, on the same side. After a turn of the eyes nothing else steers for 100 ms, not the 400 of 33.2.

**FORGET:** the same, but it does not remember where it last smelt anything: step 3 is an ordinary cast, 10 cm first, to a side drawn by the seed. A version near this one was practised early (found 0 of 4), this one not. **SEES:** as before, eyes open.

### 35.4 The runs (none flown or looked at)

The birch as in 33.3, dry, 25 s, eyes open at 32 looks a lens, in the first 24 gardens from seed 5001 whose SEES flight without a picture touches the birch: SEES, ROUND and FORGET, 72 flights. A flight is **past the birch** when it has been less than 40 cm downwind of the source (the trunk is at 90) before any touch.

### 35.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| G1 | ROUND gets past the birch in at least 12 of 24 | 85 % |
| G2 | SEES in at most 7 | 85 % |
| G3 | ROUND finds the source in at least 5 | 85 % |
| G4 | SEES in at most 4 | 85 % |
| G5 | ROUND finds it in at least 4 gardens more than SEES | 75 % |
| G6 | ROUND touches the birch in at least 2 gardens fewer than SEES | 78 % |
| G7 | FORGET finds the source in at least 3 gardens fewer than ROUND | 62 % |
| G8 | Of ROUND's flights that get past, touch nothing and do not find the source, at least half end upwind of it | 65 % |

**The claim,** A WAY ROUND: supported if G1 and G5 hold; refuted if ROUND finds the source in no more gardens than SEES; else undecided. How sure: 70 %.

**What it will not say.** That flies do this. That it works for another tree, another wind, or a source nearer the tree: 60 cm is this birch's size, found by practice. That it is a good way round: it is forecast to fail in most gardens. And all that 33.4 says it will not; above all, the smell passes through the birch as if it were not there.

### 35.6 Between the registration and the run

- **A wrong address in 35.1.** sicb.org/?p=25951 is another abstract of that laboratory (Talley, Chiel, White and Willis, on structures in the air flow); it says nothing of 56 %. The words quoted are a search engine's summary of a scanned document that could not be opened from here. So the cockroach figure is **not verified** and nothing should rest on it. Nothing here does.
- **One case 35.3 leaves open:** a fly turned by its eyes before it has smelt anything goes back to where it set out from. In practice it went back to the middle line, which it could not know.
- **The speed on the way out:** a fly turned in a surge keeps the surge's 40 cm/s through the turn and the 100 ms after it, and only then goes at 25. It did so in practice too; 35.3 does not say it.
- The built fly is the practice's: fed the same made-up eyes and alarms, both flew the same way to a billionth of a cm in 60 flights with 107 rounds.
- Nothing registered has moved, and no run of section 35 has been flown or looked at.

### 35.7 RESULT (one run, 2026-12-28, `brain/flyDay-stage14d.node.json`, committed unread at dd88b15aa)

72 of 72 runs, 61 minutes. **8 of 8 held. A WAY ROUND SUPPORTED.**

| id | result | what came out | how sure I was |
|---|---|---|---|
| G1 | **HELD** | ROUND gets past the birch in 20 of 24 | 85 % |
| G2 | **HELD** | SEES in 3 | 85 % |
| G3 | **HELD** | ROUND finds the source in 13 | 85 % |
| G4 | **HELD** | SEES in 2 | 85 % |
| G5 | **HELD** | the source: ROUND 13, SEES 2 | 75 % |
| G6 | **HELD** | touches: ROUND 5, SEES 9 | 78 % |
| G7 | **HELD** | the source: FORGET 1, ROUND 13 | 62 % |
| G8 | **HELD** | 6 of ROUND's 6 flights past the birch without the source end upwind of it | 65 % |

**What it means.** The birch was in the way because the smell never let the fly go far enough to the side. Let go of the smell for 60 cm out and 60 cm up, and it is past in 20 gardens of 24, where it was past in 3. That alone does not find the source: FORGET goes the same way out and up and finds it in 1. What finds it is coming back to where the smell last was.

**Better than practice.** 13 of 24 is more than the 2 of 8 of the fresh practice gardens and near the 9 of 15 of those it was tuned on. The forecast was "at least 5", so it held with much to spare: the forecast was too low. Eight gardens were too few to say.

**How it still fails.** 5 touches, each after at least one turn by its eyes, and 6 flights that came out upwind of the source, where there is no smell. All 6 of the flights that passed the birch untouched and did not find the source ended so.

**Seen in the record, not forecast:** FORGET gets past the birch in 11, not 20. The finds took 12.8 to 23.9 s of the 25, so a longer clock might have given more, to all three. ROUND set out to go round 1.7 times a flight.

**What it does not say.** All that 35.5 says it will not. The rule is ours, not a fly's; 60 cm is this birch's size.

**Next, not registered:** a fly that has come out upwind of the source and smells nothing goes back down the wind; the flying fly on the garden's page.

## 36. STAGE 14e REGISTRATION: back down the wind (2026-12-28, written after the practice of 36.2 and before any of its code is in the tree; Keith: "Yes", to fixing the overshoot)

### 36.1 Why, and what is published

In 35.7 six of the 24 flights came out upwind of the source, where there is no smell, and cast there until their time was up. A hawkmoth that loses a smell in flight first flies more across the wind, then stops moving upwind, and at last goes back down the wind (Willis and Arbas 1991, doi 10.1007/BF00197655, abstract). Walking flies turn downwind when a smell ends, as a search's summary has it; not checked. For flying flies nothing was found. So going back is a moth's reflex, lent to the fly, and its numbers are ours.

### 36.2 Seen before this was written (practice, a scratch script outside the tree; eyes open, 8 looks a lens, 40 s)

- Two versions on eight old practice gardens, four of them picked because 35's fly had overshot there. Going back at once after the first return leg: source in 6 of 8. Searching first (36.3): 7 of 8, all four overshoots among them, and one touch. The second was kept.
- On eight fresh gardens (seeds 37 to 48) ROUND and the new fly flew alike, tick for tick as far as their lines show: source in 4, 4 touches. None had overshot, so the new rule never came into play there. **It has worked only in gardens it was picked for or tried on.**

### 36.3 What is built

**BACK** is 35's ROUND with one thing more, which can only begin after it has gone round something. When it ends the fifth leg of a cast without having met the smell (the return leg of a round counts as the first), it flies 20 cm down the wind at 25 cm/s, then across the wind to 30 cm beyond the place across the wind where it last smelt anything, then 20 cm down again, and so on, until it meets the smell or its eyes turn it. The help near the source works throughout, as in SEES.

### 36.4 The runs (none flown or looked at)

The birch as in 35.4, dry, eyes open at 32 looks a lens, but **40 s** and not 25, in the first 40 gardens from seed 6001 whose SEES flight without a picture touches the birch within 25 s: ROUND and BACK, 80 flights. The two are the same fly until the first leg down the wind.

### 36.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| J1 | BACK finds the source in at least 4 gardens more than ROUND | 78 % |
| J2 | BACK finds it in at least 22 of 40 | 85 % |
| J3 | In at most 1 garden ROUND finds it and BACK does not | 88 % |
| J4 | At least 4 of ROUND's flights end upwind of the source, untouched and without it | 80 % |
| J5 | In at least half of those gardens BACK finds it | 85 % |
| J6 | BACK touches the birch in at most 2 gardens more than ROUND | 88 % |

**The claim,** THE WAY BACK PAYS: supported if J1 and J3 hold; refuted if BACK finds the source in no more gardens than ROUND; else undecided. How sure: 74 %.

**What it will not say.** That flies do this. That it helps a fly that has met no tree: it was not let begin there. And all that 35.5 says it will not.

### 36.6 Between the registration and the run

- **What 36.3 leaves open:** once a fly has gone round something it may go back down the wind in any later cast, also after it has met the smell again; each new smell and each new way round begins the count of five legs afresh. In practice it was so too.
- The built fly is the practice's: fed the same made-up eyes, alarms and smells, both flew the same way to a billionth of a cm in 60 flights with 98 legs down the wind.
- The gate's slowest rows now run side by side, 2 minutes and 13 s in place of 4 and 12; they check what they checked before.
- Nothing registered has moved, and no run of section 36 has been flown or looked at.

### 36.7 RESULT (one run, 2026-12-28, `brain/flyDay-stage14e.node.json`, committed unread at 5c85ba960)

80 of 80 runs, 122 minutes. **6 of 6 held. THE WAY BACK PAYS SUPPORTED,** with J1 and J3 both exactly on their lines.

| id | result | what came out | how sure I was |
|---|---|---|---|
| J1 | **HELD** | The source: BACK 30, ROUND 26 of 40; four more were asked for | 78 % |
| J2 | **HELD** | BACK finds it in 30 of 40 | 85 % |
| J3 | **HELD** | ROUND finds it and BACK does not in 1 (seed 6055); one was allowed | 88 % |
| J4 | **HELD** | 6 of ROUND's flights end upwind of the source, untouched and without it | 80 % |
| J5 | **HELD** | BACK finds it in 5 of those 6 | 85 % |
| J6 | **HELD** | Touches: 8 and 8, in the same gardens | 88 % |

**What was seen besides (not registered).**

- The way back came into play in only 8 of the 40 gardens; in the other 32 the two flights are the same, line for line. In those 8 BACK found the source 6 times and ROUND 2. Five gained against one lost is few: by chance alone a split at least that uneven, either way, comes up in 22 of 100. The rule was supported by the lines set before; it is not proved beyond doubt by them.
- It is not free. In 6055 ROUND found the source at 26.1 s, and BACK, gone down the wind, was turned by its eyes again and did not find it in 40 s. In 6045 both found it, BACK 5 s later.
- All 8 touches came before any way down the wind, 6 of them within 4.1 s, so nothing in this round could have helped there. Those are now what is left at the birch: 8 of the 10 flights of BACK that failed.
- The run was started twice. The first start did not keep its finished flights; it was stopped after about a minute, before any line was written or looked at, and started again with `--part`.

## 37. STAGE 14f REGISTRATION: turning sooner at the birch (2026-12-28, written after the practice of 37.2 and before any of its code is in the tree; Keith: "Work on early touches")

### 37.1 Why, and what is published

8 of the 10 flights of 36 that failed touched the birch, 7 of them within 10 s. Nine such flights of 35 and 36 were flown again and read tick by tick. They skirt the ragged edge of the crown. In some the flow of the eyes stood at 8 to 10 for up to a second, under the 12 at which the fly turns, until a leaf was a few cm off. In others the fly had turned in time and then flew straight across the wind along that edge into the next branch: one leaf dead ahead gives almost no flow (1.5 to 4). That expansion seen by the eye sets off a fruit fly's turns, and which side it is on sets their direction, is published (Tammero and Dickinson 2002, doi 10.1242/jeb.205.3.327). The threshold is 14a's and not measured in a fly; the lower one, and the way back out, are ours.

### 37.2 Seen before this was written (practice, a scratch script outside the tree; eyes open, 8 looks a lens)

- On the nine gardens above, 7 s: BACK touched in 9. Going out at a slant of 30 degrees down the wind: 6. Turning at a flow of 8 and not 12: 3. Both: 1.
- Both on 12 fresh gardens (seeds 49 to 65), 40 s: touches 2 against BACK's 3, the source in 7 and 7, and about 3 to 4 s later. Not good enough, and dropped.
- The version of 37.3, on the nine and three of those twelve, 7 s: 3 touches of 12, all by a leaf head on. A threshold of 6 was no better in kind (2).
- Then nothing more was changed, and it flew in 16 fresh gardens (seeds 66 to 89), 40 s: touches 4 against BACK's 8, in the first 10 s 0 against 4; the source in 9 against 8, some 3 s later. Three gardens where BACK found the source were lost and four won.

### 37.3 What is built

**WARY** is 36's BACK with two things changed. Its eyes turn it at a flow of 8, not 12. And when they have turned it, the first 15 cm across the wind of its way out go at 45 degrees down the wind, so that it backs off 15 cm; the rest of the 60 go straight across as before, and the way up is 15 cm longer, 75.

### 37.4 The runs (none flown or looked at)

- The birch as in 36.4, dry, eyes open at 32 looks a lens, **40 s**, in the first 40 gardens from seed 7001 whose SEES flight without a picture touches the birch within 25 s: BACK and WARY, 80 flights.
- Open air, no birch, eyes open, dry, 25 s: WARY on seeds 7501 to 7512, 12 flights. Not practised.

An **early touch** is one in the first 10 s.

### 37.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| V1 | WARY has at least 4 early touches fewer than BACK | 76 % |
| V2 | WARY has at most 6 early touches of 40 | 88 % |
| V3 | WARY finds the source in at most 2 gardens fewer than BACK | 76 % |
| V4 | WARY touches the birch, early or late, in at most 12 of 40 | 88 % |
| V5 | Where both find the source, WARY's middle find is at least 1 s later than BACK's | 88 % |
| V6 | In open air its eyes turn WARY in at most 3 of 12 flights | 80 % |

**The claim,** TURNING SOONER PAYS: supported if V1 and V3 hold; refuted if WARY has no fewer early touches than BACK; else undecided. How sure: 60 %.

**What it will not say.** That WARY finds the source more often: practice does not show it. That a fly's threshold is 8. And all that 36.5 says it will not.

### 37.6 Between the registration and the run

- **37.3 says it backs off 15 cm; it is 11.** The slant ends when it has gone 15 cm across, but the first 100 ms after any turn of the eyes are flown straight (35.3), and that is part of the 15. The practice fly did the same, so the fly stays as it was practised; the words were wrong. The way up is 75 cm, as written.
- The built fly is the practice's: fed the same made-up pictures, alarms and smells, both flew the same way to a billionth of a cm in 60 flights with 611 turns on the flow.
- Nothing registered has moved, and no run of section 37 has been flown or looked at.

### 37.7 RESULT (one run, 2026-12-28, `brain/flyDay-stage14f.node.json`, committed unread at 8c353a8e8)

92 of 92 runs, 135 minutes. **6 of 6 held. TURNING SOONER PAYS SUPPORTED,** with V1 exactly on its line.

| id | result | what came out | how sure I was |
|---|---|---|---|
| V1 | **HELD** | Touches in the first 10 s: WARY 2, BACK 6; four fewer were asked for | 76 % |
| V2 | **HELD** | WARY has 2 early touches of 40 | 88 % |
| V3 | **HELD** | The source: WARY 34, BACK 31 of 40; two fewer were allowed | 76 % |
| V4 | **HELD** | WARY touches the birch, early or late, in 5 of 40 (BACK in 8) | 88 % |
| V5 | **HELD** | Of the 27 gardens where both find it, the middle find is WARY's 21.44 s, BACK's 20.22 s | 88 % |
| V6 | **HELD** | In open air its eyes turn WARY in 0 of 12, and it finds the source in all 12 | 80 % |

**What was seen besides (not registered).**

- The lines set before were met, but the numbers are small. Early touches: 5 gardens where only BACK touches (7003, 7004, 7006, 7022, 7040), 1 where only WARY does (7037), 1 where both do (7058). By chance alone a split at least that uneven, either way, comes up in 22 of 100.
- That WARY finds the source more often is NOT shown. It gains 7 gardens (7004, 7006, 7015, 7019, 7022, 7039, 7040) and loses 4 (7028, 7035, 7037, 7042); a split at least that uneven comes up in 55 of 100 by chance.
- It costs time. Where both find it, garden by garden, WARY is later in 19 of 27 and sooner in 8; the middle difference is 1.72 s.
- What is left at the birch. WARY's two early touches: in 7037 it went round once and its eyes said nothing more until it touched, 5.4 s later; in 7058 they turned it 0.34 s before the touch, too late. Its three late ones (7003, 7028, 7035) came at 14 to 25 s, upwind of the trunk, where it casts on the source's side of the crown; BACK found the source in the last two.
- The sixth failure of WARY, 7042, touched nothing: it ended 99 cm across the wind after three ways round.

## 38. STAGE 14g REGISTRATION: past the birch, up the wind (2026-12-28, written after the practice of 38.2 and before any of its code is in the tree; Keith: "Work on late touches")

### 38.1 Why

3 of the 6 flights of WARY that failed in 37 touched the birch late, at 14 to 25 s (7003, 7028, 7035). They were flown again and read tick by tick. All three come of 37's own rule. The fly had got past the birch, was on the source's side of it, and its eyes turned it from the crown beside it. It then did what it does after any turn of the eyes: it backed off 45 degrees DOWN the wind. In front of the birch that is away from it; past the birch that is into it.

What tells the two apart is there in the fly: which eye the flow was on, and which way the wind blows. If what it was turned from lies down the wind, it is already past it. The rule is ours, found by practice on one tree; no source for it was looked for in the literature.

### 38.2 Seen before this was written (practice, a scratch script outside the tree; eyes open, 8 looks a lens but for the first flights read)

- Eight gardens where WARY had failed: 66, 68, 79, 81 of 37.2, and 7003, 7028, 7035, 7042 of the registered run, open since it was read. Up the wind 30 cm or 45 cm: one late touch of 8 either way (7035), and the source in 4 and 4. In 7035 a branch at its side turned the fly on its climb, and it took that for a tree ahead and backed off into the crown again. So a climb, once begun, is now finished whatever turns it: 7035, 79, 81 and 7028 flown again, no touch, the source in 2.
- Then nothing more was changed, and it flew in 24 fresh gardens (seeds 102 to 137), 40 s: the source in 21 against WARY's 17, touches after the first 10 s 0 against 2, in the first 10 s 2 and 2 (the same flights). The rule came into play in 13 of the 24. In 9 of those both found the source, and the middle one of the nine differences is 8.5 s in the new fly's favour.
- It is not a cure for everything: 81 and 133 did not touch and did not find the source in 40 s.

### 38.3 What is built

**PAST** is 37's WARY with one thing changed. When its eyes turn it, it takes what they saw to lie 45 degrees off its nose, on the side it is turned from. If that points down the wind (a cosine under -0.1 to upwind) it is past it: it does not go out and round, but flies 45 cm straight up the wind, and then casts back to where it last smelt anything and 30 cm beyond, as after any way round. If its eyes turn it again on that climb, it is still past, and the 45 cm begin anew. Everywhere else it is WARY. The record counts how often it was past (`pasts`).

### 38.4 The runs (none flown or looked at)

- The birch as in 37.4, dry, eyes open at 32 looks a lens, **40 s**, in the first 60 gardens from seed 8001 whose SEES flight without a picture touches the birch within 25 s: WARY and PAST, 120 flights.
- PAST flies first. Until its rule first comes into play it IS WARY, tick for tick. So where the rule never came into play WARY is not flown a second time: its line is PAST's, marked `same`. Where it did, WARY flies its own.

A **late touch** is one after the first 10 s.

### 38.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| Z1 | PAST has at least 3 late touches fewer than WARY | 74 % |
| Z2 | PAST has at most 3 late touches of 60 | 88 % |
| Z3 | PAST finds the source in at least 2 gardens more than WARY | 80 % |
| Z4 | PAST finds the source in at least 46 of 60 | 84 % |
| Z5 | WARY finds it and PAST does not in at most 3 gardens | 85 % |
| Z6 | The rule comes into play in at least 20 of 60 gardens | 90 % |
| Z7 | Where it does and both find the source, the middle one of the differences is at least 4 s in PAST's favour | 85 % |

**The claim,** KNOWING IT IS PAST PAYS: supported if Z1 and Z3 hold; refuted if PAST has no fewer late touches and finds the source in no more gardens; else undecided. How sure: 64 %.

**What it will not say.** Anything of the early touches, which this rule does not reach. That a fly does this. And all that 37.5 says it will not.

### 38.6 Between the registration and the run

- **38.3 says that after the climb it casts back to where it last smelt anything. That is so only half the time.** A turn of its eyes from across the wind leaves it facing straight up the wind, with no side to go back from, so it casts to a first side of its own, the same one all flight: 30 cm beyond where it last smelt anything if that lies on that side, 30 cm from where it is if not. The practice fly did the same, so the fly stays as it was practised; the words were wrong. Whether it would do better turning to the side of the smell is not tried here.
- The built fly is the practice's: fed the same made-up pictures, alarms and smells, both flew the same way to a billionth of a cm in 60 flights, in which the rule came into play 377 times.
- Nothing registered has moved, and no run of section 38 has been flown or looked at.

### 38.7 RESULT (one run, 2026-12-29, `brain/flyDay-stage14g.node.json`, committed unread at 34c8c7010)

120 of 120 runs, 198 minutes: 99 flown, 21 of WARY's the same as PAST's because the rule never came into play. **5 of 7 held. KNOWING IT IS PAST PAYS SUPPORTED,** with Z1 exactly on its line; the two that missed are the two that said how good the new fly would be.

| id | result | what came out | how sure I was |
|---|---|---|---|
| Z1 | **HELD** | Touches after the first 10 s: PAST 6, WARY 9; three fewer were asked for | 74 % |
| Z2 | **MISSED** | PAST has 6 late touches of 60; at most 3 were allowed | 88 % |
| Z3 | **HELD** | The source: PAST 45, WARY 34 of 60; two more were asked for | 80 % |
| Z4 | **MISSED** | PAST finds it in 45 of 60; 46 were asked for | 84 % |
| Z5 | **HELD** | WARY finds it and PAST does not in 3 (8003, 8029, 8081); 3 were allowed | 85 % |
| Z6 | **HELD** | The rule comes into play in 39 of 60 | 90 % |
| Z7 | **HELD** | In the 19 of those where both find it, the middle difference is 7.15 s in PAST's favour | 85 % |

**What was seen besides (not registered).**

- What the rule surely buys is the source, not the touches. It gains 14 gardens (8010, 8014, 8015, 8016, 8028, 8031, 8036, 8055, 8057, 8060, 8061, 8067, 8076, 8078) and loses 3; a split at least that uneven, either way, comes up in about 1 of 100 by chance. Where both find it, PAST is sooner in 17 of 19.
- That it touches the birch less, late, is NOT shown. In 6 gardens only WARY touches late (8014, 8015, 8031, 8055, 8067, 8072), in 3 only PAST does (8003, 8070, 8081), in 3 both do (8021, 8032, 8034); a split at least that uneven comes up in 51 of 100 by chance.
- PAST's six late touches are of two kinds. In 8021, 8032 and 8034 the rule never came into play: the eyes last spoke 11.7 s, 1.3 s and 7.4 s before the touch, and then said nothing. In the other three it had: in 8003 the fly touched 0.5 s into its climb, its eyes silent; in 8070 they spoke 0.01 s before the touch, too late; in 8081 they turned it twice on the climb, the last time 0.02 s before. So a climb is not always clear of the crown.
- PAST's other failures: 7 early touches, in the same seven gardens as WARY's (8013, 8027, 8045, 8069, 8073, 8079, 8083), and 2 that ran out of time without touching (8029, 8072). WARY ran out of time in 10.
- Early and late together PAST touches in 13. In 6 of them its eyes had said nothing for over a second, or never spoke (8013, 8021, 8032, 8034, 8069, 8073); in 6 they spoke 0.3 s before the touch or less (8027, 8045, 8070, 8079, 8081, 8083); in 8003 it was 0.54 s. Either way it is seeing the tree in time that fails, more than where the fly goes afterwards.
- The practice flattered it: late touches 0 of 24 there, 6 of 60 here. These gardens were harder for WARY too, which found the source in 34 of 40 in 37 and in 34 of 60 here. They are other gardens at the same looks, so no more is made of it.

## 39. STAGE 14h REGISTRATION: seeing the birch in time (2026-12-29, written after the practice of 39.2 and before any of its code is committed; Keith: "Yes", to working next on the fly seeing the birch in time)

### 39.1 Why, and what is published

PAST touched the birch in 13 of 60 gardens in 38. All 13 flights were flown again, the same to the tick, and what every lens saw was kept. Two things, both in how the fly sees, cover most of them:

- **It is blind straight ahead.** The flow of 14a leaves out the front 15 degrees of each eye. In 8027 and 8073 a leaf stood within 7 degrees of dead ahead from 45 cm down to 9 cm, and the flow never passed 5. In 8021 and 8069 it was a twig within about 20 degrees of it, and in 8034 a leaf straight ahead and 20 to 40 degrees below.
- **It is blind after a turn.** A turn of 0.1 s and the 0.1 s after it are flown without eyes, up to 8 cm of the way. In 8013, 8045 and 8079 the turn pointed the fly at a leaf 8 to 15 cm off.

Flying fruit flies do turn away from things ahead of them: in free flight, a fly that steers at an object and does not land on it makes a saccade away from it when it is about 33 degrees wide (van Breugel and Dickinson 2012, doi 10.1242/jeb.066498). On a tether, expansion to the side brings on the turn and expansion in front the landing (Tammero and Dickinson 2002, doi 10.1242/jeb.205.18.2785); our fly has no landing. Both abstracts were read on PubMed. The detector, its numbers and the slowing are ours.

### 39.2 Seen before this was written (practice, a scratch script outside the tree; eyes open, 8 looks a lens unless said)

- **The detector on the kept pictures.** Slower ones, tried because what is near dead ahead spreads slowly, were worse. 14a's own, given pairs of lenses that point outward from straight ahead within 25 degrees, first stood over its line 0.2 to 0.4 s before the touch in 6 of the 13, less than 0.2 s before it in 4, and not at all in 3 (8013, 8069, 8079).
- **Eyes on at once after a turn:** the fly spins on the spot. Dropped.
- **On the 7 early ones, 12 s:** touches 6 as it was, 4 with the detector, 3 with the slowing after turns, 0 with both.
- **Both, in 24 fresh gardens:** touches 0 against PAST's 1, but the source in 20 against 22 and the middle find 6 s later. So three things were changed. (1) Picking up speed in one jump set off the escape circuit in 3 of the 24; it now gains 1 cm/s a tick, and none did. (2) Dead ahead while flying across the wind made it go all the way round again; it now goes up the wind. (3) On that climb it turned from a twig and 2 cm on was back at it; it now keeps its new way for 0.4 s.
- **Then nothing more was changed,** and it flew in 24 more fresh gardens (seeds 182 to 215), 40 s, at the full 32 looks a lens: touches in 1 against PAST's 5, the source in 21 against 19 (five gardens won, three lost), and where both find it the middle difference is 3.9 s in PAST's favour. In open air, 6 flights, its eyes never turned it.

### 39.3 What is built

**AHEAD** is 38's PAST with two things added.

- **It sees ahead.** The same detectors as the flow's, on pairs of lenses that lead outward from straight ahead, the inner one within 25 degrees of it. When both halves together pass 4, and neither the alarm nor the flow has turned it, it turns 90 degrees away from the half with more. If it was flying up the wind it goes round, as before. If not (a cosine of its heading to upwind under 0.5), or if it is on its climb already, it goes up the wind as when it is past, but keeps its new way for 0.4 s first.
- **It is slow while it is blind.** In a turn and for the 0.1 s after it, it flies at 15 cm/s, and then gains 1 cm/s a tick up to its speed.

### 39.4 The runs (none flown or looked at)

- The birch as in 38.4, dry, eyes open at 32 looks a lens, **40 s**, in the first 60 gardens from seed 9001 whose SEES flight without a picture touches the birch within 25 s: PAST and AHEAD, 120 flights.
- Open air, no birch, eyes open, dry, 25 s: AHEAD on seeds 9501 to 9512, 12 flights.

### 39.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| A1 | AHEAD touches the birch in at least 6 gardens fewer than PAST | 78 % |
| A2 | AHEAD touches it in at most 6 of 60 | 86 % |
| A3 | AHEAD finds the source in no fewer gardens than PAST | 82 % |
| A4 | AHEAD finds the source in at least 47 of 60 | 84 % |
| A5 | Where both find it, the middle one of the differences is at most 6 s in PAST's favour | 88 % |
| A6 | What is dead ahead turns it in at least 50 of 60 gardens | 92 % |
| A7 | In open air its eyes turn AHEAD in at most 3 of 12 flights | 92 % |

**The claim,** SEEING AHEAD PAYS: supported if A1 and A3 hold; refuted if AHEAD touches the birch in no fewer gardens than PAST; else undecided. How sure: 66 %.

**What it will not say.** Which of the two additions does how much: that was seen in practice only, on seven gardens. That a fly sees with these detectors or slows like this. That it is quicker: practice says it is slower. Anything of rain. And all that 38.5 says it will not.

### 39.6 Between the registration and the run

- **Two figures in 39.1 and 39.2 were wrong as registered and were put right before the code was committed;** they are of what was seen before, not forecasts. The detector passed its line 0.2 s or more before the touch in 6 of the 13 and not 7, and in 8034 the leaf was not within 20 degrees of straight ahead but 20 to 40 below it. So of the 13, the detector alone could have helped about half.
- The 45 cm of the climb do not count what the fly gains in turning into it, about 1 cm; if its new way leads down the wind, what it loses there is made up. The practice fly did the same.
- The built fly is the practice's: the same 164 pairs of lenses, and fed the same made-up pictures, alarms and smells both flew the same way to a billionth of a cm in 60 flights, with 478 turns on the flow, 692 on what was ahead and 118 on alarms.
- PAST in these runs is 38's, unchanged.
- Nothing registered has moved, and no run of section 39 has been flown or looked at.
- The gate had 177 rows before the run. Of 40 planted faults 39 are red; four were not at first, and a row was added for one and three were sharpened. The fortieth changes nothing: how far aside the front pairs may point gives the same 164 pairs at any limit from 0.2 of a radian up.

### 39.7 RESULT (one run, 2026-12-29, `brain/flyDay-stage14h.node.json`, committed unread at 8da5d1539)

132 of 132 runs, 207 minutes. **7 of 7 held. SEEING AHEAD PAYS SUPPORTED,** with A1 exactly on its line.

| id | result | what came out | how sure I was |
|---|---|---|---|
| A1 | **HELD** | Gardens where it touches the birch: AHEAD 4, PAST 10; six fewer were asked for | 78 % |
| A2 | **HELD** | AHEAD touches it in 4 of 60; 6 were allowed | 86 % |
| A3 | **HELD** | The source: AHEAD 52, PAST 48 of 60 | 82 % |
| A4 | **HELD** | AHEAD finds it in 52 of 60; 47 were asked for | 84 % |
| A5 | **HELD** | In the 44 where both find it, the middle difference is 2.27 s in PAST's favour; 6 were allowed | 88 % |
| A6 | **HELD** | What is dead ahead turns it in 54 of 60 | 92 % |
| A7 | **HELD** | In open air its eyes turn it in 0 of 12 | 92 % |

**What was seen besides (not registered).**

- The claim holds by its rule, but these 60 gardens alone do not make chance unlikely. Only PAST touches in 8 (9006, 9009, 9013, 9028, 9051, 9068, 9079, 9088), only AHEAD in 2 (9027, 9069), both in 2 (9005, 9060); a split at least that uneven, either way, comes up in about 11 of 100 by chance.
- That it finds the source more often is NOT shown. It gains 8 (9009, 9013, 9028, 9047, 9051, 9068, 9079, 9088) and loses 4 (9017, 9027, 9034, 9069); that comes up in 39 of 100.
- That it is slower is the surest of all: later in 31 of the 44, sooner in 13, which comes up in about 1 of 100.
- AHEAD's eight failures are four touches and four flights that ran out of time (9006, 9017, 9031, 9034). In 9017 and 9034 PAST found the source, so there the new caution cost it; in 9006 it saved the touch and still did not arrive.
- Its four touches: in 9005 its eyes never spoke before it, as PAST's did not; in 9027 and 9060 they had last spoken 0.31 s and 0.55 s before; in 9069 what was dead ahead turned it 0.02 s before, too late.
- PAST's ten: its eyes never spoke in 9005 and 9028 and were silent for 7 s in 9013; in the other seven they spoke 0.3 s before or less. It is the picture of 38.7 again, in new gardens.
- PAST found the source in 48 here and in 45 of 38's gardens, so the two sets are about as hard.

## 40. STAGE 14i REGISTRATION: the flights that run out of time (2026-12-29, written after the practice of 40.2 and before any of its code is committed; Keith: "Yes", to working next on them)

### 40.1 Why

Four of AHEAD's eight failures in 39 were flights that ran out of time (9006, 9017, 9031, 9034). All four were flown again, the same to the tick. After its last turn by the eyes the fly climbs 45 cm up the wind, which often takes it past the source, where there is no smell. Then:

- **It looks in the wrong place.** Its first leg goes to the side it did not go round by, whether or not the smell was there: in 9006 that was away from it. And it goes back to where it smelt anything LAST, which in the others was a stray whiff at the edge of the plume from far down the wind.
- **It looks there too long.** Five legs, each 10 cm longer than the last, take 6 to 9 s before it goes back down the wind, and up there none of them can meet anything.

### 40.2 Seen before this was written (practice, a scratch script outside the tree; eyes open, dry, 40 s)

- **In the 60 gardens of 39, used before, at 4 looks a lens.** Three changes together (to the side the smell is on; the place taken as a running mean with a weight of 0.02 a tick; one leg and not five after a climb): the source in 53 against AHEAD's 49, out of time in 0 against 4, touches 7 and 7. In the first 24 of them the changes were also flown apart: each alone did less.
- **How long it remembers.** A weight of 0.05 was plainly worse (29 of 36 against 34); 0.01 was a little quicker than 0.02. In 37 gardens, chosen because the change had mattered or lost time there, 0.005 was the quickest of 0.02, 0.01 and 0.005; two legs in place of one, and a leg 15 cm longer, were no better.
- **Then nothing more was changed,** and 0.005 flew in 24 fresh gardens (seeds 216 to 248) at the full 32 looks a lens: out of time in 0 against AHEAD's 2, the source in 20 against 19 (two won, one lost), touches 4 against 3. Where both find it, it is sooner in 8, later in 4 and the same in the rest; the middle difference is none, and the mean over all 24 is 0.3 s in AHEAD's favour.

So it is a fly that gets lost less, not a quicker one, and that is all that is claimed.

### 40.3 What is built

**SEEK** is 39's AHEAD with three things changed. All are ours; none is a published reflex.

- **It remembers the middle.** The place it goes back to is a running mean of how far across the wind it was in each tick it smelt anything, with a weight of 0.005 for each new tick (the first tick counts whole), and not where it smelt anything last.
- **It goes to that side.** When a way round or a climb ends, its first leg goes towards that place and 30 cm past it, on whichever side it lies. A leg down the wind ends with the same.
- **After a climb it looks once.** If it was past what turned it (section 38), it goes down the wind after one leg without the smell, not five. After a way round, and in a cast that begins because it lost the smell, five as before.

Until its first way round or climb ends it is AHEAD to the tick.

### 40.4 The runs (none flown or looked at)

- The birch as in 39.4, dry, eyes open at 32 looks a lens, 40 s, in the first **80** gardens from seed 10001 whose SEES flight without a picture touches the birch within 25 s: AHEAD and SEEK, 160 flights.
- None in open air: where its eyes never turn it SEEK is AHEAD, and the gate shows that.

### 40.5 Forecasts

Out of time: neither the source nor the birch in 40 s.

| id | forecast | how sure |
|---|---|---|
| S1 | SEEK runs out of time in at least 3 gardens fewer than AHEAD | 80 % |
| S2 | SEEK runs out of time in at most 2 of 80 | 90 % |
| S3 | SEEK finds the source in no fewer gardens than AHEAD | 86 % |
| S4 | SEEK finds it in at least 64 of 80 | 88 % |
| S5 | SEEK touches the birch in at most 2 gardens more than AHEAD | 88 % |
| S6 | Where both find it, the middle one of the differences is at most 1.5 s in AHEAD's favour | 90 % |

**The claim,** LOOKING NEARER PAYS: supported if S1 and S3 hold; refuted if SEEK runs out of time in no fewer gardens than AHEAD; else undecided. How sure: 74 %.

**What it will not say.** Which of the three changes does how much. That it is quicker: practice says it is not. Anything of the touches, which these changes are not about. That a fly remembers a place like this. And all that 39.5 says it will not.

### 40.6 Between the registration and the run

- The built fly is the practice's: fed the same made-up pictures, alarms and smells both flew the same way to the last digit in 60 flights of 40 s, half of them SEEK's and half AHEAD's. SEEK's 30 had 151 turns on the flow, 117 on what was ahead and 34 on alarms, with 250 climbs and 37 legs down the wind.
- AHEAD in these runs is 39's, unchanged.
- Of 36 planted faults all are red, two of them only after a row was made sharper.
- Nothing registered has moved, and no run of section 40 has been flown or looked at.

### 40.7 RESULT (one run, 2026-12-29, `brain/flyDay-stage14i.node.json`, committed unread at d0007e0fb)

160 of 160 runs, about 5 hours 40 minutes with other work beside them. **6 of 6 held. LOOKING NEARER PAYS SUPPORTED.**

| id | result | what came out | how sure I was |
|---|---|---|---|
| S1 | **HELD** | Out of time: SEEK 0, AHEAD 9; three fewer were asked for | 80 % |
| S2 | **HELD** | SEEK runs out of time in 0 of 80; 2 were allowed | 90 % |
| S3 | **HELD** | The source: SEEK 73, AHEAD 63 of 80 | 86 % |
| S4 | **HELD** | SEEK finds it in 73 of 80; 64 were asked for | 88 % |
| S5 | **HELD** | The birch: SEEK touches it in 7, AHEAD in 8 | 88 % |
| S6 | **HELD** | In the 63 where both find it, the middle difference is 1.05 s in SEEK's favour; 1.5 s in AHEAD's was allowed | 90 % |

**What was seen besides (not registered).**

- It wins ten gardens and loses none. All nine in which AHEAD ran out of time (10007, 10031, 10035, 10055, 10069, 10075, 10079, 10086, 10111) SEEK finds the source, and in 10020 it misses the birch that AHEAD touches. Ten against none comes up in about 2 of 1000 by chance.
- It IS quicker here, which practice did not show and 40.5 did not claim: sooner in 37 of the 63, later in 11, the same in 15, 2.6 s sooner in the mean. A split at least that uneven comes up in about 2 of 10,000. Half its finds come within 20.7 s and the last at 27.6 s, so none was near the 40 s it had.
- It goes back down the wind 23 times against AHEAD's 48, with as many casts (225 and 227).
- All that is left is the birch. SEEK's seven failures are seven touches, each the same as AHEAD's to the tick (10004, 10036, 10039, 10056, 10058, 10074, 10101): what this stage changed had no part in them.
- In those seven its eyes never spoke in 10036; they had been silent for 7.6 s in 10039, 5.8 s in 10074 and 3.1 s in 10056; and in 10004, 10058 and 10101 they had last spoken 0.25 s to 0.44 s before. So four of seven are birches it did not see coming, and three are turns that came too late.

## 41. STAGE 19c REGISTRATION: why bitter tips his brain over (2026-12-29, written after the exploring of 41.2 and before any of its code is committed; Keith: "The bitter taste question in the fly brain", "Finding the cause comes before building the meal into the fly's day")

### 41.1 Why

31.9 left half of the published result open. With his bitter cells driven, his brain ran away in most trials, so nothing could be said about whether bitter holds sugar back. A runaway is a state of the model, not of a fly.

### 41.2 What the exploring found (in scratch, seeds 0 to 5, scores nothing)

- **It starts in one small group.** The brain sits at about 250 spikes in 10 ms and then, within some 40 ms, goes to about 4,500 and stays there. In 6 of 6 bitter trials the first cells up are the 30 of type lLN1_bc, local neurons of the antennal lobe, the smell centre. The Kenyon cells and PAM cells that make up most of the runaway come later.
- **It needs them.** With those 30 silenced, seeds 0, 1 and 3 stay calm at about 24,000 spikes. With all 4,064 Kenyon cells silenced, all three still run away.
- **It needs the synapses they make on each other.** With only those 420 connections cut, or at 0.8 or 0.9 of their weight, the same seeds stay calm; with nothing changed they run away.
- **Their sign is not the error.** The male's release calls the type cholinergic, and so does the literature column of FlyWire's annotations. They do excite.
- **He has more of it than she has.** His 30 make 86,864 synapses on each other. At the scale of 31.2 (k = 1.746) that is 49,746 of hers. Her 30 make 40,546 (FlyWire v783, proofread connections, Zenodo 10676866, file sha256 `24f960ae3e7d4f8c…`; types from the annotations 31.2 names). So one number for all his synapses leaves this loop 1.23 times as strong as hers.

### 41.3 The run

His central brain, the drive and the weight of 31.2, one second from rest, **seeds 10 to 19**, which no arm on his wiring has used. LOOP means: the synapses of his lLN1_bc on his lLN1_bc are multiplied by 40,546 × k / 86,864 = 0.8151, so that the loop is as strong as hers. SHAM means: the same factor on the synapses of his KCg-m on his KCg-m, 414,893 of them, nearly five times as many and in the cells that carry the runaway. A trial **runs away** when it passes 77,453 spikes (31.3's bar); it is stopped there.

Six arms of ten: bitter; bitter with LOOP; bitter with SHAM; sugar; sugar with LOOP; sugar and bitter with LOOP. MN9's rate is the mean of both cells.

| row | question | bar | forecast |
|---|---|---|---|
| **AGAIN** | does bitter tip him over with new seeds? | at least 5 of 10 bitter trials run away | 0.92 |
| **LOOP** | is it that loop? | at most 1 of 10 runs away with LOOP | 0.88 |
| **SHAM** | would the same cut elsewhere do? (it should not) | at least 5 of 10 run away with SHAM | 0.85 |
| **SUGAR** | does sugar still work with LOOP? | MN9 at 20 Hz or more, and at most 1 of 10 runs away | 0.80 |
| **BOTH** | do sugar and bitter together stay calm? | at most 1 of 10 runs away with LOOP | 0.75 |
| **HOLDS** | does bitter hold sugar back? | MN9 with both at most 0.8 times sugar's, both with LOOP. NOT WEIGHED if SUGAR or BOTH misses | 0.88 |

**The claim: "THE RUNAWAY IS HIS lLN1_bc LOOP"**. SUPPORTED if AGAIN, LOOP and SHAM all come. REFUTED if AGAIN comes and LOOP misses. UNDECIDED otherwise.

**What it cannot say.** The factor was chosen after seeing that a weaker loop stays calm, so only the seeds are new, not the idea. That his loop is stronger may be the animal, the way its synapses were found, or the one scale; this run does not tell them apart. HOLDS says what the model does with a loop of her strength, not what a fly does.

**The order:** this section, then the code, then the run (committed unread), then the read, once. Files: `tools/flyTasteLoop.mjs` runs and reads; `tools/ship/flyTasteLoop-selfcheck.mjs` holds it.

### 41.4 RESULT (one run, 2026-12-29, `brain/flyDay-stage19c.run.json`, sha256 `a81c9384cd6bfba7…`, committed unread at 40e04ebf65)

60 of 60 trials. **THE RUNAWAY IS HIS lLN1_bc LOOP: REFUTED** by the bar set before the run: with the loop at her strength 2 of 10 bitter trials still ran away, and 1 was allowed. The verdict is **REFUTED** and stays so.

| row | result | what came out | forecast |
|---|---|---|---|
| AGAIN | **CAME** | 8 of 10 bitter trials ran away | 0.92 |
| LOOP | **MISSED** | 2 of 10 ran away with LOOP (seeds 12 and 19) | 0.88 |
| SHAM | **CAME** | 7 of 10 ran away with the same cut in KCg-m | 0.85 |
| SUGAR | **CAME** | MN9 at 30.40 Hz, none ran away | 0.80 |
| BOTH | **MISSED** | 2 of 10 ran away with LOOP (seeds 14 and 17) | 0.75 |
| HOLDS | **NOT WEIGHED** | BOTH missed. MN9 was at 0.00 Hz with both and 30.40 with sugar | 0.88 |

Brier 0.2812 over 5.

**What it says**

- **The loop is much of the cause and not all of it.** The cut took the runaways from 8 in 10 to 2 in 10; nearly five times as many synapses cut by the same share elsewhere left 7. But a loop of her strength does not make his brain safe, and that was the claim.
- **Three practice seeds promised too much.** In 41.2 all of them stayed calm even at 0.9. I was 88 % sure of LOOP on that.
- **Sugar does not use the loop at all:** its ten trials are the same to the spike with it and without.

**Seen after the read** (not registered, scores nothing)

- In the two bitter trials that still ran away the same 30 cells are the first up, with their neighbours of the lobe (lLN2X12, lLN2P_b, lLN2P_c, lLN2T_a). At 0.65 of the loop seed 12 stays calm and seed 19 does not. So what is over the edge is the lobe's local network, which that loop is the strongest part of. By 41.2's files his neighbours too take in more excitation than hers after the one scale: lLN2P_c 4,307 against 2,585, lLN2P_b 3,959 against 2,633, lLN2X12 3,420 against 2,242.
- In the eight trials with sugar and bitter that stayed calm MN9 did not fire once, where sugar alone gives the left cell 54 to 66 spikes. With 31.9's five that makes 13 calm trials of 13 in which bitter held sugar back. They are sorted after the fact, so it is still a hint.

**What is next, if anybody wants it:** a scale for the antennal lobe by itself, set by 31.2's own rule from the lobe's cells and not by whether it stays calm; registered with new seeds. Until then the meal in the fly's day can use sugar, which works, and should not use bitter.

## 42. STAGE 14j REGISTRATION: heeding what is ahead (2026-12-29, written after the practice of 42.2 and before any of its code is committed; Keith: "I'd first find out why the eyes stay silent, then register a fix and fly it in new gardens", which he asked for)

### 42.1 Why the eyes stayed silent

All seven of SEEK's touches in 40 were flown again, the same to the tick, with what every lens saw kept. The eyes were not blind: the leaf or twig ahead did spread in them. But it is thin, few lenses see it, and what both halves ahead gave together came to 1.2 to 3.8 where the fly turns at 4 (section 39's line). With nothing within 30 cm the same signal stays under 0.31 in 99 of 100 ticks and never passed 0.86. A line of 1.12 would have spoken 5 to 51 ticks before each of the seven touches.

### 42.2 Seen before this was written (practice, a scratch script outside the tree)

- **Not better:** a wider cone (40, 55 and 70 degrees), the flow taken in further round, and slowing down when something is ahead (10039 was then touched later, and not missed).
- **A line of 1.2 instead of 4** in all 80 gardens of section 40, 23 of them at 32 looks a lens and 57 at 4: the birch in **4** where SEEK touched it in 7, the source in 76 against 73, out of time in 0. Where both find it the mean difference is 0.24 s in its favour.
- **Five of the seven were rescued, and that says little.** SEEK touches the birch in one garden in eleven, so nearly any other way through the same garden would miss it. Two gardens SEEK got through are touched now (10057, 10064). After the first 24 flights a rule was written down before the rest were flown: no registration with more than 4 touches in the 80. It came to 4.
- What is left are twigs below or beside its way, which a view of what is dead ahead does not hold.
- 4 against 7 is well within luck. That is why this run has three times the gardens.

### 42.3 What is built

**HEED** is 40's SEEK with one number changed: what both halves ahead together turn it at is 1.2 and not 4. Ours; no published reflex. Until something is ahead that passes 1.2 it is SEEK to the tick.

### 42.4 The runs (none flown or looked at)

The birch as in 40.4, dry, eyes open, 40 s, in the first **240** gardens from seed 11001 whose SEES flight without a picture touches the birch within 25 s: SEEK and HEED, 480 flights. At **4** looks a lens and not 32: both flies alike, a third of the time, and so three times the gardens for less than the last run took. What it says is therefore of flies with that coarser picture.

### 42.5 Forecasts

| id | forecast | how sure |
|---|---|---|
| T1 | HEED touches the birch in at least 4 gardens fewer than SEEK | 67 % |
| T2 | HEED touches it in at most 19 of 240 | 82 % |
| T3 | HEED finds the source in no fewer gardens than SEEK | 80 % |
| T4 | HEED runs out of time in at most 4 of 240 | 93 % |
| T5 | Where both find it, the middle one of the differences is at most 1 s in SEEK's favour | 93 % |

**The claim,** HEEDING PAYS: supported if T1 and T3 hold; refuted if HEED touches the birch in no fewer gardens than SEEK; else undecided. How sure: 64 %.

**What it will not say.** That 1.2 is the best line: no other was flown through the 80. Anything of twigs below it. Anything of rain, wind or 32 looks. That a fly turns at such a line.

### 42.6 Between the registration and the run

- The built fly is the practice's: three of its gardens flown again (10008, 10010, 10064) end on the same tick in the same way.
- The 240 gardens were drawn once, seeds 11001 to 11368, and the seeds passed over are a list in the code; the gate draws the first 48 again.
- SEEK in these runs is 40's, unchanged, but at 4 looks a lens like HEED.
- Of 16 planted faults all are red.
- Nothing registered has moved, and no run of section 42 has been flown or looked at.

### 42.7 RESULT (one run, 2026-12-30, `brain/flyDay-stage14j.node.json`, sha256 `853295e6e957ef80…`, committed unread at ce1f4d5dbc)

480 of 480 flights. **HEEDING PAYS SUPPORTED** by the bar set before the run.

| row | result | what came out | forecast |
|---|---|---|---|
| T1 | **HELD** | the birch touched in 12 gardens by HEED and in 17 by SEEK, 5 fewer where 4 were asked | 0.67 |
| T2 | **HELD** | 12 of 240 | 0.82 |
| T3 | **HELD** | the source found in 228 against 222 | 0.80 |
| T4 | **HELD** | out of time in 0 of 240 (SEEK in 1) | 0.93 |
| T5 | **HELD** | 0.00 s, over the 213 gardens where both find it | 0.93 |

Brier 0.0382 over 5.

**What it says**

- **HEED passes, by one garden more than it had to.** It costs nothing that was measured: no more time, no flight without an end, no fewer sources.
- **It is not proof that it touches less.** The bar was a count and not a test of luck.

**Seen after the read** (not registered, scores nothing)

- Garden by garden: 3 touched by both, 14 by SEEK alone, 9 by HEED alone. Were the two flies alike, a split of 14 to 9 or wider that way would come about one time in five (sign test, one side, p 0.20). The 80 gardens of practice pointed the same way (7 against 4), but the line was picked on them, so they do not count as a second test.
- Only 5 of the 240 gardens are flown alike to the tick: a lower line changes nearly every flight a little, so most of the 14 are another way through and not a rescue at the last moment.

**What is next, if anybody wants it:** the twigs below and beside its way (42.2), which no line for what is dead ahead can see. At 5 touches in 100 gardens a further gain needs many hundred gardens to show.

### 42.8 Tried after the result, and not taken further (2026-12-30, practice in scratch, scores nothing)

Twigs beside its path. In the 240 HEED flights of the run, 51 had a second turn by the eyes within 60 ticks of the first, and those held 7 of the 12 touches. The idea: at such a second turn, fly back the way it came. All 51 gardens were flown again, once with each form of the rule.

| | found the flower | touched the birch | neither in 4000 ticks |
|---|---|---|---|
| as in the run (HEED) | 44 | 7 | 0 |
| back at every quick second turn | 44 | 2 | 5 |
| ...at most once in 400 ticks | 46 | 5 | 0 |

The first form trades touches for a fly that goes back and forth before one twig until its time is up. The second cures that and loses most of the gain, and two of its five touches are in gardens that had gone well. Both are slower to the flower: 10 % and 4 %. **Seven touches against five shows nothing**, and flying the failures again flatters any change. At some 5 touches in 100 gardens a real gain of this size would need many hundreds of new gardens to show, so no run was registered and the rule is not in the tree.

## 43. STAGE 19d REGISTRATION: a meal in the fly's day (2026-12-30, written after the practice of 43.2 and before any of its code is committed; Keith chose it from the list of rounds: "A meal in the fly's day: it tastes sugar and eats")

### 43.1 Why

In the forage act (section 10) a fly that lands on a good flower stands there for 50 ticks, and "fed" is a word. Section 41 closed with: the meal can use sugar, which works, and should not use bitter. So the good flower gets sugar, the bad one is left as it was, and the proboscis goes out when the model's own motor neuron says so.

### 43.2 What the practice found (in scratch, scores nothing)

- **With sugar alone only about 510 to 560 of his 146,271 cells fire at all in a second**, and nearly the same ones each time: seven more trials after the first two added 55 cells to 544.
- **Those cells by themselves do the same.** Cut out with every synapse between them, 600 cells and 32,380 connections gave MN9's spikes, and every cell's count, exactly as the whole brain did, in 4 of 4 trials looked at. Those four were among the nine the cut was made from.
- **It is fast enough for a page:** a second of the fly's time took 0.16 to 0.21 s on one busy core here. The whole brain took about 20.
- **MN9 first fires 46 to 72 ms after the sugar comes** (nine trials), and its longest pause was 34 to 84 ms.
- **A made-up day of twelve landings** of half a second: 450 ms of eating at the first, 70 ms at the last. With the relay pair silenced, 1,170 ms in all against 3,520.

### 43.3 Fixed choices

- **The wiring.** Every cell of his brain that fires in any of 35 one-second trials with sugar alone, at section 31's weight: 22 at 150 Hz (seeds 0, 1 and 200 to 219), 8 at 110 Hz (300 to 307) and 5 at 75 Hz (400 to 404); with the sugar cells, both MN9 and the relay pair whether they fired or not; and every synapse between them. `vendor/male-cns/sugar-circuit.json`, made by `tools/flyMealCut.mjs`.
- **The meal.** While the fly stands on the good flower its 23 sugar cells fire at 150 Hz when hungry and 50 when full, in a straight line between. The proboscis is out for 60 ms after each spike of the left MN9. Food goes in while it is out, and 5,000 ms of that is full. Hungry flies do taste sugar more sharply than fed ones (Inagaki et al. 2012, doi 10.1016/j.cell.2011.12.022); these four numbers are ours.
- **It watches the forage act and changes nothing in it.** The visits, the ticks, the lesson and the return stay as they are, and the gate holds them equal. The bad flower tastes of nothing.
- **The days:** section 10's lives 0 to 99 with RECOV-9; day k's draws use the seed 9000 + k.

### 43.4 Rows

| row | question | bar | forecast |
|---|---|---|---|
| **CUT** | do the cut cells do what the whole brain does, on ten trials that did not make the cut (seeds 600 to 609, 150 Hz)? | the left MN9's spikes within 10 % of the whole brain's in at least 9 of 10 | 0.82 |
| **EATS** | is the proboscis out at a hungry fly's landing? | out at some tick in at least 95 % of each day's first three fed landings, over 100 days | 0.95 |
| **FILLS** | does it eat less as it fills? | the last three fed landings of a day have at most 0.6 times the eating of the first three, all days together | 0.80 |
| **RELAY** | is it the relay that carries it? | with the relay pair silenced the days' eating is at most half | 0.85 |

**The claim: "THE FLY EATS BY ITS OWN WIRING"**. SUPPORTED if CUT, EATS and RELAY all come. REFUTED if EATS or RELAY misses. UNDECIDED otherwise.

**What it cannot say.** The 600 or so cells are the ones that matter for sugar alone; with anything else tasted, smelled or seen the cut says nothing. In one trial of ten in section 31 sugar alone woke 7,222 cells late in the second. The cut cannot do that, and a trial of that kind among the ten may miss. FILLS mostly follows from numbers we chose. Only the left MN9 fires in this model.

**The order:** this section, then the code, then the run (committed unread), then the read, once. Files: `brain/flyMeal.mjs`, `tools/flyMealCut.mjs`, `tools/flyMealRun.mjs` (runs and reads), `tools/ship/flyMeal-selfcheck.mjs`.

### 43.5 RESULT (one run, 2026-12-30, `brain/flyDay-stage19d.run.json`, sha256 `43a81d1df96892cb…`, committed unread at 4b416f4bb6)

Ten whole-brain trials and 100 days, each day flown a second time with the relay pair silenced. **THE FLY EATS BY ITS OWN WIRING: SUPPORTED.** The verdict is **SUPPORTED** and stays so.

| row | result | what came out | forecast |
|---|---|---|---|
| CUT | **CAME** | 10 of 10 trials within 10 % of the whole brain's | 0.82 |
| EATS | **CAME** | the proboscis was out at 100 % of 286 first landings | 0.95 |
| FILLS | **CAME** | the last three landings had 0.589 times the eating of the first three | 0.80 |
| RELAY | **CAME** | with the relay pair silenced the days had 0.307 times the eating | 0.85 |

Brier 0.0244 over 4.

**What it says**

- **About 650 of his 146,271 cells are enough to eat with**, when sugar is all there is. That is why a page can work them out while you watch.
- **The relay pair carries most of the meal and not all of it.** Two cells silenced took away seven tenths of the eating.
- **FILLS came by a hair** (0.589, bar 0.6), and it mostly follows from numbers we chose.

**Seen after the read** (not registered, scores nothing)

- In 6 of the 10 trials the cut gave MN9's spikes to the last one. The worst was seed 609, 63 spikes against 68: cells outside the cut do take part now and then.
- The first landing of a day had its proboscis out for 450 ms on average, the tenth for 160 ms, and the wait before the first bite grew from 49 to 148 ms.

## 44. STAGE 18 REGISTRATION: the male sings back (2026-12-31, written before any code for it and before one synapse of his song cells has been read; Keith: "register and run stage 18 after the four checks fix.")

**Stage 18 is the backlog's** (`brain/BACKLOG_2026-12-24_FLY_DAY.md`): "The song made by the male's own song command and the nerve cord's song circuit (pIP10, from memory), heard by a second fly's ear (12b): two brains in one scene".

**The question.** In 12b the passer sang a recording's shape. Here the song has to come from his wiring. Drive his song command in Shiu's model, on his whole nervous system: do the motor neurons that a fly sings with fire, more than for other commands of its size, and does a second fly's ear hear it?

### 44.1 What was read or seen before this (said first)

- **Two papers' text.** Shiozaki et al. 2024 (doi 10.1038/s41593-024-01738-9, PMC11452343), read for its connectome section:
  - pIP10, pMP2 and dPR1 are one cell a side, TN1A 24 cells, all four cholinergic. Driving pIP10 brings on pulse and sine song, pMP2 pulse song only. dPR1 is active in pulse song, TN1A-2 in both and more in sine.
  - In the other male's nerve cord, pIP10 gives many synapses to dPR1 and to both kinds of TN1A; dPR1 and TN1A give some to wing motor neurons, and most to other interneurons.
  - Part of Clemens et al. 2018 (PMC6830513): driving pIP10 brings on mainly fast pulses, and sine after the light goes off.
- **Two abstracts,** by search only: silencing hg1's motor neurons stops sine song and leaves pulse song; silencing ps1's makes the pulses softer and lower (Shirangi et al. 2013, doi 10.1016/j.celrep.2013.09.039). TN1A can drive hg1 (Shirangi et al. 2016, PubMed 27326931).
- **Names in his annotation table, and nothing else of these cells:** by `type`, pIP10, pMP2 and dPR1 one a side; TN1a_a to TN1a_i, 22 bodies, 11 a side; `hg1 MN` and `ps1 MN` one a side; 67 bodies of superclass `vnc_motor` and subclass `wm` (wing). No synapse, partner, transmitter or count of theirs has been read.
- **Not known, and it matters:** 31.2's scale, k = 1.746, was set on the central brain. Nobody has set one for the nerve cord. 31.9 found that adding the nerve cord changed the sugar arm little.
- **No trial with any of these cells driven has been run,** in practice or otherwise.

### 44.2 Fixed choices

- **The cells,** by `type` as written: COMMAND = pIP10. PULSER = pMP2. DPR1 = dPR1. TN1A = every type that starts with `TN1a_`. SINE-MN = `hg1 MN`. PULSE-MN = `ps1 MN`. SONG-MN = those four motor neurons. WING = the 67.
- **The model** is 31.2's: `stepCpuActive`, one synapse at 0.275 / k mV, the kick 68.75 mV, 1 s from rest, seeds from 0. **The net** is his whole nervous system, 166,700 bodies, from the graph the taste fetch left (sha256 `c3429a41188fc932…`).
- **The controls:** 20 other commands of pIP10's size. Of the `descending_neuron` types with exactly one body on each side, neither of them inhibiting (31.2's rule), pIP10 and pMP2 left out, the 20 whose mean output synapses in this graph are nearest pIP10's by ratio.
- **The arms,** each driven cell at 150 Hz:
  - ten seeds each: COMMAND; PULSER; both; COMMAND with TN1A silenced; COMMAND with DPR1 silenced;
  - two seeds each: the 20 controls;
  - reported, never a row, five seeds each: COMMAND at 50, 100 and 200 Hz; COMMAND at ×0.75, ×1.25 and ×1.5 of the weight; COMMAND unscaled; DPR1 alone; TN1A alone.
- **From spikes to sound, a stand-in.** The wing is not modelled. The song's loudness at time t is a(t) = min(1, R(t) / 100 Hz), where R is the mean rate of the four SONG-MN, each spike smoothed by an exponential of 10 ms. The 100 Hz and the 10 ms are ours. No carrier is worked out: 12b's ear never used one.
- **The listener** is 12b's ear (section 22): the same circuit file, weights, rates and stepper. It sits 0.5 cm away, straight ahead of the singer, where 12b's law gives both antennae full drive. a(t) stands where the pip's envelope stood. Its seed is 1700000001 + 7919 j for song j, in the run's order.
- **The two-step sum** is 31.2's, with signs.
- **Bars:** 5 Hz is "it fires". It is lower than MN9's 20, as nothing here has a published rate to be held to. Runaway is 31.2's: more than 5 times the spikes of her sugar arm in the recorded run, 77,453 a trial.

### 44.3 Rows and forecasts

| row | the question | it comes when | forecast |
|---|---|---|---|
| **CELLS** (integrity) | are they the cells named above? | the counts of 44.1, the graph's hash, all trials there; else nothing is weighed | 0.97 |
| **WIRED** | does the wiring point at the song's motor neurons? | COMMAND's two-step sum onto SONG-MN is above that of at least 19 of the 20 controls | 0.65 |
| **CALM** | does the model stay out of runaway? | none of COMMAND's ten trials is over the bar | 0.80 |
| **MIDDLE** | does the command reach the song's interneurons? | DPR1 and TN1A each fire at 5 Hz or more, a cell's mean | 0.75 |
| **SINE** | does the sine motor neuron fire? | SINE-MN at 5 Hz or more | 0.50 |
| **PULSE** | does the pulse motor neuron fire? | PULSE-MN at 5 Hz or more | 0.40 |
| **SPECIFIC** | is it this command, or any command? | SONG-MN's rate is above that of at least 19 of the 20 controls | 0.50 |
| **BY-TN1A** | does sine go through TN1A? | with TN1A silenced SINE-MN's rate is at most half. NOT WEIGHED if SINE misses | 0.50 |
| **BEAT** | does the model make a pulse train? | in at least 8 of 10 trials the WING cells' spikes (1 ms bins, 200 to 1000 ms, power smoothed over 5 lines) have their strongest rhythm between 10 and 100 Hz at 25 to 35 Hz, at 3 times the median or more | 0.07 |
| **HEARD** | does the listener hear him? | its song relay fires in at least 8 of COMMAND's 10 songs | 0.45 |
| **TELLS** | does it hear this command above others? | the relay's mean spikes a song are above those of at least 19 of the 20 controls | 0.40 |

**The claim: "HIS SONG COMMAND SINGS BY HIS OWN WIRING"**, forecast 0.30. SUPPORTED if CALM, SPECIFIC and HEARD come, with SINE or PULSE. REFUTED if CALM comes and either SPECIFIC misses or both SINE and PULSE do. UNDECIDED otherwise.

**Why these numbers.** The papers put pIP10 two steps from the wing's motor neurons, but through crowds of interneurons, some of them inhibiting. The sugar arm was wired as plainly and needed the weight right to within a factor of about two. ps1 is the less sure one, as no paper read here names its inputs. BEAT is low because the model's cells have no currents of their own to make a rhythm with, and its drive is random.

**What it cannot say.** "Sings" means that the right motor neurons fire. No wing moves and no sound was compared with a recording. The listener is his own ear's wiring again, since no female's ear circuit is in the tree. A miss may be the scale's, which nobody has set for the nerve cord; the ×0.75 to ×1.5 arms will show it and rescue nothing.

**The order:** this section, then the code, then the run (committed unread), then the read, once. Files: `brain/flySing.mjs`, `tools/flySingCells.py` (the names and sides, into `vendor/male-cns/song-circuit.json`), `tools/flySingRun.mjs` (runs and reads), `tools/ship/flySing-selfcheck.mjs`, `brain/flyDay-stage18.run.json`. A page act is not registered: it waits for the read.

### 44.4 One rule mended while building, before any trial of his was run (2026-12-31)

**BEAT's rule failed on the thing it is for.** The gate's made-up train, a sharp pulse every 34 ms, was read as 58.75 Hz: a sharp pulse's second harmonic is as strong as its beat. So the spikes in 1 ms bins are first taken as a **running mean of 10 ms**, and the rest of the rule stands. The bar, the band and the forecast (0.07) are unchanged. At this point the only thing read beyond 44.1 is the extract's own line: 32 song cells, 67 wing motor neurons, 384 paired commands. Noise alone passes a trial about one time in five by this rule (8 of 40), which is why the row asks for eight trials of ten.

### 44.5 RESULT (one run, 2026-12-31, `brain/flyDay-stage18.run.json`, sha256 `1155e141fd1035b9…`, committed unread at d2b12a167)

135 of 135 trials, 11 minutes. **HIS SONG COMMAND SINGS BY HIS OWN WIRING: SUPPORTED** by the rule set before the run, against a forecast of 0.30.

| row | came? | what the run says | forecast |
|---|---|---|---|
| **CELLS** | CAME | 135 trials, the counts as registered | 0.97 |
| **WIRED** | CAME | the command's two-step sum onto the four motor neurons is 162.5, above all 20 controls (the highest 38.6) | 0.65 |
| **CALM** | CAME | at most 11,250 spikes a trial, against a bar of 77,453 | 0.80 |
| **MIDDLE** | CAME | dPR1 99.7 Hz, TN1A 43.0 Hz | 0.75 |
| **SINE** | CAME | hg1 77.9 Hz | 0.50 |
| **PULSE** | CAME | ps1 62.8 Hz | 0.40 |
| **SPECIFIC** | CAME | the four at 70.3 Hz, above all 20 controls (the highest 39.8 Hz) | 0.50 |
| **BY-TN1A** | MISSED | with TN1A silenced hg1 still fires at 62.2 Hz, not at half | 0.50 |
| **BEAT** | MISSED | 3 trials of 10, and noise alone gives about 2 | 0.07 |
| **HEARD** | CAME | the relay fired in 10 songs of 10 | 0.45 |
| **TELLS** | CAME | 536.7 relay spikes a song, above all 20 controls (the highest 274.5) | 0.40 |

Brier score 0.208, where saying 0.5 to everything gives 0.250. The forecasts were too low nearly everywhere.

**What this adds.** In a model with no setting tuned for song, his wiring alone carries the song command to the song's motor neurons, and more strongly than it does for any of 20 commands of the same size.

**What it does not say.**

- **The command and the muscles are joined, but nothing here is a song yet.** hg1 (sine) and ps1 (pulse) fire together all the time. A fly sings one or the other, and in pulses. The model makes neither the turns nor the beat.
- **HEARD is a low bar.** The ear answers any steady sound this near: 9 of the 20 controls made the relay fire in both of their songs with more than 50 spikes a song. TELLS is the row that sets the command apart, by about twice the best control.
- **The listener's Giant Fibers fired in every song too.** So 12b's trouble stays: by this ear, a song at half a centimetre is also an alarm.

**Seen after the read (not registered, scores nothing).**

- **The sine path here is not the published one.** The papers have TN1A driving hg1. In this model TN1A alone gives hg1 14.3 Hz, and dPR1 alone gives it 72.9 Hz and ps1 83.5. dPR1 has more synapses onto hg1 (593, from 2 cells) than all 22 TN1A have (484).
- **dPR1 is the main way to ps1.** Silencing it takes ps1 from 62.8 to 28.4 Hz and hg1 from 77.9 to 50.9.
- **pMP2 does not differ from pIP10 as in a fly.** Driving pMP2, which brings on pulse song only, gives hg1 80.7 Hz as well.
- **The answer does not hang on the scale nearby.** At 0.75, 1.25 and 1.5 times the weight both motor neurons stay above 50 Hz, and at 50 Hz of drive at about 40. At 1.5 times, and with no scale, the whole model is in runaway (over 100,000 spikes a trial).
- **Other wing cells fire more than the song's:** hg3 at 107.7 Hz and hg4 at 86.2 with the command driven, and the flight power neurons DLMn at 26 to 47.

## 45. STAGE 18b REGISTRATION: he sings to her by his own wiring, on the page (2026-12-31, written after the practice of 45.2 and before any of its code is committed; Keith: "Register the page act")

### 45.1 Why

The courtship act (stage 13) already has the two flies: he follows her, sings when she is within 1 cm, and her ear and her slowing answer. But what he sings there is a recording's pips (12b). Section 44 found that his song command drives his song's motor neurons by his own wiring. So the act gets a second song: the one his wiring makes, worked out while you watch.

### 45.2 What the practice found (in scratch, scores nothing)

21 trials on his whole nervous system, seeds 900 to 941, and 13a's try-out courtships 0 and 1. No registered courtship was run.

- **197 to 257 of his 166,700 cells fire while pIP10 is driven for a second,** and nearly the same ones each time: 246 in the first trial, 269 in fourteen together.
- **Those cells by themselves sing about the same.** 298 cells and 14,004 connections, cut from 13 trials, were laid beside 8 others. The four song motor neurons' spikes together were the same to within 3 % in all 8, and each neuron's own were exactly the same in 4. The furthest any single one was off was 13 %.
- **It is fast enough:** in node, his song and her ear took 2.6 ms a tick (median) and 2.9 (p95), where a tick is 10 ms. Nothing was drawn.
- **She slows far more to it than to the pips.** Her step over the last 10 s was 0.0120 and 0.0117 cm, against 0.0184 and 0.0184 with the pips. With his dPR1 silenced it was 0.0131 and 0.0128. So SLOWS and DPR1 below are close to known. The practice silenced his song at once beyond 1 cm; 45.3 lets it die away by itself.

### 45.3 Fixed choices

- **His wiring.** Every cell of his nervous system that fires in any of 40 one-second trials with pIP10 at 150 Hz, at section 31's weight: 30 with nothing silenced (seeds 1100 to 1129) and 10 with dPR1 silenced (1130 to 1139). With them, whether they fired or not, section 44's pIP10, pMP2, dPR1 and TN1A and the 67 wing motor neurons; and every synapse between them. `vendor/male-cns/song-cut.json`, off the graph of section 44. Each cell's draws go by its place in the whole nervous system.
- **His song.** On a tick when she is within 1 cm his two pIP10 fire at 150 Hz, and on any other tick they are not driven. Nothing else is told to sing or to stop. The loudness a(t) is 44.2's. The seed of courtship k is 1800000001 + 7919 k.
- **What she hears.** Her ear's cells fire at 150 Hz × a(t) × 25.2's drive of that side, min(1, s₀(r) G(e′)). The song goes on for as long as his motor neurons do, so nobody cuts it at 1 cm. Everything else is stage 13's: his tracking, her ear (b), her seed, her rule for slowing, her Giant Fibers that move nothing.
- **What you hear** is a(t) times each side's drive times a steady 225 Hz tone, times 0.5. **The tone is ours.** His wiring gives a loudness and no pitch.
- **The page:** the courtship act gets a choice, "his song": his own wiring (chosen when the page opens), his own wiring with dPR1 silenced, or the recording's pips (stage 12b). It shows how loud he is and when his hg1 and ps1 fire. With the pips chosen the act is stage 13b's, and the gate holds it so.
- **The strip on the page says:** 298 cells or so out of 166,700; the loudness is a stand-in and no wing is modelled; sine and pulse sound together, which no fly does; there is no pulse beat; her ear is a male's.
- **The runs.** In node: courtships 0 to 39, his wiring whole and with dPR1 silenced; the pips' numbers are 13a's, from its record. On the page, in headless Chromium on this container, unpaced, nothing else running: courtships 0 to 3, both ways, by `tools/ship/flyDay.mjs --stage 18b`.

### 45.4 Rows

| row | question | bar | forecast |
|---|---|---|---|
| **FILES** (integrity) | is it what was registered? | the graph's and the circuits' hashes, 13a's record, every trial and courtship there; else nothing is weighed | 0.97 |
| **CUT** | do the cut cells sing as the whole does, on ten trials that did not make the cut (seeds 1000 to 1009, one second)? | the four motor neurons' spikes together within 10 % in at least 9 of 10 | 0.93 |
| **LONG** | and for longer, with a pause? | the same, in all of 3 trials of 5 s (seeds 1010 to 1012), pIP10 not driven from 2.0 to 2.5 s | 0.85 |
| **SLOWS** | does she slow more to his wiring than to the pips? | a smaller mean step over ticks 5000 to 5999 in at least 38 of 40 courtships | 0.98 |
| **DPR1** | is it his wiring she answers? | with dPR1 silenced that step is larger than with it, in at least 38 of 40 | 0.95 |
| **PAGE** | does the page play what node ran? | 26.3's rule for the walk, her ear and her step, and his four motor neurons' spike counts equal, on 4 of 4 courtships, both ways | 0.85 |
| **SOUND** | is the sound the song's? | the page's samples are the ones node computes from the page's own drives and his own spikes, by sha256, on 8 of 8 | 0.88 |
| **D3-SING** | can you watch it at the fly's pace? | a whole tick with the drawing: median at most 10 ms, p95 at most 20 | 0.92 |

**The claim: "HE SINGS TO HER BY HIS OWN WIRING, AND THE PAGE SHOWS IT"**, forecast 0.65. REFUTED if CUT, LONG or DPR1 misses. SUPPORTED if those three, PAGE, SOUND and D3-SING all come. UNDECIDED otherwise. SLOWS is not in it.

**Why these numbers.** The practice saw CUT, SLOWS, DPR1 and the time come, on other seeds. LONG is the one it knows least: over 5 s the whole nervous system has more chances to wake cells the cut lacks. PAGE and SOUND are as sure as a new build is; stage 13b's both came.

**What it cannot say.**

- **That his wiring sings better than the recording.** She slows more because his song here is a hum without gaps, so her relay fires on most ticks. A real female answers to pulses and their spacing, and this song has none (44.5's BEAT).
- **That he chooses to sing.** The rule "within 1 cm" is still a rule. Nothing joins his eyes to pIP10 here.
- **That the cut is his song circuit.** It is the cells that fire in this model when pIP10 alone is driven. With anything else going on in him it says nothing.
- She stands for a female, with a male's ear, and her slowing is 25.2's stand-in.

**The order:** this section, then the code, then the runs (committed unread), then the read, once. Files: `brain/flySingPage.mjs`, `tools/flySingCut.mjs`, `tools/flySingPageRun.mjs` (runs and reads), `tools/ship/flySingPage-selfcheck.mjs`, `brain/flyDay-stage18b.node.json`, `brain/flyDay-stage18b-page.json`; changed: `brain/flyDayCourtPage.mjs`, `fly-day.html`, `tools/ship/flyDay.mjs`.

### 45.5 RESULT (one run, 2026-12-31; node `brain/flyDay-stage18b.node.json`, sha256 `2ffc005c0c9fb63e…`, committed unread at 3427b06f8; page `brain/flyDay-stage18b-page.json`, sha256 `d6d11f43b6b07e45…`, at 1b625099d)

13 trials and 80 courtships in node, 8 courtships on the page. **HE SINGS TO HER BY HIS OWN WIRING, AND THE PAGE SHOWS IT: SUPPORTED** by the rule set before the run, against a forecast of 0.65.

| row | came? | what the run says | forecast |
|---|---|---|---|
| **FILES** | CAME | every hash, trial and courtship as registered, node and page of the same code | 0.97 |
| **CUT** | CAME | 10 of 10; 8 of them the same spike counts exactly, the worst of the others 3 % off | 0.93 |
| **LONG** | CAME | 3 of 3; 2 of them exactly, the third 4 % off | 0.85 |
| **SLOWS** | CAME | 40 of 40: her step at the end 0.0114 cm a tick, against 0.0183 with the pips | 0.98 |
| **DPR1** | CAME | 40 of 40: 0.0126 with dPR1 silenced | 0.95 |
| **PAGE** | CAME | 4 of 4 courtships, both ways | 0.85 |
| **SOUND** | CAME | 8 of 8 | 0.88 |
| **D3-SING** | CAME | median 4.2 ms, p95 6.6 ms over 48,000 ticks | 0.92 |

Brier score 0.022, where saying 0.5 to everything gives 0.250. That is a low score for easy questions: the practice had seen four of these rows come on other seeds.

**What this adds.** 310 of his 166,700 cells are enough to sing his song as the whole of him does in this model, for five seconds and through a pause. So the page can work the song out while you watch, at less than half the time a tick of the fly's has.

**What it does not say** is 45.4's list, and it stands. The two that matter most: DPR1 shows that she answers to how loud his wiring makes him, and that dPR1 is part of that. It does not show that she tells one song from another. And she slows more than to the pips because this song has no gaps.

**Seen after the read (not registered, scores nothing).**

- **Her Giant Fiber fires all the way through.** About 104 times a second on the left and never on the right, in every courtship; with the pips about 33. By this ear his song is an alarm three times as strong as the recording. On the page it moves nothing. If it did, she would leave before he had sung a second.
- With dPR1 silenced hg1 falls from 75 to 50 Hz a cell and ps1 from 63 to 29, which is what section 44 found in the whole of him (78 to 51 and 63 to 28).
- He keeps her in front on 99.6 % of the ticks, against 98.3 % with the pips. He tracks her no better: she is slower.
