// WebGLEngine/brain/crabCV37Agg.mjs -- aggregates stealth Round 37 (the per-cell comparison at contrast 0.2; brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run; derived from crabCV36Agg.mjs and reusing Round 35's committed runs (brain/crabCV35Runs/).
//   node brain/crabCV37Agg.mjs  -> reads brain/crabCV35Runs/CV_g<g>_h<h>_k<kappa>_wc<c>.json (21 settings x 5 contrasts, brain/crabOrder34.mjs at azimuth 247.5, r/v 0.5) and vendor/santon2025/Treadmill_data.csv; prints the 11 folds and the verdict.
import fs from "node:fs";
const D = "brain/crabCV35Runs/", CS = [0.2, 0.4, 0.6, 0.8, 1], STIMS = ["Grey", "Static stripes", "Moving stripes"];
const SETTINGS = []; for (const g of [30, 100, 300]) { SETTINGS.push({ g, h: 0, k: 1e12 }); for (const h of [1, 3]) for (const k of [30, 300, 1e12]) SETTINGS.push({ g, h, k }); }
const rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p)));
const rows = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")), trials = rows.map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV37Agg: ${crabs.length} crabs, not 55`);
const cell = {}; for (const s of SETTINGS) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const j = JSON.parse(fs.readFileSync(`${D}CV_g${s.g}_h${s.h}_k${s.k}_wc${c}.json`, "utf8")); if (j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.wc !== c) throw new Error(`crabCV37Agg: ${s.g} ${s.h} ${s.k} ${c} does not match its file`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } cell[`${s.g}|${s.h}|${s.k}`] = r; }
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => x.L > m.L + 1e-9 || (Math.abs(x.L - m.L) <= 1e-9 && (x.s.g < m.s.g || (x.s.g === m.s.g && (x.s.h < m.s.h || (x.s.h === m.s.h && x.s.k > m.s.k)))));
const FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const per = [];   // one record per held-out contrast-0.2 striped trial: { crab, stim, y, pM, pN2, pN }
for (let f = 0; f < 11; f++) {
    const train = trials.filter((t) => foldOf.get(t.crab) !== f), test = trials.filter((t) => foldOf.get(t.crab) === f && t.stim !== "Grey" && t.c === 0.2), tg = train.filter((t) => t.stim === "Grey"), ts = train.filter((t) => t.stim !== "Grey");
    const rate = (set, c) => { const q = set.filter((t) => t.c === c); return q.reduce((a, t) => a + t.y, 0) / q.length; };
    const scored = SETTINGS.map((s) => { const r = cell[`${s.g}|${s.h}|${s.k}`], R = fit(r, tg); return { s, R, L: ts.reduce((x, t) => x + ll(R.P(t.stim, t.c), t.y), 0) }; }), best = scored.reduce((m, x) => (better(x, m) ? x : m), scored[0]);
    const pg = (c) => rate(tg, c), bestFrac = (stim) => { const set = ts.filter((t) => t.stim === stim); let bf = FS[0], bl = -Infinity; for (const x of FS) { const l = set.reduce((a, t) => a + ll(clampP(x * pg(t.c)), t.y), 0); if (l > bl + 1e-12) { bl = l; bf = x; } } return bf; };
    const sFrac = bestFrac("Static stripes"), fFrac = bestFrac("Moving stripes");
    for (const t of test) per.push({ crab: t.crab, stim: t.stim, y: t.y, pM: best.R.P(t.stim, t.c), pN2: clampP((t.stim === "Static stripes" ? sFrac : fFrac) * pg(t.c)), pN: pg(t.c) });
}
const sum = (list, key) => list.reduce((a, r) => a + ll(r[key], r.y), 0), subset = (stim) => per.filter((r) => stim === "all" || r.stim === stim);
console.log(`held-out contrast-0.2 striped trials: ${per.length} (static ${subset("Static stripes").length}, moving ${subset("Moving stripes").length}); responses: static ${subset("Static stripes").reduce((a, r) => a + r.y, 0)}, moving ${subset("Moving stripes").reduce((a, r) => a + r.y, 0)}`);
for (const [label, stim] of [["all striped", "all"], ["static", "Static stripes"], ["moving", "Moving stripes"]]) { const L = subset(stim), n = L.length, mean = (k) => L.reduce((a, r) => a + r[k], 0) / n; console.log(`${label.padEnd(12)}: log-likelihood model ${sum(L, "pM").toFixed(2)} | null 2 ${sum(L, "pN2").toFixed(2)} | plain null ${sum(L, "pN").toFixed(2)} | model - null 2 ${(sum(L, "pM") - sum(L, "pN2")).toFixed(2)} | observed rate ${(L.reduce((a, r) => a + r.y, 0) / n).toFixed(3)}; mean predicted: model ${mean("pM").toFixed(3)}, null 2 ${mean("pN2").toFixed(3)}, plain ${mean("pN").toFixed(3)}`); }
// the bootstrap over crabs (seeded mulberry32, seed 36), 2000 resamples; the difference per crab then summed over the resampled crabs
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const byCrab = new Map(); for (const r of per) byCrab.set(r.crab, (byCrab.get(r.crab) || 0) + (ll(r.pM, r.y) - ll(r.pN2, r.y))); const diffs = crabs.map((c) => byCrab.get(c) || 0), rnd = mulberry32(36), boots = [];
for (let b = 0; b < 2000; b++) { let a = 0; for (let i = 0; i < crabs.length; i++) a += diffs[Math.floor(rnd() * crabs.length)]; boots.push(a); } boots.sort((a, b) => a - b);
const lo = boots[Math.floor(0.025 * 2000)], hi = boots[Math.floor(0.975 * 2000) - 1], pooled = sum(per, "pM") - sum(per, "pN2");
console.log(`pooled model - null 2 at contrast 0.2: ${pooled.toFixed(2)}; bootstrap over crabs (2000 resamples, seed 36): 2.5th percentile ${lo.toFixed(2)}, 97.5th ${hi.toFixed(2)}`);
const st = subset("Static stripes"), mv = subset("Moving stripes");
console.log(`P1 (model beats null 2 pooled at 0.2) ${pooled > 0} | P2 (by more than 3) ${pooled > 3} | P3 (bootstrap 2.5th percentile above 0) ${lo > 0} | P4 (static: model beats null 2 by more than 2) ${sum(st, "pM") - sum(st, "pN2") > 2} | P5 (moving: model beats null 2) ${sum(mv, "pM") - sum(mv, "pN2") > 0}`);
console.log(`VERDICT: ${pooled > 3 && lo > 0 ? "SUPPORTED" : "NOT SUPPORTED"} (needs model - null 2 above 3 and the bootstrap's 2.5th percentile above 0)`);
