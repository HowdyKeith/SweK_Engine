// WebGLEngine/tools/ship/bomberScale4PassHeight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4PassHeight.mjs (docs/BOMBER-SCALE4-PASSHEIGHT.md; since its VOID first run, the re-run docs/BOMBER-SCALE4-PASSHEIGHT2.md). Run: node tools/ship/bomberScale4PassHeight-selfcheck.mjs (~5 s; seed 15 only, no seed of the diagnostic).
// SABOTAGED 2026-12-21, before the diagnostic was run, each restored after:
//   H1 the height measured the other way up                      -> 3 red (relate, seed 15, the reading)
//   H2 the commanded height ignores the vertical pass             -> 1 red (seed 15 as flown)
//   H3 a ram not recorded as one                                  -> 3 red (the check, seed 15, the reading)
//   H4 the sideways offset taken from the wrong axis              -> 2 red (relate, seed 15)
// RE-RUN, 2026-12-21, before the re-run was run:
//   H5 the late-ram credit removed (the first run's defect)       -> 1 red (the first run's defect is gone)
//   H3 re-planted on the corrected code (an open pass's ram not recorded) -> 3 red (the check, seed 15, the reading)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4PassHeight.mjs";
import * as SV from "./bomberScale4Vertical.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132]];
ok("!! the re-run's seeds 3201-3232, fresh in the bomber line (the first run's 3101-3132 among the used); the vertical round's arms; the pass from 650 m, the window from 350 m; late rams credited within 0.2 s", T.LATE_RAM_S === 0.2 && J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.ARMS === SV.ARMS && T.OPEN_M === 650 && T.WINDOW_M === 350);
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-PASSHEIGHT.md"), "utf8"), note = noteRaw.replace(/\s+/g, " "), note2Raw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-PASSHEIGHT2.md"), "utf8"), note2 = note2Raw.replace(/\s+/g, " ");
ok("the registrations say the same: the first run's diagnostic, and the re-run's one correction and fresh seeds", /NO CHANGE TO THE FIGHT/.test(note) && /within 650 m and closing/.test(note) && /Fresh seeds 3201-3232/.test(note2) && /within \*\*0\.2 s\*\*/.test(note2) &&
    /bomber-scale4-passheight2\.json/.test(fs.readFileSync(path.join(HERE, "bomberScale4PassHeight.mjs"), "utf8")));
const g = T.relate([100, 30, 1010], [-150, 0, 0], [0, 0, 1000], [60, 0, 0]);
ok("!! relate: a jet 100 m ahead, 30 m to the bomber's left (+y), 10 m above, closing at 210 m/s", Math.abs(g.r - Math.hypot(100, 30, 10)) < 1e-9 && Math.abs(g.dz - 10) < 1e-12 && Math.abs(g.lateral - 30) < 1e-9 &&
    Math.abs(g.closing - 210 * 100 / g.r) < 1e-9, J(g));
const bq = { state: { pos: [0, 0, 1000], vel: [60, 0, 0] } }, jet = (x) => ({ state: { pos: [x, 0, 1000], vel: [-150, 0, 0], q: [1, 0, 0, 0], w: [0, 0, 0] }, spec: SV.armArena(15, "base").arena.crafts[1].spec, guide: SV.armArena(15, "base").arena.crafts[1].guide });
ok("commandedDz: in the window OVER asks +25 and UNDER -25; outside it, and in BASE, the pursuit's own target altitude less the bomber's", T.commandedDz("over", jet(300), bq) === 25 && T.commandedDz("under", jet(300), bq) === -25 &&
    Math.abs(T.commandedDz("over", jet(900), bq) - T.commandedDz("base", jet(900), bq)) < 1e-12 && Number.isFinite(T.commandedDz("base", jet(300), bq)) && T.commandedDz("base", jet(300), bq) !== 25);
const three = T.ARMS.map((a) => T.flyArm(15, a));
ok("!! the check holds on seed 15: every recorded ram is a collision with the bomber, and the other way round", three.every((f) => f.check.rams === f.check.collisions && f.check.rams === 1), J(three.map((f) => f.check)));
const pb = three[0].passes.find((p) => p.id === 4), po = three[1].passes.find((p) => p.id === 2), pu = three[2].passes.find((p) => p.id === 4);
ok("!! seed 15 as flown when this gate was written (seen early, said in the RESULT): BASE jet 4 rams at dz 6 m asked +94 (the break), climbing 0.9 m/s; OVER jet 2 rams at dz 0.3 asked +25; UNDER jet 4 rams at -2.2 asked -25",
    J(pb) === J({ id: 4, k: 1, dz650: 7.4, dz350: 4.8, dzClosest: 6, rClosest: 15.3, lateralClosest: 2.9, climb: 0.9, cmdDz: 94, tWindow: 1.7, rammed: true }) &&
    po.rammed && po.dzClosest === 0.3 && po.cmdDz === 25 && po.climb === 1.3 && pu.rammed && pu.dzClosest === -2.2 && pu.cmdDz === -25 && pu.climb === -4.6, J([pb, po, pu]));
const late = T.flyArm(3101, "base");
ok("!! the first run's defect is gone: seed 3101 BASE (a seed of the VOID first run, not of the re-run), whose ram the first recorder missed, now has its ram credited to the pass just ended",
    late.check.rams === late.check.collisions && late.check.collisions === 1 && late.passes.filter((p) => p.rammed).length === 1, J(late.check));
const R = T.reading(three);
ok("the reading: first passes, re-attacks and rammed passes apart; height gained from 350 m to the closest", R.per.over.first.passes === 3 && R.per.over.rammedOnly.passes === 1 && R.per.base.rammedOnly.dzClosest === 6 &&
    R.per.under.first.gained !== null && R.void === false, J(R.per.over.first));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4PassHeight.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the vertical round's arenas, imported; the commanded height is the pass's in its window and the pursuit's otherwise; refuses to run twice; this gate runs no seed of the diagnostic",
    /SV\.armArena\(seed, arm\)/.test(src) && /SV\.inWindow\(/.test(src) && /D\.pursuit\(c\.state, b\.state, c\.spec, c\.guide\)\.target\.altitude/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not run again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
