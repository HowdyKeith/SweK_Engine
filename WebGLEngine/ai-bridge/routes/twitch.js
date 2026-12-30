// WebGLEngine/ai-bridge/routes/twitch.js -- 2026-12-30 -- /twitch ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _readWebhookFromCredentials, broadcastAll, broadcastDebug, fs, live, path, twitchClient, twitchEventSub }) {

    // ─── v845 — Twitch chat IRC bridge ─────────────────────────────────
    //
    // 5 endpoints over the shared TwitchClient singleton:
    //   POST /twitch/connect    {token, nick, channel} → connects/joins
    //   POST /twitch/disconnect → quit + close socket
    //   POST /twitch/post       {message} → PRIVMSG to joined channel
    //   GET  /twitch/status     → connection state + recent messages
    //   GET  /twitch/messages?since=N → messages with idx > N (polling)
    //
    // No auth — LAN-only assumption. Token stays in server memory only
    // (never persisted to disk by the bridge itself).
    //
    // Setup steps (see twitchClient.js header for detail):
    //   1. Make/use a Twitch account for the bot.
    //   2. Generate OAuth token at https://twitchtokengenerator.com/ with
    //      scopes: chat:read + chat:edit. Token looks like "oauth:abcd..."
    //   3. POST /twitch/connect with {token, nick: "bot_user", channel: "your_channel"}
    //
    if (req.method === "POST" && req.url === "/twitch/connect") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", async () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            try {
                const result = await twitchClient.connect({
                    token: String(j.token || ""),
                    nick:  String(j.nick  || ""),
                    channel: String(j.channel || ""),
                });
                reply(result, result.ok ? 200 : 400);
            } catch (e) {
                reply({ ok: false, error: e?.message || "connect threw" }, 500);
            }
        });
        return;
    }
    if (req.method === "POST" && req.url === "/twitch/disconnect") {
        twitchClient.disconnect();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
    }
    if (req.method === "POST" && req.url === "/twitch/post") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => {
            const reply = (obj, code = 200) => {
                res.writeHead(code, { "Content-Type": "application/json" });
                res.end(JSON.stringify(obj));
            };
            let j;
            try { j = body ? JSON.parse(body) : {}; }
            catch { return reply({ ok: false, error: "bad JSON body" }, 400); }
            const result = twitchClient.post(String(j.message || ""));
            reply(result, result.ok ? 200 : 400);
        });
        return;
    }
    if (req.method === "GET" && req.url === "/twitch/status") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(twitchClient.status()));
        return;
    }
    if (req.method === "GET" && req.url.startsWith("/twitch/messages")) {
        const url = new URL(req.url, "http://localhost");
        const since = url.searchParams.get("since");
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            ok: true,
            messages: twitchClient.messagesSince(since),
            latestIdx: twitchClient.status().messageCount - 1,
        }));
        return;
    }

    // v1046 — Twitch EventSub + chat-commands routes. EventSub config (client
    // id, broadcaster login, user token) lives in a local JSON file on the
    // bridge; events arrive over a WebSocket and fan out to engine clients.
    {
        const _esPath = path.join(__dirname, "twitch-eventsub.json");
        const _esRead = () => { try { return JSON.parse(fs.readFileSync(_esPath, "utf8")); } catch { return {}; } };
        const _esWrite = (o) => { try { fs.writeFileSync(_esPath, JSON.stringify(o, null, 2)); return true; } catch { return false; } };
        const _twitchDiscordMirror = (kind, event) => {
            let url = null; try { url = _readWebhookFromCredentials(); } catch {}
            if (!url) return;
            const who = event.user_name || event.user_login || "someone";
            const map = {
                "stream.online":     ["🔴 Stream is live", event.broadcaster_user_name || ""],
                "channel.follow":    ["💜 New follower", who],
                "channel.subscribe": ["✨ New subscriber", who + (event.tier ? (" (tier " + event.tier + ")") : "")],
                "channel.cheer":     ["💎 Bits cheered", (event.is_anonymous ? "anonymous" : who) + ": " + (event.bits || "?") + " bits"],
                "channel.raid":      ["📣 Raid incoming", (event.from_broadcaster_user_name || "?") + " with " + (event.viewers || "?") + " viewers"],
            };
            const pair = map[kind] || [kind, ""];
            const payload = JSON.stringify({ username: "SweK Engine", embeds: [{ title: pair[0], description: pair[1], color: 0x9146ff }] });
            try {
                const https = require("https"); const u = new URL(url);
                const r = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } });
                r.on("error", () => {}); r.write(payload); r.end();
            } catch {}
        };

        if (req.method === "POST" && req.url === "/twitch/eventsub/config") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
            req.on("end", () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const cur = _esRead();
                if (j.clientId !== undefined) cur.clientId = String(j.clientId).trim();
                if (j.broadcasterLogin !== undefined) cur.broadcasterLogin = String(j.broadcasterLogin).trim().replace(/^#/, "").toLowerCase();
                if (j.token !== undefined && String(j.token).trim()) cur.token = String(j.token).trim().replace(/^oauth:/i, "");
                if (Array.isArray(j.events)) cur.events = j.events;
                const ok = _esWrite(cur);
                res.writeHead(ok ? 200 : 500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok }));
            });
            return;
        }
        if (req.method === "GET" && req.url === "/twitch/eventsub/config") {
            const c = _esRead();
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, clientId: c.clientId || "", broadcasterLogin: c.broadcasterLogin || "", tokenSet: !!c.token, events: c.events || null }));
            return;
        }
        if (req.method === "POST" && req.url === "/twitch/eventsub/start") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
            req.on("end", async () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const c = _esRead();
                const r = await twitchEventSub.connect({
                    clientId: j.clientId || c.clientId,
                    token: j.token || c.token,
                    broadcasterLogin: j.broadcasterLogin || c.broadcasterLogin,
                    broadcasterId: j.broadcasterId || c.broadcasterId,
                    events: j.events || c.events,
                    log: (line) => { try { broadcastDebug(line); } catch {} },
                    onEvent: (kind, event) => {
                        try { broadcastAll({ type: "twitch:event", kind, event }); } catch {}
                        try { _twitchDiscordMirror(kind, event); } catch {}
                    },
                }).catch(e => ({ ok: false, error: String(e && e.message || e) }));
                res.writeHead(r && r.ok ? 200 : 400, { "Content-Type": "application/json" });
                res.end(JSON.stringify(r || { ok: false }));
            });
            return;
        }
        if (req.method === "POST" && req.url === "/twitch/eventsub/stop") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(twitchEventSub.disconnect()));
            return;
        }
        if (req.method === "GET" && req.url === "/twitch/eventsub/status") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(twitchEventSub.status()));
            return;
        }
        if (req.method === "GET" && req.url.startsWith("/twitch/eventsub/events")) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, events: twitchEventSub.recentEvents(20) }));
            return;
        }
        if (req.method === "POST" && req.url === "/twitch/commands") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 1024) req.destroy(); });
            req.on("end", () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                if (typeof j.enabled === "boolean") live.twitchChatCommandsEnabled = j.enabled;
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, enabled: live.twitchChatCommandsEnabled }));
            });
            return;
        }
        if (req.method === "GET" && req.url === "/twitch/commands") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, enabled: live.twitchChatCommandsEnabled }));
            return;
        }
    }
    return NEXT;
};
