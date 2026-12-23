// FILE: render/spriteStackTieThree.js
// VERSION: v1 -- Round T, the GPU half (docs/sprite-stacking.md section 21; the pure half and the reason are in render/spriteStackTie.mjs)
//
//   TIE_VERT     Round C's STACK_VERT with one attribute more, a constant a stack added to its closeness. Built from that text, so a change there arrives here, and a change that moves the two lines it needs throws.
//   PIXEL_*      21.9's second fix: the quad half a pixel larger on each side, and the texel worked out in the fragment shader from the pixel's own number, as cpuRaster does it, with nothing interpolated.
//   tieMesh      stackMesh with one of FIXES: off, tie, pixel, both.
//   tieStepper   Round J's walk, a frame at a time, under one of FIXES, in Round J's world or one spread wider. draw() leaves the frame on the canvas; read() also reads it back.
//   tieWalk      the walk read by Round P's BlinkReader, the unexplained pixels sorted by the tie finder.
//   tiePicture   one frame without a fix and with the tie-break: how many pixels differ, how many of those are tie pixels, and whether the fixed frame shows the stack the CPU says wins wherever the CPU's answer is steady.
//   wholePicture one frame with both fixes against the CPU's winner, at every pixel.
//   tieCost      the throughput clock at N stacks, blocks under off, tie, both, both, tie, off.
// three is PASSED IN. No module it imports is edited.
"use strict";
import { STACK_VERT, VIEWS } from "./spriteStack.mjs";
import { stackMesh, readFrame } from "./spriteStackThree.js";
import { walk, walkFrame, walkWorld, WALK } from "./spriteStackDepth.mjs";
import { armF } from "./spriteStackScale.mjs";
import { BlinkReader, policyRanges, rangeChangedPairs, pairDiff } from "./spriteStackBlink.mjs";
import { SIZE } from "./spriteStackLab.mjs";
import { closenessStep, tieOffsets, tieFinder, classify, spreadObjects, winnerOf, rgbAt, nudged, REACH } from "./spriteStackTie.mjs";

const once = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`the stack shader no longer has exactly one "${from}"`); return text.replace(from, to); };
export const TIE_VERT = once(once(STACK_VERT, "attribute vec2 aTurn;", "attribute vec2 aTurn;\nattribute float aTie;"), "float close = uView.y * y + uView.z * zp;", "float close = uView.y * y + uView.z * zp + aTie;");

export const FIXES = Object.freeze(["off", "tie", "pixel", "both"]);
const hasTie = (fix) => fix === "tie" || fix === "both", hasPixel = (fix) => fix === "pixel" || fix === "both";
/** A vertex shader that hands the fragment its stack's numbers uninterpolated, and draws the quad half a pixel larger on each side (in texels of the closer of the two screen scales). */
export const pixelVert = (vert) => once(once(once(vert, "varying vec2 vUv;", "varying vec2 vUv;\nflat varying vec4 vSlice;\nflat varying vec2 vTurn;"), "vec2 local = position.xz * uFoot;", "vec2 local = position.xz * uFoot + (position.xz - 0.5) / (uView.x * min(1.0, uView.y));"), "float y = aSlice.y;", "float y = aSlice.y;\n    vSlice = aSlice; vTurn = aTurn;");
export const PIXEL_FRAG = `
uniform sampler2D uTiles;
uniform vec2 uFoot;
uniform vec3 uView;
uniform vec2 uOrigin;
uniform vec2 uFrame;
uniform vec3 uAtlas;
flat varying vec4 vSlice;   // tile, y, world x, world z
flat varying vec2 vTurn;    // cos, sin
void main() {
    vec2 at = vec2(gl_FragCoord.x, uFrame.y - gl_FragCoord.y) - uOrigin;
    float zp = (at.y / uView.x + uView.z * vSlice.y) / uView.y;
    float xr = at.x / uView.x - vSlice.z, zr = zp - vSlice.w;
    vec2 t = floor(vec2(vTurn.x * xr + vTurn.y * zr, vTurn.x * zr - vTurn.y * xr) + 0.5 * uFoot);
    if (t.x < 0.0 || t.y < 0.0 || t.x >= uFoot.x || t.y >= uFoot.y) discard;
    vec2 tile = vec2(mod(vSlice.x, uAtlas.x), floor(vSlice.x / uAtlas.x));
    vec4 c = texelFetch(uTiles, ivec2(tile * uFoot + t), 0);
    if (c.a < 0.5) discard;
    gl_FragColor = vec4(c.rgb, 1.0);
}
`;

const draw = (ctx) => { ctx.renderer.clear(); ctx.renderer.render(ctx.scene, ctx.camera); };
const sync = (ctx) => ctx.gl.readPixels(0, 0, 1, 1, ctx.gl.RGBA, ctx.gl.UNSIGNED_BYTE, ctx.px);
const tick = () => new Promise((r) => setTimeout(r, 0));

