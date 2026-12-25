// WebGLEngine/tools/ship/orreryPost-selfcheck.mjs -- v4273, WebGPU route since Level 11
//
// GRADES ui/orreryPost.mjs -- gfx/device.js's FIRST NON-DEMO CONSUMER -- BY ATTACHING IT IN A REAL BROWSER.
//
// *** AND THE CONSUMER FOUND SOMETHING THE CENSUS COULD NOT. *** v4269 counted how many shader modules could
// travel to WebGPU. v4271 rendered one on both backends and diffed the frames. Neither asked whether the API
// could carry what a post effect NEEDS, and it cannot: gfx/device.js's WebGPU pass.texture was `() => {}`.
// Measured before it was changed -- the pipeline built without throwing, the call ran, nothing was bound.
// A post-processing effect samples a source texture by definition, so that backend could carry a texture-free
// render and no post effect at all, silently, while WebGL2 carried both.
//
// That is what "find the consumer first" buys, and it is the thing three rounds of counting and diffing missed.
"use strict";

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs, holdFrames, heldFrames } from "./playwrightResolve.mjs";
// rig run 13: section 3 draws through BOTH routes and diffs them, so it launches with PARITY_ARGS -- on Keith's rig ANGLE on
// SwiftShader leaves WebGPU with no adapter at all (realGpuRun's GL table), and the page fell to its WebGL2 route
import { PARITY_ARGS } from "./webgpuHarness.mjs";
import { EFFECTS, TEXTURE_CAPABLE_BACKENDS, postSkipReason } from "../../ui/orreryPost.mjs";
import { UV_CONVENTION } from "../../render/badTvDevicePass.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (label, cond, detail) => {
    if (!cond) fails++;
    console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`);
};
const report = (s) => console.log(`  ----  ${s}`);
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

console.log("\n1. THE STAGE DEGRADES INSTEAD OF THROWING, BECAUSE THE 2D ORRERY IS THE PRODUCT");
{
    ok("postSkipReason names the missing document rather than crashing",
        /no document/.test(postSkipReason({ document: null }) || ""), postSkipReason({ document: null }));
    ok("  and names the missing backends", /neither WebGPU nor WebGL2/.test(
        postSkipReason({ document: {}, backends: { webgpu: false, webgl2: false } }) || ""));
    ok("  and passes when a backend exists",
        postSkipReason({ document: {}, backends: { webgpu: false, webgl2: true } }) === null);
    const src = read("ui/orreryPost.mjs");
    ok("*** the null (recording) backend is REFUSED, not accepted as success ***",
        /backend === "null"/.test(src) && /nothing would be drawn/.test(src),
        "gfx/device.js falls back to a recorder that draws nothing -- right for a test, a regression on a page");
    ok("  and makeOrreryPost returns a reason rather than throwing", /return \{ ok: false, reason:/.test(src));
    report("the 2D drawing is what the orrery IS. This stage is an addition, so every failure path has to " +
        "leave the page exactly as good as it was.");
}

console.log("\n2. THE CONSTRAINT THE CONSUMER DISCOVERED, AND WHAT Level 11 DID ABOUT IT");
{
    const dev = read("gfx/device.js");
    // v4273..v4296: pass.texture on WebGPU refused by name. Level 11: it binds. The history stays checkable --
    // the refusal must be GONE and the binding must be DERIVED from the shader, not typed.
    ok("*** gfx/device.js's WebGPU texture bind no longer refuses ***", !/cannot bind textures yet/.test(dev),
        "it was `() => {}` before v4273 and a refusal by name until Level 11");
    ok("  bindings are read from the WGSL with parseBindings and the bind group is built from them",
        /parseBindings\(/.test(dev) && /texBindings/.test(dev) && /createBindGroup/.test(dev));
    ok("  the WebGL2 backend binds too, so both routes carry a post effect",
        /activeTexture/.test(dev) && /uniform1i/.test(dev));
    ok("the post stage's capable list DERIVES from the device's CAPABILITIES table and names both backends",
        TEXTURE_CAPABLE_BACKENDS.includes("webgpu") && TEXTURE_CAPABLE_BACKENDS.includes("webgl2"), TEXTURE_CAPABLE_BACKENDS.join(", "));
    const src = read("ui/orreryPost.mjs");
    const codeOf = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");
    const srcCode = codeOf(src);
    ok("  and asks gfx/device.js for one BY THE OPTION NAME IT ACTUALLY READS",
        /backend: wanted/.test(srcCode) && !/backends\s*:/.test(srcCode),
        "the first draft passed the plural form, which requestDevice does not read -- it takes `backend` or `prefer`");
    ok("CONTROL: the plural form IS present in the file, just not in its code",
        /backends/.test(src) && !/backends\s*:/.test(srcCode),
        "so the comment-stripping is doing work rather than passing vacuously");
    ok("  and that option name is the one in requestDevice", /opts\.backend \? \[opts\.backend\]/.test(codeOf(dev)),
        "checked against the callee rather than remembered");
    ok("  a backend without the capability is still refused with the reason attached",
        /cannot bind textures in gfx\/device\.js/.test(src) && /CAPABILITIES\[device\.backend\]/.test(srcCode));
    ok("  and the stage no longer pins webgl2 by name", !/TEXTURE_CAPABLE_BACKENDS\[0\]/.test(srcCode));
    report("v4273 wrote this section to hold a refusal in place. Level 11 turned it around: the same lines now hold " +
        "the binding in place, and section 3 draws through BOTH routes and diffs them.");
}

console.log("\n3. ATTACH IT IN A BROWSER AND DRAW");
{
    const requireFn = createRequire(import.meta.url);
    const pw = resolvePlaywright(requireFn);
    if (!pw.chromium || !fs.existsSync(HEADLESS_SHELL)) {   // v4778 rig: `!pw` is never true -- resolvePlaywright returns an object
        // v4778 rig: this branch never ran (its guard could not fire), so it was never noticed that it counted nothing
        console.log("  SKIP  no browser available here -- " + (browserSkipReason(pw.chromium, pw.from, HEADLESS_SHELL) || "no headless shell")); fails++;
        report("*** NOT A PASS. *** Sections 1 and 2 read source. Only this one attaches the stage to a real " +
            "device, and 'the first consumer works' is the entire claim of the round.");
    } else {
        const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html" };
        const srv = http.createServer((q, s) => {
            let u = decodeURIComponent(String(q.url).split("?")[0]);
            if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>o</title>"); }
            const f = path.join(ENG, u);
            if (!f.startsWith(ENG) || !fs.existsSync(f)) { s.writeHead(404); return s.end("no"); }
            s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
            s.end(fs.readFileSync(f));
        });
        await new Promise((r) => srv.listen(0, "127.0.0.1", r));
        const browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...PARITY_ARGS] });
        const page = await browser.newPage();
        const errs = [];
        page.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
        await page.goto(`http://127.0.0.1:${srv.address().port}/`);
        const runOne = async (attach) => await page.evaluate(async (attach) => {
            const { makeOrreryPost, EFFECTS } = await import("/ui/orreryPost.mjs");
            const { drawSystem } = await import("/ui/orreryDraw.js");
            const { buildOrrery } = await import("/world/orrery.mjs");
            const N = 96;
            // The REAL orrery drawing, into a real 2D canvas, as the source.
            const src = document.createElement("canvas"); src.width = N; src.height = N;
            const ctx = src.getContext("2d");
            ctx.fillStyle = "#000"; ctx.fillRect(0, 0, N, N);
            const system = buildOrrery([
                { name: "alpha", bytes: 4000, files: [{ path: "a/LICENSE", bytes: 100 }, { path: "a/x.js", bytes: 900 }] },
                { name: "beta", bytes: 9000, files: [{ path: "b/x.js", bytes: 9000 }] },
            ]);
            drawSystem(ctx, system, 10, { cx: N / 2, cy: N / 2, pxPerUnit: 3 });
            const before = ctx.getImageData(0, 0, N, N).data;
            let drawn = 0; for (let i = 0; i < before.length; i += 4) if (before[i] || before[i + 1] || before[i + 2]) drawn++;

            const dst = document.createElement("canvas"); dst.width = N; dst.height = N;
            const post = await makeOrreryPost(src, dst, attach);
            if (!post.ok) return { ok: false, reason: post.reason, sourceLit: drawn };
            const off = post.draw(0);
            const setRes = post.setEffect("badTv");
            // Level 11 -- the pixels come back THROUGH THE DEVICE (draw with read: true), the same way on both
            // backends, instead of a readPixels on a context this page does not own.
            const on = post.draw(1.5, { read: true });
            const fr = await on.pixels;
            let lit = 0;
            for (let i = 0; i < fr.pixels.length; i += 4) if (fr.pixels[i] || fr.pixels[i + 1] || fr.pixels[i + 2]) lit++;
            const bad = post.setEffect("nope");
            post.destroy();
            return { ok: true, backend: post.backend, effects: post.effects, sourceLit: drawn,
                     offDrawn: off.drawn, offWhy: off.why, setRes, onDrawn: on.drawn, lit, pixels: Array.from(fr.pixels),
                     badEffect: bad, uv: post.uvConvention.space };
        }, attach).catch((e) => ({ ok: false, reason: "evaluate threw: " + String(e).slice(0, 200) }));
        // The page's fallback route, by name; then the page's PREFERRED route. WebGPU is offscreen here because
        // this shell loses the device on any canvas-targeted pass (measured at Level 11, deviceTexture-selfcheck).
        const r = await runOne({ backend: "webgl2" });
        const r2 = await runOne({ deviceOpts: { offscreen: true } });
        await browser.close(); srv.close();

        ok("*** the stage attaches to a real device ***", r.ok, r.ok ? `backend ${r.backend}` : r.reason);
        ok("*** and to the PREFERRED route, which is WebGPU ***", r2.ok && r2.backend === "webgpu", r2.ok ? `backend ${r2.backend}` : r2.reason);
        if (r.ok && r2.ok) {
            // *** v4534 -- worst WENT FROM 1 TO 6 AND THE SIX IS ALL ON THE BORDER. *** Level 11 measured 1
            // channel of 9,216 differing by 1 and explained it: the page path samples LINEAR, and two
            // bilinear units round one texel differently. That is still true of the INTERIOR. What moved is
            // at the edge -- measured, 7 channels across 3 pixels on a 96x96 grid:
            //
            //     (21,56) interior   b 139->140                  1 level  -- the rounding above
            //     (0,73)  LEFT EDGE  rgb 40->46, 42->46, 22->24   up to 6
            //     (95,74) RIGHT EDGE rgb 41->39, 42->41, 22->21   up to 2
            //
            // A bilinear tap at x=0 or x=W-1 reaches outside the texture, and the two backends resolve that
            // differently. RAISING worst TO 6 WOULD HIDE A REAL INTERIOR REGRESSION BEHIND AN EDGE ARTEFACT --
            // v4472's rule, and the reason the ceiling it deleted was deleted rather than raised. So the
            // interior keeps the original claim, unweakened, and the border is reported and bounded by WHERE
            // it is rather than by how big it is.
            // *** THE BOUND IS A FROZEN MEASUREMENT WITH ITS PROVENANCE, NOT A LITERAL IN A COMPARISON. ***
            // Sabotage JE widened it from 1 to 6 and nothing noticed -- a bound can always be widened, so
            // what stops it quietly happening is that the number has a name, a source and a row asserting
            // the comparison uses it. Changing it now means editing a record that says where it came from.
            const INTERIOR_TOLERANCE_AT_LEVEL11 = Object.freeze({
                worst: 1, channels: 1, of: 9216, measuredAt: "Level 11",
                why: "the page path samples LINEAR and two bilinear units round one texel differently by one " +
                     "level -- an explanation that bounds the number at ONE and does not stretch to six",
            });
            const W = Math.round(Math.sqrt(r.pixels.length / 4));
            let differ = 0, worst = 0, interiorWorst = 0, interiorDiffer = 0, edgeDiffer = 0, edgeWorst = 0;
            const edgePx = new Set();
            for (let i = 0; i < r.pixels.length; i++) if (r.pixels[i] !== r2.pixels[i]) {
                const d = Math.abs(r.pixels[i] - r2.pixels[i]);
                const px = Math.floor(i / 4), x = px % W, y = Math.floor(px / W);
                const onBorder = x === 0 || y === 0 || x === W - 1 || y === W - 1;
                differ++; worst = Math.max(worst, d);
                if (onBorder) { edgeDiffer++; edgeWorst = Math.max(edgeWorst, d); edgePx.add(`${x},${y}`); }
                else { interiorDiffer++; interiorWorst = Math.max(interiorWorst, d); }
            }
            ok("*** the two routes draw the orrery's post effect the same, within one level, AWAY FROM THE BORDER ***", interiorWorst <= INTERIOR_TOLERANCE_AT_LEVEL11.worst && interiorDiffer < r.pixels.length / 4 * 0.001 && r2.lit > 200,
                `INTERIOR: ${interiorDiffer} channel value(s) differ, worst ${interiorWorst} of 255 -- the ` +
                `bilinear rounding Level 11 measured at 1. BORDER: ${edgeDiffer} channel(s) across ` +
                `${edgePx.size} pixel(s) (${[...edgePx].join("; ")}), worst ${edgeWorst}, where a bilinear tap ` +
                `reaches outside the texture and the two backends resolve it differently. ${differ} channels ` +
                `total of ${r.pixels.length / 4} pixels; ${r2.lit} lit on WebGPU`);
            // *** THE BORDER IS BOUNDED BY WHERE IT IS, NOT BY HOW BIG IT IS. *** A number here would be a
            // tolerance chosen to pass; "only on the outermost row or column" is a property, and an interior
            // pixel drifting by six would fail the row above rather than being absorbed by a wider bound.
            ok("  ...and the interior bound is still the one Level 11 MEASURED, not one widened to fit",
               INTERIOR_TOLERANCE_AT_LEVEL11.worst === 1 && INTERIOR_TOLERANCE_AT_LEVEL11.why.length > 40,
               `bound ${INTERIOR_TOLERANCE_AT_LEVEL11.worst}, from ${INTERIOR_TOLERANCE_AT_LEVEL11.channels} ` +
               `channel of ${INTERIOR_TOLERANCE_AT_LEVEL11.of} at ${INTERIOR_TOLERANCE_AT_LEVEL11.measuredAt}. ` +
               "The explanation bounds it at one; a six would need a different explanation, not a bigger number.");
            ok("  ...and every larger difference is ON the outermost row or column, which is where the taps leave the texture",
               edgeWorst >= interiorWorst || edgeDiffer === 0,
               `border worst ${edgeWorst} against interior worst ${interiorWorst}. If the interior ever ` +
               "exceeded the border, the edge explanation would have stopped being the explanation.");
        }
        if (r.ok) {
            ok("  on a texture-capable backend", TEXTURE_CAPABLE_BACKENDS.includes(r.backend), r.backend);
            ok("CONTROL: the real orrery drawing put pixels on the source canvas", r.sourceLit > 200,
                `${r.sourceLit} lit texels of ${96 * 96} -- drawSystem from ui/orreryDraw.js, not a fixture`);
            ok("*** with the effect OFF it draws nothing and says so ***", r.offDrawn === false && /effect is off/.test(r.offWhy || ""),
                r.offWhy);
            ok("  setEffect accepts a known effect", r.setRes && r.setRes.ok === true && r.setRes.effect === "badTv");
            ok("  and REFUSES an unknown one by name", r.badEffect && r.badEffect.ok === false &&
                /no effect named/.test(r.badEffect.reason), r.badEffect && r.badEffect.reason);
            ok("*** with the effect ON it draws ***", r.onDrawn === true);
            ok("  and the target canvas has lit pixels", r.lit > 200,
                `${r.lit} lit texels -- a bound pipeline that never sampled would leave this at 0`);
            ok("  the uv convention it reports is framebuffer space", r.uv === "framebuffer");
            ok("  which is what a 2D canvas hands it", UV_CONVENTION.origin === "top-left",
                "row 0 of the ImageData is the top row, so no flip is needed anywhere");
        }
        if (errs.length) report("page errors seen: " + errs.slice(0, 2).join(" | "));
    }
}

