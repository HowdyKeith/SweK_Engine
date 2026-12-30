// WebGLEngine/ui/townHeadset.mjs -- 2026-12-24 -- AVATAR TOWN IN A HEADSET, WITH YOUR OWN HANDS. Keith: "Can we implement meta quest 3 hands ? We do have the swek rigged fingers too."
//
// Enter VR, in the town's top bar, where the browser has WebXR (Meta Quest 3 and others). You stand in the town as large as life and your hands are the rigged person's, moved by yours
// (world/townHands.mjs). With them you
//   press      put a fingertip on the lab's knobs, or on the switches of the real lamps; what is out of reach is pointed at and pinched (world/townTouch.mjs)
//   go         pinch and hold: a ring shows where you will stand, and an arrow the way you will face, which turning your wrist turns; let go. Walking in your own room walks you too.
//   meet       hold up a palm to Ada or Bo, or to a friend's hand
//   talk       touch the ball on your left wrist: your friends hear you, and it is red until you touch it again. Beside Ada or Bo there is one on your right wrist: they listen (2026-12-30, ui/townVoice.mjs)
// Friends see your arms and fingers move: told() is 88 letters that go along with where you are (ui/townFriends.mjs). Controllers work as well: they get a pointing hand, the trigger is the pinch,
// the left stick walks and the right one turns.
// WHAT STAYS OUTSIDE: the boat, the doors and typing. A headset shows nothing of a page, so names, words and hints stand in the town (world/townHeadsetScene.mjs).
// NEEDS A SECURE LINK: a browser gives a headset only to https, or to the computer itself: SweK's tunnel link, or its own certificate (HTTPS=1, docs/https-and-webgpu.md).
// NOT TRIED WITH A HEADSET: there is none here. It was tried with a pretend Quest 3. Gate: tools/ship/townHeadset-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { JOINTS, SIDES, createOwnHands, handOnController, readHand, shapeOf, tellHands } from "../world/townHands.mjs";
import { MEET, createFinger, createFive, pointAt, rollOf, throwTo, turnBy } from "../world/townTouch.mjs";
import { createBeam, createDot, createHint, createSigns, createVeil, createWrist } from "../world/townHeadsetScene.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UP = V(0, 1, 0), wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Metres: how far you may lean over a wall or a desk before the town comes with you; below what height of your eyes you are sitting; where the eyes of somebody 1.75 m tall are. */
export const LEAN = 0.3, SITS = 1.25, EYES = 1.63;
export const HOW = "Pinch and hold: a ring shows where you will stand. Turn your wrist to choose which way you will face. Let go to go there.";
/** The way somebody looks, as the town counts it: 0 is +z, a quarter turn is +x. Straight up or down, the way the top of their head says. */
export function headingOf(turned) { const f = V(0, 0, -1).applyQuaternion(turned); if (Math.abs(f.y) > 0.9) { f.set(0, f.y > 0 ? -1 : 1, 0).applyQuaternion(turned); } return Math.atan2(f.x, f.z); }
/** Whether this browser belongs to a headset, for one that has been kept from saying so by a link that is not secure. */
export const isHeadset = (agent = navigator.userAgent) => /OculusBrowser|Quest|PicoBrowser|Vive|Wolvic/i.test(agent);

/**
 * The page (avatar-town.html) gives what the town is; everything a headset is, is here.
 *   me() a body; folk, Ada and Bo; friends() [{ body, hands }]; desks() things with knobs; walk(from, dx, dz) where you get to; ground(x, z); solid(x, z) a wall or a house; free(x, z) room to stand
 *   tick(dt) moves the town on; air(dt, eye, heading) does what depends on where you look from; look(heading) says which way you face; hint() a line for now; words() [{ key, name, text, x, y, z }]
 *   person() the rigged person as GLTFLoader gave it; bubble(body, text); why() a reason not to enter now, or ""; before() and after() round a visit; say(text) on the page; noise its sounds; wrists { l, r } what the balls on your wrists do: { there(), on(), press() }
 */
