// WebGLEngine/brain/flyChainFast.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyChainFast-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 49 (committed at 001e985c8, before this file existed).
//
// THE CHAIN WITH THE FAST MODEL. brain/flyChain.mjs runs the chain (the card's frame, the bridge, the connectome model) with a model factory it takes from `env.pieces.createModel`; brain/flyModelFast.mjs's
// createFastModel is bit-equal to the reference and 2.4 to 2.9 times faster (register 48). This file runs the registered chain THREE times on one frame module in one page -- REFERENCE (R1), FAST (F), REFERENCE
// again (R3) -- so the fast model's cost and the rig's drift between runs are read in the same page, and compares the three: the card's values, every flight's N_act series, spikes and reading (equal, exact),
// the paired links, and the rows F1 to F14 of register 49 (F15 is the gate's own clock). The result mirrors flyChain.runChain's for the FAST run (so tools/ship/flyChain.gradeOnNode takes it unchanged), with the
// two reference runs under `ref` and the comparisons under `vs`.
// No node import, no device, no DOM and no clock of its own: a page loads it from the engine's origin; a gate drives it with scripted pieces. NOTHING HERE ASSERTS ON TIME; the rows say HELD, MISSED or NOT READ.
"use strict";
import * as C from "./flyChain.mjs";
import * as FM from "./flyModelFast.mjs";

/** Register 49's configuration: the three runs, in this order, on one frame module. */
export const FASTCHAIN_REGISTERED = Object.freeze({ runs: Object.freeze(["R1", "F", "R3"]), passes: Object.freeze(["lone", "pipe"]) });
/** What register 47.6 read on the rig (the reference chain): the lone medians (F13), and the readings of LOOM in both variants (F3). */
export const REF47 = Object.freeze({
    loneMedian: Object.freeze({ mosaic: 3.8, smooth: 5.1 }),
    loom: Object.freeze({ mosaic: Object.freeze({ spikes: 90, firstFrame: 152, nActMax: 10 }), smooth: Object.freeze({ spikes: 90, firstFrame: 150, nActMax: 11 }) }),
});
/** The bounds of register 49's forecasts. Not moved after a read. */
export const FASTCHAIN_THRESHOLDS = Object.freeze({
    step: Object.freeze([0.45, 1.0]), ratio: 2.0,
    chainMosaic: Object.freeze([2.0, 3.2]), chainSmooth: Object.freeze([3.2, 4.6]), gain: 1.0, p90: 5.5, max: 9.0,
    pipeGain: 0.7, cardBound: 1.5, reproduce: 0.25, drift: 0.15, gateSeconds: 150,
});
/** Float noise on decimal clocks: 3.8 - 2.8 is 0.9999999999999996, and the register's bound is "at least 1.0". */
const EPS = 1e-9;
const ge = (a, b) => Number.isFinite(a) && a >= b - EPS;
const le = (a, b) => Number.isFinite(a) && a <= b + EPS;
const inRange = (x, [lo, hi]) => ge(x, lo) && le(x, hi);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
const VS = C.CHAIN_REGISTERED.variants, KS = C.CHAIN_REGISTERED.stimuli;

/** The page's flights as chain.compareValues reads them: { kind: { values } }. */
export const asFlights = (values, order = KS) => Object.fromEntries(order.map((k) => [k, { values: values && values[k] }]));

/**
 * Do two chain runs give the same readings? Every variant, both passes (lone, pipelined) and every flight: N_act, spikes and the reading equal, exact (JSON text). A flight missing from either run counts as differing.
 * { equal, compared, bad: ["mosaic-lone-loom", ...] }.
 */
export function compareRuns(a, b, variants = VS, order = KS) {
    const bad = []; let compared = 0;
    for (const v of variants) for (const pass of FASTCHAIN_REGISTERED.passes) for (const k of order) {
        compared++;
        const x = a && a.variants && a.variants[v] && a.variants[v][pass] && a.variants[v][pass].flights && a.variants[v][pass].flights[k];
        const y = b && b.variants && b.variants[v] && b.variants[v][pass] && b.variants[v][pass].flights && b.variants[v][pass].flights[k];
        if (!x || !y || !eq(x.nAct, y.nAct) || !eq(x.spikes, y.spikes) || !eq(x.read, y.read)) bad.push(`${v}-${pass}-${k}`);
    }
    return { equal: bad.length === 0, compared, bad };
}

