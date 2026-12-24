// WebGLEngine/tools/ship/bomberSternAimOld-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSternAimOld.mjs (docs/BOMBER-STERN-AIM-OLD.md). Run: node tools/ship/bomberSternAimOld-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   O1 OLD-S2 flown with the default jet                       -> 2 red (conditions, seed 15)
//   O2 the reference flown at scale 2                          -> 3 red (conditions, the recorder row, seed 15)
//   O3 reading 2's "twice" made "once"                         -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSternAimOld.mjs";
import * as SA from "./bomberSternAim.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032]];
ok("!! seeds 6101-6132, fresh in the bomber line; OLD-S2 (the old jet), NEW-S2 and NEW-S4 astern, regular gunners", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDS) === J({ "old-s2": { kind: "stern", scale: 2, gunners: "regular", jet: "fighting" }, "new-s2": { kind: "stern", scale: 2, gunners: "regular" }, "new-s4": { kind: "stern", scale: 4, gunners: "regular" } }) && path.basename(T.OUT) === "bomber-stern-aim-old.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-STERN-AIM-OLD.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6101-6132/.test(note) && /at least 1\.5 times OLD-S2's/.test(note) && /at least twice NEW-S4's/.test(note));
const three = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(three);
ok("!! the stern aim round's recorder: NEW-S2 and NEW-S4 here are its STERN-S2 and STERN-S4 on seed 15, tick for tick", J([three[1].ticks, three[2].ticks]) === J([SA.flyArm(15, "stern-s2").ticks, SA.flyArm(15, "stern-s4").ticks]));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): the old jet's angular error at scale 2 is 0.0198 rad, the new's 0.0195, the reference's 0.0046",
    J(three.map((f) => [f.bomberStatus, f.lost, f.agree, f.checked])) === J([["airborne", 3, 691, 691], ["airborne", 3, 714, 714], ["destroyed", 0, 176, 176]]) && R15.per["old-s2"].medAng === 0.0198 && R15.per["new-s2"].medAng === 0.0195 && R15.per["new-s4"].medAng === 0.0046, J(R15.per));
const tk = (ang) => ({ rel: 1, pitch: ang, yaw: 0, ang, range: 300, fire: false });
const fz = (o, n, r, ag = 100) => [["old-s2", o], ["new-s2", n], ["new-s4", r]].map(([arm, a]) => ({ arm, bomberStatus: "airborne", lost: 1, agree: arm === "old-s2" ? ag : 100, checked: 100, ticks: [tk(a)] }));
const R = T.reading(fz(0.01, 0.016, 0.004)), Rn = T.reading(fz(0.01, 0.014, 0.006)), Rv = T.reading(fz(0.01, 0.016, 0.004, 98));
ok("the readings: NEW at 1.6x OLD made it worse, at 1.4x not; OLD at 2.5x the reference has it too, at 1.67x not; 98% VOIDs both",
    R.r1 === "THE NEW DEFAULT MADE IT WORSE" && R.r2 === "THE OLD JET HAS IT TOO" && Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID" && T.report(fz(0.01, 0.016, 0.004))["old-s2"].lost === 1, J([R, Rn]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSternAimOld.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the stern aim round's flyCond and check bar, imported; refuses to fly twice; this gate flies no seed of the round", /SA\.flyCond\(seed, CONDS\[arm\]\)/.test(src) && /SA\.AGREE/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|flyCond)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
