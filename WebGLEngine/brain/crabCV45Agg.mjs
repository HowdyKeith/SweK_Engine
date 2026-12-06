// WebGLEngine/brain/crabCV45Agg.mjs -- aggregates stealth Round 45 (the cross-validation with the exponential-stimulus cells; brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs were read; derived from crabCV41Agg.mjs: 51 settings on brain/crabCV45Runs/.
//   node brain/crabCV45Agg.mjs -> reads brain/crabCV45Runs/CVe_g<g>_h<h>_k<kappa>_q<q>_wc<c>.json (51 settings x 5 contrasts, brain/crabExp44.mjs) and vendor/santon2025/Treadmill_data.csv; prints the 11 folds and the verdict (B).
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100);
const ALL = []; for (const g of [100, 300, 1000]) { ALL.push({ g, h: 0, k: 1e12, q: 0 }); for (const h of [1, 3]) for (const k of [30, 300]) for (const q of [0, 100, 300, 1000]) ALL.push({ g, h, k, q }); }
const H0 = ALL.filter((s) => s.h === 0), Q0 = ALL.filter((s) => s.q === 0), rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p))), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV45Agg: ${crabs.length} crabs, not 55`);
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => { const a = x.s, b = m.s; if (x.L > m.L + 1e-9) return true; if (Math.abs(x.L - m.L) > 1e-9) return false; if (a.g !== b.g) return a.g < b.g; if (a.h !== b.h) return a.h < b.h; if (a.k !== b.k) return a.k > b.k; return a.q < b.q; };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function loadCells() {
    const cells = {};
    for (const s of ALL) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const file = `brain/crabCV45Runs/CVe_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json`; const j = JSON.parse(fs.readFileSync(file, "utf8")); if (j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.q !== s.q || j.wc !== c || j.exp !== true) throw new Error(`crabCV45Agg: ${file} does not match its setting`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } cells[`${s.g}|${s.h}|${s.k}|${s.q}`] = r; }
    return cells;
}
function runSelection(cells, SET) {
    const tot = { model: 0, null: 0, null2: 0, ceiling: 0 }; let wins = 0, wins2 = 0; const chosen = [], per = [];
    for (let f = 0; f < 11; f++) {
        const train = trials.filter((t) => foldOf.get(t.crab) !== f), test = trials.filter((t) => foldOf.get(t.crab) === f && t.stim !== "Grey"), tg = train.filter((t) => t.stim === "Grey"), ts = train.filter((t) => t.stim !== "Grey");
        const rate = (set, c) => { const q = set.filter((t) => t.c === c); return q.reduce((a, t) => a + t.y, 0) / q.length; }, pg = (c) => rate(tg, c);
        const scored = SET.map((s) => { const R = fit(cells[`${s.g}|${s.h}|${s.k}|${s.q}`], tg); return { s, R, L: ts.reduce((x, t) => x + ll(R.P(t.stim, t.c), t.y), 0) }; }), best = scored.reduce((m, x) => (better(x, m) ? x : m), scored[0]);
        const bestFrac = (stim) => { const set = ts.filter((t) => t.stim === stim); let bf = FS[0], bl = -Infinity; for (const x of FS) { const l = set.reduce((a, t) => a + ll(clampP(x * pg(t.c)), t.y), 0); if (l > bl + 1e-12) { bl = l; bf = x; } } return bf; }, sF = bestFrac("Static stripes"), fF = bestFrac("Moving stripes");
        const lM = test.reduce((a, t) => a + ll(best.R.P(t.stim, t.c), t.y), 0), lN = test.reduce((a, t) => a + ll(pg(t.c), t.y), 0), lN2 = test.reduce((a, t) => a + ll(clampP((t.stim === "Static stripes" ? sF : fF) * pg(t.c)), t.y), 0), lC = test.reduce((a, t) => a + ll(Math.min(0.98, Math.max(0.02, rate(train.filter((u) => u.stim === t.stim), t.c))), t.y), 0);
        tot.model += lM; tot.null += lN; tot.null2 += lN2; tot.ceiling += lC; if (lM > lN) wins++; if (lM > lN2) wins2++; chosen.push(best.s);
        for (const t of test) if (t.c === 0.2) per.push({ crab: t.crab, stim: t.stim, y: t.y, pM: best.R.P(t.stim, t.c), pN2: clampP((t.stim === "Static stripes" ? sF : fF) * pg(t.c)) });
    }
    const byCrab = new Map(); for (const r of per) byCrab.set(r.crab, (byCrab.get(r.crab) || 0) + (ll(r.pM, r.y) - ll(r.pN2, r.y))); const diffs = crabs.map((c) => byCrab.get(c) || 0), rnd = mulberry32(36), boots = [];
    for (let b = 0; b < 2000; b++) { let a = 0; for (let i = 0; i < crabs.length; i++) a += diffs[Math.floor(rnd() * crabs.length)]; boots.push(a); } boots.sort((a, b) => a - b);
    const pooled0 = per.reduce((a, r) => a + ll(r.pM, r.y) - ll(r.pN2, r.y), 0), mv = per.filter((r) => r.stim === "Moving stripes"), st = per.filter((r) => r.stim === "Static stripes");
    return { tot, wins, wins2, chosen, c02: { pooled: pooled0, lo: boots[Math.floor(0.025 * 2000)], hi: boots[Math.floor(0.975 * 2000) - 1], mvMean: mv.reduce((a, r) => a + r.pM, 0) / mv.length, stMean: st.reduce((a, r) => a + r.pM, 0) / st.length } };
}
const cells = loadCells(), full = runSelection(cells, ALL), h0 = runSelection(cells, H0), q0 = runSelection(cells, Q0);
const A = (x) => x.tot.model - x.tot.null > 10 && x.wins >= 8, B = (x) => x.tot.model - x.tot.null2 > 5 && x.wins2 >= 7, Cc = (x) => x.c02.pooled > 3 && x.c02.lo > 0;
const show = (label, x) => console.log(`${label}: pooled model ${x.tot.model.toFixed(2)}, plain null ${x.tot.null.toFixed(2)}, null 2 ${x.tot.null2.toFixed(2)}, ceiling ${x.tot.ceiling.toFixed(2)}; model - null ${(x.tot.model - x.tot.null).toFixed(2)} (folds ${x.wins}), model - null 2 ${(x.tot.model - x.tot.null2).toFixed(2)} (folds ${x.wins2}); contrast 0.2 model - null 2 ${x.c02.pooled.toFixed(2)} [${x.c02.lo.toFixed(2)}, ${x.c02.hi.toFixed(2)}], mean predicted moving ${x.c02.mvMean.toFixed(3)}, static ${x.c02.stMean.toFixed(3)} | A ${A(x)} B ${B(x)} C ${Cc(x)}`);
show("full selection (51 settings)", full); show("drift gain only (h 0, 3 settings)", h0); show("no motion multiplier (q 0, 27 settings)", q0);
console.log(`chosen per fold (g h kappa q): ${full.chosen.map((s) => `${s.g}/${s.h}/${s.h === 0 ? "-" : s.k}/${s.q}`).join("  ")}`);
const qFolds = full.chosen.filter((s) => s.q > 0).length, hFolds = full.chosen.filter((s) => s.h > 0).length;
console.log(`P1 (A) ${A(full)} | P2 (B) ${B(full)} | P3 (C) ${Cc(full)} | P4 (q above 0 in at least 8 folds: ${qFolds}; h above 0 in at least 8: ${hFolds}) ${qFolds >= 8 && hFolds >= 8} | P5 (mean predicted moving at 0.2 at most 0.12: ${full.c02.mvMean.toFixed(3)}) ${full.c02.mvMean <= 0.12} | P6 (full - drift-only above 3: ${(full.tot.model - h0.tot.model).toFixed(2)}) ${full.tot.model - h0.tot.model > 3}`);
console.log(`VERDICT: ${B(full) ? "SUPPORTED" : "NOT SUPPORTED"} (needs B: model - null 2 above 5 pooled and at least 7 folds won)`);
