// WebGLEngine/tools/ship/bomberScale4PitchGain-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4PitchGain.mjs (docs/BOMBER-SCALE4-PITCHGAIN.md). Run: node tools/ship/bomberScale4PitchGain-selfcheck.mjs (~7 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 PITCH flown with the height gain                         -> 2 red (constants, seed 15)
//   G2 the single-gain arms flown astern (the stern kind)       -> 3 red (the head-on start, seed 15, the source row)
//   G3 the single-gain pilot never put on the fighters          -> 2 red (seed 15, the source row)
//   G4 reading 4's "three times SHARP's" made "once"            -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4PitchGain.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632]];
ok("!! seeds 4701-4732, fresh in the bomber line; four arms; PITCH and ALT take the stern-swing round's single gains", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4701 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "pitch", "alt"]) && J(T.GAIN_OF) === J({ pitch: "stern-pitch", alt: "stern-alt" }) && path.basename(T.OUT) === "bomber-scale4-pitchgain.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-PITCHGAIN.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4701-4732/.test(note) && /\*\*PITCH:\*\* kAltVs 0\.25, kVsPitch \*\*0\.36\*\*/.test(note) && /\*\*ALT:\*\* kAltVs \*\*1\.0\*\*, kVsPitch 0\.12/.test(note));
const four = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])], plain = ["base", "sharp"].map((a) => SH.flyArm(15, a));
ok("!! BASE and SHARP are the sharp round's own on seed 15", four.slice(0, 2).every((f, i) => J(row(f)) === J(row(plain[i]))));
const fr = (a) => { const { arena } = T.armArena(15, a), b = arena.crafts[0], h = Math.atan2(b.state.vel[1], b.state.vel[0]); return arena.crafts.slice(1).every((c) => (c.state.pos[0] - b.state.pos[0]) * Math.cos(h) + (c.state.pos[1] - b.state.pos[1]) * Math.sin(h) > 1000); };
ok("!! PITCH and ALT start head-on (every fighter ahead of the bomber)", fr("pitch") && fr("alt"));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): PITCH shoots the bomber down on its first pass (71 rounds, no ram); ALT fires 2 rounds and leaves it flying",
    J(four.map(row)) === J([["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]],
        ["destroyed", 61, [["airborne", [24]], ["airborne", [25]], ["airborne", [22]]]], ["airborne", 2, [["airborne", [0, 0]], ["airborne", [2, 0]], ["airborne", [0, 0]]]]]), J(four.map(row)));
const fx = (fp, o = {}) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx(spec[a].fp, { id })) })));
const sp = { base: { shot: 18, ram: 12, fp: 10 }, sharp: { shot: 22, ram: 1, fp: 2 }, pitch: { shot: 24, ram: 4, fp: 7 }, alt: { shot: 22, ram: 1, fp: 5 } }, R = T.reading(plant(sp));
ok("the readings: the ram round's three against BASE and the first pass at half BASE's and three times SHARP's (ALT at half BASE's but 2.5 times SHARP's does not)",
    R.pitch.r1 === "IT TAKES OUT THE RAMS" && R.pitch.r2 === "GUNFIRE STILL WINS" && R.pitch.r3 === "NOT SHOWN" && R.pitch.r4 === "THE FIRST PASS FIRES AGAIN" && R.alt.r4 === "NOT SHOWN" && R.alt.r3 === "IT COSTS THE KILL" &&
    T.report(plant(sp)).pitch.firstPassFired === 672, J([R.pitch, R.alt]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4PitchGain.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the single-gain pilot is the stern-swing round's, on the head-on line-up arena; the ram round's reading; refuses to fly twice; this gate flies no seed of the round",
    /\{ basePilot: SW\.pilotOf\(SW\.GAINS\[GAIN_OF\[arm\]\]\) \}/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