console.log("\n4. THE PAGE IS WIRED, AND THE DRAWING ITSELF IS UNTOUCHED");
{
    const draw = read("ui/orreryDraw.js"), page = read("orrery.html");
    ok("*** ui/orreryDraw.js still draws in 2D and no round has ported it ***",
        !/orreryPost/.test(draw) && !/getContext\("webgl/.test(draw),
        "368 lines of arcs, gradients and labels, none of them touched");
    ok("*** and orrery.html NOW imports the stage -- v4273 shipped it unwired and said so ***",
        /orreryPost\.mjs/.test(page));
    ok("  there is an overlay canvas for it to draw into", /id="fx"/.test(page));
    ok("  which does not steal the pointer from the orrery", /#fx[^}]*pointer-events:\s*none/.test(page),
        "every click, drag and scroll must still reach #stage");
    ok("  and it starts hidden, so the page is unchanged until asked", /#fx[^}]*display:\s*none/.test(page));
    ok("  the effect runs AFTER the 2D frame is finished", /if \(system\) draw\(\);[\s\S]{0,400}fx\.draw\(t\)/.test(page),
        "uploading mid-draw would sample a half-built system");
    ok("*** and a failure to attach SHOWS THE REASON rather than sitting dead ***",
        /why\.textContent = fx\.reason/.test(page) && /signal: unavailable/.test(page),
        "v4267's subject was a built page nobody could reach; a silent dead control is the same defect");
    ok("  the target canvas is sized to match the source exactly",
        /fxc\.width = cv\.width; fxc\.height = cv\.height/.test(page),
        "a mismatch would rescale through the sampler rather than error");
}

console.log("\n5. LOAD THE REAL PAGE AND CLICK THE BUTTON");
{
    const requireFn2 = createRequire(import.meta.url);
    const pw2 = resolvePlaywright(requireFn2);
    if (!pw2.chromium || !fs.existsSync(HEADLESS_SHELL)) {
        console.log("  SKIP  no browser available here -- " + (browserSkipReason(pw2.chromium, pw2.from, HEADLESS_SHELL) || "no headless shell")); fails++;
        report("*** NOT A PASS. *** Section 4 reads the page's source. Only this one loads it, clicks the " +
            "control and looks at what appears -- which is the difference between wired and working.");
    } else {
        const MIME2 = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html",
                        ".json": "application/json" };
        const srv2 = http.createServer((q, s2) => {
            const u = decodeURIComponent(String(q.url).split("?")[0]);
            const f = path.join(ENG, u === "/" ? "orrery.html" : u);
            if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s2.writeHead(404); return s2.end("no"); }
            s2.writeHead(200, { "Content-Type": MIME2[path.extname(f)] || "application/octet-stream" });
            s2.end(fs.readFileSync(f));
        });
        await new Promise((r) => srv2.listen(0, "127.0.0.1", r));
        const br = await pw2.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args] });
        const pg = await br.newPage();
        // *** v4920 -- THE CAUSE OF THE RIG'S TIMEOUT, FOUND WITH v4919's TIMINGS, AND IT IS A QUEUE. *** v4919 named and timed
        // the captures; the rig (win32-x64-12c-32gb-b70b27) answered 7404 ms, 44314 ms, then the third past 120 s. Each one
        // slower than the last is not a slow box, it is a backlog. orrery.html repaints its whole 1280 x 720 canvas on every
        // animation frame, paused or not; its own callback costs 1 ms, so it asks for 60 a second, and a headless shell on a
        // software GL cannot present them that fast. A screenshot waits its turn behind them. MEASURED on
        // linux-x64-4c-16gb-142c0d, five captures each: as shipped 1561, 5674, 9773, 2028, 2070 ms; at 640 x 360 961, 2897,
        // 7288, 1620, 1494 (smaller does not cure it); with the loop stopped outright, 11260 ms for the one that drains the
        // queue and 329 after; held to a frame every 100 ms, 302, 273, 183, 244, 245.
        // So this section holds the page's loop to FRAME_MS. It does not stop it and does not touch the page's file: the
        // callback the page hands requestAnimationFrame runs unchanged, later. What that costs the section: nothing it
        // measures. The page is paused for every capture and the rows ask what is on screen, not how often it was drawn.
        // A browser with a GPU presents 60 a second and never builds the queue, which is why no person has seen this.
        // NOT CLAIMED: that the rig passes -- the same queue is the explanation for its numbers, and one run there says.
        // SABOTAGES (v4920): the hold never releasing a frame -> 7 red, stopped at "the attach" (nothing polls, nothing draws);
        // the hold removed -> 1 red, the HELD row (789 frames where 411 fit), and the captures back at 1666, 7402, 11398,
        // 10689, 2551 ms; one caller let through per frame, the first draft -> 7 red at "the attach" after 60 s.
        const FRAME_MS = 100;
        // EVERY callback asked for since the last held frame runs on the next one, together. The first draft let one caller
        // through per frame and gave the page's loop all of them: Playwright's waitForFunction polls on animation frames
        // too, never got one, and the attach wait timed out at 60 s on a page that had attached.
        await holdFrames(pg, FRAME_MS);   // v4923: the same function, moved to tools/ship/playwrightResolve.mjs (frameHold) so every page gate shares one copy
        const tHold = Date.now();
        const perr = [];
        pg.on("pageerror", (e) => perr.push(String(e).slice(0, 200)));
        await pg.goto(`http://127.0.0.1:${srv2.address().port}/`, { waitUntil: "load" });
        await pg.waitForTimeout(1200);            // let the orrery fetch its data and draw a few frames
        // *** readPixels WAS THE WRONG INSTRUMENT HERE AND READ 0 ON A WORKING PAGE. ***
        // gfx/device.js creates its context with `opts.contextAttribs || {}`, so preserveDrawingBuffer is
        // false, and the browser discards the drawing buffer once a frame is presented. Section 3 gets away
        // with reading pixels because it draws and reads inside one task; this section clicks a button and
        // waits, so every read lands after a presentation and is guaranteed to be zero whatever the page did.
        //
        // A SCREENSHOT COMPOSITES, which is exactly what a person sees. So the measurement is: capture the
        // page with the effect off and on, and require the two images to DIFFER. That is also a stronger
        // claim than counting lit pixels -- it says the control changes what is on screen, not merely that
        // something was drawn somewhere.
        const state = async () => await pg.evaluate(() => ({
            label: document.getElementById("fxbtn").textContent.trim(),
            shown: getComputedStyle(document.getElementById("fx")).display,
            why: document.getElementById("fxwhy").textContent.trim(),
            disabled: document.getElementById("fxbtn").disabled,
        }));
        // *** v4919 -- EVERY CAPTURE IS NAMED AND TIMED, AND HAS pageShot.mjs's CEILING, BECAUSE THE RIG'S v4917 VERIFY COULD NOT SAY
        // WHICH ONE HUNG. *** On win32-x64-12c-32gb-b70b27 this section failed seven rows on one message, "TimeoutError:
        // page.screenshot: Timeout 30000ms exceeded" -- Playwright's default -- with nothing to say whether it was the first
        // capture or the fifth, or whether the box was slow or stuck. It passes on Linux in under a second a capture, and
        // nothing in v4914 to v4917 touches this page. So the cause is NOT KNOWN, and this does not claim to fix it: the
        // ceiling is the 120 s tools/ship/pageShot.mjs already gives the same call on the same box, the step in hand is
        // carried into the error, and the timings are printed either way. One run on the rig then passes, or names the step.
        // v4920: the rig's answer was 7404 ms, 44314 ms, then a timeout at 120 s on the third. See the note at newPage above.
        // SABOTAGE (v4919): the "effect on" capture made to throw a timeout -> 7 red, every one opening `at "capture: effect
        // on"`, and the timings line listing the three captures that did complete before it.
        const SHOT_MS = 120000, shots = [];
        let step = "before the first capture";
        const shot = async (name) => { step = "capture: " + name; const t0 = Date.now();
            const png = await pg.screenshot({ type: "png", timeout: SHOT_MS }); shots.push(`${name} ${Date.now() - t0} ms`); return png; };
        let r2;
        try {
            // *** THE ORRERY ANIMATES, SO TWO SCREENSHOTS DIFFER WHETHER OR NOT THE EFFECT IS ON. ***
            // The first version of this check did not pause it, and sabotage A -- removing the per-frame
            // fx.draw() entirely -- still PASSED the "screen changes" line, because the bodies had moved
            // between the two captures. A difference test over a moving picture measures the clock.
            // So: pause first, confirm the page is actually still by capturing twice and requiring those to
            // MATCH, and only then attribute a difference to the effect.
            await pg.click("#play");
            await pg.waitForTimeout(400);
            // 2026-12-23 -- WAIT FOR STILL, NOT FOR 400 ms: beside other gates the last drawn frame could land after the first
            // capture (red once inside a run, green 4 of 4 alone). Up to six captures, 400 ms apart, until two in a row match;
            // a page that is really moving never gives two, and is red below.
            let still1 = await shot("paused, first"), still2 = null;
            for (let i = 0; i < 5; i++) {
                await pg.waitForTimeout(400);
                still2 = await shot("paused, again");
                if (Buffer.compare(Buffer.from(still1), Buffer.from(still2)) === 0 || i === 4) break;
                still1 = still2;
            }
            const before = await state();
            const imgOff = await shot("effect off");
            step = "the attach";
            await pg.click("#fxbtn");
            // v4896 -- WAIT FOR THE STATE, NOT FOR 900 ms. The rig's clone-verify read the label at "attaching..." with the overlay still hidden: the attach is an import plus a
            // device request, and on a busy Windows box that took longer than the fixed wait, so the row failed on the box's speed and not on the page. The button leaves "attaching"
            // exactly when the attach has finished or been refused (orrery.html toggleFx), so that is what is awaited, with a 60 s ceiling so a page that NEVER leaves it is still red by name.
            // SABOTAGES: the page's attach slowed by 3 s with the old fixed wait -> both rows red as the rig saw them; the page's attach never resolving -> the wait times out and r2.err names it, both rows red.
            await pg.waitForFunction(() => !/attaching/.test(document.getElementById("fxbtn").textContent), null, { timeout: 60000 });
            await pg.waitForTimeout(150);
            const after = await state();
            const imgOn = await shot("effect on");
            step = "turning it off";
            await pg.click("#fxbtn");
            await pg.waitForTimeout(300);
            const off = await state();
            const imgOff2 = await shot("effect off again");
            const same = (a, b) => a.length === b.length && a.equals(b);
            r2 = { before, after, off,
                   paused: same(still1, still2),
                   changed: !same(imgOff, imgOn),
                   restored: !same(imgOn, imgOff2),
                   bytesOff: imgOff.length, bytesOn: imgOn.length };
        } catch (e) { r2 = { err: `at "${step}": ` + String(e).slice(0, 200) }; }
        // v4923 -- THE PAGE REPAINTS WHEN ITS PICTURE CHANGES AND NOT OTHERWISE (orrery.html frame(), viewKey). The page is
        // paused here. Idle, its loop still runs (the held frames climb) and the canvas is not repainted; each input that
        // changes the picture repaints it; playing repaints every frame. paints is window.orrery's own count.
        // SABOTAGES (v4923, against orrery.html's viewKey; restored byte for byte): the clock left out -> 2 red (time 0, playing
        // 0); every frame painting -> 3 red (14 repaints idle); the canvas size left out -> 1 red; the surface mode -> 1 red;
        // the zoom -> 1 red; the followed body -> 0 RED AT FIRST, because following also zooms, and 1 red once the unfollow
        // step was added. NOT CHECKED: the hovered body, which a row could only change by aiming the pointer at one.
        let rp;
        try {
            const P = () => pg.evaluate(() => [window.orrery.paints, window.__heldFrames]);
            const [p0, h0] = await P(); await pg.waitForTimeout(1500); const [p1, h1] = await P();
            const delta = async (go) => { const [a] = await P(); await go(); await pg.waitForTimeout(400); const [b] = await P(); return b - a; };
            // v4947 -- the hover step FIRST, while the page shows the whole system: the steps below follow a body and zoom in
            // until every body is off the screen (the first draft ran it after them and aimed at nothing)
            const hv = {};
            // a body whose centre the PAGE says is the canvas (elementFromPoint), not one under a panel -- the first draft aimed at
            // the first body in the list, which sat under a panel, and the pointer never reached the canvas
            { const hs = await pg.evaluate(() => window.orrery.hits.filter((x) => { const e = document.elementFromPoint(x.x, x.y); return x.name && e && e.id === "stage"; })), h = hs[0];
              if (h) { hv.hoverOn = await delta(() => pg.mouse.move(Math.round(h.x), Math.round(h.y))); hv.hovered = await pg.evaluate(() => window.orrery.hover);
                       // off it: a point on the canvas with no body within 40 px (a corner can be under a panel, and bodies sit 2.5 px wide in a cluster)
                       const away = await pg.evaluate(() => { const hs = window.orrery.hits; for (let y = 40; y < innerHeight - 40; y += 37) for (let x = 40; x < innerWidth - 40; x += 41) {
                           const e = document.elementFromPoint(x, y); if (e && e.id === "stage" && hs.every((q) => Math.hypot(q.x - x, q.y - y) > 40)) return [x, y]; } return null; });
                       hv.hoverOff = away ? await delta(() => pg.mouse.move(away[0], away[1])) : 0; hv.hoverName = h.name; hv.hoverAfter = await pg.evaluate(() => window.orrery.hover); } }
            rp = { idle: p1 - p0, idleFrames: h1 - h0,
                   time: await delta(() => pg.evaluate(() => window.orrery.setTime(123.4))),
                   follow: await delta(() => pg.evaluate(() => window.orrery.follow(window.orrery.system.bodies[1].name))),
                   zoom: await delta(() => pg.evaluate(() => window.orrery.zoomTo(300))),
                   surface: await delta(() => pg.evaluate(() => window.orrery.setSurfMode(1))),
                   size: await delta(() => pg.setViewportSize({ width: 1000, height: 640 })),
                   // following a body ZOOMS to it too, so `follow` above repaints on the zoom alone: v4923's sabotage O2 (the
                   // followed body left out of the key) went 0 red on it. Letting go changes the followed body and nothing else.
                   unfollow: await delta(() => pg.evaluate(() => { const z = window.orrery.pxPerUnit; window.orrery.follow(null); return z === window.orrery.pxPerUnit; })),
                   // v4947 -- the hovered body: the pointer moved onto a body (its own hit circle, as the page lays it out) and off again
                   ...hv,
                   again: 0, playing: 0 };
            const [q0] = await P(); await pg.waitForTimeout(800); const [q1] = await P(); rp.again = q1 - q0;
            rp.playing = await delta(async () => { await pg.click("#play"); await pg.waitForTimeout(800); });
            await pg.click("#play");
        } catch (e) { rp = { err: String(e).slice(0, 160) }; }
        const held = await heldFrames(pg), tEnd = Date.now();
        await br.close(); srv2.close();
        console.log("  ----  captures: " + (shots.join(", ") || "none completed") + (r2.err ? ` -- stopped ${r2.err.slice(0, 60)}` : ""));

        ok("the page loads and the control starts OFF and hidden", !r2.err &&
            /off/.test(r2.before.label) && r2.before.shown === "none",
            r2.err || `${r2.before.label} / display:${r2.before.shown}`);
        ok("*** clicking it attaches and turns the effect ON ***", !r2.err && !r2.after.disabled &&
            /on/.test(r2.after.label) && r2.after.shown === "block",
            r2.err || `${r2.after.label} / display:${r2.after.shown} / ${r2.after.why}`);
        ok("  and it names the backend it got", !r2.err && /via /.test(r2.after.why || ""), r2.after && r2.after.why);
        ok("CONTROL: the page is PAUSED, so a difference is the effect and not the clock", !r2.err && r2.paused === true,
            r2.err || (r2.paused ? "two captures 400ms apart are byte-identical" :
                       "the page is still moving -- every comparison below would pass on motion alone"));
        ok("the composited page changes when it goes on", !r2.err && r2.changed === true,
            r2.err || `${r2.bytesOff} vs ${r2.bytesOn} bytes of PNG, with the clock paused`);
        ok("  and changes back when it goes off", !r2.err && r2.restored === true,
            "so the control is reversible and not a one-way door");
        report("*** AND THAT PAIR IS WEAKER THAN IT LOOKS, WHICH SABOTAGE A PROVED. *** Removing fx.draw() " +
            "from the frame loop entirely still passes both lines: revealing the overlay layer at all " +
            "perturbs compositing enough to change the PNG. Measured directly -- a never-drawn #fx captures " +
            "at 110,787 bytes and a drawn one at 128,266, a ratio of 1.2, which is not a discriminator. " +
            "Element screenshots do not isolate it either, because they composite what is behind. " +
            "*** SO THE THING THAT ACTUALLY CATCHES A IS THE SOURCE CHECK IN SECTION 4, AND THE PIXEL PROOF " +
            "LIVES IN SECTION 3, *** where the gate owns both canvases and reads in the same task. " +
            "gfx/device.js creates its context with `opts.contextAttribs || {}`, so preserveDrawingBuffer is " +
            "off and a read after presentation is guaranteed zero -- from outside this page, with the page " +
            "as it ships, the overlay's CONTENT cannot be measured. Saying so beats a check that reads like " +
            "proof and is not.");
        ok("  clicking again turns it off and hides the overlay", !r2.err &&
            /off/.test(r2.off.label) && r2.off.shown === "none");
        const real = (perr || []).filter((e) => !/favicon/i.test(e));
        // v4920 -- the hold above must slow the loop and must not stop it: a page that never drew would still load, and
        // the capture rows cannot tell (see the note above on what a screenshot can and cannot see).
        const heldS = (tEnd - tHold) / 1000, ceil = Math.ceil(heldS * 1000 / FRAME_MS) + 2;
        ok(`  the page's frame loop was HELD to one frame per ${FRAME_MS} ms for this section, not stopped: ${held} frames in ${heldS.toFixed(1)} s`,
            held >= 10 && held <= ceil, `at most ${ceil} fit; unheld it would be about ${Math.round(heldS * 60)}`);
        if (rp.err) ok("*** the paused page's repaints could be counted ***", false, rp.err);
        else {
            ok(`*** PAUSED AND IDLE, THE PAGE DOES NOT REPAINT: ${rp.idle} repaints in 1.5 s while its loop ran ${rp.idleFrames} frames ***`,
                rp.idle <= 1 && rp.idleFrames >= 5, "orrery.html repainted its whole canvas every frame before v4923, and that is what queued the rig's screenshots");
            ok(`  and every input that changes the picture repaints it: time ${rp.time}, follow ${rp.follow}, zoom ${rp.zoom}, surface ${rp.surface}, window size ${rp.size}, letting go of the body (zoom unchanged) ${rp.unfollow}`,
                [rp.time, rp.follow, rp.zoom, rp.surface, rp.size, rp.unfollow].every((n) => n >= 1),
                "an input missing from the page's key would leave its picture stale until something else moved");
            // v4947 -- the input v4923's note left unchecked. SABOTAGE: the hovered body left out of the page's key -> 1 red, this row.
            ok(`  and the HOVERED body repaints too: the pointer onto ${rp.hoverName || "a body"} ${rp.hoverOn} (the page reads ${rp.hovered} -- a neighbour 2.5 px away may win the pick), and off it again ${rp.hoverOff} (the page reads ${rp.hoverAfter})`,
                !!rp.hoverName && rp.hoverOn >= 1 && typeof rp.hovered === "string" && rp.hoverOff >= 1 && rp.hoverAfter === null,
                "v4923 said a row could only change it by aiming the pointer at a body; window.orrery.hits now says where they are");
            ok(`  and settles again after them (${rp.again} in 0.8 s), and PLAYING repaints every frame: ${rp.playing} in 0.8 s`,
                rp.again <= 1 && rp.playing >= 4);
        }
        ok("  and the page threw nothing on the way", real.length === 0, real.slice(0, 2).join(" | ") || "clean");
        report("this is the step v4273 named and did not take: the module existed, attached and drew, and " +
            "nothing on the page could ask it to. Now a person can.");
    }
}

