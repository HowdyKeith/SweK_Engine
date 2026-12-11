#!/usr/bin/env node
// WebGLEngine/tools/ship/devicePresent-selfcheck.mjs -- v4462
//
// GRADES render/devicePresent.mjs -- THE PRESENTED-FRAME CHECK -- ON WHAT THIS BOX CAN SHOW, AND NAMES WHAT ONLY THE
// RIG CAN.
//
// Every device gate in this tree reads an OFFSCREEN texture on WebGPU, because this build box loses the device on a
// render pass whose attachment is the canvas (gfx/device.js Level 11: four variants tried, all lost). Their last
// lines all say "unchecked: presenting to a canvas". This gate runs the one routine the page runs, on both backends,
// and asserts exactly what the box can answer:
//   - WebGL2 PRESENTS here: the device's canvas readback, the offscreen frame and the compositor's 2D copy of the
//     presented canvas all equal the pattern and each other, byte for byte. That is a real presentation claim on
//     one backend, and it is asserted.
//   - WebGPU either PRESENTS (asserted the same way, and the gate says so) or LOSES THE DEVICE with the browser's
//     own message -- in which case the gate prints the rig-pending line and does not go red, because a red that
//     nobody can clear from here is a red that gets registered, and the whole point of this page is that the
//     answer lives on Galaxina. A THIRD state -- neither presented nor lost -- IS red.
//
// v4739 -- SECTION 3: under tools/ship/webgpuHarness.mjs's PRESENT_ARGS this box DOES present on WebGPU, all three readbacks
// exact. It also found the compositor copy racing: taken after an awaited read, a WebGPU canvas's texture had expired on
// some runs and the copy was transparent; render/devicePresent.mjs now takes it in the same task as a frame with no read.
//
// The pure half (the pattern, the comparison) is held to fabricated inputs first, so "0 of 2048 differ" is a
// measurement and not a comparison that cannot fail.
//
// SABOTAGE LOG (v4462) -- each applied to render/devicePresent.mjs, gate run, exit read, file restored byte for byte:
//   A  the right half drawn red too                    -> exit=1, 1 red: all three WebGL2 readbacks disagree with the pattern.
//   B  drawImage dropped (the compositor copy is blank) -> exit=1, 2 red: the source check and C against the pattern.
//   C  the offscreen frame read without its draw        -> exit=1, 1 red: B against the pattern and A against B.
//
// 2026-12-08 (v4942) -- section 3's flags row now asks for --use-angle=vulkan, the flag that presents on this box's current
// headless shell (Playwright's chromium build 1243; the measurement is in tools/ship/webgpuHarness.mjs's PRESENT_ARGS note). This gate
// was RED in the quick sweep before the change: the old flag set lost the device. SABOTAGE, each applied to tools/ship/webgpuHarness.mjs,
// gate run, exit read, file restored byte for byte (sha checked):
//   S1  PRESENT_ARGS back to --use-angle=swiftshader     -> exit=1, 2 red: WebGPU presents, and the flags row (pageShot-selfcheck: 1 red).
//   S2  --use-vulkan=swiftshader dropped from PRESENT_ARGS -> exit=1, 1 red: the flags row alone (this box presents without it).
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin, webgpuSkipReason, LAUNCH_ARGS } from "./webgpuHarness.mjs";
import { PRESENT_ARGS, PRESENT_CANDIDATES, PRESENT_PROBE } from "./presentArgs.mjs";
import { expectedPattern, comparePixels, LEFT, RIGHT } from "../../render/devicePresent.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const report = (s) => console.log(`  ----  ${s}`);
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const codeOf = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");

const W = 64, H = 32;
export const RIG_LINE = "RIG-ONLY: open device-present.html on Galaxina (WebGPU) and read PASS on all three readbacks; " +
    "under LAUNCH_ARGS the build box loses the WebGPU device on a presented pass (section 3 presents under PRESENT_ARGS, on SwiftShader -- " +
    "a real GPU's compositor is still the rig's answer).";

