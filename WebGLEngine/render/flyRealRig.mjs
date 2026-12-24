// WebGLEngine/render/flyRealRig.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
// THE REAL FLY'S SKELETON: from joint angles to every body's place, and from a wanted foot place to a leg's angles (registered first: docs/fly-real.md).
//
//   makeRig(json)              the rig of vendor/flybody/fly.json (67 bodies, 102 joints that each turn about one axis), ready to pose
//   restAngles(rig)            a new angle array at the model's zero pose (standing legs, wings out)
//   clampAngles(rig, q)        every angle held inside the range the model's authors published; returns the largest amount taken off
//   placeBodies(rig, q, root)  { p, q }: every body's position (mm) and turn (w, x, y, z), the order of turning as the model's own file gives it
//   boneRows(places, out)      the same as 3 x 4 rows, 12 numbers a body, which is what the page hands to the graphics card
//   legOf(rig, "L1")           a leg's chain: its bodies, its joints and its foot point
//   solveLeg(rig, leg, q, target, opts)   turns that leg so its foot point comes to `target` (in the thorax's frame), starting from the angles already in q
//
// THE ORDER: a body's turn is its parent's turn, then its own fixed turn, then its joints one after another in the file's order, each about its axis in the body's own
// frame. That is MuJoCo's rule, and the gate holds this file to MuJoCo's own numbers for eight poses drawn at random.
// THE SOLVER is damped least squares with a pull toward the angles it started from, a fixed number of steps, every step held inside the published ranges. It keeps
// nothing between calls, so the same request always gives the same leg. Pure: no I/O, no clock, no random source, no DOM.
"use strict";

export const LEGS = Object.freeze(["L1", "L2", "L3", "R1", "R2", "R3"]);

const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qrot = (q, v) => { const [w, x, y, z] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const qconj = (q) => [q[0], -q[1], -q[2], -q[3]];
const qnorm = (q) => { const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; };
/** The turn by `a` radians about the unit axis `u`. */
export const axisTurn = (u, a) => { const s = Math.sin(a / 2); return [Math.cos(a / 2), u[0] * s, u[1] * s, u[2] * s]; };
export { qmul, qrot, qconj, qnorm };

/** The rig of the packed file, with every fixed turn normalised and every name indexed. */
export function makeRig(json) {
    const n = json.bodies.length, index = {}, jointIndex = {}, joints = [], bodies = [];
    json.bodies.forEach((b, i) => {
        if (index[b.name] !== undefined) throw new Error(`flyRealRig.makeRig: two bodies named ${b.name}`);
        index[b.name] = i;
        const parent = b.parent === null ? -1 : index[b.parent];
        if (parent === undefined || parent >= i) throw new Error(`flyRealRig.makeRig: ${b.name} comes before its parent ${b.parent}`);
        const own = [];
        for (const j of b.joints) { if (jointIndex[j.name] !== undefined) throw new Error(`flyRealRig.makeRig: two joints named ${j.name}`); jointIndex[j.name] = joints.length; own.push(joints.length); joints.push({ name: j.name, body: i, axis: j.axis.slice(), lo: j.range[0], hi: j.range[1], spring: j.spring }); }
        bodies.push({ name: b.name, parent, pos: b.pos.slice(), quat: qnorm(b.quat), joints: own });
    });
    const feet = {}; for (const l of Object.keys(json.feet || {})) feet[l] = { body: index[json.feet[l].body], point: json.feet[l].point.slice() };
    return { n, bodies, joints, index, jointIndex, feet, size: json.size ?? 1 };   // size: how large the fly is drawn (render/flyRealPose.mjs, partsOf); the skeleton itself is always at the published size
}

export const restAngles = (rig) => new Float64Array(rig.joints.length);

/** Holds every angle inside its published range, in place. Returns the largest amount taken off any one of them. */
export function clampAngles(rig, q) {
    let most = 0;
    rig.joints.forEach((j, i) => { const v = q[i] < j.lo ? j.lo : q[i] > j.hi ? j.hi : q[i]; most = Math.max(most, Math.abs(v - q[i])); q[i] = v; });
    return most;
}

const ORIGIN = Object.freeze({ p: Object.freeze([0, 0, 0]), q: Object.freeze([1, 0, 0, 0]) });
function placeOne(rig, i, q, P, Q, root) {
    const b = rig.bodies[i]; let turn, at;
    if (b.parent < 0) { at = root.p; turn = qmul(root.q, b.quat); }
    else { const r = b.parent, pq = [Q[r * 4], Q[r * 4 + 1], Q[r * 4 + 2], Q[r * 4 + 3]], o = qrot(pq, b.pos); at = [P[r * 3] + o[0], P[r * 3 + 1] + o[1], P[r * 3 + 2] + o[2]]; turn = qmul(pq, b.quat); }
    for (const j of b.joints) if (q[j] !== 0) turn = qmul(turn, axisTurn(rig.joints[j].axis, q[j]));
    P[i * 3] = at[0]; P[i * 3 + 1] = at[1]; P[i * 3 + 2] = at[2]; Q[i * 4] = turn[0]; Q[i * 4 + 1] = turn[1]; Q[i * 4 + 2] = turn[2]; Q[i * 4 + 3] = turn[3];
}
/** Every body's place: { p: Float64Array(3 n), q: Float64Array(4 n) }. `root` moves and turns the thorax, and so the whole fly. */
export function placeBodies(rig, q, root = ORIGIN, out = null) {
    const o = out || { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) };
    for (let i = 0; i < rig.n; i++) placeOne(rig, i, q, o.p, o.q, root);
    return o;
}

