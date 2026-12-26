// WebGLEngine/gpu/builtinModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node gpu/builtinModels-selfcheck.mjs   (about 2 s, no browser)
//
// *** EVERY MODEL THE ENGINE BRINGS ALONG IS THE RIGHT WAY OUT. *** A text model (OBJ) without normals gets them from the order of each face's corners: counter-clockwise seen from outside. In twenty-nine of them, and in
// three that are built by code, faces went the other way round, so the sun lit the side that lay in shadow; and the boat carrier's bow named a corner that was not there. This reads every model written into the engine's
// own files and runs every function that makes one, and looks at each separate part of each model: neighbours must agree on which side is out, and the part's volume must come out positive.
//
// NOT HERE: models that a person or an AI brings along, and a lone flat face, which has no outside (they are counted below). Where a lone face belongs to a pair, as in the beast's legs, the pair is looked at.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OBJParser } from "./OBJParser.js";
import { BEAST_OBJ, FLOATER_OBJ } from "./defaultMeshes.js";
import { makeDomeBarrelOBJ, makeTreadOBJ, makeHullOBJ, makePlaneOBJ, HARDPOINT_GEOMETRY, TREAD_GEOMETRY, HULL_GEOMETRY, PLANE_GEOMETRY } from "./hardpointMeshes.js";
import { c3dPythonToOBJ } from "../ai/OllamaClient.js";
import { voxelsToObj } from "../utils/voxelsToObj.js";
import { AsteroidsDemo } from "../simulation/AsteroidsDemo.js";
import { CentipedeManager } from "../simulation/CentipedeManager.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("builtinModels-selfcheck -- which side of a model is out\n");
const sub = (a, b) => a.map((v, k) => v - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A model's corners and faces, and what is wrong with it: { V, F, missing, wrong, flat, parts }. */
function look(text) {
    const V = [], F = [];
    for (const l of text.split("\n")) { const p = l.trim().split(/\s+/); if (p[0] === "v") V.push(p.slice(1, 4).map(Number)); if (p[0] === "f") F.push(p.slice(1).map((x) => { const i = parseInt(x, 10); return i < 0 ? V.length + i : i - 1; })); }
    const missing = F.filter((f) => f.some((i) => !V[i])).length, faces = F.filter((f) => f.every((i) => V[i])), spot = new Map(), id = V.map((v) => { const k = v.join(); if (!spot.has(k)) spot.set(k, spot.size); return spot.get(k); });
    const edges = new Map(), each = (f, go) => f.forEach((a, i) => { const p = id[a], q = id[f[(i + 1) % f.length]]; if (p !== q) go(Math.min(p, q) + "," + Math.max(p, q), p < q); });
    faces.forEach((f, n) => each(f, (k, up) => { if (!edges.has(k)) edges.set(k, []); edges.get(k).push({ n, up }); }));
    const turn = new Map(); let wrong = 0, flat = 0, parts = 0;
    for (let s = 0; s < faces.length; s++) {
        if (turn.has(s)) continue;
        turn.set(s, false); const part = [], next = [s];
        while (next.length) { const n = next.pop(); part.push(n); each(faces[n], (k, up) => { const e = edges.get(k); if (e.length !== 2) return; const o = e[0].n === n ? e[1] : e[0]; if (o.n === n || turn.has(o.n)) return; turn.set(o.n, up === o.up ? !turn.get(n) : turn.get(n)); next.push(o.n); }); }
        const pts = part.flatMap((n) => faces[n].map((i) => V[i])), mid = [0, 1, 2].map((k) => pts.reduce((t, p) => t + p[k], 0) / pts.length); let volume = 0;
        for (const n of part) { const c = turn.get(n) ? [...faces[n]].reverse() : faces[n]; for (let i = 1; i + 1 < c.length; i++) { const [A, B, C] = [c[0], c[i], c[i + 1]].map((j) => sub(V[j], mid)); volume += dot(A, cross(B, C)) / 6; } }
        parts++; if (Math.abs(volume) < 1e-7) flat++; else wrong += part.filter((n) => turn.get(n) === (volume > 0)).length;
    }
    return { V, F, missing, wrong, flat, parts };
}
const bad = (list) => list.map(([n, t]) => [n, look(t)]).filter(([, r]) => r.wrong || r.missing || !r.F.length).map(([n, r]) => `${n}: ${r.wrong} of ${r.F.length} wrong${r.missing ? `, ${r.missing} with a corner that is not there` : ""}`);

console.log("1. *** THE CHECK CAN TELL ***");
const BOX = "v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nv 0 0 1\nv 1 0 1\nv 1 1 1\nv 0 1 1\nf 1 4 3 2\nf 5 6 7 8\nf 1 2 6 5\nf 2 3 7 6\nf 3 4 8 7\nf 4 1 5 8";
{
    const flip = (t, only) => { let n = 0; return t.replace(/^f (.*)$/gm, (l, c) => (only === undefined || only === n++ ? "f " + c.split(" ").reverse().join(" ") : l)); };
    ok("a box is right, the same box inside out is wrong on all six sides, and with one side turned on one", look(BOX).wrong === 0 && look(flip(BOX)).wrong === 6 && look(flip(BOX, 2)).wrong === 1 && look(BOX + "\nf 1 2 9").missing === 1);
    const light = (t) => { const v = new Float32Array(OBJParser.parse(t).vertexBuffer); let out = 0, n = 0; for (let i = 0; i < v.length; i += 9, n++) if (dot([v[i + 3], v[i + 4], v[i + 5]], [v[i] - 0.5, v[i + 1] - 0.5, v[i + 2] - 0.5]) > 0) out++; return out / n; };
    ok("!! *** and it matters: the engine's reader makes normals that point outward from the one and inward from the other ***", light(BOX) === 1 && light(flip(BOX)) === 0);
}

console.log("\n2. *** THE MODELS WRITTEN IN THE FILES ***");
{
    const found = [], skip = new Set(["node_modules", "vendor", "tools", "ship"]);
    const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (e.name.startsWith(".")) continue; const p = path.join(dir, e.name); if (e.isDirectory()) { if (!skip.has(e.name)) walk(p); } else if (/\.m?js$/.test(e.name) && !/selfcheck/.test(e.name)) { const s = fs.readFileSync(p, "utf8"); if (/^v +-?[\d.]+ +-?[\d.]+/m.test(s)) for (const m of s.matchAll(/([A-Za-z_]\w*)?\s*[=:(]?\s*`([^`$]*\nf [^`$]*)`/g)) found.push([path.relative(ENG, p).split(path.sep).join("/") + " " + (m[1] || "?"), m[2]]); } } };
    walk(ENG); const wrong = bad(found);
    ok("!! *** every one is the right way out, on every face, and names only corners it has ***", wrong.length === 0, wrong.length ? wrong.slice(0, 6).join("; ") : `${found.length} models, ${found.reduce((n, [, t]) => n + look(t).F.length, 0)} faces, ${found.reduce((n, [, t]) => n + look(t).flat, 0)} lone flat ones`);
    ok("and all of them were found: the carriers, the props and pickups, the default creatures, the games'", found.length >= 38 && ["OGRE_BOAT_OBJ", "throne", "pickup_health", "HUMANOID_OBJ", "ufoOBJ", "CruiseDemo.js obj", "BOT_OBJ", "cityOBJ"].every((n) => found.some(([f]) => f.endsWith(n))), `${found.length}`);
}

