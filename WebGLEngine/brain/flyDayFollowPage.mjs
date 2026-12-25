// WebGLEngine/brain/flyDayFollowPage.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayFollow-selfcheck.mjs (in node, on stand-in canvases) and
// tools/ship/flyDayRun-selfcheck.mjs (the page). Registered first: brain/FLY_DAY_DEMO_WIP.md section 28 (committed at eb894d193, before this file existed).
//
// STAGE 15b ON THE PAGE: THE WALK IT LEARNED, SHOWN (28.2). What fly-day.html plays and what tools/ship/flyDay.mjs --stage 15b runs, the same code.
//   * THE ACT (followActOnPage): day k's forage act gives the memory -- the day's own, handed on by brain/flyDayForagePage.forageActOnPage, or, when the act is played on its own, 15a's forageOf run
//     here -- and 15a's walkOf then walks the two-source plume with it. Each walk is computed whole, its sha256 taken, and only then shown, a sample at a time; nothing on the page can change it once
//     it has begun. A sample's drawing is timed as the other acts' is.
//   * THE VIEWS (viewsOf), on the three canvases every act draws on: from above, both sources and their 2 cm circles, each source's own plume at the fly's own frame (source 1's at the recording's frame,
//     source 0's 900 frames on), the wind, the fly, its heading and its path, turned so that upwind is to the right; what it smells, its ON and its OFF over the last 20 s, and a fourth row, the memory's
//     answer at each sniff (through or blocked); its distance from each source over the walk.
//   * THE DAY'S WALK (dayFollowOf): what brain/flyDayCpuDay.dayOnCpu and brain/flyDayWholePage.dayOnCard take as `follow`, after forage. It is handed the fly the forage act taught, copies its
//     connections into a fresh fly of its own, and walks with that, so that nothing it does can reach the act's own fly.
// 11b's copy, picture, view and pace are used as they stand, and no 11a, 11b or 15a module is changed. Page code: canvas 2D; no node import.
"use strict";
import * as P from "./flyPlume.mjs";
import * as D from "./flyDayLearnedPlume.mjs";
import * as Y from "./flyDayFollow.mjs";
import { COL, topOf, View, pictureOf, paceOf } from "./flyDayPlumePage.mjs";
import { sha256Of } from "./flyDaySongShow.mjs";
import { yieldTurn } from "./flyDayCpuPage.mjs";

const FONT = "11px system-ui,sans-serif", RAD = Math.PI / 180, FR = P.PLUME.frame, PX = FR.pxMm / 10;   // PX: a raw pixel, cm
const text = (g, s, x, y, color = COL.dim, align = "left") => { g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); };
const clear = (g, w, h) => { g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = COL.bg; g.fillRect(0, 0, w, h); g.font = FONT; };
const lineOf = (g, x0, y0, x1, y1, color, width = 1) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const makeCanvas = (w, h) => { if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h); const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/** The two sources, as the act names them: 0 west, 1 east (15a's sourceAt). */
export const SIDES = Object.freeze(["west", "east"]);
/** The colours of the two sources: the food's is told apart only by its ring, not by its hue, because the fly is not told which it is. */
export const SRC = Object.freeze({ food: COL.source, other: "#9aa7b8" });
const path = (g, i, every, X, Y1) => { g.beginPath(); g.moveTo(X(0), Y1(0)); for (let j = every; j < i; j += every) g.lineTo(X(j), Y1(j)); g.lineTo(X(i), Y1(i)); g.stroke(); };

/** The frame of the recording each source shows at sample i: source 1 the walk's own, source 0 the one 900 frames on (15a's shift), both wrapped at the loop. */
export const framesAt = (i) => { const t = i % Y.FRAMES + 1; return [(t - 1 + D.LEARNED_PLUME.shiftFrames) % Y.FRAMES + 1, t]; };

