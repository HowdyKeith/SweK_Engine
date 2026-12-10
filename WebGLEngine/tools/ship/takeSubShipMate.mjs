// WebGLEngine/tools/ship/takeSubShipMate.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRAINED MATE, REGISTERED (Keith, 2026-12-02: "a registered study of the trained mate"). brain/subShipCoTrain.mjs's mate mode trained the mate of a pair -- where
// it sails and its hunter's six numbers -- with the lead fixed (brain/subShipMateTrained.json; brain/subShipCoTrain-NOTES.md). This asks, on seeds nothing has flown,
// whether the hard ship does better with the trained mate than with the default one, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipMate.mjs           flies it, prints the reading, writes tools/ship/takeSubShipMate.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2041001, 32), six subs -- the hider, the co3 sub, the trained sub, the screen raider, the wary sub, the attacker: 192 pairs). The same scenario
//   and sub; the lead is the page's hard ship (the credited numbers with the K-gun) in both arms; one arm's mate is the default (a hedgehog corvette with the K-gun
//   at its default numbers, 250 m astern and abeam), the other the trained mate (its place and its numbers, with the K-gun). No freighter. The measure is duelOf's
//   "pair" value to the lead. The lead trained less default. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If credited, sub-vs-ship3d.html's AI
//   mate flies the trained mate's numbers, and the hard pair's mate (where the player picks no place) sails where the trained mate sails.
//
// FORECAST, for the record (from the training's own held-out seeds 3301-3348, which this does not fly): credited -- +0.123, z 3.08; every sub's lead above 0 (the co3
//   sub +0.240, the hider +0.161, the wary sub +0.128, the screen raider +0.103, the trained sub +0.056, the attacker +0.049), though no single sub's z reached 2.2.
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipMate-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipMate.reading.json): NOT CREDITED. Trained less default +0.052, z 0.89 (CANNOT BE TOLD). By sub: the wary sub z 1.70, the
//   hider z 1.19, the co3 sub z 0.62, the attacker z -0.07, the screen raider z -0.82, the trained sub z -2.03 (the trained mate the WORSE against it). The training's
//   own held-out seeds (+0.123, z 3.08) did not carry over to fresh ones. The game's mate stays the default.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import { makeSub, CO3_THETA, HIDER_THETA, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipMate.reading.json");
export const MATE_RECORD = path.join(HERE, "..", "..", "brain", "subShipMateTrained.json"), ATTACKER_RECORD = path.join(HERE, "..", "..", "brain", "subShipAttacker.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2041001, 32);
export const HARD = Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true });
export const trainedMate = () => JSON.parse(fs.readFileSync(MATE_RECORD, "utf8")).theta;
export const subsOf = () => { const A = JSON.parse(fs.readFileSync(ATTACKER_RECORD, "utf8")).theta; return { hider: () => makeSub(HIDER_THETA), co3: () => makeSub(CO3_THETA), trained: () => makeSub(TRAINED_THETA), "screen raider": C.SUBS["screen raider"], wary: C.SUBS.wary, attacker: () => makeSub(A) }; };
/** The pair: the lead's value with the default mate and with the trained one, the same sub and seed. */
export function pairOf(seed, subName, M = trainedMate(), subs = subsOf()) { const mk = subs[subName]; return { def: C.duelOf(mk, HARD, "pair", seed, { mate: C.mateOf(C.MATE_DEFAULT) }).ship, trained: C.duelOf(mk, HARD, "pair", seed, { mate: C.mateOf(M) }).ship }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows, names = [...new Set(rows.map((r) => r.sub))]) {
    const pooled = stat(rows.map((r) => r.trained - r.def)), parts = Object.fromEntries(names.map((k) => [k, stat(rows.filter((r) => r.sub === k).map((r) => r.trained - r.def))])), ok = credited(pooled, Object.values(parts));
    return { pooled, parts, credited: ok, reasons: [`THE TRAINED MATE OVER THE DEFAULT ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- trained less default ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ")}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipMate: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipMate] registered 2026-12-02 -- flying the fight");
    const M = trainedMate(), subs = subsOf(), rows = []; for (const sub of Object.keys(subs)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub, M, subs) });
    const r = readingOf(rows, Object.keys(subs));
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipMate.mjs", tool: "tools/ship/takeSubShipMate.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
