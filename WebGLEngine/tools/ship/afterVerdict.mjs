// WebGLEngine/tools/ship/afterVerdict.mjs -- v4835 (v4838: a shallow clone is reported NOT GRADED for the two gates that read history)
//
// Run: node tools/ship/afterVerdict.mjs [--list] [--timeout-s 900] [--base ref] [--range-min 10] [--changed [--cap-s N]]
//      node tools/ship/afterVerdict.mjs --browser [--write] [--list]      the slow browser gates, when the browser changed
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
//
// *** 2026-12-23 -- THE GATES OVER A CHANGED MODULE, AND THE BROWSER GATES WHEN THE BROWSER CHANGES. *** The line above says "not built" of the
// first; one slice of it is built here. Registered, with what was known first and six predictions, in brain/SHIP_STEPS_2026-12-23.md: a read of all
// 1,023 slow gates found seven red that this plan had not named, one over a module its round changed and four broken by a new browser. The first rule tried cost
// 158 minutes here and would have missed the very gate it was for; section 3b of that file says how it was changed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { enumerateGates } from "./gateSweep.mjs";
import { reach, readTimings } from "./recordReach.mjs";
import { noComments } from "./sourceScan.mjs";
import { parseOrExit } from "./cliArgs.mjs";
import { specifiers, resolveSpec } from "./moduleRefs.mjs";
import { resolvePlaywright } from "./playwrightResolve.mjs";
import { FILES } from "./boxTimings.mjs";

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

/** The shared timing record, with THIS box's own newer reading in place of the shared one for a gate both put over the sweep's line. Whose box the shared record is decides who may write it, so a gate that grew
 *  can stand there at an old cost for weeks (subShipGame 86 s, 972 s in truth), and what is run inside a budget or under a limit was reckoned from that. A gate either reading puts under the line keeps the shared one: which gates the sweep ran is not this step's to change. A reading cut at its cap is a floor, taken only when it is the larger. */
export function costs({ shared = readTimings(ENG), own = ownRecord() } = {}) {
    const line = shared.budgetMs ?? 3000, timings = { ...(shared.timings || {}) };
    for (const [g, ms] of Object.entries(own.timings || {})) if (timings[g] > line && ms > line && (own.kinds?.[g] !== "capped" || ms > timings[g]) && String(own.at?.[g] || "") > String(shared.at?.[g] || "")) timings[g] = ms;
    return { ...shared, timings };
}
const ownRecord = () => { try { return JSON.parse(fs.readFileSync(path.join(ENG, FILES.perBox()), "utf8")); } catch { return {}; } };

/** The gates that call a gate-list walker and that the quick sweep does not run (over its line in the record, or never timed). */
export function gateEnumerators({ gates = null, read = readSource, timings = null } = {}) {
    const t = timings || costs(), budget = t.budgetMs ?? 3000;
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
    const t = timings || costs(), budget = t.budgetMs ?? 3000;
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
    const t = timings || costs(), budget = t.budgetMs ?? 3000;
    const isGate = new Set((gates || enumerateGates()).map(rel));
    return files.filter((f) => isGate.has(f)).filter((g) => !(t.timings?.[g] <= budget)).map((g) => ({ gate: g, ms: t.timings?.[g] ?? null }));
}

