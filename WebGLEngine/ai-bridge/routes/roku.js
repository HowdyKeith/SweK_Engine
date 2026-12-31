// WebGLEngine/ai-bridge/routes/roku.js -- 2026-12-30 -- /roku ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, fs, path, rokuTv }) {

    // v733 — Roku ECP (External Control Protocol) remote endpoint.
    // Roku TVs expose a documented REST API on port 8060. No ADB needed,
    // no debug mode required — just LAN connectivity. We POST to:
    //   /keypress/<Key>     → simulate remote button
    //   /launch/<AppId>     → launch app (12=Netflix, 837=YouTube, etc.)
    //   /search/browse      → universal search with keyword
    //   /                   → device info (GET)
    //
    // POST body: { ip, action: "key"|"launch"|"search"|"info", key/appId/text }
    if (req.method === "POST" && req.url === "/roku/exec") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", async () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j; try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const ip = String(j.ip || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
                return reply({ ok: false, error: `invalid IP: ${ip}` }, 400);
            }
            const action = String(j.action || "");
            const http = require("http");
            // Roku ECP returns 200 with empty body for keypress/launch.
            // /query/* returns XML; we don't parse, just pass through.
            const doRequest = (method, path) => new Promise((resolve, reject) => {
                const r2 = http.request({ host: ip, port: 8060, path, method, timeout: 4000 }, (rs) => {
                    let data = "";
                    rs.on("data", c => data += c);
                    rs.on("end", () => resolve({ status: rs.statusCode, body: data }));
                });
                r2.on("error", reject);
                r2.on("timeout", () => { r2.destroy(); reject(new Error("timeout")); });
                r2.end();
            });
            try {
                if (action === "key") {
                    const key = String(j.key || "").replace(/[^A-Za-z0-9_]/g, "");
                    if (!key) return reply({ ok: false, error: "key: missing key" }, 400);
                    const r2 = await doRequest("POST", `/keypress/${key}`);
                    return reply({ ok: r2.status === 200, status: r2.status });
                }
                if (action === "launch") {
                    const appId = String(j.appId || "").replace(/[^0-9]/g, "");
                    if (!appId) return reply({ ok: false, error: "launch: missing appId" }, 400);
                    const r2 = await doRequest("POST", `/launch/${appId}`);
                    return reply({ ok: r2.status === 200, status: r2.status });
                }
                if (action === "search") {
                    const text = String(j.text || "").replace(/[^A-Za-z0-9 \-_.]/g, "");
                    if (!text) return reply({ ok: false, error: "search: missing text" }, 400);
                    const r2 = await doRequest("POST", `/search/browse?keyword=${encodeURIComponent(text)}&launch=true`);
                    return reply({ ok: r2.status === 200, status: r2.status });
                }
                if (action === "info") {
                    const r2 = await doRequest("GET", "/");
                    return reply({ ok: true, status: r2.status, info: r2.body });
                }
                if (action === "apps") {
                    const r2 = await doRequest("GET", "/query/apps");
                    return reply({ ok: true, status: r2.status, apps: r2.body });
                }
                if (action === "type") {
                    // Type a string by firing per-char Lit_<char> keypresses
                    const text = String(j.text || "").slice(0, 80);
                    let ok = true;
                    for (const ch of text) {
                        const r2 = await doRequest("POST", `/keypress/Lit_${encodeURIComponent(ch)}`);
                        if (r2.status !== 200) { ok = false; break; }
                    }
                    return reply({ ok });
                }
                return reply({ ok: false, error: `unknown action: ${action}` }, 400);
            } catch (e) {
                return reply({ ok: false, error: e.message });
            }
        });
        return;
    }

    // v1158 — proxy a Roku channel icon so the in-engine launch grid can show
    // real app icons. GET /roku/icon?ip=<ip>&id=<appId> -> Roku /query/icon/<id>.
    if (req.method === "GET" && req.url.startsWith("/roku/icon")) {
        try {
            const u = new URL(req.url, "http://x");
            const rip = String(u.searchParams.get("ip") || "").trim();
            const rid = String(u.searchParams.get("id") || "").replace(/[^0-9]/g, "");
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(rip) || !rid) { res.writeHead(400); res.end("bad params"); return; }
            const http = require("http");
            const r2 = http.request({ host: rip, port: 8060, path: `/query/icon/${rid}`, method: "GET", timeout: 4000 }, (rs) => {
                res.writeHead(rs.statusCode || 200, { "Content-Type": rs.headers["content-type"] || "image/png", "Cache-Control": "max-age=3600" });
                rs.pipe(res);
            });
            r2.on("error", () => { try { res.writeHead(502); res.end("roku unreachable"); } catch {} });
            r2.on("timeout", () => { try { r2.destroy(); res.writeHead(504); res.end("timeout"); } catch {} });
            r2.end();
        } catch (e) { try { res.writeHead(500); res.end(String(e && e.message || e)); } catch {} }
        return;
    }

    // v1159 — cast an HLS/MP4/etc. URL to a Roku via ECP /input/<fmt>?url=...
    // (the go2rtc -> Roku recipe). Pre-flights the source so we don't black-screen
    // the TV. POST /roku/cast { ip, url, format?("auto"|"hls"|"mp4"|"dash"|"mkv"), check? }
    if (req.method === "POST" && req.url === "/roku/cast") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            const reply = (o, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
            let j; try { j = body ? JSON.parse(body) : {}; } catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const rip = String(j.ip || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(rip)) return reply({ ok: false, error: `invalid IP: ${rip}` }, 400);
            const url = String(j.url || "").trim();
            if (!/^https?:\/\//i.test(url)) return reply({ ok: false, error: "url must be http(s)://" }, 400);
            let fmt = String(j.format || "auto").toLowerCase();
            if (fmt === "auto") fmt = /\.m3u8(\?|$)/i.test(url) ? "hls" : /\.mpd(\?|$)/i.test(url) ? "dash" : /\.mkv(\?|$)/i.test(url) ? "mkv" : "mp4";
            const http = require("http"), https = require("https");
            // pre-flight: did the source server answer at all? (reachable, stream running)
            if (j.check !== false) {
                const reachable = await new Promise((resolve) => {
                    try {
                        const lib = url.toLowerCase().startsWith("https") ? https : http;
                        const rq = lib.request(url, { method: "HEAD", timeout: 4000 }, (rs) => { resolve((rs.statusCode || 0) < 500); rs.resume(); });
                        rq.on("error", () => resolve(false)); rq.on("timeout", () => { try { rq.destroy(); } catch {} resolve(false); }); rq.end();
                    } catch { resolve(false); }
                });
                if (!reachable) return reply({ ok: false, error: "source URL not reachable — start the stream first (or pass check:false to skip the pre-flight)" });
            }
            if (String(j.via || "auto") === "auto") { rokuTv.cast(rip, url, fmt).then(reply, (e) => reply({ ok: false, error: String((e && e.message) || e), code: (e && e.code) || undefined })); return; }   // 2026-12-25 -- through the channel that is on it: Roku's own player is said to be closed to other programs since 2022
            const path = String(j.via) === "dev"
                ? `/launch/dev?contentId=${encodeURIComponent(url)}&mediaType=${encodeURIComponent(fmt)}`   // deep-link the sideloaded VoxelCaster channel
                : `/input/${encodeURIComponent(fmt)}?url=${encodeURIComponent(url)}`;                        // native ECP media player
            const r2 = await new Promise((resolve) => {
                const rq = http.request({ host: rip, port: 8060, path, method: "POST", timeout: 6000 }, (rs) => { let d = ""; rs.on("data", c => d += c); rs.on("end", () => resolve({ status: rs.statusCode, body: d })); });
                rq.on("error", e => resolve({ error: e.message })); rq.on("timeout", () => { try { rq.destroy(); } catch {} resolve({ error: "timeout" }); }); rq.end();
            });
            if (r2.error) return reply({ ok: false, error: r2.error });
            return reply({ ok: r2.status === 200 || r2.status === 204, status: r2.status, format: fmt });
        });
        return;
    }

    // v1160 — sideload the bundled VoxelCaster channel to a dev-mode Roku.
    // Roku's dev Application Installer lives at http://<ip>/plugin_install (port
    // 80) behind HTTP Digest auth (user "rokudev" + the dev password set on the
    // TV). Dev Mode itself must be enabled ON THE TV first (manual remote code) —
    // that part can't be automated. POST /roku/sideload { ip, password, zipPath?, zipUrl? }
    if (req.method === "POST" && req.url === "/roku/sideload") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            const reply = (o, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
            let j; try { j = body ? JSON.parse(body) : {}; } catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const rip = String(j.ip || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(rip)) return reply({ ok: false, error: `invalid IP: ${rip}` }, 400);
            const pw = String(j.password || "");
            if (!pw) return reply({ ok: false, error: "dev password required (you set it on the TV when enabling Developer Mode)" }, 400);
            const http = require("http"), crypto = require("crypto");
            // resolve the channel zip: explicit URL, explicit path, or the bundled one
            let zip;
            try {
                if (j.zipUrl) { const r = await fetch(String(j.zipUrl)); if (!r.ok) throw new Error("zipUrl HTTP " + r.status); zip = Buffer.from(await r.arrayBuffer()); }
                else { const zp = j.zipPath ? String(j.zipPath) : path.join(__dirname, "..", "roku-channel", "voxelcaster.zip"); zip = fs.readFileSync(zp); }
            } catch (e) { return reply({ ok: false, error: "couldn't read channel zip: " + (e && e.message || e) }); }
            const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
            const URI = "/plugin_install", USER = "rokudev";
            const rawReq = (headers, payload) => new Promise((resolve, reject) => {
                const rq = http.request({ host: rip, port: 80, path: URI, method: "POST", timeout: 25000, headers: headers || {} }, (rs) => { const d = []; rs.on("data", c => d.push(c)); rs.on("end", () => resolve({ status: rs.statusCode, headers: rs.headers, body: Buffer.concat(d).toString() })); });
                rq.on("error", reject); rq.on("timeout", () => { try { rq.destroy(); } catch {} reject(new Error("timeout")); });
                if (payload) rq.write(payload); rq.end();
            });
            try {
                // 1) unauthenticated POST -> 401 with the Digest challenge
                const r1 = await rawReq({});
                if (r1.status !== 401) return reply({ ok: false, error: `expected a 401 auth challenge, got ${r1.status} — is Developer Mode enabled on the TV?` });
                const wa = r1.headers["www-authenticate"] || "";
                const pick = (k) => (wa.match(new RegExp(k + '="?([^",]+)"?')) || [])[1] || "";
                const realm = pick("realm"), nonce = pick("nonce"), qop = pick("qop"), opaque = pick("opaque");
                const cnonce = crypto.randomBytes(8).toString("hex"), nc = "00000001";
                const ha1 = md5(USER + ":" + realm + ":" + pw), ha2 = md5("POST:" + URI);
                const resp = qop ? md5([ha1, nonce, nc, cnonce, qop, ha2].join(":")) : md5([ha1, nonce, ha2].join(":"));
                let auth = `Digest username="${USER}", realm="${realm}", nonce="${nonce}", uri="${URI}", response="${resp}"`;
                if (qop) auth += `, qop=${qop}, nc=${nc}, cnonce="${cnonce}"`;
                if (opaque) auth += `, opaque="${opaque}"`;
                // 2) multipart upload (mysubmit=Install, archive=<zip>)
                const b = "----voxel" + crypto.randomBytes(8).toString("hex");
                const pre = Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="mysubmit"\r\n\r\nInstall\r\n--${b}\r\nContent-Disposition: form-data; name="archive"; filename="voxelcaster.zip"\r\nContent-Type: application/zip\r\n\r\n`);
                const post = Buffer.from(`\r\n--${b}--\r\n`);
                const payload = Buffer.concat([pre, zip, post]);
                const r2 = await rawReq({ Authorization: auth, "Content-Type": `multipart/form-data; boundary=${b}`, "Content-Length": payload.length }, payload);
                const okText = /Install Success|Application Received|Identical to the\s|Screensaver Received/i.test(r2.body);
                if (r2.status === 401) return reply({ ok: false, error: "auth rejected — check the dev password you set on the TV" });
                return reply({ ok: r2.status === 200 && okText !== false, status: r2.status, message: okText ? "VoxelCaster installed" : "uploaded (status " + r2.status + ") — check the TV" });
            } catch (e) { return reply({ ok: false, error: (e && e.message) || "sideload failed" }); }
        });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { rokuTv, sendJson }) {

    // v733/v741/v1110 -- Roku discovery: called aloud (SSDP) out of every interface, since the default one is often not the home's, and knocked at on port 8060 across each /24, which finds a
    // Roku where multicast is blocked. 2026-12-25: moved as it stood into ai-bridge/rokuTv.js, where the list of TVs asks the same.
    if (req.method === "GET" && req.url.startsWith("/roku/discover")) {
        rokuTv.find({ scan: !/[?&]scan=0/.test(req.url) }).then((r) => sendJson({ ok: true, count: r.devices.length, devices: r.devices.map((d) => ({ ip: d.ip, name: d.name || "(roku)", model: d.model || "", via: d.via === "before" ? "ssdp" : d.via || "ssdp" })), scannedSubnets: r.subnets, elapsedMs: r.elapsedMs }), (e) => sendJson({ ok: false, error: String((e && e.message) || e), devices: [] }));
        return;
    }
    return NEXT;
};
