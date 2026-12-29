// WebGLEngine/ai-bridge/quakeHost.js -- 2026-12-27 -- /quake/: WebQuake, which you put on this computer, served to the owner with the fly added to its page (ui/flyQuake.js).
//
// SweK holds neither the game nor the port. The folder (~/.swek/quake, or SWEK_QUAKE) is WebQuake's Client folder with a game's id1 folder in it:
//   index.htm   WebQuake/*.js   id1/pak0.pak        (github.com/Triang3l/WebQuake, GPL; id1 from your own Quake, its shareware, or LibreQuake, which is free)
// What is in that folder runs as a page of this bridge: put only what you trust there. Gate: tools/ship/flyQuake-selfcheck.mjs.
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const { createAlong } = require("./quakeAlong.js");
const TYPES = { ".htm": "text/html; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const ADD = '<script type="module" src="/ui/flyQuake.js"></script>\n</body>';

function createQuakeHost({ env = process.env, dir = env.SWEK_QUAKE || path.join(os.homedir(), ".swek", "quake") } = {}) {
    const has = (p) => fs.existsSync(path.join(dir, p));
    const status = () => ({ ok: true, dir, port: has("index.htm") && has("WebQuake/Host.js"), data: has("id1/pak0.pak"), arenas: arenas() });
    /** The levels made to fight in (dm1 ..., LibreQuake's lqdm1 ...): beside the .pak files or in them. */
    function arenas() {
        const names = new Set(), take = (n) => { const m = /^((?:lq)?dm\d{1,2})\.bsp$/i.exec(n); if (m) names.add(m[1].toLowerCase()); }; try { fs.readdirSync(path.join(dir, "id1", "maps")).forEach(take); } catch (e) {}
        for (let i = 0; i < 10 && has(`id1/pak${i}.pak`); i++) { let f = null; try { f = fs.openSync(path.join(dir, "id1", `pak${i}.pak`), "r"); const h = Buffer.alloc(12); fs.readSync(f, h, 0, 12, 0); const at = h.readInt32LE(4), long = h.readInt32LE(8); if (h.toString("latin1", 0, 4) === "PACK" && at > 0 && long > 0 && long <= 4096 * 64) { const d = Buffer.alloc(long); fs.readSync(f, d, 0, long, at); for (let k = 0; k + 64 <= long; k += 64) { const n = d.toString("latin1", k, k + 56).split("\0")[0]; if (n.startsWith("maps/")) take(n.slice(5)); } } } catch (e) {} finally { if (f !== null) fs.closeSync(f); } }
        return [...names].sort();
    }
    const along = createAlong();   // 2026-12-29 -- others in the house ride along in the game that is played (ui/flyQuakeAlong.mjs)
    /** rest: what follows /quake/. */
    function file(req, rest, res) {
        if (rest.startsWith("along/")) return along.serve(req, rest.slice(6) + (rest.includes("?") ? "" : (/\?.*$/.exec(req.url || "") || [""])[0]), res);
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
    return { status, file, along };
}
module.exports = { createQuakeHost };
