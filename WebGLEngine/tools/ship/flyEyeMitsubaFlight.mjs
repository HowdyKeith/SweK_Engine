// WebGLEngine/tools/ship/flyEyeMitsubaFlight.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeMitsubaFlight-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 12 (M1 to M12).
//
//   node tools/ship/flyEyeMitsubaFlight.mjs --spec <out.json>                     write the flights as the tree's own modules place them, in the FLY frame, for tools/flyEyeMitsubaFlight.py
//   node tools/ship/flyEyeMitsubaFlight.mjs --gather <panorama dir> --out <file>   the generic eye's cell values of every panorama Mitsuba made, into ONE file (FEV1, gzip)
//   node tools/ship/flyEyeMitsubaFlight.mjs --read <file> [--out <dir>]            the Mitsuba values against the answer key's, and both through the stage 3 bridge and model; the verdict of every forecast M2 to M11
//
// MITSUBA'S OWN RAYS AS THE REFERENCE FOR THE FLIGHTS. Stage 3 (tools/ship/flyEyeLattice.mjs) put the engine's looming ball through the eye into the connectome fly with every number made by this tree's own
// code. Here the ball's FIRST HIT along each ray is Mitsuba's (the aov integrator: position and shading normal, one ray a pixel), the engine's own shade formula is applied to it, and a ray that hits nothing is the
// sky's luminance; the six faces are resampled to the module's equirectangular layout and the SAME gather reads them. The spec holds the fly-frame geometry, so the Python holds no pose code of this tree's.
//
// The FEV1 file: gzip of "FEV1", u32 header length, the header as utf8 json, then frames x cells unsigned 16-bit values (value = u16 / 65535 x header.scale), the loom's frames first and the pass's after.
// Exit status: 0 it ran, 2 a refusal (a bad option, no mode, a missing or malformed input).
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import * as L from "./flyEyeLattice.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";

const TAG = "[flyEyeMitsubaFlight]";
export const MITSUBA_SPEC = Object.freeze({ values: { "--spec": "string", "--gather": "string", "--out": "string", "--read": "string" }, flags: [] });
export const MITSUBA_FLIGHT = Object.freeze({ registered: "brain/FLY_ENGINE_VIEW_WIP.md", panoWidth: 512, panoHeight: 256, ss: 2, cutDeg: 10, engineMosaicFirstDeg: 46.3, committed: "brain/flyEyeViewMitsubaFlight.fev1.gz" });

// ---- the spec ---------------------------------------------------------------------------------------------------------------------------------------------------

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** The flights as the tree's own modules place them, in the FLY frame (+x front, +y left, +z up): the ball's centre and radius per frame, the lamp, the ambient, the sky's and the ball's luminance. Pure. */
export function flightSpec({ speed = B.STIM.speed } = {}) {
    const P0 = V.makePose(), geo = { loom: B.stimulus("loom", { speed }), pass: B.stimulus("pass", { speed }) }, frames = [];
    for (const flight of ["loom", "pass"]) geo[flight].forEach((row, i) => {
        const ball = B.sceneOf(P0, row).balls[0];
        frames.push({ flight, i, theta: row.theta, az: row.az, el: row.el, c: V.toFly(P0, sub3(ball.c, P0.eye)), r: ball.r });
    });
    const lamp = V.toFly(P0, sub3(V.FIELD.lamp.slice(0, 3), P0.eye));
    return { registered: MITSUBA_FLIGHT.registered, speed, counts: { loom: geo.loom.length, pass: geo.pass.length }, lamp, ambient: V.FIELD.lamp[3], skyY: V.lumaOf(...V.FIELD.sky.map((x) => x / 255)), ballY: V.lumaOf(...V.FIELD.ball.map((x) => x / 255)), frames };
}

// ---- the file ---------------------------------------------------------------------------------------------------------------------------------------------------

