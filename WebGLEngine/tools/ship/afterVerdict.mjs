// WebGLEngine/tools/ship/afterVerdict.mjs -- v4835 (v4838: a shallow clone is reported NOT GRADED for the two gates that read history)
//
// Run: node tools/ship/afterVerdict.mjs [--list] [--timeout-s 900]
//
// *** THE SHIP RITUAL'S STEP 4b WAS A REGEX IN A MARKDOWN FILE, AND IT ASKED ONE OF THE TWO QUESTIONS. ***
//
// Step 4b exists because a SHIP verdict runs its gates against the timing record from BEFORE its own sweep and
// then rewrites that record, so a gate that reads the record can be green in the verdict and red on the rig
// (v4815). The step was a shell one-liner in .claude/skills/ship/SKILL.md: a regex over every gate's text,
// then a loop. Two things were wrong with that, and v4819 met the second.
//
//   1. THE REGEX MATCHED COMMENTS. labResults-selfcheck names the record only in prose and costs about
//      fifteen minutes, so the step told the person running it to "read and set aside" what it had selected.
//      Here the match is made on the source with comments stripped, so a mention in prose selects nothing.
//
//   2. IT ASKED ONLY ABOUT THE TIMING RECORD. The verdict's quick sweep runs gates under 3,000 ms. A gate over
//      that line which guards a frozen record is not run by ANY ship-time step, and v4819 shipped two of them
//      red on the merge's first verdict: world/orreryFleet.mjs's commit belt (orreryFleet-selfcheck, 20.9 s)
//      and world/universeWire.mjs's key drift (universeWire-selfcheck, 5.4 s), both moved by the vendor
//      re-vendors the merge brought. universeWire was caught only because it ALSO reads the timing record;
//      orreryFleet was caught by hand. tools/ship/recordReach.mjs already derives exactly that population --
//      `blockers`, the gates that are the only guard of a record and are too slow for the sweep -- and its
//      ratchet holds the COUNT. Nothing ran them. This does.
//
// So the step is one command: the timing-record readers (the same pattern the skill carried, now held here)
// together with recordReach's blockers, each run alone, serially, with a timeout, and every red named. It
// exits 1 on any red. It grades the tree it is run in and writes nothing.
//
// *** 2026-12-19 -- ROUND A (in progress), REGISTERED BEFORE ANY CODE, on the tree at d46faf494 (v4950 as shipped). ***
//
// WHAT v4950 SHOWED. Eight verdicts. Step 4b after the last one found four reds that no verdict had: importPosition,
// orreryEjecta, universeWire and budgetExile. Each was already over the sweep's line, each was moved by the merge, and each sat
// on this plan or was found by hand. The question for this round is what ELSE a merge moves that this plan does not name.
// Two candidate kinds, both measured BEFORE this note was written (record reads, not forecasts):
//   (1) GATES THAT ENUMERATE THE GATE LIST (enumerateGates, gateFiles, walkGates, allGates, walkMjs in comment-stripped code).
//       A merge that adds gates moves what they count. 37 gates in this tree call one; 15 are over the sweep's line; 8 of
//       those 15 are ALREADY on this plan; 7 are new: moduleRefs 77.5 s, changedPaths 29.4 s, exitBusy 5.0 s, checkerCensus
//       4.1 s, constantRows 3.7 s, wasmTeardown 3.2 s, vendoredLicences 3.1 s -- 126 s recorded. (The plan is 73 gates today.)
//   (2) GATES THIS RANGE CHANGED THAT THE SWEEP SKIPPED (opt-in: --changed [--base ref] [--cap-s N]). A gate file added or
//       modified since the base, and over the line, is not run by the verdict. Counted by hand against da88e3b4f (main
//       before v4950): 94 changed or added, 60 ran in verdict 6, 34 did not.
// A CORRECTION TO WHAT I SAID EARLIER IN THIS ROUND: I said gateReport-selfcheck was a gate this plan misses. It is not -- it is
// ON the plan today (it names redCensus.mjs in code). Whatever it cost at v4950, a miss of THIS plan it was not.
//
// FORECASTS (not yet measured; each is read once, after the code, and a wrong one is reported as wrong):
//   F1. The 7 new enumerator gates read 0 RED on this tree. moduleRefs and changedPaths are the two I would not be surprised
//       by: they count a tree the merge changed, and neither has run on it.
//   F2. At least one of the 7 reads more than 2x its recorded cost (tree-walking gates go stale: orphanScan is recorded at
//       31.5 s and measures 397-414 s alone, 12.6x), and the 7 together read more than the 126 s recorded.
//   F3. --changed --base da88e3b4f lists 34 gates, give or take 6, and reads 0 RED across them (25 had a green reading
//       today and the 9 older ones I ran by hand are green). A tool built on a 0-red forecast is opt-in for that reason.
//   F4. --changed with its default base (origin/main, which is now this very commit) lists 0 gates and says so. That is the
//       right answer after a fast-forward and not a defect.
//   F5. --cap-s 120 puts budgetExile (130.5 s recorded) in the NOT RUN list WITH its cost, and the run exits 3, not 0.
// READ ONCE, AFTER THE CODE (2026-12-19, SwiftShader box, the tree at 4846f074b plus the code below):
//   F1  RIGHT.  The 7 new enumerator gates ran alone, serially: changedPaths, moduleRefs, exitBusy, checkerCensus, constantRows, wasmTeardown and
//               vendoredLicences all exit 0, 0 RED.
//   F2  WRONG, AND IN THE OPPOSITE DIRECTION. I forecast records that had gone stale LOW. They read stale HIGH: the 7 together took 29.1 s against 126 s
//               recorded (0.23x). moduleRefs took 1.9 s against 77.5 s recorded -- UNDER the sweep's 3,000 ms line, so it is only on this plan because a
//               loaded reading evicted it; changedPaths took 7.4 s against 29.4 s. None was over 2x its record (the worst was vendoredLicences at 1.35x).
//               So the stale-record note below fires on the other kind of stale (a record far BELOW the measurement, as orphanScan's 31.5 s against 397 s);
//               a record far ABOVE the measurement costs only the plan's printed estimate.
//   F3  RIGHT ON THE COUNT: --changed --base da88e3b4f lists 34 gates (my hand count was 34); 31 of them were not on the plan already (111 against 80).
//               Their recorded cost is 1,507 s (25 min), of which baselineHygiene is 391 s. THE 0-RED HALF OF F3 IS READ BELOW, BY RUNNING THEM.
//   F4  RIGHT.  --changed with the default base reads 0 gates (origin/main is the commit it is run on) and says so; the 1 file it names is this uncommitted edit.
//   F5  WRONG ON THE GATE, RIGHT ON THE SHAPE. I named budgetExile (130.5 s). It is on the plan for other reasons (it reads the timing record and guards
//               three records), and the cap by design leaves off only a gate there for the range's sake alone. The gate the 120 s cap leaves off is
//               baselineHygiene-selfcheck (390.9 s recorded). Exit 3 for a capped run is proven by the fixtures (section 6e of the gate), not by a real
//               run of the command.
//   F3, THE RED HALF: RIGHT. The real command (`--changed --base da88e3b4f`, no cap) ran all 111 gates serially in 2,951 s (49 min). The changed kind was
//               35 gates (the 34 and afterVerdict-selfcheck, which this round's own commit touched): 2,336 s MEASURED against 1,513 s recorded, and 0 of the
//               35 red -- 0 of the 31 that only the range put on the plan. On v4950's range the opt-in kind cost about half an hour and found nothing, as forecast.
//   WHAT THE RUN FOUND INSTEAD, AND NONE OF IT BY THE NEW KINDS: two reds, BOTH MINE. My first commit of this round (759696b4f) left
//               runnerBudget-selfcheck red: changedFiles carried a literal `timeout: 30000` on a spawn, where isShallow takes its limit as a parameter, so
//               runnerBudget read this file as a runner that picks a gate limit of its own ("29 runners, 1 silent"). runnerReach-selfcheck (which runs it) was
//               red with it, and so was budgetExile-selfcheck, whose live census runs runnerBudget: put the unfixed file back and budgetExile goes red on ONE
//               row, naming runnerBudget-selfcheck live exit 1; with the fix it is green (measured both ways). I had run the gates a new export could move
//               (definitionGates, referenceKind, ...) and pushed, not a sweep. The limit is now a parameter (probeMs), as isShallow's is.
//   THE STALE-RECORD NOTE, IN THE FIELD: it fired three times in the 111: orphanScan 433 s against 31.5 s recorded (13.7x), denoiseUpscaleGPU 116.6 s
//               against 24.3 s (4.8x), learnedUpscaleTemporal 86.0 s against 21.4 s (4.0x). None of the three has been re-timed by a rotation.
// NOT BUILT: the gates whose SUBJECT a merge changed (a gate unchanged over a module that changed). That is the larger
// question and gateSelection/changedPaths already work on it; this round asks only for gates that were themselves touched.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { enumerateGates } from "./gateSweep.mjs";
import { reach, readTimings } from "./recordReach.mjs";
import { noComments } from "./sourceScan.mjs";
import { parseOrExit } from "./cliArgs.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// The pattern step 4b of .claude/skills/ship/SKILL.md carried until v4835, character for character. It lives here
// now and the skill names this command; afterVerdict-selfcheck holds both halves of that move.
export const TIMING_READER = /sweep-timings|quickSweep\.mjs|sweepCoverage\.mjs|sweepRotation\.mjs|recordReach\.mjs|declaredCost\.mjs|budgetExile\.mjs|redCensus\.mjs|timingsTarget|readTimings|capReading|gate-timings/;

