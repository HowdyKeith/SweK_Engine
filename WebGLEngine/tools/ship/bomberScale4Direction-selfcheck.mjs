// WebGLEngine/tools/ship/bomberScale4Direction-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Direction.mjs (docs/BOMBER-SCALE4-DIRECTION.md). Run: node tools/ship/bomberScale4Direction-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   K1 STERN built head-on                                      -> 3 red (constants, the start frame, seed 15)
//   K2 the line-up arena ignores its kind (always head-on)      -> 3 red (the start frame, seed 15, the source row)
//   K3 STERN SHARP without the sharp gains                      -> 2 red (seed 15, the source row)
//   K4 the gunners' bar lowered to 6                            -> 2 red (constants, the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Direction.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132]];
ok("!! seeds 4201-4232, fresh in the bomber line; four arms and their kinds; the gunners' bar 12", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "stern", "beam", "stern-sharp"]) && J(T.KIND) === J({ base: "head-on", stern: "stern", beam: "beam", "stern-sharp": "stern" }) && T.JETS_BAR === 12 && path.basename(T.OUT) === "bomber-scale4-direction.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-DIRECTION.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 4201-4232/.test(note) && /at least 12 more than BASE's/.test(note) && /at least half of BASE's/.test(note));
// where each arm's fighters start, in the bomber's frame (ahead +, to the side), at scale 4
const frame = (a) => { const { arena } = T.armArena(15, a), b = arena.crafts[0], h = Math.atan2(b.state.vel[1], b.state.vel[0]), f = [Math.cos(h), Math.sin(h)];
    return arena.crafts.slice(1).map((c) => { const d = [c.state.pos[0] - b.state.pos[0], c.state.pos[1] - b.state.pos[1]]; return [Math.round(d[0] * f[0] + d[1] * f[1]), Math.round(Math.abs(-d[0] * f[1] + d[1] * f[0]))]; }); };
const fr = Object.fromEntries(T.ARMS.map((a) => [a, frame(a)]));
ok("!! BASE starts ahead, STERN and STERN SHARP behind within the track's width, BEAM out to the side", fr.base.every(([x]) => x > 1000) && fr.stern.every(([x, y]) => x < -500 && y < x * -0.5) && J(fr.stern) === J(fr["stern-sharp"]) &&
    fr.beam.every(([x, y]) => y > 1000 && y > Math.abs(x)), J(fr));
ok("!! the line-up arena's default kind is still head-on: BASE starts where the sharp round's BASE does (STERN SHARP's sharp gains are seen in seed 15's row and the source row)",
    J(frame("base")) === J((() => { const { arena } = SH.armArena(15, "base"), b = arena.crafts[0], h = Math.atan2(b.state.vel[1], b.state.vel[0]), f = [Math.cos(h), Math.sin(h)];
        return arena.crafts.slice(1).map((c) => { const d = [c.state.pos[0] - b.state.pos[0], c.state.pos[1] - b.state.pos[1]]; return [Math.round(d[0] * f[0] + d[1] * f[1]), Math.round(Math.abs(-d[0] * f[1] + d[1] * f[0]))]; }); })()));
const four = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])], plain = SH.flyArm(15, "base");
ok("!! BASE flies exactly as the sharp round's BASE", J([four[0].bomberStatus, four[0].roundsHit, four[0].fighters]) === J([plain.bomberStatus, plain.roundsHit, plain.fighters]));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): STERN shoots the bomber down on its first attack (68 rounds); BEAM loses all three jets without firing; STERN SHARP shoots it down and loses one jet",
    J(four.map(row)) === J([["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, [["airborne", [55]], ["airborne", [0]], ["airborne", [13]]]],
        ["airborne", 0, [["destroyed", [0]], ["destroyed", [0]], ["destroyed", [0]]]], ["destroyed", 60, [["destroyed", [8]], ["airborne", [8]], ["airborne", [47]]]]]), J(four.map(row)));
const fx = (fp, st, o = {}) => ({ id: 1, status: st, fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [1, 2, 3].map((id) => fx(spec[a].fp, i * 3 + id <= spec[a].lost ? "destroyed" : "airborne", { id })) })));
const sp = { base: { shot: 18, ram: 12, fp: 10, lost: 2 }, stern: { shot: 25, ram: 2, fp: 6, lost: 14 }, beam: { shot: 5, ram: 0, fp: 4, lost: 13 }, "stern-sharp": { shot: 20, ram: 9, fp: 5, lost: 9 } }, R = T.reading(plant(sp));
ok("the readings: the ram round's three; the first attack at half BASE's; the gunners at 12 more jets than BASE's (14 against 2 is; 13 and 9 against 2 are not)",
    R.stern.r1 === "IT TAKES OUT THE RAMS" && R.stern.r2 === "GUNFIRE STILL WINS" && R.stern.r4 === "THE FIRST PASS FIRES" && R.stern.r5 === "THE GUNNERS TAKE THE JETS" &&
    R.beam.r3 === "IT COSTS THE KILL" && R.beam.r4 === "NOT SHOWN" && R.beam.r5 === "NOT SHOWN" && R["stern-sharp"].r1 === "NOT SHOWN" && R["stern-sharp"].r4 === "THE FIRST PASS FIRES" && R["stern-sharp"].r5 === "NOT SHOWN" &&
    T.report(plant(sp)).stern.toGunners === 14, J([R.stern, R.beam, R["stern-sharp"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Direction.mjs"), "utf8")), lu = fs.readFileSync(path.join(HERE, "bomberReattackLineup.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the line-up arena builds from its kind, defaulting to head-on; STERN SHARP passes the sharp pilot; refuses to fly twice; this gate flies no seed of the round",
    /kind = "head-on"(, gunners = "regular")? \} = \{\}\)/.test(lu) && /BF\.build\(seed, kind, \{/.test(lu) && /\{ kind: KIND\[arm\], basePilot: SH\.sharpPilot \}/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
