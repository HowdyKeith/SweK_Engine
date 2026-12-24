// WebGLEngine/brain/flyDayChaseShow.mjs -- UNNUMBERED (the version is chosen at ship time). The pictures of stage 4a's act (brain/FLY_DAY_DEMO_WIP.md section 11), drawn on 2D canvases. Pictures only:
// nothing here feeds back into the chase. drawChaseTop: the ground from above, following the chaser (both flies, their trails, the chaser's +-15 degree overlap, the door when in view). drawCircuit: the 281
// cells of the tracking circuit for the bearing the circuit sees -- each eye's LC10a cells along their sheet by place, then AOTU019, AOTU025 and DNa02 -- and the command it gives. drawBearing: the bearing
// over the chase with the +-15 degree band and the scored ticks marked. Pure apart from the context it is handed.
"use strict";
import { DAY_CHASE, CELLS } from "./flyDayChase.mjs";

export const SHOW = Object.freeze({ ink: "#dbe6f5", dim: "#7e93ad", edge: "#243247", fly: "#8fd0ff", passer: "#ffd27a", door: "#7cdb8a", band: "#7cdb8a", bg: "#05070b", hot: "#ff8a7a", cool: "#8fd0ff" });
const FONT = "11px system-ui,sans-serif", DEG = 180 / Math.PI;

