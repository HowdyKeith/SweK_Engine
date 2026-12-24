# The Windows path probe, NATIVE level (2026-12-22)

## 1. Why

The v4951 ship cost one extra rig verify and one laptop verdict to separator bugs in gates that were green in the sandbox:

* **Twelve gates red on Greener** (verify-2bf08e85-tqfbi8, commit 2bf08e855): ten sub-fleet study gates (a `path.join(ENG, OUT)` result against a
  forward-slash `endsWith`), `tsncRig` (a posix-spelt fake box) and `vpxProbe` (an execute bit read with `fs.accessSync`, which win32 answers as existence).
* **One gate red on Keith's laptop** (box win32-x64-8c-8gb-fe8d9a, commit 357ba5b1a): `bezierEasing`. Commit 3a3005f36 (2026-12-10) normalised one side of
  its comparison and left the other built with `path.join`. Before that commit both sides were native and the gate was right on Windows. The comment and commit
  message of c7ff897bf dated the bug to v4224; that was wrong and is corrected with this round. `posixAssumption.mjs` lists this gate as "retiredCorrect" with the
  reason that its expectation "became the posix literal"; it had not.

Both static scans (`posixAssumption`, `winPathLint`) said clean on all thirteen. `winPathShim.mjs` exists to reproduce the class here, and it did not help for two
reasons: no ship step runs it, and it respells `path.join` only for invented roots ("/x"), so a comparison built from a REAL root or a relative path is unseen.

## 2. What will be built

`tools/ship/winPathNative.mjs`, a second shim loaded the same way (`node --import`), and `--native` on `winPathLint.mjs --probe`:

* every `path.*` result is spelt with backslashes and every `path.*` argument is read with either separator, real roots and relative paths included; `path.sep` is a backslash;
* `fileURLToPath`, `os.tmpdir`, `os.homedir`, `fs.mkdtempSync` and `fs.realpathSync` answer in backslashes, `pathToFileURL` takes them;
* the `fs` calls (sync, callback, promises, streams) take either separator;
* a child process gets its path arguments and `cwd` respelt back, and a node child loads the shim too, so it prints native paths as it would on Windows;
* `fs.accessSync(p, X_OK)` answers as existence, and a file's mode carries no execute bit.

`process.platform` is NOT changed: that sends a gate into its real win32 branch (taskkill, .exe), which this box cannot run. The existing shim and its gate stay as they are.

## 3. The measurement

* **Known bugs (13):** the twelve gates as they stood at 2bf08e855 and `bezierEasing` at 357ba5b1a, each with the repository at that commit.
* **Their fixes (13):** the same gates now.
* **False alarms:** the gates the laptop ran and passed. It ran 2,050 gates and three were red (bezierEasing, and H119 and H134 for its GPU). Its list was not
  printed; the stand-in is the shared record's gates under the 3,000 ms budget (2,077), minus those three and the capped ones the log names. A gate in it that is red only under the shim,
  alone, twice, is read by hand and called a FALSE ALARM or a REAL BUG that the laptop could not have seen (with the reason).

## 4. The rule, fixed now

The probe becomes a ship step (`--probe --native --changed`, before the rig is asked) only if it turns at least 12 of the 13 known bugs red AND its false alarms are at most
10 percent of the gates in the false-alarm set. Otherwise it stays a tool and this file says so.

## 5. Predictions, recorded before any of the code

| | Prediction | Confidence |
|---|---|---|
| P1 | all 13 known bugs go red under the native shim | 60 |
| P2 | the existing shim turns at most 2 of the 13 red | 65 |
| P3 | all 13 fixed gates read SAME | 65 |
| P4 | false alarms at most 5 percent | 45 |
| P5 | false alarms at most 10 percent | 65 |
| P6 | at least one real Windows bug is found that neither Windows box has shown | 60 |

**Seen before this registration, said plainly:** on 2026-12-21 a scratch emulation (path functions swapped for `path.win32`, `process.platform` set to win32) turned subFleetHold and tsncRig
red here, and could not run vpxProbe or bezierEasing at all. So P1 is not blind for two of the thirteen.

## 6. What this does not say

A shim is not Windows. Drive letters, case-insensitive names, the 260-character limit, file locks, kill semantics, line endings and a space in the node path are not reproduced. A green
probe is not a green rig.

## 7. RESULT (2026-12-22): ALL THIRTEEN CAUGHT, 5.1 PERCENT FALSE ALARMS AS FIRST BUILT, 0.24 PERCENT AS IT STANDS -- IT IS A SHIP STEP

**The registered reading (the shim as first built, 5f7b9c583).**

