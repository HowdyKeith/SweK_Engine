#!/usr/bin/env node
// WebGLEngine/tools/ship/caveSearch-selfcheck.mjs -- the search for caves, a few columns a frame, finds what the whole search finds. No browser.
//
// Registered in docs/cave-search-hitch.md (CA1). world/caveDwellerSpawns.js looked at 6561 columns of land in one frame every 18 s.
//
// FAULTS PLANTED BY HAND ON 2026-12-27, one at a time (reds):
//   all columns in one tick 4                    a column is skipped at each tick's end 1       a place is not asked again before it is used 1     a search goes on after it was switched off 2
//   one dweller too many 2                       fewer places are kept 1                        the floor is not looked at 1                       the total is not counted 1
//   the clock starts at the end of a search: 0 AT FIRST; the row about 54 s was added for it: 1
//   nobody asks whether the land is loaded: no row at first; one was added: 1
//   land that is not loaded is read as air: 0, AND STAYS 0: air has no floor, so nothing is found there either way
// AND ONCE AGAINST THE OLD MODULE ITSELF (world/caveDwellerSpawns.js at 54af4f5c8) on 60 random lands, 419 places: the same places, in the same order.
//
// Run: node tools/ship/caveSearch-selfcheck.mjs
"use strict";
import { findCaveSpawns, spawnCaveDwellers, CaveDwellerSpawner } from "../../world/caveDwellerSpawns.js";

let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const at = (r) => r.map((p) => `${p.x},${p.y},${p.z}`).join(" ");
// solid up to 20, with rooms 3 high dug by a rule; x > 60 is not loaded
const hash = (x, z, k) => { let h = Math.imul(x * 73856093 ^ z * 19349663 ^ k * 83492791, 0x5bd1e995); h ^= h >>> 13; return (Math.imul(h, 0x5bd1e995) >>> 16) / 65536; };
const land = (k, share) => { const dug = new Map(), w = { reads: 0, voxelAt: (x, y, z) => { w.reads++; const d = dug.get(`${x},${y},${z}`); if (d !== undefined) return d; const f = 3 + Math.floor(hash(x >> 2, z >> 2, k + 9) * 12); return y > 20 ? 0 : y >= f && y < f + 3 && hash(x >> 2, z >> 2, k) < share ? 0 : 1; }, getChunk: (x) => (x > 60 ? undefined : {}), chunks: new Map([["0,0", { height: 64 }]]), set: (x, y, z, v) => dug.set(`${x},${y},${z}`, v) }; return w; };
const O = { radius: 40, budget: 2, intervalMs: 18000, minDepth: 3 };
/** A wave from its first tick to its last: { res, ticks, most reads in a tick }. */
const wave = (sp, w, t0, during) => { let n = 0, most = 0; for (;;) { const r0 = w.reads, res = sp.tick(t0 + n * 16); n++; most = Math.max(most, w.reads - r0); if (res) return { res, n, most }; if (n > 2000) return { res: null, n, most }; during?.(n); } };

