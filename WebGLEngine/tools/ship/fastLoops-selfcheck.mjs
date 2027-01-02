#!/usr/bin/env node
// WebGLEngine/tools/ship/fastLoops-selfcheck.mjs -- 2027-01-01 -- docs/slow-gates-under-the-line.md, SG6: six loops were written out for speed (a seventh, in the fly-training chat's brain/rl, was not mine to touch and was put back the same day), and each is held here to the loop it replaced, kept below as it stood, number by number with Object.is. A change meant to alter the physics has to alter both.
// Run: node tools/ship/fastLoops-selfcheck.mjs (about a second, pure).
"use strict";
import * as K from "../../physics/nuclear/kinetics.mjs";
import * as I from "../../physics/statmech/ising.js";
import * as C from "../../physics/control/cartPole.mjs";
import * as B from "../../physics/quantum/bell.mjs";

let fails = 0, passes = 0;
const ok = (n, c, d = "") => { c ? passes++ : fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
/** Every number of two answers, in their order, the same to the bit. */
const nums = (x, out = []) => { if (typeof x === "number" || x === null || typeof x === "string") out.push(x); else for (const v of ArrayBuffer.isView(x) ? [...x] : Object.values(x)) nums(v, out); return out; }, same = (x, y) => { const a = nums(x), b = nums(y); return a.length === b.length && a.length > 0 && a.every((v, i) => Object.is(v, b[i])); };
console.log("fastLoops-selfcheck -- the faster loops give the slower ones' numbers");

{   // the delayed-neutron kinetics: integrate and measuredRate, over derivative() as it still stands
    const add = (a, k, h) => ({ n: a.n + h * k.n, C: a.C.map((c, i) => c + h * k.C[i]) }), G = [K.GEN_LWR, K.KEEPIN_U235];
    const old = (rho, { t, dt, gen = G[0], groups = G[1], n0 = 1, sample = 0, tail = 0 }) => { let st = K.steadyState(n0, gen, groups); const steps = Math.round(t / dt), trace = [], from = Math.floor(steps * (1 - tail)); let N = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let s = 0; s < steps; s++) {
        const k1 = K.derivative(st, rho, gen, groups), k2 = K.derivative(add(st, k1, dt / 2), rho, gen, groups), k3 = K.derivative(add(st, k2, dt / 2), rho, gen, groups), k4 = K.derivative(add(st, k3, dt), rho, gen, groups);
        st = { n: st.n + dt / 6 * (k1.n + 2 * k2.n + 2 * k3.n + k4.n), C: st.C.map((c, i) => c + dt / 6 * (k1.C[i] + 2 * k2.C[i] + 2 * k3.C[i] + k4.C[i])) }; if (sample && s % sample === 0) trace.push([(s + 1) * dt, st.n]);
        if (tail && s >= from && st.n > 0) { const x = (s + 1) * dt, y = Math.log(st.n); N++; sx += x; sy += y; sxx += x * x; sxy += x * y; } } return tail ? (N * sxy - sx * sy) / (N * sxx - sx * sx) : { ...st, trace }; };
    const cases = [[0, {}], [K.fromDollars(0.2, G[1]), {}], [K.fromDollars(-3, G[1]), { n0: 2.5 }], [0.001, { gen: 1e-4, dt: 1e-3 }], [0.0005, { groups: { beta: [0.002, 0.004], lambda: [0.03, 0.9] } }]].map(([r, o]) => [r, { t: 2, dt: 4e-4, sample: 7, ...o }]);
    ok("!! kinetics.integrate: five reactors, each of the end state's and the trace's numbers", cases.every(([r, o]) => same(K.integrate(r, o), old(r, o)))); ok("!! kinetics.measuredRate: the same five", cases.every(([r, { sample, n0, ...o }]) => same(K.measuredRate(r, { ...o, tailFrac: 0.3 }), old(r, { ...o, tail: 0.3 }))));
}
{   // the Ising lattice
    const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const old = ({ L, T, seed, cold = false, bondFactor = 2 }) => { const N = L * L, s = new Int8Array(N), rand = rng(seed); for (let i = 0; i < N; i++) s[i] = cold ? 1 : (rand() < 0.5 ? -1 : 1); return { spins: s, sweep() { for (let n = 0; n < N; n++) { const x = (rand() * L) | 0, y = (rand() * L) | 0, i = y * L + x, w = x === 0 ? i + L - 1 : i - 1, e = x === L - 1 ? i - L + 1 : i + 1, u = y === 0 ? i + N - L : i - L, d = y === L - 1 ? i - N + L : i + L, dE = bondFactor * s[i] * (s[e] + s[w] + s[d] + s[u]); if (dE <= 0 || rand() < Math.exp(-dE / T)) s[i] = -s[i]; } } }; };
    const run = (o) => { const a = I.makeIsing(o), b = old(o); for (let k = 0; k < 60; k++) { a.sweep(); b.sweep(); if (!same(a.spins, b.spins)) return false; } return true; };
    ok("!! ising.sweep: every spin after each of 60 sweeps, cold and warm, small and large, with the planted wrong bond factor too", [{ L: 16, T: 2, seed: 1 }, { L: 32, T: 2.269, seed: 12345 }, { L: 7, T: 3.5, seed: 4294967295 }, { L: 24, T: 1.2, seed: 9, cold: true }, { L: 20, T: 2.3, seed: 77, bondFactor: 1 }, { L: 20, T: 2.3, seed: 78, bondFactor: 1.37 }].every(run));
}
{   // the cart-pole's cost
    const old = ({ A, B: Bm, K: Kg, Q, R, x0, dt, horizon, nonlinear = false, p = C.PARAMS, downward = false }) => { let s = x0.slice(), J = 0, blewUp = null; const f = (st) => { const u = -Kg[0].reduce((a, k, j) => a + k * st[j], 0); if (nonlinear) return C.nonlinearDerivative(st, u, p, downward); const ax = A.map((r) => r.reduce((a, v, j) => a + v * st[j], 0)); return ax.map((v, i) => v + Bm[i][0] * u); }, running = (st) => { const u = -Kg[0].reduce((a, k, j) => a + k * st[j], 0); return st.reduce((a, v, j) => a + v * Q[j][j] * v, 0) + R[0][0] * u * u; };
        let g = running(s); for (let i = 0; i < Math.round(horizon / dt); i++) { const k1 = f(s), k2 = f(s.map((v, q) => v + dt / 2 * k1[q])), k3 = f(s.map((v, q) => v + dt / 2 * k2[q])), k4 = f(s.map((v, q) => v + dt * k3[q])); s = s.map((v, q) => v + dt / 6 * (k1[q] + 2 * k2[q] + 2 * k3[q] + k4[q])); if (!s.every(Number.isFinite) || Math.abs(s[2]) > Math.PI / 2) { blewUp = i * dt; break; } const now = running(s); J += (g + now) / 2 * dt; g = now; } return { cost: J, finalState: s, blewUp, maxAngle: Math.abs(s[2]) }; };
    const { A, B: Bm } = C.linearize(), Q = [[1, 0, 0, 0], [0, 0.7, 0, 0], [0, 0, 10, 0], [0, 0, 0, 1.3]], R = [[0.1]], good = [[-3.2, -5.1, -46, -11]], base = { A, B: Bm, K: good, Q, R, x0: [0.1, 0, 0.2, -0.1], dt: 1e-3, horizon: 4 };
    const all = [base, { ...base, nonlinear: true }, { ...base, nonlinear: true, downward: true }, { ...base, K: [[0, 0, 0, 0]] }, { ...base, K: [[0, 0, 0, 0]], nonlinear: true }, { ...base, K: [[1, 2, 400, 5]], horizon: 40 }], got = all.map((o) => C.simulateCost(o));
    ok("!! cartPole.simulateCost: linear and true, held up and falling, and the moment at which it falls", all.every((o, i) => same(got[i], old(o))) && got[0].blewUp === null && got[3].blewUp > 0 && got[4].blewUp > 0, got.map((g) => g.blewUp === null ? g.cost.toFixed(3) : `fell at ${g.blewUp.toFixed(2)}`).join(", "));
    const two = { A: [[0, 1], [-2, -0.3]], B: [[0], [1]], K: [[0.5, 0.2]], Q: [[1, 0], [0, 1]], R: [[1]], x0: [1, 0], dt: 1e-2, horizon: 5 }; let long = null; try { long = C.simulateCost({ ...two, x0: [1, 0, 0], A: [[0, 1, 0], [-2, -0.3, 0], [0, 0, -1]], B: [[0], [1], [0]], K: [[0.5, 0.2, 0]], Q: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }); } catch { /* below */ } ok("  a plant of another size still goes the general way", !!long && long.cost > 0 && long.finalState.length === 3);
}
{   // the Bell experiment
    const old = (a, b, rng, state) => { const p = B.jointProbabilities(a, b, state), r = rng(); let cum = 0; for (const key of Object.keys(p)) { cum += p[key]; if (r < cum) { const [sA, sB] = key.split(",").map(Number); return { sA, sB }; } } return { sA: -1, sB: -1 }; };
    const r1 = B.mulberry32(5), r2 = B.mulberry32(5), other = [0.5, 0.5, -0.5, 0.5], x = [], y = [], moved = B.SINGLET.slice(); for (let k = 0; k < 4000; k++) { const a = [0, 0.3, 0.3, 1.1][k % 4], b = k % 3 ? 0.7 : -2, s = k % 7 === 0 ? other : k % 5 === 0 ? moved : B.SINGLET; if (k % 400 === 0) { moved[0] = 0.1 * (k / 400); } x.push(B.sampleMeasurement(a, b, r1, s)); y.push(old(a, b, r2, s)); }
    ok("!! bell.sampleMeasurement: 4,000 events over changing settings and states, one of them changed in place", same(x, y) && new Set(x.map((e) => e.sA + "," + e.sB)).size === 4);
    const M = [[1, -2, 0.5], [3, 0, -1], [0.25, 7, 2]], T = B.sigma(0.4), kr = (P, Q) => { const n = P.length, m = Q.length, out = Array.from({ length: n * m }, () => new Array(n * m).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) for (let l = 0; l < m; l++) out[i * m + k][j * m + l] = P[i][j] * Q[k][l]; return out; };
    ok("!! bell.kron: of a 2 and a 2, a 3 and a 2, a 2 and a 3", [[T, T], [M, T], [T, M]].every(([p, q]) => same(B.kron(p, q), kr(p, q))));
}
await (async () => {   // the compass-and-goal circuit
    const F = await import("../../brain/flySteering.mjs"), { readFileSync } = await import("node:fs"), src = readFileSync(new URL("../../brain/flySteering.mjs", import.meta.url), "utf8"), now = /const \{ start, src, val \} = M; let y = new Float64Array\(N\);\n.*\n/.exec(src);
    const was = "        for (let s = 0; s < STEPS; s++) { const y = new Float64Array(N); for (let i = 0; i < N; i++) { let a = h[i] + bias[i]; for (let t = M.start[i], e = M.start[i + 1]; t < e; t++) a += M.val[t] * h[M.src[t]]; y[i] = a > 0 ? a : 0; } h = y; }\n";
    // the module runs on its own data, so the old loop is put back into a copy of its text, which is imported from memory with its imports made absolute
    const text = src.replace(now ? now[0] : "\0", was).replace(/from "(\.[^"]+)"/g, (_, p) => `from "${new URL(p, new URL("../../brain/flySteering.mjs", import.meta.url)).href}"`), O = await import("data:text/javascript;base64," + Buffer.from(text).toString("base64")), names = ["fly", "fly2", "shuffled:3", "shuffled2:5"];
    let n = 0, good = !!now; for (const k of names) for (let i = 0; i < 60; i++) { const H = Math.sin(i * 2.3) * 3.1, G = Math.cos(i * 1.1) * 3.1; n++; if (!same(F.wiringOf(k).cells(H, G), O.wiringOf(k).cells(H, G))) good = false; } ok("!! flySteering.cells: all 220 activities at 60 headings and goals, for both circuits and a shuffle of each", good && n === 240, `${names.join(", ")}: ${n} comparisons`);
})().catch((e) => ok("!! flySteering.cells could be compared", false, String(e.stack || e).slice(0, 300)));

