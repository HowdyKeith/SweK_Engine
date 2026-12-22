// FILE: render/spriteStackVox.mjs
// VERSION: v1 -- Round K, arm G (docs/sprite-stacking.md sections 13.8 and 13.9, registered before this file existed)
//
// THE THREE.JS VOXELISER ON THE FOUR ROUND J MODELS. Round J built its four models (MS shell, MB block, ML large sphere, MC colour ball) as voxel JSON by hand, so the engine's own voxeliser
// (ui/assetVoxelizer.js, `voxelizeObject`) was not under test (12.7: "the three.js voxeliser on the four models" was not done). This file makes a three.js STAND-IN for each model, runs the voxeliser on
// it, and compares what comes back with the hand model: the shape (voxel-set intersection over union), the dims, the colours, and whether the rows of Round C that are about ANY voxel grid still hold.
//
// The stand-ins are not the same objects as the hand models and 13.8 says where they differ: MC's colours are a hash of voxel POSITIONS, which no mesh carries, so its stand-in is a ball with sixteen
// flat per-triangle colours; ML's eight height bands blur across triangles. Every stand-in puts its colours in a vertex-colour attribute (the voxeliser reads the first material of an array only, and
// reads the material's colour through three's colour management, which would move the bytes); the attribute reaches the voxel as `Math.round(255 * value)`.
//
//   standIn       the three.js group for a model id and a size (default: the registered size); `voxelise` runs voxelizeObject on it (three and voxelizeObject are PASSED IN: this file imports no three).
//   boundsOf, overlap, faceMajority, paletteHeld   the readings, pure on voxel JSON.
//   readVox       the registered read: the voxeliser on each of the four stand-ins, against the hand models, with Round J's measureModel on both.
//   voxRows       the rows KG1 to KG8, each { id, held, hard, text, detail }; KG7 is a hard row (a miss names a quirk of the voxeliser's JSON, to be said and not budgeted away).
//   voxWords      the reading.
//
// Imports render/spriteStackModels.mjs (Round J, not edited). Runs in node and in a page.
"use strict";
import { FACE_COLOURS, BLOCK_COLOUR, BAND_COLOURS, PALETTE16, hashOf, MODEL_IDS, MODEL_TITLES, modelOf, measureModel, modelRows } from "./spriteStackModels.mjs";

/** The registered stand-ins: `size` is a box's side or a sphere's radius in units; one voxel per unit, so a voxel is a unit cube as in the hand models. */
export const STANDINS = Object.freeze({
    MS: Object.freeze({ shape: "box", size: 24, fill: false }),
    MB: Object.freeze({ shape: "box", size: 24, fill: true }),
    ML: Object.freeze({ shape: "sphere", size: 30, fill: true }),
    MC: Object.freeze({ shape: "sphere", size: 11.5, fill: true }),
});
/** The voxeliser's `resolution` (voxels along the longest axis): the side of a box, the diameter of a sphere. */
export const resolutionOf = (id, size = STANDINS[id].size) => Math.round(STANDINS[id].shape === "box" ? size : 2 * size);
/** BoxGeometry's six groups of four vertices, in order. */
export const BOX_FACE_ORDER = Object.freeze(["right", "left", "top", "bottom", "back", "front"]);

/** Write a three `color` attribute (floats 0..1, so a voxel's byte is exactly the registered byte) from fn(vertexIndex, x, y, z) -> [r, g, b] in 0..255. */
function paint(THREE, geo, fn) {
    const pos = geo.attributes.position, n = pos.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const c = fn(i, pos.getX(i), pos.getY(i), pos.getZ(i)); arr[i * 3] = c[0] / 255; arr[i * 3 + 1] = c[1] / 255; arr[i * 3 + 2] = c[2] / 255; }
    geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return geo;
}

/** The three.js group of a model id. `size` defaults to the registered one (a gate's fixtures pass a smaller one). */
export function standIn(THREE, id, size = (STANDINS[id] || {}).size) {
    if (!STANDINS[id]) throw new Error("no such model: " + id);
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    let geo;
    if (id === "MS") geo = paint(THREE, new THREE.BoxGeometry(size, size, size), (i) => FACE_COLOURS[BOX_FACE_ORDER[Math.floor(i / 4)]]);
    else if (id === "MB") geo = paint(THREE, new THREE.BoxGeometry(size, size, size), () => BLOCK_COLOUR);
    else if (id === "ML") geo = paint(THREE, new THREE.SphereGeometry(size, 64, 48), (i, x, y) => BAND_COLOURS[Math.max(0, Math.min(7, Math.floor((y + size) / ((2 * size) / 8))))]);
    else geo = paint(THREE, new THREE.SphereGeometry(size, 32, 24).toNonIndexed(), (i) => PALETTE16[hashOf(Math.floor(i / 3), 0, 0) & 15]);
    g.add(new THREE.Mesh(geo, mat));
    return g;
}

