#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackT-selfcheck.mjs -- Round T, the pure half: which stack wins where two stand inside one another
//
// REGISTERED in docs/sprite-stacking.md section 21 (a839e8093, and the addendum 21.7) before any of this existed. No GPU: the tie finder is held to Round C's own reference raster, the constants to the order they must not
// change, the shader to the text it is built from, the rows to their bounds. The drawing half is tools/ship/spriteStackTRun-selfcheck.mjs.
//
// SABOTAGES: see the end of this header (logged after they were run).
//
// Run: node tools/ship/spriteStackT-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { VIEWS, STACK_VERT, stackFromVoxels, sixOverlapping, frameFor, cpuRaster, depthRange } from "../../render/spriteStack.mjs";
import { demoStack } from "../../render/spriteStackLab.mjs";
import { WALK, walkWorld, walkFrame } from "../../render/spriteStackDepth.mjs";
import * as T from "../../render/spriteStackTie.mjs";
import { TIE_VERT, tieMesh, tiePlan } from "../../render/spriteStackTieThree.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const view = VIEWS.V5, stack = demoStack(THREE, voxelizeObject);

console.log("\n1. The step between two slices, and the constants");
{
    const box = (sub) => stackFromVoxels({ dims: [2, 3, 2], voxels: [[0, 0, 0, 1, 2, 3], [0, 1, 0, 4, 5, 6], [0, 2, 0, 7, 8, 9]] }, { sub });
    ok("the step in height is the smallest gap: 1 for a slice a layer, 0.5 for two, 1 for a stack of one slice", T.heightStep(box(1)) === 1 && T.heightStep(box(2)) === 0.5 && T.heightStep({ slices: [{ y: 4 }] }) === 1);
    ok("a gap in the middle does not count as the step, and slices out of order do not make it negative", T.heightStep({ slices: [{ y: 9 }, { y: 0 }, { y: 7 }, { y: 7 }] }) === 2);
    const st = box(1);
    for (const [id, want] of [["V5", 2], ["V2", 1], ["V3", 1.25], ["V4", 2.5]]) {
        // the same step read off the raster's own closeness, tilt y + lift zp, at one pixel and two heights
        const v = VIEWS[id], c = (y) => v.tilt * y + v.lift * ((7.5 / v.k + v.lift * y) / v.tilt);
        ok(`${id}: a slice up is ${want} nearer along a pixel's ray`, near(T.closenessStep(st, v), want) && near(c(4) - c(3), want));
    }
    const b = T.tieOffsets(30000, 2);
    ok("30,000 constants: the first is 0, all lie in [0, 0.5), a quarter of a slice", b.length === 30000 && b[0] === 0 && b.every((x) => x >= 0 && x < 0.5) && Math.max(...b) > 0.49, `largest ${Math.max(...b).toFixed(6)}`);
    ok("the constants are SHARE x step x frac(i x GOLD)", near(b[1], 0.5 * 0.6180339887) && near(b[2], 0.5 * (2 * 0.6180339887 - 1)) && near(T.tieOffsets(2, 4)[1], 0.6180339887));
    // the stacks that can overlap in Round J's world are at most two rows and two columns away: their constants must be far apart next to a step of the depth buffer
    let least = Infinity; for (const dr of [0, 1, 2]) for (const dc of [-2, -1, 0, 1, 2]) { const d = dr * WALK.zCols + dc; if (d > 0) for (let i = 0; i < 2900; i++) least = Math.min(least, Math.abs(b[i] - b[i + d])); }
    const r = depthRange(stack, view, walkWorld("z").objects, walkFrame(0, "z", view)), quantum = (r.max - r.min) / 2 ** 24;
    ok("neighbours in Round J's world (up to two rows and two columns apart) differ by at least 100 steps of a 24-bit depth buffer, and by more than a 32-bit float can blur at the far end of the world", least > 100 * quantum && least > 8 * 1600 * 2 ** -24, `least ${least.toExponential(2)}, depth step ${quantum.toExponential(2)}`);
    ok("the largest constant stays inside the margin of 1 that the depth range keeps, so nothing is clipped", T.SHARE * T.closenessStep(stack, view) < 1);
}

