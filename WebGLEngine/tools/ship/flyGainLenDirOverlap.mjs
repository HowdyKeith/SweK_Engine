// WebGLEngine/tools/ship/flyGainLenDirOverlap.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// DO THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE (registered in brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md before this file existed). The set-off round's 48 flies on all 1,200 lives
// of two fresh mixed sets, K7 = mixedLives(830000000, 1200) and K8 = mixedLives(840000000, 1200), each life flown four ways with brain/rl/turnTally.mjs as the short-tally round flies them:
// OWN, BEFORE, LEN and DIR. A life's overlap X = (LEN - OWN) + (DIR - OWN) - (BEFORE - OWN), its mean over the 48; its signed overlap S = X on a LOW life, -X on a HIGH life (the cut at the
// median of the set's OWN life means, a tie HIGH). On each set the many-lives rule (Student's t and a 99% percentile bootstrap, 100,000 resamples, mulberry32 seed 20261217, one stream K7 then
// K8); a word needs both sets. The tie: K1's first 3 lives all four ways, to the bit against the set-off mixed round's OWN and BEFORE and the short-tally mixed round's LEN and DIR. The command
// is tools/ship/takeFlyGainLenDirOverlap.mjs; the gate tools/ship/flyGainLenDirOverlap-selfcheck.mjs.
//
//   BASES, K7, K8, SETS, N_LIVES, RESULTS, SEED, TIE, RECHECK, WAYS, WORDS, ARMS, SEEDS, SOM_SHA256, STM_SHA256
//   flyOne(arm, s, k, F, lives?, tie?)   one fly on a set's lives four ways (on K7 with the tie)
//   checkRecords(lines, ALL, somFile, stmFile), reading(lines, ALL, somFile, stmFile), readingLines(R), signedOf(x, lo), parseArgs(argv), fileOf(bytes)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as SOM from "./flyGainSetOffMixed.mjs";
import * as ST from "./flyGainShortTally.mjs";
import * as STM from "./flyGainShortTallyMixed.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export const BASES = Object.freeze({ 7: 830000000, 8: 840000000 });
export const K7 = mixedLives(BASES[7], 1200), K8 = mixedLives(BASES[8], 1200), SETS = Object.freeze({ 7: K7, 8: K8 });
export const N_LIVES = 1200, RESULTS = "brain/flyGainLenDirOverlapRound.jsonl", SEED = 20261217, TIE = 3, RECHECK = 50;
export const WAYS = Object.freeze(["OWN", "BEFORE", "LEN", "DIR"]), KEYS = Object.freeze(["own", "before", "len", "dir"]);
export const { ARMS, SEEDS } = SO;
/** The set-off mixed round's results file (OWN and BEFORE on K1) and the short-tally mixed round's (LEN and DIR on K1), as committed. */
export const SOM_SHA256 = STM.SOM_SHA256, STM_SHA256 = "9f5daa34d9b464e5bce6a78713e86e5a15a830611dec18db2eed5fd0888c5691";
export const WORDS = Object.freeze(["THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE", "THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE WHOLE", "THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE"]);
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `K${k}`;

