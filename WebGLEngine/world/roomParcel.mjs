// WebGLEngine/world/roomParcel.mjs -- 2026-12-28 -- ROOMS IN ONE LUMP OF BYTES, on their way from a phone or a headset to the computer (ai-bridge/phoneDoor.js) and on to the town (ui/townRoom.mjs).
// Four bytes say how long the words are; then the words, JSON: { rooms: [{ plan, frame, points, faces, pictures: [[surface, bytes], ...] }] }; then of each room its points, its faces and its pictures, each filled up to four bytes.
// frame: rooms with the same number were measured in one go, without the device losing its place. A surface is "wall 0", "floor" or "ceiling"; a picture is a JPEG of it, flat (world/roomPaint.mjs). Pure. Gates: tools/ship/roomHeadset-selfcheck.mjs, tools/ship/roomJoin-selfcheck.mjs.
"use strict";
import { checkPlan } from "./roomCorners.mjs";
export const MOST = Object.freeze({ rooms: 24, points: 500000, faces: 1000000, pictures: 400, picture: 3 * 1024 * 1024, words: 512 * 1024, bytes: 48 * 1024 * 1024 });
const fail = (why) => { throw new Error(why); }, up4 = (n) => (n + 3) & ~3, lump = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const surface = (s, plan) => s === "floor" || s === "ceiling" || (/^wall \d{1,2}$/.test(s) && +s.slice(5) < plan.corners.length) || (/^thing \d{1,2} (front|left|right|back|top)$/.test(s) && +s.split(" ")[1] < plan.things.length);
/** rooms: [{ plan, frame, mesh: { positions, indices } or null, pictures: { surface: Uint8Array } }]. */
export function pack(rooms) {
    const t = new TextEncoder().encode(JSON.stringify({ rooms: rooms.map(({ plan, frame = 0, mesh, pictures = {} }) => ({ plan, frame, points: mesh ? mesh.positions.length / 3 : 0, faces: mesh ? mesh.indices.length / 3 : 0, pictures: Object.entries(pictures).map(([k, b]) => [k, b.length]) })) })), n = up4(t.length), parts = rooms.flatMap(({ mesh, pictures = {} }) => [...(mesh ? [lump(mesh.positions), lump(mesh.indices)] : []), ...Object.values(pictures)]);
    const out = new Uint8Array(4 + n + parts.reduce((s, p) => s + up4(p.length), 0)); new DataView(out.buffer).setUint32(0, n, true); out.set(t, 4); out.fill(32, 4 + t.length, 4 + n); let at = 4 + n; for (const p of parts) { out.set(p, at); at += up4(p.length); } return out;
}
/** What came of it, checked, or an error. bytes: a Uint8Array from anywhere. */
export function unpack(bytes) {
    const b = Uint8Array.from(bytes), n = b.length >= 4 ? new DataView(b.buffer).getUint32(0, true) : 0; if (!n || n % 4 || n > MOST.words || 4 + n > b.length) fail("that is not a room"); let head; try { head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); } catch (e) { fail("that is not a room"); }
    if (!head || !Array.isArray(head.rooms) || !head.rooms.length || head.rooms.length > MOST.rooms) fail("that is not a room"); let at = 4 + n, pictures = 0; const next = (size) => { const from = at; at += up4(size); if (at > b.length) fail("not all of it arrived"); return from; }, count = (v, most) => (v === undefined ? 0 : Number.isInteger(v) && v >= 0 && v <= most ? v : fail("that is not a room"));
    const rooms = head.rooms.map((r) => {
        const plan = checkPlan(r && r.plan), frame = count(r.frame, 1000), points = count(r.points, MOST.points), faces = count(r.faces, MOST.faces); let mesh = null; if (!points !== !faces) fail("that is not a mesh");
        if (points) { const positions = new Float32Array(b.buffer, next(12 * points), 3 * points), indices = new Uint32Array(b.buffer, next(12 * faces), 3 * faces); for (const v of positions) if (!(Math.abs(v) < 100)) fail("a point of the mesh is not right"); for (const i of indices) if (i >= points) fail("a face of the mesh is not right"); mesh = { positions, indices }; }
        const shown = {}; for (const q of Array.isArray(r.pictures) ? r.pictures : []) { if (!Array.isArray(q) || typeof q[0] !== "string" || !surface(q[0], plan) || shown[q[0]] || ++pictures > MOST.pictures) fail("a picture belongs to no wall"); const size = count(q[1], MOST.picture), from = next(size), p = b.subarray(from, from + size); if (size < 100 || p[0] !== 0xff || p[1] !== 0xd8 || p[2] !== 0xff) fail("a picture is not right"); shown[q[0]] = p; }
        return { plan, frame, mesh, pictures: shown };
    }); if (at !== b.length) fail("there is more of it than it says"); return rooms;
}
