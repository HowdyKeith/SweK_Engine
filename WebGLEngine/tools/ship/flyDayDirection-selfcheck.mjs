// WebGLEngine/tools/ship/flyDayDirection-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 7 (brain/FLY_DAY_DEMO_WIP.md section 15): brain/flyDayDirection.mjs (the LC4 units,
// the layer against the reference model's own maps, the weights, the read-out, Spearman's rho, the flights, the reader's arithmetic), the runner tools/flyDayDirectionRun.mjs (its pure parts, a try-out
// pair), the reader tools/flyDayStage7Agg.mjs (on scripted files: a made-up circuit, made-up activities) and the fetch tools/flyDayDirectionFetch.mjs (its pure parts; its main is never run here).
// EVERY FLIGHT RUN HERE IS ON A TRY-OUT SEED (101 to 105, named in this file): nothing here runs a registered flight. No circuit with LC4-to-DNp02 or -DNp11 synapses is read: the weights are made up.
// SABOTAGE LOG: tools/flyDayDirectionSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const near = (a, b, tol = 1e-12) => a !== null && b !== null && Math.abs(a - b) <= tol;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const TRYOUT = Object.freeze([101, 102, 103, 104, 105]), REGISTERED = Object.freeze(range(91, 100));   // written here, not taken from the module

const Dir = await import("../../brain/flyDayDirection.mjs");
const M = await import("../../brain/flyEmdLplc2Gf.mjs");
const D = await import("../../brain/flyDay.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const Cpu = await import("../../brain/flyDayCpuEye.mjs");
const { createFastModel } = await import("../../brain/flyModelFast.mjs");
const RUN = await import("../flyDayDirectionRun.mjs");
const AG = await import("../flyDayStage7Agg.mjs");
const FE = await import("../flyDayDirectionFetch.mjs");
const { loadUnits } = await import("./flyEyeLattice.mjs");
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), S15 = NOTE.slice(NOTE.indexOf("## 15. STAGE 7 REGISTRATION"));
const R = Dir.DIRECTION, RETINO = JSON.parse(read(R.files.retinotopy)), P48 = JSON.parse(read(R.files.part48)), UNITS = loadUnits("R"), L4 = Dir.lc4Units(RETINO);

sec("1. Section 15's fixed choices, in the module and in the note");
ok("the note holds section 15, and the module names it (registered at dc6419fe3)", NOTE.includes("## 15. STAGE 7 REGISTRATION") && R.registration.section === 15 && R.registration.registeredAt === "dc6419fe3"
    && R.registration.note === "brain/FLY_DAY_DEMO_WIP.md");
ok("the rows: FETCH, GF-SAME, GRADIENT, FRONT, REAR; FLAT predicted", eq(R.registration.rows, ["FETCH", "GF-SAME", "GRADIENT", "FRONT", "REAR"]) && eq(R.registration.predicted, ["FLAT"])
    && /\| \*\*FETCH\*\* \(integrity\)/.test(S15) && /\| \*\*GF-SAME\*\* \(integrity\)/.test(S15) && /\| \*\*GRADIENT\*\* \|/.test(S15) && /\| \*\*FRONT\*\* \|/.test(S15) && /\| \*\*REAR\*\* \|/.test(S15) && /\| FLAT \|/.test(S15));
ok("the bounds: rho02 <= -0.3 and rho11 >= +0.3, |rho| < 0.3 for FLAT, at least 9 of 10", eq(R.bounds, { rho02Max: -0.3, rho11Min: 0.3, flatAbs: 0.3, frontMin: 9, rearMin: 9, of: 10 })
    && S15.includes("ρ02 ≤ −0.3 and ρ11 ≥ +0.3") && S15.includes("BACKWARD on at least 9") && S15.includes("FORWARD on at least 9") && S15.includes("\\|ρ\\| < 0.3 for both"));
ok("the azimuths: FRONT 20, SIDE 60, REAR 100", eq(R.az, { front: 20, side: 60, rear: 100 }) && eq(R.arms, ["front", "side", "rear"]) && S15.includes("**FRONT** 20°, **SIDE** 60° (the frame's centre) and **REAR** 100°"));
ok("the seeds: 91 to 100 registered, 101 to 105 try-outs, 86 to 90 the probes' throwaways", eq(R.seeds, REGISTERED) && eq(R.tryoutSeeds, TRYOUT) && eq(R.throwaway, range(86, 90))
    && S15.includes("**The seeds:** 91 to 100, each flown FRONT, SIDE and REAR, so 30 flights. The try-outs are 101 to 105; 86 to 90 were the probes' throwaways"));
ok("no seed is shared with the throwaways or stage 6's (66 to 85)", [...R.seeds, ...R.tryoutSeeds].every((s) => !R.throwaway.includes(s) && !(s >= 66 && s <= 85)) && R.seeds.every((s) => !R.tryoutSeeds.includes(s)));
ok("the fetch's types and tables are 15.2's and PROVENANCE.md's", eq(R.types, ["LC4", "DNp01", "DNp02", "DNp04", "DNp11"]) && eq(R.dns, ["DNp01", "DNp02", "DNp04", "DNp11"])
    && R.backward === "DNp02" && R.forward === "DNp11" && eq(R.flat, ["DNp01", "DNp04"]) && R.side === "R"
    && read("vendor/male-cns/PROVENANCE.md").includes(R.tables.annotations.sha256) && read("vendor/male-cns/PROVENANCE.md").includes(R.tables.weights.sha256)
    && read("vendor/male-cns/PROVENANCE.md").includes(`\`${R.tables.annotations.file}\``) && read("vendor/male-cns/PROVENANCE.md").includes(`\`${R.tables.weights.file}\``) && R.tables.weights.rows === 25568639
    && S15.includes(`\`${R.tables.annotations.file}\``) && S15.includes(`\`${R.tables.weights.file}\``));
ok("the chain is stage 6's: the sky lead, the takeoff on, the LOOM", R.lead === "sky" && R.lead === Cpu.CPU_EYE.lead && R.takeoff === true && R.kind === "loom");
ok("the files' places", eq(R.files, { circuit: "vendor/male-cns/lc4-direction-circuit.json", fetch: "brain/flyDay-stage7.fetch.json", run: "brain/flyDay-stage7.json", loomCircuit: "vendor/male-cns/lc4-loom-circuit.json",
    retinotopy: "vendor/male-cns/giant-fiber-visual-retinotopy.json", part48: "brain/flyLatticeCalibration48Run.json" }) && S15.includes("`vendor/male-cns/lc4-direction-circuit.json`") && S15.includes("`brain/flyDay-stage7.json`"));

