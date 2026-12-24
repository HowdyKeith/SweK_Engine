# The fly avatar, the second paint probe: what does a resting fly cost after the first seconds? (REGISTER, before any code)

Registered 2026-12-24, before the gate exists. Written by Claude. Not an engine version; a measuring round, the second of two (the first is docs/fly-avatar-probe.md, whose section 6 is its score).

## 0. The request

The first probe (docs/fly-avatar-probe.md section 6) left one question that it could not read: the resting avatar page, in the setup of Round Q's QC4 row, costs about three times as much per frame on the rig as on this sandbox, and its first 5 s after load look like a warm-up that does not finish cleanly. If the cost falls after the first seconds, QC4 (which reads the 5 s after load) measures warm-up and not the idle cost the row was written to refuse. I recommended probing the 30 s mark; **Keith: "Probe 30 s mark"** and "another chat will publish our work when we are ready". This round reads that, and nothing else. It changes no page, module or bound (LD1).

## 1. What I have seen before registering, said so it is not mistaken for a forecast

* The first probe's real-page series on the rig, in one 5 s window after load: 20 painted frames, the first twelve averaging 24.5 ms, the next four 11.1 ms, the last four 15.5 ms; mean 19.99 ms; QC4's own share in that window 7.95 percent. QC4's other rig reading (Round R's job) was 10.58 percent. On this sandbox the same window reads 2.7 to 3.7 percent: the first frame about 18 ms, then 5 to 12 ms, then about 5 ms.
* On the rig, in the first probe's bare page, 19 paints at the cadence AFTER 200 hot paints cost a steady 9.2 ms each against a hot-loop median of 4.6 ms (2.0 times); with the gap spun instead of slept, 9.0 ms. So the rig's cost at the cadence after warm-up was about 9 ms, which at four frames a second is about 3.7 percent of the wall. I have not seen the REAL page past its first 5 s on either machine.
* The rig's Chromium is 161.0.8219.4 and this sandbox's is 158.0.8127.88. The second probe runs on both; a difference between them is not read as a difference of machines.
* Nothing about the first probe's reads is re-opened: its sandbox reading of record stays its first run.

## 2. The design

One new gate, `tools/ship/flyAvatarPaintLong-selfcheck.mjs`, headless Chromium, no GPU asked for, a gate a peer job can run with no arguments, as the first probe was. It measures and prints; its PASS and FAIL rows are about the measurement being honest (what ran, that the windows add up to the page's own counter, that the files the avatar runs are unchanged). The registered forecasts that are about a number are printed as READ lines and never turn the gate red.

1. **A same-job reference.** A bare page of the gate's own (the first probe's: the same two painter modules, a 143 x 143 canvas) paints the resting fly 400 times back to back; the median of the last 200 of pose, camera and paint is the machine's hot loop in this job. The same paint in node is printed beside it.
2. **The real page, two fresh loads.** Two SEPARATE browser launches, one after the other (so the second load cannot reuse the first's compiled code), each loading `fly-avatar.html?embed=1` at the QC4 viewport (143 x 210), waiting for the page's ready flag and 0.4 s more, and then watching the page at rest for **40 s**, instrumented as the first probe did (the page is not changed: an init script wraps `requestAnimationFrame`, `ImageData` and `putImageData`). Per load, per 5 s window (eight windows): the painted frames, the milliseconds painting, the share of the window's wall time, the mean per frame, the fastest and the slowest frame. The first window is QC4's; the **late window** is the two windows from 25 s to 35 s together (the 30 s mark).

The gate prints the environment (user agent, cores, the 2D context's attributes) as the first probe did, and the series. The late window's cost is compared with the same-job hot loop (a printed ratio, an idle-penalty reading).

## 3. The rows

The number rows are scored on the RIG (the machine QC4 was red on); this sandbox's reading is printed as the reference and not scored, except where a row says it is read on both.

| row | what it says | forecast, percent |
|---|---|---|
| LA1 | Both machines: each load reproduces QC4's setup for the whole window: at least 140 painted frames in the 40 s, painted at size 143, at rest from the idle source throughout, no page error, nothing outside the origin, and the sum of the frame callbacks' totals within 15 percent of the page's own paint counter over the window | 90 |
| LA2 | Rig: the first window of the first load reads 6 to 12 percent of its wall time painting (the two earlier rig readings, 10.58 and 7.95, are in that range) | 70 |
| LB1 | Rig: the cost falls: the late window's share of wall time is at most 0.7 times the first window's, in the first load | 60 |
| LB2 | Rig: the late window's share of wall time is at most 5 percent, in the first load. (The 5 percent is a number for this question and is NOT a proposal for QC4's bound) | 60 |
| LB3 | Rig: the late window's mean per frame is 1.5 to 3 times the same job's hot-loop median (the cost of the rhythm after warm-up, read against the hot loop) | 55 |
| LC1 | Rig: the second load's first window's share is within 0.67 to 1.5 times the first load's | 65 |
| LC2 | Rig: the second load's late window's share is within 0.67 to 1.5 times the first load's | 60 |
| LD1 | **HARD.** Both machines: nothing the avatar runs changes: `fly-avatar.html` and the six modules it imports are byte-identical to the commit before this round (sha-256 pinned in the gate), and no bound of any gate is moved | 92 |
| LD2 | The gate takes 130 s or less alone here and 220 s or less on the rig | 75 |
| LD3 | Every hand sabotage of the gate goes red by NAME on its first pass | 60 |
| LD4 | The records for the one new gate are done with no red caused by it on afterVerdict's first read after them (read from the tip before this round, so the read is of this round's change; a red that reads the same on that tip is not this round's) | 70 |

(11 rows.) Expected: 7.47 of 11. Hard rows: LD1. **Rows priced lowest because the number rests on a guess:** LB3, LB1, LB2 and LC2 (the real page's cost past 5 s is the one thing I have not seen on either machine).

## 4. What each outcome says and what comes next (not done in this round)

* **LB1 and LB2 hold:** the first window is mostly warm-up and QC4 reads the part of the page's life that costs most. The fix is to QC4's READING POSITION (start the window later, or read two windows and bound the later), not to the page and not to the bound; that is a gate edit and Keith's call. LB3 then says what the rhythm costs after warm-up and whether the page should paint less at rest.
* **LB1 misses (the late window is within 0.7 of the first up to above it):** the resting cost does not fall; the page is as costly at 30 s as at 5 s on that Chromium. Then the choices are the bound (QC4's two readings straddle 10 percent) or painting less at rest, and the page's own code, not the warm-up, is what to look at.
* **LB1 holds and LB2 misses:** the cost falls but not to a small number; the same two choices with the late window's share as the figure.
* **LC1 or LC2 misses:** the cost differs between two fresh loads in one job; one reading of any window is not a number and QC4's rule of one 5 s window is the thing to change.
* **LA2 misses on the high side (above 12 percent):** the rig is slower in this job than in the last two; the figures are read against the same-job hot loop and not against the earlier jobs.

## 5. Not in this round

* Any change to the page, a module or a bound; any fix. The probe says what the cost does over 40 s and Keith decides.
* A look at WHY the painter is slower at the rhythm on the rig (JIT tiering, the Chromium build, power state): not separable by this gate and not claimed.
* Publishing: another chat will publish this work when it is ready; nothing here ships, tags or fast-forwards `main`.