/** The voxeliser's own JSON for a model id at one voxel per unit. */
export function voxelise(THREE, voxelizeObject, id, size = STANDINS[id].size) {
    return voxelizeObject(THREE, standIn(THREE, id, size), { resolution: resolutionOf(id, size), fill: STANDINS[id].fill }).toJSON();
}

/** Bounding box of a voxel list, and its dims. */
export function boundsOf(json) {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const v of json.voxels) for (let a = 0; a < 3; a++) { if (v[a] < min[a]) min[a] = v[a]; if (v[a] > max[a]) max[a] = v[a]; }
    return { min, max, dims: json.voxels.length ? [max[0] - min[0] + 1, max[1] - min[1] + 1, max[2] - min[2] + 1] : [0, 0, 0] };
}

/** Voxel-set intersection over union after aligning the two sets' minimum corners. */
export function overlap(a, b) {
    const ba = boundsOf(a), bb = boundsOf(b), key = (v, m) => (v[0] - m[0]) + "," + (v[1] - m[1]) + "," + (v[2] - m[2]);
    const sa = new Set(a.voxels.map((v) => key(v, ba.min)));
    let inter = 0; const sb = new Set();
    for (const v of b.voxels) { const k = key(v, bb.min); sb.add(k); if (sa.has(k)) inter++; }
    const union = sa.size + sb.size - inter;
    return { a: sa.size, b: sb.size, inter, union, iou: union ? inter / union : 1 };
}

/** The most common colour among the voxels in the middle of each face of a box-shaped voxel set (the cells at least 2 in from every edge of that face). */
export function faceMajority(json) {
    const { min, max } = boundsOf(json), out = {};
    const plane = { right: [0, max[0]], left: [0, min[0]], top: [1, max[1]], bottom: [1, min[1]], back: [2, max[2]], front: [2, min[2]] };
    for (const [face, [axis, at]] of Object.entries(plane)) {
        const counts = new Map(), other = [0, 1, 2].filter((a) => a !== axis);
        for (const v of json.voxels) {
            if (v[axis] !== at) continue;
            if (other.some((a) => v[a] < min[a] + 2 || v[a] > max[a] - 2)) continue;
            const k = v[3] + "," + v[4] + "," + v[5]; counts.set(k, (counts.get(k) || 0) + 1);
        }
        let best = null, bn = 0; for (const [k, c] of counts) if (c > bn) { best = k; bn = c; }
        out[face] = best ? best.split(",").map(Number) : null;
    }
    return out;
}

export const within = (a, b, tol = 8) => !!a && !!b && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol);

/** How many of the sixteen palette colours at least one voxel carries within `tol` per channel. */
export function paletteHeld(json, tol = 8) {
    let held = 0;
    for (const p of PALETTE16) if (json.voxels.some((v) => within([v[3], v[4], v[5]], p, tol))) held++;
    return held;
}

/** The registered read: the voxeliser on each stand-in at its registered size, against the hand model; measureModel (Round J) on both. */
export function readVox(THREE, voxelizeObject) {
    const out = {};
    for (const id of MODEL_IDS) {
        const hand = modelOf(id), vox = voxelise(THREE, voxelizeObject, id);
        out[id] = { id, hand, vox, handBounds: boundsOf(hand), voxBounds: boundsOf(vox), overlap: overlap(hand, vox), handM: measureModel(hand), voxM: measureModel(vox) };
    }
    return out;
}

const pc = (x) => (100 * x).toFixed(2);

