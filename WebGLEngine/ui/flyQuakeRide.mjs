// WebGLEngine/ui/flyQuakeRide.mjs -- 2026-12-29 -- RIDING WITH THE FLY IN QUAKE, IN A HEADSET: behind it, or out through its eyes, in the game itself. Keith: "2 through 6" (4: ride along in Quake). The ride is that of the voxel world (ui/flyRideDeck.mjs).
//   createQuakeRide({ fly, game }) -> { check(), enter(how), exit(), press(kind, from), trip, on, error, said }
//     game: { gl, step(): one frame of the game without the page's own picture, eye(viewport, high, projection, o, f, u): the game drawn from there, reach(a, b): how a dot gets from a to b, dryTo(a, b): how much of that is on one side of the water, light(o): 0 to 255, clock(on): whether the game's own timer drives it }
// CAN IT KEEP UP? Measured first, on six levels of LibreQuake: an eye's picture is 90 to 400 drawings with 4,000 to 17,000 corners and takes the page 0.3 to 0.7 ms (the voxel world: some 600,000). What takes long is the fly's own five views, which the page
// must read back from the graphics card: in a ride they are drawn one a picture, not five in one (look() in ui/flyQuake.js). NOT TRIED WITH A REAL HEADSET, only with a pretended one.
// A block of 32 of Quake's units is a metre of yours, so the men in there are as tall as men. The headset's near and far are set to Quake's own, or the fly, which is drawn by ui/flyBody.mjs, would not go behind its walls.
// Gate: tools/ship/flyQuakeRide-selfcheck.mjs.
"use strict";
import { XRSessionManager, cameraForView, describeSupport } from "../engine/xrSession.mjs"; import { XRInputTracker } from "../engine/xrInput.mjs"; import { createRideDeck } from "./flyRideDeck.mjs"; import { aliveOf, bodyFor } from "./flyBody.mjs"; import { lightOf, flashAt, howOf } from "./flyViews.mjs";
export const U = 32, toWorld = (p) => [p[0] / U, p[2] / U, -p[1] / U], toGame = (p) => [p[0] * U, -p[2] * U, p[1] * U], turnOut = (v) => [v[0], v[2], -v[1]], turnIn = (v) => [v[0], -v[2], v[1]];
const NEAR = 4 / U, FAR = 65536 / U, HANDS = 11;
/** The three axes of a head or an eye, from its quaternion. */
export const ahead = ({ x, y, z, w }) => [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))], over = ({ x, y, z, w }) => [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
export function createQuakeRide({ fly, game }) {
    const { gl } = game, less = (a, b) => a.map((v, i) => v - b[i]), input = new XRInputTracker(); let body = null, shape = null, light = [0.6, 0.6, 0.6], fired = 0, error = "", said = "", eyes = new Map(), done = () => {}, flat = null;
    const deck = createRideDeck(gl, { leave: () => (flat ? shut() : xr.exit()), call: (m) => fly.call(m.o, m.n),
        meets(from, way) { const a = from ? toGame(from) : fly.placed(); if (!a) return null; const m = game.reach(a, a.map((v, i) => v + toGame(way)[i])); return m.startsolid ? "inside" : m.fraction < 1 ? { o: m.endpos.map((v, i) => v + HANDS * m.normal[i]), n: m.normal, spot: toWorld(m.endpos), dot: toWorld(m.endpos.map((v, i) => v + 2 * m.normal[i])) } : null; } });
    const xr = new XRSessionManager({
        async requestSession(mode, init) { if (gl.makeXRCompatible) await gl.makeXRCompatible(); const s = await navigator.xr.requestSession(mode, init); s.updateRenderState({ baseLayer: new XRWebGLLayer(s, gl), depthNear: NEAR, depthFar: FAR }); return s; },
        onStateChange(state) { if (state === "idle" && deck.trip) { said = deck.end(); fly.rides = false; game.clock(true); done(); } },
    });
    const hands = (frame) => [...(xr.session.inputSources || [])].map((s) => { const q = s.targetRaySpace && frame.getPose(s.targetRaySpace, xr.refSpace); return q && { from: s, position: q.transform.position, orientation: q.transform.orientation }; }).filter(Boolean);
    function loop(t, frame) {
        if (!xr.session) return; xr.session.requestAnimationFrame(loop); try { game.step(); } catch (e) { error = String((e && e.message) || e); }
        const layer = xr.session.renderState.baseLayer, pose = frame.getViewerPose(xr.refSpace), views = pose ? xr.viewsFor(frame, layer) : []; for (const e of input.update(xr.session.inputSources || [], (s) => (s.targetRaySpace ? frame.getPose(s.targetRaySpace, xr.refSpace) : null))) if (e.type === "squeeze") deck.press("squeeze"); if (!views.length) return;
        try { draw(hands(frame), layer, pose, views, xr.session.frameRate); } catch (e) { error = String((e && e.message) || e); } finally { gl.bindFramebuffer(gl.FRAMEBUFFER, null); game.after(); }
    }
    /** The same on a phone's or a computer's own screen: a head that is turned by dragging, and a hand where it is tapped. */
    const away = (kind, f) => game.gl.canvas.addEventListener(kind, f), shut = () => { if (!flat) return; const F9 = flat; flat = null; for (const [k, f] of Object.entries(F9.on)) gl.canvas.removeEventListener(k, f); cancelAnimationFrame(F9.next); said = deck.end(); fly.rides = false; game.clock(true); done(); };
    function screen(t) {
        const F9 = flat; if (!F9) return; F9.next = requestAnimationFrame(screen); try { game.step(); } catch (e) { error = String((e && e.message) || e); } const c = gl.canvas, W = c.width, H = c.height, wide = W / H, tan = Math.tan(Math.PI * (wide < 1 ? 80 : 62) / 360), { x, y, z, w } = F9.head(), q = { x, y, z, w }, eye = { x: 0, y: 1.6, z: 0 };
        const P = new Float32Array([1 / (tan * wide), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (FAR + NEAR) / (NEAR - FAR), -1, 0, 0, 2 * FAR * NEAR / (NEAR - FAR), 0]), f = ahead(q), u = over(q), r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], at = [eye.x, eye.y, eye.z], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], B = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, at), -dot(u, at), dot(f, at), 1];
        const view = { eye: "none", projectionMatrix: P, transform: { position: eye, orientation: q, inverse: { matrix: new Float32Array(B) } } }, layer = { framebuffer: null, framebufferWidth: W, framebufferHeight: H, getViewport: () => ({ x: 0, y: 0, width: W, height: H }) }, hit = F9.tap; F9.tap = null; let hand = [];
        if (hit) { const nx = (2 * hit[0] - 1) * tan * wide, ny = (1 - 2 * hit[1]) * tan, d = f.map((v, i) => v + nx * r[i] + ny * u[i]), l = Math.hypot(...d), [a, b, c9] = d.map((v) => v / l), n = Math.hypot(b, a, 1 - c9) || 1; hand = [{ from: "tap", position: eye, orientation: { x: b / n, y: -a / n, z: 0, w: (1 - c9) / n } }]; }
        try { draw(hand, layer, { transform: view.transform, views: [view] }, [{ camera: cameraForView(view), viewport: [0, 0, W, H], eye: "none", projection: P }], 60); if (hit) deck.press("select", "tap"); } catch (e) { error = String((e && e.message) || e); } finally { gl.bindFramebuffer(gl.FRAMEBUFFER, null); game.after(); }
    }
    function draw(hands, layer, pose, views, hz) {
        const s = fly.stance9(); if (!s) { gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return; }   // between two levels
        const n = s.dead ? [0, 0, 1] : s.u, T = turnOut(n), F = turnOut(s.f), mid = toWorld(s.at.map((v, i) => v + 12 * n[i])), at = { at: toWorld(s.at), f: F, u: turnOut(s.u) }, clock = performance.now() / 1000, how = { ...howOf(fly), dead: !!s.dead, pitch: 0.35 }, turn = pose.views; eyes = new Map(turn.map((v) => [v.eye || "none", v.transform.orientation]));
        const g = game.light(s.at.map((v, i) => v + 16 * n[i])), to = lightOf([g, g, g]); light = light.map((x, i) => x + (to[i] - x) * 0.08); fired = how.fires ? fired || clock : 0; if (shape && !body) { body = bodyFor(gl, shape, 1 / U); shape = null; } const rows = body && body.alive.rows(how, clock), up = [0.42, 0.80, 0.42];
        deck.picture({ views, layer, head: pose.transform, stick: input.moveVector("right").x, hz: Math.round(hz || 0), hands, fly: { mid, eye: toWorld(s.eye), f: F, u: T }, clear: (a, b) => { const r = game.reach(toGame(a), toGame(b)); return r.startsolid ? 0 : Math.min(r.fraction, game.dryTo(toGame(a), toGame(b))); /* the seat stays on the fly's side of the water */ }, going: !!fly.goal, wings: !!fly.aloft, line: s.dead ? "It is dead. It begins again in a moment." : fly.lame ? "Its wings are hurt: it can only walk." : fly.aloft ? "It flies." : fly.firing ? "It shoots." : fly.walking ? "It walks." : "It stands and looks.", health: fly.health9(), sparse: false, back: [0, 0, 0],
            land(cam, v, level, e) { const q = eyes.get(e.eye), o = deck.trip.place([0, 0, 0]), way = (d) => turnIn(less(deck.trip.place(d), o)); game.eye(v, e.projection, toGame([cam.position.x, cam.position.y, cam.position.z]), way(ahead(q)), way(over(q))); },
            body(cam, had) { if (body && rows) body.draw(cam.viewProj, [cam.position.x, cam.position.y, cam.position.z], at, rows, { light, had, sun: up, coarse: true, flash: !!fired && flashAt(clock - fired) }); } });
    }
    return {
        get trip() { return deck.trip; }, get deck() { return deck; }, get on() { return !!flat || xr.isActive(); }, get error() { return error; }, get said() { return said; }, get session() { return xr.session; }, check: () => describeSupport(), exit: () => (flat ? shut() : xr.exit()), /** Where the head looks on the page's own screen: { yaw, pitch }. */ get look() { return flat && flat.at; }, press: deck.press, /** Told when a ride is over. */ set over(f) { done = f; },
        /** On the page's own screen: drag to look round, tap the ground to call it. */
        watch(how) {
            if (deck.trip) return false; deck.start({ back: 3.6, ...how }); error = ""; if (!shape && !body) aliveOf().then((x) => { shape = x; }, (e) => { error = "Its body did not come: " + e.message; });
            const at = { yaw: 0, pitch: -0.12 }, F9 = { at, tap: null, next: 0, head() { const a = at.yaw / 2, b = at.pitch / 2; return { x: Math.cos(a) * Math.sin(b), y: Math.sin(a) * Math.cos(b), z: -Math.sin(a) * Math.sin(b), w: Math.cos(a) * Math.cos(b) }; } }; let held = null; const box = () => gl.canvas.getBoundingClientRect();
            F9.on = { pointerdown(e) { held = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; try { gl.canvas.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }, pointermove(e) { if (!held || held.id !== e.pointerId) return; const k = 2.2 / Math.max(300, box().width, box().height), dx = e.clientX - held.x, dy = e.clientY - held.y; held.far += Math.hypot(dx, dy); held.x = e.clientX; held.y = e.clientY; at.yaw += k * dx; at.pitch = Math.max(-1.4, Math.min(1.4, at.pitch + k * dy)); }, pointerup(e) { if (held && held.id === e.pointerId && held.far < 8) { const b = box(); F9.tap = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; } held = null; }, pointercancel() { held = null; } };
            gl.canvas.style.touchAction = "none"; for (const [k, f] of Object.entries(F9.on)) away(k, f); flat = F9; fly.rides = true; game.clock(false); F9.next = requestAnimationFrame(screen); return true;
        },
        async enter(how) {
            if (deck.trip) return { ok: false, reason: "it rides already" }; deck.start({ back: 3.6, ...how }); error = ""; if (!shape && !body) aliveOf().then((x) => { shape = x; }, (e) => { error = "Its body did not come: " + e.message; });
            const r = await xr.enter(); if (!r.ok) { deck.end(); return r; } fly.rides = true; game.clock(false); input.reset(); const s = xr.session; s.addEventListener("select", (e) => deck.press("select", e.inputSource)); try { xr.refSpace.addEventListener("reset", () => deck.trip && deck.trip.again()); } catch (e) {}
            try { if (s.updateTargetFrameRate) await s.updateTargetFrameRate(72); } catch (e) {} if (xr.session) xr.session.requestAnimationFrame(loop); return r;
        },
    };
}
