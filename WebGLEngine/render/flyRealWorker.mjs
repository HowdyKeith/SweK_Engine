// WebGLEngine/render/flyRealWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealRun-selfcheck.mjs
//
// FETCHES AND BUILDS THE REAL FLY OFF THE PAGE'S OWN THREAD (registered first: docs/fly-real.md). The avatar is a frame of the same origin as the page that hosts it, and such frames usually share one
// thread, so half a second of unpacking there would freeze the host. This worker does it and hands the finished arrays over; nothing is copied.
//
//   in:   { json, bin, bristles, fly }  the two addresses, how the bristles are grown (growBristles's options, or false for none), and "male" for him (render/flyRealMale.mjs, asked for only then)
//   out:  { ok: true, rig, skin, wings, hair, noise, ms }   or   { ok: false, why }
import { decodeFly, buildSkin, buildWings, growBristles, noiseBlock } from "./flyRealMesh.mjs";

const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async ({ data }) => {
    try {
        const t0 = performance.now(), [json, buffer] = await Promise.all([get(data.json, "json"), get(data.bin, "arrayBuffer")]), t1 = performance.now(), hers = decodeFly(json, buffer), who = data.fly === "male" ? (await import("./flyRealMale.mjs")).maleOf(json, hers) : { json, fly: hers };
        const skin = buildSkin(who.json, who.fly, { surface: who.surface }), wings = buildWings(who.json, who.fly), hair = data.bristles === false ? null : growBristles(who.json, who.fly, { ...(data.bristles || {}), extra: who.extra }), noise = noiseBlock();
        const rig = { bodies: who.json.bodies, feet: who.json.feet, shapes: who.json.shapes, bin: who.json.bin, size: who.json.size }, move = [noise.buffer]; for (const p of [skin, wings, hair]) if (p) for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) move.push(v.buffer);
        self.postMessage({ ok: true, rig, skin, wings, hair, noise, ms: { fetch: t1 - t0, build: performance.now() - t1 } }, move);
    } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