/** The places as 3 x 4 rows (turn and position), 12 numbers a body. */
export function boneRows(places, out = null) {
    const n = places.p.length / 3, o = out || new Float32Array(n * 12);
    for (let i = 0; i < n; i++) {
        const w = places.q[i * 4], x = places.q[i * 4 + 1], y = places.q[i * 4 + 2], z = places.q[i * 4 + 3], k = i * 12;
        o[k] = 1 - 2 * (y * y + z * z); o[k + 1] = 2 * (x * y - w * z); o[k + 2] = 2 * (x * z + w * y); o[k + 3] = places.p[i * 3];
        o[k + 4] = 2 * (x * y + w * z); o[k + 5] = 1 - 2 * (x * x + z * z); o[k + 6] = 2 * (y * z - w * x); o[k + 7] = places.p[i * 3 + 1];
        o[k + 8] = 2 * (x * z - w * y); o[k + 9] = 2 * (y * z + w * x); o[k + 10] = 1 - 2 * (x * x + y * y); o[k + 11] = places.p[i * 3 + 2];
    }
    return o;
}

/** A point given in body `i`'s own frame, in the frame the places are in. */
export function pointOn(places, i, v) { const o = qrot([places.q[i * 4], places.q[i * 4 + 1], places.q[i * 4 + 2], places.q[i * 4 + 3]], v); return [places.p[i * 3] + o[0], places.p[i * 3 + 1] + o[1], places.p[i * 3 + 2] + o[2]]; }

/** A leg's chain from the coxa to the claw, with its joints in turning order and its foot point. "L1" is the left front leg. */
export function legOf(rig, name) {
    if (!LEGS.includes(name)) throw new Error(`flyRealRig.legOf: ${JSON.stringify(name)} is not one of ${LEGS.join(", ")}`);
    const tag = `T${name[1]}_${name[0] === "L" ? "left" : "right"}`, bodies = ["coxa", "femur", "tibia", "tarsus", "tarsus2", "tarsus3", "tarsus4", "claw"].map((b) => rig.index[`${b}_${tag}`]);
    if (bodies.some((b) => b === undefined)) throw new Error(`flyRealRig.legOf: the rig has no whole leg ${tag}`);
    return { name, tag, bodies, joints: bodies.flatMap((b) => rig.bodies[b].joints), foot: rig.feet[name] };
}

// how willing each joint of a leg is to move while the solver looks for a foot place: the big swings easily, the twists and the toes less
const WILL = Object.freeze({ coxa_abduct: 0.8, coxa_twist: 0.6, coxa: 1, femur_twist: 0.45, femur: 1, tibia: 1, tarsus: 0.6, tarsus2: 0.12, tarsus3: 0.12, tarsus4: 0.12, tarsus5: 0.12 });
const willOf = (name) => WILL[name.replace(/_T[123]_(left|right)$/, "")] ?? 0.3;

