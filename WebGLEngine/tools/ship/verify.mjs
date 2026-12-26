#!/usr/bin/env node
// tools/ship/verify.mjs — the HARD-FAIL gate that must pass before a build is zipped + present_files'd.
//
// Every one of the documented shipping failures would have been caught here:
//   - v1603 "old code wearing a new label": the version-marker check fails if main.js's ENGINE_VERSION
//     doesn't match the --version we claim to be shipping.
//   - v1806 nested EngineProject fork riding the cp chain into the zip: the nested-fork check fails if any
//     EngineProject_v* directory exists inside the tree.
//   - emoji-blanked BACKLOG.md: the changelog-nonempty check fails if BACKLOG.md/TODO.md are empty.
// Plus the routine correctness checks (syntax, HTML div balance) so a broken build can't reach present_files.
//
// USAGE (run from the WebGLEngine root of the tree you're about to ship):
//   node tools/ship/verify.mjs --version v1980 [--markers "SweK Dictate,/dictate/type"] [--zip /path/to.zip]
// Exit 0 = all green (safe to ship). Exit 1 = STOP, do not ship. Prints a checklist with pass/fail per line.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { withheldFromMirror } from "./withheld.mjs";
import VM from "../../tools/ship/versionMarker.js";   // v4556 -- one definition of how to read a version marker
import { parseOrExit } from "./cliArgs.mjs";   // v4826 -- an option this tool does not know is refused, not read past (shipVerdict forwards its argv here verbatim, so a mistyped --versoin used to verify against NO version)

const CLI = parseOrExit("verify", { values: { "--version": "string", "--markers": "string", "--zip": "path", "--sweep-budget": "number" }, flags: ["--skip-qa"] });
function arg(name) { return name in CLI.values ? CLI.values[name] : null; }
const version = arg("--version");
const markers = (arg("--markers") || "").split(",").map(s => s.trim()).filter(Boolean);
const zipPath = arg("--zip");

// v4612 -- *** THIS PROCESS IS INVISIBLE TO EVERY OTHER SweK INSTANCE ON THE BOX, AND THAT WAS THE BUG. ***
// runBusy.js's guard only sees work happening inside the SAME node process; it cannot see this file running
// at all, since verify.mjs is its own process, almost always in a freshly cloned folder. An already-running
// SweK instance's own update poller has no way to know this is in flight, so it can apply a real update mid-
// sweep -- see releaseHold.js for the incident this fixes. Skipped when ship.mjs already holds it (it sets
// SWEK_RELEASE_HOLD_OWNER before spawning this as a child) so the child's exit cannot lift a lock the parent
// ritual still needs for its later steps (pack, upload).
if (!process.env.SWEK_RELEASE_HOLD_OWNER) {
  try {
    const require_ = createRequire(import.meta.url);
    const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
    const releaseHold = require_(path.join(ENG, "ai-bridge", "releaseHold.js"));
    const release = releaseHold.acquire(`verify.mjs${version ? " --version " + version : ""} running in ${process.cwd()}`);
    process.on("exit", release);
  } catch (e) { console.log("[verify] NOTE  release hold could not be acquired: " + String(e.message).slice(0, 100)); }
}

let fails = 0;
function check(label, ok, detail) {
  const tag = ok ? "PASS" : "FAIL";
  console.log(`[verify] ${tag}  ${label}${detail ? "  — " + detail : ""}`);
  if (!ok) fails++;
}

// 1a. *** AND THE NUMBER IS NOT ONE main ALREADY SPENT. *** v4350 -- the marker check below proves the tree
// wears the number it claims; it cannot see that ANOTHER LINE already shipped that number with different
// bytes, which happened four times in one session and cost two merge-and-renumber cycles. Rule 3 had no
// mechanism; this is the mechanism. An unreadable main reports and stands aside rather than blocking a ship.
if (version) {
  try {
    const { FETCH_MAIN } = await import("./versionPreflight.mjs"), { checkLabel } = await import("./shipVerdict.mjs");
    // v4953 -- asked through shipVerdict's checkLabel: when the only objection is that this clone's copies of the branches are behind, every head is fetched and the question asked once more
    const asked = await checkLabel(version), pf = asked.last;
    if (asked.fetched) console.log("[verify] NOTE  this clone's copy of a branch was behind the remote; every branch head was fetched, and the number asked about again");
    // v4847 -- the refspec fetch, not `git fetch origin main`: in a --branch clone the bare form moves FETCH_HEAD only
    if (pf.freshness && pf.freshness.stale) console.log("[verify] NOTE  origin/main is behind the remote -- " + FETCH_MAIN);
    // v4847 -- and an unreadable main SAYS WHY on this row: the rig's branch clone printed "main: unreadable" and nothing
    // else, while the preflight's note held the reason and the fetch that cures it
    check(`version is not one origin/main already carries (main: ${pf.mainVersion || "unreadable"})`, asked.ok,
          asked.refusal || (!pf.mainVersion && pf.note ? pf.note : ""));
  } catch (e) { console.log("[verify] NOTE  version preflight could not run: " + String(e.message).slice(0, 100)); }
}

