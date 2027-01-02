// WebGLEngine/tools/ship/tinydroid-selfcheck.mjs -- 2026-12-30 -- GATES ai-bridge/tinydroidBridge.js, its two routes, ui/tinydroidPanel.mjs and tinydroid.html.
//
// Run: node tools/ship/tinydroid-selfcheck.mjs        Gated by tools/ship/selfchecks.mjs (auto-discovered).
//
// WHAT IS REAL HERE: the tar that unpacks, the files, the child process and its environment, the page's words. WHAT STANDS IN: GitHub (a fake https.get with small files whose pins are put
// into a copy of the table) and TinyDroid itself (a script that writes down how it was started).
// SEEN ONCE, BY HAND (2026-12-30, Linux): the real package and the real Termux through run(), 6.6 s from the press to Termux's prompt on the page.
// NOT CHECKED: Windows, with its window and what Defender says; that is the user's to try. Nor whether the files are safe.
//
// SABOTAGE LOG (2026-12-30, thirteen, each put into the bridge, its routes, the pins or the panel, every one red by name): no yes asked for; statistics left on; SweK's whole environment
// handed over; the program not checked before a start; apps and their data thrown away when the package is unpacked anew; the app not opened; the refusal (code 3) swallowed; the network not
// turned off, on Linux and on Windows; a visitor through the tunnel let in; a file of the user's taken from outside its folder; a pin changed in the bridge alone; the question silent about
// "not signed". The fifth crashed the gate without a name the first time: it read the lost file. It asks whether the file is there now.
"use strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import crypto from "node:crypto"; import cp from "node:child_process";
import { EventEmitter } from "node:events"; import { Readable } from "node:stream"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { sayNow, askFirst } from "../../ui/tinydroidPanel.mjs";
const require_ = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const pins = require_(path.join(ENG, "ai-bridge/appInstallBridge.js")), T = require_(path.join(ENG, "ai-bridge/tinydroidBridge.js"));
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swek-td-")), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const REAL = pins.APPS, page = fs.readFileSync(path.join(ENG, "tinydroid.html"), "utf8");

console.log("tinydroid-selfcheck\n\n1. THE PINS");
{
    const all = ["tinydroid", ...T.APPS.map((a) => a.id)].flatMap((id) => REAL[id].assets.map((x) => ({ id, x })));
    ok("six pinned files, each with a size, a SHA-256 of its own and an https address in a release of its own project", all.length === 6 && new Set(all.map(({ x }) => x.sha256)).size === 6 && all.every(({ id, x }) => /^[0-9a-f]{64}$/.test(x.sha256) && x.bytes > 5e6 && x.url.startsWith(`https://github.com/${REAL[id].repo}/releases/download/`)));
    ok("!! each size and SHA-256 is also written by hand on the page, so a pin changed in the bridge alone shows", all.every(({ x }) => page.includes(x.sha256) && page.includes(x.bytes + " bytes")));
    ok("the page says what it is: not signed, what Defender may say, for noncommercial use, no statistics, not in a virtual machine", ["not signed", "Wacatac.B!ml", "noncommercial use", "--no-stats", "may refuse a virtual machine"].every((w) => page.includes(w)));
}

