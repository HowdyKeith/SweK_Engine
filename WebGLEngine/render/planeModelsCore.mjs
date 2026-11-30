// WebGLEngine/render/planeModelsCore.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PART OF "AN AIRCRAFT WEARS A DOWNLOADED .glb" THAT HAS NO THREE.JS IN IT (docs/PLANE-GLB-MODEL-SWAP.md, written before this file), for dogfight.html now and the bomber page's fighters later.
// The sub swap's rules (render/subModelsCore.mjs: the up axis, the facing, the triangle budget, the attribution) are reused as they are; this file adds what an aircraft needs:
//   - THE PHYSICS FRAME: nose +X, up +Z, left +Y (physics/mechanics/flightModel6dof.mjs, and the page's drawn aircraft). `planeOrientation` is the sub's orientation (to a Y-up frame, nose +X) and then a proper
//     rotation of +90 degrees about X (y -> z, z -> -y), so the picker's facing and up axis mean what they mean for a sub or a ship.
//   - THE FIT BY LENGTH ALONG THE NOSE: an aircraft's span is often longer than its length, so the x extent (not the longer horizontal side) becomes the drawn hull's length, and the model's box centre goes to the
//     drawn hull's box centre. HULLS holds the page's drawn hulls' boxes, measured on its own geometry (tools/ship/dogfightModels-selfcheck.mjs measures them again in the page).
//   - THE SIDE'S COLOUR: a model's colours moved a fraction toward a side's colour, so the two sides can be told apart.
// Pure: no clock, no random, no Three.js, no DOM. Storage is injected.
"use strict";
import { orientationOf, orientedBounds, snapYaw, UP_AXES, triangleBudget, attributionLine, statusSummary, TRIANGLES } from "./subModelsCore.mjs";

export { UP_AXES, snapYaw, triangleBudget, attributionLine, statusSummary, TRIANGLES };
export const STORE_KEY = "swek.planeModels.v1";
export const DEFAULT_CLASS = "default";
export const DOGFIGHT_CLASSES = Object.freeze(["trainer", "jet"]);
// the drawn hulls' boxes, the group unscaled (the jet's group is drawn at 3x; a model inside it is too): dogfight.html makeAircraft / makeJet, the prop disc not counted
export const HULLS = Object.freeze({
    trainer: Object.freeze({ min: Object.freeze([-4.85, -5.3, -0.8]), max: Object.freeze([4.2, 5.3, 1.65]) }),
    jet: Object.freeze({ min: Object.freeze([-5.4952, -3.9012, -0.75]), max: Object.freeze([6.2, 3.9012, 2.3839]) }),
});
export const DEFAULT_TINT = 0.3, SPAN_MIN = 0.2;
// THE CAPITAL-SHIP BUDGET (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 2.2): the sub budget (TRIANGLES: ok 150,000, refused over 500,000) was set for a tank of TEN boats and would refuse the suggested 913,297-triangle
// model of a page that draws ONE OR TWO capital ships, whose second clone shares the first's geometry. That page's budget is its own; no other budget changes.
export const CAPITAL_TRIANGLES = Object.freeze({ ok: 1000000, warn: 2000000 });
/** A triangle count against a budget ({ ok, warn }; default the sub's TRIANGLES): { level: "ok" | "warn" | "refuse", reason }. With the sub's budget it answers exactly what triangleBudget answers. */
export function budgetFor(count, limits = TRIANGLES) {
    if (limits === TRIANGLES) return triangleBudget(count);
    if (!Number.isFinite(count) || count < 0 || !Number.isInteger(count)) return { level: "refuse", reason: "the triangle count is not a non-negative whole number" };
    if (count <= limits.ok) return { level: "ok", reason: `${count} triangles` };
    if (count <= limits.warn) return { level: "warn", reason: `${count} triangles is heavy; decimate the model if the page slows` };
    return { level: "refuse", reason: `${count} triangles is over the ${limits.warn} this view will draw` };
}

const finite = (v) => typeof v === "number" && Number.isFinite(v);

/**
 * The per-class assignment store. `classes` (default DOGFIGHT_CLASSES) is the page's list; "default" is always added. An entry is { url, yaw, up, name, author, licence, sourceUrl }; `set(cls, entry)` answers
 * { ok: true, entry } or { ok: false, error } and refuses an unknown class, an empty url, a bad up axis or an EMPTY LICENCE ("unknown" is a statement and is allowed). `resolve(kind)` is the kind's own entry,
 * else "default", else null (draw the procedural aircraft).
 */
