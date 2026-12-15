// WebGLEngine/tools/ship/flyEyeLattice.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeLattice-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 11 (F1 to F9), before this file existed.
//
//   node tools/ship/flyEyeLattice.mjs --out <dir> [--name N] [--source key|engine|both] [--variant mosaic|smooth|both] [--speed 30] [--size 64] [--pano 512] [--eyemap <json, OUTSIDE this repository>]
//
// THE ENGINE'S EYE INTO THE CONNECTOME FLY. The engine's looming ball (a dark ball on a flat sky, the ground off; 1.5 cm, 30 cm/s so r/v is 50 ms, from 3.5 to 80 degrees of angular size, a frame every 10 ms), what the generic eye
// (or a map handed in from OUTSIDE) makes of it, turned into the model's 200 x 150 pixel frames (brain/flyEyeToFrame.mjs: MOSAIC or SMOOTH), and fed to brain/flyEmdLplc2Gf.mjs's lattice variant (runLattice: the 57 right-side
// LPLC2 units at the male-cns lattice positions, the Giant Fiber). Three flights: LOOM, RECEDE (the same frames reversed) and PASS (a ball crossing the screen sideways); and, beside them, the PAPER'S square at the same r/v
// through the same units. It prints, per variant and flight, the Giant Fiber's spikes, the first spike's time and the ball's angular size then, and N_act's peak, then the verdict of every forecast of section 11, freshly computed.
//   --source key     the answer key's panoramas (no renderer; the default)       --source engine  the engine's own render (gfx/device.js, one cube a frame, a headless browser)
//   --source both    both, and F6 (the same verdict from each) is graded
//   --speed          the ball's speed in cm/s (a faster ball is a shorter flight; the registered reading is 30)
//
// *** ZHAO'S VALUES STAY OUTSIDE THE REPOSITORY (GPL-3; Keith 2026-11-30, Part 46). *** With --eyemap this REFUSES a map inside the repository, a map from any commit but the one Part 46 names, and an --out inside
// the repository, and it writes AGGREGATES ONLY (spike counts, times, angles): no cell, no direction, no position, no picture, no per-frame series. The generic eye holds none of Zhao's values.
// Exit status: 0 it ran, 2 a refusal (a bad option or a path that is not allowed), 3 no render path for --source engine/both, or a render that did not run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyEyeLattice]";
const RETINO = path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json");

export const LATTICE_SPEC = Object.freeze({ values: { "--out": "string", "--name": "string", "--source": "string", "--variant": "string", "--speed": "string", "--size": "string", "--pano": "string", "--eyemap": "string" }, flags: [] });
export const LATTICE_DEFAULTS = Object.freeze({ name: "lat", source: "key", variant: "both", speed: B.STIM.speed, size: 64, pano: 512 });
export const STIMULI = Object.freeze(["loom", "recede", "pass"]);

// ---- the options ------------------------------------------------------------------------------------------------------------------------------------------------

/** The options as a run, or the refusal as text. Pure: { ok: true, opts } or { ok: false, message }. */
export function readOptions(values) {
    const v = values || {}, d = LATTICE_DEFAULTS, bad = (message) => ({ ok: false, message });
    const num = (s, what, lo, hi, int = false) => { const x = Number(s); return (!Number.isFinite(x) || x < lo || x > hi || (int && !Number.isInteger(x))) ? { err: `${what} ${s} -- ${int ? "a whole number" : "a number"} from ${lo} to ${hi}` } : { x }; };
    if (!v["--out"]) return bad("--out is needed to run");
    const name = v["--name"] || d.name, source = v["--source"] || d.source, variant = v["--variant"] || d.variant;
    if (!/^[A-Za-z0-9_.-]{1,60}$/.test(name)) return bad(`--name ${name} -- letters, digits, _ . - only`);
    if (!["key", "engine", "both"].includes(source)) return bad(`--source ${source} -- key, engine or both`);
    if (!["mosaic", "smooth", "both"].includes(variant)) return bad(`--variant ${variant} -- mosaic, smooth or both`);
    const sp = num(v["--speed"] ?? d.speed, "--speed", 3, 300); if (sp.err) return bad(sp.err);
    const sz = num(v["--size"] ?? d.size, "--size", 16, 256, true); if (sz.err) return bad(sz.err);
    const pa = num(v["--pano"] ?? d.pano, "--pano", 128, 1024, true); if (pa.err) return bad(pa.err);
    if (pa.x % 2) return bad(`--pano ${v["--pano"]} -- an even number (the panorama is twice as wide as high)`);
    return { ok: true, opts: { out: v["--out"], name, source, variant, speed: sp.x, size: sz.x, pano: pa.x, eyemap: v["--eyemap"] || null } };
}
export const variantIds = (variant) => (variant === "both" ? ["mosaic", "smooth"] : [variant]);

