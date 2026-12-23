// FILE: render/spriteStackTieThree.js
// VERSION: v1 -- Round T, the GPU half (docs/sprite-stacking.md section 21; the pure half and the reason are in render/spriteStackTie.mjs)
//
//   TIE_VERT     Round C's STACK_VERT with one attribute more, a constant a stack added to its closeness. Built from that text, so a change there arrives here, and a change that moves the two lines it needs throws.
//   tieMesh      stackMesh, with the fix if `on`.
//   tieStepper   Round J's walk, a frame at a time, with or without the fix, in Round J's world or one spread wider. draw() leaves the frame on the canvas; read() also reads it back.
//   tieWalk      the walk read by Round P's BlinkReader, the unexplained pixels sorted by the tie finder.
//   tiePicture   one frame drawn both ways: how many pixels differ, and how many of those are tie pixels, and at how many the fixed frame shows the stack the CPU says wins.
//   tieCost      the throughput clock at N stacks, blocks with and without the fix in the order A B B A.
// three is PASSED IN. No module it imports is edited.
"use strict";
import { STACK_VERT, VIEWS } from "./spriteStack.mjs";
import { stackMesh, readFrame } from "./spriteStackThree.js";
import { walk, walkFrame, walkWorld, WALK } from "./spriteStackDepth.mjs";
import { armF } from "./spriteStackScale.mjs";
import { BlinkReader, policyRanges, rangeChangedPairs, pairDiff } from "./spriteStackBlink.mjs";
import { SIZE } from "./spriteStackLab.mjs";
import { closenessStep, tieOffsets, tieFinder, classify, spreadObjects, winnerOf, rgbAt } from "./spriteStackTie.mjs";

const once = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`the stack shader no longer has exactly one "${from}"`); return text.replace(from, to); };
export const TIE_VERT = once(once(STACK_VERT, "attribute vec2 aTurn;", "attribute vec2 aTurn;\nattribute float aTie;"), "float close = uView.y * y + uView.z * zp;", "float close = uView.y * y + uView.z * zp + aTie;");

const draw = (ctx) => { ctx.renderer.clear(); ctx.renderer.render(ctx.scene, ctx.camera); };
const sync = (ctx) => ctx.gl.readPixels(0, 0, 1, 1, ctx.gl.RGBA, ctx.gl.UNSIGNED_BYTE, ctx.px);
const tick = () => new Promise((r) => setTimeout(r, 0));

/** A mesh for the stacks; with `on`, each carries its constant. The instances of a stack are its slices, in order (render/spriteStackThree.js stackGeometry). */
export function tieMesh(THREE, stack, objects, view, frame, on) {
    const m = stackMesh(THREE, stack, objects, view, frame);
    if (on) {
        const b = tieOffsets(objects.length, closenessStep(stack, view)), n = stack.slices.length, a = new Float32Array(objects.length * n);
        for (let i = 0; i < objects.length; i++) a.fill(b[i], i * n, (i + 1) * n);
        m.geometry.setAttribute("aTie", new THREE.InstancedBufferAttribute(a, 1));
        m.material.vertexShader = TIE_VERT; m.material.needsUpdate = true;
    }
    return m;
}

/** Round J's walk over its world, or over that world spread `m` times wider. */
export function tiePlan(stack, m = 1) {
    const view = VIEWS.V5, base = walkWorld("z"), world = m === 1 ? base : { ...base, objects: spreadObjects(base.objects, m) }, W = walk(stack, view, "z", WALK.frames, world), ranges = policyRanges(W.list, W.q);
    const firstSwitch = rangeChangedPairs(ranges.Q).indexOf(true) + 1;   // 0: never
    return { view, ranges, q: W.q, objects: world.objects, frames: W.frames, pan: Math.round(view.k * view.tilt * WALK.pitch / 2), firstSwitch };
}

export function tieStepper(THREE, ctx, stack, plan, on) {
    const m = tieMesh(THREE, stack, plan.objects, plan.view, { width: WALK.width, height: WALK.height, ox: 0, oy: 0 }, on), u = m.material.uniforms;
    ctx.renderer.setSize(WALK.width, WALK.height, false);
    const st = {
        draw(policy, f) {
            const r = plan.ranges[policy][f], w = walkFrame(f, "z", plan.view);
            u.uOrigin.value.set(w.ox, w.oy); u.uDepth.value.set(r.min, r.max);
            ctx.scene.add(m.mesh); draw(ctx); ctx.scene.remove(m.mesh);
        },
        read(policy, f) { st.draw(policy, f); return readFrame(ctx.renderer, { width: WALK.width, height: WALK.height }); },
        used: () => ({ origin: [u.uOrigin.value.x, u.uOrigin.value.y], depth: [u.uDepth.value.x, u.uDepth.value.y] }),
        dispose: () => m.dispose(),
    };
    return st;
}