const rel = (g) => path.relative(ENG, path.resolve(ENG, g)).split(path.sep).join("/");

const readSource = (g) => fs.readFileSync(path.resolve(ENG, g), "utf8");

/** The gates whose CODE (comments stripped, so a mention in prose selects nothing) matches `re`. */
function codeMatching(re, { gates = null, read = readSource } = {}) {
    const all = (gates || enumerateGates()).map(rel);
    return all.filter((g) => { try { return re.test(noComments(read(g))); } catch { return false; } });
}

/** Gates whose CODE (comments stripped) names the timing record or a module that reads it. */
export function timingReaders({ gates = null, read = readSource } = {}) {
    return codeMatching(TIMING_READER, { gates, read });
}

// *** 2026-12-19 -- A FOURTH KIND: A GATE THAT COUNTS THE GATES. *** A merge that adds gates moves what these count (the gate list
// itself is the thing a merge changes most). They are found by what their CODE calls, not by a hand list: the five names below
// are the tree's gate-list walkers (enumerateGates is gateSweep's; gateFiles, walkGates, allGates and walkMjs are the other
// spellings measured in the tree on 2026-12-19). Over the sweep's line, or never timed, one goes on the plan; under it the
// quick sweep runs it and it is left off.
export const GATE_ENUMERATOR = /\b(?:enumerateGates|gateFiles|walkGates|allGates|walkMjs)\b/;

