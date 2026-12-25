// WebGLEngine/brain/flyDayPlumePage.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayPlume-selfcheck.mjs (in node, on stand-in canvases) and
// tools/ship/flyDayRun-selfcheck.mjs (the page). Registered first: brain/FLY_DAY_DEMO_WIP.md section 20 (committed at 2a9b226e3, before this file existed).
//
// STAGE 11b ON THE PAGE: THE PLUME'S COPY LOADED, AND THE WALK UP IT SHOWN (20.2). What fly-day.html plays and what tools/ship/flyDay.mjs --stage 11b runs, the same code.
//   * THE COPY (loadCopy): fetched from the engine's origin, held to the committed file's size and sha256, unpacked (gzip, by the browser's own DecompressionStream; then the differences undone), and
//     held to the unpacked sha256. Each part is timed; the whole, from the fetch to the plume ready, is D3-PLUME's second bound.
//   * THE ACT (walkActOnPage): each walk is computed whole (brain/flyDayPlume.walkOf, 11a's port unchanged), its sha256 taken, and only then shown, a sample at a time; nothing on the page can change it once
//     it has begun. A sample's drawing is timed as the other acts' is: the time its drawing calls take.
//   * THE VIEWS (viewsOf), on the three canvases every act draws on: from above, the plume's copy at the fly's own frame (smoothed for the eye only), the wind, the source and its 2 cm circle, the fly, its
//     heading and its path, turned so that upwind is to the right, in a view that widens to keep the whole path so far in sight; what the fly smells, its ON and its OFF over the last 20 s, a row each;
//     its distance from the source over the walk.
//   * THE PACE (paceOf): ten times the pace chosen (20.2), by a clock of due times, so that a late sample is followed sooner.
//   * THE DAY'S WALK (dayWalkOf): what brain/flyDayCpuDay.dayOnCpu and brain/flyDayWholePage.dayOnCard take as `walk`: day k's is walk k, by the whole walker.
// Page code: canvas 2D, fetch and DecompressionStream; no node import.
"use strict";
import * as P from "./flyPlume.mjs";
import * as Y from "./flyPlumeCopy.mjs";
import * as D from "./flyDayPlume.mjs";
import { sha256Of } from "./flyDaySongShow.mjs";
import { yieldTurn } from "./flyDayCpuPage.mjs";

// ---- the copy --------------------------------------------------------------------------------------------------------------------------------------------
/** Bytes gunzipped, by the browser's own DecompressionStream (node has it too). */
export async function gunzip(bytes) {
    const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
}
/** The committed copy as the walker's plume: { plume, gzip: { bytes, sha256 }, unpacked: { bytes, sha256 }, ms: { fetch, check, unpack, checkUnpacked, total } }. It refuses a file, or levels, that are not
 *  `copy`'s (the gate's made-up ones have their own `copy`). */
export async function loadCopy({ fetchFn = globalThis.fetch, root = "/", copy = Y.COPY, now = () => performance.now() } = {}) {
    const same = (what, b, sha, want) => { if (b.length !== want.bytes || sha !== want.sha256) throw new Error(`flyDayPlumePage.loadCopy: ${copy.file} ${what}: ${b.length} bytes, sha256 ${sha}, not the committed copy's ${want.bytes} and ${want.sha256}`); };
    const t0 = now(), r = await fetchFn(root + copy.file);
    if (!r.ok) throw new Error(`flyDayPlumePage.loadCopy: ${copy.file} answered ${r.status}`);
    const file = new Uint8Array(await r.arrayBuffer()), t1 = now(), g = await sha256Of([file]);
    same("as fetched", file, g, copy.gzip);
    const t2 = now(), d = await gunzip(file);
    if (d.length !== copy.unpacked.bytes) throw new Error(`flyDayPlumePage.loadCopy: ${copy.file} unpacks to ${d.length} bytes, not ${copy.unpacked.bytes}`);
    const q = Y.undoDifferences(d, copy.rows * copy.cols), t3 = now(), u = await sha256Of([q]);
    same("unpacked", q, u, copy.unpacked);
    const plume = Y.copyPlume(q, { ...copy.raw, block: copy.block }), t4 = now();
    return { plume, gzip: { bytes: file.length, sha256: g }, unpacked: { bytes: q.length, sha256: u }, ms: { fetch: t1 - t0, check: t2 - t1, unpack: t3 - t2, checkUnpacked: t4 - t3, total: t4 - t0 } };
}

