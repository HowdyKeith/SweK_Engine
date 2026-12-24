// WebGLEngine/tools/ship/glTimerCheck-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/glTimerCheck-selfcheck.mjs      (about a minute: the page at two loop counts, three ways each, on SwiftShader, small)
//
// THE WEBGL2 TIMER CHECK, HELD (tools/glTimerCheck.mjs and gl-timer-check.html; Keith, 2026-12-01). What the timer reads can only be judged on the rig's card; held
// here is that the check measures what it says:
//   1  THE VERDICT   verdictOf: the raw query right only within a factor of 2 of the CPU's stopwatch at EVERY n, and growing with the work; the frame interval NOT used
//                    (2026-12-01: on the Intel box it stayed at 60 Hz while a pass took 600 ms); the auto timer
//                    agreeing only within 1.5 of the raw at every n; what it says in each case
//   2  THE PAGE      each mode times the pass ITS way, in its own load: raw has its own query and no auto timer; auto has render/gpuTimerAuto.js with the pass named;
//                    cpu no query, a stopwatch that empties the queue with a read-back and draws nothing between samples; every mode reports the frame interval;
//                    the pass's cost grows with n (the CPU's stopwatch, 4 against 64 steps)
//   3  THE TOOL      on a software renderer it refuses without --allow-software (nothing written) and with it writes a report that says SOFTWARE first
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "../glTimerCheck.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("glTimerCheck-selfcheck -- is the WebGL2 timer right on this card\n");

console.log("1. THE VERDICT");
await section(async () => {
    const rows = (raw, auto, cpu, frame) => [4, 64].flatMap((n, i) => [{ n, mode: "raw", passMs: raw[i], frameMs: frame[i] }, { n, mode: "auto", passMs: auto[i], frameMs: frame[i] }, { n, mode: "cpu", cpuMs: cpu[i], frameMs: frame[i] }]);
    const good = G.verdictOf(rows([1, 10], [1.2, 11], [1.5, 12], [16.7, 16.7])), autoOff = G.verdictOf(rows([1, 10], [3, 30], [1.5, 12], [16.7, 40]));
    const overFrame = G.verdictOf(rows([1, 30], [1, 30], [1.5, 20], [16.7, 16.7])), farFromCpu = G.verdictOf(rows([1, 10], [1, 10], [1.5, 25], [16.7, 40])), oneN = G.verdictOf(rows([1, 1], [1, 1], [1, 1], [16.7, 16.7]).slice(0, 3));
    const flat = G.verdictOf(rows([5, 5.5], [5, 5.5], [5, 5.5], [16.7, 16.7])), shrinks = G.verdictOf(rows([10, 8], [10, 8], [10, 8], [16.7, 16.7]));
    ok("!! RIGHT AND AGREEING: the raw query near the stopwatch and under the frame at every n, the auto timer near the raw", good.rawRight && good.autoAgrees && /IS RIGHT/.test(good.says) && !/NOT/.test(good.says));
    ok("!! THE AUTO TIMER OFF (3x the raw): the raw right, the fault named as render/gpuTimerAuto.js's", autoOff.rawRight && !autoOff.autoAgrees && /gpuTimerAuto/.test(autoOff.says));
    ok("!! THE RAW QUERY WRONG when it reads more than twice the stopwatch's or under half of it, at ANY n; NOT when it reads more than the frame (the frame is no reference: the Intel box)", overFrame.rawRight && !farFromCpu.rawRight && /NOT RIGHT/.test(farFromCpu.says) && !oneN.rawRight && oneN.per.length === 1,   /* one n alone says nothing (2026-12-01) */ JSON.stringify(farFromCpu.per.map((p) => p.rawRight)));
    // (2026-12-01, the Intel box's second run) an n whose stopwatch could not be read (the page got no WebGL2 after a reset) is NOT MEASURED, not wrong; with fewer
    // than two measured, nothing is said
    const three = [4, 64, 1024].flatMap((n, i) => [{ n, mode: "raw", passMs: [1, 10, 160][i] }, { n, mode: "auto", passMs: [1, 10, 150][i] }, { n, mode: "cpu", cpuMs: [1.5, 12, null][i], error: i === 2 ? "no WebGL2" : null }]);
    const skip = G.verdictOf(three), lone = G.verdictOf(three.filter((r) => r.n !== 64));
    ok("!! AN n NOT MEASURED IS LEFT OUT, NOT COUNTED WRONG (and named); FEWER THAN TWO MEASURED: NOT RIGHT, and said so", skip.rawRight && JSON.stringify(skip.unmeasured) === "[1024]" && /not measured: n 1024/.test(skip.says) && !lone.rawRight && /FEWER THAN TWO/.test(lone.says) && JSON.stringify(G.parse([]).n) === "[64,256,1024]", skip.says);
    ok("!! AND WRONG WHEN IT DOES NOT GROW WITH THE WORK (16x the steps: flat, or shrinking), even beside a stopwatch that reads the same", !flat.rawRight && !flat.grows && !shrinks.rawRight && good.grows);
});

