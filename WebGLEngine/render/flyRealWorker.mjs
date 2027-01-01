// WebGLEngine/render/flyRealWorker.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealRun-selfcheck.mjs
//
// FETCHES AND BUILDS THE REAL FLY OFF THE PAGE'S OWN THREAD (registered first: docs/fly-real.md). The avatar is a frame of the same origin as the page that hosts it, and such frames usually share one
// thread, so half a second of unpacking there would freeze the host. This worker does it and hands the finished arrays over; nothing is copied.
//
//   in:   { json, bin, bristles, fly }  the two addresses, how the bristles are grown (growBristles's options, or false for none), and "male" for him (render/flyRealMale.mjs, asked for only then)
//         and `thin`, the address of the thin lists of triangles (render/flyRealThin.bin), or nothing for the full ones alone; a fly whose lists do not come is drawn from the full ones
//   out:  { begun: true } at once, and then { ok: true, rig, skin, wings, hair, noise, ms }   or   { ok: false, why }
import { decodeFly, buildSkin, buildWings, growBristles, noiseBlock } from "./flyRealMesh.mjs";
import { unpackLists, halfHairs } from "./flyRealThin.mjs";

const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async ({ data }) => {
    self.postMessage({ begun: true });   // a page that is about to be busy waits for this: a browser starts a worker with the page's own thread
    try {
        const t0 = performance.now(), few = data.thin ? get(data.thin, "arrayBuffer").catch(() => null) : null, [json, buffer] = await Promise.all([get(data.json, "json"), get(data.bin, "arrayBuffer")]), t1 = performance.now(), hers = decodeFly(json, buffer), who = data.fly === "male" ? (await import("./flyRealMale.mjs")).maleOf(json, hers) : { json, fly: hers };
        const skin = buildSkin(who.json, who.fly, { surface: who.surface }), wings = buildWings(who.json, who.fly), hair = data.bristles === false ? null : growBristles(who.json, who.fly, { ...(data.bristles || {}), extra: who.extra }), noise = noiseBlock(), lists = await few; let why = data.thin && !lists ? "the thin lists did not come" : "";
        if (lists) try { Object.assign(skin, unpackLists(lists, skin)); if (hair) Object.assign(hair, halfHairs(hair)); } catch (e) { why = String((e && e.message) || e).slice(0, 200); }
        const rig = { bodies: who.json.bodies, feet: who.json.feet, shapes: who.json.shapes, bin: who.json.bin, size: who.json.size }, move = [noise.buffer]; for (const p of [skin, wings, hair]) if (p) for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) move.push(v.buffer);
        self.postMessage({ ok: true, rig, skin, wings, hair, noise, thinWhy: why, ms: { fetch: t1 - t0, build: performance.now() - t1, began: performance.timeOrigin + t0, sent: performance.timeOrigin + performance.now() } }, move);
    } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
