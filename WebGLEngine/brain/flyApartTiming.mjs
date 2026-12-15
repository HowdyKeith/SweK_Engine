// WebGLEngine/brain/flyApartTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyApart-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 26 (committed at 85d3fb9b8, before this file existed).
//
// THE LONE TURN FRAME TAKEN APART. 25.3: a turn frame sent alone takes 3.40 ms on the rig, its two passes 0.45 on the card, an empty submit 0.30, a 16-byte read-back 0.60. Seven lone trips, each submitted and
// awaited ALONE, built from flyPageGather.encodeParts (2n's page: the cube captured once, the turning flight's poses), and an eighth read on the CARD's clock:
//   (A) the whole frame from parts: pose write, panorama, gather, copy, map.   (B) (A) without the pose write.   (C) the pose and the two passes, the done signal.
//   (P) the pose and the panorama alone, done.   (G) the gather alone, done.   (K) the 18 KB copy alone, map.   (W) the pose write and an empty submit, done.
//   (L) THE CARD'S GAP: an empty compute pass stamped and submitted alone, then (A) stamped at once behind it; per rep the start gap (panorama begin - empty end) and the inter-pass gap (gather begin - panorama
//       end), from flyPassClock.readStamps.
// Correctness, untimed: (A)'s words against frame()'s for the same pose; (L)'s stamps in order. Pure: no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { tailSummary } from "./flyRingTiming.mjs";

/** Register 26's configuration. */
export const APART_REGISTERED = Object.freeze({ size: 256, reps: 40, warmup: 3, frames: 6, yawDeg: 90, ring: 2 });
/** The thresholds of register 26. */
export const APART_THRESHOLDS = Object.freeze({ noWriteOverA: 0.8, noCopyOverA: 0.8, copyMs: 1.0, passOverA: 0.5, startGapMs: 1.5, writeMs: 0.6 });
/** The lone trips, in the order they are timed, and what each ends on. */
export const APART_WAYS = Object.freeze(["A", "B", "C", "P", "G", "K", "W"]);
export const ENDS_ON = Object.freeze({ A: "map", B: "map", C: "done", P: "done", G: "done", K: "map", W: "done" });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/**
 * The handle, from INJECTED pieces: gpu (the raw GPUDevice), gather (flyPageGather BUILT ON clock.device, with encodeParts), clock (flyPassClock on gpu, with readStamps), turn (flyTurnTiming's handle: its
 * capture), flight (the turning flight: the poses), now(), U, M. Returns { F, capture(), way(w, k) -> ms, lead(k) -> { startGap, interGap, ordered }, fullWords(k), frameWords(k), destroy() }.
 */
