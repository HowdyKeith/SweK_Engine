// WebGLEngine/tools/ship/bomberScale2Rams-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale2Rams.mjs (docs/BOMBER-SCALE2-RAMS.md). Run: node tools/ship/bomberScale2Rams-selfcheck.mjs (~8 s; seeds 15 and 11 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   X1 what a jet hit inverted (bomber <-> jet)                       -> 1 red (seed 11)
//   X2 the break flag looked up in the next attack, not this one      -> 1 red (seed 11)
//   X3 the check's tolerance of one dropped to none                  -> 1 red (the readings row)
//   X4 "after the first" made "the first or later"                   -> 1 red (the readings row)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale2Rams.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932]];
ok("!! seeds 5001-5032, fresh in the bomber line; BASE-S2 and PITCH-S2", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base-s2", "pitch-s2"]) && path.basename(T.OUT) === "bomber-scale2-rams.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE2-RAMS.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 5001-5032/.test(note) && /to within one either way/.test(note) && /an attack after the first/.test(note));
const s15 = T.ARMS.map((a) => T.flyArm(15, a)), s11 = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! seeds 15 and 11 as flown when this gate was written (seen before the round, said in the RESULT): no collision on 15; on 11 PITCH-S2's jets 2 and 4 hit each other while extending, after a break in their first attack",
    J(s15.map((f) => [f.bomberStatus, f.hits])) === J([["destroyed", []], ["destroyed", []]]) && J(s11.map((f) => [f.bomberStatus, f.hits])) ===
    J([["destroyed", []], ["destroyed", [{ t: 40.87, jet: 2, hit: "jet", k: 1, mode: "extend", range: 2438.7, closing: 29.66, dz: 1.83, broke: true }, { t: 40.87, jet: 4, hit: "jet", k: 1, mode: "extend", range: 2444.36, closing: 30.57, dz: 1.78, broke: true }]]]), J(s11.map((f) => f.hits)));
const h = (hit, k, broke) => ({ t: 1, jet: 2, hit, k, mode: "attack", range: 5, closing: 80, dz: -1, broke });
const fz = (bh, jj, rammed, base = { hits: [h("bomber", 1, false)], rammed: 1 }) => [{ arm: "base-s2", bomberStatus: "x", hits: base.hits }, ...Array.from({ length: base.rammed }, () => ({ arm: "base-s2", bomberStatus: "collided", hits: [] })),
    { arm: "pitch-s2", bomberStatus: "x", hits: [...bh, ...jj] }, ...Array.from({ length: rammed }, () => ({ arm: "pitch-s2", bomberStatus: "collided", hits: [] }))];
const R = T.reading(fz([h("bomber", 2, true), h("bomber", 1, true)], [h("jet", 1, false), h("jet", 1, false)], 2)), Rn = T.reading(fz([h("bomber", 1, false), h("bomber", 1, true), h("bomber", 1, false)], [h("jet", 1, false)], 3));
const Rv = T.reading(fz([h("bomber", 2, true)], [], 3)), Rt = T.reading(fz([h("bomber", 2, true)], [], 2));
ok("the readings: jets on jets at as many as on the bomber; the re-attack and the break at half; 1 of 3 is NOT SHOWN; bomber collisions off the rammed count by two VOID, by one stand",
    R.r1 === "THE JETS HIT EACH OTHER" && R.r2 === "THE RAMS COME ON THE RE-ATTACK" && R.r3 === "THE BREAK HAD FIRED" && Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" &&
    !Rv.valid && Rv.r1 === "VOID" && Rt.valid && R.per["pitch-s2"].medClosing === 80 && R.per["pitch-s2"].jetJet === 2 && T.report(fz([h("bomber", 2, true)], [], 1))["pitch-s2"].reattack === 1, J([R, Rn, Rv.valid, Rt.valid]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale2Rams.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the reach round's arenas; the break test is the pursuit's own on the craft's guide; refuses to fly twice; this gate flies no seed of the round",
    /PR\.armArena\(seed, arm\)/.test(src) && /D\.pursuit\(c\.state, CB\.aimState\(c, b\), c\.spec, c\.guide\)\.breaking/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
