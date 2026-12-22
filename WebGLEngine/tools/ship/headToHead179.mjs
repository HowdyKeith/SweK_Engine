// WebGLEngine/tools/ship/headToHead179.mjs -- Round H179 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// H177'S SELF-CONTACT QUESTION, ASKED WHILE THE CLOTH TOUCHES ITSELF. H177 took a median over 150 steps, and FOLD first touches itself
// at step 163 (H173), so its FOLD half was free of contact. Here every sheet runs 300 steps with self-contact on, as the lab runs it,
// and the steps in contact are graded apart from the steps without. Two arms, both with H176's tiled network: LT the lab's
// per-iteration path, GT the resident step with its pairs found on the device (H177's stepper and arms).
// Opens no device: the command (headToHead179Cmd.mjs) hands the arms' parts in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import { stepper } from "./headToHead177.mjs";
import { median, adapterIsHardware } from "./headToHead139.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { intersections } from "../../physics/xpbd/clothSelfContact.mjs";

export const STEPS = 300, WORTH = 0.8, NOT_SLOWER = 1, PAIRED_TOL = 5e-6, MIN_CONTACT = 50, MIN_FREE = 10, NUDGE = 1e-9, NUDGES = 8, MAX_OVER = 6, MAX_GAP = 2.5e-4;
export const TOUCHING = Object.freeze(["DRAPE", "FOLD"]), PLAIN = Object.freeze(["HANG", "TWIST"]), SHEETS = Object.freeze([...TOUCHING, ...PLAIN]);
const IDS = ["LT", "GT"], pairs2 = (s) => (s.pairs ? s.pairs.vt.length + s.pairs.ee.length : 0);

/** Medians of both arms over the steps both spent in contact, the steps neither did, and all of them. */
export function split(ms, np) {
    const n = ms.LT.length, at = (keep) => { const k = [...Array(n).keys()].filter(keep); return { steps: k.length, ...Object.fromEntries(IDS.map((a) => [a, k.length ? median(k.map((i) => ms[a][i])) : null])) }; };
    return { contact: at((i) => np.LT[i] > 0 && np.GT[i] > 0), free: at((i) => !np.LT[i] && !np.GT[i]), all: at(() => true) };
}
// H181 hands both loops the same sheet at another iteration count (S), without self-contact, or with another of H177's arms as GT (device).
/** Both arms from rest, each on its own trajectory, one step each in turn, the first alternating; crossings are counted after the clock stops. */
export async function runSheet(name, parts, { steps = STEPS, now = () => performance.now(), S = H35.sceneFor(name), contact = true, device = "GT" } = {}) {
    const runs = IDS.map((id) => ({ id, ...stepper(S, id === "GT" ? device : id, parts, contact), s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), ms: [], np: [], xs: [], finite: true, pins: true }));
    for (let n = 0; n < steps; n++) for (let j = 0; j < 2; j++) {
        const r = runs[(j + n) % 2], t = now(); await r.step(r.s, n); r.ms.push(now() - t); r.np.push(r.pairs(r.s)); r.xs.push(Float64Array.from(r.s.positions));
        r.finite = r.finite && r.s.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, r.s.positions, n);
    }
    const by = (k) => Object.fromEntries(runs.map((r) => [r.id, r[k]])), arms = {};
    for (const r of runs) {
        const seen = r.xs.map((x) => intersections(x, S.model.faces, S.model.edges, S.contact.filter).visible), st = r.sim && r.sim.stats;
        arms[r.id] = { steps: r.ms.length, contactSteps: r.np.filter((c) => c > 0).length, firstPair: r.np.findIndex((c) => c > 0), maxPairs: Math.max(0, ...r.np), crossingSteps: seen.filter((c) => c > 0).length, firstCrossing: seen.findIndex((c) => c > 0),
                       finite: r.finite, pins: r.pins, ...(st ? { submissions: st.submissions, halts: st.halts, retakes: st.retakes } : {}) };
        if (r.sim) r.sim.destroy();
    }
    return { arms, times: split(by("ms"), by("np")) };
}
/** How far LT's own step from this state moves when every free coordinate of the start is nudged by at most NUDGE: the most of NUDGES tries. */
export async function labMoves(S, L, start, end, n) {
    const pins = new Set(S.sc.pins); let r = 1000003 * (n + 1), most = 0; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296 - 0.5; };
    for (let k = 0; k < NUDGES; k++) {
        const s = H35.cloneState(start); for (let i = 0; i < s.positions.length; i++) if (!pins.has(Math.floor(i / 3))) s.positions[i] += 2 * NUDGE * rnd();
        await L.step(s, n); most = Math.max(most, H35.maxDiff(s.positions, end));
    }
    return most;
}
/** LT drives; at each step GT takes it from LT's state. A step whose ends differ by more than PAIRED_TOL is listed with how far LT's own step moves there. */
export async function runPaired(name, parts, { steps = STEPS, S = H35.sceneFor(name), contact = true, device = "GT" } = {}) {
    const L = stepper(S, "LT", parts, contact), G = stepper(S, device, parts, contact);
    const w = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), o = { steps: 0, worst: 0, worstStep: -1, overs: [], contactSteps: 0, countDiffers: 0, finite: true };
    for (let n = 0; n < steps; n++) {
        const start = H35.cloneState(w), g = H35.cloneState(w); G.sim.load(g); await L.step(w, n); await G.step(g, n);
        const d = H35.maxDiff(w.positions, g.positions), c = pairs2(w);
        o.steps++; if (!(d <= o.worst)) { o.worst = d; o.worstStep = n; } if (!(d <= PAIRED_TOL)) o.overs.push({ step: n, gap: d, lab: await labMoves(S, L, start, w.positions, n) }); if (c) o.contactSteps++; if (c !== G.pairs(g)) o.countDiffers++;
        o.finite = o.finite && [w, g].every((s) => s.positions.every(Number.isFinite));
    }
    G.sim.destroy();
    return o;
}

