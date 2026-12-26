// WebGLEngine/tools/ship/headToHead195.mjs -- Round H195 (brain/HEAD_TO_HEAD.md): why H178's rigid reference converges on nothing, and whether its
// answer is the minimum anyway. Everything here is float64 and deterministic, so this box reads what Greener would.
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as X from "./headToHead178.mjs";
import * as H96 from "./headToHead96.mjs";
import * as H194 from "./headToHead194.mjs";
import { rigidBench } from "../../physics/learned/nedoRigidFast.mjs";

/** H194's own run shape, so the graded steps are the same ones. */
export const STEPS = 240, STRIDE = 6, GRADED = STEPS / STRIDE;
/** The reference H194 used, and the patient pass: H116's fallback settings, run from the reference's own answer the way H193's minimise runs them. */
export const BASE = H96.REFERENCES.h116, PATIENT = BASE.fallback;
/** The bars, registered before the run. */
export const SETTLED = 1e-9, FLOOR_FACTOR = 20, BELOW = 100, CONVERGED = 0.995, RECHECK = 1e-12;
/** H194's cells. */
export const CELLS = Object.freeze([
    Object.freeze({ key: "CHAIN", hinged: true, make: () => R.chainWorld() }),
    Object.freeze({ key: "HEAP", hinged: false, make: () => R.heapWorld() }),
    Object.freeze({ key: "CHAIN48", hinged: true, make: () => R.chainWorld(48, 12) })]);
export const CLOTH = H96.SCENES, CLOTH_STEP = 12;

/** The fall from the reference's energy to the patient pass's, as a share of the reference's own. Negative where the patient pass ended HIGHER,
 *  which it does by a few last bits; the part reads it as an upper bound, so the sign must survive. Its own function so the gate can test it. */
export const fellOf = (eBase, ePatient) => (Math.abs(eBase) > 0 ? (eBase - ePatient) / Math.abs(eBase) : 0);
/** The smallest gradient double precision can reach at a minimum of energy E whose largest curvature is k: sqrt(2 eps |E| k). */
export const floorOf = (energy, curvature) => Math.sqrt(2 * Number.EPSILON * Math.abs(energy) * curvature);
/** The convergence test this round proposes: the registered bar, or the floor if the floor is above it. */
export const settledBar = (energy, curvature) => Math.max(BASE.accept, FLOOR_FACTOR * floorOf(energy, curvature));

/** The largest diagonal curvature at y, by central differences on the gradient. */
export function curvatureAt(bench, y, h = 1e-6) {
    let top = 0;
    for (let i = 0; i < y.length; i++) {
        const up = Float64Array.from(y), dn = Float64Array.from(y);
        up[i] += h; dn[i] -= h;
        top = Math.max(top, Math.abs((bench.evaluate(up).grad[i] - bench.evaluate(dn).grad[i]) / (2 * h)));
    }
    return top;
}

/** One graded step of one cell: the reference AS H194 CHOSE IT (its own referenceOf: two solves, from the free-motion target and from the start,
 *  the lower kept), the patient pass from that answer, the energies, the curvature and the floor. */
export function readStep(world, problem) {
    const n = 6 * world.n;
    const base = H194.referenceOf(world, problem), again = H194.referenceOf(world, problem);
    const from = rigidBench(world, problem.ctx, base.pose);
    // AMENDED before the run: the patient pass runs from THREE starts, because from the reference's own answer it does 0 to 6 iterations -- the line
    // search cannot lower the energy in the last bits -- which on its own is near enough to no test. From the target and the start it does 127 to 467.
    const starts = [["answer", base.pose], ["target", problem.target], ["start", problem.start]];
    const patients = starts.map(([who, at]) => {
        const r = X.rigidLbfgs(world, problem, at, PATIENT, rigidBench(world, problem.ctx, at));
        return { who, iterations: r.iterations, gmax: r.gmax, energy: rigidBench(world, problem.ctx, r.pose).evaluate(new Float64Array(n)).total };
    });
    const zero = new Float64Array(n), eBase = from.evaluate(zero).total, ePatient = Math.min(...patients.map((q) => q.energy));
    const curvature = curvatureAt(from, zero), floor = floorOf(eBase, curvature);
    return {
        gmax: base.gmax, converged: base.converged, iterations: base.iterations,
        same: base.pose.pos.every((v, i) => v === again.pose.pos[i]) && base.pose.quat.every((v, i) => v === again.pose.quat[i]),
        energy: eBase, patientEnergy: ePatient,
        // how much lower the patient pass got, as a share of the energy. Negative would mean it went UP, which the pass never keeps.
        fell: fellOf(eBase, ePatient),
        curvature, floor, bar: settledBar(eBase, curvature), overFloor: floor > 0 ? base.gmax / floor : 0,
        patients: patients.map(({ who, iterations, gmax, energy }) => ({ who, iterations, gmax, energy })),
        patientIterations: Math.max(...patients.map((q) => q.iterations)), pose: base.pose,
    };
}

