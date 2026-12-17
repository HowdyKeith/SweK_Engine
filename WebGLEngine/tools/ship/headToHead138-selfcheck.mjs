// WebGLEngine/tools/ship/headToHead138-selfcheck.mjs -- gate for H138 (brain/HEAD_TO_HEAD.md): the visible crossing count.
// SABOTAGES (scratch copy, 2026-12-17), each RED by name in the end:
//   K1 visible ignores the edge-edge witnesses ................ row 1
//   K2 visible ignores one end of the edge .................... row 1
//   K3 visible reads the wrong face's edges ................... row 1 (first run 0 RED: every hand case crossed face 0,
//                                                                where the bug is harmless; three face-1 cases added)
//   K4 isVisible ignores edge-edge ............................ row 1
//   K5 check 1 no longer compares with H137 ................... row 4
//   K6 check 2 ignores visible above inScope .................. row 4
//   K7 check 4 passes with visible crossings .................. row 4
//   K8 the resident path bound without self-contact ........... row 5 (first run 0 RED: two FOLD steps look the same
//                                                                either way; the row now reads the bind's options)
//   K9 onsets' visibility hard-wired false .................... row 3 (first run 0 RED: no real onset in the gate is
//                                                                visible; onsetRecords split out and fed H137's case A)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead138.mjs";
import * as H37 from "./headToHead137.mjs";
import * as H35 from "./headToHead135.mjs";
import { intersections, filterKeys } from "../../physics/xpbd/clothSelfContact.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const row = (id, ok, what) => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${id}: ${what}`); if (!ok) fails++; };

// H137's gate mesh: a 2 cm square (face 0 = 0,1,2; face 1 = 1,3,2) and a free edge 4-5 (edge 5) through face 0.
const faces = Int32Array.from([0, 1, 2, 1, 3, 2]), edges = Int32Array.from([0, 1, 1, 2, 2, 0, 1, 3, 3, 2, 4, 5]);
const topo = H37.topology(faces, edges);
const through = Float64Array.from([0, 0, 0, 0.02, 0, 0, 0, 0.02, 0, 0.02, 0.02, 0, 0.005, 0.005, -0.005, 0.005, 0.005, 0.005]);
const F = (vt, ee) => ({ vt: new Set(vt), ee: new Set(ee), nf: 2, ne: 6 });

// ---- 1. the visible field on hand-built filters, with all and inScope unchanged ----
{
    const cases = [
        ["nothing filtered", F([], []), { all: 1, inScope: 1, visible: 1 }],
        ["one end filtered", F([4 * 2 + 0], []), { all: 1, inScope: 1, visible: 0 }],
        ["the other end", F([5 * 2 + 0], []), { all: 1, inScope: 1, visible: 0 }],
        ["an edge-edge witness (edge 2)", F([], [5 * 6 + 2]), { all: 1, inScope: 1, visible: 0 }],
        ["an edge-edge witness (edge 0)", F([], [5 * 6 + 0]), { all: 1, inScope: 1, visible: 0 }],
        ["face 1's edge only (not a witness)", F([], [5 * 6 + 3]), { all: 1, inScope: 1, visible: 1 }],
        ["both ends filtered", F([4 * 2 + 0, 5 * 2 + 0], []), { all: 1, inScope: 0, visible: 0 }],
    ];
    const bad = [];
    for (const [name, f, want] of cases) {
        const c = intersections(through, faces, edges, f), iv = H.isVisible(5, 0, edges, f, topo);
        if (c.all !== want.all || c.inScope !== want.inScope || c.visible !== want.visible || iv !== (want.visible === 1)) bad.push(`${name}: ${c.all}/${c.inScope}/${c.visible}, isVisible ${iv}`);
    }
    // a crossing through face 1 (edges 1, 3, 4): only face 1's own edges are its witnesses
    const through1 = Float64Array.from(through); through1[12] = through1[15] = 0.015; through1[13] = through1[16] = 0.015;
    for (const [name, f, want] of [["face 1, its edge 3 filtered", F([], [5 * 6 + 3]), 0], ["face 1, its edge 4 filtered", F([], [5 * 6 + 4]), 0], ["face 1, face 0's edge 0 filtered", F([], [5 * 6 + 0]), 1]]) {
        const c = intersections(through1, faces, edges, f), iv = H.isVisible(5, 1, edges, f, topo);
        if (c.all !== 1 || c.visible !== want || iv !== (want === 1)) bad.push(`${name}: ${c.all}/${c.inScope}/${c.visible}, isVisible ${iv}`);
    }
    const nofilter = intersections(through, faces, edges);
    row(1, !bad.length && nofilter.visible === null && nofilter.inScope === null, `${cases.length + 3 - bad.length} of ${cases.length + 3} filter cases (all/inScope/visible and isVisible)${bad.length ? "; wrong: " + bad.join("; ") : ""}; no filter -> visible null`);
}

