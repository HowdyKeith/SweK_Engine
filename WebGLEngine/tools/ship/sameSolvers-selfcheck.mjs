#!/usr/bin/env node
// WebGLEngine/tools/ship/sameSolvers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// NINE SOLVERS WERE MADE QUICKER (2027-01-01) AND MAY NOT HAVE CHANGED BY ONE BIT. Most of the roundhouse's hours are the same few steps run again and again, and its records are the numbers those steps gave.
//   1  THE LATTICE      simulation/lbm/lbm2d.js and lbm3d.js, and thermal2d.js and thermal3d.js with a temperature, step in WebAssembly (lbmStep.cpp); their own JavaScript step, opts.plain, is the reference
//   2  THE PARTICLES    physics/sph/sph.js finds its pairs once a step, in flat arrays; the reference is the walk written out below, as it stood
//   3  THE 3D WATER     fluid/flip3d.mjs asks a cell's neighbors once a projection; the reference is its solve and its sampling written out below, as they stood
//   4  THE 2D WATER     fluid/flip2d.mjs, the same way
//   5  THE MULTIGRID    fluid/multigrid3d.mjs works out its weights once a solve and walks only the places of the stencil that are used
//   6  MELT AND FREEZE  physics/thermal/phaseOps.mjs steps in two arrays and makes none
//   7  THE COLLISIONS   physics/xpbd/selfCollide.js looks its cells up by number and not by word
//   8  THE LENS         tools/roundhouse/lensBind.mjs stops halving when nothing can change, and takes its directions once
//   9  THE APERTURE     physics/optics/diffraction.js says where its points are once and not for every direction
// "The same" is Object.is on every number: 0 is not -0. A run that blows up has to blow up the same way; only which not-a-number it is may differ.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { makeLBM, E as E2, W as W2, OPP, SPEC } from "../../simulation/lbm/lbm2d.js";
import { makeLBM3D, E3 } from "../../simulation/lbm/lbm3d.js";
import { makeThermal } from "../../simulation/lbm/thermal2d.js";
import { makeThermal3D } from "../../simulation/lbm/thermal3d.js";
import { lattice, SOURCE_SHA } from "../../simulation/lbm/lbmStep.mjs";
import { createSphWorld, pressureOf } from "../../physics/sph/sph.js";
import { SpatialGrid } from "../../physics/sph/spatialGrid.js";
import { poly6, spikyGrad, viscLaplacian } from "../../physics/sph/kernels.js";
import { Flip3D, FLUID, SOLID } from "../../fluid/flip3d.mjs";
import { Flip2D } from "../../fluid/flip2d.mjs";
import { PoissonMG3D, AIR } from "../../fluid/multigrid3d.mjs";
import { meltEnthalpy, twoPhase, alpha } from "../../physics/thermal/phaseOps.mjs";
import { findCollisionPairs } from "../../physics/xpbd/selfCollide.js";
import { magnificationMap } from "../roundhouse/lensBind.mjs";
import { strictSin, strictCos } from "../strictTrig.mjs";
import { circularNumeric } from "../../physics/optics/diffraction.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now();
let fails = 0;
const ok = (name, cond, detail) => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
const dice = (s) => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const same = (a, b) => { for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false; return a.length === b.length; };
const sane = (a) => { for (const v of a) if (!Number.isFinite(v)) return false; return true; };
/** Run `trials` of them; each answers "" or what went wrong, and the first few are kept. */
const many = (trials, one) => { const wrong = []; for (let t = 0; t < trials && wrong.length < 3; t++) { const w = one(t); if (w) wrong.push(`#${t} ${w}`); } return wrong; };

