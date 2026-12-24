// WebGLEngine/tools/ship/headToHead194-selfcheck.mjs -- the gate of Round H194 (brain/HEAD_TO_HEAD.md): NeDO's rigid network on the card, and the
// rigid energy in flat arrays. Checks the kernel's shape, the flat energy against a second writing of the readable one, the device network against the
// float64 port, the equal-time rule, every check and every part, and that H178's own route is untouched. Needs about 90 s; the device rows need a
// WebGPU adapter and are left out by H194_NODEVICE=1, though the sabotage runs did NOT use it: the gate costs 1.8 s, so the shader text was broken
// against a real (software) device and every kernel break was graded.
//
// SABOTAGED 2026-12-24 in scratch worktrees beside an unbroken control, 67 ways: 66 red BY NAME, 1 equivalent. The kernel's sizes, stage list,
// element counts, grid and packing (rows 1 to 3d); its RMS, features, encoder, graph block, MLP, both heads, the scales, the pooling and each
// stage's bound (10, 10b2, 10b3); the device's dispatches, read-back, scale carry, history, scaling and frame turn (10, 10c, 10c2); the flat
// energy's inertia, hinges, contact, friction, left Jacobian, both floor laws and the lagged load (4 to 4h); the hand-built readable energy and
// H178's default route (5, 5a, 5b); whether a world presses and whether the probes reached its floor (4b, 6); the equal-time rule (7, 7b); the
// agreement's two parts (6b, 9b); every check loosened (8 to 8h); every part's bar and sign, the verdict and the report (9 to 9h).
//
// TWELVE OF THE SIXTY-SEVEN WENT THROUGH THE FIRST DRAFT, and each was a gap in the gate, not a pass. The draft fed no bad manifest, no short
// weights file and no world of two groups; it pinned the stage list's names but not their kinds; it let the pressed count be anything for a world
// that presses on nothing; it called defaultUnchanged without ever handing it an energy that differs, so a vacuous answer read as a YES; it read
// the agreement's scales only through a made-up record; and it graded the card's iterations against WHERE THE CHAIN HANGS rather than against how
// far they moved, so a 1e-4 bound on a 1.6 m pose passed whatever the ten iterations did -- the scales start at 1e-4. Rows 1b2, 2c2, 3c2, 5a, 6b,
// 10b2, 10b3 and 10c2 were added, 4b and 10c were tightened, and the twelve were re-broken: eleven then went red by name.
//
// The one left is EQUIVALENT, logged rather than chased: taking the RMS range guard over both halves of the gradient instead of over each. `sq` is
// accumulated as (x / peak)^2, so peak * sqrt(sum / n) is the same RMS whichever components set the peak -- it only keeps the squares in range, and
// f32 has nineteen orders to spare. Row 10b2, whose two halves are 10^7 apart, agreed inside 1e-5 WITH the break in place.
"use strict";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead194.mjs";
import * as H193 from "./headToHead193.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as K from "../../physics/learned/nedoRigidWgsl.mjs";
import { rigidBench } from "../../physics/learned/nedoRigidFast.mjs";
import { makeNedoRigidDevice, rigidIterateOn } from "../../physics/learned/nedoRigidDevice.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo");
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.f32.bin"))), W = loadWeights(manifest, bytes);
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const near = (a, b, eps) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

