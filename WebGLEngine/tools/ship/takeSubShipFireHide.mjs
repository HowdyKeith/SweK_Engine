// WebGLEngine/tools/ship/takeSubShipFireHide.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FIRE-ONCE-THEN-HIDE SUB AGAINST THE WARY SUB, REGISTERED (Keith, 2026-12-04: "a registered study of 'fire once, then hide' against the wary sub on score, plus a
// fix for its approach when alone"). brain/subShipFireHide.mjs: careful (the wary sub) until it has heard two ships, then the attacker until its first torpedo, then
// careful for good. THE FIX FOR ALONE is that first clause: against one ship it is the wary sub, look for look.
// WHERE THE GAME COULD USE IT: sub-vs-ship3d.html, you the ship on hard, meet the wary sub (DIFF_AI.ship.hard). Alone, the two subs play the same game -- so the one
// game this could change is you on hard WITH YOUR MATE (escort "pair": a hedgehog corvette with the K-gun, ahead -- state.mate's default). This asks that game.
//
//   node tools/ship/takeSubShipFireHide.mjs     flies it, prints the reading, writes tools/ship/takeSubShipFireHide.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2181001, 64), the pair-station study's two stand-ins for you: 128 seeds, each flown twice): you (the hedgehog helm, tools/ship/
//   takeSubShipPairStation.mjs STAND_INS) and your mate ahead, against the fire-hide sub and against the wary sub. The measure is the SUB's score (the duel's: what it
//   did to your ship, less what it took, the kill bonuses). The lead: fire-hide less wary. CREDITED if the pooled z is 2 or more and NEITHER STAND-IN's is -2 or less.
//   If credited, the page's sub when you play the ship on hard with your mate is the fire-hide sub; if not, the wary sub.
//   ALONE, flown too (the same seeds, you without a mate): the two subs' games must be the same, seed for seed -- a check on the fix, not a lead.
//
// FORECAST, for the record (exploration seeds 2301-2332, 32 a stand-in): NOT CREDITED, and likely the wrong way -- fire-hide less wary -0.189, z -1.52 (the default
//   stand-in -0.323, z -1.88; the credited one -0.056, z -0.31); alone the same game on 64 of 64. On the hard AI ship's held-out seeds (4101-4148, the mate ahead) it
//   scored -0.732 against the wary sub's -0.731, dealt 0.038 against 0, and was sunk 25 times against 22 of 48: dangerous, but not better.
// REGISTERED 2026-12-04, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipFireHide-selfcheck.mjs.
// READ (tools/ship/takeSubShipFireHide.reading.json): NOT CREDITED. Fire-hide less wary +0.170, z 1.81 -- the other way from the forecast, and short of 2
//   (the default stand-in +0.022, z 0.18; the credited hard stand-in +0.317, z 2.28); sunk 62 against the wary sub's 67 of 128; alone the same game on 128 of
//   128. The game keeps the wary sub. The hard stand-in's z 2.28 is a lead for a NEW study (a new reading, never pooled with this one), not a credit here.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as TA from "../../brain/subTactics.mjs";
import { makeWary } from "../../brain/subChargeEvasion.mjs";
import { makeFireHide } from "../../brain/subShipFireHide.mjs";
import { scenarioOf, STAND_INS } from "./takeSubShipPairStation.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

export { STAND_INS };
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-04", text: "You the ship, on hard, with your mate: the sub now fires once and then hides -- it did better than the wary sub." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipFireHide.reading.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2181001, 64);
export const attackerTheta = () => JSON.parse(fs.readFileSync(path.join(HERE, "..", "..", "brain", "subShipAttacker.json"), "utf8")).theta;
export const SUBS = Object.freeze({ fireHide: (A) => makeFireHide(A), wary: () => makeWary(TA.makeTactician()) });
/** One game: `sub` against you (stood in for by `standIn`), with your mate ahead (`mate` true) or alone. Returns the duel's result. */
export function gameOf(seed, standIn, sub, A, mate = true) {
    const sc = mate ? scenarioOf(seed, "ahead") : D.scenario(seed, { cls: "corvette", helm: "hedgehog" });
    return D.duel({ tactics: SUBS[sub](A), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...STAND_INS[standIn] }) });
}
/** One seed, one stand-in: both subs with your mate (their scores), and both alone (the same game?). */
export function pairOf(seed, standIn, A) {
    const f = gameOf(seed, standIn, "fireHide", A), w = gameOf(seed, standIn, "wary", A), fa = gameOf(seed, standIn, "fireHide", A, false), wa = gameOf(seed, standIn, "wary", A, false);
    return { fireHide: f.score, wary: w.score, fireHideSunk: +(f.subFate === "sunk"), warySunk: +(w.subFate === "sunk"), fireHideAlone: fa.score, waryAlone: wa.score, aloneSame: fa.score === wa.score && fa.ticks === wa.ticks && fa.subFate === wa.subFate };
}
/** The rule: credited if the pooled z >= 2 and no stand-in's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const ins = [...new Set(rows.map((r) => r.standIn))], d = (r) => r.fireHide - r.wary, pooled = stat(rows.map(d)), parts = Object.fromEntries(ins.map((s) => [s, stat(rows.filter((r) => r.standIn === s).map(d))]));
    const ok = credited(pooled, Object.values(parts)), n = (k) => rows.reduce((a, r) => a + r[k], 0), sunk = { fireHide: n("fireHideSunk"), wary: n("warySunk") }, aloneSame = rows.filter((r) => r.aloneSame).length;
    return { pooled, parts, credited: ok, sunk, aloneSame, reasons: [`THE FIRE-HIDE SUB OVER THE WARY SUB, YOU ON HARD WITH YOUR MATE, ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([s, v]) => `${s} stand-in z ${v.z.toFixed(2)}`).join(", ")}; sunk ${sunk.fireHide} (fire-hide) against ${sunk.wary} (wary) of ${rows.length}; alone, the same game on ${aloneSame} of ${rows.length}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipFireHide: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipFireHide] registered 2026-12-04 -- flying the fight");
    const A = attackerTheta(), rows = []; for (const standIn of Object.keys(STAND_INS)) for (const seed of SEEDS) rows.push({ seed, standIn, ...pairOf(seed, standIn, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipFireHide.mjs", tool: "tools/ship/takeSubShipFireHide.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
