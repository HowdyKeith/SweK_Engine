// WebGLEngine/tools/ship/flyTallyGated.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A TALLY THAT KEEPS BOTH AND FALLS BACK TO THE FLY'S OWN WHEN THEY DISAGREE, AS ARITHMETIC (registered in brain/FLY_TALLY_GATED_WIP.md before this file existed). C26's 48 committed
// flies in the 26-type scene with brain/rl/gatedTally.mjs's tally (the corrected tally at g 2, tau 175, which at the turn for home falls back to the own vector when the two differ in
// direction by more than D). DEV (200 lives) chooses ONE D of GRID by the 48-fly mean home, a tie to the larger D; if it chooses pi the round ends. HELD (H1 and H2, 1,200 lives each)
// is flown once at that D, three ways a life at a time: own, corrected, gated. K1 = gated less corrected, K2 = gated less own, a life's difference its mean over the 48; the many-lives
// round's rule on each set (Student's t and a percentile 99% bootstrap, mulberry32 seed 20261209, one stream: K1 H1, K1 H2, K2 H1, K2 H2). The command is tools/ship/takeFlyTallyGated.mjs.
//
//   DEV, H1, H2, SETS, SCOPING, GRID, G, TAU, SEED, DEV_RESULTS, RESULTS, RECHECK, WORDS, ARMS, SEEDS, fileOf
//   lifeHome(fly, seed)                 one life's home in the 26-type scene
//   devOne(arm, s, F)                   { kind: "dev", arm, s, weightsHash, means: [one per GRID], switched: [one share per GRID] }
//   choose(devLines)                    { D, means }
//   heldOne(arm, s, k, F, D)            { kind: "fly", arm, s, set: k, D, weightsHash, own, corr, gated, switched }
//   checkDev(devLines, ALL), checkRecords(lines, devLines, ALL), reading(lines, devLines, ALL), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as PG from "./flyGainManyLives.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HomingFly } from "../../brain/rl/homingFly.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { GatedTally } from "../../brain/rl/gatedTally.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

const block = (n, a) => Object.freeze(Array.from({ length: n }, (_, k) => a + 7919 * k));
export const DEV = block(200, 420000001), H1 = block(1200, 430000001), H2 = block(1200, 440000001), SCOPING = block(150, 410000001);
export const SETS = Object.freeze({ 1: H1, 2: H2 }), GRID = Object.freeze([0.3, 0.45, 0.6, 0.8, 1.1, Math.PI]), G = 2, TAU = 175, SEED = 20261209, RECHECK = 50;
export const DEV_RESULTS = "brain/flyTallyGatedDev.jsonl", RESULTS = "brain/flyTallyGatedRound.jsonl";
export const WORDS = Object.freeze({
    K1: Object.freeze(["THE GATE IMPROVES ON THE CORRECTION", "THE GATE COSTS", "CANNOT BE TOLD"]),
    K2: Object.freeze(["THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN", "THE GATED TALLY FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]),
    NOTHING: "THE GATE FINDS NOTHING ON DEV",
});
export const ARMS = PG.ARMS, SEEDS = PG.SEEDS, fileOf = M.fileOf;
const J = JSON.stringify, N_LIVES = 1200, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `H${k}`;

/** One life's home in the 26-type scene of a homing fly made fresh. */
export function lifeHome(fly, seed) { const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return env.score(); }
const innerOf = (arm, s, F) => { const c = N.committedOf(arm, s, F); return { c, inner: () => T.flyOf("HOMEP", s, c.weights) }; };
/** See the header: one fly's gated home on DEV at every setting of GRID, and the share of its lives switched to the own. */
export function devOne(arm, s, F, lives = DEV) {
    const { c, inner } = innerOf(arm, s, F), means = [], switched = [];
    for (const D of GRID) { let h = 0, sw = 0; for (const L of lives) { const g = new GatedTally(inner(), G, TAU, D); h += lifeHome(g, L); sw += g.useOwn ? 1 : 0; } means.push(h / lives.length); switched.push(sw / lives.length); }
    return { kind: "dev", arm, s, weightsHash: c.weightsHash, means, switched };
}
/** See the header: the D whose 48-fly mean is highest; GRID runs upward, so a tie goes to the larger D. */
export function choose(devLines) {
    const devs = devLines.filter((r) => r && r.kind === "dev"), means = GRID.map((_, i) => meanOf(devs.map((r) => r.means[i])));
    let best = 0; for (let i = 1; i < GRID.length; i++) if (means[i] >= means[best]) best = i;
    return { D: GRID[best], means };
}
/** See the header: one fly on H1 (k 1) or H2 (k 2) at D, three ways a life at a time. */
export function heldOne(arm, s, k, F, D, lives = SETS[k]) {
    const { c, inner } = innerOf(arm, s, F), own = [], corr = [], gated = [], switched = [];
    for (const L of lives) { own.push(lifeHome(new HomingFly(inner()), L)); corr.push(lifeHome(new CorrectingTally(inner(), G, TAU), L)); const g = new GatedTally(inner(), G, TAU, D); gated.push(lifeHome(g, L)); switched.push(g.useOwn ? 1 : 0); }
    return { kind: "fly", arm, s, set: k, D, weightsHash: c.weightsHash, own, corr, gated, switched };
}

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
const preCheck = (ALL) => { const pre = A.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m)); return pre.length ? [`a committed file the flights rest on does not pass: ${pre[0]}`] : []; };
/** DEV's records: every fly once, its committed weights, a mean home and a share in [0, 1] for every setting. */
export function checkDev(devLines, ALL) {
    const pre = preCheck(ALL); if (pre.length) return pre;
    const bad = [], F = A.flightF(ALL), dv = devLines.filter((r) => r && r.kind === "dev");
    for (const arm of ARMS) for (const s of SEEDS) { const c = dv.filter((r) => r.arm === arm && r.s === s).length; if (c !== 1) bad.push(`${arm} draw ${s} on DEV is there ${c} times (once is registered)`); }
    for (const r of devLines) {
        if (!r || r.kind !== "dev") { bad.push("a DEV record of no registered kind"); continue; }
        let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c) { bad.push(`${r.arm} draw ${r.s} on DEV is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${r.arm} draw ${r.s} on DEV is not its arm's committed weights`);
        if (!okArr(r.means, GRID.length) || !okArr(r.switched, GRID.length)) bad.push(`${r.arm} draw ${r.s} on DEV does not hold a mean home and a share for every setting`);
    }
    return bad;
}
/** HELD's records, against DEV's choice. */
export function checkRecords(lines, devLines, ALL) {
    const devBad = checkDev(devLines, ALL); if (devBad.length) return [`DEV does not pass: ${devBad[0]}`];
    const D = choose(devLines).D; if (D === Math.PI) return [`DEV chose pi: ${WORDS.NOTHING}, and HELD is not flown`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`;
        if (r.D !== D) bad.push(`${id} is not flown at DEV's D (${D})`);
        if (r.kind === "recheck") continue;
        let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.own, N_LIVES) || !okArr(r.corr, N_LIVES) || !okArr(r.gated, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life all three ways`);
        if (!Array.isArray(r.switched) || r.switched.length !== N_LIVES || !r.switched.every((x) => x === 0 || x === 1)) bad.push(`${id} does not hold a switch for every life`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !["own", "corr", "gated", "switched"].every((q) => J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on H1's first ${RECHECK} lives is not there once the same`);
    return bad;
}

