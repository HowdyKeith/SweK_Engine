// WebGLEngine/tools/ship/bomberBeamClosing-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamClosing.mjs (docs/BOMBER-BEAM-CLOSING.md). Run: node tools/ship/bomberBeamClosing-selfcheck.mjs (~3 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   L1 in range taken as 450 m                                 -> 2 red (the constants, seed 15)
//   L2 the line of sight reversed (bomber -> jet)              -> 2 red (the split, seed 15)
//   L3 the floor tolerance widened to 100 m/s                  -> 2 red (the constants, the readings)
//   L4 reading 2's 0.3 rad raised to 0.6                       -> 1 red (the readings)
//   L5 the split check dropped (every tick agrees)             -> 1 red (the source row). FIRST 0 red: real ticks never fail the split; the condition is now held in the source
// Two plants were wrong on the first draft and fixed before sabotage: an angle exactly half the other (the reading rightly shows), and a VOID plant that gave its agreement to all 32 fights.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamClosing.mjs";
import * as N2 from "./bomberScale4Nose2.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732]];
ok("!! seeds 6801-6832, fresh in the bomber line; beam at scales 2 and 3; the jet default; inside 650 m; the split to 1e-6 m/s, the floor to 0.01 m/s; the check 99%",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.CONDS) === J({ "beam-s2": { kind: "beam", scale: 2 }, "beam-s3": { kind: "beam", scale: 3 } }) &&
    J(T.ARMS) === J(["beam-s2", "beam-s3"]) && T.JET === "pitch-level-floor" && T.RANGE_M === 650 && T.SPLIT_TOL === 1e-6 && T.FLOOR_TOL === 0.01 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-beam-closing.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-CLOSING.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 6801-6832/.test(note) && /at least 15 m\/s/.test(note) && /at most 0\.3 rad, and at most half/.test(note) && /at least 80% of BEAM-S2's/.test(note) && /at least three times as large for the jet/.test(note) && /to within 1e-6 m\/s/.test(note));
{
    const behind = T.splitOf([-500, 0, 0], [110, 0, 0], [0, 0, 0], [43, 0, 0]), across = T.splitOf([0, -500, 0], [110, 0, 0], [0, 0, 0], [43, 0, 0]), hc = N2.closingOf([0, -500, 0], [110, 0, 0], [0, 0, 0], [43, 0, 0]);
    ok("the split: 110 m/s straight up the tail of a 43 m/s bomber closes at 67 (along 110 and 43, angle 0); flying across the line of sight it is along 0, angle pi/2, and closingOf agrees in both",
        Math.abs(behind.closing - 67) < 1e-12 && behind.jetAlong === 110 && behind.foeAlong === 43 && behind.angle === 0 && behind.speed === 110 && Math.abs(across.jetAlong) < 1e-12 && Math.abs(across.angle - Math.PI / 2) < 1e-12 &&
        Math.abs(N2.closingOf([-500, 0, 0], [110, 0, 0], [0, 0, 0], [43, 0, 0]) - behind.closing) < 1e-12 && Math.abs(hc - across.closing) < 1e-12, J([behind, across]));
}
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the split agrees on every tick; at scale 2 the asked airspeed is the 110 m/s floor on every in-range tick, the jet flies 0.225 rad off the line of sight against 1.019 at scale 3, along it at 109.6 m/s against 62.9 while the bomber's part is 31.9 against 32.3, closing 66.7 against 13.6",
    J(two.map((f) => [f.arm, f.floor, f.bomberStatus, f.agree, f.checked, f.jets.join("/")])) === J([["beam-s2", 110, "airborne", 1856, 1856, "destroyed/destroyed/destroyed"], ["beam-s3", 110, "destroyed", 1498, 1498, "destroyed/destroyed/airborne"]]) &&
    J(R15.per["beam-s2"]) === J({ fights: 1, shotDown: 0, agree: 1856, checked: 1856, ticks: 1856, medSpeed: 112.454, medAsked: 110, medOver: 2.454, floorShare: 1, medAngle: 0.225, medJetAlong: 109.572, medFoeAlong: 31.938, medClosing: 66.746 }) &&
    R15.per["beam-s3"].medAngle === 1.019 && R15.per["beam-s3"].medClosing === 13.595 && !R15.valid, J(R15.per));
