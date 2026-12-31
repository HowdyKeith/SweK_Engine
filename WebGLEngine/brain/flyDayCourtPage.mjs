// WebGLEngine/brain/flyDayCourtPage.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCourtPage-selfcheck.mjs (and the page gate, tools/ship/flyDayRun-selfcheck.mjs).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 26 (committed at eb0ba240d, before this file existed).
//
// STAGE 13b: THE COURTSHIP ON THE PAGE (26.2). What fly-day.html's courtship act runs and what tools/ship/flyDay.mjs --stage 13b runs, the same code.
//   * COURT_PAGE: section 26's choices, the registration (26.3) and the forecasts (26.4).
//   * courtKitOf: the three circuit files fetched from the engine's origin, refused unless their sha256s are 25.2's (crypto.subtle); circuit (b) by flyDayCourt.circuitBOf; both models by
//     flyDaySong.modelOf; the chase's read-out (fly:medial).
//   * Courtship: 13a's courtship a tick at a time. walk() is runCourtship's first half of a tick (her step from the heard ticks before it, then CourtLife's tick), listen(k) its second (the ear at
//     r_t if he sang and at silence if not, at her bearing of him; the tallies). result() is runCourtship's result, field for field. No 13a module is changed.
//   * wayRecordOf: one way's record with the 13a runner's fields (tools/flyDayCourtRun.wayOf), its sha256s by crypto.subtle over the same JSON.
//   * courtActOnPage: courtships a tick at a time, each way drawn every `every` ticks and every tick timed whole (his step, her ear, the samples, the drawing; 26.3's D3-COURT) with the ear's share
//     apart. A way with the song keeps every tick's two drives and the samples' sha256 (12b's: the left channel's float32 bytes, then the right's).
//   * The views: the two flies from above with the 1 cm round her within which he sings, his tracking circuit (flyDayChaseShow.drawCircuit), her step over the courtship, and her ear's panel (12b's,
//     over 6000 ticks, her GF marked "her Giant Fiber: no takeoff (13)"). Her Giant Fiber moves nothing.
//   * The rules, pure (the reader's and the gate's): compareWays (26.3's PAGE, 11.7's C1' widened to the courtship), samplesOf and samplesShaOf (SOUND's node side), rowsOf, claimOf, brierOf.
// Page code: canvas 2D, crypto.subtle and WebAudio (flyDaySongShow.playSound); no node import, so node imports it too (the gate, the reader).
"use strict";
import * as K from "./flyDayCourt.mjs";
import * as SG from "./flyDaySong.mjs";
import * as C from "./flyDayChase.mjs";
import * as SS from "./flyDaySongShow.mjs";
import * as D from "./flyDayChaseShow.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, k) => a + k));
export const COURT_PAGE = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 26, registeredAt: "eb0ba240d", integrity: Object.freeze(["FILES"]),
        weighed: Object.freeze(["PAGE", "SOUND", "D3-COURT"]), claim: "ON-PAGE" }),
    forecasts: Object.freeze({ FILES: 0.97, PAGE: 0.85, SOUND: 0.92, "D3-COURT": 0.80, "ON-PAGE": 0.65 }),
    round: "fly-day-stage13b",
    courtships: range(0, 10), full: K.COURT.full, tryouts: range(0, 2),   // the page's courtships 0 to 9, 0 and 1 with every tick; the try-out courtships 0 and 1 (DAY_CHASE.tryout)
    every: 10, tol: 1e-9, bounds: Object.freeze({ median: 10, p95: 20 }), timedWay: "b",   // drawn every 10 ticks unpaced; C1''s 1e-9; 16.3's tick bounds, on circuit (b)
    node: Object.freeze({ file: K.COURT.files.node, commit: "f8c411031", sha256: "96f94cfcd147165f2297e1f457204c73bec8529ecb268854b2a00768c1f9c5d2" }),
    files: Object.freeze({ page: "brain/flyDay-stage13b-page.json" }),
    gfMark: "her Giant Fiber: no takeoff (13)",
    strip: "He is the chase's circuit (stage 4a), and sings 12b's pips when she is within 1 cm. She is the chase's passer, with 12b's stand-in ear and the male CNS's circuit, (a) or (b): "
        + "there is no female connectome. Her slowing is a stand-in rule (25.2). Her Giant Fiber fires to his song on every courtship in node (25.8); here it is drawn and moves nothing.",
});
/** The files a stage-13b page run is made of: their sha256s go in its file (the reader names any that differ later). */
export const MODULES = Object.freeze(["brain/flyDayCourtPage.mjs", "brain/flyDayCourt.mjs", "brain/flyDaySong.mjs", "brain/flyDaySongShow.mjs", "brain/flyDayChaseShow.mjs", "brain/lifShiuWgsl.mjs",
    "brain/flyDayChase.mjs", "brain/lc10Topology.mjs", "brain/lc10Synapses.mjs", "brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/ship/flyDay.mjs", "tools/ship/webgpuHarness.mjs", "fly-day.html",
    ...["a", "twoStep", "joOut"].map((key) => K.COURT.circuits[key].file)]);
