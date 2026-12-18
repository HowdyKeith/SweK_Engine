// WebGLEngine/brain/flyTurnTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTurn-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 24 (committed at 68dbe30b7, before this file existed).
//
// A TURNING EYE, AND A FRAME THAT ONLY TURNS. The engine's cube is captured along the WORLD's axes and the pose is applied only in the panorama pass, so when the eye only turns (the same point, the same scene)
// last frame's cube is still exact. The same pipelined frame (one in flight, six targets, six scenes, the gather's ring 2) two ways on register 24's turning flight (flyMovingField.turnFlight):
//   (V2) 2m's kept frame: the six draws deferred into one call, then the luminance passes and the gather in a second. 2 calls, 7 command buffers.
//   (R)  THE TURN FRAME: the pose written and the gather submitted WITHOUT the luminance prelude, from the cube already in the luminance buffer. 1 call, 1 command buffer. The cube is captured (V2's way) once,
//        untimed, before; every (R) frame must have needsCapture false, or (R) refuses it.
// Counted, untimed: submit calls and command buffers. Correctness, untimed: (R) against (V2) word for word, (R) against (V2)'s previous frame, (V2) against the CPU twin and the analytic answer key's ball axes.
// The hazard, made on purpose and never a way of making a frame: (R) on register 19's TRANSLATING flight with frame 0's cube. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";
import { bodyAccuracy } from "./flyWholeFrameTiming.mjs";
import { BALL_KEY } from "./flyMotionTiming.mjs";
import { needsCapture } from "./flyMovingField.mjs";