// 2027-01-02, v4957: seven more.
await (async () => {   // battleship's density of placements
    const NP = await import("../../brain/navalPolicy.mjs"), rnd = B.mulberry32(11);
    const old = function(board, remainingShips, n) {
        const dens = new Array(n * n).fill(0);
        for (const len of remainingShips) {
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                for (const [dr, dc] of [[0, 1], [1, 0]]) {
                    const er = r + dr * (len - 1), ec = c + dc * (len - 1);
                    if (er >= n || ec >= n) continue;
                    let fits = true;
                    for (let k = 0; k < len && fits; k++) {
                        const s = board[(r + dr * k) * n + (c + dc * k)];
                        if (s === NP.MISS || s === NP.SUNK) fits = false;
                    }
                    if (!fits) continue;
                    for (let k = 0; k < len; k++) {
                        const i = (r + dr * k) * n + (c + dc * k);
                        if (board[i] === NP.UNKNOWN) dens[i]++;
                    }
                }
            }
        }
        return dens;
    }
    const at = (n, p) => Array.from({ length: n * n }, () => { const u = rnd(); return u < p ? NP.MISS : u < 2 * p ? NP.HIT : u < 2.5 * p ? NP.SUNK : NP.UNKNOWN; }), all = [[10, 0], [10, 0.1], [10, 0.25], [7, 0.15], [3, 0.1]].flatMap(([n, p]) => [[5, 4, 3, 3, 2], [1], [n + 1, n]].map((ships) => [at(n, p), ships, n]));
    ok("!! navalPolicy.densityMap: fifteen boards, empty and shot at, with ships as long as the board and longer", all.every((a) => same(NP.densityMap(...a), old(...a))) && all.some((a) => NP.densityMap(...a).some((v) => v > 9)));
})();
await (async () => {   // what drawing a shape changes, and the spans of a convex one
    const PF = await import("../../fx/primitiveFit.mjs"), rnd = B.mulberry32(12), view = (i) => ({ w: i.w ?? i.width, h: i.h ?? i.height, data: i.data });
    const old = function(target, current, spans, colour, alpha) {
        const t = view(target), c = view(current);
        let delta = 0;
        for (const [y, x0, x1] of spans) {
            for (let x = x0; x < x1; x++) {
                const i = (y * t.w + x) * 4;
                for (let k = 0; k < 3; k++) {
                    const tv = t.data[i + k], cv = c.data[i + k];
                    const nv = PF.quantise(cv * (1 - alpha) + colour[k] * alpha);
                    delta += (tv - nv) * (tv - nv) - (tv - cv) * (tv - cv);
                }
            }
        }
        return delta;
    }
    const W = 40, H = 30, img = (k) => ({ w: W, h: H, width: W, height: H, data: Float64Array.from({ length: W * H * 4 }, () => (k ? rnd() * 255 : Math.floor(rnd() * 256))) }), a = img(0), b = img(1); let good = true, n = 0, turned = 0;
    for (let i = 0; i < 300; i++) { const shape = PF.randomShape("triangle", W, H, rnd), spans = PF.spansOf(shape, W, H), c = [rnd() * 255, rnd() * 255, rnd() * 300], al = [0.5, 0.3, 1, rnd()][i % 4]; if (!spans.length) continue; n++; if (spans.some((q) => q[2] <= q[1])) turned++; if (!Object.is(PF.differenceChange(a, b, spans, c, al), old(a, b, spans, c, al))) good = false; }
    ok("!! primitiveFit.differenceChange: 300 triangles over two pictures, and no span of them runs backwards", good && n > 200 && turned === 0, `${n} triangles`);
})();
await (async () => {   // a frame's blur
    const SM = await import("../../brain/stealthMotion.mjs"), rnd = B.mulberry32(13), kernel = (sigma) => { const r = Math.max(1, Math.ceil(3 * sigma)), k = new Array(2 * r + 1); let s = 0; for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + r]; } return k.map((v) => v / s); };
    const old = function(f, sigmaPx) {
        if (!(sigmaPx > 0)) return { w: f.w, h: f.h, data: Float32Array.from(f.data) };
        const k = kernel(sigmaPx), r = (k.length - 1) / 2, { w, h } = f, tmp = new Float32Array(w * h), out = new Float32Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * f.data[y * w + Math.min(w - 1, Math.max(0, x + i))]; tmp[y * w + x] = s; }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x]; out[y * w + x] = s; }
        return { w, h, data: out };
    }
    ok("!! stealthMotion.blurFrame: four sizes of frame by four widths of blur, some wider than the frame", [[40, 30], [9, 25], [3, 4], [31, 1]].every(([w, h]) => [0.4, 1.7, 3, 6].every((q) => { const f = SM.newFrame(w, h); for (let i = 0; i < f.data.length; i++) f.data[i] = rnd(); return same(SM.blurFrame(f, q).data, old(f, q).data); })));
})();
await (async () => {   // the cloth's Jacobi sweep
    const SK = await import("../../physics/xpbd/scheduleKey.mjs");
    const old = function(pred, invMass, cons, lam, dt, scale) {
        const dP = new Float64Array(pred.length);
        for (let j = 0; j < cons.length; j++) {
            const c = cons[j], w1 = invMass[c.i], w2 = invMass[c.j], wsum = w1 + w2;
            if (wsum === 0) continue;
            const ax = 3 * c.i, bx = 3 * c.j;
            const dx = pred[ax] - pred[bx], dy = pred[ax + 1] - pred[bx + 1], dz = pred[ax + 2] - pred[bx + 2];
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (len < 1e-12) continue;
            const C = len - c.rest, aTilde = c.compliance / (dt * dt);
            const dLambda = (-C - aTilde * lam[j]) / (wsum + aTilde);
            lam[j] += scale * dLambda;
            const s = scale * dLambda / len;
            dP[ax] += w1 * s * dx; dP[ax + 1] += w1 * s * dy; dP[ax + 2] += w1 * s * dz;
            dP[bx] -= w2 * s * dx; dP[bx + 1] -= w2 * s * dy; dP[bx + 2] -= w2 * s * dz;
        }
        for (let k = 0; k < pred.length; k++) pred[k] += dP[k];
    }
    const run = (stiff, scale, pinAll) => { const sc = SK.scene(6, 5, stiff), w = Float64Array.from(sc.init.invMass); if (pinAll) w.fill(0, 0, 12); const p = SK.predicted(sc).pred, q = Float64Array.from(p), l = new Float64Array(sc.cons.length), m = new Float64Array(sc.cons.length); let good = true; for (let i = 0; i < 40; i++) { SK.jacobiPass(p, w, sc.cons, l, 1 / 60, scale); old(q, w, sc.cons, m, 1 / 60, scale); if (!same(p, q) || !same(l, m)) good = false; }
        const r = SK.runSchedule(sc, 40, "jacobi", { scale }), u = SK.predicted(sc).pred, v = new Float64Array(sc.cons.length); for (let i = 0; i < 40; i++) old(u, sc.init.invMass, sc.cons, v, SK.DT, scale); return good && same(r.pred, u) && same(r.lam, v); };
    ok("!! scheduleKey.jacobiPass and runSchedule: every point and multiplier of 40 sweeps, soft and hard, with one row pinned and with two", [[SK.COMPLIANT, 0.2, false], [SK.RIGID, 0.2, false], [SK.COMPLIANT, 0.5, true]].every((a) => run(...a)));
})();
await (async () => {   // the cells of a field from the nearest to the farthest
    const SF = await import("../../brain/subFieldNav.mjs"), rnd = B.mulberry32(14), old = (o, dist) => [...o].sort((p, q) => dist[p] - dist[q] || p - q), lists = [0, 1, 2, 500, 3000].map((n) => [Array.from({ length: n }, (_, i) => 2 * i), Float64Array.from({ length: 2 * n }, () => Math.floor(rnd() * 40) * Math.SQRT2)]);
    lists.push([[0, 1, 2, 3], Float64Array.of(0, -0, 0, -1)], [[0, 1, 2], Float32Array.of(0.1, 0.1, 0.05)]); ok("!! subFieldNav.nearestFirst: seven lists, with many equal distances, a minus zero and none at all", lists.every(([o, d]) => { const was = old(o, d), got = SF.nearestFirst([...o], d); return got.length === was.length && got.every((v, i) => v === was[i]); }));
})();
await (async () => {   // the shade in a voxel corner
    const AO = await import("../../voxel/voxelAO.js"), R = await import("../../voxel/voxelRLE.js"), rnd = B.mulberry32(15), d = { sx: 8, sy: 12, sz: 8 }, v = Uint8Array.from({ length: 768 }, () => (rnd() < 0.5 ? 0 : 1 + Math.floor(rnd() * 3))), rle = R.encodeRLE((v[0] = 2, v), d); let good = true, n = 0; const levels = new Set();
    for (const solid of [(t) => t !== 0, (t) => t === 2]) for (const nn of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) for (let k = 0; k < 150; k++) { const p = [0, 1, 2].map((i) => Math.floor(rnd() * 15) - 2), du = rnd() < 0.5 ? -1 : 1, dw = rnd() < 0.5 ? -1 : 1, [u, w] = AO.tangents(nn), S = [0, 1, 2].map((i) => Math.floor(p[i] - 0.5 * nn[i] - 0.5 * (du * u[i] + dw * w[i])) + nn[i]);
        const occ = (a, b) => (solid(R.getRLE(rle, S[0] + a * u[0] + b * w[0], S[1] + a * u[1] + b * w[1], S[2] + a * u[2] + b * w[2])) ? 1 : 0), s1 = occ(du, 0), s2 = occ(0, dw), cr = occ(du, dw), was = ((s1 && s2) ? 0 : 3 - (s1 + s2 + cr)) / 3; n++; levels.add(was); if (AO.vertexAO(rle, p, nn, du, dw, solid) !== was) good = false; }
    ok("!! voxelAO.vertexAO: 1,800 corners of a made-up block, on all six faces and off its edges, against getRLE asked three times", good && levels.size === 4, `${n} corners`);
})();
await (async () => {   // a rough surface's furnace
    const MF = await import("../../physics/render/microfacet.mjs"), nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const old = function(alpha, cosO, { strong = false, N = 500, M = 500, plant = {}, noJacobian = false } = {}) {
        const so = Math.sqrt(Math.max(0, 1 - cosO * cosO)), wo = [so, 0, cosO];
        const thMax = strong ? Math.PI / 2 : Math.PI;
        const dth = thMax / N, dph = Math.PI / M;
        let s = 0;
        for (let i = 0; i < N; i++) {
            const th = (i + 0.5) * dth, ct = Math.cos(th), st = Math.sin(th);
            for (let j = 0; j < M; j++) {
                const ph = (j + 0.5) * dph;
                const wi = [st * Math.cos(ph), st * Math.sin(ph), ct];
                const hl = Math.hypot(wo[0] + wi[0], wo[1] + wi[1], wo[2] + wi[2]);
                if (hl < 1e-9) continue;
                const wh = nrm([wo[0] + wi[0], wo[1] + wi[1], wo[2] + wi[2]]);
                const mask = strong ? MF.G2(cosO, ct, alpha, plant)
                                    : ((wo[0] * wh[0] + wo[1] * wh[1] + wo[2] * wh[2]) / cosO > 0 ? MF.G1(cosO, alpha, plant) : 0);
                s += MF.D(wh[2], alpha, plant) * mask / ((noJacobian ? 1 : 4) * Math.abs(cosO)) * st * dth * dph;
            }
        }
        return s * 2;
    }
    ok("!! microfacet.furnaceIntegral: weak and strong, steep and flat, without its Jacobian", [[0.5, 0.7, {}], [0.1, 0.2, { strong: true }], [1, 1, {}], [0.3, 0.05, { noJacobian: true }]].every(([a, c, o]) => Object.is(MF.furnaceIntegral(a, c, { ...o, N: 90, M: 70 }), old(a, c, { ...o, N: 90, M: 70 }))));
})();

console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exitCode = fails ? 1 : 0;

// Faults put into the six modules one at a time, 2027-01-01, each in a copy of the tree: 18 of 19 red. kinetics: the prompt term divided last, k3 from k1, the trace one step late, the tail begun one step on; ising: the odds for the other sign or without the bond factor, a draw spent on a sure flip, the generator
// not put back; cartPole: the cost by its last number alone, the fall seen later, downward lost, every plant sent the short way; bell: the kept sums by the settings alone or by one of them, two sides swapped, kron turned over; flySteering: a step too few, the threshold forgotten.
// Not red: bell not keeping its second setting, which only makes it work the sums out each time. Two of them went by unseen until this gate's own cases were mended (a list that began with 0; settings that never changed one at a time).
// Faults put into the seven of 2027-01-02, in a copy of the tree: 23 of 26 red, one of them (a place before the block read as empty) only once the made-up block began with a solid cell. Not red: two that move a colour by less than the rounding to a byte can show, and the half-vector's second
// part left out of the cosine, which that arithmetic multiplies by nought.