export function createTownHeadset({ renderer, scene, cam, button, data, xr = navigator.xr, ...town }) {
    const rig = new THREE.Group(), head = V(), turned = Q(), local = V(), localTurn = Q(), was = V(), ray = new THREE.Raycaster(), one = V(), step = V(); rig.name = "headset"; let session = null, busy = false, last = 0, n = 0, fresh = true, lift = 0, floor = 0, bad = 0, mine = null, signs, hint, beam, veil, dots, balls, fingers, fives, pinches, seen, rays, pads, sticks, told = "", since = 0, about = "";
    const paint = () => { button.textContent = session ? "Leave VR" : "Enter VR"; button.disabled = busy; button.setAttribute("aria-pressed", String(!!session)); data.vr = session ? "in" : button.hidden ? "none" : "ready"; };
    const heading = () => headingOf(turned), buzz = (side, much = 0.5, ms = 25) => { try { const a = pads[side] && pads[side].hapticActuators && pads[side].hapticActuators[0]; if (a) a.pulse(much, ms); } catch (e) {} };

    // ---- where you are
    const settle = () => { rig.updateMatrixWorld(true); head.copy(local).applyMatrix4(rig.matrixWorld); turned.copy(rig.quaternion).multiply(localTurn); };
    /** Puts the headset over (x, z). */ const stand = (x, z) => { settle(); rig.position.x += x - head.x; rig.position.z += z - head.z; settle(); };
    /** Turns the whole room about your head, so that you face `to`. */ const face = (to) => { const { x, z } = head; rig.rotation.y += to - heading(); settle(); stand(x, z); };
    function follow(pose, dt) {
        const p = pose.transform.position, o = pose.transform.orientation, me = town.me(); local.set(p.x, p.y, p.z); localTurn.set(o.x, o.y, o.z, o.w);
        if (fresh) { fresh = false; floor = town.ground(me.x, me.z); lift = p.y < SITS ? EYES - p.y : 0; rig.position.y = floor + lift; settle(); face(me.head); stand(me.x, me.z); was.copy(head); hint.say(lift > 0.05 ? "You are sitting, so the town has been let down to the height of somebody standing. " + HOW : HOW, 14, 7); }
        floor += (town.ground(me.x, me.z) - floor) * (1 - Math.exp(-10 * dt)); rig.position.y = floor + lift; settle(); if (Math.hypot(head.x - was.x, head.z - was.z) > 0.5) stand(was.x, was.z);   // the headset lost its place and found it again, or was told where the middle of the room is: that is no step
        const to = town.walk(me, head.x - me.x, head.z - me.z); me.x = to.x; me.z = to.z;
    }
    /** After the town has moved on: whoever leans too far takes it along, so that nobody walks through a wall. */
    function keepOut() { const me = town.me(), dx = head.x - me.x, dz = head.z - me.z, gap = Math.hypot(dx, dz); if (gap > LEAN) { rig.position.x -= dx * (1 - LEAN / gap); rig.position.z -= dz * (1 - LEAN / gap); settle(); } was.copy(head); me.want = heading(); town.look(heading()); }
    function goTo(x, z, to) { const me = town.me(); me.x = x; me.z = z; floor = town.ground(x, z); rig.position.y = floor + lift; settle(); face(to); stand(x, z); was.copy(head); veil.blink(); }
    /** The sticks of a pair of controllers: the left one walks the way you look, the right one turns you by thirty degrees. */
    function stick(dt) {
        const axes = (s) => { for (const src of session.inputSources) { const a = src.gamepad && !src.hand && src.handedness === (s === "l" ? "left" : "right") && src.gamepad.axes; if (a && a.length > 3) return [a[2], a[3]]; } return [0, 0]; }, [x, y] = axes("l"), [t] = axes("r"), far = Math.hypot(x, y); if (Math.abs(t) > 0.7 && !sticks) { sticks = 1; face(heading() - (Math.sign(t) * Math.PI) / 6); was.copy(head); } else if (Math.abs(t) < 0.4) sticks = 0;
        if (far > 0.18) { const me = town.me(), a = heading() + Math.atan2(-x, -y), v = 2.2 * Math.min(1, far) * dt, to = town.walk(me, Math.sin(a) * v, Math.cos(a) * v), dx = to.x - me.x, dz = to.z - me.z; me.x = to.x; me.z = to.z; rig.position.x += dx; rig.position.z += dz; settle(); was.copy(head); }
    }

    // ---- your hands
    const toWorld = (t) => ({ at: V(t.position.x, t.position.y, t.position.z).applyMatrix4(rig.matrixWorld), turned: rig.quaternion.clone().multiply(one4(t.orientation)) }), one4 = (o) => Q().set(o.x, o.y, o.z, o.w);
    function read(frame, space) {
        seen = { l: null, r: null }; rays = { l: null, r: null }; pads = { l: null, r: null };
        for (const src of session.inputSources) { const s = src.handedness === "left" ? "l" : src.handedness === "right" ? "r" : ""; if (!s) continue; const p = src.targetRaySpace && frame.getPose(src.targetRaySpace, space), r = p && toWorld(p.transform); if (r) rays[s] = { at: r.at, dir: V(0, 0, -1).applyQuaternion(r.turned), src }; if (src.gamepad) pads[s] = src.gamepad;
            if (src.hand) { const at = []; for (const j of JOINTS) { const sp = src.hand.get(j), q = sp && frame.getJointPose(sp, space); if (!q) break; at.push(V(q.transform.position.x, q.transform.position.y, q.transform.position.z).applyMatrix4(rig.matrixWorld)); } seen[s] = readHand(s, at) || seen[s]; }
            else if (r && !seen[s] && src.targetRayMode === "tracked-pointer") { const b = (src.gamepad && src.gamepad.buttons) || [], P = handOnController(s, r.at, r.turned, { trigger: b[0] ? b[0].value : 0, grip: b[1] ? b[1].value : 0 }); if (P) seen[s] = shapeOf(s, P); } }
    }
    const between = (h) => one.copy(h.p[4]).add(h.p[8]).multiplyScalar(0.5);   // where a pinch holds
    /** A pinch begins: on a knob, by hand or from afar; else you are choosing where to go. */
    function pinch(s) {
        const h = seen[s], r = rays[s]; if (!r || pinches[s] || fingers[s].on) return; const desks = town.desks(); if (h) for (const d of desks) for (const c of d.controls()) { if (!c.group.visible || !c.touch) continue; c.group.updateWorldMatrix(true, false); step.copy(between(h)).applyMatrix4(c.group.matrixWorld.clone().invert()); if (Math.abs(step.x) > c.touch.x + 0.02 || Math.abs(step.z) > c.touch.z + 0.02 || Math.abs(step.y - c.touch.top) > 0.07) continue; if (d.press(above(c, step))) { pinches[s] = { desk: d, on: c }; press(s); return; } }
        const d = pointAt(ray, r.at, r.dir, desks); if (d && d.press(ray)) { pinches[s] = { desk: d }; press(s); return; } pinches[s] = { go: true, roll: h ? rollOf(h, r.dir) : null };
    }
    const above = (c, p) => { ray.ray.origin.set(p.x, 0.3, p.z).applyMatrix4(c.group.matrixWorld); ray.ray.direction.set(0, -1, 0).transformDirection(c.group.matrixWorld); ray.far = 0.6; return ray; }, press = (s) => { town.noise.click(); buzz(s); data.vrPresses = String(+(data.vrPresses || 0) + 1); };
    const landing = (p, s) => { const r = rays[s], h = seen[s]; if (!r) return null; const t = throwTo(r.at, r.dir, town), to = heading() + (h ? turnBy(p.roll, rollOf(h, r.dir)) : 0); return { ...t, to }; };
    function unpinch(s) { const p = pinches[s]; pinches[s] = null; if (!p) return; if (p.desk) return p.desk.drop(); beam.hide(); const t = landing(p, s) || p.last; if (t && t.ok) { goTo(t.at.x, t.at.z, t.to); town.noise.click(); } }
    function work() {
        const desks = town.desks(); let aiming = false; for (const s of SIDES) {
            const h = seen[s], p = pinches[s], r = rays[s]; let lifted = null; dots[s].at(null);
            if (p && p.desk) { if (p.on && h) { step.copy(between(h)).applyMatrix4(p.on.group.matrixWorld.clone().invert()); p.desk.drag(above(p.on, step)); } else if (r && !p.on) { ray.ray.origin.copy(r.at); ray.ray.direction.copy(r.dir); p.desk.drag(ray); } }
            else if (p) { const t = landing(p, s); if (t) { p.last = t; aiming = true; beam.show(t.path, t.at, t.to, t.ok); } }
            const f = fingers[s].step(!p && h ? h.tip : null, p ? [] : desks); if (f.pressed) press(s); if (f.sink) lifted = f.sink; if (f.spot) dots[s].at(f.spot.at, f.spot.up, f.gap);
            else if (!p && !f.on && r && pointAt(ray, r.at, r.dir, desks)) { const c = desks.flatMap((d) => d.controls()).flatMap((q) => (q.group.visible ? ray.intersectObjects(q.hits, false) : [])).sort((a, b) => a.distance - b.distance)[0]; if (c) dots[s].at(c.point, one.copy(r.dir).negate(), c.distance / 14); }
            mine.pose(s, h && lifted ? { ...h, at: h.at.clone().add(lifted), p: h.p.map((v) => v.clone().add(lifted)) } : h);
        }
        if (!aiming) beam.hide();
    }
    /** The ball on each wrist, and the other hand's finger on it. */
    function wrists() { if (!town.wrists) return; for (const s of SIDES) { const w = town.wrists[s], h = seen[s], o = s === "l" ? "r" : "l"; balls[s].at(h && w.there() ? h.p[0] : null, w.on()); if (balls[s].press(!pinches[o] && seen[o] ? seen[o].tip : null)) { press(o); w.press(); } } }
    /** Ada and Bo raise a palm to yours; and a friend's hand, where their headset says that it is. */
    function meet(dt) {
        const up = SIDES.map((s) => (pinches[s] || fingers[s].on ? null : seen[s])).filter(Boolean); for (const [b, five] of fives) { const h = five.step(dt, up); if (!h) continue; clap(h.side); b.look("delighted", "cheer"); town.bubble(b, "High five!"); setTimeout(() => { if (b.bubble && b.bubble.lastChild && b.bubble.lastChild.textContent === "High five!") town.bubble(b, null); }, 2200); }
        for (const f of town.friends()) if (f.hands) for (const h of up) { if (!h.open || h.fingers.y < 0.3) continue; const near = SIDES.some((s) => { const p = f.hands.palmAt(s, one); return p && p.distanceTo(h.middle) < 1.7 * MEET; }); if (near && !f.body.clapped) { f.body.clapped = true; clap(h.side); setTimeout(() => { f.body.clapped = false; }, 1200); } }
    }
    const clap = (s) => { town.noise.clap(); buzz(s, 1, 60); data.vrFives = String(+(data.vrFives || 0) + 1); };

    // ---- a frame, and the way in and out
    function paintFrame(ms, frame) {
        const dt = Math.min(0.05, Math.max(0, (ms - last) / 1000)); last = ms; const space = renderer.xr.getReferenceSpace(), pose = frame && space && frame.getViewerPose(space); if (pose) follow(pose, dt); if (fresh) return;
        stick(dt); const me = town.me(); me.pivot.visible = false; town.tick(dt); me.pivot.visible = false; keepOut(); if (session === null) return; read(frame, space); work(); wrists(); meet(dt);
        told = tellHands([seen.l, seen.r], { x: me.x, y: head.y - EYES, z: me.z, head: me.head }); since += dt; if (since > 0.4) { since = 0; const t = town.hint(); if (t !== about && !hint.busy) { about = t; hint.say(t); } }
        signs.step(head, town.words()); hint.step(dt, head, heading()); veil.step(dt, head, town.solid(head.x, head.z) && head.y < floor + 3); town.air(dt, head, heading()); renderer.shadowMap.needsUpdate = n++ % 3 === 0;
        renderer.info.render.frame++; renderer.render(scene, cam);   // three.js moves a skeleton once for each number here, and has moved it for the next one already whenever it drew shadows: without this, everybody and your own hands would be a frame late, one frame in three
        data.vrFrames = String(n);
    }
    /** A picture that stops is worse in a headset than anywhere else: if the town cannot be drawn, the headset is given back. */
    function loop(ms, frame) { if (!frame || !session) return; try { paintFrame(ms, frame); bad = 0; } catch (e) { if (!bad++) console.error("[headset]", e); if (bad > 5 && session) { town.say("The town could not be drawn in the headset: " + ((e && e.message) || e)); session.end().catch(() => {}); } } }
    async function enter() {
        const no = town.why(); if (no) return town.say(no); if (session || busy) return; busy = true; paint(); town.noise.start(); let s = null; try {
            s = await xr.requestSession("immersive-vr", { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking", "layers"] }); town.before(); session = s; fresh = true; about = ""; bad = n = sticks = 0; last = performance.now(); mine ||= createOwnHands(scene, town.person());
            pinches = { l: null, r: null }; seen = { l: null, r: null }; rays = { l: null, r: null }; pads = { l: null, r: null }; fingers = { l: createFinger(), r: createFinger() }; fives = new Map(town.folk.map((b) => [b, createFive(b, b.gltf)])); signs = createSigns(scene); hint = createHint(scene); beam = createBeam(scene); veil = createVeil(scene); dots = { l: createDot(scene), r: createDot(scene) }; balls = { l: createWrist(scene), r: createWrist(scene) };
            s.addEventListener("selectstart", (e) => { const q = sideOf(e); if (q && !fresh) pinch(q); }); s.addEventListener("selectend", (e) => { const q = sideOf(e); if (q && !fresh) unpinch(q); });
            rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); scene.add(rig); rig.add(cam); cam.clearViewOffset(); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType("local-floor"); renderer.xr.addEventListener("sessionend", left); renderer.shadowMap.autoUpdate = false; renderer.setAnimationLoop(loop);   // the loop comes first: set later, it would run by the page's own clock as well
            await renderer.xr.setSession(s); renderer.xr.setFoveation(1); const rate = s.updateTargetFrameRate && s.supportedFrameRates && [...s.supportedFrameRates].filter((r) => r >= 72).sort((a, b) => a - b)[0]; if (rate) s.updateTargetFrameRate(rate).catch(() => {});   // the calmest rate it has: a town that keeps up at 72 is better than one that stumbles at 90
        } catch (e) { if (s) { try { await s.end(); } catch (x) {} left(); } town.say(e && e.name === "NotAllowedError" ? "The headset was not given to this page." : "The headset could not be used: " + ((e && e.message) || e)); } finally { busy = false; paint(); }
    }
    const sideOf = (e) => (e.inputSource.handedness === "left" ? "l" : e.inputSource.handedness === "right" ? "r" : "");
    function left() {
        if (!session) return; session = null; renderer.xr.removeEventListener("sessionend", left); renderer.setAnimationLoop(null); renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = true; for (const s of SIDES) { if (fingers) fingers[s].drop(); if (pinches[s] && pinches[s].desk) pinches[s].desk.drop(); } for (const f of fives ? fives.values() : []) f.leave(); for (const x of [signs, hint, beam, veil, ...Object.values(dots || {}), ...Object.values(balls || {})]) if (x) x.leave(); signs = hint = beam = veil = dots = balls = fingers = fives = null; pinches = { l: null, r: null }; if (mine) mine.hide(); told = "";
        const me = town.me(); me.pivot.visible = true; me.want = null; rig.remove(cam); scene.remove(rig); cam.position.copy(head); cam.quaternion.copy(turned); cam.scale.set(1, 1, 1); paint(); town.after();
    }
    button.onclick = () => { if (session) session.end().catch(() => {}); else if (!xr) town.say("A headset lets a page in only over a secure link. On the computer that runs SweK, open your tunnel on the front page, then open Avatar Town in the headset through that link."); else enter(); };
    button.hidden = !(!xr && !globalThis.isSecureContext && isHeadset()); paint(); if (xr && xr.isSessionSupported) { const look = () => xr.isSessionSupported("immersive-vr").then((ok) => { button.hidden = !ok; paint(); }).catch(() => {}); look(); if (xr.addEventListener) xr.addEventListener("devicechange", look); }
    return { get on() { return !!session; }, rig, enter, told: () => told, get head() { return head; }, get heading() { return heading(); }, get seen() { return seen; }, get mine() { return mine; }, get signs() { return signs; }, get hint() { return hint; }, get veil() { return veil; }, get beam() { return beam; }, get balls() { return balls; }, get fives() { return fives; }, get lift() { return lift; }, goTo };
}