/** The cells' values of every frame (an array of arrays, the loom's first) into the FEV1 bytes (gzip, no clock in it). `header` is merged into the stored json (scale, counts, cells are made here). */
export function writeFev1(values, header = {}) {
    const frames = values.length, cells = frames ? values[0].length : 0;
    if (!frames || !cells || values.some((v) => v.length !== cells)) throw new Error("writeFev1: every frame needs the same, non-zero count of cells");
    let scale = 0; for (const v of values) for (let k = 0; k < cells; k++) { if (!(v[k] >= 0)) throw new Error("writeFev1: a value is negative or not a number"); if (v[k] > scale) scale = v[k]; }
    if (!(scale > 0)) throw new Error("writeFev1: every value is 0");
    const h = Buffer.from(JSON.stringify({ ...header, frames, cells, scale: Math.fround(scale) }), "utf8"), out = Buffer.alloc(8 + h.length + 2 * frames * cells);
    out.write("FEV1", 0, "latin1"); out.writeUInt32LE(h.length, 4); h.copy(out, 8);
    let o = 8 + h.length; const sc = Math.fround(scale);
    for (const v of values) for (let k = 0; k < cells; k++) { out.writeUInt16LE(Math.min(65535, Math.round((v[k] / sc) * 65535)), o); o += 2; }
    return zlib.gzipSync(out, { level: 9 });
}
/** The bytes of a FEV1 file (gzipped or not) back into { header, values: [Float64Array per frame] }, or a refusal by name. */
export function readFev1(buf) {
    let b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
    if (b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b);
    if (b.length < 8 || b.toString("latin1", 0, 4) !== "FEV1") throw new Error("readFev1: not a FEV1 file");
    const hl = b.readUInt32LE(4); if (b.length < 8 + hl) throw new Error("readFev1: the header is cut short");
    const header = JSON.parse(b.toString("utf8", 8, 8 + hl)), { frames, cells, scale } = header;
    if (!(frames > 0 && cells > 0 && scale > 0)) throw new Error("readFev1: the header has no frames, cells or scale");
    if (b.length !== 8 + hl + 2 * frames * cells) throw new Error(`readFev1: ${b.length} bytes for ${frames} frames of ${cells} cells (wanted ${8 + hl + 2 * frames * cells})`);
    const values = []; let o = 8 + hl;
    for (let f = 0; f < frames; f++) { const v = new Float64Array(cells); for (let k = 0; k < cells; k++, o += 2) v[k] = (b.readUInt16LE(o) / 65535) * scale; values.push(v); }
    return { header, values };
}

// ---- the gather -------------------------------------------------------------------------------------------------------------------------------------------------

/** The generic eye's values for every panorama in `dir` (loom-000.fep1.gz ... then pass-000...), the spec's counts; { values, meta }. */
export function gatherDir(dir, spec, eye = F.makeEye()) {
    const values = [];
    for (const flight of ["loom", "pass"]) for (let i = 0; i < spec.counts[flight]; i++) {
        const f = path.join(dir, `${flight}-${String(i).padStart(3, "0")}.fep1.gz`);
        if (!fs.existsSync(f)) throw new Error(`gatherDir: ${f} is missing (the spec has ${spec.counts[flight]} ${flight} frames)`);
        const pano = F.parsePanorama(zlib.gunzipSync(fs.readFileSync(f)));
        if (pano.width !== MITSUBA_FLIGHT.panoWidth || pano.height !== MITSUBA_FLIGHT.panoHeight) throw new Error(`gatherDir: ${f} is ${pano.width} x ${pano.height}, wanted ${MITSUBA_FLIGHT.panoWidth} x ${MITSUBA_FLIGHT.panoHeight}`);
        values.push(Float64Array.from(F.eyeView(pano, eye)));
    }
    const mp = path.join(dir, "meta.json"), meta = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, "utf8")) : {};
    return { values, meta };
}

// ---- the comparison ---------------------------------------------------------------------------------------------------------------------------------------------

const quant = (sorted, q) => { if (!sorted.length) return NaN; const x = q * (sorted.length - 1), lo = Math.floor(x), hi = Math.ceil(x); return sorted[lo] + (sorted[hi] - sorted[lo]) * (x - lo); };
/** The indices of the cells whose cone touches the ball: the axis is within (the ball's half angle + the acceptance cut) of the ball's centre direction. */
export function touchingCells(eye, row, cutDeg = MITSUBA_FLIGHT.cutDeg) {
    const c = F.dirOf(row.az, row.el), lim = row.theta / 2 + cutDeg, out = [];
    for (let k = 0; k < eye.n; k++) if (F.angleDeg([eye.dirs[3 * k], eye.dirs[3 * k + 1], eye.dirs[3 * k + 2]], c) <= lim) out.push(k);
    return out;
}
/**
 * Mitsuba's eye values against the key's, per frame and cell, as a percentage of the sky's luminance: the cells that touch the ball (median, 95th percentile, max, count), the cells that do not
 * (max, count), the largest of all and where. `rows` the flights' rows in the order of the values (the loom's, then the pass's).
 */
