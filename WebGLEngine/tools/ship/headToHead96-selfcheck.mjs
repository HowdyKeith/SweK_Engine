// WebGLEngine/tools/ship/headToHead96-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead96-selfcheck.mjs      (seconds: NeDO's fixtures, hand-built runs, two-step real runs)
//
// THE GATE OF tools/ship/headToHead96.mjs AND physics/xpbd/incrementalPotential.mjs (Round H96 of brain/HEAD_TO_HEAD.md, registered first and amended
// before any run: XPBD graded by NeDO's implicit-Euler incremental potential against a converged reference).
//   1 CONSTANTS   2 THE MEASURE (NeDO's fixtures, the stable density, the difference, the two gradients)   3 SCENES   4 XPBD   5 THE REFERENCE (a closed-form
//   minimiser, the two exact gaps)   6 READINGS (the six parts in every branch)   7 CHECKS (ten rows, each broken)   8 REPORT AND GOLDEN LINES   9 ROWS ADDED BY THE MUTATION PASS.
// SABOTAGE LOG (2026-12-09; every pass in an isolated copy of the tree, one operator mutant per code line, the gate run
//   whole, the file restored and compared byte for byte; the full pass first, then a targeted rerun of every surviving
//   line once its rows were written):
//   tools/ship/headToHead96.mjs, full pass: 319 mutants in two halves (159 with 45 surviving, 160 with 63). The survivors
//     that were gaps got section 9's rows (the TWIST probe with SAME/REPLAY/BAD arms, minApart by brute force, excess,
//     drift, vmax, the time bounds, the readings' and checks' edges, the H96a rows). Rerun of the 64 surviving lines: 195
//     mutants, 45 surviving, and two of those were gaps the rerun found -- the sphere push-out (line 152) survived `&&`
//     -> `||` and a mirrored push, because the pin-ball row's "far corner" (vertex 440) is a TWIST pin and its distance
//     test cannot see a direction. The row now also holds free vertex 220 off the ball and the caught vertex's
//     direction; both mutants then went red BY NAME (that row alone), and the clean copy stayed green.
//   physics/xpbd/incrementalPotential.mjs, full pass: 345 mutants (124 with 26, 221 with 20); rows added (tilt, tiny area,
//     bending and stretching FD, the sphere contact's sticking and sliding vertices, FD at 1e-9, frictionWork, the
//     collapsed hinge); the dead `restEdgeLength` was removed. Rerun of 33 lines: 69 mutants, 22 surviving, all below.
//   WHAT SURVIVES, AND WHY EACH IS EQUIVALENT OR UNREACHABLE: loop bounds `<` -> `<=` on typed arrays (the extra read is
//   undefined and the extra write is dropped); boundary flips (`<` / `<=`, `>` / `>=`) at values a float never equals
//   (d === rr, den === GAP_FLOOR, determinant === 1e-20, A === 1e-12); d10 = 0 and gex = 0 by construction (their
//   terms vanish whatever the operator); cos^2 + sin^2 = 1 (the bending scale's denominator); a normal scaled before it
//   is normalised away (line 51); TWIST's rest has y = 0 and it turns about x, so no pin's x ever changes (the TWIST
//   rotation's y-terms and placePins' first index); L-BFGS's internals (direction scaling, memory, the line search's
//   constants, the stall bookkeeping) change only the path, and the solve is graded where it stops (check 5 and the
//   closed-form row); frameIdentity's `||` -> `&&` (an XPBD frame's velocity is (pos - prev)/dt, so the two differ
//   together); one more frame in frameIdentity (both sides run it); how often minApart is sampled (lines 210, cost
//   only). UNREACHABLE: REF's pin flag (line 209 `&&` -> `||`) -- the reference places its own pins every step, so no
//   input here can make it false; it guards a future solver change, and is logged rather than given a row that would
//   have to break the solver to fire.
// NOT CHECKED, said plainly: the real 300-step run (the round's run on the rig); the command file (smoke-run by hand at 4 steps in 3 parts: every row green but 9 and 10, which
//   4 steps are meant to turn red -- the sheet has not reached the sphere and the twist has turned 1.6 degrees); NeDO's Python (tools/ship/nedoFixtures.py ran it once).
"use strict";
import fs from "node:fs";
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify, near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
import * as X from "./headToHead96.mjs";
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";
import { clothFrame } from "../../physics/xpbd/clothLoop.js";
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));
console.log("headToHead96-selfcheck -- Round H96\n");

sec("1. CONSTANTS");
{
    const c = X.constantsOf();
    ok("!! a 21x21 sheet at 0.025 m, 300 steps at dt 1/300, g 9.81; the sphere radius 0.15 at the origin, the sheet 0.16 above it, contact radius 0.002; the twist pi/3 rad/s; NeDO's material (0.2, 10, 20, 0.001, 0.6) and physics (k 1000, r 0.002, eps 0.01); iterations 5, 10, 20, 200; L-BFGS memory 20 toward 1e-10 N, converged at 1e-8 N, a stall of 100, at most 20000",
        c.SIDE === 21 && c.SPACING === 0.025 && c.STEPS === 300 && c.DT === 1 / 300 && c.G === 9.81 && c.SPHERE.radius === 0.15 && J(c.SPHERE.centre) === "[0,0,0]" && c.DRAPE_HEIGHT === 0.16 && c.CONTACT_RADIUS === 0.002 && c.TWIST_SPEED === Math.PI / 3
        && J(c.material) === J({ density: 0.2, triKe: 10, triKa: 20, edgeKe: 0.001, friction: 0.6 }) && c.physics.bodyStiffness === 1000 && c.physics.bodyRadius === 0.002 && c.physics.frictionEps === 0.01 && c.physics.dt === 1 / 300 && c.physics.gravity === 9.81
        && J(c.ITERS) === "[5,10,20,200]" && J(c.LBFGS) === J({ memory: 20, tolerance: 1e-10, accept: 1e-8, stall: 100, maxIterations: 20000 }));
    ok("!! the compliances: SHIPPED is clothMesh's own (0, 0.001, 0.01); MATCHED is 2/(ke+ka) = 1/15 for structural and shear, bending 0.01 kept", J(c.SHIPPED) === J({ structural: 0, shear: 0.001, bending: 0.01 }) && near(c.MATCHED.structural, 1 / 15, 1e-16) && c.MATCHED.shear === c.MATCHED.structural && c.MATCHED.bending === 0.01);
    ok("!! nine arms in order: REF, XPBD-SHIPPED-5/10/20/200, XPBD-MATCHED-5/10/20/200; three scenes HANG, DRAPE, TWIST; the gap floor 1e-15 J and the negative line -1e-6",
        J(X.ARM_IDS) === J(["REF", "XPBD-SHIPPED-5", "XPBD-SHIPPED-10", "XPBD-SHIPPED-20", "XPBD-SHIPPED-200", "XPBD-MATCHED-5", "XPBD-MATCHED-10", "XPBD-MATCHED-20", "XPBD-MATCHED-200"]) && J(X.SCENES) === '["HANG","DRAPE","TWIST"]' && X.GAP_FLOOR === 1e-15 && X.NEGATIVE === -1e-6
        && J(X.XPBD_ARMS().map((a) => a.id)) === J(X.ARM_IDS.slice(1)));
}

