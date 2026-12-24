// WebGLEngine/tools/ship/headToHead134-selfcheck.mjs -- gate for Round H134 (brain/HEAD_TO_HEAD.md) and for
// physics/learned/nedoWgslFused.mjs: NeDO's network in five dispatches, bit-identical to H119's seventeen.
// Rows 1-6 do not touch a GPU. Row 7 runs both kernels on a headless GPU.
// Sabotages (2026-12-16, each in a scratch copy, restored):
//   F1 norm2 written to a (the race between vertex workgroups) -> rows 5 and 7 (the emulator showed it as a different answer)
//   F2 the MLP's hidden layer into b (4C per vertex, overlapping other vertices' b) -> rows 5 and 7
//   F3 encoder 1 drops a channel               -> row 7
//   F4 the storage barrier between the neighbour mean and the projection removed -> row 7
//   F5 FASTER as any gain                      -> row 2
//   F6 WIDE's timed call not awaited           -> 0 red at first: row 3's fake spent its time before it returned, so an unawaited
//      call still looked timed. The fake now spends its time when it resolves -> row 3.
// 2026-12-22, row 7 made to depend on the adapter and row 7b added (the rule and its own sabotages are in headToHead119's gate): A9 the adapter renamed to an Intel and the fused kernel's neighbour mean broken -> 7b alone
//   (row 7 says NOT CLAIMED); A10 the same kernel fault on this adapter -> 7 and 7b.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead134.mjs";
import { forwardCompare } from "./headToHead98.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as FU from "../../physics/learned/nedoWgslFused.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead134-selfcheck -- NeDO's network in five dispatches\n");
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));

