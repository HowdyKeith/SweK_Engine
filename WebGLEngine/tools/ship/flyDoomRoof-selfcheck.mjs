// WebGLEngine/tools/ship/flyDoomRoof-selfcheck.mjs -- 2026-12-28 -- the gate for the view turned over and for what is sky: ui/flyDoomRoof.mjs. In the real game: tools/ship/flyDoom-selfcheck.mjs.
// Run: node tools/ship/flyDoomRoof-selfcheck.mjs (about 2 s).
"use strict";
import { skyOf, rolled, turned } from "../../ui/flyDoomRoof.mjs";
import { viewsOf } from "../../ui/flyClimb.mjs";
import { holds } from "./shrink.mjs";

let fails = 0; const J = JSON.stringify; function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], word = (a) => new Uint8ClampedArray(a.buffer);

console.log("what is sky");
const wad = (names) => { const b = Buffer.alloc(12 + 16 * names.length); b.write("PWAD"); b.writeInt32LE(names.length, 4); b.writeInt32LE(12, 8); names.forEach((n, i) => b.write(n, 12 + 16 * i + 8)); return new Uint8Array(b); };
ok("!! it is counted from F_START on, over all the WADs, and the last of a name counts", J([skyOf([wad(["A", "F_START", "F1_START", "FLOOR0_1", "F_SKY1", "F_END"])]), skyOf([wad(["A", "F_START", "F_SKY1"]), wad(["X", "Y", "f_sky1"])]), skyOf([wad(["A", "F_START", "F_SKY1"]), wad(["F_START", "Z", "F_SKY1"])])]) === "[2,3,1]");
ok("where there is none, or no WAD, it says so", J([skyOf([]), skyOf([wad(["A"])]), skyOf([new Uint8Array(3)]), skyOf([wad(["F_START"])])]) === "[-1,-1,-1,-1]");

console.log("the fly's five squares");
const N = 32, R = Math.PI / 180;
/** The five squares of a fly that has rolled, painted from a world where every direction has its own colour. */
const paint = (roll) => { const px = new Uint32Array(5 * N * N), u = [0, Math.sin(roll * R), Math.cos(roll * R)]; viewsOf([1, 0, 0], u).forEach(([f, up], k) => { const r = cross(f, up); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = 2 * (x + 0.5) / N - 1, q = 1 - 2 * (y + 0.5) / N, v = f.map((c, i) => c + p * r[i] + q * up[i]), n = Math.hypot(...v), [a, b, c] = v.map((w) => Math.round(127 + 120 * w / n)); px[(y * 5 + k) * N + x] = (255 << 24 | c << 16 | b << 8 | a) >>> 0; } }); return px; };
const flat = paint(0), out = new Uint32Array(5 * N * N), apart = (a, b) => { const p = word(a), q = word(b); let far = 0, bad = 0; for (let y = 0; y < N; y++) for (let k = 0; k < 5; k++) for (let x = 0; x < N; x++) { const o = 4 * ((y * 5 + k) * N + x); if (p[o] < 127 && q[o] < 127) continue; const d = Math.max(...[0, 1, 2].map((c) => Math.abs(p[o + c] - q[o + c]))); far = Math.max(far, d); if (d > 14) bad++; } return [far, bad]; };
{ rolled(word(flat), word(out), N, 0); const none = J([...out]) === J([...flat]); rolled(word(flat), word(out), N, 180); const two = out.slice(), back = new Uint32Array(out.length); let same = true; for (const k of [0, 1, 2]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (two[(y * 5 + k) * N + x] !== flat[((N - 1 - y) * 5 + [0, 2, 1][k]) * N + N - 1 - x]) same = false; rolled(word(two), word(back), N, 180); ok("!! upside down is the picture ahead turned round, and left and right changed over, to the dot; twice, and it is as it was", none && same && [0, 1, 2].every((k) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (back[(y * 5 + k) * N + x] !== flat[(y * 5 + k) * N + x]) return false; return true; })); }
holds(ok, "!! *** ROLLED BY ANYTHING, EVERY DOT SHOWS WHAT IS IN THAT DIRECTION ***", (d) => { const roll = d.int(0, 180); rolled(word(flat), word(out), N, roll); const a = apart(out, paint(roll)); d.show("apart", a); return a[1] === 0; }, { runs: 181 });

console.log("the game's picture");
const W = 64, ROWS = 33, ALL = 40;
holds(ok, "!! the gun and the bar stay as they are, the view turns behind them, and no corner is empty", (d) => {
    const roll = d.pick([0, 180, d.int(1, 179)]), bare = new Uint32Array(W * ALL), pic = new Uint32Array(W * ALL).fill(9); for (let i = 0; i < W * ALL; i++) bare[i] = 1000 + i; const full = bare.slice(), gx = d.int(0, 50), gw = d.int(1, 13); for (let y = 20; y < ROWS; y++) for (let x = gx; x < gx + gw; x++) if (x === gx || x === gx + gw - 1 || (x * 7 + y * 5) % 11 > 3) full[y * W + x] = 7;   // and some dots of it are as what is behind them
    turned(pic, bare, full, W, ROWS, roll); for (let y = 0; y < ALL; y++) for (let x = 0; x < W; x++) { const v = pic[y * W + x], gun = y >= 20 && y < ROWS && x >= gx && x < gx + gw; if (y >= ROWS ? v !== bare[y * W + x] : gun ? (gw <= 9 || full[y * W + x] === 7) && v !== full[y * W + x] : v < 1000 || v >= 1000 + W * ROWS || (roll === 180 && v !== 1000 + (ROWS - 1 - y) * W + W - 1 - x) || (!roll && v !== bare[y * W + x])) { d.show("wrong", [roll, x, y, v]); return false; } } return true;
}, { runs: 300 });
holds(ok, "!! what is seen on the picture moves with the fly's squares: the same roll, the same way round", (d) => {   // a spot to one side of the middle: where it goes in the picture and in the square ahead
    const roll = d.int(1, 180), at = d.int(0, 359), r = 0.35, sx = Math.cos(at * R) * r, sy = Math.sin(at * R) * r, near = (px, w, h, sq) => { let x = 0, y = 0, n = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (px(i, j)) { x += (i + 0.5) / w * 2 - 1; y += ((j + 0.5) / h * 2 - 1) * sq; n++; } return n ? Math.atan2(y / n, x / n) / R : null; };
    const w = 120, h = 100, a = new Uint32Array(w * h), b = new Uint32Array(w * h), f = new Uint32Array(5 * N * N), g = new Uint32Array(5 * N * N); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.hypot((i + 0.5) / 60 - 1 - sx, (j + 0.5) / 50 - 1 - sy) < 0.12) a[j * w + i] = 1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot((i + 0.5) / 16 - 1 - sx, (j + 0.5) / 16 - 1 - sy) < 0.12) f[j * 5 * N + i] = 1;
    turned(b, a, a, w, h, roll); rolled(word(f), word(g), N, roll); const p = near((i, j) => b[j * w + i], w, h, 1), q = near((i, j) => g[j * 5 * N + i], N, N, 1), off = Math.abs(((p - q) % 360 + 540) % 360 - 180); d.show("turned to", [p, q]); return p !== null && q !== null && off < 12;
}, { runs: 200 });
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exit(fails ? 1 : 0);