/** KG1 to KG8 over readVox's result. */
export function voxRows(V) {
    const ids = MODEL_IDS, rows = [], all = (f) => ids.every((id) => f(V[id], id));
    const worst = (f) => ids.map((id) => `${id} ${f(V[id])}`).join(", ");
    rows.push({ id: "KG1", hard: false, held: all((m) => m.vox.voxels.length >= 100), text: "the voxeliser runs on all four three.js stand-ins at one voxel per unit and returns at least 100 voxels each", detail: worst((m) => `${m.vox.voxels.length} voxels`) });
    rows.push({ id: "KG2", hard: false, held: all((m) => m.voxBounds.dims.join("x") === m.handBounds.dims.join("x") && m.vox.dims.join("x") === m.handBounds.dims.join("x")),
        text: "the voxeliser's dims equal the bounding box of the hand model's voxels on all four", detail: worst((m) => `${m.vox.dims.join("x")} (voxels span ${m.voxBounds.dims.join("x")}) against hand ${m.handBounds.dims.join("x")}`) });
    rows.push({ id: "KG3a", hard: false, held: V.MS.overlap.iou >= 0.9 && V.MB.overlap.iou >= 0.9, text: "voxel-set intersection over union with the hand model, aligned at the minimum corner: block and shell at least 0.9", detail: `shell ${V.MS.overlap.iou.toFixed(3)}, block ${V.MB.overlap.iou.toFixed(3)}` });
    rows.push({ id: "KG3b", hard: false, held: V.ML.overlap.iou >= 0.9 && V.MC.overlap.iou >= 0.85, text: "the same: large sphere at least 0.9 and colour ball at least 0.85", detail: `large ${V.ML.overlap.iou.toFixed(3)}, colours ${V.MC.overlap.iou.toFixed(3)}` });
    const sh = V.MS.hand.voxels.length;
    rows.push({ id: "KG4", hard: false, held: Math.abs(V.MS.vox.voxels.length - sh) * 5 <= sh, text: "the voxelised shell's voxel count is within 20 percent of the hand shell's", detail: `${V.MS.vox.voxels.length} against ${sh}` });
    const fm = faceMajority(V.MS.vox), got = Object.keys(FACE_COLOURS).filter((f) => within(fm[f], FACE_COLOURS[f], 8));
    rows.push({ id: "KG5", hard: false, held: got.length >= 5, text: "the voxelised shell recovers at least five of the six face colours within 8 per channel", detail: `${got.length} of 6 (${Object.keys(FACE_COLOURS).map((f) => f + " " + (fm[f] ? fm[f].join("/") : "none")).join(", ")})` });
    const ph = paletteHeld(V.MC.vox, 8);
    rows.push({ id: "KG6", hard: false, held: ph >= 12, text: "the voxelised colour ball holds at least 12 of the 16 palette colours within 8 per channel", detail: `${ph} of 16` });
    const M = Object.fromEntries(ids.map((id) => [id, V[id].voxM])), mr = modelRows(M).slice(0, 4);
    rows.push({ id: "KG7", hard: true, held: mr.every((r) => r.held), text: "Round C's P1, P2, P3, G1 and G4 hold on all four voxeliser outputs", detail: mr.map((r) => `${r.id} ${r.held ? "held" : "MISSED"}`).join(", ") + (mr.every((r) => r.held) ? "" : " (" + mr.filter((r) => !r.held).map((r) => r.detail).join(" | ") + ")") });
    rows.push({ id: "KG8", hard: false, held: all((m) => Math.abs(m.voxM.g.g2.missFraction - m.handM.g.g2.missFraction) <= 0.01), text: "at lean 2 each voxelised model's miss fraction is within 1 point of the hand model's",
        detail: worst((m) => `${pc(m.voxM.g.g2.missFraction)} % against hand ${pc(m.handM.g.g2.missFraction)} %`) });
    return rows;
}

export function voxWords(rows, V) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (!by.KG7.held) return "THE VOXELISER'S OUTPUT IS NOT A GRID THE STACK'S BASIC ROWS HOLD ON FOR AT LEAST ONE MODEL";
    const shape = by.KG3a.held && by.KG3b.held ? "THE VOXELISER RETURNS THE HAND MODELS' SHAPES (OVERLAP " + MODEL_IDS.map((id) => `${id} ${V[id].overlap.iou.toFixed(2)}`).join(", ") + ")" : "THE VOXELISER DOES NOT RETURN AT LEAST ONE HAND MODEL'S SHAPE (OVERLAP " + MODEL_IDS.map((id) => `${id} ${V[id].overlap.iou.toFixed(2)}`).join(", ") + ")";
    const colour = by.KG5.held && by.KG6.held ? "AND ITS COLOURS COME BACK" : "AND ITS COLOURS DO NOT ALL COME BACK";
    const loss = by.KG8.held ? "AND THE LEAN-2 LOSS IS THE HAND MODELS' TO WITHIN A POINT" : "AND THE LEAN-2 LOSS DIFFERS FROM THE HAND MODELS' BY MORE THAN A POINT ON AT LEAST ONE";
    return `${shape}; ${colour}; ${loss}`;
}

export const TITLES = MODEL_TITLES;
