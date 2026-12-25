#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarRun-selfcheck.mjs -- Round Q: the fly avatar page in headless Chromium (QB5, QC2 to QC5, QD4, and the switch mounting it)
//
// REGISTERED in docs/fly-avatar.md (commit 347077754) before any of this existed. The pure half (the body, the painter, the drive, the replay rule, the pins) is held by tools/ship/flyAvatar-selfcheck.mjs. This gate serves the
// engine's own files over http and drives fly-avatar.html in headless Chromium (nothing here needs a GPU: the painter is software and the page draws with a 2D canvas), and reads
//   QB5   the page paints the same nine hashes as the pure gate pins: the nine states at t = 0.5 s from the default camera, once by the modules imported into the page and once through the page's own canvas (its putImageData, read back);
//   QC2   (a hard row) /fly-avatar.html?embed=1 sets its ready flag, raises no page error, requests nothing from outside this origin, shows none of its own controls, and its canvas holds a picture covering 6 to 40 percent;
//   QC3   the REAL relay: ui/avatarSwitch.js mounted over a host page, `fly` chosen, `swek:move` error and `swek:talking` on dispatched on the host window: takeoff within 300 ms, sing within 300 ms, rest within 4 s of the move's
//         end and within 1 s of talking off;
//   QC4   the fly at rest in embed mode for 5 s: the time spent painting is at most 10 percent of the wall time;
//   QC5   the page opened by itself shows its controls and prints the mapping, the replay rule and what it is not, from ui/flyAvatarText.mjs and the modules (the text on the page equals the modules' text, character for character);
//   QD4   the page replays an episode: 10 sampled ticks of freeze/1 show the state (and gait) the module's timeline gives; pressing play on fleeAll/3 shows 15 or more of its 21 ticks, flee ticks at gait 2; stop ends a replay;
//   QC5+  the camera picker: each of the three cameras gives the picture the modules make.
// QC1 (the entry in the switch) and the files this round may edit are read by the pure gate. QB6 and QD5 are a person's words. QC2 and QC3 also print the numbers they read.
//
// SABOTAGES, one replacement in one file, BOTH gates run, the file restored with its md5 IDENTICAL after each (22 in all; logged here after they were run). The first list ran 20 against the first version of this gate and the
// pure gate: 17 went red by name, THREE went 0 red on the row they were aimed at, and each is fixed with a row below.
//   R1  the drive maps error to flight: pure 2 red (the move table, the error move), run 1 red (the text on the page)
//   R2  the drive ignores talking: pure 5 red, run 3 red (QC3 sing never, QD4)
//   R3  the page drops the relayed payload: pure 0 (page code), run 4 red (QC3 error, talking on, off)
//   R4  embed does not hide the controls: pure 1 red (QH5), run 1 red (QC2 names DIV#side, SELECT#stateSel, ...)
//   R5  the page paints a blank canvas: pure 0, run 2 red (QC2 coverage 100 percent, QB5 nine equal hashes)
//   R6  the painter skips the wings: pure 11 red, run 2 red (QB5)
//   R7  a state's joints are the next state's (feed shows freeze): pure 11 red, run 4 red
//   R8  the replay maps a mover-and-not-home frame to walk: pure 5 red (QD1, QD2 twice), run 0 (the page and the module agree, both mutated: only the pure gate's independent table sees it)
//   R9  the replay does not advance: pure 4 red, run 2 red (QD4)
//   R10 the mode is misspelt in the switch: pure 3 red (QC1), run 2 red (the real switch mounts nothing; the gate then times out and says so)
//   R11 the switch drops the embed flag from the src: pure 1 red, run 1 red
//   R12 the page requests an outside host: pure 1 red (QH5), run 7 red (QC2 outside request, a console error)
//   R13 the idle fly paints every frame: pure 0, run red (QC4 24.29 percent against 10)
//   R14 the page never updates its reported state: pure 0, run 6 red (QC3)
//   R15 talking never ends: pure 5 red, run 3 red
//   R16 an error holds for 9 s: pure 1 red (the holds), run 2 red (QC3 rest within 4 s)
//   *** THREE WENT 0 RED ON THEIR OWN ROW FIRST ***
//   R17 the page reports the pace of a replay as 1: 0 red both (QD4 sampled freeze/1, which has no flee tick, so a pace of 1 was right every time). FIXED: QD4 now presses play on fleeAll/3 (21 ticks, 11 of them a flee at twice the pace)
//       and compares every tick it sees, state and pace, with the timeline: re-run 1 red.
//   R18 the page ignores the camera picker: 0 red on its row (the old row compared two hashes taken at different times, so any animation made them differ; the sabotage went red only through an unrelated race, see below).
//       FIXED: the page exposes t and cam, and the gate compares its picture for each of the three cameras with the one the modules make (poseAt at the page's t, fitCam, paintFly at its size), byte for byte: re-run 1 red.
//   R19 the state picker does not hold the state: run 1 red (QC5 names rest and rest)
//   R20 the page's replay button does nothing: 0 red (QD4 started the replay through window.__fly.replayNow, never the button). FIXED: the new QD4 rows press play and stop: re-run 2 red.
//   R21 the page's stop button does nothing: (added) run 2 red.   R22 a frame a hair before the replay's start drops the replay (the clamp of the tick removed): pure 1 red, by name (the row catches the throw), run 0.
//   *** AND THE LIST FOUND A REAL BUG IN THE DRIVE, THROUGH FOUR SABOTAGES THAT SHOULD NOT HAVE TOUCHED IT. *** R2, R7, R13 and R18 each also showed `QD4: 0 ticks sampled`, which no sabotage had aimed at. It was a race: a
//   requestAnimationFrame timestamp is the frame's START, so it can be a hair behind the performance.now() the replay was started at; the drive read a negative tick and DROPPED THE WHOLE REPLAY, and the fly went back to rest. The first
//   clean run of this gate had passed by luck of timing. Fixed in ui/flyAvatarDrive.mjs (a frame before the start shows the first tick), with a pure-gate row (R22 above) and window.__fly.replayNow now releasing a held picker state as the play
//   button does. After it: this gate green three times running (32 checks, 24.7 s), and the four sabotages no longer show the stray red.
//
// Run: node tools/ship/flyAvatarRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";
import * as FA from "../../render/flyActivity.mjs";
import * as FT from "../../ui/flyAvatarText.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyAvatarRun-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const sec = (s) => console.log(`\n${s}`);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const PIN = { rest: "835881f9", groom: "02b0d137", walk: "4c3b729d", feed: "60b4ac47", freeze: "ad179976", sing: "6d10a33d", takeoff: "fdf1f2ba", flight: "6943507c", caught: "38bdaf81" };

