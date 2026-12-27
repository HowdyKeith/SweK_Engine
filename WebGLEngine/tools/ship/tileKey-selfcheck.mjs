#!/usr/bin/env node
// WebGLEngine/tools/ship/tileKey-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time): the text a tile of land is kept under is built once, and every question gets the answer it got before
//
// REGISTERED in docs/stray-slow-frames.md section 9, rows SC1 and SC2; SC3 and SC4 need the card and are in tools/ship/strayFramesRun-selfcheck.mjs.
// "Before" is written out here: the text built anew for each question, as world/world.js and world/erosion.js had it.
//
// FAULTS PLANTED BY HAND ON 2026-12-27 (reds): one of the two numbers is not compared 1; the whole-number guard is off 1; an empty place counts as kept 3; nothing is kept 1; the tile is kept and not its text 1; the
// numbers swapped in the heights 0 at first, for they were swapped both when put and when asked: the row now reads the tiles' texts, 1; swapped in the fast builder's tiles 1; the ground's helper made anew each time 1.
//
//   node tools/ship/tileKey-selfcheck.mjs
"use strict";
import { tileKeys } from "../../world/tileKey.mjs";
import { VoxelWorld } from "../../world/world.js";
import { ErosionCache } from "../../world/erosion.js";
import { Chunk } from "../../world/chunk.js";
import { standHeightAt } from "../../world/surfaceProbe.mjs";

let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, S = 16, before = (w, x, z) => w.chunks.get(`${Math.floor(x / S)},${Math.floor(z / S)}`);

