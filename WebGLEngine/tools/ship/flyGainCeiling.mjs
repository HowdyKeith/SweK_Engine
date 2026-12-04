// WebGLEngine/tools/ship/flyGainCeiling.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CEILING, TWO ROOMS, OR A COST ON THE LIVES THE FLY HOMES WELL ON, AS ARITHMETIC (registered in brain/FLY_GAIN_CEILING_WIP.md before this file existed). C26 (the 48 committed
// flies, the corrected tally less the fly's own, 26-type scene) flown a life at a time on G3 and G4 (1,200 fresh lives each) exactly as the many-lives and fresh-pair rounds flew
// them (PG.flySet); on G3 also the audit's tie lives. On each set, two ways round (even draws measured and odd classify, then the swap): a life's class is its classifying flies'
// mean own home cut at the set's median (lower 600 LOW, upper 600 HIGH, a tie HIGH); on the measured flies, a life's gain, win, loss, up-room (1 - own) and down-room (own). A
// half's win share = mean win / mean up-room, loss share = mean loss / mean down-room; each statistic the mean of its two ways round. T1 the HIGH half's mean gain, T2 D_loss =
// loss share HIGH - LOW, a percentile 99% bootstrap over lives (100,000 resamples, mulberry32 seed 20261206, G3 then G4, one resample for every statistic and both ways).
// The command is tools/ship/takeFlyGainCeiling.mjs.
//
//   G3, G4, SETS, SEED, B, RESULTS, AUDIT_SHA256, TIE, RECHECK, WORDS
//   flyCeiling(arm, s, k, F)            { kind: "fly", arm, s, set: k, weightsHash, corr, own, tie? }   the many-lives round's flight on G_{k+2}
//   checkRecords(lines, ALL, auditFile)  [] when every fly is there once on each set, as committed, every home in [0, 1], the tie the audit's, the recheck the same
//   ways(lines, k), statsOn(Ws, idx), bootSet(Ws, rng), setWord(s), wordOf(sets), reading(lines, ALL, auditFile), readingLines(R), parseArgs(argv)
"use strict";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as W from "./flyGainWhichLives.mjs";

export const G3 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 320000001 + 7919 * k)), G4 = Object.freeze(Array.from({ length: 1200 }, (_, k) => 330000001 + 7919 * k));
export const SETS = Object.freeze({ 1: G3, 2: G4 }), SEED = 20261206, B = 100000, RESULTS = "brain/flyGainCeilingRound.jsonl", AUDIT_SHA256 = PG.AUDIT_SHA256, TIE = 3, RECHECK = 50;
export const WORDS = Object.freeze(["THE CORRECTION COSTS THE LIVES IT FINDS HOMED", "TWO ROOMS, NO EXTRA COST TOLD", "SPARES THEM", "CANNOT BE TOLD"]);
export const ARMS = PG.ARMS, SEEDS = PG.SEEDS, fileOf = M.fileOf;
const J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, N_LIVES = 1200;
const setName = (k) => `G${k + 2}`;

/** One committed fly on G3 (k 1) or G4 (k 2) as the many-lives round flew its sets; on G3 also the audit's tie lives. */
export function flyCeiling(arm, s, k, F, lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null) { return PG.flySet(arm, s, k, F, lives, tie); }

