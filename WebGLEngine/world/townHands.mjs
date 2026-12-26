// WebGLEngine/world/townHands.mjs -- 2026-12-24 -- YOUR OWN HANDS IN AVATAR TOWN, from a headset. Keith: "Can we implement meta quest 3 hands ? We do have the swek rigged fingers too."
//
// A headset that watches your hands (Meta Quest 3, and others, through WebXR) gives 25 points a hand at every frame. render/handPose.mjs already turns the 21 points a webcam sees into the fifteen
// finger joints of a rigged character; four of the 25 are bones inside the palm, and the other 21 are the same places. So one piece of code moves the fingers for both.
//   readHand       the headset's points as a hand: its bones' directions, how the palm is turned, whether it is open or a fist, and where its fingertip is
//   handShape      a hand of ordinary size with its fingers bent as told: for a controller, which says only that it is held, and for the gate, which wants a hand it knows
//   tellHands      two hands as 88 letters, for friends; hearHands turns them back
//   createOwnHands the pair you see in the headset: the rigged person's own hands, cut from its body at the wrist, with every joint exactly where yours is
//   createHandsOn  the arms and fingers of an avatar somebody else looks at, following what it was told. A robot has four fingers of two bones and gets the nearest; a stick figure has none
// WHAT IS NOT KNOWN: a headset sees hands and a head, not elbows or shoulders. Where an avatar's elbow goes is worked out from the hand. Gate: tools/ship/townHands-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import { armsOf, createGrip, sideOf } from "./townReach.mjs";
import { CHAIN, boneDirections, handSolver, palmTurn } from "../render/handPose.mjs";
import { palmFrame } from "../render/armPose.mjs";

/** WebXR's names for the points of a hand, in its own order. */
export const JOINTS = Object.freeze(["wrist", ...["metacarpal", "phalanx-proximal", "phalanx-distal", "tip"].map((j) => "thumb-" + j), ...["index", "middle", "ring", "pinky"].flatMap((f) => ["metacarpal", "phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"].map((j) => `${f}-finger-${j}`))]);
/** Which of those 25 are the 21 that render/handPose.mjs knows: all but the four bones inside the palm. */
export const POINTS = Object.freeze(JOINTS.map((n, i) => (/finger-metacarpal$/.test(n) ? -1 : i)).filter((i) => i >= 0));
export const SIDES = Object.freeze(["l", "r"]), DIGITS = Object.freeze(["index", "middle", "ring", "pinky", "thumb"]);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), UP = V(0, 1, 0);

/** What a hand is doing, from its 21 points in the world. null when they do not make a hand. */
export function shapeOf(side, p) {
    const dirs = boneDirections(p), palm = dirs && palmTurn(p); if (!palm) return null; const into = side === "r" ? -1 : 1, size = p[0].distanceTo(p[9]);   // a right palm faces its frame's -z, a left one +z
    const fingers = V(1, 0, 0).applyQuaternion(palm), faces = V(0, 0, into).applyQuaternion(palm), middle = p[0].clone().add(p[5]).add(p[9]).add(p[17]).multiplyScalar(0.25);
    const straight = [0, 1, 2, 3].map((d) => 0.5 * (dirs[3 * d].x + dirs[3 * d + 2].x)), folded = [0, 1, 2, 3].map((d) => p[CHAIN[DIGITS[d]][3]].distanceTo(middle) / size);
    return { side, p, dirs, palm, at: p[0], size, middle, fingers, faces, tip: p[8], pinch: p[4].distanceTo(p[8]), open: Math.min(...straight) > 0.72, fist: Math.max(...folded) < 0.75 };
}
/** The headset's own points: 25 of { x, y, z } in WebXR's order, or fewer when it cannot see them all. */
export function readHand(side, joints) { if (!joints || joints.length < 25) return null; const p = POINTS.map((i) => joints[i] && V(joints[i].x, joints[i].y, joints[i].z)); return p.every((v) => v && Number.isFinite(v.x + v.y + v.z)) ? shapeOf(side, p) : null; }

