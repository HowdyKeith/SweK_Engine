// WebGLEngine/physics/xpbd/incrementalPotential.mjs -- H96
// ---------------------------------------------------------------------------------------------------------------
// THE IMPLICIT-EULER INCREMENTAL POTENTIAL OF A CLOTH STEP, AS NEDO WRITES IT, IN FLOAT64.
//
// A step from (x_n, v_n) to x_{n+1} under implicit Euler is the minimiser of
//
//     E(x) = sum_i m_i |x_i - x~_i|^2 / (2 dt^2)          inertia, x~ = x_n + dt v_n
//          + sum_i g m_i y_i                                gravity (y up)
//          + sum_tri A psi(F)                               stretching
//          + sum_hinge 0.5 ke L theta^2                     bending, theta the signed dihedral by atan2
//          + sum_i k p^3 / (3 r)                            body contact, p = max(r - gap, 0) on a plane
//          + sum_i mu load w(|tangent slip|)                body friction, NeDO's smoothed work
//
// with psi(F) = 0.5 mu (|F|^2 - 2J) + 0.5 (ka + ke) (J - 1)^2, J = |f0 x f1|, clamped at J = 1e-10 and extended
// linearly in J^2 below it. Every formula here is a port of NeDO's kernels (github.com/zhojyu/nedo, Apache-2.0,
// commit 5f9e94f, nedo/energy/kernels.py and contact.py; the mesh precompute from nedo/model.py and
// nedo/collision/topology.py), term for term and in the same order, so the gate can hold it to NeDO's own
// float32 kernels run on the CPU. Credit for the formulation is theirs.
//
// TWO GRADIENTS, ON PURPOSE. NeDO's friction gradient holds the contact LOAD fixed while the value uses the
// current load -- the usual lagged-friction choice. gradient: "nedo" returns exactly what NeDO's kernels return
// (that is what its network reads, so H97 needs it); gradient: "exact" adds the load's derivative, so the
// returned vector is the true gradient of the returned value (that is what a converged minimiser and a
// finite-difference check need, so H96 needs it). Without body contact the two are identical.
//
// Self-contact (NeDO's cloth_contact and cloth_friction terms): H106 ports them in clothSelfContact.mjs. They are
// filled only when ctx.clothPairs is given and holds a pair; without it both read zero and nothing else changes.
// Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------

import { clothTerms, clothValue } from "./clothSelfContact.mjs";

export const NEDO_MATERIAL = Object.freeze({ density: 0.2, triKe: 10.0, triKa: 20.0, edgeKe: 0.001, friction: 0.6 });
export const NEDO_PHYSICS = Object.freeze({
    dt: 1 / 300, gravity: 9.81, bodyRadius: 0.002, bodyStiffness: 1000.0, frictionEps: 0.01,
});
export const TERM_NAMES = Object.freeze(["inertia", "stretching", "bending", "gravity", "body_contact", "body_friction", "cloth_contact", "cloth_friction"]);

const cross = (ax, ay, az, bx, by, bz) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