export function agreement({ mitsuba, key, rows, eye, sky = V.lumaOf(...V.FIELD.sky.map((x) => x / 255)), cutDeg = MITSUBA_FLIGHT.cutDeg }) {
    if (mitsuba.length !== key.length || key.length !== rows.length) throw new Error(`agreement: ${mitsuba.length} Mitsuba frames, ${key.length} key frames, ${rows.length} rows`);
    const touch = [], free = { n: 0, max: 0 }; let maxAll = 0, worst = null;
    for (let f = 0; f < rows.length; f++) {
        const t = new Set(touchingCells(eye, rows[f], cutDeg));
        for (let k = 0; k < eye.n; k++) {
            const e = (100 * Math.abs(mitsuba[f][k] - key[f][k])) / sky;
            if (t.has(k)) touch.push(e); else { free.n++; if (e > free.max) free.max = e; }
            if (e > maxAll) { maxAll = e; worst = { frame: f, cell: k }; }
        }
    }
    const s = Float64Array.from(touch).sort();
    return { touching: { n: touch.length, median: quant(s, 0.5), p95: quant(s, 0.95), max: s.length ? s[s.length - 1] : NaN }, free, maxAll, worst };
}

// ---- the forecasts ----------------------------------------------------------------------------------------------------------------------------------------------

const deg1 = (x) => (x === null || x === undefined ? "none" : x.toFixed(1));
/**
 * M2 to M11 of register section 12, each graded on what it is handed: { id, held: true | false | null, text }. `r` = { agreement, key, mitsuba (runExperiment results), seconds (Mitsuba's render, or null), bytes (the file, or null) }.
 * M1 is the shade table's, M12 the gate's cost: both the gate's. A forecast about a thing not handed in is null (n/a).
 */
export function mitsubaForecastRows(r) {
    const rows = [], row = (id, held, text) => rows.push({ id, held, text }), none = (id, what) => rows.push({ id, held: null, text: `not graded: ${what}` });
    const A = r.agreement, K = r.key.variants, Mv = r.mitsuba.variants, fires = (x) => x.spikes > 0, f1 = (x) => (x === null ? "none" : String(x));
    row("M2", A.free.max <= 0.01, `cells that do not touch the ball: ${A.free.n} cell-frames, the largest difference ${A.free.max.toExponential(2)} percent of the sky (wanted 0.01 or less)`);
    row("M3", A.touching.median <= 0.5 && A.touching.p95 <= 2, `cells that touch the ball: ${A.touching.n} cell-frames, median ${A.touching.median.toFixed(3)}, 95th percentile ${A.touching.p95.toFixed(3)} percent of the sky (wanted 0.5 and 2 or less)`);
    row("M4", A.maxAll <= 6, `the largest difference of any cell in any frame: ${A.maxAll.toFixed(3)} percent of the sky, at frame ${A.worst ? A.worst.frame : "-"} cell ${A.worst ? A.worst.cell : "-"} (wanted 6 or less)`);
    const diffs = []; for (const kind of Object.keys(K)) for (const stim of L.STIMULI) if (Mv[kind] && fires(K[kind][stim]) !== fires(Mv[kind][stim])) diffs.push(`${kind} ${stim}`);
    row("M5", diffs.length === 0, diffs.length ? `the Giant Fiber's verdict (fires or silent) from the Mitsuba values differs from the key's on: ${diffs.join(", ")}` : "the Giant Fiber's verdict from the Mitsuba values equals the key's for every variant and flight");
    const fr = Object.keys(K).filter((kind) => Mv[kind] && K[kind].loom.firstFrame !== null && Mv[kind].loom.firstFrame !== null), dfr = fr.map((kind) => Math.abs(K[kind].loom.firstFrame - Mv[kind].loom.firstFrame));
    if (!fr.length) { none("M6", "no variant's loom fired in both"); none("M7", "no variant's loom fired in both"); }
    else {
        row("M6", dfr.every((d) => d <= 1), `the loom's first spike's frame, key against Mitsuba: ${fr.map((kind, i) => `${kind} ${f1(K[kind].loom.firstFrame)} against ${f1(Mv[kind].loom.firstFrame)}`).join(", ")} (wanted within 1 of each)`);
        row("M7", dfr.every((d) => d === 0), `...the same frame in every variant: ${dfr.every((d) => d === 0) ? "yes" : "no"}`);
    }
    const cn = Object.keys(K).filter((kind) => Mv[kind] && fires(K[kind].loom));
    if (!cn.length) none("M8", "the key's loom did not fire"); else row("M8", cn.every((kind) => Math.abs(Mv[kind].loom.spikes - K[kind].loom.spikes) <= 0.25 * K[kind].loom.spikes), `the loom's spike counts, key against Mitsuba: ${cn.map((kind) => `${kind} ${K[kind].loom.spikes} against ${Mv[kind].loom.spikes}`).join(", ")} (wanted within 25 percent)`);
    if (!K.mosaic || !Mv.mosaic || K.mosaic.loom.firstTheta === null || Mv.mosaic.loom.firstTheta === null) none("M9", "the mosaic loom did not fire in both");
    else { const dk = Math.abs(Mv.mosaic.loom.firstTheta - K.mosaic.loom.firstTheta), de = Math.abs(Mv.mosaic.loom.firstTheta - MITSUBA_FLIGHT.engineMosaicFirstDeg); row("M9", dk < de, `the mosaic loom's first spike from Mitsuba ${deg1(Mv.mosaic.loom.firstTheta)} degrees; the key's ${deg1(K.mosaic.loom.firstTheta)}, the engine's own render's ${deg1(MITSUBA_FLIGHT.engineMosaicFirstDeg)} (stage 3's read of record): nearer the ${dk < de ? "key" : de < dk ? "engine's render" : "neither (a tie)"}`); }
    if (r.seconds === null || r.seconds === undefined) none("M10", "no render time came with the file"); else row("M10", r.seconds <= 900, `Mitsuba's render of both flights: ${r.seconds.toFixed(0)} s (wanted 900 or less)`);
    if (r.bytes === null || r.bytes === undefined) none("M11", "no file size"); else row("M11", r.bytes <= 600 * 1024, `the committed file: ${(r.bytes / 1024).toFixed(0)} KB (wanted 600 or less)`);
    return rows;
}
export const verdictOf = L.verdictOf;

