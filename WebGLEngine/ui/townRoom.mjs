// WebGLEngine/ui/townRoom.mjs -- 2026-12-27 -- YOUR OWN ROOM, SCANNED, IN "MY HOME" IN AVATAR TOWN: the panel, the picture, the keeping of it and the downloading.
//
// Two ways in. A video of the room goes to this computer's bridge, which runs recon3d on it (ai-bridge/townScan.js; an NVIDIA GPU is needed). Or a room file you already have is opened here:
// .obj, .ply, .splat (world/roomScan.mjs) or .glb, from recon3d run elsewhere or from a phone's scanning app. The file stays in this browser (IndexedDB). Friends in your town are not sent it,
// and it is covered while everybody can see the town, like the lamps' wall. Gate: tools/ship/townRoom-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { parseObj, parsePly, parseSplat, level, fit, box } from "../world/roomScan.mjs";
import { HOME } from "../world/townHome.mjs";
import { PAVEMENT } from "../world/avatarTown.mjs";

const FLOOR = PAVEMENT + HOME.step, AREA = Object.freeze({ x: 2 * HOME.deep - HOME.thick - 0.25, z: 2 * (HOME.wide - HOME.thick - 0.05) }), MIDDLE = Object.freeze({ x: HOME.x - HOME.thick / 2, z: HOME.z });
const FRESH = Object.freeze({ turn: 0, size: 100, dx: 0, dz: 0, cut: 1, near: true }), BIGGEST = 300 * 1024 * 1024;

