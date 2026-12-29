// WebGLEngine/ui/roomFlyHere.mjs -- 2026-12-28 -- THE FLY ON YOUR REAL WALLS: you wear a Quest, see your own room, and the fly of world/roomFlyScene.mjs lives in it. Keith: "1, 2, and 3, 5, and 6" (1: the fly on your real walls, seen through the Quest).
//
// The headset says where the walls and the furniture are (WebXR plane-detection and mesh-detection, world/roomHeadset.mjs). Its own mesh is what the fly walks on when there is one, else the flat walls and boxes.
//   hidden     what is behind your couch is behind it: the room is drawn into the depth alone, a finger's breadth behind where it is, and hides the fly
//   afraid     it sees you as it sees who walks in the town, and your hands besides: creep up on it; a swat and it is gone
//   called     point at a place and pinch: it flies there, and it stays as long as you do not frighten it
//   heard      its buzz comes from where it is. The pitch is a fly's, about 200 a second; the sound is made up
// The room is read again when the headset moves it (you held its button to look ahead anew) or learns more of it. Page: room-fly.html. Gate: tools/ship/roomFlyHere-selfcheck.mjs. NOT TRIED with a headset.
"use strict";
import * as THREE from "three";
import { hereOf } from "../world/roomHeadset.mjs"; import { roomNow } from "./roomPages.mjs"; import { createRoomFly } from "../world/roomFlyScene.mjs"; import { called, pointed } from "../world/roomFly.mjs";
const FRAME = Object.freeze({ x: 0, z: 0, turn: 0, scale: 1, mid: [0, 0] }), BACK = 0.02, PINCH = 0.09;

/** Where the flat things are, so that a change can be told: how many, and where the first ones of each kind stand, to 4 cm. */
export const whereabouts = (flat) => flat.length + ":" + flat.map((p) => p.label + p.points[0].map((v) => Math.round(v / 0.04)).join()).sort().join(";");
/** The room as a thing that only hides: each corner a little behind where it is. */
export function hider({ positions, indices }) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(positions), 3)); g.setIndex(new THREE.BufferAttribute(indices, 1)); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - BACK * n.getX(i), p.getY(i) - BACK * n.getY(i), p.getZ(i) - BACK * n.getZ(i)); g.deleteAttribute("normal"); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false })); m.renderOrder = -10; m.frustumCulled = false; return m; }

/** Words that stand in the room for a while. */
function words(scene) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), t = new THREE.CanvasTexture(c); c.width = 1024; c.height = 320; t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.344), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, depthTest: false })); m.renderOrder = 10; m.visible = false; scene.add(m); let now = "", left = 0, at = null;
    return { get text() { return m.visible ? now : ""; }, say(text, secs = 1e9) { left = secs; m.visible = true; if (text === now) return; now = text; g.fillStyle = "#101a28"; g.fillRect(0, 0, 1024, 320); g.fillStyle = "#eaf1fb"; g.font = "46px system-ui, sans-serif"; let y = 66, line = ""; for (const w of text.split(" ")) { if (g.measureText(line + w).width > 950) { g.fillText(line, 36, y); y += 58; line = ""; } line += w + " "; } g.fillText(line, 36, y); t.needsUpdate = true; }, hush() { left = 0; m.visible = false; },
        step(dt, head) { if (!m.visible) return; left -= dt; if (left <= 0) { m.visible = false; return; } const e = head.elements, z = new THREE.Vector3(e[8], 0, e[10]); if (z.lengthSq() < 1e-6) z.set(0, 0, 1); z.normalize(); const goal = new THREE.Vector3(e[12] - 1.5 * z.x, e[13] - 0.3, e[14] - 1.5 * z.z); at = at ? at.lerp(goal, Math.min(1, 3 * dt)) : goal; m.position.copy(at); m.rotation.y = Math.atan2(e[12] - at.x, e[14] - at.z); } };
}
/** Its buzz: where it is, as loud as it is near. context: made when the person pressed Start. */
function buzz(context) {
    if (!context) return { step() {}, end() {} }; const o = context.createOscillator(), low = context.createBiquadFilter(), v = context.createGain(), p = context.createPanner(); o.type = "sawtooth"; o.frequency.value = 205; low.type = "lowpass"; low.frequency.value = 1400; v.gain.value = 0; p.panningModel = "HRTF"; p.refDistance = 0.5; p.rolloffFactor = 1.4; o.connect(low).connect(v).connect(p).connect(context.destination); o.start(); const set = (a, x) => { if (a) a.value = x; };
    return { step(on, at, head, t) { v.gain.setTargetAtTime(on ? 0.16 : 0, context.currentTime, 0.04); o.frequency.value = 205 + 9 * Math.sin(7 * t) + 5 * Math.sin(17.3 * t); if (at) { set(p.positionX, at.x); set(p.positionY, at.y); set(p.positionZ, at.z); } const L = context.listener, e = head.elements; if (L.positionX) { set(L.positionX, e[12]); set(L.positionY, e[13]); set(L.positionZ, e[14]); set(L.forwardX, -e[8]); set(L.forwardY, -e[9]); set(L.forwardZ, -e[10]); set(L.upX, e[4]); set(L.upY, e[5]); set(L.upZ, e[6]); } }, end() { try { o.stop(); } catch (x) {} context.close().catch(() => {}); } };
}

