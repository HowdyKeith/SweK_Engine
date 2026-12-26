// WebGLEngine/tools/ship/fakeRoku.mjs -- 2026-12-25 -- A PRETENDED ROKU, for the gates of ai-bridge/rokuTv.js and hlsLive.js.
//
// There is no Roku where this was made. So here is a small server that answers as Roku's page on its remote control says a Roku does: what it is, which channels it has, what its player is doing. It opens the channel
// it is told to open, and that channel comes for what it was given, as a player does: a film a piece at a time by its byte ranges; a live list again and again, and every piece that is new on it, until the list says that
// it is over. The code under test calls it by an address of a home network, as it would a real one; only the dialling is turned to this computer (`dialTo`). `house` is the engine's own door around it.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), R = require(path.join(ENG, "ai-bridge/rokuTv.js")), { createTownClips } = require(path.join(ENG, "ai-bridge/townClips.js"));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await wait(8); } return false; };
export const get = (url, h = {}, method = "GET") => new Promise((yes, no) => { const r = http.request(url, { method, headers: h }, (s) => { const b = []; s.on("data", (c) => b.push(c)); s.on("end", () => yes({ code: s.statusCode, h: s.headers, b: Buffer.concat(b) })); s.on("error", no); }); r.on("error", no); r.end(); });
export const about = (name, more = "", power = "PowerOn") => `<?xml version="1.0" encoding="UTF-8" ?>\n<device-info>\n<udn>x</udn><model-name>Roku Express</model-name><friendly-device-name>${name}</friendly-device-name><user-device-name>${name}</user-device-name><power-mode>${power}</power-mode>${more}</device-info>`;
export const appsXml = (l) => `<?xml version="1.0"?><apps>${l.map(([id, name]) => `<app id="${id}" type="appl" version="1.3.0">${name}</app>`).join("")}</apps>`;
/** What a live list says: { from, pieces: [{ name, seconds }], over, start, target }. Pure. */
export function listOf(text) { const l = text.split("\n"), num = (re) => { const m = re.exec(text); return m ? +m[1] : null; }, pieces = []; l.forEach((x, i) => { const m = /^#EXTINF:([\d.]+),/.exec(x); if (m) pieces.push({ name: l[i + 1], seconds: +m[1] }); }); return { from: num(/MEDIA-SEQUENCE:(\d+)/), target: num(/TARGETDURATION:(\d+)/), start: num(/TIME-OFFSET=(-?[\d.]+)/), pieces, over: /#EXT-X-ENDLIST/.test(text) }; }

/** A Roku. `plays`: how long a film lasts on it, in ms; `comes`: whether its channel comes for what it is given; `every`: how often it looks at a live list again. */
export async function roku({ name = "Den &amp; Bar", apps = [["12", "Netflix"], ["782875", "Media Assistant"]], more = "", shut = false, noQuery = false, comes = true, plays = 120, every = 15, error = false, silent = false, power = "PowerOn" } = {}) {
    const me = { log: [], open: "", state: "none", film: null, apps, comes, shut, live: null }; const xml = (r, s, code = 200) => { r.writeHead(code, { "Content-Type": "text/xml" }); r.end(s); };
    /** The channel with a live list: it has seen all of it when nothing is left and the list is closed. */
    async function follow(at) {
        const L = (me.live = { list: null, code: 0, got: new Map(), missed: [], looks: 0 }), mine = me.open, here = () => me.open === mine && me.live === L;
        while (here()) { const a = await get(at); L.code = a.code; L.looks++; if (a.code !== 200) { if (here()) me.state = L.got.size ? "close" : "bad"; return; } const l = (L.list = listOf(a.b.toString())); L.type = a.h["content-type"]; for (const p of l.pieces) if (here() && !L.got.has(p.name)) { const b = await get(at.replace(/[^/]+$/, p.name)); if (b.code === 200) L.got.set(p.name, b.b); else L.missed.push(p.name); if (here()) me.state = "play"; } if (l.over) { await wait(every); if (here()) me.state = plays ? "close" : "play"; return; } await wait(every); }
    }
    const srv = http.createServer(async (q, r) => {
        me.log.push(`${q.method} ${q.url}`); const p = q.url.split("?")[0]; if (silent) return; if (p === "/query/device-info") return xml(r, about(name, more, power)); if (me.shut) return xml(r, "", 403);
        if (p === "/query/apps") return xml(r, appsXml(me.apps)); if (p === "/query/active-app") return xml(r, `<active-app>${me.open ? `<app id="${me.open}">x</app>` : "<app>Roku</app>"}</active-app>`);
        if (p === "/query/media-player") return noQuery ? xml(r, "", 404) : xml(r, `<player error="${me.state === "bad"}" state="${me.state === "bad" ? "close" : me.state}">${me.open ? `<plugin bandwidth="1 bps" id="${me.other || me.open}" name="x"/>` : ""}<position>6916 ms</position><duration>40000 ms</duration><is_live>false</is_live></player>`);
        if (p === "/keypress/Home") { me.open = ""; me.state = "none"; clearTimeout(me.t); return xml(r, ""); } const m = /^\/launch\/(\w+)$/.exec(p); if (!m) return xml(r, "", p.startsWith("/install/") || p.startsWith("/keypress/") ? 200 : 404);
        if (!me.apps.some((a) => a[0] === m[1])) return xml(r, "", 404); xml(r, ""); me.open = m[1]; me.state = "buffer"; const u = new URL(q.url, "http://x").searchParams; me.film = Object.fromEntries(u); if (!me.comes) return;
        // the channel opens, and comes for the film: its head first, then the rest
        const at = u.get("u") || u.get("contentId"); try { if (/\/tv\/out\/.*\.m3u8$/.test(at)) return void (await follow(at)); const a = await get(at, { range: "bytes=0-1" }), all = +String(a.h["content-range"] || "").split("/")[1] || 0, b = await get(at, { range: "bytes=2-" }); me.got = { code: a.code, all, bytes: Buffer.concat([a.b, b.b]), type: a.h["content-type"] }; me.state = error || a.code > 206 ? "bad" : "play"; if (me.state === "play" && plays) me.t = setTimeout(() => { me.state = "close"; }, plays); } catch (e) { me.state = "bad"; me.got = { code: 0, why: e.message }; }
    });
    await new Promise((y) => srv.listen(0, "127.0.0.1", y)); me.port = srv.address().port; me.end = () => { clearTimeout(me.t); me.open = ""; srv.close(); srv.closeAllConnections(); }; return me;
}
/** Where each of them is really called: `map` is { address: roku }. */
export const dialTo = (map) => (ip) => (map[ip] ? { host: "127.0.0.1", port: map[ip].port } : { host: "127.0.0.1", port: 1 });
/** The engine's door, as ai-bridge/server.js has it: the Roku's own way in before anything else. `dir` is where films may lie. */
export async function house(dir, map, more = {}) {
    const clips = createTownClips({ dir: path.join(dir, "films"), self: () => "http://127.0.0.1:8787" }), h = { clips }; h.srv = http.createServer((q, r) => { if (h.tv.serve(q, r)) return; r.writeHead(401); r.end("log in"); }); await new Promise((y) => h.srv.listen(0, "127.0.0.1", y)); h.port = h.srv.address().port;
    h.tv = R.createRokuTv({ clips, dial: dialTo(map), door: () => h.port, dir: path.join(dir, "made"), nets: () => [], bun: true, every: 12, patience: 260, hear: 250, make: async (from, to) => { fs.writeFileSync(to, "MADE:" + fs.readFileSync(from, "utf8")); return { seconds: 0.4 }; }, ...more });
    h.film = async (ext, text) => { const f = await clips.add(ext, async (p) => fs.writeFileSync(p, text)); return `http://127.0.0.1:8787/town/clip/${f.id}.${ext}`; }; h.at = (id) => h.tv.sessions().find((s) => s.id === id); h.end = () => { h.srv.close(); h.srv.closeAllConnections(); }; return h;
}