console.log("sameSolvers-selfcheck -- the quick solvers give the plain ones' numbers, to the bit");
head("1. THE LATTICE");
{
    ok("the WebAssembly on file was built from the lbmStep.cpp on file", createHash("sha256").update(fs.readFileSync(path.join(ENG, "simulation/lbm/lbmStep.cpp"), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 16) === SOURCE_SHA, `${SOURCE_SHA} (node tools/build-lbmstep.mjs)`);
    ok("!! it runs here: without this every row below would compare the JavaScript with itself", !!lattice(2, 9, 4, 54) && !!lattice(3, 19, 4, 54 * 19), "node has had WebAssembly's two-wide numbers since 16");
    const r = dice(1); let blown = 0, deep = 0, noughts = 0;
    const two = many(500, (t) => {
        const nx = 1 + (r() * 13 | 0), ny = 1 + (r() * 11 | 0), salt = r() * 1e6, walls = r() * 0.4, amp = [0.02, 0.3, 3, 0][r() * 4 | 0], force = r() < 0.5 ? undefined : [r() * 1e-3, r() < 0.5 ? 0 : -1e-4], tau = [0.51, 0.6, 1, 0.2, 0.8][r() * 5 | 0];
        const at = (x, y, z) => { const v = Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + salt) * 43758.5; return v - Math.floor(v); };
        const mk = (plain) => { const o = { plain, nx, ny, tau, force, slip: t % 3 === 0, periodicY: t % 5 < 2, channel: t % 4 === 0 ? undefined : false, solidAt: (x, y) => at(x, y, 1) < walls,
            init: (x, y) => ({ rho: amp === 0 && at(x, y, 2) < 0.3 ? 0 : 1 + amp * (at(x, y, 3) - 0.5), ux: amp * (at(x, y, 4) - 0.5), uy: -amp * at(x, y, 5) }) }, seen = [], w = makeLBM(o);
            if (t % 7 === 0) o.inflow = 0.05; else if (t % 7 === 1) o.inflow = (y) => { seen.push(w.ux[y * nx], w.rho[y * nx]); return 0.01 * y; };   // an inflow may look at the lattice in the middle of a step
            w.seen = seen; if (t % 6 === 0) { for (let i = 0; i < w.f.length; i += 5) w.f[i] = -0; noughts++; } if (t % 23 === 0) w.f[(t * 7) % w.f.length] = Infinity; return w; };
        const a = mk(true), b = mk(false);
        for (let s = 0; s < 50; s++) { a.step(); b.step(); if (s === 20 && nx * ny > 3) { a.solid[1] ^= 1; b.solid[1] ^= 1; } for (const k of ["f", "rho", "ux", "uy", "seen"]) if (!same(a[k], b[k])) return `${nx} x ${ny}, step ${s}: ${k}`; }
        if (!sane(a.rho)) blown++; else deep++; return ""; });
    ok("!! 500 lattices of two dimensions, every size from 1 x 1, with walls, slip, force, inflow and populations of -0", !two.length, two.join("; ") || `${deep} ran their 50 steps in numbers, ${blown} blew up the same way, ${noughts} began with -0 in them`);
    ok("   ...and both kinds were there", blown > 20 && deep > 200 && noughts > 50, `${blown} and ${deep}`);
    // Where the force is nought the C++ leaves its term out, if it can prove the term changes nothing. These are the numbers at which it would: a population of -0 beside ones too small to divide, and sums or products past the largest number.
    const tiny = [-0, -0, -5e-324, 5e-324, -1e-322, 0], huge = [1.5e308, -1.5e308, 9e307, 3e307, -3e307, 1, 0];
    const edges = many(1200, (t) => { const nx = 2 + (r() * 4 | 0), ny = 2 + (r() * 3 | 0), from = [tiny, huge, [1e299, 3e298, 1, 0]][t % 3], tau = [3, 7, 0.8, 0.1, 1e-12, 50][r() * 6 | 0], drawn = Array.from({ length: nx * ny * 9 }, () => from[r() * from.length | 0]);
        const [a, b] = [true, false].map((plain) => { const w = makeLBM({ plain, nx, ny, tau, channel: false, periodicY: true }); w.f.set(drawn); return w; }); for (let s = 0; s < 3; s++) { a.step(); b.step(); if (!same(a.f, b.f)) return `tau ${tau}, step ${s}, ${["tiny", "huge", "large"][t % 3]}`; } return ""; });
    ok("!! 1200 lattices with no force and the smallest and the largest numbers there are", !edges.length, edges.join("; "));
    const three = many(160, (t) => {
        const nx = 1 + (r() * 8 | 0), ny = 1 + (r() * 7 | 0), nz = 1 + (r() * 6 | 0), salt = r() * 1e6, walls = r() * 0.4, tau = [0.51, 0.6, 1, 0.2, 0.8][r() * 5 | 0], force = t % 3 === 0 ? undefined : [r() * 1e-3, 0, t % 2 ? -2e-4 : 0];
        const at = (x, y, z) => { const v = Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + salt) * 43758.5; return v - Math.floor(v); }, push = t % 4 === 0 ? [1e-2, -2e-2, 1e-2] : force;
        const mk = (plain) => makeLBM3D({ plain, nx, ny, nz, tau, force: push && push.slice(), solidAt: (x, y, z) => at(x, y, z) < walls }), a = mk(true), b = mk(false);
        for (let s = 0; s < 40; s++) { a.step(); b.step(); if (s === 15 && a.solid.length > 3) { a.solid[2] ^= 1; b.solid[2] ^= 1; } for (const k of ["rho", "ux", "uy", "uz"]) if (!same(a[k], b[k])) return `${nx} x ${ny} x ${nz}, step ${s}: ${k}`; }
        return ""; });
    ok("!! 160 lattices of three dimensions, every size from 1 x 1 x 1", !three.length, three.join("; "));
    // with a temperature: walls that hold one and walls that let none through, walls painted in the middle, a fluid that starts with cells of -0 warmth, and lifts hard enough to blow it up
    const warmth = { finite: 0, blown: 0, up: 0, held: 0 }, warm = many(420, (t) => {
        const D3 = t % 3 === 0, nx = 1 + (r() * (D3 ? 7 : 12) | 0), ny = 1 + (r() * (D3 ? 6 : 10) | 0), nz = 1 + (r() * 6 | 0), salt = r() * 1e6, tau = [0.51, 0.7, 1, 0.3, 0.8][r() * 5 | 0], tauG = [0.51, 0.9, 1, 0.3, 0.75][r() * 5 | 0], lift = [0, 1e-3, -2e-2, 3, 1e160][r() * 5 | 0], amp = [0.02, 0.4, 0][r() * 3 | 0];
        const at = (x, y, z) => { const v = Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + salt) * 43758.5; return v - Math.floor(v); }, go = { slip: t % 4 === 1, adiabatic: t % 5 < 2, periodicY: t % 7 < 3, periodicZ: t % 7 < 3, walls: t % 2 === 0 }, hot = r(), cold = -r();
        const mk = (plain) => { const o = { plain, nx, ny, nz, tau, tauG, gravity: lift, beta: 0.7, Thot: hot, Tcold: cold, ...go, init: (x, y, z = 0) => ({ T: t % 11 === 0 ? -0 : amp * (at(x, y, z + 5) - 0.5), ux: amp * (at(x, y, z + 6) - 0.5), uy: amp * 0.3, uz: -amp * 0.2 }) }, w = (D3 ? makeThermal3D : makeThermal)(o); w.o = o;
            for (let k = 0; k < w.solid.length; k++) if (at(k, 1, 9) < 0.15) w.solid[k] = 1; return w; }, a = mk(true), b = mk(false);
        for (let s = 0; s < 40; s++) { for (const w of [a, b]) { if (s === 20) { w.o.adiabatic = !w.o.adiabatic; w.o.slip = !w.o.slip; w.o.periodicY = !w.o.periodicY; w.o.periodicZ = !w.o.periodicZ; if (w.solid.length > 3) w.solid[2] ^= 1; } w.step(); } for (const k of ["T", "rho", "ux", "uy", ...(D3 ? ["uz"] : [])]) if (!same(a[k], b[k])) return `${D3 ? nx + " x " + ny + " x " + nz : nx + " x " + ny}, lift ${lift}, step ${s}: ${k}`; }
        warmth[sane(a.T) && sane(a.rho) ? "finite" : "blown"]++; if (lift) warmth.up++; if (!go.adiabatic) warmth.held++; return ""; });
    ok("!! 420 lattices with a temperature, two in three of them in two dimensions: lifted, held or sealed at the walls, sealed and held the other way round halfway", !warm.length, warm.join("; ") || `${warmth.finite} in numbers to the end, ${warmth.blown} blew up the same way`);
    ok("   ...and every kind was there", warmth.finite > 150 && warmth.blown > 50 && warmth.up > 200 && warmth.held > 150, JSON.stringify(warmth));
    // The directions are written again in the C++. A single population let go in the middle says which way each one walks.
    const walks = (D) => { const Q = D === 2 ? 9 : 19, L = lattice(D, Q, D === 2 ? 25 : 125, 3 * (D === 2 ? 5 : 25) * Q), e = D === 2 ? E2 : E3; L.solid.fill(1); for (let i = 0; i < Q; i++) { L.back[i] = i; L.f[(D === 2 ? 12 : 62) * Q + i] = i + 1; } L.run.step(5, 5, D === 2 ? 1 : 5, 0);
        return e.every((d, i) => L.f[((D === 2 ? 12 : 62) + d[0] + 5 * d[1] + 25 * (d[2] || 0)) * Q + i] === i + 1); };
    ok("the C++'s directions are E and E3, walked one cell each", walks(2) && walks(3) && W2.length === 9 && OPP.length === 9 && SPEC.length === 9);
}

