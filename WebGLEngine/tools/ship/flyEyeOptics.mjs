// WebGLEngine/tools/ship/flyEyeOptics.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeOptics-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 13 (P1 to P8, C1 to C5, O1 to O5, X1 and X2), before this file existed.
//
//   node tools/ship/flyEyeOptics.mjs --out <dir> [--name N] [--speed 30] [--pano 512]
//
// HOW MUCH OF THE STAGE 3 VERDICT SURVIVES A MORE FLY-LIKE EYE. Stage 3 (tools/ship/flyEyeLattice.mjs) put the engine's looming ball through a generic eye of 757 cells, a 5 degree pitch, luminance only, into the connectome fly's
// 57 right-side LPLC2 units and Giant Fiber. This runs the SAME flights (LOOM, RECEDE, PASS at 30 cm/s, 157 frames each, the ground off) through the SAME bridge (brain/flyEyeToFrame.mjs: MOSAIC and SMOOTH) and the SAME model
// (brain/flyEmdLplc2Gf.mjs runLattice), changing only what the register of section 13 names:
//   the PITCH          3, 4.15, 5, 6.5 and 8 degrees (makeEye({ pitchDeg }); the acceptance FWHM held at 5 degrees), luminance, both polarities
//   the CHANNEL        green (G only), blue (B only) and red (R only) of the DISPLAY's primaries, at pitch 5. NOT photoreceptors: the engine has no spectrum and no ultraviolet; the point is to vary the sign and size of the ball's contrast
//   the POLARITY       the model's layer 1 taken apart: "off" (the darkening pathway only) and "on" (the brightening one only), for luminance and for red, at pitch 5; and the paper's square beside them
// The model's own layer 1 is already a T4/T5 motion detector, so NO motion channel is added at the eye (it would filter twice). The real map's cells are not used: this command has no --eyemap, and the generic eye holds none of Zhao's values.
// It prints, per run, the Giant Fiber's spikes and the first spike's frame, then the verdict of every forecast of section 13, freshly computed (HELD or MISSED), then the controls added after the read (register 13.2: the paper's square reversed, the ball against the sky per channel, the lattice jitter; printed, never graded), and writes AGGREGATES ONLY (no picture, no per-frame series).
// Exit status: 0 it ran, 2 a refusal (a bad option).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";

const TAG = "[flyEyeOptics]";
export const OPTICS_SPEC = Object.freeze({ values: { "--out": "string", "--name": "string", "--speed": "string", "--pano": "string" }, flags: [] });
export const OPTICS_DEFAULTS = Object.freeze({ name: "optics", speed: B.STIM.speed, pano: 512 });
export const FLIGHTS = Object.freeze(["loom", "recede", "pass"]);
export const VARIANTS = Object.freeze(["mosaic", "smooth"]);
export const CHANNELS = Object.freeze(["luma", "green", "blue", "red"]);
export const PITCHES = Object.freeze([3, 4.15, 5, 6.5, 8]);
export const BASE_PITCH = 5;
export const POLARITIES = Object.freeze(["both", "off", "on"]);

// ---- the options ------------------------------------------------------------------------------------------------------------------------------------------------

/** The options as a run, or the refusal as text. Pure: { ok: true, opts } or { ok: false, message }. */
export function readOptions(values) {
    const v = values || {}, d = OPTICS_DEFAULTS, bad = (message) => ({ ok: false, message });
    const num = (s, what, lo, hi, int = false) => { const x = Number(s); return (!Number.isFinite(x) || x < lo || x > hi || (int && !Number.isInteger(x))) ? { err: `${what} ${s} -- ${int ? "a whole number" : "a number"} from ${lo} to ${hi}` } : { x }; };
    if (!v["--out"]) return bad("--out is needed to run");
    const name = v["--name"] || d.name;
    if (!/^[A-Za-z0-9_.-]{1,60}$/.test(name)) return bad(`--name ${name} -- letters, digits, _ . - only`);
    const sp = num(v["--speed"] ?? d.speed, "--speed", 3, 300); if (sp.err) return bad(sp.err);
    const pa = num(v["--pano"] ?? d.pano, "--pano", 128, 1024, true); if (pa.err) return bad(pa.err);
    if (pa.x % 2) return bad(`--pano ${v["--pano"]} -- an even number (the panorama is twice as wide as high)`);
    return { ok: true, opts: { out: v["--out"], name, speed: sp.x, pano: pa.x } };
}