// The mesh precompute of nedo/model.py: dm inverse per face, areas, lumped masses, sorted edges, and hinges in
// NeDO's order (dict insertion order of the shared edges, each [opposite0, opposite1, shared0, shared1]).
export function buildClothModel(rest, faces, pinned, material = NEDO_MATERIAL) {
    const n = rest.length / 3, F = faces.length / 3;
    const dmInv = new Float64Array(4 * F), area = new Float64Array(F), vertexArea = new Float64Array(n);
    for (let f = 0; f < F; f++) {
        const i = faces[3 * f], j = faces[3 * f + 1], k = faces[3 * f + 2];
        const e1 = [rest[3 * j] - rest[3 * i], rest[3 * j + 1] - rest[3 * i + 1], rest[3 * j + 2] - rest[3 * i + 2]];
        const e2 = [rest[3 * k] - rest[3 * i], rest[3 * k + 1] - rest[3 * i + 1], rest[3 * k + 2] - rest[3 * i + 2]];
        const c = cross(...e1, ...e2), cl = Math.hypot(...c);
        const A = 0.5 * cl;
        if (!(A > 1e-12)) throw new Error("rest triangles must have positive area");
        const l1 = Math.hypot(...e1), b0 = e1.map((v) => v / l1);
        const nrm = c.map((v) => v / cl), b1r = cross(...nrm, ...b0), bl = Math.hypot(...b1r), b1 = b1r.map((v) => v / bl);
        const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const d00 = dot(b0, e1), d01 = dot(b0, e2), d10 = dot(b1, e1), d11 = dot(b1, e2);
        const det = d00 * d11 - d01 * d10;
        dmInv[4 * f] = d11 / det; dmInv[4 * f + 1] = -d01 / det; dmInv[4 * f + 2] = -d10 / det; dmInv[4 * f + 3] = d00 / det;
        area[f] = A;
        vertexArea[i] += A / 3; vertexArea[j] += A / 3; vertexArea[k] += A / 3;
    }
    const adjacent = new Map();
    for (let f = 0; f < F; f++) {
        const a = faces[3 * f], b = faces[3 * f + 1], c = faces[3 * f + 2];
        for (const [p, q] of [[a, b], [b, c], [c, a]]) {
            const key = p < q ? p + "," + q : q + "," + p;
            if (!adjacent.has(key)) adjacent.set(key, []);
            adjacent.get(key).push(f);
        }
    }
    const keys = [...adjacent.keys()].map((s) => s.split(",").map(Number));
    for (const v of adjacent.values()) if (v.length > 2) throw new Error("cloth edges must belong to at most two triangles");
    const sorted = keys.slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    const edges = new Int32Array(sorted.flat());
    const hingeList = [];
    for (const [key, pair] of adjacent) {
        if (pair.length !== 2) continue;
        const [e0, e1] = key.split(",").map(Number);
        const opp = pair.map((f) => [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]].find((v) => v !== e0 && v !== e1));
        hingeList.push([opp[0], opp[1], e0, e1]);
    }
    const hinges = new Int32Array(hingeList.flat());
    const H = hingeList.length, bendingWeight = new Float64Array(H);
    for (let h = 0; h < H; h++) {
        const a = hinges[4 * h + 2], b = hinges[4 * h + 3];
        bendingWeight[h] = material.edgeKe * Math.hypot(rest[3 * b] - rest[3 * a], rest[3 * b + 1] - rest[3 * a + 1], rest[3 * b + 2] - rest[3 * a + 2]);
    }
    return {
        n, rest: Float64Array.from(rest), faces: Int32Array.from(faces), edges, hinges, bendingWeight, dmInv, area,
        vertexMass: vertexArea.map((v) => v * material.density),
        pinned: Uint8Array.from(pinned || new Uint8Array(n)), material,
    };
}

// NeDO's C^1 extension of the stretching density below det = 1e-20.
export function stretchingCoefficients(material) {
    const bulk = material.triKa + material.triKe;
    return { bulk, slope: (bulk * (1e-10 - 1) - material.triKe) / 2e-10 };
}

// contact_potential and friction_work of nedo/energy/contact.py.
export function contactPotential(distance, radius, stiffness) {
    const penetration = Math.max(radius - distance, 0);
    const load = stiffness * (penetration / radius) * penetration;
    return { value: load * penetration / 3, load, penetration };
}

export function frictionWork(rx, ry, rz, nx, ny, nz, load, epsilon) {
    const rn = rx * nx + ry * ny + rz * nz;
    const tx = rx - rn * nx, ty = ry - rn * ny, tz = rz - rn * nz;
    const distance = Math.sqrt(tx * tx + ty * ty + tz * tz);
    const ratio = Math.min(distance / epsilon, 1);
    let value = load * (distance - epsilon / 3), derivative = load, unit = distance - epsilon / 3;
    if (distance < epsilon) {
        unit = distance * ratio * (1 - ratio / 3);
        value = load * unit;
        derivative = load * ratio * (2 - ratio);
    }
    let gx = 0, gy = 0, gz = 0;
    if (distance > 0) {
        gx = derivative * tx / distance; gy = derivative * ty / distance; gz = derivative * tz / distance;
        const gn = gx * nx + gy * ny + gz * nz;
        gx -= gn * nx; gy -= gn * ny; gz -= gn * nz;
    }
    return { value, unit, gx, gy, gz };
}

