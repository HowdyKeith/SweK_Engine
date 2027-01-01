// WebGLEngine/tools/ship/flyGainWayHome.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE AFTER THE TURN DOES THE CORRECTION MAKE ITS GAIN? AS ARITHMETIC (registered in brain/FLY_GAIN_WAY_HOME_WIP.md before this file existed). C26 (the 48 committed flies, the
// corrected tally (g 2, tau 175) and the fly's own, 26-type scene) flown a life at a time on G7 and G8 (1,200 fresh lives each); a life's home is the many-lives round's to the bit,
// and beside it, each way, the distance from home over the distance at the turn (HOME_AT) at ticks 1,050, 1,100 and 1,200 (after each tick's step, 4 decimals) and the tick of the
// closest approach after the turn (the first of equals). On G7 also the audit's tie lives. On each set, two ways round (even draws measured and odd classify, then the swap) as the
// ceiling round; on the measured flies a life's E100 = mean(own distance at 1,100 - corrected distance at 1,100). T1 the LOW half's mean E100, T2 the HIGH half's, each the mean of
// its two ways round; a percentile 99% bootstrap over lives (100,000 resamples, mulberry32 seed 20261208, G7 then G8, one resample for every statistic and both ways).
// The command is tools/ship/takeFlyGainWayHome.mjs.
//
//   G7, G8, SETS, SCOPING, SEED, B, RESULTS, AUDIT_SHA256, TIE, RECHECK, AT, WORDS, ARMS, SEEDS, fileOf
//   lifeOf(fly, seed)                    { home, d: [d1050, d1100, d1200], close } one life of a homing fly in the 26-type scene
//   flyWay(arm, s, k, F)                 { kind: "fly", arm, s, set: k, weightsHash, corr, own, corrD, ownD, corrClose, ownClose, tie? }
//   checkRecords(lines, ALL, auditFile)  [] when every fly is there once on each set, as committed, every life's record whole, the tie the audit's, the recheck the same
//   ways(lines, k), statsOn(Ws, idx), bootSet(Ws, rng), setWord(s), wordOf(sets), reading(lines, ALL, auditFile), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as PG from "./flyGainManyLives.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HomingFly } from "../../brain/rl/homingFly.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { LIFE_STEPS } from "../../brain/rl/compassEnv.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export const G7 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 360000001 + 7919 * k)), G8 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 370000001 + 7919 * k));
export const SCOPING = Object.freeze(Array.from({ length: 150 }, (_, k) => 400000001 + 7919 * k));
export const SETS = Object.freeze({ 1: G7, 2: G8 }), SEED = 20261208, B = 100000, RESULTS = "brain/flyGainWayHomeRound.jsonl", AUDIT_SHA256 = PG.AUDIT_SHA256, TIE = 3, RECHECK = 50;
export const AT = Object.freeze([1050, 1100, 1200]);
export const WORDS = Object.freeze(["THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME", "THE GAIN IS MADE EARLY, THE COST NOT TOLD THERE", "THE GAIN IS NOT MADE IN THE FIRST 100 TICKS", "CANNOT BE TOLD"]);
export const ARMS = PG.ARMS, SEEDS = PG.SEEDS, fileOf = M.fileOf;
const J = JSON.stringify, N_LIVES = 1200;
const setName = (k) => `G${k + 6}`;