// ---- 2. a real DRAPE run: the counts agree with H137's list, visible never above inScope, filtered onsets invisible ----
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
{
    const S = H35.sceneFor("DRAPE"), forward = makeBestForward(W, S.model.n, S.graph), f = S.contact.filter, T = H37.topology(S.model.faces, S.model.edges);
    let steps = 0;
    const r = await H.runOne("DRAPE", "C", 3, { forward }, { steps: 62, onStep: () => { steps++; } });
    row(2, r.steps === 62 && steps === 62 && r.inScope > 0 && r.onsets.length > 0 && r.onsets.every((o) => !(o.status === "FILTERED" && o.visible)) && r.visibleOverScope === 0 && r.visible <= r.inScope && f.ee.size > 0 && T.nf > 0,
        `DRAPE C seed 3, 62 steps: ${r.all} crossing-steps in all, ${r.inScope} in reach (old), ${r.visible} visible; ${r.onsets.length} onsets (${r.onsets.filter((o) => o.status === "FILTERED").length} filtered-route, ${r.onsets.filter((o) => o.visible).length} visible)`);
}

// ---- 3. isVisible agrees with intersections crossing by crossing on a crossed DRAPE-sized mesh ----
{
    const S = H35.sceneFor("DRAPE"), { faces: fc, edges: ed } = S.model, f = S.contact.filter, T = H37.topology(fc, ed);
    // Fold the rest sheet's top half down through the bottom half so crossings exist at every distance.
    const x = Float64Array.from(S.sc.rest), n = x.length / 3;
    let ys = []; for (let i = 0; i < n; i++) ys.push(x[3 * i + 2]);
    const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
    for (let i = 0; i < n; i++) if (x[3 * i + 2] > mid) { x[3 * i + 2] = 2 * mid - x[3 * i + 2] + 0.0005; x[3 * i + 1] += 0.0003 * Math.sin(37 * i); }
    const list = H37.crossingList(x, fc, ed, f), c = intersections(x, fc, ed, f);
    const visibleByList = list.filter((q) => H.isVisible(q.e, q.f, ed, f, T)).length, scope = list.filter((q) => q.inScope).length;
    const notInScopeButVisible = list.filter((q) => !q.inScope && H.isVisible(q.e, q.f, ed, f, T)).length;
    // onsetRecords: H137's case A (an end going down through face 0) is visible unfiltered and not with that end filtered.
    const A0 = Float64Array.from([0, 0, 0, 0.02, 0, 0, 0, 0.02, 0, 0.02, 0.02, 0, 0.005, 0.005, 0.003, 0.005, 0.005, 0.01]), A1 = Float64Array.from(A0); A1[14] = -0.003; A1[17] = 0.004;
    const cls = (flt) => H37.classifyProjection(A0, A1, { faces, edges, topo, filter: flt, pairs: { vt: [], ee: [] }, fate: new Map(), reference: A0, datR: 0.0085 });
    const v1 = H.onsetRecords(cls(F([], [])), 7, edges, F([], []), topo), v0 = H.onsetRecords(cls(F([4 * 2 + 0], [])), 7, edges, F([4 * 2 + 0], []), topo);
    const recOk = v1.length === 1 && v1[0].visible === true && v1[0].step === 7 && v1[0].status === "MISSED" && v0.length === 1 && v0[0].visible === false && v0[0].status === "FILTERED";
    row(3, recOk && list.length === c.all && scope === c.inScope && visibleByList === c.visible && notInScopeButVisible === 0 && c.visible > 0 && c.visible < c.inScope,
        `onset records: unfiltered ${v1.map((o) => o.status + "/" + (o.visible ? "visible" : "hidden")).join()}, end filtered ${v0.map((o) => o.status + "/" + (o.visible ? "visible" : "hidden")).join()}; folded sheet: ${c.all} crossings, ${c.inScope} in reach, ${c.visible} visible; list ${list.length}/${scope}/${visibleByList}; visible outside reach ${notInScopeButVisible}`);
}

