// FILE: render/spriteStackLadder.mjs
// VERSION: v1 -- Round K, arm D (docs/sprite-stacking.md section 13.5, registered before this file existed)
//
// ABOVE 30,000 STACKS, AND THE OTHER BACKENDS. Round F's ladder (`SCALE_N` in render/spriteStackScale.mjs: 100, 1000, 3000, 10000, 30000) ran once on one GTX 1080 with 5 repeats, and section 10.5
// said nothing above it was run. This file holds the new rungs, the backend rungs the rig is asked to reach, and the rows KD1 to KD8 over what a page measured. The layouts are Round F's (`armF`,
// `armV`, not edited) and the clock is Round F's (2 warm-up frames, blocks of 20 frames submitted back to back, ONE read-back a block, the median), with 9 repeats.
//
// "ANOTHER ADAPTER" in 13.0 means another BACKEND on the one card the rig has (a GTX 1080): a second physical GPU is not in the round. The four backends are ANGLE on D3D11 (the Round C to J
// rung), on Vulkan, on OpenGL, and on D3D11's software rasteriser (WARP). The three switch spellings other than D3D11's are from memory of Chromium's command line and are NOT checked on the rig
// (13.1): a rung that does not launch, or lands on software, is a reading ("not reached"), and its flags are not changed after the read.
//
// Imports render/spriteStackScale.mjs (not edited) for the old rungs. No three, no GL, no DOM.
"use strict";
import { SCALE_N } from "./spriteStackScale.mjs";

export const LADDER_N = Object.freeze([50000, 100000, 200000]);
export const ALL_N = Object.freeze([...SCALE_N, ...LADDER_N]);
export const REPEATS = 9;
export const BLOCK_FRAMES = 20;
export const WARMUP_FRAMES = 2;
export const SLICES = 18;
/** The backends, by the value of Chromium's --use-angle. `scored` marks the rung whose reads are scored (the D3D11 rung, as in Rounds C to J). */
export const BACKENDS = Object.freeze([
    Object.freeze({ name: "ANGLE on D3D11", angle: "d3d11", scored: true }),
    Object.freeze({ name: "ANGLE on Vulkan", angle: "vulkan", scored: false }),
    Object.freeze({ name: "ANGLE on OpenGL", angle: "gl", scored: false }),
    Object.freeze({ name: "ANGLE on D3D11 WARP", angle: "d3d11-warp", scored: false }),
]);
/** Round F's own readings on the GTX 1080 that the extrapolation in 13.9 rests on (ms a frame, Arm F): the slope is (5.955 - 1.130) / 27000 ms a stack. */
export const ROUND_F = Object.freeze({ F3000: 1.13, F30000: 5.955, V30000: 1.21 });
export const extrapolateF = (N) => ROUND_F.F30000 + ((ROUND_F.F30000 - ROUND_F.F3000) / 27000) * (N - 30000);

/** A distinct set of renderer strings from launches [{ renderer, software }]: the non-software ones, in order of first appearance. */
export const hardwareRenderers = (launches) => [...new Set(launches.filter((l) => l && l.renderer && !l.software).map((l) => l.renderer))];

/**
 * KD1 to KD8. read: { hardware: { slices, F: { N: { calls, triangles, stacks, median, min, max } }, V: {...} }, launches: [{ name, renderer, software, scored, F30000 }] (every rung probed that
 * reached WebGL2), d3d11F30000 }. A missing piece is NOT READ (held null).
 */
