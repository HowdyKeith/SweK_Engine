// WebGLEngine/tools/ship/headToHead111.mjs -- Round H111 (brain/HEAD_TO_HEAD.md): the GPU DAT kernel against a bar taken from the
// float32 floor. Every function takes DAT as an async fractions function, so the gate can hand in a port, a kernel or a broken one.
import * as X96 from "./headToHead96.mjs";
import * as H7 from "./headToHead107.mjs";
import * as H9 from "./headToHead109.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import { meshGraph, forward } from "../../physics/learned/nedoNet.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";

export const SPEEDS = Object.freeze([2, 4, 5]), STEPS = 3, ITERS = 20, CALL_BOUND = 1e-6, FLOOR_RATIO = 3, NOISE = 2 ** -24, SEEDS = Object.freeze([1, 2, 3, 4]);

// A seeded generator (mulberry32), so the floor's noise arms repeat.
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The port's fractions with relative noise uniform in +/-NOISE on each cut fraction (an uncut 1 stays 1).
export function noisyPort(seed, scale = NOISE) {
    const u = rng(seed);
    return async (...a) => SC.datFractions(...a).map((f) => (f < 1 ? Math.min(1, f * (1 + (2 * u() - 1) * scale)) : f));
}
export const FLOOR_ARMS = Object.freeze([["float32", H9.portFloat32], ...SEEDS.map((s) => [`noise-${s}`, noisyPort(s)])]);

// One trajectory of `steps` solver steps from the folded state at `speed`, DAT answered by `fractions`. With `watch`, every DAT call's
// inputs are also given to the port and the position difference after the cut recorded (check 1). Returns { positions[], calls[] }.
export async function trajectory(W, speed, fractions, { steps = STEPS, iterations = ITERS, watch = false } = {}) {
    const st0 = H9.foldedState(speed), { scene: s, model: m } = st0, g = meshGraph(m.n, m.edges), sc = H7.selfContactOf(m);
    const network = async (i, p, gr) => forward(W, i, p, gr), calls = [];
    const dat = { fractions: watch ? async (o, d, p, f, e, gm) => {
        const k = await fractions(o, d, p, f, e, gm), q = SC.datFractions(o, d, p, f, e, gm);
        let pos = 0, cut = 0;
        for (let i = 0; i < k.length; i++) { pos = Math.max(pos, Math.abs(k[i] - q[i]) * Math.hypot(d[3 * i], d[3 * i + 1], d[3 * i + 2])); if (q[i] < 1) cut++; }
        calls.push({ pos, cut });
        return k;
    } : fractions };
    const st = createState(st0.x, st0.v), positions = [];
    for (let n = 0; n < steps; n++) {
        await stepAsync(st, m, { dt: X96.DT, gravity: s.gravity, planes: s.planesAt(st.positions), pinTargets: s.pinTargets((H7.FOLD_STEPS + n + 1) * X96.DT) }, { iterations, graph: g, network, selfContact: sc, dat });
        positions.push(Float64Array.from(st.positions));
    }
    return { positions, calls };
}
export const gapOf = (a, b) => a.map((p, n) => { let d = 0; for (let i = 0; i < p.length; i++) d = Math.max(d, Math.abs(p[i] - b[n][i])); return d; });

// One state: the port's run, the kernel's (watched), and the five floor arms. Returns gaps per step and the per-call record.
export async function stateRow(W, speed, kernel, opts = {}) {
    const port = await trajectory(W, speed, H9.port, opts), ker = await trajectory(W, speed, kernel, { ...opts, watch: true });
    const arms = {};
    for (const [name, f] of FLOOR_ARMS) arms[name] = gapOf((await trajectory(W, speed, f, opts)).positions, port.positions);
    const kernelGap = gapOf(ker.positions, port.positions), floor = kernelGap.map((_, n) => Math.max(...Object.values(arms).map((a) => a[n])));
    return { speed, kernelGap, floor, arms, calls: ker.calls.length, callsCut: ker.calls.filter((c) => c.cut > 0).length, worstCall: Math.max(0, ...ker.calls.map((c) => c.pos)) };
}

export function checksOf(r) {
    const rows = r.states || [];
    return [
        { id: 1, name: `every DAT call along the kernel's runs within ${CALL_BOUND} m of the port's on the same inputs`,
          pass: rows.length === SPEEDS.length && rows.every((s) => s.calls > 0 && s.worstCall <= CALL_BOUND),
          detail: rows.map((s) => `${s.speed} m/s: ${s.calls} calls (${s.callsCut} cutting), worst ${s.worstCall.toExponential(2)}`).join("; ") },
        { id: 2, name: `every step's kernel gap at most ${FLOOR_RATIO}x that step's float32 floor`,
          pass: rows.length === SPEEDS.length && rows.every((s) => s.kernelGap.length === STEPS && s.kernelGap.every((k, n) => s.floor[n] > 0 && k <= FLOOR_RATIO * s.floor[n])),
          detail: rows.map((s) => `${s.speed} m/s: ` + s.kernelGap.map((k, n) => `${k.toExponential(2)}/${s.floor[n].toExponential(2)} = ${(k / s.floor[n]).toFixed(2)}x`).join(", ")).join("; ") },
        { id: 3, name: "identity: H109's check 4 and H109's gate green", pass: !!(r.identity && r.identity.ok && r.identity.gate === true), detail: JSON.stringify(r.identity || null) },
    ];
}
export function verdictOf(r) {
    const c = checksOf(r);
    if (!c[2].pass) return "NOT WEIGHED -- check 3";
    const bad = c.slice(0, 2).find((q) => !q.pass);
    return bad ? `WGSL DAT: NOT PORTED -- check ${bad.id}` : "WGSL DAT: PORTED";
}
export function report(r) {
    const L = [verdictOf(r)];
    for (const c of checksOf(r)) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name} -- ${c.detail}`);
    for (const s of r.states || []) L.push(`  ${s.speed} m/s floor arms: ` + Object.entries(s.arms).map(([k, v]) => `${k} ${v.map((d) => d.toExponential(2)).join("/")}`).join(", "));
    return L;
}
