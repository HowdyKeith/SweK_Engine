#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealRun-selfcheck.mjs -- the real fly in a browser: rows FC1 to FC5 of docs/fly-real.md (the register, commit e70cfaeba), and what the larger view promises
//
// It serves the engine's own files and opens fly-real.html in headless Chromium. The browser here draws in software (`soft=1`, a good part of a second a picture), so nothing below is about speed: what the graphics card
// spends is read by tools/ship/flyRealCost-selfcheck.mjs, and all that needs no browser is held by tools/ship/flyReal-selfcheck.mjs.
//
//   1  the panel: ready, silent, nothing from outside, no controls, a fly in the picture (FC1), its outline where THIS GATE's own projection of the model puts it; and the moving picture against the finished one (FC3)
//   2  what shows where it cannot draw: today's painted fly in the same frame (FC2)
//   3  the larger view: it stops when nothing moves (FC4); its buttons, views, hand and words
//   4  its replays, whose messages it listens to, and that the last wish counts
//   5  the host moves it, through the real switch (FC5)
//   6  HIM: the male on the same page, rows MC1 to MC6 of docs/fly-real-male.md (the register, commit e5ee476eb): his panel, his outline, his moving picture, what he costs; the choice on the larger view; the switch
//
// HOW A SOFTWARE BROWSER IS LET IN: the switch's entry has no `soft` flag and must not get one, so one of this gate's servers answers /fly-real.html with a redirect that adds it. The entry under test is the real one.
//
// SABOTAGES, BY HAND, 2026-12-24. A harness in the scratchpad planted one fault at a time in a throw-away copy of the tree, ran this gate there whole (about 50 s; up to 106 s where a page never got there) and listed its reds by name; the
// tree itself was never written. An unharmed copy is green. 25 faults, every one red by the row it was meant for on its first pass, none 0 red:
//   the page        P1 the panel shows its controls: 2, FC1. P2 it asks something of another host: 8, FC1. P24 it complains in the console: 7, FC1. P22 the panel has the larger view's camera: the picture is of the pose
//                   P25 its controls stay locked: 2. P11 one button gives another state: 2. P12 one view button another view. P13 the fly turns against the hand. P14 the keys go into the fly. P19 a click opens nothing. P18 the canvas keeps
//                   its first size. P20 it does not say what is a rule and what is not measured. P21 drawing anyway does not draw: 1 each, by the row that says so
//   the picture     P3 every part is drawn where the part after it belongs: the picture is of the pose. P4 the moving fly's first lamp 1.35 times as bright (1.113 times as bright, 12.8 apart), P5 the finished average with twice the sky (0.948
//                   and 10.4): FC3. P6 a still fly is drawn for ever: FC4
//   where it cannot P7 the panel stays empty, P8 the painted fly's larger page stands in: 2 each, FC2. P17 the switch without the model mounts the page that needs it: the last row
//   the host        P9 its messages are not heard: 5, FC5. P10 the page listens to anybody: another origin's message. P23 a second picture is begun before the messages are read: the very next picture
//   the replays     P15 the stop button does nothing, P16 play acts out the episode after the chosen one (2): the rows of section 4
// The row "none is begun between the host's word and the new state" was added after the registered read of 440f8d835 and before this sweep; the gate's 37 other rows are the ones that were read.
//
// AFTER THE RIG, 2026-12-25. The rig ran this gate as it was at a34b8c120, 38 rows: 35 green, 3 red, and all three were this gate's own. In software the rig makes a picture in two to three times the time it takes here. Its first one
// (6.9 s) came while an idle fly cleans itself (6.0 to 8.4 s), where this gate took the fly to be at rest: FC1's first row, and the outline (93.2 percent). One play of the replay showed 2 of its ticks, where the row wants 4. Now the gate says
// "idle" to the fly before it looks, as the host does, and plays the replay again until it has seen four. Both states of affairs were made here, in throw-away copies, for the old text and for this one:
//   the model comes 3.5 s late (first picture after 6.4 s): the old text the same 2 red, this one none, her panel and his. A picture only every 1.5 s: the old text 2 red (the replay, and the message of another origin), this one none (4 ticks in 4 plays)
//   the rows that changed, with their old faults: P10 another origin's message, P16 play acts out, P23 the very next picture (0, 1, 1): each red by its row. That last row now lets one lone picture through that was on its way when the host spoke
//   (0, 1, 0, seen once with the old text on one core). New, Q1: the page's outline is taken from 0.15 rad beside the picture: the two agree (87.7 percent)
//   and on one core with other gates beside it his first picture took more than 20 s: by then an idle fly begins a replay of its own and asks for that one's files, and the row that compares the two flies' files was red. Both pages are kept calm
//   from the start now (CALM). Made here with his module 21 s late: the text before 1 red, this one none
//
// AFTER THE RIG, A SECOND TIME, 2026-12-25. The rig ran this gate as it was at 9d631a226, 64 rows, in 296.0 s: 61 green, 3 red.
//   Two were one fault of the PAGE. He was asked for on the larger view and did not come: her button was pressed again and the address was hers again, which the page does when it has given him up. This gate went on waiting and did not print why.
//   The same state, value for value, is made here by his module coming 33 s late: the page gave him 30 s. He was slow because she went on being drawn, so every step of his waited for a picture of hers. Now, without a card, she stands still
//   while he is prepared (at a third of a core his model is there after 7.0 s and not 13.4, he after 20.8 and not 29.8), the page says that he is loading, and a second fly has 120 s, because one is on the screen already. This gate used to hold
//   that she moves meanwhile (M26); it holds the opposite now, and a red row says what the page says.
//   The third was this gate's own: his takeoff came 714 ms and his song 905 ms after its wish to speak, and the bound is 600. A word is heard when the picture that is being drawn is finished; of 312 ms here 302 were that picture. A longer wait is let
//   through now if this machine needs that long for a picture (timed before and after), and the page's own time has to be within the 600 all the same.
//   36 FAULTS in the three parts that changed (6b, 5, 6c), the row meant written down first: 33 red by that row on the first pass. In M18 and M32 this gate itself waited minutes for what could not come; it presses his button by name now, and
//   stops where no frame was mounted. R16 WAS 0 RED: the row gave the canvas its old size back and let her go in one breath, and the size alone woke her; the two are apart now. All three are red. M18 to M37 are the faults below, but M26: she
//   is gone while he loads. New:
//   the choice      R1 she goes on being drawn: 1, R2 she cannot be turned meanwhile: 2, R5 nothing is said: 1, all until he is there. R6 the word stays: 2. R3 a choice taken back leaves her standing: 1. R4 she stands for ever when he cannot be had: 1. R7 he has
//                   her 30 s, R8 the time given is not used: 1 each. R13 his module 33 s late and 30 s to load: 4, as on the rig. And no fault, R14: the same 33 s late with the page as it is: he comes after 37.6 s, all green.
//                   R15 a window of another size stretches a fly that stands still, R16 a fly that was let go stands on: 1 each
//   the host        P9 and P23 again: 5 and 1. R9 she answers 0.7 s late: 5. R10 a still fly takes thirty light samples before the page can hear anybody: 1 (5,832 ms). R12 she is at rest again 1.2 s later than today's fly: 1
//   A FOURTH FAULT, OF THE PAGE, seen when this gate ran here at half a core: the fly was told to stand frozen, and four minutes later it did not. An idle fly loads an episode of its own after 20 s, and the page took that episode up when it came,
//   whatever had been pressed in between; "stop" and a second "play" were forgotten the same way, and so was the host's error: after its takeoff the fly acted the episode out and was at rest after 22.8 s, not 2.8 (FC5, half a core). The last wish
//   counts now. Part 4 has four rows for it: a reader's last wish; the host's; no episode of its own while another is on its way; and one of its own after an idle while, also when one has been acted out before. (The third row was 0 RED twice at
//   first: the fly had picked the very episode that was being waited for, and a page younger than 20 s begins none at all.)
//   the replays     W1 the episode that comes late takes over, W2 stop is no wish, W3 a pressed state is no wish: 1 each. W4 it begins its own while another is on its way: 1. W5 it begins none after its first, W6 none at all: 1 each. W7 the host's
//                   word does not end the loading, W8 even its "idle" does: 1 each. P10, P15, P16 again: 1, 1 (the last wish), 4
//
// AFTER THE RIG, A THIRD TIME, 2026-12-25. The rig ran this gate as it was at eec52c99b, 69 rows, in 241.7 s: 68 green, 1 red, and that one was this gate's own stopwatch. Her song came 948 ms after its wish to speak, the bound is 600, and only 7 of
//   the 948 were put down to the picture that was being drawn (a picture takes 711 to 730 ms there). The page stands in the new state when the picture being drawn is finished. This gate took off the wait until the page had been handed the word. Here
//   that is the same thing, because the page stands still while a picture is drawn; there it goes on listening, and the wait comes after the word. Now the time a picture was being drawn between the word and the new state is taken off, wherever it
//   falls. For a page that begins two or more pictures of the old state after the word nothing is taken off. The bounds are what they were.
//   THE RIG'S STATE MADE HERE (small pictures, each held back for 930 ms by a page that goes on listening), the wish to speak at six different moments for her (part 5) and three for him (6c): the text before red in 5 of the 9 runs, this one in none.
//   FAULTS AGAIN, with this text. Where a picture stops the page (here): R9 5, M34 1, R12 1, R10 2, H23 1, H9 5, and two new ones: S1 the page looks for a finished picture only every 0.7 s: 1, S2 one more picture of the old state comes first: 1.
//   In the rig's state, where R12 and H23 were not tried: R9 2, S1 2, S2 1, H9 5, and 0 RED for M34 and R10. There his page may hear a word 0.7 s late and thirty light samples may be taken without anybody noticing, because both are over before the picture that is being drawn is
//   finished. Where a picture is quick, or stops the page, both are red. The whole gate with this text, here: 69 green, 126.0 s.
//
// HIS PART, BY HAND, 2026-12-24, the same way, each fault with the one part it belongs to (6a about 33 s, 6b 30 s, 6c 16 s). 37 faults, the row meant written down before the first pass: 36 red by that row, 1 by none.
//   M28, 0 RED: she comes back with other small bristles. The picture that has to be the same to the last byte was taken of a walking fly, and in software such a fly has none; it is taken with them now, and M28 is red.
//   his panel       M1 the page does not know the word male: 4, M2 its controls show: 5, M3 a complaint: 2, M4 another server: 2, M5 a lens three times as wide: 3, MC1. M6 the camera is not told his size: 1, M7 her skin on his bones: 3, M8 a map that moves
//                   nothing: 1, MC2. M9 a click opens her: 1. M10 the live picture a tenth darker: 1, MC6. M11 his bristles drawn twice: 1, M12 the combs sixty times over: 2, M13 her page asks for his module: 1, M14 his worker asks for a second one: 1, MC5.
//                   M15 the worker forgets the combs, M16 it hands her over at 1.001: 1 each. M17 a complaint twelve seconds later: 1
//   the choice      M18 the buttons the other way round: 2. M19 her canvas stays: 4, M20 he is as large as she: 1, M21 the camera goes back: 4, M22 the fly is put at rest: 2, M23 the address stays: 1, M24 his words beside her: 2, M25 his picture has her
//                   name: 1, MC3. M26 she stands still while he loads: 2 (what the page now does without a card, see above). M27 the hand is not bound to his canvas: 1. M29 a choice taken back still comes: 1. M30 silence when he cannot be had, M31 the address stays his then: 1 each
//   the switch      M32 another name: 2, M33 he does not listen: 1, M34 he answers 0.7 s late: 1, M35 no painted fly behind him, M36 an empty frame without a card: 1 each, MC4. M37 he complains when spoken to: 1
//
// Run: node tools/ship/flyRealRun-selfcheck.mjs      (about 125 s)
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import * as R from "../../render/flyRealRig.mjs";
import * as X from "../../render/flyRealPose.mjs";
import * as M from "../../render/flyRealMesh.mjs";
import * as THIN from "../../render/flyRealThin.mjs";
import * as MALE from "../../render/flyRealMale.mjs";
import * as FA from "../../render/flyActivity.mjs";
import * as FT from "../../ui/flyAvatarText.mjs";
import { VIEWS, SAMPLES, cameraOf } from "../../ui/flyRealPace.mjs";
import * as WORDS from "../../ui/flyRealText.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyRealRun-selfcheck.mjs");
const say = (s) => console.log(`  ----  ${s}`), t0 = performance.now(), clock = () => ((performance.now() - t0) / 1000).toFixed(1);
/** One part of the gate: its lines are printed together when it ends, so parts can run side by side. A part that throws is a red of its own. */
const part = async (title, f) => {
    const lines = [], from = clock(), ok = (label, cond, detail) => { if (cond) passes++; else fails++; lines.push(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
    try { await f(ok); } catch (e) { ok("this part ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
    console.log([`\n${title}   [${from} to ${clock()} s]`, ...lines].join("\n"));
};
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), pct = (x) => `${(100 * x).toFixed(1)}%`;

const W = 420, H = 230;                            // the avatar panel of server.html on a 1920 x 1080 screen
const HOST = `<!doctype html><html><head><meta charset="utf-8"><title>host</title></head><body style="margin:0;background:#05070d"><div id="box" style="width:${W}px;height:${H}px;position:relative"></div>
<script type="module">
import { mountAvatarSwitch, headProbe } from "/ui/avatarSwitch.js";
const makeSvg = () => ({ el: document.createElement("span") });
window.__sw = mountAvatarSwitch({ host: document.getElementById("box"), makeSvg, width: ${W}, height: ${H}, probe: headProbe, store: { getItem() { return null; }, setItem() {} } }); window.__hostReady = true;
</script></body></html>`;
const KINDS = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css" };

/** The engine's files over http. `soft`: /fly-real.html is told to draw in software. `gone`: a file that this server does not have. */
function serve({ soft = false, gone = "" } = {}) {
    const srv = http.createServer((q, s) => {
        const u = new URL(q.url, "http://x"), p = decodeURIComponent(u.pathname);
        if (p === "/__host.html" || p === "/__lab.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end(p === "/__host.html" ? HOST : "<!doctype html><title>lab</title>"); }
        if (soft && p === "/fly-real.html" && !u.searchParams.has("soft")) { u.searchParams.set("soft", "1"); s.writeHead(302, { Location: u.pathname + u.search }); return s.end(); }
        const f = path.join(ENG, p); if (p === gone || !f.startsWith(ENG + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        s.writeHead(200, { "Content-Type": KINDS[path.extname(f)] || "application/octet-stream" }); s.end(q.method === "HEAD" ? undefined : fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r({ srv, origin: `http://${SECURE_HOST}:${srv.address().port}` })));
}
/** Every page of the run: what it complained of, what it asked for, and what it could not get. */
function watch(page, origin) {
    const out = { errors: [], thrown: [], outside: [], missing: [], urls: 0, paths: new Set() };
    page.on("pageerror", (e) => { const m = String(e.message).slice(0, 300); out.errors.push(m); out.thrown.push(m); }); page.on("console", (m) => { if (m.type() === "error") out.errors.push(m.text().slice(0, 300)); });
    page.on("request", (r) => { const u = r.url(); out.urls++; if (u.startsWith(origin)) out.paths.add(new URL(u).pathname); if (!u.startsWith(origin) && !/^(data|blob|about):/.test(u)) out.outside.push(u.slice(0, 160)); }); page.on("response", (r) => { if (r.status() >= 400) out.missing.push(`${r.status()} ${new URL(r.url()).pathname}`); });
    return out;
}
// counted by this gate and not by the page: animation frames it asked for and drawing orders it gave
const COUNT = () => {
    const c = window.__calls = { frames: 0, draws: 0, tris: 0, opened: [] }, raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf((t) => { c.frames++; f(t); }); window.open = (...a) => { c.opened.push(a); return null; };
    const P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype; if (P) for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const g = P[n]; P[n] = function (...a) { c.draws++; if (a[0] === 4) c.tris += (n.startsWith("drawElements") ? a[1] : a[2]) / 3 * (n.endsWith("Instanced") ? a[a.length - 1] : 1); return g.apply(this, a); }; }
};
/** A host that says "idle" every four seconds: the fly neither cleans itself nor begins a replay of its own accord, which asks for more files, however long the page takes to its first picture. */
const CALM = `setInterval(() => { const f = window.__flyReal; if (f && f.send && !window.__restless) f.send({ type: "swek:move", move: "idle" }); }, 4000);`;
/** Notes the long waits that a page asks for, in ms. */
const LONG = () => { const list = window.__long = [], set = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => { if (ms >= 10000) list.push(ms); return set(f, ms, ...a); }; };
const NO_WEBGL2 = () => { for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) if (C) { const g = C.prototype.getContext; C.prototype.getContext = function (k, ...a) { return k === "webgl2" ? null : g.call(this, k, ...a); }; } };
const READY = () => window.__flyRealReady === true || (window.__flyReal && window.__flyReal.why !== "");
/** Waits until `f` holds in the page, and gives up at once when the page has thrown, so a page that dies is a red with its own words and not a minute of silence. */
const readyIn = async (page, rec, f = READY, ms = 180000) => { const T = performance.now(); while (performance.now() - T < ms) { if (rec.thrown.length) throw new Error("the page threw: " + rec.thrown.join(" | ").slice(0, 250)); if (await page.evaluate(f).catch(() => false)) return; await sleep(40); } throw new Error(`the page was not ready after ${ms / 1000} s: ${await page.evaluate(() => (window.__flyReal && window.__flyReal.why) || location.href).catch(String)}`); };
const quiet = (rec) => rec.errors.length === 0 && rec.outside.length === 0 && rec.missing.length === 0, told = (rec) => [...rec.errors, ...rec.outside, ...rec.missing].slice(0, 4).join(" | ");

// ---- this gate's own picture of where the fly is: the model's corners, turned by its own sums and seen through its own camera ----
const json = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/flybody/fly.json"), "utf8")), bin = fs.readFileSync(path.join(ENG, "vendor/flybody/fly.bin")), rig = R.makeRig(json), poser = X.makePoser(rig), fly = M.decodeFly(json, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length));
/** The two flies as this gate knows them: his numbers made here, in node, from hers. */
const HER = { fly, rig, poser, size: 1 }, HIM = (() => { const made = MALE.maleOf(json, fly), r = R.makeRig(made.json); return { fly: made.fly, rig: r, poser: X.makePoser(r), size: MALE.SIZE, made }; })();
function cornersOnScreen(state, t, view, w, h, { fly, rig, poser, size } = HER) {
    const pose = poser.poseOf(state, t), P = R.placeBodies(rig, pose.q, pose.root), c = cameraOf(view, w / h, size * Math.max(0, pose.root.p[2] - poser.stand.height), size), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], one = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
    const f = one(sub(c.at, c.eye)), r = one(cross(f, [0, 0, 1])), u = cross(r, f), k = h / 2 / Math.tan(c.fov * Math.PI / 360), out = [];
    for (const m of fly.meshes) {
        if (/^wing_/.test(m.name) && /membrane|brown/.test(m.name)) continue; const thin = /black|bristle|claw|antenna/.test(m.name), [qw, qx, qy, qz] = [0, 1, 2, 3].map((j) => P.q[m.bone * 4 + j]), p = [0, 1, 2].map((j) => P.p[m.bone * 3 + j]);
        for (let v = m.v0; v < m.v0 + m.verts; v++) {
            const a = fly.pos.subarray(v * 3, v * 3 + 3), tx = 2 * (qy * a[2] - qz * a[1]), ty = 2 * (qz * a[0] - qx * a[2]), tz = 2 * (qx * a[1] - qy * a[0]), at = [p[0] + a[0] + qw * tx + qy * tz - qz * ty, p[1] + a[1] + qw * ty + qz * tx - qx * tz, p[2] + a[2] + qw * tz + qx * ty - qy * tx];
            const d = sub(at.map((x) => x * size), c.eye), z = dot(d, f); out.push([w / 2 + k * dot(d, r) / z, h / 2 - k * dot(d, u) / z, thin ? 1 : 0]);   // from the top left corner of the picture
        }
    }
    return out;
}
/** Corners with no covered pixel within `near` pixels of them (not asked of the large bristles, the claws and the feelers, which are thinner than a pixel of the panel), and covered pixels with no corner of anything within
 *  `reach`. The mask has its bottom row first. */
function outline(mask, corners, w, h, near, reach) {
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[(h - 1 - y) * w + x] > 0, seen = new Uint8Array(w * h); let lost = 0, stray = 0, inside = 0, n = 0;
    for (const [x, y, thin] of corners) {
        const ix = Math.floor(x), iy = Math.floor(y); if (ix < 2 || iy < 2 || ix >= w - 2 || iy >= h - 2) continue; if (!thin) { inside++; let hit = false; for (let b = -near; b <= near && !hit; b++) for (let a = -near; a <= near && !hit; a++) hit = on(ix + a, iy + b); if (!hit) lost++; }
        for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) { const X2 = ix + a, Y2 = iy + b; if (X2 >= 0 && Y2 >= 0 && X2 < w && Y2 < h) seen[Y2 * w + X2] = 1; }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { n++; if (!seen[y * w + x]) stray++; }
    return { inside, lost, covered: n, stray };
}
const unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));
/** The page's own mask of a pose, handed over as text. */
const maskOf = (page, state, t, wings) => page.evaluate(([s, t2, w]) => { const S = window.__flyReal.stage; S.look.bristles(false); const m = S.cover(S.poser.poseOf(s, t2), { wings: w }); S.look.bristles(true); let o = ""; for (let i = 0; i < m.length; i += 0x8000) o += String.fromCharCode.apply(null, m.subarray(i, i + 0x8000)); return { w: S.stats.width, h: S.stats.height, b: btoa(o) }; }, [state, t, wings]).then((r) => ({ w: r.w, h: r.h, mask: unb64(r.b) }));
/** Sums over pictures, in a page of this gate's own: brightness and difference inside a mask, and how many pixels are warmer than the ground. */
const LAB = async ({ pictures, mask, w, h }) => {
    const px = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data }; }, P = []; for (const u of pictures) P.push(await px(u));
    const m = mask ? Uint8Array.from(atob(mask), (c) => c.charCodeAt(0)) : null, out = { sizes: P.map((p) => [p.w, p.h]), warm: P.map(() => 0), warmIn: P.map(() => 0), light: P.map(() => 0), diff: 0, n: 0 };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, on = m && m[(h - 1 - y) * w + x] > 0, close = m && (on || [-1, 0, 1].some((b) => [-1, 0, 1].some((a) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && m[(h - 1 - y - b) * w + x + a] > 0))); if (on) out.n++; P.forEach(({ d }, k) => { if (d[i] > d[i + 2] + 14) { out.warm[k]++; if (close) out.warmIn[k]++; } if (on) out.light[k] += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; }); if (on && P.length > 1) { const [a, b] = [P[0].d, P[1].d]; out.diff += (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; } }
    return out;
};

