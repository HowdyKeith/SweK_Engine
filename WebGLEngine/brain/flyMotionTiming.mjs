// WebGLEngine/brain/flyMotionTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMotionFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 19 (committed at 924ebbbf6, before this file existed).
//
// THE WHOLE FRAME IN MOTION: THE LOOPS, THE ACCURACY, THE FORECASTS AND THE REPORT. Pure: no node import, so the page loads it and a gate drives it in node against a scripted handle. Per cube size:
//   (S) THE STATIC FRAME   17's (F) in this harness: six draws and luminance passes from frame 0's eye, frame 0's pose, the gather, the map, the unpack (the scene set to frame 0's once, before the loop).
//   (M) THE MOVING FRAME   frame k of the flight (k cycling 0..F-1 through the warm-ups and the timed frames): the scene's records written, six draws and luminance passes from eye k, pose k, the gather, the map, the unpack.
//   (T) THE STAMPED FRAME  (M) with GPU timestamps: the draws (the cull's compute pass and the render pass, six faces: gfx/device.js's frame({ timing: true }) through gpuDriven), the luminance passes, the panorama
//                          pass and the gather pass (brain/flyPassClock.mjs). GPU BUSY is their sum. Its own wall clock is printed only (the stamps add read-backs).
//   ACCURACY (once, untimed, at one size): each flight frame's eye values against the CPU twin of that frame and of the frame before, and its liveness.
// The handle is the one thing that touches a device (makeMotionHandle, from injected pieces). Every time is a wall clock around awaited steps or a stamp. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// OVERHEAD, as register 19 defines it: (M)'s median minus (T)'s GPU-busy median -- two loops' medians, not one frame's difference; said so where it is printed.
"use strict";
import { summarize } from "./flyCaptureTiming.mjs";
import { bodyAccuracy } from "./flyWholeFrameTiming.mjs";
import { PAGE_SENTINEL } from "./flyPageGather.mjs";
import * as V from "./flyEngineView.mjs";

/** Register 19's configuration. */
export const MOTION_REGISTERED = Object.freeze({ sizes: Object.freeze([128, 256, 512]), reps: 12, warmup: 3, frames: 6, advance: 1.5, accuracySize: 256 });
/** The thresholds of register 19, in one place. Accuracy in percent of full scale (W1's). */
export const MOTION_THRESHOLDS = Object.freeze({ medianPct: 0.001, maxPct: 0.1, lateFactor: 10, movingOverStatic: 1.25, movingMs: 8, busyOverMoving: 0.6, gatherLoMs: 0.2, gatherHiMs: 1.0, bigOverSmall: 2, drawsBigOverSmall: 2 });
/** The parts (T) stamps, in the order they run. */
export const STAMP_PARTS = Object.freeze(["draws", "luma", "pano", "gather"]);
/**
 * ADDED AFTER THE SWEEP (register 19.2; mutant M1, the ball's buffer never written, was red only on the null backend): the twin is captured THROUGH THE SAME FIELD, so a ball that never moves on the card is stale in
 * the twin too and I1 and I2 cannot see it. The ANSWER KEY is the scene's own analytic luminance along each axis (flyEngineView.lumaAlong, from eye k with pose k), with and without the ball: a BALL AXIS is one where
 * the two differ by more than `ballDiff`; on those the twin and the frame must be within `ballTol` of the key. Printed per frame, and the gate's small page asserts it; it is not one of the registered forecasts.
 */
export const BALL_KEY = Object.freeze({ ballDiff: 0.1, ballTol: 0.1 });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};

/**
 * The handle on a real device, built from INJECTED pieces (the page hands in the real ones, a gate scripted ones):
 *   gpu (the raw GPUDevice), device (the gfx/device.js device, for the capture), field (flyMovingField.buildMovingField), pass (createLumaPass, built on clock.device), gather (createPageGather, built on clock.device,
 *   reading pass.buffer), clock (flyPassClock.createPassClock), flight (flyMovingField.motionFlight), axes, size, near, far, background, target, faceViewProj, captureLiveCubemap, gatherCpu, now().
 */
