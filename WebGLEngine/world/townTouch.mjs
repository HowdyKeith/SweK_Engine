// WebGLEngine/world/townTouch.mjs -- 2026-12-24 -- WHAT HANDS DO IN AVATAR TOWN: press a switch, throw yourself a few steps ahead, and meet somebody else's palm.
//
// Used by ui/townHeadset.mjs with the hands that world/townHands.mjs reads. Nothing here knows of a headset: a fingertip is a point, a pinch is a point and a direction.
//   createFinger  a fingertip on the desk's knobs and the wall's switches (world/townControls.mjs). It presses what it comes down on from the front. A hand that was inside a switch already, that
//                 comes through the wall from behind, or that the headset lost and found again somewhere else, presses nothing: these can be the owner's real lamps.
//   throwTo       where you would land: the path of something thrown the way you point, until it meets the ground, or a wall
//   createFive    Ada or Bo raises a palm to yours when you hold one up to them, and feels it when they meet
// Gate: tools/ship/townHands-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import { palmFrame } from "../render/armPose.mjs";
import { createHandsOn, handShape, shapeOf } from "./townHands.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Metres: how far a finger lifts before it has let go; how far past a control's edge it may slide and still hold it; how far in one frame is not a movement but a hand found again. */
export const OFF = 0.015, EDGE = 0.06, JUMP = 0.25;

/** desks: [{ controls(), press(caster), drag(caster), drop() }], as ui/townLab.mjs and ui/townHome.mjs are. A control says in `touch` { x, z, top, rest } how far it goes from its middle, how high over its own plane a finger meets it, and where the finger rests once it is down. */
export function createFinger() {
    const caster = new THREE.Raycaster(), inv = new THREE.Matrix4(), a = V(), b = V(), last = V(), lift = V(); let seen = false, on = null, desk = null, off = 0;
    const cast = (c, x, z) => { c.group.updateWorldMatrix(true, true); caster.ray.origin.set(x, 0.3, z).applyMatrix4(c.group.matrixWorld); caster.ray.direction.set(0, -1, 0).transformDirection(c.group.matrixWorld); caster.far = 0.6; return caster; }, into = (c, p, out) => { c.group.updateWorldMatrix(true, false); return out.copy(p).applyMatrix4(inv.copy(c.group.matrixWorld).invert()); };
    return {
        get on() { return on; },
        /** tip: where the fingertip is in the world, or null when the hand is not seen. sink: how far in the world to lift the drawn hand so that it rests on what it presses. spot: the place under a finger that is about to touch. */
        step(tip, desks) {
            const out = { on: null, pressed: false, left: false, sink: null, spot: null, gap: 1 }, drop = () => { desk.drop(); on = desk = null; out.left = true; };
            if (!tip || (seen && tip.distanceTo(last) > JUMP)) { if (on) drop(); seen = !!tip; if (tip) last.copy(tip); return out; }
            if (on) { into(on, tip, b); const t = on.touch; if (!on.group.parent || b.y > off || Math.abs(b.x) > t.x + EDGE || Math.abs(b.z) > t.z + EDGE) drop(); else desk.drag(cast(on, b.x, b.z)); }
            if (!on && !out.left) for (const d of desks) for (const c of d.controls()) { if (on || !c.group.visible || !c.touch) continue; into(c, tip, b); const t = c.touch; if (b.y > t.top + 0.12 || Math.abs(b.x) > t.x + 0.02 || Math.abs(b.z) > t.z + 0.02) continue;
                if (b.y > t.top) { if (b.y - t.top < out.gap) { out.gap = b.y - t.top; out.spot = { at: V(b.x, t.top + 0.004, b.z).applyMatrix4(c.group.matrixWorld), up: V(0, 1, 0).transformDirection(c.group.matrixWorld) }; } continue; }
                if (!seen) continue; into(c, last, a); if (a.y <= t.top) continue; const k = (a.y - t.top) / (a.y - b.y), x = a.x + k * (b.x - a.x), z = a.z + k * (b.z - a.z); if (Math.abs(x) > t.x || Math.abs(z) > t.z) continue;   // it came in over the edge, not from the front
                if (d.press(cast(c, x, z))) { on = c; desk = d; off = t.top + OFF; out.pressed = true; } }   // off stays as high as it was met: a cover that has just gone up must be left before the switch under it can be pressed
            if (on) { into(on, tip, b); const deep = on.touch.rest - b.y; if (deep > 0) out.sink = lift.set(0, 1, 0).transformDirection(on.group.matrixWorld).multiplyScalar(deep); }
            out.on = on; last.copy(tip); seen = true; return out;
        },
        /** Lets go of everything, as when the headset comes off. */
        drop() { if (on) desk.drop(); on = desk = null; seen = false; },
    };
}

/** What a hand's own ray lands on, no farther than `far`: { desk, caster } or null. For what is out of reach: point at it and pinch. */
export function pointAt(caster, from, dir, desks, far = 7) { caster.ray.origin.copy(from); caster.ray.direction.copy(dir); caster.far = far; return desks.find((d) => d.over(caster)) || null; }

/**
 * Where something thrown from `from` along `dir` comes down: { path, at: { x, y, z } or null, ok }. ground(x, z) is how high the ground is, solid(x, z) whether a house or a wall stands there, and
 * free(x, z) whether a person could. It is over walls that it passes, not through them: `over` is as high as it must be to clear one.
 */
