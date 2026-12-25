// WebGLEngine/tools/ship/headToHead180-selfcheck.mjs -- the gate of tools/ship/headToHead180.mjs (Round H180, brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// Rows 1-6 drive the reading, its probes and its verdict on stand-in paths over a small sheet; row 7 checks the real paths against H136's own
// paired run on this box's GPU (skipped by name without one); row 8 re-grades the recorded result.
//
// SABOTAGED 2026-12-22 in a scratch worktree, 21 ways, all red by name: a nudge ten times larger, pins nudged, every try the same (2); probes from the
// step's end, other arithmetic at the controls, the cosine against R itself, controls taken from free steps (3); halts summed, R followed at full
// length (4); the smallest gaps probed, pair sets ignored, other arithmetic counted as a nudge (5; the last was MISSED until row 5 got a case where it
// moves W' more than any nudge does); one touchy step enough, a signed cosine, EXPLAINED without the size, REPRODUCED at any step, a repeat not
// checked (6); float64 DAT or network not used, NeDO's lagged gradient, no contact in R (7).
// ---------------------------------------------------------------------------------------------------------------
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead180.mjs";
import * as H136 from "./headToHead136.mjs";
import { sceneFor } from "./headToHead135.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { forward, loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; };
console.log("headToHead180-selfcheck -- H136's gap on DRAPE against the lab step's own sensitivity\n");
const reg = (() => { const t = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i = t.indexOf("## Round H180, REGISTERED"); return t.slice(i, t.indexOf("\n## ", i + 5) < 0 ? undefined : t.indexOf("\n## ", i + 5)); })();

ok("1 the registered numbers", H.STEPS === 150 && H.TOL === 5e-6 && H.NUDGE === 1e-9 && H.TRIES === 16 && H.CONTROL_TRIES === 8 && H.EVERY === 5 && H.MOST_OVER === 10 && H.MIN_CONTROLS === 15 && H.CALM === 0.9 && H.H136.step === 70 && H.H136.within === 0.1 &&
   H.H136.gap === JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head136.json"), "utf8")).scenes.DRAPE.paired.worstDiff && H.SIZE === 0.5 && H.ALIGNED === 0.9 && H.JUMP === 10 && H.FLOOR === 1e-8 && Object.keys(H.ARITHMETIC).join() === "D64,N64,DN64" &&
   ["**1e-9 m**: **16** tries", "the 10 largest", "**8** at each", "divides by 5", "**half** of the gap", "at least **0.9**", "by 10 or more", "at 90% or more", "at least 15 controls", "within 10% of 2.37e-4"].every((q) => reg.includes(q)));

// 2. the small tools
{
    const st = { positions: Float64Array.from({ length: 12 }, (_, i) => i), velocity: new Float64Array(12), reference: null, history: null, pairs: null }, pins = new Set([1]), a = H.nudged(st, pins, 3, 0), b = H.nudged(st, pins, 3, 1), c = H.nudged(st, pins, 4, 0), d = H.nudged(st, pins, 3, 0);
    const off = (x) => Array.from(x.positions, (v, i) => v - i), same = (x, y) => off(x).every((v, i) => v === off(y)[i]);
    const nud = [3, 4, 5].every((i) => off(a)[i] === 0) && off(a).filter((v) => v !== 0).length === 9 && off(a).every((v) => Math.abs(v) <= 1.0000001e-9) && off(a).some((v) => Math.abs(v) > 3e-10) && off(a).some((v) => v < 0) && off(a).some((v) => v > 0) && same(a, d) && !same(a, b) && !same(a, c) && st.positions[0] === 0;
    const z = [1, 1, 1], cos = Math.abs(H.cosine([2, 1, 1], [3, 1, 1], z) - 1) < 1e-12 && Math.abs(H.cosine([2, 1, 1], [0, 1, 1], z) + 1) < 1e-12 && H.cosine([2, 1, 1], [1, 5, 1], z) === 0 && H.cosine(z, [9, 1, 1], z) === 0;
    const f = H.farthest([0, 0, 0, 3, 4, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], 2), far = JSON.stringify(f) === "[[1,5],[2,1]]";
    const sh = H.sharpest([{ k: 0, gap: 1e-9 }, { k: 1, gap: 9e-9 }, { k: 2, gap: 5e-8 }, { k: 3, gap: 1e-6 }, { k: 4, gap: 3e-6 }]), sharp = sh.k === 3 && Math.abs(sh.times - 20) < 1e-9;
    ok("2 a nudge moves the free coordinates alone, by at most a nanometre, the same for the same step and try; cosine, farthest and sharpest", nud && cos && far && sharp, JSON.stringify([nud, cos, far, sharp]));
}

