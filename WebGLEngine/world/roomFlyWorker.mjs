// WebGLEngine/world/roomFlyWorker.mjs -- 2026-12-27 -- fetches the fly of your room's walls and makes it ready (world/roomFlyBody.mjs) off the page's thread. Gate: tools/ship/roomFly-selfcheck.mjs.
import { bodyOf } from "./roomFlyBody.mjs";
const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async () => {
    try { const [json, buffer] = await Promise.all([get("/vendor/flybody/fly.json", "json"), get("/vendor/flybody/fly.bin", "arrayBuffer")]), fly = bodyOf(json, buffer), move = []; for (const g of [fly.skin, ...fly.wings.flatMap((w) => [w.film, w.veins])]) for (const v of Object.values(g)) move.push(v.buffer); self.postMessage({ ok: true, fly }, move); }
    catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
