// WebGLEngine/world/townCamera.mjs -- 2026-12-24 -- THE CAMERA AN AVATAR HOLDS IN AVATAR TOWN: the thing itself, how it is held, and where its lens looks. Keith: "Could an avatar hold a camera
// and take a video and either just export it, or what I really want to do is pick a smart TV and send the video".
//
// Three ways: in the hand it looks where you look; as a selfie it looks back at your face from the end of a stick; on its stand it stays where you put it and turns to keep you in the picture.
// The arm is raised to it with world/townReach.mjs, whatever body you have. A body with no arms carries it before its face. The shape is mine; no maker's.
// The film itself, its sound, and the way to a TV are in ui/townFilm.mjs. Gate: tools/ship/townCamera-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import { armsOf, createGrip, reachOf } from "./townReach.mjs";

export const WAYS = Object.freeze({ hand: "In my hand", selfie: "Selfie", stand: "On its stand" }), WIDE = 16 / 9, HIGH = 1.42, BEHIND = 1.25, STICK = 0.78;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The lens from 0, wide, to 1, close: degrees between the top of the picture and the bottom. */
export const lensOf = (zoom) => 62 * (14 / 62) ** clamp(zoom, 0, 1);
/** The lens that puts something `high` metres tall into the picture from `far` metres off. */
export const lensFor = (high, far) => clamp((2 * Math.atan(high / 2 / Math.max(0.05, far)) * 180) / Math.PI, 30, 78);
/** Where to look from `at` to see `to`: a heading as the town counts them (0 is +z, a quarter turn is +x) and how far up. */
export const aimAt = (at, to) => { const x = to.x - at.x, y = to.y - at.y, z = to.z - at.z; return { heading: Math.atan2(x, z), pitch: Math.atan2(y, Math.hypot(x, z)) }; };
/** What a friend is told that you do, and back again: "camera/hand", "camera/stand/3.1/-2.0". */
export const tellWay = (way, at) => (way === "stand" && at ? `camera/stand/${at.x.toFixed(1)}/${at.z.toFixed(1)}` : Object.hasOwn(WAYS, way) ? "camera/" + way : "");
export function wayOf(doing) { const m = /^camera\/([a-z]+)(?:\/(-?\d{1,3}(?:\.\d)?)\/(-?\d{1,3}(?:\.\d)?))?(?:\+[a-z]+)?$/.exec(String(doing || "")); return m && Object.hasOwn(WAYS, m[1]) && (m[1] === "stand") === (m[2] !== undefined) ? { way: m[1], at: m[2] === undefined ? null : { x: +m[2], z: +m[3] } } : null; }
/** 2026-12-25 -- where a picture goes when it goes to everybody, as friends are told of it beside the camera: "camera/hand+youtube", "tv+twitch". publicOf gives its name, or "". */
export const PUBLIC = Object.freeze({ youtube: "YouTube", twitch: "Twitch", other: "the internet" });
export const publicOf = (doing) => { const m = /^(?:tv|camera\/[^+]+)\+([a-z]+)$/.exec(String(doing || "")); return m && Object.hasOwn(PUBLIC, m[1]) ? PUBLIC[m[1]] : ""; };

