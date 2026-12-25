// WebGLEngine/tools/ship/headToHead180.mjs -- Round H180 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// H136'S GAP ON DRAPE: DOES THE LAB'S OWN STEP WOBBLE AS MUCH THERE? H136 paired the resident step (R) with the lab's per-iteration path (W')
// and found them 2.37e-4 m apart at step 70. Here the paired run is taken again, and at every step over the bar W' is taken again from the
// same start with a nanometre's nudge, and with other rounding (float64 DAT, float64 network). The worst step is followed iteration by iteration.
// Opens no device: the command (headToHead180Cmd.mjs) hands the arms in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const STEPS = 150, TOL = 5e-6, NUDGE = 1e-9, TRIES = 16, CONTROL_TRIES = 8, EVERY = 5, MOST_OVER = 10, MIN_CONTROLS = 15, CALM = 0.9;
export const H136 = Object.freeze({ step: 70, gap: 2.3704001926463936e-4, within: 0.1 }), SIZE = 0.5, ALIGNED = 0.9, JUMP = 10, FLOOR = 1e-8;
export const ARITHMETIC = Object.freeze({ D64: { dat64: true }, N64: { net64: true }, DN64: { dat64: true, net64: true } });

/** The two paths of H136 on a sheet. arms: { network, network64 (input, pinned, graph) -> Promise, dat, resident }. */
export function pathsOf(S, arms) {
    const sim = arms.resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact });
    return {
        pins: new Set(S.sc.pins), iterations: S.iterations, onPins: (x, n) => H35.pinsOn(S, x, n), close: () => sim.destroy(),
        // variant: { dat64, net64 }; watch(k, positions, { detections, fractions }) with the prepared start (k = 0) and after every iteration
        async W(s, n, variant = {}, watch = null) {
            let detections = 0, fractions = null, begun = false;
            const net = variant.net64 ? arms.network64 : arms.network, tell = (k, x) => { watch(k, Float64Array.from(x), { detections, fractions }); detections = 0; fractions = null; };
            const first = (input, p, g) => { if (!begun) { begun = true; tell(0, input.positions); } return net(input, p, g); };
            const dat = variant.dat64 ? null : arms.dat, contact = watch ? { ...S.contact, detect: (x) => { detections++; return S.contact.detect(x); } } : S.contact;
            const seen = watch && dat ? { fractions: async (...a) => (fractions = await dat.fractions(...a)) } : dat;
            await stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: watch ? first : net, gradient: LAB_GRADIENT, selfContact: contact, dat: seen,
                ...(watch ? { trace: (k, x) => tell(k + 1, x) } : {}) });
        },
        async R(s, n, iterations = S.iterations) { sim.load(s); const h = sim.stats.halts; await sim.step(s, H35.ctxAt(S, s.positions, n), { iterations }); return sim.stats.halts - h; },
    };
}
/** Every free coordinate moved by at most NUDGE; the draw depends on the step and the try. */
export function nudged(state, pins, step, k) {
    const s = H35.cloneState(state); let r = (1000003 * (step + 1) + 7919 * (k + 1)) >>> 0;
    for (let i = 0; i < s.positions.length; i++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; if (!pins.has(Math.floor(i / 3))) s.positions[i] += 2 * NUDGE * (r / 4294967296 - 0.5); }
    return s;
}
/** The cosine between (a - base) and (b - base); 0 if either is no move at all. */
export function cosine(a, b, base) {
    let ab = 0, aa = 0, bb = 0; for (let i = 0; i < base.length; i++) { const p = a[i] - base[i], q = b[i] - base[i]; ab += p * q; aa += p * p; bb += q * q; }
    return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}
