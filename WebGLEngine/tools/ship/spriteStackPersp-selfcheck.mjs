#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackPersp-selfcheck.mjs -- Round F, Arm B: a perspective camera, measured on the CPU (no browser, no GL)
//
// SPRITE STACKING UNDER A PINHOLE CAMERA. Registered in docs/sprite-stacking.md section 9.2 (commit 96f0e8b09) before render/spriteStackPersp.mjs existed.
// Round C measured the stack's gaps for the ORTHOGRAPHIC oblique views only (2.48, 3.97 and 5.42 percent of the silhouette missed at lean 0.5, 1 and 2, on
// ONE model). This gate asks the same question of a perspective camera at 75, 60, 45, 30 and 15 degrees above the horizon: the stack's slices (every pixel's ray
// meets each slice plane from the top down, the first opaque texel wins) against the same voxels walked cell by cell, on the same demo model Round C used
// (the real voxeliser's output, 24 x 18 x 17, 3690 voxels). NOTHING IS DRAWN: no GPU perspective path exists and none is claimed.
//
//   PM1  the voxel walk equals an independent brute-force ray march (step 1/64 texel) on at least 99.5 percent of the frame     hard
//   PM2  a hand fixture: a one-voxel stack under a camera straight above it, a plane crossing computed by hand, the projection round trip   hard
//   PG1..PG5  the mean miss fraction at 75, 60, 45, 30, 15 degrees is at most 3, 3, 5, 8, 15 percent                          READINGS (HELD / MISSED)
//   PG6  the five means do not fall as the elevation falls (ties count)                                                         reading
//   PG7  the extra fraction (stack covered, truth empty) is at most 1 percent at every elevation                                reading
//   PG8  two slices per layer miss at most half what one slice misses at 30 degrees                                             reading
//   PG9  a camera 10,000 texels away at 45 degrees (rays nearly parallel) reads a miss fraction within 0.7 points of the orthographic V1 reading   reading
//
// The PM rows and the mechanics rows (the camera, the module's imports) are pass or fail: a miss there is a defect to fix. The PG rows are forecasts about the
// world and print HELD or MISSED against the registered bounds, which are not moved. "Mean over the four yaws (0, 45, 90, 135) with the worst beside it."
//
// SABOTAGES of render/spriteStackPersp.mjs (2026-12-19), each alone on a backup copy and restored md5-identical, the red counts of THIS gate:
//   Q1   forward points the other way in z                                                    -> 5 red
//   Q2   the image's up is +sin elev                                                          -> 5 red
//   Q3   tanHalf is sin(half), not tan                                                        -> 3 red
//   Q4   the ray's vertical offset is added, not subtracted                                   -> 2 red
//   Q5   the stack raster scans the slices bottom-up (the LOWEST opaque texel wins)           -> 0 red WITHOUT section 2b (PM3), 4 red with it. THE FIRST SWEEP FOUND THE HOLE: no row put the
//        nearest-first order of the slices in front of a gate; PM3 (a column scan from far above, an independent construction) was added for it, and Q5 re-run on the gate with PM3 cut out
//        and on the gate with it, which is why the two counts are here.
//   Q6   the stack raster turns the other way (the texel rotation's signs)                    -> 3 red
//   Q7   the voxel walk ignores the yaw                                                       -> 5 red
//   Q8   the voxel walk turns the other way                                                   -> 5 red
//   Q9   the distance has no 1.1 margin                                                       -> 4 red
//   Q10  a given distance does not narrow the field of view                                   -> 2 red
//   Q11  projectPoint drops the half-pixel                                                    -> 2 red
//   Q12  perspPlaneHit lets a plane behind the camera through                                 -> 1 red
//   Q13  perspStackRaster does not skip a ray that does not descend                           -> 0 red   <- an EQUIVALENT mutant, not a hole: for such a ray dy is 0 or positive and every plane is below
//        the camera, so t = (slice.y - o.y) / dy is -Infinity or negative and the next line's t > 0 test skips it anyway
//   Q14  red and blue swapped in the stack raster                                             -> 5 red
//   Q15  the voxel walk steps along the axis with the LARGEST next crossing                   -> 7 red
//   Q16  the module imports node:fs                                                           -> 1 red
//   Q17  the bounding radius is the diagonal over 3                                           -> 4 red
//   Q18  the voxel walk drops every ray that starts outside the box                           -> 10 red
//   Q0 (the control, no change) 0 red.
// THREE THINGS I GOT WRONG WHILE BUILDING, in the order they happened. (1) PM2's coverage row first said both rasters cover the same pixels of a one-voxel footprint seen from above and went red
// (4624 in the stack, 6561 in the truth): my fixture forgot the voxel's top face is a unit nearer the camera than its slice, so it is drawn bigger; the row now carries the hand numbers (68 x 68 and 81 x 81 pixels).
// (2) PM3 did not exist until Q5 went 0 red (above). (3) I read the PG rows (the registered read) on the first complete run, BEFORE (1) was fixed: the first run had the PM2 coverage row red and printed
// every PG number; the PG numbers did not change after the fix. Sections 6 and 7 below are labelled: 6 is registered (PG9), 7 is UNREGISTERED and was looked at after the PG9 reading.
//
// Run: node tools/ship/spriteStackPersp-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { VIEWS, gridOf, stackFromVoxels, frameFor, cpuRaster, voxelRaster, gapReport } from "../../render/spriteStack.mjs";
import { perspCamera, perspRay, perspPlaneHit, projectPoint, perspStackRaster, perspVoxelRaster } from "../../render/spriteStackPersp.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const verdict = (b) => (b ? "HELD  " : "MISSED");
const pct = (x) => (100 * x).toFixed(2);
const t0 = Date.now();