// ---- a hand of ordinary size: metres, in its own palm's frame (x to the fingers, y to the index finger's side), round numbers for an adult
const KNUCKLE = { index: [0.091, 0.032], middle: [0.093, 0.01], ring: [0.087, -0.01], pinky: [0.077, -0.028] }, BONES = { index: [0.043, 0.026, 0.023], middle: [0.047, 0.03, 0.024], ring: [0.044, 0.028, 0.024], pinky: [0.034, 0.021, 0.021], thumb: [0.045, 0.033, 0.028] };
/** The 21 points of a hand at `at`, its palm turned as `palm`. bend: how far each digit is bent at each joint, in degrees, thumb last: { index: [0, 0, 0], ... }; a digit left out is straight. */
export function handShape(side, { at = V(), palm = Q(), bend = {}, size = 1 } = {}) {
    const into = side === "r" ? -1 : 1, p = Array.from({ length: 21 }, () => V()), RAD = Math.PI / 180;
    for (const d of DIGITS) { const c = CHAIN[d], b = bend[d] || [0, 0, 0], thumb = d === "thumb", from = thumb ? V(0.026, 0.028, 0.012 * into) : V(...KNUCKLE[d], 0), out = thumb ? V(0.66, 0.62, 0.42 * into).normalize() : V(1, (KNUCKLE[d][1] - 0.01) * 2.2, 0).normalize(), hinge = V().crossVectors(out, thumb ? V(0.4, -1, 0.2 * into) : V(0, 0, into)).normalize(); let a = 0; p[c[0]].copy(from);
        for (let k = 0; k < 3; k++) { a += b[k] * RAD; p[c[k + 1]].copy(p[c[k]]).addScaledVector(out.clone().applyAxisAngle(hinge, a), BONES[d][k]); } }
    return p.map((v) => v.multiplyScalar(size).applyQuaternion(palm).add(at));
}
/** A hand on a controller: it points along the ray the controller gives, back of the hand up, and the finger on the trigger bends with it. */
export function handOnController(side, from, turned, { trigger = 0, grip = 0 } = {}) {
    const f = V(0, 0, -1).applyQuaternion(turned), up = V(0, 1, 0).applyQuaternion(turned), out = side === "r" ? V().crossVectors(up, f) : V().crossVectors(f, up), palm = palmFrame(f, out); if (!palm) return null;
    const g = 40 + 45 * grip, p = handShape(side, { palm, bend: { index: [18 * trigger, 28 * trigger, 14 * trigger], middle: [g, g, 30], ring: [g, g, 30], pinky: [g, g, 30], thumb: [18, 12, 10] } }), tip = p[8].clone(); return p.map((v) => v.sub(tip).add(from).addScaledVector(f, 0.05));
}

