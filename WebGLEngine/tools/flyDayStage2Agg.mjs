// WebGLEngine/tools/flyDayStage2Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCompass-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 9.
//
//   node tools/flyDayStage2Agg.mjs <key json> [<card json>]
//
// THE ONE READER OF STAGE 2 (section 9.3), committed before the registered runs. The key file is tools/flyDayOrientRun.mjs's; the card file is tools/ship/flyDay.mjs --stage 2's.
// The integrity checks come first: a failed check, or S1 missed, means nothing else is weighed. Then O, R, R3 (FAR), C1 and T (the card), the NEAR rows and NEAR's prediction, the reported rows S2, L, G, and the
// verdict for FAR. Every bound is flyDayCompass.DAY_ORIENT.bounds. The committed weights are checked against brain/flyCompassRound.jsonl (tools/flyDayOrientRun.committedWeights).
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import * as W from "../brain/flyDayCompass.mjs";
import { nearestRank, medianOf } from "./flyDayStage1Agg.mjs";
import { committedWeights, jobsOf } from "./flyDayOrientRun.mjs";

export const STAGE2 = Object.freeze({ ...W.DAY_ORIENT.bounds, ticks: 1500, scores: Object.freeze(["orient", "home"]), fields: Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]) });
const fin = (x) => typeof x === "number" && Number.isFinite(x), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const isPlastic = (r) => /^PLASTIC-\d+$/.test(r.fly);
const lifeOk = (x) => !!x && fin(x.orient) && x.orient >= -1 && x.orient <= 1 && fin(x.home) && x.home >= 0 && x.home <= 1 && fin(x.out) && x.out >= 0 && fin(x.closest) && x.closest >= 0 && fin(x.offset) && fin(x.wobble) && x.wobble >= 0;

