// WebGLEngine/tools/ship/flyEscapeGfModel.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 14 (registered in brain/FLY_ESCAPE_GF_MODEL_WIP.md before this file existed): the published Giant Fiber model (Ache et al. 2019, brain/flyGfLoomModel.mjs) as a hand-written escape
// fly. It reads the scene's observation, computes V_GF each tick, and JUMPS -- goes home until that mover is gone -- from the first tick V_GF reaches its threshold. The threshold and the tick length
// are chosen on TRIAL lives by rule; the chosen fly is scored once on TEST lives beside the reflex (G1) and fleeing everything (G2). No training. The command is tools/ship/takeFlyEscapeGfModel.mjs.
//
//   VOLTS, TICKS, GRID, TRIAL, TEST, ALPHA, RESULTS, WORDS
//   gfFly(volts, tick)          a fresh fly: act(obs) -> [number], with its own memory of the mover (reset at an episode's first tick and when no mover is seen); act.v is the last potential
//   potentialOf(hist, tick)     V_GF from a history of [theta degrees, dtheta/dt degrees a second], newest last, each component at its delay (linear between ticks; 0 before it)
//   lifeReturns(mk, seeds)      { returns (one a life), caught, strikes, fledPass, passes, fed } for a fly factory
//   runRecords()                the whole round's records (the command writes them)
//   checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { EscapeEnv, RULES } from "../../brain/rl/escapeEnv.mjs";
import { CONSTANTS as K } from "../../brain/flyGfLoomModel.mjs";
import { signTest } from "./voxelHome.mjs";

const DEG = 180 / Math.PI;
export const VOLTS = Object.freeze(Array.from({ length: 40 }, (_, k) => Math.round((k + 1) * 5) / 100));
export const TICKS = Object.freeze([0.005, 0.01, 0.02, 0.04, 0.08]);
export const GRID = Object.freeze(TICKS.flatMap((tick) => VOLTS.map((volts) => Object.freeze({ tick, volts }))));   // the tie order: the shorter tick, then the lower threshold
export const TRIAL = Object.freeze(Array.from({ length: 200 }, (_, k) => 60000001 + 7919 * k));
export const TEST = Object.freeze(Array.from({ length: 400 }, (_, k) => 70000001 + 7919 * k));
export const ALPHA = 0.01, RESULTS = "brain/flyEscapeGfModelRound.jsonl", MAX_STEPS = 160;
export const WORDS = Object.freeze({
    G1: ["THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX", "THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN THE REFLEX", "THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX"],
    G2: ["THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN FLEEING FROM EVERYTHING", "THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN FLEEING FROM EVERYTHING", "THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM FLEEING FROM EVERYTHING"],
});

/** See the header. */
export function potentialOf(hist, tick) {
    const n = hist.length, at = (j, d) => { const x = n - 1 - d / tick; if (x < 0) return null; const i = Math.floor(x), f = x - i; return i + 1 < n ? hist[i][j] * (1 - f) + hist[i + 1][j] * f : hist[i][j]; };
    const a1 = at(1, K.d1), a2 = at(0, K.d2), a3 = at(0, K.d3), a4 = at(0, K.d4);
    const lc4 = a1 === null ? 0 : K.C1 * a1;
    const lplc2 = a2 === null || a2 <= 0 ? 0 : K.C2 * Math.exp(-((Math.log(a2) - Math.log(K.C3)) ** 2) / (2 * K.C4 * K.C4));
    const i1 = a3 === null ? 0 : K.C5 + K.C6 / (1 + Math.exp(-(a3 - K.C7) / K.C8));
    const i2 = a4 === null ? 0 : K.C9 * Math.exp(-((a4 - K.C10) ** 2) / (2 * K.C11 * K.C11));
    return K.W_LPLC2 * lplc2 + K.W_LC4 * lc4 + K.W_i1 * i1 + K.W_i2 * i2;
}

