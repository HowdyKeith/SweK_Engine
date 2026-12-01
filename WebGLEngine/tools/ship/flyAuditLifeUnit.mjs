// WebGLEngine/tools/ship/flyAuditLifeUnit.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE EARLIER FLY VERDICTS WITH THE LIFE AS THE UNIT, AS ARITHMETIC (registered in brain/FLY_AUDIT_LIFE_UNIT_WIP.md before this file existed). Eleven significant readings of the homing
// arc, each a difference of home scores on one shared set of lives, re-flown a life at a time with a fresh fly each life on the reading's own lives; every per-life mean held to the
// round's committed number to the bit; then each life's mean difference over the round's flies (48 flies, 24 pairs or 12 draws), an exact two-sided sign test over the lives. A reading
// SURVIVES if that word is the round's word. The command is tools/ship/takeFlyAuditLifeUnit.mjs.
//
//   SEEDS, ARMS, ALPHA, AUDIT, HELD_C, FRESH, LIFT_SEEDS, RESULTS, READINGS, ROUNDS, FILE_PATHS
//   flyOne(arm, s, F)        { kind: "fly", arm, s, weightsHash, audit: { plainH, own0, own8, true0, true8, cls, typ, trueTyp, x4 }, held: { corrType, ownType }, fresh: { ownPlain, ownType } }
//   liftOne(arm, s, F)       { kind: "liftdraw", arm, s, weightsHash, type: [...] }        (the scene-lift round's HOMET and HOMEP draws 13 to 24)
//   trainedOne(s, F)         { kind: "tdraw", s, weightsHash, hometHash, A: { cCorr, tOwn }, B: { cCorr, tOwn } }   (the tally-trained round's draws)
//   loadFiles(read), roundF(mod, ALL), checkRecords(lines, ALL), reading(lines, ALL), readingLines(R), parseArgs(argv)
"use strict";
import { createHash } from "node:crypto";
import { signTest } from "./voxelHome.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as Q from "./flyHomeTrueTally.mjs";
import * as H from "./flyHome.mjs";
import * as E from "./flyCompassError.mjs";
import * as S from "./flySceneTypes.mjs";
import * as TS from "./flySceneTally.mjs";
import * as SL from "./flySceneLift.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as CL from "./flyCourseLift.mjs";
import * as TT from "./flyTallyTrained.mjs";
import * as T from "./flyTrainedHome.mjs";

export const SEEDS = N.SEEDS, ARMS = N.ARMS, ALPHA = 0.01, RESULTS = "brain/flyAuditLifeUnitRound.jsonl";
export const AUDIT = H.AUDIT, HELD_C = G.HELD, FRESH = FS.FRESH, LIFT_SEEDS = SL.SEEDS;
const AUD = Object.freeze(["plainH", "own0", "own8", "true0", "true8", "cls", "typ", "trueTyp", "x4"]);
const corr = (fly) => () => new CorrectingTally(fly(), 2, 175);
const per = (lives, f) => lives.map((x) => f([x]));
/** See the header: one of the 48 flies, every life of the three sets it was read on, each way its readings need. */
export function flyOne(arm, s, F, lives = { audit: AUDIT, held: HELD_C, fresh: FRESH }) {
    const c = N.committedOf(arm, s, F), fly = () => T.flyOf("HOMEP", s, c.weights), w4 = E.gained(c.weights, E.GAIN), fly4 = () => T.flyOf("HOMEP", s, w4), A = lives.audit;
    return { kind: "fly", arm, s, weightsHash: c.weightsHash,
        audit: { plainH: per(A, (L) => H.homeScore(fly(), L)), own0: per(A, (L) => N.homeScore(fly(), L, 0)), own8: per(A, (L) => N.homeScore(fly(), L, 0.8)), true0: per(A, (L) => Q.trueHome(fly(), L, 0)),
            true8: per(A, (L) => Q.trueHome(fly(), L, 0.8)), cls: per(A, (L) => S.homeIn(fly(), L, "class")), typ: per(A, (L) => S.homeIn(fly(), L, "type")), trueTyp: per(A, (L) => TS.trueIn(fly(), L, "type")),
            x4: per(A, (L) => H.homeScore(fly4(), L)) },
        held: { corrType: per(lives.held, (L) => G.homeOf(corr(fly), L, "type")), ownType: per(lives.held, (L) => S.homeIn(fly(), L, "type")) },
        fresh: { ownPlain: per(lives.fresh, (L) => N.homeScore(fly(), L, 0)), ownType: per(lives.fresh, (L) => S.homeIn(fly(), L, "type")) } };
}
const liftDrawOf = (F, arm, s) => F.lift.lines.find((r) => r && r.kind === "draw" && r.arm === arm && r.s === s) || null;
/** See the header: a scene-lift draw flown in the 26-type scene a life at a time on the audit lives. */
export function liftOne(arm, s, F, lives = AUDIT) { const r = liftDrawOf(F, arm, s), w = unpackWeights(r.weights); return { kind: "liftdraw", arm, s, weightsHash: r.weightsHash, type: per(lives, (L) => S.homeIn(T.flyOf("HOMEP", s, w), L, "type")) }; }
const tdOf = (F, s) => F.tallyTrained.lines.find((r) => r && r.kind === "draw" && r.s === s) || null, htOf = (F, s) => F.scene.lines.find((r) => r && r.kind === "draw" && r.s === s) || null;
/** See the header: a tally-trained draw, HOMEC corrected and HOMET with today's tally, on both of that round's held sets a life at a time. */
export function trainedOne(s, F, sets = { A: TT.HELD_A, B: TT.HELD_B }) {
    const r = tdOf(F, s), wC = unpackWeights(r.weights), wT = unpackWeights(htOf(F, s).weights), one = (L) => ({ cCorr: per(L, (x) => G.homeOf(() => new CorrectingTally(T.flyOf("HOMEP", s, wC), 2, 175), x, "type")), tOwn: per(L, (x) => S.homeIn(T.flyOf("HOMEP", s, wT), x, "type")) });
    return { kind: "tdraw", s, weightsHash: r.weightsHash, hometHash: r.hometHash, A: one(sets.A), B: one(sets.B) };
}