head("2. THE PARTICLES");
{
    // The walk as it stood until 2027-01-01: every particle against every other for the density, every pair again for the forces, all on the particles themselves.
    const plainWorld = (o) => {
        const w = createSphWorld(o), P = w.particles, q = w.opts, grid = new SpatialGrid(q.h), // by itself: the order of every pair, unless 128 or more of them leave no room for a list (one is nowhere, or too far off for the cells)
            listed = () => { const on = P.every((p) => [p.x, p.y, p.z].every(Number.isFinite)), wide = q.h * 1.3 * (1 + 1e-6), span = (k) => Math.floor((Math.max(...P.map((p) => p[k])) - Math.min(...P.map((p) => p[k]))) / wide) + 1; return on && span("x") * span("y") * span("z") <= 8 * P.length + 4096; },
            gridded = () => (q.useGrid === undefined ? P.length >= 128 && !listed() : !!q.useGrid);
        const pair = (A, i, j, a, b) => {
            const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, r = Math.sqrt(dx * dx + dy * dy + dz * dz); if (r >= q.h || r < 1e-12) return;
            const coef = -q.mass * (a.p / (a.rho * a.rho) + b.p / (b.rho * b.rho)) * spikyGrad(r, q.h) / r, p = [coef * dx, coef * dy, coef * dz], vl = q.viscosity * q.mass * viscLaplacian(r, q.h) / (a.rho * b.rho), v = [vl * (b.vx - a.vx), vl * (b.vy - a.vy), vl * (b.vz - a.vz)];
            for (const c of [p, v]) for (let k = 0; k < 3; k++) { A[i][k] += c[k]; A[j][k] -= c[k]; }
        };
        const density = () => { const h2 = q.h * q.h; if (gridded()) grid.rebuild(P); for (const a of P) { let rho = 0; const add = (b) => { const r2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2; if (r2 < h2) rho += q.mass * poly6(r2, q.h); };
            if (gridded()) grid.forEachNear(a.x, a.y, a.z, (j) => add(P[j])); else P.forEach(add); a.rho = rho; const p = pressureOf(rho, q); a.p = q.clampPressure ? Math.max(0, p) : p; } };
        const accelerations = () => { const A = P.map(() => [0, 0, 0]); P.forEach((a, i) => { if (gridded()) grid.forEachNear(a.x, a.y, a.z, (j) => { if (j > i) pair(A, i, j, a, P[j]); }); else for (let j = i + 1; j < P.length; j++) pair(A, i, j, a, P[j]); }); return A; };
        const step = (dt, bounds) => { density(); const A = accelerations(); P.forEach((a, i) => { ["x", "y", "z"].forEach((k, d) => { const s = A[i][d] + q.gravity[d]; a["v" + k] += s * dt; }); ["x", "y", "z"].forEach((k, d) => { a[k] += a["v" + k] * dt; if (bounds) { if (a[k] < bounds[d]) { a[k] = bounds[d]; a["v" + k] *= -0.3; } if (a[k] > bounds[d + 3]) { a[k] = bounds[d + 3]; a["v" + k] *= -0.3; } } }); }); };
        return { ...w, step, accelerations };
    };
    const r = dice(7), walks = [0, 0, 0]; let blown = 0;
    const wrong = many(180, (t) => {
        const N = 1 + (r() * (t % 4 === 0 ? 200 : 60) | 0), h = [0.1, 0.17, 0.3][r() * 3 | 0], box = h * (1 + r() * 5), o = { h, mass: 0.02 * (r() + 0.2), restDensity: [20, 200, 1000][r() * 3 | 0], stiffness: [3, 200, 3000][r() * 3 | 0], viscosity: r(), clampPressure: r() < 0.7, eos: r() < 0.5 ? "tait" : "ideal", useGrid: [undefined, true, false][t % 3], gamma: r() < 0.8 ? 7 : 8.4 };
        const at = Array.from({ length: N }, () => [r() * box, r() * box, r() * box]), dt = [1e-3, 5e-3, 0.05][r() * 3 | 0], bounds = r() < 0.6 ? [0, 0, 0, box, box, box] : null;
        if (t % 9 === 0 && N > 3) at[1] = [...at[0]]; if (t % 13 === 0 && N > 4) at[2][1] = NaN; if (t % 17 === 0 && N > 4) at[3][0] = Infinity; if (t % 19 === 0 && N > 5) at[4][2] = 1e7;   // the last one sends the grid to its hash
        const a = plainWorld({ ...o }), b = createSphWorld({ ...o }); for (const p of at) { const v = [r() - 0.5, r() - 0.5, 0]; a.addParticle(p, v); b.addParticle(p, v); } walks[t % 3]++;
        for (let s = 0; s < 30; s++) {
            if (s === 9) { a.particles[0].x += h / 3; b.particles[0].x += h / 3; const u = a.accelerations(), v = b.accelerations(); if (!same(u.flat(), v.flat())) return `the forces of particles moved by hand (${N} of them)`; }
            if (s === 15) { a.addParticle([0.1, 0.1, 0.1]); b.addParticle([0.1, 0.1, 0.1]); } a.step(dt, bounds); b.step(dt, bounds);
            for (const k of ["x", "y", "z", "vx", "vy", "vz", "rho", "p"]) if (!same(a.particles.map((p) => p[k]), b.particles.map((p) => p[k]))) return `${N} particles, step ${s}: ${k}`;
        }
        if (!a.particles.every((p) => Number.isFinite(p.x))) blown++; return ""; });
    ok("!! 180 handfuls of particles by every walk (by size, grid, every pair), some on one spot, some nowhere, some far off", !wrong.length, wrong.join("; ") || `${walks.join(", ")}; ${blown} ended in no number, the same way`);
    ok("   ...and some did blow up", blown > 5, String(blown));
    // The walk over every pair keeps a list of near ones for as long as nothing has gone far. A column that falls and spreads, pairs that go by each other just outside h and just inside, and one particle that crosses the crowd fast.
    const lived = many(14, (t) => {
        const h = [0.1, 0.17][t % 2], o = { h, mass: 0.02, restDensity: 200, stiffness: 8, viscosity: 0.3, useGrid: false, eos: t % 3 ? "tait" : "ideal", gravity: t % 4 ? [0, -9.81, 0] : [0, 0, 0] }, a = plainWorld({ ...o }), b = createSphWorld({ ...o }), box = [0, 0, 0, h * 6, h * 20, h * 6];
        for (let i = 0; i < 90; i++) { const at = [h * (0.5 * (i % 4) + 1 + 0.01 * r()), h * (0.5 * (i / 16 | 0) + 0.2), h * (0.5 * ((i / 4 | 0) % 4) + 1)], v = i === 7 ? [30 * h, 5 * h, 0] : [0, 0, 0]; for (const w of [a, b]) w.addParticle(at, v); }
        for (let s = 0; s < 260; s++) { if (s === 100 || s === 101) for (const w of [a, b]) w.particles.pop(); a.step(1e-3 * (1 + t % 5), box); b.step(1e-3 * (1 + t % 5), box); for (const k of ["x", "y", "z", "rho"]) if (!same(a.particles.map((p) => p[k]), b.particles.map((p) => p[k]))) return `step ${s}: ${k}`; } return ""; });
    ok("!! 14 columns of 90 falling for 260 steps, two of them taken away on the way, where the list of near pairs is kept, and made again when something has gone too far", !lived.length, lived.join("; "));
    // Two particles that nothing pushes, walked toward each other by hand, in steps of every size up to the whole way: the density says at once whether the pair is met.
    const met = many(400, (t) => { const h = 0.1, mk = (F) => { const w = F({ h, mass: 0.02, restDensity: 20, useGrid: false }); for (let i = 0; i < 12; i++) w.addParticle([i * 3 * h, 0, 0]); return w; }, a = mk(plainWorld), b = mk(createSphWorld), by = h * 10 ** (-3 * r());
        for (let s = 0; s < 12; s++) { const i = r() * 12 | 0, d = [(r() - 0.5) * by, (r() - 0.5) * by, 0], gap = h * (1 + 0.3 * r()); if (s === 0) for (const w of [a, b]) w.particles[i].x = w.particles[(i + 1) % 12].x + gap; for (const w of [a, b]) for (const p of w.particles) { p.x += p === w.particles[i] ? d[0] : -d[0]; p.y += d[1]; }
            a.step(0); b.step(0); if (!same(a.particles.map((p) => p.rho), b.particles.map((p) => p.rho))) return `step ${s}, by ${by}`; } return ""; });
    ok("!! 400 rows of particles nudged by hand past each other, by a little and by a lot", !met.length, met.join("; "));
}

