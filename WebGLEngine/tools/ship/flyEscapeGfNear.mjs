// WebGLEngine/tools/ship/flyEscapeGfNear.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 19 (registered in brain/FLY_ESCAPE_GF_NEAR_WIP.md before this file was committed): round 14's model fly (tools/ship/flyEscapeGfModel.mjs gfFly, unchanged) in the TAKE-OFF scene
// (brain/rl/escapeEnv.mjs `takeoff: true`: a jump is out of reach at once and away AWAY ticks). The threshold and the tick are chosen on TRIAL lives by round 14's rule; the chosen fly is scored once
// on TEST lives beside the reflex (G1) and fleeing everything (G2). No training. The command is tools/ship/takeFlyEscapeGfNear.mjs.
//
//   VOLTS, TICKS, GRID, chooseOf, gfFly, potentialOf (round 14's), TRIAL, TEST, ALPHA, RESULTS, MAX_STEPS, SCENE, WORDS
//   lifeReturns(mk, seeds)      { returns, caught, strikes, fledPass, passes, fed } in the take-off scene
//   runRecords(), checkRecords(lines), reading(lines), readingLines(R), parseArgs(argv)
"use strict";
import { EscapeEnv, RULES } from "../../brain/rl/escapeEnv.mjs";
import { signTest } from "./voxelHome.mjs";
import { VOLTS, TICKS, GRID, chooseOf, gfFly, potentialOf } from "./flyEscapeGfModel.mjs";

export { VOLTS, TICKS, GRID, chooseOf, gfFly, potentialOf };
const DEG = 180 / Math.PI;
export const TRIAL = Object.freeze(Array.from({ length: 200 }, (_, k) => 62000001 + 7919 * k));
export const TEST = Object.freeze(Array.from({ length: 400 }, (_, k) => 72000001 + 7919 * k));
export const ALPHA = 0.01, RESULTS = "brain/flyEscapeGfNearRound.jsonl", MAX_STEPS = 160, SCENE = Object.freeze({ takeoff: true });
export const WORDS = Object.freeze({
    G1: ["IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN THE REFLEX", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX"],
    G2: ["IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN FLEEING FROM EVERYTHING", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN FLEEING FROM EVERYTHING", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM FLEEING FROM EVERYTHING"],
});

/** See the header. */
export function lifeReturns(mk, seeds) {
    const env = new EscapeEnv({ maxSteps: MAX_STEPS, ...SCENE }), returns = []; let caught = 0, strikes = 0, fledPass = 0, passes = 0, fed = 0;
    for (const seed of seeds) {
        const act = mk(); let o = env.reset(seed), done = false, ret = 0;
        while (!done) { const r = env.step(act(o)); ret += r.reward; o = r.obs; done = r.done; }
        returns.push(ret); fed += env.fed / MAX_STEPS;
        for (const m of env.log) { if (m.kind === "strike") { strikes++; if (m.caught) caught++; } else { passes++; if (m.fled) fledPass++; } }
    }
    return { returns, caught, strikes, fledPass, passes, fed: fed / seeds.length };
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;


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
    const seen = [4, 3, 2.5, 2].map((d) => { const th = 2 * Math.atan(0.6 / d) * DEG, rate = 2 * 0.6 * 0.55 / (d * d + 0.36) * DEG / c.tick, long = (r) => Array.from({ length: Math.ceil(0.04 / c.tick) + 1 }, () => [th, r]); return { d, theta: th, still: potentialOf(long(0), c.tick), moving: potentialOf(long(rate), c.tick) }; });   // each held long enough that every delay has passed
    return { checks, choice: c, edge, byTick, flies, G1, G2, seen };
}
const f4 = (x) => x.toFixed(4), pe = (p) => p.toExponential(3);
/** See the header. */
export function readingLines(R) {
    if (R.checks.length) return ["THE CHECKS FAIL: " + R.checks.join("; ")];
    const L = ["the checks hold: the grid of 200 flies whole and in order, three trial scores again to the bit, the choice the rule's, three flies on the 400 test lives, the reflex's again"];
    L.push(`chosen: threshold ${R.choice.volts} mV, tick ${R.choice.tick * 1000} ms, trial mean ${f4(R.choice.trial)}${R.edge.volts || R.edge.tick ? " -- AT THE GRID'S EDGE (" + [R.edge.volts ? "threshold" : "", R.edge.tick ? "tick" : ""].filter(Boolean).join(", ") + ")" : ""}`);
    L.push("best on trial at each tick: " + R.byTick.map((p) => `${p.tick * 1000} ms ${p.volts} mV ${f4(p.trial)}`).join(" | "));
    L.push("fly      test mean  caught/strikes  fled passes  fed (take-off scene)");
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
