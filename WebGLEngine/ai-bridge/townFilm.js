"use strict";
// WebGLEngine/ai-bridge/townFilm.js -- 2026-12-27 -- A FILM OF YOU MOVING, FROM YOUR PHONE TO "MY MOVES" IN AVATAR TOWN. The phone sends it (move-film.html, with a code the owner made, good for one
// film: townScan.js's createPairs), the town's own page takes it and works on it there (face/MediaPipePoseTracker.js), and it is off this computer's disk as soon as it is taken. Nothing is sent on.
// One film is kept at a time, in ~/.swek/move-films, which the bridge does not serve as files: only the routes in routes/town.js hand it out, to the owner. Gate: tools/ship/townMoves-selfcheck.mjs.
const fs = require("fs"), os = require("os"), path = require("path"), { createPairs } = require("./townScan.js");
const VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv", ".3gp"]), MOST = 500 * 1024 * 1024;

function createTownFilm({ dir = path.join(os.homedir(), ".swek", "move-films"), most = MOST } = {}) {
    let film = null, taking = false; const pairs = createPairs(), wipe = (f) => { try { fs.rmSync(f.file, { force: true }); } catch (e) {} };
    return {
        pairs, dir, status: () => ({ ok: true, taking, film: film ? { id: film.id, name: film.name, bytes: film.bytes } : null }),
        /** The film, streamed to disk. reply(obj, status). */
        take(req, name, reply) {
            const ext = path.extname(String(name || "")).toLowerCase(), no = (error, code) => { req.resume(); reply({ ok: false, error }, code); }; if (taking) return no("a film is on its way already", 409); if (!VIDEO.has(ext)) return no("send a video: " + [...VIDEO].join(" "), 415);
            try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return no("could not make a folder for it: " + e.message, 500); } const id = "film-" + Date.now(), file = path.join(dir, id + ext); taking = true; let got = 0, over = false; const to = fs.createWriteStream(file, { mode: 0o600 });
            const drop = (error, code) => { if (over) return; over = true; taking = false; req.unpipe(to); req.resume(); const end = () => { fs.rm(file, { force: true }, () => reply({ ok: false, error }, code)); }; if (to.closed) end(); else { to.once("close", end); to.destroy(); } };
            req.on("data", (c) => { got += c.length; if (got > most) drop("the film is larger than 500 MB: make it shorter", 413); }); req.on("aborted", () => drop("the film stopped on its way", 400)); req.on("error", () => drop("the film stopped on its way", 400)); to.on("error", (e) => drop("could not keep the film: " + e.message, 500));
            to.on("finish", () => { if (over) return; if (!got) return drop("the film is empty", 400); over = true; taking = false; if (film) wipe(film); film = { id, file, name: path.basename(String(name)).replace(/[^\w .()-]/g, "").slice(0, 60), bytes: got }; reply({ ok: true }, 200); }); req.pipe(to);
        },
        /** Where the film with that id is, or "". */ file: (id) => (film && film.id === id && fs.existsSync(film.file) ? film.file : ""),
        drop(id) { if (film && film.id === id) { wipe(film); film = null; } return this.status(); },
    };
}
module.exports = { createTownFilm };