// a stand-in sheet of 4 vertices, vertex 0 pinned. W' adds 1 mm to x; at a `soft` step its end also moves along vertex 2 by `gain` times the start's offset from a millimetre grid.
const REST = Float64Array.from({ length: 12 }, () => 0), grid = (v) => Math.round(v * 1e3) / 1e3;
const stand = (o = {}) => {
    const log = { W: [], R: [], closed: 0 }, soft = o.soft || {}, contactFrom = o.contactFrom ?? 0;
    const body = (s, n, extra, watch, wild = 0, upto = 4) => {
        const lean = s.positions.reduce((t, v, i) => t + (i >= 3 ? v - grid(v) : 0), 0), x = Float64Array.from(s.positions, (v, i) => (i >= 3 ? grid(v) + 1e-3 : v));
        const jump = (soft[n] || 0) * lean + extra; for (let k = 0; k <= 4; k++) { const y = Float64Array.from(x); y[6] += k >= 3 ? jump : jump * 1e-6; if (watch) watch(k, y, { detections: k === 3 ? 1 : 0, fractions: [1, 1, 0.5, 1] }); if (k === upto) s.positions = y; }
        s.positions[6] += wild; s.pairs = n >= contactFrom ? { vt: [[1, n]], ee: [] } : { vt: [], ee: [] };
    };
    let calls = 0;
    return { log, pins: new Set([0]), iterations: 4, onPins: (x) => x[0] === 0, close() { log.closed++; },
        async W(s, n, v = {}, watch = null) { log.W.push([n, JSON.stringify(v), !!watch]); body(s, n, v.net64 ? o.n64 || 0 : v.dat64 ? o.d64 || 0 : 0, watch, o.drift ? 1e-12 * calls++ : 0); if (o.nan === n) s.positions[5] = NaN; if (o.unpin === n) s.positions[0] = 1; },
        async R(s, n, k = 4) { log.R.push([n, k]); const g = (o.gap || {})[n] || 1e-7; body(s, n, 0, null, 0, k); s.positions[o.gapAt ?? 6] += k >= 3 ? g : 1e-9; if (o.pairs === n) s.pairs.vt.push([9, 9]); return k >= 3 ? 2 : k >= 0 ? 1 : 0; } };
};
// 3. the reading: which steps are kept, how often each is taken again, and what is counted
{
    const P = stand({ soft: { 11: 2e4 }, gap: { 11: 4e-5, 13: 6e-6 }, d64: 1e-5, contactFrom: 5 }), r = await H.readOn(P, REST, { steps: 21 }), at = (n) => P.log.W.filter((q) => q[0] === n).length, o = r.overs[0] || { probes: [], most: {} };
    const kept = r.steps === 21 && r.over === 2 && r.overs.map((q) => q.step).join() === "11,13" && r.controls.map((q) => q.step).join() === "5,10,15,20" && r.pairs[4] === 0 && r.pairs[5] === 1 && r.finite && r.pins && r.mismatches === 0;
    const times = at(11) === 1 + 1 + 16 + 3 + 2 && at(13) === 1 + 1 + 16 + 3 && at(10) === 1 + 1 + 8 && at(12) === 1 && at(0) === 1, variants = P.log.W.filter((q) => q[0] === 11).map((q) => q[1]).filter((q) => q !== "{}").join() === '{"dat64":true},{"net64":true},{"dat64":true,"net64":true}';
    const nums = Math.abs(o.gap - 4e-5) < 1e-12 && o.exact && o.probes.length === 19 && o.nudge === Math.max(...o.probes.slice(0, 16).map((q) => q.move)) && o.nudge > 5e-6 && Math.abs(o.probes[16].move - 1e-5) < 1e-12 && o.probes[17].move === 0 && Math.abs(o.most.cos) > 0.999 && o.most.move === Math.max(...o.probes.map((q) => q.move)) && o.farR[0][0] === 2 && o.farProbe[0][0] === 2 && o.nearestR > 0 && o.nearestR === Math.min(...o.probes.map((q) => q.toR));
    ok("3 the reading keeps the steps over the bar (worst first) and every fifth contact step under it, and takes each again: untouched, nudged 16 or 8 times, and at the steps over the bar with the three other arithmetics", kept && times && variants && nums, JSON.stringify([kept, times, variants, nums]));
    // 4. the worst step iteration by iteration
    const t = r.trace, R11 = P.log.R.filter((q) => q[0] === 11).map((q) => q[1]).join(), rows = t.rows;
    ok("4 the worst step is followed from its prepared start through every iteration, for R by taking the step with that many iterations, with each path's snapshot refreshes and DAT's cut at the worst vertices",
       t.step === 11 && t.probe === o.most.id && R11 === "4,0,1,2,3,4" && rows.map((q) => q.k).join() === "0,1,2,3,4" && rows[2].gap <= 1.1e-9 && Math.abs(rows[3].gap - 4e-5) < 1e-9 && rows[3].at === 2 && rows.map((q) => q.refreshW).join() === "0,0,0,1,0" && rows.map((q) => q.refreshR).join() === "1,0,0,1,0" &&
       t.vertices[0] === 2 && rows[3].cutW[0] === 0.5 && rows[3].probe > 5e-6 && rows[2].probe < 1e-9 && H.sharpest(rows).k === 3 && P.log.W.filter((q) => q[2]).length === 2, JSON.stringify({ R11, gaps: rows.map((q) => q.gap) }));
    const many = stand({ gap: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, 1e-5 + i * 1e-6])) }), m = await H.readOn(many, REST, { steps: 12 }), none = await H.readOn(stand(), REST, { steps: 6 });
    const bad = await H.readOn(stand({ nan: 2, unpin: 3, pairs: 4 }), REST, { steps: 6 }), moved = await H.readOn(stand({ drift: true, gap: { 1: 9e-6 } }), REST, { steps: 3 }), arith = (await H.readOn(stand({ d64: 3e-4, gap: { 1: 9e-6 } }), REST, { steps: 3 })).overs[0];
    ok("5 at most ten steps over the bar are probed, the largest; with none there is nothing to follow; a bad value, a lost pin, a different pair set and a repeat that does not land exactly are all seen; other arithmetic can be the largest probe but is no nudge", m.over === 12 && m.overs.length === 10 && m.overs[0].step === 11 && m.overs[9].step === 2 && none.over === 0 && none.trace === null && !bad.finite && !bad.pins && bad.mismatches === 1 && moved.overs.some((q) => !q.exact) && r.overs.every((q) => q.exact) && arith.most.id === "D64" && arith.nudge < 1e-6 && Math.abs(arith.most.move - 3e-4) < 1e-9, JSON.stringify([m.overs.map((q) => q.step), bad.finite, bad.pins, bad.mismatches]));
}
// 6. the verdict's parts and checks, edges included
{
    const rows = (jump) => [{ k: 0, gap: 0 }, { k: 1, gap: 1e-8 }, { k: 2, gap: jump * 1e-8 }, { k: 3, gap: 2 * jump * 1e-8 }].map((q) => ({ ...q, probe: 0, at: 1, refreshW: 0, refreshProbe: 0, refreshR: 0, cutW: null, cutProbe: null }));
    const make = (o = {}) => { const gaps = Array(150).fill(1e-7); gaps[o.step ?? 70] = o.gap ?? 2.4e-4; const g = gaps[o.step ?? 70], over = (step, gap, nudge) => ({ step, gap, exact: true, nudge, most: { id: "N64", move: o.move ?? 0.5 * g, cos: o.cos ?? -0.9 }, nearestR: 1, probes: [{ id: "N64", move: 1, toR: 1, cos: 1 }], farR: [[1, 1]], farProbe: [[1, 1]] });
        return { adapter: "x", steps: 150, gaps, pairs: gaps.map(() => 1), mismatches: 0, finite: true, pins: true, over: 1, overs: [over(o.step ?? 70, g, o.nudge ?? 5.1e-6), ...(o.second ? [over(90, 6e-6, o.second)] : [])],
                 controls: Array.from({ length: 20 }, (_, i) => ({ step: 5 * i, gap: 1e-7, exact: true, nudge: i < (o.wild ?? 2) ? 5.1e-6 : 5e-6, most: { id: "nudge 1", move: 1e-7, cos: 0.1 } })), trace: { step: 70, probe: "N64", vertices: [1], rows: rows(o.jump ?? 10) } }; };
    const v = (o) => H.verdictOf(make(o)), good = "REPRODUCED; TOUCHY; SIZE REACHED; SAME PLACE; JUMP: EXPLAINED";
    const cases = [[{}, good], [{ step: 71 }, "NOT " + good], [{ gap: 2.61e-4, move: 1 }, "NOT " + good], [{ gap: 2.13e-4, move: 1 }, "NOT " + good], [{ gap: 2.14e-4, move: 1 }, good], [{ nudge: 5e-6 }, good.replace("TOUCHY", "NOT TOUCHY").replace(": ", ": NOT ")], [{ second: 5e-6 }, good.replace("TOUCHY", "NOT TOUCHY").replace(": ", ": NOT ")], [{ second: 1e-5 }, good],
        [{ wild: 3 }, good.replace("TOUCHY", "NOT TOUCHY").replace(": ", ": NOT ")], [{ move: 1.19e-4 }, good.replace("SIZE", "SIZE NOT").replace(": ", ": NOT ")], [{ cos: 0.89 }, good.replace("SAME PLACE", "ELSEWHERE").replace(": ", ": NOT ")], [{ cos: 0.95 }, good], [{ jump: 9.9 }, good.replace("JUMP", "GROWTH")]].map(([o, want]) => [JSON.stringify(o), v(o), want]).filter(([, a, b]) => a !== b);
    const chk = [["1", { steps: 149 }], ["1", { finite: false }], ["1", { pins: false }], ["2", { mismatches: 1 }], ["4", { controls: make().controls.slice(0, 14) }]].filter(([id, o]) => !H.verdictOf({ ...make(), ...o }).startsWith(`NOT WEIGHED (${id}; unweighed: `)).map(([id]) => id);
    const drift = make(); drift.controls[3].exact = false; const c3 = H.checks(drift).filter((c) => !c.pass).map((c) => c.id).join() === "3", quiet = { ...make({ gap: 1e-7 }), over: 0, overs: [], trace: null }, q = H.verdictOf(quiet) === "NOT REPRODUCED; NOTHING OVER THE BAR";
    const p = H.partsOf(make()), text = H.report({ ...make(), smoke: true }).join("\n"), said = /worst 2\.40e-4 m at step 70/.test(text) && /controls: 18 of 20 stay under/.test(text) && /sharpest: iteration 2, 10\.0 x/.test(text) && /VERDICT .*SMOKE: NOT THE ROUND/.test(text) && H.report(quiet).length > 4;
    ok("6 each part turns on its own number, at its edge; EXPLAINED needs the three; each check fails on its own; nothing over the bar says so", cases.length === 0 && chk.length === 0 && c3 && q && p.calm === 18 && p.worst === 70 && said, cases.length ? JSON.stringify(cases[0]) : JSON.stringify([chk, c3, q, p.calm, said]));
}
// 7. the real paths are H136's: the same steps, bit for bit
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 7 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h180gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), d = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(d, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(d, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, wide = makeNedoGpuWide(dev, o), S = sceneFor("DRAPE"), used = { f32: 0, f64: 0, dat: 0 }, gpuDat = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const arms = { network: (a, p, g) => { used.f32++; return wide.forward(a, p, g); }, network64: async (a, p, g) => { used.f64++; return forward(W, a, p, g); }, dat: { fractions: (...a) => { used.dat++; return gpuDat.fractions(...a); } }, resident: makeNedoResident(dev, o) };
    // rest folded over itself 12 mm apart and closing at 3 m/s, so DAT has pairs and cuts them
    const rest = Float64Array.from(S.sc.rest), down = new Float64Array(rest.length), u = [0, 2].find((q) => { const w = Array.from({ length: S.model.n }, (_, i) => rest[3 * i + q]); return Math.max(...w) - Math.min(...w) > 0.4; }), lo = Math.min(...Array.from({ length: S.model.n }, (_, i) => rest[3 * i + u])); for (let i = 0; i < S.model.n; i++) { const a = rest[3 * i + u] - lo; if (a > 0.26) { rest[3 * i + u] = lo + 0.52 - a; rest[3 * i + 1] += 0.012; down[3 * i + 1] = -3; } }
    const P = H.pathsOf(S, arms), h136 = await H136.runPaired("DRAPE", arms, { steps: 2 }), mine = await H.readOn(P, S.sc.rest, { steps: 2 }), same = h136.every((q, i) => q.diff === mine.gaps[i]);
    const { createState } = await import("../../physics/learned/nedoSolver.mjs"), fresh = () => createState(Float64Array.from(rest), Float64Array.from(down)), run = async (v, watch) => { const s = fresh(), b = { ...used }; await P.W(s, 0, v, watch); return { x: s.positions, f32: used.f32 - b.f32, f64: used.f64 - b.f64, dat: used.dat - b.dat, pairs: s.pairs.vt.length + s.pairs.ee.length }; };
    const seen = [], a = await run({}), w = await run({}, (k, x, e) => seen.push([k, Float64Array.from(x), e.detections, e.fractions])), d64 = await run({ dat64: true }), n64 = await run({ net64: true }), eq = (x, y) => x.every((q, i) => q === y[i]);
    const ways = a.pairs > 100 && a.f32 === 10 && a.dat >= 10 && a.f64 === 0 && d64.dat === 0 && d64.f32 === 10 && n64.f64 === 10 && n64.f32 === 0 && n64.dat >= 10 && !eq(a.x, d64.x) && !eq(a.x, n64.x), watched = eq(a.x, w.x) && seen.map((q) => q[0]).join() === "0,1,2,3,4,5,6,7,8,9,10" && eq(seen[10][1], a.x) && seen[1][3] && seen[1][3].length === S.model.n && seen.some((q) => q[3] && q[3].some((f) => f < 1));
    const r0 = fresh(), r3 = fresh(); await P.R(r0, 0, 0); const h3 = await P.R(r3, 0, 3), near = Math.max(...r0.positions.map((q, i) => Math.abs(q - seen[0][1][i]))), near3 = Math.max(...r3.positions.map((q, i) => Math.abs(q - seen[3][1][i])));   // after 3 iterations 1.1e-8; by 10 this crash has them 2.9 mm apart (the RESULT says why)
    ok("7 on this box's GPU the paired steps are H136's bit for bit; the variants swap DAT and the network one at a time; watching changes nothing; R with no iterations is the prepared start and with three the lab path's third candidate", same && ways && watched && near < 1e-8 && near3 < 1e-7 && h3 === 1, JSON.stringify([same, ways, watched, near, near3, h3, a.pairs, [a, d64, n64].map((q) => [q.f32, q.f64, q.dat]), eq(a.x, d64.x), eq(a.x, n64.x)]));
    P.close();
}
// 8. the recorded result
const rec = path.join(ENG, "brain/rig-results/head-to-head180.json");
if (!fs.existsSync(rec)) console.log("  ----  no recorded result yet: row 8 not run");
else { const r = JSON.parse(fs.readFileSync(rec, "utf8")); ok("8 the recorded result re-grades to its own checks and verdict", JSON.stringify(H.checks(r)) === JSON.stringify(r.checks) && H.verdictOf(r) === r.verdict && r.smoke === false, r.verdict); }
console.log("headToHead180-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
