// WebGLEngine/tools/ship/flyEyeMitsubaFlight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyEyeMitsubaFlight-selfcheck.mjs
//
// THE GATE OF tools/ship/flyEyeMitsubaFlight.mjs and of tools/flyEyeMitsubaFlight.py (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 12, committed at 5524a0152 before any code; the forecasts M1 to M12 are there).
//   1  THE SPEC        flightSpec: 314 frames in the fly frame, each ball's place read back with the tree's OTHER module (F.dirOf) and by hand, the lamp, the colours, the speed option
//   2  THE FILE        writeFev1 / readFev1: the round trip, the quantisation, gzip without a clock, every refusal by name
//   3  THE GATHER      gatherDir on panoramas written here: the order of the frames, each cell's value, a missing file and a panorama of the wrong size refused by name, a handed-in eye
//   4  THE AGREEMENT   touchingCells at the edge of the cone (both sides of it), agreement on hand-made values (the median, the 95th percentile, the maximum, the free cells, the largest of all and where)
//   5  THE FORECASTS   mitsubaForecastRows at every boundary of M2 to M11, the n/a paths, formatReport
//   6  THE SHADE       M1: the committed table the Python wrote (brain/flyEyeViewMitsubaShadeTable.json) against the JavaScript shadeAt, and a read of the Python's own lines
//   7  THE COMMAND     --spec, --gather (a synthetic directory of 314 panoramas), --read refusals, every refusal by name and with exit 2
//   8  THE REAL READ   the committed file (brain/flyEyeViewMitsubaFlight.fev1.gz), read through the command: its header, the rendering it records, the key's own readings (pinned to register 11.1), and the forecasts M1 to M12 PRINTED
//
// WHAT IS ASSERTED AND WHAT IS PRINTED. Asserted: structure, the arithmetic of the agreement and of every forecast, the file's format, that the committed file is the one the tree's spec asks for (its sha-256), that the key is the one
// stage 3 read, that Mitsuba's ball is where the tree's arithmetic puts it. PRINTED, never asserted, with a freshly computed HELD or MISSED on every run: M1 to M12 (M1 and M12 are this gate's own; M2 to M11 are the command's).
//
// DISCIPLINE: the `----` lines carry the numbers. Until this gate was committed I read its PASS and FAIL rows only (`| grep -v '  ----  '`).
//
// SABOTAGE LOG (2026-12-13; 242 mutants of tools/ship/flyEyeMitsubaFlight.mjs and 24 of tools/flyEyeMitsubaFlight.py, one at a time in a scratch copy of the tree, two workers, each gate run stopped at its first red row, the file restored and its md5 checked after every one):
//   THE TOOL: the spec S1-S27 (the eye taken the wrong way, the pass before the loom, the index, the angle, the elevation, the ball's centre and the lamp without the eye taken off, the radius, the ambient, the sky's and the ball's luminance
//     from each other's colour or not scaled, each flight not given the speed, the speed written as 30, the default speed, the constants changed and unfrozen, a flag in the option spec), the file W1-W16 and R1-R16 (a frame of no cells,
//     ragged frames, a negative value, NaN, all zero, the scale, the header length in one byte, rounding down, 65534 steps, big-endian either way, the magic, the header merged or overridden, a clock in the bytes, not gzipped; every
//     refusal of the reader, a long or short file accepted, never gunzipped, a Uint8Array, 65536, the scale, the header read short, the values read from the wrong place, a frame fewer, 32-bit floats), the gather G1-G12, the agreement A1-A27,
//     the forecasts T1-T48 (every threshold made strict, moved either way, every and some swapped, each n/a path, the text), the report P1-P13, the read C1-C26, the controls K1-K18, the command D1-D39 (every exit code, every header field,
//     the json, the mode count, the command run at import or never).
//   FIRST SWEEP: 221 red, 21 green, 0 crash. The 21 and what each got (rows marked ADDED AFTER THE FIRST SWEEP in the sections): T15 (ONE spike counted as firing) and T29 (the tie in M9: exact values 48.3, 50.3 and 46.3 are 2 from both) and
//     A5 (the cone's edge: a ball of no size and a cut of 0 at azimuth 0, elevation 0, where the angle is exactly 0), S14 (the pass not given the speed: the 60 cm/s row now checks the pass's count too), S26 (the option spec's flags),
//     A23 and A27 (the Mitsuba frames counted on their own, an empty touching set's maximum NaN), P6 and P13 (the report's first frame and the touching maximum), C1 and C2 (a file of the wrong frame count with the right cells and the
//     other way round: through the command), C3-C5 (the spec's frames held to the stimulus's: readFlights now takes the spec as a parameter, `specOf`, so a row hands it a spec with one frame wrong), C23-C25 (the report's first line),
//     D35 (--read without --out: a second spawn of the real read, whose report must equal the first's; this is what put the gate at 78 s), and D37 (the command run at import: the module's process.exit(0) ended the gate with exit 0 and no
//     row, because a static import is evaluated before the gate's exit handler existed; the gate now imports the tool dynamically AFTER the handler, which reports "the gate ended before its summary line"). Three of my rows were wrong: the
//     frame-0 data of the agreement row was already sorted (A16 survived until the larger differences were put first), the M5 row had the key firing as well, and a 2-frame file for the cell-count check had the cell count right.
//   SECOND SWEEP (the 21): 19 red, 2 green, the file's md5 unchanged. The 2 green are EQUIVALENT in what the tool does, said plainly: S5 (the spec's elevation written as 0: every registered flight is at elevation 0, so `el: row.el`
//     and `el: 0` are the same number) and C18 (the speed not handed to the key's run: the model's default is the same 30 cm/s, and a file made at another speed would not pass the frame count first).
//   THE PYTHON (24 mutants of the shade lines, the hit test, the aov, the sizes, the faces, the spec's names, the table's constants, the sensor, the sample count, the sphere's radius, the selftest's tolerance): the gate cannot run Mitsuba,
//     so it reads the Python's TEXT and holds the committed file to it. FIRST: 15 red, 9 green (Y6 and Y7, the hit test, because the scan also matched the self test's own copy of the line; Y18-Y24, the field of view's margin, a zero-length
//     guard, the table's ambient, the self test's tolerance, the sensor's origin, the sample count, the sphere's radius, which no line of text pinned). Fixed by a stricter scan of the line in render_frame, a scan of the zero-length guard and of
//     the table's constants, and a PROVENANCE row: the sha-256 of tools/flyEyeMitsubaFlight.py and of the resampler tools/flyEyeMitsuba.py it imports (line endings read as LF) are those that rendered the committed file (their copies run
//     by hand were byte-identical to these), so an edit after the render is a red row until the file is rendered again. SECOND: 24 of 24 red. The honest limit: the Python's behaviour (the field of view, the sensor's place) is checked
//     by its own --selftest run by hand and by the committed file's agreement with the key (M3, M4: the ball is where the tree's arithmetic puts it), not by the gate re-running Mitsuba.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as L from "./flyEyeLattice.mjs";
import { parseArgs } from "./cliArgs.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import { shadeAt } from "../../render/litSphere.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyEyeMitsubaFlight.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary (a module that exits at import, a process.exit in a section) must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The tool is imported AFTER the guard above is in place (a static import is evaluated first): a tool that ran its command at import and exited would otherwise end the gate before the guard existed.
const X = await import("./flyEyeMitsubaFlight.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyEyeMitsubaFlight-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String(e && e.message)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyEyeMitsubaFlight-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const SKY = (0.2126 * 140 + 0.7152 * 178 + 0.0722 * 242) / 255, BALLY = (0.2126 * 255 + 0.7152 * 40 + 0.0722 * 40) / 255;   // by hand, from the field's two colours
const COMMITTED = path.join(ENG, "brain", "flyEyeViewMitsubaFlight.fev1.gz"), TABLE = path.join(ENG, "brain", "flyEyeViewMitsubaShadeTable.json"), PY = path.join(ENG, "tools", "flyEyeMitsubaFlight.py");

// ============================================================================================================================================
sec("1. THE SPEC");
const spec = X.flightSpec(), gl = B.stimulus("loom"), gp = B.stimulus("pass");
{
    ok("the flights: 157 LOOM frames then 157 PASS frames, 314 in all, each row naming its flight and its index", holds(() => spec.frames.length === 314 && spec.counts.loom === 157 && spec.counts.pass === 157 && spec.frames.every((f, k) => f.flight === (k < 157 ? "loom" : "pass") && f.i === (k < 157 ? k : k - 157))));
    ok("the speed is the registered 30 cm/s, and the registered file is named", holds(() => spec.speed === 30 && spec.registered === "brain/FLY_ENGINE_VIEW_WIP.md"));
    // the ball's place is read back with a DIFFERENT module (flyEyeView's dirOf, in the fly frame) and by hand: the pose arithmetic of the tree is not trusted to agree with itself
    const rows = [...gl, ...gp];
    ok("every ball's centre is at the row's distance from the eye, in the row's direction (F.dirOf, +x front, +y left, +z up): the unit vectors agree to a trillionth in every component (an angle through acos would lose a millionth of a degree to rounding near 0)", holds(() => spec.frames.every((f, k) => { const d = Math.hypot(...f.c), u = F.dirOf(rows[k].az, rows[k].el); return near(d, rows[k].dist, 1e-9) && f.c.every((x, i) => near(x / d, u[i], 1e-12)); })));
    ok("the ball's radius is 1.5 cm and its angular size 2 asin(r / d) is the row's theta, in every frame", holds(() => spec.frames.every((f, k) => f.r === 1.5 && near((2 * Math.asin(f.r / Math.hypot(...f.c)) * 180) / Math.PI, rows[k].theta, 1e-9) && near(f.theta, rows[k].theta, 1e-12))));
    ok("the LOOM runs from 3.5 degrees to 80.64, along azimuth 60 (right of the front: negative y) at the horizon; the PASS holds 30 degrees from azimuth 15 to 105 in 157 steps", holds(() => near(spec.frames[0].theta, 3.5, 1e-9) && near(spec.frames[156].theta, 80.635, 1e-3) && spec.frames.slice(0, 157).every((f) => f.az === 60 && f.el === 0 && f.c[1] < 0 && Math.abs(f.c[2]) < 1e-12) && near(spec.frames[157].az, 15, 1e-9) && near(spec.frames[313].az, 105, 1e-9) && spec.frames.slice(157).every((f) => near(f.theta, 30, 1e-9)) && near(spec.frames[235].az, 60, 1e-9)));
    ok("the first LOOM ball is at (24.559, -42.538, 0) cm and the first PASS ball at (5.598, -1.5, 0) (computed by hand: 1.5 / sin(1.75 degrees) along azimuth 60, and 1.5 / sin(15 degrees) along 15)", holds(() => near(spec.frames[0].c[0], 24.559152, 1e-5) && near(spec.frames[0].c[1], -42.537700, 1e-5) && near(spec.frames[157].c[0], 5.598076, 1e-5) && near(spec.frames[157].c[1], -1.5, 1e-9)));
    // the lamp: the field's [10, 30, 5] from the eye [0.7, 2.0, 0.3], in the fly frame (forward is world +x, up world +y, so world +z is the fly's RIGHT: negative y)
    ok("the lamp in the fly frame is (9.3, -4.7, 28): 10 - 0.7 ahead, 5 - 0.3 to the right, 30 - 2 up; the ambient is 0.25", holds(() => spec.lamp.length === 3 && near(spec.lamp[0], 9.3, 1e-9) && near(spec.lamp[1], -4.7, 1e-9) && near(spec.lamp[2], 28, 1e-9) && spec.ambient === 0.25));
    ok("the sky's luminance is 0.684478 and the ball's 0.336114 (the field's two colours, by hand)", holds(() => near(spec.skyY, SKY, 1e-12) && near(spec.ballY, BALLY, 1e-12) && near(SKY, 0.6844784, 1e-6)));
    const sp60 = X.flightSpec({ speed: 60 });
    ok("a different speed is read by BOTH flights: 60 cm/s has fewer frames in the loom and in the pass (each the stimulus's own count at that speed), the same first angle, the speed in the spec", holds(() => sp60.speed === 60 && sp60.counts.loom < 157 && sp60.counts.pass < 157 && sp60.counts.loom === B.stimulus("loom", { speed: 60 }).length && sp60.counts.pass === B.stimulus("pass", { speed: 60 }).length && sp60.frames.length === sp60.counts.loom + sp60.counts.pass && near(sp60.frames[0].theta, 3.5, 1e-9)));
    ok("the command's options are exactly --spec, --gather, --out and --read, all taking a value, and no flag", holds(() => Object.keys(X.MITSUBA_SPEC.values).sort().join() === "--gather,--out,--read,--spec" && Object.values(X.MITSUBA_SPEC.values).every((t) => t === "string") && X.MITSUBA_SPEC.flags.length === 0));
    ok("the spec survives JSON (every number finite), and the constants are frozen", holds(() => { const j = JSON.parse(JSON.stringify(spec)); return j.frames.length === 314 && j.frames.every((f) => f.c.every(Number.isFinite)) && Object.isFrozen(X.MITSUBA_FLIGHT) && Object.isFrozen(X.MITSUBA_SPEC); }));
    ok("MITSUBA_FLIGHT: the panorama is 512 x 256, ss 2, the cone's cut 10 degrees, the engine's mosaic first spike 46.3 (register 11.1), the committed file named", holds(() => X.MITSUBA_FLIGHT.panoWidth === 512 && X.MITSUBA_FLIGHT.panoHeight === 256 && X.MITSUBA_FLIGHT.ss === 2 && X.MITSUBA_FLIGHT.cutDeg === 10 && X.MITSUBA_FLIGHT.engineMosaicFirstDeg === 46.3 && X.MITSUBA_FLIGHT.committed === "brain/flyEyeViewMitsubaFlight.fev1.gz"));
}

// ============================================================================================================================================
sec("2. THE FILE (FEV1)");
{
    const vals = [Float64Array.from([0, 0.25, 0.5, 0.75]), Float64Array.from([0.1, 0.2, 0.3, 1.0]), Float64Array.from([1.0, 0, 0, 0.5])];
    const bytes = X.writeFev1(vals, { note: "x", mitsuba: "3.9.1" }), back = X.readFev1(bytes);
    ok("the bytes are gzip (1f 8b); the round trip gives 3 frames of 4 cells; the header keeps what was handed in and adds frames, cells and scale", holds(() => bytes[0] === 0x1f && bytes[1] === 0x8b && back.values.length === 3 && back.values.every((v) => v.length === 4) && back.header.note === "x" && back.header.mitsuba === "3.9.1" && back.header.frames === 3 && back.header.cells === 4 && back.header.scale === 1));
    ok("every value comes back within half a quantum (scale / 131070); the largest value is the scale and comes back exactly; 0 comes back 0", holds(() => vals.every((v, f) => Array.from(v).every((x, k) => near(back.values[f][k], x, 1 / 131070 + 1e-12))) && back.values[0][0] === 0 && back.values[2][0] === 1 && back.values[1][3] === 1));
    ok("the scale is the largest value, as a 32-bit float (a scale of 0.3 and 0.7 round to the float)", holds(() => { const b = X.readFev1(X.writeFev1([Float64Array.from([0.3, 0.1]), Float64Array.from([0.7, 0.2])])); return b.header.scale === Math.fround(0.7) && near(b.values[1][0], Math.fround(0.7), 1e-9); }));
    ok("no clock in the bytes: two writes of the same values are the same bytes, and a different value is not", holds(() => Buffer.compare(X.writeFev1(vals, { note: "x", mitsuba: "3.9.1" }), bytes) === 0 && Buffer.compare(X.writeFev1([Float64Array.from([0, 0.25, 0.5, 0.76])], {}), X.writeFev1([Float64Array.from([0, 0.25, 0.5, 0.75])], {})) !== 0));
    ok("plain arrays are read as well as typed ones, and the header's own numbers win over a handed-in frames, cells or scale", holds(() => { const b = X.readFev1(X.writeFev1([[0.5, 1], [1, 0.5]], { frames: 99, cells: 99, scale: 99 })); return b.header.frames === 2 && b.header.cells === 2 && b.header.scale === 1; }));
    ok("an ungzipped file is read as well, and a Uint8Array as well as a Buffer", holds(() => { const raw = zlib.gunzipSync(bytes); return X.readFev1(raw).values.length === 3 && X.readFev1(Uint8Array.from(raw)).values.length === 3 && X.readFev1(Uint8Array.from(bytes)).values.length === 3; }));
    const big = X.readFev1(X.writeFev1([[0.5, 1]], { pad: "p".repeat(400) }));
    ok("a header longer than 255 bytes is read (its length is a 32-bit number, not a byte)", holds(() => big.header.pad.length === 400 && big.values.length === 1 && big.values[0].length === 2));
    ok("a single value of 1e-3 against a maximum of 1 is not rounded to zero or to the maximum (the 16-bit step is 1.5e-5)", holds(() => { const b = X.readFev1(X.writeFev1([[1e-3, 1]])); return near(b.values[0][0], 1e-3, 1 / 131070 + 1e-12) && b.values[0][0] > 0 && b.values[0][0] < 0.002; }));
    const WR = [[() => X.writeFev1([]), /same|non-zero/, "no frames"], [() => X.writeFev1([[]]), /same|non-zero/, "no cells"], [() => X.writeFev1([[1, 2], [1]]), /same|non-zero/, "ragged frames"], [() => X.writeFev1([[1, -0.5]]), /negative or not a number/, "a negative value"], [() => X.writeFev1([[1, NaN]]), /negative or not a number/, "NaN"], [() => X.writeFev1([[1, undefined]]), /negative or not a number/, "undefined"], [() => X.writeFev1([[0, 0], [0, 0]]), /every value is 0/, "all zero"]];
    for (const [f, re, what] of WR) ok(`writeFev1 refuses ${what}, by name`, throwsWith(f, re));
    const raw = zlib.gunzipSync(bytes), hl = raw.readUInt32LE(4);
    const hdr = (o) => { const h = Buffer.from(JSON.stringify(o), "utf8"), b = Buffer.alloc(8 + h.length + 16); b.write("FEV1", 0, "latin1"); b.writeUInt32LE(h.length, 4); h.copy(b, 8); return b; };
    const RD = [[() => X.readFev1(Buffer.from("FEV2....")), /not a FEV1 file/, "another magic"], [() => X.readFev1(Buffer.alloc(3)), /not a FEV1 file/, "three bytes"], [() => X.readFev1(Buffer.concat([Buffer.from("FEV1", "latin1"), Buffer.from([255, 255, 0, 0])])), /header is cut short/, "a header longer than the file"],
        [() => X.readFev1(hdr({ frames: 2, cells: 4 })), /no frames, cells or scale/, "a header with no scale"], [() => X.readFev1(hdr({ frames: 0, cells: 4, scale: 1 })), /no frames, cells or scale/, "no frames"], [() => X.readFev1(hdr({ frames: 2, cells: 0, scale: 1 })), /no frames, cells or scale/, "no cells"], [() => X.readFev1(hdr({ frames: 2, cells: 4, scale: 0 })), /no frames, cells or scale/, "a scale of 0"],
        [() => X.readFev1(raw.subarray(0, raw.length - 2)), /bytes for 3 frames of 4 cells/, "a file one value short"], [() => X.readFev1(Buffer.concat([raw, Buffer.alloc(2)])), /bytes for 3 frames of 4 cells/, "a file one value long"], [() => X.readFev1(hdr({ frames: 3, cells: 4, scale: 1 })), /wanted/, "a header for more data than the file holds"]];
    for (const [f, re, what] of RD) ok(`readFev1 refuses ${what}, by name`, throwsWith(f, re));
    ok("the header's length field is the length of the json (a file with the field one short is a different file, refused)", holds(() => { const b = Buffer.from(raw); b.writeUInt32LE(hl - 1, 4); return throwsWith(() => X.readFev1(b), /./); }));
}

// ============================================================================================================================================
sec("3. THE GATHER");
const eye = F.makeEye();
const fep1 = (w, h, scale) => { const b = Buffer.alloc(16 + 2 * w * h); b.write("FEP1", 0, "latin1"); b.writeUInt32LE(w, 4); b.writeUInt32LE(h, 8); b.writeFloatLE(scale, 12); for (let i = 0; i < w * h; i++) b.writeUInt16LE(65535, 16 + 2 * i); return zlib.gzipSync(b); };
{
    const d = path.join(tmp, "g3"); fs.mkdirSync(d);
    const sp = { counts: { loom: 2, pass: 1 } }, cs = { "loom-000": 0.2, "loom-001": 0.4, "pass-000": 0.6 };
    for (const [k, c] of Object.entries(cs)) fs.writeFileSync(path.join(d, `${k}.fep1.gz`), fep1(512, 256, c));
    const g = X.gatherDir(d, sp);
    ok("three constant panoramas (0.2, 0.4, 0.6) give three frames of 757 cells, the loom's first and then the pass's, each cell the panorama's value", holds(() => g.values.length === 3 && g.values.every((v) => v.length === 757) && [0.2, 0.4, 0.6].every((c, f) => Array.from(g.values[f]).every((x) => near(x, c, 1e-5)))));
    ok("a directory with no meta.json gives an empty meta; with one, its contents", holds(() => { if (Object.keys(g.meta).length !== 0) return false; fs.writeFileSync(path.join(d, "meta.json"), JSON.stringify({ mitsuba: "9.9.9", seconds: 12.5 })); const g2 = X.gatherDir(d, sp); return g2.meta.mitsuba === "9.9.9" && g2.meta.seconds === 12.5; }));
    const small = F.makeEye({ pitchDeg: 20 });
    ok("an eye handed in is the one used (a 20 degree eye has far fewer cells than 757)", holds(() => { const g3 = X.gatherDir(d, sp, small); return small.n < 100 && g3.values.every((v) => v.length === small.n) && near(g3.values[2][0], 0.6, 1e-5); }));
    // a gradient panorama: the cell values must be the module's own eyeView of the file, not a constant
    const gradient = (() => { const w = 512, h = 256, b = Buffer.alloc(16 + 2 * w * h); b.write("FEP1", 0, "latin1"); b.writeUInt32LE(w, 4); b.writeUInt32LE(h, 8); b.writeFloatLE(1, 12); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.writeUInt16LE(Math.round((x / (w - 1)) * 65535), 16 + 2 * (y * w + x)); return b; })();
    const d2 = path.join(tmp, "g3b"); fs.mkdirSync(d2); fs.writeFileSync(path.join(d2, "loom-000.fep1.gz"), zlib.gzipSync(gradient));
    ok("a gradient panorama gathers to exactly what the module's own eyeView says of the same file (the gather reads the panorama it was given, not a constant)", holds(() => { const a = X.gatherDir(d2, { counts: { loom: 1, pass: 0 } }).values[0], b = F.eyeView(F.parsePanorama(gradient), eye); return a.length === 757 && Array.from(a).every((x, k) => x === b[k]) && new Set(Array.from(a).map((x) => x.toFixed(3))).size > 50; }));
    ok("a missing file is refused by name, with the count the spec asked for", holds(() => throwsWith(() => X.gatherDir(d, { counts: { loom: 3, pass: 1 } }), /loom-002\.fep1\.gz is missing \(the spec has 3 loom frames\)/) && throwsWith(() => X.gatherDir(d, { counts: { loom: 2, pass: 2 } }), /pass-001\.fep1\.gz is missing \(the spec has 2 pass frames\)/)));
    const d3 = path.join(tmp, "g3c"); fs.mkdirSync(d3); fs.writeFileSync(path.join(d3, "loom-000.fep1.gz"), fep1(64, 32, 1));
    ok("a panorama of the wrong size is refused, naming the file and the wanted 512 x 256", holds(() => throwsWith(() => X.gatherDir(d3, { counts: { loom: 1, pass: 0 } }), /loom-000\.fep1\.gz is 64 x 32, wanted 512 x 256/)));
    ok("a panorama of the right width and the wrong height (512 x 128), and of the right height and the wrong width (256 x 256), is refused as well", holds(() => { const d4 = path.join(tmp, "g3d"); fs.mkdirSync(d4); fs.writeFileSync(path.join(d4, "loom-000.fep1.gz"), fep1(512, 128, 1)); const a1 = throwsWith(() => X.gatherDir(d4, { counts: { loom: 1, pass: 0 } }), /is 512 x 128, wanted 512 x 256/); fs.writeFileSync(path.join(d4, "loom-000.fep1.gz"), fep1(256, 256, 1)); return a1 && throwsWith(() => X.gatherDir(d4, { counts: { loom: 1, pass: 0 } }), /is 256 x 256, wanted 512 x 256/); }));
    ok("a file that is not a panorama is refused by the panorama reader's own words", holds(() => { fs.writeFileSync(path.join(d3, "loom-000.fep1.gz"), zlib.gzipSync(Buffer.from("not a panorama at all, but long enough to read"))); return throwsWith(() => X.gatherDir(d3, { counts: { loom: 1, pass: 0 } }), /not a FEP1 file/); }));
}

// ============================================================================================================================================
sec("4. THE AGREEMENT");
{
    const row = (theta) => ({ az: 60, el: 0, theta });
    const cellsAt = (angles) => F.latticeFromDirections(angles.map((a) => F.dirOf(60 + a, 0)));
    const ev = cellsAt([0, 19.99, 20.01, 40, 90]);
    ok("touchingCells: a ball of 20 degrees (half angle 10) and the cut of 10 reaches 20 degrees: the cells at 0 and 19.99 touch, at 20.01, 40 and 90 do not", holds(() => { const t = X.touchingCells(ev, row(20)); return t.join() === "0,1"; }));
    ok("a ball of 40 degrees (half angle 20) reaches 30 with the default cut (a cell at 20.01 touches, one at 40 does not); with a cut of 5 it reaches 25 (still 0, 19.99 and 20.01), with a cut of 0 it reaches 20 (not 20.01); a ball of 20 degrees with a cut of 5 reaches 15 (only the cell at 0)", holds(() => X.touchingCells(ev, row(40)).join() === "0,1,2" && X.touchingCells(ev, row(40), 5).join() === "0,1,2" && X.touchingCells(ev, row(40), 0).join() === "0,1" && X.touchingCells(ev, row(20), 5).join() === "0"));
    ok("the edge of the cone is inside it: a ball of no size and a cut of 0 touch the cell exactly at its centre direction (angle exactly 0, limit exactly 0), and not a cell 0.001 degrees away", holds(() => { const e0 = F.latticeFromDirections([F.dirOf(0, 0), F.dirOf(0.001, 0), F.dirOf(10, 0)]); return X.touchingCells(e0, { az: 0, el: 0, theta: 0 }, 0).join() === "0"; }));
    ok("the cone is measured on the SPHERE (a cell above the centre by 19.99 degrees touches, by 20.01 does not), so elevation counts as azimuth does", holds(() => { const e2 = F.latticeFromDirections([F.dirOf(60, 0), F.dirOf(60, 19.99), F.dirOf(60, 20.01), F.dirOf(60, -19.99), F.dirOf(60, -20.01)]); return X.touchingCells(e2, row(20)).join() === "0,1,3"; }));
    ok("the ball's own direction is its row's (azimuth and elevation both): a ball at azimuth 120 elevation 30 touches the cell there and not the one at azimuth 60", holds(() => { const e3 = F.latticeFromDirections([F.dirOf(120, 30), F.dirOf(60, 0), F.dirOf(125, 30)]); return X.touchingCells(e3, { az: 120, el: 30, theta: 10 }).join() === "0,2"; }));
    // agreement on hand-made numbers: 4 cells at 0, 2, 4, 6 degrees (all touching a 20 degree ball) and one at 90 (free), 2 frames
    const e = cellsAt([0, 2, 4, 6, 90]), rows = [row(20), row(20)], key = [new Float64Array(5).fill(SKY), new Float64Array(5).fill(SKY)];
    const mit = key.map((v) => Float64Array.from(v)); for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) mit[f][k] = SKY - 0.001 * SKY * ((1 - f) * 4 + k) * (k % 2 ? -1 : 1); mit[0][4] = SKY + 0.003 * SKY; mit[1][4] = SKY - 0.002 * SKY;
    const a = X.agreement({ mitsuba: mit, key, rows, eye: e });
    ok("agreement: 8 touching cell-frames, the differences 0.4 to 0.7 percent of the sky in frame 0 and 0 to 0.3 in frame 1 (either sign; the larger first, so a quantile of an unsorted list would be wrong): median 0.35, 95th percentile 0.665, max 0.7", holds(() => a.touching.n === 8 && near(a.touching.median, 0.35, 1e-9) && near(a.touching.p95, 0.665, 1e-9) && near(a.touching.max, 0.7, 1e-9)));
    ok("the free cells: 2 cell-frames, the largest 0.3 percent (the cell above the key by 0.3 and the one below by 0.2: the absolute difference)", holds(() => a.free.n === 2 && near(a.free.max, 0.3, 1e-9)));
    ok("the largest of all is 0.7 at frame 0 cell 3 (the largest touching difference, found where it is)", holds(() => near(a.maxAll, 0.7, 1e-9) && a.worst.frame === 0 && a.worst.cell === 3));
    ok("the unit is a percentage of the SKY's luminance: a difference of 0.01 in luminance is 100 x 0.01 / 0.684478 = 1.461 percent, and the sky argument is read (a sky of 1 gives 1 percent)", holds(() => { const m2 = [Float64Array.from([SKY + 0.01, SKY, SKY, SKY, SKY]), key[1]], b1 = X.agreement({ mitsuba: m2, key, rows, eye: e }), b2 = X.agreement({ mitsuba: m2, key, rows, eye: e, sky: 1 }); return near(b1.maxAll, 1.4609, 1e-3) && near(b2.maxAll, 1, 1e-9); }));
    ok("the cut is read: with a cut of 0 the cells beyond the ball's own half angle (10) are free (the cells at 2 and 4 still touch, none of the four is past 10)", holds(() => { const e4 = cellsAt([0, 12, 90]), k4 = [new Float64Array(3).fill(SKY)], m4 = [Float64Array.from([SKY, SKY * 1.01, SKY])]; const t10 = X.agreement({ mitsuba: m4, key: k4, rows: [row(20)], eye: e4 }), t0 = X.agreement({ mitsuba: m4, key: k4, rows: [row(20)], eye: e4, cutDeg: 0 }); return t10.touching.n === 2 && t10.free.n === 1 && t0.touching.n === 1 && t0.free.n === 2 && near(t0.free.max, 1, 1e-9); }));
    ok("the sign does not matter and an identical pair is 0 everywhere, with no place for a largest difference (worst is null)", holds(() => { const z = X.agreement({ mitsuba: key, key, rows, eye: e }); return z.touching.max === 0 && z.free.max === 0 && z.maxAll === 0 && z.worst === null; }));
    ok("the Mitsuba frames against the key's are counted on their own: one Mitsuba frame against two key frames and two rows is refused naming 1, 2 and 2", holds(() => throwsWith(() => X.agreement({ mitsuba: [key[0]], key, rows, eye: e }), /1 Mitsuba frames, 2 key frames, 2 rows/)));
    ok("a count of frames that does not match is refused by name", holds(() => throwsWith(() => X.agreement({ mitsuba: key, key: [key[0]], rows, eye: e }), /2 Mitsuba frames, 1 key frames, 2 rows/) && throwsWith(() => X.agreement({ mitsuba: key, key, rows: [rows[0]], eye: e }), /2 Mitsuba frames, 2 key frames, 1 rows/)));
    ok("with no cell touching the ball the touching statistics are not numbers (NaN), and the count is 0, not a crash", holds(() => { const e5 = cellsAt([90, 120]), z = X.agreement({ mitsuba: [new Float64Array(2).fill(SKY)], key: [new Float64Array(2).fill(SKY)], rows: [row(20)], eye: e5 }); return z.touching.n === 0 && Number.isNaN(z.touching.median) && Number.isNaN(z.touching.p95) && Number.isNaN(z.touching.max) && z.free.n === 2; }));
}

