// WebGLEngine/tools/ship/takeSubShipArmsRace2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP, THE SECOND ROUND, REGISTERED (Keith, 2026-11-29: "a registered study of this round"). The round after tools/ship/takeSubShipArmsRace.mjs built, on
// exploration seeds, a sub that runs from the hedgehog (the wary sub), a screen of two escorts, a raider that keeps every escort's bearing (the screen raider) and a trained
// sub. Every number for them so far came from seeds the work chose or checked against. This registers THREE QUESTIONS AND A REPORT on seeds nothing has flown, with the rule
// that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace2.mjs           flies all four, prints the reading, writes tools/ship/takeSubShipArmsRace2.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE WARY SUB AGAINST THE KNUCKLE, UNDER THE HEDGEHOG (seeds pairs(1831001, 64), the hedgehog corvette and the hedgehog destroyer: 128 pairs). The same scenario,
//   the knuckling sub in one arm (brain/subChargeEvasion.mjs withChargeEvasion over brain/subTactics.mjs) and the wary sub in the other (makeWary). The measure is SURVIVAL:
//   1 if the sub is afloat at the end, 0 if sunk; the lead is wary less knuckle, pair by pair. CREDITED if the pooled lead's z is 2 or more and neither class's is -2 or less.
//   If it is NOT credited, sub-vs-ship3d.html's hard difficulty (as the ship) stops being the wary sub and is the knuckle.
// FIGHT B -- THE SCREEN AGAINST ONE ESCORT (seeds pairs(1841001, 64), a freighter zigzagging under hunting corvettes, and under hedgehog corvettes: 128 pairs). The sub is the
//   strongest convoy attacker built, brain/subConvoyAttack.mjs makeScreenRaider(). One arm sails ONE escort, the other the SCREEN of two (brain/subShipDuel.mjs
//   ESCORT_SCREEN), the same helm; the measure is the freighter's damage (hit points); the lead is one escort less the screen (positive: the screen protects better).
//   CREDITED by the same rule over the two helms. If credited, sub-vs-ship3d.html's escort picker lists the screen first after "none".
// FIGHT C -- THE TRAINED SUB AGAINST THE RAIDER (seeds pairs(1851001, 64) in each of brain/subShipTrainer.mjs's four FIGHTS: 256 pairs). The raider (makeRaider) in one arm,
//   brain/subShipTrainedSub.mjs makeTrainedSub() in the other, the same scenario; the measure is the duel's own score for the sub; the lead is trained less raider.
//   CREDITED if the pooled z is 2 or more and NO FIGHT's is -2 or less. If credited, sub-vs-ship3d.html opens on the trained sub (with no escort; the raider stays with one).
// FIGHT D -- REPORTED, NOTHING DECIDED (seeds pairs(1861001, 64), the screen of two hunting corvettes): the screen raider less the raider, the freighter's damage.
//
// FORECAST, for the record (from exploration seeds this does not fly): A credited (the hedgehog corvette and destroyer sank the wary sub 0 of 32 each, the knuckle 23 and 9);
//   B credited (the screen raider did 219 hp under one hunting corvette, 181 under two -- a smaller gap than the raider's, so B may fall short); C credited (held-out z 5.11);
//   D positive (181 against 46).
// REGISTERED 2026-11-29, BEFORE ANY PAIR OF ANY FIGHT WAS FLOWN. Held by tools/ship/takeSubShipArmsRace2-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeTrainedSub } from "../../brain/subShipTrainedSub.mjs";
import { FIGHTS } from "../../brain/subShipTrainer.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace2.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1831001, 64), B: pairs(1841001, 64), C: pairs(1851001, 64), D: pairs(1861001, 64) });
export const A_CLASSES = Object.freeze(["corvette", "destroyer"]), B_HELMS = Object.freeze(["hunter", "hedgehog"]);
const fly = (mk, sc) => D.duel({ tactics: mk(), pilot: AS.pilot() }, sc);
const convoy = (seed, helm, two) => D.scenario(seed, { cls: "freighter", helm: "zigzag", ...(two ? { escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm, station: st })) } : { escort: { cls: "corvette", helm } }) });