/** 26.3's four rows, in the note's order (the Brier score's terms, with ON-PAGE). */
export const ROWS = Object.freeze(["FILES", "PAGE", "SOUND", "D3-COURT"]);
/** The fields a path is (tools/flyDayCourtRun.PATH_FIELDS): his, and hers with her step. */
export const PATH_FIELDS = Object.freeze([...C.TRACE_FIELDS, "ph", "v"]);
/** The page's courtships: registered k 0..9 on DAY_CHASE.lives[k] (0 and 1 with every tick), or the try-outs k 0 and 1 on DAY_CHASE.tryout[k] (every tick); LIF seeds by flyDayCourt.courtSeedOf. */
export function courtshipsOf(tryout = false) {
    const lives = tryout ? C.DAY_CHASE.tryout : C.DAY_CHASE.lives, ks = tryout ? COURT_PAGE.tryouts : COURT_PAGE.courtships;
    return ks.map((k) => ({ k, seed: lives[k], lifSeed: K.courtSeedOf(lives[k]), full: tryout ? true : COURT_PAGE.full.includes(k) }));
}

// ---- the kit -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The page's kit: the three circuit files (25.2) fetched and refused unless their sha256s are 25.2's; both models; circuit (b)'s added bodies and counts; the read-out. `files` and `fetchFn` are
 *  the gate's (made-up files). */
export async function courtKitOf({ fetchFn = globalThis.fetch, root = "/", files = K.COURT.circuits } = {}) {
    const got = {};
    for (const key of ["a", "twoStep", "joOut"]) {
        const want = files[key], r = await fetchFn(root + want.file);
        if (!r.ok) throw new Error(`flyDayCourtPage.courtKitOf: ${want.file} answered ${r.status}`);
        const bytes = new Uint8Array(await r.arrayBuffer()), sha = await SS.sha256Of([bytes]);
        if (sha !== want.sha256) throw new Error(`flyDayCourtPage.courtKitOf: ${want.file} is not 25.2's (sha256 ${sha}, not ${want.sha256})`);
        got[key] = { json: JSON.parse(new TextDecoder().decode(bytes)), sha };
    }
    const cb = K.circuitBOf(got.a.json, got.twoStep.json, got.joOut.json), lib = C.wiringOf(K.COURT.wiring);
    return { a: SG.modelOf(got.a.json), b: SG.modelOf(cb), added: cb.added, counts: cb.counts, S: lib.S, lib,
        files: Object.fromEntries(["a", "twoStep", "joOut"].map((key) => [key, { file: files[key].file, sha256: got[key].sha }])) };
}

// ---- the courtship, a tick at a time -------------------------------------------------------------------------------------------------------------------------------------------------------------
const groupsOf = () => Object.fromEntries(SG.SONG.recorded.map((g) => [g, { L: 0, R: 0, none: 0 }]));
const firstsOf = () => Object.fromEntries(SG.SONG.recorded.map((g) => [g, { L: null, R: null, none: null }]));
/** One courtship one way, as flyDayCourt.runCourtship runs it (25.2), a tick at a time: walk() then listen(k) is one of its ticks, and result() its result. `samples`: the ear fills the tick's samples
 *  too (they feed nothing). */
