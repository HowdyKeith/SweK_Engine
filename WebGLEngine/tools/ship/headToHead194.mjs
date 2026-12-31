// WebGLEngine/tools/ship/headToHead194.mjs -- Round H194 (brain/HEAD_TO_HEAD.md): NeDO's RIGID step with its network on the card, and L-BFGS given at
// least the same milliseconds. The library its command (headToHead194Cmd.mjs) and gate share. Opens no device: the device network is handed in.
//
// What is this round's own: the rigid network on the card (physics/learned/nedoRigidWgsl.mjs, nedoRigidDevice.mjs) and the rigid energy in flat arrays
// (physics/learned/nedoRigidFast.mjs), so L-BFGS is timed at its own cost. Reused, not copied: H193's cost curve and its equal-time rule, H191's way of
// asking every arm the same steps, H116's reference, H178's L-BFGS over six numbers a body.
"use strict";
import * as H193 from "./headToHead193.mjs";
import * as H191 from "./headToHead191.mjs";
import * as X from "./headToHead178.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import { rigidBench } from "../../physics/learned/nedoRigidFast.mjs";
import { rigidIterateOn } from "../../physics/learned/nedoRigidDevice.mjs";
import { REFERENCES } from "./headToHead96.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export const STEPS = 240, STRIDE = 6, ITERS = X.ITERS, REPEATS = 3, REFERENCE = "h116";
export const CONVERGED = 0.995, NEGATIVE = -1e-6, AGREE = 1e-5, AGREE_AT = 3, SAME_ENERGY = 1e-11, WINS_BY = 48;
/** The cells: the lab's own hinge chain and heap, and a chain of 48. */
export const CELLS = Object.freeze([{ key: "CHAIN", make: () => R.chainWorld() }, { key: "HEAP", make: () => R.heapWorld() }, { key: "CHAIN48", make: () => R.chainWorld(48, 12) }].map(Object.freeze));
/** The size sweep's worlds: a hinge chain of n links, hung from its own length. */
export const SIZES = Object.freeze([6, 12, 24, 48, 96, 192, 384]);
export const sizeWorld = (n) => R.chainWorld(n, 0.2 * n + 1);
export const worldOf = (key) => CELLS.find((c) => c.key === key).make();
export const ARMS = Object.freeze(ITERS.flatMap((k) => [`NEDO-${k}`, `OVER-${k}`]));
/** H193's, so the curve and the equal-time rule are one piece of code in the tree. */
export const CURVE = H193.CURVE, around = H193.around, curveOf = H193.curveOf;

const finite = (p) => p.pos.every(Number.isFinite) && p.quat.every(Number.isFinite);
/** L-BFGS at a count on one problem, with the flat energy. */
export const lbfgsAt = (world, problem, count) => X.rigidLbfgs(world, problem, problem.start, { ...REFERENCES.h101, maxIterations: count }, rigidBench(world, problem.ctx, problem.start)).pose;
/** The reference of H191's two solves, with the flat energy and REFERENCE's rule. */
export function referenceOf(world, problem) {
    const D = (a, b) => R.rigidDifference(world, a, b, problem.ctx);
    return X.pickReference([problem.target, problem.start].map((p) => X.rigidLbfgs(world, problem, p, REFERENCES[REFERENCE], rigidBench(world, problem.ctx, p))), (b, a) => D(b.pose, a.pose));
}

/** The readable energy as L-BFGS wants it, built here by hand: a SECOND writing of what rigidLbfgs does when it is given no energy. If the default
 *  route ever started using the flat one, the two would part, which is what "H178's own path unchanged" is read from. */
