// WebGLEngine/render/shipModelsCore-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): S1 DRAFT_MAX 0.5 3 | S2 DRAFT_MAX itself refused 2 | S3 DEFAULT_CLASS renamed 5 | S4 an unknown ship keeping its name 2.
//
// Run: node render/shipModelsCore-selfcheck.mjs      (~0.04 s; 41 ms alone in the shared record, 2026-11-30)
//
// THE NUMBERS OF A DOWNLOADED SHIP ON battleship3d.html (render/shipModelsCore.mjs; the gate plan is docs/SHIP-GLB-MODEL-SWAP.md section 4, registered before the code):
//   1  THE CLASSES AND THE STORE  the four classes are the page's FLEET_DEF (names, lengths, order) and "default"; the store refuses an unknown class, an empty url, a bad up axis, a draft outside 0..0.6 and an empty
//                                 licence, and stores nothing then; it snaps the yaw, keeps the draft, resolves a class to its own entry, else default, else null; it persists through the injected storage
//   2  THE FRAME                  shipOrientation is the sub's orientation turned 180 degrees about +Y: a model whose nose is +X under the sub rules ends with its nose at -X (the page's bow), up stays +Y, for every up axis
//   3  THE FIT                    the longer horizontal side is len x 3 x 0.98; x and z are centred; the bottom is at the keel (-0.25) with draft 0 and lower by draft x the scaled height; a bad draft is refused
//   4  THE CUT                    segmentOf at every cell's middle and edges and outside the hull (clamped), the page's segment offsets, cutCounts' counts and its empty-segment warning
//   5  THE PAGE'S NUMBERS         CELL, KEEL_Y and the class lengths are battleship3d.html's own (read from its source), so the module cannot drift from the page
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): C1 the ship frame not turned 4 | C2 the turn about the wrong axis 6 | C3 the fit without the 0.98 3 | C4 the draft ignored 1 |
//   C5 the keel moved 3 | C6 segmentOf rounding 5 | C7 no clamp at the stern 1 | C8 the empty-segment warning dropped 1 | C9 the licence not required 1 | C10 the draft range unchecked above 4 | C11 resolve without
//   the default 1 | C12 the store key the sub's 1 | C13 the classes out of the page's order 2.
//   FIRST PASS: C11 went 0 red -- its row was evaluated before ok() could catch, so the null lookup threw and the gate died with no verdict; the row is a function now and goes red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./shipModelsCore.mjs";
import * as C from "./subModelsCore.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) < e, nearV = (a, b, e = 1e-9) => a.length === b.length && a.every((x, i) => near(x, b[i], e));
const mockStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };
const lic = { licence: "CC-BY-4.0" };

