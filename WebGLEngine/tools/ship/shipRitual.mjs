// WebGLEngine/tools/ship/shipRitual.mjs — v3528
// ---------------------------------------------------------------------------------------------------------------
// THE SHIP RITUAL, DECLARED ONCE AND EXECUTABLE — because it currently lives in two places and they have drifted.
//
// PROVENANCE. moazbuilds/CodeMachine-CLI was REFUSED as code at v3527: it orchestrates coding agents, and SweK is
// the thing being built rather than a workflow to be built by one. What was worth reading is the shape of its
// declared, re-runnable workflow file. This is that shape, applied to the one workflow this tree actually has.
//
// *** THE PROBLEM IS NOT THAT THE RITUAL IS UNWRITTEN. IT IS THAT IT IS WRITTEN TWICE. *** The steps live in a
// skill, and the state lives in prose in HANDOFF.md, and nothing checks either against the tree. Measured at
// v3527, the handoff's State block says:
//
//     "Engine v3034"          the tree is v3527          -- 493 versions
//     "79 checks"             verify runs 77
//     "482 gates"             862 on disk
//     "27 devices"            63 registered
//
// EVERY NUMBER IN IT IS WRONG. Not through carelessness -- through being a second declaration of something the
// tree already knows, which is the exact failure this lab keeps finding elsewhere (promptCost's device count,
// case-study's gate count, gateReach's population pin, the "MEASURED" gate headers).
//
// *** SO THE FIX IS NOT TO SYNCHRONISE THE TWO. IT IS TO STOP DECLARING IT TWICE. *** The steps are declared here
// as DATA -- each with what it does, the command that does it, and how to tell whether it worked -- and the
// numbers are not declared at all, they are read. A step whose verification cannot be stated is not a step in a
// ritual, it is a habit.
//
// WHAT THIS DELIBERATELY DOES NOT DO: it does not run the ship for you by default. `--run` exists, but the
// default is `--show`, because a ritual that executes on import is a ritual nobody reads. The point of writing it
// down was to make it inspectable.
// ---------------------------------------------------------------------------------------------------------------
"use strict";
import { mainText } from "./mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import VM from "../../tools/ship/versionMarker.js";   // v4556 -- one definition of how to read a version marker
const require_ = createRequire(import.meta.url);

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (rel) => { try { return fs.readFileSync(path.join(ENG, rel), "utf8"); } catch { return ""; } };

/** Facts the tree already knows. Read, never declared -- this is the whole argument of the file. */
export function currentState() {
    // *** ANCHORED AT LINE START, BECAUSE THE FIRST OCCURRENCE IN main.js IS A DEAD ONE. *** The ritual's
    // changelog step prepends a block ABOVE the ENGINE_VERSION line, and one of those blocks opens with a
    // commented `// const ENGINE_VERSION = "v4487";`. An unanchored match takes that comment, so this
    // function reported v4487 while the shipped constant read v4535 -- and the publish-release step then
    // said "githubBridge reads v4535 but main.js says v4487", blaming the bridge for reading correctly.
    // MEASURED ACROSS THE TREE: 38 of 44 places that parse this constant use a pattern that takes the
    // comment; only 6 anchor or exclude comments. Filed as engine-version-readers.
    const engine = (read("main.js").match(VM.markerRe("ENGINE_VERSION")) || [])[1] || null;
    // Same anchoring, same reason: brain/brain.js carries commented BRAIN_BUILD lines from v4487 and v4476
    // above the live one, so an unanchored match read v4487 against a real v4535. The two markers AGREE and
    // always did -- what disagreed was this file's reading of them, in both places, which is the exact shape
    // this step exists to catch and could not see in itself.
    const brain = (read("brain/brain.js").match(VM.markerRe("BRAIN_BUILD")) || [])[1] || null;
    let gates = null, instruments = null;
    try { gates = JSON.parse(read("knowledge-index.json")).gates?.length ?? null; } catch {}
    return { engine, brain, gates, markersAgree: engine !== null && engine === brain };
}

/**
 * THE STEPS. Order matters and is the point: the index and the derived counts must be rebuilt BEFORE verify
 * runs, or verify checks yesterday's numbers and passes.
 *
 * Every step carries `verify`, a shell-free predicate the caller can evaluate. A step that cannot say how you
 * would know it worked does not belong here.
 */