// ---- a small TinyDroid: a script that writes down its arguments and its environment, in a real archive with a storage folder ----
const posix = process.platform !== "win32", asked = [], bodies = {}, apks = path.join(tmp, "apks"), dir = path.join(tmp, "home"); fs.mkdirSync(apks);
const script = (tail) => `#!/bin/sh\nprintf '%s\\n' "$@" > "$PWD/args.txt"\nenv > "$PWD/env.txt"\n${tail}\n`;
function packed(text) { const r = path.join(tmp, "mk"), d = path.join(r, "tinydroid-linux-x86_64"); fs.rmSync(r, { recursive: true, force: true }); fs.mkdirSync(path.join(d, "storage/data/app"), { recursive: true }); fs.writeFileSync(path.join(d, "tinydroid"), text, { mode: 0o755 }); cp.execFileSync("tar", ["-czf", "p.tgz", "tinydroid-linux-x86_64"], { cwd: r }); return fs.readFileSync(path.join(r, "p.tgz")); }
const table = JSON.parse(JSON.stringify(REAL)), LIN = table.tinydroid.assets.find((a) => a.platform === "linux"), set = (a, b) => { a.bytes = b.length; a.sha256 = sha(b); bodies[a.url] = b; };
const get = (u, _o, cb) => { asked.push(String(u)); const b = bodies[String(u)], res = Readable.from([b || Buffer.alloc(0)]); res.statusCode = b ? 200 : 404; res.headers = {}; setImmediate(() => cb(res)); return new EventEmitter(); };
const program = (t) => ({ linux: { root: "tinydroid-linux-x86_64", exe: "tinydroid", sha256: sha(Buffer.from(t)) }, win32: { ...T.PROGRAM.win32 } });
const good = script("sleep 30"); set(LIN, packed(good)); for (const a of T.APPS) set(table[a.id].assets[0], Buffer.from("app " + a.id));
pins.configure({ apps: table, stageDir: path.join(tmp, "stage"), get, platform: "linux", arch: "x64" });
const kids = [], spawn = (c, a, o) => { const k = cp.spawn(c, a, o); kids.push(k); return k; };
const env = { PATH: process.env.PATH, HOME: tmp, OPENAI_API_KEY: "sk-not-for-you", SWEK_TOKEN: "x" };
T.configure({ dir, apks, spawn, platform: "linux", arch: "x64", env, program: program(good), tick: 5, listen: 250 });
const done = async () => { for (let i = 0; i < 800; i++) { const j = (await T.status()).job; if (j && j.done) return j; await sleep(10); } return { ok: false, error: "never done" }; };
const stop = async () => { for (const k of kids.splice(0)) if (k.exitCode === null && k.pid) { k.ref(); const gone = new Promise((r) => k.once("exit", r)); try { process.kill(-k.pid, "SIGKILL"); } catch { /* gone */ } await gone; } await sleep(20); };
const root = path.join(dir, "device"), args = () => fs.readFileSync(path.join(root, "args.txt"), "utf8").trim().split("\n");

