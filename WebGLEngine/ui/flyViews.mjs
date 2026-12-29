// WebGLEngine/ui/flyViews.mjs -- 2026-12-29 -- THREE WAYS TO WATCH A FLY, and the button that goes from one to the next. Keith: "wherever we have "show fly eyes on my tv", can there by a rotate button there to switch to normal
// view from the fly, or also a camera mounted to back of fly view (so we possibly see live parts of the fly in the frame?"
//   EYES   what its eyes see, lens by lens: as it was
//   AHEAD  the game as anybody would see it from where the fly is
//   BACK   the same from a small camera on its back: its head and its thorax before you, its wings beside you, which beat while it flies
// The camera's part of it is the body of ui/flyBody.mjs, drawn by itself and laid over the picture. So it is the same for Quake, Doom, another game's window and the voxel world. The picture under it is still taken from the fly's eyes and not from
// behind them, a wall never cuts through the body, no light of the game falls on it, and of its body only the wings move by themselves; walking, all of it rocks.
//   createFlyViews({ changed }) -> { row, mode, plain, next(), set(mode), feed(flies, watched, canvas), over(g, w, h, how), leave() }
//   feed()  tells games that draw on fly.window (ui/flyQuake.js, ui/flyDoomPage.js) where to, and gives { canvas, n }, or null while there is nothing yet. A fly somebody plays (plain) is left alone.
//   how     { flies, walks }
// What the fly itself sees and does is the same in all three. Gate: tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { STROKES } from "./flyQuakeBody.mjs"; import { bodyFor, shapeOf } from "./flyBody.mjs"; import { buildViewProj } from "../camera/buildViewProj.js";
export const EYES = "eyes", AHEAD = "ahead", BACK = "back", MODES = Object.freeze([EYES, AHEAD, BACK]);
export const SAYS = Object.freeze({ [EYES]: "the fly's eyes", [AHEAD]: "the normal picture", [BACK]: "a camera on its back" });
export const nextOf = (mode) => MODES[(MODES.indexOf(mode) + 1) % MODES.length];
/** Where the camera is on it, in the body's own lengths (53 long, 22 high; x ahead, y left, z up): behind the wings' roots and above them, looking a little down. */
export const MOUNT = Object.freeze({ back: 21, up: 34, down: -0.3, fov: 1.15 });
/** How the body rocks under the camera at a moment t, in seconds: { up, roll }. Pure. */
export const rockOf = (t, { flies, walks }) => (flies ? { up: 0.25 * Math.sin(t * 23), roll: 0.02 * Math.sin(t * 5) } : walks ? { up: 0.5 * Math.abs(Math.sin(t * 9)), roll: 0.035 * Math.sin(t * 9) } : { up: 0.12 * Math.sin(t * 1.6), roll: 0 });
export const strokeOf = (t, { flies }) => (flies ? 1 + Math.floor(t * 55) % STROKES : 0);

function createBack() {
    const canvas = document.createElement("canvas"); let gl = null, body = null, error = "", asked = false; const vp = new Float32Array(16);
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); body = null; error = "the graphics card let go of it"; });
    function ask() { if (asked) return; asked = true; shapeOf().then((shape) => { gl = canvas.getContext("webgl2", { alpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) throw new Error("no WebGL 2"); body = bodyFor(gl, shape); }).catch((e) => { error = e.message; }); }
    return { get ready() { return !!body; }, get error() { return error; }, leave() { const x = gl && gl.getExtension("WEBGL_lose_context"); body = null; if (x) x.loseContext(); },
        draw(g, w, h, how) {
            ask(); if (!body) return false; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const t = performance.now() / 1000, { up, roll } = rockOf(t, how), eye = [-MOUNT.back, MOUNT.up, 0];
            /* the body's x ahead, y left, z up are the world's x, -z and y here */ buildViewProj(vp, { x: eye[0], y: eye[1], z: eye[2] }, Math.PI / 2, MOUNT.down, MOUNT.fov, 1, 300, w / h); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            body.draw(vp, eye, { at: [0, up, 0], f: [1, 0, 0], u: [0, Math.cos(roll), Math.sin(roll)] }, strokeOf(t, how), [0, 0, 0], [1e6, 2e6]); g.drawImage(canvas, 0, 0, w, h); return true;
        } };
}

export function createFlyViews({ changed = () => {} } = {}) {
    const button = document.createElement("button"), row = document.createElement("div"); button.type = "button"; row.className = "row"; row.append(button); button.addEventListener("click", () => next()); let mode = EYES, back = null;
    const say = () => { button.textContent = `\u21bb View: ${SAYS[mode]}`; button.title = `Change to ${SAYS[nextOf(mode)]}`; };
    function set(m) { if (!MODES.includes(m) || m === mode) return; mode = m; say(); changed(mode); }
    const next = () => set(nextOf(mode)), from = new WeakMap(); say();
    return { row, button, next, set, get mode() { return mode; }, get plain() { return mode !== EYES; }, get error() { return back ? back.error : ""; }, get ready() { return !!back && back.ready; },
        feed(flies, watched, canvas) {
            for (const f of flies) if (f && !f.plain) { const to = mode !== EYES && f === watched ? canvas : null; if ((f.window || null) !== to) { f.window = to; from.set(f, f.frames || 0); } }
            return mode === EYES || watched.plain ? null : { canvas, n: (watched.frames || 0) - (from.get(watched) || 0) };
        },
        over(g, w, h, how) { if (mode !== BACK) return false; back = back || createBack(); return back.draw(g, w, h, how); },
        leave() { if (back) back.leave(); back = null; } };
}
