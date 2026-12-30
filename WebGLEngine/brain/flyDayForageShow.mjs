// WebGLEngine/brain/flyDayForageShow.mjs -- UNNUMBERED (the version is chosen at ship time). The pictures of stage 3's act (brain/FLY_DAY_DEMO_WIP.md section 10), drawn on 2D canvases. Pictures only:
// nothing here feeds back into the day. drawForageTop: the ground from above (the door, the two flowers with their odour radii, which one is bad now, the fly's trail and heading). drawMushroom: the 91
// output neurons' responses to the last smell, grouped by their teachers (PPL1, which teach on punishment; PAM, which teach on feeding), the drive and the decision, and which teachers fired last. drawVisits:
// the day's 30 visits (which flower, landed or turned away, bad or good) with the swap marked. Pure apart from the context it is handed.
"use strict";
import { DAY_FORAGE, badAt } from "./flyDayForage.mjs";

export const SHOW = Object.freeze({ ink: "#dbe6f5", dim: "#7e93ad", edge: "#243247", fly: "#8fd0ff", door: "#7cdb8a", bad: "#ff6b6b", ppl1: "#ff8a7a", pam: "#7cdb8a", other: "#7e93ad", bg: "#05070b", meal: "#ffb454",
    flower: Object.freeze(["#c9a2ff", "#ffd27a"]) });
const FONT = "11px system-ui,sans-serif";

/** The ground from above. s: { trail ([[x, y] cm]), x, y, hx, hy, bad (the bad flower before the swap), t (the visit), flower (where it is going), phase, ev ({ kind, go, us } of the last event), meal (brain/flyMeal.createMeal's, or null) }. */
export function drawForageTop(g, s) {
    const W = g.canvas.width, H = g.canvas.height, xs = [-3.6, 3.6], ys = [-0.8, 3.7], k = Math.min((W - 20) / (xs[1] - xs[0]), (H - 56) / (ys[1] - ys[0]));
    const X = (x) => W / 2 + k * x, Y = (y) => H - 40 - k * (y - ys[0]);
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.edge; g.lineWidth = 1; g.beginPath();
    for (let c = -3; c <= 3; c++) { g.moveTo(X(c), Y(ys[0])); g.lineTo(X(c), Y(ys[1])); }
    for (let c = 0; c <= 3; c++) { g.moveTo(X(xs[0]), Y(c)); g.lineTo(X(xs[1]), Y(c)); }
    g.stroke();
    const t = Math.min(s.t, DAY_FORAGE.visits - 1);
    DAY_FORAGE.flowers.forEach(([fx, fy], f) => {
        g.globalAlpha = 0.18; g.fillStyle = SHOW.flower[f]; g.beginPath(); g.arc(X(fx), Y(fy), k * DAY_FORAGE.radius, 0, 2 * Math.PI); g.fill(); g.globalAlpha = 1;
        g.fillStyle = SHOW.flower[f]; g.beginPath(); g.arc(X(fx), Y(fy), 5, 0, 2 * Math.PI); g.fill();
        if (badAt(f, s.bad, t)) { g.strokeStyle = SHOW.bad; g.lineWidth = 2; g.beginPath(); g.arc(X(fx), Y(fy), k * DAY_FORAGE.radius, 0, 2 * Math.PI); g.stroke(); }
        g.fillStyle = SHOW.dim; g.font = FONT; g.fillText(`odour ${f === 0 ? "A" : "B"}${badAt(f, s.bad, t) ? " (bad now)" : ""}`, X(fx) - 34, Y(fy) - k * DAY_FORAGE.radius - 6);
    });
    g.fillStyle = SHOW.door; g.beginPath(); g.arc(X(0), Y(0), 4, 0, 2 * Math.PI); g.fill(); g.font = FONT; g.fillText("door", X(0) + 7, Y(0) + 4);
    const tr = s.trail || [];
    if (tr.length > 1) { g.strokeStyle = SHOW.fly; g.globalAlpha = 0.45; g.lineWidth = 1; g.beginPath(); g.moveTo(X(tr[0][0]), Y(tr[0][1])); for (const [x, y] of tr) g.lineTo(X(x), Y(y)); g.stroke(); g.globalAlpha = 1; }
    const fx = X(s.x), fy = Y(s.y), a = Math.atan2(-(s.hy || 0), s.hx || 0);
    g.fillStyle = SHOW.fly; g.beginPath(); g.moveTo(fx + 8 * Math.cos(a), fy + 8 * Math.sin(a)); g.lineTo(fx + 5 * Math.cos(a + 2.4), fy + 5 * Math.sin(a + 2.4)); g.lineTo(fx + 5 * Math.cos(a - 2.4), fy + 5 * Math.sin(a - 2.4)); g.closePath(); g.fill();
    if (s.meal && s.meal.out && s.phase === "feed") { const u = Math.cos(a), w = Math.sin(a); g.strokeStyle = SHOW.meal; g.lineWidth = 2.5; g.beginPath(); g.moveTo(fx + 8 * u, fy + 8 * w); g.lineTo(fx + 15 * u, fy + 15 * w); g.stroke(); g.lineWidth = 1; g.fillStyle = SHOW.meal; g.beginPath(); g.arc(fx + 16 * u, fy + 16 * w, 2.5, 0, 2 * Math.PI); g.fill(); }
    if (s.meal) { g.font = FONT; g.fillStyle = SHOW.dim; g.fillText("how full it is", W - 118, 14); g.strokeStyle = SHOW.edge; g.strokeRect(W - 118.5, 19.5, 108, 7); g.fillStyle = SHOW.meal; g.fillRect(W - 118, 20, 107 * s.meal.full, 6); }
    const say = { walk: `walking to odour ${s.flower === 0 ? "A" : "B"}`, in: "landing", feed: s.meal ? (s.meal.out ? "fed: its proboscis is out" : "fed: it tastes sugar") : "fed: feeding", done: "the day's foraging is over" }[s.phase] || "";
    const last = s.ev ? (s.ev.kind === "land" ? (s.ev.us < 0 ? "punished: leaving" : "fed") : s.ev.go ? "smelled it: lands" : "smelled it: turns away") : "";
    g.fillStyle = SHOW.ink; g.font = FONT; g.fillText(`visit ${Math.min(s.t + 1, DAY_FORAGE.visits)} of ${DAY_FORAGE.visits}${s.t >= DAY_FORAGE.swapAt ? " (after the swap)" : ""}`, 8, 14);
    g.fillStyle = SHOW.dim; g.fillText(say + (last ? `; last: ${last}` : ""), 8, 28);
    g.fillText("red ring: the bad flower now (the fly is not told); the meanings swap after visit 15", 8, H - 8);
}