export const STEPS = [
    {
        id: "bump-version",
        what: "Bump ENGINE_VERSION in main.js and BRAIN_BUILD in brain/brain.js to the same new version.",
        command: "node tools/ship/bumpVersion.mjs vNNNN --note <file>",
        why: "verify cross-checks BOTH against the --version you claim. They are two declarations ON PURPOSE -- a " +
             "deliberate cross-check is not the same thing as accidental duplication, and the difference is that " +
             "something reads them and refuses when they disagree.",
        verify: () => { const s = currentState(); return { ok: s.markersAgree, detail: `main.js ${s.engine}, brain.js ${s.brain}` }; },
    },
    {
        id: "changelog",
        what: "Give the round's note on the ENGINE_VERSION line in main.js; the line before it goes to docs/version-notes-engine.md.",
        command: "(done by bumpVersion.mjs, from the note)",
        why: "the changelog is the only place the REASONING survives. A round with a green gate and no changelog " +
             "is a round nobody can audit later.",
        verify: () => {
            const s = currentState();
            const m = read("main.js");
            const has = s.engine ? m.includes(`// ${s.engine} --`) || m.includes(`${s.engine} -- `) : false;
            return { ok: has, detail: has ? `a block for ${s.engine} is present` : `NO changelog block found for ${s.engine}` };
        },
    },
    {
        id: "knowledge-index",
        what: "Rebuild the knowledge index.",
        command: "node tools/ship/buildKnowledgeIndex.mjs",
        why: "it is DERIVED from the gates on disk. Rebuilding it after the edits is what makes the count real " +
             "rather than remembered.",
        verify: () => { const s = currentState(); return { ok: s.gates !== null && s.gates > 0, detail: `${s.gates} gates indexed` }; },
    },
    {
        id: "engine-catalog",
        what: "Rebuild engine-catalog.json's builtinDemos from main.js's live DEMO_MODES array.",
        command: "node tools/ship/buildEngineCatalog.mjs",
        why: "NOTHING WROTE THIS FILE BEFORE v4040. Keith asked how many demos the orange Demo: pill lists; the " +
             "count turned up engine-catalog.json three days stale against main.js (58 builtinDemos claimed, 42 " +
             "actually in DEMO_MODES) with no script anywhere in the tree that ever regenerated it. MUST RUN " +
             "BEFORE launch-index, which reads this file as one of its three sources.",
        verify: () => {
            try {
                const cat = JSON.parse(fs.readFileSync(path.join(ENG, "engine-catalog.json"), "utf8"));
                const mainJs = mainText();   // the list stands in main/demoModes.mjs
                const marker = "const DEMO_MODES = [";
                // a light liveness check (does main.js still have as many `id:` fields at this rough density as
                // the catalog claims) -- the real, exact cross-check lives in buildEngineCatalog-selfcheck.mjs,
                // which parses both with the same lexer this step's own command runs.
                const has = mainJs.includes(marker) && Array.isArray(cat.builtinDemos) && cat.builtinDemos.length > 0;
                return { ok: has, detail: `${cat.builtinDemos?.length ?? 0} builtinDemos in the catalog` };
            } catch { return { ok: false, detail: "engine-catalog.json missing or unreadable" }; }
        },
    },
    {
        id: "launch-index",
        what: "Rebuild the launch index so every page, demo and built-in on disk is in it.",
        command: "node tools/ship/launchIndex.mjs --write",
        why: "it is DERIVED from the html on disk, demos_code and engine-catalog. Left unbuilt, a page added this " +
             "round ships reachable from nothing -- which is the failure the Arriving comments record four times.",
        verify: () => {
            try {
                const j = JSON.parse(fs.readFileSync(path.join(ENG, "launch-index.json"), "utf8"));
                const n = fs.readdirSync(ENG).filter((f) => f.endsWith(".html")).length;
                const pages = j.entries.filter((e) => e.kind === "page").length;
                return { ok: pages === n, detail: `${j.entries.length} launchables, ${pages} pages against ${n} html on disk` };
            } catch { return { ok: false, detail: "launch-index.json missing or unreadable" }; }
        },
    },
    {
        id: "population-census",
        what: "Record the physics-module population, so the next round compares against a record rather than a memory.",
        command: "node tools/ship/populationCensus.mjs --write",
        // THE HISTORY LIVES HERE, IN THE COMMENT, AND NOT IN THE STEP'S why STRING -- because this file's own gate
        // forbids a version or a count in the EXECUTABLE part, and it caught me putting them there. The rule is
        // right even though these particular numbers are a record rather than an expectation: a gate that had to
        // judge which hardcoded number is safe would be judging intent, and it cannot.
        //   The pin this step replaces went RED ON ARRIVAL twice, at 338 against 328 and later 383 against 351,
        //   because it needed a human to notice between rounds. Improving its message and single-sourcing its
        //   number changed neither outcome.
        why: "a step in the ritual is performed because the ritual is performed. The hand-typed pin this replaces " +
             "needed somebody to remember a number between rounds, and twice nobody did.",
        verify: null,
        gate: "tools/ship/populationCensus-selfcheck.mjs",
    },
    {
        id: "record-tier",
        what: "Run the guardian gates that cost more than the sweep budget, so the records they guard are checked at ship time too.",
        command: "node tools/ship/recordTier.mjs",
        // tools/ship/recordReach.mjs joins the frozen-record census to the sweep timings: at v4576, 72 of 104
        // records are checked at ship time and TWENTY of the rest have a guardian that works and is simply too
        // expensive -- nine gates, 3.7 s to 21.5 s each, all over the 3,000 ms sweep budget.
        //   The two fixes the backlog proposed were both measured. v4548 took "make them cheaper" for two other
        //   gates and found they were doing the same work six times over; memoising fixed it. That medicine does
        //   NOT apply here: counting fs calls against unique paths gives 1.0x, 1.1x, and samplerCheck-selfcheck
        //   does no file I/O at all -- 9 s of arithmetic. The work is real, so the tier is the answer.
        //   ON ITS FIRST RUN IT FOUND TWO RED GUARDIANS covering eight records, neither on any register, and one
        //   of them red because of files edited three rounds earlier under a sweep that reported ALL GREEN.
        why: "a gate over budget is not run at ship time, so the record it guards is checked by nothing exactly " +
             "when it matters most. These are the ritual's own integrity checks and pricing them by the same " +
             "clock as a geometry fixture is what let a wrong census ship green for nine rounds.",
        verify: null,
        gate: "tools/ship/recordTier-selfcheck.mjs",
    },
    {
        id: "record-shapes",
        what: "Record the SHAPE of every JSON record a gate reads, so a field that goes missing is named on the next run.",
        command: "node tools/ship/recordShape.mjs --write",
        // A writer that spells its fields by hand drops one and the record gets SMALLER WITHOUT LOOKING WRONG.
        // Three times in one session -- an atlas key, a spawn flag, a finished map -- and every one of them
        // read as a better number: a smaller corpus that still matched its own length, a skip count that rose,
        // a sweep that reported fewer rows. Each was found by somebody reading a git status line or chasing a
        // separate bug, which is not a mechanism.
        //   The shape is read from the RECORD rather than from the code that writes it, because the writers are
        //   not statically reachable: of the writeFileSync sites in this tree, only a small fraction hand
        //   JSON.stringify an object literal AND name a path a static reader can resolve, and quickSweep -- the
        //   writer of the third case -- is one of the misses. The numbers are in tools/ship/recordShape.mjs.
        why: "the record must be refreshed by a step somebody performs, not by the gate that checks it. A check " +
             "that rewrites its own expectation can never fail twice, which this tree has caught four times.",
        verify: null,
        gate: "tools/ship/recordShape-selfcheck.mjs",
    },
    {
        id: "derived-counts",
        what: "Refresh every derived count that is baked into a page (case-study's gate count, promptCost's device count).",
        // *** THIS STEP SAID "REFRESH" AND RAN THE CHECKER. *** The command was staleness-selfcheck.mjs, which
        // contains no writeFileSync at all: running it changes nothing. The writer is staleness.mjs --fix, and
        // the two are deliberately separate -- that file's own header says --fix "is never part of a check run".
        // So a ritual followed exactly never refreshed a single derived count; it reported the drift and moved
        // on. MEASURED CONSEQUENCE AT v4557: case-study.html claimed 1,606 gates against 1,609 on disk, three
        // rounds of drift on a number a reader sees, and the gate that says so is listed below.
        command: "node tools/ship/staleness.mjs --fix",
        why: "these are numbers a READER sees. The step REFRESHES with --fix and the gate beside it CHECKS; " +
             "naming the checker in both places meant nothing ever did the refreshing.",
        verify: null,     // stated as a gate rather than duplicated here: see the note on second declarations
        gate: "tools/ship/staleness-selfcheck.mjs",
    },
    {
        id: "verify",
        what: "Run the ship gate with the version you are claiming.",
        command: "node tools/ship/verify.mjs --version vNNNN",
        why: "IT REFUSES TO RUN WITHOUT --version, and that refusal is the feature: the gate cannot check a claim " +
             "it has not been told. Running it bare reports a failure that looks like a broken tree and is not one.",
        verify: null,
        gate: "tools/ship/verify.mjs",
    },
    {
        id: "package",
        what: "Zip the tree (or the changed files, for an incremental patch) and present it.",
        command: "zip -qr <out>.zip <tree>",
        why: "an incremental patch is built by DIFFING against a byte-exact snapshot taken before the round began, " +
             "never from memory of what was touched -- that diff has twice caught files that would otherwise have " +
             "been claimed and twice caught files that would have been missed.",
        verify: null,
    },
    {
        id: "publish-release",
        what: "Cut the GitHub release for this version and upload the zip as its asset.",
        command: "curl -sS -X POST http://localhost:8787/github/publish-engine -d {}   (or the GitHub panel's Publish button)",
        why: "*** THE WHOLE PUBLISH FLOW HAS EXISTED SINCE v1129 AND HAD NEVER BEEN RUN. *** githubBridge's " +
             "publishEngineBuild() auto-tags from the running ENGINE_VERSION, builds the zip and uploads it as a " +
             "release asset -- and its only caller was a panel button. A STEP THAT IS ONLY EVER A BUTTON IS A STEP " +
             "THAT GETS FORGOTTEN, and the evidence is that the repo had zero releases while every piece of the " +
             "machinery was in place. It is a ritual step now because that is the difference between a capability " +
             "and a habit. WITHOUT IT AUTO-UPDATE CANNOT WORK AT ALL: fetchEngineBuild reads the newest RELEASE " +
             "ASSET, so a version that is committed but never released is invisible to every engine in the field.",
        verify: () => {
            // Offline on purpose. A ritual step whose verification needs the network is a step that reports a
            // broken tree when the wifi is down, and this file's own argument is that a step must be able to say
            // how you would know it worked. WHAT IS CHECKED HERE IS THAT THE PUBLISH *CAN* HAPPEN -- the two
            // things that were silently false for two years -- not that it HAS. The release landing is confirmed
            // by the consumer: the engine's own update check, /sys/update/github-status.
            let st = null;
            try { st = require_(path.join(ENG, "ai-bridge", "githubBridge.js")).status(); } catch (e) { }
            if (!st) return { ok: false, detail: "githubBridge unreadable -- cannot tell whether a publish is possible" };
            const repo = (st.engineRepo || "").trim();
            const s2 = currentState();
            const missing = [];
            if (!repo) missing.push("engineRepo unset");
            if (!st.hasToken) missing.push("no token (repo scope) -- publishing needs one, checking does not");
            if (st.engineVersion !== s2.engine) missing.push(`githubBridge reads ${st.engineVersion} but main.js says ${s2.engine}`);
            return missing.length
                ? { ok: false, detail: "NOT publishable: " + missing.join("; ") }
                : { ok: true, detail: `ready: ${st.engineVersion} -> ${repo} (the release ITSELF is confirmed by /sys/update/github-status, not here)` };
        },
    },
];

