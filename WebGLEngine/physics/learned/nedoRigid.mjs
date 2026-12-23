// WebGLEngine/physics/learned/nedoRigid.mjs -- H178
// ---------------------------------------------------------------------------------------------------------------
// RIGID BODIES ON HINGES AND A FLOOR, STEPPED BY NEDO RIGID. A port of the Newton developers' experimental learned optimizer of rigid
// bodies (newton-physics/newton-neural pull/8 @ 6491141: rigid.py, network.py, optimizer_kernels.py, kernels.py; Apache-2.0, see
// physics/learned/nedo/NOTICE) with its weights, nedo-rigid-pr8. One network node per body, one edge per body-body hinge. A body's
// inputs are 6-vectors (force, torque) in its own frame: this iteration's gradient and the last three (gradient, direction) pairs. The
// network answers with one direction per body and two step scales for the world, a length and an angle.
//
// THE ENERGY IS OURS, so that a reference can minimise the same number: inertia about the free motion with gravity, hinges as plain
// penalties (anchors 1/2 k d^2, axes k (1 - a.b)), and box corners against a floor at y = 0 with the cloth energy's contact and
// friction. Newton's forces differ from its gradient only at second order in the angle a body turns away from its free motion or a
// hinge's axes tilt apart. H187: boxes touch each other when the world says `collide`: Newton's scheme, each contact's normal and its point on
// either box fixed for the step (nedoBoxContact.mjs) with the load k p at depth p into a band, the law these weights were trained with; `law:
// "linear"` gives the floor that law too. Contacts add no edge to the network's graph, as in Newton's. Bodies turn about their centre of mass; quaternions are x, y, z, w. Float64.
// ---------------------------------------------------------------------------------------------------------------
import { apply, gelu, layerNorm, silu, softClip } from "./nedoNet.mjs";
import { linearInto } from "./nedoNetFast.mjs";   // nedoNet.linear, blocked: the same sums in the same order
import { contactPotential, frictionWork } from "../xpbd/incrementalPotential.mjs";
import { boxContacts, pairKeys } from "./nedoBoxContact.mjs";

export const RIGID = Object.freeze({ dt: 1 / 240, gravity: 9.81, linearKe: 1e5, angularKe: 1e5, contactRadius: 0.002, contactKe: 3e4, frictionEps: 0.01, friction: 0.6, law: "cubic", lagged: false, collide: false, band: 0.005, reach: 0.03 });
const TINY = Number.MIN_VALUE * 2 ** 52;   // the smallest normal float64

// ---------- vectors and quaternions ----------
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, s = 1) => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const v3 = (x, i) => [x[3 * i], x[3 * i + 1], x[3 * i + 2]], q4 = (x, i) => [x[4 * i], x[4 * i + 1], x[4 * i + 2], x[4 * i + 3]];
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const conj = (q) => [-q[0], -q[1], -q[2], q[3]], unit = (q) => { const l = Math.hypot(...q); return q.map((v) => v / l); };
export const rotate = (q, v) => { const t = mul(cross(q, v), 2); return add(add(v, t, q[3]), cross(q, t)); };
const back = (q, v) => rotate(conj(q), v);
/** The rotation by the vector w. */
export const expq = (w) => { const a = Math.hypot(...w), s = a > 1e-8 ? Math.sin(a / 2) / a : 0.5 - a * a / 48; return [w[0] * s, w[1] * s, w[2] * s, Math.cos(a / 2)]; };
/** The rotation vector of q, at most half a turn. */
export const logq = (q) => { const s = q[3] < 0 ? -1 : 1, l = Math.hypot(q[0], q[1], q[2]), k = l > 1e-9 ? 2 * Math.atan2(l, s * q[3]) / l : 2; return [q[0] * s * k, q[1] * s * k, q[2] * s * k]; };
// u + w x u / 2 + k w x (w x u): the inverse right Jacobian of the rotation vector w on u
const jrInv = (w, u) => { const a = Math.hypot(...w), k = a > 1e-4 ? 1 / (a * a) - (1 + Math.cos(a)) / (2 * a * Math.sin(a)) : 1 / 12 + a * a / 720, c = cross(w, u); return add(add(u, c, 0.5), cross(w, c), k); };

