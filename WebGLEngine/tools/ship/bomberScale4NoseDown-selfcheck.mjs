// WebGLEngine/tools/ship/bomberScale4NoseDown-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4NoseDown.mjs (docs/BOMBER-SCALE4-NOSEDOWN.md). Run: node tools/ship/bomberScale4NoseDown-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   D1 the attitude term's sign flipped                        -> 2 red (the split row, seed 15)
//   D2 the window's closing test dropped                       -> 2 red (seed 15, the source row)
//   D3 the height asked taken against the jet AFTER the step   -> 2 red (seed 15, the source row)
//   D4 the split threshold halved to 0.04                      -> 2 red (the constants row, the readings row)
//   D5 reading 3 without BASE's condition                      -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4NoseDown.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632]];
ok("!! seeds 3701-3732, fresh in the bomber line; BASE and SHARP; the re-run's window (350 m) and check (99%); split 0.08 rad; asked -10 m", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3701 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "sharp"]) && T.WINDOW_M === 350 && T.AGREE === 0.99 && T.SPLIT === 0.08 && T.ASK_M === -10 && path.basename(T.OUT) === "bomber-scale4-nosedown.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-NOSEDOWN.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3701-3732/.test(note) && /at most -0\.08 rad and its size is at least twice/.test(note) && /at most -10 m/.test(note) && /at least \*\*99%\*\*/.test(note));
const { arena } = SH.armArena(15, "base"), jet = arena.crafts[1], st = (o) => F.createState({ pos: [0, 0, 1000], speed: 170, ...o });
const a0 = T.splitOf(st({}), jet.spec, 0.05), a1 = T.splitOf(st({ pitch: 0.03 }), jet.spec, 0.05), a2 = T.splitOf(st({ gamma: -0.04, pitch: -0.04 }), jet.spec, 0.05);
ok("!! the split: nose up 0.03 at the same path raises the attitude term 0.03; a path 0.04 down with the nose along it keeps the attitude and lowers nothing else; the two terms always sum to the pitch error",
    Math.abs(a1.attitude - a0.attitude - 0.03) < 1e-6 && Math.abs(a2.attitude - a0.attitude) < 1e-6 && [a0, a1, a2].every((s) => Math.abs(s.path + s.attitude - 0.05) < 1e-12), J([a0, a1, a2]));
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(two.map((f) => [f.agree, f.checked, f.win.length])) === J([[328, 328, 159], [595, 595, 163]]) &&
    J(R15.per) === J({ base: { agree: 328, checked: 328, winTicks: 159, pitch: 0.0467, path: 0.01, attitude: 0.0366, dz: 4.3495, climb: -0.8734, asked: 90 }, sharp: { agree: 595, checked: 595, winTicks: 163, pitch: -0.0953, path: -0.1172, attitude: 0.0117, dz: -1.3914, climb: -12.1627, asked: -90 } }), J(R15.per));
const w = (path, attitude, asked) => ({ id: 1, pitch: path + attitude, path, attitude, dz: 0, climb: 0, asked });
const fz = (b, s, ag = 100) => [{ arm: "base", agree: 100, checked: 100, win: [b] }, { arm: "sharp", agree: ag, checked: 100, win: [s] }];
const Rp = T.reading(fz(w(0, 0, 0), w(-0.12, -0.02, -20))), Ra = T.reading(fz(w(0, 0, 0), w(-0.02, -0.12, 0))), Rn = T.reading(fz(w(0, 0, 0), w(-0.07, 0, 0))), Rmix = T.reading(fz(w(0, 0, 0), w(-0.1, -0.06, 0)));
const Rb = T.reading(fz(w(0, 0, -15), w(-0.12, 0, -20))), Rv = T.reading(fz(w(0, 0, 0), w(-0.12, 0, -20), 98));
ok("the readings as registered: path low, nose below the path, -0.07 NOT SHOWN, a mix under twice NOT SHOWN either way; asked to descend only when BASE is not; 98% VOIDs every reading",
    Rp.r1 === "THE PATH POINTS LOW" && Rp.r2 === "NOT SHOWN" && Rp.r3 === "IT IS ASKED TO DESCEND" && Ra.r2 === "THE NOSE SITS BELOW THE PATH" && Ra.r1 === "NOT SHOWN" && Rn.r1 === "NOT SHOWN" &&
    Rmix.r1 === "NOT SHOWN" && Rmix.r2 === "NOT SHOWN" && Rb.r3 === "NOT SHOWN" && Rb.r1 === "THE PATH POINTS LOW" && !Rv.valid && Rv.r1 === "VOID" && Rv.r2 === "VOID" && Rv.r3 === "VOID" &&
    T.report(fz(w(0, 0, 0), w(-0.12, -0.02, -20))).sharp.path === -0.12, J([Rp, Ra.r2, Rmix, Rb.r3, Rv.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4NoseDown.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the re-run's recorder and closing test, imported; the check against the arena's own decision; the height asked against the tick-start altitude; refuses to fly twice; no seed of the round flown here",
    /N1\.noseOf\(c\.state, b\.state, BM\.partCentres\(b\.bomber, b\.state\), c\.gun, c\.spec, c\.guide\)/.test(src) && /n\.range <= WINDOW_M && N2\.closingOf\(/.test(src) && /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) &&
    /c\.last\.target\.altitude - t\.z/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