const J = demoVoxels(THREE, voxelizeObject, 24), ST = stackFromVoxels(J), ST2 = stackFromVoxels(J, { sub: 2 }), GR = gridOf(J);
const pixel = (img, x, y) => { const o = (y * img.width + x) * 4; return [...img.data.subarray(o, o + 4)]; };

console.log("\n1. THE CAMERA");
{
    const cam = perspCamera(ST, { elev: 45 });
    ok("the camera orbits the stack's centre (0, DY / 2, 0): its target is that point, the position is `distance` away along (0, sin elev, cos elev), forward points back at the target",
        cam.target.join() === "0,9,0" && Math.abs(Math.hypot(cam.pos[0] - 0, cam.pos[1] - 9, cam.pos[2] - 0) - cam.distance) < 1e-9
        && Math.abs(cam.pos[1] - 9 - cam.distance * Math.sin(Math.PI / 4)) < 1e-9 && Math.abs(cam.pos[2] - cam.distance * Math.cos(Math.PI / 4)) < 1e-9
        && Math.abs(Math.hypot(...cam.fwd) - 1) < 1e-12 && Math.abs(cam.fwd[1] + Math.sin(Math.PI / 4)) < 1e-12, `distance ${cam.distance.toFixed(2)}, position ${cam.pos.map((v) => v.toFixed(2))}`);
    const R = Math.hypot(24, 18, 18) / 2;
    ok("the bounding sphere (radius half the diagonal of foot x height) fills the frame by 1.1: R / sin(half the field of view) * 1.1 away at the default 35 degrees, and a given distance narrows the field of view to match",
        Math.abs(cam.distance - (R * 1.1) / Math.sin((35 * Math.PI) / 360)) < 1e-9 && Math.abs(Math.sin(Math.atan(cam.tanHalf)) * cam.distance - R * 1.1) < 1e-9
        && Math.abs(Math.sin(Math.atan(perspCamera(ST, { elev: 45, distance: 10000 }).tanHalf)) * 10000 - R * 1.1) < 1e-9, `R ${R.toFixed(3)}`);
    const c = projectPoint(cam, cam.target);
    ok("the target projects to the middle of the frame (pixel centres at +0.5, so 127.5 of 256) at the camera's own depth",
        Math.abs(c.px - 127.5) < 1e-9 && Math.abs(c.py - 127.5) < 1e-9 && Math.abs(c.depth - cam.distance) < 1e-9, `${c.px}, ${c.py}, depth ${c.depth.toFixed(3)}`);
    let worst = 0;
    for (const [px, py, y] of [[100, 40, 5], [200, 220, 12], [3, 250, 0], [128, 128, 9]]) {
        const h = perspPlaneHit(cam, px, py, y), back = projectPoint(cam, [h.x, h.y, h.z]);
        worst = Math.max(worst, Math.abs(back.px - px), Math.abs(back.py - py));
    }
    ok("a pixel's ray meets a plane and the hit projects back to the same pixel (four pixels, four heights): the ray and the projection are inverses", worst < 1e-6, `worst ${worst.toExponential(2)} pixels`);
    let msg = "";
    try { perspCamera(ST, { elev: 0 }); } catch (e) { msg += String(e.message); }
    try { perspCamera(ST, { elev: 91 }); } catch (e) { msg += "|" + String(e.message); }
    ok("an elevation of 0 or above 90 degrees is refused by name (a camera on the horizon sees every plane edge-on)", /elev must be above 0 and at most 90/.test(msg) && msg.split("|").length === 2, msg.slice(0, 90));
    ok("a ray that does not descend meets no plane: perspPlaneHit is null for a ray pointing at or above the horizon, and a plane above the camera is not hit",
        perspPlaneHit(perspCamera(ST, { elev: 15 }), 128, 0, 0) === null && perspPlaneHit(cam, 128, 128, cam.pos[1] + 5) === null,
        `top-row ray at 15 degrees: dy ${perspRay(perspCamera(ST, { elev: 15 }), 128, 0).d[1].toFixed(4)}`);
}

