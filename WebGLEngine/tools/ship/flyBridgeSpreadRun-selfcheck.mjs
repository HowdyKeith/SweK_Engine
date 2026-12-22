// WebGLEngine/tools/ship/flyBridgeSpreadRun-selfcheck.mjs -- UNNUMBERED. THE REAL HALF of tools/ship/flyBridgeSpread-selfcheck.mjs (round B, brain/FLY_ENGINE_VIEW_WIP.md section 52 part B, committed at 1cd90f557 before any code): the sections
// that start real node processes, so that the pure half can be timed by the sweep. Modelled on tools/ship/flyChainDeltaRun-selfcheck.mjs.
// COST: about 15 s for the try-out and, on the rig, the registered run: 8 fresh processes of about 5 s each after one key path of about 14 s, so a minute or two in all (register 52's S5 grades this gate's whole clock at 150 s on the rig).
// The sweep kills it at its cap and the rotation leaves it out as a killed gate. That is meant: it is the part a peer job asks for.
//
// WHAT IT CHECKS: section 11, a SMALL real run of the command (2 fresh processes, 8 frames, 1 pass: a try-out, NOT the registered experiment); section 12, the registered experiment (8 processes, 157 frames, 3 passes), made on the RIG
// (platform win32) only, because register 52 grades the timing rows once, there (anywhere else the gate says so and makes no registered run; a read on another box is the command's own run and is described, not scored); section 13, this gate's
// own clock, row S5, graded on the rig and printed elsewhere. Rows S1 to S4 are PRINTED, never asserted. A peer job names one `*-selfcheck.mjs` file and cannot pass an argument, so the rig is asked for the registered measurement by asking for
// THIS gate. Nothing here asserts on time.
// SABOTAGE LOG: the module and the command are swept in flyBridgeSpread-selfcheck.mjs's header; the rows here that start real processes are swept below, each after it was run.
// SABOTAGE LOG OF THE TRY-OUT'S ROWS (4 sabotages, each run against this gate, restored md5-identical, logged after it was run): Q1 the command does not say it is shortened [2 red]; Q2 the first process cannot start [4]; Q3 the order does not rotate [1]; Q4 a copy is timed
// over one frame fewer [1]. Q1's first version left the flag true by operator precedence and went 0 red; it was rewritten (`shortened: false`) and went red.
// I RAN THIS GATE ONCE BEFORE THE REGISTERED READ, as a try-out only (2 processes, 8 frames, 1 pass, linux): S1 to S3 read HELD there (reference 0.8 ms, tuned 1.2 x, delta 0.4 x). That is a shortened run, said here before anything else is read, and it moves no bound.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyBridgeSpread.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start real processes from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const BS = await import("../../brain/flyBridgeSpread.mjs");
// the section clocks this gate prints are kept in gate-reports/ (SWEK_GATE_REPORT=1 writes; a peer job does not), because gateReport-selfcheck holds that no gate written since v4399 argues in numbers and emits nothing.
const REPORT = gateReport("tools/ship/flyBridgeSpreadRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const KINDS = ["reference", "tuned", "delta"];
const jsonOf = (p) => { const l = String(p.stdout).split("\n").filter((x) => x.startsWith("SPREAD_JSON ")); return l.length === 1 ? JSON.parse(l[0].slice(12)) : null; };

// ============================================================================================================================================
sec("11. A SMALL REAL RUN of the command (2 fresh processes, 8 frames, 1 pass: a try-out, NOT the registered experiment)");
try {
    const t0 = performance.now(), p = run(["--processes", "2", "--frames", "8", "--passes", "1"]), secs = (performance.now() - t0) / 1000, j = jsonOf(p);
    ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
    ok("it printed one SPREAD_JSON line, and it parses", !!j);
    ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 2 of 2 processes, 8 frames, 1 passes/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("SPREAD_JSON")).every((l) => l.startsWith("  ----  ")));
    if (j) {
        ok("two FRESH processes ran one after another: indices 0 and 1, in the rotated orders (reference first, then tuned first), each copy timed over 8 frames x 1 pass = 8 calls, with a finite positive median and a finite calibration before and after", j.processes.length === 2 && eq(j.processes.map((x) => x.index), [0, 1]) && eq(j.processes.map((x) => x.order[0]), ["reference", "tuned"]) && j.processes.every((x) => KINDS.every((k) => x.kinds[k].n === 8 && x.kinds[k].median > 0 && Number.isFinite(x.kinds[k].median)) && x.calibration.before > 0 && x.calibration.after > 0), j.processes.map((x) => `process ${x.index}: reference ${x.kinds.reference.median.toFixed(3)}, tuned ${x.kinds.tuned.median.toFixed(3)}, delta ${x.kinds.delta.median.toFixed(3)} ms`).join("; "));
        ok("the record names the platform and node, the frames and passes, and says it is shortened and not failed", j.platform === process.platform && j.nodeVersion === process.version && j.frames === 8 && j.passes === 1 && j.shortened === true && j.failed === false && j.why === null);
        const rows = BS.spreadRows(j), held = (id) => rows.find((x) => x.id === id).held;
        ok("rows S1 to S4 were graded true or false, S4 NOT READ exactly where S1 held (a verdict is not asserted)", eq(rows.map((x) => x.id), ["S1", "S2", "S3", "S4"]) && ["S1", "S2", "S3"].every((id) => typeof held(id) === "boolean") && (held("S1") === true ? held("S4") === null : typeof held("S4") === "boolean"), rows.map((x) => x.id + ":" + x.held).join(" "));
        say("the try-out's own S1 to S4 lines (2 processes, 8 frames: SAID here, not scored; register 52 grades S rows once, on the rig's run of the registered experiment):");
        for (const l of String(p.stdout).split("\n")) if (/FORECAST S[1-4]:/.test(l)) console.log(l);
    }
    const p2 = run(["--eyemap", "m.json"]);
    ok("the real command refuses --eyemap by name and exits 2 without starting a child", p2.status === 2 && /--eyemap is not taken/.test(p2.stderr) && !/SPREADCHILD/.test(p2.stdout));
    const p3 = run(["--processes", "1"]);
    ok("the real command refuses one process and exits 2", p3.status === 2 && /--processes 1/.test(p3.stderr));
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("12. THE REGISTERED EXPERIMENT (8 fresh processes, 157 frames, 3 passes a copy), on the RIG (win32) only, printed (any other box's read is the command's own run, described and not scored)");
let regSecs = 0;
try {
    if (process.platform !== "win32") say(`this is ${process.platform}, not the rig (win32): the registered run is not made by this gate (the command's own run is node tools/ship/flyBridgeSpread.mjs; register 52 grades S1 to S4 once, on the rig)`);
    else {
        const t0 = performance.now(), p = run([]), j = jsonOf(p); regSecs = (performance.now() - t0) / 1000;
        ok("the registered run ran to the end (exit 0) with nothing on stderr, and was not shortened", p.status === 0 && p.stderr === "" && !!j && j.shortened === false && !/SHORTENED/.test(p.stdout), `${regSecs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        ok("8 fresh processes, 157 frames, 3 passes a copy (471 calls each), the platform win32, every copy with a finite positive median", !!j && j.platform === "win32" && j.processes.length === 8 && j.frames === 157 && j.passes === 3 && j.processes.every((x) => KINDS.every((k) => x.kinds[k].n === 471 && x.kinds[k].median > 0)) && eq(j.processes.map((x) => x.index), [0, 1, 2, 3, 4, 5, 6, 7]));
        say(`the registered experiment, ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts S1 to S4 of section 52 of brain/FLY_ENGINE_VIEW_WIP.md:`);
        for (const l of String(p.stdout).split("\n")) if (l.startsWith("  ----  ") || l.startsWith("SPREAD_JSON ")) console.log(l);
        ok("the registered forecasts were graded and printed (a verdict is not asserted)", !!j && BS.spreadRows(j).every((x) => x.held === true || x.held === false || x.held === null));
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13. THE GATE'S OWN CLOCK (row S5)");
{
    const secs = (performance.now() - T_START) / 1000, row = BS.gateRow(secs, process.platform);
    say(`forecast S5: ${row.held === null ? "NOT READ" : row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered run of section 12: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 13 line is the last the gate prints before its verdict)`);
    ok("S5 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0 && (row.held === true || row.held === false || row.held === null));
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]],
        "taken on the box the report was taken on; the registered run is made only on the rig (win32), so any other box leaves it out");
    if (!(regSecs > 0)) REPORT.skip("the registered run", "not made on the box this report was taken on (not the rig)");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
