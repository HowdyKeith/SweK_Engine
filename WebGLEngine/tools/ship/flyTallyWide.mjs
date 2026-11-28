// WebGLEngine/tools/ship/flyTallyWide.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED TALLY PAST THE GRID'S EDGE, AS ARITHMETIC (registered in brain/FLY_TALLY_WIDE_WIP.md before this file existed). brain/rl/correctingTally.mjs on the compass-noise round's
// 48 committed flies in the 26-type scene. DEV (50 lives, seeds 130000001 + 7919 k) chooses one of GRID's 15 settings for all 48; HELD-A (200 lives, 140000001 + 7919 k) and HELD-B (200,
// 150000001 + 7919 k) are each flown ONCE at it, at the corrected-tally round's g 2, tau 175, and with today's tally. Readings on EACH set, sign tests over the 48: W (chosen less today's)
// and V (chosen less g 2, tau 175; not read when DEV chooses that setting). A reading is a result only when both sets give the same word. The command is tools/ship/takeFlyTallyWide.mjs.
//
//   SEEDS, ARMS, ALPHA, DEV, HELD_A, HELD_B, GRID, OLD, DEV_RESULTS, RESULTS, FILES, WORDS
//   devOne(arm, s, F, lives), choose(devLines), heldOne(arm, s, F, at, set, lives), fileOf, parseArgs, checkDev, checkRecords, reading, readingLines
"use strict";
import { createHash } from "node:crypto";
import { signTest } from "./voxelHome.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as S from "./flySceneTypes.mjs";
import * as TS from "./flySceneTally.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";

export const SEEDS = G.SEEDS, ARMS = G.ARMS, ALPHA = 0.01, DEV_RESULTS = "brain/flyTallyWideDev.jsonl", RESULTS = "brain/flyTallyWideRound.jsonl", FILES = G.FILES;
export const DEV = Object.freeze(Array.from({ length: 50 }, (_, k) => 130000001 + 7919 * k));
export const HELD_A = Object.freeze(Array.from({ length: 200 }, (_, k) => 140000001 + 7919 * k));
export const HELD_B = Object.freeze(Array.from({ length: 200 }, (_, k) => 150000001 + 7919 * k));
export const GRID = Object.freeze([2, 3, 4, 6, 8].flatMap((g) => [100, 175, 250].map((tau) => Object.freeze({ g, tau }))));
export const OLD = Object.freeze({ g: 2, tau: 175 });
const words = (a, b, c) => Object.freeze([a, b, c]);
export const WORDS = Object.freeze({
    W: words("THE CHOSEN SETTING FINDS HOME BETTER THAN TODAY'S TALLY", "THE CHOSEN SETTING FINDS HOME WORSE THAN TODAY'S TALLY", "THE CHOSEN SETTING CANNOT BE TOLD APART FROM TODAY'S TALLY"),
    V: words("THE CHOSEN SETTING FINDS HOME BETTER THAN g 2, tau 175", "THE CHOSEN SETTING FINDS HOME WORSE THAN g 2, tau 175", "THE CHOSEN SETTING CANNOT BE TOLD APART FROM g 2, tau 175"),
});
export const NOT_REPRODUCED = "NOT REPRODUCED";

