// WebGLEngine/tools/ship/flyGainWayOut.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTION ON THE WAY OUT, AT THE TURN (registered in brain/FLY_GAIN_WAY_OUT_WIP.md before this file existed). The set-off round's 48 committed flies on its own sets J1 and J2, one flight a
// life to tick HOME_AT carrying two tallies -- the own (the sum of the fly's steps) and BEFORE's (brain/rl/correctingTally.mjs at g 2, tau 175) -- which ride the same path because a tally does not
// steer before the turn. At the turn each tally's DIRECTION ERROR (the angle between it and the fly's true position) and its LENGTH over the true distance. E1 on the HIGH half of each set and E2 on
// the LOW half (cut as the set-off round cut, from its committed OWN homes): BEFORE's error less OWN's, a life's mean over the 48 flies, the many-lives rule on each set. The command is
// tools/ship/takeFlyGainWayOut.mjs.
//
//   SO (the set-off library), SO_SHA256, RESULTS, SEED, TAU, G, WORDS, ARMS, SEEDS, J1, J2, SETS, RECHECK
//   TwinTally                 brain/rl/correctingTally.mjs's tally at g, keeping beside it the plain sum of the steps (ox, oy)
//   turnOf(fly, seed)         { eO, eB, lO, lB } at the turn, 4 decimals
//   flyOne(arm, s, k, F, lives)   { kind: "fly", arm, s, set, weightsHash, eO, eB, lO, lB } (arrays a life)
//   checkRecords(lines, ALL, soFile), reading(lines, ALL, soFile), readingLines(R), parseArgs(argv)
"use strict";
import * as SO from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { CLOCK, wrap } from "../../brain/rl/compassEnv.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export { SO };
export const SO_SHA256 = "11040ccad322b273737000a35355bb9ecb93418268f775cb32da110d7cacf0d5", RESULTS = "brain/flyGainWayOutRound.jsonl", SEED = 20261205, TAU = SO.TAU, G = 2, RECHECK = 50;
export const { ARMS, SEEDS, J1, J2, SETS } = SO;
export const WORDS = Object.freeze({
    E1: Object.freeze(["ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME", "ON THE WELL-HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING NEARER HOME", "CANNOT BE TOLD"]),
    E2: Object.freeze(["ON THE POORLY HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING FURTHER FROM HOME", "ON THE POORLY HOMED LIVES THE CORRECTION ON THE WAY OUT LEAVES THE TALLY POINTING NEARER HOME", "CANNOT BE TOLD"]),
});
const J = JSON.stringify, N_LIVES = 1200, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, r4 = (x) => Number(x.toFixed(4)), setName = (k) => `J${k}`;

/** See the header. Before HOME_AT neither tally steers, so the flight is the own tally's and BEFORE's alike. */
export class TwinTally extends CorrectingTally {
    act(o) { if (o[CLOCK] === 0) { this.ox = 0; this.oy = 0; } const a = super.act(o); this.ox += Math.cos(this.inner.phi); this.oy += Math.sin(this.inner.phi); return a; }
}
/** The direction error: |the angle of (x, y) less the angle of (tx, ty)|, wrapped into [0, pi]. */
export function errorOf(x, y, tx, ty) { return Math.abs(wrap(Math.atan2(y, x) - Math.atan2(ty, tx))); }
/** See the header. */
export function turnOf(fly, seed) {
    const env = quickView(new TypedHomeEnv("type")); let o = env.reset(seed);
    while (env.t < HOME_AT) o = env.step(fly.act(o)).obs;
    const D = Math.hypot(env.x, env.y), e = (x, y) => r4(errorOf(x, y, env.x, env.y)), l = (x, y) => r4(Math.hypot(x, y) / D);
    return { eO: e(fly.ox, fly.oy), eB: e(fly.hx, fly.hy), lO: l(fly.ox, fly.oy), lB: l(fly.hx, fly.hy) };
}
/** One fly on a set's lives (or the lives given). */
export function flyOne(arm, s, k, F, lives = SETS[k]) {
    const c = N.committedOf(arm, s, F), out = { kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, eO: [], eB: [], lO: [], lB: [] };
    for (const L of lives) { const t = turnOf(new TwinTally(T.flyOf("HOMEP", s, c.weights), G, TAU), L); for (const q of ["eO", "eB", "lO", "lB"]) out[q].push(t[q]); }
    return out;
}