console.log("2. THE PAGE AND 3. THE TOOL (SwiftShader)");
await section(async () => {
    const env = process.env.SWEK_LAUNCH_ARGS; process.env.SWEK_LAUNCH_ARGS = "--use-angle=swiftshader --enable-unsafe-swiftshader --enable-webgl-developer-extensions";   // 2026-12-22: Chromium 158 offers EXT_disjoint_timer_query_webgl2 on SwiftShader only with --enable-webgl-developer-extensions (153 offered it without), so every timed row here read no time at all.
    const out = path.join(os.tmpdir(), `glTimerCheck-selfcheck-${process.pid}.json`), quiet = { log: () => {} };
    try {
        const refused = await G.run(["--n", "4", "--seconds", "0.6", "--size", "320x200", "--out", out], quiet);
        ok("!! WITHOUT --allow-software A SOFTWARE RUN IS REFUSED AND WRITES NOTHING", refused.code === 2 && refused.written === null && !fs.existsSync(out) && refused.report.software === true, `code ${refused.code}`);
        const r = await G.run(["--n", "4,64", "--seconds", "1.2", "--size", "320x200", "--allow-software", "--out", out], quiet), rep = JSON.parse(fs.readFileSync(out, "utf8")); fs.unlinkSync(out);
        const at = (n, m) => rep.rows.find((x) => x.n === n && x.mode === m);
        ok("!! EACH MODE TIMES THE PASS ITS WAY: raw and auto a pass time, cpu a stopwatch time and no pass time; every mode a frame interval; no errors; the report SOFTWARE first",
            r.code === 0 && rep.rows.length === 6 && [4, 64].every((n) => at(n, "raw").passMs > 0 && at(n, "auto").passMs > 0 && at(n, "cpu").cpuMs > 0 && at(n, "cpu").passMs === null && at(n, "raw").cpuMs === null && G.MODES.every((m) => at(n, m).frameMs > 0 && !at(n, m).error)) && /SOFTWARE/.test(G.tableLines(rep)[0]),
            rep.rows.map((x) => `${x.n}/${x.mode} ${x.passMs?.toFixed?.(2) ?? "-"} ${x.cpuMs?.toFixed?.(2) ?? "-"}`).join(", "));
        ok("!! THE PASS'S COST GROWS WITH n: the CPU's stopwatch at 64 steps over twice what it is at 4", at(64, "cpu").cpuMs > 2 * at(4, "cpu").cpuMs, `${at(4, "cpu").cpuMs.toFixed(2)} -> ${at(64, "cpu").cpuMs.toFixed(2)} ms`);
        const src = fs.readFileSync(path.join(ENG, "gl-timer-check.html"), "utf8");
        ok("!! THE STOPWATCH EMPTIES THE QUEUE WITH A READ-BACK (not gl.finish), AND DRAWS NOTHING BETWEEN ITS SAMPLES", /gl\.readPixels\(0, 0, 1, 1, gl\.RGBA, gl\.UNSIGNED_BYTE, px\); const t0 = performance\.now\(\); draw\(\); gl\.readPixels/.test(src) && /else if \(state\.frames < 5\) draw\(\);/.test(src) && !/gl\.finish\(\);/.test(src));
        ok("!! THE AUTO TIMER IS LOADED ONLY IN AUTO MODE, so no two queries collide (the raw mode's is the page's only one)", /get\("mode"\) === "auto"\) document\.write\('<script src="render\/gpuTimerAuto\.js">/.test(src) && /MODE === "raw" \? gl\.getExtension\("EXT_disjoint_timer_query_webgl2"\)/.test(src));
    } finally { if (env === undefined) delete process.env.SWEK_LAUNCH_ARGS; else process.env.SWEK_LAUNCH_ARGS = env; if (fs.existsSync(out)) fs.unlinkSync(out); }
});
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-01): 6 mutants, all RED at first:
//   - the verdict ignoring the frame;
//   - one n enough for "right";
//   - the auto timer agreeing at any factor;
//   - a software run not refused;
//   - the stopwatch without the read-back;
//   - the auto timer loaded in every mode.
// SABOTAGE LOG (2026-12-01, the fix after the Intel box's run): 3 mutants, all RED:
//   - the verdict without "grows with the work";
//   - the stopwatch on gl.finish again;
//   - drawing between the stopwatch's samples.
// SABOTAGE LOG (2026-12-01, an n not measured): 2 mutants, both RED:
//   - an n not measured counted (the stopwatch missing made it wrong again);
//   - one measured n enough.
