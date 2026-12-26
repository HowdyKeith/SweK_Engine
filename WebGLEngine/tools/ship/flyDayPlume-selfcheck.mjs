// WebGLEngine/tools/ship/flyDayPlume-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 11b, the walk up the measured plume, in the day and on the page (brain/FLY_DAY_DEMO_WIP.md
// section 20): brain/flyPlumeCopy.mjs (the copy's cells, levels, bytes and plume), tools/flyPlumeCopy.mjs (its maker and reader), vendor/plume/'s two files by size, sha256 and words, brain/flyDayPlume.mjs
// (the constants against values written here and against section 20's words; the walk against 11a's trial; the clock, the words, the rows, the claim, the Brier score), brain/flyDayPlumePage.mjs (in node, on
// stand-in canvases and clocks: the copy loaded, the three views' geometry, the pace, the act, the day's walk), brain/flyDayCpuDay.dayOnCpu's `walk` (stage 4b's try-out day, in node), the runner
// tools/flyDayPlumeRun.mjs (its pieces, and its try-out end to end in a small engine of its own with a made-up copy), the reader tools/flyDayStage11bAgg.mjs end to end on made-up records (each row both
// ways, FILES's every refusal, the lines, the command line), tools/ship/flyDay.mjs --stage 11b (a scripted page: every call a try-out or a refusal) and fly-day.html's text. The page itself is
// tools/ship/flyDayRun-selfcheck.mjs's 1o and 2n.
// NOTHING HERE RUNS A WALK IN THE REAL COPY, OR READS A RUN'S RECORD OF STAGE 11b: every walk is in a plume made up here, almost all on 11a's try-out seeds (870000001 + k); a registered seed is drawn from only
// to say which seed a walk takes, and the made-up records carry the registered seeds as data. The real copy is opened by two checks, which take its size and its sha256.
// SABOTAGE LOG: tools/flyDayPlumeSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { gunzipSync, gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), T00 = performance.now();
let n = 0, fails = 0, finished = false, TMP = null;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (TMP) fs.rmSync(TMP, { recursive: true, force: true }); if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });   // TMP: the gate's own temporary folder
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}   (${((performance.now() - T00) / 1000).toFixed(1)} s in)`);
const finish = () => { finished = true; console.log(`\n${n - fails}/${n} checks pass`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0); };
/** A list of named parts, each true or false: one check, which names the parts that failed. */
const parts = (name, list) => { const bad = list.filter(([, r]) => r !== true).map(([what]) => what); ok(`${name} (${list.length})`, bad.length === 0, bad.join("; ").slice(0, 400)); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const why = (fn) => { try { fn(); return ""; } catch (e) { return String(e.message); } };
const awhy = async (fn) => { try { await fn(); return ""; } catch (e) { return String(e.message); } };
const near = (a, b, tol = 1e-9) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= tol;
const bits = (a, b) => !!a && !!b && a.length === b.length && Array.prototype.every.call(a, (x, i) => Object.is(x, b[i]));
const sha = (b) => createHash("sha256").update(b).digest("hex");
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const P = await import("../../brain/flyPlume.mjs");
const Y = await import("../../brain/flyPlumeCopy.mjs");
const D = await import("../../brain/flyDayPlume.mjs");
const PG = await import("../../brain/flyDayPlumePage.mjs");
const Wh = await import("../../brain/flyDayWhole.mjs");
const CD = await import("../../brain/flyDayCpuDay.mjs");
const CT = await import("../flyPlumeCopy.mjs");
const RUN11 = await import("../flyPlumeRun.mjs");
const RUN = await import("../flyDayPlumeRun.mjs");
const AG = await import("../flyDayStage11bAgg.mjs");
const XF = await import("./flyDay.mjs");
const X = D.DAY_PLUME, C = Y.COPY, T0 = 870000001, R0 = 770000001, CONDS = ["FULL", "NO-ODOUR", "WIND-OFF", "ONx0", "OFFx0"], PX = 0.074;
TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "plume11b-"));

// ---- 1. the constants and the note ---------------------------------------------------------------------------------------------------------------------------------
sec("1. the constants against values written here, and section 20's words");
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), at20 = NOTE.indexOf("\n## 20. STAGE 11b REGISTRATION"), end20 = at20 < 0 ? -1 : NOTE.indexOf("\n## 21. ", at20), S20 = at20 < 0 ? "" : NOTE.slice(at20, end20 < 0 ? NOTE.length : end20);
parts("DAY_PLUME", [
    ["the registration: section 20 of the note at 2a9b226e3; integrity FILES; weighed COPY, WALKS, DAY, D3-PLUME; the claim IN-DAY", eq(X.registration, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 20, registeredAt: "2a9b226e3", integrity: ["FILES"],
        weighed: ["COPY", "WALKS", "DAY", "D3-PLUME"], claim: "IN-DAY" })],
    ["the rows in 20.3's order", eq(D.ROWS, ["FILES", "COPY", "WALKS", "DAY", "D3-PLUME"])],
    ["the forecasts", eq(X.forecasts, { FILES: 0.96, COPY: 0.8, WALKS: 0.95, DAY: 0.9, "D3-PLUME": 0.88, "IN-DAY": 0.6 })],
    ["the round", X.round === "fly-day-stage11b"],
    ["100 walks on 11a's trials 0 to 99 (770000001 on), the try-outs' from 870000001, at most 2700 samples", X.walks === 100 && X.seed0 === R0 && X.trySeed0 === T0 && X.samples === 2700],
    ["15 samples a second, ticks of 10 ms", X.hz === 15 && X.tickMs === 10],
    ["the runs' walks 0 to 19, walks 0 and 1 with every sample, the page's days 0 to 9, the try-outs 0 and 1", eq(X.shown, range(0, 19)) && eq(X.kept, [0, 1]) && eq(X.days, range(0, 9)) && eq(X.tryouts, [0, 1])],
    ["shown ten times faster; the last 20 s", X.faster === 10 && X.lastSeconds === 20],
    ["the six acts", eq(X.acts, ["morning", "walk", "forage", "threat", "chase", "evening"])],
    ["the bounds: 6.67 and 13.3 ms, 2 s, 1e-9", eq(X.bounds, { median: 6.67, p95: 13.3, readyMs: 2000, tol: 1e-9 })],
    ["2000 trials of 3600 samples", eq(X.trials, { n: 2000, samples: 3600 })],
    ["11a's record", eq(X.held.node11a, { file: "brain/flyDay-stage11a.node.json", commit: "1bdde2827", sha256: "d1968e2d3d4151a59059e76cc1e7712557e06edb317787a93e52086e8a6d9ffe" })],
    ["stage 8's record", eq(X.held.node8, { file: "brain/flyDay-stage8.node.json", commit: "81a3fee28", sha256: "78fb939449f55fb81a041b782ca2d870c97188c38c2e9eddf421994a059f9fec" })],
    ["the two run files", eq(X.files, { node: "brain/flyDay-stage11b.node.json", page: "brain/flyDay-stage11b-page.json" })],
]);
ok("the five walkers: 11a's conditions, in its order, by 20.2's names", eq(D.WALKERS, [{ cond: "FULL", label: "whole" }, { cond: "NO-ODOUR", label: "no smell" }, { cond: "WIND-OFF", label: "no steering by the wind" },
    { cond: "ONx0", label: "no response to smell arriving (ON×0)" }, { cond: "OFFx0", label: "no response to losing it (OFF×0)" }]) && eq(P.PLUME.conditions, CONDS));
ok("the two held records on disk are the committed ones (their bytes' sha256s)", ["node11a", "node8"].every((k) => sha(fs.readFileSync(path.join(ENG, X.held[k].file))) === X.held[k].sha256));
parts("COPY, the copy's format", [
    ["the note's section 20 at 2a9b226e3", C.note === "brain/FLY_DAY_DEMO_WIP.md" && C.section === 20 && C.registeredAt === "2a9b226e3"], ["its file", C.file === "vendor/plume/plume-10cms-6x6.bin"],
    ["the raw frame: 406 rows, 216 columns, 3600 frames", eq(C.raw, { rows: 406, cols: 216, frames: 3600 })], ["6 pixels of 0.74 mm a cell, 4.44 mm, at 15 frames a second", C.block === 6 && C.pxMm === 0.74 && C.cellMm === 4.44 && C.hz === 15],
    ["68 rows, 36 columns, 3600 frames, 8,812,800 cells", C.rows === 68 && C.cols === 36 && C.frames === 3600 && C.cells === 8812800],
    ["its size and sha256", eq(C.gzip, { bytes: 3526098, sha256: "77e97987b956960dfe4001a14e42f726630440a57ad5d30bac0f1baff4a21812" })],
    ["its cells' size and sha256", eq(C.unpacked, { bytes: 8812800, sha256: "3e590f234f3350bb4816b7148ab1c3056671df75cc9251d156d5b645cc5bc026" })], ["CC0, Dryad", C.data === "CC0 (Dryad, doi:10.5061/dryad.g27mq71)"]]);
{
    const f = fs.readFileSync(path.join(ENG, C.file));   // hashed here, and not unpacked
    ok("the committed copy is COPY's, by its size and sha256", f.length === 3526098 && sha(f) === C.gzip.sha256);
    const pv = read("vendor/plume/PROVENANCE.md"), miss = ["plume-10cms-6x6.bin", "https://doi.org/10.5061/dryad.g27mq71", "10302017_10cms_bounded_2.h5", "2,525,646,200 bytes", P.PLUME.file.deposit.sha256, "Licence: CC0", "tools/flyPlumeCopy.mjs",
        "means of 6 x 6 pixels (4.44 mm), in every one of the 3600 frames: 36 columns by 68 rows", "(406 = 67 x 6 + 4)", "q = round(255 sqrt(v))", "read back as (q/255)^2", "less the frame before's, mod 256", `(3,526,098 bytes): ${C.gzip.sha256}`,
        `(8,812,800 bytes): ${C.unpacked.sha256}`, "NOT ESTABLISHED"].filter((s) => !pv.includes(s));
    ok("PROVENANCE.md: the deposit, its file, the licence, the format, both sizes and sha256s, what is not established", miss.length === 0, miss.join(" | "));
    ok("nobody's link or address is in it", !/drive\.google|docs\.google|@[a-z]+\.[a-z]/i.test(pv));
}
{
    const t204 = Wh.sectionText(NOTE, "20.4") || "", fc = Object.fromEntries([...t204.matchAll(/^\| ([A-Z0-9-]+)(?: \(claim\))? \| (\d+)% \|$/gm)].map((m) => [m[1], Number(m[2]) / 100]));
    ok("20.4's forecasts table, parsed: six, each DAY_PLUME's", Object.keys(fc).length === 6 && Object.entries(X.forecasts).every(([k, v]) => fc[k] === v), JSON.stringify(fc));
    const has = (name, ps) => { const miss = ps.filter((p) => !S20.includes(p)); ok(name, miss.length === 0, miss.join(" | ").slice(0, 300)); };
    has("20.2's words: the copy", ["the means of 6 × 6 pixels (4.44 mm), in every one of the 3600 frames: 36 columns by 68 rows. The last row of cells averages the 4 pixel rows it has.", "q = round(255 √v), with v held to 0 to 1, read back as (q/255)²",
        "each frame's change from the frame before, mod 256, gzipped", "the value of the cell that holds it. Nothing is interpolated."]);
    has("20.2's words: a walk, the act and the day", ["walk k (0 to 99) is 11a's trial k, seed 770000001 + k, in the copy, by 11a's `runTrial`, unchanged. It ends at n, the first sample within 2 cm of the source (`runTrial`'s `found`, which counts the start as sample 1), or at n = 2700 (3 min) if it has not found it by then.",
        "whole (the default), no smell, no steering by the wind, no response to smell arriving (ON×0), or none to losing it (OFF×0)", "what it smells: the odour at the fly, ON and OFF, over the last 20 s", "**It is shown at ten times the pace chosen,** and the page says so.",
        "the walk comes between the morning and forage, by a switch, \"the walk upwind, before forage\". On the page it is on by default", "**Day k's walk is walk k,** by the whole walker.", "a walk of n samples takes ⌈20n/3⌉ ticks of 10 ms (a sample is 1/15 s)",
        "**Forage follows whether or not the source was found.**", "**The portrait keeps its five rings.**"]);
    has("20.2's words: the runs, the try-out and the records", ["`node tools/flyDayPlumeRun.mjs --registered --out brain/flyDay-stage11b.node.json`", "`node tools/ship/flyDay.mjs --stage 11b --out brain/flyDay-stage11b-page.json`", "in the copy, 11a's 2000 trials of each of its five conditions, 3600 samples",
        "the sha256 of every sample's x, y, heading, odour, ON and OFF (float64) and turn", "The whole walker's are shown, with every sample drawn and timed. The other four ways are computed only. Walks 0 and 1 carry every sample", "days 0 to 9 with the walk: stage 8's page days, one-eyed, on the CPU, without the song",
        "walks on the try-out seeds 870000001 and 870000002, and stage 4b's two try-out days with those walks", "`brain/flyDay-stage11a.node.json` (1bdde2827, sha256 d1968e2d…) and `brain/flyDay-stage8.node.json` (81a3fee28, sha256 78fb9394…)"]);
    has("20.3's words: the rows, the claim, the Brier score", ["PORT (FULL 1180 to 1460 of 2000), WIND-OFF (at most 100), ON×0 (at most 100) and OFF×0 (at least 60 fewer than FULL)", "The page's 100 walks (20, five ways) are node's, bit for bit: the samples, the outcome and the sha256. HOLDS on 100 of 100",
        "On days 0 to 9 with the walk (below). HOLDS on 10 of 10", "takes a median of at most 6.67 ms and a p95 of at most 13.3 ms", "And the copy is ready within 2 s", "six acts, whole from tick 0. The morning is stage 8's; then the walk, ⌈20n/3⌉ ticks; then stage 8's forage, threat, chase and evening, each later by the walk's ticks",
        "`out` is held to 1e-9 too, not to the last bit (16.8)", "- **SUPPORTED** if COPY, WALKS, DAY and D3-PLUME hold;", "- **not weighed** if FILES misses.", "**The Brier score:** over the five rows and IN-DAY (6 terms). If FILES misses, over FILES alone."]);
}
{
    const src = Object.fromEntries(["brain/flyPlumeCopy.mjs", "brain/flyDayPlume.mjs", "brain/flyDayPlumePage.mjs"].map((f) => [f, read(f).split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n")]));   // their code, not their comments
    ok("the pure modules import nothing from node and touch no page or Math.random; the page module imports nothing from node", Object.values(src).every((s) => !/from "node:|import\("node:/.test(s) && !/Math\.random/.test(s))
        && ["brain/flyPlumeCopy.mjs", "brain/flyDayPlume.mjs"].every((f) => !/\b(document|window|navigator|fetch)\b\s*[.(]/.test(src[f])));
}

// ---- 2. the copy's format, on made-up plumes ------------------------------------------------------------------------------------------------------------------------
sec("2. the copy: levels, cells, bytes and the plume read back, on made-up plumes");
{
    const lv = Y.levelOf, V = Y.VALUES;
    parts("levelOf and VALUES", [["256 values, (q/255)^2", V.length === 256 && range(0, 255).every((q) => Object.is(V[q], (q / 255) * (q / 255)))], ["a value's own level", range(0, 255).every((q) => lv(V[q]) === q)],
        ["halfway between two levels, the nearer one, either side", range(0, 254).every((q) => { const m = ((q + 0.5) / 255) ** 2; return lv(m * (1 - 1e-9)) === q && lv(m * (1 + 1e-9)) === q + 1; })],
        ["held to 0 and to 1", lv(-0.3) === 0 && lv(0) === 0 && lv(-1e-12) === 0 && lv(1) === 255 && lv(1.0001) === 255 && lv(1.9) === 255], ["not a number is refused", [NaN, Infinity, -Infinity, undefined, null].every((v) => /a cell's mean is/.test(why(() => lv(v))))]]);
}
let rs = 12345; const rnd = () => { rs = (Math.imul(rs, 1103515245) + 12345) >>> 0; return (rs >>> 8) / 16777216; };
const SMALL = { rows: 14, cols: 9, frames: 5 }, SMALLV = Float64Array.from({ length: 14 * 9 * 5 }, () => rnd() * 1.4 - 0.25), small = P.arrayPlume(SMALLV, SMALL);   // values from -0.25 to 1.15, as the raw file's go past 0 and 1
{
    const q = Y.cellsOf(small, { block: 4 }), want = [];
    for (let t = 0; t < 5; t++) for (let cx = 0; cx < 3; cx++) for (let cy = 0; cy < 4; cy++) {
        const v = []; for (let y = 4 * cy; y < Math.min(14, 4 * cy + 4); y++) for (let x = 4 * cx; x < Math.min(9, 4 * cx + 4); x++) v.push(SMALLV[(t * 9 + x) * 14 + y]);
        want.push(Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, v.reduce((a, b) => a + b, 0) / v.length)))));
    }
    ok("cellsOf: each cell the mean of its own pixels, those below 0 and above 1 as they are, [t][x][y]; the last column of cells averages the 1 it has, the last row the 2", q instanceof Uint8Array && eq(Array.from(q), want));
    const p12 = P.arrayPlume(Float64Array.from({ length: 13 * 12 * 2 }, (_, i) => (i % 17) / 17), { rows: 13, cols: 12, frames: 2 }), q6 = Y.cellsOf(p12);
    ok("cellsOf's cells are 6 x 6 unless told: 13 rows and 12 columns are 3 by 2 cells", q6.length === 3 * 2 * 2 && eq(Array.from(q6), Array.from(Y.cellsOf(p12, { block: 6 }))));
    ok("cellsOf refuses what is not a plume, and a missing value", /a plume -- arrayPlume's/.test(why(() => Y.cellsOf(null))) && /a plume/.test(why(() => Y.cellsOf({ rows: 1, cols: 1, frames: 1 }))) && /a cell's mean is NaN/.test(why(() => Y.cellsOf(P.arrayPlume(Float64Array.from([1, NaN, 0, 0]), { rows: 2, cols: 2, frames: 1 })))));
    const a = Uint8Array.from([5, 250, 3, 4, 200, 255]), d = Y.differences(a, 2);
    ok("differences: the first frame as it is, then each level less the frame before's, mod 256; undone, in place", eq(Array.from(d), [5, 250, 254, 10, 197, 251]) && Y.undoDifferences(d, 2) === d && eq(Array.from(d), Array.from(a)));
    const long = Uint8Array.from({ length: 2448 * 2 + 5 }, (_, i) => (i * 37 + (i >> 5)) & 255), dl = Y.differences(long);
    ok("a frame is 2448 levels unless told (36 x 68)", dl[2447] === long[2447] && dl[2448] === ((long[2448] - long[0]) & 255) && dl[4900] === ((long[4900] - long[2452]) & 255) && bits(Y.undoDifferences(dl), long));
    const back = Y.copyPlume(q, { ...SMALL, block: 4 }); let bad = 0;
    for (let t = 1; t <= 5; t++) for (let x = 1; x <= 9; x++) for (let y = 1; y <= 14; y++) if (!Object.is(back.at(y, x, t), Y.VALUES[want[((t - 1) * 3 + ((x - 1) >> 2)) * 4 + ((y - 1) >> 2)]])) bad++;
    ok("copyPlume: at a pixel, the value of the cell that holds it, every pixel of every frame", bad === 0 && back.kind === "copy" && back.rows === 14 && back.cols === 9 && back.frames === 5 && back.block === 4 && back.nx === 3 && back.ny === 4 && back.q === q && Object.isFrozen(back), `${bad} pixels wrong`);
    ok("copyPlume refuses levels that are not its frames' cells", [q.subarray(1), Array.from(q), null].every((z) => /levels for 5 frames of 3 x 4 cells/.test(why(() => Y.copyPlume(z, { ...SMALL, block: 4 })))));
}
/** A made-up copy of the real one's extents: a smell that widens and weakens downwind, flickering by a xorshift stream. */
function madeCells(frames) {
    const nx = 36, ny = 68, m = nx * ny, q = new Uint8Array(m * frames), base = new Float64Array(m);
    for (let cx = 0; cx < nx; cx++) for (let cy = 0; cy < ny; cy++) { const u = (cx - 17.5) / (2.5 + 0.1 * cy); base[cx * ny + cy] = Math.exp(-u * u) * (1 - 0.6 * cy / ny); }
    let h = 2463534242;
    for (let i = 0; i < q.length; i++) { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; const r = h & 255; q[i] = r < 90 ? 0 : Math.floor(base[i % m] * r); }
    return q;
}
const MQ = madeCells(3600), MADE = Y.copyPlume(MQ);
{
    const v = (t, cx, cy) => Y.VALUES[MQ[((t - 1) * 36 + cx) * 68 + cy]], at = MADE.at;
    ok("the full copy's geometry unless told: 406 x 216 pixels in 3600 frames, its corners, the cells' edges, and the last row of cells (rows 403 to 406)", MADE.rows === 406 && MADE.cols === 216 && MADE.frames === 3600 && MADE.nx === 36 && MADE.ny === 68 && at(1, 1, 1) === v(1, 0, 0)
        && at(406, 216, 3600) === v(3600, 35, 67) && at(6, 6, 9) === v(9, 0, 0) && at(7, 6, 9) === v(9, 0, 1) && at(6, 7, 9) === v(9, 1, 0) && at(402, 108, 77) === v(77, 17, 66) && at(403, 108, 77) === v(77, 17, 67));
    ok("the walker reads it at its own pixel: the source is column 108 of row 1, 10 cm downwind row 136; out of the frame it is 0", P.odourAt(MADE, 0, 0, 50) === v(50, 17, 0) && P.odourAt(MADE, 0, -10, 50) === v(50, 17, 22) && P.odourAt(MADE, 9, -10, 50) === 0 && P.odourAt(MADE, 0, -10, 3601) === v(1, 17, 22));
}

// ---- 3. the copy's maker and reader ---------------------------------------------------------------------------------------------------------------------------------
sec("3. tools/flyPlumeCopy.mjs: a plume packed, checked and read back; its refusals; its command line");
{
    const pk = CT.packedOf(small, { block: 4 }), q = Y.cellsOf(small, { block: 4 }), cc = { raw: SMALL, block: 4, rows: 4, cols: 3, gzip: pk.gzip, unpacked: pk.unpacked };
    ok("packedOf: gzip of the cells' differences; the two sizes and sha256s are the file's and the cells'", bits(gunzipSync(pk.file), Y.differences(q, 12)) && pk.gzip.bytes === pk.file.length && pk.gzip.sha256 === sha(pk.file) && pk.unpacked.bytes === 60 && pk.unpacked.sha256 === sha(q));
    const big = P.arrayPlume(Float64Array.from({ length: 120 * 100 * 6 }, (_, i) => { const z = rnd(); return z < 0.4 ? 0 : z * Math.exp(-((((i % 120) - 60) / 30) ** 2)); }), { rows: 120, cols: 100, frames: 6 }), dBig = Y.differences(Y.cellsOf(big, { block: 1 }), 12000), at9 = gzipSync(dBig, { level: 9, memLevel: 9 });
    ok("packed at the smallest setting (level 9, the largest memory), with 6 x 6 cells unless told", CT.packedOf(big, { block: 1 }).file.equals(at9) && !at9.equals(gzipSync(dBig, { level: 9 })) && !at9.equals(gzipSync(dBig, { memLevel: 9 })) && eq(CT.packedOf(small).unpacked, { bytes: 3 * 2 * 5, sha256: sha(Y.cellsOf(small, { block: 6 })) }));
    const u = CT.unpackCopy(pk.file, cc), f = path.join(TMP, "small.bin"); fs.writeFileSync(f, pk.file);
    const l = CT.loadCopy(f, cc);
    ok("unpackCopy: the plume the cells make, with the sizes and sha256s found; loadCopy the same from the file", bits(u.plume.q, q) && u.plume.block === 4 && u.plume.rows === 14 && u.plume.nx === 3 && eq([u.gzip, u.unpacked], [pk.gzip, pk.unpacked]) && bits(l.plume.q, q) && eq([l.gzip, l.unpacked], [pk.gzip, pk.unpacked]));
    const other = Buffer.from(pk.file); other[other.length - 9] ^= 1;
    parts("unpackCopy refuses", [["another file of the same size", /the copy's file is not the committed one/.test(why(() => CT.unpackCopy(other, cc)))], ["another size", /not the committed one/.test(why(() => CT.unpackCopy(pk.file.subarray(1), cc)))],
        ["a size that is not the file's, its sha256 right", /not the committed one/.test(why(() => CT.unpackCopy(pk.file, { ...cc, gzip: { ...cc.gzip, bytes: 1 } })))],
        ["other cells", /the copy's cells are not the committed ones/.test(why(() => CT.unpackCopy(pk.file, { ...cc, unpacked: { ...cc.unpacked, sha256: "0".repeat(64) } })))], ["another number of cells", /cells are not the committed ones/.test(why(() => CT.unpackCopy(pk.file, { ...cc, unpacked: { ...cc.unpacked, bytes: 61 } })))]]);
    const A = CT.argsOf;
    parts("its command line", [["--plume and --out", eq(A(["--out", "o", "--plume", "d"]), { dir: "d", out: "o" })], ["either missing", /--plume <dir> --out <file>/.test(why(() => A(["--plume", "d"]))) && /--plume <dir> --out <file>/.test(why(() => A(["--out", "o"]))) && /--plume <dir>/.test(why(() => A([])))],
        ["unknown", /unknown argument --block/.test(why(() => A(["--plume", "d", "--out", "o", "--block", "4"])))], ["twice", /--out takes one value, once/.test(why(() => A(["--out", "o", "--out", "p", "--plume", "d"])))],
        ["no value", /--out takes one value/.test(why(() => A(["--plume", "d", "--out"]))) && /--plume takes one value/.test(why(() => A(["--plume", "--out", "o"])))]]);
    const node = (args) => spawnSync(process.execPath, [path.join(ENG, "tools/flyPlumeCopy.mjs"), ...args], { encoding: "utf8", timeout: 120000 });
    const dir = path.join(TMP, "notDeposit"), out = path.join(TMP, "copy.bin"); fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, "header.json"), JSON.stringify({ shape: [3600, 216, 406], dtype: "float32", source: "made-up.h5", sourceSha256: "0".repeat(64), sourceBytes: 1, raw: "plume.raw", rawBytes: 4 }));
    const r1 = node(["--plume", dir, "--out", out]), r2 = node(["--plume", dir, "--out", f]);
    ok("the command reads the deposit's file only, and overwrites nothing", r1.status !== 0 && r1.stderr.includes("the registered run reads the deposit's file only") && !fs.existsSync(out) && r2.status !== 0 && r2.stderr.includes("exists; it is not overwritten") && fs.readFileSync(f).equals(pk.file));
    const src = read("tools/flyPlumeCopy.mjs");
    ok("it makes the copy twice, refuses two that differ, and says whether it is the committed one (its text)", src.includes("const a = packedOf(plume), b = packedOf(plume);") && src.includes("if (!a.file.equals(b.file) || a.unpacked.sha256 !== b.unpacked.sha256) throw new Error(") && src.includes("loadPlume(resolve(dir), { registered: true })")
        && src.includes('writeFileSync(resolve(out), a.file, { flag: "wx" });') && src.includes("const same = a.gzip.sha256 === C.COPY.gzip.sha256 && a.unpacked.sha256 === C.COPY.unpacked.sha256;") && src.includes('${same ? "the committed copy" : "NOT the committed copy"}'));
}

// ---- 4. the walk ------------------------------------------------------------------------------------------------------------------------------------------------------
sec("4. a walk against 11a's trial, in the made-up copy on 11a's try-out seeds; its clock, record and words");
const shaOfWalk = (tr) => { const h = createHash("sha256"); for (const f of ["x", "y", "heading", "odour", "on", "off"]) h.update(Buffer.from(tr[f].buffer, tr[f].byteOffset, 8 * tr[f].length)); h.update(Buffer.from(tr.turn)); return h.digest("hex"); };
/** The gate's own walk: 11a's trial, cut at the first sample within 2 cm, or 2700. */
const ownWalk = (k, seed, cond) => {
    const r = P.runTrial(seed, { plume: MADE, cond, samples: 3600, trace: true }), m = r.found > 0 && r.found <= 2700 ? r.found : 2700, t = Object.fromEntries(["x", "y", "heading", "odour", "on", "off", "turn"].map((f) => [f, r.trace[f].slice(0, m)]));
    let ticks = 0; while (3 * ticks < 20 * m) ticks++;
    return { k, seed, cond, n: m, found: r.found > 0 && r.found <= 2700, ticks, left: Math.hypot(t.x[m - 1], t.y[m - 1]), sha256: shaOfWalk(t), t };
};
const OWN = range(0, 3).flatMap((k) => CONDS.map((cond) => ownWalk(k, T0 + k, cond))), ownOf = (k, cond = "FULL") => OWN.find((w) => w.k === k && w.cond === cond);
{
    ok("the made-up walks hold both outcomes: walk 0's fly does not find the source, walk 1's and 2's do", !ownOf(0).found && ownOf(1).found && ownOf(2).found && ownOf(0).n === 2700, OWN.filter((w) => w.cond === "FULL").map((w) => w.n).join(", "));
    const bad = [], keys = ["k", "seed", "cond", "n", "found", "ticks", "left", "trace"];
    for (const o of OWN) {
        const w = D.walkOf(MADE, { k: o.k, seed: o.seed, cond: o.cond });
        if (!eq(Object.keys(w), keys) || w.k !== o.k || w.seed !== o.seed || w.cond !== o.cond || w.n !== o.n || w.found !== o.found || w.ticks !== o.ticks || !near(w.left, o.left, 1e-12) || !["x", "y", "heading", "odour", "on", "off", "turn"].every((f) => bits(w.trace[f], o.t[f]))) bad.push(`${o.k} ${o.cond}`);
    }
    ok(`walkOf is 11a's trial cut at its end, on ${OWN.length} walks: its samples, outcome, ticks, last distance and every sample, bit for bit`, bad.length === 0, bad.join(", "));
    const w1 = D.walkOf(MADE, { k: 1, seed: T0 + 1 }), last = w1.n - 1;
    ok("a found walk ends at the first sample within 2 cm: every one before it is farther", D.farOf(w1.trace, last) <= 2 && w1.left === D.farOf(w1.trace, last) && range(0, last - 1).every((i) => D.farOf(w1.trace, i) > 2) && near(D.farOf(w1.trace, 5), Math.hypot(w1.trace.x[5], w1.trace.y[5]), 1e-12));
    const s5 = D.walkOf(MADE, { k: 1, seed: T0 + 1, samples: 500 });
    ok("cut short, a walk is its own beginning (the trial is causal)", s5.n === 500 && s5.found === false && s5.ticks === 3334 && bits(s5.trace.x, w1.trace.x.slice(0, 500)) && bits(s5.trace.off, w1.trace.off.slice(0, 500)));
    ok("the whole walker unless told, and walk k's own registered seed", w1.cond === "FULL" && (() => { const w = D.walkOf(MADE, { k: 3, samples: 1 }); return w.seed === R0 + 3 && w.n === 1; })());
    const pt = D.partsOf(w1), all = Buffer.concat(pt.map((p) => Buffer.from(p))), m = w1.n;
    ok("the bytes a walk's sha256 is over: x, y, heading, odour, ON and OFF as little-endian float64s, then the turns, 49 a sample", eq(D.COLUMNS, ["x", "y", "heading", "odour", "on", "off"]) && pt.length === 7 && all.length === 49 * m
        && ["x", "y", "heading", "odour", "on", "off"].every((f, j) => [0, 1, 77, m - 1].every((i) => Object.is(all.readDoubleLE(8 * (j * m + i)), w1.trace[f][i]))) && all.subarray(48 * m).equals(Buffer.from(w1.trace.turn)) && sha(all) === ownOf(1).sha256);
    ok("recordOf: the eight fields a run's file keeps, in order", eq(D.recordOf(w1, "ab"), { k: 1, seed: T0 + 1, cond: "FULL", n: w1.n, found: true, ticks: w1.ticks, left: w1.left, sha256: "ab" }));
    parts("walkSeed", [["walk k is 11a's trial k", range(0, 99).every((k) => D.walkSeed(k) === R0 + k)], ["a try-out's, 11a's try-out trial k", range(0, 99).every((k) => D.walkSeed(k, true) === T0 + k)], ["0 to 99 only", [-1, 100, 1.5, "3", null, undefined].every((k) => /a walk is 0\.\.99/.test(why(() => D.walkSeed(k))) && /a walk is 0\.\.99/.test(why(() => D.walkSeed(k, true))))]]);
    ok("ticksOf: the least whole number of 10 ms ticks that holds n samples of 1/15 s, for every n to 3600", range(1, 3600).every((m1) => { const t = D.ticksOf(m1); return Number.isInteger(t) && 3 * t >= 20 * m1 && 3 * (t - 1) < 20 * m1; }) && D.ticksOf(2700) === 18000 && D.ticksOf(1) === 7);
}
const REG = range(0, 19).flatMap((k) => CONDS.map((cond) => ({ k, seed: R0 + k, cond }))), TRY = [0, 1].flatMap((k) => CONDS.map((cond) => ({ k, seed: T0 + k, cond })));
{
    const pw = D.pageWalks(false), pt = D.pageWalks(true);
    ok("the runs' walks: 0 to 19, each of the five ways, walk by walk; the try-out's, 0 and 1", eq(D.runWalks(false), REG) && eq(D.runWalks(), REG) && eq(D.runWalks(true), TRY));
    ok("the page's: the same, the whole walker's shown and the other four computed only, walks 0 and 1 with every sample", eq(pw.map(({ k, seed, cond }) => ({ k, seed, cond })), REG) && pw.every((w) => w.show === (w.cond === "FULL") && w.every === (w.k < 2)) && eq(pt.map(({ k, seed, cond }) => ({ k, seed, cond })), TRY)
        && pt.every((w) => w.show === (w.cond === "FULL") && w.every === true) && eq(D.pageWalks(), pw));
    const a = { k: 3, seed: 5, cond: "FULL", n: 100, found: true, ticks: 667, left: 1.5, sha256: "aa" }, F = ["k", "seed", "cond", "n", "found", "ticks", "sha256"];
    ok("sameWalk: the walk, its samples, outcome, ticks and sha256, each one; a field missing on both is not the same", D.sameWalk(a, { ...a, left: 9 }) === true && F.every((f) => D.sameWalk(a, { ...a, [f]: "other" }) === false && (() => { const x = { ...a }, y = { ...a }; delete x[f]; delete y[f]; return D.sameWalk(x, y) === false; })())
        && !D.sameWalk(a, null) && !D.sameWalk(null, a) && !D.sameWalk(undefined, undefined));
}
const five = (f = 5707, t = 212) => [["morning", 1000], ["forage", f], ["threat", t], ["chase", 800], ["evening", 500]].reduce((a, [act, k]) => { const from = a.length ? a[a.length - 1].to + 1 : 0; a.push({ act, from, to: from + k - 1, ticks: k, absent: false }); return a; }, []);
{
    const c5 = five(), before = JSON.stringify(c5), c6 = D.clockWithWalk(c5, 6153), want = [["morning", 0, 999, 1000], ["walk", 1000, 7152, 6153], ["forage", 7153, 12859, 5707], ["threat", 12860, 13071, 212], ["chase", 13072, 13871, 800], ["evening", 13872, 14371, 500]]
        .map(([act, from, to, ticks]) => ({ act, from, to, ticks, absent: false }));
    ok("clockWithWalk: the walk after the morning, every later act as many ticks later; the five-act clock is left as it was", eq(c6, want) && JSON.stringify(c5) === before);
    const br = (f) => { const c = JSON.parse(JSON.stringify(want)); f(c); return D.clockOk6(c); };
    ok("clockOk6: six acts, in order, contiguous from tick 0", D.clockOk6(want) === true && br((c) => { c[1].ticks = 0; c[1].to = 999; c.slice(2).forEach((s) => { s.from -= 6153; s.to -= 6153; }); }) === true);
    parts("clockOk6 refuses", [["the five-act day", D.clockOk6(c5) === false], ["no clock", D.clockOk6(null) === false], ["seven acts", br((c) => { c.push(c[5]); }) === false], ["five of the six", br((c) => { c.pop(); }) === false], ["two acts swapped", br((c) => { [c[1].act, c[2].act] = [c[2].act, c[1].act]; }) === false],
        ["a gap", br((c) => { for (const s of c.slice(3)) { s.from++; s.to++; } }) === false], ["a start that is not tick 0", br((c) => { for (const s of c) { s.from++; s.to++; } }) === false], ["ticks that are not its span", br((c) => { c[2].ticks++; }) === false], ["the last act's ticks one too many", br((c) => { c[5].ticks++; }) === false], ["an end one tick late, the next start right", br((c) => { c[2].to++; }) === false],
        ["a negative act", br((c) => { c[1].ticks = -5; c[1].to = 994; c.slice(2).forEach((s) => { s.from -= 6158; s.to -= 6158; }); }) === false], ["an absent act with ticks", br((c) => { c[3].absent = true; }) === false], ["an act missing", br((c) => { c[4] = null; }) === false]]);
}
{
    const s1910 = Wh.sectionText(NOTE, "19.10") || "";
    ok("the strip's quotes are 19.10's own words", eq(D.STRIP.verdicts.map((v) => [v.section, v.quote]), [["19.10", "The verdict: SUPPORTED"], ["19.10", "the port reproduces the published model in the measured plume"]]) && D.STRIP.verdicts.every((v) => s1910.includes(v.quote)));
    ok("the strip's line, word for word (20.2): the walker a published model and not a circuit, the wind handed to it, the plume measured and in a small copy, the paper's vinegar, no shared world, 19.10's verdict", D.stripLine() === "The walker is a published model fitted to walking flies' behaviour (Álvarez-Salvado et al. 2018), "
        + "not a circuit of neurons, and the wind's direction is handed to it. The plume is a measured one, acetone in a wind tunnel at 10 cm/s, in a small copy; the paper's flies followed vinegar. The source is not forage's food: the acts share no world. "
        + "Registered, for the whole plume in node: The verdict: SUPPORTED (section 19.10); the port reproduces the published model in the measured plume (section 19.10).");
    const w = { k: 4, seed: 9, cond: "FULL", n: 993, found: true, left: 1.234 }, z = (o) => D.walkWords({ ...w, ...o });
    parts("walkWords", [["found", z({}) === "walk 4 (seed 9), the walker whole: it found the source in 66.2 s of the fly's time (993 samples)"], ["not found", z({ n: 2700, found: false, left: 12.345 }) === "walk 4 (seed 9), the walker whole: it did not find the source in 180.0 s of the fly's time; it ended 12.3 cm from it"],
        ["a walker with a part taken away", z({ cond: "OFFx0" }).startsWith("walk 4 (seed 9), the walker with no response to losing it (OFF×0): it found") && z({ cond: "NO-ODOUR" }).startsWith("walk 4 (seed 9), the walker with no smell: ")], ["stopped", z({ early: true, shown: 30 }) === "walk 4 (seed 9), the walker whole: stopped after 2.0 s of the fly's time (30 samples)"],
        ["no such walker", /no walker FAST/.test(why(() => z({ cond: "FAST" })))]]);
}
{
    const trials = (c, m = 2000) => Array.from({ length: m }, (_, i) => ({ found: i < c ? 900 : i < c + 40 ? 3000 : 0 }));   // 40 more find it in the fourth minute, which do not count
    const run = (c) => ({ seeds: { trials: 2000 }, plume: { stats: { axes: { source: 0, cm10: 1, cm25: 2 } } }, conditions: Object.fromEntries(CONDS.map((k) => [k, { trials: trials(k in c ? c[k] : { FULL: 1234, "NO-ODOUR": 2000, "WIND-OFF": 8, ONx0: 0, OFFx0: 1140 }[k]) }])) });
    const H = (c) => D.copyOf(run(c)), h0 = H({});
    ok("copyOf: 19.3's four weighed rules in the copy, and the counts by 3 min; its plume's axes and NO-ODOUR are not asked", h0.held === true && eq(h0.rows, { PORT: true, "WIND-OFF": true, "ON×0": true, "OFF×0": true }) && eq(h0.counts, { FULL: 1234, "NO-ODOUR": 2000, "WIND-OFF": 8, ONx0: 0, OFFx0: 1140 })
        && eq(h0.bounds, { port: [1180, 1460], noOdour: 20, windOff: 100, onX0: 100, offX0: 60 }));
    parts("copyOf at its bounds", [["FULL 1180 and 1460 hold", H({ FULL: 1180, OFFx0: 1000 }).held && H({ FULL: 1460 }).held], ["1179 and 1461 miss", !H({ FULL: 1179, OFFx0: 1000 }).held && !H({ FULL: 1461 }).rows.PORT && !H({ FULL: 1461 }).held], ["WIND-OFF 100 and 101", H({ "WIND-OFF": 100 }).held && !H({ "WIND-OFF": 101 }).held],
        ["ON×0 100 and 101", H({ ONx0: 100 }).held && !H({ ONx0: 101 }).held && !H({ ONx0: 101 }).rows["ON×0"]], ["OFF×0 60 fewer and 59", H({ OFFx0: 1174 }).held && !H({ OFFx0: 1175 }).held]]);
    ok("drawOf: each sample's drawing with its share of the computing", eq(D.drawOf({ n: 4, computeMs: 2, draw: [1, 2, 3, 4] }), [1.5, 2.5, 3.5, 4.5]));
    const base = { files: true, copy: true, walks: 100, walksOf: 100, days: 10, daysOf: 10, median: 6.67, p95: 13.3, ready: 2000 }, R = (o) => D.rowsOf({ ...base, ...o });
    ok("rowsOf at its bounds: all five hold", eq(R({}), { FILES: true, COPY: true, WALKS: true, DAY: true, "D3-PLUME": true }));
    parts("rowsOf misses", [["FILES", R({ files: false }).FILES === false && R({ files: 1 }).FILES === false], ["COPY", R({ copy: false }).COPY === false && R({ copy: "yes" }).COPY === false], ["99 walks of 100", R({ walks: 99 }).WALKS === false], ["95 of 95", R({ walks: 95, walksOf: 95 }).WALKS === false],
        ["9 days of 10", R({ days: 9 }).DAY === false], ["9 of 9", R({ days: 9, daysOf: 9 }).DAY === false], ["the median", R({ median: 6.671 })["D3-PLUME"] === false], ["the p95", R({ p95: 13.301 })["D3-PLUME"] === false], ["the copy's time", R({ ready: 2000.1 })["D3-PLUME"] === false],
        ["no median, p95 or time", ["median", "p95", "ready"].every((f) => [null, undefined, NaN, "1"].every((v) => R({ [f]: v })["D3-PLUME"] === false))], ["each miss is its own", eq(R({ walks: 99 }), { FILES: true, COPY: true, WALKS: false, DAY: true, "D3-PLUME": true })]]);
    const all = R({}), cl = D.claimOf(all), W = ["COPY", "WALKS", "DAY", "D3-PLUME"], b1 = D.brierOf(all, cl), lost = { ...all, DAY: false }, b2 = D.brierOf(lost, D.claimOf(lost)), nof = { FILES: false }, b3 = D.brierOf(nof, D.claimOf(nof));
    ok("claimOf: SUPPORTED if the four weighed rows hold, NOT SUPPORTED if any one misses, not weighed if FILES misses", eq(cl, { weighed: true, "IN-DAY": "SUPPORTED" }) && W.every((r) => eq(D.claimOf({ ...all, [r]: false }), { weighed: true, "IN-DAY": "NOT SUPPORTED" })) && eq(D.claimOf({ ...all, FILES: false }), { weighed: false, "IN-DAY": "NOT WEIGHED" }) && eq(D.claimOf(nof), { weighed: false, "IN-DAY": "NOT WEIGHED" }));
    ok("brierOf: 6 terms, 0.2285 / 6 if all hold; one row and the claim lost; FILES alone if it missed", b1.terms === 6 && near(b1.score, 0.2285 / 6, 1e-12) && b2.terms === 6 && near(b2.score, (0.0016 + 0.04 + 0.0025 + 0.81 + 0.0144 + 0.36) / 6, 1e-12) && b3.terms === 1 && near(b3.score, 0.9216, 1e-12) && eq(Object.keys(b1.each), [...D.ROWS, "IN-DAY"]));
}

