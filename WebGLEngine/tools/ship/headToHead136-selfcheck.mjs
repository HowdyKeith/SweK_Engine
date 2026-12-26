// WebGLEngine/tools/ship/headToHead136-selfcheck.mjs -- guards H136's library (tools/ship/headToHead136.mjs): the nudged starts, the
// verdict's three checks, and (on a device) that W' is the per-iteration path with the GPU DAT, as the lab runs it.
// SABOTAGES (scratch copy, 2026-12-16): logged below as they were run.
//   T1 NUDGE doubled in startFor ............................ RED (row 1)
//   T2 seed 0 nudged too ..................................... RED (row 1)
//   T3 median replaced by the mean ........................... RED (row 2)
//   T4 check 3 against W''s median, not its largest ........... RED (row 2)
//   T5 R's finiteness not required ........................... RED (row 2)
//   T6 W' stepped without the GPU DAT (arms.dat dropped) ...... RED (row 3)
//   T7 missing seeds / short runs accepted ................... RED (row 2)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as H from "./headToHead136.mjs";
import * as H35 from "./headToHead135.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; };
console.log("headToHead136-selfcheck -- H135 re-graded against the lab's per-iteration path\n");

// 1. the starts: seed 0 is rest exactly; seeds 1-4 move every coordinate by exactly 1e-7 m (up to rounding), differently per seed, the
//    same every time; the median
{
    const rest = Float64Array.from({ length: 300 }, (_, i) => 0.37 * Math.sin(i));
    const s0 = H.startFor(rest, 0), s1 = H.startFor(rest, 1), s1b = H.startFor(rest, 1), s2 = H.startFor(rest, 2);
    const exact = s0.every((v, i) => v === rest[i]);
    const size = [s1, s2].every((s) => s.every((v, i) => Math.abs(Math.abs(v - rest[i]) - H.NUDGE) < 1e-15));
    const both = [1, -1].every((sg) => s1.some((v, i) => Math.sign(v - rest[i]) === sg));
    const same = s1.every((v, i) => v === s1b[i]), differ = s1.some((v, i) => v !== s2[i]);
    const med = H.median([5, 1, 3]) === 3 && H.median([4, 1, 3, 2]) === 2.5;
    ok("1 starts: seed 0 is rest; seeds nudge every coordinate by 1e-7 m both ways, repeatably, differently per seed; the median",
       exact && size && both && same && differ && med && H.SEEDS.join() === "0,1,2,3,4", `rest ${exact}, size ${size}, signs ${both}, repeat ${same}, per seed ${differ}, median ${med}`);
}