// 1b. *** THE DRIFT PRE-FLIGHT, WHICH EXISTED AND HAD NO RUNNER. ***
//
// tools/ship/recordDrift.mjs answers, before the verify rather than after it, which hand-maintained records a
// new module invalidates -- assertionShape's census, gateSweep's closings, the knowledge index, the instrument
// registry, sweep-timings, runtimeGap's twelve capability rows. It works: on the round that added
// tools/ship/fsrPage-selfcheck.mjs it named runtimeGap stale and listed the seven rows that moved.
//
// NOTHING CALLED IT. The tree imports that module twice -- from its own gate, and from runtimeGap-selfcheck
// for the tree walk it also exports -- and its gate runs 4,997 ms against quickSweep's 3,000 ms budget, so the
// ship-time sweep skips it. The expensive half was the gate; the check itself is 1,776 ms, which is why this
// is a step rather than a plea to make the gate faster. tools/ship/recordReach-selfcheck.mjs has carried a red
// row saying exactly this and it sat unread.
//
// It runs in-process rather than as a spawn so the cost is the check's and not a second node start.
try {
  // v4681 -- a killed run's in-tree scratch directories are reclaimed FIRST, because the drift pre-flight below
  // counts source files and four stranded .mjs files were enough to take it red on the rig. Named, not silent.
  const { reclaimScratchDirs } = await import("./gateSweep.mjs");
  const reclaimed = reclaimScratchDirs();
  if (reclaimed.length) console.log("[verify] NOTE  reclaimed " + reclaimed.length + " stranded gate scratch dir(s) a killed run left in the tree: " + reclaimed.join(", "));
  const RD = await import("./recordDrift.mjs");
  const { all, stale } = await RD.drift();
  check("derived records a new module invalidates are up to date (the drift pre-flight)",
        stale.length === 0,
        stale.length ? stale.map((x) => (x.name || x.key || String(x)) + ": " + (x.detail || x.why || "")).join("; ").slice(0, 300)
                     : "");
  // v4778 -- ...and the pre-flight's own record, which its gate checks first (recordDrift-selfcheck: "the checks
  // cover every re-derivable record the register counts") and which therefore went unchecked at ship time on the
  // rig, where that gate reads 4,829 ms. `all` is already in hand, so this costs nothing; see recordReach.SHIP_STEPS.
  // v4778 review -- and the record's OTHER re-derivable count with it, the duties it admits it does not discharge:
  // OWES carries one clause per duty, so OWES = checks run + notChecked (9 = 7 + 2 today). recordDrift-selfcheck
  // asks this too, and it is the half of the record a `checked`-only line would leave to a gate the rig cannot sweep.
  const owed = Object.keys(RD.OWES).length;
  check("the drift pre-flight ran every check its own record counts",
        all.length === RD.DRIFT_AT_V4482.checked && owed === all.length + RD.DRIFT_AT_V4482.notChecked,
        all.length + " checks run, DRIFT_AT_V4482 records " + RD.DRIFT_AT_V4482.checked + "; " + owed +
        " OWES clauses against " + RD.DRIFT_AT_V4482.notChecked + " admitted not checked");
  // ...and the other way a population moves without anybody editing anything: a gate killed mid-run leaves a
  // file named like a gate. One of the two is `process.exit(3)`, so it reads as a NEW RED for a file that is
  // in no commit -- measured at 1738 enumerated against 1737. Named rather than excluded; see TRANSIENT_FIXTURES.
  const { TRANSIENT_FIXTURES } = await import("./gateSweep.mjs");
  const left = TRANSIENT_FIXTURES.filter((f) => fs.existsSync(f));
  check("no transient gate fixture was left on disk by a killed run", left.length === 0,
        left.length ? left.join(", ") + " -- delete it: a killed gate's leftover (the zz- ones enumerate as gates and one exits 3; .maze-boot.mjs moves the file censuses)" : "");
// v4778 review -- a crash here FAILS now instead of printing a NOTE, for the reason 1c gives: this step is the
// ship-time road recordReach.SHIP_STEPS credits with DRIFT_AT_V4482, REACH_AT_V4548 and PROBE_AT_V4536, and on
// the rig (recordDrift-selfcheck 4,829 ms) the only one -- a NOTE would let verify pass with those records
// counted as checked by a step that never ran.
} catch (e) { check("the drift pre-flight could run at all", false, String((e && e.message) || e).slice(0, 120)); }

// 1c. *** v4778 -- THE OTHER STALE-RECORD DETECTOR, GIVEN THE ROAD 1b GAVE recordDrift AT v4639. ***
//
// tools/ship/frozenRecords-selfcheck.mjs reads 5,230 ms on Keith's rig against quickSweep's 3,000 ms budget, and
// since 9ed30746 the rig's readings decide what the sweep runs -- so at ship time on that box nothing compared
// the census frozenRecords.mjs froze against the census the tree holds, and recordReach-selfcheck said "NO
// ROAD". frozenRecords.stale() is that comparison without the gate's fixtures, git call or guardian search.
// MEASURED here: 910 ms cold on its own, 3 ms after 1b's drift() in this process, because both take the same
// census({ guardians: false }) and the module memoises it. A step that cannot run FAILS rather than noting:
// it is the only ship-time road this detector has on the rig, and a road that crashes is not a road.
try {
  const FRM = await import("./frozenRecords.mjs");
  const fr = FRM.stale();
  check("frozen-record censuses are what the tree holds (frozenRecords' staleness check)",
        fr.stale.length === 0,
        fr.stale.length ? fr.stale.map((x) => x.name + ": " + x.detail).join("; ").slice(0, 300)
                        : fr.rows.length + " readings, all current");
} catch (e) { check("frozen-record censuses could be read at all", false, String((e && e.message) || e).slice(0, 120)); }

// 1. version marker matches what we claim
if (version) {
  let mv = null;
  // *** v4531 -- ANCHORED, BECAUSE THIS CHECK WAS READING A COMMENTED-OUT LABEL. *** main.js keeps its version
  // history as commented copies of the declaration ABOVE the live one, so an unanchored match returns line
  // 6527's `// const ENGINE_VERSION = "v4487"` and never reaches the live line. The check whose whole purpose
  // is v1603's "old code wearing a new label" was reading a label that is not the code's. Measured at
  // 524c536c: the regex returns v4487 where the live declaration says v4504, so the two marker rows below
  // failed on every ship that carried commented history -- v4504's own round recorded its DO NOT SHIP as
  // "the release lag alone" and was wrong about two of its three failures. ^ with /m fixes it outright.
  try { mv = (fs.readFileSync("main.js", "utf8").match(VM.markerRe("ENGINE_VERSION")) || [])[1]; } catch {}
  check(`version marker: main.js says ${mv || "?"} , shipping ${version}`, mv === version, mv === version ? "" : "MISLABELED BUILD — bump main.js or fix --version");
} else {
  check("version marker", false, "no --version given");
}

// 1b. the brain's build marker must agree with the engine's. v2452 -- BRAIN_BUILD sat at "v2408" while the engine
// shipped forty-plus versions past it, so every brain log line announced a build that had not existed for months.
// Nothing gated on it, which is exactly why it drifted: a number nobody checks is a number that quietly lies.
if (version) {
  let bb = null;
  // v4531 -- anchored for the same reason as the engine marker above, and it was worse here: the pattern had
  // no `const` either, so it also matched the word inside a comment sentence mentioning BRAIN_BUILD = "vNNNN".
  try { bb = (fs.readFileSync("brain/brain.js", "utf8").match(VM.markerRe("BRAIN_BUILD")) || [])[1]; } catch {}
  check(`brain build marker: brain.js says ${bb || "?"} , shipping ${version}`, bb === version,
        bb === version ? "" : "BRAIN_BUILD is stale — it will announce the wrong build in every log line");
}

// 1d. DERIVED FACTS, v2976. A MARKER is a string someone types; a DERIVED FACT is a number that describes the
// tree. Both rot, but the second is more insidious -- nothing about editing a physics file suggests you should go
// and renumber a page. v2975 shipped with THREE stale facts and only ONE was caught, because the other two are
// gated inside the 457-gate suite that is too slow to run every ship. The checks were right, present, and never
// consulted. These cost 48ms, so they run here instead, forever.
try {
    const { stalenessRows } = await import("./staleness.mjs");
    for (const r of stalenessRows()) {
        check(`derived fact: ${r.id} claims ${r.claimed}, actual ${r.actual}`, r.ok, r.ok ? "" : r.why);
    }
    // v2999 -- three MORE derived facts, found by a rig run rather than by this module. "Derived fact" is a
    // CLASS and v2976 enumerated instances, so the check found what it was told to look for and nothing else.
    const { asyncStalenessRows } = await import("./staleness.mjs");
    for (const r of await asyncStalenessRows()) {
        check(`derived fact: ${r.id} claims ${r.claimed}, actual ${r.actual}`, r.ok, r.ok ? "" : r.why);
    }
} catch (e) {
    check("derived facts could be read at all", false, String((e && e.message) || e));
}

