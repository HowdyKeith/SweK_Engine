// WebGLEngine/tools/ship/headToHead139-selfcheck.mjs -- gate for Round H139 (brain/HEAD_TO_HEAD.md): self-contact on the
// resident step, timed on real hardware. Rows 1-6 do not touch a GPU. Row 7 runs two steps of each arm on a headless GPU.
// Sabotages (2026-12-17, each in a scratch copy, restored; all ten red by name on the first try):
//   K1 WORTH IT as R < 0.8 W' (strict) -> row 4      K6 W' without the GPU DAT          -> row 7
//   K2 the verdict on DRAPE alone      -> row 4      K7 the command measures software   -> row 5
//   K3 the contact check reads FOLD    -> row 3      K8 the contact floor strict (> 10)  -> row 3
//   K4 the contact median over all     -> row 2      K9 R run on W''s path               -> row 7
//   K5 R bound without self-contact    -> row 7      K10 halts per step not divided      -> row 2
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead139.mjs";
import * as H35 from "./headToHead135.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead139-selfcheck -- self-contact on the resident step, timed\n");

ok("1 the registration's scenes, steps, arms, threshold and contact floor", JSON.stringify(H.SCENES) === '["DRAPE","FOLD"]' && H.STEPS === 150 &&
   JSON.stringify(H.ARMS) === '["W","R"]' && H.FASTER === 0.8 && H.MIN_CONTACT_STEPS === 10);

// 2. summariseRun: medians over all steps and over contact steps only, per-step halts and readbacks for R, none for W'.
{
    const r = H.summariseRun({ arm: "R", steps: 5, ms: [10, 50, 30, 20, 40], pairs: [0, 3, 0, 2, 4], finite: true, pins: true, stats: { halts: 5, submissions: 10 } });
    const w = H.summariseRun({ arm: "W", steps: 4, ms: [1, 2, 3, 4], pairs: [0, 0, 0, 0], finite: true, pins: false, stats: null });
    const good = r.median === 30 && r.contactMedian === 40 && r.contactSteps === 3 && r.min === 10 && r.max === 50 && r.maxPairs === 4 && r.haltsPerStep === 1 && r.readbacksPerStep === 2 &&
                 w.median === 2.5 && w.contactMedian === null && w.contactSteps === 0 && w.haltsPerStep === null && w.pins === false && w.steps === 4;
    ok("2 summariseRun: median over all steps (even count averaged), over steps with pairs only, min, max, pairs, R's halts and readbacks per step, none for W'", good,
       `R ${r.median}/${r.contactMedian}/${r.contactSteps}/${r.haltsPerStep}/${r.readbacksPerStep}, W' ${w.median}/${w.contactMedian}/${w.haltsPerStep}`);
}

const run = (median, extra = {}) => ({ steps: 150, median, contactSteps: 40, finite: true, pins: true, ...extra });
const reading = (rD, wD, rF, wF, ex = {}) => ({ steps: 150, scenes: { DRAPE: { R: run(rD, ex.rD), W: run(wD, ex.wD) }, FOLD: { R: run(rF, ex.rF), W: run(wF, ex.wF) } } });
const hw = "nvidia / pascal / D3D12";
// 3. the checks
{
    const base = reading(8, 10, 8, 10), c = H.checks(base, hw);
    const sw = H.checks(base, "google / swiftshader / SwiftShader driver 5.0.0");
    const nf = H.checks(reading(8, 10, 8, 10, { wF: { finite: false } }), hw), pin = H.checks(reading(8, 10, 8, 10, { rD: { pins: false } }), hw);
    const short = H.checks(reading(8, 10, 8, 10, { rF: { steps: 149 } }), hw);
    const few = H.checks(reading(8, 10, 8, 10, { wD: { contactSteps: 9 } }), hw), tenOk = H.checks(reading(8, 10, 8, 10, { rD: { contactSteps: 10 } }), hw);
    const foldFew = H.checks(reading(8, 10, 8, 10, { rF: { contactSteps: 0 }, wF: { contactSteps: 0 } }), hw);
    const good = c.weighed && !sw.c1 && !sw.weighed && !nf.c2 && !pin.c2 && !short.c2 && !few.c3 && tenOk.c3 && foldFew.weighed;
    ok("3 checks: a software adapter, a non-finite run, a missed pin, a short run and fewer than 10 contact steps on DRAPE each fail; 10 passes; FOLD needs no contact", good,
       `base ${c.weighed}, sw ${sw.c1}, nf ${nf.c2}, pin ${pin.c2}, short ${short.c2}, 9 ${few.c3}, 10 ${tenOk.c3}, FOLD ${foldFew.weighed}`);
}
// 4. the verdict
{
    const v = (a) => H.verdictOf(reading(...a));
    const good = v([8, 10, 8, 10]) === "WORTH IT" && v([7, 10, 7, 10]) === "WORTH IT" && v([8.01, 10, 7, 10]) === "NOT WORTH IT" && v([7, 10, 8.01, 10]) === "NOT WORTH IT" && v([12, 10, 12, 10]) === "NOT WORTH IT";
    ok("4 verdict: WORTH IT only when R is at most 0.8 x W' on BOTH scenes (0.8 exactly counts)", good);
}
// 5. the report, and the command's not-run path
{
    const nr = H.report({ adapter: "google / swiftshader", smoke: false }).join("\n"), sk = H.report({ adapter: null, notRun: "no node-webgpu" }).join("\n");
    const r = { ...reading(8, 10, 8, 10), adapter: hw, verdict: "WORTH IT" };
    for (const n of H.SCENES) for (const a of H.ARMS) Object.assign(r.scenes[n][a], { contactMedian: 9, min: 1, max: 20, maxPairs: 5, haltsPerStep: a === "R" ? 0.5 : null, readbacksPerStep: a === "R" ? 1.5 : null });
    r.checks = H.checks(r, hw);
    const rep = H.report(r).join("\n"), unw = H.report({ ...r, checks: { ...r.checks, c1: false, weighed: false } }).join("\n");
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead139Cmd.mjs"), "utf8");
    const good = /NOT RUN: not a hardware adapter/.test(nr) && /NOT RUN: no node-webgpu/.test(sk) && /R\/W' 0\.80/.test(rep) && /VERDICT WORTH IT/.test(rep) && /NOT WEIGHED \(WORTH IT unweighed\)/.test(unw) &&
                 /!H\.adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /head-to-head139-smoke\.json/.test(cmd) && !/^export /m.test(cmd);
    ok("5 report: not-run lines, the ratio, the verdict and the NOT WEIGHED label; the command refuses a software adapter unless a smoke, and exports nothing", good);
}
// 6. the rig plan
{
    const plan = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8")), j = plan.jobs.find((x) => x.round === "139");
    ok("6 the rig order carries H139 as a GPU-only job with a command file", !!j && j.target && j.target.gpu === "required" && fs.existsSync(path.join(ENG, "tools/ship/headToHead139Cmd.mjs")));
}

