// WebGLEngine/tools/ship/bomberDefaultBeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDefaultBeam.mjs (docs/BOMBER-DEFAULT-BEAM.md). Run: node tools/ship/bomberDefaultBeam-selfcheck.mjs (seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 NEW-S2 flown head-on -> 2 red (conditions, seed 15)
//   G2 reading 3 at 8 fewer -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberDefaultBeam.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1332], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1832], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132], [5201, 5232], [5301, 5332], [5401, 5432]], mine = Array.from({ length: 32 }, (_, i) => 5601 + i);
ok("!! seeds 5601 onward (32), fresh in the bomber line; the conditions as registered", J(T.SEEDS) === J(mine) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b) && !(s >= 5501 && s <= 5764 && !mine.includes(s))) && J(T.CONDS) === J({ "old-s2": { kind: "beam", scale: 2, gunners: "regular", jet: "fighting" }, "new-s2": { kind: "beam", scale: 2, gunners: "regular" }, "old-s4": { kind: "beam", scale: 4, gunners: "regular", jet: "fighting" }, "new-s4": { kind: "beam", scale: 4, gunners: "regular" } }) && path.basename(T.OUT) === path.basename(T.OUT));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs/BOMBER-DEFAULT-BEAM.md"), "utf8");
ok("the registration says the same", new RegExp("Fresh seeds \\*{0,2}5601-").test(note));
const row = (f) => [f.bomberStatus, f.hits, f.fighters.map((x) => [x.status, x.fired])], seen = T.ARMS.map((a) => row(T.flyArm(15, a)));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(seen) === J([["airborne",[],[["destroyed",0],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",0],["destroyed",0],["destroyed",0]]],["airborne",[],[["destroyed",0],["destroyed",0],["destroyed",0]]],["destroyed",[],[["destroyed",0],["destroyed",0],["airborne",67]]]]), J(seen));
const fake = (per) => T.ARMS.flatMap((a) => { const S = per[a]; return Array.from({ length: 32 }, (_, i) => ({ arm: a, bomberStatus: i < S[0] ? "destroyed" : i < S[0] + S[1] ? "collided" : "airborne", downAt: 20, hits: i >= S[0] && i < S[0] + S[1] ? [{ jet: 2, hit: "bomber" }] : [], fighters: [0, 1, 2].map((k) => ({ status: i * 3 + k < S[2] ? "destroyed" : "airborne", fired: 5 })) })); });
const R = T.reading(fake({ "old-s2": [0, 0, 90], "new-s2": [2, 0, 96], "old-s4": [10, 0, 60], "new-s4": [3, 0, 80] }));
ok("the readings, NEW against OLD of the same scale: S2 neither rams less nor wins (2 down), S4 costs the kill (10 to 3) and the gunners take 20 more jets", R.valid && R.s2.r1 === "NOT SHOWN" && R.s2.r2 === "NOT SHOWN" && R.s4.r3 === "IT COSTS THE KILL" && R.s4.r4 === "THE GUNNERS TAKE MORE JETS" && R.s2.r4 === "NOT SHOWN", J([R.s2, R.s4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberDefaultBeam.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the plain fight, imported; refuses to fly twice; this gate flies no seed of the round", /DF\.flyPlain\(seed, CONDS\[arm\]\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|flyPlain)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && typeof T.report === "function");
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
