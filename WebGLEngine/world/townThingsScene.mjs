// WebGLEngine/world/townThingsScene.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE PICTURE OF WHAT THE OWNER HAS PUT IN AVATAR TOWN (world/townThings.mjs): models as they are, signs on two posts, pictures in a frame.
//
// A model brings no lamp and no camera of its own: one lamp more would change how the whole town is lit. veil(true) while Town TV or a broadcast is drawn: a sign or a picture that is not marked for it is then a bare board.
// Gate: tools/ship/townThings-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { dims, LEGS } from "./townThings.mjs"; import { heightAt, gaits } from "./avatarTown.mjs"; import { plate, wrap } from "./townControls.mjs"; import { weld } from "./townThrift.mjs";
const lamb = (color) => new THREE.MeshLambertMaterial({ color });
export function free(o) { o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.skeleton) n.skeleton.dispose(); for (const m of [].concat(n.material || [])) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); } }); }
/** A model one metre tall that stands on 0, and its shape: how wide and how deep it is for its height, and how tall it was. */
export function stand(gltf) {
    const o = gltf.scene, root = new THREE.Group(), out = []; o.traverse((n) => { if (n.isLight || n.isCamera) out.push(n); if (n.isMesh) { n.castShadow = n.receiveShadow = true; if (n.isSkinnedMesh) n.frustumCulled = false; } }); for (const n of out) n.removeFromParent(); root.add(o);
    let mixer = null; const name = gaits(gltf.animations.map((a) => a.name)).stand; if (name) { mixer = new THREE.AnimationMixer(o); mixer.clipAction(gltf.animations.find((a) => a.name === name)).play(); mixer.update(0); }
    root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); if (b.isEmpty() || !(Math.max(s.x, s.y, s.z) > 1e-6) || !Number.isFinite(s.x + s.y + s.z)) throw new Error("there is nothing to see in it");
    const tall = Math.max(s.y, 0.05 * Math.max(s.x, s.z)), k = 1 / tall; o.position.set(o.position.x - c.x, o.position.y - b.min.y, o.position.z - c.z); root.scale.setScalar(k); const g = new THREE.Group(); g.add(root); return { object: g, mixer, shape: [s.x * k, s.z * k], tall };
}
/** load(file, kind): the bytes. parse(bytes): GLTFLoader's answer. */
export function createThingsScene(scene, { load, parse, still = false }) {
    const all = new Map(), ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 56), new THREE.MeshBasicMaterial({ color: 0x7ee08a, transparent: true, opacity: 0.85, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring); let veiled = false; const cloaks = new Set();
    const hide = () => { for (const m of cloaks) m.face.visible = !veiled || m.open; };
    function board(m, w, h, face) {   // one metre wide; both sides are the same
        const wood = new THREE.Group(), box = (a, b, c, x, y, z, col) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), lamb(col)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; wood.add(o); }; for (const s of [-1, 1]) box(0.05, h + LEGS, 0.05, s * (w / 2 - 0.05), (h + LEGS) / 2, 0, 0x6e4a2e); box(w, h, 0.07, 0, LEGS + h / 2, 0, 0x8a6540); weld(wood); m.g.add(wood);
        const back = face.clone(); back.rotation.y = Math.PI; const both = new THREE.Group(); face.position.z = 0.04; back.position.z = -0.04; both.add(face, back); both.position.y = LEGS + h / 2; m.g.add(both); m.face = both; cloaks.add(m); hide();
    }
    async function build(t, m) {
        if (t.kind === "sign") { const p = plate(0.94, 0.44, { dots: 540, back: "#f7f1df" }); m.write = (text) => p.write(text, (g, W, H) => { let s = H * 0.42, l; do { g.font = `600 ${s}px system-ui,sans-serif`; l = wrap(g, text, W - 40, 9); s -= 3; } while (s > 20 && (l.length * s * 1.2 > H - 30 || l.some((x) => g.measureText(x).width > W - 38))); g.fillStyle = "#22303f"; g.textAlign = "center"; g.textBaseline = "middle"; l.forEach((x, i) => g.fillText(x, W / 2, H / 2 + (i - (l.length - 1) / 2) * s * 1.2)); }); m.write(t.text); board(m, 1, 0.5, p.mesh); return; }
        const bytes = await load(t.file, t.kind); if (m.gone) return;
        if (t.kind === "picture") { const im = await createImageBitmap(new Blob([bytes])); if (m.gone) return; const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); im.close(); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; board(m, 1, t.shape[0], new THREE.Mesh(new THREE.PlaneGeometry(0.94, Math.max(0.1, t.shape[0] - 0.06)), new THREE.MeshLambertMaterial({ map: x }))); return; }
        const s = stand(await parse(bytes)); if (m.gone) return free(s.object); m.mixer = s.mixer; m.g.add(s.object);
    }
    const place = (m, t) => { m.g.position.set(t.x, heightAt(t.x, t.z), t.z); m.g.rotation.y = t.turn; m.g.scale.setScalar(t.size); m.open = t.open || t.kind === "model"; if (m.write) m.write(t.text); hide(); };
    return {
        all, ring,
        /** What stands there now. Resolves when all of it can be seen; what cannot be opened is left out and said in `bad`. */
        async show(things) { const want = new Map(things.map((t) => [t.id + "/" + (t.file || ""), t])), jobs = []; for (const [k, m] of all) if (!want.has(k)) { m.gone = true; all.delete(k); cloaks.delete(m); scene.remove(m.g); free(m.g); } for (const [k, t] of want) { let m = all.get(k); if (!m) { m = { g: new THREE.Group(), t, bad: "" }; m.g.name = "placed " + t.id; all.set(k, m); scene.add(m.g); const it = m; jobs.push(build(t, m).then(() => { if (!it.gone) place(it, it.t); }).catch((e) => { it.bad = String((e && e.message) || e); })); } m.t = t; place(m, t); } await Promise.all(jobs); },
        mark(t, ok) { ring.visible = !!t; if (!t) return; const D = dims(t); ring.position.set(t.x, heightAt(t.x, t.z) + 0.03, t.z); ring.scale.setScalar(Math.hypot(D.w, D.d) / 2 + 0.25); ring.material.color.setHex(ok ? 0x7ee08a : 0xff6b5e); },
        step(dt) { if (!still) for (const m of all.values()) if (m.mixer) m.mixer.update(dt); },
        veil(on) { veiled = on; ring.material.opacity = on ? 0 : 0.85; hide(); }, /** Whether nothing that is not marked for everybody can be seen. */ bare: () => [...cloaks].every((m) => m.open || !m.face.visible),
    };
}