const skip = headlessGpuSkipReason();
if (skip) { console.log("  ----  no headless GPU here (" + skip + "): row 7 not run"); }
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h139GateInstance = inst;
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const { makeDatGpu } = await import("../../physics/learned/datWgsl.mjs");
    const { makeNedoResident } = await import("../../physics/learned/nedoResident.mjs");
    const { makeNedoGpuWide } = await import("../../physics/learned/nedoWgslWide.mjs");
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), resident = makeNedoResident(dev, o), binds = [], datCalls = { n: 0 };
    const dat = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), datSpy = new Proxy(dat, { get: (t, k) => { const v = t[k]; return typeof v === "function" ? (...a) => { datCalls.n++; return v.apply(t, a); } : v; } });
    const residentSpy = { ...resident, bind: (m, g, opts) => { binds.push(opts); return resident.bind(m, g, opts); } };
    const arms = { network: (i, p, g) => wide.forward(i, p, g), resident: residentSpy, dat: datSpy };
    const W = await H.runArm("DRAPE", "W", arms, { steps: 2 }), R = await H.runArm("DRAPE", "R", arms, { steps: 2 });
    // sceneFor builds a fresh contact object per call, so compare its contents, not its identity.
    const S = H35.sceneFor("DRAPE"), b = binds[0] || {};
    const sameContact = !!b.selfContact && Object.keys(S.contact).every((k) => typeof S.contact[k] === "number" ? b.selfContact[k] === S.contact[k] : (b.selfContact[k] != null) === (S.contact[k] != null)) &&
                        b.selfContact.faces.length === S.contact.faces.length && b.selfContact.edges.length === S.contact.edges.length &&
                        Object.keys(b.selfContact.filter).length === Object.keys(S.contact.filter).length;
    // DRAPE carries no self-contact pair in its first steps, so DAT is never called in two of them: W''s step is read off the source.
    const lib = fs.readFileSync(path.join(ENG, "tools/ship/headToHead139.mjs"), "utf8"), wDat = /stepAsync\(s, S\.model, ctx, \{[^}]*selfContact: S\.contact, dat: arms\.dat \}\)/.test(lib);
    const good = W.steps === 2 && R.steps === 2 && W.ms.length === 2 && R.pairs.length === 2 && W.stats === null && R.stats && R.stats.submissions >= 2 && W.finite && R.finite && W.pins && R.pins &&
                 binds.length === 1 && sameContact && b.gradient === LAB_GRADIENT && wDat;
    ok("7 on a headless GPU: two DRAPE steps of each arm; W' goes through the GPU DAT, R is bound once with the scene's self-contact and the lab's gradient and reads back every step", good,
       `steps ${W.steps}/${R.steps}, R readbacks ${R.stats && R.stats.submissions}, binds ${binds.length}, selfContact ${sameContact}, gradient ${b.gradient === LAB_GRADIENT}, W' step hands in self-contact and the GPU DAT ${wDat} (DAT calls in 2 steps: ${datCalls.n})`);
}
console.log(fails ? `\nheadToHead139-selfcheck: ${fails} FAILED` : "\nheadToHead139-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