// ---- 5. the page module, in node ------------------------------------------------------------------------------------------------------------------------------------
sec("5. the page module in node: the copy loaded, checked and timed");
/** A stand-in 2D canvas: its paths, texts, images and rectangles, each with the style it was drawn in; `clock` moves on by 1 a stroke. With keep false it only counts. */
function standIn(w, h, { clock = null, keep = true } = {}) {
    const cv = { width: w, height: h, ink: [], texts: [], images: [], rects: [], boxes: [], times: [], calls: 0, puts: 0, image: null }, o = {}; let pth = [], dash = [], depth = 0;
    const style = () => ({ stroke: o.strokeStyle, fill: o.fillStyle, width: o.lineWidth, alpha: o.globalAlpha, dash: dash.slice(), depth }), put = (op) => { if (keep) cv.ink.push({ op, path: pth, ...style() }); };
    const F = { beginPath: () => { pth = []; }, moveTo: (x, y) => { if (keep) pth.push(["M", x, y]); }, lineTo: (x, y) => { if (keep) pth.push(["L", x, y]); }, arc: (...a) => { if (keep) pth.push(["A", ...a]); }, rect: (...a) => { if (keep) pth.push(["R", ...a]); }, closePath: () => { if (keep) pth.push(["Z"]); },
        stroke: () => { put("stroke"); if (clock) clock.t += 1; }, fill: () => put("fill"), clip: () => put("clip"), save: () => { depth++; }, restore: () => { depth--; }, setLineDash: (a) => { dash = a.slice(); }, fillText: (s, x, y) => { if (keep) cv.texts.push({ s, x, y, align: o.textAlign, fill: o.fillStyle, alpha: o.globalAlpha }); if (/^[0-9.]+ s$/.test(s)) cv.times.push(s); },
        fillRect: (...a) => { if (keep) cv.rects.push({ a, fill: o.fillStyle, alpha: o.globalAlpha }); }, strokeRect: (...a) => { if (keep) cv.boxes.push(a); }, createImageData: (a, b) => ({ width: a, height: b, data: new Uint8ClampedArray(4 * a * b) }),
        putImageData: (im, x, y) => { cv.image = im; cv.puts++; cv.putAt = [x, y]; }, drawImage: (...a) => { if (keep) cv.images.push({ a, depth, smooth: o.imageSmoothingEnabled }); } };
    const ctx = new Proxy(o, { get: (t, k) => { if (k in F) { cv.calls++; return F[k]; } return t[k]; }, set: (t, k, v) => { t[k] = v; return true; } });
    cv.getContext = (kind) => (kind === "2d" ? ctx : null);
    return cv;
}
const three = (o) => ({ world: standIn(480, 270, o), eye: standIn(480, 270, o), gf: standIn(480, 120, o) });
{
    const text = Buffer.from("a made-up file ".repeat(500));
    ok("gunzip gives the bytes gzipped", Buffer.from(await PG.gunzip(gzipSync(text))).equals(text));
    const pk = CT.packedOf(small, { block: 4 }), cc = { file: "vendor/made/up.bin", raw: SMALL, block: 4, rows: 4, cols: 3, gzip: pk.gzip, unpacked: pk.unpacked }, asked = [];
    const F = (b, o = {}) => async (u) => { asked.push(u); return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ...o }; };
    const ticks = [0, 10, 30, 60, 100], now = () => ticks.shift(), r = await PG.loadCopy({ fetchFn: F(pk.file), copy: cc, now });
    ok("loadCopy: the copy fetched from the engine's origin, its plume node's own, its two sizes and sha256s", asked[0] === "/vendor/made/up.bin" && bits(r.plume.q, Y.cellsOf(small, { block: 4 })) && r.plume.rows === 14 && r.plume.block === 4 && eq([r.gzip, r.unpacked], [pk.gzip, pk.unpacked]));
    ok("its times by part: the fetch, the file's sha256, the unpacking, the cells' sha256, the whole", eq(r.ms, { fetch: 10, check: 20, unpack: 30, checkUnpacked: 40, total: 100 }) && ticks.length === 0);
    await PG.loadCopy({ fetchFn: F(pk.file), copy: cc, root: "/there/" });
    const bad = async (b, c = cc, o = {}) => awhy(() => PG.loadCopy({ fetchFn: F(b, o), copy: c })), flip = Buffer.from(pk.file); flip[flip.length - 9] ^= 1;
    parts("loadCopy: the root asked, and its refusals", [["from another root", asked[1] === "/there/vendor/made/up.bin"], ["a file that is not there", /up\.bin answered 404/.test(await bad(pk.file, cc, { ok: false, status: 404 }))], ["another file of the same size", /up\.bin as fetched: \d+ bytes, sha256 [0-9a-f]{64}, not the committed copy's/.test(await bad(flip))],
        ["another size", /as fetched/.test(await bad(pk.file, { ...cc, gzip: { ...cc.gzip, bytes: 7 } }))], ["cells short of their number", /unpacks to 60 bytes, not 61/.test(await bad(pk.file, { ...cc, unpacked: { ...cc.unpacked, bytes: 61 } }))],
        ["other cells", /up\.bin unpacked: 60 bytes/.test(await bad(pk.file, { ...cc, unpacked: { ...cc.unpacked, sha256: "0".repeat(64) } }))]]);
}
sec("5b. the page module's pictures: the plume's, and the three views' geometry");
{
    ok("topOf: the least of 0.1 to 0.6 by tenths, 0.8 and 1, times a power of 10, that holds it", [[0, 0.1], [-1, 0.1], [NaN, 0.1], [0.05, 0.1], [0.1, 0.1], [0.11, 0.2], [0.29, 0.3], [0.45, 0.5], [0.51, 0.6], [0.61, 0.8], [0.81, 1], [1, 1], [1.01, 2], [7, 8], [8.01, 10], [35, 40], [61, 80], [100.1, 200]].every(([v, w]) => near(PG.topOf(v), w, 1e-12)));
    ok("one colour to a thing: the smell, the fly, the source; the page's own ink", eq(PG.COL, { bg: "#05070b", ink: "#cfd8e3", dim: "#7a8797", grid: "#1c2633", smell: "#ef6f8f", fly: "#8fd0ff", source: "#ffd166" }));
    let made = null; const pic = PG.pictureOf(MADE, (w, h) => (made = standIn(w, h))), bad = [];
    for (const t of [1, 2, 1500, 3600]) {
        const c = pic.at(t), d = made.image.data;
        for (let cx = 0; cx < 36; cx++) for (let cy = 0; cy < 68; cy++) { const i = 4 * (cx * 68 + 67 - cy); if (d[i + 3] !== MQ[((t - 1) * 36 + cx) * 68 + cy] || d[i] !== 0xef || d[i + 1] !== 0x6f || d[i + 2] !== 0x8f) bad.push(`${t} ${cx} ${cy}`); }
        if (c !== made || !eq(made.putAt, [0, 0])) bad.push(`${t} canvas`);
    }
    ok("the plume's picture: a pixel a cell, 68 by 36, upwind to the right and x downwards, the smell's colour with the cell's level as its opacity", made.width === 68 && made.height === 36 && made.image.width === 68 && made.image.height === 36 && made.puts === 4 && pic.canvas === made && bad.length === 0, bad.slice(0, 3).join(", "));
    const kept = globalThis.document, own = []; globalThis.OffscreenCanvas = function (w, h) { return (own[0] = standIn(w, h)); };
    const p1 = PG.pictureOf(MADE); delete globalThis.OffscreenCanvas; globalThis.document = { createElement: (tag) => (own[1] = Object.assign(standIn(0, 0), { tag })) };
    const p2 = PG.pictureOf(MADE); if (kept === undefined) delete globalThis.document; else globalThis.document = kept;
    ok("its canvas is the browser's own, off the page, or one it makes where there is none", p1.canvas === own[0] && own[0].width === 68 && own[0].height === 36 && p2.canvas === own[1] && own[1].tag === "canvas" && own[1].width === 68 && own[1].height === 36);
    const v = new PG.View(480, 270), s0 = 480 / 36.9;
    ok("the view from above begins as the plume and a little round it: 34.5 cm downwind to 2.4 upwind across, the source's line in the middle, one scale both ways", near(v.X(-34.5), 0) && near(v.X(2.4), 480) && near(v.Y(0), 135) && near(v.X(1) - v.X(0), s0) && near(v.Y(1) - v.Y(0), s0) && near(v.s, s0));
    v.take(3, -20); const same0 = near(v.s, s0) && near(v.X(2.4), 480);
    v.take(15, -20); const s1 = v.s, lo = -36.9 * 270 / 480 / 2, wide = near(s1, 270 / (16 - lo)) && near(v.Y(16), 270) && near(v.Y(lo), 0) && near(v.X((-34.5 + 2.4) / 2), 240);
    v.take(-14, -60); const both = near(v.s, Math.min(480 / 63.4, 270 / 31)) && near(v.X(-29.3), 240) && near(v.Y(0.5), 135); const s2 = v.s; v.take(0, -10);
    const u = new PG.View(480, 270); u.take(0, 9); const up = near(u.s, 480 / 44.5) && near(u.X(10), 480) && near(u.X(-34.5), 0) && near(u.Y(0), 135);
    ok("it widens to hold a point with 1 cm to spare, on every side (upwind of the source too), keeps its middle, and never narrows", same0 && wide && both && up && s2 < s1 && v.s === s2, [s0, s1, s2].map((z) => z.toFixed(3)).join(", "));
}
const seg = (cv, color, op = "stroke") => cv.ink.filter((k) => k.op === op && (op === "stroke" ? k.stroke : k.fill) === color);
const said = (cv, s) => cv.texts.find((t) => t.s === s);
{
    const w = D.walkOf(MADE, { k: 1, seed: T0 + 1 }), T = w.trace, i = 400, cvs = three(), made = [], V = PG.viewsOf(cvs, { plume: MADE, walk: w, canvasOf: (a, b) => { const c = standIn(a, b); made.push(c); return c; } });
    V.draw(i);
    const cv = cvs.world, view = V.view, own = new PG.View(480, 270); for (let j = 0; j <= i; j++) own.take(T.x[j], T.y[j]);
    ok("the view holds every point of the path so far, and none to come", near(view.s, own.s, 0) && view.X(-7) === own.X(-7) && view.Y(3) === own.Y(3));
    const [im] = cv.images, [c, dx, dy, dw, dh] = im ? im.a : [], X1 = (y) => view.X(y), Y1 = (x) => view.Y(x);
    ok("the plume's picture lies where its cells are: row r of the raw frame is (r - 1) pixels downwind of the source, column 108 its line", cv.images.length === 1 && c === made[0] && made[0].puts === 1 && im.smooth === true && im.depth === 1 && [0, 5, 67].every((cy) => near(dx + (67 - cy) * dw / 68, X1(-(6 * cy + 5.5) * PX)) && near(dx + (68 - cy) * dw / 68, X1(-(6 * cy - 0.5) * PX)))
        && [0, 17, 35].every((cx) => near(dy + cx * dh / 36, Y1((6 * cx + 0.5 - 108) * PX)) && near(dy + (cx + 1) * dh / 36, Y1((6 * cx + 6.5 - 108) * PX))));
    const d0 = made[0].image.data; let frameOk = true; for (let cy = 0; cy < 68; cy++) if (d0[4 * (17 * 68 + 67 - cy) + 3] !== MQ[(i * 36 + 17) * 68 + cy]) frameOk = false;
    ok("it is the frame of the fly's own moment: sample 401 is frame 401", frameOk);
    const clip = cv.ink.find((k) => k.op === "clip"), edge = [X1(-405.5 * PX), Y1((0.5 - 108) * PX), 406 * PX * view.s, 216 * PX * view.s];
    ok("cut at the raw frame's own edges (its last row of cells is 4 pixels), and outlined there", !!clip && clip.path.length === 1 && clip.path[0][0] === "R" && clip.path[0].slice(1).every((z, j) => near(z, edge[j], 1e-9)) && cv.boxes.length === 1 && cv.boxes[0].every((z, j) => near(z, edge[j], 1e-9)));
    const ring = seg(cv, PG.COL.source)[0], dot = seg(cv, PG.COL.source, "fill")[0];
    ok("the source and its 2 cm circle, drawn over the plume and not cut with it", !!ring && ring.depth === 0 && ring.alpha === 1 && eq(ring.path[0].slice(0, 1), ["A"]) && near(ring.path[0][1], X1(0)) && near(ring.path[0][2], Y1(0)) && near(ring.path[0][3], 2 * view.s) && !!dot && near(dot.path[0][1], X1(0)) && near(dot.path[0][2], Y1(0)));
    const line = seg(cv, PG.COL.fly)[0], idx = [...range(0, 133).map((j) => 3 * j), i], pts = line ? line.path : [];
    ok("its path so far: every third sample from the first, and the fly's own place", pts.length === idx.length && pts.every(([m, a, b], j) => m === (j ? "L" : "M") && near(a, X1(T.y[idx[j]])) && near(b, Y1(T.x[idx[j]]))), `${pts.length} points`);
    const tri = seg(cv, PG.COL.fly, "fill")[0], h = T.heading[i] * Math.PI / 180, fx = X1(T.y[i]), fy = Y1(T.x[i]), P3 = tri ? tri.path.filter((p) => p[0] !== "Z") : [];
    ok("the fly points along its heading, (sin h, -cos h) in (x, y): upwind is to the right, and x is down", P3.length === 3 && tri.alpha === 1 && near(P3[0][1], fx - 9 * Math.cos(h)) && near(P3[0][2], fy + 9 * Math.sin(h)) && [1, 2].every((j) => near(Math.hypot(P3[j][1] - fx, P3[j][2] - fy), 0.62 * 9) && (P3[j][1] - fx) * -Math.cos(h) + (P3[j][2] - fy) * Math.sin(h) < 0));
    const mv = range(0, w.n - 2).filter((j) => Math.hypot(T.x[j + 1] - T.x[j], T.y[j + 1] - T.y[j]) > 1e-3 && [T.x[j + 1] - T.x[j], T.y[j + 1] - T.y[j]].some((z) => Math.abs(z) > 1e-3));
    ok("and that is the way it walks: every step it takes is along its heading", mv.length > 100 && mv.every((j) => { const a = T.heading[j] * Math.PI / 180, sx = T.x[j + 1] - T.x[j], sy = T.y[j + 1] - T.y[j], r = Math.hypot(sx, sy); return near(sx / r, Math.sin(a), 1e-9) && near(sy / r, -Math.cos(a), 1e-9); }), `${mv.length} steps`);
    const start = cv.ink.find((k) => k.op === "fill" && k.fill === PG.COL.dim && k.path[0][0] === "A"), bar = seg(cv, PG.COL.dim).find((k) => k.width === 2);
    ok("its start is marked; a 5 cm length drawn to scale", !!start && near(start.path[0][1], X1(T.y[0])) && near(start.path[0][2], Y1(T.x[0])) && !!bar && near(bar.path[1][1] - bar.path[0][1], 5 * view.s) && bar.path[0][2] === bar.path[1][2] && !!said(cv, "5 cm"));
    const wd = said(cv, "← the wind, 10 cm/s"), tm = said(cv, "26.7 s"), sr = said(cv, "the source"), ramp = cv.rects.filter((k) => k.fill === PG.COL.smell);
    ok("the words: the wind (blowing to the left), the time of the fly, the source, and the smell's scale from none to full", !!wd && wd.x === 8 && !!tm && tm.align === "right" && tm.fill === PG.COL.ink && !!sr && sr.x <= 450 && !!said(cv, "the smell, none to full strength (a square-root scale)") && ramp.length === 40 && ramp.every((k, j) => near(k.alpha, (j + 0.5) / 40) && (j === 0 || k.a[0] === ramp[j - 1].a[0] + 1)));
    const notes = { "NO-ODOUR": "this walker smells nothing", "WIND-OFF": "this walker does not steer by it", ONx0: "this walker does not act on its ON", OFFx0: "this walker does not act on its OFF" };
    ok("every word is at full strength", cv.texts.length === 5 && cv.texts.every((t) => t.alpha === 1));
    const wv = new PG.View(480, 270), wc = standIn(480, 270); wv.take(0, -60); PG.drawAbove(wc.getContext("2d"), { w: 480, h: 270, view: wv, picture: { at: () => null }, plume: MADE, walk: w, i: 3 });
    ok("in a widened view the source's name stays inside the frame; sample 4 is 0.3 s", wv.X(0) > 455 && said(wc, "the source").x === 450 && !!said(wc, "0.3 s"));
    ok("a walker with a part taken away is said beside the wind", Object.entries(notes).every(([cond, s]) => { const u = standIn(480, 270); PG.drawAbove(u.getContext("2d"), { w: 480, h: 270, view: own, picture: { at: () => null }, plume: MADE, walk: { ...w, cond }, i: 3 }); return !!said(u, `← the wind, 10 cm/s; ${s}`); }));
    const asked = []; PG.drawAbove(standIn(480, 270).getContext("2d"), { w: 480, h: 270, view: own, picture: { at: (t) => { asked.push(t); return null; } }, plume: { ...MADE, frames: 100 }, walk: w, i: 250 });
    ok("past the plume's last frame it goes round again, as the walker's odour does", eq(asked, [51]));
    ok("every canvas is cleared before it is drawn", Object.values(cvs).every((z) => z.rects[0] && eq(z.rects[0].a, [0, 0, z.width, z.height]) && z.rects[0].fill === PG.COL.bg && z.rects[0].alpha === 1));

    // what it smells: three rows
    const e = cvs.eye, most = (f) => T[f].reduce((m, z) => Math.max(m, z), 0), rows = [["odour", PG.COL.smell, "the smell at the fly"], ["on", PG.COL.fly, "ON: its response to smell arriving"], ["off", PG.COL.fly, "OFF: its response to losing it"]];
    ok("each row's scale is the whole walk's largest, rounded up", rows.every(([f]) => V.tops[f] === PG.topOf(most(f)) && V.tops[f] >= most(f)) && eq(Object.keys(V.tops), ["odour", "on", "off"]));
    const lines3 = e.ink.filter((k) => k.op === "stroke" && k.width === 2), rowH = 248 / 3, xs = (j) => 470 - (i - j) * 436 / 300;
    ok("the smell, its ON and its OFF, a row each, over the last 20 s, sample by sample, now at the right", lines3.length === 3 && rows.every(([f, color], r) => { const L = lines3[r], y0 = rowH * (r + 1) - 4, y1 = rowH * r + 20; return L.stroke === color && L.path.length === 301 && L.path.every(([m, a, b], j) => m === (j ? "L" : "M") && near(a, xs(100 + j)) && near(b, y0 - (y0 - y1) * T[f][100 + j] / V.tops[f])); }));
    ok("each row named, with its scale from 0 to its top; 20 s ago, 10 s ago and now", rows.every(([f, , name], r) => { const t = said(e, name), z = e.texts.filter((q) => q.align === "right" && q.x === 28); return !!t && near(t.y, rowH * r + 14) && t.fill === PG.COL.ink && z.length === 6 && z[2 * r].s === "0" && near(z[2 * r].y, rowH * (r + 1)) && Number(z[2 * r + 1].s) === V.tops[f] && near(z[2 * r + 1].y, rowH * r + 24); })
        && said(e, "20 s ago").x === 34 && said(e, "10 s ago").x === 252 && said(e, "now").x === 470);
    const u = standIn(480, 270); PG.drawSmell(u.getContext("2d"), { w: 480, h: 270, walk: { ...w, cond: "OFFx0" }, i: 5, tops: V.tops }); const early = u.ink.filter((k) => k.op === "stroke" && k.width === 2);
    ok("before 20 s, from the first sample; a part taken away is said on its row, and on no other", early.every((L) => L.path.length === 6 && near(L.path[0][1], 470 - 5 * 436 / 300)) && !!said(u, "OFF: its response to losing it (this walker does not act on its OFF)") && !!said(u, "ON: its response to smell arriving") && !!said(u, "the smell at the fly")
        && [["NO-ODOUR", "the smell at the fly (this walker smells nothing)"], ["ONx0", "ON: its response to smell arriving (this walker does not act on its ON)"]].every(([cond, s]) => { const z = standIn(480, 270); PG.drawSmell(z.getContext("2d"), { w: 480, h: 270, walk: { ...w, cond }, i: 5, tops: V.tops }); return !!said(z, s); }));

    // its distance from the source
    const g = cvs.gf, far = range(0, w.n - 1).map((j) => Math.hypot(T.x[j], T.y[j])), top = V.top, Xd = (j) => 34 + 436 * j / 2700, Yd = (z) => 100 - 86 * z / top, dl = g.ink.filter((k) => k.op === "stroke" && k.width === 2), id = [...range(0, 99).map((j) => 4 * j), i];
    ok("its distance over the walk, on 0 to 3 minutes, every fourth sample and now, on the walk's own scale with room for the number", top === PG.topOf(1.15 * Math.max(...far)) && dl.length === 1 && dl[0].stroke === PG.COL.fly && dl[0].path.length === id.length && dl[0].path.every(([m, a, b], j) => m === (j ? "L" : "M") && near(a, Xd(id[j])) && near(b, Yd(far[id[j]]))));
    const two = g.ink.find((k) => k.stroke === PG.COL.source), now1 = seg(g, PG.COL.fly, "fill")[0];
    ok("the 2 cm that count as finding it, dashed and named; the fly now, with its distance", !!two && eq(two.dash, [4, 4]) && two.path.every((p) => near(p[2], Yd(2))) && two.path[0][1] === 34 && two.path[1][1] === 470 && !!said(g, "2 cm: found") && g.ink.filter((k) => k !== two).every((k) => k.dash.length === 0) && !!now1 && near(now1.path[0][1], Xd(i)) && near(now1.path[0][2], Yd(far[i])) && !!said(g, `${far[i].toFixed(1)} cm`));
    ok("its axis: 0 to its top in cm, and the minutes", !!said(g, "0") && !!said(g, `${Number(top.toPrecision(3))} cm`) && [1, 2, 3].every((m) => { const t = said(g, `${m} min`); return !!t && near(t.x, Xd(900 * m)) && t.align === (m === 3 ? "right" : "center"); }) && g.texts.filter((t) => t.s === "0").length === 2);
    const z = standIn(480, 120); PG.drawDistance(z.getContext("2d"), { w: 480, h: 120, walk: { n: 2700 }, i: 2650, far: Float64Array.from({ length: 2700 }, () => 5), top: 6 }); const lab = said(z, "5.0 cm");
    ok("near the right edge the number is put on the line's left", !!lab && lab.align === "right" && lab.y === 24 && near(lab.x, Xd(2650) - 7) && said(g, `${far[i].toFixed(1)} cm`).align === "left");
}
{
    const N = 6, T = { x: Float64Array.from({ length: N }, () => 0.5), y: Float64Array.from([-40, -45, -80, -55, -60, -90]), heading: new Float64Array(N), odour: new Float64Array(N), on: new Float64Array(N), off: new Float64Array(N) };
    const V = PG.viewsOf(three({ keep: false }), { plume: MADE, walk: { n: N, cond: "FULL", trace: T }, canvasOf: (a, b) => standIn(a, b, { keep: false }) }), lows = [0, 1, 4, 5].map((j) => { V.draw(j); return V.view.yLo; });
    ok("the view takes each sample as it is drawn, those passed over too, and none before", eq(lows, [-41, -46, -81, -91]) && eq(V.tops, { odour: 0.1, on: 0.1, off: 0.1 }), lows.join(", "));
}
sec("5c. the page module's act: the pace, the walks computed and shown, Stop, and the day's walk");
{
    let t = 0; const waits = [], turns = [], pace = PG.paceOf(1, { now: () => t, wait: async (ms) => { waits.push(ms); t += ms; }, yieldNow: async () => { turns.push(t); } }), st = 20 / 3;
    await pace(); t += 2; await pace(); t += 10; await pace(); t += 1; await pace(); const w4 = waits.slice(), n1 = turns.length; t += 150; await pace(); t += 1; await pace();
    ok("the pace: at the fly's time a sample is due 1/150 s after the one before it; a late one is not waited for, and the next is due sooner; more than a tenth of a second behind, the clock starts again", w4.length === 3 && near(w4[0], st) && near(w4[1], st - 2) && near(w4[2], 4 * st - (2 * st + 11)) && n1 === 1 && waits.length === 5 && near(waits[3], st) && near(waits[4], st - 1) && turns.length === 1,
        waits.map((z) => z.toFixed(3)).join(", "));
    let t5 = 0; const w5 = [], p5 = PG.paceOf(5, { now: () => t5, wait: async (ms) => { w5.push(ms); t5 += ms; }, yieldNow: async () => {} }); await p5(); await p5();
    ok("5 times slower is 5 times the wait; as fast as it runs is no pace", w5.every((z) => near(z, 100 / 3)) && [0, -1, NaN, undefined, null].every((s) => PG.paceOf(s) === null));
}
{
    const asks = [{ k: 1, seed: T0 + 1, cond: "OFFx0", show: false, every: true }, { k: 1, seed: T0 + 1, cond: "FULL" }, { k: 2, seed: T0 + 2, cond: "WIND-OFF", show: false }], clock = { t: 0 }, order = [], cvs = three({ clock, keep: false });
    let ats = 0, atShow = null, atEnd = null; const spy = Object.freeze({ ...MADE, at: (a, b, c) => { ats++; return MADE.at(a, b, c); } });
    const r = await PG.walkActOnPage({ plume: spy, walks: asks, canvases: cvs, now: () => (clock.t += 0.125), yieldEach: false, onWalk: (w) => { order.push(`${w.k} ${w.cond}`); if (w.cond === "FULL") atEnd = ats; }, canvasOf: (a, b) => { clock.t += 1000; atShow = ats; return standIn(a, b, { keep: false }); } }), [a, b, c] = r.walks;
    const recOk = (x, o) => ["k", "seed", "cond", "n", "found", "ticks", "sha256"].every((f) => x[f] === o[f]) && near(x.left, o.left, 1e-12);
    ok("the walks in turn, each node's own record: its samples, outcome, ticks, last distance and sha256", r.walks.length === 3 && recOk(a, ownOf(1, "OFFx0")) && recOk(b, ownOf(1)) && recOk(c, ownOf(2, "WIND-OFF")) && eq(order, ["1 OFFx0", "1 FULL", "2 WIND-OFF"]));
    ok("computed only: its computing's time, and nothing shown", [a, c].every((x) => x.computeMs === 0.125 && x.shown === undefined && x.draw === undefined && x.early === undefined && x.wallMs === undefined) && c.every === undefined && b.every === undefined);
    const own = ownOf(1, "OFFx0"), bytes = Buffer.from(a.every, "base64");
    ok("with every sample: base64 of the bytes its sha256 is over", bytes.length === 49 * own.n && own.n > 2048 && sha(bytes) === own.sha256, `${own.n} samples`);
    const inner = b.draw.slice(1);
    ok("shown, every sample is drawn and timed: the time is the drawing's own calls'", b.shown === b.n && b.early === false && b.draw.length === b.n && inner.every((z) => z >= 12 && z <= 40 && Number.isInteger(8 * z)) && new Set(inner.map((z) => z % 1)).size === 1 && b.computeMs === 0.125, `${b.draw.slice(0, 3)}`);
    ok("the first sample's time holds the views' setting up, and the whole showing's time holds every sample's", b.draw[0] >= 1000 && b.draw[0] < 1100 && b.wallMs === b.draw.reduce((s, z) => s + z, 0) + 0.125 * b.n, `${b.draw[0]}, ${b.wallMs}`);
    ok("a walk is computed whole before any of it is shown: the plume is not read again while it is", atShow > 1000 && atShow === atEnd && ats > atEnd, `${atShow}, ${atEnd}, ${ats} readings`);
    ok("the three canvases each act draws on were drawn on, and each sample's own time was drawn", Object.values(cvs).every((z) => z.calls > b.n) && eq(cvs.world.times, range(1, b.n).map((j) => `${(j / 15).toFixed(1)} s`)));
}
{
    const one = [{ k: 1, seed: T0 + 1, cond: "FULL" }]; let turns = 0, run = true; const spin = () => { turns++; if (run) setImmediate(spin); }; setImmediate(spin);
    // the event loop's turns from before the first sample to after the last
    const turnsOf = async (o) => { let a = null, b = null; const r = await PG.walkActOnPage({ plume: MADE, walks: one, stop: () => { if (a === null) a = turns; return false; }, onWalk: () => { b = turns; }, ...o }); return { r, t: b - a }; }, seen = [];
    const { r, t: t1 } = await turnsOf({}), { r: r2, t: t2 } = await turnsOf({ yieldEach: false }), { r: r3, t: t3 } = await turnsOf({ pace: async (i) => { seen.push(i); } }); run = false;
    ok("without a pace the page's own turn is taken after every sample; told not to, or with a pace, it is not", t1 > 0.5 * r.walks[0].n && t2 === 0 && t3 === 0, `${t1}, ${t2} and ${t3} turns over ${r.walks[0].n} samples`);
    ok("the pace is awaited after every sample shown, with its number; with no canvases nothing is drawn, and every sample still passes", eq(seen, range(1, r3.walks[0].n)) && r2.walks[0].shown === r2.walks[0].n && r2.walks[0].draw.length === 0 && r2.walks[0].early === false);
    let asked = 0; const said1 = [], cvs = three({ keep: false }), s = await PG.walkActOnPage({ plume: MADE, walks: [{ ...one[0], show: false }, { k: 2, seed: T0 + 2, cond: "FULL", every: true }, { k: 3, seed: T0 + 3, cond: "FULL" }], canvases: cvs, stop: () => ++asked > 40, yieldEach: false, onWalk: (w) => { said1.push(w.k); }, canvasOf: (a, b) => standIn(a, b, { keep: false }) });
    const x = s.walks[1];
    ok("Stop ends the walk being shown before its next sample, and no walk after it begins; its record is still the whole walk's", s.walks.length === 2 && x.early === true && x.shown === 40 && x.draw.length === 40 && x.n === ownOf(2).n && x.sha256 === ownOf(2).sha256 && !!x.every && eq(said1, [1, 2]) && asked === 41);
    ok("walkTicks: a whole walk's own ticks; one stopped early, those of the samples shown", PG.walkTicks(r.walks[0]) === ownOf(1).ticks && PG.walkTicks(x) === 267 && PG.walkTicks({ early: false, ticks: 9, shown: 1 }) === 9);
    parts("walkActOnPage refuses", [["no plume", /plume -- the copy/.test(await awhy(() => PG.walkActOnPage({ walks: one }))) && /plume -- the copy/.test(await awhy(() => PG.walkActOnPage({ plume: {}, walks: one })))], ["no walks", /at least one/.test(await awhy(() => PG.walkActOnPage({ plume: MADE, walks: [] }))) && /at least one/.test(await awhy(() => PG.walkActOnPage({ plume: MADE })))]]);
}
{
    const day = PG.dayWalkOf({ plume: MADE, tryout: true, canvasOf: (a, b) => standIn(a, b, { keep: false }) }), u = await day.act({ k: 1, yieldEach: false }), reg = await PG.dayWalkOf({ plume: MADE }).act({ k: 2, yieldEach: false, stop: () => true });
    ok("the day's walk: day k's is walk k by the whole walker, and its ticks are the day's", u.walk.k === 1 && u.walk.seed === T0 + 1 && u.walk.cond === "FULL" && u.walk.sha256 === ownOf(1).sha256 && u.ticks === ownOf(1).ticks && u.walk.early === false && eq(Object.keys(u), ["walk", "ticks"]));
    ok("on 11a's registered seeds unless it is a try-out; stopped, its ticks are the samples' shown", reg.walk.k === 2 && reg.walk.seed === R0 + 2 && reg.walk.early === true && reg.walk.shown === 0 && reg.ticks === 0);
    const clock = { t: 0 }, cvs = three({ clock, keep: false }); let q = 0; const paced = [];
    const v = await PG.dayWalkOf({ plume: MADE, tryout: true, pace: async (i) => { paced.push(i); }, canvasOf: (a, b) => standIn(a, b, { keep: false }) }).act({ k: 0, canvases: cvs, stop: () => ++q > 5, now: () => (clock.t += 0.5) });
    ok("it draws on the day's canvases at the day's pace, by the day's clock and Stop", v.walk.shown === 5 && v.walk.draw.length === 5 && v.walk.draw.slice(1).every((z) => z > 10) && eq(paced, [1, 2, 3, 4, 5]) && v.ticks === 34 && v.walk.computeMs === 0.5);
}

