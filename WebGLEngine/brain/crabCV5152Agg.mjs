// WebGLEngine/brain/crabCV5152Agg.mjs -- aggregates stealth Rounds 51 and 52 (the contrast knee; brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of their runs.
//   node brain/crabCV5152Agg.mjs 51 -> Round 51: cells on the 10 s exponential stimulus, polarity "both": the 51 settings of Round 45 (brain/crabCV45Runs) + 24 knee settings (brain/crabCV51Runs/exp), geometry "E".
//   node brain/crabCV5152Agg.mjs 52 -> Round 52: collision-course cells G1 (247.5, r/v 0.5) and G2 (292.5, r/v 0.6), polarity "on": the 29 settings of Round 50 (brain/crabCV50Runs) + 36 knee settings (brain/crabCV52Runs/G1|G2).
//   Both: the Round 40/50 cross-validation (11 folds by crab ID rank mod 11, readout on training grey trials, setting by training striped log-likelihood, ties to the smaller g, smaller h, larger kappa, smaller q, then the smaller knee strength: no knee first), rules A, B, C.
import fs from "node:fs";
const ROUND = process.argv[2];
if (!["51", "52"].includes(ROUND)) throw new Error("crabCV5152Agg: argument 51 or 52");
const CS = [0.2, 0.4, 0.6, 0.8, 1], FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100), key = (s) => `${s.g}|${s.h}|${s.k}|${s.q}|${s.c}|${s.n}`;
const OLD = [], KNEE = [];
if (ROUND === "51") {
    for (const g of [100, 300, 1000]) { OLD.push({ g, h: 0, k: 1e12, q: 0, c: 0, n: 0 }); for (const h of [1, 3]) for (const k of [30, 300]) for (const q of [0, 100, 300, 1000]) OLD.push({ g, h, k, q, c: 0, n: 0 }); }
    for (const g of [100, 1000]) for (const q of [100, 1000]) for (const c of [0.03, 0.05, 0.08]) for (const n of [4, 8]) KNEE.push({ g, h: 3, k: 300, q, c, n });
    if (OLD.length !== 51 || KNEE.length !== 24) throw new Error("crabCV5152Agg: 51 + 24 settings expected");
} else {
    for (const g of [30, 100, 300]) { OLD.push({ g, h: 0, k: 1e12, q: 0, c: 0, n: 0 }); for (const h of [0.3, 1, 3]) for (const k of [30, 300]) OLD.push({ g, h, k, q: 0, c: 0, n: 0 }); }
    for (const h of [0.3, 1]) for (const k of [30, 300]) for (const q of [30, 100]) OLD.push({ g: 100, h, k, q, c: 0, n: 0 });
    for (const g of [30, 100]) for (const q of [0, 100, 1000]) for (const c of [0.03, 0.05, 0.08]) for (const n of [4, 8]) KNEE.push({ g, h: 1, k: 300, q, c, n });
    if (OLD.length !== 29 || KNEE.length !== 36) throw new Error("crabCV5152Agg: 29 + 36 settings expected");
}
const ALL = [...OLD, ...KNEE], GEOS = ROUND === "51" ? ["E"] : ["G1", "G2"];
const rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p))), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV5152Agg: ${crabs.length} crabs, not 55`);
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => { const a = x.s, b = m.s; if (x.L > m.L + 1e-9) return true; if (Math.abs(x.L - m.L) > 1e-9) return false; if (a.g !== b.g) return a.g < b.g; if (a.h !== b.h) return a.h < b.h; if (a.k !== b.k) return a.k > b.k; if (a.q !== b.q) return a.q < b.q; if (a.c !== b.c) return a.c === 0 ? true : b.c === 0 ? false : a.c > b.c; return a.n < b.n; };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function loadCells(geo) {
    const cells = {};
    for (const s of ALL) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) {
        const file = s.c === 0 ? (ROUND === "51" ? `brain/crabCV45Runs/CVe_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json` : `brain/crabCV50Runs/${geo}/CVp_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json`) : `brain/crabCV${ROUND}Runs/${geo === "E" ? "exp" : geo}/CVk_g${s.g}_h${s.h}_k${s.k}_q${s.q}_c${s.c}_n${s.n}_wc${c}.json`, j = JSON.parse(fs.readFileSync(file, "utf8"));
        if (j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.q !== s.q || j.wc !== c || (s.c !== 0 && (j.c50 !== s.c || j.n !== s.n || j.pol !== (ROUND === "51" ? "both" : "on")))) throw new Error(`crabCV5152Agg: ${file} does not match its setting`);
        r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); } cells[key(s)] = r; }
    return cells;
}
function runSelection(cells, SET) {
    const tot = { model: 0, null: 0, null2: 0, ceiling: 0 }; let wins = 0, wins2 = 0; const chosen = [], per = [];
    for (let f = 0; f < 11; f++) {
        const train = trials.filter((t) => foldOf.get(t.crab) !== f), test = trials.filter((t) => foldOf.get(t.crab) === f && t.stim !== "Grey"), tg = train.filter((t) => t.stim === "Grey"), ts = train.filter((t) => t.stim !== "Grey");
        const rate = (set, c) => { const q = set.filter((t) => t.c === c); return q.reduce((a, t) => a + t.y, 0) / q.length; }, pg = (c) => rate(tg, c);
        const scored = SET.map((s) => { const R = fit(cells[key(s)], tg); return { s, R, L: ts.reduce((x, t) => x + ll(R.P(t.stim, t.c), t.y), 0) }; }), best = scored.reduce((m, x) => (better(x, m) ? x : m), scored[0]);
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
const res = {}, REF = ROUND === "51" ? { E: { model: -310.42 } } : { G1: { model: -291.40 }, G2: { model: -289.72 } };
for (const geo of GEOS) {
    const cells = loadCells(geo), full = runSelection(cells, ALL), old = runSelection(cells, OLD); res[geo] = { full, old };
    const line = (x) => `pooled model ${x.tot.model.toFixed(2)}, plain null ${x.tot.null.toFixed(2)}, null 2 ${x.tot.null2.toFixed(2)}, ceiling ${x.tot.ceiling.toFixed(2)}; model - null ${(x.tot.model - x.tot.null).toFixed(2)} (folds ${x.wins}), model - null 2 ${(x.tot.model - x.tot.null2).toFixed(2)} (folds ${x.wins2}); contrast 0.2 model - null 2 ${x.c02.pooled.toFixed(2)} [${x.c02.lo.toFixed(2)}, ${x.c02.hi.toFixed(2)}], mean predicted moving ${x.c02.mvMean.toFixed(3)}, static ${x.c02.stMean.toFixed(3)}`;
    console.log(`\n== geometry ${geo} ==`);
    console.log(`knee-free selection (${OLD.length} settings; must reproduce Round ${ROUND === "51" ? "45 (-310.42)" : "50"}): ${line(old)}`);
    console.log(`full selection (${ALL.length} settings): ${line(full)}`);
    console.log(`chosen per fold (g/h/kappa/q/c50/n): ${full.chosen.map((s) => `${s.g}/${s.h}/${s.h === 0 ? "-" : s.k}/${s.q}/${s.c || "-"}/${s.n || "-"}`).join("  ")}; a knee chosen in ${full.chosen.filter((s) => s.c > 0).length} folds; full - knee-free pooled ${(full.tot.model - old.tot.model).toFixed(2)}`);
}
const rule = (g, k) => { const x = res[g].full; return k === "A" ? x.tot.model - x.tot.null > 10 && x.wins >= 8 : k === "B" ? x.tot.model - x.tot.null2 > 5 && x.wins2 >= 7 : x.c02.pooled > 3 && x.c02.lo > 0; };
const both = (k) => GEOS.every((g) => rule(g, k)), knee = GEOS.every((g) => res[g].full.chosen.filter((s) => s.c > 0).length >= 8), mv = GEOS.every((g) => res[g].full.c02.mvMean <= 0.12);
const imp = GEOS.every((g) => res[g].full.tot.model - REF[g].model > (ROUND === "51" ? 5 : 1));
console.log(`\nA ${both("A")} | B ${both("B")} | C ${both("C")} | a knee chosen in at least 8 folds at every geometry ${knee} | mean predicted moving at 0.2 at most 0.12 at every geometry ${mv} | full selection above the earlier round's by more than ${ROUND === "51" ? 5 : 1} at every geometry ${imp}`);
const verdict = ROUND === "51" ? both("B") : both("B") && both("C");
console.log(`VERDICT: ${verdict ? "SUPPORTED" : "NOT SUPPORTED"} (${ROUND === "51" ? "needs B on the exponential cells" : "needs B and C at both geometries"})`);
