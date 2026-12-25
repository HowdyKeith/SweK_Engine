// WebGLEngine/tools/ship/bomberSternAim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSternAim.mjs (docs/BOMBER-STERN-AIM.md). Run: node tools/ship/bomberSternAim-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   A1 the angular error taken as the pitch error alone        -> 1 red (seed 15)
//   A2 the check compares with the arena's trigger inverted    -> 1 red (seed 15)
//   A3 reading 1's "about the same" band widened to 0.5-2      -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSternAim.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932]];
ok("!! seeds 6001-6032, fresh in the bomber line; STERN-S2 and STERN-S4 on the plain fight; the check 99%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDS) === J({ "stern-s2": { kind: "stern", scale: 2, gunners: "regular" }, "stern-s4": { kind: "stern", scale: 4, gunners: "regular" } }) && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-stern-aim.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-STERN-AIM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6001-6032/.test(note) && /between 0\.8 and 1\.25 times/.test(note) && /at least \*\*99%\*\*/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two);
ok("flyArm is flyCond on the arm's condition (flyCond shared with tools/ship/bomberSternAimOld.mjs since 2026-12-22, which also returns the jets lost)", J(T.flyCond(15, T.CONDS["stern-s4"]).ticks) === J(two[1].ticks) && two[1].lost === 0 && two[0].lost === 3);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): every checked tick agrees; at scale 2 the angular error is 0.0195 rad (mostly pitch) against 0.0046 at scale 4",
    J(two.map((f) => [f.bomberStatus, f.agree, f.checked, f.ticks.length])) === J([["airborne", 714, 714, 714], ["destroyed", 176, 176, 176]]) && R15.per["stern-s2"].medAng === 0.0195 && R15.per["stern-s4"].medAng === 0.0046 &&
    R15.per["stern-s2"].medAbsPitch === 0.0195 && R15.per["stern-s2"].trig === 90, J(R15.per));
const tk = (ang, rel) => ({ rel, pitch: ang, yaw: 0, ang, range: 300, fire: false });
const fz = (a, b, ag = 100) => [{ arm: "stern-s2", bomberStatus: "airborne", agree: ag, checked: 100, ticks: [a] }, { arm: "stern-s4", bomberStatus: "destroyed", agree: 100, checked: 100, ticks: [b] }];
const Rs = T.reading(fz(tk(0.005, 1.4), tk(0.005, 0.7))), Rw = T.reading(fz(tk(0.008, 2), tk(0.005, 0.7))), Rb = T.reading(fz(tk(0.007, 2), tk(0.005, 0.7))), Rv = T.reading(fz(tk(0.008, 2), tk(0.005, 0.7), 98));
ok("the readings: the same aim with twice the relative miss is THE PARTS ARE TOO SMALL; 1.6x the aim is THE AIM IS WORSE; 1.4x is neither; 98% VOIDs both",
    Rs.r1 === "THE PARTS ARE TOO SMALL" && Rs.r2 === "NOT SHOWN" && Rw.r2 === "THE AIM IS WORSE" && Rw.r1 === "NOT SHOWN" && Rb.r1 === "NOT SHOWN" && Rb.r2 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID" && Rv.r2 === "VOID" && T.report(fz(tk(0.005, 1.4), tk(0.005, 0.7)))["stern-s2"].medRel === 1.4, J([Rs, Rw.r2, Rb, Rv.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSternAim.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the nose recorder, imported; the check against the arena's own decision before the hold; refuses to fly twice; this gate flies no seed of the round", /N1\.noseOf\(c\.state, b\.state, BM\.partCentres\(b\.bomber, b\.state\), c\.gun, c\.spec, c\.guide\)/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|arenaOf)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
