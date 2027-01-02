// WebGLEngine/tools/ship/flyGainSetOff.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTION BEFORE THE TURN AND AFTER IT, AS ARITHMETIC (registered in brain/FLY_GAIN_SET_OFF_WIP.md before this file existed). C26's 48 committed flies in the 26-type scene with
// brain/rl/splitTally.mjs's tally four ways (WAYS: OWN (0, 0), CORR (2, 2), BEFORE (2, 0), AFTER (0, 2); tau 175), a life at a time on J1 and J2 (1,200 fresh lives each). Beside each
// home, each way, the distance from home at tick 1,100 over the distance at the turn (4 decimals). On J1 also the audit's tie lives (OWN and CORR). S1 = AFTER less CORR, S2 = AFTER less
// OWN, a life's difference its mean over the 48; the many-lives round's rule on each set (Student's t and a percentile 99% bootstrap, mulberry32 seed 20261210, one stream: S1 J1, S1 J2,
// S2 J1, S2 J2). The command is tools/ship/takeFlyGainSetOff.mjs.
//
//   J1, J2, SETS, SCOPING, WAYS, TAU, SEED, RESULTS, AUDIT_SHA256, TIE, RECHECK, AT, WORDS, ARMS, SEEDS, fileOf
//   lifeOf(fly, seed)                    { home, d } one life of a homing fly in the 26-type scene (d: the distance at AT over the turn's)
//   flyOne(arm, s, k, F, lives, tie)     { kind: "fly", arm, s, set: k, weightsHash, own, corr, before, after, ownD, corrD, beforeD, afterD, tie? }
//   checkRecords(lines, ALL, auditFile)  [] when every fly is there once on each set, as committed, every life whole all four ways, the tie the audit's, the recheck the same
//   lifeMeans(lines, k, f), pairWord(a, b), reading(lines, ALL, auditFile), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as PG from "./flyGainManyLives.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

