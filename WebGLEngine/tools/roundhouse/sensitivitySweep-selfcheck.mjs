#!/usr/bin/env node
// WebGLEngine/tools/roundhouse/sensitivitySweep-selfcheck.mjs -- v4488
//
// Run: node tools/roundhouse/sensitivitySweep-selfcheck.mjs   (~9s MEASURED at v4884 on the record's owner: two cheap devices plus a kill; ~25s on the box the branch measured it on)
// Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// *** THE GATE THAT COULD NOT BE RUN WAS THE ONE THAT ALREADY HELD THE ANSWER. ***
// libmSensitivity-selfcheck has known since v2905 that most of its amplification table is near-zero error
// fields rather than machine-dependent physics -- it says "floor artefact" in as many words, and names the
// remedy: such quantities "should be reported as bounds or with their conditioning attached, not as values a
// second machine will reproduce". v4487 re-derived that idea and presented it as new. IT DID NOT SEE IT
// BECAUSE THE GATE DOES NOT RETURN: forty minutes on an idle box, against a header that said ~150s.
//
// So this file's subject is the budget, and the correction above is why the budget matters.
//
// SABOTAGES of `jobs` and of how each ending is filed, 2027-01-01 (11, in a scratch worktree; UNBROKEN 0 red before and after; rows turned red, or THREW): S1 rows as they finish (threw); S2 one at a time whatever is asked
// (2); S3 two workers on one device (never ends); S4 a killed one called an error (4); S5 an error called no modes (1); S6 the last device dropped (threw); S7 the disagreeing builds not summed (2); S8 costs not the
// device's own (1); S9 any jobs let in (1); S10 the kill four times late (1); S11 an exit status called a kill (2). S5, S7 and S10 turned nothing red against the first draft of the checks; the stand-in child, and the
// killed device's cost having a top as well as a bottom, are why they do now.
import { sensitivitySweepBudgeted, SWEEP_AT_V4488, DEVICE_CAP_MS } from "./sensitivitySweep.mjs";
import { SLOW_DEVICES } from "./libmSensitivity.mjs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);

console.log("sensitivitySweep-selfcheck -- the budget that makes a 40-minute gate terminate\n");

// ---- 1. THE ARCHITECTURE IS FORCED BY TWO MEASUREMENTS, NOT CHOSEN -------------------------------------------
{
    const W = SWEEP_AT_V4488;
    ok("!! *** eight devices never finish, so only an external kill bounds this sweep ***",
        W.overCap.length === 8 && W.overCap.includes("kuramoto") && W.capMs === 90000,
        `over the ${W.capMs / 1000}s cap: ${W.overCap.join(", ")}. An in-process timer cannot stop synchronous ` +
        "work -- v4486 measured that on optics.converge -- so a device that will not finish ends the run");

    ok("!! *** and the process gets SLOWER AS IT GOES: the same 120 devices cost 1.9x in one process ***",
        W.inSeparateProcessesMs < W.inOneProcessMs && W.inOneProcessCompleted === false &&
        W.inOneProcessMs / W.inSeparateProcessesMs > 1.8,
        `${(W.inSeparateProcessesMs / 1000).toFixed(1)}s in separate processes against OVER ` +
        `${(W.inOneProcessMs / 1000).toFixed(0)}s in one -- and the one-process figure is a FLOOR, because the ` +
        "run was killed rather than finishing. libmSensitivity says why in its own comment: counting libm calls " +
        "means instrumenting Math, which deoptimises those callsites for the rest of the process");

    ok("...so a skip list alone does NOT fix it, which was tested before this module was written",
        SLOW_DEVICES.length === 8 && W.inOneProcessCompleted === false,
        "all eight declined in-process and the sweep STILL exceeded 900s. Declining to start bounds the DEVICE " +
        "SET; it cannot return the deoptimisation cost the earlier devices already paid");

    ok("!! the stated runtime was never a measurement, and is eight times under",
        W.statedInHeader === "~150s" && W.understatedBy === 8 && W.wallMs > 1e6,
        `the header said ${W.statedInHeader}; the lab is ${(W.wallMs / 1000).toFixed(1)}s. Not a drift -- ` +
        "a figure nobody had taken, in a gate too slow for anybody to catch it");
}

// ---- 2. AND IT TERMINATES, WHICH IS THE WHOLE CLAIM ----------------------------------------------------------
{
    // Two genuinely cheap devices plus one known non-finisher: the full lab is 20 minutes and belongs in a
    // measurement, not in a gate that has to run on every sweep.
    const t0 = Date.now();
    const s = await sensitivitySweepBudgeted({ capMs: 8000, devices: ["chaos", "kepler", "kuramoto"] });
    const ms = Date.now() - t0;

    ok("!! *** a device that will not finish is KILLED and the sweep continues past it ***",
        s.overCap.includes("kuramoto") && s.summary.devicesRun === 2 && s.rows.length > 0,
        `kuramoto over an 8s cap; chaos and kepler completed with ${s.rows.length} device/modes and ` +
        `${s.summary.observables} observables. The run ENDED, in ${(ms / 1000).toFixed(1)}s`);

    ok("...and the ones it could not sweep are NAMED, so absence is reported rather than inferred",
        Array.isArray(s.overCap) && s.overCap.length === 1 && s.errored.length === 0,
        "a summary counting only what ran, with no list of what did not, reads as a complete lab. " +
        `overCap: ${s.overCap.join(", ") || "none"}`);

    ok("!! ...and the cap is real: every device carries what it cost, killed or not",
        typeof s.cost.kuramoto === "number" && s.cost.kuramoto >= 8000 && s.cost.kuramoto < 16000 &&
        s.cost.chaos < 8000 && s.cost.kepler < 8000,
        `kuramoto ${(s.cost.kuramoto / 1000).toFixed(1)}s (the cap), chaos ${(s.cost.chaos / 1000).toFixed(1)}s, ` +
        `kepler ${(s.cost.kepler / 1000).toFixed(1)}s. A killed device costing less than its cap would mean the ` +
        "kill fired early and the sweep is losing work it could have had");

    ok("...and DEVICE_CAP_MS clears the slowest device that actually finishes",
        DEVICE_CAP_MS === 90000 && DEVICE_CAP_MS > 56500 * 1.5,
        "pipe3d is the slowest completer at 56.5s, so 90s leaves half again in hand. A cap tight enough to " +
        "clip a real device would turn a measurement into an absence and look like the same thing");
}

