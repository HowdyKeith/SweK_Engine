# The slow frames of the engine page

REGISTERED 2026-12-27, before any of its code. Keith: "lets do 'The hitch on your card' item" (backlog slow-frames-on-the-card).

## 1. What is known

The run on Greener's GTX 1080 of 2026-12-26 (gate-enginecardrun-004ae2a3-tqmwfa) timed the land in three views and three settings, 360 frames each, in stretches of 90. The usual frame took 12.3 to 18.2 ms, and the slowest 2 in 100 more than 70.7 to 82.9 ms. That is 57 to 65 ms above the usual frame in all nine readings, which looks like one job of a fixed size. At least seven frames of 360, in four stretches of 1.1 to 1.6 s, means at least one or two in each stretch. So it is either the start of a stretch (the test's own doing) or something that comes back at least about once a second. The order of the frames was not kept.

Read before registering: main.js's list of timers and the parts of its loop that run now and then. No frame has been timed for this round yet.

## 2. What is built

* A probe of the engine page: stand still, change nothing, and write down every frame in order for 20 s; then the same under a browser trace, which says what ran on the page's thread in each slow frame and in which function.
* A slow frame is one that takes more than the stretch's median plus 30 ms.
* The run of 2026-12-26 again beside it: stretches of 90 frames right after a setting is changed, in order.
* If the cause is in the engine: the repair, and the same reading before and after in one job.

## 3. The rows

| row | what is asked | hard |
|---|---|---|
| HA1 | In 20 s of standing still, are there slow frames on the card, how many, and how far apart? | reading |
| HA2 | In a stretch right after a change of setting, are the slow ones in its first ten frames? | reading |
| HA3 | At least 8 in 10 of the traced slow frames have a named cause: a function, the garbage collector, the browser's layout, or a wait for the card. | yes |
| HB1 | After the repair, a tenth or less of the slow frames of HA1, in the same job. | yes, if there is a repair |
| HB2 | The usual (median) frame is not slower by more than 5 percent after it. | yes, if there is a repair |
| HB3 | The job that was repaired still does what it did: its own check, and the picture of the land is the same. | yes, if there is a repair |

## 4. Forecasts

F1: they are real: more than 10 slow frames in the 20 s. F2: they are evenly spaced, between 0.4 and 1.5 s apart. F3: the cause is work on the page's own thread and not a wait for the card. F4: it is one job, which makes at least 8 in 10 of them.

## 5. What this will not say

It is a headless browser with its frame limit off and the card made to finish every frame. It does not say what Keith sees on a monitor, or what other pages do.

## 6. The score (2026-12-27)

Read on the GTX 1080 ("greener"), 1920 x 1080, by job gate-framehitchrun-28a1f6cc-tqon2g, 11 of 11 green. The
page was opened four times: old, new, new, old. "Old" is the same page with the water code of 0102ac3c9.

| | old | new | new | old |
|---|---|---|---|---|
| slow frames in 20 s | 40 | 1 | 2 | 40 |
| usual frame, ms | 16.2 | 16.1 | 16.7 | 16.4 |
| 98 in 100 within, ms | 65.3 | 21.7 | 22.8 | 65.3 |
| slowest, ms | 95.7 | 75.8 | 92.3 | 91.4 |

- HA1, reading: 40 slow frames in 20 s, 8 in 10 of the gaps between 501 and 514 ms.
- HA2, reading: of 23 slow frames right after a change of setting, 4 were among the first ten. They are not the
  test's own doing.
- HA3 held: 33 of 33 traced slow frames have a named cause.
- HB1 held: 40, then 1.5 on average.
- HB2 held: 16.2 ms, then 16.1.
- HB3 held. On the card: the tiles kept are the whole walk's, all 17990. The picture was compared in software
  rendering only, not on the card: 8 pictures, 527840 points of water, none differs. That row was missing from
  the check when the job was asked for, and was added while the job ran.
- F1, F2, F3 and F4 all held: real; about 506 ms apart; no slow frame was a wait for the card; the water made
  31 of 33.

WHAT IT WAS. render/WaterRenderer.js looked for water in every block of every loaded chunk, twice a second.
render/waterTiles.mjs keeps each chunk's list and looks again only where the ground changed.

WHAT IS LEFT. One or two slow frames in 20 s. Two traced ones (one old, one new) are
world/caveDwellerSpawns.js, which looks for caves every 18 s; a third, old, was in the page's own
loop with no one part to blame. The slow frames near second 12 of every run were
not traced at that second, so what they are is not known.

SEEN BEFORE THE READ. The water was the suspect from a trace in software rendering, made after the register and
before the card was read. A first request (gate-framehitchrun-13d852b9-tqolu5) never ran: I had addressed it to
"Greener", and the peer's name is "greener". It was withdrawn.