// ---- Zhao's map stays outside -----------------------------------------------------------------------------------------------------------------------------------

/** Is `p` inside `root` (or the root itself)? Either separator is read as one: win32's path.relative answers "..\\x" where posix answers "../x", and a probe that spells every relative path with backslashes on a posix box (winPathShim) showed the guard reading a map OUTSIDE the repository as inside it. The one thing given up: on posix a file INSIDE the repository whose own name starts with "..\\" would be read as outside. `rel` is path.relative, a parameter so a gate can hand in the other spelling. */
export const insideOf = (root, p, rel = path.relative) => { const r = rel(root, p).replace(/\\/g, "/"); return r !== ".." && !r.startsWith("../") && !path.isAbsolute(r); };   // win32-ok: the separators are normalised before the leading ".." is read; "" is the root itself
const realOrSelf = (p) => { let q = path.resolve(p); const tail = []; for (;;) { try { return path.join(fs.realpathSync(q), ...tail); } catch { const up = path.dirname(q); if (up === q) return path.resolve(p); tail.unshift(path.basename(q)); q = up; } } };
export const repoRoot = () => { try { return fs.realpathSync(execFileSync("git", ["-C", ENG, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()); } catch { return fs.realpathSync(path.dirname(ENG)); } };

/** The real eye from a map OUTSIDE the repository, or the reason it is refused: { ok: true, eye } or { ok: false, message }. Refused: a map inside the repository, an --out inside it, a map from another commit than Part 46's, a map with no columns' directions. */
export function loadRealEye({ eyemapPath, outDir, root = repoRoot() }) {
    const bad = (message) => ({ ok: false, message }), emReal = realOrSelf(eyemapPath);
    if (insideOf(root, emReal)) return bad(`--eyemap ${eyemapPath} is inside this repository; Zhao's values are kept outside it (Part 46)`);
    if (insideOf(root, realOrSelf(outDir))) return bad(`--out ${outDir} is inside this repository and --eyemap was given: the results are written outside it (Part 46)`);
    let map; try { map = JSON.parse(fs.readFileSync(emReal, "utf8")); } catch (e) { return bad(`--eyemap ${eyemapPath} could not be read: ${String(e.message).slice(0, 120)}`); }
    if (map.commit !== C.CAL.eyemapCommit) return bad(`the map is from commit ${map.commit}, Part 46 names ${C.CAL.eyemapCommit}`);
    if (!Array.isArray(map.columns) || map.columns.length < 3 || !map.columns.every((c) => Array.isArray(c.dir) && c.dir.length === 3)) return bad("the map has no columns with a dir");
    return { ok: true, eye: F.latticeFromDirections(map.columns.map((c) => c.dir)) };
}

// ---- the experiment ---------------------------------------------------------------------------------------------------------------------------------------------

/** The right-side LPLC2 units of the male-cns retinotopy file (the model's own latticeUnits, nominal 5 degrees a column). */
export function loadUnits(side = "R") { return M.latticeUnits(JSON.parse(fs.readFileSync(RETINO, "utf8")), { side }).units; }

/** The eye's values for one flight, frame by frame, from the answer key (no renderer). */
export function keyValues(eye, rows, { pano = LATTICE_DEFAULTS.pano } = {}) {
    const P0 = V.makePose();
    return rows.map((row) => V.keyEyeView(B.sceneOf(P0, row), P0, eye, { width: pano, height: pano / 2, ss: 2 }).values);
}

/**
 * The registered experiment on values already made. `values` = { loom: [one array of cell values per frame], pass: [...] } (RECEDE is LOOM reversed), `units` the model's units, `variants` ["mosaic", "smooth"],
 * `speed` the ball's cm/s (the paper's square is run at the same r/v). Returns { variants: { mosaic: { loom, recede, pass }, smooth: ... }, baseline, series } where each reading is B.readRun's,
 * the baseline is the paper's square through the same units, and `series` (when keepSeries) the N_act of each run, frame by frame.
 */
export function runExperiment({ eye, units, values, variants, speed = LATTICE_DEFAULTS.speed, keepSeries = false, maps = null }) {
    const geo = Object.fromEntries(STIMULI.map((k) => [k, B.stimulus(k, { speed })])), out = { variants: {}, baseline: null, series: {} }, mk = maps || {};
    for (const kind of variants) {
        const map = mk[kind] || B.makeFrameMap(eye, kind), res = {};
        if (!values.loom || values.loom.length !== geo.loom.length || !values.pass || values.pass.length !== geo.pass.length) throw new Error(`runExperiment: ${values.loom && values.loom.length} loom and ${values.pass && values.pass.length} pass frames, the flights have ${geo.loom.length} and ${geo.pass.length}`);
        for (const stim of STIMULI) {
            const vals = stim === "recede" ? [...values.loom].reverse() : values[stim], frames = vals.map((v) => B.eyeFrame(map, v)), run = M.runLattice(frames, units);
            res[stim] = B.readRun(run, geo[stim].map((r) => r.theta));
            if (keepSeries) out.series[`${kind}-${stim}`] = run.nAct;
        }
        out.variants[kind] = res;
    }
    const sq = M.loomingSquare({ rv: B.STIM.r / speed }), br = M.runLattice(sq.frames, units);
    out.baseline = B.readRun(br, sq.theta);
    return out;
}

// ---- ADDED AFTER THE READ (register 11.2): what makes the Giant Fiber fire EARLIER for the eye's ball than for the paper's square (F5 missed) ------------------------------------------------

/** The same flight WITHOUT the eye: the answer key's luminance along every pixel's own direction (a crisp ball, with its shading), frame by frame, as the model's frames. */
export function crispFrames(rows, { axis = F.makeEye().axis } = {}) {
    const P0 = V.makePose(), dirs = B.pixelDirections(axis), P = B.FRAME.w * B.FRAME.h;
    return rows.map((row) => {
        const sc = B.sceneOf(P0, row), data = new Float32Array(P);
        for (let p = 0; p < P; p++) data[p] = V.lumaAlong(sc, P0.eye, V.toWorld(P0, [dirs[3 * p], dirs[3 * p + 1], dirs[3 * p + 2]]));
        return { w: B.FRAME.w, h: B.FRAME.h, data };
    });
}
/** The crisp frames blurred by a Gaussian of the eye's own acceptance width (FWHM in degrees, over the planar screen's pixel pitch AT THE CENTRE, about 0.95 degrees): a separable blur, the edge pixels clamped, cut at 3 sigma. The eye's blur WITHOUT its sampling: what is left of the eye when the cells' own lattice is taken away. */
export function blurFrames(frames, fwhmDeg = 5) {
    const pxDeg = Math.atan((2 * Math.tan((B.FRAME.fovDeg / 2) * Math.PI / 180)) / B.FRAME.w) * 180 / Math.PI, sigma = fwhmDeg / 2.354820045 / pxDeg;
    if (!(fwhmDeg > 0)) return frames.map((f) => ({ w: f.w, h: f.h, data: Float32Array.from(f.data) }));
    const half = Math.max(1, Math.ceil(3 * sigma)), k = new Float64Array(2 * half + 1);
    let sum = 0; for (let i = -half; i <= half; i++) { k[i + half] = Math.exp(-(i * i) / (2 * sigma * sigma)); sum += k[i + half]; }
    for (let i = 0; i < k.length; i++) k[i] /= sum;
    const { w, h } = B.FRAME;
    return frames.map((f) => {
        const t = new Float32Array(w * h), o = new Float32Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -half; i <= half; i++) a += k[i + half] * f.data[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = a; }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -half; i <= half; i++) a += k[i + half] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; o[y * w + x] = a; }
        return { w, h, data: o };
    });
}
/** The paper's square at another contrast: its dark `fg` on a background `bg` (the square's own 0 and 0.5 mapped linearly), with the square's angle per frame. */
export function squareAtContrast({ rv, fg, bg }) {
    const sq = M.loomingSquare({ rv });
    return { frames: sq.frames.map((f) => ({ w: f.w, h: f.h, data: Float32Array.from(f.data, (v) => fg + (v / 0.5) * (bg - fg)) })), theta: sq.theta };
}

