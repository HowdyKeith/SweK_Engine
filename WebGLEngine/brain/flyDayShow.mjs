// WebGLEngine/brain/flyDayShow.mjs -- UNNUMBERED. The pictures of A Day in the Life, stage 1 (brain/FLY_DAY_DEMO_WIP.md section 6): drawn on any 2D context (a page's canvas, or a scripted one in a gate).
//   draw3d(g, st)  -- the world from outside: the ground's grid, the predator's path and the predator, the fly and its takeoff path. A fixed perspective camera behind and above the fly's first place.
//   drawEye(g, eye, values, img) -- through the eye: the 757 cells at their places on the eye (left), the model's 200 x 150 frame after the bridge (right).
//   drawGf(g, run) -- the Giant Fiber: its potential frame by frame against the threshold, the spikes, N_act below.
// Pure but for the context it is handed: no import of a device or the DOM.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";

export const SHOW = Object.freeze({ w: 480, h: 270, gfH: 120, cam: Object.freeze({ from: [-38, 34, -30], at: [12, 0, 18], fovDeg: 50 }) });

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };

/** A perspective camera relative to the fly's first eye place: project(p) -> { x, y, s (pixels per cm at p), z } or null behind the camera. */
export function camera(origin, { w = SHOW.w, h = SHOW.h, from = SHOW.cam.from, at = SHOW.cam.at, fovDeg = SHOW.cam.fovDeg } = {}) {
    const eye = [origin[0] + from[0], origin[1] + from[1], origin[2] + from[2]], tgt = [origin[0] + at[0], origin[1] + at[1], origin[2] + at[2]];
    const f = unit(sub(tgt, eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = (h / 2) / Math.tan((fovDeg / 2) * Math.PI / 180);
    return (p) => { const d = sub(p, eye), z = dot(d, f); if (z <= 0.1) return null; return { x: w / 2 + (k * dot(d, r)) / z, y: h / 2 - (k * dot(d, u)) / z, s: k / z, z }; };
}

/** st = { origin, centres (the predator's path; null where it is hidden), k (this frame), trail (the fly's eye places so far), takeoffFrame, kind, r }. */
export function draw3d(g, st, { w = SHOW.w, h = SHOW.h } = {}) {
    const pr = camera(st.origin, { w, h });
    g.fillStyle = "#0b1320"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1d2b3f"; g.lineWidth = 1; g.beginPath();
    for (let i = -20; i <= 60; i += 5) {
        const a = pr([st.origin[0] + i, 0, st.origin[2] - 20]), b = pr([st.origin[0] + i, 0, st.origin[2] + 60]), c = pr([st.origin[0] - 20, 0, st.origin[2] + i]), d = pr([st.origin[0] + 60, 0, st.origin[2] + i]);
        if (a && b) { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); } if (c && d) { g.moveTo(c.x, c.y); g.lineTo(d.x, d.y); }
    }
    g.stroke();
    g.strokeStyle = "#5b6f8a"; g.setLineDash([4, 4]); g.beginPath(); let on = false;
    for (const c of st.centres) { const p = c ? pr(c) : null; if (!p) { on = false; continue; } if (on) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); on = true; } }
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#8fd0ff"; g.lineWidth = 2; g.beginPath(); on = false;
    for (const e of st.trail) { const p = pr(e); if (!p) continue; if (on) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); on = true; } }
    g.stroke(); g.lineWidth = 1;
    const fly = pr(st.trail[st.trail.length - 1]), shadow = pr([st.trail[st.trail.length - 1][0], 0, st.trail[st.trail.length - 1][2]]);
    if (shadow) { g.fillStyle = "#000a"; g.beginPath(); g.ellipse(shadow.x, shadow.y, 5, 2, 0, 0, 2 * Math.PI); g.fill(); }
    if (fly) { g.fillStyle = st.takeoffFrame !== null && st.k > st.takeoffFrame ? "#ffd166" : "#8fd0ff"; g.beginPath(); g.arc(fly.x, fly.y, 4, 0, 2 * Math.PI); g.fill(); }
    const b = st.centres[st.k] ? pr(st.centres[st.k]) : null;   // null: the ball is hidden (a blank-sky lead-in)
    if (b) { g.fillStyle = "#121212"; g.strokeStyle = "#c33"; g.beginPath(); g.arc(b.x, b.y, Math.max(2, st.r * b.s), 0, 2 * Math.PI); g.fill(); g.stroke(); }
    g.fillStyle = "#dbe6f5"; g.font = "12px ui-monospace,monospace";
    g.fillText(`${st.kind.toUpperCase()}  t ${(st.k * 10).toString().padStart(4)} ms${st.takeoffFrame !== null && st.k >= st.takeoffFrame ? "  TAKEOFF at " + st.takeoffFrame * 10 + " ms" : ""}`, 8, 16);
}