// ---- the grid of register section 13 ----------------------------------------------------------------------------------------------------------------------------

/** The cells of the grid, in the registered order: pitches at luminance and "both" (5), the three channels at pitch 5 and "both" (3), polarity "off" and "on" at pitch 5 for luminance and red (4). Each is run on 2 variants and 3 flights. */
export function gridCells() {
    const cells = [];
    for (const pitch of PITCHES) cells.push({ pitch, channel: "luma", polarity: "both" });
    for (const channel of ["green", "blue", "red"]) cells.push({ pitch: BASE_PITCH, channel, polarity: "both" });
    for (const channel of ["luma", "red"]) for (const polarity of ["off", "on"]) cells.push({ pitch: BASE_PITCH, channel, polarity });
    return cells.map((c) => ({ ...c, id: cellId(c) }));
}
export const cellId = (c) => `${c.channel}-p${c.pitch}-${c.polarity}`;
/** The (pitch, channel) pairs whose cell values the grid needs (the polarities reuse them): 8 of them. */
export function valuePairs(cells = gridCells()) {
    const seen = new Set(), out = [];
    for (const c of cells) { const k = `${c.channel}@${c.pitch}`; if (!seen.has(k)) { seen.add(k); out.push({ channel: c.channel, pitch: c.pitch }); } }
    return out;
}

// ---- the source: the answer key in three channels ---------------------------------------------------------------------------------------------------------------

/**
 * The answer key's panoramas of one scene in ONE pass over the rays: { red, green, blue, luma } (flyEyeView panoramas of `width` x `height`, each pixel the mean of ss x ss sub-pixel centres), the colour from V.radianceAlong
 * (display-referred 0..1, as the engine draws it) and `luma` = V.lumaOf of each ray's colour (the same sum, in the same order, as V.panoramaFromScene: so luma here IS stage 3's panorama, to the last bit).
 */
export function panoramasFromScene(scene, P, { width = 512, height = 256, ss = 2 } = {}) {
    const n = width * height, R = new Float64Array(n), G = new Float64Array(n), Bl = new Float64Array(n), Y = new Float64Array(n), dAz = 360 / width, dEl = 180 / height;
    for (let r = 0; r < height; r++) for (let c = 0; c < width; c++) {
        let sr = 0, sg = 0, sb = 0, sy = 0;
        for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) {
            const d = F.dirOf(-180 + (c + (a + 0.5) / ss) * dAz, 90 - (r + (b + 0.5) / ss) * dEl), col = V.radianceAlong(scene, P.eye, V.toWorld(P, d));
            sr += col[0]; sg += col[1]; sb += col[2]; sy += V.lumaOf(col[0], col[1], col[2]);
        }
        const k = r * width + c, m = ss * ss; R[k] = sr / m; G[k] = sg / m; Bl[k] = sb / m; Y[k] = sy / m;
    }
    return { red: F.makePanorama(width, height, R), green: F.makePanorama(width, height, G), blue: F.makePanorama(width, height, Bl), luma: F.makePanorama(width, height, Y) };
}
const PANO_OF = Object.freeze({ luma: "luma", green: "green", blue: "blue", red: "red" });