sec("2. The LC4 units: latticeUnits' rule on the lobula centroids (15.2), and 15.1's geometry");
const LU = M.latticeUnits(RETINO, { side: "R" }), LP = RETINO.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.lop && Number.isFinite(c.lop.x) && Number.isFinite(c.lop.y));
{
    let k = 0, same = 0;
    for (const c of LP) { const p = Dir.placeAbout(LU.center, c.lop); if (p.x < 0 || p.x > 199 || p.y < 0 || p.y > 149) continue; const u = LU.units[k++]; if (u && u.bodyId === c.bodyId && Object.is(u.x, p.x) && Object.is(u.y, p.y) && Object.is(u.azimuth, p.azimuth) && Object.is(u.elevation, p.elevation)) same++; }
    ok("placeAbout is latticeUnits' arithmetic: on the right LPLC2 cells it gives latticeUnits' 57 units bit for bit", same === 57 && k === 57 && LU.units.length === 57, `${same} of ${LU.units.length}`);
}
ok("the chain's units are latticeUnits' (loadUnits R)", UNITS.length === 57 && UNITS.every((u, i) => Object.is(u.x, LU.units[i].x) && Object.is(u.y, LU.units[i].y)));
ok("the right LC4 cells: 55 with a lobula centroid, 31 inside the frame, 24 dropped", L4.cells === 55 && L4.units.length === 31 && L4.dropped === 24 && eq(L4.center, LU.center), `${L4.units.length} of ${L4.cells}`);
ok("each LC4 unit is inside the frame, a distinct right LC4 cell, at its lobula centroid's place", L4.units.every((u) => u.x >= 0 && u.x <= 199 && u.y >= 0 && u.y <= 149) && new Set(L4.units.map((u) => u.bodyId)).size === 31
    && L4.units.every((u) => { const c = RETINO.cells.find((x) => x.bodyId === u.bodyId); const p = Dir.placeAbout(LU.center, c.lo); return c.type === "LC4" && c.side === "R" && Object.is(p.x, u.x) && Object.is(p.y, u.y); }));
ok("their x runs 10.8 to 187.4 (15.1)", Math.min(...L4.units.map((u) => u.x)).toFixed(1) === "10.8" && Math.max(...L4.units.map((u) => u.x)).toFixed(1) === "187.4");
ok("the left side places its own LC4 cells (they are not the right's)", (() => { const l = Dir.lc4Units(RETINO, { side: "L" }); return l.cells === 71 && l.units.length > 0 && l.units.every((u) => RETINO.cells.find((x) => x.bodyId === u.bodyId).side === "L"); })());
ok("no cell, no units: a side with no LC4 is refused", throws(() => Dir.lc4Units({ cells: RETINO.cells.filter((c) => c.type === "LPLC2") }), /no LC4 cells/));
{
    const p48 = new Map(P48.cells.map((c) => [c.bodyId, c])), az = LU.units.map((u) => p48.get(u.bodyId).az), el = LU.units.map((u) => p48.get(u.bodyId).el);
    const ra = Dir.spearman(LU.units.map((u) => u.azimuth), az), re = Dir.spearman(LU.units.map((u) => u.elevation), el);
    ok("15.1's sign: latticeUnits' azimuth against Part 48's calibrated azimuth, Spearman -0.999; elevation +0.967 (larger frame x is more frontal)", ra.toFixed(3) === "-0.999" && re.toFixed(3) === "0.967", `${ra.toFixed(4)}, ${re.toFixed(4)}`);
}
{
    const eye = F.makeEye(), dirs = B.pixelDirections(eye.axis, { w: 200, h: 150, fovDeg: 118 }), P0 = V.makePose(), dpp = 118 / 200, at = [];
    for (const arm of R.arms) {
        const c = V.bodyAt(P0, R.az[arm], 0, 100, 1).c, d = V.toFly(P0, [c[0] - P0.eye[0], c[1] - P0.eye[1], c[2] - P0.eye[2]]), m = Math.hypot(...d), v = d.map((x) => x / m); let best = -2, bp = -1;   // the fly's frame: x front, y left, z up
        for (let p = 0; p < 200 * 150; p++) { const q = dirs[3 * p] * v[0] + dirs[3 * p + 1] * v[1] + dirs[3 * p + 2] * v[2]; if (q > best) { best = q; bp = p; } }
        const x = bp % 200, y = Math.floor(bp / 200), off = Math.acos(Math.min(1, best)) * 180 / Math.PI, within = L4.units.filter((u) => Math.hypot(u.x - x, u.y - y) * dpp <= 20).length;
        at.push({ arm, x, y, off, within, azel: F.azelOf(v) });
    }
    ok("15.1's frame points: a loom at azimuth 20, 60 and 100 (elevation 0, flyEngineView.bodyAt) is at frame x 150, 99 and 49, row 74, within a degree", eq(at.map((a) => [a.x, a.y]), [[150, 74], [99, 74], [49, 74]]) && at.every((a) => a.off < 1),
        at.map((a) => `${a.arm} (${a.x}, ${a.y}) ${a.off.toFixed(2)} deg`).join("; "));
    ok("bodyAt's azimuth, in the fly's frame, is flyEyeView's (az = atan2(-y, x))", at.every((a, i) => Math.abs(a.azel.az - R.az[R.arms[i]]) < 1e-9 && Math.abs(a.azel.el) < 1e-9));
    ok("within 20 degrees of each lie 3, 3 and 4 LC4 units (15.1)", eq(at.map((a) => a.within), [3, 3, 4]), at.map((a) => a.within).join(", "));
}