export function readableBench(world, ctx, from, S = 0.1) {
    const real = (y) => y.map((v, i) => (i % 6 > 2 ? v / S : v)), at = (y) => R.moved(from.pos, from.quat, real(y));
    const evaluate = (y) => {
        const p = at(y), e = R.rigidEnergy(world, p.pos, p.quat, ctx), z = real(y);
        for (let b = 0; b < world.n; b++) { const w = Array.from(z.subarray(6 * b + 3, 6 * b + 6)), t = Array.from(e.grad.subarray(6 * b + 3, 6 * b + 6)); R.leftJacobianT(w, t).forEach((v, c) => { e.grad[6 * b + 3 + c] = v / S; }); }
        return e;
    };
    return { evaluate, difference: (a, b) => R.rigidDifference(world, at(a), at(b), ctx) };
}
/** Every world this round holds the flat energy against, H178's and H187's and H191's and both contact laws. */
export const WORLDS = Object.freeze({ CHAIN: () => R.chainWorld(), TUMBLE: () => R.tumbleWorld(), STACK: () => R.stackWorld(), HEAP: () => R.heapWorld(),
    KNOCK: () => R.knockWorld(), PILE: () => R.pileWorld(), "HEAP unlagged": () => R.heapWorld({ lagged: false }), "HEAP cubic": () => R.heapWorld({ law: "cubic", lagged: false }) });
/** Does a world ever press on anything? CHAIN and TUMBLE's bodies are in the air or apart; the rest meet a floor or each other. */
export const presses = (world) => !!(world.floor || world.cfg.collide);
/** The flat energy against the readable one over `probes` steps of a world: { energy, gradient, difference, pressed (probes whose contact term was
 *  above zero), probes }. A world that presses must reach contact: a heap takes about 37 steps to fall to the floor, so 40 probes would read almost
 *  nothing of the contact code (seen in this round's rehearsal, before any run). */
export function energyAgreement(make, probes = 120) {
    const world = make(), s = R.rigidState(world), out = { energy: 0, gradient: 0, difference: 0, pressed: 0, probes };
    for (let i = 0; i < probes; i++) {
        const p = R.rigidProblem(world, s), b = rigidBench(world, p.ctx, p.start), hand = readableBench(world, p.ctx, p.start);
        const y = Float64Array.from({ length: 6 * world.n }, (_, j) => 3e-4 * Math.sin(3 * j + i)), z = y.map((v, j) => v + 1e-5 * Math.cos(j + i));
        const want = hand.evaluate(y), got = b.evaluate(y), top = Math.max(...want.grad.map(Math.abs)) || 1;
        out.energy = Math.max(out.energy, Math.abs(want.total - got.total) / (Math.abs(want.total) || 1));
        out.gradient = Math.max(out.gradient, ...want.grad.map((v, j) => Math.abs(v - got.grad[j]) / top));
        out.difference = Math.max(out.difference, Math.abs(hand.difference(y, z) - b.difference(y, z)) / (Math.abs(want.total) || 1));
        out.pressed += want.terms.contact > 0 ? 1 : 0;
        R.rigidFinish(world, s, lbfgsAt(world, p, 20));
    }
    return out;
}
/** Does H178's default route still answer what `bench` does, to the last bit, in every world? With readableBench, a second writing of what the
 *  default does, that reads "H178's own path unchanged". The gate hands it another energy and requires a NO, so the test cannot be vacuous. */
export function defaultUnchanged(probes = 3, bench = readableBench) {
    return Object.values(WORLDS).every((make) => {
        const world = make(), s = R.rigidState(world);
        for (let i = 0; i < probes; i++) {
            const p = R.rigidProblem(world, s), a = X.rigidLbfgs(world, p, p.start, REFERENCES.h101), b = X.rigidLbfgs(world, p, p.start, REFERENCES.h101, bench(world, p.ctx, p.start));
            if (!a.pose.pos.every((v, j) => v === b.pose.pos[j]) || !a.pose.quat.every((v, j) => v === b.pose.quat[j])) return false;
            R.rigidFinish(world, s, a.pose);
        }
        return true;
    });
}

