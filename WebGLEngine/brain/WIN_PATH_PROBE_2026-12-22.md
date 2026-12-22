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
