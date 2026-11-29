// WebGLEngine/render/shipModelsCore.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PART OF "A BATTLESHIP3D SHIP WEARS A DOWNLOADED .glb" THAT HAS NO THREE.JS IN IT (docs/SHIP-GLB-MODEL-SWAP.md, written before this file). The sub swap's rules (render/subModelsCore.mjs:
// the up axis, the facing, the triangle budget, the attribution) are reused as they are; this file adds what a ship of battleship3d.html needs and a submarine does not:
//   - THE SHIP FRAME is battleship3d.html's buildShipBody: nose -X (segment 0 is the bow), up +Y, the hull `len` cells of CELL = 3 long, centred on the origin. The picker's facing means what it means for a sub
//     (yaw 0: the model's nose along its own +X once the up axis is fixed), and `shipOrientation` turns that 180 degrees about +Y to bring the nose to -X.
//   - THE FIT: the longer horizontal side is the procedural hull's length, len * CELL * 0.98; the bottom goes to the procedural keel (y -0.25), lowered by DRAFT * the scaled height (0..0.6, default 0).
//   - THE CUT: every triangle goes to the segment whose cell holds its centroid's x (`segmentOf`), so a hit, a reveal and a crack in half -- all of which the page does per segment -- still work on a model.
// Pure: no clock, no random, no Three.js, no DOM. Storage is injected.
"use strict";
import { orientationOf, orientedBounds, fitScale, centering, snapYaw, UP_AXES, triangleBudget, attributionLine, statusSummary, TRIANGLES } from "./subModelsCore.mjs";

export { UP_AXES, snapYaw, triangleBudget, attributionLine, statusSummary, TRIANGLES };
export const STORE_KEY = "swek.shipModels.v1";
export const DEFAULT_CLASS = "default";
export const SHIP_CLASSES = Object.freeze(["CARRIER", "BATTLESHIP", "CRUISER", "DESTROYER"]);   // battleship3d.html FLEET_DEF, in its order
export const SHIP_LENGTHS = Object.freeze({ CARRIER: 4, BATTLESHIP: 3, CRUISER: 3, DESTROYER: 2 });
export const SHIP_MODEL_CLASSES = Object.freeze([...SHIP_CLASSES, DEFAULT_CLASS]);
export const CELL = 3, LENGTH_FRACTION = 0.98, KEEL_Y = -0.25, DRAFT_MAX = 0.6;

const finite = (v) => typeof v === "number" && Number.isFinite(v);

/** The class a ship's model is looked up under: its own name when it is one of the four, else "default". */
export const shipModelClass = (name) => (SHIP_CLASSES.includes(name) ? name : DEFAULT_CLASS);

/** The draft read from an entry: undefined is 0; a number in 0..DRAFT_MAX is itself; anything else is null (refused). */
export const readDraft = (d) => (d === undefined || d === null || d === "" ? 0 : finite(+d) && +d >= 0 && +d <= DRAFT_MAX ? +d : null);

/**
 * The per-class assignment store. An entry is { url, yaw, up, draft, name, author, licence, sourceUrl }. `set(cls, entry)` answers { ok: true, entry } or { ok: false, error }: an unknown class, an empty url,
 * an up axis that is not one of UP_AXES, a draft outside 0..0.6, or an EMPTY LICENCE is refused and nothing is stored. `resolve(name)` is the ship's own class entry, else "default", else null (procedural).
 */
export function makeShipModelStore(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const load = () => { try { return (store && JSON.parse(store.getItem(STORE_KEY) || "{}")) || {}; } catch (e) { return {}; } };
    let map = load();
    const save = () => { try { if (store) store.setItem(STORE_KEY, JSON.stringify(map)); } catch (e) { /* storage may be full or blocked */ } };
    const clean = (e) => ({ url: e.url, yaw: e.yaw, up: e.up, draft: e.draft, name: e.name, author: e.author, licence: e.licence, sourceUrl: e.sourceUrl });
    return {
        get(cls) { return map[cls] ? clean(map[cls]) : null; },
        set(cls, e = {}) {
            if (!SHIP_MODEL_CLASSES.includes(cls)) return { ok: false, error: `unknown class ${JSON.stringify(cls)}` };
            const url = typeof e.url === "string" ? e.url.trim() : "";
            if (!url) return { ok: false, error: "an assignment needs a url" };
            const up = e.up === undefined ? "y" : e.up;
            if (!UP_AXES.includes(up)) return { ok: false, error: `up axis ${JSON.stringify(up)} (${UP_AXES.join(", ")})` };
            const draft = readDraft(e.draft);
            if (draft === null) return { ok: false, error: `draft ${JSON.stringify(e.draft)} (a number from 0 to ${DRAFT_MAX} of the model's height)` };
            const licence = typeof e.licence === "string" ? e.licence.trim() : "";
            if (!licence) return { ok: false, error: "a model with no stated licence is not assigned (write 'unknown' if you do not know)" };
            const str = (v, d) => (typeof v === "string" && v.trim() ? v.trim() : d);
            const entry = { url, yaw: snapYaw(e.yaw), up, draft, name: str(e.name, url.split(/[\\/]/).pop()), author: str(e.author, "unknown"), licence, sourceUrl: str(e.sourceUrl, "") };
            map[cls] = entry; save(); return { ok: true, entry: clean(entry) };
        },
        clear(cls) { delete map[cls]; save(); },
        all() { const o = {}; for (const k of Object.keys(map)) o[k] = clean(map[k]); return o; },
        resolve(name) { return this.get(shipModelClass(name)) || this.get(DEFAULT_CLASS); },
        reload() { map = load(); return this.all(); },
    };
}

