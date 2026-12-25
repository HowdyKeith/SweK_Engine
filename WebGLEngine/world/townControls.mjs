// WebGLEngine/world/townControls.mjs -- 2026-12-24 -- THINGS TO TAKE HOLD OF IN AVATAR TOWN: a slider, a button, a light switch, a colour wheel, a dial and a plate with writing on it, made from plain shapes.
//
// Keith, the same day: "we could have a light switch, or all different kinds of smart home 3d controls that actually trigger lights". The first to use them is the desk in front of the Physics
// Lab's yard (world/labYardScene.mjs), the second the wall of the owner's real lamps (world/townHomeScene.mjs). A control is { group, hits, name, value, set(v), take(ray), drag(ray), drop(), step(dt) }: hits are the meshes a finger can land on, take() and drag()
// are given a THREE.Raycaster's ray in the world and say through onChange or onPress what was done. touch { x, z, top, rest } is for a real fingertip, from a headset (world/townTouch.mjs): how far a
// control goes from its middle, how high over its own plane a finger meets it, and where the finger rests once it is down. Nothing here knows what a control is for. Everything they do can also be done from the page
// itself, because a canvas cannot be reached with a keyboard or a screen reader. Gates: tools/ship/townLab-selfcheck.mjs, tools/ship/townHome-selfcheck.mjs.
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
    const me = { group, hits: [wide], touch: { x: long / 2 + 0.055, z: 0.075, top: 0.1, rest: 0.1 }, name, kind: "slider", value: NaN, held: false, set(x) {
        const on = Math.max(min, Math.min(max, min + Math.round((x - min) / step) * step)); if (on === me.value) return; me.value = on; const k = (on - min) / (max - min || 1); knob.position.x = (k - 0.5) * long; full.scale.x = Math.max(1e-3, k * long); full.position.x = -long / 2 + k * long / 2;
        tag.write(label + on, (g, W, H) => { g.textBaseline = "middle"; g.font = `600 ${Math.round(H * 0.5)}px system-ui,sans-serif`; const n = show(on), w = g.measureText(n).width; g.fillStyle = GOLD; g.fillText(n, W - w - 10, H / 2); g.fillStyle = INK; g.fillText(wrap(g, label, W - w - 34, 1)[0] || "", 10, H / 2); });
    }, take(ray) { me.held = true; return me.drag(ray); }, drag(ray) { const x = along(group, ray); if (x === null) return false; const was = me.value; me.set(min + (max - min) * Math.max(0, Math.min(1, x / long + 0.5))); if (me.value !== was) onChange(+me.value.toFixed(6), me); return true; }, drop() { me.held = false; }, step() { knob.material.emissiveIntensity = me.held ? 0.7 : 0.12; } };
    me.set(value); return me;
}
/** A round button that goes down when it is pressed. */
export function button({ name, label = name, color = 0xd8433b, size = 0.085, onPress = () => {} }) {
    const group = new THREE.Group(), well = new THREE.Mesh(new THREE.CylinderGeometry(size + 0.03, size + 0.035, 0.03, 28), lamb(0x2b3a52)), cap = new THREE.Mesh(new THREE.CylinderGeometry(size, size, 0.07, 28), lamb(color, { emissive: color, emissiveIntensity: 0.18 })), wide = new THREE.Mesh(new THREE.BoxGeometry(2.8 * size, 0.18, 2.8 * size), new THREE.MeshBasicMaterial({ visible: false })), tag = plate(0.56, 0.15, { dots: 420 }); let down = 0;
    cap.position.y = 0.045; cap.castShadow = true; tag.mesh.rotation.x = -Math.PI / 2; tag.mesh.position.set(0, 0.004, size + 0.13); group.add(well, cap, wide, tag.mesh); const words = (t) => tag.write(t, (g, W, H) => { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${Math.round(H * 0.56)}px system-ui,sans-serif`; g.fillText(wrap(g, t, W - 12, 1)[0] || "", W / 2, H / 2); g.textAlign = "left"; }); words(label);
    const me = { group, hits: [wide], touch: { x: size + 0.012, z: size + 0.012, top: 0.08, rest: 0.05 }, name, kind: "button", value: 0, held: false, words, set() {}, take() { me.held = true; down = 1; onPress(me); return true; }, drag: () => true, drop() { me.held = false; }, step(dt) { if (!me.held) down = Math.max(0, down - 5 * dt); cap.position.y = 0.045 - 0.03 * down; } }; return me;
}
/** The nearest of these controls the ray lands on, no farther than `reach` metres along it, or null. */
export function controlAt(controls, caster, reach = 14) { let best = null, near = reach; for (const c of controls) { if (!c.group.visible) continue; const h = caster.intersectObjects(c.hits, false)[0]; if (h && h.distance < near) { near = h.distance; best = c; } } return best; }

// ---- 2026-12-24 -- for a wall (world/townHomeScene.mjs): each of these lies flat like the ones above, face up, and is stood against a wall by turning its group a quarter round its own x axis
const RIM = 0x33445e, flat = (mesh, x, y, z) => { mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); return mesh; };
/** Where a ray meets the face of a control: [right, up] in metres from its middle, or null. */
function onFace(group, ray, y = 0) { group.updateWorldMatrix(true, false); inv.copy(group.matrixWorld).invert(); const o = v[0].copy(ray.origin).applyMatrix4(inv), d = v[1].copy(ray.direction).transformDirection(inv); if (Math.abs(d.y) < 1e-4) return null; const t = (y - o.y) / d.y; return t < 0 ? null : [o.x + t * d.x, -(o.z + t * d.z)]; }

/** A light switch: pressed anywhere, its paddle tips to the other side. `guard` puts a red cover over it: the first press lifts that, and the switch can be pressed for `open` seconds. */
export function rocker({ name, value = 0, w = 0.3, h = 0.44, guard = false, open = 6, onChange = () => {} }) {
    const group = new THREE.Group(), frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, h), lamb(0xf2efe8)), paddle = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.045, h * 0.66), lamb(0xffffff)), mark = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, 0.004, 0.02), new THREE.MeshBasicMaterial({ color: 0x9aa7b8 })), wide = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.16, h + 0.06), new THREE.MeshBasicMaterial({ visible: false }));
    frame.position.y = 0.01; paddle.position.y = 0.03; mark.position.set(0, 0.026, -h * 0.24); paddle.add(mark); frame.castShadow = true; group.add(frame, paddle, wide); let tip = value ? 1 : -1, lid = null, up = 0, left = 0;
    if (guard) { lid = new THREE.Group(); const cover = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.09, h + 0.02), new THREE.MeshLambertMaterial({ color: 0xe0352b, transparent: true, opacity: 0.55, emissive: 0x7a120c, emissiveIntensity: 0.4 })); cover.position.set(0, 0.045, h / 2 + 0.01); lid.position.set(0, 0.02, -h / 2 - 0.01); lid.add(cover); group.add(lid); }
    const me = { group, hits: [wide], get touch() { return { x: w / 2, z: h / 2, top: guard && left <= 0 ? 0.11 : 0.053, rest: 0.045 }; }, name, kind: "rocker", value: +!!value, held: false, get lifted() { return !guard || left > 0; }, set(x) { me.value = +!!x; }, take() { me.held = true; if (guard && left <= 0) { left = open; return true; } if (guard) left = open; me.set(!me.value); onChange(!!me.value, me); return true; }, drag: () => true, drop() { me.held = false; },
        step(dt) { left = Math.max(0, left - dt); tip += ((me.value ? 1 : -1) - tip) * Math.min(1, 16 * dt); paddle.rotation.x = -0.17 * tip; mark.material.color.setHex(me.value ? 0xffb52e : 0x9aa7b8); if (lid) { up += ((left > 0 ? 1 : 0) - up) * Math.min(1, 9 * dt); lid.rotation.x = -1.9 * up; } } }; return me;
}
/** Hue round the circle and paleness toward its middle, as red, green and blue from 0 to 255; and back. */
export const hueRgb = (a, r) => [5, 3, 1].map((n) => { const k = (n + (((a / Math.PI) * 3) % 6) + 6) % 6; return Math.round(255 * (1 - r * Math.max(0, Math.min(k, 4 - k, 1)))); });
export function rgbHue([r, g, b]) { const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); if (!d) return [0, 0]; const h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * Math.PI) / 3, d / hi]; }
/** A wheel of colours with a knob on it: the angle is the colour, the middle is white. value: [red, green, blue]. */
export function wheel({ name, value = [255, 255, 255], size = 0.24, onChange = () => {} }) {
    const N = 160, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (2 * x + 1) / N - 1, w = 1 - (2 * y + 1) / N, r = Math.hypot(u, w), q = hueRgb(Math.atan2(w, u), Math.min(1, r)), i = 4 * (y * N + x); im.data.set([...q, 255], i); } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const group = new THREE.Group(), rim = new THREE.Mesh(new THREE.CylinderGeometry(size + 0.02, size + 0.02, 0.025, 40), lamb(RIM)), face = flat(new THREE.Mesh(new THREE.CircleGeometry(size, 48), new THREE.MeshBasicMaterial({ map: t })), 0, 0.014, 0), knob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })), ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 24), lamb(0x152131)), wide = new THREE.Mesh(new THREE.BoxGeometry(2 * size + 0.08, 0.1, 2 * size + 0.08), new THREE.MeshBasicMaterial({ visible: false }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.014; knob.add(ring); group.add(rim, face, knob, wide); const put = (a, r) => { knob.position.set(Math.cos(a) * r * size, 0.03, -Math.sin(a) * r * size); knob.material.color.setRGB(...hueRgb(a, r).map((x) => x / 255), THREE.SRGBColorSpace); };
    const me = { group, hits: [wide], touch: { x: size, z: size, top: 0.03, rest: 0.02 }, name, kind: "wheel", value: null, held: false, set(x) { if (!x || (me.value && x.every((q, i) => q === me.value[i]))) return; me.value = [...x]; put(...rgbHue(x)); }, take(ray) { me.held = true; return me.drag(ray); }, drag(ray) { const p = onFace(group, ray, 0.014); if (!p) return false; const a = Math.atan2(p[1], p[0]), r = Math.min(1, Math.hypot(...p) / size), x = hueRgb(a, r); if (me.value && x.every((q, i) => q === me.value[i])) return true; me.value = x; put(a, r); onChange(x, me); return true; }, drop() { me.held = false; }, step() {} };
    me.set(value); return me;
}
/** A round dial, turned like a thermostat's: it runs from lower left over the top to lower right. `small(value)` is the line under the number. */
export function dial({ name, min, max, step, value, size = 0.24, color = 0xff8a4c, show = (x) => String(+x.toFixed(1)) + "\u00b0", small = () => "", onChange = () => {} }) {
    const FROM = (225 * Math.PI) / 180, SPAN = (270 * Math.PI) / 180, group = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(size, size + 0.02, 0.05, 40), lamb(0x1b2a40)), ring = new THREE.Mesh(new THREE.TorusGeometry(size - 0.02, 0.012, 10, 48, SPAN), lamb(color, { emissive: color, emissiveIntensity: 0.25 })), knob = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.045, 18), lamb(0xffffff)), tag = plate(size * 1.15, size * 0.95, { dots: 520, back: "#1b2a40" }), wide = new THREE.Mesh(new THREE.BoxGeometry(2 * size + 0.08, 0.12, 2 * size + 0.08), new THREE.MeshBasicMaterial({ visible: false })); let words = "";
    ring.rotation.set(-Math.PI / 2, 0, (-45 * Math.PI) / 180); ring.position.y = 0.03; body.castShadow = true; flat(tag.mesh, 0, 0.027, 0); group.add(body, ring, knob, tag.mesh, wide);
    const me = { group, hits: [wide], touch: { x: size, z: size, top: 0.055, rest: 0.045 }, name, kind: "dial", value: NaN, held: false, set(x) { const on = +Math.max(min, Math.min(max, min + Math.round((x - min) / step) * step)).toFixed(4), key = on + "/" + small(on); if (key === words) return; words = key; me.value = on; const a = FROM - (SPAN * (on - min)) / (max - min); knob.position.set(Math.cos(a) * (size - 0.02), 0.045, -Math.sin(a) * (size - 0.02)); tag.write(key, (g, W, H) => { g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.font = `700 ${Math.round(H * 0.42)}px system-ui,sans-serif`; g.fillText(show(on), W / 2, H * 0.42); g.fillStyle = DIM; g.font = `500 ${Math.round(H * 0.17)}px system-ui,sans-serif`; g.fillText(small(on), W / 2, H * 0.8); g.textAlign = "left"; }); },
        take(ray) { me.held = true; return me.drag(ray); }, drag(ray) { const p = onFace(group, ray, 0.03); if (!p) return false; if (Math.hypot(...p) < size * 0.3) return true; let k = (FROM - Math.atan2(p[1], p[0])) / SPAN; while (k < -1 / 6) k += (2 * Math.PI) / SPAN; while (k > 1 + 1 / 6) k -= (2 * Math.PI) / SPAN; const was = me.value; me.set(min + (max - min) * Math.max(0, Math.min(1, k))); if (me.value !== was) onChange(me.value, me); return true; }, drop() { me.held = false; }, step() { ring.material.emissiveIntensity = me.held ? 0.8 : 0.25; } };
    me.set(value); return me;
}
