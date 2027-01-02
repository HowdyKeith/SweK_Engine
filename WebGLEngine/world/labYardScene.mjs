// WebGLEngine/world/labYardScene.mjs -- 2026-12-24 -- THE PHYSICS LAB'S YARD IN AVATAR TOWN, DRAWN: whatever experiment world/labYard.mjs is running, two boards, and a desk to run it from.
//
// It is given what an experiment looks like (createRun().look()) and where its points are, and nothing else, so what a friend sees over the network and what its owner sees are drawn by the
// same code. Gate: tools/ship/townLab-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { YARD, listOf, edgesOf } from "./labYard.mjs";
import { plate, wrap, slider, button, INK, DIM, GOLD } from "./townControls.mjs";
import { weld } from "./townThrift.mjs";

const lamb = (color, more = {}) => new THREE.MeshLambertMaterial({ color, ...more }), A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), GLASS = () => new THREE.MeshPhongMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.16, shininess: 90, side: THREE.DoubleSide, depthWrite: false });
const stick = (x1, y1, z1, x2, y2, z2, r, color = 0x8c98a8) => { A.set(x1, y1, z1); B.set(x2, y2, z2); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Math.max(1e-3, A.distanceTo(B)), 14), lamb(color)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); m.castShadow = true; return m; };
/** What stands round an experiment: posts, a rim, a jar. Each is what world/labYard.mjs's props() lists. */
const PROPS = {
    post: (x, z, top, r) => [stick(x, 0, z, x, top, z, r)], rod: (...a) => [stick(...a)],
    rim: (R) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.2, 56, 1, true), lamb(0x9a7650, { side: THREE.DoubleSide })); m.position.y = 0.1; m.castShadow = true; return [m]; },
    jar: (R, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), GLASS()), s = stick(0, 0, 0, 0, y - R + 0.06, 0, 0.34, 0x5a6c85); m.position.y = y; return [m, s]; },
    tank: (x, h, z, y) => { const g = new THREE.BoxGeometry(2 * x, 2 * h, 2 * z), m = new THREE.Mesh(g, GLASS()), e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xb9d4ee })); m.position.y = e.position.y = y; const out = [m, e]; if (y - h > 0.1) for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(stick(a * x * 0.94, 0, b * z * 0.94, a * x * 0.94, y - h, b * z * 0.94, 0.05)); return out; },
    dish: (R, y, tilt) => { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.05, 56), lamb(0x33445c)), e = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 64), lamb(0x8c98a8)); d.position.y = -0.1; e.rotation.x = Math.PI / 2; e.position.y = -0.04; d.receiveShadow = true; g.add(d, e); g.position.y = y; g.rotation.x = tilt * Math.PI / 180; return [g, stick(0, 0, 0, 0, y - 0.12, 0, 0.1)]; },
    ring: (x, y, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 44), lamb(0xb9793f)); m.rotation.y = Math.PI / 2; m.position.set(x, y, 0); m.castShadow = true; return [m, stick(x, 0, 0, x, y - r, 0, 0.05)]; },
    ball: (x, y, z, r, color) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), lamb(color)); m.position.set(x, y, z); m.castShadow = true; return [m]; },
};
const free = (o) => o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); });

