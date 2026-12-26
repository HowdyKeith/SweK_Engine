#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealCost-selfcheck.mjs -- what the real fly costs on a graphics card: rows FD1 to FD6 of docs/fly-real.md (the register, commit e70cfaeba)
//
// THIS GATE MEASURES; it does not bound a time. Its PASS and FAIL rows are about the measurement being honest: the right page on the right path, every picture counted twice, the loop stopping. The registered forecasts
// are printed as READ lines (HELD or MISSED, with the numbers) on the RIG (win32), where they are scored, once; anywhere else they are reference lines. They never turn this gate red.
//
//   1  which browser reaches the card (the ladder of tools/ship/hardwareLadder.mjs). On a box without one the page is told that the program that draws is a card, so that the very code the rig runs is run here too, slowly
//   2  the avatar's panel, 420 x 230, for 40 s, its automatic replay included (here 25 s)
//   3  the larger view with a picture of 1920 x 1080 (here 480 x 270): the nine states, two seconds each; then a frozen fly, for which no frame is asked any more
//   4  the readings
//
// HOW EACH NUMBER IS TAKEN, written down before the rig was asked:
//   FD2  the larger of two counts of the panel's own thread over the 40 s: the browser's (every task of the page: DevTools' TaskDuration, less what this gate ran in it) and this gate's (a stopwatch around every animation
//        frame and timer the page set)
//   FD3  a timer query (render/gpuTimerGL.mjs) around every moving picture of the 40 s, from its shadows to the canvas: the median
//   FD4  the same over the moving pictures of the nine states in the larger view
//        The query is believed where it agrees within a factor of 2 with a stopwatch on the same pictures (many of them back to back, ended by reading one pixel back: the rule of tools/glTimerCheck.mjs). Where it does not,
//        or where there is none, the stopwatch is read instead, and the line says so.
//   FD5  the time from a moving picture back to the picture before it, unless the page had stopped drawing in between
//   FD6  from the start of the navigation to the moment the first picture is finished and the page says so (the page's fence and one of this gate's own), in a browser that has never seen the page
//
// SABOTAGES, BY HAND, 2026-12-24. A harness in the scratchpad planted one fault at a time in a throw-away copy of the tree, ran this gate there whole on a box without a card (about 60 s) and listed its reds by name; the tree itself was
// never written. An unharmed copy is green. First pass, 13 faults: 12 red by the row meant, 1 red under another row's name.
//   the stage   C1 with a card nobody asks whether the first picture is finished: "both pages drew". C2 the loop never stops: "no frame at all for 2 s". C3 a moving picture counted twice: 2, "counted twice". C7 the page says it worked ten
//               times as long: "the two counts of the thread". C12 the canvas has half the frame's pixels a side: 2, "drew at 420 x 230"
//   the page    C4 no replay of its own: "the automatic replay". C5 always the path without a card: 2, "drew at 420 x 230". C9 one state cannot be held: "each state that moves". C11 ready when the first picture is asked for: "ready only
//               when its first picture was finished"
//   this gate   C6 a bound wider than the register's: section 0. C8 the queries are not closed: 2, "have an answer". C13 the animation frames are not timed: "the two counts of the thread"
//   the finding C10 the page asks something of another host: red as "both pages drew", because the wait gave up at the first complaint; the row that asks for it never ran. A complaint now leaves the page 15 s more to draw
// Second pass, on the mended wait and on a row that no longer calls ONE disturbance of the card's clock a failure (it may throw away five seconds of queries; written before the rig was asked): C0 green; C8 and C10 red by name, 2 each;
//   C14 the card says at every reading that its clock was disturbed: 2, "at least half have an answer"; C15 it says so once and the pictures thrown away are not marked: 2; C17 it says so once (a control): green, 0 red;
//   C16 the page throws before it begins: "both pages drew", with its words
//
// Run: node tools/ship/flyRealCost-selfcheck.mjs      (about 100 s on the rig, as a peer job with no arguments; about 60 s here)
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { STATES } from "../../render/flyRealPose.mjs";
import { SAMPLES } from "../../ui/flyRealPace.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyRealCost-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`), t0 = performance.now(), sec = (s) => console.log(`\n${s}   [${((performance.now() - t0) / 1000).toFixed(1)} s]`);
const RIG = process.platform === "win32", readings = [];
/** A registered number: scored (held or missed) on the rig, printed as a reference everywhere else. */
const reading = (id, held, detail) => { readings.push([id, RIG ? (held ? "held" : "missed") : "reference", detail]); if (RIG) console.log(`  READ  ${id} ${held ? "HELD  " : "MISSED"}  ${detail}`); else say(`${id} is scored on the rig and this machine is ${process.platform}; reference reading, ${held ? "would hold" : "would miss"}: ${detail}`); };
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2), pct = (x) => `${(100 * x).toFixed(2)} percent`, sum = (l) => l.reduce((a, b) => a + b, 0);
const at = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; }, median = (l) => at(l, 0.5);