head("3. THE 3D WATER");
{
    class Plain extends Flip3D {
        _splat(field, wsum, wdim, hdim, ddim, gx, gy, gz, val) { const i0 = Math.floor(gx), j0 = Math.floor(gy), k0 = Math.floor(gz), fx = gx - i0, fy = gy - j0, fz = gz - k0;
            for (let dk = 0; dk <= 1; dk++) for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) { const i = i0 + di, j = j0 + dj, k = k0 + dk; if (i < 0 || j < 0 || k < 0 || i >= wdim || j >= hdim || k >= ddim) continue;
                const wt = (di ? fx : 1 - fx) * (dj ? fy : 1 - fy) * (dk ? fz : 1 - fz), n = i + wdim * (j + hdim * k); field[n] += wt * val; wsum[n] += wt; } }
        _sample(field, wdim, hdim, ddim, gx, gy, gz) { const i0 = Math.floor(gx), j0 = Math.floor(gy), k0 = Math.floor(gz), fx = gx - i0, fy = gy - j0, fz = gz - k0, held = (v, n) => Math.max(0, Math.min(n - 1, v)); let s = 0;
            for (let dk = 0; dk <= 1; dk++) for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) s += (di ? fx : 1 - fx) * (dj ? fy : 1 - fy) * (dk ? fz : 1 - fz) * field[held(i0 + di, wdim) + wdim * (held(j0 + dj, hdim) + hdim * held(k0 + dk, ddim))]; return s; }
        // the pressure as it was found: every sweep asks every cell's six neighbors what they are. The divergence before it and the gradient after it are the solver's own, run with no sweeps of its own
        _project(dt) {
            if (this.solver === "mgpcg") return super._project(dt);
            const { nx, ny, nz } = this, inv = 1.0 / dt, step = [-1, 1, -nx, nx, -nx * ny, nx * ny], keep = { iters: this.iters, solver: this.solver }, each = (fn) => { for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) fn(this.ci(i, j, k), (i + j + k) & 1); };
            const div = (i, j, k) => this.type[this.ci(i, j, k)] !== FLUID ? 0 : this.u[this.ui(i + 1, j, k)] - this.u[this.ui(i, j, k)] + this.v[this.vi(i, j + 1, k)] - this.v[this.vi(i, j, k)] + (this.flatDivergence ? 0 : this.w[this.wi(i, j, k + 1)]) - (this.flatDivergence ? 0 : this.w[this.wi(i, j, k)]);
            for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) this.div[this.ci(i, j, k)] = div(i, j, k);
            const near = (c) => { let open = 0, sum = 0; for (const d of step) { const t = this.type[c + d]; if (t !== SOLID) { open++; if (t === FLUID) sum += this.p[c + d]; } } return [open, sum]; };
            if (this.solver === "rbgs") { this.p.fill(0); for (let it = 0; it < this.iters; it++) for (const color of [0, 1]) each((c, of) => { if (of !== color || this.type[c] !== FLUID) return; const [open, sum] = near(c); if (open > 0) { const gs = (sum - this.div[c] * inv) / open; this.p[c] += this.omega * (gs - this.p[c]); } }); }
            else for (let it = 0; it < this.iters; it++) { each((c) => { if (this.type[c] !== FLUID) { this.pNew[c] = 0; return; } const [open, sum] = near(c); this.pNew[c] = open > 0 ? (sum - this.div[c] * inv) / open : 0; }); [this.p, this.pNew] = [this.pNew, this.p]; }
            Object.assign(this, { iters: 0, solver: "jacobi" }); super._project(dt); Object.assign(this, keep);
        }
    }
    const r = dice(3); let dried = 0;
    const wrong = many(60, (t) => {
        const d = () => 5 + (r() * 9 | 0), [nx, ny, nz] = [d(), d(), d()], o = { solver: t % 7 === 6 ? "mgpcg" : ["jacobi", "rbgs"][t % 2], iters: 1 + (r() * 20 | 0), omega: 1 + r() * 0.8, flatDivergence: t % 5 === 0, gravity: t % 11 === 0 ? -4000 : -9.81 };
        const mk = (C) => { const f = new C(nx, ny, nz, o); f.fillBlock(1.2, 1 + (t % 3), 1.2, nx * 0.7, ny - 1.2, nz - 1.3, 2, dice(t + 1)); if (t % 3 === 0) f.addBox(nx / 2, ny / 2, nz / 2, 1, 1, 1.4, { vx: 1 }); if (t % 4 === 0) f.addSphere(nx / 3, ny / 2, nz / 2, 1.2); return f; }, a = mk(Plain), b = mk(Flip3D); let was = null;
        for (let s = 0; s < 18; s++) { a.step(0.03); b.step(0.03); if (was && was.some((v, c) => v === FLUID && a.type[c] !== FLUID)) dried++; was = a.type.slice(); for (const k of ["p", "u", "v", "w", "type", "div", "px", "py", "pz", "pvx", "pvy", "pvz"]) if (!same(a[k], b[k])) return `${o.solver} ${nx} x ${ny} x ${nz}, step ${s}: ${k}`; }
        return ""; });
    ok("!! 60 boxes of water by all three solvers, with boxes and balls in them", !wrong.length, wrong.join("; "));
    ok("   ...and cells ran dry between steps, which is where last step's pressure could be read by mistake", dried > 100, `${dried} steps`);
}