/** A leg as the solver wants it: one flat list of joints from the hip out, each with the step from the joint before it (`offset`, then the fixed turn `turn`), and where on that list its points hang. */
function chainOf(rig, leg) {
    if (leg.chain) return leg.chain;
    const m = leg.joints.length, c = { m, id: Int32Array.from(leg.joints), offset: new Float64Array(m * 3), turn: new Float64Array(m * 4), axis: new Float64Array(m * 3), lo: new Float64Array(m), hi: new Float64Array(m), will: new Float64Array(m), after: {}, base: rig.bodies[leg.bodies[0]].parent }; let k = 0;
    for (const b of leg.bodies) {
        const body = rig.bodies[b]; if (!body.joints.length) throw new Error(`flyRealRig: ${body.name} has no joint of its own, which the leg solver needs`);
        body.joints.forEach((j, i) => { const J = rig.joints[j]; c.offset.set(i ? [0, 0, 0] : body.pos, k * 3); c.turn.set(i ? [1, 0, 0, 0] : body.quat, k * 4); c.axis.set(J.axis, k * 3); c.lo[k] = J.lo; c.hi[k] = J.hi; c.will[k] = willOf(J.name); k++; });
        c.after[b] = k - 1;   // a point of this body moves with this joint and all before it
    }
    c.o = new Float64Array(m * 3); c.a = new Float64Array(m * 3); c.r = new Float64Array(m * 4); c.w = new Float64Array(m); c.q = new Float64Array(m); c.start = new Float64Array(m); c.g = new Float64Array(m * 3); c.at = new Float64Array(3);
    Object.defineProperty(leg, "chain", { value: c }); return c;
}
/** Every joint's origin, axis and turn along the chain, from the angles in c.q; `P`, `R` are the thorax's place. */
function runChain(c, P, R) {
    let px = P[0], py = P[1], pz = P[2], qw = R[0], qx = R[1], qy = R[2], qz = R[3];
    for (let k = 0; k < c.m; k++) {
        const k3 = k * 3, k4 = k * 4, ox = c.offset[k3], oy = c.offset[k3 + 1], oz = c.offset[k3 + 2];
        if (ox !== 0 || oy !== 0 || oz !== 0) { const tx = 2 * (qy * oz - qz * oy), ty = 2 * (qz * ox - qx * oz), tz = 2 * (qx * oy - qy * ox); px += ox + qw * tx + qy * tz - qz * ty; py += oy + qw * ty + qz * tx - qx * tz; pz += oz + qw * tz + qx * ty - qy * tx; }
        const fw = c.turn[k4], fx = c.turn[k4 + 1], fy = c.turn[k4 + 2], fz = c.turn[k4 + 3];
        if (fw !== 1) { const w = qw * fw - qx * fx - qy * fy - qz * fz, x = qw * fx + qx * fw + qy * fz - qz * fy, y = qw * fy - qx * fz + qy * fw + qz * fx, z = qw * fz + qx * fy - qy * fx + qz * fw; qw = w; qx = x; qy = y; qz = z; }
        const ax = c.axis[k3], ay = c.axis[k3 + 1], az = c.axis[k3 + 2], ux = 2 * (qy * az - qz * ay), uy = 2 * (qz * ax - qx * az), uz = 2 * (qx * ay - qy * ax);
        c.a[k3] = ax + qw * ux + qy * uz - qz * uy; c.a[k3 + 1] = ay + qw * uy + qz * ux - qx * uz; c.a[k3 + 2] = az + qw * uz + qx * uy - qy * ux; c.o[k3] = px; c.o[k3 + 1] = py; c.o[k3 + 2] = pz;
        const h = c.q[k] * 0.5, s = Math.sin(h), g = Math.cos(h), hx = ax * s, hy = ay * s, hz = az * s, w = qw * g - qx * hx - qy * hy - qz * hz, x = qw * hx + qx * g + qy * hz - qz * hy, y = qw * hy - qx * hz + qy * g + qz * hx, z = qw * hz + qx * hy - qy * hx + qz * g;
        qw = w; qx = x; qy = y; qz = z; c.r[k4] = w; c.r[k4 + 1] = x; c.r[k4 + 2] = y; c.r[k4 + 3] = z;
    }
}
/** Where a point that hangs on joint `k` is, into c.at. */
function pointAt(c, k, v) {
    const w = c.r[k * 4], x = c.r[k * 4 + 1], y = c.r[k * 4 + 2], z = c.r[k * 4 + 3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    c.at[0] = c.o[k * 3] + v[0] + w * tx + y * tz - z * ty; c.at[1] = c.o[k * 3 + 1] + v[1] + w * ty + z * tx - x * tz; c.at[2] = c.o[k * 3 + 2] + v[2] + w * tz + x * ty - y * tx;
}
/** One damped step that brings the point on joint `k` toward `goal`, every angle held inside its range. */
function reach(c, k, v, goal, damp, gain) {
    pointAt(c, k, v); const nx = c.at[0], ny = c.at[1], nz = c.at[2], ex = goal[0] - nx, ey = goal[1] - ny, ez = goal[2] - nz; let a = damp, d = 0, e = 0, f = damp, g = 0, h = damp;
    for (let i = 0; i <= k; i++) {
        const i3 = i * 3, rx = nx - c.o[i3], ry = ny - c.o[i3 + 1], rz = nz - c.o[i3 + 2], ax = c.a[i3], ay = c.a[i3 + 1], az = c.a[i3 + 2], jx = ay * rz - az * ry, jy = az * rx - ax * rz, jz = ax * ry - ay * rx, w = c.will[i];
        c.g[i3] = jx; c.g[i3 + 1] = jy; c.g[i3 + 2] = jz; a += w * jx * jx; d += w * jx * jy; e += w * jx * jz; f += w * jy * jy; g += w * jy * jz; h += w * jz * jz;
    }
    const c00 = f * h - g * g, c01 = e * g - d * h, c02 = d * g - e * f, det = a * c00 + d * c01 + e * c02, c11 = a * h - e * e, c12 = d * e - a * g, c22 = a * f - d * d;
    const x = (c00 * ex + c01 * ey + c02 * ez) / det, y = (c01 * ex + c11 * ey + c12 * ez) / det, z = (c02 * ex + c12 * ey + c22 * ez) / det;
    for (let i = 0; i <= k; i++) { let by = gain * c.will[i] * (c.g[i * 3] * x + c.g[i * 3 + 1] * y + c.g[i * 3 + 2] * z); by = by > 0.35 ? 0.35 : by < -0.35 ? -0.35 : by; const u = c.q[i] + by; c.q[i] = u < c.lo[i] ? c.lo[i] : u > c.hi[i] ? c.hi[i] : u; }
}

/**
 * Turns one leg so that its foot point reaches `target` (in the frame `root` is given in, the thorax's own by default). Writes the leg's angles into q and returns the distance left, in mm.
 *   steps    how many corrections (a fixed number, so the cost is the same every frame); the last `last` of them look only at the foot, so that nothing undoes it
 *   keep     0 to 1: how strongly the angles are pulled back toward the ones it started from, in the directions that do not move the foot
 *   toe      an optional second point { body, point, target, weight }: where another point of the leg should go if it can (it keeps a standing foot at the angle it stands at)
 */
export function solveLeg(rig, leg, q, target, { root = ORIGIN, steps = 16, last = 6, keep = 0.35, damp = 0.004, toe = null, foot = leg.foot } = {}) {
    const c = chainOf(rig, leg), m = c.m, end = c.after[foot.body], other = toe ? c.after[toe.body] : 0, base = qmul(root.q, rig.bodies[c.base].quat);
    for (let k = 0; k < m; k++) { const v = q[c.id[k]]; c.start[k] = v; c.q[k] = v < c.lo[k] ? c.lo[k] : v > c.hi[k] ? c.hi[k] : v; }
    for (let s = 0; s < steps; s++) {
        if (s < steps - last) {
            if (toe) { runChain(c, root.p, base); reach(c, other, toe.point, toe.target, damp, toe.weight ?? 0.5); }
            if (keep > 0) for (let k = 0; k < m; k++) { const v = c.q[k] + keep * 0.25 * (c.start[k] - c.q[k]); c.q[k] = v < c.lo[k] ? c.lo[k] : v > c.hi[k] ? c.hi[k] : v; }
        }
        runChain(c, root.p, base); reach(c, end, foot.point, target, damp, 1);
    }
    for (let k = 0; k < m; k++) q[c.id[k]] = c.q[k];
    runChain(c, root.p, base); pointAt(c, end, foot.point); return Math.hypot(c.at[0] - target[0], c.at[1] - target[1], c.at[2] - target[2]);
}
