// WebGLEngine/brain/subShipCoTrain.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHIP TRAINED, AND BOTH SIDES TRAINED IN TURN (Keith, 2026-11-29: "train the ship side" -- "co-training"). brain/subShipTrainer.mjs trained a sub that beats every
// hand-built one (tools/ship/takeSubShipArmsRace2.mjs C, credited). This trains the SHIP that hunts it -- the hedgehog helm (brain/shipHelm.mjs), its numbers free -- and
// then trains the two in turn, each against the other's latest, to see whether the race settles or goes round.
//
//   THE SHIP      makeHelm("hedgehog", { base, ...theta }), its six numbers SHIP_BOUNDS (the hunter's five and the hedgehog's window); alone (a hedgehog corvette) or as a
//                 freighter's escort (the same corvette on station, ESCORT)
//   THE SUB       brain/subShipTrainedSub.mjs makeSub(theta), its fourteen numbers
//   THE FIGHTS    each sub against the ship ALONE and against the ship ESCORTING a zigzagging freighter (the duel's target)
//   THE VALUES    to the SHIP, alone: +1 the sub sunk, + half its damage, -1 the ship sunk, - half the ship's damage (brain/shipHelmTrainer.mjs valueOf); escorting: +1 the sub
//                 sunk, + half its damage, - the freighter's damage / 400, -1 the freighter sunk. To the SUB: the duel's own score
//   THE SEARCH    (1+1)-ES in the unit cube, as the other trainers'
//
//   node brain/subShipCoTrain.mjs <mode> [--out FILE] [options]     every mode writes its record with --out; its write-up is in brain/subShipCoTrain-NOTES.md
//   THE MODES IN USE (2026-12-02):
//     co6 [--rounds 3]                 the attacker against the pair, POOLED FROM ROUND 0 on the ship's side (the sixth co-training)
//     poolship [--iterations 30]       one ship against every sub of the fifth co-training at once (brain/subShipPoolShip.json)
//     convoysub [--iterations 40]      a sub for convoys, from the attacker, against one escort and a two-corvette screen (2026-12-02)
//     hardsub [--iterations 60]        a sub for the hard ship, from the co3 sub, against it alone and with its mate AHEAD (2026-12-03)
//       [--attack W --sunk-penalty P --start attacker]   (2026-12-04) fitness the score + W x the damage dealt - P if sunk: a sub that ATTACKS, not one that hides
//     hhsub [--iterations 60]          a sub for the hedgehog screen, from the attacker, against the page's screen: two hedgehog corvettes with the K-gun (2026-12-03)
//     mate [--iterations 40] [--wide]  the mate of a pair, the lead the hard ship (brain/subShipMateTrained.json; --wide: out to 800 m either side)
//     attack [--start co3|trained] [--weight 1] [--sunk-penalty 0] [--ships game|co4]   a sub trained with its damage counted beside its score (brain/subShipAttacker.json)
//   THE MODES DONE -- kept so that each record can be made again, word for word, from its own command:
//     ship [--iterations 40]            the hedgehog ship against the trained, wary and screen subs (brain/shipHedgehogTrained.json)
//     co [--rounds 3]                   the sub and the ship trained in turn (brain/subShipCoTrained.json)
//     co2 [--rounds 4]                  32 seeds, each side against every earlier one of the other's (brain/subShipCoTrained2.json)
//     co3 [--sub-iterations 60]         the second's way, the sub given more steps (brain/subShipCoTrained3.json)
//     co4                               the third's way, the ship's K-gun on and its numbers searched (brain/subShipCoTrained4.json)
//     co5 [--rounds 3]                  pooled, alone and as a pair, from the attacker and the hard ship (brain/subShipCoTrained5.json)
// Pure but for the command line. Not a registered study.
//
// WHAT CAME BACK: every run's held-out tables, what each showed and which registered studies read it are in brain/subShipCoTrain-NOTES.md (the ship trained,
// the four co-trainings, the attacker).
"use strict";
import * as D from "./subShipDuel.mjs";
import * as HELM from "./shipHelm.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
import * as EV from "./subChargeEvasion.mjs";
import * as CA from "./subConvoyAttack.mjs";
import * as SH from "../physics/mechanics/surfaceShip.mjs";
import { BOUNDS as SUB_BOUNDS, NAMES as SUB_NAMES, clampTheta as clampSub, makeSub, TRAINED_THETA } from "./subShipTrainedSub.mjs";