sec("3. The LC4 layer: an LPLC2 unit's four arms at each LC4 place, on the model's own tables");
const EYE = F.makeEye(), MAP = B.makeFrameMap(EYE, "mosaic"), CPU = Cpu.makeCpuEye(EYE), LAYER = Dir.createLc4Layer({ units: L4.units });
ok("the layer's arms are the LPLC2 model's (rfSide 100)", LAYER.n === 31 && LAYER.rfSide === M.PARAMS.rfSide && M.PARAMS.rfSide === 100);
{
    const W = 201, size = W * 151, Ih = new Float64Array(size), Iv = new Float64Array(size), k0 = L4.units.reduce((b, u, i) => (Math.abs(u.x - 100) + Math.abs(u.y - 75) < Math.abs(L4.units[b].x - 100) + Math.abs(L4.units[b].y - 75) ? i : b), 0), u = L4.units[k0];
    // a table of one bright pixel in the unit's right arm: Ih is the summed-area table of a map with 1 at (x, y)
    const put = (I, x, y, v) => { for (let yy = y + 1; yy <= 150; yy++) for (let xx = x + 1; xx <= 200; xx++) I[yy * W + xx] += v; };
    const ar = M.crossArms(u.x, u.y, 100), px = Math.round((ar.r[0] + ar.r[1]) / 2), py = Math.round((ar.r[2] + ar.r[3]) / 2);
    put(Ih, px, py, 2.5); const a1 = LAYER.read({ Ih, Iv });
    ok("a rightward motion of 2.5 in a central unit's right arm gives it a = 2.5 (pos of Lr)", a1[k0] === 2.5, `unit ${k0} at (${u.x.toFixed(1)}, ${u.y.toFixed(1)}): a = ${a1[k0]}`);
    put(Ih, px, py, -5); const a2 = LAYER.read({ Ih, Iv });
    ok("a leftward motion there is rectified away (a = 0)", a2[k0] === 0);
    const Ih2 = new Float64Array(size), Iv2 = new Float64Array(size), lx = Math.round((ar.l[0] + ar.l[1]) / 2), uy = Math.round((ar.u[2] + ar.u[3]) / 2), ux = Math.round((ar.u[0] + ar.u[1]) / 2);
    put(Ih2, lx, py, -1.5); put(Iv2, ux, uy, -0.5); const a3 = LAYER.read({ Ih: Ih2, Iv: Iv2 }), arms3 = LAYER.arms({ Ih: Ih2, Iv: Iv2 });
    ok("leftward motion in the left arm and upward in the up arm are outward: a = 1.5 + 0.5", a3[k0] === 2 && arms3[4 * k0 + 1] === 1.5 && arms3[4 * k0 + 3] === 0.5 && arms3[4 * k0] === 0 && arms3[4 * k0 + 2] === 0, `a = ${a3[k0]}`);
    ok("arms() and read() agree: a = the sum of the positive arms", Array.from({ length: 31 }, (_, k) => [0, 1, 2, 3].reduce((s, j) => s + Math.max(0, arms3[4 * k + j]), 0)).every((v, k) => v === a3[k]));
    ok("the layer refuses tables of the wrong size, and no units", throws(() => LAYER.read({ Ih: new Float64Array(10), Iv: new Float64Array(10) }), /tables/) && throws(() => Dir.createLc4Layer({ units: [] }), /units/));
}
{
    // the reference chain beside the fast one, frame by frame: the reference model's half-detector maps, integrated, at each LC4 place (crossArms, boxSum); then the module's own flight, compared
    const spec = Dir.directionSpec(101, "front"), fast = createFastModel({ w: 200, h: 150, units: UNITS }), ref = M.createModel({ w: 200, h: 150, units: UNITS, keepMaps: true }), refActs = [];
    let frames = 0, same = 0, worst = 0;
    const stepper = { step(img) {
        const st = fast.step(img), rr = ref.step(img);
        if (!rr.maps) { refActs.push(new Array(31).fill(0)); return st; }
        frames++; const Ih = M.integral(rr.maps.dh, 200, 150), Iv = M.integral(rr.maps.dv, 200, 150), a = LAYER.read(fast.tables()), mine = [];
        L4.units.forEach((u, i) => { const ar = M.crossArms(u.x, u.y, 100), v = Math.max(0, M.boxSum(Ih, 200, 150, ...ar.r)) + Math.max(0, -M.boxSum(Ih, 200, 150, ...ar.l)) + Math.max(0, M.boxSum(Iv, 200, 150, ...ar.d)) + Math.max(0, -M.boxSum(Iv, 200, 150, ...ar.u));
            mine.push(v); if (!Object.is(v, a[i])) worst = Math.max(worst, Math.abs(v - a[i])); });
        if (mine.every((v, i) => Object.is(v, a[i]))) same++;
        refActs.push(mine); return st; } };
    const run = await D.runThreat({ spec, takeoff: true, lead: "sky", map: MAP, model: stepper, nUnits: UNITS.length, values: (view) => CPU.view(view.scene, view.P).values });
    ok("on try-out 101 FRONT the layer's activities equal the REFERENCE model's (its half-detector maps, integral, crossArms, boxSum) at every unit and frame, bit for bit", frames === run.frames - 1 && same === frames && frames > 100,
        `${same} of ${frames} frames, largest difference ${worst}`);
    const via = await Dir.directionFlight({ seed: 101, arm: "front" }, { units: UNITS, map: MAP, cpu: CPU, layer: LAYER });
    ok("directionFlight's own activities are the reference's, frame by frame (frame k's after frame k's step), and its spikes the reference chain's", via.acts.length === refActs.length && via.acts.every((a, k) => a.every((v, i) => Object.is(v, refActs[k][i])))
        && eq(via.spikes, run.spikes) && via.firstSpikeFrame === run.firstSpikeFrame && via.takeoffFrame === run.takeoffFrame);
    ok("the layer first answers on the frame after the ball appears (the motion detector's one-frame delay): frame leadFrames + 1", via.acts.findIndex((a) => a.some((v) => v > 0)) === via.leadFrames + 1,
        `first active frame ${via.acts.findIndex((a) => a.some((v) => v > 0))}, the lead ${via.leadFrames}`);
}

sec("4. The weights, the read-out, Spearman's rho");
{
    const circ = { neurons: [{ bodyId: 1, type: "LC4", somaSide: "R" }, { bodyId: 2, type: "LC4", somaSide: "R" }, { bodyId: 3, type: "LC4", somaSide: "R" }, { bodyId: 10, type: "DNp02", somaSide: "R" }, { bodyId: 11, type: "DNp02", somaSide: "R" },
        { bodyId: 12, type: "DNp02", somaSide: "L" }, { bodyId: 20, type: "DNp11", somaSide: "R" }], edges: [[1, 10, 4], [1, 11, 3], [1, 12, 50], [2, 10, 6], [3, 20, 9], [99, 10, 7], [2, 20, 1], [10, 11, 2]] };
    const w02 = Dir.weightsOf(circ, [1, 2, 3], "DNp02"), w11 = Dir.weightsOf(circ, [1, 2, 3], "DNp11"), w02L = Dir.weightsOf(circ, [1, 2, 3], "DNp02", { side: "L" });
    ok("weightsOf sums a unit's synapses over the type's cells with a right soma, and nothing else", eq(Array.from(w02), [7, 6, 0]) && eq(Array.from(w11), [0, 1, 9]) && eq(Array.from(w02L), [50, 0, 0]));
    ok("weightsOf refuses repeated bodies and a circuit without neurons or edges", throws(() => Dir.weightsOf(circ, [1, 1], "DNp02"), /distinct/) && throws(() => Dir.weightsOf({ edges: [] }, [1], "DNp02"), /circuit/));
    const acts = [[1, 0, 0], [1, 2, 0], [0, 0, 3], [5, 5, 5], [100, 0, 0]];
    ok("D = sum over the window of sum_i w_i a_i(t), over sum_i w_i (frames 1 to 3, inclusive)", Dir.driveOf(acts, [7, 6, 0], 1, 3) === (7 * 1 + 6 * 2 + 0 + 7 * 5 + 6 * 5 + 0) / 13 && Dir.driveOf(acts, [0, 1, 9], 1, 3) === (0 + 2 + 27 + 0 + 5 + 45) / 10);
    ok("the window's ends count, and nothing outside it", Dir.driveOf(acts, [1, 0, 0], 1, 1) === 1 && Dir.driveOf(acts, [1, 0, 0], 3, 3) === 5 && Dir.driveOf(acts, [1, 0, 0], 0, 4) === 107);
    ok("weights that sum to 0, or an empty window, give no drive; a window past the flight is refused", Dir.driveOf(acts, [0, 0, 0], 0, 2) === null && Dir.driveOf(acts, [1, 0, 0], 3, 2) === null
        && throws(() => Dir.driveOf(acts, [1, 0, 0], 2, 5), /frames/) && throws(() => Dir.driveOf(acts, [1, 0], 0, 1), /units/));
    ok("the call: BACKWARD when DNp02's drive is the larger, FORWARD when DNp11's, NONE when equal or missing", Dir.callOf(2, 1) === "BACKWARD" && Dir.callOf(1, 2) === "FORWARD" && Dir.callOf(1, 1) === "NONE"
        && Dir.callOf(null, 1) === "NONE" && Dir.callOf(1, null) === "NONE" && Dir.callOf(0, 0) === "NONE");
    const W = { DNp01: new Float64Array([1, 1, 1]), DNp02: new Float64Array([7, 6, 0]), DNp04: new Float64Array([0, 0, 0]), DNp11: new Float64Array([0, 1, 9]) };
    const r1 = Dir.readOut({ acts, leadFrames: 1, firstSpikeFrame: 3 }, W);
    ok("readOut: from the lead's end to the first spike, the four drives, the call", r1.from === 1 && r1.to === 3 && r1.D.DNp02 === 84 / 13 && r1.D.DNp11 === 79 / 10 && r1.D.DNp01 === 21 / 3 && r1.D.DNp04 === null && r1.call === "FORWARD" && r1.why === null);
    const r2 = Dir.readOut({ acts, leadFrames: 0, firstSpikeFrame: 1 }, W);
    ok("readOut: frames 0 to 1 favour DNp02 here (BACKWARD)", r2.call === "BACKWARD" && r2.D.DNp02 === (7 + 7 + 12) / 13 && r2.D.DNp11 === 2 / 10);
    ok("readOut: no spike, NONE (and why); a DN's weights summing to 0, NONE (and why); equal drives, NONE", (() => {
        const a = Dir.readOut({ acts, leadFrames: 1, firstSpikeFrame: null }, W), b = Dir.readOut({ acts, leadFrames: 1, firstSpikeFrame: 3 }, { ...W, DNp11: new Float64Array(3) }),
            c = Dir.readOut({ acts: [[1, 1, 1], [1, 1, 1]], leadFrames: 0, firstSpikeFrame: 1 }, { ...W, DNp02: new Float64Array([1, 1, 1]), DNp11: new Float64Array([2, 2, 2]) });
        return a.call === "NONE" && /did not spike/.test(a.why) && b.call === "NONE" && /sum to 0/.test(b.why) && c.call === "NONE" && /equal/.test(c.why); })());
    ok("readOut refuses a flight run without the layer", throws(() => Dir.readOut({ acts: null, leadFrames: 1, firstSpikeFrame: 3 }, W), /layer/));
}
ok("ranks: average ranks for ties", eq(Dir.ranks([10, 20, 20, 30]), [1, 2.5, 2.5, 4]) && eq(Dir.ranks([3, 1, 2]), [3, 1, 2]) && eq(Dir.ranks([5, 5, 5]), [2, 2, 2]) && throws(() => Dir.ranks([1, NaN]), /finite/));
ok("spearman: 1 for a rising list, -1 for a falling one, null for a flat one", Dir.spearman([1, 2, 3, 4], [10, 20, 25, 90]) === 1 && Dir.spearman([1, 2, 3, 4], [9, 7, 5, 1]) === -1 && Dir.spearman([1, 2, 3], [4, 4, 4]) === null);
ok("spearman with a tie: x 1..5 against y 5, 6, 7, 8, 7 is 8 / sqrt(95)", near(Dir.spearman([1, 2, 3, 4, 5], [5, 6, 7, 8, 7]), 8 / Math.sqrt(95)), `${Dir.spearman([1, 2, 3, 4, 5], [5, 6, 7, 8, 7])}`);
ok("spearman refuses lists of other lengths or shorter than 3", throws(() => Dir.spearman([1, 2, 3], [1, 2]), /length/) && throws(() => Dir.spearman([1, 2], [1, 2]), /least 3/));
ok("pearson: a hand case (x 1, 2, 3, 4 against y 1, 3, 2, 4 is 0.8)", near(Dir.pearson([1, 2, 3, 4], [1, 3, 2, 4]), 0.8));