/** A mesh for the stacks under one of FIXES; with the tie-break each carries its constant. The instances of a stack are its slices, in order (render/spriteStackThree.js stackGeometry). */
export function tieMesh(THREE, stack, objects, view, frame, fix) {
    if (!FIXES.includes(fix)) throw new Error(`unknown fix ${fix}`);
    const m = stackMesh(THREE, stack, objects, view, frame);
    if (hasTie(fix)) {
        const b = tieOffsets(objects.length, closenessStep(stack, view)), n = stack.slices.length, a = new Float32Array(objects.length * n);
        for (let i = 0; i < objects.length; i++) a.fill(b[i], i * n, (i + 1) * n);
        m.geometry.setAttribute("aTie", new THREE.InstancedBufferAttribute(a, 1));
        m.material.vertexShader = TIE_VERT;
    }
    if (hasPixel(fix)) { m.material.vertexShader = pixelVert(m.material.vertexShader); m.material.fragmentShader = PIXEL_FRAG; }
    return m;
}

/** Round J's walk over its world, or over that world spread `m` times wider. */
export function tiePlan(stack, m = 1) {
    const view = VIEWS.V5, base = walkWorld("z"), world = m === 1 ? base : { ...base, objects: spreadObjects(base.objects, m) }, W = walk(stack, view, "z", WALK.frames, world), ranges = policyRanges(W.list, W.q);
    const firstSwitch = rangeChangedPairs(ranges.Q).indexOf(true) + 1;   // 0: never
    return { view, ranges, q: W.q, objects: world.objects, frames: W.frames, pan: Math.round(view.k * view.tilt * WALK.pitch / 2), firstSwitch };
}

