// WebGLEngine/tools/ship/bomberSpheresReach-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSpheresReach.mjs (docs/BOMBER-SPHERES-REACH.md). Run: node tools/ship/bomberSpheresReach-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Q1 hits counted on any aircraft, not only the bomber       -> 2 red (seed 15, the source row)
//   Q2 the wings counted as engines                            -> 1 red (seed 15)
//   Q3 the RADII arms flown at the bomber's own radii          -> 2 red (seed 15, the source row)
//   Q4 reading 3 shown on 0 against 0                          -> 1 red (the readings)
//   Q5 reading 1's 4 more bombers lowered to 1                 -> 1 red (the readings)
// Two plants were wrong on the first draft and fixed before sabotage: an engine share on the floating-point edge of 1.5x (now 0.16), and an unflyable arm whose 4 touchdowns did not fit beside 31 downs.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSpheresReach.mjs";
import * as BS from "./bomberBeamSpheres.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432]];
ok("!! seeds 7501-7532, fresh in the bomber line; ten arms (trainers from behind and head-on, jets from the beam, behind and head-on, each BASE and RADII); radii x 1.5; unflyable from 4 fallen; the jet default",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7501 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && T.RADIUS === 1.5 &&
    J(T.ARMS) === J(["trainer-stern-base", "trainer-stern-radii", "trainer-head-on-base", "trainer-head-on-radii", "jet-beam-base", "jet-beam-radii", "jet-stern-base", "jet-stern-radii", "jet-head-on-base", "jet-head-on-radii"]) &&
    T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a.startsWith(S.cls + "-" + S.kind + "-") && S.radius === (a.endsWith("radii") ? 1.5 : null); }) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && path.basename(T.OUT) === "bomber-spheres-reach.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SPHERES-REACH.md"), "utf8");
ok("the registration says the same, and the note added before the round reads reading 3 as 'larger'", /Fresh seeds 7501-7532/.test(note) && /trainer stern RADII downs at least 4 more of its 32 bombers than BASE/.test(note) && /trainer head-on RADII downs at least 4 more than BASE/.test(note) && /at least 1\.5 times as large under RADII as under BASE/.test(note) &&
    /NOTE ADDED 2026-12-22, before any fight of the round/.test(note) && /0 against 0 is "NOT SHOWN"/.test(note));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), bs = Object.fromEntries(["beam", "stern", "head-on"].flatMap((k) => ["base", "radii"].map((t) => [`${k}-${t}`, BS.flyArm(15, `${k}-${t}`)])));
const tallied = (name) => { const { arena } = T.armArena(15, name); A.runArena(arena); return BF.tally(arena).hitsOnBomber; };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the note and the RESULT): the jet arms end as the spheres round's; the hits counted are the tally's own hits on the bomber; no hit lands on an engine; the trainers never hit the bomber; both engine shares are 0 and reading 3 would not be shown on them",
    ["beam", "stern", "head-on"].every((k) => ["base", "radii"].every((t) => { const f = all.find((x) => x.arm === `jet-${k}-${t}`), g = bs[`${k}-${t}`]; return f.bomberStatus === g.bomberStatus && J(f.fighters) === J(g.fighters); })) &&
    ["jet-beam-radii", "jet-stern-base", "jet-head-on-base"].every((a) => all.find((x) => x.arm === a).hits === tallied(a)) &&
    J(all.map((f) => [f.arm, f.bomberStatus, f.hits, f.engineHits, f.engineKills, f.enginesEnd])) === J([["trainer-stern-base", "airborne", 0, 0, 0, 4], ["trainer-stern-radii", "airborne", 0, 0, 0, 4], ["trainer-head-on-base", "airborne", 0, 0, 0, 4], ["trainer-head-on-radii", "airborne", 0, 0, 0, 4],
        ["jet-beam-base", "airborne", 0, 0, 0, 4], ["jet-beam-radii", "destroyed", 60, 0, 0, 4], ["jet-stern-base", "airborne", 51, 0, 0, 4], ["jet-stern-radii", "destroyed", 60, 0, 0, 4], ["jet-head-on-base", "destroyed", 60, 0, 0, 4], ["jet-head-on-radii", "destroyed", 60, 0, 0, 4]]) &&
    J(R15.engineShare) === J({ base: 0, radii: 0 }) && !R15.valid, J(all.map((f) => [f.hits, f.engineHits])));
const mk = (arm, down, hits, eng, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", fighters: ["airborne"], hits: i ? 0 : hits, engineHits: i ? 0 : eng, engineKills: 0, enginesEnd: 4 }));
const D0 = { "trainer-stern-base": [2, 0, 0], "trainer-stern-radii": [6, 0, 0], "trainer-head-on-base": [1, 0, 0], "trainer-head-on-radii": [5, 0, 0], "jet-beam-base": [3, 100, 10], "jet-beam-radii": [31, 100, 16], "jet-stern-base": [29, 100, 10], "jet-stern-radii": [32, 100, 16], "jet-head-on-base": [22, 100, 10], "jet-head-on-radii": [27, 100, 16] };
const W = (o = {}) => T.ARMS.flatMap((a) => { const [d, h, e] = o[a] ?? D0[a]; return mk(a, d, h, e, o.fell && o.fell[a] ? { fell: o.fell[a] } : {}); });
const Ry = T.reading(W()), Rn = T.reading(W({ "trainer-stern-radii": [5, 0, 0], "trainer-head-on-radii": [4, 0, 0], "jet-beam-radii": [31, 100, 14], "jet-stern-radii": [32, 100, 14], "jet-head-on-radii": [27, 100, 14] }));
const Rz = T.reading(W(Object.fromEntries(T.ARMS.filter((a) => a.startsWith("jet")).map((a) => [a, [D0[a][0], 100, 0]])))), Ru = T.reading(W({ "jet-beam-radii": [27, 100, 16], fell: { "jet-beam-radii": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "jet-stern-base" && f.seed === 31)));
ok("the readings: trainers +4 from behind and head-on and an engine share of 0.16 against 0.10 name all three (0.15 sits on the floating-point edge of 1.5x); +3, +3 and 0.14 against 0.10 name none; 0 against 0 is not more on engines; a fallen jet arm VOIDs reading 3 only; 31 fights VOID everything",
    Ry.r1 === "TRAINERS GAIN FROM BEHIND" && Ry.r2 === "TRAINERS GAIN HEAD-ON" && Ry.r3 === "MORE HITS LAND ON ENGINES" && J(Ry.engineShare) === J({ base: 0.1, radii: 0.16 }) && T.report(W())["jet-beam-radii"].engineShare === 0.16 &&
    [Rn.r1, Rn.r2, Rn.r3].every((x) => x === "NOT SHOWN") && Rz.r3 === "NOT SHOWN" && Ru.r3 === "VOID (UNFLYABLE)" && Ru.r1 === "TRAINERS GAIN FROM BEHIND" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3].every((x) => x === "VOID"), J([Ry, Rn, Rz, Ru].map((r) => [r.r1, r.r2, r.r3])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSpheresReach.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("enemy hits on the bomber only, by the part's own kind; the arms pass only the radius option; refuses to fly twice; this gate flies no seed of the round", /e\.type === "hit" && e\.victim === b\.id && !e\.friendly/.test(src) && /kinds\[e\.part\] === "engine"/.test(src) &&
    /const opts = \{ scale: 2, gunners: "regular", bomberRadiusScale: S\.radius \}/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
