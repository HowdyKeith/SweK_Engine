// WebGLEngine/tools/ship/flyGainDirectionGate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED DIRECTION, GATED BY THE TALLY'S LENGTH (registered in brain/FLY_GAIN_DIRECTION_GATE_WIP.md before this file existed). The set-off round's 48 flies on G1 and G2 (mixedLives(760000000, 1200)
// and mixedLives(770000000, 1200)), three ways a life: OWN (brain/rl/turnTally.mjs OWN), BEFORE (TurnTally BEFORE) and GATE (brain/rl/gatedDirTally.mjs), g 2, tau 175. D1 = GATE less BEFORE, D2 = GATE
// less OWN, a life's mean over the 48, the many-lives rule on each set. The command is tools/ship/takeFlyGainDirectionGate.mjs.
//
//   SO, G1, G2, SETS, N_LIVES, RESULTS, SEED, G, TAU, RECHECK, WORDS, ARMS, SEEDS
//   lifeOf(fly, seed)                  { home } and, for the gate, its choice
//   flyOne(arm, s, k, F, lives)        { kind: "fly", arm, s, set, weightsHash, own, before, gate, chose }
//   checkRecords(lines, ALL), reading(lines, ALL), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { GatedDirTally } from "../../brain/rl/gatedDirTally.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export { SO };
export const N_LIVES = 1200, RESULTS = "brain/flyGainDirectionGateRound.jsonl", SEED = 20261210, G = 2, TAU = 175, RECHECK = 50;
export const G1 = mixedLives(760000000, N_LIVES), G2 = mixedLives(770000000, N_LIVES), SETS = Object.freeze({ 1: G1, 2: G2 });
export const { ARMS, SEEDS } = SO;
export const WORDS = Object.freeze({
    D1: Object.freeze(["THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE CORRECTION ON THE WAY OUT", "THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME WORSE THAN THE CORRECTION ON THE WAY OUT", "CANNOT BE TOLD"]),
    D2: Object.freeze(["THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE FLY'S OWN", "THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME WORSE THAN THE FLY'S OWN", "CANNOT BE TOLD"]),
});
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, setName = (k) => `G${k}`;

/** A whole life of a homing fly made fresh, in the 26-type scene: its home (and the gate's choice, if it is the gate). */
export function lifeOf(fly, seed) { const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed), done = false; while (!done) { const r = env.step(fly.act(o)); o = r.obs; done = r.done; } return { home: env.score(), chose: fly.chose ?? null }; }
/** One fly on a set's lives (or those given): OWN, BEFORE and GATE, and the gate's choice a life (1 BEFORE, 0 LEN). */
export function flyOne(arm, s, k, F, lives = SETS[k]) {
    const c = N.committedOf(arm, s, F), inner = () => T.flyOf("HOMEP", s, c.weights), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash };
    out.own = lives.map((L) => lifeOf(new TurnTally(inner(), "OWN", G, TAU), L).home);
    out.before = lives.map((L) => lifeOf(new TurnTally(inner(), "BEFORE", G, TAU), L).home);
    const g = lives.map((L) => lifeOf(new GatedDirTally(inner(), G, TAU), L));
    out.gate = g.map((x) => x.home); out.chose = g.map((x) => (x.chose === "BEFORE" ? 1 : 0));
    return out;
}
const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header: [] when every fly is there once on each set with its committed weights, every life whole three ways with the gate's choice, the recheck the same; and where the gate chose BEFORE its
 *  home is BEFORE's. */
export function checkRecords(lines, ALL) {
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!["own", "before", "gate"].every((w) => okArr(r[w], N_LIVES))) { bad.push(`${id} does not hold a home in [0, 1] for every life all three ways`); continue; }
        if (!(Array.isArray(r.chose) && r.chose.length === N_LIVES && r.chose.every((x) => x === 0 || x === 1))) { bad.push(`${id} does not hold the gate's choice for every life`); continue; }
        if (r.chose.some((x, i) => x === 1 && r.gate[i] !== r.before[i])) bad.push(`${id}: where the gate chose the corrected direction its home is not BEFORE's (NOT THE SAME FLIGHT)`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !["own", "before", "gate", "chose"].every((q) => J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on G1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
const means = (lines, k, f) => { const u = lines.filter((r) => r && r.kind === "fly" && r.set === k); return Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + f(r, l), 0) / u.length); };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL) {
    const checks = checkRecords(lines, ALL);
    if (checks.length) return { checks, D1: null, D2: null };
    const rng = M.mulberry32(SEED), d1 = [1, 2].map((k) => means(lines, k, (r, l) => r.gate[l] - r.before[l])), d2 = [1, 2].map((k) => means(lines, k, (r, l) => r.gate[l] - r.own[l]));
    const D1 = d1.map((x) => one(x, rng)), D2 = d2.map((x) => one(x, rng));
    const per = [1, 2].map((k) => { const own = means(lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], hi = own.map((o) => o >= cut);
        const g = { BEFORE: means(lines, k, (r, l) => r.before[l] - r.own[l]), GATE: means(lines, k, (r, l) => r.gate[l] - r.own[l]) }, u = lines.filter((r) => r.kind === "fly" && r.set === k);
        const half = (want) => Object.fromEntries(Object.entries(g).map(([w, v]) => [w, meanOf(v.filter((_, l) => hi[l] === want))]));
        return { lo: half(false), hi: half(true), nHi: hi.filter(Boolean).length, chose: meanOf(u.map((r) => meanOf(r.chose))) }; });
    return { checks, D1, D2, d1: SO.pairWord(D1[0], D1[1]), d2: SO.pairWord(D2[0], D2[1]), per };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["BETTER", "WORSE", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: 48 flies on both sets once each, their committed weights, a home for every life all three ways and the gate's choice; where it chose the corrected direction its home is BEFORE's; HOMEP draw 1 the same twice");
    for (const [name, S] of [["D1 GATE less BEFORE", R.D1], ["D2 GATE less OWN", R.D2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => out.push(`      described ${setName(i + 1)}: gain over OWN, LOW half BEFORE ${f(p.lo.BEFORE)} GATE ${f(p.lo.GATE)}; HIGH half (${p.nHi}) BEFORE ${f(p.hi.BEFORE)} GATE ${f(p.hi.GATE)}; the gate gave the corrected direction on ${(100 * p.chose).toFixed(1)}% of fly-lives`));
    out.push(`-> D1: ${WORDS.D1[R.d1]}`);
    out.push(`-> D2: ${WORDS.D2[R.d2]}`);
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