function shape(map) {
    const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.55, metalness: 0.25 }), trim = new THREE.MeshStandardMaterial({ color: 0x9aa5b5, roughness: 0.35, metalness: 0.55 }), glass = new THREE.MeshStandardMaterial({ color: 0x1c3a5c, roughness: 0.08, metalness: 0.85 }), lamp = new THREE.MeshBasicMaterial({ color: 0x3a1418 }), shown = new THREE.MeshBasicMaterial(map ? { map, toneMapped: false } : { color: 0x31506f });
    const add = (geo, mat, x, y, z, tip = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = tip; m.castShadow = true; g.add(m); return m; }, q = Math.PI / 2;
    add(new THREE.BoxGeometry(0.115, 0.135, 0.25), dark, 0, 0, 0.01); add(new THREE.CylinderGeometry(0.05, 0.058, 0.11, 24), dark, 0, 0.004, -0.165, q); add(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 24), trim, 0, 0.004, -0.212, q); add(new THREE.CylinderGeometry(0.044, 0.044, 0.004, 24), glass, 0, 0.004, -0.2225, q);
    add(new THREE.BoxGeometry(0.05, 0.048, 0.075), dark, 0, 0.062, 0.15); add(new THREE.BoxGeometry(0.022, 0.02, 0.17), dark, 0, 0.105, -0.01); add(new THREE.CylinderGeometry(0.017, 0.017, 0.12, 12), trim, 0, 0.128, -0.06, q); add(new THREE.SphereGeometry(0.012, 10, 8), lamp, 0.036, 0.05, -0.117);
    add(new THREE.BoxGeometry(0.235, 0.142, 0.012), dark, -0.182, 0.012, 0.09); add(new THREE.PlaneGeometry(0.215, 0.121), shown, -0.182, 0.012, 0.0975).castShadow = false; g.scale.setScalar(1.15); return { group: g, lamp, front: new THREE.Vector3(0, 0.004, -0.226) };
}
function legs() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x59636f, roughness: 0.5, metalness: 0.4 }), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 3; i++) { const a = (i * 2 * Math.PI) / 3, foot = new THREE.Vector3(0.36 * Math.sin(a), 0, 0.36 * Math.cos(a)), top = new THREE.Vector3(0, HIGH - 0.13, 0), leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, foot.distanceTo(top), 10), m); leg.position.lerpVectors(foot, top, 0.5); leg.quaternion.setFromUnitVectors(up, top.sub(foot).normalize()); leg.castShadow = true; g.add(leg); }
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.07, 14), m); head.position.y = HIGH - 0.11; g.add(head); return g;
}
function rod() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, STICK, 10).translate(0, STICK / 2, 0), new THREE.MeshStandardMaterial({ color: 0x59636f, roughness: 0.5, metalness: 0.4 })); m.castShadow = true; return m; }

/**
 * One camera in the town. map: a texture for its little screen. step() is told each frame, after the bodies have moved, who has it and where it is to look.
 * want: { way, body, heading, pitch, zoom, look: a place to keep in the picture or null, at: where its stand is, ground }
 */