// ---- letters for friends
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", ONE = 44, REACH = 2.047;
const put = (n) => ABC[n >> 6] + ABC[n & 63], get = (s, i) => ABC.indexOf(s[i]) * 64 + ABC.indexOf(s[i + 1]);
/** A direction as two letters: the sphere folded out to a square, sixty-four steps a side, never four degrees off. */
export function putDir(v) { const s = Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z) || 1; let u = v.x / s, w = v.y / s; if (v.z < 0) { const a = (1 - Math.abs(w)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (w < 0 ? -1 : 1); u = a; w = b; } return ABC[Math.round((u + 1) * 31.5)] + ABC[Math.round((w + 1) * 31.5)]; }
export function getDir(s, i = 0) { let u = ABC.indexOf(s[i]) / 31.5 - 1, w = ABC.indexOf(s[i + 1]) / 31.5 - 1; const z = 1 - Math.abs(u) - Math.abs(w); if (z < 0) { const a = (1 - Math.abs(w)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (w < 0 ? -1 : 1); u = a; w = b; } return V(u, w, z).normalize(); }
/** Hands, each { side, at, palm, dirs }, as somebody standing at `body` { x, y, z, head } would say them: places from between the feet, turned with the body. */
export function tellHands(hands, body) {
    const back = Q().setFromAxisAngle(UP, -body.head); let out = ""; for (const h of hands) { if (!h) continue; const at = h.at.clone().sub(V(body.x, body.y, body.z)).applyQuaternion(back), q = back.clone().multiply(h.palm).normalize().toArray(); let m = 0; for (let i = 1; i < 4; i++) if (Math.abs(q[i]) > Math.abs(q[m])) m = i; const s = q[m] < 0 ? -1 : 1;
        out += h.side + at.toArray().map((v) => put(Math.round((clamp(v, -REACH, REACH) + REACH) * 1000))).join("") + ABC[m] + q.filter((_, i) => i !== m).map((v) => put(Math.round((clamp(s * v * Math.SQRT2, -1, 1) + 1) * 2047))).join("") + h.dirs.map(putDir).join(""); } return out;
}
export const HANDS = /^(?:[lr][A-Za-z0-9_-]{43}){0,2}$/;
/** What tellHands wrote: { l, r }, each { side, at, palm, dirs } in the body's own space, or null. */
export function hearHands(text) {
    const out = { l: null, r: null }, s = String(text || ""); if (!HANDS.test(s)) return out;
    for (let i = 0; i < s.length; i += ONE) { const at = V(...[1, 3, 5].map((k) => get(s, i + k) / 1000 - REACH)), m = ABC.indexOf(s[i + 7]); if (m > 3) return { l: null, r: null }; const three = [8, 10, 12].map((k) => (get(s, i + k) / 2047 - 1) / Math.SQRT2), q = []; for (let k = 0, j = 0; k < 4; k++) q.push(k === m ? Math.sqrt(Math.max(0, 1 - three.reduce((a, x) => a + x * x, 0))) : three[j++]); out[s[i]] = { side: s[i], at, palm: Q().fromArray(q).normalize(), dirs: Array.from({ length: 15 }, (_, k) => getDir(s, i + 14 + 2 * k)) }; } return out;
}

// ---- the hands of a body
/** Where each bone was when its skin was made, whatever a clip has done with it since. */
function boundOf(root) { const at = new Map(); root.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.bones.forEach((b, i) => { if (!at.has(b)) at.set(b, o.bindMatrix.clone().invert().multiply(o.skeleton.boneInverses[i].clone().invert())); }); }); return at; }
const placeOf = (m) => V().setFromMatrixPosition(m), turnOf = (m) => { const q = Q(); m.decompose(V(), q, V()); return q; };
/** The fingers under a hand, whatever they are called: { index: [bones], ... }, each from the palm out. */
export function digitsOf(root, side) {
    const out = {}; root.traverse((o) => { if (!o.isBone || sideOf(o.name) !== side) return; const m = /thumb|index|middle|ring|pinky|little/i.exec(o.name.replace(/string|spring|wring/gi, "")); if (!m || /end$|_end|tip$|nub/i.test(o.name)) return; const d = m[0].toLowerCase().replace("little", "pinky"); (out[d] ||= []).push(o); }); return out;   // traverse goes from the palm out
}
/** The rigged person's own numbers, for render/handPose.mjs: null for a body it does not know. */
function solverOf(gltf, side) { const p = gltf && gltf.parser, b = p && p.extensions && p.extensions.KHR_binary_glTF; if (!b || !b.body) return null; try { return handSolver({ doc: p.json, bin: new Uint8Array(b.body) }, side); } catch (e) { return null; } }