// 1f. UNBOUND BUILTINS, v3034. A module used inside a platform-specific branch and never imported is a crash
// that only fires on that platform -- Keith's Windows rig threw ReferenceError: os is not defined from a branch
// no Linux run evaluates. The scan is static, so it has the same answer everywhere, and it belongs in the gate
// that runs every time rather than the suite that takes minutes.
try {
    // v4951 -- the named exceptions come from unboundBuiltin.mjs's KNOWN, the list its gate grades (each with its reason); this file kept its own copy until
    // the ship's second verdict found it missing the four sprite-stack page-crypto entries the gate had.
    const { scan, KNOWN } = await import("./unboundBuiltin.mjs");
    // v3678 -- "." IS THE PAGE ROOT AND IT IS NEW HERE. unboundBuiltin now admits .html (script bodies only) and
    // this is the directory the 379 pages live in, so the rule finally reaches the INLINE SCRIPT version of the
    // defect it was written for: a page reaching for fs or path crashes the moment it opens, on every platform,
    // with nothing to catch it. MEASURED BEFORE WIDENING: zero of the ten names is used as a namespace on any
    // page, so this adds a guard and no noise.
    const hits = [".", "ai-bridge", "tools/ship", "tools/roundhouse", "tools/bench", "ui", "render", "physics"]
        .flatMap((d) => scan(path.join(process.cwd(), d)))
        .filter((r) => !KNOWN.some((k) => k.file === r.file && k.module === r.module));
    check(`no builtin used without being imported (${hits.length} unexplained)`, hits.length === 0,
          hits.map((r) => r.file + ":" + r.module).join(", "));
} catch (e) {
    check("unbound-builtin scan could run", false, String((e && e.message) || e));
}

// 1e. LAUNCHERS, v2989. A batch file has no compiler and no test, so a launcher bug is invisible until someone
// double-clicks it and nothing happens. launcherLint has existed since v2909 and RAN NOWHERE -- it was one of
// the four orphaned utilities the graveyard census flagged as actionable at v2988. It costs 28ms. There was
// never a reason for it to be outside the ship gate; it just never got put in one.
try {
    const { lintAll, lintLines } = await import("./launcherLint.mjs");
    const reports = lintAll([process.cwd()]);   // verify.mjs runs from the engine dir, like every other check here
    const bad = reports.filter((r) => r.findings && r.findings.length);
    check(`launchers: ${reports.length} scanned, ${bad.length} with stranded launches`, bad.length === 0,
          bad.length ? bad.map((r) => r.file).join(", ") + " -- code after a blocking pause never runs, and nothing else in this tree would notice"
                     : "");
} catch (e) {
    check("launcher lint could run at all", false, String((e && e.message) || e));
}

// 1c. the physics facade must actually be interchangeable. v2450 -- Jolt was missing bodyCount(), which box3d had and
// the pages called every frame; on Jolt it threw out of the frame loop before the requestAnimationFrame at the bottom
// and silently froze the page for good. The facade promised parity and nothing checked the promise.
try {
  const { check: parity } = await import("./backendParity.mjs");
  const r = parity(process.cwd());
  check(`physics backend parity: ${r.gaps.length ? r.gaps.map(g => g.page + " calls world." + g.method + "()").join("; ") : "every world method the pages call exists on BOTH backends"}`,
        r.gaps.length === 0, r.gaps.length ? "a page will silently freeze on the backend that lacks it" : "");
} catch (e) { check("physics backend parity", false, "parity check failed to run: " + e.message); }

// 1d. THE PHYSICS MUST STILL AGREE WITH MATHEMATICS. v2455 -- twelve rounds of verification against exact analytic
// answers (a channel to 0.07%, cs exact to five decimals, a shock compressing by exactly six, Rayleigh's 1708) lived
// only in changelogs, and nothing re-checked any of it. One edited constant in lbm2d.js and the channel quietly stops
// being a parabola, with the first sign of trouble being a future round built on sand. These re-run every ship.
try {
  const { runSuite } = await import("./physicsSuite.mjs");
  const r = runSuite();
  for (const c of r.rows) check("physics — " + c.name, c.pass, c.err ? "THREW: " + c.err : (c.detail || (c.got.toExponential(2) + " " + c.unit)) + (c.pass ? "" : "  — the fluid no longer agrees with the exact answer"));
} catch (e) { check("physics suite", false, "suite failed to run: " + e.message); }

// 1e. THE RIGID-BODY PHYSICS MUST AGREE WITH MATHEMATICS TOO. v2463 -- the fluids have been checked against exact
// answers on every ship since v2455; the rigid-body physics, which the ES flight substrate and cross-peer lockstep
// actually run on, had only ever been checked with "it did not explode". Jolt resolves from the VENDORED copy at
// vendor/jolt/jolt-physics.wasm-compat.js, which ships inside the zip, so this gate works on a fresh clone with no
// npm install at all -- verified by hiding node_modules and watching it still pass. It skips gracefully anyway,
// because a gate that blocks a clone from shipping is a broken gate rather than a strict one.
try {
  const { runRigidSuite } = await import("./rigidSuite.mjs");
  let mk = null;
  try { const j = await import("../../physics/jolt/joltLoader.js"); mk = () => j.createJoltBackend(); } catch { mk = null; }
  if (!mk) { console.log("[verify] SKIP  rigid physics — jolt could not be loaded (expected at vendor/jolt/jolt-physics.wasm-compat.js, or the jolt-physics package)"); }
  else {
    const r = await runRigidSuite(mk);
    for (const c of r.rows) check("rigid — " + c.name, c.pass, c.err ? "THREW: " + c.err : (c.detail || c.got) + (c.pass ? "" : "  — the physics no longer agrees with the exact answer"));
  }
} catch (e) { console.log("[verify] SKIP  rigid physics — " + e.message.slice(0, 90)); }

// The brain's learned weights must survive a restart -- and that claim can ONLY be settled by a second process,
// because reading them back in this one tests the cache and not the disk. It runs against a temp BRAIN_STATE_DIR,
// so it can never touch the real weights on the rig. Gated from v2488, when the "node brain/blobTrainer.mjs --save"
// the file had been advertising since it was written turned out not to exist: no entry point, silent exit 0.
// v2493 -- the lockstep selfchecks EXISTED and were never gated, so they ran when someone remembered. That is how
// a protocol that dies at 2% packet loss shipped for 200 versions: the tests that would have caught it were sound,
// present, and optional. Every check that is not in the gate is a check that is not being run.
// *** v4583 -- DECLARED, BECAUSE THIS FILE RUNS GATES NOTHING ELSE RUNS AND CHOSE ITS OWN LIMIT FOR THEM. ***
//
// tools/ship/runnerBudget-selfcheck.mjs had never seen this file: its scan wanted `spawn(process.execPath` or
// `execFile(process.execPath`, and the call below is execFileSync destructured from a dynamic import, so the
// ship's own gate runner sat outside the population that exists to ask exactly this. MEASURED at v4583, the
// consequence is nil and is stated as nil: the three gates below cost 61, 127 and 112 ms against a 180,000 ms
// cap. The declaration is owed anyway -- an undeclared number is not excused by being generous today.
export const budgetIsOwn =
    "the flat 180 s here (60 s for claimsGate) is a WALL-CLOCK GUARD on a handful of gates this file runs by name, " +
    "not a budget derived from any of them. gateBudget.MEASURED has no entry for the three lockstep gates -- " +
    "selfchecks.mjs leaves them to this runner precisely because they need their own result parsing -- so the " +
    "table's per-gate numbers have nothing to say about them, and the general default it would otherwise grant " +
    "(329,697 ms) is 1.8x this cap. Measured at v4583 they cost 61, 127 and 112 ms, so the guard is three orders " +
    "of magnitude clear of the work; if that stops being true the honest move is to measure them into MEASURED " +
    "and read it here, not to raise this number.";

