# Was the card busy? A check for GPU timing runs (2026-12-22)

Keith, 2026-12-22: "we do want to do all 4 suggested rounds". This is the second of the four.

## 1. Why (written BEFORE any code)

H119 was run twice on Greener's GTX 1080. In the second run the whole-card kernel took 7 to 23 times as long as in the first, and the round's own check (the old kernel within a factor of 2 of H103's time) passed. The cause is not known and
cannot be now: neither run recorded what else the card was doing. The two runs were told apart only because two later rounds had timed the same kernel (brain/HEAD_TO_HEAD.md, "Round H119, SETTLED").

**Read before this was written:** `brain/rig-results/rig-timings.jsonl` holds a row for H119's first run and none for the second, so the slow run was started as `headToHead119Cmd.mjs read` and did not go through `rigRunner`. A check in the runner
alone would have missed the one case it is for. No idle reading of Greener's card is recorded anywhere in the repository, so the limits below are chosen, not measured.

## 2. What is built

* `tools/ship/cardState.mjs`: reads the card with `nvidia-smi` (use, memory used and total, clock, power state, temperature): six samples half a second apart, because NVIDIA documents `utilization.gpu` as a share of the last sample period,
  between a sixth of a second and a second, so one sample can miss a job. No process names, no user name, no path: the readings are pushed to the repository.
* It is read **before** the run and **after** it, never during: polling beside a timing loop would be a disturbance of our own.
* **BUSY** when, in either reading, the median use is over **10 percent** or less than **half** of the card's memory is free. **QUIET** when both readings are there and neither is so. **UNKNOWN** when a reading is missing (no `nvidia-smi`: an Intel
  or AMD card, or the sandbox). UNKNOWN is printed and is never taken for QUIET.
* A busy card does not stop the run and does not change a registered verdict. It is written in the round's record and printed under its report: these times are not to be cited alone.
* **Wired in** at the nine commands that time a GPU kernel through node-webgpu (H98, H103, H109, H119, H125, H134, H140, `takeSnowFrameTiming`, `flyGatherBench`), at `rigRunner`'s phases, and at the peer runner's gate jobs. A gate row finds every such command from its text and fails
  when one does not record the card, so the next timing round cannot leave it out by accident.

## 3. Predictions (before any code)

| | Prediction | Confidence |
|---|---|---|
| R1 | Greener, idle, reads QUIET | 80 |
| R2 | Greener's idle median use is 5 percent or less | 65 |
| R3 | The six samples take under 5 s there | 85 |
| R4 | On the laptop (Intel) it reads UNKNOWN and says why | 90 |

R1 to R3 are read once, from one gate job on Greener. The limits do not move after that reading; if an idle Greener reads BUSY, that is the result and the next step is a new registration.

## 4. What this does not say

It would not prove that a quiet card gives a true time, and it sees nothing that starts and ends between the two readings. It would have recorded H119's second run; whether it would have flagged it cannot be known.