/** From above: sample i (from 0) of a walk, with both plumes and both sources. */
export function drawAbove(g, { w, h, view, picture, plume, walk, good, i }) {
    const T = walk.trace, V = view, s = V.s, X = (y) => V.X(y), Y1 = (x) => V.Y(x), x = T.x[i], y = T.y[i], ts = framesAt(i);
    clear(g, w, h);
    const top = 0.5 * PX, left = (0.5 - FR.midCol) * PX, cell = plume.block * PX, end = top - plume.rows * PX;
    for (const j of [0, 1]) {   // each source's plume is the one recording, moved to its own column
        const off = D.SOURCES[j].cm;
        g.save(); g.beginPath(); g.rect(X(end), Y1(left + off), (top - end) * s, plume.cols * PX * s); g.clip();
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
        g.globalAlpha = 0.85; g.drawImage(picture.at(ts[j]), X(top - plume.ny * cell), Y1(left + off), plume.ny * cell * s, plume.nx * cell * s); g.globalAlpha = 1;
        g.restore();
    }
    const near = P.PLUME.successCm;
    for (const j of [0, 1]) {   // the sources, and the 2 cm round each that count as reaching it; a double ring marks the one carrying the food
        const off = D.SOURCES[j].cm, isFood = good === j, col = isFood ? SRC.food : SRC.other;
        g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(X(0), Y1(off), near * s, 0, 2 * Math.PI); g.stroke();
        if (isFood) { g.lineWidth = 1; g.beginPath(); g.arc(X(0), Y1(off), near * s + 3, 0, 2 * Math.PI); g.stroke(); }
        g.fillStyle = col; g.beginPath(); g.arc(X(0), Y1(off), 3, 0, 2 * Math.PI); g.fill();
        text(g, `the ${SIDES[j]} source${good === null ? "" : isFood ? ": the food" : ""}`, Math.min(X(0), w - 30), Y1(off) + near * s + 13, isFood ? COL.ink : COL.dim, "center");
    }
    g.strokeStyle = COL.fly; g.lineWidth = 1.5; g.lineJoin = "round"; g.globalAlpha = 0.7; path(g, i, 3, (j) => X(T.y[j]), (j) => Y1(T.x[j])); g.globalAlpha = 1;
    g.fillStyle = COL.dim; g.beginPath(); g.arc(X(T.y[0]), Y1(T.x[0]), 2.5, 0, 2 * Math.PI); g.fill();
    const a = Math.atan2(Math.sin(T.heading[i] * RAD), -Math.cos(T.heading[i] * RAD)), fx = X(y), fy = Y1(x), z = 9;
    g.fillStyle = COL.fly; g.beginPath(); g.moveTo(fx + z * Math.cos(a), fy + z * Math.sin(a)); g.lineTo(fx + 0.62 * z * Math.cos(a + 2.4), fy + 0.62 * z * Math.sin(a + 2.4));
    g.lineTo(fx + 0.62 * z * Math.cos(a - 2.4), fy + 0.62 * z * Math.sin(a - 2.4)); g.closePath(); g.fill();
    g.strokeStyle = COL.bg; g.lineWidth = 1; g.stroke();
    text(g, `\u2190 the wind, 10 cm/s; the fly is not told which source carries the food`, 8, 15);
    text(g, `${((i + 1) / P.PLUME.hz).toFixed(1)} s`, w - 8, 15, COL.ink, "right");
    lineOf(g, 8, h - 10, 8 + 5 * s, h - 10, COL.dim, 2); text(g, "5 cm", 12 + 5 * s, h - 6);
    const rx = 48 + 5 * s; g.fillStyle = COL.smell;
    for (let j = 0; j < 40; j++) { g.globalAlpha = (j + 0.5) / 40; g.fillRect(rx + j, h - 14, 1, 8); }
    g.globalAlpha = 1; text(g, "the smell, none to full strength (a square-root scale)", rx + 46, h - 6);
}
const SMELL = Object.freeze([Object.freeze({ f: "odour", name: "the smell the walker took in (0 where the memory blocked it)", color: COL.smell }),
    Object.freeze({ f: "on", name: "ON: its response to smell arriving", color: COL.fly }), Object.freeze({ f: "off", name: "OFF: its response to losing it", color: COL.fly })]);
