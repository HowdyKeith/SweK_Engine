// WebGLEngine/world/flyAliveWorker.mjs -- 2026-12-29 -- fetches the fly's model and makes it ready with its joints (world/flyAlive.mjs) off the page's thread. Gate: tools/ship/flyViews-selfcheck.mjs.
import { lighter, partsOf } from "./flyAlive.mjs";
const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async () => {
    try { const [json, buffer] = await Promise.all([get("/vendor/flybody/fly.json", "json"), get("/vendor/flybody/fly.bin", "arrayBuffer")]), parts = partsOf(json, buffer); parts.light = lighter(parts, 0.06).solid; self.postMessage({ ok: true, json, parts }, Object.values(parts).flatMap((g) => Object.values(g).map((a) => a.buffer))); } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