| | |
|---|---|
| Known bugs red only under the native shim | **13 of 13** |
| The same thirteen under the older shim | 2 of 13 (`tsncRig`, and `vpxProbe` for another reason: its fake roots) |
| Their fixes read SAME | 12 of 13 (`vpxProbe` stays red: its repaired row asks `process.platform`, which the shim leaves alone) |
| False alarms | **106 of 2,060 (5.1 percent)**: 2,065 gates in the set, 112 red in the first pass; read again plain and shimmed, 5 were red both ways in the measuring checkout, 1 was SAME |

The rule in section 4 is met (13 is at least 12, 5.1 is at most 10), so it is step 4a of the ship skill.

**What the 106 were, read by hand: no Windows bug among them.** 36 lost their GPU because a path put in `VK_ICD_FILENAMES` reached the Vulkan loader in backslashes. 53 walked the tree and met a stray
folder named `\tmp\playwright-artifacts-...` that an earlier shimmed browser run had left in the checkout. The other 17 were read one at a time: arguments of a node child respelt that Windows leaves alone, a relative
path not respelt, `require.cache` keyed by a native path, `path.dirname` imitated where Windows keeps the slashes it is given, an execute bit decided by platform, shell scripts written to disk with native paths in them.

**Then the shim was repaired** (node's own `path.win32` functions instead of an imitation, the environment, child arguments, installed packages answered in POSIX, `require.cache`, `node:sqlite`), and two gates (`vpxProbe`,
`appInstall`) now ask the file system for the execute bit as well as the platform. The whole set again: **5 of 2,060 (0.24 percent)**, and 13 of 13 known bugs still red. That second figure is NOT blind: the repairs were made
with the first list in hand. The five: `tvpipeBridge` (`__dirname`), `ntfsMounter`, `tvDebloat` and `xbarPlugin` (a script on disk run by a shell), `headlessGpu` (a deliberate crash at exit that does not happen with the shim loaded).

**Predictions.**

| | Prediction | Confidence | Read |
|---|---|---|---|
| P1 | all 13 go red | 60 | **hit** |
| P2 | the older shim turns at most 2 red | 65 | **hit** (2) |
| P3 | all 13 fixes read SAME | 65 | **missed** (12) |
| P4 | false alarms at most 5 percent | 45 | **missed** (5.1) |
| P5 | false alarms at most 10 percent | 65 | **hit** |
| P6 | a real Windows bug neither box has shown | 60 | **missed** (none) |

**Found on the way.** `winPathLint-selfcheck` was RED in the v4951 tree: 29 lines printed or compared a raw `path.relative`, brought in by the merged branches. The gate takes 7.4 s, over the 3 s line, so neither the verdict nor
`afterVerdict` ran it; the rotation last graded it on 2026-11-27. All 29 are normalised. There are 1,001 gates over that line.

**The step on its own round.** `--probe --native --changed` over the seven gates this round touched first named two: the two shims' own gates, which load a shim inside a shim. The native shim now tells them it is a Windows host
(they skip those rows, as they do on one), and `winPathLint`'s gate, which runs the older shim in children, is left out of `--changed` and `--all` and printed as NOT PROBED.

**Not covered.** The over-budget gates have not been read under this shim. The set was green on a Windows laptop already, so P6 looked where a bug was least likely.

## 8. FIRST USE AT A SHIP (2026-12-24, v4952): 300 GATES, TWO REAL FAULTS, FIVE FALSE ALARMS, AND FOUR REDS THAT WERE NOT ABOUT WINDOWS

`--probe --native --changed --workers 3` over the 301 gates the ten merged branches changed took 95 minutes.

**Two real faults**, both in gates no Windows box had run: `flyDayDirection-selfcheck` and `flyEar-selfcheck` compare a command built with `path.join` with one typed with forward slashes. Both build it the same way now.

**Five false alarms**, each read in its code:
- `flyEar` and `flyJoOut`, one row each: a Python child prints the path it was given, and the shim hands children their paths in the real spelling. On Windows the two are one spelling.
- `tvpipeBridge`: a CommonJS module's `__dirname` is not respelled and the gate's own folder is. On Windows the two are one spelling.
- `peerJobs`: the runner's Linux branch calls `zip` with respelled relative names. Windows takes the `tar` branch.
- `cardState`, rows 6 and 7: a stand-in shell script, which Windows skips by name.

**Not about Windows.** Red both ways and mended: `colourReach` (one new file), `cardState` row 5 (thirteen commands of rounds H173 to H190 time the card and did not read its state), `copiedOutsideVendor` (two files with
their notice in the header, in no register). `avatarVoice` was red once beside other gates and is green alone. The step earned these because it runs every changed gate, the ones over the 3 s line too.

**Two not read at the 300 s limit**, then read alone with no limit: `plantedCoverage` SAME (476 s) and `flyDayRun` SAME (821 s under the shim).

**One fault of the step.** Under the shim two gates wrote a file under a respelled name into the tree itself (`\tmp\vpxloopbb-run-...\pid`, `tmpcard-state-...asked`). `git status` after a probe shows them.
