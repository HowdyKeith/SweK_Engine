// WebGLEngine/physics/learned/nedoLabResident-selfcheck.mjs -- 2026-12-16 (item 1, after v4949)
//
// THE LAB'S CLOTH ON THE RESIDENT WGSL STEP (physics/learned/nedoResident.mjs: the whole NeDO step on the device, H125; the exact
// gradient, H131; checked on a GTX 1080 by H132). physics/learned/nedoLabScene.mjs uses it only where self-contact cannot act --
// residentEligible(scene, selfContact): HANG and TWIST always (no pair formed in 300 steps with contact on, and their contact-on and
// contact-off runs were bit-identical, probe 2026-12-16), DRAPE only with self-contact off (it forms up to 1,025 pairs from step 44 and
// contact moves it up to 5.2 cm), FOLD never. A contact-on resident sheet is checked for pairs every RESIDENT_CHECK_EVERY steps and the
// first pair hands the state back to stepAsync, after reading its snapshot and history back from the device.
//
// Rows 1-3 run anywhere; rows 4-7 need a headless WebGPU device (SwiftShader here) and say so when there is none.
// NOT checked here: the frame time on a real card (H125 measured the resident step 39% cheaper per step at 21x21 and 20 iterations on a
// GTX 1080; this gate times nothing), and the resident step on FOLD's floor, which it is never given.
//
// SABOTAGED in a scratch worktree (2026-12-16), every one red by name:
//   L1 residentEligible true for every lab sheet (DRAPE with contact on goes resident) -> rows 1 and 5
//   L2 leaving the resident path without reading the state back (a fresh state instead) -> row 6
//   L3 the safety net never fires -> row 7
//   L4 the page stops returning the resident step -> row 3
//   L5 the resident step bound with NeDO's lagged gradient, not the lab's exact one -> row 3 (no HANG/TWIST step can tell; said at the row)
//   L6 a fresh state not loaded onto the device -> row 8, added for it: the first draft went 0 red, because step() loads a never-loaded
//      state by itself and only a state REPLACED on a bound sheet (the solver switched away and back) reaches the refusal
//   L7 the resident path never taken -> rows 4, 5, 6 and 7
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as LS from "./nedoLabScene.mjs";
import { loadWeights } from "./nedoNet.mjs";
import { makeNedoResident } from "./nedoResident.mjs";
import { makeNedoGpuWide } from "./nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "../../tools/ship/headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
const maxDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };
// three steps of float32 device arithmetic against float64: H132 measured one step within 9.2e-7 m on a GTX 1080; here (SwiftShader) 4.5e-8 m
const TOL = 1e-6;
console.log("nedoLabResident-selfcheck -- the lab's HANG / DRAPE / TWIST on the resident WGSL step, where self-contact cannot act\n");

// 1. the rule
const table = [["HANG", true, true], ["HANG", false, true], ["TWIST", true, true], ["TWIST", false, true], ["DRAPE", true, false], ["DRAPE", false, true], ["FOLD", true, false], ["FOLD", false, false], ["NOPE", false, false]];
const bad = table.filter(([s, c, want]) => LS.residentEligible(s, c) !== want);
ok("1 residentEligible: HANG and TWIST always, DRAPE only with self-contact off, FOLD never", bad.length === 0 && LS.NO_PAIR_SCENES.join() === "HANG,TWIST" && LS.RESIDENT_CHECK_EVERY === 30,
   bad.length ? "wrong for " + bad.map(([s, c]) => `${s} contact ${c ? "on" : "off"}`).join(", ") : "9 cases, check every 30 steps");

// 2. no device, no change: a resident handed in without a network leaves the CPU path bit for bit as it was
{
    const fake = { bind() { throw new Error("bound without a network"); } };
    const a = LS.makeCloth({ scene: "HANG", iterations: 5, weights }), b = LS.makeCloth({ scene: "HANG", iterations: 5, weights, resident: fake });
    for (let k = 0; k < 2; k++) { a.step(); b.step(); }
    ok("2 a resident with no network is never bound: the CPU path is unchanged bit for bit", b.path === "cpu" && maxDiff(a.x, b.x) === 0, `path ${b.path}, diff ${maxDiff(a.x, b.x)}`);
}

