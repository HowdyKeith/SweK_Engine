// WebGLEngine/tools/ship/flyEscapeStalk.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 42 OF THIS SERIES (registered in brain/FLY_ESCAPE_STALK_WIP.md before any fly was flown at it). Round 40's flies, trained at every speed, and the model and the hand rule set for every speed, meet
// round 41's ten strikes and three slower ones: creeping at 0.15 or 0.05 cells a tick to 1.8 and dashing, and creeping at 0.05 to the end. Beside them four of the earlier flies. Nothing is trained. 64 draws, 250
// lives of a draw's own; six questions, exact sign tests over the draws at alpha 0.01; and a rule, set beforehand, for whether the new fly goes on catch-the-fly.html. The command is
// tools/ship/takeFlyEscapeStalk.mjs; the gate tools/ship/flyEscapeStalk-selfcheck.mjs.
//
//   EV, PO (rounds 40's and 41's libraries), KS, WAYS, ALPHA, RESULTS, R40_SHA256, LONG
//   STRIKES, CLOSE, CREEPDASH, SLOWDASH, SLOW (places in STRIKES), WORDS, ASKED, PAGE
//   livesOf(k), filesOf(read, hash), sceneOf(way, strike), fliesOf(k, files)
//   drawJob(k, files, o?)
//   notOurs(files), flightOk(f, lives?), nameOf(strike)
//   checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as EV from "./flyEscapeEvery.mjs";
import * as PO from "./flyEscapePounce.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { unpackWeights } from "../../brain/voxelHomeShow.mjs";

export { EV, PO };
const SP = EV.SP, OE = SP.OE, EC = OE.EC, ON = EC.ON, J = JSON.stringify, sum = (v) => v.reduce((a, b) => a + b, 0);
export const KS = EV.KS, ALPHA = 0.01, RESULTS = "brain/flyEscapeStalkRound.jsonl", R40_SHA256 = "140b8c10f36034fc6b42ef9b265f8a3f58c2abd39138545e07db6e48ac36df87";
export const WAYS = Object.freeze(["HELD2", "MODELOPEN", "OPEN2", "SHOWN", "WIDE2", "MODELWIDE", "RULEWIDE"]);
/** A strike: how fast it creeps, where it stops (null: nowhere), for how long, and how long a life is. The slow ones need a longer life, for a strike begins 12 to 16 cells off. */
export const LONG = 640, STRIKES = Object.freeze([...PO.STRIKES.map((s) => ({ creep: PO.CREEP_SPEED, at: s.at, wait: s.wait, ticks: PO.MAX })), { creep: 0.15, at: 1.8, wait: 0, ticks: LONG }, { creep: 0.05, at: 1.8, wait: 0, ticks: LONG }, { creep: 0.05, at: null, wait: 0, ticks: LONG }].map(Object.freeze));
export const CLOSE = PO.CLOSE, CREEPDASH = 10, SLOWDASH = 11, SLOW = 12;
export const LIVES = 250, LIVES_BASE = 2050000000, LIVES_STEP = 10000, livesOf = (k) => mixedLives(LIVES_BASE + LIVES_STEP * k, LIVES);
const words = (lead, than) => Object.freeze([`${lead} THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN ${than}`, `${lead} THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN ${than}`, `${lead} THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM ${than}`]);
const NEAR = "AT A POUNCE WITH NO LOOK", CRAWL = "AT A VERY SLOW CREEP AND A DASH", HELD = "THE ONE WHOSE EYE STOPS";
export const WORDS = Object.freeze({ Q1: words(NEAR, "THE ONE TRAINED AT THE OLD SPEEDS"), Q2: words(NEAR, HELD), Q3: words(NEAR, "THE HAND RULE SET FOR THEM"), Q4: words(CRAWL, HELD), Q5: words(CRAWL, "THE MODEL SET FOR THEM"), Q6: words("AT A VERY SLOW CREEP ALONE", HELD) });
export const ASKED = Object.freeze({ Q1: ["WIDE2", "OPEN2", CLOSE], Q2: ["WIDE2", "HELD2", CLOSE], Q3: ["WIDE2", "RULEWIDE", CLOSE], Q4: ["WIDE2", "HELD2", SLOWDASH], Q5: ["WIDE2", "MODELWIDE", SLOWDASH], Q6: ["WIDE2", "HELD2", SLOW] });
/** The page's rule: the new fly holds up if it loses fewer than one in ten of the strikes at CLOSE, and Q4 does not say that it loses more than the page's hardest. */
export const PAGE = Object.freeze({ share: 0.1, holds: "THE NEW FLY HOLDS UP AND GOES ON THE PAGE", not: "THE NEW FLY DOES NOT HOLD UP AND STAYS OFF THE PAGE" });