// the host document the gate serves: the real ui/avatarSwitch.js mounted over a box, with a stand-in SVG surface (the SVG robot is not what is under test)
const HOST = `<!doctype html><html><head><meta charset="utf-8"><title>host</title></head><body style="margin:0;background:#05070d"><div id="box" style="width:180px;height:220px;position:relative"></div>
<script type="module">
import { mountAvatarSwitch } from "/ui/avatarSwitch.js";
const makeSvg = () => ({ el: document.createElement("span") });
const sw = mountAvatarSwitch({ host: document.getElementById("box"), makeSvg, width: 180, height: 220, store: { getItem() { return null; }, setItem() {} } });
window.__sw = sw; window.__hostReady = true;
</script></body></html>`;

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/__host.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end(HOST); }
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// every page of the run: its errors and every URL it asked for
function watch(page, origin, out) {
    page.on("pageerror", (e) => out.errors.push(String(e.message).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) out.errors.push(m.text().slice(0, 300)); });
    page.on("request", (r) => { const u = r.url(); if (!u.startsWith(origin) && !/^(data|blob|about):/.test(u)) out.outside.push(u.slice(0, 160)); out.urls.push(u); });
}

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the page half is NOT READ: " + skip);
else {
    const srv = await serve(), origin = `http://${SECURE_HOST}:${srv.address().port}`, b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    try {
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("1. QC2 (a hard row) AND QB5: THE EMBEDDED PAGE");
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await sleep(400);
            const info = await page.evaluate(() => {
                const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; };
                const controls = [...document.querySelectorAll("select,button,input,textarea,a,pre,#side")].filter(vis).map((e) => e.tagName + (e.id ? "#" + e.id : ""));
                const c = document.getElementById("fly"), g = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let cov = 0;
                for (let i = 0; i < g.length; i += 4) if (!(g[i] === 5 && g[i + 1] === 7 && g[i + 2] === 13)) cov++;
                return { ready: window.__fly.ready, flag: window.__flyReady, controls, cw: c.width, ch: c.height, cov, frac: cov / (c.width * c.height), pageCov: window.__fly.covered, embed: window.__fly.embed, body: document.body.className, state: window.__fly.state, bodyText: document.body.innerText.length };
            });
            ok("!! QC2 (a hard row): /fly-avatar.html?embed=1 sets its ready flag (window.__flyReady and __fly.ready) and says it is in embed mode", info.ready === true && info.flag === true && info.embed === true && /embed/.test(info.body), `${info.state}`);
            ok("!! QC2: no page error and no console error", rec.errors.length === 0, rec.errors.join(" | "));
            ok("!! QC2: it requests nothing from outside this origin (every request is to the gate's own server, a data: or a blob: URL)", rec.outside.length === 0 && rec.urls.length >= 5, `${rec.urls.length} requests, ${rec.outside.length} outside`);
            ok("!! QC2: it shows none of its own controls (no select, button, input, link, text block or side panel is visible in the 143 x 210 frame)", info.controls.length === 0 && info.bodyText < 40, info.controls.join(", "));
            ok("!! QC2: its canvas holds a picture: pixels that are not the frame's background cover between 6 and 40 percent of it, counted from the canvas's own bytes (and the page's own count agrees)", info.frac >= 0.06 && info.frac <= 0.40 && Math.abs(info.pageCov - info.frac) < 0.01, `${(100 * info.frac).toFixed(1)}% of ${info.cw} x ${info.ch}`);
            ok("the first state the fly shows is rest, and the picture is a square at least 96 px wide (the paint size follows the frame)", info.state === "rest" && info.cw === info.ch && info.cw >= 96 && info.cw <= 192, `${info.cw}`);
            REPORT.table("QC2: the embedded page", ["what", "value"], [["requests", rec.urls.length], ["outside this origin", rec.outside.length], ["visible controls", info.controls.length], ["covered percent", Math.round(1000 * info.frac) / 10], ["canvas", `${info.cw} x ${info.ch}`]]);
            // QB5: the nine hashes
            const viaPage = await page.evaluate(async (states) => { const out = {}; for (const s of states) out[s] = window.__fly.paintState(s, 0.5); return out; }, [...FB.STATES]);
            const viaModules = await page.evaluate(async (states) => { const B = await import("/render/flyBody.mjs"), P = await import("/render/flyPaint.mjs"); const out = {}; for (const s of states) out[s] = P.paintFly(B.poseAt(s, 0.5), P.DEFAULT_CAM, 160, 160).hash; return out; }, [...FB.STATES]);
            const node = Object.fromEntries(FB.STATES.map((s) => [s, FP.paintFly(FB.poseAt(s, 0.5), FP.DEFAULT_CAM, 160, 160).hash]));
            ok("QB5: the modules imported into the page paint the nine states at t = 0.5 s from the default camera at 160 x 160 and get the nine hashes the pure gate pins", FB.STATES.every((s) => viaModules[s] === PIN[s] && node[s] === PIN[s]), FB.STATES.filter((s) => viaModules[s] !== PIN[s]).map((s) => `${s} ${viaModules[s]}`).join(", "));
            ok("QB5: and through the page's own canvas (its putImageData, read back with getImageData) the same nine hashes", FB.STATES.every((s) => viaPage[s].hash === PIN[s] && viaPage[s].made === PIN[s]), FB.STATES.filter((s) => viaPage[s].hash !== PIN[s]).map((s) => `${s} ${viaPage[s].hash}`).join(", "));
            await ctx.close();
        }
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("2. QC4: THE COST OF A FLY AT REST");
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            const a = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, s: window.__fly.state }));
            await sleep(5000);
            const z = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, s: window.__fly.state, src: window.__fly.source }));
            const share = (z.p - a.p) / (z.w - a.w), frames = z.f - a.f;
            ok("QC4: with the fly at rest in embed mode for 5 s, the time the page spent painting is at most 10 percent of the wall time", share <= 0.10 && frames >= 5 && frames <= 30, `${(100 * share).toFixed(2)}% (${frames} frames in ${((z.w - a.w) / 1000).toFixed(1)} s, ${(z.p - a.p).toFixed(0)} ms painting)`);
            ok("QC4: it was at rest throughout (the first groom is 6 s into idleness, after the window) and raised no error", a.s === "rest" && z.s === "rest" && z.src === "idle" && rec.errors.length === 0, rec.errors.join(" | "));
            REPORT.table("QC4: idle cost over 5 s", ["window", "frames", "painting ms", "wall ms", "share percent"], [["5 s at rest", frames, Math.round(10 * (z.p - a.p)) / 10, Math.round(z.w - a.w), Math.round(10000 * share) / 100]]);
            await ctx.close();
        }
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("3. QC3: THE REAL RELAY (ui/avatarSwitch.js mounted over a host page, `fly` chosen, the host's own window events dispatched)");
        {
            const ctx = await b.newContext({ viewport: { width: 260, height: 260 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/__host.html`);
            await page.waitForFunction(() => window.__hostReady === true, null, { timeout: 30000 });
            const mounted = await page.evaluate(async () => {
                await window.__sw.set("fly");
                const f = document.querySelector("#box iframe");
                return { current: window.__sw.current, src: f ? f.getAttribute("src") : null, iframes: document.querySelectorAll("#box iframe").length };
            });
            ok("the real switch mounts the fly: `fly` is the current mode, ONE iframe is mounted, and its src is /fly-avatar.html?embed=1", mounted.current === "fly" && mounted.iframes === 1 && /\/fly-avatar\.html\?embed=1$/.test(mounted.src || ""), JSON.stringify(mounted));
            await page.waitForFunction(() => { const f = document.querySelector("#box iframe"); return f && f.contentWindow && f.contentWindow.__fly && f.contentWindow.__fly.ready === true; }, null, { timeout: 30000 });
            // polls the frame's own state every 4 ms and says when it first reads `want` (or `null` at the limit); the dispatch is the host window's, as ui/swekRobot.js's is
            const timeTo = (event, want, limit) => page.evaluate(async ({ event, want, limit }) => {
                const fr = () => document.querySelector("#box iframe").contentWindow.__fly, t0 = performance.now();
                if (event) window.dispatchEvent(new CustomEvent(event.name, { detail: event.detail }));
                while (performance.now() - t0 < limit) { if (fr().state === want) return performance.now() - t0; await new Promise((r) => setTimeout(r, 4)); }
                return null;
            }, { event, want, limit });
            const dT = await timeTo({ name: "swek:move", detail: { move: "error" } }, "takeoff", 3000);
            ok("QC3: the page's state is takeoff within 300 ms of a swek:move error on the host window", dT !== null && dT <= 300, `${dT === null ? "never" : dT.toFixed(0) + " ms"}`);
            const dEnd = await timeTo(null, "rest", 9000), dRestEnd = dEnd === null ? null : dEnd - 0;
            // dEnd is measured from this call; the move began slightly before, so the end of the move is at 2,800 ms after the dispatch
            ok("QC3: and is rest again within 4 s of the move's end (the error's hold is 2.8 s; rest by 6.8 s after the dispatch)", dEnd !== null && dEnd + dT <= 2800 + 4000, `${dEnd === null ? "never" : (dEnd + dT).toFixed(0) + " ms after the dispatch"}`);
            const dS = await timeTo({ name: "swek:talking", detail: { on: true } }, "sing", 3000);
            ok("QC3: the page's state is sing within 300 ms of a swek:talking on", dS !== null && dS <= 300, `${dS === null ? "never" : dS.toFixed(0) + " ms"}`);
            const dR = await timeTo({ name: "swek:talking", detail: { on: false } }, "rest", 3000);
            ok("QC3: and is rest within 1 s of talking off", dR !== null && dR <= 1000, `${dR === null ? "never" : dR.toFixed(0) + " ms"}`);
            const moves = await page.evaluate(async () => {
                const out = [], fr = () => document.querySelector("#box iframe").contentWindow.__fly;
                for (const [mv, st] of [["nod", "feed"], ["wave", "groom"], ["cheer", "flight"], ["spin", "walk"], ["dance", "sing"]]) {
                    window.dispatchEvent(new CustomEvent("swek:move", { detail: { move: mv } })); await new Promise((r) => setTimeout(r, 400));
                    out.push([mv, st, fr().state, fr().source]);
                    window.dispatchEvent(new CustomEvent("swek:move", { detail: { move: "idle" } })); await new Promise((r) => setTimeout(r, 350));
                }
                return out;
            });
            ok("QC3: each of the other five moves reaches its state through the relay (nod feed, wave groom, cheer flight, spin walk, dance sing; source move), and idle takes it back to rest", moves.every(([, want, got, src]) => want === got && src === "move"), moves.map(([m, w, g]) => `${m}:${g}`).join(" "));
            const unknown = await page.evaluate(async () => { const f = document.querySelector("#box iframe").contentWindow; f.postMessage({ type: "swek:move", move: "backflip" }, location.origin); f.postMessage({ type: "other" }, location.origin); await new Promise((r) => setTimeout(r, 400)); return f.__fly.state; });
            ok("a relayed message the drive does not know leaves the fly at rest", unknown === "rest", unknown);
            const switched = await page.evaluate(async () => { await window.__sw.set("svg"); return { current: window.__sw.current, iframes: document.querySelectorAll("#box iframe").length }; });
            ok("switching away tears the fly's iframe down (it is removed, not hidden: no second painter running behind the panel)", switched.current === "svg" && switched.iframes === 0, JSON.stringify(switched));
            ok("no page error in the host page, and nothing was requested from outside this origin", rec.errors.length === 0 && rec.outside.length === 0, rec.errors.concat(rec.outside).join(" | "));
            REPORT.table("QC3: the real relay, milliseconds from the host's event to the frame's state", ["event", "state", "ms", "bound"], [["swek:move error", "takeoff", dT === null ? "never" : Math.round(dT), 300], ["swek:talking on", "sing", dS === null ? "never" : Math.round(dS), 300], ["swek:talking off", "rest", dR === null ? "never" : Math.round(dR), 1000]]);
            await ctx.close();
        }
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("4. QC5 AND QD4: THE PAGE BY ITSELF, AND A REPLAY");
        {
            const ctx = await b.newContext({ viewport: { width: 1100, height: 700 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            const info = await page.evaluate(() => {
                const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; };
                const ids = ["stateSel", "release", "gait", "camSel", "epSel", "play", "stop", "mapping", "replay", "not", "status"];
                return { shown: Object.fromEntries(ids.map((i) => [i, vis(document.getElementById(i))])), mapping: document.getElementById("mapping").textContent, replay: document.getElementById("replay").textContent, not: document.getElementById("not").textContent,
                    states: [...document.getElementById("stateSel").options].map((o) => o.value), eps: [...document.getElementById("epSel").options].map((o) => o.value), embed: window.__fly.embed };
            });
            ok("QC5: opened by itself (no embed) the page shows its controls: a state picker, a camera picker, a gait slider, the replay picker with play and stop, the status line, and the three text blocks", Object.values(info.shown).every(Boolean) && info.embed === false, Object.entries(info.shown).filter(([, v]) => !v).map(([k]) => k).join(", "));
            ok("QC5: the picker offers the nine states and the replay picker the twelve hand-written episodes and then Round R's trained ones (six registered and two added after looking), as the modules list them", info.states.join() === FB.STATES.join() && info.eps.join() === [...FA.EPISODES, ...FA.TRAINED_PICKER].map((e) => `${e.kind}/${e.seed}`).join());
            ok("QC5: the mapping text on the page IS the modules' text (character for character): the move table with its holds, the takeoff table, the idle ornament", info.mapping === FT.mappingLines().join("\n") && /swek:move error\s+-> takeoff, held 2800 ms/.test(info.mapping) && /airborne by 0\.7 s/.test(info.mapping), info.mapping.split("\n")[1]);
            ok("QC5: the replay rule on the page is flyActivity's RULE_LINES, and what the fly is NOT is the module's NOT_LINES, character for character", info.replay === FT.replayLines().join("\n") && FA.RULE_LINES.every((l) => info.replay.includes(l)) && info.not === FT.NOT_LINES.join("\n") && /not the fly's brain/.test(info.not) && /REPLAYS/.test(info.not));
            const picked = await page.evaluate(async () => { const s = document.getElementById("stateSel"); s.value = "walk"; s.dispatchEvent(new Event("change")); await new Promise((r) => setTimeout(r, 400)); const a = { state: window.__fly.state, source: window.__fly.source, hash: window.__fly.hash }; s.value = "caught"; s.dispatchEvent(new Event("change")); await new Promise((r) => setTimeout(r, 400)); return { a, b: { state: window.__fly.state, hash: window.__fly.hash } }; });
            ok("QC5: the state picker holds the fly in the state chosen (walk, then caught), and the two pictures differ", picked.a.state === "walk" && picked.a.source === "picker" && picked.b.state === "caught" && picked.a.hash !== picked.b.hash, `${picked.a.state} ${picked.a.hash} / ${picked.b.state} ${picked.b.hash}`);
            const box = await page.locator("#fly").boundingBox();
            const h0 = await page.evaluate(() => window.__fly.hash);
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2 + 30, { steps: 6 }); await page.mouse.up(); await sleep(300);
            const h1 = await page.evaluate(() => window.__fly.hash);
            await page.selectOption("#camSel", "top"); await sleep(300);
            const h2 = await page.evaluate(() => window.__fly.hash);
            ok("QC5: dragging the picture turns the camera (the hash changes) and the camera picker changes it again", h0 !== h1 && h1 !== h2, `${h0} ${h1} ${h2}`);
            await page.click("#release"); await page.selectOption("#camSel", "default");
            // the camera picker, read against the modules' own pipeline: for each camera the page's picture is the picture paintFly makes from fitCam(pose, that camera) at the page's own time and size
            await page.selectOption("#stateSel", "feed");
            const camRows = [];
            for (const [name, camObj] of [["default", FP.DEFAULT_CAM], ["top", FP.TOP_CAM], ["side", FP.SIDE_CAM]]) {
                await page.selectOption("#camSel", name); await sleep(320);
                const snap = await page.evaluate(() => ({ hash: window.__fly.hash, t: window.__fly.t, size: window.__fly.size, state: window.__fly.state, gait: window.__fly.gait, cam: window.__fly.cam, source: window.__fly.source }));
                const pose = FB.poseAt(snap.state, snap.t, { gait: snap.gait }), want = FP.paintFly(pose, FP.fitCam(pose, camObj), snap.size, snap.size).hash;
                camRows.push({ name, ok: snap.cam === name && snap.state === "feed" && snap.source === "picker" && snap.hash === want, hash: snap.hash });
            }
            ok("QC5: the camera picker: for the 3/4, the top and the side camera the page's picture is the picture the modules make (poseAt at the page's own time, fitCam of that camera, paintFly at the page's size), byte for byte, and the three pictures differ", camRows.every((r) => r.ok) && new Set(camRows.map((r) => r.hash)).size === 3, camRows.map((r) => `${r.name} ${r.ok ? "ok" : "NO"} ${r.hash}`).join("; "));
            await page.selectOption("#camSel", "default");
            // QD4: a replay, ten ticks
            const ep = await FA.recordEpisode("freeze", 1), tl = FA.timelineOf(ep);
            const start = await page.evaluate(async () => { const r = await window.__fly.replayNow("freeze", 1); return r; });
            ok("QD4: the page starts the replay of freeze/1 and names it (replay freeze/1, 42 ticks)", start.name === "freeze/1" && start.ticks === 42 && tl.ticks === 42, JSON.stringify(start));
            const seen = [];
            for (let i = 0; i < 40 && seen.length < 10; i++) {
                const snap = await page.evaluate(() => ({ state: window.__fly.state, gait: window.__fly.gait, tick: window.__fly.tick, source: window.__fly.source, replay: window.__fly.replay }));
                if (snap.source === "replay" && snap.tick >= 0 && !seen.some((x) => x.tick === snap.tick)) seen.push(snap);
                await sleep(260);
            }
            const mismatched = seen.filter((x) => tl.entries[x.tick].state !== x.state || tl.entries[x.tick].gait !== x.gait);
            ok("QD4: for 10 sampled ticks of freeze/1 the state and gait the page shows (read from window.__fly) equal the module's timeline's", seen.length === 10 && mismatched.length === 0 && seen.every((x) => x.replay === "freeze/1"), `${seen.length} ticks sampled: ${seen.map((x) => `${x.tick}:${x.state}`).join(" ")}; ${mismatched.length} differ`);
            ok("QD4: the sampled ticks span more than one state (the replay is not one pose)", new Set(seen.map((x) => x.state)).size >= 2, [...new Set(seen.map((x) => x.state))].join(", "));
            // QD4 by the page's own buttons: pick fleeAll/3 (21 ticks, 11 of them a flee at twice the pace), press play, read every tick the page shows, then press stop on another
            const tl3 = FA.timelineOf(await FA.recordEpisode("fleeAll", 3));
            await page.click("#release"); await page.click("#stop"); await sleep(300);   // the freeze/1 replay above may still be running: stop it and let the page paint once without it
            await page.selectOption("#epSel", "fleeAll/3"); await page.click("#play");
            const seen3 = [];
            for (let i = 0; i < 100; i++) {
                const snap = await page.evaluate(() => ({ state: window.__fly.state, gait: window.__fly.gait, tick: window.__fly.tick, source: window.__fly.source, replay: window.__fly.replay }));
                if (snap.source === "replay" && snap.tick >= 0 && !seen3.some((x) => x.tick === snap.tick)) seen3.push(snap);
                if (snap.source !== "replay" && seen3.length) break;
                await sleep(40);
            }
            const bad3 = seen3.filter((x) => !tl3.entries[x.tick] || tl3.entries[x.tick].state !== x.state || tl3.entries[x.tick].gait !== x.gait || x.replay !== "fleeAll/3");
            const flee3 = seen3.filter((x) => x.gait === 2 && x.state === "walk").length;
            ok("QD4: pressing the page's play on fleeAll/3 shows the replay: at least 15 of its 21 ticks are seen, every one with the state and the pace the module's timeline gives (flee is a walk at gait 2), at least three of them flee ticks, named fleeAll/3", seen3.length >= 15 && bad3.length === 0 && flee3 >= 3 && tl3.ticks === 21, `${seen3.length} of ${tl3.ticks} ticks seen, ${bad3.length} differ, ${flee3} flee ticks`);
            await page.selectOption("#epSel", "reflex/3"); await page.click("#play"); await sleep(500);
            const mid = await page.evaluate(() => ({ source: window.__fly.source, replay: window.__fly.replay }));
            await page.click("#stop"); await sleep(400);
            const after = await page.evaluate(() => ({ source: window.__fly.source, replay: window.__fly.replay }));
            ok("QD4: the page's stop ends a replay that is running (reflex/3 is showing, then after stop the source is no longer replay and no episode is named)", mid.source === "replay" && mid.replay === "reflex/3" && after.source !== "replay" && after.replay === "", `${JSON.stringify(mid)} then ${JSON.stringify(after)}`);
            ok("no page error and nothing requested from outside this origin on the standalone page (it loads the escape module and its imports from the same server)", rec.errors.length === 0 && rec.outside.length === 0 && rec.urls.some((u) => /flyEscapeShow\.mjs/.test(u)), rec.errors.concat(rec.outside).join(" | ").slice(0, 300));
            await ctx.close();
        }
    } finally { await b.close(); srv.close(); }
}

const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
exitCleanly(fails ? 1 : 0);
