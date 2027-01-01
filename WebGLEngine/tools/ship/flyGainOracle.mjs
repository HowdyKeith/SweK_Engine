// WebGLEngine/tools/ship/flyGainOracle.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOW MUCH COULD ANY CHOICE AT THE TURN GAIN (registered in brain/FLY_GAIN_ORACLE_WIP.md before this file existed). The set-off round's 48 flies on H1 and H2 (mixedLives(780000000, 1200) and
// mixedLives(790000000, 1200)), three ways a life: BEFORE (brain/rl/turnTally.mjs BEFORE), LEN (TurnTally LEN) and MIRROR (brain/rl/mirrorTally.mjs: BEFORE's tally turned at the turn by the angle LEN
// turns it, the other way), g 2, tau 175. ORACLE = the better of BEFORE and LEN a fly-life, NULL = the better of BEFORE and MIRROR. O1 = ORACLE less NULL against 0; O2 = ORACLE less BEFORE against a
// bar of 0.02 (the rule on ORACLE less BEFORE less 0.02). A life's number is its mean over the 48; the many-lives rule on each set. The command is tools/ship/takeFlyGainOracle.mjs.
//
//   SO, H1, H2, SETS, N_LIVES, RESULTS, SEED, G, TAU, RECHECK, BAR, WORDS, ARMS, SEEDS, WAYS
//   lifeOf(fly, seed)                  a whole life's home
//   flyOne(arm, s, k, F, lives)        { kind: "fly", arm, s, set, weightsHash, before, len, mirror }
//   checkRecords(lines, ALL), reading(lines, ALL), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { MirrorTally } from "../../brain/rl/mirrorTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export { SO };
const N_LIVES = 1200;
export const RESULTS = "brain/flyGainOracleRound.jsonl", SEED = 20261212, G = 2, TAU = 175, RECHECK = 50, BAR = 0.02;
export const H1 = mixedLives(780000000, N_LIVES), H2 = mixedLives(790000000, N_LIVES), SETS = Object.freeze({ 1: H1, 2: H2 });
export const { ARMS, SEEDS } = SO;
export const WAYS = Object.freeze(["before", "len", "mirror"]);
export const WORDS = Object.freeze({
    O1: Object.freeze(["CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN MORE THAN A SWERVE OF THE SAME SIZE", "CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN LESS THAN A SWERVE OF THE SAME SIZE", "CANNOT BE TOLD"]),
    O2: Object.freeze(["A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN MORE THAN 0.02 A LIFE", "A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN LESS THAN 0.02 A LIFE", "CANNOT BE TOLD"]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `H${k}`;

/** A whole life of a homing fly made fresh, in the 26-type scene: its home. */
export function lifeOf(fly, seed) { const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); }
/** One fly on a set's lives (or those given): BEFORE, LEN and MIRROR. */
export function flyOne(arm, s, k, F, lives = SETS[k]) {
    const c = N.committedOf(arm, s, F), inner = () => T.flyOf("HOMEP", s, c.weights), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    out.before = lives.map((L) => lifeOf(new TurnTally(inner(), "BEFORE", G, TAU), L));
    out.len = lives.map((L) => lifeOf(new TurnTally(inner(), "LEN", G, TAU), L));
    out.mirror = lives.map((L) => lifeOf(new MirrorTally(inner(), G, TAU), L));
    return out;
}
const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header: [] when every fly is there once on each set with its committed weights, every life whole three ways, the recheck the same. */
function checkRecords(lines, ALL) {
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!WAYS.every((w) => okArr(r[w], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life all three ways`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !WAYS.every((q) => Array.isArray(first[q]) && J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on H1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const means = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
const oracle = (r, l) => Math.max(r.before[l], r.len[l]), nul = (r, l) => Math.max(r.before[l], r.mirror[l]);
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL) {
    const checks = checkRecords(lines, ALL);
    if (checks.length) return { checks, O1: null, O2: null };
    const rng = M.mulberry32(SEED);
    const O1 = [1, 2].map((k) => one(means(lines, k, (r, l) => oracle(r, l) - nul(r, l)), rng)), O2 = [1, 2].map((k) => one(means(lines, k, (r, l) => oracle(r, l) - r.before[l] - BAR), rng));
    const per = [1, 2].map((k) => { const u = lines.filter((r) => r.kind === "fly" && r.set === k), m = (f) => meanOf(means(lines, k, f)), share = (w) => { let up = 0, eq = 0, n = 0;
            for (const r of u) for (let l = 0; l < N_LIVES; l++) { n++; if (r[w][l] > r.before[l]) up++; else if (r[w][l] === r.before[l]) eq++; } return { up: up / n, eq: eq / n, down: 1 - (up + eq) / n }; };
        const b = means(lines, k, (r, l) => r.before[l]), cut = [...b].sort((x, y) => x - y)[N_LIVES / 2], hi = b.map((x) => x >= cut), gain = means(lines, k, (r, l) => oracle(r, l) - r.before[l]);
        return { len: m((r, l) => r.len[l] - r.before[l]), mirror: m((r, l) => r.mirror[l] - r.before[l]), oracle: meanOf(gain), nul: m((r, l) => nul(r, l) - r.before[l]),
            sLen: share("len"), sMirror: share("mirror"), lo: meanOf(gain.filter((_, l) => !hi[l])), hi: meanOf(gain.filter((_, l) => hi[l])), nHi: hi.filter(Boolean).length }; });
    return { checks, O1, O2, o1: SO.pairWord(O1[0], O1[1]), o2: SO.pairWord(O2[0], O2[1]), per };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"], pc = (x) => (100 * x).toFixed(1) + "%";
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 48 flies on both sets once each, their committed weights, a home for every life three ways (BEFORE, LEN, MIRROR); HOMEP draw 1 the same twice");
    for (const [name, S] of [["O1 ORACLE less NULL", R.O1], [`O2 ORACLE less BEFORE less the bar ${BAR}`, R.O2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => out.push(`      described ${setName(i + 1)}: less BEFORE, LEN ${f(p.len)} MIRROR ${f(p.mirror)} ORACLE ${f(p.oracle)} NULL ${f(p.nul)}; fly-lives above / level / below BEFORE, LEN ${pc(p.sLen.up)} / ${pc(p.sLen.eq)} / ${pc(p.sLen.down)}, MIRROR ${pc(p.sMirror.up)} / ${pc(p.sMirror.eq)} / ${pc(p.sMirror.down)}; ORACLE less BEFORE on the LOW half ${f(p.lo)}, HIGH half (${p.nHi}) ${f(p.hi)}`));
    out.push(`-> O1: ${WORDS.O1[R.o1]}`);
    out.push(`-> O2: ${WORDS.O2[R.o2]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
