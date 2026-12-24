// WebGLEngine/tools/ship/afterVerdict-selfcheck.mjs -- v4835
//
// Run: node tools/ship/afterVerdict-selfcheck.mjs
//
// GATES tools/ship/afterVerdict.mjs, the ship ritual's step 4b as a command. Four things it must hold:
//   1. the timing-record pattern MOVED out of .claude/skills/ship/SKILL.md, character for character, and the skill
//      names the command instead of carrying a second copy;
//   2. a mention in a COMMENT selects nothing (labResults' fifteen minutes), and one in code does;
//   3. the plan DERIVES the two gates v4819 shipped red past its verdict -- orreryFleet and universeWire -- from
//      recordReach's blockers, and a world where one of them is under the sweep's line drops it;
//   4. a red is named and the run exits 1; a gate killed at the timeout is a red, not a pass.
//
// SABOTAGES, five, each red by name:
//   P. recordGuardians returns nothing                         -> 2 (orreryFleet on the plan; every blocker on it)
//   Q. the reader test reads the raw text, comments and all      -> 1 (the prose row)
//   R. a run with no exit status (killed) counts as passing       -> 1 (the red/timeout row)
//   T. the pattern loses one alternative (gate-timings)           -> 1 (the character-for-character row)
//   U. step 4b goes back to a hand-typed one-liner                -> 2 (names the command; carries no copy)
// v4846 -- SECTION 6 (TREE_RATCHETS, the third kind). Sabotages, each applied to tools/ship/afterVerdict.mjs, the gate run, restored:
//   V  plan() never adds treeRatchets                                     -> RED (over the line it is on the plan)
//   W  treeRatchets keeps a gate UNDER the line too                       -> RED (under the line it is left off)
//   X  a holds name misspelled (BASELINE_WIDEN)                           -> RED (each named in the gate's code)
// 2026-12-19 -- SECTION 6 (Round A: a gate that counts the gates; and, opt in, a gate the range itself changed). Seventeen sabotages, each applied to
// tools/ship/afterVerdict.mjs, this gate run, the file restored (md5-identical after every one), each logged only AFTER it was run:
//   S1  the matcher reads the raw text, comments and all                      -> 3 RED (section 2's prose row, definitionGates' fixture row, 6a's prose row)
//   S2  plan() never adds the enumerator kind                                 -> 4 RED (6a's code row, 6a's never-timed row, the hand list, the enumerateGates( row)
//       *** FIRST TRY, S2 WENT 3 RED, NOT 4: the row "every gate that calls enumerateGates( over the line is on the plan" STAYED GREEN, because the
//       three such gates (this one, budgetExile and quickSweep-selfcheck) all read the timing record and are on the plan for OTHER reasons. A row that cannot tell the new kind
//       from the old ones guards nothing today. It now asks for the kind (kinds.includes("enumerator")), and S2 turns it red. ***
//   S3  a never-timed enumerator counts as under the line                     -> 1 RED (6a's never-timed row)
//   S4  the pattern loses walkMjs                                             -> 4 RED (6a's never-timed row, the hand list, gateEnumerators() live, the pattern pinned character for character)
//   S5  changedFiles drops the untracked files                                -> 2 RED (the real-git row, changedGates)
//   S6  changedFiles diffs against the base itself, not the merge base        -> 2 RED (main's own later edit z appears)
//   S7  the diff keeps deleted files (--diff-filter=AMRD)                     -> 2 RED
//   S8  the diff is not relative to the folder                                -> 2 RED (eng/-prefixed paths and the file outside the folder)
//   S9  the cap comparison is flipped (m < capMs)                             -> 3 RED (the plan row, runAll, the outcome row)
//   S10 a gate there for another reason too is capped as well                 -> 3 RED
//   S11 runAll runs the capped gate                                           -> 2 RED
//   S12 a capped gate counts as a pass in the outcome (exit 0, not 3)         -> 1 RED
//   S13 the stale-record note needs 30x, not 3x                               -> 1 RED
//   S14 the stale-record note loses its 30 s floor                            -> 1 RED
//   S15 --base / --cap-s without --changed is ignored                         -> 1 RED (the command-line row)
//   S16 a base that cannot be resolved does not stop the run                  -> 1 RED
//   S17 an unresolvable base reads as an empty list (ok:true, no files)       -> 3 RED (the refusal row, the real depth-1 clone, the command line)
// definitionGates-selfcheck went RED on the first build (555 / 1689 / 1388 against 554 / 1687 / 1386): gateEnumerators and GATE_ENUMERATOR were exported and
// named by no gate. They are now named by rows here (the live gateEnumerators() row and the pattern row) and the ratchets are NOT raised.
// 2026-12-23 -- SECTIONS 0 AND 7 (the gates that name a changed module; the browser gates when the browser changes). Thirty-two sabotages of
// tools/ship/afterVerdict.mjs, run in three checkouts, the file md5-identical after; all 32 red, each naming a row. The count is the red rows:
//   A1 path.join's pieces not joined 1 | A2 engine-relative names dropped 6 | A3 comments name modules 1 | A4 a changed gate is a module 4 | A5 fast gates kept 4 | A6 the
//   shared tools first 3 | A7 the cost tie dropped 3 | A8 the budget stops at the first misfit 1 | A9 an untimed gate is free 2 | A10 a gate already planned spends it 1 |
//   A11 what is left out not handed back 1 | A12 the kind never added 2 | A13 an asked base that fails let through 1
//   B1 no hop to a module that starts one 2 | B2 the harness not left out 1 | B3 fast ones kept 1 | B4 the far ones not followed 1 | B5 a comment starts one 1 | B6 whole
//   versions compared 1 | B7 any version the same 1 | B8 any platform answers 1 | B9 no browser is the same 1 | B10 writing drops the other platform 1 | B11 due gates off the
//   green count 1 | B12 due read as shallow 1 | B13 silent beside a red 1 | B14 never said to be due 1 | B15 the browser left running 1 | B16 a failed start throws 1 |
//   B17 --write alone ignored 1 | B18 --browser takes --changed 1 | B19 the reds not kept 1
//   B10, B15 and B16 at first CRASHED or HUNG this gate and named nothing: B10's row reads with ?. now, and the browser's row went to section 0, before any real command.
//   2026-12-23: the record not saying what wrote it (recordProvenance named the first real one) 1.
//   The same day, a gate's limit: the recorded cost ignored 1 | a red at its limit not said 1.
//   And the costs: an older own reading taken 1 | a cut one taken 1 | the sweep's line ignored 1 | the plan's lists on the shared record alone 1.
//   A red's output (same day, a separate checkout, md5 the same): thrown away 4 | standard error not kept 1 | a green gate's file left 1 | the tally taken for a row 1 | every row printed 1 | a crash shows nothing 2 | the home folder left in 1 | the tree's folder left in 1 | the step without the runner 1 | the lines not printed 3.
"use strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as AV from "./afterVerdict.mjs";
import { reach } from "./recordReach.mjs";
import { enumerateGates } from "./gateSweep.mjs";
import { gateReport } from "./gateReport.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ROOT = path.resolve(ENG, "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

