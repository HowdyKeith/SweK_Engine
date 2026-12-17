// WebGLEngine/tools/ship/headToHead140-selfcheck.mjs -- gate for Round H140 (brain/HEAD_TO_HEAD.md): where the resident step
// lost its speed. Rows 1-7 need no GPU; row 8 steps each arm once on a headless GPU.
// Sabotages (2026-12-17, each in a scratch worktree, restored):
//   M1 REPAIRABLE strict (<)        -> row 4      M7 steps not awaited                -> row 2
//   M2 the verdict against G        -> 0 red at first: every G in row 4 was at least F. Row 4 now has a G below F -> row 4
//   M3 the fastest ignores E        -> row 4      M8 E's path never read              -> 0 red at first: only row 8 stepped a lab
//   M4 D on NeDO's gradient         -> row 8         cloth, always on its path. Row 2b hands armEFG cloths on the wrong path -> row 2b
//   M5 F on H119's network          -> row 8      M9 H125 reproduced on one number    -> row 5
//   M6 the warm-up timed            -> 0 red, and harmless: the sabotage timed the warm-up into a list nothing read. Redone as the
//      timed loop running warm + timed steps -> row 2      M10 the command measures software -> row 6
//   M11 A bound without NeDO's gradient -> row 8          M12 H125's harness off its pins passes -> row 3
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead140.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead140-selfcheck -- where the resident step lost its speed\n");

ok("1 the registration's cells, sheet, steps, threshold, H125's reading and tolerance, and the lab arms' paths",
   JSON.stringify(H.CELLS) === '[["TWIST",20],["HANG",10]]' && H.SHEET.side === 21 && H.SHEET.iterations === 20 && H.WARMUP === 5 && H.TIMED === 60 && H.FASTER === 0.8 &&
   H.H125_READ.resident === 40.3 && H.H125_READ.perCall === 66.3 && H.H125_TOL === 0.2 && JSON.stringify(H.LAB_ARMS) === '{"E":"resident","F":"webgpu","G":"webgpu"}');

// 2. timeSteps: warm-up untimed, every step awaited (a fake whose steps take an event-loop turn counts overlaps), ok() on every timed step
{
    let clock = 0, live = 0, overlap = 0, calls = 0; const seen = [];
    const stepFn = async (i) => { calls++; live++; if (live > 1) overlap++; await new Promise((r) => setImmediate(r)); clock += i < 2 ? 100 : i; live--; };
    const r = await H.timeSteps(stepFn, (i) => { seen.push(i); return i !== 99; }, { warm: 2, timed: 4, now: () => clock, finite: () => true });
    const r2 = await H.timeSteps(async () => {}, (i) => i !== 3, { warm: 1, timed: 3, now: () => 0 });
    const good = calls === 6 && overlap === 0 && r.steps === 4 && r.median === 3.5 && r.min === 2 && r.max === 5 && r.ok && seen.join() === "2,3,4,5" && r2.ok === false && r2.finite === true;
    ok("2 timeSteps: warm-up steps untimed, each step awaited before the next, the median of the timed ones, and ok() read after every timed step", good,
       `calls ${calls}, overlaps ${overlap}, median ${r.median}, min ${r.min}, max ${r.max}, seen ${seen.join()}, a bad step ${r2.ok}`);
}

// 2b. armEFG reads the lab cloth's path on every timed step: a cloth on the wrong path, or off its pins, is not ok
{
    const fake = (path, pins = true) => () => ({ path, pinsOk: pins, finite: true, step() { return Promise.resolve(); } });
    const o = { warm: 1, timed: 2 };
    const eGood = await H.armEFG("E", "HANG", 10, {}, o, fake("resident")), eBad = await H.armEFG("E", "HANG", 10, {}, o, fake("webgpu"));
    const fGood = await H.armEFG("F", "HANG", 10, {}, o, fake("webgpu")), gBad = await H.armEFG("G", "HANG", 10, {}, o, fake("resident")), pinBad = await H.armEFG("F", "HANG", 10, {}, o, fake("webgpu", false));
    ok("2b armEFG: E must stay on the resident path, F and G on the per-iteration one, every arm on its pins", eGood.ok && !eBad.ok && fGood.ok && !gBad.ok && !pinBad.ok,
       `E ${eGood.ok}/${eBad.ok}, F ${fGood.ok}, G on resident ${gBad.ok}, off pins ${pinBad.ok}`);
}