// ---------- the world ----------
// bodies: [{ half: [hx, hy, hz], density, pos, quat, and vel and spin (world) if it starts moving }], hinges: [{ parent (-1 the world), child, axis, parentAnchor, childAnchor }] in each
// body's own frame (the world's for parent -1). A hinge's axis is one vector in the parent's frame and the child starts aligned. Bodies
// hinged to each other never touch (`hinged`), as in Newton's, whose joints leave their two shapes out of contact.
export function rigidWorld(bodies, hinges, options = {}) {
    const n = bodies.length, mass = new Float64Array(n), inertia = new Float64Array(3 * n), pos = Float64Array.from(bodies.flatMap((b) => b.pos)), quat = Float64Array.from(bodies.flatMap((b) => unit(b.quat || [0, 0, 0, 1])));
    bodies.forEach(({ half: [x, y, z], density }, i) => { const m = mass[i] = 8 * x * y * z * density; inertia.set([m * (y * y + z * z) / 3, m * (x * x + z * z) / 3, m * (x * x + y * y) / 3], 3 * i); });
    const label = Array.from({ length: n }, (_, i) => i), find = (i) => (label[i] === i ? i : find(label[i]));
    const pairs = hinges.filter((h) => h.parent >= 0).map((h) => [h.parent, h.child]);
    for (const [a, b] of pairs) label[find(b)] = find(a);
    const roots = label.map((_, i) => find(i)), ids = [...new Set(roots)];
    const joints = hinges.map((h) => ({ ...h, childAxis: back(q4(quat, h.child), h.parent < 0 ? h.axis : rotate(q4(quat, h.parent), h.axis)) }));
    return { n, mass, inertia, half: bodies.map((b) => b.half), corners: bodies.map(({ half: h }) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1 ? h[0] : -h[0], c & 2 ? h[1] : -h[1], c & 4 ? h[2] : -h[2]])), joints, floor: !!options.floor,
             graph: bodyGraph(n, pairs), object: roots.map((r) => ids.indexOf(r)), group: new Array(n).fill(0), hinged: pairKeys(pairs, n), pos, quat, vel: Float64Array.from(bodies.flatMap((b) => b.vel || [0, 0, 0])), spin: Float64Array.from(bodies.flatMap((b) => b.spin || [0, 0, 0])), cfg: { ...RIGID, ...options } };
}
/** Every pair both ways and a loop on every body, as lists of sources. */
export function bodyGraph(n, pairs) { const g = Array.from({ length: n }, () => []); for (const [a, b] of pairs) g[b].push(a); for (const [a, b] of pairs) g[a].push(b); g.forEach((l, i) => l.push(i)); return g; }

// ---------- free motion ----------
/** The pose after dt with velocity v, spin w (world), and the acceleration g; inertia is the body's diagonal. Newton's integrate_rigid_body. */
export function freeMotion(pos, q, v, w, I, g, dt) {
    const b = back(q, w), t = cross(b, [I[0] * b[0], I[1] * b[1], I[2] * b[2]]), s = rotate(q, [0, 1, 2].map((c) => b[c] - dt * t[c] / I[c])), r = qmul([...s, 0], q);
    return { pos: add(pos, add(v, g, dt), dt), quat: unit(q.map((x, c) => x + 0.5 * dt * r[c])) };
}