export function makeApartHandle(env) {
    const { gpu, gather, clock, turn, flight, now = () => performance.now(), U = globalThis.GPUBufferUsage, M = globalThis.GPUMapMode } = env;
    if (!gpu || !gpu.queue || typeof gpu.queue.onSubmittedWorkDone !== "function") throw new Error("makeApartHandle: gpu needs a queue with onSubmittedWorkDone");
    if (!gather || typeof gather.encodeParts !== "function") throw new Error("makeApartHandle: gather needs encodeParts (flyPageGather, register 26)");
    if (!clock || !clock.supported || typeof clock.readStamps !== "function") throw new Error("makeApartHandle: the clock needs timestamp-query and readStamps -- (L) cannot be read");
    if (!turn || typeof turn.capture !== "function") throw new Error("makeApartHandle: turn is flyTurnTiming's handle (its capture)");
    if (!flight || !flight.length) throw new Error("makeApartHandle: a flight of at least one frame");
    const F = flight.length, bytes = 4 * gather.outWords;
    let stage = null;
    const staging = () => stage || (stage = gpu.createBuffer({ size: bytes, usage: U.COPY_DST | U.MAP_READ }));
    const pose = (k) => { if (!Number.isInteger(k) || k < 0 || k >= F) throw new Error("makeApartHandle: frame " + k + " -- 0 to " + (F - 1)); return flight[k].P; };
    const enc = () => clock.device.createCommandEncoder();
    const submitParts = (parts) => { const e = enc(); gather.encodeParts(e, parts); gpu.queue.submit([e.finish()]); };
    const viaMap = async (a) => { const st = staging(); await st.mapAsync(M.READ); const t = now() - a; st.unmap(); return t; };
    const viaDone = async (a) => { await gpu.queue.onSubmittedWorkDone(); return now() - a; };
    const ways = {
        A: async (k) => { const P = pose(k), a = now(); gather.setPose(P); submitParts({ copyTo: staging() }); return viaMap(a); },
        B: async (k) => { pose(k); const a = now(); submitParts({ copyTo: staging() }); return viaMap(a); },
        C: async (k) => { const P = pose(k), a = now(); gather.setPose(P); submitParts({}); return viaDone(a); },
        P: async (k) => { const P = pose(k), a = now(); gather.setPose(P); submitParts({ gather: false }); return viaDone(a); },
        G: async (k) => { pose(k); const a = now(); submitParts({ pano: false }); return viaDone(a); },
        K: async (k) => { pose(k); const a = now(); submitParts({ pano: false, gather: false, copyTo: staging() }); return viaMap(a); },
        W: async (k) => { const P = pose(k), a = now(); gather.setPose(P); gpu.queue.submit([]); return viaDone(a); },
    };
    return {
        F,
        capture: () => turn.capture(0),
        async way(w, k) { if (!ways[w]) throw new Error("makeApartHandle: way " + w + " -- one of " + APART_WAYS.join(", ")); return ways[w](k); },
        /** (L): the empty pass stamped and submitted alone, then (A) stamped at once behind it; { startGap, interGap, ordered } from the card's stamps (ms). */
        async lead(k) {
            const P = pose(k);
            clock.labels(["lead", "pano", "gather"]); clock.on();
            try {
                const e1 = enc(); e1.beginComputePass().end(); gpu.queue.submit([e1.finish()]);
                gather.setPose(P); submitParts({ copyTo: staging() });
            } finally { clock.off(); }
            const st = staging(); await st.mapAsync(M.READ); st.unmap();
            const s = await clock.readStamps(), at = (l) => s.find((x) => x.label === l) || { begin: NaN, end: NaN };
            const L = at("lead"), Pn = at("pano"), G = at("gather"), seq = [L.end, Pn.begin, Pn.end, G.begin, G.end];
            return { startGap: Pn.begin - L.end, interGap: G.begin - Pn.end, ordered: s.length === 3 && seq.every((x, i) => Number.isFinite(x) && (i === 0 || x >= seq[i - 1])) };
        },
        /** (A)'s words for frame k, the output put back to the sentinel first (so only this frame can make it right). */
        async fullWords(k) { gather.resetOut(); await ways.A(k); const st = staging(); await st.mapAsync(M.READ); const w = new Float32Array(st.getMappedRange().slice(0)); st.unmap(); return w; },
        /** frame()'s words for frame k's pose, the output put back to the sentinel first. */
        async frameWords(k) { gather.resetOut(); gather.setPose(pose(k)); return gather.frame(); },
        destroy() { try { if (stage) stage.destroy(); } catch (e) { /* gone */ } stage = null; },
    };
}

/**
 * The whole measurement: the cube captured; (A) against frame() per flight frame; then each way in APART_WAYS order and (L), each `warmup` untimed then `reps` timed, alone; frame i mod F.
 * Returns { reps, warmup, frames, sameAsFrame, ordered (every timed (L) rep's stamps in order), ways: { A..W: tailSummary }, startGap, interGap (tailSummary) }.
 */
export async function runApart(h, { reps = APART_REGISTERED.reps, warmup = APART_REGISTERED.warmup } = {}) {
    checkRun("runApart", reps, warmup);
    await h.capture();
    const sameAsFrame = []; for (let k = 0; k < h.F; k++) { const a = Float32Array.from(await h.fullWords(k)), b = Float32Array.from(await h.frameWords(k)); sameAsFrame.push(same(a, b)); }
    const ways = {};
    for (const w of APART_WAYS) { const t = []; for (let i = 0; i < warmup + reps; i++) { const ms = await h.way(w, i % h.F); if (i >= warmup) t.push(ms); } ways[w] = tailSummary(t); }
    const L = []; for (let i = 0; i < warmup + reps; i++) { const x = await h.lead(i % h.F); if (i >= warmup) L.push(x); }
    return { reps, warmup, frames: h.F, sameAsFrame, ordered: L.every((x) => x.ordered === true), ways, startGap: tailSummary(L.map((x) => x.startGap)), interGap: tailSummary(L.map((x) => x.interGap)) };
}

