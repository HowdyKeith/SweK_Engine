// WebGLEngine/ai-bridge/otherBox.js -- 2026-12-27 -- A PAGE OF THIS BOX WORKS ANOTHER SWEK BOX THROUGH ITS OWN BRIDGE.
//
// Until today such a page (the brain panel, the network panel, RustDesk's "Request View", keys and settings handed over) asked the other box straight from the browser. To the other bridge that is a page like any other website's,
// and it no longer answers those (fromHere.js). So the page asks this bridge, and this bridge asks the other one, as one SweK box asks another everywhere else.
//   /box/<the other box's address, encoded>/<path>      in a page: boxDoor("http://192.168.1.21:8787") + "/sys/peer-versions"      (ui/boxDoor.js)
// WHO MAY: the owner, or somebody of the owner's own network whom this bridge trusts, on one of its own pages (server.js `_isOwner`). Never a tunnel's visitor, logged in or not: the other box would take them for a neighbour.
// WHERE TO: only to what says of itself that it is a SweK engine (/net/info), so this is no way to a router or a printer. Not to a terminal, a password or another such door over there. This box's own address is sent back to be asked
// directly, and another bridge on this same computer is only for somebody sitting at it: both would otherwise take a neighbour for the person at the keyboard.
// WHAT PASSES: the method, the body, and what is said about it. No cookie either way, no word of which page asked. What comes back is for a page to read, never to become one: opened in a tab of its own it runs nothing (CSP sandbox).
// A FRIEND'S AVATAR TOWN, anywhere (ui/townFriends.mjs `at`): their engine may want its password, so that one door over there is open, POST /auth/login. What it gives for a right password is kept here, in memory, never shown to
// a page, and used for /town/ alone. And what is listed in `hold` is read whole and copied by its function before a page gets it (routes/town.js heard).
// Gate: tools/ship/otherBox-selfcheck.mjs.
"use strict";
const http = require("node:http"), https = require("node:https"), os = require("node:os");
const DOOR = /^\/box\/([^/?#]+)(\/[^#]*)$/, LOGIN = "/auth/login", NEVER = /^\/+(box|terminal|term|auth|comfy|comfyui|login\.html)(\/|\?|$)/i;
const SEND = ["content-type", "content-length", "accept", "range", "if-none-match", "if-modified-since", "x-town-room", "x-town-key", "x-town-show", "x-town-voice"], GIVE = ["content-type", "content-length", "content-disposition", "content-range", "accept-ranges", "etag", "last-modified", "x-town-n"];
const LOOP = /^(localhost|.+\.localhost|127(\.\d+){3}|::1|0\.0\.0\.0|::)$/, bare = (n) => String(n).toLowerCase().replace(/^\[|\]$/g, "").replace(/^::ffff:/, "").replace(/\.$/, "");
const here = () => { const s = new Set([bare(os.hostname()), bare(os.hostname()) + ".local"]), i = os.networkInterfaces(); for (const k of Object.keys(i)) for (const a of i[k] || []) s.add(bare(a.address)); return s; }, mine = (a) => LOOP.test(bare(a)) || here().has(bare(a));
/** /box/http%3A%2F%2Fhost%3A8787/a/b?c -> { base, path }, or null when it is no such address. */
function read(url) {
    const m = DOOR.exec(String(url || "")); if (!m) return null; let u, p; try { u = new URL(decodeURIComponent(m[1])); p = new URL("http://x" + m[2]); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.pathname !== "/" && u.pathname !== "") || u.search || u.hash) return null; return { base: u.origin, host: bare(u.hostname), port: u.port || (u.protocol === "https:" ? "443" : "80"), path: p.pathname + p.search };
}
/** port: this bridge's own. may(req): see WHO MAY. local(req): asked by somebody at this computer. hold: { path: function of the JSON answered there }. patience: how long a silent answer is waited for (a benchmark over there takes minutes). */
function createOtherBox({ port, may, local, hold = {}, patience = 240000, now = Date.now, known = 300000 }) {
    const agents = { "http:": new http.Agent({ keepAlive: true, maxSockets: 12, maxFreeSockets: 4 }), "https:": new https.Agent({ keepAlive: true, maxSockets: 12, maxFreeSockets: 4 }) }, seen = new Map(), letIn = new Map();
    const say = (res, status, error) => { if (res.headersSent) { res.destroy(); return; } res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify({ ok: false, error })); };
    /** The JSON of an answer, or null: when it is none, broke off, or is longer than anything asked for here. */
    const whole = (r, most, done) => { let t = ""; r.setEncoding("utf8"); r.on("data", (c) => { t += c; if (t.length > most) r.destroy(); }); r.on("error", () => {}); r.on("close", () => { let j = null; try { j = JSON.parse(t); } catch (e) {} done(j); }); };
    const open = (to, { method = "GET", path = to.path, headers = {}, wait }) => (to.base.startsWith("https:") ? https : http).request(to.base + path, { method, headers: { ...headers, "User-Agent": "swek-bridge" }, agent: agents[to.base.split("//")[0]], timeout: wait });
    /** Another bridge of this same computer is found out by where the line has arrived, before a word is sent on it: there are many ways to write that address, and any name may lead there. */
    const away = (q) => q.on("socket", (s) => { const look = () => { if (mine(s.remoteAddress)) q.destroy(Object.assign(new Error("that bridge is worked at its own computer"), { status: 403 })); }; if (s.connecting) s.once("connect", look); else look(); });
    /** Whether a SweK engine answers there. Asked once in five minutes; a no is not remembered for long, the box may just be starting. */
    function isSwek(to) {
        const k = seen.get(to.base); if (k && now() < k.until) return k.is; const e = { until: now() + known, is: new Promise((done) => {
            const no = () => { e.until = Math.min(e.until, now() + 5000); done(false); }, q = open(to, { path: "/net/info", wait: 4000 });
            q.on("response", (r) => whole(r, 1e6, (j) => { if (r.statusCode === 200 && j && j.service === "swek-engine") done(true); else no(); }));
            q.on("timeout", () => q.destroy()); q.on("error", no); q.end(); }) };
        seen.set(to.base, e); return e.is;
    }
    async function handle(req, res) {
        const to = read(req.url), atHome = local(req); req.on("error", () => {}); if (!to) { req.resume(); say(res, 400, "that is not the address of another box"); return; }
        if (!may(req)) { req.resume(); say(res, 403, "another box is worked from this bridge's own pages, in its owner's own network"); return; } const signs = req.method === "POST" && to.path === LOGIN; if (!signs && NEVER.test(to.path)) { req.resume(); say(res, 403, "that is worked at the other box itself"); return; }
        if (to.port === String(port) && mine(to.host)) { req.resume(); res.writeHead(307, { Location: to.path.replace(/^\/+/, "/"), "Cache-Control": "no-store" }); res.end(); return; }
        req.pause(); if (!await isSwek(to)) { req.resume(); say(res, 502, "no SweK engine answers at " + to.base); return; }
        const headers = {}; for (const k of SEND) if (req.headers[k] !== undefined) headers[k] = req.headers[k]; const page = to.path.split("?")[0], pass = /^\/town\//.test(page) ? letIn.get(to.base) : undefined; if (pass) headers.cookie = "ve_session=" + pass; const q = open(to, { method: req.method, headers, wait: patience }); if (!atHome) away(q);
        q.on("response", (r) => {
            if (r.statusCode >= 300 && r.statusCode < 400 && r.statusCode !== 304) { r.resume(); say(res, 502, "the other box sends this on to somewhere else"); return; }
            if (signs || Object.hasOwn(hold, page)) { whole(r, 2e6, (j) => { if (res.headersSent || res.destroyed) return; if (!j) return say(res, 502, "the other box broke off, or did not answer as a SweK engine does"); if (signs) { const m = /(?:^|\n)ve_session=([A-Za-z0-9._~-]{8,200})/.exec([].concat(r.headers["set-cookie"] || []).join("\n")); if (m && j.ok === true) letIn.set(to.base, m[1]); j = { ok: j.ok === true, ...(j.ok === true ? {} : { error: String(j.error || "it said no").slice(0, 200) }) }; } else j = hold[page](j);
                res.writeHead(r.statusCode, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(j)); }); return; }
            const give = { "Cache-Control": r.headers["cache-control"] || "no-store", "X-Content-Type-Options": "nosniff" }; for (const k of GIVE) if (r.headers[k] !== undefined) give[k] = r.headers[k]; if (give["content-type"] !== "application/pdf") give["Content-Security-Policy"] = "sandbox";   // (a browser shows no PDF in a sandbox, and a PDF is no page of ours)
            res.writeHead(r.statusCode, give); r.on("error", () => res.destroy()); r.pipe(res);
        });
        q.on("timeout", () => q.destroy(new Error("it took too long"))); q.on("error", (e) => say(res, e.status || 502, e.status ? e.message : `${to.base} does not answer (${e.message})`)); res.on("close", () => q.destroy()); req.pipe(q);
    }
    return { owns: (url) => /^\/box\//.test(String(url || "")), handle, forget: () => { seen.clear(); letIn.clear(); } };
}
module.exports = { createOtherBox, read };
