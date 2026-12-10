// WebGLEngine/tools/ship/presentArgs.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// *** PRESENT_ARGS, CHOSEN BY MEASUREMENT ON THE BOX THAT RUNS THE GATE, NOT WRITTEN DOWN ONCE (2026-12-10). ***
//
// The flags under which a Linux box PRESENTS a WebGPU canvas have been written down twice and been wrong twice:
//   v4739 measured --use-angle=swiftshader presenting and everything else losing the device;
//   v4942 measured the opposite on the same browser build (Playwright chromium 1243): --use-angle=swiftshader lost the device
//         ("Instance dropped in popErrorScope", createBuffer "too large for the implementation") and --use-angle=vulkan presented;
//   2026-12-10, a fresh sandbox, the same build 1243: v4942's set LOSES it again. A bare canvas drawn 60 frames under
//         --use-angle=vulkan ends "Device was destroyed." every time, and the GPU process logs that ANGLE's Vulkan display
//         cannot initialise (no VK_KHR_surface on SwiftShader's Vulkan) and that it cannot create the swap chain's shared
//         image; under --use-angle=swiftshader the same canvas survives, three runs of three. With the shared constant on
//         vulkan, pageShot (1 red), fsrThreeWorld (2), devicePresent (1), splatGpuPage and gpuTimerOverlay were red; on
//         swiftshader all five were green (devicePresent's one red there was its own literal check that the list said vulkan).
// So which of the two works is a property of the box and the session -- the build did not change between the second and
// third readings -- and a constant flips every time it is measured somewhere new. This module asks the box: once per
// boot it launches each candidate on a 60-frame canvas, keeps the FIRST whose device is still alive half a second after
// the last frame, and caches the choice in the OS temp directory keyed by the browser binary and the boot. If neither
// survives it keeps the first candidate and says so in PRESENT_PROBE (a gate drawing under it goes red on its own rows,
// which is the right outcome: nothing on that box presents). Off Linux it is LAUNCH_ARGS, as before, and nothing runs.
//
// Only the gates and tools that want a PRESENTED frame import this file (seventeen at the time of writing); the 350 that
// import webgpuHarness.mjs do not, so none of them pays the probe. The probe costs about four seconds, once per boot.
//
// Held by tools/ship/devicePresent-selfcheck.mjs section 3 (the chosen set presents, and the probe named its reading).
//
// SABOTAGED (2026-12-10), restored byte for byte, the boot cache cleared before each:
//   P1 candidates swapped and the probe's verdict ignored (vulkan taken unmeasured) -> devicePresent 1 red (section 3 does not present), splatGpuPage 7 red;
//   P2 candidates swapped, the probe left alone -> 0 red: it read vulkan lost, swiftshader alive, and took swiftshader (the order is not what decides);
//   P3 the probe never calls a device alive -> devicePresent 1 red ("NEITHER SURVIVED" in the flag row), splatGpuPage 0 (the first candidate is kept).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import { LAUNCH_ARGS } from "./webgpuHarness.mjs";
import { resolvePlaywright, HEADLESS_SHELL } from "./playwrightResolve.mjs";

const BASE = ["--enable-unsafe-webgpu", "--enable-features=Vulkan", "--use-vulkan=swiftshader"];
/** The two compositor flags measured to present on some box and lose the device on another; tried in this order. */
export const PRESENT_CANDIDATES = Object.freeze([
    Object.freeze([...BASE, "--use-angle=swiftshader"]),
    Object.freeze([...BASE, "--use-angle=vulkan"]),
]);

const PAGE = `<!doctype html><canvas id=c width=64 height=64></canvas><script>
window.__probe = (async () => {
  if (!navigator.gpu) return { alive: false, why: "no navigator.gpu" };
  const a = await navigator.gpu.requestAdapter(); if (!a) return { alive: false, why: "no adapter" };
  const d = await a.requestDevice(); let lost = ""; d.lost.then((i) => { lost = i.message || "lost"; });
  const ctx = document.getElementById("c").getContext("webgpu");
  ctx.configure({ device: d, format: navigator.gpu.getPreferredCanvasFormat(), alphaMode: "premultiplied" });
  let f = 0;
  await new Promise((res) => { const fr = () => { if (lost) return res(); const e = d.createCommandEncoder();
    e.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 1, 1] }] }).end();
    d.queue.submit([e.finish()]); if (++f < 60) requestAnimationFrame(fr); else res(); }; requestAnimationFrame(fr); setTimeout(res, 10000); });
  await new Promise((r) => setTimeout(r, 500));
  return { alive: !lost && f >= 60, frames: f, why: lost || (f < 60 ? "only " + f + " frames in 10 s" : "") };
})();
</script>`;

/** Launch one candidate on a 60-frame canvas; { alive, frames, why }. Exported for the gate that holds this file. */
export async function probeCandidate(args) {
    const { chromium } = resolvePlaywright(); if (!chromium) return { alive: false, why: "no Playwright" };
    const srv = http.createServer((q, r) => { r.writeHead(200, { "Content-Type": "text/html" }); r.end(PAGE); });
    await new Promise((res) => srv.listen(0, "127.0.0.1", res));
    let b = null;
    try {
        b = await chromium.launch({ ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}), args: [...args] });
        const p = await b.newPage();
        await p.goto(`http://127.0.0.1:${srv.address().port}/`);
        return await p.evaluate(() => window.__probe);
    } catch (e) { return { alive: false, why: String(e.message || e).split("\n")[0] }; }
    finally { if (b) await b.close().catch(() => {}); srv.close(); }
}

function cacheFile() {
    let boot = ""; try { boot = fs.readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim(); } catch { boot = String(Math.round(Date.now() / 1000 - os.uptime())); }
    const key = crypto.createHash("sha256").update(JSON.stringify([HEADLESS_SHELL || "", boot, PRESENT_CANDIDATES])).digest("hex").slice(0, 16);
    return path.join(os.tmpdir(), `swek-present-args-${key}.json`);
}

async function choose() {
    if (process.platform !== "linux") return { args: [...LAUNCH_ARGS], reading: "not Linux: LAUNCH_ARGS, nothing probed", cached: false };
    const f = cacheFile();
    try { const c = JSON.parse(fs.readFileSync(f, "utf8")); if (Array.isArray(c.args) && PRESENT_CANDIDATES.some((k) => k.join(" ") === c.args.join(" "))) return { ...c, cached: true }; } catch { /* probe */ }
    const tried = [];
    for (const k of PRESENT_CANDIDATES) {
        const r = await probeCandidate(k); tried.push(`${k[k.length - 1]}: ${r.alive ? "alive after 60 frames" : "lost (" + (r.why || "?") + ")"}`);
        if (r.alive) { const out = { args: [...k], reading: tried.join("; ") }; try { fs.writeFileSync(f, JSON.stringify(out)); } catch { /* uncached */ } return { ...out, cached: false }; }
    }
    return { args: [...PRESENT_CANDIDATES[0]], reading: tried.join("; ") + " -- NEITHER SURVIVED; keeping the first", cached: false };
}

const CHOSEN = await choose();
/** The flags a gate or tool that wants a PRESENTED WebGPU frame launches with, as this box measured them. */
export const PRESENT_ARGS = Object.freeze(CHOSEN.args);
/** What the probe saw (or that the choice came from this boot's cache), for a gate to print. */
export const PRESENT_PROBE = Object.freeze({ reading: CHOSEN.reading, cached: CHOSEN.cached });