export function makeMotionHandle(env) {
    const { gpu, device, field, pass, gather, clock, flight, axes, size, near, far, background, target, faceViewProj, captureLiveCubemap, gatherCpu, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeMotionHandle: a flight of at least one frame");
    const F = flight.length;
    const drawSix = (eye, timing) => {
        const stamps = [];
        if (timing) clock.labels("luma");
        for (let f = 0; f < 6; f++) {
            const r = field.scene.frame({ viewProj: faceViewProj(eye, f, { near, far }), eye, clear: background, read: false, target, ...(timing ? { timing: true } : {}) });
            if (timing) stamps.push(r && r.gpuMs);
            pass.run(f);
        }
        return stamps;
    };
    const frameRaw = async (k, timing = false) => {
        const v = flight[k];
        field.setScene(v.scene);
        const stamps = drawSix(v.eye, timing);
        gather.setPose(v.P);
        if (timing) clock.labels(["pano", "gather"]);
        const raw = await gather.frame();
        return { raw, stamps };
    };
    return {
        F, n: gather.n, size, now, settings: gather.settings, buildMs: gather.buildMs, uploadMs: gather.uploadMs, timestamps: !!clock.supported,
        /** Puts frame 0's scene in place (the static loop draws it every frame without writing it again). */
        holdStatic() { field.setScene(flight[0].scene); },
        async staticFrame() { const v = flight[0]; drawSix(v.eye, false); gather.setPose(v.P); return gather.unpack(await gather.frame()); },
        async movingFrame(k) { return gather.unpack((await frameRaw(k)).raw); },
        /** One stamped frame: { wall, draws, luma, pano, gather, busy } in ms. */
        async stampedFrame(k) {
            const a = now();
            clock.on();
            let out;
            try { out = await frameRaw(k, true); gather.unpack(out.raw); } finally { clock.off(); }
            const b = now();
            const passes = await clock.read(), draws = await Promise.all(out.stamps.map((p) => Promise.resolve(p)));
            const d = draws.reduce((s, x) => s + (x && Number.isFinite(x.total) ? x.total : NaN), 0);
            const ms = { wall: b - a, draws: d, luma: passes.luma ?? NaN, pano: passes.pano ?? NaN, gather: passes.gather ?? NaN };
            ms.busy = ms.draws + ms.luma + ms.pano + ms.gather;
            return ms;
        },
        /** The answer key of flight frame k: { key, keyNoBall }, the scene's analytic luminance along each axis from eye k with pose k, with the bodies and without them. CPU only. */
        keyOf(k) {
            const v = flight[k], bare = V.makeScene({ ground: v.scene.ground, balls: [] }), m = axes.length / 3, key = new Float64Array(m), keyNoBall = new Float64Array(m);
            for (let i = 0; i < m; i++) { const d = V.toWorld(v.P, [axes[3 * i], axes[3 * i + 1], axes[3 * i + 2]]); key[i] = V.lumaAlong(v.scene, v.eye, d); keyNoBall[i] = V.lumaAlong(bare, v.eye, d); }
            return { key, keyNoBall };
        },
        /** Accuracy of flight frame k: the output reset and the luminance poisoned, the moving frame run; { raw, gpu (unpacked), twin (the CPU twin of this frame's capture) }. */
        async accuracyFrame(k) {
            gather.resetOut();
            gpu.queue.writeBuffer(pass.buffer, 0, new Float32Array(pass.words).fill(PAGE_SENTINEL));
            const { raw } = await frameRaw(k);
            const v = flight[k], cube = await captureLiveCubemap(device, field.scene, v.eye, { size, near, far, background });
            return { raw, gpu: gather.unpack(raw), twin: gatherCpu(cube, v.P, axes) };
        },
        destroy() { try { gather.destroy(); } catch (e) { /* the device is going away */ } try { pass.destroy(); } catch (e) { /* gone */ } try { field.destroy(); } catch (e) { /* gone */ } try { clock.destroy(); } catch (e) { /* gone */ } },
    };
}

/** (S): warmup then reps static frames, wall clock. */
export async function timeStatic(h, { reps = MOTION_REGISTERED.reps, warmup = MOTION_REGISTERED.warmup } = {}) {
    checkRun("timeStatic", reps, warmup); h.holdStatic();
    const each = [];
    for (let i = 0; i < warmup + reps; i++) { const a = h.now(); await h.staticFrame(); const b = h.now(); if (i >= warmup) each.push(b - a); }
    return summarize(each);
}
/** (M): frame i of the loop draws flight frame i mod F, wall clock. */
export async function timeMoving(h, { reps = MOTION_REGISTERED.reps, warmup = MOTION_REGISTERED.warmup } = {}) {
    checkRun("timeMoving", reps, warmup);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) { const a = h.now(); await h.movingFrame(i % h.F); const b = h.now(); if (i >= warmup) each.push(b - a); }
    return summarize(each);
}
/** (T): stamped moving frames; each part summarized over the timed frames. Returns { wall, draws, luma, pano, gather, busy }. */
export async function timeStamped(h, { reps = MOTION_REGISTERED.reps, warmup = MOTION_REGISTERED.warmup } = {}) {
    checkRun("timeStamped", reps, warmup);
    const rows = [];
    for (let i = 0; i < warmup + reps; i++) { const ms = await h.stampedFrame(i % h.F); if (i >= warmup) rows.push(ms); }
    const out = {};
    for (const k of ["wall", ...STAMP_PARTS, "busy"]) out[k] = summarize(rows.map((r) => r[k]));
    return out;
}

