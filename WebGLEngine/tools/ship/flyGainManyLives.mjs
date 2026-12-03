// WebGLEngine/tools/ship/flyGainManyLives.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED TALLY'S GAIN ON MANY LIVES, AS ARITHMETIC (registered in brain/FLY_GAIN_MANY_LIVES_WIP.md before this file existed). C26 (the 48 committed flies: the corrected tally,
// g 2 tau 175, less the fly's own, 26-type scene) and C2 (the 12 tally-trained draws: HOMEC corrected less HOMET with its own tally) flown a life at a time on two fresh sets of 1,200
// lives, exactly as the life-unit audit flew them (its flyOne's held ways and its trainedOne). On each set each life's mean difference over the units; the life-unit mean round's rule
// (Student's t and a percentile 99% bootstrap, both); a reading HOLDS ON MANY LIVES if BETTER on both sets. The command is tools/ship/takeFlyGainManyLives.mjs.
//
//   SET_1, SET_2, SEED, RESULTS, SETS, WORDS, AUDIT_SHA256
//   flySet(arm, s, k, F)     { kind: "fly", arm, s, set: k, weightsHash, corr, own, tie? }     on set k (1 or 2); on set 1 also the tie: the first 3 of fly-tally-correct's HELD
//   drawSet(s, k, F)         { kind: "tdraw", s, set: k, weightsHash, hometHash, corr, own, tie? }   likewise; the tie on the first 3 of fly-tally-trained's HELD-A
//   checkRecords(lines, ALL, auditFile)   [] when every unit is there once, as committed, every home in [0, 1], the ties the audit's committed homes, the second flight the same
//   lifeMeans(lines, name, k), reading(lines, ALL, auditFile), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as TT from "./flyTallyTrained.mjs";

export const SET_1 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 200000001 + 7919 * k)), SET_2 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 210000001 + 7919 * k));
export const SEED = 20261202, RESULTS = "brain/flyGainManyLivesRound.jsonl", AUDIT_SHA256 = M.AUDIT_SHA256, RECHECK = 50, TIE = 3;
export const SETS = Object.freeze({ 1: SET_1, 2: SET_2 });
/** The order of the bootstrap's one stream. */
export const ORDER = Object.freeze([["C26", 1], ["C26", 2], ["C2", 1], ["C2", 2]].map(Object.freeze));
export const WORDS = Object.freeze(["HOLDS ON MANY LIVES", "WORSE ON MANY LIVES", "CANNOT BE TOLD ON MANY LIVES"]);
export const ARMS = A.ARMS, SEEDS = A.SEEDS, DRAWS = TT.SEEDS;
export const fileOf = M.fileOf;

/** The sign test over lives, voxelHome's convention (n counts the ties; p = 2 P(Bin(n, 1/2) >= max(above, below)), at most 1), its tail summed in logs. voxelHome.signTest builds
 *  C(n, i) and 2^n as doubles and gives NaN past about 1,020 values (C(1200, 600) is near 1e359): found on this round's one reading, where the registration describes the sign test
 *  and reads no word from it. The gate holds this one to voxelHome's on 200 values and to an exact BigInt sum on 1,200. */
export function signTest(values, ref) {
    if (!Array.isArray(values) || values.length < 1 || !values.every(Number.isFinite) || !Number.isFinite(ref)) throw new Error("flyGainManyLives.signTest: finite values against a finite reference");
    const n = values.length, above = values.filter((v) => v > ref).length, below = values.filter((v) => v < ref).length, k = Math.max(above, below), L = [];
    let lc = 0; for (let i = 0; i <= n; i++) { if (i >= k) L.push(lc - n * Math.LN2); lc += Math.log(n - i) - Math.log(i + 1); }
    const top = Math.max(...L), tail = Math.exp(top) * L.reduce((a, x) => a + Math.exp(x - top), 0);
    return { n, above, below, ties: n - above - below, p: Math.min(1, 2 * tail) };
}