// ---- the views -------------------------------------------------------------------------------------------------------------------------------------------
// the page's own colours, one to a thing: the smell, the fly (its path, its ON and OFF, its distance), the source (its circle, the 2 cm line)
export const COL = Object.freeze({ bg: "#05070b", ink: "#cfd8e3", dim: "#7a8797", grid: "#1c2633", smell: "#ef6f8f", fly: "#8fd0ff", source: "#ffd166" });
const FONT = "11px system-ui,sans-serif", RAD = Math.PI / 180, FR = P.PLUME.frame, PX = FR.pxMm / 10;   // PX: a raw pixel, cm
const text = (g, s, x, y, color = COL.dim, align = "left") => { g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); };
const clear = (g, w, h) => { g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = COL.bg; g.fillRect(0, 0, w, h); g.font = FONT; };
const lineOf = (g, x0, y0, x1, y1, color, width = 1) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
/** The smallest of 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8 and 1 (times 10^k) that is at least v: the top of a row's scale. */
export function topOf(v) {
    const S = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1];
    if (!(v > 0)) return S[0];
    for (let m = 1; ; m *= 10) for (const s of S) if (s * m >= v) return s * m;
}
const makeCanvas = (w, h) => { if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h); const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

/** The plume's picture, a pixel a cell, the smell's colour with the cell's level as its opacity (so on the copy's own square-root scale): upwind to the right, and x downwards. */
export function pictureOf(plume, canvasOf = makeCanvas) {
    const { nx, ny, q } = plume, cv = canvasOf(ny, nx), g = cv.getContext("2d"), img = g.createImageData(ny, nx), rgb = [1, 3, 5].map((i) => parseInt(COL.smell.slice(i, i + 2), 16));
    for (let i = 0; i < nx * ny; i++) for (let c = 0; c < 3; c++) img.data[4 * i + c] = rgb[c];
    return { canvas: cv, at(t) {
        const o = (t - 1) * nx * ny;
        for (let cx = 0; cx < nx; cx++) for (let cy = 0; cy < ny; cy++) img.data[4 * (cx * ny + ny - 1 - cy) + 3] = q[o + cx * ny + cy];
        g.putImageData(img, 0, 0);
        return cv;
    } };
}
/** The view from above, cm to pixels: the plume and a little round it, and it widens (never narrows) to hold every point it has taken, with 1 cm to spare. X is of y (upwind to the right), Y of x. */
export class View {
    constructor(w, h, { yLo = -34.5, yHi = 2.4, margin = 1 } = {}) {
        const x = (yHi - yLo) * h / w / 2;
        Object.assign(this, { w, h, margin, yLo, yHi, xLo: -x, xHi: x }); this.fit();
    }
    fit() { this.s = Math.min(this.w / (this.yHi - this.yLo), this.h / (this.xHi - this.xLo)); this.y0 = (this.yLo + this.yHi) / 2; this.x0 = (this.xLo + this.xHi) / 2; }
    take(x, y) {
        const m = this.margin;
        this.yLo = Math.min(this.yLo, y - m); this.yHi = Math.max(this.yHi, y + m); this.xLo = Math.min(this.xLo, x - m); this.xHi = Math.max(this.xHi, x + m); this.fit();
    }
    X(y) { return this.w / 2 + (y - this.y0) * this.s; }
    Y(x) { return this.h / 2 + (x - this.x0) * this.s; }
}
const NOTE = Object.freeze({ "NO-ODOUR": "this walker smells nothing", "WIND-OFF": "this walker does not steer by it", ONx0: "this walker does not act on its ON", OFFx0: "this walker does not act on its OFF" });
/** A line through a trace's samples 0, every, 2 every, ... and i. */
function path(g, i, every, X, Y) { g.beginPath(); g.moveTo(X(0), Y(0)); for (let j = every; j < i; j += every) g.lineTo(X(j), Y(j)); g.lineTo(X(i), Y(i)); g.stroke(); }