export const sceneOf = (way, s) => ({ ...(way === "HELD2" ? OE.HELD_EYE : OE.EYE), maxSteps: s.ticks, speeds: [s.creep, s.creep], ...(s.at === null ? {} : { pounce: { at: s.at, wait: s.wait, dash: PO.DASH } }) });
/** The four results files the flies come from, with their hashes. read(path) gives bytes. */
export function filesOf(read, hash) { const b = read(EV.RESULTS); return { ...SP.filesOf(read, hash), r40: String(b).split("\n").filter(Boolean).map((l) => JSON.parse(l)), r40sha: hash(b) }; }
/** What is wrong with the four files, or null. */
export const notOurs = (f) => (!f || f.r35sha !== ON.C35_SHA256 || f.r36sha !== EC.R36_SHA256 || f.r38sha !== SP.R38_SHA256 || f.r40sha !== R40_SHA256 ? "an earlier round's results file is not the one committed" : null);
export function fliesOf(k, files) {
    const F = SP.fliesOf(k, files), w = files.r40.find((r) => r.kind === "finer" && r.k === k), net = () => { const p = OE.ROUND.policyOf("NOSTART", w.s); p.setParams(unpackWeights(w.weights)); return (o) => p.act(o); };
    return { hashes: { HELD2: F.hashes.HELD2, OPEN2: F.hashes.OPEN2, SHOWN: F.hashes.SHOWN, WIDE2: w.weightsHash }, acts: { HELD2: F.acts.HELD2, MODELOPEN: F.acts.MODELOPEN, OPEN2: F.acts.OPEN2, SHOWN: F.acts.SHOWN, WIDE2: net, MODELWIDE: () => gfFly(EV.MODEL_WIDE.volts, EV.MODEL_WIDE.tick), RULEWIDE: () => EV.rateRule(EV.RATE_WIDE) } };
}
const settings = () => ({ modelOpen: { ...OE.MODEL_OPEN }, modelWide: { ...EV.MODEL_WIDE }, rate: EV.RATE_WIDE, dash: PO.DASH, strikes: STRIKES.map((s) => [s.creep, s.at, s.wait, s.ticks]) });
/** The seven ways of a draw at the thirteen strikes, each way made anew for each. o = { lives } is a gate's. */
export function drawJob(k, files, { lives = livesOf(k) } = {}) {
    const no = notOurs(files); if (no) throw new Error(`flyEscapeStalk.drawJob: ${no}`);
    const X = fliesOf(k, files); return { kind: "draw", k, flies: X.hashes, ...settings(), lives: EC.lifeMark(lives), flights: Object.fromEntries(WAYS.map((way) => [way, STRIKES.map((s) => PO.flown(X.acts[way](), lives, sceneOf(way, s)))])) };
}

