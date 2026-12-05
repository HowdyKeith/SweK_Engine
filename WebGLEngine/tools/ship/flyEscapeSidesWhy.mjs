// WebGLEngine/tools/ship/flyEscapeSidesWhy.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 17 (registered in brain/FLY_ESCAPE_SIDES_WHY_WIP.md before this file existed): why do sided eyes help? Round 15's committed SIDES flies, no training, flown on round 15's 200 audit lives
// in the sided scene three ways -- REAL (the scene's view), HELD (each mover's side fixed at its first tick), COIN (each mover's side a coin at its first tick, held) -- and the two Giant Fibres' difference
// for the SIDES and BOTH flies. W1 HELD against REAL, W2 COIN against REAL, W3 the fibres' difference SIDES against BOTH, each the sign test over the 32 draws. The command is
// tools/ship/takeFlyEscapeSidesWhy.mjs.
//
//   R15 (round 15's library), R15_FILE, R15_SHA256, RESULTS, ALPHA, WORDS, COIN_SALT
//   flyView(arm, record, view)   { score, alive, caught, fed, ..., gap (the mean |GF_R - GF_L| on ticks with a mover), switched: { strike: [n, k], pass: [n, k] } }
//   recordsOf(r15lines), checkRecords(lines, r15lines), reading(lines, r15lines), readingLines(R), parseArgs(argv)
"use strict";
import * as R15 from "./flyEscapeSides.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { SIZE_L, LOOM_L, SIZE_R, LOOM_R } from "../../brain/rl/escapeEnv.mjs";

export { R15 };
export const R15_FILE = R15.RESULTS, R15_SHA256 = "d1058d744dfc06a3089e00ee6483ef74877301c29e3cf31381c0c2fec16979ca", RESULTS = "brain/flyEscapeSidesWhyRound.jsonl", ALPHA = 0.01, COIN_SALT = 0x5eed00;
export const VIEWS = Object.freeze(["REAL", "HELD", "COIN"]);
export const WORDS = Object.freeze({
    W1: Object.freeze(["HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE BETTER", "HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE WORSE", "HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT CANNOT BE TOLD APART FROM THE REAL SIDED VIEW"]),
    W2: Object.freeze(["A RANDOM SIDE FOR EACH MOVER MAKES THE SIDED FLIES ESCAPE BETTER", "A RANDOM SIDE FOR EACH MOVER MAKES THE SIDED FLIES ESCAPE WORSE", "A RANDOM SIDE FOR EACH MOVER CANNOT BE TOLD APART FROM THE REAL SIDED VIEW"]),
    W3: Object.freeze(["THE SIDED FLIES' GIANT FIBRES ARE DRIVEN FURTHER APART THAN THE BOTH-EYED FLIES'", "THE SIDED FLIES' GIANT FIBRES ARE DRIVEN LESS FAR APART THAN THE BOTH-EYED FLIES'", "THE SIDED FLIES' GIANT FIBRES CANNOT BE TOLD APART FROM THE BOTH-EYED FLIES' IN HOW FAR APART THEY ARE DRIVEN"]),
});
const [GF_R, GF_L] = T.GF;   // the right Giant Fibre, then the left (brain/gfVisualTopology.mjs's order)
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** The view's observation: REAL as it is; HELD and COIN put the mover's size and rate in the eye of the side fixed at its first tick and 0 in the other. `side` is 1 left, -1 right. */
export function rewrite(o, side) { const x = Float32Array.from(o); x[SIZE_L] = x[LOOM_L] = x[SIZE_R] = x[LOOM_R] = 0; if (side > 0) { x[SIZE_L] = o[1]; x[LOOM_L] = o[2]; } else { x[SIZE_R] = o[1]; x[LOOM_R] = o[2]; } return x; }

/** One committed fly (`record` from round 15's file) flown on round 15's audit lives in `view`. */
export function flyView(arm, record, view, lives = R15.ROUND.AUDIT) {
    if (!VIEWS.includes(view)) throw new Error(`flyEscapeSidesWhy.flyView: no view ${view}`);
    const p = R15.ROUND.policyOf(arm, record.s); p.setParams(unpackWeights(record.weights));
    const coin = mulberry32(COIN_SALT + record.s), seen = new Map(); let mover = null, side = 0, last = 0, gap = 0, ticks = 0;
    const a = R15.ROUND.auditScore((o, env) => {
        if (o[0] > 0 && env.mover !== mover) { mover = env.mover; side = view === "COIN" ? (coin() < 0.5 ? 1 : -1) : o[SIZE_L] > 0 ? 1 : -1; last = 0; seen.set(mover, { kind: mover.kind, switched: false }); }
        if (o[0] > 0) { const now = o[SIZE_L] > 0 ? 1 : -1; if (last && now !== last) seen.get(mover).switched = true; last = now; }
        const out = p.act(view === "REAL" || o[0] === 0 ? o : rewrite(o, side));
        if (o[0] > 0) { const h = p.inner._h; gap += Math.abs(h[GF_R] - h[GF_L]); ticks++; }
        return out;
    }, lives);
    const sw = { strike: [0, 0], pass: [0, 0] }; for (const m of seen.values()) { sw[m.kind][0]++; if (m.switched) sw[m.kind][1]++; }
    return { ...a, gap: gap / ticks, switched: sw };
}