sec("2. THE MEASURE");
{
    const e = X.energyAgreement(FX), g = X.gradientAgreement(FX);
    ok("!! NeDO's own kernels (three fixtures: perturbed, degenerate, contact): every term within 1e-5 relative or 1e-12 J, the mesh's edges and hinges in NeDO's order", e.cases === 3 && e.structure && e.worst <= 1e-5 && e.worst > 0, `worst ${e.worst.toExponential(2)}`);
    ok("!! NeDO's gradient too: the port's 'nedo' gradient within 1e-6 of the largest component on every fixture (NeDO's float32)", FX.energy.every((c) => {
        const m = IP.buildClothModel(c.rest, c.faces, c.pinned), r = IP.evaluate(m, c.x, { inertial: c.inertial, current: c.current, planes: c.planes, dt: 1 / 300, gravity: 9.81 }, { gradient: "nedo" });
        const big = Math.max(...c.grad.map(Math.abs)); return c.grad.every((v, i) => Math.abs(v - r.grad[i]) <= 1e-6 * big);
    }));
    ok("!! the precompute: dm inverse, areas, masses and hinge weights within float32 of NeDO's", FX.energy.every((c) => {
        const m = IP.buildClothModel(c.rest, c.faces, c.pinned);
        return c.dmInv.every((v, i) => Math.abs(v - m.dmInv[i]) <= 2e-6) && c.area.every((v, i) => Math.abs(v - m.area[i]) <= 1e-10) && c.mass.every((v, i) => Math.abs(v - m.vertexMass[i]) <= 1e-10) && c.bendingWeight.every((v, i) => Math.abs(v - m.bendingWeight[i]) <= 1e-10);
    }));
    ok("!! the exact gradient is the energy's: central differences at h 1e-8 within 1e-6 of the largest component on the contact fixture (every term live)", g.worst <= 1e-6 && g.scale > 1, `worst ${g.worst.toExponential(2)}`);
    // the stable density against NeDO's formula as written, on random deformations
    let worst = 0, s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
    for (let k = 0; k < 2000; k++) {
        const f = [1 + 0.3 * rnd(), 0.3 * rnd(), 0.3 * rnd(), 0.3 * rnd(), 1 + 0.3 * rnd(), 0.3 * rnd()];
        const cx = f[1] * f[5] - f[2] * f[4], cy = f[2] * f[3] - f[0] * f[5], cz = f[0] * f[4] - f[1] * f[3], det = cx * cx + cy * cy + cz * cz, J0 = Math.sqrt(det);
        const plain = 0.5 * 10 * (f[0] ** 2 + f[1] ** 2 + f[2] ** 2 + f[3] ** 2 + f[4] ** 2 + f[5] ** 2 - 2 * J0) + 0.5 * 30 * (J0 - 1) ** 2;
        worst = Math.max(worst, Math.abs(IP.densityOf(...f, det, 10, 30, -1) - plain) / Math.max(plain, 1e-3));
    }
    ok("!! the stable density is NeDO's formula: 2000 random deformations agree within 1e-12 (relative, floor 1e-3)", worst < 1e-12 && worst >= 0, worst.toExponential(2));
    const { bulk, slope } = IP.stretchingCoefficients(IP.NEDO_MATERIAL);
    ok("!! below NeDO's clamp (J^2 < 1e-20) its own formula: a collapsed triangle reads 0.5 mu (|F|^2 - 2e-10) + 0.5 bulk (1e-10 - 1)^2 + slope (det - 1e-20); and NeDO's coefficients (bulk 30, slope from J = 1e-10)",
        bulk === 30 && slope === (30 * (1e-10 - 1) - 10) / 2e-10 && IP.densityOf(1, 0, 0, 2, 0, 0, 0, 10, bulk, slope) === 0.5 * 10 * (5 - 2e-10) + 0.5 * 30 * (1e-10 - 1) * (1e-10 - 1) + slope * (0 - 1e-20));
    // the difference
    const c = FX.energy.find((q) => q.case === "contact"), m = IP.buildClothModel(c.rest, c.faces, c.pinned), ctx = { inertial: c.inertial, current: c.current, planes: c.planes, dt: 1 / 300, gravity: 9.81 };
    const xb = c.x.map((v, i) => v + 1e-3 * Math.sin(i)), d = IP.difference(m, c.x, xb, ctx), ea = IP.evaluate(m, c.x, ctx).total, eb = IP.evaluate(m, xb, ctx).total;
    ok("!! the difference is E(xa) - E(xb): on the contact fixture against a point 1 mm away, within 1e-12 J of the two totals, antisymmetric to the last digit, and exactly 0 against itself",
        Math.abs(d - (ea - eb)) < 1e-12 && Math.abs(d) > 1e-4 && IP.difference(m, xb, c.x, ctx) === -d && IP.difference(m, c.x, c.x, ctx) === 0, `${d.toExponential(4)} vs ${(ea - eb).toExponential(4)}`);
    const sheet = X.modelOf(X.sceneOf("HANG")), xs = Float64Array.from(sheet.rest).map((v, i) => v + 2e-3 * Math.cos(3 * i)), z = { inertial: sheet.rest, current: sheet.rest, planes: null, dt: 1 / 300, gravity: 9.81 };
    let bend = 0; for (let h = 0; h < sheet.hinges.length / 4; h++) bend += 0.5 * sheet.bendingWeight[h] * IP.hingeAngle(xs, sheet.hinges, h) ** 2;
    ok("!! hingeAngle is evaluate's dihedral: the bending term rebuilt from it equals evaluate's to 1e-15 relative on a crumpled sheet; flat rest reads 0 everywhere",
        Math.abs(bend - IP.evaluate(sheet, xs, z).terms.bending) <= 1e-15 * bend && bend > 0 && Array.from({ length: sheet.hinges.length / 4 }, (_, h) => IP.hingeAngle(sheet.rest, sheet.hinges, h)).every((a) => a === 0));
    const gn = IP.evaluate(m, c.x, ctx, { gradient: "nedo" }).grad, ge = IP.evaluate(m, c.x, ctx, { gradient: "exact" }).grad, zc = { ...ctx, planes: null };
    ok("!! two gradients: with body contact 'exact' adds the load's derivative to the friction ('nedo' holds it fixed, as NeDO's kernels do) -- they differ; without contact they are the same to the last digit",
        gn.some((v, i) => v !== ge[i]) && J([...IP.evaluate(m, c.x, zc, { gradient: "nedo" }).grad]) === J([...IP.evaluate(m, c.x, zc, { gradient: "exact" }).grad]));
    ok("!! self-contact is not ported: cloth_contact and cloth_friction read 0 on every fixture (NeDO's fixtures ran without pairs) and the eight names are NeDO's",
        J(IP.TERM_NAMES) === J(["inertia", "stretching", "bending", "gravity", "body_contact", "body_friction", "cloth_contact", "cloth_friction"]) && FX.energy.every((q) => q.terms.cloth_contact === 0 && q.terms.cloth_friction === 0));
}

sec("3. SCENES");
{
    const H = X.sceneOf("HANG"), D = X.sceneOf("DRAPE"), T = X.sceneOf("TWIST");
    ok("!! 441 vertices and 800 triangles a scene; HANG pins two corners of one edge, DRAPE none, TWIST both edge columns (42); gravity 9.81, 9.81, 0; only DRAPE has the sphere; an unknown scene throws",
        [H, D, T].every((s) => s.n === 441 && s.faces.length === 2400) && J(H.pins) === "[0,20]" && D.pins.length === 0 && T.pins.length === 42 && T.pins.every((v) => v % 21 === 0 || v % 21 === 20)
        && H.gravity === 9.81 && D.gravity === 9.81 && T.gravity === 0 && D.sphere === X.SPHERE && H.sphere === null && T.sphere === null && (() => { try { X.sceneOf("FLAG"); return false; } catch { return true; } })());
    ok("!! the sheets: centred, 0.5 m side, flat at y 0 (HANG, TWIST) and 0.16 (DRAPE)", near(H.rest[0], -0.25, 1e-15) && near(H.rest[3 * 440], 0.25, 1e-15) && near(H.rest[3 * 440 + 2], 0.25, 1e-15) && [...Array(441).keys()].every((i) => H.rest[3 * i + 1] === 0 && D.rest[3 * i + 1] === 0.16));
    const t1 = T.pinTargets(1), left = T.pins.findIndex((v) => v === 0), right = T.pins.findIndex((v) => v === 20);
    ok("!! the twist's targets at 1 s: the left column turned by -60 degrees about x, the right by +60 (z -0.25 -> y 0.2165, z -0.125 on the left), x unchanged; at 0 they are the rest",
        near(t1[3 * left + 1], -(-0.25) * Math.sin(-Math.PI / 3), 1e-15) && near(t1[3 * left + 2], -0.25 * Math.cos(Math.PI / 3), 1e-15) && near(t1[3 * right + 1], 0.25 * Math.sin(Math.PI / 3), 1e-15) && t1[3 * left] === -0.25
        && J([...T.pinTargets(0)].map((v) => v + 0)) === J(T.pins.flatMap((v) => [T.rest[3 * v], T.rest[3 * v + 1] + 0, T.rest[3 * v + 2]])) && J([...H.pinTargets(0.7)]) === J([...H.pinTargets(0)]));
    const P = X.spherePlanes(Float64Array.from([0, 0.3, 0, 0.4, 0, 0]));
    ok("!! the sphere's planes: the closest point on the sphere and the outward normal per vertex, no displacement", J([...P.points].map((v) => +v.toFixed(12))) === J([0, 0.15, 0, 0.15, 0, 0]) && J([...P.normals]) === "[0,1,0,1,0,0]" && P.displacement.every((v) => v === 0) && X.sceneOf("HANG").planesAt(H.rest) === null);
    const v = new Float64Array(3 * 441).fill(0.3), pr = X.stepProblem(T, T.rest, v, 9);
    ok("!! the step problem: x0 = x + dt v with the pins at their targets at the step's END (n+1), current = x, the planes from x, dt and gravity the scene's",
        near(pr.x0[3 * 5 + 1], 0.3 / 300, 1e-15) && J([...pr.targets]) === J([...T.pinTargets(10 / 300)]) && pr.x0[3 * T.pins[3] + 1] === pr.targets[3 * 3 + 1] && J([...pr.ctx.current]) === J([...T.rest]) && pr.ctx.dt === 1 / 300 && pr.ctx.gravity === 0 && pr.ctx.planes === null
        && X.stepProblem(D, D.rest, new Float64Array(1323), 0).ctx.planes.normals[3 * 220 + 1] === 1 && near(X.stepProblem(D, D.rest, new Float64Array(1323), 0).ctx.planes.normals[1], 0.16 / Math.hypot(0.25, 0.16, 0.25), 1e-15));
}