export class Courtship {
    constructor(model, { seed, lifSeed = null, S, delay = K.COURT.delay, ticks = K.COURT.ticks, trace = false, countsFrom = null, samples = false, earOf = null }) {
        if (typeof S !== "function") throw new Error("flyDayCourtPage.Courtship: S, the chase's read-out");
        this.life = new K.CourtLife({ delay, ticks }).reset(seed);
        this.ear = model ? (earOf || ((m, o) => new SG.Ear(m, o)))(model, { seed: lifSeed, ticks, samples }) : null;   // earOf: another singer's (brain/flySingPage.mjs)
        this.cols = trace ? Object.fromEntries([...K.COURT_FIELDS, ...(this.ear ? K.EAR_FIELDS : [])].map((f) => [f, []])) : null;
        this.relayTicks = []; this.groups = this.ear ? groupsOf() : null; this.first = this.ear ? firstsOf() : null;
        this.heard = 0; this.stepsOff = 0; this.S = S; this.countsFrom = countsFrom; this.last = null;
    }
    get done() { return this.life.done; }
    get tick() { return this.life.tick; }
    /** Her step from the ticks before this one on which her relay spiked, then the life's tick. */
    walk() {
        const v = K.stepOf(this.heard), k = this.life.advance(this.S, v);
        if (v !== C.DAY_CHASE.passerStepCm) this.stepsOff++;
        return k;
    }
    /** The ear on the tick just walked, and the tallies: { k, x (the ear's tick or null), relay, gfL, gfR }. */
    listen(k) {
        let x = null, relay = 0, gfL = 0, gfR = 0;
        if (this.ear) {
            x = this.ear.tick(k.sings ? k.r : Infinity, k.eh, k);   // 12b's ear takes the first two; stage 18b's reads the tick
            for (const [g, s, step] of x.spikes) {
                this.groups[g][s]++;
                if (this.first[g][s] === null) this.first[g][s] = { tick: k.t, step, r: k.r, eh: k.eh, sings: k.sings };
                if (g === "relay") relay++;
                else if (g === "gf") { if (s === "L") gfL++; else if (s === "R") gfR++; }
            }
            if (relay > 0) { this.heard++; this.relayTicks.push(k.t); }
        }
        if (this.cols) {
            for (const f of K.COURT_FIELDS) this.cols[f].push(k[f]);
            if (this.ear) { this.cols.sL.push(x.sL); this.cols.sR.push(x.sR); this.cols.relay.push(relay); this.cols.gfL.push(gfL); this.cols.gfR.push(gfR); }
        }
        return (this.last = { k, x, relay, gfL, gfR });
    }
    step() { return this.listen(this.walk()); }
    /** runCourtship's result: { scores, windows, her, relay, groups, first, counts, trace, ticks }. */
    result() {
        const life = this.life;
        const windows = life.win.map((w) => ({ ticks: w.ticks, inFront: w.inFront, sung: w.sung, stepSum: w.stepSum }));
        const her = { stepSum: life.stepSum, lateSum: life.lateSum, late: life.late, stepsOff: this.stepsOff, heard: this.heard, H: this.heard / K.COURT.hWindow };
        const counts = this.ear && Number.isInteger(this.countsFrom) ? Array.from(this.ear.st.counts.subarray(this.countsFrom)) : null;
        return { scores: K.courtScoresOf(life), windows, her, relay: { ticks: this.relayTicks.length, list: this.relayTicks }, groups: this.groups, first: this.first, counts, trace: this.cols,
            ticks: life.tick };
    }
}
const enc = (s) => new TextEncoder().encode(s);
/** The sha256 (hex) of a string's UTF-8 bytes, by crypto.subtle (node's createHash over the same string gives the same). */
export const shaText = (s) => SS.sha256Of([enc(s)]);
/** One way's record from a Courtship's result (traced): the 13a runner's fields (tools/flyDayCourtRun.wayOf), kept whole if `full`. */
export async function wayRecordOf(r, full) {
    if (!r.trace) throw new Error("flyDayCourtPage.wayRecordOf: a traced courtship (its sha256s hash the trace)");
    const c1 = JSON.stringify(Object.fromEntries(C.TRACE_FIELDS.map((f) => [f, r.trace[f].slice(0, K.COURT.chaseTicks)]))), path = JSON.stringify(Object.fromEntries(PATH_FIELDS.map((f) => [f, r.trace[f]])));
    return { scores: r.scores, windows: r.windows, her: r.her, relay: { ticks: r.relay.ticks, sha256: await shaText(JSON.stringify(r.relay.list)) }, groups: r.groups, first: r.first, counts: r.counts,
        c1Sha800: await shaText(c1), pathSha: await shaText(path), ticks: r.ticks, ...(full ? { trace: r.trace } : {}) };
}

// ---- the samples (SOUND's node side) -------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The samples of a run's drives, as flyDaySong.Ear fills them: each tick's 441 samples, 0.5 x the drive x waveAt, float32; { L, R }. */
export function samplesOf(sL, sR) {
    if (!(sL && sR && sL.length === sR.length)) throw new Error("flyDayCourtPage.samplesOf: two drives a tick, as many left as right");
    const A = SG.TIMING.samplesPerTick, n = sL.length, L = new Float32Array(n * A), R = new Float32Array(n * A), gain = SG.SONG.audioGain;
    for (let t = 0; t < n; t++) { const dL = sL[t], dR = sR[t]; for (let u = 0; u < A; u++) { const i = t * A + u, w = SG.waveAt(i); L[i] = gain * dL * w; R[i] = gain * dR * w; } }
    return { L, R };
}
/** The samples' sha256 (12b's: the left channel's float32 bytes, then the right's). */
export function samplesShaOf(sL, sR) {
    const { L, R } = samplesOf(sL, sR);
    return SS.sha256Of([new Uint8Array(L.buffer, L.byteOffset, L.byteLength), new Uint8Array(R.buffer, R.byteOffset, R.byteLength)]);
}