const okArr = (v, n) => Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && x >= 0 && x <= 1);
/** See the header. ALL is the audit library's loadFiles; auditFile { sha256, lines } its committed results file. */
export function checkRecords(lines, ALL, auditFile) {
    if (!auditFile || auditFile.sha256 !== AUDIT_SHA256) return [`the audit's results file is not the one committed (sha256 ${AUDIT_SHA256.slice(0, 16)}...)`];
    const pre = A.checkRecords([], ALL).filter((m) => !/is there 0 times|not there once/.test(m));
    if (pre.length) return [`a committed file the flights rest on does not pass: ${pre[0]}`];
    const bad = [], F = A.flightF(ALL), fl = lines.filter((r) => r && r.kind === "fly");
    for (const arm of ARMS) for (const s of SEEDS) for (const k of [1, 2]) { const c = fl.filter((r) => r.arm === arm && r.s === s && r.set === k).length; if (c !== 1) bad.push(`${arm} draw ${s} on ${setName(k)} is there ${c} times (once is registered)`); }
    for (const r of lines) {
        if (!r || !["fly", "recheck"].includes(r.kind)) { bad.push("a record of no registered kind"); continue; }
        if (r.kind === "recheck") continue;
        const id = `${r.arm} draw ${r.s} on ${setName(r.set)}`; let c = null; try { c = N.committedOf(r.arm, r.s, F); } catch { c = null; }
        if (!c || ![1, 2].includes(r.set)) { bad.push(`${id} is not a registered fly`); continue; }
        if (r.weightsHash !== c.weightsHash) bad.push(`${id} is not its arm's committed weights`);
        if (!okArr(r.corr, N_LIVES) || !okArr(r.own, N_LIVES)) bad.push(`${id} does not hold a home in [0, 1] for every life in both ways`);
        if (r.set === 1) { const a = auditFile.lines.find((x) => x.kind === "fly" && x.arm === r.arm && x.s === r.s);
            if (!r.tie || !a || J(r.tie.corr) !== J(a.held.corrType.slice(0, TIE)) || J(r.tie.own) !== J(a.held.ownType.slice(0, TIE))) bad.push(`${id}: its tie lives are not the audit's committed homes to the bit (NOT THE SAME FLIGHT)`); }
        else if (r.tie !== undefined) bad.push(`${id} carries a tie, which only G3 does`);
    }
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.arm === "HOMEP" && r.s === SEEDS[0] && r.set === 1);
    if (re.length !== 1 || !first || J(re[0].corr) !== J(first.corr.slice(0, RECHECK)) || J(re[0].own) !== J(first.own.slice(0, RECHECK))) bad.push(`HOMEP draw ${SEEDS[0]} flown a second time on G3's first ${RECHECK} lives is not there once with the same homes`);
    return bad;
}

/** The two ways round on set k: for each, every life's class (true HIGH) from the classifying flies and its gain, win, loss, up-room and down-room on the measured flies. */
export function ways(lines, k) {
    const u = lines.filter((r) => r && r.kind === "fly" && r.set === k), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const per = (us, f) => Float64Array.from({ length: N_LIVES }, (_, l) => us.reduce((s, r) => s + f(r, l), 0) / us.length);
    return [[ev, od], [od, ev]].map(([meas, cls]) => {
        const own = per(cls, (r, l) => r.own[l]), cut = [...own].sort((a, b) => a - b)[N_LIVES / 2], high = Uint8Array.from(own, (o) => (o >= cut ? 1 : 0));
        return { high, cut, gain: per(meas, (r, l) => r.corr[l] - r.own[l]), win: per(meas, (r, l) => Math.max(0, r.corr[l] - r.own[l])),
                 loss: per(meas, (r, l) => Math.max(0, r.own[l] - r.corr[l])), up: per(meas, (r, l) => 1 - r.own[l]), down: per(meas, (r, l) => r.own[l]), units: [meas.length, cls.length] };
    });
}
/** The statistics on the lives `idx` (a resample, or every life once): each the mean of its two ways round. */
export function statsOn(Ws, idx) {
    const one = (w) => { const s = [new Float64Array(6), new Float64Array(6)];   // per half: n, gain, win, loss, up, down
        for (let t = 0; t < idx.length; t++) { const i = idx[t], h = s[w.high[i]]; h[0]++; h[1] += w.gain[i]; h[2] += w.win[i]; h[3] += w.loss[i]; h[4] += w.up[i]; h[5] += w.down[i]; }
        const half = (h) => ({ n: h[0], gain: h[1] / h[0], winShare: h[2] / h[4], lossShare: h[3] / h[5] });
        const lo = half(s[0]), hi = half(s[1]); return { lo, hi, t1: hi.gain, dLoss: hi.lossShare - lo.lossShare, dWin: hi.winShare - lo.winShare }; };
    const a = one(Ws[0]), b = one(Ws[1]), avg = (f) => (f(a) + f(b)) / 2;
    return { t1: avg((x) => x.t1), dLoss: avg((x) => x.dLoss), dWin: avg((x) => x.dWin),
             lo: { gain: avg((x) => x.lo.gain), winShare: avg((x) => x.lo.winShare), lossShare: avg((x) => x.lo.lossShare) },
             hi: { gain: avg((x) => x.hi.gain), winShare: avg((x) => x.hi.winShare), lossShare: avg((x) => x.hi.lossShare) }, ways: [a, b] };
}
const ALL_IDX = Uint32Array.from({ length: N_LIVES }, (_, i) => i);
/** B resamples of the set's lives from rng, one per resample for every statistic; the percentile 99% interval of each (M.bootstrap's convention: the 500th and 99,501st of 100,000). */
export function bootSet(Ws, rng, b = B) {
    const t1 = new Float64Array(b), dl = new Float64Array(b), dw = new Float64Array(b), idx = new Uint32Array(N_LIVES);
    for (let r = 0; r < b; r++) { for (let i = 0; i < N_LIVES; i++) idx[i] = Math.floor(rng() * N_LIVES); const s = statsOn(Ws, idx); t1[r] = s.t1; dl[r] = s.dLoss; dw[r] = s.dWin; }
    const ci = (v) => { v.sort(); const lo = Math.round(0.005 * b) - 1, hi = Math.round(0.995 * b); return { lo: v[Math.max(0, lo)], hi: v[Math.min(b - 1, hi)] }; };
    return { t1: ci(t1), dLoss: ci(dl), dWin: ci(dw) };
}
/** A set's two calls: c1, T1 below zero (0) or not (1); c2, T2 COSTS (0), SPARES (1) or neither (2). */
export function setWord(s) { return { c1: s.ci.t1.hi < 0 ? 0 : 1, c2: s.ci.dLoss.lo > 0 ? 0 : s.ci.dLoss.hi < 0 ? 1 : 2 }; }
/** The pair's word (an index of WORDS) from its two sets' calls; the two-sets rule. */
export function wordOf(sets) {
    if (sets.length !== 2) return 3;
    const c = sets.map(setWord), t1Both = c.every((x) => x.c1 === 0);
    if (t1Both && c.every((x) => x.c2 === 0)) return 0;
    if (c.every((x) => x.c2 === 1)) return 2;
    if (t1Both && c.every((x) => x.c2 !== 0)) return 1;
    return 3;
}

