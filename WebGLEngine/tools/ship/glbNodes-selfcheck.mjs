// WebGLEngine/tools/ship/glbNodes-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): G1 the matrix not transposed 3 | G2 the y column scaled by sx 1 | G3 tx and ty swapped 3 | G4 the rotation's sign 3.
//
// Run: node tools/ship/glbNodes-selfcheck.mjs      (~0.2-0.9s)
//
// THE MODEL INSPECTOR (tools/ship/glbNodes.mjs and its command tools/ship/glbNodesCmd.mjs). The answer key is a .glb WRITTEN HERE with known parts: a hierarchy with a translated, rotated and scaled parent, a child
// with a column-major `matrix`, an indexed and a non-indexed mesh, names with the characters three.js's loader strips, and the suggested parts map's own node names. Its boxes are checked against three.js's own
// Box3 of the same scene built in node, so the transforms are not graded by the arithmetic that computes them.
//   1  THE TREE      every node, its depth and parent, the name as the file has it and as the loader leaves it
//   2  THE NUMBERS   triangles (indexed and not), each mesh node's box through every transform above it (TRS and a column-major matrix) equal to three.js's, the pivot, the model's box, the counts
//   3  PARTS MAPS    a file with every name of the suggested map MATCHES it; one name short names what it lacks
//   4  REFUSALS      not a .glb, too short, no scene: an answer with the reason, never a throw
//   5  THE COMMAND   export-free; no file prints the usage (exit 0); an unknown option and an unreadable file exit 2; a bad file exits 1 with the reason; --json is JSON with the same answer
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): X1 the matrix read row-major 2 | X2 the scale dropped 2 | X3 a rotation sign flipped 2 | X4 the parent's transform ignored 2 |
//   X5 a non-indexed mesh counted as none 1 | X6 the loader's name not given 1 | X7 what a map lacks never said 1 | X8 a file with no scene not refused 1 | X9 the command's --json ignored 1 | X10 a bad file exits 0 1 |
//   X11 every node at depth 0 1. None went 0 red. FIRST RUN (the gate's own error): the "broken JSON" overwrote bytes inside the first key's quotes, which still parse; it breaks the opening brace now.
// ON KEITH'S REAL COPY (not a gate: the file is not in the repository): 113 nodes, 65 meshes, 913,297 triangles, the box (-19.19, -4.95, -3.18) to (13.66, 4.92, 3.18) -- the numbers read by hand on 2026-11-29 --
//   and MATCHES yamato-2205-djcheef.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import * as G from "./glbNodes.mjs";
import { RIGS } from "../../render/modelRigs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-5) => Math.abs(a - b) < e, nearV = (a, b, e = 1e-5) => a.every((x, i) => near(x, b[i], e));

