// WebGLEngine/ai-bridge/vegasFiles.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE MODELS IN THE OWNER'S OWN COPY OF FALLOUT: NEW VEGAS, for the pedestal in Avatar Town (ui/townVegas.mjs). It only reads, and only .nif and .dds.
//
// The game's files lie packed in its Data folder, in archives named .bsa (version 104). Their lists are read once and kept; a file is then read from its place and unpacked. A file that lies loose in Data wins over a packed one, as in the game.
// THE GAME'S ART IS NOT OURS TO PASS ON: routes/town.js answers these addresses for the owner alone, on a page of this bridge, and nothing read here is written anywhere. What is asked for is looked up in the list, never opened as a path.
// Where the game is: ai-bridge/nvForeverSetup.js's gameAt (Steam's folders, GOG's, or SWEK_NEWVEGAS). Gate: tools/ship/vegasModel-selfcheck.mjs, on an archive made in it. NOT TRIED: the game itself.
"use strict";
const fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib"), { gameAt } = require("./nvForeverSetup.js");
const WANTED = /^(meshes\\.+\.nif|textures\\.+\.dds)$/, LEFT_OUT = /\\(_1stperson|landscape\\lod|lod|sky|markers?|projectiles)\\|_lod|_far\.nif$|marker|skeleton\.nif$|\\(characters|armor|creatures\\[^\\]+\\idleanims)\\/, LARGEST = 96e6, LISTS = 64e6;
/** The list at the head of one archive: puts "path" -> { file, at, size, packed, named } in `into`. Throws a sentence when it is not one. */
function readList(file, into) {
    const fd = fs.openSync(file, "r"); try {
        const head = Buffer.alloc(36); if (fs.readSync(fd, head, 0, 36, 0) < 36 || head.toString("latin1", 0, 4) !== "BSA\0") throw new Error("not an archive"); const version = head.readUInt32LE(4), flags = head.readUInt32LE(12), folders = head.readUInt32LE(16), files = head.readUInt32LE(20), names = head.readUInt32LE(24), words = head.readUInt32LE(28); if (version !== 104) throw new Error("an archive of another game"); if ((flags & 3) !== 3) throw new Error("an archive without names");
        const all = fs.fstatSync(fd).size, long = 16 * folders + folders + names + 16 * files + words; if (long > LISTS || 36 + long > all) throw new Error("a broken archive"); const b = Buffer.alloc(long); if (fs.readSync(fd, b, 0, long, 36) < long) throw new Error("a broken archive"); const counts = Array.from({ length: folders }, (_, i) => b.readUInt32LE(16 * i + 8)); let p = 16 * folders; const rows = [];
        for (const n of counts) { const l = b[p++], dir = b.toString("latin1", p, p + l).replace(/\0+$/, "").toLowerCase().replace(/\//g, "\\"); p += l; for (let i = 0; i < n; i++, p += 16) rows.push([dir, b.readUInt32LE(p + 8), b.readUInt32LE(p + 12)]); }
        if (rows.length !== files) throw new Error("a broken archive"); for (const [dir, size, at] of rows) { const e = b.indexOf(0, p); if (e < 0) throw new Error("a broken archive"); const name = dir + "\\" + b.toString("latin1", p, e).toLowerCase(); p = e + 1; const long9 = size & 0x3fffffff; if (WANTED.test(name) && at + long9 <= all) into.set(name, { file, at, size: long9, packed: ((flags & 4) !== 0) !== ((size & 0x40000000) !== 0), named: (flags & 0x100) !== 0 }); }
    } finally { fs.closeSync(fd); }
}
function readOne(q) {
    if (q.size > LARGEST) throw new Error("that file is too large"); const fd = fs.openSync(q.file, "r"), b = Buffer.alloc(q.size); try { if (fs.readSync(fd, b, 0, q.size, q.at) < q.size) throw new Error("a broken archive"); } finally { fs.closeSync(fd); }
    let p = q.named ? 1 + b[0] : 0; if (!q.packed) return b.subarray(p); const long = b.readUInt32LE(p); p += 4; if (long > LARGEST) throw new Error("that file is too large"); const out = zlib.inflateSync(b.subarray(p), { maxOutputLength: LARGEST }); if (out.length !== long) throw new Error("a broken archive"); return out;
}
/** What lies loose in Data\meshes and Data\textures. */
function loose(data, into) { let left = 200000; const down = (dir, name, deep) => { let l; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; } for (const d of l) { if (left-- < 0) return; const p = path.join(dir, d.name), n = name + "\\" + d.name.toLowerCase(); if (d.isDirectory()) { if (deep < 12) down(p, n, deep + 1); } else if (d.isFile() && WANTED.test(n)) into.set(n, { file: p, plain: true }); } }; let top; try { top = fs.readdirSync(data); } catch (e) { return; } for (const t of top) if (/^(meshes|textures)$/i.test(t)) down(path.join(data, t), t.toLowerCase(), 0); }

function createVegasFiles({ game = gameAt } = {}) {
    let at = null, list = null, models = [], trouble = [];
    /** Reads the lists, once for each folder the game is in. */
    function open() {
        const g = game(), here = g ? g.at : ""; if (list && here === at) return; at = here; list = new Map(); models = []; trouble = []; if (!here) return; const data = path.join(here, "Data"); for (const f of fs.readdirSync(data).filter((n) => /\.bsa$/i.test(n)).sort()) { try { readList(path.join(data, f), list); } catch (e) { trouble.push(f + ": " + e.message); } } loose(data, list); models = [...list.keys()].filter((n) => n.endsWith(".nif") && !LEFT_OUT.test(n)).sort();
    }
    return {
        /** Up to `most` models whose path has every word of `find`, short names first. */
        find(find = "", most = 60) { open(); const w = String(find).toLowerCase().slice(0, 80).split(/[\s\\/]+/).filter(Boolean), hit = models.filter((n) => w.every((x) => n.includes(x))); hit.sort((a, b) => { const s = (n) => (w.length && w.every((x) => n.slice(n.lastIndexOf("\\")).includes(x)) ? 0 : 1); return s(a) - s(b) || a.length - b.length || (a < b ? -1 : 1); }); return { ok: true, there: !!at, all: models.length, many: hit.length, models: hit.slice(0, most), trouble: trouble.slice(0, 8) }; },
        /** The bytes of one file by its name in the list, or null. */
        read(name) { open(); const q = list.get(String(name || "").toLowerCase().replace(/\//g, "\\")); if (!q) return null; if (!q.plain) return readOne(q); if (fs.statSync(q.file).size > LARGEST) throw new Error("that file is too large"); return fs.readFileSync(q.file); },
    };
}
module.exports = { createVegasFiles, readList, readOne };
