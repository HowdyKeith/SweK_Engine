// WebGLEngine/tools/ship/takeSubShipKgun.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE K-GUN, REGISTERED (Keith, 2026-11-30: "a registered study of the K-gun -- whether to switch it on by default for the AI ships"). physics/mechanics/kgun.mjs's
// side-thrown depth charge is in brain/shipHelm.mjs's hedgehog helm, OFF by default; the page's AI ships fly without it. This registers TWO QUESTIONS AND A REPORT on
// seeds nothing has flown, with the rule that decides each, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipKgun.mjs           flies all three, prints the reading, writes tools/ship/takeSubShipKgun.reading.json ONCE (a second run is refused)
//
// FIGHT A -- THE K-GUN ON THE CREDITED SHIP (seeds pairs(1931001, 32), each of brain/subShipCoTrain.mjs's three SUBS -- the trained sub, the wary sub, the screen raider
//   -- in each of its two fights, alone and escorting: 192 pairs). The same scenario and sub; both arms fly the hedgehog helm with the credited numbers
//   (brain/shipHelm.mjs HEDGEHOG_CREDITED), one with the K-gun off, one with it on. The measure is duelOf's value to the ship; the lead is on less off. CREDITED if the
//   pooled z is 2 or more and NO SUB's (its two fights pooled) is -2 or less. If credited, sub-vs-ship3d.html's hard difficulty (as the sub) faces the credited ship
//   WITH ITS K-GUN ON.
// FIGHT B -- THE K-GUN ON THE DEFAULT SHIP (seeds pairs(1941001, 32), the same 192 pairs' shape): as A, the hedgehog helm with its default numbers. The same rule. If
//   credited, the page's hedgehog ships at the default numbers (the hedgehog helm picked by hand, the campaign's hedgehog screen) throw it.
// FIGHT C -- REPORTED, NOTHING DECIDED (seeds pairs(1951001, 32), alone and escorting): the hiding sub (brain/subShipCoTrained.json's round-2 sub) under the credited
//   ship, its K-gun off and on -- how often it is sunk.
//
// FORECAST, for the record (from exploration seeds 2301-2316, which this does not fly): A about +0.03 and borderline (the trained sub z 1.44, the screen raider z 1.42;
//   the wary sub 0 under both, never sunk) -- the credited ship already sinks the screen raider 28 times in 32, so there is little left for the K-gun to do; B
//   credited (the trained sub z 2.60, the screen raider z 1.95); C: none or one more sinking with it on.
// REGISTERED 2026-11-30, BEFORE ANY PAIR OF ANY FIGHT WAS FLOWN. Held by tools/ship/takeSubShipKgun-selfcheck.mjs.
//
// READ 2026-11-30 (tools/ship/takeSubShipKgun.reading.json):
//   A CREDITED: on less off +0.047, z 2.43. By sub: the trained sub z 1.81, the screen raider z 1.87, the wary sub z 0.00 (never sunk, either way). So the page's hard
//     difficulty (as the sub) faces the credited ship with its K-gun on.
//   B CREDITED: on less off +0.045, z 3.51. The trained sub z 2.36, the screen raider z 2.66, the wary sub z 0.00. So the page's hedgehog ships at the default numbers
//     (picked by hand, and the hedgehog screen's corvettes) throw it.
//   C (reported): the hider sunk 2 of 64 under the credited ship, with the K-gun off and with it on. It never comes within the throw's reach (see
//     tools/ship/takeSubShipHider.mjs).
//   Both as forecast, A at the borderline it was forecast at. brain/shipHelm.mjs's default stays OFF: every record and study before this flew without it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../brain/subShipCoTrain.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

