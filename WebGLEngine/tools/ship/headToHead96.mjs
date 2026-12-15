// WebGLEngine/tools/ship/headToHead96.mjs -- Round H96 of brain/HEAD_TO_HEAD.md (registered before this was built).
// ---------------------------------------------------------------------------------------------------------------
// XPBD ON NEDO'S YARDSTICK. SweK's XPBD cloth (physics/xpbd/clothLoop.js's own passes) at 5, 10, 20 and 200
// iterations, with the shipped compliances and with compliances matched to NeDO's material, graded by the
// implicit-Euler incremental potential (physics/xpbd/incrementalPotential.mjs, a port of NeDO's energy) against a
// converged reference: every step of every arm's own trajectory is also solved to convergence by L-BFGS from the
// same state, and the arm is scored by how much of the step's energy drop it left on the table.
//
//   gap = (E(x_arm) - E(x*)) / (E(x0) - E(x*))     x0 the inertial prediction, x* the converged minimiser
//
// Three scenes (HANG, DRAPE on a sphere, TWIST), each a 21x21 sheet at NeDO's material and dt, 300 steps.
// Self-contact is off everywhere. The scene runner takes extra arms (H97 adds NeDO's solver through it).
// Reads nothing from disk: the command hands in the fixtures.
// ---------------------------------------------------------------------------------------------------------------
import { buildClothModel, evaluate, difference, freeGradient, NEDO_MATERIAL, NEDO_PHYSICS, TERM_NAMES } from "../../physics/xpbd/incrementalPotential.mjs";
import { predictPass, solveColorPass, finalizePass, clothFrame } from "../../physics/xpbd/clothLoop.js";
import { buildClothConstraints } from "../../physics/xpbd/clothMesh.js";
import { colorConstraints } from "../../physics/xpbd/xpbd.js";

export const SIDE = 21, SPACING = 0.025, STEPS = 300, DT = 1 / 300, G = 9.81;
export const SPHERE = Object.freeze({ centre: [0, 0, 0], radius: 0.15 }), DRAPE_HEIGHT = 0.16, CONTACT_RADIUS = 0.002;
export const TWIST_SPEED = Math.PI / 3;
export const SCENES = Object.freeze(["HANG", "DRAPE", "TWIST"]);
export const SHIPPED = Object.freeze({ structural: 0.0, shear: 0.001, bending: 0.01 });
export const MATCHED = Object.freeze({ structural: 2 / (NEDO_MATERIAL.triKe + NEDO_MATERIAL.triKa), shear: 2 / (NEDO_MATERIAL.triKe + NEDO_MATERIAL.triKa), bending: 0.01 });
export const ITERS = Object.freeze([5, 10, 20, 200]);
export const LBFGS = Object.freeze({ memory: 20, tolerance: 1e-10, accept: 1e-8, stall: 100, maxIterations: 20000 });
// H101 (brain/HEAD_TO_HEAD.md): a stronger reference, registered after H99's run failed check 5 on H96's. Memory 50, and on a line
// search with no acceptable step the memory is cleared and the step retried, at most 5 times per solve. H96's is the default.
export const REFERENCES = Object.freeze({ h96: LBFGS, h101: Object.freeze({ ...LBFGS, memory: 50, restarts: 5 }),
    // H116 (2026-12-10): H101's first; on a solve it does not finish, the same problem again from the same start with memory 400, 20 restarts,
    // stall 2000, keeping whichever ends with the smaller largest gradient. A solve H101 converges on is H101's bit for bit.
    h116: Object.freeze({ ...LBFGS, memory: 50, restarts: 5, fallback: Object.freeze({ ...LBFGS, memory: 400, restarts: 20, stall: 2000 }) }) });
const REGISTERED_REFS = { h96: { mem: 20, restarts: 0 }, h101: { mem: 50, restarts: 5 }, h116: { mem: 50, restarts: 5 } };
export const GAP_FLOOR = 1e-15, NEGATIVE = -1e-6;
export const ARM_IDS = Object.freeze(["REF", ...ITERS.map((k) => `XPBD-SHIPPED-${k}`), ...ITERS.map((k) => `XPBD-MATCHED-${k}`)]);