console.log("\n1. THE TEXT ITSELF");
{
    const key = tileKeys(), odd = [0, -0, 1, -1, 63, 64, -64, 65, 4096, -4097, 0.5, -0.5, NaN, Infinity, -Infinity, 2 ** 31 - 1, 2 ** 31, -(2 ** 31), 2 ** 32, 2 ** 40, undefined]; let bad = 0, n = 0;
    for (let round = 0; round < 3; round++) for (const a of odd) for (const c of odd) { n++; if (key(a, c) !== `${a},${c}`) bad++; }
    for (let i = 0; i < 200000; i++) { const a = Math.floor((rnd() - 0.5) * 400), c = Math.floor((rnd() - 0.5) * 400); n++; if (key(a, c) !== `${a},${c}`) bad++; }
    ok("!! SC1: the text of any two numbers is the one built anew, asked for the first time and again, also when two tiles share a place", bad === 0, `${n} asked, ${bad} wrong`);
}
console.log("\n2. THE WORLD");
{
    const w = Object.create(VoxelWorld.prototype); w.chunkSize = S; w.chunks = new Map(); const tile = (cx, cz, v) => ({ cx, cz, get: (x, y, z) => (Number.isInteger(x) && Number.isInteger(z) ? v + ((x * 7 + y * 3 + z) & 3) : 0) });
    for (let cx = -5; cx < 5; cx++) for (let cz = -5; cz < 5; cz++) if ((cx + cz) % 3) w.chunks.set(`${cx},${cz}`, tile(cx, cz, 1 + (cx & 7)));
    const wrong = () => { let bad = 0; for (let i = 0; i < 40000; i++) { const f = i % 5 ? Math.floor : (v) => v, x = f((rnd() - 0.5) * 220), z = f((rnd() - 0.5) * 220), y = Math.floor(rnd() * 40), c = before(w, x, z); if (w.getChunk(x, z) !== c || w.voxelAt(x, y, z) !== (c ? c.get(x - c.cx * S, y, z - c.cz * S) : 0)) bad++; } for (const x of [NaN, Infinity, 1e12]) if (w.getChunk(x, 3) !== before(w, x, 3)) bad++; return bad; };
    const a = wrong(), one = w.getChunk(20, 3); w.chunks.delete("1,0"); const gone = w.getChunk(20, 3), b = wrong(); const other = tile(1, 0, 9); w.chunks.set("1,0", other); const put = w.getChunk(20, 3), c = wrong();
    ok("!! SC1: every tile and block is the one found by the text built anew, at whole, broken, negative and missing places", a === 0, `${a} wrong of 40003`);
    ok("!! SC1: a tile that is dropped is gone at once, and one put in its place is found at once", !!one && gone === undefined && put === other && b === 0 && c === 0, `${b} and ${c} wrong after`);
}
{
    const base = (x, z) => 20 + 6 * Math.sin(x * 0.05) + 5 * Math.cos(z * 0.07), e = new ErosionCache(base), fresh = new ErosionCache(base); let bad = 0;
    for (const [tx, tz] of [[0, 0], [-1, 0], [0, -1]]) { const t = fresh._generateTile(tx, tz); for (let i = 0; i < 4000; i++) { const lx = Math.floor(rnd() * 128), lz = Math.floor(rnd() * 128); if (e.heightAt(tx * 128 + lx, tz * 128 + lz) !== t[lx + lz * 128]) bad++; } }
    ok("!! SC1: a height comes from its own tile of the worn land, and nothing at a broken place, as before", bad === 0 && [...e.tiles.keys()].join(" ") === "0,0 -1,0 0,-1" && e.heightAt(1.5, 2) === undefined, `${bad} wrong of 12000, tiles ${[...e.tiles.keys()].join(" ")}`);
    const w = Object.create(VoxelWorld.prototype); w.chunkHeight = 64; w._erosionCache = e; const asked = []; w._wasmTiles = { size: 1, has: (k) => { asked.push(k); return false; } }; const got = [[5, 5], [-3, 200], [5, 5], [300, -129]].map(([x, z]) => { try { w._heightAt(x, z); } catch { /* a tile it cannot make */ } return asked.at(-1); });
    ok("SC1: and the tiles made by the fast builder are asked for by the same text", got.join(" ") === "0,0 -1,1 0,0 2,-2", got.join(" "));
}
console.log("\n3. WHAT A QUESTION THROWS AWAY");
{
    const w = Object.create(VoxelWorld.prototype); w.chunkSize = S; w.chunks = new Map(); for (let cx = -5; cx < 5; cx++) for (let cz = -5; cz < 5; cz++) w.chunks.set(`${cx},${cz}`, { cx, cz });
    let sink = 0; const N = 20000, now = (x, z) => w.getChunk(x, z), was = (x, z) => before(w, x, z);
    /** Bytes a question: the least of many short stretches, so that a clearing-up inside one does not count. */
    const bytes = (f) => { let best = Infinity; for (let r = 0; r < 60; r++) { const h = process.memoryUsage().heapUsed; for (let i = 0; i < N; i++) sink += f((i * 7) % 160 - 80, (i * 13) % 160 - 80).cx; const d = process.memoryUsage().heapUsed - h; if (d >= 0 && r >= 20) best = Math.min(best, d / N); } return best; };
    const o = bytes(was), n = bytes(now);
    ok("!! SC2: a question throws away less than a tenth of what it did", o > 10 && n < o / 10, `${n.toFixed(2)} bytes against ${o.toFixed(1)}${Number.isFinite(sink) ? "" : "?"}`);
    w.chunkHeight = 64; w._wasmTiles = new Set(); w.chunks.clear(); for (let cx = -5; cx < 5; cx++) for (let cz = -5; cz < 5; cz++) { const c = new Chunk(cx, cz, S, 64); for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) for (let y = 0; y < 20 + ((x + z) & 1); y++) c.set(x, y, z, 1); w.chunks.set(`${cx},${cz}`, c); }
    const feet = { cx: 0 }, g = bytes((x, z) => { feet.cx = standHeightAt(w, x, z, { y: 20.5, stepUp: 1.1 }); return feet; });
    ok("and how high the ground is under a body throws away less than 60, where it was some 160 (section 10)", g < 60, `${g.toFixed(1)} bytes`);
}
end();
