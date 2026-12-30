// WebGLEngine/ai-bridge/fromHere.js -- 2026-12-25 -- WHETHER A PAGE OF THIS BRIDGE IS ASKING, OR SOME OTHER WEBSITE THAT HAPPENS TO BE OPEN IN THE SAME BROWSER.
//
// A browser lets any website send things to this computer. What comes back may be kept from that site, but what was asked for is done all the same, and a socket is not even kept from it. So being asked from this computer is
// not yet being asked by its owner. A browser says which page is asking (Origin, Sec-Fetch-Site); a program (VBA, curl, another SweK box) says nothing of the kind, and is not meant here: it passes.
//   fromHere   the page asking came from this bridge itself. Asked by whatever works something real: lamps, films (routes/town.js).
//   atHome     and it was opened under a name that nobody else can own. A public name can be pointed at this computer by whoever owns it, and their page would then count as one of ours. Asked by the terminal.
//
// 2026-12-27 -- AND THE WHOLE BRIDGE ASKS IT, ONCE, BEFORE ANY ROUTE IS LOOKED AT (`halt`: the first lines of server.js's request handler, and of both its sockets). Until then a site that was merely open in the same browser
// could restart the engine, delete a pilot or send a chat line. Who asks, and what they may have:
//   "page"     one of this bridge's own pages, under whichever of its names (bridge/wsBridge.js has a page opened as localhost talk to 127.0.0.1, on purpose)    everything, as before
//   "program"  names no page and does not look like a browser: VBA, curl, Home Assistant, Tasker, a television, another SweK box                                   everything, as before
//   "nobody"   a browser that names no page: an address typed in, a Chromecast fetching its picture, a site that hides its name    whatever only answers; where a plain question STARTS something, the person is asked first
//   "site"     a page of any other website, a page opened as a file, another port of this computer, a page of another SweK box      it may open one of our pages, in a tab or in a frame, and nothing else
// WHY "nobody" EXISTS. Sec-Fetch-Site, which a page cannot forge or hide, is sent only to https and to this same computer. To http://192.168.1.20:8787 a browser sends Origin with whatever is not a plain question, and with every
// socket, but on a plain question only Referer, which a page may leave out. So the doors where a plain question already does something are named here, one by one (STARTS).
// ANOTHER NAME. Under a public name that somebody has pointed at this computer, their page is to the browser one of ours. So whoever asks under a name that is not this bridge's is refused, programs too. A tunnel's visitors come
// under a public name as well, but never with this bridge's own port behind it; and that line is written by the browser, not by the page. The owner's say: "letIn" in ~/.voxelbridge/config.json (or SWEK_LET_IN, with commas):
// a name of this bridge that it cannot know ("swek.example.com"), or the whole address of a site whose pages may work it ("http://homeassistant.local:8123").
// NOT COVERED: a site may still show one of our pages in a frame of its own (Home Assistant's panel does), and so lead somebody's click. And whatever listens on a port of its own (ComfyUI, go2rtc) is not asked here.
// And what is behind the "?" of a page is then the other site's to write: a page that loads what its address names asks ui/askedFile.mjs first (tools/ship/askedFile-selfcheck.mjs).
// Gates: tools/ship/tunnelLogin-selfcheck.mjs, tools/ship/otherSites-selfcheck.mjs.
"use strict";
const net = require("node:net"), os = require("node:os");
/** False for a page of any other site, and for one of another port or name of this same computer. */
const fromHere = (req) => { const h = (req && req.headers) || {}; if (/^cross-/.test(h["sec-fetch-site"] || "") || h["sec-fetch-site"] === "same-site") return false; if (!h.origin) return true; try { return new URL(h.origin).host === h.host; } catch (e) { return false; } };
/** localhost, an address, a name without a dot, or one of the endings that are kept for homes: none of them can be bought. The last three are given out by whoever owns them (Tailscale, NetBird, the Fritz!Box), to their own machines only. */
const ownName = (host) => { let n; try { n = new URL("http://" + host).hostname.toLowerCase().replace(/\.$/, ""); } catch (e) { return false; } return net.isIP(n.replace(/^\[|\]$/g, "")) > 0 || !n.includes(".") || /\.(localhost|local|lan|home|home\.arpa|internal|localdomain|ts\.net|netbird\.cloud|fritz\.box)$/.test(n); };
const atHome = (req) => { const h = (req && req.headers) || {}; return fromHere(req) && ((!h.origin && !h["sec-fetch-site"]) || ownName(h.host || "")); };

/** The doors where a plain GET already starts, sends, empties or spends something. A new route of that kind belongs here, or better, asks for POST. */
const STARTS = /^\/+(sync\/(pull|mirror|now)|push2run\/exec|doorbell\/ring|arrival\/ring|curriculum\/run|runtime\/bench|net\/sweep|spawn\/pending|maigret\/search|trader\/member-analysis|camera\/describe|roundhouse\/(run|bench|lab-scene-run|lab-replay)|ai\/brain\/bench|ship\/(run|dryrun)|tools\/run|gates\/run|skillbook\/trial|frugon\/(capture|analyze)|device\/(start|pull|bench)|bench\/(mesh|parity)|comfy\/via|comfyui\/.|box\/)/i;
/** What another website may open: a page, as opposed to an answer. The last is where a sign-in elsewhere comes back to. */
const PAGE = /^\/+$|\.html?$|^\/(android\/join|ev|ai\/brain\/(mind|mind\/view|report|console)|eve\/callback)$/i;
const BROWSER = /\b(AppleWebKit|Gecko|AppleCoreMedia)\//;   // the last fetches Safari's films. Not Trident: Excel's own XMLHTTP signs itself so, and it is a program of ours
const LOOP = /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/;
const asked = (req) => req.method === "GET" || req.method === "HEAD";
const parse = (u) => { try { return new URL(u); } catch (e) { return null; } };
const plain = (host) => String(host || "").trim().toLowerCase().replace(/\.$/, "");