// ---------- scenes ----------
export function sceneOf(name) {
    if (!SCENES.includes(name)) throw new Error("no scene " + name);
    const n = SIDE * SIDE, rest = new Float64Array(3 * n), faces = [], pinned = new Uint8Array(n);
    const half = 0.5 * (SIDE - 1) * SPACING, y0 = name === "DRAPE" ? DRAPE_HEIGHT : 0;
    for (let r = 0; r < SIDE; r++) for (let c = 0; c < SIDE; c++) {
        const i = r * SIDE + c;
        rest[3 * i] = -half + c * SPACING; rest[3 * i + 1] = y0; rest[3 * i + 2] = -half + r * SPACING;
    }
    for (let r = 0; r < SIDE - 1; r++) for (let c = 0; c < SIDE - 1; c++) {
        const a = r * SIDE + c;
        faces.push(a, a + 1, a + SIDE, a + 1, a + SIDE + 1, a + SIDE);
    }
    if (name === "HANG") { pinned[0] = 1; pinned[SIDE - 1] = 1; }
    if (name === "TWIST") for (let r = 0; r < SIDE; r++) { pinned[r * SIDE] = 1; pinned[r * SIDE + SIDE - 1] = 1; }
    const pins = [...pinned.keys()].filter((i) => pinned[i]);
    const pinTargets = (t) => {
        const out = new Float64Array(3 * pins.length);
        pins.forEach((v, r) => {
            let x = rest[3 * v], y = rest[3 * v + 1], z = rest[3 * v + 2];
            if (name === "TWIST") {
                const a = (v % SIDE === 0 ? -1 : 1) * TWIST_SPEED * t;
                [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
            }
            out[3 * r] = x; out[3 * r + 1] = y; out[3 * r + 2] = z;
        });
        return out;
    };
    const planesAt = name === "DRAPE" ? (x) => spherePlanes(x) : () => null;
    return { name, n, rest, faces: Int32Array.from(faces), pinned, pins, pinTargets, planesAt, gravity: name === "TWIST" ? 0 : G, sphere: name === "DRAPE" ? SPHERE : null };
}

// NeDO's body planes for the analytic sphere: per vertex the closest surface point at the step's start, the outward normal.
export function spherePlanes(x, sphere = SPHERE) {
    const n = x.length / 3, points = new Float64Array(3 * n), normals = new Float64Array(3 * n), displacement = new Float64Array(3 * n);
    const [cx, cy, cz] = sphere.centre;
    for (let i = 0; i < n; i++) {
        const dx = x[3 * i] - cx, dy = x[3 * i + 1] - cy, dz = x[3 * i + 2] - cz, d = Math.hypot(dx, dy, dz);
        const nx = dx / d, ny = dy / d, nz = dz / d;
        normals[3 * i] = nx; normals[3 * i + 1] = ny; normals[3 * i + 2] = nz;
        points[3 * i] = cx + sphere.radius * nx; points[3 * i + 1] = cy + sphere.radius * ny; points[3 * i + 2] = cz + sphere.radius * nz;
    }
    return { points, normals, displacement };
}

export const modelOf = (scene) => buildClothModel(scene.rest, scene.faces, scene.pinned, NEDO_MATERIAL);

export function placePins(scene, x, targets) {
    scene.pins.forEach((v, r) => { x[3 * v] = targets[3 * r]; x[3 * v + 1] = targets[3 * r + 1]; x[3 * v + 2] = targets[3 * r + 2]; });
    return x;
}

// The step problem from (x_n, v_n) at step n: the energy context and the start point x0.
// H102: opts.warm is another start point for the minimiser (NeDO's step, say) -- pins placed on it, the energy (ctx)
// untouched, so the problem and its minimum are the same; only x0 moves. Absent, x0 is the inertial prediction, as before.
export function stepProblem(scene, x, v, n, opts = {}) {
    const inertial = new Float64Array(x.length);
    for (let i = 0; i < x.length; i++) inertial[i] = x[i] + DT * v[i];
    const targets = scene.pinTargets((n + 1) * DT);
    placePins(scene, inertial, targets);
    const x0 = opts.warm ? placePins(scene, Float64Array.from(opts.warm), targets) : Float64Array.from(inertial);
    return { ctx: { inertial, current: Float64Array.from(x), planes: scene.planesAt(x), dt: DT, gravity: scene.gravity }, x0, targets };
}

// ---------- the converged reference: L-BFGS with Armijo backtracking over the free vertices ----------
// H123: `energy` (optional) is another energy to minimise, { evaluate(x) -> { total, terms, grad }, difference(xa, xb) }; absent,
// it is incrementalPotential's own with the exact gradient, as before.
export function lbfgs(model, ctx, x0, cfg = LBFGS, energy = null) {
    const ev_ = energy ? energy.evaluate : (y) => evaluate(model, y, ctx, { gradient: "exact" });
    const diff_ = energy ? energy.difference : (a, b) => difference(model, a, b, ctx);
    const x = Float64Array.from(x0), N = x.length;
    let ev = ev_(x), g = freeGradient(model, ev.grad), E = ev.total;
    const S = [], Y = [], R = [];
    const gmax = (v) => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(v[i])); return m; };
    let it = 0, best = gmax(g), bestAt = 0, stalled = false, restarts = 0;
    for (; it < cfg.maxIterations && gmax(g) > cfg.tolerance; it++) {
        // The float64 floor: no 10 percent fall in the best gradient for cfg.stall iterations.
        if (it - bestAt >= cfg.stall) { stalled = true; break; }
        const q = Float64Array.from(g), alpha = new Array(S.length);
        for (let j = S.length - 1; j >= 0; j--) { let a = 0; for (let i = 0; i < N; i++) a += S[j][i] * q[i]; a *= R[j]; alpha[j] = a; for (let i = 0; i < N; i++) q[i] -= a * Y[j][i]; }
        if (S.length) {
            const j = S.length - 1; let sy = 0, yy = 0;
            for (let i = 0; i < N; i++) { sy += S[j][i] * Y[j][i]; yy += Y[j][i] * Y[j][i]; }
            const gamma = sy / yy; for (let i = 0; i < N; i++) q[i] *= gamma;
        } else { const s = 1 / Math.max(gmax(g), 1e-300) * 1e-4; for (let i = 0; i < N; i++) q[i] *= s; }
        for (let j = 0; j < S.length; j++) { let b = 0; for (let i = 0; i < N; i++) b += Y[j][i] * q[i]; b *= R[j]; for (let i = 0; i < N; i++) q[i] += S[j][i] * (alpha[j] - b); }
        let slope = 0; for (let i = 0; i < N; i++) slope -= g[i] * q[i];
        if (!(slope < 0)) { S.length = Y.length = R.length = 0; for (let i = 0; i < N; i++) q[i] = g[i] * 1e-4 / Math.max(gmax(g), 1e-300); slope = 0; for (let i = 0; i < N; i++) slope -= g[i] * q[i]; }
        let step = 1, accepted = null;
        for (let ls = 0; ls < 60; ls++) {
            const xt = new Float64Array(N);
            for (let i = 0; i < N; i++) xt[i] = x[i] - step * q[i];
            // Armijo on the energy DIFFERENCE, formed element by element (incrementalPotential's difference()).
            if (diff_(xt, x) <= 1e-4 * step * slope) { accepted = { xt, et: ev_(xt) }; break; }
            step *= 0.5;
        }
        if (!accepted) { if (S.length && restarts < (cfg.restarts || 0)) { restarts++; S.length = Y.length = R.length = 0; continue; } break; }
        const gn = freeGradient(model, accepted.et.grad), s = new Float64Array(N), y = new Float64Array(N);
        let sy = 0;
        for (let i = 0; i < N; i++) { s[i] = accepted.xt[i] - x[i]; y[i] = gn[i] - g[i]; sy += s[i] * y[i]; }
        if (sy > 1e-300) { S.push(s); Y.push(y); R.push(1 / sy); if (S.length > cfg.memory) { S.shift(); Y.shift(); R.shift(); } }
        x.set(accepted.xt); g = gn; E = accepted.et.total; ev = accepted.et;
        if (gmax(g) < 0.9 * best) { best = gmax(g); bestAt = it + 1; }
    }
    // An upper estimate of how far E is above the minimum: 0.5 g^T (M/dt^2)^-1 g, the inertia part of the Hessian.
    let excess = 0;
    for (let i = 0; i < model.n; i++) for (let q = 0; q < 3; q++) excess += 0.5 * g[3 * i + q] * g[3 * i + q] * ctx.dt * ctx.dt / model.vertexMass[i];
    return { x, E, terms: ev.terms, iterations: it, gmax: gmax(g), stalled, excess, converged: gmax(g) <= cfg.accept, atTolerance: gmax(g) <= cfg.tolerance };
}