sec("4. XPBD");
{
    const f = X.frameIdentity();
    ok("!! the frame without a sphere IS clothFrame: ten HANG frames byte for byte, positions and velocities, and the sheet moved", f.same && f.moved > 1e-3);
    const D = X.sceneOf("DRAPE"), m = X.modelOf(D), st = X.xpbdArm("x", X.MATCHED, 5).make(D, m);
    const x = Float64Array.from(D.rest); for (let i = 0; i < 441; i++) x[3 * i + 1] = 0.151;
    const out = st(x, new Float64Array(1323), 0);
    let inside = 0; for (let i = 0; i < 441; i++) if (Math.hypot(out.x[3 * i], out.x[3 * i + 1], out.x[3 * i + 2]) < 0.152 - 1e-12) inside++;
    ok("!! the sphere: a sheet laid through it at y 0.151 ends the frame with no vertex closer than 0.152 to the centre, and the middle vertex pushed out to 0.152", inside === 0 && near(Math.hypot(out.x[3 * 220], out.x[3 * 220 + 1], out.x[3 * 220 + 2]), 0.152, 1e-12));
    const T = X.sceneOf("TWIST"), mt = X.modelOf(T), su = X.xpbdSetup(T, mt, X.SHIPPED), o = X.xpbdArm("y", X.SHIPPED, 5).make(T, mt)(T.rest, new Float64Array(1323), 4), tg = T.pinTargets(5 / 300);
    ok("!! pins are kinematic: inverse mass 0 for pins and 1/m (NeDO's masses) elsewhere; after a TWIST frame every pin sits exactly at its target for the step's end",
        T.pins.every((v) => su.invMass[v] === 0) && su.invMass[200] === 1 / mt.vertexMass[200] && T.pins.every((v, r) => o.x[3 * v] === tg[3 * r] && o.x[3 * v + 1] === tg[3 * r + 1] && o.x[3 * v + 2] === tg[3 * r + 2]));
    ok("!! the constraints are clothMesh's: SHIPPED and MATCHED differ only in compliance; 840 structural + 800 shear + 798 bending = 2438", su.cons.length === 2438 && X.xpbdSetup(T, mt, X.MATCHED).cons.every((c, i) => c.i === su.cons[i].i && c.j === su.cons[i].j && c.rest === su.cons[i].rest));
    const b = { pos: Float64Array.from(T.rest), vel: new Float64Array(1323), pred: new Float64Array(1323), prev: new Float64Array(1323) };
    X.xpbdFrame(b, su, { dt: 1 / 300, iterations: 3, gravity: [0, -9.81, 0], sphere: X.SPHERE });
    ok("!! xpbdFrame with a sphere is NOT clothFrame (the sphere reaches the frame)", (() => { const c = { pos: Float64Array.from(T.rest), vel: new Float64Array(1323), pred: new Float64Array(1323), prev: new Float64Array(1323) }; clothFrame(c, su.invMass, su.cons, su.colors, { dt: 1 / 300, iterations: 3, gravity: [0, -9.81, 0] }); return c.pos.some((v, i) => v !== b.pos[i]); })());
}

sec("5. THE REFERENCE");
{
    const D = X.sceneOf("DRAPE"), m = X.modelOf(D), p = X.stepProblem(D, D.rest, new Float64Array(1323), 0), r = X.lbfgs(m, p.ctx, p.x0);
    let w = 0; for (let i = 0; i < 441; i++) { w = Math.max(w, Math.abs(r.x[3 * i] - D.rest[3 * i]), Math.abs(r.x[3 * i + 2] - D.rest[3 * i + 2]), Math.abs(r.x[3 * i + 1] - (0.16 - 9.81 / 90000))); }
    ok("!! a closed-form minimiser: the first DRAPE step from rest (no contact yet) is x~ - g dt^2 in y, rigidly; L-BFGS finds it within 1e-10 m (the 1e-10 N tolerance over m/dt^2 ~ 11 N/m), converged, at 1e-10 N", w < 1e-10 && r.converged && r.atTolerance && r.gmax <= 1e-10, `${w.toExponential(2)} m, ${r.iterations} iterations`);
    ok("!! the energy estimate is 0.5 g^T (M/dt^2)^-1 g of the free gradient at the stop (recomputed here), and a solve started at the minimiser stops at 0 iterations", (() => {
        const r2 = X.lbfgs(m, p.ctx, r.x), g = IP.freeGradient(m, IP.evaluate(m, r.x, p.ctx, { gradient: "exact" }).grad);
        let ex = 0; for (let i = 0; i < 441; i++) for (let q = 0; q < 3; q++) ex += 0.5 * g[3 * i + q] ** 2 * (1 / 300) ** 2 / m.vertexMass[i];
        const r3 = X.lbfgs(m, p.ctx, p.x0, { ...X.LBFGS, maxIterations: 3 }), g3 = IP.freeGradient(m, IP.evaluate(m, r3.x, p.ctx, { gradient: "exact" }).grad);
        let ex3 = 0; for (let i = 0; i < 441; i++) for (let q = 0; q < 3; q++) ex3 += 0.5 * g3[3 * i + q] ** 2 * (1 / 300) ** 2 / m.vertexMass[i];
        return r2.iterations === 0 && r2.converged && !r2.stalled && near(r2.excess, ex, 1e-12 * ex) && r2.excess > 0 && near(r3.excess, ex3, 1e-30 + 1e-12 * ex3) && r3.excess > 1e-20;
    })());
    const tight = X.lbfgs(m, p.ctx, p.x0, { ...X.LBFGS, tolerance: 0, stall: 3, maxIterations: 500 });
    ok("!! the stall rule stops a solve whose best gradient has not fallen 10 percent in `stall` iterations (tolerance 0 cannot be met)", tight.stalled && tight.iterations < 500 && !tight.atTolerance);
    const cap = X.lbfgs(m, p.ctx, p.x0, { ...X.LBFGS, maxIterations: 2 });
    ok("!! at the iteration cap a solve stops unconverged (2 iterations from x0)", cap.iterations === 2 && !cap.converged && !cap.stalled);
    // the two exact gaps: an arm that does not move scores 1, an arm that IS the reference scores 0
    const H = X.sceneOf("HANG");
    const stay = { id: "STAY", make: (sc) => (x, v, n) => { const q = X.stepProblem(sc, x, v, n); return { x: q.x0, v: v.map((u, i) => (q.x0[i] - x[i]) * 300) }; } };
    const same = { id: "SAME", make: (sc, md) => (x, v, n) => { const q = X.stepProblem(sc, x, v, n), rr = X.lbfgs(md, q.ctx, q.x0); return { x: rr.x, v: rr.x.map((u, i) => (u - x[i]) * 300) }; } };
    const run = X.runScene("HANG", [stay, same], { steps: 2, apart: false });
    ok("!! the gap's two fixed points on a real run (HANG, 2 steps): an arm that takes the inertial prediction scores exactly 1 (to 1e-12); an arm that runs the reference's own solve scores 0 (within 1e-9); 18 solves, all converged",
        run.arms.STAY.gaps.length === 2 && run.arms.STAY.gaps.every((g) => near(g, 1, 1e-12)) && run.arms.SAME.gaps.every((g) => Math.abs(g) < 1e-9) && run.solves.count === 6 && run.solves.converged === 6 && run.ref.pins && run.arms.SAME.pins && run.ref.finite && run.arms.SAME.drift < 1e-9 && run.arms.STAY.drift > 0,
        J(run.arms.STAY.gaps.map((g) => g.toFixed(12))));
}

