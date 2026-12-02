// WebGLEngine/render/shipModels3d.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE THREE.JS HALF OF "A BATTLESHIP3D SHIP WEARS A DOWNLOADED .glb" (docs/SHIP-GLB-MODEL-SWAP.md). render/shipModelsCore.mjs does every number; this file cuts the model into the ship's segments and puts the pieces on.
//
// *** THE PROCEDURAL SHIP STAYS, HIDDEN, AND THAT IS THE DESIGN (as render/subModels3d.mjs). *** A ship is battleship3d.html's { grp, segMeshes, len }: one group per board cell. `applyShipModel` hides each segment's
// own children (kept, so a revert is a set of `visible`), and adds to that segment the PIECE of the model whose triangles' centroids lie in its cell. The page's reveal, hit tint, placement tint, crack in half and
// sink all walk the segments' materials, so every piece has its own cloned materials, and each piece starts with the state its segment's procedural meshes are in at that moment (opacity, transparency, shadow):
// a model that loads while the enemy fleet is hidden is hidden too. The model is RIGID (its turrets do not turn; the procedural ones never did).
//
// `createShipModelHost` is the orchestration: `dress(ship)` dresses a ship now when its model is loaded (so a new game's ships never flash procedural), starts the load when it is not, and reverts a ship whose
// assignment went away; a load is cached per url, a failed load does not stick, and a result that arrives after the assignment changed, or for a ship no longer in a scene, is dropped.
"use strict";
import { shipOrientation, placement, cutCounts, segmentOffset, triangleBudget, attributionLine } from "./shipModelsCore.mjs";
import { sceneInfo, defaultLoad } from "./subModels3d.mjs";

export { defaultLoad };

const refState = (seg) => {   // the state of the segment's first procedural mesh: what the page has done to this segment so far
    let ref = null; seg.traverse((o) => { if (!ref && o.isMesh && o.material && !o.userData.shipModelPiece) ref = o; });
    const m = ref && (Array.isArray(ref.material) ? ref.material[0] : ref.material);
    return { transparent: m ? !!m.transparent : false, opacity: m && typeof m.opacity === "number" ? m.opacity : 1, castShadow: ref ? !!ref.castShadow : true };
};

/**
 * Put a model on a built ship. `scene` is the loaded template (cloned, not changed); `entry` a store entry ({ yaw, up, draft, ... }). Throws, and leaves the ship as it was, when the model is refused
 * (too many triangles, no horizontal extent, a bad draft). Answers { place, triangles, counts, warnings, attribution }.
 */
export function applyShipModel(THREE, ship, scene, entry) {
    const { grp, segMeshes, len } = ship;
    if (!grp || !Array.isArray(segMeshes) || segMeshes.length !== len) throw new Error("shipModels3d.applyShipModel: a ship needs grp, segMeshes and len (one segment per cell)");
    if (grp.userData.shipModel) revertShipModel(ship);
    const info = sceneInfo(THREE, scene), budget = triangleBudget(info.triangles);
    if (budget.level === "refuse") throw new Error(budget.reason);
    const M = shipOrientation({ yaw: entry.yaw, up: entry.up }), place = placement(info.bounds, M, len, entry.draft), s = place.scale, off = place.offset;
    const T = new THREE.Matrix4().set(M[0] * s, M[1] * s, M[2] * s, off[0], M[3] * s, M[4] * s, M[5] * s, off[1], M[6] * s, M[7] * s, M[8] * s, off[2], 0, 0, 0, 1);
    scene.updateMatrixWorld(true);
    // every triangle of every mesh, in the ship frame: the geometry non-indexed and moved by T * the mesh's own world matrix; its material index; its centroid's x
    const parts = [];
    scene.traverse((n) => {
        if (!n.isMesh || !n.geometry || !n.geometry.attributes.position) return;
        const g = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry.clone();
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(T, n.matrixWorld));
        const mats = Array.isArray(n.material) ? n.material : [n.material], tri = Math.floor(g.attributes.position.count / 3), matOf = new Array(tri).fill(0);
        if (Array.isArray(n.material)) for (const gr of g.groups) for (let t = Math.floor(gr.start / 3); t < Math.min(tri, Math.floor((gr.start + gr.count) / 3)); t++) matOf[t] = gr.materialIndex || 0;
        const p = g.attributes.position.array, xs = new Array(tri);
        for (let t = 0; t < tri; t++) xs[t] = (p[t * 9] + p[t * 9 + 3] + p[t * 9 + 6]) / 3;
        parts.push({ g, mats, matOf, xs });
    });
    const allXs = parts.flatMap((q) => q.xs), cut = cutCounts(allXs, len);
    const pieces = [], hidden = [], ownMats = [], geos = [];
    let k = 0;
    const bins = segMeshes.map(() => new Map());   // per segment: material -> triangle list [{ part, t }]
    for (const q of parts) for (let t = 0; t < q.xs.length; t++, k++) { const seg = cut.of[k], mat = q.mats[q.matOf[t]] || q.mats[0], b = bins[seg]; if (!b.has(mat)) b.set(mat, []); b.get(mat).push([q, t]); }
    segMeshes.forEach((seg, i) => {
        const st = refState(seg);
        for (const c of seg.children) if (!c.userData.shipModelPiece) { hidden.push([c, c.visible]); c.visible = false; }
        const dx = -(seg.userData && typeof seg.userData.localOff === "number" ? seg.userData.localOff : segmentOffset(i, len));
        for (const [mat, list] of bins[i]) {
            const src = list[0][0].g, geo = new THREE.BufferGeometry();
            for (const name of Object.keys(src.attributes)) {
                const a = src.attributes[name], n = a.itemSize, out = new a.array.constructor(list.length * 3 * n);
                let w = 0; for (const [q, t] of list) { const arr = q.g.attributes[name] ? q.g.attributes[name].array : null; for (let v = 0; v < 3 * n; v++) out[w++] = arr ? arr[t * 3 * n + v] : 0; }
                geo.setAttribute(name, new THREE.BufferAttribute(out, n, a.normalized));
            }
            geo.translate(dx, 0, 0); geos.push(geo);
            const m = mat.clone(); m.transparent = st.transparent || m.transparent; m.opacity = st.opacity * (typeof mat.opacity === "number" ? mat.opacity : 1); ownMats.push(m);
            const mesh = new THREE.Mesh(geo, m); mesh.castShadow = st.castShadow; mesh.userData.shipModelPiece = true; mesh.name = "shipModelPiece";
            seg.add(mesh); pieces.push({ seg, mesh });
        }
    });
    for (const q of parts) q.g.dispose();
    const warnings = [...place.warnings, ...cut.warnings]; if (budget.level === "warn") warnings.push(budget.reason);
    grp.userData.shipModel = { entry: { ...entry }, pieces, hidden, mats: ownMats, geos, place, counts: cut.counts, triangles: info.triangles, warnings, attribution: attributionLine(entry) };
    return { place, triangles: info.triangles, counts: cut.counts, warnings, attribution: grp.userData.shipModel.attribution };
}

