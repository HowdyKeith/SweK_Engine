// WebGLEngine/render/flyRealWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealRun-selfcheck.mjs
//
// FETCHES AND BUILDS THE REAL FLY OFF THE PAGE'S OWN THREAD (registered first: docs/fly-real.md). The avatar is a frame of the same origin as the page that hosts it, and such frames usually share one
// thread, so half a second of unpacking there would freeze the host. This worker does it and hands the finished arrays over; nothing is copied.
//
//   in:   { json, bin, bristles }      the two addresses, and how the bristles are grown (growBristles's options, or false for none)
//   out:  { ok: true, rig, skin, wings, hair, noise, ms }   or   { ok: false, why }
import { decodeFly, buildSkin, buildWings, growBristles, noiseBlock } from "./flyRealMesh.mjs";

const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async ({ data }) => {
    try {
        const t0 = performance.now(), [json, buffer] = await Promise.all([get(data.json, "json"), get(data.bin, "arrayBuffer")]), t1 = performance.now(), fly = decodeFly(json, buffer);
        const skin = buildSkin(json, fly), wings = buildWings(json, fly), hair = data.bristles === false ? null : growBristles(json, fly, data.bristles || {}), noise = noiseBlock();
        const rig = { bodies: json.bodies, feet: json.feet, shapes: json.shapes, bin: json.bin }, move = [noise.buffer]; for (const p of [skin, wings, hair]) if (p) for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) move.push(v.buffer);
        self.postMessage({ ok: true, rig, skin, wings, hair, noise, ms: { fetch: t1 - t0, build: performance.now() - t1 } }, move);
    } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
