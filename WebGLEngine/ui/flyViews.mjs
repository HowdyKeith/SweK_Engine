// WebGLEngine/ui/flyViews.mjs -- 2026-12-29 -- WAYS TO WATCH A FLY, and the button that goes from one to the next. Keith: "wherever we have "show fly eyes on my tv", can there by a rotate button there to switch to normal
// view from the fly, or also a camera mounted to back of fly view (so we possibly see live parts of the fly in the frame?"
//   EYES   what its eyes see, lens by lens: as it was
//   AHEAD  the game as anybody would see it from where the fly is
//   BACK   the same from a small camera on its back: its head and its thorax before you, its wings beside you, which beat while it flies
//   CHASE  from behind it and over it, with all of it in the picture (ui/flyBehind.mjs): in the games SweK runs itself and in the voxel world. Of another game's window there is only that game's own picture, so there it is left out
// 2026-12-29, Keith: "lets do 2 through 6" (2, 3 and 5): the fly's legs walk, its head goes where it is about to turn, its gun flashes, and it is as dark as the place is; and two more buttons:
//   corner  its eyes, small, in the corner of the other pictures: so one sees what made it jump
//   both    in a match, half of the picture for each fly, with its eyes under it
// The fly is the body of ui/flyBody.mjs, drawn by itself and laid over the picture. The picture from its back is still taken from its eyes and not from behind them, so a wall never cuts through the body. How bright it is comes out of the picture.
//   createFlyViews({ changed }) -> { row, mode, plain, next(), set(mode), chase, pair, corner, both, feed(flies, watched, canvas, other), show(g, w, h, flies, watched), over(g, w, h, how, who), eyes(g, w, h, canvas), leave() }
//   feed()  tells games that draw on fly.window (ui/flyQuake.js, ui/flyDoomPage.js) where to, and gives { canvas, n, both }, or null while its eyes are all there is to see. A fly somebody plays (plain) is left alone.
//   show()  those pictures, with everything that goes over them. how: { flies, walks, turn, fires, dead, chase }
// What the fly itself sees and does is the same in all of them. Gate: tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { aliveOf, bodyFor, cameraAt } from "./flyBody.mjs"; import { createAlive } from "../world/flyAlive.mjs";
export const EYES = "eyes", AHEAD = "ahead", BACK = "back", CHASE = "chase", MODES = Object.freeze([EYES, AHEAD, BACK, CHASE]);
export const SAYS = Object.freeze({ [EYES]: "the fly's eyes", [AHEAD]: "the normal picture", [BACK]: "a camera on its back", [CHASE]: "from behind it" });
export const nextOf = (mode, chase = true) => { const l = chase ? MODES : MODES.slice(0, 3); return l[(l.indexOf(mode) + 1) % l.length]; };
/** Where its eyes are in the other pictures: high on the right, a little over a quarter as wide. Pure. */
export const cornerOf = (w, h) => { const W = Math.round(0.27 * w), H = Math.round(W * 9 / 16), m = Math.round(0.014 * w); return { x: w - W - m, y: m, w: W, h: H }; };
/** Half of a picture for each of two flies: the game above, its eyes under it. Pure. */
export const halfOf = (w, h, i) => { const W = w / 2, H = Math.min(h / 2, W * 9 / 16); return { x: i * W, y: h / 2 - H, w: W, h: H, under: h / 2 }; };
/** What a fly of Quake or Doom is about, for its body. */
export const howOf = (f) => ({ flies: !!f.aloft, walks: !!(f.walking && f.driving && !f.firing), turn: f.left || 0, fires: !!f.firing, dead: !!(f.chased && f.chased.dead), chase: f.chased || null });
/** Where the camera on its back is, in the body's own lengths (53 long, 22 high; x ahead, y left, z up): behind the wings' roots and above them, looking a little down. */
export const MOUNT = Object.freeze({ back: 21, up: 34, down: 0.3, fov: 1.15 });
/** How bright a place is, from the colours of the picture it is seen in (red, green, blue, 0 to 255): dark rooms make a dark fly, and never one that cannot be seen. Pure. */
export function lightOf(rgb) { const lin = rgb.map((x) => Math.pow(x / 255, 2.2)), grey = 0.3 * lin[0] + 0.55 * lin[1] + 0.15 * lin[2], all = Math.max(0.22, Math.min(1.35, 0.16 + 3.6 * grey)); return lin.map((x) => all * (0.75 + 0.25 * Math.min(1.6, (x + 0.01) / (grey + 0.01)))); }
/** Whether the muzzle flashes at a moment t of firing. */
export const flashAt = (t) => t * 9 % 1 < 0.45;