const BOUND = Object.freeze({ FD2: 5.7, FD3: 4, FD4: 10, FD5: [95, 20], FD6: 2 });
const PANEL = [420, 230], LARGE = RIG ? [1920, 1080] : [480, 270], SPAN_MS = 5000, SPANS = RIG ? 8 : 5, HOLD_MS = RIG ? 2000 : 1200, SIDE = 320;

sec("0. THE BOUNDS ARE THE REGISTER'S");
{
    const doc = fs.readFileSync(path.join(ENG, "docs/fly-real.md"), "utf8"), says = (id, s) => new RegExp(`^\\| ${id} \\|[^\\n]*${s.replace(/[.()]/g, "\\$&")}`, "m").test(doc);
    ok("the bounds read below are the ones docs/fly-real.md registered: half of today's fly's share of the thread, 4 and 10 ms on the card, 95 percent within 20 ms, 2 s to the first picture", says("FD1", "GTX 1080 and not in software") && says("FD2", `Over 40 s in the panel, a replay included`) && says("FD2", `at most ${BOUND.FD2} percent of the time`) && says("FD3", `(420 x 230) is at most ${BOUND.FD3} ms, the median`) && says("FD4", `(1920 x 1080) is at most ${BOUND.FD4} ms, the median`) && says("FD5", `${BOUND.FD5[0]} percent of the frames while it moves come within ${BOUND.FD5[1]} ms`) && says("FD6", `within ${BOUND.FD6.toFixed(1)} s of opening`));
}

const KINDS = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css" };
function serve() {
    const srv = http.createServer((q, s) => { const f = path.join(ENG, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(ENG + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); } s.writeHead(200, { "Content-Type": KINDS[path.extname(f)] || "application/octet-stream" }); s.end(q.method === "HEAD" ? undefined : fs.readFileSync(f)); });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r({ srv, origin: `http://${SECURE_HOST}:${srv.address().port}` })));
}
// before the page's own scripts: a stopwatch around every animation frame and timer it sets, a count of what it asks for and draws, the moment it says it is ready; and, on a box without a card, a card's name
const PROBE = (name) => {
    const P = window.__probe = { tasks: [], asked: 0, draws: 0, ready: null, begun: 0, finished: null, pictures: [], own: 0, lost: 0 }, timed = (f) => function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { P.tasks.push([t, performance.now() - t]); } };
    const raf = window.requestAnimationFrame.bind(window), later = window.setTimeout.bind(window); window.requestAnimationFrame = (f) => { P.asked++; return raf(timed(f)); }; window.setTimeout = (f, ...a) => later(typeof f === "function" ? timed(f) : f, ...a);
    let ready; Object.defineProperty(window, "__flyRealReady", { configurable: true, get: () => ready, set(v) { if (v === true && P.ready === null) P.ready = performance.now(); ready = v; } });
    const G = WebGL2RenderingContext.prototype, get = G.getParameter; if (name) G.getParameter = function (p) { return p === 0x9246 ? name : get.call(this, p); };
    // the first drawing order that goes to the page's canvas and not to a texture, and a fence of this gate's own behind it
    const bind = G.bindFramebuffer; G.bindFramebuffer = function (t, f) { if (t !== this.READ_FRAMEBUFFER) this.__into = f; return bind.call(this, t, f); };
    const behind = (gl) => { P.begun = performance.now(); const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const look = () => { if (gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED) P.finished = performance.now(); else later(look, 2); }; later(look, 0); };
    for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const g = G[n]; G[n] = function (...a) { P.draws++; const r = g.apply(this, a); if (!P.begun && !this.__into && this.canvas.id === "fly") behind(this); return r; }; }
};
// once it is ready: every picture gets a line of its own and a timer query from its first shadow to the canvas
const ATTACH = async () => {
    const f = window.__flyReal, S = f.stage, L = S.look, P = window.__probe, { createGpuTimerGL } = await import("/render/gpuTimerGL.mjs"); let queue = [], open = null;
    const T = createGpuTimerGL(L.renderer.getContext(), { ring: 1e6, maxPerFrame: 1, onFrame: (d) => { queue.shift().card = d.picture; } });
    for (const kind of ["live", "settle"]) { const g = L[kind]; L[kind] = (v, o) => { open = { kind, at: performance.now(), state: S.stats.state, source: S.stats.source, replay: f.replay, level: S.stats.level, beats: v.beats, awake: S.stats.wakes, card: null, lost: false }; P.pictures.push(open); T.begin("picture"); return g(v, o); }; }
    const show = L.show; L.show = (...a) => { const r = show(...a); if (open) { T.finish(); queue.push(open); open = null; } return r; };
    // the queries are read by this gate, now and then, and never by the page's frames: asking whether the clock was disturbed makes the page wait for the card
    P.read = () => { const t = performance.now(), was = T.stats().dropped; T.collect(); if (T.stats().dropped !== was) { for (const q of queue) q.lost = true; P.lost += queue.length; queue = []; } P.own += performance.now() - t; return queue.length; };
    return { timer: T.supported, size: [S.stats.width, S.stats.height], soft: f.soft, embed: f.embed, renderer: f.card.renderer, pictures: S.stats.pictures, ready: P.ready, begun: P.begun, finished: P.finished, load: f.loadMs, samples: L.size };
};
/** `k` pictures of a walk back to back, ended by reading a pixel back; `reps` times. The queries of the same pictures are read afterwards. */
const CLOCKS = ({ k, reps }) => { const S = window.__flyReal.stage, L = S.look, P = window.__probe, gl = L.renderer.getContext(), px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), out = []; for (let r = 0; r < reps; r++) { L.show(0); sync(); const from = P.pictures.length, t = performance.now(); for (let i = 0; i < k; i++) { L.live(S.viewOf(S.poser.poseOf("walk", 2 + (r * k + i) / 60))); L.show(0); } sync(); out.push({ watch: (performance.now() - t) / k, from, to: P.pictures.length }); } return out; };