// the answer key's scene: [name, parent index or -1, { translation, rotation, scale } or { matrix }, geometry or null]
const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, -0.6, 0.9)), M = new THREE.Matrix4().compose(new THREE.Vector3(-1, 2, 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 1.1, 0)), new THREE.Vector3(1, 2, 1));
const RIG = RIGS[0];
function sceneSpec(drop = null) {
    const spec = [["Root.Node", -1, { translation: [5, -2, 1], rotation: q.toArray(), scale: [2, 2, 2] }, null],
        ["Hull.001_Mesh:02", 0, {}, new THREE.BoxGeometry(4, 1, 1)],
        ["Tower/ok [x]", 0, { matrix: M.elements.slice() }, new THREE.BoxGeometry(1, 2, 1).toNonIndexed()]];
    for (const nm of RIG.requires) if (nm !== drop) spec.push([nm, 0, { translation: [1, 0, 0] }, new THREE.BoxGeometry(0.2, 0.2, 0.2)]);
    return spec;
}
function writeGlb(spec) {
    const bins = [], accessors = [], bufferViews = [], meshes = [], nodes = []; let off = 0;
    const view = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - (b.length % 4)) % 4; bufferViews.push({ buffer: 0, byteOffset: off, byteLength: b.length }); bins.push(b, Buffer.alloc(pad)); off += b.length + pad; return bufferViews.length - 1; };
    spec.forEach(([name, , tr, geo]) => {
        const node = { name, ...tr };
        if (geo) {
            const pos = Float32Array.from(geo.attributes.position.array), mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
            for (let k = 0; k < pos.length; k += 3) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], pos[k + a]); mx[a] = Math.max(mx[a], pos[k + a]); }
            accessors.push({ bufferView: view(pos), componentType: 5126, count: pos.length / 3, type: "VEC3", min: mn, max: mx });
            const prim = { attributes: { POSITION: accessors.length - 1 } };
            if (geo.index) { const idx = Uint16Array.from(geo.index.array); accessors.push({ bufferView: view(idx), componentType: 5123, count: idx.length, type: "SCALAR" }); prim.indices = accessors.length - 1; }
            meshes.push({ primitives: [prim] }); node.mesh = meshes.length - 1;
        }
        nodes.push(node);
    });
    spec.forEach(([, parent], i) => { if (parent >= 0) (nodes[parent].children = nodes[parent].children || []).push(i); });
    const bin = Buffer.concat(bins), json = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: spec.map((s, i) => (s[1] < 0 ? i : -1)).filter((i) => i >= 0) }], nodes, meshes, materials: [{ name: "steel" }], accessors, bufferViews, buffers: [{ byteLength: bin.length }], extensionsUsed: ["KHR_materials_specular"] };
    const pad4 = (b, fill) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4), fill)]) : b), jb = pad4(Buffer.from(JSON.stringify(json)), 0x20), bb = pad4(bin, 0), head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jb.length + 8 + bb.length, 8); jh.writeUInt32LE(jb.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(bb.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    return new Uint8Array(Buffer.concat([head, jh, jb, bh, bb]));
}
function threeScene(spec) {   // the same scene in three.js, for its own world boxes
    const objs = spec.map(([name, , tr, geo]) => { const o = geo ? new THREE.Mesh(geo, new THREE.MeshBasicMaterial()) : new THREE.Group(); o.name = name; if (tr.matrix) { o.matrix.fromArray(tr.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); } else { if (tr.translation) o.position.fromArray(tr.translation); if (tr.rotation) o.quaternion.fromArray(tr.rotation); if (tr.scale) o.scale.fromArray(tr.scale); } return o; });
    const root = new THREE.Group(); spec.forEach(([, parent], i) => (parent >= 0 ? objs[parent] : root).add(objs[i])); root.updateMatrixWorld(true); return objs;
}

console.log("glbNodes-selfcheck -- the model inspector\n");
const spec = sceneSpec(), bytes = writeGlb(spec), r = G.inspectGlb(bytes), objs = threeScene(spec);
console.log("1. THE TREE");
ok("!! every node is listed once with its depth and parent (the root at 0, its children at 1)", holds(() => r.ok && r.nodes.length === spec.length && r.nodes[0].depth === 0 && r.nodes[0].parent === null && r.nodes.slice(1).every((x) => x.depth === 1 && x.parent === 0)), r.error || J(r.nodes.slice(0, 3).map((x) => [x.name, x.depth, x.parent])));
ok("!! the name as the FILE has it and as three.js's loader leaves it (dots, colons, slashes and brackets gone, spaces to _)", holds(() => { const h = r.nodes.find((x) => x.name === "Hull.001_Mesh:02"), t = r.nodes.find((x) => x.name === "Tower/ok [x]"); return h.key === "Hull001_Mesh02" && t.key === "Towerok_x" && THREE.PropertyBinding.sanitizeNodeName("Hull.001_Mesh:02") === h.key && THREE.PropertyBinding.sanitizeNodeName("Tower/ok [x]") === t.key; }));
console.log("\n2. THE NUMBERS");
ok("!! triangles: 12 for an indexed box, 12 for a non-indexed one, and the total", holds(() => r.nodes.find((x) => x.name === "Hull.001_Mesh:02").triangles === 12 && r.nodes.find((x) => x.name === "Tower/ok [x]").triangles === 12 && r.triangles === 12 * (spec.length - 1)));
ok("!! each mesh node's box through EVERY transform above it (a translated, rotated, scaled parent; a column-major matrix) is three.js's own world box of the same scene", holds(() => spec.every(([name, , , geo], i) => { if (!geo) return true; const b = new THREE.Box3().setFromObject(objs[i], false), x = r.nodes.find((y) => y.name === name); return nearV(x.box.min, b.min.toArray(), 1e-4) && nearV(x.box.max, b.max.toArray(), 1e-4); })), J(r.nodes[1].box));
ok("!! the pivot is where the node's own origin sits (the matrix child: the parent's transform times its matrix's translation)", holds(() => { const t = r.nodes.find((x) => x.name === "Tower/ok [x]"), w = new THREE.Vector3().setFromMatrixPosition(objs[2].matrixWorld); return nearV(t.pivot, w.toArray(), 1e-5); }));
ok("the counts, the model's box, the extensions and the material names", holds(() => r.counts.nodes === spec.length && r.counts.meshes === spec.length - 1 && r.counts.materials === 1 && r.box && J(r.extensionsUsed) === J(["KHR_materials_specular"]) && J(r.materials) === J(["steel"])));
console.log("\n3. PARTS MAPS");
ok("!! a file with every name of the suggested parts map MATCHES it", holds(() => r.rigs.matched === RIG.id && !r.rigs.lacking[RIG.id]));
ok("!! one name short: no match, and the report names the one it lacks", holds(() => { const s = G.inspectGlb(writeGlb(sceneSpec(RIG.requires[4]))); return s.rigs.matched === null && J(s.rigs.lacking[RIG.id]) === J([RIG.requires[4]]) && G.reportLines(s).some((l) => l.includes("lacks 1 (" + RIG.requires[4])); }));
console.log("\n4. REFUSALS");
// the broken JSON: its opening brace made a closing one (bytes inside a key's quotes would still parse: a first try did that)
ok("!! not a .glb, too short, a broken JSON chunk, no scene: an answer with the reason, never a throw", holds(() => { const bad = [new Uint8Array(30), new Uint8Array(4), (() => { const b = writeGlb(sceneSpec()).slice(); b[20] = 0x7d; return b; })(), (() => { const t = Buffer.from(JSON.stringify({ asset: { version: "2.0" } })), pad = Buffer.alloc((4 - (t.length % 4)) % 4, 0x20), jb = Buffer.concat([t, pad]), h = Buffer.alloc(20); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(20 + jb.length, 8); h.writeUInt32LE(jb.length, 12); h.writeUInt32LE(0x4e4f534a, 16); return new Uint8Array(Buffer.concat([h, jb])); })()].map((b) => G.inspectGlb(b));
    return bad.every((x) => x.ok === false && typeof x.error === "string") && /not a GLB/.test(bad[0].error) && /too short/.test(bad[1].error) && /does not parse/.test(bad[2].error) && /no scene/.test(bad[3].error); }));
ok("the report of a refusal says NOT READ and why", holds(() => /NOT READ: not a GLB/.test(G.reportLines(G.inspectGlb(new Uint8Array(30)))[0])));
console.log("\n5. THE COMMAND");
{
    const cmd = path.join(HERE, "glbNodesCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "glbnodes-")), good = path.join(dir, "m.glb"), bad = path.join(dir, "bad.glb");
    fs.writeFileSync(good, bytes); fs.writeFileSync(bad, Buffer.alloc(64));
    const run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" });
    const usage = run(), unk = run(good, "--bogus"), none = run(path.join(dir, "missing.glb")), br = run(bad), rep = run(good), js = run(good, "--json");
    let parsed = null; try { parsed = JSON.parse(js.stdout); } catch (e) { /* red below */ }
    ok("!! the command is export-free; no file prints the usage (0); an unknown option (2); an unreadable file (2); a bad file (1, the reason); a good file the report (0); --json the same answer as JSON",
        holds(() => !/^export\s/m.test(src) && usage.status === 0 && /glbNodesCmd/.test(usage.stdout) && unk.status === 2 && none.status === 2 && br.status === 1 && /NOT READ/.test(br.stdout) && rep.status === 0 && /MATCHES yamato-2205-djcheef/.test(rep.stdout) && js.status === 0 && parsed && parsed.triangles === r.triangles && parsed.nodes.length === r.nodes.length),
        J({ usage: usage.status, unk: unk.status, none: none.status, bad: br.status, rep: rep.status, js: js.status }));
    fs.rmSync(dir, { recursive: true, force: true });
}
{   // 2026-11-30 (definitionGates): localMatrix by name
    const c = Math.SQRT1_2, T = G.localMatrix({ translation: [1, 2, 3], rotation: [0, 0, c, c], scale: [2, 1, 1] }), near = (A, B) => A.length === 16 && A.every((v, i) => Math.abs(v - B[i]) < 1e-12);
    const cm = Array.from({ length: 16 }, (_, i) => i), Mm = G.localMatrix({ matrix: cm, translation: [9, 9, 9] });
    ok("localMatrix: T * R * S row-major (a quarter turn about z with x scaled by 2 sends x to 2y; the translation in the last column), identity when bare, and a glTF matrix transposed from column-major with the TRS ignored",
        holds(() => near(T, [0, -1, 0, 1, 2, 0, 0, 2, 0, 0, 1, 3, 0, 0, 0, 1]) && near(G.localMatrix({}), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) && Mm[1] === 4 && Mm[4] === 1 && Mm[3] === 12 && Mm[12] === 3), JSON.stringify(T.map((v) => +v.toFixed(6))));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