/** See the header: one life of a homing fly (a HomingFly or a CorrectingTally, made fresh) in the 26-type scene. */
export function lifeOf(fly, seed) {
    const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false, out = null, best = Infinity, close = null; const d = [];
    while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; const t = env.t, dist = Math.hypot(env.x, env.y);
        if (t === HOME_AT) out = dist;
        else if (t > HOME_AT) { if (dist < best) { best = dist; close = t; } if (AT.includes(t)) d.push(Number((dist / out).toFixed(4))); } }
    return { home: env.score(), d, close };
}
/** One committed fly on G7 (k 1) or G8 (k 2), both ways a life at a time; on G7 also the audit's tie lives. */
export function flyWay(arm, s, k, F, lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null) {
    const c = N.committedOf(arm, s, F), inner = () => T.flyOf("HOMEP", s, c.weights);
    const both = (L) => { const cr = L.map((x) => lifeOf(new CorrectingTally(inner(), 2, 175), x)), ow = L.map((x) => lifeOf(new HomingFly(inner()), x));
        return { corr: cr.map((x) => x.home), own: ow.map((x) => x.home), corrD: cr.map((x) => x.d), ownD: ow.map((x) => x.d), corrClose: cr.map((x) => x.close), ownClose: ow.map((x) => x.close) }; };
    const out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, ...both(lives) };
    if (tie) { const t = both(tie); out.tie = { corr: t.corr, own: t.own }; }
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
const okD = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Array.isArray(x) && x.length === AT.length && x.every((y) => Number.isFinite(y) && y >= 0));
const okClose = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isInteger(x) && x > HOME_AT && x <= LIFE_STEPS);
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
        if (!okArr(r.corr, N_LIVES) || !okArr(r.own, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life in both ways`);
        if (!okD(r.corrD, N_LIVES) || !okD(r.ownD, N_LIVES)) bad.push(`${id} does not hold three distances for every life in both ways`);
        if (!okClose(r.corrClose, N_LIVES) || !okClose(r.ownClose, N_LIVES)) bad.push(`${id} does not hold a closest tick after the turn for every life in both ways`);
        if (r.set === 1) { const a = auditFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.held.corrType.slice(0, TIE)) || J(r.tie.own) !== J(a.held.ownType.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only G7 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    const same = (key) => J(re[0][key]) === J(first[key].slice(0, RECHECK));
    if (re.length !== 1 || !first || !["corr", "own", "corrD", "ownD", "corrClose", "ownClose"].every(same)) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on G7's first ${RECHECK} lives is not there once the same`);
    return bad;
}