// ---------- timing ----------
/** The device network's step, timed: { ms (a step), finite, steps }. The round trip is inside every reading. */
export async function timeDevice(world, net, iterations, steps = STEPS) {
    const s = R.rigidState(world), ms = []; let ok = true;
    for (let k = 0; k < steps; k++) {
        const p = R.rigidProblem(world, s), t = performance.now(), pose = await rigidIterateOn(net, world, s, p, iterations);
        ms.push(performance.now() - t); ok &&= finite(pose); R.rigidFinish(world, s, pose);
    }
    return { ms, finite: ok, steps };
}
/** The CPU's own NeDO step or L-BFGS at a count, timed the same way. kind: "RIGID" or "LBFGS". */
export function timeCpu(world, W, kind, iterations, steps = STEPS) {
    const s = R.rigidState(world), ms = []; let ok = true;
    for (let k = 0; k < steps; k++) {
        const p = R.rigidProblem(world, s), t = performance.now(), pose = kind === "RIGID" ? R.rigidIterate(world, s, p, W, iterations) : lbfgsAt(world, p, iterations);
        ms.push(performance.now() - t); ok &&= finite(pose); R.rigidFinish(world, s, pose);
    }
    return { ms, finite: ok, steps };
}
export const timeOf = (runs) => runs[0].ms.reduce((t, _, k) => t + median(runs.map((r) => r.ms[k])), 0) / runs[0].ms.length;
/** One network pass on the card and one on the CPU at n bodies, each timed over `repeats` passes after a warm one: { n, device, cpu, agree }. */
export async function sizePass(n, gpu, W, repeats = REPEATS) {
    const world = sizeWorld(n), s = R.rigidState(world), p = R.rigidProblem(world, s), net = gpu.bind(world), input = inputAt(world, p.start, s);
    const cpuOnce = () => R.rigidNetwork(W, featuresOf(world, input), world.graph, world.group, input.logScale);
    await net.forward(input); cpuOnce();
    const dev = [], cpu = [];
    for (let i = 0; i < repeats; i++) { let t = performance.now(); await net.forward(input); dev.push(performance.now() - t); t = performance.now(); cpuOnce(); cpu.push(performance.now() - t); }
    const got = await net.forward(input), want = cpuOnce(), agree = differenceOf(want, got);
    net.destroy();
    return { n, device: median(dev), cpu: median(cpu), agree, finite: got.direction.every(Number.isFinite) };
}

// ---------- what the network is asked ----------
const q4 = (x, i) => [x[4 * i], x[4 * i + 1], x[4 * i + 2], x[4 * i + 3]], back = (q, v) => R.rotate([-q[0], -q[1], -q[2], q[3]], v);
const frame = (n, q, v, f) => { const o = new Float64Array(6 * n); for (let b = 0; b < n; b++) for (let k = 0; k < 2; k++) o.set(f(q4(q, b), [0, 1, 2].map((c) => v[6 * b + 3 * k + c])), 6 * b + 3 * k); return o; };
/** One input to the network at a pose: this round's own history, so the device and the CPU are asked the same thing. */
export function inputAt(world, pose, state, seed = 1) {
    const n = world.n, local = (v) => frame(n, pose.quat, v, back), g = R.rigidEnergy(world, pose.pos, pose.quat, R.rigidProblem(world, state).ctx).grad;
    const past = Array.from({ length: R.WINDOW }, (_, i) => ({ gradient: Float64Array.from({ length: 6 * n }, (_, j) => 1e-3 * Math.sin(j + i + seed)), direction: Float64Array.from({ length: 6 * n }, (_, j) => 0.3 * Math.cos(2 * j + i + seed)) }));
    const s0 = Math.log(R.INITIAL_SCALE);
    return { gradient: local(g), past: past.map((h) => ({ gradient: local(h.gradient), direction: local(h.direction) })), logScale: [s0, s0] };
}
export const featuresOf = (world, input) => R.rigidFeatures(input.gradient, input.past, new Uint8Array(world.n), world.object);
/** How far the device's answer is from the CPU's: { direction (of the largest), scale (relative, the worst) }. */
export function differenceOf(want, got) {
    const top = Math.max(...want.direction.map(Math.abs)) || 1;
    return { direction: Math.max(...want.direction.map((v, i) => Math.abs(v - got.direction[i]) / top)),
        scale: Math.max(...want.logScale.map((v, i) => Math.abs(v - got.logScale[i]) / (Math.abs(v) || 1))) };
}
/** The device network against the CPU's at AGREE_AT poses of a cell's own run. */
export async function agreementOn(world, gpu, W, at = AGREE_AT, every = 20) {
    const s = R.rigidState(world), net = gpu.bind(world), out = [];
    for (let k = 0; out.length < at; k++) {
        const p = R.rigidProblem(world, s);
        if (k % every === 0) { const input = inputAt(world, p.start, s, out.length + 1); out.push(differenceOf(R.rigidNetwork(W, featuresOf(world, input), world.graph, world.group, input.logScale), await net.forward(input))); }
        R.rigidFinish(world, s, referenceOf(world, p).pose);
    }
    net.destroy(); return out;
}