// ctx: { inertial, current, planes: null | { points, normals, displacement } (3 floats per vertex, one plane each),
//        dt, gravity, bodyRadius, bodyStiffness, frictionEps }. opts.gradient: false | "nedo" | "exact".
export function evaluate(model, x, ctx, opts = {}) {
    const mode = opts.gradient || false;
    const { n, faces, hinges, bendingWeight, dmInv, area, vertexMass: mass, material } = model;
    const dt = ctx.dt ?? NEDO_PHYSICS.dt, g = ctx.gravity ?? NEDO_PHYSICS.gravity;
    const terms = { inertia: 0, stretching: 0, bending: 0, gravity: 0, body_contact: 0, body_friction: 0, cloth_contact: 0, cloth_friction: 0 };
    const grad = mode ? new Float64Array(3 * n) : null;
    const xt = ctx.inertial, cur = ctx.current;
    for (let i = 0; i < n; i++) {
        const k = 3 * i;
        const dx = x[k] - xt[k], dy = x[k + 1] - xt[k + 1], dz = x[k + 2] - xt[k + 2];
        terms.inertia += mass[i] * (dx * dx + dy * dy + dz * dz) / (2 * dt * dt);
        terms.gravity += g * mass[i] * x[k + 1];
        if (grad) {
            const s = mass[i] / (dt * dt);
            grad[k] += s * dx; grad[k + 1] += s * dy + g * mass[i]; grad[k + 2] += s * dz;
        }
    }
    if (ctx.planes) {
        const { points, normals, displacement } = ctx.planes;
        const r = ctx.bodyRadius ?? NEDO_PHYSICS.bodyRadius, kc = ctx.bodyStiffness ?? NEDO_PHYSICS.bodyStiffness;
        const eps = (ctx.frictionEps ?? NEDO_PHYSICS.frictionEps) * dt, mu = material.friction;
        for (let i = 0; i < n; i++) {
            const k = 3 * i, nx = normals[k], ny = normals[k + 1], nz = normals[k + 2];
            const gap = (x[k] - points[k]) * nx + (x[k + 1] - points[k + 1]) * ny + (x[k + 2] - points[k + 2]) * nz;
            const c = contactPotential(gap, r, kc);
            if (!(c.load > 0)) continue;
            terms.body_contact += c.value;
            const rx = x[k] - cur[k] - displacement[k], ry = x[k + 1] - cur[k + 1] - displacement[k + 1], rz = x[k + 2] - cur[k + 2] - displacement[k + 2];
            const fw = frictionWork(rx, ry, rz, nx, ny, nz, mu * c.load, eps);
            terms.body_friction += fw.value;
            if (grad) {
                grad[k] -= c.load * nx; grad[k + 1] -= c.load * ny; grad[k + 2] -= c.load * nz;
                grad[k] += fw.gx; grad[k + 1] += fw.gy; grad[k + 2] += fw.gz;
                if (mode === "exact") {
                    // d(mu load unit)/dx through the load: dload/dgap = -2 k p / r, dgap/dx = n.
                    const s = -mu * fw.unit * 2 * kc * c.penetration / r;
                    grad[k] += s * nx; grad[k + 1] += s * ny; grad[k + 2] += s * nz;
                }
            }
        }
    }
    const muS = material.triKe, { bulk, slope } = stretchingCoefficients(material);
    for (let f = 0; f < faces.length / 3; f++) {
        const i = faces[3 * f], j = faces[3 * f + 1], k = faces[3 * f + 2];
        const ax = x[3 * j] - x[3 * i], ay = x[3 * j + 1] - x[3 * i + 1], az = x[3 * j + 2] - x[3 * i + 2];
        const bx = x[3 * k] - x[3 * i], by = x[3 * k + 1] - x[3 * i + 1], bz = x[3 * k + 2] - x[3 * i + 2];
        const d00 = dmInv[4 * f], d01 = dmInv[4 * f + 1], d10 = dmInv[4 * f + 2], d11 = dmInv[4 * f + 3];
        const f0x = ax * d00 + bx * d10, f0y = ay * d00 + by * d10, f0z = az * d00 + bz * d10;
        const f1x = ax * d01 + bx * d11, f1y = ay * d01 + by * d11, f1z = az * d01 + bz * d11;
        const cx = f0y * f1z - f0z * f1y, cy = f0z * f1x - f0x * f1z, cz = f0x * f1y - f0y * f1x;
        const determinant = cx * cx + cy * cy + cz * cz;
        const ratio = Math.sqrt(Math.max(determinant, 1e-20));
        terms.stretching += area[f] * densityOf(f0x, f0y, f0z, f1x, f1y, f1z, determinant, muS, bulk, slope);
        if (grad) {
            let derivative = (bulk * (ratio - 1) - muS) / (2 * ratio);
            if (determinant < 1e-20) derivative = slope;
            const A = area[f];
            const q0x = f1y * cz - f1z * cy, q0y = f1z * cx - f1x * cz, q0z = f1x * cy - f1y * cx;
            const q1x = cy * f0z - cz * f0y, q1y = cz * f0x - cx * f0z, q1z = cx * f0y - cy * f0x;
            const p0x = A * (muS * f0x + 2 * derivative * q0x), p0y = A * (muS * f0y + 2 * derivative * q0y), p0z = A * (muS * f0z + 2 * derivative * q0z);
            const p1x = A * (muS * f1x + 2 * derivative * q1x), p1y = A * (muS * f1y + 2 * derivative * q1y), p1z = A * (muS * f1z + 2 * derivative * q1z);
            const g1x = p0x * d00 + p1x * d01, g1y = p0y * d00 + p1y * d01, g1z = p0z * d00 + p1z * d01;
            const g2x = p0x * d10 + p1x * d11, g2y = p0y * d10 + p1y * d11, g2z = p0z * d10 + p1z * d11;
            grad[3 * i] -= g1x + g2x; grad[3 * i + 1] -= g1y + g2y; grad[3 * i + 2] -= g1z + g2z;
            grad[3 * j] += g1x; grad[3 * j + 1] += g1y; grad[3 * j + 2] += g1z;
            grad[3 * k] += g2x; grad[3 * k + 1] += g2y; grad[3 * k + 2] += g2z;
        }
    }
    // Bending, scalar code (no small arrays: this loop runs once per hinge per evaluation).
    for (let h = 0; h < hinges.length / 4; h++) {
        const i0 = 3 * hinges[4 * h], i1 = 3 * hinges[4 * h + 1], i2 = 3 * hinges[4 * h + 2], i3 = 3 * hinges[4 * h + 3];
        const ax = x[i2] - x[i0], ay = x[i2 + 1] - x[i0 + 1], az = x[i2 + 2] - x[i0 + 2];
        const bx = x[i3] - x[i0], by = x[i3 + 1] - x[i0 + 1], bz = x[i3 + 2] - x[i0 + 2];
        const cx = x[i3] - x[i1], cy = x[i3 + 1] - x[i1 + 1], cz = x[i3 + 2] - x[i1 + 2];
        const dx = x[i2] - x[i1], dy = x[i2 + 1] - x[i1 + 1], dz = x[i2 + 2] - x[i1 + 2];
        const fx = ay * bz - az * by, fy = az * bx - ax * bz, fz = ax * by - ay * bx;
        const sx = cy * dz - cz * dy, sy = cz * dx - cx * dz, sz = cx * dy - cy * dx;
        const ex = x[i3] - x[i2], ey = x[i3 + 1] - x[i2 + 1], ez = x[i3 + 2] - x[i2 + 2];
        const al = Math.sqrt(fx * fx + fy * fy + fz * fz), bl = Math.sqrt(sx * sx + sy * sy + sz * sz), el = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (!(al >= 1e-6 && bl >= 1e-6 && el >= 1e-6)) continue;
        const n1x = fx / al, n1y = fy / al, n1z = fz / al, n2x = sx / bl, n2y = sy / bl, n2z = sz / bl, tx = ex / el, ty = ey / el, tz = ez / el;
        const crx = n1y * n2z - n1z * n2y, cry = n1z * n2x - n1x * n2z, crz = n1x * n2y - n1y * n2x;
        const cosine = n1x * n2x + n1y * n2y + n1z * n2z, sine = tx * crx + ty * cry + tz * crz;
        const angle = Math.atan2(sine, cosine), w = bendingWeight[h];
        terms.bending += 0.5 * w * angle * angle;
        if (!grad) continue;
        const scale = w * angle / (cosine * cosine + sine * sine);
        const dc = -sine * scale, ds = cosine * scale;
        // G1 = normal_derivative(n1, al, dc n2 + ds (n2 x t)); G2 = normal_derivative(n2, bl, dc n1 + ds (t x n1)); GE = normal_derivative(t, el, ds cr)
        let ux = dc * n2x + ds * (n2y * tz - n2z * ty), uy = dc * n2y + ds * (n2z * tx - n2x * tz), uz = dc * n2z + ds * (n2x * ty - n2y * tx);
        let pr = n1x * ux + n1y * uy + n1z * uz;
        const g1x = (ux - n1x * pr) / al, g1y = (uy - n1y * pr) / al, g1z = (uz - n1z * pr) / al;
        ux = dc * n1x + ds * (ty * n1z - tz * n1y); uy = dc * n1y + ds * (tz * n1x - tx * n1z); uz = dc * n1z + ds * (tx * n1y - ty * n1x);
        pr = n2x * ux + n2y * uy + n2z * uz;
        const g2x = (ux - n2x * pr) / bl, g2y = (uy - n2y * pr) / bl, g2z = (uz - n2z * pr) / bl;
        ux = ds * crx; uy = ds * cry; uz = ds * crz;
        pr = tx * ux + ty * uy + tz * uz;
        const gex = (ux - tx * pr) / el, gey = (uy - ty * pr) / el, gez = (uz - tz * pr) / el;
        const gax = by * g1z - bz * g1y, gay = bz * g1x - bx * g1z, gaz = bx * g1y - by * g1x;   // b x G1
        const gbx = g1y * az - g1z * ay, gby = g1z * ax - g1x * az, gbz = g1x * ay - g1y * ax;   // G1 x a
        const gcx = dy * g2z - dz * g2y, gcy = dz * g2x - dx * g2z, gcz = dx * g2y - dy * g2x;   // d x G2
        const gdx = g2y * cz - g2z * cy, gdy = g2z * cx - g2x * cz, gdz = g2x * cy - g2y * cx;   // G2 x c
        grad[i0] += -gax - gbx; grad[i0 + 1] += -gay - gby; grad[i0 + 2] += -gaz - gbz;
        grad[i1] += -gcx - gdx; grad[i1 + 1] += -gcy - gdy; grad[i1 + 2] += -gcz - gdz;
        grad[i2] += gax + gdx - gex; grad[i2 + 1] += gay + gdy - gey; grad[i2 + 2] += gaz + gdz - gez;
        grad[i3] += gbx + gcx + gex; grad[i3 + 1] += gby + gcy + gey; grad[i3 + 2] += gbz + gcz + gez;
    }
    if (ctx.clothPairs && (ctx.clothPairs.vt.length || ctx.clothPairs.ee.length))
        clothTerms(x, ctx.clothPairs, faces, model.edges, { ...ctx, dt }, material, terms, grad, mode);
    let total = 0;
    for (const name of TERM_NAMES) total += terms[name];
    return { total, terms, grad };
}