/** Register 24's configuration. */
export const TURN_REGISTERED = Object.freeze({ size: 256, reps: 30, warmup: 3, frames: 6, yawDeg: 90, ring: 2 });
/** The thresholds of register 24. */
export const TURN_THRESHOLDS = Object.freeze({ medianPct: 0.001, maxPct: 0.1, turnOverFull: 0.6, turnMs: 0.9 });
/** The two ways, and the submit calls and command buffers each claims. */
export const TURN_WAYS = Object.freeze(["V2", "R"]);
export const TURN_CLAIMED = Object.freeze({ V2: Object.freeze({ calls: 2, cbs: 7 }), R: Object.freeze({ calls: 1, cbs: 1 }) });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), device (gfx/device.js's, for the twin's capture), fields (flyMovingField.buildMovingFields, 6 scenes), batch (flyLumaBatch on `targets`), gather
 * (flyPageGather reading batch.buffer, ring >= 2), flight (the turning flight), slide (register 19's translating flight, for the hazard; the same rows), targets (six), axes, size, near, far, background,
 * faceViewProj, captureLiveCubemap, gatherCpu, lumaAlong, toWorld, makeScene (the answer key's), counts() ({ calls, cbs } so far), now().
 */
export function makeTurnHandle(env) {
    const { gpu, device, fields, batch, gather, flight, slide, targets, axes, size, near, far, background, faceViewProj, captureLiveCubemap, gatherCpu, lumaAlong, toWorld, makeScene, counts, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeTurnHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeTurnHandle: six targets, one per face");
    if (!fields || !Array.isArray(fields.scenes) || fields.scenes.length !== 6) throw new Error("makeTurnHandle: six scenes, one per face (2m: a deferred frame of one scene reads another face's uniforms)");
    if (!(gather.ring >= 2)) throw new Error("makeTurnHandle: the gather's ring is " + gather.ring + " -- one frame in flight needs at least 2");
    if (typeof counts !== "function") throw new Error("makeTurnHandle: counts() reads the device's submit calls and command buffers");
    const F = flight.length, prelude = (enc) => batch.encode(enc);
    let held = null;   // the view whose cube the luminance buffer holds (set by a capture: V2 or capture())
    const draws = (v, list) => { for (let f = 0; f < 6; f++) fields.scenes[f].frame({ viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, clear: background, read: false, target: targets[f], defer: list }); };
    const full = (v) => { const list = []; fields.setScene(v.scene); draws(v, list); gpu.queue.submit(list); gather.setPose(v.P); held = v; return gather.submit({ prelude }); };
    const turn = (v, unchecked = false) => {
        if (!unchecked) { if (!held) throw new Error("makeTurnHandle: (R) with no cube captured -- capture first"); if (needsCapture(held, v)) throw new Error("makeTurnHandle: (R) refused -- frame " + v.k + " needs the cube captured again (its eye or its scene is not the captured one's)"); }
        gather.setPose(v.P); return gather.submit();
    };
    const of = (fl, k) => { if (!Number.isInteger(k) || k < 0 || k >= fl.length) throw new Error("makeTurnHandle: frame " + k + " -- 0 to " + (fl.length - 1)); return fl[k]; };
    const way = { V2: (k) => full(of(flight, k)), R: (k) => turn(of(flight, k)) };
    const pick = (w) => { if (!way[w]) throw new Error("makeTurnHandle: way " + w + " -- one of " + TURN_WAYS.join(", ")); return way[w]; };
    return {
        F, n: gather.n, ring: gather.ring, now,
        submitWay: (w, k) => pick(w)(k),
        async collectOne(ticket) { const raw = await gather.collect(ticket); gather.unpack(raw); return raw; },
        async rawWay(w, k) { return gather.collect(await pick(w)(k)); },
        /** The cube of turning frame k captured (V2's way, collected): what (R) then reads. */
        async capture(k = 0) { await gather.collect(await full(of(flight, k))); },
        /** { calls, cbs } one unpipelined frame (k) made way w costs, by the device's counter (R after a capture of frame 0). */
        async countWay(w, k = 0) { if (w === "R") await this.capture(0); const a = counts(); const t = await pick(w)(k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
        async flush(ticket) { return ticket ? gather.collect(ticket) : null; },
        /** THE HAZARD, untimed and never a way of making a frame: frame k of the TRANSLATING flight made (V2) and made (R) from frame 0's cube (needsCapture overridden). { full, stale } raw words. */
        async hazard(k) {
            if (!slide || !slide.length) throw new Error("makeTurnHandle: no translating flight for the hazard");
            const v = of(slide, k), fullW = await gather.collect(await full(v));
            await gather.collect(await full(slide[0]));
            const stale = await gather.collect(await turn(v, true));
            return { full: fullW, stale };
        },
        /** The twin and the answer key of turning frame k: the engine's capture from the eye (one scene), gathered on the CPU with pose k; and the scene's analytic luminance per axis with the bodies and without. */
        async twinOf(k) {
            const v = of(flight, k); fields.setScene(v.scene);
            const cube = await captureLiveCubemap(device, fields.scenes[0], v.eye, { size, near, far, background });
            const m = axes.length / 3, key = new Float64Array(m), keyNoBall = new Float64Array(m), bare = makeScene({ ground: v.scene.ground, balls: [] });
            for (let i = 0; i < m; i++) { const d = toWorld(v.P, [axes[3 * i], axes[3 * i + 1], axes[3 * i + 2]]); key[i] = lumaAlong(v.scene, v.eye, d); keyNoBall[i] = lumaAlong(bare, v.eye, d); }
            return { twin: gatherCpu(cube, v.P, axes), key, keyNoBall };
        },
        unpack: (raw) => gather.unpack(raw),
        /** Whether frame k needs the cube after frame k - 1 (frame 0: after nothing). */
        needs: (k) => needsCapture(k > 0 ? flight[k - 1] : null, flight[k]),
        slideNeeds: () => (slide || []).map((v, k) => needsCapture(k > 0 ? slide[k - 1] : null, v)),
    };
}

/** Way w pipelined with one frame in flight: (R) captures frame 0's cube first, untimed; then submit frame i mod F, collect the one before; the clock per step; the last collected after the loop, untimed. */
export async function timeTurnWay(h, w, { reps = TURN_REGISTERED.reps, warmup = TURN_REGISTERED.warmup } = {}) {
    checkRun("timeTurnWay", reps, warmup);
    if (!TURN_WAYS.includes(w)) throw new Error("timeTurnWay: way " + w + " -- one of " + TURN_WAYS.join(", "));
    if (w === "R") await h.capture(0);
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) {
            const a = h.now(); const t = await h.submitWay(w, i % h.F);
            if (prev) await h.collectOne(prev);
            prev = t; const b = h.now(); if (i >= warmup) each.push(b - a);
        }
    } finally { await h.flush(prev); prev = null; }
    return tailSummary(each);
}

/**
 * The whole measurement: needsCapture along both flights; the calls and buffers counted; the turning flight made (V2) frame by frame; then ONE capture and the flight made (R) (so (R) reads frame 0's cube for every
 * frame); (R) against (V2) and against (V2)'s previous frame; (V2) against its twin and the answer key's ball axes; the hazard on the translating flight; then each way timed.
 */
export async function runTurn(h, { size = TURN_REGISTERED.size, reps = TURN_REGISTERED.reps, warmup = TURN_REGISTERED.warmup, twin = true } = {}) {
    checkRun("runTurn", reps, warmup);
    const needs = { turn: Array.from({ length: h.F }, (_, k) => h.needs(k)), slide: h.slideNeeds() };
    const counted = {}; for (const w of TURN_WAYS) counted[w] = await h.countWay(w, 0);
    const full = []; for (let k = 0; k < h.F; k++) full.push(Float32Array.from(await h.rawWay("V2", k)));
    await h.capture(0);
    const turn = []; for (let k = 0; k < h.F; k++) turn.push(Float32Array.from(await h.rawWay("R", k)));
    const sameAsFull = turn.map((x, k) => same(x, full[k]));
    const notLate = turn.map((x, k) => (k === 0 ? null : !same(x, full[k - 1])));
    const accuracy = [];
    if (twin) for (let k = 0; k < h.F; k++) {
        const { twin: tw, key, keyNoBall } = await h.twinOf(k), gpu = h.unpack(full[k]), ball = { axes: 0, twinAgree: 0, gpuAgree: 0 };
        for (let i = 0; i < key.length; i++) if (Math.abs(key[i] - keyNoBall[i]) > BALL_KEY.ballDiff) { ball.axes++; if (Math.abs(tw.values[i] - key[i]) <= BALL_KEY.ballTol) ball.twinAgree++; if (Math.abs(gpu.values[i] - key[i]) <= BALL_KEY.ballTol) ball.gpuAgree++; }
        if (ball.axes) { ball.twinAgree /= ball.axes; ball.gpuAgree /= ball.axes; }
        accuracy.push({ k, vsOwn: bodyAccuracy(gpu, tw), ball });
    }
    const hazard = []; for (let k = 0; k < h.F; k++) { const z = await h.hazard(k); hazard.push(!same(Float32Array.from(z.stale), Float32Array.from(z.full))); }
    const timing = []; for (const w of TURN_WAYS) timing.push({ way: w, ...(await timeTurnWay(h, w, { reps, warmup })) });
    return { size, ring: h.ring, n: h.n, frames: h.F, reps, warmup, needs, counted, sameAsFull, notLate, accuracy, hazard, timing };
}

// ---- the forecasts of register 24 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const sci = (x) => (Number.isFinite(x) ? x.toExponential(2) : String(x));

/** The rows of register 24: N1 to N4 on any device, N5 to N7 on hardware (r.software false). N8 is the gate's. */
export function forecastRows(r) {
    const th = TURN_THRESHOLDS, soft = r.software !== false, rows = [], T = (w) => r.timing.find((x) => x.way === w) || null;
    const S = r.sameAsFull || [], L = (r.notLate || []).slice(1), A = r.accuracy || [];
    rows.push({ id: "N1", text: "(R)'s words equal (V2)'s for every turning frame, word for word", held: S.length > 0 && S.every((x) => x === true), detail: S.map((x, k) => `frame ${k} ${x ? "same" : "DIFFERS"}`).join(", ") });
    rows.push({ id: "N2", text: "NOT A FRAME LATE: every (R) frame k >= 1 differs from (V2)'s frame k - 1", held: L.length > 0 && L.every((x) => x === true), detail: L.length ? L.map((x, i) => `frame ${i + 1} ${x ? "differs" : "THE SAME AS THE ONE BEFORE"}`).join(", ") : "no frame k >= 1" });
    rows.push({ id: "N3", text: `every turning frame's (V2) eye values against its own twin: median <= ${th.medianPct} and max <= ${th.maxPct} percent of full scale`, held: A.length > 0 && A.length === S.length && A.every((x) => x.vsOwn.median <= th.medianPct && x.vsOwn.max <= th.maxPct), detail: A.length ? A.map((x) => `frame ${x.k} ${sci(x.vsOwn.median)}/${sci(x.vsOwn.max)}`).join(", ") : "no twin" });
    rows.push({ id: "N4", text: "submit calls counted 2 and 1, command buffers 7 and 1, for (V2) and (R)", held: TURN_WAYS.every((w) => r.counted[w] && r.counted[w].calls === TURN_CLAIMED[w].calls && r.counted[w].cbs === TURN_CLAIMED[w].cbs), detail: TURN_WAYS.map((w) => `${w} ${r.counted[w] ? r.counted[w].calls + " calls, " + r.counted[w].cbs + " buffers" : "not counted"}`).join("; ") });
    const hw = (id, text, need, fn) => { if (soft) return rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }); const miss = need.find((w) => !T(w)); if (miss) return rows.push({ id, text, held: null, detail: "NOT READ: " + miss + " not timed" }); rows.push({ id, text, ...fn() }); };
    hw("N5", `(R)'s median <= ${th.turnOverFull} x (V2)'s`, ["R", "V2"], () => ({ held: T("R").median <= th.turnOverFull * T("V2").median, detail: `${f(T("R").median)} against ${f(T("V2").median)} ms, ratio ${(T("R").median / T("V2").median).toFixed(3)}` }));
    hw("N6", `(R)'s median <= ${th.turnMs} ms`, ["R"], () => ({ held: T("R").median <= th.turnMs, detail: `${f(T("R").median)} ms` }));
    hw("N7", "(R)'s 90th percentile <= (V2)'s", ["R", "V2"], () => ({ held: T("R").p90 <= T("V2").p90, detail: `${f(T("R").p90)} against ${f(T("V2").p90)} ms` }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}, ${r.n} axes, the gather's ring ${r.ring} (one frame in flight); six targets, six scenes; a turning flight of ${r.frames} frames; ${r.warmup} warm-up and ${r.reps} timed frames each way`);
    L.push(`  ----  needsCapture along the turn: ${r.needs.turn.map((x) => (x ? "capture" : "turn")).join(", ")}; along the translating flight: ${r.needs.slide.map((x) => (x ? "capture" : "turn")).join(", ")}`);
    L.push(`  ----  counted in one unpipelined frame: ` + TURN_WAYS.map((w) => `${w} ${r.counted[w].calls} submit call(s) carrying ${r.counted[w].cbs} command buffer(s)`).join("; "));
    for (const t of r.timing) L.push(`  ----  (${t.way}) ${t.way === "R" ? "THE TURN FRAME (no draws)" : "THE FULL FRAME"}: median ${f(t.median)}, 90th percentile ${f(t.p90)} (min ${f(t.min)}, max ${f(t.max)}) ms`);
    L.push(`  ----  (R) against (V2), word for word: ` + r.sameAsFull.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; "));
    L.push(`  ----  (R) against (V2)'s previous frame: ` + r.notLate.map((x, k) => `frame ${k} ${x === null ? "(none)" : x ? "differs" : "THE SAME"}`).join("; "));
    for (const x of r.accuracy) L.push(`  ----  turning frame ${x.k}: (V2) against its own twin median ${sci(x.vsOwn.median)}, max ${sci(x.vsOwn.max)}; the answer key's ball axes ${x.ball.axes}, within ${BALL_KEY.ballTol} of the key: the twin ${(100 * x.ball.twinAgree).toFixed(1)} percent, the frame ${(100 * x.ball.gpuAgree).toFixed(1)} percent`);
    L.push(`  ----  the hazard, made on purpose ((R) on the TRANSLATING flight from frame 0's cube, not graded): ` + r.hazard.map((d, k) => `frame ${k} ${d ? "DIFFERS from (V2)" : "the same as (V2)"}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