console.log("\n3. *** FLAT PARTS THAT BELONG TOGETHER ***");
{
    const legs = look(BEAST_OBJ), quads = legs.F.slice(11), n = (m, f) => cross(sub(m.V[f[1]], m.V[f[0]]), sub(m.V[f[2]], m.V[f[0]]));
    ok("each of the beast's legs looks forward in front and back behind", quads.length === 8 && quads.every((f, i) => (i % 2 ? n(legs, f)[2] > 0 : n(legs, f)[2] < 0)));
    const float = look(FLOATER_OBJ), strips = float.F.slice(8);
    ok("the floater's four tendrils look away from its middle", strips.length === 4 && strips.every((f) => dot(n(float, f), [float.V[f[0]][0], 0, float.V[f[0]][2]]) > 0));
}

console.log("\n4. *** THE MODELS MADE BY CODE ***");
{
    const say = console.log, made = []; const loader = { installOBJText: async (name, text) => { made.push([name, text]); return {}; }, loadAsset: async () => null };
    console.log = () => {};
    try { const a = Object.create(AsteroidsDemo.prototype); a.assetLoader = loader; a._prewarmGeminiPool = () => {}; await a._ensureInstalled(); const c = Object.create(CentipedeManager.prototype); c.assetLoader = loader; c._ensureLegMeshInstalled(); } finally { console.log = say; }
    const w1 = bad(made); ok("the asteroids and what flies among them, and the centipede's legs", w1.length === 0 && made.length === 11, w1.join("; ") || `${made.length} models`);
    const cad = (shape) => c3dPythonToOBJ(`import bpy\na = bpy.data.objects.new("a", bpy.data.mesh.${shape}_factory("a", 0.5))\n`), shapes = ["sphere", "cone", "cube"].map((s) => [s, cad(s)]);
    const w2 = shapes.every(([, t]) => t) ? bad(shapes) : ["not made: " + shapes.filter(([, t]) => !t).map(([s]) => s)]; ok("the ball, cone and cube an AI's build script is made of", w2.length === 0 && new Set(shapes.map(([, t]) => look(t).F.length)).size >= 2, w2.join("; "));
    const L = [[0, 0, 0, 1], [1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]], w3 = bad([["voxels", voxelsToObj(L)]]); ok("a shape made of voxels", w3.length === 0, w3.join("; "));
    // These bring normals of their own, so their winding is not what lights them: the normals are looked at.
    const own = [...Object.values(HARDPOINT_GEOMETRY).map((g) => makeDomeBarrelOBJ(g)), ...Object.values(TREAD_GEOMETRY).map((g) => makeTreadOBJ(g)), ...Object.values(HULL_GEOMETRY).map((g) => makeHullOBJ(g)), ...Object.values(PLANE_GEOMETRY).map((g) => makePlaneOBJ(g))];
    ok("turrets, treads, hulls and planes bring a normal for every corner", own.length > 5 && own.every((t) => (t.match(/^vn /gm) || []).length > 0 && !/^f \d+ /m.test(t)), `${own.length} models`);
}
console.log(`\nbuiltinModels-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
