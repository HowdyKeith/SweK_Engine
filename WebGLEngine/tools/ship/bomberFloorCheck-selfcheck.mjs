// WebGLEngine/tools/ship/bomberFloorCheck-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberFloorCheck.mjs (docs/BOMBER-FLOOR-CHECK.md). Run: node tools/ship/bomberFloorCheck-selfcheck.mjs (~10 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 the FLOOR arm's guide left as it is                     -> 1 red (seed 15)
//   G2 the line-up flag dropped (every condition plain)        -> 2 red (seed 15, the line-up row)
//   G3 reading 1's tolerance of 2 bombers widened to 20        -> 1 red (the readings)
//   G4 reading 3 over the plain conditions only                -> 1 red (the readings)
//   G5 the 32-fights-per-arm check dropped from VOID           -> 1 red (the readings)
// definitionGates went red on the first draft: KINDS was exported and unnamed here; the constants row now holds it.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberFloorCheck.mjs";
import * as SF from "./bomberSternFloor.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332]];
ok("!! seeds 6401-6432, fresh in the bomber line; twelve conditions (plain at scales 2-4 x stern, beam, head-on; the line-up at scale 2 x the same); BASE and FLOOR; the floor 250; ground is crashed or touchdown; the check 99%",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "floor"]) && J(T.KINDS) === J(["stern", "beam", "head-on"]) && T.FLOOR_M === 250 && T.AGREE === 0.99 && J(T.GROUND) === J(["crashed", "touchdown"]) &&
    J(T.CONDS.map((c) => c.id)) === J(["plain-s2-stern", "plain-s2-beam", "plain-s2-head-on", "plain-s3-stern", "plain-s3-beam", "plain-s3-head-on", "plain-s4-stern", "plain-s4-beam", "plain-s4-head-on", "lineup-s2-stern", "lineup-s2-beam", "lineup-s2-head-on"]) &&
    T.CONDS.every((c) => c.lineup === c.id.startsWith("lineup") && c.id.includes(`-s${c.scale}-${c.kind}`)) && path.basename(T.OUT) === "bomber-floor-check.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-FLOOR-CHECK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6401-6432/.test(note) && /768 fights/.test(note) && /within 2 of BASE's and its jets lost within 3/.test(note) && /at least 8 more/.test(note) && /5 or more jets/.test(note) && /at least 4 more bombers/.test(note));
const fp = (f) => [f.cond, f.arm, f.bomberStatus, f.agree, f.checked, f.jets.join("/"), f.ticks.filter((t) => t.floor).length];
const all = T.CONDS.flatMap((c) => T.ARMS.map((a) => T.flyArm(15, c.id, a))), PIN = [
    ["plain-s2-stern", "base", "airborne", 714, 714, "destroyed/destroyed/destroyed", 415], ["plain-s2-stern", "floor", "airborne", 712, 712, "destroyed/destroyed/destroyed", 0],
    ["plain-s2-beam", "base", "airborne", 1149, 1149, "destroyed/destroyed/destroyed", 756], ["plain-s2-beam", "floor", "airborne", 1255, 1255, "destroyed/destroyed/destroyed", 0],
    ["plain-s2-head-on", "base", "airborne", 998, 998, "destroyed/destroyed/destroyed", 544], ["plain-s2-head-on", "floor", "destroyed", 1038, 1038, "airborne/destroyed/airborne", 0],
    ["plain-s3-stern", "base", "destroyed", 403, 403, "airborne/airborne/airborne", 0], ["plain-s3-stern", "floor", "destroyed", 403, 403, "airborne/airborne/airborne", 0],
    ["plain-s3-beam", "base", "destroyed", 773, 773, "destroyed/destroyed/airborne", 0], ["plain-s3-beam", "floor", "destroyed", 773, 773, "destroyed/destroyed/airborne", 0],
    ["plain-s3-head-on", "base", "destroyed", 194, 194, "airborne/airborne/airborne", 0], ["plain-s3-head-on", "floor", "destroyed", 194, 194, "airborne/airborne/airborne", 0],
    ["plain-s4-stern", "base", "destroyed", 176, 176, "airborne/airborne/airborne", 0], ["plain-s4-stern", "floor", "destroyed", 176, 176, "airborne/airborne/airborne", 0],
    ["plain-s4-beam", "base", "destroyed", 861, 861, "destroyed/destroyed/airborne", 0], ["plain-s4-beam", "floor", "destroyed", 861, 861, "destroyed/destroyed/airborne", 0],
    ["plain-s4-head-on", "base", "destroyed", 174, 174, "airborne/airborne/airborne", 0], ["plain-s4-head-on", "floor", "destroyed", 174, 174, "airborne/airborne/airborne", 0],
    ["lineup-s2-stern", "base", "airborne", 624, 624, "destroyed/destroyed/destroyed", 402], ["lineup-s2-stern", "floor", "airborne", 610, 610, "destroyed/destroyed/destroyed", 0],
    ["lineup-s2-beam", "base", "airborne", 528, 528, "destroyed/destroyed/destroyed", 318], ["lineup-s2-beam", "floor", "airborne", 692, 692, "destroyed/destroyed/airborne", 0],
    ["lineup-s2-head-on", "base", "destroyed", 384, 384, "airborne/airborne/airborne", 226], ["lineup-s2-head-on", "floor", "destroyed", 492, 492, "airborne/airborne/airborne", 0]];
