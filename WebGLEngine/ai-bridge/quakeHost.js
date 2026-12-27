// WebGLEngine/ai-bridge/quakeHost.js -- 2026-12-27 -- /quake/: WebQuake, which you put on this computer, served to the owner with the fly added to its page (ui/flyQuake.js).
//
// SweK holds neither the game nor the port. The folder (~/.swek/quake, or SWEK_QUAKE) is WebQuake's Client folder with a game's id1 folder in it:
//   index.htm   WebQuake/*.js   id1/pak0.pak        (github.com/Triang3l/WebQuake, GPL; id1 from your own Quake, its shareware, or LibreQuake, which is free)
// What is in that folder runs as a page of this bridge: put only what you trust there. Gate: tools/ship/flyQuake-selfcheck.mjs.
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const TYPES = { ".htm": "text/html; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const ADD = '<script type="module" src="/ui/flyQuake.js"></script>\n</body>';

function createQuakeHost({ env = process.env, dir = env.SWEK_QUAKE || path.join(os.homedir(), ".swek", "quake") } = {}) {
    const has = (p) => fs.existsSync(path.join(dir, p));
    const status = () => ({ ok: true, dir, port: has("index.htm") && has("WebQuake/Host.js"), data: has("id1/pak0.pak") });
    /** rest: what follows /quake/. */
    function file(req, rest, res) {
        const none = (code) => { res.writeHead(code); res.end(); };
        let name; try { name = decodeURIComponent(rest) || "index.htm"; } catch (e) { return none(400); }
        const at = path.resolve(dir, name); if (name.includes("\0") || !at.startsWith(path.resolve(dir) + path.sep)) return none(403);
        let st; try { st = fs.statSync(at); } catch (e) { return none(404); } if (!st.isFile()) return none(404);
        const headers = { "Content-Type": TYPES[path.extname(at).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" };
        if (name === "index.htm") { const html = fs.readFileSync(at, "utf8").replace("</body>", ADD); res.writeHead(200, headers); return res.end(html); }
        // the port reads single files out of the .pak by range
        const m = /^bytes=(\d+)-(\d+)$/.exec((req.headers && req.headers.range) || ""), from = m ? +m[1] : 0, to = m ? Math.min(+m[2], st.size - 1) : st.size - 1;
        if (m && (from > to || from >= st.size)) return none(416);
        res.writeHead(m ? 206 : 200, { ...headers, "Content-Length": Math.max(0, to - from + 1), ...(m ? { "Content-Range": `bytes ${from}-${to}/${st.size}` } : {}) });
        if (!st.size || req.method === "HEAD") return res.end();
        fs.createReadStream(at, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
    }
    return { status, file };
}
module.exports = { createQuakeHost };
