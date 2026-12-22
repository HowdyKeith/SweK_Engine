// WebGLEngine/tools/ship/flyChainRun-selfcheck.mjs -- UNNUMBERED. THE REAL HALF of tools/ship/flyChain-selfcheck.mjs (round 51, brain/FLY_ENGINE_VIEW_WIP.md section 51): the sections that launch a browser page or make the registered measurement, moved here word for word, so that the pure half can be timed by the sweep.
// COST: this gate takes about 32 s on this box, more on the rig, most of it the registered run, so the sweep kills it at its cap and the rotation leaves it out as a killed gate. That is meant: it is the part a peer job asks for.
//
// WHAT IT CHECKS: old sections 13 (the try-out), 13b (the registered experiment, on a hardware adapter only) and 14 (the clock row, forecast C15) of flyChain-selfcheck.mjs, unchanged. Graded rows of the registered round 47 (C1 to C15) are printed, never asserted; the clock row keeps the threshold registered there and is graded on THIS gate's whole clock, the one that carries the measurement.
// A peer job names one `*-selfcheck.mjs` file and cannot pass an argument, so the rig is asked for the registered measurement by asking for THIS gate. Nothing here asserts on time.
// SABOTAGE LOG (register section 51): the module and the command are swept in flyChain-selfcheck.mjs's header, which says that G1 S41 RN5 RN8 are killed only here and that all of them are red by name against this gate; the rows of 13b are not swept (the sweep's workers have no committed reading).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChain.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point. A command that ran on import would start a real page (minutes) from inside this gate, so the check reads the text first and says so by name (sweep M45).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyChain.mjs");
const C = await import("../../brain/flyChain.mjs");
const H = await import("./webgpuHarness.mjs");
// v4950 -- the section clocks this gate prints are kept in gate-reports/ (SWEK_GATE_REPORT=1 writes; a peer job does not), because gateReport-selfcheck holds that no gate written since v4399 argues in numbers and emits nothing.
const REPORT = gateReport("tools/ship/flyChainRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);


// (the two helpers of the hardware section, copied word for word from flyChain-selfcheck.mjs, whose scripted section drives them)
const registeredOnHardware = async (runChain) => {
    const probe = await runChain({ size: 32, frames: 4, warmup: 1, hardware: true });
    if (probe.skipped || probe.failed) return { made: false, why: `no hardware launch here (${probe.reason})` };
    if (probe.software !== false) return { made: false, why: `the hardware launch ran on a SOFTWARE adapter (${probe.adapter})` };
    const t0 = performance.now(), r = await runChain({ size: C.CHAIN_REGISTERED.size, frames: X.FLIGHT_FRAMES, warmup: C.CHAIN_REGISTERED.warmup, hardware: true });
    return { made: true, r, secs: (performance.now() - t0) / 1000 };
};
// The rows of section 13b as data, so a scripted record can drive them here: [name, condition, detail], for a registered run's record r and the seconds it took.
const hardwareRows = (r, regSecs) => [
    ["the registered run ran on a named hardware adapter: cube 256, 757 cells, 157 frames a flight, no shortening, no page error", r.skipped === false && r.failed === false && r.software === false && typeof r.adapter === "string" && r.adapter.length > 0 && r.size === 256 && r.page.n === 757 && eq(r.page.frames, { loom: 157, recede: 157, pass: 157 }) && r.shortened === false && eq(r.pageErrors, []), `${r.adapter}; hearing ${r.hear ? "on" : "off"}; ${regSecs.toFixed(1)} s`],
    ["LIVENESS at the registered size: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too", r.page.live.loom >= 10 && r.page.live.pass >= 10, `loom ${r.page.live.loom}, recede ${r.page.live.recede}, pass ${r.page.live.pass}`],
];

// ============================================================================================================================================
sec("13. A SMALL REAL RUN of the command (cube 32, 12 frames, 2 warm-up frames: a try-out, NOT the registered experiment)");
try {
    const browserWhy = H.webgpuSkipReason();
    if (browserWhy) say(`no browser with WebGPU here (${browserWhy}): the real run is skipped`);
    else {
        const t0 = performance.now(), p = run(["--size", "32", "--frames", "12", "--warmup", "2"]), secs = (performance.now() - t0) / 1000;
        ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        const jl = String(p.stdout).split("\n").find((l) => l.startsWith("CHAIN_JSON ")), j = jl ? JSON.parse(jl.slice(11)) : null;
        ok("it printed one CHAIN_JSON line, and it parses", !!j);
        ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 12 frames a flight/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("CHAIN_JSON")).every((l) => l.startsWith("  ----  ")));
        if (j) {
            ok("it ran the engine's own page on a named adapter, at cube 32, with 757 cells and 12 frames a flight", typeof j.adapter === "string" && j.adapter.length > 0 && typeof j.software === "boolean" && j.size === 32 && j.page.n === 757 && eq(j.page.frames, { loom: 12, recede: 12, pass: 12 }), `${j.adapter}, software ${j.software}`);
            ok("no page error, no values in the record, and hearing is off on this software launch", eq(j.pageErrors, []) && !("values" in j.page) && j.hear === false);
            ok("every pass has its clocks: 36 lone frames a variant and 33 timed pipelined steps (the last frame of a flight is not timed)", ["mosaic", "smooth"].every((v) => j.page.variants[v].lone.links.whole.n === 36 && j.page.variants[v].pipe.steps.n === 33 && j.page.variants[v].lone.links.gpu.min > 0));
            ok("LIVENESS: the LOOM's last frame's values differ from its first's in at least 10 cells, and PASS's too (a chain that hands back the same words every frame cannot pass)", j.page.live.loom >= 10 && j.page.live.pass >= 10, `loom ${j.page.live.loom}, recede ${j.page.live.recede}, pass ${j.page.live.pass} of 757`);
            ok("the key path was read for every variant and flight, and the values' error has its 12 x 3 x 757 values", ["mosaic", "smooth"].every((v) => ["loom", "recede", "pass"].every((k) => j.key[v][k] && j.key[v][k].frames === 12)) && j.err.n === 3 * 12 * 757);
            ok("C7 to C14 read NOT READ on a software adapter, and C1 to C6 are graded true or false (their verdicts are printed, not asserted)", j.software === false || (() => { const rows = C.forecastRows(j); return rows.slice(0, 6).every((x) => typeof x.held === "boolean") && rows.slice(6).every((x) => x.held === null); })());
            say("the try-out's own C5 and C6 lines (a shortened run; read once here, said in the register's 47.1):");
            for (const l of String(p.stdout).split("\n")) if (/FORECAST C[56]:/.test(l)) console.log(l);
        }
        const p2 = run(["--eyemap", "m.json"]);
        ok("the real command refuses --eyemap by name and exits 2", p2.status === 2 && /--eyemap is not taken in this round/.test(p2.stderr));
        const p3 = run(["--size", "3"]);
        ok("the real command refuses a bad size and exits 2", p3.status === 2 && /--size 3/.test(p3.stderr));
    }
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13b. THE REGISTERED EXPERIMENT (cube 256, 157 frames a flight, four passes), on a HARDWARE adapter only, printed (a software adapter's registered read is the command's own run, committed unread)");
let regSecs = 0;
try {
    const why13b = H.webgpuSkipReason();
    if (why13b) say(`no browser with WebGPU here (${why13b}): the registered run is not made by this gate`);
    else {
        const g = await registeredOnHardware((o) => X.runChain(o));
        if (!g.made) say(`${g.why}: the registered run is not made by this gate (its software read is the command's own run, node tools/ship/flyChain.mjs)`);
        else {
            regSecs = g.secs; const r = g.r;
            for (const [name, cond, detail] of hardwareRows(r, regSecs)) ok(name, cond, detail);
            say(`the registered experiment, launched with the harness's hardware arguments (hearing on), ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 47 of brain/FLY_ENGINE_VIEW_WIP.md:`);
            for (const l of C.formatReport(r)) console.log(l);
            ok("the registered forecasts were graded and printed (a verdict is not asserted)", C.forecastRows(r).every((x) => typeof x.held === "boolean"));
            console.log("CHAIN_JSON " + JSON.stringify(r));
        }
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = C.gateRow(secs);
    say(`forecast C15: ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered hardware run of 13b: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 14 line is the last the gate prints before its verdict)`);
    ok("C15 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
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
