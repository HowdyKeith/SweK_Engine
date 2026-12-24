// WebGLEngine/tools/ship/bomberScale4Sharp-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Sharp.mjs (docs/BOMBER-SCALE4-SHARP.md). Run: node tools/ship/bomberScale4Sharp-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   X1 the sharp gains left at the fighting kAltVs 0.25            -> 3 red (the gains row, the bare step, seed 15)
//   X2 the base pilot never replaced in the line-up arena          -> 1 red (seed 15)
//   X3 SHARP UNDER flown over (+25 m)                              -> 2 red (seed 15, the UNDER-pass source row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Sharp.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332]];
ok("!! seeds 3401-3432, fresh in the bomber line; scale 4; three arms; the sharp gains are the fighting gains with kAltVs 1.0 and kVsPitch 0.36 and nothing else", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3401 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && T.SCALE === 4 && J(T.ARMS) === J(["base", "sharp", "sharp-under"]) &&
    J(T.SHARP_GAINS) === J({ ...AF.AUTOPILOT_JET_FIGHT, kAltVs: 1.0, kVsPitch: 0.36 }) && AF.AUTOPILOT_JET_FIGHT.kAltVs === 0.25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-SHARP.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3401-3432/.test(note) && /\*\*kAltVs 1\.0\*\* and \*\*kVsPitch 0\.36\*\*/.test(note) && /\+25 m step, at 1\.7 s/.test(note));
// the step the registration records, re-measured: +25 m at 170 m/s and 1,000 m, 1.7 s
const m = AF.jetModel(), tr = F.trim(m, 170, { altitude: 1000 });
const step = (pilot) => { let s = F.createState({ pos: [0, 0, 1000], speed: 170, pitch: tr.pitchAttitude, mass: m.mass, inertia: m.inertia });
    for (let i = 0; i < 60; i++) s = F.stepFlight(m, s, pilot(s, { altitude: 1000, heading: 0, airspeed: 170 }, [0, 0, 0]), A.DT).state; const z0 = s.pos[2];
    for (let t = 0; t < 1.7 - 1e-9; t += A.DT) s = F.stepFlight(m, s, pilot(s, { altitude: 1025, heading: 0, airspeed: 170 }, [0, 0, 0]), A.DT).state; return Math.round((s.pos[2] - z0) * 10) / 10; };
ok("!! the bare step the registration records: +25 m asked gains 5.0 m in 1.7 s with the fighting pilot and 16.5 m with the sharp one", step(AF.jetFightPilot) === 5 && step(T.sharpPilot) === 16.5, J([step(AF.jetFightPilot), step(T.sharpPilot)]));
const three = T.ARMS.map((a) => T.flyArm(15, a)), fp = (f) => f.fighters.map((x) => [x.status, x.extra.firedPerAttack]);
ok("!! seed 15 as flown when this gate was written (seen early, said in the RESULT): BASE rams; SHARP shoots the bomber down (60 hits); SHARP UNDER does not ram, the bomber survives (49 hits)",
    three[0].bomberStatus === "collided" && three[0].roundsHit === 36 && three[1].bomberStatus === "destroyed" && J(fp(three[1])) === J([["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]) &&
    three[2].bomberStatus === "airborne" && three[2].roundsHit === 49 && J(fp(three[2])) === J([["airborne", [0, 12]], ["airborne", [0, 22]], ["airborne", [11, 4]]]), J(three.map((f) => [f.bomberStatus, f.roundsHit, fp(f)])));
const fx = (o) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx({ id })) })));
const R = T.reading(plant({ base: { shot: 18, ram: 13 }, sharp: { shot: 24, ram: 7 }, "sharp-under": { shot: 10, ram: 8 } }));
ok("the readings are the scale-4 ram round's, against BASE", R.sharp.r1 === "IT TAKES OUT THE RAMS" && R.sharp.r2 === "GUNFIRE STILL WINS" && R["sharp-under"].r3 === "IT COSTS THE KILL" && R["sharp-under"].r1 === "NOT SHOWN" &&
    T.report(plant({ base: { shot: 18, ram: 13 }, sharp: { shot: 24, ram: 7 }, "sharp-under": { shot: 10, ram: 8 } })).sharp.shotDown === 24, J([R.sharp, R["sharp-under"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Sharp.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("SHARP UNDER is the vertical round's own UNDER pass, imported; the ram round's report and reading; refuses to fly twice; this gate flies no seed of the round",
    /SV\.verticalPilot\(p, b, c, -SV\.CLEARANCE\)/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
