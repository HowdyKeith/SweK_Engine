// WebGLEngine/world/townThings.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- WHAT THE OWNER HAS PUT IN AVATAR TOWN: models, signs and pictures. What one is, how big it may be, where it may stand, and which files are taken.
//
// The bridge keeps them (ai-bridge/townThings.js) and world/townThingsScene.mjs draws them; ui/townThings.mjs is where the owner puts them. The bridge, the owner's page and a friend's page all hold them to the rules in this one file.
// WHERE: not on a street, in a wall, on the pond, in My home, before a door, on the lawns of the SweK houses, in one another, or where Ada and Bo stand to talk.
// WHICH FILES: a .glb that has everything in it. One that names files elsewhere is refused, on the friend's side too: opening it would make a friend's browser call an address of somebody's choice. Pure. Gate: tools/ship/townThings-selfcheck.mjs.
"use strict";
import { tileAt, rooted, HOMES, START } from "./avatarTown.mjs"; import { inTheYard } from "./townSight.mjs"; import { DOORS } from "./townPlaces.mjs"; import { OWN } from "./townOwnGate.mjs"; import { MEET, LOOKS, lane } from "./townPaths.mjs"; import { onLot } from "./townPond.mjs"; import { inHome } from "./townHome.mjs"; import { BOARD } from "./townBoard.mjs"; import { onRow } from "./townRow.mjs"; import { BEDS, GARDEN } from "./townGarden.mjs";

