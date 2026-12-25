// WebGLEngine/tools/ship/bomberSternScale2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSternScale2.mjs (docs/BOMBER-STERN-SCALE2.md). Run: node tools/ship/bomberSternScale2-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SAID PLAINLY, found while writing it: on seed 15 STERN-S4's median seconds within 450 m is 0 (two of its jets never come that close before the bomber is down), and "at least twice" a 0 is met by any
// number. That is the registered rule, read as written; the RESULT says so if the round's STERN-S4 median is 0.
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   S1 the reach taken as 650 m                                -> 2 red (constants, seed 15)
//   S2 the trigger counted before the step (c.last of the tick before)  -> 2 red (seed 15, the source row)
//   S3 reading 3's "half" made "the same"                       -> 1 red (the readings row; its planted fire rate first sat at 0.4x, under the bar, and was corrected before these sabotages)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSternScale2.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832]];
ok("!! seeds 5901-5932, fresh in the bomber line; STERN-S2 and STERN-S4 on the plain fight; the reach 450 m; the check 95%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDS) === J({ "stern-s2": { kind: "stern", scale: 2, gunners: "regular" }, "stern-s4": { kind: "stern", scale: 4, gunners: "regular" } }) && T.REACH_M === 450 && T.AGREE === 0.95 && path.basename(T.OUT) === "bomber-stern-scale2.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-STERN-SCALE2.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5901-5932/.test(note) && /within \*\*450 m\*\*/.test(note) && /at least 95%/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.report(two);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): at scale 2 all three jets are lost after 5-8 s within 450 m, firing 40 trigger ticks; at scale 4 one jet fires 58 in 1.9 s and the bomber is down",
    J(two.map((f) => [f.bomberStatus, f.jets.map((j) => [j.status, j.secs, j.trig])])) === J([["airborne", [["destroyed", 5.7, 40], ["destroyed", 7.63, 0], ["destroyed", 4.93, 0]]], ["destroyed", [["airborne", 1.93, 58], ["airborne", 0, 0], ["airborne", 0, 0]]]]) &&
    R15["stern-s2"].trigPerSec === 2.19 && R15["stern-s4"].trigPerSec === 30.05 && R15["stern-s4"].medSecs === 0, J(R15));
const jt = (st, secs, trig, cl) => ({ id: 1, status: st, secs, trig, closing: [cl], trigRange: trig ? [300] : [] });
const fz = (a, b, lostUnseen = false) => [{ arm: "stern-s2", bomberStatus: "airborne", downAt: null, jets: a }, { arm: "stern-s4", bomberStatus: "destroyed", downAt: 20, jets: b.map((j) => (lostUnseen ? { ...j, status: "destroyed", secs: 0 } : j)) }];
const R = T.reading(fz([jt("destroyed", 6, 6, 30)], [jt("airborne", 2, 20, 70)])), Rn = T.reading(fz([jt("destroyed", 3, 9, 40)], [jt("airborne", 2, 10, 70)])), Rv = T.reading(fz([jt("destroyed", 6, 6, 30)], [jt("airborne", 2, 20, 70)], true));
ok("the readings: twice the seconds, half the closing, half the trigger rate; 1.5x, 0.57x and 0.6x are NOT SHOWN; a lost jet never seen within 450 m VOIDs every reading",
    R.valid && R.r1 === "IT STAYS LONGER UNDER THE GUNS" && R.r2 === "IT CLOSES TOO SLOWLY" && R.r3 === "IT FIRES LESS" && Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID", J([R, Rn, Rv.valid]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSternScale2.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the plain-fight library's arena; the trigger read after the step from the arena's own decision; refuses to fly twice; this gate flies no seed of the round", /DF\.arenaOf\(seed, CONDS\[arm\]\)/.test(src) &&
    /A\.stepArena\(arena\);[^\n]*\n\s*for \(const \[c, R, r\] of now\) if \(c\.last && c\.last\.fire\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|arenaOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
