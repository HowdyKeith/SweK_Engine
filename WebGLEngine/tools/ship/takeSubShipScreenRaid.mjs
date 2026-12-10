// WebGLEngine/tools/ship/takeSubShipScreenRaid.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE ATTACKER AGAINST A TWO-CORVETTE SCREEN, REGISTERED (Keith, 2026-12-02: "the attacker in two-escort convoys"). tools/ship/takeSubShipConvoyAttacker.mjs credited
// the attacker over the raider against ONE escort, so the page now plays it whenever an escort is named and no sub. Against a SCREEN of two corvettes the screen
// raider (brain/subConvoyAttack.mjs makeScreenRaider) is the sub built for it. This asks, on seeds nothing has flown, which should raid a screen, with the rule that
// decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipScreenRaid.mjs           flies it, prints the reading, writes tools/ship/takeSubShipScreenRaid.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2081001, 32); the page's two screens -- "screen", two hunting corvettes, and "screen-hh", two hedgehog corvettes with the K-gun, ahead and
//   astern of a zigzagging freighter (brain/subShipDuel.mjs ESCORT_SCREEN): 64 pairs). One arm's sub is the screen raider, the other the attacker. The measure is the
//   duel's score to the SUB. The lead attacker less screen raider. CREDITED if the pooled z is 2 or more and NEITHER SCREEN's is -2 or less. If credited, the page keeps
//   the attacker against screens; IF NOT, sub-vs-ship3d.html's sub, with a two-corvette screen named and no sub named, is the screen raider.
// Reported with it: the freighter's mean damage under each.
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): NOT credited -- against the hunters' screen -0.23 (z -1.78), against the
//   hedgehog screen +0.72 (z 2.09): about even pooled, each screen favouring a different sub.
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipScreenRaid-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipScreenRaid.reading.json): CREDITED, AGAINST THE FORECAST. Attacker less screen raider +0.552, z 3.30: the hunters' screen
//   z 0.65 (about even, where exploration had it -1.78), the hedgehog screen z 3.65; the freighter's damage 0.484 against 0.215. So the page keeps the attacker
//   against screens too (it already plays it whenever an escort is named and no sub): nothing in the game changes, and this study has no GAME_CHANGE.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as CA from "../../brain/subConvoyAttack.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipScreenRaid.reading.json");
export const ATTACKER_RECORD = path.join(HERE, "..", "..", "brain", "subShipAttacker.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2081001, 32), SCREENS = Object.freeze(["screen", "screen-hh"]);
export const attackerTheta = () => JSON.parse(fs.readFileSync(ATTACKER_RECORD, "utf8")).theta;
/** One screened convoy: the page's `kind` of screen ("screen": two hunters; "screen-hh": two hedgehogs with the K-gun) against `mk`. Returns { sub, dealt }. */
export const screenOf = (kind, seed) => D.scenario(seed, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: kind === "screen-hh" ? "hedgehog" : "hunter", station: st, ...(kind === "screen-hh" ? { opts: { kgun: true } } : {}) })) });
export function fight(mk, kind, seed) { const r = D.duel({ tactics: mk(), pilot: AS.pilot() }, screenOf(kind, seed)); return { sub: r.score, dealt: (400 - r.shipHp) / 400 }; }
/** The pair: the screen raider's score and the attacker's, the same screen and seed; and the freighter's damage under each. */
export function pairOf(seed, kind, A = attackerTheta()) { const s = fight(() => CA.makeScreenRaider(), kind, seed), a = fight(() => makeSub(A), kind, seed); return { screenRaider: s.sub, attacker: a.sub, srDealt: s.dealt, attackerDealt: a.dealt }; }
/** The rule: credited if the pooled z >= 2 and no screen's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.attacker - r.screenRaider)), parts = Object.fromEntries(SCREENS.map((k) => [k, stat(rows.filter((r) => r.screen === k).map((r) => r.attacker - r.screenRaider))])), ok = credited(pooled, Object.values(parts));
    const m = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
    return { pooled, parts, credited: ok, dealt: { screenRaider: m("srDealt"), attacker: m("attackerDealt") }, reasons: [`THE ATTACKER OVER THE SCREEN RAIDER, AGAINST A SCREEN ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- attacker less screen raider ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ")}; the freighter's damage ${m("attackerDealt").toFixed(3)} against ${m("srDealt").toFixed(3)}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipScreenRaid: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipScreenRaid] registered 2026-12-02 -- flying the fight");
    const A = attackerTheta(), rows = []; for (const screen of SCREENS) for (const seed of SEEDS) rows.push({ seed, screen, ...pairOf(seed, screen, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipScreenRaid.mjs", tool: "tools/ship/takeSubShipScreenRaid.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
