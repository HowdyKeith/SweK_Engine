// WebGLEngine/ui/voxelFlyHere.mjs -- 2026-12-29 -- THE FLY IN THE VOXEL WORLD, on the page: its body in the picture, a small panel with what it sees, and the button for a TV. Keith: "Let's do voxel world fly too."
//
// The fly's life and its eyes are world/voxelFly.mjs. Its body is the one of Avatar Town's pedestal (vendor/flybody), as few triangles as it has in Quake (ui/flyQuakeBody.mjs), about three blocks long, for a real one nobody would find.
// main.js calls draw() in every picture, after the creatures. While the page is out of sight there are no pictures, and the life goes on by a clock of its own, so a TV that shows its eyes (ui/flyOnTv.mjs) goes on too.
// "Come along" takes the camera behind it. Then you are no longer something it could see. window.voxelFly.start() lets one into whatever world is there; the menu's demo A FLY LIVES HERE begins with fresh land.
// 2026-12-29 -- the button over the picture goes from its eyes to the world as you see it from there, and to a camera on its back (ui/flyViews.mjs). For those two the engine draws the land once more, small, before its own picture (sight(), called by
// main.js): without the grass. While the page is out of sight nothing is drawn, so then its eyes are shown again.
// Gate: tools/ship/voxelFly-selfcheck.mjs.
"use strict";
import { FACE, U, createVoxelFly, solidOf, toFly, toWorld, turnOut } from "../world/voxelFly.mjs"; import { STROKES } from "./flyQuakeBody.mjs"; import { bodyFor, shapeOf } from "./flyBody.mjs"; import { createFlyViews } from "./flyViews.mjs"; import { createFlyView, WIDE, HIGH } from "./flyTv.mjs"; import { createFlyTv } from "./flyOnTv.mjs"; import { createSteadyClock } from "./steadyClock.mjs";
const BIG = 1.9 / U, FEET = 13 / U, YOU = 1.1 * U, WORDS = { flies: "It flies.", falls: "It lets itself drop." };

/** What a camera there sees, as the renderers ask for it: eye, f (ahead) and u (up) in the world's axes. fov: from top to bottom. Any way up, where buildViewProj knows only level ones. Pure. */
export function cameraAt(eye, f, u, aspect, fov = 1.3, near = 0.05, far = 1000) {
    const r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], d = (a) => a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2], y = 1 / Math.tan(fov / 2), x = y / aspect, a = (far + near) / (near - far), b = 2 * far * near / (near - far), m = new Float32Array(16);
    for (let i = 0; i < 3; i++) { m[4 * i] = x * r[i]; m[4 * i + 1] = y * u[i]; m[4 * i + 2] = -a * f[i]; m[4 * i + 3] = f[i]; } m[12] = -x * d(r); m[13] = -y * d(u); m[14] = a * d(f) + b; m[15] = -d(f);
    return { position: { x: eye[0], y: eye[1], z: eye[2] }, yaw: Math.atan2(f[0], -f[2]), pitch: Math.asin(Math.max(-1, Math.min(1, f[1]))), viewProj: m, getMatrix: () => m, getViewProjMatrix: () => m };
}
/** THE LAND IS DRAWN AS SLOPES over its blocks (world.groundAt), and it lives on the blocks: so near a step it would be half in the ground. This is where to draw it instead: the nearest place on the slope, and what is up there. feet, up: in the world's own
 * axes. ground(x, z): how high the slope is. real(x, y, z): whether the land's own block is still there, and nothing on it. null where it is not on the land: on what somebody built, or in a hole. Pure. */
