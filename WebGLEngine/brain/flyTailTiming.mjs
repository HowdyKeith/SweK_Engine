// WebGLEngine/brain/flyTailTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTail-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 32 (committed at b947f3000, before this file existed).
//
// THE ATLAS'S TAIL. 31.3: pipelined, the one-pass atlas read 1.00 ms in the median but a p90 of 3.80 against V2's 1.50, one run of 30 in blocks. Four ways of the full frame, pipelined one frame in flight,
// hearing off, ALTERNATED in rounds so that drift cannot make a difference between them:
//   (V2) six passes into six targets.   (A6) six one-view frameViews into the atlas, then the copies, batch, gather.   (A1) one six-view frameViews (2v).   (A0) A1 without the six copies (a TIMING rung:
//   the batch reads the face targets as the last copy left them, so its words are not the frame's).
// Per way, pooled over the rounds: median, p90, p99, max and the TAIL SHARE (steps above 2.0 ms). Counted: calls and command buffers for one lone frame. Correctness: A6's words against A1's.
// Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";

/** Register 32's configuration. */
export const TAIL_REGISTERED = Object.freeze({ size: 256, rounds: 5, reps: 20, warmup: 3, frames: 6, advance: 1.5, ring: 2 });
/** The thresholds of register 32. */
export const TAIL_THRESHOLDS = Object.freeze({ tailMs: 2.0, v2TailShare: 0.05, a1OverV2: 2, a1MinShare: 0.05 });
/** The ways, in the order each round runs them, and what each claims for one lone frame. */
export const TAIL_WAYS = Object.freeze(["V2", "A6", "A1", "A0"]);
export const TAIL_CLAIMS = Object.freeze({ V2: Object.freeze({ calls: 2, cbs: 7 }), A6: Object.freeze({ calls: 1, cbs: 7 }), A1: Object.freeze({ calls: 1, cbs: 2 }), A0: Object.freeze({ calls: 1, cbs: 2 }) });

const checkRun = (name, rounds, reps, warmup) => {
    if (!Number.isInteger(rounds) || rounds < 1) throw new Error(name + ": rounds " + rounds + " -- a whole number, at least 1");
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const q = (s, p) => s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)];

/** Pooled steps (ms) as { n, median, p90, p99, min, max, tailShare } (tailShare: the share above tailMs). Pure. */
export function tailStats(ms, tailMs = TAIL_THRESHOLDS.tailMs) {
    if (!Array.isArray(ms) || !ms.length) throw new Error("tailStats: no steps");
    const s = Float64Array.from(ms).sort(), n = s.length, mid = n >> 1;
    return { n, median: n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, p90: q(s, 0.9), p99: q(s, 0.99), min: s[0], max: s[n - 1], tailShare: ms.filter((x) => x > tailMs).length / n };
}

/**
 * The handle, from INJECTED pieces: gpu, device, fields (six scenes), batch, gather (ring >= 2), flight, targets (six, S x S), atlas (6S x S), size, near, far, background, faceViewProj, frameViews
 * (render/gpuDriven.frameViews), counts(), now(). Returns { F, now, submitWay(w, k), collect(t), flush(t), raw(w, k), countWay(w) }.
 */
