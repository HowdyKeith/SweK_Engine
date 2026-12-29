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
// AND FOR THE LIMIT, ON 2026-12-28 (reds, all in section 4): the nearest leaves 3    80 is far 1    a wave is sent although it is full 1    the budget alone counts 3    nobody leaves 4    one too many leaves 6
//   the dead are counted, the far ones make no room: the gate throws      the distance is asked in x only: 0 AT FIRST; one of the far ones is off in z now: 1
//   a refused one is remembered: 0, AND STAYS 0: it is forgotten the next time anybody counts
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
sec("4. HOW MANY MAY LIVE AT ONCE");
{
    // full of caves; a dweller is { x, z }, and `gone` holds those that were killed or left
    const set = (max, spawn) => { const w = land(3, 0.3), all = [], gone = new Set(), left = []; let t = 1; const sp = new CaveDwellerSpawner(w, spawn || ((x, y, z) => { const d = { x, z }; all.push(d); return d; }), { ...O, max, farOff: 80, whereIs: (d) => (gone.has(d) ? null : d), leave: (d) => { gone.add(d); left.push(d); } }); sp.tick(t);
        const go = (n) => { let most = 0, res = null; for (let i = 0; i < n; i++) { t += 18000; for (let k = 0; k < 103; k++) { res = sp.tick(t + k * 16) || res; most = Math.max(most, all.filter((d) => !gone.has(d)).length); } } return { most, res }; };
        return { w, sp, all, gone, left, go, live: () => all.filter((d) => !gone.has(d)) }; };
    const a = set(12); a.go(6); const six = a.live().length, waves = a.sp.waves; a.w.reads = 0; a.go(20);
    ok("!! two a wave up to 12, then none: no more come, none leave, and the land is not searched for nothing", six === 12 && a.all.length === 12 && a.left.length === 0 && a.sp.waves === waves && a.w.reads === 0, `${a.all.length} came, ${a.w.reads} reads once full`);
    a.gone.add(a.all[0]); a.gone.add(a.all[5]); a.gone.add(a.all[7]); a.go(1); const eleven = a.live().length; a.go(1);
    ok("!! three killed: two come in the next wave, one in the wave after, and it is 12 again", eleven === 11 && a.live().length === 12 && a.all.length === 15, `${eleven}, then ${a.live().length}`);
    const f = set(12); f.go(6); const old = f.live(); old.forEach((d, i) => { d.x = i === 1 ? 0 : i < 3 ? 100 + i : 0; d.z = i === 1 ? -101 : 0; }); const m = f.go(1), first = f.left.slice(); f.go(5);
    ok("!! full, with three far off: the farthest leave as new ones come, one for one, and the near nine stay", first.length === 2 && first[0] === old[2] && first[1] === old[1] && f.left.length === 3 && f.left[2] === old[0] && f.live().length === 12 && old.slice(3).every((d) => !f.gone.has(d)), `${f.left.length} left, ${f.live().length} live, ${m.res.spawned} came`);
    const e = set(12); e.go(6); e.live().forEach((d, i) => { d.x = i ? 0 : 80; d.z = 0; }); e.go(2); const at80 = e.left.length; e.all[0].x = 80.5; e.go(1); ok("!! 80 blocks off is near still, a little more is far", at80 === 0 && e.left.length === 1 && e.left[0] === e.all[0]);
    const g = set(12); g.go(3); g.live().forEach((d) => { d.x = 500; }); g.go(3); const kept = g.left.length; g.go(1); ok("!! the far ones stay as long as there is room for all", kept === 0 && g.left.length === 2 && g.live().length === 12);
    const mv = set(12); mv.go(6); mv.sp.setCenter(-200, 300); mv.go(6); ok("!! the player walks away: 12 live, all of them round the new place", mv.live().length === 12 && mv.live().every((d) => Math.abs(d.x + 200) <= 40 && Math.abs(d.z - 300) <= 40) && mv.left.length === 12);
    const no = set(12, () => false); no.go(3); ok("a dweller that could not be made is not counted", no.sp.totalSpawned === 0 && no.sp.waves === 3);
    const u = set(undefined); u.go(10); ok("with no limit given, none is kept to", u.all.length === 20 && u.left.length === 0);
    const main = (await import("node:fs")).readFileSync(new URL("../../main.js", import.meta.url), "utf8"), call = main.slice(main.indexOf("const caveDwellerSpawner = new"), main.indexOf("window.caveDwellerSpawner = caveDwellerSpawner"));
    ok("!! the engine page asks for 12 and 80, hands over the bot itself, and asks the bot manager who lives and to take one out", /max: 12, farOff: 80/.test(call) && /spawn\(\{ x, y, z, kind: "bot_grunt" \}\) \|\| false/.test(call) && /whereIs: \(bot\) => \(botManager\.bots\.get\(bot\.entityId\) === bot/.test(call) && /leave: \(bot\) => botManager\.despawn\(bot\.entityId\)/.test(call));
}
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`);
process.exit(fails ? 1 : 0);