/** See the header. */
export function gfFly(volts, tick) {
    if (!(volts > 0 && tick > 0)) throw new Error("flyEscapeGfModel.gfFly: a threshold and a tick length, both above 0");
    let hist = [], jumped = false;
    const act = (o) => {
        if (o[10] === 0 || o[0] === 0) { hist = []; jumped = false; act.v = 0; }   // an episode's first tick, or no mover: the last one is gone
        if (o[0] === 0) return [-1];
        hist.push([o[1] / 2 * DEG, o[2] / 20 * DEG / tick]);
        act.v = potentialOf(hist, tick);
        if (act.v >= volts) jumped = true;
        return [jumped ? 1 : -1];
    };
    act.v = 0;
    return act;
}

/** See the header. */
export function lifeReturns(mk, seeds) {
    const env = new EscapeEnv({ maxSteps: MAX_STEPS }), returns = []; let caught = 0, strikes = 0, fledPass = 0, passes = 0, fed = 0;
    for (const seed of seeds) {
        const act = mk(); let o = env.reset(seed), done = false, ret = 0;
        while (!done) { const r = env.step(act(o)); ret += r.reward; o = r.obs; done = r.done; }
        returns.push(ret); fed += env.fed / MAX_STEPS;
        for (const m of env.log) { if (m.kind === "strike") { strikes++; if (m.caught) caught++; } else { passes++; if (m.fled) fledPass++; } }
    }
    return { returns, caught, strikes, fledPass, passes, fed: fed / seeds.length };
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/** The rule: the highest TRIAL mean; on a tie the first in GRID's order. */
export function chooseOf(points) { let best = null; for (const p of points) if (!best || p.trial > best.trial) best = p; return best; }

/** See the header. */
export function runRecords() {
    const out = [], points = [];
    for (const g of GRID) { const r = lifeReturns(() => gfFly(g.volts, g.tick), TRIAL), p = { kind: "grid", tick: g.tick, volts: g.volts, trial: mean(r.returns), caught: r.caught, strikes: r.strikes }; points.push(p); out.push(p); }
    const c = chooseOf(points);
    out.push({ kind: "choice", tick: c.tick, volts: c.volts, trial: c.trial });
    const fly = (name, mk) => ({ kind: "test", fly: name, ...lifeReturns(mk, TEST) });
    out.push(fly("GF", () => gfFly(c.volts, c.tick)), fly("reflex", () => RULES.reflex), fly("fleeAll", () => RULES.fleeAll));
    return out;
}

/** The registration's checks, as lines; [] when they hold. `deep` recomputes a few trial scores and the reflex's test returns (seconds). */
export function checkRecords(lines, { deep = true } = {}) {
    const bad = [], grid = lines.filter((r) => r && r.kind === "grid"), ch = lines.filter((r) => r && r.kind === "choice"), te = lines.filter((r) => r && r.kind === "test");
    if (lines.some((r) => !r || !["grid", "choice", "test"].includes(r.kind))) bad.push("a record of no registered kind");
    if (grid.length !== GRID.length || GRID.some((g, i) => !grid[i] || grid[i].tick !== g.tick || grid[i].volts !== g.volts) || grid.some((p) => !Number.isFinite(p.trial))) bad.push("the grid is not whole and once, in order");
    if (ch.length !== 1) bad.push("not one choice");
    else { const c = chooseOf(grid); if (!c || ch[0].tick !== c.tick || ch[0].volts !== c.volts || ch[0].trial !== c.trial) bad.push("the choice is not the rule's"); }
    if (te.length !== 3 || te.map((r) => r.fly).join() !== "GF,reflex,fleeAll" || te.some((r) => !Array.isArray(r.returns) || r.returns.length !== TEST.length || !r.returns.every(Number.isFinite))) bad.push("the test is not the three flies on the 400 lives");
    if (deep && !bad.length) {
        const pick = [grid[0], grid[GRID.length - 1], grid.find((p) => p.tick === ch[0].tick && p.volts === ch[0].volts)];
        if (pick.some((p) => mean(lifeReturns(() => gfFly(p.volts, p.tick), TRIAL).returns) !== p.trial)) bad.push("a trial score is not its fly's on the trial lives");
        if (JSON.stringify(lifeReturns(() => RULES.reflex, TEST).returns) !== JSON.stringify(te[1].returns)) bad.push("the reflex's test returns are not the reflex's");
    }
    return bad;
}

const pick = (w, better, worse) => (better ? w[0] : worse ? w[1] : w[2]);
/** See the header. With a failed check no test is made. */
export function reading(lines, opts = {}) {
    const checks = checkRecords(lines, opts);
    if (checks.length) return { checks, G1: null, G2: null };
    const grid = lines.filter((r) => r.kind === "grid"), c = lines.find((r) => r.kind === "choice"), [gf, rx, fa] = lines.filter((r) => r.kind === "test");
    const test = (o) => { const s = signTest(gf.returns.map((x, i) => x - o.returns[i]), 0); return s; };
    const s1 = test(rx), s2 = test(fa);
    const G1 = { ...s1, word: pick(WORDS.G1, s1.p <= ALPHA && s1.above > s1.below, s1.p <= ALPHA && s1.below > s1.above) }, G2 = { ...s2, word: pick(WORDS.G2, s2.p <= ALPHA && s2.above > s2.below, s2.p <= ALPHA && s2.below > s2.above) };
    const flies = Object.fromEntries([gf, rx, fa].map((r) => [r.fly, { mean: mean(r.returns), caught: r.caught, strikes: r.strikes, fledPass: r.fledPass, passes: r.passes, fed: r.fed }]));
    const byTick = TICKS.map((tick) => chooseOf(grid.filter((p) => p.tick === tick)));
    const edge = { volts: c.volts === VOLTS[0] || c.volts === VOLTS.at(-1), tick: c.tick === TICKS[0] || c.tick === TICKS.at(-1) };
    const seen = [16, 12, 8, 4, 2].map((d) => { const th = 2 * Math.atan(0.6 / d) * DEG, rate = 2 * 0.6 * 0.55 / (d * d + 0.36) * DEG / c.tick, long = (r) => Array.from({ length: Math.ceil(0.04 / c.tick) + 1 }, () => [th, r]); return { d, theta: th, still: potentialOf(long(0), c.tick), moving: potentialOf(long(rate), c.tick) }; });   // each held long enough that every delay has passed
    return { checks, choice: c, edge, byTick, flies, G1, G2, seen };
}
const f4 = (x) => x.toFixed(4), pe = (p) => p.toExponential(3);
/** See the header. */
export function readingLines(R) {
    if (R.checks.length) return ["THE CHECKS FAIL: " + R.checks.join("; ")];
    const L = ["the checks hold: the grid of 200 flies whole and in order, three trial scores again to the bit, the choice the rule's, three flies on the 400 test lives, the reflex's again"];
    L.push(`chosen: threshold ${R.choice.volts} mV, tick ${R.choice.tick * 1000} ms, trial mean ${f4(R.choice.trial)}${R.edge.volts || R.edge.tick ? " -- AT THE GRID'S EDGE (" + [R.edge.volts ? "threshold" : "", R.edge.tick ? "tick" : ""].filter(Boolean).join(", ") + ")" : ""}`);
    L.push("best on trial at each tick: " + R.byTick.map((p) => `${p.tick * 1000} ms ${p.volts} mV ${f4(p.trial)}`).join(" | "));
    L.push("fly      test mean  caught/strikes  fled passes  fed");
    for (const [n, f] of Object.entries(R.flies)) L.push(`${n.padEnd(8)} ${f4(f.mean)}     ${f.caught}/${f.strikes}`.padEnd(32) + `${f.fledPass}/${f.passes}`.padEnd(13) + f4(f.fed));
    L.push(`G1 (GF against the reflex, the same life): ${R.G1.above} above, ${R.G1.below} below, ${R.G1.ties} equal; exact two-sided p ${pe(R.G1.p)}`, "  " + R.G1.word);
    L.push(`G2 (GF against fleeing everything): ${R.G2.above} above, ${R.G2.below} below, ${R.G2.ties} equal; exact two-sided p ${pe(R.G2.p)}`, "  " + R.G2.word);
    L.push("described: the potential for a strike at " + R.seen.map((s) => `${s.d} cells (${s.theta.toFixed(1)} deg): ${s.still.toFixed(3)} still, ${s.moving.toFixed(3)} closing`).join("; ") + " mV");
    return L;
}

/** run | read */
export function parseArgs(argv) {
    if (!Array.isArray(argv) || argv.length !== 1) return null;
    return argv[0] === "run" || argv[0] === "read" ? { cmd: argv[0] } : null;
}
