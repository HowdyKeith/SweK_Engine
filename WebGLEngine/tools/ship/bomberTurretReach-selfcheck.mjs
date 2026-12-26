// WebGLEngine/tools/ship/bomberTurretReach-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTurretReach.mjs (docs/BOMBER-TURRET-REACH.md).
// Run: node tools/ship/bomberTurretReach-selfcheck.mjs      (~230-600 ms alone, measured 230-251 ms at v4953 and 419-718 ms before it; it runs seed 9 only, no seed of the grid, and reads no record)
// SABOTAGED 2026-12-09, before the grid was run, each restored after:
//   R1 the offset in the world's frame, not the bomber's     -> 2 red
//   R2 the target's gun left firing                           -> 1 red
//   R3 the reach read at 20 s, not 10                         -> 2 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberTurretReach.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { worldToBody } from "../../physics/mechanics/rigidBody6dof.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
ok("!! seeds 1301-1303, the nine ranges 150-600 m, the seven directions, 60 s cap, reach at 10 s", J(T.SEEDS) === J([1301, 1302, 1303]) && J(T.RANGES) === J([150, 200, 250, 300, 350, 400, 450, 500, 600]) &&
    J(Object.keys(T.DIRECTIONS)) === J(["behind level", "behind 30 up", "behind 45 up", "above", "abeam level", "behind 45 down", "below"]) && T.CAP === 60 && T.REACH_KILL_S === 10 &&
    Object.values(T.DIRECTIONS).every((v) => Math.abs(Math.hypot(...v) - 1) < 1e-12));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-TURRET-REACH.md"), "utf8");
ok("the registration says the same", /1301, 1302 and 1303/.test(note) && /150, 200, 250, 300, 350, 400, 450, 500 and 600 m/.test(note) && /within 10 s/.test(note) && /capped at 60 s/.test(note));

console.log("\n2. THE PLACEMENT (seed 9's bomber)");
const st = BF.build(9, "head-on").arena.crafts[0].state;
const back = (dir, r) => { const p = T.placeOf(st, dir, r); return worldToBody(st.q, [p[0] - st.pos[0], p[1] - st.pos[1], p[2] - st.pos[2]]); };
ok("!! every direction lands where it says in the BOMBER's frame, at its range", Object.values(T.DIRECTIONS).every((d) => back(d, 300).every((v, i) => Math.abs(v - 300 * d[i]) < 1e-9)));
ok("'above' is above the bomber in the world too (the bomber flies nearly level)", T.placeOf(st, T.DIRECTIONS.above, 300)[2] - st.pos[2] > 290);

console.log("\n3. TWO CELLS (seed 9, not a grid seed)");
const near = T.holdTarget(9, T.DIRECTIONS.above, 250), far = T.holdTarget(9, T.DIRECTIONS.above, 600);
ok("!! seed 9 as run when this gate was written: 250 m above is killed in 17.967 s (20 hits); 600 m above is not hit in 60 s", near.killS === 17.967 && near.taken === 20 && far.killS === null && far.taken === 0, J([near, far]));
const close = T.holdTarget(9, T.DIRECTIONS["behind level"], 150, 5);
ok("!! the held target never fires, even dead astern at 150 m", near.fired === 0 && far.fired === 0 && close.fired === 0, J([near.fired, far.fired, close.fired]));

console.log("\n4. THE READING (planted)");
const cells = []; for (const dn of Object.keys(T.DIRECTIONS)) for (const r of T.RANGES) for (const s of T.SEEDS) cells.push({ direction: dn, range: r, seed: s, killS: r <= 300 ? 5 + (dn === "above" && r === 300 && s === 1301 ? 20 : 0) : r === 350 ? 12 : null });
const R = T.reading(cells);
ok("the median over seeds (one slow seed does not move it); not killed is never; the reach is the largest range killed within 10 s", R.table.above[300] === 5 && R.table.above[350] === 12 && R.table.above[400] === Infinity && R.reach.above === 300);

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberTurretReach.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to run again once its record exists; it silences the target's gun", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && /tgt\.fires = false/.test(src));
ok("this gate runs no grid seed", ![...me.matchAll(/(?:holdTarget|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
