// WebGLEngine/ui/voxelFlyHere.mjs -- 2026-12-29 -- THE FLY IN THE VOXEL WORLD, on the page: its body in the picture, a small panel with what it sees, and the button for a TV. Keith: "Let's do voxel world fly too."
//
// The fly's life and its eyes are world/voxelFly.mjs. Its body is the one of Avatar Town's pedestal (vendor/flybody), as few triangles as it has in Quake (ui/flyQuakeBody.mjs), about three blocks long, for a real one nobody would find.
// main.js calls draw() in every picture, after the creatures. While the page is out of sight there are no pictures, and the life goes on by a clock of its own, so a TV that shows its eyes (ui/flyOnTv.mjs) goes on too.
// "Come along" takes the camera behind it. Then you are no longer something it could see. window.voxelFly.start() lets one into whatever world is there; the menu's demo A FLY LIVES HERE begins with fresh land.
// Gate: tools/ship/voxelFly-selfcheck.mjs.
"use strict";
import { FACE, U, createVoxelFly, solidOf, toFly, toWorld, turnOut } from "../world/voxelFly.mjs"; import { bodyOf, SHADES, STROKES } from "./flyQuakeBody.mjs"; import { createFlyView } from "./flyTv.mjs"; import { createFlyTv } from "./flyOnTv.mjs"; import { createSteadyClock } from "./steadyClock.mjs";
const BIG = 1.9 / U, FEET = 13 / U, YOU = 1.1 * U, WORDS = { flies: "It flies.", falls: "It lets itself drop." };
const VS = `#version 300 es
layout(location=0) in vec2 aUv; layout(location=1) in vec3 aPos; layout(location=2) in vec3 aNor; uniform mat4 uVP; uniform mat3 uTurn; uniform vec3 uAt; uniform float uBig; out vec2 vUv; out vec3 vNor; out vec3 vAt;
void main(){ vec3 p = uAt + uTurn * aPos * uBig; vUv = aUv; vNor = uTurn * aNor; vAt = p; gl_Position = uVP * vec4(p, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vNor; in vec3 vAt; uniform sampler2D uTint; uniform vec3 uEye; uniform vec3 uFog; uniform vec2 uFar; out vec4 o;
void main(){ vec3 n = normalize(vNor), c = pow(texture(uTint, vUv).rgb, vec3(1.0)), e = normalize(uEye - vAt); if (dot(n, e) < 0.0) n = -n; float sun = max(dot(n, normalize(vec3(0.45, 0.8, 0.4))), 0.0), rim = pow(max(dot(reflect(-e, n), normalize(vec3(0.45, 0.8, 0.4))), 0.0), 24.0);
  c = c * (0.55 + 0.75 * sun) + 0.22 * rim; o = vec4(mix(c, uFog, smoothstep(uFar.x, uFar.y, distance(uEye, vAt))), 1.0); }`;

/** THE LAND IS DRAWN AS SLOPES over its blocks (world.groundAt), and it lives on the blocks: so near a step it would be half in the ground. This is where to draw it instead: the nearest place on the slope, and what is up there. feet, up: in the world's own
 * axes. ground(x, z): how high the slope is. real(x, y, z): whether the land's own block is still there, and nothing on it. null where it is not on the land: on what somebody built, or in a hole. Pure. */
export function onSlope(feet, up, ground, real) {
    let p = [...feet], n = up; for (let k = 0; k < 4; k++) { const g = ground(p[0], p[2]) , a = (ground(p[0] + 0.25, p[2]) - ground(p[0] - 0.25, p[2])) * 2, b = (ground(p[0], p[2] + 0.25) - ground(p[0], p[2] - 0.25)) * 2; if (![g, a, b].every(Number.isFinite)) return null; const l = Math.hypot(1, a, b); n = [-a / l, 1 / l, -b / l]; const d = (p[1] - g) / l; p = p.map((v, i) => v - n[i] * d); }
    return Math.hypot(...p.map((v, i) => v - feet[i])) < 1.6 && n[0] * up[0] + n[1] * up[1] + n[2] * up[2] > 0.05 && real(p[0], p[1], p[2]) ? { p, n } : null;
}
/** The body on the graphics card. shape: bodyOf()'s. */
function bodyFor(gl, { data, tris, frames, tint }) {
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VS)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("the fly's body: " + gl.getProgramInfoLog(p));
    const had = [gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.ARRAY_BUFFER_BINDING), gl.getParameter(gl.TEXTURE_BINDING_2D)], buffer = gl.createBuffer(), tex = gl.createTexture(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const ways = frames.map((from) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); [[0, 2, 8, 0], [1, 3, 24, from], [2, 3, 24, from + 12]].forEach(([i, n, step, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, step, at); }); return v; });
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADES * SHADES, SHADES, 0, gl.RGBA, gl.UNSIGNED_BYTE, tint); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.bindVertexArray(had[0]); gl.bindBuffer(gl.ARRAY_BUFFER, had[1]); gl.bindTexture(gl.TEXTURE_2D, had[2]); const at = (n) => gl.getUniformLocation(p, n), L = Object.fromEntries(["uVP", "uTurn", "uAt", "uBig", "uTint", "uEye", "uFog", "uFar"].map((n) => [n, at(n)]));
    return { draw(vp, eye, { at, f, u }, stroke, fog, far) {
        const l = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], prog = gl.getParameter(gl.CURRENT_PROGRAM), vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), unit = gl.getParameter(gl.ACTIVE_TEXTURE), on = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), mask = gl.getParameter(gl.DEPTH_WRITEMASK);
        gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); const was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(L.uTint, 0); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniformMatrix3fv(L.uTurn, false, [...f, ...l, ...u]); gl.uniform3fv(L.uAt, at); gl.uniform1f(L.uBig, BIG); gl.uniform3fv(L.uEye, eye); gl.uniform3fv(L.uFog, fog); gl.uniform2fv(L.uFar, far);
        gl.bindVertexArray(ways[stroke]); gl.drawArrays(gl.TRIANGLES, 0, 3 * tris); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, was); gl.activeTexture(unit); gl.useProgram(prog); gl.depthMask(mask); for (const [k, yes] of on) if (yes) gl.enable(k); else gl.disable(k);
    } };
}

