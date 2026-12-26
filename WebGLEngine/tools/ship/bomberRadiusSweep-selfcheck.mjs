// WebGLEngine/tools/ship/bomberRadiusSweep-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberRadiusSweep.mjs (docs/BOMBER-RADIUS-SWEEP.md). Run: node tools/ship/bomberRadiusSweep-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   W1 the 1.15 factor flown at 1.2                            -> 1 red (the constants)
//   W2 winning the beam from 8 bombers down                    -> 3 red (the constants, the readings, balance)
//   W3 balance from 1 surviving bomber                         -> 2 red (the constants, balance)
//   W4 the smallest winning factor sought from 1.0             -> 1 red (the readings). FIRST 0 red: no plant won the beam at 1.0; one now does
//   W5 reading 3's tolerance of 2 widened to 20                -> 1 red (the readings)
// definitionGates went red on the first draft: `report` and `ARM_SPECS` were unnamed here; the readings row now holds report against reading, the constants row ARM_SPECS.
// The first draft had a wrong survivor count in one plant (42 for 26) and garbled row text; both fixed before sabotage.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberRadiusSweep.mjs";
import * as BS from "./bomberBeamSpheres.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532]];
ok("!! seeds 7601-7632, fresh in the bomber line; twelve arms (beam, stern, head-on x 1.0, 1.15, 1.3, 1.5); a win is 16, balance 10 survivors; unflyable from 4 fallen; the jet default",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on"]) && J(T.FACTORS) === J([1, 1.15, 1.3, 1.5]) &&
    J(T.ARMS) === J(T.KINDS.flatMap((k) => T.FACTORS.map((f) => `${k}-${f}`))) && T.ARMS.every((a) => a === `${T.ARM_SPECS[a].kind}-${T.ARM_SPECS[a].factor}`) && T.WIN === 16 && T.BALANCE === 10 && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && path.basename(T.OUT) === "bomber-radius-sweep.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-RADIUS-SWEEP.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7601-7632/.test(note) && /at least 16 of the beam's 32 bombers down/.test(note) && /\*\*1\.0\*\* \(as it is\), \*\*1\.15\*\*, \*\*1\.3\*\* and \*\*1\.5\*\*/.test(note) && /minus 2/.test(note) && /at least 10 of the 96 bombers survive/.test(note));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), bs = Object.fromEntries(["beam", "stern", "head-on"].flatMap((k) => [[`${k}-1`, BS.flyArm(15, `${k}-base`)], [`${k}-1.5`, BS.flyArm(15, `${k}-radii`)]]));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the 1.0 and 1.5 arms end as the spheres round's BASE and RADII; from 1.15 up every bomber goes down with no jet lost; the radius each arm flies is its factor's",
    Object.entries(bs).every(([a, g]) => { const f = all.find((x) => x.arm === a); return f.bomberStatus === g.bomberStatus && J(f.jets) === J(g.fighters); }) &&
    J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.jets.map((s) => s[0]).join("")}`)) === J("beam-1:a:ddd beam-1.15:d:aaa beam-1.3:d:aaa beam-1.5:d:aaa stern-1:a:ddd stern-1.15:d:aaa stern-1.3:d:aaa stern-1.5:d:aaa head-on-1:d:ada head-on-1.15:d:aaa head-on-1.3:d:aaa head-on-1.5:d:aaa".split(" ")) &&
    T.FACTORS.every((f) => Math.abs(T.armArena(15, `beam-${f}`).arena.crafts[0].bomber.parts[0].radius - 0.9849012775842044 * f) < 1e-12) && J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: ["airborne"] }));
const D0 = { "beam-1": 2, "beam-1.15": 10, "beam-1.3": 18, "beam-1.5": 29, "stern-1": 27, "stern-1.15": 29, "stern-1.3": 30, "stern-1.5": 32, "head-on-1": 22, "head-on-1.15": 25, "head-on-1.3": 26, "head-on-1.5": 30 };
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], o.fell && o.fell[a] ? { fell: o.fell[a] } : {}));
const Ry = T.reading(W()), Rb = T.reading(W({ "head-on-1.3": 31 })), Rn = T.reading(W({ "beam-1.15": 15, "beam-1.3": 12, "beam-1.5": 15 })), Rs = T.reading(W({ "beam-1.15": 16 }));
const Rv = T.reading(W().filter((f) => !(f.arm === "stern-1.3" && f.seed === 31)));
ok("the readings: the beam winning from 1.3 (18), growing, with 22 survivors there, names 1, 3 and 4 (1.3) and not 2; head-on 31 at 1.3 leaves 17 survivors, still balanced; 15, 12, 15 is no win and a drop of 3; 1.15 at 16 wins and becomes the smallest (26 survivors); a beam already won at 1.0 does not make 1.0 the factor (the smallest is sought from 1.15); 31 fights VOID everything",
    Ry.r1 === "1.3 WINS THE BEAM" && Ry.r2 === "NOT SHOWN" && Ry.r3 === "THE BEAM GROWS WITH THE RADIUS" && Ry.r4 === "A BALANCED FACTOR EXISTS (1.3)" && Ry.smallest === 1.3 && Ry.survivorsAt === 22 && J(T.report(W())) === J(Ry.per) && T.report(W())["beam-1.3"].shotDown === 18 &&
    Rb.survivorsAt === 17 && Rb.r4 === "A BALANCED FACTOR EXISTS (1.3)" && Rn.r1 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && Rn.smallest === null && Rs.r2 === "1.15 WINS THE BEAM" && Rs.smallest === 1.15 && Rs.survivorsAt === 26 && T.reading(W({ "beam-1": 20 })).smallest === 1.3 &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rb, Rn, Rs].map((r) => [r.r1, r.r2, r.r3, r.r4, r.smallest, r.survivorsAt])));
{
    const Rt = T.reading(W({ "beam-1.3": 18, "stern-1.3": 32, "head-on-1.3": 32 })), Rf = T.reading(W({ "head-on-1.3": 24, fell: { "head-on-1.3": 4 } }));
    ok("balance and the unflyable rule: at 1.3 with 18, 32 and 32 down 14 survive, balanced; with 30, 32 and 32 only 4, not balanced; a fallen head-on 1.3 arm VOIDs reading 4 only (1 and 3 stand)",
        Rt.survivorsAt === 14 && Rt.r4 === "A BALANCED FACTOR EXISTS (1.3)" && T.reading(W({ "beam-1.3": 30, "stern-1.3": 32, "head-on-1.3": 32 })).r4 === "NOT SHOWN" &&
        Rf.r4 === "VOID (UNFLYABLE)" && Rf.r1 === "1.3 WINS THE BEAM" && Rf.r3 === "THE BEAM GROWS WITH THE RADIUS");
}
const src = noComments(fs.readFileSync(path.join(HERE, "bomberRadiusSweep.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("1.0 flies with the option unset; refuses to fly twice; this gate flies no seed of the round", /bomberRadiusScale: S\.factor === 1 \? null : S\.factor/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
