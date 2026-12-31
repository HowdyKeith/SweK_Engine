"use strict";
// WebGLEngine/ai-bridge/tinydroidBridge.js -- 2026-12-30 -- ONE BUTTON THAT RUNS AN ANDROID APP IN A WINDOW OF THIS COMPUTER (TinyDroid, github.com/zhinea/tinydroid).
//
// Keith (2026-12-30): "can it be auto installed on first use and launch a chosen apk? maybe launch one of the other apk installs we recommend in swek engine". So: run({ app, confirm: true })
// does whatever is still missing, in this order, and status() says which step it is at: fetch TinyDroid (pinned bytes, ai-bridge/appInstallBridge.js), unpack it, fetch the app (pinned as
// well, or a file of yours in ai-bridge/apks/), start it with the app open.
//
// HOW THE APP GETS IN: what lies in storage/data/app beside the program is installed, so the first start finds the file there and opens it, and the app is on the home screen from then on. A
// TinyDroid that is open already takes a file from a second start (Windows). On Linux 0.11.5 a second start only ends, so there the page of the running one is where to drop the file.
// ITS LICENCE is noncommercial: nothing of it is in this tree or in a release, it is fetched to the user's own machine, and before SweK offers it to other people its author has to be asked.
// ITS STATISTICS (once a day, the names of apps that crashed among them) are off: --no-stats, in every start from here. IT IS NOT GIVEN SWEK'S ENVIRONMENT, where keys may stand, only ENV.
// ITS PAPERS SAY that it refuses a virtual machine, a container and a second copy, with code 3: said as it is when it happens. (The Linux package did open Termux in the container this was
// written in, 2026-12-30.) Gate: tools/ship/tinydroid-selfcheck.mjs.
const fs = require("fs"), path = require("path"), cp = require("child_process"), pins = require("./appInstallBridge.js");
const APPS = Object.freeze([   // what its author's list (docs/apps.md) found, under Linux
    Object.freeze({ id: "termux", went: "works" }), Object.freeze({ id: "moonlight", went: "starts; it wants a PC with Sunshine" }),
    Object.freeze({ id: "homeassistant", went: "starts; it wants your Home Assistant's address" }), Object.freeze({ id: "jellyfin", went: "starts; it wants your Jellyfin server's address" }),
]);
const PROGRAM = Object.freeze({   // the program in the package, checked before every start: `root` is the package's folder
    win32: Object.freeze({ root: "tinydroid-windows", exe: "tinydroid-v0.11.5.exe", sha256: "2035c381c9cf29477d0e88c756f5b0a9f5a50f51f13d9f76e729f3fa45cb31f0" }),
    linux: Object.freeze({ root: "tinydroid-linux-x86_64", exe: "tinydroid", sha256: "22c2469afe0904f8ecc13465dde0135fb7a8efe5252ad7c77754991a79247ff1" }),
});
const ENV = Object.freeze(["PATH", "HOME", "LANG", "DISPLAY", "WAYLAND_DISPLAY", "XAUTHORITY", "XDG_RUNTIME_DIR", "SystemRoot", "SystemDrive", "windir", "ComSpec", "PATHEXT", "TEMP", "TMP", "USERPROFILE", "USERNAME", "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA", "ProgramData", "ProgramFiles", "ProgramFiles(x86)", "NUMBER_OF_PROCESSORS", "PROCESSOR_ARCHITECTURE"]);
const PAGE_PORT = 5590;   // Linux: its screen is a page, at this port of this computer
const io = { pins, dir: null, apks: path.join(__dirname, "apks"), spawn: cp.spawn, execFile: cp.execFile, platform: process.platform, arch: process.arch, env: process.env, program: PROGRAM, tick: 200, listen: 2500 };
/** The gate replaces parts of this; production never calls it. */
function configure(o) { Object.assign(io, o || {}); }

