// WebGLEngine/ai-bridge/routes/ai.js -- 2026-12-30 -- /ai ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 5 places, so there are 5 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { __dirname, _proxyCapabilityQueued, fs, geminiCommentator, generateAsset, generateCreature, path }) {
    // v448 — Gemini Vision commentary control. The key is set via env or
    // pushed here (e.g. VBA reads it from Windows Credential Manager and
    // POSTs it), so it never lives in client JS or a file on disk.
    if (req.url === "/ai/creature" && req.method === "POST") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            // Key comes from the commentator (shared) or env — never the client.
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            const out = await generateCreature(key, j.prompt, j);
            res.writeHead(out.ok ? 200 : 400, { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    // --- Unified AI gateway (vault-backed) -------------------------------
    // /ai/asset  : describe ANY voxel asset -> validated voxel JSON (Gemini)
    // /ai/chat   : { provider, prompt } -> text, across all 4 providers
    // /ai/key    : { provider, key } -> persist to Windows vault
    // /ai/keys   : masked status of which providers have keys
    if (req.url === "/ai/asset" && req.method === "POST") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            if (!key) {   // v1744 - no local Gemini key: borrow a peer's text2voxel capability (their key never leaves them)
                const pr = await _proxyCapabilityQueued("text2voxel", { prompt: j.prompt, opts: j });   // v1752 - go through the visible pipeline
                res.writeHead(pr && pr.ok ? 200 : 400, { "Content-Type": "application/json" });
                res.end(JSON.stringify(pr || { ok: false, error: "no capability peer" }));
                return;
            }
            const out = await generateAsset(key, j.prompt, j);
            res.writeHead(out.ok ? 200 : 400, { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }

    // v737 — pooled voxel asset generation with file-level cache.
    // POST { prompts: ["beetle","scorpion","spider"] } -> generates each
    // unless cached, returns { items: [{prompt, name, voxels, cached}, ...] }.
    // Cache file: ai-bridge/voxel-cache.json
    // Used by Centipede (insect variety per segment) and Asteroids (Gemini
    // asteroid variants) to pre-warm meshes before spawning entities.
    if (req.url === "/ai/asset/pool" && req.method === "POST") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; }
            catch { res.writeHead(400, {"Content-Type":"application/json"}); res.end('{"ok":false,"error":"invalid_json"}'); return; }
            const prompts = Array.isArray(j.prompts) ? j.prompts.filter(p => typeof p === "string").slice(0, 20) : [];
            if (prompts.length === 0) {
                res.writeHead(400, {"Content-Type":"application/json"});
                res.end('{"ok":false,"error":"missing_prompts"}'); return;
            }
            const cacheFile = path.join(__dirname, "voxel-cache.json");
            let cache = {};
            try { cache = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch {}
            if (typeof cache !== "object" || cache === null) cache = {};
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            const items = [];
            let anyNew = false;
            for (const prompt of prompts) {
                const cleanPrompt = String(prompt).trim().slice(0, 120);
                if (!cleanPrompt) continue;
                const cacheKey = cleanPrompt.toLowerCase();
                if (cache[cacheKey]?.voxels?.length > 0) {
                    items.push({ prompt: cleanPrompt, name: cache[cacheKey].name, voxels: cache[cacheKey].voxels, cached: true });
                    continue;
                }
                if (!key) { items.push({ prompt: cleanPrompt, error: "no_api_key" }); continue; }
                const out = await generateAsset(key, cleanPrompt, {});
                if (out.ok && out.voxels?.length > 0) {
                    cache[cacheKey] = { name: out.name, voxels: out.voxels, ts: Date.now() };
                    anyNew = true;
                    items.push({ prompt: cleanPrompt, name: out.name, voxels: out.voxels, cached: false });
                } else {
                    items.push({ prompt: cleanPrompt, error: out.error || "gen_failed" });
                }
                // Small delay to avoid hammering rate limits
                await new Promise(r => setTimeout(r, 200));
            }
            if (anyNew) {
                try { fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1)); } catch (e) { console.warn("[asset-pool] cache write:", e.message); }
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, items, cacheSize: Object.keys(cache).length }));
        });
        return;
    }
    if (req.url === "/ai/asset/pool/list" && req.method === "GET") {
        const cacheFile = path.join(__dirname, "voxel-cache.json");
        let cache = {};
        try { cache = JSON.parse(fs.readFileSync(cacheFile, "utf8")); } catch {}
        if (typeof cache !== "object" || cache === null) cache = {};
        const list = Object.keys(cache).map(k => ({
            prompt: k, name: cache[k].name, voxelCount: cache[k].voxels?.length || 0, ts: cache[k].ts,
        }));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, count: list.length, items: list }));
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { aiProviders, fs, geminiCommentator, os, path, readJson, sendJson }) {

    // v736 — Gemini image generation via gemini-2.5-flash-image (GA "Nano Banana").
    // The free tier supports image generation with rate limits. Set
    // responseModalities: ["TEXT", "IMAGE"] in generationConfig and
    // each candidate's parts may contain inlineData with mimeType
    // image/png and base64 data. Returns { ok, image: <base64>, mime,
    // caption?: <text>, model }.
    // v1137 — default image generator (gemini | ideogram), so picking Ideogram in
    // settings applies to every image caller without touching each one.
    if (req.url === "/ai/image-provider" && req.method === "GET") { let p = "gemini"; try { p = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".voxelbridge", "imagegen.json"), "utf8")).provider || "gemini"; } catch {} sendJson({ ok: true, provider: p }); return; }
    if (req.url === "/ai/image-provider" && req.method === "POST") { readJson(d => { const p = ((d || {}).provider === "ideogram") ? "ideogram" : "gemini"; try { fs.mkdirSync(path.join(os.homedir(), ".voxelbridge"), { recursive: true }); fs.writeFileSync(path.join(os.homedir(), ".voxelbridge", "imagegen.json"), JSON.stringify({ provider: p })); } catch {} sendJson({ ok: true, provider: p }); }); return; }
    if (req.url === "/ai/mlx-config" && req.method === "GET") { const c = aiProviders.mlxConfig(); sendJson({ ok: true, baseUrl: c.baseUrl || "", model: c.model || "", hasKey: !!c.key }); return; }
    if (req.url === "/ai/mlx-config" && req.method === "POST") { readJson(d => sendJson(aiProviders.setMlxConfig(d || {}))); return; }
    // v1145 — /ai/describe-image — Gemini vision turns a photo into a short phrase
    // tuned for voxel generation, so the engine's text→voxel (Gemini) path can build
    // a model from a photo with no Kaggle. Reuses the same vision call as the Android TV Device.
    if (req.url === "/ai/describe-image" && req.method === "POST") {
        readJson(async (d) => {
            const b64 = String((d && d.imageBase64) || "").replace(/^data:image\/[a-z]+;base64,/i, "");
            if (!b64) return sendJson({ ok: false, error: "no imageBase64" });
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            if (!key) return sendJson({ ok: false, error: "no Gemini API key set (configure it in AI settings)" });
            const model = String((d && d.model) || process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
            const mime = (d && d.mime && /^image\//.test(d.mime)) ? d.mime : "image/png";
            const ask = "Describe the single main subject of this photo as ONE short vivid phrase for building a small blocky VOXEL model. Name the subject, its main colors, and 2-3 distinctive features (ears, tail, markings, shape, pose). No full sentences, no preamble, no quotes — just the phrase. Example: 'tan beagle dog, white chest, floppy brown ears, sitting'.";
            try {
                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
                const body = { contents: [{ role: "user", parts: [{ text: ask }, { inline_data: { mime_type: mime, data: b64 } }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 120 } };
                const resp = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
                const data = await resp.json().catch(() => ({}));
                if (!resp.ok) return sendJson({ ok: false, error: `gemini http_${resp.status}: ${(data && data.error && data.error.message || "").slice(0, 140)}` });
                let text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim().replace(/^["']|["']$/g, "").trim();
                if (!text) return sendJson({ ok: false, error: "no description returned" });
                sendJson({ ok: true, description: text, model });
            } catch (e) { sendJson({ ok: false, error: (e && e.message) || "vision failed" }); }
        });
        return;
    }
    return NEXT;
};

exports.part3 = function (req, res, { _isTrustedReq, aiUsageBridge, sendJson }) {
    // GET /ai/usage -- how much of the Claude Code and Codex subscription limits is used (five-hour session and week), for the dock's
    // CLAUDE 5H / CLAUDE WK / CODEX 5H / CODEX WK gauges. See ai-bridge/aiUsageBridge.js: it borrows each CLI's own sign-in READ-ONLY, never
    // returns or logs a token, and caches for two minutes (?force=1 skips that). Trusted callers only, because it spends this machine's sign-ins.
    if (req.url.split("?")[0] === "/ai/usage" && req.method === "GET") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required", why: "AI usage is only shown on this machine's own pages" }); return; }
        const force = new URL(req.url, "http://x").searchParams.get("force") === "1";
        aiUsageBridge.usage({ force }).then((j) => sendJson(j), (e) => sendJson({ ok: false, error: String((e && e.message) || e) }));
        return;
    }
    return NEXT;
};

exports.part4 = function (req, res, { aiCreds, fs, geminiCommentator, os, path }) {
    if (req.url === "/ai/image" && req.method === "POST") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            let _imgProv = j.provider; if (!_imgProv) { try { _imgProv = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".voxelbridge", "imagegen.json"), "utf8")).provider; } catch {} }
            // v1137 — Ideogram 4.0 image provider (frontier text-in-image). Returns a hosted
            // URL, which we download to base64 so the response matches the Gemini shape.
            if (_imgProv === "ideogram" || /^ideogram/i.test(j.model || "")) {
                const ikey = (aiCreds.getApiKey && aiCreds.getApiKey("ideogram")) || (process.env.IDEOGRAM_API_KEY || "").trim();
                const iprompt = String(j.prompt || "").slice(0, 800);
                if (!ikey) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no_api_key", provider: "ideogram" })); return; }
                if (!iprompt) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "missing_prompt" })); return; }
                try {
                    const gr = await fetch("https://api.ideogram.ai/v1/ideogram-v4/generate", {
                        method: "POST", headers: { "Api-Key": ikey, "Content-Type": "application/json" },
                        body: JSON.stringify({ text_prompt: iprompt, rendering_speed: (j.speed || "DEFAULT") }),
                    });
                    const gd = await gr.json().catch(() => ({}));
                    if (!gr.ok) { res.writeHead(gr.status, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: `http_${gr.status}`, detail: (gd && (gd.message || (gd.error && gd.error.message))) || "" })); return; }
                    const url = gd && gd.data && gd.data[0] && gd.data[0].url;
                    if (!url) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "no_image_in_response" })); return; }
                    const ir = await fetch(url, { signal: AbortSignal.timeout(30000) });
                    const buf = Buffer.from(await ir.arrayBuffer());
                    const mime = ir.headers.get("content-type") || "image/png";
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: true, image: buf.toString("base64"), mime, caption: iprompt, model: "ideogram-v4", sourceUrl: url }));
                } catch (e) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
                return;
            }
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            if (!key) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no_api_key" }));
                return;
            }
            const prompt = String(j.prompt || "").slice(0, 800);
            if (!prompt) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "missing_prompt" }));
                return;
            }
            const model = j.model || "gemini-2.5-flash-image";   // v1042 — "-preview" alias retired (404); GA name. Pass j.model:"gemini-3.1-flash-image" for the newer one.
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
            try {
                const resp = await fetch(endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ role: "user", parts: [{ text: prompt }] }],
                        generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
                    }),
                });
                const data = await resp.json();
                if (!resp.ok) {
                    res.writeHead(resp.status, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: `http_${resp.status}`, detail: data?.error?.message || "" }));
                    return;
                }
                // Walk candidates → parts → find first inlineData (image)
                let image = null, mime = "image/png", caption = "";
                const parts = data?.candidates?.[0]?.content?.parts || [];
                for (const p of parts) {
                    if (p.inlineData?.data) { image = p.inlineData.data; mime = p.inlineData.mimeType || "image/png"; }
                    if (p.text) caption = (caption + " " + p.text).trim();
                }
                if (!image) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "no_image_in_response", caption, finishReason: data?.candidates?.[0]?.finishReason }));
                    return;
                }
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, image, mime, caption, model }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message }));
            }
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    return NEXT;
};

