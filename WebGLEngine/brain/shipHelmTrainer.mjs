// WebGLEngine/brain/shipHelmTrainer.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHIP'S SEAT, TRAINED (Keith, 2026-11-28: "a trainable ... seat for the ship's helm"). The hunter (brain/shipHelm.mjs) is a hand-written helm with numbers in it -- how
// often it pings, how near the stern must be to drop, when it locks its run, how long it combs a torpedo, how long a datum lives. HUNTER_THETA names them; a (1+1)
// evolution strategy tunes them against the subs it will meet: the hand tactician (brain/subTactics.mjs) AND the same with the knuckle over it
// (brain/subChargeEvasion.mjs), which beats the hand-set hunter outright.
//
//   THE SEAT      makeHelm("hunter", { base, ...theta }) -- the same contract as every helm: the trained seat is the hunter with other numbers, nothing else
//   THE FITNESS   over the TRAINING seeds, each class in CLASSES, both subs: +1 for the sub sunk, + the damage it took / its 100 hp x 0.5, -1 for the ship sunk, - the damage
//                 the ship took / its hit points x 0.5; the mean. Deterministic: the same theta, the same fitness
//   THE SEARCH    (1+1)-ES in the bounds' unit cube, a seeded Gaussian step (sigma 0.15, x 1.5 on success, x 0.82 on failure: the one-fifth rule), `iterations` steps
//   THE CLAIM     is read on HELD-OUT seeds no search or gate flew before (HOLDOUT): the trained theta against the hand-set default, the same duels. Not a registered study
//
//   node brain/shipHelmTrainer.mjs [--iterations 60] [--out brain/shipHelmTrained.json]       trains, writes the theta and its held-out reading
// Pure but for the command line: no DOM, no Math.random, no clock in the search.
"use strict";
import * as D from "./subShipDuel.mjs";
import * as HELM from "./shipHelm.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
import * as EV from "./subChargeEvasion.mjs";
import * as SH from "../physics/mechanics/surfaceShip.mjs";

export const HUNTER_THETA = Object.freeze({ pingEvery: [2, 20], dropRadius: [10, 80], runIn: [10, 200], huntEvadeTime: [0, 60], datumLife: [10, 120] });
export const THETA_NAMES = Object.freeze(Object.keys(HUNTER_THETA));
export const DEFAULT_THETA = Object.freeze(Object.fromEntries(THETA_NAMES.map((k) => [k, HELM.HELM_DEFAULTS[k]])));
export const CLASSES = Object.freeze(["corvette", "destroyer"]), SUBS = Object.freeze(["plain", "knuckle"]);
export const TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 101 + i)), HOLDOUT = Object.freeze(Array.from({ length: 32 }, (_, i) => 201 + i));
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** theta clipped into HUNTER_THETA (a missing name takes the hand-set default). */
export const clampTheta = (theta = {}) => Object.freeze(Object.fromEntries(THETA_NAMES.map((k) => [k, clamp(Number.isFinite(theta[k]) ? theta[k] : DEFAULT_THETA[k], ...HUNTER_THETA[k])])));
export const toUnit = (theta) => THETA_NAMES.map((k) => (theta[k] - HUNTER_THETA[k][0]) / (HUNTER_THETA[k][1] - HUNTER_THETA[k][0]));
export const fromUnit = (u) => clampTheta(Object.fromEntries(THETA_NAMES.map((k, i) => [k, HUNTER_THETA[k][0] + clamp(u[i], 0, 1) * (HUNTER_THETA[k][1] - HUNTER_THETA[k][0])])));