const whole = (n) => Number.isInteger(n) && n >= 0;
/** Whether f is a whole flight of so many lives, every strike accounted for. */
export const flightOk = (f, lives = LIVES) => !!f && f.lives === lives && [f.lost, f.met, f.pass].every(whole) && f.lost <= lives && !!f.ends && J(Object.keys(f.ends)) === J(PO.ENDS) && Object.values(f.ends).every(whole) && sum(Object.values(f.ends)) === f.met && f.ends.caught === f.lost && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1;
/** [] when the four files are the ones registered, every draw is there once, of its own flies, settings and lives and whole, and draw 1 done again is the same. */
export function checkRecords(lines, files) {
    const no = notOurs(files); if (no) return [no];
    const bad = [], of = (kind) => lines.filter((r) => r && r.kind === kind);
    for (const r of lines) if (!r || !["draw", "redraw"].includes(r.kind)) bad.push("a record of no registered kind"); else if (!KS.includes(r.k)) bad.push(`${r.kind} ${r.k} is not a registered draw`);
    if (bad.length) return bad;
    for (const k of KS) { const c = of("draw").filter((r) => r.k === k).length; if (c !== 1) bad.push(`draw ${k} is there ${c} times (once is registered)`); }
    const set = settings();
    for (const r of of("draw")) {
        const id = `draw ${r.k}`;
        if (J(r.flies) !== J(fliesOf(r.k, files).hashes)) bad.push(`${id} is not of its own flies`);
        if (!Object.keys(set).every((x) => J(r[x]) === J(set[x]))) bad.push(`${id} has other settings or met other strikes`);
        if (J(r.lives) !== J(EC.lifeMark(livesOf(r.k)))) bad.push(`${id} is not flown on its own lives`);
        if (J(Object.keys(r.flights || {})) !== J(WAYS) || !WAYS.every((way) => Array.isArray(r.flights[way]) && r.flights[way].length === STRIKES.length && r.flights[way].every((f) => flightOk(f)))) bad.push(`${id} is not flown ${WAYS.length} ways at ${STRIKES.length} strikes on ${LIVES} lives each, every strike accounted for`);
    }
    const again = of("redraw"), first = of("draw").find((r) => r.k === KS[0]); if (again.length !== 1 || !first || J({ ...again[0], kind: "draw" }) !== J(first)) bad.push(`draw ${KS[0]} done a second time is not there once, the same`);
    return bad;
}
/** See the header. A failed check leaves the tests null. Fewer lives lost is the first word. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const D = KS.map((k) => lines.find((r) => r.kind === "draw" && r.k === k));
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, b, i]]) => { const t = ON.signOf(D.map((r) => r.flights[b][i].lost - r.flights[a][i].lost), 0), w = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: w, word: WORDS[q][w] }]; }));
    const ways = Object.fromEntries(WAYS.map((way) => [way, STRIKES.map((_, i) => { const V = D.map((r) => r.flights[way][i]), met = sum(V.map((f) => f.met)), lost = sum(V.map((f) => f.lost));
        return { lost, met, share: met ? lost / met : 0, losing: V.filter((f) => f.lost > 0).length, ends: Object.fromEntries(PO.ENDS.map((e) => [e, sum(V.map((f) => f.ends[e]))])) }; })]));
    const holds = ways.WIDE2[CLOSE].share < PAGE.share && tests.Q4.i !== 1; return { checks, tests, ways, holds, page: holds ? PAGE.holds : PAGE.not };
}
/** A strike's name in the printed lines. */
export const nameOf = (s) => { return `${s.creep}${s.at === null ? " to the end" : ` to ${s.at.toFixed(1)}, stands ${s.wait}`}`; };
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's, 36's, 38's and 40's files as committed; ${KS.length} draws, each flown ${WAYS.length} ways at ${STRIKES.length} strikes on ${LIVES} lives of its own; every strike accounted for; draw ${KS[0]} done twice the same`];
    for (const [q, [a, b, i]] of Object.entries(ASKED)) { const t = R.tests[q]; out.push(`${q}, ${a} against ${b} at ${nameOf(STRIKES[i])}, lives lost: fewer on ${t.above}, more on ${t.below}, equal on ${t.ties}; exact two-sided p ${t.p.toExponential(3)}`, `  ${t.word}`); }
    out.push(`the page's rule: ${R.page}`, "described, at each strike: lives lost, of the strikes met (the share); draws that lost one; jumped while it crept, at its stop, in its dash");
    for (const way of WAYS) STRIKES.forEach((_, i) => { const x = R.ways[way][i]; out.push(`  ${way.padEnd(9)} ${nameOf(STRIKES[i]).padEnd(22)} ${x.lost} of ${x.met} (${(100 * x.share).toFixed(2)}%); ${x.losing}; ${x.ends.crept}, ${x.ends.stood}, ${x.ends.dashed}`); });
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