// ---------- XPBD: clothLoop's own passes, plus the sphere as a per-vertex projection after each iteration ----------
export function xpbdSetup(scene, model, compliance) {
    const { cons } = buildClothConstraints(SIDE, SIDE, SPACING, compliance);
    const colors = colorConstraints(cons);
    const invMass = new Float64Array(model.n);
    for (let i = 0; i < model.n; i++) invMass[i] = model.pinned[i] ? 0 : 1 / model.vertexMass[i];
    return { cons, colors, invMass };
}

export function xpbdFrame(buf, setup, { dt, iterations, gravity, sphere }) {
    const { cons, colors, invMass } = setup;
    predictPass(buf, invMass, dt, gravity);
    const lam = new Float64Array(cons.length), rr = sphere ? sphere.radius + CONTACT_RADIUS : 0;
    for (let it = 0; it < iterations; it++) {
        for (let c = 0; c < colors.length; c++) solveColorPass(buf.pred, invMass, cons, colors[c], lam, dt, false);
        if (sphere) for (let i = 0; i < invMass.length; i++) {
            if (!(invMass[i] > 0)) continue;
            const dx = buf.pred[3 * i] - sphere.centre[0], dy = buf.pred[3 * i + 1] - sphere.centre[1], dz = buf.pred[3 * i + 2] - sphere.centre[2], d = Math.hypot(dx, dy, dz);
            if (d < rr && d > 0) { buf.pred[3 * i] = sphere.centre[0] + rr * dx / d; buf.pred[3 * i + 1] = sphere.centre[1] + rr * dy / d; buf.pred[3 * i + 2] = sphere.centre[2] + rr * dz / d; }
        }
    }
    finalizePass(buf, invMass, dt);
    return buf;
}

