// WebGLEngine/tools/ship/bomberBeamSpheres-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamSpheres.mjs (docs/BOMBER-BEAM-SPHERES.md) and for the option it uses: createBomber's radiusScale (physics/mechanics/bomber.mjs), passed by brain/bomberFight.mjs build as
// bomberRadiusScale. Run: node tools/ship/bomberBeamSpheres-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   R1 createBomber ignoring radiusScale                       -> 2 red (the option, seed 15)
//   R2 radiusScale moving the centres as well                  -> 1 red (the option)
//   R3 the trainer arms flown as jets                          -> 1 red (seed 15)
//   R4 reading 2's tolerance of 4 bombers widened to 40        -> 1 red (the readings)
//   R5 reading 3 counting the stern alone                      -> 1 red (the readings)
// With the option unset, the bomber, gun-seat, fight, page and earlier round gates stay green.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamSpheres.mjs";
import * as TR from "./bomberBeamTrigger.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332]];
ok("!! seeds 7401-7432, fresh in the bomber line; eleven arms (jets from the beam, behind and head-on x BASE, RADII, PARTS; trainers from the beam x BASE, RADII); radii x 1.5; unflyable from 4 fallen; the jet default",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && T.RADIUS === 1.5 && J(T.KINDS) === J(["beam", "stern", "head-on"]) &&
    J(T.ARMS) === J(["beam-base", "beam-radii", "beam-parts", "stern-base", "stern-radii", "stern-parts", "head-on-base", "head-on-radii", "head-on-parts", "trainer-base", "trainer-radii"]) &&
    T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return S.cls === (a.startsWith("trainer") ? "trainer" : "jet") && S.radius === (a.endsWith("radii") ? 1.5 : null) && S.parts === (a.endsWith("parts") ? 3 : null); }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && path.basename(T.OUT) === "bomber-beam-spheres.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-SPHERES.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7401-7432/.test(note) && /`bomberRadiusScale` 1\.5/.test(note) && /RADII downs at least 8 more of its 32 bombers than BASE/.test(note) && /RADII downs within 4 of PARTS/.test(note) && /RADII downs at least 4 more bombers than BASE/.test(note) && /TRAINER-RADII downs at least 4 more/.test(note));
{
    const s2 = BM.createBomber({ scale: 2 }), r = BM.createBomber({ scale: 2, radiusScale: 1.5 }), n = BM.createBomber({ scale: 2, radiusScale: null });
    const fp = (o) => { const b = BF.build(9, "beam", { fighterClass: "jet", scale: 2, seconds: 60, ...o }); A.runArena(b.arena); return J(BF.tally(b.arena)); };
    ok("!! THE RADIUS OPTION: null gives the bomber as it was, and the fight to the bit; 1.5 multiplies every radius by 1.5 and moves no centre, no seat and nothing else; build passes it",
        J(n.parts) === J(s2.parts) && fp({}) === fp({ bomberRadiusScale: null }) && r.parts.every((p, i) => Math.abs(p.radius - 1.5 * s2.parts[i].radius) < 1e-12 && J(p.center) === J(s2.parts[i].center) && p.hp === s2.parts[i].hp && p.name === s2.parts[i].name) &&
        J(r.seats.map((s) => s.mount)) === J(s2.seats.map((s) => s.mount)) && J(r.spec) === J(s2.spec) && BF.build(9, "beam", { fighterClass: "jet", scale: 2, bomberRadiusScale: 1.5 }).arena.crafts[0].bomber.parts.every((p, i) => p.radius === r.parts[i].radius));
}
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), tb = TR.flyArm(15, "beam-base"), tr = (() => { const b = BF.build(15, "beam", { fighterClass: "trainer", scale: 2, gunners: "regular" }); A.runArena(b.arena); return [b.arena.crafts[0].status, b.arena.crafts.slice(1).map((c) => c.status)]; })();
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the jets' beam BASE ends as the trigger round's default beam BASE, the trainers' as the plain trainer fight; RADII and PARTS down every jet bomber with no jet lost; the trainers' beam is unchanged",
    J([all[0].bomberStatus, all[0].fighters]) === J([tb.bomberStatus, tb.jets]) && J([all[9].bomberStatus, all[9].fighters]) === J(tr) &&
    J(all.map((f) => [f.arm, f.bomberStatus, f.fighters.join("/"), f.r0, f.seconds])) === J([["beam-base", "airborne", "destroyed/destroyed/destroyed", 0.985, 300], ["beam-radii", "destroyed", "airborne/airborne/airborne", 1.477, 300], ["beam-parts", "destroyed", "airborne/airborne/airborne", 1.477, 300],
        ["stern-base", "airborne", "destroyed/destroyed/destroyed", 0.985, 300], ["stern-radii", "destroyed", "airborne/airborne/airborne", 1.477, 300], ["stern-parts", "destroyed", "airborne/airborne/airborne", 1.477, 300],
        ["head-on-base", "destroyed", "airborne/destroyed/airborne", 0.985, 300], ["head-on-radii", "destroyed", "airborne/airborne/airborne", 1.477, 300], ["head-on-parts", "destroyed", "airborne/airborne/airborne", 1.477, 300],
        ["trainer-base", "airborne", "destroyed/destroyed/destroyed", 0.985, 90], ["trainer-radii", "airborne", "destroyed/destroyed/destroyed", 1.477, 90]]) && J(R15.unflyable) === "[]" && !R15.valid, J(all.map((f) => f.bomberStatus)));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", fighters: ["airborne"], r0: 1, seconds: 1 }));
const D0 = { "beam-base": 1, "beam-radii": 9, "beam-parts": 13, "stern-base": 28, "stern-radii": 30, "stern-parts": 30, "head-on-base": 24, "head-on-radii": 26, "head-on-parts": 27, "trainer-base": 2, "trainer-radii": 6 };
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], o.fell && o.fell[a] ? { fell: o.fell[a] } : {}));
const Ry = T.reading(W()), Rn = T.reading(W({ "beam-radii": 8, "beam-parts": 13, "stern-radii": 29, "head-on-radii": 26, "trainer-radii": 5 })), Rp = T.reading(W({ "beam-parts": 8 }));
const Ru = T.reading(W({ fell: { "trainer-radii": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "trainer-base" && f.seed === 31)));
ok("the readings: the beam +8 with PARTS 4 ahead (PARTS +12), the other starts +4, trainers +4 name all four; the beam +7, PARTS 5 ahead, the other starts +3 and trainers +3 name none; PARTS only +7 is not 'the radii are enough'; a fallen trainer arm VOIDs reading 4 only; 31 trainer fights VOID everything",
    Ry.r1 === "BIGGER SPHERES WIN THE BEAM" && Ry.r2 === "THE RADII ARE ENOUGH" && Ry.r3 === "THE OTHER STARTS GET EASIER TOO" && Ry.r4 === "TRAINERS GAIN TOO" && T.report(W())["beam-parts"].shotDown === 13 &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Rp.r2 === "NOT SHOWN" && Ru.r4 === "VOID (UNFLYABLE)" && Ru.r1 === "BIGGER SPHERES WIN THE BEAM" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, Rp, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamSpheres.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the arms pass only the bomber options; refuses to fly twice; this gate flies no seed of the round", /const opts = \{ scale: 2, gunners: "regular", bomberRadiusScale: S\.radius, bomberPartsScale: S\.parts \}/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
