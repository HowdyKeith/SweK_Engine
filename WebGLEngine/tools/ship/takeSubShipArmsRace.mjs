// WebGLEngine/tools/ship/takeSubShipArmsRace.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SUB AGAINST SHIP: THE ARMS RACE, REGISTERED (Keith, 2026-11-29: "sub vs ship as a study"). The arena (brain/subShipDuel.mjs) was looked at, not studied: every number
// so far came from seeds the work was tuned on or checked against. This registers TWO QUESTIONS AND A REPORT on seeds nothing has flown, with the rule that decides each,
// BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipArmsRace.mjs            flies all three fights, prints the reading, writes tools/ship/takeSubShipArmsRace.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE HEDGEHOG AGAINST THE KNUCKLE (seeds pairs(1801001, 64), each with the corvette and with the destroyer: 128 pairs). The sub is the knuckling tactician
//   (brain/subChargeEvasion.mjs over brain/subTactics.mjs). The ship is the `hunter` helm in one arm and the `hedgehog` helm in the other (brain/shipHelm.mjs), ON THE SAME
//   SCENARIO -- scenario(seed, { cls, helm: "hunter" }), the hedgehog handed in as the duel's helm, so the two arms differ in the helm alone. Each duel's VALUE TO THE SHIP
//   is brain/shipHelmTrainer.mjs valueOf (+1 the sub sunk, + half its damage, -1 the ship sunk, - half the ship's damage); the lead is hedgehog less hunter, pair by pair.
//   THE HEDGEHOG IS CREDITED if the pooled lead's z is 2 or more AND neither class's is -2 or less. Then sub-vs-ship3d.html opens on the hedgehog helm.
// FIGHT B -- THE RAIDER AGAINST THE SCREEN (seeds pairs(1811001, 64), each against a freighter zigzagging under a hunting corvette and under a hunting destroyer: 128 pairs).
//   The ship side is scenario(seed, { cls: "freighter", helm: "zigzag", escort: { cls, helm: "hunter" } }). The sub is the plain hand tactician in one arm and
//   brain/subConvoyAttack.mjs makeRaider() in the other. The measure is the DAMAGE DONE TO THE FREIGHTER (hit points, 0 to 400); the lead is raider less plain.
//   THE RAIDER IS CREDITED if the pooled lead's z is 2 or more AND neither escort's is -2 or less. Then sub-vs-ship3d.html, with an escort chosen, opens on the raider.
// FIGHT C -- REPORTED, NOTHING DECIDED (seeds pairs(1821001, 64), the freighter under a HEDGEHOG corvette): the raider less the plain tactician, the freighter's damage, and
//   how often each sub is lost.
//
// FORECAST, for the record (from the exploration seeds 333-364 and 433-464, which this does not fly): A is credited (the knuckling sub was sunk 18 of 32 by the corvette with
//   the hedgehog, 0 of 32 without); B is credited (163 and 184 hp against 66 and 43); in C the raider does NO more damage than the plain tactician (41 against 66) and both are
//   lost on most seeds.
// REGISTERED 2026-11-29, BEFORE ANY PAIR OF ANY FIGHT WAS FLOWN. The rules and seeds are held by tools/ship/takeSubShipArmsRace-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as EV from "../../brain/subChargeEvasion.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { valueOf } from "../../brain/shipHelmTrainer.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipArmsRace.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1801001, 64), B: pairs(1811001, 64), C: pairs(1821001, 64) });
export const A_CLASSES = Object.freeze(["corvette", "destroyer"]), B_ESCORTS = Object.freeze(["corvette", "destroyer"]);
const knuckling = () => EV.withChargeEvasion(TA.makeTactician()), plain = () => TA.makeTactician();