// ============================================================================================================================================
sec("5. THE FORECASTS (M2 to M11 at every boundary)");
const rd0 = () => ({ spikes: 0, firstFrame: null, firstTheta: null, nActMax: 0 });
const fire = (spikes, frame, theta, peak = 5) => ({ spikes, firstFrame: frame, firstTheta: theta, nActMax: peak });
const vr = (loom = rd0(), recede = rd0(), pass = rd0()) => ({ loom, recede, pass });
const agr = (o = {}) => ({ free: { n: 100, max: 0 }, touching: { n: 100, median: 0.1, p95: 0.5, max: 1 }, maxAll: 1, worst: { frame: 3, cell: 7 }, ...o });
const mkR = (key, mit, extra = {}) => ({ agreement: agr(), key: { variants: key, baseline: fire(50, 120, 57.3) }, mitsuba: { variants: mit, baseline: fire(50, 120, 57.3) }, seconds: 400, bytes: 300 * 1024, frames: 314, units: 57, mitsubaVersion: "3.9.1", ...extra });
const G = (r) => X.mitsubaForecastRows(r), rowOf = (rows, id) => rows.find((q) => q.id === id);
const same = () => ({ mosaic: vr(fire(90, 100, 50.5)), smooth: vr(fire(90, 88, 42.7)) });
{
    const rows0 = G(mkR(same(), same()));
    ok("ten rows, M2 to M11 in that order, every one with a boolean held (all hold on identical readings and tame agreement)", holds(() => rows0.map((q) => q.id).join() === "M2,M3,M4,M5,M6,M7,M8,M9,M10,M11" && rows0.every((q) => typeof q.held === "boolean" && typeof q.text === "string" && q.text.length > 10)));
    ok("verdictOf is the lattice command's: HELD, MISSED, n/a", holds(() => X.verdictOf({ held: true }) === "HELD" && X.verdictOf({ held: false }) === "MISSED" && X.verdictOf({ held: null }) === "n/a" && X.verdictOf === L.verdictOf));
    const M2 = (m) => rowOf(G(mkR(same(), same(), { agreement: agr({ free: { n: 5, max: m } }) })), "M2");
    ok("M2 (cells not touching the ball differ by 0.01 percent of the sky or less): 0.01 holds, 0.0100001 misses, 0 holds; its text names the count and the value", holds(() => M2(0.01).held === true && M2(0.0100001).held === false && M2(0).held === true && /5 cell-frames/.test(M2(0.5).text) && /5\.00e-1/.test(M2(0.5).text)));
    const M3 = (med, p95) => rowOf(G(mkR(same(), same(), { agreement: agr({ touching: { n: 9, median: med, p95, max: 3 } }) })), "M3");
    ok("M3 (touching cells: median 0.5 or less AND 95th percentile 2 or less): 0.5 and 2 hold, a median of 0.5001 misses, a p95 of 2.0001 misses, NaN misses", holds(() => M3(0.5, 2).held === true && M3(0.5001, 2).held === false && M3(0.5, 2.0001).held === false && M3(0.1, 0.1).held === true && M3(NaN, 0.1).held === false && /9 cell-frames/.test(M3(0.5, 2).text)));
    const M4 = (m, w = { frame: 3, cell: 7 }) => rowOf(G(mkR(same(), same(), { agreement: agr({ maxAll: m, worst: w }) })), "M4");
    ok("M4 (the largest difference of any cell in any frame, 6 percent or less): 6 holds, 6.0001 misses; the text names the frame and the cell", holds(() => M4(6).held === true && M4(6.0001).held === false && /frame 3 cell 7/.test(M4(2).text) && /frame 9 cell 11/.test(M4(2, { frame: 9, cell: 11 }).text) && /frame - cell -/.test(M4(2, null).text)));
    const M5 = (key, mit) => rowOf(G(mkR(key, mit)), "M5");
    ok("M5 (the verdict, fires or silent, is the key's in every variant and flight): identical holds; a smooth PASS firing in Mitsuba alone misses and is NAMED; a silent loom misses; a variant Mitsuba lacks is skipped", holds(() => M5(same(), same()).held === true && M5(same(), { mosaic: vr(fire(90, 100, 50.5)), smooth: vr(fire(90, 88, 42.7), rd0(), fire(3, 50, 20)) }).held === false && /smooth pass/.test(M5(same(), { mosaic: vr(fire(90, 100, 50.5)), smooth: vr(fire(90, 88, 42.7), rd0(), fire(3, 50, 20)) }).text) && M5(same(), { mosaic: vr(), smooth: vr(fire(90, 88, 42.7)) }).held === false && /mosaic loom/.test(M5(same(), { mosaic: vr(), smooth: vr(fire(90, 88, 42.7)) }).text) && M5(same(), { mosaic: vr(fire(90, 100, 50.5)) }).held === true));
    ok("M5 counts ONE spike as firing: a loom that fires once in Mitsuba and not in the key is a difference (named), and one spike in the key's loom counts for M8 (a count of 1 against 0 is outside 25 percent)", holds(() => { const one = M5({ mosaic: vr(), smooth: vr(fire(90, 88, 42.7)) }, { mosaic: vr(fire(1, 150, 40)), smooth: vr(fire(90, 88, 42.7)) }); const key1 = { mosaic: vr(fire(1, 100, 50.5)), smooth: vr(fire(1, 88, 42.7)) }; const r8 = rowOf(G(mkR(key1, { mosaic: vr(fire(0, null, null)), smooth: vr(fire(1, 88, 42.7)) })), "M8"); return one.held === false && /mosaic loom/.test(one.text) && r8.held === false && /mosaic 1 against 0/.test(r8.text); }));
    const mit = (a, b) => ({ mosaic: vr(fire(90, a, 50.5)), smooth: vr(fire(90, b, 42.7)) });
    const M67 = (a, b) => { const r = G(mkR(same(), mit(a, b))); return [rowOf(r, "M6"), rowOf(r, "M7")]; };
    ok("M6 (the loom's first spike within one frame of the key's, in both variants) and M7 (the same frame): identical holds both; one frame apart holds M6 and misses M7; two apart in the smooth misses M6; the text names both frames", holds(() => { const [a6, a7] = M67(100, 88), [b6, b7] = M67(101, 87), [c6, c7] = M67(100, 90); return a6.held && a7.held && b6.held && !b7.held && !c6.held && !c7.held && /mosaic 100 against 100/.test(a6.text) && /smooth 88 against 90/.test(c6.text); }));
    ok("M6 and M7 are n/a when no variant's loom fired in both (a variant that did not fire in Mitsuba, or in the key, is not compared)", holds(() => { const r = G(mkR(same(), { mosaic: vr(), smooth: vr() })); const r2 = G(mkR({ mosaic: vr(), smooth: vr() }, same())); const r3 = G(mkR(same(), { mosaic: vr(), smooth: vr(fire(90, 89, 42.7)) })); return rowOf(r, "M6").held === null && rowOf(r, "M7").held === null && rowOf(r2, "M6").held === null && rowOf(r3, "M6").held === true && rowOf(r3, "M7").held === false; }));
    const M8 = (a, b) => rowOf(G(mkR({ mosaic: vr(fire(100, 100, 50.5)), smooth: vr(fire(100, 88, 42.7)) }, { mosaic: vr(fire(a, 100, 50.5)), smooth: vr(fire(b, 88, 42.7)) })), "M8");
    ok("M8 (the loom's spike count within 25 percent of the key's, in each variant that fires in the key): 100 against 75 and 125 hold, 74 and 126 miss, in either variant; the text gives both counts", holds(() => M8(75, 125).held === true && M8(74, 125).held === false && M8(75, 126).held === false && M8(125, 75).held === true && M8(100, 100).held === true && /mosaic 100 against 75/.test(M8(75, 125).text)));
    ok("M8 is n/a when the key's loom did not fire, and a variant the key did not fire in is not read", holds(() => rowOf(G(mkR({ mosaic: vr(), smooth: vr() }, same())), "M8").held === null && rowOf(G(mkR({ mosaic: vr(), smooth: vr(fire(100, 88, 42.7)) }, { mosaic: vr(fire(1, 1, 5)), smooth: vr(fire(100, 88, 42.7)) })), "M8").held === true));
    const M9 = (t, keyT = 50.5) => rowOf(G(mkR({ mosaic: vr(fire(90, 100, keyT)), smooth: vr(fire(90, 88, 42.7)) }, { mosaic: vr(fire(90, 100, t)), smooth: vr(fire(90, 88, 42.7)) })), "M9");
    ok("M9 (the mosaic loom's first spike from Mitsuba is nearer the key's 50.5 than the engine's render's 46.3): 49 holds, 48 misses (2.5 from the key, 1.7 from the engine), the key's own value holds, the engine's own misses; the text names all three", holds(() => M9(49).held === true && M9(48).held === false && M9(50.5).held === true && M9(46.3).held === false && /Mitsuba 49\.0 degrees; the key's 50\.5, the engine's own render's 46\.3/.test(M9(49).text) && /nearer the key/.test(M9(49).text) && /nearer the engine's render/.test(M9(48).text)));
    ok("M9 at an exact tie (Mitsuba 48.3 is 2 from the key's 50.3 and 2 from the engine's 46.3): not nearer the key, so MISSED, and the text says a tie", holds(() => { const t = M9(48.3, 50.3); return t.held === false && /neither \(a tie\)/.test(t.text); }));
    ok("M9 is read on the MOSAIC variant (a smooth-only firing is n/a), and is n/a when either side did not fire", holds(() => rowOf(G(mkR({ smooth: vr(fire(90, 88, 42.7)) }, { smooth: vr(fire(90, 88, 42.7)) })), "M9").held === null && rowOf(G(mkR({ mosaic: vr(), smooth: vr() }, same())), "M9").held === null && rowOf(G(mkR(same(), { mosaic: vr(), smooth: vr() })), "M9").held === null));
    const M10 = (s) => rowOf(G(mkR(same(), same(), { seconds: s })), "M10"), M11 = (b) => rowOf(G(mkR(same(), same(), { bytes: b })), "M11");
    ok("M10 (the render of both flights in 900 s or less): 900 holds, 900.1 misses, null and undefined are n/a", holds(() => M10(900).held === true && M10(900.1).held === false && M10(0).held === true && M10(null).held === null && M10(undefined).held === null && /400 s/.test(M10(400).text)));
    ok("M11 (the committed file 600 KB or less): 614400 bytes holds, 614401 misses, null is n/a; the text names the size in KB", holds(() => M11(600 * 1024).held === true && M11(600 * 1024 + 1).held === false && M11(null).held === null && M11(undefined).held === null && /300 KB/.test(M11(300 * 1024).text)));
    const rep = X.formatReport(mkR(same(), same()));
    ok("formatReport prints the agreement's own numbers (the touching median, 95th percentile and MAXIMUM, the free maximum, the largest of all) and each reading's first FRAME beside its angle", holds(() => rep.some((l) => /touching 100 cell-frames median 0\.100 p95 0\.500 max 1\.000; not touching 100 cell-frames max 0\.00e\+0; largest of all 1\.000/.test(l)) && rep.some((l) => /\] key mosaic loom: 90 spikes, first frame 100 \(ball 50\.5 degrees\), N_act peak 5$/.test(l)) && rep.some((l) => /\] mitsuba smooth loom: 90 spikes, first frame 88 \(ball 42\.7 degrees\), N_act peak 5$/.test(l)) && rep.some((l) => /\] key mosaic recede: 0 spikes, first frame none \(ball none degrees\), N_act peak 0$/.test(l))));
    ok("formatReport: the header with the version, frames and units, the agreement line, the key's and Mitsuba's six readings each, the baselines, and one forecast line per row (HELD or MISSED)", holds(() => rep[0].includes("Mitsuba 3.9.1") && rep[0].includes("314 frames") && rep[0].includes("57 right-side LPLC2 units") && rep.filter((l) => /\] key (mosaic|smooth) (loom|recede|pass):/.test(l)).length === 6 && rep.filter((l) => /\] mitsuba (mosaic|smooth) (loom|recede|pass):/.test(l)).length === 6 && rep.filter((l) => /forecast M\d+: (HELD|MISSED|n\/a) -- /.test(l)).length === 10 && rep.filter((l) => /paper's square at the same r\/v: 50 spikes, first at 57\.3/.test(l)).length === 2 && rep.some((l) => /eye values, Mitsuba against the key/.test(l))));
}

