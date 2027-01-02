// WebGLEngine/tools/ship/pinballLanes.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIT LANES, the round (brain/PINBALL_LANES_WIP.md): eight brains trained for seconds, lights and rows on the table of brain/pinball/pinballLanes.mjs, a champion by what it is paid on the validation balls, and then the champion, the same
// champion told of no light, and the three hand players on 1,200 fresh balls.
//   Q1 BRAIN against STILL, Q2 BRAIN against AIMED, Q3 BRAIN against UNTOLD: the mean over the balls of the difference in rows, the signs flipped at random 100,000 times, two-sided, alpha 0.01 each, no correction.
// The command is tools/ship/takePinballLanes.mjs. Nothing of an earlier round is edited.
"use strict";
import { createHash } from "node:crypto";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { FlightPolicy, trainDockES } from "../../brain/rl/dockPolicy.js"; import { quickly } from "../../brain/rl/quickLives.mjs"; import { quickTable } from "../../brain/pinball/pinballQuick.mjs"; import { PinballSimV } from "../../brain/pinball/pinballVariant.mjs";
import * as L from "../../brain/pinball/pinballLanes.mjs"; import { hashWeights, RECIPE as R8, simHash as hash8 } from "./pinball8.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, FILE = "brain/pinball/pinballLanes.mjs";
export const RESULTS = "brain/pinballLanesRound.jsonl", BASELINE = "brain/pinballLanesBaseline.json", LIMIT = 60, PAID = Object.freeze({ limit: LIMIT, row: 20, light: 5 }), ALPHA = 0.01, FLIPS = 100000, FLIP_SEED = 20270102;
export const BRAIN_SEEDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]), RECIPE = Object.freeze({ ...R8, iters: 300, maxSteps: new L.LaneEnv(PAID).maxSteps });
export const VALID = Object.freeze(Array.from({ length: 200 }, (_, i) => 890001 + i)), AUDIT = Object.freeze(Array.from({ length: 1200 }, (_, i) => 1030001 + i)), HANDS = Object.freeze(["STILL", "FLIPS", "AIMED"]);
export const WORDS = Object.freeze({ Q1: Object.freeze(["THE BRAIN COMPLETES MORE ROWS THAN COME BY THEMSELVES", "THE BRAIN COMPLETES FEWER ROWS THAN COME BY THEMSELVES", "THE BRAIN'S ROWS CANNOT BE TOLD FROM THOSE THAT COME BY THEMSELVES"]),
    Q2: Object.freeze(["THE BRAIN COMPLETES MORE ROWS THAN THE HAND PLAYER THAT AIMS", "THE BRAIN COMPLETES FEWER ROWS THAN THE HAND PLAYER THAT AIMS", "THE BRAIN'S ROWS CANNOT BE TOLD FROM THE HAND PLAYER'S THAT AIMS"]),
    Q3: Object.freeze(["THE BRAIN USES THE LIGHTS IT IS TOLD", "THE BRAIN DOES BETTER UNTOLD", "IT CANNOT BE SAID THAT THE BRAIN USES THE LIGHTS"]) });
export const simHash = (read = (f) => fs.readFileSync(path.join(ENG, f))) => createHash("sha256").update(hash8(read)).update(read(FILE)).digest("hex");
export { hashWeights };
/** One ball, its sixtieths of a second worked out in WebAssembly where that can be had, to the same bit. */
export const play = (seed, control, opts = {}) => L.playLanes(seed, control, { ...opts, timeLimit: LIMIT, sim: quickTable(new PinballSimV({ table: L.LANES, seed, strength: L.STRENGTH, timeLimit: LIMIT })) });
export const handsOf = (who) => (who === "AIMED" ? [L.aimed, {}] : [L.hands, { moves: who !== "STILL" }]);
export const handBalls = (who, balls = AUDIT) => { const [make, opts] = handsOf(who); return balls.map((s) => play(s, make(), opts)); };
export const actOf = (weights) => { const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: L.OBS, actDim: 3 }); p.setParams(Float32Array.from(weights)); return (o) => p.act(o); };
export const brainBalls = (weights, balls = AUDIT, untold = false) => { const act = actOf(weights); return balls.map((s) => play(s, L.brainHands(act, { untold }))); };
/** What a ball is paid, from its record. */
export const paid = (b) => b.seconds + PAID.row * b.rows + PAID.light * b.lights;

