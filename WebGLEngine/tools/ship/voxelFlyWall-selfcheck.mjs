// WebGLEngine/tools/ship/voxelFlyWall-selfcheck.mjs -- 2026-12-31 -- the gate for WHO COMES FROM HALF WAY UP, and so for a fly on a wall: the four tilted views of world/voxelFly.mjs. Registered first: docs/fly-on-a-wall.md.
// Run: node tools/ship/voxelFlyWall-selfcheck.mjs (about 70 s, no browser). Its rows are the forecasts W1 and W3 to W6; some fly the fly as it was (halfway: false) beside the one there is. W2 said how often that one is touched: 15 or more of the 128 of W1; it was 8, all from 47 and 55 degrees up, so W2 was MISSED and only those two heights are flown again here. voxelFly-selfcheck.mjs holds everything else about this fly.
// Faults put in one at a time, 2026-12-31, and the rows that went red: no tilted views (W1, W3, W4); none behind (W1); tilted down (W1, W3, W4); tilted views asleep (W1, W3, W4); their up not tilted (W1, W3, W4, W5); the wrong way worked out from a tilted view (W4); one of the dot's sums left out (W1, W3, W5, the side);
// the straight up view lost (W1, W3). Tilted 20 degrees instead of 45: nothing red, and rightly, for that closes the seam as well.
"use strict";
import { HALF, U, createVoxelFly, solidOf, toFly } from "../../world/voxelFly.mjs";
const J = JSON.stringify; let passes = 0, fails = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const N = 16, TALL = 64, RAD = Math.PI / 180, R = 1.1, LOOK = 1 / 15, colour = (id) => (id === 1 ? [0.6, 0.6, 0.6] : [0.3, 0.8, 0.3]), rng = (s) => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const land = (what) => { const chunks = new Map(); for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) { const voxels = new Uint8Array(N * N * TALL); for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) for (let y = 0; y < 30; y++) voxels[x + N * (z + N * y)] = what(a * N + x, y); chunks.set(a + "," + b, { voxels }); } return { chunkSize: N, chunkHeight: TALL, chunks }; };
const FLAT = land((x, y) => (y < 10 ? 3 : 0)), WALL = land((x, y) => (y < 10 ? 3 : x >= 0 && y < 24 ? 1 : 0)), far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])) / U;
/** A fly that sits and stays there, and a ball for whoever comes: { f, ball }. high: on the side of a wall, so many blocks up; null: on the ground. */
function sits(seed, high, halfway) {
    const ball = { at: [1e6, 0, 0], r: R * U }, f = createVoxelFly({ solid: solidOf(high === null ? FLAT : WALL), colour, random: rng(seed), at: high === null ? toFly(0.5, 12, 0.5) : toFly(-0.5, 10 + high, 0.5), things: () => [ball], halfway }); for (let i = 0; i < 200 && f.state !== "sits"; i++) f.step(1 / 30);
    if (high !== null) { f.call([-HALF - 0.06, -0.5 * U, (10 + high) * U], [-1, 0, 0]); for (let i = 0; i < 900 && !(f.state === "sits" && f.body().u[0] < -0.99); i++) f.step(1 / 30); if (f.state !== "sits" || !(f.body().u[0] < -0.99)) throw new Error("it does not sit on the wall"); }
    f.rest = 99; f.walks = false; for (let i = 0; i < 6; i++) f.look(LOOK); return { f, ball };
}
/** Ahead, left and up of a fly that sits. */
const frame = (f) => { const { f: a, u } = f.body(); return { a, u, l: [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]] }; }, round = ({ a, l }, deg) => [0, 1, 2].map((k) => a[k] * Math.cos(deg * RAD) + l[k] * Math.sin(deg * RAD));
/** Straight at a fly on the ground, from `az` degrees to its left and `el` up: { d: how near when it jumps, 0 when it is touched; away: the cosine between where it goes and straight away }. */
function comes(az, el, speed, seed, halfway = true) {
    const { f, ball } = sits(seed, null, halfway), B = frame(f), r = round(B, az), D = [0, 1, 2].map((k) => Math.cos(el * RAD) * r[k] + Math.sin(el * RAD) * B.u[k]), o = f.o; for (let d = 15; d > R + 0.2; d -= speed * LOOK) { ball.at = o.map((v, k) => v + U * d * D[k]); f.look(LOOK); if (f.jumps) { const g = f.body().f, h = Math.hypot(g[0], g[1]) * Math.hypot(r[0], r[1]); return { d, away: -(g[0] * r[0] + g[1] * r[1]) / h, side: f.last.side }; } } return { d: 0, away: null };
}
/** Somebody who walks on the ground to the wall below a fly on it, `slant` degrees from straight out of the wall. */
function walks(high, slant, speed, seed, halfway = true) {
    const { f, ball } = sits(seed, high, halfway), o = f.o; for (let d = 18; d > 0; d -= speed * LOOK) { ball.at = [-0.55 * U - Math.cos(slant * RAD) * d * U, o[1] + Math.sin(slant * RAD) * d * U, 11 * U]; f.look(LOOK); const gap = far(ball.at, o); if (f.jumps) return gap; if (gap < R + 0.2) return 0; } return -1;
}
/** Somebody who goes straight past, `off` blocks away at the nearest, from `el` degrees up: whether it jumps. */
function passes9(az, el, speed, seed, halfway, off = 4.5) { const { f, ball } = sits(seed, null, halfway), B = frame(f), r = round(B, az), t = round(B, az + 90), D = [0, 1, 2].map((k) => Math.cos(el * RAD) * r[k] + Math.sin(el * RAD) * B.u[k]), o = f.o; for (let d = 15; d > -8; d -= speed * LOOK) { ball.at = o.map((v, k) => v + U * (off * D[k] + d * t[k])); f.look(LOOK); if (f.jumps) return 1; } return 0; }