// ---------- 1 and 2. the kernel's shape ----------
const size = K.sizeOf(manifest), code = K.nedoRigidKernel(manifest);
ok("1 the kernel's size is read from the manifest, not fixed", size.C === 192 && size.F === 42 && size.D === 6 && size.SC === 2 && size.M === 768 && size.pairs === 3, JSON.stringify(size));
ok("1b a manifest whose encoder does not match its width is refused", (() => { const m = { tensors: manifest.tensors.map((t) => (t.name === "input_encoder.2.weight" ? { ...t, count: t.count - 1 } : t)) }; try { K.sizeOf(m); return false; } catch (e) { return /input_encoder.2 is not 192/.test(e.message); } })());
ok("1b2 a manifest whose MLP is not a multiple of its width is refused", (() => { const m = { tensors: manifest.tensors.map((t) => (t.name === "blocks.0.mlp.0.weight" ? { ...t, shape: [t.shape[0] + 1, t.shape[1]], count: t.count + t.shape[1] } : t)) }; try { K.sizeOf(m); return false; } catch (e) { return /the MLP is 769 wide/.test(e.message); } })());
ok("1c a manifest missing a tensor is refused", (() => { try { K.sizeOf({ tensors: manifest.tensors.filter((t) => t.name !== "output_norm.bias") }); return false; } catch (e) { return /has no tensor output_norm.bias/.test(e.message); } })());
{
    const L = K.layout(7, 2, 3, manifest), { C, F, D, M } = size;
    ok("1d the scratch layout follows the kernel's own offsets", L.update === 0 && L.logScale === D * 7 && L.feat === L.logScale + 2 * 3 && L.h === L.feat + F * 7 && L.a === L.h + C * 7 && L.b === L.a + C * 7 && L.pooled === L.b + M * 7 && L.s1 === L.pooled + C * 3 && L.rms === L.s1 + C * 3 && L.total === L.rms + 2 * 2, JSON.stringify(L));
}
ok("2 every stage in the list has an entry point in the kernel, and the kernel has no other", K.STAGES.every(([n]) => code.includes(`\nfn ${n}(`)) && (code.match(/^fn s_/gm) || []).length === K.STAGES.length, `${K.STAGES.length} stages`);
ok("2b the pass covers the whole network: an encoder, a graph block, an MLP, both heads and the scales", ["s_rms", "s_feat", "s_enc0", "s_enc2", "s_norm1", "s_mean", "s_proj", "s_norm2", "s_mlp0", "s_mlp2", "s_onorm", "s_dir0", "s_pool", "s_dir2", "s_sca0", "s_sca2"].every((n) => K.STAGES.some(([q]) => q === n)));
ok("2c a stage's elements are its own count, not another's", K.elementsOf("n", 9, 1, 1, manifest) === 9 && K.elementsOf("nC", 9, 1, 1, manifest) === 9 * size.C && K.elementsOf("nM", 9, 1, 1, manifest) === 9 * size.M && K.elementsOf("nD", 9, 1, 1, manifest) === 9 * size.D
    && K.elementsOf("CG", 9, 1, 4, manifest) === 4 * size.C && K.elementsOf("SG", 9, 1, 4, manifest) === 4 * size.SC && K.elementsOf("rms", 9, 5, 1, manifest) === 10 && K.elementsOf("F", 9, 1, 1, manifest) === 9 * size.F);
ok("2c2 every stage's kind is the one it has an element of", (() => { const want = { s_rms: "rms", s_feat0: "F", s_feat: "n", s_enc0: "nC", s_enc2: "nC", s_norm1: "n", s_mean: "nC", s_proj: "nC", s_norm2: "n", s_mlp0: "nM", s_mlp2: "nC", s_onorm: "n", s_dir0: "nC", s_pool: "CG", s_dir2: "nD", s_sca0: "CG", s_sca2: "SG" }; return K.STAGES.length === Object.keys(want).length && K.STAGES.every(([n, k]) => want[n] === k); })(), K.STAGES.map(([n, k]) => `${n} ${k}`).join(", "));
ok("2d the grid covers every element and never exceeds a dimension", [1, 255, 256, 257, 294912, 20000000].every((e) => { const [x, y] = K.gridOf(e); return x * y * K.WG >= e && x <= 65535 && y <= 65535 && x >= 1 && y >= 1; }));