const require_ = createRequire(import.meta.url), { chromium, from: pwFrom } = resolvePlaywright(require_), skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so this gate is NOT READ: " + skip);
else {
    const plain = await serve(), soft = await serve({ soft: true }), bare = await serve({ soft: true, gone: "/vendor/flybody/fly.bin" }), alone = await serve({ soft: true, gone: "/render/flyRealMale.mjs" });
    /** A browser of its own for `f`: { open, lab } and closed afterwards. */
    const inBrowser = (f) => async (ok) => {
        const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
        try {
            const open = async (origin, where, { w = W, h = H, init = [] } = {}) => { const ctx = await b.newContext({ viewport: { width: w, height: h } }); for (const i of [COUNT, ...init]) await ctx.addInitScript(i); const page = await ctx.newPage(), rec = watch(page, origin); await page.goto(origin + where); return { ctx, page, rec }; };
            await f(ok, open, async () => { const p = await (await b.newContext()).newPage(); await p.goto(plain.origin + "/__lab.html"); return p; });
        } finally { await b.close(); }
    };
    const stats = (page) => page.evaluate(() => ({ ...window.__flyReal.stats, calls: { ...window.__calls } })), until = (page, f, arg, ms = 60000) => page.waitForFunction(f, arg, { timeout: ms, polling: 40 }).then(() => true, () => false);
    /** Listens to the fly in the host's frame. The host speaks to a fly that has stood for a second. This gate sits on the frame's own `state` and `lift` and writes down when they change, so nothing waits for a reader; the time counts from
     *  this gate's wish to speak. `busy` is how long a picture was being drawn after the word was handed over and before the new state: the page begins none before the last one is finished, so every word waits for that. Whether the page
     *  itself stands still meanwhile is the browser's affair (here it does, on the rig it does not). A page that begins two or more pictures of the old state after the word has heard it late, and nothing is taken off for those. `seen` is
     *  when the first picture of the new state was finished: in software that is a picture later, and it is told and not judged. */
    const ear = async (p) => {
        await p.evaluate(() => {
            const s = document.querySelector("#box iframe").contentWindow.__flyReal.stats, at = () => performance.timeOrigin + performance.now(), spy = window.__spy = { marks: [], shots: [], high: 0, said: 0, spoke: 0 }, last = () => spy.marks[spy.marks.length - 1];
            const on = { state: (v, was) => { if (v !== was) spy.marks.push({ at: at(), state: v, begun: s.pictures - spy.said, first: 0, seen: 0 }); }, lift: (v) => { spy.high = Math.max(spy.high, v); }, shown: () => { const x = spy.shots[spy.shots.length - 1]; if (x && x.to === Infinity) x.to = at(); }, pictures: (v) => { spy.shots.push({ from: at(), to: Infinity }); const m = last(); if (m && !m.first) m.first = v; else if (m && !m.seen && v > m.first) m.seen = at(); } };
            for (const k of Object.keys(on)) { let cur = s[k]; Object.defineProperty(s, k, { get: () => cur, set(v) { on[k](v, cur); cur = v; } }); }
        });
        const arrival = async (want, from, limit) => { await until(p, ([w, t]) => window.__spy.marks.some((m) => m.state === w && m.at >= t && m.seen), [want, from - 2], limit); return p.evaluate(([w, t]) => { const m = window.__spy.marks.find((x) => x.state === w && x.at >= t); return { ms: m ? m.at - t : Infinity, seen: m && m.seen ? m.seen - t : Infinity, begun: m ? m.begun : -1, busy: m && m.begun < 2 ? window.__spy.shots.reduce((n, x) => n + Math.max(0, Math.min(x.to, m.at) - Math.max(x.from, window.__spy.spoke)), 0) : 0 }; }, [want, from - 2]); };
        const send = async (name, detail, want, limit) => { const from = performance.timeOrigin + performance.now(), spoke = await p.evaluate(([n, d]) => { const T = window.__spy.spoke = performance.timeOrigin + performance.now(); window.__spy.said = document.querySelector("#box iframe").contentWindow.__flyReal.stats.pictures; window.dispatchEvent(new CustomEvent(n, { detail: d })); return T; }, [name, detail]), x = await arrival(want, from, limit); return { from, ...x, held: spoke - from + x.busy }; };
        const timed = () => p.evaluate(() => { const S = document.querySelector("#box iframe").contentWindow.__flyReal.stage, T = performance.now(); S.look.bristles(true); S.still(S.poser.poseOf("rest", 0), { samples: 4 }); return (performance.now() - T) / 5; }), before = await timed();
        return { arrival, send, picture: async () => Math.max(before, await timed()) };
    }, show = (x) => (Number.isFinite(x.ms) ? `${Math.round(x.ms)} ms, ${Math.round(x.held)} of them a picture that was being drawn, and its first picture finished after ${Number.isFinite(x.seen) ? Math.round(x.seen) + " ms" : "never"}` : "never");
    /** Within `limit` ms. A word that comes while a picture is being drawn is acted on when that picture is finished (`held`, with the one picture that may have slipped in before the word was read), and how long that takes is the machine's. A
     *  longer wait is let through only if this machine needs that long: twice the time of a picture (`picture`, timed by this gate before and after, the slower of the two) for each of them. What is left, the page's own time, has to be
     *  within the limit all the same. */
    const within = (x, limit, picture) => x.ms <= limit || (x.ms - x.held <= limit && x.held <= 2 * picture * (1 + Math.min(1, x.begun)));
    /** The panel's fly at rest, with a finished picture of that on the screen. An idle fly cleans itself from 6.0 s after the page opens on, and on a slow machine the first picture comes later than that; so this gate says "idle" to it, as
     *  the host does, and has six quiet seconds from there. */
    const atRest = async (page) => { const n = await page.evaluate(() => { const f = window.__flyReal; f.drive.stopReplay(performance.now()); f.send({ type: "swek:move", move: "idle" }); return f.stats.pictures; }); return until(page, (k) => { const s = window.__flyReal.stats; return s.state === "rest" && s.shown && s.pictures > k; }, n); };
    const press = (page, text, box = "#side") => page.evaluate(([t, q]) => { const e = [...document.querySelectorAll(`${q} button`)].find((x) => x.textContent === t); if (e) e.click(); return !!e; }, [text, box]);

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const panel = inBrowser(async (ok, open, labPage) => {
        const { ctx, page, rec } = await open(soft.origin, "/fly-real.html?embed=1", { init: [CALM] }), lab = await labPage(); await readyIn(page, rec); await atRest(page);
        const info = await page.evaluate(() => {
            const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; }, f = window.__flyReal, c = document.getElementById("fly").getBoundingClientRect();
            return { ready: f.ready && window.__flyRealReady === true && document.body.dataset.fly === "ready", embed: f.embed, why: f.why, load: f.loadMs, first: f.firstMs, card: f.card, state: f.stats.state, size: [f.stats.width, f.stats.height], box: [c.left, c.top, c.width, c.height], shown: [...document.querySelectorAll("select,button,input,textarea,a,pre,summary,h1,h2,#side,#note")].filter(vis).map((e) => e.tagName + (e.id ? "#" + e.id : "")), text: document.body.innerText.trim() };
        });
        ok("!! FC1 (a hard row): fly-real.html?embed=1 is ready at 420 x 230, drawn in software here, with the fly at rest", info.ready === true && info.embed === true && info.why === "" && info.state === "rest" && info.size.join() === `${W},${H}` && info.box.join() === `0,0,${W},${H}`, `the model was there after ${(info.load / 1000).toFixed(1)} s, the first picture finished after ${(info.first / 1000).toFixed(1)} s, on ${info.card.renderer}`);
        ok("!! FC1: no page error and no console error, and every file it asked for was there", rec.errors.length === 0 && rec.missing.length === 0, told(rec));
        ok("!! FC1: nothing is requested from outside this origin", rec.outside.length === 0 && rec.urls >= 8, `${rec.urls} requests${rec.outside.length ? ", outside: " + rec.outside.join(" ") : ""}`);
        ok("!! FC1: none of its controls, words or notes are shown", info.shown.length === 0 && info.text === "", `${info.shown.join(" ")} ${info.text.slice(0, 80)}`.trim());
        const shot = "data:image/png;base64," + (await page.screenshot({ type: "png" })).toString("base64"), all = await maskOf(page, "rest", 0, true), body = await maskOf(page, "rest", 0, false), text = (m) => Buffer.from(m.mask).toString("base64");
        const s = await lab.evaluate(LAB, { pictures: [shot], mask: text(all), w: W, h: H }), solid = body.mask.reduce((a, v) => a + (v > 0), 0) / (W * H), whole = s.n / (W * H), warm = s.warm[0] / (W * H);
        ok("!! FC1: the fly covers 8 to 60 percent of the frame, by the page's own outline of it and by this gate's count of the pixels on the screen that are warmer than the ground", whole >= 0.08 && whole <= 0.60 && warm >= 0.08 && warm <= 0.60 && s.sizes[0].join() === `${W},${H}`, `${pct(whole)} with its wings, ${pct(solid)} without, ${pct(warm)} warm pixels`);
        ok("and the two agree: at least 97 percent of the warm pixels are inside the outline or right beside it", s.warmIn[0] >= 0.97 * s.warm[0], pct(s.warmIn[0] / s.warm[0]));
        // the shaders put the skin where the sums that were checked against MuJoCo put it, and the camera is where the view says
        const where = []; for (const [state, t] of [["rest", 0], ["walk", 0.31], ["flight", 1.2], ["caught", 0.4]]) { const m = await maskOf(page, state, t, false); where.push({ state, ...outline(m.mask, cornersOnScreen(state, t, VIEWS.panel, m.w, m.h), m.w, m.h, 1, 3) }); }
        ok("the picture is of the pose: in four states every corner of the solid skin has a covered pixel next to it (but for bristles, claws and feelers, thinner than a pixel), and every covered pixel a corner within 3 pixels, by this gate's own sums and camera", where.every((r) => r.inside > 90000 && r.lost === 0 && r.stray === 0 && r.covered > 3000), where.map((r) => `${r.state} ${r.lost} of ${r.inside} lost, ${r.stray} of ${r.covered} stray`).join("; "));
        await page.evaluate(() => { const c = document.getElementById("fly"); c.click(); for (const key of ["Enter", "a"]) c.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); }); const opened = await page.evaluate(() => window.__calls.opened);
        ok("a click on it, or Enter, opens the larger view in a new tab; another key does nothing", opened.length === 2 && opened.every((a) => a.join() === "/fly-real.html,_blank,noopener"), JSON.stringify(opened));
        await page.setViewportSize({ width: 364, height: 120 }); await until(page, () => window.__flyReal.stats.width === 364 && window.__flyReal.stats.height === 120); const small = await stats(page); ok("the canvas follows the frame when the panel changes size", small.width === 364 && small.height === 120, `${small.width} x ${small.height}`);
        await page.setViewportSize({ width: W, height: H }); await until(page, (w) => window.__flyReal.stats.width === w, W);
        REPORT.table("FC1: the panel", ["what", "value"], [["requests", rec.urls], ["requests outside", rec.outside.length], ["covered percent, wings and all", +(100 * whole).toFixed(1)], ["covered percent, solid body", +(100 * solid).toFixed(1)], ["warm pixels percent", +(100 * warm).toFixed(1)]]);
        // FC3
        const [live, still] = await page.evaluate((n) => { const S = window.__flyReal.stage, p = S.poser.poseOf("rest", 0); return [S.still(p, { samples: 0 }), S.still(p, { samples: n })]; }, SAMPLES), rows = [];
        for (const m of [all, body]) { const r = await lab.evaluate(LAB, { pictures: [live, still], mask: text(m), w: W, h: H }); rows.push({ over: m === all ? "the whole fly" : "its solid body", ratio: r.light[0] / r.light[1], diff: r.diff / r.n, live: r.light[0] / r.n, still: r.light[1] / r.n }); }
        ok(`FC3: at rest one live picture against the average of ${SAMPLES}: the mean brightness over the fly is within 5 percent and the mean difference at most 10 of 255, with its wings and without`, rows.every((r) => Math.abs(r.ratio - 1) <= 0.05 && r.diff <= 10), rows.map((r) => `${r.over}: ${f3(r.ratio)} times as bright, ${f2(r.diff)} apart`).join("; "));
        ok("and they are two pictures and not one: they differ, and neither is black or white", live !== still && rows.every((r) => r.diff > 0.2 && r.live > 20 && r.live < 235 && r.still > 20 && r.still < 235), rows.map((r) => `${f2(r.live)} and ${f2(r.still)} of 255`).join("; "));
        ok("the panel raised no error in any of this", quiet(rec), told(rec)); await ctx.close();
        REPORT.table("FC3: the moving picture against the finished one", ["over", "brightness ratio", "mean difference of 255"], rows.map((r) => [r.over, +f3(r.ratio), +f2(r.diff)]));
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const larger = inBrowser(async (ok, open) => {
        const { ctx, page: p, rec } = await open(soft.origin, "/fly-real.html", { w: 420, h: 440 }), inert = await p.evaluate(() => document.getElementById("controls").inert); await readyIn(p, rec);
        const shape = await p.evaluate(() => { const list = (q, f) => [...document.querySelectorAll(q)].map(f); return { inert: document.getElementById("controls").inert, note: document.getElementById("note").hidden, states: list("#states button", (e) => `${e.dataset.state}:${e.textContent}`), views: list("#views button", (e) => `${e.dataset.view}:${e.textContent}`), eps: list("#episode option", (e) => e.value), links: list("#about a", (e) => [e.textContent, e.href, e.rel]), about: list("#about p", (e) => e.textContent), pre: document.querySelector("#about pre").textContent, embed: window.__flyReal.embed }; });
        ok("its controls wait until the fly is there: nine states, five views and the twenty episodes, with the words of ui/flyRealText.mjs", inert === true && shape.inert === false && shape.note === true && shape.embed === false && shape.states.join() === Object.entries(WORDS.STATE_WORDS).map(([s, [w]]) => `${s}:${w}`).join() && shape.states.length === 9 && shape.views.join() === Object.entries(WORDS.VIEW_WORDS).map(([v, w]) => `${v}:${w}`).join() && shape.views.length === 5 && shape.eps.join() === [...FA.EPISODES, ...FA.TRAINED_PICKER].map((e) => `${e.kind}/${e.seed}`).join() && shape.eps.length === 20);
        ok("it says whose fly it is, with two links, and what is a rule and what is not measured, word for word; and the table of what the host's messages do is the one today's fly shows", shape.links.map((l) => l.join(" ")).join() === WORDS.CREDIT.links.map(([t, h]) => `${t} ${h} noopener`).join() && shape.about[0].includes(WORDS.CREDIT.line) && shape.about[0].includes(WORDS.CREDIT.paper) && WORDS.ABOUT.every((l) => shape.about.includes(l)) && shape.pre === [...FT.mappingLines(), "", ...FT.replayLines()].join("\n"));
        // FC4: a frozen fly is one pose, so nothing moves once the average is finished
        await p.evaluate(() => window.__flyReal.hold("freeze")); const stopped = await until(p, (n) => { const s = window.__flyReal.stats; return s.state === "freeze" && s.asleep && s.samples === n; }, SAMPLES, 240000), a = await stats(p); await sleep(2000); const z = await stats(p);
        ok("FC4: once the average is finished and nothing moves, the page draws no frame for 2 s: not one drawing order by this gate's count, and no picture by the page's own", stopped && z.calls.draws === a.calls.draws && z.calls.frames === a.calls.frames && z.pictures === a.pictures && a.calls.draws > 100, `${stopped ? "" : `the average was not finished after four minutes, the fly is at ${a.state} (${a.source}); `}${a.pictures} pictures before (${a.live} live), ${z.pictures - a.pictures} in the 2 s; ${a.calls.draws} drawing orders before, ${z.calls.draws - a.calls.draws} in the 2 s`);
        REPORT.table("FC4: a frozen fly for 2 s", ["what", "before", "in the 2 s"], [["drawing orders", a.calls.draws, z.calls.draws - a.calls.draws], ["pictures", a.pictures, z.pictures - a.pictures]]);
        // the nine buttons
        const did = []; for (const [s, [word, now]] of Object.entries(WORDS.STATE_WORDS)) { await press(p, word, "#states"); const there = await until(p, ([st, line]) => window.__flyReal.stats.state === st && document.getElementById("now").textContent === `Now: ${line}`, [s, now], 10000), pressed = await p.evaluate(() => [...document.querySelectorAll('#states [aria-pressed="true"]')].map((e) => e.dataset.state).join()); did.push(there && pressed === s ? "" : `${s}: ${JSON.stringify(await p.evaluate(() => [window.__flyReal.stats.state, document.getElementById("now").textContent]))} pressed ${pressed}`); }
        ok("each of the nine buttons puts the fly in its state, says so and stays pressed", did.every((x) => !x), did.filter(Boolean).join("; "));
        await press(p, "walk", "#states"); const g = await p.evaluate(() => { const e = document.getElementById("gait"); e.value = "2.5"; e.dispatchEvent(new Event("input")); return Number(e.value); }), quick = await until(p, () => window.__flyReal.stats.gait === 2.5 && window.__flyReal.stats.state === "walk"); ok("the slider sets the walking speed", g === 2.5 && quick);
        // views, hand, wheel, keys: the camera's own numbers, and for the hand the picture too
        await p.evaluate(() => window.__flyReal.hold("freeze")); const cam = () => p.evaluate(() => { const c = window.__flyReal.stage.camera; return { az: c.az, el: c.el, fov: c.fov, at: [...c.at] }; }), seen = []; for (const [v, w] of Object.entries(WORDS.VIEW_WORDS)) { await press(p, w, "#views"); const c = await cam(); seen.push(c.az === VIEWS[v].az && c.el === VIEWS[v].el && c.fov === VIEWS[v].fov && c.at.join() === VIEWS[v].at.join()); } ok("each view button stands the camera where the view says", seen.length === 5 && seen.every(Boolean));
        const frozen = () => p.evaluate(() => { const S = window.__flyReal.stage; return S.still(S.poser.poseOf("freeze", 0)); }), keys = (list) => p.evaluate((l) => { const c = document.getElementById("fly"); for (const key of l) c.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); }, list);
        await press(p, "whole fly", "#views"); const c0 = await cam(), pic0 = await frozen(), box = await p.evaluate(() => { const r = document.getElementById("fly").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        await p.mouse.move(box[0], box[1]); await p.mouse.down(); await p.mouse.move(box[0] + 60, box[1] + 20, { steps: 3 }); await p.mouse.up(); const c1 = await cam(), pic1 = await frozen();
        ok("dragging turns the fly with the hand, and the picture with it", Math.abs(c1.az - (c0.az - 60 * 0.0075)) < 1e-6 && Math.abs(c1.el - (c0.el + 20 * 0.0075)) < 1e-6 && c1.fov === c0.fov && pic1 !== pic0, `${f3(c0.az)} to ${f3(c1.az)}, ${f3(c0.el)} to ${f3(c1.el)}`);
        await p.mouse.wheel(0, -200); await until(p, (f) => window.__flyReal.stage.camera.fov < f, c1.fov); const c2 = await cam(); await keys(["ArrowLeft", "ArrowUp", "-"]); const c3 = await cam(); await keys([...Array(80).fill("ArrowDown"), ...Array(80).fill("+")]); const c4 = await cam();
        ok("the wheel comes closer, the arrow keys turn it, and neither goes under the ground or into the fly", c2.fov < c1.fov && c3.az > c2.az && c3.el > c2.el && c3.fov > c2.fov && c4.el > 0 && c4.el < 0.05 && c4.fov > 1 && c4.fov < 1.5, `${f2(c1.fov)}, ${f2(c2.fov)}, ${f2(c4.fov)} degrees`);
        ok("the larger view raised no error, missed no file and asked nothing of the outside", quiet(rec), told(rec)); await ctx.close();
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const cannot = inBrowser(async (ok, open) => {
        const rows = []; for (const [what, server, init] of [["software drawing, not asked for", plain, []], ["no WebGL2 in the browser", soft, [NO_WEBGL2]], ["the model does not load", bare, []]]) {
            const { ctx, page: p, rec: r } = await open(server.origin, "/__lab.html", { init }), T = performance.now(); await p.evaluate(([w, h]) => { const f = document.createElement("iframe"); f.width = w; f.height = h; f.style.border = "0"; f.src = "/fly-real.html?embed=1"; document.body.append(f); }, [W, H]);
            const there = await until(p, () => { const f = document.querySelector("iframe").contentWindow; return f.location.pathname === "/fly-avatar.html" && f.__flyReady === true; }, null, 15000), ms = performance.now() - T;
            const got = await p.evaluate(() => { const f = document.querySelector("iframe").contentWindow, k = f.document.getElementById("fly"), x = k && k.getContext("2d"), g = x ? x.getImageData(0, 0, k.width, k.height).data : []; let n = 0; for (let i = 0; i < g.length; i += 4) if (!(g[i] === 5 && g[i + 1] === 7 && g[i + 2] === 13)) n++; return { where: f.location.pathname + f.location.search, painted: g.length ? n / (g.length / 4) : 0, frames: document.querySelectorAll("iframe").length }; });
            await ctx.close(); const own = (l) => l.filter((m) => !(server === bare && /404|fly\.bin/.test(m))); rows.push({ what, there, ms, ...got, wrong: [...own(r.errors), ...r.outside, ...own(r.missing)] });
        }
        ok("!! FC2 (a hard row): without the flag on a software renderer, and with WebGL2 taken away, the same frame shows today's fly, painted, within 10 s", rows.slice(0, 2).every((r) => r.there && r.ms <= 10000 && r.where === "/fly-avatar.html?embed=1" && r.painted >= 0.06 && r.painted <= 0.40 && r.frames === 1), rows.slice(0, 2).map((r) => `${r.what}: ${r.where} after ${(r.ms / 1000).toFixed(1)} s, ${pct(r.painted)} painted`).join("; "));
        ok("and so it does when the model cannot be loaded", rows[2].there && rows[2].ms <= 10000 && rows[2].where === "/fly-avatar.html?embed=1" && rows[2].painted >= 0.06, `${(rows[2].ms / 1000).toFixed(1)} s`); ok("none of the three raises an error", rows.every((r) => r.wrong.length === 0), rows.flatMap((r) => r.wrong).join(" | "));
        // the larger view does not leave the reader's page: it says why, and offers both flies
        const { ctx, page: p, rec } = await open(plain.origin, "/fly-real.html", { w: 420, h: 440 }); await readyIn(p, rec, READY, 20000); const note = () => p.evaluate(() => ({ hidden: document.getElementById("note").hidden, text: document.getElementById("noteText").textContent, buttons: [...document.querySelectorAll("#noteRow button")].map((e) => e.textContent), inert: document.getElementById("controls").inert, path: location.pathname, draws: window.__calls.draws })), n1 = await note();
        await press(p, "draw it anyway", "#noteRow"); const drew = await until(p, () => window.__flyRealReady === true, null, 60000), n2 = await note();
        ok("the larger view stays, says why it does not draw and offers the painted fly or drawing anyway; and drawing anyway draws", !n1.hidden && n1.text === WORDS.SLOW && n1.buttons.join() === "open the painted fly,draw it anyway" && n1.inert && n1.path === "/fly-real.html" && n1.draws === 0 && drew && n2.hidden && !n2.inert && n2.draws > 0 && quiet(rec), `${n1.buttons.join(", ")} ${told(rec)}`.trim()); await ctx.close();
        REPORT.table("FC2: today's fly stands in", ["why", "seconds", "painted percent"], rows.map((x) => [x.what, +(x.ms / 1000).toFixed(1), +(100 * x.painted).toFixed(1)]));
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const replays = inBrowser(async (ok, open) => {
        const { ctx, page: p, rec } = await open(soft.origin, "/fly-real.html", { w: 420, h: 440, init: [CALM] }), choose = (v) => p.evaluate((x) => { document.getElementById("episode").value = x; }, v); await readyIn(p, rec); await p.evaluate(() => { window.__restless = true; });
        const line = FA.timelineOf(await FA.recordEpisode("fleeAll", 3)), ticks = []; let plays = 0; await choose("fleeAll/3");
        // a tick counts when a picture of it was made after the page took up this very episode; a slow machine makes only a picture or two in one play, so it is played again until four ticks have been seen (or three plays showed none)
        while (ticks.length < 4 && plays < 12 && (plays < 3 || ticks.length)) {
            plays++; await press(p, "play"); let from = null; const T = performance.now();
            while (performance.now() - T < 9000) { const s = await p.evaluate(() => ({ ...window.__flyReal.stats, name: window.__flyReal.replay, now: document.getElementById("now").textContent })); if (s.name === "fleeAll/3") { from ??= s.pictures; if (s.pictures > from && s.source === "replay" && !ticks.some((x) => x.tick === s.tick)) ticks.push(s); } else if (from !== null) break; await sleep(20); }
        }
        ok("play acts out the chosen episode: every tick of fleeAll/3 that is seen has the state and the pace the recording gives, some of them fleeing", line.ticks === 21 && ticks.length >= 4 && ticks.every((s) => line.entries[s.tick] && line.entries[s.tick].state === s.state && line.entries[s.tick].gait === s.gait && s.name === "fleeAll/3") && ticks.some((s) => s.gait === 2) && ticks.some((s) => /in the replay of fleeAll, seed 3/.test(s.now)), `${ticks.length} of ${line.ticks} ticks seen${plays > 1 ? ` in ${plays} plays` : ""}: ${ticks.map((s) => `${s.tick}:${s.state}${s.gait === 1 ? "" : " x" + s.gait}`).join(" ")}`);
        const trained = await p.evaluate(() => [...document.querySelectorAll("#episode option")].find((o) => /trained/.test(o.textContent)).value);
        // the last wish counts: a second button is pressed before the episode of the first is there. Every name of an episode the page takes up is noted
        const wishes = await p.evaluate(async () => {
            const F = window.__flyReal, side = (t) => [...document.querySelectorAll("#side button")].find((b) => b.textContent === t), pick = document.getElementById("episode"), nap = (ms) => new Promise((r) => setTimeout(r, ms)); let name = F.replay, names = [];
            Object.defineProperty(F, "replay", { configurable: true, enumerable: true, get: () => name, set: (x) => { if (x) names.push(x); name = x; } });
            const after = async (...does) => { names = []; const n = F.stats.pictures, T = performance.now(); for (const f of does) f(); while (F.stats.pictures < n + 4 && performance.now() - T < 60000) await nap(20); return `${names.join(" and ") || "no episode"}, ${F.stats.source}`; };
            const says = (move) => () => window.dispatchEvent(new MessageEvent("message", { data: { type: "swek:move", move }, origin: location.origin })), play = (v) => () => { pick.value = v; side("play").click(); }, out = [await after(play("fleeAll/3"), () => document.querySelector('#states button[data-state="walk"]').click()), await after(play("fleeAll/3"), () => side("stop").click()), await after(play("fleeAll/3"), play("fleeAll/1")), await after(play("fleeAll/3"), says("error")), await after(says("idle"), play("fleeAll/3"), says("idle"))];
            side("stop").click(); Object.defineProperty(F, "replay", { configurable: true, enumerable: true, writable: true, value: name }); return out;
        });
        ok("the last wish counts, not the episode that comes later: a state that is pressed after play stays, stop stops, and of two plays the second is acted out", wishes[0] === "no episode, button" && wishes[1] === "no episode, idle" && /^fleeAll\/1, /.test(wishes[2]), wishes.slice(0, 3).join("; "));
        ok("and so does the host's word: an error ends an episode that is still on its way, 'idle' does not", /^no episode, (move|idle)$/.test(wishes[3]) && /^fleeAll\/3, /.test(wishes[4]), wishes.slice(3).join("; "));
        // what the fly is told to do is asked of the page's own drive at once, and then the picture of it is waited for
        const strange = await p.evaluate(async () => { const F = window.__flyReal, from = async (origin, ms) => { window.dispatchEvent(new MessageEvent("message", { data: { type: "swek:move", move: "error" }, origin })); const T = performance.now(), told = F.drive.stateAt(T).state; while (F.stats.state !== "takeoff" && performance.now() - T < ms) await new Promise((r) => setTimeout(r, 20)); return `told ${told}, seen ${F.stats.state}`; }; return [await from("https://elsewhere.example", 1200), await from(location.origin, 2600)]; });
        ok("a message from another origin is not listened to; the same message from this one is", !/takeoff/.test(strange[0]) && strange[1] === "told takeoff, seen takeoff", strange.join("; then "));
        // an idle fly's own episodes: its clock is put back by a minute, which says nothing before the page is 20 s old. First while the trained players' file is held back, for as long as it takes to see that no other is begun
        await p.evaluate(() => { window.__flyReal.send({ type: "swek:move", move: "idle" }); }); await until(p, () => performance.now() > 20100);
        const idle = () => p.evaluate(() => { const F = window.__flyReal; F.drive.stopReplay(performance.now() - 60000); F.stage.wake(); }), named = (f, arg) => until(p, f, arg, 30000);
        let go; const file = "**" + FA.TRAINED_FILE, back = new Promise((r) => { go = r; }); await p.route(file, async (r) => { await back; await r.continue(); }); const asked = p.waitForRequest(file, { timeout: 60000 });
        await choose(trained); await press(p, "play"); await asked;
        // the fly picks its own episode by the clock, which can be the chosen one, so it is counted how often one is begun and not only which one plays
        const more = await p.evaluate(async () => { const F = window.__flyReal, D = F.drive, stop = D.stopReplay, k = F.stats.pictures, T = performance.now(); let n = 0; stop(T - 60000); D.stopReplay = (t) => { n++; return stop(t); }; F.stage.wake(); while (F.stats.pictures < k + 4 && performance.now() - T < 60000) await new Promise((r) => setTimeout(r, 20)); D.stopReplay = stop; return n; }); go();
        const began2 = await named((x) => window.__flyReal.stats.source === "replay" && window.__flyReal.replay === x, trained); await press(p, "stop"); const ended = await until(p, () => window.__flyReal.stats.source !== "replay" && window.__flyReal.replay === "");
        ok("a trained player's episode plays too, however long its file takes: the fly begins none of its own meanwhile; and stop ends it", began2 && more === 0 && ended, `${trained}, ${more} begun while its file was on its way`);
        await choose("fleeAll/1"); await press(p, "play"); const played = await named(() => window.__flyReal.replay === "fleeAll/1") && await named(() => window.__flyReal.replay === ""); await idle(); const own = played && await named(() => window.__flyReal.replay !== "" && window.__flyReal.stats.source === "replay"); await press(p, "stop");
        ok("a fly that has been idle for long begins an episode of its own, also when one has been acted out before", own);
        ok("no error, nothing missing, nothing from outside", quiet(rec), told(rec)); await ctx.close();
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const host = inBrowser(async (ok, open) => {
        const { ctx, page: p, rec } = await open(soft.origin, "/__host.html", { w: 460, h: 260 }); await readyIn(p, rec, () => window.__hostReady === true, 30000);
        const mounted = await p.evaluate(async () => { await window.__sw.set("flyreal"); const f = document.querySelectorAll("#box iframe"); return { current: window.__sw.current, n: f.length, src: f[0] && f[0].getAttribute("src") }; }); ok("the switch mounts the real fly: one frame, at /fly-real.html?embed=1", mounted.current === "flyreal" && mounted.n === 1 && mounted.src === "/fly-real.html?embed=1", JSON.stringify(mounted)); if (!mounted.n) throw new Error("no frame was mounted, so nobody can be spoken to");
        await readyIn(p, rec, () => { const f = document.querySelector("#box iframe"); return !!(f && f.contentWindow && f.contentWindow.__flyRealReady === true); });
        const { arrival, send, picture } = await ear(p);
        await sleep(1000); const up = await send("swek:move", { move: "error" }, "takeoff", 20000), down = await arrival("rest", up.from, 40000), high = await p.evaluate(() => window.__spy.high);
        await sleep(1000); const on = await send("swek:talking", { on: true }, "sing", 20000); await sleep(1000); const off = await send("swek:talking", { on: false }, "rest", 20000), one = await picture();
        ok("FC5: an error from the host gives a takeoff within 0.6 s", within(up, 600, one), `${show(up)}; one picture takes ${Math.round(one)} ms here`); ok("FC5: it leaves the ground, and is at rest again when today's fly is: 2.8 s after the error, and one picture", high > 0.5 && down.ms >= 2700 && (down.ms <= 3800 || down.ms - up.held <= 2900 + 2 * one), `${f2(high)} mm up; at rest after ${Math.round(down.ms)} ms`);
        ok("FC5: talking gives a song within 0.6 s", within(on, 600, one), show(on)); ok("FC5: and rest within 1 s of the last word", within(off, 1000, one), show(off));
        ok("and the fly answers with its very next picture: none is begun between the host's word and the new state, but for one, once in the three, that was on its way already", [up, on, off].every((x) => x.begun === 0 || x.begun === 1) && [up, on, off].filter((x) => x.begun === 0).length >= 2, [up, on, off].map((x) => x.begun).join(", "));
        const away = await p.evaluate(async () => { await window.__sw.set("svg"); return [window.__sw.current, document.querySelectorAll("#box iframe").length]; }); ok("switching away takes the frame down", away.join() === "svg,0", away.join(", ")); ok("no error in the host or the frame, nothing missing, nothing from outside", quiet(rec), told(rec)); await ctx.close();
        const { ctx: c2, page: p2 } = await open(bare.origin, "/__host.html", { w: 460, h: 260 }); await until(p2, () => window.__hostReady === true, null, 30000); const stand = await p2.evaluate(async () => { await window.__sw.set("flyreal"); const f = document.querySelector("#box iframe"); return { current: window.__sw.current, src: f && f.getAttribute("src") }; }); ok("without the packed model the switch mounts today's fly under the same choice", stand.current === "flyreal" && stand.src === "/fly-avatar.html?embed=1", JSON.stringify(stand)); await c2.close();
        REPORT.table("FC5: from the host's event to the frame's state, ms", ["event", "state", "ms", "of them a picture that was being drawn", "first picture finished", "bound"], [["swek:move error", "takeoff", up, 600], ["swek:talking on", "sing", on, 600], ["swek:talking off", "rest", off, 1000]].map(([e, w, x, n]) => [e, w, Math.round(x.ms), Math.round(x.held), Math.round(x.seen), n]));
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const himPanel = inBrowser(async (ok, open, labPage) => {
        const { ctx, page, rec } = await open(soft.origin, "/fly-real.html?embed=1&fly=male", { init: [CALM] }), lab = await labPage(); await readyIn(page, rec); const files = [...rec.paths], asked = rec.urls; await atRest(page);   // the files so far; an idle fly would act out a replay later on, and that asks for more
        const info = await page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; }, f = window.__flyReal; return { ready: f.ready && window.__flyRealReady === true && document.body.dataset.fly === "ready", embed: f.embed, fly: f.fly, why: f.why, load: f.loadMs, first: f.firstMs, size: [f.stats.width, f.stats.height], scale: f.stage.rig.size, state: f.stats.state, label: document.getElementById("fly").getAttribute("aria-label"), shown: [...document.querySelectorAll("select,button,input,textarea,a,pre,summary,h1,h2,#side,#note")].filter(vis).map((e) => e.tagName + (e.id ? "#" + e.id : "")), text: document.body.innerText.trim() }; });
        ok("!! MC1 (a hard row): fly-real.html?embed=1&fly=male is ready at 420 x 230, drawn in software here, and the fly on it is him, at rest", info.ready === true && info.embed === true && info.fly === "male" && info.scale === MALE.SIZE && info.why === "" && info.state === "rest" && info.size.join() === `${W},${H}` && /, male\./.test(info.label), `the model was there after ${(info.load / 1000).toFixed(1)} s, the first picture finished after ${(info.first / 1000).toFixed(1)} s`);
        ok("!! MC1: no page error, no console error, nothing missing and nothing requested from outside", quiet(rec) && rec.urls >= 9, told(rec) || `${rec.urls} requests`); ok("!! MC1: none of its controls, words or notes are shown", info.shown.length === 0 && info.text === "", `${info.shown.join(" ")} ${info.text.slice(0, 80)}`.trim());
        const all = await maskOf(page, "rest", 0, true), body = await maskOf(page, "rest", 0, false), text = (m) => Buffer.from(m.mask).toString("base64"), whole = all.mask.reduce((a, v) => a + (v > 0), 0) / (W * H); ok("!! MC1: he covers 5 to 60 percent of the frame", whole >= 0.05 && whole <= 0.60, pct(whole));
        // the same test as for her, with his corners by this gate's sums; and with her corners at his size, where only the abdomen is another, it has to fail
        const where = []; for (const [state, t] of [["rest", 0], ["walk", 0.31], ["flight", 1.2], ["caught", 0.4]]) { const m = await maskOf(page, state, t, false), of = (who) => outline(m.mask, cornersOnScreen(state, t, VIEWS.panel, m.w, m.h, who), m.w, m.h, 1, 3); where.push({ state, his: of(HIM), hers: of({ ...HER, size: HIM.size }) }); }
        ok("!! MC2 (a hard row): the picture is of him: in four states every corner of his solid skin has a covered pixel next to it (but for bristles, claws and feelers, thinner than a pixel), and every covered pixel a corner within 3 pixels, by this gate's own sums and camera", where.every(({ his: r }) => r.inside > 90000 && r.lost === 0 && r.stray === 0 && r.covered > 2000), where.map(({ state, his: r }) => `${state} ${r.lost} of ${r.inside} lost, ${r.stray} of ${r.covered} stray`).join("; "));
        ok("!! MC2 (a hard row): with her corners in place of his the same test fails in each of the four", where.every(({ hers: r }) => r.lost > 0 || r.stray > 0), where.map(({ state, hers: r }) => `${state} ${r.lost} lost, ${r.stray} stray`).join("; "));
        await page.evaluate(() => document.getElementById("fly").click()); const opened = await page.evaluate(() => window.__calls.opened); ok("a click on him opens the larger view of him", opened.length === 1 && opened[0].join() === "/fly-real.html?fly=male,_blank,noopener", JSON.stringify(opened));
        // MC6
        const [live, still] = await page.evaluate((n) => { const S = window.__flyReal.stage, p = S.poser.poseOf("rest", 0); return [S.still(p, { samples: 0 }), S.still(p, { samples: n })]; }, SAMPLES), rows = [];
        for (const m of [all, body]) { const r = await lab.evaluate(LAB, { pictures: [live, still], mask: text(m), w: W, h: H }); rows.push({ over: m === all ? "all of him" : "his solid body", ratio: r.light[0] / r.light[1], diff: r.diff / r.n, live: r.light[0] / r.n, still: r.light[1] / r.n }); }
        ok(`MC6: at rest one live picture against the average of ${SAMPLES}: the mean brightness over him is within 5 percent and the mean difference at most 10 of 255, with his wings and without`, rows.every((r) => Math.abs(r.ratio - 1) <= 0.05 && r.diff <= 10 && r.diff > 0.2 && r.live > 20 && r.still > 20), rows.map((r) => `${r.over}: ${f3(r.ratio)} times as bright, ${f2(r.diff)} apart`).join("; "));
        // MC5: hers and his, the same questions
        const { ctx: ctx2, page: page2, rec: rec2 } = await open(soft.origin, "/fly-real.html?embed=1", { init: [CALM] }); await readyIn(page2, rec2); const files2 = [...rec2.paths], asked2 = rec2.urls; await atRest(page2);
        const cost = (p) => p.evaluate(() => { const S = window.__flyReal.stage, c = window.__calls, pose = S.poser.poseOf("rest", 0); S.look.bristles(true); return [0, 4].map((samples) => { const d = c.draws, t = c.tris; S.still(pose, { samples }); return [c.draws - d, c.tris - t]; }); }), hers = await cost(page2), his = await cost(page), more = his.map((x, i) => x[1] / hers[i][1] - 1), added = files.filter((x) => !files2.includes(x)), left = files2.filter((x) => !files.includes(x));
        ok("MC5: he costs what she costs: the same number of drawing orders for a live picture and for a finished one, and at most 0.5 percent more triangles", his.every((x, i) => x[0] === hers[i][0] && x[0] > 4 && more[i] >= 0 && more[i] <= 0.005), `${his[0][0]} and ${his[1][0]} orders against ${hers[0][0]} and ${hers[1][0]}; ${(100 * more[0]).toFixed(3)} and ${(100 * more[1]).toFixed(3)} percent more triangles`);
        ok("MC5: one more file is asked for, the module that makes him; and her page does not ask for it", added.join() === "/render/flyRealMale.mjs" && left.length === 0, `${added.join(" ")} ${left.join(" ")}; ${files.length} files in ${asked} requests against ${files2.length} in ${asked2}`.trim());
        // what the worker hands over is what node makes of the same files, for both
        const got = await page2.evaluate(async () => { const { loadParts } = await import("/ui/flyRealStage.mjs"), out = {}, name = async (o) => { const list = []; for (const k of Object.keys(o).sort()) if (ArrayBuffer.isView(o[k])) list.push(new TextEncoder().encode(k), new Uint8Array(o[k].buffer, o[k].byteOffset, o[k].byteLength)); const all = new Uint8Array(list.reduce((s, x) => s + x.length, 0)); let at = 0; for (const x of list) { all.set(x, at); at += x.length; } return [...new Uint8Array(await crypto.subtle.digest("SHA-256", all))].map((x) => x.toString(16).padStart(2, "0")).join(""); }; for (const fly of ["female", "male"]) { const p = await loadParts({ fly }); out[fly] = [await name(p.skin), await name(p.wings), await name(p.hair), await name({ noise: p.noise }), String(p.rig.size), JSON.stringify(p.rig.bodies), JSON.stringify([p.skin.lists, p.hair.lists, p.thinWhy])]; } return out; });
        const nameOf = (o) => { const h = crypto.createHash("sha256"); for (const k of Object.keys(o).sort()) if (ArrayBuffer.isView(o[k])) { h.update(k); h.update(new Uint8Array(o[k].buffer, o[k].byteOffset, o[k].byteLength)); } return h.digest("hex"); }, few = fs.readFileSync(path.join(ENG, "render/flyRealThin.bin")), thinned = (skin) => ({ ...skin, ...THIN.unpackLists(few.buffer.slice(few.byteOffset, few.byteOffset + few.length), skin) }), halved = (hair) => ({ ...hair, ...THIN.halfHairs(hair) }), skins = { female: thinned(M.buildSkin(json, fly)), male: thinned(M.buildSkin(HIM.made.json, HIM.fly, { surface: HIM.made.surface })) }, coats = { female: halved(M.growBristles(json, fly)), male: halved(M.growBristles(HIM.made.json, HIM.fly, { extra: HIM.made.extra })) }, ranges = (k) => JSON.stringify([skins[k].lists, coats[k].lists, ""]), want = { female: [skins.female, M.buildWings(json, fly), coats.female, { noise: M.noiseBlock() }].map(nameOf).concat("undefined", JSON.stringify(json.bodies), ranges("female")), male: [skins.male, M.buildWings(HIM.made.json, HIM.fly), coats.male, { noise: M.noiseBlock() }].map(nameOf).concat(String(MALE.SIZE), JSON.stringify(HIM.made.json.bodies), ranges("male")) };
        ok("what the page's worker hands over is, byte for byte, what node makes of the same files: her as she is, and him with his surfaces, his combs and his size; the thin lists of triangles are there for both", ["female", "male"].every((k) => got[k].join() === want[k].join()), ["female", "male"].flatMap((k) => ["skin", "wings", "bristles", "noise", "size", "skeleton", "thin lists"].filter((_, i) => got[k][i] !== want[k][i]).map((n) => `${k}: ${n}`)).join(", "));
        ok("neither page raised an error in any of this", quiet(rec) && quiet(rec2), `${told(rec)} ${told(rec2)}`.trim()); await ctx.close(); await ctx2.close();
        REPORT.table("MC5: what he costs beside her", ["what", "hers", "his"], [["drawing orders, a live picture", hers[0][0], his[0][0]], ["triangles, a live picture", hers[0][1], his[0][1]], ["drawing orders, 4 samples", hers[1][0], his[1][0]], ["triangles, 4 samples", hers[1][1], his[1][1]], ["files", files2.length, files.length], ["requests", asked2, asked]]);
        REPORT.table("MC6: his moving picture against the finished one", ["over", "brightness ratio", "mean difference of 255"], rows.map((r) => [r.over, +f3(r.ratio), +f2(r.diff)]));
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const choice = inBrowser(async (ok, open) => {
        const { ctx, page: p, rec } = await open(soft.origin, "/fly-real.html", { w: 420, h: 440 }); await readyIn(p, rec);
        const look = () => p.evaluate(() => { const F = window.__flyReal, S = F.stage, c = S.camera; S.look.bristles(true); return { fly: F.fly, size: S.rig.size, cam: JSON.stringify([c.az, c.el, c.fov, c.at, c.follow]), picture: S.still(S.poser.poseOf("rest", 0), { samples: 4 }), state: S.stats.state, t: S.stats.t, address: location.pathname + location.search, pressed: [...document.querySelectorAll('#flies [aria-pressed="true"]')].map((e) => e.textContent).join(), sheets: document.querySelectorAll("canvas").length, label: document.getElementById("fly").getAttribute("aria-label"), him: [...document.querySelectorAll("#about .him")].filter((e) => !e.hidden).map((e) => e.textContent), inert: document.getElementById("controls").inert, note: document.getElementById("note").hidden, w: S.stats.width, h: S.stats.height }; });
        // until that fly is there, or the page gives it up: then its note has a button, and the row that is red says what the note says
        const on = async (f) => { await until(p, (x) => window.__flyReal.fly === x || document.getElementById("noteRow").childElementCount > 0, f, 240000); return p.evaluate((x) => { const F = window.__flyReal; return { there: F.fly === x && window.__flyRealReady === true, words: document.getElementById("noteText").textContent, load: F.loadMs, first: F.firstMs }; }, f); };
        const words = await p.evaluate(() => [...document.querySelectorAll("#flies button")].map((e) => `${e.dataset.fly}:${e.textContent}:${e.getAttribute("aria-pressed")}`).join()); ok("the larger view shows her first and offers the two, by the names of ui/flyRealText.mjs", words === Object.entries(WORDS.FLY_WORDS).map(([f, w]) => `${f}:${w}:${f === "female"}`).join() && words.split(",").length === 2, words);
        await press(p, "side", "#views"); await p.evaluate(() => { const c = document.getElementById("fly"); for (const key of ["ArrowLeft", "ArrowUp", "+"]) c.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); }); await press(p, "walk", "#states"); await until(p, () => window.__flyReal.stats.state === "walk"); const one = await look();
        const stand = (cam) => p.evaluate((c) => { const [az, el, fov, at, follow] = JSON.parse(c); window.__flyReal.stage.setView({ az, el, fov, at, follow }); }, cam);   // the camera back to where it stood
        // she is turned once while he is on his way: that is one picture, and it is the only one she makes
        const wait = await p.evaluate(async (male) => {
            const F = window.__flyReal, el = (id) => document.getElementById(id), her = F.stage, sheet = el("fly"), was = F.fly, cam = (st) => JSON.stringify([st.camera.az, st.camera.el, st.camera.fov, st.camera.at, st.camera.follow]), start = cam(her), az = her.camera.az, nap = (ms) => new Promise((r) => setTimeout(r, ms)), here = () => F.fly === was && el("noteRow").childElementCount === 0, n = her.stats.pictures, T = performance.now();
            [...el("flies").children].find((b) => b.textContent === male).click(); const says = el("note").hidden ? "nothing" : el("noteText").textContent; await nap(300); const m = her.stats.pictures; sheet.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true })); const turned = her.camera.az - az;
            while (here() && her.stats.pictures === m && performance.now() - T < 60000) await nap(5); const seen = here() ? her.stats.pictures - m : 0, shown = here() && sheet.isConnected && getComputedStyle(sheet).visibility !== "hidden"; while (here() && performance.now() - T < 240000) await nap(20);
            return { says, turned, seen, shown, drew: her.stats.pictures - n, after: el("note").hidden ? "nothing" : el("noteText").textContent, start, hers: cam(her), his: cam(F.stage) };
        }, WORDS.FLY_WORDS.male), there = await on("male"); await stand(one.cam); const two = await look();
        ok("MC3: the choice changes the fly: he stands there, at his size, in another picture, on one canvas of the same size, and his button is pressed", there.there && two.fly === "male" && two.size === MALE.SIZE && one.fly === "female" && one.size === 1 && two.picture !== one.picture && two.sheets === 1 && two.w === one.w && two.h === one.h && two.pressed === "male" && two.inert === false && two.note, there.there ? `${two.fly}, ${two.size}, ${two.pressed}, ${two.sheets} canvas; his model was there ${(there.load / 1000).toFixed(1)} s after the choice, he after ${(there.first / 1000).toFixed(1)} s` : `${two.fly}, ${two.size}, ${two.pressed}; the page says: ${there.words || "nothing"}`);
        ok("MC3: the camera stays where it was, and the fly goes on with what it was doing", wait.start === one.cam && wait.his === wait.hers && one.state === "walk" && two.state === "walk" && two.t > one.t, `${two.state}, ${f2(one.t)} s and then ${f2(two.t)} s into it`);
        ok("MC3: the address says so, and so do the picture's name and the words about him", one.address === "/fly-real.html?soft=1" && two.address === "/fly-real.html?soft=1&fly=male" && /, female$/.test(one.label) && /, male$/.test(two.label) && one.him.length === 0 && two.him.join() === WORDS.ABOUT_HIM.join(), two.address);
        ok("until he is there she stays on the screen, without a card standing still, and the page says what it is waiting for; the keys turn her meanwhile", wait.says === `Loading the ${WORDS.FLY_WORDS.male}` && wait.after === "nothing" && wait.shown && Math.abs(wait.turned - 0.12) < 1e-9 && wait.seen === 1 && wait.drew >= 1 && wait.drew <= 2, `"${wait.says}", then ${wait.after}; turned ${f2(wait.turned)}, ${wait.drew} picture${wait.drew === 1 ? "" : "s"} of her`);
        await p.mouse.move(100, 200); await p.mouse.down(); await p.mouse.move(130, 200, { steps: 2 }); await p.mouse.up(); const turned = await p.evaluate(() => window.__flyReal.stage.camera.az); await stand(one.cam); ok("the hand turns him too", Math.abs(turned - (JSON.parse(one.cam)[0] - 30 * 0.0075)) < 1e-6, f3(turned));
        await press(p, "female", "#flies"); const back = await on("female"), three = await look(); ok("MC3: and back again her resting picture is the one from before, to the last byte", back.there && three.fly === "female" && three.picture === one.picture && three.cam === one.cam && three.address === one.address && three.him.length === 0 && three.sheets === 1 && three.pressed === "female", `${three.picture === one.picture ? "the same" : "another"} picture of ${three.picture.length} characters`);
        await p.evaluate(() => { const b = document.querySelectorAll("#flies button"); b[1].click(); b[0].click(); }); await sleep(3000); const four = await look(), goes = (q) => q.evaluate(() => window.__flyReal.stats.pictures).then((n) => until(q, (m) => window.__flyReal.stats.pictures > m + 2, n)), on4 = await goes(p); ok("chosen and taken back at once, she just stays and walks on: one canvas, the same picture, no note", four.fly === "female" && four.sheets === 1 && four.picture === one.picture && four.address === one.address && four.note && on4, `${four.fly}, ${four.sheets} canvas, ${on4 ? "walking" : "standing still"}`);
        const still = await p.evaluate(async () => {
            const S = window.__flyReal.stage, sheet = document.getElementById("fly"), n = () => S.stats.pictures, nap = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f) => { const T = performance.now(); while (!f() && performance.now() - T < 60000) await nap(5); }, { width, height } = S.stats;
            S.rest(true); let a = n(); await nap(400); while (n() !== a) { a = n(); await nap(400); } S.resize(300, 200, 1); await until(() => n() > a); const b = n(), size = [sheet.width, sheet.height]; await nap(600); const c = n(); S.resize(width, height, 1); await until(() => n() > c); await nap(600); const d = n(); S.rest(false); await until(() => n() > d + 2); return { once: b - a, more: c - b, back: d - c, size, on: n() > d + 2 };
        }); ok("a fly that stands still is drawn once more when its canvas gets another size, and walks on when it is let go", still.once === 1 && still.more === 0 && still.back === 1 && still.size.join() === "300,200" && still.on, JSON.stringify(still));
        ok("no error, nothing missing, nothing from outside", quiet(rec), told(rec)); await ctx.close();
        const { ctx: c2, page: p2, rec: r2 } = await open(alone.origin, "/fly-real.html", { w: 420, h: 440, init: [LONG, CALM] }); await readyIn(p2, r2); await press(p2, "male", "#flies"); const noted = await until(p2, () => document.getElementById("noteRow").childElementCount > 0), bad = await p2.evaluate(() => ({ fly: window.__flyReal.fly, text: document.getElementById("noteText").textContent, address: location.search, pressed: [...document.querySelectorAll('#flies [aria-pressed="true"]')].map((e) => e.textContent).join(), sheets: document.querySelectorAll("canvas").length })); await press(p2, "close", "#noteRow"); const shut = await p2.evaluate(() => document.getElementById("note").hidden), long = await p2.evaluate(() => window.__long.join()); await press(p2, "walk", "#states"); const on2 = await goes(p2);
        ok("when his module cannot be had the page says so, she stays and still does what she is told, and the address and the buttons are hers again", on2 && noted && bad.fly === "female" && /^The male could not be loaded/.test(bad.text) && bad.address === "?soft=1" && bad.pressed === "female" && bad.sheets === 1 && shut, bad.text.slice(0, 120)); ok("the first fly has 30 s to load; the second has four times that, because one is on the screen", long === "30000,120000", long); await c2.close();
    });

    // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    const himHost = inBrowser(async (ok, open) => {
        const { ctx, page: p, rec } = await open(soft.origin, "/__host.html", { w: 460, h: 260 }), mount = (page) => page.evaluate(async () => { await window.__sw.set("flyrealmale"); const f = document.querySelectorAll("#box iframe"); return { current: window.__sw.current, n: f.length, src: f[0] && f[0].getAttribute("src") }; }); await readyIn(p, rec, () => window.__hostReady === true, 30000);
        const mounted = await mount(p); ok("MC4: the switch mounts him: one frame, at /fly-real.html?embed=1&fly=male", mounted.current === "flyrealmale" && mounted.n === 1 && mounted.src === "/fly-real.html?embed=1&fly=male", JSON.stringify(mounted)); if (!mounted.n) throw new Error("no frame was mounted, so nobody can be spoken to");
        await readyIn(p, rec, () => { const f = document.querySelector("#box iframe"); return !!(f && f.contentWindow && f.contentWindow.__flyRealReady === true && f.contentWindow.__flyReal.fly === "male"); }); const { arrival, send, picture } = await ear(p);
        await sleep(1000); const up = await send("swek:move", { move: "error" }, "takeoff", 20000); await arrival("rest", up.from, 40000); await sleep(1000); const song = await send("swek:talking", { on: true }, "sing", 20000); await send("swek:talking", { on: false }, "rest", 20000); const one = await picture();
        ok("MC4: an error from the host gives a takeoff within 0.6 s, and talking his song", within(up, 600, one) && within(song, 600, one), `${show(up)}; ${show(song)}; one picture takes ${Math.round(one)} ms here`); ok("no error in the host or his frame, nothing missing, nothing from outside", quiet(rec), told(rec)); await ctx.close();
        const stand = []; for (const [what, server] of [["without the model", bare], ["without a graphics card", plain]]) { const { ctx: c, page: q } = await open(server.origin, "/__host.html", { w: 460, h: 260 }); await until(q, () => window.__hostReady === true, null, 30000); const m = await mount(q), there = await until(q, () => { const f = document.querySelector("#box iframe"); return !!f && f.contentWindow.location.pathname === "/fly-avatar.html" && f.contentWindow.__flyReady === true; }, null, 20000); stand.push({ what, current: m.current, n: m.n, there }); await c.close(); }
        ok("MC4: without the packed model, and without a graphics card, the same choice shows today's painted fly", stand.every((x) => x.there && x.current === "flyrealmale" && x.n === 1), stand.map((x) => `${x.what}: ${x.there ? "the painted fly" : "not there"}`).join("; "));
        REPORT.table("MC4: from the host's event to his state, ms", ["event", "state", "ms", "first picture finished", "bound"], [["swek:move error", "takeoff", up, 600], ["swek:talking on", "sing", song, 600]].map(([e, w, x, n]) => [e, w, Math.round(x.ms), Math.round(x.seen), n]));
    });

    try {
        // two browsers side by side; the two parts at the end measure how soon the page answers, and run alone
        const lane = async (...parts) => { for (const [name, f] of parts) await part(name, f); };
        await Promise.all([
            lane(["1. THE PANEL (FC1), AND THE MOVING PICTURE AGAINST THE FINISHED ONE (FC3)", panel], ["2. WHERE IT CANNOT DRAW (FC2)", cannot], ["3. THE LARGER VIEW: IT STOPS (FC4), AND WHAT ITS CONTROLS DO", larger], ["6a. HIM IN THE PANEL (MC1, MC2, MC5, MC6)", himPanel]),
            lane(["6b. THE CHOICE ON THE LARGER VIEW (MC3)", choice], ["4. THE REPLAYS, WHO IS LISTENED TO, AND THAT THE LAST WISH COUNTS", replays]),
        ]);
        await part("5. THE HOST MOVES IT, THROUGH THE REAL SWITCH (FC5)", host); await part("6c. THE HOST MOVES HIM (MC4)", himHost);
    } finally { for (const s of [plain, soft, bare, alone]) s.srv.close(); }
}

const secs = (performance.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
exitCleanly(fails ? 1 : 0);