/** The gates that call a gate-list walker and that the quick sweep does not run (over its line in the record, or never timed). */
export function gateEnumerators({ gates = null, read = readSource, timings = null } = {}) {
    const t = timings || readTimings(ENG), budget = t.budgetMs ?? 3000;
    return codeMatching(GATE_ENUMERATOR, { gates, read }).filter((g) => !(t.timings?.[g] <= budget))
        .map((g) => ({ gate: g, ms: t.timings?.[g] ?? null }));
}

/** The gates nothing at ship time runs that are a frozen record's only guard -- recordReach's `blockers`. */
export function recordGuardians(r = null) {
    const R = r || reach();
    return (R.blockers || []).map((b) => ({ gate: rel(b.gate), ms: b.ms, records: [...b.records] }));
}

// *** v4846 -- A THIRD KIND: A TREE-WIDE COUNT THAT A MERGE MOVES. *** definitionGates-selfcheck freezes how many exported
// symbols no gate names, over the whole tree. main went red there twice with nobody seeing it -- 709 against 703 before v4831,
// 364 against 362 before v4845 -- because the gate sat a hundred milliseconds over the sweep's line and its numbers are not
// a frozen RECORD (an exported Object.freeze) that recordReach could find, so neither list above held it. A merge is
// exactly what moves such a count: it brings modules the census has not seen. These are the gates that hold one, each with
// the constant (or file) its number lives in; afterVerdict-selfcheck finds each named in the gate's code. Over the sweep's
// line (or never timed) a gate goes on the plan; under it the sweep already runs it and it is left off.
export const TREE_RATCHETS = Object.freeze([
    Object.freeze({ gate: "tools/ship/definitionGates-selfcheck.mjs", holds: Object.freeze(["BASELINE_WIDE", "BASELINE_SHAPES", "BASELINE_OWNED"]) }),
    Object.freeze({ gate: "tools/ship/referenceKind-selfcheck.mjs", holds: Object.freeze(["orphanSets.mjs"]) }),   // v4886: the count became a recorded SET (orphanSets.RECORDED), a file the gate reads
    Object.freeze({ gate: "tools/ship/graveyard-selfcheck.mjs", holds: Object.freeze(["orphanSets.mjs"]) }),
    Object.freeze({ gate: "tools/ship/unknownNotDefault-selfcheck.mjs", holds: Object.freeze(["BASELINE"]) }),
    Object.freeze({ gate: "tools/ship/orphanScan-selfcheck.mjs", holds: Object.freeze(["orphan-baseline.json"]) }),
]);