// ---- the forecasts of register 26 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 26: Q1 on any device, Q2 to Q7 on hardware (r.software false). Q8 is the gate's. */
export function forecastRows(r) {
    const th = APART_THRESHOLDS, soft = r.software !== false, rows = [], S = r.sameAsFrame || [], m = (w) => (r.ways[w] ? r.ways[w].median : NaN);
    rows.push({ id: "Q1", text: "(A)'s words equal frame()'s; every (L) rep's stamps in order", held: S.length > 0 && S.every((x) => x === true) && r.ordered === true, detail: `words ${S.map((x) => (x ? "same" : "DIFFER")).join(",")}; stamps in order: ${r.ordered}` });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("Q2", `(B)'s median >= ${th.noWriteOverA} x (A)'s`, () => ({ held: m("B") >= th.noWriteOverA * m("A"), detail: `${f(m("B"))} against ${f(m("A"))} ms, ratio ${(m("B") / m("A")).toFixed(3)}` }));
    hw("Q3", `(C)'s median >= ${th.noCopyOverA} x (A)'s`, () => ({ held: m("C") >= th.noCopyOverA * m("A"), detail: `${f(m("C"))} against ${f(m("A"))} ms, ratio ${(m("C") / m("A")).toFixed(3)}` }));
    hw("Q4", `(K)'s median <= ${th.copyMs} ms`, () => ({ held: m("K") <= th.copyMs, detail: `${f(m("K"))} ms` }));
    hw("Q5", `(P)'s and (G)'s medians each >= ${th.passOverA} x (A)'s`, () => ({ held: m("P") >= th.passOverA * m("A") && m("G") >= th.passOverA * m("A"), detail: `P ${f(m("P"))}, G ${f(m("G"))} against A ${f(m("A"))} ms` }));
    hw("Q6", `(L)'s start-gap median >= ${th.startGapMs} ms`, () => ({ held: r.startGap.median >= th.startGapMs, detail: `${f(r.startGap.median)} ms (the inter-pass gap ${f(r.interGap.median)})` }));
    hw("Q7", `(W)'s median <= ${th.writeMs} ms`, () => ({ held: m("W") <= th.writeMs, detail: `${f(m("W"))} ms` }));
    return rows;
}

const NAMES = Object.freeze({ A: "(A) THE WHOLE FRAME (write, pano, gather, copy; map)", B: "(B) NO POSE WRITE (pano, gather, copy; map)", C: "(C) NO COPY (write, pano, gather; done)", P: "(P) THE PANORAMA ALONE (write, pano; done)", G: "(G) THE GATHER ALONE (gather; done)", K: "(K) THE COPY ALONE (18 KB; map)", W: "(W) THE WRITE ALONE (write, empty submit; done)" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], line = (name, s) => `  ----  ${name}: median ${f(s.median)}, 90th percentile ${f(s.p90)} (min ${f(s.min)}, max ${f(s.max)}) ms`;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; each trip submitted and awaited alone; ${r.warmup} warm-up and ${r.reps} timed each; the turning flight of ${r.frames}`);
    for (const w of APART_WAYS) L.push(line(NAMES[w], r.ways[w]));
    L.push(line("(L) THE CARD'S START GAP (pano begin - the empty pass's end, card clock)", r.startGap));
    L.push(line("(L) THE CARD'S INTER-PASS GAP (gather begin - pano end, card clock)", r.interGap));
    L.push(`  ----  (A) against frame(), word for word: ${r.sameAsFrame.map((x, k) => `frame ${k} ${x ? "the same" : "DIFFERS"}`).join("; ")}; (L)'s stamps in order in every rep: ${r.ordered}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
