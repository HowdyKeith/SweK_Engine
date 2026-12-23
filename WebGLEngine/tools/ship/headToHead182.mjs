// WebGLEngine/tools/ship/headToHead182.mjs -- Round H182 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// THE GPU CONTACT FORCE ON NEARLY PARALLEL EDGES. H180 found the device step's edge-edge closest point losing its digits there; clothPairsWgsl.mjs's
// edgeForm "cross" is the rewrite, "gram" the form H135 to H181 ran. A: 12 landings of a folded sheet, the force of both forms against float64 at
// the positions the lab's own step visits, and both device steps against the lab's step and its noise. B: the four sheets as the lab runs them.
// Opens no device: the command (headToHead182Cmd.mjs) hands the parts in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import * as H179 from "./headToHead179.mjs";
import { stepper } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { packPairs, pairConstants } from "../../physics/learned/clothPairsWgsl.mjs";
import { clothTerms, intersections } from "../../physics/xpbd/clothSelfContact.mjs";

export const FORMS = Object.freeze(["gram", "cross"]), GAP = 0.005, SPEEDS = Object.freeze([0.5, 1, 2, 4]), TURNS = Object.freeze([0, 1e-4, 3e-3]), LAND_STEPS = 3;
const FOLD_AT = 0.26;
export const FORCE_BAR = 1e-3, WEAK = 1e-2, OWN_NOISE = 10, MAX_BEYOND = 3, MIN_LANDED = 24, SLOWER = 1.05, TIMED = H179.TOUCHING;
export const LANDINGS = Object.freeze(TURNS.flatMap((turn) => SPEEDS.map((speed) => Object.freeze({ key: `${speed} m/s, ${turn} rad`, speed, turn }))));

/** DRAPE's sheet folded flat over itself at FOLD_AT along its length: the far half GAP above, turned about the vertical, falling. */
export function landing(S, { speed, turn }) {
    const n = S.model.n, x = Float64Array.from(S.sc.rest), v = new Float64Array(3 * n), span = (q) => { const w = Array.from({ length: n }, (_, i) => x[3 * i + q]); return [Math.min(...w), Math.max(...w)]; };
    const u = [0, 2].find((q) => span(q)[1] - span(q)[0] > 0.4), w = 2 - u, lo = span(u)[0], mid = (span(w)[0] + span(w)[1]) / 2, crease = lo + FOLD_AT, c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < n; i++) if (x[3 * i + u] > crease) {
        const p = crease - x[3 * i + u], q = x[3 * i + w] - mid;
        x[3 * i + u] = crease + c * p - s * q; x[3 * i + w] = mid + s * p + c * q; x[3 * i + 1] += GAP; v[3 * i + 1] = -speed;
    }
    return createState(x, v);
}
/** The contact force by vertex: float64 as the lab's path takes it, and each GPU form's pairs summed. Returns { top, noise, gram, cross, over }: the
 *  largest force, how far the float64 force moves when the free coordinates do by at most H179.NUDGE (the most of H179.NUDGES tries), each form's largest
 *  error, and in `over` the largest of each that counts: on a vertex where it is more than OWN_NOISE times that vertex's own share of the noise. */
