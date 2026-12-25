// WebGLEngine/tools/ship/bomberReattackRecord-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberReattackRecord.mjs (docs/BOMBER-REATTACK-RECORD.md). Run: node tools/ship/bomberReattackRecord-selfcheck.mjs (~3 s; seed 11 only, no seed of the diagnostic).
// SABOTAGED 2026-12-09, before the diagnostic was run, each restored after:
//   J1 the angle off the nose measured off the tail       -> 3 red (off the nose, seed 11, the reading)
//   J2 sliding read as more than a TENTH of the ticks      -> 3 red (the stops, seed 11, the reading)
//   J3 the recorder starts at the first attack, not the second -> 1 red (seed 11: re-attacks only). First planted bare it crashed on the first attack's missing turn-in, 0 rows red; re-planted to run
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberReattackRecord.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932]];
ok("!! seeds 2001-2032, fresh; the re-attack round's arm, firing and silent", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 2001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["slide+reattack", "silent+slide+reattack"]));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-REATTACK-RECORD.md"), "utf8");
ok("the registration says the same", /Fresh seeds 2001-2032/.test(note) && /NO CHANGE TO THE FIGHT/.test(note.replace(/\s+/g, " ")) && /IN RANGE, SLIDING/.test(note));
ok("!! off the nose: dead ahead 0, abeam pi/2, dead astern pi, 1,500 aside at 3,000 ahead atan(0.5)", T.offNose([100, 0, 0], [0, 0, 0], [43, 0, 0]) === 0 && Math.abs(T.offNose([0, -100, 0], [0, 0, 0], [43, 0, 0]) - Math.PI / 2) < 1e-12 &&
    Math.abs(T.offNose([-100, 0, 0], [0, 0, 0], [43, 0, 0]) - Math.PI) < 1e-12 && Math.abs(T.offNose([3000, 1500, 0], [0, 0, 0], [43, 0, 0]) - Math.atan(0.5)) < 1e-12);
const base = { fired: 0, inRange: 10, slideShare: 0.2, breakShare: 0.2 };
ok("the stops: fired -> none; no range -> NEVER; over half sliding -> SLIDING; over half breaking -> BREAKING; else GUN OFF", T.stopOf({ ...base, fired: 2 }) === null && T.stopOf({ ...base, inRange: 0 }) === "NEVER IN RANGE" &&
    T.stopOf({ ...base, slideShare: 0.6 }) === "IN RANGE, SLIDING" && T.stopOf({ ...base, breakShare: 0.6 }) === "IN RANGE, BREAKING" && T.stopOf(base) === "IN RANGE, GUN OFF");
const two = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! the check holds on seed 11: the recorder's trigger agrees with the arena's on every tick", two.every((f) => f.check.disagree === 0 && f.check.ticks > 10000), J(two.map((f) => f.check)));
const r0 = two[0].reattacks[0];
ok("!! seed 11 as flown when this gate was written: re-attacks only (k >= 2), turning in 0.471 rad off the nose at 3,370 m; IN RANGE, GUN OFF, the gun 1.358 rad off, the range opening", two.every((f) => f.reattacks.every((r) => r.k >= 2)) &&
    r0.k === 2 && r0.turnInAngle === 0.4711 && r0.turnInRange === 3370 && r0.medianGunAngle === 1.3584 && r0.medianClosing < 0 && T.stopOf(r0) === "IN RANGE, GUN OFF", J(r0));
const R = T.reading(two);
ok("the reading: the MAIN STOP, the turn-in in degrees, the check summed", R.per["slide+reattack"].main === "IN RANGE, GUN OFF" && Math.abs(R.per["slide+reattack"].medianTurnInDeg - 27) < 1 && R.void === false, J(R.per["slide+reattack"]));
const src = fs.readFileSync(path.join(HERE, "bomberReattackRecord.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it records with the second-pass recorder's triggerView and the slide's slideHeading, imported; refuses to run twice; this gate runs no diagnostic seed", /JSP\.triggerView\(/.test(src) && /JS\.slideHeading\(/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
