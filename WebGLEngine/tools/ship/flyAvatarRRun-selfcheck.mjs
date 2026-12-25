#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarRRun-selfcheck.mjs -- Round R: the page half of the fly avatar's second round (headless Chromium, no GPU)
//
// REGISTERED in docs/fly-avatar-r.md (commit 39f15e67e). This gate reads, through the real page served from this tree:
//   RA4  the picker lists the twelve hand-written and the trained episodes; the page's own play button plays a trained one and the ticks it shows are the baked timeline's; no result file and nothing outside the origin is requested
//   RA5  (the page's side) at load the embedded page asks for its modules and NOT for the baked file; the baked file is asked for once, when a trained replay starts, and never again
//   RB5  the glow box: with it on, a trained real-circuit replay's pictures are the modules' (poseAt, glowOf, tintOf, paintFly) byte for byte; with it off, the plain ones; a trained fly without cells and a hand-written one do not glow; the embedded page does not glow unless ?glow=1
//   RB6  with ?neural=1 a relayed swek:neural of mn9 0.5 or more shows feed within 300 ms and holds it a second; below 0.5 nothing; malformed ignored; an error outranks it; without the flag the message is ignored
// The page's own listener reads the message (the same one the two relayed messages go through); ui/avatarSwitch.js does not relay swek:neural, and nothing in the tree dispatches it (docs/fly-avatar-r.md section 6).
// A person's words (RB7) and the rig (RE1 to RE3) are read elsewhere.
//
// PAGE SABOTAGES, BY HAND, BEFORE THIS GATE WAS BELIEVED (docs/fly-avatar-r.md, lesson 1): each is a one-line replacement in the page or a module the page runs, the pure gate and this gate run, the file restored and its md5 checked.
// Eighteen were run (a harness in the scratchpad ran Round Q's two gates and this round's two for each; the count after each is the reds of that gate, by name in the log):
//   S1  the page ignores the glow box                                   page gate 1 red (RB5 box ticked, GF replay)
//   S2  the glow lights the wrong eye (left and right swapped, in tintOf)  pure gate 1 red (RB2 tintOf); THIS GATE 0 red, and it cannot be otherwise: the page and this gate import the same module, so both
//                                                                         draw the swapped eye; the module's meaning is the pure gate's row, not this one's
//   S3  a trained pick plays a hand-written episode                     page gate 7 red
//   S4  the page asks for a result .jsonl                               Round Q pure 2 red (QH5), this round's pure 1 red (RH5), page gate 2 red
//   S5  the neural flag is ignored (always on)                          page gate 1 red (RB6 without the flag)
//   S6  the neural mapping is inverted (a low mn9 feeds)                pure gate 5 red, page gate 4 red
//   S7  the neural hold never ends                                      pure gate 3 red, page gate 3 red
//   S8  a trained replay shows the plain fly while the box says glow    page gate 2 red
//   S9  the baked file is asked for again on every replay               page gate 2 red
//   S10 the embedded page glows by default                              Round Q pure 0 (but see QB4 below), page gate 2 red
//   S11 the glow is read one tick late                                  page gate 2 red
//   S12 the picker lacks the trained episodes                           Round Q pure 1 red, Round Q page gate 1 red, page gate 2 red
//   S13 a trained pick of seed 3 reads seed 4                           page gate 2 red
//   S14 a hand-written replay keeps the last trained glow               0 RED FIRST (page gate 0). THE GATE'S MISTAKE: it pressed stop between episodes and stop clears the glow, so the
//                                                                         stale one never showed. Row added (a glowing GF replay, then a hand-written episode picked and played with no stop in between); page gate 1 red
//   S15 the neural hold is 200 ms, not a second                         pure gate 4 red, page gate 1 red
//   S16 an error does not outrank the neural feed, first written as `move === "error" && !(feed held)` -> 0 RED, an EQUIVALENT mutant: the error then falls to the generic move branch, which gives takeoff from source move
//                                                                         as well (MOVE_STATE.error is takeoff). Re-written as the neural branch placed ABOVE the error branch: pure gate 1 red (RB6 priority), page gate 1 red (error outranks neural)
//   S17 the neural message is accepted without the flag (drive's guard in message() removed)   pure gate 1 red (RB6: returns false without the switch); page gate 0 red and it is partly equivalent: the drive's desired()
//                                                                         and wantReplay() carry their own `neural &&`, so the state shown cannot change; only message()'s return value does
//   S18 the neural threshold is 0.9                                     pure gate 2 red, page gate 2 red
// QB4 (the Round Q cost row, 6 ms) went red in Round Q's pure gate in three of the eighteen first runs of the harness (S5, S10, S14) and in both of the re-runs (S14 and the re-written S16), none of them because of the sabotage: those touch the page or the drive and the painter's
// timing does not read either. It is the cost row's noise, said here so a red QB4 beside a sabotage is not read as the sabotage's. Alone on an idle box the same row read red once in four (takeoff 6.53 ms) and clean three times (docs/fly-avatar-r.md).
// Restores: every run's file was checked back to its md5 (IDENTICAL for all).
//
// Run: node tools/ship/flyAvatarRRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";
import * as FA from "../../render/flyActivity.mjs";
import * as FG from "../../render/flyGlow.mjs";
import * as FT from "../../ui/flyAvatarText.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyAvatarRRun-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const sec = (s) => console.log(`\n${s}`);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const CAMS = { default: FP.DEFAULT_CAM, top: FP.TOP_CAM, side: FP.SIDE_CAM };
const BAKED = JSON.parse(fs.readFileSync(path.join(ENG, "render/flyTrainedEpisodes.json"), "utf8"));
const TL = (key) => FA.timelineOf(FA.trainedEpisode(BAKED, key));

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function watch(page, origin, out) {
    page.on("pageerror", (e) => out.errors.push(String(e.message).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) out.errors.push(m.text().slice(0, 300)); });
    page.on("request", (r) => { const u = r.url(); if (!u.startsWith(origin) && !/^(data|blob|about):/.test(u)) out.outside.push(u.slice(0, 160)); out.urls.push(u); });
}
const snapOf = (page) => page.evaluate(() => { const f = window.__fly; return { hash: f.hash, t: f.t, size: f.size, state: f.state, gait: f.gait, cam: f.cam, source: f.source, tick: f.tick, glow: f.glow, replay: f.replay, glowOn: f.glowOn, neural: f.neural, trainedRequests: f.trainedRequests, replayError: f.replayError || null }; });
// the picture the modules make for a page snapshot, with or without the tint
const pictureOf = (s, tint) => { const pose = FB.poseAt(s.state, s.t, { gait: s.gait }); return FP.paintFly(pose, FP.fitCam(pose, CAMS[s.cam]), s.size, s.size, tint ? { tint } : undefined).hash; };
const glowOfKey = (key) => FG.glowOf(BAKED.episodes[key].units);

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the page half is NOT READ: " + skip);
else {
    const srv = await serve(), origin = `http://${SECURE_HOST}:${srv.address().port}`, b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    try {
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("1. RA5 (THE PAGE'S SIDE) AND RB5 IN EMBED MODE: WHAT THE EMBEDDED PAGE ASKS FOR, AND WHEN");
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await sleep(400);
            const loadUrls = rec.urls.slice();
            ok("RA5: at load the embedded page asks for its page and its six modules (flyBody, flyPaint, flyAvatarDrive, flyAvatarText, flyActivity, flyGlow) and NOT for the baked trained-episode file or any result file", loadUrls.length >= 7 && ["flyBody", "flyPaint", "flyAvatarDrive", "flyAvatarText", "flyActivity", "flyGlow"].every((m) => loadUrls.some((u) => u.includes(`/${m}.mjs`))) && !loadUrls.some((u) => /flyTrainedEpisodes|\.jsonl/.test(u)), `${loadUrls.length} requests at load: ${loadUrls.map((u) => u.replace(origin, "")).join(" ")}`);
            const r1 = await page.evaluate(async () => window.__fly.replayNow("GF", 3));
            await sleep(300);
            const asked1 = rec.urls.filter((u) => /flyTrainedEpisodes/.test(u)).length;
            const r2 = await page.evaluate(async () => window.__fly.replayNow("FLY", 1));
            await sleep(300);
            const asked2 = rec.urls.filter((u) => /flyTrainedEpisodes/.test(u)).length, s2 = await snapOf(page);
            ok("RA5: the baked file is asked for once, when the first trained replay starts, and the second trained replay does not ask again", asked1 === 1 && asked2 === 1 && s2.trainedRequests === 1 && r1.name === "GF/3" && r1.ticks === TL("GF/3").ticks && r2.name === "FLY/1" && r2.ticks === TL("FLY/1").ticks, `GF/3: ${r1.ticks} ticks, FLY/1: ${r2.ticks}; asked ${asked1} then ${asked2}`);
            await page.evaluate(async () => window.__fly.replayNow("GF", 3)); await sleep(500);
            const seenEmbed = []; for (let i = 0; i < 8; i++) { seenEmbed.push(await snapOf(page)); await sleep(120); }
            const rp = seenEmbed.filter((s) => s.source === "replay");
            ok("RB5: the embedded page does not glow by default: during a GF replay window.__fly.glow is null and glowOn false, and the page's picture is the modules' picture with no tint, byte for byte", rp.length >= 4 && rp.every((s) => s.glow === null && s.glowOn === false && s.hash === pictureOf(s, null)), `${rp.length} snapshots`);
            ok("RA5/RB5: no page error, nothing requested outside this origin, no *.jsonl result file and no request but the page's own modules and the one baked file", rec.errors.length === 0 && rec.outside.length === 0 && !rec.urls.some((u) => /\.jsonl/.test(u)) && rec.urls.every((u) => /\/fly-avatar\.html|\/(render|ui)\/fly[A-Za-z]+\.(mjs|json)|\/brain\//.test(u.replace(origin, "")) || /favicon/.test(u)), rec.errors.concat(rec.outside).join(" | ").slice(0, 300) + ` | ${rec.urls.filter((u) => /\/brain\//.test(u)).length} brain modules`);
            REPORT.table("RA5: the embedded page's requests", ["what", "count"], [["all requests in the run", rec.urls.length], ["at load", loadUrls.length], ["of the baked file", asked2], ["outside the origin", rec.outside.length]]);
            await ctx.close();
        }
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1&glow=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await page.evaluate(async () => window.__fly.replayNow("GF", 4)); await sleep(500);
            const seen = []; for (let i = 0; i < 14; i++) { seen.push(await snapOf(page)); await sleep(150); }
            const rp = seen.filter((s) => s.source === "replay" && s.glow), g4 = glowOfKey("GF/4");
            let same = 0, glowOk = 0;
            for (const s of rp) { const tint = FG.tintOf(g4, s.tick); if (s.hash === pictureOf(s, tint)) same++; if (Math.abs(s.glow.eyeL - g4.eyeL[s.tick]) < 1e-12 && Math.abs(s.glow.eyeR - g4.eyeR[s.tick]) < 1e-12 && Math.abs(s.glow.thorax - g4.thorax[s.tick]) < 1e-12) glowOk++; }
            ok("RB5: with ?glow=1 the embedded page glows in a GF replay: its picture is the modules' (poseAt, glowOf of the baked cells, tintOf, paintFly) byte for byte at every sampled tick, and the three numbers it reports are glowOf's", rp.length >= 6 && same === rp.length && glowOk === rp.length && rp.every((s) => s.glowOn === true), `${same} of ${rp.length} pictures, ${glowOk} of ${rp.length} glow numbers`);
            ok("RB5: and the glow is not one picture: the sampled glow values of the left eye take at least three distinct values", new Set(rp.map((s) => s.glow.eyeL.toFixed(4))).size >= 3, `${new Set(rp.map((s) => s.glow.eyeL.toFixed(4))).size} values`);
            ok("RB5: no page error and nothing outside the origin with ?glow=1", rec.errors.length === 0 && rec.outside.length === 0, rec.errors.join(" | ").slice(0, 200));
            await ctx.close();
        }
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("2. RA4 AND RB5: THE STANDALONE PAGE'S PICKER, PLAY BUTTON AND GLOW BOX");
        {
            const ctx = await b.newContext({ viewport: { width: 1100, height: 700 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await sleep(300);
            const info = await page.evaluate(() => ({ eps: [...document.getElementById("epSel").options].map((o) => ({ v: o.value, t: o.textContent })), glowBox: document.getElementById("glowBox") ? document.getElementById("glowBox").checked : null, rules: document.getElementById("glowRules").textContent, mapping: document.getElementById("mapping").textContent, not: document.getElementById("not").textContent, glowOn: window.__fly.glowOn, neural: window.__fly.neural }));
            const registered = [...FA.EPISODES, ...FA.TRAINED_EPISODES].map((e) => `${e.kind}/${e.seed}`);
            ok("RA4: the picker lists the twelve hand-written episodes and the six registered trained ones (18) and then the two picked after looking (20 in all), the two extras labelled as picked after looking and the GF ones as having cells", registered.every((v) => info.eps.some((o) => o.v === v)) && info.eps.length === 20 && info.eps.filter((o) => /picked after looking/.test(o.t)).map((o) => o.v).join() === "FLY/4,GF/4" && info.eps.filter((o) => /has cells/.test(o.t)).map((o) => o.v).join() === "GF/1,GF/2,GF/3,GF/4" && info.eps.filter((o) => /no cells/.test(o.t)).length === 4, info.eps.map((o) => o.v).join(" "));
            ok("RB5: the glow box starts unticked and the glow is off; the page prints the glow rule and the trained-episode lines (the modules' text, character for character), and the NOT lines say a trained replay plays back a recording", info.glowBox === false && info.glowOn === false && info.rules === FT.glowLines().join("\n") && /my choice|chosen by me/.test(info.rules) && info.not === FT.NOT_LINES.join("\n") && /RECORDED episode/.test(info.not) && info.neural === false);
            // RA4: press play on GF/3 and read the ticks
            const tl = TL("GF/3");
            await page.selectOption("#epSel", "GF/3"); await page.click("#play");
            const seen = [];
            for (let i = 0; i < 150; i++) {
                const s = await snapOf(page);
                if (s.source === "replay" && s.tick >= 0 && !seen.some((x) => x.tick === s.tick)) seen.push(s);
                if (s.source !== "replay" && seen.length) break;
                await sleep(40);
            }
            const bad = seen.filter((x) => !tl.entries[x.tick] || tl.entries[x.tick].state !== x.state || tl.entries[x.tick].gait !== x.gait || x.replay !== "GF/3");
            ok("RA4: pressing the page's own play on GF/3 shows the trained replay: at least 15 of its ticks are seen, each with the state and pace the baked timeline gives, named GF/3", seen.length >= 15 && bad.length === 0, `${seen.length} of ${tl.entries.length} ticks seen, ${bad.length} differ; states ${[...new Set(seen.map((x) => x.state))].join(",")}`);
            const asked = rec.urls.filter((u) => /flyTrainedEpisodes/.test(u)).length;
            ok("RA4: the baked file was asked for exactly once, no *.jsonl result file was asked for, and nothing outside the origin", asked === 1 && !rec.urls.some((u) => /\.jsonl/.test(u)) && rec.outside.length === 0 && rec.errors.length === 0, `asked ${asked}; ${rec.outside.length} outside; ${rec.errors.join(" | ").slice(0, 150)}`);
            // RB5: the box on, a GF replay
            await page.click("#stop"); await sleep(200);
            await page.selectOption("#epSel", "GF/4"); await page.check("#glowBox"); await page.click("#play"); await sleep(400);
            const g4 = glowOfKey("GF/4"), on = [];
            for (let i = 0; i < 14; i++) { on.push(await snapOf(page)); await sleep(180); }
            const onRp = on.filter((s) => s.source === "replay"), onSame = onRp.filter((s) => s.glow && s.hash === pictureOf(s, FG.tintOf(g4, s.tick)));
            ok("RB5: with the box ticked, a GF replay shows the glow: at every sampled tick the page's picture is the modules' picture with the baked cells' tint, byte for byte, and the box state is reported", onRp.length >= 6 && onSame.length === onRp.length && onRp.every((s) => s.glowOn === true), `${onSame.length} of ${onRp.length} pictures`);
            await page.uncheck("#glowBox"); await sleep(300);
            const off = [];
            for (let i = 0; i < 8; i++) { off.push(await snapOf(page)); await sleep(150); }
            const offRp = off.filter((s) => s.source === "replay");
            ok("RB5: unticked in the middle of the same replay, the glow goes (glow null, glowOn false) and every sampled picture is the plain picture, byte for byte", offRp.length >= 3 && offRp.every((s) => s.glow === null && s.glowOn === false && s.hash === pictureOf(s, null)), `${offRp.length} snapshots`);
            // no stop between (found by page sabotage S14, which went 0 red first: this gate pressed stop between episodes, and stop clears the glow): a glowing trained replay, then a hand-written one picked and played at once
            await page.check("#glowBox"); await page.selectOption("#epSel", "GF/4"); await page.click("#play"); await sleep(600);
            const lit0 = await snapOf(page);
            await page.selectOption("#epSel", "reflex/3"); await page.click("#play"); await sleep(500);
            const carry = []; for (let i = 0; i < 6; i++) { carry.push(await snapOf(page)); await sleep(120); }
            const carryRp = carry.filter((s) => s.source === "replay" && s.replay === "reflex/3");
            ok("RB5: with the box ticked and a glowing GF replay on screen, picking a hand-written episode and pressing play (no stop between) shows a plain fly: the old cells are not carried over", lit0.source === "replay" && lit0.glow !== null && carryRp.length >= 3 && carryRp.every((s) => s.glow === null && s.hash === pictureOf(s, null)), `before: ${lit0.replay} glow ${lit0.glow ? "showing" : "none"}; after: ${carryRp.length} snapshots of reflex/3`);
            // a trained fly without cells, and a hand-written one: the box ticked, no glow
            await page.check("#glowBox"); await page.click("#stop"); await sleep(200);
            const none = {};
            for (const key of ["FLY/4", "reflex/3"]) {
                await page.selectOption("#epSel", key); await page.click("#play"); await sleep(500);
                const ss = []; for (let i = 0; i < 6; i++) { ss.push(await snapOf(page)); await sleep(120); }
                const rp = ss.filter((s) => s.source === "replay"); none[key] = { n: rp.length, ok: rp.length >= 3 && rp.every((s) => s.glow === null && s.hash === pictureOf(s, null)) };
                await page.click("#stop"); await sleep(200);
            }
            ok("RB5: with the box ticked, a trained fly WITHOUT cells (FLY/4) and a hand-written one (reflex/3) show no glow and the plain picture (the page says 'no circuit in this one')", none["FLY/4"].ok && none["reflex/3"].ok, `FLY/4 ${none["FLY/4"].n} snapshots, reflex/3 ${none["reflex/3"].n}`);
            ok("no page error and nothing outside the origin on the standalone page through all of that, and the baked file was still asked for once", rec.errors.length === 0 && rec.outside.length === 0 && rec.urls.filter((u) => /flyTrainedEpisodes/.test(u)).length === 1, rec.errors.join(" | ").slice(0, 200));
            await ctx.close();
        }
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("3. RB6: THE NEURAL MESSAGE THROUGH THE PAGE'S OWN LISTENER");
        {
            const post = (page, msg) => page.evaluate((m) => { window.postMessage(m, location.origin); }, msg);
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1&neural=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await sleep(500);
            const before = await snapOf(page);
            await post(page, { type: "swek:neural", mn9: 0.8 });
            const t1 = Date.now(); let first = null;
            while (Date.now() - t1 < 1200) { const s = await snapOf(page); if (s.state === "feed" && s.source === "neural") { first = Date.now() - t1; break; } await sleep(20); }
            ok("RB6: with ?neural=1 the page is in neural mode (window.__fly.neural) and a relayed swek:neural of mn9 0.8 shows feed from source neural within 300 ms", before.neural === true && before.state !== "feed" && first !== null && first <= 300, `first seen after ${first} ms (before: ${before.state}/${before.source})`);
            await sleep(450);
            const mid = await snapOf(page);
            await sleep(1100);
            const after = await snapOf(page);
            ok("RB6: it holds feed for about a second after the message (still feed 450 ms on) and has let go 1.5 s on", mid.state === "feed" && mid.source === "neural" && after.source !== "neural" && after.state !== "feed", `at 450 ms ${mid.state}/${mid.source}, at 1.6 s ${after.state}/${after.source}`);
            await post(page, { type: "swek:neural", mn9: 0.3 }); await sleep(450);
            const low = await snapOf(page);
            ok("RB6: an mn9 under 0.5 does nothing", low.state !== "feed" && low.source !== "neural", `${low.state}/${low.source}`);
            for (const bad of [{ type: "swek:neural", mn9: "0.9" }, { type: "swek:neural", mn9: 7 }, { type: "swek:neural", mn9: -1 }, { type: "swek:neural" }]) await post(page, bad);
            await sleep(450);
            const mal = await snapOf(page);
            ok("RB6: malformed neural messages (a string, 7, -1, no number) are ignored", mal.state !== "feed" && mal.source !== "neural", `${mal.state}/${mal.source}`);
            await post(page, { type: "swek:neural", mn9: 0.9 }); await sleep(150); await post(page, { type: "swek:move", move: "error" }); await sleep(350);
            const err = await snapOf(page);
            ok("RB6: an error outranks the neural feed (takeoff, from source move)", err.state === "takeoff" && err.source === "move", `${err.state}/${err.source}`);
            ok("RB6: no page error and nothing outside the origin in neural mode", rec.errors.length === 0 && rec.outside.length === 0, rec.errors.join(" | ").slice(0, 200));
            await ctx.close();
        }
        {
            const post = (page, msg) => page.evaluate((m) => { window.postMessage(m, location.origin); }, msg);
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1`);
            await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 });
            await sleep(400);
            await post(page, { type: "swek:neural", mn9: 0.95 }); await sleep(500);
            const s = await snapOf(page);
            ok("RB6: WITHOUT ?neural=1 the same message is ignored: the page is not in neural mode and does not feed", s.neural === false && s.state !== "feed" && s.source !== "neural", `${s.state}/${s.source}`);
            ok("RB6: the page's other two messages still work without the flag (an error shows a takeoff)", await (async () => { await post(page, { type: "swek:move", move: "error" }); await sleep(350); const e = await snapOf(page); return e.state === "takeoff" && e.source === "move"; })());
            await ctx.close();
        }
    } finally { await b.close(); srv.close(); }
}

const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
exitCleanly(fails ? 1 : 0);