exports.part5 = function (req, res, { aiCreds, aiProviders, geminiCommentator }) {

    if (req.url === "/ai/chat" && req.method === "POST") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const out = await aiProviders.chat(j.provider || "gemini", j.prompt || "", j);
            res.writeHead(out.ok ? 200 : 400, { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.url === "/ai/key" && req.method === "POST") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const out = aiCreds.saveApiKey(j.provider, j.key);
            if (out.ok && j.provider === "gemini") { try { geminiCommentator.setKey(j.key); } catch {} }
            res.writeHead(out.ok ? 200 : 400, { "Content-Type": "application/json" });
            res.end(JSON.stringify(out));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.url === "/ai/keys" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(aiCreds.keyStatus()));
        return;
    }
    if (req.url === "/ai/commentary/status" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(geminiCommentator.status()));
        return;
    }
    if (req.url.startsWith("/ai/commentary/") && req.method === "POST") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            let out;
            if (req.url === "/ai/commentary/key")        out = geminiCommentator.setKey(j.key);
            else if (req.url === "/ai/commentary/start") out = geminiCommentator.start(j);
            else if (req.url === "/ai/commentary/stop")  out = geminiCommentator.stop();
            else if (req.url === "/ai/commentary/once")  { geminiCommentator.triggerOnce(); out = geminiCommentator.status(); }
            else { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "unknown_route" })); return; }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, ...out }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    return NEXT;
};
