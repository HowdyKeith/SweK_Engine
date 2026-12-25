// WebGLEngine/tools/ship/bomberBeamSplit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamSplit.mjs (docs/BOMBER-BEAM-SPLIT.md) and for the build options it uses, bomberSpeed and bomberAltitude in brain/bomberFight.mjs. Run: node tools/ship/bomberBeamSplit-selfcheck.mjs
// (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 build ignoring bomberSpeed                              -> 3 red (the build options, seed 15, the source row)
//   P2 the SPEED arm left at scale 2's own speed               -> 2 red (the constants, seed 15)
//   P3 reading 1's 8 more bombers lowered to 4                 -> 1 red (the readings)
//   P4 reading 4 asking no arm to have won                     -> 1 red (the readings)
//   P5 the 32-fights-per-arm rule dropped                      -> 2 red (seed 15, the readings)
// 2026-12-22 (docs/BOMBER-BEAM-SIZE.md): the source row now allows build's later layout options after bomberAltitude in the createBomber call.
// The first draft's "none" plant gave REF +15, which counts as a winner for reading 4; it now gives +7. With the options unset, 8 gates that build bomber fights (bomberPage in the page included) stay green.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamSplit.mjs";
import * as BC from "./bomberBeamClosing.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932]];
const s2 = BM.createBomber({ scale: 2 }), s3 = BM.createBomber({ scale: 3 });
ok("!! seeds 7001-7032, fresh in the bomber line; BASE scale 2, SPEED scale 2 at scale 3's cruise, SIZE scale 3 at scale 2's cruise and height, REF scale 3; the jet default; inside 650 m",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "speed", "size", "ref"]) &&
    J(T.ARM_SPECS) === J({ base: { scale: 2, speed: null, altitude: null }, speed: { scale: 2, speed: s3.cruiseSpeed, altitude: null }, size: { scale: 3, speed: s2.cruiseSpeed, altitude: 500 }, ref: { scale: 3, speed: null, altitude: null } }) &&
    Math.abs(s3.cruiseSpeed - 53.0) < 0.01 && Math.abs(s2.cruiseSpeed - 43.275) < 0.001 && s2.altitude === 500 && s3.altitude === 750 && T.JET === "pitch-level-floor" && T.RANGE_M === 650 && path.basename(T.OUT) === "bomber-beam-split.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-SPLIT.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same, and the note added before the round says what seed 15 showed", /Fresh seeds 7001-7032/.test(note) && /at least 8 more of its 32 bombers than BASE/.test(note) && /at least 16 more/.test(note) && /at least twice BASE's/.test(note) &&
    /NOTE ADDED 2026-12-22, before any fight of the round/.test(note) && /SIZE's bomber touched down on its own/.test(note));
{
    const fp = (b) => { A.runArena(b.arena); return J(BF.tally(b.arena)); }, plain = BF.build(9, "beam", { fighterClass: "jet", scale: 2, seconds: 60 }), nul = BF.build(9, "beam", { fighterClass: "jet", scale: 2, seconds: 60, bomberSpeed: null, bomberAltitude: null });
    const fast = BF.build(9, "beam", { fighterClass: "jet", scale: 2, bomberSpeed: 53 }).arena.crafts[0], hi = BF.build(9, "beam", { fighterClass: "jet", scale: 2, bomberAltitude: 900 });
    ok("!! THE BUILD OPTIONS: unset or null, the fight is the fight to the bit; bomberSpeed sets the bomber's cruise; bomberAltitude sets its height and the fighters start at it; the default exports are unchanged",
        fp(plain) === fp(nul) && fast.bomber.cruiseSpeed === 53 && fast.bomber.altitude === 500 && hi.arena.crafts[0].bomber.altitude === 900 && Math.abs(hi.arena.crafts[0].state.pos[2] - 900) < 1e-9 &&
        hi.arena.crafts.slice(1).every((c) => Math.abs(c.state.pos[2] - 900) <= 60 * 3.1 + 1e-9) && BF.DEFAULT_JET === "pitch-level-floor");
}
const four = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(four), bc = BC.flyArm(15, "beam-s2"), bcRef = BC.flyArm(15, "beam-s3");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the note and the RESULT): BASE is the closing round's scale-2 fight and REF its scale-3 one (same ends, same in-range ticks); SPEED closes at 12.85 m/s at 1.015 rad against BASE's 66.7 at 0.225; SIZE's bomber touches down",
    J(four.map((f) => [f.arm, f.bomber, f.bomberStatus, f.jets.join("/"), f.closing.length])) === J([["base", { scale: 2, cruise: 43.275, altitude: 500 }, "airborne", "destroyed/destroyed/destroyed", 1856], ["speed", { scale: 2, cruise: 53.001, altitude: 500 }, "airborne", "destroyed/destroyed/destroyed", 2080],
        ["size", { scale: 3, cruise: 43.275, altitude: 500 }, "touchdown", "destroyed/airborne/airborne", 1248], ["ref", { scale: 3, cruise: 53.001, altitude: 750 }, "destroyed", "destroyed/destroyed/airborne", 1498]]) &&
    four[0].bomberStatus === bc.bomberStatus && J(four[0].jets) === J(bc.jets) && four[0].closing.length === bc.checked && four[3].bomberStatus === bcRef.bomberStatus && J(four[3].jets) === J(bcRef.jets) && four[3].closing.length === bcRef.checked &&
    R15.per.speed.medClosing === 12.85 && R15.per.base.medClosing === 66.7 && R15.per.base.medAngle === 0.225 && J(R15.per.size.bomberEnds) === J({ touchdown: 1 }) && !R15.valid, J(R15.per));
