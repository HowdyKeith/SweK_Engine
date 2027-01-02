// WebGLEngine/tools/ship/flyCorrectionTracks.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY DOES THE CORRECTION HELP IN THE 26-TYPE SCENE AND NOT THE PLAIN ONE? AS ARITHMETIC (registered in brain/FLY_CORRECTION_TRACKS_WIP.md before this file existed). The compass-noise
// round's 48 committed flies with today's tally, flown in the plain scene (the noisy env at sigma 0) and the 26-type scene on 100 lives (seeds 160000001 + 7919 k). Every tick from HOME_AT:
// the belief's error e = wrap(belief less the true heading) after the act and the step, and the correction d = wrap(belief after the act less before it less the fly's own turn). A fly's
// tracking in a scene is q = minus the Pearson correlation of d on a tick with e on the tick before. K: q in the 26-type scene less q in the plain, sign test over the 48.
// The command is tools/ship/takeFlyCorrectionTracks.mjs.
//
//   SEEDS, ARMS, ALPHA, LIVES, RESULTS, FILES, WORDS
//   tracksIn(inner, lives, scene)   { home, q, n, errSd, meanAbsD } for one fly in one scene
//   flyOne(arm, s, F, lives)        { kind: "fly", arm, s, weightsHash, plain: tracksIn(...), type: tracksIn(...) }
//   fileOf, parseArgs, checkRecords, reading, readingLines
"use strict";
import { createHash } from "node:crypto";
import { signTest } from "./voxelHome.mjs";
import { CLOCK, wrap } from "../../brain/rl/compassEnv.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { NoisyHomeEnv } from "../../brain/rl/noisyCompassEnv.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HomingFly } from "../../brain/rl/homingFly.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as TS from "./flySceneTally.mjs";
import * as S from "./flySceneTypes.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { quickView } from "../../brain/rl/quickLives.mjs";   // the same lives, sooner (2027-01-01)

export const SEEDS = G.SEEDS, ARMS = G.ARMS, ALPHA = 0.01, RESULTS = "brain/flyCorrectionTracksRound.jsonl", FILES = G.FILES;
export const LIVES = Object.freeze(Array.from({ length: 100 }, (_, k) => 160000001 + 7919 * k));
export const WORDS = Object.freeze(["THE CORRECTIONS TRACK THE ERROR BETTER IN THE 26-TYPE SCENE", "THE CORRECTIONS TRACK THE ERROR WORSE IN THE 26-TYPE SCENE", "THE CORRECTIONS TRACK THE ERROR AS WELL IN BOTH SCENES, AS FAR AS CAN BE TOLD"]);

/** See the header. The home is the scene's score of the same flights, so it can be held to the rounds' own scorer. */
export function tracksIn(inner, lives, scene) {
    const env = scene === "plain" ? new NoisyHomeEnv(0) : scene === "type" ? quickView(new TypedHomeEnv("type")) : null;
    if (!env) throw new Error(`flyCorrectionTracks.tracksIn: scene "plain" or "type", not ${scene}`);
    let home = 0, n = 0, sd = 0, se = 0, sdd = 0, see = 0, sde = 0, sAbs = 0, eN = 0, eS = 0, eSS = 0;
    for (const seed of lives) {
        const fly = new HomingFly(inner()); let o = env.reset(seed), done = false, prevE = null;
        while (!done) {
            const before = fly.inner.phi, a = fly.act(o), d = wrap(fly.inner.phi - before - a[0]), counted = o[CLOCK] >= HOME_AT;
            const r = env.step(a), e = wrap(fly.inner.phi - env.th);
            if (counted && prevE !== null) { n++; sd += d; se += prevE; sdd += d * d; see += prevE * prevE; sde += d * prevE; sAbs += Math.abs(d); }
            if (counted) { eN++; eS += e; eSS += e * e; }
            prevE = e; o = r.obs; done = r.done;
        }
        home += env.score();
    }
    const cov = sde / n - (sd / n) * (se / n), vd = sdd / n - (sd / n) ** 2, ve = see / n - (se / n) ** 2;
    return { home: home / lives.length, q: -cov / Math.sqrt(vd * ve), n, errSd: Math.sqrt(eSS / eN - (eS / eN) ** 2), meanAbsD: sAbs / n };
}
const innerOf = (arm, s, F) => { const c = N.committedOf(arm, s, F); return { c, inner: () => T.flyOf("HOMEP", s, c.weights) }; };
/** See the header. */
export function flyOne(arm, s, F, lives = LIVES) { const { c, inner } = innerOf(arm, s, F); return { kind: "fly", arm, s, weightsHash: c.weightsHash, plain: tracksIn(inner, lives, "plain"), type: tracksIn(inner, lives, "type") }; }
/** See the header. */
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }
/** See the header. */
export function parseArgs(argv) { return TS.parseArgs(argv); }

