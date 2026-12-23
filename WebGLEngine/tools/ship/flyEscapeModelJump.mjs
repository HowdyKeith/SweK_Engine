// WebGLEngine/tools/ship/flyEscapeModelJump.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE THE PUBLISHED GIANT FIBER MODEL'S LEAD COMES FROM (escape round 26 of this series; registered in brain/FLY_ESCAPE_MODEL_JUMP_WIP.md before this file existed). Rounds 23 and 24's trained flies
// (tools/ship/flyEscapeTakeoffTrained.mjs, tools/ship/flyEscapeTakeoffLong.mjs), from their committed weights, the model fly (round 19's gfFly at 1.2 mV and 10 ms) and the reflex, flown in the take-off
// scene on 400 fresh lives. Each tick is put in a kind by the mover in sight at its start (strike, pass, none); a fly's ticks away and jumps of each kind, and its distance from a strike on each jump,
// are its means per life. K1-K3 are each round's flies' away ticks on strikes, passes and no mover against the model's, the exact sign test, alpha 0.01, a word on both rounds. The command is
// tools/ship/takeFlyEscapeModelJump.mjs.
//
//   C23, TL, KINDS, LIVES, RESULTS, TL_SHA256, ALPHA, WORDS, MODEL, AUDIT_ROWS
//   flightOf(act, seeds)             { score, caught, lives, away, jumps (each by kind, a life's mean), strikes, passes (a life's mean), dist (the mean distance at a strike jump, or null) }
//   flyOf(round, s, lines)           a trained fly's act from its committed record
//   runAll(r23lines, tllines)        every record of the round, in order
//   checkRecords(lines, r23lines, r23sha, tllines, tlsha), reading(...same), readingLines(R), parseArgs(argv)
"use strict";
import * as C23 from "./flyEscapeTakeoffTrained.mjs";
import * as TL from "./flyEscapeTakeoffLong.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { EscapeEnv, RULES } from "../../brain/rl/escapeEnv.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { signTest } from "./voxelHome.mjs";
import { pairWord } from "./flyGainSetOff.mjs";

export { C23, TL };
export const KINDS = Object.freeze(["strike", "pass", "none"]), RESULTS = "brain/flyEscapeModelJumpRound.jsonl", ALPHA = 0.01;
export const LIVES = Object.freeze(Array.from({ length: 400 }, (_, k) => 3000001 + 7919 * k));
export const TL_SHA256 = "0879cb2469ca93d7f1ba9a6863241c464b02957de25b35ae2b94d9a6692cf6b1", MODEL = C23.MODEL;
/** The flights held to their committed audit scores: [who, round, draw]. */
export const AUDIT_ROWS = Object.freeze([["model", 0, 0], ["reflex", 0, 0], ["fly", 23, 1001], ["fly", 24, 1301], ["fly", 24, 1348]]);
const three = (k) => Object.freeze([`THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ${k}`, `THE TRAINED FLIES ARE AWAY SHORTER THAN THE MODEL ${k}`, "CANNOT BE TOLD"]);
export const WORDS = Object.freeze({ K1: three("ON STRIKES"), K2: three("ON PASSES"), K3: three("WITH NO MOVER") });
const MAX = C23.RECIPE.maxSteps, J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length, Q = { K1: "strike", K2: "pass", K3: "none" };

