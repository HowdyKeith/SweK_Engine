// WebGLEngine/tools/ship/flyGainSetOffMixed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SET-OFF ROUND'S S2 AGAIN, ON MIXED LIVES (registered in brain/FLY_GAIN_SET_OFF_MIXED_WIP.md before this file existed). The set-off round's 48 flies, OWN (splitTally (0, 0)) and AFTER ((0, 2)),
// tau 175, on M1 and M2 -- mixedLives(800000000, 1200) and mixedLives(810000000, 1200). S2M = AFTER less OWN, a life's mean over the 48, the set-off round's rule on each set. On M1 also the tie: J1's first
// 3 lives OWN and AFTER, the set-off round's committed homes to the bit. The command is tools/ship/takeFlyGainSetOffMixed.mjs.
//
//   SO, SO_SHA256, M1, M2, SETS, N_LIVES, RESULTS, SEED, TAU, TIE, RECHECK, WORDS, ARMS, SEEDS
//   flyOne(arm, s, k, F, lives, tie)   { kind: "fly", arm, s, set, weightsHash, own, after, tie? }
//   checkRecords(lines, ALL, soFile), reading(lines, ALL, soFile), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { SplitTally } from "../../brain/rl/splitTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { SO };
export const SO_SHA256 = "11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5", N_LIVES = 1200, RESULTS = "brain/flyGainSetOffMixedRound.jsonl", SEED = 20261208, TAU = SO.TAU, TIE = 3, RECHECK = 50;
export const M1 = mixedLives(800000000, N_LIVES), M2 = mixedLives(810000000, N_LIVES), SETS = Object.freeze({ 1: M1, 2: M2 });
export const { ARMS, SEEDS } = SO, GA = Object.freeze({ own: 0, after: 2 });   // g after the turn; g before it is 0 both ways
export const WORDS = Object.freeze({ S2M: Object.freeze(["ON MIXED LIVES, CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN", "ON MIXED LIVES, CORRECTING ONLY AFTER THE TURN FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]) });
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `M${k}`;

/** One fly on a set's lives (or those given); on M1 the tie (J1's first TIE lives) OWN and AFTER. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 1 ? SO.J1.slice(0, TIE) : null) {
    const c = N.committedOf(arm, s, F), mk = (gA) => new SplitTally(T.flyOf("HOMEP", s, c.weights), 0, gA, TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    const homes = (Ls, way) => Ls.map((L) => SO.lifeOf(mk(GA[way]), L).home);   // one path for the round's lives and the tie, so the tie checks the flight the round flies
    out.own = homes(lives, "own"); out.after = homes(lives, "after");
    if (tie) out.tie = { own: homes(tie, "own"), after: homes(tie, "after") };
    return out;
}
const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. soFile { sha256, lines } is the set-off round's committed file. */
export function checkRecords(lines, ALL, soFile) {
    if (!soFile || soFile.sha256 !== SO_SHA256) return [`the set-off round's results file is not the one committed (sha256 ${SO_SHA256.slice(0, 16)}...)`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.own, N_LIVES) || !okArr(r.after, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life both ways`);
        if (r.set === 1) { const so = soFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1);
            if (!r.tie || !so || J(r.tie.own) !== J(so.own.slice(0, TIE)) || J(r.tie.after) !== J(so.after.slice(0, TIE))) bad.push(`${id}: its tie lives are not the set-off round's committed OWN and AFTER homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only M1 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].own) !== J(first.own.slice(0, RECHECK)) || J(re[0].after) !== J(first.after.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on M1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const means = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, soFile) {
    const checks = checkRecords(lines, ALL, soFile);
    if (checks.length) return { checks, S2M: null };
    const rng = M.mulberry32(SEED), d = [1, 2].map((k) => means(lines, k, (r, l) => r.after[l] - r.own[l])), S2M = d.map((x) => one(x, rng));
    const halves = [1, 2].map((k, i) => { const own = means(lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], hi = own.map((o) => o >= cut);
        const m = (want) => meanOf(d[i].filter((_, l) => hi[l] === want)); return { lo: m(false), hi: m(true), n: hi.filter(Boolean).length }; });
    return { checks, S2M, s2m: SO.pairWord(S2M[0], S2M[1]), halves };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the set-off round's file as committed; 48 flies on both mixed sets once each, their committed weights, a home for every life both ways; the tie lives the set-off round's OWN and AFTER homes to the bit; HOMEP draw 1 the same twice");
    R.S2M.forEach((s, i) => out.push(`  S2M AFTER less OWN on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.halves.forEach((h, i) => out.push(`      described ${setName(i + 1)}: AFTER less OWN, LOW half ${f(h.lo)}, HIGH half (${h.n}) ${f(h.hi)}`));
    out.push(`-> S2M: ${WORDS.S2M[R.s2m]}`);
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
