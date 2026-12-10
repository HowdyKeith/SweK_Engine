// WebGLEngine/tools/ship/takeSubShipHhSub.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HEDGEHOG-SCREEN SUB, REGISTERED (Keith, 2026-12-03: "train a sub against the hedgehog screen, the hardest mission, and register a study of it"). "Break the
// hedgehog screen" was the sub's hardest mission (brain/subShipCoTrain-NOTES.md, "HOW HARD THE SUB'S MISSIONS ARE": the best stand-in, the attacker, won it 4 times
// in 32). brain/subShipCoTrain.mjs hhsub trained a sub from the attacker against the page's hedgehog screen on its own seeds (3801-3816; brain/subShipHhSub.json);
// held out (3901-3948) it scored -0.093 against the attacker's -0.415 and sank 7 freighters to its 5. This asks, on seeds nothing has flown, whether it is the better
// raider of the page's screens, with the rule that decides it, BEFORE ANY PAIR IS FLOWN.
//
//   node tools/ship/takeSubShipHhSub.mjs      flies it, prints the reading, writes tools/ship/takeSubShipHhSub.reading.json ONCE (a second run is refused)
//
// THE FIGHT (seeds pairs(2111001, 32), the page's two screens -- "screen-hh", two hedgehog corvettes with the K-gun, and "screen", two hunting corvettes -- built as
//   sub-vs-ship3d.html builds them (tools/ship/takeSubShipConvoySub.mjs convoyOf): 64 pairs). The same convoy and seed; one arm the attacker, the other the
//   hedgehog-screen sub. The measure is the sub's score. The lead is the hedgehog-screen sub less the attacker. CREDITED if the pooled z is 2 or more and NEITHER
//   SCREEN's is -2 or less. If credited, sub-vs-ship3d.html's default sub against a screen (either: no sub picked) is the hedgehog-screen sub; if not, the attacker.
// Reported: how often each sank the freighter, on each screen.
//
// FORECAST, for the record (from exploration seeds 2301-2332): NOT credited -- +0.166 (z 1.30); the hedgehog screen +0.288 (z 1.22; the freighter sunk 6 times
//   against 4), the hunters' screen +0.044 (z 0.44; 6 against 5). The trained sub leans ahead, on 32 seeds not by enough.
// REGISTERED 2026-12-03, BEFORE ANY PAIR WAS FLOWN. Held by tools/ship/takeSubShipHhSub-selfcheck.mjs.
//
// READ 2026-12-03 (tools/ship/takeSubShipHhSub.reading.json): NOT CREDITED, by a hair -- hh less attacker +0.319, z 1.97 (the hedgehog screen z 1.76, the hunters'
//   z 0.91); it sank the freighter 7 times against 3 on each screen. The rule asks 2 and was set before the flight, so sub-vs-ship3d.html keeps the attacker. It
//   leads everywhere it was flown (training, held out, explored, here): a larger registered study, not a looser rule, is the way to settle it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { convoyOf, attackerTheta } from "./takeSubShipConvoySub.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub } from "../../brain/subShipTrainedSub.mjs";
import { stat, word } from "./takeTurretAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), BRAIN = path.join(HERE, "..", "..", "brain");
/** What this study changes in sub-vs-ship3d.html, IF its reading credits it (tools/ship/buildSubShipChanges.mjs). */
export const GAME_CHANGE = Object.freeze({ fight: null, date: "2026-12-03", text: "A screened convoy with no sub picked: the hedgehog-screen sub raids it now -- trained against the hedgehog screen, it did better than the attacker." });
export const READING = path.join(HERE, "takeSubShipHhSub.reading.json");
export const HH_RECORD = path.join(BRAIN, "subShipHhSub.json");
const pairs = (first, n) => Object.freeze(Array.from({ length: n }, (_, i) => first + i));
export const SEEDS = pairs(2111001, 32), SCREENS = Object.freeze(["screen-hh", "screen"]);
export const hhTheta = () => JSON.parse(fs.readFileSync(HH_RECORD, "utf8")).theta;
/** The pair: the attacker's score and the hedgehog-screen sub's, the same screen and seed; and whether each sank the freighter. */
export function pairOf(seed, kind, H = hhTheta(), A = attackerTheta()) { const fly = (th) => D.duel({ tactics: makeSub(th), pilot: AS.pilot() }, convoyOf(kind, seed)), a = fly(A), h = fly(H); return { attacker: a.score, hh: h.score, attackerWon: a.winner === "sub" ? 1 : 0, hhWon: h.winner === "sub" ? 1 : 0 }; }
/** The rule: credited if the pooled z >= 2 and no screen's z <= -2. Pure. */
export function credited(pooled, parts) { return pooled.z >= 2 && parts.every((p) => p.z > -2); }
/** The reading from the flown pairs. Pure. */
export function readingOf(rows) {
    const pooled = stat(rows.map((r) => r.hh - r.attacker)), parts = Object.fromEntries(SCREENS.map((k) => [k, stat(rows.filter((r) => r.screen === k).map((r) => r.hh - r.attacker))])), ok = credited(pooled, Object.values(parts));
    const n = (k, s) => rows.filter((r) => !s || r.screen === s).reduce((a, r) => a + r[k], 0), won = Object.fromEntries(SCREENS.map((s) => [s, { hh: n("hhWon", s), attacker: n("attackerWon", s) }]));
    return { pooled, parts, credited: ok, won, reasons: [`THE HEDGEHOG-SCREEN SUB OVER THE ATTACKER ${ok ? "IS CREDITED" : "IS NOT CREDITED"} -- hh less attacker ${pooled.mean.toFixed(3)} (z ${pooled.z.toFixed(2)}, ${word(pooled.z)}); ${SCREENS.map((k) => `${k} z ${parts[k].z.toFixed(2)} (the freighter sunk ${won[k].hh} against ${won[k].attacker})`).join(", ")}`] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    if (fs.existsSync(READING)) { console.error(`takeSubShipHhSub: ${READING} is already there -- THE STUDY HAS BEEN READ ONCE and is not read again`); process.exit(1); }
    console.log("[takeSubShipHhSub] registered 2026-12-03 -- flying the fight");
    const H = hhTheta(), A = attackerTheta(), rows = []; for (const screen of SCREENS) for (const seed of SEEDS) rows.push({ seed, screen, ...pairOf(seed, screen, H, A) });
    const r = readingOf(rows);
    for (const line of r.reasons) console.log("WHAT IS DECIDED: " + line);
    fs.writeFileSync(READING, JSON.stringify({ generatedFrom: "tools/ship/takeSubShipHhSub.mjs", tool: "tools/ship/takeSubShipHhSub.mjs", when: new Date().toISOString(), ...r, rows }) + "\n");
    console.log(`wrote ${path.relative(path.resolve(HERE, "..", ".."), READING).split(path.sep).join("/")}`);
}