/** The vertices furthest apart: [[vertex, distance], ...]. */
export function farthest(a, b, count = 5) {
    const m = []; for (let i = 0; i < a.length; i += 3) m.push([i / 3, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2])]);
    return m.sort((p, q) => q[1] - p[1]).slice(0, count);
}
/** W' again from a kept step's start: once untouched, then `tries` nudged, then the other arithmetic if asked. */
async function probe(P, keep, tries, arithmetic) {
    const again = H35.cloneState(keep.start); await P.W(again, keep.step);
    const list = [];
    for (let k = 0; k < tries; k++) { const s = nudged(keep.start, P.pins, keep.step, k); await P.W(s, keep.step); list.push(["nudge " + k, s.positions]); }
    if (arithmetic) for (const [id, v] of Object.entries(ARITHMETIC)) { const s = H35.cloneState(keep.start); await P.W(s, keep.step, v); list.push([id, s.positions]); }
    const probes = list.map(([id, x]) => ({ id, move: H35.maxDiff(x, keep.end), toR: H35.maxDiff(x, keep.other), cos: cosine(x, keep.other, keep.end), x })), most = probes.reduce((b, p) => (p.move > b.move ? p : b));
    return { step: keep.step, gap: keep.gap, exact: H35.maxDiff(again.positions, keep.end) === 0, nudge: Math.max(...probes.filter((p) => p.id.startsWith("nudge")).map((p) => p.move)), most: { id: most.id, move: most.move, cos: most.cos },
             nearestR: Math.min(...probes.map((p) => p.toR)), probes: probes.map(({ x, ...p }) => p), farR: farthest(keep.other, keep.end), farProbe: farthest(most.x, keep.end) };
}
/** The kept step followed iteration by iteration: k = 0 is the prepared start, k the candidate after k iterations. */
async function follow(P, keep, id) {
    const track = async (state, v) => { const at = []; await P.W(H35.cloneState(state), keep.step, v, (k, x, o) => { at[k] = { x, ...o }; }); return at; };
    const arith = ARITHMETIC[id], w = await track(keep.start, {}), q = await track(arith ? keep.start : nudged(keep.start, P.pins, keep.step, Number(id.split(" ")[1])), arith || {}), rows = [], top = farthest(keep.other, keep.end, 3).map(([v]) => v);
    let halts = 0;
    for (let k = 0; k < w.length; k++) {
        const r = H35.cloneState(keep.start), h = await P.R(r, keep.step, k), cut = (t) => (t.fractions ? top.map((v) => t.fractions[v]) : null);
        rows.push({ k, gap: H35.maxDiff(r.positions, w[k].x), probe: H35.maxDiff(q[k].x, w[k].x), at: farthest(r.positions, w[k].x, 1)[0][0], refreshW: w[k].detections, refreshProbe: q[k].detections, refreshR: h - halts, cutW: cut(w[k]), cutProbe: cut(q[k]) }); halts = h;
    }
    return { step: keep.step, probe: id, vertices: top, rows };
}
/** The paired run, the probes and the worst step followed. rest: the start state's positions. */
export async function readOn(P, rest, { steps = STEPS, say = () => {} } = {}) {
    const w = createState(Float64Array.from(rest), new Float64Array(rest.length)), gaps = [], pairs = []; let keep = [], mismatches = 0, finite = true, pins = true;
    for (let n = 0; n < steps; n++) {
        const start = H35.cloneState(w), r = H35.cloneState(w); await P.R(r, n); await P.W(w, n);
        const gap = H35.maxDiff(w.positions, r.positions), np = w.pairs ? w.pairs.vt.length + w.pairs.ee.length : 0, over = !(gap <= TOL);
        gaps.push(gap); pairs.push(np); if (H35.pairKey(w.pairs) !== H35.pairKey(r.pairs)) mismatches++;
        finite = finite && [w, r].every((s) => s.positions.every(Number.isFinite)); pins = pins && P.onPins(w.positions, n) && P.onPins(r.positions, n);
        if (over || (np > 0 && n % EVERY === 0)) keep.push({ step: n, gap, over, start, end: Float64Array.from(w.positions), other: Float64Array.from(r.positions) });
        if (n % 25 === 24) say(`${n + 1} paired steps, worst ${Math.max(...gaps).toExponential(2)} m`);
    }
    const over = keep.filter((k) => k.over).sort((a, b) => b.gap - a.gap), out = { steps: gaps.length, gaps, pairs, mismatches, finite, pins, over: over.length, overs: [], controls: [], trace: null };
    for (const k of over.slice(0, MOST_OVER)) { out.overs.push(await probe(P, k, TRIES, true)); say(`step ${k.step} probed`); }
    for (const k of keep.filter((q) => !q.over)) out.controls.push(await probe(P, k, CONTROL_TRIES, false));
    say(`${out.controls.length} controls probed`);
    if (over.length) out.trace = await follow(P, over[0], out.overs[0].most.id);
    return out;
}