head("4. THE 2D WATER");
{
    class Plain extends Flip2D {
        _splat(field, wsum, w, hgt, gx, gy, val, wscale) { const i0 = Math.floor(gx), j0 = Math.floor(gy), fx = gx - i0, fy = gy - j0;
            for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) { const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= w || j >= hgt) continue; const wt = (di ? fx : 1 - fx) * (dj ? fy : 1 - fy) * wscale, n = i + j * w; field[n] += wt * val; wsum[n] += wt; } }
        _sample(field, w, hgt, gx, gy) { const i0 = Math.floor(gx), j0 = Math.floor(gy), fx = gx - i0, fy = gy - j0, held = (v, n) => Math.max(0, Math.min(n - 1, v)); let s = 0;
            for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) s += (di ? fx : 1 - fx) * (dj ? fy : 1 - fy) * field[held(i0 + di, w) + held(j0 + dj, hgt) * w]; return s; }
        async _project(dt) {   // as in 3
            if (this.solver === "mgpcg") return super._project(dt);
            const { nx, ny } = this, inv = 1.0 / dt, step = [-1, 1, -nx, nx], keep = { iters: this.iters, solver: this.solver }, each = (fn) => { for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) fn(this.ci(i, j), (i + j) & 1); };
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = this.ci(i, j); this.div[c] = this.type[c] === FLUID ? this.u[this.ui(i + 1, j)] - this.u[this.ui(i, j)] + this.v[this.vi(i, j + 1)] - this.v[this.vi(i, j)] : 0; }
            const near = (c) => { let open = 0, sum = 0; for (const d of step) { const t = this.type[c + d]; if (t !== SOLID) { open++; if (t === FLUID) sum += this.p[c + d]; } } return [open, sum]; };
            if (this.solver === "rbgs") { this.p.fill(0); for (let it = 0; it < this.iters; it++) for (const color of [0, 1]) each((c, of) => { if (of !== color || this.type[c] !== FLUID) return; const [open, sum] = near(c); if (open > 0) { const gs = (sum - this.div[c] * inv) / open; this.p[c] += this.omega * (gs - this.p[c]); } }); }
            else for (let it = 0; it < this.iters; it++) { each((c) => { if (this.type[c] !== FLUID) { this.pNew[c] = 0; return; } const [open, sum] = near(c); this.pNew[c] = open > 0 ? (sum - this.div[c] * inv) / open * this.overRelax : 0; }); [this.p, this.pNew] = [this.pNew, this.p]; }
            Object.assign(this, { iters: 0, solver: "jacobi" }); const done = super._project(dt); Object.assign(this, keep); return done;
        }
    }
    const r = dice(4); let dried = 0; const wrong = [];
    for (let t = 0; t < 120 && wrong.length < 3; t++) {
        const d = () => 5 + (r() * 22 | 0), [nx, ny] = [d(), d()], o = { solver: t % 7 === 6 ? "mgpcg" : ["jacobi", "rbgs"][t % 2], iters: 1 + (r() * 25 | 0), omega: 1 + r() * 0.8, overRelax: t % 3 ? 1 : 0.9, stflip: t % 5 === 0, stSubsteps: t % 2 ? 4 : 3, gravity: t % 11 === 0 ? -4000 : -9.81, twoWay: t % 4 !== 0 };
        const mk = (C) => { const f = new C(nx, ny, o); f.fillBlock(1.2, 1 + (t % 3), nx * 0.7, ny - 1.2, 2, dice(t + 1)); if (t % 3 === 0) f.addBox(nx / 2, ny / 2, 1, 1.4, { vx: 1, omega: 0.5 }); if (t % 4 === 0) f.addCircle(nx / 3, ny / 2, 1.2); return f; }, a = mk(Plain), b = mk(Flip2D); let was = null, bad = "";
        for (let s = 0; s < 30 && !bad; s++) { await a.step(0.03); await b.step(0.03); if (was && was.some((v, c) => v === FLUID && a.type[c] !== FLUID)) dried++; was = a.type.slice(); for (const k of ["p", "u", "v", "type", "div", "px", "py", "pvx", "pvy"]) if (!same(a[k], b[k])) { bad = `#${t} ${o.solver} ${nx} x ${ny}, step ${s}: ${k}`; break; } }
        if (bad) wrong.push(bad);
    }
    ok("!! 120 boxes of water in two dimensions by all three solvers, with boxes and balls in them that the water pushes back", !wrong.length, wrong.join("; "));
    ok("   ...and cells ran dry between steps", dried > 300, `${dried} steps`);
}
head("5. THE MULTIGRID");
{
    // As it stood: the weights asked for cell by cell whenever they are wanted, and all 27 places of the stencil.
    class Plain extends PoissonMG3D {
        weights(C, f) { const out = [], g = f.map((v) => (v + 0.5) * 0.5 - 0.5), o = g.map(Math.floor), n = [C.nx, C.ny, C.nz]; let sum = 0;
            for (let dk = 0; dk < 2; dk++) for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) { const d = [di, dj, dk], at = d.map((v, a) => Math.max(0, Math.min(n[a] - 1, o[a] + v))), cc = at[0] + n[0] * (at[1] + n[1] * at[2]); if (C.type[cc] !== FLUID) continue;
                const [wx, wy, wz] = d.map((v, a) => (v ? g[a] - o[a] : 1 - (g[a] - o[a]))), w = wx * wy * wz; if (w <= 0) continue; out.push({ cc, at, w }); sum += w; }
            for (const e of out) e.w /= sum; return out; }
        cells(L, fn) { for (let k = 0; k < L.nz; k++) for (let j = 0; j < L.ny; j++) for (let i = 0; i < L.nx; i++) fn([i, j, k], i + L.nx * (j + L.ny * k)); }
        places(L, at, c, fn) { const R = this.SR; for (let dz = -R, kk = 0; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++, kk++) { const a = L.op[c * this.SS + kk], to = [at[0] + dx, at[1] + dy, at[2] + dz]; if (a === 0 || to[0] < 0 || to[1] < 0 || to[2] < 0 || to[0] >= L.nx || to[1] >= L.ny || to[2] >= L.nz) continue; fn(a, to, to[0] + L.nx * (to[1] + L.ny * to[2]), kk); } }
        _galerkin(F, C) { C.op.fill(0); const R = this.SR, W = this.SW; this.cells(F, (at, f) => { if (F.type[f] !== FLUID) return; const near = this.weights(C, at); this.places(F, at, f, (a, to) => { const far = this.weights(C, to);
            for (const e of near) for (const g of far) { const d = g.at.map((v, n) => v - e.at[n]); if (d.some((v) => Math.abs(v) > R)) continue; C.op[e.cc * this.SS + this.SDIAG + d[2] * W * W + d[1] * W + d[0]] += e.w * a * g.w; } }); }); }
        _applyOp(L, p, c) { let s = 0; this.places(L, [c % L.nx, (c / L.nx | 0) % L.ny, c / (L.nx * L.ny) | 0], c, (a, _, n) => { s += a * p[n]; }); return s; }
        _smooth(L, sweeps) { for (let s = 0; s < sweeps; s++) for (const color of [0, 1]) this.cells(L, (at, c) => { const [i, j, k] = at; if (i < 1 || j < 1 || k < 1 || i > L.nx - 2 || j > L.ny - 2 || k > L.nz - 2 || ((i + j + k) & 1) !== color) return; if (L.type[c] !== FLUID) { L.p[c] = 0; return; }
            const diag = L.op[c * this.SS + this.SDIAG]; if (diag === 0) return; let off = 0; this.places(L, at, c, (a, _, n, kk) => { if (kk !== this.SDIAG) off += a * L.p[n]; }); const gs = (L.b[c] - off) / diag; L.p[c] += this.omega * (gs - L.p[c]); }); }
        _restrict(F, C) { C.b.fill(0); this.cells(F, (at, f) => { if (F.type[f] === FLUID) for (const e of this.weights(C, at)) C.b[e.cc] += e.w * F.r[f]; }); }
        _prolongAdd(C, F) { this.cells(F, (at, f) => { if (F.type[f] !== FLUID) return; let v = 0; for (const e of this.weights(C, at)) v += e.w * C.p[e.cc]; F.p[f] += v; }); }
    }
    const r = dice(5); let deep = 0, cut = 0;
    const wrong = many(36, (t) => {
        const d = () => 2 * (2 + (r() * 5 | 0)), [nx, ny, nz] = t % 6 === 5 ? [16, 8, 16] : [d(), d(), d()], n = nx * ny * nz, o = { minDim: 1 + (t % 4), stencilRadius: t % 9 === 8 ? 2 : 1, pre: t % 3, post: 1 + (t % 2), coarseIters: 6, omega: 1 + 0.3 * r() }, a = new Plain(nx, ny, nz, o), b = new PoissonMG3D(nx, ny, nz, o);
        for (let solve = 0; solve < 2; solve++) {   // twice in the same solver, with other cells: nothing of the first may be left
            const walls = solve === 0 && t % 4 === 0 ? 0.97 : r() * 0.3, air = r() * 0.4, type = Uint8Array.from({ length: n }, (_, c) => { const i = c % nx, j = (c / nx | 0) % ny, k = c / (nx * ny) | 0; if (t % 5 !== 4 && (i === 0 || j === 0 || k === 0 || i === nx - 1 || k === nz - 1)) return SOLID; const v = r(); return v < walls ? SOLID : v < walls + air ? AIR : FLUID; }), div = Float32Array.from({ length: n }, () => r() - 0.5);
            const [x, y] = [a, b].map((m) => { const out = new Float32Array(n); m.solveCG(type, div, 0.02, out, { maxIters: 6, pcCycles: 1 + (t % 2) }); return out; });
            if (!same(x, y) || a.iters !== b.iters || !Object.is(a.res, b.res)) return `${nx} x ${ny} x ${nz}, solve ${solve}: the pressure`; for (let l = 0; l < a.levels.length; l++) if (!same(a.levels[l].op, b.levels[l].op) || !same(a.levels[l].p, b.levels[l].p)) return `${nx} x ${ny} x ${nz}, solve ${solve}: level ${l}`;
        }
        if (a.levels.length > 2) deep++; if (t % 5 === 4) cut++; return ""; });
    ok("!! 36 boxes solved twice each, with air and walls anywhere, fluid up to the edge, hardly any fluid the first time, and a stencil of 125 places", !wrong.length, wrong.join("; "));
    ok("   ...and there were boxes of three levels and boxes with no wall round them", deep > 3 && cut > 3, `${deep} and ${cut}`);
}