// ---- the forecasts of register section 11, as code --------------------------------------------------------------------------------------------------------------

const deg1 = (x) => (x === null ? "none" : x.toFixed(1));
const fires = (r) => r.spikes > 0;
/**
 * F1 to F8 of register section 11, each graded on what it is handed: { id, held: true | false | null, text }. `r` = { eyeKind: "generic" | "real", key: result, engine: result | null } with results as runExperiment returns.
 * A generic run grades F1 to F6 (F6 only with both sources); a real-map run grades F7 and F8 only. A forecast about a variant that was not run is null. F9 (the gate's cost) is the gate's.
 */
export function forecastRows(r) {
    const rows = [], k = r.key, row = (id, held, text) => rows.push({ id, held, text }), none = (id, what) => rows.push({ id, held: null, text: `not graded: ${what}` });
    const real = r.eyeKind === "real", V1 = k.variants, mo = V1.mosaic, sm = V1.smooth, base = k.baseline;
    const silent = (kind, stim) => (V1[kind] ? V1[kind][stim].spikes === 0 : null);
    const text = (kind, stim) => (V1[kind] ? `${V1[kind][stim].spikes} spikes (first at ${deg1(V1[kind][stim].firstTheta)} degrees)` : "not run");
    if (!real) {
        if (mo) row("F1", fires(mo.loom), `LOOM, mosaic: ${text("mosaic", "loom")}, N_act peak ${mo.loom.nActMax}`); else none("F1", "the mosaic variant was not run");
        if (sm) row("F2", fires(sm.loom), `LOOM, smooth: ${text("smooth", "loom")}, N_act peak ${sm.loom.nActMax}`); else none("F2", "the smooth variant was not run");
        const rec = Object.keys(V1).map((kind) => `${kind} ${V1[kind].recede.spikes}`).join(", ");
        row("F3", Object.keys(V1).every((kind) => silent(kind, "recede")), `RECEDE, spikes per variant: ${rec} (wanted 0)`);
        const pas = Object.keys(V1).map((kind) => `${kind} ${V1[kind].pass.spikes}`).join(", ");
        row("F4", Object.keys(V1).every((kind) => silent(kind, "pass")), `PASS, spikes per variant: ${pas} (wanted 0)`);
        const firing = Object.keys(V1).filter((kind) => fires(V1[kind].loom));
        if (!firing.length) none("F5", "no LOOM fired");
        else if (base.firstTheta === null) none("F5", "the paper's square did not fire at this r/v, so there is no angle to compare with");
        else row("F5", firing.every((kind) => V1[kind].loom.firstTheta > base.firstTheta), `first spike's angle ${firing.map((kind) => `${kind} ${deg1(V1[kind].loom.firstTheta)}`).join(", ")} against the paper's square ${deg1(base.firstTheta)} degrees`);
        if (r.engine) {
            const diffs = []; for (const kind of Object.keys(V1)) for (const stim of STIMULI) if (r.engine.variants[kind] && fires(V1[kind][stim]) !== fires(r.engine.variants[kind][stim])) diffs.push(`${kind} ${stim}`);
            row("F6", diffs.length === 0, diffs.length ? `the engine's render and the answer key disagree on: ${diffs.join(", ")}` : "the engine's render and the answer key give the same verdict (fires or silent) for every variant and flight");
        } else none("F6", "needs --source both");
        none("F7", "a real-map run grades it"); none("F8", "a real-map run grades it");
    } else {
        for (const id of ["F1", "F2", "F3", "F4", "F5", "F6"]) none(id, "a generic-eye run grades it");
        if (mo) row("F7", fires(mo.loom), `real map, LOOM, mosaic: ${text("mosaic", "loom")}, N_act peak ${mo.loom.nActMax}`); else none("F7", "the mosaic variant was not run");
        if (mo) row("F8", mo.recede.spikes === 0 && mo.pass.spikes === 0, `real map, mosaic: RECEDE ${mo.recede.spikes} spikes, PASS ${mo.pass.spikes} spikes (wanted 0 and 0)`); else none("F8", "the mosaic variant was not run");
    }
    return rows;
}
export const verdictOf = (row) => (row.held === null ? "n/a" : row.held ? "HELD" : "MISSED");