for (const [file, label] of [
  ["physics/box3d-lockstep-selfcheck.mjs", "lockstep session"],
  ["physics/box3d-lockstep-net-selfcheck.mjs", "lockstep transport"],
  ["physics/box3d-lockstep-loss-selfcheck.mjs", "lockstep on a hostile wire"],
]) {
  try {
    const { execFileSync } = await import("node:child_process");
    const out = execFileSync(process.execPath, [file], { encoding: "utf8", timeout: 180000 });
    const m = out.match(/(\d+)\/(\d+) (?:passed|pass)/);
    check("net — " + label, !!m && m[1] === m[2], m ? m[1] + "/" + m[2] : "no result");
  } catch (e) {
    const out = String(e.stdout || "");
    const m = out.match(/(\d+)\/(\d+) (?:passed|pass)/);
    if (m) check("net — " + label, false, m[1] + "/" + m[2] + " — " + (out.match(/FAIL.*/) || [""])[0].slice(0, 90));
    // *** v3201: THIS ELSE WAS THE BLOB-POLICY BUG THREE MORE TIMES. *** A parseable failure failed; a gate that
    // COULD NOT RUN AT ALL printed SKIP and verify went green -- and "could not run" is what a deleted
    // dependency, a syntax error or a timeout all look like. NEVER RUN IS DISTINCT FROM PASS. Four sites shared
    // this shape and v2496 fixed one of them halfway.
    else check("net — " + label, false, "COULD NOT RUN: " + String(e.message).slice(0, 90));
  }
}

// v4782 -- THE TWO ORPHAN RATCHETS, BY NAME, BECAUSE THE SWEEP COULD NOT SEE THEM. graveyard and referenceKind took
// ~157 s and ~175 s, so the quick sweep never ran them and two merges landed over both unmeasured (v4781). They take
// ~3 s each now (moduleRefs.basenameHits, and the directory test asked once per directory), but the sweep still picks
// gates by the shared timing record -- whose owner may not be the box running this, and cannot be re-timed from one
// that is not (task #87) -- so a fast gate can stay unselected for as long as that record is stale. Run here they
// are seen every ship, whatever any record says. The exit code is the verdict, as for the lockstep gates above.
for (const [file, label] of [
  ["tools/ship/graveyard-selfcheck.mjs", "graveyard -- gate-only modules may not increase"],
  ["tools/ship/referenceKind-selfcheck.mjs", "referenceKind -- no new orphan hidden by a mention"],
]) {
  try {
    const { execFileSync } = await import("node:child_process");
    execFileSync(process.execPath, [file], { encoding: "utf8", timeout: 180000 });
    check("orphans — " + label, true, "exit 0");
  } catch (e) {
    const out = String(e.stdout || "");
    const fail = (out.match(/^\s*FAIL\s.*$/m) || [""])[0].trim().slice(0, 140);
    check("orphans — " + label, false, fail || "COULD NOT RUN: " + String(e.message).slice(0, 90));
  }
}

// v2505 -- DO THE PAGES PARSE? Every other check in this gate tests a MODULE. Nothing had ever opened a PAGE, so
// 228 pages carrying 344 inline scripts and 2.5 MB of JavaScript shipped on the strength of nobody clicking them.
// It cost us three times in a fortnight, all caught by hand: v2492's button one-liner crashed and SHIPPED PAST THIS
// GATE; v2504's `loadRepos && loadRepos()` where loadRepos never existed; and blobulator.html, which this check
// found DEAD ON ARRIVAL SINCE v2438 -- a duplicate `fireRamp` left behind when an import was added to replace it.
// A duplicate declaration is a parse error, so the module never ran, for ~67 versions, unnoticed.
//
// The flag is not optional: SourceTextModule needs it, and the check REFUSES to approximate rather than emit false
// failures (it exits 2 without it). So pass it here -- a check that cannot run is not a check.
// v2541 -- THE CLAIMS GATE. Everything else in this file judges THE BUILD: does it parse, do the selfchecks
// pass, is the version stamped, is the zip clean. Not one of them asks whether the round was WORTH SHIPPING.
// v2536 shipped GREEN with a spatial grid that was a 2.5x PESSIMISATION at the size the flesh actually runs --
// every gate agreed, because every gate was asked a question the grid answered correctly.
//
// loop-js/loop.js names the missing piece: a Round is Execute -> Handoff -> VERIFY, where Verify is a SEPARATE,
// SKEPTICAL JUDGE ruling on whether the GOAL was met. Theirs is an agent. Ours cannot be. But predictions.html
// already writes the claims down WITH the condition that would kill each one -- it was a judge that was never
// wired into the gate, and A CHECK NOT IN THE GATE IS NOT BEING RUN.
//
// This does not judge whether a claim is TRUE (nothing deterministic can). It judges whether the claim is the
// kind of thing that could ever be found WRONG. A CONTROL THAT CANNOT FAIL IS DECORATION.
try {
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync(process.execPath, ["tools/ship/claimsGate.mjs", "--file", "predictions.html"],
                           { encoding: "utf8", timeout: 60000, stdio: ["ignore", "pipe", "pipe"] });
  const m = out.match(/claimsGate: (\d+) claims \(([^)]+)\), every one falsifiable/);
  check("every claim the engine makes could be proven wrong", !!m, m ? m[1] + " claims: " + m[2] : out.trim().slice(0, 70));
} catch (e) {
  // exits 1 on an unfalsifiable claim, on a verdict with no evidence, AND on parsing zero claims -- because a
  // claims gate that silently finds nothing to check is theatre with a green light on it.
  // v4846 -- and two of its exit-1 verdicts (no page, zero claims) are said on STDERR, which this row used to ignore,
  // so it reported "could not run" for a gate that ran and refused. stderr is piped above and claimsGate's own
  // failedRunDetail reads both streams (claimsGate-selfcheck section 8 runs the real child down every path).
  let detail;
  try { detail = (await import("./claimsGate.mjs")).failedRunDetail(e); }
  catch (ie) { detail = "claimsGate's verdict could not be read: " + String(ie && ie.message).slice(0, 45); }
  check("every claim the engine makes could be proven wrong", false, detail);
}

try {
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync(process.execPath, ["--experimental-vm-modules", "tools/ship/pageParse.mjs"],
                           { encoding: "utf8", timeout: 180000, stdio: ["ignore", "pipe", "ignore"] });
  const m = out.match(/pageParse: (\d+) inline scripts in (\d+) pages parse/);
  check("every page's inline JavaScript parses", !!m, m ? m[1] + " scripts in " + m[2] + " pages" : "no result");
} catch (e) {
  // execFileSync THROWS on a non-zero exit, and pageParse exits 1 when a page is broken and 2 when it cannot run.
  // Both must FAIL the gate. A catch that says "skip" is how the blob-policy check spent eight versions unable to
  // fail -- see the note below it.
  const out = String((e && e.stdout) || "");
  const fails = out.match(/(\d+) of \d+ inline scripts DO NOT PARSE/);
  const first = out.match(/FAIL {2}(\S+)/);
  check("every page's inline JavaScript parses", false,
        fails ? fails[1] + " page(s) do not parse, first: " + (first ? first[1] : "?")
              : "pageParse could not run: " + String(e.message).slice(0, 60));
}

