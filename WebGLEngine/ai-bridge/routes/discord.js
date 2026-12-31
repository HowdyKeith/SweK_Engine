// WebGLEngine/ai-bridge/routes/discord.js -- 2026-12-30 -- /discord ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { _readWebhookFromCredentials, _writeWebhookToCredentials, http, https }) {

    // v740 — Discord cute-stats post. Accepts { stats: {key:value, ...},
    // title?, emoji? } and formats them into a friendly Discord webhook
    // message. Uses the same stored webhook URL as /discord/test.
    if (req.method === "POST" && req.url === "/discord/post") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 8192) req.destroy(); });
        req.on("end", async () => {
            try {
                const j = JSON.parse(body || "{}");
                const webhookUrl = _readWebhookFromCredentials();
                if (!webhookUrl) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "no_webhook_configured" }));
                    return;
                }
                // Build a cute message. Title at top, then a line per stat
                // with emoji-led key. Stats values are stringified (so the
                // caller can send numbers, strings, whatever).
                const title = String(j.title || "🎮 Engine Stats");
                const emoji = String(j.emoji || "✨");
                const stats = (j.stats && typeof j.stats === "object") ? j.stats : {};
                const lines = [];
                const cuteEmoji = {
                    fps:     "⚡", entities: "🎭", players:  "👥",
                    kaiju:   "🦖", centipede:"🐛", ufos:     "🛸",
                    asteroids:"🪨", score:    "🏆", saved:    "💾",
                    cpu:     "🧠", gpu:      "🎮", mem:      "📦",
                    demo:    "🎬", time:     "⏱",
                };
                for (const [k, v] of Object.entries(stats)) {
                    const e = cuteEmoji[k.toLowerCase()] || "•";
                    lines.push(`${e}  **${k}**: ${v}`);
                    if (lines.length >= 20) break;
                }
                const content = `${emoji} **${title}** ${emoji}\n${lines.join("\n") || "_(no stats)_"}\n_— sent ${new Date().toLocaleTimeString()}_`;
                const u = new URL(webhookUrl);
                const lib = u.protocol === "https:" ? https : http;
                const postData = JSON.stringify({ content });
                const dreq = lib.request(u, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(postData) },
                    timeout: 5000,
                }, (dres) => {
                    let rb = ""; dres.on("data", d => rb += d);
                    dres.on("end", () => {
                        const ok = dres.statusCode >= 200 && dres.statusCode < 300;
                        res.writeHead(ok ? 200 : 502, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok, status: dres.statusCode, preview: content.slice(0, 200) }));
                    });
                });
                dreq.on("error", (e) => {
                    res.writeHead(502, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: e.message }));
                });
                dreq.write(postData);
                dreq.end();
            } catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
            }
        });
        return;
    }

    if (req.method === "GET" && req.url === "/discord/config") {
        const url = _readWebhookFromCredentials();
        let preview = null;
        if (url) {
            // Mask the secret part of the URL: keep "/api/webhooks/<id>/..."
            // up to the slash before the token, then "...****"
            const m = url.match(/^(https:\/\/discord(?:app)?\.com\/api\/webhooks\/\d+)\/(.+)$/);
            if (m) {
                const tok = m[2];
                preview = m[1] + "/" + tok.slice(0, 4) + "…" + tok.slice(-3);
            } else {
                preview = url.slice(0, 32) + "…";
            }
        }
        // v1043 — a GET on the webhook URL returns its {channel_id, guild_id,
        // name}; from those we can build the clickable Discord channel link
        // (https://discord.com/channels/<guild>/<channel>) for the Settings
        // panel. Best-effort with a short timeout; degrades to no link if the
        // network/webhook is unavailable.
        const finish = (extra) => {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(Object.assign({ ok: true, configured: !!url, preview }, extra || {})));
        };
        if (!url) return finish();
        try {
            const https = require("https");
            const u = new URL(url);
            const r = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: "GET", headers: { "User-Agent": "SweKEngine/710" } }, (resp) => {
                let b = ""; resp.on("data", c => b += c);
                resp.on("end", () => {
                    let meta = {}; try { meta = JSON.parse(b || "{}"); } catch {}
                    const ch = meta.channel_id, g = meta.guild_id;
                    const channelUrl = ch ? ("https://discord.com/channels/" + (g || "@me") + "/" + ch) : null;
                    finish({ channelUrl, channelName: meta.name || null });
                });
            });
            r.setTimeout(2500, () => { try { r.destroy(); } catch {} finish(); });
            r.on("error", () => finish());
            r.end();
        } catch { finish(); }
        return;
    }
    if (req.method === "POST" && req.url === "/discord/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => {
            try {
                const j = JSON.parse(body || "{}");
                const url = String(j.webhookUrl || "").trim();
                if (!url) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ ok: false, error: "webhookUrl required" }));
                }
                if (url.length > 512) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ ok: false, error: "URL too long" }));
                }
                const wrote = _writeWebhookToCredentials(url);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, path: wrote }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
            }
        });
        return;
    }
    if (req.method === "DELETE" && req.url === "/discord/config") {
        try {
            _writeWebhookToCredentials(null);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
        return;
    }
    if (req.method === "POST" && req.url === "/discord/test") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => {
            (async () => {
                try {
                    const j = JSON.parse(body || "{}");
                    const url = (j.webhookUrl && String(j.webhookUrl).trim()) || _readWebhookFromCredentials();
                    if (!url) {
                        res.writeHead(400, { "Content-Type": "application/json" });
                        return res.end(JSON.stringify({ ok: false, error: "no webhook configured" }));
                    }
                    // POST a sample embed to the webhook
                    const payload = JSON.stringify({
                        username: "SweK Engine",
                        embeds: [{
                            title: "🎮 Test message from SweK Engine bridge",
                            description: "If you see this, the Discord webhook is working. Toasts from KPopListener will start mirroring here once the Listener picks up the saved webhook (next restart).",
                            color: 0xb83dba,
                            footer: { text: "v710 · " + new Date().toISOString() },
                        }],
                    });
                    const https = require("https");
                    const u = new URL(url);
                    const reqOut = https.request({
                        hostname: u.hostname, path: u.pathname + u.search,
                        method: "POST", headers: {
                            "Content-Type": "application/json",
                            "Content-Length": Buffer.byteLength(payload),
                            "User-Agent": "SweKEngine/710",
                        }, timeout: 10000,
                    }, (resp) => {
                        let buf = "";
                        resp.on("data", c => buf += c);
                        resp.on("end", () => {
                            res.writeHead(200, { "Content-Type": "application/json" });
                            res.end(JSON.stringify({ ok: resp.statusCode < 300, status: resp.statusCode,
                                                    response: buf.slice(0, 300) }));
                        });
                    });
                    reqOut.on("error", (e) => {
                        res.writeHead(502, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: false, error: "Discord post failed: " + e.message }));
                    });
                    reqOut.on("timeout", () => {
                        reqOut.destroy();
                        res.writeHead(504, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ ok: false, error: "Discord timeout (10s)" }));
                    });
                    reqOut.write(payload);
                    reqOut.end();
                } catch (e) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
                }
            })();
        });
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { __dirname, discordVoice, fs, live, path, ttsBridge }) {

    // v1049 — Discord voice. A bot (token from the Discord dev portal, invited
    // with Connect + Speak) joins a voice channel and can SAY (engine TTS) or
    // PLAY audio into it. Config in ai-bridge/discord-voice.json.
    {
        const _dvPath = path.join(__dirname, "discord-voice.json");
        const _dvRead = () => { try { return JSON.parse(fs.readFileSync(_dvPath, "utf8")); } catch { return {}; } };
        const JSONH = { "Content-Type": "application/json" };
        if (req.method === "POST" && req.url === "/discord/voice/config") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
            req.on("end", () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const c = _dvRead();
                if (j.token !== undefined && String(j.token).trim()) c.token = String(j.token).trim();
                if (j.guildId !== undefined) c.guildId = String(j.guildId).trim();
                if (j.channelId !== undefined) c.channelId = String(j.channelId).trim();
                let ok = true; try { fs.writeFileSync(_dvPath, JSON.stringify(c, null, 2)); } catch { ok = false; }
                res.writeHead(ok ? 200 : 500, JSONH); res.end(JSON.stringify({ ok }));
            });
            return;
        }
        if (req.method === "GET" && req.url === "/discord/voice/config") {
            const c = _dvRead(); res.writeHead(200, JSONH);
            res.end(JSON.stringify({ ok: true, guildId: c.guildId || "", channelId: c.channelId || "", tokenSet: !!c.token }));
            return;
        }
        if (req.method === "POST" && req.url === "/discord/voice/connect") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
            req.on("end", async () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const c = _dvRead();
                const li = await discordVoice.login(j.token || c.token);
                if (!li.ok) { res.writeHead(400, JSONH); return res.end(JSON.stringify(li)); }
                const jr = await discordVoice.join({ guildId: j.guildId || c.guildId, channelId: j.channelId || c.channelId });
                res.writeHead(jr.ok ? 200 : 400, JSONH); res.end(JSON.stringify(Object.assign({ login: li }, jr)));
            });
            return;
        }
        if (req.method === "POST" && req.url === "/discord/voice/leave") { res.writeHead(200, JSONH); res.end(JSON.stringify(discordVoice.leave())); return; }
        if (req.method === "GET" && req.url === "/discord/voice/status") { res.writeHead(200, JSONH); res.end(JSON.stringify(Object.assign(discordVoice.status(), { mirror: live.discordVoiceMirror }))); return; }
        if (req.method === "GET" && req.url === "/discord/voice/selftest") { res.writeHead(200, JSONH); res.end(JSON.stringify(discordVoice.selftest())); return; }
        if (req.method === "POST" && req.url === "/discord/voice/mirror") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 512) req.destroy(); });
            req.on("end", () => { let j = {}; try { j = JSON.parse(body || "{}"); } catch {} if (typeof j.enabled === "boolean") live.discordVoiceMirror = j.enabled; res.writeHead(200, JSONH); res.end(JSON.stringify({ ok: true, enabled: live.discordVoiceMirror })); });
            return;
        }
        if (req.method === "POST" && req.url === "/discord/voice/say") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 8192) req.destroy(); });
            req.on("end", async () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const text = String(j.text || "").trim();
                if (!text) { res.writeHead(400, JSONH); return res.end(JSON.stringify({ ok: false, error: "no text" })); }
                const r = await ttsBridge.speak({ text, wav: true, engine: j.engine, voice: j.voice }).catch(e => ({ ok: false, error: String(e && e.message || e) }));
                if (!r || !r.ok || !r.url) { res.writeHead(500, JSONH); return res.end(JSON.stringify({ ok: false, error: (r && r.error) || "tts failed" })); }
                const abs = path.join(__dirname, "..", "tts-out", path.basename(r.url));
                const pr = await discordVoice.play(abs);
                res.writeHead(pr.ok ? 200 : 400, JSONH); res.end(JSON.stringify(Object.assign({ tts: r.url }, pr)));
            });
            return;
        }
        if (req.method === "POST" && req.url === "/discord/voice/play") {
            let body = ""; req.on("data", c => { body += c; if (body.length > 4096) req.destroy(); });
            req.on("end", async () => {
                let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
                const file = String(j.file || j.url || "").trim();
                if (!file) { res.writeHead(400, JSONH); return res.end(JSON.stringify({ ok: false, error: "file or url required" })); }
                const pr = await discordVoice.play(file);
                res.writeHead(pr.ok ? 200 : 400, JSONH); res.end(JSON.stringify(pr));
            });
            return;
        }
    }
    return NEXT;
};
