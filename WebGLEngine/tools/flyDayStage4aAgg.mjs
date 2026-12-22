// WebGLEngine/tools/flyDayStage4aAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayChase-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 11.
//
//   node tools/flyDayStage4aAgg.mjs <key json> [<card json>]
//
// THE ONE READER OF STAGE 4a (section 11.3), committed before the registered runs. The key file is tools/flyDayChaseRun.mjs's; the card file is tools/ship/flyDay.mjs --stage 4a's.
// The integrity checks come first: a failed check, or S1 missed, means nothing else is weighed. Then CHASE and NULL, C1' (11.7's amendment: the page against the key file's card block, the calls and
// the integer scores exact and the continuous values within 1e-9) with C1 as first registered (bit for bit) reported beside it, the registered predictions FLAT,
// SINE, SCR, ORI, SHUF, DELAY and ACQ, the reported rows, and the verdict. IN FRONT is an arm's in-front ticks over its scored ticks, pooled over the 200 lives; an arm of 12 seeds scores its seeds'
// mean. Every bound is flyDayChase.DAY_CHASE.bounds.
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import * as C from "../brain/flyDayChase.mjs";

const D = C.DAY_CHASE;
export const STAGE4A = Object.freeze({ ...D.bounds, delays: D.delays, delay: D.delay, scored: D.ticks - D.scoredFrom });
/** The arms as the rows name them: the single wirings, and the two families of 12 seeds. */
export const BASES = Object.freeze(["fly:medial", "fly:lateral", "flat", "sine", "scrambled", "shuffled", "none"]);
const fin = (x) => typeof x === "number" && Number.isFinite(x), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, int = Number.isInteger;
const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; };
const COLS = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least", "passer"]);
const SCORE_FIELDS = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const lifeOk = (a, i) => int(a.inFront[i]) && a.inFront[i] >= 0 && a.scored[i] === STAGE4A.scored && a.inFront[i] <= a.scored[i] && fin(a.sumAbsE[i]) && a.sumAbsE[i] >= 0
    && int(a.first[i]) && a.first[i] >= 0 && a.first[i] <= D.ticks && a.never[i] === (a.first[i] === D.ticks) && (!a.never[i] || a.inFront[i] === 0) && int(a.stood[i]) && a.stood[i] >= 0 && a.stood[i] <= D.ticks
    && fin(a.least[i]) && a.least[i] >= 0 && Array.isArray(a.passer[i]) && a.passer[i].length === 2 && fin(a.passer[i][0]) && fin(a.passer[i][1]);
const traceOk = (tr) => !!tr && C.TRACE_FIELDS.every((f) => Array.isArray(tr[f]) && tr[f].length === D.ticks)
    && tr.seen.every((v, t) => (t < D.card.delay ? v === null : fin(v))) && tr.walk.every((v) => typeof v === "boolean") && ["e", "c", "th", "x", "y", "px", "py"].every((f) => tr[f].every(fin));
const scoresOk = (s) => !!s && SCORE_FIELDS.every((f) => f === "never" ? typeof s[f] === "boolean" : fin(s[f]));