const innerOf = (arm, s, F) => { const c = N.committedOf(arm, s, F); return { c, inner: () => T.flyOf("HOMEP", s, c.weights) }; };
/** One fly's 26-type home on DEV at each of the 15 settings. */
export function devOne(arm, s, F, lives = DEV) { const { c, inner } = innerOf(arm, s, F); return { kind: "dev", arm, s, weightsHash: c.weightsHash, means: GRID.map(({ g, tau }) => G.homeOf(() => new CorrectingTally(inner(), g, tau), lives, "type")) }; }
/** The highest of the 15 means over the 48 flies; GRID runs g then tau upward, so the first of a tie is the lower g, then the lower tau. */
export function choose(devLines) {
    const devs = devLines.filter((r) => r && r.kind === "dev"), means = GRID.map((_, i) => devs.reduce((a, r) => a + r.means[i], 0) / devs.length);
    let best = 0; for (let i = 1; i < GRID.length; i++) if (means[i] > means[best]) best = i;
    return { g: GRID[best].g, tau: GRID[best].tau, means };
}
/** One fly on one held set: today's tally, the chosen setting, g 2 tau 175, and the perfect tally (for the gap), all in the 26-type scene. */
export function heldOne(arm, s, F, at, set, lives = set === "A" ? HELD_A : HELD_B) {
    const { c, inner } = innerOf(arm, s, F);
    return { kind: "fly", set, arm, s, weightsHash: c.weightsHash, own: S.homeIn(inner(), lives, "type"),
        chosen: G.homeOf(() => new CorrectingTally(inner(), at.g, at.tau), lives, "type"), old: G.homeOf(() => new CorrectingTally(inner(), OLD.g, OLD.tau), lives, "type"),
        perfect: TS.trueIn(inner(), lives, "type") };
}
/** See the header. */
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }
/** dev [--jobs N] | run [--jobs N] | read | devjob ARM S | jobA ARM S | jobB ARM S */
export function parseArgs(argv) {
    if (argv[0] === "dev") { const a = TS.parseArgs(["run", ...argv.slice(1)]); return a ? { ...a, cmd: "dev" } : null; }
    for (const k of ["devjob", "jobA", "jobB"]) if (argv[0] === k) { const a = TS.parseArgs(["job", ...argv.slice(1)]); return a ? { ...a, cmd: k } : null; }
    if (argv[0] === "job") return null;
    return TS.parseArgs(argv);
}

const unit = (v) => Number.isFinite(v) && v >= 0 && v <= 1, KEYS = ["own", "chosen", "old", "perfect"];
const typedOf = (F, arm, s) => F.types.lines.find((r) => r && r.kind === "fly" && r.arm === arm && r.s === s) || null;
const flySet = (v, bad, label) => { const seen = new Map(); for (const r of v) { const k = r.arm + "/" + r.s; seen.set(k, (seen.get(k) || 0) + 1); }
    for (const arm of ARMS) for (const s of SEEDS) { const c = seen.get(arm + "/" + s) || 0; if (c !== 1) bad.push(`${label}: ${arm} draw ${s} is there ${c} times (once is registered)`); } };
const filesOk = (F) => { if (!F || !F.sceneTally || F.sceneTally.sha256 !== G.SCENE_TALLY_SHA256) return `the scene-tally round's file is not the one committed (sha256 ${G.SCENE_TALLY_SHA256.slice(0, 16)}...)`;
    const eb = TS.checkRecords(F.sceneTally.lines, F); return eb.length ? `the scene-tally round's file fails its own checks: ${eb[0]}` : null; };
