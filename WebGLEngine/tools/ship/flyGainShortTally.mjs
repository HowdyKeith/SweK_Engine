// WebGLEngine/tools/ship/flyGainShortTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTION ON THE WAY OUT, LENGTH OR DIRECTION (registered in brain/FLY_GAIN_SHORT_TALLY_WIP.md before this file existed). The set-off round's 48 flies on the first 600 lives of its sets J1 and
// J2, each life flown twice with brain/rl/turnTally.mjs: LEN (the own direction at the corrected length) and DIR (the corrected direction at the own length). OWN's and BEFORE's homes are the set-off
// round's committed ones. Q1 = LEN less OWN and Q2 = DIR less OWN on the LOW half (the set-off round's cut), a life's mean over the 48, the many-lives rule on each set. The command is
// tools/ship/takeFlyGainShortTally.mjs.
//
//   SO, SO_SHA256, N_LIVES, RESULTS, SEED, G, TAU, TIE, RECHECK, WORDS, ARMS, SEEDS, J1, J2, SETS
//   lifeOf(fly, seed)                 a whole life's home in the 26-type scene
//   flyOne(arm, s, k, F, lives, tie)  { kind: "fly", arm, s, set, weightsHash, len, dir, tie? }
//   checkRecords(lines, ALL, soFile), reading(lines, ALL, soFile), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export { SO };
export const SO_SHA256 = "11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5", N_LIVES = 600, RESULTS = "brain/flyGainShortTallyRound.jsonl", SEED = 20261206, G = 2, TAU = SO.TAU, TIE = 3, RECHECK = 50;
export const { ARMS, SEEDS } = SO;
export const J1 = Object.freeze(SO.J1.slice(0, N_LIVES)), J2 = Object.freeze(SO.J2.slice(0, N_LIVES)), SETS = Object.freeze({ 1: J1, 2: J2 });
export const WORDS = Object.freeze({
    Q1: Object.freeze(["ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S OWN", "ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]),
    Q2: Object.freeze(["ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE FLY'S OWN", "ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `J${k}`;

/** A whole life of a homing fly made fresh, in the 26-type scene: its home. */
export function lifeOf(fly, seed) { const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); }
/** One fly on a set's lives (or those given); on J1 the tie: the first TIE lives as OWN and as BEFORE. */
export function flyOne(arm, s, k, F, lives = SETS[k], tie = k === 1 ? J1.slice(0, TIE) : null) {
    const c = N.committedOf(arm, s, F), mk = (how) => new TurnTally(T.flyOf("HOMEP", s, c.weights), how, G, TAU), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    out.len = lives.map((L) => lifeOf(mk("LEN"), L)); out.dir = lives.map((L) => lifeOf(mk("DIR"), L));
    if (tie) out.tie = { own: tie.map((L) => lifeOf(mk("OWN"), L)), before: tie.map((L) => lifeOf(mk("BEFORE"), L)) };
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
        if (!okArr(r.len, N_LIVES) || !okArr(r.dir, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life both ways`);
        if (r.set === 1) { const so = soFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s && x.set === 1);
            if (!r.tie || !so || J(r.tie.own) !== J(so.own.slice(0, TIE)) || J(r.tie.before) !== J(so.before.slice(0, TIE))) bad.push(`${id}: its tie lives are not the set-off round's committed OWN and BEFORE homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only J1 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].len) !== J(first.len.slice(0, RECHECK)) || J(re[0].dir) !== J(first.dir.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on J1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
/** A life's mean over the 48 flies of f(record, life), the first N_LIVES lives of set k. */
const means = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, soFile) {
    const checks = checkRecords(lines, ALL, soFile), out = { checks, Q1: null, Q2: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), soOf = (arm, s, k) => soFile.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s && x.set === k);
    const per = [1, 2].map((k) => {
        const all = SO.lifeMeans(soFile.lines, k, (r, l) => r.own[l]), cut = [...all].sort((a, b) => a - b)[600], lo = all.slice(0, N_LIVES).map((o) => o < cut);
        const g = { LEN: means(lines, k, (r, l) => r.len[l] - soOf(r.arm, r.s, k).own[l]), DIR: means(lines, k, (r, l) => r.dir[l] - soOf(r.arm, r.s, k).own[l]), BEFORE: means(lines, k, (r, l) => soOf(r.arm, r.s, k).before[l] - soOf(r.arm, r.s, k).own[l]) };
        const half = (want) => { const I = lo.map((x, i) => (x === want ? i : -1)).filter((i) => i >= 0); return { n: I.length, d: Object.fromEntries(Object.entries(g).map(([w, v]) => [w, I.map((i) => v[i])])) }; };
        const L = half(true), H = half(false);
        return { cut, lo: L, hi: H, gain: { lo: Object.fromEntries(Object.entries(L.d).map(([w, v]) => [w, meanOf(v)])), hi: Object.fromEntries(Object.entries(H.d).map(([w, v]) => [w, meanOf(v)])) } };
    });
    const Q1 = per.map((p) => one(p.lo.d.LEN, rng)), Q2 = per.map((p) => one(p.lo.d.DIR, rng));
    return { ...out, Q1, Q2, q1: SO.pairWord(Q1[0], Q1[1]), q2: SO.pairWord(Q2[0], Q2[1]), per: per.map((p) => ({ cut: p.cut, nLo: p.lo.n, nHi: p.hi.n, gain: p.gain })) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the set-off round's file as committed; 48 flies on both sets once each, their committed weights, a home for every life both ways; the tie lives the set-off round's OWN and BEFORE homes to the bit; HOMEP draw 1 the same twice");
    for (const [name, S] of [["Q1 LOW half, LEN less OWN", R.Q1], ["Q2 LOW half, DIR less OWN", R.Q2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => { for (const [nm, h, n] of [["LOW", p.gain.lo, p.nLo], ["HIGH", p.gain.hi, p.nHi]]) out.push(`      described ${setName(i + 1)} ${nm} (${n}): gain over OWN BEFORE ${f(h.BEFORE)}, LEN ${f(h.LEN)}, DIR ${f(h.DIR)}; LEN + DIR ${f(h.LEN + h.DIR)}`); });
    out.push(`-> Q1: ${WORDS.Q1[R.q1]}`);
    out.push(`-> Q2: ${WORDS.Q2[R.q2]}`);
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
