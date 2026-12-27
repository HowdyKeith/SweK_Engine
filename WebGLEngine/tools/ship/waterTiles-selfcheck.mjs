#!/usr/bin/env node
// WebGLEngine/tools/ship/waterTiles-selfcheck.mjs -- the water's tiles, kept and only looked at again where the ground changed, are the tiles the whole walk finds. No browser.
//
// Registered in docs/frame-hitch.md (HB3). render/WaterRenderer.js asked every block of every chunk twice a second and held up one frame each time; render/waterTiles.mjs keeps each chunk's list.
//
// FAULTS PLANTED BY HAND ON 2026-12-27, one at a time (reds):
//   a list is not made anew when a neighbour changes 5      the chunk's counter is not looked at 5       the array itself is not looked at 1        a pane toward land that is not loaded 9
//   flowing water is not water 2                            a tile under water 11                        water does not wait for its land 2         another order is not noticed 1
//   every chunk is looked at every time 3                   it always says that something moved 2        the buffer does not grow 1                 everything is sent every time 1
//   it looks at every frame 1                               a writer forgets the counter 1
//   a chunk that leaves is not noticed: 0 AT FIRST (its neighbours' lists always moved too); the row about a chunk with no neighbours was added for it: 1
//   the panes are not sent: 0 AT FIRST (the check threw, with no FAIL line); mended: 2
// AND ONCE AGAINST THE OLD CODE ITSELF (render/WaterRenderer.js at 0102ac3c9, its collect() run on 30 random worlds of up to 25 chunks, 7.2 million panes): walkAll and the lists are the same, number for number.
//
// Run: node tools/ship/waterTiles-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Chunk } from "../../world/chunk.js";
import { WaterTiles, walkAll } from "../../render/waterTiles.mjs";
import { WaterRenderer } from "../../render/WaterRenderer.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const S = 8, H = 12; let seed = 7; const rnd = (n) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 12) % n;   // the low bits of this one repeat
const put = (w, c) => w.chunks.set(c.cx + "," + c.cz, c), blank = () => ({ chunks: new Map() });
const chunk = (cx, cz) => { const c = new Chunk(cx, cz, S, H); for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) { const top = 2 + rnd(6), sea = 3 + rnd(4); for (let y = 0; y < H; y++) { const v = y < top ? 1 : y < sea ? (rnd(9) ? 10 : 11) : 0; if (v) c.set(x, y, z, v); } } return c; };
const land = (r) => { const w = blank(); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) put(w, chunk(x, z)); return w; };
const same = (t, w, m) => { const a = walkAll(w, m); return a.tops.length === t.tops.length && a.sides.length === t.sides.length && a.tops.every((v, i) => v === t.tops[i]) && a.sides.every((v, i) => v === t.sides[i]); };