function keepIn(store = indexedDB) {
    const open = () => new Promise((ok, no) => { const q = store.open("swek.town.room", 1); q.onupgradeneeded = () => q.result.createObjectStore("room"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const deal = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("room", mode), q = f(t.objectStore("room")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
    return { get: () => deal("readonly", (s) => s.get("mine")), put: (v) => deal("readwrite", (s) => s.put(v, "mine")), drop: () => deal("readwrite", (s) => s.delete("mine")) };
}
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }

/** A room file as a thing to draw, standing on y = 0 about 0 0, in metres. Returns { object, size, note }. */
async function build(name, buffer, flip) {
    const kind = (name.match(/\.(\w+)$/) || [])[1]?.toLowerCase();
    if (kind === "glb") {
        const { GLTFLoader } = await import("/vendor/three/jsm/loaders/GLTFLoader.js"), g = await new GLTFLoader().parseAsync(buffer.slice(0), ""), inner = new THREE.Group(), object = new THREE.Group(); inner.add(g.scene); if (flip) inner.rotation.x = Math.PI; object.add(inner); object.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(object); if (b.isEmpty()) throw new Error("there is nothing to see in this file"); inner.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const s = b.getSize(new THREE.Vector3()); return { object, size: [s.x, s.y, s.z], note: "" };
    }
    if (!["obj", "ply", "splat"].includes(kind)) throw new Error("open a .obj, .ply, .splat or .glb file");
    const scan = kind === "obj" ? parseObj(new TextDecoder().decode(buffer)) : kind === "ply" ? parsePly(buffer) : parseSplat(buffer), made = level(scan, { flip }), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(made.positions, 3));
    if (made.colors) { const c = new THREE.Color(), out = new Float32Array(made.colors.length); for (let i = 0; i < out.length; i += 3) { c.setRGB(made.colors[i], made.colors[i + 1], made.colors[i + 2], THREE.SRGBColorSpace); out[i] = c.r; out[i + 1] = c.g; out[i + 2] = c.b; } geo.setAttribute("color", new THREE.BufferAttribute(out, 3)); }
    const paint = { vertexColors: !!made.colors, color: made.colors ? 0xffffff : 0xcfc8bc }; let object;
    if (made.indices) { geo.setIndex(new THREE.BufferAttribute(made.indices, 1)); geo.computeVertexNormals(); object = new THREE.Mesh(geo, made.colors ? new THREE.MeshBasicMaterial(paint) : new THREE.MeshLambertMaterial(paint)); }
    else object = new THREE.Points(geo, new THREE.PointsMaterial({ ...paint, size: 0.025 }));
    object.name = "room"; return { object, size: made.size, note: [made.indices ? "" : "These are points, not a surface.", made.found ? "" : "No floor was found, so it may stand crooked."].filter(Boolean).join(" ") };
}

/** house(): the town's "My home" (ui/townHome.mjs) or null. go(): takes you there. */
export function createTownRoom({ scene, renderer, panel, button, data = {}, house = () => null, go = () => {}, back = () => {}, store = null }) {
    const db = keepIn(store || indexedDB), stand = new THREE.Group(), cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100); let now = null, place = { ...FRESH }, veiled = false, timer = 0, turn = 0, job = null, available = null, yours = true;
    renderer.localClippingEnabled = true; scene.add(stand);
    const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, note = (t) => $("p", { className: "note", textContent: t }), btn = (t, onclick) => $("button", { type: "button", textContent: t, onclick });
    const told = $("p", { className: "note" }); told.setAttribute("role", "status"); const say = (t) => { told.textContent = t || ""; told.hidden = !t; }; say("");

    // ---- where it stands
    const scaleOf = () => fit(now.size, AREA, place.turn) * place.size / 100;
    function lay() {
        if (!now) return; const s = scaleOf(); stand.scale.setScalar(s); stand.rotation.y = place.turn * Math.PI / 180; stand.position.set(MIDDLE.x + place.dx, FLOOR + 0.02, MIDDLE.z + place.dz); cut.constant = FLOOR + place.cut; stand.visible = !veiled;
        now.object.traverse((o) => { for (const m of [].concat(o.material || [])) { m.clippingPlanes = [cut]; const side = place.near ? THREE.FrontSide : THREE.DoubleSide; if (m.side !== side) { m.side = side; m.needsUpdate = true; } } if (o.isPoints) o.material.size = 0.025 * s; });
        const [w, h, d] = now.size; sizes.textContent = `The room is ${w.toFixed(1)} m by ${d.toFixed(1)} m and ${h.toFixed(1)} m high, as scanned. In the house it is drawn at ${Math.round(100 * s)}%.`; data.roomScale = s.toFixed(3);
    }
    let kept = 0; const keep = () => { clearTimeout(kept); kept = setTimeout(() => { if (now) db.put({ name: now.name, buffer: now.buffer, flip: now.flip, place }).catch(() => say("This browser could not keep the room; it is here until you leave the page.")); }, 400); };
    function drop() { if (!now) return; stand.remove(now.object); now.object.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); now = null; data.room3d = ""; }
    async function use(name, buffer, { flip, at = null, quiet = false } = {}) {
        const n = ++turn; say("Standing the room up\u2026"); await new Promise((r) => setTimeout(r, 30));
        try { const made = await build(name, buffer, flip); if (n !== turn) return false; drop(); now = { ...made, name, buffer, flip }; place = { ...FRESH, ...(at || {}) }; stand.add(now.object); data.room3d = name; lay(); puts(); shown(); say(now.note); if (!quiet) keep(); return true; }
        catch (e) { if (n === turn) say("That room could not be opened: " + ((e && e.message) || e) + "."); return false; }
    }

    // ---- the panel
    const sizes = note(""), sliders = [];
    const slide = (words, key, min, max, step) => { const i = $("input", { type: "range", min, max, step, ariaLabel: words }); i.oninput = () => { place[key] = +i.value; lay(); keep(); }; sliders.push(() => { i.value = place[key]; }); return $("label", {}, $("span", { textContent: words }), i); };
    const near = $("input", { type: "checkbox" }); near.onchange = () => { place.near = near.checked; lay(); keep(); }; sliders.push(() => { near.checked = place.near; }); const puts = () => { for (const p of sliders) p(); };
    async function glb(withHouse) {
        if (!now) return; say("Writing the file\u2026"); try {
            const { GLTFExporter } = await import("/vendor/three/jsm/exporters/GLTFExporter.js"), bare = (o) => { const c = o.clone(true); c.traverse((q) => { if (!q.material) return; const m = [].concat(q.material).map((x) => { const y = x.clone(); y.clippingPlanes = null; return y; }); q.material = Array.isArray(q.material) ? m : m[0]; }); return c; };
            const out = new THREE.Scene(); if (!withHouse) out.add(bare(now.object));
            else { const h = house(), all = new THREE.Group(), room = bare(stand); room.visible = true; all.position.set(-HOME.x, -PAVEMENT, -HOME.z); if (h) { const walls = h.room.root.clone(true), gone = []; walls.visible = true; walls.traverse((q) => { if (q.isSprite || q.isLight) gone.push(q); }); for (const q of gone) q.removeFromParent(); all.add(walls); } all.add(room); out.add(all); }
            const bytes = await new GLTFExporter().parseAsync(out, { binary: true }); data.roomSaved = String(bytes.byteLength); save(new Blob([bytes], { type: "model/gltf-binary" }), withHouse ? "swek-my-house.glb" : "swek-my-room.glb"); say("");
        } catch (e) { say("It could not be written: " + ((e && e.message) || e) + "."); }
    }
    const flipBtn = btn("Turn upside down", () => now && use(now.name, now.buffer, { flip: !now.flip, at: place }));
    const placing = $("div", { hidden: true }, sizes, slide("turn", "turn", -180, 180, 5), slide("size", "size", 25, 160, 1), slide("left or right", "dz", -3, 3, 0.05), slide("nearer or farther", "dx", -3, 3, 0.05), slide("walls cut at", "cut", 0.2, 4, 0.05),
        $("label", { className: "share" }, near, $("span", { textContent: "See through the walls nearest you" })),
        $("div", { className: "row" }, btn("Take me there", () => go()), flipBtn), $("div", { className: "row" }, btn("Download the room (.glb)", () => glb(false)), btn("Download my house with it (.glb)", () => glb(true))),
        $("div", { className: "row" }, btn("Take the room out", async () => { turn++; clearTimeout(kept); drop(); shown(); say(""); await db.drop().catch(() => {}); })));
    const shown = () => { placing.hidden = !now; };

    const open = $("input", { type: "file", accept: ".obj,.ply,.splat,.glb", ariaLabel: "Open a room file" });
    open.onchange = async () => { const f = open.files[0]; open.value = ""; if (!f) return; if (f.size > BIGGEST) return say("That file is larger than 300 MB."); await use(f.name, await f.arrayBuffer(), { flip: /\.(ply|splat)$/i.test(f.name) || /^scene\.obj$/i.test(f.name) }); };   // recon3d's files are y-down; "Turn upside down" mends a wrong guess
    const video = $("input", { type: "file", accept: "video/*", ariaLabel: "A video of your room" }), small = $("input", { type: "checkbox" }), making = $("div");
    video.onchange = () => {
        const f = video.files[0]; video.value = ""; if (!f) return; const x = new XMLHttpRequest(); x.open("POST", `/town/scan?name=${encodeURIComponent(f.name)}${small.checked ? "&small=1" : ""}`);
        x.upload.onprogress = (e) => { if (e.lengthComputable) say(`Sending the video to this engine: ${Math.round(100 * e.loaded / e.total)}%`); }; x.onerror = () => say("The video did not arrive.");
        x.onload = () => { let j = null; try { j = JSON.parse(x.responseText); } catch (e) {} if (!j || !j.ok) return say("It was not started: " + ((j && j.error) || "the bridge answered " + x.status) + "."); say(""); take(j); }; x.send(f);
    };
    const ask = async (url = "/town/scan", more) => { const r = await fetch(url, { cache: "no-store", ...more }), j = await r.json().catch(() => null); if (r.status === 403) { yours = false; return null; } return j && j.ok ? j : null; };
    function take(j) {
        const was = job; job = j.job; available = j.available; yours = true; drawMaking(); clearTimeout(timer); if (j.busy) timer = setTimeout(look, 2000);
        if (was && job && was.id === job.id && was.state === "working" && job.state === "done") fetchScan(job.id, job.files);
    }
    async function look() { const j = await ask().catch(() => null); if (j) return take(j); if (job && job.state === "working") timer = setTimeout(look, 5000); else drawMaking(); }
    async function fetchScan(id, files) {
        const name = ["scene.obj", "scene.ply", "scene.splat"].find((f) => files.includes(f)); if (!name) return; say("Bringing the room in\u2026");
        try { const r = await fetch(`/town/scan/${id}/${name}`); if (!r.ok) throw new Error("the bridge answered " + r.status); await use(name, await r.arrayBuffer(), { flip: true }); } catch (e) { say("The room was made but could not be fetched: " + e.message + "."); }
    }
    function drawMaking() {
        making.replaceChildren(); if (!yours) return making.append(note("Only the owner, on the computer that runs SweK or its own network, can make a room from a video."));
        if (available === null) return making.append(note("The SweK server did not answer, so a video cannot be worked on. A room file can still be opened."));
        if (!available) return making.append(note("To make a room from a video, this computer needs recon3d and an NVIDIA GPU. Install it (github.com/jashshah999/recon3d), then start SweK again. If it is not on the PATH, set SWEK_RECON3D to where it is."));
        if (!job || job.state !== "working") making.append($("label", {}, $("span", { textContent: "from a video" }), video), $("label", { className: "share" }, small, $("span", { textContent: "My GPU has only 8 GB" })));
        if (!job) return; const words = { working: "Making your room. This takes some minutes; you can walk about meanwhile.", done: "Your room is made.", failed: "The room could not be made.", stopped: "Stopped." };
        making.append(note(words[job.state] || job.state)); if (job.tail && job.state !== "done") making.append($("pre", { textContent: job.tail.trim().split("\n").slice(-4).join("\n") }));
        if (job.state === "working") return making.append(btn("Stop", async () => { const j = await ask("/town/scan/stop", { method: "POST" }); if (j) take(j); }));
        if (job.files.length) making.append($("p", { className: "note" }, "What recon3d wrote: ", ...job.files.map((f) => $("a", { href: `/town/scan/${job.id}/${f}`, download: f, textContent: f }))), btn("Bring it in again", () => fetchScan(job.id, job.files)));
        making.append(btn("Delete the video and its files", async () => { const j = await ask("/town/scan/" + job.id, { method: "DELETE" }); if (j) { job = null; take(j); } }));
    }
    const shut = () => { panel.hidden = true; button.setAttribute("aria-expanded", "false"); };
    panel.replaceChildren($("div", { className: "row" }, $("strong", { textContent: "Your room, in My home" }), btn("Close", () => { shut(); back(); })),
        note("Scan it: walk slowly round the room with your phone's camera for 30 to 90 seconds, in good light, seeing the floor, the corners and every wall. Then give the video, or a room file you already have."),
        making, $("label", {}, $("span", { textContent: "a room file" }), open), told, placing);
    button.onclick = () => { panel.hidden = !panel.hidden; button.setAttribute("aria-expanded", String(!panel.hidden)); if (!panel.hidden) { drawMaking(); look(); } };
    db.get().then((r) => { if (r && !now && !turn) use(r.name, r.buffer, { flip: r.flip, at: r.place, quiet: true }); }).catch(() => {});
    return {
        use, export: glb, shut, group: stand, get room() { return now; }, get place() { return place; },
        set(more) { Object.assign(place, more); lay(); puts(); keep(); },
        /** Not for everybody: the town's own lamps' wall is covered at the same times. */ veil(hide) { veiled = !!hide; stand.visible = !veiled; },
    };
}