const arm = (median, extra = {}) => ({ median, steps: 60, ok: true, finite: true, ...extra });
const cell = (c, d, e, f, g = f, ex = {}) => ({ scene: "X", iterations: 1, arms: { C: arm(c, ex.C), D: arm(d, ex.D), E: arm(e, ex.E), F: arm(f, ex.F), G: arm(g, ex.G) } });
const reading = (cells, ex = {}) => ({ timed: 60, sheet: { A: arm(1, ex.A), B: arm(1, ex.B) }, cells, h125: { residentMs: 40, perCallMs: 66, finite: true, pinsExact: true, ...ex.h } });
const hw = "nvidia / pascal / D3D12";
// 3. the checks
{
    const base = reading([cell(1, 1, 1, 2), cell(1, 1, 1, 2)]), c = H.checks(base, hw), sw = H.checks(base, "google / swiftshader");
    const nfA = H.checks(reading(base.cells, { A: { finite: false } }), hw), pinB = H.checks(reading(base.cells, { B: { ok: false } }), hw);
    const pinC = H.checks(reading([cell(1, 1, 1, 2, 2, { D: { ok: false } }), base.cells[1]]), hw), short = H.checks(reading([cell(1, 1, 1, 2, 2, { F: { steps: 59 } }), base.cells[1]]), hw);
    const hBad = H.checks(reading(base.cells, { h: { pinsExact: false } }), hw), pathE = H.checks(reading([base.cells[0], cell(1, 1, 1, 2, 2, { E: { ok: false } })]), hw);
    const pathG = H.checks(reading([cell(1, 1, 1, 2, 2, { G: { ok: false } }), base.cells[1]]), hw);
    const good = c.weighed && !sw.c1 && !nfA.c2 && !pinB.c2 && !pinC.c2 && !short.c2 && !hBad.c2 && !pathE.c3 && pathE.c2 && !pathG.c3;
    ok("3 checks: a software adapter; a non-finite, pin-missing or short arm; H125's harness off its pins; E off the resident path or G off the per-iteration path -- each fails", good,
       `base ${c.weighed}, sw ${sw.c1}, A ${nfA.c2}, B ${pinB.c2}, D ${pinC.c2}, short ${short.c2}, H ${hBad.c2}, E path ${pathE.c3}, G path ${pathG.c3}`);
}
// 4. the verdict, on the fastest of C, D and E, against F, on both cells
{
    const v = (cells) => H.verdictOf(reading(cells));
    const good = v([cell(8, 9, 9, 10), cell(9, 8, 9, 10)]) === "REPAIRABLE" && v([cell(9, 9, 8, 10), cell(9, 9, 8, 10)]) === "REPAIRABLE" &&
                 v([cell(8.01, 9, 9, 10), cell(1, 1, 1, 10)]) === "NOT REPAIRABLE" && v([cell(1, 1, 1, 10), cell(9, 9, 9, 10, 1)]) === "NOT REPAIRABLE" &&
                 v([cell(1, 1, 1, 10, 100), cell(1, 1, 1, 10, 100)]) === "REPAIRABLE" && v([cell(1, 1, 1, 10, 1), cell(1, 1, 1, 10, 1)]) === "REPAIRABLE" && H.fastestResident(cell(3, 2, 4, 9)) === 2;
    ok("4 verdict: REPAIRABLE only when the fastest of C, D and E is at most 0.8 x F on BOTH cells (0.8 exactly counts; G plays no part)", good);
}
// 5. H125 reproduced within 20% on both numbers
{
    const good = H.reproduces({ residentMs: 40.3, perCallMs: 66.3 }) && H.reproduces({ residentMs: 48.3, perCallMs: 53.1 }) && !H.reproduces({ residentMs: 48.4, perCallMs: 66.3 }) &&
                 !H.reproduces({ residentMs: 40.3, perCallMs: 52.9 }) && !H.reproduces(null);
    ok("5 reproduces: both of H125's numbers within 20%, either one outside is not", good);
}
// 6. the report, and the command
{
    const nr = H.report({ adapter: "google / swiftshader", smoke: false }).join("\n"), sk = H.report({ adapter: null, notRun: "no node-webgpu" }).join("\n");
    const r = { ...reading([{ ...cell(8, 9, 9, 10), scene: "TWIST", iterations: 20 }, { ...cell(9, 8, 9, 10), scene: "HANG", iterations: 10 }]), adapter: hw, verdict: "REPAIRABLE" };
    r.checks = H.checks(r, hw);
    const rep = H.report(r).join("\n"), unw = H.report({ ...r, checks: { ...r.checks, c1: false, weighed: false } }).join("\n");
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead140Cmd.mjs"), "utf8");
    const good = /NOT RUN: not a hardware adapter/.test(nr) && /NOT RUN: no node-webgpu/.test(sk) && /TWIST 20 it: C 8\.00, D 9\.00/.test(rep) && /exact gradient \(D-C\) 1\.00 ms/.test(rep) &&
                 /fastest resident\/F 0\.80/.test(rep) && /reproduced within 20%/.test(rep) && /VERDICT REPAIRABLE/.test(rep) && /NOT WEIGHED \(REPAIRABLE unweighed\)/.test(unw) &&
                 /!H\.adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /head-to-head140-smoke\.json/.test(cmd) && !/^export /m.test(cmd);
    ok("6 report: not-run lines, each cell's numbers and differences, H125 reproduced or not, the verdict and NOT WEIGHED; the command refuses software unless a smoke, and exports nothing", good);
}
// 7. the rig plan
{
    const plan = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8")), j = plan.jobs.find((x) => x.round === "140");
    ok("7 the rig order carries H140 as a GPU-only job with a command file", !!j && j.target && j.target.gpu === "required" && fs.existsSync(path.join(ENG, "tools/ship/headToHead140Cmd.mjs")));
}

