// WebGLEngine/brain/subShipTrainer.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SUB, TRAINED FOR THE SHIP ARENA (Keith, 2026-11-29: "a trained sub"). The hand-built subs each answer one ship: the knuckle the hunter, the raider the screened
// convoy, the wary sub the hedgehog -- and each pays for it elsewhere (the wary sub never presses an attack; the raider dies to the hedgehog). This trains ONE sub against
// all of them, by its numbers, and asks the held-out seeds whether it beats the best all-rounder built by hand (the raider).
//
//   THE SEAT      brain/subChargeEvasion.mjs withChargeEvasion(brain/subConvoyAttack.mjs withConvoyAttack(brain/subTactics.mjs makeTactician(tactics)), { overhead, evadeTime })
//                 -- the raider's structure, its numbers free: the tactician's twelve (THETA_BOUNDS) and the knuckle's trigger elevation and time
//   THE FIGHTS    a hunting corvette, a hedgehog corvette, a freighter screened by a hunting corvette, a lone zigzagging freighter (FIGHTS)
//   THE FITNESS   the duel's own score for the sub (brain/subShipDuel.mjs: damage dealt / the target's hit points, less damage taken / 100, +0.5 a kill, -0.5 lost, + up to
//                 0.5 for speed), the mean over the fights and the TRAINING seeds
//   THE SEARCH    (1+1)-ES in the unit cube from the raider's numbers, as brain/shipHelmTrainer.mjs's
//   THE CLAIM     on HELD-OUT seeds nothing has flown (HOLDOUT): the trained sub against the raider, the same duels, by fight. Not a registered study
//
//   node brain/subShipTrainer.mjs [--iterations 60] [--out brain/subShipTrained.json]
//
// THE SECOND RUN (2026-11-29, brain/subShipTrained.json now): 32 training seeds a fight (1101-1132), held out on 64 (1201-1264). Training fitness 0.53 -> 0.74; HELD OUT,
// 0.462 (the raider) -> 0.648 (trained), z 5.11 over 256 paired duels -- lost to the hedgehog 8 times of 64 against 22, the screened freighter sunk 25 times against 17, the
// lone one 55 against 50, the hunter corvette no change. TRAINED_THETA is its theta (the gate holds them equal); makeTrainedSub() the sub it makes. Not a registered study.
// THE FIRST RUN (2026-11-29), said plainly: training fitness 0.42 -> 0.95 on seeds 701-708, but on the held-out 801-832 the trained sub could NOT
// be told from the raider (0.574 against 0.513, z 0.83, 128 paired duels). It bought aggression -- it sank the hunter corvette 3 times and the hedgehog corvette 4 (the raider
// never), the lone freighter 32 of 32 (27) -- and paid with its life against the hedgehog (lost 16 of 32 against 6). Eight training seeds a fight overfit; the raider stays
// the hand-built all-rounder.
// Pure but for the command line: no DOM, no Math.random, no clock in the search.
"use strict";
import * as D from "./subShipDuel.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
import * as EV from "./subChargeEvasion.mjs";
import * as CA from "./subConvoyAttack.mjs";
import { KNUCKLE_BOUNDS, BOUNDS, NAMES, RAIDER_THETA, clampTheta, makeSub, TRAINED_THETA, makeTrainedSub } from "./subShipTrainedSub.mjs";
export { KNUCKLE_BOUNDS, BOUNDS, NAMES, RAIDER_THETA, clampTheta, makeSub, TRAINED_THETA, makeTrainedSub };   // the seat lives in brain/subShipTrainedSub.mjs (no import of the duel: brain/subShipDuel.mjs's command line loads it)