/** The rounds whose committed files the readings rest on, each by its module, its FILES and how to read it. */
export const ROUNDS = Object.freeze({
    tally: { mod: Q, read: (F, fl) => Q.reading(fl, F) }, types: { mod: S, read: (F, fl) => S.reading(fl, F) }, sceneTally: { mod: TS, read: (F, fl) => TS.reading(fl, F) }, error: { mod: E, read: (F, fl) => E.reading(fl, F) },
    lift: { mod: SL, read: (F, fl) => SL.reading(fl, F) }, correct: { mod: G, read: (F, fl, dev) => G.reading(fl, dev, F) }, share: { mod: CL, read: (F, fl) => CL.reading(fl, F) }, tallyTrained: { mod: TT, read: (F, fl) => TT.reading(fl, F) },
});
const RESULT_OF = { tally: Q.RESULTS, types: S.RESULTS, sceneTally: TS.RESULTS, error: E.RESULTS, lift: SL.RESULTS, correct: G.RESULTS, share: FS.RESULTS, tallyTrained: TT.RESULTS };
/** The rounds' results files as committed, each by its sha256 (git's committed blob, 2026-11-29): a round's own reading does not always weigh its own file, so the audit does. */
export const COMMITTED_SHA256 = Object.freeze({
    "brain/flyHomeCompassNoiseRound.jsonl": "89be16c3a54a14d49084f5027925fbe2aab958dc99805d09510c3a6dabf4f74a", "brain/flyHomeTrueTallyRound.jsonl": "9226e52c44940a5f109ada6594f03258b2c6c131a341cde531abcf6f7b8baeff",
    "brain/flySceneTypesRound.jsonl": "b615c753f69a97215609819fc9b2c5c4819b4f70e30c712007ae33d6fe61ba46", "brain/flySceneTallyRound.jsonl": "95ee36184538cbd69b74eb4dfbbb60347a5d984f31256211cec0cbb93f40909a",
    "brain/flyCompassErrorRound.jsonl": "b8c649c2d5946ece9f0fa7ae717ef4a86a177bc9a5d99b66658ca0c2c7cccd8a", "brain/flySceneLiftRound.jsonl": "dbe0201c892587cbedd6ae1996bdb9a54ba83cea9036039228f31e7a431db0d1",
    "brain/flyTallyCorrectRound.jsonl": "8dc77b3423b6d66686765ccd414a26f6a8cccec6189d3c8aa39fefedd4394f61", "brain/flyTallyCorrectDev.jsonl": "6110c54e104cde4e0acf90c1de3ca793a105d0f3d493240d04231cba69585b40",
    "brain/flyTallyShareRound.jsonl": "f910b138060cae35940b44b2390ca5586e486b8ca5857714a4ea3e3b3b3560cb", "brain/flyTallyTrainedRound.jsonl": "10eb2e073907bf019ecf6dbde54c80754698f95536d7d1799a734622fdfaae99",
});
/** Every committed file any of it reads, once. */
export const FILE_PATHS = Object.freeze([...new Set([...Object.values(N.FILES), N.RESULTS, G.DEV_RESULTS, ...Object.keys(ROUNDS).flatMap((k) => [...Object.values(ROUNDS[k].mod.FILES), RESULT_OF[k]])])]);
/** fileOf each of FILE_PATHS, keyed by path, from read(path) -> bytes. */
export function loadFiles(read) { return Object.fromEntries(FILE_PATHS.map((p) => [p, fileOf(read(p))])); }
/** A round's own F (its FILES map) from the loaded files. */
export function roundF(mod, ALL) { return Object.fromEntries(Object.entries(mod.FILES).map(([k, p]) => [k, ALL[p]])); }
/** The F flyOne, liftOne and trainedOne need: the compass-noise round's files with the noise, lift, scene-trained and tally-trained files by name. */
export function flightF(ALL) { return { ...roundF(N, ALL), lift: ALL[SL.RESULTS], scene: ALL[TT.FILES.scene], tallyTrained: ALL[TT.RESULTS] }; }

