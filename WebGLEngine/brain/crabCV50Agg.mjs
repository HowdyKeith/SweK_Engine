// WebGLEngine/brain/crabCV50Agg.mjs -- aggregates stealth Round 50 (cross-validation with polarity "on", constants re-chosen; brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs.
//   node brain/crabCV50Agg.mjs -> for G1 (az 247.5, r/v 0.5) and G2 (az 292.5, r/v 0.6) from brain/crabCV50Runs/<G>/: the 11-fold cross-validation over crabs with the 29 settings, rules A, B, C of Round 38, predictions of Round 50.
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100);
const ALL = []; for (const g of [30, 100, 300]) { ALL.push({ g, h: 0, k: 1e12, q: 0 }); for (const h of [0.3, 1, 3]) for (const k of [30, 300]) ALL.push({ g, h, k, q: 0 }); }
for (const h of [0.3, 1]) for (const k of [30, 300]) for (const q of [30, 100]) ALL.push({ g: 100, h, k, q });
if (ALL.length !== 29) throw new Error("crabCV50Agg: 29 settings expected");
const rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p))), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV50Agg: ${crabs.length} crabs, not 55`);
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => { const a = x.s, b = m.s; if (x.L > m.L + 1e-9) return true; if (Math.abs(x.L - m.L) > 1e-9) return false; if (a.g !== b.g) return a.g < b.g; if (a.h !== b.h) return a.h < b.h; if (a.k !== b.k) return a.k > b.k; return a.q < b.q; };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function loadCells(geo) {
    const cells = {};
    for (const s of ALL) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const file = `brain/crabCV50Runs/${geo}/CVp_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json`, j = JSON.parse(fs.readFileSync(file, "utf8")); if (j.pol !== "on" || j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.q !== s.q || j.wc !== c) throw new Error(`crabCV50Agg: ${file} does not match its setting`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } cells[`${s.g}|${s.h}|${s.k}|${s.q}`] = r; }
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
    const byCrab = new Map(); for (const r of per) byCrab.set(r.crab, (byCrab.get(r.crab) || 0) + (ll(r.pM, r.y) - ll(r.pN2, r.y)));
    const diffs = crabs.map((c) => byCrab.get(c) || 0), rnd = mulberry32(36), boots = [];
    for (let b = 0; b < 2000; b++) { let a = 0; for (let i = 0; i < crabs.length; i++) a += diffs[Math.floor(rnd() * crabs.length)]; boots.push(a); } boots.sort((a, b) => a - b);
    const mv = per.filter((r) => r.stim === "Moving stripes"), st = per.filter((r) => r.stim === "Static stripes");
    return { tot, wins, wins2, chosen, c02: { pooled: per.reduce((a, r) => a + ll(r.pM, r.y) - ll(r.pN2, r.y), 0), lo: boots[Math.floor(0.025 * 2000)], hi: boots[Math.floor(0.975 * 2000) - 1], mvMean: mv.reduce((a, r) => a + r.pM, 0) / mv.length, stMean: st.reduce((a, r) => a + r.pM, 0) / st.length } };
}
const res = {};
for (const geo of ["G1", "G2"]) {
    const cells = loadCells(geo), full = runSelection(cells, ALL); res[geo] = full;
    console.log(`\n== geometry ${geo} (polarity "on") ==`);
    console.log(`pooled model ${full.tot.model.toFixed(2)}, plain null ${full.tot.null.toFixed(2)}, null 2 ${full.tot.null2.toFixed(2)}, ceiling ${full.tot.ceiling.toFixed(2)}; model - null ${(full.tot.model - full.tot.null).toFixed(2)} (folds ${full.wins}), model - null 2 ${(full.tot.model - full.tot.null2).toFixed(2)} (folds ${full.wins2}); contrast 0.2 model - null 2 ${full.c02.pooled.toFixed(2)} [${full.c02.lo.toFixed(2)}, ${full.c02.hi.toFixed(2)}], mean predicted moving ${full.c02.mvMean.toFixed(3)}, static ${full.c02.stMean.toFixed(3)}`);
    console.log(`chosen per fold (g/h/kappa/q): ${full.chosen.map((s) => `${s.g}/${s.h}/${s.h === 0 ? "-" : s.k}/${s.q}`).join("  ")}; q above 0 in ${full.chosen.filter((s) => s.q > 0).length} folds`);
}
const rule = (g, k) => k === "A" ? res[g].tot.model - res[g].tot.null > 10 && res[g].wins >= 8 : k === "B" ? res[g].tot.model - res[g].tot.null2 > 5 && res[g].wins2 >= 7 : res[g].c02.pooled > 3 && res[g].c02.lo > 0;
const both = (k) => ["G1", "G2"].every((g) => rule(g, k));
console.log(`\nP1 (B at both) ${both("B")} | P2 (C at both) ${both("C")} | P3 (A at both) ${both("A")} | P4 (mean predicted moving at 0.2 at most 0.12 at both) ${["G1", "G2"].every((g) => res[g].c02.mvMean <= 0.12)}`);
console.log(`VERDICT: ${both("B") ? "SUPPORTED" : "NOT SUPPORTED"} (needs B at both geometries)`);