function createBody() {
    const canvas = document.createElement("canvas"), small = Object.assign(document.createElement("canvas"), { width: 12, height: 8 }), eye9 = small.getContext("2d", { willReadFrequently: true }); const lives = new WeakMap(), one = {}; let gl = null, body = null, it9 = null, error = "", asked = false, light = [0.6, 0.6, 0.6];
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); body = null; error = "the graphics card let go of it"; });
    function ask() { if (asked) return; asked = true; aliveOf().then((it) => { gl = canvas.getContext("webgl2", { alpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) throw new Error("no WebGL 2"); it9 = it; body = bodyFor(gl, it); }).catch((e) => { error = e.message; }); }
    return { get ready() { return !!body; }, get error() { return error; }, leave() { const x = gl && gl.getExtension("WEBGL_lose_context"); body = null; if (x) x.loseContext(); },
        /** Over the picture that is on g. chase: { eye, f, u, fov, at, bf, bu }: a camera anywhere, and where the fly is, in one frame of the game's; without it the camera sits on its back. */
        draw(g, w, h, how, who = one) {
            ask(); if (!body) return false; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const t = performance.now() / 1000, c = how.chase, M = MOUNT; let L = lives.get(who); if (!L) lives.set(who, L = { alive: createAlive(it9.json), light, seen: -1e9 }); L.fires = how.fires ? L.fires || t : 0;
            if (t - L.seen > 0.12) { /* the light of the place, out of the picture itself */ eye9.drawImage(g.canvas, 0, h / 4, w, 3 * h / 4, 0, 0, 12, 8); const d = eye9.getImageData(0, 0, 12, 8).data, sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k] / 96; const to = lightOf(sum), k = L.seen < 0 ? 1 : 0.3; L.light = L.light.map((x, i) => x + (to[i] - x) * k); L.seen = t; }
            const s = c || { eye: [-M.back, 0, M.up], f: [Math.cos(M.down), 0, -Math.sin(M.down)], u: [Math.sin(M.down), 0, Math.cos(M.down)], fov: M.fov, at: [0, 0, 0], bf: [1, 0, 0], bu: [0, 0, 1] }, up = c ? c.up || [0, 0, 1] : [0, 0, 1], rows = L.alive.rows(c ? { ...how, pitch: 0.45 } : { ...how, dead: false }, t);
            gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); body.draw(cameraAt(s.eye, s.f, s.u, w / h, s.fov, 1, 2000).viewProj, s.eye, { at: s.at, f: s.bf, u: s.bu }, rows, { light: L.light, flash: !!how.fires && flashAt(t - L.fires), sun: [0.3 * s.bf[0] + 0.85 * up[0], 0.3 * s.bf[1] + 0.85 * up[1], 0.3 * s.bf[2] + 0.85 * up[2]].map((x, i) => x + [0.2, 0.35, 0][i]).map((x, i, a) => x / Math.hypot(...a)) }); g.drawImage(canvas, 0, 0, w, h); return true;
        } };
}

