// WebGLEngine/tools/ship/flyEscapePounce.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 41 OF THIS SERIES (registered in brain/FLY_ESCAPE_POUNCE_WIP.md before any fly was flown at a pounce). Round 39's eight ways, from the committed weights, meet a strike that creeps at 0.3 cells a
// tick, stands ten ticks some way off, and goes the rest at 1.2: from eight stops, and beside them a strike that creeps to the end and one that dashes without having stood. Nothing is trained. 64 draws, 250
// lives of a draw's own, the same for every way and every strike; six questions, exact sign tests over the draws at alpha 0.01. The command is tools/ship/takeFlyEscapePounce.mjs; the gate
// tools/ship/flyEscapePounce-selfcheck.mjs.
//
//   SP (round 39's library), KS, WAYS, CREEP_SPEED, DASH, WAIT, STRIKES, CREEP, CLOSE, MIDDLE, WIDE, STOP, NOSTOP (places in STRIKES), RESULTS, ALPHA, WORDS, ASKED
//   livesOf(k), sceneOf(way, strike)
//   flown(act, lives, scene)              one way at one strike: lives lost, and how every strike it met ended
//   drawJob(k, files, o?)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as SP from "./flyEscapeSpeeds.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { EscapeEnv } from "../../brain/rl/escapeEnv.mjs";

export { SP };
const OE = SP.OE, EC = OE.EC, ON = EC.ON, J = JSON.stringify, sum = (v) => v.reduce((a, b) => a + b, 0);
export const KS = SP.KS, WAYS = SP.WAYS, ALPHA = 0.01, RESULTS = "brain/flyEscapePounceRound.jsonl", MAX = 160;
export const CREEP_SPEED = 0.3, DASH = 1.2, WAIT = 10;
/** The ten strikes: where each stops (null: nowhere) and for how many ticks. */
export const STRIKES = Object.freeze([[null, 0], [1.6, WAIT], [2, WAIT], [2.4, WAIT], [2.8, WAIT], [3.2, WAIT], [3.6, WAIT], [4, WAIT], [4.4, WAIT], [2.8, 0]].map(([at, wait]) => Object.freeze({ at, wait })));
export const CREEP = 0, CLOSE = 1, MIDDLE = Object.freeze([2, 3, 4]), STOP = 4, WIDE = Object.freeze([5, 6, 7]), NOSTOP = 9;
export const LIVES = 250, LIVES_BASE = 2000000000, LIVES_STEP = 10000, livesOf = (k) => mixedLives(LIVES_BASE + LIVES_STEP * k, LIVES);
const three = (better, worse, neither) => Object.freeze([better, worse, neither]), ONE = "AT A POUNCE WITH ONE LOOK THE ", NO = "AT A POUNCE WITH NO LOOK THE ", F = "LOSES FEWER LIVES", M = "LOSES MORE LIVES", N = "CANNOT BE TOLD APART";
const than = (who, a, b) => three(`${who} ${F} THAN ${a}`, `${who} ${M} THAN ${a}`, `${who} ${N} FROM ${b || a}`);
export const WORDS = Object.freeze({
    Q1: than(ONE + "TRAINED CIRCUIT", "THE MODEL"),
    Q2: than(ONE + "CIRCUIT SHOWN THE JUMP", "THE TRAINED ONE"),
    Q3: than(NO + "TRAINED CIRCUIT", "BEFORE ITS FINER STEPS", "ITSELF BEFORE ITS FINER STEPS"),
    Q4: than(NO + "CIRCUIT WITH THE HELD EYE", "THE ONE WITH THE OPEN EYE"),
    Q5: three(`THE TRAINED CIRCUIT ${F} TO A POUNCE WITH ONE LOOK THAN TO A CREEP`, `THE TRAINED CIRCUIT ${M} TO A POUNCE WITH ONE LOOK THAN TO A CREEP`, `THE TRAINED CIRCUIT ${N} AT A POUNCE WITH ONE LOOK AND AT A CREEP`),
    Q6: three(`THE TRAINED CIRCUIT ${F} WHEN THE STRIKE STANDS FIRST`, `THE TRAINED CIRCUIT ${M} WHEN THE STRIKE STANDS FIRST`, `THE TRAINED CIRCUIT ${N} WITH THE STAND AND WITHOUT IT`),
});
/** What is weighed against what: a way at some strikes against a way at some strikes, by the share of its lives lost. */
export const ASKED = Object.freeze({ Q1: ["OPEN2", MIDDLE, "MODELOPEN", MIDDLE], Q2: ["SHOWN", MIDDLE, "OPEN2", MIDDLE], Q3: ["OPEN2", [CLOSE], "OPEN1", [CLOSE]], Q4: ["HELD2", [CLOSE], "OPEN2", [CLOSE]], Q5: ["OPEN2", MIDDLE, "OPEN2", [CREEP]], Q6: ["OPEN2", [STOP], "OPEN2", [NOSTOP]] });