export function createLabYard(scene, { ground = YARD.ground } = {}) {
    const root = new THREE.Group(); root.position.set(YARD.x, ground, YARD.z); scene.add(root);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(YARD.pad, YARD.pad, 0.2, 72), lamb(0xcdd5dd)); floor.position.y = -0.1; floor.receiveShadow = true; const edge = new THREE.Mesh(new THREE.TorusGeometry(YARD.pad, 0.045, 8, 96), lamb(0x5a6c85, { emissive: 0x39d6a0, emissiveIntensity: 0 })); edge.rotation.x = Math.PI / 2; edge.position.y = 0; root.add(floor, edge);

    // the experiment itself
    let look = null, made = 0, skinFor = "", balls = null, on = [], sizes = [], bars = null, links = [], skin = null, stands = null, standsFor = ""; const col = new THREE.Color();
    const drop = (m) => { if (m) { root.remove(m); free(m); } return null; };
    // An orbit's trail is a point longer every step, so its look changes sixty times a second for a while: the balls and bars are kept, with room to spare, and only counted afresh.
    const enough = (old, kind, geometry, n) => { let m = old; if (!m || m.userData.kind !== kind || m.userData.room < n) { drop(old); const room = Math.ceil(Math.max(48, n * 1.6)); m = new THREE.InstancedMesh(geometry(), lamb(0xffffff), room); m.userData = { kind, room }; m.frustumCulled = false; root.add(m); made++; } m.count = n; m.visible = n > 0; return m; };
    function shape(l) {
        look = l; const size = listOf(l.ball), cols = listOf(l.cols); on = []; size.forEach((r, i) => { if (r > 0) on.push(i); }); sizes = on.map((i) => size[i]); links = l.bar ? edgesOf(l) : [];
        const kind = l.cube ? "cube" : on.length > 200 ? "small" : on.length > 60 ? "some" : "ball"; /* some, 2026-12-31: a pile that fills up came to 76 thousand triangles, twice over in a headset */ balls = enough(balls, kind, () => (kind === "cube" ? new THREE.BoxGeometry(1.86, 1.86, 1.86) : kind === "small" ? new THREE.SphereGeometry(1, 8, 6) : kind === "some" ? new THREE.SphereGeometry(1, 14, 10) : new THREE.SphereGeometry(1, 20, 14)), on.length); balls.castShadow = true; on.forEach((i, k) => balls.setColorAt(k, col.setHex(cols[i]))); if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
        bars = enough(bars, "bar", () => new THREE.BoxGeometry(1, 1, 1), links.length / 2); for (let k = 0; k < links.length / 2; k++) bars.setColorAt(k, col.setHex(cols[links[2 * k + 1]])); if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
        const cover = l.faces.length ? JSON.stringify([l.n, l.skin, l.flat, l.faces]) : ""; if (cover !== skinFor) { skin = drop(skin); skinFor = cover; if (cover) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * l.n), 3)); g.setIndex(l.faces); skin = new THREE.Mesh(g, lamb(l.skin, { side: THREE.DoubleSide, flatShading: l.flat })); skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = false; root.add(skin); } }
        const want = JSON.stringify(l.props); if (want !== standsFor) { stands = drop(stands); standsFor = want; stands = new THREE.Group(); for (const [kind, ...a] of l.props) if (Object.hasOwn(PROPS, kind)) stands.add(...PROPS[kind](...a)); root.add(stands); }
    }
    /** Puts every point where it is. p is three numbers a point, in metres from the middle of the yard. */
    function place(p) {
        if (!look || p.length < 3 * look.n) return; const far = (i) => !(Math.hypot(p[3 * i], p[3 * i + 2]) < YARD.edge && p[3 * i + 1] > -0.5 && p[3 * i + 1] < 7.5); let lost = 0;
        if (balls) { const m = balls.instanceMatrix.array; for (let k = 0; k < on.length; k++) { const i = on[k], r = far(i) ? 0 : sizes[k], o = 16 * k; m.fill(0, o, o + 16); m[o] = m[o + 5] = m[o + 10] = r; m[o + 12] = p[3 * i]; m[o + 13] = p[3 * i + 1]; m[o + 14] = p[3 * i + 2]; m[o + 15] = 1; } balls.instanceMatrix.needsUpdate = true; }
        if (bars) { const m = bars.instanceMatrix.array, w = look.bar; for (let k = 0; k < links.length / 2; k++) {   // a bar's own x runs from one point to the other; the other two sides are any two square to it
            const a = 3 * links[2 * k], b = 3 * links[2 * k + 1], o = 16 * k, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.hypot(dx, dy, dz); m.fill(0, o, o + 16); m[o + 15] = 1; if (l < 1e-6 || far(links[2 * k]) || far(links[2 * k + 1])) continue;
            const h = Math.hypot(dx, dz), ux = h > 1e-6 ? -dz / h : 1, uz = h > 1e-6 ? dx / h : 0; m[o] = dx; m[o + 1] = dy; m[o + 2] = dz; m[o + 4] = w * ux; m[o + 6] = w * uz; m[o + 8] = w * dy * uz / l; m[o + 9] = w * (dz * ux - dx * uz) / l; m[o + 10] = -w * dy * ux / l; m[o + 12] = (p[a] + p[b]) / 2; m[o + 13] = (p[a + 1] + p[b + 1]) / 2; m[o + 14] = (p[a + 2] + p[b + 2]) / 2; } bars.instanceMatrix.needsUpdate = true; }
        if (skin) { for (let i = 0; i < look.n; i++) if (far(i)) lost++; skin.visible = lost < look.n / 8; if (skin.visible) { const q = skin.geometry.attributes.position; q.array.set(p.subarray ? p.subarray(0, 3 * look.n) : p.slice(0, 3 * look.n)); q.needsUpdate = true; if (!look.flat) skin.geometry.computeVertexNormals(); } }
    }

    // the boards: what it is, and what the lab's AI made of it
    const board = (w, h, x, z, turn) => { const g = new THREE.Group(), p = plate(w, h, { dots: 230 }), back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), lamb(0xf0e9dc)); back.castShadow = true; p.mesh.position.z = 0.034; const face = new THREE.Group(); face.position.y = 0.62 + h / 2; face.add(back, p.mesh); g.add(face); for (const s of [-1, 1]) g.add(stick(s * (w / 2 - 0.15), -0.15, -0.06, s * (w / 2 - 0.15), 0.62 + h, -0.06, 0.05)); g.position.set(x, 0, z); g.rotation.y = turn; root.add(g); return { group: g, plate: p }; };
    const about = board(3.3, 2.0, 5.75, -0.5, -0.42), ai = board(3.3, 2.0, -5.9, -0.5, 0.42), run = board(2.3, 0.9, -5.2, 3.3, 0.7); run.group.visible = false;
    const head = (g, W, title, small = "") => { g.textBaseline = "alphabetic"; g.fillStyle = GOLD; g.font = "700 54px system-ui,sans-serif"; let y = 66; for (const l of wrap(g, title, W - 48, 2)) { g.fillText(l, 24, y); y += 56; } if (small) { g.fillStyle = DIM; g.font = "500 33px system-ui,sans-serif"; for (const l of wrap(g, small, W - 48, 3)) { g.fillText(l, 24, y - 4); y += 40; } } return y + 8; };

    // the desk: up to three sliders, and four buttons
    const desk = new THREE.Group(), top = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.06, 1.3), lamb(0x3a4a63)); top.castShadow = true; desk.position.set(0, 0.98, 4.75); desk.rotation.x = 0.42; desk.add(top); for (const s of [-1, 1]) root.add(stick(s * 1.2, -0.15, 4.72, s * 1.2, 0.95, 4.72, 0.06, 0x5a6c85)); root.add(desk);
    let knobs = [], deskFor = "", act = {}; const put = (c, x, z) => { c.group.position.set(x, 0.045, z); desk.add(c.group); return c; };
    const keys = [["last", "Previous", 0x4c7fc4], ["next", "Next", 0x4c7fc4], ["again", "Start again", 0x3f9f6b], ["test", "AI, test it", 0xd8433b]].map(([name, label, color], i) => put(button({ name, label, color, onPress: () => act[name] && act[name]() }), 0.7 * (i - 1.5), 0.3));
    // 2026-12-25 -- and until somebody is near enough to start it, words that say so: from across the street, and on Town TV, they were two black boards
    about.plate.write("first", (g, W) => head(g, W, "The physics lab", "Come nearer, and an experiment starts here.")); ai.plate.write("first", (g, W) => head(g, W, "The lab's AI", "It tries settings of its own on copies of an experiment, and checks them against something it cannot argue with."));
    weld(run.group); weld(root, { keep: [run.group] });   // before there is any experiment here, so nothing that moves is in it
    return {
        root, look: () => look, made: () => made, shape, place, controls: () => [...knobs, ...keys],
        clear() { look = null; balls = drop(balls); bars = drop(bars); skin = drop(skin); skinFor = ""; stands = drop(stands); standsFor = ""; },
        /** lit: whether anything is running. */
        step(dt, lit) { const m = edge.material; m.emissiveIntensity += ((lit ? 0.9 : 0) - m.emissiveIntensity) * Math.min(1, 3 * dt); for (const c of knobs) c.step(dt); for (const c of keys) c.step(dt); },
        /** The desk for an experiment: its settings, and what to do when one is moved (onSet) or a button pressed (last, next, again, test). */
        desk(id, params, values, { onSet, ...on }) {
            act = on; if (id === deskFor) { for (const c of knobs) if (!c.held && values[c.name] !== undefined) c.set(values[c.name]); return; }
            deskFor = id; for (const c of knobs) { desk.remove(c.group); free(c.group); } const some = params.slice(0, 3), n = some.length;
            knobs = some.map((p, i) => put(slider({ name: p.name, label: p.label, min: p.min, max: p.max, step: p.step, value: values[p.name] ?? p.default, long: n > 1 ? 1.16 : 2, onChange: (x) => onSet(p.name, x) }), n === 1 ? 0 : i % 2 ? 0.7 : -0.7, n < 3 ? -0.32 : i < 2 ? -0.52 : -0.14));
        },
        words(test) { keys[3].words(test); },
        /** The board on the right: the experiment's name, whose computer it runs on, and its own live reading. */
        about({ title, who, status, formula }) { return about.plate.write([title, who, status, formula].join("|"), (g, W, H) => { let y = head(g, W, title, who); g.fillStyle = INK; g.font = "500 34px ui-monospace,Menlo,Consolas,monospace"; const parts = String(status || "").split(/ {2,}/).filter(Boolean); for (const p of parts) for (const l of wrap(g, p, W - 48, 3)) { if (y > H - (formula ? 92 : 24)) break; g.fillText(l, 24, y + 14); y += 42; } if (formula) { g.fillStyle = DIM; g.font = "500 25px system-ui,sans-serif"; let f = H - 52; for (const l of wrap(g, formula, W - 48, 2)) { g.fillText(l, 24, f); f += 32; } } }); },
        /** The board on the left. lines: [{ text, mark: "yes" | "no" | "" }] */
        verdicts({ title, small, lines }) { return ai.plate.write(JSON.stringify([title, small, lines]), (g, W, H) => { let y = head(g, W, title, small) + 16; for (const l of lines) { if (y > H - 14) break; g.font = "500 30px system-ui,sans-serif"; if (l.mark) { g.fillStyle = l.mark === "yes" ? "#5fd79a" : l.mark === "no" ? "#ff8a8a" : DIM; g.font = "700 32px system-ui,sans-serif"; g.fillText(l.mark === "yes" ? "\u2713" : l.mark === "no" ? "\u2717" : "\u00b7", 24, y); g.font = "500 30px system-ui,sans-serif"; } g.fillStyle = l.mark ? INK : DIM; for (const t of wrap(g, l.text, W - (l.mark ? 92 : 48), 2)) { if (y > H - 14) break; g.fillText(t, l.mark ? 66 : 24, y); y += 38; } } }); },
        /** The small sign: a long run going on somewhere, or nothing. part: 0 to 1. */
        running(r) { run.group.visible = !!r; if (r) run.plate.write(JSON.stringify(r), (g, W, H) => { g.fillStyle = GOLD; g.font = "700 34px system-ui,sans-serif"; g.fillText(wrap(g, r.title, W - 40, 1)[0], 20, 50); g.fillStyle = INK; g.font = "500 27px system-ui,sans-serif"; let y = 92; for (const l of wrap(g, r.text, W - 40, 2)) { g.fillText(l, 20, y); y += 34; } if (r.part !== null) { g.fillStyle = "#2b3a52"; g.fillRect(20, H - 38, W - 40, 16); g.fillStyle = "#5fd79a"; g.fillRect(20, H - 38, (W - 40) * Math.max(0.01, Math.min(1, r.part)), 16); } }); },
        leave() { scene.remove(root); free(root); },
    };
}