console.log("\n2. PM2: A HAND FIXTURE (one voxel, a camera straight above)");
{
    const ONE = { dims: [2, 1, 2], voxelSize: 1, origin: [0, 0, 0], voxels: [[1, 0, 1, 200, 10, 20, 0]] };
    const s1 = stackFromVoxels(ONE), g1 = gridOf(ONE), cam = perspCamera(s1, { elev: 90 });
    // by hand: R = hypot(2, 1, 2) / 2 = 1.5; distance = 1.5 * 1.1 / sin(17.5 degrees); the camera is at height 0.5 + distance, looking straight down,
    // so a pixel's ray meets y = 0 at t = distance + 0.5 and x = t * u * tan(17.5 degrees), u = (px + 0.5) / 128 - 1
    const dist = (1.5 * 1.1) / Math.sin((17.5 * Math.PI) / 180), tan = Math.tan((17.5 * Math.PI) / 180);
    const hand = (px) => (dist + 0.5) * ((px + 0.5) / 128 - 1) * tan;
    ok("at elev 90 the camera is straight above the centre, forward is straight down and the image's up is -z (+z runs down the image)",
        cam.pos[0] === 0 && Math.abs(cam.pos[1] - (0.5 + dist)) < 1e-9 && Math.abs(cam.pos[2]) < 1e-12 && cam.fwd.join() === "0,-1,0" && cam.up.join() === "0,0,-1" && cam.right.join() === "1,0,0",
        `position ${cam.pos.map((v) => v.toFixed(4))}`);
    const h = perspPlaneHit(cam, 192, 128, 0);
    ok("the plane crossing agrees with the hand computation: pixel (192, 128) meets y = 0 at x = (distance + 0.5) * u * tan(17.5 deg), z = (distance + 0.5) * v * tan(17.5 deg)",
        Math.abs(h.x - hand(192)) < 1e-9 && Math.abs(h.x - 0.9512) < 5e-4 && Math.abs(h.z - (dist + 0.5) * ((128.5 / 128) - 1) * tan) < 1e-9, `x ${h.x.toFixed(4)} by code, ${hand(192).toFixed(4)} by hand; z ${h.z.toFixed(4)}`);
    const sImg = perspStackRaster(s1, cam, 0), tImg = perspVoxelRaster(g1, cam, 0);
    ok("pixel (192, 128) lands on the voxel's texel in BOTH rasters and carries its colour (200, 10, 20); pixel (64, 128) (x = -0.94, texel 0) is empty in both",
        pixel(sImg, 192, 128).join() === "200,10,20,255" && pixel(tImg, 192, 128).join() === "200,10,20,255" && pixel(sImg, 64, 128)[3] === 0 && pixel(tImg, 64, 128)[3] === 0,
        `stack ${pixel(sImg, 192, 128)}, truth ${pixel(tImg, 192, 128)}`);
    let sc = 0, tc = 0, both = 0;
    for (let i = 3; i < sImg.data.length; i += 4) { const a = sImg.data[i] > 0, b = tImg.data[i] > 0; if (a) sc++; if (b) tc++; if (a && b) both++; }
    // THE FIRST VERSION OF THIS ROW SAID "BOTH RASTERS COVER THE SAME PIXELS" AND WENT RED (4624 in the stack, 6561 in the truth): my fixture forgot that the voxel's top
    // face is at y = 1 and the slice is at y = 0, one unit FARTHER from a camera 5.5 away, so the top face is drawn larger than the slice is. That is the geometry and not a defect: the
    // row now says what the hand computation says, 128 / (t * tan 17.5 deg) pixels a texel at t = distance + 0.5 for the slice and distance - 0.5 for the top face.
    const side0 = 128 / ((dist + 0.5) * tan), side1 = 128 / ((dist - 0.5) * tan), n0 = Math.ceil(side0 - 0.5), n1 = Math.ceil(side1 - 0.5);
    ok("looking straight down at a one-voxel footprint the stack covers the slice's texel (the hand number: 67.8 pixels a texel at y = 0, 68 x 68) and the truth covers the voxel's top face one unit nearer (81.4 pixels a texel, 81 x 81), and every pixel the stack covers the truth covers too",
        sc === n0 * n0 && tc === n1 * n1 && both === sc && n0 === 68 && n1 === 81, `${sc} covered in the stack (hand ${n0 * n0}), ${tc} in the truth (hand ${n1 * n1}), ${both} in both; ${side0.toFixed(1)} and ${side1.toFixed(1)} pixels a texel`);
}

