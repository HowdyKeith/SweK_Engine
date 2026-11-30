// WebGLEngine/tools/ship/glbNodes.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE MODEL INSPECTOR: a downloaded .glb's PARTS, read from its JSON header alone (gpu/glbPeek.mjs; the meshes, textures and any code are never decoded or run), so a person can write a parts map
// (render/modelRigs.mjs) for a new model without anyone else's help. This is the read-only inspection the space battleship round did by hand on the suggested Yamato 2205 (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md
// section 1), made a command: tools/ship/glbNodesCmd.mjs (export-free). The gate is tools/ship/glbNodes-selfcheck.mjs.
//
// For every node of the default scene: its name as the FILE has it and as three.js's GLTFLoader will leave it (render/modelRigs.mjs nodeKey: the parts map compares on that), its depth, its mesh and triangles,
// its box in the MODEL's frame (the accessors' min and max through every transform above it) with its centre and size, and its pivot (where its own origin sits). Then the totals, the extensions, the materials
// and images, and the parts maps the file matches (or the names each one lacks).
// Pure: no clock, no random, no DOM; it takes the file's bytes.
"use strict";
import { peekGlb } from "../../gpu/glbPeek.mjs";
import { RIGS, nodeKey, matchRig, missingNames } from "../../render/modelRigs.mjs";

const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];   // row-major 4x4
const mul = (A, B) => { const C = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) C[i * 4 + j] += A[i * 4 + k] * B[k * 4 + j]; return C; };
const apply = (M, v) => [0, 1, 2].map((i) => M[i * 4] * v[0] + M[i * 4 + 1] * v[1] + M[i * 4 + 2] * v[2] + M[i * 4 + 3]);
/** A node's local transform, row-major: `matrix` (glTF stores it column-major) or T * R * S. */
export function localMatrix(n) {
    if (Array.isArray(n.matrix) && n.matrix.length === 16) { const m = n.matrix, out = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r * 4 + c] = m[c * 4 + r]; return out; }
    const [tx, ty, tz] = n.translation || [0, 0, 0], [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1];
    const R = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
    return [R[0] * sx, R[1] * sy, R[2] * sz, tx, R[3] * sx, R[4] * sy, R[5] * sz, ty, R[6] * sx, R[7] * sy, R[8] * sz, tz, 0, 0, 0, 1];
}
const trianglesOf = (J, mi) => (J.meshes[mi].primitives || []).reduce((t, p) => { const a = p.indices !== undefined ? J.accessors[p.indices] : J.accessors[p.attributes && p.attributes.POSITION]; const mode = p.mode === undefined ? 4 : p.mode; return t + (a && mode === 4 ? Math.floor(a.count / 3) : 0); }, 0);
function boxOf(J, mi, M) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const p of J.meshes[mi].primitives || []) {
        const a = J.accessors[p.attributes && p.attributes.POSITION]; if (!a || !Array.isArray(a.min) || !Array.isArray(a.max)) continue;
        for (const x of [a.min[0], a.max[0]]) for (const y of [a.min[1], a.max[1]]) for (const z of [a.min[2], a.max[2]]) { const q = apply(M, [x, y, z]); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i]); hi[i] = Math.max(hi[i], q[i]); } }
    }
    return lo[0] === Infinity ? null : { min: lo, max: hi };
}

/**
 * Inspect a .glb's bytes. Answers { ok, error } or { ok: true, version, bytes, jsonBytes, extensionsUsed, extensionsRequired, counts { nodes, meshes, materials, textures, images, animations, skins }, triangles,
 * box, nodes [{ index, name, key, depth, parent, mesh, triangles, box, centre, size, pivot }], materials [names], images [{ name, mimeType, bytes }], rigs { matched (an id or null), lacking { id: [names] } } }.
 */