const okE = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= Math.PI + 1e-4), okL = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0);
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
        if (!okE(r.eO, N_LIVES) || !okE(r.eB, N_LIVES)) bad.push(`${id} does not hold an error in [0, pi] for every life both ways`);
        if (!okL(r.lO, N_LIVES) || !okL(r.lB, N_LIVES)) bad.push(`${id} does not hold a length for every life both ways`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || !["eO", "eB", "lO", "lB"].every((q) => J(re[0][q]) === J(first[q].slice(0, RECHECK)))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on J1's first ${RECHECK} lives is not there once the same`);
    return bad;
}
const corr = (x, y) => { const n = x.length, mx = meanOf(x), my = meanOf(y); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2; } return a / Math.sqrt(b * c); };
const one = (d, rng) => { const t = M.tTest(d), b = M.bootstrap(d, rng); return { ...t, ...b, ...M.wordOf({ ...t, ...b }) }; };
/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, soFile) {
    const checks = checkRecords(lines, ALL, soFile), out = { checks, E1: null, E2: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED), per = [1, 2].map((k) => {
        const own = SO.lifeMeans(soFile.lines, k, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], hi = own.map((o) => o >= cut);
        const dErr = SO.lifeMeans(lines, k, (r, l) => r.eB[l] - r.eO[l]), dHome = SO.lifeMeans(soFile.lines, k, (r, l) => r.before[l] - r.own[l]);
        const m = (q) => SO.lifeMeans(lines, k, (r, l) => r[q][l]), eO = m("eO"), eB = m("eB"), lO = m("lO"), lB = m("lB"), u = lines.filter((r) => r.kind === "fly" && r.set === k);
        const half = (want) => { const I = own.map((_, i) => i).filter((i) => hi[i] === want), pick = (v) => I.map((i) => v[i]);
            let larger = 0; for (const r of u) for (const i of I) if (r.eB[i] > r.eO[i]) larger++;
            return { n: I.length, d: pick(dErr), eO: meanOf(pick(eO)), eB: meanOf(pick(eB)), lO: meanOf(pick(lO)), lB: meanOf(pick(lB)), larger: larger / (I.length * u.length), r: corr(pick(dErr), pick(dHome)) }; };
        return { cut, lo: half(false), hi: half(true) };
    });
    const E1 = per.map((p) => one(p.hi.d, rng)), E2 = per.map((p) => one(p.lo.d, rng));
    return { ...out, E1, E2, e1: SO.pairWord(E1[0], E1[1]), e2: SO.pairWord(E2[0], E2[1]), per };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), e = (x) => x.toExponential(3), w = ["LARGER", "SMALLER", "CANNOT"];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the set-off round's file as committed; 48 flies on both sets once each, their committed weights, an error and a length for every life both ways; HOMEP draw 1 the same twice");
    for (const [name, S] of [["E1 HIGH half, BEFORE's error less OWN's", R.E1], ["E2 LOW half, BEFORE's error less OWN's", R.E2]]) S.forEach((s, i) =>
        out.push(`  ${name} on ${setName(i + 1)}: mean ${f(s.mean)}, sd ${s.sd.toFixed(4)}, t ${s.t.toFixed(2)}, p ${e(s.p)} ${w[s.wt]} | 99% [${f(s.lo)}, ${f(s.hi)}] ${w[s.wb]}: ${w[s.word]}`));
    R.per.forEach((p, i) => { for (const [nm, h] of [["LOW", p.lo], ["HIGH", p.hi]]) out.push(`      described ${setName(i + 1)} ${nm} (${h.n}): error OWN ${h.eO.toFixed(4)} BEFORE ${h.eB.toFixed(4)}; length OWN ${h.lO.toFixed(4)} BEFORE ${h.lB.toFixed(4)}; BEFORE's error the larger on ${(100 * h.larger).toFixed(1)}% of fly-lives; r(error change, home change) ${h.r.toFixed(3)}`); });
    out.push(`-> E1: ${WORDS.E1[R.e1]}`);
    out.push(`-> E2: ${WORDS.E2[R.e2]}`);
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
