// WebGLEngine/tools/ship/fogResolution-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/fogResolution-selfcheck.mjs      (a second; pure, and reads the four fog pages' sources)
//
// THE FOG'S DEFAULT RESOLUTION, HELD (render/fogResolution.mjs; Keith, 2026-11-29: "half-resolution fog by default on slow GPUs").
//   1  THE PICK     ?fogres=half or full wins; auto is HALF on the rig's Intel UHD 620 by either name (WebGPU's adapter.info, WebGL2's ANGLE renderer) and on the other integrated
//                   GPUs named; FULL on the GTX 1080 (both names), on an unknown name, and on every software renderer -- SwiftShader under any name, even an "Intel"-looking one
//   2  THE PAGES    lights-gpu.html, flight-gpu.html, lights-demo.html and ocean-default.html each pick their fog's resolution with it, from the page's ?fogres and its own
//                   adapter or renderer name, and hand it to the fog
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as FR from "../../render/fogResolution.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("fogResolution-selfcheck -- half on an integrated GPU, full everywhere else\n");

console.log("1. THE PICK");
{
    const intelGL = "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)", intelGPU = "intel gen-9", nvGL = "ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 (0x00001B80) Direct3D11 vs_5_0 ps_5_0, D3D11)", nvGPU = "nvidia pascal";
    ok("!! THE QUERY WINS: ?fogres=half on the GTX 1080, ?fogres=full on the Intel", FR.pickFogResolution({ query: "half", renderer: nvGL }) === "half" && FR.pickFogResolution({ query: "full", adapter: intelGPU }) === "full");
    ok("!! AUTO: HALF ON THE RIG'S INTEL by either name; FULL ON THE GTX 1080 by either name, and on an unknown name", FR.pickFogResolution({ renderer: intelGL }) === "half" && FR.pickFogResolution({ adapter: intelGPU }) === "half" && FR.pickFogResolution({ renderer: nvGL }) === "full" && FR.pickFogResolution({ adapter: nvGPU }) === "full" && FR.pickFogResolution({ adapter: "" }) === "full" && FR.pickFogResolution({ query: "auto", adapter: "mystery gpu" }) === "full");
    ok("!! AUTO IS HALF ON THE OTHER INTEGRATED GPUS NAMED (Apple, Mali, Adreno, PowerVR, Iris)", ["Apple M2", "Mali-G78", "Adreno (TM) 740", "PowerVR Rogue GE8320", "Intel(R) Iris(R) Xe Graphics"].every((n) => FR.pickFogResolution({ renderer: n }) === "half"));
    ok("!! AUTO IS FULL ON EVERY SOFTWARE RENDERER -- SwiftShader as the gates see it, llvmpipe, WARP -- even one whose name also says Intel; and when the page says software", ["ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)", "llvmpipe (LLVM 15.0.7, 256 bits)", "Microsoft Basic Render Driver", "Intel SwiftShader"].every((n) => FR.pickFogResolution({ renderer: n }) === "full") && FR.pickFogResolution({ adapter: intelGPU, software: true }) === "full");
}

console.log("2. THE PAGES");
{
    const pages = { "lights-gpu.html": /pickFogResolution\(\{ query: Q\.get\("fogres"\), adapter: gpuAdapterName\(adapter\)/, "flight-gpu.html": /pickFogResolution\(\{ query: new URLSearchParams\(location\.search\)\.get\("fogres"\), adapter: gpuAdapterName\(adapter\)/, "lights-demo.html": /pickFogResolution\(\{ query: Q\.get\("fogres"\), renderer: glRendererName\(gl\)/, "ocean-default.html": /pickFogResolution\(\{ query: Q\.get\("fogres"\), renderer: glRendererName\(gl\)/ };
    const handed = { "lights-gpu.html": /resolution: FOG_RES/, "flight-gpu.html": /resolution: res \}/, "lights-demo.html": /resolution: FOG_RES/, "ocean-default.html": /resolution: fres/ };
    const bad = Object.keys(pages).filter((f) => { const src = fs.readFileSync(path.join(ENG, f), "utf8"); return !pages[f].test(src) || !handed[f].test(src); });
    ok("!! EACH FOG PAGE PICKS ITS FOG'S RESOLUTION FROM ITS ?fogres AND ITS OWN ADAPTER OR RENDERER NAME, and hands it to the fog", bad.length === 0, bad.join(", ") || "lights-gpu, flight-gpu, lights-demo, ocean-default");
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29): 6 mutants. 5 RED at first -- the query ignored, every discrete card given half, Intel not integrated, software names counted integrated, the page's
// software flag ignored; "SOFTWARE NAMES GET HALF" by the picker's own name test was GREEN because isIntegrated already refused them -- the redundant test was removed.