/** The TREE_RATCHETS the quick sweep does not run: over its line in the record, or never timed. */
export function treeRatchets({ timings = null } = {}) {
    const t = timings || readTimings(ENG), budget = t.budgetMs ?? 3000;
    return TREE_RATCHETS.filter((x) => !(t.timings?.[x.gate] <= budget))
        .map((x) => ({ gate: x.gate, holds: [...x.holds], ms: t.timings?.[x.gate] ?? null }));
}

// *** 2026-12-19 -- A FIFTH KIND, OPT IN: A GATE THIS RANGE ITSELF CHANGED THAT THE SWEEP DID NOT RUN. *** Not on the default plan, because
// a ship's own verdict has just run the changed gates under the line and the question is only the ones over it, which can cost
// the better part of an hour for what v4950 measured as nothing. --changed [--base <ref>] [--cap-s N] asks it, and says what it costs.

/** What a range added, modified or renamed, from git, relative to the engine folder: committed since the merge base of `base` and HEAD, uncommitted, and untracked. `run` is injectable so a gate can drive a refusal. */
export function changedFiles({ base = "origin/main", cwd = ENG, probeMs = 30000, run = (args) => spawnSync("git", args, { cwd, encoding: "utf8", timeout: probeMs, maxBuffer: 64 * 1024 * 1024 }) } = {}) {   // probeMs: a git call's limit, NOT a gate budget -- a parameter, as isShallow's is, so tools/ship/runnerBudget-selfcheck.mjs does not read this runner as one that picks a gate limit of its own
    const git = (args) => { const r = run(args); return r && r.status === 0 ? String(r.stdout) : null; };
    const mb = (git(["merge-base", base, "HEAD"]) || "").trim();
    if (!mb) return { ok: false, base, why: `no merge base between '${base}' and HEAD -- a ref that does not exist, or a shallow clone that cannot see it. Fetch it, or pass --base <commit> (--base HEAD asks only for what is uncommitted)` };
    const tracked = git(["diff", "--name-only", "--relative", "--diff-filter=AMR", mb, "--", "."]);
    if (tracked == null) return { ok: false, base, why: `git diff against the merge base ${mb.slice(0, 9)} failed` };
    const untracked = git(["ls-files", "--others", "--exclude-standard", "--", "."]) || "";
    const files = [...new Set((tracked + "\n" + untracked).split("\n").map((f) => f.trim().split("\\").join("/")).filter(Boolean))].sort();
    return { ok: true, base, mergeBase: mb, files };
}

/** The changed files that are gates the quick sweep does not run (over its line in the record, or never timed). */
export function changedGates({ files = [], gates = null, timings = null } = {}) {
    const t = timings || readTimings(ENG), budget = t.budgetMs ?? 3000;
    const isGate = new Set((gates || enumerateGates()).map(rel));
    return files.filter((f) => isGate.has(f)).filter((g) => !(t.timings?.[g] <= budget)).map((g) => ({ gate: g, ms: t.timings?.[g] ?? null }));
}

