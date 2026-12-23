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

## 5. BUILT (2026-12-22, before the reading on Greener)

**My count of nine was wrong: nineteen commands time a GPU kernel through node-webgpu.** I had counted from memory of the rounds; the gate's scan reads every command under `tools/ship/`, follows what it imports, and found ten more (H113, H133, H135, H136,
H139, H141, H142, H143, `takeLifScale`, `takeReservoirGpu`). All nineteen now read the card before and after, keep both readings in their record and print the line. Four more open the device and report no GPU time (H111, H120, H131, H138): they are left out by
name with the reason, and the gate asks that each is still such a command.

The round runner reads the card around every phase and writes it in the phase's timing row and log. The peer runner reads it around every gate job and writes the line at the end of the job's log, which `result --full` shows.

* **Gate:** `tools/ship/cardState-selfcheck.mjs`, 22 rows, 2 seconds here. The rows that run a stand-in `nvidia-smi` are skipped on Windows, where the only card asked is the real one.
* **Sabotage:** 28, each red. One crashed the gate instead of failing a row; it was made again as a mutant that fails its row (K4b). The list is in the gate's header; one of the 28 is the peer runner's log line, held by `peerJobs-selfcheck`.
* **Not covered:** a page that times itself in a browser. The browser rounds record what the page reports, and nothing here reads the card for them unless they go through the round runner or the peer runner.
* **New commands on other branches:** H172 to H178's commands are not in this branch. If one of them times a GPU and does not read the card, the gate names it when they are merged.

## 6. RESULT (2026-12-23, job gate-cardstate-7e6c0bd3-tqhgg4 on Greener, read once)

QUIET: GTX 1080, six samples 6, 7, 7, 6, 5, 6 percent (median 6), 1,461 of 8,192 MiB, 607 MHz, P8, 44 C, in 3.72 s. The gate passed (exit 0); its rows 6, 6b, 6c and 7 need a stand-in shell script and are skipped on Windows.

| | Prediction | Read | |
|---|---|---|---|
| R1 | Greener, idle, reads QUIET (80) | QUIET | right |
| R2 | idle median use 5 percent or less (65) | 6 | WRONG |
| R3 | six samples under 5 s (85) | 3.72 s | right |
| R4 | the laptop reads UNKNOWN and says why (90) | not read | open |

The limits stay at 10 percent and half the memory. R2 leaves 4 points between this idle desktop and BUSY, less than I expected, so an idle Greener may read BUSY now and then: that costs a second run and never a wrong verdict. How often is not known from one reading.

**What this does not show:**

* Greener was taken as idle because the job was to be approved only then; nothing else checked it.
* It is one reading by the gate, not a before and after around a timing run.
* The peer runner's own card line is NOT in the job's log. That line is on this branch and not in main's runner (v4951), which would explain it if Greener's runner is the released copy; which copy it runs was not checked. Look for the line in the first gate job after the next ship.
* The job ran commit 7e6c0bd3. On 2026-12-23 the stop of an `nvidia-smi` that does not answer was rewritten (SHIP_STEPS section 5), and that code has not run on Windows.
