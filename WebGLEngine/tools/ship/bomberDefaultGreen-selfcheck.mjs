// WebGLEngine/tools/ship/bomberDefaultGreen-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDefaultGreen.mjs (docs/BOMBER-DEFAULT-GREEN.md). Run: node tools/ship/bomberDefaultGreen-selfcheck.mjs (seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   G1 NEW-S4 flown against regular gunners -> 1 red (the conditions row only: head-on on seed 15 the gunners change nothing, as the reach rounds found)
//   G2 reading 1 at 2 fewer rams -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberDefaultGreen.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1332], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1832], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132], [5201, 5232], [5301, 5332], [5401, 5432]], mine = Array.from({ length: 32 }, (_, i) => 5501 + i);
ok("!! seeds 5501 onward (32), fresh in the bomber line; the conditions as registered", J(T.SEEDS) === J(mine) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b) && !(s >= 5501 && s <= 5764 && !mine.includes(s))) && J(T.CONDS) === J({ "old-s2": { kind: "head-on", scale: 2, gunners: "green", jet: "fighting" }, "new-s2": { kind: "head-on", scale: 2, gunners: "green" }, "old-s4": { kind: "head-on", scale: 4, gunners: "green", jet: "fighting" }, "new-s4": { kind: "head-on", scale: 4, gunners: "green" } }) && path.basename(T.OUT) === path.basename(T.OUT));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs/BOMBER-DEFAULT-GREEN.md"), "utf8");
ok("the registration says the same", new RegExp("Fresh seeds \\*{0,2}5501-").test(note));
const row = (f) => [f.bomberStatus, f.hits, f.fighters.map((x) => [x.status, x.fired])], seen = T.ARMS.map((a) => row(T.flyArm(15, a)));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(seen) === J([["collided",[{"jet":2,"hit":"bomber"}],[["collided",15],["airborne",9],["airborne",16]]],["airborne",[],[["destroyed",24],["airborne",0],["airborne",21]]],["collided",[{"jet":4,"hit":"bomber"}],[["airborne",9],["airborne",0],["collided",27]]],["destroyed",[],[["airborne",24],["airborne",25],["airborne",22]]]]), J(seen));
const sm = (shot, ram, lost, jj = 0, n = 32) => ({ of: n, shotDown: shot, rammed: ram, jetBomber: ram, jetJet: jj, toGunners: lost, collided: ram + jj, fired: 100, medDownAt: 20 });
const fake = (per) => T.ARMS.flatMap((a) => { const S = per[a]; return Array.from({ length: 32 }, (_, i) => ({ arm: a, bomberStatus: i < S[0] ? "destroyed" : i < S[0] + S[1] ? "collided" : "airborne", downAt: 20, hits: i >= S[0] && i < S[0] + S[1] ? [{ jet: 2, hit: "bomber" }] : [], fighters: [0, 1, 2].map((k) => ({ status: i * 3 + k < S[2] ? "destroyed" : "airborne", fired: 5 })) })); });
const R = T.reading(fake({ "old-s2": [20, 8, 0], "new-s2": [26, 4, 0], "old-s4": [18, 10, 0], "new-s4": [24, 8, 13] }));
ok("the readings, NEW against OLD of the same scale: S2 rams less (8 to 4) and gunfire wins (26); S4 rams 2 fewer (not 3), gunfire wins (24), the gunners take 13 more jets", R.valid && R.s2.r1 === "THE NEW JET RAMS LESS" && R.s2.r2 === "GUNFIRE WINS" && R.s4.r1 === "NOT SHOWN" && R.s4.r2 === "GUNFIRE WINS" && R.s4.r4 === "THE GUNNERS TAKE MORE JETS" && R.s2.r4 === "NOT SHOWN", J([R.s2, R.s4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberDefaultGreen.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the plain fight, imported; refuses to fly twice; this gate flies no seed of the round", /DF\.flyPlain\(seed, CONDS\[arm\]\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|flyPlain)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))) && typeof T.report === "function");
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
