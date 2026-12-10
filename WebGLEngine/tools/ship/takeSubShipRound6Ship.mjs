// WebGLEngine/tools/ship/takeSubShipRound6Ship.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SIXTH CO-TRAINING'S LAST SHIP, REGISTERED (Keith, 2026-12-02: "a registered study of round six's last ship"). Trained with every sub from round 0 in its pool, it
// held every one of the sixth co-training's subs below -0.25 on held-out seeds, about even with the hard ship's worst (brain/subShipCoTrain-NOTES.md). This asks, on
// seeds nothing has flown, whether it should lead the hard pair (and be the hard ship alone), with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipRound6Ship.mjs           flies it, prints the reading, writes tools/ship/takeSubShipRound6Ship.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2071001, 32); nine subs -- the sixth co-training's of rounds 1-3 and the six the game plays: the hider, the co3 sub, the trained sub, the
//   screen raider, the wary sub, the attacker -- each ALONE and as a PAIR: 576 pairs). One arm's ship is the hard ship (the credited numbers with the K-gun), the other
//   the sixth co-training's round-3 ship. The measure is duelOf's value to the ship; the lead round-6 less hard. CREDITED if the pooled z is 2 or more and NO SUB's
//   is -2 or less. If credited, sub-vs-ship3d.html's hard ship -- alone and as the hard pair's lead -- flies the round-6 ship's numbers.
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): NOT credited -- about even overall, but the screen raider -0.46 (z -2.83) and
//   the attacker -0.18 (z -1.60) against gains on the sixth co-training's subs (sub 1 +0.14, sub 3 +0.11).
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipRound6Ship-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipRound6Ship.reading.json): NOT CREDITED, as forecast. Round 6 less hard -0.045, z -1.52. It gains on the sixth co-training's
//   round-3 sub (z 2.70) and the hider (z 1.30), and loses on the screen raider (z -4.05), the trained sub (z -2.06) and the attacker (z -1.97). The hard ship stays.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import { makeSub, CO3_THETA, HIDER_THETA, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
export const READING = path.join(HERE, "takeSubShipRound6Ship.reading.json");
export const CO6_RECORD = path.join(BRAIN, "subShipCoTrained6.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2071001, 32), FIGHT_NAMES = Object.freeze(["alone", "pair"]);
export const HARD = Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true });
const R = (f) => JSON.parse(fs.readFileSync(path.join(BRAIN, f), "utf8"));
export const round6Ship = () => R("subShipCoTrained6.json").pairs.at(-1).ship;
export const subsOf = () => { const A = R("subShipAttacker.json").theta, P6 = R("subShipCoTrained6.json").pairs;
    return { ...Object.fromEntries(P6.slice(1).map((p) => [`co6 sub ${p.round}`, () => makeSub(p.sub)])), hider: () => makeSub(HIDER_THETA), co3: () => makeSub(CO3_THETA), trained: () => makeSub(TRAINED_THETA), "screen raider": C.SUBS["screen raider"], wary: C.SUBS.wary, attacker: () => makeSub(A) }; };
/** The pair: the hard ship's value and the round-6 ship's, the same sub, fight and seed. */
export function pairOf(seed, subName, fight, S6 = round6Ship(), subs = subsOf()) { const mk = subs[subName]; return { hard: C.duelOf(mk, HARD, fight, seed).ship, r6: C.duelOf(mk, S6, fight, seed).ship }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows, names = [...new Set(rows.map((r) => r.sub))]) {
    const pooled = stat(rows.map((r) => r.r6 - r.hard)), parts = Object.fromEntries(names.map((k) => [k, stat(rows.filter((r) => r.sub === k).map((r) => r.r6 - r.hard))])), ok = credited(pooled, Object.values(parts));
    return { pooled, parts, credited: ok, reasons: [`THE ROUND-6 SHIP OVER THE HARD SHIP ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- round 6 less hard ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ")}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipRound6Ship: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipRound6Ship] registered 2026-12-02 -- flying the fight");
    const S6 = round6Ship(), subs = subsOf(), rows = []; for (const sub of Object.keys(subs)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS) rows.push({ seed, sub, fight, ...pairOf(seed, sub, fight, S6, subs) });
    const r = readingOf(rows, Object.keys(subs));
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipRound6Ship.mjs", tool: "tools/ship/takeSubShipRound6Ship.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
