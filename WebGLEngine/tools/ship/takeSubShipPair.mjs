// WebGLEngine/tools/ship/takeSubShipPair.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ONE SHIP OR A PAIR, REGISTERED (Keith, 2026-12-01: "a registered study of the pair against a single ship"). Two hedgehog corvettes each hunting on its own sank
// the most of every way of pairing them tried (brain/shipHelm.mjs, "TEAMWORK ON PURPOSE, TRIED AGAIN AND DROPPED"), and a pair screening a freighter sinks the hider
// (tools/ship/takeSubShipHider.mjs). This asks, on seeds nothing has flown, whether the game's hard ship does better with a mate, with the rule that decides it,
// BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipPair.mjs           flies it, prints the reading, writes tools/ship/takeSubShipPair.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2011001, 32), five subs -- the hider, the co3 sub, the trained sub, the screen raider, the wary sub: 160 pairs). The same scenario and sub; one
//   arm is the page's hard ship alone (a hedgehog corvette, the credited numbers with the K-gun: tools/ship/takeSubShipKgun.mjs A), the other the same ship with a MATE
//   -- a hedgehog corvette with the K-gun at its default numbers, 250 m astern and abeam (sub-vs-ship3d.html's "pair"), hunting on its own. No freighter. The measure is
//   the value to the ships: +1 the sub sunk, -1 the lead ship sunk. The lead pair less one. CREDITED if the pooled z is 2 or more and NO SUB's is -2 or less. If
//   credited, sub-vs-ship3d.html's hard difficulty as the sub, where the AI ship is the hedgehog, gives you TWO ships to beat (the hard ship and its mate).
//
// FORECAST, for the record (from exploration seeds 2301-2332): credited -- pair less one: the trained sub +0.56 (z 6.31; sunk 30 times against 12), the wary sub +0.38
//   (z 4.31; 12 against 0), the co3 sub +0.28 (z 3.04; 10 against 1), the screen raider +0.22 (z 2.24; 30 against 22, the lead lost once), the hider +0.13 (z 1.68; 5 against 1).
// REGISTERED 2026-12-01, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipPair-selfcheck.mjs.
//
// READ 2026-12-01 (tools/ship/takeSubShipPair.reading.json): CREDITED. Pair less one +0.287, z 7.78. By sub: the trained sub z 5.93 (sunk 32 times against 15), the
//   screen raider z 4.61 (31 against 18), the wary sub z 2.95 (7 against 0), the hider z 2.67 (6 against 0), the co3 sub z 1.36 (4 against 1); none trails. So
//   sub-vs-ship3d.html's hard difficulty as the sub, against the hedgehog with no escort named, gives the player the hard ship AND ITS MATE.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as C from "../../brain/subShipCoTrain.mjs";
import { makeSub, CO3_THETA, HIDER_THETA, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits it (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-01", text: "Hard, as the sub: the hedgehog ship now comes with a mate." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipPair.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2011001, 32), MATE_STATION = Object.freeze([-250, 250]);
export const HARD = Object.freeze({ ...HELM.HEDGEHOG_CREDITED, kgun: true });
export const SUBS = Object.freeze({ hider: () => makeSub(HIDER_THETA), co3: () => makeSub(CO3_THETA), trained: () => makeSub(TRAINED_THETA), "screen raider": C.SUBS["screen raider"], wary: C.SUBS.wary });
/** One fight: the hard ship, alone or with its mate, against `subName`. Returns { value, sunk, lost }. */
export function fight(seed, subName, withMate) {
    const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", ...(withMate ? { escorts: [{ cls: "corvette", helm: "hedgehog", station: MATE_STATION, opts: { kgun: true } }] } : {}) });
    const r = D.duel({ tactics: SUBS[subName](), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD }) }), sunk = r.subFate === "sunk" ? 1 : 0, lost = r.winner === "sub" ? 1 : 0;
    return { value: sunk - lost, sunk, lost };
}
/** The pair: one ship and the pair, the same sub and seed. */
export function pairOf(seed, subName) { const a = fight(seed, subName, false), b = fight(seed, subName, true); return { one: a.value, pair: b.value, oneSunk: a.sunk, pairSunk: b.sunk, oneLost: a.lost, pairLost: b.lost }; }
/** The rule: credited if the pooled z >= 2 and no sub's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.pair - r.one)), parts = Object.fromEntries(Object.keys(SUBS).map((k) => [k, stat(rows.filter((r) => r.sub === k).map((r) => r.pair - r.one))])), ok = credited(pooled, Object.values(parts));
    const n = (k, sub) => rows.filter((r) => !sub || r.sub === sub).reduce((s, r) => s + r[k], 0);
    const by = Object.fromEntries(Object.keys(SUBS).map((k) => [k, { oneSunk: n("oneSunk", k), pairSunk: n("pairSunk", k), oneLost: n("oneLost", k), pairLost: n("pairLost", k) }]));
    return { pooled, parts, credited: ok, by, reasons: [`THE PAIR OVER ONE SHIP ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- pair less one ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)} (sunk ${by[k].pairSunk} against ${by[k].oneSunk})`).join(", ")}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipPair: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipPair] registered 2026-12-01 -- flying the fight");
    const rows = []; for (const sub of Object.keys(SUBS)) for (const seed of SEEDS) rows.push({ seed, sub, ...pairOf(seed, sub) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipPair.mjs", tool: "tools/ship/takeSubShipPair.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
