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

## 5. RESULT, the first real runs (2026-12-23, this sandbox, browser 158.0.8127.36)

| | Prediction | Read | |
|---|---|---|---|
| S5 | no real red in the first browser read (80) | five red of 152; two gates at fault (compassView, pageGround), one stale census (orreryFleet), two at first try only | WRONG |
| S6 | under 1.8 hours (75) | 96 minutes | right |
| S7 | the budgeted gates all green (85) | 45 of 46; compassView, a fault in the gate | WRONG |
| S8 | under 15 minutes (70) | 10.8 minutes against 8.5 on record | right |

S1, S3 and S4 were wrong before any run (section 3b). S2 was replaced by S7.

The browser read was one run. The plain run was cut off by a two-hour limit on the job after 100 of its 125 gates; the other 25 were run after the fixes below, each alone. So S7 and S8 are read across two runs, and the plain step has not yet been run whole in its present form.

**The reds, each run again alone:**

- compassView: red 4 of 4. The page is right (dark from 10 s to 26 s of tank time). The gate waited a fixed 500 ms after the first DARK, at 10x speed, and read past the end. It now takes the lines in the look that finds them.
- pageGround: green 4 of 4 after one more red. Its corner of sub-vs-ship3d.html is a log panel 86% opaque over a moving sea. The gate read the panel, called one level of movement the viewer's OS, and stayed green with the page's background removed. It now hides what stands on the ground.
- orreryFleet, inputSets, recordDrift: censuses behind the tree, rebuilt at ship.
- gpuTimerAuto: green twice alone, 157 s. What failed is not known: the runner keeps no output of a red.
- subShipGame: stopped at 900 s; ALL PASS alone in 1,036 s, beside other checks (681 s on 2026-12-22, alone). Its 86 s was taken on 2026-12-02, before sections 18 to 29 were written, and those are most of the time. No fault in the page was looked for or found.
- budgetExile: led to boundaryLint, red on a kill in cardState nothing re-checked (a real miss of the day before, mended), and to orreryPost, red once in five (it waits for two matching captures now).

**Changed in the step for it:** a gate gets 900 s or twice its recorded cost, whichever is longer, and a red that ran to its limit says so. The browser record says what wrote it. That record still lists the five reds of the first read: it is what that read found, and the next `--browser --write` replaces it.

**subShipGame's cost, taken after the above:** 972 s alone, exit 0 (one pass). A first try gave 200 s three times: boxTimings stops a gate at 200 s and knew a stop only by its signal, and this gate catches the signal. Those were not kept; the tool files such a stop as capped now, and `--cap-s` raises its limit.
The step went on reckoning by the shared record's 86 s, so it would have cut the gate off again: the limit and A's budget now take this box's own reading of a slow gate when that is the newer.

**The plain step run whole, in its present form:** 125 gates in 28 min 47 s, 121 green, 4 red, no gate stopped at its limit. All four wait for the ship's rebuilds: inputSets, recordDrift, orreryFleet, and budgetExile (it runs orreryFleet, staleness and caseStudy live; the last two hold the page's gate count, 3099 against 3101).

**A red keeps its output (round of 2026-12-23, asked by Keith).** gpuTimerAuto was red once and what failed is lost, because the step threw a gate's output away. Now a red's first three FAIL lines are printed under it (a crash or a stop at the limit: its last lines), and all of it is kept in `swek-afterverdict/` in the temp folder until that gate next runs. A green gate leaves nothing.