/** What this study changed in sub-vs-ship3d.html, IF its reading credits fight A (2026-12-02: tools/ship/buildSubShipChanges.mjs collects these into the page's "what changed"). */
export const GAME_CHANGE = Object.freeze({ fight: "A", date: "2026-11-30", text: "Hard, as the sub: the hedgehog ship now throws the K-gun too." });
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const READING = path.join(HERE, "takeSubShipKgun.reading.json");
export const CO1_RECORD = path.join(HERE, "..", "..", "brain", "subShipCoTrained.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = Object.freeze({ A: pairs(1931001, 32), B: pairs(1941001, 32), C: pairs(1951001, 32) });
export const FIGHT_NAMES = Object.freeze(["alone", "escort"]);
/** The two ships each fight compares: its numbers with the K-gun off, and on. */
export const SHIPS = Object.freeze({ A: HELM.HEDGEHOG_CREDITED, B: C.SHIP_DEFAULT });
export const withKgun = (theta) => Object.freeze({ ...theta, kgun: true });
export const co1 = () => JSON.parse(fs.readFileSync(CO1_RECORD, "utf8")).pairs;

/** A or B's pair: { off, on } -- the value to the ship of `theta` without the K-gun and with it, the same sub, fight and seed. */
export function pairOf(theta, seed, subName, fight) { const mk = C.SUBS[subName]; return { off: C.duelOf(mk, theta, fight, seed).ship, on: C.duelOf(mk, withKgun(theta), fight, seed).ship }; }
/** C's row: the hiding sub under the credited ship, its K-gun off and on -- sunk (1/0). */
export function pairC(seed, fight, Q = co1()) { const mk = () => makeSub(Q[2].sub); return { off: C.duelOf(mk, SHIPS.A, fight, seed).subSunk ? 1 : 0, on: C.duelOf(mk, withKgun(SHIPS.A), fight, seed).subSunk ? 1 : 0 }; }
/** A rule: credited if the pooled z >= 2 and no part's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(a, b, c) {
    const fight = (rows) => { const pooled = stat(rows.map((r) => r.on - r.off)), parts = Object.fromEntries(Object.keys(C.SUBS).map((k) => [k, stat(rows.filter((r) => r.sub === k).map((r) => r.on - r.off))])); return { pooled, parts, credited: credited(pooled, Object.values(parts)) }; };
    const A = fight(a), B = fight(b), Cr = { off: c.reduce((s, r) => s + r.off, 0), on: c.reduce((s, r) => s + r.on, 0), of: c.length };
    const zs = (parts) => Object.entries(parts).map(([k, v]) => `${k} z ${v.z.toFixed(2)}`).join(", "), line = (n, X, what) => `${n}: THE K-GUN ON ${what} ${X.credited ? "IS CREDITED" : "IS NOT CREDITED"} -- on less off ${X.pooled.mean.toFixed(3)} (z ${X.pooled.z.toFixed(2)}, ${word(X.pooled.z)}); ${zs(X.parts)}`;
    return { A, B, C: Cr, reasons: [line("A", A, "THE CREDITED SHIP"), line("B", B, "THE DEFAULT SHIP"), `C (reported): under the credited ship, the hiding sub sunk ${Cr.off} of ${Cr.of} with the K-gun off, ${Cr.on} with it on`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipKgun: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipKgun] registered 2026-11-30 -- flying fights A, B and C");
    const Q = co1(), a = [], b = [], c = [];
    for (const sub of Object.keys(C.SUBS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.A) a.push({ seed, sub, fight, ...pairOf(SHIPS.A, seed, sub, fight) });
    console.log(`  A: ${a.length} pairs`);
    for (const sub of Object.keys(C.SUBS)) for (const fight of FIGHT_NAMES) for (const seed of SEEDS.B) b.push({ seed, sub, fight, ...pairOf(SHIPS.B, seed, sub, fight) });
    console.log(`  B: ${b.length} pairs`);
    for (const fight of FIGHT_NAMES) for (const seed of SEEDS.C) c.push({ seed, fight, ...pairC(seed, fight, Q) });
    console.log(`  C: ${c.length} rows`);
    const r = readingOf(a, b, c);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipKgun.mjs", tool: "tools/ship/takeSubShipKgun.mjs", when: new Date().toISOString(), A: r.A, B: r.B, C: r.C, reasons: r.reasons, pairs: { a, b, c } }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