export function createFilmCamera(scene, { map = null } = {}) {
    const { group: rig, lamp, front } = shape(map), stand = legs(), stick = rod(), lens = new THREE.PerspectiveCamera(46, WIDE, 0.05, 700), held = new WeakMap(), hands = new Set(); rig.rotation.order = "YXZ"; rig.visible = stand.visible = stick.visible = false; scene.add(rig, stand, stick); let heading = 0, pitch = 0, fresh = true, way = "";
    const S = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), E = new THREE.Vector3(), pole = new THREE.Vector3(), face = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    /** What there is to know of a body once: its arm, how long that is, the bone its head sits on, and half the width of that head. */
    const know = (body) => { let k = held.get(body); if (!k) { const arms = armsOf(body.root), arm = arms.r || arms.l; let skull = null; body.root.traverse((o) => { if (!skull && o.isBone && /head/i.test(o.name) && !/end|top|nub|_\d+$/i.test(o.name)) skull = o; }); held.set(body, k = { grip: arm ? createGrip(arm) : null, long: arm ? reachOf(arm) : 0, side: arm ? arm.side : "r", skull, round: 0.06 * body.tall }); if (skull) { const b = new THREE.Box3().setFromObject(skull); if (!b.isEmpty()) k.round = clamp(0.25 * (b.max.x - b.min.x + b.max.z - b.min.z), 0.05 * body.tall, 0.35 * body.tall); } } return k; };
    /** The middle of a body's face, in the world, and how much head there is above its neck. */
    const faceOf = (body, out = face) => { const k = know(body), y = body.pivot.position.y, top = y + body.tall; if (k.skull) { k.skull.updateWorldMatrix(true, false); k.skull.getWorldPosition(out); } else out.set(body.x, y + 0.84 * body.tall, body.z); const above = clamp(top - out.y, 0.1 * body.tall, 0.5 * body.tall); out.y = top - above / 2; return above; };
    return {
        rig, stand, stick, lens, faceOf, seen(on) { rig.visible = on && !!way; stand.visible = on && way === "stand"; stick.visible = on && way === "selfie"; }, get way() { return way; }, get heading() { return heading; }, get pitch() { return pitch; },
        step(dt, want) {
            const now = want && Object.hasOwn(WAYS, want.way) ? want.way : "", body = want ? want.body : null; if (now !== way) { fresh = !way; way = now; } const carried = now === "hand" || now === "selfie", k = body ? know(body) : null; if (k && k.grip) hands.add(body);
            for (const b of hands) { const g = held.get(b).grip; if (b === body && carried) continue; if (g.step(dt, 0) <= 0) hands.delete(b); }   // whoever has let go puts the arm down
            this.seen(true); if (!now || !body) return; let to = { heading: want.heading, pitch: want.pitch }, fov = lensOf(want.zoom);
            if (carried) {
                // an arm does not reach behind its back: the camera is held as far round as that goes, and turned the rest of the way
                const a = body.head + clamp(near(want.heading - body.head), -BEHIND, BEHIND), fx = Math.sin(a), fz = Math.cos(a), side = k.side === "r" ? 1 : -1, rx = -fz * side, rz = fx * side, me = now === "selfie", L = k.long || 0.32 * body.tall;
                if (k.grip) { k.grip.arm.upper.updateWorldMatrix(true, false); k.grip.arm.upper.getWorldPosition(S); } else S.set(body.x + 0.14 * body.tall * rx, body.pivot.position.y + 0.72 * body.tall, body.z + 0.14 * body.tall * rz);
                // beside the head, so that whoever stands behind sees the little screen past it
                const off = (S.x - body.x) * rx + (S.z - body.z) * rz, on = me ? 0.66 : 0.58 - 0.12 * (1 - Math.cos(want.pitch)), up = me ? -0.12 : 0.3 + 0.28 * Math.sin(want.pitch), out = me ? 0.16 : clamp((k.round + 0.12 * body.tall - off) / L, -0.1, 0.55); T.set(S.x + L * (on * fx + out * rx), S.y + L * up, S.z + L * (on * fz + out * rz)); pole.set(0.45 * rx - 0.1 * fx, -1, 0.45 * rz - 0.1 * fz);
                if (k.grip) { k.grip.step(dt, 1, T, pole); k.grip.arm.hand.getWorldPosition(W); k.grip.arm.fore.getWorldPosition(E); T.copy(W).addScaledVector(E.subVectors(W, E).normalize(), 0.06); }
                if (me) { D.set(fx + 0.24 * rx, 0.62, fz + 0.24 * rz).normalize(); stick.position.copy(T).addScaledVector(D, -0.05); stick.quaternion.setFromUnitVectors(UP, D); T.addScaledVector(D, STICK - 0.05); } rig.position.copy(T); rig.position.y += 0.07;   // a selfie wants more than an arm's length
                if (me) { const above = faceOf(body); to = aimAt(rig.position, face); fov = lensFor(2.7 * above, rig.position.distanceTo(face) - 0.8 * k.round) * (1 - 0.55 * clamp(want.zoom, 0, 1)); } else if (want.look) to = aimAt(rig.position, want.look);
            } else { stand.position.set(want.at.x, want.ground, want.at.z); rig.position.set(want.at.x, want.ground + HIGH, want.at.z); if (want.look) to = aimAt(rig.position, want.look); }
            const f = fresh || !dt ? 1 : 1 - Math.exp(-(now === "stand" ? 3.5 : now === "selfie" ? 12 : 11) * dt); fresh = false; heading += near(to.heading - heading) * f; pitch += (clamp(to.pitch, -1.35, 1.35) - pitch) * f; rig.rotation.set(pitch, heading + Math.PI, 0); if (now === "stand") stand.rotation.y = heading;
            rig.updateMatrixWorld(true); lens.position.copy(front).applyMatrix4(rig.matrixWorld); lens.quaternion.copy(rig.quaternion); lens.fov += (fov - lens.fov) * (dt ? 1 - Math.exp(-9 * dt) : 1); lens.updateProjectionMatrix(); lens.updateMatrixWorld(true);
        },
        /** The red light at the front. */
        light(on) { lamp.color.setHex(on ? 0xff3344 : 0x3a1418); },
        leave() { scene.remove(rig, stand, stick); for (const o of [rig, stand, stick]) o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); for (const b of hands) held.get(b).grip.step(1, 0); hands.clear(); },
    };
}