sec("5. The flights (try-out seeds only)");
const REG = Dir.flights7Of(false), TRY = Dir.flights7Of(true);
ok("the registered flights: FRONT, SIDE, REAR, each over seeds 91 to 100 (30)", REG.length === 30 && eq(REG, ["front", "side", "rear"].flatMap((arm) => REGISTERED.map((seed) => ({ seed, arm })))));
ok("the try-outs: the same over 101 to 105 (15), and none is registered", TRY.length === 15 && eq(TRY, ["front", "side", "rear"].flatMap((arm) => TRYOUT.map((seed) => ({ seed, arm })))) && TRY.every((f) => TRYOUT.includes(f.seed) && !REGISTERED.includes(f.seed)));
ok("a flight's geometry: its seed's LOOM (threatSpec's elevation and speed) at its arm's azimuth, frozen", TRY.every((f) => { const s = Dir.directionSpec(f.seed, f.arm), g = D.threatSpec("loom", f.seed); return Object.isFrozen(s) && s.kind === "loom" && s.seed === f.seed && s.az === R.az[f.arm] && s.el === g.el && s.speed === g.speed; })
    && throws(() => Dir.directionSpec(101, "up"), /arm/));
const PAIRS = [];
for (const f of TRY) {
    if (!TRYOUT.includes(f.seed)) throw new Error(`the gate was handed a registered flight: ${f.seed}`);   // refuses before running anything
    PAIRS.push(await RUN.flightPair(f, { units: UNITS, map: MAP, cpu: CPU, layer: LAYER }));
}
ok("each try-out flight was run twice, with the layer and without it, its frames whole", PAIRS.length === 15 && PAIRS.every((p) => p.withLayer.layer === true && p.withoutLayer.layer === false && p.withLayer.frames === p.frames && p.withoutLayer.frames === p.frames && p.acts.length === p.frames && p.acts.every((a) => a.length === 31)));
ok("GF-SAME on the 15 try-outs: the spikes, first-spike and takeoff frames are the same with the layer and without it", Dir.gfSameOf(PAIRS.map((p) => ({ with: { seed: p.seed, arm: p.arm, ...p.withLayer }, without: { seed: p.seed, arm: p.arm, ...p.withoutLayer } }))).held
    && PAIRS.every((p) => eq(p.withLayer.nAct, p.withoutLayer.nAct)));
ok("the layer's activities are finite and at least 0, and 0 through the sky lead (the ball hidden)", PAIRS.every((p) => p.acts.every((a) => a.every((v) => Number.isFinite(v) && v >= 0)) && p.acts.slice(0, p.leadFrames).every((a) => a.every((v) => v === 0)))
    && PAIRS.every((p) => p.leadFrames === D.DAY_THREAT.leadFrames));
ok("the layer sees the loom: its first activity on every try-out is at frame leadFrames + 1", PAIRS.every((p) => p.acts.findIndex((a) => a.some((v) => v > 0)) === p.leadFrames + 1), PAIRS.map((p) => p.acts.findIndex((a) => a.some((v) => v > 0))).join(" "));
ok("the Giant Fiber spiked on every try-out loom, after the lead", PAIRS.every((p) => p.withLayer.firstSpikeFrame !== null && p.withLayer.firstSpikeFrame >= p.leadFrames), PAIRS.map((p) => p.withLayer.firstSpikeFrame).join(" "));
{
    const p = PAIRS[0], k = 7, one = new Float64Array(31); one[k] = 1;
    const r = Dir.readOut({ acts: p.acts, leadFrames: p.leadFrames, firstSpikeFrame: p.withLayer.firstSpikeFrame }, { DNp01: one, DNp02: one, DNp04: one, DNp11: one });
    let s = 0; for (let t = p.leadFrames; t <= p.withLayer.firstSpikeFrame; t++) s += p.acts[t][k];
    ok("with all of a DN's weight on one unit, its drive is that unit's summed activity over the window", r.D.DNp02 === s && r.call === "NONE");
}
{
    // INFORMATION, NOT A ROW: made-up gradients on the try-outs (DNp02's weight rising toward the front, frame x; DNp11's toward the rear, 199 - x). Not asserted.
    const wF = new Float64Array(L4.units.map((u) => u.x)), wR = new Float64Array(L4.units.map((u) => 199 - u.x)), W = { DNp01: wF, DNp02: wF, DNp04: wR, DNp11: wR };
    const calls = PAIRS.map((p) => `${p.arm} ${p.seed} ${Dir.readOut({ acts: p.acts, leadFrames: p.leadFrames, firstSpikeFrame: p.withLayer.firstSpikeFrame }, W).call}`);
    console.log(`  (seen, not a check) with made-up weights rising with frame x (DNp02) and with 199 - x (DNp11), the try-outs' calls: ${calls.join("; ")}`);
}
{
    const a = await Dir.directionFlight({ seed: 101, arm: "rear" }, { units: UNITS, map: MAP, cpu: CPU });
    ok("without the layer a flight records no activities", a.acts === null && a.layer === false && a.az === 100);
}