/** The report as lines. */
export function formatReport(r) {
    const L = [], k = r.key;
    L.push(`${TAG} eye: ${r.eyeKind === "real" ? "a map handed in from outside the repository (aggregates only below)" : "the generic eye"}; ball r/v ${(B.STIM.r / r.speed * 1000).toFixed(0)} ms (${r.speed} cm/s); ${r.units} right-side LPLC2 units; source ${r.engine ? "answer key and engine render" : "answer key"}`);
    const b = k.baseline;
    L.push(`${TAG} the paper's square at the same r/v, through the same units: ${b.spikes} spikes, first at ${deg1(b.firstTheta)} degrees, N_act peak ${b.nActMax}`);
    const one = (label, res) => { for (const kind of Object.keys(res.variants)) for (const stim of STIMULI) { const x = res.variants[kind][stim]; L.push(`${TAG} ${label} ${kind} ${stim}: ${x.spikes} spikes, first at ${x.firstT === null ? "none" : x.firstT.toFixed(2) + " s"} (ball ${deg1(x.firstTheta)} degrees), N_act peak ${x.nActMax} at frame ${x.nActMaxFrame} of ${x.frames}`); } };
    one("key", k); if (r.engine) one("engine", r.engine);
    for (const row of forecastRows(r)) L.push(`${TAG} forecast ${row.id}: ${verdictOf(row)} -- ${row.text}`);
    return L;
}

