// WebGLEngine/tools/ship/headToHead135-selfcheck.mjs -- guards H135's library (tools/ship/headToHead135.mjs) and, on a device,
// the resident step's self-contact (physics/learned/nedoResident.mjs + nedoResidentContact.mjs).
// SABOTAGES (scratch copy, 2026-12-16):
//   S1 k_pgather adds nothing (no pair gradient)        -> 0 red at first: row 4 then sat at steps 46-47, where no pair is yet inside the
//      2 mm contact radius and DAT cuts nothing. Row 4 moved to steps 63-64 (pairs inside the radius from 59, DAT cuts at 60-66) and now
//      also measures that contact matters there (contact off lands 2.2e-3 m away); re-run: row 4 red (1.15e-3 m)                  RED
//   S2 the step never halts (S.p1 unset)               -> rows 3 and 4 red                                                         RED
//   S3 a resumed step keeps the old fractions          -> 0 red, and not reachable here: every phase with pairs resets the fractions
//      itself before DAT; the resume's reset only matters when a refresh leaves NO pairs after there were some, which none of
//      these steps does. Logged, not fixed.                                                                                          --
//   S4 DAT's fractions ignored by the projection       -> row 4 red (3.24e-3 m, after the move to steps 63-64)                   RED
//   S5 indirect slot offsets per word, not per slot    -> rows 3 and 4 red                                                         RED
//   S6 a halt does not zero the dispatch sizes         -> 0 red, by design: the halted kernels return at once and the network's
//      output is never committed, so the results are the same; what it costs is time, which H133's kind of rig round measures. --
//   S7 a halt does not re-detect the pairs             -> row 4 red                                                                RED
//   S8 check 3 reads all crossings, not those in reach -> row 1 red                                                                RED
//   S9 the pairs' friction "nedo" under the exact gradient -> row 4 red (2.9e-4 m, after the move)                               RED
// Row 2b (2026-12-17, the per-step series) sabotaged three ways in a scratch copy, each red by name on row 2b: firstOver
// taken at diff >= 0, the halts series emptied, the diffs left unrounded.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead135.mjs";
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; };
console.log("headToHead135-selfcheck -- self-contact inside the resident step\n");

// 1. the verdict: a clean reading holds; each way of failing is named
{
    const good = () => ({ steps: 150, worstDiff: 1e-6, worstStep: 3, pairMismatches: [], maxPairs: 900, haltsPerStep: 1, readbacksPerStep: 2, msW: 1, msR: 1,
                          freeSteps: 150, nonFinite: [], pinMisses: [], crossingsInScope: 0, crossingsAll: 2, freeMaxPairs: 900 });
    const rd = (f = () => {}) => { const r = { steps: 150, scenes: { DRAPE: good(), FOLD: good() } }; f(r); return r; };
    const cases = [
        ["clean", rd(), "HOLDS"],
        ["paired diff over 5e-6", rd((r) => { r.scenes.DRAPE.worstDiff = 5.1e-6; }), "DOES NOT HOLD (DRAPE check 1)"],
        ["paired diff exactly 5e-6", rd((r) => { r.scenes.DRAPE.worstDiff = 5e-6; }), "HOLDS"],
        ["a pair set differs", rd((r) => { r.scenes.FOLD.pairMismatches = [7]; }), "DOES NOT HOLD (FOLD check 2)"],
        ["a crossing in reach", rd((r) => { r.scenes.FOLD.crossingsInScope = 1; }), "DOES NOT HOLD (FOLD check 3)"],
        ["crossings out of reach only", rd((r) => { r.scenes.FOLD.crossingsAll = 9; }), "HOLDS"],
        ["non-finite", rd((r) => { r.scenes.DRAPE.nonFinite = [4]; }), "DOES NOT HOLD (DRAPE check 3)"],
        ["a pin missed", rd((r) => { r.scenes.DRAPE.pinMisses = [4]; }), "DOES NOT HOLD (DRAPE check 3)"],
        ["a short paired run", rd((r) => { r.scenes.DRAPE.steps = 149; }), "DOES NOT HOLD (DRAPE check 1, DRAPE check 2)"],
        ["a short free run", rd((r) => { r.scenes.FOLD.freeSteps = 10; }), "DOES NOT HOLD (FOLD check 3)"],
        ["a scene missing", rd((r) => { delete r.scenes.FOLD; }), "DOES NOT HOLD (FOLD check 0)"],
    ];
    const bad = cases.filter(([, r, want]) => H.verdictOf(r) !== want);
    ok("1 the verdict: HOLDS only with all three checks on both scenes; each failure names its scene and check", bad.length === 0,
       bad.length ? bad.map(([n, r]) => `${n}: ${H.verdictOf(r)}`).join("; ") : `${cases.length} cases`);
}