// ---- 4. checks and verdict ----
{
    const run = (scene, p, seed, o = {}) => ({ scene, path: p, seed, steps: 150, finite: true, pins: true, all: 0, inScope: p === "C" && scene === "DRAPE" ? H.H137_CROSS_STEPS[seed] : 0, visible: 0, visibleOverScope: 0, firstVisible: -1, onsets: p === "C" ? [] : null, ...o });
    const all = (edit = () => ({})) => H.SCENES.flatMap((s) => H.PATHS.flatMap((p) => H.SEEDS.map((k) => run(s, p, k, edit(s, p, k)))));
    const rd = (runs, o = {}) => ({ steps: 150, runs, ...o });
    const cases = [
        ["clean", rd(all()), "CLEAN"],
        ["a visible crossing", rd(all((s, p, k) => (s === "FOLD" && p === "R" && k === 2 ? { visible: 3, firstVisible: 40 } : {}))), "NOT CLEAN (FOLD R seed 2 from step 40)"],
        ["H137 not reproduced", rd(all((s, p, k) => (s === "DRAPE" && p === "C" && k === 3 ? { inScope: 97 } : {}))), "NOT WEIGHED"],
        ["a filtered onset counted visible", rd(all((s, p, k) => (s === "DRAPE" && p === "C" && k === 0 ? { onsets: [{ status: "FILTERED", visible: true }] } : {}))), "NOT WEIGHED"],
        ["visible above inScope", rd(all((s, p, k) => (s === "FOLD" && p === "C" && k === 1 ? { visibleOverScope: 1 } : {}))), "NOT WEIGHED"],
        ["a run missing", rd(all().slice(1)), "NOT WEIGHED"],
        ["a short run", rd(all((s, p, k) => (s === "FOLD" && p === "R" && k === 4 ? { steps: 149 } : {}))), "NOT WEIGHED"],
        ["non-finite", rd(all((s, p, k) => (s === "DRAPE" && p === "R" && k === 1 ? { finite: false } : {}))), "NOT WEIGHED"],
        ["pin miss", rd(all((s, p, k) => (s === "FOLD" && p === "C" && k === 0 ? { pins: false } : {}))), "NOT WEIGHED"],
        ["a short reading", rd(all(), { steps: 149 }), "NOT WEIGHED"],
    ];
    const bad = cases.filter(([, r, want]) => H.verdictOf(r) !== want);
    row(4, !bad.length, `${cases.length - bad.length} of ${cases.length} verdict cases${bad.length ? "; wrong: " + bad.map(([n, r]) => `${n} -> ${H.verdictOf(r)}`).join("; ") : ""}`);
}

// ---- 5. the resident path is wired (needs WebGPU; SwiftShader will do) ----
{
    const skip = headlessGpuSkipReason();
    if (skip) row(5, true, "SKIPPED -- no WebGPU here: " + skip);
    else {
        configureVulkanIcd();
        const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
        globalThis.__h138gate = inst;
        const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
        const resident = makeNedoResident(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
        let calls = 0, opts = null; const spy = { bind: (...a) => { calls++; opts = a[2]; return resident.bind(...a); } };
        const r = await H.runOne("FOLD", "R", 1, { resident: spy }, { steps: 2 });
        const sc = H35.sceneFor("FOLD").contact;
        row(5, calls === 1 && opts && opts.selfContact && opts.selfContact.faces.length === sc.faces.length && opts.selfContact.filter.vt.size === sc.filter.vt.size && opts.gradient === "exact" && r.steps === 2 && r.onsets === null && r.finite && r.pins, `FOLD R seed 1, 2 steps: bound ${calls}x with ${opts && opts.selfContact ? "self-contact" : "NO SELF-CONTACT"} and the ${opts && opts.gradient} gradient, ${r.steps} steps, onsets ${r.onsets === null ? "not traced (resident)" : "TRACED"}, finite ${r.finite}, pins ${r.pins}`);
    }
}

console.log(fails ? `headToHead138-selfcheck: ${fails} FAILED` : "headToHead138-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
exitCleanly(process.exitCode);
