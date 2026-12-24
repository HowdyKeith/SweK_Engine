// WebGLEngine/tools/ship/bomberBeamCourse-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamCourse.mjs (docs/BOMBER-BEAM-COURSE.md). Run: node tools/ship/bomberBeamCourse-selfcheck.mjs (~3 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   C1 a pass counted below 400 m                              -> 2 red (the constants, passes)
//   C2 passes counted at the range's maxima                    -> 2 red (passes, seed 15)
//   C3 the closing speed's sign reversed                       -> 1 red (seed 15)
//   C4 reading 3's three passes lowered to one                 -> 1 red (the readings)
//   C5 the check against c.last.fire alone                     -> 1 red (the source row)
// definitionGates went red on the first draft: `report` was exported and unnamed here; the readings row now holds report against reading.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamCourse.mjs";
import * as BL from "./bomberBeamLoss.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632]];
ok("!! seeds 6701-6732, fresh in the bomber line; beam at scales 2 and 3; the jet default; the trigger's 650 m, passes below 300 m; the check 99%",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6701 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.CONDS) === J({ "beam-s2": { kind: "beam", scale: 2 }, "beam-s3": { kind: "beam", scale: 3 } }) &&
    J(T.ARMS) === J(["beam-s2", "beam-s3"]) && T.JET === "pitch-level-floor" && T.TRIGGER_M === 650 && T.PASS_M === 300 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-beam-course.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-COURSE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6701-6732/.test(note) && /after 60 s, and at least twice as late/.test(note) && /at least 40 m\/s and at least 1\.5 times/.test(note) && /at least 3 passes/.test(note) && /\(`rel`\) on ticks inside 650 m is at least twice/.test(note));
ok("passes: a dip to 250 m and out is one; two dips below 300 m are two; a dip to 350 m is none; a flat bottom counts once; closing from 1,000 m and never opening is none",
    T.passesOf([500, 400, 250, 400, 500]) === 1 && T.passesOf([500, 250, 400, 280, 600]) === 2 && T.passesOf([500, 350, 500]) === 0 && T.passesOf([500, 250, 250, 250, 400]) === 1 && T.passesOf([1000, 800, 600, 400, 200, 100]) === 0 && T.passesOf([400, 500, 600]) === 0);
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two), bl = BL.ARMS.map((a) => BL.flyArm(15, a));
const fp = (f) => [f.arm, f.bomberStatus, f.agree, f.checked, ...f.jets.map((j) => [j.status, j.firstIn, j.passes, j.inTicks, j.breakIn, j.trig, j.death])];
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): at scale 2 every jet is within 650 m by 12 s, makes one pass and dies about 110 s later never having fired, closing at a median 66.7 m/s against 13.6 at scale 3; every checked tick agrees; the deaths are the beam-loss round's on the same seed (recording moves nothing)",
    J(two.map(fp)) === J([["beam-s2", "airborne", 1856, 1856, ["destroyed", 11.73, 1, 672, 153, 0, 120.67], ["destroyed", 11.37, 1, 577, 116, 0, 123.07], ["destroyed", 9.77, 1, 607, 151, 0, 121.83]],
        ["beam-s3", "destroyed", 1498, 1498, ["destroyed", 12.33, 1, 235, 65, 0, 20.17], ["destroyed", 11.8, 1, 442, 62, 0, 26.53], ["airborne", 10.2, 1, 821, 63, 131, null]]]) &&
    R15.per["beam-s2"].medClosing === 66.7 && R15.per["beam-s3"].medClosing === 13.6 && R15.per["beam-s2"].medRel === 39.36 && R15.per["beam-s2"].medInToDeath === 111.7 &&
    two.every((f, k) => f.jets.every((j, i) => j.death === (bl[k].jets[i].death ? bl[k].jets[i].death.t : null))) && !R15.valid, J(two.map(fp)));
// planted fights: 32 per arm, each jet [firstIn, passes, closing, rel]
const mk = (arm, jets, n = 32, ag = 10) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: "airborne", agree: i ? 0 : ag, checked: i ? 0 : 10,
    jets: jets.map(([fi, ps, cl, rl], k) => ({ id: k + 2, status: "airborne", passes: ps, firstIn: fi, closing: [cl], rel: [rl], breakIn: 0, inTicks: 1, trig: 0, death: null })) }));
const S3 = [[20, 1, 20, 5], [25, 1, 25, 6], [30, 2, 30, 7]];
const Ry = T.reading([...mk("beam-s2", [[70, 3, 45, 12], [80, 4, 50, 14], [90, 5, 55, 16]]), ...mk("beam-s3", S3)]), Rn = T.reading([...mk("beam-s2", [[50, 2, 35, 11], [55, 2, 37, 11], [58, 2, 39, 11]]), ...mk("beam-s3", S3)]);
const Rv = T.reading([...mk("beam-s2", [[70, 3, 45, 12]], 32, 9), ...mk("beam-s3", S3)]), Rf = T.reading([...mk("beam-s2", [[61, 3, 45, 12]]), ...mk("beam-s3", [[40, 2, 40, 7]])]);
ok("the readings: in range at 80 s against 25, closing 50 against 25, 4 passes against 1 and a miss of 14 against 6 name all four; 55 s, 37 m/s, 2 passes and a miss under twice name none; late but not twice as late, 3 passes but not twice, closing under 1.5 times name none; 90% VOIDs",
    Ry.r1 === "THEY ARE LATE INTO RANGE" && Ry.r2 === "THEY CLOSE TOO FAST TO SHOOT" && Ry.r3 === "THEY MAKE PASS AFTER PASS" && Ry.r4 === "THE GUN LINE IS NEVER ON" && Ry.per["beam-s2"].medFirstIn === 80 && Ry.per["beam-s2"].medPasses === 4 && J(T.report([...mk("beam-s2", [[70, 3, 45, 12], [80, 4, 50, 14], [90, 5, 55, 16]]), ...mk("beam-s3", S3)])) === J(Ry.per) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && [Rf.r1, Rf.r2, Rf.r3, Rf.r4].every((x) => x === "NOT SHOWN") && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry.r1, Ry.r2, Ry.r3, Ry.r4, Rf.per["beam-s2"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamCourse.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the stern rounds' recorder and closing, imported; the check against the arena's own decision; refuses to fly twice; this gate flies no seed of the round", /N1\.noseOf\(/.test(src) && /N2\.closingOf\(c\.state\.pos, c\.state\.vel, b\.state\.pos, b\.state\.vel\)/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
