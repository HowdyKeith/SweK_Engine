// WebGLEngine/ai-bridge/doomHost.js -- 2026-12-27 -- /doom/: doom.wasm, which you put on this computer, on a page with the fly in it (ui/flyDoomPage.js), for the owner.
//
// SweK holds neither the game nor the port. The folder (~/.swek/doom, or SWEK_DOOM) has doom.wasm in it, from the releases of github.com/jacobenget/doom.wasm (GPL; the free shareware levels are inside it).
// A .wad of yours beside it (DOOM.WAD, DOOM2.WAD, freedoom1.wad ...) is played instead; of several, the first by name. Only these files are served. Gate: tools/ship/flyDoom-selfcheck.mjs.
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const PAGE = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A fly in Doom</title></head><body><script type="module" src="/ui/flyDoomPage.js"></script></body></html>\n';

function createDoomHost({ env = process.env, dir = env.SWEK_DOOM || path.join(os.homedir(), ".swek", "doom") } = {}) {
    const files = () => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort(); } catch (e) { return []; } };
    const status = () => { const all = files(); return { ok: true, dir, port: all.includes("doom.wasm"), wad: all.find((n) => /\.wad$/i.test(n)) || "" }; };
    /** rest: what follows /doom/. */
    function file(req, rest, res) {
        const none = (code) => { res.writeHead(code); res.end(); }, send = (type, length) => res.writeHead(200, { "Content-Type": type, "Content-Length": length, "Cache-Control": "no-store" });
        if (!rest) { send("text/html; charset=utf-8", Buffer.byteLength(PAGE)); return res.end(req.method === "HEAD" ? "" : PAGE); }
        let name; try { name = decodeURIComponent(rest); } catch (e) { return none(400); }
        const s = status(); if (!(name === "doom.wasm" && s.port) && !(name && name === s.wad)) return none(404);
        const at = path.join(dir, name); let size; try { size = fs.statSync(at).size; } catch (e) { return none(404); }
        send(name === "doom.wasm" ? "application/wasm" : "application/octet-stream", size); if (req.method === "HEAD") return res.end();
        fs.createReadStream(at).on("error", () => res.destroy()).pipe(res);
    }
    return { status, file };
}
module.exports = { createDoomHost };
