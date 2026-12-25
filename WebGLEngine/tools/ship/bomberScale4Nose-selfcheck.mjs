// WebGLEngine/tools/ship/bomberScale4Nose-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Nose.mjs (docs/BOMBER-SCALE4-NOSE.md). Run: node tools/ship/bomberScale4Nose-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   N1 pitch and yaw exchanged in noseOf                              -> 2 red (the pitch-and-turn row, seed 15)
//   N2 the range read off the default guide (450 m), not the craft's  -> 2 red (seed 15, the source row)
//   N3 every attack recorded, not only the first                      -> 2 red (seed 15, the source row)
//   N4 reading 2's "twice" made "once"                                -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Nose.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432]];
ok("!! seeds 3501-3532, fresh in the bomber line; arms BASE and SHARP; the sharp round's arenas", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3501 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "sharp"]) && /SH\.armArena\(seed, arm\)/.test(fs.readFileSync(path.join(HERE, "bomberScale4Nose.mjs"), "utf8")));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-NOSE.md"), "utf8");
ok("the registration says the same, and its correction (650 m) stands before the registered text", /Fresh seeds 3501-3532/.test(note) && note.indexOf("**CORRECTION, 2026-12-21") > 0 && note.indexOf("**CORRECTION, 2026-12-21") < note.indexOf("**THE READINGS") && /\*\*650 m\*\*/.test(note));
// the recorder against the trigger itself, on a jet of the round's own class
const { arena } = SH.armArena(15, "base"), jet = arena.crafts[1];
ok("!! the jet's own trigger range is 650 m (the correction), tolerance 1", jet.guide.maxRange === 650 && jet.guide.fireTolerance === 1 && D.GUIDE.maxRange === 450);
const foe = { pos: [400, 0, 1000], vel: [0, 0, 0] }, parts = [{ center: [400, 0, 1000], radius: 3 }], st = (o) => F.createState({ pos: [0, 0, 1000], speed: 170, ...o });
const n0 = T.noseOf(st({}), foe, parts, jet.gun, jet.spec, jet.guide), up = T.noseOf(st({ pitch: 0.02 }), foe, parts, jet.gun, jet.spec, jet.guide), side = T.noseOf({ ...st({ heading: 0.02 }), vel: [170, 0, 0] }, foe, parts, jet.gun, jet.spec, jet.guide);
ok("!! pitch the nose up 0.02 rad: the pitch error rises 0.02 and the yaw holds; turn the body 0.02 (its velocity held, since the rounds inherit it): the yaw error falls 0.02 and the pitch holds", Math.abs(up.pitchErr - n0.pitchErr - 0.02) < 1e-3 && Math.abs(up.yawErr - n0.yawErr) < 1e-4 &&
    Math.abs(side.yawErr - n0.yawErr + 0.02) < 1e-3 && Math.abs(side.pitchErr - n0.pitchErr) < 1e-4, J([n0, up, side]));
const agree = [st({}), st({ pitch: 0.02 }), st({ pitch: 0.003 }), st({ heading: 0.005 })].every((s) => { const fc = D.fireControlParts(s, foe, parts, jet.gun, jet.spec, jet.guide), n = T.noseOf(s, foe, parts, jet.gun, jet.spec, jet.guide);
    return n.fire === fc.fire && Math.abs(n.rel - fc.miss / 3) < 1e-9; });
const far = T.noseOf(st({}), { ...foe, pos: [700, 0, 1000] }, [{ center: [700, 0, 1000], radius: 3 }], jet.gun, jet.spec, jet.guide), near = T.noseOf(st({}), { ...foe, pos: [600, 0, 1000] }, [{ center: [600, 0, 1000], radius: 3 }], jet.gun, jet.spec, jet.guide);
ok("!! the recorder fires exactly when the trigger does, on the same relative miss; nothing beyond 650 m, something at 600 m; nothing without rounds", agree && far === null && near !== null && T.noseOf(st({}), foe, parts, { ...jet.gun, ammo: 0 }, jet.spec, jet.guide) === null);
const two = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.jets.map((j) => [j.ticks, j.trig, j.fired0, j.minRel, j.minPitch, j.minYaw, j.minRange])];
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(two.map(row)) === J([["collided", [[129, 18, 9, 0.6665, -0.0057, 0.0076, 298], [102, 0, 0, 1.3819, 0.0119, 0.0003, 385], [97, 55, 27, 0.0832, 0, 0.0007, 507]]],
    ["destroyed", [[197, 2, 1, 0.581, 0.0078, -0.0009, 277], [201, 5, 2, 0.171, -0.0027, 0.0005, 237], [197, 36, 16, 0.0577, 0.0004, 0, 561]]]]), J(two.map(row)));
const jt = (abs, yaw, trig = 1, fired0 = 1, inRange = true) => ({ inRange, ticks: 1, trig, fired0, minRel: 1, minRange: 300, absPitch: [abs], absYaw: [yaw], pitch: [abs] });
const fz = (b, s) => [...Array.from({ length: 4 }, () => ({ arm: "base", jets: [b] })), ...Array.from({ length: 4 }, () => ({ arm: "sharp", jets: [s] }))];
const R2 = T.reading(fz(jt(0.01, 0.01), jt(0.03, 0.01))), R3 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.03))), R1 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.01, 0, 0, false)));
const Rv = T.reading([...fz(jt(0.01, 0.01), jt(0.03, 0.01)).slice(0, 4), ...Array.from({ length: 4 }, () => ({ arm: "sharp", jets: [jt(0.03, 0.01, 1, 0)] }))]), Rn = T.reading(fz(jt(0.01, 0.01), jt(0.019, 0.01)));
ok("the readings as registered: pitch at twice both, yaw at twice both, range at under half; 1.9x is NOT SHOWN; a recorder that disagrees VOIDs every reading",
    R2.r2 === "THE NOSE IS OFF IN PITCH" && R2.r3 === "NOT SHOWN" && R3.r3 === "THE NOSE IS OFF SIDEWAYS" && R3.r2 === "NOT SHOWN" && R1.r1 === "IT NEVER GETS IN RANGE" && R2.r1 === "NOT SHOWN" &&
    Rn.r2 === "NOT SHOWN" && Rv.valid === false && Rv.r1 === "VOID" && Rv.r2 === "VOID" && Rv.r3 === "VOID" && T.report(fz(jt(0.01, 0.01), jt(0.03, 0.01))).sharp.medAbsPitch === 0.03 &&
    path.basename(T.OUT) === "bomber-scale4-nose.json", J([R2, R3, R1.r1, Rn.r2, Rv.r2]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Nose.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("only the first attack in attack mode; the craft's own guide; refuses to fly twice; this gate flies no seed of the round",
    /c\.extra\(\)\.attacks !== 1 \|\| c\.reattackMode\(\) !== "attack"/.test(src) && /c\.gun, c\.spec, c\.guide\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
