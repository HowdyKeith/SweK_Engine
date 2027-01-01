#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealHaze-selfcheck.mjs -- 2027-01-01 -- the lifelike fly in the air, whose wings are drawn as a layer of half the size, and its model's worker, which begins before the page is busy
// (registered first: docs/fly-real-flight.md, rows RA1 to RA4 and RB1; the rows of a real card are read by flyRealCost-selfcheck.mjs).
// Run: node tools/ship/flyRealHaze-selfcheck.mjs (about a minute without a card). SWEK_HAZE_PART=1..4: that part alone, for the planted faults.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), t0 = performance.now(), only = process.env.SWEK_HAZE_PART || ""; let fails = 0, passes = 0;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
console.log("flyRealHaze-selfcheck -- a flying fly's wings as a layer of half the size, and a worker that begins first"); const { chromium, how } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason({ chromium, how }); if (why) { console.log(`  SKIP  ${why}`); process.exit(0); }
const KINDS = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css" };
// "x-as": "alone" serves the page without the file of what shines back (docs/fly-real-first-picture.md), so that the card's side has as much to do as when RB1 was registered; "nowait" the same and without its wait for the worker; "mute" a worker that never says that it has begun
const NOWAIT = [/if \(first\) \{ await Promise\.race[^\n]*performance\.mark\("fly:begun"\); \}/, ""], MUTE = ["self.postMessage({ begun: true });", ""], swap = (text, [a, b]) => { const out = text.replace(a, b); if (out === text) throw new Error(`the gate could not find ${a}`); return out; };
const srv = http.createServer((q, s) => {
    const p = decodeURIComponent(new URL(q.url, "http://x").pathname), as = q.headers["x-as"] || ""; if (p === "/lab.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>lab</title><body>"); }
    const f = path.join(ENG, p); if (!f.startsWith(ENG + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
    let b = fs.readFileSync(f); if (/^(nowait|alone)$/.test(as) && p === "/render/flyRealRoom.bin") { s.writeHead(404); return s.end("no"); } if (as === "nowait" && p === "/fly-real.html") b = swap(String(b), NOWAIT); if (as === "mute" && p === "/render/flyRealWorker.mjs") b = swap(String(b), MUTE); s.writeHead(200, { "Content-Type": KINDS[path.extname(f)] || "application/octet-stream" }); s.end(b);
}); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const origin = `http://127.0.0.1:${srv.address().port}`;
const CARD = () => { const P = WebGL2RenderingContext.prototype, g = P.getParameter; P.getParameter = function (x) { return x === 37446 ? "ANGLE (a card, for a gate)" : g.call(this, x); }; };
const visit = async (url, f, { a, as = "", card = false, w = 420, h = 230 } = {}) => { const b = await chromium.launch({ headless: true, executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }), wrong = []; try { const c = await b.newContext({ viewport: { width: w, height: h }, extraHTTPHeaders: as ? { "x-as": as } : {} }), p = await c.newPage(); p.setDefaultTimeout(150000); p.on("pageerror", (e) => wrong.push(String(e.message).slice(0, 200))); if (card) await p.addInitScript(CARD); if (card) await p.addInitScript(() => { const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (...a) { this.addEventListener("message", ({ data }) => { if (data.ms) window.__began = data.ms.began - performance.timeOrigin; }); return post.apply(this, a); }; }); await p.goto(origin + url); return { ...(await f(p, a)), wrong }; } finally { await b.close(); } };
const part = async (id, name, f) => { if (only && only !== id) return; const rows = [], s0 = performance.now(), row = (n, ok, d = "") => rows.push([n, ok, d]); try { await f(row); } catch (e) { row("this part ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); } console.log(`\n${id}. ${name}   [${((s0 - t0) / 1000).toFixed(1)} to ${((performance.now() - t0) / 1000).toFixed(1)} s]`); for (const [n, ok, d] of rows) { if (ok) passes++; else fails++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); } };

/** In the page: two looks at the same fly, one that may use the layer and one that may not, and the numbers between their pictures. */
const LAB = async ({ W, H, shots, settle }) => {
    const [{ loadParts }, { createLook }, { makeRig }, { makePoser }, { VIEWS, cameraOf, finenessOf }] = await Promise.all(["/ui/flyRealStage.mjs", "/render/flyRealLook.mjs", "/render/flyRealRig.mjs", "/render/flyRealPose.mjs", "/ui/flyRealPace.mjs"].map((x) => import(x)));
    const parts = await loadParts(), rig = makeRig(parts.rig), poser = makePoser(rig), wings = { left: rig.index.wing_left, right: rig.index.wing_right }, out = [];
    const make = (mist) => { const canvas = document.createElement("canvas"), l = createLook({ canvas, parts, bodies: rig.n, wingBodies: wings, mist }); l.resize(W, H, finenessOf(W, H, 0).scale); return l; }, on = make(true), off = make(false);
    const shot = (l, v, n = 0, whole = false) => { const g = l.renderer.getContext(), a = new Uint8Array(W * H * 4); l.restart(); l.live(v, { full: whole }); const used = l.layered; for (let i = 0; i < n; i++) l.settle(v); l.show(n ? 1 : 0); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); return { a, used }; };
    for (const { state, t, full = true, whole = false } of shots) {
        const q = poser.poseOf(state, t), viewOf = (beats) => { const p = poser.partsOf({ ...q, beats }); return { ...p, ...cameraOf(VIEWS.whole, W / H, p.lift, rig.size), turn: 0, ground: [p.slide, 0], spread: 3.4, sharp: 0 }; }, v = viewOf(q.beats), A = shot(on, v, 0, whole), B = shot(off, v, 0, whole), r = { state, t, beats: q.beats.length, fan: v.fan, used: [A.used, B.used], differ: 0 }; for (let i = 0; i < A.a.length; i++) if (A.a[i] !== B.a[i]) r.differ++; out.push(r);
        if (settle && /walk|flight/.test(state)) { const C = shot(on, v, 2), D = shot(off, v, 2); r.still = 0; for (let i = 0; i < C.a.length; i++) if (C.a[i] !== D.a[i]) r.still++; }
        if (!A.used || !full) continue;
        const few = shot(off, viewOf(q.beats.filter((_, i) => i % 2 === 0))), mask = on.cover(v, { wings: true }), solid = on.cover(v), rim = new Uint8Array(W * H), sum = [0, 0]; let n = 0; const far = (x, y, i) => (Math.abs(x[4 * i] - y[4 * i]) + Math.abs(x[4 * i + 1] - y[4 * i + 1]) + Math.abs(x[4 * i + 2] - y[4 * i + 2])) / 3, most = (i) => Math.max(...[0, 1, 2].map((k) => Math.abs(A.a[4 * i + k] - B.a[4 * i + k])));
        for (let i = 0; i < W * H; i++) if (mask[i] && !solid[i]) { n++; sum[0] += far(A.a, B.a, i); sum[1] += far(few.a, B.a, i); }
        for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) { const i = y * W + x; if (solid[i] !== solid[i + 1] || solid[i] !== solid[i + W]) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) rim[i + j * W + k] = 1; }
        const ds = []; for (let i = 0; i < W * H; i++) if (rim[i]) ds.push(most(i)); ds.sort((a, b) => a - b); let out9 = 0, off9 = 0; for (let i = 0; i < W * H; i++) if (!mask[i] && !rim[i]) { out9++; if (most(i) > 2) off9++; }
        Object.assign(r, { dots: n, layer: sum[0] / n, sixteen: sum[1] / n, rim: ds.length, p99: ds[Math.floor(0.99 * ds.length)], inside: off9 / out9 });
    } return { rows: out };
};
const lab = (a) => visit("/lab.html", (p) => p.evaluate(LAB, a), {}), marks = (p) => p.evaluate(() => Object.fromEntries(performance.getEntriesByType("mark").filter((m) => m.name.startsWith("fly:")).map((m) => [m.name.slice(4), Math.round(m.startTime)])));
const until = (p, f, a) => p.waitForFunction(f, a, { polling: 60 });

// the parts that read times go first and nearly alone; then the pictures, which only take long
await part("3", "WHO GOES FIRST: THE MODEL'S WORKER OR THE CARD", async (row) => {
    const start = (as) => visit("/fly-real.html?embed=1", async (p) => { await p.waitForFunction(() => window.__flyRealReady === true, null, { polling: 30 }); return { ...(await marks(p)), began: await p.evaluate(() => Math.round(window.__began)) }; }, { as, card: true }), now = await start("alone"), was = await start("nowait"), mute = await start("mute");
    // RB1 asked for half a second, and got 1.2 s when it was read (docs/fly-real-flight.md). Since the page waits for the file of what shines back, a worker can begin in that wait too, file or no file, and how much the page's own wait brings hangs on how busy the computer is: 0.3 to 0.9 s here. So this row holds the
    // order, by the worker's own clock: with the wait it has begun before the card is asked for, without it only after the card's side is made
    row("!! RB1's order: the worker has begun before the page asks for the card, and the card's side is made after that; without the page's wait it begins only after both", now.begun <= now.card && now.card <= now.context && now.begun - now.script < 1000 && now.began <= now.card && was.began > was.context, `by its own clock at ${now.began} and ${was.began} ms; the model there at ${now.model} and ${was.model}; begun ${now.begun}, the card asked for ${now.card}, its side ${now.context}`);
    row("a worker that never says so is waited for a quarter of a second and no longer", mute.begun - mute.script >= 200 && mute.begun - mute.script < 1500 && mute.shown > 0, `${mute.begun - mute.script} ms`); row("no page raised an error", ![now, was, mute].some((x) => x.wrong.length), [now, was, mute].flatMap((x) => x.wrong).join());
});
const PICTURES = [
    () => part("1", "WHAT DOES NOT USE THE LAYER IS AS IT WAS", async (row) => {
        const [{ rows, wrong }, small] = await Promise.all([lab({ W: 1280, H: 720, settle: true, shots: [["rest", 0.5], ["walk", 1.1], ["sing", 0.9], ["takeoff", 0.05], ["flight", 1.3], ["rest", 0.5], ["flight", 1.3, true]].map(([state, t, whole]) => ({ state, t, whole, full: false })) }), lab({ W: 420, H: 230, shots: [{ state: "flight", t: 1.3 }] })]), say = rows.map((r) => `${r.state} ${r.differ}${r.still === undefined ? "" : " and still " + r.still}`).join(", "), by = Object.fromEntries(rows.slice(0, 5).map((r) => [r.state, r]));
        row("!! RA1 (a hard row): a moving fly that rests, walks, sings or is only about to beat its wings is to the last bit the one drawn without the layer", ["rest", "walk", "sing", "takeoff"].every((s) => by[s].differ === 0 && !by[s].used[0]), say); row("!! RA1: and so is the still picture, right after a moving one that used the layer too", by.walk.still === 0 && by.flight.still === 0 && by.flight.used[0] && by.flight.differ > 1000, say); row("an ordinary picture right after one with the layer is untouched too, and a flying fly asked for in full is drawn without it", rows[5].differ === 0 && !rows[6].used[0] && rows[6].differ === 0, say); row("the page raised no error", !wrong.length, wrong.join());
        row("the small panel draws a flying fly as it did", !small.rows[0].used[0] && small.rows[0].differ === 0 && small.rows[0].fan === 1, JSON.stringify(small.rows[0]));
    }),
    () => part("2", "THE LAYER AT 1920 x 1080", async (row) => {
        const r = await Promise.all([["flight", 1.3], ["flight", 4.1]].map(([state, t]) => lab({ W: 1920, H: 1080, shots: [{ state, t }] }))), rows = r.flatMap((x) => x.rows), say = (f) => rows.map(f).join(", ");
        row("a fly in the air is drawn with it, all 32 copies, and without it where it is not wanted", rows.every((x) => x.used[0] && !x.used[1] && x.beats === 32), JSON.stringify(rows.map((x) => x.used)));
        row("!! RA2: over the wings' dots the mean difference is at most 0.6 of 255, and a quarter of what 16 copies differ", rows.every((x) => x.dots > 3e5 && x.layer <= 0.6 && x.layer > 0 && x.layer <= x.sixteen / 4), say((x) => `${x.layer.toFixed(2)} against ${x.sixteen.toFixed(2)}`));
        row("and as it is now a quarter of 255ths: the layer lies where the wings are", rows.every((x) => x.layer <= 0.28), say((x) => x.layer.toFixed(3)));
        row("!! RA3: no seam along the body: of the dots within 4 of its outline 99 in 100 differ by at most 10 of 255", rows.every((x) => x.rim > 2e4 && x.p99 <= 10), say((x) => `${x.p99}`)); row("where there is neither wing nor rim 999 of 1000 dots differ by at most 2 of 255", rows.every((x) => x.inside < 1e-3), say((x) => `${(1000 * x.inside).toFixed(2)} in 1000 by more`)); row("the page raised no error", r.every((x) => !x.wrong.length));
    }),
    () => part("4", "THE PAGE AT 1280 x 720", async (row) => {
        const r = await visit("/fly-real.html", async (p) => {
            await until(p, () => window.__flyRealReady === true); const look = () => p.evaluate(() => ({ state: __flyReal.stage.stats.state, layered: __flyReal.stage.stats.layered, programs: __flyReal.stage.look.info.programs, settled: __flyReal.stage.look.samples > 0, size: __flyReal.stage.look.size })); const a = await look(); await until(p, () => __flyReal.stage.look.samples > 0); const s = await look();   // s: the fly at rest is being drawn sharper, which has one program of its own and may begin after a
            await p.evaluate(() => __flyReal.hold("flight")); await until(p, () => __flyReal.stage.stats.state === "flight" && __flyReal.stage.stats.layered); const b = await look(); await p.evaluate(() => __flyReal.hold("walk")); await until(p, () => __flyReal.stage.stats.state === "walk" && !__flyReal.stage.stats.layered && __flyReal.stage.stats.t > 1.5); return { a, s, b, c: await look() };
        }, { card: true, w: 1280, h: 720 });
        row("the page's fly is drawn with the layer once it flies, and without it when it walks again", !r.a.layered && r.b.layered && !r.c.layered, JSON.stringify(r)); row("!! RA4: its first picture in the air needs no program that was not there before the first picture of all", r.s.programs >= 10 && (r.a.programs === r.s.programs || (!r.a.settled && r.a.programs === r.s.programs - 1)) && r.b.programs === r.s.programs, `${r.a.programs}${r.a.settled ? "" : " and the one of the sharper picture at rest"}, and ${r.b.programs}`); row("the page raised no error", !r.wrong.length, r.wrong.join());
    }),
]; await Promise.all(PICTURES.map((f) => f()));
srv.close(); console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${((performance.now() - t0) / 1000).toFixed(1)} s)`); process.exitCode = fails ? 1 : 0;

// Faults put in one at a time, 2027-01-01, 26 of them, each in a copy of the tree. RED, 23: the layer used for any beating wing, never used, or used in the small panel; the copies not hidden in the sharp picture, or hidden afterwards, or the body hidden afterwards; no depth under the haze, the nearest
// depth only, or the haze taken whatever its depth; half a dot to the side; no mixing on the rim; the haze not dimming what is behind it; sixteen copies in the layer; the picture on show the one without wings, or the layer shown for the next picture too; its programs not made ready; a picture told to
// be full using it; the stage not saying so; the worker never saying that it begins, or the stage not passing it on; the page not waiting, waiting for ever, or waiting for the model. Two of these (half a dot, told to be full) went by unseen at first; the rows for them are mine, not registered.
// NOT told apart, 3: the nearest neighbour alone in place of the four (0.20 of 255 from the sharp picture, as the four are: it is as good here); the background, or the renderer's own clearing, not put back after the haze (three.js clears before any scene with a background colour, and in this view the
// ground fills the picture).
// 2027-01-01, later: the RA4 row read 9 and 10 on a busy computer. The tenth is the program that draws a fly at rest sharper (found by listing both), which may begin after the page says it is ready; the row now waits for it and counts it apart. Later still: it can also be there already while the page does not yet say it is at rest; both are allowed until it says so, and neither after. The rehearsal of the layer left out again -> 1 red, RA4.