/** Take a model off a ship: the pieces removed, their geometry and materials disposed, the procedural children as visible as they were. Answers true when there was a model. */
export function revertShipModel(ship) {
    const grp = ship && ship.grp, m = grp && grp.userData.shipModel; if (!m) return false;
    for (const { seg, mesh } of m.pieces) seg.remove(mesh);
    for (const g of m.geos) g.dispose();
    for (const x of m.mats) x.dispose();
    for (const [c, v] of m.hidden) c.visible = v;
    delete grp.userData.shipModel; return true;
}

/**
 * The host the page calls. `store` is a render/shipModelsCore.mjs store; `load(url)` answers a Promise of a loaded scene (default: the sub swap's defaultLoad, which reads Draco files too).
 * dress(ship) -> the ship's state { status: "procedural" | "loading" | "model" | "failed", reason, attribution, warnings, triangles } (kept on ship.grp.userData.modelState); release(ship) takes the model off;
 * settled() resolves when no load is in flight; cached() is the number of templates held.
 */
export function createShipModelHost(THREE, { store, load = defaultLoad } = {}) {
    if (!store || typeof store.resolve !== "function") throw new Error("shipModels3d.createShipModelHost: a store with resolve() is needed");
    const cache = new Map(), ready = new Map(), inflight = new Set();
    const template = (url) => {
        if (!cache.has(url)) {
            const p = Promise.resolve().then(() => load(url)).then((scene) => { if (!scene) throw new Error("the file holds no scene"); ready.set(url, scene); return scene; });
            p.catch(() => { if (cache.get(url) === p) cache.delete(url); });   // a failed load does not stick: the next dress retries
            cache.set(url, p);
        }
        return cache.get(url);
    };
    const put = (ship, st, scene, entry) => {
        try { const r = applyShipModel(THREE, ship, scene, entry); st.status = "model"; st.attribution = r.attribution; st.warnings = r.warnings; st.triangles = r.triangles; }
        catch (e) { st.status = "failed"; st.reason = String((e && e.message) || e).slice(0, 200); }
    };
    return {
        dress(ship) {
            const grp = ship.grp, entry = store.resolve(ship.name), st = grp.userData.modelState || (grp.userData.modelState = { key: "", status: "procedural", reason: "", attribution: "", warnings: [], triangles: 0 });
            const key = entry ? JSON.stringify([entry.url, entry.yaw, entry.up, entry.draft]) : "";
            if (st.key === key && st.status !== "failed") return st;
            st.key = key; st.reason = ""; st.attribution = ""; st.warnings = []; st.triangles = 0;
            if (grp.userData.shipModel) revertShipModel(ship);
            if (!entry) { st.status = "procedural"; return st; }
            if (ready.has(entry.url)) { put(ship, st, ready.get(entry.url), entry); return st; }
            st.status = "loading";
            const job = template(entry.url).then((scene) => {
                if (st.key !== key || !grp.parent) return;   // the assignment changed, or the ship left the scene, while this was loading
                put(ship, st, scene, entry);
            }, (e) => { if (st.key === key) { st.status = "failed"; st.reason = String((e && e.message) || e).slice(0, 200); } });
            inflight.add(job); job.finally(() => inflight.delete(job));
            return st;
        },
        release(ship) { const st = ship.grp.userData.modelState; if (st) { st.key = ""; st.status = "procedural"; } return revertShipModel(ship); },
        settled: async () => { while (inflight.size) await Promise.all([...inflight]); },
        cached: () => cache.size,
    };
}

export function reportLines() {
    return ["[shipModels3d] a model is cut by triangle centroid into the ship's segments: each segment's procedural children hidden and kept, its piece added with its own materials in the segment's present state; rigid; the procedural ship is the fallback"];
}
