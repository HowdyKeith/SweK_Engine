// WebGLEngine/tools/ship/flyGainShortTallyMixed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTION ON THE WAY OUT, LENGTH OR DIRECTION, ON ALL 1,200 LIVES OF TWO MIXED SETS (registered in brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md before this file existed). The short-tally round
// (tools/ship/flyGainShortTally.mjs) with the lives of the set-off mixed round (tools/ship/flyGainSetOffMixed.mjs): its 48 flies on ALL 1,200 lives of K1 and K2, each life flown twice with
// brain/rl/turnTally.mjs, LEN and DIR, by the short-tally round's flyOne unchanged. OWN's and BEFORE's homes are the set-off mixed round's committed ones (pinned below). Q1 = LEN less OWN and
// Q2 = DIR less OWN on the LOW half (the set-off round's cut on each K set), a life's mean over the 48, the many-lives rule on each set; and, described, the direction's share DIR / (LEN + DIR) on
// the LOW half, which SETTLES if the two sets' shares are within 0.15. The command is tools/ship/takeFlyGainShortTallyMixed.mjs.
//
//   SOM, SOM_SHA256, N_LIVES, RESULTS, SEED, TIE, RECHECK, SETTLE, WORDS, SHARE_WORDS, ARMS, SEEDS, K1, K2, SETS
//   flyOne(arm, s, k, F, lives?, tie?, fly?)   the short-tally round's flyOne on K_k (on K1 with its first TIE lives as the tie)
//   checkRecords(lines, ALL, somFile), reading(lines, ALL, somFile), readingLines(R), shareOf(g), settleOf(a, b), parseArgs(argv), fileOf(bytes)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as ST from "./flyGainShortTally.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";

export { SOM };
/** The set-off mixed round's results file, as committed (brain/flyGainSetOffMixedRound.jsonl). */
export const SOM_SHA256 = "09d322a6ee47f4054192ac3c10d7ca416d23aafcc617af94963339d0e6d3cd07";
export const N_LIVES = 1200, RESULTS = "brain/flyGainShortTallyMixedRound.jsonl", SEED = 20261211, TIE = 3, RECHECK = 50, SETTLE = 0.15;
export const { ARMS, SEEDS } = SOM;
export const K1 = SOM.K1, K2 = SOM.K2, SETS = SOM.SETS;
export const WORDS = ST.WORDS;
export const SHARE_WORDS = Object.freeze(["SETTLES", "DOES NOT SETTLE"]);
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `K${k}`;

/** One fly on a set's lives (or those given); on K1 the tie: its first TIE lives as OWN and as BEFORE. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 1 ? K1.slice(0, TIE) : null, fly = ST.flyOne) {
    if (![1, 2].includes(k)) throw new Error(`flyGainShortTallyMixed.flyOne: the set is 1 or 2, got ${k}`);
    return fly(arm, s, k, F, lives, tie);
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. somFile { sha256, lines } is the set-off mixed round's committed file. */
export function checkRecords(lines, ALL, somFile) {
    if (!somFile || somFile.sha256 !== SOM_SHA256) return [`the set-off mixed round's results file is not the one committed (sha256 ${SOM_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.len, N_LIVES) || !okArr(r.dir, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life both ways`);
        if (r.set === 1) { const so = somFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1);
            if (!r.tie || !so || J(r.tie.own) !== J(so.own.slice(0, TIE)) || J(r.tie.before) !== J(so.before.slice(0, TIE))) bad.push(`${id}: its tie lives are not the set-off mixed round's committed OWN and BEFORE homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only K1 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].len) !== J(first.len.slice(0, RECHECK)) || J(re[0].dir) !== J(first.dir.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on K1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const means = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
/** The direction's share of the LOW half's gain, DIR / (LEN + DIR). */
export const shareOf = (g) => g.DIR / (g.LEN + g.DIR);
/** 0 SETTLES when the two sets' shares are within SETTLE of each other (and both are numbers), 1 DOES NOT SETTLE. */
export const settleOf = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= SETTLE ? 0 : 1);
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, somFile) {
    const checks = checkRecords(lines, ALL, somFile), out = { checks, Q1: null, Q2: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), soOf = (arm, s, k) => somFile.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k);
    const per = [1, 2].map((k) => {
        const all = SO.lifeMeans(somFile.lines, k, (r, l) => r.own[l]), cut = [...all].sort((a, b) => a - b)[N_LIVES / 2], lo = all.map((o) => o < cut);
        const g = { LEN: means(lines, k, (r, l) => r.len[l] - soOf(r.arm, r.s, k).own[l]), DIR: means(lines, k, (r, l) => r.dir[l] - soOf(r.arm, r.s, k).own[l]), BEFORE: means(lines, k, (r, l) => soOf(r.arm, r.s, k).before[l] - soOf(r.arm, r.s, k).own[l]) };
        const half = (want) => { const I = lo.map((x, i) => (x === want ? i : -1)).filter((i) => i >= 0); return { n: I.length, d: Object.fromEntries(Object.entries(g).map(([w, v]) => [w, I.map((i) => v[i])])) }; };
        const L = half(true), H = half(false);
        return { cut, lo: L, hi: H, gain: { lo: Object.fromEntries(Object.entries(L.d).map(([w, v]) => [w, meanOf(v)])), hi: Object.fromEntries(Object.entries(H.d).map(([w, v]) => [w, meanOf(v)])) } };
    });
    const Q1 = per.map((p) => one(p.lo.d.LEN, rng)), Q2 = per.map((p) => one(p.lo.d.DIR, rng)), share = per.map((p) => shareOf(p.gain.lo));
    return { ...out, Q1, Q2, q1: SO.pairWord(Q1[0], Q1[1]), q2: SO.pairWord(Q2[0], Q2[1]), share, settle: settleOf(share[0], share[1]), per: per.map((p) => ({ cut: p.cut, nLo: p.lo.n, nHi: p.hi.n, gain: p.gain })) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the set-off mixed round's file as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives both ways; the tie lives the set-off mixed round's OWN and BEFORE homes to the bit; HOMEP draw 1 the same twice");
    for (const [name, S] of [["Q1 LOW half, LEN less OWN", R.Q1], ["Q2 LOW half, DIR less OWN", R.Q2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => { for (const [nm, h, n] of [["LOW", p.gain.lo, p.nLo], ["HIGH", p.gain.hi, p.nHi]]) out.push(`      described ${setName(i + 1)} ${nm} (${n}): gain over OWN BEFORE ${f(h.BEFORE)}, LEN ${f(h.LEN)}, DIR ${f(h.DIR)}; LEN + DIR ${f(h.LEN + h.DIR)}`); });
    out.push(`      described: the direction's share of the LOW half's gain, DIR / (LEN + DIR): K1 ${R.share[0].toFixed(3)}, K2 ${R.share[1].toFixed(3)} -> ${SHARE_WORDS[R.settle]} (within ${SETTLE} is SETTLES; a description, not a word of the round)`);
    out.push(`-> Q1: ${WORDS.Q1[R.q1]}`);
    out.push(`-> Q2: ${WORDS.Q2[R.q2]}`);
    return out;
}
export const parseArgs = ST.parseArgs, fileOf = SO.fileOf;
