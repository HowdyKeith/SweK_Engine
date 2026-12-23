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