console.log("\n2b. PM3: LOOKING STRAIGHT DOWN FROM FAR AWAY, EACH PIXEL IS THE TOP OF ITS COLUMN (added with the sabotage sweep; the header says why)");
{
    // A camera 100,000 texels straight above sees every pixel's ray vertical, so the nearest solid cell of a pixel is the HIGHEST solid voxel of its (x, z) column, whatever the yaw.
    // That is an independent construction of the expected picture (a column scan, no ray walk, no slice planes) for BOTH rasters.
    const cam = perspCamera(ST, { elev: 90, distance: 100000 }), [DX, DY, DZ] = GR.dims, [FX, FZ] = GR.foot;
    for (const yaw of [0, 45, 90, 200]) {
        const a = (yaw * Math.PI) / 180, c = yaw % 90 === 0 ? Math.round(Math.cos(a)) : Math.cos(a), s = yaw % 90 === 0 ? Math.round(Math.sin(a)) : Math.sin(a);
        const sImg = perspStackRaster(ST, cam, yaw), tImg = perspVoxelRaster(GR, cam, yaw);
        let sOk = 0, tOk = 0, n = 0;
        for (let py = 0; py < cam.height; py++) for (let px = 0; px < cam.width; px++) {
            const h = perspPlaneHit(cam, px, py, 0), gx = Math.floor(FX / 2 + c * h.x + s * h.z), gz = Math.floor(FZ / 2 - s * h.x + c * h.z);
            let want = null;
            if (gx >= 0 && gz >= 0 && gx < DX && gz < DZ) for (let cy = DY - 1; cy >= 0; cy--) { const id = (gx * DY + cy) * DZ + gz; if (GR.solid[id]) { want = GR.rgb[id]; break; } }
            const col = (p) => (p[3] ? (p[0] << 16) | (p[1] << 8) | p[2] : null);
            n++; if (col(pixel(sImg, px, py)) === want) sOk++; if (col(pixel(tImg, px, py)) === want) tOk++;
        }
        ok(`PM3: at yaw ${yaw}, straight down from 100,000 texels, ${n} pixels: the stack raster and the voxel walk each equal the column scan's top voxel on at least 99.9 percent`, sOk / n >= 0.999 && tOk / n >= 0.999, `stack ${sOk}, walk ${tOk} of ${n}`);
    }
}