function flyAt(g, x, y, a, color, size = 8) {
    g.fillStyle = color; g.beginPath(); g.moveTo(x + size * Math.cos(a), y + size * Math.sin(a)); g.lineTo(x + 0.62 * size * Math.cos(a + 2.4), y + 0.62 * size * Math.sin(a + 2.4));
    g.lineTo(x + 0.62 * size * Math.cos(a - 2.4), y + 0.62 * size * Math.sin(a - 2.4)); g.closePath(); g.fill();
}
/** The ground from above. s: { trail, ptrail ([[x, y] cm]), x, y, th, px, py, ph, t (ticks done), k (the last tick's record or null), inFront, scored }. */
export function drawChaseTop(g, s) {
    const W = g.canvas.width, H = g.canvas.height, k = W / 12, cx = s.x, cy = s.y, X = (x) => W / 2 + k * (x - cx), Y = (y) => H / 2 + 8 - k * (y - cy);
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.edge; g.lineWidth = 1; g.beginPath();
    for (let c = Math.floor(cx - 7); c <= Math.ceil(cx + 7); c++) { g.moveTo(X(c), 0); g.lineTo(X(c), H); }
    for (let c = Math.floor(cy - 5); c <= Math.ceil(cy + 5); c++) { g.moveTo(0, Y(c)); g.lineTo(W, Y(c)); }
    g.stroke();
    if (Math.abs(X(0) - W / 2) < W / 2 && Math.abs(Y(0) - H / 2) < H / 2) { g.fillStyle = SHOW.door; g.beginPath(); g.arc(X(0), Y(0), 4, 0, 2 * Math.PI); g.fill(); g.font = FONT; g.fillText("door", X(0) + 7, Y(0) + 4); }
    const line = (tr, color) => { if (tr && tr.length > 1) { g.strokeStyle = color; g.globalAlpha = 0.45; g.lineWidth = 1; g.beginPath(); g.moveTo(X(tr[0][0]), Y(tr[0][1])); for (const [x, y] of tr) g.lineTo(X(x), Y(y)); g.stroke(); g.globalAlpha = 1; } };
    line(s.ptrail, SHOW.passer); line(s.trail, SHOW.fly);
    const o = DAY_CHASE.overlap, L = 2.2;
    g.fillStyle = SHOW.band; g.globalAlpha = 0.12; g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x + L * Math.cos(s.th + o)), Y(s.y + L * Math.sin(s.th + o))); g.lineTo(X(s.x + L * Math.cos(s.th - o)), Y(s.y + L * Math.sin(s.th - o))); g.closePath(); g.fill(); g.globalAlpha = 1;
    flyAt(g, X(s.px), Y(s.py), -s.ph, SHOW.passer); flyAt(g, X(s.x), Y(s.y), -s.th, SHOW.fly, 9);
    const e = s.k ? s.k.e * DEG : null, inF = e !== null && Math.abs(s.k.e) <= o;
    g.fillStyle = SHOW.ink; g.font = FONT; g.fillText(`${(s.t * DAY_CHASE.tickMs / 1000).toFixed(2)} s of ${(DAY_CHASE.ticks * DAY_CHASE.tickMs / 1000).toFixed(0)} s` + (e === null ? "" : `; the passer is ${Math.abs(e).toFixed(1)} degrees to the ${e >= 0 ? "left" : "right"}${inF ? " (in front)" : ""}`), 8, 14);
    g.fillStyle = SHOW.dim; g.fillText(s.scored ? `in front on ${s.inFront} of ${s.scored} scored ticks (${(100 * s.inFront / s.scored).toFixed(1)}%)` : `the score counts from ${(DAY_CHASE.scoredFrom * DAY_CHASE.tickMs / 1000).toFixed(0)} s`, 8, 28);
    g.fillText("blue: the fly; yellow: the passer (a path, not a fly circuit); green wedge: the fly's +-15 degrees, where both eyes see it", 8, H - 8);
}
/** The circuit. s: { h (the 281 activities, or null before the circuit sees anything), seen (radians or null), c (the command), wiring }. */
export function drawCircuit(g, s) {
    const W = g.canvas.width, H = g.canvas.height, h = s.h, top = 34, rowH = 44, x0 = 70, x1 = W - 16;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = SHOW.ink; g.font = FONT; g.fillText(`${s.wiring}: ${s.seen === null ? "the circuit sees nothing yet" : `it sees the passer ${(Math.abs(s.seen) * DEG).toFixed(1)} degrees to the ${s.seen >= 0 ? "left" : "right"} (as it was ${DAY_CHASE.delay * DAY_CHASE.tickMs} ms ago)`}`, 8, 14);
    let peak = 0; if (h) for (const i of [...CELLS.L, ...CELLS.R]) peak = Math.max(peak, h[i]);
    const eye = (cells, y, label) => {
        g.fillStyle = SHOW.dim; g.fillText(label, 8, y + rowH / 2 + 4);
        g.strokeStyle = SHOW.edge; g.strokeRect(x0, y, x1 - x0, rowH);
        for (const i of cells) { const v = h && peak > 0 ? h[i] / peak : 0, px = x0 + CELLS.places[i] * (x1 - x0); g.fillStyle = v > 0.02 ? SHOW.hot : SHOW.edge; g.globalAlpha = v > 0.02 ? 0.25 + 0.75 * v : 0.6; g.fillRect(px - 1, y + rowH * (1 - Math.max(0.08, v)), 2, rowH * Math.max(0.08, v)); g.globalAlpha = 1; }
    };
    eye(CELLS.L, top, "left eye"); eye(CELLS.R, top + rowH + 8, "right eye");
    g.fillStyle = SHOW.dim; g.fillText("LC10a cells along the dendritic sheet: lateral end", x0, top + 2 * rowH + 22); g.fillText("medial end", x1 - 58, top + 2 * rowH + 22);
    const yb = top + 2 * rowH + 34, bw = 46, groups = [["AOTU019", CELLS.AOTU019], ["AOTU025", CELLS.AOTU025], ["DNa02", CELLS.DNa02]];
    let px = 8, vmax = 0; if (h) for (const [, ids] of groups) for (const i of ids) vmax = Math.max(vmax, h[i]);
    for (const [name, ids] of groups) {
        g.fillStyle = SHOW.dim; g.fillText(name, px, yb + 10);
        ids.forEach((i, j) => { const v = h && vmax > 0 ? h[i] / vmax : 0, side = CELLS.soma[i]; g.fillStyle = SHOW.edge; g.fillRect(px + j * (bw / 2 + 2), yb + 14, bw / 2, 40); g.fillStyle = name === "AOTU019" ? SHOW.cool : SHOW.hot; g.fillRect(px + j * (bw / 2 + 2), yb + 54 - 40 * v, bw / 2, 40 * v); g.fillStyle = SHOW.dim; g.fillText(side, px + j * (bw / 2 + 2) + 6, yb + 66); });
        px += bw + 40;
    }
    const cx = px + 70, cy = yb + 34, r = 26;
    g.strokeStyle = SHOW.edge; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.stroke();
    const turn = (s.c || 0) * Math.PI / 2; g.strokeStyle = SHOW.fly; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 - turn, turn > 0); g.stroke(); g.lineWidth = 1;
    g.fillStyle = SHOW.ink; g.fillText(`turn ${s.c >= 0 ? "left" : "right"} at ${(Math.abs(s.c || 0) * 100).toFixed(0)}% of the cap`, cx + r + 10, cy + 4);
    g.fillStyle = SHOW.dim; g.fillText("AOTU019 inhibit (predicted GABA); DNa02 right less left is the command", 8, H - 8);
}
/** The bearing over the chase. s: { es (the bearing each tick so far, radians), t }. */
export function drawBearing(g, s) {
    const W = g.canvas.width, H = g.canvas.height, n = DAY_CHASE.ticks, X = (t) => 8 + (W - 16) * t / n, Y = (d) => H / 2 - (H / 2 - 12) * d / 180;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    const o = DAY_CHASE.overlap * DEG; g.fillStyle = SHOW.band; g.globalAlpha = 0.15; g.fillRect(X(0), Y(o), X(n) - X(0), Y(-o) - Y(o)); g.globalAlpha = 1;
    g.strokeStyle = SHOW.edge; g.beginPath(); g.moveTo(X(DAY_CHASE.scoredFrom), 4); g.lineTo(X(DAY_CHASE.scoredFrom), H - 4); g.moveTo(X(0), Y(0)); g.lineTo(X(n), Y(0)); g.stroke();
    const es = s.es || []; g.strokeStyle = SHOW.fly; g.lineWidth = 1; g.beginPath(); es.forEach((e, t) => { const y = Y(e * DEG); if (t === 0 || Math.abs(e - es[t - 1]) > Math.PI) g.moveTo(X(t), y); else g.lineTo(X(t), y); }); g.stroke();
    g.fillStyle = SHOW.dim; g.font = FONT; g.fillText("the passer's bearing (degrees; left up), green: +-15 degrees; the score counts right of the line", 8, 12);
}