/**
 * The accuracy of the whole flight, frame by frame: { frames: [{ k, vsOwn, vsPrev (null for frame 0), written, spareUntouched }] }. vsOwn and vsPrev are bodyAccuracy (over every axis but the last).
 */
export async function measureMotionAccuracy(h) {
    const frames = []; let prevTwin = null;
    for (let k = 0; k < h.F; k++) {
        const { raw, gpu, twin } = await h.accuracyFrame(k), n = h.n;
        let written = 0; for (let i = 0; i < 3 * n; i++) if (raw[i] !== PAGE_SENTINEL) written++;
        const spareUntouched = raw.length === 3 * n + 3 && raw[3 * n] === PAGE_SENTINEL && raw[3 * n + 1] === PAGE_SENTINEL && raw[3 * n + 2] === PAGE_SENTINEL;
        const { key, keyNoBall } = h.keyOf(k), ball = { axes: 0, twinAgree: 0, gpuAgree: 0 };
        for (let i = 0; i < n; i++) if (Math.abs(key[i] - keyNoBall[i]) > BALL_KEY.ballDiff) { ball.axes++; if (Math.abs(twin.values[i] - key[i]) <= BALL_KEY.ballTol) ball.twinAgree++; if (Math.abs(gpu.values[i] - key[i]) <= BALL_KEY.ballTol) ball.gpuAgree++; }
        if (ball.axes) { ball.twinAgree /= ball.axes; ball.gpuAgree /= ball.axes; }
        frames.push({ k, vsOwn: bodyAccuracy(gpu, twin), vsPrev: prevTwin ? bodyAccuracy(gpu, prevTwin) : null, written, words: raw.length, spareUntouched, ball });
        prevTwin = twin;
    }
    return { n: h.n, frames };
}

/** One size: { size, n, settings, build, static, moving, stamped, timestamps, accuracy (when asked) }. The order is fixed: static, moving, stamped, then the accuracy. */
export async function runSize(h, { reps = MOTION_REGISTERED.reps, warmup = MOTION_REGISTERED.warmup, accuracy = false } = {}) {
    checkRun("runSize", reps, warmup);
    const o = { reps, warmup }, st = await timeStatic(h, o), mv = await timeMoving(h, o), sp = h.timestamps ? await timeStamped(h, o) : null;
    return { size: h.size, n: h.n, frames: h.F, settings: h.settings, build: { pipelinesMs: h.buildMs, uploadMs: h.uploadMs }, timestamps: h.timestamps, static: st, moving: mv, stamped: sp, ...(accuracy ? { accuracy: await measureMotionAccuracy(h) } : {}) };
}

// ---- the forecasts of register 19, as code -----------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const sci = (x) => (Number.isFinite(x) ? x.toExponential(2) : String(x));
const at = (r, size) => r.sizes.find((s) => s.size === size) || null;

/**
 * The rows of register 19: { id, text, held (true, false, or null for NOT READ), detail }. I1 to I4 on any device, I5 to I11 on a hardware one (r.software false). I12 is the gate's.
 * r = { software, sizes: [runSize results], accuracySize, adapters: { low, high } (names, or null) }. A row whose inputs are missing (a size not run, no stamps) is NOT READ with the reason.
 */
