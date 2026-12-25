// WebGLEngine/tools/ship/bomberBeamHeight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamHeight.mjs (docs/BOMBER-BEAM-HEIGHT.md). Run: node tools/ship/bomberBeamHeight-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   H1 HIGH flown at 500 m                                     -> 2 red (the constants, seed 15)
//   H2 an arm unflyable only from 40 fallen bombers            -> 2 red (the constants, the readings)
//   H3 reading 2 comparing REF with FAST                       -> 1 red (the readings)
//   H4 a crash not counted as falling                          -> 2 red (the constants, the readings)
//   H5 the 32-fights-per-arm rule dropped                      -> 2 red (seed 15, the readings)
// The first draft's "none" plant had REF at 16, +8 on HIGH, which rightly shows size; it is now 15.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamHeight.mjs";
import * as BS from "./bomberBeamSplit.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032]];
const s3 = BM.createBomber({ scale: 3 });
ok("!! seeds 7101-7132, fresh in the bomber line; BASE, FAST (53.0, 500), HIGH (53.0, 750), HIGH-SLOW (43.3, 750) at scale 2 and REF scale 3; unflyable from 4 bombers fallen (touchdown or crashed); the jet default; inside 650 m",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "fast", "high", "high-slow", "ref"]) &&
    J(T.ARM_SPECS) === J({ base: { scale: 2, speed: null, altitude: null }, fast: { scale: 2, speed: s3.cruiseSpeed, altitude: null }, high: { scale: 2, speed: s3.cruiseSpeed, altitude: 750 }, "high-slow": { scale: 2, speed: null, altitude: 750 }, ref: { scale: 3, speed: null, altitude: null } }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && T.RANGE_M === 650 && path.basename(T.OUT) === "bomber-beam-height.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-HEIGHT.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7101-7132/.test(note) && /4 or more of an arm's 32 bombers end `touchdown` or `crashed`/.test(note) && /HIGH downs at least 8 more of its 32 bombers than FAST/.test(note) && /REF downs at least 8 more than HIGH/.test(note) && /HIGH-SLOW downs at least 8 more than BASE/.test(note) && /at least 16 more than BASE/.test(note));
const five = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(five), sp = Object.fromEntries(["base", "speed", "ref"].map((a) => [a, BS.flyArm(15, a)]));
const same = (x, y) => J([x.bomber, x.bomberStatus, x.jets, x.closing, x.angle]) === J([y.bomber, y.bomberStatus, y.jets, y.closing, y.angle]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): BASE, FAST and REF are the split round's BASE, SPEED and REF tick for tick; every arm's bomber flies (none fall); HIGH closes at 17.95 m/s at 0.9775 rad, HIGH-SLOW at 66.7 and 0.238; only REF downs its bomber",
    same(five[0], sp.base) && same(five[1], sp.speed) && same(five[4], sp.ref) && J(five.map((f) => [f.arm, f.bomber, f.bomberStatus, f.jets.join("/"), f.closing.length])) === J([["base", { scale: 2, cruise: 43.275, altitude: 500 }, "airborne", "destroyed/destroyed/destroyed", 1856],
        ["fast", { scale: 2, cruise: 53.001, altitude: 500 }, "airborne", "destroyed/destroyed/destroyed", 2080], ["high", { scale: 2, cruise: 53.001, altitude: 750 }, "airborne", "destroyed/destroyed/destroyed", 2072], ["high-slow", { scale: 2, cruise: 43.275, altitude: 750 }, "airborne", "destroyed/destroyed/destroyed", 1885],
        ["ref", { scale: 3, cruise: 53.001, altitude: 750 }, "destroyed", "destroyed/destroyed/airborne", 1498]]) &&
    R15.per.high.medClosing === 17.950000000000003 && R15.per.high.medAngle === 0.9775 && R15.per["high-slow"].medClosing === 66.7 && J(R15.unflyable) === "[]" && !R15.valid, J(R15.per));
// planted fights: 32 per arm; `down` destroyed, then `fell` touchdowns (or crashes)
const mk = (arm, down, { fell = 0, kind = "touchdown", n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomber: {}, bomberStatus: i < down ? "destroyed" : i < down + fell ? kind : "airborne", jets: ["airborne"], closing: [], angle: [] }));
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, (o[a] ?? {}).d ?? { base: 1, fast: 1, high: 9, "high-slow": 9, ref: 30 }[a], o[a] ?? {}));
const Ry = T.reading(W()), Rn = T.reading(W({ high: { d: 8 }, "high-slow": { d: 8 }, ref: { d: 15 } })), Ru = T.reading(W({ "high-slow": { d: 9, fell: 4 } })), Rc = T.reading(W({ high: { d: 9, fell: 4, kind: "crashed" } })), R3 = T.reading(W({ "high-slow": { d: 9, fell: 3 } }));
const Rv = T.reading(W().filter((f) => !(f.arm === "base" && f.seed === 31)));
ok("the readings: HIGH +8 on FAST, REF +21 on HIGH, HIGH-SLOW +8 on BASE and REF +29 name all four; HIGH +7, HIGH-SLOW +7, REF +7 on HIGH and +14 on BASE name none; 4 touchdowns make an arm unflyable and VOID its readings only, 4 crashes too, 3 do not; 31 BASE fights VOID everything",
    Ry.r1 === "HEIGHT WINS THE BEAM" && Ry.r2 === "SIZE WINS THE BEAM" && Ry.r3 === "HEIGHT ALONE WINS THE BEAM" && Ry.r4 === "SCALE 3 STILL WINS" && J(T.report(W()).high.bomberEnds) === J({ destroyed: 9, airborne: 23 }) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Ru.r3 === "VOID (UNFLYABLE)" && Ru.r1 === "HEIGHT WINS THE BEAM" && J(Ru.unflyable) === J(["high-slow"]) && Rc.r1 === "VOID (UNFLYABLE)" && Rc.r2 === "VOID (UNFLYABLE)" && Rc.r4 === "SCALE 3 STILL WINS" &&
    R3.r3 === "HEIGHT ALONE WINS THE BEAM" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, Ru, Rc].map((r) => [r.r1, r.r2, r.r3, r.r4])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamHeight.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the arena is the split round's build; refuses to fly twice; this gate flies no seed of the round", /BF\.build\(seed, "beam", \{ bomberRadiusScale: null, fighterClass: "jet", jet: JET, scale: S\.scale, gunners: "regular", seconds: DF\.SECONDS, bomberSpeed: S\.speed, bomberAltitude: S\.altitude \}\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
