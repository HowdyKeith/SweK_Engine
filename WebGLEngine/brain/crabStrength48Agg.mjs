// WebGLEngine/brain/crabStrength48Agg.mjs -- aggregates stealth Round 48 (brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs were read.
//   node brain/crabStrength48Agg.mjs -> reads brain/crabStrength48Runs/g<g>_q<q>_wc<c>.json (12 settings x contrasts 0.2, 0.4, 1.0), prints the table and the verdict.
import fs from "node:fs";
const D = "brain/crabStrength48Runs/", GS = [100, 1000, 10000, 100000], QS = [100, 1000, 10000], CS = [0.2, 0.4, 1], R = {};
for (const g of GS) for (const q of QS) for (const c of CS) { const j = JSON.parse(fs.readFileSync(`${D}g${g}_q${q}_wc${c}.json`, "utf8")); if (j.g !== g || j.q !== q || j.wc !== c) throw new Error(`crabStrength48Agg: g${g} q${q} wc${c} does not match`); R[`${g}|${q}|${c}`] = j; }
const sz = (x) => (x.size === null ? "none" : x.size.toFixed(1)), ratio = (a, p) => (a.size === null || p.size === null ? null : a.size / p.size);
const restored = (j) => (j.moving.size === null ? j.plain.size !== null : j.plain.size !== null && j.moving.size >= j.plain.size);
const kept = (j) => j.moving.size !== null && j.plain.size !== null && j.moving.size <= 1.5 * j.plain.size;
const rows = [];
for (const g of GS) for (const q of QS) { const a = R[`${g}|${q}|0.2`], b = R[`${g}|${q}|0.4`], c = R[`${g}|${q}|1`], good = restored(a) && kept(b) && kept(c); rows.push({ g, q, r: restored(a), k4: kept(b), k1: kept(c), good, a, b, c });
    console.log(`g ${String(g).padEnd(6)} q ${String(q).padEnd(5)}: 0.2 plain ${sz(a.plain)} static ${sz(a.static)} moving ${sz(a.moving)} (restored ${restored(a)}) | 0.4 plain ${sz(b.plain)} moving ${sz(b.moving)} (kept ${kept(b)}) | 1.0 plain ${sz(c.plain)} moving ${sz(c.moving)} (kept ${kept(c)}) | GOOD ${good}`); }
const top = rows.find((x) => x.g === 100000 && x.q === 10000), anyGood = rows.some((x) => x.good), restoring = rows.filter((x) => x.r), weakest = restoring.length ? restoring.reduce((m, x) => (Math.log(x.g) + Math.log(x.q) < Math.log(m.g) + Math.log(m.q) ? x : m), restoring[0]) : null;
const gOnly = rows.filter((x) => x.q === 100).some((x) => x.r), qOnly = rows.find((x) => x.g === 100 && x.q === 10000).r;
console.log(`\\nP1 (strongest restores 0.2) ${top.r} | P2 (some setting good) ${anyGood} | P3 (weakest restoring setting ${weakest ? "g " + weakest.g + " q " + weakest.q : "none"} fails to keep contrast 1.0) ${weakest ? !weakest.k1 : "n/a"} | P4 (g alone, q 100, never restores) ${!gOnly} | P5 (q alone at q 10000, g 100, restores) ${qOnly}`);
console.log(`VERDICT: ${anyGood ? "SUPPORTED" : "NOT SUPPORTED"} (good settings: ${rows.filter((x) => x.good).map((x) => "g " + x.g + " q " + x.q).join(", ") || "none"})`);