// 2. the verdict
{
    const paired = () => ({ steps: 150, worstDiff: 1e-6, worstStep: 3, pairMismatches: [], maxPairs: 900, haltsPerStep: 1, readbacksPerStep: 2, msW: 1, msR: 1 });
    const free = (r, w) => H.SEEDS.flatMap((seed, k) => [{ arm: "R", seed, steps: 150, inScope: r[k], all: 0, crossSteps: 0, finite: true, pins: true }, { arm: "W", seed, steps: 150, inScope: w[k], all: 0, crossSteps: 0, finite: true, pins: true }]);
    const rd = (f = () => {}) => { const r = { steps: 150, scenes: { DRAPE: { paired: paired(), free: free([52, 40, 60, 45, 50], [41, 61, 38, 55, 47]) }, FOLD: { paired: paired(), free: free([0, 0, 0, 0, 0], [0, 0, 0, 0, 0]) } } }; f(r); return r; };
    const cases = [
        ["clean (R median 50, W' largest 61)", rd(), "HOLDS"],
        ["R median equal to W' largest", rd((r) => { r.scenes.DRAPE.free.filter((f) => f.arm === "R").forEach((f) => { f.inScope = 61; }); }), "HOLDS"],
        ["R median over W' largest", rd((r) => { r.scenes.DRAPE.free.filter((f) => f.arm === "R").forEach((f, k) => { f.inScope = [62, 62, 62, 0, 0][k]; }); }), "DOES NOT HOLD (DRAPE check 3)"],
        ["one R run large, the median not", rd((r) => { r.scenes.DRAPE.free[0].inScope = 500; }), "HOLDS"],
        ["FOLD: R crosses once, W' never", rd((r) => { r.scenes.FOLD.free.find((f) => f.arm === "R" && f.seed === 3).inScope = 1; r.scenes.FOLD.free.find((f) => f.arm === "R" && f.seed === 4).inScope = 1; r.scenes.FOLD.free.find((f) => f.arm === "R" && f.seed === 2).inScope = 1; }), "DOES NOT HOLD (FOLD check 3)"],
        ["an R run non-finite", rd((r) => { r.scenes.DRAPE.free[2].finite = false; }), "DOES NOT HOLD (DRAPE check 3)"],
        ["a W' run non-finite (not R's to answer)", rd((r) => { r.scenes.DRAPE.free[3].finite = false; }), "HOLDS"],
        ["an R pin missed", rd((r) => { r.scenes.FOLD.free[0].pins = false; }), "DOES NOT HOLD (FOLD check 3)"],
        ["a seed missing", rd((r) => { r.scenes.FOLD.free = r.scenes.FOLD.free.filter((f) => f.seed !== 4); }), "DOES NOT HOLD (FOLD check 3)"],
        ["a short free run", rd((r) => { r.scenes.DRAPE.free[5].steps = 149; }), "DOES NOT HOLD (DRAPE check 3)"],
        ["paired over 5e-6", rd((r) => { r.scenes.DRAPE.paired.worstDiff = 6e-6; }), "DOES NOT HOLD (DRAPE check 1)"],
        ["a pair set differs", rd((r) => { r.scenes.FOLD.paired.pairMismatches = [9]; }), "DOES NOT HOLD (FOLD check 2)"],
        ["a scene missing", rd((r) => { delete r.scenes.DRAPE; }), "DOES NOT HOLD (DRAPE check 0)"],
    ];
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead136.mjs "", NON-FINITE"" made """".
{ const r = rd((x) => { x.scenes.DRAPE.free[2].finite = false; x.scenes.FOLD.free[1].pins = false; x.adapter = "a card"; }), t = H.report(r), n = (re) => t.filter((l) => re.test(l)).length;
  ok("2b report names the card, gives every free run a line with its crossings and what went wrong in it, and ends with the verdict", /\(a card\), 150 steps$/.test(t[0]) && n(/^    free [RW] seed/) === 20 && n(/40 crossings in reach .*, NON-FINITE$/) === 1 && n(/NON-FINITE/) === 1 && n(/, PIN MISS$/) === 1 && n(/^  FAIL  DRAPE 3:/) === 1 && n(/^  FAIL/) === 1 && t.at(-1) === "  verdict: " + H.verdictOf(r) && /DRAPE check 3/.test(t.at(-1)), t.at(-1)); }
    const bad = cases.filter(([, r, want]) => H.verdictOf(r) !== want);
    ok("2 the verdict: R's median crossings against W''s largest, R finite with pins, all seeds at full length; checks 1-2 as H135's",
       bad.length === 0, bad.length ? bad.map(([n, r]) => `${n}: ${H.verdictOf(r)}`).join("; ") : `${cases.length} cases`);
}

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 3 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(createRequire(import.meta.url)), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h136GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))); loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), dat = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    let datCalls = 0;
    const arms = { network: (i, p, g) => wide.forward(i, p, g), resident: makeNedoResident(dev, o), dat: { fractions: (...a) => { datCalls++; return dat.fractions(...a); } } };
    // 3. W' asks the GPU DAT, as the lab's per-iteration path does: on FOLD, where the snapshot holds no pairs, the solver asks no DAT
    //    at all, so this row runs W' on a synthetic pair list: a sheet whose pairs are forced (detect replaced) for 2 steps
    {
        const S = H35.sceneFor("HANG"), { createState, stepAsync } = await import("../../physics/learned/nedoSolver.mjs");
        const forced = { ...S.contact, detect: (x) => ({ vt: [[0, 10]], ee: [] }) };
        const s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
        for (let n = 0; n < 2; n++) await stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: 5, graph: S.graph, network: arms.network, gradient: "exact", selfContact: forced, dat: arms.dat });
        const src = fs.readFileSync(path.join(ENG, "tools/ship/headToHead136.mjs"), "utf8");
        const wired = /selfContact: S\.contact, dat: arms\.dat \}\)/.test(src);
        ok("3 W' is the per-iteration path handed the GPU DAT: the library passes arms.dat to the solver, and the solver calls it once pairs exist",
           wired && datCalls > 0, `wired ${wired}, GPU DAT asked ${datCalls} time(s) over 2 steps`);
    }
}
console.log(fails ? `headToHead136-selfcheck: ${fails} check(s) FAILED` : "headToHead136-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
