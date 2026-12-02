// WebGLEngine/render/modelRigs-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): F1 findKnown case-sensitive 1 | F2 the name answered as the url 1 | F3 a null entry read 1.
//
// Run: node render/modelRigs-selfcheck.mjs      (~0.05 s; 48 ms alone in the shared record, 2026-11-30)
//
// THE PARTS MAPS AND THE CAPITAL-SHIP BUDGET (render/modelRigs.mjs, render/planeModelsCore.mjs budgetFor; the gate plan is docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 4, registered before the code):
//   1  THE RIGS      every rig is well formed against the capital ship's own seats (checkRig); the suggested rig drives the three main turrets fore to aft (main-a, main-b, main-c), three barrels each, and one exhaust;
//                    its credit line is the one the model's page asks for, word for word; its facing is 180 (the model's bow is at -X)
//   2  MATCHING      a model with every required name gets the rig (extra names do not matter); one name short gets none, and missingNames names it; checkRig catches its own faults
//   3  THE BUDGET    the capital budget: ok to 1,000,000, a warning to 2,000,000, refused over; the suggested model's 913,297 triangles are ok there and refused by the sub's; budgetFor with the sub's budget is the sub's
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): G1 a rig on some of its names 1 | G2 nodeKey keeps the dots 1 | G3 the fore turrets' seats swapped 2 | G4 the credit line cut 1 |
//   G5 the facing 0 1 | G6 checkRig blind to seats 1 | G7 the capital warn level 3,000,000 1 | G8 budgetFor's own path for the sub's budget 1 | G9 the exhaust not required 2.
//   FIRST PASS: G6 went 0 red -- the fault row's /main-z/ also matched the other failures that name the bad turret; it asks for the seat message itself now.
// FIRST RUN (the gate's own error): a row counted 23 required names; the rig requires 17 (7 turret bodies, 9 barrels, 1 exhaust). The same wrong 23 was said to Keith in chat before this gate existed.
"use strict";
import * as R from "./modelRigs.mjs";
import * as P from "./planeModelsCore.mjs";
import * as C from "./subModelsCore.mjs";
import * as CS from "../physics/mechanics/capitalShip.mjs";

let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify;
const seatIds = CS.createCapitalShip().seats.map((s) => s.id);