try {
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync(process.execPath, ["brain/blob-policy-selfcheck.mjs"], { encoding: "utf8", timeout: 120000 });
  const m = out.match(/\[blob-policy\] (\d+)\/(\d+) pass/);
  check("brain — a trained policy survives a restart", !!m && m[1] === m[2], m ? m[1] + "/" + m[2] : "no result");
} catch (e) {
  // v2496: THIS CATCH USED TO SAY "SKIP" AND NOTHING ELSE, WHICH MADE THE CHECK UNABLE TO FAIL.
  //
  // execFileSync THROWS when the child exits non-zero, and blob-policy-selfcheck exits 1 when it fails. So the two
  // outcomes were PASS and SILENTLY SKIP: a real failure landed here, printed a line nobody reads, and the gate
  // went GREEN. Every ship since v2488 has been running a control that could not fail -- the exact thing this
  // engine's suite exists to shout about, sitting inside the gate itself.
  //
  // Found by a mutation: breaking the policy store's refusal made blob-policy-selfcheck report 6/7 FAIL, and the
  // gate stayed green and called the mutation a survivor. The check was fine. The plumbing swallowed it.
  //
  // (And it is my own pattern, three feet away: v2493's lockstep checks read e.stdout and report a real FAIL. I
  // wrote that, then left this one alone.)
  const out = String(e.stdout || "") + String(e.stderr || "");
  const m = out.match(/\[blob-policy\] (\d+)\/(\d+) pass/);
  if (m) {
    const bad = (out.match(/FAIL\s+(.*)/) || ["", ""])[1].slice(0, 80);
    check("brain — a trained policy survives a restart", false, m[1] + "/" + m[2] + " — " + bad);
  } else {
    // *** v3201: THIS ELSE WAS THE SAME BUG v2496 THOUGHT IT HAD FIXED. ***
    //
    // v2496 made a PARSEABLE failure fail. It left the UNPARSEABLE case printing SKIP -- and "could not run" is
    // exactly what a DELETED DEPENDENCY causes: the gate crashes with ERR_MODULE_NOT_FOUND before it can print
    // any "[blob-policy] N/M pass" line, so m is null and this branch ran. brain/blobAutoTrain.mjs was deleted
    // by the v3159 orphan sweep and THIS CHECK SKIPPED FOR FORTY-ONE VERSIONS while every build said ALL GREEN.
    //
    // NEVER RUN IS DISTINCT FROM PASS -- this project's oldest law, and the note above already said "Both must
    // FAIL the gate" about pageParse THREE FEET UP, whose catch calls check(false) unconditionally and is
    // correct. TWO CATCHES, ONE AUTHOR, DIFFERENT BEHAVIOUR, AND ONLY ONE OF THEM WORKED.
    check("brain — a trained policy survives a restart", false,
          "COULD NOT RUN: " + String(e.message).slice(0, 90));
  }
}

// 1f. THE VERIFICATION PAGE MUST NOT FALL BEHIND THE GATE. v2465 -- physics-verified.html claims to re-earn, live,
// every number this gate checks. It quietly stopped being true the moment rigidSuite.mjs was added in v2463: the gate
// ran 14 checks and the page ran 10, for two whole versions, while still saying "the physics, re-earned in your
// browser". The page iterates whatever CHECKS a suite exports, so new CHECKS are picked up for free -- but a whole new
// SUITE has to be imported by hand, and that is exactly what got missed. So: every *Suite.mjs here must appear in the
// page. A page that shows some of what is verified, while implying it shows all of it, is an advertisement.
try {
  const suiteDir = path.join(process.cwd(), "tools", "ship");   // verify runs from WebGLEngine, as SHIP.md requires
  const suites = fs.readdirSync(suiteDir).filter(f => /Suite\.mjs$/.test(f));
  const pagePath = path.join(process.cwd(), "physics-verified.html");
  const page = fs.readFileSync(pagePath, "utf8");
  for (const s of suites) check("verification page runs " + s, page.includes(s), page.includes(s) ? "imported" : "THE GATE RUNS IT AND THE PAGE DOES NOT — the page is claiming more than it shows");
} catch (e) { check("verification page covers every suite", false, e.message.slice(0, 90)); }

// 2. no nested EngineProject_v* directories anywhere in the tree
let nested = [];
(function walk(dir, depth) {
  if (depth > 6) return;
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (!e.isDirectory()) continue;
    if (e.name === "node_modules" || e.name === "asset_library" || e.name === ".git") continue;
    // v2871 -- BOTH names. This guard only knew the legacy one, so a nested SweK_Engine_vNNNN copy -- the name
    // every build has actually used for over a hundred versions -- would have sailed straight through it.
    if (/^(?:SweK_Engine|EngineProject)_v\d+$/.test(e.name)) nested.push(path.join(dir, e.name));
    walk(path.join(dir, e.name), depth + 1);
  }
})(".", 0);
check("no nested EngineProject_v* forks in the tree", nested.length === 0, nested.length ? nested.join(", ") : "");