let job = null, child = null;   // job: { step, app, done, ok, error, note, url }
const home = () => io.dir || path.join(require("os").homedir(), ".voxelbridge", "tinydroid"), prog = () => io.program[io.platform], root = () => path.join(home(), "device"), exe = () => path.join(root(), prog().exe);
const pack = () => { const app = io.pins.APPS.tinydroid; return io.arch === "x64" ? app.assets.find((a) => a.platform === io.platform) || null : null; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), said = (e) => String((e && e.message) || e);
/** The user's own files, by name. */
const own = () => { try { return fs.readdirSync(io.apks).filter((f) => /\.(apk|xapk|apks|apkm)$/i.test(f)).sort().map((f) => ({ file: f, bytes: fs.statSync(path.join(io.apks, f)).size })); } catch { return []; } };
/** Is one open on this computer? Windows: whoever started it; Linux: the one started here. */
const open = () => new Promise((r) => { if (io.platform !== "win32") return r(!!child); io.execFile("tasklist", ["/FI", "IMAGENAME eq " + prog().exe, "/NH", "/FO", "CSV"], { timeout: 8000, windowsHide: true }, (err, out) => r(!err && String(out).toLowerCase().includes('"' + prog().exe.toLowerCase() + '"'))); });

async function status() {
    const p = pack(), st = io.pins.status(), have = (id) => { const a = st.apps.find((x) => x.id === id); return a ? a.assets : []; };
    if (!p) return { ok: true, supported: false, why: `TinyDroid is there for 64-bit Windows and Linux; this computer is ${io.platform}/${io.arch}`, apps: [], own: [] };
    const there = fs.existsSync(exe()); let j = job && { ...job }; if (j && !j.done && st.job && !st.job.done && /^fetching/.test(j.step)) j.part = Math.min(1, st.job.received / st.job.total);
    return { ok: true, supported: true, version: io.pins.APPS.tinydroid.version, bytes: p.bytes, ready: there, open: there ? await open() : false, page: io.platform === "linux" && child ? `http://localhost:${PAGE_PORT}/` : null, job: j,
             apps: APPS.map((x) => { const a = io.pins.APPS[x.id]; return { id: x.id, name: a.name, version: a.version, what: a.what, went: x.went, bytes: a.assets[0].bytes, ready: have(x.id).some((y) => y.staged) }; }), own: own() };
}