// Check 4's witness: the frame without a sphere against clothFrame, byte for byte, on HANG. frame is the one tested
// (xpbdFrame; the gate hands in a broken one to see the comparison fail).
export function frameIdentity(frames = 10, iterations = 5, frame = xpbdFrame) {
    const scene = sceneOf("HANG"), model = modelOf(scene), setup = xpbdSetup(scene, model, SHIPPED);
    const mk = () => ({ pos: Float64Array.from(scene.rest), vel: new Float64Array(3 * model.n), pred: new Float64Array(3 * model.n), prev: new Float64Array(3 * model.n) });
    const a = mk(), b = mk();
    for (let f = 0; f < frames; f++) {
        frame(a, setup, { dt: DT, iterations, gravity: [0, -G, 0], sphere: null });
        clothFrame(b, setup.invMass, setup.cons, setup.colors, { dt: DT, iterations, gravity: [0, -G, 0] });
    }
    let same = true;
    for (let i = 0; i < a.pos.length; i++) if (a.pos[i] !== b.pos[i] || a.vel[i] !== b.vel[i]) same = false;
    let moved = 0; for (let i = 0; i < a.pos.length; i++) moved = Math.max(moved, Math.abs(a.pos[i] - scene.rest[i]));
    return { same, moved };
}

// An arm is { id, make(scene, model) -> stepper }, stepper(x, v, n) -> { x, v } (x_{n+1}, v_{n+1}).
export function xpbdArm(id, compliance, iterations) {
    return {
        id, make(scene, model) {
            const setup = xpbdSetup(scene, model, compliance), gvec = [0, -scene.gravity, 0];
            return (x, v, n) => {
                const buf = { pos: Float64Array.from(x), vel: Float64Array.from(v), pred: new Float64Array(x.length), prev: new Float64Array(x.length) };
                placePins(scene, buf.pos, scene.pinTargets((n + 1) * DT));
                xpbdFrame(buf, setup, { dt: DT, iterations, gravity: gvec, sphere: scene.sphere });
                return { x: buf.pos, v: buf.vel };
            };
        },
    };
}

export const XPBD_ARMS = () => [...ITERS.map((k) => xpbdArm(`XPBD-SHIPPED-${k}`, SHIPPED, k)), ...ITERS.map((k) => xpbdArm(`XPBD-MATCHED-${k}`, MATCHED, k))];

