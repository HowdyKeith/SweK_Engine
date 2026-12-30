// WebGLEngine/ai-bridge/routes/cap.js -- 2026-12-30 -- /cap ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _capPolicy, _capQ, _isLocalReq, _isTrustedReq, _selfProxyCaps, capabilityProxy, geminiCommentator, generateAsset, haBridge, readJson, sendJson }) {

    // ---- v1555 peer VM/HA proxy ----------------------------------------------
    // Let server.html list peers, see at a glance whether a peer is running VMware /
    // Home Assistant, click through to a peer's server.html, and start/stop that peer's
    // VMs. This node fetches the peer's OWN /net/info + /vm/* routes (already ungated)
    // and relays them, so the browser never makes a cross-origin call. Same LAN-trust
    // model as the direct /vm/* routes (no extra auth on top).
    // v1570 — node capabilities a peer can advertise: Model Sync (asset auto-sync), CPU share
    // (act as an AI worker), available IP cameras (count), and GPU (name/availability). Served by
    // every bridge so server.html can show what each LAN peer is offering.
    // v1744 - capability proxy SERVE side: a trusted/LAN peer asks this box to run a whitelisted capability with THIS box's
    // own credential. The credential never leaves here; only the result is returned. Whitelist-gated + trusted-only.
    if (req.method === "POST" && req.url.split("?")[0] === "/cap/run") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async (d) => {
            const cap = String((d && d.capability) || "");
            const args = (d && typeof d.args === "object" && d.args) || {};
            if (!capabilityProxy.canServe(cap, _selfProxyCaps())) { sendJson({ ok: false, error: "this box cannot serve '" + cap + "'" }); return; }
            if (cap === "text2voxel") {
                const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
                try { const out = await generateAsset(key, String(args.prompt || ""), args.opts || {}); sendJson(out); }
                catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
                return;
            }
            if (cap === "ha") {
                const domain = String(args.domain || ""), service = String(args.service || ""), data = (args.data && typeof args.data === "object") ? args.data : {};
                if (!capabilityProxy.haDomainAllowed(domain)) { sendJson({ ok: false, error: "HA domain '" + domain + "' is not allowed via the proxy (allowed: " + capabilityProxy.HA_ALLOWED_DOMAINS.join(", ") + ")" }); return; }
                try { const r = await haBridge.callService(domain, service, data); sendJson(r && typeof r === "object" ? Object.assign({ ok: true }, r) : { ok: true }); }
                catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
                return;
            }
            sendJson({ ok: false, error: "unhandled capability" });
        });
        return;
    }
    // ===== v1752 - text2voxel request PIPELINE (queue visible to both ends + the network) ===========================
    if (req.method === "POST" && req.url.split("?")[0] === "/cap/queue/submit") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            const cap = String((d && (d.cap || d.capability)) || "text2voxel");
            if (!capabilityProxy.canServe(cap, _selfProxyCaps())) { sendJson({ ok: false, error: "this box cannot serve '" + cap + "'" }); return; }
            const prompt = String((d && (d.prompt || (d.args && d.args.prompt))) || "").trim();
            if (!prompt) { sendJson({ ok: false, error: "prompt required" }); return; }
            const job = _capQ.enqueue({ cap, prompt, requesterId: (d && d.requesterId), requesterName: (d && d.requesterName) });
            console.log("[pipeline] queued " + job.id + " (" + cap + ") from " + job.requesterName + ": " + job.prompt.slice(0, 60));
            sendJson({ ok: true, id: job.id, status: job.status, position: _capQ.queuePosition(job.id) });
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/cap/queue") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        sendJson({ ok: true, serves: _selfProxyCaps(), stats: _capQ.stats(), policy: _capPolicy, jobs: _capQ.list() });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/cap/queue/result") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        const id = decodeURIComponent((req.url.split("id=")[1] || "").split("&")[0] || "");
        const j = _capQ.get(id); if (!j) { sendJson({ ok: false, error: "no such job" }, 404); return; }
        sendJson({ ok: true, id: j.id, status: j.status, result: (j.status === "done" ? j.result : null), error: j.error || "" });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/cap/queue/cancel") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            const id = String((d && d.id) || ""), reqId = (d && d.requesterId) ? String(d.requesterId) : null, local = _isLocalReq(req);
            let r;
            if (local) r = _capQ.cancel(id, null);                                    // the owner manages its own queue
            else if (_capPolicy.requesterOnlyCancel) {                                // remote, restricted to own jobs
                if (!reqId) { sendJson({ ok: false, error: "this provider only lets a requester cancel its own jobs (requester id required)" }); return; }
                r = _capQ.cancel(id, reqId);
            } else r = _capQ.cancel(id, null);                                         // remote, unrestricted (default)
            sendJson(r && r.ok ? { ok: true, id: id, status: "canceled" } : { ok: false, error: (r && r.reason) || "cancel failed" });
        });
        return;
    }
    // v1755 - the provider (local only) sets whether remote requesters are limited to canceling their own jobs
    if (req.method === "POST" && req.url.split("?")[0] === "/cap/queue/policy") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        if (!_isLocalReq(req)) { sendJson({ ok: false, error: "only the provider (local) can set its pipeline policy" }, 403); return; }
        readJson((d) => { if (d && typeof d.requesterOnlyCancel === "boolean") _capPolicy.requesterOnlyCancel = d.requesterOnlyCancel; console.log("[pipeline] policy requesterOnlyCancel=" + _capPolicy.requesterOnlyCancel); sendJson({ ok: true, policy: _capPolicy }); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/cap/queue/reorder") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => { const r = _capQ.reorder((d && Array.isArray(d.order)) ? d.order : []); sendJson(r && r.ok ? { ok: true, jobs: _capQ.list() } : { ok: false, error: "reorder failed" }); });
        return;
    }
    return NEXT;
};
