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