/** Fight A's pair: the same scenario, the hunter and the hedgehog. Returns { hunter, hedgehog } values to the ship. */
export function pairA(seed, cls) {
    const sc = D.scenario(seed, { cls, helm: "hunter" }), fly = (kind) => valueOf(D.duel({ tactics: knuckling(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm(kind, { base: sc.ship.heading }) }), cls);
    return { hunter: fly("hunter"), hedgehog: fly("hedgehog") };
}
/** Fight B's (and C's) pair: the same convoy, the plain sub and the raider. Returns { plain, raider }, each { damage (to the freighter), lost }. */
export function pairB(seed, cls, helm = "hunter") {
    const sc = D.scenario(seed, { cls: "freighter", helm: "zigzag", escort: { cls, helm } }), fly = (mk) => { const r = D.duel({ tactics: mk(), pilot: AS.pilot() }, sc); return { damage: 400 - r.shipHp, lost: r.subFate === "sunk" }; };
    return { plain: fly(plain), raider: fly(CA.makeRaider) };
}
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b, c) {
    const lead = (rows, x, y) => stat(rows.map((r) => r[x] - r[y]));
    const aParts = Object.fromEntries(A_CLASSES.map((k) => [k, lead(a.filter((r) => r.cls === k), "hedgehog", "hunter")])), aPooled = lead(a, "hedgehog", "hunter");
    const bRows = b.map((r) => ({ ...r, plainD: r.plain.damage, raiderD: r.raider.damage })), bParts = Object.fromEntries(B_ESCORTS.map((k) => [k, lead(bRows.filter((r) => r.cls === k), "raiderD", "plainD")])), bPooled = lead(bRows, "raiderD", "plainD");
    const cRows = c.map((r) => ({ plainD: r.plain.damage, raiderD: r.raider.damage })), cLead = lead(cRows, "raiderD", "plainD");
    const A = { pooled: aPooled, parts: aParts, credited: credited(aPooled, Object.values(aParts)) }, B = { pooled: bPooled, parts: bParts, credited: credited(bPooled, Object.values(bParts)) };
    const C = { lead: cLead, lost: { plain: c.filter((r) => r.plain.lost).length, raider: c.filter((r) => r.raider.lost).length, of: c.length } };
    return { A, B, C, reasons: [`A: THE HEDGEHOG ${A.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- hedgehog less hunter, pooled ${aPooled.mean.toFixed(3)} (z ${aPooled.z.toFixed(2)}, ${word(aPooled.z)}); ${A_CLASSES.map((k) => `${k} z ${aParts[k].z.toFixed(2)}`).join(", ")}`,
        `B: THE RAIDER ${B.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- the freighter's damage, raider less plain, pooled ${bPooled.mean.toFixed(1)} hp (z ${bPooled.z.toFixed(2)}, ${word(bPooled.z)}); ${B_ESCORTS.map((k) => `${k} z ${bParts[k].z.toFixed(2)}`).join(", ")}`,
        `C (reported): under a hedgehog corvette, raider less plain ${cLead.mean.toFixed(1)} hp (z ${cLead.z.toFixed(2)}); lost: plain ${C.lost.plain}, raider ${C.lost.raider} of ${c.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipArmsRace: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipArmsRace] registered 2026-11-29 -- flying fights A, B and C");
    const a = [], b = [], c = [];
    for (const cls of A_CLASSES) for (const seed of SEEDS.A) a.push({ seed, cls, ...pairA(seed, cls) });
    console.log(`  A: ${a.length} pairs`);
    for (const cls of B_ESCORTS) for (const seed of SEEDS.B) b.push({ seed, cls, ...pairB(seed, cls) });
    console.log(`  B: ${b.length} pairs`);
    for (const seed of SEEDS.C) c.push({ seed, cls: "corvette", ...pairB(seed, "corvette", "hedgehog") });
    console.log(`  C: ${c.length} pairs`);
    const r = readingOf(a, b, c);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipArmsRace.mjs", tool: "tools/ship/takeSubShipArmsRace.mjs", when: new Date().toISOString(), A: r.A, B: r.B, C: r.C, reasons: r.reasons, pairs: { a, b, c } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
