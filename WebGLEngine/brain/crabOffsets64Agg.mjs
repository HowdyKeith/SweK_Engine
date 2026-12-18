// WebGLEngine/brain/crabOffsets64Agg.mjs -- aggregates stealth Round 64 (network or readout? one offset per contrast; brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run. It reads COMMITTED runs only (no new simulation).
//   node brain/crabOffsets64Agg.mjs -> for four cases (G1, G2, G3 as in Round 63, and the exponential's Round 61 best setting) the striped trials (497) are fitted by logistic models with one free offset d_c per contrast level (shared by static and moving stripes):
//   M0  sig(d_c)                    contrast only (5 constants)
//   M1  sig(d_c + s*moving)         contrast plus one free moving shift (6)
//   M2  sig(d_c + b*R)              contrast plus the network response R of the case (6)
//   Held-out log-likelihood: 11 folds by crab ID rank mod 11 (fit on the other 10 folds' striped trials). Also the in-sample moving-at-0.2 prediction against the observed rate.
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p)));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
if (trials.length !== 754) throw new Error("crabOffsets64Agg: 754 trials expected");
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11])), striped = trials.filter((t) => t.stim !== "Grey");
if (crabs.length !== 55 || striped.length !== 497) throw new Error("crabOffsets64Agg: 55 crabs and 497 striped trials expected");
const cellsOf = (dir, pre, name, pol, extra) => { const r = { "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const j = JSON.parse(fs.readFileSync(`brain/${dir}/${name}_wc${c}.json`, "utf8")); if (j.wc !== c || j.pol !== pol) throw new Error(`crabOffsets64Agg: ${dir}/${name} wc${c} does not match`); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } return r; };
const CASES = [
    { geo: "G1 (r/v 0.5), threshold 0.03", R: cellsOf("crabCV56Runs/G1", "", "CVu_g30_h1_k300_q100_t0.03", "on") },
    { geo: "G2 (r/v 0.6), threshold 0.1", R: cellsOf("crabCV56Runs/G2", "", "CVu_g30_h1_k300_q100_t0.1", "on") },
    { geo: "G3 (r/v 0.4), threshold 0.3", R: cellsOf("crabCV57Runs/G3", "", "CVu_g100_h1_k300_q0_t0.3", "on") },
    { geo: "exponential (Round 61 best: g1000 q1000 c50 0.12 n8)", R: cellsOf("crabCV61Runs/exp", "", "CVk_g1000_h3_k300_q1000_c0.12_n8", "both") }];
// design rows per model; IRLS with a tiny ridge
const design = (m, t, R) => { const x = CS.map((c) => (t.c === c ? 1 : 0)); if (m === 1) x.push(t.stim === "Moving stripes" ? 1 : 0); if (m === 2) x.push(R[t.stim][t.c]); return x; };
function fit(m, set, R) { const k = design(m, set[0], R).length, w = new Array(k).fill(0); for (let it = 0; it < 200; it++) { const g = new Array(k).fill(0), H = Array.from({ length: k }, () => new Array(k).fill(0)); for (const t of set) { const x = design(m, t, R), p = sig(x.reduce((a, v, i) => a + v * w[i], 0)); for (let i = 0; i < k; i++) { g[i] += (t.y - p) * x[i]; for (let j = 0; j < k; j++) H[i][j] += p * (1 - p) * x[i] * x[j]; } } for (let i = 0; i < k; i++) { g[i] -= 1e-6 * w[i]; H[i][i] += 1e-6; }
        const A = H.map((r, i) => [...r, g[i]]); for (let i = 0; i < k; i++) { let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= k; c++) A[r][c] -= f * A[i][c]; } }
        let step = 0; for (let i = 0; i < k; i++) { const d = A[i][k] / A[i][i]; w[i] += d; step += Math.abs(d); } if (step < 1e-10) break; } return w; }
const predict = (m, w, t, R) => sig(design(m, t, R).reduce((a, v, i) => a + v * w[i], 0));
const rows = [];
for (const k of CASES) {
    const res = { geo: k.geo }, R = k.R;
    for (const m of [0, 1, 2]) { let L = 0; for (let f = 0; f < 11; f++) { const tr = striped.filter((t) => foldOf.get(t.crab) !== f), te = striped.filter((t) => foldOf.get(t.crab) === f), w = fit(m, tr, R); for (const t of te) L += ll(predict(m, w, t, R), t.y); } res["L" + m] = L; const w = fit(m, striped, R); const mv = striped.filter((t) => t.stim === "Moving stripes" && t.c === 0.2); res["p" + m] = mv.reduce((a, t) => a + predict(m, w, t, R), 0) / mv.length; res["w" + m] = w; }
    res.obs = striped.filter((t) => t.stim === "Moving stripes" && t.c === 0.2).reduce((a, t) => a + t.y, 0) / striped.filter((t) => t.stim === "Moving stripes" && t.c === 0.2).length;
    console.log(`\n== ${k.geo} ==\nheld-out striped log-lik: M0 contrast only ${res.L0.toFixed(2)} | M1 + moving shift ${res.L1.toFixed(2)} | M2 + network ${res.L2.toFixed(2)}; M2-M0 ${(res.L2 - res.L0).toFixed(2)}, M1-M0 ${(res.L1 - res.L0).toFixed(2)}, M2-M1 ${(res.L2 - res.L1).toFixed(2)}\nmoving 0.2 (in sample, all striped trials): observed ${res.obs.toFixed(3)} | M0 ${res.p0.toFixed(3)} | M1 ${res.p1.toFixed(3)} | M2 ${res.p2.toFixed(3)}; M1 s ${res.w1[5].toFixed(2)}, M2 b ${res.w2[5].toFixed(2)}`);
    rows.push(res);
}
const n = (f) => rows.filter(f).length, P1 = n((r) => r.L2 - r.L0 > 5) >= 3, P2 = n((r) => r.L1 - r.L0 > 0) >= 3, P3 = n((r) => Math.abs(r.p2 - r.obs) <= 0.03) >= 3, P4 = n((r) => r.L2 - r.L1 > 0) >= 3;
console.log(`\nP1 (network adds over contrast alone: M2-M0 above 5 at 3 of 4 cases) ${P1} | P2 (a free moving shift helps: M1-M0 above 0 at 3 of 4) ${P2} | P3 (M2's moving 0.2 prediction within 0.03 of observed at 3 of 4) ${P3} | P4 (M2 beats M1 held out at 3 of 4) ${P4}`);
console.log(`VERDICT: ${P1 ? "SUPPORTED" : "NOT SUPPORTED"} (needs P1: the network carries information beyond contrast)`);
