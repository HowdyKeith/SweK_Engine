# Two more ship steps: the slow gates over a changed module, and the browser gates when the browser changes (2026-12-23)

Asked by Keith after brain/SLOW_POOL_READ_2026-12-22.md section 7: "Build A and C". Registered before any code. Both go into `tools/ship/afterVerdict.mjs`, the ship's step 4b.

## 1. Seen before this was written

The slow-gate read found seven red gates that the ship's plan had not named. On v4951's range, 22 slow gates off the plan import a changed module directly, about 9 minutes; movingScenes is one of the kind at v4949. Of the slow gates, 366 can reach a browser launch through their imports
(6.1 hours in the read) and 143 name one in their own code (1.8 hours); all four gates the new Chromium broke are among the 143.

## 2. Design

**A. The importer kind, on by default.** A gate over the sweep's line, or never timed, that imports directly a module this range changed. The range is the one `--changed` reads: since the merge base with `--base`, by default origin/main, with uncommitted and untracked files.
* It is on without a flag, so the ship and the rig's job both get it. `--changed` (the gates the range itself edited) stays opt in: it cost 39 minutes at v4950 and found nothing.
* If the base cannot be found (a shallow clone), the run says the kind was NOT ASKED and goes on.
* Direct imports only. A module read as text, a page, or a module two imports away is not followed.

**C. The browser kind.** `tools/ship/browser-read.json` holds, for each platform, the browser's version when its slow browser gates were last read, the date, and the counts.
* Every run asks the installed browser its version by starting it. Same major version as the record: nothing. A different one: the gates are NOT GRADED, the run exits 3, and the line names the command. No record for the platform, or no browser: one line, and the exit code does not change.
* `--browser` runs those gates and nothing else. `--browser --write` also records the version, whether or not a gate was red: the record says "read", and it names the reds.
* A browser gate is one whose own code, comments out, names chromium or playwright. The gates that reach one through a helper are counted and printed, not run.
* The rig has no record until someone runs `--browser --write` there, so no rig job grows by this without a decision.

## 3. Predictions

| | Prediction | Confidence |
|---|---|---|
| S1 | On this branch against origin/main, A adds 10 to 60 gates the plan lacks, under 30 minutes on record | 70 |
| S2 | Those gates, run once, are all green | 85 |
| S3 | On v4950's range A adds under 30 minutes on record | 60 |
| S4 | On v4949's range A names movingScenes | 90 |
| S5 | The first `--browser --write` here has no real red (one that is red again alone and is not known) | 80 |
| S6 | It takes under 1.8 hours | 75 |

## 4. What this does not do

It does not catch copiedOutsideVendor's kind (a gate that walks the tree), an intermittent crash, or a gate that breaks through a page or a second import.
