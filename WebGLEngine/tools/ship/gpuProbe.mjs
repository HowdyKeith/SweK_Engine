#!/usr/bin/env node
// WebGLEngine/tools/ship/gpuProbe.mjs -- UNNUMBERED (the version is chosen at ship time) (the gate is tools/ship/peerJobs-selfcheck.mjs)
//
// THE GPU PROBE A PEER RUNS BEFORE IT CLAIMS A JOB THAT NAMES A GPU CLASS (tools/ship/peerJobs.mjs's target.adapter). A card being listed is not a GPU that runs: the 1080 listed its
// card and failed in the browser on dxcompiler.dll error 87. So this runs ONE compute dispatch on the native adapter (tools/ship/headlessGpu.mjs's runWgslComputeNative, the Dawn every
// native gate uses), reads it back, and checks every number. It prints one JSON line: { ok, key, adapter, software, values, ms, reason, at }.
// It runs in ITS OWN PROCESS (tools/ship/peerJobsCmd.mjs spawns it with a time limit), so a driver that crashes the process takes the probe down and not the peer: a crash is a failed probe.
// What it does NOT prove: that a browser on this box reaches the same adapter (a realGpuRun job's page). A job that fails there fails as a job, and is retried, and its log says why.
"use strict";
import { pathToFileURL } from "node:url";
import { runWgslComputeNative } from "./headlessGpu.mjs";
import { adapterKey } from "./peerJobs.mjs";

export const PROBE_N = 64;
/** The probe's kernel: out[i] = 3 i + 1, in f32 (exact for i < 64). */
export const PROBE_WGSL = `@group(0) @binding(0) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3u) { if (g.x < ${PROBE_N}u) { out[g.x] = f32(g.x) * 3.0 + 1.0; } }`;
/** Adapter text that names a software rasteriser (headlessGpu's own list). */
export const SOFTWARE = /swiftshader|llvmpipe|softwarerasterizer|microsoft basic render|lavapipe|warp/i;
/** The probe's verdict from a runWgslComputeNative result: { ok, key, adapter, software, reason }. Pure. */
export function probeVerdict(r, platform) {
    const adapter = r && r.adapter ? r.adapter : null, key = adapterKey(platform, adapter);
    const software = !!adapter && SOFTWARE.test([adapter.vendor, adapter.architecture, adapter.description].filter(Boolean).join(" "));
    if (!r || r.ok !== true) return { ok: false, key, adapter, software, reason: (r && (r.reason || (r.errors || []).join("; "))) || "no result" };
    const v = r.values || [], right = v.length === PROBE_N && v.every((x, i) => x === 3 * i + 1);
    if (!right) return { ok: false, key, adapter, software, reason: `the dispatch read back wrong numbers (${v.length} values${v.length ? ", first " + v[0] : ""})` };
    if (!key) return { ok: false, key, adapter, software, reason: "the adapter has no vendor" };
    return { ok: true, key, adapter, software, reason: "" };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const t0 = Date.now();
    let r;
    try { r = await runWgslComputeNative({ code: PROBE_WGSL, outCount: PROBE_N, workgroups: 1 }); } catch (e) { r = { ok: false, reason: "threw: " + String(e).slice(0, 200) }; }
    const v = probeVerdict(r, process.platform);
    console.log(JSON.stringify({ ...v, values: (r && r.values ? Array.from(r.values).slice(0, 4) : []), ms: Date.now() - t0, at: new Date().toISOString().replace(/\.\d+Z$/, "Z") }));
    process.exitCode = v.ok ? 0 : 1;
}