// ---------- a hand-built run for readings, checks and lines ----------
const fill = (v) => Array.from({ length: 300 }, () => v);
const BASE = { HANG: { S: [0.5, 0.4, 0.3, 0.2], M: [0.3, 0.2, 0.1, 0.06] }, DRAPE: { S: [0.6, 0.5, 0.45, 0.4], M: [0.4, 0.3, 0.25, 0.2] }, TWIST: { S: [0.9, 0.8, 0.7, 0.6], M: [0.2, 0.15, 0.12, 0.01] } };
function mkAu(edit) {
    const results = {};
    for (const s of X.SCENES) {
        const arms = {};
        X.ITERS.forEach((k, i) => {
            for (const [tag, key] of [["SHIPPED", "S"], ["MATCHED", "M"]]) arms[`XPBD-${tag}-${k}`] = { gaps: fill(BASE[s][key][i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 1.5, drift: 0.01 * (i + 1), vmax: 0.5 };
        });
        results[s] = { scene: s, ref: { id: "REF", ms: 100, pins: true, finite: true, steps: 300, contact: s === "DRAPE" ? 1e-6 : 0, minApart: 0.03 }, arms, solves: { count: 2700, converged: 2700, tight: 2000, iterations: [50, 60, 70, 80] } };
    }
    results.TWIST.twistAngle = 2 * Math.PI / 3;
    const au = { results, energy: { worst: 2e-7, structure: true, cases: 3 }, gradient: { worst: 2e-8, scale: 3 }, frame: { same: true, moved: 0.006 }, constants: X.constantsOf() };
    if (edit) edit(au);
    return au;
}

sec("6. READINGS");
{
    ok("!! quantile interpolates (0.5 of 1,2,3,4 is 2.5; 0.9 is 3.7); null on nothing; gapStats leaves nulls out and counts them, and counts gaps below -1e-6",
        X.quantile([1, 2, 3, 4], 0.5) === 2.5 && near(X.quantile([1, 2, 3, 4], 0.9), 3.7, 1e-12) && X.quantile([], 0.5) === null
        && (() => { const st = X.gapStats({ gaps: [null, 0.3, -2e-6, 0.1, -1e-7] }); return st.median === X.quantile([-2e-6, -1e-7, 0.1, 0.3], 0.5) && st.max === 0.3 && st.leftOut === 1 && st.negative === 1 && st.n === 4; })());
    const v = X.verdictOf(mkAu().results).split("; ");
    ok("!! the verdict has six parts in the registered words, on the hand-built run: A the matched 5's medians; B YES; C 2 OF 3 (HANG 0.1 <= 2 x 0.06, DRAPE 0.25 <= 2 x 0.2, TWIST 0.12 > 2 x 0.01); D 3 OF 3; E the drifts; F the shipped 200's medians",
        v.length === 6 && v[0] === "XPBD (MATCHED) AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.3000 / DRAPE 0.4000 / TWIST 0.2000" && v[1] === "THE GAP FALLS FROM 5 TO 10 TO 20 ITERATIONS IN EVERY SCENE: YES"
        && v[2] === "AT 20 ITERATIONS XPBD (MATCHED) IS WITHIN 2X OF ITS 200-ITERATION FLOOR IN 2 OF 3 SCENES" && v[3] === "THE MATCHED COMPLIANCE HAS THE SMALLER GAP AT 5 ITERATIONS IN 3 OF 3 SCENES"
        && v[4] === "DRIFT FROM IMPLICIT EULER AFTER 1 S, XPBD (MATCHED) AT 5: HANG 0.0100 / DRAPE 0.0100 / TWIST 0.0100" && v[5] === "XPBD (SHIPPED) AT 200 ITERATIONS, MEDIAN STEP GAP: HANG 0.2000 / DRAPE 0.4000 / TWIST 0.6000", J(v));
    const w = X.verdictOf(mkAu((a) => { a.results.DRAPE.arms["XPBD-MATCHED-10"].gaps = fill(0.25); a.results.HANG.arms["XPBD-MATCHED-5"].gaps = fill(0.6); a.results.TWIST.arms["XPBD-MATCHED-200"].gaps = fill(0.07); a.results.HANG.arms["XPBD-SHIPPED-200"].gaps = fill(0.004); }).results).split("; ");
    ok("!! the other branches: B NO when one scene's 10 equals its 20 (strictly falling); C 3 OF 3 when the floor rises; D 2 OF 3 when a matched 5 is above the shipped 5; small numbers in exponent form",
        w[1].endsWith(": NO") && w[2].includes("IN 3 OF 3") && w[3].includes("IN 2 OF 3") && w[0].includes("HANG 0.6000") && w[5].includes("HANG 4.00e-3"), J(w));
    const z = X.verdictOf(mkAu((a) => { for (const s of X.SCENES) for (const k of X.ITERS) a.results[s].arms[`XPBD-MATCHED-${k}`].gaps = fill(null); }).results).split("; ");
    ok("!! a scene with every step left out reads n/a, B NO, C and D 0 OF 3 -- the verdict never throws on nothing", z[0].endsWith("HANG n/a / DRAPE n/a / TWIST n/a") && z[1].endsWith("NO") && z[2].includes("IN 0 OF 3") && z[3].includes("IN 0 OF 3"));
}

sec("7. CHECKS");
{
    const C = (edit) => X.checksOf(mkAu(edit)), red = (edit, n) => { const c = C(edit); return c.filter((r) => !r.ok).map((r) => r.name.split(" ")[0]).join() === String(n); };
    const base = C();
    ok("!! ten checks, all green on the hand-built run", base.length === 10 && base.every((r) => r.ok === true) && base.map((r) => r.name.split(" ")[0]).join() === "1,2,3,4,5,6,7,8,9,10");
    ok("!! 1 red alone: an arm that stopped at 299 steps; REF not finite; an arm missing", red((a) => { a.results.DRAPE.arms["XPBD-SHIPPED-10"].ran = 299; }, 1) && red((a) => { a.results.HANG.ref.finite = false; }, 1) && red((a) => { delete a.results.TWIST.arms["XPBD-MATCHED-20"]; }, "1,7") && red((a) => { a.results.HANG.ref.steps = 299; }, 1) && red((a) => { a.results.HANG.arms["XPBD-SHIPPED-5"].finite = false; }, 1));
    ok("!! 2 red alone: a term 1.1e-5 off; the precompute different; two fixtures instead of three", red((a) => { a.energy.worst = 1.1e-5; }, 2) && red((a) => { a.energy.structure = false; }, 2) && red((a) => { a.energy.cases = 2; }, 2));
    ok("!! 3 red alone: a gradient 1.1e-6 off; a zero gradient scale", red((a) => { a.gradient.worst = 1.1e-6; }, 3) && red((a) => { a.gradient.scale = 0; }, 3));
    ok("!! 4 red alone: the frame not clothFrame's; a frame that never moved", red((a) => { a.frame.same = false; }, 4) && red((a) => { a.frame.moved = 0; }, 4));
    ok("!! 5 red alone: 99.4 percent converged (8052 of 8100); an energy estimate at 1e-9 of a denominator; no solves", red((a) => { a.results.HANG.solves.converged = 2700 - 48; }, 5) && red((a) => { a.results.DRAPE.arms["XPBD-MATCHED-200"].excess = 1e-9; }, 5) && red((a) => { for (const s of X.SCENES) a.results[s].solves.count = a.results[s].solves.converged = 0; }, 5)
        && C((a) => { a.results.HANG.solves.converged = 2700 - 40; })[4].ok);
    ok("!! 6 red alone: 37 steps below -1e-6 of 7200 (0.51 percent); green at 36", red((a) => { a.results.HANG.arms["XPBD-SHIPPED-5"].gaps = [...fill(0.2).slice(0, 263), ...Array(37).fill(-2e-6)]; }, 6) && C((a) => { a.results.HANG.arms["XPBD-SHIPPED-5"].gaps = [...fill(0.2).slice(0, 264), ...Array(36).fill(-2e-6)]; })[5].ok);
    ok("!! 7 red alone: a pin off its target in one arm; in REF", red((a) => { a.results.TWIST.arms["XPBD-MATCHED-200"].pins = false; }, 7) && red((a) => { a.results.HANG.ref.pins = false; }, 7));
    const K = (f) => red((a) => { f(a.constants); }, 8);
    ok("!! 8 red alone for each constant moved: side, spacing, steps, dt, g, radius, height, contact radius, twist speed, matched, shipped, tolerance, accept, stall, memory, cap, material, stiffness, eps, iterations",
        K((c) => { c.SIDE = 20; }) && K((c) => { c.SPACING = 0.02; }) && K((c) => { c.STEPS = 299; }) && K((c) => { c.DT = 1 / 600; }) && K((c) => { c.G = 9.8; }) && K((c) => { c.SPHERE.radius = 0.2; }) && K((c) => { c.DRAPE_HEIGHT = 0.2; }) && K((c) => { c.CONTACT_RADIUS = 0.003; }) && K((c) => { c.TWIST_SPEED = 1; })
        && K((c) => { c.MATCHED.structural = 0.07; }) && K((c) => { c.MATCHED.shear = 0.01; }) && K((c) => { c.MATCHED.bending = 0.02; }) && K((c) => { c.SHIPPED.structural = 0.001; }) && K((c) => { c.SHIPPED.shear = 0; }) && K((c) => { c.SHIPPED.bending = 0.02; })
        && K((c) => { c.LBFGS.tolerance = 1e-9; }) && K((c) => { c.LBFGS.accept = 1e-7; }) && K((c) => { c.LBFGS.stall = 50; }) && K((c) => { c.LBFGS.memory = 10; }) && K((c) => { c.LBFGS.maxIterations = 1000; })
        && K((c) => { c.material.density = 0.4; }) && K((c) => { c.material.triKe = 20; }) && K((c) => { c.material.triKa = 40; }) && K((c) => { c.material.edgeKe = 0.005; }) && K((c) => { c.material.friction = 0.2; })
        && K((c) => { c.physics.bodyStiffness = 100; }) && K((c) => { c.physics.bodyRadius = 0.001; }) && K((c) => { c.physics.frictionEps = 0.1; }) && K((c) => { c.physics.dt = 1 / 600; }) && K((c) => { c.ITERS = [5, 10, 20, 100]; }));
    ok("!! 9 red alone: no contact energy in DRAPE", red((a) => { a.results.DRAPE.ref.contact = 0; }, 9));
    ok("!! 10 red alone: the twist at 119.9 degrees; at 120 + 1e-8 rad", red((a) => { a.results.TWIST.twistAngle = 119.9 * Math.PI / 180; }, 10) && red((a) => { a.results.TWIST.twistAngle = 2 * Math.PI / 3 + 1e-8; }, 10) && C((a) => { a.results.TWIST.twistAngle = 2 * Math.PI / 3 + 1e-10; })[9].ok);
}

sec("8. REPORT AND GOLDEN LINES");
{
    const L = X.report(mkAu());
    const GOLD = [
        "REF HANG: 2700 solves, 2700 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80; 100.0 ms a step",
        "GAP HANG XPBD-SHIPPED-5: median 0.5000 p90 0.5000 largest 0.5000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP HANG XPBD-SHIPPED-10: median 0.4000 p90 0.4000 largest 0.4000 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP HANG XPBD-SHIPPED-20: median 0.3000 p90 0.3000 largest 0.3000 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP HANG XPBD-SHIPPED-200: median 0.2000 p90 0.2000 largest 0.2000 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "GAP HANG XPBD-MATCHED-5: median 0.3000 p90 0.3000 largest 0.3000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP HANG XPBD-MATCHED-10: median 0.2000 p90 0.2000 largest 0.2000 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP HANG XPBD-MATCHED-20: median 0.1000 p90 0.1000 largest 0.1000 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP HANG XPBD-MATCHED-200: median 0.0600 p90 0.0600 largest 0.0600 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "REPORTED HANG: smallest distance between non-neighbour vertices on REF's run 0.0300 m",
        "REF DRAPE: 2700 solves, 2700 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80; 100.0 ms a step",
        "GAP DRAPE XPBD-SHIPPED-5: median 0.6000 p90 0.6000 largest 0.6000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP DRAPE XPBD-SHIPPED-10: median 0.5000 p90 0.5000 largest 0.5000 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP DRAPE XPBD-SHIPPED-20: median 0.4500 p90 0.4500 largest 0.4500 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP DRAPE XPBD-SHIPPED-200: median 0.4000 p90 0.4000 largest 0.4000 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "GAP DRAPE XPBD-MATCHED-5: median 0.4000 p90 0.4000 largest 0.4000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP DRAPE XPBD-MATCHED-10: median 0.3000 p90 0.3000 largest 0.3000 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP DRAPE XPBD-MATCHED-20: median 0.2500 p90 0.2500 largest 0.2500 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP DRAPE XPBD-MATCHED-200: median 0.2000 p90 0.2000 largest 0.2000 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "REPORTED DRAPE: smallest distance between non-neighbour vertices on REF's run 0.0300 m",
        "REF TWIST: 2700 solves, 2700 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80; 100.0 ms a step",
        "GAP TWIST XPBD-SHIPPED-5: median 0.9000 p90 0.9000 largest 0.9000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP TWIST XPBD-SHIPPED-10: median 0.8000 p90 0.8000 largest 0.8000 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP TWIST XPBD-SHIPPED-20: median 0.7000 p90 0.7000 largest 0.7000 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP TWIST XPBD-SHIPPED-200: median 0.6000 p90 0.6000 largest 0.6000 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "GAP TWIST XPBD-MATCHED-5: median 0.2000 p90 0.2000 largest 0.2000 left out 0 below -1e-6 0; DRIFT 0.0100; 1.50 ms a step",
        "GAP TWIST XPBD-MATCHED-10: median 0.1500 p90 0.1500 largest 0.1500 left out 0 below -1e-6 0; DRIFT 0.0200; 1.50 ms a step",
        "GAP TWIST XPBD-MATCHED-20: median 0.1200 p90 0.1200 largest 0.1200 left out 0 below -1e-6 0; DRIFT 0.0300; 1.50 ms a step",
        "GAP TWIST XPBD-MATCHED-200: median 0.0100 p90 0.0100 largest 0.0100 left out 0 below -1e-6 0; DRIFT 0.0400; 1.50 ms a step",
        "REPORTED TWIST: smallest distance between non-neighbour vertices on REF's run 0.0300 m",
        "CHECK ok   1 EVERY ARM RAN EVERY STEP IN EVERY SCENE, EVERY POSITION FINITE",
        "CHECK ok   2 THE MEASURE IS NEDO'S ENERGY, TERM BY TERM (1e-5 RELATIVE OR 1e-12 J), ITS MESH PRECOMPUTE THE SAME (worst 2.00e-7)",
        "CHECK ok   3 THE EXACT GRADIENT IS THE ENERGY'S (CENTRAL DIFFERENCES, 1e-6 RELATIVE) (worst 2.00e-8)",
        "CHECK ok   4 THE XPBD FRAME WITHOUT A SPHERE IS clothFrame TO THE LAST DIGIT",
        "CHECK ok   5 THE REFERENCE CONVERGED (1e-8 N) ON AT LEAST 99.5 PERCENT OF ITS SOLVES, ITS ENERGY ESTIMATE BELOW 1e-9 OF EVERY DENOMINATOR (8100 of 8100; worst estimate 1.00e-13)",
        "CHECK ok   6 THE REFERENCE IS NOT BEATEN (AT MOST 0.5 PERCENT OF STEPS BELOW -1e-6) (0 of 7200)",
        "CHECK ok   7 EVERY PIN AT ITS TARGET AT EVERY STEP IN EVERY ARM",
        "CHECK ok   8 THE MATERIAL, dt, SIZES AND SPEEDS ARE THE REGISTERED ONES",
        "CHECK ok   9 THE SPHERE REACHES THE RUN (REF'S CONTACT ENERGY IS POSITIVE IN DRAPE)",
        "CHECK ok   10 THE TWIST REACHES 120 DEGREES BETWEEN THE PINNED COLUMNS AT 1 S (120.000000 deg)",
        "VERDICT: XPBD (MATCHED) AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.3000 / DRAPE 0.4000 / TWIST 0.2000; THE GAP FALLS FROM 5 TO 10 TO 20 ITERATIONS IN EVERY SCENE: YES; AT 20 ITERATIONS XPBD (MATCHED) IS WITHIN 2X OF ITS 200-ITERATION FLOOR IN 2 OF 3 SCENES; THE MATCHED COMPLIANCE HAS THE SMALLER GAP AT 5 ITERATIONS IN 3 OF 3 SCENES; DRIFT FROM IMPLICIT EULER AFTER 1 S, XPBD (MATCHED) AT 5: HANG 0.0100 / DRAPE 0.0100 / TWIST 0.0100; XPBD (SHIPPED) AT 200 ITERATIONS, MEDIAN STEP GAP: HANG 0.2000 / DRAPE 0.4000 / TWIST 0.6000",
    ];
    ok("!! the report: per scene a REF line, eight GAP lines and a REPORTED line; ten CHECK lines; the VERDICT last", L.length === 3 * 10 + 10 + 1 && L[L.length - 1].startsWith("VERDICT: ") && L.filter((l) => l.startsWith("CHECK ok   ")).length === 10);
    ok("!! golden lines, frozen (41, checked by hand against the hand-built run)", GOLD.length === 41 && J(L) === J(GOLD));
    const bad = X.report(mkAu((a) => { a.results.DRAPE.ref.contact = 0; a.frame.same = false; }));
    ok("!! a red run says NOT WEIGHED and names the checks, and prints no verdict", bad[bad.length - 1] === "NOT WEIGHED: 2 check(s) failed -- 4, 9" && !bad.some((l) => l.startsWith("VERDICT")) && bad.filter((l) => l.startsWith("CHECK FAIL")).length === 2);
}

sec("9. ROWS ADDED BY THE MUTATION PASS");
{
    // ---- runScene on a real run with probe arms: TWIST for 10 steps (the twist's angle, a minApart pass at n = 9) ----
    const rec = [], vrec = []; let excess = 0;
    const same = { id: "SAME", make: (sc, md) => (x, v, n) => { const q = X.stepProblem(sc, x, v, n), rr = X.lbfgs(md, q.ctx, q.x0), den = IP.difference(md, q.x0, rr.x, q.ctx); if (den >= X.GAP_FLOOR) excess = Math.max(excess, rr.excess / den); const nv = rr.x.map((u, i) => (u - x[i]) / X.DT); rec.push(rr.x); vrec.push(nv); return { x: rr.x, v: nv }; } };
    const replay = { id: "REPLAY", make: () => (x, v, n) => { const nx = Float64Array.from(rec[n]), nv = Float64Array.from(vrec[n]); nx[3 * 220 + 1] += 0.01; nv[3 * 220] = 3; nv[3 * 220 + 1] = 4; nv[3 * 220 + 2] = 12; return { x: nx, v: nv }; } };
    const bad = { id: "BAD", make: (sc) => (x, v, n) => { const nx = Float64Array.from(rec[n]); if (n === 2) nx[3 * sc.pins[5] + 1] += 1e-3; if (n === 4) nx[3 * 100 + 2] = NaN; return { x: nx, v: vrec[n] }; } };
    const T0 = Date.now(), run = X.runScene("TWIST", [same, replay, bad], { steps: 10 }), T = Date.now() - T0, A = run.arms, md = X.modelOf(X.sceneOf("TWIST"));
    ok("!! a real TWIST run of 10 steps: REF ran 10, pins at their targets (moving ones), finite, no contact; the arm that runs REF's own solve has every pin, is finite, drift 0",
        run.ref.steps === 10 && run.ref.pins && run.ref.finite && run.ref.contact === 0 && A.SAME.pins && A.SAME.finite && A.SAME.ran === 10 && A.SAME.drift === 0 && A.SAME.gaps.every((g) => Math.abs(g) < 1e-9));
    ok("!! the twist angle is the pinned columns': 2 x (pi/3) x 10/300 after 10 steps (to 1e-12)", near(run.twistAngle, 2 * (Math.PI / 3) * (10 / 300), 1e-12), String(run.twistAngle));
    const adj = new Set(); for (let e = 0; e < md.edges.length / 2; e++) { adj.add(md.edges[2 * e] + "," + md.edges[2 * e + 1]); adj.add(md.edges[2 * e + 1] + "," + md.edges[2 * e]); }
    let apart = Infinity; const x9 = rec[9]; for (let i = 0; i < 441; i++) for (let j = 0; j < 441; j++) if (i !== j && !adj.has(i + "," + j)) apart = Math.min(apart, Math.hypot(x9[3 * i] - x9[3 * j], x9[3 * i + 1] - x9[3 * j + 1], x9[3 * i + 2] - x9[3 * j + 2]));
    ok("!! minApart is the smallest distance between vertices that share no edge, on REF's positions at step 9 (recomputed here by brute force, to the last digit); with apart off it is not measured (Infinity)", run.ref.minApart === apart && apart > 0.03 && apart < 0.04 && X.runScene("HANG", [], { steps: 1, apart: false }).ref.minApart === Infinity, `${run.ref.minApart} vs ${apart}`);
    ok("!! the arm's energy estimate is its largest r.excess / den over the steps (recomputed in the arm, to the last digit)", A.SAME.excess === excess && excess > 0);
    ok("!! drift is the largest vertex distance from REF at the end over the sheet's 0.5 m: an arm 1 cm off at one vertex reads 0.02; vmax is the fastest free vertex (3, 4, 12 -> 13 m/s)", near(A.REPLAY.drift, 0.02, 1e-12) && A.REPLAY.vmax === 13 && A.REPLAY.ran === 10, `${A.REPLAY.drift} ${A.REPLAY.vmax}`);
    ok("!! a pin 1 mm off at step 2 makes pins false; a NaN at step 4 ends the arm there (ran 5, not finite, drift null) and every earlier pin is read", A.BAD.pins === false && A.BAD.ran === 5 && A.BAD.finite === false && A.BAD.drift === null && A.BAD.gaps.length === 4);
    ok("!! the times are per step and bounded by the wall clock (REF and the arm), and positive", run.ref.ms > 0 && run.ref.ms * 10 <= T && A.SAME.ms > 0 && A.SAME.ms * A.SAME.ran <= T, `${run.ref.ms} ${A.SAME.ms} of ${T} ms`);
    // ---- readings at their edges ----
    ok("!! gapStats: a gap of exactly -1e-6 is not below the line", X.gapStats({ gaps: [-1e-6, 0.1] }).negative === 0 && X.gapStats({ gaps: [-1.0000001e-6] }).negative === 1);
    const V = (edit) => X.verdictOf(mkAu(edit).results).split("; ");
    ok("!! B NO on a tie between 5 and 10 alone (HANG's matched 10 equal to its 5)", V((a) => { a.results.HANG.arms["XPBD-MATCHED-10"].gaps = fill(0.3); })[1].endsWith(": NO"));
    ok("!! C counts exactly 2x its floor as within (TWIST 0.12 against 0.06: 3 OF 3)", V((a) => { a.results.TWIST.arms["XPBD-MATCHED-200"].gaps = fill(0.06); })[2].includes("IN 3 OF 3"));
    ok("!! D counts a tie as not smaller (HANG's matched 5 equal to its shipped 5: 2 OF 3)", V((a) => { a.results.HANG.arms["XPBD-MATCHED-5"].gaps = fill(0.5); })[3].includes("IN 2 OF 3"));
    const R = X.report(mkAu((a) => { for (const s of X.SCENES) a.results[s].solves.iterations = [80, 50, 70, 60]; }));
    ok("!! the REF line sorts the iterations before reading them (80, 50, 70, 60 -> median 65 largest 80)", R[0].includes("iterations median 65 largest 80"));
    // ---- checks at their edges ----
    const C = (edit) => X.checksOf(mkAu(edit));
    ok("!! check 2 green at exactly 1e-5, check 3 at exactly 1e-6", C((a) => { a.energy.worst = 1e-5; a.gradient.worst = 1e-6; }).slice(1, 3).every((r) => r.ok));
    ok("!! check 5 green at exactly 99.5 percent (199 of 200) and red at 198", C((a) => { a.results.HANG.solves = { count: 200, converged: 199, tight: 0, iterations: [1] }; for (const s of ["DRAPE", "TWIST"]) a.results[s].solves = { count: 0, converged: 0, tight: 0, iterations: [1] }; })[4].ok
        && !C((a) => { a.results.HANG.solves = { count: 200, converged: 198, tight: 0, iterations: [1] }; for (const s of ["DRAPE", "TWIST"]) a.results[s].solves = { count: 0, converged: 0, tight: 0, iterations: [1] }; })[4].ok);
    ok("!! check 6 red when no step was measured at all", (() => { const c = C((a) => { for (const s of X.SCENES) for (const id of X.ARM_IDS.slice(1)) a.results[s].arms[id].gaps = fill(null); }); return !c[5].ok && c.filter((r) => !r.ok).length === 1; })());
    // ---- the agreements, recomputed ----
    let ew = 0; for (const e of FX.energy) { const m = IP.buildClothModel(e.rest, e.faces, e.pinned), r = IP.evaluate(m, e.x, { inertial: e.inertial, current: e.current, planes: e.planes, dt: 1 / 300, gravity: 9.81 }); for (const t of IP.TERM_NAMES) { const d = Math.abs(r.terms[t] - e.terms[t]); if (d > 1e-12) ew = Math.max(ew, d / Math.abs(e.terms[t])); } }
    ok("!! energyAgreement's worst is relative to NeDO's term (recomputed here, to the last digit), and NeDO's float32 shows (above 1e-8)", X.energyAgreement(FX).worst === ew && ew > 1e-8);
    const copy = () => JSON.parse(JSON.stringify(FX)), e1 = copy(), e2 = copy(); e1.energy[2].edges[7] += 1; e2.energy[2].hinges[9] += 1;
    ok("!! a single edge or hinge index off in the LAST fixture turns the structure red", X.energyAgreement(e1).structure === false && X.energyAgreement(e2).structure === false && X.energyAgreement(FX).structure === true);
    const gc = FX.energy.find((c) => c.case === "contact"), gm = IP.buildClothModel(gc.rest, gc.faces, gc.pinned), gctx = { inertial: gc.inertial, current: gc.current, planes: gc.planes, dt: 1 / 300, gravity: 9.81 }, gg = IP.evaluate(gm, gc.x, gctx, { gradient: "exact" }).grad;
    let gsc = 0, gw = 0; for (const v of gg) gsc = Math.max(gsc, Math.abs(v));
    for (let i = 0; i < gg.length; i++) { const p = Float64Array.from(gc.x), q = Float64Array.from(gc.x); p[i] += 1e-8; q[i] -= 1e-8; gw = Math.max(gw, Math.abs((IP.evaluate(gm, p, gctx).total - IP.evaluate(gm, q, gctx).total) / 2e-8 - gg[i]) / gsc); }
    ok("!! gradientAgreement's worst is relative to the largest component (recomputed here, to the last digit)", X.gradientAgreement(FX).worst === gw && X.gradientAgreement(FX).scale === gsc);
    // ---- the measure on geometry the fixtures do not have: tilted, curved, sliding ----
    const D = X.sceneOf("DRAPE"), keep = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) keep.push(r * 21 + c);
    const idx = new Map(keep.map((v, i) => [v, i])), r5 = new Float64Array(75); keep.forEach((v, i) => r5.set(D.rest.slice(3 * v, 3 * v + 3), 3 * i));
    const f5 = []; for (let f = 0; f < 800; f++) { const t = [D.faces[3 * f], D.faces[3 * f + 1], D.faces[3 * f + 2]]; if (t.every((v) => idx.has(v))) f5.push(...t.map((v) => idx.get(v))); }
    let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; };
    const [ca, sa, cb, sb] = [Math.cos(0.7), Math.sin(0.7), Math.cos(-1.1), Math.sin(-1.1)], rot = (p) => { const y = p[1] * ca - p[2] * sa, z = p[1] * sa + p[2] * ca; return [p[0] * cb + y * sb, -p[0] * sb + y * cb, z]; };
    const tilt = new Float64Array(75); for (let i = 0; i < 25; i++) tilt.set(rot([r5[3 * i], r5[3 * i + 1], r5[3 * i + 2]]), 3 * i);
    const m0 = IP.buildClothModel(r5, f5, null), mt = IP.buildClothModel(tilt, f5, null), cl = (a, b, t) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= t);
    ok("!! the precompute does not care how the rest sheet is turned: rotated about two axes, its dm inverse, areas, masses and hinge weights agree within 1e-12 and its edges and hinges are the same",
        cl(m0.dmInv, mt.dmInv, 1e-12) && cl(m0.area, mt.area, 1e-15) && cl(m0.vertexMass, mt.vertexMass, 1e-15) && cl(m0.bendingWeight, mt.bendingWeight, 1e-15) && J([...m0.edges]) === J([...mt.edges]) && J([...m0.hinges]) === J([...mt.hinges]) && tilt.some((v, i) => i % 3 === 1 && Math.abs(v) > 0.01));
    ok("!! a rest triangle of area 1e-9 builds; a collapsed one throws", (() => { try { IP.buildClothModel([0, 0, 0, 1e-3, 0, 0, 0, 0, 2e-6], [0, 1, 2], null); } catch { return false; } try { IP.buildClothModel([0, 0, 0, 1e-3, 0, 0, 2e-3, 0, 0], [0, 1, 2], null); return false; } catch { return true; } })());
    const fd = (m, x, ctx, h) => { const g = IP.evaluate(m, x, ctx, { gradient: "exact" }).grad; let s = 0, w = 0; for (const v of g) s = Math.max(s, Math.abs(v)); for (let i = 0; i < x.length; i++) { const p = Float64Array.from(x), q = Float64Array.from(x); p[i] += h; q[i] -= h; w = Math.max(w, Math.abs((IP.evaluate(m, p, ctx).total - IP.evaluate(m, q, ctx).total) / (2 * h) - g[i]) / s); } return { w, s }; };
    const crumple = tilt.map((v) => v + 0.004 * rnd()), still = { inertial: tilt, current: tilt, planes: null, dt: 1 / 300, gravity: 0 };
    const bend = fd(IP.buildClothModel(tilt, f5, null, { density: 1e-9, triKe: 0, triKa: 0, edgeKe: 1, friction: 0 }), crumple, still, 1e-7);
    const str = fd(IP.buildClothModel(tilt, f5, null, { density: 1e-9, triKe: 10, triKa: 20, edgeKe: 0, friction: 0 }), crumple, still, 1e-7);
    ok("!! each term's gradient alone on a crumpled tilted sheet (the others switched off, so none can hide it): bending and stretching within 1e-8 of their largest component by central differences", bend.w <= 1e-8 && str.w <= 1e-8 && bend.s > 0.1 && str.s > 0.1, `${bend.w.toExponential(2)} ${str.w.toExponential(2)}`);
    const cur = new Float64Array(75), xx = new Float64Array(75);
    for (let i = 0; i < 25; i++) { const d = [r5[3 * i] * 0.4, 0.15, r5[3 * i + 2] * 0.4], L = Math.hypot(...d), Rr = 0.1505 + 0.0004 * rnd(); for (let q = 0; q < 3; q++) cur[3 * i + q] = d[q] / L * Rr; for (let q = 0; q < 3; q++) xx[3 * i + q] = cur[3 * i + q] - 0.0015 * d[q] / L + (i % 3 ? 0.00002 : 0.0006) * rnd(); }
    const P = X.spherePlanes(cur); P.displacement = P.displacement.map(() => 0.00001 * rnd());
    const mc = IP.buildClothModel(r5, f5, null, { density: 1e-9, triKe: 0, triKa: 0, edgeKe: 0, friction: 0.6 }), cc = { inertial: cur, current: cur, planes: P, dt: 1 / 300, gravity: 0 }, ev = IP.evaluate(mc, xx, cc);
    let bc = 0, bf = 0, stick = 0, slide = 0; const eps = 0.01 / 300;
    for (let i = 0; i < 25; i++) {
        const k = 3 * i, nv = [P.normals[k], P.normals[k + 1], P.normals[k + 2]], gap = (xx[k] - P.points[k]) * nv[0] + (xx[k + 1] - P.points[k + 1]) * nv[1] + (xx[k + 2] - P.points[k + 2]) * nv[2], pen = Math.max(0.002 - gap, 0);
        if (pen <= 0) continue; const load = 1000 * pen * pen / 0.002; bc += load * pen / 3;
        const rv = [0, 1, 2].map((q) => xx[k + q] - cur[k + q] - P.displacement[k + q]), rn = rv[0] * nv[0] + rv[1] * nv[1] + rv[2] * nv[2], t = Math.hypot(...rv.map((v, q) => v - rn * nv[q]));
        if (t < eps) { stick++; bf += 0.6 * load * t * t / eps * (1 - t / (3 * eps)); } else { slide++; bf += 0.6 * load * (t - eps / 3); }
    }
    ok("!! on a sheet pressed into the sphere (curved normals, every vertex in contact, both friction branches): the contact and friction energies are k p^3 / 3r and mu load times NeDO's smoothed slip, summed here (1e-12 relative)", Math.abs(ev.terms.body_contact - bc) <= 1e-12 * bc && Math.abs(ev.terms.body_friction - bf) <= 1e-12 * bf && stick > 3 && slide > 3, `${stick} sticking, ${slide} sliding`);
    const cg = fd(mc, xx, cc, 1e-9), dd = IP.difference(mc, xx, cur, cc), tot = IP.evaluate(mc, xx, cc).total - IP.evaluate(mc, cur, cc).total;
    ok("!! there the exact gradient is the energy's (central differences at 1e-9, within 1e-7 of the largest component), and the difference is the totals' (1e-12 J)", cg.w <= 1e-7 && cg.s > 1 && Math.abs(dd - tot) <= 1e-12 && Math.abs(dd) > 1e-3, `${cg.w.toExponential(2)}`);
    const nn = [0.36, 0.48, 0.8], rr = [3e-5, -2e-5, 5e-5];
    const fwCheck = (e) => { const f = IP.frictionWork(...rr, ...nn, 2, e), rn = rr[0] * nn[0] + rr[1] * nn[1] + rr[2] * nn[2], t = rr.map((v, q) => v - rn * nn[q]), d = Math.hypot(...t), ratio = Math.min(d / e, 1), der = d < e ? 2 * ratio * (2 - ratio) : 2;
        return Math.abs(f.gx * nn[0] + f.gy * nn[1] + f.gz * nn[2]) < 1e-15 && [f.gx, f.gy, f.gz].every((g, q) => Math.abs(g - der * t[q] / d) < 1e-14) && Math.abs(f.value - (d < e ? 2 * d * ratio * (1 - ratio / 3) : 2 * (d - e / 3))) < 1e-18; };
    ok("!! frictionWork on a slanted plane: the gradient lies in the plane along the slip, its size the derivative, in both branches; with no slip at all it is exactly zero and finite",
        fwCheck(1e-3) && fwCheck(1e-6) && (() => { const f = IP.frictionWork(0, 0, 0, ...nn, 2, 1e-4); return f.gx === 0 && f.gy === 0 && f.gz === 0 && f.value === 0; })());
    const hx = Float64Array.from(tilt), H0 = mt.hinges; hx.set(hx.slice(3 * H0[2], 3 * H0[2] + 3), 3 * H0[0]);
    ok("!! a hinge with one face collapsed reads 0 (NeDO skips it), not NaN; evaluate without a gradient returns none", IP.hingeAngle(hx, H0, 0) === 0 && IP.evaluate(m0, r5, still).grad === null && IP.evaluate(m0, r5, still, { gradient: "nedo" }).grad instanceof Float64Array);
    // ---- h96a: scenes, the sphere, the stall rule, the frame witness ----
    ok("!! an unknown scene's error names it", (() => { try { X.sceneOf("FLAG"); return false; } catch (e) { return e.message === "no scene FLAG"; } })());
    const off = { centre: [0.1, -0.2, 0.3], radius: 0.5 }, px = Float64Array.from([0.4, 0.1, 0.2, -0.3, 0.2, 0.9, 0.1, 0.5, 0.3]), PO = X.spherePlanes(px, off);
    ok("!! spherePlanes about any sphere: each point is the centre plus the radius along the unit direction to the vertex (three vertices, an offset centre, to 1e-15)", [0, 1, 2].every((i) => { const d = [0, 1, 2].map((q) => px[3 * i + q] - off.centre[q]), L = Math.hypot(...d); return [0, 1, 2].every((q) => near(PO.normals[3 * i + q], d[q] / L, 1e-15) && near(PO.points[3 * i + q], off.centre[q] + 0.5 * d[q] / L, 1e-15)); }));
    const Tw = X.sceneOf("TWIST"), mtw = X.modelOf(Tw), stw = X.xpbdSetup(Tw, mtw, X.MATCHED), ball = { centre: [-0.25 + 1e-3, 0, -0.25 + 1e-3], radius: 0.05 };
    const bb = { pos: Float64Array.from(Tw.rest), vel: new Float64Array(1323), pred: new Float64Array(1323), prev: new Float64Array(1323) };
    X.xpbdFrame(bb, stw, { dt: X.DT, iterations: 5, gravity: [0, 0, 0], sphere: ball });
    let inBall = 0; const dist = (i) => Math.hypot(bb.pos[3 * i] - ball.centre[0], bb.pos[3 * i + 1] - ball.centre[1], bb.pos[3 * i + 2] - ball.centre[2]);
    for (let i = 0; i < 441; i++) if (!mtw.pinned[i] && dist(i) < 0.052 - 1e-12) inBall++;
    // the push is along the vertex's own direction from the centre (vertex 22 started at +x and +z of it), and vertex 220,
    // FREE and 0.35 m from the ball, is not pulled onto it (440 is a TWIST pin, so it could not show that)
    const dirCos = (i) => { const p = [0, 1, 2].map((q) => bb.pos[3 * i + q] - ball.centre[q]), r = [0, 1, 2].map((q) => Tw.rest[3 * i + q] - ball.centre[q]); return (p[0] * r[0] + p[1] * r[1] + p[2] * r[2]) / (Math.hypot(...p) * Math.hypot(...r)); };
    ok("!! the sphere about an offset centre holding a pin: the pin stays where it is (pins are not projected), no free vertex ends inside radius + 0.002, the free ones it caught sit on that surface, a far corner is untouched by it, a free vertex 0.35 m away is not drawn onto it, and the caught vertex is pushed along its own direction from the centre",
        bb.pos[0] === Tw.rest[0] && bb.pos[1] === 0 && bb.pos[2] === Tw.rest[2] && inBall === 0 && near(dist(22), 0.052, 1e-12) && dist(440) > 0.5 && dist(220) > 0.3 && dirCos(22) > 0.99);
    const D0 = X.sceneOf("DRAPE"), mD = X.modelOf(D0), pD = X.stepProblem(D0, D0.rest, new Float64Array(1323), 0), K = 12;
    const gseq = [X.lbfgs(mD, pD.ctx, pD.x0, { ...X.LBFGS, tolerance: 0, stall: 1e9, maxIterations: 0 }).gmax];
    for (let k = 1; k <= K; k++) gseq.push(X.lbfgs(mD, pD.ctx, pD.x0, { ...X.LBFGS, tolerance: 0, stall: 1e9, maxIterations: k }).gmax);
    const stopAt = (st) => { let best = gseq[0], bestAt = 0; for (let it = 0; it < K; it++) { if (it - bestAt >= st) return it; if (gseq[it + 1] < 0.9 * best) { best = gseq[it + 1]; bestAt = it + 1; } } return K; };
    ok("!! the stall rule as registered: no 10 percent fall in the best gradient for `stall` iterations stops the solve; replayed here from the gradient after 0..12 iterations, the stops at stall 0, 1, 2 and 3 are lbfgs's own",
        [0, 1, 2, 3].every((st) => { const r = X.lbfgs(mD, pD.ctx, pD.x0, { ...X.LBFGS, tolerance: 0, stall: st, maxIterations: K }); return r.iterations === stopAt(st) && r.stalled === (stopAt(st) < K); }) && stopAt(0) === 0, J([0, 1, 2, 3].map(stopAt)));
    const fi = (bump) => X.frameIdentity(2, 5, (buf, setup, o) => { X.xpbdFrame(buf, setup, o); bump(buf); });
    ok("!! the frame witness can fail: a frame that moves one coordinate by 1e-12 is not the same, nor one that changes only a velocity; HANG's ten frames move the sheet about g t^2 / 2 (5.4 mm), not more than 1 cm",
        fi((b) => { b.pos[7] += 1e-12; }).same === false && fi((b) => { b.vel[7] += 1e-12; }).same === false && fi(() => {}).same === true && X.frameIdentity().moved < 0.01 && X.frameIdentity().moved > 0.005);
}

