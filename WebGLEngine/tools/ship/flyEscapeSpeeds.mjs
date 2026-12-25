// WebGLEngine/tools/ship/flyEscapeSpeeds.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 39 OF THIS SERIES (registered in brain/FLY_ESCAPE_SPEEDS_WIP.md before any fly was flown on its lives). Every escape round drew a strike's speed from 0.4 to 0.7 cells a tick. Here round 38's
// eight ways, from the committed weights and settings, are flown at four speeds, one speed to a life: 0.15, 0.3, 0.6 and 1.2, which at the open-eyed model's tick of 20 ms are the four approaches the published
// Giant Fiber model was fitted to (r/v of 80, 40, 20 and 10 ms). Nothing is trained. 64 draws, 2,000 lives of its own at each speed; six questions, exact sign tests over the draws at alpha 0.01. The command
// is tools/ship/takeFlyEscapeSpeeds.mjs; the gate tools/ship/flyEscapeSpeeds-selfcheck.mjs.
//
//   OE (round 38's library), R38_SHA256, KS, WAYS, SPEEDS, SLOW, KNOWN, FAST (places in SPEEDS), LIVES_EACH, RESULTS, ALPHA, WORDS, ASKED
//   livesOf(k, i)                         a draw's own lives at the i-th speed
//   filesOf(read, sha)                    rounds 35's, 36's and 38's files as records, with their hashes
//   fliesOf(k, files)                     { s, hashes, acts }: a draw's flies by their weights' hashes, and what makes each way's act anew
//   drawJob(k, files, o?)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as OE from "./flyEscapeOpenEye.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { hashWeights, unpackWeights } from "./paintingFly.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { OE };
const EC = OE.EC, ON = EC.ON, J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const R38_SHA256 = "13fa54816f20d0c7d12a3786a8de3e39843c9a012d7bd3315cbdb6a9f92229f5", KS = OE.KS, WAYS = OE.WAYS, ALPHA = 0.01, RESULTS = "brain/flyEscapeSpeedsRound.jsonl";
/** Cells a tick; at the open-eyed model's tick, r/v of 80, 40, 20 and 10 ms. The flies learned on 0.4 to 0.7. */
export const SPEEDS = Object.freeze([0.15, 0.3, 0.6, 1.2]), SLOW = 0, KNOWN = 2, FAST = 3;
export const LIVES_EACH = 2000, LIVES_BASE = 1800000000, LIVES_STEP = 10000;
export const livesOf = (k, i) => mixedLives(LIVES_BASE + LIVES_STEP * k + LIVES_EACH * i, LIVES_EACH);
const three = (lead, better, worse, than, tail) => Object.freeze([`${lead} ${better} ${than}`, `${lead} ${worse} ${than}`, `${lead} CANNOT BE TOLD APART ${tail}`]), lost = (lead, than, tail = than) => three(lead, "LOSES FEWER LIVES", "LOSES MORE LIVES", `THAN ${than}`, `FROM ${tail}`);
export const WORDS = Object.freeze({
    Q1: lost("AT FAST STRIKES THE TRAINED CIRCUIT", "THE MODEL"),
    Q2: lost("AT SLOW STRIKES THE TRAINED CIRCUIT", "THE MODEL"),
    Q3: lost("AT FAST STRIKES THE CIRCUIT SHOWN THE JUMP", "THE TRAINED ONE"),
    Q4: lost("AT SLOW STRIKES THE CIRCUIT SHOWN THE JUMP", "THE TRAINED ONE"),
    Q5: lost("AT SLOW STRIKES THE TRAINED CIRCUIT", "BEFORE ITS FINER STEPS", "ITSELF BEFORE ITS FINER STEPS"),
    Q6: three("AT FAST STRIKES THE TRAINED CIRCUIT", "JUMPS SOONER", "JUMPS LATER", "THAN AT THE ONES IT LEARNED ON", "ON WHEN IT JUMPS"),
});
/** What is weighed against what: a way at a speed against a way at a speed, on the lives lost or on the distance of a jump at a strike. */
export const ASKED = Object.freeze({ Q1: ["OPEN2", FAST, "MODELOPEN", FAST, "lives"], Q2: ["OPEN2", SLOW, "MODELOPEN", SLOW, "lives"], Q3: ["SHOWN", FAST, "OPEN2", FAST, "lives"], Q4: ["SHOWN", SLOW, "OPEN2", SLOW, "lives"], Q5: ["OPEN2", SLOW, "OPEN1", SLOW, "lives"], Q6: ["OPEN2", FAST, "OPEN2", KNOWN, "dist"] });