const require_ = createRequire(import.meta.url), { chromium, from: pwFrom } = resolvePlaywright(require_), skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) { sec("1. WHICH BROWSER REACHES THE CARD"); say("no browser on this box, so nothing below is READ: " + skip); }
else {
    sec("1. WHICH BROWSER REACHES THE CARD");
    const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args)); for (const p of probes) say(`${p.rung.name}: ${p.renderer || p.err || "no WebGL2"}`);
    const renderer = (won || probes[0]).renderer, card = !!won && !SOFT.test(renderer), disguise = card ? "" : "a program in place of a graphics card, told to the page as a card by this gate";
    reading("FD1", card && /GTX 1080/.test(renderer), `${renderer || "nothing"} (${rung.name})`);
    if (RIG && !card) say("without the card nothing below is read: FD2 to FD6 are NOT READ");
    else {
        const { srv, origin } = await serve(), args = [...(card ? rung.args : webglLaunchArgs().args), "--enable-webgl-developer-extensions"];
        /** A browser that has never seen the page, the page with its probe, and what it complained of. A complaint alone does not end the wait at once (15 s more to draw): the rows that read `wrong` name it. */
        const visit = async (where, [w, h], f) => {
            const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args }); try {
                const ctx = await b.newContext({ viewport: { width: w, height: h } }); await ctx.addInitScript(PROBE, disguise); const page = await ctx.newPage(), wrong = [];
                page.on("pageerror", (e) => wrong.push(String(e.message).slice(0, 200))); page.on("console", (m) => { if (m.type() === "error") wrong.push(m.text().slice(0, 200)); }); page.on("request", (r) => { const u = r.url(); if (!u.startsWith(origin) && !/^(data|blob|about):/.test(u)) wrong.push("outside: " + u.slice(0, 120)); }); page.on("response", (r) => { if (r.status() >= 400) wrong.push(`${r.status()} ${new URL(r.url()).pathname}`); });
                await page.goto(origin + where); const T = performance.now(); let bad = 0; for (;;) { const s = await page.evaluate(() => [window.__flyRealReady === true, window.__flyReal ? window.__flyReal.why : "", location.pathname]).catch((e) => [false, String(e.message), ""]); if (s[0]) break; if (wrong.length && !bad) bad = performance.now(); if (s[1] || s[2] === "/fly-avatar.html" || (bad && performance.now() - bad > 15000) || performance.now() - T > 60000) throw new Error(`${where} did not draw: ${[s[1], s[2], ...wrong].join(" | ").slice(0, 250)}`); await sleep(50); }
                await sleep(400); const page0 = await page.evaluate(ATTACH), cdp = await ctx.newCDPSession(page); await cdp.send("Performance.enable", { timeDomain: "timeTicks" });
                const metrics = async () => { const { metrics: m } = await cdp.send("Performance.getMetrics"), g = (n) => m.find((x) => x.name === n).value; return { t: g("Timestamp"), task: g("TaskDuration"), script: g("ScriptDuration"), heap: g("JSHeapUsedSize") }; };
                return await f({ page, page0, metrics, wrong, look: () => page.evaluate(() => { const P = window.__probe; P.read(); return { now: performance.now(), own: P.own, seen: P.pictures.length, asked: P.asked, draws: P.draws, lost: P.lost, stats: { ...window.__flyReal.stats } }; }), pictures: () => page.evaluate(() => { const P = window.__probe; P.read(); return { pictures: P.pictures, tasks: P.tasks }; }) });
            } finally { await b.close(); }
        };
        /** The two clocks on the same pictures: { query, watch, believed }. */
        const clocks = async (v, k, reps) => { const runs = await v.page.evaluate(CLOCKS, { k, reps }); let all = []; const of = (r) => all.slice(r.from, r.to); for (let i = 0; i < 40; i++) { await sleep(150); all = (await v.pictures()).pictures; if (runs.every((r) => of(r).every((p) => p.card !== null || p.lost))) break; } const whole = runs.filter((r) => of(r).every((p) => p.card !== null)), query = whole.length ? median(whole.map((r) => sum(of(r).map((p) => p.card)) / (r.to - r.from))) : NaN, watch = median(runs.map((r) => r.watch)); return { query, watch, n: k * reps, believed: Number.isFinite(query) && query > 0 && query <= 2 * watch && query >= watch / 2 }; };
        const told = (c) => `the query says ${f2(c.query)} ms a picture and the stopwatch ${f2(c.watch)} (${c.n} pictures back to back), so ${c.believed ? "the query is believed" : "the query is NOT believed and the stopwatch is read"}`;

        const panel = () => visit("/fly-real.html?embed=1", PANEL, async (v) => {
            const from = await v.look(), T = performance.now(), m0 = await v.metrics(), spans = []; for (let i = 0; i < SPANS; i++) { await sleep(Math.max(0, T + (i + 1) * SPAN_MS - performance.now())); spans.push(await v.look()); }
            const m1 = await v.metrics(), to = spans[SPANS - 1], { pictures, tasks } = await v.pictures(), inside = pictures.filter((p) => p.at >= from.now && p.at < to.now), wall = to.now - from.now, c = await clocks(v, RIG ? 60 : 2, RIG ? 5 : 2);
            const own = sum(tasks.filter(([t]) => t >= from.now && t < to.now).map(([, d]) => d)), task = 1000 * (m1.task - m0.task) - (to.own - from.own), live = inside.filter((p) => p.kind === "live"), i0 = pictures.indexOf(inside[0]), gaps = inside.map((p, i) => [p, pictures[i0 + i - 1]]).filter(([p, q]) => q && p.kind === "live" && p.awake === q.awake).map(([p, q]) => p.at - q.at);
            const share = (a, b) => sum(tasks.filter(([t]) => t >= a && t < b).map(([, d]) => d)) / (b - a);
            return { v, from, to, m1, wall, inside, live, own, task, gaps, c, shares: spans.map((l, i) => share(i ? spans[i - 1].now : from.now, l.now)) };
        });
        const large = () => visit("/fly-real.html", [LARGE[0] + SIDE, LARGE[1]], async (v) => {
            const marks = []; for (const s of STATES) { const a = await v.page.evaluate((x) => { window.__flyReal.hold(x); return performance.now(); }, s); await sleep(HOLD_MS); marks.push([s, a, (await v.look()).now]); }
            const { pictures } = await v.pictures(), by = marks.map(([s, a, b]) => ({ state: s, live: pictures.filter((p) => p.kind === "live" && p.at >= a && p.at < b && p.state === s) }));
            await v.page.evaluate(() => window.__flyReal.hold("freeze")); const T = performance.now(); let s; do { await sleep(100); s = await v.look(); } while (!(s.stats.state === "freeze" && s.stats.asleep && s.stats.samples === SAMPLES) && performance.now() - T < 60000); await sleep(100); const a = await v.look(); await sleep(2000); const b = await v.look(), c = await clocks(v, RIG ? 30 : 2, RIG ? 3 : 1);
            return { v, by, stopped: s.stats.asleep && s.stats.samples === SAMPLES, a, b, c, settle: pictures.filter((p) => p.kind === "settle") };
        });
        try {
            // on the rig one after the other; here the numbers are only references, so side by side
            const [P, L] = RIG ? [await panel(), await large()] : await Promise.all([panel(), large()]), cards = (l) => l.map((p) => p.card).filter((x) => x !== null), who = (v) => `${v.page0.size.join(" x ")}, drawn by ${v.page0.renderer.slice(0, 90)}`;
            const clean = (v, size, embed) => v.page0.embed === embed && v.page0.soft === false && v.page0.size.join() === size.join() && v.wrong.length === 0 && (!card || v.page0.renderer === renderer), twice = (v, l) => l.seen > 0 && l.seen === l.stats.pictures - v.page0.pictures, answered = (l) => l.filter((p) => p.card !== null || p.lost).length >= 0.95 * l.length && cards(l).length >= 0.5 * l.length, heard = (l) => `${cards(l).length} of ${l.length}, ${l.filter((p) => p.lost).length} thrown away because that clock was disturbed`;

            sec(`2. THE PANEL FOR ${(P.wall / 1000).toFixed(0)} s`);
            ok("the avatar's own page drew at 420 x 230, on the path for a card, with no error, nothing missing and nothing from outside", clean(P.v, PANEL, true), [who(P.v), ...P.v.wrong].join(" | "));
            ok("every picture is counted twice, by this gate and by the page, and the counts are the same", twice(P.v, P.to), `${P.to.seen} and ${P.to.stats.pictures - P.v.page0.pictures}; ${P.live.length} of a moving fly and ${P.inside.length - P.live.length} of a still one in the window`);
            const { ready, begun, finished } = P.v.page0; ok("the page said it was ready only when its first picture was finished, by a fence of this gate's own", finished !== null && begun > 0 && ready >= finished - 20, `asked for after ${f2(begun / 1000)} s, finished after ${f2(finished / 1000)}, ready after ${f2(ready / 1000)}`);
            const plays = P.inside.filter((p) => p.source === "replay"); ok("the automatic replay ran inside the window, as today's fly's does after twenty idle seconds, and so did a cleaning", plays.length > 0 && plays.every((p) => p.replay === plays[0].replay && p.replay !== "") && P.inside.some((p) => p.state === "groom" && p.source === "idle"), `${plays.length ? plays[0].replay : "none"}: ${plays.length} pictures over ${plays.length ? f1((plays[plays.length - 1].at - plays[0].at) / 1000) : 0} s`);
            const busy = P.to.stats.busyMs - P.from.stats.busyMs; ok("the two counts of the thread fit: the browser's holds this gate's, and this gate's holds the page's own", P.task >= 0.9 * P.own && P.own >= 0.98 * busy && busy > 0, `${f1(P.task)}, ${f1(P.own)} and ${f1(busy)} ms`);
            if (P.v.page0.timer) ok("nineteen in twenty of the pictures have an answer from the card's clock or were thrown away because that clock was disturbed, and at least half have an answer", answered(P.inside), heard(P.inside)); else say("this browser has no timer query, so the stopwatch is read");
            say(`the thread's share in each ${SPAN_MS / 1000} s, by this gate's count: ${P.shares.map((x) => (100 * x).toFixed(1)).join(", ")} percent; the page holds ${(P.m1.heap / 1048576).toFixed(0)} MB of script memory; fineness level ${P.to.stats.level} at the end`);
            say(`the card was busy with it ${pct(sum(cards(P.inside)) / P.wall)} of the time; a light sample of a still fly takes it ${f2(median(cards(P.inside.filter((p) => p.kind === "settle"))))} ms`); say(told(P.c));

            sec(`3. THE LARGER VIEW, ${LARGE.join(" x ")}`);
            ok("the larger view drew at the size asked for, on the path for a card, with no error, nothing missing and nothing from outside", clean(L.v, LARGE, false), [who(L.v), ...L.v.wrong].join(" | "));
            ok("each state that moves was seen moving, and the frozen fly was not", L.by.every((r) => (r.state === "freeze" ? r.live.length <= 60 : r.state === "rest" || r.live.length > 0)), L.by.map((r) => `${r.state} ${r.live.length}`).join(", "));
            ok("when the frozen fly's average is finished the page asks for no frame at all for 2 s, and gives no drawing order", L.stopped && L.a.asked === L.b.asked && L.a.draws === L.b.draws && L.a.seen === L.b.seen && twice(L.v, L.b), `${L.b.asked - L.a.asked} frames asked for, ${L.b.draws - L.a.draws} drawing orders, after ${L.a.asked} and ${L.a.draws}`);
            const moving = L.by.flatMap((r) => r.live); if (L.v.page0.timer) ok("nineteen in twenty of its moving pictures have an answer from the card's clock or were thrown away with it, and at least half have an answer", answered(moving), heard(moving));
            say(`by state, the median on the card: ${L.by.filter((r) => r.live.length).map((r) => `${r.state} ${f2(median(cards(r.live)))}`).join(", ")} ms; fineness levels ${[...new Set(moving.map((p) => p.level))].join(", ")}; a light sample ${f2(median(cards(L.settle)))} ms`); say(told(L.c));

            sec("4. THE READINGS");
            const share = Math.max(P.own, P.task) / P.wall, near = P.gaps.filter((g) => g <= BOUND.FD5[1]).length / P.gaps.length, first = Math.max(ready, finished) / 1000, one = P.c.believed ? median(cards(P.live)) : P.c.watch, big = L.c.believed ? median(cards(moving)) : L.c.watch, by = (c) => (c.believed ? "timer query" : "stopwatch, back to back");
            reading("FD2", 100 * share <= BOUND.FD2, `${pct(share)} of ${f1(P.wall / 1000)} s (the browser counts ${pct(P.task / P.wall)}, this gate ${pct(P.own / P.wall)}); the bound is ${BOUND.FD2}`);
            reading("FD3", one <= BOUND.FD3, `${f2(one)} ms, the median of ${P.live.length} moving pictures at 420 x 230 (${by(P.c)}; nineteen in twenty under ${f2(at(cards(P.live), 0.95))}); the bound is ${BOUND.FD3}`);
            reading("FD4", big <= BOUND.FD4, `${f2(big)} ms, the median of ${moving.length} moving pictures at ${LARGE.join(" x ")} (${by(L.c)}; nineteen in twenty under ${f2(at(cards(moving), 0.95))}); the bound is ${BOUND.FD4}`);
            reading("FD5", 100 * near >= BOUND.FD5[0], `${pct(near)} of ${P.gaps.length} moving pictures came within ${BOUND.FD5[1]} ms of the one before (median ${f1(median(P.gaps))}, nineteen in twenty under ${f1(at(P.gaps, 0.95))}, the longest ${f1(Math.max(...P.gaps))}); the bound is ${BOUND.FD5[0]} percent`);
            reading("FD6", first <= BOUND.FD6, `${f2(first)} s from the start of the navigation to the first finished picture (the model was in memory ${f2(P.v.page0.load / 1000)} s after the page's script began); the larger view, in a browser of its own, ${f2(L.v.page0.ready / 1000)} s; the bound is ${BOUND.FD6}`);
            REPORT.table("the panel, 420 x 230", ["what", "value"], [["seconds watched", +f1(P.wall / 1000)], ["moving pictures", P.live.length], ["thread, percent (browser)", +(100 * P.task / P.wall).toFixed(2)], ["thread, percent (gate)", +(100 * P.own / P.wall).toFixed(2)], ["card, ms, median", +f2(one)], ["gaps within 20 ms, percent", +(100 * near).toFixed(1)], ["first picture, s", +f2(first)]]);
            REPORT.table(`the larger view, ${LARGE.join(" x ")}`, ["state", "moving pictures", "card, ms, median"], L.by.map((r) => [r.state, r.live.length, +f2(median(cards(r.live)) || 0)]));
        } catch (e) { ok("both pages drew on the path for a card and could be watched to the end", false, String((e && e.message) || e).slice(0, 300)); } finally { srv.close(); }
    }
}
const secs = (performance.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${readings.length} readings, ${secs.toFixed(1)} s)`);
await exitCleanly(fails ? 1 : 0);