const sf = SF.ARMS.map((a) => SF.flyArm(15, a));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT), all 24 arms: every checked tick agrees; at scale 2 the floor holds on 37-66% of BASE's ticks and never in FLOOR; at scales 3 and 4 it never holds and FLOOR flies BASE's fight; the plain scale-2 stern arms are the stern floor round's own, tick for tick; FLOOR arms' guides ask 250, BASE's 500",
    J(all.map(fp)) === J(PIN) && ARMS_SAME(all, sf) && T.armArena(15, "lineup-s2-beam", "floor").arena.crafts.slice(1).every((c) => c.guide.minAltitude === 250) && T.armArena(15, "plain-s4-beam", "base").arena.crafts.slice(1).every((c) => c.guide.minAltitude === 500),
    J(all.map(fp).filter((r, i) => J(r) !== J(PIN[i]))));
function ARMS_SAME(all, sf) { return ["base", "floor"].every((a, k) => { const m = all.find((f) => f.cond === "plain-s2-stern" && f.arm === a); return J(m.ticks.map((t) => [t.p, t.fire, t.floor])) === J(sf[k].ticks.map((t) => [t.p, t.fire, t.floor])) && m.agree === sf[k].agree; }); }
{
    const l = T.armArena(15, "lineup-s2-stern", "base").arena, p = T.armArena(15, "plain-s2-stern", "base").arena;
    ok("the line-up conditions fly bomber.html's line-up and the plain ones do not: a line-up jet's pilot is not the plain jet's", l.crafts[1].pilot !== p.crafts[1].pilot && T.armArena(15, "plain-s2-stern", "floor").arena.crafts[1].pilot.toString() === p.crafts[1].pilot.toString());
}
// planted fights: n per arm of one condition with `down` bombers down and `lost` jets lost (ground when asked)
const mk = (cond, arm, down, lost, { n = 32, ground = false, ag = 10 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, cond, arm, bomberStatus: i < down ? "destroyed" : "airborne", agree: i ? 0 : ag, checked: i ? 0 : 10,
    jets: [0, 1, 2].map((k) => (3 * i + k < lost ? (ground ? "crashed" : "destroyed") : "airborne")), ticks: i ? [] : [{ p: 0.01, fire: false, floor: arm === "base" }] }));
const world = (over = {}) => T.CONDS.flatMap((c) => { const o = over[c.id] || {}; return [...mk(c.id, "base", o.bd ?? 10, o.bl ?? 20, o.bo || {}), ...mk(c.id, "floor", o.fd ?? 10, o.fl ?? 20, o.fo || {})]; });
const s2 = (fd) => ({ "plain-s2-stern": { fd }, "plain-s2-beam": { fd }, "plain-s2-head-on": { fd: 13 } });
const Ry = T.reading(world({ ...s2(13), "plain-s3-beam": { fd: 12, fl: 23 }, "lineup-s2-stern": { fd: 12, fl: 24, fo: { ground: true } }, "lineup-s2-beam": { fd: 12 } }));
const Rn1 = T.reading(world({ ...s2(13), "plain-s4-head-on": { fd: 13 } })), Rn1b = T.reading(world({ ...s2(13), "plain-s3-stern": { fl: 24 } }));
const Rn2 = T.reading(world({ "plain-s2-stern": { fd: 20 }, "plain-s2-beam": { fd: 9 } })), Rn2b = T.reading(world(s2(12)));
const Rn3 = T.reading(world({ ...s2(13), "lineup-s2-head-on": { fl: 25 } })), Rn4 = T.reading(world({ ...s2(13), "lineup-s2-stern": { fd: 13 } }));
const Rv = T.reading(world({ "plain-s3-beam": { bo: { ag: 9 } } })), Rv2 = T.reading(world({ "plain-s4-beam": { fo: { n: 31 } } }));
ok("the readings: +2 bombers and +3 jets at scale 3, +3 on each scale-2 attack, +4 jets lost and +4 bombers on the page name all four; +3 bombers or +4 jets above scale 2 is NOT 'nothing changes'; one scale-2 attack down by one, or +7 in all, is not 'gains'; +5 jets on one page condition costs jets; +3 on the page is not 'gains'; a 98% arm or a missing fight VOIDs everything; report's ground counts the crashed",
    Ry.valid && Ry.r1 === "NOTHING CHANGES ABOVE SCALE 2" && Ry.r2 === "SCALE 2 GAINS ON EVERY ATTACK" && Ry.r3 === "NO CONDITION COSTS JETS" && Ry.r4 === "THE PAGE GAINS" && T.report(world({ "lineup-s2-stern": { fl: 24, fo: { ground: true } } }))["lineup-s2-stern"].floor.ground === 24 &&
    Rn1.r1 === "NOT SHOWN" && Rn1b.r1 === "NOT SHOWN" && Rn2.r2 === "NOT SHOWN" && Rn2b.r2 === "NOT SHOWN" && Rn2b.per["plain-s2-stern"].floor.shotDown === 12 && Rn3.r3 === "NOT SHOWN" && Rn4.r4 === "NOT SHOWN" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID") && !Rv2.valid && Rv2.r3 === "VOID", J([Ry.r1, Ry.r2, Ry.r3, Ry.r4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberFloorCheck.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the stern rounds' recorder and clamp, imported; the check against the arena's own decision; refuses to fly twice; this gate flies no seed of the round", /N1\.noseOf\(/.test(src) && /SF\.floorHolds\(/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