console.log("modelRigs-selfcheck -- the parts maps and the capital-ship budget\n");
console.log("1. THE RIGS");
ok("!! every rig is well formed against the capital ship's own seats", holds(() => R.RIGS.length >= 1 && R.RIGS.every((r) => checkOk(r))), J(R.RIGS.map((r) => R.checkRig(r, seatIds).failures)));
function checkOk(r) { return R.checkRig(r, seatIds).ok; }
const Y = R.RIGS[0];
ok("!! the suggested rig drives the three main turrets FORE TO AFT (main-a, main-b, main-c), three barrels each, and one exhaust node", holds(() => J(Y.turrets.map((t) => t.seat)) === J(["main-a", "main-b", "main-c"]) && Y.turrets.every((t) => t.barrels.length === 3 && t.body.length >= 2) && Y.exhaust.length === 1));
ok("!! its credit line is the model page's own, word for word, and it is CC-BY-4.0 by DJ-CheeF", Y.credit === 'This work is based on "Space Battleship Yamato 2205" (https://sketchfab.com/3d-models/space-battleship-yamato-2205-526cf6c315dd4056848f1431140d1965) by DJ-CheeF (https://sketchfab.com/DJ_CheeF) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)' && Y.licence === "CC-BY-4.0" && Y.author === "DJ-CheeF");
ok("its facing is 180 and its up axis y (the model's bow is at -X, Y up), and it requires every part node it names, 17 in all (7 turret bodies, 9 barrels, 1 exhaust)", Y.yaw === 180 && Y.up === "y" && Y.requires.length === 17 && new Set(Y.requires).size === 17);
console.log("\n2. MATCHING");
{
    const all = [...Y.requires, "Sketchfab_model", "root", "Object_4"], short = Y.requires.slice(1);
    ok("!! a model with every required name gets the rig, whatever else it has", R.matchRig(all) === Y);
    ok("!! a model ONE name short gets no rig, and missingNames names that one", R.matchRig(short) === null && J(R.missingNames(Y, short)) === J([Y.requires[0]]));
    ok("no names, no rig", R.matchRig([]) === null);
    const loaded = Y.requires.map((nm) => nm.replace(/\s/g, "_").replace(/[\[\].:\/]/g, ""));   // what three.js's GLTFLoader leaves (PropertyBinding.sanitizeNodeName)
    ok("!! the names AS THE LOADER LEAVES THEM (dots and the other reserved characters removed) match too: NO1-Shock.001_Cube.012_15 is NO1-Shock001_Cube012_15", loaded.includes("NO1-Shock001_Cube012_15") && R.matchRig(loaded) === Y && R.missingNames(Y, loaded).length === 0 && R.nodeKey("a b.c:d/e[f]") === "a_bcdef");
    const bad = { ...Y, turrets: [{ seat: "main-z", body: ["a"], barrels: [] }, Y.turrets[0], Y.turrets[0]], exhaust: ["nowhere"], credit: "nobody", yaw: 45, up: "x", licence: " " }, f = R.checkRig(bad, seatIds).failures.join(" | ");
    ok("!! checkRig catches its faults: an unknown seat, a seat driven twice, no barrels, a part not required, an exhaust not required, no licence, a credit without the author, licence and source, a bad facing and up axis",
        /seat "main-z" is not a seat/.test(f) && /driven twice/.test(f) && /body and barrels/.test(f) && /a is not in requires/.test(f) && /exhaust nowhere/.test(f) && /no licence/.test(f) && /name the author/.test(f) && /name the source/.test(f) && /facing 45/.test(f) && /up x/.test(f), f.slice(0, 300));
}
console.log("\n3. THE BUDGET");
ok("!! the capital budget: 1,000,000 ok, 1,000,001 a warning, 2,000,000 a warning, 2,000,001 refused", J(P.CAPITAL_TRIANGLES) === J({ ok: 1000000, warn: 2000000 }) && P.budgetFor(1000000, P.CAPITAL_TRIANGLES).level === "ok" && P.budgetFor(1000001, P.CAPITAL_TRIANGLES).level === "warn" && P.budgetFor(2000000, P.CAPITAL_TRIANGLES).level === "warn" && P.budgetFor(2000001, P.CAPITAL_TRIANGLES).level === "refuse");
ok("!! the suggested model's 913,297 triangles are ok under the capital budget and refused under the sub's", P.budgetFor(913297, P.CAPITAL_TRIANGLES).level === "ok" && P.budgetFor(913297).level === "refuse");
ok("!! the sub's budget is unchanged and budgetFor with it IS triangleBudget", J(C.TRIANGLES) === J({ ok: 150000, warn: 500000 }) && [0, 150000, 150001, 500000, 500001, -1, 2.5].every((k) => J(P.budgetFor(k)) === J(C.triangleBudget(k))));
ok("a count that is not a whole number is refused under the capital budget too", P.budgetFor(-1, P.CAPITAL_TRIANGLES).level === "refuse" && P.budgetFor(1.5, P.CAPITAL_TRIANGLES).level === "refuse");
ok("reportLines names the rig and says it carries no model content", /Yamato 2205 by DJ-CheeF/.test(R.reportLines()[0]) && /no model content/.test(R.reportLines()[0]));
{   // 2026-11-30 (definitionGates): findKnown by name
    const file = R.RIGS[0].file, hit = R.findKnown([{ name: "other.glb", url: "/a" }, { name: file.toUpperCase(), url: "/lib/y.glb" }]);
    ok("findKnown: a library asset named as a rig's known file in any letter case is that rig's, with the asset's url and name; none, a non-list and a nameless entry are null",
        holds(() => hit.rig === R.RIGS[0] && hit.url === "/lib/y.glb" && hit.name === file.toUpperCase() && R.findKnown([{ name: "other.glb", url: "/a" }]) === null && R.findKnown(null) === null && R.findKnown([{ url: "/x" }, null]) === null), JSON.stringify(hit && { url: hit.url, name: hit.name }));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
