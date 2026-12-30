// WebGLEngine/world/townHeadsetScene.mjs -- 2026-12-24 -- WHAT A HEADSET'S WEARER SEES THAT THE PAGE OTHERWISE WRITES OVER THE PICTURE: names, words said, a board with a hint, the path to
// where you would land, a dot under a finger, and a dark veil while you are moved. Nothing of a page can be seen in a headset, so all of it stands in the town. Used by ui/townHeadset.mjs.
"use strict";
import * as THREE from "three";
import { DIM, GOLD, INK, plate, wrap } from "./townControls.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FONT = (px, w = 500) => `${w} ${Math.round(px)}px system-ui,sans-serif`;
const free = (mesh) => { mesh.removeFromParent(); mesh.geometry.dispose(); if (mesh.material.map) mesh.material.map.dispose(); mesh.material.dispose(); };
/** A board as tall as its words, `wide` metres across. */
function board(text, { name = "", wide = 0.95, size = 0.062, back = "#101a28" } = {}) {
    const g = document.createElement("canvas").getContext("2d"), dots = 420, px = size * dots, pad = 0.045; g.font = FONT(px); const lines = wrap(g, text, (wide - 2 * pad) * dots, 8), head = name ? 1.15 * size : 0, high = 2 * pad + head + lines.length * 1.32 * size, most = Math.max(...lines.map((l) => g.measureText(l).width / dots)), w = Math.min(wide, Math.max(0.3, most + 2 * pad)), p = plate(w, high, { dots, back, both: true });
    p.write(name + "\n" + text, (c) => { c.textBaseline = "middle"; if (name) { c.font = FONT(px * 0.8, 600); c.fillStyle = GOLD; c.fillText(name, pad * dots, (pad + head / 2) * dots); } c.font = FONT(px); c.fillStyle = INK; lines.forEach((l, i) => c.fillText(l, pad * dots, (pad + head + (i + 0.5) * 1.32 * size) * dots)); }); p.high = high; return p;
}
/** Names over heads, and what is being said. list: [{ key, name, text, x, y, z }], y the height over which it hangs. */
export function createSigns(scene) {
    const all = new Map(); return {
        all, step(eye, list) {
            const here = new Set(); for (const w of list) { here.add(w.key); const far = Math.hypot(w.x - eye.x, w.z - eye.z), says = !!w.text, words = says ? w.name + "\n" + w.text : w.name; let s = all.get(w.key); if (!s || s.words !== words) { if (s) free(s.p.mesh); s = { words, p: says ? board(w.text, { name: w.name }) : board(w.name, { size: 0.075, back: "#101a28" }) }; all.set(w.key, s); scene.add(s.p.mesh); }
                const m = s.p.mesh, k = Math.min(3.2, Math.max(1, far / 2.6)); m.visible = !!words && (says || (far < 22 && far > 0.6)); m.scale.setScalar(k); m.position.set(w.x, w.y + 0.12 + (k * s.p.high) / 2, w.z); m.rotation.set(0, Math.atan2(eye.x - w.x, eye.z - w.z), 0); }
            for (const [k, s] of all) if (!here.has(k)) { free(s.p.mesh); all.delete(k); }
        },
        leave() { for (const s of all.values()) free(s.p.mesh); all.clear(); },
    };
}
/** One board that comes along, low in front of you, for a few seconds after its words change. */
export function createHint(scene, { lasts = 9 } = {}) {
    let now = null, text = "", left = 0, at = 0, firm = 0; return {
        get text() { return left > 0 ? text : ""; }, /** Whether what stands there should be left for a while. */ get busy() { return firm > 0; }, say(t, keep = lasts, hold = 0) { firm = hold; if (t === text && left > 0) return; if (now) free(now.mesh); now = null; text = t || ""; left = text ? keep : 0; if (text) { now = board(text, { wide: 0.9, size: 0.04 }); now.mesh.material.transparent = true; now.mesh.renderOrder = 6; scene.add(now.mesh); now.fresh = true; } },
        step(dt, eye, heading) { firm -= dt; if (!now) return; left -= dt; const m = now.mesh, d = Math.atan2(Math.sin(heading - at), Math.cos(heading - at)); if (now.fresh) { at = heading; now.fresh = false; } else if (Math.abs(d) > 0.35) at += d * Math.min(1, 3 * dt); m.material.opacity = Math.max(0, Math.min(1, left)); m.visible = left > 0; m.position.set(eye.x + 1.5 * Math.sin(at), eye.y - 0.2, eye.z + 1.5 * Math.cos(at)); m.rotation.set(-0.13, at + Math.PI, 0, "YXZ"); if (left <= 0) { free(m); now = null; } },
        leave() { if (now) free(now.mesh); now = null; text = ""; left = 0; },
    };
}
/** The path to where you would land: dots through the air, a ring on the ground and in it an arrow, the way you will face. */
export function createBeam(scene) {
    const N = 22, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd479 }), N), ring = new THREE.Group(), flat = new THREE.MeshBasicMaterial({ color: 0xffd479, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }), M = new THREE.Matrix4();
    const arrow = new THREE.Shape(); arrow.moveTo(0, 0.24); arrow.lineTo(0.13, 0); arrow.lineTo(0.045, 0.03); arrow.lineTo(0.045, -0.16); arrow.lineTo(-0.045, -0.16); arrow.lineTo(-0.045, 0.03); arrow.lineTo(-0.13, 0); ring.add(new THREE.Mesh(new THREE.RingGeometry(0.3, 0.35, 40), flat), new THREE.Mesh(new THREE.ShapeGeometry(arrow), flat)); for (const m of ring.children) { m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; }   // a shape's own up is laid down along +z, which is heading 0
    dots.frustumCulled = false; dots.visible = ring.visible = false; scene.add(dots, ring); return {
        ring, show(path, at, heading, ok) { const c = ok ? 0xffd479 : 0xff6b6b; dots.material.color.setHex(c); flat.color.setHex(c); dots.visible = path.length > 1; for (let i = 0; i < N; i++) { const p = path[Math.min(path.length - 1, Math.round(((i + 1) / N) * (path.length - 1)))]; dots.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z)); } dots.instanceMatrix.needsUpdate = true; ring.visible = !!at; if (at) { ring.position.set(at.x, at.y + 0.02, at.z); ring.rotation.y = heading; } },
        hide() { dots.visible = ring.visible = false; }, leave() { scene.remove(dots, ring); dots.geometry.dispose(); dots.material.dispose(); flat.dispose(); for (const m of ring.children) m.geometry.dispose(); },
    };
}
/** A small ring on what a finger is about to touch, or on what a hand points at; it closes as the finger comes nearer. */
export function createDot(scene) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.009, 0.013, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false })), z = V(0, 0, 1); m.renderOrder = 7; m.visible = false; scene.add(m);
    return { mesh: m, at(p, up, gap = 0) { m.visible = !!p; if (!p) return; m.position.copy(p); m.quaternion.setFromUnitVectors(z, up); m.scale.setScalar(1 + 9 * Math.max(0, gap)); }, leave() { free(m); } };
}
/** 2026-12-30 -- A small ball that sits on a wrist, to be touched with the other hand's finger: grey while it is off, red while somebody listens. press(tip) is true once for each touch. */
export const WRIST = { up: 0.035, touch: 0.032, away: 0.07 };
export function createWrist(scene) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: 0xa9b6c8 })); m.visible = false; scene.add(m); let ready = false;
    return { mesh: m, at(p, on) { if (!p) { m.visible = ready = false; return; } m.visible = true; m.position.set(p.x, p.y + WRIST.up, p.z); m.material.color.set(on ? 0xff3b30 : 0xa9b6c8); }, press(tip) { if (!m.visible || !tip) return false; const d = tip.distanceTo(m.position); if (d > WRIST.away) ready = true; if (!ready || d > WRIST.touch) return false; ready = false; return true; }, leave() { free(m); } };
}
/** Dark round the head: for the moment in which you are put somewhere else, and for as long as your head is inside a wall. */
export function createVeil(scene) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), new THREE.MeshBasicMaterial({ color: 0x05080d, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); m.renderOrder = 9; m.visible = false; m.frustumCulled = false; scene.add(m); let blink = 0, dark = 0;
    return { get much() { return m.visible ? m.material.opacity : 0; }, blink() { blink = 1; }, step(dt, eye, inside) { blink = Math.max(0, blink - 6 * dt); dark += ((inside ? 0.97 : 0) - dark) * Math.min(1, 14 * dt); const o = Math.max(blink, dark); m.visible = o > 0.02; m.material.opacity = o; m.position.copy(eye); }, leave() { free(m); } };
}
export { DIM };