/** Fetch a pinned file unless it is there already, and be sure that it is the pinned one. Returns its path. */
async function fetched(id, name) {
    let v = io.pins.verify(id, name); if (v.ok) return v.path;
    const d = io.pins.download(id, name); if (!d.ok) throw new Error(d.error);
    for (;;) { await wait(io.tick); const j = io.pins.status().job; if (!j || j.name !== name) throw new Error("the download was given up"); if (j.done) { if (!j.ok) throw new Error(j.error); break; } }
    v = io.pins.verify(id, name); if (v.ok) return v.path;
    throw new Error(/not downloaded/.test(v.error) ? `${name} was fetched whole, and then it was gone. A virus scanner may have taken it: its author writes that Windows Defender sometimes does (its reason, and how to look into it, are on this page).` : v.error);
}
const unpack = (file) => new Promise((resolve, reject) => {
    const part = path.join(home(), "unpacking"); fs.rmSync(part, { recursive: true, force: true }); fs.mkdirSync(part, { recursive: true });
    // Windows 10 has had its own tar, which reads zip, since 1803, and that is the oldest that TinyDroid runs on. By its whole path: a tar of Git's or MSYS's does not read zip.
    const tar = io.platform === "win32" ? path.join(io.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";
    io.execFile(tar, ["-xf", file, "-C", part], { timeout: 180000, windowsHide: true }, (err, so, se) => {
        if (err) return reject(new Error("it could not be unpacked: " + String(se || said(err)).trim().slice(0, 200)));
        try { const from = path.join(part, prog().root), kept = path.join(root(), "storage"); if (!fs.existsSync(path.join(from, prog().exe))) throw new Error(prog().exe + " is not in it"); if (fs.existsSync(kept)) { fs.rmSync(path.join(from, "storage"), { recursive: true, force: true }); fs.renameSync(kept, path.join(from, "storage")); }   // apps and their data stay
              fs.rmSync(root(), { recursive: true, force: true }); fs.renameSync(from, root()); fs.rmSync(part, { recursive: true, force: true }); resolve(); }
        catch (e) { reject(new Error("it could not be unpacked: " + said(e))); }
    });
});
const whole = () => { try { return io.pins.sha256File(exe()) === prog().sha256; } catch { return false; } };

/** Start it. `file`: the app, on this computer, or null for the home screen. */
async function start(file, net) {
    const was = await open(), args = ["--no-stats"]; let note = "";
    if (was && io.platform !== "win32") return { note: file ? `TinyDroid is open already. Drop ${path.basename(file)} on its page.` : "TinyDroid is open already.", url: `http://localhost:${PAGE_PORT}/` };
    if (io.platform === "linux") args.push("--serve", String(PAGE_PORT), ...(net ? ["--net"] : [])); else if (!net) args.push("--offline");
    if (file && was) { args.push(file); note = "It was open already and was handed the app. Whether apps may use the network stays as it was; there is a button for it under its screen."; }
    else if (file) { const n = path.basename(file), to = path.join(root(), "storage", "data", "app", n); if (/\.apk$/i.test(n)) { fs.mkdirSync(path.dirname(to), { recursive: true }); if (!fs.existsSync(to)) fs.copyFileSync(file, to); args.push("--open", "/data/app/" + n); } else args.push(file); }
    const log = path.join(home(), "start.log"), fd = fs.openSync(log, "w"), env = Object.fromEntries(Object.entries(io.env).filter(([k]) => ENV.some((x) => x.toLowerCase() === k.toLowerCase())));
    const c = io.spawn(exe(), args, { cwd: root(), detached: true, stdio: ["ignore", fd, fd], windowsHide: false, env }); try { fs.closeSync(fd); } catch { /* the child has its own */ }
    const end = await new Promise((r) => { c.once("error", (e) => r({ error: said(e) })); c.once("exit", (code) => r({ code })); setTimeout(() => r(null), io.listen); }); if (c.unref) c.unref();
    if (end && (end.error || end.code)) { let t = ""; try { t = fs.readFileSync(log, "utf8").trim().slice(-300); } catch { /* none */ } throw new Error(end.error ? "it did not start: " + end.error : (t || "it ended at once, with code " + end.code) + (end.code === 3 ? " (TinyDroid runs once on a computer, and may refuse a virtual machine or a container.)" : "")); }
    if (!end) { child = c; c.once("exit", () => { if (child === c) child = null; }); }
    return { note, url: io.platform === "linux" ? `http://localhost:${PAGE_PORT}/` : null };
}

/** Do what is missing and open the app. `app`: one of APPS by id, { own: a file name in ai-bridge/apks }, or nothing for the home screen. Returns at once; status().job tells the rest. */
function run(o = {}) {
    const p = pack(); if (!p) return { ok: false, error: "TinyDroid is not made for this computer" };
    if (o.confirm !== true) return { ok: false, error: "this needs an explicit confirm: it runs a program that somebody else wrote and did not sign" };
    if (job && !job.done) return { ok: false, error: "it is still " + job.step };
    const app = typeof o.app === "string" && o.app ? APPS.find((x) => x.id === o.app) : null, mine = typeof o.own === "string" && o.own ? own().find((x) => x.file === o.own) : null;
    if ((o.app && !app) || (o.own && !mine)) return { ok: false, error: "there is no such app here" };
    const j = (job = { step: "looking what is there", app: app ? io.pins.APPS[app.id].name : mine ? mine.file : null, done: false, ok: false, error: null, note: "", url: null });
    (async () => {
        if (!whole()) { j.step = "fetching TinyDroid"; const file = await fetched("tinydroid", p.name); j.step = "unpacking TinyDroid"; await unpack(file); if (!whole()) throw new Error("the unpacked program is not the one that belongs in the package, or it is gone. A virus scanner may have taken it."); }
        let file = null; if (app) { j.step = "fetching " + j.app; file = await fetched(app.id, io.pins.APPS[app.id].assets[0].name); } else if (mine) file = path.join(io.apks, mine.file);
        j.step = "starting"; Object.assign(j, await start(file, o.net !== false)); j.step = "open"; j.ok = true;
    })().catch((e) => { j.error = said(e); }).finally(() => { j.done = true; });
    return { ok: true, started: true };
}
module.exports = { APPS, PROGRAM, ENV, PAGE_PORT, configure, status, run };