sec("1. BY HAND");
{
    const w = blank(), c = new Chunk(0, 0, S, H), e = new Chunk(1, 0, S, H); put(w, c); put(w, e);
    c.set(7, 3, 0, 10); c.set(7, 4, 0, 11); e.set(0, 3, 0, 1);      // two blocks of water at the border with chunk 1, land beyond the lower one; nothing is loaded at z = -1
    const want = { tops: [7, 4, 0], sides: [7, 3, 0, 1, 7, 3, 0, 2, 7, 4, 0, 0, 7, 4, 0, 1, 7, 4, 0, 2] }, t = new WaterTiles(); t.gather(w); const a = walkAll(w);
    ok("!! two blocks of water at a border: one tile on the upper, panes only where there is air (not toward land, not toward a chunk that is not loaded), from the walk and from the lists", String(a.tops) === String(want.tops) && String(a.sides) === String(want.sides) && String(t.tops) === String(want.tops) && String(t.sides) === String(want.sides), `${t.tops} | ${t.sides}`);
    e.set(0, 3, 0, 0); t.gather(w);
    ok("!! dig away the land across the border and the pane toward it appears", String(t.sides) === String([7, 3, 0, 0, ...want.sides]) && same(t, w), String(t.sides));
}
sec("2. AGAINST THE WHOLE WALK");
{
    const w = land(2), t = new WaterTiles(), all = [...w.chunks.values()];
    ok("the first look finds what the walk finds, on 25 chunks", t.gather(w) === true && t.walked === 25 && t.tops.length > 300 && t.sides.length > 300 && same(t, w), `${t.tops.length / 3} tiles, ${t.sides.length / 4} panes`);
    const T = t.tops; ok("!! nothing changed: no chunk is looked at, the lists are the same objects and the caller is told so", t.gather(w) === false && t.walked === 0 && t.tops === T);
    let bad = 0, most = 0, moves = 0;
    for (let i = 0; i < 400; i++) { const c = all[rnd(25)], n = 1 + rnd(3); for (let k = 0; k < n; k++) c.set(rnd(4) ? rnd(S) : rnd(2) * (S - 1), rnd(H), rnd(4) ? rnd(S) : rnd(2) * (S - 1), [0, 1, 10, 11][rnd(4)]); if (t.gather(w)) moves++; most = Math.max(most, t.walked); if (!same(t, w)) bad++; }
    ok("!! 400 rounds of edits, a quarter of them on borders: the lists are the walk's every time, and no round looks at more than the chunk and its four neighbours", bad === 0 && most === 5 && moves > 300, `${bad} wrong, at most ${most} looked at`);
    const c = all[12]; c.voxels = Uint8Array.from(c.voxels, (v) => (v === 1 ? 10 : v)); t.gather(w); const swapped = same(t, w);
    c.voxels.set(all[3].voxels); c.voxelGen++; t.gather(w);
    ok("!! the whole array swapped (as the world's own generator does), then written over in place with the counter moved (as a loaded save does)", swapped && same(t, w));
    w.chunks.delete("1,0"); t.gather(w); const gone = same(t, w); put(w, chunk(1, 0)); t.gather(w); const back = same(t, w); put(w, chunk(0, 1)); t.gather(w);
    ok("!! a chunk leaves, a new one comes in its place, and one is replaced", gone && back && same(t, w));
    const k = [...w.chunks.keys()][0], first = w.chunks.get(k); w.chunks.delete(k); w.chunks.set(k, first); const told = t.gather(w);
    ok("the same chunks in another order are drawn in that order", told === true && same(t, w));
    const drawn = new Set(["0,0"]), u = new WaterTiles(); u.gather(w, drawn); const one = same(u, w, drawn) && u.tops.length < t.tops.length; drawn.add("1,0"); const grew = u.gather(w, drawn);
    ok("!! water waits for its land to be drawn, and comes when it is", one && grew && same(u, w, drawn)); drawn.delete("0,0"); ok("and goes when the land does", u.gather(w, drawn) && same(u, w, drawn));
    const far = chunk(9, 9); put(w, far); t.gather(w); const came = same(t, w); w.chunks.delete("9,9"); ok("!! a chunk with no neighbours, last in the list, leaves and its water goes with it", came && t.gather(w) === true && same(t, w));
    const dry = land(1); for (const c of dry.chunks.values()) c.voxels = c.voxels.map((v) => (v >= 10 ? 0 : v)); t.gather(dry); ok("another world, dry: no tiles are left over", t.tops.length === 0 && t.sides.length === 0);
}
sec("3. THE RENDERER SENDS THEM");
{
    const sent = new Map(); let bound = null, id = 0, size = new Map(), over = 0;
    const gl = new Proxy({}, { get: (_, k) => k === "getProgramParameter" || k === "getShaderParameter" ? () => true : k === "bindBuffer" ? (_t, b) => { bound = b; } : k === "bufferData" ? (_t, n) => size.set(bound, n.byteLength ?? n)
        : k === "bufferSubData" ? (_t, _o, d) => { sent.set(bound, d); if (d.byteLength > size.get(bound)) over++; } : /^create|^getUniform/.test(k) ? () => ({ id: ++id }) : /^[A-Z_0-9]+$/.test(k) ? k : () => {} });
    const w = land(2), r = new WaterRenderer(gl, w); r.update(1e6); const a = walkAll(w), eq = (x, y) => !!x && x.length === y.length && x.every((v, i) => v === y[i]);
    ok("!! the card is sent the walk's tiles and panes, into buffers that hold them, and the counts to draw", eq(sent.get(r.instanceBuf), a.tops) && eq(sent.get(r.sideInstanceBuf), a.sides) && r.instanceCount === a.tops.length / 3 && r.sideInstanceCount === a.sides.length / 4 && over === 0, `${r.instanceCount} tiles, ${r.sideInstanceCount} panes`);
    sent.clear(); r.update(2e6); const quiet = sent.size === 0; w.chunks.get("0,0").set(3, 9, 3, 10); r.update(2e6 + 100); const early = sent.size === 0; r.update(2e6 + 600); const b = walkAll(w);
    ok("!! nothing is sent while nothing changes; a new block of water is sent at the next half second, not before", quiet && early && eq(sent.get(r.instanceBuf), b.tops) && eq(sent.get(r.sideInstanceBuf), b.sides) && b.sides.length === a.sides.length + 16, `quiet ${quiet}, early ${early}, ${a.sides.length / 4} then ${b.sides.length / 4} panes, voxel ${w.chunks.get("0,0").get(3, 9, 3)}, sent ${sent.size}`);
}
sec("4. NOBODY WRITES BLOCKS BEHIND THE COUNTER'S BACK");
{
    const files = []; const walk = (d) => { for (const e of fs.readdirSync(path.join(ENG, d), { withFileTypes: true })) { const p = d ? d + "/" + e.name : e.name; if (e.isDirectory()) { if (!/^(node_modules|vendor|tools|physics|docs|voxel|mesh|\..*)$/.test(p.split("/")[0])) walk(p); } else if (/\.m?js$/.test(e.name) && !/-selfcheck/.test(e.name)) files.push(p); } }; walk("");
    const W = /\b(?:chunk|ch|c|adj)\.voxels\s*(?:\[[^\]]*\]\s*[-+|&^]?=(?!=)|\.\s*(?:set|fill|copyWithin)\s*\()/, found = [], bare = [];
    for (const f of files) { const L = fs.readFileSync(path.join(ENG, f), "utf8").split("\n"); L.forEach((l, i) => { if (/^\s*(\/\/|\*)/.test(l) || !W.test(l)) return; found.push(`${f}:${i + 1}`); if (!L.slice(i, i + 14).some((m) => /^\s*(if \(\w+\) )?chunk\.voxelGen = /.test(m))) bare.push(`${f}:${i + 1}`); }); }
    ok("!! every place in the engine that writes a chunk's array itself moves its voxelGen just after", files.length > 500 && found.length >= 2 && bare.length === 0, `${found.length} places: ${found.join(", ")}${bare.length ? "; WITHOUT: " + bare.join(", ") : ""}`);
}
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`);
process.exit(fails ? 1 : 0);