export const FIGHTS = Object.freeze([
    Object.freeze({ name: "hunter corvette", sc: { cls: "corvette", helm: "hunter" } }),
    Object.freeze({ name: "hedgehog corvette", sc: { cls: "corvette", helm: "hedgehog" } }),
    Object.freeze({ name: "screened freighter", sc: { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } } }),
    Object.freeze({ name: "lone freighter", sc: { cls: "freighter", helm: "zigzag" } }),
]);
export const TRAIN = Object.freeze(Array.from({ length: 8 }, (_, i) => 701 + i)), HOLDOUT = Object.freeze(Array.from({ length: 32 }, (_, i) => 801 + i));
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export const toUnit = (th) => NAMES.map((k) => (th[k] - BOUNDS[k][0]) / (BOUNDS[k][1] - BOUNDS[k][0]));
export const fromUnit = (u) => clampTheta(Object.fromEntries(NAMES.map((k, i) => [k, BOUNDS[k][0] + clamp(u[i], 0, 1) * (BOUNDS[k][1] - BOUNDS[k][0])])));
/** A theta's duels on `seeds`: { mean, rows: [{ fight, seed, score, lost, won }] }. */
export function evaluate(theta, seeds, { fights = FIGHTS } = {}) {
    const rows = [];
    for (const f of fights) for (const seed of seeds) { const r = D.duel({ tactics: makeSub(theta), pilot: AS.pilot() }, D.scenario(seed, f.sc)); rows.push({ fight: f.name, seed, score: r.score, lost: r.subFate === "sunk", won: r.winner === "sub" }); }
    return { mean: rows.reduce((a, x) => a + x.score, 0) / rows.length, rows };
}
/** The (1+1)-ES from `start` (default the raider's numbers). */
export function train({ iterations = 60, seed = 11, seeds = TRAIN, start = RAIDER_THETA, sigma0 = 0.15, log = () => {}, ...ev } = {}) {
    const rnd = mulberry(seed >>> 0), gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let parent = toUnit(clampTheta(start)), best = evaluate(fromUnit(parent), seeds, ev).mean, sigma = sigma0; const history = [{ it: 0, fitness: best, accepted: true, sigma }];
    log(`  start ${best.toFixed(4)}`);
    for (let it = 1; it <= iterations; it++) {
        const child = parent.map((x) => clamp(x + sigma * gauss(), 0, 1)), f = evaluate(fromUnit(child), seeds, ev).mean, accepted = f > best;
        if (accepted) { parent = child; best = f; sigma = Math.min(0.5, sigma * 1.5); } else sigma = Math.max(0.01, sigma * 0.82);
        history.push({ it, fitness: best, accepted, sigma }); if (accepted) log(`  it ${it}: ${best.toFixed(4)}`);
    }
    return { theta: fromUnit(parent), fitness: best, history };
}
/** The held-out reading: the trained sub against the raider on HOLDOUT, the same duels, by fight. */
export function holdout(theta, { seeds = HOLDOUT, ...ev } = {}) {
    const a = evaluate(RAIDER_THETA, seeds, ev), b = evaluate(theta, seeds, ev), diffs = a.rows.map((x, i) => b.rows[i].score - x.score);
    const mean = diffs.reduce((p, q) => p + q, 0) / diffs.length, sd = Math.sqrt(diffs.reduce((p, q) => p + (q - mean) ** 2, 0) / (diffs.length - 1)), z = sd > 0 ? mean / (sd / Math.sqrt(diffs.length)) : NaN;
    const fights = Object.fromEntries((ev.fights || FIGHTS).map((f) => { const ra = a.rows.filter((x) => x.fight === f.name), rb = b.rows.filter((x) => x.fight === f.name), m = (rs) => rs.reduce((p, q) => p + q.score, 0) / rs.length;
        return [f.name, { raider: { score: m(ra), lost: ra.filter((x) => x.lost).length, won: ra.filter((x) => x.won).length }, trained: { score: m(rb), lost: rb.filter((x) => x.lost).length, won: rb.filter((x) => x.won).length }, n: ra.length }]; }));
    return { seeds: [seeds[0], seeds[seeds.length - 1]], raider: a.mean, trained: b.mean, lead: { mean, z, n: diffs.length }, fights };
}

if (typeof process !== "undefined" && process.argv && /subShipTrainer\.mjs$/.test(process.argv[1] || "")) {   // no node import: a page may import this module
    const rest = process.argv.slice(2), opt = (k, d) => { const i = rest.indexOf("--" + k); return i >= 0 ? rest[i + 1] : d; };
    const iterations = Number(opt("iterations", 60)), out = opt("out", null), range = (from, n, d) => (from ? Array.from({ length: Number(n) }, (_, i) => Number(from) + i) : d);
    // --train-from N --train-count N --holdout-from N --holdout-count N (2026-11-29, the second run: the first's 8 seeds a fight overfit)
    const TR = range(opt("train-from", null), opt("train-count", 32), TRAIN), HO = range(opt("holdout-from", null), opt("holdout-count", 64), HOLDOUT);
    console.log(`[subShipTrainer] (1+1)-ES, ${iterations} steps, ${NAMES.length} numbers, from the raider's -- ${FIGHTS.map((f) => f.name).join(", ")}, seeds ${TR[0]}-${TR.at(-1)}`);
    const t = train({ iterations, seeds: TR, log: (m) => console.log(m) }), h = holdout(t.theta, { seeds: HO });
    console.log(`trained (training fitness ${t.fitness.toFixed(4)}): ${JSON.stringify(t.theta)}`);
    console.log(`HELD OUT, seeds ${h.seeds.join("-")}: raider ${h.raider.toFixed(4)}, trained ${h.trained.toFixed(4)}; lead ${h.lead.mean >= 0 ? "+" : ""}${h.lead.mean.toFixed(4)} (z ${Number.isFinite(h.lead.z) ? h.lead.z.toFixed(2) : "--"}, ${h.lead.n} paired duels)`);
    for (const [k, c] of Object.entries(h.fights)) console.log(`  ${k.padEnd(20)} score ${c.raider.score.toFixed(3)} -> ${c.trained.score.toFixed(3)}; sub lost ${c.raider.lost} -> ${c.trained.lost}, won ${c.raider.won} -> ${c.trained.won} of ${c.n}`);
    if (out) { const fs = await import("node:fs"); fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipTrainer.mjs", iterations, train: [TR[0], TR.at(-1)], theta: t.theta, fitness: t.fitness, history: t.history, holdout: h }, null, 1) + "\n"); console.log(`wrote ${out}`); }
}