/** The eleven readings: the round, its reading's name, the word index it committed (0 the first word, 1 the second), the units, and each unit's per-life difference. */
const A_ = (r) => r.audit;
export const READINGS = Object.freeze([
    { name: "T0", round: "tally", word: 0, units: "flies", d: (r, l) => A_(r).true0[l] - A_(r).own0[l] },
    { name: "T8", round: "tally", word: 0, units: "flies", d: (r, l) => (A_(r).true8[l] - A_(r).true0[l]) - (A_(r).own8[l] - A_(r).own0[l]) },
    { name: "H11", round: "types", word: 0, units: "flies", d: (r, l) => A_(r).cls[l] - A_(r).plainH[l] },
    { name: "H26", round: "types", word: 0, units: "flies", d: (r, l) => A_(r).typ[l] - A_(r).cls[l] },
    { name: "T26", round: "sceneTally", word: 0, units: "flies", d: (r, l) => A_(r).trueTyp[l] - A_(r).typ[l] },
    { name: "Q", round: "sceneTally", word: 0, units: "flies", d: (r, l) => (A_(r).trueTyp[l] - A_(r).typ[l]) - (A_(r).true0[l] - A_(r).plainH[l]) },
    { name: "K3", round: "error", word: 1, units: "flies", d: (r, l) => A_(r).x4[l] - A_(r).plainH[l] },
    { name: "R26", round: "lift", word: 0, units: "liftdraws" },
    { name: "C26", round: "correct", word: 0, units: "flies", d: (r, l) => r.held.corrType[l] - r.held.ownType[l] },
    { name: "L", round: "share", word: 1, units: "pairs" },
    { name: "C2", round: "tallyTrained", word: 0, units: "tdraws" },
].map(Object.freeze));
export const VERDICTS = Object.freeze(["SURVIVES", "DOES NOT SURVIVE"]);

