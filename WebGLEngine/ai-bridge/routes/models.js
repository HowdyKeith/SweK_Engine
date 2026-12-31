// WebGLEngine/ai-bridge/routes/models.js -- 2026-12-30 -- /models ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { ENGINE_ROOT, fs, path }) {

    // GET /models/list — enumerate models/ folder for procedural
    // model JSON files (Ollama-generated creature/structure specs).
    // Mirrors /demos/list semantics. Subfolder support: pass ?dir=scene
    // to scope to models/scene/.
    if (req.method === "GET" && req.url.startsWith("/models/list")) {
        const u = new URL(req.url, `http://${req.headers.host}`);
        const dir = u.searchParams.get("dir") ?? "";
        const safeDir = dir.replace(/[^a-z0-9_\-]/gi, "");
        const modelsDir = path.join(ENGINE_ROOT, "models", safeDir);
        let entries = [];
        try {
            if (fs.existsSync(modelsDir)) {
                entries = fs.readdirSync(modelsDir)
                    .filter(f => f.toLowerCase().endsWith(".json"))
                    .map(f => f.slice(0, -5));
            }
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: e.message }));
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, models: entries, dir: safeDir }));
        return;
    }

    // POST /models/save — write a procedural model spec to
    // models/<dir>/<filename>.json. Body: { dir, filename, content }.
    // Same security model as /demos/save: refuses writes that
    // escape the engine root.
    if (req.method === "POST" && req.url === "/models/save") {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", () => {
            let msg;
            try { msg = JSON.parse(body); }
            catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "request body not JSON" }));
                return;
            }
            const filename = (msg.filename || "").trim();
            const dir = (msg.dir || "").trim();
            if (!filename || !/^[a-z0-9_\-]+\.json$/i.test(filename)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid filename" }));
                return;
            }
            if (dir && !/^[a-z0-9_\-]+$/i.test(dir)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "invalid dir" }));
                return;
            }
            if (typeof msg.content !== "object" || msg.content === null) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "content must be an object" }));
                return;
            }
            const targetDir = path.join(ENGINE_ROOT, "models", dir);
            const target = path.join(targetDir, filename);
            if (!target.startsWith(path.join(ENGINE_ROOT, "models") + path.sep)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "path escapes models/" }));
                return;
            }
            try {
                fs.mkdirSync(targetDir, { recursive: true });
                fs.writeFileSync(target, JSON.stringify(msg.content, null, 2), "utf8");
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message }));
                return;
            }
            const rel = dir ? `/models/${dir}/${filename}` : `/models/${filename}`;
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, path: rel }));
        });
        return;
    }
    return NEXT;
};