export function ladderRows(read) {
    const rows = [], row = (id, hard, held, text, detail) => rows.push({ id, hard, held, text, detail });
    const H = read.hardware, at = (arm, N) => (H && H[arm] && H[arm][N]) || null, ms = (r) => (r ? r.median.toFixed(3) + " ms" : "not read");
    const cells = H ? ["F", "V"].flatMap((arm) => LADDER_N.map((N) => at(arm, N))) : [];
    row("KD1", true, H && cells.every(Boolean) ? H.slices === SLICES && cells.every((c) => c.calls === 1 && c.triangles === 2 * c.stacks * SLICES && c.stacks > 0) : null, "hardware: at N = 50000, 100000 and 200000 in both layouts, one draw call and exactly 2 * N * 18 triangles",
        H ? ["F", "V"].flatMap((arm) => LADDER_N.map((N) => { const c = at(arm, N); return c ? `${arm} ${N}: ${c.calls} call, ${c.triangles} triangles` : `${arm} ${N}: not drawn`; })).join("; ") : "not read");
    const v200 = at("V", 200000), f50 = at("F", 50000), f100 = at("F", 100000), f200 = at("F", 200000);
    row("KD2", false, v200 ? v200.median <= 16.7 : null, "rig, throughput clock: Arm V at N = 200000 takes at most 16.7 ms", ms(v200));
    row("KD3", false, f50 ? f50.median <= 16.7 : null, "rig: Arm F at N = 50000 takes at most 16.7 ms", `${ms(f50)} (Round F's slope gives ${extrapolateF(50000).toFixed(1)} ms)`);
    row("KD4", false, f100 ? f100.median <= 33.3 : null, "rig: Arm F at N = 100000 takes at most 33.3 ms", `${ms(f100)} (the slope gives ${extrapolateF(100000).toFixed(1)} ms)`);
    row("KD5", false, f200 ? f200.median <= 66.7 : null, "rig: Arm F at N = 200000 takes at most 66.7 ms", `${ms(f200)} (the slope gives ${extrapolateF(200000).toFixed(1)} ms)`);
    row("KD6", false, f100 ? 2 * f100.max <= 3 * f100.min : null, "rig: over 9 repeats at Arm F N = 100000 the slowest block is at most 1.5 times the fastest", f100 ? `${f100.max.toFixed(3)} against ${f100.min.toFixed(3)} ms (${(f100.max / f100.min).toFixed(2)} times)` : "not read");
    const hw = hardwareRenderers(read.launches || []);
    row("KD7", false, read.launches ? hw.length >= 2 : null, "at least two distinct non-software renderer strings reach WebGL2 on the rig", read.launches ? `${hw.length}: ${hw.join(" | ") || "none"}` : "not read");
    const ex = (read.launches || []).filter((l) => !l.scored && !l.software && l.F30000 != null), d = read.d3d11F30000;
    row("KD8", false, ex.length && d ? ex.every((l) => 2 * l.F30000 >= d && l.F30000 <= 2 * d) : null, "every extra non-software backend reached takes Arm F N = 30000 within 2 times the D3D11 rung's time",
        ex.length ? ex.map((l) => `${l.name}: ${l.F30000.toFixed(3)} ms against ${d.toFixed(3)}`).join("; ") : "no extra backend was reached");
    return rows;
}

export function ladderWords(rows, read) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    if (by.KD1.held === false) return "A DRAW ABOVE 30,000 STACKS DID NOT COME OUT AS ONE CALL WITH THE REGISTERED TRIANGLES: THE COSTS CANNOT BE READ";
    const f = (N) => { const c = read.hardware && read.hardware.F && read.hardware.F[N]; return c ? c.median.toFixed(1) : "?"; };
    const cost = `ARM F COSTS ${f(50000)}, ${f(100000)} AND ${f(200000)} MS A FRAME AT 50,000, 100,000 AND 200,000 STACKS`;
    const lin = by.KD5.held === null ? "" : by.KD3.held && by.KD4.held && by.KD5.held ? "; ALL THREE COSTS STAY INSIDE THEIR REGISTERED FRAME-TIME BOUNDS" : "; AT LEAST ONE COST IS OUTSIDE ITS REGISTERED FRAME-TIME BOUND";
    const back = by.KD7.held === null ? "" : by.KD7.held ? "; MORE THAN ONE BACKEND REACHED A GPU" : "; ONLY ONE NON-SOFTWARE RENDERER WAS REACHED";
    return cost + lin + back;
}