sec("6. The reader's arithmetic on made-up circuits");
const LOOM = JSON.parse(read(R.files.loomCircuit)), LC4IDS = RETINO.cells.filter((c) => c.type === "LC4").map((c) => c.bodyId);
const fakeSources = () => ({ annotations: { file: R.tables.annotations.file, sha256: R.tables.annotations.sha256 }, weights: { file: R.tables.weights.file, sha256: R.tables.weights.sha256, rows: R.tables.weights.rows } });
/** A made-up circuit: the retinotopy file's 126 LC4 cells, made-up DN cells, and the given edges. */
const fakeCircuit = (edges, extra = {}) => ({ dataset: "male-cns:v1.0", fetchedAt: "2026-12-22T00:00:00+00:00", name: R.name, types: [...R.types], sources: fakeSources(), neuronCount: 126 + 8, edgeCount: edges.length,
    neurons: [...RETINO.cells.filter((c) => c.type === "LC4").map((c) => ({ bodyId: c.bodyId, type: "LC4", instance: `LC4_${c.side}`, somaSide: c.side })),
        ...["DNp01", "DNp02", "DNp04", "DNp11"].flatMap((t, j) => ["R", "L"].map((s, q) => ({ bodyId: 900000 + 10 * j + q, type: t, instance: `${t}_${s}`, somaSide: s })))], edges, ...extra });
const dn = (t, s) => 900000 + 10 * ["DNp01", "DNp02", "DNp04", "DNp11"].indexOf(t) + (s === "R" ? 0 : 1);
{
    const fakeD4 = LC4IDS.slice(0, 20).map((b, i) => [b, dn("DNp04", "R"), i + 1]), circ = fakeCircuit(fakeD4), text = JSON.stringify(circ), loom = { neurons: circ.neurons.filter((x) => x.type === "LC4" || x.type === "DNp04"), edges: fakeD4 };
    const canon = Dir.sha256(Dir.canonicalCircuit(text)), rec = { tables: { annotations: { sha256: R.tables.annotations.sha256 }, weights: { sha256: R.tables.weights.sha256 } }, extracts: [{ canonical: canon }, { canonical: canon }] };
    const good = Dir.fetchCheck({ circuitText: text, record: rec, loom, retino: RETINO });
    ok("FETCH holds on a consistent made-up circuit, record and loom circuit", good.held && good.checks.length === 8, good.checks.filter((c) => !c.held).map((c) => c.name).join("; "));
    const miss = (name, args) => { const r = Dir.fetchCheck({ circuitText: text, record: rec, loom, retino: RETINO, ...args }); return !r.held && r.checks.filter((c) => !c.held).length >= 1 && r.checks.find((c) => !c.held).name.includes(name); };
    ok("FETCH misses: another annotations table", miss("annotations table", { circuitText: JSON.stringify({ ...circ, sources: { ...fakeSources(), annotations: { sha256: "0".repeat(64) } } }) }));
    ok("FETCH misses: another weights table, or not all its rows", miss("weights table", { circuitText: JSON.stringify({ ...circ, sources: { ...fakeSources(), weights: { ...fakeSources().weights, rows: 25568638 } } }) })
        && miss("weights table", { circuitText: JSON.stringify({ ...circ, sources: { ...fakeSources(), weights: { ...fakeSources().weights, sha256: "1".repeat(64) } } }) }));
    ok("FETCH misses: the fetch hashed another table", miss("hashed the same", { record: { ...rec, tables: { ...rec.tables, weights: { sha256: "2".repeat(64) } } } }));
    ok("FETCH misses: the two extracts differ, or there is one", miss("ran twice", { record: { ...rec, extracts: [{ canonical: canon }, { canonical: "3".repeat(64) }] } }) && miss("ran twice", { record: { ...rec, extracts: [{ canonical: canon }] } }));
    ok("FETCH misses: the committed circuit is not the extracts' (but for fetchedAt it is)", miss("committed circuit", { circuitText: JSON.stringify({ ...circ, name: "another" }) })
        && Dir.fetchCheck({ circuitText: JSON.stringify({ ...circ, fetchedAt: "2027-01-01T00:00:00+00:00" }), record: rec, loom, retino: RETINO }).held);
    ok("FETCH misses: other types", miss("types", { circuitText: JSON.stringify({ ...circ, types: ["LC4", "DNp01", "DNp02", "DNp04"] }), record: { ...rec, extracts: [0, 1].map(() => ({ canonical: Dir.sha256(Dir.canonicalCircuit(JSON.stringify({ ...circ, types: ["LC4", "DNp01", "DNp02", "DNp04"] }))) })) } }));
    const alt = (c) => ({ circuitText: JSON.stringify(c), record: { ...rec, extracts: [0, 1].map(() => ({ canonical: Dir.sha256(Dir.canonicalCircuit(JSON.stringify(c))) })) } });
    ok("FETCH misses: one LC4-onto-DNp04 weight differs from the loom circuit's", miss("LC4-onto-DNp04", alt(fakeCircuit(fakeD4.map((e, i) => (i === 3 ? [e[0], e[1], e[2] + 1] : e))))));
    ok("FETCH misses: an LC4 cell is missing", miss("LC4 cells", alt({ ...circ, neurons: circ.neurons.filter((x) => x.bodyId !== LC4IDS[50]) })));
    ok("the canonical form drops only fetchedAt", Dir.canonicalCircuit('{"a":1,"fetchedAt":"x","b":[1,2]}') === '{"a":1,"b":[1,2]}' && Dir.sha256("abc") === createHash("sha256").update("abc").digest("hex"));
    ok("lc4ToDnp04 lists LC4-onto-DNp04 edges only, sorted", eq(Dir.lc4ToDnp04({ neurons: [{ bodyId: 1, type: "LC4" }, { bodyId: 2, type: "DNp04" }, { bodyId: 3, type: "DNp02" }], edges: [[1, 3, 9], [1, 2, 4], [2, 1, 5]] }), ["1>2:4"]));
}
{
    const a = { seed: 101, arm: "front", spikes: [1.5, 1.6], firstSpikeFrame: 150, takeoffFrame: 150 };
    ok("GF-SAME: equal runs hold; a spike time, a first-spike or takeoff frame that differs does not; no pairs do not", Dir.gfSameOf([{ with: a, without: { ...a } }]).held
        && !Dir.gfSameOf([{ with: a, without: { ...a, spikes: [1.5, 1.7] } }]).held && !Dir.gfSameOf([{ with: a, without: { ...a, spikes: [1.5] } }]).held && !Dir.gfSameOf([{ with: a, without: { ...a, takeoffFrame: 151 } }]).held
        && !Dir.gfSameOf([{ with: a, without: { ...a, firstSpikeFrame: null } }]).held && !Dir.gfSameOf([]).held && Dir.gfSameOf([{ with: a, without: { ...a } }, { with: a, without: { ...a, takeoffFrame: 1 } }]).same === 1);
}
const P48R = P48.cells.filter((c) => c.type === "LC4" && c.side === "R" && c.inside === true), P48L = P48.cells.filter((c) => c.type === "LC4" && c.side === "L" && c.inside === true);
const gradEdges = [...P48R.flatMap((c) => [[c.bodyId, dn("DNp02", "R"), 200 - c.az], [c.bodyId, dn("DNp11", "R"), c.az + 10], [c.bodyId, dn("DNp04", "R"), 5]]),
    ...P48L.map((c) => [c.bodyId, dn("DNp02", "L"), 200 + c.az])];
{
    const g = Dir.gradientOf(fakeCircuit(gradEdges), P48), gl = Dir.gradientOf(fakeCircuit(gradEdges), P48, { side: "L" });
    ok("gradientOf: over the 52 right LC4 cells inside Part 48's map, weights falling with azimuth give rho -1 (DNp02), rising +1 (DNp11), flat null", g.n === 52 && g.rho.DNp02 === -1 && g.rho.DNp11 === 1 && g.rho.DNp04 === null && g.rho.DNp01 === null
        && g.nonzero.DNp02 === 52 && g.totals.DNp04 === 5 * 52, `${g.n} cells`);
    ok("gradientOf: the left side is mirrored (-az): weights falling with the mirrored azimuth give rho -1 over its 70 cells", gl.n === 70 && gl.rho.DNp02 === -1 && gl.rho.DNp11 === null);
}
{
    const g = (r02, r11, r01 = 0, r04 = 0) => ({ rho: { DNp02: r02, DNp11: r11, DNp01: r01, DNp04: r04 } }), c = (k, call) => Array.from({ length: 10 }, (_, i) => (i < k ? call : "NONE"));
    const yes = { held: true }, no = { held: false }, base = { fetch: yes, gfSame: yes, gradient: g(-0.5, 0.5), calls: { front: c(10, "BACKWARD"), rear: c(10, "FORWARD") } };
    ok("rowsOf: all hold, SUPPORTED", Dir.rowsOf(base).verdict === "SUPPORTED" && Dir.rowsOf(base).FLAT === true);
    ok("rowsOf: the bounds are inclusive (rho02 -0.3, rho11 +0.3, 9 of 10)", Dir.rowsOf({ ...base, gradient: g(-0.3, 0.3), calls: { front: c(9, "BACKWARD"), rear: c(9, "FORWARD") } }).verdict === "SUPPORTED");
    ok("rowsOf: GRADIENT missed (rho02 -0.29, or rho11 0.29, or null), NOT SUPPORTED", ["DNp02", "DNp11"].every((t) => [t === "DNp02" ? -0.29 : 0.29, null].every((v) => {
        const gg = t === "DNp02" ? g(v, 0.5) : g(-0.5, v), r = Dir.rowsOf({ ...base, gradient: gg }); return !r.GRADIENT && r.verdict === "NOT SUPPORTED"; })));
    ok("rowsOf: FRONT at 8 of 10, or REAR at 8, NOT SUPPORTED; FORWARD does not count on the front", !Dir.rowsOf({ ...base, calls: { ...base.calls, front: c(8, "BACKWARD") } }).FRONT && !Dir.rowsOf({ ...base, calls: { ...base.calls, rear: c(8, "FORWARD") } }).REAR
        && Dir.rowsOf({ ...base, calls: { ...base.calls, front: c(8, "BACKWARD") } }).verdict === "NOT SUPPORTED" && !Dir.rowsOf({ ...base, calls: { ...base.calls, front: c(10, "FORWARD") } }).FRONT
        && !Dir.rowsOf({ ...base, calls: { ...base.calls, rear: c(10, "BACKWARD") } }).REAR && !Dir.rowsOf({ ...base, calls: { front: c(10, "BACKWARD").slice(0, 9), rear: c(10, "FORWARD") } }).FRONT);
    ok("rowsOf: FETCH or GF-SAME missed, NOT WEIGHED, whatever the rest", Dir.rowsOf({ ...base, fetch: no }).verdict === "NOT WEIGHED" && Dir.rowsOf({ ...base, gfSame: no }).verdict === "NOT WEIGHED");
    ok("rowsOf: FLAT is predicted only (|rho| 0.3 does not come; it does not change the verdict)", !Dir.rowsOf({ ...base, gradient: g(-0.5, 0.5, 0.3, 0) }).FLAT && Dir.rowsOf({ ...base, gradient: g(-0.5, 0.5, 0, -0.31) }).verdict === "SUPPORTED"
        && !Dir.rowsOf({ ...base, gradient: g(-0.5, 0.5, null, 0) }).FLAT && Dir.rowsOf({ ...base, gradient: g(-0.5, 0.5, 0.29, -0.29) }).FLAT);
}