/** The 3x3 row-major matrix taking a model's own axes to the SHIP frame: the sub's orientation (up axis to +Y, then the facing), then 180 degrees about +Y (x and z negated) so the nose is at -X. */
export function shipOrientation({ yaw = 0, up = "y" } = {}) {
    const m = orientationOf({ yaw, up });
    return m.map((v, i) => { const r = Math.floor(i / 3), x = r === 1 ? v : -v; return x === 0 ? 0 : x; });
}

/** The drawn length of a ship of `len` cells: len * CELL * LENGTH_FRACTION. */
export const hullLength = (len) => { if (!Number.isInteger(len) || len < 1) throw new Error("shipModelsCore.hullLength: len must be a whole number of cells, 1 or more"); return len * CELL * LENGTH_FRACTION; };

/**
 * Where the model goes on a ship of `len` cells: { scale, offset: [x, y, z] (ADDED after the scaled turn), height (scaled), bottom (y of the scaled model's bottom), length, axis, warnings }.
 * x and z: the oriented bounds centred on the hull (render/subModelsCore.mjs centering). y: the bottom at KEEL_Y - draft * height. Throws on bounds with no horizontal extent, or a bad draft.
 */
export function placement(bounds, M, len, draft = 0) {
    const d = readDraft(draft);
    if (d === null) throw new Error(`shipModelsCore.placement: draft ${JSON.stringify(draft)} (0..${DRAFT_MAX})`);
    const fit = fitScale(bounds, M, hullLength(len)), s = fit.scale, o = orientedBounds(bounds, M), c = centering(bounds, M, s);
    const height = (o.max[1] - o.min[1]) * s, bottom = KEEL_Y - d * height, y = bottom - o.min[1] * s;
    return { scale: s, offset: [c[0], y === 0 ? 0 : y, c[2]], height, bottom, length: fit.length * s, axis: fit.axis, warnings: [...fit.warnings] };
}

/** The segment of a ship of `len` cells that holds hull-frame x: floor(x / CELL + len / 2), clamped to 0..len-1 (a bow or stern overhang goes to the end segment). Segment 0 is the bow (-X). */
export function segmentOf(x, len, cell = CELL) {
    if (!finite(x)) return 0;
    const i = Math.floor(x / cell + len / 2);
    return i < 0 ? 0 : i > len - 1 ? len - 1 : i;
}

/** The local offset of segment i (battleship3d.html buildShipBody): (i - (len-1)/2) * CELL. */
export const segmentOffset = (i, len, cell = CELL) => (i - (len - 1) / 2) * cell;

/** The cut of a model's triangles (their centroids' hull-frame x) into `len` segments: { counts, of (the segment of each triangle), warnings } -- a segment with no triangle is a warning, not a refusal. */
export function cutCounts(xs, len) {
    const counts = new Array(len).fill(0), of = new Array(xs.length);
    for (let k = 0; k < xs.length; k++) { const i = segmentOf(xs[k], len); of[k] = i; counts[i]++; }
    const empty = counts.map((n, i) => (n ? -1 : i)).filter((i) => i >= 0);
    return { counts, of, warnings: empty.length ? [`segment${empty.length > 1 ? "s" : ""} ${empty.join(", ")} of ${len} hold${empty.length > 1 ? "" : "s"} none of the model: a hit there shows nothing of it`] : [] };
}

export function reportLines() {
    return [`[shipModelsCore] ${SHIP_MODEL_CLASSES.length} classes (${SHIP_CLASSES.join(", ")} + default), key ${STORE_KEY}; nose -X; fit to len x ${CELL} x ${LENGTH_FRACTION}; bottom at the keel ${KEEL_Y} less draft (0..${DRAFT_MAX}); cut by centroid into the segments`];
}
