// WebGLEngine/brain/crabCV62Agg.mjs -- aggregates stealth Round 62 (the onset ramp on the 10 s exponential; brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs.
//   node brain/crabCV62Agg.mjs -> the 51 settings of Round 45 + the 24 of Round 51 + the 24 of Round 61 (brain/crabCV61Runs/exp) + 12 new onset-ramp ones (brain/crabCV62Runs/exp): cross-validation of Rounds 45 and 51 (11 folds by crab ID rank mod 11, tie-breaks as there), rules A, B, C; verdict B.
import fs from "node:fs";
const CS = [0.2, 0.4, 0.6, 0.8, 1], FS = Array.from({ length: 200 }, (_, i) => (i + 1) / 100), key = (s) => `${s.g}|${s.h}|${s.k}|${s.q}|${s.c}|${s.n}|${s.T || 0}`;
const OLD = [], KNEE = [];
for (const g of [100, 300, 1000]) { OLD.push({ g, h: 0, k: 1e12, q: 0, c: 0, n: 0, src: "r45" }); for (const h of [1, 3]) for (const k of [30, 300]) for (const q of [0, 100, 300, 1000]) OLD.push({ g, h, k, q, c: 0, n: 0, src: "r45" }); }
for (const g of [100, 1000]) for (const q of [100, 1000]) for (const c of [0.03, 0.05, 0.08]) for (const n of [4, 8]) KNEE.push({ g, h: 3, k: 300, q, c, n, src: "r51" });
for (const g of [1000, 3000]) for (const q of [1000, 3000, 10000]) for (const c of [0.12, 0.2]) for (const n of [8, 16]) KNEE.push({ g, h: 3, k: 300, q, c, n, src: "new" });
for (const [g, q, c, n] of [[1000, 1000, 0.12, 8], [1000, 1000, 0.08, 8], [100, 1000, 0, 0]]) for (const T of [15, 30, 60, 120]) KNEE.push({ g, h: 3, k: 300, q, c, n, T, src: "r62" });
if (OLD.length !== 51 || KNEE.length !== 60) throw new Error("crabCV62Agg: 51 + 24 + 24 + 12 settings expected");
const ALL = [...OLD, ...KNEE], GEOS = ["E"], R51 = KNEE.slice(0, 48);
const rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z)), ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p))), clampP = (p) => Math.min(0.999, Math.max(0.001, p));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), crab: Number(f[4]), y: Number(f[6]) }));
const crabs = [...new Set(trials.map((t) => t.crab))].sort((a, b) => a - b), foldOf = new Map(crabs.map((c, i) => [c, i % 11]));
if (crabs.length !== 55) throw new Error(`crabCV62Agg: ${crabs.length} crabs, not 55`);
function fit(r, grey) { let a = 0, b = 0; for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break; const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) }; }
const better = (x, m) => { const a = x.s, b = m.s; if (x.L > m.L + 1e-9) return true; if (Math.abs(x.L - m.L) > 1e-9) return false; if (a.g !== b.g) return a.g < b.g; if (a.h !== b.h) return a.h < b.h; if (a.k !== b.k) return a.k > b.k; if (a.q !== b.q) return a.q < b.q; if (a.c !== b.c) return a.c === 0 ? true : b.c === 0 ? false : a.c > b.c; if (a.n !== b.n) return a.n < b.n; return (a.T || 0) < (b.T || 0); };
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function loadCells(geo) {
    const cells = {};
    for (const s of ALL) { const r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) {
        const file = s.src === "r45" ? `brain/crabCV45Runs/CVe_g${s.g}_h${s.h}_k${s.k}_q${s.q}_wc${c}.json` : s.src === "r62" ? `brain/crabCV62Runs/exp/CVr_g${s.g}_h${s.h}_k${s.k}_q${s.q}_c${s.c}_n${s.n}_T${s.T}_wc${c}.json` : `brain/crabCV${s.src === "r51" ? "51" : "61"}Runs/exp/CVk_g${s.g}_h${s.h}_k${s.k}_q${s.q}_c${s.c}_n${s.n}_wc${c}.json`, j = JSON.parse(fs.readFileSync(file, "utf8"));
        if (j.g !== s.g || j.h !== s.h || j.kappa !== s.k || j.q !== s.q || j.wc !== c || (s.src !== "r45" && (j.c50 !== s.c || j.n !== s.n || j.pol !== "both" || (j.T || 0) !== (s.T || 0)))) throw new Error(`crabCV62Agg: ${file} does not match its setting`);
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
const res = {}, REF = { E: { model: -302.69 } };
for (const geo of GEOS) {
    const cells = loadCells(geo), full = runSelection(cells, ALL), old = runSelection(cells, OLD), mid = runSelection(cells, [...OLD, ...R51]); res[geo] = { full, old, mid };
    const line = (x) => `pooled model ${x.tot.model.toFixed(2)}, plain null ${x.tot.null.toFixed(2)}, null 2 ${x.tot.null2.toFixed(2)}, ceiling ${x.tot.ceiling.toFixed(2)}; model - null ${(x.tot.model - x.tot.null).toFixed(2)} (folds ${x.wins}), model - null 2 ${(x.tot.model - x.tot.null2).toFixed(2)} (folds ${x.wins2}); contrast 0.2 model - null 2 ${x.c02.pooled.toFixed(2)} [${x.c02.lo.toFixed(2)}, ${x.c02.hi.toFixed(2)}], mean predicted moving ${x.c02.mvMean.toFixed(3)}, static ${x.c02.stMean.toFixed(3)}`;
    console.log(`\n== geometry ${geo} ==`);
    console.log(`knee-free selection (${OLD.length} settings; must reproduce Round 45 (-310.42)): ${line(old)}`);
    console.log(`Round 45 + 51 + 61 settings (99; must reproduce Round 61, -302.69): ${line(mid)}`);
    console.log(`full selection (${ALL.length} settings): ${line(full)}`);
    console.log(`chosen per fold (g/h/kappa/q/c50/n): ${full.chosen.map((s) => `${s.g}/${s.h}/${s.h === 0 ? "-" : s.k}/${s.q}/${s.c || "-"}/${s.n || "-"}`).join("  ")}; an onset-ramp setting chosen in ${full.chosen.filter((s) => s.T > 0).length} folds; full - knee-free pooled ${(full.tot.model - old.tot.model).toFixed(2)}`);
}
const rule = (g, k) => { const x = res[g].full; return k === "A" ? x.tot.model - x.tot.null > 10 && x.wins >= 8 : k === "B" ? x.tot.model - x.tot.null2 > 5 && x.wins2 >= 7 : x.c02.pooled > 3 && x.c02.lo > 0; };
const both = (k) => GEOS.every((g) => rule(g, k)), knee = GEOS.every((g) => res[g].full.chosen.filter((s) => s.T > 0).length >= 8), mv = GEOS.every((g) => res[g].full.c02.mvMean <= 0.12);
const imp = GEOS.every((g) => res[g].full.tot.model - REF[g].model > 3);
console.log(`\nA ${both("A")} | B ${both("B")} | C ${both("C")} | an onset-ramp setting chosen in at least 8 folds at every geometry ${knee} | mean predicted moving at 0.2 at most 0.12 at every geometry ${mv} | full selection above the earlier round's by more than 3 over Round 61's -302.69 ${imp}`);
const verdict = both("B");
console.log(`VERDICT: ${verdict ? "SUPPORTED" : "NOT SUPPORTED"} (needs B on the exponential cells)`);