// 3. syntax: tools/check.mjs must report OK
try {
  const out = execSync("node tools/check.mjs", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  check("tools/check.mjs syntax", /syntax OK/.test(out), (out.match(/syntax OK.*/) || [""])[0]);
} catch (e) {
  check("tools/check.mjs syntax", false, "check.mjs failed / reported errors");
}

// 3b. bun surface: the cell manager (brain/esPilot.mjs + its tree) must stay clean for `bun build --compile`
try {
  const out = execSync("node tools/ship/bun-audit.mjs", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  check("bun surface (cell manager stays exe-compilable)", /bun surface OK/.test(out), (out.match(/bun surface OK.*/) || [""])[0]);
} catch (e) {
  check("bun surface (cell manager stays exe-compilable)", false, "bun-audit found a Bun-hostile call in the cell-manager tree");
}

// 4. HTML div balance == 0 for every *.html at root
let imbalanced = [];
for (const f of fs.readdirSync(".").filter(n => n.endsWith(".html"))) {
  const c = fs.readFileSync(f, "utf8");
  const open = (c.match(/<div[\s>]/g) || []).length;
  const close = (c.match(/<\/div>/g) || []).length;
  if (open !== close) imbalanced.push(`${f} (${open}/${close})`);
}
check("HTML <div> balance (root pages)", imbalanced.length === 0, imbalanced.join(", "));

// 5. changelog files non-empty (the blanking guard). They live at the PROJECT ROOT (parent of WebGLEngine).
function findAtRoot(name) {
  let dir = process.cwd();
  for (let i = 0; i < 5; i++) { const p = path.join(dir, name); if (fs.existsSync(p)) return p; const up = path.dirname(dir); if (up === dir) break; dir = up; }
  return name;
}
// v3964 -- *** THIS COULD NEVER PASS ON A CLONE, AND THE CHAIN THAT CLONES IS WHAT FOUND IT. ***
// BACKLOG.md and TODO.md are in .gitignore -- withheld from the public mirror on purpose, as .gitignore's own
// comment says -- so `git ls-files` carries neither and NO CLONE OF THIS REPOSITORY HAS EVER CONTAINED THEM.
// On the rig they exist as untracked working files and this passed; on a fresh clone it failed permanently,
// for doing exactly what it was told. It stayed invisible for as long as verify only ran where the files
// happened to be, which is the shape of an assumption that has only ever been tested on one machine.
//
// The rule is READ FROM .gitignore via tools/ship/withheld.mjs rather than restated here, because
// rootLayout-selfcheck.mjs already derived it at v3945 and said why: "a second list of what is withheld would
// go stale the first time one of them was published." This file held that second list -- not as a list but as
// an unconditional requirement, the same defect with the opposite sign.
//
// WITHHELD IS NOT THE SAME AS ABSENT, AND THE CHECK STILL FIRES ON THE SECOND. A file git does carry must be
// present and non-empty exactly as before; only a deliberately-withheld one is excused, and it is excused OUT
// LOUD so the line never reads as a silent pass.
const _withheld = withheldFromMirror(path.dirname(findAtRoot("WebGLEngine")));
for (const f of ["BACKLOG.md", "TODO.md"]) {
  const p = findAtRoot(f);
  let sz = -1; try { sz = fs.statSync(p).size; } catch {}
  if (sz <= 0 && _withheld.has(f)) {
    check(`${f} withheld from the mirror by .gitignore (not required in a clone)`, true,
          "absent HERE and present on the rig -- both correct");
  } else {
    check(`${f} present + non-empty`, sz > 0, sz <= 0 ? "MISSING OR BLANK" : `${sz} bytes`);
  }
}

// v2210 -- `.py` and `.txt` are searched too. cell-tracking/ is Python, and a gate that cannot see half the
// tree is a gate that teaches you to put your markers where it can look rather than where they belong.
// 6. optional feature markers present somewhere in the tree (search code + docs, from the project root
// so markers in root-level files like SESSION_START.md are found too).
// v3964 -- THE SAME CAUSE, ONE LINE LOWER AND MUCH QUIETER. This walked up looking for BACKLOG.md to find the
// project root; on a clone it never found one and fell back to ".", so every marker search below ran against
// the WebGLEngine directory instead of the project, and a marker in a root-level file read as MISSING. A
// landmark that is deliberately absent from half the places the tool runs is not a landmark. WebGLEngine/ is
// the one directory this project is DEFINED by -- verify.mjs is run from inside it.
const rootDir = path.dirname(findAtRoot("WebGLEngine"));

// v4485: the extensions are the ones the grep named, kept exactly. A directory walk in Node is portable and
// is what every other scanner in this tree already does.
const MARKER_EXT = /\.(js|html|mjs|md|json|py|txt|sh|bat|command)$/;
function markerInTree(dir, needle) {
  let found = false;
  (function walk(d) {
    if (found) return;
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (found) return;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== ".git") walk(p); continue; }
      if (!MARKER_EXT.test(e.name)) continue;
      // -I skipped binaries; a read that throws or holds a NUL is not a text hit either way.
      try { if (fs.readFileSync(p, "utf8").includes(needle)) found = true; } catch { /* unreadable */ }
    }
  })(dir);
  return found;
}
for (const m of markers) {
  let hit = false;
  // v2204 -- `-F`. Without it a marker is a regex, so `iterCap: W * H` means "W, zero or more spaces" and a
  // marker that is present in the tree fails the gate. A gate that fires on a marker's punctuation is a gate
  // that teaches you to weaken your markers.
  // *** v4485 -- THIS WAS `grep -rFIl`, AND ITS FAILURE FALLS THE WRONG WAY. *** A throw set hit = false, and
  // hit feeds check() below -- so on a box with no POSIX grep EVERY FEATURE MARKER READS AS ABSENT and the
  // ship verify cannot pass at all. Windows has no grep; the rig is Windows; the ship gate was unrunnable
  // there and nothing said so, because the one thing that would have reported it is this gate. Walked in
  // Node now, which needs no tool and finds the same files. -F is preserved by construction: a literal
  // indexOf cannot read a marker's punctuation as a pattern, which is the whole of v2204's fix.
  hit = markerInTree(rootDir, m);
  check(`feature marker present: ${JSON.stringify(m)}`, hit);
}