/** The whole round's records from round 15's lines: each SIDES fly three ways, each CROSS fly three ways (described), each BOTH fly once. */
export function recordsOf(r15lines) {
    const draws = r15lines.filter((r) => r.kind === "draw"), out = [];
    for (const arm of ["SIDES", "CROSS"]) for (const r of draws.filter((x) => x.arm === arm).sort((a, b) => a.s - b.s)) out.push({ kind: "fly", arm, s: r.s, ...Object.fromEntries(VIEWS.map((v) => [v, flyView(arm, r, v)])) });
    for (const r of draws.filter((x) => x.arm === "BOTH").sort((a, b) => a.s - b.s)) out.push({ kind: "fly", arm: "BOTH", s: r.s, REAL: flyView("BOTH", r, "REAL") });
    return out;
}

/** [] when every fly is there once with its views and each REAL score is round 15's recorded one to the bit. */
export function checkRecords(lines, r15lines) {
    const bad = [], r15 = r15lines.filter((r) => r.kind === "draw");
    for (const arm of ["SIDES", "CROSS", "BOTH"]) for (const s of R15.DRAWS) {
        const v = lines.filter((r) => r && r.kind === "fly" && r.arm === arm && r.s === s), want = arm === "BOTH" ? ["REAL"] : VIEWS;
        if (v.length !== 1) { bad.push(`${arm} draw ${s} is there ${v.length} times (once is registered)`); continue; }
        if (!want.every((w) => v[0][w] && Number.isFinite(v[0][w].score) && Number.isFinite(v[0][w].gap))) { bad.push(`${arm} draw ${s} lacks a view`); continue; }
        const rec = r15.find((r) => r.arm === arm && r.s === s);
        if (!rec || v[0].REAL.score !== rec.score) bad.push(`${arm} draw ${s}'s REAL score is not round 15's flight`);
    }
    if (lines.some((r) => !r || r.kind !== "fly")) bad.push("a record of no registered kind");
    return bad;
}
const pick = (three, more, less) => three[more ? 0 : less ? 1 : 2];
const meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
/** See the header. A failed check leaves the tests null. */
export function reading(lines, r15lines) {
    const checks = checkRecords(lines, r15lines);
    if (checks.length) return { checks, W1: null, W2: null, W3: null };
    const of = (arm) => lines.filter((r) => r.arm === arm).sort((a, b) => a.s - b.s), sd = of("SIDES"), cr = of("CROSS"), bo = of("BOTH");
    const test = (v, W) => { const t = signTest(v, 0); return { ...t, word: pick(W, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; };
    const W1 = test(sd.map((r) => r.HELD.score - r.REAL.score), WORDS.W1), W2 = test(sd.map((r) => r.COIN.score - r.REAL.score), WORDS.W2), W3 = test(sd.map((r, i) => r.REAL.gap - bo[i].REAL.gap), WORDS.W3);
    const means = { SIDES: Object.fromEntries(VIEWS.map((v) => [v, meanOf(sd.map((r) => r[v].score))])), CROSS: Object.fromEntries(VIEWS.map((v) => [v, meanOf(cr.map((r) => r[v].score))])), BOTH: { REAL: meanOf(bo.map((r) => r.REAL.score)) } };
    const gaps = { SIDES: meanOf(sd.map((r) => r.REAL.gap)), BOTH: meanOf(bo.map((r) => r.REAL.gap)) };
    const share = (k) => { const n = sd.reduce((a, r) => a + r.REAL.switched[k][0], 0), s = sd.reduce((a, r) => a + r.REAL.switched[k][1], 0); return s / n; };
    const crossHeld = cr.filter((r) => r.HELD.score > r.REAL.score).length, crossCoin = cr.filter((r) => r.COIN.score < r.REAL.score).length;
    return { checks, W1, W2, W3, means, gaps, switchShare: { strike: share("strike"), pass: share("pass") }, crossHeld, crossCoin };
}
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: round 15's file as committed; 32 SIDES and 32 CROSS flies three ways and 32 BOTH flies once, every REAL score round 15's flight to the bit");
    out.push(`means: SIDES REAL ${f(R.means.SIDES.REAL)} HELD ${f(R.means.SIDES.HELD)} COIN ${f(R.means.SIDES.COIN)} | CROSS REAL ${f(R.means.CROSS.REAL)} HELD ${f(R.means.CROSS.HELD)} COIN ${f(R.means.CROSS.COIN)} | BOTH ${f(R.means.BOTH.REAL)}`);
    out.push(`W1 (HELD against REAL, the same fly): ${R.W1.above} above, ${R.W1.below} below, ${R.W1.ties} equal; exact two-sided p ${R.W1.p.toExponential(3)}`, `  ${R.W1.word}`);
    out.push(`W2 (COIN against REAL, the same fly): ${R.W2.above} above, ${R.W2.below} below, ${R.W2.ties} equal; exact two-sided p ${R.W2.p.toExponential(3)}`, `  ${R.W2.word}`);
    out.push(`W3 (the fibres' difference, SIDES against BOTH, the same draw): ${R.W3.above} above, ${R.W3.below} below, ${R.W3.ties} equal; exact two-sided p ${R.W3.p.toExponential(3)}; means ${f(R.gaps.SIDES)} and ${f(R.gaps.BOTH)}`, `  ${R.W3.word}`);
    out.push(`described: with the SIDES flies flying, ${f(R.switchShare.strike)} of strikes and ${f(R.switchShare.pass)} of passes switch side at least once; CROSS flies: HELD above REAL on ${R.crossHeld} of 32, COIN below REAL on ${R.crossCoin} of 32`);
    return out;
}
export function parseArgs(argv) { if (!Array.isArray(argv) || argv.length !== 1) return null; return argv[0] === "run" || argv[0] === "read" ? { cmd: argv[0] } : null; }
