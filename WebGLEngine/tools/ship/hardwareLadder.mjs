// WebGLEngine/tools/ship/hardwareLadder.mjs -- which launch arguments put headless WebGL2 on the box's GPU (Round F; the same ladder tools/ship/spriteStackRun-selfcheck.mjs carries inline)
//
// The first rig run of the Round C Run gate landed on SwiftShader because its "hardware" launch was only --enable-webgl --ignore-gpu-blocklist (docs/sprite-stacking.md section 8). The ladder's first rung is
// the harness's own pair for the platform (tools/ship/webgpuHarness.mjs hardwareArgsFor), the second (win32 only) is ANGLE on D3D11 alone, the last is that first launch. Each rung is PROBED -- a WebGL2
// context in a blank page, its unmasked renderer read -- and the first whose renderer is not software is the one a run uses; if none is, the run uses the first rung and is read as software. The run's own
// renderer string stays the authority. This module launches nothing by itself: probeRenderer is handed a playwright `chromium`.
"use strict";
import { HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { hardwareArgsFor } from "./webgpuHarness.mjs";

export const WEBGL_FLAGS = Object.freeze(["--enable-webgl", "--ignore-gpu-blocklist"]);
export const SOFT = /swiftshader|llvmpipe|software|basic render|mesa offscreen|softpipe/i;

export const hardwareLadder = (platform) => [
    { name: "the harness's hardware pair", args: [...hardwareArgsFor(platform), ...WEBGL_FLAGS] },
    ...(platform === "win32" ? [{ name: "ANGLE on D3D11 alone", args: ["--use-angle=d3d11", ...WEBGL_FLAGS] }] : []),
    { name: "the browser's own choice (the Round C gate's first version)", args: [...WEBGL_FLAGS] },
];

/** The first probe whose renderer is not software and not empty, or null. */
export const pickRung = (probes) => probes.find((q) => q.renderer && !SOFT.test(q.renderer)) || null;

/** Probe the rungs in order until one reaches a GPU: { probes, won, rung }. `probe(args)` answers a renderer string and may throw. */
export async function climb(ladder, probe) {
    const probes = [];
    for (const rung of ladder) {
        let renderer = "", err = "";
        try { renderer = await probe(rung.args); } catch (e) { err = String((e && e.message) || e).split("\n")[0].slice(0, 120); }
        probes.push({ rung, renderer, err });
        if (renderer && !SOFT.test(renderer)) break;
    }
    const won = pickRung(probes);
    return { probes, won, rung: (won || probes[0]).rung };
}

export async function probeRenderer(chromium, args) {
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args] });
    try {
        const page = await (await b.newContext()).newPage();
        return await page.evaluate(() => {
            const gl = document.createElement("canvas").getContext("webgl2");
            if (!gl) return "";
            const ext = gl.getExtension("WEBGL_debug_renderer_info");
            return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        });
    } finally { await b.close(); }
}