// ---------- one scene: REF first, then each arm with a reference solve at every step ----------
export function runScene(name, arms = XPBD_ARMS(), opts = {}) {
    const scene = sceneOf(name), model = modelOf(scene), steps = opts.steps ?? STEPS;
    const solves = [];
    const refName = opts.reference || "h96", refCfg = REFERENCES[refName];
    if (!refCfg) throw new Error("runScene: no reference " + refName);
    const solve = (x, v, n) => {
        const p = stepProblem(scene, x, v, n); let r = lbfgs(model, p.ctx, p.x0, refCfg), fb = false, rescued = false;
        if (!r.converged && refCfg.fallback) { const f = lbfgs(model, p.ctx, p.x0, refCfg.fallback); fb = true; rescued = f.converged; if (f.gmax < r.gmax) r = { ...f, iterations: r.iterations + f.iterations }; }
        solves.push({ it: r.iterations, ok: r.converged, tight: r.atTolerance, fb, rescued }); return { p, r };
    };
    const finite = (a) => a.every(Number.isFinite);
    const pinsAt = (x, n) => { const t = scene.pinTargets((n + 1) * DT); return scene.pins.every((v, r) => x[3 * v] === t[3 * r] && x[3 * v + 1] === t[3 * r + 1] && x[3 * v + 2] === t[3 * r + 2]); };
    // REF
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    let refContact = 0, refPins = true, refFinite = true, minApart = Infinity;
    const adj = new Set(); for (let e = 0; e < model.edges.length / 2; e++) adj.add(model.edges[2 * e] * model.n + model.edges[2 * e + 1]);
    const t0 = Date.now();
    for (let n = 0; n < steps; n++) {
        const { r } = solve(x, v, n);
        refContact = Math.max(refContact, r.terms.body_contact);
        const xn = r.x, vn = new Float64Array(xn.length);
        for (let i = 0; i < xn.length; i++) vn[i] = (xn[i] - x[i]) / DT;
        refPins = refPins && pinsAt(xn, n); refFinite = refFinite && finite(xn);
        if (opts.apart !== false && (n % 10 === 9)) for (let i = 0; i < model.n; i++) for (let j = i + 1; j < model.n; j++) {
            if (adj.has(i * model.n + j)) continue;
            minApart = Math.min(minApart, Math.hypot(xn[3 * i] - xn[3 * j], xn[3 * i + 1] - xn[3 * j + 1], xn[3 * i + 2] - xn[3 * j + 2]));
        }
        x = xn; v = vn;
    }
    const ref = { id: "REF", final: x, ms: (Date.now() - t0) / steps, pins: refPins, finite: refFinite, steps, contact: refContact, minApart };
    const out = { scene: name, ref, arms: {} };
    for (const arm of arms) {
        const stepper = arm.make(scene, model);
        let ax = Float64Array.from(scene.rest), av = new Float64Array(3 * model.n), ms = 0, pins = true, fin = true, ran = 0, vmax = 0;
        const gaps = [];
        let excess = 0;
        for (let n = 0; n < steps; n++) {
            const { p, r } = solve(ax, av, n);
            const s0 = Date.now(), nx = stepper(ax, av, n); ms += Date.now() - s0;
            ran++;
            fin = fin && finite(nx.x) && finite(nx.v);
            if (!fin) break;
            pins = pins && pinsAt(nx.x, n);
            const num = difference(model, nx.x, r.x, p.ctx), den = difference(model, p.x0, r.x, p.ctx);
            gaps.push(den < GAP_FLOOR ? null : num / den);
            if (den >= GAP_FLOOR) excess = Math.max(excess, r.excess / den);
            for (let i = 0; i < model.n; i++) if (!model.pinned[i]) vmax = Math.max(vmax, Math.hypot(nx.v[3 * i], nx.v[3 * i + 1], nx.v[3 * i + 2]));
            ax = nx.x; av = nx.v;
        }
        let drift = 0;
        if (fin) for (let i = 0; i < model.n; i++) drift = Math.max(drift, Math.hypot(ax[3 * i] - x[3 * i], ax[3 * i + 1] - x[3 * i + 1], ax[3 * i + 2] - x[3 * i + 2]));
        out.arms[arm.id] = { gaps, excess, ran, finite: fin, pins, ms: ms / Math.max(ran, 1), drift: fin ? drift / ((SIDE - 1) * SPACING) : null, vmax };
    }
    out.reference = refName;
    out.solves = { count: solves.length, converged: solves.filter((s) => s.ok).length, tight: solves.filter((s) => s.tight).length, iterations: solves.map((s) => s.it), ...(refCfg.fallback ? { fallback: solves.filter((s) => s.fb).length, rescued: solves.filter((s) => s.rescued).length } : {}) };
    if (name === "TWIST") {
        const col = (c) => { const a = x.slice(3 * c, 3 * c + 3), b = x.slice(3 * ((SIDE - 1) * SIDE + c), 3 * ((SIDE - 1) * SIDE + c) + 3); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
        const u = col(0), w = col(SIDE - 1), cos = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w));
        out.twistAngle = Math.acos(Math.max(-1, Math.min(1, cos)));
    }
    return out;
}