export function makePlaneModelStore(storage, { classes = DOGFIGHT_CLASSES, key = STORE_KEY } = {}) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null), CLASSES = [...classes, DEFAULT_CLASS];
    const load = () => { try { return (store && JSON.parse(store.getItem(key) || "{}")) || {}; } catch (e) { return {}; } };
    let map = load();
    const save = () => { try { if (store) store.setItem(key, JSON.stringify(map)); } catch (e) { /* storage may be full or blocked */ } };
    const clean = (e) => ({ url: e.url, yaw: e.yaw, up: e.up, name: e.name, author: e.author, licence: e.licence, sourceUrl: e.sourceUrl });
    return {
        classes: Object.freeze(CLASSES.slice()),
        get(cls) { return map[cls] ? clean(map[cls]) : null; },
        set(cls, e = {}) {
            if (!CLASSES.includes(cls)) return { ok: false, error: `unknown class ${JSON.stringify(cls)}` };
            const url = typeof e.url === "string" ? e.url.trim() : "";
            if (!url) return { ok: false, error: "an assignment needs a url" };
            const up = e.up === undefined ? "y" : e.up;
            if (!UP_AXES.includes(up)) return { ok: false, error: `up axis ${JSON.stringify(up)} (${UP_AXES.join(", ")})` };
            const licence = typeof e.licence === "string" ? e.licence.trim() : "";
            if (!licence) return { ok: false, error: "a model with no stated licence is not assigned (write 'unknown' if you do not know)" };
            const str = (v, d) => (typeof v === "string" && v.trim() ? v.trim() : d);
            const entry = { url, yaw: snapYaw(e.yaw), up, name: str(e.name, url.split(/[\\/]/).pop()), author: str(e.author, "unknown"), licence, sourceUrl: str(e.sourceUrl, "") };
            map[cls] = entry; save(); return { ok: true, entry: clean(entry) };
        },
        clear(cls) { delete map[cls]; save(); },
        all() { const o = {}; for (const k of Object.keys(map)) o[k] = clean(map[k]); return o; },
        resolve(kind) { return (CLASSES.includes(kind) && kind !== DEFAULT_CLASS ? this.get(kind) : null) || this.get(DEFAULT_CLASS); },
        reload() { map = load(); return this.all(); },
    };
}

/** The 3x3 row-major matrix taking a model's own axes to the PHYSICS frame: the sub's orientation (Y-up, nose +X), then +90 degrees about X: (x, y, z) -> (x, -z, y). */
export function planeOrientation({ yaw = 0, up = "y" } = {}) {
    const m = orientationOf({ yaw, up }), Z = [1, 0, 0, 0, 0, -1, 0, 1, 0], out = new Array(9).fill(0);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) out[i * 3 + j] += Z[i * 3 + k] * m[k * 3 + j];
    return out.map((v) => (v === 0 ? 0 : v));
}

/** The drawn hull's box for a kind: HULLS[kind], or a box given as { min, max }. Throws on anything else. */
export function hullBox(kind) {
    const b = typeof kind === "string" ? HULLS[kind] : kind;
    if (!b || !Array.isArray(b.min) || !Array.isArray(b.max) || !b.min.every(finite) || !b.max.every(finite) || !(b.max[0] > b.min[0])) throw new Error(`planeModelsCore.hullBox: ${JSON.stringify(kind)} is not a kind (${Object.keys(HULLS).join(", ")}) or a box`);
    return b;
}

/**
 * Where the model goes: { scale, offset ([x, y, z], ADDED after the scaled turn), length, span, height (all scaled), warnings }. The model's x extent becomes the hull's x extent and its box centre the hull's box
 * centre. Warnings: taller than long (the up axis?); a span under SPAN_MIN of the length (the facing?). Throws on a model with no length along the nose.
 */
export function fitPlane(bounds, M, kind, { spanMin = SPAN_MIN } = {}) {   // spanMin null: no span check (a SHIP is narrow by nature: the space page's capital ships)
    const h = hullBox(kind), o = orientedBounds(bounds, M), lx = o.max[0] - o.min[0];
    if (!(lx > 0)) throw new Error("planeModelsCore.fitPlane: the model has no length along the nose");
    const s = (h.max[0] - h.min[0]) / lx, offset = [0, 1, 2].map((i) => { const v = (h.min[i] + h.max[i]) / 2 - ((o.min[i] + o.max[i]) / 2) * s; return v === 0 ? 0 : v; });
    const span = (o.max[1] - o.min[1]) * s, height = (o.max[2] - o.min[2]) * s, length = lx * s, warnings = [];
    if (height > length) warnings.push("the model is taller than it is long: is the up axis right?");
    if (spanMin !== null && span < spanMin * length) warnings.push("the model's span is under a fifth of its length: is the facing right (the nose along +X)?");
    return { scale: s, offset, length, span, height, warnings };
}

/** A colour 0xRRGGBB as sRGB 0..1. */
export const hexRgb = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

/** A model colour (sRGB 0..1) moved `amount` of the way toward a side's colour (0xRRGGBB): 0 keeps it exactly, 1 is the side's colour; amounts outside 0..1 are clamped. */
export function tintToward(rgb, sideHex, amount = DEFAULT_TINT) {
    const t = Math.max(0, Math.min(1, finite(amount) ? amount : 0)), c = hexRgb(sideHex);
    return [0, 1, 2].map((i) => rgb[i] + (c[i] - rgb[i]) * t);
}

export function reportLines() {
    return [`[planeModelsCore] ${DOGFIGHT_CLASSES.join(", ")} + default, key ${STORE_KEY}; the physics frame (nose +X, up +Z); fit by length along the nose to the drawn hull, centred on it; tinted ${DEFAULT_TINT} toward the side`];
}