// ---- 0. asking the browser its version. First, because a browser left running hangs every real command below ----
{
    const B1 = "chrom" + "ium", fake = (o) => ({ resolve: () => ({ [B1]: o }) }), ask = (o) => AV.askBrowser(fake(o)).catch(() => "THREW"); let shut = 0;
    const v1 = await ask({ launch: async () => ({ version: () => "9.1", close: async () => { shut++; } }) }), v2 = await ask({ launch: async () => { throw new Error("no"); } }), v3 = await ask(null);
    ok("!! the version is the started browser's own, and the browser is closed; one that will not start, or none, is null and never a throw", v1 === "9.1" && shut === 1 && v2 === null && v3 === null, [v1, shut, v2, v3].join(" "));
}
const say = (m) => console.log("  ----  " + m);
// v4904 -- SECTION 5 now names FIVE history gates; two more sabotages: G a staleness gate's own guard removed (`if (!shallow) try` -> `try`) -> 1 RED (the own-guard row); H mutationScore dropped from NEEDS_HISTORY -> 2 RED (the count and the own-guard rows).
// v4838 -- SECTION 5 (a shallow clone cannot grade the two gates that read git history). Six sabotages, each applied to tools/ship/afterVerdict.mjs, the gate run, the file restored (md5-identical):
//   A  the shallow skip never fires (`false &&`)                          -> 1 RED (the not-run / not-red / named row)
//   B  ungraded gates exit 0, which would read as a pass                   -> 1 RED (the exit-3 row)
//   C  isShallow trusts stdout without the exit status. *** FIRST TRY WENT 0 RED: the "failed command" fixture printed nothing, so the check was never needed. The fixture is now a failed command that STILL printed "true". *** -> 1 RED
//   D  a red no longer outranks the ungraded count (exit 1 -> 0 when ungraded) -> 1 RED
//   E  a history gate misspelled in NEEDS_HISTORY (not a real gate)         -> 1 RED (the real-gates row)
//   F  the command line never passes `shallow` on to runAll                  -> 1 RED (the wiring row)
// MEASURED, NOT ARGUED: on a depth-1 clone of the v4837 commit orreryFleet-selfcheck and budgetExile-selfcheck both exit 1; after `git fetch --unshallow` (2,400 commits) both exit 0. Keith's rig saw exactly these two.
console.log("afterVerdict-selfcheck -- step 4b is a command, and it runs what no ship-time step ran\n");

