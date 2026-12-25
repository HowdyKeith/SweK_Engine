// WebGLEngine/tools/ship/flyChainDeltaRun-selfcheck.mjs -- UNNUMBERED. THE REAL HALF of tools/ship/flyChainDelta-selfcheck.mjs (round B, brain/FLY_ENGINE_VIEW_WIP.md section 52, committed at 1cd90f557 before any code): the sections that launch a browser
// page or make the registered measurement, so that the pure half can be timed by the sweep. Modelled on tools/ship/flyChainFastRun-selfcheck.mjs.
// COST: about 50 s for the try-out on a box with a software adapter, and about the fast chain's 190 s on the rig (the registered run is three chain runs at cube 256, 157 frames a flight). The sweep kills it at its cap and the rotation leaves it out
// as a killed gate. That is meant: it is the part a peer job asks for.
//
// WHAT IT CHECKS: section 11, a SMALL real run of the command (cube 32, 12 frames: a try-out, NOT the registered experiment); section 12, the registered experiment, which is made on a HARDWARE adapter only (on a software adapter it only
// probes for one); section 13, this gate's own clock, SAID and not graded (register 52 asks no bound on it). Graded rows of register 52 (D1 to D7) are PRINTED, never asserted, except D1 and D2 in the try-out, which are equalities and are
// asserted (a wrong bridge must turn this gate red there, as the stale-bridge control turns the pure half red). A peer job names one `*-selfcheck.mjs` file and cannot pass an argument, so the rig is asked for the registered measurement by
// asking for THIS gate. Nothing here asserts on time.
// SABOTAGE LOG: the module and the command are swept in flyChainDelta-selfcheck.mjs's header; the rows here that need a browser (the try-out's rows) are swept below, each after it was run.
// SABOTAGE LOG OF THE TRY-OUT'S ROWS (4 sabotages, each run against this gate on this box's software adapter, restored md5-identical, logged after it was run): R1 the D run keeps the name F [1 red: the "REALLY RAN IN THE PAGE" row]; R2 the bridge record says nothing
// was built [1: the same row]; R3 the wrapper returns the previous frame [1: "THE EQUALITY ROWS HOLD"]; R4 the command leaves the values in the record [1 red, but NOT by the "no values in the record" row: the 1 MB stdout buffer cut the JSON line and the try-out's catch
// named a SyntaxError -- red by an accident of size, said]. R3 is a WRONG FORECAST of mine: I expected the try-out's 12 frames to be silent (N_act all zero), so that a stale bridge could not turn D1 red there; it went red, so the try-out's readings are not all
// zero (re-run once more: N_act reads 0 to 1 over the try-out's flights). The try-out prints its own N_act range for that reason. What shows D1 can see a wrong bridge is still the pure half's stale-bridge control.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChainDelta.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyChainDelta.mjs");
const CD = await import("../../brain/flyChainDelta.mjs");
const C = await import("../../brain/flyChain.mjs");
const H = await import("./webgpuHarness.mjs");
// the section clocks this gate prints are kept in gate-reports/ (SWEK_GATE_REPORT=1 writes; a peer job does not), because gateReport-selfcheck holds that no gate written since v4399 argues in numbers and emits nothing.
const REPORT = gateReport("tools/ship/flyChainDeltaRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const VS = ["mosaic", "smooth"], KS = ["loom", "recede", "pass"];

// the registered run on hardware: a probe launch first (a hardware launch that gets a software adapter, or no browser, makes no registered run), then the registered size
const registeredOnHardware = async (runChainDelta) => {
    const probe = await runChainDelta({ size: 32, frames: 4, warmup: 1, hardware: true });
    if (probe.skipped || probe.failed) return { made: false, why: `no hardware launch here (${probe.reason})` };
    if (probe.software !== false) return { made: false, why: `the hardware launch ran on a SOFTWARE adapter (${probe.adapter})` };
    const t0 = performance.now(), r = await runChainDelta({ size: C.CHAIN_REGISTERED.size, frames: X.FLIGHT_FRAMES, warmup: C.CHAIN_REGISTERED.warmup, hardware: true });
    return { made: true, r, secs: (performance.now() - t0) / 1000 };
};
const hardwareRows = (r) => [
    ["the registered run ran on a named hardware adapter: cube 256, 757 cells, 157 frames a flight, no shortening, no page error", r.skipped === false && r.failed === false && r.software === false && typeof r.adapter === "string" && r.adapter.length > 0 && r.size === 256 && r.page.n === 757 && eq(r.page.frames, { loom: 157, recede: 157, pass: 157 }) && r.shortened === false && eq(r.pageErrors, []), `${r.adapter}; hearing ${r.hear ? "on" : "off"}`],
    ["the three runs used what they were meant to: the reference, the FAST model (createFastModel), the reference; the D run's bridge was the delta bridge, 2 built (one a map), serving every frame it was asked for", eq(r.page.models, { R1: "reference", D: "createFastModel", R3: "reference" }) && r.page.bridge && r.page.bridge.kind === "delta" && r.page.bridge.built === 2 && r.page.bridge.calls >= 2 * 3 * 157 * 2, `R1 ${r.page.models && r.page.models.R1}, D ${r.page.models && r.page.models.D}, R3 ${r.page.models && r.page.models.R3}; ${JSON.stringify(r.page.bridge)}`],
    ["LIVENESS at the registered size: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too", r.page.live.loom >= 10 && r.page.live.pass >= 10, `loom ${r.page.live.loom}, recede ${r.page.live.recede}, pass ${r.page.live.pass}`],
];

// ============================================================================================================================================
sec("11. A SMALL REAL RUN of the command (cube 32, 12 frames, 2 warm-up frames: a try-out, NOT the registered experiment)");
try {
    const browserWhy = H.webgpuSkipReason();
    if (browserWhy) say(`no browser with WebGPU here (${browserWhy}): the real run is skipped`);
    else {
        const t0 = performance.now(), p = run(["--size", "32", "--frames", "12", "--warmup", "2"]), secs = (performance.now() - t0) / 1000;
        ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        const jl = String(p.stdout).split("\n").find((l) => l.startsWith("DELTACHAIN_JSON ")), j = jl ? JSON.parse(jl.slice(16)) : null;
        ok("it printed one DELTACHAIN_JSON line, and it parses", !!j && String(p.stdout).split("\n").filter((l) => l.startsWith("DELTACHAIN_JSON ")).length === 1);
        ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 12 frames a flight/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("DELTACHAIN_JSON")).every((l) => l.startsWith("  ----  ")));
        if (j) {
            ok("it ran the engine's own page on a named adapter, at cube 32, with 757 cells and 12 frames a flight", typeof j.adapter === "string" && j.adapter.length > 0 && typeof j.software === "boolean" && j.size === 32 && j.page.n === 757 && eq(j.page.frames, { loom: 12, recede: 12, pass: 12 }), `${j.adapter}, software ${j.software}`);
            ok("THE FAST MODEL AND THE DELTA BRIDGE REALLY RAN IN THE PAGE: the three runs used the reference, createFastModel, the reference; the D run's bridge is the delta, 2 built, and it served frames", eq(j.page.models, { R1: "reference", D: "createFastModel", R3: "reference" }) && j.page.bridge && j.page.bridge.kind === "delta" && j.page.bridge.built === 2 && j.page.bridge.calls >= 2 * 3 * 12 * 2, JSON.stringify(j.page.models) + " " + JSON.stringify(j.page.bridge));
            ok("no page error, no values in the record, and hearing is off on this software launch", eq(j.pageErrors, []) && !("values" in j.page) && j.hear === false);
            ok("every run has its clocks: 36 lone frames a variant and 33 timed pipelined steps (the last frame of a flight is not timed), in the D run and in each reference run", [j.page, j.page.ref.R1, j.page.ref.R3].every((q) => VS.every((v) => q.variants[v].lone.links.whole.n === 36 && q.variants[v].pipe.steps.n === 33 && q.variants[v].lone.links.gpu.min > 0)));
            ok("LIVENESS: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too (a chain that hands back the same words every frame cannot pass)", j.page.live.loom >= 10 && j.page.live.pass >= 10, `loom ${j.page.live.loom}, recede ${j.page.live.recede}, pass ${j.page.live.pass} of 757`);
            ok("the key path was read for every variant and flight, and the values' error has its 12 x 3 x 757 values", VS.every((v) => KS.every((k) => j.key[v][k] && j.key[v][k].frames === 12)) && j.err.n === 3 * 12 * 757);
            ok("the three runs ran the same 12 flights of 2 variants x 2 passes: 12 readings compared against each reference", j.page.vs.nAct.R1.compared === 12 && j.page.vs.nAct.R3.compared === 12 && j.page.vs.refs.compared === 12 && j.page.vs.values.R1.frames === 36);
            const nMax = Math.max(...KS.flatMap((k) => VS.flatMap((v) => j.page.variants[v].lone.flights[k].nAct)));
            say(`N_act over the try-out's flights: 0 to ${nMax}${nMax === 0 ? " -- the model is SILENT over rows 0 to 11 (the loom fires from about row 150), so D1 here compares series that are all zero: a wrong bridge cannot turn D1 red in the try-out. What shows D1 can see one is the pure half's stale-bridge control (rows 140 to 155) and the registered run's 157 frames" : ""}`);
            const rows = CD.deltaRows(j);
            ok("D4 to D7 read NOT READ on a software adapter (or are graded on a hardware one), and D1 to D3 are graded true or false", j.software === false || (rows.slice(0, 3).every((x) => typeof x.held === "boolean") && rows.slice(3).every((x) => x.held === null)));
            ok("THE EQUALITY ROWS HOLD in the try-out: D1 (the D run's readings equal both references' in the page) and D2 (the node's re-run through the reference equals the page's, and the card's values equal R1's)", rows.filter((x) => ["D1", "D2"].includes(x.id)).every((x) => x.held === true), rows.filter((x) => ["D1", "D2"].includes(x.id)).map((x) => `${x.id} ${x.held}`).join(", "));
            say("the try-out's own D1 to D3 lines (a shortened run; D3 is a timing row and is SAID here, not asserted; register 52 grades D rows once, on the rig's run of the registered experiment):");
            for (const l of String(p.stdout).split("\n")) if (/FORECAST D[1-3]:/.test(l)) console.log(l);
        }
        const p2 = run(["--eyemap", "m.json"]);
        ok("the real command refuses --eyemap by name and exits 2", p2.status === 2 && /--eyemap is not taken/.test(p2.stderr));
        const p3 = run(["--size", "3"]);
        ok("the real command refuses a bad size and exits 2", p3.status === 2 && /--size 3/.test(p3.stderr));
    }
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("12. THE REGISTERED EXPERIMENT (cube 256, 157 frames a flight, three chain runs), on a HARDWARE adapter only, printed (a software adapter's read is the command's own run, committed unread)");
let regSecs = 0;
try {
    const why = H.webgpuSkipReason();
    if (why) say(`no browser with WebGPU here (${why}): the registered run is not made by this gate`);
    else {
        const g = await registeredOnHardware((o) => X.runChainDelta(o));
        if (!g.made) say(`${g.why}: the registered run is not made by this gate (the command's own run is node tools/ship/flyChainDelta.mjs)`);
        else {
            regSecs = g.secs; const r = g.r;
            for (const [name, cond, detail] of hardwareRows(r)) ok(name, cond, detail);
            say(`the registered experiment, launched with the harness's hardware arguments (hearing on), ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts D1 to D7 of section 52 of brain/FLY_ENGINE_VIEW_WIP.md:`);
            for (const l of CD.formatDelta(r)) console.log(l);
            ok("the registered forecasts were graded and printed (a verdict is not asserted)", CD.deltaRows(r).every((x) => typeof x.held === "boolean"));
            console.log("DELTACHAIN_JSON " + JSON.stringify(r));
        }
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13. THE GATE'S OWN COST (said, not graded)");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`${CD.clockLine(secs)}${regSecs > 0 ? ` (of which the registered hardware run of section 12: ${regSecs.toFixed(1)} s)` : ""} (the section 13 line is the last the gate prints before its verdict)`);
    ok("the gate's clock is a number (it is not graded)", Number.isFinite(secs) && secs > 0);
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