/** See the header. */
export function fileOf(bytes) { return { sha256: createHash("sha256").update(bytes).digest("hex"), lines: bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) }; }
/** run [--jobs N] | read | job ARM S | liftjob ARM S | tjob S */
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if (cmd === "liftjob" && rest.length === 2 && ["HOMET", "HOMEP"].includes(rest[0]) && LIFT_SEEDS.includes(n(rest[1]))) return { cmd, arm: rest[0], s: n(rest[1]) };
    if (cmd === "tjob" && rest.length === 1 && TT.SEEDS.includes(n(rest[0]))) return { cmd, s: n(rest[0]) };
    return TS.parseArgs(argv);   // run [--jobs N] | read | job ARM S
}

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, same = (a, b) => a === b;
const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
const ROUND_CACHE = new WeakMap();
/** See the header. */
export function checkRecords(lines, ALL, readings = READINGS) {
    for (const p of FILE_PATHS) if (!ALL[p]) return [`the committed file ${p} is not given`];
    for (const [p, h] of Object.entries(COMMITTED_SHA256)) if (!ALL[p] || ALL[p].sha256 !== h) return [`the results file ${p} is not the one committed (sha256 ${h.slice(0, 16)}...)`];
    const bad = [], F = flightF(ALL);
    // each round's committed file passes its own checks and gives the word the audit compares with
    // a round's reading depends only on the loaded files, so it is computed once per set of them (the same object given again reads the same answer)
    let cache = ROUND_CACHE.get(ALL); if (!cache) { cache = new Map(); ROUND_CACHE.set(ALL, cache); }
    for (const R of readings) {
        const rd = ROUNDS[R.round], RF = roundF(rd.mod, ALL);
        if (!cache.has(R.round)) cache.set(R.round, rd.read(RF, ALL[RESULT_OF[R.round]].lines, ALL[G.DEV_RESULTS].lines));
        const got = cache.get(R.round);
        if (got.checks.length) { bad.push(`${R.name}: the ${R.round} round's file fails its own checks: ${got.checks[0]}`); continue; }
        const w = R.round === "share" ? got.L && got.L.word : R.round === "tallyTrained" ? got.C2 : got[R.name] && got[R.name].word, want = R.round === "share" ? CL.WORDS[R.word] : rd.mod.WORDS[R.name][R.word];
        if (w !== want) bad.push(`${R.name}: the ${R.round} round's committed word is not the one this audit was registered against`);
    }
    const kinds = (k) => lines.filter((r) => r && r.kind === k);
    const flies = kinds("fly"), seen = new Map(); for (const r of flies) seen.set(r.arm + "/" + r.s, (seen.get(r.arm + "/" + r.s) || 0) + 1);
    for (const arm of ARMS) for (const s of SEEDS) { const c = seen.get(arm + "/" + s) || 0; if (c !== 1) bad.push(`${arm} draw ${s} is there ${c} times (once is registered)`); }
    const rec = (file, f) => ALL[file].lines.find(f) || null;
    for (const r of flies) {
        const id = `${r.arm} draw ${r.s}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!r.audit || !AUD.every((k) => okArr(r.audit[k], AUDIT.length)) || !r.held || !okArr(r.held.corrType, HELD_C.length) || !okArr(r.held.ownType, HELD_C.length) || !r.fresh || !okArr(r.fresh.ownPlain, FRESH.length) || !okArr(r.fresh.ownType, FRESH.length)) { bad.push(`${id} does not hold a home for every life in every way`); continue; }
        const fly = (k) => (x) => x && x.kind === "fly" && x.arm === r.arm && x.s === r.s, lv = (x, sg) => x.levels.find((v) => v.sigma === sg).home;
        const nz = rec(N.RESULTS, fly()), tl = rec(Q.RESULTS, fly()), ty = rec(S.RESULTS, fly()), st = rec(TS.RESULTS, fly()), er = rec(E.RESULTS, fly()), co = rec(G.RESULTS, fly()), sh = rec(FS.RESULTS, fly());
        const pairs = [["plainH", r.audit.plainH, c.home], ["own0", r.audit.own0, lv(nz, 0)], ["own8", r.audit.own8, lv(nz, 0.8)], ["true0", r.audit.true0, lv(tl, 0)], ["true8", r.audit.true8, lv(tl, 0.8)],
            ["cls", r.audit.cls, ty.class.home], ["typ", r.audit.typ, ty.type.home], ["trueTyp", r.audit.trueTyp, st.home], ["x4", r.audit.x4, er.x4.home], ["held corrType", r.held.corrType, co.corrType], ["held ownType", r.held.ownType, co.ownType],
            ["fresh ownPlain", r.fresh.ownPlain, sh.ownPlain], ["fresh ownType", r.fresh.ownType, sh.ownType]];
        for (const [k, v, want] of pairs) if (!same(mean(v), want)) bad.push(`${id}: its ${k} lives' mean is not the committed number to the bit (NOT REPRODUCED)`);
    }
    const ld = kinds("liftdraw"), lseen = new Map(); for (const r of ld) lseen.set(r.arm + "/" + r.s, (lseen.get(r.arm + "/" + r.s) || 0) + 1);
    for (const arm of ["HOMET", "HOMEP"]) for (const s of LIFT_SEEDS) { const c = lseen.get(arm + "/" + s) || 0; if (c !== 1) bad.push(`scene-lift ${arm} draw ${s} is there ${c} times (once is registered)`); }
    for (const r of ld) { const want = liftDrawOf(F, r.arm, r.s); if (!want || r.weightsHash !== want.weightsHash || !okArr(r.type, AUDIT.length) || !same(mean(r.type), want.home)) bad.push(`scene-lift ${r.arm} draw ${r.s}: not its committed draw, or its lives' mean is not the committed home to the bit (NOT REPRODUCED)`); }
    const td = kinds("tdraw"), tseen = new Map(); for (const r of td) tseen.set(r.s, (tseen.get(r.s) || 0) + 1);
    for (const s of TT.SEEDS) { const c = tseen.get(s) || 0; if (c !== 1) bad.push(`tally-trained draw ${s} is there ${c} times (once is registered)`); }
    for (const r of td) { const want = tdOf(F, r.s), n = TT.HELD_A.length;
        if (!want || r.weightsHash !== want.weightsHash || r.hometHash !== htOf(F, r.s).weightsHash || !["A", "B"].every((k) => r[k] && okArr(r[k].cCorr, n) && okArr(r[k].tOwn, n) && same(mean(r[k].cCorr), want[k].cCorr) && same(mean(r[k].tOwn), want[k].tOwn)))
            bad.push(`tally-trained draw ${r.s}: not its committed draw, or a lives' mean is not the committed number to the bit (NOT REPRODUCED)`); }
    const re = kinds("recheck"), first = flies.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0]);
    if (re.length !== 1 || !first || JSON.stringify({ ...re[0], kind: "fly" }) !== JSON.stringify(first)) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time is not there once with the same numbers`);
    return bad;
}
const pick = (t) => (t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2);
/** Each life's mean difference over the reading's units, on one set of lives (C2: set "A" or "B"). */
export function lifeMeans(lines, R, set = null) {
    const kinds = (k) => lines.filter((r) => r && r.kind === k), fl = kinds("fly"), at = (a, s) => fl.find((r) => r.arm === a && r.s === s);
    if (R.units === "flies") { const u = ARMS.flatMap((a) => SEEDS.map((s) => at(a, s))), n = R.name === "C26" ? HELD_C.length : AUDIT.length; return Array.from({ length: n }, (_, l) => mean(u.map((r) => R.d(r, l)))); }
    if (R.units === "pairs") { const lift = (r, l) => r.fresh.ownType[l] - r.fresh.ownPlain[l]; return FRESH.map((_, l) => mean(CL.PAIRS.flatMap(([h, c]) => SEEDS.map((s) => lift(at(h, s), l) - lift(at(c, s), l))))); }
    if (R.units === "liftdraws") { const ld = kinds("liftdraw"), of = (a, s) => ld.find((r) => r.arm === a && r.s === s); return AUDIT.map((_, l) => mean(LIFT_SEEDS.map((s) => of("HOMET", s).type[l] - of("HOMEP", s).type[l]))); }
    const td = kinds("tdraw"); return TT.HELD_A.map((_, l) => mean(TT.SEEDS.map((s) => { const r = td.find((x) => x.s === s)[set]; return r.cCorr[l] - r.tOwn[l]; })));
}
/** See the header. A failed check leaves every reading null. */
export function reading(lines, ALL) {
    const checks = checkRecords(lines, ALL), out = { checks, readings: null, survived: null };
    if (checks.length) return out;
    const readings = READINGS.map((R) => {
        if (R.units === "tdraws") { const sets = ["A", "B"].map((k) => { const m = lifeMeans(lines, R, k), t = signTest(m, 0); return { set: k, ...t, mean: mean(m), word: pick(t) }; });
            return { name: R.name, round: R.round, committed: R.word, sets, verdict: sets.every((x) => x.word === R.word) ? VERDICTS[0] : VERDICTS[1] }; }
        const m = lifeMeans(lines, R), t = signTest(m, 0), w = pick(t);
        return { name: R.name, round: R.round, committed: R.word, ...t, mean: mean(m), word: w, verdict: w === R.word ? VERDICTS[0] : VERDICTS[1] };
    });
    return { ...out, readings, survived: readings.filter((r) => r.verdict === VERDICTS[0]).map((r) => r.name) };
}
/** See the header. */
export function readingLines(R) {
    const out = [], e = (x) => x.toExponential(3), dir = (i) => ["BETTER/ABOVE", "WORSE/BELOW", "CANNOT"][i];
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: every committed file the readings rest on as committed, passing its own checks and giving the word registered against; every fly and draw its committed weights; every per-life mean the committed number to the bit; HOMEP draw 1 the same twice");
    out.push("", "reading  committed     with the life as the unit");
    for (const r of R.readings) {
        if (r.sets) out.push(`  ${r.name.padEnd(5)} ${dir(r.committed).padEnd(13)} ${r.sets.map((x) => `${x.set}: above ${x.above}, below ${x.below}, ties ${x.ties}, p ${e(x.p)}, ${dir(x.word)}`).join(" | ")}  -> ${r.verdict}`);
        else out.push(`  ${r.name.padEnd(5)} ${dir(r.committed).padEnd(13)} above ${r.above}, below ${r.below}, ties ${r.ties}, p ${e(r.p)}, mean ${e(r.mean)}: ${dir(r.word)}  -> ${r.verdict}`);
    }
    out.push("", `${R.survived.length} of ${R.readings.length} survive: ${R.survived.join(", ") || "none"}`);
    return out;
}
