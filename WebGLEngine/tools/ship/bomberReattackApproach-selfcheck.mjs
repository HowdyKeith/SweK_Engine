// WebGLEngine/tools/ship/bomberReattackApproach-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackApproach.mjs (docs/BOMBER-REATTACK-APPROACH.md). Run: node tools/ship/bomberReattackApproach-selfcheck.mjs (~3 s; seed 11 only, no seed of the diagnostic).
// SABOTAGED 2026-12-09, before the diagnostic was run, each restored after:
//   P1 the window counts opening ticks as well as closing  -> 2 red (seed 11 as flown, the reading)
//   P2 the elevation part measured with its sign flipped   -> 2 red (the split, seed 11 as flown)
//   P3 NOSE OFF's line at 0.02 rad, not 0.2                -> 4 red (the constants, the stops, seed 11, the reading)
//   P4 the straight arm flown in the wide geometry         -> 2 red (STRAIGHT as flown, the source row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberReattackApproach.mjs";
import * as RS from "./bomberReattackStraight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132]];
ok("!! seeds 2201-2232, fresh; arms wide and straight, both silent; NOSE OFF over 0.2 rad", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["silent+wide", "silent+straight"]) && T.NOSE_OFF === 0.2);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-APPROACH.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2201-2232/.test(note) && /NO CHANGE TO THE FIGHT/.test(note.replace(/\s+/g, " ")) && /over 0\.2 rad/.test(note) && /NOSE ON, MISSING/.test(note));
const s1 = T.gunSplit([1, 0, 0], [0, 0, 0], [100, 0, 0]), s2 = T.gunSplit([Math.cos(0.1), 0, Math.sin(0.1)], [0, 0, 0], [100, 0, 0]), s3 = T.gunSplit([Math.cos(0.1), -Math.sin(0.1), 0], [0, 0, 0], [100, 0, 0]);
ok("!! the split: on the line 0/0; gun pitched up 0.1 -> elevation +0.1; gun turned right (heading +0.1) -> azimuth +0.1", Math.abs(s1.azimuth) < 1e-12 && Math.abs(s1.elevation) < 1e-12 && Math.abs(s2.elevation - 0.1) < 1e-12 && Math.abs(s2.azimuth) < 1e-12 &&
    Math.abs(s3.azimuth - 0.1) < 1e-12 && Math.abs(s3.elevation) < 1e-12, J([s1, s2, s3]));
ok("the stops: fired -> none; no window -> NEVER; window median over 0.2 -> NOSE OFF; else NOSE ON", T.stopOf({ fired: 3, window: 9, medianGunAngle: 1 }) === null && T.stopOf({ fired: 0, window: 0, medianGunAngle: null }) === "NEVER CLOSING IN RANGE" &&
    T.stopOf({ fired: 0, window: 9, medianGunAngle: 0.21 }) === "NOSE OFF ON THE APPROACH" && T.stopOf({ fired: 0, window: 9, medianGunAngle: 0.19 }) === "NOSE ON, MISSING");
const ws = T.armArena(11, "silent+wide"), ss = T.armArena(11, "silent+straight");
ok("the arms: every turret silenced, the pursuit aims at the bomber's centre (aimPart null, as the recorder's commanded heading assumes)", [ws, ss].every((b) => b.arena.crafts[0].seats.every((st) => st.silenced) && b.arena.crafts.slice(1).every((c) => c.aimPart === null)));
const two = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! the check holds on seed 11: the recorder's trigger agrees with the arena's on every tick", two.every((f) => f.check.disagree === 0 && f.check.ticks > 10000), J(two.map((f) => f.check)));
const w2 = two[0].attacks.find((a) => a.id === 2 && a.k === 2), s2b = two[1].attacks.find((a) => a.id === 2 && a.k === 2), f4 = two[0].attacks.find((a) => a.id === 4 && a.k === 1), f2 = two[0].attacks.find((a) => a.id === 2 && a.k === 1);
ok("!! seed 11 as flown when this gate was written: WIDE jet 2's re-attack enters 650 m closing at 144.9 m/s, gun 0.0563 rad off (azimuth -0.054, elevation 0.016), heading error -0.1561, NOSE ON, MISSING (miss ratio 4.206)",
    w2 && w2.fired === 0 && w2.first.gunAngle === 0.0563 && w2.first.azimuth === -0.054 && w2.first.elevation === 0.016 && w2.first.headingError === -0.1561 && w2.first.closing === 144.9 && w2.minRatio === 4.206 && T.stopOf(w2) === "NOSE ON, MISSING", J(w2));
ok("!! ...STRAIGHT's: 17.3 m above, azimuth -0.0579, miss ratio 5.226; the first passes fire (jet 4, 24 rounds, gun 0.0034 off at entry) or are held (jet 2, 48 ticks)", s2b && s2b.first.height === 17.3 && s2b.first.azimuth === -0.0579 && s2b.minRatio === 5.226 &&
    f4.fired === 24 && f4.first.gunAngle === 0.0034 && f2.fired === 0 && f2.held === 48, J([s2b, f4, f2]));
const R = T.reading(two);
ok("the reading: re-attacks and first passes apart; the larger part named; held attacks counted", R.per["silent+wide"].reattacks.attacks === 9 && R.per["silent+wide"].firstPasses.attacks === 3 && R.per["silent+wide"].reattacks.first.larger === "AZIMUTH" &&
    R.per["silent+wide"].firstPasses.heldAttacks === 1 && R.per["silent+wide"].reattacks.main === "NOSE ON, MISSING" && R.void === false, J(R.per["silent+wide"].reattacks));
const src = fs.readFileSync(path.join(HERE, "bomberReattackApproach.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it records with triggerView and the straight round's STRAIGHT, imported; refuses to run twice; this gate runs no diagnostic seed", /JSP\.triggerView\(/.test(src) && /RS\.STRAIGHT/.test(src) && RS.STRAIGHT.turnIn === 5000 &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