/** What the fly took in, its ON and its OFF over the last 20 s, and the memory's answer at each sniff: a row each, the first three on their own fixed scales. */
export function drawSmell(g, { w, h, walk, i, tops }) {
    clear(g, w, h);
    const x0 = 34, x1 = w - 10, N = 20 * P.PLUME.hz, X = (j) => x1 - (i - j) * (x1 - x0) / N, from = Math.max(0, i - N), row = (h - 22) / 4;
    SMELL.forEach((r, k) => {
        const y0 = row * (k + 1) - 4, y1 = row * k + 20, a = walk.trace[r.f], Yv = (v) => y0 - (y0 - y1) * v / tops[r.f];
        lineOf(g, x0, y0, x1, y0, COL.grid); lineOf(g, x0, y1, x1, y1, COL.grid);
        text(g, "0", x0 - 6, y0 + 4, COL.dim, "right"); text(g, String(Number(tops[r.f].toPrecision(3))), x0 - 6, y1 + 4, COL.dim, "right");
        text(g, r.name, x0, y1 - 6, COL.ink);
        g.strokeStyle = r.color; g.lineWidth = 2; g.lineJoin = "round"; g.beginPath(); g.moveTo(X(from), Yv(a[from]));
        for (let j = from + 1; j <= i; j++) g.lineTo(X(j), Yv(a[j]));
        g.stroke();
    });
    const y0 = row * 4 - 4, y1 = row * 3 + 20, mid = (y0 + y1) / 2;   // the fourth row: a mark a sniff, filled where the memory let it through
    lineOf(g, x0, y0, x1, y0, COL.grid); lineOf(g, x0, y1, x1, y1, COL.grid);
    text(g, "the memory at each sniff: filled, it let the smell through; hollow, it blocked it", x0, y1 - 6, COL.ink);
    for (let j = from; j <= i; j++) {
        const v = walk.sniff[j];
        if (!v) continue;
        const through = v === D.SNIFF.THROUGH;
        g.strokeStyle = COL.fly; g.fillStyle = COL.fly; g.lineWidth = 1.2;
        g.beginPath(); g.arc(X(j), through ? mid - 6 : mid + 6, 2.6, 0, 2 * Math.PI);
        if (through) g.fill(); else g.stroke();
    }
    text(g, "through", x0 - 6, mid - 2, COL.dim, "right"); text(g, "blocked", x0 - 6, mid + 10, COL.dim, "right");
    text(g, "20 s ago", x0, h - 6); text(g, "10 s ago", (x0 + x1) / 2, h - 6, COL.dim, "center"); text(g, "now", x1, h - 6, COL.dim, "right");
}
/** The fly's distance from each source over the walk, on 0 to 3 minutes, with the 2 cm that count as reaching one. */
export function drawDistance(g, { w, h, walk, good, i, far, top }) {
    clear(g, w, h);
    const x0 = 34, x1 = w - 10, y0 = h - 20, y1 = 14, X = (j) => x0 + (x1 - x0) * j / D.LEARNED_PLUME.samples, Yv = (v) => y0 - (y0 - y1) * v / top;
    lineOf(g, x0, y0, x1, y0, COL.grid); lineOf(g, x0, y1, x1, y1, COL.grid);
    text(g, "0", x0 - 6, y0 + 4, COL.dim, "right"); text(g, `${Number(top.toPrecision(3))} cm`, x0 + 4, y1 - 3);
    for (const m of [0, 1, 2, 3]) text(g, m === 0 ? "0" : `${m} min`, X(m * 60 * P.PLUME.hz), h - 6, COL.dim, m === 0 ? "left" : m === 3 ? "right" : "center");
    g.setLineDash([4, 4]); lineOf(g, x0, Yv(P.PLUME.successCm), x1, Yv(P.PLUME.successCm), COL.source, 1.5); g.setLineDash([]);
    text(g, "2 cm: reached", x1, Yv(P.PLUME.successCm) - 4, COL.ink, "right");
    for (const j of [0, 1]) {
        const col = good === j ? SRC.food : SRC.other;
        g.strokeStyle = col; g.lineWidth = 2; g.lineJoin = "round"; g.setLineDash(j === 0 ? [] : [5, 3]); path(g, i, 4, X, (k) => Yv(far[j][k])); g.setLineDash([]);
        g.fillStyle = col; g.beginPath(); g.arc(X(i), Yv(far[j][i]), 3.5, 0, 2 * Math.PI); g.fill();
        const right = X(i) < x1 - 90;
        text(g, `${SIDES[j]} ${far[j][i].toFixed(1)} cm`, X(i) + (right ? 7 : -7), Math.max(y1 + 10 + 12 * j, Yv(far[j][i]) - 7), good === j ? COL.ink : COL.dim, right ? "left" : "right");
    }
}
/** A walk's three views on the page's canvases (world, eye, gf): { draw(i), view }, the samples drawn in order from 0. The scales are the whole walk's, so nothing moves but the view from above. */
export function viewsOf(canvases, { plume, walk, good = null, canvasOf = makeCanvas }) {
    const c = [canvases.world, canvases.eye, canvases.gf], g = c.map((x) => x.getContext("2d")), size = c.map((x) => ({ w: x.width, h: x.height }));
    const view = new View(size[0].w, size[0].h), picture = pictureOf(plume, canvasOf), T = walk.trace;
    const far = [0, 1].map((j) => Float64Array.from({ length: walk.n }, (_, i) => D.farOf(T.x[i], T.y[i])[j]));
    const most = (a) => a.reduce((m, v) => (v > m ? v : m), 0), tops = Object.fromEntries(SMELL.map((r) => [r.f, topOf(most(T[r.f]))]));
    const top = topOf(1.15 * Math.max(most(far[0]), most(far[1])));
    let taken = 0;
    return { view, tops, top, far, draw(i) {
        while (taken <= i) { view.take(T.x[taken], T.y[taken]); taken++; }
        drawAbove(g[0], { ...size[0], view, picture, plume, walk, good, i }); drawSmell(g[1], { ...size[1], walk, i, tops }); drawDistance(g[2], { ...size[2], walk, good, i, far, top });
    } };
}

