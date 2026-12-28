// WebGLEngine/world/townFlyStandWorker.mjs -- 2026-12-27 -- fetches the big fly of Avatar Town and makes it ready (world/townFlyStand.mjs) off the page's thread, for it takes about a second. Gate: tools/ship/townFlyStand-selfcheck.mjs.
import { standing, pair } from "./townFlyStand.mjs"; import { EYES } from "../ui/flyTv.mjs";
const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[how](); };
self.onmessage = async () => {
    try { const [json, buffer] = await Promise.all([get("/vendor/flybody/fly.json", "json"), get("/vendor/flybody/fly.bin", "arrayBuffer")]), fly = standing(json, buffer), e = fly.eyes; e.pair = pair(e.dirs, e.sides, EYES); const move = []; for (const g of [fly.body, fly.mid, fly.thin, fly.far, fly.lump, fly.few, fly.hair, ...fly.wings.flatMap((w) => [w.film, w.veins, w.few]), e]) for (const v of Object.values(g)) if (ArrayBuffer.isView(v)) move.push(v.buffer); self.postMessage({ ok: true, fly }, move); } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e).slice(0, 300) }); }
};