/** The two ways round on set k: for each, every life's class (true HIGH) from the classifying flies, and on the measured flies its E50, E100, E200, gain and closest ticks. */
export function ways(lines, k) {
    const u = lines.filter((r) => r && r.kind === "fly" && r.set === k), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const per = (us, f) => Float64Array.from({ length: N_LIVES }, (_, l) => us.reduce((s, r) => s + f(r, l), 0) / us.length);
    return [[ev, od], [od, ev]].map(([meas, cls]) => {
        const own = per(cls, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], high = Uint8Array.from(own, (o) => (o >= cut ? 1 : 0));
        const E = (j) => per(meas, (r, l) => r.ownD[l][j] - r.corrD[l][j]);
        return { high, cut, e50: E(0), e100: E(1), e200: E(2), gain: per(meas, (r, l) => r.corr[l] - r.own[l]), closeO: per(meas, (r, l) => r.ownClose[l]), closeC: per(meas, (r, l) => r.corrClose[l]), units: [meas.length, cls.length] };
    });
}
const KEYS = ["e50", "e100", "e200", "gain", "closeO", "closeC"];
/** The statistics on the lives `idx` (a resample, or every life once): each the mean of its two ways round. */
export function statsOn(Ws, idx) {
    const one = (w) => { const s = [new Float64Array(7), new Float64Array(7)];   // per half: n, then KEYS
        for (let t = 0; t < idx.length; t++) { const i = idx[t], h = s[w.high[i]]; h[0]++; for (let q = 0; q < KEYS.length; q++) h[q + 1] += w[KEYS[q]][i]; }
        const half = (h) => Object.fromEntries([["n", h[0]], ...KEYS.map((q, x) => [q, h[x + 1] / h[0]])]);
        const lo = half(s[0]), hi = half(s[1]); return { lo, hi, t1: lo.e100, t2: hi.e100 }; };
    const a = one(Ws[0]), b = one(Ws[1]), avg = (f) => (f(a) + f(b)) / 2, side = (k) => Object.fromEntries(KEYS.map((q) => [q, avg((x) => x[k][q])]));
    return { t1: avg((x) => x.t1), t2: avg((x) => x.t2), lo: side("lo"), hi: side("hi"), ways: [a, b] };
}
const ALL_IDX = Uint32Array.from({ length: N_LIVES }, (_, i) => i);
/** B resamples of the set's lives from rng, one per resample for every statistic; the percentile 99% interval of each (the 500th and 99,501st of 100,000). */
export function bootSet(Ws, rng, b = B) {
    const t1 = new Float64Array(b), t2 = new Float64Array(b), idx = new Uint32Array(N_LIVES);
    for (let r = 0; r < b; r++) { for (let i = 0; i < N_LIVES; i++) idx[i] = Math.floor(rng() * N_LIVES); const s = statsOn(Ws, idx); t1[r] = s.t1; t2[r] = s.t2; }
    const ci = (v) => { v.sort(); const lo = Math.round(0.005 * b) - 1, hi = Math.round(0.995 * b); return { lo: v[Math.max(0, lo)], hi: v[Math.min(b - 1, hi)] }; };
    return { t1: ci(t1), t2: ci(t2) };
}
/** A set's two calls: c1, T1 AHEAD (0) or not (1); c2, T2 BEHIND (0) or not (1). */
export function setWord(s) { return { c1: s.ci.t1.lo > 0 ? 0 : 1, c2: s.ci.t2.hi < 0 ? 0 : 1 }; }
/** The pair's word (an index of WORDS) from its two sets' calls; the two-sets rule. */
export function wordOf(sets) {
    if (sets.length !== 2) return 3;
    const c = sets.map(setWord), t1Both = c.every((x) => x.c1 === 0);
    if (t1Both && c.every((x) => x.c2 === 0)) return 0;
    if (t1Both && c.every((x) => x.c2 === 1)) return 1;
    if (c.every((x) => x.c1 === 1)) return 2;
    return 3;
}
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, auditFile) {
    const checks = checkRecords(lines, ALL, auditFile), out = { checks, sets: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED);
    const sets = [1, 2].map((k) => {
        const Ws = ways(lines, k), point = statsOn(Ws, ALL_IDX), ci = bootSet(Ws, rng);
        const u = lines.filter((r) => r.kind === "fly" && r.set === k), t = M.tTest(Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + r.corr[l] - r.own[l], 0) / u.length));
        return { set: k, name: setName(k), ...point, ci, gainMean: t.mean, gainT: t.t, gainP: t.p, units: Ws[0].units, ...setWord({ ci }) };
    });
    return { ...out, sets, word: wordOf(sets) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), iv = (c) => `[${f(c.lo)}, ${f(c.hi)}]`, e = (x) => x.toExponential(3);
    const h = (x) => `gain ${f(x.gain)}, E50 ${f(x.e50)}, E100 ${f(x.e100)}, E200 ${f(x.e200)}, E100 over the gain ${(x.e100 / x.gain).toFixed(3)}, closest tick own ${x.closeO.toFixed(1)} corrected ${x.closeC.toFixed(1)}`;
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the audit's file as committed and the files the flights rest on passing their rounds' checks; 48 flies on both sets once each, their committed weights, every life's home, three distances and closest tick both ways; the tie lives the audit's committed homes to the bit; HOMEP draw 1 the same twice");
    for (const s of R.sets) {
        out.push(`  ${s.name}: T1 the LOW half's E100 ${f(s.t1)} 99% ${iv(s.ci.t1)} ${["AHEAD", "not ahead"][s.c1]}; T2 the HIGH half's E100 ${f(s.t2)} 99% ${iv(s.ci.t2)} ${["BEHIND", "not behind"][s.c2]}`);
        out.push(`      described: LOW ${h(s.lo)}`);
        out.push(`      described: HIGH ${h(s.hi)}`);
        out.push(`      described: mean gain ${f(s.gainMean)} (t ${s.gainT.toFixed(2)}, p ${e(s.gainP)})`);
    }
    out.push(`-> ${WORDS[R.word]}`);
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
