// WebGLEngine/tools/ship/takeSubShipConvoySub.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CONVOY SUB, REGISTERED (Keith, 2026-12-02: "a registered study of the convoy sub"). brain/subShipConvoySub.json -- trained from the attacker against a freighter
// with one hedgehog escort and against a screen -- improved on the attacker on held-out seeds where there was anything to win (brain/subShipCoTrain-NOTES.md). The page
// plays the attacker whenever an escort is named and no sub (tools/ship/takeSubShipConvoyAttacker.mjs, takeSubShipScreenRaid.mjs). This asks, on seeds nothing has
// flown, whether the convoy sub should, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipConvoySub.mjs           flies it, prints the reading, writes tools/ship/takeSubShipConvoySub.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2091001, 32); the page's four convoys -- a zigzagging freighter with one hunting corvette ("corvette"), with one hunting destroyer
//   ("destroyer"), with the two-hunter screen ("screen") and with the hedgehog screen ("screen-hh"): 128 pairs). One arm's sub is the attacker, the other the
//   convoy sub. The measure is the duel's score to the SUB. The lead convoy less attacker. CREDITED if the pooled z is 2 or more and NO CONVOY's is -2 or less. If
//   credited, sub-vs-ship3d.html's sub, with an escort named and no sub named, is the convoy sub (offered among the page's subs as "convoy").
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): NOT credited -- convoy less attacker +0.27 (z 1.37) against one hunter,
//   -0.19 (z -1.08) against one destroyer, -0.04 (z -0.26) against the hunters' screen, +0.15 (z 0.48) against the hedgehog screen: a little better, not clearly.
// REGISTERED 2026-12-02, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipConvoySub-selfcheck.mjs.
//
// READ 2026-12-02 (tools/ship/takeSubShipConvoySub.reading.json): NOT CREDITED, as forecast. Convoy less attacker +0.014, z 0.20; one hunting corvette z 1.06, one
//   destroyer z -0.75, the hunters' screen z -1.07, the hedgehog screen z 0.87. It sank the freighter 31 times against the attacker's 25, but its score was not
//   clearly better on any convoy. The attacker stays; this study's GAME_CHANGE is not taken (tools/ship/buildSubShipChanges.mjs leaves it out).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
/** What this study changed in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-02", text: "A convoy with no sub picked: the convoy sub raids it now -- trained against escorted freighters, it did better than the attacker." });
export const READING = path.join(HERE, "takeSubShipConvoySub.reading.json");
export const CONVOY_RECORD = path.join(BRAIN, "subShipConvoySub.json"), ATTACKER_RECORD = path.join(BRAIN, "subShipAttacker.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2091001, 32), CONVOYS = Object.freeze(["corvette", "destroyer", "screen", "screen-hh"]);
export const convoyTheta = () => JSON.parse(fs.readFileSync(CONVOY_RECORD, "utf8")).theta, attackerTheta = () => JSON.parse(fs.readFileSync(ATTACKER_RECORD, "utf8")).theta;
/** The page's convoy of kind `kind` at `seed`, as sub-vs-ship3d.html builds it (escort "corvette" or "destroyer": one hunter of that class; the two screens). */
export const convoyOf = (kind, seed) => D.scenario(seed, { cls: "freighter", helm: "zigzag", ...(kind === "corvette" ? { escort: { cls: "corvette", helm: "hunter" } } : kind === "destroyer" ? { escort: { cls: "destroyer", helm: "hunter" } } : { escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: kind === "screen-hh" ? "hedgehog" : "hunter", station: st, ...(kind === "screen-hh" ? { opts: { kgun: true } } : {}) })) }) });
/** The pair: the attacker's score and the convoy sub's, the same convoy and seed; and whether each sank the freighter. */
export function pairOf(seed, kind, V = convoyTheta(), A = attackerTheta()) { const fly = (th) => D.duel({ tactics: makeSub(th), pilot: AS.pilot() }, convoyOf(kind, seed)), a = fly(A), v = fly(V); return { attacker: a.score, convoy: v.score, attackerWon: a.winner === "sub" ? 1 : 0, convoyWon: v.winner === "sub" ? 1 : 0 }; }
/** The rule: credited if the pooled z >= 2 and no convoy's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.convoy - r.attacker)), parts = Object.fromEntries(CONVOYS.map((k) => [k, stat(rows.filter((r) => r.convoy_kind === k).map((r) => r.convoy - r.attacker))])), ok = credited(pooled, Object.values(parts));
    const n = (k) => rows.reduce((s, r) => s + r[k], 0);
    return { pooled, parts, credited: ok, won: { attacker: n("attackerWon"), convoy: n("convoyWon"), of: rows.length }, reasons: [`THE CONVOY SUB OVER THE ATTACKER ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- convoy less attacker ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", ")}; the freighter sunk ${n("convoyWon")} times against ${n("attackerWon")}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipConvoySub: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipConvoySub] registered 2026-12-02 -- flying the fight");
    const V = convoyTheta(), A = attackerTheta(), rows = []; for (const convoy_kind of CONVOYS) for (const seed of SEEDS) rows.push({ seed, convoy_kind, ...pairOf(seed, convoy_kind, V, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipConvoySub.mjs", tool: "tools/ship/takeSubShipConvoySub.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