/** From above: sample i (from 0) of a walk. */
export function drawAbove(g, { w, h, view, picture, plume, walk, i }) {
    const T = walk.trace, V = view, s = V.s, X = (y) => V.X(y), Y1 = (x) => V.Y(x), t = i % plume.frames + 1, x = T.x[i], y = T.y[i];
    clear(g, w, h);
    // the plume: its picture's edges are the copy's cells' (raw row 1 is the source's, row r is (r - 1) pixels downwind of it), cut at the raw frame's last row
    const top = 0.5 * PX, left = (0.5 - FR.midCol) * PX, cell = plume.block * PX, end = top - plume.rows * PX;
    g.save(); g.beginPath(); g.rect(X(end), Y1(left), (top - end) * s, plume.cols * PX * s); g.clip();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(picture.at(t), X(top - plume.ny * cell), Y1(left), plume.ny * cell * s, plume.nx * cell * s);
    g.restore();
    g.strokeStyle = COL.grid; g.lineWidth = 1; g.strokeRect(X(end), Y1(left), (top - end) * s, plume.cols * PX * s);
    // the source, and the 2 cm round it that count as finding it
    const near = P.PLUME.successCm;
    g.strokeStyle = COL.source; g.lineWidth = 1.5; g.beginPath(); g.arc(X(0), Y1(0), near * s, 0, 2 * Math.PI); g.stroke();
    g.fillStyle = COL.source; g.beginPath(); g.arc(X(0), Y1(0), 3, 0, 2 * Math.PI); g.fill();
    text(g, "the source", Math.min(X(0), w - 30), Y1(0) + near * s + 13, COL.ink, "center");
    // the path and the fly (larger than life), headed along (sin h, -cos h) in (x, y)
    g.strokeStyle = COL.fly; g.lineWidth = 1.5; g.lineJoin = "round"; g.globalAlpha = 0.7; path(g, i, 3, (j) => X(T.y[j]), (j) => Y1(T.x[j])); g.globalAlpha = 1;
    g.fillStyle = COL.dim; g.beginPath(); g.arc(X(T.y[0]), Y1(T.x[0]), 2.5, 0, 2 * Math.PI); g.fill();
    const a = Math.atan2(Math.sin(T.heading[i] * RAD), -Math.cos(T.heading[i] * RAD)), fx = X(y), fy = Y1(x), z = 9;
    g.fillStyle = COL.fly; g.beginPath(); g.moveTo(fx + z * Math.cos(a), fy + z * Math.sin(a)); g.lineTo(fx + 0.62 * z * Math.cos(a + 2.4), fy + 0.62 * z * Math.sin(a + 2.4));
    g.lineTo(fx + 0.62 * z * Math.cos(a - 2.4), fy + 0.62 * z * Math.sin(a - 2.4)); g.closePath(); g.fill();
    g.strokeStyle = COL.bg; g.lineWidth = 1; g.stroke();
    // the words: the wind, the time, a length, the smell's scale
    text(g, `\u2190 the wind, 10 cm/s${walk.cond === "FULL" ? "" : `; ${NOTE[walk.cond]}`}`, 8, 15);
    text(g, `${((i + 1) / D.DAY_PLUME.hz).toFixed(1)} s`, w - 8, 15, COL.ink, "right");
    lineOf(g, 8, h - 10, 8 + 5 * s, h - 10, COL.dim, 2); text(g, "5 cm", 12 + 5 * s, h - 6);
    const rx = 48 + 5 * s; g.fillStyle = COL.smell;
    for (let j = 0; j < 40; j++) { g.globalAlpha = (j + 0.5) / 40; g.fillRect(rx + j, h - 14, 1, 8); }
    g.globalAlpha = 1; text(g, "the smell, none to full strength (a square-root scale)", rx + 46, h - 6);
}
const ROWS = Object.freeze([Object.freeze({ f: "odour", name: "the smell at the fly", color: COL.smell, cut: "NO-ODOUR" }), Object.freeze({ f: "on", name: "ON: its response to smell arriving", color: COL.fly, cut: "ONx0" }),
    Object.freeze({ f: "off", name: "OFF: its response to losing it", color: COL.fly, cut: "OFFx0" })]);