export function makeTailHandle(env) {
    const { gpu, device, fields, batch, gather, flight, targets, atlas, size, near, far, background, faceViewProj, frameViews, counts, now = () => performance.now() } = env;
    if (!flight || !flight.length) throw new Error("makeTailHandle: a flight of at least one frame");
    if (!Array.isArray(targets) || targets.length !== 6) throw new Error("makeTailHandle: six targets, one per face");
    if (!fields || !Array.isArray(fields.scenes) || fields.scenes.length !== 6) throw new Error("makeTailHandle: six scenes, one per face");
    if (!atlas || (atlas.w ?? atlas.width) !== 6 * size || (atlas.h ?? atlas.height) !== size) throw new Error("makeTailHandle: the atlas must be " + 6 * size + " x " + size);
    if (!gather || !(gather.ring >= 2)) throw new Error("makeTailHandle: a gather with ring >= 2");
    if (typeof frameViews !== "function") throw new Error("makeTailHandle: frameViews (render/gpuDriven.frameViews)");
    if (typeof counts !== "function") throw new Error("makeTailHandle: counts() reads the device's submit calls and command buffers");
    const F = flight.length;
    const view = (k) => { if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeTailHandle: frame " + k + " -- 0 to " + (F - 1)); return flight[k]; };
    const vp = (f) => [f * size, 0, size, size];
    const copies = (enc) => { for (let f = 0; f < 6; f++) enc.copyTextureToTexture({ texture: atlas.gpu, origin: { x: f * size, y: 0, z: 0 } }, { texture: targets[f].gpu }, [size, size, 1]); };
    const faceView = (v, f) => ({ scene: fields.scenes[f], viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, viewport: vp(f) });
    const ways = {
        V2: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            for (let f = 0; f < 6; f++) fields.scenes[f].frame({ viewProj: faceViewProj(v.eye, f, { near, far }), eye: v.eye, clear: background, read: false, target: targets[f], defer: list });
            gpu.queue.submit(list); gather.setPose(v.P); return gather.submit({ prelude: (enc) => batch.encode(enc) }); },
        A6: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            for (let f = 0; f < 6; f++) frameViews(device, [faceView(v, f)], { target: atlas, clear: f === 0 ? background : null, defer: list });   // the first pass clears, the next five LOAD
            gather.setPose(v.P); return gather.submit({ prelude: (enc) => { copies(enc); batch.encode(enc); }, before: list }); },
        A1: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            frameViews(device, [0, 1, 2, 3, 4, 5].map((f) => faceView(v, f)), { target: atlas, clear: background, defer: list });
            gather.setPose(v.P); return gather.submit({ prelude: (enc) => { copies(enc); batch.encode(enc); }, before: list }); },
        A0: (k) => { const v = view(k), list = []; fields.setScene(v.scene);
            frameViews(device, [0, 1, 2, 3, 4, 5].map((f) => faceView(v, f)), { target: atlas, clear: background, defer: list });
            gather.setPose(v.P); return gather.submit({ prelude: (enc) => batch.encode(enc), before: list }); },
    };
    const pick = (w) => { if (!ways[w]) throw new Error("makeTailHandle: way " + w + " -- one of " + TAIL_WAYS.join(", ")); return ways[w]; };
    return {
        F, now,
        submitWay: (w, k) => pick(w)(k),
        collect: (t) => gather.collect(t),
        async flush(t) { return t ? gather.collect(t) : null; },
        async raw(w, k) { return gather.collect(await pick(w)(k)); },
        async countWay(w, k = 0) { const go = pick(w); const a = counts(); const t = await go(k); const b = counts(); await gather.collect(t); return { calls: b.calls - a.calls, cbs: b.cbs - a.cbs }; },
    };
}

/** One block of way w pipelined one frame in flight: warmup + reps steps, frame i mod F; the timed steps' ms; the last flushed, untimed. */
export async function pipeBlock(h, w, { reps, warmup }) {
    const each = []; let prev = null;
    try {
        for (let i = 0; i < warmup + reps; i++) { const a = h.now(); const t = await h.submitWay(w, i % h.F); if (prev) await h.collect(prev); prev = t; const b = h.now(); if (i >= warmup) each.push(b - a); }
    } finally { await h.flush(prev); prev = null; }
    return each;
}

/**
 * The whole measurement: each way counted; A6's words against A1's per flight frame; then `rounds` rounds, each running every way's block in TAIL_WAYS order; the timed steps pooled per way.
 * Returns { rounds, reps, warmup, frames, counted, sameA6A1: [bool], per: { way: tailStats }, perRound: { way: [median of each round] } }.
 */
