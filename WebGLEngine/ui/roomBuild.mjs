// WebGLEngine/ui/roomBuild.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- A SCANNED ROOM, FROM ITS FILE TO A THING THAT STANDS, and where the browser keeps the rooms.
//
// Out of ui/townRoom.mjs, word for word, when the owner's own town came to need the same rooms behind its front door (ui/townIndoors.mjs). Gates: tools/ship/townRoom-selfcheck.mjs, tools/ship/townIndoors-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { parseObj, parsePly, parseSplat, level as level3 } from "../world/roomScan.mjs"; import { planOfObj } from "../world/roomCorners.mjs"; import { seatOf } from "../world/roomJoin.mjs"; import { planOfGlb } from "../world/roomPaint.mjs"; import { cutDoors } from "../world/roomSolid.mjs";

/** Where the rooms are kept, in this browser: get(), put(v), drop(). */
export function keepIn(store) {
    const open = () => new Promise((ok, no) => { const q = store.open("swek.town.room", 1); q.onupgradeneeded = () => q.result.createObjectStore("room"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const deal = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("room", mode), q = f(t.objectStore("room")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
    return { get: () => deal("readonly", (s) => s.get("house")), put: (v) => deal("readwrite", (s) => s.put(v, "house")), drop: () => deal("readwrite", (s) => s.delete("house")) };
}

/** The faces (or dots) of a thing, in its own metres: what is solid of it, and what a doorway is cut from. */
export function soup(object) {
    const positions = [], indices = [], v = new THREE.Vector3(); let faces = false; object.updateMatrixWorld(true); const back = object.matrixWorld.clone().invert(), m = new THREE.Matrix4();
    object.traverse((o) => { if (!(o.isMesh || o.isPoints) || o.name === "splats") return; const p = o.geometry.getAttribute("position"), at = positions.length / 3; m.multiplyMatrices(back, o.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); positions.push(v.x, v.y, v.z); } if (o.isMesh) { faces = true; const x = o.geometry.index; for (let i = 0; i < (x ? x.count : p.count); i++) indices.push(at + (x ? x.getX(i) : i)); } });
    return { positions: Float32Array.from(positions), indices: faces ? Uint32Array.from(indices) : null };
}

/** A room file as a thing to draw, standing on y = 0 about 0 0, in metres. */
export async function build(name, buffer, flip, asSplats) {
    const kind = (name.match(/\.(\w+)$/) || [])[1]?.toLowerCase();
    if (kind === "glb") {
        const { GLTFLoader } = await import("/vendor/three/jsm/loaders/GLTFLoader.js"), g = await new GLTFLoader().parseAsync(buffer.slice(0), ""), inner = new THREE.Group(), object = new THREE.Group(); inner.add(g.scene); if (flip) inner.rotation.x = Math.PI; object.add(inner); object.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(object); if (b.isEmpty()) throw new Error("there is nothing to see in this file"); inner.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const s = b.getSize(new THREE.Vector3()); return { object, size: [s.x, s.y, s.z], plan: flip ? null : planOfGlb(buffer), seat: { turn: 0, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2 }, note: "", made: null };
    }
    if (!["obj", "ply", "splat"].includes(kind)) throw new Error("open a .obj, .ply, .splat or .glb file");
    const text = kind === "obj" ? new TextDecoder().decode(buffer) : "", scan = kind === "obj" ? parseObj(text) : kind === "ply" ? parsePly(buffer) : parseSplat(buffer), plan = flip ? null : planOfObj(text), made = level3(scan, { flip, seat: plan && seatOf(plan) }), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(made.positions, 3));
    if (made.colors) { const c = new THREE.Color(), out = new Float32Array(made.colors.length); for (let i = 0; i < out.length; i += 3) { c.setRGB(made.colors[i], made.colors[i + 1], made.colors[i + 2], THREE.SRGBColorSpace); out[i] = c.r; out[i + 1] = c.g; out[i + 2] = c.b; } geo.setAttribute("color", new THREE.BufferAttribute(out, 3)); }
    const paint = { vertexColors: !!made.colors, color: made.colors ? 0xffffff : 0xcfc8bc }; let object;
    if (made.indices) { geo.setIndex(new THREE.BufferAttribute(made.indices, 1)); geo.computeVertexNormals(); object = new THREE.Mesh(geo, made.colors ? new THREE.MeshBasicMaterial(paint) : new THREE.MeshLambertMaterial(paint)); }
    else object = new THREE.Points(geo, new THREE.PointsMaterial({ ...paint, size: 0.025 }));
    object.name = "room"; const splats = !!made.splats && asSplats;
    return { object, size: made.size, plan, seat: made.seat, made: made.splats ? made : null, note: [made.indices || splats ? "" : "These are points, not a surface.", made.found ? "" : "No floor was found, so it may stand crooked."].filter(Boolean).join(" ") };
}

/** Doorways, each { x, z, r } in the thing's own metres: the faces in them are not drawn. wholes: a WeakMap of the faces before any was cut. */
export function openDoors(object, doors, top, wholes) {
    object.updateMatrixWorld(true); const back = object.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
    object.traverse((o) => {
        if (!(o.isMesh || o.isPoints)) return; const g = o.geometry; if (!wholes.has(g)) wholes.set(g, g.index ? g.index.array.slice() : null); const whole = wholes.get(g);
        if (!doors.length) return g.setIndex(whole ? new THREE.BufferAttribute(Uint32Array.from(whole), 1) : null);
        const p = g.getAttribute("position"), at = new Float32Array(3 * p.count); m.multiplyMatrices(back, o.matrixWorld); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(at, 3 * i);   // where its points are in the room
        const all = whole || (o.isMesh ? Uint32Array.from({ length: p.count }, (_, i) => i) : null); g.setIndex(new THREE.BufferAttribute(cutDoors(at, all, doors, top), 1));
    });
}
