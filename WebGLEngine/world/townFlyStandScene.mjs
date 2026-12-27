// WebGLEngine/world/townFlyStandScene.mjs -- 2026-12-27 -- THE BIG FLY ON ITS PEDESTAL, DRAWN. Where it stands and which lens shows what is world/townFlyStand.mjs. It does not move, and it comes by itself a
// moment after the town (2.5 MB, made ready in a worker): until then, or if it cannot come, the pedestal is empty and says so. From near it is drawn with all it has, 330,000 triangles; from farther off with a
// seventh of that, and from far off, and for its shadow, as one lump. In a headset, which draws everything twice, it has the seventh from near and less from farther off. Gate: tools/ship/townFlyStand-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { STATUE, plaque } from "./townFlyStand.mjs";
import { plate, INK, GOLD } from "./townControls.mjs"; import { weld } from "./townThrift.mjs";

const lamb = (color) => new THREE.MeshLambertMaterial({ color }), RED = [0.352, 0.0116, 0.0024], GROOVE = [0.03, 0.004, 0.003], DARK = [0.0055, 0.008, 0.013];

/** ground: how high the pavement is. worker: who makes it ready. */
export function createFlyStandScene(scene, { ground = 0.4, worker = "/world/townFlyStandWorker.mjs" } = {}) {
    const root = new THREE.Group(), fly = new THREE.Group(), add = (to, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; }, { r, high } = STATUE;
    root.position.set(STATUE.x, ground, STATUE.z); root.rotation.y = STATUE.face; scene.add(root); fly.position.y = high;
    add(root, new THREE.CylinderGeometry(r, r + 0.06, 0.12, 64), lamb(0x39465a), 0, 0.06, 0); add(root, new THREE.CylinderGeometry(r - 0.22, r - 0.14, high - 0.22, 64), lamb(0xd9d4c8), 0, 0.12 + (high - 0.22) / 2, 0); add(root, new THREE.CylinderGeometry(r - 0.06, r - 0.06, 0.03, 64), lamb(0xffd479), 0, high - 0.115, 0); add(root, new THREE.CylinderGeometry(r - 0.08, r - 0.08, 0.1, 64), lamb(0x8b93a1), 0, high - 0.05, 0);
    const board = plate(1.7, 0.62, { dots: 420 }), slab = new THREE.Group(); add(slab, new THREE.BoxGeometry(1.8, 0.7, 0.05), lamb(0x39465a), 0, 0, -0.035); slab.add(board.mesh); const turn = STATUE.plaque - STATUE.face; slab.position.set((r + 0.14) * Math.sin(turn), 0.42, (r + 0.14) * Math.cos(turn)); slab.rotation.set(-0.5, turn, 0, "YXZ"); root.add(slab); weld(root, { keep: [board.mesh] }); root.add(fly);

    let seen = null, hid = false, says, parts = null, light = false, level = 2, thrown = root.children[0], over = false, why = "", tint = null, named = null;
    const write = (seeing) => { const key = parts ? seeing : why ? "none" : "wait"; if (key === says) return; says = key; const { title, small } = parts ? plaque(seeing) : { title: "The fly", small: [why ? "It could not be fetched." : "It is on its way\u2026"] }; board.write(title + small, (g, w) => { g.textAlign = "center"; g.fillStyle = GOLD; g.font = "700 64px system-ui,sans-serif"; g.fillText(title, w / 2, 78); g.fillStyle = INK; g.font = "500 33px system-ui,sans-serif"; small.forEach((l, i) => g.fillText(l, w / 2, 132 + 44 * i)); }); };
    const show = () => { if (!parts) { board.mesh.visible = !hid; return; } const live = !!seen && !hid, all = level === 0 && !light, some = level < 2; parts.live.visible = live && level === 0; parts.rest.visible = !live && level === 0; parts.few.visible = live && level === 1; parts.dull.visible = !live && level === 1; parts.body.visible = parts.hair.visible = all; parts.mid.visible = light ? level === 0 : level === 1; parts.thin.visible = light && level === 1; parts.wings.visible = board.mesh.visible = some; if (hid) board.mesh.visible = false; parts.far.material = some ? parts.ghost : parts.skin; thrown.castShadow = some; };
    const geometry = (g) => { const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.BufferAttribute(g.position, 3)); o.setAttribute("normal", new THREE.BufferAttribute(g.normal, 3)); o.setAttribute("color", new THREE.BufferAttribute(g.color, 3)); o.setIndex(new THREE.BufferAttribute(g.index, 1)); return o; };
    function come(f) {
        const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.45, clearcoatRoughness: 0.26 }), ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), mesh = (g, m, shadow = false) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = !shadow; fly.add(o); return o; };
        const E = f.eyes, n = E.of.length, eye = geometry(E), red = new Float32Array(3 * n); for (let v = 0; v < n; v++) for (let k = 0; k < 3; k++) red[3 * v + k] = (E.of[v] < 0 ? GROOVE : RED)[k]; const still = eye.clone(), few = geometry(f.few), dull = few.clone(), glossy = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 }), plain = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); still.setAttribute("color", new THREE.BufferAttribute(red, 3)); dull.setAttribute("color", new THREE.BufferAttribute(f.few.color.map((_, i) => RED[i % 3]), 3)); tint = [eye.attributes.color, few.attributes.color]; for (const t of tint) t.setUsage(THREE.DynamicDrawUsage);
        parts = { f, skin, ghost, body: mesh(geometry(f.body), skin), hair: mesh(geometry(f.hair), skin), mid: mesh(geometry(f.mid), skin), thin: mesh(geometry(f.thin), skin), far: mesh(geometry(f.far), skin, true), few: mesh(few, plain), dull: mesh(dull, glossy), rest: mesh(still, glossy), live: mesh(eye, plain), wings: mesh(geometry(f.wings), new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, roughness: 0.2, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, iridescence: 0.7, iridescenceIOR: 1.4 })) };
        parts.live.receiveShadow = parts.few.receiveShadow = parts.wings.receiveShadow = false; paint(seen); write(named); show();
    }
    /** Every lens as bright as the ommatidium that looks its way, its rim darker than its middle, the grooves nearly black. */
    function paint(values) {
        seen = values; if (!values || !parts) return; const { of, sides, pair, top } = parts.f.eyes; if (level === 1) { const b = tint[1].array; for (let l = 0; l < pair.length; l++) { const x = pair[l] < 0 ? -1 : values[sides[l]][pair[l]]; for (let j = 0; j < 3; j++) b[3 * l + j] = x < 0 ? DARK[j] : 0.85 * x; } tint[1].needsUpdate = true; } if (level) return; const a = tint[0].array; for (let v = 0; v < of.length; v++) { const l = of[v], k = l < 0 ? -1 : pair[l], x = k < 0 ? -1 : values[sides[l]][k], c = l < 0 ? GROOVE : x < 0 ? DARK : null, t = l < 0 ? 1 : top[v]; for (let j = 0; j < 3; j++) a[3 * v + j] = c ? c[j] * t : x * t; } tint[0].needsUpdate = true;
    }
    write(null); const w = worker ? new Worker(worker, { type: "module" }) : null, done = new Promise((ok) => { const end = (d) => { w.terminate(); if (over) return ok(false); if (d.ok) come(d.fly); else { why = d.why; write(null); } ok(d.ok); }; if (!w) return ok(false); w.onmessage = (e) => end(e.data); w.onerror = (e) => end({ ok: false, why: e.message || "the worker did not start" }); w.postMessage(0); });
    return {
        root, fly, board, done, get parts() { return parts; }, get level() { return level; }, get seen() { return seen; }, get seeing() { return named; }, get why() { return why; },
        /** values: the brightness at each ommatidium of the two eyes, 0 to 1, or -1 where it sees nothing; null: its eyes are a fly's red. seeing: as world/townFlyStand.mjs's plaque. */
        see(values, seeing = null) { values = values || null; seeing = values ? seeing : null; if (seeing !== named) { named = seeing; write(named); } if (values === seen) return; paint(values); show(); },
        /** far: how far off whoever looks is, in metres; lite: a headset, which draws everything twice. */
        step(far, lite = false) { const n = far < STATUE.close * (lite ? 0.6 : 1) + (level < 1 ? 1 : 0) ? 0 : far < STATUE.wake + (level < 2 ? 1 : 0) ? 1 : 2; if (n === level && lite === light) return; level = n; light = lite; paint(seen); show(); },
        /** While a picture is drawn that goes to everybody, and what the fly sees may not. */
        veil(on) { if (hid === on) return; hid = on; show(); },
        leave() { over = true; if (w) w.terminate(); scene.remove(root); root.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); if (parts) { parts.ghost.dispose(); parts.skin.dispose(); } },
    };
}
