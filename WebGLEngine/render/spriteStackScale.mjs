// FILE: render/spriteStackScale.mjs
// VERSION: v1 -- Round F, registered in docs/sprite-stacking.md section 9.1 before this file existed
//
// THE TWO LAYOUTS THE SCALE ROWS DRAW, as pure functions of a count, so the page that draws them and the node gate that checks them run the same text.
//
//   armF(N)  the window is fuller: N stacks inside the window (layoutGrid), so the overdraw grows with N.
//   armV(N)  the world is bigger than the window: the window holds the same 1000 stacks at every N (all N when N < 1000), and the other N - 1000 sit in a grid
//            to the RIGHT of the frame, every one of them wholly outside it, so they cost instance and vertex work and no fill. This is what drawing a big world with
//            no culling costs; nothing here culls.
//
// Positions are texel units of the stack's own frame, as render/spriteStack.mjs's layoutGrid gives them.
"use strict";
import { layoutGrid, discRadius } from "./spriteStack.mjs";   // outsideFrame, which says whether a stack can reach the frame, lives there (the depth range uses it too)

export const SCALE_N = Object.freeze([100, 1000, 3000, 10000, 30000]);
export const WINDOW_STACKS = 1000;

/** N stacks all inside the window (the Round C layout). */
export const armF = (N, stack, view, width, height) => layoutGrid(N, stack, view, width, height);

/** The window's own stacks, then the rest in a grid wholly to the right of the frame. { objects, frame, inWindow }. */
export function armV(N, stack, view, width, height) {
    const win = layoutGrid(Math.min(N, WINDOW_STACKS), stack, view, width, height), objects = win.objects.slice(), M = N - objects.length;
    if (M > 0) {
        const R = discRadius(stack), gap = 2 * R, x0 = width / view.k + R + 4, cols = Math.max(1, Math.ceil(Math.sqrt(M)));
        for (let i = 0; i < M; i++) objects.push({ x: x0 + (i % cols) * gap, z: Math.floor(i / cols) * gap, yaw: 0 });
    }
    return { objects, frame: win.frame, inWindow: win.objects.length };
}