/** session: an immersive-ar one with plane-detection; canvas: to draw with. Returns { fly, words, room, end } that live as long as the session. */
export async function flyHere(session, { audio = null, rand = Math.random, worker, weights, onEnd = () => {} } = {}) {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); renderer.setClearColor(0, 0); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType("local-floor"); await renderer.xr.setSession(session);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), board = words(scene), noise = buzz(audio), sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(1, 3, 1.5); scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a7f72, 1.7));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.09, 40), new THREE.MeshBasicMaterial({ color: 0x73f2ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false })); ring.visible = false; scene.add(ring);
    let here = null, house = [], fly = null, serial = 0, known = "", since = 0, last = 0, began = 0, asked = false, capturing = false, why = "", grab = null, goal = null, over = false, greeted = false; const head = new THREE.Matrix4(), rays = new Map();
    function take(flat, solid, eye, now) {
        const got = hereOf(flat, solid, eye); if (here) { scene.remove(here.hides); here.hides.geometry.dispose(); here.hides.material.dispose(); } here = { ...got, hides: hider(got.soup), known: now }; here.hides.position.y = here.base; scene.add(here.hides); goal = null;
        house = [{ id: ++serial, at: { x: 0, z: 0, turn: 0 }, doors: [], soup: here.soup, size: [1, here.height, 1] }]; if (fly) fly.ground(here.base); else fly = createRoomFly(scene, { floor: here.base, rand, ...(worker ? { worker } : {}), ...(weights ? { weights } : {}) }); why = "";
    }
    session.addEventListener("select", (e) => { grab = e.inputSource || true; });
    renderer.setAnimationLoop((t, frame) => {
        if (over || !frame) return; const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; began ||= t; const space = renderer.xr.getReferenceSpace(), pose = frame.getViewerPose(space); if (!pose) return renderer.render(scene, camera); head.fromArray(pose.transform.matrix); const e = head.elements, eye = [e[12], e[13], e[14]];
        // the room, and the room again
        const { flat } = roomNow(frame, space, false), now = whereabouts(flat); if (now !== known) { known = now; since = t; } if (flat.length > 2 && t - since > 1200 && t - began > 2500 && (!here || here.known !== now)) { const all = roomNow(frame, space, true); try { take(all.flat, all.solid, eye, now); } catch (x) { why = x.message; if (here) here.known = now; else since = t + 3000; } }
        if (!flat.length && !here && !asked && t - began > 4000) { asked = true; if (session.initiateRoomCapture) { capturing = true; session.initiateRoomCapture().catch(() => {}).finally(() => { capturing = false; began = 0; }); } }
        // who is there: your head, and your hands or what you hold
        const folk = [{ n: "you", x: eye[0], z: eye[2] }]; rays.clear(); let k = 0; for (const s of session.inputSources || []) { const g = s.gripSpace && frame.getPose(s.gripSpace, space), r = s.targetRaySpace && frame.getPose(s.targetRaySpace, space); k++; if (g) { const m = g.transform.matrix; folk.push({ n: "hand" + (s.handedness || k), x: m[12], y: m[13], z: m[14], wide: PINCH }); } if (r) { const m = r.transform.matrix; rays.set(s, { o: [m[12], m[13], m[14]], d: [-m[8], -m[9], -m[10]] }); } }
        const f = fly && fly.fly, surface = fly && fly.surface; if (grab) { const r = rays.get(grab) || [...rays.values()][0]; grab = null; if (r && surface) { goal = pointed(surface, [r.o[0], r.o[1] - here.base, r.o[2]], r.d); if (goal) { ring.visible = true; ring.position.set(goal.at[0] + 0.01 * goal.up[0], here.base + goal.at[1] + 0.01 * goal.up[1], goal.at[2] + 0.01 * goal.up[2]); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...goal.up)); } } }
        if (goal && f && called(f, { surface, high: here.height + 0.1, town: 1, folk: [] }, goal, rand)) goal = null; if (!goal && ring.visible && f && !f.trip) ring.visible = false;
        if (fly) fly.step(dt, { rooms: house, frame: FRAME, cut: here.height + 0.25, folk, on: true });
        if (fly && fly.at && !greeted) { greeted = true; board.say("A fly lives here now. Creep up on it, or swat at it. Point at a place and pinch, and it flies there.", 9); } else if (!here) board.say(why ? "No room yet: " + why + "." : capturing || (asked && !flat.length) ? "The headset does not know this room yet. In its settings, go through Space Setup, then come back." : "Looking for your room\u2026"); else if (fly && fly.why) board.say("The fly could not come: " + fly.why); else if (!greeted) board.say("The fly is on its way\u2026");
        board.step(dt, head); noise.step(!!(f && f.trip), fly && fly.at, head, t / 1000); renderer.render(scene, camera);
    });
    session.addEventListener("end", () => { over = true; renderer.setAnimationLoop(null); if (fly) fly.leave(); noise.end(); renderer.dispose(); onEnd({ seen: greeted, why }); });
    return { scene, renderer, board, ring, get fly() { return fly; }, get here() { return here; }, get goal() { return goal; } };
}