/** The values of the needed (pitch, channel) pairs for a flight, frame by frame: { "luma@5": [Float64Array per frame], ... }. `eyes` maps a pitch (as a number) to its eye. */
export function flightValues(rows, eyes, pairs, { pano = OPTICS_DEFAULTS.pano } = {}) {
    const P0 = V.makePose(), out = Object.fromEntries(pairs.map((p) => [`${p.channel}@${p.pitch}`, []]));
    for (const row of rows) {
        const pp = panoramasFromScene(B.sceneOf(P0, row), P0, { width: pano, height: pano / 2, ss: 2 });
        for (const p of pairs) out[`${p.channel}@${p.pitch}`].push(F.eyeView(pp[PANO_OF[p.channel]], eyes.get(p.pitch)));
    }
    return out;
}

// ---- the runs -----------------------------------------------------------------------------------------------------------------------------------------------------

/** One flight through the model at one polarity, read the way stage 3 reads it: B.readRun(run, the flight's angles). `frames` are the model's frames in the flight's order. */
export function runFlight(frames, theta, units, polarity) {
    return B.readRun(M.runLattice(frames, units, { params: { polarity } }), theta);
}

/**
 * The registered grid on values already made. `values` = { loom: {key: [per-frame values]}, pass: {...} } from flightValues, `eyes` pitch -> eye, `units` the model's, `speed` the ball's cm/s.
 * Returns { speed, units, eyes: { "5": cell count, ... }, cells: [{ id, pitch, channel, polarity, nCells, variants: { mosaic: { loom, recede, pass }, smooth: ... } }], square: { both, off, on } } with every reading B.readRun's.
 */