// ---------- readings ----------
const sortNum = (a) => a.filter((g) => g !== null).slice().sort((p, q) => p - q);
export function quantile(sorted, q) {
    if (!sorted.length) return null;
    const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
export function gapStats(arm) {
    const s = sortNum(arm.gaps);
    return { median: quantile(s, 0.5), p90: quantile(s, 0.9), max: s.length ? s[s.length - 1] : null, leftOut: arm.gaps.filter((g) => g === null).length, negative: s.filter((g) => g < NEGATIVE).length, n: s.length };
}
const medianOf = (res, scene, id) => gapStats(res[scene].arms[id]).median;
const f3 = (v) => (v === null || v === undefined ? "n/a" : Math.abs(v) >= 0.01 || v === 0 ? v.toFixed(4) : v.toExponential(2));

// res: { HANG: runScene(...), DRAPE: ..., TWIST: ... }
export function verdictOf(res) {
    const per = (id) => SCENES.map((s) => `${s} ${f3(medianOf(res, s, id))}`).join(" / ");
    const A = `XPBD (MATCHED) AT 5 ITERATIONS, MEDIAN STEP GAP: ${per("XPBD-MATCHED-5")}`;
    const falls = SCENES.every((s) => { const m = [5, 10, 20].map((k) => medianOf(res, s, `XPBD-MATCHED-${k}`)); return m.every((v) => v !== null) && m[0] > m[1] && m[1] > m[2]; });
    const B = `THE GAP FALLS FROM 5 TO 10 TO 20 ITERATIONS IN EVERY SCENE: ${falls ? "YES" : "NO"}`;
    const near = SCENES.filter((s) => { const a = medianOf(res, s, "XPBD-MATCHED-20"), f = medianOf(res, s, "XPBD-MATCHED-200"); return a !== null && f !== null && a <= 2 * f; }).length;
    const C = `AT 20 ITERATIONS XPBD (MATCHED) IS WITHIN 2X OF ITS 200-ITERATION FLOOR IN ${near} OF 3 SCENES`;
    const better = SCENES.filter((s) => { const m = medianOf(res, s, "XPBD-MATCHED-5"), h = medianOf(res, s, "XPBD-SHIPPED-5"); return m !== null && h !== null && m < h; }).length;
    const D = `THE MATCHED COMPLIANCE HAS THE SMALLER GAP AT 5 ITERATIONS IN ${better} OF 3 SCENES`;
    const E = `DRIFT FROM IMPLICIT EULER AFTER 1 S, XPBD (MATCHED) AT 5: ${SCENES.map((s) => `${s} ${f3(res[s].arms["XPBD-MATCHED-5"].drift)}`).join(" / ")}`;
    const F = `XPBD (SHIPPED) AT 200 ITERATIONS, MEDIAN STEP GAP: ${per("XPBD-SHIPPED-200")}`;
    return [A, B, C, D, E, F].join("; ");
}

// fixtures: { energy: [...] } from tools/ship/nedo-fixtures.json.
export function energyAgreement(fixtures) {
    let worst = 0, structure = true;
    for (const e of fixtures.energy) {
        const m = buildClothModel(e.rest, e.faces, e.pinned, NEDO_MATERIAL);
        structure = structure && m.edges.length === e.edges.length && m.edges.every((v, i) => v === e.edges[i]) && m.hinges.length === e.hinges.length && m.hinges.every((v, i) => v === e.hinges[i]);
        const r = evaluate(m, e.x, { inertial: e.inertial, current: e.current, planes: e.planes, dt: NEDO_PHYSICS.dt, gravity: NEDO_PHYSICS.gravity });
        for (const t of TERM_NAMES) {
            const a = r.terms[t], b = e.terms[t], d = Math.abs(a - b);
            if (d > 1e-12) worst = Math.max(worst, d / Math.abs(b));
        }
    }
    return { worst, structure, cases: fixtures.energy.length };
}

// Central differences on the exact gradient (the "contact" fixture: every term live).
// h = 1e-8: the difference's own truncation error falls as h^2 against the stiff cubic contact (5.4e-6, 5.4e-8 of
// the largest component at h = 1e-7, 1e-8, measured), so a larger h measures the difference, not the gradient.
export function gradientAgreement(fixtures, h = 1e-8) {
    const e = fixtures.energy.find((c) => c.case === "contact");
    const m = buildClothModel(e.rest, e.faces, e.pinned, NEDO_MATERIAL);
    const ctx = { inertial: e.inertial, current: e.current, planes: e.planes, dt: NEDO_PHYSICS.dt, gravity: NEDO_PHYSICS.gravity };
    const g = evaluate(m, e.x, ctx, { gradient: "exact" }).grad;
    let worst = 0, scale = 0;
    for (let i = 0; i < g.length; i++) scale = Math.max(scale, Math.abs(g[i]));
    for (let i = 0; i < g.length; i++) {
        const xp = Float64Array.from(e.x), xm = Float64Array.from(e.x);
        xp[i] += h; xm[i] -= h;
        const fd = (evaluate(m, xp, ctx).total - evaluate(m, xm, ctx).total) / (2 * h);
        worst = Math.max(worst, Math.abs(fd - g[i]) / scale);
    }
    return { worst, scale };
}

export function constantsOf(reference = "h96") {
    return { reference, SIDE, SPACING, STEPS, DT, G, SPHERE: { centre: SPHERE.centre.slice(), radius: SPHERE.radius }, DRAPE_HEIGHT, CONTACT_RADIUS, TWIST_SPEED, SHIPPED: { ...SHIPPED }, MATCHED: { ...MATCHED }, ITERS: ITERS.slice(), LBFGS: { ...REFERENCES[reference] }, material: { ...NEDO_MATERIAL }, physics: { ...NEDO_PHYSICS } };
}

const REGISTERED = { SIDE: 21, SPACING: 0.025, STEPS: 300, DT: 1 / 300, G: 9.81, radius: 0.15, DRAPE_HEIGHT: 0.16, CONTACT_RADIUS: 0.002, TWIST_SPEED: Math.PI / 3, matched: 1 / 15, tol: 1e-10, accept: 1e-8, stall: 100, mem: 20, maxIt: 20000 };

// The ten registered checks. au: { results (runScene's, by scene; may come from parts), energy, gradient, frame, constants }.
export function checksOf(au, opts = {}) {
    const R = au.results, ids = opts.armIds || ARM_IDS.filter((a) => a !== "REF"), steps = opts.steps ?? STEPS;
    const allSolves = SCENES.reduce((a, s) => a + R[s].solves.count, 0), allOk = SCENES.reduce((a, s) => a + R[s].solves.converged, 0);
    let negatives = 0, measured = 0, worstExcess = 0;
    for (const s of SCENES) for (const id of ids) if (R[s].arms[id]) worstExcess = Math.max(worstExcess, R[s].arms[id].excess);
    for (const s of SCENES) for (const id of ids) { if (!R[s].arms[id]) continue; const st = gapStats(R[s].arms[id]); negatives += st.negative; measured += st.n; }
    const c = au.constants, m = c.material;
    return [
        { name: "1 EVERY ARM RAN EVERY STEP IN EVERY SCENE, EVERY POSITION FINITE", ok: SCENES.every((s) => R[s].ref.finite && R[s].ref.steps === steps && ids.every((id) => R[s].arms[id] && R[s].arms[id].ran === steps && R[s].arms[id].finite)) },
        { name: "2 THE MEASURE IS NEDO'S ENERGY, TERM BY TERM (1e-5 RELATIVE OR 1e-12 J), ITS MESH PRECOMPUTE THE SAME", ok: au.energy.cases === 3 && au.energy.structure && au.energy.worst <= 1e-5, detail: `worst ${au.energy.worst.toExponential(2)}` },
        { name: "3 THE EXACT GRADIENT IS THE ENERGY'S (CENTRAL DIFFERENCES, 1e-6 RELATIVE)", ok: au.gradient.worst <= 1e-6 && au.gradient.scale > 0, detail: `worst ${au.gradient.worst.toExponential(2)}` },
        { name: "4 THE XPBD FRAME WITHOUT A SPHERE IS clothFrame TO THE LAST DIGIT", ok: au.frame.same && au.frame.moved > 0 },
        { name: "5 THE REFERENCE CONVERGED (1e-8 N) ON AT LEAST 99.5 PERCENT OF ITS SOLVES, ITS ENERGY ESTIMATE BELOW 1e-9 OF EVERY DENOMINATOR", ok: allSolves > 0 && allOk >= 0.995 * allSolves && worstExcess < 1e-9, detail: `${allOk} of ${allSolves}; worst estimate ${worstExcess.toExponential(2)}` },
        { name: "6 THE REFERENCE IS NOT BEATEN (AT MOST 0.5 PERCENT OF STEPS BELOW -1e-6)", ok: measured > 0 && negatives <= 0.005 * measured, detail: `${negatives} of ${measured}` },
        { name: "7 EVERY PIN AT ITS TARGET AT EVERY STEP IN EVERY ARM", ok: SCENES.every((s) => R[s].ref.pins && ids.every((id) => R[s].arms[id] && R[s].arms[id].pins)) },
        { name: "8 THE MATERIAL, dt, SIZES AND SPEEDS ARE THE REGISTERED ONES", ok: c.SIDE === REGISTERED.SIDE && c.SPACING === REGISTERED.SPACING && c.STEPS === REGISTERED.STEPS && c.DT === REGISTERED.DT && c.G === REGISTERED.G && c.SPHERE.radius === REGISTERED.radius && c.DRAPE_HEIGHT === REGISTERED.DRAPE_HEIGHT && c.CONTACT_RADIUS === REGISTERED.CONTACT_RADIUS && c.TWIST_SPEED === REGISTERED.TWIST_SPEED && Math.abs(c.MATCHED.structural - REGISTERED.matched) < 1e-15 && c.MATCHED.shear === c.MATCHED.structural && c.MATCHED.bending === 0.01 && c.SHIPPED.structural === 0 && c.SHIPPED.shear === 0.001 && c.SHIPPED.bending === 0.01 && c.LBFGS.tolerance === REGISTERED.tol && c.LBFGS.accept === REGISTERED.accept && c.LBFGS.stall === REGISTERED.stall && !!REGISTERED_REFS[c.reference || "h96"] && c.LBFGS.memory === REGISTERED_REFS[c.reference || "h96"].mem && (c.LBFGS.restarts || 0) === REGISTERED_REFS[c.reference || "h96"].restarts && SCENES.every((s) => (R[s].reference || "h96") === (c.reference || "h96")) && c.LBFGS.maxIterations === REGISTERED.maxIt && m.density === 0.2 && m.triKe === 10 && m.triKa === 20 && m.edgeKe === 0.001 && m.friction === 0.6 && c.physics.bodyStiffness === 1000 && c.physics.bodyRadius === 0.002 && c.physics.frictionEps === 0.01 && c.physics.dt === 1 / 300 && c.ITERS.join() === "5,10,20,200" },
        { name: "9 THE SPHERE REACHES THE RUN (REF'S CONTACT ENERGY IS POSITIVE IN DRAPE)", ok: R.DRAPE.ref.contact > 0 },
        { name: "10 THE TWIST REACHES 120 DEGREES BETWEEN THE PINNED COLUMNS AT 1 S", ok: Math.abs(R.TWIST.twistAngle - 2 * Math.PI / 3) < 1e-9, detail: `${(R.TWIST.twistAngle * 180 / Math.PI).toFixed(6)} deg` },
    ];
}

export function report(au, opts = {}) {
    const R = au.results, ids = opts.armIds || ARM_IDS.filter((a) => a !== "REF"), lines = [];
    for (const s of SCENES) {
        const iters = R[s].solves.iterations.slice().sort((a, b) => a - b);
        lines.push(`REF ${s}: ${R[s].solves.count} solves, ${R[s].solves.converged} converged at 1e-8 N, ${R[s].solves.tight} at 1e-10 N, iterations median ${quantile(iters, 0.5)} largest ${iters[iters.length - 1]}; ${R[s].ref.ms.toFixed(1)} ms a step`);
        for (const id of ids) {
            const a = R[s].arms[id], st = gapStats(a);
            lines.push(`GAP ${s} ${id}: median ${f3(st.median)} p90 ${f3(st.p90)} largest ${f3(st.max)} left out ${st.leftOut} below -1e-6 ${st.negative}; DRIFT ${f3(a.drift)}; ${a.ms.toFixed(2)} ms a step`);
        }
        lines.push(`REPORTED ${s}: smallest distance between non-neighbour vertices on REF's run ${f3(R[s].ref.minApart)} m`);
    }
    const checks = checksOf(au, opts), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R)}`);
    return lines;
}