const block = (n, a) => Object.freeze(Array.from({ length: n }, (_, k) => a + 7919 * k));
export const J1 = block(1200, 450000001), J2 = block(1200, 460000001), SCOPING = block(150, 400000001);
export const SETS = Object.freeze({ 1: J1, 2: J2 }), TAU = 175, SEED = 20261210, RESULTS = "brain/flyGainSetOffRound.jsonl", AUDIT_SHA256 = PG.AUDIT_SHA256, TIE = 3, RECHECK = 50, AT = 1100;
export const WAYS = Object.freeze({ own: Object.freeze([0, 0]), corr: Object.freeze([2, 2]), before: Object.freeze([2, 0]), after: Object.freeze([0, 2]) });
export const WORDS = Object.freeze({
    S1: Object.freeze(["CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FULL CORRECTION", "CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FULL CORRECTION", "CANNOT BE TOLD"]),
    S2: Object.freeze(["CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN", "CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]),
});
export const ARMS = PG.ARMS, SEEDS = PG.SEEDS, fileOf = M.fileOf;
const J = JSON.stringify, N_LIVES = 1200, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `J${k}`, W = Object.keys(WAYS);

/** See the header: one life of a homing fly made fresh, in the 26-type scene. */
export function lifeOf(fly, seed) {
    const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false, out = null, d = null;
    while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; if (env.t === HOME_AT) out = Math.hypot(env.x, env.y); else if (env.t === AT) d = Number((Math.hypot(env.x, env.y) / out).toFixed(4)); }
    return { home: env.score(), d };
}
/** One committed fly on J1 (k 1) or J2 (k 2), the four ways a life at a time; on J1 also the audit's tie lives, OWN and CORR. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null) {
    const c = N.committedOf(arm, s, F), inner = () => T.flyOf("HOMEP", s, c.weights), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    for (const w of W) { const r = lives.map((L) => lifeOf(new SplitTally(inner(), WAYS[w][0], WAYS[w][1], TAU), L)); out[w] = r.map((x) => x.home); out[w + "D"] = r.map((x) => x.d); }
    if (tie) out.tie = { own: tie.map((L) => lifeOf(new SplitTally(inner(), 0, 0, TAU), L).home), corr: tie.map((L) => lifeOf(new SplitTally(inner(), 2, 2, TAU), L).home) };
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
const okD = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0);
/** See the header. ALL is the audit library's loadFiles; auditFile { sha256, lines } its committed results file. */
export function checkRecords(lines, ALL, auditFile) {
    if (!auditFile || auditFile.sha256 !== AUDIT_SHA256) return [`the audit's results file is not the one committed (sha256 ${AUDIT_SHA256.slice(0, 16)}...)`];
    const pre = A.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m));
    if (pre.length) return [`a committed file the flights rest on does not pass: ${pre[0]}`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!W.every((w) => okArr(r[w], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life all four ways`);
        if (!W.every((w) => okD(r[w + "D"], N_LIVES))) bad.push(`${id} does not hold a distance at ${AT} for every life all four ways`);
        if (r.set === 1) { const a = auditFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.held.corrType.slice(0, TIE)) || J(r.tie.own) !== J(a.held.ownType.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only J1 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !W.flatMap((w) => [w, w + "D"]).every((q) => J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on J1's first ${RECHECK} lives is not there once the same`);
    return bad;
}

/** A life's difference on set k: its mean over the 48 flies of f(record, life). */
export function lifeMeans(lines, k, f) { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); }
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
/** The pair's word: a set's word on both sets, else CANNOT BE TOLD (2). */
export function pairWord(a, b) { return a.word === b.word && a.word !== 2 ? a.word : 2; }
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, auditFile) {
    const checks = checkRecords(lines, ALL, auditFile), out = { checks, S1: null, S2: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED);
    const S1 = [1, 2].map((k) => one(lifeMeans(lines, k, (r, l) => r.after[l] - r.corr[l]), rng)), S2 = [1, 2].map((k) => one(lifeMeans(lines, k, (r, l) => r.after[l] - r.own[l]), rng));
    const desc = [1, 2].map((k) => {
        const own = lifeMeans(lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], hi = own.map((o) => o >= cut);
        const gain = Object.fromEntries(W.map((w) => [w, lifeMeans(lines, k, (r, l) => r[w][l] - r.own[l])])), e100 = Object.fromEntries(W.map((w) => [w, lifeMeans(lines, k, (r, l) => r.ownD[l] - r[w + "D"][l])]));
        const half = (want) => { const I = own.map((_, i) => i).filter((i) => hi[i] === want), m = (v) => meanOf(I.map((i) => v[i]));
            return { n: I.length, gain: Object.fromEntries(W.map((w) => [w, m(gain[w])])), e100: Object.fromEntries(W.map((w) => [w, m(e100[w])])) }; };
        return { gain: Object.fromEntries(W.map((w) => [w, meanOf(gain[w])])), beforeT: M.tTest(gain.before).t, lo: half(false), hi: half(true) };
    });
    return { ...out, S1, S2, s1: pairWord(S1[0], S1[1]), s2: pairWord(S2[0], S2[1]), desc };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the audit's file as committed; 48 flies on both sets once each, their committed weights, a home in [0, 1] and a distance for every life all four ways; the tie lives the audit's homes to the bit; HOMEP draw 1 the same twice");
    for (const [name, S] of [["S1 AFTER less CORR", R.S1], ["S2 AFTER less OWN", R.S2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    const ways = (o) => `CORR ${f(o.corr)}, BEFORE ${f(o.before)}, AFTER ${f(o.after)}`;
    R.desc.forEach((d, i) => {
        out.push(`      described ${setName(i + 1)}: gain over OWN ${ways(d.gain)} (BEFORE's t ${d.beforeT.toFixed(2)})`);
        for (const [nm, h] of [["LOW", d.lo], ["HIGH", d.hi]]) out.push(`      described ${setName(i + 1)} ${nm} (${h.n}): gain ${ways(h.gain)}; E100 ${ways(h.e100)}`);
    });
    out.push(`-> S1: ${WORDS.S1[R.s1]}`);
    out.push(`-> S2: ${WORDS.S2[R.s2]}`);
    return out;
}
/** See the command's header. */
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