// ---------- grading ----------
/** Every arm on the steps of the reference's own run, from the same start (H191's way). arms: ["NEDO-5", "OVER-10", ..]; counts: { "OVER-10": 7 }.
 *  reference: H197 hands in a finished one; H194's own is the default.
 *  { steps, solves, converged, rescued, bodies, gaps: { ARM: [per graded step, null where the step has nothing to solve] }, finite: { ARM: bool } } */
export async function sameProblems(world, net, W, arms, counts, { steps = STEPS, stride = STRIDE, log = null, reference = referenceOf } = {}) {
    const s = R.rigidState(world), memory = Object.fromEntries(arms.map((id) => [id, { past: null, logScale: null }]));
    const out = { steps: 0, solves: 0, converged: 0, rescued: 0, bodies: world.n, gaps: Object.fromEntries(arms.map((id) => [id, []])), finite: Object.fromEntries(arms.map((id) => [id, true])) };
    for (let k = 0; k < steps; k++) {
        const p = R.rigidProblem(world, s), E = (a, b) => R.rigidDifference(world, a, b, p.ctx), grade = k % stride === 0, answers = {};
        for (const id of arms) {
            const [kind, c] = id.split("-");
            answers[id] = kind === "NEDO" ? await rigidIterateOn(net, world, memory[id], p, Number(c)) : lbfgsAt(world, p, counts[id]);
            out.finite[id] &&= finite(answers[id]);
        }
        if (grade) {
            const ref = reference(world, p), room = E(p.target, ref.pose);
            out.solves++; out.converged += ref.converged ? 1 : 0; out.rescued += ref.rescued ? 1 : 0;
            for (const id of arms) out.gaps[id].push(X.gapOf({ above: E(answers[id], ref.pose), room }));
            R.rigidFinish(world, s, ref.pose);
        } else R.rigidFinish(world, s, reference(world, p).pose);
        out.steps++;
        if (log && k % 60 === 59) log(`step ${k + 1} of ${steps}: the reference finished ${out.converged} of ${out.solves} graded steps`);
    }
    return out;
}
export const medianOf = (list) => { const l = list.filter((g) => g !== null); return l.length ? median(l) : null; };