// ---------- the energy ----------
// A contact's value, load and the load's slope by depth (times s, in the order H178 multiplied): the cloth energy's k p^2 / r, or Newton's k p.
export function pressing(gap, band, ke, law) {
    if (law === "linear") { const p = Math.max(band - gap, 0); return { value: 0.5 * ke * p * p, load: ke * p, slope: (s) => (p > 0 ? s * ke : 0) }; }
    const hit = contactPotential(gap, band, ke); return { value: hit.value, load: hit.load, slope: (s) => s * 2 * ke * hit.penetration / band };
}
// Friction rides on a load. H178 took the load of the pose itself, whose slope then enters the gradient; under Newton's law that puts a kink in the
// energy where a contact opens (the load leaves zero at a slope), which nothing can minimise across. `lagged` takes the load of the step's start
// instead, as incremental-potential codes do, so the energy is smooth. { value, g: its gradient along the surface, up: along n }, hit = pressing() at the pose, was = at the start.
const UP = [0, 1, 0];
function rubbing(slid, n, hit, was, cfg) {
    const load = cfg.lagged ? was.load : hit.load; if (!(load > 0)) return { value: 0, g: [0, 0, 0], up: 0 };
    const fr = frictionWork(...slid, ...n, cfg.friction * load, cfg.frictionEps * cfg.dt);
    return { value: fr.value, g: [fr.gx, fr.gy, fr.gz], up: cfg.lagged ? 0 : -hit.slope(cfg.friction * fr.unit) };
}
// One box-box contact at a pose: the points' arms, how far apart they are along the normal, and how far they have slid past each other this step.
function touchAt(c, { pos, quat }, ctx) {
    const at = (b, p, P, Q) => { const r = rotate(q4(Q, b), p); return { r, x: add(v3(P, b), r) }; }, A = at(c.a, c.pa, pos, quat), B = at(c.b, c.pb, pos, quat), A0 = at(c.a, c.pa, ctx.pos, ctx.quat), B0 = at(c.b, c.pb, ctx.pos, ctx.quat);
    const w = add(B.x, A.x, -1); return { ra: A.r, rb: B.r, gap: dot(w, c.n), was: dot(add(B0.x, A0.x, -1), c.n), slid: add(w, add(B0.x, A0.x, -1), -1) };
}
// A hinge at a pose: its anchors' separation, its axis as each body carries it, and the arms from the two centres of mass.
function hingeAt(j, { pos, quat }) {
    const P = j.parent, qc = q4(quat, j.child), rc = rotate(qc, j.childAnchor), rp = P < 0 ? j.parentAnchor : rotate(q4(quat, P), j.parentAnchor);
    return { gap: add(add(v3(pos, j.child), rc), P < 0 ? rp : add(v3(pos, P), rp), -1), a: P < 0 ? j.axis : rotate(q4(quat, P), j.axis), b: rotate(qc, j.childAxis), rc, rp };
}
/** At (pos, quat): { total, terms, grad } with grad 6 per body, the derivative by a world translation and a world rotation about the centre. */
export function rigidEnergy(world, pos, quat, ctx) {
    const { cfg, n } = world, k2 = 1 / (cfg.dt * cfg.dt), terms = { inertia: 0, hinges: 0, contact: 0, friction: 0 }, grad = new Float64Array(6 * n);
    const push = (b, f, t) => { for (let c = 0; c < 3; c++) { grad[6 * b + c] += f[c]; grad[6 * b + 3 + c] += t[c]; } };
    for (let b = 0; b < n; b++) {
        const q = q4(quat, b), d = add(v3(pos, b), v3(ctx.targetPos, b), -1), w = logq(qmul(conj(q), q4(ctx.targetQuat, b))), I = v3(world.inertia, b), Iw = [I[0] * w[0], I[1] * w[1], I[2] * w[2]];
        terms.inertia += 0.5 * k2 * (world.mass[b] * dot(d, d) + dot(w, Iw));
        push(b, mul(d, world.mass[b] * k2), rotate(q, mul(jrInv(w, Iw), -k2)));
        if (world.floor) for (const c of world.corners[b]) {
            const r = rotate(q, c), x = add(v3(pos, b), r), hit = pressing(x[1], cfg.contactRadius, cfg.contactKe, cfg.law);
            if (!(hit.load > 0) && !cfg.lagged) continue;
            const from = add(v3(ctx.pos, b), rotate(q4(ctx.quat, b), c)), fr = rubbing(add(x, from, -1), UP, hit, pressing(from[1], cfg.contactRadius, cfg.contactKe, cfg.law), cfg);
            terms.contact += hit.value; terms.friction += fr.value;
            const f = [fr.g[0], fr.g[1] - hit.load + fr.up, fr.g[2]];
            push(b, f, cross(r, f));
        }
    }
    for (const c of ctx.contacts || []) {
        const t = touchAt(c, { pos, quat }, ctx), hit = pressing(t.gap, cfg.band, cfg.contactKe, "linear"), fr = rubbing(t.slid, c.n, hit, pressing(t.was, cfg.band, cfg.contactKe, "linear"), cfg), f = add(fr.g, c.n, fr.up - hit.load);
        terms.contact += hit.value; terms.friction += fr.value; push(c.b, f, cross(t.rb, f)); push(c.a, mul(f, -1), cross(t.ra, mul(f, -1)));
    }
    for (const j of world.joints) {
        const P = j.parent, h = hingeAt(j, { pos, quat }), f = mul(h.gap, cfg.linearKe), t = mul(cross(h.a, h.b), cfg.angularKe), e = add(h.a, h.b, -1);
        terms.hinges += 0.5 * cfg.linearKe * dot(h.gap, h.gap) + 0.5 * cfg.angularKe * dot(e, e);
        push(j.child, f, add(cross(h.rc, f), t)); if (P >= 0) push(P, mul(f, -1), add(cross(h.rp, mul(f, -1)), t, -1));
    }
    return { total: terms.inertia + terms.hinges + terms.contact + terms.friction, terms, grad };
}
/** E(a) - E(b) for two poses, term by term, so a line search near the minimum sees less rounding than two totals. */
export function rigidDifference(world, a, b, ctx) {
    const { cfg, n } = world, k2 = 1 / (cfg.dt * cfg.dt); let s = 0;
    const half = (u, v, k) => { for (let c = 0; c < 3; c++) s += 0.5 * k * (u[c] - v[c]) * (u[c] + v[c]); };   // k/2 (|u|^2 - |v|^2)
    for (let i = 0; i < n; i++) {
        const I = v3(world.inertia, i), t = q4(ctx.targetQuat, i), w = [a, b].map((p) => logq(qmul(conj(q4(p.quat, i)), t)).map((v, c) => v * Math.sqrt(I[c])));
        half(add(v3(a.pos, i), v3(ctx.targetPos, i), -1), add(v3(b.pos, i), v3(ctx.targetPos, i), -1), k2 * world.mass[i]); half(w[0], w[1], k2);
        if (world.floor) for (const c of world.corners[i]) {
            const from = add(v3(ctx.pos, i), rotate(q4(ctx.quat, i), c)), was = pressing(from[1], cfg.contactRadius, cfg.contactKe, cfg.law), e = [a, b].map((p) => { const x = add(v3(p.pos, i), rotate(q4(p.quat, i), c)), hit = pressing(x[1], cfg.contactRadius, cfg.contactKe, cfg.law), m = add(x, from, -1); return hit.value + rubbing(m, UP, hit, was, cfg).value; });
            s += e[0] - e[1];
        }
    }
    for (const c of ctx.contacts || []) {
        const e = [a, b].map((p) => { const t = touchAt(c, p, ctx), hit = pressing(t.gap, cfg.band, cfg.contactKe, "linear"); return hit.value + rubbing(t.slid, c.n, hit, pressing(t.was, cfg.band, cfg.contactKe, "linear"), cfg).value; });
        s += e[0] - e[1];
    }
    for (const j of world.joints) {
        const [u, v] = [a, b].map((p) => hingeAt(j, p)); half(u.gap, v.gap, cfg.linearKe); half(add(u.a, u.b, -1), add(v.a, v.b, -1), cfg.angularKe);
    }
    return s;
}
/** dE/dw from the world torque t at the rotation exp(w): the left Jacobian's transpose, t - w x t (1 - cos)/|w|^2 + w x (w x t) (|w| - sin)/|w|^3. */
export function leftJacobianT(w, t) { const a = Math.hypot(...w), s = a > 1e-3, c = cross(w, t); return add(add(t, c, s ? (Math.cos(a) - 1) / (a * a) : a * a / 24 - 0.5), cross(w, c), s ? (a - Math.sin(a)) / (a * a * a) : 1 / 6 - a * a / 120); }
/** The pose moved by 6 numbers per body: a translation and a world rotation vector. */
export function moved(pos, quat, step) {
    const p = Float64Array.from(pos), r = Float64Array.from(quat);
    for (let b = 0; b < pos.length / 3; b++) { for (let c = 0; c < 3; c++) p[3 * b + c] += step[6 * b + c]; r.set(unit(qmul(expq([step[6 * b + 3], step[6 * b + 4], step[6 * b + 5]]), q4(quat, b))), 4 * b); }
    return { pos: p, quat: r };
}