export async function forceAt(S, checks_, x, cur, pairs, dt) {
    const { faces, edges, n } = S.model, pins = new Set(S.sc.pins), f64 = (at) => { const g = new Float64Array(3 * n); clothTerms(at, pairs, faces, edges, { dt, current: cur }, S.model.material, { cloth_contact: 0, cloth_friction: 0 }, g, LAB_GRADIENT); return g; };
    const ref = f64(x), { packed, list } = packPairs(x, cur, pairs, faces, edges), own = new Float64Array(n), out = { top: ref.reduce((m, g) => Math.max(m, Math.abs(g)), 0), over: {} };
    const most = (g, into) => { for (let i = 0; i < 3 * n; i++) { const v = Math.floor(i / 3); into[v] = Math.max(into[v], Math.abs(g[i] - ref[i])); } return into; };   // the largest change on each vertex
    let r = 12345; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296 - 0.5; };
    if (list.length) for (let k = 0; k < H179.NUDGES; k++) most(f64(x.map((c, i) => (pins.has(Math.floor(i / 3)) ? c : c + 2 * H179.NUDGE * rnd()))), own);
    out.noise = Math.max(...own);
    for (const f of FORMS) {
        const sum = new Float64Array(3 * n);
        if (list.length) { const g = await checks_[f](packed, list.length, pairConstants(dt, S.model.material), LAB_GRADIENT === "exact"); list.forEach(([, ...ids], p) => ids.forEach((v, c) => { for (let m = 0; m < 3; m++) sum[3 * v + m] += g[12 * p + 3 * c + m]; })); }
        const err = most(sum, new Float64Array(n)); out[f] = Math.max(...err);
        out.over[f] = err.reduce((m, d, v) => (d <= OWN_NOISE * own[v] ? m : Math.max(m, Number.isFinite(d) ? d : Infinity)), 0);
    }
    return out;
}
/** One landing: LT drives; at each step the force of both forms along LT's iterates, both device steps from LT's state, and LT's own nudged moves. */
export async function runLanding(L0, parts, { steps = LAND_STEPS } = {}) {
    const S = H35.sceneFor("DRAPE"), s = landing(S, L0), L = stepper(S, "LT", parts.gram, true), G = Object.fromEntries(FORMS.map((f) => [f, stepper(S, "GT", parts[f], true)])), out = { steps: [], finite: true, pins: true };
    for (let n = 0; n < steps; n++) {
        const start = H35.cloneState(s), dt = H35.ctxAt(S, s.positions, n).dt, seen = [], q = { top: 0, at: [], gap: {}, nudge: 0 };
        await stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: parts.gram.networks.tiled, gradient: LAB_GRADIENT, selfContact: S.contact, dat: parts.gram.dat, onProject: (from, to, pairs) => seen.push([Float64Array.from(to), pairs]) });
        for (const [x, pairs] of seen) { const f = await forceAt(S, parts.force, x, start.positions, pairs, dt); q.top = Math.max(q.top, f.top); q.at.push(f); }
        for (const f of FORMS) { const g = H35.cloneState(start); G[f].sim.load(g); await G[f].step(g, n); q.gap[f] = H35.maxDiff(g.positions, s.positions); out.finite = out.finite && g.positions.every(Number.isFinite); out.pins = out.pins && H35.pinsOn(S, g.positions, n); }
        q.nudge = await H179.labMoves(S, L, start, s.positions, n);
        out.finite = out.finite && s.positions.every(Number.isFinite); out.pins = out.pins && H35.pinsOn(S, s.positions, n); out.steps.push(q);
    }
    for (const f of FORMS) G[f].sim.destroy();
    return out;
}
/** Both forms' device steps from rest on their own trajectories, interleaved, the first alternating; crossings are counted after the clock stops. */
export async function runForms(name, parts, { steps = H179.STEPS, now = () => performance.now() } = {}) {
    const S = H35.sceneFor(name), runs = FORMS.map((id) => ({ id, ...stepper(S, "GT", parts[id], true), s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), ms: [], np: [], xs: [], finite: true, pins: true }));
    for (let n = 0; n < steps; n++) for (let j = 0; j < 2; j++) {
        const r = runs[(j + n) % 2], t = now(); await r.step(r.s, n); r.ms.push(now() - t); r.np.push(r.pairs(r.s)); r.xs.push(Float64Array.from(r.s.positions));
        r.finite = r.finite && r.s.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, r.s.positions, n);
    }
    const t = H179.split({ LT: runs[0].ms, GT: runs[1].ms }, { LT: runs[0].np, GT: runs[1].np }), as = ({ steps: k, LT, GT }) => ({ steps: k, gram: LT, cross: GT }), arms = {};
    for (const r of runs) { arms[r.id] = { steps: r.ms.length, contactSteps: r.np.filter((c) => c > 0).length, crossingSteps: r.xs.filter((x) => intersections(x, S.model.faces, S.model.edges, S.contact.filter).visible > 0).length, finite: r.finite, pins: r.pins }; r.sim.destroy(); }
    return { arms, contact: as(t.contact), all: as(t.all) };
}