const el = (tag, more = {}, ...kids) => { const { css, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (css) e.style.cssText = css; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
/** gl, world, camera, renderer: the engine's. colour(id): a block's colour. others(): the creatures it could see, [{ x, y, z, r }] in blocks. paused(): whether the world stands still. */
export function createVoxelFlyHere({ gl, world, camera, renderer, colour, others = () => [], paused = () => false, random = Math.random, store = null }) {
    let fly = null, body = null, shape = null, error = "", along = false, last = 0, turn = 0, panel = null, note = null, comeB = null, flyTv = null, shown = "", clock = null, flap = 0, lean = null; const view = createFlyView({ faces: FACE }), strip = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), ink = strip.getContext("2d"), sheet = ink.createImageData(5 * FACE, FACE);
    const things = () => { const c = camera.position, out = others().map((t) => ({ at: toFly(t.x, t.y, t.z), r: (t.r || 1) * U })); if (!along) out.push({ at: toFly(c.x, c.y - 0.8, c.z), r: YOU /* your body, not your eyes */ }); return out; };
    const say = (t) => { if (t !== shown) { shown = t; note.textContent = t; } }, stance = () => { const u = fly.body().u[2]; return u > 0.7 ? "" : u < -0.7 ? " under a block" : " on a wall"; };
    function build() {
        const css = "background:#16263a;color:#e8f0fa;border:1px solid #4a6484;border-radius:6px;padding:6px 10px;font:14px system-ui,sans-serif;cursor:pointer"; note = el("p", { css: "margin:6px 0;min-height:1.3em" }); note.setAttribute("role", "status"); comeB = el("button", { type: "button", css, on: { click: () => come(!along) } }); const pic = view.canvas; pic.style.cssText = "display:block;width:100%;border-radius:6px"; pic.setAttribute("role", "img"); pic.setAttribute("aria-label", "What the fly sees, in both of its eyes");
        flyTv = createFlyTv({ source: () => (fly ? view.canvas : null), store }); flyTv.root.className = "voxelfly-tv"; const style = el("style", { textContent: `.voxelfly-tv button{${css};margin:0 6px 6px 0}.voxelfly-tv button:disabled{opacity:.6;cursor:default}.voxelfly-tv button:hover:not(:disabled){background:#223a57}` });
        panel = el("section", { css: "position:fixed;right:44px;bottom:44px;width:300px;max-width:calc(100vw - 88px);max-height:calc(100vh - 88px);overflow:auto;box-sizing:border-box;padding:10px 12px;background:rgba(10,20,32,.93);color:#e8f0fa;border:1px solid #38506c;border-radius:10px;font:14px/1.4 system-ui,sans-serif;z-index:9000" }, style, el("strong", { textContent: "A fly lives here" }), note, pic, el("div", { css: "display:flex;flex-wrap:wrap;gap:6px;margin:8px 0" }, comeB, el("button", { type: "button", css, textContent: "Send it away", on: { click: () => stop() } })), flyTv.root); panel.setAttribute("aria-label", "The fly"); for (const k of ["pointerdown", "mousedown", "wheel", "click", "keydown"]) panel.addEventListener(k, (e) => e.stopPropagation()); document.body.append(panel);
    }
    function come(yes) { along = !!yes; comeB.textContent = along ? "Stay here" : "Come along"; comeB.setAttribute("aria-pressed", String(along)); }
    /** One moment of it: by the picture, or by the clock when there are none. */
    function live(dt) {
        if (!fly || !(dt > 0)) return; fly.step(dt); const saw = fly.look(dt); if (saw) { sheet.data.set(fly.picture); ink.putImageData(sheet, 0, 0); if (saw !== "seen") view.say(saw.side === "left" || saw.side === "right" ? saw.side : "", "IT JUMPS"); view.draw(strip, strip); }
        const scared = fly.last && fly.clock - fly.last.t < 2.5; say(error || (scared ? `Something grew fast ${{ ahead: "before it", left: "on its left", right: "on its right", above: "above it", behind: "behind it" }[fly.last.side]}: it is off.` : WORDS[fly.state] || (fly.walks ? `It walks${stance()}.` : `It sits${stance()} and looks.`)));
        if (along) { const { o, f } = fly.pose(), p = toWorld(o), d = turnOut(f), flat = Math.hypot(d[0], d[2]) || 1, to = [p[0] - 7 * d[0] / flat, p[1] + 3.4, p[2] - 7 * d[2] / flat], k = 1 - Math.exp(-3 * dt), c = camera.position; c.x += (to[0] - c.x) * k; c.y += (to[1] - c.y) * k; c.z += (to[2] - c.z) * k; const g = world.groundAt ? world.groundAt(c.x, c.z) + 1.2 : -1e9; if (c.y < g) c.y = g; const w = [p[0] - c.x, p[1] - c.y, p[2] - c.z]; camera.yaw = Math.atan2(w[0], -w[2]); camera.pitch = Math.atan2(w[1], Math.hypot(w[0], w[2])); }
    }
    /** Where its body is drawn: on the slope while it sits on the land, and gently from one to the other. */
    function stand(dt) {
        const q = fly.pose(), f = turnOut(q.f), u = turnOut(q.u), feet = toWorld(q.o).map((v, i) => v - FEET * u[i]), on = fly.state === "sits" && world.groundAt && onSlope(feet, u, (x, z) => world.groundAt(x, z) + 1, (x, y, z) => { const X = Math.floor(x), Z = Math.floor(z), top = Math.round(world._heightAt ? world._heightAt(X, Z) : y - 1); return world.voxelAt(X, top, Z) !== 0 && world.voxelAt(X, top + 1, Z) === 0; }), to = on ? [...on.p.map((v, i) => v - feet[i]), ...on.n.map((v, i) => v - u[i])] : [0, 0, 0, 0, 0, 0], k = 1 - Math.exp(-7 * dt); lean = lean ? lean.map((v, i) => v + (to[i] - v) * k) : to;
        const n = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, U9 = n(u.map((v, i) => v + lean[3 + i])), d = f[0] * U9[0] + f[1] * U9[1] + f[2] * U9[2]; return { at: feet.map((v, i) => v + lean[i]), f: n(f.map((v, i) => v - d * U9[i])), u: U9, wings: q.wings };
    }
    let seat = null; const beat = () => { const now = performance.now(), dt = (now - last) / 1000; last = now; if (!paused()) live(Math.min(dt, 0.25)); if (fly) seat = stand(Math.min(dt, 0.25)); };
    /** Lets one in, near the camera and in its sight. */
    function start() {
        if (fly) return true; const c = camera.position, mine = ++turn, x = c.x + 14 * Math.sin(camera.yaw), z = c.z - 14 * Math.cos(camera.yaw), top = world.groundAt ? world.groundAt(x, z) : c.y; if (!panel) build(); panel.hidden = false; fly = createVoxelFly({ solid: solidOf(world), colour, random, things, at: toFly(x, Math.min(world.chunkHeight + 6, top + 9), z) }); lean = seat = null; come(false); flyTv.show(true); last = performance.now();
        if (!shape) { const w = new Worker(new URL("../world/townFlyStandWorker.mjs", import.meta.url), { type: "module" }); w.onmessage = ({ data }) => { w.terminate(); if (data.ok) shape = bodyOf(data.fly); else error = "Its body did not come: " + data.why; }; w.onerror = () => { error = "Its body did not come."; }; w.postMessage(0); }
        clock = clock || createSteadyClock(); (async () => { while (fly && mine === turn) { await clock.pause(40); if (fly && mine === turn && performance.now() - last > 90) beat(); } })(); return true;
    }
    function stop() { turn++; fly = null; along = false; if (flyTv) { flyTv.stop(); flyTv.show(false); } if (panel) panel.hidden = true; }
    return { start, stop, come, get fly() { return fly; }, get on() { return !!fly; }, get along() { return along; }, get ready() { return !!body; }, get error() { return error; }, get panel() { return panel; }, get flyTv() { return flyTv; }, view,
        /** After the creatures, in every picture; twice in one, for a second view, is one moment. */
        draw() {
            if (!fly) return; if (performance.now() - last > 4) beat(); if (!fly || !shape) return; try { if (!body) body = bodyFor(gl, shape); } catch (e) { error = String(e.message || e); shape = null; return; } const q = seat || stand(0); flap = q.wings ? 1 + Math.floor(performance.now() / 18) % STROKES : 0; const c = camera.position; body.draw(camera.viewProj, [c.x, c.y, c.z], q, flap, renderer.fogColor || [0.78, 0.65, 0.55], [renderer.fogNear || 60, renderer.fogFar || 220]);
        } };
}