export function throwTo(from, dir, { ground, solid, free, speed = 8.5, over = 3.2 }) {
    const path = [], p = from.clone(), v = dir.clone().normalize().multiplyScalar(speed), T = 1 / 45; for (let i = 0; i < 130; i++) { v.y -= 4.9 * T; p.addScaledVector(v, T); v.y -= 4.9 * T; const g = ground(p.x, p.z); if (p.y <= g) { p.y = g; path.push(p.clone()); return { path, at: { x: p.x, y: g, z: p.z }, ok: !!free(p.x, p.z) }; } path.push(p.clone()); if (p.y < g + over && solid(p.x, p.z)) return { path, at: null, ok: false }; } return { path, at: null, ok: false };
}
/** How a hand is rolled about the way it points, in radians: 0 with the index finger's side up, more as it turns like a key to the right. */
export function rollOf(h, dir) { const u = V(0, 1, 0).addScaledVector(dir, -dir.y); if (u.lengthSq() < 1e-4) return null; u.normalize(); const w = V().crossVectors(dir, u), y = V(0, 1, 0).applyQuaternion(h.palm); return Math.atan2(y.dot(w), y.dot(u)); }
/** How far that turns you: nothing for the first twelve degrees, then three for each, as far as right round. To the right is less, as headings go here. */
export function turnBy(roll0, roll) { if (roll0 === null || roll === null) return 0; const d = wrapped(roll - roll0), free = (12 * Math.PI) / 180; return Math.abs(d) < free ? 0 : -Math.sign(d) * Math.min(Math.PI, 3 * (Math.abs(d) - free)); }

const OPEN = Object.fromEntries(["l", "r"].map((s) => [s, shapeOf(s, handShape(s, { bend: { index: [4, 6, 4], middle: [2, 6, 4], ring: [4, 7, 5], pinky: [6, 8, 6], thumb: [4, 4, 2] } }))]));
/** Metres: how near a raised palm must be for them to raise theirs, and how near the two come to meet. */
export const NEAR = 1.35, MEET = 0.1;
/** `body` meets a palm that is held up to it. */
export function createFive(body, gltf = null) {
    const hands = createHandsOn(body, gltf), at = V(), d = V(), M = V(), P = V(), back = new THREE.Quaternion(); let side = "", out = 0, ready = false, rest = 0, told = null;
    /** Whether hand h asks for one: open, its fingers up, held up, its palm toward this body. The second time it is asked less strictly, so that it does not flicker. */
    const asks = (h, held) => { d.set(body.x - h.middle.x, 0, body.z - h.middle.z); const far = d.length(); return h.open && h.fingers.y > (held ? 0.2 : 0.5) && h.middle.y - body.pivot.position.y > 0.9 && far < (held ? NEAR + 0.3 : NEAR) && h.faces.dot(d.divideScalar(far || 1)) > (held ? 0.1 : 0.45); };
    return {
        hands, get side() { return side; }, get up() { return !!side && hands.of[side].grip.much > 0.85; },
        /** mine: the hands held up in the world (world/townHands.mjs shapeOf), or []. Returns the one that has just met this body's palm, or null. */
        step(dt, mine) {
            rest = Math.max(0, rest - dt); let h = side ? mine.find((q) => q && q.side === side && asks(q, true)) : null; if (!h && rest <= 0) { h = mine.find((q) => q && hands.of[q.side] && asks(q, false)) || null; if (h) { side = h.side; out = 0; ready = false; } } let met = null;   // right to right, as people do
            if (h && rest <= 0) {
                d.set(h.middle.x - body.x, 0, h.middle.z - body.z); const far = d.length() || 1; d.divideScalar(far); const reach = clamp(far - 0.2, 0.26, 0.47); out = out ? Math.max(out, Math.min(reach, out + 0.9 * dt)) : reach;   // it waits where it is while you come nearer, and follows a little when you draw back
                const k = body.tall / 1.75, frame = palmFrame(V(0, 1, 0).addScaledVector(d, 0.12), V().crossVectors(side === "r" ? d.clone().negate() : d, V(0, 1, 0))); M.set(body.x, clamp(h.middle.y, body.pivot.position.y + 1.05 * k, body.pivot.position.y + 1.62 * k), body.z).addScaledVector(d, out);
                P.copy(OPEN[side].middle).multiplyScalar(k).applyQuaternion(frame); back.setFromAxisAngle(V(0, 1, 0), -body.head); at.copy(M).sub(P).sub(body.pivot.position).applyQuaternion(back).divideScalar(k); told = { [side]: { side, at: at.clone(), palm: back.clone().multiply(frame), dirs: OPEN[side].dirs } };
            } else told = null;
            hands.step(dt, told); if (told && this.up) { const palm = hands.palmAt(side, P), far = palm ? palm.distanceTo(h.middle) : 1; if (far > MEET + 0.045) ready = true; else if (ready && far < MEET) { met = h; ready = false; rest = 1.2; } } if (!told && !hands.of[side || "r"]?.at) side = ""; return met;
        },
        /** Gives the arms back at once. */
        leave() { for (let i = 0; i < 4; i++) hands.step(1, null); side = ""; },
    };
}
