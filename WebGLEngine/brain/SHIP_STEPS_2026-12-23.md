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

## 3b. Changed after a first look at the cost, before the kind was finished

**S1 is wrong.** The first build named 203 gates here that the plan lacks, 158 minutes, not 10 to 60 and 30. Round 4 of 2026-12-22 edited hundreds of modules, and one shared tool alone (headlessGpu) is imported by 80 slow gates. **S3 is wrong too:** 289 gates and 148 minutes at v4950. The 9 minutes
that Keith was told was v4951's, the only release I had measured; over the last twelve moves of main it runs from 7 to 339 minutes.

**S4 is wrong, and so was the claim behind it** in SLOW_POOL_READ section 7: movingScenes imports nothing by a relative path. It loads its modules through a helper that takes a path from the engine folder, so "imports a changed module" does not find it. I had the claim from a list and had not checked it.

So A is now:
* a gate over the line whose CODE NAMES a changed module, as an import or as a path in a string, from its own folder or from the engine's; pieces given to path.join are put together. Gates are not modules here;
* **inside a budget of 10 minutes on record**, the most particular first: a gate's rank is the smallest number of slow gates that name any one of its changed modules, then its cost. One that does not fit is passed over for the next that does. A gate never timed counts as 30 s;
* what is left out is counted and printed with the option that runs it all (`--range-min N`). It does not change the exit code: most ships will leave some out.

At v4949 this runs 34 gates and movingScenes is the 21st, 4.3 minutes in. That is the one real case there is, and the rule was chosen while looking at it: it is not evidence that the next one is caught. On main's twelve last moves the budget takes 15 to 95 gates.

**C's set changed too, before its first run.** The gate's own row for the four broken gates went red: glTimerCheck names no browser in its code. My 143 had counted a comment at the end of a code line. A browser gate is now one that starts a browser itself or names a module that does. The shared WebGPU
harness is left out by name (174 gates, 1.7 hours on record): the read on Chromium 158 found none of them broken by it. They are counted and printed. S5 and S6 stand for the new set.

| | Prediction | Confidence |
|---|---|---|
| S7 | The budgeted gates on this branch, run once, are all green (in place of S2) | 85 |
| S8 | They take under 15 minutes | 70 |

## 4. What this does not do

It does not catch copiedOutsideVendor's kind (a gate that walks the tree), an intermittent crash, or a gate that breaks through a page or a second import.