ok("1 the registration's constants: H119's four sides, 20 interleaved calls after 3 warm-ups, FASTER at 0.9 x WIDE at 21 a side",
   JSON.stringify(H.SIDES) === "[21,41,81,161]" && H.REPS === 20 && H.WARMUP === 3 && H.FASTER === 0.9 && H.AT === 21);
{
    const id7 = Array.from({ length: 7 }, (_, i) => ({ case: "c" + i, identical: true, finite: true })), hw = "nvidia / pascal / D3D12";
    const tm = (r21, r161 = 1) => [{ side: 21, wide: 10, fused: 10 * r21 }, { side: 161, wide: 100, fused: 100 * r161 }];
    const v = (r21, r161) => H.verdictOf({ identity: id7, timing: tm(r21, r161) });
    const bad = [["software", H.checks({ identity: id7, timing: tm(0.5) }, "google / swiftshader").c1], ["one different", H.checks({ identity: id7.map((x, i) => i === 6 ? { ...x, identical: false } : x), timing: tm(0.5) }, hw).c3],
                 ["six cases", H.checks({ identity: id7.slice(1), timing: tm(0.5) }, hw).c3], ["non-finite", H.checks({ identity: id7, timing: [{ side: 21, wide: NaN, fused: 1 }] }, hw).c2]].filter(([, x]) => x !== false);
    ok("2 FASTER reads side 21 only (0.9 passes, 0.901 does not, 161 is reported); check 3 needs all 7 cases identical; each check fails on its own",
       v(0.9, 2) === "FASTER" && v(0.901, 0.1) === "NOT FASTER" && H.checks({ identity: id7, timing: tm(0.5) }, hw).weighed && bad.length === 0, bad.map((b) => b[0]).join(", "));
}
{
    // a call that takes a turn of the event loop and spends its time when it resolves: an unawaited call reads as 0 ms (F6)
    let t = 0; const log = [], f = (name, d) => () => { log.push(name); return new Promise((r) => setImmediate(() => { t += d; r(); })); };
    const r = await H.timingAt(f("W", 4), f("F", 1), 21, 3, 2, () => t);
    ok("3 timingAt: warm-ups untimed, then WIDE and FUSED interleaved, each the time to its awaited end, medians compared",
       log.join("") === "WFWF" + "WFWFWF" && r.wide === 4 && r.fused === 1 && r.ratio === 0.25 && r.n === 441, `${log.join("")} wide ${r.wide} fused ${r.fused}`);
}
{
    const nr = H.report({ adapter: "google / swiftshader" }), id7 = Array.from({ length: 7 }, (_, i) => ({ case: "c" + i, identical: true, finite: true }));
    const w = H.report({ adapter: "nvidia", identity: id7, timing: [{ side: 21, n: 441, wide: 2, fused: 1, ratio: 0.5 }], checks: { c1: true, c2: true, c3: false, weighed: false }, verdict: "FASTER" });
    ok("4 the report says NOT RUN without a reading and NOT WEIGHED (with the unweighed verdict) when a check fails", /NOT RUN/.test(nr.join()) && /NOT WEIGHED \(FASTER unweighed\)/.test(w.at(-1)));
}
{
    const code = FU.nedoKernelFused(manifest);
    const body = (name) => { const i = code.indexOf("fn " + name + "("); return code.slice(i, code.indexOf("\n}\n", i)); };
    const v2 = body("f_vtx2"), hd = body("f_head");
    // the race the fused kernel avoids: in f_vtx2, every vertex's workgroup reads its neighbours' a while other workgroups run on
    const aWrites = (v2.match(/layerNorm\(L_h\(\), L_(\w+)\(\)/g) || []).map((m) => m.match(/L_(\w+)\(\)\s*$/)?.[0] || m);
    ok("5 the fused passes are the five registered (D1 and D5 H119's own entry points), and in the per-vertex pass no write goes where a neighbour's workgroup reads: norm2 and the output norm write X (not a), the MLP's hidden layer goes to M (not b), and the pooled mean reads X",
       JSON.stringify(FU.FUSED) === '[["p_rms","one"],["f_vtx1","vtx"],["f_vtx2","vtx"],["f_head","one"],["p_scale","n3"]]' &&
       /layerNorm\(L_h\(\), L_x\(\), v, \w+, \w+\); \}[\s\S]*layerNorm\(L_h\(\), L_x\(\), v,/.test(v2) && !/L_a\(\)[^;]*=|layerNorm\([^)]*L_a\(\)/.test(v2.replace(/scr\[L_a\(\) \+ topo/, "")) &&
       /scr\[L_m\(\) \+ 4u \* C \* v \+ o\] = gelu/.test(v2) && !/scr\[L_b\(\) \+ 4u/.test(v2) && /scr\[L_x\(\) \+ v \* C \+ c\]/.test(hd) && FU.extraFloats(441) === 5 * 96 * 441,
       `layer norms in f_vtx2 write ${(v2.match(/layerNorm\(L_h\(\), L_\w+/g) || []).join(", ")}`);
}
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead134Cmd.mjs"), "utf8"), plan = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8")), job = plan.jobs.find((j) => j.round === "134");
    ok("6 the command offers the read phase, narrows sides only for a smoke, and the rig order holds a GPU-required H134", /args\[0\] === "read"/.test(cmd) && /si >= 0 && SMOKE \?/.test(cmd) && !!job && job.target && job.target.gpu === "required");
}
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 7 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h134Instance = inst;
    const adapter = await inst.requestAdapter(), name = H.adapterName(adapter && adapter.info), dev = await adapter.requestDevice();
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const W = makeNedoGpuWide(dev, o), F = FU.makeNedoGpuFused(dev, o), fixtures = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const r = await H.identity(fixtures, (i, p, g) => W.forward(i, p, g), (i, p, g) => F.forward(i, p, g), [21]);
    const id = H.identityOn(name, r, 4);
    if (id.ok === null) console.log(`  ----  7 NOT CLAIMED on this adapter (equal bits were measured on SwiftShader and NVIDIA Pascal only; row 7b grades the kernel here)   ${id.text}`);
    else ok("7 on this box's GPU the fused kernel is bit-identical to H119's on H97's three fixtures and the 21-side sheet, every value finite", id.ok, id.text);
    const pf = await forwardCompare(fixtures, loadWeights(manifest, o.bytes), (i, p, g) => F.forward(i, p, g));
    ok("7b !! on ANY adapter the fused kernel is within H98's registered 1e-5 of the JavaScript port, update and log scale, on H97's three fixtures", H.withinPort(pf), `${name}; ${pf.map((x) => `${x.case} ${x.update.toExponential(2)}/${x.logScale.toExponential(2)}`).join(", ")}`);
}
console.log("headToHead134-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
