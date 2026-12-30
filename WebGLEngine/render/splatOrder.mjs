// WebGLEngine/render/splatOrder.mjs -- the back-to-front order of a large scan, worked out off the main thread, and a scan's splats kept on the card
//
// 2026-12-30. A scan is drawn back to front, so whenever the camera moves its splats have to be put in order again. Both WebGL2 renderers (engine/SplatRenderer.js, render/SplatRenderer.js) sorted on the main thread, copied every splat's
// position, size, color, opacity and turn into that order and sent all of it to the card: with 500,000 splats 72 ms a frame on a GTX 1080, 19 of them the card's. Now the splats lie on the card once, in a texture (packSplats), a frame sends only the
// order, one number a splat, and above ASIDE splats that order is made in a worker (render/splatOrderWorker.mjs) while the last one is drawn. So in quick motion the order is a frame or two old, and when the camera stops it is the exact one.
// Without workers, or when one fails, the renderers sort on the main thread as before.
//
// Gate: render/splatOrder-selfcheck.mjs.
"use strict";
import { radixSortIndices, makeSortScratch } from "./splatSort.mjs";

/** From this many splats on the order is made in a worker. Under it a sort takes about 2 ms, and the picture is never behind. */
export const ASIDE = 60000;
/** Texels in a row of the splats' texture, and texels a splat. */
export const ROW = 4096, TEXELS = 4;

/** Sort keys, the farthest first: by distance from an eye { cam, at, scale }, the cloud standing at `at` in that scale, or along a view's own axis { view } (a column-major matrix). As the renderers' own loops have them, bit for bit. */
export function depthKeys(pos, keys, { cam, at, scale, view }) {
    const n = keys.length;
    if (view) { const a = view[2], b = view[6], c = view[10], d = view[14]; for (let i = 0; i < n; i++) keys[i] = a * pos[i * 3] + b * pos[i * 3 + 1] + c * pos[i * 3 + 2] + d; return keys; }
    const [cx, cy, cz] = cam, [ox, oy, oz] = at;
    for (let i = 0; i < n; i++) { const dx = pos[i * 3] * scale + ox - cx, dy = pos[i * 3 + 1] * scale + oy - cy, dz = pos[i * 3 + 2] * scale + oz - cz; keys[i] = -(dx * dx + dy * dy + dz * dz); }
    return keys;
}

/** The worker's side: positions once, then one order for each question. Returns answer(message) -> { order } or null. */
export function orderer() {
    let pos = null, keys, scratch;
    return (m) => {
        if (m.positions) { pos = m.positions; keys = new Float32Array(m.count); scratch = makeSortScratch(m.count); return null; }
        const order = m.back ? new Uint32Array(m.back) : new Uint32Array(keys.length); radixSortIndices(depthKeys(pos, keys, m.from), order, scratch); return { order };
    };
}

/** Asks a worker for orders: one question at a time, and of those that come while it works only the last. */
export class SplatOrder {
    constructor(positions, count, start = () => new Worker(new URL("./splatOrderWorker.mjs", import.meta.url), { type: "module" })) {
        Object.assign(this, { dead: false, busy: false, asked: 0, _void: false, _next: null, _new: null, _back: [] });
        try {
            const w = this._worker = start(), copy = positions.slice(0, count * 3);
            w.onmessage = ({ data }) => { if (this.dead) return; this.busy = false; if (this._void) { this._void = false; this.give(data.order); } else { this.give(this._new); this._new = data.order; } if (this._next) { const f = this._next; this._next = null; this.ask(f); } };
            w.onerror = (e) => { e.preventDefault?.(); this.dispose(); };
            w.postMessage({ positions: copy, count }, [copy.buffer]);
        } catch { this.dispose(); }
    }
    ask(from) {
        if (this.dead) return;
        if (this.busy) { this._next = from; return; }
        const back = this._back.pop(); this.busy = true; this.asked++;
        this._worker.postMessage({ from, back }, back ? [back] : []);
    }
    /** The newest order that has come since the last call, or null. Give the one it replaces back with give(). */
    take() { const o = this._new; this._new = null; return o; }
    give(order) { if (order && order.buffer.byteLength && this._back.length < 2) this._back.push(order.buffer); }
    /** The order was made elsewhere meanwhile: an answer that has not arrived is for a place the camera has left. */
    forget() { this._next = null; this.give(this._new); this._new = null; this._void = this.busy; }
    /** Nothing asked that has not been answered and taken. */
    get settled() { return !this.busy && !this._next && !this._new; }
    dispose() { this.dead = true; this.busy = false; this._next = this._new = null; this._back = []; try { this._worker?.terminate(); } catch { /* it never ran */ } this._worker = null; }
}

/** Four texels a splat: x y z opacity; sizes and 0; the turn; r g b 0. RGBA32F, ROW wide. */
export function packSplats({ count, positions: p, scales: s, colors: c, opacities: o, quats: q }) {
    const height = Math.max(1, Math.ceil(count * TEXELS / ROW)), data = new Float32Array(ROW * height * 4);
    for (let i = 0; i < count; i++) { const t = i * 16, a = i * 3, b = i * 4;
        data[t] = p[a]; data[t + 1] = p[a + 1]; data[t + 2] = p[a + 2]; data[t + 3] = o[i];
        data[t + 4] = s[a]; data[t + 5] = s[a + 1]; data[t + 6] = s[a + 2];
        data[t + 8] = q[b]; data[t + 9] = q[b + 1]; data[t + 10] = q[b + 2]; data[t + 11] = q[b + 3];
        data[t + 12] = c[a]; data[t + 13] = c[a + 1]; data[t + 14] = c[a + 2]; }
    return { data, width: ROW, height };
}
/** The shader's side: splatTexel(splat, 0 to 3). */
export const SPLAT_GLSL = `
uniform highp sampler2D u_splats;
vec4 splatTexel(uint i, int k) { int t = int(i) * ${TEXELS} + k; return texelFetch(u_splats, ivec2(t % ${ROW}, t / ${ROW}), 0); }`;

/** That texture on the card. Past the card's own limit it throws, and says how many splats fit. */
export function splatTexture(gl, packed) {
    const most = gl.getParameter(gl.MAX_TEXTURE_SIZE); if (packed.height > most) throw new Error(`this graphics card holds ${Math.floor(most * ROW / TEXELS).toLocaleString("en-US")} splats at most`);
    const t = gl.createTexture(), was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [["MIN_FILTER", "NEAREST"], ["MAG_FILTER", "NEAREST"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, packed.width, packed.height, 0, gl.RGBA, gl.FLOAT, packed.data); gl.bindTexture(gl.TEXTURE_2D, was);
    return t;
}