/** The report as lines. */
export function formatReport(r) {
    const out = [], A = r.agreement;
    out.push(`${TAG} Mitsuba ${r.mitsubaVersion || "?"} first hits, the engine's shade, the generic eye (757 cells); ${r.frames} frames; the answer key beside it; ${r.units} right-side LPLC2 units`);
    out.push(`${TAG} eye values, Mitsuba against the key (percent of the sky): touching ${A.touching.n} cell-frames median ${A.touching.median.toFixed(3)} p95 ${A.touching.p95.toFixed(3)} max ${A.touching.max.toFixed(3)}; not touching ${A.free.n} cell-frames max ${A.free.max.toExponential(2)}; largest of all ${A.maxAll.toFixed(3)}`);
    for (const [label, res] of [["key", r.key], ["mitsuba", r.mitsuba]]) {
        out.push(`${TAG} ${label}: the paper's square at the same r/v: ${res.baseline.spikes} spikes, first at ${deg1(res.baseline.firstTheta)} degrees`);
        for (const kind of Object.keys(res.variants)) for (const stim of L.STIMULI) { const x = res.variants[kind][stim]; out.push(`${TAG} ${label} ${kind} ${stim}: ${x.spikes} spikes, first frame ${x.firstFrame === null ? "none" : x.firstFrame} (ball ${deg1(x.firstTheta)} degrees), N_act peak ${x.nActMax}`); }
    }
    for (const row of mitsubaForecastRows(r)) out.push(`${TAG} forecast ${row.id}: ${L.verdictOf(row)} -- ${row.text}`);
    if (r.controls) {
        const c = r.controls, ids = Object.keys(c.nActDiff);
        out.push(`${TAG} added after the read: the frames at which N_act differs between the key's values and Mitsuba's: ${ids.map((id) => `${id.replace("-", " ")} ${c.nActDiff[id].length ? c.nActDiff[id].join(" ") : "none"}`).join("; ")}`);
        for (const kind of Object.keys(c.windows)) { const w = c.windows[kind]; out.push(`${TAG} added after the read: ${kind} loom, N_act at frames ${w.from} to ${w.to}: key ${w.key.join(" ")}; mitsuba ${w.mitsuba.join(" ")}; Mitsuba's dark flux over the key's ${w.fluxRatio.map((x) => (x === null ? "-" : x.toFixed(4))).join(" ")}`); }
    }
    return out;
}