export function onSlope(feet, up, ground, real) {
    let p = [...feet], n = up; for (let k = 0; k < 4; k++) { const g = ground(p[0], p[2]) , a = (ground(p[0] + 0.25, p[2]) - ground(p[0] - 0.25, p[2])) * 2, b = (ground(p[0], p[2] + 0.25) - ground(p[0], p[2] - 0.25)) * 2; if (![g, a, b].every(Number.isFinite)) return null; const l = Math.hypot(1, a, b); n = [-a / l, 1 / l, -b / l]; const d = (p[1] - g) / l; p = p.map((v, i) => v - n[i] * d); }
    return Math.hypot(...p.map((v, i) => v - feet[i])) < 1.6 && n[0] * up[0] + n[1] * up[1] + n[2] * up[2] > 0.05 && real(p[0], p[1], p[2]) ? { p, n } : null;
}
const el = (tag, more = {}, ...kids) => { const { css, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (css) e.style.cssText = css; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
/** gl, world, camera, renderer: the engine's. colour(id): a block's colour. others(): the creatures it could see, [{ x, y, z, r }] in blocks. paused(): whether the world stands still. */
export function createVoxelFlyHere({ gl, world, camera, renderer, colour, others = () => [], paused = () => false, random = Math.random, store = null }) {
    let fly = null, body = null, shape = null, error = "", along = false, last = 0, turn = 0, panel = null, note = null, comeB = null, flyTv = null, shown = "", clock = null, flap = 0, lean = null; const view = createFlyView({ faces: FACE }), strip = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), ink = strip.getContext("2d"), sheet = ink.createImageData(5 * FACE, FACE);
    const things = () => { const c = camera.position, out = others().map((t) => ({ at: toFly(t.x, t.y, t.z), r: (t.r || 1) * U })); if (!along) out.push({ at: toFly(c.x, c.y - 0.8, c.z), r: YOU /* your body, not your eyes */ }); return out; };
    const say = (t) => { if (t !== shown) { shown = t; note.textContent = t; } }, stance = () => { const u = fly.body().u[2]; return u > 0.7 ? "" : u < -0.7 ? " under a block" : " on a wall"; };
    function build() {
        const css = "background:#16263a;color:#e8f0fa;border:1px solid #4a6484;border-radius:6px;padding:6px 10px;font:14px system-ui,sans-serif;cursor:pointer"; note = el("p", { css: "margin:6px 0;min-height:1.3em" }); note.setAttribute("role", "status"); comeB = el("button", { type: "button", css, on: { click: () => come(!along) } }); const pic = stage; pic.style.cssText = "display:block;width:100%;border-radius:6px"; pic.setAttribute("role", "img"); pic.setAttribute("aria-label", "What the fly sees");
        flyTv = createFlyTv({ source: () => (fly ? stage : null), views, store }); flyTv.root.className = "voxelfly-tv"; const style = el("style", { textContent: `.voxelfly-tv button{${css};margin:0 6px 6px 0}.voxelfly-tv button:disabled{opacity:.6;cursor:default}.voxelfly-tv button:hover:not(:disabled){background:#223a57}` });
        panel = el("section", { css: "position:fixed;right:44px;bottom:44px;width:300px;max-width:calc(100vw - 88px);max-height:calc(100vh - 88px);overflow:auto;box-sizing:border-box;padding:10px 12px;background:rgba(10,20,32,.93);color:#e8f0fa;border:1px solid #38506c;border-radius:10px;font:14px/1.4 system-ui,sans-serif;z-index:9000" }, style, el("strong", { textContent: "A fly lives here" }), note, pic, el("div", { css: "display:flex;flex-wrap:wrap;gap:6px;margin:8px 0" }, comeB, el("button", { type: "button", css, textContent: "Send it away", on: { click: () => stop() } })), flyTv.root); panel.setAttribute("aria-label", "The fly"); for (const k of ["pointerdown", "mousedown", "wheel", "click", "keydown"]) panel.addEventListener(k, (e) => e.stopPropagation()); document.body.append(panel);
    }
    function come(yes) { along = !!yes; comeB.textContent = along ? "Stay here" : "Come along"; comeB.setAttribute("aria-pressed", String(along)); }
    /** One moment of it: by the picture, or by the clock when there are none. */
    function live(dt) {
        if (!fly || !(dt > 0)) return; fly.step(dt); const saw = fly.look(dt); if (saw) { sheet.data.set(fly.picture); ink.putImageData(sheet, 0, 0); if (saw !== "seen") view.say(saw.side === "left" || saw.side === "right" ? saw.side : "", "IT JUMPS"); view.draw(strip, strip); if (!views.plain || document.hidden || performance.now() - sawAt > 4000 /* a slow computer draws two a second */) board.drawImage(view.canvas, 0, 0, stage.width, stage.height); }
        const scared = fly.last && fly.clock - fly.last.t < 2.5; say(error || (scared ? `Something grew fast ${{ ahead: "before it", left: "on its left", right: "on its right", above: "above it", behind: "behind it" }[fly.last.side]}: it is off.` : WORDS[fly.state] || (fly.walks ? `It walks${stance()}.` : `It sits${stance()} and looks.`)));
        if (along) { const { o, f } = fly.pose(), p = toWorld(o), d = turnOut(f), flat = Math.hypot(d[0], d[2]) || 1, to = [p[0] - 7 * d[0] / flat, p[1] + 3.4, p[2] - 7 * d[2] / flat], k = 1 - Math.exp(-3 * dt), c = camera.position; c.x += (to[0] - c.x) * k; c.y += (to[1] - c.y) * k; c.z += (to[2] - c.z) * k; const g = world.groundAt ? world.groundAt(c.x, c.z) + 1.2 : -1e9; if (c.y < g) c.y = g; const w = [p[0] - c.x, p[1] - c.y, p[2] - c.z]; camera.yaw = Math.atan2(w[0], -w[2]); camera.pitch = Math.atan2(w[1], Math.hypot(w[0], w[2])); }
    }
    /** Where its body is drawn: on the slope while it sits on the land, and gently from one to the other. */
    function stand(dt) {
        const q = fly.pose(), f = turnOut(q.f), u = turnOut(q.u), feet = toWorld(q.o).map((v, i) => v - FEET * u[i]), on = fly.state === "sits" && world.groundAt && onSlope(feet, u, (x, z) => world.groundAt(x, z) + 1, (x, y, z) => { const X = Math.floor(x), Z = Math.floor(z), top = Math.round(world._heightAt ? world._heightAt(X, Z) : y - 1); return world.voxelAt(X, top, Z) !== 0 && world.voxelAt(X, top + 1, Z) === 0; }), to = on ? [...on.p.map((v, i) => v - feet[i]), ...on.n.map((v, i) => v - u[i])] : [0, 0, 0, 0, 0, 0], k = 1 - Math.exp(-7 * dt); lean = lean ? lean.map((v, i) => v + (to[i] - v) * k) : to;
        const n = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, U9 = n(u.map((v, i) => v + lean[3 + i])), d = f[0] * U9[0] + f[1] * U9[1] + f[2] * U9[2]; return { at: feet.map((v, i) => v + lean[i]), f: n(f.map((v, i) => v - d * U9[i])), u: U9, wings: q.wings };
    }
    const stage = Object.assign(document.createElement("canvas"), { width: WIDE, height: HIGH }), board = stage.getContext("2d"); let sawAt = -1e9, drawAt = 0; const views = createFlyViews({ changed: () => { sawAt = performance.now(); if (flyTv) flyTv.paint(); if (!views.plain) board.drawImage(view.canvas, 0, 0, stage.width, stage.height); } });
    let seat = null; const beat = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; if (!paused()) live(Math.min(dt, 0.25)); if (fly) seat = stand(Math.min(dt, 0.25)); };
    /** Lets one in, near the camera and in its sight. */
    function start() {
        if (fly) return true; const c = camera.position, mine = ++turn, x = c.x + 14 * Math.sin(camera.yaw), z = c.z - 14 * Math.cos(camera.yaw), top = world.groundAt ? world.groundAt(x, z) : c.y; if (!panel) build(); panel.hidden = false; fly = createVoxelFly({ solid: solidOf(world), colour, random, things, at: toFly(x, Math.min(world.chunkHeight + 6, top + 9), z) }); lean = seat = null; come(false); flyTv.show(true); last = performance.now();
        if (!shape) shapeOf().then((x) => { shape = x; }, (e) => { error = "Its body did not come: " + e.message; });
        clock = clock || createSteadyClock(); (async () => { while (fly && mine === turn) { await clock.pause(40); if (fly && mine === turn && performance.now() - last > 90) beat(); } })(); return true;
    }
    function stop() { turn++; fly = null; along = false; if (flyTv) { flyTv.stop(); flyTv.show(false); } if (panel) panel.hidden = true; }
    return { start, stop, come, get fly() { return fly; }, get on() { return !!fly; }, get along() { return along; }, get ready() { return !!body; }, get error() { return error; }, get panel() { return panel; }, get flyTv() { return flyTv; }, view, views, stage,
        /** Before the engine's own picture: the land from where the fly is, some twenty times a second, in a corner of the engine's canvas, and away with it. land(camera, viewport) draws it. */
        sight(land) {
            const now = performance.now(); if (!fly || !views.plain || now - drawAt < 45) return false; drawAt = now; const { o, f, u } = fly.pose(), F = turnOut(f), T = turnOut(u), eye = toWorld(o).map((v, i) => v + T[i] * 4 / U), big = gl.canvas, w = Math.min(960, big.width), h = Math.min(Math.round(w * stage.height / stage.width), big.height), fc = renderer.fogColor || [0.78, 0.65, 0.55];
            gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.scissor(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(fc[0], fc[1], fc[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            try { land(cameraAt(eye, F, T, w / h), [0, 0, w, h]); board.drawImage(big, 0, big.height - h, w, h, 0, 0, stage.width, stage.height); views.over(board, stage.width, stage.height, { flies: !!fly.pose().wings, walks: fly.walks && fly.state === "sits" }); sawAt = now; } finally { gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, big.width, big.height); } return true;
        },
        /** After the creatures, in every picture; twice in one, for a second view, is one moment. */
        draw() {
            if (!fly) return; if (performance.now() - last > 4) beat(); if (!fly || !shape) return; try { if (!body) body = bodyFor(gl, shape, BIG); } catch (e) { error = String(e.message || e); shape = null; return; } const q = seat || stand(0); flap = q.wings ? 1 + Math.floor(performance.now() / 18) % STROKES : 0; const c = camera.position; body.draw(camera.viewProj, [c.x, c.y, c.z], q, flap, renderer.fogColor || [0.78, 0.65, 0.55], [renderer.fogNear || 60, renderer.fogFar || 220]);
        } };
}