// ---- the act -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const COL = Object.freeze({ bg: "#05070b", ink: "#cfd8e3", dim: "#7a8797", L: "#ffd166", R: "#8fd0ff", gf: "#ef6f8f", grid: "#1c2633", him: "#8fd0ff", her: "#ffd27a", ring: "#7cdb8a" });
const FONT = "11px system-ui,sans-serif", DEG = 180 / Math.PI;
function flyAt(g, x, y, a, color, size = 8) {
    g.fillStyle = color; g.beginPath(); g.moveTo(x + size * Math.cos(a), y + size * Math.sin(a)); g.lineTo(x + 0.62 * size * Math.cos(a + 2.4), y + 0.62 * size * Math.sin(a + 2.4));
    g.lineTo(x + 0.62 * size * Math.cos(a - 2.4), y + 0.62 * size * Math.sin(a - 2.4)); g.closePath(); g.fill();
}
/** The two flies from above, following him. s: { trail, ptrail, life (CourtLife), k (the last tick's record or null), way }. */
export function drawCourtTop(g, s) {
    const W = g.canvas.width, H = g.canvas.height, k = W / 6, L = s.life, cx = L.x, cy = L.y, X = (x) => W / 2 + k * (x - cx), Y = (y) => H / 2 + 8 - k * (y - cy);
    g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = COL.grid; g.lineWidth = 1; g.beginPath();
    for (let c = Math.floor(cx - 4); c <= Math.ceil(cx + 4); c++) { g.moveTo(X(c), 0); g.lineTo(X(c), H); }
    for (let c = Math.floor(cy - 3); c <= Math.ceil(cy + 3); c++) { g.moveTo(0, Y(c)); g.lineTo(W, Y(c)); }
    g.stroke();
    const sings = !!(s.k && s.k.sings);
    g.strokeStyle = COL.ring; g.globalAlpha = sings ? 0.9 : 0.35; g.setLineDash([4, 4]); g.beginPath(); g.arc(X(L.px), Y(L.py), k * K.COURT.singCm, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    const line = (tr, color) => { if (tr && tr.length > 1) { g.strokeStyle = color; g.globalAlpha = 0.45; g.beginPath(); g.moveTo(X(tr[0][0]), Y(tr[0][1])); for (const [x, y] of tr) g.lineTo(X(x), Y(y)); g.stroke(); g.globalAlpha = 1; } };
    line(s.ptrail, COL.her); line(s.trail, COL.him);
    flyAt(g, X(L.px), Y(L.py), -L.ph, COL.her); flyAt(g, X(L.x), Y(L.y), -L.th, COL.him, 9);
    const T = K.COURT.ticks * C.DAY_CHASE.tickMs / 1000, r = s.k ? s.k.r : null;
    g.fillStyle = COL.ink; g.font = FONT;
    g.fillText(`${(L.tick * C.DAY_CHASE.tickMs / 1000).toFixed(2)} s of ${T.toFixed(0)} s` + (r === null ? "" : `; ${r.toFixed(2)} cm apart; ${s.way === "off" ? "no song" : sings ? "he sings" : "he is silent (more than 1 cm away)"}`), 8, 14);
    g.fillStyle = COL.dim;
    g.fillText(`her step ${(s.k ? s.k.v : C.DAY_CHASE.passerStepCm).toFixed(5)} cm a tick` + (L.scored ? `; in front on ${L.inFront} of ${L.scored} scored ticks (${(100 * L.inFront / L.scored).toFixed(1)}%)` : ""), 8, 28);
    g.fillText("blue: the male (the chase's circuit); yellow: the female, listening; green ring: 1 cm round her, where he sings", 8, H - 8);
}
/** Her step over the courtship. s: { vs (her step each tick so far), heardAt (the ticks her relay spiked), ticks }. */
export function drawHerStep(g, s) {
    const W = g.canvas.width, H = g.canvas.height, n = s.ticks || K.COURT.ticks, X = (t) => 8 + (W - 16) * t / n, lo = s.vs && s.vs.length && s.vs[s.vs.length - 1] < 0.018 ? 0.0098 : 0.018, hi = 0.0202, Y = (v) => 18 + (H - 34) * (hi - v) / (hi - lo);
    g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = COL.grid; g.beginPath(); g.moveTo(X(0), Y(0.02)); g.lineTo(X(n), Y(0.02)); g.moveTo(X(0), Y(0.019)); g.lineTo(X(n), Y(0.019)); g.stroke();
    const vs = s.vs || []; g.strokeStyle = COL.her; g.beginPath(); vs.forEach((v, t) => { if (t === 0) g.moveTo(X(t), Y(v)); else g.lineTo(X(t), Y(v)); }); g.stroke();
    const heard = (s.heardAt || []).length;
    g.fillStyle = COL.L; for (const t of s.heardAt || []) g.fillRect(X(t), H - 12, 1, 6);
    g.fillStyle = COL.dim; g.font = FONT; g.fillText("her step a tick (cm), 0.02 x (1 - 0.5 H); lines at 0.020 and 0.019; marks below: the ticks her song relay spiked", 8, 12);
    g.fillStyle = COL.ink; g.fillText(`H = ${heard} heard ticks / ${K.COURT.hWindow} = ${(heard / K.COURT.hWindow).toFixed(4)}; her step now ${(vs.length ? vs[vs.length - 1] : C.DAY_CHASE.passerStepCm).toFixed(5)} cm`, 8, H - 18);
}
const LANES = Object.freeze(SG.SONG.recorded.flatMap((g) => ["L", "R"].map((s) => Object.freeze({ g, s }))));
const NAMES = Object.freeze({ relay: "relay", gf: "GF", a1: "AMMC-A1", vpn1: "vPN1", pc1: "pC1", dna02: "DNa02" });
/** Her ear's panel, 12b's (flyDaySongShow.panelOf) over a courtship's ticks with her GF's own mark: push(x) each tick (Ear.tick's result), draw() at the drawing ticks. */
export function courtPanelOf(ctx, { ticks = K.COURT.ticks, mark = COURT_PAGE.gfMark } = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height, X0 = 58, x = (t) => X0 + (t + 0.5) * (W - X0 - 4) / ticks;
    const top = { drive: 14, driveH: 34, joText: 58, jo: 82, joH: 14, raster: 110 }, laneH = Math.max(4, Math.floor((H - top.raster - 4) / LANES.length));
    const hist = [];
    let drawn = 0, marked = false;
    function frame() {
        ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);
        ctx.font = "10px ui-monospace, monospace"; ctx.textBaseline = "middle";
        ctx.fillStyle = COL.dim; ctx.fillText("her antennae's drives:", 4, 7);
        ctx.fillStyle = COL.L; ctx.fillText("left s_L", 150, 7); ctx.fillStyle = COL.R; ctx.fillText("right s_R", 210, 7);
        ctx.fillStyle = COL.dim; ctx.fillText("her JO-A and JO-B spikes a tick (left up, right down)", 4, top.joText);
        ctx.strokeStyle = COL.grid; ctx.beginPath(); ctx.moveTo(X0, top.drive + top.driveH + 0.5); ctx.lineTo(W - 4, top.drive + top.driveH + 0.5); ctx.moveTo(X0, top.jo + 0.5); ctx.lineTo(W - 4, top.jo + 0.5); ctx.stroke();
        LANES.forEach((l, i) => { const y = top.raster + i * laneH; ctx.fillStyle = l.g === "gf" ? COL.gf : COL.dim; ctx.fillText(`${NAMES[l.g]} ${l.s}`, 4, y + laneH / 2); ctx.fillStyle = COL.grid; ctx.fillRect(X0, y + laneH - 1, W - X0 - 4, 1); });
    }
    return {
        push(r) { hist.push(r); },
        draw() {
            if (drawn === 0) frame();
            for (let t = drawn; t < hist.length; t++) {
                const r = hist[t], Xt = x(t), yD = (s) => top.drive + (1 - s) * top.driveH;
                for (const [s, c] of [["sL", COL.L], ["sR", COL.R]]) { ctx.fillStyle = c; ctx.fillRect(Xt - 0.5, yD(r[s]) - 0.5, 1.2, 1.2); }
                const h = (n) => Math.min(top.joH, n);
                if (r.joL) { ctx.fillStyle = COL.L; ctx.fillRect(Xt - 0.5, top.jo - h(r.joL), 1, h(r.joL)); }
                if (r.joR) { ctx.fillStyle = COL.R; ctx.fillRect(Xt - 0.5, top.jo + 1, 1, h(r.joR)); }
                for (const [g, s] of r.spikes) {
                    if (s === "none") continue;
                    const i = LANES.findIndex((l) => l.g === g && l.s === s), y = top.raster + i * laneH;
                    ctx.fillStyle = g === "gf" ? COL.gf : s === "L" ? COL.L : COL.R; ctx.fillRect(Xt - 0.5, y + 1, 1, laneH - 3);
                    if (g === "gf" && !marked) { marked = true; ctx.fillStyle = COL.gf; ctx.textAlign = "right"; ctx.fillText(mark, W - 6, top.raster - 7); ctx.textAlign = "left"; }
                }
            }
            drawn = hist.length;
        },
        get marked() { return marked; },
    };
}
/** The act's views on { world, eye, gf, ear } canvases (any may be absent), for a courtship just made (its trails start where the flies start, as the chase act's): push(court, step) each tick,
 *  draw(court) at the drawing ticks. `state`: what they draw from (his and her trails, every second tick; her step each tick; the ticks her relay spiked). */
