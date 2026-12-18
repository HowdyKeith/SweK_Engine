// WebGLEngine/tools/ship/flyModelStepRun-selfcheck.mjs -- UNNUMBERED. THE REAL HALF of tools/ship/flyModelStep-selfcheck.mjs (round 51, brain/FLY_ENGINE_VIEW_WIP.md section 51): the sections that launch a browser page or make the registered measurement of section 48, moved here word for word, so that the pure half can be timed by the sweep.
// COST: this gate takes about 125 s on this box and 190 s on the rig, most of it the registered run, so the sweep kills it at its cap and the rotation leaves it out as a killed gate. That is meant: it is the part a peer job asks for.
//
// WHAT IT CHECKS (sections): 13 a SMALL REAL RUN of the command (12 frames, 1 repetition) whose equality is graded and whose TIMING IS NOT PRINTED; 13b the registered measurement itself, printed, once the committed local reading exists (so the rig's gate prints it); 14 this gate's own cost, with forecast M12's clock half (120 s, as registered in 48, graded on the whole clock of THIS gate, the one that carries the measurement).
// A peer job names one `*-selfcheck.mjs` file and cannot pass an argument, so the rig is asked for the registered measurement by asking for THIS gate. Nothing here asserts on time.
// SABOTAGE LOG (register section 51): the module and the command are swept in flyModelStep-selfcheck.mjs's header, which says that RE13 RE14 PS14 RS9 are killed only here and that all of them are red by name against this gate; the rows of 13b are not swept (the sweep's workers have no committed reading).