/** One committed fly on set k, its held ways as the audit flew them; on set 1 also on the tie lives. */
export function flySet(arm, s, k, F, lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null) {
    const r = A.flyOne(arm, s, F, { audit: [], held: lives, fresh: [] }), out = { kind: "fly", arm, s, set: k, weightsHash: r.weightsHash, corr: r.held.corrType, own: r.held.ownType };
    if (tie) { const t = A.flyOne(arm, s, F, { audit: [], held: tie, fresh: [] }); out.tie = { corr: t.held.corrType, own: t.held.ownType }; }
    return out;
}
/** One tally-trained draw on set k, as the audit flew it; on set 1 also on the tie lives. */
export function drawSet(s, k, F, lives = SETS[k], tie = k === 1 ? TT.HELD_A.slice(0, TIE) : null) {
    const r = A.trainedOne(s, F, tie ? { A: lives, B: tie } : { A: lives, B: [] }), out = { kind: "tdraw", s, set: k, weightsHash: r.weightsHash, hometHash: r.hometHash, corr: r.A.cCorr, own: r.A.tOwn };
    if (tie) out.tie = { corr: r.B.cCorr, own: r.B.tOwn };
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1), J = JSON.stringify;
const tdOf = (F, s) => F.tallyTrained.lines.find((r) => r && r.kind === "draw" && r.s === s) || null, htOf = (F, s) => F.scene.lines.find((r) => r && r.kind === "draw" && r.s === s) || null;
/** See the header. ALL is the audit library's loadFiles; auditFile { sha256, lines } its committed results file. */
export function checkRecords(lines, ALL, auditFile) {
    if (!auditFile || auditFile.sha256 !== AUDIT_SHA256) return [`the audit's results file is not the one committed (sha256 ${AUDIT_SHA256.slice(0, 16)}...)`];
    const pre = A.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m));
    if (pre.length) return [`a committed file the flights rest on does not pass: ${pre[0]}`];
    const bad = [], F = A.flightF(ALL), kinds = (k) => lines.filter((r) => r && r.kind === k), aud = auditFile.lines;
    const fl = kinds("fly"), td = kinds("tdraw"), count = (v, f) => v.filter(f).length;
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = count(fl, (r) => r.arm === arm && r.s === s && r.set === k); if (c !== 1) bad.push(`${arm} draw ${s} on set ${k} is there ${c} times (once is registered)`); }
    for (const s of DRAWS) for (const k of [1, 2]) { const c = count(td, (r) => r.s === s && r.set === k); if (c !== 1) bad.push(`tally-trained draw ${s} on set ${k} is there ${c} times (once is registered)`); }
    for (const r of fl) {
        const id = `${r.arm} draw ${r.s} on set ${r.set}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.corr, 1200) || !okArr(r.own, 1200)) bad.push(`${id} does not hold a home in [0, 1] for every life in both ways`);
        if (r.set === 1) { const a = aud.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.held.corrType.slice(0, TIE)) || J(r.tie.own) !== J(a.held.ownType.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only set 1 does`);
    }
    for (const r of td) {
        const id = `tally-trained draw ${r.s} on set ${r.set}`, w = tdOf(F, r.s), h = htOf(F, r.s);
        if (!w || !h || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered draw`); continue; }
        if (r.weightsHash !== w.weightsHash || r.hometHash !== h.weightsHash) bad.push(`${id} is not its committed HOMEC and HOMET`);
        if (!okArr(r.corr, 1200) || !okArr(r.own, 1200)) bad.push(`${id} does not hold a home in [0, 1] for every life in both ways`);
        if (r.set === 1) { const a = aud.find((x) => x.kind === "tdraw" && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.A.cCorr.slice(0, TIE)) || J(r.tie.own) !== J(a.A.tOwn.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only set 1 does`);
    }
    const re = kinds("recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].corr) !== J(first.corr.slice(0, RECHECK)) || J(re[0].own) !== J(first.own.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on set 1's first ${RECHECK} lives is not there once with the same homes`);
    return bad;
}
/** Each life's mean difference (corrected less own) over the reading's units on set k. */
export function lifeMeans(lines, name, k) {
    const u = lines.filter((r) => r && r.kind === (name === "C26" ? "fly" : "tdraw") && r.set === k), n = SETS[k].length;
    return Array.from({ length: n }, (_, l) => u.reduce((s, r) => s + r.corr[l] - r.own[l], 0) / u.length);
}
/** See the header. A failed check leaves every reading null. */
export function reading(lines, ALL, auditFile) {
    const checks = checkRecords(lines, ALL, auditFile), out = { checks, readings: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), sets = ORDER.map(([name, k]) => { const d = lifeMeans(lines, name, k), t = M.tTest(d), b = M.bootstrap(d, rng), x = M.describe(d), sg = signTest(d, 0);
        return { name, set: k, ...t, ...b, median: x.median, sign: sg, ...M.wordOf({ ...t, ...b }) }; });
    const audMean = { C26: A.lifeMeans(auditFile.lines, A.READINGS.find((r) => r.name === "C26")), C2: A.lifeMeans(auditFile.lines, A.READINGS.find((r) => r.name === "C2"), "A") };
    const readings = ["C26", "C2"].map((name) => { const ss = sets.filter((s) => s.name === name), w = ss.every((s) => s.word === 0) ? 0 : ss.every((s) => s.word === 1) ? 1 : 2;
        return { name, sets: ss, word: w, auditMean: audMean[name].reduce((a, b) => a + b, 0) / audMean[name].length }; });
    return { ...out, readings };
}
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), dir = (i) => ["BETTER", "WORSE", "CANNOT"][i];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: every committed file as committed and passing its round's checks; 48 flies and 12 draws on both sets once each, their committed weights, a home in [0, 1] for every life; the tie lives the audit's committed homes to the bit; HOMEP draw 1 the same twice");
    for (const r of R.readings) {
        out.push("", `${r.name} (the audit's 200-life mean ${f(r.auditMean)})`);
        for (const s of r.sets) out.push(`  set ${s.set}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${dir(s.wt)} | 99% [${f(s.lo)}, ${f(s.hi)}] ${dir(s.wb)}; median ${f(s.median)}, sign ${s.sign.above}/${s.sign.below}/${s.sign.ties} p ${e(s.sign.p)}: ${dir(s.word)}`);
        out.push(`  -> ${WORDS[r.word]}`);
    }
    return out;
}
/** run [--jobs N] | read | job ARM S K | tjob S K | recheck */
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "recheck" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    if (cmd === "tjob" && rest.length === 2 && DRAWS.includes(n(rest[0])) && [1, 2].includes(n(rest[1]))) return { cmd, s: n(rest[0]), k: n(rest[1]) };
    return null;
}