// planted fights: 32 per arm, `down` destroyed (then `td` touchdowns), and the arm's angles
const mk = (arm, down, angle, { td = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomber: {}, bomberStatus: i < down ? "destroyed" : i < down + td ? "touchdown" : "airborne", jets: ["airborne"], closing: i ? [] : [10], angle: i ? [] : angle }));
const W = (sp, sz, rf, o = {}) => [...mk("base", 2, [0.3]), ...mk("speed", sp, o.sa ?? [0.7]), ...mk("size", sz, o.za ?? [0.7], { td: o.ztd ?? 0 }), ...mk("ref", rf, o.ra ?? [1.0])];
const Ry = T.reading(W(10, 10, 30)), Rn = T.reading(W(9, 9, 9)), Rl = T.reading(W(10, 2, 30, { sa: [0.5] })), Rt = T.reading(W(2, 2, 30, { ztd: 20 })), Rv = T.reading(W(10, 10, 30).filter((f) => !(f.arm === "ref" && f.seed === 31)));
ok("the readings: +8, +8 and +28 with every winner's angle at least twice BASE's name all four; +7, +7 and +7 name none of 1-3, and reading 4 is shown with no winner to compare; a winner at 0.5 rad against 0.3 is not the wider line; touchdowns are not bombers down (and are reported); 31 REF fights VOID",
    Ry.r1 === "THE BOMBER'S SPEED WINS THE BEAM" && Ry.r2 === "THE BOMBER'S SIZE WINS THE BEAM" && Ry.r3 === "SCALE 3 STILL WINS" && Ry.r4 === "THE WIDER LINE GOES WITH THE WIN" && J(Ry.winners) === J(["speed", "size", "ref"]) &&
    [Rn.r1, Rn.r2, Rn.r3].every((x) => x === "NOT SHOWN") && Rn.r4 === "THE WIDER LINE GOES WITH THE WIN" && J(Rn.winners) === "[]" && Rl.r4 === "NOT SHOWN" && Rt.r2 === "NOT SHOWN" && T.report(W(2, 2, 30, { ztd: 20 })).size.bomberEnds.touchdown === 20 &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn.winners].map((x) => x.r4 ?? x)));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamSplit.mjs"), "utf8")), bf = fs.readFileSync(path.join(HERE, "..", "..", "brain", "bomberFight.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the arena is bomberDefaultFights.arenaOf's build with the two options; build passes them to createBomber; refuses to fly twice; this gate flies no seed of the round",
    /BF\.build\(seed, "beam", \{ bomberRadiusScale: null, fighterClass: "jet", jet: JET, scale: S\.scale, gunners: "regular", seconds: DF\.SECONDS, bomberSpeed: S\.speed, bomberAltitude: S\.altitude \}\)/.test(src) && /BM\.createBomber\(\{ scale, speed: bomberSpeed, altitude: bomberAltitude[ ,]/.test(bf) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