/** See the header. */
export function filesOf(read, sha) { const f = EC.filesOf(read, sha), b = read(OE.RESULTS); return { ...f, r38: b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), r38sha: sha(b) }; }
const notOurs = (files) => (!files || files.r35sha !== ON.C35_SHA256 ? "35" : files.r36sha !== EC.R36_SHA256 ? "36" : files.r38sha !== R38_SHA256 ? "38" : null);
export function fliesOf(k, files) {
    if (!KS.includes(k)) throw new Error(`flyEscapeSpeeds.fliesOf: draw ${k} is not one of the round's ${KS.length}`);
    const one = (kind) => files.r38.find((r) => r.kind === kind && r.k === k), from = OE.openOf(k, files.r38), h1 = ON.startOf(k, files.r35), h2 = files.r36.find((x) => x.kind === "fly" && x.arm === "FINER" && x.k === k), fine = one("finer"), shown = one("draw").shown;
    const net = (s, r) => () => { const p = OE.ROUND.policyOf("NOSTART", s); p.setParams(unpackWeights(r.weights)); return (o) => p.act(o); };
    return { s: from.s, hashes: { HELD1: h1.weightsHash, HELD2: h2.weightsHash, OPEN1: from.weightsHash, OPEN2: fine.weightsHash, SHOWN: shown.weightsHash },
        acts: { MODEL: () => gfFly(ON.MODEL.volts, ON.MODEL.tick), HELD1: net(h1.s, h1), HELD2: net(h2.s, h2), MODELOPEN: () => gfFly(OE.MODEL_OPEN.volts, OE.MODEL_OPEN.tick), OPEN1: net(from.s, from), OPEN2: net(from.s, fine), SHOWN: net(from.s, shown), RULE: () => OE.ruleFly(OE.RULE_SIZE) } };
}
const sceneOf = (way, v) => ({ ...(OE.OPEN_WAYS.includes(way) ? OE.EYE : OE.HELD_EYE), speeds: [v, v] });
const flown = (act, lives, scene) => { const f = flightOf(act, lives, scene); return { lives: f.lives, met: Math.round(f.strikes * f.lives), caught: f.caught, dist: f.dist, score: f.score, pass: f.jumps.pass }; };
const settings = () => ({ model: { ...ON.MODEL }, modelOpen: { ...OE.MODEL_OPEN }, size: OE.RULE_SIZE });
/** The eight ways of a draw at the four speeds, each way flown anew at each. o = { lives: (i) => seeds } is a gate's. */
export function drawJob(k, files, { lives = (i) => livesOf(k, i) } = {}) {
    const no = notOurs(files); if (no) throw new Error(`flyEscapeSpeeds.drawJob: round ${no}'s results file is not the one committed`);
    const F = fliesOf(k, files), L = SPEEDS.map((_, i) => lives(i));
    return { kind: "draw", k, s: F.s, flies: F.hashes, ...settings(), speeds: [...SPEEDS], lives: L.map(EC.lifeMark), flights: Object.fromEntries(WAYS.map((way) => [way, SPEEDS.map((v, i) => flown(F.acts[way](), L[i], sceneOf(way, v)))])) };
}

