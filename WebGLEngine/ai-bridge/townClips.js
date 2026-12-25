"use strict";
// WebGLEngine/ai-bridge/townClips.js -- 2026-12-24 -- A FILM FROM AVATAR TOWN, ON ITS WAY TO A TV (ui/townFilm.mjs).
//
// tvpipe plays a film from an address (/tv/play, ai-bridge/tvpipeBridge.js), so the page hands its film to this computer first and gets that address back. It is kept in a folder of its own under the
// system's temporary one, under a name nobody can guess, and only the newest three are kept; whatever is older than a day goes when the engine starts. It is never sent anywhere from here.
// WHO: the routes (ai-bridge/routes/town.js) let only this computer and its own network hand one over or read one. Gate: tools/ship/townCamera-selfcheck.mjs.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const KEEP = 3, LARGEST = 900e6, DAY = 864e5, TYPES = { "video/webm": "webm", "video/mp4": "mp4" };
/** What a file really is, by its first bytes: a name and a type are only what somebody says. */
const kindOf = (b) => (b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3 ? "webm" : b.length >= 8 && b.toString("latin1", 4, 8) === "ftyp" ? "mp4" : "");

function createTownClips({ dir = path.join(os.tmpdir(), "swek-town-films"), self = () => "http://127.0.0.1:8787", largest = LARGEST, keep = KEEP, now = Date.now } = {}) {
    const films = []; let swept = false;
    const drop = (f) => { try { fs.unlinkSync(f); } catch (e) {} };
    function sweep() { if (swept) return; swept = true; try { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); for (const f of fs.readdirSync(dir)) if (/^[0-9a-f]{32}\.(webm|mp4|part)$/.test(f)) { const p = path.join(dir, f); if (now() - fs.statSync(p).mtimeMs > DAY) drop(p); } } catch (e) {} }
    /** Takes a film off a request. Resolves to [answer, code]. */
    function take(req) {
        return new Promise((done) => {
            const type = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase(), ext = TYPES[type], says = Number(req.headers["content-length"]); const no = (error, code) => { req.resume(); done([{ ok: false, error }, code]); };
            if (!ext) return no("that is not a film: WebM or MP4", 415); if (says > largest) return no(`a film of at most ${Math.round(largest / 1e6)} MB`, 413); sweep();
            const id = crypto.randomBytes(16).toString("hex"), part = path.join(dir, id + ".part"), file = path.join(dir, `${id}.${ext}`); let got = 0, over = false, out; const gone = (answer, code) => { drop(part); done([answer, code]); }, end = (answer, code) => { if (over) return; over = true; if (code === 200) return done([answer, code]); req.unpipe(); req.resume(); if (out.closed) return gone(answer, code); out.once("close", () => gone(answer, code)); out.destroy(); };   // only a closed file can be removed for good: one still being opened would come back
            try { out = fs.createWriteStream(part, { flags: "wx", mode: 0o600 }); } catch (e) { return no("the film could not be kept: " + e.message, 500); } let first = Buffer.alloc(0), known = false;
            out.on("error", (e) => end({ ok: false, error: "the film could not be kept: " + (e.code === "ENOSPC" ? "this computer's disk is full" : e.message) }, 507)); req.on("aborted", () => end({ ok: false, error: "it broke off" }, 400)); req.on("error", () => end({ ok: false, error: "it broke off" }, 400));
            req.on("data", (b) => { got += b.length; if (!known) { first = Buffer.concat([first, b.subarray(0, 16)]); if (first.length >= 8) { known = true; if (kindOf(first) !== ext) return end({ ok: false, error: "that is not a film: WebM or MP4" }, 415); } } if (got > largest) end({ ok: false, error: `a film of at most ${Math.round(largest / 1e6)} MB` }, 413); });
            req.pipe(out); out.on("close", () => { if (over) return; if (!out.writableFinished) return end({ ok: false, error: "it broke off" }, 400); if (!known) return end({ ok: false, error: "that is not a film: WebM or MP4" }, 415); try { fs.renameSync(part, file); } catch (e) { return end({ ok: false, error: "the film could not be kept: " + e.message }, 500); } films.push({ id, ext, file, size: got, at: now() }); while (films.length > keep) drop(films.shift().file); end({ ok: true, id, size: got, url: `${self()}/town/clip/${id}.${ext}` }, 200); });
        });
    }
    /** A film made here instead of handed over (ai-bridge/rokuTv.js): `make(file)` writes it, and it is kept as the others are. */
    async function add(ext, make) { sweep(); const id = crypto.randomBytes(16).toString("hex"), part = path.join(dir, id + ".part"), file = path.join(dir, `${id}.${ext}`); try { await make(part); fs.renameSync(part, file); } catch (e) { drop(part); throw e; } const f = { id, ext, file, size: fs.statSync(file).size, at: now() }; films.push(f); while (films.length > keep) drop(films.shift().file); return f; }
    /** Gives a film back, whole or the part asked for, as a player asks for it. */
    function serve(req, res, name) {
        const f = films.find((x) => `${x.id}.${x.ext}` === name); let size = -1; try { size = f ? fs.statSync(f.file).size : -1; } catch (e) {} if (size < 0) { res.writeHead(404, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "no such film" })); }
        const head = { "Content-Type": f.ext === "mp4" ? "video/mp4" : "video/webm", "Accept-Ranges": "bytes", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }, m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || "")); let a = 0, b = size - 1, code = 200;
        if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, size - +m[2]); if (a > b || a >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); } code = 206; head["Content-Range"] = `bytes ${a}-${b}/${size}`; }
        res.writeHead(code, { ...head, "Content-Length": b - a + 1 }); if (req.method === "HEAD") return res.end(); const s = fs.createReadStream(f.file, { start: a, end: b }); s.on("error", () => res.destroy()); res.on("close", () => s.destroy()); s.pipe(res);
    }
    return { take, add, serve, films, largest, dir };
}
module.exports = { createTownClips, kindOf, LARGEST, KEEP };