const fin = Number.isFinite, KEYS = ["home", "q", "n", "errSd", "meanAbsD"];
const okScene = (x) => x && KEYS.every((k) => fin(x[k])) && x.home >= 0 && x.home <= 1 && x.q >= -1 && x.q <= 1 && x.n > 0;
const typedOf = (F, arm, s) => F.types.lines.find((r) => r && r.kind === "fly" && r.arm === arm && r.s === s) || null;
/** See the header. */
export function checkRecords(lines, F) {
    if (!F || !F.sceneTally || F.sceneTally.sha256 !== G.SCENE_TALLY_SHA256) return [`the scene-tally round's file is not the one committed (sha256 ${G.SCENE_TALLY_SHA256.slice(0, 16)}...)`];
    const eb = TS.checkRecords(F.sceneTally.lines, F); if (eb.length) return [`the scene-tally round's file fails its own checks: ${eb[0]}`];
    const bad = [], flies = lines.filter((r) => r && r.kind === "fly"), seen = new Map();
    for (const r of flies) { const k = r.arm + "/" + r.s; seen.set(k, (seen.get(k) || 0) + 1); }
    for (const arm of ARMS) for (const s of SEEDS) { const c = seen.get(arm + "/" + s) || 0; if (c !== 1) bad.push(`${arm} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of flies) {
        const id = `${r.arm} draw ${r.s}`, ty = typedOf(F, r.arm, r.s);
        if (!ty) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== ty.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okScene(r.plain) || !okScene(r.type)) bad.push(`${id} does not hold its home, q, tick count, error spread and correction size in each scene`);
    }
    const sc = lines.filter((r) => r && r.kind === "scorer");
    if (sc.length !== 1) bad.push(`the scorer check is there ${sc.length} times (once is registered)`);
    else { const w = sc[0], f = flies.find((r) => r.arm === w.arm && r.s === w.s);
        if (!f || f.plain.home !== w.plain || f.type.home !== w.type) bad.push("the measuring flight's home is not the rounds' own scorer on the same lives, in each scene (so measuring changed something), or the fly is not there"); }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = flies.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0]);
    if (re.length !== 1 || !first || JSON.stringify(re[0].plain) !== JSON.stringify(first.plain) || JSON.stringify(re[0].type) !== JSON.stringify(first.type)) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time is not there once with the same numbers`);
    return bad;
}
/** Spearman's rank correlation, average ranks for ties. */
export function spearman(x, y) {
    const rank = (v) => { const o = v.map((a, i) => [a, i]).sort((p, q) => p[0] - q[0]), r = Array(v.length);
        for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
    const a = rank(x), b = rank(y), m = (v) => v.reduce((p, q) => p + q, 0) / v.length, ma = m(a), mb = m(b);
    let c = 0, va = 0, vb = 0; for (let i = 0; i < a.length; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; }
    return c / Math.sqrt(va * vb);
}
/** See the header. `gains` (optional): each fly's corrected-tally gain in the 26-type scene from that round's committed HELD file, keyed arm/s, for the described rank correlation. */
export function reading(lines, F, gains = null) {
    const checks = checkRecords(lines, F), out = { checks, arms: {}, K: null };
    if (checks.length) return out;
    const flies = lines.filter((r) => r.kind === "fly"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
    for (const arm of ARMS) { const v = flies.filter((r) => r.arm === arm); out.arms[arm] = { qPlain: mean(v.map((r) => r.plain.q)), qType: mean(v.map((r) => r.type.q)) }; }
    const t = signTest(flies.map((r) => r.type.q - r.plain.q), 0), word = t.p <= ALPHA && t.above > t.below ? WORDS[0] : t.p <= ALPHA && t.below > t.above ? WORDS[1] : WORDS[2];
    const spread = { plain: { errSd: mean(flies.map((r) => r.plain.errSd)), meanAbsD: mean(flies.map((r) => r.plain.meanAbsD)) }, type: { errSd: mean(flies.map((r) => r.type.errSd)), meanAbsD: mean(flies.map((r) => r.type.meanAbsD)) } };
    const rho = gains ? spearman(flies.map((r) => r.type.q), flies.map((r) => gains[r.arm + "/" + r.s])) : null;
    return { ...out, K: { ...t, word }, spread, rho };
}
/** See the header. */
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the scene-tally round's file as committed; 48 flies, each once, its arm's committed weights; the measuring flight's home is the rounds' scorer to the bit; HOMEP draw 1 the same twice");
    out.push("", "each arm's mean tracking q: plain | 26-type");
    for (const [arm, a] of Object.entries(R.arms)) out.push(`  ${arm.padEnd(9)} ${f(a.qPlain)} | ${f(a.qType)}`);
    out.push("", `K: above ${R.K.above}, below ${R.K.below}, ties ${R.K.ties}; exact two-sided p ${R.K.p.toExponential(3)}`, `  ${R.K.word}`);
    out.push("", `described: the error's spread (rad) plain ${f(R.spread.plain.errSd)}, 26-type ${f(R.spread.type.errSd)}; the mean correction (rad) plain ${f(R.spread.plain.meanAbsD)}, 26-type ${f(R.spread.type.meanAbsD)}`);
    if (R.rho !== null) out.push(`described: the rank correlation of q in the 26-type scene with the corrected-tally round's gain there: ${f(R.rho)}`);
    return out;
}