/** The .js and .mjs paths a gate's CODE names in its strings, each read from the gate's own folder and from the engine's; the pieces of a path.join are put together. Many gates load a module as imp("render/x.mjs"), so an import statement is not what to look for. */
export function namedModules(g, read = readSource) {
    let src; try { src = noComments(read(g)); } catch { return new Set(); }
    const out = new Set(), P = path.posix, add = (f) => out.add(P.normalize(f));
    for (const m of src.matchAll(/((?:["'`][\w.\/-]+["'`]\s*,\s*)*)["'`]([\w.\/-]+\.m?js)["'`]/g)) {
        add(P.join(P.dirname(g), m[2])); add(m[2]);
        const parts = [...m[1].matchAll(/["'`]([^"'`]+)["'`]/g)].map((x) => x[1]);
        for (let i = 0; i < parts.length; i++) add([...parts.slice(i), m[2]].join("/"));
    }
    return out;
}

/** 2026-12-23, on by default: the gates the sweep does not run that name a module this range changed, the most particular first. `rank` is the smallest
 *  number of slow gates that name any one of the gate's changed modules: a tool that eighty gates share says little about each of them. */
export function moduleGates({ files = [], gates = null, read = readSource, timings = null } = {}) {
    const t = timings || costs(), budget = t.budgetMs ?? 3000, moved = new Set(files.filter((f) => /\.m?js$/.test(f) && !f.endsWith("-selfcheck.mjs"))), fan = new Map();
    const slow = (gates || enumerateGates()).map(rel).filter((g) => !(t.timings?.[g] <= budget)).map((g) => ({ gate: g, ms: t.timings?.[g] ?? null, over: [...namedModules(g, read)].filter((f) => moved.has(f)) })).filter((x) => x.over.length);
    for (const x of slow) for (const f of x.over) fan.set(f, (fan.get(f) || 0) + 1);
    return slow.map((x) => ({ ...x, over: x.over.sort((a, b) => fan.get(a) - fan.get(b) || (a < b ? -1 : 1)), rank: Math.min(...x.over.map((f) => fan.get(f))) }))
        .sort((a, b) => a.rank - b.rank || (a.ms ?? 0) - (b.ms ?? 0) || (a.gate < b.gate ? -1 : 1));
}

/** What fits in `minutes` of recorded time, in the order given; one that does not fit is passed over. A gate never timed counts as UNTIMED_MS. */
export const UNTIMED_MS = 30000;
export function withinBudget(list, minutes) {
    let left = minutes * 60000; const take = [], leave = [];
    for (const x of list) { const c = x.ms ?? UNTIMED_MS; if (c <= left) { left -= c; take.push(x); } else leave.push(x); }
    return { take, leave };
}

// *** 2026-12-23 -- A BROWSER GATE is one whose own CODE names one, or that names a module whose code starts one. *** The four gates Chromium 158 broke are
// of these two kinds (three and one). The shared WebGPU harness is left out by name: 174 slow gates name it, 1.7 hours on record, and the read of all of them on
// Chromium 158 found none broken by it. Those, and the gates that reach a browser from farther off, are counted by viaHelper() and said to be left out.
// (2026-12-26: Chromium 159 did break one of them, sixdofPageFight-selfcheck, over the last digit of a recorded hull reading; it was found only because a round's changed module had it run.)
export const BROWSER_CODE = /chromium|playwright/i;
export const BROWSER_RECORD = "tools/ship/browser-read.json";
export const SHARED_HARNESS = "tools/ship/webgpuHarness.mjs";
const LAUNCH = /chromium\s*\.\s*launch|launchPersistentContext/;

/** The browser gates the quick sweep does not run. */
export function browserGates({ gates = null, read = readSource, timings = null } = {}) {
    const t = timings || costs(), budget = t.budgetMs ?? 3000, memo = new Map([[SHARED_HARNESS, false]]);
    const starts = (f) => { if (!memo.has(f)) { let y = false; try { y = LAUNCH.test(noComments(read(f))); } catch { /* a name that is no file */ } memo.set(f, y); } return memo.get(f); };
    const slow = (gates || enumerateGates()).map(rel).filter((g) => !(t.timings?.[g] <= budget)), own = new Set(codeMatching(BROWSER_CODE, { gates: slow, read }));
    return slow.filter((g) => own.has(g) || [...namedModules(g, read)].some(starts)).map((g) => ({ gate: g, ms: t.timings?.[g] ?? null }));
}

/** The slow gates that are not browserGates but whose imports, followed all the way, launch one. */
export function viaHelper({ gates = null, read = readSource, timings = null } = {}) {
    const t = timings || costs(), budget = t.budgetMs ?? 3000, memo = new Map();
    const all = (gates || enumerateGates()).map(rel), own = new Set(browserGates({ gates: all, read, timings: t }).map((x) => x.gate));
    const importsOf = (f, src) => specifiers(src).filter((x) => x.spec[0] === ".").map((x) => rel(path.resolve(path.dirname(path.resolve(ENG, f)), x.spec)));
    const node = (f) => { if (!memo.has(f)) { let src = ""; try { src = noComments(read(f)); } catch { /* not a file we can read */ } memo.set(f, { launches: LAUNCH.test(src), to: importsOf(f, src) }); } return memo.get(f); };
    const reaches = (g) => { const seen = new Set([g]), q = [g]; while (q.length) { const n = node(q.pop()); if (n.launches) return true; for (const f of n.to) if (!seen.has(f)) { seen.add(f); q.push(f); } } return false; };
    return all.filter((g) => !own.has(g) && !(t.timings?.[g] <= budget) && reaches(g)).map((g) => ({ gate: g, ms: t.timings?.[g] ?? null }));
}

/** The installed browser's own version, asked by starting it (never by a flag: chrome.exe --version opens a window). null when there is none or it will not start. */
export async function askBrowser({ resolve = resolvePlaywright } = {}) {
    let b = null;
    try { const { chromium } = resolve(); if (!chromium) return null; b = await chromium.launch(); return b.version(); } catch { return null; }
    finally { try { await b?.close(); } catch { /* it is gone already */ } }
}

export function readBrowserRecord(file = path.join(ENG, BROWSER_RECORD)) { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return { platforms: {} }; } }
const major = (v) => String(v ?? "").split(".")[0];

/** Whether the slow browser gates have been read on this browser: "same", "changed", "unrecorded" or "no-browser". Only "changed" keeps a run from being a pass. */
export function browserState({ version, record, platform = process.platform }) {
    const was = record?.platforms?.[platform], cmd = "node tools/ship/afterVerdict.mjs --browser --write";
    if (!version) return { state: "no-browser", line: "no browser started here: whether the slow browser gates are due was NOT ASKED" };
    if (!was) return { state: "unrecorded", line: `browser ${version}: no record of the slow browser gates on ${platform}. To make one: ${cmd}` };
    if (major(was.version) !== major(version)) return { state: "changed", line: `the browser is ${version} and the slow browser gates were last read on ${was.version} (${was.at}). Run: ${cmd}` };
    return { state: "same", line: `browser ${version}: the slow browser gates were read on ${was.version} (${was.at})` + (was.reds.length ? `, red then: ${was.reds.join(", ")}` : "") };
}

/** The record with this platform's entry replaced. It says the gates were READ, and names the reds. */
export function withBrowserRead(record, { version, platform = process.platform, at, gates, reds }) {
    return { generatedFrom: "tools/ship/afterVerdict.mjs --browser --write", platforms: { ...(record?.platforms || {}), [platform]: { version, at, gates, reds: [...reds].sort() } } };
}

/** All the lists, joined, each gate with why it is on the plan and what the record says it costs. Sorted by path so two boxes print the same order.
 *  `changed` ({ files, base, capMs }) adds the opt-in kind; a gate on the plan ONLY for that reason and recorded over `capMs` is `capped` (listed, not run).
 *  `range` ({ files, base, minutes }) adds the gates that name a changed module, as many as fit in `minutes` beside what is on the plan already; the rest go onto `left`, if given. */
export function plan({ gates = null, read, r = null, timings = null, changed = null, range = null, left = [] } = {}) {
    const why = new Map(), ms = new Map();
    const t = timings || costs();
    const add = (g, w, kind) => { if (!why.has(g)) why.set(g, []); why.get(g).push({ w, kind }); ms.set(g, t.timings?.[g] ?? null); };
    const cost = (m) => m == null ? "never timed" : m + " ms";
    for (const g of timingReaders({ gates, read })) add(g, "reads the timing record the verdict rewrote", "reader");
    for (const b of recordGuardians(r)) add(b.gate, "the only guard of " + b.records.join(", ") +
        " and over the sweep's line (" + cost(b.ms) + ")", "guard");
    for (const x of treeRatchets({ timings: t })) add(x.gate, "holds a tree-wide count a merge moves (" + x.holds.join(", ") +
        ") and is over the sweep's line (" + cost(x.ms) + ")", "ratchet");
    for (const x of gateEnumerators({ gates, read, timings: t })) add(x.gate, "enumerates the gate list, so a merge that adds gates moves what it counts, and is over the sweep's line (" + cost(x.ms) + ")", "enumerator");
    if (changed) for (const x of changedGates({ files: changed.files, gates, timings: t })) add(x.gate, "changed since " + changed.base + " and over the sweep's line (" + cost(x.ms) + "): the verdict's sweep did not run it", "changed");
    if (range) {
        const { take, leave } = withinBudget(moduleGates({ files: range.files, gates, read, timings: t }).filter((x) => !why.has(x.gate)), range.minutes);
        for (const x of take) add(x.gate, "names " + x.over.slice(0, 3).join(", ") + (x.over.length > 3 ? ` and ${x.over.length - 3} more` : "") + ", changed since " + range.base + ", and is over the sweep's line (" + cost(x.ms) + ")", "module");
        left.push(...leave);
    }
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
 *  An ungraded entry with kind "cap" was left off by --cap-s; one with kind "browser" says the browser gates are due (it is no gate of the plan, so it does not come off the green count); any other is one a shallow clone cannot answer. */
export function outcome({ reds = [], ungraded = [], total = 0 } = {}) {
    const cap = ungraded.filter((u) => u.kind === "cap"), brow = ungraded.filter((u) => u.kind === "browser"), hist = ungraded.filter((u) => u.kind !== "cap" && u.kind !== "browser");
    const capNote = cap.length ? `${cap.length} over the --cap-s cap NOT RUN: ${cap.map((u) => `${u.gate} (${u.ms} ms recorded)`).join(", ")}` : "";
    if (reds.length) return { code: 1, line: `${reds.length} RED -- fix before the rig is asked` + (hist.length ? `; ${hist.length} more NOT GRADED (shallow clone)` : "") + (capNote ? "; " + capNote : "") + brow.map((u) => "; " + u.why).join("") };
    if (ungraded.length) {
        const bits = [];
        if (hist.length) bits.push(`this clone is shallow (depth 1) and ${hist.map((u) => u.gate).join(", ")} read git history. Run: git fetch --unshallow   and then this command again`);
        if (cap.length) bits.push(`${capNote}. Raise --cap-s, or run each alone`);
        for (const u of brow) bits.push(u.why);
        return { code: 3, line: `${total - ungraded.length + brow.length} green, ${ungraded.length} NOT GRADED: ` + bits.join("; ") };
    }
    return { code: 0, line: "all " + total + " green" };
}

/** What a red said for itself: its FAIL lines, else (a crash, a stop at the limit) its last lines. The tree's and the home folder's paths are shortened: a rig's log is pushed to the repository. */
export function failLines(text, { max = 3, width = 300, tree = ENG, home = os.homedir() } = {}) {
    const short = (l) => [[tree, "<tree>"], [home, "~"]].reduce((t, [p, w]) => (p && p.length > 1 ? [p, p.split(path.sep).join("/")].reduce((x, q) => x.split(q).join(w), t) : t), l).trim().slice(0, width);
    const all = String(text || "").split(/\r?\n/).filter((l) => l.trim()), fails = all.filter((l) => /^\s*(?:\[[\w-]+\]\s+)?(?:FAIL|not ok)\s/.test(l) && !/^\s*FAIL\s+--\s/.test(l));   // "FAIL -- 2 check(s)" is a gate's tally, not a row
    const rows = fails.length ? fails.slice(0, max) : all.slice(-max);
    return { rows: rows.map(short), more: Math.max(0, fails.length - max), fails: fails.length };
}
/** Where a red's whole output is kept, one file a gate, outside the tree so that no gate that walks it finds one. */
const RED_DIR = path.join(os.tmpdir(), "swek-afterverdict");
const redFile = (gate, dir = RED_DIR) => path.join(dir, gate.replace(/\.mjs$/, "").replace(/[^\w.-]+/g, "_") + ".log");
/** The runner that keeps a gate's output in its file while it runs (a file has no size limit and holds what a killed gate had said), and removes it again when the gate is green. */
export function gateRunner({ cwd = ENG, dir = RED_DIR } = {}) {
    return (g, limitMs) => {
        let fd = "ignore", file = null;
        try { fs.mkdirSync(dir, { recursive: true }); file = redFile(g, dir); fd = fs.openSync(file, "w"); } catch { file = null; }   // no room for a log is no reason not to run the gate
        const r = spawnSync(process.execPath, [g], { cwd, timeout: limitMs, stdio: ["ignore", fd, fd] });
        if (file) { fs.closeSync(fd); if (r.status === 0 && !r.signal) fs.rmSync(file, { force: true }); else { r.file = file; r.said = fs.readFileSync(file, "utf8"); } }
        return r;
    };
}

/** Run each gate alone and serially. `run` is injectable so the gate can drive a red and a timeout cheaply. When `shallow`, the NEEDS_HISTORY gates are not run: they are pushed onto `ungraded` (if given). A `capped` entry is not run either: it is pushed with kind "cap" and its recorded cost. A gate that takes more than three times its recorded cost (and over 30 s) says its record is stale. A gate gets `timeoutMs` or twice its recorded cost, whichever is longer, and one that reaches it says so. A red's first FAIL lines are printed under it and the whole output is kept (gateRunner). */
export function runAll(list, { timeoutMs = 900000, cwd = ENG, out = (m) => console.log(m), shallow = false, ungraded = [], now = () => Date.now(),
                               run = gateRunner({ cwd }) } = {}) {
    const reds = [];
    for (const [i, p] of list.entries()) {
        if (shallow && NEEDS_HISTORY[p.gate]) { ungraded.push({ gate: p.gate, why: NEEDS_HISTORY[p.gate] }); out(`  SKIP  ${i + 1}/${list.length}  ${p.gate}  -- needs git history; this clone is shallow (git fetch --unshallow)`); continue; }
        if (p.capped) { ungraded.push({ gate: p.gate, kind: "cap", ms: p.ms, why: "over the --cap-s cap" }); out(`  SKIP  ${i + 1}/${list.length}  ${p.gate}  -- recorded ${p.ms} ms, over the --cap-s cap: NOT RUN`); continue; }
        const limitMs = Math.max(timeoutMs, 2 * (p.ms || 0)), t0 = now();
        const r = run(p.gate, limitMs);
        const ms = now() - t0;
        const stale = p.ms != null && ms > 30000 && ms > 3 * p.ms ? `  (recorded ${p.ms} ms: the record is ${(ms / p.ms).toFixed(1)}x stale)` : "";
        const code = (r.signal ? "killed (" + r.signal + ")" : r.status) + (ms >= limitMs ? ` at its ${limitMs / 1000} s limit` : "");   // a gate that catches the stop leaves by its own exit code
        if (r.status === 0 && !r.signal) out(`  ok    ${i + 1}/${list.length}  ${p.gate}  ${ms} ms${stale}`);
        else { reds.push({ gate: p.gate, code, ms, why: p.why }); out(`  RED   ${i + 1}/${list.length}  ${p.gate}  exit ${code}  ${ms} ms${stale}  -- ${p.why.join("; ")}`);
            if (r.said !== undefined) { const f = failLines(r.said); for (const l of f.rows) out("          | " + l); out(`          | ${f.more ? `(${f.more} more FAIL line(s)) ` : f.fails ? "" : f.rows.length ? "(no FAIL line: its last lines) " : "(it printed nothing) "}all of it: ${path.basename(path.dirname(r.file))}/${path.basename(r.file)} in the temp folder`); } }
    }
    return reds;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    // 2026-12-09: this box's sweep files from the profile when the checkout has none (boxTimings.seedBoxFiles)
    { const BT = await import("./boxTimings.mjs"), root = BT.ENG, seeded = BT.seedBoxFiles(root);
      if (seeded.length) console.log(`[box] this box's sweep files from ${BT.profileBoxDir()}: ${seeded.join(", ")}`); }
    const cli = parseOrExit("afterVerdict", { values: { "--timeout-s": "number", "--cap-s": "number", "--base": "string", "--range-min": "number" }, flags: ["--list", "--changed", "--browser", "--write"] });
    const timeoutMs = (cli.values["--timeout-s"] || 900) * 1000, list = cli.flags.has("--list"), secs = (l) => Math.round(l.reduce((n, x) => n + (x.ms || 0), 0) / 1000);
    const wantChanged = cli.flags.has("--changed"), capS = cli.values["--cap-s"] ?? null, baseRef = cli.values["--base"] ?? null, rangeMin = cli.values["--range-min"] ?? null;
    // an option that means nothing is refused, not ignored (cliArgs.mjs: an option ignored in silence cost 1,914 s once)
    if (!wantChanged && capS != null) { console.error("[afterVerdict] --cap-s only means something with --changed; refusing rather than ignoring it"); process.exit(2); }
    if (cli.flags.has("--write") && !cli.flags.has("--browser")) { console.error("[afterVerdict] --write only means something with --browser; refusing rather than ignoring it"); process.exit(2); }
    if (cli.flags.has("--browser") && (wantChanged || baseRef != null || rangeMin != null)) { console.error("[afterVerdict] --browser runs the browser gates and nothing else: --changed, --base and --range-min do not go with it"); process.exit(2); }
    const version = await askBrowser(), browser = browserState({ version, record: readBrowserRecord() });
    if (cli.flags.has("--browser")) {
        const g = browserGates().map((x) => ({ ...x, why: ["a browser gate over the sweep's line"] })), far = viaHelper();
        console.log(`[afterVerdict] ${browser.line}`);
        console.log(`[afterVerdict] --browser: ${g.length} gates over the sweep's line start a browser themselves or name a module that does, ${secs(g)} s recorded. NOT included: ${far.length} that reach one only through the shared harness or from farther off (${secs(far)} s recorded)`);
        if (list) for (const x of g) console.log(`  ${x.gate}  ${x.ms == null ? "never timed" : x.ms + " ms"}`);
        else if (!version) { console.error("[afterVerdict] no browser started: nothing was run"); process.exitCode = 2; }
        else {
            const ungraded = [], reds = runAll(g, { timeoutMs, shallow: isShallow(), ungraded }), o = outcome({ reds, ungraded, total: g.length });
            if (cli.flags.has("--write")) {
                fs.writeFileSync(path.join(ENG, BROWSER_RECORD), JSON.stringify(withBrowserRead(readBrowserRecord(), { version, at: new Date().toISOString().slice(0, 10), gates: g.length - ungraded.length, reds: reds.map((x) => x.gate) }), null, 1) + "\n");
                console.log(`[afterVerdict] wrote ${BROWSER_RECORD}: ${process.platform}, browser ${version}`);
            }
            console.log(`[afterVerdict] ${o.line}`);
            process.exitCode = o.code;
        }
    } else {
    const c = changedFiles({ base: baseRef ?? "origin/main" });
    if (!c.ok && (wantChanged || baseRef != null)) { console.error("[afterVerdict] " + (wantChanged ? "--changed: " : "") + c.why); process.exit(2); }
    const range = c.ok ? { files: c.files, base: c.base, minutes: rangeMin ?? 10 } : null, changed = wantChanged ? { files: c.files, base: c.base, capMs: capS == null ? null : capS * 1000 } : null, left = [];
    console.log(c.ok ? `[afterVerdict] the range: ${c.files.length} files differ from the merge base of ${c.base} and HEAD (${c.mergeBase.slice(0, 9)}), uncommitted and untracked included`
        : `[afterVerdict] the gates over a changed module were NOT ASKED: ${c.why}`);
    const p = plan({ changed, range, left }), shallow = isShallow();
    const readers = p.filter((x) => x.why.some((w) => w.startsWith("reads"))).length;
    const guards = p.filter((x) => x.why.some((w) => w.startsWith("the only guard"))).length;
    const enums = p.filter((x) => x.kinds.includes("enumerator")).length, chg = p.filter((x) => x.kinds.includes("changed")).length;
    console.log(`[afterVerdict] ${p.length} gates: ${readers} read the timing record, ${guards} are a frozen record's only guard and over the sweep's line, ${enums} enumerate the gate list` + (changed ? `, ${chg} were changed since ${changed.base} and are over the sweep's line` : ""));
    if (range) { const m = p.filter((x) => x.kinds.includes("module")); console.log(`[afterVerdict] ${m.length} name a module changed since ${range.base} and are on the plan for nothing else, ${secs(m)} s recorded` +
        (left.length ? `. LEFT OUT, over the ${range.minutes} minutes given to this kind: ${left.length} more, ${secs(left)} s; --range-min ${Math.ceil((secs(m) + secs(left)) / 60) + 1} runs them too` : "")); }
    if (changed) {
        const mine = p.filter((x) => x.kinds.includes("changed")), capped = mine.filter((x) => x.capped);
        console.log(`[afterVerdict] the changed kind alone: ${mine.length} gates, ${secs(mine)} s recorded` + (capped.length ? `; ${capped.length} over the ${capS} s cap are listed and NOT RUN` : "") + (mine.some((x) => x.ms == null) ? "; never-timed gates count as 0 s" : ""));
    }
    console.log(`[afterVerdict] ${browser.line}`);
    if (shallow) console.log(`[afterVerdict] this is a SHALLOW clone: ${Object.keys(NEEDS_HISTORY).join(" and ")} read git history and will be reported NOT GRADED, not run`);
    if (list) { for (const x of p) console.log(`  ${x.gate}  -- ${x.why.join("; ")}` + (shallow && NEEDS_HISTORY[x.gate] ? "  [needs history]" : "") + (x.capped ? "  [over the cap: NOT RUN]" : "")); }
    else {
        const ungraded = [], reds = runAll(p, { timeoutMs, shallow, ungraded });
        if (browser.state === "changed") ungraded.push({ gate: "(the slow browser gates)", kind: "browser", why: browser.line });
        const o = outcome({ reds, ungraded, total: p.length });
        console.log(`[afterVerdict] ${o.line}`);
        process.exitCode = o.code;
    }
    }
}