/** The factory's audit loop in the take-off scene, with each tick counted by the mover in sight at its start. `act` is act(obs, env). */
export function flightOf(act, seeds = LIVES, scene = {}) {   // 2026-12-23 (escape round 34): `scene` is more of the scene's options, for a fly told more; without it nothing changes
    const env = new EscapeEnv({ maxSteps: MAX, takeoff: true, ...scene }), away = { strike: 0, pass: 0, none: 0 }, jumps = { strike: 0, pass: 0, none: 0 }, d = []; let sum = 0, caught = 0, strikes = 0, passes = 0;
    for (const seed of seeds) {
        let o = env.reset(seed), done = false, ret = 0;
        while (!done) {
            const m = env.mover, kind = m ? m.kind : "none", dist = m ? Math.hypot(m.x - env.x, m.z - env.z) : null, was = env.away > 0;
            const r = env.step(act(o, env)); ret += r.reward; o = r.obs; done = r.done;
            if (env.away > 0) { away[kind]++; if (!was) { jumps[kind]++; if (kind === "strike") d.push(dist); } }
        }
        sum += ret; if (env.caught) caught++;
        for (const x of env.log) { if (x.kind === "strike") strikes++; else passes++; }
    }
    const n = seeds.length, per = (o) => Object.fromEntries(KINDS.map((k) => [k, o[k] / n]));
    return { score: sum / n, caught, lives: n, away: per(away), jumps: per(jumps), strikes: strikes / n, passes: passes / n, dist: d.length ? meanOf(d) : null };
}
const roundOf = (r) => (r === 23 ? C23 : r === 24 ? TL : null);
/** A trained fly's act from its committed record in `lines` (its round's results). */
export function flyOf(round, s, lines) {
    const rec = lines.find((x) => x.kind === "draw" && x.s === s), R = roundOf(round);
    if (!rec || !R) throw new Error(`flyEscapeModelJump.flyOf: no committed fly of round ${round} draw ${s}`);
    const p = R.ROUND.policyOf("GF", s); p.setParams(unpackWeights(rec.weights)); return { act: (o) => p.act(o), rec };
}
/** Every record of the round, in order: the audit rows, the model, the reflex, the 96 flies, the recheck. */
export function runAll(r23lines, tllines, seeds = LIVES) {
    const linesOf = (r) => (r === 23 ? r23lines : tllines), fl = r23lines.find((x) => x.kind === "floors"), out = [];
    const rows = AUDIT_ROWS.map(([who, r, s]) => { if (who === "model") return { who, loop: flightOf(gfFly(MODEL.volts, MODEL.tick), C23.ROUND.AUDIT).score, committed: fl.model.score };
        if (who === "reflex") return { who, loop: flightOf(RULES.reflex, C23.ROUND.AUDIT).score, committed: fl.reflex.score };
        const f = flyOf(r, s, linesOf(r)); return { who: `round ${r} draw ${s}`, loop: flightOf(f.act, C23.ROUND.AUDIT).score, committed: f.rec.score }; });
    out.push({ kind: "audit", rows });
    out.push({ kind: "model", ...flightOf(gfFly(MODEL.volts, MODEL.tick), seeds) });
    out.push({ kind: "reflex", ...flightOf(RULES.reflex, seeds) });
    for (const [r, R] of [[23, C23], [24, TL]]) for (const s of R.DRAWS) { const f = flyOf(r, s, linesOf(r)); out.push({ kind: "fly", round: r, s, weightsHash: f.rec.weightsHash, ...flightOf(f.act, seeds) }); }
    { const f = flyOf(24, TL.DRAWS[0], tllines); out.push({ kind: "recheck", round: 24, s: TL.DRAWS[0], weightsHash: f.rec.weightsHash, ...flightOf(f.act, seeds) }); }
    return out;
}
const okFlight = (r) => r && r.lives === LIVES.length && Number.isFinite(r.score) && Number.isInteger(r.caught) && KINDS.every((k) => Number.isFinite(r.away?.[k]) && r.away[k] >= 0 && Number.isFinite(r.jumps?.[k]) && r.jumps[k] >= 0) &&
    Number.isFinite(r.strikes) && Number.isFinite(r.passes) && (r.dist === null || Number.isFinite(r.dist));
/** See the header: [] when both rounds' files are the committed ones, every fly is there once from its committed weights, the model and the reflex once, every flight whole on 400 lives, the loop's
 *  audit scores the committed ones, and the recheck the same. */
