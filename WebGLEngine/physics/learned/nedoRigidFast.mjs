// WebGLEngine/physics/learned/nedoRigidFast.mjs -- H194
// ---------------------------------------------------------------------------------------------------------------
// THE RIGID ENERGY FOR L-BFGS, IN FLAT ARRAYS. nedoRigid.mjs writes the energy for reading: a small array for every vector. Here the same terms are
// summed in plain numbers, so that L-BFGS is timed at what it costs and not at what its helper arrays do (H194). Same unknowns as H178's rigidLbfgs:
// six numbers a body from a pose, a translation and a rotation vector measured in tenths of a metre. The gate holds the energy, its gradient and the
// difference of two energies against rigidEnergy and rigidDifference in every world. Float64; reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------
/** What lbfgs() asks of an energy, for one step of a world: { evaluate(y) -> { total, grad, terms }, difference(a, b) = E(a) - E(b), pose(y) }. */
export function rigidBench(world, ctx, from, S = 0.1) {
    const { n, cfg, mass, inertia, joints } = world, { contactKe: ke, contactRadius: rad, band, linearKe: kl, angularKe: ka, lagged, friction: mu } = cfg, k2 = 1 / (cfg.dt * cfg.dt), eps = cfg.frictionEps * cfg.dt, cubic = cfg.law !== "linear";
    const corners = world.floor ? Float64Array.from(world.corners.flat(2)) : new Float64Array(0), K = corners.length / 3, contacts = ctx.contacts || [], M = contacts.length, H = joints.length;
    const room = () => ({ x: new Float64Array(3 * n), q: new Float64Array(4 * n), R: new Float64Array(9 * n), w: new Float64Array(3 * n) }), P = room(), Q = room();
    // the rotation matrix of body b's quaternion, by rows
    const turn = (p, b) => {
        const { q, R } = p, x = q[4 * b], y = q[4 * b + 1], z = q[4 * b + 2], w = q[4 * b + 3], o = 9 * b;
        R[o] = 1 - 2 * (y * y + z * z); R[o + 1] = 2 * (x * y - z * w); R[o + 2] = 2 * (x * z + y * w); R[o + 3] = 2 * (x * y + z * w); R[o + 4] = 1 - 2 * (x * x + z * z); R[o + 5] = 2 * (y * z - x * w);
        R[o + 6] = 2 * (x * z - y * w); R[o + 7] = 2 * (y * z + x * w); R[o + 8] = 1 - 2 * (x * x + y * y);
    };
    // y as a pose, and each body's rotation vector to its free motion, in its own frame
    const place = (y, p) => {
        const { x, q, w: W } = p, T = ctx.targetQuat;
        for (let b = 0; b < n; b++) {
            const i = 6 * b, c = 3 * b, d = 4 * b; x[c] = from.pos[c] + y[i]; x[c + 1] = from.pos[c + 1] + y[i + 1]; x[c + 2] = from.pos[c + 2] + y[i + 2];
            const u = y[i + 3] / S, v = y[i + 4] / S, w = y[i + 5] / S, a = Math.sqrt(u * u + v * v + w * w), s = a > 1e-8 ? Math.sin(a / 2) / a : 0.5 - a * a / 48, X = u * s, Y = v * s, Z = w * s, C = Math.cos(a / 2), f = from.quat, e = f[d], g = f[d + 1], h = f[d + 2], k = f[d + 3];
            const q0 = C * e + X * k + Y * h - Z * g, q1 = C * g - X * h + Y * k + Z * e, q2 = C * h + X * g - Y * e + Z * k, q3 = C * k - X * e - Y * g - Z * h, l = Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3), A = q0 / l, B = q1 / l, D = q2 / l, E = q3 / l;
            q[d] = A; q[d + 1] = B; q[d + 2] = D; q[d + 3] = E; turn(p, b);
            const t0 = T[d], t1 = T[d + 1], t2 = T[d + 2], t3 = T[d + 3], r0 = E * t0 - A * t3 - B * t2 + D * t1, r1 = E * t1 + A * t2 - B * t3 - D * t0, r2 = E * t2 - A * t1 + B * t0 - D * t3, r3 = E * t3 + A * t0 + B * t1 + D * t2;
            const z = r3 < 0 ? -1 : 1, L = Math.sqrt(r0 * r0 + r1 * r1 + r2 * r2), m = L > 1e-9 ? z * 2 * Math.atan2(L, z * r3) / L : z * 2; W[c] = r0 * m; W[c + 1] = r1 * m; W[c + 2] = r2 * m;
        }
        return p;
    };
    // what a contact carries: its load at a gap, and friction's work along the surface
    const load = (gap, r, soft) => { const p = r - gap; return p > 0 ? (soft ? ke * p * p / r : ke * p) : 0; }, value = (gap, r, soft) => { const p = r - gap; return p > 0 ? (soft ? ke * p * p * p / (3 * r) : 0.5 * ke * p * p) : 0; };
    const rub = (d) => (d < eps ? d * (d / eps) * (1 - d / (3 * eps)) : d - eps / 3);
    // where every corner and contact point was at the start of the step, and the load friction rides on when it lags
    const X0 = new Float64Array(3 * K), was = new Float64Array(K), W0 = new Float64Array(3 * M), wasC = new Float64Array(M), Z = room(); Z.x.set(ctx.pos); Z.q.set(ctx.quat); for (let b = 0; b < n; b++) turn(Z, b);
    for (let i = 0; i < K; i++) { const b = i >> 3, o = 9 * b, u = corners[3 * i], v = corners[3 * i + 1], w = corners[3 * i + 2]; for (let c = 0; c < 3; c++) X0[3 * i + c] = Z.x[3 * b + c] + Z.R[o + 3 * c] * u + Z.R[o + 3 * c + 1] * v + Z.R[o + 3 * c + 2] * w; was[i] = load(X0[3 * i + 1], rad, cubic); }
    const reach = (p, k, out) => { const { a, b, pa, pb } = contacts[k], { x, R } = p, A = 9 * a, B = 9 * b; for (let c = 0; c < 3; c++) { const i = 3 * c; out[c] = R[A + i] * pa[0] + R[A + i + 1] * pa[1] + R[A + i + 2] * pa[2]; out[3 + c] = R[B + i] * pb[0] + R[B + i + 1] * pb[1] + R[B + i + 2] * pb[2]; out[6 + c] = x[3 * b + c] + out[3 + c] - x[3 * a + c] - out[c]; } return out; };
    const arm = new Float64Array(9), arm2 = new Float64Array(9), gapOf = (t, m) => t[6] * m[0] + t[7] * m[1] + t[8] * m[2];
    for (let k = 0; k < M; k++) { reach(Z, k, arm); W0[3 * k] = arm[6]; W0[3 * k + 1] = arm[7]; W0[3 * k + 2] = arm[8]; wasC[k] = load(gapOf(arm, contacts[k].n), band, false); }
    // a hinge at a pose: its anchors' separation (0-2), its axis by each body (3-5, 6-8), the arms from the two centres (9-11, 12-14)
    const hinge = (p, k, out) => {
        const { parent: a, child: b, axis: u, childAxis: v, parentAnchor: s, childAnchor: t } = joints[k], { x, R } = p, B = 9 * b, A = 9 * a;
        for (let c = 0; c < 3; c++) {
            const i = 3 * c, rc = R[B + i] * t[0] + R[B + i + 1] * t[1] + R[B + i + 2] * t[2], rp = a < 0 ? s[c] : R[A + i] * s[0] + R[A + i + 1] * s[1] + R[A + i + 2] * s[2];
            out[c] = x[3 * b + c] + rc - (a < 0 ? rp : x[3 * a + c] + rp); out[3 + c] = a < 0 ? u[c] : R[A + i] * u[0] + R[A + i + 1] * u[1] + R[A + i + 2] * u[2]; out[6 + c] = R[B + i] * v[0] + R[B + i + 1] * v[1] + R[B + i + 2] * v[2]; out[9 + c] = rc; out[12 + c] = rp;
        }
        return out;
    }, h1 = new Float64Array(15), h2 = new Float64Array(15);

    function evaluate(y) {
        const { x, R, w: W } = place(y, P), G = new Float64Array(6 * n), Tp = ctx.targetPos; let Ei = 0, Eh = 0, Ec = 0, Ef = 0;
        const push = (b, f0, f1, f2, r0, r1, r2) => { const g = 6 * b; G[g] += f0; G[g + 1] += f1; G[g + 2] += f2; G[g + 3] += r1 * f2 - r2 * f1; G[g + 4] += r2 * f0 - r0 * f2; G[g + 5] += r0 * f1 - r1 * f0; };
        for (let b = 0; b < n; b++) {
            const c = 3 * b, g = 6 * b, o = 9 * b, m = mass[b] * k2, d0 = x[c] - Tp[c], d1 = x[c + 1] - Tp[c + 1], d2 = x[c + 2] - Tp[c + 2], w0 = W[c], w1 = W[c + 1], w2 = W[c + 2], u0 = inertia[c] * w0, u1 = inertia[c + 1] * w1, u2 = inertia[c + 2] * w2;
            Ei += 0.5 * m * (d0 * d0 + d1 * d1 + d2 * d2) + 0.5 * k2 * (w0 * u0 + w1 * u1 + w2 * u2); G[g] += m * d0; G[g + 1] += m * d1; G[g + 2] += m * d2;
            const a = Math.sqrt(w0 * w0 + w1 * w1 + w2 * w2), k = a > 1e-4 ? 1 / (a * a) - (1 + Math.cos(a)) / (2 * a * Math.sin(a)) : 1 / 12 + a * a / 720, c0 = w1 * u2 - w2 * u1, c1 = w2 * u0 - w0 * u2, c2 = w0 * u1 - w1 * u0;
            const j0 = -k2 * (u0 + 0.5 * c0 + k * (w1 * c2 - w2 * c1)), j1 = -k2 * (u1 + 0.5 * c1 + k * (w2 * c0 - w0 * c2)), j2 = -k2 * (u2 + 0.5 * c2 + k * (w0 * c1 - w1 * c0));
            G[g + 3] += R[o] * j0 + R[o + 1] * j1 + R[o + 2] * j2; G[g + 4] += R[o + 3] * j0 + R[o + 4] * j1 + R[o + 5] * j2; G[g + 5] += R[o + 6] * j0 + R[o + 7] * j1 + R[o + 8] * j2;
        }
        for (let i = 0; i < K; i++) {
            const b = i >> 3, o = 9 * b, u = corners[3 * i], v = corners[3 * i + 1], w = corners[3 * i + 2], r1 = R[o + 3] * u + R[o + 4] * v + R[o + 5] * w, gap = x[3 * b + 1] + r1, now = load(gap, rad, cubic), N = mu * (lagged ? was[i] : now);
            if (!(now > 0) && !(N > 0)) continue;
            const r0 = R[o] * u + R[o + 1] * v + R[o + 2] * w, r2 = R[o + 6] * u + R[o + 7] * v + R[o + 8] * w; let f0 = 0, f1 = -now, f2 = 0; Ec += value(gap, rad, cubic);
            if (N > 0) { const s0 = x[3 * b] + r0 - X0[3 * i], s2 = x[3 * b + 2] + r2 - X0[3 * i + 2], d = Math.sqrt(s0 * s0 + s2 * s2), s = d < eps ? N * (2 - d / eps) / eps : N / d, e = rub(d); f0 = s * s0; f2 = s * s2; Ef += N * e; if (!lagged) f1 -= mu * e * (cubic ? 2 * ke * (rad - gap) / rad : ke); }
            push(b, f0, f1, f2, r0, r1, r2);
        }
        for (let k = 0; k < M; k++) {
            const { a, b, n: m } = contacts[k], t = reach(P, k, arm), gap = gapOf(t, m), now = load(gap, band, false), N = mu * (lagged ? wasC[k] : now); if (!(now > 0) && !(N > 0)) continue;
            let up = -now, f0 = 0, f1 = 0, f2 = 0; Ec += value(gap, band, false);
            if (N > 0) { let s0 = t[6] - W0[3 * k], s1 = t[7] - W0[3 * k + 1], s2 = t[8] - W0[3 * k + 2]; const q = s0 * m[0] + s1 * m[1] + s2 * m[2]; s0 -= q * m[0]; s1 -= q * m[1]; s2 -= q * m[2]; const d = Math.sqrt(s0 * s0 + s1 * s1 + s2 * s2), s = d < eps ? N * (2 - d / eps) / eps : N / d, e = rub(d); f0 = s * s0; f1 = s * s1; f2 = s * s2; Ef += N * e; if (!lagged) up -= mu * e * ke; }
            f0 += up * m[0]; f1 += up * m[1]; f2 += up * m[2]; push(b, f0, f1, f2, t[3], t[4], t[5]); push(a, -f0, -f1, -f2, t[0], t[1], t[2]);
        }
        for (let k = 0; k < H; k++) {
            const { parent: a, child: b } = joints[k], t = hinge(P, k, h1), f0 = kl * t[0], f1 = kl * t[1], f2 = kl * t[2], q0 = ka * (t[4] * t[8] - t[5] * t[7]), q1 = ka * (t[5] * t[6] - t[3] * t[8]), q2 = ka * (t[3] * t[7] - t[4] * t[6]), e0 = t[3] - t[6], e1 = t[4] - t[7], e2 = t[5] - t[8];
            Eh += 0.5 * kl * (t[0] * t[0] + t[1] * t[1] + t[2] * t[2]) + 0.5 * ka * (e0 * e0 + e1 * e1 + e2 * e2);
            push(b, f0, f1, f2, t[9], t[10], t[11]); G[6 * b + 3] += q0; G[6 * b + 4] += q1; G[6 * b + 5] += q2; if (a >= 0) { push(a, -f0, -f1, -f2, t[12], t[13], t[14]); G[6 * a + 3] -= q0; G[6 * a + 4] -= q1; G[6 * a + 5] -= q2; }
        }
        // the derivative by the rotation vector itself: the world torque through the left Jacobian's transpose
        for (let b = 0; b < n; b++) {
            const g = 6 * b + 3, u = y[g] / S, v = y[g + 1] / S, w = y[g + 2] / S, t0 = G[g], t1 = G[g + 1], t2 = G[g + 2], a = Math.sqrt(u * u + v * v + w * w), big = a > 1e-3, p = big ? (Math.cos(a) - 1) / (a * a) : a * a / 24 - 0.5, q = big ? (a - Math.sin(a)) / (a * a * a) : 1 / 6 - a * a / 120;
            const c0 = v * t2 - w * t1, c1 = w * t0 - u * t2, c2 = u * t1 - v * t0; G[g] = (t0 + p * c0 + q * (v * c2 - w * c1)) / S; G[g + 1] = (t1 + p * c1 + q * (w * c0 - u * c2)) / S; G[g + 2] = (t2 + p * c2 + q * (u * c1 - v * c0)) / S;
        }
        return { total: Ei + Eh + Ec + Ef, grad: G, terms: { inertia: Ei, hinges: Eh, contact: Ec, friction: Ef } };
    }
    /** E(a) - E(b), term by term. */
    function difference(ya, yb) {
        const A = place(ya, P), B = place(yb, Q), Tp = ctx.targetPos; let s = 0;
        for (let i = 0; i < 3 * n; i++) { const m = 0.5 * k2 * mass[(i / 3) | 0], u = A.x[i] - Tp[i], v = B.x[i] - Tp[i]; s += m * (u - v) * (u + v) + 0.5 * k2 * inertia[i] * (A.w[i] - B.w[i]) * (A.w[i] + B.w[i]); }
        for (let i = 0; i < K; i++) {
            const b = i >> 3, o = 9 * b, u = corners[3 * i], v = corners[3 * i + 1], w = corners[3 * i + 2]; let e = 0;
            for (let side = 0; side < 2; side++) { const { x, R } = side ? B : A, gap = x[3 * b + 1] + R[o + 3] * u + R[o + 4] * v + R[o + 5] * w, N = mu * (lagged ? was[i] : load(gap, rad, cubic)); let t = value(gap, rad, cubic); if (N > 0) { const s0 = x[3 * b] + R[o] * u + R[o + 1] * v + R[o + 2] * w - X0[3 * i], s2 = x[3 * b + 2] + R[o + 6] * u + R[o + 7] * v + R[o + 8] * w - X0[3 * i + 2]; t += N * rub(Math.sqrt(s0 * s0 + s2 * s2)); } e += side ? -t : t; }
            s += e;
        }
        for (let k = 0; k < M; k++) {
            const m = contacts[k].n; let e = 0;
            for (let side = 0; side < 2; side++) { const t = reach(side ? B : A, k, side ? arm2 : arm), gap = gapOf(t, m), N = mu * (lagged ? wasC[k] : load(gap, band, false)); let v = value(gap, band, false); if (N > 0) { const s0 = t[6] - W0[3 * k], s1 = t[7] - W0[3 * k + 1], s2 = t[8] - W0[3 * k + 2], q = s0 * m[0] + s1 * m[1] + s2 * m[2]; v += N * rub(Math.sqrt((s0 - q * m[0]) ** 2 + (s1 - q * m[1]) ** 2 + (s2 - q * m[2]) ** 2)); } e += side ? -v : v; }
            s += e;
        }
        for (let k = 0; k < H; k++) { const u = hinge(A, k, h1), v = hinge(B, k, h2); for (let c = 0; c < 3; c++) { const p = u[3 + c] - u[6 + c], q = v[3 + c] - v[6 + c]; s += 0.5 * kl * (u[c] - v[c]) * (u[c] + v[c]) + 0.5 * ka * (p - q) * (p + q); } }
        return s;
    }
    return { evaluate, difference, pose: (y) => { const p = place(y, P); return { pos: p.x.slice(), quat: p.q.slice() }; } };
}
