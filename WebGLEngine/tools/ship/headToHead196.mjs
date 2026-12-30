// WebGLEngine/tools/ship/headToHead196.mjs -- Round H196 (brain/HEAD_TO_HEAD.md): H194 weighed with the finishing pass it left out, and L-BFGS's longest
// timed count held against NeDO's times. H194's gaps and times are read from its record; everything computed here is float64. The gate is
// headToHead196-selfcheck.mjs, the command headToHead196Cmd.mjs.
"use strict";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as X from "./headToHead178.mjs";
import * as H from "./headToHead194.mjs";
import { h194Record } from "./headToHead195.mjs";

/** The bars, registered before the run. */
export const BARS = Object.freeze({ accept: 1e-8, finished: 0.995, room: 1e-9, port: 0.1, lbfgs: 1e-6, tiny: 1e-12, negative: -1e-6 });
/** The longest L-BFGS count H194 timed, the NeDO count recomputed here, and H194's one equal-time arm. */
export const LONGEST = H.CURVE.at(-1), PORT = 5, ARM = Object.freeze({ cell: "CHAIN48", id: "OVER-5", count: 112 });
export const record = h194Record;

/** The finishing pass: H178's minimise (rigidLbfgs with no configuration of its own) from a pose. */
export const finish = (world, problem, from) => X.rigidLbfgs(world, problem, from);

/** One graded step: { gmax, converged, h194, room, above, roads, gaps: { "NEDO-5", "LBFGS-160", ... } }. base: H194's answer; answers: { ARM: pose }. */
export function gradeStep(world, problem, base, answers) {
    const E = (a, b) => R.rigidDifference(world, a, b, problem.ctx), done = finish(world, problem, base.pose), other = finish(world, problem, problem.target);
    const room = E(problem.target, done.pose);
    return {
        gmax: done.gmax, converged: done.gmax <= BARS.accept, h194: base.gmax, room, above: E(base.pose, done.pose), roads: E(other.pose, done.pose),
        gaps: Object.fromEntries(Object.entries(answers).map(([id, pose]) => [id, X.gapOf({ above: E(pose, done.pose), room })])),
    };
}

/** A cell, run as H194's sameProblems ran it: H194's reference advances the world, every STRIDE-th step is graded, NeDO keeps its history. */
export function readCell(cell, W, { steps = H.STEPS, log = null } = {}) {
    const world = cell.make(), s = R.rigidState(world), memory = { past: null, logScale: null }, rows = [];
    for (let k = 0; k < steps; k++) {
        const p = R.rigidProblem(world, s), nedo = R.rigidIterate(world, memory, p, W, PORT), base = H.referenceOf(world, p);
        if (k % H.STRIDE === 0) {
            const answers = { [`NEDO-${PORT}`]: nedo, [`LBFGS-${LONGEST}`]: H.lbfgsAt(world, p, LONGEST) };
            if (cell.key === ARM.cell) answers[ARM.id] = H.lbfgsAt(world, p, ARM.count);
            rows.push(gradeStep(world, p, base, answers));
        }
        R.rigidFinish(world, s, base.pose);
        if (log && k % 60 === 59) log(`${cell.key} step ${k + 1} of ${steps}`);
    }
    return { bodies: world.n, rows };
}

export const finishedRate = (c) => c.rows.filter((q) => q.converged).length / c.rows.length;
export const medianGap = (c, id) => H.medianOf(c.rows.map((q) => q.gaps[id]));
/** The largest difference between gaps computed here and gaps on record, as a share of the recorded one, past `tiny`; Infinity where only one has a gap. */
export function apart(here, there, tiny = 0) {
    if (here.length !== there.length || !here.length) return Infinity;
    return Math.max(...here.map((g, i) => { const h = there[i]; if (g === null || h === null) return g === h ? 0 : Infinity; const d = Math.max(0, Math.abs(g - h) - tiny); return d === 0 ? 0 : d / Math.abs(h); }));
}
/** The same comparison with the record moved by one graded step: a control, which has to miss. */
export const misaligned = (here, there) => apart(here.slice(1).filter((g, i) => g !== null && there[i] !== null), there.slice(0, -1).filter((h, i) => h !== null && here[i + 1] !== null));
/** H194's record with its reference's count of converged steps replaced by the finished one, and nothing else. */
export const rejudged = (rec, cells) => ({ ...rec, cells: Object.fromEntries(Object.entries(rec.cells).map(([k, d]) => [k, { ...d, converged: cells[k] ? cells[k].rows.filter((q) => q.converged).length : 0 }])) });
/** The NeDO counts whose recorded time is at least the recorded time of LONGEST: [{ k, ms, lbfgs, nedo }] (both medians). */
export function dearer(rec, key, c) {
    const d = rec.cells[key], t = d.curve.find((p) => p[0] === LONGEST)[1];
    return H.ITERS.filter((k) => d.times[`NEDO-${k}`] >= t).map((k) => ({ k, ms: d.times[`NEDO-${k}`], lbfgsMs: t, nedo: d.arms[`NEDO-${k}`].median, lbfgs: medianGap(c, `LBFGS-${LONGEST}`) }));
}

/** L-BFGS closer than NeDO; no median is not a win. */
export const closer = ({ lbfgs, nedo }) => Number.isFinite(lbfgs) && Number.isFinite(nedo) && lbfgs < nedo;

