// WebGLEngine/render/planeModels3d.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE THREE.JS HALF OF "AN AIRCRAFT WEARS A DOWNLOADED .glb" (docs/PLANE-GLB-MODEL-SWAP.md). render/planeModelsCore.mjs does every number; this file puts the model on a drawn aircraft's group.
//
// *** THE PROCEDURAL AIRCRAFT STAYS, HIDDEN (as the sub and ship swaps). *** Every procedural child of the group -- the prop disc too -- is hidden and kept; a `planeModel` group is added. The model's cloned
// meshes are APPENDED to `group.userData.hull`, the list dogfight.html's own death code walks to turn an aircraft HULL_DEAD, so a kill darkens the model with no change to that code; a group already marked
// `userData.dead` is dressed dark at once (a late load). Materials are cloned per aircraft and moved toward the side's colour unless `keepColours`. The model is RIGID.
//
// `createPlaneModelHost` is the orchestration: `dress(group, { kind, color })` dresses an aircraft now when its model is loaded, starts the load when it is not, and reverts one whose assignment went away; a load is
// cached per url, a failed load does not stick, and a result that arrives after the assignment changed, or for a group no longer in a scene, is dropped.
"use strict";
import { planeOrientation, fitPlane, tintToward, budgetFor, attributionLine, DEFAULT_TINT, TRIANGLES } from "./planeModelsCore.mjs";
import { sceneInfo, defaultLoad } from "./subModels3d.mjs";

export { defaultLoad };

/**
 * Put a model on a drawn aircraft's group. `scene` is the loaded template (cloned, not changed); `entry` a store entry. Options: kind ("trainer" | "jet" | a { min, max } box), color (the side's 0xRRGGBB),
 * keepColours, tint (0.3), deadMaterial (used when the group is already dead), budget ({ ok, warn }, default the sub's TRIANGLES), hide (the children to hide; default every child -- the bomber keeps its turrets and engines, docs/BOMBER-GLB-MODEL-SWAP.md). Throws, and leaves the group as it was, on a refused model. Answers { fit, triangles, warnings, attribution }.
 */
export function applyPlaneModel(THREE, group, scene, entry, { kind, color = 0xffffff, keepColours = false, tint = DEFAULT_TINT, deadMaterial = null, hide = null, budget: limits = TRIANGLES, spanMin } = {}) {
    if (group.userData.planeModel) revertPlaneModel(group);
    const info = sceneInfo(THREE, scene), budget = budgetFor(info.triangles, limits);
    if (budget.level === "refuse") throw new Error(budget.reason);
    const M = planeOrientation({ yaw: entry.yaw, up: entry.up }), fit = fitPlane(info.bounds, M, kind, spanMin === undefined ? {} : { spanMin }), s = fit.scale, off = fit.offset;
    const wrap = new THREE.Group(); wrap.name = "planeModel";
    new THREE.Matrix4().set(M[0] * s, M[1] * s, M[2] * s, off[0], M[3] * s, M[4] * s, M[5] * s, off[1], M[6] * s, M[7] * s, M[8] * s, off[2], 0, 0, 0, 1).decompose(wrap.position, wrap.quaternion, wrap.scale);
    const root = scene.clone(true), mats = [], meshes = [];
    const own = (m) => {
        const c = m.clone();
        if (!keepColours && c.color && c.color.isColor) { const cur = c.color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace), t = tintToward([cur.r, cur.g, cur.b], color, tint); c.color.setRGB(t[0], t[1], t[2], THREE.SRGBColorSpace); }
        mats.push(c); return c;
    };
    root.traverse((n) => { if (n.isMesh && n.material) { n.material = Array.isArray(n.material) ? n.material.map(own) : own(n.material); meshes.push(n); } });
    wrap.add(root);
    const hidden = [];
    for (const c of hide || group.children.slice()) { hidden.push([c, c.visible]); c.visible = false; }
    const hullWas = Array.isArray(group.userData.hull) ? group.userData.hull.slice() : null;
    group.userData.hull = [...(hullWas || []), ...meshes];
    if (group.userData.dead && deadMaterial) for (const m of meshes) m.material = deadMaterial;
    group.add(wrap);
    const warnings = [...fit.warnings]; if (budget.level === "warn") warnings.push(budget.reason);
    group.userData.planeModel = { entry: { ...entry }, wrap, mats, meshes, hidden, hullWas, onRevert: [], fit, triangles: info.triangles, warnings, attribution: attributionLine(entry) };
    return { fit, triangles: info.triangles, warnings, attribution: group.userData.planeModel.attribution };
}

/**
 * The box of `meshes` (default the group's userData.hull) in the GROUP'S OWN FRAME, point by point: { min, max }. A turned group measures what an unturned one does (a world box turned back would be inflated).
 * The page measures each aircraft once, before any model is on it, and passes the box as the kind (render/planeModelsCore.mjs fitPlane takes a box).
 */
export function hullBoxOf(THREE, group, meshes = group.userData.hull || []) {
    group.updateMatrixWorld(true);
    const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), T = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const m of meshes) { const p = m.geometry && m.geometry.attributes.position; if (!p) continue; T.multiplyMatrices(inv, m.matrixWorld); for (let k = 0; k < p.count; k++) b.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(T)); }
    if (b.isEmpty()) throw new Error("planeModels3d.hullBoxOf: nothing to measure");
    return { min: b.min.toArray(), max: b.max.toArray() };
}

