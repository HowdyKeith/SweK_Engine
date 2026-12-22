// WebGLEngine/brain/flyDayOrientShow.mjs -- UNNUMBERED (the version is chosen at ship time). The pictures of stage 2's act (brain/FLY_DAY_DEMO_WIP.md section 9), drawn on 2D canvases. Pictures only: nothing
// here feeds back into the life. drawTop: the field from above round the door (east right, north up), the fly's trail, its true heading and the one it believes, where it thinks its door is, and the two landmarks'
// directions. drawRing: a compass rose with the true and believed headings, and the 282 ring neurons' activity as bars at their preferred directions turned into the world (so they light up where the
// landmarks are). drawTrace: the heading error and the distance from the door over the life, with ticks 500 and 1,000 marked. Pure apart from the context it is handed.
"use strict";
import { NR, PREF, LIFE_STEPS, SCORE_FROM } from "./rl/compassEnv.mjs";
import { HOME_AT } from "./rl/homeEnv.mjs";
import { DAY_ORIENT } from "./flyDayCompass.mjs";

export const SHOW = Object.freeze({ minHalfCm: 3, ink: "#dbe6f5", dim: "#7e93ad", edge: "#243247", fly: "#8fd0ff", belief: "#ffb347", mark: "#ffffff", door: "#7cdb8a", bg: "#05070b" });
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The field from above. s: { lands, trail ([[x, y] in the life's units]), x, y, th, phi, hx, hy, arm }. */
export function drawTop(g, s) {
    const W = g.canvas.width, H = g.canvas.height, cx = W / 2, cy = H / 2, u = DAY_ORIENT.stepCm;
    let far = 0; for (const [x, y] of s.trail || []) far = Math.max(far, Math.hypot(x, y) * u);   // the view follows the walk: whole centimetres, at least 3
    const half = Math.max(SHOW.minHalfCm, Math.ceil(1.25 * far)), grid = half > 8 ? 5 : 1, k = (H / 2 - 22) / half;
    const X = (x) => cx + k * x * u, Y = (y) => cy - k * y * u;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.edge; g.lineWidth = 1; g.beginPath(); for (let c = -Math.floor(half / grid) * grid; c <= half; c += grid) { g.moveTo(cx + k * c, cy - k * half); g.lineTo(cx + k * c, cy + k * half); g.moveTo(cx - k * half, cy + k * c); g.lineTo(cx + k * half, cy + k * c); } g.stroke();
    for (const L of s.lands || []) {   // a landmark's direction from the door, at the picture's edge
        const r = k * half + 10, x = cx + r * Math.cos(L.az), y = cy - r * Math.sin(L.az);
        g.fillStyle = SHOW.mark; g.beginPath(); g.arc(x, y, 3 + 3 * L.s, 0, 2 * Math.PI); g.fill();
    }
    g.fillStyle = SHOW.door; g.beginPath(); g.arc(cx, cy, 4, 0, 2 * Math.PI); g.fill();
    if (s.trail && s.trail.length) { g.strokeStyle = SHOW.fly; g.lineWidth = 1.2; g.beginPath(); s.trail.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
    if (Number.isFinite(s.x)) {
        const fx = X(s.x), fy = Y(s.y), arrow = (a, col, len) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + len * Math.cos(a), fy - len * Math.sin(a)); g.stroke(); };
        arrow(s.th, SHOW.fly, 22); arrow(s.phi, SHOW.belief, 16);
        if (Number.isFinite(s.hx)) {   // where it thinks its door is: its position less its home vector, drawn as if its belief were true
            const bx = X(s.x - s.hx), by = Y(s.y - s.hy); g.strokeStyle = SHOW.belief; g.setLineDash([3, 3]); g.beginPath(); g.arc(bx, by, 5, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]);
        }
        g.fillStyle = SHOW.fly; g.beginPath(); g.arc(fx, fy, 3, 0, 2 * Math.PI); g.fill();
    }
    g.fillStyle = SHOW.dim; g.font = "11px system-ui,sans-serif";
    g.fillText(`from above, ${grid} cm grid`, 8, 14); g.fillText(`landmarks ${DAY_ORIENT.dist[s.arm] || "?"} cm away`, 8, 28); g.fillText("(white dots: their directions)", 8, 42);
    g.fillStyle = SHOW.fly; g.fillText("blue: true heading", 8, H - 34); g.fillStyle = SHOW.belief; g.fillText("orange: believed heading", 8, H - 20); g.fillText("dashed: where it thinks its door is", 8, H - 6);
    g.fillStyle = SHOW.door; g.fillText("green: its door", W - 92, 14);
}
/** The compass rose and the ring neurons. s: { ring, th, phi, t }. */
export function drawRing(g, s) {
    const W = g.canvas.width, H = g.canvas.height, cx = H / 2, cy = H / 2, R = H / 2 - 30;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.edge; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    if (s.ring) {
        let peak = 0; for (let j = 0; j < NR; j++) peak = Math.max(peak, s.ring[j]);
        g.strokeStyle = SHOW.mark; g.lineWidth = 1; g.beginPath();
        for (let j = 0; j < NR; j++) { const a = s.th + PREF[j], len = peak > 0 ? 24 * (s.ring[j] / peak) : 0; g.moveTo(cx + R * Math.cos(a), cy - R * Math.sin(a)); g.lineTo(cx + (R + len) * Math.cos(a), cy - (R + len) * Math.sin(a)); }
        g.stroke();
    }
    const needle = (a, col, len, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + len * Math.cos(a), cy - len * Math.sin(a)); g.stroke(); };
    if (Number.isFinite(s.th)) needle(s.th, SHOW.fly, R - 6, 3);
    if (Number.isFinite(s.phi)) needle(s.phi, SHOW.belief, R - 18, 2);
    g.fillStyle = SHOW.ink; g.font = "12px system-ui,sans-serif";
    const err = Number.isFinite(s.th) && Number.isFinite(s.phi) ? (wrapPi(s.phi - s.th) * 180) / Math.PI : NaN;
    g.fillText("the compass (north up)", H + 4, 22);
    g.fillStyle = SHOW.dim;
    g.fillText(`tick ${s.t ?? "-"} of ${LIFE_STEPS}${s.t >= HOME_AT ? ": going home" : s.t >= SCORE_FROM ? ": windy" : ": calm, learning the scene"}`, H + 4, 44);
    g.fillText(`heading error ${Number.isFinite(err) ? err.toFixed(0) : "-"} deg`, H + 4, 62);
    g.fillText("white bars: the 282 ring", H + 4, H - 70); g.fillText("neurons, each drawn at the", H + 4, H - 56); g.fillText("direction it prefers", H + 4, H - 42);
    g.fillStyle = SHOW.fly; g.fillText("blue: true heading", H + 4, H - 22); g.fillStyle = SHOW.belief; g.fillText("orange: believed heading", H + 4, H - 8);
}
/** The life so far. live: { err: [heading error, radians], dist: [distance from the door, units] }. */
export function drawTrace(g, live) {
    const W = g.canvas.width, H = g.canvas.height, n = LIFE_STEPS, x = (i) => 6 + ((W - 12) * i) / n, mid = H / 2;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.edge; g.lineWidth = 1; g.beginPath(); for (const t of [SCORE_FROM, HOME_AT]) { g.moveTo(x(t), 0); g.lineTo(x(t), H); } g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();
    if (live.err.length) { g.strokeStyle = SHOW.belief; g.lineWidth = 1; g.beginPath(); live.err.forEach((e, i) => { const y = mid - (mid - 6) * (e / Math.PI); i ? g.lineTo(x(i), y) : g.moveTo(x(i), y); }); g.stroke(); }
    if (live.dist.length) { const m = Math.max(1, ...live.dist); g.strokeStyle = SHOW.door; g.lineWidth = 1.2; g.beginPath(); live.dist.forEach((d, i) => { const y = H - 4 - (H - 8) * (d / m); i ? g.lineTo(x(i), y) : g.moveTo(x(i), y); }); g.stroke(); }
    g.font = "11px system-ui,sans-serif"; g.fillStyle = SHOW.belief; g.fillText("heading error (+-180 deg)", 8, 12); g.fillStyle = SHOW.door; g.fillText("distance from the door", 168, 12);
    g.fillStyle = SHOW.dim; g.fillText("wind", x(SCORE_FROM) + 3, H - 4); g.fillText("home", x(HOME_AT) + 3, H - 4);
}
