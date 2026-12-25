// WebGLEngine/tools/flyDayStage7Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayDirection-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 15.
//
//   node tools/flyDayStage7Agg.mjs <run json>
//
// THE ONE READER OF STAGE 7 (section 15.3), committed before the circuit is fetched and before the registered run. The run is tools/flyDayDirectionRun.mjs's; the circuit, the fetch's record, the
// loom circuit, the retinotopy file and Part 48's run are read from their places (brain/flyDayDirection.DIRECTION.files). The run file's checks come first (the registered run: 15.2's 30 flights in
// order, whole); a failed check means nothing is weighed. Whether the run's modules are the files as they are now is reported, not checked (a later edit does not unmake the run).
//   * FETCH (integrity): brain/flyDayDirection.fetchCheck -- the tables' sha256 against PROVENANCE.md's, the extract run twice (the same circuit but for its fetchedAt), the committed circuit that circuit,
//     its types the five, its LC4-onto-DNp04 edges lc4-loom-circuit.json's, its LC4 cells the retinotopy file's.
//   * GF-SAME (integrity): each flight's Giant Fiber spikes, first-spike and takeoff frames with the LC4 layer equal those without it, on all 30.
//   * GRADIENT: Spearman's rho between a right LC4 cell's calibrated azimuth (Part 48) and its synapses onto the right DNp02 (rho02) and DNp11 (rho11), over the right LC4 cells inside Part 48's map:
//     rho02 <= -0.3 and rho11 >= +0.3.
//   * FRONT: the read-out (flyDayDirection.readOut, the weights applied HERE) BACKWARD on at least 9 of the 10 FRONT looms. REAR: FORWARD on at least 9 of the 10 REAR looms.
//   * Predicted: FLAT (|rho| < 0.3 for the Giant Fiber, DNp01, and for DNp04).
//   * Reported: the SIDE looms' calls; each flight's D for the four DNs, its call and its window; rho over the frame's LC4 units by frame x; the left side's rho (mirrored); each DN's synapses from the
//     right LC4 cells; the DN cells.
// THE VERDICT (15.3): FETCH or GF-SAME missed: NOT WEIGHED. Otherwise SUPPORTED iff GRADIENT, FRONT and REAR hold, else NOT SUPPORTED.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Dir from "../brain/flyDayDirection.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const f3 = (x) => (x === null || x === undefined ? "none" : (x >= 0 ? "+" : "") + x.toFixed(3)), fe = (x) => (x === null ? "none" : x.toExponential(4));
const holds = (x) => (x ? "HOLDS" : "MISSES"), came = (x) => (x ? "CAME" : "DID NOT COME");

/** The run file's checks: [{ name, held, detail }]. The registered run: its round, the try-out flag off, 15.2's 30 flights in order with their geometry, every frame's activities for every unit. */
export function runChecks(run, retino) {
    const out = [], add = (name, held, detail = "") => out.push({ name, held: !!held, detail }), want = Dir.flights7Of(false), fl = (run && Array.isArray(run.flights)) ? run.flights : [];
    add("the file is stage 7's node run", run && run.round === "fly-day-stage7" && run.section === 15 && run.path === "node", run ? `${run.round}, section ${run.section}` : "none");
    add("it is the registered run, not the try-out", run && run.tryout === false);
    add("it holds 15.2's 30 flights in order", fl.length === want.length && want.every((w, i) => fl[i].seed === w.seed && fl[i].arm === w.arm), `${fl.length} flights`);
    add("each flight's geometry is its seed's LOOM at its arm's azimuth", fl.length === want.length && fl.every((x) => { const s = Dir.directionSpec(x.seed, x.arm); return x.az === s.az && x.el === s.el && x.speed === s.speed; }));
    const nU = run && run.units && Array.isArray(run.units.lc4) ? run.units.lc4.length : 0;
    add("each flight has both runs, whole (one with the layer, one without), and the layer's activities at every frame for every unit", nU > 0 && fl.length > 0 && fl.every((x) => x.withLayer && x.withoutLayer && x.withLayer.layer === true && x.withoutLayer.layer === false && x.withLayer.frames === x.frames && x.withoutLayer.frames === x.frames
        && Array.isArray(x.acts) && x.acts.length === x.frames && x.acts.every((a) => Array.isArray(a) && a.length === nU && a.every((v) => Number.isFinite(v) && v >= 0)) && x.leadFrames >= 0), `${nU} LC4 units`);
    const now = Dir.lc4Units(retino).units, same = nU === now.length && run.units.lc4.every((u, i) => u.bodyId === now[i].bodyId && Object.is(u.x, now[i].x) && Object.is(u.y, now[i].y));
    add("the run's LC4 units are flyDayDirection.lc4Units' as it is now", same, `${nU} in the run, ${now.length} now`);
    return out;
}