/** A chain run without its cell values and builds: what the page keeps of a reference run. */
const strip = (r) => ({ n: r.n, frames: r.frames, variants: r.variants, pooled: r.pooled, same: r.same, live: r.live });

/**
 * The three runs: R1 (the reference model), F (the fast model), R3 (the reference again), each flyChain.runChain on the same environment but its model factory. env is runChain's, plus
 * `chain` (default C.runChain), `refPieces` and `fastPieces` (default {} and { createModel: createFastModel }), laid over env.pieces. Returns F's result (what runChain returns, `values` included, `builds` too) with
 * `ref: { R1, R3 }` (their results, without values), `vs`: { nAct: { R1, R3 } (compareRuns of F against each), values: { R1, R3 } (compareValues of F's against each), refs: compareRuns(R1, R3) } and `models`: { R1, F, R3 }, the name of the model factory
 * each run used ("reference" when the chain's own default ran).
 */
export async function runTriple(env) {
    if (!env || typeof env !== "object") throw new Error("runTriple: an environment, runChain's { frame, flights, maps, units }");
    const { chain = C.runChain, refPieces = {}, fastPieces = { createModel: FM.createFastModel }, pieces = {}, ...rest } = env;
    if (typeof chain !== "function") throw new Error("runTriple: chain -- a function, runChain's");
    const as = { R1: refPieces, F: fastPieces, R3: refPieces }, out = {}, models = {};
    for (const name of FASTCHAIN_REGISTERED.runs) {
        const used = { ...pieces, ...as[name] };
        models[name] = typeof used.createModel === "function" ? used.createModel.name : "reference";   // what ran: the factory's name, or "reference" when the chain's own default did
        out[name] = await chain({ ...rest, pieces: used });
    }
    const { F, R1, R3 } = out, fv = asFlights(F.values);
    const vs = {
        nAct: { R1: compareRuns(F, R1), R3: compareRuns(F, R3) },
        values: { R1: C.compareValues(fv, asFlights(R1.values)), R3: C.compareValues(fv, asFlights(R3.values)) },
        refs: compareRuns(R1, R3),
    };
    return { ...F, ref: { R1: strip(R1), R3: strip(R3) }, vs, models };
}

/**
 * The paired links of a triple: per variant the lone links' medians (gpu, bridge, step, whole) and the pipelined step median, as { r1, r3, ref (their mean), fast }, and the pooled step median the same.
 * `ratio` is the reference step's over the fast one's (NaN when the fast median is not above 0, which a clock coarser than the step would give).
 */
export function pairedOf(page) {
    const R1 = page.ref.R1, R3 = page.ref.R3, mean = (a, b) => (a + b) / 2, out = {};
    const tri = (r1, r3, fast) => ({ r1, r3, ref: mean(r1, r3), fast });
    for (const v of VS) {
        const L = (run) => run.variants[v].lone.links, S = (run) => run.variants[v].pipe.steps;
        out[v] = { lone: Object.fromEntries(C.CHAIN_LINKS.map((l) => [l, tri(L(R1)[l].median, L(R3)[l].median, L(page)[l].median)])), pipe: tri(S(R1).median, S(R3).median, S(page).median) };
    }
    out.step = tri(R1.pooled.step.median, R3.pooled.step.median, page.pooled.step.median);
    out.step.ratio = out.step.fast > 0 ? out.step.ref / out.step.fast : NaN;
    return out;
}

// ---- the forecasts of register 49 -----------------------------------------------------------------------------------------------------------------------------

/**
 * The rows of register 49. r = { software, page: runTriple's result, key: { v: { kind: read } }, err, rerun: { equal } }. F1 to F4 on any device, F5 to F14 on hardware (r.software false) only.
 * F15 is the gate's own clock (gateRow).
 */