// ---- the act ---------------------------------------------------------------------------------------------------------------------------------------------
const b64Of = (parts) => { let s = ""; for (const p of parts) for (let i = 0; i < p.length; i += 0x8000) s += String.fromCharCode.apply(null, p.subarray(i, i + 0x8000)); return btoa(s); };
/** Day k's memory for one arm, when the act is played on its own: 15a's forage act, run here, as the registered run runs it. Returns { fly (the walker), odors, bad, good, forageMs }. */
export function memoryOf({ kit, k, arm, tryout = false, now = () => performance.now() }) {
    const a = D.armOf(arm), t0 = now();
    const fg = D.forageOf({ seed: D.lifeSeed(k, tryout), fly: D.flyFor(a, kit), nk: kit.circuit.nk });
    return { fly: D.walkerOf(a, kit, fg.memory.END), odors: fg.odors, bad: fg.bad, good: Y.goodOf(fg.bad), forageMs: now() - t0 };
}
/** The memory the day's own forage act left, as brain/flyDayForagePage.forageActOnPage hands it on (`ends`): its fly's connections, copied into a fresh fly of the act's own. */
export function memoryFromDay({ kit, arm, end }) {
    if (!end || !end.fly || !end.odors) throw new Error("flyDayFollowPage.memoryFromDay: end -- the forage act's { fly, odors, bad }");
    return { fly: Y.walkerFor(arm, kit, end.fly.w), source: end.fly.w, odors: end.odors, bad: end.bad, good: Y.goodOf(end.bad), forageMs: 0 };
}
/** Whether the walk left every connection as the forage act did -- the walker's own and the act's fly's alike (28.3's MEMORY). Null when the memory was not handed on by a day. */
export const memoryKeptOf = (m) => (!m.source ? null : !m.fly ? true : m.fly.w.every((v, i) => Object.is(v, m.source[i])));
/**
 * The walks in turn, in `plume` (11b's copy, or the gate's): each of `walks` is { k, j, arm, seed, sniffSeed, show (default true), every (default false) }. Each gets its memory (from `ends[k]`, the day's
 * own forage act, when there is one, else by running 15a's forage act here), is computed whole, then (show) shown a sample at a time on `canvases` ({ world, eye, gf }), or passed a sample at a time with
 * none. Returns { walks: [recordOf's fields + { computeMs, forageMs[, shown, early, draw, wallMs][, every] }] }: every, base64 of the bytes the sha256 is over (every sample, then the sniff bytes).
 * stop() ends the walk being shown before its next sample (early), and no walk after it begins.
 */