console.log("\n3. PM1: THE VOXEL WALK AGAINST AN INDEPENDENT BRUTE-FORCE MARCH");
{
    const march = (cam, yawDeg, stride) => {                        // an independent construction: sample the cell every 1/64 texel along the unit ray
        const a = (yawDeg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), [DX, DY, DZ] = GR.dims, [FX, FZ] = GR.foot;
        const out = [];
        for (let py = 0; py < cam.height; py += stride) for (let px = 0; px < cam.width; px += stride) {
            const { o, d } = perspRay(cam, px, py), len = Math.hypot(...d);
            let col = null;
            for (let t = cam.distance - cam.radius * 1.2; t < cam.distance + cam.radius * 1.2 && col === null; t += 1 / 64) {
                const x = o[0] + (t * d[0]) / len, y = o[1] + (t * d[1]) / len, z = o[2] + (t * d[2]) / len;
                const gx = Math.floor(FX / 2 + c * x + s * z), gz = Math.floor(FZ / 2 - s * x + c * z), gy = Math.floor(y);
                if (gx < 0 || gz < 0 || gy < 0 || gx >= DX || gz >= DZ || gy >= DY) continue;
                const id = (gx * DY + gy) * DZ + gz;
                if (GR.solid[id]) col = GR.rgb[id];
            }
            out.push([px, py, col]);
        }
        return out;
    };
    for (const yaw of [0, 45]) {
        const cam = perspCamera(ST, { elev: 45 }), walk = perspVoxelRaster(GR, cam, yaw), ref = march(cam, yaw, 2);
        let agree = 0;
        for (const [px, py, col] of ref) {
            const p = pixel(walk, px, py), c2 = p[3] ? (p[0] << 16) | (p[1] << 8) | p[2] : null;
            if (c2 === col) agree++;
        }
        ok(`PM1: at 45 degrees, yaw ${yaw}, the voxel walk equals the brute-force march on at least 99.5 percent of ${ref.length} sampled pixels (every second pixel each way)`, agree / ref.length >= 0.995, `${agree} of ${ref.length} (${pct(agree / ref.length)} percent)`);
    }
}

console.log("\n4. THE MODULE: PURE, DETERMINISTIC, AND THE STACK'S OWN LOOKUP");
{
    const src = fs.readFileSync(path.join(ENG, "render", "spriteStackPersp.mjs"), "utf8");
    const imports = [...src.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1]);
    ok("render/spriteStackPersp.mjs imports only ./spriteStack.mjs: no three, no GL, no DOM, no fs, so it runs in node and in a page", imports.length === 1 && imports[0] === "./spriteStack.mjs" && !/\b(document|window|WebGL|require)\b/.test(src.replace(/\/\/.*$/gm, "")), imports.join());
    const cam = perspCamera(ST, { elev: 60 }), a = perspStackRaster(ST, cam, 45), b = perspStackRaster(ST, cam, 45), v1 = perspVoxelRaster(GR, cam, 45), v2 = perspVoxelRaster(GR, cam, 45);
    ok("the same camera, stack and yaw give the same bytes twice, in both rasters (nothing random, nothing read from the clock)", a.data.every((x, i) => x === b.data[i]) && v1.data.every((x, i) => x === v2.data[i]));
    const yaw0 = perspStackRaster(ST, cam, 0), yaw90 = perspStackRaster(ST, cam, 90);
    let diff = 0; for (let i = 3; i < yaw0.data.length; i += 4) if (yaw0.data[i] !== yaw90.data[i]) diff++;
    ok("a quarter turn changes the picture (the stack turns about its centre), and the yaw-0 picture is not blank", diff > 500 && yaw0.data.some((x, i) => i % 4 === 3 && x > 0), `${diff} pixels differ between yaw 0 and yaw 90`);
}