export const SHIP_BOUNDS = Object.freeze({ pingEvery: [2, 20], dropRadius: [10, 80], runIn: [10, 200], huntEvadeTime: [0, 60], datumLife: [10, 120], hhWindow: [5, 60] });
export const SHIP_NAMES = Object.freeze(Object.keys(SHIP_BOUNDS));
export const SHIP_DEFAULT = Object.freeze(Object.fromEntries(SHIP_NAMES.map((k) => [k, HELM.HELM_DEFAULTS[k]])));
export const SUBS = Object.freeze({ trained: () => makeSub(TRAINED_THETA), wary: () => EV.makeWary(TA.makeTactician()), "screen raider": () => CA.makeScreenRaider() });
export const TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 1301 + i)), HOLDOUT = Object.freeze(Array.from({ length: 32 }, (_, i) => 1401 + i));
export const CO_TRAIN = Object.freeze(Array.from({ length: 12 }, (_, i) => 1501 + i)), CO_HOLDOUT = Object.freeze(Array.from({ length: 24 }, (_, i) => 1601 + i));
// the second co-training (2026-11-29, "more seeds per round"): 32 training seeds, 48 held out, and each side trained against EVERY earlier one of the other's (a pool)
export const CO2_TRAIN = Object.freeze(Array.from({ length: 32 }, (_, i) => 2101 + i)), CO2_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 2201 + i));
// the third (2026-11-30, "the sub trained harder"): as the second, on its own seeds, the sub given SUB3_ITERATIONS steps a round against the ship's 25 (its 14 numbers
// against the ship's 6; in the second the ships learned faster)
export const CO3_TRAIN = Object.freeze(Array.from({ length: 32 }, (_, i) => 2401 + i)), CO3_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 2501 + i)), SUB3_ITERATIONS = 60;
// the fourth (2026-11-30, "with the K-gun in play"): the third's way (pooled, the sub given 60 steps), on its own seeds, the ship with its K-gun on and its numbers searched
export const CO4_TRAIN = Object.freeze(Array.from({ length: 32 }, (_, i) => 2601 + i)), CO4_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 2701 + i));
// THE ATTACKER (2026-12-01, "a trained sub that attacks as well as hides"): the third co-training's sub scores by never being sunk and never hurts the ship. This sub is
// trained from it with the damage it does to the ship (duelOf's `dealt`, the fraction of the ship's hit points it took) counted ATTACK_WEIGHT times over beside its score,
// against the ships the game plays (the hard ship, the default hedgehog with the K-gun, the fourth co-training's round-4 ship), on its own seeds
export const ATTACK_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 2801 + i)), ATTACK_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 2901 + i)), ATTACK_WEIGHT = 1, ATTACK_ITERATIONS = 60;
/** The attacker's fitness: its mean of score + ATTACK_WEIGHT x dealt, against each of `ships` (name -> theta), both fights, `seeds`. */
export function attackFitness(subTheta, seeds, ships, weight = ATTACK_WEIGHT, sunkPenalty = 0) { let s = 0, n = 0; const mk = () => makeSub(subTheta); for (const sh of Object.values(ships)) for (const f of ["alone", "escort"]) for (const seed of seeds) { const d = duelOf(mk, sh, f, seed); s += d.sub + weight * d.dealt - (d.subSunk ? sunkPenalty : 0); n++; } return s / n; }
/** A sub's held-out record against `ships`: its mean score, the mean damage it dealt, how often it hurt the ship, how often it was sunk. */
export function subRecord(subTheta, seeds, ships) { const mk = () => makeSub(subTheta), o = { score: 0, dealt: 0, hurt: 0, sunk: 0, n: 0 }; for (const sh of Object.values(ships)) for (const f of ["alone", "escort"]) for (const seed of seeds) { const d = duelOf(mk, sh, f, seed); o.score += d.sub; o.dealt += d.dealt; o.hurt += d.dealt > 0 ? 1 : 0; o.sunk += d.subSunk ? 1 : 0; o.n++; } o.score /= o.n; o.dealt /= o.n; return o; }
/** The hedgehog ship trained here (brain/shipHedgehogTrained.json's theta; the gate holds them equal). */
export const HEDGEHOG_TRAINED = Object.freeze({"pingEvery": 3.3611566704355558, "dropRadius": 41.21967688188698, "runIn": 57.613121110871695, "huntEvadeTime": 37.93197624784777, "datumLife": 24.374199564814162, "hhWindow": 19.513168540012245});
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const unitOf = (B, names) => ({ to: (th) => names.map((k) => (th[k] - B[k][0]) / (B[k][1] - B[k][0])), from: (u) => Object.freeze(Object.fromEntries(names.map((k, i) => [k, B[k][0] + clamp(u[i], 0, 1) * (B[k][1] - B[k][0])]))) });
// THE K-GUN'S NUMBERS (2026-11-30, the fourth co-training): a ship theta with kgun: true flies the hedgehog helm with its K-gun on (brain/shipHelm.mjs), and three more
// numbers are its own -- how far off the throw's range the datum may lie (kgWindow), how far along the track (kgAlong), and how old the older fix of the velocity is (kgBase).
// A theta without kgun: true is clamped as before, to the six, and flies with the K-gun off.
export const KG_BOUNDS = Object.freeze({ kgWindow: [5, 40], kgAlong: [5, 60], kgBase: [2, 20] }), KG_NAMES = Object.freeze(Object.keys(KG_BOUNDS));
export const SHIP_KG_DEFAULT = Object.freeze({ ...SHIP_DEFAULT, kgun: true, ...Object.fromEntries(KG_NAMES.map((k) => [k, HELM.HELM_DEFAULTS[k]])) });
export const clampShip = (th = {}) => Object.freeze({ ...Object.fromEntries(SHIP_NAMES.map((k) => [k, clamp(Number.isFinite(th[k]) ? th[k] : SHIP_DEFAULT[k], ...SHIP_BOUNDS[k])])),
    ...(th.kgun === true ? { kgun: true, ...Object.fromEntries(KG_NAMES.map((k) => [k, clamp(Number.isFinite(th[k]) ? th[k] : HELM.HELM_DEFAULTS[k], ...KG_BOUNDS[k])])) } : {}) });

