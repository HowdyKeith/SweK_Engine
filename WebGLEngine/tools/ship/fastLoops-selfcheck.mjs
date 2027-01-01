#!/usr/bin/env node
// WebGLEngine/tools/ship/fastLoops-selfcheck.mjs -- 2027-01-01 -- docs/slow-gates-under-the-line.md, SG6: seven loops were written out for speed, and each is held here to the loop it replaced, kept below as it stood, number by number with Object.is. A change meant to alter the physics has to alter both.
// Run: node tools/ship/fastLoops-selfcheck.mjs (about a second, pure).
"use strict";
import * as K from "../../physics/nuclear/kinetics.mjs";
import * as I from "../../physics/statmech/ising.js";
import * as C from "../../physics/control/cartPole.mjs";
import * as B from "../../physics/quantum/bell.mjs";
import { CoactReflex } from "../../brain/rl/coactReflex.mjs";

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
{   // the connections that tire: only the mean was changed
    const g = Float64Array.from({ length: 999 }, (_, i) => Math.abs(Math.sin(i * 1.7 + 1)) ** 3), mean = () => { let m = 0; for (const v of g) m += v; return m / g.length; }; ok("!! coactReflex.mean: the same sum in the same order", same(CoactReflex.prototype.mean.call({ g }), mean()));
}
await (async () => {   // the compass-and-goal circuit
    const F = await import("../../brain/flySteering.mjs"), { readFileSync } = await import("node:fs"), src = readFileSync(new URL("../../brain/flySteering.mjs", import.meta.url), "utf8"), now = /const \{ start, src, val \} = M; let y = new Float64Array\(N\);\n.*\n/.exec(src);
    const was = "        for (let s = 0; s < STEPS; s++) { const y = new Float64Array(N); for (let i = 0; i < N; i++) { let a = h[i] + bias[i]; for (let t = M.start[i], e = M.start[i + 1]; t < e; t++) a += M.val[t] * h[M.src[t]]; y[i] = a > 0 ? a : 0; } h = y; }\n";
    // the module runs on its own data, so the old loop is put back into a copy of its text, which is imported from memory with its imports made absolute
    const text = src.replace(now ? now[0] : "\0", was).replace(/from "(\.[^"]+)"/g, (_, p) => `from "${new URL(p, new URL("../../brain/flySteering.mjs", import.meta.url)).href}"`), O = await import("data:text/javascript;base64," + Buffer.from(text).toString("base64")), names = ["fly", "fly2", "shuffled:3", "shuffled2:5"];
    let n = 0, good = !!now; for (const k of names) for (let i = 0; i < 60; i++) { const H = Math.sin(i * 2.3) * 3.1, G = Math.cos(i * 1.1) * 3.1; n++; if (!same(F.wiringOf(k).cells(H, G), O.wiringOf(k).cells(H, G))) good = false; } ok("!! flySteering.cells: all 220 activities at 60 headings and goals, for both circuits and a shuffle of each", good && n === 240, `${names.join(", ")}: ${n} comparisons`);
})().catch((e) => ok("!! flySteering.cells could be compared", false, String(e.stack || e).slice(0, 300)));

console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exitCode = fails ? 1 : 0;

// Faults put into the six modules one at a time, 2027-01-01, each in a copy of the tree: 19 of 20 red. kinetics: the prompt term divided last, k3 from k1, the trace one step late, the tail begun one step on; ising: the odds for the other sign or without the bond factor, a draw spent on a sure flip, the generator
// not put back; cartPole: the cost by its last number alone, the fall seen later, downward lost, every plant sent the short way; bell: the kept sums by the settings alone or by one of them, two sides swapped, kron turned over; flySteering: a step too few, the threshold forgotten; coactReflex: the mean from the
// second on. Not red: bell not keeping its second setting, which only makes it work the sums out each time. Two of them went by unseen until this gate's own cases were mended (a list that began with 0; settings that never changed one at a time).