export async function followActOnPage({ plume, kit, walks, ends = null, canvases = null, pace = null, stop = null, onWalk = null, now = () => performance.now(), yieldEach = true,
    canvasOf = makeCanvas, tryout = false } = {}) {
    if (!plume || typeof plume.at !== "function") throw new Error("flyDayFollowPage.followActOnPage: plume -- the copy (flyDayPlumePage.loadCopy's plume)");
    if (!kit || !kit.circuit) throw new Error("flyDayFollowPage.followActOnPage: kit -- flyDayForage's kit (the forage act's circuit and teachers)");
    if (!Array.isArray(walks) || !walks.length) throw new Error("flyDayFollowPage.followActOnPage: walks -- at least one { k, j, arm, seed, sniffSeed }");
    const out = [];
    for (const { k, j, arm, seed, sniffSeed, show = true, every = false } of walks) {
        const m = ends && ends[k] ? memoryFromDay({ kit, arm, end: ends[k] }) : memoryOf({ kit, k, arm, tryout, now });
        const c0 = now(), walk = Y.walkOf(plume, { fly: m.fly, odors: m.odors, seed, sniffSeed, trace: true }), computeMs = now() - c0, parts = Y.partsOf(walk);
        const kept = memoryKeptOf(m);
        const rec = { ...Y.recordOf(walk, { k, j, arm, good: m.good, sha256: await sha256Of(parts) }), computeMs, forageMs: m.forageMs };
        if (kept !== null) rec.memoryKept = kept;   // the day handed its fly on: nothing the walk did may have moved a connection
        if (show) {
            const w0 = now(), views = canvases ? viewsOf(canvases, { plume, walk, good: m.good, canvasOf }) : null, draw = [];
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
/** The pace: 11b's, ten times the pace chosen (20.2), unchanged. */
export { paceOf };
/** The day's follow act, as flyDayCpuDay.dayOnCpu and flyDayWholePage.dayOnCard take it (`follow`): act({ k, kit, end, canvases, stop, now, yieldEach }) walks day k's walk with the memory the day's own
 *  forage act left, and returns { walk (its record), ticks (of the day's clock) }. tryout: 15a's try-out seeds on stage 3's try-out lives. */
export const dayFollowOf = ({ plume, kit, pace = null, tryout = false, canvasOf = makeCanvas }) => ({
    act: async ({ k, kit: kitDay = kit, end = null, canvases = null, stop = null, now = () => performance.now(), yieldEach = true }) => {
        const spec = Y.dayWalk(k, { tryout });
        const walk = (await followActOnPage({ plume, kit: kitDay, walks: [{ ...spec, show: true, every: false }], ends: end ? { [k]: end } : null,
            canvases, pace, stop, now, yieldEach, canvasOf, tryout })).walks[0];
        return { walk, ticks: Y.walkTicks(walk) };
    },
});