/** Take a model off: the wrap removed, its cloned materials disposed, the procedural children as visible as they were, userData.hull as it was. Answers true when there was a model. */
export function revertPlaneModel(group) {
    const m = group && group.userData.planeModel; if (!m) return false;
    for (const f of (m.onRevert || []).splice(0).reverse()) f();   // what was built on the model (a rig's pivots) is undone first, the last built first
    group.remove(m.wrap);
    for (const x of m.mats) x.dispose();
    for (const [c, v] of m.hidden) c.visible = v;
    if (m.hullWas) group.userData.hull = m.hullWas; else delete group.userData.hull;
    delete group.userData.planeModel; return true;
}

/**
 * The host the page calls. `store` is a render/planeModelsCore.mjs store; `load(url)` answers a Promise of a loaded scene (default: the sub swap's defaultLoad, which reads Draco files too).
 * Options read on every dress: keepColours, tint, deadMaterial, budget (the triangle budget, default the sub's; the capital-ship page passes CAPITAL_TRIANGLES), afterApply(group, entry, how) (called once per
 * successful apply; what it returns, a list, joins the state's warnings) (in `opts`, so a page can change them). dress(group, { kind, color, cls, hide }) -- `cls` is the store class to look up when `kind` is a measured box
 * (the bomber page), else `kind` is both -- the state { status: "procedural" | "loading" | "model" | "failed",
 * reason, attribution, warnings, triangles } (kept on group.userData.modelState); release(group) takes the model off; settled() resolves when no load is in flight; cached() is the number of templates held.
 */
export function createPlaneModelHost(THREE, { store, load = defaultLoad, keepColours = false, tint = DEFAULT_TINT, deadMaterial = null, budget = TRIANGLES, afterApply = null } = {}) {
    if (!store || typeof store.resolve !== "function") throw new Error("planeModels3d.createPlaneModelHost: a store with resolve() is needed");
    const cache = new Map(), ready = new Map(), inflight = new Set(), opts = { keepColours, tint, deadMaterial, budget, afterApply };
    const template = (url) => {
        if (!cache.has(url)) {
            const p = Promise.resolve().then(() => load(url)).then((scene) => { if (!scene) throw new Error("the file holds no scene"); ready.set(url, scene); return scene; });
            p.catch(() => { if (cache.get(url) === p) cache.delete(url); });   // a failed load does not stick: the next dress retries
            cache.set(url, p);
        }
        return cache.get(url);
    };
    const put = (group, st, scene, entry, how) => {
        try { const r = applyPlaneModel(THREE, group, scene, entry, { ...how, keepColours: opts.keepColours, tint: opts.tint, deadMaterial: opts.deadMaterial, budget: opts.budget }); st.status = "model"; st.attribution = r.attribution; st.warnings = r.warnings; st.triangles = r.triangles;
            if (opts.afterApply) { const more = opts.afterApply(group, entry, how); if (Array.isArray(more)) st.warnings = [...st.warnings, ...more]; } }   // a page builds on the model here (a rig); its warnings join the state's
        catch (e) { st.status = "failed"; st.reason = String((e && e.message) || e).slice(0, 200); }
    };
    return {
        opts,
        dress(group, how = {}) {
            const entry = store.resolve(how.cls !== undefined ? how.cls : how.kind), st = group.userData.modelState || (group.userData.modelState = { key: "", status: "procedural", reason: "", attribution: "", warnings: [], triangles: 0 });
            const key = entry ? JSON.stringify([entry.url, entry.yaw, entry.up, how.cls, how.kind, how.color, opts.keepColours, opts.tint]) : "";
            if (st.key === key && st.status !== "failed") return st;
            st.key = key; st.reason = ""; st.attribution = ""; st.warnings = []; st.triangles = 0;
            if (group.userData.planeModel) revertPlaneModel(group);
            if (!entry) { st.status = "procedural"; return st; }
            if (ready.has(entry.url)) { put(group, st, ready.get(entry.url), entry, how); return st; }
            st.status = "loading";
            const job = template(entry.url).then((scene) => {
                if (st.key !== key || !group.parent) return;   // the assignment changed, or the aircraft left the scene, while this was loading
                put(group, st, scene, entry, how);
            }, (e) => { if (st.key === key) { st.status = "failed"; st.reason = String((e && e.message) || e).slice(0, 200); } });
            inflight.add(job); job.finally(() => inflight.delete(job));
            return st;
        },
        release(group) { const st = group.userData.modelState; if (st) { st.key = ""; st.status = "procedural"; } return revertPlaneModel(group); },
        settled: async () => { while (inflight.size) await Promise.all([...inflight]); },
        cached: () => cache.size,
    };
}

export function reportLines() {
    return ["[planeModels3d] a model is a child of the drawn aircraft: its children hidden and kept, the model's meshes on userData.hull so the page's death code darkens them, per-aircraft materials tinted toward the side; rigid; the drawn aircraft is the fallback"];
}