"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyModelStep.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real measurement and a page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyModelStep.mjs");
const FM = await import("../../brain/flyModelFast.mjs");
// v4950 -- the section clocks this gate prints are kept in gate-reports/ (SWEK_GATE_REPORT=1 writes; a peer job does not), because gateReport-selfcheck holds that no gate written since v4399 argues in numbers and emits nothing.
const REPORT = gateReport("tools/ship/flyModelStepRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);


// ============================================================================================================================================
sec("13. A SMALL REAL RUN of the command (12 frames, 1 repetition): the equality is graded; NO TIMING IS PRINTED here (the registered read is the command's own run)");
{
    const t0 = performance.now(), tmp = path.join(ENG, "brain", ".flyModelStep-gate-tmp.json"), p = run(["--frames", "12", "--reps", "1", "--out", tmp]);
    let rec0 = null; try { rec0 = JSON.parse(fs.readFileSync(tmp, "utf8")); } catch (e) { /* reported below */ } try { fs.unlinkSync(tmp); } catch (e) { /* none */ }
    ok("the command ran: exit 0 (or 3 where this machine has no browser page), a record was written, stderr says nothing else", (p.status === 0 || p.status === 3) && rec0 !== null && (p.status === 0 ? p.stderr === "" : /\[flyModelStep\] (no page here|the page did not run)/.test(p.stderr)), `exit ${p.status}`);
    const { runInEngineOrigin } = await import("./webgpuHarness.mjs");
    const probe = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 180000, args: {}, script: "async () => 41 + 1" }).catch((e) => ({ ok: false, reason: String(e) }));
    const pageHere = !!probe && probe.ok === true && probe.result === 42;
    ok(pageHere ? "this machine runs a page (a trivial script came back with 42): so the try-out's page ran too, exit 0, with its measurement and agent in the record" : "this machine runs no page (the harness said: " + String((probe && (probe.reason || probe.error)) || "nothing").slice(0, 120) + "): the try-out's page may be absent, and the node half stands alone", pageHere ? (p.status === 0 && !!rec0 && !!rec0.page && typeof rec0.agent === "string" && rec0.agent.length > 0 && rec0.pageNote === null) : true);
    ok("the record is a try-out: shortened, 12 frames, 1 repetition, the platform and node version of this process", !!rec0 && rec0.shortened === true && rec0.frames === 12 && rec0.reps === 1 && rec0.platform === process.platform && rec0.nodeVersion === process.version && rec0.skipped === false && rec0.failed === false);
    const N = rec0 && rec0.node;
    ok("NODE: six flights of 12 frames = 72 steps; the fast model equals the reference on every one, and so does the phased copy", !!N && N.flights === 6 && N.equal.steps === 72 && N.equal.bad === 0 && N.equal.phasedBad === 0 && N.equal.first === null, N ? `${N.equal.steps} steps, ${N.equal.bad} differ` : "no record");
    ok("NODE: the six phases are numbers, their shares sum to 1, and the footprint is a share between 0 and 1", !!N && eq(Object.keys(N.phases), FM.PHASES) && Math.abs(FM.PHASES.reduce((s, q) => s + N.phases[q].share, 0) - 1) < 1e-9 && N.needed.share > 0 && N.needed.share <= 1);
    ok("NODE: the reference's and the fast model's per-step clocks are numbers over 72 steps (their values are not printed here)", !!N && N.ref.n === 72 && N.fast.n === 72 && Number.isFinite(N.ref.median) && Number.isFinite(N.fast.median) && Number.isFinite(N.ratio));
    if (rec0 && rec0.page) {
        const P = rec0.page;
        ok("PAGE (Chromium's V8): the same, in the browser: the fast model equals the reference on all 72 steps, and the page's N_act series equal node's for both models", P.equal.steps === 72 && P.equal.bad === 0 && P.equal.phasedBad === 0 && eq(P.series, N.series) && typeof rec0.agent === "string" && rec0.agent.length > 0, `${P.equal.steps} steps, ${P.equal.bad} differ; ${rec0.agent.slice(0, 60)}`);
        ok("PAGE: no page error; the page's clocks are numbers (their values are not printed here)", eq(rec0.pageErrors, []) && Number.isFinite(P.ref.median) && Number.isFinite(P.fast.median));
    } else say(`no page measurement here (${rec0 ? rec0.pageNote : "no record"}): the page half of the try-out is not read by this gate`);
    say(`the try-out's own cost: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}

// ============================================================================================================================================
sec("13b. THE REGISTERED MEASUREMENT (6 flights of 157 frames, 7 repetitions), printed once the committed local reading exists");
let regSecs = 0;
try {
    const readingFile = path.join(ENG, "brain", "flyModelStep.reading.json");
    if (!fs.existsSync(readingFile)) say("the committed local reading (brain/flyModelStep.reading.json) does not exist yet: the registered measurement is not made by this gate (the command's first full run is committed UNREAD and read once; this section prints it on every machine after that, the rig's included)");
    else {
        const t0 = performance.now(), r = await X.runStep({});
        regSecs = (performance.now() - t0) / 1000;
        ok("the registered run: 6 flights of 157 frames, 7 repetitions, not shortened, 942 steps equal-checked in node", r.skipped === false && r.failed === false && r.shortened === false && r.frames === 157 && r.reps === 7 && r.node.flights === 6 && r.node.equal.steps === 942 && eq(r.node.series && Object.keys(r.node.series), ["mosaic-loom", "mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"]), `${regSecs.toFixed(1)} s of this gate's clock; ${r.platform}`);
        say(`the registered measurement, ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 48 of brain/FLY_ENGINE_VIEW_WIP.md:`);
        for (const l of FM.formatReport(r)) console.log(l);
        if (r.pageNote) say(r.pageNote);
        ok("the registered forecasts were graded and printed (a verdict is not asserted)", FM.forecastRows(r).every((x) => x.held === null || typeof x.held === "boolean"));
        const slim = JSON.parse(JSON.stringify(r)); if (slim.node) delete slim.node.series; if (slim.page) delete slim.page.series;
        console.log("STEP_JSON " + JSON.stringify(slim));
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = FM.gateRow(secs);
    say(`forecast M12 (the clock half): ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered measurement of 13b: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 14 line is the last the gate prints before its verdict)`);
    ok("M12's clock row is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]],
        "taken on the adapter the box had; the registered run is made only on a hardware adapter, so a software box leaves it out");
    if (!(regSecs > 0)) REPORT.skip("the registered run", "not made on the box this report was taken on (no hardware adapter)");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