console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
sec("H101. THE STRONGER REFERENCE (registered after H99's run; brain/HEAD_TO_HEAD.md)");
{
    ok("!! two references: H96's is LBFGS itself (memory 20, no restarts) and stays the default; H101's is memory 50 with 5 restarts, the rest H96's",
        X.REFERENCES.h96 === X.LBFGS && !("restarts" in X.LBFGS) && J(X.REFERENCES.h101) === J({ ...X.LBFGS, memory: 50, restarts: 5 }) && X.constantsOf().reference === "h96" && X.constantsOf().LBFGS.memory === 20 && X.constantsOf("h101").LBFGS.restarts === 5);
    const st = JSON.parse(fs.readFileSync(new URL("./h101-drape46.json", import.meta.url), "utf8")), scene = X.sceneOf("DRAPE"), model = X.modelOf(scene);
    const p = X.stepProblem(scene, Float64Array.from(st.x), Float64Array.from(st.v), 46);
    const a = X.lbfgs(model, p.ctx, p.x0), a2 = X.lbfgs(model, p.ctx, p.x0, X.REFERENCES.h96), b = X.lbfgs(model, p.ctx, p.x0, X.REFERENCES.h101);
    ok("!! DRAPE's step 46 on the reference's own trajectory (tools/ship/h101-drape46.json): H96's reference stops on a failed line search at 1.06e-8 N after 151 iterations, unconverged, exactly as before H101 (the default and h96 agree to the bit)",
        !a.converged && !a.stalled && a.iterations === 151 && Math.abs(a.gmax - 1.0578886417962494e-8) < 1e-20 && a2.gmax === a.gmax && a2.iterations === a.iterations, `${a.gmax} after ${a.iterations}`);
    ok("!! and H101's converges there (3.27e-9 N after 153)", b.converged && b.gmax < 1e-8 && b.iterations === 153, `${b.gmax} after ${b.iterations}`);
    let err = ""; try { X.runScene("HANG", [], { steps: 1, reference: "h99" }); } catch (e) { err = e.message; }
    ok("!! a reference that is not registered is refused by name", err === "runScene: no reference h99");
    const r = X.runScene("HANG", [], { steps: 1, reference: "h101", apart: false });
    { const C = (edit) => X.checksOf(mkAu(edit)).filter((r) => !r.ok).map((r) => r.name.split(" ")[0]).join();
      const h101 = (a) => { a.constants = X.constantsOf("h101"); for (const s of X.SCENES) a.results[s].reference = "h101"; };
      ok("!! check 8 reads the reference: a run on H101's with H101's constants is green; H101's runs under H96's constants, one scene on H96's, an unregistered name, or H101's with memory 20 are each red on 8 alone",
          C(h101) === "" && C((a) => { h101(a); a.constants = X.constantsOf(); }) === "8" && C((a) => { h101(a); a.results.DRAPE.reference = "h96"; }) === "8" && C((a) => { h101(a); a.constants.reference = "h99"; }) === "8" && C((a) => { h101(a); a.constants.LBFGS.memory = 20; }) === "8" && C() === "",
          [C(h101), C((a) => { h101(a); a.constants = X.constantsOf(); })].join(" | ")); }
    ok("!! a run records the reference it used", r.reference === "h101" && X.runScene("HANG", [], { steps: 1, apart: false }).reference === "h96");
}

finished = true; if (fails) process.exitCode = 1;