export const MOST = 24, TEXT = 80, NAME = 40, FILE = Object.freeze({ model: 30e6, picture: 4e6 }), TRIANGLES = 200000, EDGE = 34.5, FOOT = 8;
/** size: how tall a model is; how wide a sign or a picture. */
export const KINDS = Object.freeze({ model: { least: 0.2, most: 6, first: 1.7 }, picture: { least: 0.6, most: 4, first: 1.6 }, sign: { least: 0.6, most: 3, first: 1.4 } });
const word = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n), within = (v, lo, hi, or) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
export const isFile = (v) => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);
/** A thing as it was told, held to what one is; null when it is none. shape: how wide and how deep a model is for its height, or how tall a picture for its width. */
export function thingOf(t) {
    if (!t || typeof t !== "object" || !Object.hasOwn(KINDS, t.kind) || !Number.isInteger(t.id) || t.id < 0 || !Number.isFinite(t.x) || !Number.isFinite(t.z)) return null; const K = KINDS[t.kind], s = Array.isArray(t.shape) ? t.shape : [], a = within(s[0], 0.02, 20, 1), b = within(s[1], 0.02, 20, 1);
    const o = { id: t.id, kind: t.kind, x: within(t.x, -EDGE, EDGE, 0), z: within(t.z, -EDGE, EDGE, 0), turn: within(t.turn, -100, 100, 0), size: within(t.size, K.least, K.most, K.first), shape: t.kind === "model" ? [a, b] : t.kind === "picture" ? [within(s[0], 0.2, 5, 1), 0] : [0.5, 0], open: t.open === true, name: word(t.name, NAME) };
    if (t.kind === "sign") { o.text = word(t.text, TEXT); return o.text ? o : null; } if (!isFile(t.file)) return null; o.file = t.file; if (t.kind === "model") o.size = Math.max(K.least, Math.min(o.size, FOOT / a, FOOT / b)); return o;
}
export const LEGS = 0.55;   // how high a picture or a sign one metre wide stands off the ground
/** How wide, tall and deep it stands there, in metres. */
export const dims = (t) => (t.kind === "model" ? { w: t.size * t.shape[0], h: t.size, d: t.size * t.shape[1] } : { w: t.size, h: t.size * (t.shape[0] + LEGS), d: 0.12 });
/** A place in the thing's own directions: x to its right, z out of its front. */
const own = (t, x, z) => { const dx = x - t.x, dz = z - t.z, c = Math.cos(t.turn), s = Math.sin(t.turn); return [dx * c - dz * s, dx * s + dz * c]; };
const inside = (t, D, x, z, r) => { const [a, b] = own(t, x, z), u = Math.max(0, Math.abs(a) - D.w / 2), v = Math.max(0, Math.abs(b) - D.d / 2); return Math.hypot(u, v) < Math.max(r, 1e-6); };
/** What a walker is stopped by. A rug is walked over. */
export function thingsWall(things) { const l = things.map((t) => [t, dims(t)]).filter(([, D]) => D.h >= 0.35); return l.length ? (x, z, r = 0) => l.some(([t, D]) => inside(t, D, x, z, r)) : null; }
export const thingsBoxes = (things, ground = 0.4) => things.map((t) => { const D = dims(t), c = Math.abs(Math.cos(t.turn)), s = Math.abs(Math.sin(t.turn)), a = (D.w * c + D.d * s) / 2, b = (D.w * s + D.d * c) / 2; return { x0: t.x - a, x1: t.x + a, z0: t.z - b, z1: t.z + b, y0: ground, y1: ground + D.h, what: "placed" }; });
const KEEP = [...HOMES, START, BOARD.stand, ...MEET, ...LOOKS].map((p) => ({ x: p.x, z: p.z, r: 1.1 })).concat([...DOORS, OWN].map((d) => ({ x: d.x, z: d.z, r: 2.2 })));
/** "" when it may stand there, or why not. others: what stands there already; people: { x, z }. */
export function whyNot(t, others = [], people = []) {
    const D = dims(t), c = Math.cos(t.turn), s = Math.sin(t.turn), nx = Math.max(1, Math.ceil(D.w / 0.4)), nz = Math.max(1, Math.ceil(D.d / 0.4)), wall = thingsWall(others.filter((o) => o.id !== t.id));
    for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) {
        const a = (i / nx - 0.5) * D.w, b = (k / nz - 0.5) * D.d, x = t.x + a * c + b * s, z = t.z - a * s + b * c, tile = tileAt(x, z); if (Math.abs(x) > EDGE || Math.abs(z) > EDGE || !tile) return "that is outside the town";
        if ("|-=L+".includes(tile) || lane(x, z)) return "the street has to stay free"; if (onLot(x, z)) return "that is the pond"; if (inHome(x, z)) return "that is My home"; if (onRow(x, z)) return "that lawn is for the houses of your SweKs"; if (BEDS.some((b) => Math.hypot(x - b.x, z - b.z) < GARDEN.bed + 0.5)) return "that is the alien garden"; if (rooted(x, z, 0.1) || inTheYard(x, z, 0.1)) return "something stands there already"; if (wall && wall(x, z, 0.05)) return "another of your things stands there";
    }
    if (KEEP.some((q) => inside(t, D, q.x, q.z, q.r))) return "people need that place to stand"; if (people.some((q) => inside(t, D, q.x, q.z, 0.4))) return "somebody stands there"; return "";
}
/** What it is called in a list. */
export const nameOf = (t) => (t.kind === "sign" ? `Sign: ${t.text}` : `${t.kind === "model" ? "Model" : "Picture"}${t.name ? ": " + t.name : ""}`);
/** "" when a .glb can be put in the town, or why not. */
export function glbWhy(bytes) {
    if (bytes.byteLength > FILE.model) return `it is ${Math.round(bytes.byteLength / 1e6)} MB, and a model may have ${FILE.model / 1e6}`; const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); if (v.byteLength < 28 || v.getUint32(0, true) !== 0x46546c67 || v.getUint32(4, true) !== 2 || v.getUint32(8, true) !== v.byteLength || v.getUint32(16, true) !== 0x4e4f534a) return "it is not a .glb file"; const n = v.getUint32(12, true); if (20 + n > v.byteLength) return "the file is not whole";
    let j; try { j = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + n))); } catch (e) { return "the file is not whole"; } const list = (x) => (Array.isArray(x) ? x.filter((q) => q && typeof q === "object") : []);
    if ([...list(j.buffers), ...list(j.images)].some((q) => q.uri !== undefined && !/^data:/i.test(String(q.uri)))) return "it needs other files, and only a model with everything in it can be put here"; const packed = (Array.isArray(j.extensionsRequired) ? j.extensionsRequired : []).find((e) => /draco|meshopt|basisu/i.test(e)); if (packed) return `it is packed with ${packed}, which the town cannot open`;
    const acc = list(j.accessors), mesh = list(j.meshes).map((m) => list(m.primitives).reduce((a, p) => { const q = acc[p.indices !== undefined ? p.indices : p.attributes && p.attributes.POSITION]; return a + (q && Number.isFinite(q.count) ? q.count / 3 : 0); }, 0)), many = list(j.nodes).reduce((a, q) => a + (Number.isInteger(q.mesh) ? mesh[q.mesh] || 0 : 0), 0); if (!many) return "there is nothing to see in it"; if (many > TRIANGLES) return `it has ${Math.round(many / 1000)} thousand triangles, and a model here may have ${TRIANGLES / 1000}`; return "";
}
export const pictureWhy = (b) => (b.byteLength > FILE.picture ? "the picture is too big" : (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) ? "" : "it is not a picture");
/** What a friend's engine says stands in their town, copied field by field: our own page draws it. */
export function heardThings(j) { if (!j || typeof j !== "object" || j.ok !== true) return { ok: false, error: word(j && j.error, 200) || "that town has none" }; const rev = Number.isInteger(j.rev) ? j.rev : 0; return j.same === true ? { ok: true, yours: false, rev, same: true } : { ok: true, yours: false, rev, things: (Array.isArray(j.things) ? j.things : []).slice(0, MOST).map(thingOf).filter(Boolean).map((t) => ({ ...t, name: "" })) }; }
