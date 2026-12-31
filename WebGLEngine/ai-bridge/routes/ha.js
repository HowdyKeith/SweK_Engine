// WebGLEngine/ai-bridge/routes/ha.js -- 2026-12-30 -- /ha ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _hasHa, _proxyCapability, haBridge }) {

    // ---------------------------------------------------------------
    // Home Assistant proxy (haBridge.js). The browser GL window talks to
    // HA THROUGH the bridge so the long-lived token never reaches the
    // browser. Blink "someone detected" = a binary_sensor.*_motion_detected
    // flipping "on", surfaced as a motion event on /ha/events + /ha/stream.
    //   GET  /ha/status              {available, version}
    //   GET  /ha/states[?domain=x]   trimmed entity list
    //   POST /ha/call {domain,service,data}   call any HA service
    //   GET  /ha/events?since=N      motion events since seq N (poll; for VBA)
    //   GET  /ha/stream              SSE motion stream (push; for the GL window)
    // ---------------------------------------------------------------
    {
        const haPath = req.url.split("?")[0];
        const haQuery = req.url.includes("?") ? new URLSearchParams(req.url.split("?")[1]) : new URLSearchParams();

        if (req.method === "GET" && haPath === "/ha/status") {
            haBridge.status()
                .then(s => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(s)); })
                .catch(e => { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ available: false, error: String(e.message || e) })); });
            return;
        }
        if (req.method === "GET" && haPath === "/ha/capabilities") {
            haBridge.capabilities()
                .then(s => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(s)); })
                .catch(e => { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ available: false, error: String(e.message || e), components: [] })); });
            return;
        }
        if (req.method === "GET" && haPath === "/ha/states") {
            haBridge.states(haQuery.get("domain") || null)
                .then(list => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(list)); })
                .catch(e => {
                    // v1184 — when HA simply isn't configured, return an empty list
                    // (200) instead of 502 so pollers (pip-boy alert watch, dashboard)
                    // don't spam errors. Real HA errors still surface as 502.
                    const msg = String(e.message || e);
                    const notCfg = /not set|not configured|HA_URL|HA_TOKEN/i.test(msg);
                    res.writeHead(notCfg ? 200 : 502, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(notCfg ? { states: [], configured: false } : { error: msg }));
                });
            return;
        }
        if (req.method === "GET" && haPath === "/ha/protect") {
            haBridge.nestProtect()
                .then(r => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); })
                .catch(e => { const msg = String(e.message || e); const notCfg = /not set|not configured|HA_URL|HA_TOKEN/i.test(msg); res.writeHead(notCfg ? 200 : 502, { "Content-Type": "application/json" }); res.end(JSON.stringify(notCfg ? { ok: true, detectors: [], count: 0, configured: false } : { ok: false, error: msg })); });
            return;
        }
        if (req.method === "GET" && haPath === "/ha/presence") {
            haBridge.presence()
                .then(r => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); })
                .catch(e => { const msg = String(e.message || e); const notCfg = /not set|not configured|HA_URL|HA_TOKEN/i.test(msg); res.writeHead(notCfg ? 200 : 502, { "Content-Type": "application/json" }); res.end(JSON.stringify(notCfg ? { ok: true, people: [], devices: [], rooms: [], zones: [], configured: false } : { ok: false, error: msg })); });
            return;
        }
        if (req.method === "GET" && haPath === "/ha/events") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(haBridge.eventsSince(haQuery.get("since") || 0)));
            return;
        }
        if (req.method === "GET" && haPath === "/ha/stream") {
            res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" });
            haBridge.addSseClient(res);
            req.on("close", () => haBridge.removeSseClient(res));
            return;
        }
        if (req.method === "POST" && haPath === "/ha/call") {
            let body = "";
            req.on("data", (chunk) => { body += chunk; if (body.length > 8192) { res.writeHead(413); res.end("body too large"); req.destroy(); } });
            req.on("end", () => {
                let d;
                try { d = JSON.parse(body || "{}"); }
                catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "invalid_json" })); return; }
                if (!_hasHa()) {   // v1744 - no local HA: borrow a peer's ha capability (their token never leaves them; safe domains only)
                    _proxyCapability("ha", { domain: d.domain, service: d.service, data: d.data || {} })
                        .then(r => { res.writeHead(r && r.ok ? 200 : 400, { "Content-Type": "application/json" }); res.end(JSON.stringify(r || { ok: false, error: "no HA peer" })); });
                    return;
                }
                haBridge.callService(d.domain, d.service, d.data || {})
                    .then(r => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); })
                    .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); });
            });
            req.on("error", () => { res.writeHead(500); res.end("error"); });
            return;
        }
        // v1867 — list notify.* services so the UI can offer the Android TV Device as a toast target.
        if (req.method === "GET" && haPath === "/ha/notify-services") {
            haBridge.notifyServices().then(r => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); })
                .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
            return;
        }
        // v1867 — push a toast/overlay to an Android TV (Shield) via notify.<service>.
        if (req.method === "POST" && haPath === "/ha/tv-notify") {
            let body = "";
            req.on("data", (chunk) => { body += chunk; if (body.length > 8192) { res.writeHead(413); res.end("body too large"); req.destroy(); } });
            req.on("end", () => {
                let d; try { d = JSON.parse(body || "{}"); } catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "invalid_json" })); return; }
                const done = (r, code) => { res.writeHead(code || (r && r.ok ? 200 : 400), { "Content-Type": "application/json" }); res.end(JSON.stringify(r)); };
                const data = {};
                if (d.duration != null) data.duration = Math.max(1, parseInt(d.duration, 10) || 5);
                if (d.position) data.position = String(d.position);
                if (d.fontsize) data.fontsize = String(d.fontsize);
                if (d.color) data.color = String(d.color);
                if (d.transparency) data.transparency = String(d.transparency);
                if (d.interrupt != null) data.interrupt = d.interrupt ? 1 : 0;
                if (!_hasHa()) {   // borrow a peer near the TV (their token stays with them)
                    const svc = String(d.service || "").replace(/^notify\./, "").trim();
                    const payload = { message: String(d.message || "") }; if (d.title) payload.title = String(d.title); if (Object.keys(data).length) payload.data = data;
                    _proxyCapability("ha", { domain: "notify", service: svc, data: payload }).then(r => done(r || { ok: false, error: "no HA peer" }));
                    return;
                }
                haBridge.notifyTv(d.service, d.message, d.title, Object.keys(data).length ? data : undefined).then(done)
                    .catch(e => done({ ok: false, error: String(e && e.message || e) }, 502));
            });
            req.on("error", () => { res.writeHead(500); res.end("error"); });
            return;
        }
    }
    return NEXT;
};