console.log("on the ground, from every height");
{ const jobs = [4, 6.5].flatMap((speed) => [10, 25, 35, 43, 47, 55, 65, 80].flatMap((el, j) => [10, 55, 100, 145, 190, 235, 280, 325].map((az, i) => [az, el, speed, 101 + 8 * j + i]))), now = jobs.map((j) => comes(...j)), seam = jobs.filter((j) => j[1] === 47 || j[1] === 55), was = seam.map((j) => comes(...j, false)), low = Math.min(...now.map((r) => r.d));
  ok("!! *** W1: WHOEVER COMES AT IT, FROM EIGHT WAYS ROUND AND EIGHT HEIGHTS, IT JUMPS FROM, at 3 blocks or further ***", now.length === 128 && low >= 3, J({ of: now.length, touched: now.filter((r) => !r.d).length, nearest: +low.toFixed(1), worst: jobs[now.findIndex((r) => r.d === low)] }));
  const t = was.filter((r) => !r.d).length; ok("without the views half way up some of those from 47 and 55 degrees up touch it, so this can tell", t > 0, J({ of: seam.length, touched: t }));
  const lower = now.filter((r, i) => jobs[i][1] <= 55 && r.d), off = lower.filter((r) => r.away >= 0).length; ok("!! W4: and it goes away from it, not at it", lower.length >= 90 && off >= 0.9 * lower.length, J([off, lower.length])); ok("and it knows which side it came from", jobs.every(([az, el], i) => el > 25 || !now[i].d || now[i].side === ["ahead", "left", "left", "behind", "behind", "right", "right", "ahead"][[10, 55, 100, 145, 190, 235, 280, 325].indexOf(az)]), J([...new Set(now.map((r) => r.side))])); }
console.log("on a wall");
{ const jobs = [3.5, 7].flatMap((speed) => [0.8, 1.2, 2].flatMap((high, j) => [0, 30, -30, 45, -45, 60, -60].map((slant, i) => [high, slant, speed, 301 + 7 * j + i]))), now = jobs.map((j) => walks(...j)), was = jobs.map((j) => walks(...j, false)), low = Math.min(...now);
  ok("!! *** W3: WHOEVER WALKS UP TO THE WALL IT SITS ON, IT JUMPS FROM, at 2.5 blocks or further ***", now.length === 42 && low >= 2.5, J({ of: now.length, nearest: +low.toFixed(1), worst: jobs[now.indexOf(low)] })); ok("without the views half way up some of them touch it", was.some((d) => d === 0), J({ touched: was.filter((d) => d === 0).length, "no jump": was.filter((d) => d < 0).length })); }
console.log("what it costs");
{ const jobs = [3.5, 7].flatMap((speed) => [0, 25, 45, 65, 85].flatMap((el, j) => [15, 75, 135, 195, 255, 315].map((az, i) => [az, el, speed, 501 + 6 * j + i]))), sum = (h) => jobs.reduce((s, j) => s + passes9(...j, h), 0), now = sum(true), was = sum(false); ok("!! W5: who only passes scares it hardly more often than before", jobs.length === 60 && now <= was + 4, J({ of: jobs.length, now, before: was }));
  const time = (h) => { const { f, ball } = sits(7, null, h); ball.at = [f.o[0] + 5 * U, f.o[1] - 3 * U, f.o[2]]; for (let i = 0; i < 30; i++) f.look(LOOK); return () => { const t0 = performance.now(); for (let i = 0; i < 20; i++) f.look(LOOK); return (performance.now() - t0) / 20; }; }, a = time(true), b = time(false), x = [], y = []; for (let i = 0; i < 25; i++) { x.push(a()); y.push(b()); } const mid = (l) => l.sort((p, q) => p - q)[l.length >> 1], n = mid(x), w = mid(y); ok("W6: a look with somebody near takes at most 1.6 times as long", n <= 1.6 * w, J({ now: +n.toFixed(2), before: +w.toFixed(2) })); }
console.log(fails ? `\n${fails} FAILED` : `\nALL ${passes} PASS`); process.exit(fails ? 1 : 0);
