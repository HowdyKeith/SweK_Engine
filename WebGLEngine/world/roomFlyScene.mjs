// WebGLEngine/world/roomFlyScene.mjs -- 2026-12-27 -- THE FLY ON YOUR ROOM'S WALLS, DRAWN, AND KEPT GOING: what it does is world/roomFly.mjs, where it can stand world/roomSurface.mjs, its body world/roomFlyBody.mjs.
//
// It is fetched (2.5 MB, made ready in a worker) the first time there is a room for it. Its legs are render/flyRealPose.mjs's, and it goes as far as they carry it. Its wings beat 210 times a second, which no screen can
// show, so in the air each picture has three places of the beat at once, as an eye would. Gate: tools/ship/roomFly-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { makeRig } from "../render/flyRealRig.mjs"; import { makePoser, createMover } from "../render/flyRealPose.mjs"; import { createFlyBrain } from "../brain/townFlyBrain.mjs";
import { FLY, newRoomFly, live, onWhat } from "./roomFly.mjs"; import { mapOf, surfaceOf } from "./roomSurface.mjs"; import { fromHouse, toHouse } from "./roomSolid.mjs";

const HAZE = 3, AXES = new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1);   // the fly's x ahead, y left, z up, as the town's z, x, y
/** floor: how high the house's floor is in the town. worker: who makes the body ready. rand: a number from 0 to 1. */
export function createRoomFly(scene, { floor, worker = "/world/roomFlyWorker.mjs", weights = "/brain/townFlyWeights.json", rand = Math.random } = {}) {
    const root = new THREE.Group(), inner = new THREE.Group(); root.visible = false; inner.matrixAutoUpdate = false; inner.matrix.copy(AXES).scale(new THREE.Vector3(FLY.size, FLY.size, FLY.size)); root.add(inner); scene.add(root);
    const dim = new THREE.CircleGeometry(1, 32), shade = new Float32Array(4 * dim.attributes.position.count); shade[3] = 0.42; dim.setAttribute("color", new THREE.BufferAttribute(shade, 4)); const under = new THREE.Mesh(dim, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 })); under.rotation.x = -Math.PI / 2; under.scale.set(0.15, 0.24, 1); under.position.set(0, 0.022, -0.03); root.add(under);   // a scan has its light in its colours and takes no shadow, so the fly brings its own, clear of the bumps of a rough wall
    let parts = null, fly = null, asked = null, over = false, why = "", surface = null, mapped = "", mapping = false, wants = "", quiet = 0, clock = 0, slid = null, state = null, pose = null;
    const maps = new WeakMap(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
    const geometry = (g, boned) => { const o = new THREE.BufferGeometry(); for (const k of ["position", "normal", "color"]) o.setAttribute(k, new THREE.BufferAttribute(g[k], 3)); o.setIndex(new THREE.BufferAttribute(g.index, 1)); if (boned) { const n = g.bone.length, i = new Uint16Array(4 * n), w = new Float32Array(4 * n); for (let v = 0; v < n; v++) { i[4 * v] = g.bone[v]; w[4 * v] = 1; } o.setAttribute("skinIndex", new THREE.BufferAttribute(i, 4)); o.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4)); } return o; };
    function come(f, brain) {
        const rig = makeRig(f.rig), poser = makePoser(rig), skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.24 }), clear = new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, roughness: 0.2, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
        const bones = Array.from({ length: rig.n }, () => new THREE.Bone()), skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), body = new THREE.SkinnedMesh(geometry(f.skin, true), skin); skeleton.update = () => {}; body.bindMode = THREE.DetachedBindMode; body.bind(skeleton, new THREE.Matrix4()); body.frustumCulled = false; body.castShadow = body.receiveShadow = true; inner.add(body);   // its bones are written here, not worked out from a tree of things
        const wings = f.wings.map((w) => [["film", clear], ["veins", skin]].map(([k, m]) => { const o = new THREE.InstancedMesh(geometry(w[k]), m, HAZE); o.frustumCulled = false; o.castShadow = k === "veins"; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inner.add(o); return o; }));
        parts = { poser, mover: createMover(poser), skeleton, body, wings, skin, clear, rows: {} }; fly = newRoomFly(brain);
    }
    const ask = () => asked || (asked = Promise.all([new Promise((ok, no) => { const w = new Worker(worker, { type: "module" }), end = (d) => { w.terminate(); d.ok ? ok(d.fly) : no(new Error(d.why)); }; w.onmessage = (e) => end(e.data); w.onerror = (e) => end({ ok: false, why: e.message || "the worker did not start" }); w.postMessage(0); }), fetch(weights).then((r) => { if (!r.ok) throw new Error(`${weights}: ${r.status}`); return r.json(); })]).then(([f, b]) => { if (!over) come(f, createFlyBrain(b)); return !over; }, (e) => { why = String(e.message || e); return false; }));
    /** The rooms' surfaces, read again when a room, a doorway or the size of the house has changed. */
    async function map(rooms, town, now) {
        mapping = true; const cell = FLY.cell / town, pause = () => new Promise((r) => setTimeout(r)), made = []; try {
            for (const r of rooms) { const k = cell.toFixed(4) + JSON.stringify(r.doors); let m = maps.get(r); if (!m || m.k !== k) { m = { k, map: await mapOf(r.soup, { cell, doors: r.doors, pause }) }; maps.set(r, m); } made.push({ map: m.map, at: { ...r.at } }); }
            surface = surfaceOf(made, { tall: FLY.tall / town }); mapped = now; if (fly && fly.body && (fly.trip || !(surface.feel(fly.body.p)?.held > 0.4))) { fly.body = fly.trip = null; }
        } catch (e) { why = String(e.message || e); mapped = now; } finally { mapping = false; }
    }
    /** The wings and every bone of its body, as the pose has them. */
    function dress() {
        const p = parts.poser.partsOf(pose, parts.rows), B = parts.skeleton.boneMatrices, R = p.rows; parts.rows = p; for (let i = 0; i < R.length / 12; i++) { const a = 12 * i, b = 16 * i; for (let c = 0; c < 4; c++) { for (let r = 0; r < 3; r++) B[b + 4 * c + r] = R[a + 4 * r + c]; B[b + 4 * c + 3] = c === 3 ? 1 : 0; } } if (parts.skeleton.boneTexture) parts.skeleton.boneTexture.needsUpdate = true;
        const n = p.beats > 1 && p.open > 0 ? HAZE : 1, first = rand() * p.beats; parts.wings.forEach((pair, w) => pair.forEach((o, veins) => { o.visible = !veins || p.fan < 0.5; o.count = n; for (let k = 0; k < n; k++) { const q = p.wingRows.subarray(12 * (2 * (Math.floor(first + k * p.beats / n) % p.beats) + w)); M.set(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[9], q[10], q[11], 0, 0, 0, 1); o.setMatrixAt(k, M); } o.instanceMatrix.needsUpdate = true; }));
    }
    return {
        root, get fly() { return fly; }, get parts() { return parts; }, get surface() { return surface; }, get why() { return why; }, get pose() { return pose; }, ask, get on() { return fly ? onWhat(fly) : ""; },
        /** Where its middle is in the town, or null. */
        get at() { return root.visible ? { x: root.position.x, y: root.position.y, z: root.position.z } : null; },
        /** rooms: ui/townRoom.mjs's; frame: where the house stands; cut: how high its walls are drawn, over its floor; folk: [{ n, x, z }], who walks in the town, and { n, x, y, z, wide }, a hand of theirs. on: whether there is to be a fly. Returns what it did. */
        step(dt, { rooms, frame, cut, folk, on }) {
            if (!on || !rooms.length) { root.visible = false; return ""; } ask(); const town = frame.scale, now = rooms.map((r) => [r.id, r.at.x, r.at.z, r.at.turn, JSON.stringify(r.doors)].join()).join(";") + town.toFixed(3); quiet = now === wants ? quiet + dt : 0; wants = now;
            if (now !== mapped && !mapping && (quiet > 0.4 || !surface)) map(rooms, town, now); if (!parts || !surface) return "";
            const middle = folk.map((p) => { const [x, z] = toHouse(p.x, p.z, frame); return { n: p.n, x, y: p.y === undefined ? 0.85 / town : (p.y - floor) / town, z, wide: p.wide }; }), room = { surface, high: (cut - 0.02 - FLY.rim) / town, town, folk: middle }; clock += dt; const did = live(fly, room, dt, rand, slid === null || fly.state !== "walk" ? 0 : slid); if (!fly.body) { root.visible = false; return did; }
            pose = parts.mover.update(fly.state, fly.t, clock, { gait: fly.gait, seed: fly.seed, id: fly.state + fly.seed, step: dt }); slid = state === null ? 0 : Math.max(0, pose.slide - state) * FLY.size; state = pose.slide; dress();
            const b = fly.body, foot = [0, 1, 2].map((k) => b.p[k] - b.up[k] * surface.tall), [x, z] = fromHouse(foot[0], foot[2], frame), way = (v, to) => { const [u, w] = fromHouse(v[0], v[2], { ...frame, x: 0, z: 0, scale: 1, mid: [0, 0] }); return to.set(u, v[1], w); };
            root.position.set(x, floor + foot[1] * town, z); way(b.ahead, Z); way(b.up, Y); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); root.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); under.visible = !fly.trip; root.visible = true; return did;
        },
        /** The floor is elsewhere: a headset has been told anew where it stands. */ ground(y) { floor = y; }, hide() { root.visible = false; },
        leave() { over = true; scene.remove(root); dim.dispose(); under.material.dispose(); if (parts) { for (const o of [parts.body, ...parts.wings.flat()]) { o.geometry.dispose(); if (o.dispose) o.dispose(); } parts.skeleton.dispose(); parts.skin.dispose(); parts.clear.dispose(); } },
    };
}