/** A life's difference on set k: its mean over the 48 flies of f(record, life). */
export function lifeMeans(lines, k, f) { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); }
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
/** The pair's word: a set's word on both sets, else CANNOT BE TOLD (2). */
export function pairWord(a, b) { return a.word === b.word && a.word !== 2 ? a.word : 2; }
/** See the header. A failed check leaves the reading null. */
export function reading(lines, devLines, ALL) {
    const checks = checkRecords(lines, devLines, ALL), out = { checks, D: null, K1: null, K2: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), ch = choose(devLines);
    const K1 = [1, 2].map((k) => one(lifeMeans(lines, k, (r, l) => r.gated[l] - r.corr[l]), rng)), K2 = [1, 2].map((k) => one(lifeMeans(lines, k, (r, l) => r.gated[l] - r.own[l]), rng));
    const desc = [1, 2].map((k) => {
        const own = lifeMeans(lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], hi = own.map((o) => o >= cut);
        const gC = lifeMeans(lines, k, (r, l) => r.corr[l] - r.own[l]), gG = lifeMeans(lines, k, (r, l) => r.gated[l] - r.own[l]);
        const lossC = lifeMeans(lines, k, (r, l) => Math.max(0, r.own[l] - r.corr[l])), lossG = lifeMeans(lines, k, (r, l) => Math.max(0, r.own[l] - r.gated[l]));
        const half = (want) => { const I = own.map((_, i) => i).filter((i) => hi[i] === want), m = (v) => meanOf(I.map((i) => v[i])), dn = m(own);
            return { gainC: m(gC), gainG: m(gG), lossShareC: m(lossC) / dn, lossShareG: m(lossG) / dn }; };
        const tc = M.tTest(gC);
        return { switched: meanOf(lines.filter((r) => r.kind === "fly" && r.set === k).map((r) => meanOf(r.switched))), corrGain: tc.mean, corrT: tc.t, lo: half(false), hi: half(true) };
    });
    return { ...out, D: ch.D, devMeans: ch.means, K1, K2, k1: pairWord(K1[0], K1[1]), k2: pairWord(K2[0], K2[1]), desc };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: DEV whole and as chosen; 48 flies on both sets once each at DEV's D, their committed weights, a home in [0, 1] for every life all three ways and a switch for each; HOMEP draw 1 the same twice");
    out.push(`  DEV chose D = ${R.D} (48-fly mean home by setting: ${R.devMeans.map((m) => m.toFixed(4)).join(", ")})`);
    for (const [name, K] of [["K1 gated less corrected", R.K1], ["K2 gated less own", R.K2]]) K.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.desc.forEach((d, i) => {
        out.push(`      described ${setName(i + 1)}: switched to the own ${(100 * d.switched).toFixed(1)}% of fly-lives; corrected less own ${f(d.corrGain)} (t ${d.corrT.toFixed(2)})`);
        out.push(`      described ${setName(i + 1)}: LOW gain corrected ${f(d.lo.gainC)}, gated ${f(d.lo.gainG)}, loss share ${d.lo.lossShareC.toFixed(4)} / ${d.lo.lossShareG.toFixed(4)}; HIGH gain corrected ${f(d.hi.gainC)}, gated ${f(d.hi.gainG)}, loss share ${d.hi.lossShareC.toFixed(4)} / ${d.hi.lossShareG.toFixed(4)}`);
    });
    out.push(`-> K1: ${WORDS.K1[R.k1]}`);
    out.push(`-> K2: ${WORDS.K2[R.k2]}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "recheck") && rest.length === 0) return { cmd };
    if ((cmd === "dev" || cmd === "held") && rest.length === 0) return { cmd, jobs: 4 };
    if ((cmd === "dev" || cmd === "held") && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "devjob" && rest.length === 2 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    if (cmd === "job" && rest.length === 3 && ARMS.includes(rest[0]) && SEEDS.includes(n(rest[1])) && [1, 2].includes(n(rest[2]))) return { cmd, arm: rest[0], s: n(rest[1]), k: n(rest[2]) };
    return null;
}
