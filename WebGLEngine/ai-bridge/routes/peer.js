// WebGLEngine/ai-bridge/routes/peer.js -- 2026-12-30 -- /peer ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 5 places, so there are 5 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _isTrustedReq, _peerBase, _peerJSON, assetDiscovery, assetSync, crypto, fs, http, httpRange, peerFilesBridge, peerIdentity, readJson, sendJson, sysadminBridge }) {
    // v1176 — server-side folder browser so phone clients can pick PC paths instead
    // of typing C:\... . Gated: localhost always; otherwise must be authed (never
    // exposed unauthenticated). Returns folders + files + the parent for navigation.
    // ====================================================================
    // v1591 — peer Downloads file transfer. Peer-side endpoints (/peer/dl/*) are scoped to THIS box's
    // Downloads dir; orchestration endpoints (/peer/list, /peer/dl/remote, /peer/grab, /peer/send) run
    // on the box the user is driving. All gated like /fs/*. Cross-peer calls need LAN access allowed on
    // the far peer (Settings -> Security -> LAN-exempt) or they come back "auth required".
    {
        const _psp = req.url.split("?")[0];
        const _q = () => { try { return new URL(req.url, "http://x").searchParams; } catch { return new URLSearchParams(); } };
        const _dl = () => sysadminBridge.downloadsDir();
        // --- peer-side (serve OUR Downloads to a trusted caller) ---
        if (_psp === "/peer/dl/list" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            sendJson(peerFilesBridge.listDir(_dl(), _q().get("sub") || ""));
            return;
        }
        if (_psp === "/peer/dl/walk" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            // v3147 -- ?hash=1 makes the walk carry a content digest per file. Opt-in because a BROWSE should
            // not pay for it: measured 1.8s over 3193 files / 62 MB, negligible against transferring the same
            // bytes and pure waste for somebody clicking through a directory.
            sendJson({ ok: true, files: peerFilesBridge.walkUnder(_dl(), _q().get("path") || "", { hash: _q().get("hash") === "1" }) });
            return;
        }
        if (_psp === "/peer/dl/get" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const abs = peerFilesBridge.fileAbs(_dl(), _q().get("path") || "", false);
            let st = null; try { st = abs && fs.statSync(abs); } catch {}
            if (!abs || !st || st.isDirectory()) { sendJson({ ok: false, error: "not a file" }); return; }
            // v3160 -- RANGES, SO A HALF-FINISHED TRANSFER CAN RESUME. This wrote 200 and streamed the whole
            // file, in a server that has had an RFC 7233 implementation since v2208 and uses it for video
            // seeking and CBZ pages. FIFTH TIME THIS SESSION A CAPABILITY EXISTED AND NOTHING REACHED FOR IT.
            //
            // *** httpRange IS REUSED, NOT REIMPLEMENTED. *** v3154 found six copies of one predicate and the
            // cost was a world where what you SEE and what a ray can HIT were different sets; a second range
            // parser here would be the same mistake with 416 responses instead of geometry -- and a range
            // parser that disagrees with the one serving video is worse than none, because both look right.
            // parseRange returns { kind: "none" | "range" | "unsatisfiable" } -- NOT null and NOT a bare string.
            // My first version tested `_pr === "unsatisfiable"` and `if (_pr)`, which would have served a 206
            // WITH UNDEFINED BOUNDS for a request carrying no Range header at all, because an object is truthy.
            // The API was one command away and I wrote against the shape I assumed.
            const _pr = httpRange.parseRange(req.headers && req.headers.range, st.size);
            if (_pr && _pr.kind === "unsatisfiable") {
                res.writeHead(416, httpRange.unsatisfiableHeaders(st.size));
                res.end();
                return;
            }
            if (_pr && _pr.kind === "range") {
                res.writeHead(206, httpRange.rangeHeaders(_pr, st.size, "application/octet-stream"));
                fs.createReadStream(abs, { start: _pr.start, end: _pr.end }).pipe(res);
                return;
            }
            // NO Range header is not a degenerate range -- it is the whole file, and it must stay a 200.
            // Answering 206 for an absent header would break every client that does not read Content-Range.
            res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": st.size, "Accept-Ranges": "bytes" });
            fs.createReadStream(abs).pipe(res);
            return;
        }

        // v3160 -- THE MANIFEST A RESUMING RECEIVER NEEDS. chunkVerify has computed per-chunk digests since
        // v3143 and had no way to ask a peer for them: the walk carries ONE whole-file hash (v3147), which
        // answers "is this the same file" and cannot answer "from which byte do I continue".
        //
        // PER FILE AND ON DEMAND, never in the walk. A manifest for every file in a listing would hash the
        // whole tree to browse a directory -- 1.8s over 62 MB measured at v3147, paid for nothing.
        if (_psp === "/peer/dl/manifest" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const abs = peerFilesBridge.fileAbs(_dl(), _q().get("path") || "", false);
            let st = null; try { st = abs && fs.statSync(abs); } catch {}
            if (!abs || !st || st.isDirectory()) { sendJson({ ok: false, error: "not a file" }); return; }
            // chunkVerify is ESM and this file is CJS, so the import is a promise and this handler is not
            // async -- .then rather than await. Computing the digests inline instead would be a SECOND
            // implementation of chunking, which is v3154's mistake with hashes instead of geometry.
            import("../chunkVerify.mjs")
                .then((m) => { sendJson({ ok: true, manifest: m.chunkManifest(fs.readFileSync(abs)) }); })
                // AN ABSENT MANIFEST IS NOT AN EMPTY ONE. Saying why beats returning { chunks: [] }, which a
                // receiver would read as "this file has no content to verify" and accept anything.
                .catch((e) => { sendJson({ ok: false, error: "manifest failed: " + ((e && e.message) || e) }); });
            return;
        }
        if (_psp === "/peer/dl/put" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const abs = peerFilesBridge.fileAbs(_dl(), _q().get("path") || "", true);
            if (!abs) { sendJson({ ok: false, error: "path escapes Downloads" }); return; }
            const ws = fs.createWriteStream(abs);
            req.pipe(ws);
            ws.on("finish", () => sendJson({ ok: true, bytes: ws.bytesWritten }));
            ws.on("error", (e) => { try { sendJson({ ok: false, error: String(e && (e.message || e)) }); } catch {} });
            return;
        }
        // --- orchestration (driven by the local user) ---
        if (_psp === "/peer/list" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const host = (u) => { try { return new URL(u).host; } catch { return u; } };
            const now = Date.now(), cands = [];
            // discovered peers are currently online (mDNS fresh) + carry their advertised identity (caps.id)
            try { for (const d of assetDiscovery.discovered()) { if (!d || !d.url) continue; const nm = (d.caps && (d.caps.name || d.caps.host)) || ""; const e = { id: (d.caps && d.caps.id) || null, url: d.url, name: nm, ip: host(d.url), online: true, lastSeen: d.lastSeen || now }; peerIdentity.note(e); cands.push(e); } } catch {}
            // saved / introduced peers (incl. cross-firewall): include when a recent probe found them online; otherwise
            // background-probe stale ones (throttled) so offline saved peers fall out instead of lingering forever.
            try { for (const u of assetSync.loadPeers()) { if (!u) continue; const r = peerIdentity.regByUrl(u); if (r && r.online && (now - (r.lastSeen || 0)) < 60000) { cands.push({ id: r.id, url: u, name: r.name || "", ip: host(u), online: true, lastSeen: r.lastSeen }); } else if ((now - peerIdentity.lastProbeOf(u)) > 15000) { peerIdentity.markProbed(u); _peerJSON(_peerBase(u), "/node/caps", "GET", null, 2500).then(c => { try { peerIdentity.note({ id: c && c.id, url: u, name: (c && (c.name || c.host)) || "", ip: host(u), online: !!(c && c.ok), lastSeen: Date.now() }); } catch {} }).catch(() => { try { peerIdentity.note({ url: u, ip: host(u), online: false, lastSeen: Date.now() }); } catch {} }); } } } catch {}
            sendJson(peerIdentity.buildList(cands, { now, onlineMs: 60000 }));
            return;
        }
        if (_psp === "/peer/identity" && req.method === "GET") { sendJson({ ok: true, identity: peerIdentity.publicId() }); return; }
        if (_psp === "/peer/favorite" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; } readJson(d => sendJson(peerIdentity.setFavorite((d && d.id) || "", !!(d && d.on)))); return; }
        if (_psp === "/peer/dl/remote" && req.method === "GET") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const peer = (_q().get("peer") || "").replace(/\/$/, ""), sub = _q().get("sub") || "";
            if (!peer) { sendJson({ ok: false, error: "no peer" }); return; }
            fetch(peer + "/peer/dl/list?sub=" + encodeURIComponent(sub), { signal: AbortSignal.timeout(15000) })
                .then(r => r.json()).then(j => sendJson(j)).catch(e => sendJson({ ok: false, error: "peer unreachable or LAN access not allowed there (" + String(e && (e.message || e)) + ")" }));
            return;
        }
        if (_psp === "/peer/grab" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            readJson(async (d) => {
                try {
                    const peer = String((d && d.peer) || "").replace(/\/$/, ""), rel = String((d && d.path) || "");
                    if (!peer || !rel) { sendJson({ ok: false, error: "need peer + path" }); return; }
                    const dl = _dl();
                    const wr = await fetch(peer + "/peer/dl/walk?path=" + encodeURIComponent(rel) + "&hash=1", { signal: AbortSignal.timeout(30000) }).then(r => r.json()).catch(() => null);
                    if (!wr || !wr.ok) { sendJson({ ok: false, error: (wr && wr.error) || "could not list that peer's Downloads (LAN access allowed there?)" }); return; }
                    let files = 0, bytes = 0, errors = 0; const _grabNote = [];
                    for (const f of (wr.files || [])) {
                        const dst = peerFilesBridge.fileAbs(dl, f.rel, true);
                        if (!dst) { errors++; continue; }
                        try {
                            // v3161 -- RESUME FROM A SURVIVING .part, IF THERE IS ONE.
                            //
                            // *** THE .part FILE COULD NEVER HELP BEFORE, AND THE REASON IS THE FETCH SHAPE. ***
                            // arrayBuffer() buffers the WHOLE file before a single byte is written, so an
                            // interrupted DOWNLOAD -- the part that takes ten minutes -- left nothing on disk at
                            // all. Only an interrupted WRITE left a .part, and that is the fast part. The
                            // temp+rename from v3104 protected the destination and could not shorten a retry.
                            //
                            // So: if a .part survives, ASK WHICH OF ITS BYTES ARE TRUSTWORTHY rather than
                            // assuming all of them. resumeRequest returns the end of the last VERIFIED chunk,
                            // never the file length -- trusting the length would resume after bytes nobody
                            // checked, which is how a corrupt prefix becomes permanent (v3143).
                            const _part = dst + ".part";
                            let _have = null, _resumeFrom = 0, _resumeWhy = null, _spliced = null;
                            try { if (fs.existsSync(_part)) _have = fs.readFileSync(_part); } catch {}
                            if (_have && _have.length > 0) {
                                try {
                                    const mres = await fetch(peer + "/peer/dl/manifest?path=" + encodeURIComponent(f.rel), { signal: AbortSignal.timeout(60000) }).then((x) => x.json());
                                    if (mres && mres.ok && mres.manifest) {
                                        const cv = await import("../chunkVerify.mjs");
                                        // v3167 -- AUDIT EVERY CHUNK, not just the prefix. resumeRequest stops
                                        // at the FIRST bad chunk and everything after it is thrown away; the
                                        // manifest carries a hash per chunk, so each can be checked on its own.
                                        // MEASURED on a 7-chunk fixture with ONE corrupt chunk: 1024 bytes to
                                        // refetch against 5976 -- 5.8x. On a short file the two are IDENTICAL,
                                        // and the saving is claimed only where it exists.
                                        const audit = cv.resumeRanges(mres.manifest, _have);
                                        const plan = cv.resumeRequest(mres.manifest, _have);
                                        _resumeFrom = plan.need ? plan.from : mres.manifest.size;
                                        _resumeWhy = plan.why;
                                        // ONE CONTIGUOUS RANGE IS ALL A SINGLE Range HEADER CAN EXPRESS.
                                        // Multipart ranges exist and are a worse conversation, so the tail is
                                        // taken in one request whenever the damage is contiguous -- which is
                                        // every short transfer and every single-chunk corruption. Scattered
                                        // damage falls back to the prefix rule rather than inventing a
                                        // multi-request protocol in a round that has not designed one.
                                        // v3175 -- SCATTERED DAMAGE IS NOW FETCHABLE TOO. v3167 used the audit
                                        // ONLY when it was one contiguous range and fell back to the prefix
                                        // rule otherwise, because several ranges had no design. resumePlan
                                        // gives one: SEVERAL ORDINARY REQUESTS rather than multipart, because
                                        // multipart/byteranges needs a PARSER and a second implementation of
                                        // something subtle is what v3143 refused for Merkle trees and v3154
                                        // spent a round undoing. Bounded at 8 requests; past that the honest
                                        // answer is refetch whole.
                                        const rp = cv.resumePlan(mres.manifest, _have, { maxRequests: 8 });
                                        if (rp.kind === "RANGES" && rp.ranges.length > 1) {
                                            const parts = [];
                                            let allOk = true;
                                            for (const rg of rp.ranges) {
                                                const rr2 = await fetch(peer + "/peer/dl/get?path=" + encodeURIComponent(f.rel),
                                                    { headers: { Range: "bytes=" + rg.start + "-" + rg.end },
                                                      signal: AbortSignal.timeout(300000) });
                                                // THE STATUS DECIDES, PER REQUEST. A peer that ignored one
                                                // Range header sends the WHOLE file for that request, and
                                                // splicing it at rg.start would overwrite everything after.
                                                if (rr2.status !== 206) { allOk = false; break; }
                                                parts.push({ start: rg.start, end: rg.end, body: Buffer.from(await rr2.arrayBuffer()) });
                                            }
                                            if (allOk) {
                                                const sp = cv.spliceRanges(mres.manifest, _have, parts);
                                                if (sp.ok) {
                                                    _grabNote.push(f.rel + ": SCATTERED RESUME -- " + rp.ranges.length +
                                                        " ranges, " + rp.bytes + " bytes instead of " + mres.manifest.size);
                                                    _spliced = sp.buf;      // complete already; no further fetch
                                                } else {
                                                    // NAMED, NOT SWALLOWED. stillBad says WHICH chunk, so the
                                                    // next attempt repeats a request rather than the transfer.
                                                    _grabNote.push(f.rel + ": scattered resume REFUSED -- " + sp.why +
                                                        (sp.stillBad && sp.stillBad.length ? " (chunks " + sp.stillBad.join(",") + ")" : ""));
                                                    _have = null; _resumeFrom = 0;
                                                }
                                            } else { _have = null; _resumeFrom = 0; }
                                        }
                                        if (!_spliced && audit.ranges.length === 1 && audit.bytes < plan.prefixOnlyBytes) {
                                            _resumeFrom = audit.ranges[0].start;
                                            _resumeWhy = "chunk audit: " + audit.bad.length + " corrupt, " +
                                                audit.missing.length + " missing, refetching " + audit.bytes +
                                                " bytes instead of " + audit.prefixOnlyBytes;
                                            _have = _have.subarray(0, _resumeFrom);
                                        }
                                        // DISCARD EVERYTHING PAST THE LAST VERIFIED CHUNK. Keeping bytes that
                                        // happen to be right but sit after a gap is trusting an offset nothing
                                        // validated.
                                        if (_resumeFrom < _have.length) _have = _have.subarray(0, _resumeFrom);
                                    } else { _have = null; }      // no manifest -> no basis to resume; start over
                                } catch { _have = null; }
                            }
                            // A RANGE ONLY WHEN THERE IS SOMETHING TO KEEP. Asking for bytes 0- would be a
                            // whole-file fetch wearing a 206, and the extra header buys nothing.
                            // v3175 -- IF THE SCATTERED PATH ALREADY COMPLETED THE FILE, DO NOT FETCH AGAIN.
                            // spliceRanges only reports ok when EVERY chunk passes the manifest, so there is
                            // nothing left to ask for -- and asking anyway would download the whole file to
                            // arrive at bytes we already hold and have verified.
                            const _hdrs = (!_spliced && _have && _resumeFrom > 0) ? { Range: "bytes=" + _resumeFrom + "-" } : undefined;
                            const rr = _spliced ? null
                                : await fetch(peer + "/peer/dl/get?path=" + encodeURIComponent(f.rel), { headers: _hdrs, signal: AbortSignal.timeout(600000) });
                            if (!rr.ok) { errors++; continue; }
                            // A 206 carries ONLY the requested tail, so the kept prefix is prepended. A server
                            // that ignored the Range and answered 200 sends the WHOLE file -- detected by the
                            // status, not assumed from the request, because assuming would splice a full file
                            // onto a prefix and double its front.
                            const _body = _spliced ? _spliced : Buffer.from(await rr.arrayBuffer());
                            const buf = _spliced ? _spliced
                                : ((rr.status === 206 && _have && _resumeFrom > 0) ? Buffer.concat([_have, _body]) : _body);
                            if (!_spliced && _have && _resumeFrom > 0) {
                                _grabNote.push(f.rel + (rr.status === 206
                                    ? ": RESUMED from byte " + _resumeFrom + (_resumeWhy ? " (" + _resumeWhy + ")" : "")
                                    : ": resume offered and the peer answered " + rr.status + " -- refetched whole"));
                            }
                            // v3104 -- THE WALK ALREADY TOLD US THE SIZE AND NOTHING COMPARED IT. A short read, a
                            // truncated proxy, a stream cut at 90% -- all arrive with rr.ok true and were written
                            // straight to the destination as if complete. The omission v3089 fixed in assetSync,
                            // still open in the path that moves files between Keith's own boxes.
                            const want = Number(f.size);
                            if (Number.isFinite(want) && want >= 0 && buf.length !== want) {
                                errors++; _grabNote.push(f.rel + ": expected " + want + " bytes, got " + buf.length + " -- NOT written"); continue;
                            }
                            // v3147 -- CONTENT, NOT JUST LENGTH. The size check above catches TRUNCATION and
                            // cannot catch CORRUPTION: a proxy serving a same-length error body, a padded
                            // partial write or a flipped bit all arrive at exactly the expected length. An
                            // ABSENT hash is NOT a passing hash -- if the peer could not read the file it sends
                            // hash:null with hashError, and that is refused rather than waved through, which is
                            // v3089's law from assetSync.
                            if (f.hash === null) {
                                errors++; _grabNote.push(f.rel + ": the peer could not hash it (" + (f.hashError || "no reason given") + ") -- NOT written"); continue;
                            }
                            if (typeof f.hash === "string" && f.hash) {
                                const got = crypto.createHash("sha256").update(buf).digest("hex");
                                if (got !== f.hash) {
                                    errors++; _grabNote.push(f.rel + ": SIZE MATCHED AND CONTENT DID NOT (" + got.slice(0, 12) + " != " + f.hash.slice(0, 12) + ") -- corruption, not truncation -- NOT written"); continue;
                                }
                            }
                            // .part THEN RENAME. This wrote DIRECTLY to the destination, so an interrupted write
                            // left a corrupt file at the real path under a plausible name. assetSync has done
                            // temp+rename since v3054; the peer path never did.
                            const tmp = dst + ".part";
                            fs.writeFileSync(tmp, buf);
                            try { fs.renameSync(tmp, dst); }
                            catch { try { fs.copyFileSync(tmp, dst); fs.unlinkSync(tmp); } catch { errors++; continue; } }
                            files++; bytes += buf.length;
                        } catch { errors++; }
                    }
                    // NAME WHAT WENT WRONG. "errors: 3" sends somebody to the network; "expected 4096 got 3712"
                    // sends them to the file. Two different hunts, two different afternoons.
                    sendJson({ ok: errors === 0, files, bytes, errors, dest: dl, mismatches: _grabNote });
                } catch (e) { sendJson({ ok: false, error: String(e && (e.message || e)) }); }
            });
            return;
        }
        if (_psp === "/peer/send" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            readJson(async (d) => {
                try {
                    const peer = String((d && d.peer) || "").replace(/\/$/, ""), src = String((d && d.path) || "").trim().replace(/^["']+|["']+$/g, "");
                    if (!peer || !src) { sendJson({ ok: false, error: "need peer + path" }); return; }
                    if (!fs.existsSync(src)) { sendJson({ ok: false, error: "local path not found: " + src }); return; }
                    const items = peerFilesBridge.walkLocal(src);
                    if (!items.length) { sendJson({ ok: false, error: "nothing to send" }); return; }
                    let files = 0, bytes = 0, errors = 0; const _sendNote = [];
                    for (const it of items) {
                        try {
                            const body = fs.readFileSync(it.abs);
                            const rr = await fetch(peer + "/peer/dl/put?path=" + encodeURIComponent(it.rel), { method: "POST", body, signal: AbortSignal.timeout(600000) }).then(r => r.json()).catch(() => null);
                            if (!rr || !rr.ok) { errors++; continue; }
                            // v3104 -- WE WERE COUNTING WHAT WE HANDED TO fetch, NOT WHAT LANDED. /peer/dl/put
                            // replies { ok, bytes: ws.bytesWritten } and rr IS that parsed body -- THE PEER TELLS
                            // US WHAT IT STORED AND THIS LINE THREW THE ANSWER AWAY, substituting body.length. A
                            // local observation standing in for a fact about somewhere else: exactly the boundary
                            // tell v3103 named, one round later, in the path whose entire job is moving bytes to
                            // another machine.
                            const stored = Number(rr.bytes);
                            if (Number.isFinite(stored) && stored !== body.length) {
                                errors++; _sendNote.push(it.rel + ": sent " + body.length + " bytes, peer stored " + stored); continue;
                            }
                            files++; bytes += (Number.isFinite(stored) ? stored : body.length);
                        } catch { errors++; }
                    }
                    sendJson({ ok: errors === 0, files, bytes, errors, mismatches: _sendNote });
                } catch (e) { sendJson({ ok: false, error: String(e && (e.message || e)) }); }
            });
            return;
        }
        // v1989 — BROWSER-PICKED upload: POST /peer/upload?peer=<peerBase|self>&path=<rel>
        // The body is one file streamed straight from the browser's file/folder picker
        // (server.html's Send dialog). Unlike /peer/send (which reads a path on THIS box's
        // disk), the bytes come from the VISITOR'S machine — so a remote visitor on the
        // hosted page can push their own files/folders into a peer's Downloads (or, with
        // peer=self, into this box's Downloads). Streaming both hops: no buffering, no
        // practical size cap. Trusted-gated like the rest of /peer/*.
        if (_psp === "/peer/upload" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
            const rel = _q().get("path") || "";
            const peer = (_q().get("peer") || "self").replace(/\/$/, "");
            if (!rel) { sendJson({ ok: false, error: "need ?path=<relative dest>" }); return; }
            if (peer === "self" || peer === "") {
                const abs = peerFilesBridge.fileAbs(_dl(), rel, true);
                if (!abs) { sendJson({ ok: false, error: "path escapes Downloads" }); return; }
                const ws = fs.createWriteStream(abs);
                req.pipe(ws);
                ws.on("finish", () => sendJson({ ok: true, bytes: ws.bytesWritten, dest: "self" }));
                ws.on("error", (e) => { try { sendJson({ ok: false, error: String(e && (e.message || e)) }); } catch {} });
                return;
            }
            // relay stream to the peer's /peer/dl/put — validate the target is LAN/mesh, not an open proxy
            let u; try { u = new URL(peer); } catch { sendJson({ ok: false, error: "bad peer url" }); return; }
            const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname);
            if (isIp && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|127\.)/.test(u.hostname)) {
                sendJson({ ok: false, error: "peer must be a LAN/mesh address" }); return;
            }
            const lib = u.protocol === "https:" ? require("https") : http;
            const preq = lib.request({
                host: u.hostname, port: u.port || (u.protocol === "https:" ? 443 : 80),
                path: "/peer/dl/put?path=" + encodeURIComponent(rel), method: "POST",
                timeout: 60 * 60 * 1000,
            }, (pres) => {
                let body = "";
                pres.on("data", (d) => { body += d; if (body.length > 65536) body = body.slice(0, 65536); });
                pres.on("end", () => { try { sendJson(JSON.parse(body)); } catch { sendJson({ ok: pres.statusCode === 200, http: pres.statusCode }); } });
            });
            preq.on("timeout", () => { try { preq.destroy(); } catch {} });
            preq.on("error", (e) => { try { sendJson({ ok: false, error: "peer unreachable (" + String(e && e.message) + ") — LAN access allowed there?" }); } catch {} });
            req.on("close", () => { try { if (!res.writableEnded) preq.destroy(); } catch {} });
            req.pipe(preq);
            return;
        }
    }
    return NEXT;
};

