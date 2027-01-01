// WebGLEngine/world/townVegasScene.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- the pedestal for a model out of Fallout: New Vegas, drawn (world/townVegas.mjs), and the model on it (gfx/vegasModel.mjs's lists made into three.js's).
//
// One mesh for each picture that lies on it. veil(true) takes the model away while a picture is made that others see. Gate: tools/ship/vegasModel-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { VEGAS, plaqueOf } from "./townVegas.mjs"; import { fit } from "../gfx/vegasModel.mjs"; import { plate, INK, GOLD } from "./townControls.mjs"; import { weld } from "./townThrift.mjs";
const lamb = (color, more = {}) => new THREE.MeshLambertMaterial({ color, ...more });
/** model: parseNif's; pictureOf(path): decodeDds's answer or null. */
export function meshesOf(model, pictureOf) {
    const root = new THREE.Group(), maps = new Map(), made = []; const map = (p, colour) => { if (!p) return null; const k = p + colour; if (!maps.has(k)) { const d = pictureOf(p); let t = null; if (d) { t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; made.push(t); } maps.set(k, t); } return maps.get(k); };
    const kinds = new Map(); for (const s of model.shapes) { const key = JSON.stringify([s.picture, s.glow, s.see, s.cut, s.blend, s.both, s.alone, !!s.color, !!s.uv]); if (!kinds.has(key)) kinds.set(key, []); kinds.get(key).push(s); }
    for (const list of kinds.values()) {
        const q = list[0], geo = new THREE.BufferGeometry(), n = list.reduce((a, s) => a + s.position.length / 3, 0), into = (name, wide, from) => { const o = new Float32Array(n * wide); let p = 0; for (const s of list) { const a = from(s); if (a) o.set(a, p); p += s.position.length / 3 * wide; } geo.setAttribute(name, new THREE.BufferAttribute(o, wide)); }; into("position", 3, (s) => s.position); if (q.uv) into("uv", 2, (s) => s.uv); if (q.color) { into("color", 4, (s) => s.color); if (!q.blend) { const c = geo.attributes.color.array; for (let i = 3; i < c.length; i += 4) c[i] = 1; } }
        const index = []; let base = 0; for (const s of list) { for (const i of s.index) index.push(i + base); base += s.position.length / 3; } geo.setIndex(index); if (list.every((s) => s.normal)) into("normal", 3, (s) => s.normal); else geo.computeVertexNormals();
        const picture = map(q.picture, true), glow = map(q.glow, true), o = { color: picture || !q.picture ? 0xffffff : 0x9a9a92, map: picture, vertexColors: !!q.color, side: q.both ? THREE.DoubleSide : THREE.FrontSide, alphaTest: q.cut, transparent: q.blend, opacity: q.blend ? q.see : 1, depthWrite: !q.blend || q.cut > 0 }, m = new THREE.Mesh(geo, q.alone ? new THREE.MeshBasicMaterial(o) : new THREE.MeshLambertMaterial({ ...o, ...(glow ? { emissive: 0xffffff, emissiveMap: glow } : {}) })); m.castShadow = !q.blend; m.receiveShadow = true; made.push(geo, m.material); root.add(m);
    }
    return { root, free: () => { for (const x of made) x.dispose(); } };
}
export function createVegasScene(scene, { ground = 0.4 } = {}) {
    const { r, high } = VEGAS, root = new THREE.Group(), base = new THREE.Group(), stand = new THREE.Group(), add = (geo, m, x, y, z) => { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; base.add(b); return b; }; root.name = "New Vegas"; root.position.set(VEGAS.x, ground, VEGAS.z); root.rotation.y = VEGAS.face; scene.add(root); root.add(base, stand); stand.position.y = high;
    const sand = lamb(0xb99a6b), rust = lamb(0x7a4a2c); add(new THREE.CylinderGeometry(r, r + 0.08, 0.16, 24), rust, 0, 0.08, 0); add(new THREE.CylinderGeometry(r - 0.12, r - 0.06, high - 0.16, 24), sand, 0, 0.16 + (high - 0.16) / 2, 0); const back = add(new THREE.BoxGeometry(1.7, 0.62, 0.05), rust, 0, 0.42, r + 0.13); back.rotation.x = -0.5; weld(base);
    const board = plate(1.6, 0.54, { dots: 420 }); board.mesh.position.set(0, 0.436, r + 0.16); board.mesh.rotation.x = -0.5; root.add(board.mesh); let has = null, hidden = false, said = "";
    const write = (show, yours) => { const { title, small } = plaqueOf(show, yours), key = title + small; if (key === said) return; said = key; board.write(key, (g, w) => { g.textAlign = "center"; g.fillStyle = GOLD; g.font = "700 56px system-ui,sans-serif"; g.fillText(title, w / 2, 58, w - 40); g.fillStyle = INK; g.font = "500 34px system-ui,sans-serif"; small.forEach((l, i) => g.fillText(l, w / 2, 106 + 42 * i, w - 40)); }); }; write(null, false); let shown = null, mine = false;
    return {
        root, stand, board, get shown() { return shown; }, get hidden() { return hidden; },
        /** name, model, pictureOf; or null for an empty pedestal. */
        put(name, model, pictureOf) { if (has) { stand.remove(has.root); has.free(); has = null; } shown = null; if (model) { const f = fit(model.box, { wide: 2 * r - 0.3, tall: 3 }); has = meshesOf(model, pictureOf); has.root.scale.setScalar(f.size); has.root.position.set(f.x * f.size, f.y * f.size, f.z * f.size); stand.add(has.root); shown = { name, size: f.size }; } write(hidden ? null : shown, mine); },
        yours(on) { if (on === mine) return; mine = on; write(hidden ? null : shown, mine); }, veil(on) { if (on === hidden) return; hidden = on; stand.visible = !on; write(on ? null : shown, on ? false : mine); },
        step(far) { board.mesh.visible = far < 16; root.visible = far < 34; },   // from the pier it is a speck, and a headset pays for it twice
    };
}