/** The comparison made from a FEV1 file: the key's values for the same frames, the agreement, and the model's readings from both. Reads the answer key (about 100 ms a frame). */
export function readFlights(file, { speed = B.STIM.speed, eye = F.makeEye(), units = L.loadUnits("R"), keyVals = null, specOf = flightSpec } = {}) {
    const bytes = fs.statSync(file).size, fev = readFev1(fs.readFileSync(file)), spec = specOf({ speed }), rows = spec.frames;
    if (fev.header.frames !== rows.length || fev.header.cells !== eye.n) throw new Error(`readFlights: the file has ${fev.header.frames} frames of ${fev.header.cells} cells; the flights are ${rows.length} frames and the eye ${eye.n} cells`);
    const nL = spec.counts.loom, geo = { loom: B.stimulus("loom", { speed }), pass: B.stimulus("pass", { speed }) };
    // The answer key is made from the stage 3 flights' OWN rows (az, el, dist, theta: B.stimulus), as stage 3 made it; the spec's rows are the fly-frame centres Mitsuba was given and carry no `dist`, so a key made from them
    // would be a sky with no ball (the first read of this experiment was exactly that, and the gate's pin on the key's readings caught it). Here the two are held to each other by name before anything is read.
    spec.frames.forEach((f, k) => { const g = k < nL ? geo.loom[k] : geo.pass[k - nL]; if (!g || f.az !== g.az || f.el !== g.el || Math.abs(f.theta - g.theta) > 1e-9) throw new Error(`readFlights: the spec's frame ${k} (${f.flight} ${f.i}) is not the stimulus's`); });
    const kv = keyVals || { loom: L.keyValues(eye, geo.loom, { pano: MITSUBA_FLIGHT.panoWidth }), pass: L.keyValues(eye, geo.pass, { pano: MITSUBA_FLIGHT.panoWidth }) };
    const mv = { loom: fev.values.slice(0, nL), pass: fev.values.slice(nL) }, maps = Object.fromEntries(["mosaic", "smooth"].map((k) => [k, B.makeFrameMap(eye, k)]));
    const ag = agreement({ mitsuba: fev.values, key: [...kv.loom, ...kv.pass], rows, eye });
    const key = L.runExperiment({ eye, units, values: kv, variants: ["mosaic", "smooth"], speed, maps, keepSeries: true }), mitsuba = L.runExperiment({ eye, units, values: mv, variants: ["mosaic", "smooth"], speed, maps, keepSeries: true });
    const controls = controlsOf({ key, mitsuba, keyValues: kv, mitsubaValues: mv });
    return { agreement: ag, key, mitsuba, controls, seconds: fev.header.seconds === undefined ? null : fev.header.seconds, bytes, frames: rows.length, units: units.length, mitsubaVersion: fev.header.mitsuba, header: fev.header };
}

// ---- ADDED AFTER THE READ (register 12.2): why Mitsuba and the key differ by one frame in the mosaic loom (M7, M9 missed) ---------------------------------------------------------------------------------

/** The frames at which two N_act series differ (the series are arrays of whole numbers, one a frame). */
export function nActDiffFrames(a, b) { const out = [], n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) out.push(i); return out; }
/** The luminance the cells lose to the ball: the sum over cells of (sky - value). */
export const darkFlux = (v, sky = V.lumaOf(...V.FIELD.sky.map((x) => x / 255))) => { let s = 0; for (let k = 0; k < v.length; k++) s += sky - v[k]; return s; };
/**
 * What the one-frame difference is made of, from the two runs (made with keepSeries) and the two sets of eye values: where the model's active-unit count N_act differs between the key's values and Mitsuba's, in every variant and flight;
 * and, around the loom's first spike (from 4 frames before the earlier of the two first spikes to 4 after the later), the two N_act series and Mitsuba's dark flux over the key's, per frame. Pure.
 */