export async function runTail(h, { rounds = TAIL_REGISTERED.rounds, reps = TAIL_REGISTERED.reps, warmup = TAIL_REGISTERED.warmup } = {}) {
    checkRun("runTail", rounds, reps, warmup);
    const counted = {}; for (const w of TAIL_WAYS) counted[w] = await h.countWay(w, 0);
    const sameA6A1 = []; for (let k = 0; k < h.F; k++) { const a6 = Float32Array.from(await h.raw("A6", k)), a1 = Float32Array.from(await h.raw("A1", k)); sameA6A1.push(same(a6, a1)); }
    const pooled = Object.fromEntries(TAIL_WAYS.map((w) => [w, []])), perRound = Object.fromEntries(TAIL_WAYS.map((w) => [w, []]));
    for (let r = 0; r < rounds; r++) for (const w of TAIL_WAYS) { const ms = await pipeBlock(h, w, { reps, warmup }); pooled[w].push(...ms); perRound[w].push(tailStats(ms).median); }
    const per = Object.fromEntries(TAIL_WAYS.map((w) => [w, tailStats(pooled[w])]));
    return { rounds, reps, warmup, frames: h.F, counted, sameA6A1, per, perRound };
}

// ---- the forecasts of register 32 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const pc = (x) => (100 * x).toFixed(1) + " percent";

/** The rows of register 32: W1 and W2 on any device, W3 to W6 on hardware (r.software false). W7 is the gate's. */
export function forecastRows(r) {
    const th = TAIL_THRESHOLDS, soft = r.software !== false, rows = [], S = r.sameA6A1 || [], t = (w) => (r.per[w] ? r.per[w].tailShare : NaN);
    rows.push({ id: "W1", text: "A6's words equal A1's in every flight frame, word for word", held: S.length > 0 && S.every((x) => x === true), detail: S.map((x, k) => `frame ${k} ${x ? "same" : "DIFFERS"}`).join(", ") });
    rows.push({ id: "W2", text: "one lone frame counted: V2 2/7, A6 1/7, A1 1/2, A0 1/2 calls and command buffers", held: TAIL_WAYS.every((w) => r.counted[w] && r.counted[w].calls === TAIL_CLAIMS[w].calls && r.counted[w].cbs === TAIL_CLAIMS[w].cbs), detail: TAIL_WAYS.map((w) => `${w} ${r.counted[w] ? r.counted[w].calls + "/" + r.counted[w].cbs : "not counted"}`).join("; ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("W3", `V2's tail share (steps above ${th.tailMs} ms) <= ${100 * th.v2TailShare} percent`, () => ({ held: t("V2") <= th.v2TailShare, detail: pc(t("V2")) }));
    hw("W4", `A1's tail share >= ${th.a1OverV2} x V2's and at least ${100 * th.a1MinShare} percent`, () => ({ held: t("A1") >= th.a1OverV2 * t("V2") && t("A1") >= th.a1MinShare, detail: `${pc(t("A1"))} against ${pc(t("V2"))}` }));
    hw("W5", "A0's tail share < A1's", () => ({ held: t("A0") < t("A1"), detail: `${pc(t("A0"))} against ${pc(t("A1"))}` }));
    hw("W6", "A6's tail share >= A1's", () => ({ held: t("A6") >= t("A1"), detail: `${pc(t("A6"))} against ${pc(t("A1"))}` }));
    return rows;
}

const NAMES = Object.freeze({ V2: "(V2) six passes, six targets", A6: "(A6) six passes, the atlas, copies", A1: "(A1) one pass, the atlas, copies", A0: "(A0) one pass, the atlas, NO copies (timing only)" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; four ways pipelined one frame in flight, ALTERNATED in ${r.rounds} rounds of ${r.warmup} warm-up and ${r.reps} timed steps each`);
    L.push(`  ----  counted for one lone frame: ` + TAIL_WAYS.map((w) => `${w} ${r.counted[w].calls}/${r.counted[w].cbs}`).join("; "));
    for (const w of TAIL_WAYS) { const s = r.per[w]; L.push(`  ----  ${NAMES[w]}: median ${f(s.median)}, p90 ${f(s.p90)}, p99 ${f(s.p99)}, max ${f(s.max)} (min ${f(s.min)}) ms; above ${TAIL_THRESHOLDS.tailMs} ms in ${pc(s.tailShare)} of ${s.n}; round medians ${r.perRound[w].map(f).join(", ")}`); }
    L.push(`  ----  A6 against A1, word for word: ${r.sameA6A1.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