// ---------- the network ----------
/** The 42 inputs of every body, vectors in the body's frame: gradient, then (gradient, direction) pairs newest first. fixed[b]: held still. */
export function rigidFeatures(gradient, past, fixed, object) {
    const n = fixed.length, out = new Float64Array(42 * n), O = Math.max(...object) + 1, rms = [];
    for (let o = 0; o < O; o++) for (let p = 0; p < 2; p++) {
        let peak = 0, sum = 0, free = 0;
        for (let b = 0; b < n; b++) if (object[b] === o && !fixed[b]) { free++; for (let c = 0; c < 3; c++) peak = Math.max(peak, Math.abs(gradient[6 * b + 3 * p + c])); }
        for (let b = 0; b < n; b++) if (object[b] === o && !fixed[b]) for (let c = 0; c < 3; c++) sum += (gradient[6 * b + 3 * p + c] / (peak || 1)) ** 2;
        rms.push(Math.max(peak * Math.sqrt(Math.max(sum / Math.max(3 * free, 1), TINY)), TINY));
    }
    for (let b = 0; b < n; b++) if (!fixed[b]) for (let c = 0; c < 6; c++) {
        const s = rms[2 * object[b] + (c > 2 ? 1 : 0)]; out[42 * b + c] = softClip(gradient[6 * b + c] / s);
        past.forEach((h, i) => { out[42 * b + 6 + 12 * i + c] = softClip(h.gradient[6 * b + c] / s); out[42 * b + 12 + 12 * i + c] = softClip(h.direction[6 * b + c]); });
    }
    return out;
}
/** NeDO's network at the rigid weights' size. logScale: two numbers per group. { direction (6 per body), logScale } */
export function rigidNetwork(W, features, graph, group, logScale) {
    const n = graph.length, C = W["output_norm.weight"].length, I = features.length / n, G = logScale.length / 2, L = (x, r, i, name, o) => linearInto(new Float64Array(r * o), x, r, i, W[name + ".weight"], W[name + ".bias"], o), N = (x, name) => layerNorm(x, n, C, W[name + ".weight"], W[name + ".bias"]);
    const h = L(apply(L(features, n, I, "input_encoder.0", C), silu), n, C, "input_encoder.2", C), a = N(h, "blocks.0.norm1"), mean = new Float64Array(n * C);
    graph.forEach((list, v) => { for (const u of list) for (let c = 0; c < C; c++) mean[v * C + c] += a[u * C + c] / list.length; });
    L(mean, n, C, "blocks.0.projection", C).forEach((v, i) => { h[i] += v; });
    L(apply(L(N(h, "blocks.0.norm2"), n, C, "blocks.0.mlp.0", 4 * C), gelu), n, 4 * C, "blocks.0.mlp.2", C).forEach((v, i) => { h[i] += v; });
    const z = N(h, "output_norm"), pooled = new Float64Array(G * C), size = new Array(G).fill(0);
    for (const g of group) size[g]++;
    for (let v = 0; v < n; v++) for (let c = 0; c < C; c++) pooled[group[v] * C + c] += z[v * C + c] / size[group[v]];
    const s = L(apply(L(pooled, G, C, "scale_head.0", C), silu), G, C, "scale_head.2", 2);
    return { direction: apply(L(apply(L(z, n, C, "direction_head.0", C), silu), n, C, "direction_head.2", 6), Math.tanh), logScale: logScale.map((v, i) => v + Math.sign(s[i]) * Math.log1p(Math.log1p(Math.abs(s[i])))) };
}

