// WebGLEngine/ai-bridge/routes/variants.js -- 2026-12-30 -- /variants ROUTES, OUT OF ai-bridge/server.js.
//
// Moved as they stood, word for word, their comments with them; only the path of a require is one folder longer. It is called from the very place where it
// stood, so what is asked before and after it is the same. A part answers NEXT when none of its routes took the request. What it leans on is handed in by name; what
// server.js changes while it runs stands behind "live", which reads and sets the variable itself.
// Not "use strict": server.js is not, and a move changes nothing. Gate: tools/ship/bridgeParts-selfcheck.mjs.
const NEXT = require("./next.js");

exports.part1 = function (req, res, { readVariantsFile, writeVariantsFile }) {

    // ---------------------------------------------------------------
    // Round 91 — variants persistence.
    // GET  /variants/list      → { variants: [{baseKind, suffix, description}, ...] }
    // POST /variants/save      body: { baseKind, suffix, description }
    // GET  /variants/failed    → { names: [...] }
    // POST /variants/failed    body: { name } — record a failed name
    //
    // Storage: ENGINE_ROOT/variants_persistent.json (JSON dict). Atomic
    // writes via tmp+rename so a crash mid-save can't corrupt the file.
    // ---------------------------------------------------------------
    if (req.method === "GET" && req.url === "/variants/list") {
        const out = readVariantsFile().variants || [];
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        res.end(JSON.stringify({ variants: out }));
        return;
    }
    if (req.method === "POST" && req.url === "/variants/save") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            try {
                const j = JSON.parse(body);
                if (!j.baseKind || !j.suffix || !j.description) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ ok: false, error: "missing baseKind/suffix/description" }));
                    return;
                }
                const data = readVariantsFile();
                if (!Array.isArray(data.variants)) data.variants = [];
                // Replace existing entry with same baseKind+suffix, or append
                const idx = data.variants.findIndex(v => v.baseKind === j.baseKind && v.suffix === j.suffix);
                if (idx >= 0) data.variants[idx] = { baseKind: j.baseKind, suffix: j.suffix, description: j.description };
                else data.variants.push({ baseKind: j.baseKind, suffix: j.suffix, description: j.description });
                writeVariantsFile(data);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message }));
            }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/variants/failed") {
        const out = readVariantsFile().failed || [];
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        res.end(JSON.stringify({ names: out }));
        return;
    }
    if (req.method === "POST" && req.url === "/variants/failed") {
        let body = "";
        req.on("data", c => body += c);
        req.on("end", () => {
            try {
                const j = JSON.parse(body);
                if (!j.name) { res.writeHead(400); res.end(); return; }
                const data = readVariantsFile();
                if (!Array.isArray(data.failed)) data.failed = [];
                if (!data.failed.includes(j.name)) data.failed.push(j.name);
                writeVariantsFile(data);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            } catch (e) {
                res.writeHead(500); res.end();
            }
        });
        return;
    }
    return NEXT;
};
