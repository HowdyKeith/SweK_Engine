// WebGLEngine/tools/ship/headToHead132.mjs -- Round H132 of brain/HEAD_TO_HEAD.md (registered 2026-12-16)
// ---------------------------------------------------------------------------------------------------------------
// H131'S CHECKS ON REAL HARDWARE: the exact-gradient resident step (physics/learned/nedoResident.mjs) graded by
// H131's library, checks and bounds unchanged (tools/ship/headToHead131.mjs), plus
//   5  the adapter is hardware (H103's rule)
// Opens no device: the command (headToHead132Cmd.mjs) hands one in.
// ---------------------------------------------------------------------------------------------------------------
import fs from "node:fs";
import path from "node:path";
import * as H131 from "./headToHead131.mjs";
import * as H125 from "./headToHead125.mjs";
import { adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

export { adapterIsHardware, SOFTWARE };
export const H125_CONTACT_REL = 2.23e-6;   // H125 check 1, DRAPE step 20, on Greener's GTX 1080 (prediction 3's yardstick)

/** H131's whole reading on a device. G: the WebGPU globals (GPUBufferUsage, GPUMapMode, GPUShaderStage). */
export async function readOn(dev, G, eng) {
    const dir = path.join(eng, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), R0 = makeNedoResident(dev, { ...o, stepCode: H131.withoutExactBlock() });
    const binds = { exact: (m, g) => R.bind(m, g, { gradient: "exact" }), nedo: (m, g) => R.bind(m, g), plain: (m, g) => R0.bind(m, g) };
    const d20 = H131.drapeAt20();
    const cases = [{ case: "DRAPE step 20", model: d20.model, x: d20.problem.x0, ctx: d20.problem.ctx }, ...H125.pinnedCases()];
    const grad = await H131.gradients(binds, cases), steps = await H131.steps(binds.exact, W, d20);
    return { grad, steps };
}

/** H131's four checks and check 5. */
export function checks(reading, adapter) {
    const c = H131.checks(reading.grad, reading.steps), c5 = adapterIsHardware(adapter);
    return { ...c, c5, weighed: c.weighed && c5 };
}

export function report(r) {
    if (!r.grad) return [`ADAPTER ${r.adapter || "none"}`, r.notRun ? `NOT RUN: ${r.notRun}` : "NOT RUN: not a hardware adapter (H103's rule); --allow-software for a smoke"];
    const c = r.checks;
    return [`ADAPTER ${r.adapter}`,
        ...r.grad.map((g) => `GRADIENT ${g.case} (${g.contacts} in contact): exact vs float64 ${g.rel.toExponential(2)}; switch off == H125's kernel ${g.offIsPlain}; exact vs nedo ${g.exactVsNedo.toExponential(2)}${g.exactIsNedo ? " (bitwise equal)" : ""}`),
        `STEPS from DRAPE 20 at ${r.steps.iterations} iterations, exact gradient: ${r.steps.maxDiff.map((e) => e.toExponential(2)).join(", ")} m; finite ${r.steps.finite}; pins ${r.steps.pins}`,
        `CHECKS 1 ${c.c1} 2 ${c.c2} 3 ${c.c3} 4 ${c.c4} 5 ${c.c5}`,
        `VERDICT ${c.weighed ? "WEIGHED: THE EXACT-GRADIENT RESIDENT STEP HOLDS ON " + r.adapter : "NOT WEIGHED"}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