// ---------- 3. what goes up ----------
{
    const world = R.chainWorld(4, 2), n = world.n, D = size.D;
    const input = { gradient: Float64Array.from({ length: D * n }, (_, i) => i + 1), past: Array.from({ length: 3 }, (_, k) => ({ gradient: Float64Array.from({ length: D * n }, (_, i) => 100 * (k + 1) + i), direction: Float64Array.from({ length: D * n }, (_, i) => -100 * (k + 1) - i) })), logScale: [-9, -8] };
    const packed = K.packInput(input, n, manifest);
    ok("3 the input holds the gradient, then each pair's gradient and direction, then the scales", packed.length === D * n * 7 + 2 && packed[0] === 1 && packed[D * n] === 100 && packed[2 * D * n] === -100 && packed[3 * D * n] === 200 && packed[5 * D * n] === 300 && packed[D * n * 7] === -9 && packed[D * n * 7 + 1] === -8, `${packed.length} floats`);
    ok("3b an input with the wrong number of history pairs is refused", (() => { try { K.packInput({ ...input, past: input.past.slice(0, 2) }, n, manifest); return false; } catch (e) { return /2 history pairs/.test(e.message); } })());
    const topo = K.packTopology(new Uint8Array([0, 1, 0, 0]), world.object, world.group, world.graph);
    ok("3c the topology holds fixed, object, group, the row starts and the neighbours, in the graph's order", topo[1] === 1 && topo[0] === 0 && topo[n] === world.object[0] && topo[2 * n] === world.group[0] && topo[3 * n] === 0 && topo[4 * n] === world.graph.reduce((t, l) => t + l.length, 0)
        && world.graph.every((l, v) => l.every((u, j) => topo[4 * n + 1 + topo[3 * n + v] + j] === u)));
    ok("3c2 a weights file too short for the manifest is refused", (() => { try { K.packWeights(manifest, bytes.subarray(0, 4096)); return false; } catch (e) { return /the manifest reaches/.test(e.message); } })());
ok("3d the weights are read at the manifest's offsets and reach its last tensor", (() => { const w = K.packWeights(manifest, bytes), t = manifest.tensors.find((q) => q.name === "scale_head.2.bias"); return w.length >= t.offset + t.count && w[t.offset] === new Float32Array(bytes.buffer.slice(bytes.byteOffset))[t.offset]; })());
}

// ---------- 4. the flat energy is the same energy ----------
{
    const worst = { energy: 0, gradient: 0, difference: 0 }, pressed = {};
    for (const [key, make] of Object.entries(H.WORLDS)) {
        const a = H.energyAgreement(make, 120);   // the round's own count: the loose boxes need about 52 steps to reach the floor and a heap about 37
        for (const k of ["energy", "gradient", "difference"]) worst[k] = Math.max(worst[k], a[k]);
        pressed[key] = a.pressed;
    }
    ok(`4 the flat energy, its gradient and its difference are within ${H.SAME_ENERGY} of the readable one in all ${Object.keys(H.WORLDS).length} worlds`, Math.max(worst.energy, worst.gradient, worst.difference) <= H.SAME_ENERGY, `energy ${worst.energy.toExponential(1)}, gradient ${worst.gradient.toExponential(1)}, difference ${worst.difference.toExponential(1)}`);
    ok("4b every world that presses reached contact in the gate's own probes, and the hinge chain, which presses on nothing, reached none", Object.entries(pressed).every(([k, v]) => (H.presses(H.WORLDS[k]()) ? v > 0 : v === 0)), Object.entries(pressed).map(([k, v]) => `${k} ${v}`).join(", "));
}
{
    const world = R.heapWorld(), s = R.rigidState(world);
    let p, hand, flat, y, want;
    for (let i = 0; i < 120; i++) {
        p = R.rigidProblem(world, s); hand = H.readableBench(world, p.ctx, p.start); flat = rigidBench(world, p.ctx, p.start);
        y = Float64Array.from({ length: 6 * world.n }, (_, j) => 3e-4 * Math.sin(3 * j + i)); want = hand.evaluate(y);
        if (want.terms.contact > 0 && want.terms.friction > 0 && (p.ctx.contacts || []).length > 0) break;
        R.rigidFinish(world, s, H.lbfgsAt(world, p, 20));
    }
    const got = flat.evaluate(y);
    ok("4c at a pose with boxes on the floor and on each other, every term agrees", want.terms.contact > 0 && want.terms.friction > 0 && ["inertia", "hinges", "contact", "friction"].every((t) => near(want.terms[t], got.terms[t], 1e-11)), Object.keys(want.terms).map((t) => `${t} ${want.terms[t].toExponential(3)}`).join(", "));
    ok("4d the pose itself is where the readable energy puts it", (() => { const a = flat.pose(y), b = R.moved(p.start.pos, p.start.quat, y.map((v, j) => (j % 6 > 2 ? v / 0.1 : v))); return a.pos.every((v, j) => near(v, b.pos[j], 1e-15)) && a.quat.every((v, j) => near(v, b.quat[j], 1e-15)); })());
    const h = 1e-7, to = (i, v) => { const d = Float64Array.from(y); d[i] += v; return d; };
    let bad = 0; const top = Math.max(...got.grad.map(Math.abs));
    for (let i = 0; i < 6 * world.n; i++) bad = Math.max(bad, Math.abs(flat.difference(to(i, h), to(i, -h)) / (2 * h) - got.grad[i]) / top);
    ok("4e the flat gradient is the flat energy's own slope, by central differences", bad < 2e-5, `worst ${bad.toExponential(2)}`);
    const pose = flat.pose(y), direct = R.rigidEnergy(world, pose.pos, pose.quat, p.ctx);
    ok("4f and its energy is rigidEnergy's at the same pose", near(direct.total, got.total, 1e-11), `${direct.total.toExponential(6)} against ${got.total.toExponential(6)}`);
}
{
    const settle = (w, steps) => { const s = R.rigidState(w); for (let i = 0; i < steps; i++) { const p = R.rigidProblem(w, s); R.rigidFinish(w, s, H.lbfgsAt(w, p, 20)); } return { w, p: R.rigidProblem(w, s) }; };
    const laws = ["linear", "cubic"].map((law) => { const { w, p } = settle(R.heapWorld({ law, lagged: false }), 60), y = Float64Array.from({ length: 6 * w.n }, (_, j) => 2e-4 * Math.sin(j)); return { hand: H.readableBench(w, p.ctx, p.start).evaluate(y), flat: rigidBench(w, p.ctx, p.start).evaluate(y) }; });
    ok("4g both floor laws agree, and the two laws are not the same number", laws.every((q) => near(q.hand.total, q.flat.total, 1e-11)) && laws.every((q) => q.flat.terms.contact > 0) && !near(laws[0].flat.terms.contact, laws[1].flat.terms.contact, 1e-6), laws.map((q) => q.flat.terms.contact.toExponential(3)).join(" against "));
    const { w, p } = settle(R.heapWorld(), 80), y = Float64Array.from({ length: 6 * w.n }, (_, j) => 2e-4 * Math.sin(j));
    const lag = rigidBench(w, p.ctx, p.start).evaluate(y), nolag = rigidBench({ ...w, cfg: { ...w.cfg, lagged: false } }, p.ctx, p.start).evaluate(y);
    ok("4h friction on the step's own load is not friction on the start's", lag.terms.friction > 0 && nolag.terms.friction > 0 && !near(lag.terms.friction, nolag.terms.friction, 1e-9), `${lag.terms.friction.toExponential(3)} against ${nolag.terms.friction.toExponential(3)}`);
}

