// WebGLEngine/tools/ship/takeSubShipFaintMate2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/takeSubShipFaintMate2-selfcheck.mjs      (seconds; flies a few games, none of the study's)
//
// THE SECOND FAINT-HOLD MATE STUDY, HELD BEFORE ANY PAIR (tools/ship/takeSubShipFaintMate2.mjs): the trained sub only, fresh seeds, the first study's fight.
//   1 THE SEEDS  2 THE FIGHT  3 THE RULES  4 THE ONCE
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./takeSubShipFaintMate2.mjs";
import * as F1 from "./takeSubShipFaintMate.mjs";
import * as SC from "./studyCheck.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(HERE, "takeSubShipFaintMate2.mjs"), "utf8");
const { ok, done } = SC.checker("takeSubShipFaintMate2-selfcheck -- the faint-hold mate against the trained sub, before any pair");
console.log("1. THE SEEDS");
{ const sc = SC.seedsClear(HERE, "takeSubShipFaintMate2", S.SEEDS); ok("!! 256 SEEDS, CLEAR OF EVERY OTHER STUDY'S (the first faint-mate study's among them) AND EVERY FLOWN RANGE", S.SEEDS.length === 256 && new Set(S.SEEDS).size === 256 && sc.ok && !S.SEEDS.some((s) => F1.SEEDS.includes(s)), sc.detail); }
console.log("2. THE FIGHT");
{
    const main = src.slice(src.indexOf("import.meta.url === pathToFileURL"));
    ok("!! THE FIRST STUDY'S FIGHT, THE TRAINED SUB ONLY: its pairOf, flown once a seed with SUB, which is \"trained\" (one of the first study's five), at its 9 dB",
        S.SUB === "trained" && Object.keys(F1.SUBS).includes(S.SUB) && /import \{ pairOf, FAINT \} from "\.\/takeSubShipFaintMate\.mjs"/.test(src) && /for \(const seed of SEEDS\) rows\.push\(\{ seed, sub: SUB, \.\.\.pairOf\(seed, SUB\) \}\)/.test(main) && S.FAINT === 9, S.SUB);
    // the sub matters: exploration seed 2303, the trained sub -- the plain mate's lead lost (-1), the faint-hold mate's sinks it (+1); the hider plays it otherwise
    const t = F1.pairOf(2303, S.SUB), h = F1.pairOf(2303, "hider");
    ok("!! THE SUB IS FLOWN: on 2303 the trained sub gives plain -1 and faint-hold +1; the hider does not", t.plain === -1 && t.faint === 1 && !(h.plain === -1 && h.faint === 1), JSON.stringify({ t, h }));
    const page = fs.readFileSync(path.join(HERE, "..", "..", "sub-vs-ship3d.html"), "utf8");
    ok("!! WHAT IT DECIDES: the hard ship's mate (hardPair()) sails the plain helm now -- the faint-hold helm only for YOUR mate (state.escort \"pair\")", /const e = state\.escort === "pair" && sc\.escorts \? sc\.escorts\[0\] : null/.test(page) && /state\.mateHelm === "faint" \? makeReactingMate\(/.test(page) && S.GAME_CHANGE.fight === null && /Hard, as the sub/.test(S.GAME_CHANGE.text));
}
console.log("3. THE RULES");
{
    ok("!! CREDITED NEEDS THE z AT 2 OR MORE AND NO PART AT -2 OR LESS", SC.ruleHolds(S.credited).ok, SC.ruleHolds(S.credited).detail);
    const rows = Array.from({ length: 10 }, (_, i) => ({ sub: "trained", faint: i % 2, plain: 0, faintSunk: i % 2, plainSunk: 0, faintLost: 0, plainLost: i === 3 ? 1 : 0 })), r = S.readingOf(rows);
    ok("!! THE READING'S ARITHMETIC: faint-hold less plain; sunk and lost at each; credited only at z 2", Math.abs(r.pooled.mean - 0.5) < 1e-12 && r.sunk.faint === 5 && r.sunk.plain === 0 && r.lost.plain === 1 && r.credited === (r.pooled.z >= 2)
        && S.readingOf(rows.map((x) => ({ ...x, faint: -x.faint }))).pooled.mean < 0, JSON.stringify(r.pooled));
}
console.log("4. THE ONCE");
{ ok("!! A SECOND READING IS REFUSED, before any pair", SC.onceGuardFirst(src, "pairOf(seed")); }
done();



// SABOTAGE LOG (2026-12-04, before any pair): 9 mutants, all RED -- exploration seeds; the first faint-mate study's seeds; 128 seeds; the hider (2 red); the sub
// ignored in flight; the lead reversed; credited without the part clause; credited at z 1.9; no once guard.
