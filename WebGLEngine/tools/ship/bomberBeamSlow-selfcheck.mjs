// WebGLEngine/tools/ship/bomberBeamSlow-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamSlow.mjs (docs/BOMBER-BEAM-SLOW.md). Run: node tools/ship/bomberBeamSlow-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   S1 the SLOW arms left at 110 m/s                           -> 1 red (seed 15)
//   S2 in range taken as 450 m                                 -> 2 red (the constants, seed 15)
//   S3 reading 3's tolerance of 2 bombers widened to 20        -> 1 red (the readings)
//   S4 touchdown not counted as the ground                     -> 2 red (the constants, the readings)
//   S5 the 32-fights-per-arm rule dropped                      -> 2 red (seed 15, the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamSlow.mjs";
import * as BC from "./bomberBeamClosing.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832]];
ok("!! seeds 6901-6932, fresh in the bomber line; six arms (beam, stern, head-on x BASE, SLOW); the jet default at scale 2; SLOW's speed limits 80-190; inside 650 m; ground is crashed or touchdown",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on"]) &&
    J(T.ARMS) === J(["beam-base", "beam-slow", "stern-base", "stern-slow", "head-on-base", "head-on-slow"]) && T.ARMS.every((a) => T.ARM_SPECS[a].slow === a.endsWith("-slow") && a.startsWith(T.ARM_SPECS[a].kind + "-")) &&
    T.JET === "pitch-level-floor" && T.SCALE === 2 && J(T.SLOW_LIMITS) === J([80, 190]) && T.RANGE_M === 650 && J(T.GROUND) === J(["crashed", "touchdown"]) && path.basename(T.OUT) === "bomber-beam-slow.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-SLOW.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6901-6932/.test(note) && /`speedLimits` \[80, 190\]/.test(note) && /at least 8 more of its 32/.test(note) && /at least 15 m\/s below/.test(note) && /no more than 2 fewer/.test(note) && /at least 10 more jets than BASE, or at least 5 more to the ground/.test(note));
const six = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(six), bc = BC.flyArm(15, "beam-s2");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): BEAM-BASE is the closing round's scale-2 fight (the same end, the same in-range ticks); SLOW closes at a median 46.9 m/s against 66.7, at 100.3 m/s against 112.45; head-on loses its kill; no jet reaches the ground; SLOW guides carry 80-190 and BASE's 110-190",
    J(six.map((f) => [f.arm, f.bomberStatus, f.jets.join("/"), f.closing.length])) === J([["beam-base", "airborne", "destroyed/destroyed/destroyed", 1856], ["beam-slow", "airborne", "destroyed/destroyed/destroyed", 2403], ["stern-base", "airborne", "destroyed/destroyed/destroyed", 0], ["stern-slow", "airborne", "destroyed/destroyed/destroyed", 0], ["head-on-base", "destroyed", "airborne/destroyed/airborne", 0], ["head-on-slow", "airborne", "destroyed/destroyed/destroyed", 0]]) &&
    six[0].bomberStatus === bc.bomberStatus && J(six[0].jets) === J(bc.jets) && six[0].closing.length === bc.checked && R15.per["beam-slow"].medClosing === 46.9 && R15.per["beam-base"].medClosing === 66.7 && R15.per["beam-slow"].medSpeed === 100.3 &&
    T.ARMS.every((a) => R15.per[a].ground === 0) && T.armArena(15, "beam-slow").arena.crafts.slice(1).every((c) => J(c.guide.speedLimits) === "[80,190]" && c.guide.minAltitude === 250) && T.armArena(15, "stern-base").arena.crafts.slice(1).every((c) => J(c.guide.speedLimits) === "[110,190]") && !R15.valid, J(R15.per));
// planted fights: 32 per arm; `down` bombers down, `lost` jets lost (`ground` of them crashed, the rest destroyed; `td` touchdowns), beam closings
const mk = (arm, down, lost, { ground = 0, td = 0, closing = [], n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : "airborne",
    jets: [0, 1, 2].map((k) => { const j = 3 * i + k; return j < ground ? "crashed" : j < ground + td ? "touchdown" : j < lost ? "destroyed" : "airborne"; }), closing: i ? [] : closing, speed: i ? [] : closing.map(() => 100) }));
const W = (o = {}) => [...mk("beam-base", 2, 90, { closing: [64, 65, 66] }), ...mk("beam-slow", o.bd ?? 10, o.bl ?? 90, { closing: o.bc ?? [45, 48, 50], ground: o.bg ?? 0, td: o.btd ?? 0 }), ...mk("stern-base", 30, 10), ...mk("stern-slow", o.sd ?? 28, o.sl ?? 12), ...mk("head-on-base", 25, 50), ...mk("head-on-slow", o.hd ?? 25, o.hl ?? 50)];
const Ry = T.reading(W()), Rc = T.reading(W({ bl: 96, sl: 14 })), Rg = T.reading(W({ btd: 5 })), Rn = T.reading(W({ bd: 9, bc: [52, 53, 54], sd: 27 })), Rh = T.reading(W({ hd: 22 }));
const Rv = T.reading([...W().filter((f) => !(f.arm === "stern-slow" && f.seed === 31))]);
ok("the readings: +8 on the beam, closing down 17 m/s, stern -2 and head-on even, and +2 jets lost name 1, 2 and 3 and not 4; +6 beam and +2 stern jets lost (+8) is not the cost but +10 is; five touchdowns are the ground; +7 bombers, closing down 12 and stern -3 name none of 1-3; head-on -3 is worse; 31 stern fights VOID",
    Ry.r1 === "THE BEAM WINS MORE" && Ry.r2 === "THE BEAM CLOSES SLOWER" && Ry.r3 === "NO OTHER START IS WORSE" && Ry.r4 === "NOT SHOWN" && T.reading(W({ bl: 96, sl: 12 })).r4 === "NOT SHOWN" && Rc.r4 === "THE LOWER FLOOR COSTS JETS" &&
    Rg.r4 === "THE LOWER FLOOR COSTS JETS" && T.report(W({ btd: 5 }))["beam-slow"].ground === 5 && Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rh.r3 === "NOT SHOWN" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry.r1, Ry.r2, Ry.r3, Ry.r4, Rc.r4, Rg.r4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamSlow.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the closing is closingOf's; the SLOW arm changes only speedLimits; refuses to fly twice; this gate flies no seed of the round", /N2\.closingOf\(c\.state\.pos, c\.state\.vel, b\.state\.pos, b\.state\.vel\)/.test(src) && /c\.guide = Object\.freeze\(\{ \.\.\.c\.guide, speedLimits: SLOW_LIMITS \}\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