/** All the lists, joined, each gate with why it is on the plan and what the record says it costs. Sorted by path so two boxes print the same order.
 *  `changed` ({ files, base, capMs }) adds the opt-in kind; a gate on the plan ONLY for that reason and recorded over `capMs` is `capped` (listed, not run). */
export function plan({ gates = null, read, r = null, timings = null, changed = null } = {}) {
    const why = new Map(), ms = new Map();
    const t = timings || readTimings(ENG);
    const add = (g, w, kind) => { if (!why.has(g)) why.set(g, []); why.get(g).push({ w, kind }); ms.set(g, t.timings?.[g] ?? null); };
    const cost = (m) => m == null ? "never timed" : m + " ms";
    for (const g of timingReaders({ gates, read })) add(g, "reads the timing record the verdict rewrote", "reader");
    for (const b of recordGuardians(r)) add(b.gate, "the only guard of " + b.records.join(", ") +
        " and over the sweep's line (" + cost(b.ms) + ")", "guard");
    for (const x of treeRatchets({ timings: t })) add(x.gate, "holds a tree-wide count a merge moves (" + x.holds.join(", ") +
        ") and is over the sweep's line (" + cost(x.ms) + ")", "ratchet");
    for (const x of gateEnumerators({ gates, read, timings: t })) add(x.gate, "enumerates the gate list, so a merge that adds gates moves what it counts, and is over the sweep's line (" + cost(x.ms) + ")", "enumerator");
    if (changed) for (const x of changedGates({ files: changed.files, gates, timings: t })) add(x.gate, "changed since " + changed.base + " and over the sweep's line (" + cost(x.ms) + "): the verdict's sweep did not run it", "changed");
    return [...why.keys()].sort().map((g) => {
        const e = why.get(g), m = ms.get(g);
        return { gate: g, why: e.map((x) => x.w), kinds: [...new Set(e.map((x) => x.kind))], ms: m,
            capped: !!changed && changed.capMs != null && m != null && m > changed.capMs && e.every((x) => x.kind === "changed") };
    });
}

// *** v4838 -- TWO GATES READ GIT HISTORY, AND THE PUBLISH ROUTE THE TREE PRINTS CLONES --depth 1. *** Keith's rig ran this command on the v4837 clone and got two REDs after an ALL GREEN verdict:
// orreryFleet-selfcheck (29 s) and budgetExile-selfcheck (317 s). Neither was a defect in v4837. Reproduced here in a depth-1 clone of the same commit: orreryFleet-selfcheck names "0 commits" for
// the recorded prefixes and reads "1 of 1 commits touch vendor/"; budgetExile-selfcheck runs the 17 gates of v4425's census live and one of them is orreryFleet-selfcheck, so it reads the same history
// through it. Deepened with `git fetch --unshallow` (2,400 commits), both pass, unchanged. The verdict does not see it because the quick sweep skips both (over its line).
// So a shallow clone cannot grade these two, and the command now says that instead of printing a red: they are NOT GRADED, the exit code is 3 (not 0, not 1), and the line names the one command that fixes it.
export const NEEDS_HISTORY = Object.freeze({
    "tools/ship/orreryFleet-selfcheck.mjs": "measures which commit last touched each vendored body with `git log`; a depth-1 clone holds one commit",
    "tools/ship/budgetExile-selfcheck.mjs": "runs the 17 gates of v4425's census live, and orreryFleet-selfcheck is one of them (measured: red shallow, green deepened)",
    // v4904 -- the three staleness gates ask `git log <recorded commit>..HEAD -- <files>`; on a shallow clone that reads the swept files as changed (the rig's clone: three REDs after an ALL GREEN verdict). Each prints NOT GRADED itself
    // and exits 0; they are listed here so THIS command reports them NOT GRADED with exit 3 instead of reading that skip as a pass.
    "tools/ship/mutationScore-selfcheck.mjs": "asks `git log <recorded commit>..HEAD` whether the mutated files moved; a shallow clone cannot answer",
    "tools/ship/mechanical-selfcheck.mjs": "asks `git log <recorded commit>..HEAD` whether the swept files moved; a shallow clone cannot answer",
    "tools/ship/operators-selfcheck.mjs": "asks `git log <recorded commit>..HEAD` whether the swept files moved; a shallow clone cannot answer",
});