exports.part2 = function (req, res, { _isTrustedReq, _rvzDeps, assetSync, peerRendezvous, readJson, sendJson }) {
    // v1928 — PEER RENDEZVOUS via shared Drive folder: a box writes its reachable addresses (LAN + mesh)
    // to swek-peer-<name>.json; other boxes read the folder and add them as peers. addPeer validates ranges.
    // ( _selfAddrs / _rvzDeps are defined at module scope so the boot-time Drive loop can share them. )
    if (req.method === "POST" && req.url === "/peer/rendezvous/announce") {   // write my addresses to Drive
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => { const deps = _rvzDeps(); if (!deps) { sendJson({ ok: false, error: "Drive not configured (need folderId + credentials)" }); return; }
            try { sendJson(await peerRendezvous.writeSelf(deps)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } })();
        return;
    }
    if (req.method === "GET" && req.url === "/peer/rendezvous/list") {   // read everyone's advertised addresses
        (async () => { const deps = _rvzDeps(); if (!deps) { sendJson({ ok: false, error: "Drive not configured" }); return; }
            try { sendJson(await peerRendezvous.readPeers(deps)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } })();
        return;
    }
    if (req.method === "POST" && req.url === "/peer/rendezvous/sync") {   // read + add everyone (except self) to my peer list
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => { const deps = _rvzDeps(); if (!deps) { sendJson({ ok: false, error: "Drive not configured" }); return; }
            try { sendJson(await peerRendezvous.syncPeers(deps, assetSync.addPeer, deps.selfName)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } })();
        return;
    }
    // v1929 — email path config (trusted senders) + a manual scan of recent mail for SWEK-PEER announcements
    if (req.method === "GET" && req.url === "/peer/rendezvous/email-config") { sendJson(peerRendezvous.getConfig()); return; }
    if (req.method === "POST" && req.url === "/peer/rendezvous/email-config") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => sendJson(peerRendezvous.setConfig(d || {}))); return;
    }
    if (req.method === "POST" && req.url === "/peer/rendezvous/email-check") {   // manually apply the email gate to a supplied message
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { const cfg = peerRendezvous.getConfig(); const r = peerRendezvous.fromEmail(d || {}, cfg.trustedSenders, assetSync.addPeer); sendJson(r); }); return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _driveConfig, _isTrustedReq, _peerBase, assetSync, driveOauth, driveSync, PORT, sendJson }) {
    // v1886 — peer ROSTER via Drive: a shared address book so boxes (incl. across households,
    // over Tailscale/ZeroTier) discover each other without hand-entering VPN IPs. push (write
    // scope) publishes this box's known peers + its own URL to swek-peers.json in the Drive
    // folder; pull (read-only) downloads it and adds each VALID peer (filtered by _isLanPeerUrl,
    // which now accepts Tailscale/ZeroTier ranges). Never trusts arbitrary hosts — the LAN/VPN
    // filter is still the gate.
    {
        const _rsp = req.url.split("?")[0];
        const ROSTER_NAME = "swek-peers.json";
        if (_rsp === "/peer/roster-push" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            (async () => {
                try {
                    const c = _driveConfig();
                    if (!c.oauth || !c.folderId) { sendJson({ ok: false, error: "Drive not connected / no folder ID on this box" }); return; }
                    const self = assetSync.selfUrl(PORT);
                    const peers = assetSync.loadPeers();
                    const roster = Array.from(new Set([...(self ? [self] : []), ...peers]));
                    const body = Buffer.from(JSON.stringify({ updatedAt: Date.now(), peers: roster }, null, 2), "utf8");
                    const token = await driveOauth.refreshAccessToken(c.oauth);
                    // replace any existing roster file: find + (best-effort) leave old ones; upload new
                    try {
                        const r = await driveSync.uploadBytes(token, c.folderId, ROSTER_NAME, body, "application/json");
                        sendJson({ ok: true, published: roster.length, peers: roster, fileId: r.id });
                    } catch (e) {
                        const msg = String(e && e.message || e);
                        sendJson({ ok: false, error: "roster push failed: " + msg + (/insufficient|403/i.test(msg) ? " — this box's Drive consent is read-only; re-connect Drive with WRITE access." : "") });
                    }
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
            return;
        }
        if (_rsp === "/peer/roster-pull" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
            (async () => {
                try {
                    const c = _driveConfig();
                    if (!c.oauth || !c.folderId) { sendJson({ ok: false, error: "Drive not connected / no folder ID on this box (read-only is fine)" }); return; }
                    const token = await driveOauth.refreshAccessToken(c.oauth);
                    const files = (await driveSync.listFolder(token, c.folderId)).filter(f => f.name === ROSTER_NAME);
                    if (!files.length) { sendJson({ ok: false, error: "no " + ROSTER_NAME + " in the Drive folder yet — push one from a box first" }); return; }
                    const text = await driveSync.downloadText(token, files[0].id);
                    let roster = [];
                    try { const j = JSON.parse(text); roster = Array.isArray(j.peers) ? j.peers : []; } catch (e) { sendJson({ ok: false, error: "roster JSON parse failed" }); return; }
                    const self = assetSync.selfUrl(PORT);
                    const added = [], skipped = [];
                    for (const u of roster) {
                        if (self && _peerBase(u) === _peerBase(self)) continue;   // don't add self
                        if (assetSync.isLanPeerUrl(u)) { assetSync.addPeer(u); added.push(u); }
                        else skipped.push(u);
                    }
                    sendJson({ ok: true, added, skipped, peers: assetSync.loadPeers() });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
            })();
            return;
        }
    }
    return NEXT;
};

exports.part4 = function (req, res, { _peerBase, _peerPresence, assetDiscovery, assetSync, netMeter, PORT, sendJson }) {
    if (req.method === "GET" && req.url.split("?")[0] === "/peer/list") {
        const seen = new Map();   // origin -> { url, ip, live? }
        const add = (u, live) => {
            const b = _peerBase(u); if (!b) return;
            let ip = ""; try { ip = new URL(b).hostname; } catch {}
            const cur = seen.get(b) || { url: b, ip };
            if (live) cur.live = live;
            seen.set(b, cur);
        };
        try { for (const p of assetSync.loadPeers()) add(p); } catch {}
        try { for (const d of assetDiscovery.discovered()) { add(d && d.url); try { if (d && d.url) assetSync.addPeer(d.url); } catch {} } } catch {}   // v1920 — persist discovered peers so a wireless beacon gap can't erase them from the list
        try { const ns = netMeter.stats(); for (const p of (ns.peers || [])) { if (p.ip && p.ip !== "127.0.0.1" && p.ip !== "::1") add("http://" + p.ip + ":" + PORT, { inBps: p.inBps, outBps: p.outBps }); } } catch {}
        // v1734 - sticky presence: remember everyone we just saw, then re-add any peer seen within the grace window that a
        // momentary source gap dropped (e.g. a "linked" peer whose inbound link blipped) so the list/count stop flickering.
        for (const p of seen.values()) { try { _peerPresence.mark(p.url, { ip: p.ip }); } catch {} }
        try { for (const e of _peerPresence.list()) { const b = _peerBase(e.url); if (b && !seen.has(b)) seen.set(b, { url: b, ip: (e.info && e.info.ip) || "", remembered: true }); } } catch {}
        let self = ""; try { self = _peerBase(assetSync.selfUrl(PORT) || ""); } catch {}
        const peers = [...seen.values()].filter(p => _peerBase(p.url) !== self);
        sendJson({ ok: true, self, peers });
        return;
    }
    return NEXT;
};

exports.part5 = function (req, res, { _HA_NAME_RE, _peerBase, _peerJSON, assetSync, os, packagerBridge, peerIdentity, PORT, readJson, sendJson }) {
    // v4944 -- install TailRemote ON a peer from the console (the console asks first); the peer verifies and runs it.
    if (req.method === "POST" && req.url.split("?")[0] === "/peer/tailremote/install") {
        readJson(d => { const base = _peerBase(d && d.peer); if (!base) { sendJson({ ok: false, error: "peer required" }); return; } _peerJSON(base, "/tailremote/install", "POST", {}, 12000).then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/peer/tailremote/install/status") {
        const base = _peerBase(new URL(req.url, "http://x").searchParams.get("peer")); if (!base) { sendJson({ ok: false, error: "peer required" }); return; }
        _peerJSON(base, "/tailremote/install/status", "GET", null, 8000).then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/peer/rustdesk/install") {   // v1679 — install RustDesk ON a peer from the console
        readJson(d => { const base = _peerBase(d && d.peer); if (!base) { sendJson({ ok: false, error: "peer required" }); return; } _peerJSON(base, "/rustdesk/install", "POST", {}, 12000).then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/peer/probe") {
        const base = _peerBase(new URL(req.url, "http://x").searchParams.get("peer") || "");
        if (!base) { sendJson({ ok: false, error: "peer required" }); return; }
        Promise.all([
            _peerJSON(base, "/net/info", "GET", null, 3000),
            _peerJSON(base, "/vm/images", "GET", null, 4000),
            _peerJSON(base, "/vm/list", "GET", null, 7000),
            _peerJSON(base, "/node/caps", "GET", null, 3500),
            _peerJSON(base, "/ai/brain/health", "GET", null, 3000),   // v2145 - is the peer running GPU Brain?
        ]).then(([info, images, list, caps, brain]) => {
            const reachable = !!(info && (info.port || info.hostname)) || !!(caps && caps.ok);
            // v2146 - AP-isolation fix: if we can reach this peer, introduce ourselves
            // to it RIGHT NOW (not just on the periodic gossip tick). A wireless peer
            // behind client-isolation can't reach us back, so this POST is the only way
            // it learns us. Fire-and-forget; never blocks or fails the probe response.
            if (reachable) {
                try {
                    let self = ""; try { self = (assetSync.selfUrl(PORT) || "").replace(/\/+$/, ""); } catch {}
                    if (self && self !== base) {
                        let ver = 0; try { ver = packagerBridge.engineVersion(); } catch {}
                        let nm = ""; try { nm = os.hostname(); } catch {}
                        _peerJSON(base, "/net/introduce", "POST", { url: self, name: nm, version: ver }, 3000)
                            .then(r => { if (r && r.added) console.log("[net] introduced this box to " + base + " on probe (it can now list us even if it can't reach back)"); })
                            .catch(() => {});
                    }
                } catch {}
            }
            try { const _h = (u) => { try { return new URL(u).host; } catch { return u; } }; peerIdentity.note({ id: caps && caps.id, url: base, name: (caps && (caps.name || caps.host)) || "", ip: _h(base), online: reachable, lastSeen: Date.now() }); peerIdentity.markProbed(base); } catch {}   // v1676 — feed the dedup registry
            const running = (list && list.ok && Array.isArray(list.running)) ? list.running : [];
            const norm = (p) => String(p || "").replace(/\\/g, "/").toLowerCase();
            const sameVmx = (a, b) => norm(a) === norm(b) || norm(a).split("/").pop() === norm(b).split("/").pop();
            const imgs = (images && images.ok && Array.isArray(images.images)) ? images.images : [];
            const vms = imgs.map(im => ({ name: im.name, vmx: im.vmx, running: running.some(r => sameVmx(r, im.vmx)) }));
            const vmwareUsable = !!(list && list.ok) || imgs.length > 0;   // vmrun resolved, or images configured
            const haRunning = vms.some(v => v.running && _HA_NAME_RE.test(v.name + " " + v.vmx));
            const haConfigured = vms.some(v => _HA_NAME_RE.test(v.name + " " + v.vmx));
            const capsOut = (caps && caps.ok) ? { modelSync: !!caps.modelSync, cpuShare: !!caps.cpuShare, cameras: caps.cameras | 0, gpu: caps.gpu || "", gpuAvail: !!caps.gpuAvail, rustdeskId: caps.rustdeskId || null, tailremoteCan: caps.tailremoteCan === true, tailremote: (typeof caps.tailremote === "string" && /^https:\/\/[a-z0-9.-]+:\d{1,5}$/i.test(caps.tailremote)) ? caps.tailremote : null } : null;
            // v2145 - GPU Brain status for the peer badge. A peer counts as "running
            // brain" when its /ai/brain/health reports a non-offline, non-error state
            // (live / idle / stale = the Deno brain is present). Attach to caps so the
            // peer row can show it alongside the other capability badges.
            if (capsOut && brain && brain.ok && brain.state) {
                capsOut.brainState = brain.state;   // live | idle | stale | offline
                capsOut.brainRunning = (brain.state === "live" || brain.state === "idle" || brain.state === "stale");
                capsOut.brainSolves = brain.fieldPosts | 0;
            }
            sendJson({ ok: true, base, reachable, name: (info && info.hostname) || "", runningCount: running.length, vms, vmwareUsable, haRunning, haConfigured, caps: capsOut, vmError: (list && !list.ok && list.error) || null });
        }).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/peer/vm/start") {
        readJson(d => { const base = _peerBase(d && d.peer); if (!base) { sendJson({ ok: false, error: "peer required" }); return; } _peerJSON(base, "/vm/start", "POST", { vmx: (d && d.vmx) || "", gui: !!(d && d.gui) }, 65000).then(sendJson); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/peer/vm/stop") {
        readJson(d => { const base = _peerBase(d && d.peer); if (!base) { sendJson({ ok: false, error: "peer required" }); return; } _peerJSON(base, "/vm/stop", "POST", { vmx: (d && d.vmx) || "", mode: (d && d.mode) || "soft" }, 65000).then(sendJson); });
        return;
    }
    // v1892 — peer DOCKER control: start/stop a container (e.g. the Dockerized Home Assistant)
    // on a remote peer, the SAME relay pattern as /peer/vm/* above. This node forwards to the
    // peer's own (LAN-trusted) /bgsvc/docker-* routes, so the browser makes no cross-origin call.
    if (req.method === "GET" && req.url.split("?")[0] === "/peer/docker/ps") {
        const q = new URLSearchParams(req.url.split("?")[1] || ""); const base = _peerBase(q.get("peer"));
        if (!base) { sendJson({ ok: false, error: "peer required" }); return; }
        _peerJSON(base, "/bgsvc/docker-ps", "GET", null, 12000).then(sendJson).catch(() => sendJson({ ok: false, error: "peer unreachable" }, 502));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/peer/docker/container") {
        readJson(d => {
            const base = _peerBase(d && d.peer);
            if (!base) { sendJson({ ok: false, error: "peer required" }); return; }
            const name = String((d && d.name) || ""); const action = String((d && d.action) || "");
            if (!name || !["start", "stop", "restart"].includes(action)) { sendJson({ ok: false, error: "name + action(start|stop|restart) required" }); return; }
            _peerJSON(base, "/bgsvc/docker-container", "POST", { name, action }, 65000).then(sendJson).catch(() => sendJson({ ok: false, error: "peer unreachable" }, 502));
        });
        return;
    }
    return NEXT;
};
