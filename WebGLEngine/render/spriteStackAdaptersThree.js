// FILE: render/spriteStackAdaptersThree.js
// VERSION: v1 -- Round P, arms A and B (docs/sprite-stacking.md 19.2, registered at db069770b before this file existed)
//
// THE GPU HALF OF sprite-stack-adapters.html, kept out of the page so the Run gate can call exactly what the buttons call:
//   rungRun     one rung of the ladder: Arm F's layout of N stacks (render/spriteStackScale.mjs armF) drawn in ONE instanced call and timed with the Round K clock (warm-up frames, then `reps` blocks of K frames
//               with ONE read-back a block), and a time limit between blocks: a rung that has run for more than `limitMs` is cut off and says `aborted`. It is render/spriteStackLab.mjs's ladderRun with the limit added
//               (the lab's own is synchronous, cannot be cut off, and is not edited).
//   frameAt     the frame at N = 3,000 drawn once with the exact range and read: { covered, hash } as the block carries them.
//   walkRun     Round J's walk (3,000 stacks, V5, a pan along z, 120 frames, 1280 x 720) drawn under the four depth-range policies of render/spriteStackBlink.mjs, each frame read back and handed to a BlinkReader
//               (which keeps three frames, not 120), with the frame hashes if asked (the determinism rows draw a policy twice and compare). It yields to the page every few frames.
//   describe    the block's header fields from a context: renderer string, software flag, depth bits, largest texture, URL scheme, visibility.
// three and voxelizeObject are PASSED IN. Imports only render modules (none edited).
"use strict";
import { VIEWS } from "./spriteStack.mjs";
import { stackMesh, readFrame } from "./spriteStackThree.js";
import { armF } from "./spriteStackScale.mjs";
import { walk, walkFrame, WALK } from "./spriteStackDepth.mjs";
import { SIZE } from "./spriteStackLab.mjs";
import { FRAME_RUNG, FULL_CLOCK, RUNG_LIMIT_MS, medianOf, SOFT_RE } from "./spriteStackAdapters.mjs";
import { POLICIES, BlinkReader, policyRanges, rangeChangedPairs, frameHash } from "./spriteStackBlink.mjs";

const draw = (ctx) => { ctx.renderer.clear(); ctx.renderer.render(ctx.scene, ctx.camera); };
const sync = (ctx) => ctx.gl.readPixels(0, 0, 1, 1, ctx.gl.RGBA, ctx.gl.UNSIGNED_BYTE, ctx.px);
const tick = () => new Promise((r) => setTimeout(r, 0));
export const hex8 = (n) => (n >>> 0).toString(16).padStart(8, "0");
export const coveredPixels = (data) => { let c = 0; for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) c++; return c; };

/** The block's header fields: { renderer, software, depthBits, maxTexture, scheme, visibility }. `doc` and `loc` are passed so a gate can hand it stand-ins. */
export function describe(ctx, doc = globalThis.document, loc = globalThis.location) {
    const gl = ctx.gl;
    return { renderer: String(ctx.name || "unknown"), software: SOFT_RE.test(String(ctx.name || "")), depthBits: gl.getParameter(gl.DEPTH_BITS), maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
        scheme: loc && loc.protocol ? loc.protocol : "file:", visibility: doc && doc.visibilityState ? doc.visibilityState : "unknown" };
}

/**
 * One rung. opts: { clock = FULL_CLOCK, limitMs = RUNG_LIMIT_MS, now = performance.now, frame = false }. Returns { N, stacks, calls, triangles, thr, median, min, max, aborted, frame }. The time limit is read before
 * each block (never inside one), from the start of the rung's warm-up; a rung cut off keeps the blocks it timed.
 */
export function rungRun(THREE, ctx, stack, N, { clock = FULL_CLOCK, limitMs = RUNG_LIMIT_MS, now = () => performance.now(), frame = false } = {}) {
    const { renderer, scene } = ctx, view = VIEWS.V5, L = armF(N, stack, view, SIZE.width, SIZE.height), m = stackMesh(THREE, stack, L.objects, view, L.frame);
    scene.add(m.mesh); renderer.setSize(SIZE.width, SIZE.height, false);
    try {
        draw(ctx); const i = renderer.info.render, calls = i.calls, triangles = i.triangles, t0 = now(), thr = [];
        let aborted = false;
        for (let f = 0; f < clock.warm; f++) { draw(ctx); sync(ctx); }
        for (let r = 0; r < clock.reps; r++) {
            if (now() - t0 > limitMs) { aborted = true; break; }
            const b0 = now(); for (let k = 0; k < clock.K; k++) draw(ctx); sync(ctx); thr.push((now() - b0) / clock.K);
        }
        const fr = frame ? readFrame(renderer, SIZE) : null;
        return { N, stacks: L.objects.length, calls, triangles, thr, median: thr.length ? medianOf(thr) : NaN, min: thr.length ? Math.min(...thr) : NaN, max: thr.length ? Math.max(...thr) : NaN, aborted, frame: fr };
    } finally { scene.remove(m.mesh); m.dispose(); }
}