// ---------- 5. H178's own route ----------
ok("5 H178's default answer is still the readable energy's, to the last bit, in every world", H.defaultUnchanged(2));
ok("5a and the same test says NO when it is handed another energy, so it cannot be vacuous", !H.defaultUnchanged(1, (world, ctx, from) => { const b = H.readableBench(world, ctx, from); return { ...b, evaluate: (y) => { const e = b.evaluate(y); return { ...e, grad: e.grad.map((v) => v * (1 + 1e-9)) }; } }; }));
ok("5b and the hand-built readable energy is a second writing, not the flat one", (() => {
    const w = R.chainWorld(), s = R.rigidState(w), p = R.rigidProblem(w, s), y = Float64Array.from({ length: 6 * w.n }, (_, j) => 1e-4 * Math.sin(j));
    const hand = H.readableBench(w, p.ctx, p.start).evaluate(y), flat = rigidBench(w, p.ctx, p.start).evaluate(y);
    return near(hand.total, flat.total, 1e-11) && !hand.grad.every((v, j) => v === flat.grad[j]);
})());

// ---------- 6. does a world press ----------
ok("6 the hinge chain presses on nothing; the heap, the pile and the loose boxes press", H.presses(R.heapWorld()) && H.presses(R.tumbleWorld()) && H.presses(R.pileWorld()) && !H.presses(R.chainWorld()), `chain ${H.presses(R.chainWorld())}`);

ok("6b the difference is read on the scales as well as on the direction", (() => {
    const d = H.differenceOf({ direction: Float64Array.from([1, 2, 3]), logScale: [-9, -8] }, { direction: Float64Array.from([1, 2, 3]), logScale: [-9, -8.08] });
    return d.direction === 0 && Math.abs(d.scale - 0.01) < 1e-12;
})());