// 3. the scene entry can take a resident step, and the page no longer hands one in (2026-12-17, H133 and H139: on the GTX 1080 the resident
// step was 1.03-1.45x slower than the per-iteration path on HANG and TWIST, 1.55x with self-contact; Keith: "do both")
{
    const page = fs.readFileSync(path.join(ENG, "physics-lab.html"), "utf8"), scn = fs.readFileSync(path.join(ENG, "physics/learned/nedoLabScene.mjs"), "utf8");
    const wired = !/makeNedoResident/.test(page) && /let network = null, dat = null, resident = null;/.test(page) && /return \{ weights, network, dat, resident \}/.test(page) &&
                  !/resident = (?!null)/.test(page.slice(page.indexOf("async function loadNedo"), page.indexOf("return { weights, network, dat, resident }")));
    // and bound with the lab's gradient (exact, H128/H131): on HANG and TWIST exact and nedo agree bit for bit, so no step below can tell
    const handed = /s\.cloth\.setResident\(loaded\.network \? loaded\.resident \|\| null : null\)/.test(scn) && /s\.cloth\.setResident\(null\)/.test(scn) &&
                   /resident\.bind\(model, graph, \{ gradient: LAB_GRADIENT \}\)/.test(scn) && LS.LAB_GRADIENT === "exact";
    ok("3 physics-lab.html no longer builds the resident step (H133, H139); the scene entry still hands one to the cloth when given it (and drops it when the device fails)", wired && handed, `page builds none ${wired}, scene entry ${handed}`);
}

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 4-7 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__labResidentInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), wide = makeNedoGpuWide(dev, o), network = (i, p, g) => wide.forward(i, p, g);
    const run = async (c, k) => { for (let i = 0; i < k; i++) { const r = c.step(); if (r && r.then) await r; } return c; };

    // 4. HANG on the resident step agrees with the CPU path
    {
        const gpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights, network, resident: R }), 3), cpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights }), 3);
        const d = maxDiff(gpu.x, cpu.x);
        ok(`4 HANG at 10 iterations runs on the resident step and stays within ${TOL} m of the CPU path over 3 steps, pins held`, gpu.path === "resident" && d <= TOL && gpu.pinsOk && gpu.finite && gpu.nedo.resident === true,
           `path ${gpu.path}, ${d.toExponential(2)} m`);
    }
    // 5. DRAPE: resident only with self-contact off
    {
        const on = await run(LS.makeCloth({ scene: "DRAPE", iterations: 10, weights, network, resident: R, selfContact: true }), 1);
        const off = await run(LS.makeCloth({ scene: "DRAPE", iterations: 10, weights, network, resident: R, selfContact: false }), 1);
        ok("5 DRAPE with self-contact on stays on the per-iteration path; with it off it goes resident", on.path === "webgpu" && off.path === "resident", `on: ${on.path}, off: ${off.path}`);
    }
    // 6. the hand-off: leaving the resident path reads the snapshot and history back, then carries on
    {
        const c = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights, network, resident: R }), 2);
        c.residentOff = true;
        await run(c, 1);
        const cpu = await run(LS.makeCloth({ scene: "HANG", iterations: 10, weights }), 3), d = maxDiff(c.x, cpu.x);
        ok(`6 a resident sheet that leaves reads its state back (snapshot and history) and carries on within ${TOL} m of the CPU path`,
           c.path === "webgpu" && c.nedo.resident === false && c.nedo.history && c.nedo.history.lastGradient.length === 3 * c.n && c.frame === 3 && c.finite && d <= TOL,
           `path ${c.path}, history ${!!c.nedo.history}, ${d.toExponential(2)} m`);
    }
    // 7. the safety net: a pair found at the check leaves the resident path; none found, it stays
    {
        const every = LS.RESIDENT_CHECK_EVERY;
        const seen = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, pairCheck: () => 1 }), every);
        const none = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, pairCheck: () => 0 }), every);
        const off = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R, selfContact: false, pairCheck: () => 1 }), every);
        ok(`7 a pair at the step-${every} check leaves the resident path; no pair, or self-contact off, stays`, seen.residentOff === true && none.residentOff === false && off.residentOff === false,
           `pair: ${seen.residentOff}, none: ${none.residentOff}, contact off: ${off.residentOff}`);
    }
    // 8. a fresh state on the same bound sheet (the solver switched to XPBD and back) is loaded onto the device, not refused
    {
        const c = await run(LS.makeCloth({ scene: "HANG", iterations: 5, weights, network, resident: R }), 2);
        c.setSolver("XPBD"); await run(c, 1); c.setSolver("NEDO");
        let err = null; try { await run(c, 2); } catch (e) { err = String(e.message || e); }
        ok("8 switching XPBD and back hands the resident step a fresh state, which it loads and steps", !err && c.path === "resident" && c.frame === 5 && c.finite && c.pinsOk, err || `path ${c.path}, frame ${c.frame}`);
    }
}
console.log("nedoLabResident-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
