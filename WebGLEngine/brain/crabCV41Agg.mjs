// WebGLEngine/brain/crabCV41Agg.mjs -- aggregates stealth Round 41 (a wider q grid; brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs were read; derived from crabCV40Agg.mjs: 45 settings (Round 40's 33 plus q in {1000, 3000, 10000}).
//   node brain/crabCV41Agg.mjs -> for geometry G1 (brain/crabCV35Runs + brain/crabCV40Runs/G1) and G2 (brain/crabCV38Runs + brain/crabCV40Runs/G2): the 11-fold cross-validation over crabs with the 33 settings (the 21 q-free ones of Round 35 and the 12 new ones with q),
//   and, in the same program, the q-free selection (the 21 old settings only: it must reproduce Rounds 35, 36, 37 and 38); the rules A, B, C of Round 38 and the predictions of Round 40.
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100);
const OLD = []; for (const g of [30, 100, 300]) { OLD.push({ g, h: 0, k: 1e12, q: 0 }); for (const h of [1, 3]) for (const k of [30, 300, 1e12]) OLD.push({ g, h, k, q: 0 }); }
const NEW = []; for (const h of [1, 3]) for (const k of [30, 300]) for (const q of [30, 100, 300]) NEW.push({ g: 100, h, k, q });
const NEW2 = []; for (const h of [1, 3]) for (const k of [30, 300]) for (const q of [1000, 3000, 10000]) NEW2.push({ g: 100, h, k, q });
const R40 = [...OLD, ...NEW], ALL = [...OLD, ...NEW, ...NEW2], rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p))), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV41Agg: ${crabs.length} crabs, not 55`);
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => { const a = x.s, b = m.s; if (x.L > m.L + 1e-9) return true; if (Math.abs(x.L - m.L) > 1e-9) return false; if (a.g !== b.g) return a.g < b.g; if (a.h !== b.h) return a.h < b.h; if (a.k !== b.k) return a.k > b.k; return a.q < b.q; };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function loadCells(geo) {
    const cells = {};
    for (const s of ALL) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const file = s.q === 0 ? `brain/${geo === "G1" ? "crabCV35Runs" : "crabCV38Runs"}/CV_g${s.g}_h${s.h}_k${s.k}_wc${c}.json` : `brain/${s.q > 300 ? "crabCV41Runs" : "crabCV40Runs"}/${geo}/CVq_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json`; const j = JSON.parse(fs.readFileSync(file, "utf8")); if (j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.wc !== c || (s.q !== 0 && j.q !== s.q)) throw new Error(`crabCV41Agg: ${file} does not match its setting`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } cells[`${s.g}|${s.h}|${s.k}|${s.q}`] = r; }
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
const res = {};
for (const geo of ["G1", "G2"]) {
    const cells = loadCells(geo), full = runSelection(cells, ALL), free = runSelection(cells, OLD), r40 = runSelection(cells, R40); res[geo] = { full, free, r40 };
    const A = (x) => x.tot.model - x.tot.null > 10 && x.wins >= 8, B = (x) => x.tot.model - x.tot.null2 > 5 && x.wins2 >= 7, C = (x) => x.c02.pooled > 3 && x.c02.lo > 0, qFolds = full.chosen.filter((s) => s.q > 0).length;
    console.log(`\\n== geometry ${geo} ==`);
    console.log(`q-free selection (21 settings; must reproduce Round ${geo === "G1" ? "35 to 37" : "38"}): pooled model ${free.tot.model.toFixed(2)}, plain null ${free.tot.null.toFixed(2)}, null 2 ${free.tot.null2.toFixed(2)}, ceiling ${free.tot.ceiling.toFixed(2)}; model - null ${(free.tot.model - free.tot.null).toFixed(2)} (folds ${free.wins}), model - null 2 ${(free.tot.model - free.tot.null2).toFixed(2)} (folds ${free.wins2}); contrast 0.2 model - null 2 ${free.c02.pooled.toFixed(2)} [${free.c02.lo.toFixed(2)}, ${free.c02.hi.toFixed(2)}], mean predicted moving ${free.c02.mvMean.toFixed(3)}, static ${free.c02.stMean.toFixed(3)}`);
    console.log(`full selection (33 settings): pooled model ${full.tot.model.toFixed(2)}, plain null ${full.tot.null.toFixed(2)}, null 2 ${full.tot.null2.toFixed(2)}, ceiling ${full.tot.ceiling.toFixed(2)}; model - null ${(full.tot.model - full.tot.null).toFixed(2)} (folds ${full.wins}), model - null 2 ${(full.tot.model - full.tot.null2).toFixed(2)} (folds ${full.wins2}); contrast 0.2 model - null 2 ${full.c02.pooled.toFixed(2)} [${full.c02.lo.toFixed(2)}, ${full.c02.hi.toFixed(2)}], mean predicted moving ${full.c02.mvMean.toFixed(3)}, static ${full.c02.stMean.toFixed(3)}`);
    console.log(`chosen per fold (g h kappa q): ${full.chosen.map((s) => `${s.g}/${s.h}/${s.h === 0 ? "-" : s.k}/${s.q}`).join("  ")}; q above 0 in ${qFolds} folds; full - q-free pooled log-likelihood ${(full.tot.model - free.tot.model).toFixed(2)}`);
    console.log(`Round 40's 33-setting selection (must reproduce Round 40): pooled model ${r40.tot.model.toFixed(2)}; model - null 2 ${(r40.tot.model - r40.tot.null2).toFixed(2)} (folds ${r40.wins2}); contrast 0.2 ${r40.c02.pooled.toFixed(2)} [${r40.c02.lo.toFixed(2)}, ${r40.c02.hi.toFixed(2)}]; mean predicted moving ${r40.c02.mvMean.toFixed(3)}; 45 - 33 pooled log-likelihood ${(full.tot.model - r40.tot.model).toFixed(2)}`);
    console.log(`A ${A(full)} | B ${B(full)} | C ${C(full)}   (q-free: A ${A(free)} | B ${B(free)} | C ${C(free)})`);
}
const ok2 = (f) => ["G1", "G2"].every((g) => f(res[g]));
const bracket = ok2((r) => r.full.chosen.filter((x) => x.q < 10000).length >= 8), bothB = ok2((r) => r.full.tot.model - r.full.tot.null2 > 5 && r.full.wins2 >= 7), bothC = ok2((r) => r.full.c02.pooled > 3 && r.full.c02.lo > 0);
const imp = ok2((r) => r.full.tot.model - r.r40.tot.model > 1), q300 = ok2((r) => r.full.chosen.filter((x) => x.q >= 300).length >= 8), mv = ok2((r) => r.full.c02.mvMean <= 0.06);
console.log(`\nP1 (bracketed: chosen q below 10000 in at least 8 folds at both) ${bracket} | P2 (B at both ${bothB}, C at both ${bothC}) | P3 (45 - 33 above 1 at both) ${imp} | P4 (chosen q at least 300 in at least 8 folds at both) ${q300} | P5 (mean predicted moving at 0.2 at most 0.06 at both) ${mv}`);
console.log(`VERDICT: ${bracket && bothB ? "SUPPORTED" : "NOT SUPPORTED"} (needs the optimum bracketed at both geometries AND B at both)`);
