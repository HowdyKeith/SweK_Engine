// WebGLEngine/world/townControls.mjs -- 2026-12-24 -- THINGS TO TAKE HOLD OF IN AVATAR TOWN: a slider, a button and a plate with writing on it, made from plain shapes.
//
// Keith, the same day: "we could have a light switch, or all different kinds of smart home 3d controls that actually trigger lights". The first to use them is the desk in front of the Physics
// Lab's yard (world/labYardScene.mjs). A control is { group, hits, name, value, set(v), take(ray), drag(ray), drop(), step(dt) }: hits are the meshes a finger can land on, take() and drag()
// are given a THREE.Raycaster's ray in the world and say through onChange or onPress what was done. Nothing here knows what a control is for. Everything they do can also be done from the page
// itself, because a canvas cannot be reached with a keyboard or a screen reader. Gate: tools/ship/townLab-selfcheck.mjs.
"use strict";
import * as THREE from "three";

export const INK = "#eaf1fb", DIM = "#b5c6dc", BACK = "#101a28", GOLD = "#ffd479";
const lamb = (color, more = {}) => new THREE.MeshLambertMaterial({ color, ...more });
/** Words cut into lines no wider than `wide`, at most `most` of them, the last one ending in dots when there was more to say. */
export function wrap(g, text, wide, most = 9) {
    const out = []; let line = ""; for (const w of String(text).split(/\s+/).filter(Boolean)) { const t = line ? line + " " + w : w; if (g.measureText(t).width <= wide || !line) line = t; else { out.push(line); line = w; } } if (line) out.push(line);
    if (out.length > most) { out.length = most; let l = out[most - 1]; while (l && g.measureText(l + "\u2026").width > wide) l = l.slice(0, -1); out[most - 1] = l + "\u2026"; } return out;
}
/** A flat plate, w by h metres, with `write(draw)`: draw(g, W, H) has a canvas `dots` to the metre. The same `key` twice draws nothing. */
export function plate(w, h, { dots = 256, back = BACK, both = false } = {}) {
    const c = document.createElement("canvas"); c.width = Math.round(w * dots); c.height = Math.round(h * dots); const g = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: both ? THREE.DoubleSide : THREE.FrontSide })); let was = null;
    return { mesh, canvas: c, write(key, draw) { if (key === was) return false; was = key; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; return true; } };
}

const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], inv = new THREE.Matrix4();
/** Where along a control's own x axis a ray passes nearest to it. */
function along(group, ray) { group.updateWorldMatrix(true, false); inv.copy(group.matrixWorld).invert(); const o = v[0].copy(ray.origin).applyMatrix4(inv), d = v[1].copy(ray.direction).transformDirection(inv), k = 1 - d.x * d.x; if (k < 1e-4) return null; const t = -(o.y * d.y + o.z * d.z) / k; return t < 0 ? null : o.x + t * d.x; }

/** A handle on a rail, `long` metres from one end to the other, with its name over it and its value beside it. */
export function slider({ name, label = name, min, max, step, value, long = 1.1, color = 0xffd479, show = (x) => String(+x.toFixed(4)), onChange = () => {} }) {
    const group = new THREE.Group(), rail = new THREE.Mesh(new THREE.BoxGeometry(long + 0.1, 0.035, 0.05), lamb(0x2b3a52)), full = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.03), lamb(color)), knob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 20), lamb(color, { emissive: color, emissiveIntensity: 0.12 })), wide = new THREE.Mesh(new THREE.BoxGeometry(long + 0.24, 0.16, 0.22), new THREE.MeshBasicMaterial({ visible: false })), tag = plate(long + 0.14, 0.17, { dots: 420 });
    knob.castShadow = true; full.position.y = 0.022; knob.position.y = 0.06; tag.mesh.rotation.x = -Math.PI / 2; tag.mesh.position.set(0, 0.004, 0.155); group.add(rail, full, knob, wide, tag.mesh);
    const me = { group, hits: [wide], name, kind: "slider", value: NaN, held: false, set(x) {
        const on = Math.max(min, Math.min(max, min + Math.round((x - min) / step) * step)); if (on === me.value) return; me.value = on; const k = (on - min) / (max - min || 1); knob.position.x = (k - 0.5) * long; full.scale.x = Math.max(1e-3, k * long); full.position.x = -long / 2 + k * long / 2;
        tag.write(label + on, (g, W, H) => { g.textBaseline = "middle"; g.font = `600 ${Math.round(H * 0.5)}px system-ui,sans-serif`; const n = show(on), w = g.measureText(n).width; g.fillStyle = GOLD; g.fillText(n, W - w - 10, H / 2); g.fillStyle = INK; g.fillText(wrap(g, label, W - w - 34, 1)[0] || "", 10, H / 2); });
    }, take(ray) { me.held = true; return me.drag(ray); }, drag(ray) { const x = along(group, ray); if (x === null) return false; const was = me.value; me.set(min + (max - min) * Math.max(0, Math.min(1, x / long + 0.5))); if (me.value !== was) onChange(+me.value.toFixed(6), me); return true; }, drop() { me.held = false; }, step() { knob.material.emissiveIntensity = me.held ? 0.7 : 0.12; } };
    me.set(value); return me;
}
/** A round button that goes down when it is pressed. */
export function button({ name, label = name, color = 0xd8433b, size = 0.085, onPress = () => {} }) {
    const group = new THREE.Group(), well = new THREE.Mesh(new THREE.CylinderGeometry(size + 0.03, size + 0.035, 0.03, 28), lamb(0x2b3a52)), cap = new THREE.Mesh(new THREE.CylinderGeometry(size, size, 0.07, 28), lamb(color, { emissive: color, emissiveIntensity: 0.18 })), wide = new THREE.Mesh(new THREE.BoxGeometry(2.8 * size, 0.18, 2.8 * size), new THREE.MeshBasicMaterial({ visible: false })), tag = plate(0.56, 0.15, { dots: 420 }); let down = 0;
    cap.position.y = 0.045; cap.castShadow = true; tag.mesh.rotation.x = -Math.PI / 2; tag.mesh.position.set(0, 0.004, size + 0.13); group.add(well, cap, wide, tag.mesh); const words = (t) => tag.write(t, (g, W, H) => { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${Math.round(H * 0.56)}px system-ui,sans-serif`; g.fillText(wrap(g, t, W - 12, 1)[0] || "", W / 2, H / 2); g.textAlign = "left"; }); words(label);
    const me = { group, hits: [wide], name, kind: "button", value: 0, held: false, words, set() {}, take() { me.held = true; down = 1; onPress(me); return true; }, drag: () => true, drop() { me.held = false; }, step(dt) { if (!me.held) down = Math.max(0, down - 5 * dt); cap.position.y = 0.045 - 0.03 * down; } }; return me;
}
/** The nearest of these controls the ray lands on, no farther than `reach` metres along it, or null. */
export function controlAt(controls, caster, reach = 14) { let best = null, near = reach; for (const c of controls) { if (!c.group.visible) continue; const h = caster.intersectObjects(c.hits, false)[0]; if (h && h.distance < near) { near = h.distance; best = c; } } return best; }