/** The mushroom body. s: { resp (the 91 responses or null), fam (1 PPL1, 2 PAM, 0 neither, per neuron), drive, go, ev ({ kind, us } of the last event) }. */
export function drawMushroom(g, s) {
    const W = g.canvas.width, H = g.canvas.height;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = SHOW.ink; g.font = FONT; g.fillText("the 91 output neurons' responses to the last smell, against an untaught fly's", 8, 14);
    const fam = s.fam || [], order = [1, 2, 0].flatMap((f) => fam.map((x, m) => (x === f ? m : -1)).filter((m) => m >= 0)), mid = H / 2 + 4, bw = (W - 16) / Math.max(1, order.length), scale = (H / 2 - 40) / 1.5;
    g.strokeStyle = SHOW.edge; g.beginPath(); g.moveTo(8, mid); g.lineTo(W - 8, mid); g.stroke();
    if (s.resp) order.forEach((m, i) => { const v = Math.max(-1.5, Math.min(1.5, s.resp[m] - 1)); g.fillStyle = fam[m] === 1 ? SHOW.ppl1 : fam[m] === 2 ? SHOW.pam : SHOW.other; g.fillRect(8 + i * bw, v > 0 ? mid - v * scale : mid, Math.max(1, bw - 1), Math.abs(v) * scale); });
    const n1 = fam.filter((x) => x === 1).length, n2 = fam.filter((x) => x === 2).length;
    g.font = FONT; g.fillStyle = SHOW.ppl1; g.fillText(`taught by PPL1 (punishment): ${n1}`, 8, H - 24); g.fillStyle = SHOW.pam; g.fillText(`taught by PAM (feeding): ${n2}`, 8 + n1 * bw + 4, H - 24);
    g.fillStyle = SHOW.ink; g.fillText(Number.isFinite(s.drive) ? `drive ${s.drive.toFixed(3)}: ${s.go ? "it lands" : "it turns away"}` : "no smell yet", 8, H - 8);
    if (s.ev && s.ev.kind === "land") { g.fillStyle = s.ev.us < 0 ? SHOW.ppl1 : SHOW.pam; g.fillText(s.ev.us < 0 ? "punished: the PPL1 teachers fire" : "fed: the PAM teachers fire", W - 200, H - 8); }
}

/** The day's visits. s: { visits ([{ t, flower, bad, go, us }]), t }. */
export function drawVisits(g, s) {
    const W = g.canvas.width, H = g.canvas.height, n = DAY_FORAGE.visits, dx = (W - 24) / n, y = H / 2 - 2, X = (t) => 12 + (t + 0.5) * dx;
    g.fillStyle = SHOW.bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = SHOW.dim; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(12 + DAY_FORAGE.swapAt * dx, 8); g.lineTo(12 + DAY_FORAGE.swapAt * dx, H - 20); g.stroke(); g.setLineDash([]);
    for (const v of s.visits || []) {
        const r = Math.min(7, dx / 2 - 1); g.strokeStyle = SHOW.flower[v.flower]; g.fillStyle = SHOW.flower[v.flower]; g.lineWidth = 2;
        g.beginPath(); g.arc(X(v.t), y, r, 0, 2 * Math.PI); if (v.go) g.fill(); else g.stroke();
        if (v.bad) { g.strokeStyle = SHOW.bad; g.lineWidth = 2; g.beginPath(); g.moveTo(X(v.t) - r, y + r + 4); g.lineTo(X(v.t) + r, y + r + 4); g.stroke(); }
    }
    g.lineWidth = 1; g.fillStyle = SHOW.dim; g.font = FONT;
    g.fillText("filled: landed; ring: turned away; red bar: bad then", 8, 12); g.fillText("swap", 12 + DAY_FORAGE.swapAt * dx + 3, H - 8);
    const half = (a, b) => { const V = (s.visits || []).filter((v) => v.t >= a && v.t <= b), gd = V.filter((v) => !v.bad), bd = V.filter((v) => v.bad); return `good ${gd.filter((v) => v.go).length}/${gd.length}, bad ${bd.filter((v) => v.go).length}/${bd.length}`; };
    g.fillText(`landed before the swap: ${half(0, DAY_FORAGE.swapAt - 1)}; after: ${half(DAY_FORAGE.swapAt, n - 1)}`, 8, H - 8 - 12);
}