export function forecastRows(r) {
    const th = FASTCHAIN_THRESHOLDS, rows = [], soft = r.software !== false, P = r.page || {};
    const has = !!(P.variants && P.ref && P.ref.R1 && P.ref.R3 && P.vs && VS.every((v) => P.variants[v] && P.variants[v].lone && P.variants[v].pipe && P.ref.R1.variants[v] && P.ref.R3.variants[v]));
    const rd = (v, kind) => (P.variants && P.variants[v] && P.variants[v].lone && P.variants[v].lone.flights[kind] && P.variants[v].lone.flights[kind].read) || null;
    const nA = (id) => (has && P.vs.nAct && P.vs.nAct[id]) || { equal: false, compared: 0, bad: ["no comparison"] };
    rows.push({ id: "F1", text: "in the page, the fast run's N_act series, spikes and reading equal R1's and R3's, in all six flights x both variants, lone and pipelined", held: has && nA("R1").equal === true && nA("R3").equal === true,
        detail: has ? `against R1 ${nA("R1").compared - nA("R1").bad.length} of ${nA("R1").compared} equal${nA("R1").bad.length ? " (differ: " + nA("R1").bad.slice(0, 4).join(", ") + ")" : ""}; against R3 ${nA("R3").compared - nA("R3").bad.length} of ${nA("R3").compared}${nA("R3").bad.length ? " (differ: " + nA("R3").bad.slice(0, 4).join(", ") + ")" : ""}` : "no comparison" });
    rows.push({ id: "F2", text: "the node's re-run of the fast page's cell values through the reference model equals the fast page's N_act, spikes and reading in all six flight-variant pairs", held: !!(r.rerun && r.rerun.equal === true),
        detail: r.rerun ? (r.rerun.equal ? "equal" : "differ: " + (r.rerun.bad || []).join(", ")) : "no re-run" });
    const expect = (v, kind) => { const a = rd(v, kind); const e = REF47.loom[v]; if (kind !== "loom") return !!a && a.spikes === 0; return !!a && a.spikes === e.spikes && a.firstFrame === e.firstFrame && a.nActMax === e.nActMax; };
    rows.push({ id: "F3", text: "the six flights give the registered verdicts and 47.6's numbers: LOOM fires (90 spikes; first frame 152 mosaic, 150 smooth; N_act peak 10 and 11), RECEDE and PASS are silent", held: has && VS.every((v) => KS.every((k) => expect(v, k))),
        detail: VS.map((v) => `${v}: loom ${rd(v, "loom") ? `${rd(v, "loom").spikes} spikes, first ${rd(v, "loom").firstFrame}, peak ${rd(v, "loom").nActMax}` : "-"}; recede ${rd(v, "recede") ? rd(v, "recede").spikes : "-"}, pass ${rd(v, "pass") ? rd(v, "pass").spikes : "-"}`).join("; ") });
    const vl = (id) => (has && P.vs.values && P.vs.values[id]) || null;
    rows.push({ id: "F4", text: "the card's cell values in the fast run equal R1's, bit for bit, over all frames", held: !!(vl("R1") && vl("R1").equal === true), detail: vl("R1") ? `${vl("R1").bad} of ${vl("R1").frames} frames differ (against R3: ${vl("R3") ? vl("R3").bad : "-"})` : "no comparison" });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const PR = has ? pairedOf(P) : null, LF = (v) => P.variants[v].lone.links, SF = (v) => P.variants[v].pipe.steps;
    hw("F5", `the fast step's median, pooled over the two lone passes in the page, is ${th.step[0]} to ${th.step[1]} ms`, () => ({ held: has && inRange(P.pooled.step.median, th.step), detail: has ? `${f3(P.pooled.step.median)} ms (min ${f3(P.pooled.step.min)}, max ${f(P.pooled.step.max)})` : "no pass" }));
    hw("F6", `the paired step ratio (the reference runs' pooled step median over the fast run's) is at least ${th.ratio}`, () => ({ held: has && ge(PR.step.ratio, th.ratio), detail: has ? `${f(PR.step.ratio)} x (reference ${f3(PR.step.ref)} ms from ${f3(PR.step.r1)} and ${f3(PR.step.r3)}, fast ${f3(PR.step.fast)} ms)` : "no pass" }));
    hw("F7", `the fast lone chain's median is ${th.chainMosaic[0]} to ${th.chainMosaic[1]} ms (mosaic) and ${th.chainSmooth[0]} to ${th.chainSmooth[1]} ms (smooth)`, () => ({ held: has && inRange(LF("mosaic").whole.median, th.chainMosaic) && inRange(LF("smooth").whole.median, th.chainSmooth),
        detail: has ? `mosaic ${f(LF("mosaic").whole.median)}, smooth ${f(LF("smooth").whole.median)} ms` : "no pass" }));
    hw("F8", `the fast lone chain's median is at least ${th.gain} ms below the paired reference's, in both variants`, () => ({ held: has && VS.every((v) => ge(PR[v].lone.whole.ref - PR[v].lone.whole.fast, th.gain)),
        detail: has ? VS.map((v) => `${v}: ${f(PR[v].lone.whole.fast)} against ${f(PR[v].lone.whole.ref)} (R1 ${f(PR[v].lone.whole.r1)}, R3 ${f(PR[v].lone.whole.r3)})`).join("; ") + " ms" : "no pass" }));
    hw("F9", `the fast lone chain's p90 is at most ${th.p90} ms and its maximum at most ${th.max} ms, in both variants`, () => ({ held: has && VS.every((v) => le(LF(v).whole.p90, th.p90) && le(LF(v).whole.max, th.max)),
        detail: has ? VS.map((v) => `${v} p90 ${f(LF(v).whole.p90)}, max ${f(LF(v).whole.max)}`).join("; ") + " ms" : "no pass" }));
    hw("F10", "the card's lone trip is the largest single link of the fast lone chain, by median, in both variants", () => ({ held: has && VS.every((v) => LF(v).gpu.median > LF(v).bridge.median && LF(v).gpu.median > LF(v).step.median),
        detail: has ? VS.map((v) => `${v}: gpu ${f(LF(v).gpu.median)}, bridge ${f(LF(v).bridge.median)}, step ${f(LF(v).step.median)}`).join("; ") + " ms" : "no pass" }));
    hw("F11", `the fast pipelined chain's median is at least ${th.pipeGain} ms below the paired reference's pipelined median, in both variants`, () => ({ held: has && VS.every((v) => ge(PR[v].pipe.ref - PR[v].pipe.fast, th.pipeGain)),
        detail: has ? VS.map((v) => `${v}: ${f(PR[v].pipe.fast)} against ${f(PR[v].pipe.ref)} (R1 ${f(PR[v].pipe.r1)}, R3 ${f(PR[v].pipe.r3)})`).join("; ") + " ms" : "no pass" }));
    hw("F12", `the fast pipelined MOSAIC chain's median is at most ${th.cardBound} ms (the chain is card-bound)`, () => ({ held: has && le(SF("mosaic").median, th.cardBound), detail: has ? `${f(SF("mosaic").median)} ms (smooth ${f(SF("smooth").median)})` : "no pass" }));
    const near = (x, ref) => Number.isFinite(x) && Math.abs(x - ref) / ref <= th.reproduce + EPS;
    hw("F13", `the reference runs reproduce 47.6: their lone chain medians are within ${th.reproduce * 100} percent of ${REF47.loneMedian.mosaic} ms (mosaic) and ${REF47.loneMedian.smooth} ms (smooth)`,
        () => ({ held: has && VS.every((v) => near(PR[v].lone.whole.r1, REF47.loneMedian[v]) && near(PR[v].lone.whole.r3, REF47.loneMedian[v])), detail: has ? VS.map((v) => `${v}: R1 ${f(PR[v].lone.whole.r1)}, R3 ${f(PR[v].lone.whole.r3)}`).join("; ") + " ms" : "no pass" }));
    const apart = (a, b) => Math.abs(a - b) / ((a + b) / 2);
    hw("F14", `the two reference runs agree: R1's and R3's lone chain medians are within ${th.drift * 100} percent of each other (of their mean), in both variants`,
        () => ({ held: has && VS.every((v) => le(apart(PR[v].lone.whole.r1, PR[v].lone.whole.r3), th.drift)), detail: has ? VS.map((v) => `${v}: ${f(PR[v].lone.whole.r1)} and ${f(PR[v].lone.whole.r3)} (${f(apart(PR[v].lone.whole.r1, PR[v].lone.whole.r3) * 100)} percent)`).join("; ") : "no pass" }));
    return rows;
}
/** Row F15, the gate's own clock: read by the gate, printed by it, never by the command. */
export const gateRow = (seconds) => ({ id: "F15", text: `the gate runs in ${FASTCHAIN_THRESHOLDS.gateSeconds} s or less here`, held: Number.isFinite(seconds) && seconds <= FASTCHAIN_THRESHOLDS.gateSeconds, detail: `${f(seconds)} s` });