/** The result as a json document: with a real map, scalars only (no per-frame series, no cell, no direction). */
export function resultJson(r, opts) {
    const strip = (res) => (res ? { variants: res.variants, baseline: res.baseline } : null), j = { name: opts.name, eye: r.eyeKind === "real" ? "real map (aggregates only)" : "generic", speed: r.speed, units: r.units, source: opts.source, key: strip(r.key), engine: strip(r.engine), forecasts: forecastRows(r).map((x) => ({ id: x.id, verdict: verdictOf(x), text: x.text })) };
    if (r.eyeKind !== "real") j.series = { key: r.key.series, engine: r.engine ? r.engine.series : null };
    return j;
}

// ---- the command ------------------------------------------------------------------------------------------------------------------------------------------------

/** The engine's own render of each scene (one cube each, fixed eye) in the headless browser, in batches; returns the unpacked cubes or throws with the reason. */
async function engineCubes(scenes, eye, size) {
    const out = [], BATCH = 40;
    for (let i = 0; i < scenes.length; i += BATCH) {
        const rr = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, args: { scenes: scenes.slice(i, i + BATCH), eye, size }, script: `async (a) => {
            const { requestDevice } = await import("/gfx/device.js");
            const V = await import("/brain/flyEngineView.mjs");
            const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
            const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
            const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
            const cubes = []; for (const sc of a.scenes) cubes.push(V.packCube(await V.captureField(dev, sc, a.eye, { size: a.size })));
            dev.destroy(); return { errs, cubes };
        }` });
        if (!rr.ok || !rr.result) throw new Error(`the engine's render did not run: ${String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ")).slice(0, 300)}`);
        if (rr.result.errs.length) throw new Error(`the device reported errors: ${rr.result.errs.join(" | ").slice(0, 300)}`);
        for (const c of rr.result.cubes) out.push(V.unpackCube(c));
    }
    return out;
}
export async function engineValues(eye, geo, { size, pano }) {
    const P0 = V.makePose(), rows = [...geo.loom, ...geo.pass], cubes = await engineCubes(rows.map((row) => B.sceneOf(P0, row)), P0.eye, size);
    const vals = cubes.map((c) => F.eyeView(V.panoramaFromCube(c, P0, { width: pano, height: pano / 2, ss: 2 }), eye));
    return { loom: vals.slice(0, geo.loom.length), pass: vals.slice(geo.loom.length) };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const argv = process.argv.slice(2), refuse = (msg, code = 2) => { console.error(`${TAG} REFUSED: ${msg}`); process.exit(code); };
    const cli = parseArgs(argv, LATTICE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyEyeLattice", cli.errors, LATTICE_SPEC)) console.error(l); process.exit(2); }
    if (argv.length === 0) {
        console.log(`${TAG} would put the engine's looming ball (and its reverse, and a ball passing sideways) through the fly eye into the connectome fly's 57 right-side LPLC2 units and Giant Fiber, as the mosaic and the smooth upsampling of the eye's cells, and print the spikes and the verdict of every forecast of register section 11. Nothing was run.`);
        process.exit(0);
    }
    const o = readOptions(cli.values);
    if (!o.ok) refuse(o.message);
    const opts = o.opts;
    let eye = F.makeEye(), eyeKind = "generic";
    if (opts.eyemap) { const re = loadRealEye({ eyemapPath: opts.eyemap, outDir: opts.out }); if (!re.ok) refuse(re.message); eye = re.eye; eyeKind = "real"; }
    if (opts.source !== "key") { const skip = webgpuSkipReason(); if (skip) refuse(`no render path on this machine: ${skip}`, 3); }
    const geo = { loom: B.stimulus("loom", { speed: opts.speed }), pass: B.stimulus("pass", { speed: opts.speed }) }, units = loadUnits("R"), variants = variantIds(opts.variant);
    const keep = eyeKind !== "real", maps = Object.fromEntries(variants.map((kind) => [kind, B.makeFrameMap(eye, kind)]));
    const keyVals = { loom: keyValues(eye, geo.loom, opts), pass: keyValues(eye, geo.pass, opts) };
    const key = runExperiment({ eye, units, values: keyVals, variants, speed: opts.speed, keepSeries: keep, maps });
    let engine = null;
    if (opts.source !== "key") {
        let ev; try { ev = await engineValues(eye, geo, opts); } catch (e) { refuse(String((e && e.message) || e).slice(0, 400), 3); }
        engine = runExperiment({ eye, units, values: ev, variants, speed: opts.speed, keepSeries: keep, maps });
    }
    const r = { eyeKind, speed: opts.speed, units: units.length, key, engine };
    fs.mkdirSync(opts.out, { recursive: true });
    fs.writeFileSync(path.join(opts.out, `${opts.name}-lattice.json`), JSON.stringify(resultJson(r, opts)) + "\n");
    for (const l of formatReport(r)) console.log(l);
    console.log(`${TAG} wrote ${opts.name}-lattice.json into ${opts.out}`);
    process.exit(0);
}