/** One hand of an avatar: how its bones follow a palm's turn and fifteen directions. null when there is nothing to move. */
export function createFollower(root, side, arm, gltf = null) {
    const bound = boundOf(root), digits = digitsOf(root, side), names = Object.keys(digits), hand = arm.hand, fore = arm.fore, solver = solverOf(gltf, side), P = (b) => bound.has(b) && placeOf(bound.get(b)); if (!P(hand) || !P(fore)) return null;
    // the palm at rest: from the knuckles where there are any; else down the arm, with the index finger's side to the front, as an arm hangs or is held out
    const k = (d) => digits[d] && P(digits[d][0]), a = k("index"), z = k("pinky") || k("ring"), m = k("middle"), mid = m && k("ring") ? m.clone().lerp(k("ring"), 0.5) : m, palm0 = (a && z && mid && palmFrame(mid.sub(P(hand)), a.clone().sub(z))) || palmFrame(P(hand).sub(P(fore)), V(0, 0, 1)); if (!palm0) return null;
    const under = (b) => { for (let o = b; o; o = o.parent) if (o === hand) return true; return false; }, whole = names.every((d) => under(digits[d][0])), inHand = turnOf(bound.get(hand)).invert().multiply(palm0), backHand = inHand.clone().invert(), inv = palm0.clone().invert();
    // where the fingers do not all hang from one bone, as the robot's do not, everything that hangs from the forearm is turned about the wrist in one piece. Not the hand's own bone: createGrip turns that, and two that write one bone each take the other's work for the clip's
    const inFore = bound.get(fore).clone().invert(), wrist = P(hand).applyMatrix4(inFore), foreTurn = turnOf(bound.get(fore)), parts = whole ? [] : fore.children.filter((b) => b.isBone && b !== hand && bound.has(b)).map((b) => ({ b, at: P(b).applyMatrix4(inFore), q: foreTurn.clone().invert().multiply(turnOf(bound.get(b))) })), palmInFore = foreTurn.clone().invert().multiply(palm0).invert();
    const by = new Map(); if (solver) solver.joints.forEach((n, i) => { const b = root.getObjectByName(n); if (b) by.set(b, i); }); const all = solver && by.size === 15;
    const plan = all ? [] : names.filter((d) => DIGITS.includes(d)).map((d) => { const bones = digits[d].filter((b) => bound.has(b)).slice(0, 3), at = bones.map(P), rest = bones.map((_, i) => (i + 1 < bones.length ? at[i + 1].clone().sub(at[i]) : i ? at[i].clone().sub(at[i - 1]) : at[i].clone().sub(P(hand))).normalize().applyQuaternion(inv)); return { bones, rest, turn: bones.map((b) => inv.clone().multiply(turnOf(bound.get(b)))), d: DIGITS.indexOf(d) }; });
    const fingers = all ? [...by.keys()] : plan.flatMap((q) => q.bones), bones = [...new Set([...parts.map((q) => q.b), ...fingers])], plain = bones.map((o) => [o.position.clone(), o.quaternion.clone()]), bent = bones.map((o) => [o.position.clone(), o.quaternion.clone()]), W = Q(), T = Q(), X = Q(), want = V(), from = V(), last = { palm: Q(), dirs: null }; let much = 0;
    return {
        fingers: fingers.length, whole, exact: !!all,
        /** How the hand's bone is turned in the world when its palm is turned as `palm`. */
        turned: (palm) => X.copy(palm).multiply(backHand),
        /** Turns the hand and bends the fingers; `on` false gives them back to the clip, as createGrip does with the arm. palm: its turn in the world. */
        step(dt, on, palm, dirs) {
            bones.forEach((o, i) => { if (o.quaternion.equals(bent[i][1]) && o.position.equals(bent[i][0])) { o.position.copy(plain[i][0]); o.quaternion.copy(plain[i][1]); } plain[i][0].copy(o.position); plain[i][1].copy(o.quaternion); }); much = on ? Math.min(1, much + 3.2 * dt) : Math.max(0, much - 3.2 * dt); if (dirs) { last.palm.copy(palm); last.dirs = dirs; }
            if (much > 0 && last.dirs) { const d = last.dirs, w = much * much * (3 - 2 * much);
                if (parts.length) { fore.updateWorldMatrix(true, false); fore.getWorldQuaternion(W).invert().multiply(last.palm).multiply(palmInFore); for (const q of parts) { q.b.position.lerp(want.copy(q.at).sub(wrist).applyQuaternion(W).add(wrist), w); q.b.quaternion.slerp(X.copy(W).multiply(q.q), w); q.b.updateMatrixWorld(true); } }
                if (all) { const q = solver.solve(d, { fit: false }); for (const [b, i] of by) b.quaternion.slerp(q[i], w); }
                else if (plan.length) { hand.updateWorldMatrix(true, false); const now = hand.getWorldQuaternion(Q()).multiply(inHand);
                    for (const f of plan) { T.identity(); f.bones.forEach((b, i) => { const n = f.bones.length, at = 3 * f.d; want.copy(d[at + (n === 3 ? i : 2 * i)]); if (n === 2 && i) want.add(d[at + 1]).normalize(); from.copy(f.rest[i]).applyQuaternion(T); T.premultiply(X.setFromUnitVectors(from, want)); W.copy(now).multiply(T).multiply(f.turn[i]); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(X).invert(); b.quaternion.slerp(X.multiply(W).normalize(), w); b.updateMatrixWorld(true); }); } } }
            bones.forEach((o, i) => { bent[i][0].copy(o.position); bent[i][1].copy(o.quaternion); }); return much;
        },
    };
}