/** A cell: its graded steps, run exactly as H194 ran them. */
export function readCell(cell, say = () => {}, steps = STEPS) {
    const world = cell.make(), state = R.rigidState(world), rows = [];
    for (let i = 0; i < steps; i++) {
        const problem = R.rigidProblem(world, state);
        // H194 grades at i % STRIDE === 0 -- steps 0, 6, 12 .. 234 -- and advances by the reference's answer whether it graded or not
        if (i % STRIDE === 0) { const row = readStep(world, problem); rows.push(row); R.rigidFinish(world, state, row.pose); if (rows.length % 10 === 0) say(`${cell.key} ${rows.length} of ${Math.ceil(steps / STRIDE)} graded steps`); }
        else R.rigidFinish(world, state, H194.referenceOf(world, problem).pose);
    }
    return { key: cell.key, hinged: cell.hinged, bodies: world.n, rows: rows.map(({ pose, ...r }) => r) };
}

/** A cloth scene at CLOTH_STEP, read the same way: lbfgs reports its own energy, so no second bench is needed. */
export function readCloth(name, step = CLOTH_STEP) {
    const scene = H96.sceneOf(name), model = H96.modelOf(scene);
    let x = Float64Array.from(scene.rest); const v = new Float64Array(x.length);
    let r = null, p = null;
    for (let n = 0; n < step; n++) { p = H96.stepProblem(scene, x, v, n); r = H96.lbfgs(model, p.ctx, p.x0, BASE); x = Float64Array.from(r.x); }
    // H96's lbfgs reports its energy but no gradient array, so the curvature comes from SECOND differences of the energy, along the free
    // coordinates only (a pinned vertex is held, so its curvature is not one the solver ever walks). h is 1e-5: with 1e-6 the second
    // difference of an energy of this size is lost in the last bits.
    const still = { ...BASE, maxIterations: 0 }, E = (y) => H96.lbfgs(model, p.ctx, y, still).E, h = 1e-5, E0 = E(r.x);
    let top = 0;
    for (let i = 0; i < r.x.length; i++) {
        if (scene.pinned[(i / 3) | 0]) continue;
        const up = Float64Array.from(r.x), dn = Float64Array.from(r.x);
        up[i] += h; dn[i] -= h;
        top = Math.max(top, Math.abs((E(up) - 2 * E0 + E(dn)) / (h * h)));
    }
    return { name, gmax: r.gmax, converged: r.converged, energy: r.E, curvature: top, floor: floorOf(r.E, top), accept: BASE.accept };
}

/** H194's record, by its own fingerprint. */
export function h194Record() {
    const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../brain/rig-results/head-to-head194.json");
    const bytes = fs.readFileSync(file);
    return { sha: crypto.createHash("sha256").update(bytes).digest("hex"), record: JSON.parse(bytes.toString("utf8")) };
}
/** Does re-solving the reference reproduce H194's recorded median gaps? Reads the record; writes nothing. */
export function medianOf(a) { const s = a.filter((v) => v !== null).slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }

export const rateOf = (cell) => cell.rows.filter((r) => r.converged).length / cell.rows.length;
export const floorRateOf = (cell) => cell.rows.filter((r) => r.gmax <= r.bar).length / cell.rows.length;