sec("1. BY HAND");
{
    const w = land(0, 0); for (const [x, z] of [[-3, 5], [10, -10]]) for (let y = 8; y < 11; y++) w.set(x, y, z, 0);
    const got = [], sp = new CaveDwellerSpawner(w, (...p) => { got.push(p.join()); }, O); sp.tick(1000); const early = sp.tick(18999), r = wave(sp, w, 19000);
    ok("!! two rooms in solid land: a dweller on the floor of each, and nothing before the 18 s are over", early === null && got.join(" ") === "-3,8,5 10,8,-10" && r.res.spawned === 2 && sp.waves === 1 && sp.totalSpawned === 2, got.join(" "));
}
sec("2. AGAINST THE WHOLE SEARCH");
{
    let bad = 0, places = 0, longest = 0, most = 0, whole = 0;
    for (let k = 0; k < 40; k++) {
        const share = [0.001, 0.004, 0.02, 0.3][k % 4], w = land(k, share), cx = k * 7 - 100, cz = 50 - k * 3, a = [], b = [];
        w.reads = 0; const all = spawnCaveDwellers(w, (...p) => { a.push(p.join()); return p[0] % 3 !== 0; }, { ...O, cx, cz }); whole = Math.max(whole, w.reads);
        const sp = new CaveDwellerSpawner(w, (...p) => { b.push(p.join()); return p[0] % 3 !== 0; }, O); sp.setCenter(cx, cz); sp.tick(1); const r = wave(sp, w, 18001, () => sp.setCenter(999, 999));   // the camera moves on: the search does not
        if (at(all.points) !== at(r.res.points) || a.join(" ") !== b.join(" ") || all.spawned !== r.res.spawned) bad++; places += all.points.length; longest = Math.max(longest, r.n); most = Math.max(most, r.most);
    }
    ok("!! 40 lands, dry of caves to full of them: the same places, the same dwellers, in the same order, also when the camera moves on and when some are refused", bad === 0 && places > 100, `${bad} differ, ${places} places`);
    ok("!! no tick reads more than a fiftieth of what the whole search reads, and a search is over in 103 ticks at most", most * 50 <= whole && longest === 103, `${most} against ${whole} reads; ${longest} ticks`);
}
sec("3. WHILE IT GOES ON");
{
    const dig = () => { const w = land(0, 0); for (const [x, z] of [[-30, 0], [0, 0], [30, 0]]) for (let y = 8; y < 11; y++) w.set(x, y, z, 0); return w; };
    const run = (change) => { const w = dig(), got = [], sp = new CaveDwellerSpawner(w, (...p) => { got.push(p.join()); }, O); sp.tick(1); wave(sp, w, 18001, (n) => { if (n === 100) change(w); }); return got.join(" "); };
    ok("!! a place that was filled in while the search went on is not used, nor one whose floor or roof was dug away; the next one is", run(() => {}) === "-30,8,0 0,8,0" && run((w) => w.set(-30, 8, 0, 1)) === "0,8,0 30,8,0" && run((w) => w.set(-30, 7, 0, 0)) === "0,8,0 30,8,0" && run((w) => { for (let y = 11; y <= 20; y++) w.set(-30, y, 0, 0); }) === "0,8,0 30,8,0");
    const w = dig(), got = [], sp = new CaveDwellerSpawner(w, (...p) => { got.push(p.join()); }, O); sp.tick(1); sp.tick(18001); sp.enabled = false; for (let i = 0; i < 200; i++) sp.tick(18002 + i); sp.enabled = true; for (let i = 0; i < 200; i++) sp.tick(18300 + i);
    ok("!! switched off in the middle of a search, it stops, and does not go on with the old one when switched on", got.length === 0 && sp.waves === 1);
    wave(sp, w, 36001); ok("the next wave comes 18 s after the start of the last one", got.length === 2 && sp.waves === 2);
    sp.tick(54000); const before = sp.waves; sp.tick(54001); ok("!! also after a search that ran to its end: from its start, not from its end", before === 2 && sp.waves === 3);
    const edge = land(0, 0), there = []; for (const x of [50, 62]) for (let y = 8; y < 11; y++) edge.set(x, y, 0, 0); const e = new CaveDwellerSpawner(edge, (...p) => { there.push(p.join()); }, O); e.setCenter(50, 0); e.tick(1); wave(e, edge, 18001);
    ok("!! no dweller where the land is not loaded, whatever a block there reads as", there.join(" ") === "50,8,0", there.join(" "));
    const none = new CaveDwellerSpawner({}, () => true, O); none.tick(1); ok("a world that cannot be read gives an empty wave, not an error", none.tick(18001)?.found === 0 && spawnCaveDwellers(null, () => true).found === 0 && findCaveSpawns(() => 1, { x0: 0, x1: 3, z0: 0, z1: 3, yMax: 9 }).length === 0);
}
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`);
process.exit(fails ? 1 : 0);