/** The eye's cells (values 0..1) at their places, and the model's frame (img = { w, h, data }) beside them. */
export function drawEye(g, eye, values, img, { w = SHOW.w, h = SHOW.h } = {}) {
    g.fillStyle = "#05070b"; g.fillRect(0, 0, w, h);
    const half = w / 2, R = eye.radiusDeg || 60, sc = (Math.min(half, h) / 2 - 6) / R, cx = half / 2, cy = h / 2, rad = Math.max(1.2, 0.55 * eye.pitchDeg * sc);
    for (let k = 0; k < eye.n; k++) {
        const v = Math.max(0, Math.min(1, values[k])), c = Math.round(255 * v);
        g.fillStyle = `rgb(${c},${c},${c})`; g.beginPath(); g.arc(cx + eye.plane[2 * k] * sc, cy - eye.plane[2 * k + 1] * sc, rad, 0, 2 * Math.PI); g.fill();
    }
    if (img && typeof g.createImageData === "function") {
        const id = g.createImageData(img.w, img.h);
        for (let i = 0; i < img.w * img.h; i++) { const c = Math.round(255 * Math.max(0, Math.min(1, img.data[i]))); id.data[4 * i] = c; id.data[4 * i + 1] = c; id.data[4 * i + 2] = c; id.data[4 * i + 3] = 255; }
        g.putImageData(id, half + (half - img.w) / 2, (h - img.h) / 2);
    }
    g.fillStyle = "#7e93ad"; g.font = "11px system-ui,sans-serif"; g.fillText("the eye's 757 cells", 8, 14); g.fillText("the model's frame (after the bridge)", half + 8, 14);
}

/** run = { V: [mV per frame], nAct: [...], spikes: [s], frames (the flight's length) }. */
export function drawGf(g, run, { w = SHOW.w, h = SHOW.gfH } = {}) {
    const P = M.PARAMS, n = Math.max(2, run.frames), x = (i) => 6 + ((w - 12) * i) / (n - 1), top = h * 0.62;
    const y = (v) => 6 + (top - 6) * (1 - (v - P.vMin) / (P.vTh + 4 - P.vMin));
    g.fillStyle = "#080b11"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#7a2b2b"; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(6, y(P.vTh)); g.lineTo(w - 6, y(P.vTh)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#8fd0ff"; g.beginPath(); run.V.forEach((v, i) => (i ? g.lineTo(x(i), y(v)) : g.moveTo(x(i), y(v)))); g.stroke();
    g.strokeStyle = "#ffd166"; g.lineWidth = 2; g.beginPath(); for (const s of run.spikes) { const i = s / P.step; g.moveTo(x(i), 4); g.lineTo(x(i), top); } g.stroke(); g.lineWidth = 1;
    const mx = Math.max(10, ...run.nAct); g.fillStyle = "#3d5a80";
    run.nAct.forEach((v, i) => { const bh = ((h - top - 8) * v) / mx; g.fillRect(x(i) - 1, h - 4 - bh, 2, bh); });
    g.fillStyle = "#7e93ad"; g.font = "11px system-ui,sans-serif"; g.fillText(`Giant Fiber potential (threshold ${P.vTh} mV), spikes ${run.spikes.length}`, 8, 14); g.fillText("LPLC2 units active (N_act)", 8, top + 14);
}
