// WebGLEngine/world/townMachinesScene.mjs -- 2026-12-31 -- THE LITTLE HOUSES OF THE OWNER'S COMPUTERS, DRAWN: lit windows for one that is on, smoke for one at work, a parcel at the door of one with an old version.
// Everything is boxes and one roof made here; nothing is loaded. Rules: world/townMachines.mjs. Gate: tools/ship/townMachines-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { VILLAGE, PLOTS } from "./townMachines.mjs";

const WALLS = [0xf1e4cd, 0xd8e6ee, 0xf0d5cc, 0xdbe8d0, 0xe9dcef, 0xf3e6b8, 0xd6dfe8, 0xefd9bd], ROOFS = [0xb5533c, 0x3f6f8f, 0x8c4a5d, 0x4f7a4c, 0x6d5490, 0xb07d2f, 0x4a5a78, 0x8f5a36], PUFFS = 5;
function roofShape(w, d, h) { const x = w / 2, z = d / 2, v = [[-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z], [0, h, z], [0, h, -z]], faces = [[0, 1, 4], [2, 3, 5], [1, 2, 5], [1, 5, 4], [3, 0, 4], [3, 4, 5], [0, 3, 2], [0, 2, 1]], g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat().flatMap((i) => v[i]), 3)); g.computeVertexNormals(); return g; }
function board(text, small) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 144; const x = c.getContext("2d"); x.fillStyle = "#20303c"; x.fillRect(0, 0, 512, 144); x.strokeStyle = "#c9d8e2"; x.lineWidth = 5; x.strokeRect(6, 6, 500, 132); x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
    let n = 60; do { x.font = `600 ${n}px system-ui, sans-serif`; n -= 3; } while (n > 27 && x.measureText(text).width > 470); x.fillText(text, 256, small ? 56 : 74, 474); if (small) { x.fillStyle = "#b9cbd8"; x.font = "500 34px system-ui, sans-serif"; x.fillText(small, 256, 108, 474); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function createMachinesScene(scene, { ground = 0.4, still = false } = {}) {
    const root = new THREE.Group(); root.visible = false; scene.add(root); const { wide, deep, tall } = VILLAGE, box = new THREE.BoxGeometry(1, 1, 1), roof = roofShape(wide + 0.26, deep + 0.26, 0.62), puff = new THREE.IcosahedronGeometry(0.1, 1), homes = new Map(); let turn = 0, awake = true;
    const lit = new THREE.MeshBasicMaterial({ color: 0xffd98a }), dark = new THREE.MeshLambertMaterial({ color: 0x39434d }), wood = new THREE.MeshLambertMaterial({ color: 0x6b4a33 }), stone = new THREE.MeshLambertMaterial({ color: 0x9b9184 }), card = new THREE.MeshLambertMaterial({ color: 0xc79a5b }), tape = new THREE.MeshBasicMaterial({ color: 0xffb347 }), smoke = new THREE.MeshLambertMaterial({ color: 0xe9edf0, transparent: true, opacity: 0.75, depthWrite: false });
    const put = (g, mat, x, y, z, w, h, d) => { const m = new THREE.Mesh(box, mat); m.position.set(x, y, z); m.scale.set(w, h, d); g.add(m); return m; };
    function build(plot) {
        const g = new THREE.Group(), wall = new THREE.MeshLambertMaterial({ color: WALLS[plot] }), top = new THREE.MeshLambertMaterial({ color: ROOFS[plot], flatShading: true }), P = PLOTS[plot]; g.position.set(P.x, ground, P.z); const body = put(g, wall, 0, tall / 2, 0, wide, tall, deep), cap = new THREE.Mesh(roof, top); cap.position.y = tall; g.add(cap); put(g, stone, 0.36, tall + 0.5, -0.2, 0.2, 0.62, 0.2); body.castShadow = cap.castShadow = body.receiveShadow = true;
        put(g, wood, 0, 0.32, deep / 2 + 0.01, 0.3, 0.64, 0.04); const panes = [-0.42, 0.42].map((x) => put(g, dark, x, 0.5, deep / 2 + 0.01, 0.26, 0.28, 0.04)), parcel = new THREE.Group(); put(parcel, card, 0, 0.13, 0, 0.32, 0.26, 0.26); put(parcel, tape, 0, 0.13, 0, 0.06, 0.268, 0.268); parcel.position.set(0.42, 0, deep / 2 + 0.3); g.add(parcel);
        const face = new THREE.MeshBasicMaterial(), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.34), face); sign.position.set(0, tall - 0.18, deep / 2 + 0.06); g.add(sign); const puffs = Array.from({ length: PUFFS }, () => { const m = new THREE.Mesh(puff, smoke); m.visible = false; g.add(m); return m; }); root.add(g); return { g, wall, top, panes, parcel, face, sign, puffs, said: "", works: false };
    }
    function drop(plot) { const h = homes.get(plot); if (!h) return; root.remove(h.g); if (h.face.map) h.face.map.dispose(); h.face.dispose(); h.wall.dispose(); h.top.dispose(); h.sign.geometry.dispose(); homes.delete(plot); }
    return {
        root, homes,
        /** list: [{ plot, title, small, on, works, old }]. */
        show(list) {
            for (const p of [...homes.keys()]) if (!list.some((l) => l.plot === p)) drop(p);
            for (const l of list) { let h = homes.get(l.plot); if (!h) { h = build(l.plot); homes.set(l.plot, h); } const said = l.title + "\n" + l.small; if (said !== h.said) { h.said = said; if (h.face.map) h.face.map.dispose(); h.face.map = board(l.title, l.small); h.face.needsUpdate = true; } for (const p of h.panes) p.material = l.on ? lit : dark; h.wall.color.setHex(WALLS[l.plot]); h.top.color.setHex(ROOFS[l.plot]); if (!l.on) { h.wall.color.lerp(new THREE.Color(0x7d858c), 0.65); h.top.color.lerp(new THREE.Color(0x59616a), 0.75); } h.parcel.visible = l.old; h.works = l.works; if (!l.works) for (const p of h.puffs) p.visible = false; }
            root.visible = awake && homes.size > 0;
        },
        step(dt, off) {
            const w = off < VILLAGE.wake; if (w !== awake) { awake = w; root.visible = awake && homes.size > 0; } if (!root.visible) return; if (!still) turn += dt * 0.22;
            for (const h of homes.values()) if (h.works) h.puffs.forEach((m, i) => { const k = (turn + i / PUFFS) % 1; m.visible = true; m.position.set(0.36 + 0.35 * k * k, tall + 0.86 + 1.25 * k, -0.2 + 0.1 * Math.sin(6 * k + i)); m.scale.setScalar((0.55 + 1.6 * k) * Math.min(1, 5 * (1 - k))); });
        },
    };
}