if (posix) {
    console.log("\n2. THE FIRST USE");
    ok("!! nothing is fetched or started without an explicit yes, and a truthy one is not one", !T.run({ app: "termux" }).ok && !T.run({ app: "termux", confirm: "yes" }).ok && !asked.length && !kids.length);
    ok("an app that is not on the list, and a file that is not in the folder or lies elsewhere, start nothing", ["nope", "__proto__", "tinydroid"].every((app) => !T.run({ app, confirm: true }).ok) && ["no.apk", "../../etc/passwd"].every((own) => !T.run({ own, confirm: true }).ok) && !asked.length);
    let s = await T.status(); ok("before it: not there, and the four apps with what its author found", s.supported && !s.ready && !s.open && s.apps.length === 4 && s.apps.every((a) => a.went && !a.ready));
    const r = T.run({ app: "termux", confirm: true }), second = T.run({ app: "jellyfin", confirm: true }); let j = await done();
    ok("!! ONE PRESS: TinyDroid fetched, unpacked, the app fetched, and TinyDroid started", r.ok && j.ok && asked.length === 2 && asked[0] === LIN.url && asked[1] === table.termux.assets[0].url && kids.length === 1, j.error || asked.length + " files fetched");
    ok("a second press meanwhile is refused, and says what is going on", !second.ok && /still/.test(second.error));
    const name = table.termux.assets[0].name; ok("!! the app lies where TinyDroid looks for what is installed, and is opened", fs.readFileSync(path.join(root, "storage/data/app", name), "utf8") === "app termux" && args().join(" ").endsWith("--open /data/app/" + name), args().join(" "));
    ok("!! its statistics are off", args().includes("--no-stats"));
    const e = fs.readFileSync(path.join(root, "env.txt"), "utf8"); ok("!! SweK's keys do not reach it: only the listed names do", !/sk-not-for-you|SWEK_TOKEN/.test(e) && /^HOME=/m.test(e));
    s = await T.status(); ok("after it: open, and its screen's address", s.ready && s.open && s.page === `http://localhost:${T.PAGE_PORT}/`);
    T.run({ app: "moonlight", confirm: true }); j = await done(); ok("Linux, open already: no second start, and where to drop the file", j.ok && /Drop app-nonRoot/.test(j.note) && kids.length === 1, j.note); await stop();

    console.log("\n3. THE NEXT TIME");
    asked.length = 0; T.run({ app: "termux", confirm: true, net: false }); j = await done(); ok("nothing is fetched twice, and apps get no network when that is unticked", j.ok && !asked.length && !args().includes("--net"), args().join(" ")); await stop();
    fs.writeFileSync(path.join(apks, "mine one.apk"), "my own"); T.run({ own: "mine one.apk", confirm: true }); j = await done(); ok("a file of the user's own is opened too, with a space in its name, and with the network by default", j.ok && args().at(-1) === "/data/app/mine one.apk" && args().includes("--net"), args().at(-1)); await stop();
    fs.writeFileSync(path.join(root, "storage/kept.txt"), "a note"); fs.writeFileSync(path.join(root, "tinydroid"), script("echo changed; sleep 30"), { mode: 0o755 }); T.run({ confirm: true }); j = await done();
    ok("!! a program changed on the disk is not started: the package is unpacked anew, and apps and their data stay", j.ok && fs.readFileSync(path.join(root, "tinydroid"), "utf8") === good && fs.existsSync(path.join(root, "storage/kept.txt")) && fs.existsSync(path.join(root, "storage/data/app/mine one.apk")), j.error || ""); await stop();

    console.log("\n4. WHEN IT DOES NOT WORK");
    const fresh = () => { for (const d of [dir, path.join(tmp, "stage")]) fs.rmSync(d, { recursive: true, force: true }); kids.length = 0; };
    fresh(); const kept = bodies[LIN.url]; bodies[LIN.url] = Buffer.from(kept).fill(1, 0, 1); T.run({ confirm: true }); j = await done(); ok("!! other bytes than the pinned ones are not unpacked and not started", !j.ok && /pin/.test(j.error) && !fs.existsSync(root) && !kids.length, j.error); bodies[LIN.url] = kept;
    fresh(); T.configure({ program: program("something else") }); T.run({ confirm: true }); j = await done(); ok("!! a package whose program is not the one written down is not started", !j.ok && /not the one that belongs/.test(j.error) && !kids.length, j.error);
    fresh(); T.configure({ program: program(good) }); const eaten = { ...pins, verify: (id, n) => { const f = path.join(tmp, "stage", id, n); if (id === "tinydroid") fs.rmSync(f, { force: true }); return pins.verify(id, n); } };
    T.configure({ pins: eaten }); T.run({ confirm: true }); j = await done(); ok("a file that vanishes after it was fetched: the virus scanner is named", !j.ok && /virus scanner/.test(j.error), j.error.slice(0, 90)); T.configure({ pins });
    fresh(); const no = script("echo 'no virtual machines here' >&2; exit 3"); set(LIN, packed(no)); T.configure({ program: program(no) }); T.run({ confirm: true }); j = await done(); ok("!! TinyDroid refuses this computer: its own words, and why that is", !j.ok && /no virtual machines here/.test(j.error) && /may refuse a virtual machine/.test(j.error), j.error);
    s = await T.status(); ok("...and it does not count as open", !s.open && !s.page); await stop();
} else console.log("\n2. to 4. NOT RUN on Windows: the stand-in for TinyDroid is a shell script");