// 2. summarise, pairKey, and the step context the lab uses
{
    const paired = [{ step: 0, diff: 1e-7, samePairs: true, pairs: 0, halts: 0, submissions: 1, tW: 10, tR: 4 }, { step: 1, diff: 3e-7, samePairs: false, pairs: 5, halts: 2, submissions: 3, tW: 20, tR: 6 }];
    const free = [{ step: 0, finite: true, pins: true, inScope: 0, all: 1, pairs: 0 }, { step: 1, finite: false, pins: false, inScope: 2, all: 3, pairs: 4 }];
    const s = H.summarise(paired, free);
    const sumOk = s.worstDiff === 3e-7 && s.worstStep === 1 && s.pairMismatches.join() === "1" && s.maxPairs === 5 && s.haltsPerStep === 1 && s.readbacksPerStep === 2 &&
                  s.msW === 15 && s.msR === 5 && s.nonFinite.join() === "1" && s.pinMisses.join() === "1" && s.crossingsInScope === 2 && s.crossingsAll === 4 && s.freeMaxPairs === 4;
    // The per-step series (2026-12-17): every step kept, in order, and the first step over the bound.
    const over = [{ step: 0, diff: 1e-7, samePairs: true, pairs: 1, halts: 0, submissions: 1, tW: 1, tR: 1 }, { step: 1, diff: 9.87654e-6, samePairs: true, pairs: 2, halts: 3, submissions: 1, tW: 1, tR: 1 },
                  { step: 2, diff: 2e-7, samePairs: true, pairs: 3, halts: 1, submissions: 1, tW: 1, tR: 1 }, { step: 3, diff: 7e-6, samePairs: true, pairs: 4, halts: 0, submissions: 1, tW: 1, tR: 1 }];
    const so = H.summarise(over, []), sNone = H.summarise(paired, []);
    const seriesOk = so.firstOver === 1 && sNone.firstOver === -1 && so.series.diff.join() === "1e-7,0.00000988,2e-7,0.000007" && so.series.pairs.join() === "1,2,3,4" &&
                     so.series.halts.join() === "0,3,1,0" && sNone.series.diff.length === 2;
    ok("2b summarise keeps every paired step's drift (3 figures), pair count and halts in order, and the first step over the bound (-1 if none)", seriesOk,
       `firstOver ${so.firstOver}/${sNone.firstOver}, diffs ${so.series.diff.join()}, pairs ${so.series.pairs.join()}, halts ${so.series.halts.join()}`);
    const k1 = H.pairKey({ vt: [[3, 4], [1, 2]], ee: [[5, 6]] }), k2 = H.pairKey({ vt: [[1, 2], [3, 4]], ee: [[5, 6]] }), k3 = H.pairKey({ vt: [[1, 2], [3, 4], [5, 6]], ee: [] });
    const scn = fs.readFileSync(path.join(ENG, "physics/learned/nedoLabScene.mjs"), "utf8");
    // 2026-12-23 (H190): the lab builds the same context in two lines, because c.steps() needs a step's context without the planes
    // (the card forms those itself). Both halves are pinned, so this row is as strong as the one line it replaces.
    const labAt = /const ctxAt = \(n\) => \(\{ dt: X96\.DT, gravity: sc\.gravity, pinTargets: sc\.pinTargets\(\(n \+ 1\) \* X96\.DT\) \}\);/.test(scn);
    const labCtx = labAt && /const ctx = \{ \.\.\.ctxAt\(n\), planes: sc\.planesAt\(c\.x\) \}/.test(scn);
    ok("2 summarise counts what the checks read; pair keys ignore order but not kind; the step context is the lab's", sumOk && k1 === k2 && k1 !== k3 && labCtx,
       `summary ${sumOk}, keys ${k1 === k2}/${k1 !== k3}, lab context ${labCtx} (ctxAt ${labAt})`);
}

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 3-4 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h135GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), wide = makeNedoGpuWide(dev, o), network = (i, p, g) => wide.forward(i, p, g);

    // 3. where no pair forms, self-contact on changes nothing: HANG, bit for bit, run until the sheet has halted twice (at most 30 steps)
    {
        const S = H.sceneFor("HANG"), rest = Float64Array.from(S.sc.rest), v0 = new Float64Array(3 * S.model.n);
        const a = R.bind(S.model, S.graph, { gradient: LS.LAB_GRADIENT }), b = R.bind(S.model, S.graph, { gradient: LS.LAB_GRADIENT, selfContact: S.contact });
        const { createState } = await import("../../physics/learned/nedoSolver.mjs");
        const sa = createState(Float64Array.from(rest), Float64Array.from(v0)), sb = createState(Float64Array.from(rest), Float64Array.from(v0));
        let n = 0;
        for (; n < 30 && b.stats.halts < 2; n++) { await a.step(sa, H.ctxAt(S, sa.positions, n), { iterations: 10 }); await b.step(sb, H.ctxAt(S, sb.positions, n), { iterations: 10 }); }
        const d = H.maxDiff(sa.positions, sb.positions);
        ok("3 HANG (no pairs): the resident step with self-contact on is bit-identical to it off, across its halts", d === 0 && b.stats.halts > 0 && b.pairs && b.pairs.vt.length + b.pairs.ee.length === 0,
           `difference ${d}, ${b.stats.halts} halt(s) in ${n} steps, ${b.stats.submissions} readbacks`);
        a.destroy(); b.destroy();
    }
    // 4. DRAPE where contact acts (the lab's CPU path to step 63: from step 59 pairs sit inside the 2 mm contact radius, and at steps 60-66
    //    DAT cuts moves): two paired steps within the round's bound of the per-iteration path, the same pairs after each, with halts.
    //    That contact matters here is measured, not assumed: the same two steps with self-contact off land further away than the bound.
    {
        const S = H.sceneFor("DRAPE"), c = LS.makeCloth({ scene: "DRAPE", iterations: S.iterations, weights });
        for (let k = 0; k < 63; k++) c.step();
        const w = H.cloneState(c.nedo), off = H.cloneState(c.nedo), sim = R.bind(S.model, S.graph, { gradient: LS.LAB_GRADIENT, selfContact: S.contact });
        let worst = 0, same = true, pairs = 0, apart = 0;
        for (let n = 63; n < 65; n++) {
            const r = H.cloneState(w), o2 = H.cloneState(w); sim.load(r);
            await stepAsync(w, S.model, H.ctxAt(S, w.positions, n), { iterations: S.iterations, graph: S.graph, network, gradient: LS.LAB_GRADIENT, selfContact: S.contact });
            o2.pairs = null;
            await stepAsync(o2, S.model, H.ctxAt(S, o2.positions, n), { iterations: S.iterations, graph: S.graph, network, gradient: LS.LAB_GRADIENT });
            await sim.step(r, H.ctxAt(S, r.positions, n), { iterations: S.iterations });
            worst = Math.max(worst, H.maxDiff(w.positions, r.positions)); apart = Math.max(apart, H.maxDiff(w.positions, o2.positions));
            same = same && H.pairKey(w.pairs) === H.pairKey(r.pairs); pairs = Math.max(pairs, w.pairs.vt.length + w.pairs.ee.length);
        }
        ok("4 DRAPE at steps 63-64, where contact acts: two paired steps within 5e-6 m of the per-iteration path, the same pairs after each, with halts",
           worst <= H.PAIRED_TOL && same && pairs > 0 && sim.stats.halts > 0 && apart > 10 * H.PAIRED_TOL,
           `worst ${worst.toExponential(2)} m (contact off would be ${apart.toExponential(2)} m away), pairs equal ${same} (up to ${pairs}), ${sim.stats.halts} halt(s)`);
        sim.destroy();
    }
}
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead135.mjs "const t = S.sc.pinTargets((n + 1) * X96.DT)" made "const t = S.sc.pinTargets(n * X96.DT)".
{ const S = { sc: { pins: [2, 0], pinTargets: (t) => [t, 2, 3, -t, 5, 6] } }, t = 5 * H.ctxAt({ sc: { gravity: 0, planesAt: () => 0, pinTargets: () => 0 } }, null, 0).dt, x = Float64Array.from([-t, 5, 6, 9, 9, 9, t, 2, 3]), moved = Float64Array.from(x); moved[8] += 1e-12;
  ok("pinsOn holds only when every pinned vertex stands exactly on its target at the END of the step", H.pinsOn(S, x, 4) === true && H.pinsOn(S, x, 3) === false && H.pinsOn(S, moved, 4) === false, `the end of step 4 is ${t} s`); }
console.log(fails ? `headToHead135-selfcheck: ${fails} check(s) FAILED` : "headToHead135-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