export function checks(r) {
    const all = [...r.overs, ...r.controls];
    return [
        { id: 1, pass: r.steps === STEPS && r.finite === true && r.pins === true, what: `${r.steps} paired steps, finite ${r.finite}, on their pins ${r.pins}` },
        { id: 2, pass: r.mismatches === 0, what: `pair sets differ on ${r.mismatches} step(s)` },
        { id: 3, pass: all.length > 0 && all.every((p) => p.exact), what: `W' taken again untouched ends bit for bit where it did at ${all.filter((p) => p.exact).length} of ${all.length} steps` },
        { id: 4, pass: r.controls.length >= MIN_CONTROLS, what: `${r.controls.length} controls` },
    ];
}
/** The iteration whose gap grew the most over the one before (gaps under FLOOR counted as FLOOR): { k, times }. */
export const sharpest = (rows) => rows.slice(1).map((q, i) => ({ k: q.k, times: Math.max(q.gap, FLOOR) / Math.max(rows[i].gap, FLOOR) })).reduce((b, q) => (q.times > b.times ? q : b), { k: -1, times: 0 });
export function partsOf(r) {
    const worst = r.gaps.reduce((b, g, i) => (g > r.gaps[b] ? i : b), 0), top = r.overs[0] || null, calm = r.controls.filter((c) => c.nudge <= TOL).length;
    return { reproduced: worst === H136.step && Math.abs(r.gaps[worst] / H136.gap - 1) <= H136.within, worst, calm, any: !!top, touchy: !!top && r.overs.every((o) => o.nudge > TOL) && calm >= CALM * r.controls.length,
             reached: !!top && top.most.move >= SIZE * top.gap, same: !!top && Math.abs(top.most.cos) >= ALIGNED, jump: !!r.trace && sharpest(r.trace.rows).times >= JUMP };
}
export function verdictOf(r) {
    const p = partsOf(r), bad = checks(r).filter((c) => !c.pass).map((c) => c.id), rep = p.reproduced ? "REPRODUCED" : "NOT REPRODUCED";
    const t = p.any ? `${rep}; ${p.touchy ? "" : "NOT "}TOUCHY; SIZE ${p.reached ? "" : "NOT "}REACHED; ${p.same ? "SAME PLACE" : "ELSEWHERE"}; ${p.jump ? "JUMP" : "GROWTH"}: ${p.touchy && p.reached && p.same ? "" : "NOT "}EXPLAINED` : `${rep}; NOTHING OVER THE BAR`;
    return bad.length ? `NOT WEIGHED (${bad.join(", ")}; unweighed: ${t})` : t;
}
export function report(r) {
    const e = (v) => Number(v).toExponential(2), p = partsOf(r), far = (l) => l.slice(0, 3).map(([v, d]) => `${v}: ${e(d)}`).join(", "), mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
    return [`ADAPTER ${r.adapter}`, `paired: worst ${e(r.gaps[p.worst])} m at step ${p.worst} (H136: ${e(H136.gap)} at ${H136.step}); ${r.over} step(s) over ${TOL}; median gap in contact ${e(mid(r.gaps.filter((_, i) => r.pairs[i] > 0).concat(r.pairs.some((q) => q > 0) ? [] : [0])))}`,
        ...r.overs.map((o) => `step ${o.step}: gap ${e(o.gap)}; a nanometre moves W' by ${e(o.nudge)}; ${o.probes.filter((q) => q.id in ARITHMETIC).map((q) => `${q.id} ${e(q.move)}`).join(", ")}; most ${o.most.id} ${e(o.most.move)}, cosine ${o.most.cos.toFixed(3)}; nearest to R ${e(o.nearestR)}; R far at ${far(o.farR)}; probe far at ${far(o.farProbe)}`),
        ...(r.controls.length ? [`controls: ${p.calm} of ${r.controls.length} stay under ${TOL}; median move ${e(mid(r.controls.map((c) => c.nudge)))}, largest ${e(Math.max(...r.controls.map((c) => c.nudge)))}; median |cosine| ${mid(r.controls.map((c) => Math.abs(c.most.cos))).toFixed(3)}`] : []),
        ...(r.trace ? [`step ${r.trace.step} by iteration, R's gap / ${r.trace.probe}'s move (vertices ${r.trace.vertices.join(", ")})`, ...r.trace.rows.map((q) => `  ${q.k}: ${e(q.gap)} / ${e(q.probe)} at ${q.at}; snapshot refreshes W' ${q.refreshW}, R ${q.refreshR}, probe ${q.refreshProbe}; DAT leaves W' ${q.cutW ? q.cutW.map((f) => Number(f).toPrecision(6)).join(" ") : "-"}, probe ${q.cutProbe ? q.cutProbe.map((f) => Number(f).toPrecision(6)).join(" ") : "-"}`), `sharpest: iteration ${sharpest(r.trace.rows).k}, ${sharpest(r.trace.rows).times.toFixed(1)} x`] : []),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE: NOT THE ROUND)" : ""}`];
}