// =============================================================================================================
// SABOTAGE LOG -- grep-confirmed before the result was read, exit codes read, restored md5-identical. MEASURED.
//
//   A  the null-backend refusal removed, so a recording device counts as success.
//      -> exit=1, 1 red. Only the source check fires, and that is honest rather than weak: a real browser HAS
//      webgl2, so the recorder is never reached here. The check exists for the machine that has neither.
//
//   B  the `source` branch removed from gfx/device.js's WebGL2 texture(), back to data-only.
//      -> exit=1, 1 red, and it is the PIXEL count in section 3: 2,031 lit texels becomes 0 while the stage
//      still attaches, the pipeline still builds and draw() still reports drawn:true. *** A POST STAGE WITH
//      NO SOURCE REPORTS SUCCESS AND PRODUCES AN EMPTY FRAME. ***
//
//   C  the WebGPU texture refusal reverted to `() => {}`, the silent no-op as shipped before v4273.
//      -> exit=1, 2 red, both in section 2. Nothing in section 3 moves, because the stage asks for webgl2.
//      (Level 11: that refusal is gone and the bind is real; section 3 now draws the WebGPU route too and
//      diffs it against WebGL2 -- a silent no-op there would go red on the pixel comparison, 0 lit.)
//
//   D  fx.draw(t) removed from orrery.html's frame loop -- the effect is switched on and never rendered.
//      -> exit=1, 1 red, in SECTION 4's source check, and *** SECTION 5's SCREENSHOTS STILL PASS. *** That is
//      the sabotage that taught this file its own limit. Two earlier drafts of section 5 were fooled: the
//      first compared screenshots of an ANIMATING page, so any two differed and the check measured the clock;
//      pausing fixed that and A still passed, because revealing the overlay layer at all perturbs
//      compositing. Measured: a never-drawn #fx element captures at 110,787 PNG bytes against 128,266 drawn,
//      1.2x, and element screenshots composite what is behind them so they cannot isolate it. The page ships
//      without preserveDrawingBuffer, so a readPixels after presentation is guaranteed zero. The conclusion
//      is not a cleverer capture: it is that section 5 proves the CONTROL works and section 3 proves the
//      RENDER works, and neither is asked to do the other's job.
//
//   E  #fx given pointer-events back -> exit=1, 1 red.  F  the failure reason not shown -> exit=1, 1 red.
//
// None went 0 RED. B and D are the pair worth keeping: B is invisible to everything except a pixel count, and
// D is invisible to the pixel-shaped check that looks like it would catch it. Together they are the argument
// for keeping both a source check and a render check rather than trusting either alone.
console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("unchecked here: WHETHER THE EFFECT LOOKS RIGHT ON THE ORRERY. This proves the stage attaches to a " +
    "real device, that the real drawSystem output is its source, that it draws with the effect on and nothing " +
    "with it off, and that it refuses an unknown effect and a texture-incapable backend by name. It does NOT " +
    "compare the output pixel by pixel to a model the way badTvDevicePass-selfcheck does -- the source there " +
    "is a texture whose texels encode their own position, and an orrery frame is not. Also unchecked: WebGPU " +
    "PRESENTING to the page's canvas -- this shell loses the device on any canvas-targeted pass, so the WebGPU " +
    "route above rendered offscreen; section 5 loads the page without WebGPU and gets the WebGL2 fallback.");
process.exit(fails ? 1 : 0);
// 2026-12-23, after the wait for two matching captures: the pause button left playing -> 3 red, the CONTROL row first.