const FAR = V(), S = V(), BEND = V(), TURN = Q(), PALM = Q();
/** The arms and fingers of one avatar, `body` as avatar-town.html makes them. */
export function createHandsOn(body, gltf = null) {
    const arms = armsOf(body.root), of = {}; for (const s of SIDES) if (arms[s]) of[s] = { grip: createGrip(arms[s]), follow: createFollower(body.root, s, arms[s], gltf), at: null, palm: Q(), dirs: null, from: null, to: null, k: 1 };
    return {
        get arms() { return Object.keys(of).length; }, of,
        /** told: what hearHands gave, or null for hands that are the clip's own. over: seconds from one word to the next, for words that come now and then; 0 for those that come at every frame. */
        step(dt, told, over = 0) {
            let busy = false; TURN.setFromAxisAngle(UP, body.head); const near = 1 - Math.exp(-14 * dt), size = body.tall / 1.75;
            for (const s of SIDES) { const o = of[s], h = told && told[s]; if (!o) continue;
                if (h) { if (!o.at || !(o.grip.much > 0)) { o.at = h.at.clone(); o.palm.copy(h.palm); o.dirs = h.dirs.map((v) => v.clone()); o.to = h; o.k = 1; }
                    else if (over) { if (o.to !== h) { o.from = { at: o.at.clone(), palm: o.palm.clone(), dirs: o.dirs.map((v) => v.clone()) }; o.to = h; o.k = 0; } if (o.k < 1) { o.k = Math.min(1, o.k + dt / over); o.at.lerpVectors(o.from.at, h.at, o.k); o.palm.slerpQuaternions(o.from.palm, h.palm, o.k); o.dirs.forEach((v, i) => v.lerpVectors(o.from.dirs[i], h.dirs[i], o.k).normalize()); } }
                    else { o.at.lerp(h.at, near); o.palm.slerp(h.palm, near); o.dirs.forEach((v, i) => v.lerp(h.dirs[i], near).normalize()); } }
                if (!o.at) continue; FAR.copy(o.at).multiplyScalar(size).applyQuaternion(TURN).add(body.pivot.position); BEND.set(s === "r" ? -0.5 : 0.5, -1, -0.35).applyQuaternion(TURN);   // facing +z, a body's right is toward -x; an elbow hangs, a little out and back
                PALM.copy(TURN).multiply(o.palm); const much = o.grip.step(dt, h ? 1 : 0, FAR, BEND, o.follow ? o.follow.turned(PALM) : null, 0.6); if (o.follow) o.follow.step(dt, !!h, PALM, o.dirs); if (much > 0) busy = true; else if (!h) o.at = null; }
            return busy;
        },
        /** Where the middle of a hand is in the world, or null when it has none told. */
        palmAt(s, out = V()) { const o = of[s]; return o && o.at && o.grip.much > 0.6 ? o.grip.arm.hand.getWorldPosition(out).add(S.set(0.075, 0, 0).applyQuaternion(PALM.copy(TURN.setFromAxisAngle(UP, body.head)).multiply(o.palm))) : null; },
    };
}

/** The hands of friends who wear a headset, on their avatars. people: what ui/townFriends.mjs keeps of each, with the body the page made for them. */
export function createFriendHands() {
    const all = new WeakMap(); return {
        of: (body) => { const h = all.get(body); return h && h.told ? h.hands : null; },
        step(dt, people) { for (const p of people) { const b = p.body, text = p.hands || ""; let h = all.get(b); if (!h) { if (!text) continue; all.set(b, h = { hands: createHandsOn(b, b.gltf), text: "", told: null }); } if (h.text !== text) { h.text = text; const t = hearHands(text); h.told = t.l || t.r ? t : null; } h.hands.step(dt, h.told, 0.23); } },   // a word comes every fifth of a second, and what lies between two is drawn between them
    };
}