console.log("\n5. PG1 TO PG8: THE GAPS (READINGS, bounds as registered)");
const ELEVS = [75, 60, 45, 30, 15], YAWS = [0, 45, 90, 135];
const rows = {};
{
    for (const sub of [1, 2]) for (const e of ELEVS) {
        if (sub === 2 && e !== 30) continue;
        const cam = perspCamera(ST, { elev: e }), per = [];
        for (const yaw of YAWS) {
            const g = gapReport(perspStackRaster(sub === 1 ? ST : ST2, cam, yaw), perspVoxelRaster(GR, cam, yaw));
            per.push({ yaw, covered: g.covered, miss: g.miss, extra: g.extra, missF: g.missFraction, extraF: g.covered ? g.extra / g.covered : 0 });
        }
        rows[`${sub}:${e}`] = { per, mean: per.reduce((s, p) => s + p.missF, 0) / per.length, worst: Math.max(...per.map((p) => p.missF)), extraMean: per.reduce((s, p) => s + p.extraF, 0) / per.length, extraWorst: Math.max(...per.map((p) => p.extraF)) };
    }
    for (const e of ELEVS) { const r = rows[`1:${e}`]; say(`${String(e).padStart(2)} degrees, one slice a layer: miss ${pct(r.mean)} percent mean, ${pct(r.worst)} worst (${r.per.map((p) => `${p.yaw}:${p.miss}/${p.covered}`).join(" ")}); extra ${pct(r.extraMean)} mean, ${pct(r.extraWorst)} worst`); }
    const r2 = rows["2:30"]; say(` 30 degrees, TWO slices a layer: miss ${pct(r2.mean)} percent mean, ${pct(r2.worst)} worst (${r2.per.map((p) => `${p.yaw}:${p.miss}/${p.covered}`).join(" ")}); extra ${pct(r2.extraMean)} mean`);
    ok("every reading is a finite fraction of a real silhouette (at least 3000 covered pixels at every elevation and yaw)", Object.values(rows).every((r) => r.per.every((p) => Number.isFinite(p.missF) && Number.isFinite(p.extraF) && p.covered >= 3000)),
        `covered ${Math.min(...Object.values(rows).flatMap((r) => r.per.map((p) => p.covered)))} to ${Math.max(...Object.values(rows).flatMap((r) => r.per.map((p) => p.covered)))}`);
    const m = (e) => rows[`1:${e}`].mean;
    say(`PG1 ${verdict(m(75) <= 0.03)}: mean miss at 75 degrees at most 3 percent -- ${pct(m(75))}`);
    say(`PG2 ${verdict(m(60) <= 0.03)}: at 60 degrees at most 3 percent -- ${pct(m(60))}`);
    say(`PG3 ${verdict(m(45) <= 0.05)}: at 45 degrees at most 5 percent -- ${pct(m(45))}`);
    say(`PG4 ${verdict(m(30) <= 0.08)}: at 30 degrees at most 8 percent -- ${pct(m(30))}`);
    say(`PG5 ${verdict(m(15) <= 0.15)}: at 15 degrees at most 15 percent -- ${pct(m(15))}`);
    const mono = m(75) <= m(60) && m(60) <= m(45) && m(45) <= m(30) && m(30) <= m(15);
    say(`PG6 ${verdict(mono)}: the five means do not fall as the elevation falls -- ${ELEVS.map((e) => pct(m(e))).join(", ")}`);
    const ex = Math.max(...ELEVS.map((e) => rows[`1:${e}`].extraWorst));
    say(`PG7 ${verdict(ex <= 0.01)}: the extra fraction is at most 1 percent at every elevation and yaw -- worst ${pct(ex)}`);
    say(`PG8 ${verdict(r2.mean <= m(30) / 2)}: two slices a layer miss at most half of one at 30 degrees -- ${pct(r2.mean)} against ${pct(m(30))} (half is ${pct(m(30) / 2)})`);
}

console.log("\n6. PG9: THE FAR CAMERA REDUCES TO THE ORTHOGRAPHIC READING");
{
    const frame = frameFor(ST, VIEWS.V1, [{ x: 0, z: 0, yaw: 0 }]);
    const orth = gapReport(cpuRaster(ST, VIEWS.V1, [{ x: 0, z: 0, yaw: 0 }], frame), voxelRaster(GR, VIEWS.V1, 0, frame));
    ok("the orthographic V1 reading Round C registered (G2) is still 216 of 5445 covered pixels, 3.97 percent: the number the far camera is compared with", orth.miss === 216 && orth.covered === 5445 && Math.abs(100 * orth.missFraction - 3.97) < 0.005, `${orth.miss} of ${orth.covered}`);
    const far = perspCamera(ST, { elev: 45, distance: 10000 }), g = gapReport(perspStackRaster(ST, far, 0), perspVoxelRaster(GR, far, 0));
    const diff = Math.abs(100 * g.missFraction - 100 * orth.missFraction);
    say(`PG9 ${verdict(diff <= 0.7)}: at 10,000 texels and 45 degrees the miss is ${pct(g.missFraction)} percent (${g.miss} of ${g.covered}), the orthographic V1 reading ${pct(orth.missFraction)} percent: ${diff.toFixed(2)} points apart (bound 0.7)`);
    ok("the far camera's silhouette is about the size of the near one's (its field of view narrowed to match): 3000 or more covered pixels", g.covered >= 3000, `${g.covered}`);
}

