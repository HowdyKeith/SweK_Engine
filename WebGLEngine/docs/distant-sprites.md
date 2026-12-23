# Distant sprites for crowds (Round DS): is any scene limited by how many models it draws?

## 1. Registered 2026-12-23, before any page was measured

Keith, 2026-12-23: "lets do all 4, in the order you suggest"; this is the fourth (`turntable-impostors-for-fleets`). The idea: render a far-away fleet
member once at N angles and draw that picture in place of the model. Its own entry says it is useful only if a scene is limited by its draw
calls, "which we have not shown; measure that first". So this round has two stages, and the second runs only if the first says so.

**Stage 1: the survey.** Every page of the engine (the 534 `*.html` files at the top) is opened in this sandbox's browser (software drawing, one
page at a time in each of three workers), left to run 6 seconds, and its drawing calls are counted frame by frame by a counter put in before the page's own code (WebGL
`draw*` and WebGPU `draw*`). For each page, from its busiest frame: calls, triangles (instances included), and **repeated calls**: calls that draw a mesh drawn at least 8 times in that frame,
a mesh being one vertex array or one set of buffers with one count. Pages with a fleet, crowd or swarm setting are then run again at its largest setting, for at least 10 seconds.
A page that needs the engine's server and shows nothing without it is listed as not reached, not as zero.

**The price of a call.** A three.js scene of 0, 500, 1000 and 2000 separate copies of one model, timed inside `renderer.render` on the main thread; the slope is microseconds a call here.

**The rule.** A page is LIMITED BY CALLS if its repeated calls times that price reach 4 ms (a quarter of a 60 Hz frame). A page is HEAVY IN TRIANGLES if its repeated or instanced models reach 2 million
triangles a frame. Stage 2 (write our own sprite sheet and billboards; gate the picture error at the swap distance and the fall in calls; time it on a trusted card) is built only
if at least one page is either, and for that page. If none is, nothing is built and the entry closes with the numbers.

**Predictions.** DS1: at default settings no page is either: 70%. DS2: at the largest settings at least one page is: 45%. DS3: the median drawing page makes under 50 calls a frame: 80%.

**What it will not say.** Software drawing gives counts, not frame times; a call's price is this machine's processor, not Keith's; scenes that need the server, a camera, a file or a second player are not reached.

## 2. Read 2026-12-23: no scene is limited by how many models it draws, so the sprites are not built

`docs/distant-sprites-survey.json`; counter `tools/ship/drawSurvey.mjs`, command `tools/ship/drawSurveyCmd.mjs`.

* **Reached.** 156 of the 534 pages drew something, 378 did not. Most of those have no 3D view; 43 do have graphics code and need the server, a file, a click or a camera. They are NOT covered.
* **A call costs 1.34 microseconds of main thread here** (0.1 ms for an empty three.js scene, 2.8 ms for 2,000 separate models). 4 ms is then about 3,000 repeated calls.
* **Limited by calls: none.** The median drawing page makes 5 calls a frame. The most repeated calls of one mesh is 387 (atlantis-host, one frame).
  The most calls of any kind is 894: space-battleship with 12 fighters and 12 escorts, up from 489. That page gives each ship its own copy of the geometry, which the registered count does not see as repeats;
  counting every mesh of one size as the same model gives 813, or 1.1 ms. It would reach 4 ms at 4.9 microseconds a call.
* **The main game** draws 165 calls in its normal world; with 1,000 extra entities near the camera, 380. The rest of that rise is more of the landscape loading; the entities are drawn as instances and add no repeated calls. Its city crowds are capped at 20.
* **Heavy in triangles: two pages.** ocean-spike (2.35 million: 1,148 tiles of one wave surface) and sprite-stack-lab (3.92 million: a test sheet that draws every size of a sprite stack once, in one frame).

**Predictions.** DS1 (no page is either at default): **MISSED**, by those two. DS2 (at the largest settings at least one is): held only through the same two; no enlarged fleet reached either bar. DS3 (median under 50): held.

**Where I depart from the rule as written.** It says stage 2 is built for a page that is heavy in triangles. I did not build it: a wave surface has no members to replace by pictures, and the other page is itself made of pictures. The rule should have said "a page with a fleet".

**What this does not say.** The price is the page's own thread only; the driver's share is not in it, and it is this machine's processor. Kenney-kit, race-track and ev draw through indirect calls, whose triangles are not counted. No frame time was measured on a real card.

**If space-battleship is ever slow on a real card,** the first thing to try is one shared geometry drawn as instances for its fighters (a fall from hundreds of calls to a few), not sprites.
