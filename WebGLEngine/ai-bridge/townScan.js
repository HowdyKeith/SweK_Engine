"use strict";
// WebGLEngine/ai-bridge/townScan.js -- 2026-12-27 -- A VIDEO OF YOUR ROOM INTO A 3D ROOM, with recon3d (github.com/jashshah999/recon3d, MIT) ON THIS COMPUTER. Nothing is sent anywhere.
//
// recon3d is not part of SweK: you install it yourself, on a computer with an NVIDIA GPU (8 GB or more). It is found as `recon3d` on the PATH, or where SWEK_RECON3D says.
// One video is worked on at a time, run without a shell, with a file name of our own. The videos and what comes of them are kept in ~/.swek/room-scans, which the bridge does not serve as files:
// only the routes in routes/town.js hand them out, and only to the owner. Gate: tools/ship/townRoom-selfcheck.mjs.
const fs = require("fs"), os = require("os"), crypto = require("crypto"), path = require("path"), { spawn } = require("child_process");

const VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm", ".avi", ".mkv"]), FILES = ["scene.obj", "scene.ply", "scene.splat"], MOST = 1024 * 1024 * 1024;

function createTownScan({ dir = path.join(os.homedir(), ".swek", "room-scans"), env = process.env, run = spawn, patience = 5000 } = {}) {
    let job = null, child = null, taking = false; const pairs = createPairs(), house = createHouseShare();
    /** Where recon3d is, or "". */
    function tool() {
        if (env.SWEK_RECON3D) return fs.existsSync(env.SWEK_RECON3D) ? env.SWEK_RECON3D : "";
        const names = process.platform === "win32" ? ["recon3d.exe"] : ["recon3d"];
        for (const d of String(env.PATH || env.Path || "").split(path.delimiter)) for (const n of names) if (d && fs.existsSync(path.join(d, n))) return path.join(d, n);
        return "";
    }
    const idOk = (id) => /^scan-\d{6,16}$/.test(String(id || ""));
    const filesOf = (id) => FILES.filter((f) => fs.existsSync(path.join(dir, id, "out", f)));
    const status = () => ({ ok: true, available: !!tool(), busy: !!child || taking, job: job ? { ...job, files: filesOf(job.id) } : null });

    function start(id, video, small) {
        const out = path.join(dir, id, "out"), args = ["run", video, "-o", out, "--mesh", "--no-viewer"]; if (small) args.push("--resize", "640", "--max-frames", "30");
        job = { id, state: "working", tail: "", began: Date.now() };
        const mine = job, hear = (b) => { mine.tail = (mine.tail + String(b)).replace(/[^\n]*\r(?!\n)/g, "").slice(-1500); };
        const end = (state, why) => { if (mine.state !== "working") return; mine.state = state; if (why) hear("\n" + why); };
        try { child = run(tool(), args, { cwd: path.join(dir, id), windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); }
        catch (e) { end("failed", e.message); return; }
        child.stdout.on("data", hear); child.stderr.on("data", hear);
        const me = child, gone = () => { if (child === me) child = null; }; me.on("error", (e) => { if (me.pid === undefined) gone(); end("failed", e.message); });
        child.on("close", (code) => { gone(); const got = filesOf(id); if (code === 0 && got.length) end("done", got.includes("scene.obj") ? "" : "recon3d made no scene.obj (its mesh step needs open3d); the points can still be shown."); else end("failed", code === 0 ? "recon3d finished but wrote no room." : "recon3d stopped with code " + code + "."); });
    }

    /** The video, streamed to disk; then recon3d is started. reply(obj, status). */
    function upload(req, name, small, reply, began = () => {}) {
        const ext = path.extname(String(name || "")).toLowerCase(), no = (error, code) => { req.resume(); reply({ ok: false, error }, code); };
        if (!tool()) return no("recon3d is not installed on this computer", 501);
        if (child || taking) return no("a room is being made already", 409);
        if (!VIDEO.has(ext)) return no("send a video: " + [...VIDEO].join(" "), 415);
        const id = "scan-" + Date.now(), at = path.join(dir, id), video = path.join(at, "video" + ext);
        try { fs.mkdirSync(at, { recursive: true }); } catch (e) { return no("could not make a folder for it: " + e.message, 500); }
        taking = true; let got = 0, over = false; const to = fs.createWriteStream(video);
        const drop = (error, code) => { if (over) return; over = true; taking = false; req.unpipe(to); to.destroy(); fs.rm(at, { recursive: true, force: true }, () => {}); req.resume(); reply({ ok: false, error }, code); };
        req.on("data", (c) => { got += c.length; if (got > MOST) drop("the video is larger than 1 GB", 413); });
        req.on("aborted", () => drop("the upload stopped", 400)); req.on("error", () => drop("the upload stopped", 400)); to.on("error", (e) => drop("could not keep the video: " + e.message, 500));
        to.on("finish", () => { if (over) return; if (!got) return drop("the video is empty", 400); over = true; taking = false; start(id, video, small); began(id); reply(status(), 200); });
        req.pipe(to);
    }
    /** The path of one of the files a scan made, or "". */
    const file = (id, name) => (idOk(id) && FILES.includes(name) && fs.existsSync(path.join(dir, id, "out", name)) ? path.join(dir, id, "out", name) : "");
    /** Asks recon3d to end, and makes it after `patience`. It is `busy` until it is really gone, for until then it holds the graphics card and its files. */
    function stop() {
        if (!child || job.state === "stopped") return status(); const c = child, send = (signal) => c.kill(signal); job.state = "stopped"; send("SIGTERM");
        const t = setTimeout(() => { if (child === c) send("SIGKILL"); }, patience); c.once("close", () => clearTimeout(t)); return status();
    }
    /** Takes a scan off the disk, video and all. */
    function remove(id) { if (!idOk(id)) return { ok: false, error: "no such scan" }; const wipe = () => fs.rm(path.join(dir, id), { recursive: true, force: true, maxRetries: 3 }, () => {}); if (job && job.id === id) { const c = child; stop(); job = null; if (c) { c.once("close", wipe); return status(); } } fs.rmSync(path.join(dir, id), { recursive: true, force: true }); return status(); }
    return { status, upload, file, stop, remove, dir, pairs, house };
}

module.exports = { createTownScan, FILES, MOST };

// ---- a phone's way in: a code the owner makes on the computer, good for one video for half an hour
const CODE_FOR = 30 * 60 * 1000;
function createPairs(clock = Date.now) {
    let now = null;   // { code, until, used, id }
    return {
        make() { now = { code: crypto.randomBytes(16).toString("hex"), until: clock() + CODE_FOR, used: false, id: "" }; return { code: now.code, until: now.until }; },
        good: (code) => !!now && code === now.code && clock() < now.until,
        /** The one video this code is for. */
        take(code) { if (!this.good(code) || now.used) return false; now.used = true; return true; },
        giveBack() { if (now) now.used = false; }, started(id) { if (now) now.id = id; }, jobOf: (code) => (now && code === now.code ? now.id : ""),
    };
}

// ---- the house that friends may see: in memory only, gone when the bridge stops
const HOUSE_MOST = 150 * 1024 * 1024, ROOMS_MOST = 12;
const num = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : d), word = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").slice(0, n);
const atOf = (a) => ({ x: num(a && a.x, -60, 60, 0), z: num(a && a.z, -60, 60, 0), turn: num(a && a.turn, -360, 360, 0) });
const heardOf = (h) => { const t = h && Array.isArray(h.takes) && h.takes.length === 3 ? h.takes.map(Number) : []; return t.length && t.every((v) => v > 0 && v < 1) ? { takes: t, t60: num(h.t60, 0.05, 8, 0.5) } : null; };   // 2026-12-28 -- how much its real walls keep of a sound, from a few claps
const placeOf = (p) => ({ turn: num(p && p.turn, -360, 360, 0), size: num(p && p.size, 10, 500, 100), dx: num(p && p.dx, -20, 20, 0), dz: num(p && p.dz, -20, 20, 0), cut: num(p && p.cut, 0.1, 6, 1), near: !(p && p.near === false), solid: !(p && p.solid === false), fly: !(p && p.fly === false), echo: /^(none|soft|lived|bare|mine)$/.test(p && p.echo) ? p.echo : "lived", heard: heardOf(p && p.heard) });
const roomOf = (r, bytes) => ({ name: word(r.name, 80), flip: !!r.flip, splats: !!r.splats, at: atOf(r.at), doors: (Array.isArray(r.doors) ? r.doors : []).slice(0, 24).map((d) => ({ x: num(d.x, -60, 60, 0), z: num(d.z, -60, 60, 0), r: num(d.r, 0.1, 4, 0.7) })), bytes });
function createHouseShare() {
    let shared = null, version = 0, moved = 0;   // { room, place, rooms: [{..., file: Buffer}] }
    const view = () => ({ ok: true, v: version, p: moved, place: shared.place, rooms: shared.rooms.map(({ file, ...r }) => r) });
    return {
        /** body: 4 bytes of length, that much JSON { room, place, rooms: [{ name, flip, splats, at, doors, bytes }] }, then the files one after another. */
        put(body) {
            const n = body.length >= 4 ? body.readUInt32LE(0) : 0; let j = null; try { j = JSON.parse(body.subarray(4, 4 + n).toString("utf8")); } catch (e) {}
            if (!j || !/^[a-z0-9-]{3,24}$/.test(String(j.room || "")) || !Array.isArray(j.rooms) || !j.rooms.length || j.rooms.length > ROOMS_MOST) return [{ ok: false, error: "that is not a house" }, 400];
            let at = 4 + n; const rooms = []; for (const r of j.rooms) { const size = num(r && r.bytes, 1, HOUSE_MOST, 0); if (!size || at + size > body.length) return [{ ok: false, error: "the house did not all arrive" }, 400]; rooms.push({ ...roomOf(r, size), file: Buffer.from(body.subarray(at, at + size)) }); at += size; }
            shared = { room: j.room, place: placeOf(j.place), rooms }; version++; moved = 0; return [view(), 200];
        },
        /** The same files, standing otherwise. */
        place(j) { if (!shared || !j || !Array.isArray(j.rooms) || j.rooms.length !== shared.rooms.length) return [{ ok: false, error: "no house is shared, or it has other rooms now" }, 409]; shared.place = placeOf(j.place); shared.rooms = shared.rooms.map((r, i) => ({ ...roomOf({ ...j.rooms[i], name: r.name, flip: j.rooms[i].flip }, r.bytes), file: r.file })); moved++; return [view(), 200]; },
        drop() { shared = null; return { ok: true }; },
        /** For somebody in `room`. */
        see: (room) => (shared && shared.room === room ? view() : { ok: true, v: 0, rooms: [] }),
        file: (room, v, i) => (shared && shared.room === room && v === version && shared.rooms[i] ? shared.rooms[i].file : null),
        get room() { return shared ? shared.room : ""; },
    };
}
module.exports.createPairs = createPairs; module.exports.createHouseShare = createHouseShare; module.exports.HOUSE_MOST = HOUSE_MOST; module.exports.placeOf = placeOf;