console.log("\n2. The tie finder against Round C's reference raster");
{
    const objects = sixOverlapping(15), frame = frameFor(stack, view, objects), img = cpuRaster(stack, view, objects, frame), F = T.tieFinder(stack, view, objects);
    let cover = 0, wrong = 0, ties = 0, both = 0;
    for (let y = 0; y < frame.height; y++) for (let x = 0; x < frame.width; x++) {
        const t = F.at(x, y, frame), c = T.rgbAt(img.data, y * frame.width + x);
        if (c !== -1) cover++;
        if ((c === -1) !== (t.hits.length === 0) || (c !== -1 && !t.hits.some((h) => h.rgb === c))) wrong++;
        if (t.tie) ties++; if (t.hits.length > 1) both++;
    }
    ok("six stacks standing inside one another: at every pixel the finder is empty exactly where the raster is, and holds the raster's colour", wrong === 0 && cover > 1000, `${cover} covered, ${wrong} wrong`);
    ok("some of those pixels are ties, and more have two stacks of the same colour, which is not a tie", ties > 0 && both > ties, `${ties} ties, ${both} with two stacks`);
    const far = sixOverlapping(30), ff = frameFor(stack, view, far), G = T.tieFinder(stack, view, far); let ft = 0;
    for (let y = 0; y < ff.height; y++) for (let x = 0; x < ff.width; x++) if (G.at(x, y, ff).hits.length > 1) ft++;
    ok("the same six 30 texels apart have no pixel with two stacks at one height", ft === 0);
    // by hand: two one-texel stacks of one height, a red and a blue, on the same place; and the blue one a slice higher
    const one = stackFromVoxels({ dims: [2, 2, 2], voxels: [[0, 0, 0, 255, 0, 0], [1, 0, 1, 0, 0, 255], [0, 1, 0, 0, 255, 0]] }), H = T.tieFinder(one, view, [{ x: 0, z: 0, yaw: 0 }, { x: 0, z: 0, yaw: 180 }]);
    const at = H.at(0, 0, { ox: 2, oy: 2, width: 4, height: 4 });
    ok("by hand: the pixel over the red texel of one stack and the blue one of its half-turned twin is a tie of both, at height 0", at.tie && at.y === 0 && at.hits.length === 2 && at.hits[0].rgb === 0xff0000 && at.hits[1].rgb === 0x0000ff && at.hits[0].object === 0 && at.hits[1].object === 1, JSON.stringify(at));
    const up = H.at(0, 0, { ox: 2, oy: 4, width: 4, height: 6 });
    ok("by hand: where a higher slice has a texel, only that height counts", up.y === 1 && up.hits.length === 1 && up.hits[0].rgb === 0x00ff00 && !up.tie, JSON.stringify(up));
    ok("the winner is the stack with the largest constant, whatever the order of the list, and there is none for no hits", T.winnerOf(at.hits, [0.1, 0.2]).object === 1 && T.winnerOf(at.hits, [0.3, 0.2]).object === 0 && T.winnerOf([], []) === null);
    // sorting two made-up frames: 4 x 4, moved by one row
    const fr = { ox: 2, oy: 2, width: 4, height: 4 }, A = new Uint8Array(64), B = new Uint8Array(64), put = (d, p, c) => d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], p * 4);
    put(A, 4, 0xff0000); put(B, 0, 0x0000ff); put(B, 15, 0x123456);
    const c = T.classify(H, [0], A, B, fr, 1);
    ok("sorting: a tie pixel that went from red to blue counts as a tie and as a swap", c.n === 1 && c.ties === 1 && c.swaps === 1 && c.first === null, JSON.stringify(c));
    put(A, 4, 0x00ff00);
    const d = T.classify(H, [0], A, B, fr, 1), e = T.classify(H, [3], A, B, fr, 0);
    ok("sorting: from another colour it is a tie and not a swap; a pixel with nothing tied is neither, and is the one named", d.ties === 1 && d.swaps === 0 && e.n === 1 && e.ties === 0 && e.swaps === 0 && !!e.first && e.first.x === 3 && e.first.y === 0, JSON.stringify(e));
    put(A, 4, 0xff0000); put(B, 0, 0x777777);
    ok("sorting: to another colour it is not a swap either", T.classify(H, [0], A, B, fr, 1).swaps === 0);
}

console.log("\n3. The shader and the mesh");
{
    ok("the fixed shader is Round C's with two changes: a constant a stack, added to the closeness", TIE_VERT.replace("\nattribute float aTie;", "").replace(" + aTie;", ";") === STACK_VERT && TIE_VERT !== STACK_VERT && (TIE_VERT.match(/aTie/g) || []).length === 2);
    const objs = walkWorld("z").objects.slice(0, 40), fr = { width: 64, height: 64, ox: 0, oy: 0 }, a = tieMesh(THREE, stack, objs, view, fr, false), b = tieMesh(THREE, stack, objs, view, fr, true), k = stack.slices.length, want = T.tieOffsets(40, T.closenessStep(stack, view));
    ok("without the fix the mesh is Round C's: its shader, no constant", a.material.vertexShader === STACK_VERT && !a.geometry.getAttribute("aTie"));
    const t = b.geometry.getAttribute("aTie"), sl = b.geometry.getAttribute("aSlice");
    let bad = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < k; j++) if (t.array[i * k + j] !== Math.fround(want[i]) || sl.getZ(i * k + j) !== objs[i].x || sl.getW(i * k + j) !== objs[i].z) bad++;
    ok("with it, every slice of a stack carries that stack's constant", b.material.vertexShader === TIE_VERT && t.count === 40 * k && bad === 0 && t.isInstancedBufferAttribute === true, `${bad} wrong of ${40 * k}`);
    const P = tiePlan(stack), Q = tiePlan(stack, 2), W = walkWorld("z").objects;
    ok("the plan is Round J's walk: 3,000 stacks, 120 frames, 15 rows a frame, a range a frame for each policy, wide one range", P.objects.length === 3000 && P.frames === 120 && P.pan === 15 && T.POLICY_IDS.every((p) => P.ranges[p].length === 120) && new Set(P.ranges.wide.map((r) => `${r.min},${r.max}`)).size === 1);
    ok("its first switch is the first frame whose stable range is not the one before it", P.firstSwitch > 0 && (P.ranges.Q[P.firstSwitch].max !== P.ranges.Q[P.firstSwitch - 1].max || P.ranges.Q[P.firstSwitch].min !== P.ranges.Q[P.firstSwitch - 1].min) && P.ranges.Q.slice(0, P.firstSwitch).every((r) => r.min === P.ranges.Q[0].min && r.max === P.ranges.Q[0].max), `frame ${P.firstSwitch}`);
    ok("the wider world has the same stacks and yaws at twice the places", Q.objects.length === 3000 && Q.objects.every((o, i) => o.x === 2 * W[i].x && o.z === 2 * W[i].z && o.yaw === W[i].yaw));
}