/** The DEV file: 48 flies once each, their committed weights, a home per setting; its choice is choose()'s answer. */
export function checkDev(devLines, F) {
    const f = filesOk(F); if (f) return [f];
    const bad = [], devs = devLines.filter((r) => r && r.kind === "dev"); flySet(devs, bad, "DEV");
    for (const r of devs) { const ty = typedOf(F, r.arm, r.s); if (!ty) { bad.push(`DEV: ${r.arm} draw ${r.s} is not a registered fly`); continue; }
        if (r.weightsHash !== ty.weightsHash) bad.push(`DEV: ${r.arm} draw ${r.s} is not its arm's committed weights`);
        if (!Array.isArray(r.means) || r.means.length !== GRID.length || !r.means.every(unit)) bad.push(`DEV: ${r.arm} draw ${r.s} does not hold a home for each of the ${GRID.length} settings`); }
    const ch = devLines.filter((r) => r && r.kind === "choice");
    if (ch.length !== 1) bad.push(`DEV: the choice is there ${ch.length} times (once is registered)`);
    else if (!bad.length) { const w = choose(devLines); if (ch[0].g !== w.g || ch[0].tau !== w.tau || JSON.stringify(ch[0].means) !== JSON.stringify(w.means)) bad.push(`DEV: the written choice (g ${ch[0].g}, tau ${ch[0].tau}) is not the highest of the ${GRID.length} means (g ${w.g}, tau ${w.tau})`); }
    return bad;
}
/** See the header: DEV's checks, then HELD's: 48 flies once on each set, the setting line, HOMEP draw 1 the same twice on HELD-A. */
export function checkRecords(lines, devLines, F) {
    const db = checkDev(devLines, F); if (db.length) return db.map((m) => `the DEV file: ${m}`);
    const at = devLines.find((r) => r.kind === "choice"), bad = [];
    for (const set of ["A", "B"]) {
        const v = lines.filter((r) => r && r.kind === "fly" && r.set === set); flySet(v, bad, `HELD-${set}`);
        for (const r of v) { const ty = typedOf(F, r.arm, r.s); if (!ty) { bad.push(`HELD-${set}: ${r.arm} draw ${r.s} is not a registered fly`); continue; }
            if (r.weightsHash !== ty.weightsHash) bad.push(`HELD-${set}: ${r.arm} draw ${r.s} is not its arm's committed weights`);
            if (!KEYS.every((k) => unit(r[k]))) bad.push(`HELD-${set}: ${r.arm} draw ${r.s} does not hold its four home scores`); }
    }
    const held = lines.filter((r) => r && r.kind === "held");
    if (held.length !== 1 || held[0].g !== at.g || held[0].tau !== at.tau) bad.push(`HELD was not flown at the DEV file's choice (g ${at.g}, tau ${at.tau})`);
    const re = lines.filter((r) => r && r.kind === "recheck"), first = lines.find((r) => r && r.kind === "fly" && r.set === "A" && r.arm === "HOMEP" && r.s === SEEDS[0]);
    if (re.length !== 1 || !first || !KEYS.every((k) => re[0][k] === first[k])) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on HELD-A is not there once with the same four numbers`);
    return bad;
}
const pick = (w, t) => (t.p <= ALPHA && t.above > t.below ? w[0] : t.p <= ALPHA && t.below > t.above ? w[1] : w[2]);
/** See the header. A failed check leaves every reading null. */
export function reading(lines, devLines, F) {
    const checks = checkRecords(lines, devLines, F), out = { checks, at: null, sets: {}, W: null, V: null };
    if (checks.length) return out;
    const at = devLines.find((r) => r.kind === "choice"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sameAsOld = at.g === OLD.g && at.tau === OLD.tau;
    for (const set of ["A", "B"]) {
        const v = lines.filter((r) => r.kind === "fly" && r.set === set), t = (w, d) => { const x = signTest(d, 0); return { ...x, word: pick(w, x) }; };
        out.sets[set] = { W: t(WORDS.W, v.map((r) => r.chosen - r.own)), V: sameAsOld ? null : t(WORDS.V, v.map((r) => r.chosen - r.old)),
            means: Object.fromEntries(KEYS.map((k) => [k, mean(v.map((r) => r[k]))])), closed: mean(v.map((r) => r.chosen - r.own)) / mean(v.map((r) => r.perfect - r.own)) };
    }
    const both = (k) => (out.sets.A[k] === null ? null : out.sets.A[k].word === out.sets.B[k].word ? out.sets.A[k].word : NOT_REPRODUCED);
    return { ...out, at: { g: at.g, tau: at.tau, means: at.means }, W: both("W"), V: both("V") };
}
/** See the header. */
export function readingLines(R) {
    const out = [], f = (x) => x.toFixed(4);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: the scene-tally round's file as committed; DEV's 48 flies once each with a home per setting, its choice the highest of the ${GRID.length}; each held set's 48 flies once, at that choice; HOMEP draw ${SEEDS[0]} the same twice on HELD-A`);
    out.push("", `the setting chosen on DEV: g ${R.at.g}, tau ${R.at.tau}`);
    for (const set of ["A", "B"]) { const s = R.sets[set];
        out.push("", `HELD-${set}: today's ${f(s.means.own)} | chosen ${f(s.means.chosen)} | g 2 tau 175 ${f(s.means.old)} | perfect ${f(s.means.perfect)}; the gap closed ${f(s.closed)}`,
            `  W: above ${s.W.above}, below ${s.W.below} (p ${s.W.p.toExponential(3)}): ${s.W.word}`, s.V ? `  V: above ${s.V.above}, below ${s.V.below} (p ${s.V.p.toExponential(3)}): ${s.V.word}` : "  V: not read (DEV chose g 2, tau 175)"); }
    out.push("", `W on both sets: ${R.W}`, `V on both sets: ${R.V === null ? "not read" : R.V}`);
    return out;
}
