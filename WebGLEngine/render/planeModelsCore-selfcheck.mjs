// WebGLEngine/render/planeModelsCore-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): P1 the capital ok line at 900,000 1 | P2 warn below its line 1 | P3 the default budget not handed to triangleBudget 0 FIRST (the row compared in the refuse band only), 1 after | P4 a fractional count allowed 1 | P5 DEFAULT_CLASS renamed 4 | P6 SPAN_MIN a tenth 2.
//
// Run: node render/planeModelsCore-selfcheck.mjs      (~0.1 s)
//
// THE NUMBERS OF A DOWNLOADED AIRCRAFT (render/planeModelsCore.mjs; the gate plan is docs/PLANE-GLB-MODEL-SWAP.md section 4, registered before the code):
//   1  THE STORE    the dogfight classes and default; refusals (an unknown class, an empty url, a bad up axis, an empty licence) store nothing; the yaw snapped; resolve (own, default, null); persistence under its own
//                   key; a store over ANOTHER class list (the bomber round's) takes that list and refuses the dogfight's
//   2  THE FRAME    planeOrientation is the sub's orientation then +90 degrees about X: nose +X, up +Z, left +Y for a Y-up model; a proper rotation (determinant +1) for every up axis and facing
//   3  THE FIT      by the x extent, to each kind's drawn length, the box centre on the drawn hull's centre, even for a model whose span is longer than its length (no facing warning there); the two warnings
//   4  THE TINT     toward the side's colour: 0 keeps it, 1 is the colour, 0.3 is 30 percent of the way, clamped
//   5  THE HULLS    the drawn hulls' boxes are what three.js measures on the page's own geometry, built here from the page's numbers (tools/ship/dogfightModels-selfcheck.mjs measures the page itself)
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): Q1 the frame left Y-up 6 | Q2 a mirror for the turn 2 | Q3 the fit by the longer of length and span 3 | Q4 not centred on the
//   drawn hull 1 | Q5 the up-axis warning dropped 1 | Q6 the facing warning dropped 1 | Q7 the tint inverted 1 | Q8 the tint unclamped 1 | Q9 the licence not required 1 | Q10 the class list option ignored 1 |
//   Q11 resolve without the default 1 | Q12 the trainer's drawn nose moved 10 cm 2 | Q13 the jet's drawn tail moved 2 | Q14 the store key the ship's 1. None went 0 red.
// THE SPACE BATTLESHIP ROUND (2026-11-30): Q15 spanMin null ignored, 1 red by name. The span warning was found FALSE for a ship on Keith's real model (6.4 wide, 32.85 long) and is off for ships now.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../vendor/three/three.module.js";
import * as P from "./planeModelsCore.mjs";
import * as C from "./subModelsCore.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) < e, nearV = (a, b, e = 1e-9) => a.length === b.length && a.every((x, i) => near(x, b[i], e));
const mockStorage = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };
const det = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);