console.log("1. the pattern moved out of the skill rather than being copied");
{
    const skill = fs.readFileSync(path.join(ROOT, ".claude", "skills", "ship", "SKILL.md"), "utf8");
    const step = (skill.split(/^## 4b\./m)[1] || "").split(/^## /m)[0];
    ok("!! step 4b of the ship skill runs tools/ship/afterVerdict.mjs", /node tools\/ship\/afterVerdict\.mjs/.test(step),
        step ? step.split("\n").find((l) => /afterVerdict/.test(l)) || "(step 4b names no afterVerdict command)" : "no step 4b in SKILL.md");
    ok("...and carries no copy of the pattern, so there is one list and not two",
        !step.includes("sweep-timings|quickSweep") && !/enumerateGates\(\)\.filter/.test(step),
        "a second copy is how a list drifts: the next edit lands in one of them");
    // the pattern as the skill held it until v4835 (frozen here as the evidence of the move, not as a second list)
    const SKILL_UNTIL_V4835 = String.raw`sweep-timings|quickSweep\.mjs|sweepCoverage\.mjs|sweepRotation\.mjs|recordReach\.mjs|declaredCost\.mjs|budgetExile\.mjs|redCensus\.mjs|timingsTarget|readTimings|capReading|gate-timings`;
    ok("...and the pattern the command holds is the one the skill held until v4835, character for character",
        AV.TIMING_READER.source === SKILL_UNTIL_V4835, AV.TIMING_READER.source.length + " characters");
}

console.log("\n2. a mention in prose selects nothing; a mention in code does");
{
    const src = {
        "a/prose-selfcheck.mjs": "// this gate once read tools/ship/sweep-timings.json, at length\nconsole.log('ok');\n",
        "a/code-selfcheck.mjs": "import fs from 'node:fs';\nconst t = JSON.parse(fs.readFileSync('tools/ship/sweep-timings.json', 'utf8'));\n",
        "a/module-selfcheck.mjs": "import { readTimings } from '../tools/ship/recordReach.mjs';\n",
    };
    const got = AV.timingReaders({ gates: Object.keys(src), read: (g) => src[g] });
    ok("!! *** a gate that names the record only in a comment is NOT selected -- labResults' fifteen minutes ***",
        !got.includes("a/prose-selfcheck.mjs"), JSON.stringify(got));
    ok("...a gate that reads it in code is, and so is one that imports a module that reads it",
        got.includes("a/code-selfcheck.mjs") && got.includes("a/module-selfcheck.mjs"), JSON.stringify(got));
    const live = AV.timingReaders();
    const lab = live.find((g) => /labResults-selfcheck/.test(g));
    say(`on this tree: ${live.length} timing-record readers; labResults ${lab ? "IS still selected (" + lab + ")" : "is not"}`);
}

console.log("\n3. the plan holds the two gates v4819 shipped red past its verdict, by derivation");
{
    const R = reach();
    const p = AV.plan({ r: R });
    const has = (g) => p.find((x) => x.gate === g);
    const FLEET = "tools/ship/orreryFleet-selfcheck.mjs", WIRE = "tools/ship/universeWire-selfcheck.mjs";
    const f = has(FLEET), w = has(WIRE);
    ok("!! *** orreryFleet-selfcheck is on the plan as a frozen record's only guard over the sweep's line ***",
        !!f && f.why.some((x) => x.startsWith("the only guard")), f ? f.why.join("; ").slice(0, 200) : "absent from the plan");
    ok("!! *** universeWire-selfcheck is on it too ***", !!w, w ? w.why.join("; ").slice(0, 200) : "absent from the plan");
    ok("...every recordReach blocker is on the plan, and nothing is on it for no reason",
        R.blockers.every((b) => has(b.gate)) && p.every((x) => x.why.length > 0),
        `${R.blockers.length} blockers, ${p.length} on the plan`);
    // A world where orreryFleet is under the line: the quick sweep runs it, so the plan must not.
    const T = JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", "sweep-timings.json"), "utf8"));
    const cheap = { ...T, ok: true, entries: Object.keys(T.timings).length, timings: { ...T.timings, [FLEET]: 900 } };
    const p2 = AV.plan({ r: reach({ timings: cheap }) });
    const f2 = p2.find((x) => x.gate === FLEET);
    ok("...and in a world where orreryFleet reads 900 ms, it leaves the guard half -- the quick sweep runs it there",
        !f2 || !f2.why.some((x) => x.startsWith("the only guard")), f2 ? f2.why.join("; ") : "not on the plan");
    const cost = p.reduce((s, x) => s + (T.timings[x.gate] || 0), 0);
    say(`the step on this tree: ${p.length} gates, ${(cost / 60000).toFixed(1)} minutes by the shared record's newest readings`);
    gateReport("tools/ship/afterVerdict-selfcheck.mjs").table("the step on this tree, by why a gate is on it (a gate with two reasons counts under each)", ["reason", "gates"],
        Object.entries(p.reduce((n, x) => { for (const w of x.why) { const k = w.replace(/^the only guard of .*/, "the only guard of a record, and over the sweep's line").replace(/[:(].*$/, "").trim(); n[k] = (n[k] || 0) + 1; } return n; }, {})).sort((a, b) => b[1] - a[1]),
        `${p.length} gates, ${(cost / 60000).toFixed(1)} minutes by the shared record's newest readings`).write();
}

console.log("\n3b. v4846 -- a tree-wide count a merge moves is graded whenever the sweep does not run its gate");
{
    const { noComments } = await import("./sourceScan.mjs");
    const missing = AV.TREE_RATCHETS.flatMap((x) => { let c = ""; try { c = noComments(fs.readFileSync(path.join(ENG, x.gate), "utf8")); } catch { return [x.gate + " (no such gate)"]; }
        return x.holds.filter((h) => !new RegExp((/\.(json|mjs)$/.test(h) ? "" : "\\b(?:const|let)\\s+") + h.replace(/\./g, "\\.") + (/\.(json|mjs)$/.test(h) ? "" : "\\s*=\\s*\\d")).test(c)).map((h) => x.gate + ": " + h); });
    ok("!! every TREE_RATCHETS gate exists and freezes the number it is listed for -- a constant declared in its code, or the file it reads",
        missing.length === 0, missing.length ? "NOT FOUND: " + missing.join(", ") : AV.TREE_RATCHETS.map((x) => path.basename(x.gate, "-selfcheck.mjs") + " " + x.holds.join("/")).join("; "));
    const T = JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", "sweep-timings.json"), "utf8"));
    const DG = "tools/ship/definitionGates-selfcheck.mjs", world = (ms) => ({ ...T, timings: { ...T.timings, [DG]: ms } });
    const over = AV.plan({ r: reach(), timings: world(3100) }).find((x) => x.gate === DG), under = AV.plan({ r: reach(), timings: world(1200) }).find((x) => x.gate === DG);
    ok("!! *** definitionGates at 3,100 ms -- where it sat while main went red on it twice -- is on the plan, as a tree-wide count; at 1,200 ms the sweep runs it and the plan leaves it off ***",
        !!over && over.why.some((w) => /tree-wide count a merge moves/.test(w)) && !under,
        over ? over.why.join("; ").slice(0, 160) : "absent at 3,100 ms");
    const live = AV.plan({ r: reach() }), off = AV.TREE_RATCHETS.filter((x) => !(T.timings[x.gate] <= (T.budgetMs ?? 3000)) && !live.find((p) => p.gate === x.gate));
    ok("...and on this tree every one is either under the sweep's line or on the plan -- none is run by nothing",
        off.length === 0, AV.TREE_RATCHETS.map((x) => `${path.basename(x.gate, "-selfcheck.mjs")} ${T.timings[x.gate] ?? "untimed"} ms ${live.find((p) => p.gate === x.gate) ? "planned" : "swept"}`).join(", "));
}

console.log("\n4. a red is named and the run says so; a timeout is a red");
{
    const lines = [];
    const fake = { "x/pass-selfcheck.mjs": { status: 0 }, "x/fail-selfcheck.mjs": { status: 1 }, "x/hang-selfcheck.mjs": { status: null, signal: "SIGTERM" } };
    const list = Object.keys(fake).map((g) => ({ gate: g, why: ["fixture"] }));
    const reds = AV.runAll(list, { run: (g) => fake[g], out: (m) => lines.push(m) });
    ok("!! *** the failing gate and the killed one are both RED, by name; the passing one is not ***",
        reds.length === 2 && reds.some((r) => r.gate === "x/fail-selfcheck.mjs") && reds.some((r) => r.gate === "x/hang-selfcheck.mjs" && /killed/.test(String(r.code))),
        lines.join(" | "));
    // 4b: what a red said. Real gates, run by the step's own runner, in a folder of their own.
    const W = fs.mkdtempSync(path.join(os.tmpdir(), "av-red-")), D = path.join(W, "logs"), put = (n, t) => fs.writeFileSync(path.join(W, n + "-selfcheck.mjs"), t);
    try {
        put("rows", 'for (let i = 0; i < 5; i++) console.log("  FAIL  row " + i + " in " + process.cwd()); console.log("  PASS  fine"); console.log("FAIL -- 5 check(s)"); process.exit(1);');
        put("crash", 'console.log("  PASS  one"); console.error("boom: no such thing"); process.exit(7);');
        put("stuck", 'console.log("  PASS  before it hung"); process.on("SIGTERM", () => process.exit(1)); setTimeout(() => {}, 60000);');
        put("fine", 'console.log("  PASS  yes");'); put("mute", "process.exit(1);");
        const said = [], names = ["rows", "crash", "stuck", "fine", "mute"].map((n) => ({ gate: n + "-selfcheck.mjs", why: ["fixture"] }));
        const rr = AV.runAll(names, { timeoutMs: 1500, out: (m) => said.push(m), run: AV.gateRunner({ cwd: W, dir: D }) });
        const under = (n) => { const i = said.findIndex((l) => l.includes(n + "-selfcheck.mjs") && /^  (RED|ok)/.test(l)), o = []; for (let k = i + 1; k < said.length && said[k].startsWith("          | "); k++) o.push(said[k].slice(12)); return o; };
        ok("4b !! *** a red's first three FAIL lines are printed under it, the rest counted, and the tally line is not taken for a row ***", rr.length === 4 && under("rows").length === 4 && under("rows").slice(0, 3).every((l, i) => l.startsWith("FAIL  row " + i)) && /^\(2 more FAIL line\(s\)\) all of it: logs\/rows-selfcheck\.log/.test(under("rows")[3]), under("rows").join(" | "));
        ok("4b !! a crash has no FAIL line: its last lines are shown, standard error with them", under("crash").includes("boom: no such thing") && /no FAIL line/.test(under("crash").at(-1)), under("crash").join(" | "));
        ok("4b !! a gate stopped at its limit shows what it had said by then", under("stuck").includes("PASS  before it hung"), under("stuck").join(" | "));
        ok("4b a gate that says nothing is said to have said nothing; a green one prints nothing and leaves no file", /it printed nothing/.test(under("mute").join()) && under("fine").length === 0 && fs.readdirSync(D).sort().join() === "crash-selfcheck.log,mute-selfcheck.log,rows-selfcheck.log,stuck-selfcheck.log", fs.readdirSync(D).join());
        ok("4b the file holds the whole output", fs.readFileSync(path.join(D, "rows-selfcheck.log"), "utf8").split("\n").filter((l) => /row \d/.test(l)).length === 5);
        const f = AV.failLines("  FAIL  at /home/kk/tree/x.mjs and /home/kk/other\n", { tree: "/home/kk/tree", home: "/home/kk" }).rows[0];
        ok("4b !! the tree's folder and the home folder are not in the lines: a rig's log is pushed", f === "FAIL  at <tree>/x.mjs and ~/other", f);
        ok("4b the step's own runner is the one used when none is given", /run = gateRunner\(\{ cwd \}\)/.test(fs.readFileSync(path.join(ENG, "tools/ship/afterVerdict.mjs"), "utf8")));
    } finally { fs.rmSync(W, { recursive: true, force: true }); }
    // The real CLI, driven: --list writes nothing and exits 0; an unknown option is refused before anything runs.
    const cli = (args) => spawnSync(process.execPath, [path.join(ENG, "tools", "ship", "afterVerdict.mjs"), ...args], { cwd: ENG, encoding: "utf8", timeout: 120000 });
    const l = cli(["--list"]);
    ok("--list prints the plan and runs nothing", l.status === 0 && /\[afterVerdict\] \d+ gates:/.test(l.stdout), (l.stdout || "").split("\n")[0]);
    const b = cli(["--lst"]);
    ok("...and a mistyped option is refused with exit 2 and the nearest spelling", b.status === 2 && /did you mean --list/.test(b.stderr), (b.stderr || "").split("\n")[0]);
}

console.log("\n5. a shallow clone cannot grade the two gates that read git history, and says so (v4838)");
{
    const names = Object.keys(AV.NEEDS_HISTORY), all = new Set(enumerateGates().map((g) => g.split(path.sep).join("/")));
    ok("!! *** the history gates are real gates in this tree, each with a stated reason, and orreryFleet-selfcheck really runs `git log` ***",
        names.length === 5 && names.every((g) => all.has(g) && AV.NEEDS_HISTORY[g].length > 20) &&
        /execFileSync\("git", \["log"/.test(fs.readFileSync(path.join(ENG, "tools", "ship", "orreryFleet-selfcheck.mjs"), "utf8")), names.join(", "));
    // v4904 -- the three staleness gates that ask `git log <commit>..HEAD` carry their OWN shallow guard (they print NOT GRADED and exit 0 on a shallow clone, which this command would read as a pass if they were not also listed above)
    const own = ["mutationScore", "mechanical", "operators"].map((g) => [g, fs.readFileSync(path.join(ENG, "tools", "ship", g + "-selfcheck.mjs"), "utf8")]);
    ok("!! the three staleness gates are listed here AND each guards itself: a `--is-shallow-repository` probe that skips the git log and says NOT GRADED", own.every(([g, src]) => AV.NEEDS_HISTORY["tools/ship/" + g + "-selfcheck.mjs"] && /is-shallow-repository/.test(src) && /if \(!shallow\) try/.test(src) && /NOT GRADED/.test(src)), own.map(([g]) => g).join(", "));
    // a real shallow clone of a real two-commit repository, and the original: the answer is read from git, not typed
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "av-shallow-")), git = (cwd, ...a) => spawnSync("git", a, { cwd, encoding: "utf8" });
    git(tmp, "init", "-q", "src"); const src = path.join(tmp, "src");
    git(src, "config", "user.email", "t@t"); git(src, "config", "user.name", "t");
    for (const n of [1, 2]) { fs.writeFileSync(path.join(src, "f.txt"), String(n)); git(src, "add", "-A"); git(src, "commit", "-q", "-m", "c" + n); }
    git(tmp, "clone", "-q", "--depth", "1", "file://" + src, "shallow");
    ok("!! isShallow() reads git: a depth-1 clone is shallow, its source is not, and a directory that is no repository is not", AV.isShallow({ cwd: path.join(tmp, "shallow") }) === true && AV.isShallow({ cwd: src }) === false && AV.isShallow({ cwd: os.tmpdir() }) === false);
    fs.rmSync(tmp, { recursive: true, force: true });
    ok('...and its injected answers: "true" is shallow; "false", a failed command that still printed "true", and no answer are not', AV.isShallow({ run: () => ({ status: 0, stdout: "true\n" }) }) && !AV.isShallow({ run: () => ({ status: 0, stdout: "false\n" }) }) && !AV.isShallow({ run: () => ({ status: 128, stdout: "true\n" }) }) && !AV.isShallow({ run: () => ({ status: null, stdout: "" }) }));
    const calls = [], lines = [], fake = (g) => { calls.push(g); return { status: g.includes("fail") ? 1 : 0 }; };
    const [H1, H2] = names.slice(0, 2), plan5 = [{ gate: "x/pass-selfcheck.mjs", why: ["f"] }, { gate: H1, why: ["f"] }, { gate: "x/fail-selfcheck.mjs", why: ["f"] }, { gate: H2, why: ["f"] }];
    const ungraded = [], reds = AV.runAll(plan5, { shallow: true, ungraded, run: fake, out: (m) => lines.push(m) });
    ok("!! *** on a shallow clone the two history gates are NOT RUN and are NOT reds -- they are ungraded, named, with the command that fixes it; the other gates run and a real red is still a red ***",
        !calls.includes(H1) && !calls.includes(H2) && calls.length === 2 && ungraded.map((u) => u.gate).join() === [H1, H2].join() && reds.length === 1 && reds[0].gate === "x/fail-selfcheck.mjs" &&
        lines.filter((l) => /SKIP/.test(l) && /git fetch --unshallow/.test(l)).length === 2, lines.join(" | ").slice(0, 300));
    calls.length = 0; const reds2 = AV.runAll(plan5, { shallow: false, ungraded: [], run: fake, out: () => {} });
    ok("...and on a full clone the same plan runs ALL FOUR gates (the skip is the shallow clone's, never a standing exemption)", calls.length === 4 && calls.includes(H1) && calls.includes(H2) && reds2.length === 1);
    const o0 = AV.outcome({ reds: [], ungraded: [], total: 57 }), o1 = AV.outcome({ reds: [{ gate: "a" }], ungraded: [{ gate: H1 }], total: 57 }), o3 = AV.outcome({ reds: [], ungraded: [{ gate: H1 }, { gate: H2 }], total: 57 });
    ok("!! *** a run with ungraded gates exits 3 -- not 0 (that would read as a pass) and not 1 (that would read as a defect in the tree) ***; a red outranks it with 1; a clean run is 0",
        o0.code === 0 && /all 57 green/.test(o0.line) && o1.code === 1 && /1 RED/.test(o1.line) && /1 more NOT GRADED/.test(o1.line) && o3.code === 3 && /55 green, 2 NOT GRADED/.test(o3.line) && /git fetch --unshallow/.test(o3.line), `${o0.code} / ${o1.code} / ${o3.code}: ${o3.line.slice(0, 120)}`);
    const avSrc = fs.readFileSync(path.join(ENG, "tools", "ship", "afterVerdict.mjs"), "utf8");
    ok("...and the command line is wired to all of it: it asks isShallow(), hands the answer to runAll, and exits with outcome()'s code", /isShallow\(\)/.test(avSrc) && /runAll\(p, \{ timeoutMs, shallow, ungraded \}\)/.test(avSrc) && /process\.exitCode = o\.code/.test(avSrc));
}

console.log("\n6. 2026-12-19 -- a gate that counts the gates, and (opt in) a gate the range itself changed, are graded when the sweep did not run them");
{
    // 6a. the enumerator kind, driven with fixtures: code selects, prose does not, the sweep's line decides, never timed counts as over it
    const src = {
        "x/walk-selfcheck.mjs": 'import { enumerateGates } from "./gateSweep.mjs";\nconst n = enumerateGates().length;',
        "x/prose-selfcheck.mjs": "// counts the tree through enumerateGates() -- in prose only\nconst n = 3;",
        "x/fast-selfcheck.mjs": "const n = gateFiles().length;",
        "x/new-selfcheck.mjs": "const n = walkMjs().length;",
    };
    const T0 = { budgetMs: 3000, timings: { "x/walk-selfcheck.mjs": 9000, "x/prose-selfcheck.mjs": 9000, "x/fast-selfcheck.mjs": 800 } };
    const P = AV.plan({ gates: Object.keys(src), read: (g) => src[g], r: { blockers: [] }, timings: T0 }), on = (g) => P.find((x) => x.gate === g);
    ok("!! *** a gate whose CODE calls a gate-list walker and sits over the sweep's line is on the plan as an enumerator, with its recorded cost ***",
        !!on("x/walk-selfcheck.mjs") && on("x/walk-selfcheck.mjs").kinds.includes("enumerator") && on("x/walk-selfcheck.mjs").ms === 9000 && /enumerates the gate list/.test(on("x/walk-selfcheck.mjs").why.join()),
        JSON.stringify(on("x/walk-selfcheck.mjs") || null).slice(0, 200));
    ok("!! ...a mention in a COMMENT selects nothing, and a walker UNDER the line is left to the sweep", !on("x/prose-selfcheck.mjs") && !on("x/fast-selfcheck.mjs"), P.filter((x) => x.gate.startsWith("x/")).map((x) => x.gate).join(", "));
    ok("!! ...and a gate never timed is over the line by default: on the plan, said to be untimed", !!on("x/new-selfcheck.mjs") && on("x/new-selfcheck.mjs").ms === null && /never timed/.test(on("x/new-selfcheck.mjs").why.join()), (on("x/new-selfcheck.mjs") || {}).why + "");
    // 6b. live: the derived list against a hand list, on this tree's own record
    const T = JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", "sweep-timings.json"), "utf8")), line = T.budgetMs ?? 3000, live = AV.plan({ r: reach() });
    const HAND = ["moduleRefs", "changedPaths", "exitBusy", "checkerCensus", "constantRows", "wasmTeardown", "vendoredLicences", "gateSelection"].map((n) => "tools/ship/" + n + "-selfcheck.mjs");
    const missing = HAND.filter((g) => !(T.timings[g] <= line) && !(live.find((x) => x.gate === g) || { kinds: [] }).kinds.includes("enumerator"));
    ok("!! *** the eight gates found by hand on 2026-12-19 each call a gate-list walker: over the line they are on the plan as enumerators, under it the sweep has them ***", missing.length === 0,
        missing.length ? "MISSING: " + missing.join(", ") : HAND.map((g) => path.basename(g, "-selfcheck.mjs") + " " + (T.timings[g] ?? "untimed") + (live.find((x) => x.gate === g) ? " planned" : " swept")).join(", "));
    const GE = AV.gateEnumerators(), geNames = GE.map((x) => x.gate);
    ok("!! gateEnumerators() on this tree's record: each is over the sweep's line or never timed, and every hand-found gate over the line is among them",
        GE.every((x) => x.ms === null || x.ms > line) && HAND.filter((g) => !(T.timings[g] <= line)).every((g) => geNames.includes(g)), GE.length + " gates, " + GE.reduce((n, x) => n + (x.ms || 0), 0) + " ms recorded");
    ok("!! the pattern is the five spellings measured on 2026-12-19, character for character -- a sixth walker is a decision, not a drift",
        AV.GATE_ENUMERATOR.source === String.raw`\b(?:enumerateGates|gateFiles|walkGates|allGates|walkMjs)\b`, AV.GATE_ENUMERATOR.source);
    const noCmt = (await import("./sourceScan.mjs")).noComments, all = enumerateGates().map((g) => g.split(path.sep).join("/"));
    const calls = all.filter((g) => { try { return /\benumerateGates\s*\(/.test(noCmt(fs.readFileSync(path.join(ENG, g), "utf8"))); } catch { return false; } });
    const off = calls.filter((g) => !(T.timings[g] <= line) && !(live.find((x) => x.gate === g) || { kinds: [] }).kinds.includes("enumerator"));
    ok("...and every gate that calls enumerateGates( itself, over the line, is on the plan AS AN ENUMERATOR (not merely planned for some other reason) -- none is run by nothing", off.length === 0, off.length ? "NOT PLANNED AS ENUMERATORS: " + off.join(", ") : calls.length + " call it; " + calls.filter((g) => !(T.timings[g] <= line)).length + " are over the line");

    // 6c. the changed kind, from a real git repository: committed since the merge base, uncommitted, untracked; not deleted, not main's own later work, not outside the folder
    const repo = fs.mkdtempSync(path.join(os.tmpdir(), "av-changed-")), eng = path.join(repo, "eng");
    const git = (cwd, ...a) => spawnSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", ...a], { cwd, encoding: "utf8" });
    const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true }); fs.writeFileSync(path.join(repo, f), t); };
    const G = (n) => "eng/tools/ship/" + n + "-selfcheck.mjs";
    git(repo, "init", "-q"); git(repo, "symbolic-ref", "HEAD", "refs/heads/trunk");
    for (const n of ["a", "b", "e", "f", "z"]) w(G(n), "// " + n + "\n");
    w("outside.txt", "1\n"); git(repo, "add", "-A"); git(repo, "commit", "-q", "-m", "c1");
    const c1 = git(repo, "rev-parse", "HEAD").stdout.trim();
    git(repo, "checkout", "-q", "-b", "feat");
    w(G("a"), "// a2\n"); w(G("c"), "// c\n"); w("outside.txt", "2\n"); git(repo, "rm", "-q", G("e")); git(repo, "mv", G("f"), G("g"));
    git(repo, "add", "-A"); git(repo, "commit", "-q", "-m", "c2");
    git(repo, "checkout", "-q", "trunk"); w(G("z"), "// z2\n"); git(repo, "add", "-A"); git(repo, "commit", "-q", "-m", "t2");
    git(repo, "checkout", "-q", "feat"); w(G("b"), "// b2\n"); w(G("d"), "// d\n");
    const C = AV.changedFiles({ base: "trunk", cwd: eng }), want = ["a", "b", "c", "d", "g"].map((n) => "tools/ship/" + n + "-selfcheck.mjs");
    ok("!! *** changedFiles reads the range from git: edited, added, renamed, UNCOMMITTED and UNTRACKED files are in; the deleted one, main's own later edit (z) and a file outside the folder are out ***",
        C.ok && JSON.stringify(C.files) === JSON.stringify(want), C.ok ? C.files.join(", ") : C.why);
    const gs = ["a", "b", "c", "d", "e", "g", "z"].map((n) => "tools/ship/" + n + "-selfcheck.mjs");
    const tm = { budgetMs: 3000, timings: { "tools/ship/a-selfcheck.mjs": 9000, "tools/ship/b-selfcheck.mjs": 500, "tools/ship/d-selfcheck.mjs": 20000, "tools/ship/g-selfcheck.mjs": 4000 } };
    const CG = AV.changedGates({ files: [...C.files, "notes.txt"], gates: gs, timings: tm });
    ok("!! ...and changedGates keeps only the gates the sweep did not run: over the line (a, d, g) or never timed (c); b is under the line, and notes.txt is no gate",
        CG.map((x) => x.gate.replace(/^tools\/ship\/|-selfcheck\.mjs$/g, "")).join() === "a,c,d,g" && CG.find((x) => x.gate.includes("/c-")).ms === null, JSON.stringify(CG.map((x) => [x.gate.slice(11, 12), x.ms])));
    // 6d. it refuses what it cannot answer, and a real shallow clone cannot see the base
    const bad = AV.changedFiles({ base: "no-such-ref-xyz", cwd: eng });
    ok("!! a base that does not exist is a refusal that names --base, not an empty list", bad.ok === false && /--base/.test(bad.why), bad.why);
    const sh = path.join(repo, "..", path.basename(repo) + "-shallow");
    git(repo, "clone", "-q", "--depth", "1", "--branch", "feat", "file://" + repo, sh);
    const sd = AV.changedFiles({ base: c1, cwd: path.join(sh, "eng") }), sdHead = AV.changedFiles({ base: "HEAD", cwd: path.join(sh, "eng") });
    ok("!! *** on a real depth-1 clone the base commit is out of reach: refused (not 0 files); and --base HEAD, the way out the message names, answers: ok, nothing uncommitted ***",
        sd.ok === false && sdHead.ok === true && sdHead.files.length === 0, (sd.why || "").slice(0, 90) + " | HEAD: " + (sdHead.ok ? sdHead.files.length + " files" : sdHead.why));
    fs.rmSync(repo, { recursive: true, force: true }); fs.rmSync(sh, { recursive: true, force: true });

    // 6e. the cap: a gate there ONLY because the range changed it, recorded over the cap, is listed and not run; it is never read as a pass
    const csrc = { "x/big-selfcheck.mjs": "1", "x/mid-selfcheck.mjs": "1", "x/both-selfcheck.mjs": 'import "./sweep-timings.json";', "x/unk-selfcheck.mjs": "1" };
    const Tc = { budgetMs: 3000, timings: { "x/big-selfcheck.mjs": 400000, "x/mid-selfcheck.mjs": 50000, "x/both-selfcheck.mjs": 400000 } };
    const chg = { files: Object.keys(csrc), base: "B", capMs: 120000 };
    const PC = AV.plan({ gates: Object.keys(csrc), read: (g) => csrc[g], r: { blockers: [] }, timings: Tc, changed: chg }).filter((x) => x.gate.startsWith("x/"));
    ok("!! *** the cap leaves off ONLY a gate whose sole reason is the range: 400 s recorded is capped; 50 s is not; one that ALSO reads the timing record is not; one never timed is not ***",
        PC.filter((x) => x.capped).map((x) => x.gate).join() === "x/big-selfcheck.mjs" && PC.length === 4, PC.map((x) => x.gate.slice(2, 6) + (x.capped ? " CAPPED" : "") + " " + x.kinds.join("+")).join(" | "));
    ok("...no cap given, nothing is capped", AV.plan({ gates: Object.keys(csrc), read: (g) => csrc[g], r: { blockers: [] }, timings: Tc, changed: { ...chg, capMs: null } }).filter((x) => x.capped).length === 0);
    const called = [], lines = [], ung = [], reds = AV.runAll(PC, { ungraded: ung, run: (g) => { called.push(g); return { status: 0 }; }, out: (m) => lines.push(m) });
    ok("!! *** runAll does not run the capped gate, lists it NOT RUN with its recorded cost, and files it as ungraded with kind cap -- the other three run ***",
        !called.includes("x/big-selfcheck.mjs") && called.length === 3 && reds.length === 0 && ung.length === 1 && ung[0].kind === "cap" && ung[0].ms === 400000 && lines.some((l) => /big-selfcheck/.test(l) && /NOT RUN/.test(l) && /400000 ms/.test(l)), lines.join(" | ").slice(0, 240));
    const oc = AV.outcome({ reds: [], ungraded: ung, total: PC.length }), orr = AV.outcome({ reds: [{ gate: "x/mid-selfcheck.mjs" }], ungraded: ung, total: PC.length }), omix = AV.outcome({ reds: [], ungraded: [...ung, { gate: "h" }], total: 5 });
    ok("!! *** a run with a capped gate exits 3 and names it with its cost -- not 0, which would read as a pass; a real red outranks it with 1 and still names the cap; with a shallow-clone gate too, both are said ***",
        oc.code === 3 && /3 green, 1 NOT GRADED/.test(oc.line) && /x\/big-selfcheck\.mjs \(400000 ms recorded\)/.test(oc.line) && /--cap-s/.test(oc.line) && orr.code === 1 && /1 RED/.test(orr.line) && /big-selfcheck/.test(orr.line) &&
        omix.code === 3 && /shallow/.test(omix.line) && /cap/.test(omix.line), oc.line.slice(0, 200));
    // 6f. a record gone stale is said, not silent: >3x and >30 s
    let clock = 0; const dur = { s1: 120000, s2: 120000, s3: 120000, s4: 20000 }, out6 = [];
    ok("...and every list in the step reckons by it", !/timings \|\| readTimings/.test(fs.readFileSync(path.join(ENG, "tools/ship/afterVerdict.mjs"), "utf8")) && (fs.readFileSync(path.join(ENG, "tools/ship/afterVerdict.mjs"), "utf8").match(/timings \|\| costs\(\)/g) || []).length >= 7);
    { const at = (o, t) => Object.fromEntries(Object.keys(o).map((k) => [k, t])), sh = { grew: 86000, older: 50000, quick: 900, sped: 1e5, cut: 5e5, went: 9000 }, ow = { grew: 972000, older: 70000, quick: 9000, sped: 4e4, cut: 2e5, went: 100, only: 7000 };
      const c = AV.costs({ shared: { budgetMs: 3000, timings: sh, at: at(sh, "2026-12-02") }, own: { timings: ow, at: { ...at(ow, "2026-12-23"), older: "2026-11-01" }, kinds: { cut: "capped" } } }).timings;
      ok("!! *** a slow gate's cost is this box's own reading when that is the newer; an older one, a cut one that is smaller, and any that would move a gate over or under the sweep's line are not taken ***", JSON.stringify(c) === JSON.stringify({ grew: 972000, older: 50000, quick: 900, sped: 40000, cut: 500000, went: 9000 }), JSON.stringify(c)); }
    { const lim = [], said = []; let c = 0;
      const rr = AV.runAll([{ gate: "u1", ms: 1000, why: ["f"] }, { gate: "u2", ms: 700000, why: ["f"] }, { gate: "u3", ms: null, why: ["f"] }], { timeoutMs: 900000, now: () => c, out: (m) => said.push(m), run: (g, l) => { lim.push(l); c += g === "u3" ? l : 5; return { status: g === "u1" ? 0 : 1 }; } });
      ok("!! a gate gets the limit or twice its recorded cost, whichever is longer; a red that ran to its limit says so, whatever its exit code, and one that did not does not", lim.join() === "900000,1400000,900000" && /exit 1 at its 900 s limit/.test(said[2]) && !/limit/.test(said[1]) && rr.length === 2, lim.join() + " | " + said[2]); }
    AV.runAll([{ gate: "s1", ms: 10000, why: ["f"] }, { gate: "s2", ms: 100000, why: ["f"] }, { gate: "s3", ms: null, why: ["f"] }, { gate: "s4", ms: 1000, why: ["f"] }],
        { now: () => clock, run: (g) => { clock += dur[g]; return { status: 0 }; }, out: (m) => out6.push(m) });
    ok("!! a gate that takes more than 3x its recorded cost AND over 30 s says its record is stale (12.0x); at 1.2x, with no record, or under 30 s it says nothing",
        /12\.0x stale/.test(out6[0]) && !/stale/.test(out6[1]) && !/stale/.test(out6[2]) && !/stale/.test(out6[3]), out6.map((l) => l.replace(/\s+/g, " ")).join(" | ").slice(0, 260));
    // 6g. the real command line
    const cli = (args) => spawnSync(process.execPath, [path.join(ENG, "tools", "ship", "afterVerdict.mjs"), ...args], { cwd: ENG, encoding: "utf8", timeout: 120000 });
    const r1 = cli(["--base", "no-such-ref-xyz", "--list"]), r2 = cli(["--cap-s", "5", "--list"]), r3 = cli(["--changed", "--base", "no-such-ref-xyz", "--list"]), r4 = cli(["--changed", "--base", "HEAD", "--list"]), r5 = cli(["--list"]);
    ok("!! *** --cap-s without --changed is REFUSED (exit 2), not ignored; a base that was asked for and does not exist is refused (exit 2) and names --base, with --changed and without ***",
        r1.status === 2 && /--base/.test(r1.stderr) && r2.status === 2 && /only means something with --changed/.test(r2.stderr) && r3.status === 2 && /--changed:/.test(r3.stderr) && /--base/.test(r3.stderr), (r1.stderr + r3.stderr).split("\n").filter(Boolean).join(" | ").slice(0, 240));
    ok("...--changed --base HEAD --list answers (exit 0) and names the range; the plain --list names the enumerator count", r4.status === 0 && /changed since HEAD/.test(r4.stdout) && r5.status === 0 && /\d+ enumerate the gate list/.test(r5.stdout), (r4.stdout.split("\n")[1] || "").slice(0, 160));
}

// ---- 7. 2026-12-23: the gates that name a changed module, inside a budget; the browser gates when the browser changes ----
{
    const B1 = "chrom" + "ium", B2 = "play" + "wright";   // spelled in halves so this gate is not itself a browser gate
    // 7a. what a gate names
    const nsrc = 'import { a } from "./near.mjs"; // "never/said.mjs"\nconst m = await imp("render/far.mjs"), c = path.join(ENG, "tools", "deep", "cli.mjs"), d = path.join(ENG, `x`, \'y.js\');';
    const N = AV.namedModules("fx/sub/t-selfcheck.mjs", () => nsrc);
    ok("!! *** a gate names a module by an import from its own folder, by a string from the engine's folder, and by the pieces of a path.join; a comment names nothing ***",
        N.has("fx/sub/near.mjs") && N.has("render/far.mjs") && N.has("tools/deep/cli.mjs") && N.has("x/y.js") && ![...N].some((f) => /said/.test(f)), [...N].join(", "));
    ok("!! *** movingScenes-selfcheck, the gate this kind is for, names the study module whose rounds moved under it at v4949 -- and has no relative import at all, which is why the first rule missed it ***",
        AV.namedModules("render/movingScenes-selfcheck.mjs").has("render/learnedUpscaleTemporalStudy.mjs") && !/from\s*["']\.|import\(\s*["']\./.test(fs.readFileSync(path.join(ENG, "render/movingScenes-selfcheck.mjs"), "utf8")));
    ok("...a file that cannot be read names nothing", AV.namedModules("no/such-selfcheck.mjs").size === 0);
    // 7b. which gates, in which order
    const msrc = { "x/p-selfcheck.mjs": 'imp("m/own.mjs"); imp("m/hub.mjs")', "x/q-selfcheck.mjs": 'imp("m/hub.mjs")', "x/r-selfcheck.mjs": 'imp("m/hub.mjs")', "x/fast-selfcheck.mjs": 'imp("m/own.mjs")', "x/none-selfcheck.mjs": 'imp("m/still.mjs")', "x/new-selfcheck.mjs": 'imp("m/hub.mjs")', "x/g-selfcheck.mjs": 'imp("x/p-selfcheck.mjs")' };
    const Tm = { budgetMs: 3000, timings: { "x/p-selfcheck.mjs": 90000, "x/q-selfcheck.mjs": 50000, "x/r-selfcheck.mjs": 40000, "x/fast-selfcheck.mjs": 100, "x/none-selfcheck.mjs": 9000, "x/g-selfcheck.mjs": 9000 } };
    const files = ["m/own.mjs", "m/hub.mjs", "x/p-selfcheck.mjs", "m/notes.txt"], gs = Object.keys(msrc), read = (g) => msrc[g], nm = (l) => l.map((x) => x.gate.slice(2, -14)).join();
    const M = AV.moduleGates({ files, gates: gs, read, timings: Tm });
    ok("!! *** the gates over the line that name a changed module: one under the line is out, one over an unchanged module is out, and a changed GATE is not a module; the most particular is first although it costs most, then the cheaper ***",
        nm(M) === "p,new,r,q" && M[0].rank === 1 && M[1].rank === 4 && M[1].ms === null && M[0].over.join() === "m/own.mjs,m/hub.mjs", M.map((x) => x.gate + " " + x.rank).join(" | "));
    const W = AV.withinBudget(M, 2.4);
    ok("!! *** the budget: p 90 s and the untimed one at 30 s fit in 144 s, r and q do not, and a cheap one after one that does not fit is still taken ***",
        nm(W.take) === "p,new" && nm(W.leave) === "r,q" && nm(AV.withinBudget([{ gate: "x/big-selfcheck.mjs", ms: 99000 }, { gate: "x/sml-selfcheck.mjs", ms: 5000 }], 1).take) === "sml" && AV.UNTIMED_MS === 30000 && AV.withinBudget(M, 0).take.length === 0);
    const left = [], PM = AV.plan({ gates: gs, read, r: { blockers: [] }, timings: Tm, range: { files, base: "B", minutes: 2.4 }, left }).filter((x) => x.gate.startsWith("x/"));
    ok("!! *** the plan holds the ones that fit, each saying which changed module it names and since when, and hands back the ones left out ***",
        PM.map((x) => x.gate).join() === "x/new-selfcheck.mjs,x/p-selfcheck.mjs" && PM.every((x) => x.kinds.join() === "module" && /^names m\//.test(x.why[0]) && /changed since B/.test(x.why[0])) && nm(left) === "r,q", PM.map((x) => x.why[0]).join(" | "));
    const rsrc = { ...msrc, "x/p-selfcheck.mjs": msrc["x/p-selfcheck.mjs"] + '; "./sweep-timings.json"' }, left2 = [];
    const PR = AV.plan({ gates: gs, read: (g) => rsrc[g], r: { blockers: [] }, timings: Tm, range: { files, base: "B", minutes: 2.4 }, left: left2 }).filter((x) => x.gate.startsWith("x/"));
    ok("!! ...a gate already on the plan for another reason spends none of the budget: with p a timing reader, r and q fit as well", PR.length === 4 && left2.length === 0 && PR.find((x) => x.gate === "x/p-selfcheck.mjs").kinds.join() === "reader", PR.map((x) => x.gate.slice(2, 5) + " " + x.kinds.join("+")).join(" | "));
    // 7c. the browser gates
    const bsrc = { "x/own-selfcheck.mjs": `const { ${B1} } = 1;`, "x/pw-selfcheck.mjs": `import "${B2}";`, "x/say-selfcheck.mjs": `// ${B1}`, "x/fast-selfcheck.mjs": `${B1}`, "x/far-selfcheck.mjs": 'import { h } from "./h.mjs";', "x/h.mjs": 'import "./deep.mjs";', "x/deep.mjs": `await ${B1}.launch()`, "x/hop-selfcheck.mjs": 'await imp("x/deep.mjs")', "x/har-selfcheck.mjs": 'await imp("tools/ship/webgpuHarness.mjs")', "tools/ship/webgpuHarness.mjs": `${B1}.launch()`, "x/no-selfcheck.mjs": 'import "./lone.mjs";', "x/lone.mjs": `// ${B1}.launch()` };
    const bg = Object.keys(bsrc).filter((g) => g.endsWith("-selfcheck.mjs")), Tb = { budgetMs: 3000, timings: { ...Object.fromEntries(bg.map((g) => [g, 9000])), "x/fast-selfcheck.mjs": 10 } }, bread = (g) => { if (!(g in bsrc)) throw new Error("no file"); return bsrc[g]; };
    ok("!! *** a browser gate names one in its CODE, or names a module that starts one, and is over the line; a comment does not count, one under the line is the sweep's, and the shared harness is left out ***", nm(AV.browserGates({ gates: bg, read: bread, timings: Tb })) === "own,pw,hop" && AV.SHARED_HARNESS === "tools/ship/webgpuHarness.mjs" && AV.BROWSER_CODE.test("import { " + B1 + " }") && AV.BROWSER_CODE.test("resolve" + "Play" + "wright(") && !AV.BROWSER_CODE.test("webgpu"), nm(AV.browserGates({ gates: bg, read: bread, timings: Tb })));
    ok("!! *** the ones that reach a browser by imports from two away are counted apart; an import that only mentions a launch in a comment is not one ***", nm(AV.viaHelper({ gates: bg, read: bread, timings: Tb })) === "far", nm(AV.viaHelper({ gates: bg, read: bread, timings: Tb })));
    const live = AV.browserGates({ timings: { timings: {} } }).map((x) => x.gate);
    const four = ["tools/ship/cameraPages-selfcheck.mjs", "tools/ship/gpuTimerAuto-selfcheck.mjs", "tools/ship/glTimerCheck-selfcheck.mjs", "tools/ship/flyEscapeShow-selfcheck.mjs"], lost = four.filter((g) => !live.includes(g));
    ok("!! *** the four gates Chromium 158 broke are browser gates on this tree, whatever the record says they cost ***", lost.length === 0, lost.join(", ") || live.length + " browser gates in all, fast ones too");
    // 7d. is it due
    const rec = { platforms: { linux: { version: "153.0.1.2", at: "2026-10-01", gates: 9, reds: ["x/a-selfcheck.mjs"] } } }, st = (v, p = "linux") => AV.browserState({ version: v, record: rec, platform: p });
    ok("!! *** a new major version is CHANGED and names both versions and the command; the same major is not, and still names what was red then ***",
        st("158.0.8.9").state === "changed" && /158\.0\.8\.9/.test(st("158.0.8.9").line) && /153\.0\.1\.2/.test(st("158.0.8.9").line) && /afterVerdict\.mjs --browser --write/.test(st("158.0.8.9").line) && st("153.9.9.9").state === "same" && /x\/a-selfcheck/.test(st("153.9.9.9").line));
    ok("!! ...another platform's record does not answer for this one, and no browser is said, not taken for the same", st("153.0.1.2", "win32").state === "unrecorded" && st(null).state === "no-browser" && /NOT ASKED/.test(st(null).line) && AV.browserState({ version: "1.0", record: { platforms: {} }, platform: "linux" }).state === "unrecorded");
    const w2 = AV.withBrowserRead(rec, { version: "158.0.1.1", platform: "win32", at: "d", gates: 3, reds: ["b", "a"] });
    ok("!! writing one platform's reading keeps the other's, the reds are kept with it, and the record says what wrote it", /^tools\/ship\/afterVerdict\.mjs/.test(w2.generatedFrom || "") && w2.platforms.linux?.version === "153.0.1.2" && w2.platforms.win32.version === "158.0.1.1" && w2.platforms.win32.reds.join() === "a,b" && w2.platforms.win32.gates === 3);
    const due = [{ gate: "(b)", kind: "browser", why: "BROWSER DUE" }], od = AV.outcome({ ungraded: due, total: 5 }), or = AV.outcome({ reds: [{ gate: "r" }], ungraded: due, total: 5 });
    ok("!! *** browser gates that are due keep the run from being a pass: exit 3, all 5 of the plan still green, and the reason said; beside a red it is exit 1 and still said ***", od.code === 3 && /^5 green, 1 NOT GRADED/.test(od.line) && /BROWSER DUE/.test(od.line) && !/shallow/.test(od.line) && or.code === 1 && /BROWSER DUE/.test(or.line), od.line + " | " + or.line);
    const src = fs.readFileSync(path.join(ENG, "tools/ship/afterVerdict.mjs"), "utf8");
    ok('...and the command line does it for "changed" and for nothing else, before the outcome is asked', /if \(browser\.state === "changed"\) ungraded\.push\(\{[^\n]*kind: "browser"[^\n]*\n\s*const o = outcome\(/.test(src));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "av-rec-")), f = path.join(dir, "r.json"); fs.writeFileSync(f, JSON.stringify(rec));
    ok("...the record is read from its file; a missing or broken one is an empty record", AV.readBrowserRecord(f).platforms.linux.gates === 9 && Object.keys(AV.readBrowserRecord(path.join(dir, "none")).platforms).length === 0 && AV.BROWSER_RECORD === "tools/ship/browser-read.json");
    fs.rmSync(dir, { recursive: true, force: true });
    // 7f. the real command line
    const cli = (args) => new Promise((res) => { const c = spawn(process.execPath, [path.join(ENG, "tools", "ship", "afterVerdict.mjs"), ...args], { cwd: ENG }); let out = "", err = ""; c.stdout.on("data", (d) => { out += d; }); c.stderr.on("data", (d) => { err += d; }); const k = setTimeout(() => c.kill("SIGKILL"), 120000); c.on("close", (status) => { clearTimeout(k); res({ status, stdout: out, stderr: err }); }); });
    const [c1, c2, c3, c4] = await Promise.all([cli(["--list", "--base", "HEAD"]), cli(["--write"]), cli(["--browser", "--changed"]), cli(["--browser", "--list"])]);
    ok("!! *** the plain run asks the range and the browser without a flag, and says both ***", c1.status === 0 && /name a module changed since HEAD/.test(c1.stdout) && /\[afterVerdict\] (the )?(no )?browser/.test(c1.stdout), c1.stdout.split("\n").slice(0, 4).join(" | ").slice(0, 300));
    ok("!! --write without --browser, and --browser with --changed, are refused (exit 2) by name", c2.status === 2 && /--write only means something with --browser/.test(c2.stderr) && c3.status === 2 && /--browser runs the browser gates and nothing else/.test(c3.stderr), (c2.stderr + c3.stderr).slice(0, 200));
    ok("...--browser --list names the gates and how many it leaves out, and runs nothing", c4.status === 0 && /NOT included: \d+ that reach one only through the shared harness/.test(c4.stdout) && /tools\/ship\/cameraPages-selfcheck\.mjs/.test(c4.stdout) && !/ ok  /.test(c4.stdout), (c4.stdout.split("\n")[1] || "").slice(0, 200));
}

console.log(fails ? `\nafterVerdict-selfcheck: ${fails} FAILED` : "\nafterVerdict-selfcheck: all checks pass");
console.log("unchecked here: whether every gate on the plan is green -- that is what running the command answers, and it " +
    "costs the minutes printed above, so it is the ritual's step and not this gate's.");
process.exitCode = fails ? 1 : 0;
