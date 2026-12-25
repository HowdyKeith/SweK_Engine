// WebGLEngine/tools/ship/bomberSternFloor-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSternFloor.mjs (docs/BOMBER-STERN-FLOOR.md). Run: node tools/ship/bomberSternFloor-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   F1 the FLOOR arm's guide left as it is                     -> 1 red (seed 15)
//   F2 the clamp counted while the guide breaks off            -> 1 red (the clamp). FIRST 0 red: no break-off tick of seed 15 asked below the floor; the constructed
//                                                                 break-off and pursuit states were added (a first draft gave the jet a velocity against its attitude
//                                                                 and asked 1878 m; it now keeps the jet's own start state)
//   F3 reading 3's 4 more bombers lowered to 2                 -> 1 red (the readings)
//   F0 the check against c.last.fire alone (held dropped)      -> 1 red (the source row)
//   F4 jets lost counted as crashed ones only                  -> 1 red (seed 15). FIRST 0 red: the plants lose only crashed jets; seed 15's three destroyed jets are now pinned as lost
// definitionGates went red on this gate's first draft: `report` was exported and unnamed here (the lists show only their first six); the readings row now holds report against reading.
// Also: the first draft of the seed-15 row compared BASE's ticks with themselves; it now compares them, sorted, with the pitch round's tool on the same seed.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSternFloor.mjs";
import * as P from "./bomberSternPitch.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232]];
ok("!! seeds 6301-6332, fresh in the bomber line; scale 2, stern, regular gunners; BASE and FLOOR; the floor 250; near 300 m, far 450 m; the check 99%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.COND) === J({ kind: "stern", scale: 2, gunners: "regular" }) && J(T.ARMS) === J(["base", "floor"]) && T.FLOOR_M === 250 && T.NEAR_M === 300 && T.FAR_M === 450 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-stern-floor.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-STERN-FLOOR.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6301-6332/.test(note) && /`minAltitude` 250 instead of 500/.test(note) && /at least 4 more of its 32/.test(note) && /at least 5 more of its 96/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two), PB = P.flyArm(15, "stern-s2");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): BASE is the pitch round's own scale-2 fight tick for tick; the floor holds the ask on 58% of its ticks; FLOOR's guides ask 250 and its nose sits low (-0.0053) where BASE's sits high (+0.0195); 0 of 1 bombers down and all three jets lost in both",
    J(two[0].ticks.map((t) => [t.p, t.range, t.fire]).map(J).sort()) === J(PB.jets.flatMap((j) => j.ticks).map((t) => [t.p, t.range, t.fire]).map(J).sort()) && two[0].checked === PB.checked && two[0].agree === PB.agree &&
    J(two.map((f) => [f.bomberStatus, f.agree, f.checked, f.jets])) === J([["airborne", 714, 714, ["destroyed", "destroyed", "destroyed"]], ["airborne", 712, 712, ["destroyed", "destroyed", "destroyed"]]]) &&
    R15.per.base.floorShare === 0.5812 && R15.per.base.jetsLost === 3 && R15.per.floor.lostBy.destroyed === 3 && R15.per.floor.floorShare === 0 && R15.per.base.medSigned === 0.0195 && R15.per.floor.medSigned === -0.0053 && T.armArena(15, "floor").arena.crafts.slice(1).every((c) => c.guide.minAltitude === 250) &&
    T.armArena(15, "base").arena.crafts.slice(1).every((c) => c.guide.minAltitude === 500), J(R15.per));
{
    const { arena } = T.armArena(15, "base"), j = arena.crafts[1], bs = arena.crafts[0].state, v = j.state.vel, h = Math.hypot(v[0], v[1]), f = [v[0] / h, v[1] / h], me = { ...j.state, pos: [0, 0, 500] }, at = ([d, , z]) => ({ ...bs, pos: [f[0] * d, f[1] * d, z], vel: [f[0] * 40, f[1] * 40, 0] });
    const brk = D.pursuit(me, at([200, 0, 520]), j.spec, { ...j.guide, minAltitude: -Infinity }), far = D.pursuit(me, at([450, 0, 470]), j.spec, { ...j.guide, minAltitude: -Infinity });
    ok("the clamp: a jet (its own start state, moved to 500 m) 200 m behind and under the bomber, closing fast, breaks off downward (ask 410) and is NOT held by the floor; 450 m behind and 30 m above, pursuing, its ask is under 500 and IS held; FLOOR's 250 holds neither",
        brk.breaking === true && Math.round(brk.target.altitude) === 410 && !T.floorHolds(me, at([200, 0, 520]), j.spec, j.guide) && !far.breaking && far.target.altitude < 500 && T.floorHolds(me, at([450, 0, 470]), j.spec, j.guide) &&
        !T.floorHolds(me, at([450, 0, 470]), j.spec, { ...j.guide, minAltitude: 250 }), J([brk.target.altitude, far.target.altitude]));
}
const tk = (p, floor = false) => ({ p, range: 400, fire: false, floor }), F = (arm, down, jets, ticks, ag = 10) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : "airborne", agree: i ? 0 : ag, checked: i ? 0 : 10,
    jets: [0, 1, 2].map((k) => (3 * i + k < jets ? "crashed" : "airborne")), ticks: i ? [] : ticks }));
const Fy = [...F("base", 10, 20, [tk(0.02, true), tk(0.02, true), tk(0.01)]), ...F("floor", 14, 25, [tk(0.01), tk(0.005), tk(0)])], Ry = T.reading(Fy), Py = T.report(Fy);
const Rn = T.reading([...F("base", 10, 20, [tk(0.02, true), tk(0.02), tk(0.01)]), ...F("floor", 13, 24, [tk(0.02), tk(0.011), tk(0)])]);
const Rl = T.reading([...F("base", 10, 20, [tk(-0.02, true), tk(-0.02, true)]), ...F("floor", 10, 20, [tk(-0.04), tk(-0.04)])]), Rv = T.reading([...F("base", 10, 20, [tk(0.02, true)], 9), ...F("floor", 14, 25, [tk(0)])]);
ok("the readings: a clamp on two ticks of three, the nose halved, four more bombers and five more jets lost name all four (report's figures are reading's: 0.6667 clamped, 14 down, 25 lost); one tick of three, a nose at 0.55, three more and four more name none; a low BASE nose is never 'comes down'; 98% VOIDs every reading",
    Ry.r1 === "THE FLOOR HOLDS THE ASK" && Ry.r2 === "THE NOSE COMES DOWN" && Ry.r3 === "MORE BOMBERS GO DOWN" && Ry.r4 === "THE LOWER FLOOR COSTS JETS" && Ry.per.base.lostBy.crashed === 20 && J(Py) === J(Ry.per) && Py.base.floorShare === 0.6667 && Py.floor.shotDown === 14 && Py.floor.jetsLost === 25 &&
    Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && Rl.r2 === "NOT SHOWN" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSternFloor.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the pitch round's recorder, imported; the clamp from pursuit itself; the check against the arena's own decision; refuses to fly twice; this gate flies no seed of the round", /N1\.noseOf\(/.test(src) && /D\.pursuit\(me, foe, spec, \{ \.\.\.guide, minAltitude: -Infinity \}\)/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