export function viewsOf(canvases, { way, lib, court }) {
    const g = { top: canvases.world ? canvases.world.getContext("2d") : null, circuit: canvases.eye ? canvases.eye.getContext("2d") : null, step: canvases.gf ? canvases.gf.getContext("2d") : null };
    const L = court.life, panel = way !== "off" && canvases.ear ? courtPanelOf(canvases.ear.getContext("2d")) : null, trail = [[L.x, L.y]], ptrail = [[L.px, L.py]], vs = [], heardAt = [];
    return {
        panel, state: Object.freeze({ trail, ptrail, vs, heardAt }),
        push(c, st) {
            if (c.tick % 2 === 0) { trail.push([c.life.x, c.life.y]); ptrail.push([c.life.px, c.life.py]); }
            vs.push(st.k.v); if (st.relay > 0) heardAt.push(st.k.t);
            if (panel && st.x) panel.push(st.x);
        },
        draw(court) {
            const k = court.life.last;
            if (g.top) drawCourtTop(g.top, { trail, ptrail, life: court.life, k, way });
            if (g.circuit) D.drawCircuit(g.circuit, { h: k && k.seen !== null && lib && lib.cells ? lib.cells(k.seen) : null, seen: k ? k.seen : null, c: k ? k.c : 0, wiring: K.COURT.wiring });
            if (g.step) drawHerStep(g.step, { vs, heardAt, ticks: court.life.T });
            if (panel) panel.draw();
        },
    };
}
/** `earOf(courtship, model, options)` and `moreViews(court)` hand in another singer and one more picture (stage 18b); without them the act is stage 13b's.
 *  The courtships on the page (26.2): each courtship's ways a tick at a time, drawn every `every` ticks (with canvases), every tick timed whole and the ear's share apart; yields to the page every
 *  `every` ticks unpaced, so the pictures paint and Stop is heard. Returns { courtships: [{ k, seed, lifSeed, full, off, a, b (the ways asked) }] }, each way wayRecordOf's record with early, ms
 *  { whole, ear }, and with the song the drives { sL, sR } and the samples' sha256 (and, with keepAudio, the samples, not enumerable). */