console.log("\n1. THE PATTERN AND THE COMPARISON, HELD TO FABRICATED INPUTS");
{
    const w = expectedPattern(W, H);
    ok("the pattern is left red, right blue, opaque", w[0] === 255 && w[3] === 255 && w[(W / 2) * 4 + 2] === 255 && w[(W / 2) * 4] === 0 && LEFT[0] === 255 && RIGHT[2] === 255);
    ok("  and every row is the same", (() => { for (let y = 1; y < H; y++) for (let i = 0; i < W * 4; i++) if (w[y * W * 4 + i] !== w[i]) return false; return true; })());
    ok("comparePixels: identical arrays differ nowhere", comparePixels(w, w).differing === 0 && comparePixels(w, w).worst === 0);
    const b = w.slice(); b[5 * 4 + 1] = 40;
    ok("CONTROL: one byte off is one pixel differing, worst 40", comparePixels(w, b).differing === 1 && comparePixels(w, b).worst === 40);
    ok("CONTROL: a length mismatch is refused with a reason, not counted as agreement", comparePixels(w, new Uint8Array(8)).differing === -1);
    const page = read("device-present.html"), mod = codeOf(read("render/devicePresent.mjs"));
    ok("the page carries demo:title, demo:desc and demo:category and imports the module", /demo:title/.test(page) && /demo:desc/.test(page) && /demo:category/.test(page) && /render\/devicePresent\.mjs/.test(page));
    ok("  and exposes its numbers on window.__present for a harness", /window\.__present/.test(page));
    ok("  and the front door links it", /href="\/device-present\.html"/.test(read("server.html")));
    ok("the module requests the device in CANVAS mode (no offscreen at requestDevice) and reads the offscreen frame per frame",
        /requestDevice\(canvas, \{ backend \}\)/.test(mod) && /offscreen: true, read: true/.test(mod) && !/requestDevice\([^)]*offscreen/.test(mod));
    ok("  and takes the compositor's copy through drawImage + getImageData", /drawImage\(canvas, 0, 0\)/.test(mod) && /getImageData/.test(mod));
}

console.log("\n2. ON THIS BOX: WebGL2 PRESENTS; WebGPU PRESENTS OR LOSES THE DEVICE, AND SAYS WHICH");
{
    const skip = webgpuSkipReason();
    if (skip) {
        console.log(`  SKIP  ${skip}`);
        report("*** NOT A PASS. *** Section 1 is pure. Only this one presents a frame.");
        fails++;
    } else {
        const r = await runInEngineOrigin({ engineRoot: ENG, args: { W, H }, script: `async (a) => {
            const { presentCheck, describe } = await import("/render/devicePresent.mjs");
            const out = {};
            for (const backend of ["webgl2", "webgpu"]) {
                const cv = document.createElement("canvas"); cv.width = a.W; cv.height = a.H; document.body.appendChild(cv);
                const r = await Promise.race([presentCheck(cv, backend), new Promise((res) => setTimeout(() => res({ backend, state: "timeout", lost: "presentCheck did not settle in 20 s" }), 20000))]);
                delete r.device; out[backend] = { ...r, line: describe(r) };
            }
            return out;
        }`, timeoutMs: 90000 });
        ok("*** the routine ran on both backends ***", r.ok && r.result && r.result.webgl2 && r.result.webgpu, r.ok ? "" : r.reason);
        if (r.ok) {
            const L = r.result.webgl2, G = r.result.webgpu;
            report(L.line); report(G.line);
            const allZero = (x) => x.state === "presented" && [x.A, x.B, x.C, x.AB, x.AC].every((c) => c && c.differing === 0);
            ok("*** WebGL2 presents: canvas readback, offscreen frame and the compositor's copy all equal the pattern and each other ***", allZero(L), L.line);
            ok("  WebGL2: the comparison counted every pixel", L.A && L.A.n === W * H, L.A ? `${L.A.n} pixels` : "n/a");
            if (G.state === "presented") {
                ok("*** WebGPU presents on this box, and all three readbacks agree with the pattern ***", allZero(G), G.line);
                report("this box presented on WebGPU -- the Level 11 note about losing the device no longer describes it; say so in the changelog");
            } else {
                ok("WebGPU: the outcome is the named one -- the device was lost on the presented pass, with the browser's message", G.state === "device-lost" && /lost|Instance reference|destroyed/i.test(String(G.lost)), `${G.state}: ${String(G.lost).slice(0, 120)}`);
                report("rig-pending -- " + RIG_LINE);
            }
        }
        if (r && r.pageErrors && r.pageErrors.length) report("page errors: " + r.pageErrors.slice(0, 3).join(" | "));
    }
}