// ADDED AFTER THE READ (register 12.2): the controls that say what the one-frame difference is made of
{
    ok("nActDiffFrames: the frames at which two series differ (none for equal series; the longer series' extra frames count; an empty pair is none)", holds(() => X.nActDiffFrames([0, 1, 2, 3], [0, 1, 2, 3]).length === 0 && X.nActDiffFrames([0, 1, 2, 3], [0, 2, 2, 4]).join() === "1,3" && X.nActDiffFrames([0, 1], [0, 1, 5]).join() === "2" && X.nActDiffFrames([], []).length === 0 && X.nActDiffFrames([1, 1], [0, 1]).join() === "0"));
    ok("darkFlux: the sum over cells of (sky - value); the default sky is the field's 0.684478, a sky handed in is used; a cell brighter than the sky counts negatively", holds(() => near(X.darkFlux([0.5, 0.684478, 0.2]), (SKY - 0.5) + (SKY - 0.684478) + (SKY - 0.2), 1e-12) && near(X.darkFlux([0.5, 1, 1.2], 1), 0.5 - 0.2, 1e-12) && X.darkFlux([], 1) === 0));
    const zeros = (n) => new Array(n).fill(0), ser = (first, v) => { const a = zeros(12); for (let i = first; i < 12; i++) a[i] = v[i - first] ?? v[v.length - 1]; return a; };
    const mkRun = (first, series) => ({ variants: { mosaic: { loom: { firstFrame: first }, recede: { firstFrame: null }, pass: { firstFrame: null } } }, series: { "mosaic-loom": series, "mosaic-recede": zeros(12), "mosaic-pass": zeros(12) } });
    const kvals = { loom: Array.from({ length: 12 }, (_, f) => [1 - 0.1 * (f % 3 === 0 ? 0 : 1), 1, 1]) }, mvals = { loom: kvals.loom.map((v, f) => [1 - 2 * (1 - v[0]), 1, 1]) };
    const c = X.controlsOf({ key: mkRun(7, ser(7, [2, 3, 4, 5, 6])), mitsuba: mkRun(6, ser(6, [1, 2, 3, 4, 5, 6])), keyValues: kvals, mitsubaValues: mvals, sky: 1, before: 2, after: 2 });
    ok("controlsOf: N_act differs at the one frame Mitsuba's first spike came earlier (6, not 7) and nowhere in RECEDE or PASS; the window runs from 2 frames before the earlier first spike to 2 after the later (frames 4 to 9)", holds(() => c.nActDiff["mosaic-loom"].join() === "6" && c.nActDiff["mosaic-recede"].length === 0 && c.nActDiff["mosaic-pass"].length === 0 && c.windows.mosaic.from === 4 && c.windows.mosaic.to === 9));
    ok("the window carries both N_act series over those frames, and Mitsuba's dark flux over the key's per frame (here exactly 2 where the key has dark flux, and null at the frames where it has none)", holds(() => c.windows.mosaic.key.join() === "0,0,0,2,3,4" && c.windows.mosaic.mitsuba.join() === "0,0,1,2,3,4" && c.windows.mosaic.fluxRatio.join() === "2,2,,2,2," && c.windows.mosaic.fluxRatio.length === 6));
    const c2 = X.controlsOf({ key: mkRun(1, ser(1, [2, 3])), mitsuba: mkRun(1, ser(1, [2, 3])), keyValues: kvals, mitsubaValues: mvals, sky: 1 });
    ok("a window is cut at frame 0 and at the last frame (first spike at frame 1, 4 before and 4 after: frames 0 to 5; first spike at 11: frames 7 to 11)", holds(() => c2.windows.mosaic.from === 0 && c2.windows.mosaic.to === 5 && X.controlsOf({ key: mkRun(11, ser(11, [2])), mitsuba: mkRun(11, ser(11, [2])), keyValues: kvals, mitsubaValues: mvals, sky: 1 }).windows.mosaic.to === 11 && X.controlsOf({ key: mkRun(11, ser(11, [2])), mitsuba: mkRun(11, ser(11, [2])), keyValues: kvals, mitsubaValues: mvals, sky: 1 }).windows.mosaic.from === 7));
    ok("a window is made when only one of the two fired (around that one), and not when neither did", holds(() => X.controlsOf({ key: mkRun(null, zeros(12)), mitsuba: mkRun(5, ser(5, [1, 2])), keyValues: kvals, mitsubaValues: mvals, sky: 1 }).windows.mosaic.from === 1 && X.controlsOf({ key: mkRun(5, ser(5, [1, 2])), mitsuba: mkRun(null, zeros(12)), keyValues: kvals, mitsubaValues: mvals, sky: 1 }).windows.mosaic.to === 9 && Object.keys(X.controlsOf({ key: mkRun(null, zeros(12)), mitsuba: mkRun(null, zeros(12)), keyValues: kvals, mitsubaValues: mvals, sky: 1 }).windows).length === 0));
    ok("a variant whose series were not kept is skipped, not a crash (no keys in nActDiff, no window)", holds(() => { const k = mkRun(5, ser(5, [1])); delete k.series["mosaic-loom"]; const z = X.controlsOf({ key: k, mitsuba: mkRun(5, ser(5, [1])), keyValues: kvals, mitsubaValues: mvals, sky: 1 }); return !("mosaic-loom" in z.nActDiff) && Object.keys(z.windows).length === 0; }));
    const r0 = mkR(same(), same()), r1 = { ...r0, controls: c }, rep0 = X.formatReport(r0), rep1 = X.formatReport(r1);
    ok("formatReport prints the controls only when the result has them: a line of the frames at which N_act differs (naming the loom's 6) and a line a variant with its series and flux ratios", holds(() => rep0.filter((l) => /added after the read/.test(l)).length === 0 && rep1.filter((l) => /added after the read/.test(l)).length === 2 && /N_act differs between the key's values and Mitsuba's: mosaic loom 6; mosaic recede none; mosaic pass none/.test(rep1.join("\n")) && /mosaic loom, N_act at frames 4 to 9: key 0 0 0 2 3 4; mitsuba 0 0 1 2 3 4; Mitsuba's dark flux over the key's 2\.0000 2\.0000 - 2\.0000 2\.0000 -/.test(rep1.join("\n"))));
}

