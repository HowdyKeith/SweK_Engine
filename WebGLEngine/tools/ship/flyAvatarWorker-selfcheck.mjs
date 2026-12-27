#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarWorker-selfcheck.mjs -- the painted fly is painted in a worker, with the same picture (headless Chromium)
//
// REGISTERED in docs/fly-avatar-worker.md before its code; the row names are that document's. Keith, 2026-12-27: "do The painted fly at rest item".
//
// FAULTS PLANTED BY HAND ON 2026-12-27, each in its own copy of the engine folder, three at a time (reds by row):
//   the page says a time that is not the picture's      7  WA1 twice, WC1 three times, WC2 twice
//   the page also paints by itself                      2  WA2, WB1
//   the glow is not sent to the worker                  1  WA1 (glowing)
//   the pace is not sent to the worker                  0 AT FIRST: no sample fell on a fleeing step, the only one with a pace of 2. The row "a flight on foot" was added for it; run again: 1, that row
//   two workers are started                             5  WA2, WC1 (silent), WC2 twice, WC3
//   silence is never noticed                            1  WC1 (silent)
//   a worker's failure is not heard                     2  WC1 (missing), WC2 (breaks)
//   a painter that threw is ignored                     1  WC2 (says that it threw)
//   the replaced worker is not stopped                  3  WC1 (silent), WC2 twice
//   rest is painted at the moving pace                  1  WB3
//   motion is painted at the resting pace               1  WB3
//   the page dawdles 10 ms a picture                    2  WB1, WB2
//   ?worker=0 is ignored                                1  WC1
//   the worker's camera does not follow the pose        3  the recipe, WA1 twice
//   every other picture is not drawn                    1  WA1 (at rest only: the replay was sampled every second picture; it is sampled off that beat now; run again: 2, WA1 twice)
//   a comment is added to the painter's file            1  WD1
//
// Run: node tools/ship/flyAvatarWorker-selfcheck.mjs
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
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";
import * as FG from "../../render/flyGlow.mjs";
import { pictureFor } from "../../ui/flyPaintWorker.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), WORKER = "/ui/flyPaintWorker.mjs";
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`), sec = (s) => console.log(`\n${s}`), t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex"), read = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), sleep = (ms) => new Promise((r) => setTimeout(r, ms));

sec("1. THE REGISTER, THE SIX MODULES AS THEY WERE, AND THE WORKER'S RECIPE");
{
    const doc = read("docs/fly-avatar-worker.md"), k = doc.indexOf("\n## 6.");
    ok("the register (everything before its score) is as it was committed", sha(k < 0 ? doc : doc.slice(0, k)) === "6b1c8270f5bde25988f6965cdb80e1d017af34afb48e4af7b3894e05c315a810");
    const PINS = { "render/flyBody.mjs": "47431d276bc33754b67bd9647d7f033c3942d596b37de8a24dd9e66289ff0880", "render/flyPaint.mjs": "8bcca92c6d8be58ff3b7b401e414a88ed8602920c5f7822cc12d0fec912fa3b2", "render/flyActivity.mjs": "a2124c763e80ea266fb04e00bba0c5c0a58a64879889557ff6bcc3df7bca7d2f", "render/flyGlow.mjs": "e3b6da0a6a526c4331f85a3dc9effb9cf5771bb381451800c3a750ce326ccb82", "ui/flyAvatarDrive.mjs": "accdebf5fa3066cee44dc4872669a6aca835691aaf0dcd8ae3f41057aa29e373", "ui/flyAvatarText.mjs": "430d6b554967b440615f3a7c2e7fd1fd86921fea7e4be5084341d72395dcdf01" };
    const moved = Object.entries(PINS).filter(([f, h]) => sha(fs.readFileSync(path.join(ENG, f))) !== h).map(([f]) => f);
    ok("!! WD1: the six modules of the fly are the bytes they were", moved.length === 0, moved.join(", "));
    const tint = { eyeL: 0.7, eyeR: 0.2, thorax: 0.5 }, g = FG.tintOf({ eyeL: [tint.eyeL], eyeR: [tint.eyeR], thorax: [tint.thorax] }, 0);
    const same = FB.STATES.filter((s) => [null, g].every((tn) => { const p = FB.poseAt(s, 0.7, { gait: 1.5 }), w = FP.paintFly(p, FP.fitCam(p, FP.SIDE_CAM), 96, 96, tn ? { tint: tn } : undefined); return pictureFor({ state: s, t: 0.7, gait: 1.5, size: 96, cam: FP.SIDE_CAM, tint: tn }).hash === w.hash; }));
    ok("the worker's recipe makes the modules' picture in all nine states, plain and glowing", same.length === FB.STATES.length, `${same.length} of ${FB.STATES.length}`);
}

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the page half is NOT READ: " + skip);
else {
    // the server hands out the worker's file as it is, or not at all, or silent, or one that breaks after its fifth picture; the page's own modules always as they are
    let mode = "real";
    const HOST = `<!doctype html><meta charset="utf-8"><div id="box" style="width:180px;height:220px;position:relative"></div><script type="module">import { mountAvatarSwitch } from "/ui/avatarSwitch.js"; window.__sw = mountAvatarSwitch({ host: document.getElementById("box"), makeSvg: () => ({ el: document.createElement("span") }), width: 180, height: 220, store: { getItem() { return null; }, setItem() {} } });</script>`;
    const TYPE = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };
    const srv = http.createServer((q, r) => {
        const u = decodeURIComponent(q.url.split("?")[0]), f = path.join(ENG, u), send = (b, t) => { r.writeHead(200, { "Content-Type": t }); r.end(b); };
        if (u === "/__host.html") return send(HOST, "text/html");
        if (u === WORKER && mode === "missing") { r.writeHead(404); return r.end("no"); }
        if (u === WORKER && mode === "silent") return send("addEventListener('message', () => {});", "text/javascript");
        if (u === WORKER && mode === "throws") return send(read("ui/flyPaintWorker.mjs").replace("const q = e.data,", "if (e.data.id > 5) throw new Error('broken on purpose'); const q = e.data,"), "text/javascript");
        if (u === WORKER && mode === "answersError") return send(read("ui/flyPaintWorker.mjs").replace("const r = pictureFor(q);", "if (q.id > 5) throw new Error('broken on purpose'); const r = pictureFor(q);"), "text/javascript");
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("no"); }
        send(fs.readFileSync(f), TYPE[path.extname(f)] || "application/octet-stream");
    });
    await new Promise((r) => srv.listen(0, SECURE_HOST, r));
    const origin = `http://${SECURE_HOST}:${srv.address().port}`, b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    const open = async (query, m = "real") => { mode = m; const page = await (await b.newContext({ viewport: { width: 143, height: 210 } })).newPage(); page.errs = []; page.on("pageerror", (e) => page.errs.push(e.message)); const a = Date.now(); await page.goto(`${origin}/fly-avatar.html?embed=1${query}`); const came = await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 12000 }).then(() => true, () => false); page.readyMs = came ? Date.now() - a : Infinity; await page.evaluate(async () => { window.__hash = (await import("/render/flyPaint.mjs")).hashBytes; }); return page; };
    const snap = (page) => page.evaluate(() => { const c = document.getElementById("fly"); return { ...window.__fly, onCanvas: window.__hash(c.getContext("2d").getImageData(0, 0, c.width, c.height).data), now: performance.now() }; });
    const baked = JSON.parse(read("render/flyTrainedEpisodes.json")), g4 = FG.glowOf(baked.episodes["GF/4"].units);
    const wanted = (s, tint) => { const p = FB.poseAt(s.state, s.t, { gait: s.gait }); return FP.paintFly(p, FP.fitCam(p, FP.DEFAULT_CAM), s.size, s.size, tint ? { tint } : undefined).hash; };
    const samples = async (page, n, gap) => { const out = []; for (let i = 0; i < n; i++) { out.push(await snap(page)); await sleep(gap); } return out; };
    const right = (l, tint = () => null) => l.filter((s) => s.onCanvas === s.hash && s.onCanvas === wanted(s, tint(s))).length, distinct = (l) => new Set(l.map((s) => s.onCanvas)).size;
    const over = async (page, ms) => { const a = await page.evaluate(() => { window.__fly.worstMs = 0; return { p: window.__fly.paintMs, w: window.__fly.workerMs, f: window.__fly.frames, n: performance.now() }; }); await sleep(ms); const z = await snap(page), n = z.frames - a.f; return { share: (z.paintMs - a.p) / (z.now - a.n), n, worst: z.worstMs, page: (z.paintMs - a.p) / n, worker: (z.workerMs - a.w) / n, end: z }; };
    const pc = (x) => (100 * x).toFixed(2) + "%", ms = (x) => x.toFixed(2) + " ms";
    try {
        sec("2. BESIDE THE PAGE: THE SAME PICTURES, AND WHAT THEY COST THE PAGE");
        const p = await open("");
        const rest = await over(p, 5000), workers = p.workers().length;
        ok("!! WA2: the page says it paints in a worker, one worker runs, and the page's own painter was never called", rest.end.painter === "worker" && workers === 1 && rest.end.pagePaints === 0 && rest.end.workerMs > 0, `${rest.end.painter}, ${workers} worker(s), ${rest.end.pagePaints} painted on the page`);
        const gl = await open("&glow=1"), restSeen = await samples(gl, 4, 260);   // a page just opened: 6 s into idleness the fly grooms
        await gl.close();
        await p.evaluate(() => window.__fly.replayNow("GF", 4)); await sleep(300);
        const run = await over(p, 5000), runSeen = await samples(p, 12, 97);
        ok("!! WA1: at rest and in a replay every sampled picture on the canvas is the modules' picture, byte for byte", restSeen.every((s) => s.state === "rest") && runSeen.every((s) => s.source === "replay") && right(restSeen) === 4 && right(runSeen) === 12 && distinct(runSeen) >= 3, `${right(restSeen)} of 4 at rest, ${right(runSeen)} of 12 in the replay, ${distinct(runSeen)} different ones`);
        ok("!! WB1: the page's own thread spends at most 1 percent of the time on it at rest, and at most 2 percent in a replay", rest.share <= 0.01 && run.share <= 0.02 && rest.end.state === "rest" && run.end.source === "replay", `${pc(rest.share)} and ${pc(run.share)}`);
        ok("!! WB2: no picture of the replay costs the page's own thread more than 8 ms", run.worst > 0 && run.worst <= 8, ms(run.worst));
        ok("!! WB3: the rhythm is kept: 15 to 30 pictures in 5 s at rest, at least 50 in 5 s of a replay", rest.n >= 15 && rest.n <= 30 && run.n >= 50, `${rest.n} and ${run.n}`);
        const gw = await open("&glow=1"); await gw.evaluate(() => window.__fly.replayNow("GF", 4)); await sleep(500);
        const glow = await samples(gw, 12, 130);
        ok("!! WA1: and in a glowing replay too", glow.every((s) => s.glow && s.source === "replay") && right(glow, (s) => FG.tintOf(g4, s.tick)) === 12 && distinct(glow) >= 3, `${right(glow, (s) => FG.tintOf(g4, s.tick))} of 12`);
        await gw.evaluate(() => window.__fly.replayNow("fleeAll", 3)); await sleep(300);
        const flee = (await samples(gw, 36, 97)).filter((s) => s.source === "replay" && s.gait === 2);
        ok("!! WA1: and in a flight on foot, which walks at twice the pace", flee.length >= 3 && right(flee) === flee.length, `${right(flee)} of ${flee.length}`);
        ok("no page error so far", p.errs.length + gl.errs.length + gw.errs.length === 0, p.errs.concat(gl.errs, gw.errs).join(" | ").slice(0, 200));
        sec("3. WHERE NO WORKER CAN PAINT, THE PAGE DOES");
        const q = await open("&worker=0"), qs = await samples(q, 4, 260);
        await q.evaluate(() => window.__fly.replayNow("GF", 4)); await sleep(300); const old = await over(q, 5000);
        ok("!! WC1: with ?worker=0 the page paints by itself, with no worker, and its pictures are the same", q.workers().length === 0 && qs.every((s) => s.painter === "page") && right(qs) === 4, `${right(qs)} of 4`);
        for (const [m, why] of [["missing", /failed/], ["silent", /silent for 5 s/]]) {
            const w = await open("", m), l = await samples(w, 4, 260), z = l[3];
            ok(`!! WC1: with the worker's file ${m}, the page is ready within 8 s, paints by itself and says why, and its pictures are right`, w.readyMs <= 8000 && z.painter === "page" && why.test(z.painterWhy) && right(l) === 4 && w.workers().length === 0, `ready after ${w.readyMs} ms; ${z.painterWhy}; ${right(l)} of 4`);
        }
        for (const [m, how] of [["throws", "breaks"], ["answersError", "says that its painter threw"]]) {
            const w = await open("", m); await sleep(2600); const a = await snap(w); await sleep(1200); const z = await snap(w);
            ok(`!! WC2: a worker that ${how} after five pictures is replaced by the page, and the fly goes on`, w.readyMs < 5000 && z.painter === "page" && z.workerMs > 0 && /broken on purpose/.test(z.painterWhy) && z.frames > a.frames && z.onCanvas === wanted(z) && w.workers().length === 0, `${z.painterWhy}; ${a.frames} then ${z.frames} pictures`);
        }
        mode = "real"; const h = await (await b.newContext()).newPage(); await h.goto(origin + "/__host.html"); await h.waitForFunction(() => window.__sw); await h.evaluate(() => window.__sw.set("fly")); await h.waitForFunction(() => { const f = document.querySelector("#box iframe"); return f && f.contentWindow.__flyReady; }, null, { timeout: 15000 });
        const before = h.workers().length; await h.evaluate(() => window.__sw.set("svg")); await sleep(500);
        ok("!! WC3: when the switch takes the fly away, its worker is gone", before === 1 && h.workers().length === 0, `${before} before, ${h.workers().length} after`);
        say(`F1 forecast under 0.3% at rest and under 1% in the replay: ${pc(rest.share)}, ${pc(run.share)}`);
        say(`F2 forecast slowest picture on the page's thread under ${process.platform === "win32" ? 5 : 3} ms: ${ms(run.worst)}`);
        say(`F3 forecast the worker's picture costs what the page's did, within a quarter: ${ms(run.worker)} in the worker, ${ms(old.page)} on the page (slowest there ${ms(old.worst)}, ${pc(old.share)} of its time)`);
    } finally { await b.close(); srv.close(); }
}
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
exitCleanly(fails ? 1 : 0);
