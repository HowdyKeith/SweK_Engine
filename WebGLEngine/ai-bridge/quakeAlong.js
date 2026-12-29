// WebGLEngine/ai-bridge/quakeAlong.js -- 2026-12-29 -- ONE COMPUTER PLAYS QUAKE, OTHERS IN THE HOUSE RIDE ALONG: what the game says to its own picture is passed on to a headset or a phone, which draws it for itself. Keith: "2 through 6" (4: a friend rides along).
//   POST /quake/along/host?id=   records of the game that is played (ui/flyQuakeAlong.mjs), from the one page that plays -> { ok, watchers, say: [...] }
//   GET  /quake/along/watch      the same records as they come, those that are kept first, so one can come in at any time
//   POST /quake/along/say        { call: { o, n } }: a rider points and the fly is called there
// Under /quake, so whoever may have the game may have this: the owner's own network, on the bridge and on the secure door (ai-bridge/phoneDoor.js). Nothing is written down. Gate: tools/ship/flyQuakeAlong-selfcheck.mjs.
"use strict";
const { fromHere } = require("./fromHere.js");
const MOST = 6, POST = 5 * 1024 * 1024, KEPT = 4 * 1024 * 1024, BEHIND = 2 * 1024 * 1024, GONE = 5000;
const BEGIN = 1, KEEP = 2, PASS = 3;
function createAlong({ now = Date.now } = {}) {
    let host = "", seen = -1e12, kept = [], size = 0, say = []; const watchers = new Set(), three = (a) => Array.isArray(a) && a.length === 3 && a.every((v) => Number.isFinite(v) && Math.abs(v) < 1e5);
    /** Each record: its length in four bytes, its kind in one, and what is in it. null where that does not come out even. */
    function records(b) { const out = []; let at = 0; while (at < b.length) { if (at + 5 > b.length) return null; const n = b.readUInt32LE(at); if (!n || at + 4 + n > b.length || b[at + 4] < BEGIN || b[at + 4] > PASS) return null; out.push([b[at + 4], b.subarray(at, at + 4 + n)]); at += 4 + n; } return out; }
    const alive = () => now() - seen < GONE, body = (req, most, done) => { const parts = []; let n = 0; req.on("data", (d) => { n += d.length; if (n <= most) parts.push(d); }); req.on("end", () => done(n <= most ? Buffer.concat(parts) : null)); req.on("error", () => {}); };
    function serve(req, rest, res) {
        const [at, ask = ""] = String(rest).split("?"), said = (code, o) => { if (res.writableEnded) return; res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); }, no = (code, error) => { req.resume(); said(code, { ok: false, error }); };
        if (req.method === "GET" && at === "watch") { if (watchers.size >= MOST) return no(503, `${MOST} ride along already`); res.writeHead(200, { "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" }); if (res.flushHeaders) res.flushHeaders(); watchers.add(res); const off = () => watchers.delete(res); res.on("close", off); res.on("error", off); if (alive()) for (const k of kept) res.write(k); return; }
        if (req.method !== "POST") return no(404, "not here"); if (!fromHere(req)) return no(403, "not from this page");
        if (at === "say") return body(req, 500, (b) => { let d = null; try { d = JSON.parse(b); } catch (e) {} const c = d && d.call; if (!c || !three(c.o) || !three(c.n)) return said(400, { ok: false, error: "call it where?" }); if (!alive()) return said(409, { ok: false, error: "nobody plays" }); say = [...say.slice(-3), { call: { o: c.o, n: c.n } }]; said(200, { ok: true }); });
        if (at !== "host") return no(404, "not here"); const id = new URLSearchParams(ask).get("id") || ""; if (!/^[\w-]{8,40}$/.test(id)) return no(400, "who plays?"); if (id !== host && alive()) return no(409, "another page plays already");
        body(req, POST, (b) => {
            const all = b && records(b); if (!all) return said(400, { ok: false, error: "that is not a game" }); if (id !== host) { if (alive()) return said(409, { ok: false, error: "another page plays already" }); host = id; kept = []; size = 0; say = []; } seen = now();
            for (const [kind, r] of all) { if (kind === BEGIN) { kept = []; size = 0; } if (kind !== PASS) { size += r.length; if (size > KEPT) return said(413, { ok: false, error: "this level said too much" }); kept.push(Buffer.from(r)); } }
            if (b.length) for (const w of watchers) { if (w.writableLength > BEHIND) { w.destroy(); watchers.delete(w); } else w.write(b); } said(200, { ok: true, watchers: watchers.size, say: say.splice(0) });
        });
    }
    return { serve, get watchers() { return watchers.size; }, get kept() { return size; } };
}
module.exports = { createAlong };
