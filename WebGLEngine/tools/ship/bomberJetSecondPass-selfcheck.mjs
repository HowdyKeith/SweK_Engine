// WebGLEngine/tools/ship/bomberJetSecondPass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberJetSecondPass.mjs (docs/BOMBER-JET-SECOND-PASS.md). Run: node tools/ship/bomberJetSecondPass-selfcheck.mjs (~2 s; seed 9 only, no seed of the diagnostic).
// SABOTAGED 2026-12-09, before the diagnostic was run, each restored after:
//   M1 the miss ratio without the fire tolerance          -> 0 red, AND CORRECTLY: GUIDE_JET.fireTolerance is 1, so the change is no change.
//   M1' the miss ratio without the part's radius            -> 0 red at first: the seed-9 row asked only for a ratio over 3. The exact ratios are now pinned; re-sabotaged: 1 red
//   M2 the recorder's trigger ignores the held trigger     -> 2 red
//   M3 breaking read as more than a QUARTER of the ticks   -> 2 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberJetSecondPass.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632]];
ok("!! seeds 1701-1732, fresh; two arms; 300 s; reach 600 m", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1701 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["jet", "silent+jet"]) && T.SECONDS === 300 && T.REACH_M === 600);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-JET-SECOND-PASS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1701-1732/.test(note) && /NO CHANGE TO THE FIGHT/.test(note.replace(/\s+/g, " ")) && /IN RANGE, GUN OFF/.test(note));
const two = T.ARMS.map((a) => T.flyArm(9, a));
ok("!! the check holds on seed 9: the recorder's trigger agrees with the arena's on every tick", two.every((f) => f.check.disagree === 0 && f.check.ticks > 1000), J(two.map((f) => f.check)));
ok("!! seed 9 as flown when this gate was written: every returner IN RANGE, GUN OFF, ammunition 275-283 at the leave, its closest miss ratio over 3; first-pass bursts 0.9-1.7 s",
    two.every((f) => f.jets.every((j) => T.stopOf(j) === "IN RANGE, GUN OFF" && j.ammoAtLeave >= 275 && j.ammoAtLeave <= 283 && j.minRatio > 3)) && J(two[0].jets.map((j) => j.burstsS[0])) === J([1.667, 0.933, 1.3]),
    J(two[0].jets.map((j) => [j.ammoAtLeave, j.minRatio, j.burstsS[0]])));
const base = { leftAt: 20, firedAfter: 0, ammoAtLeave: 100, inTriggerS: 5, breakShare: 0.2 };
ok("!! the closest miss ratios on seed 9 (firing) are exactly 6.788, 6.094 and 8.027 -- the trigger's miss over the part's radius times the tolerance", J(two[0].jets.map((j) => j.minRatio)) === J([6.788, 6.094, 8.027]), J(two[0].jets.map((j) => j.minRatio)));
ok("the stops: fired after its leave -> none; no ammunition -> AMMUNITION; no seconds in range -> NEVER IN RANGE; over half breaking -> BREAKING; else GUN OFF",
    T.stopOf({ ...base, firedAfter: 3 }) === null && T.stopOf({ ...base, ammoAtLeave: 0 }) === "AMMUNITION" && T.stopOf({ ...base, inTriggerS: 0 }) === "NEVER IN RANGE" &&
    T.stopOf({ ...base, breakShare: 0.6 }) === "IN RANGE, BREAKING" && T.stopOf(base) === "IN RANGE, GUN OFF" && T.stopOf({ ...base, leftAt: null }) === null);
const R = T.reading(two);
ok("the reading: MAIN STOP per arm, the check summed, bursts counted", R.per.jet.main === "IN RANGE, GUN OFF" && R.void === false && R.per.jet.bursts >= 3);
ok("triggerView is the trigger's own arithmetic: on its own it fires exactly when fireControlParts would (the check above runs it every tick)", typeof T.triggerView === "function" && typeof T.armArena === "function");
const src = fs.readFileSync(path.join(HERE, "bomberJetSecondPass.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to run twice; this gate runs no seed of the diagnostic", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