// The stretching density, NeDO's formula with |F|^2 - 2J written without cancellation. Near rest |F|^2 and 2J are
// both about 2, and subtracting them leaves every triangle's value with ~1e-16 of mu A of rounding -- about 1e-17 J
// over a sheet, which is more than a converging minimiser's last steps change the energy by. By Lagrange's identity
// |f0|^2 |f1|^2 - J^2 = (f0.f1)^2, so |F|^2 - 2J = (|f0| - |f1|)^2 + 2 (f0.f1)^2 / (|f0||f1| + J): the same number,
// computed from small quantities. Below NeDO's clamp (J^2 < 1e-20) its own formula is used as written.
export function densityOf(f0x, f0y, f0z, f1x, f1y, f1z, determinant, mu, bulk, slope) {
    const a2 = f0x * f0x + f0y * f0y + f0z * f0z, b2 = f1x * f1x + f1y * f1y + f1z * f1z;
    if (determinant < 1e-20) {
        const ratio = 1e-10;
        return 0.5 * mu * (a2 + b2 - 2 * ratio) + 0.5 * bulk * (ratio - 1) * (ratio - 1) + slope * (determinant - 1e-20);
    }
    const J = Math.sqrt(determinant), la = Math.sqrt(a2), lb = Math.sqrt(b2), ab = f0x * f1x + f0y * f1y + f0z * f1z;
    const dl = (a2 - b2) / (la + lb);
    const shear = dl * dl + 2 * ab * ab / (la * lb + J);
    return 0.5 * mu * shear + 0.5 * bulk * (J - 1) * (J - 1);
}