export function tieStepper(THREE, ctx, stack, plan, fix) {
    const m = tieMesh(THREE, stack, plan.objects, plan.view, { width: WALK.width, height: WALK.height, ox: 0, oy: 0 }, fix), u = m.material.uniforms;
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

/** One policy over `count` frames from `start`: { unexplained, blinks, maxPair, pairs, drawn, covered, ties, swaps, edges, first, usedBad, odd }. With `probe`,
 * the first six unexplained pixels are named in odd, with the CPU's winner now and before, and both frames are drawn `probe` times more: again = how often each showed the same colour there. */
export async function tieWalk(THREE, ctx, stack, plan, { policy, fix, start = 0, count = plan.frames, finder = null, reach = REACH, probe = 0, onFrame = null }) {
    const st = tieStepper(THREE, ctx, stack, plan, fix), { width, height } = WALK, reader = new BlinkReader({ width, height, pan: plan.pan, changed: rangeChangedPairs(plan.ranges[policy].slice(start, start + count)) });
    const out = { policy, fix, ties: 0, swaps: 0, edges: 0, first: null, usedBad: 0, odd: [] };
    let prev = null;
    try {
        for (let i = 0; i < count; i++) {
            const f = start + i, frame = st.read(policy, f), w = walkFrame(f, "z", plan.view), g = st.used(), r = plan.ranges[policy][f];
            if (g.origin[0] !== w.ox || g.origin[1] !== w.oy || g.depth[0] !== r.min || g.depth[1] !== r.max) out.usedBad++;
            reader.push(frame);
            if (finder && prev && reader.pairIndex.length) {
                const c = classify(finder, reader.pairIndex, prev.data, frame.data, w, plan.pan, reach);
                out.ties += c.ties; out.swaps += c.swaps; out.edges += c.edges; out.first = out.first || c.first && { f, ...c.first };
            }
            if (probe && finder && prev && reader.pairIndex.length && out.odd.length < 6) {
                const b0 = offsetsOf(stack, plan), W = width, w0 = walkFrame(f - 1, "z", plan.view), top = (x, y, fr) => { const h = winnerOf(finder.at(x, y, fr).hits, b0); return h ? h.rgb : -1; };
                const list = reader.pairIndex.slice(0, 6 - out.odd.length).map((p) => ({ f, x: p % W, y: Math.floor(p / W), before: rgbAt(prev.data, p + plan.pan * W), after: rgbAt(frame.data, p), cpuBefore: top(p % W, Math.floor(p / W) + plan.pan, w0), cpuAfter: top(p % W, Math.floor(p / W), w), again: [0, 0], p }));
                for (let k = 0; k < probe; k++) { const a = st.read(policy, f - 1).data, b = st.read(policy, f).data; for (const o of list) { if (rgbAt(a, o.p + plan.pan * W) === o.before) o.again[0]++; if (rgbAt(b, o.p) === o.after) o.again[1]++; } }
                out.odd.push(...list.map(({ p, ...o }) => o));
            }
            if (onFrame) onFrame(f, frame);
            prev = frame;
            if (i % 8 === 7) await tick();
        }
        const e = reader.finish();
        return { ...out, unexplained: e.unexplainedTotal, blinks: e.blinks, maxPair: e.maxPair, pairs: e.pairs, drawn: e.frames, covered: e.coveredMax };
    } finally { st.dispose(); }
}

const offsetsOf = (stack, plan) => tieOffsets(plan.objects.length, closenessStep(stack, plan.view));

/** Frame f under a policy, without a fix and with the tie-break: { differ, ties, steady, won, covered }. steady = the changed pixels where the CPU's answer does not move within REACH, won = those that show it. */
export function tiePicture(THREE, ctx, stack, plan, policy, f, finder) {
    const a = tieStepper(THREE, ctx, stack, plan, "off"), b = tieStepper(THREE, ctx, stack, plan, "tie");
    try {
        const A = a.read(policy, f), B = b.read(policy, f), d = pairDiff(A, B, WALK.width, WALK.height, 0), fr = walkFrame(f, "z", plan.view), c = classify(finder, d.index, A.data, B.data, fr, 0), b0 = offsetsOf(stack, plan);
        let steady = 0, won = 0;
        for (const p of d.index) {
            const x = p % WALK.width, y = (p - x) / WALK.width;
            if (!nudged(finder, x, y, fr, REACH, b0).steady) continue;
            steady++; const h = winnerOf(finder.at(x, y, fr).hits, b0); if (h && h.rgb === rgbAt(B.data, p)) won++;
        }
        return { f, differ: d.unexplained, ties: c.ties, steady, won, covered: d.covered };
    } finally { a.dispose(); b.dispose(); }
}

/** Frame f with both fixes against the CPU's winner at every pixel: { f, pixels, wrong, first }. */
export function wholePicture(THREE, ctx, stack, plan, policy, f, finder) {
    const st = tieStepper(THREE, ctx, stack, plan, "both");
    try {
        const { data } = st.read(policy, f), fr = walkFrame(f, "z", plan.view), b0 = offsetsOf(stack, plan), out = { f, pixels: WALK.width * WALK.height, wrong: 0, first: null };
        for (let p = 0; p < out.pixels; p++) {
            const x = p % WALK.width, y = (p - x) / WALK.width, h = winnerOf(finder.at(x, y, fr).hits, b0), want = h ? h.rgb : -1, got = rgbAt(data, p);
            if (want !== got) { out.wrong++; out.first = out.first || { x, y, want, got }; }
        }
        return out;
    } finally { st.dispose(); }
}

/** N stacks in the window (Round F's arm F), `rounds` times six blocks of K frames: { N, off, tie, both: [ms], cost: tie over off, costBoth: both over off } by the medians. */
export function tieCost(THREE, ctx, stack, N, { rounds = 5, K = 20, warm = 5, now = () => performance.now() } = {}) {
    const L = armF(N, stack, VIEWS.V5, SIZE.width, SIZE.height), ids = ["off", "tie", "both"], meshes = Object.fromEntries(ids.map((fix) => [fix, tieMesh(THREE, stack, L.objects, VIEWS.V5, L.frame, fix)])), ms = { off: [], tie: [], both: [] };
    ctx.renderer.setSize(SIZE.width, SIZE.height, false);
    const block = (id, k) => { ctx.scene.add(meshes[id].mesh); const t = now(); for (let f = 0; f < k; f++) draw(ctx); sync(ctx); ctx.scene.remove(meshes[id].mesh); return (now() - t) / k; };
    try {
        for (const id of ids) block(id, warm);
        for (let r = 0; r < rounds; r++) for (const id of ["off", "tie", "both", "both", "tie", "off"]) ms[id].push(block(id, K));
        const mid = (a) => { const s = [...a].sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
        return { N, ...ms, cost: mid(ms.tie) / mid(ms.off), costBoth: mid(ms.both) / mid(ms.off) };
    } finally { for (const id of ids) meshes[id].dispose(); }
}

/** Frames start to start + count - 1 under a policy with both fixes, drawn `rounds` times: { drawn, changed: [{ round, f, pixels, first }] }, a frame against its own first drawing. */
export function sameAgain(THREE, ctx, stack, plan, { policy, start, count, rounds }) {
    const st = tieStepper(THREE, ctx, stack, plan, "both"), first = [], changed = []; let drawn = 0;
    try {
        for (let round = 0; round < rounds; round++) for (let i = 0; i < count; i++) {
            const { data } = st.read(policy, start + i); drawn++;
            if (!round) { first.push(data); continue; }
            const d = pairDiff({ data: first[i] }, { data }, WALK.width, WALK.height, 0);
            if (d.unexplained) { const p = d.index[0]; changed.push({ round, f: start + i, pixels: d.unexplained, first: [p % WALK.width, Math.floor(p / WALK.width), rgbAt(first[i], p), rgbAt(data, p)] }); }
        }
        return { drawn, changed };
    } finally { st.dispose(); }
}

/** A finder for a plan's world. */
export const planFinder = (stack, plan) => tieFinder(stack, plan.view, plan.objects);