// planted fights: 32 per arm, ticks [speed, asked, angle, jetAlong, foeAlong]
const mk = (arm, ticks, n = 32, ag = null) => Array.from({ length: n }, (_, i) => { const ts = i ? [] : ticks.map(([speed, asked, angle, jetAlong, foeAlong]) => ({ speed, asked, angle, jetAlong, foeAlong, closing: jetAlong - foeAlong }));
    return { seed: i, arm, floor: 110, bomberStatus: "airborne", agree: i ? 0 : (ag ?? ts.length), checked: ts.length, jets: ["airborne"], ticks: ts }; });
const S3 = [[115, 110, 1.0, 60, 32], [116, 110, 1.1, 62, 33], [117, 120, 0.9, 64, 33]];
const Ry = T.reading([...mk("beam-s2", [[130, 110, 0.2, 109, 31], [128, 110, 0.25, 108, 32], [127, 110, 0.3, 107, 31]]), ...mk("beam-s3", S3)]);
const Rn = T.reading([...mk("beam-s2", [[120, 110, 0.35, 90, 20], [121, 115, 0.4, 92, 22], [122, 130, 0.45, 94, 24]]), ...mk("beam-s3", S3)]);
const Rh = T.reading([...mk("beam-s2", [[112, 110, 0.2, 100, 31], [112, 110, 0.25, 101, 31], [112, 110, 0.3, 102, 31]]), ...mk("beam-s3", [[115, 110, 0.45, 60, 32], [116, 110, 0.48, 62, 33], [117, 110, 0.55, 64, 33]])]);
const Rv = T.reading([...mk("beam-s2", [[130, 110, 0.2, 109, 31], [128, 110, 0.25, 108, 32], [127, 110, 0.3, 107, 31]], 32, 2), ...mk("beam-s3", S3)]);
ok("the readings: 18 m/s over the ask, 0.25 rad against 1.0, the floor on every tick and a gap of 46 m/s in the jet's part against 1 in the bomber's name all four; 10 m/s over, 0.4 rad, the floor on one tick in three and a gap of 30 against 11 name none; 0.25 against 0.48 is straight but not half (so not shown), 2 m/s over is not faster; 2 ticks of 3 split VOIDs",
    Ry.r1 === "THEY FLY FASTER THAN ASKED" && Ry.r2 === "THEY FLY STRAIGHT AT IT" && Ry.r3 === "THE SPEED FLOOR IS ALL IT ASKS" && Ry.r4 === "IT IS THE JET'S LINE, NOT THE BOMBER'S" && J(T.report([...mk("beam-s2", [[130, 110, 0.2, 109, 31]]), ...mk("beam-s3", S3)])["beam-s2"].floorShare) === "1" &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Rn.per["beam-s2"].floorShare === 0.333 && Rh.r2 === "NOT SHOWN" && Rh.r1 === "NOT SHOWN" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry.r1, Ry.r2, Ry.r3, Ry.r4, Rn.per["beam-s2"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamClosing.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the asked airspeed is the arena's own, read after the step; a tick agrees only when the split is within tolerance (on real ticks the split and closingOf are the same arithmetic, so the check is held here); the floor is the jet's guide's; closingOf imported; refuses to fly twice; this gate flies no seed of the round", /t\.asked = c\.last && c\.last\.target \? r3\(c\.last\.target\.airspeed\) : null/.test(src) &&
    src.indexOf("A.stepArena(arena);") < src.indexOf("t.asked = c.last") && /floor = jets\[0\]\.guide\.speedLimits\[0\]/.test(src) && /N2\.closingOf\(/.test(src) && /if \(Math\.abs\(s\.closing - closing\) <= SPLIT_TOL\) agree\+\+;/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