console.log("shipModelsCore-selfcheck -- a downloaded ship on battleship3d.html, its numbers\n");
console.log("1. THE CLASSES AND THE STORE");
ok("!! the classes are the page's four in FLEET_DEF's order and default; the lengths are 4, 3, 3, 2", J(S.SHIP_MODEL_CLASSES) === J(["CARRIER", "BATTLESHIP", "CRUISER", "DESTROYER", "default"]) && J(S.SHIP_LENGTHS) === J({ CARRIER: 4, BATTLESHIP: 3, CRUISER: 3, DESTROYER: 2 }));
ok("shipModelClass: a class is itself, anything else is default", S.shipModelClass("CRUISER") === "CRUISER" && S.shipModelClass("cruiser") === "default" && S.shipModelClass(undefined) === "default");
{
    const st = mockStorage(), s = S.makeShipModelStore(st);
    const bad = [s.set("SUB", { url: "a.glb", ...lic }), s.set("CRUISER", { url: "  ", ...lic }), s.set("CRUISER", { url: "a.glb", up: "x", ...lic }), s.set("CRUISER", { url: "a.glb", draft: 0.61, ...lic }), s.set("CRUISER", { url: "a.glb", draft: -0.01, ...lic }), s.set("CRUISER", { url: "a.glb", draft: "deep", ...lic }), s.set("CRUISER", { url: "a.glb", licence: "  " }), s.set("CRUISER", { url: "a.glb" })];
    ok("!! the store REFUSES an unknown class, an empty url, a bad up axis, a draft over 0.6 or under 0 or not a number, and an empty or missing licence -- and stores nothing", bad.every((r) => r.ok === false && typeof r.error === "string") && J(s.all()) === "{}" && !st.m.size, J(bad.map((r) => r.ok)));
    ok("the draft refusal names the range", /0 to 0\.6/.test(bad[3].error));
    const r = s.set("CRUISER", { url: " /m/cruiser.glb ", yaw: 100, up: "z", draft: "0.3", licence: "unknown" }), d = s.set("default", { url: "/m/any.glb", ...lic });
    ok("!! a good entry is stored: the url trimmed, the yaw snapped (100 -> 90), the draft a number (0.3), the name from the url, the author 'unknown', the licence 'unknown' allowed as a statement", r.ok && r.entry.url === "/m/cruiser.glb" && r.entry.yaw === 90 && r.entry.draft === 0.3 && r.entry.name === "cruiser.glb" && r.entry.author === "unknown" && r.entry.licence === "unknown" && d.ok && d.entry.draft === 0, J(r.entry));
    ok("!! resolve: a class with its own entry gets it, one without gets default, and with no default nothing (procedural)", holds(() => s.resolve("CRUISER").url === "/m/cruiser.glb" && s.resolve("CARRIER").url === "/m/any.glb" && (s.clear("default"), s.resolve("CARRIER") === null) && s.resolve("CRUISER").url === "/m/cruiser.glb"));
    ok("!! the store persists under its own key through the injected storage (a second store reads it back), and is not the sub store's key", st.m.has("swek.shipModels.v1") && S.STORE_KEY !== C.STORE_KEY && S.makeShipModelStore(st).get("CRUISER").draft === 0.3);
}
console.log("\n2. THE FRAME");
{
    const nose = [1, 0, 0], top = [0, 1, 0];
    ok("!! with up y and yaw 0, the model's +X nose goes to -X (the page's bow) and +Y stays +Y; z goes to -z (a proper turn, not a mirror)", nearV(C.applyMatrix(S.shipOrientation({}), nose), [-1, 0, 0]) && nearV(C.applyMatrix(S.shipOrientation({}), top), [0, 1, 0]) && nearV(C.applyMatrix(S.shipOrientation({}), [0, 0, 1]), [0, 0, -1]));
    let all = true;
    for (const up of C.UP_AXES) for (const yaw of [0, 90, 180, 270]) { const a = S.shipOrientation({ yaw, up }), b = C.orientationOf({ yaw, up }); for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const p = C.applyMatrix(a, v), q = C.applyMatrix(b, v); if (!nearV(p, [-q[0], q[1], -q[2]])) all = false; } }
    ok("!! for every up axis and facing, the ship frame is the sub frame turned 180 degrees about +Y (x and z negated, y kept)", all);
    const zUp = S.shipOrientation({ up: "z" });
    ok("a Z-up model's +Z ends up +Y and its +X nose at -X", nearV(C.applyMatrix(zUp, [0, 0, 1]), [0, 1, 0]) && nearV(C.applyMatrix(zUp, [1, 0, 0]), [-1, 0, 0]));
    ok("the matrix has no -0 entries", S.shipOrientation({ yaw: 90, up: "-z" }).every((v) => !Object.is(v, -0)));
}
console.log("\n3. THE FIT");
{
    const I = S.shipOrientation({}), b = { min: [-5, -1, -1], max: [5, 2, 1] };   // 10 long, 3 tall, its centre at y 0.5
    const p3 = S.placement(b, I, 3), p0 = S.placement(b, I, 4, 0), pd = S.placement(b, I, 3, 0.5);
    ok("!! the fit length is len x 3 x 0.98 (8.82 for three cells, 11.76 for four)", near(S.hullLength(3), 8.82) && near(S.hullLength(4), 11.76) && near(p3.scale, 0.882) && near(p3.length, 8.82) && near(p0.scale, 1.176), J([p3.scale, p0.scale]));
    ok("!! with draft 0 the scaled bottom is at the keel, y -0.25: the offset puts min y x scale + offset at -0.25", near(b.min[1] * p3.scale + p3.offset[1], -0.25) && near(p3.bottom, -0.25) && near(p3.height, 3 * 0.882));
    ok("!! a draft of 0.5 puts the bottom half the scaled height lower", near(pd.bottom, -0.25 - 0.5 * 3 * 0.882) && near(b.min[1] * pd.scale + pd.offset[1], pd.bottom));
    const off = { min: [10, 0, 4], max: [20, 1, 6] }, po = S.placement(off, I, 3);
    ok("!! an off-centre model is centred in x and z in the ship frame (its turned centre, -15 and -5, times the scale, negated)", near(po.offset[0], 15 * po.scale) && near(po.offset[2], 5 * po.scale), J(po.offset));
    ok("a model whose long side lies across the nose warns (yaw 90 on a model long in x)", S.placement(b, S.shipOrientation({ yaw: 90 }), 3).warnings.length === 1);
    let threw = 0; for (const f of [() => S.placement(b, I, 3, 0.7), () => S.placement(b, I, 3, -1), () => S.placement({ min: [0, 0, 0], max: [0, 1, 0] }, I, 3), () => S.hullLength(0), () => S.hullLength(2.5)]) { try { f(); } catch (e) { threw++; } }
    ok("!! refused: a draft outside 0..0.6, a model with no horizontal extent, a hull of no cells or of a fraction of one", threw === 5, threw + " of 5 threw");
    ok("readDraft: undefined, null and '' are 0; '0.25' is 0.25; 0.6 is allowed; 0.600001 and NaN are refused", S.readDraft(undefined) === 0 && S.readDraft(null) === 0 && S.readDraft("") === 0 && S.readDraft("0.25") === 0.25 && S.readDraft(0.6) === 0.6 && S.readDraft(0.600001) === null && S.readDraft(NaN) === null);
}
console.log("\n4. THE CUT");
{
    ok("!! segmentOf: the middle of each cell of a 3-cell ship (-3, 0, 3) is segment 0, 1, 2 -- the bow (-X) is segment 0", S.segmentOf(-3, 3) === 0 && S.segmentOf(0, 3) === 1 && S.segmentOf(3, 3) === 2);
    ok("!! segmentOf at the cell edges: -1.5 starts segment 1, a hair under it is segment 0; 1.5 starts segment 2", S.segmentOf(-1.5, 3) === 1 && S.segmentOf(-1.5000001, 3) === 0 && S.segmentOf(1.5, 3) === 2 && S.segmentOf(1.4999999, 3) === 1);
    ok("!! segmentOf clamps an overhang to the end segments, and a 4-cell ship's edges are at -3, 0, 3", S.segmentOf(-40, 3) === 0 && S.segmentOf(40, 3) === 2 && S.segmentOf(-3.0000001, 4) === 0 && S.segmentOf(-3, 4) === 1 && S.segmentOf(0, 4) === 2 && S.segmentOf(3, 4) === 3 && S.segmentOf(NaN, 4) === 0);
    ok("segmentOffset is the page's (i - (len-1)/2) x 3: -4.5, -1.5, 1.5, 4.5 for four cells", J([0, 1, 2, 3].map((i) => S.segmentOffset(i, 4))) === J([-4.5, -1.5, 1.5, 4.5]));
    const c = S.cutCounts([-3, -2.9, 0.2, 3, 3.1, 2.2], 3), e = S.cutCounts([-3, 3], 3), e2 = S.cutCounts([0], 4);
    ok("!! cutCounts counts each segment's triangles and says which segment each went to", J(c.counts) === J([2, 1, 3]) && J(c.of) === J([0, 0, 1, 2, 2, 2]) && c.warnings.length === 0);
    ok("!! a segment that gets no triangle is a WARNING naming it (one, and several)", e.warnings.length === 1 && /segment 1 of 3 holds none/.test(e.warnings[0]) && /segments 0, 1, 3 of 4 hold none/.test(e2.warnings[0]), J([e.warnings, e2.warnings]));
}
console.log("\n5. THE PAGE'S NUMBERS");
{
    const page = fs.readFileSync(path.join(ENG, "battleship3d.html"), "utf8");
    const cell = +((page.match(/const CFG = \{[^}]*CELL:(\d+(?:\.\d+)?)/) || [])[1]), defs = [...page.matchAll(/\{ name:"(\w+)",\s*len:(\d+) \}/g)].map((m) => [m[1], +m[2]]);
    ok("!! battleship3d.html's CFG.CELL is the module's CELL (3) and its FLEET_DEF is the module's classes and lengths, in order", cell === S.CELL && J(defs) === J(S.SHIP_CLASSES.map((k) => [k, S.SHIP_LENGTHS[k]])), J({ cell, defs }));
    // The procedural hulls moved from the page to render/shipHulls3d.mjs (the page hands it CFG.CELL), so the keel is read there; found at the merge that brought the two together. Sabotaged
    // (byte-safe runner, 2026-12-02): M1 the keel raised 1 red, M2 the length 0.97 of a cell 1 red.
    const hulls = fs.readFileSync(path.join(ENG, "render", "shipHulls3d.mjs"), "utf8");
    ok("!! the page's procedural keel is the module's KEEL_Y: the lower box is 0.5 tall at y 0 (its bottom -0.25), and its length is CELL x 0.98 (render/shipHulls3d.mjs, built with the page's CFG.CELL)", /const lower=sbox\(L,0\.5,W,[^)]*\); lower\.position\.y=0;/.test(hulls) && /L=CELL\*0\.98/.test(hulls) &&
        /createShipModels\(THREE, \{ cell: CFG\.CELL \}\)/.test(page) && S.KEEL_Y === -0.25 && S.LENGTH_FRACTION === 0.98);
    ok("reportLines names the frame and the cut", /nose -X/.test(S.reportLines()[0]) && /cut by centroid/.test(S.reportLines()[0]));
}
{   // 2026-11-30 (definitionGates): DEFAULT_CLASS and DRAFT_MAX by name
    ok("DEFAULT_CLASS is \"default\": the last model class, and the class of any ship not one of the four", holds(() => S.DEFAULT_CLASS === "default" && S.SHIP_MODEL_CLASSES.at(-1) === S.DEFAULT_CLASS && S.shipModelClass("SUBMARINE") === S.DEFAULT_CLASS && S.shipModelClass("CRUISER") === "CRUISER"));
    ok("DRAFT_MAX is 0.6 and readDraft's upper line: DRAFT_MAX itself is kept, a hair over is refused", holds(() => S.DRAFT_MAX === 0.6 && S.readDraft(S.DRAFT_MAX) === S.DRAFT_MAX && S.readDraft(S.DRAFT_MAX + 1e-9) === null && S.readDraft(String(S.DRAFT_MAX)) === S.DRAFT_MAX));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
