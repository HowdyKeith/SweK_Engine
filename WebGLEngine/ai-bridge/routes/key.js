// WebGLEngine/ai-bridge/routes/key.js -- 2026-12-30 -- /key ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isTrustedReq, _keyRequests, _newKeyReq, _peerBase, _peerJSON, _readSecret, _swekCrypto, aiCreds, authEnabled, geminiCommentator, haBridge, keyTransfer, readJson, sendJson, verifyPw }) {
    // ===== v1745 - deliberate, password-gated encrypted key MOVE =====================================================
    // A peer QUEUES a request (no key released yet). The holder's UI lists pending requests, the holder types their LOGIN
    // password to authorize, and only then is the secret sealed to the requester's published key and handed back. The
    // secret never leaves this box in plaintext; it is decrypted only in the requester's browser.
    if (req.method === "POST" && req.url.split("?")[0] === "/key/request") {
        readJson((d) => {
            const keyName = String((d && d.keyName) || "");
            if (!keyTransfer.keyEligible(keyName)) { sendJson({ ok: false, error: "'" + keyName + "' is not a transferable key" }); return; }
            if (!_readSecret(keyName)) { sendJson({ ok: false, error: "this box does not hold '" + keyName + "'" }); return; }
            const r = _newKeyReq({ keyName, requesterId: String((d && d.requesterId) || "").slice(0, 80), requesterName: String((d && d.requesterName) || "a peer").slice(0, 40), requesterUrl: String((d && d.requesterUrl) || "").slice(0, 200) });
            console.log("[keymove] request " + r.id + ": " + r.requesterName + " wants '" + keyName + "'");
            sendJson({ ok: true, id: r.id, status: "pending" });
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/key/requests") {   // holder UI (local) lists pending
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        sendJson({ ok: true, requests: [..._keyRequests.values()].filter(r => r.status === "pending").map(r => ({ id: r.id, keyName: r.keyName, requesterName: r.requesterName, requesterUrl: r.requesterUrl, ts: r.ts })) });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/key/approve") {   // holder authorizes with LOGIN password (gate 2)
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async (d) => {
            const r = _keyRequests.get(String((d && d.id) || ""));
            if (!r) { sendJson({ ok: false, error: "no such request" }); return; }
            if (r.status !== "pending") { sendJson({ ok: false, error: "already " + r.status }); return; }
            if (d && d.approve === false) { r.status = "denied"; console.log("[keymove] DENIED " + r.id); sendJson({ ok: true, status: "denied" }); return; }
            if (!authEnabled()) { sendJson({ ok: false, error: "set a login password first (Cloud & Hosting > Security) before approving key transfers" }); return; }
            if (!verifyPw(String((d && d.password) || ""))) { console.log("[keymove] wrong password for " + r.id); sendJson({ ok: false, error: "wrong password" }, 401); return; }
            const secret = _readSecret(r.keyName);
            if (!secret) { r.status = "denied"; sendJson({ ok: false, error: "key no longer present" }); return; }
            let pub = null; try { const ni = await _peerJSON(_peerBase(r.requesterUrl), "/net/info", "GET", null, 4000); pub = ni && ni.pubkey && (ni.pubkey.publicJwk || (ni.pubkey.kty ? ni.pubkey : null)); } catch {}
            if (!pub) { sendJson({ ok: false, error: "could not fetch the requester's public key (is " + r.requesterUrl + " reachable?)" }); return; }
            try { const m = await _swekCrypto(); r.envelope = await m.seal(pub, secret); r.status = "approved"; console.log("[keymove] APPROVED " + r.id + " - sealed '" + r.keyName + "' to " + r.requesterName); sendJson({ ok: true, status: "approved" }); }
            catch (e) { sendJson({ ok: false, error: "seal failed: " + String((e && e.message) || e) }, 500); }
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/key/result") {   // requester polls; envelope is sealed to them
        const id = new URLSearchParams(req.url.split("?")[1] || "").get("id") || "";
        const r = _keyRequests.get(id);
        if (!r) { sendJson({ ok: false, error: "no such request" }); return; }
        if (r.status === "approved") { sendJson({ ok: true, status: "approved", keyName: r.keyName, envelope: r.envelope }); return; }
        sendJson({ ok: true, status: r.status });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/key/ack") {   // requester confirms receipt -> holder drops it
        readJson((d) => { const id = String((d && d.id) || ""); if (_keyRequests.has(id)) { _keyRequests.delete(id); console.log("[keymove] delivered + acked " + id); } sendJson({ ok: true }); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/key/store") {   // requester (local) persists a RECEIVED key
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            const keyName = String((d && d.keyName) || ""), value = String((d && d.value) || "");
            if (!keyTransfer.keyEligible(keyName)) { sendJson({ ok: false, error: "not a storable key" }); return; }
            if (!value) { sendJson({ ok: false, error: "empty value" }); return; }
            try {
                if (keyName === "ha") { haBridge.setConfig({ token: value }); }
                else { aiCreds.saveApiKey(keyName, value); if (keyName === "gemini") { try { geminiCommentator.setKey(value); } catch {} } }
                console.log("[keymove] stored received '" + keyName + "'");
                sendJson({ ok: true, stored: keyName });
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
        });
        return;
    }
    return NEXT;
};