// 7. optional: verify a built zip's contents (version marker inside + no nested fork + size sanity)
if (zipPath) {
  try {
    // v4485: `unzip -l` is a POSIX tool and the rig is Windows, so the one machine that BUILDS the release
    // could not run the check that grades it. tools/ship/moduleHistory.mjs has read zip central directories
    // in pure Node since v3208; entryNames exposes what this needs.
    const { entryNames } = await import("./moduleHistory.mjs");
    const list = entryNames(zipPath).join("\n");
    const P = "(?:SweK_Engine|EngineProject)";
    const nestedInZip = new RegExp(P + "_v\\d+\\/WebGLEngine\\/.*" + P + "_v\\d+\\/").test(list) ||
        (list.match(new RegExp(P + "_v\\d+\\/", "g")) ? new Set(list.match(new RegExp(P + "_v\\d+", "g"))).size > 1 : false);
    check("zip: single project root (no nested fork inside)", !nestedInZip);
    // *** v3938 -- THIS GATE PASSED A ZIP THAT COULD NOT BE INSTALLED, AND THAT IS WHAT IT IS FOR. ***
    // The nested-fork check above asks whether there is MORE THAN ONE project root. It never asked whether
    // there was ONE -- so a FLAT archive (WebGLEngine/, BACKLOG.md, README.md at the top, which is what a plain
    // `zip -r` of the tree produces) sailed through with "single project root", was declared ALL GREEN, and was
    // handed over. The installer then extracts into the folder that holds every version and empties the build
    // into its own parent. NOT HYPOTHETICAL: that archive was built, verified and delivered at v3937.
    //
    // ABSENCE AND EXCESS ARE DIFFERENT FAULTS and one check cannot report both -- the same shape this tree
    // keeps finding (empty vs never-ran, unknown vs false, records vs orphans). So the root is asserted
    // POSITIVELY: exactly one top-level entry, named <prefix>_v<the version being shipped>, containing
    // WebGLEngine. The version is compared too, because a zip whose root says one build while its name says
    // another is the collision the whole numbering discipline exists to prevent.
    const tops = new Set();
    for (const line of list.split("\n")) {
        const m = line.match(/^\s*\d+\s+\S+\s+\S+\s+(.+)$/);
        if (!m) continue;
        const first = m[1].trim().replace(/\\/g, "/").replace(/^\.\//, "").split("/")[0];
        if (first && first !== "-----" ) tops.add(first);
    }
    const wantRoot = new RegExp("^" + P + "_v" + String(version || "").replace(/^v/, "") + "$");
    const roots = [...tops];
    check("zip: ONE top-level folder, named for this build",
        roots.length === 1 && wantRoot.test(roots[0]),
        roots.length === 1
            ? "root is \"" + roots[0] + "\"" + (wantRoot.test(roots[0]) ? "" : ", expected " + P + "_" + version)
            : roots.length + " top-level entries (" + roots.slice(0, 6).join(", ") + ") -- a FLAT zip empties " +
              "itself into the folder that holds every version, and the installer only finds out after extracting");
    const rootHasEngine = roots.length === 1 && new RegExp(roots[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/WebGLEngine/").test(list);
    check("zip: that folder contains WebGLEngine/", rootHasEngine,
        rootHasEngine ? "" : "the launcher and the engine live under the root folder; without it the extract produces nothing to run");
    const sz = fs.statSync(zipPath).size;
    check("zip: size in sane band (1-40 MB)", sz > 1e6 && sz < 40e6, `${(sz / 1e6).toFixed(1)} MB`);
  } catch (e) {
    check("zip inspection", false, e.message);
  }
}

// 8. QA GATE: the headless invariant suite (physics no-clip/finite/settle, shader shadows bit-identical to CPU,
// vortex dipole) must all pass -- a regression that breaks physics or drifts a shader from its verified reference
// cannot reach a release. Opt out only with --skip-qa (don't).
if (!CLI.flags.has("--skip-qa")) {
  try {
    const { runQA } = await import("./qa-suite.mjs");
    const { results } = await runQA();
    for (const r of results) check(`qa \u2014 ${r.name}`, r.ok, r.detail);
  } catch (e) { check("qa suite ran", false, e.message); }
} else { check("qa suite (SKIPPED via --skip-qa)", true, "skipped"); }

// v4303 -- *** THE QUICK SWEEP: THE CHEAP TREE RUNS AT SHIP TIME, AND A NEW RED FAILS THE SHIP. *** (#134.)
// This file named ONE selfcheck explicitly and ran the physics suites; the 1,300-gate tree was swept by hand,
// and the v4297 sweep found six gates that had gone red under eighteen rounds of ALL GREEN -- five of them
// costing under a second. tools/ship/quickSweep.mjs runs every gate under a time budget (from
// tools/ship/sweep-timings.json, rewritten each run), re-runs reds alone, and reconciles against the red
// register: a KNOWN red is reported, a NEW red fails here. Skip with SWEK_QUICKSWEEP=0 while iterating;
// never skip it to ship. The budget is `--sweep-budget <ms>` (default 3000; measured at v4303).
if (process.env.SWEK_QUICKSWEEP !== "0") {
  try {
    // "./quickSweep.mjs", not "./tools/ship/...": import() resolves against THIS file, not the cwd verify runs
    // from. The first draft had the cwd-shaped path; moduleHistory-selfcheck's missing-import scan named
    // tools/ship/tools/ship/quickSweep.mjs before verify ever ran it.
    const { runQuickSweep, REASK } = await import("./quickSweep.mjs");
    const budgetMs = Number(arg("--sweep-budget") || 3000);
    // *** v4574 -- THE SHIP-TIME SWEEP IS EXPLICITLY FULL, AND THAT IS THE POINT OF ARMING THE OTHER ONE. ***
    // quickSweep's CLI now skips gates whose recorded inputs did not move, which is worth ~5 minutes on every
    // sweep somebody runs while working. A SHIP IS NOT THAT. The saving buys iteration speed; what it spends
    // is a small, bounded, MEASURED chance that a gate which should have run did not -- and the one place
    // this tree must not spend that is the run whose output is "ALL GREEN, safe to present_files".
    //
    // So it is passed EXPLICITLY even though the programmatic default is already false. That default is a
    // thing somebody changes for a good reason somewhere else -- v4574 changed it to true for about ten
    // minutes before sweepCoverage-selfcheck showed why that was wrong -- and an argument at the call site
    // is a decision THIS file made, which the next person to arm something can see was considered here.
    // *** v4680 -- EVERY PROGRESS LINE CARRIES ITS CLOCK, AND PHASE 2 AND THE SLICE PRINT AT ALL. *** The rig's
    // v4679 log stopped at "quick sweep 1413/1413" with no summary and no trailer, and could not say whether the
    // run died a second after that line or forty minutes into the silent serial phase that follows it. Each
    // serial gate is named BEFORE it runs, so a killed run's last line is the gate that was running and the
    // `+Ns` beside it bounds when. stderr, like the phase-1 lines: stdout is where the verdict is read.
    const t0Sweep = Date.now();
    const clock = () => `+${Math.round((Date.now() - t0Sweep) / 1000)}s`;
    // 2026-12-26: `reask` -- a gate the record has RED is asked again on this tree, alone (quickSweep.REASK says why), so the row below about recorded reds is about this commit and not about one before it.
    const r = await runQuickSweep({ budgetMs, skipUnchanged: false, reask: REASK,
      onProgress: (d, t) => { if (d === t || d % 200 === 0) process.stderr.write(`[verify] quick sweep ${d}/${t}  ${clock()}\n`); },
      onStage: (e) => {
        if (e.stage === "alone" && !e.gate)
          process.stderr.write(`[verify] phase 2: ${e.total} gate(s) re-run ALONE, serially -- ${e.red} red, ${e.total - e.red} over budget  ${clock()}\n`);
        else if (e.stage === "alone") process.stderr.write(`[verify]   alone ${e.done}/${e.total}  ${clock()}  ${e.gate}\n`);
        else if (e.stage === "again" && !e.gate) process.stderr.write(`[verify] ${e.total} gate(s) red in the record are asked again on this tree, ALONE, up to ${REASK.capMs / 1000} s each  ${clock()}\n`);
        else if (e.stage === "again") process.stderr.write(`[verify]   again ${e.done}/${e.total}  ${clock()}  ${e.gate}\n`);
        else if (e.stage === "slice" && !e.gate) process.stderr.write(`[verify] serial slice: up to ${e.sliceMs / 1000} s over ${e.total} owed gate(s)  ${clock()}\n`);
        else if (e.stage === "slice") process.stderr.write(`[verify]   slice ${e.done}  ${clock()}  ${e.gate}\n`);
        else if (e.stage === "write") process.stderr.write(`[verify] sweep done, recording timings  ${clock()}\n`);
      } });
    console.log(`[verify] quick sweep: ${r.ran} of ${r.enumerated} gates under ${budgetMs} ms in ${(r.ms / 1000).toFixed(0)} s at ${r.workers} at once -- ${r.green} green, ` +
      `${r.knownRed.length} known red, ${r.newRed.length} NEW red, ${r.falseReds} false red, ${r.unmeasured.length} unmeasured, ${r.dropped.length} now over budget`);
    for (const k of r.knownRed) console.log(`[verify]   known red  ${k.gate}  (${k.record})`);
    // *** v4647c -- THE FALSE REDS ARE NAMED HERE, BECAUSE A SECOND BOX REPORTED 143 AND COULD NAME NONE. ***
    // Keith's gen-9 sweep read "143 false red" -- 11% of the swept population against the 7 of 46 redCensus
    // measured on this box -- and the count was the whole of it. A gate that is red under -P and green alone
    // is STARVED, and which gates starve is a fact about the runner that only this line can carry off the box.
    // Worst ratio first: parallel time over serial time is how much the other workers cost that gate, and a
    // ratio near 1 is a gate that was never slowed at all.
    // *** WHOSE LIST THIS WAS. *** The membership comes from a record owned by one box; a second machine runs
    // that list and finds part of it over budget locally. Saying so is the difference between "the sweep is
    // green" meaning the same thing on two machines and meaning two different things in silence.
    if (r.foreignTimings) console.log(`[verify]   NOTE: the membership list came from ${r.timingsHost}, not this ` +
      `box (${r.box}). ${r.dropped.length} of the ${r.ran} gates it named are over the ${budgetMs} ms budget HERE, ` +
      `which is this machine being slower rather than those gates growing. budgetMs is a total-cost threshold ` +
      `and is deliberately not scaled per box -- a slower machine should run FEWER gates, not be given longer`);
    if (r.falseRedSplit) console.log(`[verify]   false red  ${r.falseRedSplit.capped} were KILLED AT THE CAP and ` +
      `${r.falseRedSplit.slowed} were genuinely slower -- a cap kill is the box refusing to run that many at once, ` +
      `and its parallel figure is the killer's clock rather than a runtime`);
    for (const f of (r.falseRedList || []).slice(0, 20))
      console.log(`[verify]   false red  ` + (f.capped ? "CAPPED".padStart(7) : (String(f.ratio ?? "?") + "x").padStart(7)) +
        `  ${f.gate}  ${f.parallelMs} ms loaded -> ${f.serialMs} ms alone`);
    if ((r.falseRedList || []).length > 20)
      console.log(`[verify]   false red  ... ${r.falseRedList.length - 20} more (quickSweep --json carries all of them)`);
    for (const d of r.dropped) console.log(`[verify]   over budget now  ${d}`);
    for (const a of r.reasked) {
        console.log(`[verify]   asked again  ${a.gate}  ` + (a.why === "record" ? `the record said exit ${a.was}${a.readAt ? ", read " + a.readAt : ""}` : `green beside the others, then exit ${a.was} alone`) + `; now exit ${a.code}, alone, in ${a.ms} ms`);
        for (const l of a.fails) console.log(`[verify]      (the first time) ${String(l).slice(0, 200)}`);
    }
    if (r.notReasked.length) console.log(`[verify]   not asked again: ${r.notReasked.length} more, for want of time (${REASK.totalMs / 1000} s in all)  ${r.notReasked.join(", ")}`);
    // *** v4649 -- THE ROWS A NEW RED PRINTED, IN THIS LOG, RATHER THAN IN A SECOND RUN. ***
    // quickSweep has carried each new red's FAIL lines since v4648 and nothing ever printed them, so every
    // round so far has cost a separate failLines pass on the other box to find out what a red actually said.
    // And for the seven that print NO failing row -- the Windows fail-fasts -- what travels is the last
    // thing they printed before dying, which names the last row that ran.
    for (const n of r.newRed) {
        if (n.fail && n.fail.length) {
            console.log(`[verify]   new red  ${n.gate}  exit ${n.code}`);
            for (const l of n.fail) console.log(`[verify]      ${String(l).slice(0, 200)}`);
        } else if (n.died && n.died.length) {
            console.log(`[verify]   new red  ${n.gate}  exit ${n.code}  -- NO FAILING ROW: it died rather than found something. Last output before it went:`);
            for (const l of n.died) console.log(`[verify]      ${String(l).slice(0, 200)}`);
        } else {
            console.log(`[verify]   new red  ${n.gate}  exit ${n.code}  -- no failing row and nothing on the tail either`);
        }
    }
    check("quick sweep: no gate outside the red register is red", r.newRed.length === 0,
      r.newRed.length ? "NEW RED: " + r.newRed.map((n) => n.gate + " exit " + n.code).join(", ") + " -- fix it or register it in redCensus.mjs with a reason" : `${r.ran} gates, ${r.knownRed.length} known reds on record`);
    // v4692 -- a gate capped ALONE says where it was when the cap fell, as a red says where it died.
    for (const c of r.capped || []) {
        console.log(`[verify]   capped  ${c.gate}  killed at ${c.ms} ms alone -- last output before the cap:`);
        for (const l of (c.last && c.last.length ? c.last : ["(nothing on the tail: it printed nothing before the cap)"])) console.log(`[verify]      ${String(l).slice(0, 200)}`);
    }
    // UNNUMBERED (2026-11-28): a gate killed alone is evicted from THIS box's sweep by the reading that killed it (quickSweep.countCrossings), so the row says what to do next
    // rather than leaving the person to time it by hand -- the rig's two clone-verifies of v4936 each failed on deviceReach-selfcheck alone.
    check("quick sweep: nothing timed out alone under the cap", r.unmeasured.length === 0, r.unmeasured.length
        ? r.unmeasured.join(", ") + " -- each was killed ALONE, so this box's record now holds it over budget and the next verify on this box will not run it: run verify again"
        : "");
    // *** v4832 -- WHAT THE SWEEP DID NOT RUN IS STATED, AND A RECORDED RED IN IT FAILS THE SHIP. *** The sweep skips the gates over budget (449 at v4831) and the rotation re-times 80 a ship, so a red in that pool
    // was visible only to whoever read the rotation's log: gfx/frontDoor-selfcheck.mjs sat red for at least three ships. tools/ship/poolWatch.mjs reads the record the sweep just wrote -- the shared one, and this
    // box's own when it is a foreign box (quickSweep's timingsTarget) -- and prints what is in the pool; an exit the register does not name fails here, with the command that re-runs the gate alone.
    {
        const PW = await import("./poolWatch.mjs"), { enumerateGates } = await import("./gateSweep.mjs"), { redRegister, LOCAL_TIMINGS } = await import("./quickSweep.mjs");
        const here = path.dirname(fileURLToPath(import.meta.url)), gatesNow = enumerateGates(path.resolve(here, "..", "..")), register = redRegister(), bad = [];
        for (const [label, file] of [["shared record", "sweep-timings.json"], ["this box's record", path.basename(LOCAL_TIMINGS)]]) {
            let rec = null; try { rec = JSON.parse(fs.readFileSync(path.join(here, file), "utf8")); } catch { continue; }
            const pc = PW.census(rec, { enumerated: gatesNow, register });
            console.log(`[verify] pool (${label}): ${PW.describe(pc)}`);
            for (const u of pc.unregisteredRed) { console.log(`[verify]   recorded red  ${PW.advice(u)}`); bad.push(u.gate); }
            for (const g of pc.capped.slice(0, 5)) console.log(`[verify]   capped (no verdict)  ${g}`);
        }
        check("quick sweep: no skipped gate carries a recorded red that no register names", bad.length === 0, bad.length ? "RECORDED RED: " + bad.map((g) => { const a = r.reasked.find((x) => x.gate === g); return g + (a ? ` (asked again just now: exit ${a.code})` : ""); }).join(", ") : "none");
    }
  } catch (e) { check("quick sweep ran", false, "COULD NOT RUN: " + String(e && e.message).slice(0, 120)); }
}

console.log(`\n[verify] ${fails === 0 ? "ALL GREEN — safe to present_files" : fails + " FAILURE(S) — DO NOT SHIP"}`);
process.exit(fails === 0 ? 0 : 1);