sec("7. The reader on scripted files (made-up activities on 15.2's flights; no registered flight is run)");
const MODS = Object.fromEntries(RUN.MODULES.map((m) => [m, createHash("sha256").update(fs.readFileSync(path.join(ENG, m))).digest("hex")]));
const front = L4.units.reduce((b, u, i) => (u.x > L4.units[b].x ? i : b), 0), rear = L4.units.reduce((b, u, i) => (u.x < L4.units[b].x ? i : b), 0);
/** A scripted run: 15.2's flights (their geometry only), 30 frames each (5 of lead), the first spike at frame 20, activity on the most frontal unit (FRONT), the most rear (REAR) or both (SIDE). */
const scripted = (over = {}) => ({ round: "fly-day-stage7", section: 15, path: "node", tryout: false, modules: MODS, units: { lplc2: 57, lc4: L4.units, center: L4.center },
    flights: Dir.flights7Of(false).map(({ seed, arm }) => { const s = Dir.directionSpec(seed, arm), acts = Array.from({ length: 30 }, (_, t) => { const a = new Array(31).fill(0); if (t >= 5) { if (arm !== "rear") a[front] = arm === "side" ? 0.5 : 1; if (arm !== "front") a[rear] = arm === "side" ? 0.5 : 1; } return a; });
        const g = { spikes: [0.2], firstSpikeFrame: 20, takeoffFrame: 20, nAct: new Array(30).fill(0), frames: 30 };
        return { seed, arm, az: s.az, el: s.el, speed: s.speed, leadFrames: 5, frames: 30, withLayer: { ...g, layer: true }, withoutLayer: { ...g, layer: false }, acts }; }), seconds: 1, ...over });
{
    const fu = L4.units[front].bodyId, ru = L4.units[rear].bodyId;
    // made-up weights: DNp02 heavy on the frontal unit, DNp11 on the rear one, and over Part 48's cells falling (DNp02) and rising (DNp11) with azimuth
    const edges = [...P48R.filter((c) => c.bodyId !== fu && c.bodyId !== ru).flatMap((c) => [[c.bodyId, dn("DNp02", "R"), Math.round(200 - c.az)], [c.bodyId, dn("DNp11", "R"), Math.round(c.az + 10)]]),
        [fu, dn("DNp02", "R"), 400], [fu, dn("DNp11", "R"), 1], [ru, dn("DNp02", "R"), 1], [ru, dn("DNp11", "R"), 400], ...P48R.slice(0, 30).map((c, i) => [c.bodyId, dn("DNp04", "R"), 1 + (i % 3)]), [P48R[40].bodyId, dn("DNp01", "R"), 2]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const circ = fakeCircuit(edges), text = JSON.stringify(circ), canon = Dir.sha256(Dir.canonicalCircuit(text)), loom = { neurons: circ.neurons, edges: edges.filter((e) => e[1] === dn("DNp04", "R")) };
    const rec = { tables: { annotations: { sha256: R.tables.annotations.sha256 }, weights: { sha256: R.tables.weights.sha256 } }, extracts: [{ canonical: canon }, { canonical: canon }] };
    const base = { run: scripted(), runPath: "scripted", circuitText: text, record: rec, loom, retino: RETINO, part48: P48, modulesNow: MODS };
    const r = AG.readStage7(base), L = r.lines.join("\n");
    ok("the reader: SUPPORTED on a scripted run whose made-up weights carry the gradients", r.verdict === "SUPPORTED" && L.includes("VERDICT: SUPPORTED") && r.rows.GRADIENT && r.rows.FRONT && r.rows.REAR, r.lines.filter((l) => /VERDICT|GRADIENT|FRONT|REAR/.test(l)).join(" | ").slice(0, 300));
    ok("its lines: FETCH and GF-SAME hold, 30 of 30; BACKWARD on 10 of 10 FRONT, FORWARD on 10 of 10 REAR", L.includes("FETCH (integrity) HOLDS") && L.includes("GF-SAME (integrity) HOLDS: the Giant Fiber's spikes, first-spike and takeoff frames with the LC4 layer equal those without it on 30 of 30")
        && L.includes("FRONT HOLDS: BACKWARD on 10 of 10 FRONT looms (bound 9)") && L.includes("REAR HOLDS: FORWARD on 10 of 10 REAR looms (bound 9)"));
    ok("its lines: GRADIENT over the 52 cells with both rho, FLAT with the Giant Fiber's and DNp04's", /GRADIENT HOLDS: over the 52 right LC4 cells inside Part 48's map, rho02 -[01]\.\d{3} \(bound <= -0\.3\) and rho11 \+[01]\.\d{3} \(bound >= \+0\.3\)/.test(L)
        && /FLAT \(predicted\) (CAME|DID NOT COME): rho for the Giant Fiber \(DNp01\) (none|[-+]\d\.\d{3}), for DNp04 [-+]\d\.\d{3}/.test(L));
    const Wexp = Object.fromEntries(R.dns.map((t) => [t, Dir.weightsOf(circ, L4.units.map((u) => u.bodyId), t)])), sideExp = scripted().flights.filter((x) => x.arm === "side").map((x) => Dir.readOut({ acts: x.acts, leadFrames: 5, firstSpikeFrame: 20 }, Wexp).call);
    ok("its SIDE line holds the SIDE looms' own calls", L.includes(`the calls ${sideExp.join(", ")}`) && L.includes(`SIDE (azimuth 60): BACKWARD ${sideExp.filter((c) => c === "BACKWARD").length}, FORWARD ${sideExp.filter((c) => c === "FORWARD").length}, NONE ${sideExp.filter((c) => c === "NONE").length} of 10`)
        && !eq(sideExp, Array(10).fill("BACKWARD")), sideExp.join(" "));
    ok("its reported lines: SIDE's calls, each flight's four drives and window, rho by frame x, the left side, each DN's synapses, the DN cells", /SIDE \(azimuth 60\): BACKWARD \d+, FORWARD \d+, NONE \d+ of 10/.test(L)
        && /front 91: \S+ \S+ \S+ \S+ {2}BACKWARD {2}frames 5 to 20 {2}takeoff 20/.test(L) && L.includes("rho over the 31 frame LC4 units by frame x") && L.includes("the left side (mirrored: -az), over its 70 LC4 cells")
        && /DNp02 \(right soma\): synapses from the 55 right LC4 cells \d+ \(from \d+ cells\); from the 52 in Part 48's map \d+ \(\d+\); from the 31 frame units \d+ \(\d+\)/.test(L) && L.includes("the DN cells: DNp01 900000 DNp01_R (R)")
        && L.includes("the run's modules are the files as they are now: yes"));
    const swapped = AG.readStage7({ ...base, circuitText: JSON.stringify(fakeCircuit(edges.map((e) => [e[0], e[1] === dn("DNp02", "R") ? dn("DNp11", "R") : e[1] === dn("DNp11", "R") ? dn("DNp02", "R") : e[1], e[2]]))) });
    ok("the reader: with DNp02's and DNp11's weights swapped, NOT WEIGHED (the circuit is not the fetch's), and it prints no row past FETCH", swapped.verdict === "NOT WEIGHED"
        && swapped.lines.join("\n").includes("VERDICT: NOT WEIGHED (an integrity row missed)") && !swapped.lines.some((l) => /^(GRADIENT|FRONT|REAR|FLAT|REPORTED)/.test(l)) && swapped.rows === null);
    const sw = fakeCircuit(edges.map((e) => [e[0], e[1] === dn("DNp02", "R") ? dn("DNp11", "R") : e[1] === dn("DNp11", "R") ? dn("DNp02", "R") : e[1], e[2]])), swt = JSON.stringify(sw), swc = Dir.sha256(Dir.canonicalCircuit(swt));
    const s2 = AG.readStage7({ ...base, circuitText: swt, record: { ...rec, extracts: [{ canonical: swc }, { canonical: swc }] } }), L2 = s2.lines.join("\n");
    ok("the reader: with them swapped and fetched so, NOT SUPPORTED: GRADIENT, FRONT and REAR all miss (FORWARD on the front)", s2.verdict === "NOT SUPPORTED" && !s2.rows.GRADIENT && !s2.rows.FRONT && !s2.rows.REAR && L2.includes("FRONT MISSES: BACKWARD on 0 of 10")
        && L2.includes("the calls FORWARD, FORWARD"));
    const refuse = (over, re) => { const x = AG.readStage7({ ...base, run: scripted(over) }); return x.verdict === "NOT WEIGHED" && re.test(x.lines.join("\n")); };
    ok("the reader refuses a try-out file, another round, 29 flights, flights out of order", refuse({ tryout: true }, /FAILED it is the registered run/) && refuse({ round: "fly-day-stage6" }, /FAILED the file is stage 7's node run/)
        && refuse({ flights: scripted().flights.slice(0, 29) }, /FAILED it holds 15\.2's 30 flights/) && refuse({ flights: [...scripted().flights].reverse() }, /FAILED it holds 15\.2's 30 flights/));
    ok("the reader refuses another geometry, a negative or missing activity, other units", refuse({ flights: scripted().flights.map((x, i) => (i === 4 ? { ...x, az: 21 } : x)) }, /FAILED each flight's geometry/)
        && refuse({ flights: scripted().flights.map((x, i) => (i === 2 ? { ...x, acts: x.acts.map((a, t) => (t === 9 ? a.map((v, j) => (j === 0 ? -1 : v)) : a)) } : x)) }, /FAILED each flight has both runs/)
        && refuse({ flights: scripted().flights.map((x, i) => (i === 2 ? { ...x, acts: x.acts.slice(1) } : x)) }, /FAILED each flight has both runs/)
        && refuse({ units: { lplc2: 57, lc4: L4.units.map((u, i) => (i === 3 ? { ...u, x: u.x + 1 } : u)), center: L4.center } }, /FAILED the run's LC4 units/));
    const gfOff = scripted(); gfOff.flights[11].withoutLayer = { ...gfOff.flights[11].withoutLayer, takeoffFrame: 21 };
    const g2 = AG.readStage7({ ...base, run: gfOff });
    ok("the reader: one flight's takeoff differs without the layer, GF-SAME misses, NOT WEIGHED, and no row is printed", g2.verdict === "NOT WEIGHED" && g2.lines.join("\n").includes("GF-SAME (integrity) MISSES") && g2.lines.join("\n").includes("on 29 of 30")
        && !g2.lines.some((l) => /^(GRADIENT|FRONT|REAR|FLAT|REPORTED)/.test(l)) && g2.rows === null);
    const stale = AG.readStage7({ ...base, modulesNow: { ...MODS, "brain/flyDayDirection.mjs": "0".repeat(64) } });
    ok("the reader reports, and does not check, modules changed since the run", stale.verdict === "SUPPORTED" && stale.lines.join("\n").includes("the run's modules are the files as they are now: NO (brain/flyDayDirection.mjs)"));
    const noSpike = scripted(); noSpike.flights.slice(0, 2).forEach((x) => { x.withLayer = { ...x.withLayer, firstSpikeFrame: null, takeoffFrame: null, spikes: [] }; x.withoutLayer = { ...x.withLayer, layer: false }; });
    const flags = scripted(); flags.flights[17].withoutLayer = { ...flags.flights[17].withoutLayer, layer: true };
    ok("the reader refuses a flight whose second run had the layer on too", AG.readStage7({ ...base, run: flags }).verdict === "NOT WEIGHED" && /FAILED each flight has both runs, whole \(one with the layer, one without\)/.test(AG.readStage7({ ...base, run: flags }).lines.join("\n")));
    const ns = AG.readStage7({ ...base, run: noSpike }), Ln = ns.lines.join("\n");
    ok("the reader: two FRONT looms without a spike are NONE, and FRONT misses at 8 of 10", !ns.rows.FRONT && ns.verdict === "NOT SUPPORTED" && Ln.includes("FRONT MISSES: BACKWARD on 8 of 10") && Ln.includes("NONE (the Giant Fiber did not spike)"));
}

sec("8. The runner, the reader's and the fetch's commands");
ok("the runner's arguments: exactly one of --registered and --tryout, and --out", RUN.argsOf(["--out", "x.json", "--registered"]).ok && RUN.argsOf(["--tryout", "--out", "x.json"]).tryout === true
    && !RUN.argsOf(["--out", "x.json"]).ok && !RUN.argsOf(["--registered", "--tryout", "--out", "x.json"]).ok && !RUN.argsOf(["--registered"]).ok && !RUN.argsOf(["--out", "--registered"]).ok && !RUN.argsOf(["--out", "x.json", "--registered", "--workers", "4"]).ok);
ok("the runner names its modules, and they exist", RUN.MODULES.includes("brain/flyDayDirection.mjs") && RUN.MODULES.includes("brain/flyDayCpuEye.mjs") && RUN.MODULES.includes(R.files.retinotopy) && RUN.MODULES.every((m) => fs.existsSync(path.join(ENG, m))));
ok("the runner without --out refuses (exit 2) and runs nothing", (() => { const r = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayDirectionRun.mjs"), "--tryout"], { encoding: "utf8", timeout: 60000 }); return r.status === 2 && /usage/.test(r.stderr); })());
ok("the runner's chain is stage 6's: the CPU eye, the mosaic bridge, the 57 units, and the 31 LC4 units' layer", (() => { const c = RUN.chain(); return c.units.length === 57 && c.lc4.units.length === 31 && c.layer.n === 31 && c.map && c.cpu && typeof c.cpu.view === "function"; })());
{
    const C = RUN.chain(), file = RUN.fileOf({ tryout: true, modules: RUN.shaOf(RUN.MODULES), runs: PAIRS, C, seconds: 2 });
    ok("the runner's file: the round, the section, the try-out flag, the modules' sha256, the units, the 15 try-out pairs", file.round === "fly-day-stage7" && file.section === 15 && file.path === "node" && file.tryout === true
        && eq(file.modules, MODS) && file.units.lplc2 === 57 && eq(file.units.lc4, L4.units) && file.units.lc4Cells === 55 && file.units.lc4Dropped === 24 && file.flights === PAIRS && eq(file.direction, JSON.parse(JSON.stringify(R))));
    const asReg = AG.runChecks({ ...JSON.parse(JSON.stringify(file)), tryout: false }, RETINO);
    ok("the try-out file, even flagged as registered, fails the reader's checks (15 flights, other seeds), and only those", asReg.filter((c) => !c.held).map((c) => c.name).join("; ") === "it holds 15.2's 30 flights in order; each flight's geometry is its seed's LOOM at its arm's azimuth",
        asReg.filter((c) => !c.held).map((c) => c.name).join("; "));
    const src = read("tools/flyDayDirectionRun.mjs"), main = src.slice(src.indexOf("if (isMain) {"));
    ok("the runner's command runs flights7Of(its flag), each by flightPair on chain(), and writes fileOf's file", main.includes("flights = Dir.flights7Of(tryout), C = chain(), runs = [];") && main.includes("for (const f of flights) runs.push(await flightPair(f, C));")
        && main.includes("fs.writeFileSync(out, JSON.stringify(fileOf({ tryout, modules, runs, C, seconds: (Date.now() - t0) / 1000 })) + \"\\n\");") && main.includes("modules = shaOf(MODULES)") && main.includes("const A = argsOf(process.argv.slice(2));"));
}
{
    const p = PAIRS[3], again = await RUN.flightPair(TRY[3], { units: UNITS, map: MAP, cpu: CPU, layer: LAYER });
    ok("a try-out pair run twice is the same, its activities bit for bit", eq(p, again) && p.seed === TRY[3].seed && p.arm === TRY[3].arm);
}
{
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fly7-")), f = path.join(dir, "try.json");
    fs.writeFileSync(f, JSON.stringify({ ...scripted(), tryout: true }));
    const r = spawnSync(process.execPath, [path.join(ENG, "tools/flyDayStage7Agg.mjs"), f], { encoding: "utf8", timeout: 60000 });
    ok("the reader's command refuses a try-out file (exit 2), before it reads the circuit", r.status === 2 && /try-out file/.test(r.stderr) && !/VERDICT/.test(r.stdout));
    const big = path.join(dir, "t.bin"); fs.writeFileSync(big, Buffer.alloc(3 * (1 << 20) + 17, 7));
    ok("the fetch's hash, a megabyte at a time, is the file's sha256", FE.fileSha(big) === createHash("sha256").update(fs.readFileSync(big)).digest("hex"));
    fs.rmSync(dir, { recursive: true, force: true });
}
ok("the fetch's arguments: --tables, and --python", FE.argsOf(["--tables", "/x"]).ok && FE.argsOf(["--tables", "/x"]).python === "python3" && FE.argsOf(["--tables", "/x", "--python", "py"]).python === "py"
    && !FE.argsOf([]).ok && !FE.argsOf(["--tables"]).ok && !FE.argsOf(["--tables", "--python"]).ok && !FE.argsOf(["--tables", "/x", "--download"]).ok);
{
    const [prog, args] = FE.extractCommand("python3", "/t", "/t/out.json");
    ok("the extract's command: python -I, the two tables, the five types, the name, the out", prog === "python3" && eq(args, ["-I", "tools/maleCnsFlatExtract.py", "--annotations", path.join("/t", R.tables.annotations.file), "--weights", path.join("/t", R.tables.weights.file),
        "--types", "LC4,DNp01,DNp02,DNp04,DNp11", "--name", R.name, "--out", "/t/out.json"]));
}
{
    const src = read("tools/flyDayDirectionFetch.mjs"), main = src.slice(src.indexOf("if (isMain) {"));
    const at = ["if (tables.annotations.sha256 !== T.annotations.sha256 || tables.weights.sha256 !== T.weights.sha256) { console.error(", "for (const i of [1, 2])",
        "if (extracts[0].canonical !== extracts[1].canonical) { console.error(", "fs.copyFileSync(", "fs.writeFileSync(path.join(ENG, F.fetch)"].map((x) => main.indexOf(x));
    ok("the fetch stops before the extract unless both tables are PROVENANCE.md's, and before it writes unless the two extracts are the same (each step there, in that order)", at.every((i) => i > 0) && at.every((i, k) => k === 0 || at[k - 1] < i)
        && /process\.exit\(1\); \}\n {4}const v = /.test(main) && main.includes("the two extracts differ (beyond fetchedAt): nothing is written\"); process.exit(1); }"), at.join(" "));
    ok("the fetch reads no weight: it opens the circuit only to copy it and hash it", !/JSON\.parse/.test(main.replace("Dir.canonicalCircuit(text)", "")) && !/weightsOf|gradientOf|readOut|spearman/.test(src));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else process.exit(0);
