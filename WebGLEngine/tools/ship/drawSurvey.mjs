// WebGLEngine/tools/ship/drawSurvey.mjs -- Round DS (docs/distant-sprites.md): how many models does a page draw in a frame?
//
// `drawCounter` goes into a page before the page's own code and counts what it asks the graphics card to draw, frame by frame: WebGL draw* (and the multi-draw extension) and WebGPU draw*. It draws nothing and changes no
// argument. `busiest` picks a page's busiest frame and `ruleOf` applies the registered rule. Not seen by it: drawing done in a worker (flagged), and how many instances an indirect draw has (counted as calls, flagged).
// The command is drawSurveyCmd.mjs, the gate drawSurvey-selfcheck.mjs.
"use strict";
export const REPEAT = 8, FRAME_SHARE_MS = 4, HEAVY_TRIANGLES = 2e6;

/** Runs inside the page (addInitScript). Leaves window.__draws = { frames, best, worker, indirect }: best is the frame with most calls, { calls, triangles, repeated, repeatedTriangles, sameCount, top }. */
export function drawCounter(REPEAT) {
    if (window.__draws) return;
    const D = window.__draws = { frames: 0, best: null, worker: false, indirect: 0, last: null };
    let now = new Map(), calls = 0, stamp = -1, ids = new WeakMap(), next = 1;
    const idOf = (o) => { if (!o) return 0; let i = ids.get(o); if (!i) ids.set(o, i = next++); return i; };
    const tris = (mode, count) => (mode === 4 ? Math.floor(count / 3) : mode === 5 || mode === 6 ? Math.max(0, count - 2) : 0);
    const note = (key, count, t, inst) => { calls++; const r = now.get(key); if (r) { r.n++; r.t += t * inst; r.i += inst; } else now.set(key, { n: 1, t: t * inst, i: inst, count }); };
    const close = () => {
        if (!calls) return; D.frames++;
        const f = { calls, triangles: 0, repeated: 0, repeatedTriangles: 0, sameCount: 0, top: [] }, by = new Map();
        for (const r of now.values()) { f.triangles += r.t; if (r.n >= REPEAT) f.repeated += r.n; if (r.i >= REPEAT) f.repeatedTriangles += r.t; by.set(r.count, (by.get(r.count) || 0) + r.n); }
        for (const n of by.values()) if (n >= REPEAT) f.sameCount += n;
        if (!D.best || f.calls > D.best.calls) { f.top = [...now.values()].sort((a, b) => b.n - a.n).slice(0, 4).map((r) => [r.n, r.count, r.i]); D.best = f; }
        D.last = f; now = new Map(); calls = 0;
    };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => { if (t !== stamp) { stamp = t; close(); } return cb(t); });
    window.__drawsClose = close;

    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
        if (!C) continue;
        const P = C.prototype, wrap = (name, f) => { const was = P[name]; if (was) P[name] = function (...a) { f(this, a); return was.apply(this, a); }; };
        const st = new WeakMap(), of = (gl) => { let s = st.get(gl); if (!s) st.set(gl, s = { vao: null, buf: null, ptr: null, idx: null }); return s; };
        wrap("bindVertexArray", (gl, a) => { of(gl).vao = a[0]; });
        wrap("bindBuffer", (gl, a) => { const s = of(gl); if (a[0] === 34962) s.buf = a[1]; else if (a[0] === 34963) s.idx = a[1]; });
        wrap("vertexAttribPointer", (gl) => { const s = of(gl); s.ptr = s.buf; });
        const key = (gl, count, at) => { const s = of(gl); return `${s.vao ? "v" + idOf(s.vao) : `b${idOf(s.ptr)}/${idOf(s.idx)}`}|${count}|${at}`; };
        wrap("drawArrays", (gl, [m, at, n]) => note(key(gl, n, at), n, tris(m, n), 1));
        wrap("drawElements", (gl, [m, n, , at]) => note(key(gl, n, at), n, tris(m, n), 1));
        wrap("drawRangeElements", (gl, [m, , , n, , at]) => note(key(gl, n, at), n, tris(m, n), 1));
        wrap("drawArraysInstanced", (gl, [m, at, n, k]) => note(key(gl, n, at), n, tris(m, n), k));
        wrap("drawElementsInstanced", (gl, [m, n, , at, k]) => note(key(gl, n, at), n, tris(m, n), k));
        const ext = P.getExtension, seen = new WeakSet();
        P.getExtension = function (name) {
            const e = ext.call(this, name), gl = this; if (!e || seen.has(e)) return e; seen.add(e);
            if (/multi_draw$/i.test(name)) for (const [fn, cAt] of [["multiDrawArraysWEBGL", 3], ["multiDrawElementsWEBGL", 1], ["multiDrawArraysInstancedWEBGL", 3], ["multiDrawElementsInstancedWEBGL", 1]]) { const was = e[fn]; if (was) e[fn] = function (...a) { let t = 0; const k = a[a.length - 1], c = a[cAt], o = a[cAt + 1] || 0; for (let i = 0; i < k; i++) t += tris(a[0], c[o + i]); note(key(gl, -1, fn), -1, t, 1); return was.apply(e, a); }; }
            if (/instanced_arrays$/i.test(name)) for (const [fn, nAt, kAt] of [["drawArraysInstancedANGLE", 2, 3], ["drawElementsInstancedANGLE", 1, 4]]) { const was = e[fn]; if (was) e[fn] = function (...a) { note(key(gl, a[nAt], 0), a[nAt], tris(a[0], a[nAt]), a[kAt]); return was.apply(e, a); }; }
            if (/vertex_array_object$/i.test(name)) { const was = e.bindVertexArrayOES; e.bindVertexArrayOES = function (v) { of(gl).vao = v; return was.call(e, v); }; }
            return e;
        };
    }
    for (const C of [window.GPURenderPassEncoder, window.GPURenderBundleEncoder]) {
        if (!C) continue;
        const P = C.prototype, st = new WeakMap(), of = (p) => { let s = st.get(p); if (!s) st.set(p, s = { v: [], i: 0, list: [] }); return s; }, wrap = (name, f) => { const was = P[name]; if (was) P[name] = function (...a) { f(this, a); const r = was.apply(this, a); if (name === "finish") bundles.set(r, of(this).list); return r; }; };
        const say = C === window.GPURenderBundleEncoder ? (p, ...a) => of(p).list.push(a) : (p, ...a) => note(...a), key = (p, n) => { const s = of(p); return `g${s.v.join(",")}/${s.i}|${n}`; };
        wrap("setVertexBuffer", (p, a) => { of(p).v[a[0]] = idOf(a[1]) + "@" + (a[2] || 0); });
        wrap("setIndexBuffer", (p, a) => { of(p).i = idOf(a[0]) + "@" + (a[2] || 0); });
        wrap("draw", (p, [n, k = 1]) => say(p, key(p, n), n, Math.floor(n / 3), k));
        wrap("drawIndexed", (p, [n, k = 1, at = 0]) => say(p, key(p, n) + "|" + at, n, Math.floor(n / 3), k));
        for (const fn of ["drawIndirect", "drawIndexedIndirect"]) wrap(fn, (p) => { D.indirect++; say(p, key(p, "ind"), -2, 0, 1); });
        wrap("executeBundles", (p, [list]) => { for (const b of list) for (const a of bundles.get(b) || []) note(...a); });
        wrap("finish", () => {});
    }
    var bundles = new WeakMap();
    const off = window.HTMLCanvasElement?.prototype, was = off?.transferControlToOffscreen; if (was) off.transferControlToOffscreen = function () { D.worker = true; return was.call(this); };
}

/** The busiest frame over a page's frames (the page and its iframes, each with its own counter), or null when nothing was drawn. */
export const busiest = (list) => list.filter((d) => d && d.best).reduce((m, d) => (!m || d.best.calls > m.best.calls ? d : m), null);

/** The registered rule for one page: { calls, repeated, cost (ms), limitedByCalls, heavy }. usPerCall: the measured price of one call. */
export function ruleOf(best, usPerCall) {
    const cost = best.repeated * usPerCall / 1000;
    return { cost, limitedByCalls: cost >= FRAME_SHARE_MS, heavy: best.repeatedTriangles >= HEAVY_TRIANGLES };
}
/** Least-squares slope of (copies, milliseconds) in microseconds a copy. */
export function slopeUs(points) { const n = points.length, mx = points.reduce((s, p) => s + p[0], 0) / n, my = points.reduce((s, p) => s + p[1], 0) / n; return 1000 * points.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / points.reduce((s, p) => s + (p[0] - mx) ** 2, 0); }