// ---------- the step ----------
export const INITIAL_SCALE = 1e-4, CARRY_RATIO = 1e8, WINDOW = 3;
/** state: { pos, quat, vel, spin (world), follow (the part of gravity each body followed last step), past, logScale } */
export const rigidState = (world) => ({ pos: Float64Array.from(world.pos), quat: Float64Array.from(world.quat), vel: Float64Array.from(world.vel), spin: Float64Array.from(world.spin), follow: new Float64Array(world.n).fill(1), past: null, logScale: null });
/** The step's problem: the free motion as the inertial target, and the start pose, which falls only as much as the body did last step. */
export function rigidProblem(world, state) {
    const { cfg, n } = world, at = (scale) => { const p = new Float64Array(3 * n), q = new Float64Array(4 * n); for (let b = 0; b < n; b++) { const m = freeMotion(v3(state.pos, b), q4(state.quat, b), v3(state.vel, b), v3(state.spin, b), v3(world.inertia, b), [0, -cfg.gravity * scale(b), 0], cfg.dt); p.set(m.pos, 3 * b); q.set(m.quat, 4 * b); } return { pos: p, quat: q }; };
    const target = at(() => 1);
    return { ctx: { targetPos: target.pos, targetQuat: target.quat, pos: state.pos, quat: state.quat, ...(cfg.collide ? { contacts: boxContacts(world.half, state.pos, state.quat, cfg.reach, world.hinged) } : {}) }, target, start: at((b) => state.follow[b]) };
}
/** NeDO rigid's iterations from the problem's start. Moves state.past and state.logScale; returns the pose. */
export function rigidIterate(world, state, problem, W, iterations, trace = null) {
    const n = world.n, fixed = new Uint8Array(n), s0 = Math.log(INITIAL_SCALE), room = Math.log(CARRY_RATIO), frame = (q, v, f) => { const o = new Float64Array(6 * n); for (let b = 0; b < n; b++) for (let p = 0; p < 2; p++) o.set(f(q4(q, b), [0, 1, 2].map((c) => v[6 * b + 3 * p + c])), 6 * b + 3 * p); return o; };
    let pose = problem.start, past = state.past || Array.from({ length: WINDOW }, () => ({ gradient: new Float64Array(6 * n), direction: new Float64Array(6 * n) })), scale = (state.logScale || [s0, s0]).map((v) => Math.min(Math.max(v, s0 - room), s0 + room));
    for (let k = 0; k < iterations; k++) {
        const g = rigidEnergy(world, pose.pos, pose.quat, problem.ctx).grad, local = (v) => frame(pose.quat, v, back);   // the stored vectors stay fixed in the world
        const r = rigidNetwork(W, rigidFeatures(local(g), past.map((h) => ({ gradient: local(h.gradient), direction: local(h.direction) })), fixed, world.object), world.graph, world.group, scale), d = frame(pose.quat, r.direction, rotate);
        scale = r.logScale; past = [{ gradient: g, direction: d }, ...past.slice(0, WINDOW - 1)]; pose = moved(pose.pos, pose.quat, d.map((v, i) => v * Math.exp(scale[i % 6 > 2 ? 1 : 0])));
        if (trace) trace(k, pose);
    }
    state.past = past; state.logScale = scale; return pose;
}
/** The state after a step that ended at pose. */
export function rigidFinish(world, state, pose) {
    const { dt, gravity } = world.cfg, vel = new Float64Array(3 * world.n), spin = new Float64Array(3 * world.n), follow = new Float64Array(world.n);
    for (let b = 0; b < world.n; b++) {
        for (let c = 0; c < 3; c++) vel[3 * b + c] = (pose.pos[3 * b + c] - state.pos[3 * b + c]) / dt;
        spin.set(mul(logq(qmul(q4(pose.quat, b), conj(q4(state.quat, b)))), 1 / dt), 3 * b);
        follow[b] = Math.min(Math.max(-(vel[3 * b + 1] - state.vel[3 * b + 1]) / (dt * gravity), 0), 1);
    }
    return Object.assign(state, { pos: Float64Array.from(pose.pos), quat: Float64Array.from(pose.quat), vel, spin, follow });
}
/** One step of NeDO rigid. */
export const rigidStep = (world, state, W, iterations, trace = null) => rigidFinish(world, state, rigidIterate(world, state, rigidProblem(world, state), W, iterations, trace));
/** The largest distance between a hinge's two anchors. */
export const openHinge = (world, pose) => Math.max(0, ...world.joints.map((j) => Math.hypot(...hingeAt(j, pose).gap)));

