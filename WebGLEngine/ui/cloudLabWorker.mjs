// WebGLEngine/ui/cloudLabWorker.mjs -- 2027-01-02 -- THE TOWNS' REAL CLOUDS, DRAWN BESIDE THE PAGE, so that they begin without a stop. Registered first: docs/rain-skies.md section 5. Gate: tools/ship/cloudLabSky-selfcheck.mjs.
//
// vendor/cloud-lab stays byte for byte, so what it needs is done between it and WebGL. Every page and worker shares one graphics process; a long wait in it stops the page too, though the worker has a thread of its own. So
//   1  all shader programs are asked for at once and not touched until the browser says they are done (gather, compile)
//   2  while a new cloud or a new light is worked out, the worker waits for the card after every four slices, and the page's frames fit in between (gentle)
//   3  and where the browser draws with Direct3D those four are drawn one by one (oneByOne). It makes a program ready ahead for its first output only; a draw to four outputs is compiled again, half a second in which everybody waits (section 6)
//   openClouds(canvas)     cloud-lab's renderer with both, and parts: how many ms each part took
//   cloudThread(post)      the worker's end: { open, split }, { draw, id }  ->  { ready, parts }, { id, picture, ms, slices }, { error, id }
"use strict";

const ENGINE = "../vendor/cloud-lab/engine/index.mjs", GATHERED = new Error("gathered");
/** The sources of every program an engine makes before its first texture, as [vertex, fragment], read by letting it talk to nobody. `like`: a WebGL context, for its numbers. */
export async function gather(create, like) {
    const pairs = [], nobody = { createTexture() { throw GATHERED; }, createShader: (type) => ({ type }), shaderSource(s, src) { s.src = src; }, createProgram: () => ({}), attachShader(p, s) { p[s.type === like.VERTEX_SHADER ? 0 : 1] = s.src; }, linkProgram(p) { pairs.push([p[0], p[1]]); }, getShaderParameter: () => true, getProgramParameter: (p, what) => (what === like.ACTIVE_UNIFORMS ? 0 : true) };
    const gl = new Proxy(nobody, { get: (o, k) => (k in o ? o[k] : typeof like[k] === "number" ? like[k] : () => null) });
    try { await create({ getContext: () => gl }); } catch (e) { if (e !== GATHERED) throw e; } return pairs;
}
/** The programs, asked for all at once; resolves when the browser says that they are done, or at once where it cannot say. A Map from the two sources to the program. */
export async function compile(gl, pairs, rest = (ms) => new Promise((r) => setTimeout(r, ms))) {
    const ext = gl.getExtension("KHR_parallel_shader_compile"), made = new Map(); for (const pair of pairs) { const p = gl.createProgram(); pair.forEach((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); }); made.set(pair.join("\u0000"), p); }
    for (const p of made.values()) gl.linkProgram(p); gl.flush(); if (ext) for (const p of made.values()) while (!gl.isContextLost() && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await rest(8); return made;
}
/** Does this browser draw with Direct3D? */
export const oneByOne = (gl) => { const x = gl.getExtension("WEBGL_debug_renderer_info"); return /direct3d/i.test(String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || "")); };
/** The context as the engine sees it: a program it asks for is the one made before, after every draw of four slices the card is waited for; with `split` it is four draws of one. `slice(ms)` hears how long each four took. */
export function gentle(gl, made, slice = () => {}, clock = () => performance.now(), split = true) {
    let baking = false, now = null, layers = []; const FIRST = gl.COLOR_ATTACHMENT0, px = new Uint8Array(4), real = (p) => p && p.real, own = {
        createShader: (type) => ({ type }), shaderSource(s, src) { s.src = src; }, compileShader() {}, getShaderParameter: () => true, getShaderInfoLog: () => "", deleteShader() {},
        createProgram: () => ({ src: [], real: null }), attachShader(p, s) { p.src[s.type === gl.VERTEX_SHADER ? 0 : 1] = s.src; }, linkProgram(p) { p.real = made.get(p.src.join("\u0000")) || null; }, getProgramParameter: (p, what) => (p.real ? gl.getProgramParameter(p.real, what) : what === gl.LINK_STATUS ? false : 0),
        getProgramInfoLog: (p) => (p.real ? gl.getProgramInfoLog(p.real) + (gl.getAttachedShaders(p.real) || []).map((s) => gl.getShaderInfoLog(s) || "").join(" ") : "this program was not made ready"), getActiveUniform: (p, i) => gl.getActiveUniform(p.real, i), getUniformLocation(p, n) { const at = gl.getUniformLocation(p.real, n); if (n === "slice") p.slice = { at, v: 0 }; return at; }, uniform1f(at, v) { if (now && now.slice && at === now.slice.at) now.slice.v = v; gl.uniform1f(at, v); }, useProgram(p) { now = p; gl.useProgram(real(p) || null); }, deleteProgram: (p) => gl.deleteProgram(real(p) || null),
        framebufferTextureLayer(t, which, ...a) { baking = true; layers[which - FIRST] = a; if (!split || which === FIRST) gl.framebufferTextureLayer(t, which, ...a); }, drawBuffers(all) { layers = []; gl.drawBuffers(split ? [FIRST] : all); }, bindFramebuffer(t, f) { if (!f) baking = false; gl.bindFramebuffer(t, f); },
        drawArrays(...a) { if (!baking) return gl.drawArrays(...a); const t = clock(), from = now.slice.v; if (!split) gl.drawArrays(...a); else layers.forEach((l, i) => { gl.framebufferTextureLayer(gl.FRAMEBUFFER, FIRST, ...l); gl.uniform1f(now.slice.at, from + i); gl.drawArrays(...a); }); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); slice(clock() - t); },
    };
    const kept = new Map(); return new Proxy(own, { get(o, k) { if (k in o) return o[k]; const v = gl[k]; if (typeof v !== "function") return v; if (!kept.has(k)) kept.set(k, v.bind(gl)); return kept.get(k); } });
}
export async function openClouds(canvas, { load = () => import(ENGINE), slice, split } = {}) {
    const clock = () => performance.now(), parts = {}; let was = clock(); const part = (name) => { const t = clock(); parts[name] = t - was; was = t; }, { createCloudRenderer: create } = await load();
    const gl = canvas.getContext("webgl2", { alpha: false, depth: false, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); if (!gl) throw new Error("Cloud Lab needs WebGL 2"); const pairs = await gather(create, gl); part("read");
    const made = await compile(gl, pairs); part("compile"); const soft = gentle(gl, made, slice, undefined, split === undefined ? oneByOne(gl) : split), draws = await create({ get width() { return canvas.width; }, get height() { return canvas.height; }, getContext: () => soft }); part("create"); return { draws, parts };
}
/** What the worker does with each message. */
export function cloudThread(post, { canvas = (n) => new OffscreenCanvas(n, n), open = openClouds, clock = () => performance.now() } = {}) {
    let it = null, eye = null, slices = []; const sorry = (e, id) => post({ error: String((e && e.message) || e).slice(0, 300), id });
    return async (m) => { try {
        if (m.open) { eye = canvas(m.open); eye.addEventListener && eye.addEventListener("webglcontextlost", () => sorry("the graphics card took its picture away")); it = await open(eye, { split: m.split, slice: (ms) => { slices.push(ms); } }); return post({ ready: true, parts: it.parts }); }
        slices = []; const t = clock(); it.draws.draw(...m.draw); const picture = eye.transferToImageBitmap(); post({ id: m.id, picture, ms: clock() - t, slices }, [picture]);
    } catch (e) { sorry(e, m.id); } };
}
if (typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope) { const take = cloudThread((m, move) => postMessage(m, move || [])); addEventListener("message", (e) => take(e.data)); }