/** The two fights' scenarios for a seed: the hedgehog corvette alone, and escorting a zigzagging freighter. */
export const ALONE = (seed) => D.scenario(seed, { cls: "corvette", helm: "hedgehog" });
export const ESCORT = (seed) => D.scenario(seed, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hedgehog" } });
// THE PAIR (2026-12-01, tools/ship/takeSubShipPair.mjs credited): the ship hunting with a MATE -- a hedgehog corvette with the K-gun, PAIR_MATE_STATION [ahead, abeam]
// from it unless `mate` says otherwise ({ station, opts }: its helm's numbers) -- no freighter; the value is the lead's, as alone
export const PAIR_MATE_STATION = Object.freeze([-250, 250]), FIGHTS = Object.freeze(["alone", "escort"]);
// THE SCREEN (2026-12-02): a zigzagging freighter screened by TWO hedgehog corvettes with the K-gun (brain/subShipDuel.mjs ESCORT_SCREEN), the first flying the ship's numbers
export const SCREEN = (seed) => D.scenario(seed, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hedgehog", station: st, opts: { kgun: true } })) });
// (2026-12-03) the page's hard mate sails AHEAD (tools/ship/takeSubShipMateStation.mjs): the fight "pairAhead" is the pair with the mate there
export const HARD_MATE_STATION = Object.freeze([250, 250]);
export const PAIR = (seed, mate = {}) => D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: mate.station || PAIR_MATE_STATION, opts: { kgun: true, ...(mate.opts || {}) } }] });
/** One duel of a sub (a maker) against the ship (a theta), in fight "alone" or "escort": { ship (value to the ship), sub (the sub's score), subSunk }. */
export function duelOf(makeSubFn, shipTheta, fight, seed, { mate } = {}) {
    const th = clampShip(shipTheta);
    if (fight === "alone" || fight === "pair" || fight === "pairAhead") { const sc = fight === "pair" ? PAIR(seed, mate) : fight === "pairAhead" ? PAIR(seed, { station: HARD_MATE_STATION, ...(mate || {}) }) : ALONE(seed), r = D.duel({ tactics: makeSubFn(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...th }) }), hp = SH.SHIP_CLASSES.corvette.hp;
        return { ship: (r.subFate === "sunk" ? 1 : 0) + 0.5 * r.taken / D.SUB_HP - (r.winner === "sub" ? 1 : 0) - 0.5 * (hp - r.shipHp) / hp, sub: r.score, subSunk: r.subFate === "sunk", dealt: (hp - r.shipHp) / hp }; }
    const sc = fight === "screen" ? SCREEN(seed) : ESCORT(seed), r = D.duel({ tactics: makeSubFn(), pilot: AS.pilot() }, sc, { escortHelm: HELM.makeHelm("hedgehog", { base: sc.escort.heading, station: sc.escort.station, ...th }) });
    return { ship: (r.subFate === "sunk" ? 1 : 0) + 0.5 * r.taken / D.SUB_HP - (400 - r.shipHp) / 400 - (r.winner === "sub" ? 1 : 0), sub: r.score, subSunk: r.subFate === "sunk", dealt: (400 - r.shipHp) / 400 };
}
/** The ship's fitness: the mean value to it over `subs` (name -> maker), both fights, `seeds`. */
export function shipFitness(shipTheta, seeds, subs = SUBS, fights = FIGHTS) { let s = 0, n = 0; for (const mk of Object.values(subs)) for (const f of fights) for (const seed of seeds) { s += duelOf(mk, shipTheta, f, seed).ship; n++; } return s / n; }
/** The sub's fitness: its mean score against the ship (a theta), both fights, `seeds`. */
export function subFitness(subTheta, seeds, shipTheta, fights = FIGHTS) { let s = 0, n = 0; const mk = () => makeSub(subTheta); for (const f of fights) for (const seed of seeds) { s += duelOf(mk, shipTheta, f, seed).sub; n++; } return s / n; }
/** A (1+1)-ES over `bounds` from `start`, maximising `fit(theta)`. */
export function es({ bounds, names, start, fit, iterations = 40, seed = 3, sigma0 = 0.15, log = () => {} }) {
    const U = unitOf(bounds, names), rnd = mulberry(seed >>> 0), gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let parent = U.to(start), best = fit(U.from(parent)), sigma = sigma0; const history = [best];
    for (let it = 1; it <= iterations; it++) { const child = parent.map((x) => clamp(x + sigma * gauss(), 0, 1)), f = fit(U.from(child)); if (f > best) { parent = child; best = f; sigma = Math.min(0.5, sigma * 1.5); log(`  it ${it}: ${best.toFixed(4)}`); } else sigma = Math.max(0.01, sigma * 0.82); history.push(best); }
    return { theta: U.from(parent), fitness: best, history };
}
/** Paired lead of B over A on held-out duels: { mean, z, n }. */
export function paired(a, b) { const d = a.map((x, i) => b[i] - x), n = d.length, m = d.reduce((p, q) => p + q, 0) / n, sd = Math.sqrt(d.reduce((p, q) => p + (q - m) ** 2, 0) / (n - 1)); return { mean: m, z: sd > 0 ? m / (sd / Math.sqrt(n)) : NaN, n }; }
/** The trained ship against the default, held out: per sub, per fight, the values; and the paired lead. */
export function shipHoldout(theta, { seeds = HOLDOUT, subs = SUBS } = {}) {
    const rows = []; for (const [name, mk] of Object.entries(subs)) for (const f of ["alone", "escort"]) for (const seed of seeds) rows.push({ sub: name, fight: f, seed, def: duelOf(mk, SHIP_DEFAULT, f, seed).ship, trained: duelOf(mk, theta, f, seed).ship });
    const lead = paired(rows.map((r) => r.def), rows.map((r) => r.trained)), cells = {};
    for (const r of rows) { const k = `${r.sub} / ${r.fight}`; const c = (cells[k] = cells[k] || { def: 0, trained: 0, n: 0 }); c.def += r.def; c.trained += r.trained; c.n++; }
    for (const c of Object.values(cells)) { c.def /= c.n; c.trained /= c.n; }
    return { seeds: [seeds[0], seeds[seeds.length - 1]], default: rows.reduce((a, r) => a + r.def, 0) / rows.length, trained: rows.reduce((a, r) => a + r.trained, 0) / rows.length, lead, cells };
}
/** CO-TRAINING: `rounds` of (the sub trained against the current ship, then the ship against the new sub); every round's pair kept. */
export function coTrain({ rounds = 3, iterations = 25, subIterations = iterations, seeds = CO_TRAIN, pool = false, kgun = false, fights = FIGHTS, startSub = TRAINED_THETA, startShip = null, poolFromZero = false, log = () => {} } = {}) {
    // with `kgun`, the ship starts from the default with its K-gun on and searches the K-gun's three numbers beside its six
    const SB = kgun ? { ...SHIP_BOUNDS, ...KG_BOUNDS } : SHIP_BOUNDS, SN = Object.keys(SB), shipOf = (th) => clampShip(kgun ? { ...th, kgun: true } : th);
    let sub = clampSub(startSub), ship = startShip ? shipOf(startShip) : kgun ? SHIP_KG_DEFAULT : SHIP_DEFAULT; const pairs = [{ round: 0, sub, ship }];
    // with `pool`, each side's fitness is its mean against EVERY earlier one of the other's (rounds 0 .. r-1 for the sub; 1 .. r for the ship), not the latest alone
    const subFit = (th) => (pool ? pairs.reduce((a, p) => a + subFitness(th, seeds, p.ship, fights), 0) / pairs.length : subFitness(th, seeds, ship, fights));
    for (let r = 1; r <= rounds; r++) {
        log(`round ${r}: the sub against ${pool ? `the ships of rounds 0-${r - 1}` : `the round-${r - 1} ship`}`); const s = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: sub, fit: subFit, iterations: subIterations, seed: 100 + r, log }); sub = clampSub(s.theta);
        // (2026-12-02) with `poolFromZero` the ship's pool starts at round 0's sub -- the fifth co-training's ships, pooled from round 1, each did worse against the
        // round-0 sub (the attacker) it never trained against
        const subsNow = pool ? [...pairs.slice(poolFromZero ? 0 : 1).map((p) => p.sub), sub] : [sub], foes = Object.fromEntries(subsNow.map((th, i) => [`sub ${i + 1}`, () => makeSub(th)]));
        log(`round ${r}: the ship against ${pool ? `the subs of rounds ${poolFromZero ? 0 : 1}-${r}` : `the round-${r} sub`}`); const h = es({ bounds: SB, names: SN, start: ship, fit: (th) => shipFitness(shipOf(th), seeds, foes, fights), iterations, seed: 200 + r, log }); ship = shipOf(h.theta);
        pairs.push({ round: r, sub, ship, subFit: s.fitness, shipFit: h.fitness });
    }
    return pairs;
}
/** Every round's sub against every round's ship, held out: the sub's mean score (rows: subs, columns: ships). */
export function crossTable(pairs, { seeds = CO_HOLDOUT, fights = FIGHTS } = {}) { return pairs.map((p) => pairs.map((q) => subFitness(p.sub, seeds, q.ship, fights))); }
// THE FIFTH CO-TRAINING (2026-12-01, "the attacker against the pair"): pooled, the sub given 60 steps, in two fights -- ALONE and as a PAIR -- from the attacker
// (brain/subShipAttacker.json) and the hard ship (the credited numbers with the K-gun, its K-gun numbers searched too), on its own seeds
// THE SIXTH (2026-12-02, "pooled on both sides"): the fifth's way, but every ship trained against EVERY sub from round 0 on (poolFromZero), on its own seeds
// THE CONVOY SUB (2026-12-02, "a sub trained for the convoy"): from the attacker, its score in the escort fight and against the screen, with the default and the hard
// escort numbers; on its own seeds
export const CONVOY_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 3601 + i)), CONVOY_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 3701 + i)), CONVOY_FIGHTS = Object.freeze(["escort", "screen"]);
// THE HEDGEHOG-SCREEN SUB (2026-12-03, "train a sub against the hedgehog screen"): from the attacker (the best stand-in on "break the hedgehog screen", 4 of 32), its
// score against the page's screen -- two hedgehog corvettes with the K-gun at the default numbers, as sub-vs-ship3d.html flies "screen-hh"; on its own seeds
// THE HARD SUB (2026-12-03, "train the sub against the hard ship with its mate ahead"): from the co3 sub (the only stand-in that survives hard: 22 of 32), its score
// against the hard ship (the credited numbers with the K-gun) alone and with its mate ahead; on its own seeds
export const HARD_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 4001 + i)), HARD_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 4101 + i)), HARD_FIGHTS = Object.freeze(["alone", "pairAhead"]);
export const HH_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 3801 + i)), HH_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 3901 + i));
export const CO6_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 3401 + i)), CO6_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 3501 + i));
export const CO5_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 3001 + i)), CO5_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 3101 + i)), CO5_FIGHTS = Object.freeze(["alone", "pair"]);
// THE MATE TRAINED (2026-12-01, "a pair helm trained together"): the lead fixed (the hard ship), the MATE's numbers searched -- where it sails ([ahead, abeam], abeam on
// the sub's side) and its hunter's six -- for the pair's value against six subs, on its own seeds
export const MATE_BOUNDS = Object.freeze({ ahead: [-400, 400], abeam: [50, 400], ...SHIP_BOUNDS }), MATE_NAMES = Object.freeze(Object.keys(MATE_BOUNDS));
export const MATE_DEFAULT = Object.freeze({ ahead: PAIR_MATE_STATION[0], abeam: PAIR_MATE_STATION[1], ...SHIP_DEFAULT });
export const MATE_TRAIN = Object.freeze(Array.from({ length: 16 }, (_, i) => 3201 + i)), MATE_HOLDOUT = Object.freeze(Array.from({ length: 48 }, (_, i) => 3301 + i));
/** A mate's numbers as the duel's `mate`: { station, opts }. */
// (2026-12-02, "retrain the mate with a wider range": it ended at 400 m abeam, the edge) the wide bounds -- out to 800 m abeam, on EITHER side of the lane (negative: the
// far side from the sub), 600 m ahead or astern
export const MATE_BOUNDS_WIDE = Object.freeze({ ahead: [-600, 600], abeam: [-800, 800], ...SHIP_BOUNDS });
export const mateOf = (m, B = MATE_BOUNDS) => ({ station: [clamp(m.ahead, ...B.ahead), clamp(m.abeam, ...B.abeam)], opts: Object.fromEntries(SHIP_NAMES.map((k) => [k, clamp(Number.isFinite(m[k]) ? m[k] : SHIP_DEFAULT[k], ...SHIP_BOUNDS[k])])) });
/** The pair's value with mate `m`, the lead `lead`, against `subs` (name -> maker), `seeds`. */
export function mateFitness(m, seeds, subs, lead, B = MATE_BOUNDS) { let s = 0, n = 0; const mate = mateOf(m, B); for (const mk of Object.values(subs)) for (const seed of seeds) { s += duelOf(mk, lead, "pair", seed, { mate }).ship; n++; } return s / n; }