/** One policy over `count` frames from `start`: { unexplained, blinks, maxPair, pairs, drawn, covered, ties, swaps, first, usedBad }. */
export async function tieWalk(THREE, ctx, stack, plan, { policy, on, start = 0, count = plan.frames, finder = null, onFrame = null }) {
    const st = tieStepper(THREE, ctx, stack, plan, on), { width, height } = WALK, reader = new BlinkReader({ width, height, pan: plan.pan, changed: rangeChangedPairs(plan.ranges[policy].slice(start, start + count)) });
    const out = { policy, on, ties: 0, swaps: 0, first: null, usedBad: 0 };
    let prev = null;
    try {
        for (let i = 0; i < count; i++) {
            const f = start + i, frame = st.read(policy, f), w = walkFrame(f, "z", plan.view), g = st.used(), r = plan.ranges[policy][f];
            if (g.origin[0] !== w.ox || g.origin[1] !== w.oy || g.depth[0] !== r.min || g.depth[1] !== r.max) out.usedBad++;
            reader.push(frame);
            if (finder && prev && reader.pairIndex.length) {
                const c = classify(finder, reader.pairIndex, prev.data, frame.data, w, plan.pan);
                out.ties += c.ties; out.swaps += c.swaps; out.first = out.first || c.first && { f, ...c.first };
            }
            if (onFrame) onFrame(f, frame);
            prev = frame;
            if (i % 8 === 7) await tick();
        }
        const e = reader.finish();
        return { ...out, unexplained: e.unexplainedTotal, blinks: e.blinks, maxPair: e.maxPair, pairs: e.pairs, drawn: e.frames, covered: e.coveredMax };
    } finally { st.dispose(); }
}

/** Frame f under a policy, without and with the fix: { differ, ties, swaps, won, covered, first }. */
export function tiePicture(THREE, ctx, stack, plan, policy, f, finder) {
    const a = tieStepper(THREE, ctx, stack, plan, false), b = tieStepper(THREE, ctx, stack, plan, true);
    try {
        const A = a.read(policy, f), B = b.read(policy, f), d = pairDiff(A, B, WALK.width, WALK.height, 0), c = classify(finder, d.index, A.data, B.data, walkFrame(f, "z", plan.view), 0);
        const fr = walkFrame(f, "z", plan.view), b0 = tieOffsets(plan.objects.length, closenessStep(stack, plan.view));
        const won = d.index.filter((p) => { const h = winnerOf(finder.at(p % WALK.width, Math.floor(p / WALK.width), fr).hits, b0); return h && h.rgb === rgbAt(B.data, p); }).length;
        return { f, differ: d.unexplained, ties: c.ties, swaps: c.swaps, won, covered: d.covered, first: c.first };
    } finally { a.dispose(); b.dispose(); }
}

/** N stacks in the window (Round F's arm F), `rounds` times the four blocks off on on off of K frames: { N, off: [ms], on: [ms], cost } where cost is the ratio of the medians. */
export function tieCost(THREE, ctx, stack, N, { rounds = 6, K = 20, warm = 5, now = () => performance.now() } = {}) {
    const L = armF(N, stack, VIEWS.V5, SIZE.width, SIZE.height), meshes = [false, true].map((on) => tieMesh(THREE, stack, L.objects, VIEWS.V5, L.frame, on)), ms = [[], []];
    ctx.renderer.setSize(SIZE.width, SIZE.height, false);
    const block = (i, k) => { ctx.scene.add(meshes[i].mesh); const t = now(); for (let f = 0; f < k; f++) draw(ctx); sync(ctx); ctx.scene.remove(meshes[i].mesh); return (now() - t) / k; };
    try {
        block(0, warm); block(1, warm);
        for (let r = 0; r < rounds; r++) for (const i of [0, 1, 1, 0]) ms[i].push(block(i, K));
        const mid = (a) => { const s = [...a].sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
        return { N, off: ms[0], on: ms[1], cost: mid(ms[1]) / mid(ms[0]) };
    } finally { for (const m of meshes) m.dispose(); }
}

/** A finder for a plan's world. */
export const planFinder = (stack, plan) => tieFinder(stack, plan.view, plan.objects);