exports.part2 = function (req, res, { _solar, fs, HA_CAST_FILE, HA_SPEAKER_FILE, haBridge, haCast, haCastCfg, haSolar, haSpeak, haSpeakerCfg }) {
    // v740 — solar values cached by haSolar.js. Returns { available, stale,
    // lastOkMs, values: {entity_id: {state, unit, name, ts}} }. The Pip
    // panel + engine can poll this endpoint to render a "☀ N.NkW" chip.
    // v4063 — served by whichever source SOLAR_SOURCE selected. The reply shape is identical either
    // way; the direct reader adds source/host/batterySource so a reader CAN tell, without having to.
    if (req.method === "GET" && req.url === "/ha/solar") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(_solar().latest()));
        return;
    }
    // v1051 — read/write which HA entities map to which solar role + which
    // lights the battery level colors ("the ball"). GET returns the stored
    // config; POST merges + persists to ha-solar.json and re-polls. The
    // Settings "Solar / Battery" section drives this.
    if (req.method === "GET" && req.url === "/ha/solar/config") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(haSolar.getConfig()));
        return;
    }
    if (req.method === "POST" && req.url === "/ha/solar/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 8192) req.destroy(); });
        req.on("end", () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            const cfg = haSolar.setConfig(j);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg }));
        });
        return;
    }
    // v1054 — house-speaker (HA media_player) TTS mirror config + test.
    if (req.method === "GET" && req.url === "/ha/speaker/config") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(haSpeakerCfg));
        return;
    }
    if (req.method === "POST" && req.url === "/ha/speaker/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            if (typeof j.enabled === "boolean") haSpeakerCfg.enabled = j.enabled;
            if (typeof j.target === "string") haSpeakerCfg.target = j.target.trim();
            if (j.mode === "ha-tts" || j.mode === "bridge-wav") haSpeakerCfg.mode = j.mode;
            if (typeof j.ttsEntity === "string" && j.ttsEntity.trim()) haSpeakerCfg.ttsEntity = j.ttsEntity.trim();
            try { fs.writeFileSync(HA_SPEAKER_FILE, JSON.stringify(haSpeakerCfg, null, 2)); } catch {}
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: haSpeakerCfg }));
        });
        return;
    }
    if (req.method === "POST" && req.url === "/ha/speaker/say") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 8192) req.destroy(); });
        req.on("end", async () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            const text = String(j.text || "").trim();
            if (!text) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "no text" })); }
            // honor an explicit target/enabled for a one-off test even if mirror is off
            const wasEnabled = haSpeakerCfg.enabled, wasTarget = haSpeakerCfg.target;
            if (j.target) haSpeakerCfg.target = String(j.target).trim();
            haSpeakerCfg.enabled = true;
            try { await haSpeak(text, null); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true })); }
            catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); }
            finally { haSpeakerCfg.enabled = wasEnabled; haSpeakerCfg.target = wasTarget; }
        });
        return;
    }
    // v1056 — cast a picture/video to an HA display.
    if (req.method === "GET" && req.url === "/ha/cast/config") {
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(haCastCfg)); return;
    }
    if (req.method === "POST" && req.url === "/ha/cast/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
        req.on("end", () => { let j = {}; try { j = JSON.parse(body || "{}"); } catch {} if (typeof j.target === "string") haCastCfg.target = j.target.trim(); try { fs.writeFileSync(HA_CAST_FILE, JSON.stringify(haCastCfg, null, 2)); } catch {} res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, config: haCastCfg })); });
        return;
    }
    if (req.method === "POST" && req.url === "/ha/cast") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", async () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            try { const r = await haCast(j.target, j.url, j.type); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, result: r })); }
            catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); }
        });
        return;
    }
    if (req.method === "POST" && req.url === "/ha/cast/stop") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 1024) req.destroy(); });
        req.on("end", async () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            const tgt = String(j.target || haCastCfg.target || "").trim();
            try { if (tgt) await haBridge.callService("media_player", "media_stop", { entity_id: tgt }); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true })); }
            catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); }
        });
        return;
    }
    // v1058 — calendar events + to-do items for the agenda panel.
    if (req.method === "GET" && req.url.split("?")[0] === "/ha/calendar") {
        const q = new URL(req.url, "http://x"); const entity = q.searchParams.get("entity"); const days = Math.max(1, Math.min(60, parseInt(q.searchParams.get("days") || "7", 10)));
        if (!entity) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "entity required" })); }
        const start = new Date(), end = new Date(Date.now() + days * 86400000);
        haBridge.calendars(entity, start.toISOString(), end.toISOString())
            .then(ev => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, events: ev })); })
            .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/ha/todo") {
        const q = new URL(req.url, "http://x"); const entity = q.searchParams.get("entity");
        if (!entity) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "entity required" })); }
        haBridge.todoItems(entity)
            .then(items => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, items })); })
            .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); });
        return;
    }
    // v1061 — proxy a camera snapshot (e.g. for the doorbell -> screen wall).
    if (req.method === "GET" && req.url.split("?")[0] === "/ha/camera_snapshot") {
        const q = new URL(req.url, "http://x"); const entity = q.searchParams.get("entity");
        if (!entity) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "entity required" })); }
        haBridge.cameraSnapshot(entity)
            .then(img => { res.writeHead(200, { "Content-Type": img.contentType || "image/jpeg", "Content-Length": img.buffer.length, "Cache-Control": "no-store" }); res.end(img.buffer); })
            .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); });
        return;
    }
    return NEXT;
};