// ---------- the scenes ----------
/** Newton's rigid chain, y up: six links on hinges with alternating axes, held at one end, released from the horizontal. */
export function chainWorld(links = 6, height = 1.6) {
    const x = 0.1, y = 0.025, s = Math.SQRT1_2;
    return rigidWorld(Array.from({ length: links }, (_, i) => ({ half: [x, y, y], density: 1000, pos: [x + 2 * x * i, height, 0] })),
        Array.from({ length: links }, (_, i) => ({ parent: i - 1, child: i, axis: i % 2 ? [0, s, -s] : [0, 0, -1], parentAnchor: i ? [x, 0, 0] : [0, height, 0], childAnchor: [-x, 0, 0] })));
}
/** Three loose boxes, turned, dropped apart from each other on the floor: H178's scene, kept as it ran. Contact between bodies is off, and no two of them ever come within reach of each other (H191). */
export const tumbleWorld = () => rigidWorld([[0.07, 0.07, 0.07], [0.1, 0.04, 0.06], [0.05, 0.1, 0.05]].map((half, i) => ({ half, density: 1000, pos: [0.35 * (i - 1), 0.3, 0], quat: expq([0.5 + 0.3 * i, 0.2, 0.6 - 0.4 * i]) })), [], { floor: true });

// H187: boxes that touch each other. Newton's law and margins (2.5 mm a shape) on the floor and between boxes.
const TOUCHING = Object.freeze({ floor: true, collide: true, law: "linear", lagged: true, contactRadius: 0.005 });
/** Newton's box stack, y up: five boxes above each other, each a little smaller and turned against the one below. */
export const stackWorld = (options = {}) => rigidWorld([0, 1, 2, 3, 4].map((i) => ({ half: [0.07 - 0.006 * i, 0.05, 0.07 - 0.006 * i], density: 1000, pos: [0.012 * i, 0.07 + 0.125 * i, 0.008 * i], quat: expq([0, 0.25 * i, 0]) })), [], { ...TOUCHING, ...options });
/** Six boxes of three shapes, tumbled, dropped onto one spot. */
export const heapWorld = (options = {}) => rigidWorld([0, 1, 2, 3, 4, 5].map((i) => ({ half: [[0.07, 0.07, 0.07], [0.1, 0.04, 0.06], [0.05, 0.1, 0.05]][i % 3], density: 1000, pos: [0.03 * Math.cos(2.4 * i), 0.16 + 0.24 * i, 0.03 * Math.sin(2.4 * i)], quat: expq([0.5 + 0.3 * i, 0.2 * i, 0.6 - 0.4 * i]) })), [], { ...TOUCHING, ...options });