// ---------- the verdict ----------
// r: { adapter, smoke, sizes: [sizePass()], agreement: { CHAIN: [differenceOf()], .. }, energy: { WORLD: { energy, gradient, difference } },
//      cells: { KEY: { bodies, times: { "NEDO-5": ms, .. }, curve, around: { 5: { over, under } }, same, arms: { ARM: { median, gaps, finite } } } } }
const cell = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
/** The arms a cell has: every NeDO arm, and an equal-time one wherever some count cost at least as much. */
export const wanted = (d) => ITERS.flatMap((k) => [`NEDO-${k}`, ...(d.around[k].over ? [`OVER-${k}`] : [])]);
export const rateOf = (d) => (d.solves ? d.converged / d.solves : 0);
/** The smallest size from which the device pass costs less than the CPU's at that size and at every larger one; null if never. */
export function winsFrom(sizes) {
    for (let i = 0; i < sizes.length; i++) if (sizes.slice(i).every((p) => p.device < p.cpu)) return sizes[i].n;
    return null;
}
export function checks(r) {
    const every = (f) => CELLS.every((c) => { const d = cell(r, c); return !!d && wanted(d).every((id) => d.arms[id]) && f(d, c); });
    const worstA = (k) => Math.max(...((r.agreement || {})[k] || [{ direction: Infinity, scale: Infinity }]).flatMap((q) => [q.direction, q.scale]));
    const worstE = Math.max(...Object.values(r.energy || { none: { energy: Infinity } }).flatMap((q) => [q.energy, q.gradient, q.difference]));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every((d) => rateOf(d) >= CONVERGED), what: `the reference finished ${100 * CONVERGED}% of each cell's graded steps (${CELLS.map((c) => { const d = cell(r, c); return `${c.key} ${d ? (100 * rateOf(d)).toFixed(2) + "%" : "-"}`; }).join(", ")})` },
        { id: 3, pass: CELLS.every((c) => (((r.agreement || {})[c.key]) || []).length === AGREE_AT), what: `the agreement was read at ${AGREE_AT} poses of every cell (${CELLS.map((c) => `${c.key} ${(((r.agreement || {})[c.key]) || []).length}`).join(", ")})` },
        { id: 4, pass: every((d) => d.same && wanted(d).every((id) => d.arms[id].finite && d.arms[id].gaps.filter((g) => g !== null).every((g) => g >= NEGATIVE)) && d.solves === Math.floor(STEPS / STRIDE))
            && (r.sizes || []).length === SIZES.length && (r.sizes || []).every((p) => p.finite && pos(p.device) && pos(p.cpu)),
            what: `every arm finite over ${STEPS} steps with no gap below ${NEGATIVE}, the same bodies in every arm, and the sweep finite at all ${SIZES.length} sizes` },
        { id: 5, pass: every((d) => ITERS.every((k) => pos(d.times[`NEDO-${k}`]) && (d.around[k].over ? d.around[k].over.ms >= d.times[`NEDO-${k}`] : d.curve.at(-1)[0] === CURVE.at(-1)))), what: "every equal-time arm cost at least its NeDO arm, or no count up to the curve's last did" },
        { id: 6, pass: every((d) => { const s = H193.settled ? H193.settled(d.curve) : d.curve; return d.curve.every((p, i) => p[0] === CURVE[i] && pos(p[1])) && s.at(-1)[1] >= 2 * s[0][1]; }), what: `the curve was timed in this run from ${CURVE[0]} iteration up and at least doubles from its first count to its last` },
        { id: 7, pass: Object.keys(WORLDS).length === Object.keys(r.energy || {}).length && Object.entries(r.energy || {}).every(([k, v]) => Number.isFinite(v.energy) && v.probes > 0 && (!presses(WORLDS[k]()) || v.pressed > 0)),
            what: `the flat energy was read in all ${Object.keys(WORLDS).length} worlds, and every world that presses reached contact (${Object.entries(r.energy || {}).filter(([k]) => WORLDS[k] && presses(WORLDS[k]())).map(([k, v]) => `${k} ${v.pressed} of ${v.probes}`).join(", ") || "-"})` },
    ].map((c) => ({ ...c, pass: !!c.pass }));
}
/** NEDO-k's median gap below OVER-k's, at some count. */
export const aheadOn = (d) => ITERS.some((k) => d.around[k].over && d.arms[`OVER-${k}`] && d.arms[`NEDO-${k}`].median < d.arms[`OVER-${k}`].median);
export function partsOf(r) {
    const worstA = Math.max(...CELLS.flatMap((c) => (((r.agreement || {})[c.key]) || [{ direction: Infinity, scale: Infinity }]).flatMap((q) => [q.direction, q.scale])));
    const worstE = Math.max(...Object.values(r.energy || { none: { energy: Infinity, gradient: Infinity, difference: Infinity } }).flatMap((q) => [q.energy, q.gradient, q.difference]));
    const from = winsFrom(r.sizes || []);
    return [
        { name: "DEVICE AGREES", yes: worstA <= AGREE, detail: `the worst difference is ${worstA.toExponential(2)}, the bar ${AGREE}` },
        { name: `THE CARD WINS BY ${WINS_BY}`, yes: from !== null && from <= WINS_BY, detail: from === null ? "the device pass never costs less at every larger size" : `the device pass costs less from ${from} bodies up` },
        ...CELLS.map((c) => { const d = cell(r, c); return { name: `NEDO AHEAD AT EQUAL TIME ON ${c.key}`, yes: !!d && aheadOn(d), detail: !d ? "not run" : ITERS.map((k) => `${k}: ${d.arms[`NEDO-${k}`] ? d.arms[`NEDO-${k}`].median.toExponential(2) : "-"} against ${d.around[k].over && d.arms[`OVER-${k}`] ? d.arms[`OVER-${k}`].median.toExponential(2) + ` at ${d.around[k].over.count}` : "no count"}`).join(", ") }; }),
        { name: "THE FLAT ENERGY IS THE SAME ENERGY", yes: worstE <= SAME_ENERGY && !!r.unchanged, detail: `the worst difference is ${worstE.toExponential(2)}, the bar ${SAME_ENERGY}; H178's own path ${r.unchanged ? "unchanged" : "NOT read"}` },
    ];
}
export function verdictOf(r) {
    const c = checks(r), bad = c.find((q) => !q.pass);
    return bad ? `NOT WEIGHED (check ${bad.id}: ${bad.what})` : partsOf(r).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ");
}
export function report(r) {
    const out = [`adapter ${r.adapter}${r.smoke ? " (rehearsal)" : ""}${r.notRun ? ", NOT RUN: " + r.notRun : ""}`];
    for (const p of r.sizes || []) out.push(`${String(p.n).padStart(3)} bodies: device ${p.device.toFixed(3)} ms, CPU ${p.cpu.toFixed(3)} ms, within ${p.agree.direction.toExponential(1)}`);
    for (const c of CELLS) {
        const d = cell(r, c); if (!d) continue;
        out.push(`${c.key} (${d.bodies} bodies): NeDO ${ITERS.map((k) => (d.times[`NEDO-${k}`] || 0).toFixed(2)).join(" / ")} ms a step; L-BFGS gets ${ITERS.map((k) => (d.around[k].over ? d.around[k].over.count : "no count")).join(" / ")} iterations`);
        for (const id of wanted(d)) if (d.arms[id]) out.push(`  ${id}: median gap ${d.arms[id].median === null ? "none" : d.arms[id].median.toExponential(3)}`);
    }
    for (const [k, v] of Object.entries(r.energy || {})) out.push(`${k}: energy ${v.energy.toExponential(1)}, gradient ${v.gradient.toExponential(1)}, difference ${v.difference.toExponential(1)}, pressed on ${v.pressed} of ${v.probes}`);
    if (!r.smoke && r.checks) { for (const q of r.checks) out.push(`${q.pass ? "check" : "CHECK FAILED"} ${q.id}: ${q.what}`); for (const p of r.parts || []) out.push(`${p.yes ? "YES" : "NO "} ${p.name} -- ${p.detail}`); out.push("VERDICT: " + r.verdict); }
    return out;
}