export async function courtActOnPage({ kit, courtships, ways = K.WAYS, canvases = null, every = COURT_PAGE.every, pace = null, stop = null, onWay = null, keepAudio = false, earOf = null, moreViews = null,
    now = () => performance.now(), yieldNow = () => new Promise((r) => setTimeout(r, 0)) }) {
    if (!kit || typeof kit.S !== "function" || !kit.a || !kit.b) throw new Error("flyDayCourtPage.courtActOnPage: a kit (courtKitOf)");
    for (const w of ways) if (!K.WAYS.includes(w)) throw new Error(`flyDayCourtPage.courtActOnPage: no way ${w} (${K.WAYS.join(", ")})`);
    const out = [];
    for (const c of courtships) {
        const rec = { k: c.k, seed: c.seed, lifSeed: c.lifSeed, full: !!c.full };
        for (const w of ways) {
            const model = w === "off" ? null : kit[w], court = new Courtship(model, { seed: c.seed, lifSeed: c.lifSeed, S: kit.S, trace: true, countsFrom: w === "b" ? kit.a.n : null, samples: !!model, earOf: earOf && ((m, o) => earOf(c, m, o)) });
            const views = canvases ? viewsOf(canvases, { way: w, lib: kit.lib, court }) : null, more = moreViews ? moreViews(court) : null, whole = [], ear = [];
            let early = false;
            while (!court.done) {
                if (stop && stop()) { early = true; break; }
                const t0 = now(), k = court.walk(), t1 = now(), st = court.listen(k), t2 = now();
                if (views) { views.push(court, st); if (court.tick % every === 0 || court.done) views.draw(court); }
                if (more) { more.push(court); if (court.tick % every === 0 || court.done) more.draw(); }
                whole.push(now() - t0); ear.push(t2 - t1);
                if (pace) await pace(court); else if (court.tick % every === 0) await yieldNow();
            }
            if (views && early) views.draw(court); if (more && early) more.draw();
            const r = court.result(), way = await wayRecordOf(r, rec.full);
            way.early = early;
            if (model) {
                const n = r.ticks;
                way.drives = { sL: Array.from(court.ear.sL.subarray(0, n)), sR: Array.from(court.ear.sR.subarray(0, n)) };
                way.samples = await SS.sha256Of(court.ear.audioBytes());
                if (keepAudio) Object.defineProperty(way, "audio", { value: { L: court.ear.audio.L.subarray(0, n * SG.TIMING.samplesPerTick), R: court.ear.audio.R.subarray(0, n * SG.TIMING.samplesPerTick) }, enumerable: false });
            }
            way.ms = { whole, ear: model ? ear : null };
            rec[w] = way;
            if (onWay) await onWay(rec, w);
        }
        out.push(rec);
    }
    return { courtships: out };
}
const spikesOf = (g) => g.L + g.R + g.none;
/** A few words on one courtship's way, for the act's text. */
export function courtWords(rec, w) {
    const x = rec[w]; if (!x) return "";
    const s = x.scores, head = `courtship ${rec.k} ${w === "off" ? "without the song" : `on her circuit (${w})`}${x.early ? ` (stopped after ${x.ticks} ticks)` : ""}`;
    const front = s.scored ? `he was in front on ${s.inFront} of ${s.scored} scored ticks (${(100 * s.inFront / s.scored).toFixed(1)}%)` : "no scored tick yet";
    if (w === "off") return `${head}: ${front}; her step 0.02 cm throughout; ${s.stood} ticks standing`;
    const late = x.her.late ? (x.her.lateSum / x.her.late).toFixed(5) : null, G = x.groups;
    return `${head}: ${front}; he sang on ${s.sung} ticks; her relay spiked on ${x.relay.ticks} ticks (H ${x.her.H.toFixed(4)})` + (late ? `; her mean step in the last 10 s ${late} cm` : "")
        + `\nher Giant Fiber: ${G.gf.L} left and ${G.gf.R} right spikes (${COURT_PAGE.gfMark}: drawn, not wired); AMMC-A1 ${spikesOf(G.a1)}, vPN1 ${spikesOf(G.vpn1)}, pC1 ${spikesOf(G.pc1)}, DNa02 ${spikesOf(G.dna02)}`
        + (x.counts ? `; ${x.counts.filter((n) => n > 0).length} of the ${x.counts.length} two-step cells spiked` : "") + `; the samples' sha256 ${x.samples.slice(0, 12)}...`;
}

