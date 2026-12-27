# The painted fly is painted beside the page (a worker)

REGISTERED 2026-12-27, before any of its code. Keith chose it from the open question of docs/fly-avatar-probe-30s.md: "do The painted fly at rest item", offered to him as "I'd move the painting to a background worker, which keeps the picture the same".

## 1. Why

On the rig (GTX 1080 machine, docs/fly-avatar-probe-30s.md section 6) the resting fly's page spends about 7 percent of its time painting, and about 16 percent while the replay runs that it starts by itself after 20 s. One replay frame in five takes longer than 16.7 ms, the slowest about 31 ms. The avatar is a frame of the same origin as the start page, so a long frame there can hold up the start page.

## 2. What is built

* `ui/flyPaintWorker.mjs`, a module worker: it is handed a state, a time, a gait, a size, a camera and a tint, poses and paints with render/flyBody.mjs and render/flyPaint.mjs as they are, and hands the pixels back without copying them.
* `fly-avatar.html` asks for one picture at a time and draws the one that comes back. What it reports (`window.__fly`) belongs to the picture on screen and not to the one asked for. `paintMs` is the time of the page's own thread; `workerMs`, new, is the painter's time in the worker.
* Where no worker can run, or one fails or stays silent for 5 s, the page paints by itself as it does today. `?worker=0` asks for that; the two older paint probes read the page that way, so that they go on measuring what they were registered to measure.
* The rhythm (4 pictures a second at rest, 15 in motion), the automatic replay and the six modules do not change.

## 3. The rows

| row | what is asked | hard |
|---|---|---|
| WA1 | At rest, in a replay and in a glowing replay, every sampled picture read back from the page's canvas is the picture the modules make in node for the state, time, gait, size, camera and tint the page reports, byte for byte. | yes |
| WA2 | The page says it paints in a worker, exactly one worker runs, and the painter is not called on the page's thread. | yes |
| WB1 | Over 5 s at rest the page's own thread spends at most 1 percent of the wall time on painting; over 5 s of a replay at most 2 percent. | yes |
| WB2 | In that replay no picture costs the page's own thread more than 8 ms. | yes |
| WB3 | The rhythm is kept: 15 to 30 pictures in 5 s at rest, at least 50 in 5 s of a replay. | yes |
| WC1 | With the worker's file missing, and with a worker that never answers, the page is ready within 8 s, says that it paints on the page, and WA1's comparison holds at rest. The same with `?worker=0`, at once. | yes |
| WC2 | A worker that breaks after its first pictures is replaced by the page's own painting, and the fly goes on. | yes |
| WC3 | When the switch takes the fly away, its worker is gone. | yes |
| WD1 | The six modules are the bytes they were (sha-256). | yes |

The bounds of Round Q's page gate stay: a takeoff within 300 ms of an error, sing within 300 ms of talking.

## 4. Forecasts

F1: WB1 reads under 0.3 percent at rest and under 1 percent in the replay, here and on the rig. F2: WB2's slowest picture is under 3 ms here and under 5 ms on the rig. F3: a picture costs the worker as much as it cost the page, within a quarter, so the processor does the same work as before and only the place changes.

## 5. What this will not say

It does not make the fly cheaper: the same work is done on another core. It does not say how smooth the start page feels; nobody has measured that.
