"use strict";
// WebGLEngine/ai-bridge/townScan.js -- 2026-12-27 -- A VIDEO OF YOUR ROOM INTO A 3D ROOM, with recon3d (github.com/jashshah999/recon3d, MIT) ON THIS COMPUTER. Nothing is sent anywhere.
//
// recon3d is not part of SweK: you install it yourself, on a computer with an NVIDIA GPU (8 GB or more). It is found as `recon3d` on the PATH, or where SWEK_RECON3D says.
// One video is worked on at a time, run without a shell, with a file name of our own. The videos and what comes of them are kept in ~/.swek/room-scans, which the bridge does not serve as files:
// only the routes in routes/town.js hand them out, and only to the owner. Gate: tools/ship/townRoom-selfcheck.mjs.
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");

const VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm", ".avi", ".mkv"]), FILES = ["scene.obj", "scene.ply", "scene.splat"], MOST = 1024 * 1024 * 1024;

function createTownScan({ dir = path.join(os.homedir(), ".swek", "room-scans"), env = process.env, run = spawn } = {}) {
    let job = null, child = null, taking = false;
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
        const end = (state, why) => { if (mine.state !== "working") return; mine.state = state; if (why) hear("\n" + why); child = null; };
        try { child = run(tool(), args, { cwd: path.join(dir, id), windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); }
        catch (e) { end("failed", e.message); return; }
        child.stdout.on("data", hear); child.stderr.on("data", hear);
        child.on("error", (e) => end("failed", e.message));
        child.on("close", (code) => { const got = filesOf(id); if (code === 0 && got.length) end("done", got.includes("scene.obj") ? "" : "recon3d made no scene.obj (its mesh step needs open3d); the points can still be shown."); else end("failed", code === 0 ? "recon3d finished but wrote no room." : "recon3d stopped with code " + code + "."); });
    }

    /** The video, streamed to disk; then recon3d is started. reply(obj, status). */
    function upload(req, name, small, reply) {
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
        to.on("finish", () => { if (over) return; if (!got) return drop("the video is empty", 400); over = true; taking = false; start(id, video, small); reply(status(), 200); });
        req.pipe(to);
    }
    /** The path of one of the files a scan made, or "". */
    const file = (id, name) => (idOk(id) && FILES.includes(name) && fs.existsSync(path.join(dir, id, "out", name)) ? path.join(dir, id, "out", name) : "");
    function stop() { if (child) { job.state = "stopped"; child.kill(); child = null; } return status(); }
    /** Takes a scan off the disk, video and all. */
    function remove(id) { if (!idOk(id)) return { ok: false, error: "no such scan" }; if (job && job.id === id) { stop(); job = null; } fs.rmSync(path.join(dir, id), { recursive: true, force: true }); return status(); }
    return { status, upload, file, stop, remove, dir };
}

module.exports = { createTownScan, FILES, MOST };