/** One duel's value to the SHIP (see THE FITNESS). */
export function valueOf(r, cls) {
    const hp = SH.SHIP_CLASSES[cls].hp;
    return (r.subFate === "sunk" ? 1 : 0) + 0.5 * r.taken / D.SUB_HP - (r.winner === "sub" ? 1 : 0) - 0.5 * (hp - r.shipHp) / hp;
}
/** The duels of a theta on `seeds`: { mean, rows: [{ cls, sub, seed, value, subSunk, shipSunk }] }. */
export function evaluate(theta, seeds, { classes = CLASSES, subs = SUBS, seconds = D.SECONDS } = {}) {
    const th = clampTheta(theta), rows = [];
    for (const cls of classes) for (const sub of subs) for (const seed of seeds) {
        const sc = D.scenario(seed, { cls, helm: "hunter" }), t = TA.makeTactician();
        const r = D.duel({ tactics: sub === "knuckle" ? EV.withChargeEvasion(t) : t, pilot: AS.pilot() }, sc, { seconds, helm: HELM.makeHelm("hunter", { base: sc.ship.heading, ...th }) });
        rows.push({ cls, sub, seed, value: valueOf(r, cls), subSunk: r.subFate === "sunk", shipSunk: r.winner === "sub" });
    }
    return { mean: rows.reduce((a, x) => a + x.value, 0) / rows.length, rows };
}
/** The (1+1)-ES. Returns { theta, fitness, history: [{ it, fitness, accepted, sigma }] }. */
export function train({ iterations = 60, seed = 7, seeds = TRAIN, start = DEFAULT_THETA, sigma0 = 0.15, log = () => {}, ...ev } = {}) {
    const rnd = mulberry(seed >>> 0), gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let parent = toUnit(clampTheta(start)), best = evaluate(fromUnit(parent), seeds, ev).mean, sigma = sigma0; const history = [{ it: 0, fitness: best, accepted: true, sigma }];
    log(`  start ${best.toFixed(4)}  ${JSON.stringify(fromUnit(parent))}`);
    for (let it = 1; it <= iterations; it++) {
        const child = parent.map((x) => clamp(x + sigma * gauss(), 0, 1)), f = evaluate(fromUnit(child), seeds, ev).mean, accepted = f > best;
        if (accepted) { parent = child; best = f; sigma = Math.min(0.5, sigma * 1.5); } else sigma = Math.max(0.01, sigma * 0.82);
        history.push({ it, fitness: best, accepted, sigma }); if (accepted) log(`  it ${it}: ${best.toFixed(4)}  ${JSON.stringify(fromUnit(parent))}`);
    }
    return { theta: fromUnit(parent), fitness: best, history };
}
/** The held-out reading: the trained theta against the default, on HOLDOUT, by class and sub (subs sunk, ships sunk, mean value). */
export function holdout(theta, { seeds = HOLDOUT, ...ev } = {}) {
    const a = evaluate(DEFAULT_THETA, seeds, ev), b = evaluate(theta, seeds, ev), cells = {};
    for (const [name, r] of [["default", a], ["trained", b]]) for (const x of r.rows) { const k = `${x.cls}.${x.sub}`; cells[k] = cells[k] || {}; const c = (cells[k][name] = cells[k][name] || { n: 0, subSunk: 0, shipSunk: 0, value: 0 }); c.n++; c.subSunk += x.subSunk; c.shipSunk += x.shipSunk; c.value += x.value / (seeds.length); }
    const diffs = a.rows.map((x, i) => b.rows[i].value - x.value), mean = diffs.reduce((p, q) => p + q, 0) / diffs.length, sd = Math.sqrt(diffs.reduce((p, q) => p + (q - mean) ** 2, 0) / (diffs.length - 1)), z = mean / (sd / Math.sqrt(diffs.length));
    return { seeds: [seeds[0], seeds[seeds.length - 1]], default: a.mean, trained: b.mean, lead: { mean, z, n: diffs.length }, cells };
}

if (typeof process !== "undefined" && process.argv && /shipHelmTrainer\.mjs$/.test(process.argv[1] || "")) {   // no node import: a page may import this module
    const rest = process.argv.slice(2), opt = (k, d) => { const i = rest.indexOf("--" + k); return i >= 0 ? rest[i + 1] : d; };
    const iterations = Number(opt("iterations", 60)), out = opt("out", null);
    console.log(`[shipHelmTrainer] (1+1)-ES, ${iterations} steps, the hunter's ${THETA_NAMES.join(", ")} -- ${CLASSES.join(" and ")} against the plain and the knuckling sub, seeds ${TRAIN[0]}-${TRAIN.at(-1)}`);
    const t = train({ iterations, log: (m) => console.log(m) }), h = holdout(t.theta);
    console.log(`trained ${JSON.stringify(t.theta)} (training fitness ${t.fitness.toFixed(4)})`);
    console.log(`HELD OUT, seeds ${h.seeds.join("-")}: default ${h.default.toFixed(4)}, trained ${h.trained.toFixed(4)}; lead ${h.lead.mean >= 0 ? "+" : ""}${h.lead.mean.toFixed(4)} (z ${h.lead.z.toFixed(2)}, ${h.lead.n} paired duels)`);
    for (const [k, c] of Object.entries(h.cells)) console.log(`  ${k.padEnd(20)} sub sunk ${c.default.subSunk} -> ${c.trained.subSunk} of ${c.default.n}, ship sunk ${c.default.shipSunk} -> ${c.trained.shipSunk}`);
    if (out) { const fs = await import("node:fs"); fs.writeFileSync(out, JSON.stringify({ tool: "brain/shipHelmTrainer.mjs", iterations, train: [TRAIN[0], TRAIN.at(-1)], theta: t.theta, fitness: t.fitness, history: t.history, holdout: h }, null, 1) + "\n"); console.log(`wrote ${out}`); }
}