/**
 * The reading: { lines, verdict, rows }. inputs: { run, runPath, circuitText, record, loom, retino, part48, modulesNow (the run's modules' sha256 as the files are now) }. Pure.
 */
export function readStage7({ run, runPath = "the run", circuitText, record, loom, retino, part48, modulesNow }) {
    const lines = [`[flyDayStage7Agg] stage 7 (section 15): ${runPath}, ${Dir.DIRECTION.files.circuit}`];
    const checks = runChecks(run, retino);
    lines.push("THE RUN FILE:"); for (const c of checks) lines.push(`  ${c.held ? "ok    " : "FAILED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    if (!checks.every((c) => c.held)) { lines.push("VERDICT: NOT WEIGHED (the run file's checks failed)"); return { lines, verdict: "NOT WEIGHED", rows: null }; }
    const stale = Object.keys(run.modules).filter((m) => run.modules[m] !== modulesNow[m]);
    lines.push(`  the run's modules are the files as they are now: ${stale.length ? `NO (${stale.join(", ")})` : "yes"} (reported, not checked)`);
    const fetch = Dir.fetchCheck({ circuitText, record, loom, retino });
    lines.push(`FETCH (integrity) ${holds(fetch.held)}`); for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const pairs = run.flights.map((x) => ({ with: { seed: x.seed, arm: x.arm, ...x.withLayer }, without: { seed: x.seed, arm: x.arm, ...x.withoutLayer } })), gfSame = Dir.gfSameOf(pairs);
    lines.push(`GF-SAME (integrity) ${holds(gfSame.held)}: the Giant Fiber's spikes, first-spike and takeoff frames with the LC4 layer equal those without it on ${gfSame.same} of ${gfSame.of}`);
    if (!fetch.held || !gfSame.held) { lines.push("VERDICT: NOT WEIGHED (an integrity row missed)"); return { lines, verdict: "NOT WEIGHED", rows: null }; }
    const circuit = JSON.parse(circuitText), ids = run.units.lc4.map((u) => u.bodyId), W = Object.fromEntries(Dir.DIRECTION.dns.map((t) => [t, Dir.weightsOf(circuit, ids, t)]));
    const reads = run.flights.map((x) => ({ x, r: Dir.readOut({ acts: x.acts, leadFrames: x.leadFrames, firstSpikeFrame: x.withLayer.firstSpikeFrame }, W) }));
    const callsOf = (arm) => reads.filter((q) => q.x.arm === arm).map((q) => q.r.call), gradient = Dir.gradientOf(circuit, part48), b = Dir.DIRECTION.bounds;
    const rows = Dir.rowsOf({ fetch, gfSame, gradient, calls: { front: callsOf("front"), rear: callsOf("rear") } }), r = gradient.rho;
    lines.push(`GRADIENT ${holds(rows.GRADIENT)}: over the ${gradient.n} right LC4 cells inside Part 48's map, rho02 ${f3(r.DNp02)} (bound <= ${b.rho02Max}) and rho11 ${f3(r.DNp11)} (bound >= +${b.rho11Min})`);
    lines.push(`FRONT ${holds(rows.FRONT)}: BACKWARD on ${rows.backwardOnFront} of ${callsOf("front").length} FRONT looms (bound ${b.frontMin}); the calls ${callsOf("front").join(", ")}`);
    lines.push(`REAR ${holds(rows.REAR)}: FORWARD on ${rows.forwardOnRear} of ${callsOf("rear").length} REAR looms (bound ${b.rearMin}); the calls ${callsOf("rear").join(", ")}`);
    lines.push(`FLAT (predicted) ${came(rows.FLAT)}: rho for the Giant Fiber (DNp01) ${f3(r.DNp01)}, for DNp04 ${f3(r.DNp04)} (predicted |rho| < ${b.flatAbs} for both)`);
    lines.push(`VERDICT: ${rows.verdict}`);
    lines.push("REPORTED:");
    const side = callsOf("side"), cnt = (c) => side.filter((x) => x === c).length;
    lines.push(`  SIDE (azimuth 60): BACKWARD ${cnt("BACKWARD")}, FORWARD ${cnt("FORWARD")}, NONE ${cnt("NONE")} of ${side.length}; the calls ${side.join(", ")}`);
    lines.push("  each flight (arm seed: D for DNp02, DNp11, DNp01, DNp04; the call; the window from the lead's end to the first spike; the takeoff frame):");
    for (const { x, r: q } of reads) lines.push(`    ${x.arm.padEnd(5)} ${x.seed}: ${fe(q.D.DNp02)} ${fe(q.D.DNp11)} ${fe(q.D.DNp01)} ${fe(q.D.DNp04)}  ${q.call}${q.why ? ` (${q.why})` : ""}  frames ${q.from} to ${q.to}  takeoff ${x.withLayer.takeoffFrame}`);
    const xs = run.units.lc4.map((u) => u.x);
    lines.push(`  rho over the ${ids.length} frame LC4 units by frame x (larger x is more frontal): ${Dir.DIRECTION.dns.map((t) => `${t} ${f3(Dir.spearman(xs, Array.from(W[t])))}`).join(", ")}`);
    const left = Dir.gradientOf(circuit, part48, { side: "L" });
    lines.push(`  the left side (mirrored: -az), over its ${left.n} LC4 cells inside Part 48's map, onto the left DNs: ${Dir.DIRECTION.dns.map((t) => `${t} ${f3(left.rho[t])}`).join(", ")}`);
    const all = retino.cells.filter((c) => c.type === "LC4" && c.side === "R").map((c) => c.bodyId);
    for (const t of Dir.DIRECTION.dns) {
        const wa = Array.from(Dir.weightsOf(circuit, all, t)), wf = Array.from(W[t]), sum = (v) => v.reduce((s, y) => s + y, 0), nz = (v) => v.filter((y) => y > 0).length;
        lines.push(`  ${t} (right soma): synapses from the ${all.length} right LC4 cells ${sum(wa)} (from ${nz(wa)} cells); from the ${gradient.n} in Part 48's map ${gradient.totals[t]} (${gradient.nonzero[t]}); from the ${wf.length} frame units ${sum(wf)} (${nz(wf)})`);
    }
    lines.push(`  the DN cells: ${circuit.neurons.filter((n) => n.type !== "LC4").map((n) => `${n.type} ${n.bodyId} ${n.instance} (${n.somaSide})`).join("; ")}`);
    lines.push(`  the circuit: ${circuit.neuronCount} neurons, ${circuit.edgeCount} edges; the run took ${run.seconds} s`);
    return { lines, verdict: rows.verdict, rows };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const runPath = process.argv[2];
    if (!runPath) { console.error("usage: node tools/flyDayStage7Agg.mjs <run json>"); process.exit(2); }
    const F = Dir.DIRECTION.files, read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8"), run = JSON.parse(fs.readFileSync(runPath, "utf8"));
    if (run.tryout) { console.error("[flyDayStage7Agg] this is a try-out file, not the registered run: nothing is read"); process.exit(2); }
    const modulesNow = Object.fromEntries(Object.keys(run.modules || {}).map((m) => [m, createHash("sha256").update(fs.readFileSync(path.join(ENG, m))).digest("hex")]));
    const r = readStage7({ run, runPath, circuitText: read(F.circuit), record: JSON.parse(read(F.fetch)), loom: JSON.parse(read(F.loomCircuit)), retino: JSON.parse(read(F.retinotopy)),
        part48: JSON.parse(read(F.part48)), modulesNow });
    for (const l of r.lines) console.log(l);
}
