// WebGLEngine/brain/crabDrive59Agg.mjs -- aggregates stealth Round 59 (brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs.
//   node brain/crabDrive59Agg.mjs -> reads brain/crabDrive59Runs/rv<r/v>.json (brain/crabDrive59.mjs) for r/v 0.35, 0.4, 0.45, 0.5, 0.55, 0.6 and prints the rule theta(r/v) and the predictions' outcomes.
// RULE (registered): S_p = the undivided plain ellipse's first-alarm size at contrast 0.2; theta_rule = the undivided MOVING-stripe raw drive x = m / n_cell at contrast 0.2 at the first frame whose size reaches S_p. (S_p null: no rule value.)
import fs from "node:fs";
const RVS = [0.35, 0.4, 0.45, 0.5, 0.55, 0.6], CV = { 0.4: 0.3, 0.5: 0.03 }, rows = [];
for (const rv of RVS) {
    const d = JSON.parse(fs.readFileSync(`brain/crabDrive59Runs/rv${rv}.json`, "utf8")); if (d.rv !== rv) throw new Error(`crabDrive59Agg: rv ${rv} file holds ${d.rv}`);
    const get = (kind, wc) => d.cases.find((c) => c.kind === kind && c.wc === wc); if (d.cases.length !== 4) throw new Error("crabDrive59Agg: 4 cases expected");
    const p2 = get("plain", 0.2), m2 = get("moving", 0.2), p1 = get("plain", 1), m1 = get("moving", 1), Sp = p2.alarmSize;
    const at = (c, size) => { const i = c.size.findIndex((v) => v >= size - 1e-9); return i < 0 ? null : i; };
    const iP = Sp === null ? null : at(m2, Sp), theta = iP === null ? null : m2.x[iP], ratio = iP === null ? null : m2.x[iP] / Math.max(1e-12, p2.x[iP]);
    const S1 = p1.alarmSize, iP1 = S1 === null ? null : at(m1, S1), theta1 = iP1 === null ? null : m1.x[iP1];
    rows.push({ rv, Sp, S1, Sm2: m2.alarmSize, Sm1: m1.alarmSize, theta, theta1, ratio });
}
const f = (v, n = 3) => (v === null ? "none" : v.toFixed(n));
console.log("r/v | plain alarm size at 0.2 | at 1.0 | undivided moving alarm size at 0.2 / 1.0 | theta_rule (moving raw drive at S_p, contrast 0.2) | same at contrast 1.0 | moving/plain raw ratio at S_p");
for (const r of rows) console.log(`${r.rv} | ${f(r.Sp, 1)} | ${f(r.S1, 1)} | ${f(r.Sm2, 1)} / ${f(r.Sm1, 1)} | ${f(r.theta, 4)} | ${f(r.theta1, 4)} | ${f(r.ratio, 1)}`);
const th = rows.map((r) => r.theta), mono = th.every((v) => v !== null) && (th.every((v, i) => i === 0 || v > th[i - 1]) || th.every((v, i) => i === 0 || v < th[i - 1]));
const p1 = [0.4, 0.5].every((rv) => { const r = rows.find((x) => x.rv === rv); return r.theta !== null && Math.abs(Math.log10(r.theta / CV[rv])) <= 0.5; });
const p3 = rows.every((r) => r.ratio !== null && r.ratio >= 10), sp = rows.map((r) => r.Sp), p4 = sp.every((v) => v !== null) && sp.every((v, i) => i === 0 || v > sp[i - 1]);
console.log(`\nCV-chosen thetas (Rounds 56 and 57): r/v 0.4 -> 0.3, r/v 0.5 -> 0.03; theta_rule / theta_cv: ${[0.4, 0.5].map((rv) => { const r = rows.find((x) => x.rv === rv); return r.theta === null ? "none" : (r.theta / CV[rv]).toFixed(2); }).join(", ")}`);
console.log(`P1 (theta_rule within a factor 3.16 of the CV-chosen theta at r/v 0.4 and 0.5) ${p1} | P2 (theta_rule strictly monotone in r/v over the six) ${mono} | P3 (moving/plain raw drive at S_p at least 10 at every r/v) ${p3} | P4 (the plain alarm size at 0.2 strictly rises with r/v) ${p4}`);
console.log(`VERDICT: ${p1 ? "SUPPORTED" : "NOT SUPPORTED"} (needs P1)`);