/** What the fly smells, its ON and its OFF over the last 20 s, now at the right: a row each, each on its own scale from 0 to `tops`' (fixed for the walk, and said). */
export function drawSmell(g, { w, h, walk, i, tops }) {
    clear(g, w, h);
    const x0 = 34, x1 = w - 10, N = D.DAY_PLUME.lastSeconds * D.DAY_PLUME.hz, X = (j) => x1 - (i - j) * (x1 - x0) / N, from = Math.max(0, i - N), row = (h - 22) / ROWS.length;
    ROWS.forEach((r, k) => {
        const y0 = row * (k + 1) - 4, y1 = row * k + 20, a = walk.trace[r.f], Yv = (v) => y0 - (y0 - y1) * v / tops[r.f];
        lineOf(g, x0, y0, x1, y0, COL.grid); lineOf(g, x0, y1, x1, y1, COL.grid);
        text(g, "0", x0 - 6, y0 + 4, COL.dim, "right"); text(g, String(Number(tops[r.f].toPrecision(3))), x0 - 6, y1 + 4, COL.dim, "right");
        text(g, r.name + (r.cut === walk.cond ? ` (${NOTE[r.cut]})` : ""), x0, y1 - 6, COL.ink);
        g.strokeStyle = r.color; g.lineWidth = 2; g.lineJoin = "round"; g.beginPath(); g.moveTo(X(from), Yv(a[from]));
        for (let j = from + 1; j <= i; j++) g.lineTo(X(j), Yv(a[j]));
        g.stroke();
    });
    text(g, "20 s ago", x0, h - 6); text(g, "10 s ago", (x0 + x1) / 2, h - 6, COL.dim, "center"); text(g, "now", x1, h - 6, COL.dim, "right");
}
/** The fly's distance from the source over the walk, on 0 to 3 minutes (a walk's longest), with the 2 cm that count as finding it. */
export function drawDistance(g, { w, h, walk, i, far, top }) {
    clear(g, w, h);
    const x0 = 34, x1 = w - 10, y0 = h - 20, y1 = 14, X = (j) => x0 + (x1 - x0) * j / D.DAY_PLUME.samples, Yv = (v) => y0 - (y0 - y1) * v / top;
    lineOf(g, x0, y0, x1, y0, COL.grid); lineOf(g, x0, y1, x1, y1, COL.grid);
    text(g, "0", x0 - 6, y0 + 4, COL.dim, "right"); text(g, `${Number(top.toPrecision(3))} cm`, x0 + 4, y1 - 3);
    for (const m of [0, 1, 2, 3]) text(g, m === 0 ? "0" : `${m} min`, X(m * 60 * D.DAY_PLUME.hz), h - 6, COL.dim, m === 0 ? "left" : m === 3 ? "right" : "center");
    g.setLineDash([4, 4]); lineOf(g, x0, Yv(P.PLUME.successCm), x1, Yv(P.PLUME.successCm), COL.source, 1.5); g.setLineDash([]);
    text(g, "2 cm: found", x1, Yv(P.PLUME.successCm) - 4, COL.ink, "right");
    g.strokeStyle = COL.fly; g.lineWidth = 2; g.lineJoin = "round"; path(g, i, 4, X, (j) => Yv(far[j]));
    g.fillStyle = COL.fly; g.beginPath(); g.arc(X(i), Yv(far[i]), 3.5, 0, 2 * Math.PI); g.fill();
    const right = X(i) < x1 - 60; text(g, `${far[i].toFixed(1)} cm`, X(i) + (right ? 7 : -7), Math.max(y1 + 10, Yv(far[i]) - 7), COL.ink, right ? "left" : "right");
}
/** A walk's three views on the page's canvases (world, eye, gf): { draw(i), view }, the samples drawn in order from 0. The scales are the whole walk's, so nothing moves but the view from above. */
export function viewsOf(canvases, { plume, walk, canvasOf = makeCanvas }) {
    const c = [canvases.world, canvases.eye, canvases.gf], g = c.map((x) => x.getContext("2d")), size = c.map((x) => ({ w: x.width, h: x.height })), view = new View(size[0].w, size[0].h), picture = pictureOf(plume, canvasOf);
    const T = walk.trace, far = Float64Array.from({ length: walk.n }, (_, i) => D.farOf(T, i)), most = (a) => a.reduce((m, v) => (v > m ? v : m), 0);
    const tops = Object.fromEntries(ROWS.map((r) => [r.f, topOf(most(T[r.f]))])), top = topOf(1.15 * most(far));   // room above the line for its number
    let taken = 0;
    return { view, tops, top, draw(i) {
        while (taken <= i) { view.take(T.x[taken], T.y[taken]); taken++; }
        drawAbove(g[0], { ...size[0], view, picture, plume, walk, i }); drawSmell(g[1], { ...size[1], walk, i, tops }); drawDistance(g[2], { ...size[2], walk, i, far, top });
    } };
}