head("6. MELT AND FREEZE");
{
    const melt = (L, { n, len, tEnd, cfl, Tw, naive }) => {
        const dx = len / n, dt = cfl * dx * dx, steps = Math.round(tEnd / dt), of = naive ? (h) => h : (h) => (h < 0 ? h : h <= L ? 0 : h - L); let S = new Array(n).fill(0), wallFlux = 0;
        for (let s = 0; s < steps; s++) { const T = S.map(of); S = S.map((v, i) => v + dt * ((i ? T[i - 1] : Tw) - 2 * T[i] + (i === n - 1 ? T[i] : T[i + 1])) / (dx * dx)); if (!naive) wallFlux += dt * (Tw - T[0]) / dx; }
        return { total: S.reduce((a, v) => a + v * dx, 0), wallFlux, melted: S.findIndex((v) => !(v > (naive ? 0 : L))), steps }; };
    const phases = ({ solid, liquid, L, Tm, dT, freeze, n, len, tEnd, cfl }) => {
        const rL = solid.rho * L, dx = len / n, dt = cfl * dx * dx / Math.max(alpha(solid), alpha(liquid)), steps = Math.round(tEnd / dt), Tw = Tm + (freeze ? -dT : dT); let H = new Array(n).fill(freeze ? rL : 0);
        for (let s = 0; s < steps; s++) { const T = H.map((h) => (h < 0 ? Tm + h / (solid.rho * solid.c) : h <= rL ? Tm : Tm + (h - rL) / (liquid.rho * liquid.c))), K = H.map((h) => (h < 0 ? solid.k : h <= rL ? 0.5 * (solid.k + liquid.k) : liquid.k)), face = (i, j) => 2 * K[i] * K[j] / (K[i] + K[j]);
            H = H.map((h, i) => h + dt * ((i ? face(i, i - 1) : K[0]) * ((i ? T[i - 1] : Tw) - T[i]) + (i === n - 1 ? K[i] : face(i, i + 1)) * ((i === n - 1 ? T[i] : T[i + 1]) - T[i])) / (dx * dx)); }
        return { H, steps }; };
    const r = dice(6); let blown = 0;
    const wrong = many(150, (t) => { const o = { n: 1 + (r() * 60 | 0), len: 1 + 3 * r(), tEnd: 0.2 * r(), cfl: [0.25, 0.45, 6][t % 3], Tw: [1, 0.2, -1][r() * 3 | 0], naive: t % 4 === 0 }, L = 3 * r(); if (o.tEnd / (o.cfl * (o.len / o.n) ** 2) > 900) o.tEnd = 900 * o.cfl * (o.len / o.n) ** 2; if (t % 3 === 2) o.tEnd = 300 * o.cfl * (o.len / o.n) ** 2;
        const a = melt(L, o), b = meltEnthalpy(L, o); if (!Number.isFinite(a.total)) blown++; return same([a.total, a.wallFlux, a.steps, a.melted < 0 ? 1 : a.melted / o.n], [b.total, b.wallFlux, b.steps, b.moltenFraction]) ? "" : `${JSON.stringify(o)}`; });
    ok("!! 150 slabs melting, one in four by the naive way, one in three stepped far too far", !wrong.length, wrong.join("; "));
    ok("   ...and some of those left the numbers", blown > 5, String(blown));
    const two = many(120, (t) => { const m = () => ({ rho: 1 + r() * 3, c: 0.5 + r(), k: 0.1 + 2 * r() }), o = { solid: m(), liquid: m(), L: 0.2 + r(), Tm: r() * 300, dT: 0.1 + 2 * r(), freeze: t % 2 === 0, n: 1 + (r() * 50 | 0), len: 1, cfl: [0.2, 0.4, 0.9][t % 3] }; o.tEnd = (1 + (r() * 500 | 0)) * o.cfl * (o.len / o.n) ** 2 / Math.max(alpha(o.solid), alpha(o.liquid));
        const a = phases(o), b = twoPhase(o); return same(a.H, b.H) && a.steps === b.steps ? "" : JSON.stringify(o); });
    ok("!! 120 slabs of two phases freezing and melting: the enthalpy of every cell", !two.length, two.join("; "));
}