/** What this bridge goes by. port: its own. local(req): asked from this computer, and not through a tunnel. tunnel(req): through one. letIn(): the owner's list. */
const goesBy = ({ port, local, tunnel, letIn = () => [] }) => ({
    port: String(port), local, tunnel, letIn: () => { const l = letIn(); return (Array.isArray(l) ? l : []).concat(String(process.env.SWEK_LET_IN || "").split(",")).map(plain).filter(Boolean); },
    names() { const n = new Set([plain(os.hostname()), plain(os.hostname()) + ".local", ...this.letIn()]), i = os.networkInterfaces(); for (const k of Object.keys(i)) for (const a of i[k] || []) n.add(net.isIPv6(a.address) ? `[${a.address.split("%")[0]}]` : a.address); return n; },
});
/** Whether the page at address u is one of this bridge's: under the very name it asks by, or under another of its names with its own port. "localhost" is only ever this computer's to somebody sitting at it. */
function own(u, req, me) {
    const h = req.headers, n = u && plain(u.hostname); if (!u || !/^https?:$/.test(u.protocol)) return false; if (u.host === plain(h.host) || u.host === plain(String(h["x-forwarded-host"] || "").split(",")[0]) || me.letIn().includes(u.origin)) return true;
    return (u.port || (u.protocol === "https:" ? "443" : "80")) === me.port && (LOOP.test(n) ? me.local(req) : me.names().has(n));
}
function who(req, me) {
    const h = (req && req.headers) || {}, site = h["sec-fetch-site"], from = h.origin || h.referer; if (site === "same-origin") return "page"; if (site === "none") return "nobody"; if (from) return own(parse(from), req, me) ? "page" : "site";
    if (site) return "site"; return BROWSER.test(h["user-agent"] || "") ? "nobody" : "program";
}
/** Somebody opening an address, in a tab or a frame, as opposed to a page fetching it. */
const opening = (req) => { const h = req.headers, m = h["sec-fetch-mode"]; return asked(req) && (m ? m === "navigate" : /text\/html/.test(h.accept || "")); };
/** null to let the request on, or why not: { why, error, from, ask }. ask: worth asking the person who is looking at it. */
function halt(req, me) {
    const h = req.headers || {}, u = h.host && parse("http://" + h.host), path = String(req.url || "/").split("?")[0], starts = STARTS.test((parse("http://x" + path) || { pathname: path }).pathname);
    if (h.host && !ownName(h.host) && !me.names().has(plain(u && u.hostname)) && (!me.tunnel(req) || (u && u.port === me.port))) return { why: "name", from: plain(h.host), ask: false, error: `this bridge does not go by the name ${plain(h.host)} -- if it is yours, add it to "letIn" in ~/.voxelbridge/config.json` };
    const w = who(req, me); if (w === "page" || w === "program") return null; const open = opening(req), way = !/^\/([/\\]|box\/)/i.test(path);   // way: whether there is a way on to offer. "//elsewhere.example" in a link leads to that site, and what another box is asked is for a page to read
    if (w === "nobody") return asked(req) && starts ? { why: "nobody", from: "a browser that does not say which page asks", ask: open && way, error: "this address starts something, and the browser does not say which page asked for it" } : null;
    if (open && !starts && PAGE.test(path)) return null; const from = plain((parse(h.origin || h.referer || "") || { origin: h.origin || "another website" }).origin);
    return { why: "site", from, ask: open && way, error: `only this bridge's own pages may ask it for this, and ${from === "null" ? "a page opened as a file" : from} is not one of them` };
}
/** A page of ours that asks under another of our names (localhost, asking 127.0.0.1) is to the browser another site: it may read the answer only if it is told so. That page's address, or null. */
const alias = (req, me) => { const h = req.headers || {}, u = h.origin && parse(h.origin); return u && u.host !== plain(h.host) && own(u, req, me) ? u.origin : null; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
/** Says no: to somebody who opened the address, in words, with the way on where there is one; to anything else as JSON. The page cannot be put in a frame, so nobody else can lead the click. */
function refuse(req, res, no) {
    req.resume(); if (!opening(req)) { res.writeHead(403, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: no.error })); return; }
    const said = no.ask ? `<h1>Did you mean to open this?</h1><p>This address does or shows something of the engine's, and it was not one of the engine's own pages that opened it:</p><p><code>${esc(String(req.url).slice(0, 400))}</code></p><p>If it was you, <a href="${esc(req.url)}">carry on</a>. If not, close this page. Nothing has been done.</p>` : `<h1>The engine does not open this here</h1><p>${esc(no.error)}.</p>`;
    res.writeHead(403, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" });
    res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>SweK</title><style>body{font:17px/1.55 system-ui,sans-serif;max-width:36rem;margin:12vh auto;padding:0 1.2rem;background:#0b0f16;color:#dfe6f0}h1{font-size:1.5rem}code{word-break:break-all;color:#9ecbff}a{color:#7fd1ff}</style>${said}`);
}
module.exports = { fromHere, atHome, ownName, goesBy, who, halt, alias, refuse, STARTS, PAGE };
