// WebGLEngine/ai-bridge/routes/demos.js -- 2026-12-30 -- /demos ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. They stood in 2 places, so there are 2 parts: each is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { ENGINE_ROOT, fs, path }) {

    // ---------------------------------------------------------------
    // /demos/list — enumerate the engine's demos/ folder so the
    // browser-side DemoMenu can populate its options at runtime.
    // Response: [{ name, path, description? }, ...]
    // Returns [] if the folder is missing, never errors.
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/demos/list") {
        const demosDir = path.join(ENGINE_ROOT, "demos");
        const out = [];
        try {
            const files = fs.readdirSync(demosDir).filter(f => f.endsWith(".json"));
            files.sort();
            for (const f of files) {
                const abs = path.join(demosDir, f);
                let name = f.replace(/\.json$/, "");
                let description;
                try {
                    const txt = fs.readFileSync(abs, "utf8");
                    const obj = JSON.parse(txt);
                    if (obj && typeof obj.name === "string") name = obj.name;
                    if (obj && typeof obj.description === "string") description = obj.description;
                } catch {
                    // Malformed JSON — still list the file with its filename as label
                    // so the user can find + fix it via the menu.
                }
                out.push({ name, path: `/demos/${f}`, description });
            }
        } catch {
            // demos/ doesn't exist — return empty list
        }
        res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
        });
        res.end(JSON.stringify(out));
        return;
    }
    return NEXT;
};

exports.part2 = function (req, res, { ENGINE_ROOT, fs, path }) {

    // ---------------------------------------------------------------
    // /demos/save — write a generated demo spec to demos/<filename>.
    // Body: { filename: "gen_xyz.json", content: <demo object> }
    // Filename must be sanitary (no path separators, must end in .json).
    // Refuses to overwrite. Returns { ok: true, path } on success.
    // ---------------------------------------------------------------
    if (req.method === "POST" && req.url === "/demos/save") {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", () => {
            let payload;
            try { payload = JSON.parse(body); }
            catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "request body not JSON" }));
                return;
            }
            const filename = String(payload.filename || "");
            // Strict allowlist: alphanumeric, underscore, dash, dot.
            // Must end .json. No leading dot. No path separators.
            if (!/^[a-zA-Z0-9_-]+\.json$/.test(filename)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid filename" }));
                return;
            }
            // content must be a non-null object (not array) — the demo
            // shape requires at minimum a name + camera/sequence.
            if (!payload.content || typeof payload.content !== "object" || Array.isArray(payload.content)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "content must be an object" }));
                return;
            }
            const demosDir = path.join(ENGINE_ROOT, "demos");
            try { fs.mkdirSync(demosDir, { recursive: true }); } catch {}
            const dest = path.join(demosDir, filename);
            // Defense in depth: ensure resolved path is still inside demosDir.
            if (!dest.startsWith(demosDir + path.sep) && dest !== demosDir) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "path escapes demos/" }));
                return;
            }
            // No clobber — generated filenames include a timestamp so
            // collisions only happen on user error or replay attacks.
            if (fs.existsSync(dest)) {
                res.writeHead(409, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "file exists" }));
                return;
            }
            try {
                fs.writeFileSync(dest, JSON.stringify(payload.content, null, 2), "utf8");
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message }));
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, path: `/demos/${filename}` }));
        });
        return;
    }
    return NEXT;
};