export const sceneOf = (way, { at, wait }) => ({ ...(OE.OPEN_WAYS.includes(way) ? OE.EYE : OE.HELD_EYE), speeds: [CREEP_SPEED, CREEP_SPEED], ...(at === null ? {} : { pounce: { at, wait, dash: DASH } }) });
/** How a strike that ended came to its end: it caught the fly; or the fly jumped while it crept, at its stop, or in its dash; or the fly was away when it came; or it was given up. */
export const ENDS = Object.freeze(["caught", "crept", "stood", "dashed", "away", "late"]);
export function flown(act, lives, scene) {
    const env = new EscapeEnv({ maxSteps: MAX, takeoff: true, ...scene }), at = scene.pounce ? scene.pounce.at : -1, ends = Object.fromEntries(ENDS.map((e) => [e, 0])); let score = 0, lost = 0, met = 0, pass = 0, far = 0;
    for (const seed of lives) {
        let o = env.reset(seed), done = false;
        while (!done) {
            const m = env.mover, strike = m?.kind === "strike", d = m ? Math.hypot(m.x - env.x, m.z - env.z) : 0, was = env.away > 0, phase = m?.dash ? "dashed" : d <= at + 1e-9 ? "stood" : "crept", n = env.log.length;
            const r = env.step(act(o, env)), jumped = !was && env.away > 0; o = r.obs; done = r.done; score += r.reward;
            if (jumped && m && !strike) pass++;
            if (strike && env.log.length > n) { met++; const end = env.caught ? "caught" : jumped ? phase : env.away > 0 ? "away" : "late"; ends[end]++; if (jumped && !env.caught) far += d; }
        }
        if (env.caught) lost++;
    }
    const jumps = ends.crept + ends.stood + ends.dashed; return { lives: lives.length, lost, met, ends, dist: jumps ? far / jumps : null, score: score / lives.length, pass };
}
const settings = () => ({ model: { ...ON.MODEL }, modelOpen: { ...OE.MODEL_OPEN }, size: OE.RULE_SIZE }), strikes = () => ({ creep: CREEP_SPEED, dash: DASH, strikes: STRIKES.map((s) => [s.at, s.wait]) });
/** The eight ways of a draw at the ten strikes, each way made anew for each. o = { lives } is a gate's. */
export function drawJob(k, files, { lives = livesOf(k) } = {}) {
    if (!files || files.r35sha !== ON.C35_SHA256 || files.r36sha !== EC.R36_SHA256 || files.r38sha !== SP.R38_SHA256) throw new Error("flyEscapePounce.drawJob: an earlier round's results file is not the one committed");
    const X = SP.fliesOf(k, files); return { kind: "draw", k, s: X.s, flies: X.hashes, ...settings(), ...strikes(), lives: EC.lifeMark(lives), flights: Object.fromEntries(WAYS.map((way) => [way, STRIKES.map((s) => flown(X.acts[way](), lives, sceneOf(way, s)))])) };
}