// ---- 3. SEVERAL DEVICES AT A TIME, AND THE SAME SWEEP (2027-01-01, backlog libm-twof-over-its-cap) ---------------
{
    // kuramoto is first and is killed last, a nameless one ends with a status, `lbm` has no mode: whatever finishes first, each list and the rows are in the order asked for.
    const devices = ["kuramoto", "chaos", "", "lbm", "kepler"], seen = [], bare = (s) => JSON.stringify([s.rows, s.determinismFailures, s.overCap, s.errored, s.noModes, Object.keys(s.cost), { ...s.summary, totalMs: 0 }]);
    const t0 = Date.now(), three = await sensitivitySweepBudgeted({ capMs: 8000, devices, jobs: 3, onDevice: (d) => seen.push(d) }), ms = Date.now() - t0, one = await sensitivitySweepBudgeted({ capMs: 8000, devices });
    ok("!! *** three at a time hand back what one at a time does ***: the rows, the lists, the counts, in the order asked for, though kuramoto, asked first, ends last",
        bare(three) === bare(one) && three.rows.length > 0 && three.overCap.join() === "kuramoto" && JSON.stringify([three.errored, three.noModes]) === '[[""],["lbm"]]' && three.determinismFailures === 0 && seen.length === 5 && seen.at(-1) === "kuramoto" && three.rows[0].device === "chaos",
        `finished in the order ${seen.join(", ")}; ${three.rows.length} rows; errored ${three.errored.join()}, no modes ${three.noModes.join()}`);
    ok("!! ...and they do run at the same time: the wait is under the sum of the devices' own, which totalMs still is",
        ms < three.summary.totalMs - 500 && three.summary.totalMs === Object.values(three.cost).reduce((a, b) => a + b, 0), `${(ms / 1000).toFixed(1)}s of waiting for ${(three.summary.totalMs / 1000).toFixed(1)}s of devices`);
    const dir = mkdtempSync(path.join(tmpdir(), "swek-sweep-")), child = path.join(dir, "child.mjs");   // a stand-in child: a name that says what it does and after how many ms
    writeFileSync(child, 'const [what, ms] = process.argv[2].split(":"); setTimeout(() => { if (what === "dies") process.exit(3); console.log(JSON.stringify(what === "says" ? { rows: [], error: "no such thing" } : what === "none" ? { rows: [], error: "no modes" } : { error: null, rows: [{ device: process.argv[2], mode: "m", fields: [] }], determinismFailures: 2 })); }, Number(ms));');
    try {
        const list = ["runs:900", "says:10", "none:500", "runs:20", "dies:10", "runs:300", "hangs:60000"], a = await sensitivitySweepBudgeted({ capMs: 3000, devices: list, jobs: 7, child });
        ok("!! every ending is filed under its own name, and the rows and the builds that disagreed are all handed on", JSON.stringify([a.rows.map((r) => r.device), a.errored, a.noModes, a.overCap, a.determinismFailures, a.summary.devicesRun]) === JSON.stringify([["runs:900", "runs:20", "runs:300"], ["says:10", "dies:10"], ["none:500"], ["hangs:60000"], 6, 3]), JSON.stringify([a.rows.map((r) => r.device), a.errored, a.noModes, a.overCap, a.determinismFailures]));
    } finally { rmSync(dir, { recursive: true, force: true }); }
    const bad = []; for (const jobs of [0, -1, 1.5, "2", null]) { try { await sensitivitySweepBudgeted({ devices: [], jobs }); bad.push(jobs); } catch { /* refused, as it should be */ } }
    ok("...and jobs is a whole number from 1, or left out", bad.length === 0 && (await sensitivitySweepBudgeted({ devices: [] })).rows.length === 0, bad.map(String).join(", "));
}

say("");
say("WHAT THIS DOES NOT DO: make the eight finish, or make libmSensitivity-selfcheck fast. It makes the sweep");
say("  TERMINATE and it names what it could not reach. The eight are their own round -- and one of them,");
say("  optics, is the device v4486 already found unmeasurable for a different battery in the same session.");

console.log();
if (fails) { console.log("sensitivitySweep-selfcheck: " + fails + " FAILURES"); process.exit(1); }
console.log("sensitivitySweep-selfcheck: all checks pass");