/** Is the repository at `cwd` a shallow clone? `run` is injectable so the gate can drive both answers. */
export function isShallow({ cwd = ENG, probeMs = 20000, run = (args) => spawnSync("git", args, { cwd, encoding: "utf8", timeout: probeMs }) } = {}) {   // probeMs: a git call's limit, NOT a gate budget -- a parameter, as runAll's timeoutMs is, so tools/ship/runnerBudget-selfcheck.mjs does not read this runner as one that picks a gate limit of its own
    const r = run(["rev-parse", "--is-shallow-repository"]);
    return !!r && r.status === 0 && String(r.stdout).trim() === "true";
}

/** What the run came to: reds beat everything (1); gates that could not be graded come next (3) so a shallow clone, or a cap, is never read as a pass; otherwise 0.
 *  An ungraded entry with kind "cap" was left off by --cap-s; any other is one a shallow clone cannot answer. */
export function outcome({ reds = [], ungraded = [], total = 0 } = {}) {
    const cap = ungraded.filter((u) => u.kind === "cap"), hist = ungraded.filter((u) => u.kind !== "cap");
    const capNote = cap.length ? `${cap.length} over the --cap-s cap NOT RUN: ${cap.map((u) => `${u.gate} (${u.ms} ms recorded)`).join(", ")}` : "";
    if (reds.length) return { code: 1, line: `${reds.length} RED -- fix before the rig is asked` + (hist.length ? `; ${hist.length} more NOT GRADED (shallow clone)` : "") + (capNote ? "; " + capNote : "") };
    if (ungraded.length) {
        const bits = [];
        if (hist.length) bits.push(`this clone is shallow (depth 1) and ${hist.map((u) => u.gate).join(", ")} read git history. Run: git fetch --unshallow   and then this command again`);
        if (cap.length) bits.push(`${capNote}. Raise --cap-s, or run each alone`);
        return { code: 3, line: `${total - ungraded.length} green, ${ungraded.length} NOT GRADED: ` + bits.join("; ") };
    }
    return { code: 0, line: "all " + total + " green" };
}