/** See the header. A failed check leaves the reading null. */
export function reading(lines, ALL, auditFile) {
    const checks = checkRecords(lines, ALL, auditFile), out = { checks, sets: null };
    if (checks.length) return out;
    const rng = M.mulberry32(SEED);
    const sets = [1, 2].map((k) => {
        const Ws = ways(lines, k), point = statsOn(Ws, ALL_IDX), ci = bootSet(Ws, rng);
        const u = lines.filter((r) => r.kind === "fly" && r.set === k), gain = Array.from({ length: N_LIVES }, (_, l) => u.reduce((s, r) => s + r.corr[l] - r.own[l], 0) / u.length);
        const t = M.tTest(gain), sp = W.split(lines, "C26", k), sl = W.ols(sp.own, sp.gain);
        const ws = (point.lo.winShare + point.hi.winShare) / 2, ls = (point.lo.lossShare + point.hi.lossShare) / 2;
        return { set: k, name: setName(k), ...point, ci, gainMean: t.mean, gainT: t.t, gainP: t.p, slope: sl.b, slopeT: sl.t, crossing: ws / (ws + ls), units: Ws[0].units, ...setWord({ ci }) };
    });
    return { ...out, sets, word: wordOf(sets) };
}
export function readingLines(R) {
    const out = [], f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), iv = (c) => `[${f(c.lo)}, ${f(c.hi)}]`, e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push("the checks hold: the audit's file as committed and the files the flights rest on passing their rounds' checks; 48 flies on both sets once each, their committed weights, a home in [0, 1] for every life; the tie lives the audit's committed homes to the bit; HOMEP draw 1 the same twice");
    for (const s of R.sets) {
        out.push(`  ${s.name}: T1 the HIGH half's gain ${f(s.t1)} 99% ${iv(s.ci.t1)} ${["BELOW ZERO", "not below zero"][s.c1]}; T2 D_loss ${f(s.dLoss)} 99% ${iv(s.ci.dLoss)} ${["COSTS", "SPARES", "neither"][s.c2]}`);
        out.push(`      described: LOW gain ${f(s.lo.gain)}, win share ${s.lo.winShare.toFixed(4)}, loss share ${s.lo.lossShare.toFixed(4)}; HIGH gain ${f(s.hi.gain)}, win share ${s.hi.winShare.toFixed(4)}, loss share ${s.hi.lossShare.toFixed(4)}; D_win ${f(s.dWin)} 99% ${iv(s.ci.dWin)}`);
        out.push(`      described: mean gain ${f(s.gainMean)} (t ${s.gainT.toFixed(2)}, p ${e(s.gainP)}); gain on own home slope ${f(s.slope)} (t ${s.slopeT.toFixed(2)}); the two-rooms line crosses zero at own home ${s.crossing.toFixed(3)}`);
    }
    out.push(`-> ${WORDS[R.word]}`);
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