// ============================================================================================================================================
sec("6. THE SHADE (M1)");
let m1Held = null;
{
    const T = JSON.parse(fs.readFileSync(TABLE, "utf8")), py = fs.readFileSync(PY, "utf8"), lit = fs.readFileSync(path.join(ENG, "render", "litSphere.mjs"), "utf8");
    const light = [...T.lamp, T.ambient];
    ok("the table is the field's: the lamp (10, 30, 5) and the ambient 0.25 of FIELD.lamp, 24 pairs of (normal, point, shade)", holds(() => T.lamp.join() === V.FIELD.lamp.slice(0, 3).join() && T.ambient === V.FIELD.lamp[3] && T.pairs.length === 24 && T.pairs.every((q) => q.n.length === 3 && q.p.length === 3 && Number.isFinite(q.shade))));
    const diffs = T.pairs.map((q) => Math.abs(shadeAt(q.n, q.p, light, 0) - q.shade)), worst = Math.max(...diffs);
    ok("conformance: the Python's shade is the JavaScript shadeAt on all 24 pairs to a billionth (the forecast M1 asks 1e-12: printed below)", holds(() => worst < 1e-9), `worst ${worst.toExponential(2)}`);
    m1Held = worst <= 1e-12;
    ok("the table is not degenerate: pair 0 is fully lit (1), pair 1 is in shade (the ambient 0.25), pair 2's normal is not unit and is normalised, and at least 5 pairs are lit and 5 are in shade", holds(() => near(T.pairs[0].shade, 1, 1e-12) && near(T.pairs[1].shade, 0.25, 1e-12) && Math.abs(Math.hypot(...T.pairs[2].n) - 1) > 1 && T.pairs.filter((q) => q.shade > 0.25 + 1e-9).length >= 5 && T.pairs.filter((q) => q.shade <= 0.25 + 1e-9).length >= 5 && T.pairs.every((q) => q.shade >= 0.25 - 1e-12 && q.shade <= 1 + 1e-12)));
    ok("the JavaScript formula is the one the Python restates: ambient + (1 - ambient) * max(0, dot), the dot normalised by both lengths (render/litSphere.mjs)", holds(() => /const lambert = ambient \+ \(1 - ambient\) \* Math\.max\(0, dot\);/.test(lit) && /const dot = \(normal\[0\] \* lx \+ normal\[1\] \* ly \+ normal\[2\] \* lz\) \/ \(ll \* nl\);/.test(lit)));
    ok("the Python's own lines: the light vector is lamp - point, the dot is normalised by both lengths, the shade is ambient + (1.0 - ambient) * max(0, d)", holds(() => /l = np\.asarray\(lamp, float\) - p/.test(py) && /d = \(n \* l\)\.sum\(-1\) \/ \(ll \* nl\)/.test(py) && /return ambient \+ \(1\.0 - ambient\) \* np\.maximum\(0\.0, d\)/.test(py)));
    ok("the Python's use of it: a hit is a ray with depth above 0, the ball's pixel is shade x the ball's luminance, a miss is the sky's, and the six faces go through flyEyeMitsuba's own resampler at the module's 512 x 256", holds(() => /hit = im\[\.\.\., 0\] > 0; pos = im\[\.\.\., 1:4\]; nrm = im\[\.\.\., 4:7\]/.test(py) && /np\.where\(hit, shade\(nrm, pos, lamp, ambient\) \* ball_y, sky_y\)/.test(py) && /fm\.equirect_from_faces\(faces, M, tanhalf, PANO_W, PANO_H, sub=sub\)/.test(py) && /PANO_W, PANO_H, SUB, FACE_PX, MARGIN = 512, 256, 2, 512, 2/.test(py) && /"type": "aov", "aovs": "dd\.y:depth,pos:position,nn:sh_normal"/.test(py)));
    ok("the Python's guards and its table: a zero length is read as 1 (as the JavaScript's `|| 1`), and the table is made with the field's lamp (10, 30, 5) and ambient 0.25", holds(() => /ll = np\.where\(ll == 0, 1\.0, ll\); nl = np\.where\(nl == 0, 1\.0, nl\)/.test(py) && /lamp = \[10\.0, 30\.0, 5\.0\]; ambient = 0\.25; pairs = \[\]/.test(py) && /const ll = Math\.hypot\(lx, ly, lz\) \|\| 1;/.test(lit) && /const nl = Math\.hypot\(normal\[0\], normal\[1\], normal\[2\]\) \|\| 1;/.test(lit)));
    // PROVENANCE: the Python and the resampler it imports are the ones that rendered the committed file (the copies run by hand were byte-identical to these, md5 2365ab21... and the resampler's); nothing in the gate can run Mitsuba, so an edit made after the render is a red row until the file is rendered again
    const shaOf = (f) => crypto.createHash("sha256").update(fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n")).digest("hex");
    ok("the Python on file is the Python that rendered the committed file: the sha-256 of tools/flyEyeMitsubaFlight.py and of tools/flyEyeMitsuba.py (the resampler it imports), line endings read as LF, are those of the render; an edit since is a red row until the render is made again", holds(() => shaOf(PY) === "2214071d73ce775c20b52edb72c68d3eb7e5ec23530bdd7dbd385ad50242b061" && shaOf(path.join(ENG, "tools", "flyEyeMitsuba.py")) === "672bba9c0ed48662b51fb41222f86b884fff9fdbc6045b0e703dc0851441868b"), `${shaOf(PY).slice(0, 12)} and ${shaOf(path.join(ENG, "tools", "flyEyeMitsuba.py")).slice(0, 12)}`);
    ok("the Python holds no pose code of the tree's: it reads the spec's fly-frame ball centre, lamp and colours (no 'toFly', no 'makePose', no eye position of the field)", holds(() => !/toFly|makePose|0\.7, 2\.0, 0\.3/.test(py) && /spec\["lamp"\], spec\["ambient"\], spec\["skyY"\], spec\["ballY"\]/.test(py)));
    say(`forecast M1: ${m1Held ? "HELD" : "MISSED"} -- the Python's shade against the JavaScript shadeAt on 24 pairs, the worst difference ${worst.toExponential(2)} (wanted 1e-12 or less)`);
}

// ============================================================================================================================================
sec("7. THE COMMAND");
{
    const r0 = run([]);
    ok("with no argument it says what it would do, runs nothing and exits 0", holds(() => r0.status === 0 && /Nothing was run/.test(r0.stdout) && /--spec/.test(r0.stdout) && /--gather/.test(r0.stdout) && /--read/.test(r0.stdout)));
    const rb = run(["--bogus"]);
    ok("an unknown option is refused by name (exit 2), with the nearest option; a typo of --gather is refused naming the typo", holds(() => rb.status === 2 && /unknown option --bogus/.test(rb.stderr) && run(["--gathr", "x"]).status === 2 && /--gathr -- did you mean --gather/.test(run(["--gathr", "x"]).stderr)));
    const refuse = (args, re, what) => { const r = run(args); ok(`${what} is refused with exit 2 and the reason by name`, holds(() => r.status === 2 && re.test(r.stderr) && r.stdout === ""), (r.stderr || "").trim().split("\n")[0].slice(0, 110)); };
    refuse(["--out", path.join(tmp, "o")], /exactly one of --spec, --gather, --read is needed \(got none\)/, "only an --out");
    refuse(["--spec", path.join(tmp, "s.json"), "--read", "x"], /exactly one of .* \(got --spec, --read\)/, "two modes");
    refuse(["--gather", tmp], /--gather needs --out <file>/, "--gather without --out");
    refuse(["--gather", path.join(tmp, "empty"), "--out", path.join(tmp, "o.gz")], /is missing \(the spec has 157 loom frames\)/, "--gather of a directory with no panoramas");
    refuse(["--read", path.join(tmp, "nothing.gz")], /ENOENT|no such file/, "--read of a file that is not there");
    const short = path.join(tmp, "short.fev1.gz"); fs.writeFileSync(short, X.writeFev1([[1, 0.5], [0.5, 1]]));
    refuse(["--read", short], /the file has 2 frames of 2 cells; the flights are 314 frames and the eye 757 cells/, "--read of a file of the wrong shape");
    const w757 = X.writeFev1([new Float64Array(757).fill(0.5), new Float64Array(757).fill(0.5)]), w3 = X.writeFev1(Array.from({ length: 314 }, () => Float64Array.from([0.5, 0.25, 0.5])));
    fs.writeFileSync(path.join(tmp, "f2x757.gz"), w757); fs.writeFileSync(path.join(tmp, "f314x3.gz"), w3);
    refuse(["--read", path.join(tmp, "f2x757.gz")], /the file has 2 frames of 757 cells; the flights are 314 frames and the eye 757 cells/, "--read of a file of 2 frames of the right cell count");
    refuse(["--read", path.join(tmp, "f314x3.gz")], /the file has 314 frames of 3 cells; the flights are 314 frames and the eye 757 cells/, "--read of a file of 314 frames of the wrong cell count");
    fs.writeFileSync(path.join(tmp, "notfev.gz"), zlib.gzipSync(Buffer.from("hello there, this is not a file")));
    refuse(["--read", path.join(tmp, "notfev.gz")], /not a FEV1 file/, "--read of a file that is not FEV1");
    if (fs.existsSync(COMMITTED)) {
        const bad = (edit) => (o) => { const s0 = X.flightSpec(o); s0.frames = s0.frames.map((f, k) => edit(f, k)); return s0; };
        const refusedBy = (edit, re) => throwsWith(() => X.readFlights(COMMITTED, { specOf: bad(edit) }), re);
        ok("readFlights holds the spec's frames to the stimulus's before it reads anything: a frame with another azimuth, another elevation, or an angle 1e-6 off (and a pass frame as well as a loom frame) is refused naming the frame", holds(() => refusedBy((f, k) => (k === 5 ? { ...f, az: f.az + 1 } : f), /the spec's frame 5 \(loom 5\) is not the stimulus's/) && refusedBy((f, k) => (k === 5 ? { ...f, el: 1 } : f), /frame 5 \(loom 5\)/) && refusedBy((f, k) => (k === 7 ? { ...f, theta: f.theta + 1e-6 } : f), /frame 7 \(loom 7\)/) && refusedBy((f, k) => (k === 160 ? { ...f, az: f.az + 1 } : f), /frame 160 \(pass 3\)/)));
        ok("the specOf handed in is the one used: a spec with one frame fewer is a shape the file does not fit, refused by the frame count", holds(() => throwsWith(() => X.readFlights(COMMITTED, { specOf: (o) => { const s0 = X.flightSpec(o); s0.frames = s0.frames.slice(1); return s0; } }), /the file has 314 frames of 757 cells; the flights are 313 frames/)));
    }
    const sp = path.join(tmp, "spec.json"), rs = run(["--spec", sp]);
    ok("--spec writes the flights: byte for byte what flightSpec makes, a final newline, 314 frames said on stdout, exit 0", holds(() => rs.status === 0 && fs.readFileSync(sp, "utf8") === JSON.stringify(X.flightSpec()) + "\n" && /314 frames/.test(rs.stdout)));
    // --gather on a directory of 314 constant panoramas (the value of frame k is 0.1 + k / 1000) and a meta.json
    const dg = path.join(tmp, "gp"); fs.mkdirSync(dg);
    const cache = new Map(); const pano = (c) => { const key = c.toFixed(6); if (!cache.has(key)) cache.set(key, fep1(512, 256, c)); return cache.get(key); };
    spec.frames.forEach((f, k) => fs.writeFileSync(path.join(dg, `${f.flight}-${String(f.i).padStart(3, "0")}.fep1.gz`), pano(0.1 + k / 1000)));
    fs.writeFileSync(path.join(dg, "meta.json"), JSON.stringify({ mitsuba: "9.9.9", integrator: "aov test", facePx: 512, sub: 2, seconds: 123.4, secondsPerFrame: { loom: 0.4, pass: 0.5 }, specSha256: "abc" }));
    const outF = path.join(tmp, "gathered.fev1.gz"), rg = run(["--gather", dg, "--out", outF]);
    ok("--gather of 314 panoramas writes one file and says 314 frames of 757 cells; exit 0", holds(() => rg.status === 0 && fs.existsSync(outF) && /314 frames of 757 cells/.test(rg.stdout)), (rg.stderr || "").trim().slice(0, 120));
    const gf = fs.existsSync(outF) ? X.readFev1(fs.readFileSync(outF)) : null;
    ok("the file's header carries the render's own record (version, integrator, face size, sub, seconds, per-frame seconds, the spec's hash), the speed, the counts, the equirect size and the eye", holds(() => gf && gf.header.mitsuba === "9.9.9" && gf.header.integrator === "aov test" && gf.header.facePx === 512 && gf.header.sub === 2 && gf.header.seconds === 123.4 && gf.header.secondsPerFrame.pass === 0.5 && gf.header.specSha256 === "abc" && gf.header.speed === 30 && gf.header.counts.loom === 157 && gf.header.equirect.join() === "512,256" && gf.header.eye === "generic" && gf.header.registered === "brain/FLY_ENGINE_VIEW_WIP.md" && gf.header.frames === 314 && gf.header.cells === 757));
    ok("the frames are in the spec's order: frame k's cells are all 0.1 + k/1000 (the loom's first, the pass's after), to the file's quantum", holds(() => gf && [0, 1, 50, 156, 157, 158, 313].every((k) => Array.from(gf.values[k]).every((x) => near(x, 0.1 + k / 1000, gf.header.scale / 65535 + 1e-6)))));
    const dg2 = path.join(tmp, "gp2"); fs.mkdirSync(dg2); for (const q of fs.readdirSync(dg)) if (q !== "meta.json") fs.writeFileSync(path.join(dg2, q), fs.readFileSync(path.join(dg, q)));
    const og2 = path.join(tmp, "g2.fev1.gz"), rg2 = run(["--gather", dg2, "--out", og2]), g2f = fs.existsSync(og2) ? X.readFev1(fs.readFileSync(og2)) : null;
    ok("a directory with no meta.json still gathers: the record's fields are null, not missing, and the version of Mitsuba is not invented", holds(() => rg2.status === 0 && g2f && g2f.header.mitsuba === null && g2f.header.seconds === null && g2f.header.specSha256 === null && g2f.header.facePx === null && g2f.header.sub === null && g2f.header.integrator === null && g2f.header.secondsPerFrame === null));
    fs.unlinkSync(path.join(dg2, "loom-100.fep1.gz"));
    refuse(["--gather", dg2, "--out", path.join(tmp, "g3.gz")], /loom-100\.fep1\.gz is missing/, "--gather with one panorama missing");
}

// ============================================================================================================================================
sec("8. THE REAL READ (the committed file, through the command)");
{
    const have = fs.existsSync(COMMITTED);
    ok("the committed file brain/flyEyeViewMitsubaFlight.fev1.gz exists", have);
    if (have) {
        const bytes = fs.readFileSync(COMMITTED), file = X.readFev1(bytes), H = file.header;
        ok("its header: 314 frames of 757 cells, the generic eye, Mitsuba 3.9.1 with the aov integrator, faces of 512, panorama 512 x 256, sub 2, the registered 30 cm/s", holds(() => H.frames === 314 && H.cells === 757 && H.eye === "generic" && H.mitsuba === "3.9.1" && /aov/.test(H.integrator) && H.facePx === 512 && H.equirect.join() === "512,256" && H.sub === 2 && H.speed === 30 && H.counts.loom === 157 && H.counts.pass === 157), `mitsuba ${H.mitsuba}, ${H.seconds} s`);
        const sha = crypto.createHash("sha256").update(JSON.stringify(X.flightSpec()) + "\n").digest("hex");
        ok("the file was made from THIS tree's spec: the sha-256 of the spec the tool writes now is the one Mitsuba rendered from", holds(() => H.specSha256 === sha), `${String(H.specSha256).slice(0, 12)} against ${sha.slice(0, 12)}`);
        ok("every value is finite, not negative and not above the sky's luminance (a ball darker than the sky cannot make a cell brighter than it, to a thousandth)", holds(() => file.values.every((v) => Array.from(v).every((x) => Number.isFinite(x) && x >= 0 && x <= SKY * 1.001))));
        const e2 = F.makeEye();
        ok("Mitsuba's ball is where the tree's arithmetic puts it: in the last LOOM frame (a ball of 80 degrees) the darkest cell is less than half the sky, and in the PASS frames at azimuth 15, 60 and 105 the darkest cell is inside the ball's own cone (half angle + 5 degrees of the centre)", holds(() => { const last = file.values[156]; if (Math.min(...last) >= 0.5 * SKY) return false; return [157, 235, 313].every((k) => { const v = file.values[k], kk = v.indexOf(Math.min(...v)), r = spec.frames[k]; return F.angleDeg([e2.dirs[3 * kk], e2.dirs[3 * kk + 1], e2.dirs[3 * kk + 2]], F.dirOf(r.az, r.el)) <= r.theta / 2 + 5; }); }));
        ok("the first LOOM frame (a ball of 3.5 degrees): most cells are the sky (more than 700 of 757 within a tenth of a percent)", holds(() => Array.from(file.values[0]).filter((x) => Math.abs(x - SKY) < 0.001 * SKY).length > 700));
        const out = path.join(tmp, "real"), t0 = performance.now(), r = run(["--read", COMMITTED, "--out", out]), secR = (performance.now() - t0) / 1000;
        ok(`--read of the committed file exits 0 and writes mitsuba-flight.json, in ${secR.toFixed(0)} s`, r.status === 0 && fs.existsSync(path.join(out, "mitsuba-flight.json")), r.status === 0 ? "" : String(r.stderr).trim().slice(0, 200));
        const J = fs.existsSync(path.join(out, "mitsuba-flight.json")) ? JSON.parse(fs.readFileSync(path.join(out, "mitsuba-flight.json"), "utf8")) : null;
        if (J) {
            const touchN = spec.frames.reduce((s, f) => s + X.touchingCells(e2, f).length, 0);
            ok("the agreement counts every cell of every frame once: touching + free = 314 x 757, and the touching count is the one touchingCells gives frame by frame", holds(() => J.agreement.touching.n + J.agreement.free.n === 314 * 757 && J.agreement.touching.n === touchN && touchN > 1000), `${J.agreement.touching.n} touching of ${314 * 757}`);
            const K = J.key.variants, Mi = J.mitsuba.variants;
            ok("the key's readings are stage 3's of record (register 11.1): LOOM mosaic 90 spikes, first at 50.5 degrees; smooth 90, first at 42.7; RECEDE and PASS silent in both; the paper's square 50 spikes, first at 57.3", holds(() => K.mosaic.loom.spikes === 90 && near(K.mosaic.loom.firstTheta, 50.5, 0.05) && K.smooth.loom.spikes === 90 && near(K.smooth.loom.firstTheta, 42.7, 0.05) && ["mosaic", "smooth"].every((k) => K[k].recede.spikes === 0 && K[k].pass.spikes === 0) && J.key.baseline.spikes === 50 && near(J.key.baseline.firstTheta, 57.3, 0.05)));
            ok("Mitsuba's readings have the key's shape: both variants, three flights each, 157 frames in every run, and the paper's square the same (it does not depend on the eye)", holds(() => ["mosaic", "smooth"].every((k) => ["loom", "recede", "pass"].every((s) => Mi[k][s].frames === 157 && K[k][s].frames === 157)) && J.mitsuba.baseline.spikes === J.key.baseline.spikes && J.mitsuba.baseline.firstTheta === J.key.baseline.firstTheta));
            const lines = String(r.stdout).split("\n");
            ok("the report's first line names Mitsuba's version, the 314 frames and the 57 units", holds(() => lines[0] === "[flyEyeMitsubaFlight] Mitsuba 3.9.1 first hits, the engine's shade, the generic eye (757 cells); 314 frames; the answer key beside it; 57 right-side LPLC2 units"));
            const t1 = performance.now(), r2 = run(["--read", COMMITTED]), secR2 = (performance.now() - t1) / 1000;
            ok(`--read without --out prints the same report (every line but the one naming the json) and writes no json, exit 0, in ${secR2.toFixed(0)} s`, holds(() => r2.status === 0 && r2.stdout.split("\n").filter((l) => l).join("\n") === lines.filter((l) => l && !/wrote mitsuba-flight\.json/.test(l)).join("\n")));
            ok("the forecasts the command wrote are M2 to M11, each with a verdict and a text; they are the ones its stdout prints", holds(() => J.forecasts.map((q) => q.id).join() === "M2,M3,M4,M5,M6,M7,M8,M9,M10,M11" && J.forecasts.every((q) => /^(HELD|MISSED|n\/a)$/.test(q.verdict) && q.text.length > 10) && J.forecasts.every((q) => String(r.stdout).includes(`forecast ${q.id}: ${q.verdict} -- ${q.text}`))));
            ok("the controls the command wrote (added after the read): N_act's differing frames for all six runs, and a window around the loom's first spike for both variants, with the two series and the flux ratios the same length as the window", holds(() => J.controls && Object.keys(J.controls.nActDiff).sort().join() === "mosaic-loom,mosaic-pass,mosaic-recede,smooth-loom,smooth-pass,smooth-recede" && ["mosaic", "smooth"].every((k) => { const w = J.controls.windows[k], len = w.to - w.from + 1; return len >= 5 && w.key.length === len && w.mitsuba.length === len && w.fluxRatio.length === len && w.fluxRatio.every((x) => x === null || Number.isFinite(x)); })));
            // THE READ OF RECORD (register 12.1), pinned on its NUMBERS (a forecast's verdict is computed afresh and printed above, not asserted): the file, the tree and the model are fixed, so a change here is a change in what a module computes
            ok("the agreement of record: 20,232 touching and 217,466 free cell-frames, the touching median 0.006 and 95th percentile 0.342 and maximum 1.968 percent of the sky, the free maximum between 1e-5 and 1e-4, the largest of all at frame 152 cell 383", holds(() => { const A = J.agreement; return A.touching.n === 20232 && A.free.n === 217466 && near(A.touching.median, 0.006, 5e-4) && near(A.touching.p95, 0.342, 5e-3) && near(A.touching.max, 1.968, 5e-3) && A.free.max > 1e-5 && A.free.max < 1e-4 && near(A.maxAll, 1.968, 5e-3) && A.worst.frame === 152 && A.worst.cell === 383; }));
            ok("Mitsuba's readings of record: mosaic LOOM 85 spikes, first at frame 151 (46.3 degrees), N_act peak 10; smooth LOOM 90 spikes, first at frame 150 (42.7), peak 11; RECEDE and PASS silent in both", holds(() => Mi.mosaic.loom.spikes === 85 && Mi.mosaic.loom.firstFrame === 151 && near(Mi.mosaic.loom.firstTheta, 46.3, 0.05) && Mi.mosaic.loom.nActMax === 10 && Mi.smooth.loom.spikes === 90 && Mi.smooth.loom.firstFrame === 150 && near(Mi.smooth.loom.firstTheta, 42.7, 0.05) && Mi.smooth.loom.nActMax === 11 && ["mosaic", "smooth"].every((k) => Mi[k].recede.spikes === 0 && Mi[k].pass.spikes === 0) && K.mosaic.loom.firstFrame === 152 && K.smooth.loom.firstFrame === 150));
            ok("the controls of record (12.2): N_act differs between the key's values and Mitsuba's at frame 151 of the mosaic LOOM and nowhere else in the six runs", holds(() => { const d = J.controls.nActDiff; return d["mosaic-loom"].join() === "151" && ["mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"].every((id) => d[id].length === 0); }));
            ok("the render's own record reaches the forecasts: M10's text names the render's seconds and M11's the file's size in KB", holds(() => { const f = Object.fromEntries(J.forecasts.map((q) => [q.id, q])); return f.M10.text.includes(`${H.seconds.toFixed(0)} s`) && f.M11.text.includes(`${Math.round(bytes.length / 1024)} KB`) && H.seconds > 100; }));
            const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
            say(`the Mitsuba render: ${H.seconds} s for 314 frames (loom ${H.secondsPerFrame && H.secondsPerFrame.loom} s a frame, pass ${H.secondsPerFrame && H.secondsPerFrame.pass}); the file is ${(bytes.length / 1024).toFixed(0)} KB`);
            for (const l of String(r.stdout).split("\n")) if (/^\[flyEyeMitsubaFlight\]/.test(l)) say(l.replace(/^\[flyEyeMitsubaFlight\] /, ""));
            void mean;
        }
    }
}

// ============================================================================================================================================
sec("9. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
say(`forecast M12: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 9 line is the last the gate prints before its verdict)`);
ok("M12 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);

// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyEyeMitsubaFlight.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
void parseArgs;