export function controlsOf({ key, mitsuba, keyValues, mitsubaValues, sky = V.lumaOf(...V.FIELD.sky.map((x) => x / 255)), before = 4, after = 4 }) {
    const nActDiff = {}, windows = {};
    for (const kind of Object.keys(key.variants)) for (const stim of L.STIMULI) { const id = `${kind}-${stim}`; if (key.series[id] && mitsuba.series[id]) nActDiff[id] = nActDiffFrames(Array.from(key.series[id]), Array.from(mitsuba.series[id])); }
    for (const kind of Object.keys(key.variants)) {
        const fk = key.variants[kind].loom.firstFrame, fm = mitsuba.variants[kind] ? mitsuba.variants[kind].loom.firstFrame : null, have = [fk, fm].filter((x) => x !== null && x !== undefined);
        if (!have.length || !key.series[`${kind}-loom`] || !mitsuba.series[`${kind}-loom`]) continue;
        const a = Math.max(0, Math.min(...have) - before), b = Math.min(key.series[`${kind}-loom`].length - 1, Math.max(...have) + after), frames = [];
        for (let f = a; f <= b; f++) frames.push(f);
        windows[kind] = { from: a, to: b, key: frames.map((f) => key.series[`${kind}-loom`][f]), mitsuba: frames.map((f) => mitsuba.series[`${kind}-loom`][f]), fluxRatio: frames.map((f) => { const d = darkFlux(keyValues.loom[f], sky); return d > 0 ? darkFlux(mitsubaValues.loom[f], sky) / d : null; }) };
    }
    return { nActDiff, windows };
}

// ---- the command ------------------------------------------------------------------------------------------------------------------------------------------------

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 12, committed at 5524a0152 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 12, registeredAt: "5524a0152", forecasts: Object.freeze(["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const argv = process.argv.slice(2), refuse = (msg, code = 2) => { console.error(`${TAG} REFUSED: ${msg}`); process.exit(code); };
    const cli = parseArgs(argv, MITSUBA_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyEyeMitsubaFlight", cli.errors, MITSUBA_SPEC)) console.error(l); process.exit(2); }
    if (argv.length === 0) {
        console.log(`${TAG} would write the stage 3 flights' geometry for Mitsuba (--spec), gather the eye's values from the panoramas Mitsuba made (--gather <dir> --out <file>), or compare a gathered file with the answer key and run the connectome fly on both (--read <file>). Nothing was run.`);
        process.exit(0);
    }
    const v = cli.values, modes = ["--spec", "--gather", "--read"].filter((m) => v[m]);
    if (modes.length !== 1) refuse(`exactly one of --spec, --gather, --read is needed (got ${modes.length ? modes.join(", ") : "none"})`);
    if (v["--spec"]) {
        fs.writeFileSync(v["--spec"], JSON.stringify(flightSpec()) + "\n");
        console.log(`${TAG} wrote ${v["--spec"]}: ${flightSpec().frames.length} frames`);
    } else if (v["--gather"]) {
        if (!v["--out"]) refuse("--gather needs --out <file>");
        const spec = flightSpec(); let g; try { g = gatherDir(v["--gather"], spec); } catch (e) { refuse(String(e.message).slice(0, 300)); }
        const bytes = writeFev1(g.values, { registered: MITSUBA_FLIGHT.registered, mitsuba: g.meta.mitsuba || null, integrator: g.meta.integrator || null, facePx: g.meta.facePx || null, equirect: [MITSUBA_FLIGHT.panoWidth, MITSUBA_FLIGHT.panoHeight], sub: g.meta.sub || null, seconds: g.meta.seconds === undefined ? null : g.meta.seconds, secondsPerFrame: g.meta.secondsPerFrame || null, specSha256: g.meta.specSha256 || null, speed: spec.speed, counts: spec.counts, eye: "generic" });
        fs.writeFileSync(v["--out"], bytes);
        console.log(`${TAG} wrote ${v["--out"]}: ${g.values.length} frames of ${g.values[0].length} cells, ${bytes.length} bytes`);
    } else {
        let r; try { r = readFlights(v["--read"]); } catch (e) { refuse(String(e.message).slice(0, 300)); }
        for (const l of formatReport(r)) console.log(l);
        if (v["--out"]) {
            fs.mkdirSync(v["--out"], { recursive: true });
            fs.writeFileSync(path.join(v["--out"], "mitsuba-flight.json"), JSON.stringify({ agreement: r.agreement, key: { variants: r.key.variants, baseline: r.key.baseline }, mitsuba: { variants: r.mitsuba.variants, baseline: r.mitsuba.baseline }, forecasts: mitsubaForecastRows(r).map((x) => ({ id: x.id, verdict: L.verdictOf(x), text: x.text })), controls: r.controls }) + "\n");
            console.log(`${TAG} wrote mitsuba-flight.json into ${v["--out"]}`);
        }
    }
    process.exit(0);
}