if (typeof process !== "undefined" && process.argv && /subShipCoTrain\.mjs$/.test(process.argv[1] || "")) {
    const rest = process.argv.slice(2), mode = rest[0], opt = (k, d) => { const i = rest.indexOf("--" + k); return i >= 0 ? rest[i + 1] : d; }, out = opt("out", null), fs = await import("node:fs");
    if (mode === "ship") {
        const iterations = Number(opt("iterations", 40));
        console.log(`[subShipCoTrain ship] the hedgehog helm's ${SHIP_NAMES.length} numbers against ${Object.keys(SUBS).join(", ")}, alone and escorting, seeds ${TRAIN[0]}-${TRAIN.at(-1)}, ${iterations} steps`);
        const t = es({ bounds: SHIP_BOUNDS, names: SHIP_NAMES, start: SHIP_DEFAULT, fit: (th) => shipFitness(th, TRAIN), iterations, log: (m) => console.log(m) }), h = shipHoldout(t.theta);
        console.log(`trained ${JSON.stringify(t.theta)} (training ${t.history[0].toFixed(4)} -> ${t.fitness.toFixed(4)})`);
        console.log(`HELD OUT ${h.seeds.join("-")}: default ${h.default.toFixed(4)}, trained ${h.trained.toFixed(4)}; lead ${h.lead.mean >= 0 ? "+" : ""}${h.lead.mean.toFixed(4)} (z ${Number.isFinite(h.lead.z) ? h.lead.z.toFixed(2) : "--"}, ${h.lead.n} paired duels)`);
        for (const [k, c] of Object.entries(h.cells)) console.log(`  ${k.padEnd(26)} ${c.def.toFixed(3)} -> ${c.trained.toFixed(3)}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs ship", iterations, train: [TRAIN[0], TRAIN.at(-1)], theta: t.theta, history: t.history, holdout: h }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "co5" || mode === "co6") {
        const six = mode === "co6", TR = six ? CO6_TRAIN : CO5_TRAIN, HO = six ? CO6_HOLDOUT : CO5_HOLDOUT, A = JSON.parse(fs.readFileSync(new URL("./subShipAttacker.json", import.meta.url), "utf8")), rounds = Number(opt("rounds", 3)), iterations = Number(opt("iterations", 25)), subIterations = Number(opt("sub-iterations", SUB3_ITERATIONS));
        console.log(`[subShipCoTrain ${mode}] ${rounds} rounds of ${subIterations} steps for the sub, ${iterations} for the ship, pooled${six ? " (the ship's pool from round 0)" : ""}, fights ${CO5_FIGHTS.join(" and ")}, from the attacker and the hard ship, seeds ${TR[0]}-${TR.at(-1)}; the cross table on ${HO[0]}-${HO.at(-1)}`);
        const pairs = coTrain({ rounds, iterations, subIterations, seeds: TR, pool: true, kgun: true, fights: CO5_FIGHTS, startSub: A.theta, startShip: { ...HELM.HEDGEHOG_CREDITED, kgun: true }, poolFromZero: six, log: (m) => console.log(m) }), table = crossTable(pairs, { seeds: HO, fights: CO5_FIGHTS });
        console.log("HELD OUT: the sub's mean score, round-i sub (rows) against round-j ship (columns)"); console.log("        " + pairs.map((p) => `ship ${p.round}`.padStart(9)).join("")); table.forEach((row, i) => console.log(`sub ${i}   ` + row.map((v) => v.toFixed(3).padStart(9)).join("")));
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: `brain/subShipCoTrain.mjs ${mode}`, rounds, iterations, subIterations, pool: true, ...(six ? { poolFromZero: true } : {}), kgun: true, fights: CO5_FIGHTS, train: [TR[0], TR.at(-1)], holdout: [HO[0], HO.at(-1)], pairs, table }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "mate") {
        const { CO3_THETA, HIDER_THETA } = await import("./subShipTrainedSub.mjs"), A = JSON.parse(fs.readFileSync(new URL("./subShipAttacker.json", import.meta.url), "utf8")), lead = { ...HELM.HEDGEHOG_CREDITED, kgun: true }, iterations = Number(opt("iterations", 40));
        const subs = { hider: () => makeSub(HIDER_THETA), co3: () => makeSub(CO3_THETA), trained: () => makeSub(TRAINED_THETA), "screen raider": SUBS["screen raider"], wary: SUBS.wary, attacker: () => makeSub(A.theta) };
        const wide = rest.includes("--wide"), B = wide ? MATE_BOUNDS_WIDE : MATE_BOUNDS, first = wide ? JSON.parse(fs.readFileSync(new URL("./subShipMateTrained.json", import.meta.url), "utf8")).theta : null;
        console.log(`[subShipCoTrain mate${wide ? " --wide" : ""}] the mate's numbers (where it sails and its hunter's six), ${iterations} steps, the lead the hard ship, against ${Object.keys(subs).join(", ")}, seeds ${MATE_TRAIN[0]}-${MATE_TRAIN.at(-1)}${wide ? ", out to 800 m abeam either side" : ""}`);
        const r = es({ bounds: B, names: MATE_NAMES, start: wide ? first : MATE_DEFAULT, fit: (m) => mateFitness(m, MATE_TRAIN, subs, lead, B), iterations, seed: wide ? 502 : 501, log: (m) => console.log(m) }), theta = Object.fromEntries(MATE_NAMES.map((k) => [k, r.theta[k]]));
        const rows = []; for (const [name, mk] of Object.entries(subs)) for (const seed of MATE_HOLDOUT) rows.push({ sub: name, seed, def: duelOf(mk, lead, "pair", seed, { mate: mateOf(MATE_DEFAULT) }).ship, trained: duelOf(mk, lead, "pair", seed, { mate: mateOf(theta, B) }).ship, ...(wide ? { first: duelOf(mk, lead, "pair", seed, { mate: mateOf(first) }).ship } : {}) });
        const lead_ = paired(rows.map((x) => x.def), rows.map((x) => x.trained)), by = Object.fromEntries(Object.keys(subs).map((k) => [k, paired(rows.filter((x) => x.sub === k).map((x) => x.def), rows.filter((x) => x.sub === k).map((x) => x.trained))]));
        console.log(`HELD OUT (${MATE_HOLDOUT[0]}-${MATE_HOLDOUT.at(-1)}): the trained mate less the default ${lead_.mean.toFixed(3)} (z ${lead_.z.toFixed(2)}); ${Object.entries(by).map(([k, v]) => `${k} ${v.mean.toFixed(3)} (z ${v.z.toFixed(2)})`).join(", ")}`); console.log(`  the mate: ${JSON.stringify(theta)}`);
        const overFirst = wide ? paired(rows.map((x) => x.first), rows.map((x) => x.trained)) : null; if (wide) console.log(`  the wide mate less the first trained mate ${overFirst.mean.toFixed(3)} (z ${overFirst.z.toFixed(2)})`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: `brain/subShipCoTrain.mjs mate${wide ? " --wide" : ""}`, iterations, ...(wide ? { bounds: "wide", overFirst } : {}), train: [MATE_TRAIN[0], MATE_TRAIN.at(-1)], holdout: [MATE_HOLDOUT[0], MATE_HOLDOUT.at(-1)], subs: Object.keys(subs), theta, fitness: r.fitness, history: r.history, held: { lead: lead_, by } }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "convoysub") {
        const A = JSON.parse(fs.readFileSync(new URL("./subShipAttacker.json", import.meta.url), "utf8")).theta, iterations = Number(opt("iterations", 40)), ships = { default: SHIP_DEFAULT, hard: { ...HELM.HEDGEHOG_CREDITED, kgun: true } };
        const fit = (th) => { let s = 0, n = 0; for (const sh of Object.values(ships)) s += subFitness(th, CONVOY_TRAIN, sh, CONVOY_FIGHTS) * 1, n++; return s / n; };
        console.log(`[subShipCoTrain convoysub] the sub from the attacker, ${iterations} steps, its score in ${CONVOY_FIGHTS.join(" and ")} against the default and the hard escort, seeds ${CONVOY_TRAIN[0]}-${CONVOY_TRAIN.at(-1)}`);
        const r = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: clampSub(A), fit, iterations, seed: 701, log: (m) => console.log(m) }), theta = clampSub(r.theta);
        const { makeScreenRaider, makeRaider } = await import("./subConvoyAttack.mjs"), held = {};
        for (const [name, mk] of Object.entries({ convoy: () => makeSub(theta), attacker: () => makeSub(A), raider: makeRaider, "screen raider": makeScreenRaider })) { held[name] = {}; for (const f of CONVOY_FIGHTS) for (const [sn, sh] of Object.entries(ships)) { let sc = 0, dealt = 0, sunk = 0; for (const seed of CONVOY_HOLDOUT) { const d = duelOf(mk, sh, f, seed); sc += d.sub; dealt += d.dealt; sunk += d.subSunk ? 1 : 0; } held[name][`${f}/${sn}`] = { score: sc / CONVOY_HOLDOUT.length, dealt: dealt / CONVOY_HOLDOUT.length, sunk }; } }
        console.log(`HELD OUT (${CONVOY_HOLDOUT[0]}-${CONVOY_HOLDOUT.at(-1)}): score / freighter damage / sunk, each fight and escort`); for (const [k, v] of Object.entries(held)) console.log(`  ${k.padEnd(14)} ${Object.entries(v).map(([f, x]) => `${f} ${x.score.toFixed(3)}/${x.dealt.toFixed(3)}/${x.sunk}`).join("   ")}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs convoysub", iterations, fights: CONVOY_FIGHTS, train: [CONVOY_TRAIN[0], CONVOY_TRAIN.at(-1)], holdout: [CONVOY_HOLDOUT[0], CONVOY_HOLDOUT.at(-1)], theta, fitness: r.fitness, history: r.history, held }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "hardsub") {
        const { CO3_THETA } = await import("./subShipTrainedSub.mjs"), A = JSON.parse(fs.readFileSync(new URL("./subShipAttacker.json", import.meta.url), "utf8")).theta, iterations = Number(opt("iterations", 60)), hard = { ...HELM.HEDGEHOG_CREDITED, kgun: true };
        // (2026-12-04) with --attack W the sub is paid for the damage it deals (W x dealt) and charged --sunk-penalty P when sunk: the first hard sub only hid
        const W = Number(opt("attack", 0)), P = Number(opt("sunk-penalty", 0)), start = opt("start", "co3") === "attacker" ? A : CO3_THETA;
        const fit = W || P ? (th) => { let s = 0, n = 0; const mk = () => makeSub(th); for (const f of HARD_FIGHTS) for (const seed of HARD_TRAIN) { const d = duelOf(mk, hard, f, seed); s += d.sub + W * d.dealt - (d.subSunk ? P : 0); n++; } return s / n; } : (th) => subFitness(th, HARD_TRAIN, hard, HARD_FIGHTS);
        console.log(`[subShipCoTrain hardsub] the sub from the ${opt("start", "co3")} sub, ${iterations} steps, its score${W ? ` + ${W} x the damage dealt` : ""}${P ? ` - ${P} if sunk` : ""} against the hard ship ${HARD_FIGHTS.join(" and ")}, seeds ${HARD_TRAIN[0]}-${HARD_TRAIN.at(-1)}`);
        const r = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: clampSub(start), fit, iterations, seed: W || P ? 902 : 901, log: (m) => console.log(m) }), theta = clampSub(r.theta), held = {};
        for (const [name, mk] of Object.entries({ hard: () => makeSub(theta), co3: () => makeSub(CO3_THETA), wary: SUBS.wary, attacker: () => makeSub(A) })) { held[name] = {}; for (const f of HARD_FIGHTS) { let sc = 0, sunk = 0, lost = 0; let dealt = 0; for (const seed of HARD_HOLDOUT) { const d = duelOf(mk, hard, f, seed); sc += d.sub; dealt += d.dealt; sunk += d.subSunk ? 1 : 0; lost += d.dealt >= 1 ? 1 : 0; } held[name][f] = { score: sc / HARD_HOLDOUT.length, dealt: dealt / HARD_HOLDOUT.length, subSunk: sunk, shipSunk: lost }; } }
        console.log(`HELD OUT (${HARD_HOLDOUT[0]}-${HARD_HOLDOUT.at(-1)}): score / damage dealt / sub sunk / ship sunk, each fight`); for (const [k, v] of Object.entries(held)) console.log(`  ${k.padEnd(10)} ${Object.entries(v).map(([f, x]) => `${f} ${x.score.toFixed(3)} / ${x.dealt.toFixed(3)} / ${x.subSunk} / ${x.shipSunk}`).join("   ")}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: `brain/subShipCoTrain.mjs hardsub${W ? ` --attack ${W}` : ""}${P ? ` --sunk-penalty ${P}` : ""}${opt("start", "co3") !== "co3" ? ` --start ${opt("start")}` : ""}`, iterations, ...(W || P ? { attack: W, sunkPenalty: P, start: opt("start", "co3") } : {}), fights: HARD_FIGHTS, train: [HARD_TRAIN[0], HARD_TRAIN.at(-1)], holdout: [HARD_HOLDOUT[0], HARD_HOLDOUT.at(-1)], theta, fitness: r.fitness, history: r.history, held }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "hhsub") {
        const A = JSON.parse(fs.readFileSync(new URL("./subShipAttacker.json", import.meta.url), "utf8")).theta, iterations = Number(opt("iterations", 60));
        const fit = (th) => subFitness(th, HH_TRAIN, SHIP_KG_DEFAULT, ["screen"]);
        console.log(`[subShipCoTrain hhsub] the sub from the attacker, ${iterations} steps, its score against the hedgehog screen, seeds ${HH_TRAIN[0]}-${HH_TRAIN.at(-1)}`);
        const r = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: clampSub(A), fit, iterations, seed: 801, log: (m) => console.log(m) }), theta = clampSub(r.theta);
        const { makeScreenRaider } = await import("./subConvoyAttack.mjs"), CV = JSON.parse(fs.readFileSync(new URL("./subShipConvoySub.json", import.meta.url), "utf8")).theta, held = {};
        for (const [name, mk] of Object.entries({ hh: () => makeSub(theta), attacker: () => makeSub(A), convoy: () => makeSub(CV), "screen raider": makeScreenRaider })) { let sc = 0, dealt = 0, sunk = 0, won = 0; for (const seed of HH_HOLDOUT) { const d = duelOf(mk, SHIP_KG_DEFAULT, "screen", seed); sc += d.sub; dealt += d.dealt; sunk += d.subSunk ? 1 : 0; won += d.dealt >= 1 ? 1 : 0; } held[name] = { score: sc / HH_HOLDOUT.length, dealt: dealt / HH_HOLDOUT.length, sunk, won }; }
        console.log(`HELD OUT (${HH_HOLDOUT[0]}-${HH_HOLDOUT.at(-1)}): score / freighter damage / freighters sunk / sub sunk`); for (const [k, v] of Object.entries(held)) console.log(`  ${k.padEnd(14)} ${v.score.toFixed(3)} / ${v.dealt.toFixed(3)} / ${v.won} / ${v.sunk}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs hhsub", iterations, fights: ["screen"], train: [HH_TRAIN[0], HH_TRAIN.at(-1)], holdout: [HH_HOLDOUT[0], HH_HOLDOUT.at(-1)], theta, fitness: r.fitness, history: r.history, held }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "poolship") {
        // (2026-12-02, "a ship that doesn't forget") one ship trained against EVERY round's sub of the fifth co-training at once -- a fixed pool -- alone and as a pair,
        // from the hard ship; held out against each of those subs, beside the hard ship and the fifth co-training's ships
        const P5 = JSON.parse(fs.readFileSync(new URL("./subShipCoTrained5.json", import.meta.url), "utf8")).pairs, iterations = Number(opt("iterations", 30));
        const foes = Object.fromEntries(P5.map((p) => [`co5 sub ${p.round}`, () => makeSub(p.sub)])), start = { ...HELM.HEDGEHOG_CREDITED, kgun: true }, SB = { ...SHIP_BOUNDS, ...KG_BOUNDS }, SN = Object.keys(SB), shipOf = (th) => clampShip({ ...th, kgun: true });
        console.log(`[subShipCoTrain poolship] one ship against ${Object.keys(foes).join(", ")} at once, ${CO5_FIGHTS.join(" and ")}, ${iterations} steps from the hard ship, seeds ${CO5_TRAIN[0]}-${CO5_TRAIN.at(-1)}`);
        const r = es({ bounds: SB, names: SN, start: shipOf(start), fit: (th) => shipFitness(shipOf(th), CO5_TRAIN, foes, CO5_FIGHTS), iterations, seed: 601, log: (m) => console.log(m) }), ship = shipOf(r.theta);
        const ships = { pooled: ship, hard: shipOf(start), ...Object.fromEntries(P5.slice(1).map((p) => [`co5 ship ${p.round}`, p.ship])) };
        const table = Object.fromEntries(Object.entries(ships).map(([k, sh]) => [k, Object.fromEntries(Object.entries(foes).map(([f, mk]) => [f, shipFitness(sh, CO5_HOLDOUT, { [f]: mk }, CO5_FIGHTS)]))]));
        console.log(`HELD OUT (${CO5_HOLDOUT[0]}-${CO5_HOLDOUT.at(-1)}): the value to each ship (rows) against each sub (columns), and its worst`); console.log("".padEnd(14) + Object.keys(foes).map((f) => f.padStart(11)).join("") + "      worst");
        for (const [k, row] of Object.entries(table)) console.log(k.padEnd(14) + Object.values(row).map((v) => v.toFixed(3).padStart(11)).join("") + Math.min(...Object.values(row)).toFixed(3).padStart(11));
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs poolship", iterations, fights: CO5_FIGHTS, train: [CO5_TRAIN[0], CO5_TRAIN.at(-1)], holdout: [CO5_HOLDOUT[0], CO5_HOLDOUT.at(-1)], foes: Object.keys(foes), ship, fitness: r.fitness, history: r.history, table }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "attack") {
        const { CO3_THETA } = await import("./subShipTrainedSub.mjs"), P4 = JSON.parse(fs.readFileSync(new URL("./subShipCoTrained4.json", import.meta.url), "utf8")).pairs;
        // --ships co4: the fourth co-training's ships of rounds 1-4 instead; --sunk-penalty P: a duel in which the sub is sunk costs P more (2026-12-01: survival as a rule)
        const ships = opt("ships", "game") === "co4" ? Object.fromEntries(P4.slice(1).map((p) => [`co4 ship ${p.round}`, p.ship])) : { hard: { ...HELM.HEDGEHOG_CREDITED, kgun: true }, "default with the K-gun": SHIP_KG_DEFAULT, co4: P4.at(-1).ship }, iterations = Number(opt("iterations", ATTACK_ITERATIONS)), weight = Number(opt("weight", ATTACK_WEIGHT)), fromTrained = opt("start", "co3") === "trained", sunkPenalty = Number(opt("sunk-penalty", 0));
        console.log(`[subShipCoTrain attack] the sub from the ${fromTrained ? "trained" : "co3"} numbers, ${iterations} steps, fitness score + ${weight} x damage dealt - ${sunkPenalty} if sunk, against ${Object.keys(ships).join(", ")}, seeds ${ATTACK_TRAIN[0]}-${ATTACK_TRAIN.at(-1)}`);
        const r = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: clampSub(fromTrained ? TRAINED_THETA : CO3_THETA), fit: (th) => attackFitness(th, ATTACK_TRAIN, ships, weight, sunkPenalty), iterations, seed: fromTrained ? 402 : 401, log: (m) => console.log(m) }), theta = clampSub(r.theta);
        const held = { attacker: subRecord(theta, ATTACK_HOLDOUT, ships), co3: subRecord(clampSub(CO3_THETA), ATTACK_HOLDOUT, ships), trained: subRecord(clampSub(TRAINED_THETA), ATTACK_HOLDOUT, ships) };
        console.log(`HELD OUT (${ATTACK_HOLDOUT[0]}-${ATTACK_HOLDOUT.at(-1)}): score, damage dealt, hurt the ship, sunk`); for (const [k, v] of Object.entries(held)) console.log(`  ${k.padEnd(9)} ${v.score.toFixed(3)}  ${v.dealt.toFixed(3)}  ${v.hurt} of ${v.n}  ${v.sunk} of ${v.n}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs attack", iterations, weight, sunkPenalty, shipsFrom: opt("ships", "game"), start: fromTrained ? "trained" : "co3", train: [ATTACK_TRAIN[0], ATTACK_TRAIN.at(-1)], holdout: [ATTACK_HOLDOUT[0], ATTACK_HOLDOUT.at(-1)], ships: Object.keys(ships), theta, fitness: r.fitness, history: r.history, held }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else if (mode === "co" || mode === "co2" || mode === "co3" || mode === "co4") {
        const two = mode !== "co", four = mode === "co4", three = mode === "co3" || four, TR = four ? CO4_TRAIN : three ? CO3_TRAIN : two ? CO2_TRAIN : CO_TRAIN, HO = four ? CO4_HOLDOUT : three ? CO3_HOLDOUT : two ? CO2_HOLDOUT : CO_HOLDOUT, rounds = Number(opt("rounds", two ? 4 : 3)), iterations = Number(opt("iterations", 25)), subIterations = Number(opt("sub-iterations", three ? SUB3_ITERATIONS : iterations));
        console.log(`[subShipCoTrain ${mode}] ${rounds} rounds of ${subIterations} steps for the sub, ${iterations} for the ship${two ? ", each against every earlier opponent" : ""}${four ? ", the ship's K-gun on" : ""}, seeds ${TR[0]}-${TR.at(-1)}; the cross table on ${HO[0]}-${HO.at(-1)}`);
        const pairs = coTrain({ rounds, iterations, subIterations, seeds: TR, pool: two, kgun: four, log: (m) => console.log(m) }), table = crossTable(pairs, { seeds: HO });
        console.log("HELD OUT: the sub's mean score, round-i sub (rows) against round-j ship (columns)");
        console.log("        " + pairs.map((p) => `ship ${p.round}`.padStart(9)).join(""));
        table.forEach((row, i) => console.log(`sub ${i}   ` + row.map((v) => v.toFixed(3).padStart(9)).join("")));
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: `brain/subShipCoTrain.mjs ${mode}`, rounds, iterations, subIterations, pool: two, ...(four ? { kgun: true } : {}), train: [TR[0], TR.at(-1)], holdout: [HO[0], HO.at(-1)], pairs, table }, null, 1) + "\n"); console.log(`wrote ${out}`); }
    } else { console.error("subShipCoTrain: ship or co"); process.exit(2); }
}