head("7. THE COLLISIONS");
{
    const plain = (pos, N, size, thresh, adj, order = Array.from({ length: N }, (_, i) => i)) => { const cell = (a, d) => Math.floor(pos[3 * a + d] / size), B = new Map(), seen = new Set(); for (const a of order) { const k = `${cell(a, 0)},${cell(a, 1)},${cell(a, 2)}`; if (!B.has(k)) B.set(k, []); B.get(k).push(a); }
        for (const a of order) for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const j of B.get(`${cell(a, 0) + x},${cell(a, 1) + y},${cell(a, 2) + z}`) || []) { if (j === a) continue; const lo = Math.min(a, j), hi = Math.max(a, j); if (adj.has(lo + "_" + hi)) continue;
            const e = [0, 1, 2].map((d) => pos[3 * lo + d] - pos[3 * hi + d]); if (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] < thresh * thresh) seen.add(lo + "_" + hi); }
        return [...seen].map((s) => s.split("_").map(Number)).sort((p, q) => p[0] - q[0] || p[1] - q[1]); };
    const r = dice(8); let pairs = 0, chained = 0;
    const wrong = many(900, (t) => { const N = 1 + (r() * 60 | 0), wide = [0.5, 2, 30][r() * 3 | 0], off = [0, -7, 1e6][r() * 3 | 0], pos = Float64Array.from({ length: 3 * N }, () => off + (r() - 0.5) * wide), size = t % 31 === 0 ? 0 : 0.1 + 0.4 * r(), thresh = size * [0.5, 1, 1.7][r() * 3 | 0] + (t % 31 === 0 ? 0.2 : 0), adj = new Set();
        for (let e = 0; e < N; e++) { const a = r() * N | 0, b = r() * N | 0; if (a < b) adj.add(a + "_" + b); } if (t % 10 === 0) pos[r() * 3 * N | 0] = NaN; if (t % 11 === 0) pos[r() * 3 * N | 0] = Infinity; if (t % 7 === 0 && N > 1) pos.copyWithin(3, 0, 3); if (t % 31 === 0) for (let i = 0; i < 3 * N; i++) if (r() < 0.5) pos[i] = 0;
        const order = t % 3 ? undefined : Array.from({ length: N }, (_, i) => N - 1 - i).filter((i) => t % 6 || i % 4), a = plain(pos, N, size, thresh, adj, order), b = findCollisionPairs(pos, N, size, thresh, adj, order); pairs += a.length; if (wide === 30) chained++; return JSON.stringify(a) === JSON.stringify(b) ? "" : `${N} particles: ${a.length} pairs and ${b.length}`; });
    ok("!! 900 handfuls of particles, bonded, on one spot, nowhere, far off, in cells of no size, visited backwards and not all of them", !wrong.length, wrong.join("; ") || `${pairs} pairs`);
    ok("   ...and there were pairs, and cells enough for two to share a chain", pairs > 5000 && chained > 200, `${pairs}, ${chained}`);
}

