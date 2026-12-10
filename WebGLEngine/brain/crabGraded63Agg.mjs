// WebGLEngine/brain/crabGraded63Agg.mjs -- aggregates stealth Round 63 (the graded threshold diagnostic; brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run. It reads COMMITTED runs only (no new simulation).
//   node brain/crabGraded63Agg.mjs -> for G1 (r/v 0.5), G2 (0.6) and G3 (0.4): the readout fitted on ALL grey trials (in sample, a diagnostic, NOT cross-validation) for the CV-chosen threshold setting and for its near-zero-threshold reference; the striped log-likelihood by (stimulus, contrast) cell, the observed rate and the predicted probability of each.
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], STIMS = ["Static stripes", "Moving stripes"], rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p)));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), y: Number(f[6]) }));
if (trials.length !== 754) throw new Error("crabGraded63Agg: 754 trials expected (the file has no final newline: wc -l counts 754 newlines, the data rows are 754)");
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return (stim, c) => sig(a + b * r[stim][c]); }
const cells = (dir, tag, g, q, t) => { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const j = JSON.parse(fs.readFileSync(`brain/${dir}/CVu_g${g}_h1_k300_q${q}_t${t}_wc${c}.json`, "utf8")); if (j.thr !== t || j.g !== g || j.q !== q || j.wc !== c || j.pol !== "on") throw new Error(`crabGraded63Agg: ${dir} ${tag} g${g} q${q} t${t} wc${c} does not match`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } return r; };
const CASES = [
    { geo: "G1 (r/v 0.5)", chosen: cells("crabCV56Runs/G1", "G1", 30, 100, 0.03), th: 0.03, ref: cells("crabCV58Runs/G1", "G1", 30, 100, 0.003), refTh: 0.003, desc: "g 30, q 100" },
    { geo: "G2 (r/v 0.6)", chosen: cells("crabCV56Runs/G2", "G2", 30, 100, 0.1), th: 0.1, ref: cells("crabCV58Runs/G2", "G2", 30, 100, 0.003), refTh: 0.003, desc: "g 30, q 100" },
    { geo: "G3 (r/v 0.4)", chosen: cells("crabCV57Runs/G3", "G3", 100, 0, 0.3), th: 0.3, ref: cells("crabCV57Runs/G3", "G3", 100, 0, 0), refTh: 0, desc: "g 100, q 0" }];
const grey = trials.filter((t) => t.stim === "Grey"), res = [];
for (const k of CASES) {
    const P1 = fit(k.chosen, grey), P0 = fit(k.ref, grey), rows = []; let tot = 0, pos = 0;
    for (const stim of STIMS) for (const c of CS) { const set = trials.filter((t) => t.stim === stim && t.c === c), n = set.length, obs = set.reduce((a, t) => a + t.y, 0) / n, l1 = set.reduce((a, t) => a + ll(P1(stim, c), t.y), 0), l0 = set.reduce((a, t) => a + ll(P0(stim, c), t.y), 0); rows.push({ stim, c, n, obs, p1: P1(stim, c), p0: P0(stim, c), d: l1 - l0 }); tot += l1 - l0; if (l1 - l0 > 0) pos += l1 - l0; }
    console.log(`\n== ${k.geo}: ${k.desc}; theta ${k.th} against theta ${k.refTh} (readout fitted on all ${grey.length} grey trials) ==`);
    for (const r of rows) console.log(`${r.stim.padEnd(15)} c ${r.c}  n ${String(r.n).padStart(3)}  observed ${r.obs.toFixed(3)}  p(theta) ${r.p1.toFixed(3)}  p(ref) ${r.p0.toFixed(3)}  d log-lik ${r.d >= 0 ? "+" : ""}${r.d.toFixed(2)}`);
    const mv2 = rows.find((r) => r.stim === "Moving stripes" && r.c === 0.2), stat = rows.filter((r) => r.stim === "Static stripes").reduce((a, r) => a + r.d, 0);
    console.log(`total striped d log-lik ${tot.toFixed(2)}; the moving cell at 0.2 gives ${mv2.d.toFixed(2)} (${pos > 0 ? (100 * Math.max(0, mv2.d) / pos).toFixed(0) : "0"} % of the positive gains ${pos.toFixed(2)}); static cells sum ${stat.toFixed(2)}`);
    res.push({ tot, share: pos > 0 ? Math.max(0, mv2.d) / pos : 0, mv2, stat });
}
const p1 = [0, 2].every((i) => res[i].share >= 0.3), p2 = [0, 1, 2].every((i) => res[i].tot > 0), p3 = Math.abs(res[0].mv2.p1 - res[0].mv2.obs) < Math.abs(res[0].mv2.p0 - res[0].mv2.obs), p4 = res[2].stat < 0;
console.log(`\nP1 (the moving cell at 0.2 holds at least 30 % of the positive gain at G1 and G3) ${p1} | P2 (total striped d log-lik above 0 at G1, G2 and G3) ${p2} | P3 (at G1 the moving 0.2 prediction is closer to the observed rate with the threshold) ${p3} | P4 (at G3 the static cells' gain is negative) ${p4}`);
console.log(`VERDICT: ${p1 ? "SUPPORTED" : "NOT SUPPORTED"} (needs P1)`);