// reading: { adapter, landings: { KEY: runLanding }, paired: { SHEET: H179.runPaired with the new form }, forms: { SHEET: runForms } }
const pos = (v) => Number.isFinite(v) && v > 0, L = (r) => LANDINGS.map((l) => (r.landings || {})[l.key]), P = (r) => H179.SHEETS.map((s) => (r.paired || {})[s]), T = (r) => TIMED.map((s) => (r.forms || {})[s]);
const landed = (r) => L(r).flatMap((l) => (l ? l.steps : []));
export function checks(r) {
    const good = [...L(r).map((l) => !!l && l.steps.length === LAND_STEPS && l.finite && l.pins), ...P(r).map((p) => !!p && p.steps === H179.STEPS && p.finite), ...T(r).flatMap((t) => FORMS.map((f) => !!t && t.arms[f].steps === H179.STEPS && t.arms[f].finite && t.arms[f].pins))], hit = landed(r).filter((q) => q.top > 0).length;
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: good.every(Boolean), what: `${good.filter(Boolean).length} of ${good.length} runs finished, finite, on their pins` },
        { id: 3, pass: hit >= MIN_LANDED, what: `contact force on ${hit} of ${LANDINGS.length * LAND_STEPS} landing steps` },
        { id: 4, pass: T(r).every((t) => !!t && t.contact.steps >= H179.MIN_CONTACT && pos(t.contact.gram) && pos(t.contact.cross)), what: TIMED.map((s, i) => `${s}: both forms on pairs on ${T(r)[i] ? T(r)[i].contact.steps : "-"} steps`).join("; ") },
    ];
}
const beyond = (q, f) => !(q.gap[f] <= Math.max(H179.PAIRED_TOL, q.nudge));
const share = (d, top) => (Number.isFinite(d) ? d / top : Infinity), largest = (steps, of) => steps.filter((q) => q.top > 0).reduce((m, q) => q.at.reduce((k, p) => Math.max(k, of(p, q.top)), m), 0);
/** As shares of the step's largest force: a form's largest error at the positions where it is over the sheet's noise, and its largest that counts (forceAt's `over`). */
const overNoise = (steps, f) => largest(steps, (p, top) => (p[f] <= p.noise ? 0 : share(p[f], top))), counts = (steps, f) => largest(steps, (p, top) => share(p.over[f], top));
export function partsOf(r) {
    const n = (f) => landed(r).filter((x) => beyond(x, f)).length;
    const p = { newForce: overNoise(landed(r), "cross"), newCounts: counts(landed(r), "cross"), oldCounts: counts(landed(r), "gram"), newBeyond: n("cross"), oldBeyond: n("gram"), differs: H179.SHEETS.filter((s, i) => { const x = P(r)[i]; return !((x.worst <= H179.PAIRED_TOL || x.overs.length > 0) && x.overs.length <= H179.MAX_OVER && x.overs.every(H179.explained)); }),
                crossed: TIMED.filter((s, i) => T(r)[i].arms.cross.crossingSteps > 0), slower: TIMED.filter((s, i) => !(T(r)[i].contact.cross <= SLOWER * T(r)[i].contact.gram)) };
    return { ...p, force: !(p.newForce <= FORCE_BAR && p.newCounts <= FORCE_BAR) ? "NOT FIXED" : p.oldCounts > WEAK ? "FIXED" : "NOT SHOWN", holds: p.newBeyond <= MAX_BEYOND && p.newBeyond <= p.oldBeyond };
}
const whole = (r) => [...L(r), ...P(r), ...T(r)].every(Boolean);
/** The lab's device step takes the new form only if every part comes out well. */
export function moves(r) { if (!whole(r) || checks(r).some((c) => !c.pass)) return false; const p = partsOf(r); return p.force === "FIXED" && p.holds && !p.differs.length && !p.crossed.length && !p.slower.length; }
export function verdictOf(r) {
    const bad = checks(r).filter((c) => !c.pass).map((c) => c.id); if (!whole(r)) return `NOT WEIGHED (${bad.join(", ")})`;
    const p = partsOf(r), t = `FORCE: ${p.force}; LANDINGS: ${p.holds ? "HOLD" : "DO NOT HOLD"}; SAME STEP: ${p.differs.length ? `DIFFERS (${p.differs.join(", ")})` : "AGREES"}; ${p.crossed.length ? `NOT CLEAN (${p.crossed.join(", ")})` : "CLEAN"}; TIME: ${p.slower.length ? `SLOWER (${p.slower.join(", ")})` : "NOT SLOWER"}`;
    return bad.length ? `NOT WEIGHED (${bad.join(", ")}; unweighed: ${t})` : t;
}
export function report(r) {
    if (!r.landings) return [`ADAPTER ${r.adapter || "none"}`, `NOT RUN: ${r.notRun || "not a hardware adapter (H103's rule); --allow-software for a smoke"}`];
    const e = (v) => Number(v).toExponential(1), ms = (t) => (t.steps ? `${t.gram.toFixed(2)} / ${t.cross.toFixed(2)} (${(t.cross / t.gram).toFixed(3)} x, ${t.steps} steps)` : "none");
    return [`ADAPTER ${r.adapter}`, `landings, a step: largest force error old / new, of the largest force (old / new that counts, over ${OWN_NOISE} x the vertex's own noise); step's end off LT old / new, LT nudged`,
        ...LANDINGS.filter((l) => (r.landings || {})[l.key]).map((l) => `${l.key}: ${r.landings[l.key].steps.map((q) => `${FORMS.map((f) => e(Math.max(0, ...q.at.map((p) => p[f])))).join(" / ")} of ${e(q.top)} (${FORMS.map((f) => e(counts([q], f))).join(" / ")}); ${e(q.gap.gram)} / ${e(q.gap.cross)}, ${e(q.nudge)}`).join(" | ")}`),
        ...H179.SHEETS.filter((s) => (r.paired || {})[s]).map((s) => `${s} paired, new form: worst ${e(r.paired[s].worst)} m at step ${r.paired[s].worstStep}, ${r.paired[s].overs.length} over ${H179.PAIRED_TOL}${r.paired[s].overs.map((o) => ` (${o.step}: ${e(o.gap)}, LT nudged ${e(o.lab)})`).join("")}`),
        ...TIMED.filter((s) => (r.forms || {})[s]).map((s) => `${s} ms per step old / new: in contact ${ms(r.forms[s].contact)}; all ${ms(r.forms[s].all)}; steps with a visible crossing ${FORMS.map((f) => r.forms[s].arms[f].crossingSteps).join(" / ")}`),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), ...(whole(r) ? [(({ newForce, newCounts, oldCounts, newBeyond, oldBeyond }) => `largest force error that counts, of the step's largest force: old ${e(oldCounts)}, new ${e(newCounts)} (new over the sheet's noise: ${e(newForce)}); landing steps beyond LT's noise old ${oldBeyond}, new ${newBeyond}`)(partsOf(r))] : []),
        `MOVES the lab to the new form: ${moves(r) ? "yes" : "no"}`, `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