export function trainBrain(seed, recipe = RECIPE, balls = VALID) {
    const t = Date.now(), out = trainDockES(quickly({ ...recipe, envFactory: (o = {}) => new L.LaneEnv({ ...PAID, ...(o.maxSteps ? { maxSteps: o.maxSteps } : {}) }), seed, obsDim: L.OBS, actDim: 3 })), weights = Array.from(out.params), minutes = (Date.now() - t) / 60000, v = brainBalls(weights, balls);
    return { kind: "brain", seed, recipe, paid: PAID, simHash: simHash(), weights, weightsHash: hashWeights(weights), history: out.history.map((h) => h.avgReturn), minutes, valid: v, validPaid: mean(v.map(paid)) };
}
export const champion = (brains) => [...brains].sort((a, b) => b.validPaid - a.validPaid || a.seed - b.seed)[0];
export const auditOf = (brain, balls = AUDIT) => ({ kind: "audit", seed: brain.seed, weightsHash: brain.weightsHash, simHash: simHash(), BRAIN: brainBalls(brain.weights, balls), UNTOLD: brainBalls(brain.weights, balls, true) });
export const baseline = () => ({ kind: "baseline", simHash: simHash(), ...Object.fromEntries(HANDS.map((w) => [w, handBalls(w)])) });

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Two lists, ball by ball: the mean of a - b, and how often that mean is as far from nothing when each ball's sign is a coin's. Whole numbers are summed, so a tie is a tie. */
export function flipTest(a, b, { flips = FLIPS, seed = FLIP_SEED } = {}) {
    const d = a.map((v, i) => v - b[i]), some = d.filter((v) => v), sum = Math.abs(d.reduce((x, y) => x + y, 0)), rng = mulberry32(seed); let as = 0;
    for (let f = 0; f < flips; f++) { let t = 0, bits = 0, left = 0; for (let i = 0; i < some.length; i++) { if (!left) { bits = Math.floor(rng() * 4294967296); left = 32; } t += bits & 1 ? some[i] : -some[i]; bits >>>= 1; left--; } if (Math.abs(t) >= sum) as++; }
    return { mean: mean(d), above: d.filter((v) => v > 0).length, below: d.filter((v) => v < 0).length, equal: d.length - some.length, p: (as + 1) / (flips + 1) };
}
const word = (q, t) => WORDS[q][t.p >= ALPHA ? 2 : t.mean > 0 ? 0 : 1];
const ENDS = ["drain", "time", "still"], ballOk = (b, s) => b && b.s === s && ["seconds", "rows", "lights", "through", "points", "launches"].every((k) => Number.isFinite(b[k])) && b.seconds >= 0 && b.seconds <= LIMIT + 1e-6 && ENDS.includes(b.end) && 3 * b.rows <= b.lights && b.lights <= b.through, whole = (v, balls) => Array.isArray(v) && v.length === balls.length && v.every((b, i) => ballOk(b, balls[i]));
/** [] when the records are whole. */
export function checkRecords(lines, base, hash = simHash()) {
    const bad = [], brains = lines.filter((r) => r && r.kind === "brain"), again = lines.filter((r) => r && r.kind === "recheck"), audits = lines.filter((r) => r && r.kind === "audit"); if (lines.some((r) => !r || !["brain", "recheck", "audit"].includes(r.kind))) bad.push("a record of no registered kind");
    if (!base || base.kind !== "baseline" || base.simHash !== hash || !HANDS.every((w) => whole(base[w], AUDIT))) bad.push("the hand players' balls are not the registered ones on this table");
    for (const s of BRAIN_SEEDS) if (brains.filter((b) => b.seed === s).length !== 1) bad.push(`brain ${s} is not there once`);
    for (const b of [...brains, ...again]) if (J(b.recipe) !== J(RECIPE) || J(b.paid) !== J(PAID) || b.simHash !== hash || hashWeights(b.weights) !== b.weightsHash || !whole(b.valid, VALID) || Math.abs(b.validPaid - mean(b.valid.map(paid))) > 1e-9 || b.history.length !== RECIPE.iters) bad.push(`${b.kind} ${b.seed} is not as registered`);
    const one = brains.find((b) => b.seed === BRAIN_SEEDS[0]); if (again.length !== 1 || !one || again[0].seed !== one.seed) bad.push("brain 1 was not trained a second time");
    const ch = brains.length === BRAIN_SEEDS.length ? champion(brains) : null, a = audits[0]; if (audits.length !== 1 || !ch || a.seed !== ch.seed || a.weightsHash !== ch.weightsHash || a.simHash !== hash || !whole(a.BRAIN, AUDIT) || !whole(a.UNTOLD, AUDIT)) bad.push("the audit is not the champion's, once, on the registered balls"); return bad;
}
export function reading(lines, base, hash) {
    const checks = checkRecords(lines, base, hash); if (checks.length) return { checks }; const brains = lines.filter((r) => r.kind === "brain").sort((a, b) => a.seed - b.seed), a = lines.find((r) => r.kind === "audit"), again = lines.find((r) => r.kind === "recheck"), all = { BRAIN: a.BRAIN, UNTOLD: a.UNTOLD, ...Object.fromEntries(HANDS.map((w) => [w, base[w]])) }, rows = (w) => all[w].map((b) => b.rows), test = (q, w) => { const t = flipTest(rows("BRAIN"), rows(w)); return { ...t, word: word(q, t) }; };
    const told = (v) => { const s = (k) => mean(v.map((b) => b[k])); return { rows: s("rows"), seconds: s("seconds"), points: s("points"), through: s("through"), lightsAPass: s("lights") / s("through"), rowsA100: 100 * s("rows") / s("through"), none: v.filter((b) => !b.rows).length, alive: v.filter((b) => b.end === "time").length }; };
    return { checks, champion: a.seed, valid: brains.map((b) => [b.seed, b.validPaid, mean(b.valid.map((v) => v.rows)), mean(b.valid.map((v) => v.seconds))]), same: again.weightsHash === brains[0].weightsHash && J(again.valid) === J(brains[0].valid), minutes: [...brains, again].map((b) => b.minutes), Q1: test("Q1", "STILL"), Q2: test("Q2", "AIMED"), Q3: test("Q3", "UNTOLD"), players: Object.fromEntries(Object.entries(all).map(([w, v]) => [w, told(v)])) };
}
export function readingLines(r) {
    if (r.checks.length) return ["the records do not hold:", ...r.checks.map((c) => "  " + c)]; const n = (v, d = 3) => v.toFixed(d), out = [`champion: brain ${r.champion}; brain 1 twice the same to the bit: ${r.same ? "yes" : "NO"}; longest training ${n(Math.max(...r.minutes), 1)} min`, "brain: paid a validation ball, rows, seconds", ...r.valid.map(([s, p, w, t]) => `  ${s}  ${n(p, 2)}  ${n(w)}  ${n(t, 1)}`)];
    for (const q of ["Q1", "Q2", "Q3"]) { const t = r[q]; out.push(`${q}: ${t.word}`, `    ${t.mean >= 0 ? "+" : ""}${n(t.mean, 4)} rows a ball; ${t.above} balls above, ${t.below} below, ${t.equal} equal; p ${t.p.toExponential(2)}`); }
    out.push("player  rows a ball  seconds  points  passes  lights a pass  rows per 100 passes  balls with no row  alive at the limit"); for (const [w, v] of Object.entries(r.players)) out.push(`  ${w.padEnd(7)} ${n(v.rows)}  ${n(v.seconds, 1)}  ${n(v.points, 0)}  ${n(v.through, 2)}  ${n(v.lightsAPass)}  ${n(v.rowsA100, 1)}  ${v.none}  ${v.alive}`); return out;
}