head("8. THE LENS, AND 9. THE APERTURE");
{
    const eq = (x) => x - 1 / x, halve = (lo, hi, u) => { for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (eq(m) < u) lo = m; else hi = m; } return 0.5 * (lo + hi); }, mag = (x) => { const h = Math.abs(x) * 1e-6, d = (eq(x + h) - eq(x - h)) / (2 * h); return Math.abs((x / eq(x)) * (1 / d)); };
    const cell = (u0, rho) => { let acc = 0, sum = 0; for (let i = 0; i < 48; i++) { const rr = rho * (i + 0.5) / 48; for (let j = 0; j < 48; j++) { const th = 2 * Math.PI * (j + 0.5) / 48, x = u0 + rr * strictCos(th), y = rr * strictSin(th), u = Math.sqrt(x * x + y * y); if (u < 1e-12) continue;
        acc += (mag(halve(1 + 1e-12, Math.max(4, u + 4), u)) + mag(halve(-1 + 1e-12, -1e-12, u))) * rr; sum += rr; } } return sum > 0 ? acc / sum : Infinity; };
    const wrong = many(4, (t) => { const o = { n: 3 + t % 2, span: [1, 0.05, 40, 3][t], rho: [0.1, 0.4, 0.01, 2][t] }, got = magnificationMap(o), cells = got.cells || got, want = [], step = 2 * o.span / (o.n - 1); for (let j = 0; j < o.n; j++) for (let i = 0; i < o.n; i++) { const x = -o.span + i * step, y = -o.span + j * step; want.push(cell(Math.sqrt(x * x + y * y), o.rho)); } return same(want, cells) ? "" : JSON.stringify(o); });
    ok("!! four maps of a lens, near and far, for a small source and a large: every cell", !wrong.length, wrong.join("; "));
    const r = dice(9), light = many(12, () => { const D = 0.1 + r(), lam = 0.01 + 0.1 * r(), to = [0, r(), -r(), 1e-3 * r()], Nr = 1 + (r() * 30 | 0), Na = 1 + (r() * 40 | 0), k = 2 * Math.PI / lam, want = to.map((st) => { let re = 0, im = 0; for (let ir = 0; ir < Nr; ir++) { const w = (ir + 0.5) * (D / 2) / Nr; for (let ia = 0; ia < Na; ia++) { const x = w * Math.cos((ia + 0.5) * 2 * Math.PI / Na), ph = k * x * st; re += w * Math.cos(ph); im += w * Math.sin(ph); } } return re * re + im * im; });
        return same(want, circularNumeric(D, lam, to, Nr, Na)) ? "" : `${D} ${lam} ${Nr} ${Na}`; });
    ok("!! 12 round apertures, each in four directions", !light.length, light.join("; "));
}
console.log(`\n${fails ? fails + " FAILED" : "ALL PASS"}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
process.exitCode = fails ? 1 : 0;

// PLANTED FAULTS, 2027-01-01: each in a copy of the tree, the C++ ones built again; 35 of 35 red, the control green.
//   lbmStep.cpp    the force left out beside a -0; whatever the density; whatever cf; row 0 (layer 0) not held to the end; a row streamed before the next is collided; x wrapped to the wrong cell; rows wrapped where they are dropped; two
//                  directions swapped; two cells at a time over a wall; eu * eu multiplied first; velocity taken where the density is not above 0; the walls' rho written
//   lbm2d, lbm3d   slip ignored; an inflow that looks at the lattice shown the last step; the force not read every step; the WebAssembly never run
//   sph.js         pairs at no place dropped (every pair, and by the grid); a particle at no place counted for itself; accelerations() over the last step's pairs; both orders of a pair kept; two on one spot pushed; viscosity added
//                  first; the density not begun at 0; the pair list widened without its distances; spatialGrid.gather a cell short
//   flip3d.mjs     a cell run dry keeps its pressure (either buffer); a wall counted open; the two colors in the other order; the wet cells of an earlier step; the sample's products grouped otherwise; two corners of the splat swapped; the
//                  quick sample taken at the low edge
// The first version left three green: the force's guards, at numbers the lattices of row 1 never reach. The row of the smallest and the largest numbers is for them. One guard, on the velocity, was no use to anybody and went.
// AND FOR THE TEMPERATURE AND THE 2D WATER, later the same day: 29 more, control green, 28 RED, and the faults of the C++ that both lattices share planted again.
//   lbmStep.cpp    the floor held at the ceiling's temperature; the energy sent back by the slip wall's rule; sealed walls that hold; the lift left out of the velocity; the one tau for the other; row 0 not held to the end; the energy
//                  streamed from the momentum's strip; the walls' T written; the lift multiplied in last; T left as it was; never round; two cells at a time over a wall; the wall's term out by one bit
//   thermal2d, 3d  slip, periodicY, periodicZ and adiabatic each not read every step; the lift without beta
//   flip2d.mjs     those of flip3d.mjs, overRelax lost, the splat's share of a sub-step lost, and a cell with no open side tried
// ONE GREEN, AND LEFT SO: the sub-step's share multiplied first. It moves the last bit of a 64-bit product that is added into 32 bits, where nothing of it is left.
// AND FOR THE KEPT LIST OF NEAR PAIRS AND SECTIONS 5 TO 9, the same night: 35 more, control green, 34 RED.
//   sph.js         the list never made again; kept until a particle has gone the whole way, or whatever x does, or another number of particles; measured from the last step and not from when it was made; a particle at no place kept; cells
//                  one short; the partners out of order; a reach of h; a pair just outside counted; a crowd flung apart left without pairs; a particle's own share lost
//   multigrid3d    weights not made to sum to 1; the last solve's weights, and its places; the diagonal counted twice; air given weight; a product grouped otherwise
//   phaseOps       the naive slab stepped where it stands; the enthalpy read where it stands; a face not handed on; the first face; a product grouped otherwise
//   selfCollide    a chain's other cells let in; a pair given twice; unsorted; a bond ignored; the order ignored; a cell that is not a number unlike another
//   lensBind       halving stopped early, and at an end that moves; the directions half a step off        diffraction.js   a product grouped otherwise; a point read from another row
// Three were green at first: a particle taken away, a first solve with hardly any fluid in it, and a cell size of 0 at a place of 0. The rows have them now. GREEN AND LEFT SO: a weight's three factors grouped otherwise. They are quarters,
// and exact in any order. Two more plants were green because the code they broke could do nothing (the multigrid asking whether a place is in the box); that code went.
