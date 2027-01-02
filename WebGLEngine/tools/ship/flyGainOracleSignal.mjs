// WebGLEngine/tools/ship/flyGainOracleSignal.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT AT THE TURN TELLS THE ORACLE'S CHOICE (registered in brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md before this file existed). The set-off round's 48 flies on D, E1 and E2 (mixedLives(800000000, 1200),
// mixedLives(810000000, 1200), mixedLives(820000000, 1200)), two ways a life: BEFORE (brain/rl/turnNumbersTally.mjs, which is TurnTally BEFORE to the bit and keeps the four numbers the fly holds at
// the turn: lb, lo, d, r) and LEN (TurnTally LEN), g 2, tau 175. The numbers are recorded to six significant figures; the rules read the recorded numbers. THE RULE is the best of 154 fixed
// candidates on D by mean gain over all D fly-lives (a tie to the earlier): always BEFORE, always LEN, then for lb, lo, d, r in that order, for each threshold at the 5%, 10%, ..., 95% points of that
// number over the D fly-lives that have it, LEN when the number is at least t, then LEN when it is below t. A fly-life without the number (no turn, or r with lo 0) takes BEFORE. On E1 and E2:
// R1 = RULE less BEFORE and R2 = RULE less LEN, each against 0; a life's number is its mean over the 48; the many-lives rule on each set. The command is tools/ship/takeFlyGainOracleSignal.mjs.
//
//   SO, D, E1, E2, SETS, SET_NAMES, N_LIVES, RESULTS, SEED, G, TAU, RECHECK, WORDS, ARMS, SEEDS, NUMBERS, QUANTS
//   lifeOf(fly, seed)                  a whole life's home
//   flyOne(arm, s, k, F, lives)        { kind: "fly", arm, s, set, weightsHash, before, len, lb, lo, d, r }
//   candidates(lines), chooseRule(lines), applyRule(rule, r, l)
//   checkRecords(lines, ALL), reading(lines, ALL), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { TurnNumbersTally } from "../../brain/rl/turnNumbersTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export { SO };
export const N_LIVES = 1200;
export const RESULTS = "brain/flyGainOracleSignalRound.jsonl", SEED = 20261213, G = 2, TAU = 175, RECHECK = 50;
export const D = mixedLives(800000000, N_LIVES), E1 = mixedLives(810000000, N_LIVES), E2 = mixedLives(820000000, N_LIVES), SETS = Object.freeze({ 1: D, 2: E1, 3: E2 }), SET_NAMES = Object.freeze({ 1: "D", 2: "E1", 3: "E2" });
export const { ARMS, SEEDS } = SO;
export const NUMBERS = Object.freeze(["lb", "lo", "d", "r"]), QUANTS = Object.freeze(Array.from({ length: 19 }, (_, i) => (i + 1) * 5));
export const WORDS = Object.freeze({
    R1: Object.freeze(["THE RULE CHOSEN ON D HOMES BETTER THAN BEFORE ON FRESH LIVES", "THE RULE CHOSEN ON D HOMES WORSE THAN BEFORE ON FRESH LIVES", "CANNOT BE TOLD"]),
    R2: Object.freeze(["THE RULE CHOSEN ON D HOMES BETTER THAN LEN EVERYWHERE", "THE RULE CHOSEN ON D HOMES WORSE THAN LEN EVERYWHERE", "CANNOT BE TOLD"]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, six = (x) => (x === null ? null : Number(x.toPrecision(6)));

/** A whole life of a homing fly made fresh, in the 26-type scene: its home. */
export function lifeOf(fly, seed) { const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); }
/** One fly on a set's lives (or those given): BEFORE's and LEN's homes, and the four numbers at the turn (null on a life that never reached it). */
export function flyOne(arm, s, k, F, lives = SETS[k]) {
    const c = N.committedOf(arm, s, F), inner = () => T.flyOf("HOMEP", s, c.weights), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, before: [], len: [] };
    for (const n of NUMBERS) out[n] = [];
    for (const L of lives) { const fly = new TurnNumbersTally(inner(), G, TAU); out.before.push(lifeOf(fly, L)); for (const n of NUMBERS) out[n].push(fly.numbers ? six(fly.numbers[n]) : null); }
    out.len = lives.map((L) => lifeOf(new TurnTally(inner(), "LEN", G, TAU), L));
    return out;
}

/** The 154 candidates, in the registered order, with their thresholds from the D fly-lives in `lines`. */
export function candidates(lines) {
    const u = lines.filter((r) => r && r.kind === "fly" && r.set === 1), out = [{ take: "BEFORE" }, { take: "LEN" }];
    for (const n of NUMBERS) {
        const v = u.flatMap((r) => r[n].filter((x) => x !== null)).sort((a, b) => a - b);
        for (const q of QUANTS) { const t = v[Math.floor((q / 100) * (v.length - 1))]; out.push({ num: n, q, t, side: "atLeast" }, { num: n, q, t, side: "below" }); }
    }
    return out;
}
/** Does the rule take LEN on fly-life l of record r? */
export function takesLen(rule, r, l) {
    if (rule.take) return rule.take === "LEN";
    const x = r[rule.num][l]; if (x === null) return false;
    return rule.side === "atLeast" ? x >= rule.t : x < rule.t;
}
export function applyRule(rule, r, l) { return takesLen(rule, r, l) ? r.len[l] : r.before[l]; }
const gainOn = (rule, u) => { let s = 0, n = 0; for (const r of u) for (let l = 0; l < r.before.length; l++) { s += applyRule(rule, r, l) - r.before[l]; n++; } return s / n; };
/** The rule: the candidate with the largest mean gain over all D fly-lives, a tie to the earlier. */
export function chooseRule(lines) {
    const u = lines.filter((r) => r && r.kind === "fly" && r.set === 1), all = candidates(lines);
    let best = null, bestGain = -Infinity; for (const c of all) { const g = gainOn(c, u); if (g > bestGain) { best = c; bestGain = g; } }
    return { rule: best, gainD: bestGain, n: all.length };
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
const okNums = (r, n) => NUMBERS.every((k) => Array.isArray(r[k]) && r[k].length === n && r[k].every((x) => x === null || Number.isFinite(x))) &&
    r.lb.every((x, l) => (x === null) === (r.lo[l] === null) && (x === null) === (r.d[l] === null)) && r.d.every((x) => x === null || (x >= 0 && x <= Math.PI + 1e-9));
/** See the header: [] when every fly is there once on each set with its committed weights, every life whole both ways with its numbers, the recheck the same. */
function checkRecords(lines, ALL) {
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2, 3]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${SET_NAMES[k] || k} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${SET_NAMES[r.set] || r.set}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2, 3].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.before, N_LIVES) || !okArr(r.len, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life both ways`);
        else if (!okNums(r, N_LIVES)) bad.push(`${id} does not hold the four numbers for every life that reached the turn`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !["before", "len", ...NUMBERS].every((q) => Array.isArray(first[q]) && J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on D's first ${RECHECK} lives is not there once the same`);
    return bad;
}
// A set where every life's difference is 0 (the rule always BEFORE in R1, or always LEN in R2) has no t: it is CANNOT, p 1. The bootstrap still draws its stream, so the sets after it see the same.
const one = (d, rng) => { const b = M.bootstrap(d, rng), t = d.every((x) => x === 0) ? { n: d.length, mean: 0, sd: 0, t: 0, df: d.length - 1, p: 1 } : M.tTest(d); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const means = (u, f) => Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length);
const ruleName = (c) => (c.take ? `always ${c.take}` : `LEN when ${c.num} ${c.side === "atLeast" ? "is at least" : "is below"} ${c.t} (its ${c.q}% point on D)`);
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL) {
    const checks = checkRecords(lines, ALL);
    if (checks.length) return { checks, R1: null, R2: null, rule: null };
    const rng = M.mulberry32(SEED), { rule, gainD, n } = chooseRule(lines), all = candidates(lines), onSet = (k) => lines.filter((r) => r.kind === "fly" && r.set === k);
    const R1 = [2, 3].map((k) => one(means(onSet(k), (r, l) => applyRule(rule, r, l) - r.before[l]), rng)), R2 = [2, 3].map((k) => one(means(onSet(k), (r, l) => applyRule(rule, r, l) - r.len[l]), rng));
    const per = [2, 3].map((k) => { const u = onSet(k), m = (f) => meanOf(means(u, f)), oracle = (r, l) => Math.max(r.before[l], r.len[l]);
        let takes = 0, agree = 0, differ = 0, n2 = 0;
        for (const r of u) for (let l = 0; l < N_LIVES; l++) { n2++; const t = takesLen(rule, r, l); if (t) takes++; if (r.len[l] !== r.before[l]) { differ++; if (t === r.len[l] > r.before[l]) agree++; } }
        const b = means(u, (r, l) => r.before[l]), cut = [...b].sort((x, y) => x - y)[N_LIVES / 2], hi = b.map((x) => x >= cut), gain = means(u, (r, l) => applyRule(rule, r, l) - r.before[l]);
        const ruleGain = meanOf(gain), orc = m((r, l) => oracle(r, l) - r.before[l]);
        let ceil = null, ceilGain = -Infinity; for (const c of all) { const g = gainOn(c, u); if (g > ceilGain) { ceil = c; ceilGain = g; } }
        return { rule: ruleGain, len: m((r, l) => r.len[l] - r.before[l]), oracle: orc, share: ruleGain / orc, takes: takes / n2, agree: agree / differ, lo: meanOf(gain.filter((_, l) => !hi[l])), hi: meanOf(gain.filter((_, l) => hi[l])), nHi: hi.filter(Boolean).length, ceil, ceilGain }; });
    return { checks, rule, gainD, n, R1, R2, r1: SO.pairWord(R1[0], R1[1]), r2: SO.pairWord(R2[0], R2[1]), per };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"], pc = (x) => (100 * x).toFixed(1) + "%";
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 48 flies on D, E1 and E2 once each, their committed weights, a home for every life both ways and the four numbers at every turn; HOMEP draw 1 the same twice");
    out.push(`the rule, best of ${R.n} on D: ${ruleName(R.rule)}; its mean gain over BEFORE on D's fly-lives ${f(R.gainD)}`);
    for (const [name, S] of [["R1 RULE less BEFORE", R.R1], ["R2 RULE less LEN", R.R2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${SET_NAMES[i + 2]}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => out.push(`      described ${SET_NAMES[i + 2]}: less BEFORE, RULE ${f(p.rule)} LEN ${f(p.len)} ORACLE ${f(p.oracle)}; the rule takes ${pc(p.share)} of the oracle's room; it takes LEN on ${pc(p.takes)} of fly-lives and agrees with ORACLE on ${pc(p.agree)} of those where the two ways differ; RULE less BEFORE on the LOW half ${f(p.lo)}, HIGH half (${p.nHi}) ${f(p.hi)}; the family's best here (not chosen on D): ${ruleName(p.ceil)}, ${f(p.ceilGain)}`));
    out.push(`-> R1: ${WORDS.R1[R.r1]}`);
    out.push(`-> R2: ${WORDS.R2[R.r2]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2, 3].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