export function runGrid({ values, eyes, units, speed = OPTICS_DEFAULTS.speed, cells = gridCells() }) {
    const geo = Object.fromEntries(FLIGHTS.map((k) => [k, B.stimulus(k, { speed })])), theta = Object.fromEntries(FLIGHTS.map((k) => [k, geo[k].map((r) => r.theta)]));
    const maps = new Map(), slots = new Array(cells.length), out = { speed, units: units.length, eyes: {}, cells: [], square: {} };
    for (const [pitch, eye] of eyes) out.eyes[String(pitch)] = eye.n;
    const mapOf = (pitch, kind) => { const k = `${pitch}/${kind}`; if (!maps.has(k)) maps.set(k, B.makeFrameMap(eyes.get(pitch), kind)); return maps.get(k); };
    // The cells that share a (channel, pitch) share its frames (the polarities only change the model): the frames of one group are made, used and dropped, so 28 sets of 157 frames are never held at once.
    const groups = new Map();
    cells.forEach((c, i) => { const k = `${c.channel}@${c.pitch}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
    for (const [key, idx] of groups) {
        const c0 = cells[idx[0]], fr = {};
        for (const kind of VARIANTS) {
            fr[kind] = {};
            for (const flight of ["loom", "pass"]) { const vals = values[flight][key]; if (!vals) throw new Error(`runGrid: no ${flight} values for ${c0.channel} at pitch ${c0.pitch}`); fr[kind][flight] = vals.map((v) => B.eyeFrame(mapOf(c0.pitch, kind), v)); }
        }
        for (const i of idx) {
            const c = cells[i], res = {};
            for (const kind of VARIANTS) {
                const loom = fr[kind].loom, pass = fr[kind].pass;
                res[kind] = { loom: runFlight(loom, theta.loom, units, c.polarity), recede: runFlight([...loom].reverse(), theta.recede, units, c.polarity), pass: runFlight(pass, theta.pass, units, c.polarity) };
            }
            slots[i] = { id: c.id || cellId(c), pitch: c.pitch, channel: c.channel, polarity: c.polarity, nCells: eyes.get(c.pitch).n, variants: res };
        }
    }
    out.cells = slots;
    const sq = M.loomingSquare({ rv: B.STIM.r / speed });
    for (const polarity of POLARITIES) out.square[polarity] = runFlight(sq.frames, sq.theta, units, polarity);
    return out;
}

/** The whole registered experiment from the answer key: the panoramas, the eyes, the grid; with the seconds it took. */
export function runRegistered({ speed = OPTICS_DEFAULTS.speed, pano = OPTICS_DEFAULTS.pano, units = loadUnits("R"), cells = gridCells() } = {}) {
    const t0 = performance.now(), pairs = valuePairs(cells), eyes = new Map();
    for (const pitch of new Set(pairs.map((p) => p.pitch))) eyes.set(pitch, F.makeEye({ pitchDeg: pitch }));
    const values = { loom: flightValues(B.stimulus("loom", { speed }), eyes, pairs, { pano }), pass: flightValues(B.stimulus("pass", { speed }), eyes, pairs, { pano }) };
    const r = runGrid({ values, eyes, units, speed, cells });
    r.seconds = (performance.now() - t0) / 1000;
    return r;
}

// ---- ADDED AFTER THE READ (register 13.2): what the two misses are, as far as it can be said ------------------------------------------------------------------------------
// P6 missed on a tie and O4 missed on red's ON only being silent. Not forecasts: three controls, PRINTED and never graded.
//   the bright square   the paper's square REVERSED (bright on a dark ground) through the same units, "both", OFF only and ON only: can the ON pathway fire the Giant Fiber at all in this lattice? (the dark square cannot say: it has nothing brighter)
//   the ball and the sky  per channel, how many pixels of the ball's disc are brighter than the sky and how many darker, at five sizes of the ball (the red ball was forecast to have "both polarities"; how much of it is brighter?)
//   the lattice jitter  the mosaic's spike count was 90, 70, 90, 65, 65 across the pitches: is that a law of the pitch or the lattice's position? The luma LOOM again, at three pitches, the eye's axis moved in azimuth by -1 to +1 degree (the ball stays where it is)
export const JITTER = Object.freeze({ pitches: Object.freeze([4.15, 5, 6.5]), offsetsDeg: Object.freeze([-1, -0.5, 0, 0.5, 1]) });
export const BALL_THETAS = Object.freeze([10, 20, 40, 60, 80]);

/** The paper's square reversed (bright on a dark ground) at the same r/v, through the units at each polarity: { both, off, on }. */
export function brightSquareControl({ speed = OPTICS_DEFAULTS.speed, units = loadUnits("R") } = {}) {
    const sq = M.loomingSquare({ rv: B.STIM.r / speed, dark: false });
    return Object.fromEntries(POLARITIES.map((p) => [p, runFlight(sq.frames, sq.theta, units, p)]));
}

/**
 * The ball against the sky, per channel: for the last LOOM frame whose ball is no larger than each of `thetas` (degrees), the panorama at ONE ray a pixel (ss 1: no mixed pixel), the pixels that differ from the sky's value in that channel
 * (the ball's) and how many of them are brighter and how many darker. Returns [{ theta, frame, red: { ball, brighter, darker }, green, blue, luma }].
 */
export function ballVsSky({ speed = OPTICS_DEFAULTS.speed, pano = OPTICS_DEFAULTS.pano, thetas = BALL_THETAS } = {}) {
    const rows = B.stimulus("loom", { speed }), P0 = V.makePose(), sky = { red: V.FIELD.sky[0] / 255, green: V.FIELD.sky[1] / 255, blue: V.FIELD.sky[2] / 255, luma: V.lumaOf(V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255) };
    return thetas.map((target) => {
        let k = 0; for (let i = 0; i < rows.length; i++) if (rows[i].theta <= target) k = i;
        const pp = panoramasFromScene(B.sceneOf(P0, rows[k]), P0, { width: pano, height: pano / 2, ss: 1 }), o = { theta: rows[k].theta, frame: k };
        for (const ch of CHANNELS) { let ball = 0, brighter = 0, darker = 0; for (const v of pp[ch].data) { const d = v - sky[ch]; if (Math.abs(d) > 1e-9) { ball++; if (d > 0) brighter++; else darker++; } } o[ch] = { ball, brighter, darker }; }
        return o;
    });
}

/**
 * The luma LOOM at each of `pitches`, the eye's axis moved by each of `offsets` degrees in azimuth (the ball stays at the stimulus's azimuth, so it is that far from the frame's centre), mosaic and smooth, polarity "both".
 * Returns [{ pitch, offsetDeg, nCells, mosaic, smooth }] (pitch-major, offset-minor), each reading B.readRun's.
 */
export function latticeJitter({ speed = OPTICS_DEFAULTS.speed, pano = OPTICS_DEFAULTS.pano, units = loadUnits("R"), pitches = JITTER.pitches, offsets = JITTER.offsetsDeg } = {}) {
    const rows = B.stimulus("loom", { speed }), theta = rows.map((r) => r.theta), P0 = V.makePose(), combos = [];
    for (const pitch of pitches) for (const off of offsets) combos.push({ pitch, off, eye: F.makeEye({ pitchDeg: pitch, axisAzDeg: B.STIM.az + off }), values: [] });
    for (const row of rows) { const lum = panoramasFromScene(B.sceneOf(P0, row), P0, { width: pano, height: pano / 2, ss: 2 }).luma; for (const c of combos) c.values.push(F.eyeView(lum, c.eye)); }
    return combos.map((c) => {
        const o = { pitch: c.pitch, offsetDeg: c.off, nCells: c.eye.n };
        for (const kind of VARIANTS) { const map = B.makeFrameMap(c.eye, kind); o[kind] = runFlight(c.values.map((v) => B.eyeFrame(map, v)), theta, units, "both"); }
        return o;
    });
}

/** The three controls of register 13.2: { brightSquare, ballVsSky, jitter }. */
export function runControls({ speed = OPTICS_DEFAULTS.speed, pano = OPTICS_DEFAULTS.pano, units = loadUnits("R"), pitches = JITTER.pitches, offsets = JITTER.offsetsDeg, thetas = BALL_THETAS } = {}) {
    return { brightSquare: brightSquareControl({ speed, units }), ballVsSky: ballVsSky({ speed, pano, thetas }), jitter: latticeJitter({ speed, pano, units, pitches, offsets }) };
}

// ---- the forecasts of register section 13, as code ---------------------------------------------------------------------------------------------------------------

const deg1 = (x) => (x === null || x === undefined ? "none" : x.toFixed(1));
const fires = (x) => x.spikes > 0, silent = (x) => x.spikes === 0;
export const cellOf = (r, channel, pitch, polarity = "both") => r.cells.find((c) => c.channel === channel && c.pitch === pitch && c.polarity === polarity) || null;
const readText = (x) => `${x.spikes} spikes (first frame ${x.firstFrame === null ? "none" : x.firstFrame}, ball ${deg1(x.firstTheta)} degrees)`;
const frameDiffer = (a, b) => (a.firstFrame === null || b.firstFrame === null ? null : Math.abs(a.firstFrame - b.firstFrame));

/**
 * P1 to P8, C1 to C5, O1 to O5 and X1 of register section 13, each graded on what it is handed: { id, held: true | false | null, text }. X2 (the gate's cost) is the gate's. A forecast whose cells are not in the result is null ("not graded");
 * one that wanted a first spike where nothing fired is MISSED, with the reading in its text.
 */
export function forecastRows(r) {
    const rows = [], row = (id, held, text) => rows.push({ id, held, text }), none = (id, what) => rows.push({ id, held: null, text: `not graded: ${what}` });
    const need = (id, ...cs) => { if (cs.every(Boolean)) return true; none(id, "a cell of the grid is not in this result"); return false; };
    const L5 = cellOf(r, "luma", 5), L415 = cellOf(r, "luma", 4.15), L3 = cellOf(r, "luma", 3), L8 = cellOf(r, "luma", 8);
    const GR = cellOf(r, "green", 5), BL = cellOf(r, "blue", 5), RD = cellOf(r, "red", 5);
    const LO = cellOf(r, "luma", 5, "off"), LN = cellOf(r, "luma", 5, "on"), RO = cellOf(r, "red", 5, "off"), RN = cellOf(r, "red", 5, "on");
    const verdict = (x) => `LOOM ${x.loom.spikes}, RECEDE ${x.recede.spikes}, PASS ${x.pass.spikes}`;
    const loomOnly = (c) => VARIANTS.every((k) => fires(c.variants[k].loom) && silent(c.variants[k].recede) && silent(c.variants[k].pass));
    const loomOnlyIn = (c, k) => fires(c.variants[k].loom) && silent(c.variants[k].recede) && silent(c.variants[k].pass);
    const text2 = (c) => VARIANTS.map((k) => `${k} ${verdict(c.variants[k])}`).join("; ");

    const n415 = r.eyes ? r.eyes["4.15"] : undefined;
    if (n415 === undefined) none("P1", "the 4.15 degree eye is not in this result"); else row("P1", n415 >= 1090 && n415 <= 1110, `the generic eye at 4.15 degrees has ${n415} cells (wanted 1090 to 1110)`);
    if (need("P2", L5)) { const m = L5.variants.mosaic.loom, s = L5.variants.smooth.loom; row("P2", m.spikes === 90 && m.firstFrame === 152 && s.spikes === 90 && s.firstFrame === 150, `pitch 5, luma, both: mosaic LOOM ${readText(m)}, smooth LOOM ${readText(s)} (stage 3's key: 90 spikes first frame 152 and 90 first frame 150)`); }
    if (need("P3", L415)) row("P3", loomOnly(L415), `4.15 degrees, luma: ${text2(L415)} (wanted LOOM firing and the others 0)`);
    if (need("P4", L415, L5)) { const a = L415.variants.smooth.loom, b = L5.variants.smooth.loom, d = frameDiffer(a, b); row("P4", d !== null && d <= 1, `smooth LOOM's first frame: 4.15 degrees ${a.firstFrame === null ? "none" : a.firstFrame}, pitch 5 ${b.firstFrame === null ? "none" : b.firstFrame} (wanted within 1)`); }
    if (need("P5", L415, L5)) { const a = L415.variants.mosaic.loom, b = L5.variants.mosaic.loom, d = frameDiffer(a, b); row("P5", d !== null && d <= 2, `mosaic LOOM's first frame: 4.15 degrees ${a.firstFrame === null ? "none" : a.firstFrame}, pitch 5 ${b.firstFrame === null ? "none" : b.firstFrame} (wanted within 2)`); }
    if (need("P6", L3, L8)) {
        const g3 = frameDiffer(L3.variants.mosaic.loom, L3.variants.smooth.loom), g8 = frameDiffer(L8.variants.mosaic.loom, L8.variants.smooth.loom);
        row("P6", g3 !== null && g8 !== null && g3 < g8, `the mosaic and the smooth first frames differ by ${g3 === null ? "no first spike" : g3 + " frames"} at pitch 3 and by ${g8 === null ? "no first spike" : g8 + " frames"} at pitch 8 (wanted the first smaller)`);
    }
    if (need("P7", L8)) row("P7", loomOnlyIn(L8, "smooth"), `pitch 8, smooth: ${verdict(L8.variants.smooth)} (wanted LOOM firing and the others 0)`);
    if (need("P8", L8)) row("P8", loomOnlyIn(L8, "mosaic"), `pitch 8, mosaic: ${verdict(L8.variants.mosaic)} (wanted LOOM firing and the others 0)`);
    if (need("C1", GR, BL)) row("C1", loomOnly(GR) && loomOnly(BL), `green: ${text2(GR)}; blue: ${text2(BL)} (wanted LOOM firing and the others 0, in both variants)`);
    if (need("C2", GR, BL, L5)) {
        const ds = []; for (const [nm, c] of [["green", GR], ["blue", BL]]) for (const k of VARIANTS) ds.push([`${nm} ${k}`, frameDiffer(c.variants[k].loom, L5.variants[k].loom)]);
        row("C2", ds.every(([, d]) => d !== null && d <= 1), `first-frame differences from luma's: ${ds.map(([nm, d]) => `${nm} ${d === null ? "no first spike" : d}`).join(", ")} (wanted each within 1)`);
    }
    if (need("C3", RD)) row("C3", VARIANTS.every((k) => fires(RD.variants[k].loom)), `red LOOM: mosaic ${readText(RD.variants.mosaic.loom)}, smooth ${readText(RD.variants.smooth.loom)} (wanted firing in both)`);
    if (need("C4", RD)) row("C4", VARIANTS.every((k) => silent(RD.variants[k].recede) && silent(RD.variants[k].pass)), `red RECEDE and PASS spikes: ${VARIANTS.map((k) => `${k} ${RD.variants[k].recede.spikes} and ${RD.variants[k].pass.spikes}`).join("; ")} (wanted 0 in each)`);
    if (need("C5", RD, L5)) { const a = RD.variants.smooth.loom, b = L5.variants.smooth.loom, d = frameDiffer(a, b); row("C5", d !== null && d <= 2, `red smooth LOOM's first frame ${a.firstFrame === null ? "none" : a.firstFrame}, luma's ${b.firstFrame === null ? "none" : b.firstFrame} (wanted within 2)`); }
    if (need("O1", LO)) row("O1", VARIANTS.every((k) => fires(LO.variants[k].loom)), `luma, OFF only, LOOM: mosaic ${readText(LO.variants.mosaic.loom)}, smooth ${readText(LO.variants.smooth.loom)} (wanted firing in both)`);
    if (need("O2", LN)) row("O2", VARIANTS.every((k) => silent(LN.variants[k].loom)), `luma, ON only, LOOM: mosaic ${readText(LN.variants.mosaic.loom)}, smooth ${readText(LN.variants.smooth.loom)} (wanted silent in both)`);
    if (need("O3", LO, L5)) {
        const ds = VARIANTS.map((k) => [k, frameDiffer(LO.variants[k].loom, L5.variants[k].loom)]);
        row("O3", ds.every(([, d]) => d !== null && d <= 2), `OFF only against both, first-frame difference: ${ds.map(([k, d]) => `${k} ${d === null ? "no first spike" : d}`).join(", ")} (wanted each within 2)`);
    }
    if (need("O4", RO, RN)) row("O4", fires(RO.variants.smooth.loom) && fires(RN.variants.smooth.loom), `red, smooth LOOM: OFF only ${readText(RO.variants.smooth.loom)}, ON only ${readText(RN.variants.smooth.loom)} (wanted both firing)`);
    if (r.square && r.square.off && r.square.on) row("O5", fires(r.square.off) && silent(r.square.on), `the paper's square: OFF only ${readText(r.square.off)}, ON only ${readText(r.square.on)} (wanted OFF firing and ON silent)`); else none("O5", "the square's readings are not in this result");
    if (typeof r.seconds === "number") row("X1", r.seconds <= 600, `the registered run took ${r.seconds.toFixed(1)} s (wanted 600 s or less)`); else none("X1", "no time was measured");
    none("X2", "the gate's own time is the gate's to print");
    return rows;
}
export const verdictOf = (row) => (row.held === null ? "n/a" : row.held ? "HELD" : "MISSED");

// ---- the report -------------------------------------------------------------------------------------------------------------------------------------------------

/** The report as lines: the eyes, every run, the square, every forecast. */
export function formatReport(r) {
    const L = [];
    const ps = Object.keys(r.eyes).sort((a, b) => Number(a) - Number(b));   // integer-like keys ("3", "5", "8") come out of an object before "4.15" and "6.5": the pitches are put in order here
    L.push(`${TAG} the generic eye at pitch ${ps.join(", ")} degrees: ${ps.map((k) => r.eyes[k]).join(", ")} cells; ball r/v ${(B.STIM.r / r.speed * 1000).toFixed(0)} ms (${r.speed} cm/s); ${r.units} right-side LPLC2 units; source: the answer key, three display channels${typeof r.seconds === "number" ? `; ${r.seconds.toFixed(1)} s` : ""}`);
    for (const c of r.cells) for (const k of VARIANTS) { const v = c.variants[k]; L.push(`${TAG} ${c.channel} pitch ${c.pitch} (${c.nCells} cells) ${c.polarity} ${k}: LOOM ${readText(v.loom)}, RECEDE ${v.recede.spikes} spikes, PASS ${v.pass.spikes} spikes, N_act peak ${v.loom.nActMax}`); }
    for (const p of POLARITIES) if (r.square[p]) L.push(`${TAG} the paper's square, ${p}: ${readText(r.square[p])}, N_act peak ${r.square[p].nActMax}`);
    for (const row of forecastRows(r)) L.push(`${TAG} forecast ${row.id}: ${verdictOf(row)} -- ${row.text}`);
    if (r.controls) L.push(...controlLines(r.controls));
    return L;
}

/** The controls of register 13.2 as lines (none of them a forecast, none graded). */
export function controlLines(c) {
    const L = [], b = c.brightSquare;
    L.push(`${TAG} control, the paper's square reversed (bright on a dark ground): both ${readText(b.both)}, OFF only ${readText(b.off)}, ON only ${readText(b.on)}`);
    for (const x of c.ballVsSky) L.push(`${TAG} control, the ball against the sky at ${x.theta.toFixed(1)} degrees (frame ${x.frame}), pixels brighter / darker than the sky: ${CHANNELS.map((ch) => `${ch} ${x[ch].brighter} / ${x[ch].darker}`).join(", ")}`);
    for (const x of c.jitter) L.push(`${TAG} control, lattice jitter, luma pitch ${x.pitch} (${x.nCells} cells), the axis ${x.offsetDeg > 0 ? "+" : ""}${x.offsetDeg} degrees: mosaic LOOM ${readText(x.mosaic)}, smooth LOOM ${readText(x.smooth)}`);
    return L;
}

/** The result as a json document: scalars only. */
export function resultJson(r, opts) {
    const j = { name: opts.name, eye: "generic", speed: r.speed, units: r.units, eyes: r.eyes, seconds: r.seconds, cells: r.cells, square: r.square, forecasts: forecastRows(r).map((x) => ({ id: x.id, verdict: verdictOf(x), text: x.text })) };
    if (r.controls) j.controls = r.controls;
    return j;
}

// ---- the command ------------------------------------------------------------------------------------------------------------------------------------------------

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 13, committed at f3775c39c before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 13, registeredAt: "f3775c39c", forecasts: Object.freeze(["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "C1", "C2", "C3", "C4", "C5", "O1", "O2", "O3", "O4", "O5", "X1", "X2"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const argv = process.argv.slice(2), refuse = (msg, code = 2) => { console.error(`${TAG} REFUSED: ${msg}`); process.exit(code); };
    const cli = parseArgs(argv, OPTICS_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyEyeOptics", cli.errors, OPTICS_SPEC)) console.error(l); process.exit(2); }
    if (argv.length === 0) {
        console.log(`${TAG} would put the engine's looming ball (and its reverse, and a ball passing sideways) through the generic fly eye at five pitches, in luminance and the display's green, blue and red, with the model's OFF and ON pathways apart, into the connectome fly's 57 right-side LPLC2 units and Giant Fiber, and print the spikes and the verdict of every forecast of register section 13. Nothing was run.`);
        process.exit(0);
    }
    const o = readOptions(cli.values);
    if (!o.ok) refuse(o.message);
    const opts = o.opts, r = runRegistered({ speed: opts.speed, pano: opts.pano });
    r.controls = runControls({ speed: opts.speed, pano: opts.pano });
    fs.mkdirSync(opts.out, { recursive: true });
    fs.writeFileSync(path.join(opts.out, `${opts.name}-optics.json`), JSON.stringify(resultJson(r, opts)) + "\n");
    for (const l of formatReport(r)) console.log(l);
    console.log(`${TAG} wrote ${opts.name}-optics.json into ${opts.out}`);
    process.exit(0);
}
