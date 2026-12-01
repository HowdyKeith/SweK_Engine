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
//   node brain/subShipCoTrain.mjs ship [--iterations 40]       trains the ship against the trained sub, the wary sub and the screen raider; reads it on held-out seeds
//   node brain/subShipCoTrain.mjs co [--rounds 3] [--iterations 25]   trains them in turn; reads every round's sub against every round's ship on held-out seeds
//   node brain/subShipCoTrain.mjs co3 [--sub-iterations 60]   the second's way on its own seeds, the sub given more steps than the ship
//   node brain/subShipCoTrain.mjs co4                         the third's way on its own seeds, the ship's K-gun on and its three numbers searched
//   node brain/subShipCoTrain.mjs attack [--start co3|trained] [--weight 1]   a sub trained with its damage to the ship counted beside its score
//   THE ATTACKER, TRIED (2026-12-01, held out on 2901-2948 against the hard ship, the default with the K-gun and the co4 ship: 288 duels each). Score, damage
//     dealt (the fraction of the ship's hit points), duels in which it hurt the ship, duels in which it was sunk:
//       from the co3 sub, weight 1:      -0.115  0.000    0  22     (the co3 sub itself:      -0.109  0.000    0  21)
//       from the trained sub, weight 4:  -0.753  0.144   58  171    (the trained sub itself:  -0.723  0.155   58  167)
//     NEITHER FOUND A SUB THAT BOTH ATTACKS AND SURVIVES: each run stayed where it started -- the hider never comes close enough to hurt, and the attacker is sunk in
//     three duels of five. Against these ships, a sub's numbers buy one or the other. Nothing registered; the game's subs are unchanged.
//   node brain/subShipCoTrain.mjs co2 [--rounds 4]   the same with 32 training seeds and 48 held out, each side trained against every earlier one of the other's
// Pure but for the command line. Not a registered study.
//
// WHAT CAME BACK (2026-11-29; neither run is registered, so neither is a credited result):
//   THE SHIP (brain/shipHedgehogTrained.json, 40 steps): training 0.407 -> 0.544; HELD OUT (1401-1432, 192 paired duels) the default 0.317, trained 0.440, lead +0.124,
//     z 2.09. It came from two fights: alone against the trained sub (0.145 -> 0.375) and alone against the screen raider (0.188 -> 0.656). Escorting it is about the same, and
//     the wary sub still is never sunk. The trained numbers: ping every 3.4 s (the default is 6), run in at 58 m, evade 38 s, the datum kept 24 s, the hedgehog's window 19.5 s.
//   CO-TRAINING (brain/subShipCoTrained.json, 3 rounds of 25 steps each side, 12 training seeds): HELD OUT (1601-1624), the sub's mean score, round-i sub against round-j ship:
//                ship 0   ship 1   ship 2   ship 3
//       sub 0    -0.143   -0.707   -0.533   -0.457
//       sub 1    -0.241   -0.290   -0.154   -0.036
//       sub 2    -0.031    0.000   -0.031    0.000
//       sub 3    -0.110   -0.410   -0.354   -0.265
//     The SHIP's side SEEMED to hold up: every trained ship was worse for the opening sub than the default ship on these 24 seeds. WITHDRAWN by the registered study
//     (tools/ship/takeSubShipArmsRace3.mjs B, not credited: z 1.37; round 1 z 2.57, rounds 2 and 3 about 0). Nor is the trained hedgehog ship credited (A, z 1.66). The SUB's side did not. Sub 1, trained against ship 0, does WORSE
//     against it held out (-0.241 against -0.143): it overfitted the 12 seeds. Sub 2 learned to hide (it neither scores nor loses: about 0 everywhere). Sub 3 went back
//     toward attacking. So the race goes round instead of climbing. The table is not transitive, no round's sub beats every ship, and the sub's training fitness (0.22, -0.05,
//     0.17) is not its held-out score. Before reading anything into the rounds, the next run wants more seeds per round (as the sub's own second run did).
//   THE SECOND CO-TRAINING (brain/subShipCoTrained2.json, co2: 4 rounds of 25 steps each side, 32 training seeds, EACH SIDE AGAINST EVERY EARLIER ONE OF THE OTHER'S;
//     held out 2201-2248, 96 duels a cell). The sub's mean score, round-i sub against round-j ship:
//                ship 0   ship 1   ship 2   ship 3   ship 4
//       sub 0    -0.182   -0.650   -0.679   -0.918   -0.966
//       sub 1     0.044   -0.460   -0.600   -0.759   -0.775
//       sub 2     0.059   -0.515   -0.604   -0.792   -0.967
//       sub 3     0.100   -0.320   -0.154   -0.644   -0.839
//       sub 4    -0.029   -0.050    0.284   -0.777   -0.780
//     This time THE RACE CLIMBS ON THE SHIP'S SIDE: every row falls from left to right, near enough (the round-4 ship holds every sub to -0.78 or worse; the default ship
//     let every trained sub score -0.03 to +0.10). On the sub's side it climbs less: against the default ship, subs 1-3 beat the opening sub (0.04-0.10 against -0.18); sub 4 is
//     the best against the ships of rounds 1 and 2, but no sub gains on the ships of rounds 3 and 4. So the ships learned faster than the subs. Held out, not
//     registered: a study of its own would be needed before any of it is credited.
//     CREDITED (2026-11-30, tools/ship/takeSubShipArmsRace4.mjs): the round-4 ship over the default (A, z 6.57), and each round's ship over the one before (B, z 3.70).
//   THE THIRD CO-TRAINING (brain/subShipCoTrained3.json, co3: as the second, on seeds 2401-2432, the sub given 60 steps a round to the ship's 25; held out
//     2501-2548). The sub's mean score, round-i sub against round-j ship:
//                ship 0   ship 1   ship 2   ship 3   ship 4
//       sub 0    -0.326   -0.658   -0.431   -0.431   -0.295
//       sub 1    -0.030   -0.484   -0.546   -0.546   -0.214
//       sub 2    -0.031   -0.031   -0.063   -0.063   -0.203
//       sub 3    -0.016    0.000    0.000    0.000   -0.188
//       sub 4    -0.016    0.000    0.000    0.000   -0.188
//     TRAINED HARDER, THE SUB CATCHES UP, AND THEN THE RACE STALLS. Subs 2-4 hold every ship of rounds 0-3 to about 0 (sub 1 lost 0.48-0.55 to ships 1-3); round 3's ship
//     found nothing better than round 2's (its column is round 2's), and round 4's sub nothing better than round 3's (its row is round 3's). Round 4's ship is the only
//     one that takes anything off the late subs (-0.19), and it gives back what the earlier ships took off subs 0 and 1. So where the second co-training ran to the
//     ships, this one ends near even, the late subs mostly scoring 0: a sub that sinks nothing and is not sunk. Held out, not registered.
//     REGISTERED (tools/ship/takeSubShipArmsRace5.mjs, 2026-11-30): its last sub CREDITED over the trained sub (z 8.97); not harder for a ship than the wary sub.
//   THE FOURTH CO-TRAINING (brain/subShipCoTrained4.json, co4: the third's way on seeds 2601-2632, THE SHIP'S K-GUN ON and its three numbers searched beside its six;
//     held out 2701-2748). The sub's mean score, round-i sub against round-j ship:
//                ship 0   ship 1   ship 2   ship 3   ship 4
//       sub 0    -0.336   -0.529   -0.518   -0.487   -0.488
//       sub 1     0.207   -0.391   -0.361   -0.384   -0.405
//       sub 2     0.072   -0.257   -0.268   -0.308   -0.176
//       sub 3     0.088   -0.065   -0.022   -0.098   -0.039
//       sub 4     0.066   -0.033   -0.023   -0.088   -0.116
//     WITH THE K-GUN THE RACE KEEPS MOVING: every round's ship and every round's sub differ from the last (in the third, round 3's ship and round 4's sub found nothing).
//     The subs climb -- against the default ship every trained sub now scores above 0 (round 1's +0.21: it sinks or hurts it), and against the later ships the late
//     subs come to -0.02 to -0.12 -- and the later ships keep a small edge over them, round 4's the most (-0.12 against sub 4). Round 4's ship pings every 2 s and
//     throws only with the datum close along the beam (kgAlong 6.5 m, kgWindow 16 m). Held out, not registered.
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
export function attackFitness(subTheta, seeds, ships, weight = ATTACK_WEIGHT) { let s = 0, n = 0; const mk = () => makeSub(subTheta); for (const sh of Object.values(ships)) for (const f of ["alone", "escort"]) for (const seed of seeds) { const d = duelOf(mk, sh, f, seed); s += d.sub + weight * d.dealt; n++; } return s / n; }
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
/** One duel of a sub (a maker) against the ship (a theta), in fight "alone" or "escort": { ship (value to the ship), sub (the sub's score), subSunk }. */
export function duelOf(makeSubFn, shipTheta, fight, seed) {
    const th = clampShip(shipTheta);
    if (fight === "alone") { const sc = ALONE(seed), r = D.duel({ tactics: makeSubFn(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...th }) }), hp = SH.SHIP_CLASSES.corvette.hp;
        return { ship: (r.subFate === "sunk" ? 1 : 0) + 0.5 * r.taken / D.SUB_HP - (r.winner === "sub" ? 1 : 0) - 0.5 * (hp - r.shipHp) / hp, sub: r.score, subSunk: r.subFate === "sunk", dealt: (hp - r.shipHp) / hp }; }
    const sc = ESCORT(seed), r = D.duel({ tactics: makeSubFn(), pilot: AS.pilot() }, sc, { escortHelm: HELM.makeHelm("hedgehog", { base: sc.escort.heading, station: sc.escort.station, ...th }) });
    return { ship: (r.subFate === "sunk" ? 1 : 0) + 0.5 * r.taken / D.SUB_HP - (400 - r.shipHp) / 400 - (r.winner === "sub" ? 1 : 0), sub: r.score, subSunk: r.subFate === "sunk", dealt: (400 - r.shipHp) / 400 };
}
/** The ship's fitness: the mean value to it over `subs` (name -> maker), both fights, `seeds`. */
export function shipFitness(shipTheta, seeds, subs = SUBS) { let s = 0, n = 0; for (const mk of Object.values(subs)) for (const f of ["alone", "escort"]) for (const seed of seeds) { s += duelOf(mk, shipTheta, f, seed).ship; n++; } return s / n; }
/** The sub's fitness: its mean score against the ship (a theta), both fights, `seeds`. */
export function subFitness(subTheta, seeds, shipTheta) { let s = 0, n = 0; const mk = () => makeSub(subTheta); for (const f of ["alone", "escort"]) for (const seed of seeds) { s += duelOf(mk, shipTheta, f, seed).sub; n++; } return s / n; }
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
export function coTrain({ rounds = 3, iterations = 25, subIterations = iterations, seeds = CO_TRAIN, pool = false, kgun = false, log = () => {} } = {}) {
    // with `kgun`, the ship starts from the default with its K-gun on and searches the K-gun's three numbers beside its six
    const SB = kgun ? { ...SHIP_BOUNDS, ...KG_BOUNDS } : SHIP_BOUNDS, SN = Object.keys(SB), shipOf = (th) => clampShip(kgun ? { ...th, kgun: true } : th);
    let sub = clampSub(TRAINED_THETA), ship = kgun ? SHIP_KG_DEFAULT : SHIP_DEFAULT; const pairs = [{ round: 0, sub, ship }];
    // with `pool`, each side's fitness is its mean against EVERY earlier one of the other's (rounds 0 .. r-1 for the sub; 1 .. r for the ship), not the latest alone
    const subFit = (th) => (pool ? pairs.reduce((a, p) => a + subFitness(th, seeds, p.ship), 0) / pairs.length : subFitness(th, seeds, ship));
    for (let r = 1; r <= rounds; r++) {
        log(`round ${r}: the sub against ${pool ? `the ships of rounds 0-${r - 1}` : `the round-${r - 1} ship`}`); const s = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: sub, fit: subFit, iterations: subIterations, seed: 100 + r, log }); sub = clampSub(s.theta);
        const subsNow = pool ? [...pairs.slice(1).map((p) => p.sub), sub] : [sub], foes = Object.fromEntries(subsNow.map((th, i) => [`sub ${i + 1}`, () => makeSub(th)]));
        log(`round ${r}: the ship against ${pool ? `the subs of rounds 1-${r}` : `the round-${r} sub`}`); const h = es({ bounds: SB, names: SN, start: ship, fit: (th) => shipFitness(shipOf(th), seeds, foes), iterations, seed: 200 + r, log }); ship = shipOf(h.theta);
        pairs.push({ round: r, sub, ship, subFit: s.fitness, shipFit: h.fitness });
    }
    return pairs;
}
/** Every round's sub against every round's ship, held out: the sub's mean score (rows: subs, columns: ships). */
export function crossTable(pairs, { seeds = CO_HOLDOUT } = {}) { return pairs.map((p) => pairs.map((q) => subFitness(p.sub, seeds, q.ship))); }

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
    } else if (mode === "attack") {
        const { CO3_THETA } = await import("./subShipTrainedSub.mjs"), P4 = JSON.parse(fs.readFileSync(new URL("./subShipCoTrained4.json", import.meta.url), "utf8")).pairs;
        const ships = { hard: { ...HELM.HEDGEHOG_CREDITED, kgun: true }, "default with the K-gun": SHIP_KG_DEFAULT, co4: P4.at(-1).ship }, iterations = Number(opt("iterations", ATTACK_ITERATIONS)), weight = Number(opt("weight", ATTACK_WEIGHT)), fromTrained = opt("start", "co3") === "trained";
        console.log(`[subShipCoTrain attack] the sub from the ${fromTrained ? "trained" : "co3"} numbers, ${iterations} steps, fitness score + ${weight} x damage dealt, against ${Object.keys(ships).join(", ")}, seeds ${ATTACK_TRAIN[0]}-${ATTACK_TRAIN.at(-1)}`);
        const r = es({ bounds: SUB_BOUNDS, names: SUB_NAMES, start: clampSub(fromTrained ? TRAINED_THETA : CO3_THETA), fit: (th) => attackFitness(th, ATTACK_TRAIN, ships, weight), iterations, seed: fromTrained ? 402 : 401, log: (m) => console.log(m) }), theta = clampSub(r.theta);
        const held = { attacker: subRecord(theta, ATTACK_HOLDOUT, ships), co3: subRecord(clampSub(CO3_THETA), ATTACK_HOLDOUT, ships), trained: subRecord(clampSub(TRAINED_THETA), ATTACK_HOLDOUT, ships) };
        console.log(`HELD OUT (${ATTACK_HOLDOUT[0]}-${ATTACK_HOLDOUT.at(-1)}): score, damage dealt, hurt the ship, sunk`); for (const [k, v] of Object.entries(held)) console.log(`  ${k.padEnd(9)} ${v.score.toFixed(3)}  ${v.dealt.toFixed(3)}  ${v.hurt} of ${v.n}  ${v.sunk} of ${v.n}`);
        if (out) { fs.writeFileSync(out, JSON.stringify({ tool: "brain/subShipCoTrain.mjs attack", iterations, weight, start: fromTrained ? "trained" : "co3", train: [ATTACK_TRAIN[0], ATTACK_TRAIN.at(-1)], holdout: [ATTACK_HOLDOUT[0], ATTACK_HOLDOUT.at(-1)], ships: Object.keys(ships), theta, fitness: r.fitness, history: r.history, held }, null, 1) + "\n"); console.log(`wrote ${out}`); }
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