/** The frame at N = 3,000 with the exact range, once: { N, covered, hash } (hash 8 hex digits of FNV-1a over the frame's bytes). */
export function frameAt(THREE, ctx, stack) {
    const r = rungRun(THREE, ctx, stack, FRAME_RUNG, { clock: { warm: 0, reps: 0, K: 0 }, frame: true });
    return { N: FRAME_RUNG, covered: coveredPixels(r.frame.data), hash: hex8(frameHash(r.frame.data)), calls: r.calls, triangles: r.triangles };
}

/** The walk's CPU side once: Round J's walk list (exact range per frame), Q, the four policies' ranges, the pan in rows, the first frame whose stable range differs from the one before it (or null). */
export function walkPlan(stack) {
    const view = VIEWS.V5, W = walk(stack, view, "z"), ranges = policyRanges(W.list, W.q), pan = Math.round(view.k * view.tilt * WALK.pitch / 2);
    let firstSwitch = null;
    for (let f = 1; f < W.list.length; f++) if (W.list[f].stable.min !== W.list[f - 1].stable.min || W.list[f].stable.max !== W.list[f - 1].stable.max) { firstSwitch = f; break; }
    return { view, W, ranges, q: W.q, pan, frames: W.frames, objects: W.world.objects, firstSwitch };
}

/**
 * A frame stepper over the walk: frameAt(policy, f) draws frame f under the policy's range for it and reads it back ({ width, height, data }, row 0 at the top). The page's viewer and walkRun both draw through it,
 * so what a person watches is what the reader counts. dispose() takes the mesh out of the context's scene.
 */
export function walkStepper(THREE, ctx, stack, plan) {
    const { view, ranges, objects } = plan, { renderer, scene } = ctx, m = stackMesh(THREE, stack, objects, view, { width: WALK.width, height: WALK.height, ox: 0, oy: 0 });
    scene.add(m.mesh); renderer.setSize(WALK.width, WALK.height, false);
    const u = m.material.uniforms.uDepth.value, o = m.material.uniforms.uOrigin.value;
    return {
        frameAt(policy, f) {
            if (!POLICIES.includes(policy)) throw new Error(`unknown policy ${policy}`);
            const r = ranges[policy][f], w = walkFrame(f, "z", view);
            if (!r) throw new Error(`frame ${f} is outside the walk`);
            o.set(w.ox, w.oy); u.set(r.min, r.max); draw(ctx);
            return readFrame(renderer, { width: WALK.width, height: WALK.height });
        },
        /** What the last frameAt gave the shader: the window's origin and the depth range, as numbers. */
        used() { return { origin: [o.x, o.y], depth: [u.x, u.y] }; },
        dispose() { scene.remove(m.mesh); m.dispose(); },
    };
}

/**
 * Draw the walk under policies: opts { start = 0, count = 120, policies = POLICIES, hashes = false, yieldEvery = 8, onFrame, plan } where onFrame(policy, f, frame, used) is called after each frame is read, with what the stepper gave the shader (the origin and the depth range) (the gate's
 * determinism rows use it). Returns { start, count, pan, policies: { [policy]: BlinkReader.finish() }, hashes: { [policy]: [hex8, ...] } | undefined, q, firstSwitch }. Each policy's `changed` list is
 * the range changes between consecutive frames INSIDE the window.
 */
export async function walkRun(THREE, ctx, stack, { start = 0, count = WALK.frames, policies = POLICIES, hashes = false, yieldEvery = 8, onFrame = null, plan = null } = {}) {
    const P = plan || walkPlan(stack), { ranges, pan } = P;
    if (!Number.isInteger(start) || !Number.isInteger(count) || start < 0 || count < 2 || start + count > P.frames) throw new Error(`walk window ${start}+${count} is outside the ${P.frames} frames`);
    const st = walkStepper(THREE, ctx, stack, P), out = { start, count, pan, policies: {}, q: P.q, firstSwitch: P.firstSwitch }, hs = hashes ? {} : null;
    try {
        for (const policy of policies) {
            const rs = ranges[policy].slice(start, start + count), reader = new BlinkReader({ width: WALK.width, height: WALK.height, pan, changed: rangeChangedPairs(rs) });
            if (hs) hs[policy] = [];
            for (let i = 0; i < count; i++) {
                const f = start + i, frame = st.frameAt(policy, f);
                if (hs) hs[policy].push(hex8(frameHash(frame.data)));
                if (onFrame) onFrame(policy, f, frame, st.used());
                reader.push(frame);
                if (yieldEvery && i % yieldEvery === yieldEvery - 1) await tick();
            }
            out.policies[policy] = reader.finish();
        }
        if (hs) out.hashes = hs;
        return out;
    } finally { st.dispose(); }
}