console.log("\n5. ON WINDOWS (the calls, with nothing started)");
{
    const calls = [], home = path.join(tmp, "win"), dev = path.join(home, "device"), exe = Buffer.from("an exe"), W = table.tinydroid.assets.find((a) => a.platform === "win32"), started = () => calls.filter((c) => c[0].endsWith("v0.11.5.exe")).at(-1); let there = false; set(W, Buffer.from("a zip"));
    const execFile = (c, a, o, cb) => { calls.push([c, a, o]); if (/tasklist/.test(c)) return cb(null, there ? '"tinydroid-v0.11.5.exe","4242","Console"' : "INFO: No tasks are running", ""); const d = path.join(a[3], "tinydroid-windows"); fs.mkdirSync(path.join(d, "storage"), { recursive: true }); fs.writeFileSync(path.join(d, "tinydroid-v0.11.5.exe"), exe); cb(null, "", ""); };
    const fake = (c, a, o) => { calls.push([c, a, o]); const k = new EventEmitter(); if (there) setImmediate(() => k.emit("exit", 0)); return k; };
    pins.configure({ platform: "win32" }); T.configure({ dir: home, platform: "win32", execFile, spawn: fake, env: { SystemRoot: "C:\\Windows", Path: "x", HA_TOKEN: "secret" }, listen: 30, program: { ...program(good), win32: { ...T.PROGRAM.win32, sha256: sha(exe) } } });
    T.run({ app: "jellyfin", confirm: true, net: false }); let j = await done(), tar = calls.find((c) => /tar\.exe$/.test(c[0])), st = started();
    ok("Windows' own tar unpacks, by its whole path and without a shell", !!tar && tar[0].startsWith("C:\\Windows") && tar[1][0] === "-xf" && !tar[2].shell, tar && tar[0]);
    ok("!! the exe is started by itself with --no-stats, --offline when the network is unticked, and the app", j.ok && path.resolve(path.dirname(st[0])) === path.resolve(dev) && path.basename(st[0]) === "tinydroid-v0.11.5.exe" && st[1].join(" ") === "--no-stats --offline --open /data/app/" + table.jellyfin.assets[0].name && !st[2].shell && !("HA_TOKEN" in st[2].env) && st[2].env.Path === "x", j.error || st[1].join(" "));
    there = true; T.run({ app: "moonlight", confirm: true }); j = await done(); st = started(); ok("one that is open already is handed the file, and the page says that the network stays as it was", j.ok && st[1].length === 2 && st[1][1].endsWith("app-nonRoot-release.apk") && /open already/.test(j.note), j.error || j.note);
    T.configure({ platform: "darwin" }); const s = await T.status(); ok("a Mac is told that there is none for it", !s.supported && /Windows and Linux/.test(s.why) && !T.run({ confirm: true }).ok);
}

console.log("\n6. WHO MAY, AND WHAT THE PAGE SAYS");
{
    const route = require_(path.join(ENG, "ai-bridge/routes/tinydroid.js")), ask = (url, method, local, remote, body) => new Promise((r) => { const hit = route({ url, method }, {}, { sendJson: (d, c) => r({ d, c }), readJson: (f) => f(body), _isLocalReq: () => local, _isRemoteReq: () => remote }); if (!hit) r(null); });
    const lan = await ask("/tinydroid/run", "POST", false, false, { confirm: true }), tunnel = await ask("/tinydroid/run", "POST", true, true, { confirm: true });
    ok("!! somebody else on the network, and a visitor through the tunnel, start nothing", lan.c === 403 && tunnel.c === 403);
    ok("...and learn nothing about this computer", JSON.stringify((await ask("/tinydroid/status", "GET", true, true)).d) === '{"ok":true,"local":false}');
    T.configure({ platform: "linux" }); const soft = await ask("/tinydroid/run", "POST", true, false, { confirm: 1 }); ok("a yes that is not `true` is no yes here either", !soft.d.ok && /confirm/.test(soft.d.error)); ok("other addresses are left to others", (await ask("/tinydroidx", "GET", true, false)) === null);
    const base = { ok: true, local: true, supported: true, bytes: 49951229, ready: false, open: false, job: null };
    ok("the page: the first time, a part of a download, an error, an app that opens, a visitor", /first time/.test(sayNow(base)) && sayNow({ ...base, job: { step: "fetching TinyDroid", part: 0.424 } }) === "Fetching TinyDroid, 42%..." && /did not work: x/.test(sayNow({ ...base, job: { done: true, ok: false, error: "x", step: "starting" } })) && sayNow({ ...base, job: { done: true, ok: true, app: "Termux", note: "", step: "open" } }) === "Termux is starting in TinyDroid. " && /on the computer that runs SweK/.test(sayNow({ ok: true, local: false })));
    const q = askFirst(base, "Termux", 35106607, false); ok("!! the question names what is fetched, how big, that it is not signed and whom it is free for", /TinyDroid \(48 MB\)/.test(q) && /Termux \(33 MB\)/.test(q) && /not signed/.test(q) && /noncommercial/.test(q));
    ok("there is a way to the page from the front page and from the App installer", ["server.html", "shield-apps.html"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").includes('href="/tinydroid.html"')));
}
await stop(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
