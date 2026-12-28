// WebGLEngine/ui/townRoom.mjs -- 2026-12-27 -- YOUR OWN HOUSE, SCANNED ROOM BY ROOM, IN "MY HOME" IN AVATAR TOWN: the panel, the picture, the keeping, the sharing and the downloading.
//
// A room comes from a video (this computer's bridge runs recon3d on it, ai-bridge/townScan.js; a phone can send the video, room-scan.html) or from its corners, tapped with a phone (2026-12-28, room-corners.html, world/roomCorners.mjs), from a Quest's own scan (room-headset.html, world/roomHeadset.mjs), or from a file you already have: .obj, .ply, .splat
// (world/roomScan.mjs) or .glb. The rooms stay in this browser (IndexedDB). They stand in the way of whoever walks (world/roomSolid.mjs), and a doorway is cut where you stand when you ask.
// A fly lives on its walls (2026-12-27, Keith: "Fly on room walls", world/roomFly.mjs), unless you untick it.
// Friends in your town see the house only while you tick that they may; it is covered while everybody can see the town, like the lamps' wall. Gate: tools/ship/townRoom-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { parseObj, parsePly, parseSplat, level as level3, fit } from "../world/roomScan.mjs"; import { SIDES } from "../world/roomThings.mjs"; import { glowsOf } from "../world/roomLights.mjs"; import { checkPlan, planOfObj, roomObj } from "../world/roomCorners.mjs"; import { STILL, after, atOf, doorsOf as plansDoors, moveOf, moved, seatOf, settled, shared, undone, ways } from "../world/roomJoin.mjs"; import { unpack } from "../world/roomParcel.mjs"; import { glbOf, picturesOfGlb, planOfGlb, straightened } from "../world/roomPaint.mjs"; import { createPhotos } from "./roomPhotos.mjs"; import { createFurniture } from "./roomFurniture.mjs"; import { meshObj } from "../world/roomHeadset.mjs";
import { footprint, together, beside, snap, inHouse, toHouse, toRoom, cutDoors } from "../world/roomSolid.mjs";
import { HOME } from "../world/townHome.mjs";
import { UNDER, coverOf, coveredAt, cutCovered, floorOf, tellCovered, toCover } from "../world/roomFloor.mjs";
import { createRoomFly } from "../world/roomFlyScene.mjs";
import { PAVEMENT, setSolid } from "../world/avatarTown.mjs";

const FLOOR = PAVEMENT + HOME.step, AREA = Object.freeze({ x: 2 * HOME.deep - HOME.thick - 0.25, z: 2 * (HOME.wide - HOME.thick - 0.05) }), MIDDLE = Object.freeze({ x: HOME.x - HOME.thick / 2, z: HOME.z });
const FRESH = Object.freeze({ turn: 0, size: 100, dx: 0, dz: 0, cut: 1, near: true, solid: true, fly: true, echo: "lived", heard: null }), BIGGEST = 300 * 1024 * 1024, DOOR = 0.75;   // a doorway reaches this far round you, in the town's metres

