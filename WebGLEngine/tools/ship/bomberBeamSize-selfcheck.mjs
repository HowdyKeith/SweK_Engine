// WebGLEngine/tools/ship/bomberBeamSize-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamSize.mjs (docs/BOMBER-BEAM-SIZE.md) and for the layout options it uses: createBomber's partsScale and seatsScale (physics/mechanics/bomber.mjs), passed by brain/bomberFight.mjs
// build as bomberPartsScale and bomberSeatsScale. Run: node tools/ship/bomberBeamSize-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Z1 createBomber ignoring partsScale                        -> 2 red (the layout options, seed 15)
//   Z2 build not passing bomberSeatsScale                      -> 2 red (the layout options, seed 15)
//   Z3 the seats' reach left at the bomber's own scale         -> 1 red (the layout options)
//   Z4 reading 3's tolerance of 4 bombers widened to 40        -> 1 red (the readings)
//   Z5 reading 1's 8 more bombers lowered to 2                 -> 1 red (the readings)
// With the options unset, the bomber, gun-seat, fight, page and earlier round gates stay green; the split round's source row was loosened to allow the new options.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamSize.mjs";
import * as BH from "./bomberBeamHeight.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132]];
const s2 = BM.createBomber({ scale: 2 }), s3 = BM.createBomber({ scale: 3 });
ok("!! seeds 7201-7232, fresh in the bomber line; HIGH, PARTS, SEATS, BOTH and REF, every bomber at scale 3's 53.0 m/s and 750 m; unflyable from 4 fallen; the jet default; inside 650 m",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["high", "parts", "seats", "both", "ref"]) &&
    J(T.ARM_SPECS) === J({ high: { scale: 2, parts: null, seats: null }, parts: { scale: 2, parts: 3, seats: null }, seats: { scale: 2, parts: null, seats: 3 }, both: { scale: 2, parts: 3, seats: 3 }, ref: { scale: 3, parts: null, seats: null } }) &&
    T.SPEED === s3.cruiseSpeed && T.ALTITUDE === 750 && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && T.RANGE_M === 650 && path.basename(T.OUT) === "bomber-beam-size.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-SIZE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7201-7232/.test(note) && /PARTS downs at least 8 more of its 32 bombers than HIGH/.test(note) && /SEATS downs at least 8 more than HIGH/.test(note) && /BOTH downs within 4 of REF/.test(note) && /REF downs at least 16 more than HIGH/.test(note));
{
    const p = BM.createBomber({ scale: 2, partsScale: 3 }), q = BM.createBomber({ scale: 2, seatsScale: 3 }), n = BM.createBomber({ scale: 2, partsScale: null, seatsScale: null });
    const strip = (b) => J({ parts: b.parts, seats: b.seats.map((s) => [s.id, s.mount, s.reach]), spec: b.spec, k: b.k, span: b.span, cruise: b.cruiseSpeed, alt: b.altitude });
    const fp = (o) => { const b = BF.build(9, "beam", { fighterClass: "jet", scale: 2, seconds: 60, bomberRadiusScale: null, ...o }); A.runArena(b.arena); return J(BF.tally(b.arena)); };
    ok("!! THE LAYOUT OPTIONS: null gives the bomber as it was, and the fight to the bit; partsScale 3 gives scale 3's hit spheres (centres and radii) on a scale-2 airframe, seats untouched; seatsScale 3 gives scale 3's seats (mounts and reach), parts untouched; build passes both",
        strip(n) === strip(s2) && fp({}) === fp({ bomberPartsScale: null, bomberSeatsScale: null }) && J(p.parts) === J(s3.parts) && J(p.seats.map((s) => [s.mount, s.reach])) === J(s2.seats.map((s) => [s.mount, s.reach])) && J(p.spec) === J(s2.spec) && p.k === s2.k &&
        J(q.seats.map((s) => [s.mount, s.reach])) === J(s3.seats.map((s) => [s.mount, s.reach])) && J(q.parts) === J(s2.parts) &&
        J(BF.build(9, "beam", { fighterClass: "jet", scale: 2, bomberRadiusScale: null, bomberPartsScale: 3, bomberSeatsScale: 3 }).arena.crafts[0].bomber.parts) === J(s3.parts) && J(BF.build(9, "beam", { fighterClass: "jet", scale: 2, bomberSeatsScale: 3 }).arena.crafts[0].bomber.seats.map((s) => s.mount)) === J(s3.seats.map((s) => s.mount)));
}
const five = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(five), bh = { high: BH.flyArm(15, "high"), ref: BH.flyArm(15, "ref") };
const same = (x, y) => J([x.bomberStatus, x.jets, x.closing, x.angle]) === J([y.bomberStatus, y.jets, y.closing, y.angle]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): HIGH and REF are the height round's HIGH and REF tick for tick; PARTS and BOTH down their bombers, HIGH and SEATS do not; no arm's bomber falls",
    same(five[0], bh.high) && same(five[4], bh.ref) && J(five.map((f) => [f.arm, f.bomber, f.bomberStatus, f.jets.join("/"), f.closing.length])) === J([["high", { scale: 2, partR: 0.985, seat0: 3.201 }, "airborne", "destroyed/destroyed/destroyed", 2072],
        ["parts", { scale: 2, partR: 1.477, seat0: 3.201 }, "destroyed", "destroyed/airborne/airborne", 1865], ["seats", { scale: 2, partR: 0.985, seat0: 4.801 }, "airborne", "destroyed/destroyed/destroyed", 1993],
        ["both", { scale: 2, partR: 1.477, seat0: 4.801 }, "destroyed", "destroyed/airborne/airborne", 1863], ["ref", { scale: 3, partR: 1.477, seat0: 4.801 }, "destroyed", "destroyed/destroyed/airborne", 1498]]) && J(R15.unflyable) === "[]" && !R15.valid, J(R15.per));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomber: {}, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"], closing: [], angle: [] }));
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, (o[a] ?? {}).d ?? { high: 0, parts: 8, seats: 8, both: 26, ref: 30 }[a], o[a] ?? {}));
const Ry = T.reading(W()), Rn = T.reading(W({ parts: { d: 7 }, seats: { d: 7 }, both: { d: 25 }, ref: { d: 15 } })), Rb = T.reading(W({ both: { d: 25 } })), Ru = T.reading(W({ seats: { d: 8, fell: 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "both" && f.seed === 31)));
ok("the readings: PARTS +8, SEATS +8, BOTH 4 short of REF +30 name all four; +7, +7 and REF +15 name none (and the third needs REF's +16); BOTH 5 short is not all of it; a fallen SEATS arm VOIDs reading 2 only; 31 BOTH fights VOID everything",
    Ry.r1 === "THE HIT SPHERES WIN THE BEAM" && Ry.r2 === "THE GUN SEATS WIN THE BEAM" && Ry.r3 === "SPHERES AND SEATS ARE ALL OF IT" && Ry.r4 === "SCALE 3 STILL WINS" && J(T.report(W()).both.bomberEnds) === J({ destroyed: 26, airborne: 6 }) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Rb.r3 === "NOT SHOWN" && Ru.r2 === "VOID (UNFLYABLE)" && Ru.r1 === "THE HIT SPHERES WIN THE BEAM" && Ru.r3 === "SPHERES AND SEATS ARE ALL OF IT" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, Rb, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamSize.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the arena is the height round's build with the two layout options; refuses to fly twice; this gate flies no seed of the round", /bomberSpeed: SPEED, bomberAltitude: ALTITUDE, bomberPartsScale: S\.parts, bomberSeatsScale: S\.seats \}\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
