// WebGLEngine/tools/ship/flyBridgeColdRun-selfcheck.mjs -- UNNUMBERED. THE REAL HALF of tools/ship/flyBridgeCold-selfcheck.mjs (round H, brain/FLY_ENGINE_VIEW_WIP.md section 53, committed at c547c7020 before any code): the sections
// that start real node processes, so that the pure half can be timed by the sweep. Modelled on tools/ship/flyBridgeSpreadRun-selfcheck.mjs.
// COST: about 30 s for the try-out and, on the rig, the registered run: 6 conditions of 3 fresh processes each (18 processes, the one under --jitless slow), after one key path, so a few minutes in all (register 53's H8 grades this gate's whole clock at 240 s on the rig).
// The sweep kills it at its cap and the rotation leaves it out as a killed gate. That is meant: it is the part a peer job asks for.
//
// WHAT IT CHECKS: section 11, a SMALL real run of the command (conditions C0, C2 and C4, 1 fresh process each, 8 frames, 1 pass: a try-out, NOT the registered experiment); section 12, the registered experiment (6 conditions, 3 processes, 60 frames, 2 passes), made on the
// RIG (platform win32) only, because register 53 grades its rows once, there (anywhere else the gate says so and makes no registered run; a read on another box is the command's own run and is described, not scored); section 13, this gate's own clock, row H8,
// graded on the rig and printed elsewhere. Rows H1 to H7 are PRINTED, never asserted (the try-out asserts only the mechanical row H2: the flags each child reports are the flags its condition names). A peer job names one `*-selfcheck.mjs` file and cannot pass an
// argument, so the rig is asked for the registered measurement by asking for THIS gate. Nothing here asserts on time.
// SABOTAGE LOG: the module and the command are swept in flyBridgeCold-selfcheck.mjs's header; the rows here that start real processes are swept below, each after it was run (15 sabotages, each run against this gate, restored md5-identical):
//   Q1 the command does not say it is shortened [1 red]; Q2 the first child cannot start [4]; Q3 the flags are not given to the child [2]; Q4 C4 starts one sibling fewer [1]; Q5 the siblings are never stopped [1, and it left 4 spinning processes behind, which the sweep script
//   killed by their pids]; Q6 --eyemap accepted [1]; Q7 --frames 1 accepted [1]; Q8 the command runs on import [1]; Q9 no COLD_JSON line [2]; Q10 the child reports no flags [2]; Q11 an unknown condition accepted [1]; Q12 H2 never held [1]; Q13 the conditions run in
//   another order [2]; Q14 the child's node version not reported [1]; Q15 the shortened record says not shortened [2]: ALL RED BY NAME. Q15's first version was `false && ...` and went 0 red because `||` bound the later terms and the record stayed shortened (a sabotage
//   that did not reach the guarded value, not a gate gap); it was rewritten to `shortened: false,` and went red.
//   NOT SWEPT, and said so: section 12 (the registered run, win32 only) and the H8 row: they do not run on linux. Their code path was smoke-run ONCE on this box on a temporary copy of this gate with the platform test removed and the run shortened to 1 process,
//   8 frames, 1 pass over all six conditions, with every line of the report hidden; the two rows that assert the registered size and the unshortened flag went red BY DESIGN (that run was shortened), the rest passed and the section ran to its end. That copy was deleted.
// I RAN THE COMMAND ONCE BEFORE THE REGISTERED READ, as a try-out only (conditions C0 and C2, 1 process, 8 frames, linux, a box saturated by another job), and SAW: C0 reference 0.862 ms, tuned over reference 0.95, delta over reference 0.45; C2 (--no-opt) reference
// 11.8 ms, tuned over reference 0.99, delta over reference 0.07. That is a shortened run on a loaded box, said here before any registered row is read, and it moves no bound.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyBridgeCold.mjs");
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
const BC = await import("../../brain/flyBridgeCold.mjs");
// the section clocks this gate prints are kept in gate-reports/ (SWEK_GATE_REPORT=1 writes; a peer job does not), because gateReport-selfcheck holds that no gate written since v4399 argues in numbers and emits nothing.
const REPORT = gateReport("tools/ship/flyBridgeColdRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const KINDS = ["reference", "tuned", "delta"];
const jsonOf = (p) => { const l = String(p.stdout).split("\n").filter((x) => x.startsWith("COLD_JSON ")); return l.length === 1 ? JSON.parse(l[0].slice(10)) : null; };
// the busy siblings the command starts are `node -e "for(;;){}"`; on linux they can be counted, so that a try-out that leaves one running is a red.
const spinners = () => { if (process.platform !== "linux") return null; const p = spawnSync("ps", ["-eo", "args"], { encoding: "utf8" }); return p.status === 0 ? String(p.stdout).split("\n").filter((l) => /node -e for\(;;\)\{\}/.test(l)).length : null; };

// ============================================================================================================================================
sec("11. A SMALL REAL RUN of the command (conditions C0, C2 and C4, 1 fresh process each, 8 frames, 1 pass: a try-out, NOT the registered experiment)");
try {
    const spinBefore = spinners(), t0 = performance.now(), p = run(["--conditions", "C0,C2,C4", "--processes", "1", "--frames", "8", "--passes", "1"]), secs = (performance.now() - t0) / 1000, j = jsonOf(p), spinAfter = spinners();
    ok("the command ran to the end (exit 0) with nothing on stderr", p.status === 0 && p.stderr === "", `${secs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
    ok("it printed one COLD_JSON line, and it parses", !!j);
    ok("the report says it is shortened, and every report line carries the marker", /SHORTENED: 3 of 6 conditions, 1 processes each, 8 frames, 1 passes/.test(p.stdout) && String(p.stdout).split("\n").filter((l) => l && !l.startsWith("COLD_JSON")).every((l) => l.startsWith("  ----  ")));
    if (j) {
        ok("three conditions ran in the order named, one fresh process each, each copy timed over 8 frames x 1 pass = 8 calls, with a finite positive median", eq(j.groups.map((g) => g.id), ["C0", "C2", "C4"]) && j.groups.every((g) => g.processes.length === 1 && KINDS.every((k) => g.processes[0].kinds[k].n === 8 && g.processes[0].kinds[k].median > 0)));
        ok("each child reports the flags its condition names (C0 none, C2 --no-opt, C4 none), the node version of the parent, and the parent's platform", eq(j.groups.map((g) => g.processes[0].execArgv), [[], ["--no-opt"], []]) && j.groups.every((g) => g.processes[0].node === process.version) && j.platform === process.platform && j.nodeVersion === process.version);
        const c4 = j.groups[2], cores = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
        ok("C4 started one busy sibling per core and all were alive when the child finished; C0 and C2 started none", c4.siblings === cores && c4.processes[0].siblingsStarted === cores && c4.processes[0].siblingsAlive === cores && j.groups[0].siblings === 0 && j.groups[1].siblings === 0, `${c4.processes[0].siblingsAlive}/${c4.processes[0].siblingsStarted} of ${cores} cores`);
        ok("the record names the cores, the frames and passes, and says it is shortened and not failed", j.cores === cores && j.frames === 8 && j.passes === 1 && j.shortened === true && j.failed === false && j.why === null);
        const rows = BC.coldRows(j), held = (id) => rows.find((x) => x.id === id).held;
        ok("rows H1 to H7 were graded true, false or NOT READ, and the mechanical row H2 (the flags read back, the siblings alive) held (the timing rows are not asserted)", eq(rows.map((x) => x.id), ["H1", "H2", "H3", "H4", "H5", "H6", "H7"]) && rows.every((x) => x.held === true || x.held === false || x.held === null) && held("H2") === true, rows.map((x) => x.id + ":" + x.held).join(" "));
        say("the try-out's own H lines (conditions C0, C2, C4, 1 process, 8 frames: SAID here, not scored; register 53 grades its rows once, on the rig's run of the registered experiment):");
        for (const l of String(p.stdout).split("\n")) if (/FORECAST H[1-7]:|WORDS:/.test(l)) console.log(l);
    }
    if (spinBefore !== null) ok("no busy sibling is left running after the command ends", spinAfter === spinBefore, `${spinBefore} before, ${spinAfter} after`);
    else say(`this is ${process.platform}: the busy siblings are not counted by this gate (they are counted on linux only)`);
    const p2 = run(["--eyemap", "m.json"]);
    ok("the real command refuses --eyemap by name and exits 2 without starting a child", p2.status === 2 && /--eyemap is not taken/.test(p2.stderr) && !/COLDCHILD_JSON|COLD_JSON/.test(p2.stdout));
    const p3 = run(["--conditions", "C0,C9"]);
    ok("the real command refuses an unknown condition and exits 2 without starting a child", p3.status === 2 && /C9/.test(p3.stderr) && !/COLDCHILD_JSON|COLD_JSON/.test(p3.stdout));
    const p4 = run(["--frames", "1"]);
    ok("the real command refuses one frame and exits 2", p4.status === 2 && /--frames 1/.test(p4.stderr));
} catch (e) { ok("the small real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("12. THE REGISTERED EXPERIMENT (6 conditions, 3 fresh processes each, 60 frames, 2 passes a copy), on the RIG (win32) only, printed (any other box's read is the command's own run, described and not scored)");
let regSecs = 0;
try {
    if (process.platform !== "win32") say(`this is ${process.platform}, not the rig (win32): the registered run is not made by this gate (the command's own run is node tools/ship/flyBridgeCold.mjs; register 53 grades H1 to H7 once, on the rig)`);
    else {
        const t0 = performance.now(), p = run([]), j = jsonOf(p); regSecs = (performance.now() - t0) / 1000;
        ok("the registered run ran to the end (exit 0) with nothing on stderr, and was not shortened", p.status === 0 && p.stderr === "" && !!j && j.shortened === false && !/SHORTENED/.test(p.stdout), `${regSecs.toFixed(1)} s; ${String(p.stderr).slice(0, 200)}`);
        ok("6 conditions in the registered order, 3 fresh processes each, 60 frames, 2 passes a copy (120 calls each), the platform win32, every copy with a finite positive median", !!j && j.platform === "win32" && eq(j.groups.map((g) => g.id), BC.CONDITIONS.map((c) => c.id)) && j.frames === 60 && j.passes === 2 && j.groups.every((g) => g.processes.length === 3 && g.processes.every((x) => KINDS.every((k) => x.kinds[k].n === 120 && x.kinds[k].median > 0))));
        say(`the registered experiment, ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts H1 to H7 and the words of section 53 of brain/FLY_ENGINE_VIEW_WIP.md:`);
        for (const l of String(p.stdout).split("\n")) if (l.startsWith("  ----  ") || l.startsWith("COLD_JSON ")) console.log(l);
        ok("the registered forecasts were graded and printed (a verdict is not asserted)", !!j && BC.coldRows(j).every((x) => x.held === true || x.held === false || x.held === null));
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("13. THE GATE'S OWN CLOCK (row H8)");
{
    const secs = (performance.now() - T_START) / 1000, row = BC.gateRow(secs, process.platform);
    say(`forecast H8: ${row.held === null ? "NOT READ" : row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered run of section 12: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 13 line is the last the gate prints before its verdict)`);
    ok("H8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0 && (row.held === true || row.held === false || row.held === null));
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
