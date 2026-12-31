"use strict";
// WebGLEngine/ai-bridge/routes/tinydroid.js -- 2026-12-30 -- /tinydroid/status and /tinydroid/run, for tinydroid.html. The work is in ai-bridge/tinydroidBridge.js.
// Fetching, unpacking and starting a program is for whoever sits at this computer: a visitor through the tunnel comes from this computer too, as the tunnel's program does, so both are asked.
module.exports = function tinydroidRoutes(req, res, { sendJson, readJson, _isLocalReq, _isRemoteReq }) {
    if (!req.url.startsWith("/tinydroid/")) return false;
    const at = req.url.split("?")[0], bad = (e) => sendJson({ ok: false, error: String((e && e.message) || e) }), here = _isLocalReq(req) && !_isRemoteReq(req), T = () => require("../tinydroidBridge.js");
    if (at === "/tinydroid/status" && req.method === "GET") { if (!here) { sendJson({ ok: true, local: false }); return true; } T().status().then((s) => sendJson({ ...s, local: true })).catch(bad); return true; }
    if (at === "/tinydroid/run" && req.method === "POST") {
        if (!here) { sendJson({ ok: false, error: "TinyDroid opens on the computer that runs SweK, so it is started there" }, 403); return true; }
        readJson((d) => { try { d = d || {}; sendJson(T().run({ app: d.app, own: d.own, net: d.net !== false, confirm: d.confirm === true })); } catch (e) { bad(e); } }); return true;
    }
    return false;
};
