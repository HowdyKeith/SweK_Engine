"use strict";
// WebGLEngine/ai-bridge/tunnelVisitor.js -- 2026-12-24 -- WHO CAME THROUGH A TUNNEL, AND WHAT THEY MAY HAVE BEFORE LOGGING IN.
//
// cloudflared and tailscale run on this computer and pass visitors on from 127.0.0.1, so the socket's address says "this machine" for somebody on the other side of the world. The bridge
// went by that address: with a password set, a tunnel's visitors were never asked for it, and the terminal's own "local" test said yes to them. Keith: "yes, make tunnel visitors log in".
//
// A request is a tunnel's when it carries a header that the tunnel itself adds. Somebody at this computer who sends one by hand only loses trust by it; nobody gains any.
// WITH NO PASSWORD SET there is nothing to log in with, so the pages stay open as they were; only the terminal, and setting the password, are kept for this computer.
// ...AND, SINCE THE SAME DAY, THE HOUSE: what works real lamps, plugs, blinds, valves and locks is not done for a tunnel's visitor while there is no password, for then nobody knows who asks.
// Gate: tools/ship/tunnelLogin-selfcheck.mjs.
const HOUSE = /^\/(ha|govee|wled|rgb|water|tv|roku)\//;   // 2026-12-25 -- and the televisions
const MARKS = Object.freeze(["cf-connecting-ip", "cf-ray", "tailscale-funnel-request", "x-forwarded-for", "x-forwarded-host", "forwarded"]);
const viaTunnel = (req) => { const h = (req && req.headers) || {}; return MARKS.some((k) => h[k] !== undefined); };
/** null to let the request on, or how to answer it: { status, location } for somebody opening a page, { status, error } for anything else. */
function stop(req, { enabled, authed, isPublic }) {
    if (!viaTunnel(req) || req.method === "OPTIONS") return null; const url = String(req.url || "/"), page = url.split("?")[0];
    if (!enabled()) return req.method !== "GET" && req.method !== "HEAD" && HOUSE.test(page.replace(/\/+/g, "/")) ? { status: 403, error: "nobody works this house through a tunnel until its owner has set a password" } : null; if (isPublic(page) || authed(req)) return null;
    if (req.method === "GET" && /text\/html/.test(req.headers.accept || "")) return { status: 302, location: "/login.html?next=" + encodeURIComponent(url) };
    return { status: 401, error: "auth required \u2014 log in at /login.html" };
}
module.exports = { viaTunnel, stop, MARKS };