// ---- the rules (26.3), pure ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
const isNum = (v) => typeof v === "number";
/** PAGE's rule (26.3) by field: exactly equal, or within 1e-9. Any field of node's record not named here is a miss (not compared silently). The sha256s of the paths and of the first 800 ticks are not
 *  compared (they hash the doubles' last bits, which differ, 11.7): they are reported. */
export const RULE = Object.freeze({
    scores: Object.freeze({ exact: Object.freeze(["seed", "inFront", "scored", "first", "never", "stood", "sung", "sungScored"]), near: Object.freeze(["share", "sumAbsE", "least"]) }),
    windows: Object.freeze({ exact: Object.freeze(["ticks", "inFront", "sung"]), near: Object.freeze(["stepSum"]) }),
    her: Object.freeze({ exact: Object.freeze(["late", "stepsOff", "heard"]), near: Object.freeze(["stepSum", "lateSum", "H"]) }),
    first: Object.freeze({ exact: Object.freeze(["tick", "step", "sings"]), near: Object.freeze(["r", "eh"]) }),
    trace: Object.freeze({ exact: Object.freeze(["walk", "sings"]), ear: Object.freeze(["relay", "gfL", "gfR", "sL", "sR"]), near: Object.freeze(["e", "seen", "c", "th", "x", "y", "px", "py", "r", "ph", "eh", "v"]) }),
    notCompared: Object.freeze(["c1Sha800", "pathSha", "chase4aSha800"]),
});
/** PAGE's rule for one way (26.3): the page's record against node's. { ok, why (the first few), worst: { field: { d, where } } (the continuous fields' largest differences) }. */
export function compareWays(node, page, { full, song, tol = COURT_PAGE.tol, k = null, way = null } = {}) {
    const why = [], worst = {}, at = (p) => `${k === null ? "" : `courtship ${k} `}${way === null ? "" : `${way} `}${p}`;
    const miss = (p, a, b) => { if (why.length < 8) why.push(`${at(p)}: node ${JSON.stringify(a)}, page ${JSON.stringify(b)}`); else why.length === 8 && why.push("..."); };
    const exact = (p, a, b) => { if (!Object.is(a, b)) miss(p, a, b); };
    const near = (p, f, a, b) => {
        if (a === null || b === null || !isNum(a) || !isNum(b)) { if (!Object.is(a, b)) miss(p, a, b); return; }
        const d = Math.abs(a - b); if (!(d <= tol)) miss(p, a, b);
        if (!worst[f] || d > worst[f].d) worst[f] = { d, where: at(p) };
    };
    const deep = (p, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) miss(p, a, b); };
    const byRule = (p, f0, A, B, rule) => {
        if (!A || !B || typeof A !== "object" || typeof B !== "object") { miss(p, A, B); return; }
        for (const f of Object.keys(A)) if (!rule.exact.includes(f) && !rule.near.includes(f)) miss(`${p}.${f} (a field the rule does not name)`, A[f], B[f]);
        for (const f of rule.exact) exact(`${p}.${f}`, A[f], B[f]);
        for (const f of rule.near) near(`${p}.${f}`, `${f0}.${f}`, A[f], B[f]);
    };
    if (!node || !page) { why.push(at("missing")); return { ok: false, why, worst }; }
    byRule("scores", "scores", node.scores, page.scores, RULE.scores);
    if (!Array.isArray(node.windows) || !Array.isArray(page.windows) || node.windows.length !== page.windows.length) miss("windows", node.windows && node.windows.length, page.windows && page.windows.length);
    else node.windows.forEach((w, i) => byRule(`windows[${i}]`, "windows", w, page.windows[i], RULE.windows));
    byRule("her", "her", node.her, page.her, RULE.her);
    if (!node.relay || !page.relay) miss("relay", node.relay, page.relay); else { exact("relay.ticks", node.relay.ticks, page.relay.ticks); exact("relay.sha256", node.relay.sha256, page.relay.sha256); }
    exact("ticks", node.ticks, page.ticks);
    if (song) {
        deep("groups", node.groups, page.groups); deep("counts", node.counts, page.counts);
        if (!node.first || !page.first) miss("first", node.first, page.first);
        else for (const g of SG.SONG.recorded) for (const s of K.SIDE_KEYS) {
            const a = node.first[g] ? node.first[g][s] : undefined, b = page.first[g] ? page.first[g][s] : undefined;
            if (a === null || b === null || a === undefined || b === undefined) exact(`first.${g}.${s}`, a, b);
            else byRule(`first.${g}.${s}`, "first", a, b, RULE.first);
        }
    } else { exact("groups", node.groups, page.groups); exact("counts", node.counts, page.counts); exact("first", node.first, page.first); }
    if (full) {
        const A = node.trace, B = page.trace, T = node.ticks, o = C.DAY_CHASE.overlap;
        const exactF = [...RULE.trace.exact, ...(song ? RULE.trace.ear : [])], nearF = RULE.trace.near;
        if (!A || !B) miss("trace (every tick)", !!A, !!B);
        else {
            for (const f of Object.keys(A)) if (!exactF.includes(f) && !nearF.includes(f)) miss(`trace.${f} (a field the rule does not name)`, "a column", "not compared");
            let lengths = true;
            for (const f of [...exactF, ...nearF]) if (!Array.isArray(A[f]) || !Array.isArray(B[f]) || A[f].length !== T || B[f].length !== T) { lengths = false; miss(`trace.${f} (length)`, A[f] && A[f].length, B[f] && B[f].length); }
            if (lengths) for (let t = 0; t < T; t++) {
                for (const f of exactF) exact(`tick ${t} ${f}`, A[f][t], B[f][t]);
                exact(`tick ${t} in front`, Math.abs(A.e[t]) <= o, Math.abs(B.e[t]) <= o);
                for (const f of nearF) near(`tick ${t} ${f}`, `trace.${f}`, A[f][t], B[f][t]);
            }
        }
    }
    return { ok: why.length === 0, why, worst };
}
/** 26.3's rows from the reader's counts: { files (FILES held), page (courtships on which all three ways held), pageOf, sound (ways with the song whose samples held), soundOf, median, p95 }. */
export function rowsOf({ files, page, pageOf, sound, soundOf, median, p95 }) {
    const B = COURT_PAGE.bounds, n = COURT_PAGE.courtships.length;
    return { FILES: files === true, PAGE: pageOf === n && page === n, SOUND: soundOf === 2 * n && sound === 2 * n,
        "D3-COURT": isNum(median) && isNum(p95) && median <= B.median && p95 <= B.p95 };
}
/** The claim (26.3): NOT WEIGHED if FILES misses; else ON-PAGE by PAGE, SOUND and D3-COURT. */
export function claimOf(rows) {
    if (rows.FILES !== true) return { weighed: false, "ON-PAGE": "NOT WEIGHED" };
    return { weighed: true, "ON-PAGE": COURT_PAGE.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 26.3's Brier score: over the four rows and ON-PAGE (5 terms); if FILES misses, over FILES alone. { terms, score, each }. */
export function brierOf(rows, claim) {
    const F = COURT_PAGE.forecasts, keys = claim.weighed ? [...ROWS, "ON-PAGE"] : ["FILES"];
    const came = (k) => (k === "ON-PAGE" ? claim["ON-PAGE"] === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, (F[k] - (came(k) ? 1 : 0)) ** 2]));
    return { terms: keys.length, score: keys.reduce((s, k) => s + each[k], 0) / keys.length, each };
}