const skip = headlessGpuSkipReason();
if (skip) { console.log("  ----  no headless GPU here (" + skip + "): row 8 not run"); }
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h140GateInstance = inst;
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const { loadWeights } = await import("../../physics/learned/nedoNet.mjs");
    const { makeNedoResident } = await import("../../physics/learned/nedoResident.mjs");
    const { makeNedoGpuWide } = await import("../../physics/learned/nedoWgslWide.mjs");
    const { makeNedoGpuFused } = await import("../../physics/learned/nedoWgslFused.mjs");
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), fused = makeNedoGpuFused(dev, o), R = makeNedoResident(dev, o), calls = { wide: 0, fused: 0 }, binds = [];
    const arms = { resident: { ...R, bind: (m, g, opts) => { binds.push(opts || {}); return R.bind(m, g, opts); } },
                   wide: (i, p, g) => { calls.wide++; return wide.forward(i, p, g); }, fused: (i, p, g) => { calls.fused++; return fused.forward(i, p, g); }, weights };
    const once = { warm: 0, timed: 1 };
    const A = await H.armAB("A", arms, once), bindsA = binds.splice(0), wA = calls.wide;
    const B = await H.armAB("B", arms, once), bindsB = binds.splice(0), wB = calls.wide - wA;
    const C = await H.armCD("C", "HANG", 10, arms, once), bC = binds.splice(0);
    const D = await H.armCD("D", "HANG", 10, arms, once), bD = binds.splice(0);
    const w0 = calls.wide, f0 = calls.fused;
    const E = await H.armEFG("E", "HANG", 10, arms, once), bE = binds.splice(0), wE = calls.wide - w0, fE = calls.fused - f0;
    const F = await H.armEFG("F", "HANG", 10, arms, once), fF = calls.fused - f0 - fE, wF = calls.wide - w0 - wE;
    const Gr = await H.armEFG("G", "HANG", 10, arms, once), wG = calls.wide - w0 - wE - wF, fG = calls.fused - f0 - fE - fF;
    const good = bindsA.length === 1 && bindsA[0].gradient === "nedo" && wA === 0 && bindsB.length === 0 && wB > 0 && bC.length === 1 && bC[0].gradient === "nedo" && bD.length === 1 && bD[0].gradient === "exact" &&
                 bE.length === 1 && bE[0].gradient === "exact" && !bE[0].selfContact && wE === 0 && fE === 0 && fF > 0 && wF === 0 && wG > 0 && fG === 0 &&
                 [A, B, C, D, E, F, Gr].every((x) => x.ok && x.finite && x.steps === 1);
    ok("8 on a headless GPU, one step each: A binds the resident step with NeDO's gradient, B runs H119's network, C NeDO's gradient, D the exact one; E is the lab on the resident step (exact, no self-contact bound), F the lab on the five-dispatch network, G on H119's; all on path, finite, pinned", good,
       `A ${bindsA.map((b) => b.gradient)}, B wide ${wB}, C ${bC.map((b) => b.gradient)}, D ${bD.map((b) => b.gradient)}, E ${bE.map((b) => b.gradient + (b.selfContact ? "+sc" : ""))} (nets ${wE}/${fE}), F fused ${fF} wide ${wF}, G wide ${wG} fused ${fG}, ok ${[A, B, C, D, E, F, Gr].map((x) => x.ok).join("")}`);
}
console.log(fails ? `\nheadToHead140-selfcheck: ${fails} FAILED` : "\nheadToHead140-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