/** The key file's problems (none: []). */
export function integrity(key) {
    const bad = [], push = (m) => { if (bad.length < 12) bad.push(m); };
    if (!key || key.round !== "fly-day-stage4a" || key.section !== D.section || key.path !== "key") return ["not stage 4a's key-path file (round fly-day-stage4a, section 11, path key)"];
    if (key.tryout !== false) bad.push("a TRYOUT file: not the registered experiment");
    if (JSON.stringify(key.lives) !== JSON.stringify(D.lives)) bad.push("the lives are not the registered 200 (540000001 + 7919 k)");
    if (JSON.stringify(key.wirings) !== JSON.stringify(C.WIRINGS)) bad.push("the arms are not the registered 29");
    if (JSON.stringify(key.delays) !== JSON.stringify(D.delays)) bad.push("the delays are not the registered 0..5 ticks");
    const W = key.world || {};
    for (const k of ["ticks", "scoredFrom", "gain", "turnPerTick", "stopCm", "meander", "overlap"]) if (!Object.is(W[k], D[k])) bad.push(`the world's ${k} is not the registered one`);
    if (!key.modules || typeof key.modules !== "object" || Object.values(key.modules).length !== 5 || Object.values(key.modules).some((h) => !/^[0-9a-f]{64}$/.test(String(h)))) bad.push("the circuit's modules' sha256s are not all there");
    const arms = Array.isArray(key.arms) ? key.arms : [], want = C.WIRINGS.flatMap((w) => D.delays.map((d) => [w, d]));
    if (arms.length !== want.length) bad.push(`${arms.length} arm-delays (registered: ${want.length})`);
    else {
        const last = D.lives.map(() => null);
        want.forEach(([w, d], j) => {
            const a = arms[j];
            if (!a || a.wiring !== w || a.delay !== d) { push(`entry ${j} is not ${w} at ${d} ticks`); return; }
            if (COLS.some((c) => !Array.isArray(a[c]) || a[c].length !== D.lives.length)) { push(`${w} at ${d} ticks: its columns are not 200 lives`); return; }
            for (let i = 0; i < D.lives.length; i++) {
                if (!lifeOk(a, i)) { push(`${w} at ${d} ticks, life ${D.lives[i]}: not a whole chase`); return; }
                const p = a.passer[i]; if (last[i] === null) last[i] = p; else if (!Object.is(p[0], last[i][0]) || !Object.is(p[1], last[i][1])) push(`life ${D.lives[i]}: the passer's path is not the same for ${w} at ${d} ticks`);
            }
            if (!a.s1 || !int(a.s1.compared) || !int(a.s1.mismatches)) push(`${w} at ${d} ticks: S1's counts are not there`);
        });
    }
    const c = key.card, cl = C.cardLives();
    if (!c || c.wiring !== D.card.wiring || c.delay !== D.card.delay || !Array.isArray(c.lives) || JSON.stringify(c.lives.map((x) => x && x.seed)) !== JSON.stringify(cl) || c.lives.some((x) => !traceOk(x.trace) || !scoresOk(x.scores))) bad.push(`the card block is not ${D.card.wiring} at ${D.card.delay} ticks on lives ${cl.join(" and ")}, whole`);
    else if (!bad.length) {
        const a = arms.find((x) => x.wiring === D.card.wiring && x.delay === D.card.delay);
        c.lives.forEach((x) => { const i = D.lives.indexOf(x.seed); if (SCORE_FIELDS.some((f) => !Object.is(x.scores[f], a[f][i]))) push(`card life ${x.seed}: its scores are not the arm's`); });
    }
    return bad;
}
/** The card file's problems (none: []). */
export function cardIntegrity(card) {
    const bad = [];
    if (!card || card.round !== "fly-day-stage4a-card" || card.section !== D.section) return ["not stage 4a's card file (round fly-day-stage4a-card, section 11)"];
    if (card.tryout !== false) bad.push("a TRYOUT card file: not the registered run");
    if (card.wiring !== D.card.wiring || card.delay !== D.card.delay) bad.push(`not the registered card arm (${D.card.wiring} at ${D.card.delay} ticks)`);
    const lives = Array.isArray(card.lives) ? card.lives : [];
    if (JSON.stringify(lives.map((x) => x && x.seed)) !== JSON.stringify(C.cardLives())) bad.push(`the card's lives are not ${C.cardLives().join(" and ")}`);
    for (const x of lives) if (x && (x.early || !traceOk(x.trace) || !scoresOk(x.scores))) bad.push(`card life ${x.seed} is not a whole chase`);
    if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(`the page reported errors: ${card.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

/** S1 as registered (11.3): the page's reader against flyTracking on every bearing every arm's circuit saw, at every delay and life; every seen bearing must have been asked. */
export function s1Of(key) {
    const miss = [];
    for (const a of key.arms) {
        const want = D.lives.length * (D.ticks - a.delay);
        if (a.s1.compared !== want) miss.push(`${a.wiring} at ${a.delay} ticks: ${a.s1.compared} bearings compared (every seen bearing: ${want})`);
        if (a.s1.mismatches !== 0) miss.push(`${a.wiring} at ${a.delay} ticks: ${a.s1.mismatches} mismatches`);
    }
    return { held: miss.length === 0, miss, compared: key.arms.reduce((s, a) => s + a.s1.compared, 0), mismatches: key.arms.reduce((s, a) => s + a.s1.mismatches, 0) };
}
/** One arm-delay entry's figures: IN FRONT (pooled), mean |e| in degrees (pooled), the mean first in-front tick, lives never in front, the mean ticks standing, the median least distance. */
export function statsOf(a) {
    const sc = a.scored.reduce((s, x) => s + x, 0);
    return { inFront: a.inFront.reduce((s, x) => s + x, 0) / sc, absDeg: a.sumAbsE.reduce((s, x) => s + x, 0) / sc * 180 / Math.PI, first: mean(a.first), never: a.never.filter(Boolean).length, stood: mean(a.stood), least: median(a.least) };
}
const entry = (key, w, d) => key.arms.find((a) => a.wiring === w && a.delay === d);
/** An arm (BASES) at a delay: a single wiring's figures, or the mean of its 12 seeds' with each seed's. */
export function armOf(key, base, d) {
    if (base !== "scrambled" && base !== "shuffled") return { arm: base, ...statsOf(entry(key, base, d)), per: null };
    const per = D.seeds.map((s) => ({ seed: s, ...statsOf(entry(key, `${base}:${s}`, d)) }));
    return { arm: base, ...Object.fromEntries(["inFront", "absDeg", "first", "never", "stood", "least"].map((f) => [f, mean(per.map((p) => p[f]))])), per };
}
/** The continuous fields of a tick, and the exact and the near scores (11.7). */
export const CONT_FIELDS = Object.freeze(["e", "seen", "c", "th", "x", "y", "px", "py"]), EXACT_SCORES = Object.freeze(["inFront", "scored", "first", "never", "stood"]), NEAR_SCORES = Object.freeze(["sumAbsE", "least"]);
/** C1 as first registered (11.3, reported): the page's card lives against the key file's card block, every registered field of every tick and every score, bit for bit. { held, miss, values } */
export function cardBits(key, card) {
    const miss = []; let values = 0;
    card.lives.forEach((x, i) => {
        const k = key.card.lives[i];
        for (const f of C.TRACE_FIELDS) { const n = x.trace[f].filter((v, j) => !Object.is(v, k.trace[f][j])).length; values += n; if (n) miss.push(`life ${x.seed}: ${f} (${n} ticks)`); }
        for (const f of SCORE_FIELDS) if (!Object.is(x.scores[f], k.scores[f])) { values++; miss.push(`life ${x.seed}: the score ${f}`); }
    });
    return { held: miss.length === 0, miss, values };
}
/** C1' (11.7, the verdict's): every tick's walk or stand and in-front call, and the integer scores, exactly; every continuous value within c1Tol. { held, miss, largest } */
export function cardNear(key, card, tol = STAGE4A.c1Tol) {
    const miss = []; let largest = 0;
    const near = (a, b) => { if (a === null || b === null) return a === b; const d = Math.abs(a - b); if (d > largest) largest = d; return d <= tol; };
    card.lives.forEach((x, i) => {
        const k = key.card.lives[i], X = x.trace, K = k.trace;
        for (let t = 0; t < D.ticks; t++) {
            if (X.walk[t] !== K.walk[t]) miss.push(`life ${x.seed} tick ${t}: walk or stand`);
            if ((Math.abs(X.e[t]) <= D.overlap) !== (Math.abs(K.e[t]) <= D.overlap)) miss.push(`life ${x.seed} tick ${t}: the in-front call`);
            for (const f of CONT_FIELDS) if (!near(X[f][t], K[f][t])) miss.push(`life ${x.seed} tick ${t}: ${f}`);
        }
        for (const f of EXACT_SCORES) if (x.scores[f] !== k.scores[f]) miss.push(`life ${x.seed}: the score ${f}`);
        for (const f of NEAR_SCORES) if (!near(x.scores[f], k.scores[f])) miss.push(`life ${x.seed}: the score ${f}`);
    });
    return { held: miss.length === 0, miss, largest };
}
/** Both: { held (C1', the verdict's), miss, largest, bits (C1 as first registered) }. */
export function cardRows(key, card) { const n = cardNear(key, card); return { ...n, bits: cardBits(key, card) }; }
/** The verdict (11.3 with 11.7's C1'; given C1 bit for bit instead, the rule first registered). */
export function verdictOf({ s1, chase, nul, c1 }) {
    if (!s1) return "NOT WEIGHED (S1 missed)";
    if (!chase || !nul || (c1 && !c1.held)) return "NOT SUPPORTED";
    if (!c1) return "INCOMPLETE (no card run: C1 not read)";
    return "SUPPORTED";
}
const f3 = (x) => (fin(x) ? x.toFixed(3) : String(x)), f1 = (x) => (fin(x) ? x.toFixed(1) : String(x)), sg = (x) => (fin(x) ? (x >= 0 ? "+" : "") + x.toFixed(3) : String(x));
const came = (x) => (x ? "CAME" : "DID NOT COME");
/** All the rows as lines, and the parts. */
export function rows(key, card) {
    const lines = [], bad = integrity(key), cbad = card ? cardIntegrity(card) : [], b = STAGE4A, d0 = D.delay;
    if (bad.length) { lines.push("THE KEY FILE'S CHECKS FAILED, AND NOTHING IS WEIGHED:"); for (const x of bad) lines.push("  " + x); return { lines, verdict: "NOT WEIGHED (the checks failed)", checks: bad }; }
    if (cbad.length) { lines.push("THE CARD FILE'S CHECKS FAILED: C1 is not weighed:"); for (const x of cbad) lines.push("  " + x); }
    const s1 = s1Of(key);
    lines.push(`S1: ${s1.held ? "HELD" : "MISSED"} -- the page's circuit reader against flyTracking.wiringOf on every bearing the circuits saw (${s1.compared}), every arm, delay and life: ${s1.mismatches} mismatches${s1.held ? "" : `; first misses: ${s1.miss.slice(0, 5).join(", ")}`}`);
    if (!s1.held) { lines.push("VERDICT: NOT WEIGHED (S1 missed)"); return { lines, verdict: "NOT WEIGHED (S1 missed)", checks: [], s1 }; }
    const A = {}; for (const base of BASES) A[base] = Object.fromEntries(D.delays.map((d) => [d, armOf(key, base, d)]));
    const M = A["fly:medial"][d0], chase = M.inFront >= b.chase, nul = A.none[d0].inFront <= b.null;
    lines.push(`CHASE: ${chase ? "HOLDS" : "MISSES"} -- fly:medial's IN FRONT at ${d0 * D.tickMs} ms: ${f3(M.inFront)} (bound ${b.chase})`);
    lines.push(`NULL: ${nul ? "HOLDS" : "MISSES"} -- none's IN FRONT at ${d0 * D.tickMs} ms: ${f3(A.none[d0].inFront)} (bound ${b.null})`);
    let c1 = null;
    if (card && !cbad.length) {
        c1 = cardRows(key, card);
        lines.push(`C1' (11.7): ${c1.held ? "HOLDS" : "MISSES"} -- the page's ${card.lives.length} card lives (${D.card.wiring}, ${D.card.delay * D.tickMs} ms) against the key path: every tick's walk or stand and in-front call and the integer scores exact, every continuous value within ${b.c1Tol}; the largest difference ${c1.largest.toExponential(2)}${c1.held ? "" : `; first misses: ${c1.miss.slice(0, 5).join(", ")}`}`);
        lines.push(`C1 as first registered (reported; bit for bit): ${c1.bits.held ? "HELD" : "MISSED"} -- ${c1.bits.values} values differ${c1.bits.held ? "" : ` (${c1.bits.miss.slice(0, 6).join(", ")})`}`);
        lines.push(`  (reported) the adapter: ${card.adapter ? JSON.stringify(card.adapter).slice(0, 120) : "not given"}`);
    } else lines.push(`C1: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`);
    for (const x of key.card.lives) lines.push(`  card life ${x.seed}: IN FRONT ${f3(x.scores.inFront / x.scores.scored)}, first in front at tick ${x.scores.first}, ${x.scores.stood} ticks standing, least distance ${f3(x.scores.least)} cm`);
    const F = A.flat[d0], Sn = A.sine[d0], Sc = A.scrambled[d0], L = A["fly:lateral"][d0], Sh = A.shuffled[d0];
    lines.push(`FLAT (predicted >= +${b.flat}): ${came(M.inFront - F.inFront >= b.flat)} -- fly:medial - flat at ${d0 * D.tickMs} ms: ${f3(M.inFront)} - ${f3(F.inFront)} = ${sg(M.inFront - F.inFront)}`);
    lines.push(`SINE (predicted >= +${b.sine}): ${came(M.inFront - Sn.inFront >= b.sine)} -- fly:medial - sine: ${f3(M.inFront)} - ${f3(Sn.inFront)} = ${sg(M.inFront - Sn.inFront)}`);
    lines.push(`SCR (predicted >= ${b.scr}): ${came(Sc.inFront - M.inFront >= b.scr)} -- scrambled (the mean of 12) - fly:medial: ${f3(Sc.inFront)} - ${f3(M.inFront)} = ${sg(Sc.inFront - M.inFront)}`);
    lines.push(`ORI (predicted within +-${b.ori}): ${came(Math.abs(M.inFront - L.inFront) <= b.ori)} -- fly:medial - fly:lateral: ${f3(M.inFront)} - ${f3(L.inFront)} = ${sg(M.inFront - L.inFront)}`);
    const nShuf = Sh.per.filter((p) => p.inFront >= b.shufAt).length;
    lines.push(`SHUF (predicted ${b.shufCount} of 12): ${came(nShuf === b.shufCount)} -- ${nShuf} of 12 shuffled seeds have IN FRONT >= ${b.shufAt} (seeds ${Sh.per.filter((p) => p.inFront >= b.shufAt).map((p) => p.seed).join(", ") || "none"})`);
    const lo = D.delays[0], hi = D.delays[D.delays.length - 1], dLo = A.flat[lo].inFront - A["fly:medial"][lo].inFront, dHi = A["fly:medial"][hi].inFront - A.flat[hi].inFront;
    lines.push(`DELAY (predicted flat >= fly:medial at ${lo * D.tickMs} ms and fly:medial - flat >= ${b.delayGap} at ${hi * D.tickMs} ms): ${came(dLo >= 0 && dHi >= b.delayGap)} -- flat - fly:medial at ${lo * D.tickMs} ms ${sg(dLo)}; fly:medial - flat at ${hi * D.tickMs} ms ${sg(dHi)}`);
    lines.push(`ACQ (predicted >= +${b.acq} tick): ${came(M.first - F.first >= b.acq)} -- the mean first in-front tick, fly:medial - flat at ${d0 * D.tickMs} ms: ${f1(M.first)} - ${f1(F.first)} = ${(M.first - F.first >= 0 ? "+" : "") + (M.first - F.first).toFixed(2)} ticks`);
    lines.push("Reported: every arm at every delay -- IN FRONT / mean |e| (degrees) / mean first in-front tick / lives never in front / mean ticks standing / median least distance (cm):");
    for (const base of BASES) for (const d of D.delays) { const x = A[base][d]; lines.push(`  ${(base + (x.per ? " (12)" : "")).padEnd(16)} ${String(d * D.tickMs).padStart(2)} ms  ${f3(x.inFront)}  ${f1(x.absDeg).padStart(5)}  ${f1(x.first).padStart(5)}  ${f1(x.never).padStart(5)}  ${f1(x.stood).padStart(5)}  ${f3(x.least)}`); }
    for (const base of ["scrambled", "shuffled"]) lines.push(`  ${base} at ${d0 * D.tickMs} ms, each seed's IN FRONT: ${A[base][d0].per.map((p) => `${p.seed}: ${f3(p.inFront)}`).join(", ")}`);
    const verdict = card && cbad.length && chase && nul ? "INCOMPLETE (the card file failed its checks: C1 not read)" : verdictOf({ s1: s1.held, chase, nul, c1 });
    lines.push(`VERDICT: ${verdict}`);
    const first = card && cbad.length && chase && nul ? verdict : c1 ? verdictOf({ s1: s1.held, chase, nul, c1: { held: c1.bits.held } }) : verdict;
    lines.push(`  (the verdict under the rule first registered, C1 bit for bit: ${first})`);
    return { lines, verdict, first, checks: cbad, s1, A, chase, nul, c1, nShuf };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [kf, cf] = process.argv.slice(2);
    if (!kf) { console.error("usage: node tools/flyDayStage4aAgg.mjs <key json> [<card json>]"); process.exit(2); }
    const key = JSON.parse(fs.readFileSync(kf, "utf8")), card = cf ? JSON.parse(fs.readFileSync(cf, "utf8")) : null;
    for (const l of rows(key, card).lines) console.log(l);
}