/** r: { sha, onDisk, record, cells: { KEY: readCell() } } */
export function checks(r) {
    const cell = (k) => (r.cells || {})[k], every = (f) => H.CELLS.every((c) => cell(c.key) && f(cell(c.key), c.key));
    const port = (c, k) => apart(c.rows.map((q) => q.gaps[`NEDO-${PORT}`]), r.record.cells[k].arms[`NEDO-${PORT}`].gaps);
    const moved = (c, k) => misaligned(c.rows.map((q) => q.gaps[`NEDO-${PORT}`]), r.record.cells[k].arms[`NEDO-${PORT}`].gaps);
    const arm = cell(ARM.cell) ? apart(cell(ARM.cell).rows.map((q) => q.gaps[ARM.id]), r.record.cells[ARM.cell].arms[ARM.id].gaps, BARS.tiny) : Infinity;
    const list = (f) => H.CELLS.map((c) => `${c.key} ${cell(c.key) ? f(cell(c.key), c.key) : "-"}`).join(", ");
    return [
        { id: 1, pass: typeof r.sha === "string" && r.sha.length === 64 && r.sha === r.onDisk && r.record.checks.filter((q) => !q.pass).map((q) => q.id).join() === "2", what: "H194's record is the one on this branch, and its second check is the only one it failed" },
        { id: 2, pass: every((c) => finishedRate(c) >= BARS.finished), what: `the finished reference is at or under ${BARS.accept} on ${100 * BARS.finished}% of each cell's graded steps (${list((c) => (100 * finishedRate(c)).toFixed(2) + "%")})` },
        { id: 3, pass: every((c, k) => port(c, k) <= BARS.port && moved(c, k) > BARS.port) && arm <= BARS.lbfgs, what: `these are H194's problems: NeDO's gaps at ${PORT} within ${100 * BARS.port}% of the recorded ones (${list((c, k) => port(c, k).toExponential(1))}; moved by one step ${list((c, k) => moved(c, k).toExponential(1))}), L-BFGS's at ${ARM.count} within ${BARS.lbfgs} (${arm.toExponential(1)})` },
        { id: 4, pass: every((c) => c.rows.length === H.STEPS / H.STRIDE && c.rows.every((q) => [q.gmax, q.room, q.above, q.roads].every(Number.isFinite) && Object.values(q.gaps).every((g) => g === null || (Number.isFinite(g) && g >= BARS.negative)))), what: `everything finite, ${H.STEPS / H.STRIDE} graded steps a cell, no gap under ${BARS.negative}` },
        { id: 5, pass: every((c) => c.rows.every((q) => Math.abs(q.roads) <= BARS.room * Math.max(q.room, X.FLOOR_J))), what: `both roads to the bottom end at the same energy to ${BARS.room} of the step's room` },
    ];
}
export function partsOf(r) {
    const cells = r.cells, worst = Math.max(...H.CELLS.flatMap((c) => cells[c.key].rows.map((q) => Math.abs(q.above) / Math.max(q.room, X.FLOOR_J)))), again = H.verdictOf(rejudged(r.record, cells));
    return [
        { name: "H194'S GAPS STAND", yes: worst <= BARS.room, detail: `its answer is within ${worst.toExponential(1)} of the room of the finished one, the bar ${BARS.room}` },
        { name: "H194 WEIGHED", yes: !again.startsWith("NOT WEIGHED"), detail: again },
        ...H.CELLS.map((c) => { const l = dearer(r.record, c.key, cells[c.key]); return { name: `L-BFGS CLOSER FOR LESS on ${c.key}`, yes: l.length > 0 && l.every((q) => closer(q)), detail: l.length ? l.map((q) => `${LONGEST} iterations in ${q.lbfgsMs.toFixed(2)} ms at ${(q.lbfgs ?? NaN).toExponential(2)}, NeDO's ${q.k} in ${q.ms.toFixed(2)} ms at ${q.nedo.toExponential(2)}`).join("; ") : `no NeDO count costs as much as ${LONGEST} iterations` }; }),
    ];
}
export function verdictOf(r) {
    const bad = checks(r).find((c) => !c.pass);
    return bad ? `NOT WEIGHED (check ${bad.id}: ${bad.what})` : partsOf(r).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ");
}
export function report(r) {
    const out = [], range = (l) => `${Math.min(...l).toExponential(1)} to ${Math.max(...l).toExponential(1)}`;
    for (const [k, c] of Object.entries(r.cells)) out.push(`${k}: largest gradient ${range(c.rows.map((q) => q.h194))} as H194 left it, ${range(c.rows.map((q) => q.gmax))} finished; median gaps ${Object.keys(c.rows[0].gaps).map((id) => `${id} ${(medianGap(c, id) ?? NaN).toExponential(2)}`).join(", ")}`);
    if (H.CELLS.every((c) => r.cells[c.key])) { for (const c of checks(r)) out.push(`${c.pass ? "check" : "CHECK FAILED"} ${c.id}: ${c.what}`); for (const p of partsOf(r)) out.push(`${p.yes ? "YES" : "NO "} ${p.name} -- ${p.detail}`); out.push("VERDICT: " + verdictOf(r)); }
    return out;
}