// reading: { adapter, sheets: { NAME: runSheet }, paired: { NAME: runPaired } }
const pos = (v) => Number.isFinite(v) && v > 0;
export function checks(r) {
    const arms = SHEETS.flatMap((s) => IDS.map((a) => ((r.sheets || {})[s] || { arms: {} }).arms[a])), good = arms.filter((x) => x && x.steps === STEPS && x.finite && x.pins).length, T = (s) => ((r.sheets || {})[s] || {}).times, P = SHEETS.map((s) => (r.paired || {})[s]);
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: good === arms.length && SHEETS.every((s) => T(s) && pos(T(s).all.LT) && pos(T(s).all.GT)), what: `${good} of ${arms.length} arms ran ${STEPS} steps, finite, on their pins` },
        { id: 3, pass: TOUCHING.every((s) => T(s) && T(s).contact.steps >= MIN_CONTACT && T(s).free.steps >= MIN_FREE), what: TOUCHING.map((s) => `${s}: both arms in contact on ${T(s) ? T(s).contact.steps : "-"} steps, neither on ${T(s) ? T(s).free.steps : "-"}`).join("; ") },
        { id: 4, pass: P.every((p) => p && p.steps === STEPS && p.finite), what: `${P.filter((p) => p && p.steps === STEPS && p.finite).length} of ${SHEETS.length} paired runs complete and finite` },
    ];
}
/** A step over the bar is the lab's own noise, not the new step's error, if LT nudged by a nanometre fails the same bar there and the gap is small. */
export const explained = (e) => e.lab > PAIRED_TOL && Number.isFinite(e.gap) && e.gap <= MAX_GAP;
const agrees = (p) => (p.worst <= PAIRED_TOL || p.overs.length > 0) && p.overs.length <= MAX_OVER && p.overs.every(explained);
const under = (t, bar) => pos(t.LT) && pos(t.GT) && t.GT <= bar * t.LT;
function partsOf(r) {
    const differs = SHEETS.filter((s) => !agrees(r.paired[s])), crossed = SHEETS.filter((s) => r.sheets[s].arms.GT.crossingSteps !== 0);
    return { touching: TOUCHING.every((s) => under(r.sheets[s].times.contact, WORTH) && under(r.sheets[s].times.free, NOT_SLOWER)), plain: PLAIN.every((s) => under(r.sheets[s].times.all, WORTH)), differs, crossed };
}
/** The sheets the lab moves to the device step: a group moves together, when it is worth it, takes the same step and stays clean. */
export function movesOf(r) {
    if (checks(r).some((c) => !c.pass)) return [];
    const p = partsOf(r), sound = (g) => g.every((s) => !p.differs.includes(s) && !p.crossed.includes(s));
    return [...(p.touching && sound(TOUCHING) ? TOUCHING : []), ...(p.plain && sound(PLAIN) ? PLAIN : [])];
}
export function verdictOf(r) {
    const bad = checks(r).filter((c) => !c.pass).map((c) => c.id), whole = SHEETS.every((s) => (r.sheets || {})[s] && (r.paired || {})[s]);
    if (!whole) return `NOT WEIGHED (${bad.join(", ")})`;
    const p = partsOf(r), t = `IN CONTACT: ${p.touching ? "" : "NOT "}WORTH IT; HANG AND TWIST: ${p.plain ? "" : "NOT "}WORTH IT; SAME STEP: ${p.differs.length ? `DIFFERS (${p.differs.join(", ")})` : "AGREES"}; ${p.crossed.length ? `NOT CLEAN (${p.crossed.join(", ")})` : "CLEAN"}`;
    return bad.length ? `NOT WEIGHED (${bad.join(", ")}; unweighed: ${t})` : t;
}
export function report(r) {
    if (!r.sheets) return [`ADAPTER ${r.adapter || "none"}`, `NOT RUN: ${r.notRun || "not a hardware adapter (H103's rule); --allow-software for a smoke"}`];
    const f = (t) => (t.steps ? `LT ${t.LT.toFixed(2)}, GT ${t.GT.toFixed(2)} (${(t.GT / t.LT).toFixed(2)} x, ${t.steps} steps)` : "none"), have = SHEETS.filter((s) => r.sheets[s]), took = SHEETS.filter((s) => (r.paired || {})[s]);
    return [`ADAPTER ${r.adapter}`,
        ...have.map((s) => { const { times: t, arms: a } = r.sheets[s]; return `${s} ms per step: in contact ${f(t.contact)}; free ${f(t.free)}; all ${f(t.all)}; first pair LT ${a.LT.firstPair}, GT ${a.GT.firstPair}; steps with a visible crossing LT ${a.LT.crossingSteps}, GT ${a.GT.crossingSteps}; GT retakes ${a.GT.retakes}`; }),
        ...took.map((s) => { const p = r.paired[s]; return `${s} paired: worst ${p.worst.toExponential(2)} m at step ${p.worstStep}, ${p.overs.length} step(s) over ${PAIRED_TOL}${p.overs.length ? ` (${p.overs.map((e) => `${e.step}: ${Number(e.gap).toExponential(1)}, the lab's own ${e.lab.toExponential(1)}`).join("; ")})` : ""}; ${p.contactSteps} in contact; pair counts differ on ${p.countDiffers}`; }),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), `MOVES ${movesOf(r).join(", ") || "none"}`, `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