// ---- the pair you see yourself
/** One hand cut from the rigged person's skin: the triangles that belong to it, on bones of their own. */
export function cutHand(scene, side) {
    const NAMES = ["hand", ...DIGITS.flatMap((d) => [1, 2, 3].map((n) => `${d}_0${n}`))].map((n) => `${n}_${side}`), found = []; let from = null;
    scene.traverse((o) => { if (!o.isSkinnedMesh) return; const at = NAMES.map((n) => o.skeleton.bones.findIndex((b) => b.name === n)); if (at.some((i) => i < 0)) return; from ||= { bones: at.map((i) => o.skeleton.bones[i]), inverses: at.map((i) => o.skeleton.boneInverses[i].clone().multiply(o.bindMatrix)) };
        const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index, mine = new Map(at.map((i, k) => [i, k])), n = g.attributes.position.count, belongs = new Float32Array(n); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (mine.has(si.getComponent(i, k))) belongs[i] += sw.getComponent(i, k);
        const tri = [], put9 = new Map(), T = idx ? idx.count : n, at9 = (i) => (idx ? idx.getX(i) : i); for (let i = 0; i < T; i += 3) { const v = [at9(i), at9(i + 1), at9(i + 2)]; if (v.every((q) => belongs[q] > 0.5)) for (const q of v) { if (!put9.has(q)) put9.set(q, put9.size); tri.push(put9.get(q)); } } if (!tri.length) return;
        const geo = new THREE.BufferGeometry(), keep = [...put9.keys()]; for (const [name, a] of Object.entries(g.attributes)) { if (/^skin/.test(name)) continue; const out = new Float32Array(keep.length * a.itemSize); keep.forEach((q, i) => { for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(q, c); }); geo.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize)); }
        const J = new Uint16Array(4 * keep.length), W = new Float32Array(4 * keep.length); keep.forEach((q, i) => { for (let k = 0; k < 4; k++) { const b = mine.get(si.getComponent(q, k)); J[4 * i + k] = b === undefined ? 0 : b; W[4 * i + k] = sw.getComponent(q, k); } }); geo.setAttribute("skinIndex", new THREE.BufferAttribute(J, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(W, 4)); geo.setIndex(tri); found.push({ geo, material: o.material }); });
    return from && found.length ? { ...from, parts: found } : null;
}
const CUFF = Q().setFromAxisAngle(V(0, 0, 1), -Math.PI / 2);   // along the hand, and flat as the palm is
/** Two hands in the world. gltf: the rigged person (vendor/emotes/pack/Emotes.glb), as GLTFLoader gives it. */
export function createOwnHands(scene, gltf, { tint = null } = {}) {
    const made = {}; for (const side of SIDES) {
        const cut = cutHand(gltf.scene, side), solver = cut && solverOf(gltf, side); if (!cut || !solver) continue; const bones = cut.bones.map((b) => { const o = new THREE.Bone(); o.name = b.name; return o; }); cut.bones.forEach((b, i) => { const p = cut.bones.indexOf(b.parent); if (i && p >= 0) bones[p].add(bones[i]); });
        const rest = cut.inverses.map((m) => m.clone().invert()), P = (n) => placeOf(rest[cut.bones.findIndex((b) => b.name === `${n}_${side}`)]), palm0 = palmFrame(P("middle_01").lerp(P("ring_01"), 0.5).sub(P("hand")), P("index_01").sub(P("pinky_01"))), size = P("middle_01").distanceTo(P("hand")), back = palm0.clone().invert().multiply(turnOf(rest[0]));
        const group = new THREE.Group(), skeleton = new THREE.Skeleton(bones, cut.inverses); group.add(bones[0]); for (const { geo, material } of cut.parts) { const m = new THREE.SkinnedMesh(geo, material.clone()); if (tint) m.material.color.multiply(new THREE.Color(tint)); m.bind(skeleton, new THREE.Matrix4()); m.castShadow = true; m.frustumCulled = false; group.add(m); }
        // the open end at the wrist is covered by a cuff
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.42, 24, 1).translate(0, -0.26, 0).scale(1, 1, 0.8), new THREE.MeshStandardMaterial({ color: 0x2b3648, roughness: 0.8 })); cuff.castShadow = true; group.add(cuff); group.visible = false; scene.add(group);
        made[side] = { side, group, bones, solver, size, back, cuff, joint: solver.joints.map((n) => bones.find((b) => b.name === n)) };
    }
    const inv = new THREE.Matrix4(), v = V(); return {
        hands: made, get ready() { return !!(made.l && made.r); },
        /** h: what readHand gave, or null when that hand is not seen. */
        pose(side, h) {
            const o = made[side]; if (!o) return; o.group.visible = !!h; if (!h) return; const hand = o.bones[0], k = h.size / o.size; hand.position.copy(h.at); hand.quaternion.copy(h.palm).multiply(o.back); hand.scale.setScalar(k); hand.updateMatrixWorld(true);
            const q = o.solver.solve(h.dirs, { hinge: false, fit: false }); DIGITS.forEach((d, n) => { for (let i = 0; i < 3; i++) { const b = o.joint[3 * n + i]; b.quaternion.copy(q[3 * n + i]); b.position.copy(v.copy(h.p[CHAIN[d][i]]).applyMatrix4(inv.copy(b.parent.matrixWorld).invert())); b.updateMatrixWorld(true); } });
            o.cuff.position.copy(h.at); o.cuff.quaternion.copy(h.palm).multiply(CUFF); o.cuff.scale.setScalar(h.size);
        },
        hide() { for (const s of SIDES) if (made[s]) made[s].group.visible = false; }, leave() { for (const s of SIDES) if (made[s]) scene.remove(made[s].group); },
    };
}
