// WebGLEngine/tools/ship/bomberDefaultCollisions-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDefaultCollisions.mjs (docs/BOMBER-DEFAULT-COLLISIONS.md). Run: node tools/ship/bomberDefaultCollisions-selfcheck.mjs (seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 DEFAULT SPACED not spaced -> 2 red (conditions, seed 15)
//   G2 reading 1 at 4 fewer -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberDefaultCollisions.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1332], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1832], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132], [5201, 5232], [5301, 5332], [5401, 5432]], mine = Array.from({ length: 64 }, (_, i) => 5701 + i);
ok("!! seeds 5701 onward (64), fresh in the bomber line; the conditions as registered", J(T.SEEDS) === J(mine) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b) && !(s >= 5501 && s <= 5764 && !mine.includes(s))) && J(T.CONDS) === J({ "default": { kind: "head-on", scale: 2, gunners: "regular" }, "default-spaced": { kind: "head-on", scale: 2, gunners: "regular", spaced: true } }) && path.basename(T.OUT) === path.basename(T.OUT));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs/BOMBER-DEFAULT-COLLISIONS.md"), "utf8");
ok("the registration says the same", new RegExp("Fresh seeds \\*{0,2}5701-").test(note));
const row = (f) => [f.bomberStatus, f.hits, f.fighters.map((x) => [x.status, x.fired])], seen = T.ARMS.map((a) => row(T.flyArm(15, a)));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(seen) === J([["airborne",[],[["destroyed",24],["destroyed",0],["destroyed",21]]],["airborne",[],[["destroyed",24],["destroyed",0],["destroyed",15]]]]), J(seen));
const fake = (per) => T.ARMS.flatMap((a) => { const S = per[a]; return Array.from({ length: 64 }, (_, i) => ({ arm: a, bomberStatus: i < S[0] ? "destroyed" : i < S[0] + S[1] ? "collided" : "airborne", downAt: 20, hits: [...(i >= S[0] && i < S[0] + S[1] ? [{ jet: 2, hit: "bomber" }] : []), ...(i < S[2] ? [{ jet: 3, hit: "jet" }] : [])], fighters: [{ status: "airborne", fired: 5 }] })); });
const R = T.reading(fake({ "default": [50, 8, 14], "default-spaced": [52, 3, 7] })), Rn = T.reading(fake({ "default": [50, 8, 10], "default-spaced": [40, 5, 5] }));
ok("the readings on 64 seeds: jet collisions at half and 6 fewer (14 to 7 yes; 10 to 5 is half but 5 fewer); 4 fewer rams; 48 shot down; 10 fewer down in all", R.valid && R.r1 === "SPACING CUTS THE JET COLLISIONS" && R.r2 === "SPACING CUTS THE RAMS" && R.r3 === "GUNFIRE WINS" && R.r4 === "NOT SHOWN" && Rn.r1 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rn.r4 === "IT COSTS THE KILL", J([R, Rn]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberDefaultCollisions.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the plain fight, imported; refuses to fly twice; this gate flies no seed of the round", /DF\.flyPlain\(seed, CONDS\[arm\]\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|flyPlain)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && typeof T.report === "function");
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
