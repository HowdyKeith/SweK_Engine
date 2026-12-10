// WebGLEngine/tools/ship/takeSubShipPoolShip.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHIP THAT DOES NOT FORGET, REGISTERED (Keith, 2026-12-02: "a registered study of the pooled ship"). brain/subShipPoolShip.json -- one ship trained against all
// four of the fifth co-training's subs at once -- had the best worst case of five ships on held-out seeds (brain/subShipCoTrain-NOTES.md). This asks, on seeds
// nothing has flown, whether it should be the game's hard ship, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipPoolShip.mjs           flies it, prints the reading, writes tools/ship/takeSubShipPoolShip.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2051001, 32); nine subs -- the fifth co-training's subs of rounds 1-3 and the six the game plays: the hider, the co3 sub, the trained sub, the
//   screen raider, the wary sub, the attacker -- each ALONE and as a PAIR (the ship with its mate): 576 pairs). The same scenario and sub; one arm's ship is the hard
//   ship (the credited numbers with the K-gun), the other the pooled ship. The measure is duelOf's value to the ship; the lead pooled less hard. CREDITED if the
//   pooled z is 2 or more and NO SUB's (its two fights pooled) is -2 or less. If credited, sub-vs-ship3d.html's hard ship -- alone and as the hard pair's lead --
//   flies the pooled ship's numbers.
// Reported with it: each arm's worst sub (its lowest mean value over that sub's pairs).
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): NOT credited -- the pooled ship gains on the fifth co-training's later subs
//   (sub 3 +0.17, sub 2 +0.07) and loses on the game's: the screen raider -0.35 (z -2.34), the wary sub -0.22 (z -2.26), the attacker -0.22 (z -1.44), the co3
//   sub -0.15 (z -1.84).
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipPoolShip-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipPoolShip.reading.json): NOT CREDITED, as forecast. Pooled less hard +0.032, z 1.03. By sub: co5 sub 3 z 2.01, the hider
//   z 1.65, the trained sub z -1.40, the attacker z -1.08, the rest between -0.1 and 0.4. Both ships' worst sub was the hider (the hard ship 0.153, the pooled
//   ship 0.219). The hard ship stays.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import { makeSub, CO3_THETA, HIDER_THETA, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const READING = path.join(HERE, "takeSubShipPoolShip.reading.json");
export const POOL_RECORD = path.join(BRAIN, "subShipPoolShip.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2051001, 32), FIGHT_NAMES = Object.freeze(["alone", "pair"]);
export const HARD = Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true });
const R = (f) => JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8"));
export const poolShip = () => R("subShipPoolShip.json").ship;
export const subsOf = () => { const A = R("subShipAttacker.json").theta, P5 = R("subShipCoTrained5.json").pairs;
    return { ...Object.fromEntries(P5.slice(1).map((p) => [`co5 sub ${p.round}`, () => makeSub(p.sub)])), hider: () => makeSub(HIDER_THETA), co3: () => makeSub(CO3_THETA), trained: () => makeSub(TRAINED_THETA), "screen raider": C.SUBS["screen raider"], wary: C.SUBS.wary, attacker: () => makeSub(A) }; };
/** The pair: the hard ship's value and the pooled ship's, the same sub, fight and seed. */
export function pairOf(seed, subName, fight, P = poolShip(), subs = subsOf()) { const mk = subs[subName]; return { hard: C.duelOf(mk, HARD, fight, seed).ship, pool: C.duelOf(mk, P, fight, seed).ship }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows, names = [...new Set(rows.map((r) => r.sub))]) {
    const pooled = stat(rows.map((r) => r.pool - r.hard)), parts = Object.fromEntries(names.map((k) => [k, stat(rows.filter((r) => r.sub === k).map((r) => r.pool - r.hard))])), ok = credited(pooled, Object.values(parts));
    const mean = (k, sub) => { const xs = rows.filter((r) => r.sub === sub).map((r) => r[k]); return xs.reduce((a, b) => a + b, 0) / xs.length; };
    const worst = (k) => names.map((n) => [n, mean(k, n)]).sort((a, b) => a[1] - b[1])[0], wH = worst("hard"), wP = worst("pool");
    return { pooled, parts, credited: ok, worst: { hard: wH, pool: wP }, reasons: [`THE POOLED SHIP OVER THE HARD SHIP ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- pooled less hard ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ")}; worst sub: the hard ship's ${wH[0]} ${wH[1].toFixed(3)}, the pooled ship's ${wP[0]} ${wP[1].toFixed(3)}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipPoolShip: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipPoolShip] registered 2026-12-02 -- flying the fight");
    const P = poolShip(), subs = subsOf(), rows = []; for (const sub of Object.keys(subs)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS) rows.push({ seed, sub, fight, ...pairOf(seed, sub, fight, P, subs) });
    const r = readingOf(rows, Object.keys(subs));
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipPoolShip.mjs", tool: "tools/ship/takeSubShipPoolShip.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