// ---------- 7. the equal-time rule, H193's own ----------
ok("7 the curve and the equal-time rule are H193's code, not a second copy", H.around === H193.around && H.curveOf === H193.curveOf && H.CURVE === H193.CURVE);
ok("7b the equal-time arm takes the cheapest count costing AT LEAST the step, never a cheaper one", (() => {
    const curve = [[1, 1], [2, 2], [3, 3], [4, 4]], a = H.around(curve, 2.5), b = H.around(curve, 2);
    return a.over.count === 3 && a.under.count === 2 && b.over.count === 2 && b.under.count === 1 && H.around(curve, 9).over === null;
})());

// ---------- 8 and 9. the checks, the parts and the verdict ----------
function made(over = { 5: 7, 10: 14, 20: 28 }, nedo = { 5: 1e-2, 10: 1e-3, 20: 1e-4 }, theirs = { 5: 2e-2, 10: 2e-3, 20: 2e-4 }) {
    const curve = H.CURVE.map((k) => [k, 0.1 * k]), cells = {};
    for (const c of H.CELLS) {
        const d = { bodies: 6, same: true, times: {}, curve, around: {}, solves: H.STEPS / H.STRIDE, converged: H.STEPS / H.STRIDE, rescued: 0, arms: {} };
        for (const k of H.ITERS) {
            d.times[`NEDO-${k}`] = 0.1 * over[k];
            d.around[k] = { over: { count: over[k], ms: 0.1 * over[k] }, under: { count: over[k] - 1, ms: 0.1 * (over[k] - 1) } };
            d.arms[`NEDO-${k}`] = { median: nedo[k], gaps: [nedo[k]], finite: true, count: k };
            d.arms[`OVER-${k}`] = { median: theirs[k], gaps: [theirs[k]], finite: true, count: over[k] };
        }
        cells[c.key] = d;
    }
    return { round: "H194", adapter: "nvidia / turing / GeForce GTX 1080", sizes: H.SIZES.map((n) => ({ n, device: n >= 48 ? 1 : 9, cpu: 5, agree: { direction: 1e-7, scale: 1e-8 }, finite: true })),
        agreement: Object.fromEntries(H.CELLS.map((c) => [c.key, Array.from({ length: H.AGREE_AT }, () => ({ direction: 1e-7, scale: 1e-8 }))])),
        energy: Object.fromEntries(Object.keys(H.WORLDS).map((k) => [k, { energy: 1e-14, gradient: 1e-14, difference: 1e-14, pressed: 20, probes: 120 }])), unchanged: true, cells };
}
ok("8 a sound result passes every check", H.checks(made()).every((c) => c.pass), H.checks(made()).filter((c) => !c.pass).map((c) => c.id).join(", ") || "all");
ok("8b a software adapter fails check 1", !H.checks({ ...made(), adapter: "google / swiftshader / SwiftShader driver 5.0.0" }).find((c) => c.id === 1).pass);
ok("8c a reference that finished 99.4% of a cell's steps fails check 2", (() => { const r = made(); r.cells.HEAP.converged = Math.floor(0.994 * r.cells.HEAP.solves); return !H.checks(r).find((c) => c.id === 2).pass; })());
ok("8d a cell whose agreement was read at fewer poses fails check 3", (() => { const r = made(); r.agreement.CHAIN = r.agreement.CHAIN.slice(0, H.AGREE_AT - 1); return !H.checks(r).find((c) => c.id === 3).pass; })());
ok("8e a gap below the floor, a missing size, an infinite arm or too few graded steps fails check 4", (() => {
    const a = made(); a.cells.CHAIN.arms["NEDO-10"].gaps = [H.NEGATIVE - 1e-9];
    const b = made(); b.sizes = b.sizes.slice(1);
    const c = made(); c.cells.HEAP.arms["OVER-5"].finite = false;
    const d = made(); d.cells.HEAP.solves -= 1; d.cells.HEAP.converged -= 1;
    const e = made(); e.sizes = e.sizes.map((p) => ({ ...p, finite: p.n !== 96 }));
    return [a, b, c, d, e].every((q) => !H.checks(q).find((z) => z.id === 4).pass);
})());
ok("8f an equal-time arm that cost less than its NeDO arm fails check 5", (() => { const r = made(); r.cells.CHAIN.around[10].over.ms = r.cells.CHAIN.times["NEDO-10"] * 0.9; return !H.checks(r).find((c) => c.id === 5).pass; })());
ok("8g a curve that did not start at one, or never doubles, fails check 6", (() => {
    const a = made(); a.cells.CHAIN.curve = a.cells.CHAIN.curve.slice(1);
    const b = made(); b.cells.HEAP.curve = H.CURVE.map((k) => [k, 1]);
    return [a, b].every((q) => !H.checks(q).find((z) => z.id === 6).pass);
})());
ok("8h a world read over probes that never reached its floor, or a world left out, fails check 7", (() => {
    const a = made(); a.energy.HEAP = { ...a.energy.HEAP, pressed: 0 };
    const b = made(); delete b.energy.PILE;
    const c = made(); c.energy.CHAIN = { ...c.energy.CHAIN, pressed: 0 };   // the chain presses on nothing, so this one must still pass
    return !H.checks(a).find((z) => z.id === 7).pass && !H.checks(b).find((z) => z.id === 7).pass && H.checks(c).find((z) => z.id === 7).pass;
})());
{
    const parts = H.partsOf(made());
    ok("9 a sound result reads every part YES", parts.every((p) => p.yes), parts.filter((p) => !p.yes).map((p) => p.name).join("; ") || "all");
    ok("9b a difference above the bar reads DEVICE AGREES as NO", (() => { const r = made(); r.agreement.HEAP[1] = { direction: H.AGREE * 1.1, scale: 0 }; const q = made(); q.agreement.HEAP[1] = { direction: 0, scale: H.AGREE * 1.1 }; return [r, q].every((z) => !H.partsOf(z).find((p) => p.name === "DEVICE AGREES").yes); })());
    ok("9c the card must win at the size AND at every larger one", (() => {
        const a = made(); a.sizes = a.sizes.map((p) => ({ ...p, device: p.n === 384 ? 9 : p.device }));
        const b = made(); b.sizes = b.sizes.map((p) => ({ ...p, device: p.n >= 96 ? 1 : 9 }));
        return H.winsFrom(a.sizes) === null && H.winsFrom(b.sizes) === 96 && !H.partsOf(a).find((p) => p.name.startsWith("THE CARD WINS")).yes && !H.partsOf(b).find((p) => p.name.startsWith("THE CARD WINS")).yes;
    })());
    ok("9d a tie is not ahead, and one count ahead is enough", (() => {
        const tie = made({ 5: 7, 10: 14, 20: 28 }, { 5: 1e-2, 10: 1e-3, 20: 1e-4 }, { 5: 1e-2, 10: 1e-3, 20: 1e-4 });
        const one = made({ 5: 7, 10: 14, 20: 28 }, { 5: 9e-2, 10: 1e-3, 20: 9e-4 }, { 5: 2e-2, 10: 2e-3, 20: 2e-4 });
        return !H.aheadOn(tie.cells.CHAIN) && H.aheadOn(one.cells.CHAIN);
    })());
    ok("9e a cell with no equal-time arm anywhere is not ahead", (() => {
        const r = made(); for (const k of H.ITERS) { r.cells.HEAP.around[k].over = null; delete r.cells.HEAP.arms[`OVER-${k}`]; }
        return !H.partsOf(r).find((p) => p.name.endsWith("ON HEAP")).yes && H.partsOf(r).find((p) => p.name.endsWith("ON CHAIN")).yes;
    })());
    ok("9f the flat-energy part needs both the bar and H178's route", (() => { const a = made(); a.energy.PILE.gradient = H.SAME_ENERGY * 10; const b = made(); b.unchanged = false; return [a, b].every((q) => !H.partsOf(q).find((p) => p.name.startsWith("THE FLAT ENERGY")).yes); })());
    ok("9g a failed check gives NOT WEIGHED and names it, and a sound result names every part", (() => { const bad = H.verdictOf({ ...made(), agreement: {} }), good = H.verdictOf(made()); return /^NOT WEIGHED \(check 3:/.test(bad) && H.CELLS.every((c) => good.includes(`ON ${c.key}`)) && good.includes("DEVICE AGREES") && !good.includes("NOT:"); })());
    ok("9h the report names the sizes, the cells, the worlds and the verdict", (() => { const l = H.report({ ...made(), checks: H.checks(made()), parts: H.partsOf(made()), verdict: H.verdictOf(made()) }).join("\n"); return H.SIZES.every((n) => l.includes(`${n} bodies`)) && H.CELLS.every((c) => l.includes(c.key)) && Object.keys(H.WORLDS).every((k) => l.includes(k)) && l.includes("VERDICT:"); })());
}

// ---------- 10. the device ----------
if (process.env.H194_NODEVICE === "1") console.log("  (row 10 left out: H194_NODEVICE=1)");
else {
    const skip = headlessGpuSkipReason();
    if (skip) console.log("  (row 10 left out: " + skip + ")");
    else {
        configureVulkanIcd();
        const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h194GateInstance = inst;
        const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), dev = await adapter.requestDevice();
        const gpu = makeNedoRigidDevice(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
        for (const make of [() => R.chainWorld(), () => R.heapWorld(), () => R.pileWorld()]) {
            const world = make(), s = R.rigidState(world), p = R.rigidProblem(world, s), net = gpu.bind(world), input = H.inputAt(world, p.start, s);
            const want = R.rigidNetwork(W, H.featuresOf(world, input), world.graph, world.group, input.logScale), got = await net.forward(input), d = H.differenceOf(want, got), twice = await net.forward(input);
            ok(`10 the device network answers the float64 port's direction and scales (${world.n} bodies, ${net.objects} objects)`, Math.max(d.direction, d.scale) <= H.AGREE, `direction ${d.direction.toExponential(2)}, scale ${d.scale.toExponential(2)}`);
            ok(`10b and gives the same bits twice (${world.n} bodies)`, got.direction.every((v, i) => v === twice.direction[i]) && got.logScale.every((v, i) => v === twice.logScale[i]));
            net.destroy();
        }
        {
            // the two halves of the gradient orders of magnitude apart, so a peak taken over both instead of over each shows
            const world = R.chainWorld(), net = gpu.bind(world), n = world.n, s0 = Math.log(R.INITIAL_SCALE);
            const lop = { gradient: Float64Array.from({ length: 6 * n }, (_, i) => (i % 6 < 3 ? 1e3 : 1e-4) * Math.sin(i + 1)), past: Array.from({ length: 3 }, (_, k) => ({ gradient: Float64Array.from({ length: 6 * n }, (_, i) => (i % 6 < 3 ? 1e2 : 1e-5) * Math.cos(i + k)), direction: Float64Array.from({ length: 6 * n }, (_, i) => 0.4 * Math.sin(2 * i + k)) })), logScale: [s0, s0] };
            const want = R.rigidNetwork(W, H.featuresOf(world, lop), world.graph, world.group, lop.logScale), d = H.differenceOf(want, await net.forward(lop));
            ok("10b2 each half of the gradient is scaled by its own RMS, not by one peak over both", Math.max(d.direction, d.scale) <= H.AGREE, `direction ${d.direction.toExponential(2)}, scale ${d.scale.toExponential(2)}`);
            net.destroy();
        }
        {
            // two groups, so a mean pooled over every body instead of over its group's shows
            const base = R.chainWorld(6, 2), world = { ...base, group: base.group.map((_, b) => (b < 3 ? 0 : 1)) }, net = gpu.bind(world), s0 = Math.log(R.INITIAL_SCALE);
            const st = R.rigidState(world), p = R.rigidProblem(world, st), input = { ...H.inputAt(world, p.start, st), logScale: [s0, s0, s0 + 1, s0 - 1] };
            const want = R.rigidNetwork(W, H.featuresOf(world, input), world.graph, world.group, input.logScale), got = await net.forward(input), d = H.differenceOf(want, got);
            ok("10b3 a world of two groups pools each group on its own, and answers a scale pair for each", net.groups === 2 && got.logScale.length === 4 && Math.max(d.direction, d.scale) <= H.AGREE, `${net.groups} groups, direction ${d.direction.toExponential(2)}, scale ${d.scale.toExponential(2)}`);
            net.destroy();
        }
        {
            const world = R.chainWorld(), net = gpu.bind(world), s = R.rigidState(world), p = R.rigidProblem(world, s);
            const a = await rigidIterateOn(net, world, { past: null, logScale: null }, p, 10), b = R.rigidIterate(world, { past: null, logScale: null }, p, W, 10);
            const moved = Math.max(...b.pos.map((v, i) => Math.abs(v - p.start.pos[i]))), worst = Math.max(...a.pos.map((v, i) => Math.abs(v - b.pos[i])));
            // against HOW FAR the ten iterations travelled, not against where the chain hangs: the scales start at 1e-4, so a pose-sized bound would pass whatever the iterations did
            ok("10c ten iterations on the card land where the CPU's ten do, measured against how far they moved", moved > 0 && worst <= 1e-3 * moved, `worst ${worst.toExponential(2)} m of ${moved.toExponential(2)} m moved`);
            ok("10d and the step dispatches every stage, each with work", net.stages.length === K.STAGES.length && net.stages.every(([, e]) => e >= 1), net.stages.map(([n, e]) => `${n} ${e}`).join(", "));
            net.destroy();
        }
        {
            // the hinge chain never leaves its start frame, so the turn into each body's own frame can only show on a world that starts rotated
            const world = R.tumbleWorld(), net = gpu.bind(world), s = R.rigidState(world), p = R.rigidProblem(world, s);
            const turned = Math.max(...Array.from({ length: world.n }, (_, b) => Math.abs(s.quat[4 * b + 3])));
            // ONE iteration: the boxes nearly stop by the tenth, so the distance they moved collapses to a few times float32's own error and the ratio
            // says nothing. At the first there is nothing compounded, and a gradient turned into the wrong frame points somewhere else at once.
            const a = await rigidIterateOn(net, world, { past: null, logScale: null }, p, 1), b = R.rigidIterate(world, { past: null, logScale: null }, p, W, 1);
            const moved = Math.max(...b.pos.map((v, i) => Math.abs(v - p.start.pos[i]))), worst = Math.max(...a.pos.map((v, i) => Math.abs(v - b.pos[i])));
            ok("10c2 and the first on boxes that start rotated, where the gradient must be turned into each body's own frame", turned < 0.999 && moved > 0 && worst <= 1e-3 * moved, `worst ${worst.toExponential(2)} m of ${moved.toExponential(2)} m moved, largest w ${turned.toFixed(3)}`);
            net.destroy();
        }
        gpu.destroy();
    }
}

// ---------- 11. every export named, for definitionGates ----------
{
    const named = ["STEPS", "STRIDE", "ITERS", "REPEATS", "REFERENCE", "CONVERGED", "NEGATIVE", "AGREE", "AGREE_AT", "SAME_ENERGY", "WINS_BY", "CELLS", "SIZES", "sizeWorld", "worldOf", "ARMS", "CURVE",
        "around", "curveOf", "lbfgsAt", "referenceOf", "readableBench", "WORLDS", "presses", "energyAgreement", "defaultUnchanged", "timeDevice", "timeCpu", "timeOf", "sizePass", "inputAt", "featuresOf",
        "differenceOf", "agreementOn", "sameProblems", "medianOf", "wanted", "rateOf", "winsFrom", "checks", "aheadOn", "partsOf", "verdictOf", "report"];
    const have = Object.keys(H);
    ok("11 the gate names every export of the library", have.every((k) => named.includes(k)) && named.every((k) => have.includes(k)), `library ${have.length}, named ${named.length}${have.filter((k) => !named.includes(k)).length ? "; unnamed: " + have.filter((k) => !named.includes(k)).join(", ") : ""}`);
    const kn = ["WG", "TENSORS", "tensorIdent", "sizeOf", "layout", "STAGES", "elementsOf", "gridOf", "packInput", "packTopology", "packWeights", "nedoRigidKernel"], kh = Object.keys(K);
    ok("11b and every export of the kernel", kh.every((k) => kn.includes(k)) && kn.every((k) => kh.includes(k)), `kernel ${kh.length}${kh.filter((k) => !kn.includes(k)).length ? "; unnamed: " + kh.filter((k) => !kn.includes(k)).join(", ") : ""}`);
}

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
exitCleanly(fails ? 1 : 0);