/** The report as lines. Pure. r = { adapter, software, hardwareAsked, hear, size, page, key, err, rerun }. */
export function formatReport(r) {
    const L = [], P = r.page, has = !!(P && P.ref && P.ref.R1 && P.ref.R3 && P.vs);
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); cube ${r.size}; ${P.n} cells; hearing ${r.hear ? "on" : "off"}; flights ${KS.map((k) => `${k} ${P.frames[k]}`).join(", ")} frames; the chain run three times in one page: R1 (reference), F (fast), R3 (reference)`);
    if (P.models) L.push(`  ----  the model each run used: ${FASTCHAIN_REGISTERED.runs.map((k) => `${k} ${P.models[k]}`).join(", ")}`);
    if (P.builds) L.push(`  ----  built once: ${Object.entries(P.builds).map(([k, x]) => `${k} ${f(x)} ms`).join(", ")}`);
    if (has) {
        const PR = pairedOf(P), T = (x) => `${f3(x.fast)} | ${f3(x.r1)} | ${f3(x.r3)}`;
        for (const v of VS) {
            const lk = PR[v].lone, fl = P.variants[v].lone.links;
            L.push(`  ----  ${v.toUpperCase()} LONE medians, ms (fast | R1 | R3): gpu ${T(lk.gpu)}, bridge ${T(lk.bridge)}, step ${T(lk.step)}; the frame ${T(lk.whole)}; fast frame p90 ${f(fl.whole.p90)}, max ${f(fl.whole.max)} over ${fl.whole.n} frames`);
            L.push(`  ----  ${v.toUpperCase()} PIPELINED step median, ms (fast | R1 | R3): ${T(PR[v].pipe)}; wall a frame by flight: fast ${P.variants[v].pipe.wall.map(f).join(", ")}; R1 ${P.ref.R1.variants[v].pipe.wall.map(f).join(", ")}; R3 ${P.ref.R3.variants[v].pipe.wall.map(f).join(", ")}`);
        }
        L.push(`  ----  the model's step pooled over both lone passes, ms (fast | R1 | R3): ${T(PR.step)}; paired ratio ${f(PR.step.ratio)} x`);
    }
    for (const v of VS) for (const q of KS) {
        const a = P.variants[v].lone.flights[q].read, b = r.key && r.key[v] && r.key[v][q];
        L.push(`  ----  ${v} ${q}: fast chain ${a.spikes} spikes, first frame ${a.firstFrame === null ? "none" : a.firstFrame} (${a.firstTheta === null ? "-" : f(a.firstTheta)} degrees), N_act peak ${a.nActMax} at ${a.nActMaxFrame}; key path ${b ? `${b.spikes} spikes, first frame ${b.firstFrame === null ? "none" : b.firstFrame}, N_act peak ${b.nActMax}` : "not read"}`);
    }
    if (has) {
        const n1 = P.vs.nAct.R1, n3 = P.vs.nAct.R3, v1 = P.vs.values.R1, v3 = P.vs.values.R3;
        L.push(`  ----  the fast run's readings against R1: ${n1.compared - n1.bad.length} of ${n1.compared} equal${n1.bad.length ? " (DIFFER " + n1.bad.join(", ") + ")" : ""}; against R3: ${n3.compared - n3.bad.length} of ${n3.compared} equal${n3.bad.length ? " (DIFFER " + n3.bad.join(", ") + ")" : ""}; R1 against R3: ${P.vs.refs.compared - P.vs.refs.bad.length} of ${P.vs.refs.compared} equal`);
        L.push(`  ----  the fast run's card values against R1's: ${v1.bad} of ${v1.frames} frames differ; against R3's: ${v3.bad} of ${v3.frames}; pipelined against lone in the fast run: mosaic ${P.same.pipeMosaic.bad}, smooth ${P.same.pipeSmooth.bad} frames differ`);
    }
    if (r.err) L.push(`  ----  the card's values against the key's (percent of full scale): median ${f3(r.err.median)}, p95 ${f3(r.err.p95)}, max ${f3(r.err.max)}, over ${r.err.n} values`);
    L.push(`  ----  the node's re-run of the fast page's values through the reference model: ${r.rerun ? (r.rerun.equal ? "equal" : "DIFFER " + (r.rerun.bad || []).join(", ")) : "not made"}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The registered experiment this module holds: brain/FLY_ENGINE_VIEW_WIP.md section 49, committed at 001e985c8 before this file existed, and its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 49, registeredAt: "001e985c8", forecasts: Object.freeze(Array.from({ length: 15 }, (_, i) => "F" + (i + 1))) });