const whole = (n) => Number.isInteger(n) && n >= 0;
const flightOk = (f) => !!f && f.lives === LIVES && whole(f.lost) && f.lost <= LIVES && whole(f.met) && whole(f.pass) && !!f.ends && J(Object.keys(f.ends)) === J(ENDS) && Object.values(f.ends).every(whole) && sum(Object.values(f.ends)) === f.met && f.ends.caught === f.lost && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && (f.ends.crept + f.ends.stood + f.ends.dashed ? Number.isFinite(f.dist) && f.dist > 0 : f.dist === null);
/** [] when the three files are the ones registered, every draw is there once, of its own flies, settings, strikes and lives and whole, and draw 1 done again is the same. */
export function checkRecords(lines, files) {
    if (!files || files.r35sha !== ON.C35_SHA256 || files.r36sha !== EC.R36_SHA256 || files.r38sha !== SP.R38_SHA256) return ["an earlier round's results file is not the one committed"];
    const bad = [], of = (kind) => lines.filter((r) => r && r.kind === kind);
    for (const r of lines) if (!r || !["draw", "redraw"].includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    if (bad.length) return bad;
    for (const k of KS) { const c = of("draw").filter((r) => r.k === k).length; if (c !== 1) bad.push(`draw ${k} is there ${c} times (once is registered)`); }
    for (const r of of("draw")) {
        const id = `draw ${r.k}`, X = SP.fliesOf(r.k, files);
        if (r.s !== X.s || J(r.flies) !== J(X.hashes)) bad.push(`${id} is not of its own flies`);
        if (J({ model: r.model, modelOpen: r.modelOpen, size: r.size }) !== J(settings())) bad.push(`${id} has another model or another hand rule`);
        if (J({ creep: r.creep, dash: r.dash, strikes: r.strikes }) !== J(strikes())) bad.push(`${id} met other strikes`);
        if (J(r.lives) !== J(EC.lifeMark(livesOf(r.k)))) bad.push(`${id} is not flown on its own lives`);
        if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => Array.isArray(r.flights[way]) && r.flights[way].length === STRIKES.length && r.flights[way].every(flightOk))) bad.push(`${id} is not flown ${WAYS.length} ways at ${STRIKES.length} strikes on ${LIVES} lives each, every strike accounted for`);
    }
    const again = of("redraw"), first = of("draw").find((r) => r.k === KS[0]); if (again.length !== 1 || !first || J({ ...again[0], kind: "draw" }) !== J(first)) bad.push(`draw ${KS[0]} done a second time is not there once, the same`);
    return bad;
}
/** See the header. A failed check leaves the tests null. Fewer lives lost is the first word. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const D = KS.map((k) => lines.find((r) => r.kind === "draw" && r.k === k)), lost = (r, way, at) => sum(at.map((i) => r.flights[way][i].lost));
    /* as whole numbers over one floor, so that two equal shares are a tie and not a rounding */
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, i, b, j]]) => { const t = ON.signOf(D.map((r) => lost(r, b, j) * i.length - lost(r, a, i) * j.length), 0), w = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: w, word: WORDS[q][w] }]; }));
    const ways = Object.fromEntries(WAYS.map((way) => [way, STRIKES.map((_, i) => { const V = D.map((r) => r.flights[way][i]), met = sum(V.map((f) => f.met)), caught = sum(V.map((f) => f.lost)), ends = Object.fromEntries(ENDS.map((e) => [e, sum(V.map((f) => f.ends[e]))]));
        return { lost: caught, met, share: met ? caught / met : 0, losing: V.filter((f) => f.lost > 0).length, ends, score: sum(V.map((f) => f.score)) / V.length }; })]));
    return { checks, tests, ways };
}
const nameOf = (i) => (i === CREEP ? "creeps on" : i === NOSTOP ? "2.8, no stand" : STRIKES[i].at.toFixed(1)), placesOf = (at) => at.map(nameOf).join(" + ");
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's, 36's and 38's files as committed; ${KS.length} draws, each flown ${WAYS.length} ways at ${STRIKES.length} strikes on ${LIVES} lives of its own; every strike accounted for; draw ${KS[0]} done twice the same`];
    for (const [q, [a, i, b, j]] of Object.entries(ASKED)) { const t = R.tests[q]; out.push(`${q}, ${a} at ${placesOf(i)} against ${b} at ${placesOf(j)}, the share of lives lost: fewer on ${t.above}, more on ${t.below}, equal on ${t.ties}; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push("described, at each strike: lives lost, of the strikes met (the share); draws that lost one; jumped while it crept, at its stop, in its dash; the score");
    for (const way of WAYS) STRIKES.forEach((_, i) => { const x = R.ways[way][i]; out.push(`  ${way.padEnd(9)} ${nameOf(i).padEnd(13)} ${x.lost} of ${x.met} (${(100 * x.share).toFixed(2)}%); ${x.losing}; ${x.ends.crept}, ${x.ends.stood}, ${x.ends.dashed}; ${x.score.toFixed(5)}`); });
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^(0|[1-9]\d*)$/.test(x) ? Number(x) : null);
    if ((cmd === "read" || cmd === "redraw") && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if (cmd === "draw" && rest.length === 1 && KS.includes(n(rest[0]))) return { cmd, k: n(rest[0]) };
    return null;
}