// H191: bodies thrown together, and links that fold onto each other.
/** Three loose boxes in the air, the outer two thrown at the middle one at 1.5 m/s; they meet above the floor and come down together. */
export const knockWorld = (options = {}) => rigidWorld([[0.07, 0.07, 0.07], [0.1, 0.04, 0.06], [0.05, 0.1, 0.05]].map((half, i) => ({ half, density: 1000, pos: [0.3 * (i - 1), i === 1 ? 0.52 : 0.5, 0.02 * (i - 1)], quat: expq([0.5 + 0.3 * i, 0.2, 0.6 - 0.4 * i]),
    vel: [1.5 * (1 - i), 0, 0], spin: [0, 2 * (i - 1), 1] })), [], { ...TOUCHING, ...options });
/** Newton's chain with nothing holding it: eight links hanging end down, a little off the vertical, let go 5 cm above the floor, so they pile up. */
export function pileWorld(options = {}, links = 8) {
    const x = 0.1, y = 0.025, s = Math.SQRT1_2, q = qmul(expq([0.15, 0, 0.1]), expq([0, 0, -Math.PI / 2])), along = rotate(q, [1, 0, 0]), top = 0.05 - 2 * x * links * along[1];
    return rigidWorld(Array.from({ length: links }, (_, i) => ({ half: [x, y, y], density: 1000, pos: along.map((d, c) => d * (x + 2 * x * i) + (c === 1 ? top : 0)), quat: q })),
        Array.from({ length: links - 1 }, (_, i) => ({ parent: i, child: i + 1, axis: i % 2 ? [0, 0, -1] : [0, s, -s], parentAnchor: [x, 0, 0], childAnchor: [-x, 0, 0] })), { ...TOUCHING, ...options });
}