export function inspectGlb(bytes, { rigs = RIGS } = {}) {
    const pk = peekGlb(bytes);
    if (!pk.ok) return { ok: false, error: pk.error };
    const J = pk.json, nodes = [], scene = (J.scenes || [])[J.scene || 0];
    if (!scene) return { ok: false, error: "the file has no scene" };
    const all = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }, seen = new Set();
    let triangles = 0;
    const walk = (ni, M, depth, parent) => {
        if (seen.has(ni) || !J.nodes || !J.nodes[ni]) return; seen.add(ni);   // a node reached twice (a malformed tree) is listed once
        const n = J.nodes[ni], W = mul(M, localMatrix(n)), row = { index: ni, name: n.name || "", key: nodeKey(n.name || ""), depth, parent, mesh: n.mesh === undefined ? null : n.mesh, triangles: 0, box: null, centre: null, size: null, pivot: [W[3], W[7], W[11]] };
        if (n.mesh !== undefined && J.meshes && J.meshes[n.mesh]) {
            row.triangles = trianglesOf(J, n.mesh); triangles += row.triangles; row.box = boxOf(J, n.mesh, W);
            if (row.box) { row.centre = [0, 1, 2].map((i) => (row.box.min[i] + row.box.max[i]) / 2); row.size = [0, 1, 2].map((i) => row.box.max[i] - row.box.min[i]); for (let i = 0; i < 3; i++) { all.min[i] = Math.min(all.min[i], row.box.min[i]); all.max[i] = Math.max(all.max[i], row.box.max[i]); } }
        }
        nodes.push(row);
        for (const c of n.children || []) walk(c, W, depth + 1, ni);
    };
    for (const r of scene.nodes || []) walk(r, I4(), 0, null);
    const names = nodes.map((r) => r.name), matched = matchRig(names, rigs), lacking = {};
    for (const r of rigs) { const m = missingNames(r, names); if (m.length) lacking[r.id] = m; }
    const bv = J.bufferViews || [];
    return {
        ok: true, version: pk.version, bytes: pk.totalLength, jsonBytes: pk.jsonLength, extensionsUsed: J.extensionsUsed || [], extensionsRequired: J.extensionsRequired || [],
        counts: { nodes: (J.nodes || []).length, meshes: (J.meshes || []).length, materials: (J.materials || []).length, textures: (J.textures || []).length, images: (J.images || []).length, animations: (J.animations || []).length, skins: (J.skins || []).length },
        triangles, box: all.min[0] === Infinity ? null : all, nodes,
        materials: (J.materials || []).map((m) => m.name || ""), images: (J.images || []).map((im) => ({ name: im.name || "", mimeType: im.mimeType || "", bytes: im.bufferView !== undefined && bv[im.bufferView] ? bv[im.bufferView].byteLength : null })),
        rigs: { matched: matched ? matched.id : null, lacking },
    };
}

const f2 = (v) => (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2), v3 = (v) => `(${v.map(f2).join(", ")})`;
/** The report a person reads: the summary, then one line per node (indented by depth), then the parts maps. */
export function reportLines(r = null) {   // 2026-11-30 (reportDoors): callable bare, the convention's shape -- bare, it says NOT READ: nothing
    if (!r || !r.ok) return [`[glbNodes] NOT READ: ${r ? r.error : "nothing"}`];
    const c = r.counts, out = [`[glbNodes] glTF ${r.version}, ${r.bytes} bytes (JSON ${r.jsonBytes}); ${c.nodes} nodes, ${c.meshes} meshes, ${r.triangles} triangles; ${c.materials} materials, ${c.textures} textures, ${c.images} images; ${c.animations} animations, ${c.skins} skins`,
        `  extensions used: ${r.extensionsUsed.join(", ") || "none"}; required: ${r.extensionsRequired.join(", ") || "none"}`,
        r.box ? `  the model's box: ${v3(r.box.min)} to ${v3(r.box.max)}, size ${v3(r.box.max.map((v, i) => v - r.box.min[i]))} -- which axis is long tells you the facing; which is up, the up axis` : "  no mesh with bounds"];
    out.push("  nodes (name as the file has it; [as the loader leaves it, when different]; triangles, centre, size, pivot):");
    for (const n of r.nodes) out.push(`  ${"  ".repeat(n.depth)}[${n.index}] ${JSON.stringify(n.name)}${n.key !== n.name ? ` [${n.key}]` : ""}${n.mesh !== null ? ` mesh ${n.mesh}, ${n.triangles} tris, centre ${n.centre ? v3(n.centre) : "-"}, size ${n.size ? v3(n.size) : "-"}` : ""}, pivot ${v3(n.pivot)}`);
    out.push(`  parts maps: ${r.rigs.matched ? `MATCHES ${r.rigs.matched}` : "none matches"}${Object.keys(r.rigs.lacking).length ? "; " + Object.entries(r.rigs.lacking).map(([id, m]) => `${id} lacks ${m.length} (${m.slice(0, 3).join(", ")}${m.length > 3 ? ", ..." : ""})`).join("; ") : ""}`);
    return out;
}