function keepIn(store) {
    const open = () => new Promise((ok, no) => { const q = store.open("swek.town.room", 1); q.onupgradeneeded = () => q.result.createObjectStore("room"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const deal = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("room", mode), q = f(t.objectStore("room")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
    return { get: () => deal("readonly", (s) => s.get("house")), put: (v) => deal("readwrite", (s) => s.put(v, "house")), drop: () => deal("readwrite", (s) => s.delete("house")) };
}
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }

/** The faces (or dots) of a thing, in its own metres: what is solid of it, and what a doorway is cut from. */
function soup(object) {
    const positions = [], indices = [], v = new THREE.Vector3(); let faces = false; object.updateMatrixWorld(true); const back = object.matrixWorld.clone().invert(), m = new THREE.Matrix4();
    object.traverse((o) => { if (!(o.isMesh || o.isPoints) || o.name === "splats") return; const p = o.geometry.getAttribute("position"), at = positions.length / 3; m.multiplyMatrices(back, o.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); positions.push(v.x, v.y, v.z); } if (o.isMesh) { faces = true; const x = o.geometry.index; for (let i = 0; i < (x ? x.count : p.count); i++) indices.push(at + (x ? x.getX(i) : i)); } });
    return { positions: Float32Array.from(positions), indices: faces ? Uint32Array.from(indices) : null };
}

/** The same with its colours, as they are seen (sRGB, 0..1), or null: from its corners, or its material and picture. Its pictures go along, with where on them each corner is (world/roomLevel.mjs asks them at every dot). */
function coloured(object) {
    const s = soup(object), colors = [], uvs = [], pic = [], pics = [], c = new THREE.Color(); let any = false; object.traverse((o) => {
        if (!(o.isMesh || o.isPoints) || o.name === "splats") return; const g = o.geometry, n = g.getAttribute("position").count, k = g.getAttribute("color"), uv = g.getAttribute("uv"), m = [].concat(o.material || [])[0] || {}, img = uv && m.map && m.map.image, base = m.color || new THREE.Color(1, 1, 1); let px = null, W = 0, H = 0;
        if (img && img.width) { const q = Math.min(1, 1024 / Math.max(img.width, img.height)), a = document.createElement("canvas"); W = a.width = Math.max(1, Math.round(img.width * q)); H = a.height = Math.max(1, Math.round(img.height * q)); const x = a.getContext("2d", { willReadFrequently: true }); try { x.drawImage(img, 0, 0, W, H); px = x.getImageData(0, 0, W, H).data; } catch (e) {} } if (k || px || (m.color && m.color.getHex() !== 0xffffff)) any = true;
        if (px) pics.push({ w: W, h: H, px }); for (let i = 0; i < n; i++) { pic.push(px ? pics.length - 1 : -1); if (!px) uvs.push(0, 0); if (px) { uvs.push(uv.getX(i), m.map.flipY ? 1 - uv.getY(i) : uv.getY(i)); const l = k ? c.setRGB(k.getX(i), k.getY(i), k.getZ(i)).convertLinearToSRGB().toArray() : [1, 1, 1]; for (let q = 0; q < 3; q++) colors.push(l[q]); } else { if (k) c.setRGB(k.getX(i), k.getY(i), k.getZ(i)); else c.copy(base); c.convertLinearToSRGB(); colors.push(c.r, c.g, c.b); } }
    }); return { ...s, colors: any ? Float32Array.from(colors) : null, ...(pics.length && s.indices ? { uvs: Float32Array.from(uvs), pic: Int16Array.from(pic), pics } : {}) };
}

/** A room file as a thing to draw, standing on y = 0 about 0 0, in metres. */
async function build(name, buffer, flip, asSplats) {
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

/** The 256 colours of the Quake on this computer, out of its pak0.pak: a level file is painted with those. */
async function quakeColours() {
    const part = async (a, n) => { const r = await fetch("/quake/id1/pak0.pak", { headers: { Range: `bytes=${a}-${a + n - 1}` }, cache: "no-store" }); if (!r.ok) throw new Error("the colours of Quake are needed for it, and there is no Quake on this computer yet (the big screen's panel says where it goes)"); return new DataView(await r.arrayBuffer()); }, head = await part(0, 12), at = head.getInt32(4, true), long = head.getInt32(8, true), list = await part(at, Math.min(long, 64 * 4096));
    for (let o = 0; o + 64 <= list.byteLength; o += 64) { let n = ""; for (let i = 0; i < 56 && list.getUint8(o + i); i++) n += String.fromCharCode(list.getUint8(o + i)); if (n === "gfx/palette.lmp") return new Uint8Array((await part(list.getInt32(o + 56, true), 768)).buffer); } throw new Error("this Quake has no list of colours");
}

/** house(): the town's "My home" (ui/townHome.mjs) or null. me(): where you are. go(): takes you there. member(): { room, key } in a town with friends, or null; invite(): makes that town. */
export function createTownRoom({ scene, renderer, panel, button, data = {}, house = () => null, me = () => null, go = () => {}, back = () => {}, member = () => null, invite = () => {}, store = null }) {
    const db = keepIn(store || indexedDB), stand = new THREE.Group(), inner = new THREE.Group(), cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100); let rooms = [], place = { ...FRESH }, picked = 0, veiled = false, timer = 0, turn = 0, job = null, available = null, yours = true, serial = 0, guest = "", sharing = false, seenJob = "";
    const buzzer = createRoomFly(scene, { floor: FLOOR + 0.02 });
    const wholes = new WeakMap();   // the faces of a thing before any doorway was cut in it
    renderer.localClippingEnabled = true; scene.add(stand); stand.add(inner);
    const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, note = (t) => $("p", { className: "note", textContent: t }), btn = (t, onclick) => $("button", { type: "button", textContent: t, onclick }), row = (...k) => $("div", { className: "row" }, ...k);
    const told = $("p", { className: "note" }); told.setAttribute("role", "status"); const say = (t) => { told.textContent = t || ""; told.hidden = !t; }; say("");

    // ---- where it stands
    const all = () => together(rooms), scaleOf = () => Math.min(2, fit(all().size, AREA, place.turn) * place.size / 100);
    const frame = () => { const a = all(); return { x: MIDDLE.x + place.dx, z: MIDDLE.z + place.dz, turn: place.turn, scale: scaleOf(), mid: [a.x, a.z] }; };
    // ---- the town's own ground, left out where the scan has a floor
    let cover = null, coverIs = ""; const covered = (x, z) => !!cover && !veiled && coveredAt(cover, frame(), x, z);
    function ground() {
        for (const r of rooms) if (r.floor === undefined) r.floor = floorOf(r.soup); const now = JSON.stringify(rooms.map((r) => [r.id, r.at]));
        if (now !== coverIs) { coverIs = now; cover = coverOf(rooms); UNDER.swekMap.value?.dispose(); UNDER.swekMap.value = null; if (cover) { const t = UNDER.swekMap.value = new THREE.DataTexture(cover.on.map((v) => 255 * v), cover.nx, cover.nz, THREE.RedFormat); t.unpackAlignment = 1; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; } }
        UNDER.swekOn.value = cover && !veiled ? 1 : 0; if (cover) { const [a, b] = toCover(cover, frame()); UNDER.swekX.value = new THREE.Vector3(...a); UNDER.swekZ.value = new THREE.Vector3(...b); } tellCovered(covered);
    }
    /** Whether x z of the town is in a wall or a piece of furniture of the house. */
    function solid(x, z) {
        if (!rooms.length || !place.solid) return false; const f = frame(), key = f.scale.toFixed(2); if (Math.hypot(x - f.x, z - f.z) > f.scale * Math.hypot(...all().size) / 2 + 1) return false;
        for (const r of rooms) if (r.printAt !== key) { r.print = footprint(r.soup, { low: 0.2 / f.scale, high: 1.4 / f.scale }); r.printAt = key; }
        return inHouse(x, z, f, rooms) && !throughDoor(x, z, f);
    }
    /** In a door that a plan knows: a house drawn smaller than it is has doors too narrow for who is not, and lets him through all the same. */
    function throughDoor(x, z, f) {
        const p = toHouse(x, z, f); return rooms.some((r) => r.plan && r.seat && gatesOf(r).some((d) => { const dx = p[0] - d.mid[0], dz = p[1] - d.mid[1]; return Math.abs(dx * d.out[1] - dz * d.out[0]) < Math.max(d.wide / 2 - 0.1, 0.25 / f.scale) && Math.abs(dx * d.out[0] + dz * d.out[1]) < 0.35 / f.scale + 0.1; }));
    }
    const gatesOf = (r) => { const k = JSON.stringify(r.at); if (r.gatesAt !== k) { r.gatesAt = k; r.gates = plansDoors(r.plan, moveOf(r.at, r.seat)); } return r.gates; };
    function lay() {
        const f = frame(), s = f.scale; setSolid(rooms.length ? (x, z) => solid(x, z) : null); data.room3d = rooms.map((r) => r.name).join("|"); data.roomCount = String(rooms.length); stand.visible = !veiled && rooms.length > 0; ground(); if (!rooms.length) return;
        stand.scale.setScalar(s); stand.rotation.y = place.turn * Math.PI / 180; stand.position.set(f.x, FLOOR + 0.02, f.z); inner.position.set(-f.mid[0], 0, -f.mid[1]); cut.constant = FLOOR + place.cut;
        for (const r of rooms) {
            r.group.position.set(r.at.x, 0, r.at.z); r.group.rotation.y = r.at.turn * Math.PI / 180;
            r.object.traverse((o) => { if (o.name === "splats") { o.material.uniforms.cut.value = cut.constant; return; } for (const m of [].concat(o.material || [])) { m.clippingPlanes = [cut]; const side = place.near ? THREE.FrontSide : THREE.DoubleSide; if (m.side !== side) { m.side = side; m.needsUpdate = true; } } if (o.isPoints) o.material.size = 0.025 * s; });
        }
        const a = all().size; sizes.textContent = `${rooms.length > 1 ? "The house" : "The room"} is ${a[0].toFixed(1)} m by ${a[2].toFixed(1)} m and ${a[1].toFixed(1)} m high, as scanned. Here it is drawn at ${Math.round(100 * s)}%.`; data.roomScale = s.toFixed(3);
    }
    /** Doorways: the faces in them are not drawn, and splats in them are not either. */
    async function doorsOf(r) {
        const scale = scaleOf() || 1, top = 2.1;
        if (r.splats && r.made) { const { createSplats } = await import("./roomSplats.mjs"), keep = cutDoors(r.made.positions, null, r.doors, top); if (r.drawn) { r.group.remove(r.drawn); r.drawn.userData.dispose(); } r.drawn = createSplats(r.made, r.doors.length ? keep : null); r.group.add(r.drawn); r.object.visible = false; return; }
        r.object.visible = true; r.object.updateMatrixWorld(true); const back = r.object.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
        r.object.traverse((o) => {
            if (!(o.isMesh || o.isPoints)) return; const g = o.geometry; if (!wholes.has(g)) wholes.set(g, g.index ? g.index.array.slice() : null); const whole = wholes.get(g);
            if (!r.doors.length) return g.setIndex(whole ? new THREE.BufferAttribute(Uint32Array.from(whole), 1) : null);
            const p = g.getAttribute("position"), at = new Float32Array(3 * p.count); m.multiplyMatrices(back, o.matrixWorld); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(at, 3 * i);   // where its points are in the room
            const all = whole || (o.isMesh ? Uint32Array.from({ length: p.count }, (_, i) => i) : null); g.setIndex(new THREE.BufferAttribute(cutDoors(at, all, r.doors, top), 1));
        });
    }

    // ---- keeping, and telling friends
    let kept = 0, sent = 0;
    const record = () => ({ place: { ...place }, rooms: rooms.map((r) => ({ name: r.name, buffer: r.buffer, flip: r.flip, splats: r.splats, at: { ...r.at }, doors: r.doors.map((d) => ({ ...d })) })) });
    const keep = () => { if (guest) return; clearTimeout(kept); kept = setTimeout(() => { (rooms.length ? db.put(record()) : db.drop()).catch(() => say("This browser could not keep the house; it is here until you leave the page.")); }, 400); if (sharing) { clearTimeout(sent); sent = setTimeout(() => send(false), 900); } };
    async function send(whole) {
        const h = record(), room = data.room; if (!sharing || !room) return;
        if (!h.rooms.length) { await fetch("/town/house", { method: "DELETE" }).catch(() => {}); return; }
        const meta = { room, place: h.place, rooms: h.rooms.map(({ buffer, ...r }) => ({ ...r, bytes: buffer.byteLength })) };
        try {
            let r = null; if (!whole) r = await fetch("/town/house/place", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(meta) });
            if (!r || r.status === 409) { const head = new TextEncoder().encode(JSON.stringify(meta)), n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, head.length, true); r = await fetch("/town/house", { method: "POST", body: new Blob([n, head, ...h.rooms.map((q) => q.buffer)]) }); }
            const j = await r.json(); if (!j.ok) throw new Error(j.error || r.status); data.roomShared = String(j.v); say("");
        } catch (e) { say("Your friends could not be given the house: " + e.message + "."); }
    }

    // ---- rooms in and out
    function free(r) { inner.remove(r.group); r.group.traverse((o) => { if (o.userData.dispose) return o.userData.dispose(); o.geometry?.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); }
    function clear() { for (const r of rooms) free(r); rooms = []; picked = 0; }
    /** Puts a file in as a room. replace: the number of the room it takes the place of. */
    async function use(name, buffer, { flip = false, at = null, doors = [], splats = null, replace = -1, quiet = false } = {}) {   // at: a place, or what gives one once the room is open
        const n = turn; say("Standing the room up\u2026"); await new Promise((r) => setTimeout(r, 30));
        try {
            const asSplats = splats === null ? /\.splat$/i.test(name) : splats, made = await build(name, buffer, flip, asSplats); if (n !== turn) return false;
            const r = { id: ++serial, name, buffer, flip, splats: asSplats && !!made.made, made: made.made, object: made.object, size: made.size, plan: made.plan || null, seat: made.seat || null, group: new THREE.Group(), at: typeof at === "function" ? at(made) : at ? { ...at } : beside(rooms, made.size), doors: doors.map((d) => ({ ...d })), soup: soup(made.object), printAt: "" };
            r.group.add(r.object); inner.add(r.group); if (replace >= 0 && rooms[replace]) { free(rooms[replace]); rooms[replace] = r; picked = replace; } else { rooms.push(r); picked = rooms.length - 1; }
            await doorsOf(r); lay(); puts(); say(made.note); if (!quiet) { keep(); if (sharing) send(true); } return true;
        } catch (e) { say("That room could not be opened: " + ((e && e.message) || e) + "."); return false; }
    }
    /** Cuts a doorway where you stand, in every room whose wall is within reach. */
    async function doorway() {
        const p = me(); if (!p || !rooms.length) return 0; const f = frame(), [hx, hz] = toHouse(p.x, p.z, f), r = DOOR / f.scale; let made = 0;
        for (const q of rooms) { const [x, z] = toRoom(hx, hz, q.at); if (Math.abs(x) > q.size[0] / 2 + r || Math.abs(z) > q.size[2] / 2 + r) continue; q.doors.push({ x, z, r }); made++; await doorsOf(q); }
        data.roomDoors = String(rooms.reduce((a, q) => a + q.doors.length, 0)); if (!made) say("Stand by one of your walls first."); else { say("A doorway is cut."); lay(); keep(); } return made;
    }
    async function undoDoor() { const q = [...rooms].reverse().find((r) => r.doors.length); if (!q) return; q.doors.pop(); await doorsOf(q); data.roomDoors = String(rooms.reduce((a, r) => a + r.doors.length, 0)); lay(); keep(); }

    // ---- the panel
    const sizes = note(""), sliders = [];
    const slide = (words, min, max, step, read, write) => { const i = $("input", { type: "range", min, max, step, ariaLabel: words }); i.oninput = () => { write(+i.value); lay(); keep(); }; sliders.push(() => { const v = read(); if (v !== undefined) i.value = v; }); return $("label", {}, $("span", { textContent: words }), i); };
    const tick = (words, read, write) => { const i = $("input", { type: "checkbox", ariaLabel: words }); i.onchange = () => write(i.checked); sliders.push(() => { i.checked = read(); }); return $("label", { className: "share" }, i, $("span", { textContent: words })); };
    const of = (k) => [() => place[k], (v) => { place[k] = v; }], room = () => rooms[picked];
    /** Moves the chosen room; one let go near another's wall goes against it. */
    function move(more) { const r = room(); if (!r) return; Object.assign(r.at, more); r.at = snap(r.size, r.at, rooms.filter((q) => q !== r)); lay(); keep(); puts(); }
    const ofRoom = (words, key, min, max, step) => { const el = slide(words, min, max, step, () => room()?.at[key], (v) => { room().at[key] = v; }); el.querySelector("input").onchange = () => move({}); return el; };
    const pick = $("select", { ariaLabel: "Which room" }); pick.onchange = () => { picked = +pick.value; puts(); };
    const glbs = $("div"), splatBox = tick("Show as Gaussian splats", () => !!room()?.splats, async (on) => { const r = room(); if (!r || !r.made) return; if (r.drawn) { r.group.remove(r.drawn); r.drawn.userData.dispose(); r.drawn = null; } r.splats = on; await doorsOf(r); lay(); keep(); if (sharing) send(true); });
    /** 2026-12-28 -- a photo on a wall: the room becomes a .glb that has its plan and its pictures in it, and stands where it stood. picture null: that one off again. */
    async function paintWall(name, picture) { const r = room(); if (!r || !r.plan) return; const pictures = hung(r); if (picture) pictures[name] = picture; else if (!pictures[name]) return; else delete pictures[name]; await anew(r.plan, pictures); }
    const hung = (r) => (/\.glb$/i.test(r.name) ? picturesOfGlb(r.buffer) : {});
    /** Its furniture is changed: the pictures go with their pieces. was(i): which piece the new i-th has been. A picture stays on a piece that has become another kind of thing: it is still the photo of it. */
    async function furnish(plan, was) { const r = room(); if (!r || !r.plan) return; const old = hung(r), pictures = {}; for (const [k, b] of Object.entries(old)) if (!/^thing/.test(k)) pictures[k] = b; plan.things.forEach((t, i) => { const o = was(i); for (const s of SIDES) if (o >= 0 && old[`thing ${o} ${s}`]) pictures[`thing ${i} ${s}`] = old[`thing ${o} ${s}`]; }); await anew(checkPlan(plan), pictures); }
    async function anew(plan, pictures) {
        const r = room(), buffer = glbOf(straightened(plan, r.seat), pictures).buffer, was = moveOf(r.at, r.seat), old = r.seat; await use(r.name.replace(/\.\w+$/, ".glb"), buffer, { at: ({ seat }) => atOf(after(was, undone({ turn: old.turn, x: -old.x, z: -old.z })), seat), doors: r.doors, replace: picked });
        data.roomPictures = Object.keys(pictures).join("|");
    }
    const photos = createPhotos({ say, plan: () => room()?.plan || null, at: () => { const r = room(), p = me(); if (!p || !r?.plan) return null; return moved(toHouse(p.x, p.z, frame()), undone(moveOf(r.at, r.seat))); }, put: (name, jpeg) => paintWall(name, jpeg), drop: (name) => paintWall(name, null) });
    const furniture = createFurniture({ say, plan: () => room()?.plan || null, at: () => { const r = room(), p = me(); return p && r?.plan ? moved(toHouse(p.x, p.z, frame()), undone(moveOf(r.at, r.seat))) : null; }, change: furnish });
    const oneRoom = $("div", {}, $("label", {}, $("span", { textContent: "room" }), pick), ofRoom("turn it", "turn", -180, 180, 5), ofRoom("move it across", "x", -20, 20, 0.05), ofRoom("move it along", "z", -20, 20, 0.05), splatBox,
        row(btn("Put this room at a door", () => join())), row(btn("Quarter turn", () => move({ turn: ((room().at.turn + 270) % 360) - 180 })), btn("Turn upside down", () => { const r = room(); if (r) use(r.name, r.buffer, { flip: !r.flip, at: r.at, splats: r.splats, replace: picked }); })),
        row(btn("Take this room out", () => { const r = room(); if (!r) return; free(r); rooms.splice(picked, 1); picked = 0; lay(); puts(); say(""); keep(); if (sharing) send(true); })), furniture.root, photos.root);
    const shareBox = tick("Friends in my town may see my house", () => sharing, async (on) => {
        sharing = on; if (!on) { delete data.roomShared; await fetch("/town/house", { method: "DELETE" }).catch(() => {}); return; } invite(); await send(true); });
    const placing = $("div", { hidden: true }, sizes, oneRoom, $("p", { className: "note" }, $("b", { textContent: "The whole house" })),
        slide("turn", -180, 180, 5, ...of("turn")), slide("size", 25, 400, 1, ...of("size")), slide("left or right", -8, 8, 0.05, ...of("dz")), slide("nearer or farther", -8, 8, 0.05, ...of("dx")), slide("walls cut at", 0.2, 4, 0.05, ...of("cut")),
        tick("See through the walls nearest you", () => place.near, (on) => { place.near = on; lay(); keep(); }), tick("Walls and furniture are solid", () => place.solid, (on) => { place.solid = on; keep(); }), tick("A fly lives on the walls", () => place.fly, (on) => { place.fly = on; keep(); }),
        row(btn("Take me there", () => go()), btn("Cut a doorway where I stand", () => doorway()), btn("Close the last doorway", () => undoDoor())), shareBox,
        note("Friends who can see it can also save what they see. It stops when you untick this, or SweK restarts."),
        row(btn("Download this room (.glb)", () => glb("room")), btn("Download the house (.glb)", () => glb("house")), btn("Download My home with it (.glb)", () => glb("home")), btn("Download as a Quake level (.bsp)", () => quakeFile())),
        row(btn("Take the whole house out", () => { turn++; clear(); lay(); puts(); say(""); keep(); if (sharing) send(true); })));
    function puts() {
        picked = Math.min(picked, Math.max(0, rooms.length - 1)); pick.replaceChildren(...rooms.map((r, i) => new Option(`${i + 1}. ${r.name}`, i))); pick.value = picked; for (const p of sliders) p();
        furniture.update(); photos.update(); placing.hidden = !rooms.length; splatBox.hidden = !room()?.made; shareBox.hidden = !yours;
    }
    /** The floor of the town's house without what lies under yours: in a file there is no shader to leave it out. */
    function cutGround(geo, root) {
        const g = geo.clone().applyMatrix4(root.matrixWorld), c = cutCovered({ position: g.attributes.position.array, normal: g.attributes.normal.array, color: g.attributes.color?.array || null, index: g.index && g.index.array }, covered), out = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(c)) if (a) out.setAttribute(k, new THREE.BufferAttribute(Float32Array.from(a), 3)); return out.applyMatrix4(root.matrixWorld.clone().invert());
    }
    /** 2026-12-28 -- the house as a level for Quake (world/roomLevel.mjs): { file, atlas }. It is made once, and again when something in the house has changed. palette: the game's colours, for a file. */
    let made = null; async function level(palette = null, game = "quake") {
        const key = JSON.stringify(rooms.map((r) => [r.id, r.at, r.doors])) + !!palette + game; if (made && made.key === key) return made.level;
        const soups = rooms.map((r) => { const s = coloured(r.object); return { size: r.size, at: r.at, soup: r.doors.length ? { ...s, ...without(s, r.doors) } : s }; }), mine = made = { key, level: new Promise((done, fail) => {   // beside the page: it takes some seconds
            const w = new Worker(new URL("../world/roomLevelWorker.mjs", import.meta.url), { type: "module" }), no = (why) => { w.terminate(); if (made === mine) made = null; fail(new Error(why)); }; w.onerror = (e) => { e.preventDefault(); no(e.message || "it did not start"); };
            w.onmessage = ({ data: d }) => { if (!d.ok) return no(d.why); w.terminate(); data.roomLevel = JSON.stringify(d.stats); done(d); }; w.postMessage({ rooms: soups, how: { name: data.roomGuest ? "Your host's house" : rooms.length > 1 ? "My house" : "My room", palette, game, glows: rooms.flatMap((r) => (r.plan && r.seat ? glowsOf(r.plan, (x, z) => moved([x, z], moveOf(r.at, r.seat))) : [])) } });
        }) }; return mine.level;
    }
    /** What is left of the skin when the doorways are cut: of dots, the dots. */
    function without(s, doors) { const left = cutDoors(s.positions, s.indices, doors, 2.1); if (s.indices) return { indices: left }; const pick3 = (A) => { const out = new Float32Array(3 * left.length); left.forEach((i, k) => { for (let j = 0; j < 3; j++) out[3 * k + j] = A[3 * i + j]; }); return out; }; return { positions: pick3(s.positions), colors: s.colors && pick3(s.colors) }; }
    async function quakeFile() {
        if (!rooms.length) return; say("Building the level\u2026"); try { const palette = await quakeColours(); save(new Blob([(await level(palette)).file], { type: "application/octet-stream" }), "myroom.bsp"); say("Put it in the maps folder of a Quake, under id1, and type: map myroom"); } catch (e) { say("The level could not be made: " + ((e && e.message) || e) + "."); }
    }
    async function glb(what) {
        if (!rooms.length) return; say("Writing the file\u2026"); try {
            const { GLTFExporter } = await import("/vendor/three/jsm/exporters/GLTFExporter.js"), bare = (o) => { const c = o.clone(true), gone = []; c.traverse((q) => { if (q.name === "splats") return gone.push(q); q.visible = true; if (!q.material) return; const m = [].concat(q.material).map((x) => { const y = x.clone(); y.clippingPlanes = null; return y; }); q.material = Array.isArray(q.material) ? m : m[0]; }); for (const q of gone) q.removeFromParent(); return c; };
            const out = new THREE.Scene(); if (what === "room") out.add(bare(room().object));
            else {
                const whole = bare(stand); whole.visible = true;
                if (what === "house") { whole.position.set(0, 0, 0); whole.scale.setScalar(1); whole.rotation.y = 0; out.add(whole); }   // as scanned, at its real size
                else { const h = house(), set = new THREE.Group(); set.position.set(-HOME.x, -PAVEMENT, -HOME.z); if (h) { const walls = h.room.root.clone(true), gone = []; walls.visible = true; walls.traverse((q) => { if (q.isSprite || q.isLight) gone.push(q); }); for (const q of gone) q.removeFromParent(); walls.traverse((q) => { if (q.userData.under === "floor") q.geometry = cutGround(q.geometry, h.room.root); }); set.add(walls); } set.add(whole); out.add(set); }
            }
            const bytes = await new GLTFExporter().parseAsync(out, { binary: true }); data.roomSaved = String(bytes.byteLength); save(new Blob([bytes], { type: "model/gltf-binary" }), { room: "swek-my-room.glb", house: "swek-my-house.glb", home: "swek-my-home.glb" }[what]); say("");
        } catch (e) { say("It could not be written: " + ((e && e.message) || e) + "."); }
    }

    // ---- from a video
    const open = $("input", { type: "file", accept: ".obj,.ply,.splat,.glb", multiple: true, ariaLabel: "Open a room file" });
    open.onchange = async () => { const files = [...open.files]; open.value = ""; for (const f of files) { if (f.size > BIGGEST) { say("That file is larger than 300 MB."); continue; } await use(f.name, await f.arrayBuffer(), { flip: /\.(ply|splat)$/i.test(f.name) || /^scene\.obj$/i.test(f.name) }); } };   // recon3d's files are y-down; "Turn upside down" mends a wrong guess
    const video = $("input", { type: "file", accept: "video/*", ariaLabel: "A video of your room" }), small = $("input", { type: "checkbox" }), making = $("div"), phone = $("div"), tapping = $("div");
    video.onchange = () => {
        const f = video.files[0]; video.value = ""; if (!f) return; const x = new XMLHttpRequest(); x.open("POST", `/town/scan?name=${encodeURIComponent(f.name)}${small.checked ? "&small=1" : ""}`);
        x.upload.onprogress = (e) => { if (e.lengthComputable) say(`Sending the video to this engine: ${Math.round(100 * e.loaded / e.total)}%`); }; x.onerror = () => say("The video did not arrive.");
        x.onload = () => { let j = null; try { j = JSON.parse(x.responseText); } catch (e) {} if (!j || !j.ok) return say("It was not started: " + ((j && j.error) || "the bridge answered " + x.status) + "."); say(""); take(j); }; x.send(f);
    };
    const ask = async (url = "/town/scan", more) => { const r = await fetch(url, { cache: "no-store", ...more }), j = await r.json().catch(() => null); if (r.status === 403) { yours = false; return null; } return j && j.ok ? j : null; };
    let pairing = 0, before = "";   // before: the scan there was when the phone's code was made
    async function pair() {
        const j = await ask("/town/scan/pair", { method: "POST" }).catch(() => null); if (!j || !j.url) return say("No address for your phone could be found: is this computer on a network?");
        const { qrcode } = await import("./vendor/qrcode.mjs"), q = qrcode(0, "M"); q.addData(j.url); q.make(); before = job ? job.id : ""; pairing = j.until; data.roomPair = j.url;
        phone.replaceChildren(note("Point your phone's camera at this. The phone must be on the same network. It sends one video."), $("img", { src: q.createDataURL(4, 8), alt: "A code for your phone to open the scanning page", className: "qr" }), $("p", { className: "note" }, $("a", { href: j.url, target: "_blank", rel: "noopener", textContent: j.url.replace(/#.*/, "") }))); clearTimeout(timer); timer = setTimeout(look, 3000);
    }
    // ---- from its corners: the phone page comes over https (ai-bridge/phoneDoor.js), and what it sends is a handful of numbers
    let tapUntil = 0, tapped = 0; const tapPlace = $("div");
    async function pairCorners(headset = false) {
        const was = await ask().catch(() => null), j = await ask("/town/scan/corners/pair", { method: "POST" }).catch(() => null); if (!was || !j || !j.url) return say(yours ? "No address for your phone could be found: is this computer on a network?" : "Only the owner, on the computer that runs SweK, can do this.");
        tapped = was.corners || 0; tapUntil = j.until; data.roomTapPair = j.url; clearTimeout(timer); timer = setTimeout(look, 3000);
        if (headset === "fly") return tapPlace.replaceChildren(note("See your own room through the headset, with a fly as long as a cat on its real walls. Put the headset on, open its browser, and type this address:"), $("p", { className: "big", textContent: j.short.replace(/quest$/, "fly") }), note("It says that the connection is not private, for this computer vouches for itself: press Advanced, then Proceed. Both must be on the same network."));
        if (headset) return tapPlace.replaceChildren(note("Put the headset on, open its browser, and type this address:"), $("p", { className: "big", textContent: j.short }), note("It says that the connection is not private, for this computer vouches for itself: press Advanced, then Proceed. Then it asks for this number:"), $("p", { className: "big", textContent: j.digits.replace(/(...)/, "$1 ") }), note("Both must be on the same network. If the page does not open at all, let Node.js through the computer's firewall."));
        const { qrcode } = await import("./vendor/qrcode.mjs"), q = qrcode(0, "M"); q.addData(j.url); q.make();
        tapPlace.replaceChildren(note("Point an Android phone's camera at this, and open it in Chrome. The phone must be on the same network."), $("img", { src: q.createDataURL(4, 8), alt: "A code for your phone to open the corner page", className: "qr" }), note("The phone says that the connection is not private, for this computer vouches for itself. Press Advanced, then Proceed. If the page does not open at all, let Node.js through the computer's firewall."), $("p", { className: "note" }, $("a", { href: j.url, target: "_blank", rel: "noopener", textContent: j.url.replace(/#.*/, "") })));
    }
    const standing = () => rooms.filter((r) => r.plan && r.seat).map((r) => ({ plan: r.plan, move: moveOf(r.at, r.seat) }));
    /** 2026-12-28 -- where a set of rooms goes that lie to each other as world/roomJoin.mjs's settled() has it: at a free door of the house, else on its right side. Gives the move for all of them, and whether a door was found. */
    function placeFor(set) {
        const fixed = standing(); if (!rooms.length) return { all: null, door: false }; let best = null; for (const q of set) for (const w of ways(fixed, q.plan)) { const all = after(w.move, undone(q.move)); if (best && w.off >= best.off) continue; if (set.some((o) => fixed.some((r) => claim(r, o, all) > 0.8))) continue; best = { all, off: w.off }; }
        if (best) return { all: best.all, door: true }; const t = together(rooms), xs = set.flatMap((q) => q.plan.corners.map((c) => moved(c, q.move)[0])); return { all: { x: t.x + t.size[0] / 2 + 0.5 - Math.min(...xs), z: t.z, turn: 0 }, door: false };
    }
    const claim = (r, o, all) => shared(r.plan, r.move, o.plan, after(all, o.move));
    async function fetchCorners(id) {
        tapped = id; tapUntil = 0; tapPlace.replaceChildren(); const j = await ask("/town/scan/corners").catch(() => null); if (!j || !j.rooms) return say("The room could not be fetched.");
        try {
            const f = await fetch("/town/scan/corners/parcel", { cache: "no-store" }); if (!f.ok) throw new Error("the bridge answered " + f.status); const list = unpack(new Uint8Array(await f.arrayBuffer())), set = settled(list), headset = j.from === "headset", had = rooms.length; let { all, door } = placeFor(set); const n = turn, mine = [];
            for (const [i, q] of set.entries()) {
                const plain = new TextEncoder().encode(roomObj(q.plan)).buffer, coloured = Object.keys(list[i].pictures).length, seat0 = coloured ? seatOf(q.plan) : null, name = (headset ? "my-room-headset" : "my-room-corners") + (set.length > 1 ? "-" + (i + 1) : "") + (coloured ? ".glb" : ".obj"), put = ({ seat }) => { if (!all) all = after(moveOf(STILL, seat0 || seat), undone(q.move)); const m = after(all, q.move); return atOf(coloured ? after(m, undone({ turn: seat0.turn, x: -seat0.x, z: -seat0.z })) : m, seat); };   // the first room of a house stands straight in it
                if (n !== turn || !(await use(name, coloured ? glbOf(straightened(q.plan, seat0), list[i].pictures).buffer : plain, { at: put }))) return; mine.push({ room: rooms.at(-1), mesh: list[i].mesh, plan: q.plan });
            }
            data.roomCorners = String(set[0].plan.corners.length); data.roomJoined = String(set.filter((q) => q.sure).length); const lost = set.some((q) => !q.sure);
            say((set.length > 1 ? `${set.length} rooms are in your house, put together at their doors.` : headset ? "Your room is in the house, as the headset knows it." : "Your room is in the house, from its corners.") + (lost ? " One of them had no door to go by: move it into its place, or press \u201cPut this room at a door\u201d." : had && door ? " It stands at a door of the rooms you had. If that is the wrong one, press \u201cPut this room at a door\u201d." : had ? " No door of the rooms you had fits it, so it stands beside them." : "") + (list.some((r) => Object.keys(r.pictures).length) ? " Its walls have their real colours." : " The colours are made up: \u201cReal colours from photos\u201d gives it its own.")); if (mine.some((m) => m.mesh)) offerMesh(mine);
        } catch (e) { say("That room could not be made: " + e.message + "."); }
    }
    /** The headset saw more than flat walls: its mesh may stand in the place of the plain room, or go back. */
    function offerMesh(mine) {
        const all = mine.filter((m) => m.mesh).map((m) => ({ ...m, plain: m.room.buffer, name: m.room.name })); let fine = false; const words = note("The headset also sent the shape of everything as it saw it: rougher, but with your real furniture."), b = btn("Show the shape as scanned", async () => {
            b.disabled = true; try { for (const m of all) { const i = rooms.indexOf(m.room); if (i < 0) continue; const buffer = fine ? m.plain : new TextEncoder().encode(meshObj(m.mesh, m.plan)).buffer, was = moveOf(m.room.at, m.room.seat); if (await use(fine ? m.name : m.name.replace("headset", "as-scanned"), buffer, { at: ({ seat }) => atOf(was, seat), doors: m.room.doors, replace: i })) m.room = rooms[i]; }
                if (!all.some((m) => rooms.includes(m.room))) { tapPlace.replaceChildren(); return; } fine = !fine; b.textContent = fine ? "Show the plain room again" : "Show the shape as scanned"; say(""); } catch (e) { say("The shape could not be brought in: " + e.message + "."); } finally { b.disabled = false; }
        }); tapPlace.replaceChildren(words, row(b));
    }
    /** The chosen room goes to a door of the others, and with each press to the next one that would do. */
    let tries = null; function join() {
        const r = room(); if (!r || !r.plan) return say("This room has no plan with doors in it: a tapped room has, or one from a headset. Move it by hand."); const rest = rooms.filter((q) => q !== r && q.plan).map((q) => ({ plan: q.plan, move: moveOf(q.at, q.seat) })), key = r.id + JSON.stringify(rest.map((q) => q.move)); if (!tries || tries.key !== key) tries = { key, list: ways(rest, r.plan), n: -1 };
        const w = tries.list; if (!w.length) return say("No door of this room fits a free door of another. Both need one: tap the doors when you measure."); tries.n = (tries.n + 1) % w.length; r.at = atOf(w[tries.n].move, r.seat); lay(); keep(); puts(); say(w.length > 1 ? `Door ${tries.n + 1} of ${w.length} that would do. Press again for the next.` : "It stands at the one door that fits.");
    }
    tapping.append(row(btn("Tap the corners with my phone", () => pairCorners()), btn("Scan with my Quest headset", () => pairCorners(true)), btn("A fly on my real walls (Quest)", () => pairCorners("fly"))), tapPlace);
    function take(j) {
        job = j.job; available = j.available; yours = true; drawMaking(); clearTimeout(timer); if (j.busy || Date.now() < Math.max(pairing, tapUntil)) timer = setTimeout(look, 2500);
        if (pairing && job && job.id !== before) { seenJob = job.id; pairing = 0; phone.replaceChildren(); }   // the phone's video has arrived, however quickly it was worked
        if (tapUntil && j.corners && j.corners !== tapped) fetchCorners(j.corners);
        if (job && job.state === "working") seenJob = job.id; else if (job && job.state === "done" && seenJob === job.id) { seenJob = ""; fetchScan(job.id, job.files); }
    }
    async function look() { const j = await ask().catch(() => null); if (j) { if (j.shared && j.shared === data.room) { sharing = true; puts(); } return take(j); } if (job && job.state === "working") timer = setTimeout(look, 5000); else drawMaking(); }
    async function fetchScan(id, files, name = ["scene.obj", "scene.splat", "scene.ply"].find((f) => files.includes(f))) {
        if (!name) return; say("Bringing the room in\u2026");
        try { const r = await fetch(`/town/scan/${id}/${name}`); if (!r.ok) throw new Error("the bridge answered " + r.status); await use(name, await r.arrayBuffer(), { flip: true }); } catch (e) { say("The room was made but could not be fetched: " + e.message + "."); }
    }
    function drawMaking() {
        making.replaceChildren(); if (!yours) return making.append(note("Only the owner, on the computer that runs SweK or its own network, can make a room from a video."));
        if (available === null) return making.append(note("The SweK server did not answer, so a video cannot be worked on. A room file can still be opened."));
        if (!available) return making.append(note("To make a room from a video, this computer needs recon3d and an NVIDIA GPU. Install it (github.com/jashshah999/recon3d), then start SweK again. If it is not on the PATH, set SWEK_RECON3D to where it is."));
        if (!job || job.state !== "working") making.append($("label", {}, $("span", { textContent: "from a video" }), video), $("label", { className: "share" }, small, $("span", { textContent: "My GPU has only 8 GB" })), row(btn("Scan with my phone", () => pair())), phone);
        if (!job) return; const words = { working: "Making your room. This takes some minutes; you can walk about meanwhile.", done: "Your room is made.", failed: "The room could not be made.", stopped: "Stopped." };
        making.append(note(words[job.state] || job.state)); if (job.tail && job.state !== "done") making.append($("pre", { textContent: job.tail.trim().split("\n").slice(-4).join("\n") }));
        if (job.state === "working") return making.append(btn("Stop", async () => { const j = await ask("/town/scan/stop", { method: "POST" }); if (j) take(j); }));
        if (job.files.length) making.append($("p", { className: "note" }, "What recon3d wrote: ", ...job.files.map((f) => $("a", { href: `/town/scan/${job.id}/${f}`, download: f, textContent: f }))), row(...job.files.map((f) => btn("Bring in " + f, () => fetchScan(job.id, job.files, f)))));
        making.append(btn("Delete the video and its files", async () => { const j = await ask("/town/scan/" + job.id, { method: "DELETE" }); if (j) { job = null; take(j); } }));
    }

    // ---- a friend's house: whoever came by an invitation sees it, when its owner lets them
    let theirs = "", fetching = false;
    async function visit() {
        const m = member(); if (!m || fetching) return; if (yours) { const r = await fetch("/town/scan", { cache: "no-store" }).catch(() => null); if (!r || r.status !== 403) return; yours = false; }
        fetching = true; try {
            const headers = { "x-town-room": m.room, "x-town-key": m.key }, r = await fetch("/town/house", { headers, cache: "no-store" }), j = await r.json(); if (!j.ok) return; const now = j.v + ":" + j.p; if (now === theirs || (!j.v && !guest)) return;
            if (!j.v) { guest = ""; theirs = ""; turn++; clear(); lay(); puts(); data.roomGuest = ""; return; }
            if (guest !== String(j.v)) { const files = await Promise.all(j.rooms.map(async (q, i) => { const f = await fetch(`/town/house/${j.v}/${i}`, { headers }); if (!f.ok) throw new Error("no file"); return f.arrayBuffer(); })); guest = String(j.v); clearTimeout(kept); turn++; clear(); place = { ...FRESH, ...j.place }; for (const [i, q] of j.rooms.entries()) await use(q.name, files[i], { ...q, quiet: true }); }
            else { place = { ...FRESH, ...j.place }; for (const [i, q] of j.rooms.entries()) if (rooms[i]) { rooms[i].at = { ...q.at }; rooms[i].doors = q.doors; await doorsOf(rooms[i]); } lay(); puts(); }
            theirs = now; data.roomGuest = guest; say("This is your host's house.");
        } catch (e) {} finally { fetching = false; }
    }
    const visiting = setInterval(visit, 4000);

    const shut = () => { panel.hidden = true; button.setAttribute("aria-expanded", "false"); };
    panel.replaceChildren(row($("strong", { textContent: "Your house, in My home" }), btn("Close", () => { shut(); back(); })),
        note("The quick way: tap the corners with an Android phone, or let a Quest headset send the room it knows. It gives plain walls, doors and furniture at their true size, and needs no graphics card."), tapping,
        note("The way that looks like your room: walk slowly round it with your phone's camera for 30 to 90 seconds, in good light, seeing the floor, the corners and every wall. Then give the video, or a room file you already have. Add more rooms one at a time."),
        making, $("label", {}, $("span", { textContent: "room files" }), open), told, placing);
    button.onclick = () => { panel.hidden = !panel.hidden; button.setAttribute("aria-expanded", String(!panel.hidden)); if (!panel.hidden) { drawMaking(); puts(); look(); } };
    const ready = db.get().then(async (h) => { if (!h || rooms.length || guest) return; const n = turn; place = { ...FRESH, ...h.place }; for (const r of h.rooms) { if (n !== turn) return; await use(r.name, r.buffer, { ...r, quiet: true }); } }).catch(() => {});
    return {
        use, join, photos, furniture, export: glb, level, quakeFile, shut, doorway, undoDoor, move, visit, solid, frame, ready, group: stand, get rooms() { return rooms; }, get place() { return place; }, get picked() { return picked; }, pick(i) { picked = i; puts(); },
        set(more) { Object.assign(place, more); lay(); puts(); keep(); },
        async share(on) { sharing = !!on; if (on) { invite(); await send(true); } else await fetch("/town/house", { method: "DELETE" }); puts(); },
        /** Not for everybody: the town's own lamps' wall is covered at the same times. */ veil(hide) { veiled = !!hide; stand.visible = !veiled && rooms.length > 0; ground(); if (veiled) buzzer.hide(); },
        /** The fly. folk: [{ n, x, z }], who walks in the town. */
        step(dt, folk) { const did = buzzer.step(dt, { rooms, frame: rooms.length ? frame() : null, cut: place.cut, folk, on: place.fly && !veiled }), on = rooms.length && place.fly ? buzzer.on : ""; if (did) data.roomFlyDid = did; if ((data.roomFly || "") !== on) data.roomFly = on; return did; }, get fly() { return buzzer; },
        /** What is said of it to who stands at x z. */
        hint(x, z) { const p = buzzer.at; return p && Math.hypot(p.x - x, p.z - z) < 1.6 ? "A fly, in your room. Creep up on it, or run at it and it is gone." : ""; },
        leave() { buzzer.leave(); clearInterval(visiting); clearTimeout(timer); clear(); ground(); setSolid(null); scene.remove(stand); },
    };
}