export function forecastRows(r) {
    const th = MOTION_THRESHOLDS, soft = r.software !== false, rows = [];
    const no = (id, text, why) => rows.push({ id, text, held: null, detail: "NOT READ: " + why });
    const A = (at(r, r.accuracySize) || {}).accuracy;
    if (!A) { for (const id of ["I1", "I2", "I3"]) no(id, "the flight's accuracy", "no accuracy was measured at size " + r.accuracySize); }
    else {
        const fr = A.frames;
        rows.push({ id: "I1", text: `every flight frame's eye values against its own twin: median <= ${th.medianPct} and max <= ${th.maxPct} percent of full scale`, held: fr.every((x) => x.vsOwn.median <= th.medianPct && x.vsOwn.max <= th.maxPct),
            detail: "median/max by frame " + fr.map((x) => `${sci(x.vsOwn.median)}/${sci(x.vsOwn.max)}`).join(" ") });
        const late = fr.filter((x) => x.vsPrev);
        if (!late.length) no("I2", "not a frame late", "a flight of one frame has no previous frame");
        else rows.push({ id: "I2", text: `NOT A FRAME LATE: in every frame k >= 1 the max error against the previous frame's twin is at least ${th.lateFactor} times the max against its own`, held: late.every((x) => x.vsPrev.max >= th.lateFactor * x.vsOwn.max),
            detail: "previous/own max by frame " + late.map((x) => `${sci(x.vsPrev.max)}/${sci(x.vsOwn.max)}`).join(" ") });
        rows.push({ id: "I3", text: "every flight frame writes all 3n words and leaves the 3 spare words alone", held: fr.every((x) => x.written === 3 * A.n && x.words === 3 * A.n + 3 && x.spareUntouched),
            detail: "written by frame " + fr.map((x) => x.written).join(",") + " of " + 3 * A.n + ", the spare words " + (fr.every((x) => x.spareUntouched) ? "untouched" : "TOUCHED") });
    }
    const stamped = r.sizes.filter((s) => s.stamped);
    if (!r.sizes.length || !r.sizes.every((s) => s.timestamps && s.stamped)) rows.push({ id: "I4", text: "the device has timestamp-query and every stamped part reads above zero in the median", held: false, detail: "the device " + (r.sizes.some((s) => s.timestamps) ? "stamped some sizes only" : "has no timestamp-query") });
    else rows.push({ id: "I4", text: "the device has timestamp-query and every stamped part reads above zero in the median, at every size", held: stamped.every((s) => STAMP_PARTS.every((p) => s.stamped[p].median > 0)),
        detail: stamped.map((s) => `size ${s.size}: ` + STAMP_PARTS.map((p) => `${p} ${f(s.stamped[p].median)}`).join(", ")).join("; ") + " ms" });
    const hw = (id, text, need, fn) => { if (soft) return no(id, text, "this adapter is software"); const miss = need.find((x) => !x[1]); if (miss) return no(id, text, miss[0]); rows.push({ id, text, ...fn() }); };
    const m = at(r, 256), s128 = at(r, 128), s512 = at(r, 512);
    hw("I5", `(M) <= ${th.movingOverStatic} x (S) at 256`, [["size 256 not run", m]], () => ({ held: m.moving.median <= th.movingOverStatic * m.static.median, detail: `(M) ${f(m.moving.median)} against (S) ${f(m.static.median)} ms, ratio ${(m.moving.median / m.static.median).toFixed(3)}` }));
    hw("I6", `(M) <= ${th.movingMs} ms at 256`, [["size 256 not run", m]], () => ({ held: m.moving.median <= th.movingMs, detail: `${f(m.moving.median)} ms` }));
    hw("I7", `GPU busy <= ${th.busyOverMoving} x (M) at 256`, [["size 256 not run", m], ["no stamps at 256", m && m.stamped]], () => ({ held: m.stamped.busy.median <= th.busyOverMoving * m.moving.median, detail: `busy ${f(m.stamped.busy.median)} against (M) ${f(m.moving.median)} ms, ratio ${(m.stamped.busy.median / m.moving.median).toFixed(3)}` }));
    hw("I8", `the panorama and gather passes together, on the card, between ${th.gatherLoMs} and ${th.gatherHiMs} ms at 256`, [["size 256 not run", m], ["no stamps at 256", m && m.stamped]], () => { const g = m.stamped.pano.median + m.stamped.gather.median; return { held: g >= th.gatherLoMs && g <= th.gatherHiMs, detail: `pano ${f(m.stamped.pano.median)} + gather ${f(m.stamped.gather.median)} = ${f(g)} ms` }; });
    hw("I9", `(M) at 512 <= ${th.bigOverSmall} x (M) at 128`, [["size 128 not run", s128], ["size 512 not run", s512]], () => ({ held: s512.moving.median <= th.bigOverSmall * s128.moving.median, detail: `${f(s512.moving.median)} against ${f(s128.moving.median)} ms, ratio ${(s512.moving.median / s128.moving.median).toFixed(2)}` }));
    hw("I10", `the stamped draws at 512 >= ${th.drawsBigOverSmall} x the stamped draws at 128`, [["size 128 not run", s128], ["size 512 not run", s512], ["no stamps at 128", s128 && s128.stamped], ["no stamps at 512", s512 && s512.stamped]], () => ({ held: s512.stamped.draws.median >= th.drawsBigOverSmall * s128.stamped.draws.median, detail: `${f(s512.stamped.draws.median)} against ${f(s128.stamped.draws.median)} ms, ratio ${(s512.stamped.draws.median / s128.stamped.draws.median).toFixed(2)}` }));
    const ad = r.adapters || {};
    hw("I11", "the low-power and high-performance adapters are the same one", [["an adapter was not named", ad.low && ad.high]], () => ({ held: ad.low === ad.high, detail: `low-power: ${ad.low}; high-performance: ${ad.high}` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const L = [], s = (d) => (d ? `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms` : "not run");
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); low-power: ${(r.adapters || {}).low}; high-performance: ${(r.adapters || {}).high}; the flight: ${r.frames} frames, the eye advancing ${r.advance} cm, the ball sweeping azimuth 60 to 0`);
    for (const z of r.sizes) {
        L.push(`  ----  size ${z.size}: ${z.n} axes, panorama ${z.settings.width} x ${z.settings.height}; built once, not graded: the pipelines ${f(z.build.pipelinesMs)} ms, the uploads ${f(z.build.uploadMs)} ms; timestamp-query ${z.timestamps ? "granted" : "NOT granted"}`);
        L.push(`  ----  size ${z.size}: (S) THE STATIC FRAME ${s(z.static)}`);
        L.push(`  ----  size ${z.size}: (M) THE MOVING FRAME ${s(z.moving)}`);
        if (z.stamped) {
            L.push(`  ----  size ${z.size}: (T) THE STAMPED FRAME, on the card: ` + STAMP_PARTS.map((p) => `${p} ${s(z.stamped[p])}`).join("; "));
            L.push(`  ----  size ${z.size}: (T) GPU busy ${s(z.stamped.busy)}; the stamped frame's own wall clock (printed only) ${s(z.stamped.wall)}; OVERHEAD, (M)'s median minus GPU busy's median (two loops' medians): ${f(z.moving.median - z.stamped.busy.median)} ms`);
        } else L.push(`  ----  size ${z.size}: (T) not run: no timestamp-query`);
        if (z.accuracy) for (const x of z.accuracy.frames) L.push(`  ----  size ${z.size}, flight frame ${x.k}: against its own twin median ${sci(x.vsOwn.median)}, max ${sci(x.vsOwn.max)}, counts equal in ${(100 * x.vsOwn.same).toFixed(1)} percent; against the previous frame's twin ${x.vsPrev ? `max ${sci(x.vsPrev.max)}` : "(none)"}; ${x.written} of ${3 * z.accuracy.n} words written, the spare words ${x.spareUntouched ? "untouched" : "TOUCHED"}; the answer key's ball axes ${x.ball ? x.ball.axes : "?"}, within ${BALL_KEY.ballTol} of the key: the twin ${x.ball ? (100 * x.ball.twinAgree).toFixed(1) : "?"} percent, the frame ${x.ball ? (100 * x.ball.gpuAgree).toFixed(1) : "?"} percent (added after the sweep, not a forecast)`);
    }
    if (r.second) L.push(`  ----  the SECOND adapter (${r.second.adapter}), size ${r.second.size}: (M) ${s(r.second.moving)}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