/** Run each gate alone and serially. `run` is injectable so the gate can drive a red and a timeout cheaply. When `shallow`, the NEEDS_HISTORY gates are not run: they are pushed onto `ungraded` (if given). A `capped` entry is not run either: it is pushed with kind "cap" and its recorded cost. A gate that takes more than three times its recorded cost (and over 30 s) says its record is stale. */
export function runAll(list, { timeoutMs = 900000, cwd = ENG, out = (m) => console.log(m), shallow = false, ungraded = [], now = () => Date.now(),
                               run = (g) => spawnSync(process.execPath, [g], { cwd, timeout: timeoutMs, stdio: "ignore" }) } = {}) {
    const reds = [];
    for (const [i, p] of list.entries()) {
        if (shallow && NEEDS_HISTORY[p.gate]) { ungraded.push({ gate: p.gate, why: NEEDS_HISTORY[p.gate] }); out(`  SKIP  ${i + 1}/${list.length}  ${p.gate}  -- needs git history; this clone is shallow (git fetch --unshallow)`); continue; }
        if (p.capped) { ungraded.push({ gate: p.gate, kind: "cap", ms: p.ms, why: "over the --cap-s cap" }); out(`  SKIP  ${i + 1}/${list.length}  ${p.gate}  -- recorded ${p.ms} ms, over the --cap-s cap: NOT RUN`); continue; }
        const t0 = now();
        const r = run(p.gate);
        const ms = now() - t0;
        const stale = p.ms != null && ms > 30000 && ms > 3 * p.ms ? `  (recorded ${p.ms} ms: the record is ${(ms / p.ms).toFixed(1)}x stale)` : "";
        const code = r.signal ? "killed (" + r.signal + ")" : r.status;
        if (r.status === 0 && !r.signal) out(`  ok    ${i + 1}/${list.length}  ${p.gate}  ${ms} ms${stale}`);
        else { reds.push({ gate: p.gate, code, ms, why: p.why }); out(`  RED   ${i + 1}/${list.length}  ${p.gate}  exit ${code}  ${ms} ms${stale}  -- ${p.why.join("; ")}`); }
    }
    return reds;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    // 2026-12-09: this box's sweep files from the profile when the checkout has none (boxTimings.seedBoxFiles)
    { const BT = await import("./boxTimings.mjs"), root = BT.ENG, seeded = BT.seedBoxFiles(root);
      if (seeded.length) console.log(`[box] this box's sweep files from ${BT.profileBoxDir()}: ${seeded.join(", ")}`); }
    const cli = parseOrExit("afterVerdict", { values: { "--timeout-s": "number", "--cap-s": "number", "--base": "string" }, flags: ["--list", "--changed"] });
    const timeoutMs = (cli.values["--timeout-s"] || 900) * 1000;
    const wantChanged = cli.flags.has("--changed"), capS = cli.values["--cap-s"] ?? null, baseRef = cli.values["--base"] ?? null;
    // an option that means nothing without --changed is refused, not ignored (cliArgs.mjs: an option ignored in silence cost 1,914 s once)
    if (!wantChanged && (capS != null || baseRef != null)) { console.error("[afterVerdict] --base and --cap-s only mean something with --changed; refusing rather than ignoring them"); process.exit(2); }
    let changed = null;
    if (wantChanged) {
        const c = changedFiles({ base: baseRef ?? "origin/main" });
        if (!c.ok) { console.error("[afterVerdict] --changed: " + c.why); process.exit(2); }
        changed = { files: c.files, base: c.base, capMs: capS == null ? null : capS * 1000 };
        console.log(`[afterVerdict] --changed: ${c.files.length} files differ from the merge base of ${c.base} and HEAD (${c.mergeBase.slice(0, 9)}), uncommitted and untracked included`);
    }
    const p = plan({ changed }), shallow = isShallow();
    const readers = p.filter((x) => x.why.some((w) => w.startsWith("reads"))).length;
    const guards = p.filter((x) => x.why.some((w) => w.startsWith("the only guard"))).length;
    const enums = p.filter((x) => x.kinds.includes("enumerator")).length, chg = p.filter((x) => x.kinds.includes("changed")).length;
    console.log(`[afterVerdict] ${p.length} gates: ${readers} read the timing record, ${guards} are a frozen record's only guard and over the sweep's line, ${enums} enumerate the gate list` + (changed ? `, ${chg} were changed since ${changed.base} and are over the sweep's line` : ""));
    if (changed) {
        const mine = p.filter((x) => x.kinds.includes("changed")), rec = mine.reduce((n, x) => n + (x.ms || 0), 0), capped = mine.filter((x) => x.capped);
        console.log(`[afterVerdict] the changed kind alone: ${mine.length} gates, ${Math.round(rec / 1000)} s recorded` + (capped.length ? `; ${capped.length} over the ${capS} s cap are listed and NOT RUN` : "") + (mine.some((x) => x.ms == null) ? "; never-timed gates count as 0 s" : ""));
    }
    if (shallow) console.log(`[afterVerdict] this is a SHALLOW clone: ${Object.keys(NEEDS_HISTORY).join(" and ")} read git history and will be reported NOT GRADED, not run`);
    if (cli.flags.has("--list")) { for (const x of p) console.log(`  ${x.gate}  -- ${x.why.join("; ")}` + (shallow && NEEDS_HISTORY[x.gate] ? "  [needs history]" : "") + (x.capped ? "  [over the cap: NOT RUN]" : "")); }
    else {
        const ungraded = [], reds = runAll(p, { timeoutMs, shallow, ungraded }), o = outcome({ reds, ungraded, total: p.length });
        console.log(`[afterVerdict] ${o.line}`);
        process.exitCode = o.code;
    }
}