const own = new Map(), ownLives = (k) => { if (!own.has(k)) own.set(k, J(SPEEDS.map((_, i) => EC.lifeMark(livesOf(k, i))))); return own.get(k); };
const whole = (n) => Number.isInteger(n) && n >= 0, flightOk = (f) => !!f && f.lives === LIVES_EACH && whole(f.met) && whole(f.caught) && f.caught <= f.met && f.caught <= f.lives && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && (f.dist === null || (Number.isFinite(f.dist) && f.dist > 0)) && Number.isFinite(f.pass) && f.pass >= 0;
/** [] when the three files are the ones registered, every draw is there once, of its own flies, settings, speeds and lives and whole, and draw 1 done again is the same. */
export function checkRecords(lines, files) {
    const no = notOurs(files); if (no) return [`round ${no}'s results file is not the one committed`];
    const bad = [], of = (kind) => lines.filter((r) => r && r.kind === kind);
    for (const r of lines) if (!r || !["draw", "redraw"].includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    if (bad.length) return bad;
    for (const k of KS) { const c = of("draw").filter((r) => r.k === k).length; if (c !== 1) bad.push(`draw ${k} is there ${c} times (once is registered)`); }
    for (const r of of("draw")) {
        const id = `draw ${r.k}`, F = fliesOf(r.k, files), S = settings();
        if (r.s !== F.s || J(r.flies) !== J(F.hashes)) bad.push(`${id} is not of its own flies`);
        if (J({ model: r.model, modelOpen: r.modelOpen, size: r.size }) !== J(S)) bad.push(`${id} has another model or another hand rule`);
        if (J(r.speeds) !== J(SPEEDS)) bad.push(`${id} is flown at other speeds`);
        if (J(r.lives) !== ownLives(r.k)) bad.push(`${id} is not flown on its own lives`);
        if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => Array.isArray(r.flights[way]) && r.flights[way].length === SPEEDS.length && r.flights[way].every(flightOk))) bad.push(`${id} is not flown ${WAYS.length} ways at ${SPEEDS.length} speeds on ${LIVES_EACH} lives each`);
    }
    const again = of("redraw"), first = of("draw").find((r) => r.k === KS[0]); if (again.length !== 1 || !first || J({ ...again[0], kind: "draw" }) !== J(first)) bad.push(`draw ${KS[0]} done a second time is not there once, the same`);
    return bad;
}
/** See the header. A failed check leaves the tests null. Fewer lives lost, and a jump at more cells, are the first word. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const D = KS.map((k) => lines.find((r) => r.kind === "draw" && r.k === k)), fl = (way, i) => D.map((r) => r.flights[way][i]), sum = (v) => v.reduce((a, b) => a + b, 0);
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, i, b, j, on]]) => {
        const A = fl(a, i), B = fl(b, j), v = A.map((f, n) => (on === "lives" ? B[n].caught - f.caught : f.dist === null || B[n].dist === null ? 0 : f.dist - B[n].dist)), t = ON.signOf(v, 0), w = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: w, word: WORDS[q][w] }]; }));
    const ways = Object.fromEntries(WAYS.map((way) => [way, SPEEDS.map((_, i) => { const F = fl(way, i), far = F.map((f) => f.dist).filter((x) => x !== null), met = sum(F.map((f) => f.met)), caught = sum(F.map((f) => f.caught));
        return { caught, met, share: met ? caught / met : 0, losing: F.filter((f) => f.caught > 0).length, dist: far.length ? meanOf(far) : null, jumping: far.length, score: meanOf(F.map((f) => f.score)), pass: meanOf(F.map((f) => f.pass)) }; })]));
    return { checks, tests, ways };
}
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's, 36's and 38's files as committed; ${KS.length} draws, each flown ${WAYS.length} ways at ${SPEEDS.length} speeds on ${LIVES_EACH} lives of its own at each; draw ${KS[0]} done twice the same`];
    for (const [q, [a, i, b, j, on]] of Object.entries(ASKED)) { const t = R.tests[q]; out.push(`${q}, ${a} at ${SPEEDS[i]} against ${b} at ${SPEEDS[j]} on ${on === "lives" ? "the lives lost: fewer" : "the distance of the jump: sooner"} on ${t.above}, ${on === "lives" ? "more" : "later"} on ${t.below}, equal on ${t.ties}; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push("described, at each speed: lives lost, of the strikes met (the share); draws that lost one; jumps at how many cells; the score; jumps at passes a life");
    for (const way of WAYS) SPEEDS.forEach((v, i) => { const x = R.ways[way][i]; out.push(`  ${way.padEnd(9)} at ${String(v).padEnd(4)} ${x.caught} of ${x.met} (${(100 * x.share).toFixed(2)}%); ${x.losing}; ${x.dist === null ? "never" : x.dist.toFixed(2)}${x.jumping < KS.length && x.jumping > 0 ? ` (${x.jumping} draws)` : ""}; ${x.score.toFixed(5)}; ${x.pass.toFixed(4)}`); });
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