function checkRecords(lines, r23lines, r23sha, tllines, tlsha) {
    const bad = [];
    if (r23sha !== TL.C23_SHA256) bad.push(`round 23's results file is not the one committed (sha256 ${TL.C23_SHA256.slice(0, 16)}...)`);
    if (tlsha !== TL_SHA256) bad.push(`round 24's results file is not the one committed (sha256 ${TL_SHA256.slice(0, 16)}...)`);
    if (bad.length) return bad;
    for (const r of lines) if (!r || !["audit", "model", "reflex", "fly", "recheck"].includes(r.kind)) bad.push("a record of no registered kind");
    const fl = lines.filter((r) => r && r.kind === "fly");
    for (const [rn, R, L] of [[23, C23, r23lines], [24, TL, tllines]]) for (const s of R.DRAWS) {
        const c = fl.filter((r) => r.round === rn && r.s === s), com = L.find((x) => x.kind === "draw" && x.s === s);
        if (c.length !== 1) { bad.push(`round ${rn} draw ${s} is there ${c.length} times (once is registered)`); continue; }
        if (!com || c[0].weightsHash !== com.weightsHash) bad.push(`round ${rn} draw ${s} is not its committed weights`);
        if (!okFlight(c[0])) bad.push(`round ${rn} draw ${s}'s flight is not whole on ${LIVES.length} lives`);
    }
    if (fl.some((r) => ![23, 24].includes(r.round) || !roundOf(r.round).DRAWS.includes(r.s))) bad.push("a fly of no registered round or draw");
    for (const k of ["model", "reflex"]) { const x = lines.filter((r) => r && r.kind === k); if (x.length !== 1 || !okFlight(x[0])) bad.push(`the ${k} fly's flight is not there once, whole`); }
    const au = lines.filter((r) => r && r.kind === "audit");
    if (au.length !== 1 || !Array.isArray(au[0].rows) || au[0].rows.length !== AUDIT_ROWS.length || !au[0].rows.every((x) => Number.isFinite(x.loop) && x.loop === x.committed)) bad.push("this loop's audit scores are not the committed ones (the model, the reflex and three flies)");
    const re = lines.filter((r) => r && r.kind === "recheck"), first = fl.find((r) => r.round === 24 && r.s === TL.DRAWS[0]);
    if (re.length !== 1 || !first || J({ ...re[0], kind: "fly" }) !== J(first)) bad.push(`round 24 draw ${TL.DRAWS[0]} flown a second time is not there once, the same`);
    return bad;
}
const pick = (w, more, less) => (more ? 0 : less ? 1 : 2);
/** See the header. A failed check leaves the tests null. */
export function reading(lines, r23lines, r23sha, tllines, tlsha) {
    const checks = checkRecords(lines, r23lines, r23sha, tllines, tlsha);
    if (checks.length) return { checks, K: null };
    const model = lines.find((r) => r.kind === "model"), reflex = lines.find((r) => r.kind === "reflex"), of = (rn) => lines.filter((r) => r.kind === "fly" && r.round === rn).sort((a, b) => a.s - b.s);
    const K = Object.fromEntries(Object.entries(Q).map(([q, kind]) => { const by = [23, 24].map((rn) => { const t = signTest(of(rn).map((r) => r.away[kind]), model.away[kind]); return { ...t, word: pick(null, t.p <= ALPHA && t.above > t.below, t.p <= ALPHA && t.below > t.above) }; });
        return [q, { by, word: pairWord(by[0], by[1]) }]; }));
    const all = [...of(23), ...of(24)], gap = Object.fromEntries(KINDS.map((k) => [k, meanOf(all.map((r) => r.away[k])) - model.away[k]])), tot = KINDS.reduce((s, k) => s + gap[k], 0);
    const largest = KINDS.reduce((a, k) => (gap[k] > gap[a] ? k : a), KINDS[0]);
    const group = (v) => ({ n: v.length, score: meanOf(v.map((r) => r.score)), caught: v.reduce((s, r) => s + r.caught, 0), away: Object.fromEntries(KINDS.map((k) => [k, meanOf(v.map((r) => r.away[k]))])), jumps: Object.fromEntries(KINDS.map((k) => [k, meanOf(v.map((r) => r.jumps[k]))])),
        strikes: meanOf(v.map((r) => r.strikes)), passes: meanOf(v.map((r) => r.passes)), dist: (() => { const x = v.map((r) => r.dist).filter((y) => y !== null); return x.length ? meanOf(x) : null; })() });
    return { checks, K, gap, total: tot, share: Object.fromEntries(KINDS.map((k) => [k, gap[k] / tot])), largest, groups: { "round 23": group(of(23)), "round 24": group(of(24)), model: group([model]), reflex: group([reflex]) } };
}
export function readingLines(R) {
    const out = [], f = (x) => (x === null ? "  -   " : x.toFixed(4)), w = ["LONGER", "SHORTER", "CANNOT"], e = (x) => x.toExponential(3);
    if (R.checks.length) { out.push("A CHECK FAILED, AND THE READING IS NOT WEIGHED:"); for (const c of R.checks) out.push("  " + c); return out; }
    out.push(`the checks hold: both rounds' files as committed; 96 trained flies once each from their committed weights, the model and the reflex, each on ${LIVES.length} fresh lives; this loop's audit scores the committed ones; round 24 draw ${TL.DRAWS[0]} the same twice`);
    out.push("group      score   caught  away a life: strike  pass    none     jumps a life: strike  pass    none     strikes passes  distance at a strike jump");
    for (const [g, x] of Object.entries(R.groups)) out.push(`${g.padEnd(9)}  ${f(x.score)}  ${String(x.caught).padStart(4)}    ${f(x.away.strike)}  ${f(x.away.pass)}  ${f(x.away.none)}   ${f(x.jumps.strike)}  ${f(x.jumps.pass)}  ${f(x.jumps.none)}   ${f(x.strikes)}  ${f(x.passes)}  ${f(x.dist)}`);
    for (const q of ["K1", "K2", "K3"]) { const k = R.K[q]; k.by.forEach((t, i) => out.push(`${q} (round ${i ? 24 : 23}'s flies against the model, away ${Q[q] === "none" ? "with no mover" : "on " + Q[q] + "s"}): ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${e(t.p)} ${w[t.word]}`)); out.push(`  ${WORDS[q][k.word]}`); }
    out.push("  (three questions at alpha 0.01 each, a word on both rounds, no correction across them)");
    out.push(`the gap in ticks away a life, all 96 trained flies less the model: strike ${f(R.gap.strike)} (${(100 * R.share.strike).toFixed(1)}%), pass ${f(R.gap.pass)} (${(100 * R.share.pass).toFixed(1)}%), none ${f(R.gap.none)} (${(100 * R.share.none).toFixed(1)}%); total ${f(R.total)}; the largest part: ${R.largest}`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv;
    if ((cmd === "run" || cmd === "read") && rest.length === 0) return { cmd };
    return null;
}