// ---- 6. the day --------------------------------------------------------------------------------------------------------------------------------------------------------
sec("6. brain/flyDayCpuDay.dayOnCpu's walk, in node: stage 4b's try-out day (its middle at tick 20 of an orient life cut at 40), with a walk and without");
{
    const { loadUnits } = await import("./flyEyeLattice.mjs"), { committedWeights } = await import("../flyDayOrientRun.mjs"), { committedKit } = await import("../flyDayForageRun.mjs"), { TRYOUT } = await import("../flyDayWholeRun.mjs");
    const units = loadUnits("R").map((u) => ({ x: u.x, y: u.y })), weights = committedWeights().weights["PLASTIC-1"], kit = committedKit().kit;
    const dayOf = async (o) => { const c = { t: 0 }, acts = [], d = await CD.dayOnCpu({ units, weights, kit, seeds: TRYOUT.days[0], k: 7, middleAt: 20, ticks: 40, keyCheck: false, yieldEach: false, now: () => (c.t += 0.125), onAct: (a, r) => { acts.push([a, r]); }, ...o(c) }); return { d, acts }; };
    const asked = [], stub = (rec, ticks) => (c) => ({ walk: { act: async (a) => { asked.push(a); c.t += 1048576; return { walk: rec, ticks }; } }, canvases: null });
    const A = await dayOf(() => ({})), rec = { k: 7, early: false, n: 12 }, B = await dayOf(stub(rec, 77)), H = await dayOf(stub({ ...rec, early: true }, 5));
    const strip = (d) => JSON.stringify(d, (key, v) => (key === "clock" || key === "walk" ? undefined : v));   // the made-up clock counts in eighths, so even the acts' times compare exactly
    ok("without a walk the day has its five acts, and no word of a walk", eq(A.d.clock.map((s) => s.act), ["morning", "forage", "threat", "chase", "evening"]) && !("walk" in A.d) && !("walk" in A.d.actMs) && eq(A.acts.map(([a]) => a), ["morning", "forage", "threat", "chase", "evening", "night"]));
    ok("with one, the walk comes after the morning and before forage, its ticks on the clock, every later act as many later", eq(B.d.clock, D.clockWithWalk(A.d.clock, 77)) && D.clockOk6(B.d.clock) && B.d.clock[1].ticks === 77 && B.d.clock[1].from === 20 && eq(B.acts.map(([a]) => a), ["morning", "walk", "forage", "threat", "chase", "evening", "night"]) && B.d.walk === rec && B.acts[1][1] === rec);
    ok("nothing carries but the clock: every other act's record and time, the day's and the five rings' portrait are the same", strip(A.d) === strip(B.d) && A.d.portrait.hash === B.d.portrait.hash && strip(A.d).length > 10000);
    ok("the walk's own time is its act's, and no other's", B.d.actMs.walk === 1048576.125 && Object.entries(B.d.actMs).every(([a, v]) => a === "walk" || v < 1e6));
    ok("a walk stopped early ends the day there: no act after it, and the day is early", H.d.early === true && B.d.early === false && !H.d.forage && !H.d.threat && !H.d.chase && !H.d.portrait && eq(H.d.clock.slice(0, 2).map((s) => [s.act, s.from, s.ticks]), [["morning", 0, 20], ["walk", 20, 5]]) && !H.acts.some(([a]) => a === "forage"));
    ok("the walk's act is given the day's number, its canvases, Stop, clock and turns", asked.length === 2 && asked[0].k === 7 && asked[0].canvases === null && typeof asked[0].now === "function" && asked[0].yieldEach === false && asked[0].stop === null);
    ok("a walk that is no act is refused, by the CPU's day", /walk -- flyDayPlumePage\.dayWalkOf's act, or null/.test(await awhy(() => CD.dayOnCpu({ units, weights, kit, walk: {} }))));
    const card = read("brain/flyDayWholePage.mjs");
    ok("the card's day takes the same switch, off unless given (its text; it runs in the page gate's 2n)", card.includes("walk = null, now = () => performance.now(), song = null,\n    follow = null }) {") && card.includes("const u = await walk.act({ k, canvases, stop, now });") && card.includes('out.walk = u.walk; clock.push(Wh.spanOf("walk", at, u.ticks)); at += u.ticks;'));
}

// ---- 7. node's run ----------------------------------------------------------------------------------------------------------------------------------------------------
sec("7. node's run (tools/flyDayPlumeRun.mjs): its modules, its trials and walks, its command line, and its try-out end to end in a small engine with a made-up copy");
{
    const files = { "a/x.mjs": 'import { p } from "./y.mjs";\nimport fs from "node:fs";\n// import ' + '"./no.mjs"\nexport * from "../b/only.mjs";\nconst later = await import("./lazy.mjs");\n', "a/y.mjs": 'import\n  * as Z from "../b/z.mjs";\n', "b/z.mjs": 'import "./side.mjs";\n', "b/side.mjs": "export const s = 1;\n", "b/only.mjs": "export const o = 1;\n", "data.bin": "\u0001\u0002" };
    const got = RUN.modulesOf(["a/x.mjs"], { data: ["data.bin"], read: (rel) => { if (!(rel in files)) throw new Error(`read ${rel}`); return Buffer.from(files[rel]); } });
    ok("modulesOf: every module the entry imports or passes on, and theirs, each once by its sha256, in path order, with the data files", eq(got, Object.fromEntries(["a/x.mjs", "a/y.mjs", "b/only.mjs", "b/side.mjs", "b/z.mjs", "data.bin"].map((f) => [f, sha(files[f])]))));
    const real = Object.keys(RUN.modulesOf(["tools/flyDayPlumeRun.mjs"], { read: (rel) => (rel === C.file ? Buffer.from("not opened") : fs.readFileSync(path.join(ENG, rel))) }));
    ok("the runner's own: itself, the copy's reader, 11a's runner, the walk, the walker and its arithmetic, the copy's format, the day's clock, and the copy", ["tools/flyDayPlumeRun.mjs", "tools/flyPlumeCopy.mjs", "tools/flyPlumeRun.mjs", "brain/flyDayPlume.mjs", "brain/flyPlume.mjs", "brain/fixedMath.mjs", "brain/flyPlumeCopy.mjs", "brain/flyDayWhole.mjs", "vendor/plume/plume-10cms-6x6.bin"].every((f) => real.includes(f)), `${real.length} files`);
    const w1 = D.walkOf(MADE, { k: 1, seed: T0 + 1 });
    ok("walkSha: the sha256 of every sample", RUN.walkSha(w1) === ownOf(1).sha256);
}
const strip = ({ trace, ...t }) => t;   // a trial as a run file keeps it
{
    const seeds = range(T0, T0 + 3), asks = [0, 1, 2].flatMap((k) => ["FULL", "OFFx0"].map((cond) => ({ k, seed: T0 + k, cond }))), logs = [], r = RUN.runNode(MADE, { seeds, samples: 3600, walks: [...asks, { k: 9, seed: T0 + 9, cond: "FULL" }], log: (m) => logs.push(m) });
    ok("runNode: 11a's runner's body on the seeds given, five conditions", CONDS.every((cond) => eq(r.body.conditions[cond].trials, seeds.map((s) => P.runTrial(s, { plume: MADE, cond, samples: 3600 })))) && r.body.bins.count.length === 8 && r.body.whole.length === 4 && logs.length === 5);
    ok("and each walk's record, those whose trial was not run too", r.walks.length === 7 && asks.every((a, i) => { const o = ownOf(a.k, a.cond), w = r.walks[i]; return w.k === o.k && w.seed === o.seed && w.cond === o.cond && w.n === o.n && w.found === o.found && w.ticks === o.ticks && w.sha256 === o.sha256 && near(w.left, o.left, 1e-12); }) && r.walks[6].k === 9);
    let flip = false; const two = Object.freeze({ ...MADE, at: (a, b, c) => (flip ? 0 : MADE.at(a, b, c)) }), turn = (m) => { if (m.startsWith("OFFx0")) flip = true; };
    ok("a walk that is not its own trial is refused, and nothing is returned", /walk 1 FULL is 2700 samples, and its trial found the source at \d+/.test(why(() => RUN.runNode(two, { seeds, samples: 3600, walks: [{ k: 1, seed: T0 + 1, cond: "FULL" }], log: turn }))));
    flip = false; const cut = RUN.runNode(MADE, { seeds, samples: 900, walks: [{ k: 1, seed: T0 + 1, cond: "FULL" }] });
    ok("with trials shorter than a walk there is nothing to hold it to: the walk is still at most 2700 samples", cut.walks[0].n === ownOf(1).n && cut.body.conditions.FULL.trials[1].found === 0);
}
{
    const A = RUN.argsOf, no = (argv, re) => re.test(why(() => A(argv)));
    parts("its command line", [["registered: 2000 trials of 3600 samples from 770000001", eq(A(["--registered", "--out", "o"]), { tryout: false, out: "o", seed0: R0, trials: 2000, samples: 3600 })], ["a try-out: 200 from 870000001", eq(A(["--out", "o", "--tryout"]), { tryout: true, out: "o", seed0: T0, trials: 200, samples: 3600 })],
        ["a try-out's own size", eq(A(["--tryout", "--trials", "7", "--samples", "90", "--out", "o"]), { tryout: true, out: "o", seed0: T0, trials: 7, samples: 90 })], ["neither, or both", no(["--out", "o"], /--registered or --tryout, one of them/) && no(["--out", "o", "--registered", "--tryout"], /one of them/)], ["no --out", no(["--tryout"], /--out <file>/)],
        ["the registered run's size is not chosen", no(["--registered", "--out", "o", "--trials", "7"], /2000 trials of 3600 samples/) && no(["--registered", "--out", "o", "--samples", "7"], /2000 trials of 3600 samples/)], ["a flag twice", no(["--tryout", "--tryout", "--out", "o"], /--tryout twice/)], ["a value twice", no(["--tryout", "--out", "o", "--out", "p"], /--out takes one value, once/)],
        ["no value", no(["--tryout", "--out"], /--out takes one value/) && no(["--out", "--tryout"], /--out takes one value/)], ["unknown", no(["--tryout", "--out", "o", "--synth"], /unknown argument --synth/)],
        ["sizes out of range", [["--trials", "0"], ["--trials", "1.5"], ["--trials", "x"], ["--samples", "0"], ["--samples", "3601"], ["--samples", "2.5"]].every((z) => no(["--tryout", "--out", "o", ...z], /--trials is a whole number from 1/))]]);
    const f = RUN.fileOf({ tryout: true, seed0: 5, trials: 6, samples: 7 }, { gzip: { bytes: 1 }, unpacked: { bytes: 2 }, stats: { s: 1 }, body: { conditions: 1, bins: 2, whole: 3 }, walks: [4], extra: { runMs: 9 } });
    ok("fileOf: the round, stage, section, registration, the copy, the seeds, 11a's body and the walks", eq(f, { round: "fly-day-stage11b", stage: "11b", section: 20, registration: X.registration, path: "node", tryout: true, copy: { file: C.file, gzip: { bytes: 1 }, unpacked: { bytes: 2 } }, seeds: { seed0: 5, trials: 6 }, samples: 7, scoreAt: 2700,
        plume: { kind: "copy", stats: { s: 1 } }, conditions: 1, bins: 2, whole: 3, walks: [4], runMs: 9 }));
}
{
    // the runner's own files, in a small engine whose copy is the made-up one: the same code, and no real plume
    const eng = path.join(TMP, "engine"), list = Object.keys(RUN.modulesOf(["tools/flyDayPlumeRun.mjs"], { data: [] })), gz = gzipSync(Y.differences(MQ), { level: 1 });
    for (const f of list) { fs.mkdirSync(path.dirname(path.join(eng, f)), { recursive: true }); fs.copyFileSync(path.join(ENG, f), path.join(eng, f)); }
    let src = read("brain/flyPlumeCopy.mjs"), swaps = 0; for (const [a, b] of [["bytes: 3526098,", `bytes: ${gz.length},`], [C.gzip.sha256, sha(gz)], [C.unpacked.sha256, sha(MQ)]]) if (src.split(a).length === 2) { src = src.replace(a, b); swaps++; }
    fs.writeFileSync(path.join(eng, "brain/flyPlumeCopy.mjs"), src); fs.mkdirSync(path.join(eng, "vendor/plume"), { recursive: true }); const bin = path.join(eng, "vendor/plume/plume-10cms-6x6.bin"); fs.writeFileSync(bin, gz);
    const go = (args) => spawnSync(process.execPath, [path.join(eng, "tools/flyDayPlumeRun.mjs"), ...args], { encoding: "utf8", timeout: 300000, cwd: eng }), out = path.join(TMP, "node.json"), r = swaps === 3 ? go(["--tryout", "--trials", "4", "--out", out]) : { status: -1, stdout: "", stderr: `${swaps} of the copy's 3 numbers swapped` };
    const f = r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
    ok("the try-out runs in the made-up copy: exit 0, one line, which says it is a try-out and that no row is printed", r.status === 0 && r.stdout === `[flyDayPlumeRun] wrote ${out}: 4 trials of each of five conditions and 10 walks in ${f.runMs} ms (TRYOUT: not the registered run); no row is printed here (tools/flyDayStage11bAgg.mjs reads it with the page's file)\n`, (r.stderr || "").split("\n").slice(-3).join(" | ").slice(0, 300));
    parts("its file", r.status !== 0 ? [["written", false]] : [["a try-out, by node, of stage 11b", f.round === "fly-day-stage11b" && f.stage === "11b" && f.section === 20 && eq(f.registration, X.registration) && f.path === "node" && f.tryout === true], ["the copy it read", eq(f.copy, { file: C.file, gzip: { bytes: gz.length, sha256: sha(gz) }, unpacked: { bytes: 8812800, sha256: sha(MQ) } })],
        ["the try-out seeds", eq(f.seeds, { seed0: T0, trials: 4 }) && f.samples === 3600 && f.scoreAt === 2700], ["the trials, 11a's own in that plume", CONDS.every((cond) => eq(f.conditions[cond].trials, range(0, 3).map((k) => P.runTrial(T0 + k, { plume: MADE, cond, samples: 3600 }))))],
        ["walks 0 and 1, five ways", f.walks.length === 10 && TRY.every((a, i) => D.sameWalk(f.walks[i], ownOf(a.k, a.cond)))], ["the plume's statistics", f.plume.kind === "copy" && eq(f.plume.stats, P.plumeStats(MADE))],
        ["its modules' sha256s", eq(f.modules, RUN.modulesOf(["tools/flyDayPlumeRun.mjs"], { read: (rel) => fs.readFileSync(path.join(eng, rel)) }))], ["the machine and the times", f.machine.cores === os.cpus().length && f.machine.load.before.length === 3 && f.machine.load.after.length === 3 && f.loadMs >= 0 && f.runMs >= f.loadMs && f.node === process.version && "commit" in f && f.dirty === false]]);
    ok("as a try-out it is refused by the reader, and by nothing else than what it is", (() => { const w = AG.nodeWhy(f, { ...AG.WANT, copy: { gzip: f.copy && f.copy.gzip, unpacked: f.copy && f.copy.unpacked }, trials: 4, seed0: T0, walks: TRY }); return eq(w, ["a TRYOUT node file: not the registered run"]); })());
    const before = r.status === 0 ? sha(fs.readFileSync(out)) : "", again = go(["--tryout", "--trials", "4", "--out", out]);
    ok("it overwrites nothing", again.status !== 0 && again.stderr.includes("exists; a run file is not overwritten") && sha(fs.readFileSync(out)) === before);
    const hurt = Buffer.from(gz); hurt[1000] ^= 1; fs.writeFileSync(bin, hurt); const b = go(["--tryout", "--trials", "1", "--out", path.join(TMP, "bad.json")]);
    ok("a copy that is not the committed one stops it, and nothing is written", b.status !== 0 && b.stderr.includes("the copy's file is not the committed one") && !fs.existsSync(path.join(TMP, "bad.json")));
    const text = read("tools/flyDayPlumeRun.mjs");
    ok("the registered run is the same code: the try-out flag chooses the seeds, the walks and the words, and nothing else (its text)", text.split("A.tryout").length === 3 && text.includes("walks: D.runWalks(A.tryout), log })") && text.includes('${A.tryout ? " (TRYOUT: not the registered run)" : ""}'));
}

// ---- 8. the reader ------------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. the reader (tools/flyDayStage11bAgg.mjs) on made-up records: each row both ways, FILES's every refusal, the lines, the command line");
/** A made-up trial's summary, found at sample `found` (0: never). */
const trialOf = (seed, cond, found, i) => { const got = found > 0 && found <= 2700, at = got ? [0.5, 0.25] : [3, i % 4 ? -20 : -40]; return { seed, cond, x0: 1 + i / 5000, y0: -28, h0: i % 360, found, at, last: [1, -1], cls: got ? "SUCCESS" : at[1] < -30 ? "MISSED" : "FAILED" }; };
/** 2000 made-up trials: `by3` find the source by sample 2700 and `by4` by 3600, which ones by `shift`. */
const trialsOf = (cond, by3, by4, shift) => Array.from({ length: 2000 }, (_, i) => { const j = (i * 977 + shift) % 2000; return trialOf(R0 + i, cond, j < by3 ? 600 + (i * 7) % 2100 : j < by4 ? 2701 + (i * 11) % 899 : 0, i); });
const COUNTS = { node: { FULL: [1234, 1330, 5], "NO-ODOUR": [0, 0, 5], "WIND-OFF": [8, 20, 5], ONx0: [0, 1, 5], OFFx0: [1140, 1250, 5] }, r11: { FULL: [1214, 1319, 17], "NO-ODOUR": [0, 0, 5], "WIND-OFF": [7, 19, 17], ONx0: [0, 0, 17], OFFx0: [1152, 1249, 17] } };
const condsOf = (who) => Object.fromEntries(CONDS.map((c) => [c, { trials: trialsOf(c, ...COUNTS[who][c]), ms: 1 }]));
const SIX = ["orient", "home", "out", "closest", "offset", "wobble"], bytesOf = new Map();
const madeBytes = (k, j, m) => { const key = `${k} ${j}`; if (!bytesOf.has(key)) { const b = Buffer.alloc(49 * m, 16 * k + j + 1); bytesOf.set(key, { b64: b.toString("base64"), sha256: sha(b) }); } return bytesOf.get(key); };
function madeNode() {
    const conditions = condsOf("node");
    const walks = REG.map((a) => { const t = conditions[a.cond].trials[a.k], j = CONDS.indexOf(a.cond), got = t.found > 0 && t.found <= 2700, m = got ? t.found : 2700; return { ...a, n: m, found: got, ticks: Math.floor((20 * m + 2) / 3), left: got ? 1.5 : 20.25, sha256: a.k < 2 ? madeBytes(a.k, j, m).sha256 : sha(`walk ${a.k} ${a.cond}`) }; });
    return { round: "fly-day-stage11b", stage: "11b", section: 20, registration: X.registration, path: "node", tryout: false, copy: { file: C.file, gzip: { ...C.gzip }, unpacked: { ...C.unpacked } }, seeds: { seed0: R0, trials: 2000 }, samples: 3600, scoreAt: 2700,
        plume: { kind: "copy", stats: { values: null, axes: { source: 1, cm10: 0.2, cm25: 0.1 } } }, conditions, bins: { cm: 1, count: Array(8).fill(1), on: Array(8).fill(0.1), off: Array(8).fill(0.1) }, whole: Array.from({ length: 10 }, (_, i) => ({ seed: R0 + i })), walks, modules: {}, loadMs: 100, runMs: 31400, machine: { cores: 4, load: { before: [0.1, 0.2, 0.3], after: [1, 2, 3] } } };
}
const made11a = () => ({ stage: "11a", conditions: condsOf("r11") });
/** Stage 8's made-up node days 0 to 9, whole; f64 noise in every field, so that a bit's change is one. */
function made8() {
    return { days: range(0, 9).map((k) => {
        const seeds = Wh.daySeeds(k), fT = 5000 + 10 * k, th = 60 + k, phi = (t) => Math.sin(0.01 * t + k), act = (t) => "01".repeat(28) + (t % 2), tr = (f, a) => Array.from({ length: 800 }, (_, t) => a * Math.sin(0.013 * t + f + k));
        const threat = { seed: seeds.threat, takeoff: true, leadFrames: 20, frames: th, spikes: [0.5, 0.51], nAct: Array.from({ length: th }, (_, t) => t % 7), firstSpikeFrame: 50, takeoffFrame: 50, d1: true, active: Array.from({ length: th }, (_, t) => act(t)), spikeFrames: [50] };
        const visits = Array.from({ length: 30 }, (_, t) => ({ t, flower: t % 2, bad: false, tick: 100 + 160 * t, drive: Math.cos(t + k), go: t % 3 === 0, us: t % 2 })), forage = { seed: seeds.forage, order: "alt", bad: 1, visits, ret: 0.25 + k / 7, ticks: fT };
        const scores = { seed: seeds.chase, inFront: 590, scored: 600, share: 590 / 600, sumAbsE: 58.3 + k / 9, first: 35, never: false, stood: 33, least: 0.297 + k / 1000 };
        const trace = { e: tr(0, 0.1), seen: Array.from({ length: 800 }, (_, t) => (t < 10 ? null : 0.001 * t)), c: tr(1, 1), th: tr(2, 3), walk: Array.from({ length: 800 }, (_, t) => t % 9 !== 0), x: tr(3, 5), y: tr(4, 5), px: tr(5, 5), py: tr(6, 5) };
        return { kind: "day", k, seeds, clock: five(fT, th), orient: { orient: 0.83 + k / 1000, home: 0.69, out: 133.2 + k, closest: 40.7, offset: -13.5 + k, wobble: 20.3 }, forage: { g: "0".repeat(30), flowers: "01".repeat(15), bad: 1, ret: forage.ret, ticks: fT },
            chase: scores, portrait: { hash: "c3afbc79", segments: 124789 }, threat, full: { phi: { morning: Array.from({ length: 1000 }, (_, t) => phi(t)), evening: Array.from({ length: 500 }, (_, t) => phi(1000 + t)) }, forage, chase: { seed: seeds.chase, scores, trace } } };
    }) };
}
const J2 = (x) => JSON.parse(JSON.stringify(x));
function madePage(node, node8) {
    const shown = (w) => ({ ...w, computeMs: 0.5 * w.n, ...(w.cond === "FULL" ? { shown: w.n, early: false, draw: Array(w.n).fill(1), wallMs: 3 * w.n } : {}), ...(w.k < 2 ? { every: madeBytes(w.k, CONDS.indexOf(w.cond), w.n).b64 } : {}) });
    return { round: "fly-day-stage11b", stage: "11b", section: 20, registration: X.registration, path: "page", tryout: false, device: null, browser: { userAgent: "UA-11b", cores: 4, gpu: false }, machine: { cores: 4, load: { before: [0.5, 0.25, 0.125], after: [2, 1, 0.5] } }, seconds: 151.2, modules: {},
        copy: { gzip: { ...C.gzip }, unpacked: { ...C.unpacked }, ms: { fetch: 30, check: 6, unpack: 70, checkUnpacked: 20, total: 126 } }, walks: node.walks.map(shown), nUnits: 57, middleAt: 1000, ticksCut: null, pageErrors: [], days: node8.days.map((d) => {
            const w = node.walks[5 * d.k], c = [], up = w.ticks, t = d.threat; d.clock.forEach((s, i) => { c.push(i ? { ...s, from: s.from + up, to: s.to + up } : { ...s }); if (!i) c.push({ act: "walk", from: 1000, to: 999 + up, ticks: up, absent: false }); });
            return J2({ k: d.k, seeds: d.seeds, lesion: { chase: [], forage: [], gfCut: false }, middleAt: 1000, ticksCut: null, eye: "cpu", walk: { ...w, computeMs: 4, shown: w.n, early: false, draw: [], wallMs: 9 }, clock: c, early: false,
                orient: { ...d.orient, whole: Array(1500).fill(4), ms: Array(1500).fill(3), draw: Array(1500).fill(1) }, forage: { ...d.full.forage }, threat: { seed: t.seed, leadFrames: t.leadFrames, frames: t.frames, spikes: t.spikes, nAct: t.nAct, firstSpikeFrame: t.firstSpikeFrame, takeoffFrame: t.takeoffFrame,
                    ms: Array.from({ length: t.frames }, () => ({ whole: 6 })), stored: range(0, t.frames - 1).filter((f) => f === 50 || (f >= 20 && (f - 20) % 10 === 0)).map((f) => ({ k: f, key: { equal: true } })) }, threatCpu: { setupMs: 20, keySeconds: 1 }, chase: d.full.chase,
                record: { morning: { phi: d.full.phi.morning }, evening: { phi: d.full.phi.evening }, threat: { seed: t.seed, frames: t.frames, active: t.active, spikeFrames: t.spikeFrames } }, portrait: { hash: "c3afbc79", segments: 124789 },
                actMs: { morning: 1000, walk: 500, forage: 2000, threat: 3000, chase: 1500, evening: 1000, portrait: 1000 } });
        }) };
}
const SHAS = { sha11a: X.held.node11a.sha256, sha8: X.held.node8.sha256 };
const NODE0 = madeNode(), R11 = made11a(), N8 = made8(), PAGE0 = madePage(NODE0, N8), NODE_S = JSON.stringify(NODE0), PAGE_S = JSON.stringify(PAGE0);
/** The read on the made-up files, one of them changed: f(node, page, shas). */
const readOf = (f = null, { r11 = R11, n8 = N8 } = {}) => { const nd = f ? JSON.parse(NODE_S) : NODE0, pg = f ? JSON.parse(PAGE_S) : PAGE0, s = { ...SHAS }; if (f) f(nd, pg, s); return AG.readStage11b({ node: nd, page: pg, node11a: r11, node8: n8, ...s, bytes: { node: 4300123, page: 6000456 }, modulesNow: [] }); };
const lineOf = (r, head) => r.lines.find((l) => l.startsWith(head)) || "", med1 = (a) => { const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
{
    const r = readOf(), S = NODE0.walks.filter((w) => w.cond === "FULL").reduce((s, w) => s + w.n, 0), c = (z) => z.toLocaleString("en-US");
    ok("on the made-up files every row holds, and IN-DAY is SUPPORTED", eq(r.rows, { FILES: true, COPY: true, WALKS: true, DAY: true, "D3-PLUME": true }) && r.claim["IN-DAY"] === "SUPPORTED", r.lines.filter((l) => /MISSES|missed/.test(l)).join(" | ").slice(0, 400));
    parts("the lines, word for word", [["the title", r.lines[0] === "STAGE 11b (brain/FLY_DAY_DEMO_WIP.md section 20, registered at 2a9b226e3): the walk up the measured plume, in the day and on the page"],
        ["FILES", r.lines[1] === "FILES HOLDS (integrity): the page's copy and node's are the committed one; node's 2,000 NO-ODOUR trials are 11a's; node holds 2,000 trials of each condition and 100 walks; the page holds 100 walks and 10 days; neither is a try-out; 11a's record and stage 8's are the committed ones (d1968e2d3d4151a5..., 78fb939449f55fb8...)"],
        ["COPY", r.lines[2] === "COPY HOLDS: in the copy, of 2,000 trials by 3 min: PORT HOLDS (FULL 1234, bounds 1180 to 1460); WIND-OFF HOLDS (8, at most 100); ON×0 HOLDS (0, at most 100); OFF×0 HOLDS (1140, 94 fewer than FULL, at least 60)"],
        ["WALKS", r.lines[3] === "WALKS HOLDS: the page's walks that are node's, bit for bit: 100 of 100"], ["DAY", r.lines[4] === "DAY HOLDS: days with the walk that are stage 8's node days, the walk node's and the clock moved by it: 10 of 10"],
        ["D3-PLUME", r.lines[5] === `D3-PLUME HOLDS: a shown sample's drawing, with its share of the walk's computing, over ${c(S)} samples: median 1.50 ms, p95 1.50 ms (bounds 6.67 and 13.3), max 1.50 ms; the copy ready in 126.00 ms (bound 2,000)`],
        ["the claim", r.lines[6] === "THE CLAIM: IN-DAY SUPPORTED (COPY, WALKS, DAY and D3-PLUME all hold)"], ["the Brier score", r.lines[7] === "BRIER over 6 (the five rows and IN-DAY): 0.0381 (FILES 0.96 -> 1, COPY 0.8 -> 1, WALKS 0.95 -> 1, DAY 0.9 -> 1, D3-PLUME 0.88 -> 1, IN-DAY 0.6 -> 1)"]]);
    const by = (at) => { const F = (who) => who.conditions.FULL.trials.map((t) => t.found > 0 && t.found <= at), a = F(NODE0), z = F(R11); let lost = 0, won = 0; a.forEach((x, i) => { if (z[i] && !x) lost++; if (x && !z[i]) won++; }); return { lost, won }; }, b3 = by(2700), b4 = by(3600);
    const secs = NODE0.conditions.FULL.trials.slice(0, 100).filter((t) => t.found > 0 && t.found <= 2700).map((t) => t.found / 15);
    parts("the reported lines, word for word", [["FULL by 3 min", b3.lost > 0 && b3.won > 0 && b3.lost !== b3.won && r.lines.includes(`  by 3 min: 1234 against 1214; ${b3.lost + b3.won} trials changed outcome (${b3.lost} found it only in the whole plume, ${b3.won} only in the copy); OFF×0's gain 94 against 62`)],
        ["and by 4", r.lines.includes(`  by 4 min: 1330 against 1319; ${b4.lost + b4.won} trials changed outcome (${b4.lost} found it only in the whole plume, ${b4.won} only in the copy); OFF×0's gain 80 against 70`) && r.lines.includes("(reported) FULL in the copy against 11a's in the whole plume, the same seeds:")],
        ["walks 0 to 99", r.lines.includes(`(reported) walks 0 to 99, the whole walker: ${secs.length} find the source, after a median of ${med1(secs).toFixed(1)} s of the fly's time (${Math.min(...secs).toFixed(1)} to ${Math.max(...secs).toFixed(1)})`)],
        ["the loading", r.lines.includes("(reported) the copy's loading: fetched in 30.00 ms, its sha256 6.00, unpacked in 70.00, its levels' sha256 20.00: 126.00 ms in all, from this machine's own server")],
        ["the acts' shares", r.lines.includes("(reported) each act's share of a day's time on the page, unpaced, over 10 days: morning 1.00 s (10%), walk 0.50 s (5%), forage 2.00 s (20%), threat 3.00 s (30%), chase 1.50 s (15%), evening 1.00 s (10%), portrait 1.00 s (10%); the threat's holds the page's own key")],
        ["a sample's whole time", r.lines.includes(`(reported) a shown sample's whole time on the page, with the page's own turn after each: 3.00 ms on average over ${c(S)} samples (the drawing's time above is its calls', and a browser may draw later)`)],
        ["the days' differences", r.lines.includes("(reported) the days' largest differences from stage 8's node days: orient 0, home 0, out 0, closest 0, offset 0, wobble 0, phi 0, the chase's 0")],
        ["the files and the browser", r.lines.includes("(reported) the files: node's 4,300,123 bytes, the page's 6,000,456, the copy 3,526,098; the browser: UA-11b (4 cores, navigator.gpu false)")],
        ["the machine", r.lines.includes("(reported) node's run: 31 s on 4 cores; load before 0.10 0.20 0.30, after 1.00 2.00 3.00") && r.lines.includes("(reported) the page's run: 151 s on 4 cores; load before 0.50 0.25 0.13, after 2.00 1.00 0.50")], ["the modules", r.lines.includes("(reported) the runs' modules that differ from the files as they are now: none")]]);
}
{
    const g = { k: 7, seed: R0 + 7, cond: "FULL", n: 900, found: true, ticks: 6000, left: 1.5, sha256: "a".repeat(64) }, f = { ...g, n: 2700, found: false, ticks: 18000, left: 20 }, ask = { k: 7, seed: R0 + 7, cond: "FULL" }, W = (o, b = g) => AG.walkWhy({ ...b, ...o }, ask);
    parts("walkWhy, a walk's record", [["a walk found, and one not found, are records", eq(W({}), []) && eq(W({}, f), []) && eq(W({ left: 2 }), [])], ["none", eq(AG.walkWhy(null, ask), ["no record"]) && eq(AG.walkWhy(undefined, ask), ["no record"])], ...[["k", { k: 8 }], ["seed", { seed: 5 }], ["cond", { cond: "ONx0" }]].map(([w, o]) => [`another ${w}`, eq(W(o), [`not walk 7 FULL (seed ${R0 + 7})`])]),
        ...[["samples not whole, its ticks right for them", { n: 900.5, ticks: 6004 }], ["samples as text", { n: "900" }], ["no samples", { n: 0, ticks: 0 }], ["too many samples", { n: 2701, ticks: 18007 }], ["an outcome not true or false", { found: 1 }], ["ticks", { ticks: 6001 }], ["no distance", { left: null }], ["found, and far from the source", { left: 2.01 }], ["no sha256", { sha256: "a".repeat(63) }]].map(([w, o]) => [w, eq(W(o), ["its samples, outcome, ticks, last distance or sha256"])]),
        ["not found, and ended early", W({ n: 2699, ticks: 17994 }, f).length === 1], ["not found, and at the source", W({ left: 2 }, f).length === 1]]);
}
const only = (r, miss) => ["COPY", "WALKS", "DAY", "D3-PLUME"].every((k) => r.rows[k] === (k !== miss)) && r.rows.FILES === true && r.claim["IN-DAY"] === "NOT SUPPORTED";
{
    // walks 0 to 19 must stay their trials': only trials past 19 are changed, one at a time
    const nudge = (nd, cond, to) => { const T = nd.conditions[cond].trials, has = () => T.filter((t) => t.found > 0 && t.found <= 2700).length; for (let i = 1999; i > 19 && has() !== to; i--) { const got = T[i].found > 0 && T[i].found <= 2700; if (has() < to ? !got : got) T[i] = trialOf(R0 + i, cond, got ? 0 : 1000 + i % 1000, i); } };
    const cp = (o) => readOf((nd) => { for (const [c, to] of Object.entries(o)) nudge(nd, c, to); });
    const a = cp({ FULL: 1180, OFFx0: 1120 }), b = cp({ FULL: 1179, OFFx0: 1100 }), c = cp({ FULL: 1460 }), d = cp({ FULL: 1461 }), e = cp({ OFFx0: 1175 }), f = cp({ "WIND-OFF": 101 }), g = cp({ ONx0: 101 });
    parts("COPY at its bounds", [["FULL 1180 with OFF×0 60 fewer", a.rows.COPY === true && lineOf(a, "COPY ").includes("OFF×0 HOLDS (1120, 60 fewer than FULL, at least 60)")], ["1179", only(b, "COPY") && lineOf(b, "COPY ").startsWith("COPY MISSES: ") && lineOf(b, "COPY ").includes("PORT MISSES (FULL 1179, bounds 1180 to 1460)")], ["1460", c.rows.COPY === true], ["1461", only(d, "COPY")],
        ["OFF×0 59 fewer", only(e, "COPY") && lineOf(e, "COPY ").includes("OFF×0 MISSES (1175, 59 fewer than FULL, at least 60)")], ["WIND-OFF 101", only(f, "COPY") && lineOf(f, "COPY ").includes("WIND-OFF MISSES (101, at most 100)")], ["ON×0 101", only(g, "COPY") && lineOf(g, "COPY ").includes("ON×0 MISSES (101, at most 100)")],
        ["a miss is one rule's alone, and the other three are said to hold", [b, d, e, f, g].every((z) => { const l = lineOf(z, "COPY "); return l.split("MISSES").length === 3 && l.split("HOLDS").length === 4; })]]);
    const w = readOf((nd, pg) => { pg.walks[37].sha256 = "1".repeat(64); }), w2 = readOf((nd, pg) => { const x = pg.walks[51]; x.n--; x.ticks = Math.floor((20 * x.n + 2) / 3); x.found = true; x.left = 1; }), w3 = AG.walksRow({ walks: NODE0.walks }, { walks: [...PAGE0.walks.slice(1), PAGE0.walks[0]] });
    ok("WALKS: one walk's sha256, or its samples, is 99 of 100, and the walk is named; the order counts", only(w, "WALKS") && lineOf(w, "WALKS ") === "WALKS MISSES: the page's walks that are node's, bit for bit: 99 of 100 (not: 7 WIND-OFF)" && only(w2, "WALKS") && lineOf(w2, "WALKS ").endsWith("(not: 10 NO-ODOUR)") && w3.n === 0 && w3.of === 100
        && lineOf(w, "BRIER") === "BRIER over 6 (the five rows and IN-DAY): 0.2214 (FILES 0.96 -> 1, COPY 0.8 -> 1, WALKS 0.95 -> 0, DAY 0.9 -> 1, D3-PLUME 0.88 -> 1, IN-DAY 0.6 -> 0)" && lineOf(w, "THE CLAIM") === "THE CLAIM: IN-DAY NOT SUPPORTED (COPY, WALKS, DAY and D3-PLUME do not all hold)", lineOf(w, "BRIER"));
    const ds = (fn) => readOf((nd, pg) => { for (const x of pg.walks) if (x.draw) fn(x); }); let tot = 0; for (const x of PAGE0.walks) if (x.draw) tot += x.n;
    const cut = (lo, top) => { let i = 0; const past = Math.ceil(0.95 * tot); return (x) => { x.computeMs = 0; x.draw = x.draw.map(() => (i++ < past ? lo : top)); }; };
    const d1 = ds(cut(6.67, 13.3)), d2 = ds((x) => { x.computeMs = 0; x.draw = x.draw.map(() => 6.68); }), d3 = (() => { let i = 0; const past = Math.ceil(0.95 * tot) - 1; return ds((x) => { x.computeMs = 0; x.draw = x.draw.map(() => (i++ < past ? 1 : 13.31)); }); })(), d4 = readOf((nd, pg) => { pg.copy.ms.total = 2000; }), d5 = readOf((nd, pg) => { pg.copy.ms.total = 2000.5; }),
        d6 = ds((x) => { x.computeMs = 6 * x.n; });
    parts("D3-PLUME at its bounds", [["6.67 and 13.3 ms hold", d1.rows["D3-PLUME"] === true && d1.d3.median === 6.67 && d1.d3.p95 === 6.67 && d1.d3.max === 13.3], ["a median of 6.68", only(d2, "D3-PLUME") && d2.d3.median === 6.68], ["a p95 of 13.31 (the nearest rank)", only(d3, "D3-PLUME") && d3.d3.p95 === 13.31 && d3.d3.median === 1], ["the copy in 2 s", d4.rows["D3-PLUME"] === true],
        ["the copy past it", only(d5, "D3-PLUME") && lineOf(d5, "D3-PLUME ").startsWith("D3-PLUME MISSES: ")], ["the computing's share counts", only(d6, "D3-PLUME") && d6.d3.median === 7], ["every shown sample, and only those", d1.d3.n === tot]]);
}
{
    const day = (fn) => readOf((nd, pg) => fn(pg.days[3], pg, nd)), hit = (r, re) => only(r, "DAY") && lineOf(r, "DAY ").endsWith(": 9 of 10") && re.test(lineOf(r, "  missed: day 3: ")), holds = (r) => r.rows.DAY === true && r.day.n === 10;
    const later = (c, from, by) => { for (const s of c.slice(from)) { s.from += by; s.to += by; } };
    parts("DAY misses, on the day and by the part", [["the clock with a gap", hit(day((d) => { later(d.clock, 3, 1); }), /the clock is not six acts, whole from tick 0; the clock is not stage 8's with the walk's \d+ ticks in it/)],
        ["a walk of one tick more on the clock", hit(day((d) => { d.clock[1].ticks++; d.clock[1].to++; later(d.clock, 2, 1); }), /missed: day 3: the clock is not stage 8's with the walk's \d+ ticks in it$/)], ["the walk after forage", hit(day((d) => { [d.clock[1], d.clock[2]] = [d.clock[2], d.clock[1]]; }), /six acts/)],
        ["another walk", hit(day((d) => { d.walk.sha256 = "2".repeat(64); }), /missed: day 3: the walk is not node's walk 3$/)], ["forage, by the last bit", hit(day((d) => { d.forage.visits[12].drive += 2 ** -52; }), /missed: day 3: forage \(C1\)$/)],
        ["the threat's units on a frame", hit(day((d) => { d.threat.nAct[9]++; }), /missed: day 3: the threat \(nAct\)$/)], ["the threat's spikes", hit(day((d) => { d.threat.spikes[0] += 0.01; }), /the threat \(spikes\)/)], ["the chase, by 2e-9", hit(day((d) => { d.chase.trace.x[400] += 2e-9; }), /missed: day 3: the chase \(C1'\)$/)],
        ["the chase's score", hit(day((d) => { d.chase.scores.inFront++; }), /the chase \(C1'\)/)], ...SIX.map((f) => [`the orient life's ${f}, by 2e-9`, hit(day((d) => { d.orient[f] += 2e-9; }), new RegExp(`missed: day 3: the orient life's ${f} \\(by 2\\.00e-9\\)$`))]),
        ["phi on one evening tick, by 2e-9", hit(day((d) => { d.record.evening.phi[77] += 2e-9; }), /missed: day 3: phi \(by 2\.00e-9 over 1500 ticks\)$/)]]);
    parts("DAY holds within 1e-9", [...SIX.map((f) => [f, holds(day((d) => { d.orient[f] += 5e-10; }))]), ["phi", holds(day((d) => { d.record.morning.phi[5] += 5e-10; }))], ["the chase", holds(day((d) => { d.chase.trace.y[4] -= 5e-10; }))]]);
    const r = day((d) => { d.orient.out += 5e-10; d.record.morning.phi[5] += 4e-10; d.chase.trace.y[4] += 3e-10; }), l = lineOf(r, "(reported) the days' largest differences");
    ok("the largest differences are said, by field", /out 5\.00e-10, closest 0, offset 0, wobble 0, phi 4\.00e-10, the chase's 3\.00e-10$/.test(l), l.slice(-90));
    const r2 = AG.dayRow(NODE0, { days: [{ ...PAGE0.days[3], k: 3 }] }, { days: N8.days.map((d) => (d.k === 3 ? { ...d, full: undefined } : d)) });
    ok("a day stage 8's record does not hold whole is missed, and said", r2.n === 0 && r2.of === 1 && r2.days[0].why[0].startsWith("no such day in stage 8's record"));
    const sh = J2(PAGE0.days[3]); sh.record.evening.phi.pop(); const r3 = AG.dayRow(NODE0, { days: [sh] }, N8);
    ok("a day with a tick of phi missing is missed", r3.n === 0 && eq(r3.days[0].why, ["phi (by 0 over 1499 ticks)"]), r3.days[0].why.join("; "));
    const s = AG.asStage8Day(PAGE0.days[2]);
    ok("a page day is given to stage 8's own check without its walk, on a clock of its own acts", !("walk" in s) && Wh.clockOk(s.clock) && s.clock[1].ticks === PAGE0.days[2].forage.ticks && s.clock[4].ticks === 500 && s.orient === PAGE0.days[2].orient);
}
{
    const wk = (i) => (nd, pg) => pg.walks[i], BREAKS = [
        ["11a's record", (nd, pg, s) => { s.sha11a = "0".repeat(64); }, /11a's record is not the committed one \(sha256 0000000000000000\.\.\.\)/], ["stage 8's record", (nd, pg, s) => { s.sha8 = "0".repeat(64); }, /stage 8's record is not the committed one/],
        ["node: another round", (nd) => { nd.round = "fly-day-stage11a"; }, /node's file is not stage 11b's node run/], ["node: another section", (nd) => { nd.section = 19; }, /node's file is not stage 11b's/], ["node: the page's path", (nd) => { nd.path = "page"; }, /node's file is not stage 11b's/], ["node: another registration", (nd) => { nd.registration = { ...nd.registration, registeredAt: "81f543b47" }; }, /node's file is not stage 11b's/],
        ["node: a try-out", (nd) => { nd.tryout = true; }, /a TRYOUT node file/], ["node: no try-out flag", (nd) => { delete nd.tryout; }, /a TRYOUT node file/], ["node: another copy", (nd) => { nd.copy.gzip.sha256 = "0".repeat(64); }, /node's copy of the plume is not the committed one/], ["node: a copy of another size", (nd) => { nd.copy.gzip.bytes--; }, /node's copy/],
        ["node: other cells", (nd) => { nd.copy.unpacked.sha256 = "0".repeat(64); }, /node's copy/], ["node: no copy", (nd) => { delete nd.copy; }, /node's copy/], ["node: 1999 trials", (nd) => { nd.conditions.OFFx0.trials.pop(); }, /node's trials: OFFx0: 1999 trials/], ["node: a condition missing", (nd) => { delete nd.conditions.ONx0; }, /node's trials: ONx0: no trials/],
        ["node: two trials swapped", (nd) => { const t = nd.conditions.FULL.trials; [t[500], t[501]] = [t[501], t[500]]; }, /node's trials: FULL: trial 500; FULL: trial 501/], ["node: other samples", (nd) => { nd.samples = 2700; }, /node's trials: samples or scoreAt/], ["node: other seeds", (nd) => { nd.seeds.seed0 = T0; }, /node's trials: seeds/],
        ["node: a NO-ODOUR trial, by a bit", (nd) => { nd.conditions["NO-ODOUR"].trials[1234].last[0] += 2 ** -52; }, /node's NO-ODOUR trials are not 11a's/], ["node: 99 walks", (nd) => { nd.walks.pop(); }, /node's 99 walks, not 100/], ["node: two walks swapped", (nd) => { const w = nd.walks; [w[7], w[8]] = [w[8], w[7]]; }, /node's walk 1 WIND-OFF: not walk 1 WIND-OFF \(seed 770000002\)/],
        ["node: a walk on another seed", (nd) => { nd.walks[30].seed = T0 + 6; }, /node's walk 6 FULL: not walk 6 FULL/], ["node: a walk that is not its trial's", (nd) => { const w = nd.walks[50], got = w.found; w.found = !got; w.n = got ? 2700 : 1000; w.ticks = Math.floor((20 * w.n + 2) / 3); w.left = got ? 9 : 1; }, /node's walk 10 FULL: not its trial's/], ["node: a walk not found, where its trial found the source", (nd) => { const w = nd.walks.find((x) => x.found && x.k > 1); w.found = false; w.n = 2700; w.ticks = 18000; w.left = 9; }, /not its trial's/],
        ["node: a walk's ticks", (nd) => { nd.walks[50].ticks++; }, /node's walk 10 FULL: its samples, outcome, ticks/], ["node: a walk's sha256", (nd) => { nd.walks[50].sha256 = "made up"; }, /node's walk 10 FULL: its samples/], ["node: a walk found far from the source", (nd) => { const w = nd.walks.find((x) => x.found); w.left = 2.1; }, /its samples, outcome, ticks/],
        ["node: a walk not found, cut short", (nd) => { const w = nd.walks.find((x) => !x.found); w.n = 2000; w.ticks = 13334; }, /its samples, outcome, ticks/], ["node: a walk found a sample late", (nd) => { const w = nd.walks.find((x) => x.found && x.k > 1); w.n--; w.ticks = Math.floor((20 * w.n + 2) / 3); }, /not its trial's/],
        ["page: another round", (nd, pg) => { pg.round = "fly-day-stage8"; }, /the page's file is not stage 11b's page run/], ["page: another section", (nd, pg) => { pg.section = 16; }, /the page's file is not/], ["page: node's path", (nd, pg) => { pg.path = "node"; }, /the page's file is not/], ["page: another registration", (nd, pg) => { pg.registration = { ...pg.registration, registeredAt: "x" }; }, /the page's file is not/],
        ["page: a try-out", (nd, pg) => { pg.tryout = true; }, /a TRYOUT page file/], ["page: no try-out flag", (nd, pg) => { delete pg.tryout; }, /a TRYOUT page file/], ["page: a device", (nd, pg) => { pg.device = {}; }, /the page run asked for a device \(20\.2: none\)/], ["page: an error", (nd, pg) => { pg.pageErrors = ["x"]; }, /the page reported errors/], ["page: no list of errors", (nd, pg) => { delete pg.pageErrors; }, /the page reported errors/],
        ["page: another copy", (nd, pg) => { pg.copy.gzip.sha256 = "0".repeat(64); }, /the page's copy of the plume is not the committed one/], ["page: other cells", (nd, pg) => { pg.copy.unpacked.bytes--; }, /the page's copy/], ["page: a loading time missing", (nd, pg) => { delete pg.copy.ms.unpack; }, /the copy's loading times/], ["page: no whole loading time", (nd, pg) => { pg.copy.ms.total = null; }, /the copy's loading times/],
        ["page: 95 walks", (nd, pg) => { pg.walks.splice(95); }, /the page's 95 walks, not 100/], ["page: two walks swapped", (nd, pg) => { const w = pg.walks; [w[5], w[10]] = [w[10], w[5]]; }, /the page's walk 1 FULL: not walk 1 FULL/], ["page: a walk's ticks", (nd, pg) => { wk(21)(nd, pg).ticks--; }, /the page's walk 4 NO-ODOUR: its samples/],
        ["page: a computing time missing", (nd, pg) => { wk(21)(nd, pg).computeMs = null; }, /the page's walk 4 NO-ODOUR: its computing's time/], ["page: a shown walk stopped", (nd, pg) => { const w = wk(20)(nd, pg); w.early = true; }, /the page's walk 4 FULL: not every sample shown and timed/], ["page: a sample not timed", (nd, pg) => { wk(20)(nd, pg).draw.pop(); }, /not every sample shown and timed/],
        ["page: a sample's time not a time", (nd, pg) => { wk(20)(nd, pg).draw[5] = null; }, /not every sample shown and timed/], ["page: fewer samples shown", (nd, pg) => { wk(20)(nd, pg).shown--; }, /not every sample shown and timed/], ["page: no showing's time", (nd, pg) => { delete wk(20)(nd, pg).wallMs; }, /not every sample shown and timed/],
        ["page: another way shown", (nd, pg) => { const w = wk(22)(nd, pg); w.shown = w.n; }, /the page's walk 4 WIND-OFF: shown, not computed only/], ["page: another way drawn", (nd, pg) => { wk(22)(nd, pg).draw = []; }, /the page's walk 4 WIND-OFF: shown, not computed only/], ["page: walk 0 without every sample", (nd, pg) => { delete wk(0)(nd, pg).every; }, /the page's walk 0 FULL: its every sample is not its sha256's/],
        ["page: walk 1's every sample changed", (nd, pg) => { const w = wk(6)(nd, pg), b = Buffer.from(w.every, "base64"); b[7] ^= 1; w.every = b.toString("base64"); }, /the page's walk 1 NO-ODOUR: its every sample/], ["page: every sample of walk 2", (nd, pg) => { wk(10)(nd, pg).every = "AAAA"; }, /the page's walk 2 FULL: every sample, on a walk that is not 0 or 1/],
        ["page: nine days", (nd, pg) => { pg.days.pop(); }, /the page's days are not 0 to 9 in order \(9 days\)/], ["page: two days swapped", (nd, pg) => { const d = pg.days; [d[2], d[3]] = [d[3], d[2]]; }, /the page's days are not 0 to 9 in order/], ["page: a day's tick times", (nd, pg) => { pg.days[4].orient.whole.pop(); }, /the page's days are not whole: the days are not 16\.2's page days/],
        ["page: a day on the card", (nd, pg) => { pg.days[4].eye = "card"; }, /the page's days are not whole/], ["page: a day stopped", (nd, pg) => { pg.days[4].early = true; }, /the page's days are not whole/], ["page: other units", (nd, pg) => { pg.nUnits = 56; }, /the page's days are not whole: the page run's units/], ["page: a day without its walk", (nd, pg) => { delete pg.days[6].walk; }, /day 6 has no whole walk in it/],
        ["page: a day's walk stopped", (nd, pg) => { pg.days[6].walk.early = true; }, /day 6 has no whole walk in it/], ["page: a day's walk not all shown", (nd, pg) => { pg.days[6].walk.shown--; }, /day 6 has no whole walk in it/], ["page: a day's walk's own numbers", (nd, pg) => { pg.days[6].walk.ticks++; }, /day 6 has no whole walk in it/]];
    const bad = [];
    for (const [name, f, re] of BREAKS) {
        const r = readOf(f), l = lineOf(r, "FILES ");
        if (!(eq(r.rows, { FILES: false }) && r.claim["IN-DAY"] === "NOT WEIGHED" && l.startsWith("FILES MISSES (integrity): ") && re.test(l) && l.includes("; missed: ") && r.lines.length === 5 && r.lines[2] === "FILES MISSED: nothing else is weighed (20.3)." && r.lines[3] === "THE CLAIM: IN-DAY NOT WEIGHED"
            && r.lines[4] === "BRIER over 1 (FILES alone): 0.9216 (FILES 0.96 -> 0)")) bad.push(`${name}${re.test(l) ? "" : " (" + l.slice(-120) + ")"}`);
    }
    ok(`FILES misses, its reason named, and nothing else is weighed, on each of ${BREAKS.length} broken files`, bad.length === 0, bad.slice(0, 4).join(", "));
    ok("a try-out and a page's errors are the page file's own reasons, beside stage 8's day check, which says the same", [[(p) => { p.tryout = true; }, "a TRYOUT page file: not the registered run"], [(p) => { delete p.tryout; }, "a TRYOUT page file: not the registered run"],
        [(p) => { p.pageErrors = ["x"]; }, "the page reported errors"], [(p) => { delete p.pageErrors; }, "the page reported errors"]].every(([f, w]) => { const p = J2(PAGE0); f(p); const y = AG.pageWhy(p); return y.length === 2 && y[0] === w && y[1].startsWith("the page's days are not whole: "); }) && eq(AG.pageWhy(PAGE0), []));
    ok("a clock slip in a day is DAY's miss, not FILES's", readOf((nd, pg) => { pg.days[0].clock[0].ticks = 999; }).rows.FILES === true && readOf((nd, pg) => { pg.days[0].clock[0].ticks = 999; }).rows.DAY === false);
    ok("every one of the reasons is found: a file with three breaks names three", (() => { const l = lineOf(readOf((nd, pg) => { nd.tryout = true; pg.device = 1; pg.walks[3].ticks++; }), "FILES "); return /TRYOUT node file/.test(l) && /asked for a device/.test(l) && /walk 0 ONx0/.test(l); })());
    ok("the reader wants 20.2's own files unless told: the committed copy, 2000 trials from 770000001 of 3600 samples, walks 0 to 19 five ways, days 0 to 9", AG.WANT.copy === C && AG.WANT.held === X.held && AG.WANT.trials === 2000 && AG.WANT.seed0 === R0 && AG.WANT.samples === 3600 && eq(AG.WANT.walks, REG) && eq(AG.WANT.shown, D.pageWalks(false)) && eq(AG.WANT.days, range(0, 9)));
}
{
    const nf = path.join(TMP, "made-node.json"), pf = path.join(TMP, "made-page.json"), nd = JSON.parse(NODE_S), pg = JSON.parse(PAGE_S); nd.modules = { "brain/flyPlume.mjs": sha(fs.readFileSync(path.join(ENG, "brain/flyPlume.mjs"))), "brain/gone.mjs": "0" }; pg.modules = { "fly-day.html": "1" };
    fs.writeFileSync(nf, JSON.stringify(nd) + "\n"); fs.writeFileSync(pf, JSON.stringify(pg) + "\n");
    const go = (args) => spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage11bAgg.mjs"), ...args], { encoding: "utf8", timeout: 120000 }), r = go([nf, pf]);
    ok("the command line reads the two held records from their own places, and the made-up NO-ODOUR trials are not 11a's: FILES misses by that alone, and nothing else is weighed", r.status === 0 && r.stdout.split("\n")[1].endsWith("; missed: node's NO-ODOUR trials are not 11a's") && r.stdout.split("\n").length === 6 && !r.stdout.includes("COPY HOLDS"), r.stdout.split("\n")[1].slice(-120) + r.stderr.slice(0, 200));
    ok("it wants both files and no more", [[], [nf], [nf, pf, "x"]].every((a) => { const z = go(a); return z.status === 2 && z.stderr.includes("usage: node tools/flyDayStage11bAgg.mjs <node json> <page json>"); }));
    ok("modulesChanged: the modules either run recorded that differ now, or are gone, in order", eq(AG.modulesChanged([nd, pg]), ["brain/gone.mjs", "fly-day.html"]) && eq(AG.modulesChanged([null, {}]), []));
    const src = read("tools/flyDayStage11bAgg.mjs"); ok("its modules line is on both runs' files (its text)", src.includes("modulesNow: modulesChanged([node, page])") && src.includes("bytes: { node: nb.length, page: pb.length }") && src.includes("sha11a: sha256(b11), sha8: sha256(b8)"));
}

// ---- 9. the command -----------------------------------------------------------------------------------------------------------------------------------------------------
sec("9. the command: tools/ship/flyDay.mjs --stage 11b (a scripted page; every call a try-out or a refusal, so no broken kit can start the registered run)");
{
    const ro = (v, f = []) => XF.readOptions({ "--out": "x.json", ...v }, new Set(f)), S = { "--stage": "11b" };
    ok("--stage 11b is accepted, a try-out too; the other stages as they were", ro(S).ok && ro(S).opts.stage === "11b" && ro(S).opts.tryout === false && ro(S, ["--tryout"]).opts.tryout === true && ["11", "11c", "14"].every((s) => !ro({ "--stage": s }).ok));
    ok("--size, --hardware and --lead are refused on it, and say why", /stage 11b renders no cube \(20\.2\)/.test(ro({ ...S, "--size": "64" }).message) && /stage 11b asks for no device \(20\.2\)/.test(ro(S, ["--hardware"]).message) && /stage 11b's days have the day's lead-in, sky \(20\.2\)/.test(ro({ ...S, "--lead": "runup" }).message));
    const Z = XF.PAGE_SCRIPT_11B;
    ok("the page script: the copy loaded by the page module, the walks on three canvases, unpaced; the days on the CPU with the page's key and their walks, one-eyed and without the song", Z.includes('await import("/brain/flyDayPlumePage.mjs")') && Z.includes("copy = await WP.loadCopy()") && Z.includes("WP.walkActOnPage({ plume: copy.plume, walks: a.walks, canvases,")
        && Z.includes("world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120)") && Z.includes("walk = WP.dayWalkOf({ plume: copy.plume, tryout: a.tryout })") && Z.includes("P.dayOnCpu({ units: a.units, weights: a.weights, kit, seeds: a.seeds ? a.seeds[i] : null, k: a.days[i], ticks: a.ticks, middleAt: a.middleAt,")
        && Z.includes("canvases, keyCheck: true, walk, onAct:") && !/pace|stop:|eyes|song|requestDevice|yieldEach/.test(Z) && Z.includes("copy: { gzip: copy.gzip, unpacked: copy.unpacked, ms: copy.ms }, walks: w.walks, days") && Z.includes("gpu: !!navigator.gpu"));
    let asked = null;
    const kitP = (o = {}) => ({ runPage: async (a) => { asked = a; return { ok: true, result: { r: { copy: { c: 1 }, walks: [{ k: 0 }, { k: 1 }], days: [{ k: 0 }] }, browser: { userAgent: "u" } }, pageErrors: ["e"] }; }, units: () => [{ x: 1, y: 2, z: 3 }, { x: 4, y: 5, z: 6 }], weights: () => ({ "PLASTIC-1": [7, 8] }),
        loadavg: (() => { let i = 0; return () => [++i, 0, 0]; })(), cores: () => 7, now: (() => { let t = 1000; return () => (t += 2500); })(), read: (rel) => (rel === C.file ? Buffer.from("not opened") : fs.readFileSync(path.join(ENG, rel))), ...o });
    const t = await XF.runDay11b({ tryout: true, kit: kitP() }), T4 = (await import("../flyDayWholeRun.mjs")).TRYOUT;
    ok("runDay11b sends the try-out's walks and stage 4b's two try-out days, whole, the units' places and the trained fly's weights, by the page script, with the hour's time-out and no launch arguments", !!asked && eq(asked.args.walks, D.pageWalks(true)) && asked.args.tryout === true && eq(asked.args.seeds, T4.days) && eq(asked.args.days, [0, 1])
        && asked.args.middleAt === 1000 && asked.args.ticks === null && eq(asked.args.units, [{ x: 1, y: 2 }, { x: 4, y: 5 }]) && eq(asked.args.weights, [7, 8]) && asked.script === Z && asked.timeoutMs === 3600000 && !("launchArgs" in asked), JSON.stringify(asked && { ...asked.args, walks: 0, units: 0 }).slice(0, 300));
    ok("its record: the round, stage, section, registration, path, try-out, no device, the browser, the machine's load before and after, the time, the page's copy, walks, days and errors", eq({ ...t, modules: 0 }, { skipped: false, failed: false, round: "fly-day-stage11b", stage: "11b", section: 20, registration: X.registration, path: "page", tryout: true, device: null, browser: { userAgent: "u" },
        machine: { cores: 7, load: { before: [1, 0, 0], after: [2, 0, 0] } }, seconds: 2.5, modules: 0, copy: { c: 1 }, walks: [{ k: 0 }, { k: 1 }], nUnits: 2, middleAt: 1000, ticksCut: null, days: [{ k: 0 }], pageErrors: ["e"] }));
    const m = Object.keys(t.modules), need = ["tools/ship/flyDay.mjs", "tools/ship/webgpuHarness.mjs", "brain/flyDayPlumePage.mjs", "brain/flyDayPlume.mjs", "brain/flyPlume.mjs", "brain/flyPlumeCopy.mjs", "brain/fixedMath.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayForagePage.mjs", "vendor/plume/plume-10cms-6x6.bin"];
    ok("the modules it records: the command's, its harness and the page's, with all they import, and the copy, each by its sha256", need.every((f) => m.includes(f)) && t.modules["brain/flyDayPlumePage.mjs"] === sha(fs.readFileSync(path.join(ENG, "brain/flyDayPlumePage.mjs"))) && t.modules[C.file] === sha("not opened"), `${m.length} files`);
    const w1 = [{ k: 1, seed: T0 + 1, cond: "FULL" }], d1 = { seeds: [T4.days[1]], days: [1], middleAt: 5, ticks: 9 }; await XF.runDay11b({ tryout: true, kit: kitP(), walks: w1, days: d1 });
    ok("other walks and days on a try-out only", eq(asked.args.walks, w1) && eq(asked.args.days, [1]) && asked.args.middleAt === 5 && /other walks and days are a try-out's only/.test(await awhy(() => XF.runDay11b({ walks: w1, kit: kitP() }))) && /a try-out's only/.test(await awhy(() => XF.runDay11b({ days: d1, kit: kitP() }))));
    const rp = (o) => XF.runDay11b({ tryout: true, kit: kitP({ runPage: async () => o }) });
    parts("a page that did not run", [["skipped", eq(await rp({ skipped: true, reason: "no browser" }), { skipped: true, reason: "no browser" })], ["failed, with its reason", eq(await rp({ ok: false, reason: "bad" }), { failed: true, reason: "bad" })], ["nothing returned", (await rp({ ok: true, result: {} })).failed === true], ["its errors, if that is all it says", eq(await rp({ ok: true, result: null, pageErrors: ["a", "b"] }), { failed: true, reason: "a | b" })]]);
    const src = read("tools/ship/flyDay.mjs"), body = src.slice(src.indexOf("export async function runDay11b"), src.indexOf("export async function main("));
    ok("the registered run is the same code: the flag chooses the walks and the days (its text)", body.includes("d = days || days8Of(tryout)") && body.includes("walks: walks || WD.pageWalks(tryout)") && body.includes("runPage: runInEngineOrigin") && eq(XF.days8Of(false).days, range(0, 9)) && XF.days8Of(false).seeds === null && XF.days8Of(false).middleAt === 1000 && XF.days8Of(false).ticks === null);
    const outs = [], errs = [], files = [], io = (o = {}) => ({ out: (l) => outs.push(l), err: (l) => errs.push(l), writeFile: (f, s) => files.push([f, s]), kit: kitP(o) }), argv = ["--stage", "11b", "--tryout", "--out", "made-up.json"];
    const code = await XF.main(argv, io());
    ok("main: the file written as the run's record, one line said, exit 0", code === 0 && files.length === 1 && files[0][0] === "made-up.json" && files[0][1].endsWith("}\n") && JSON.parse(files[0][1]).round === "fly-day-stage11b" && outs.length === 1 && errs.length === 0
        && outs[0] === "[flyDay] wrote made-up.json: 2 walks and 1 page days with a walk in them (TRYOUT: not the registered run), stage 11b, no device asked for; no row is printed here (tools/flyDayStage11bAgg.mjs reads it with the node file)", outs[0]);
    const c2 = await XF.main(argv, io({ runPage: async () => ({ skipped: true, reason: "no browser" }) })), e2 = errs.pop(), c3 = await XF.main(argv, io({ runPage: async () => ({ ok: false, reason: "it broke" }) })), e3 = errs.pop(), c4 = await XF.main(argv, { ...io(), writeFile: () => { throw new Error("disk full"); } }), e4 = errs.pop();
    ok("main: no browser is exit 3, a page that failed is exit 3, a file that cannot be written is exit 1, each said; nothing written", c2 === 3 && e2.endsWith("no browser page here (stage 11b asks for no device): no browser") && c3 === 3 && e3.endsWith("the page did not run: it broke") && c4 === 1 && e4.endsWith("could not write --out made-up.json: disk full") && files.length === 1 && outs.length === 1);
}

// ---- 10. fly-day.html ---------------------------------------------------------------------------------------------------------------------------------------------------
sec("10. fly-day.html's walk upwind (its text; the page itself is tools/ship/flyDayRun-selfcheck.mjs's 2n)");
{
    const html = read("fly-day.html"), at = html.indexOf('<script type="module">'), head = html.slice(0, at), js = html.slice(at), has = (s) => html.includes(s), sel = (head.match(/<select id="walkCond">(.*?)<\/select>/) || ["", ""])[1];
    ok("the act, between the day and the courtship", has('<option value="day">the day (stage 4b)</option><option value="walk">the walk upwind (stage 11b)</option><option value="follow">the walk it learned (stage 15b)</option><option value="court">'));
    ok("its walkers are WALKERS, by the same names, the whole one first and chosen", eq([...sel.matchAll(/<option value="([^"]+)"( selected)?>([^<]+)<\/option>/g)].map((m) => [m[1], !!m[2], m[3]]), D.WALKERS.map((w, i) => [w.cond, i === 0, w.label])));
    ok("the walk k, 0 to 99", has('<label>walk <input id="walkK" type="number" min="0" max="99" value="0"></label>'));
    ok("the day's switch, on by default, in 20.2's words, among the day's controls", has('<label><input id="dayWalk" type="checkbox" checked style="width:auto"> the walk upwind, before forage (stage 11b)</label>\n  <label><input id="dayFollow"'));
    const words = (head.match(/<p id="walkText"[^>]*>([\s\S]*?)<\/p>/) || ["", ""])[1].replace(/\s+/g, " "), miss = ["acetone in a wind tunnel at 10 cm/s", "in a small copy", "a published model, its values fitted to real flies' walks", "Smell arriving (ON) turns it upwind and hurries it; losing the smell (OFF) slows it and makes it turn about; and the wind by itself turns it gently downwind.",
        "when it comes within 2 cm of it, and it has 3 minutes", "at ten times the pace chosen, and nothing here can change it once it has begun", "forage follows whether or not it found the source: nothing carries from one to the other, and forage's flowers are not at the source", "The night's portrait keeps its five rings: the walk has no cells to record."].filter((s) => !words.includes(s));
    ok("its words: the plume measured and copied small, the model, ON, OFF and the wind, 2 cm and 3 minutes, ten times the pace, what does not carry, the portrait's five rings", miss.length === 0, miss.join(" | "));
    ok("its strip is flyDayPlume's line, under its own name", has('<p id="walkStrip" style="display:none"></p>') && js.includes('el("walkStrip").textContent = "The walk upwind (stage 11b): " + WD.stripLine();'));
    ok("the copy is fetched once, when a walk is first played", js.includes("if (!plumeKit) { stats.textContent = \"fetching, checking and unpacking the plume's small copy (3.5 MB)...\"; plumeKit = await WP.loadCopy(); }") && js.split("WP.loadCopy(").length === 2 && js.includes("let plumeKit = null;"));
    ok("play: walk k by the walker chosen, on its registered seed unless the page's address asks for the try-outs, at ten times the pace chosen, Stop heard, on the page's canvases", js.includes('const cond = el("walkCond").value, k = Math.max(0, Math.min(99, Math.round(Number(el("walkK").value) || 0))), plume = await plumeOfPage();')
        && js.includes('WP.walkActOnPage({ plume, walks: [{ k, seed: WD.walkSeed(k, tryWalks), cond }], canvases, pace: WP.paceOf(Number(el("slow").value)), stop: () => stopped })') && js.includes('if (el("act").value === "walk") { try { await playWalk(); }') && js.includes('stats.textContent = "the walk failed: "'));
    ok("its words after: the walk's, its computing, the pace, a sample's drawing with its share of the computing", js.includes("w = r.walks[0], ms = WD.drawOf(w);") && js.includes("stats.textContent = WD.walkWords(w) + `\\ncomputed whole in ${w.computeMs.toFixed(1)} ms, then shown at ten times the pace chosen` +") && js.includes("a sample's drawing, with its share of the computing: median ${med(ms).toFixed(2)} ms, p95 ${q(ms, 0.95).toFixed(2)} ms (this machine)"));
    ok("the try-outs only by the page's address, and the page says so", js.includes('const tryWalks = new URLSearchParams(location.search).get("walks") === "tryout";') && js.split("tryWalks").length === 9 && js.includes('el("walkTry").style.display = walks && tryWalks ? "" : "none";') && head.includes("(?walks=tryout): walk k is seed 870000001 + k's here, not the registered 770000001 + k's."));
    ok("in the day: with the switch on, day k's walk at the day's pace, on the CPU or the card, one eye or both, with whatever else is chosen; with it off, the older branches", js.includes('if (el("dayWalk").checked || el("dayFollow").checked) {') && js.includes('const walk = el("dayWalk").checked ? WP.dayWalkOf({ plume, pace: WP.paceOf(slow), tryout: tryWalks }) : null;') && js.includes("const opts = { units, weights: weights[\"PLASTIC-1\"], kit, k, lesion, pace, stop: () => stopped, picture: true, song, walk,")
        && js.includes('CD.dayOnCpu({ ...opts, canvases: two ? bothCanvases : canvases, keyCheck: false, ...(two ? { eyes: "both", both: await bothOfPage() } : {}) })') && js.includes("PW.dayOnCard({ ...opts, canvases, device, check: false })") && js.indexOf('if (el("dayWalk").checked || el("dayFollow").checked) {') < js.indexOf("// stage 10: both eyes on the CPU eye, the circuit's direction"));
    ok("the day's summary has the walk's line, after the morning's", js.includes('if (r.walk) lines.push("the walk upwind: " + WD.walkWords(r.walk));') && js.indexOf("morning and evening: orient score") < js.indexOf('lines.push("the walk upwind: "') && js.indexOf('lines.push("the walk upwind: "') < js.indexOf("lines.push(`forage: landed"));
    ok("showAct: its controls with the act, its words and strip with the act or the day's switch, no Measure, its headings; the switch redraws the page's words", js.includes('const walks = a === "walk" || (a === "day" && el("dayWalk").checked);') && js.includes('el("walkControls").style.display = a === "walk" ? "" : "none";') && js.includes('for (const id of ["walkText", "walkStrip"]) el(id).style.display = walks ? "" : "none";')
        && js.includes('if (a === "walk") el("measure").style.display = "none";') && js.includes('if (a === "follow") el("measure").style.display = "none";') && js.includes('ACT_TEXT.walk = ["The walk, from above, upwind to the right", "What the fly smells, and its ON and OFF, over the last 20 s", "Its distance from the source", ""];') && js.includes('el("dayWalk").onchange = showAct;') && js.includes('if (el("act").value === "walk" || el("act").value === "follow") return;'));
}

finish();
