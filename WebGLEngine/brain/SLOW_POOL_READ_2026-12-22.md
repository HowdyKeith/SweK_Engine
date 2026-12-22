# The slow gates, read once (2026-12-22)

Keith, 2026-12-22: "Read the slow gates", then "we do want to do all 4 suggested rounds". This is the first of the four.

## 1. Why (written BEFORE the run)

The quick sweep runs the gates recorded under 3,000 ms. The rest are read by the rotation, a slice at a time, and by `afterVerdict` where a rule names them. On 2026-12-22 `winPathLint-selfcheck` (7.4 s) was found red in v4951 by hand:
29 lines had come in with merged branches, and its last reading was 2026-11-27. How many more are like that is not known.

**The pool, from the records, before any run.** 3,097 gates. 1,001 are recorded at 3,000 ms or more: 953 with exit 0 (9.5 h of recorded time) and 48 that were cut off by a cap and so have no verdict. None is recorded red. 362 of the
readings date from 2026-11-27, 93 from 2026-09-09. Some gates have no recorded time at all; they were in neither the sweep I ran today nor the pool, and they are read here too.

**Seen before this was written:** the `winPathLint` red above (fixed at 5f7b9c583); 2,073 gates under the line all green today; the handful of slow gates I ran by hand this week (`headToHead119`, `headToHead134`, `recordDrift`, `redCensus`'s neighbours) green.

## 2. The set

* **A, recorded green:** the 953.
* **B, no verdict:** the 48 capped ones.
* **C, never timed:** every gate the sweep's record does not hold.

`gateMutation-selfcheck` is left out: it edits other gates.

## 3. The run

* Four workers, each in its OWN full copy of the repository at one commit, so a gate that writes to the tree cannot disturb another or leave damage in the working tree. At most two browser gates at once.
* Cap: six times the recorded time, at least 180 s, for A; 600 s for B and C. A gate cut off is NOT READ, never red.
* After every gate the copy's `git status` is read; a changed tree is recorded against that gate and put back.
* **A red** is a finished run with a non-zero exit. Every red is read again alone, in the working tree, when nothing else is running. Only what is red there too is a finding.
* The times are contended and are written into no record. A gate that was fixed is timed again alone, by the rotation.

## 4. What is done with a red

The cause is found and mended in the gate, the record or the code, whichever is wrong. No red is registered, no limit is moved without a cited reason. A red in a file that belongs to another chat is reported and left.
For each red: would today's ship steps (`afterVerdict`, with `--changed`) have named it? That count decides whether the ship needs another step; the step, if any, is written down before it is built.

## 5. Predictions (before the run)

| | Prediction | Confidence |
|---|---|---|
| Q1 | At least one of A is red alone in the working tree | 90 |
| Q2 | At least five of A are | 60 |
| Q3 | At least fifteen of A are | 20 |
| Q4 | More than half of A's reds are a count or a record a merge moved, not a fault in behaviour | 75 |
| Q5 | At least one red, in any set, is a real fault in engine code | 35 |
| Q6 | At least 30 of B finish inside 600 s | 60 |
| Q7 | At least one of B or C that finishes is red | 65 |
| Q8 | At least one gate leaves the tree changed | 50 |
| Q9 | At most a third of A's reds were named by `afterVerdict`'s plan | 65 |

## 6. What this does not say

One reading, on Linux with a software GPU. A gate green here can be red on Windows or on a real card, and a gate that prints SKIP was not read at all; the skips are listed.