export function checks(r) {
    const cells = r.cells || [], hinged = cells.filter((c) => c.hinged);
    const every = (f) => cells.length === CELLS.length && cells.every(f);
    return [
        { id: 1, pass: every((c) => c.rows.every((q) => q.same)), what: "the reference's answer at every graded step reproduces bit for bit on a second pass" },
        { id: 2, pass: PATIENT.memory > BASE.memory && PATIENT.restarts > BASE.restarts && PATIENT.stall > BASE.stall && every((c) => c.rows.every((q) => q.patients.length === 3 && q.patients.every((v) => Number.isInteger(v.iterations)) && q.patientIterations > 0)),
            what: `the patient pass is more patient than the base (memory ${PATIENT.memory} over ${BASE.memory}, restarts ${PATIENT.restarts} over ${BASE.restarts}, stall ${PATIENT.stall} over ${BASE.stall}), ran from all three starts at every graded step, and at least one of the three took an iteration there` },
        { id: 3, pass: every((c) => c.rows.length === GRADED), what: `every cell read ${GRADED} graded steps at a stride of ${STRIDE} over ${STEPS}, as H194 did` },
        { id: 4, pass: every((c) => c.rows.every((q) => Number.isFinite(q.energy) && Number.isFinite(q.curvature) && q.curvature > 0)) && hinged.length === 2,
            what: "the curvature is finite and above zero at every graded step, and the energy finite" },
        { id: 5, pass: r.h194 === r.h194OnDisk && typeof r.h194 === "string" && r.h194.length === 64, what: "H194's record read from disk is the one on this branch, by its own SHA-256" },
    ];
}

export const PARTS = Object.freeze(["THE ANSWER IS SETTLED", "THE FLOOR EXPLAINS THE STALL", "THE BAR IS BELOW THE FLOOR", "THE FLOOR TEST WEIGHS EVERY CELL", "CLOTH IS UNAFFECTED"]);
export function partsOf(r) {
    const cells = r.cells || [], hinged = cells.filter((c) => c.hinged), cloth = r.cloth || [];
    return [
        { name: PARTS[0], yes: cells.length === CELLS.length && cells.every((c) => c.rows.every((q) => q.fell <= SETTLED)) },
        { name: PARTS[1], yes: hinged.length === 2 && hinged.every((c) => c.rows.every((q) => q.gmax <= FLOOR_FACTOR * q.floor)) },
        { name: PARTS[2], yes: hinged.length === 2 && hinged.every((c) => c.rows.every((q) => q.floor >= BELOW * BASE.accept)) },
        { name: PARTS[3], yes: cells.length === CELLS.length && cells.every((c) => floorRateOf(c) >= CONVERGED) },
        { name: PARTS[4], yes: cloth.length === CLOTH.length && cloth.every((q) => q.floor < BASE.accept && q.converged) },
    ];
}
export function verdictOf(r) {
    const bad = checks(r).find((c) => !c.pass);
    return bad ? `NOT WEIGHED (check ${bad.id}: ${bad.what})` : partsOf(r).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ");
}

export function report(r) {
    const out = [];
    for (const c of r.cells || []) {
        const g = c.rows.map((q) => q.gmax), f = c.rows.map((q) => q.floor), o = c.rows.map((q) => q.overFloor), fell = c.rows.map((q) => q.fell);
        out.push(`${c.key} (${c.bodies} bodies, ${c.hinged ? "hinged" : "loose"}): converged on the absolute bar ${(100 * rateOf(c)).toFixed(2)}%, on the floor bar ${(100 * floorRateOf(c)).toFixed(2)}%`);
        out.push(`  largest gradient ${Math.min(...g).toExponential(2)} to ${Math.max(...g).toExponential(2)}; floor ${Math.min(...f).toExponential(2)} to ${Math.max(...f).toExponential(2)}; over the floor ${Math.min(...o).toFixed(2)} to ${Math.max(...o).toFixed(2)} times`);
        out.push(`  the patient pass lowered the energy by ${Math.min(...fell).toExponential(2)} to ${Math.max(...fell).toExponential(2)} of it (the bar is ${SETTLED})`);
        for (const who of ["answer", "target", "start"]) {
            const it = c.rows.map((q) => q.patients.find((v) => v.who === who).iterations);
            out.push(`  patient from the ${who}: ${Math.min(...it)} to ${Math.max(...it)} iterations`);
        }
    }
    for (const q of r.cloth || []) out.push(`${q.name} cloth at step ${CLOTH_STEP}: largest gradient ${q.gmax.toExponential(2)}, ${q.converged ? "CONVERGED" : "stall"}; energy ${Math.abs(q.energy).toExponential(2)}, curvature ${q.curvature.toExponential(2)}, floor ${q.floor.toExponential(2)} against the bar ${q.accept}`);
    for (const c of checks(r)) out.push(`${c.pass ? "check" : "CHECK FAILED"} ${c.id}: ${c.what}`);
    for (const p of partsOf(r)) out.push(`${p.yes ? "YES" : "NO "} ${p.name}`);
    out.push(`VERDICT: ${verdictOf(r)}`);
    return out;
}