// ---- the act ---------------------------------------------------------------------------------------------------------------------------------------------
/** The wait after each sample at the pace chosen (`slow` times the fly's time; 0 is as fast as it runs: null), ten times faster (20.2). A sample is due `slow` x 1/150 s after the one before it, on a clock of due
 *  times; a late one is not waited for, and a clock more than a tenth of a second behind starts again from now. */
export function paceOf(slow, { now = () => performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), yieldNow = yieldTurn } = {}) {
    if (!(slow > 0)) return null;
    const step = 1000 * slow / (D.DAY_PLUME.hz * D.DAY_PLUME.faster);
    let due = null;
    return async () => {
        const t = now();
        due = (due === null || t - due > 100 ? t : due) + step;
        if (due > t) await wait(due - t); else await yieldNow();
    };
}
const b64Of = (parts) => { let s = ""; for (const p of parts) for (let i = 0; i < p.length; i += 0x8000) s += String.fromCharCode.apply(null, p.subarray(i, i + 0x8000)); return btoa(s); };
/**
 * The walks in turn, in `plume` (loadCopy's, or the gate's): each of `walks` is { k, seed, cond, show (default true), every (default false) }. Each is computed whole, then (show) shown a sample at a time on
 * `canvases` ({ world, eye, gf }), or passed a sample at a time with none. Returns { walks: [recordOf's fields + { computeMs[, shown, early, draw, wallMs][, every] }] }: draw, each shown sample's drawing (ms;
 * empty without canvases); wallMs, the showing's whole time, with the pace or the page's turns between samples; every, base64 of the bytes the sha256 is over (every sample).
 * stop() ends the walk being shown before its next sample (early), and no walk after it begins.
 */
export async function walkActOnPage({ plume, walks, canvases = null, pace = null, stop = null, onWalk = null, now = () => performance.now(), yieldEach = true, canvasOf = makeCanvas } = {}) {
    if (!plume || typeof plume.at !== "function") throw new Error("flyDayPlumePage.walkActOnPage: plume -- the copy (loadCopy's plume)");
    if (!Array.isArray(walks) || !walks.length) throw new Error("flyDayPlumePage.walkActOnPage: walks -- at least one { k, seed, cond }");
    const out = [];
    for (const { k, seed, cond, show = true, every = false } of walks) {
        const c0 = now(), walk = D.walkOf(plume, { k, seed, cond }), computeMs = now() - c0, parts = D.partsOf(walk);
        const rec = { ...D.recordOf(walk, await sha256Of(parts)), computeMs };
        if (show) {
            const w0 = now(), views = canvases ? viewsOf(canvases, { plume, walk, canvasOf }) : null, draw = [];
            let shown = 0;
            while (shown < walk.n && !(stop && stop())) {
                if (views) { const t0 = shown ? now() : w0; views.draw(shown); draw.push(now() - t0); }   // the first sample's time holds the views' setting up
                shown++;
                if (pace) await pace(shown); else if (yieldEach) await yieldTurn();
            }
            Object.assign(rec, { shown, early: shown < walk.n, draw, wallMs: now() - w0 });
        }
        if (every) rec.every = b64Of(parts);
        out.push(rec);
        if (onWalk) await onWalk(rec);
        if (rec.early) break;
    }
    return { walks: out };
}
/** The ticks of the day's clock a walk took: its own, or, stopped early, those of the samples shown. */
export const walkTicks = (w) => (w.early ? D.ticksOf(w.shown) : w.ticks);
/** The day's walk, as flyDayCpuDay.dayOnCpu and flyDayWholePage.dayOnCard take it (`walk`): act({ k, canvases, stop, now, yieldEach }) shows day k's, which is walk k by the whole walker, and returns
 *  { walk (its record), ticks (of the day's clock) }. tryout: 11a's try-out seeds (fly-day.html?walks=tryout, and the command's --tryout). */
export const dayWalkOf = ({ plume, pace = null, tryout = false, canvasOf = makeCanvas }) => ({
    act: async ({ k, canvases = null, stop = null, now = () => performance.now(), yieldEach = true }) => {
        const walk = (await walkActOnPage({ plume, walks: [{ k, seed: D.walkSeed(k, tryout), cond: "FULL" }], canvases, pace, stop, now, yieldEach, canvasOf })).walks[0];
        return { walk, ticks: walkTicks(walk) };
    },
});
