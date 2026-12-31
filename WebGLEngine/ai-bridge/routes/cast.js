// WebGLEngine/ai-bridge/routes/cast.js -- 2026-12-30 -- /cast ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _announcePeers, _isTrustedReq, announceBridge, assetSync, cloudLink, go2rtcBridge, live, PORT, readJson, sendJson }) {
    // v2209 -- CAST TO PEER. The engine already fans announcements out to its LAN peers and each receiver
    // pops a toast. A cast is one of those announcements with a stream attached, so this route adds a
    // message and no machinery: it resolves a go2rtc stream name into a url a PEER can reach -- our LAN
    // address, never `localhost`, which is the one address that means a different box on every box -- and
    // hands it to the same broadcast the disk warning uses.
    if (req.method === "POST" && req.url === "/cast") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only: a cast opens a page on somebody else's screen" }, 403); return; }
        readJson(async (d) => {
            try {
                const body = d || {};
                const self = assetSync.selfUrl(PORT);          // e.g. http://192.168.10.40:8787
                let stream = null;

                if (body.stream && body.stream.url) {
                    stream = body.stream;                       // an explicit url; announceBridge validates it
                } else if (body.source) {
                    // A go2rtc stream by name. go2rtc's own player page speaks WebRTC, which is what makes
                    // this worth doing at all: sub-second, no transcode, no library server.
                    const host = (self.match(/^https?:\/\/([^:/]+)/) || [])[1];
                    if (!host) { sendJson({ ok: false, error: "cannot work out my own LAN address" }); return; }
                    const names = await go2rtcBridge.streamsList().catch(() => []);
                    const list = Array.isArray(names) ? names : Object.keys(names || {});
                    if (!list.includes(body.source)) { sendJson({ ok: false, error: `go2rtc has no stream called "${body.source}"`, streams: list }); return; }
                    stream = {
                        url: `http://${host}:${go2rtcBridge.apiPort}/stream.html?src=${encodeURIComponent(body.source)}`,
                        title: body.title || body.source,
                        mode: "webrtc",
                    };
                } else if (body.path) {
                    // Anything this engine already serves -- a recorded reel, a comic, an mp4. It seeks now.
                    const rel = String(body.path).replace(/^\/+/, "");
                    if (rel.includes("..")) { sendJson({ ok: false, error: "that is not a path" }); return; }
                    stream = { url: self + "/" + rel, title: body.title || rel, mode: "page" };
                } else {
                    sendJson({ ok: false, error: "a cast needs `source` (a go2rtc stream), `path` (a file this engine serves), or `stream.url`" });
                    return;
                }

                const norm = announceBridge.normalizeStream(stream);
                if (!norm) { sendJson({ ok: false, error: "that url is not castable: http, https, ws or wss, and no credentials in it" }); return; }

                const peers = _announcePeers();
                const r = await announceBridge.broadcast({
                    fromName: announceBridge.hostName(), avatar: live.currentAvatarUrl || "",
                    kind: "stream", text: (body.title || norm.title || "a stream") + " \u2014 tap to watch",
                    gestures: ["wave", "speak"], stream: norm,
                }, peers, self);
                try { if (r && r.announcement) cloudLink.publishAnnounce(r.announcement); } catch {}
                sendJson({ ok: true, stream: norm, peers: peers.length, sent: r && r.sent });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    return NEXT;
};