console.log("\n7. UNREGISTERED (looked at after the PG9 reading, labelled so): why is the perspective gap larger than the far camera's at the same centre elevation?");
{
    // The default camera's rays span about 27.5 to 62.5 degrees of depression at its 45 degree centre; the far camera's are all 45. If the miss grows faster as the elevation
    // falls (convex), the mean over a spread is larger than the value at the mean. Measured with the far camera at each elevation, yaw 0 and 45.
    const miss = (e, yaw) => { const cam = perspCamera(ST, { elev: e, distance: 10000 }), g = gapReport(perspStackRaster(ST, cam, yaw), perspVoxelRaster(GR, cam, yaw)); return g.missFraction; };
    const m = (e) => (miss(e, 0) + miss(e, 45)) / 2;
    const lo = m(27.5), mid = m(45), hi = m(62.5), near = (rows["1:45"].per[0].missF + rows["1:45"].per[1].missF) / 2;
    say(`far camera, mean of yaw 0 and 45: ${pct(lo)} percent at 27.5 degrees, ${pct(mid)} at 45, ${pct(hi)} at 62.5; the mean of 27.5 and 62.5 is ${pct((lo + hi) / 2)}; the default (35 degree) camera at 45 reads ${pct(near)} on the same two yaws`);
    ok("this probe's numbers are finite fractions (the line above is a description, not a claim about the cause)", [lo, mid, hi, near].every(Number.isFinite));
    // A SECOND GUESS, same label: the convexity above explains about 0.2 of the 1.3 points. The other thing a perspective camera adds is the PM2 fixture's: the slice of layer j is at y = j,
    // the voxel's TOP face at y = j + 1, one unit nearer, so the stack is drawn a little smaller than the truth (about 1 / 64 of the model's size at this distance) and its silhouette
    // falls inside the true one. Round C found the plane convention made no difference in the orthographic view; here the planes can be moved up inside the layer (phase 0, 0.5, 1).
    const at = (phase) => { const sp = stackFromVoxels(J, { phase }), cam = perspCamera(sp, { elev: 45 }); return [0, 45].reduce((s, y) => s + gapReport(perspStackRaster(sp, cam, y), perspVoxelRaster(GR, cam, y)).missFraction, 0) / 2; };
    const ph = [0, 0.5, 1].map(at);
    say(`the 35 degree camera at 45 degrees, mean of yaw 0 and 45, planes at phase 0 / 0.5 / 1 inside the layer: ${ph.map(pct).join(" / ")} percent missed`);
    ok("the phase probe's numbers are finite fractions, and phase 0 is the registered convention's reading again (6.00 percent, the line above)", ph.every(Number.isFinite) && Math.abs(ph[0] - near) < 1e-12);
    // and the same at the five registered elevations with the planes at the layer's TOP face (phase 1), mean over the four yaws, against the registered convention's means (section 5)
    const sp1 = stackFromVoxels(J, { phase: 1 });
    const top = ELEVS.map((e) => { const cam = perspCamera(sp1, { elev: e }); return YAWS.reduce((s, y) => s + gapReport(perspStackRaster(sp1, cam, y), perspVoxelRaster(GR, cam, y)).missFraction, 0) / YAWS.length; });
    say(`planes at the layer's top face (phase 1), mean over the four yaws, at ${ELEVS.join(", ")} degrees: ${top.map(pct).join(", ")} percent (phase 0, section 5: ${ELEVS.map((e) => pct(rows[`1:${e}`].mean)).join(", ")})`);
    ok("the phase 1 means are finite fractions", top.every(Number.isFinite));
}

const secs = (Date.now() - t0) / 1000;
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
