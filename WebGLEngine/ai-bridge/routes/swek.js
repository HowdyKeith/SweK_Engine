// WebGLEngine/ai-bridge/routes/swek.js -- 2026-12-30 -- /swek ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _BLOB_FILE_MAX, _BLOB_TTL, _blobPut, _blobStore, _chatBlobPath, _chatPeers, _chatPush, _hasHa, _isTrustedReq, _peerBase, _proxyCapability, _sanitizeChatFiles, _sanitizeEnc, assetSync, cloudLink, haBridge, peerIdentity, PORT, readJson, sendJson }) {
    if (_chatBlobPath.startsWith("/swek/chat/blob")) {
        if (_chatBlobPath === "/swek/chat/blob" && req.method === "POST") {
            // store a blob sent by this box's browser (trusted only — the browser posts here first, gets a URL)
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson(d => {
                if (!d || !d.data) { sendJson({ ok: false, error: "data (base64) required" }); return; }
                let buf; try { buf = Buffer.from(String(d.data), "base64"); } catch { sendJson({ ok: false, error: "invalid base64" }); return; }
                const res2 = _blobPut(d.name || "file", d.type || "application/octet-stream", buf);
                if (!res2.ok) { sendJson(res2, 413); return; }
                let selfBase = ""; try { selfBase = (assetSync.selfUrl(PORT) || "").replace(/\/+$/, ""); } catch {}
                sendJson({ ok: true, id: res2.id, url: selfBase + "/swek/chat/blob/" + res2.id, size: buf.length, ttlMs: _BLOB_TTL });
            }); return;
        }
        if (_chatBlobPath === "/swek/chat/blob/relay" && req.method === "POST") {
            // upload to rendezvous blob relay so cross-NAT peers can fetch; trusted only
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            readJson(async d => {
                if (!d || !d.data) { sendJson({ ok: false, error: "data (base64) required" }); return; }
                let buf; try { buf = Buffer.from(String(d.data), "base64"); } catch { sendJson({ ok: false, error: "invalid base64" }); return; }
                if (buf.length > _BLOB_FILE_MAX) { sendJson({ ok: false, error: "file too large (8 MB max)" }, 413); return; }
                try {
                    const r = await cloudLink.uploadBlob(buf, d.type || "application/octet-stream");
                    if (r && r.ok && r.url) { sendJson({ ok: true, url: r.url, cloud: true, size: buf.length }); }
                    else { sendJson({ ok: false, error: (r && r.error) || "rendezvous upload failed — is cloud link enabled?" }); }
                } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
            }); return;
        }
        // GET /swek/chat/blob/<id> or /swek/chat/blob/<id>/meta
        const blobIdMatch = _chatBlobPath.match(/^\/swek\/chat\/blob\/([0-9a-f]{32})(\/meta)?$/);
        if (blobIdMatch && req.method === "GET") {
            const b = _blobStore.get(blobIdMatch[1]);
            if (!b || b.exp < Date.now()) { _blobStore.delete(blobIdMatch[1]); sendJson({ ok: false, error: "not found or expired" }, 404); return; }
            if (blobIdMatch[2]) {
                // /meta — lightweight name+type+size without body
                sendJson({ ok: true, name: b.name, type: b.type, size: b.size, expiresIn: Math.max(0, b.exp - Date.now()) }); return;
            }
            // serve the blob bytes
            // 2026-12-27 -- somebody else's file: opened in a tab of its own it runs nothing, whatever it says it is; and its name may be in any script
            res.writeHead(200, { "Content-Type": /^[\w.+-]+\/[\w.+-]+(; ?charset=[\w-]+)?$/i.test(b.type) ? b.type : "application/octet-stream", "Content-Disposition": "inline; filename*=UTF-8''" + encodeURIComponent(Buffer.from(b.name).toString()).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16)), "Content-Length": b.size, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...(b.type === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox" }) });   // (a browser shows no PDF in a sandbox, and a PDF is no page of ours)
            res.end(b.buf); return;
        }
    }

    if (req.method === "POST" && req.url.split("?")[0] === "/swek/chat/in") {
        readJson(d => {
            const text = String((d && d.text) || "").trim().slice(0, 500);
            const enc = _sanitizeEnc(d && d.enc);                 // v1742 - E2E envelope; if present, plaintext text is usually empty
            const files = _sanitizeChatFiles(d && d.files);       // v1777 - file attachments [{name,type,size,url}]
            if (!text && !enc && !files.length) { sendJson({ ok: false, error: "no content" }); return; }
            const m = { from: String((d && d.from) || ""), fromName: String((d && d.fromName) || "SweK").slice(0, 40), text, ts: Date.now(), scope: "in" };
            if (enc) m.enc = enc;
            if (files.length) m.files = files;
            _chatPush(m); sendJson({ ok: true }); }); return;
    }
    // --- SweK internal chat: this box sends to a peer (or all) by POSTing straight to their bridge ---
    if (req.method === "POST" && req.url.split("?")[0] === "/swek/chat/send") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(async (d) => {
            const text = String((d && d.text) || "").trim().slice(0, 500);
            const enc = _sanitizeEnc(d && d.enc);                 // v1742 - when present, ONLY the sealed envelope goes on the wire
            const noEcho = !!(d && d.noEcho);                     // v1743 - encrypted broadcast fans out per-peer + echoes once client-side
            const files = _sanitizeChatFiles(d && d.files);       // v1777 - file attachments [{name,type,size,url}]
            if (!text && !enc && !files.length) { sendJson({ ok: false, error: "no content" }); return; }
            const to = String((d && d.to) || "all");
            // v1868 — chat can target the TV: to="tv" (default TV) or "tv:<service>". Sends a toast, not a peer message.
            if (to === "tv" || to.startsWith("tv:")) {
                if (!text) { sendJson({ ok: false, error: "type a message for the TV" }); return; }
                let service = to.startsWith("tv:") ? to.slice(3) : "";
                if (!service) { try { const r = await haBridge.notifyServices(); const svcs = (r && r.services) || []; const tv = svcs.find(s => s.looksLikeTv) || svcs[0]; service = tv ? tv.service : ""; } catch {} }
                if (!service) { sendJson({ ok: false, error: "no TV notify target found (Android TV integration set up in HA?)" }); return; }
                let myName = "SweK"; try { myName = peerIdentity.self().name; } catch {}
                const send = _hasHa()
                    ? haBridge.notifyTv(service, text, myName, { duration: 8, position: "bottom-right" })
                    : _proxyCapability("ha", { domain: "notify", service: String(service).replace(/^notify\./, ""), data: { message: text, title: myName, data: { duration: 8, position: "bottom-right" } } });
                Promise.resolve(send).then((r) => {
                    try { _chatPush({ from: "", fromName: myName, text: "\uD83D\uDCFA \u2192 TV: " + text, ts: Date.now(), scope: "out", to }); } catch {}
                    sendJson(r && r.ok ? { ok: true, tv: service } : { ok: false, error: (r && r.error) || "TV toast failed" });
                }).catch((e) => sendJson({ ok: false, error: String(e && e.message || e) }));
                return;
            }
            let myId = "", myName = "SweK"; try { const sp = peerIdentity.self(); myId = sp.id; myName = sp.name; } catch {}
            const payload = enc ? { from: myId, fromName: myName, enc } : { from: myId, fromName: myName, text };   // encrypted -> plaintext never leaves this box
            if (files.length) payload.files = files;               // v1777 - carry file metadata + URLs to recipients
            const targets = (to === "all") ? _chatPeers() : [_peerBase(to)].filter(Boolean);
            let okN = 0; await Promise.all(targets.map(async (b) => { try { await fetch(b + "/swek/chat/in", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(5000) }); okN++; } catch {} }));
            // Plaintext sends keep the local echo (unchanged). Encrypted sends are echoed CLIENT-side, so NO plaintext is ever
            // stored in _chatLog (which a LAN peer could otherwise read via /swek/chat/poll). noEcho also suppresses it for the
            // per-peer fan-out of an encrypted broadcast (one combined echo is rendered client-side instead).
            if (!enc && !noEcho) _chatPush({ from: myId, fromName: myName, text, ts: Date.now(), scope: "out", to, files: files.length ? files : undefined });
            sendJson({ ok: true, delivered: okN, targets: targets.length, encrypted: !!enc, files: files.length }); }); return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { _chatLog, live, sendJson }) {
    // --- SweK internal chat: the avatar page drains new messages here (then speaks the "in" ones) ---
    if (req.method === "GET" && req.url.split("?")[0] === "/swek/chat/poll") {
        const since = parseInt(new URLSearchParams(req.url.split("?")[1] || "").get("since") || "0", 10) || 0;
        sendJson({ ok: true, msgs: _chatLog.filter(m => m.id > since), last: live._chatSeq }); return;
    }
    return NEXT;
};