// E(xa) - E(xb), formed element by element so that the difference does not inherit the rounding of the two
// totals (the sheet's gravity sum alone carries ~1e-18 J of it). Same terms, same contexts as evaluate().
export function difference(model, xa, xb, ctx) {
    const { n, faces, hinges, bendingWeight, dmInv, area, vertexMass: mass, material } = model;
    const dt = ctx.dt ?? NEDO_PHYSICS.dt, g = ctx.gravity ?? NEDO_PHYSICS.gravity, xt = ctx.inertial, cur = ctx.current;
    let d = 0;
    for (let i = 0; i < n; i++) {
        const k = 3 * i; let s = 0;
        for (let q = 0; q < 3; q++) s += (xa[k + q] - xb[k + q]) * (xa[k + q] + xb[k + q] - 2 * xt[k + q]);
        d += mass[i] * s / (2 * dt * dt) + g * mass[i] * (xa[k + 1] - xb[k + 1]);
    }
    if (ctx.planes) {
        const { points, normals, displacement } = ctx.planes;
        const r = ctx.bodyRadius ?? NEDO_PHYSICS.bodyRadius, kc = ctx.bodyStiffness ?? NEDO_PHYSICS.bodyStiffness;
        const eps = (ctx.frictionEps ?? NEDO_PHYSICS.frictionEps) * dt, mu = material.friction;
        const one = (x, i) => {
            const k = 3 * i, nx = normals[k], ny = normals[k + 1], nz = normals[k + 2];
            const c = contactPotential((x[k] - points[k]) * nx + (x[k + 1] - points[k + 1]) * ny + (x[k + 2] - points[k + 2]) * nz, r, kc);
            if (!(c.load > 0)) return 0;
            return c.value + frictionWork(x[k] - cur[k] - displacement[k], x[k + 1] - cur[k + 1] - displacement[k + 1], x[k + 2] - cur[k + 2] - displacement[k + 2], nx, ny, nz, mu * c.load, eps).value;
        };
        for (let i = 0; i < n; i++) d += one(xa, i) - one(xb, i);
    }
    const muS = material.triKe, { bulk, slope } = stretchingCoefficients(material);
    const dens = (x, f) => {
        const i = faces[3 * f], j = faces[3 * f + 1], k = faces[3 * f + 2];
        const ax = x[3 * j] - x[3 * i], ay = x[3 * j + 1] - x[3 * i + 1], az = x[3 * j + 2] - x[3 * i + 2];
        const bx = x[3 * k] - x[3 * i], by = x[3 * k + 1] - x[3 * i + 1], bz = x[3 * k + 2] - x[3 * i + 2];
        const d00 = dmInv[4 * f], d01 = dmInv[4 * f + 1], d10 = dmInv[4 * f + 2], d11 = dmInv[4 * f + 3];
        const f0x = ax * d00 + bx * d10, f0y = ay * d00 + by * d10, f0z = az * d00 + bz * d10;
        const f1x = ax * d01 + bx * d11, f1y = ay * d01 + by * d11, f1z = az * d01 + bz * d11;
        const cx = f0y * f1z - f0z * f1y, cy = f0z * f1x - f0x * f1z, cz = f0x * f1y - f0y * f1x;
        return densityOf(f0x, f0y, f0z, f1x, f1y, f1z, cx * cx + cy * cy + cz * cz, muS, bulk, slope);
    };
    for (let f = 0; f < faces.length / 3; f++) d += area[f] * (dens(xa, f) - dens(xb, f));
    if (ctx.clothPairs && (ctx.clothPairs.vt.length || ctx.clothPairs.ee.length))
        d += clothValue(xa, ctx.clothPairs, faces, model.edges, { ...ctx, dt }, material) - clothValue(xb, ctx.clothPairs, faces, model.edges, { ...ctx, dt }, material);
    for (let h = 0; h < hinges.length / 4; h++) {
        const ta = hingeAngle(xa, hinges, h), tb = hingeAngle(xb, hinges, h);
        d += 0.5 * bendingWeight[h] * (ta - tb) * (ta + tb);
    }
    return d;
}