export function createFlyViews({ changed = () => {} } = {}) {
    const make = (f) => { const b = document.createElement("button"); b.type = "button"; b.addEventListener("click", f); return b; }, button = make(() => next()), small = make(() => { corner = !corner; say(); changed(mode, false); }), two = make(() => { both = !both; say(); changed(mode, false); }), row = document.createElement("div"); row.className = "row"; row.append(button, small, two); let mode = EYES, back = null, corner = true, both = false, chase = true, pair = false, stamp = 0;
    const say = () => { stamp++; button.textContent = `\u21bb View: ${SAYS[mode]}`; button.title = `Change to ${SAYS[nextOf(mode, chase)]}`; small.textContent = "Its eyes in the corner"; small.setAttribute("aria-pressed", String(corner)); small.hidden = mode === EYES || (both && pair); two.textContent = "Both flies"; two.setAttribute("aria-pressed", String(both)); two.hidden = !pair; };
    function set(m) { if (!MODES.includes(m) || m === mode || (m === CHASE && !chase)) return; mode = m; say(); changed(mode); }
    const next = () => set(nextOf(mode, chase)), from = new WeakMap(), canvasOf = (f) => f.view && f.view.canvas; say();
    const V = { row, button, small, two, next, set, get mode() { return mode; }, get plain() { return mode !== EYES; }, get error() { return back ? back.error : ""; }, get ready() { return !!back && back.ready; }, get corner() { return corner; }, get both() { return both && pair; },
        /** Whether there can be a camera behind it, and whether there are two flies: told by who has them. */ about(is) { const was = mode; if (chase === !!is.chase && pair === !!is.pair) return; chase = !!is.chase; pair = !!is.pair; if (mode === CHASE && !chase) mode = BACK; say(); if (was !== mode) changed(mode); },
        feed(flies, watched, canvas, other = null) {
            const two9 = both && pair && !!other && flies.length === 2 && flies.every((f) => f && !f.plain); for (const f of flies) if (f && !f.plain) { const to = mode === EYES ? null : two9 ? (f === flies[0] ? canvas : other) : f === watched ? canvas : null; f.behind = mode === CHASE; if ((f.window || null) !== to) { f.window = to; from.set(f, f.frames || 0); f.chased = null; } }
            const n = (f) => (f.frames || 0) - (from.get(f) || 0); halves = two9; if (two9) return { canvas, both: true, n: mode === EYES ? 1 + flies[0].looks + flies[1].looks : Math.min(...flies.map(n)) && n(flies[0]) + n(flies[1]), stamp }; return mode === EYES || watched.plain ? null : { canvas, n: n(watched), both: false, stamp };
        },
        show(g, w, h, flies, watched) {
            if (!halves) { g.drawImage(watched.window, 0, 0, w, h); V.over(g, w, h, howOf(watched), watched); V.eyes(g, w, h, canvasOf(watched)); return; }
            g.fillStyle = "#000"; g.fillRect(0, 0, w, h); flies.forEach((f, i) => { const r = halfOf(w, h, i), y = mode === EYES ? (h - r.h) / 2 : r.under; if (mode !== EYES) { pad = pad || document.createElement("canvas"); if (pad.width !== r.w) { pad.width = r.w; pad.height = r.h; } const p = pad.getContext("2d"); p.drawImage(f.window, 0, 0, r.w, r.h); V.over(p, r.w, r.h, howOf(f), f); g.drawImage(pad, r.x, r.y); } g.drawImage(canvasOf(f), r.x, y, r.w, r.h); }); g.fillStyle = "#000"; g.fillRect(w / 2 - 2, 0, 4, h);
        },
        over(g, w, h, how, who) { if (mode !== BACK && !(mode === CHASE && how.chase)) return false; back = back || createBody(); return back.draw(g, w, h, mode === BACK ? { ...how, chase: null } : how, who); },
        eyes(g, w, h, canvas) { if (!corner || mode === EYES || !canvas) return false; const r = cornerOf(w, h); g.fillStyle = "#000"; g.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); g.drawImage(canvas, r.x, r.y, r.w, r.h); return true; },
        leave() { if (back) back.leave(); back = null; } }; let pad = null, halves = false; return V;
}