console.log("\n4. The registered rows at their bounds");
{
    const pol = (v) => Object.fromEntries(T.POLICY_IDS.map((p) => [p, { ...v }])), off = pol({ unexplained: 1000, ties: 990, swaps: 990 }), on = pol({ unexplained: 0 });
    const full = () => ({ sw: { off: structuredClone(off), on: structuredClone(on), spread: { unexplained: 0, drawn: 24 }, picture: { differ: 50, ties: 50 } }, rig: { off: structuredClone(off), on: structuredClone(on), cost: 1.05 }, looks: { right: 5, asked: 6 } });
    const held = (r) => Object.fromEntries(T.tieRows(r).map((x) => [x.id, x.held]));
    const all = held(full()), ids = Object.keys(all);
    ok("all eleven rows hold at their bounds", ids.length === 11 && ids.every((i) => all[i] === true), JSON.stringify(all));
    const none = held(null);
    ok("with nothing read, every row is NOT READ", ids.every((i) => none[i] === null));
    const miss = (id, f, want = false) => { const r = full(); f(r); const h = held(r); ok(`${id}: ${want === null ? "not read" : "missed"} just past its bound, and no other row moves`, h[id] === want && ids.every((i) => i === id || h[i] === true), ids.filter((i) => h[i] !== true).join(",")); };
    miss("TA1", (r) => { r.sw.off.wide.ties = 989; });
    miss("TA2", (r) => { r.sw.off.wide.swaps = 989; });
    miss("TA3", (r) => { r.sw.spread.unexplained = 1; });
    miss("TA3", (r) => { r.sw.spread.drawn = 0; }, null);
    miss("TB1", (r) => { r.sw.on.wide.unexplained = 1; });
    for (const p of ["exact", "Q", "4Q"]) miss("TB2", (r) => { r.sw.on[p].unexplained = 11; });
    miss("TB2", (r) => { delete r.sw.on["4Q"]; }, null);
    miss("TB2", (r) => { r.sw.off.exact.unexplained = 0; }, null);
    miss("TB3", (r) => { r.sw.picture.ties = 49; });
    miss("TB3", (r) => { r.sw.picture = { differ: 0, ties: 0 }; }, null);
    miss("TC1", (r) => { r.rig.on.Q.unexplained = 11; });
    miss("TC2", (r) => { r.rig.on.wide.unexplained = 1; });
    miss("TC3", (r) => { r.rig.off.wide.ties = 989; });
    miss("TC4", (r) => { r.rig.cost = 1.0501; });
    miss("TC4", (r) => { delete r.rig.cost; }, null);
    miss("TD1", (r) => { r.looks.right = 4; });
    miss("TD1", (r) => { r.looks.asked = 5; }, null);
    { const r = full(); for (const p of T.POLICY_IDS) r.sw.on[p].unexplained = 10; const h = held(r); ok("TB2 holds at one percent exactly", h.TB2 === true && h.TB1 === false); }
    const words = (f) => { const r = full(); f(r); return T.tieWords(r.sw, "HERE"); };
    ok("the sentence: all of it, at least 99 percent, not removed, not only ties, not read", words(() => {}) === "HERE: THE FLOOR IS STACKS TIED IN DEPTH; THE FIX REMOVES ALL OF IT" && / AT LEAST 99 PERCENT/.test(words((r) => { r.sw.on.Q.unexplained = 1; })) && /DOES NOT REMOVE IT/.test(words((r) => { r.sw.on.Q.unexplained = 11; })) && /NOT ONLY STACKS/.test(words((r) => { r.sw.off.wide.ties = 989; })) && T.tieWords(null, "HERE") === "HERE: NOT READ");
    const doc = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8"), reg = [...doc.slice(doc.indexOf("## 21. ROUND T REGISTER")).matchAll(/^\| (T[A-D]\d) \| .* \| (\d+) \|$/gm)].map((m) => m[1] + m[2]);
    ok("the rows are the registered ones, with the registered probabilities", reg.join() === "TA185,TA282,TA378,TB175,TB275,TB385,TC172,TC258,TC375,TC475,TD150" && ids.join() === reg.map((x) => x.slice(0, 3)).join());
}

console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