// The signed dihedral of hinge h, or 0 where NeDO skips the hinge (a face or the edge shorter than 1e-6).
export function hingeAngle(x, hinges, h) {
    const i0 = 3 * hinges[4 * h], i1 = 3 * hinges[4 * h + 1], i2 = 3 * hinges[4 * h + 2], i3 = 3 * hinges[4 * h + 3];
    const ax = x[i2] - x[i0], ay = x[i2 + 1] - x[i0 + 1], az = x[i2 + 2] - x[i0 + 2];
    const bx = x[i3] - x[i0], by = x[i3 + 1] - x[i0 + 1], bz = x[i3 + 2] - x[i0 + 2];
    const cx = x[i3] - x[i1], cy = x[i3 + 1] - x[i1 + 1], cz = x[i3 + 2] - x[i1 + 2];
    const dx = x[i2] - x[i1], dy = x[i2 + 1] - x[i1 + 1], dz = x[i2 + 2] - x[i1 + 2];
    const fx = ay * bz - az * by, fy = az * bx - ax * bz, fz = ax * by - ay * bx;
    const sx = cy * dz - cz * dy, sy = cz * dx - cx * dz, sz = cx * dy - cy * dx;
    const ex = x[i3] - x[i2], ey = x[i3 + 1] - x[i2 + 1], ez = x[i3 + 2] - x[i2 + 2];
    const al = Math.sqrt(fx * fx + fy * fy + fz * fz), bl = Math.sqrt(sx * sx + sy * sy + sz * sz), el = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (!(al >= 1e-6 && bl >= 1e-6 && el >= 1e-6)) return 0;
    const n1x = fx / al, n1y = fy / al, n1z = fz / al, n2x = sx / bl, n2y = sy / bl, n2z = sz / bl;
    const crx = n1y * n2z - n1z * n2y, cry = n1z * n2x - n1x * n2z, crz = n1x * n2y - n1y * n2x;
    return Math.atan2((ex * crx + ey * cry + ez * crz) / el, n1x * n2x + n1y * n2y + n1z * n2z);
}

// Pinned rows zeroed: the gradient a minimiser over the free vertices sees.
export function freeGradient(model, grad) {
    const out = Float64Array.from(grad);
    for (let i = 0; i < model.n; i++) if (model.pinned[i]) out[3 * i] = out[3 * i + 1] = out[3 * i + 2] = 0;
    return out;
}