/** The key file's problems (none: []). committed: committedWeights()'s { sha256, weights }. */
export function integrity(key, committed) {
    const bad = [];
    if (!key || key.round !== "fly-day-stage2" || key.section !== W.DAY_ORIENT.section || key.path !== "key") return ["not stage 2's key-path file (round fly-day-stage2, section 9, path key)"];
    if (key.tryout !== false) bad.push("a TRYOUT file: not the registered experiment");
    if (JSON.stringify(key.lives) !== JSON.stringify(W.DAY_ORIENT.lives)) bad.push("the lives are not the registered 100 (520000001 + 7919 k)");
    if (JSON.stringify(key.flies) !== JSON.stringify(W.FLIES)) bad.push(`the flies are not the registered ${W.FLIES.join(", ")}`);
    if (!committed || !key.compass || key.compass.sha256 !== committed.sha256) bad.push("the compass round's file is not the committed one");
    if (!committed || JSON.stringify(key.weights) !== JSON.stringify(committed.weights)) bad.push("the PLASTIC weights are not the committed records'");
    const jobs = jobsOf(W.FLIES, W.DAY_ORIENT.lives), res = Array.isArray(key.results) ? key.results : [];
    if (res.length !== jobs.length) bad.push(`${res.length} results (registered: ${jobs.length})`);
    else jobs.forEach((j, i) => {
        const r = res[i];
        if (!r || r.fly !== j.fly || r.seed !== j.seed) { if (bad.length < 12) bad.push(`result ${i} is not ${j.fly} at life ${j.seed}`); return; }
        for (const k of ["abstract", "formula", "far", "near"]) if (!lifeOk(r[k])) { if (bad.length < 12) bad.push(`${j.fly} at life ${j.seed}: ${k} is not a whole life`); }
    });
    const s2 = Array.isArray(key.s2) ? key.s2 : [];
    if (s2.length !== W.DAY_ORIENT.lives.length || s2.some((x, i) => !x || x.seed !== W.DAY_ORIENT.lives[i] || !fin(x.maxAbs))) bad.push("S2 is not there for every life, in order");
    return bad;
}
/** The card file's problems (none: []). */
export function cardIntegrity(card, committed) {
    const bad = [], L = W.DAY_ORIENT.card;
    if (!card || card.round !== "fly-day-stage2-card" || card.section !== W.DAY_ORIENT.section) return ["not stage 2's card file (round fly-day-stage2-card, section 9)"];
    if (card.tryout !== false) bad.push("a TRYOUT card file: not the registered run");
    if (card.arm !== L.arm || card.draw !== L.draw || card.size !== L.size) bad.push(`not the registered card run (arm ${L.arm}, PLASTIC draw ${L.draw}, cube ${L.size})`);
    if (!committed || JSON.stringify(card.weights) !== JSON.stringify(committed.weights[`PLASTIC-${L.draw}`])) bad.push("the card's weights are not PLASTIC draw 1's committed record's");
    const want = L.lives.map((k) => W.DAY_ORIENT.lives[k]), lives = Array.isArray(card.lives) ? card.lives : [];
    if (JSON.stringify(lives.map((x) => x && x.seed)) !== JSON.stringify(want)) bad.push(`the card's lives are not ${want.join(" and ")}`);
    for (const x of lives) {
        if (!x) continue;
        if (x.early || x.ticks !== STAGE2.ticks || !lifeOk(x)) bad.push(`card life ${x.seed} is not a whole life`);
        if (!Array.isArray(x.err) || x.err.length !== STAGE2.ticks || !x.err.every(fin)) bad.push(`card life ${x.seed}: not one key-path difference a tick`);
        if (!Array.isArray(x.ms) || x.ms.length !== STAGE2.ticks || !x.ms.every(fin)) bad.push(`card life ${x.seed}: not one clock reading a tick`);
        const every = STAGE2.ticks / STAGE2.every;
        if (!Array.isArray(x.full) || x.full.length !== every || x.full.some((f, i) => !f || f.t !== i * STAGE2.every || !fin(f.diff))) bad.push(`card life ${x.seed}: not the whole band on every ${STAGE2.every}th tick`);
    }
    if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(`the page reported errors: ${card.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

const same = (a, b, fields) => fields.every((f) => Object.is(a[f], b[f]));
/** S1 as registered (9.3): the orient and home scores of every formula life bit-equal to its abstract life's, and of OFF and TOLD in all four. `others`: the pairs that are equal on those two scores but not on
 *  every field (out, closest, offset, wobble), reported, not part of the rule. */
export function s1Of(key) {
    const miss = [], others = [];
    const pair = (r, k) => { if (!same(r[k], r.abstract, STAGE2.scores)) miss.push(`${r.fly} at ${r.seed}: ${k}`); else if (!same(r[k], r.abstract, STAGE2.fields)) others.push(`${r.fly} at ${r.seed}: ${k}`); };
    for (const r of key.results) { pair(r, "formula"); if (W.toldOf(r.fly) || r.fly === "OFF") for (const arm of W.DAY_ORIENT.arms) pair(r, arm); }
    return { held: miss.length === 0, miss, others };
}
/** One arm's O, R and R3 over the PLASTIC flies. */
export function armRows(key, arm, b = STAGE2) {
    const P = key.results.filter(isPlastic), o = { world: mean(P.map((r) => r[arm].orient)), abstract: mean(P.map((r) => r.abstract.orient)) }, h = { world: mean(P.map((r) => r[arm].home)), abstract: mean(P.map((r) => r.abstract.home)) };
    o.held = o.world >= o.abstract - b.delta; h.held = h.world >= h.abstract - b.delta;
    const r3 = { world: medianOf(P.map((r) => r[arm].home)), abstract: medianOf(P.map((r) => r.abstract.home)) }; r3.held = r3.world >= b.r3;
    return { n: P.length, O: o, R: h, R3: r3 };
}
/** C1 and T from the card file. */
export function cardRows(card, b = STAGE2) {
    const err = card.lives.flatMap((x) => x.err), full = card.lives.flatMap((x) => x.full.map((f) => f.diff)), ms = card.lives.flatMap((x) => x.ms);
    const c1 = { median: medianOf(err), p95: nearestRank(err, 0.95), max: Math.max(...err), fullMax: Math.max(...full), n: err.length, nFull: full.length };
    c1.held = c1.median <= b.c1 && c1.fullMax <= b.c1Full;
    const t = { software: card.software !== false, median: medianOf(ms), p95: nearestRank(ms, 0.95), n: ms.length };
    t.state = t.software ? "NOT READ" : t.median <= b.tMedian && t.p95 <= b.tP95 ? "HELD" : "MISSED";
    return { C1: c1, T: t };
}
/** The verdict for FAR (9.3). */
export function verdictOf({ s1, far, c1, t }) {
    if (!s1) return "NOT WEIGHED (S1 missed)";
    if (!far.O.held || !far.R.held || !far.R3.held || (c1 && !c1.held)) return "NOT SUPPORTED";
    if (!c1) return "INCOMPLETE (no card run: C1 not read)";
    if (t.state === "HELD") return "SUPPORTED";
    if (t.state === "NOT READ") return "OPEN (T waits for the rig)";
    return "NOT NAMED BY 9.3 (S1, O, R, R3 and C1 hold; T missed on the rig)";
}
const f3 = (x) => (fin(x) ? x.toFixed(4) : String(x)), dg = (x) => (fin(x) ? x.toFixed(1) : String(x));
/** All the rows as lines, and the parts. */
export function rows(key, card, committed) {
    const lines = [], bad = integrity(key, committed), cbad = card ? cardIntegrity(card, committed) : [];
    if (bad.length) { lines.push("THE KEY FILE'S CHECKS FAILED, AND NOTHING IS WEIGHED:"); for (const x of bad) lines.push("  " + x); return { lines, verdict: "NOT WEIGHED (the checks failed)", checks: bad }; }
    if (cbad.length) { lines.push("THE CARD FILE'S CHECKS FAILED: C1 and T are not weighed:"); for (const x of cbad) lines.push("  " + x); }
    const s1 = s1Of(key);
    lines.push(`S1: ${s1.held ? "HELD" : "MISSED"} -- the formula world's orient and home scores bit-equal to homeEnv's life for every fly at every life (${key.results.length}); OFF and TOLD bit-equal in all four${s1.held ? "" : `; first misses: ${s1.miss.slice(0, 5).join(", ")}`}`);
    lines.push(`  (reported) the same pairs on every field (out, closest, offset, wobble too): ${s1.others.length ? `${s1.others.length} differ, first ${s1.others.slice(0, 3).join(", ")}` : "all equal"}`);
    if (!s1.held) { lines.push("VERDICT: NOT WEIGHED (S1 missed)"); return { lines, verdict: "NOT WEIGHED (S1 missed)", checks: [], s1 }; }
    const s2max = Math.max(...key.s2.map((x) => x.maxAbs)), s2worst = key.s2.find((x) => x.maxAbs === s2max);
    lines.push(`S2 (reported): ${s2max <= STAGE2.s2 ? "HELD" : "MISSED"} -- the ring view at the door against the formula, FAR: max abs difference ${f3(s2max)} at life ${s2worst.seed} (peak ${f3(s2worst.peak)}); bound ${STAGE2.s2}`);
    const far = armRows(key, "far"), near = armRows(key, "near");
    const rowLine = (name, x, what) => `${name}: ${x.held ? "HOLDS" : "MISSES"} -- ${what}: world ${f3(x.world)}, abstract ${f3(x.abstract)}, difference ${f3(x.world - x.abstract)} (bound -${STAGE2.delta})`;
    lines.push(rowLine("O", far.O, `FAR, the orient score, mean of ${far.n} PLASTIC lives`), rowLine("R", far.R, "FAR, the home score"));
    lines.push(`R3: ${far.R3.held ? "HOLDS" : "MISSES"} -- FAR, the median home score ${f3(far.R3.world)} (bound ${STAGE2.r3}); the abstract life's median ${f3(far.R3.abstract)}`);
    let c1 = null, t = null;
    if (card && !cbad.length) {
        ({ C1: c1, T: t } = cardRows(card));
        lines.push(`C1: ${c1.held ? "HOLDS" : "MISSES"} -- the card against the key path at the card's own pose, ${c1.n} ticks: median of the per-tick max abs difference ${f3(c1.median)} (bound ${STAGE2.c1}), p95 ${f3(c1.p95)}, max ${f3(c1.max)}; the whole band against the skipping band on ${c1.nFull} ticks: max ${c1.fullMax.toExponential(2)} (bound ${STAGE2.c1Full})`);
        lines.push(`T (rig only): ${t.state} -- ${t.software ? "a software adapter; for information only: " : ""}median ${t.median.toFixed(2)} ms, p95 ${t.p95.toFixed(2)} ms a tick over ${t.n} ticks (bounds ${STAGE2.tMedian} and ${STAGE2.tP95} ms); adapter ${card.adapter || "?"}`);
        for (const x of card.lives) { const k = key.results.find((r) => r.fly === `PLASTIC-${W.DAY_ORIENT.card.draw}` && r.seed === x.seed); lines.push(`  card life ${x.seed}: orient ${f3(x.orient)}, home ${f3(x.home)}; the key path's same life: orient ${f3(k.far.orient)}, home ${f3(k.far.home)}`); }
    } else lines.push(`C1: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`, `T: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`);
    lines.push(rowLine("O_N", near.O, "NEAR, the orient score"), rowLine("R_N", near.R, "NEAR, the home score"));
    lines.push(`R3_N: ${near.R3.held ? "HOLDS" : "MISSES"} -- NEAR, the median home score ${f3(near.R3.world)} (bound ${STAGE2.r3}); the abstract life's median ${f3(near.R3.abstract)}`);
    const came = !near.O.held || !near.R.held;
    lines.push(`NEAR's prediction (O_N or R_N misses): ${came ? "CAME" : "DID NOT COME"}`);
    const P = key.results.filter(isPlastic), mL = (arm, f) => mean(P.map((r) => r[arm][f])), absOff = (arm) => medianOf(P.map((r) => Math.abs(r[arm].offset)));
    const wob = { abstract: mL("abstract", "wobble"), far: mL("far", "wobble"), near: mL("near", "wobble") };
    lines.push(`L (reported): the heading error over ticks 500 to 999 of the ${P.length} PLASTIC lives. Offset (each life's circular mean): mean abstract ${dg(mL("abstract", "offset"))}, FAR ${dg(mL("far", "offset"))}, NEAR ${dg(mL("near", "offset"))} deg; median of its size abstract ${dg(absOff("abstract"))}, FAR ${dg(absOff("far"))}, NEAR ${dg(absOff("near"))} deg`);
    lines.push(`  wobble (each life's circular spread), mean: abstract ${dg(wob.abstract)}, FAR ${dg(wob.far)}, NEAR ${dg(wob.near)} deg; FAR's ${Math.abs(wob.far - wob.abstract) <= 2 ? "within" : "not within"} 2 deg of the abstract's (the forecast's test)`);
    const of = (fly, arm, f) => mean(key.results.filter((r) => r.fly === fly).map((r) => r[arm][f]));
    const gO = far.O.world - of("OFF", "far", "orient"), gH = far.R.world - of("OFF", "far", "home");
    lines.push(`G (reported): FAR PLASTIC against vision off: orient ${f3(gO)}, home ${f3(gH)} (${gO > 0 && gH > 0 ? "above on both" : "not above on both"}); the hand rule: orient abstract ${f3(of("HAND", "abstract", "orient"))}, FAR ${f3(of("HAND", "far", "orient"))}, NEAR ${f3(of("HAND", "near", "orient"))}; home abstract ${f3(of("HAND", "abstract", "home"))}, FAR ${f3(of("HAND", "far", "home"))}, NEAR ${f3(of("HAND", "near", "home"))}; told: home ${f3(of("TOLD", "abstract", "home"))}`);
    const cm = (a) => a.map((x) => x * W.DAY_ORIENT.stepCm);
    for (const arm of ["abstract", "far", "near"]) { const cl = cm(P.map((r) => r[arm].closest)), out = cm(P.map((r) => r[arm].out)); lines.push(`  ${arm}: the closest approach after tick 1000, median ${medianOf(cl).toFixed(2)} cm, p90 ${nearestRank(cl, 0.9).toFixed(2)} cm; the distance out at tick 1000, median ${medianOf(out).toFixed(2)} cm`); }
    const verdict = card && cbad.length && far.O.held && far.R.held && far.R3.held ? "INCOMPLETE (the card file failed its checks: C1 not read)" : verdictOf({ s1: s1.held, far, c1, t });
    lines.push(`VERDICT (FAR, the demo's world): ${verdict}`);
    return { lines, verdict, checks: cbad, s1, far, near, c1, t, came, wob };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [kf, cf] = process.argv.slice(2);
    if (!kf) { console.error("usage: node tools/flyDayStage2Agg.mjs <key json> [<card json>]"); process.exit(2); }
    const key = JSON.parse(fs.readFileSync(kf, "utf8")), card = cf ? JSON.parse(fs.readFileSync(cf, "utf8")) : null;
    for (const l of rows(key, card, committedWeights()).lines) console.log(l);
}