console.log("planeModelsCore-selfcheck -- a downloaded aircraft, its numbers\n");
console.log("1. THE STORE");
{
    const st = mockStorage(), s = P.makePlaneModelStore(st);
    ok("!! the classes are dogfight.html's two kinds and default", J(s.classes) === J(["trainer", "jet", "default"]) && J(P.DOGFIGHT_CLASSES) === J(["trainer", "jet"]));
    const bad = [s.set("bomber", { url: "a.glb", licence: "x" }), s.set("jet", { url: " ", licence: "x" }), s.set("jet", { url: "a.glb", up: "x", licence: "x" }), s.set("jet", { url: "a.glb", licence: " " }), s.set("jet", { url: "a.glb" })];
    ok("!! the store REFUSES an unknown class, an empty url, a bad up axis and an empty or missing licence, and stores nothing", bad.every((r) => r.ok === false && typeof r.error === "string") && J(s.all()) === "{}" && !st.m.size, J(bad.map((r) => r.ok)));
    const r = s.set("jet", { url: " /m/jet.glb ", yaw: 260, up: "z", licence: "unknown" });
    ok("!! a good entry: the url trimmed, the yaw snapped (260 -> 270), the name from the url, the author 'unknown', the licence 'unknown' allowed", r.ok && r.entry.url === "/m/jet.glb" && r.entry.yaw === 270 && r.entry.up === "z" && r.entry.name === "jet.glb" && r.entry.author === "unknown" && r.entry.licence === "unknown", J(r.entry));
    s.set("default", { url: "/m/any.glb", licence: "CC0-1.0" });
    ok("!! resolve: a kind with its own entry gets it, one without gets default, an unknown kind gets default, and with no default nothing", holds(() => s.resolve("jet").url === "/m/jet.glb" && s.resolve("trainer").url === "/m/any.glb" && s.resolve("zeppelin").url === "/m/any.glb" && (s.clear("default"), s.resolve("trainer") === null) && s.resolve("jet").url === "/m/jet.glb"));
    ok("!! the store persists under its own key (not the sub's or the ship's), and a second store reads it back", st.m.has("swek.planeModels.v1") && P.STORE_KEY !== C.STORE_KEY && P.makePlaneModelStore(st).get("jet").yaw === 270);
    const b = P.makePlaneModelStore(mockStorage(), { classes: ["bomber", "fighter"], key: "swek.bomberModels.v1" });
    ok("!! a store over another class list (the bomber round's) takes that list and refuses the dogfight's kinds", J(b.classes) === J(["bomber", "fighter", "default"]) && b.set("bomber", { url: "b.glb", licence: "x" }).ok && b.set("jet", { url: "b.glb", licence: "x" }).ok === false);
}
console.log("\n2. THE FRAME");
{
    const M = P.planeOrientation({});
    ok("!! a Y-up model with its nose along +X: the nose stays +X, its up (+Y) goes to +Z, and its right (+Z) goes to -Y, so the left wing is +Y", nearV(C.applyMatrix(M, [1, 0, 0]), [1, 0, 0]) && nearV(C.applyMatrix(M, [0, 1, 0]), [0, 0, 1]) && nearV(C.applyMatrix(M, [0, 0, 1]), [0, -1, 0]));
    let all = true, proper = true;
    for (const up of C.UP_AXES) for (const yaw of [0, 90, 180, 270]) { const a = P.planeOrientation({ yaw, up }), b = C.orientationOf({ yaw, up }); if (!near(det(a), 1)) proper = false; for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const q = C.applyMatrix(b, v); if (!nearV(C.applyMatrix(a, v), [q[0], -q[2], q[1]])) all = false; } }
    ok("!! for every up axis and facing it is the sub's frame then (x, y, z) -> (x, -z, y), and a proper rotation (determinant +1, no mirror)", all && proper);
    ok("a Z-up export with up 'z' keeps its +Z up and its +X nose", nearV(C.applyMatrix(P.planeOrientation({ up: "z" }), [0, 0, 1]), [0, 0, 1]) && nearV(C.applyMatrix(P.planeOrientation({ up: "z" }), [1, 0, 0]), [1, 0, 0]));
    ok("no -0 entries", P.planeOrientation({ yaw: 90, up: "-z" }).every((v) => !Object.is(v, -0)));
}
console.log("\n3. THE FIT");
{
    const M = P.planeOrientation({}), plane = { min: [10, -1, -6], max: [18, 2, 6] };   // 8 long (x), 3 tall (y up), 12 of span (z): the span is longer than the length
    const t = P.fitPlane(plane, M, "trainer"), j = P.fitPlane(plane, M, "jet");
    ok("!! fitted by the x extent to the drawn length (9.05 for the trainer, 11.6952 for the jet), though the span (12) is longer than the length (8)", near(t.scale, 9.05 / 8) && near(t.length, 9.05) && near(j.scale, 11.6952 / 8) && near(t.span, 12 * 9.05 / 8) && near(t.height, 3 * 9.05 / 8), J([t.scale, j.scale]));
    const ctr = (f, k) => { const h = P.HULLS[k], o = C.orientedBounds(plane, M); return [0, 1, 2].every((i) => near(((o.min[i] + o.max[i]) / 2) * f.scale + f.offset[i], (h.min[i] + h.max[i]) / 2)); };
    ok("!! the model's box centre lands on the drawn hull's box centre for both kinds", ctr(t, "trainer") && ctr(j, "jet"), J(t.offset));
    ok("!! no warning for a normal aircraft whose span is longer than its length (the sub's fit would have called it a wrong facing)", t.warnings.length === 0, J(t.warnings));
    const tall = P.fitPlane({ min: [0, 0, 0], max: [2, 5, 2] }, M, "trainer"), thin = P.fitPlane({ min: [0, 0, 0], max: [10, 1, 1.5] }, M, "trainer");
    ok("!! a model taller than long warns about the up axis; one whose span is under a fifth of its length warns about the facing", tall.warnings.length === 1 && /up axis/.test(tall.warnings[0]) && thin.warnings.length === 1 && /facing/.test(thin.warnings[0]), J([tall.warnings, thin.warnings]));
    ok("!! spanMin null turns the span check off (a narrow SHIP: the space page's capital ships), and leaves the up-axis check on", P.fitPlane({ min: [0, 0, 0], max: [10, 1, 1.5] }, M, "trainer", { spanMin: null }).warnings.length === 0 && P.fitPlane({ min: [0, 0, 0], max: [2, 5, 2] }, M, "trainer", { spanMin: null }).warnings.length === 1);
    let threw = 0; for (const f of [() => P.fitPlane({ min: [1, 0, 0], max: [1, 2, 2] }, M, "trainer"), () => P.fitPlane(plane, M, "zeppelin"), () => P.hullBox({ min: [0, 0, 0], max: [0, 1, 1] })]) { try { f(); } catch (e) { threw++; } }
    ok("!! refused: a model with no length along the nose, an unknown kind, a box with no length", threw === 3, threw + " of 3");
    ok("a box is taken as a kind (the bomber's fighters later)", near(P.fitPlane(plane, M, { min: [-1, -1, -1], max: [3, 1, 1] }).scale, 0.5));
}
console.log("\n4. THE TINT");
ok("!! tintToward: 0 keeps the colour exactly, 1 is the side's colour, 0.3 is 30 percent of the way; amounts outside 0..1 are clamped", nearV(P.tintToward([0.2, 0.4, 0.6], 0xff0000, 0), [0.2, 0.4, 0.6]) && nearV(P.tintToward([0.2, 0.4, 0.6], 0xff0000, 1), [1, 0, 0]) && nearV(P.tintToward([0, 0, 0], 0x2fd6b0, 0.3), P.hexRgb(0x2fd6b0).map((v) => v * 0.3)) && nearV(P.tintToward([0.2, 0.4, 0.6], 0xff0000, 7), [1, 0, 0]) && nearV(P.tintToward([0.2, 0.4, 0.6], 0xff0000, -1), [0.2, 0.4, 0.6]));
ok("hexRgb reads 0xRRGGBB", nearV(P.hexRgb(0xf6a623), [0xf6 / 255, 0xa6 / 255, 0x23 / 255]) && P.DEFAULT_TINT === 0.3);
console.log("\n5. THE HULLS");
{
    // the page's own geometry, by its own numbers (dogfight.html makeAircraft / makeJet); the page's source is read for those numbers so a change there turns this red
    const page = fs.readFileSync(path.join(ENG, "dogfight.html"), "utf8"), body = (fn) => page.slice(page.indexOf(`function ${fn}(i)`), page.indexOf("return g;", page.indexOf(`function ${fn}(i)`)));
    const build = (src) => { const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial(), HULL = [mat]; const f = new Function("THREE", "g", "mat", "HULL", "i", "scene", "JET_VISUAL_SCALE", src.replace(/^[^{]*\{\s*const g = new THREE\.Group\(\), mat = HULL\[i % HULL\.length\](, glass = [^;]*)?;/, "const glass = mat;")); f(THREE, g, mat, HULL, 0, { add() {} }, 1); g.scale.set(1, 1, 1); g.updateMatrixWorld(true); return g; };
    const boxOf = (g) => { const b = new THREE.Box3(); for (const h of g.userData.hull) b.expandByObject(h, true); return { min: b.min.toArray(), max: b.max.toArray() }; };
    let tb = null, jb = null, err = "";
    try { tb = boxOf(build(body("makeAircraft"))); jb = boxOf(build(body("makeJet"))); } catch (e) { err = e.message; }
    const same = (a, b) => !!a && [0, 1, 2].every((i) => Math.abs(a.min[i] - b.min[i]) < 1e-3 && Math.abs(a.max[i] - b.max[i]) < 1e-3);
    ok("!! HULLS is what three.js measures on the page's own drawn hulls (the hull parts, the prop disc not counted), to a millimetre", same(tb, P.HULLS.trainer) && same(jb, P.HULLS.jet), err || J({ tb, jb }));
    ok("reportLines names the frame and the fit", /up \+Z/.test(P.reportLines()[0]) && /length along the nose/.test(P.reportLines()[0]));
}
{   // 2026-11-30 (definitionGates): budgetFor, DEFAULT_CLASS, SPAN_MIN and CAPITAL_TRIANGLES by name
    const C = P.CAPITAL_TRIANGLES;
    ok("CAPITAL_TRIANGLES is the capital page's own budget, 1,000,000 ok and 2,000,000 warn, frozen; budgetFor reads it ok, warn and refuse at its lines, refuses a non-whole count, and with no budget answers triangleBudget in all three bands (its warn names the ten boats: a first draft compared only in the refuse band, where the two read alike, and P3 went 0 red)",
        holds(() => C.ok === 1000000 && C.warn === 2000000 && Object.isFrozen(C) && P.budgetFor(913297, C).level === "ok" && P.budgetFor(C.ok, C).level === "ok" && P.budgetFor(C.ok + 1, C).level === "warn"
            && P.budgetFor(C.warn, C).level === "warn" && P.budgetFor(C.warn + 1, C).level === "refuse" && P.budgetFor(1.5, C).level === "refuse" && [100000, 300000, 913297].every((k) => JSON.stringify(P.budgetFor(k)) === JSON.stringify(P.triangleBudget(k)))));
    const st = mockStorage(), s = P.makePlaneModelStore(st); s.set(P.DEFAULT_CLASS, { url: "/m/any.glb", licence: "CC0-1.0" });
    ok("DEFAULT_CLASS is \"default\", the last of the store's classes, and the entry every kind without its own resolves to", holds(() => P.DEFAULT_CLASS === "default" && s.classes.at(-1) === P.DEFAULT_CLASS && s.resolve("jet").url === "/m/any.glb" && s.resolve("trainer").url === "/m/any.glb"));
    const Mx = P.planeOrientation({}), thin = { min: [0, 0, 0], max: [10, 1, 1.5] };
    ok("SPAN_MIN is the fifth the span warning names, and the default spanMin: passing it gives the default's warnings, a lower one none", holds(() => P.SPAN_MIN === 0.2 && JSON.stringify(P.fitPlane(thin, Mx, "trainer", { spanMin: P.SPAN_MIN }).warnings) === JSON.stringify(P.fitPlane(thin, Mx, "trainer").warnings)
        && P.fitPlane(thin, Mx, "trainer").warnings.some((w) => /under a fifth/.test(w)) && P.fitPlane(thin, Mx, "trainer", { spanMin: 0.01 }).warnings.length === 0));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