/** One fly on a set's lives four ways; on K7 the tie, K1's first TIE lives four ways. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 7 ? SOM.K1.slice(0, TIE) : null) {
    if (![7, 8].includes(k)) throw new Error(`flyGainLenDirOverlap.flyOne: the set is 7 or 8, got ${k}`);
    const c = N.committedOf(arm, s, F), mk = (how) => new TurnTally(T.flyOf("HOMEP", s, c.weights), how, ST.G, ST.TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    WAYS.forEach((w, i) => { out[KEYS[i]] = lives.map((L) => ST.lifeOf(mk(w), L)); });
    if (tie) out.tie = Object.fromEntries(WAYS.map((w, i) => [KEYS[i], tie.map((L) => ST.lifeOf(mk(w), L))]));
    return out;
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. somFile and stmFile { sha256, lines } are the two committed files the tie is held to. */
export function checkRecords(lines, ALL, somFile, stmFile) {
    if (!somFile || somFile.sha256 !== SOM_SHA256) return [`the set-off mixed round's results file is not the one committed (sha256 ${SOM_SHA256.slice(0, 16)}...)`];
    if (!stmFile || stmFile.sha256 !== STM_SHA256) return [`the short-tally mixed round's results file is not the one committed (sha256 ${STM_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [7, 8]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![7, 8].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!KEYS.every((key) => okArr(r[key], N_LIVES))) bad.push(`${id} does not hold a home in [0, 1] for every life all four ways`);
        if (r.set === 7) {
            const so = somFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1), st = stmFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1);
            if (!r.tie || !so || !st || J(r.tie.own) !== J(so.own.slice(0, TIE)) || J(r.tie.before) !== J(so.before.slice(0, TIE)) || J(r.tie.len) !== J(st.len.slice(0, TIE)) || J(r.tie.dir) !== J(st.dir.slice(0, TIE)))
                bad.push(`${id}: its tie lives are not the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit (NOT THE SAME FLIGHT)`);
        } else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only K7 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 7);
    if (re.length !== 1 || !first || !KEYS.every((key) => J(re[0][key]) === J(first[key].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on K7's first ${RECHECK} lives is not there once the same`);
    return bad;
}
/** The signed overlap: X on a LOW life, -X on a HIGH life. */
export const signedOf = (x, lo) => x.map((v, i) => (lo[i] ? v : -v));
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const lifeMeans = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, somFile, stmFile) {
    const checks = checkRecords(lines, ALL, somFile, stmFile), out = { checks, Q: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED);
    const per = [7, 8].map((k) => {
        const own = lifeMeans(lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], lo = own.map((o) => o < cut);
        const g = { BEFORE: lifeMeans(lines, k, (r, l) => r.before[l] - r.own[l]), LEN: lifeMeans(lines, k, (r, l) => r.len[l] - r.own[l]), DIR: lifeMeans(lines, k, (r, l) => r.dir[l] - r.own[l]) };
        const x = lifeMeans(lines, k, (r, l) => r.len[l] + r.dir[l] - r.before[l] - r.own[l]), S = signedOf(x, lo);
        const half = (want) => { const I = lo.map((v, i) => (v === want ? i : -1)).filter((i) => i >= 0); return { n: I.length, BEFORE: meanOf(I.map((i) => g.BEFORE[i])), LEN: meanOf(I.map((i) => g.LEN[i])), DIR: meanOf(I.map((i) => g.DIR[i])), X: meanOf(I.map((i) => x[i])) }; };
        return { cut, S, lo: half(true), hi: half(false) };
    });
    const Q = per.map((p) => one(p.S, rng));
    return { ...out, Q, word: SO.pairWord(Q[0], Q[1]), per: per.map(({ cut, lo, hi }) => ({ cut, lo, hi })) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["ABOVE", "BELOW", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: both committed files as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives all four ways; the tie lives the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit; HOMEP draw 1 the same twice");
    R.Q.forEach((s, i) => out.push(`  Q signed overlap on ${setName(i + 7)} (1,200 lives): mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => { for (const [nm, h] of [["LOW", p.lo], ["HIGH", p.hi]]) out.push(`      described ${setName(i + 7)} ${nm} (${h.n}): gain over OWN BEFORE ${f(h.BEFORE)}, LEN ${f(h.LEN)}, DIR ${f(h.DIR)}; LEN + DIR ${f(h.LEN + h.DIR)}; X ${f(h.X)}`); });
    out.push(`      described: the cuts (median OWN life mean) ${R.per.map((p, i) => `${setName(i + 7)} ${p.cut.toFixed(4)}`).join(", ")}`);
    out.push(`-> Q: ${WORDS[R.word]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [7, 8].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
export const fileOf = SO.fileOf;
