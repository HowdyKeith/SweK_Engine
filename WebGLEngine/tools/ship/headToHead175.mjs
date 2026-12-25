// WebGLEngine/tools/ship/headToHead175.mjs -- Round H175 (brain/HEAD_TO_HEAD.md): how often sugar 200 + Ir94e 200 on v783 tips into a
// whole-brain runaway, seed by seed, in our port (P) and in Shiu's own code (B). Graded by headToHead175-selfcheck.mjs; run by headToHead175Cmd.mjs.
import * as H170 from "./headToHead170.mjs";
import * as H172 from "./headToHead172.mjs";

export const ARM = H172.RUNAWAY_ARM, SIDES = Object.freeze(["P", "B"]), SEEDS = Object.freeze(Array.from({ length: 200 }, (_, i) => 100 + i));
export const BAR = 80000, LATE_BAR = 40000, FOUND = 38, ALPHA = 0.05, MARGIN = 0.10;
const Z = 1.959963984540054;
export const CONTROLS = Object.freeze({ P: Object.freeze({ 1: 294858, 5: 365238 }), B: Object.freeze({ 0: 18620, 3: 21467 }) });

/** One port trial in the harness's line shape: { side, seed, found, total, right, finite }. */
export function portTrial(graph, seed, opts = {}) {
    const a = H170.arms().find((x) => x.name === ARM), r = H172.runArm(graph, a, { ...opts, seeds: [seed] });
    const found = H172.brian2Ids(ARM).filter((id) => graph.index.has(id)).length;
    return { side: "P", seed, found, total: r.perSeed[0], right: r.counts[0], finite: r.finite };
}

// ---------- the statistics ----------
const logFact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const logChoose = (n, k) => logFact(n) - logFact(k) - logFact(n - k);
/** Fisher's exact test, two-sided: the total probability of tables no likelier than the one seen. */
export function fisher(a, n, b, m) {
    const k = a + b, lo = Math.max(0, k - m), hi = Math.min(n, k), pr = (x) => Math.exp(logChoose(n, x) + logChoose(m, k - x) - logChoose(n + m, k)), p0 = pr(a);
    let p = 0; for (let x = lo; x <= hi; x++) { const q = pr(x); if (q <= p0 * (1 + 1e-9)) p += q; }
    return Math.min(1, p);
}
/** Wilson's 95% interval for k of n. */
export function wilson(k, n) {
    const p = k / n, z2 = Z * Z, c = (p + z2 / (2 * n)) / (1 + z2 / n), h = (Z / (1 + z2 / n)) * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n));
    return [Math.max(0, c - h), Math.min(1, c + h)];
}
/** Newcombe's 95% interval for a/n - b/m, from the two Wilson intervals. */
export function newcombe(a, n, b, m) {
    const p = a / n, q = b / m, [l1, u1] = wilson(a, n), [l2, u2] = wilson(b, m), d = p - q;
    return [d - Math.hypot(p - l1, u2 - q), d + Math.hypot(u1 - p, q - l2)];
}

export function summary(rows) {
    const mean = (x) => (x.length ? x.reduce((s, v) => s + v, 0) / x.length : NaN);
    const tipped = rows.filter((r) => r.total > BAR), quiet = rows.filter((r) => r.total <= BAR), sd = (x) => { const m = mean(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, x.length - 1)); };
    return { n: rows.length, tipped: tipped.length, seeds: tipped.map((r) => r.seed), late: rows.filter((r) => r.total > LATE_BAR).length, ci: wilson(tipped.length, rows.length || 1),
             quietSpikes: mean(quiet.map((r) => r.total)), quietSpikesSd: sd(quiet.map((r) => r.total)), quietMn9: mean(quiet.map((r) => r.right)), quietMn9Sd: sd(quiet.map((r) => r.right)) };
}

// reading: { P: [trial], B: [trial], controls: { P: [trial], B: [trial] } }
export function checks(r) {
    const full = (x) => x.length === SEEDS.length && [...x].sort((a, b) => a.seed - b.seed).every((t, i) => t.seed === SEEDS[i] && t.found === FOUND);
    const ctl = (s) => Object.entries(CONTROLS[s]).every(([k, v]) => { const t = (r.controls[s] || []).find((q) => q.seed === Number(k)); return !!t && t.total === v; });
    return [
        { id: "V1", pass: full(r.P) && full(r.B), what: `seeds 100 to 299 once each, 38 driven neurons found: port ${r.P.length}, Shiu's code ${r.B.length}` },
        { id: "V2", pass: r.P.length > 0 && r.P.every((t) => t.finite === true), what: `port trials with a non-finite voltage: ${r.P.filter((t) => t.finite !== true).length}` },
        { id: "V3", pass: ctl("P") && ctl("B"), what: "control seeds: " + SIDES.map((s) => s + " " + (r.controls[s] || []).map((t) => `${t.seed}: ${t.total}`).join(", ")).join("; ") },
    ];
}
export function verdictOf(r) {
    const c = checks(r); if (!c.every((x) => x.pass)) return { weighed: false, verdict: "NOT WEIGHED (" + c.filter((x) => !x.pass).map((x) => x.id).join(", ") + ")" };
    const P = summary(r.P), B = summary(r.B), p = fisher(P.tipped, P.n, B.tipped, B.n), diff = newcombe(P.tipped, P.n, B.tipped, B.n);
    const verdict = p < ALPHA ? (P.tipped / P.n > B.tipped / B.n ? "PORT TIPS MORE" : "PORT TIPS LESS") : diff[0] > -MARGIN && diff[1] < MARGIN ? "ALIKE" : "UNRESOLVED";
    return { weighed: true, P, B, p, diff, verdict };
}
export function report(r) {
    const out = [], pc = (x) => (100 * x).toFixed(1) + "%", name = { P: "port", B: "Shiu's code" };
    for (const s of SIDES) { const m = summary(r[s]); out.push(`[h175] ${name[s]}: ${m.tipped} of ${m.n} tipped (${pc(m.tipped / m.n)}, 95% ${pc(m.ci[0])} to ${pc(m.ci[1])}); above ${LATE_BAR}: ${m.late}; untipped: ${m.quietSpikes.toFixed(0)} spikes (sd ${m.quietSpikesSd.toFixed(0)}), MN9 ${m.quietMn9.toFixed(1)} Hz (sd ${m.quietMn9Sd.toFixed(1)})`); }
    for (const c of checks(r)) out.push(`[h175] ${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`);
    const v = verdictOf(r); if (v.weighed) out.push(`[h175] Fisher p = ${v.p.toFixed(4)}; difference ${pc(v.P.tipped / v.P.n - v.B.tipped / v.B.n)} (95% ${pc(v.diff[0])} to ${pc(v.diff[1])})`);
    out.push("[h175] VERDICT: " + v.verdict); return out;
}