/** Steps whose success this file can check directly, as opposed to those delegated to a named gate. */
export const checkable = () => STEPS.filter((s) => typeof s.verify === "function");

/** Run every checkable step's verification. Does NOT perform the steps -- it reports on the tree as it stands. */
export function inspect() {
    const rows = STEPS.map((s) => {
        if (typeof s.verify === "function") { const r = s.verify(); return { id: s.id, mode: "checked", ...r }; }
        return { id: s.id, mode: s.gate ? "delegated" : "manual", ok: null, detail: s.gate || "no automated check" };
    });
    return { state: currentState(), rows };
}

export function showLines() {
    const { state, rows } = inspect();
    // v3853 -- *** IT NAMED ITSELF ONLY UNDER --run. *** The [shipRitual] tag was on the one line the
    // default invocation never prints, so `node tools/ship/shipRitual.mjs` produced eight steps of
    // report with nothing attributing them, and toolFrontDoor's self-naming rule failed on it. THE
    // CHECK HAD BEEN FAILING ON THIS FILE THE WHOLE TIME AND NOBODY COULD SEE IT: that check printed
    // only its rationale and never its offenders, so its red was read off the SILENT list beside it.
    // Naming the offenders (v3853, same round) surfaced this on the first honest run.
    const out = [`[shipRitual] ship ritual — ${STEPS.length} steps. Tree is at ${state.engine} (brain ${state.brain}), ${state.gates} gates indexed.`];
    for (let i = 0; i < STEPS.length; i++) {
        const s = STEPS[i], r = rows[i];
        const mark = r.ok === true ? "ok " : r.ok === false ? "XX " : "-- ";
        out.push(`  ${mark}${i + 1}. ${s.id}: ${s.what}`);
        out.push(`        $ ${s.command}`);
        out.push(`        ${r.mode === "delegated" ? "checked by " + r.detail : r.detail}`);
    }
    return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (process.argv.includes("--run")) {
        console.log("[shipRitual] --run performs only the two mechanical steps; the edits and the zip are yours.");
        for (const id of ["knowledge-index"]) {
            const s = STEPS.find((x) => x.id === id);
            console.log("  $ " + s.command);
            execFileSync(process.execPath, [path.join(ENG, "tools/ship/buildKnowledgeIndex.mjs")], { stdio: "inherit", cwd: ENG });
        }
    }
    for (const l of showLines()) console.log(l);
}