/** Fight A's pair: { knuckle, wary } -- 1 afloat at the end, 0 sunk. */
export function pairA(seed, cls) { const sc = D.scenario(seed, { cls, helm: "hedgehog" }), alive = (r) => (r.subFate === "sunk" ? 0 : 1); return { knuckle: alive(fly(() => EV.withChargeEvasion(TA.makeTactician()), sc)), wary: alive(fly(() => EV.makeWary(TA.makeTactician()), sc)) }; }
/** Fight B's pair: { one, two } -- the freighter's damage under the screen raider. */
export function pairB(seed, helm) { const dmg = (two) => 400 - fly(CA.makeScreenRaider, convoy(seed, helm, two)).shipHp; return { one: dmg(false), two: dmg(true) }; }
/** Fight C's pair: { raider, trained } -- the duel's score for the sub. */
export function pairC(seed, fight) { const sc = D.scenario(seed, fight.sc); return { raider: fly(CA.makeRaider, sc).score, trained: fly(makeTrainedSub, sc).score }; }
/** Fight D's pair: { raider, screen } -- the freighter's damage under the screen of two hunting corvettes. */
export function pairD(seed) { const sc = convoy(seed, "hunter", true); return { raider: 400 - fly(CA.makeRaider, sc).shipHp, screen: 400 - fly(CA.makeScreenRaider, sc).shipHp }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b, c, d) {
    const lead = (rows, x, y) => stat(rows.map((r) => r[x] - r[y]));
    const part = (rows, key, keys, x, y) => Object.fromEntries(keys.map((k) => [k, lead(rows.filter((r) => r[key] === k), x, y)]));
    const aP = lead(a, "wary", "knuckle"), aParts = part(a, "cls", A_CLASSES, "wary", "knuckle");
    const bP = lead(b, "one", "two"), bParts = part(b, "helm", B_HELMS, "one", "two");
    const cP = lead(c, "trained", "raider"), cParts = part(c, "fight", FIGHTS.map((f) => f.name), "trained", "raider");
    const dL = lead(d, "screen", "raider");
    const A = { pooled: aP, parts: aParts, credited: credited(aP, Object.values(aParts)), afloat: { knuckle: a.reduce((s, r) => s + r.knuckle, 0), wary: a.reduce((s, r) => s + r.wary, 0), of: a.length } };
    const B = { pooled: bP, parts: bParts, credited: credited(bP, Object.values(bParts)) }, C = { pooled: cP, parts: cParts, credited: credited(cP, Object.values(cParts)) }, Dr = { lead: dL };
    const zs = (parts) => Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ");
    return { A, B, C, D: Dr, reasons: [
        `A: THE WARY SUB ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- afloat ${A.afloat.wary} against ${A.afloat.knuckle} of ${A.afloat.of}; wary less knuckle ${aP.mean.toFixed(3)} (z ${aP.z.toFixed(2)}, ${word(aP.z)}); ${zs(aParts)}`,
        `B: THE SCREEN ${B.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- the freighter's damage, one escort less the screen, ${bP.mean.toFixed(1)} hp (z ${bP.z.toFixed(2)}, ${word(bP.z)}); ${zs(bParts)}`,
        `C: THE TRAINED SUB ${C.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- trained less raider ${cP.mean.toFixed(3)} (z ${cP.z.toFixed(2)}, ${word(cP.z)}); ${zs(cParts)}`,
        `D (reported): the screen of two hunters, the screen raider less the raider ${dL.mean.toFixed(1)} hp (z ${dL.z.toFixed(2)})`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace2: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace2] registered 2026-11-29 -- flying fights A, B, C and D");
    const a = [], b = [], c = [], d = [];
    for (const cls of A_CLASSES) for (const seed of SEEDS.A) a.push({ seed, cls, ...pairA(seed, cls) });
    console.log(`  A: ${a.length} pairs`);
    for (const helm of B_HELMS) for (const seed of SEEDS.B) b.push({ seed, helm, ...pairB(seed, helm) });
    console.log(`  B: ${b.length} pairs`);
    for (const f of FIGHTS) for (const seed of SEEDS.C) c.push({ seed, fight: f.name, ...pairC(seed, f) });
    console.log(`  C: ${c.length} pairs`);
    for (const seed of SEEDS.D) d.push({ seed, ...pairD(seed) });
    console.log(`  D: ${d.length} pairs`);
    const r = readingOf(a, b, c, d);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace2.mjs", tool: "tools/ship/takeSubShipArmsRace2.mjs", when: new Date().toISOString(), A: r.A, B: r.B, C: r.C, D: r.D, reasons: r.reasons, pairs: { a, b, c, d } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