console.log("\n3. [v4739] UNDER PRESENT_ARGS, WebGPU PRESENTS ON THIS BOX -- AND UNDER LAUNCH_ARGS IT DOES NOT");
{
    // Section 2 runs under LAUNCH_ARGS, which every gate's numbers were taken under, and there the device is lost on the
    // presented pass (gfx/device.js Level 11). tools/ship/webgpuHarness.mjs's PRESENT_ARGS puts the compositor on the
    // same software stack as Dawn's SwiftShader Vulkan; measured, each of its three added flags is necessary.
    const skip = webgpuSkipReason();
    if (skip) { console.log(`  SKIP  ${skip}`); fails++; }
    else if (process.platform !== "linux") report("PRESENT_ARGS was measured on Linux only; on this platform it is LAUNCH_ARGS and this section has nothing new to say");
    else {
        const r = await runInEngineOrigin({ engineRoot: ENG, args: { W, H }, launchArgs: PRESENT_ARGS, script: `async (a) => {
            const { presentCheck, describe } = await import("/render/devicePresent.mjs");
            const cv = document.createElement("canvas"); cv.width = a.W; cv.height = a.H; document.body.appendChild(cv);
            const r = await Promise.race([presentCheck(cv, "webgpu"), new Promise((res) => setTimeout(() => res({ backend: "webgpu", state: "timeout", lost: "did not settle in 20 s" }), 20000))]);
            delete r.device; return { ...r, line: describe(r) };
        }`, timeoutMs: 90000 });
        ok("the routine ran under PRESENT_ARGS", r.ok && r.result, r.ok ? "" : r.reason);
        if (r.ok && r.result) {
            const G = r.result; report(G.line);
            ok(`*** WebGPU PRESENTS under ${PRESENT_ARGS.join(" ")}: the device's canvas readback, the offscreen frame and the COMPOSITOR's copy all equal the pattern and each other, byte for byte ***`,
               G.state === "presented" && [G.A, G.B, G.C, G.AB, G.AC].every((c) => c && c.differing === 0) && G.C.n === W * H,
               "the canvas path is the product, and until v4739 nothing on this box could draw it on WebGPU");
            // 2026-12-10: this row held the literal "--use-angle=vulkan" -- and went red the day the box wanted swiftshader again. Which compositor flag
            // presents is now measured per boot by tools/ship/presentArgs.mjs; held here is that the set it chose is one of the two measured candidates,
            // that it says what it saw, and that it is not LAUNCH_ARGS (section 2, the control, lost the device under those).
            report("presentArgs probe: " + PRESENT_PROBE.reading + (PRESENT_PROBE.cached ? " (this boot's cached choice)" : ""));
            ok("  and the flags are the difference: under LAUNCH_ARGS -- the same box, the same routine -- section 2 lost the device; PRESENT_ARGS is the measured candidate that presents here",
               LAUNCH_ARGS.join(" ") !== PRESENT_ARGS.join(" ") && PRESENT_CANDIDATES.some((k) => k.join(" ") === PRESENT_ARGS.join(" ")) && PRESENT_PROBE.reading.length > 0 && !/NEITHER/.test(PRESENT_PROBE.reading),
               `chose ${PRESENT_ARGS.find((a) => a.startsWith("--use-angle="))}; the readings that set the candidates are in tools/ship/presentArgs.mjs's header`);
        }
    }
}
console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("unchecked here: WebGPU PRESENTATION ITSELF unless the line above says this box presented -- that is the rig's " +
    "answer and the page's purpose; a canvas the page has resized between frames; and a frame drawn after the " +
    "compositor has run (the 2D copy is taken in the same task as the frame, which is the only moment it is defined " +
    "without preserveDrawingBuffer).");
process.exit(fails ? 1 : 0);
