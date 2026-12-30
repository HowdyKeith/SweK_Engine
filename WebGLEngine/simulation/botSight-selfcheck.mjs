// WebGLEngine/simulation/botSight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node simulation/botSight-selfcheck.mjs   (about 2 s, no browser)
//
// *** YOU CAN HIDE FROM A BOT. *** The straight line of simulation/botSight.mjs against one that goes in tiny steps; then real bots (simulation/BotManager.js) on worlds with a wall, a hill, a tree and a mesh, against a clock and dice of our own: who sees whom,
// who shoots, how often it hits, where it looks when you are gone, and that being shot turns it round.
//
// NOT HERE: how it feels to play; the bots of the WAD arena and of Counter-Strike, which had a line of sight already (simulation/arenaBot.js, simulation/CSBot.js).
//
// SABOTAGES (2026-12-30, 48, one change each in a copy of the tree; every one red). The line: a cell too few or too many, water or lava in the way, trunks not, the mesh not or without an end, the nearest side taken wrongly, only the head or never the head
//   looked for, nobody ever hidden. The bot: the distance alone as before, turrets and planes that look ahead only, blind close by, shooting at whoever is gone, going back to its rounds at once, warned again each time, knowing where you are when it looks and
//   does not see, not turning, never giving up, not told or not turned when it is shot. Its shots: every one a hit, no matter how far or how fast you run, a jump taken for a run, a giant missed, at the head behind a beam, the line 1.5 too high as it was.
//   At first three passed: lost sight of before it was sure, the part it shoots at, and how tall you are; section 2 and 3 have rows for them now.
"use strict";
import { clearBetween, eyeOf, seenPart, inView, hitChance, NEAR, VIEW, LOOK_MS, LOSE_MS, SEARCH_MS, AROUND_MS } from "./botSight.mjs";
import { BotManager } from "./BotManager.js";
import { FPSShooter } from "./FPSShooter.js";
import { VoxelWorld } from "../world/world.js";

let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = console.log, quiet = (f) => { console.log = () => {}; try { return f(); } finally { console.log = say; } };
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const realRandom = Math.random, realNow = performance.now.bind(performance); let clock = 1000; Math.random = rnd; performance.now = () => clock; globalThis.window ??= {};
console.log("botSight-selfcheck -- you can hide from a bot\n");

/** A floor whose top is at y = 10, and whatever `solid` adds. */
const flat = (solid = () => 0, more = {}) => ({ chunkHeight: 64, _heightAt: () => 10, voxelAt: (x, y, z) => (y < 10 ? 1 : solid(x, y, z)), isAir(x, y, z) { return !this.voxelAt(x, y, z); }, ...more });

console.log("1. *** THE STRAIGHT LINE ***");
{ let same = 0, blocked = 0, bad = ""; const N = 3000; for (let i = 0; i < N; i++) {
    const cells = new Set(); for (let k = 0; k < 60; k++) cells.add([0, 1, 2].map(() => Math.floor(rnd() * 9) - 4).join()); const w = { voxelAt: (x, y, z) => (cells.has([x, y, z].join()) ? 1 : 0) }, p = () => ({ x: rnd() * 9 - 4, y: rnd() * 9 - 4, z: rnd() * 9 - 4 });
    const a = p(), b = p(), at = (o) => [o.x, o.y, o.z].map(Math.floor).join(), ends = [at(a), at(b)]; let free = true; for (let t = 0; t <= 4000 && free; t++) { const q = at({ x: a.x + (b.x - a.x) * t / 4000, y: a.y + (b.y - a.y) * t / 4000, z: a.z + (b.z - a.z) * t / 4000 }); if (!ends.includes(q) && cells.has(q)) free = false; }
    if (clearBetween(w, a, b) === free) same++; else bad ||= JSON.stringify([a, b]); if (!free) blocked++; }
  ok("!! *** it is the line that goes in 4,000 steps, for 3,000 pairs of points among loose blocks ***", same >= N - 3 && blocked > 500 && blocked < N - 500, `${same} of ${N} alike, ${blocked} blocked${same < N ? ", first: " + bad : ""}`);
  const A = { x: 0.5, y: 11.5, z: 0.5 }, B = { x: 10.5, y: 11.5, z: 0.5 }, wall = (v) => flat((x) => (x === 5 ? v : 0));
  ok("!! stone, a wall and glass are in the way; water, running water and lava are not, as for your own shots", !clearBetween(wall(1), A, B) && !clearBetween(wall(50), A, B) && [10, 11, 12, 0].every((v) => clearBetween(wall(v), A, B)));
  ok("!! *** a tree's trunk is in the way ***, and one beside the line is not", !clearBetween(flat(undefined, { trunkAt: (x, y, z) => x === 5 && z === 0 }), A, B) && clearBetween(flat(undefined, { trunkAt: (x, y, z) => x === 5 && z === 1 }), A, B));
  const mesh = (t) => ({ colliderBVH: { raycastFirst: (x, y, z, dx, dy, dz, max) => (t < max && Math.abs(dx - 1) < 1e-9 ? { t } : null) } });
  ok("!! a wall of triangles is in the way, one behind you is not", !clearBetween(mesh(5), A, B) && clearBetween(mesh(10.2), A, B));
  ok("the cells of the two ends do not count, and a world that says nothing hides nobody", clearBetween(flat((x) => (x === 0 || x === 10 ? 1 : 0)), A, B) && clearBetween({}, A, B) && clearBetween(null, A, B) && clearBetween(flat(), A, A)); }
{ const eye = { x: 0.5, y: 11.6, z: 0.5 }, you = { x: 12.5, y: 11.7, z: 0.5 }, low = flat((x, y) => (x === 11 && y < 11 ? 1 : 0)), high = flat((x, y) => (x === 11 && y < 12 ? 1 : 0)), roof = flat((x, y) => (x === 6 && y === 11 ? 1 : 0));
  ok("!! behind a wall one block high your head shows; behind two, nothing; under a beam it is your legs", seenPart(low, eye, you)?.y === you.y && seenPart(high, eye, you) === null && seenPart(roof, { ...eye, y: 10.6 }, you)?.y < 11);
  ok("a big bot's eyes are up, and under a low roof only as high as there is room", eyeOf(flat(), 0, 10, 0, 2).y === 13.2 && eyeOf(flat((x, y) => (y >= 12 ? 1 : 0)), 0, 10, 0, 2).y < 12 && Math.abs(eyeOf(flat(), 0, 10, 0, 0.5).y - 10.8) < 1e-9);
  ok("in view: ahead and to the sides, not behind", inView(0, 0, 5) && inView(0, 5, 0) && inView(0, -5, 0) && !inView(0, 0.5, -5) && inView(Math.PI, 0.5, -5) && inView(Math.PI / 2, 5, 0) && !inView(Math.PI / 2, -5, 0)); }

console.log("\n2. *** A REAL BOT ***");
const stage = (world, { kind = "bot_grunt", x = 0.5, z = 0.5, yaw = 0, you = [0.5, 12.5] } = {}) => {
    let id = 0; const cam = { position: { x: you[0], y: 11.7, z: you[1] }, _eyeHeight: 1.7 }, hurt = [], fps = { camera: cam, active: true, takeDamage: (n) => hurt.push(n), registerEnemy() {}, unregisterEnemy() {} };
    const bm = quiet(() => new BotManager({ router: { exec: () => ({ ok: true, id: ++id }) }, world, fpsShooter: fps })); const bot = quiet(() => bm.spawn({ x, z, y: 11, kind })); bot.yaw = yaw; bot.patrolTargetX = x; bot.patrolTargetZ = z;
    const run = (s, each) => { for (let f = 0; f < s * 30; f++) { clock += 1000 / 30; bm.tick(1 / 30); each?.(f / 30); } }; return { bm, bot, cam, hurt, fps, run }; };
{ const open = stage(flat()); open.run(8); const hidden = stage(flat((x, y, z) => (z === 6 && y < 14 ? 1 : 0))); let seen = 0; hidden.bot.patrolTargetX = 0.5; const states = new Set(); hidden.run(1.4, () => { states.add(hidden.bot.state); if (hidden.bot.sees) seen++; });
  ok("!! *** it sees you over open ground and shoots; behind a wall you are not there ***", open.bot.state === "engage" && open.hurt.length > 2 && hidden.hurt.length === 0 && seen === 0 && !states.has("alert"), `${open.hurt.length} hits in 8 s; behind the wall: ${[...states]}`); }
{ const back = stage(flat(), { yaw: Math.PI }); let first = null; back.run(1.4, (t) => { if (back.bot.sees) first ??= t; }); const near = stage(flat(), { yaw: Math.PI, you: [0.5, NEAR] }); near.run(0.5);
  ok("!! it does not see behind its back, except close by", first === null && near.bot.state === "alert"); 
  const t = stage(flat(), { kind: "bot_turret", yaw: Math.PI }), p = stage(flat(), { kind: "bot_plane", yaw: Math.PI }); t.run(0.5); p.run(0.5); ok("a turret and a plane look all round", t.bot.state === "alert" && p.bot.state === "alert");
  const s = stage(flat(), { yaw: Math.PI }); s.bm.hurt(s.bot.entityId); const turned = Math.abs(Math.sin(s.bot.yaw)) < 1e-6 && Math.cos(s.bot.yaw) > 0.99; s.run(0.4);
  ok("!! *** shoot it in the back and it turns round and comes for you ***", turned && s.bot.state === "engage", s.bot.state);
  let told = 0; quiet(() => { const f = Object.create(FPSShooter.prototype); f._enemies = new Map([[3, { hp: 5, maxHp: 5 }]]); f.botManager = { hurt: (i) => { told = i; } }; f._getEntityPos = () => null; f._damageEnemy(3, 1); }); ok("...the shooter tells it", told === 3); }
{ // a wall with an end: you step behind it, and then run away where it cannot see
  const wall = flat((x, y, z) => (z >= 8 && z < 9 && x > -30 && x < 4 && y < 14 ? 1 : 0)), a = stage(wall, { you: [9.5, 14.5], yaw: 0.6 }); a.run(3); const fought = a.bot.state; a.cam.position.x = 0.5; a.cam.position.z = 12.5; const before = a.bm._counters.shots; a.run(0.2); a.run(0.6); const lost = a.bot.state, shots = a.bm._counters.shots - before;
  a.cam.position.x = -20; a.cam.position.z = 30; let closest = 99, look = new Set(), knew = false; a.run(24, () => { if (a.bot.state !== "search") return; closest = Math.min(closest, Math.hypot(a.bot.x - 9.5, a.bot.z - 14.5)); if (a.bot.aroundMs) look.add(Math.round(a.bot.yaw)); if (a.bot.last && a.bot.last.x !== 9.5) knew = true; });
  ok("!! *** step behind a wall and it stops shooting, goes where it saw you last, looks round and gives up ***", fought === "engage" && lost === "search" && shots <= 1 && closest < 2.1 && look.size >= 4 && !knew && a.bot.state === "patrol", `${fought}, ${lost}, ${shots} shots, ${closest.toFixed(1)} blocks from the place, ${look.size} ways, ${a.bot.state}`);
  const b = stage(wall, { you: [9.5, 14.5], yaw: 0.6 }); b.run(3); b.cam.position.x = 0.5; b.run(0.8); const s = b.bot.state; b.cam.position.x = 9.5; b.run(0.3); ok("come out again and it is after you at once, with no second warning", s === "search" && b.bot.state === "engage", `${s}, ${b.bot.state}`);
  const g = stage(wall, { you: [9.5, 14.5], yaw: 0.6 }); g.run(1.2); const saw = g.bot.state; g.cam.position.x = 0.5; g.run(1.2); ok("gone before it was sure of you: it goes and looks all the same", saw === "alert" && g.bot.state === "search", `${saw}, ${g.bot.state}`);
  const c = stage(wall, { you: [9.5, 14.5], yaw: 0.6 }); c.run(3); c.fps.active = false; c.run(0.6); c.run(20); ok("you leave the game: it goes back to its rounds", c.bot.state === "patrol" && c.bot.last === null, c.bot.state);
  { const e = Math.acos(VIEW), at = (q) => inView(0, 5 * Math.sin(q), 5 * Math.cos(q)); ok("!! its view ends 100 degrees to each side", Math.abs(e * 180 / Math.PI - 100) < 1e-9 && at(e - 0.01) && at(0.01 - e) && !at(e + 0.01) && !at(-e - 0.01)); }
  { const dice = seed, k = stage(wall, { you: [9.5, 14.5], yaw: 0.6 }), F = 1000 / 30 + 1e-6, gaps = []; let was = 0; k.run(3, () => { if (k.bot.lookMs !== was) { was = k.bot.lookMs; gaps.push(was - clock); } }); const until = (f) => { const t = clock; for (let i = 0; i < 1200 && !f(); i++) k.run(1 / 30); return clock - t; };
    k.cam.position.x = 0.5; const lost = until(() => k.bot.state === "search"); k.bot.last = { x: 900, y: 11, z: 900 }; k.cam.position.x = -500; const far = until(() => k.bot.aroundMs), round = until(() => k.bot.state === "patrol");
    ok("!! it looks about eight times a second, at moments of its own", gaps.length > 15 && gaps.every((g) => g >= 0.8 * LOOK_MS - 1e-6 && g <= 1.2 * LOOK_MS + 1e-6) && new Set(gaps).size > 10 && LOOK_MS === 120, `${gaps.length} looks`);
    ok("!! out of sight for a third of a second and it has lost you", LOSE_MS === 300 && lost > LOSE_MS - 1.2 * LOOK_MS - F && lost <= LOSE_MS + 2 * F, lost.toFixed(0) + " ms");
    ok("!! a place it cannot get to it gives up after twelve seconds, looks round for four, and goes back to its rounds", SEARCH_MS === 12000 && AROUND_MS === 4000 && Math.abs(far - SEARCH_MS) <= 2 * F && Math.abs(round - AROUND_MS) <= 2 * F, `${far.toFixed(0)}, ${round.toFixed(0)} ms`); seed = dice; }
  const d = stage(wall, { kind: "bot_turret", you: [9.5, 14.5] }); d.run(3); d.cam.position.x = 0.5; d.run(3); const at = d.bot.state; d.run(3); ok("a turret looks round from where it stands", at === "search" && d.bot.x === 0.5 && d.bot.state !== "search", `${at}, ${d.bot.state}`); }

{ const grid = flat(undefined, { _heightAt: (x, z) => (Number.isInteger(x) && Number.isInteger(z) ? 10 : NaN) }), put = (w) => { const s = stage(w); return quiet(() => s.bm.spawn({ x: 3.5, z: 2.25, kind: "bot_turret" })).y; };
  ok("!! *** put down between whole blocks a bot stands on the ground, though the engine knows heights at whole blocks alone ***", put(grid) === 11 && put({ _heightAt: grid._heightAt }) === 11 && put({}) === 6, `${put(grid)} ${put({ _heightAt: grid._heightAt })} ${put({})}`); }

console.log("\n3. *** HOW WELL IT SHOOTS ***");
{ const rate = (o, h = 1.7, v = [0, 0]) => { const s = stage(flat(), o); s.cam._eyeHeight = h; let n = 0, hits = 0; for (let i = 0; i < 1500; i++) { s.hurt.length = 0; s.bm._botFire(s.bot, { x: o.you[0], y: 11.7, z: o.you[1], h, vx: v[0], vz: v[1] }); n++; hits += s.hurt.length; } return hits / n; };
  const near = rate({ you: [0.5, 3.5] }), far = rate({ you: [0.5, 18.5] }), across = rate({ you: [0.5, 10.5] }, 1.7, [7, 0]), to = rate({ you: [0.5, 10.5] }, 1.7, [0, -7]), sniper = rate({ kind: "bot_sniper", you: [0.5, 18.5] }), giant = rate({ kind: "bot_tank", you: [0.5, 30.5] }, 8);
  ok("!! *** close by it hits four times in five, at the end of its range one in two, and seldom somebody who runs across ***", Math.abs(near - 0.8) < 0.04 && Math.abs(far - 0.55) < 0.05 && across < to - 0.2, `${[near, far, across, to].map((v) => (v * 100).toFixed(0) + "%").join(" ")}`);
  ok("!! a sniper hits more, and nobody misses a giant", sniper > far + 0.2 && giant === 1, `${(sniper * 100).toFixed(0)}% ${giant * 100}%`); ok("however hard it is, some shots hit", hitChance({ dist: 18, range: 18, across: 50 }) > 0.3 && hitChance({ dist: 90, range: 18, across: 50 }) > 0.3);
  const s = stage(flat(), { you: [0.5, 14.5] }), at = []; s.run(3); s.cam.position.z = 11.5; let v = 0; s.run(1, (t) => { s.cam.position.x += 7 / 30; v = Math.max(v, Math.hypot(s.bm._playerV.x, s.bm._playerV.z)); }); s.cam.position.x += 500; s.run(0.1); ok("it reads how fast you run from where you are, and a jump to another place is no run", v > 6 && v < 7.1 && Math.hypot(s.bm._playerV.x, s.bm._playerV.z) < 7, v.toFixed(1));
  const p = stage(flat(), { you: [0.5, 8.5] }), dots = []; p.bm.particles = { spawn: (o) => dots.push(o) }; let missed = 0, off = 9; for (let i = 0; i < 300; i++) { dots.length = 0; p.hurt.length = 0; p.bm._botFire(p.bot, { x: 0.5, y: 11.7, z: 8.5, h: 1.7 }); const end = dots.at(-1); if (!p.hurt.length) { missed++; off = Math.min(off, Math.abs(end.x - 0.5)); } else if (Math.abs(end.x - 0.5) > 0.01) off = -1; }
  ok("!! you see it miss: the shot goes past you, and one that hits goes to you", missed > 40 && off > 0.6, `${missed} misses, none nearer than ${off.toFixed(2)}`);
  { const low = flat((x, y, z) => (z === 6 && y < 11 ? 1 : 0)), beam = flat((x, y, z) => (z === 6 && y > 10 && y < 14 ? 1 : 0)), ends = (w, h) => { const q = stage(w, { you: [0.5, 12.5] }), last = []; q.cam._eyeHeight = h; q.cam.position.y = 10 + h; q.bm.particles = { spawn: (o) => (q.dot = o) }; const was = q.bm._botFire; q.bm._botFire = function (...a2) { const n = q.hurt.length; was.apply(this, a2); if (q.hurt.length > n) last.push(q.dot.y); }; q.run(9); return last; };
    const head = ends(low, 1.7), legs = ends(beam, 1.7), tall = ends(low, 8); ok("!! it shoots at what shows: your head over a low wall, your legs under a beam, and a giant at its height without a miss", head.length > 0 && legs.length > 0 && Math.min(...head) > 11.5 && Math.max(...legs) < 11.5 && tall.length >= 5 && Math.min(...tall) > 15, `${head[0]?.toFixed(1)} ${legs[0]?.toFixed(1)} ${tall[0]?.toFixed(1)}, ${tall.length} hits on the giant`); }
  const k = stage(flat(), { kind: "bot_kaiju_sky", you: [0.5, 10.5] }); k.bm.particles = { spawn() {} }; let kh = 0; const wide = []; k.bm._fireKaijuAttack = (b, at2) => wide.push(Math.abs(at2.x - 0.5)); for (let i = 0; i < 400; i++) k.bm._botFire(k.bot, { x: 0.5, y: 11.7, z: 10.5, h: 1.7 }); kh = k.hurt.length; ok("...the small kaiju too", kh > 200 && kh < 380 && wide.filter((w) => w > 0.5).length === 400 - kh, `${kh} of 400`); }
{ const f = Object.create(FPSShooter.prototype); f.world = flat(undefined, { trunkAt: (x, y, z) => z === 5 && x === 0 }); f._bulletPenMs = 0; const h = f._raycastVoxelHit({ x: 0.5, y: 11.7, z: 0.5 }, { x: 0, y: 0, z: 1 }, 20); ok("!! fair is fair: your own shots stop at a trunk as well, and do not break it", h?.z === 5 && h.breakable === false); }

console.log("\n4. *** ON THE ENGINE'S OWN LAND ***");
{ const w = quiet(() => { const l = new VoxelWorld(); for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) l.chunks.set(`${x},${z}`, l.generateChunk(x, z)); return l; }), top = (x, z) => { for (let y = w.chunkHeight - 1; y >= 0; y--) if (w.voxelAt(x, y, z)) return y + 1; return 0; }, lim = 3 * w.chunkSize - 1;
  let pairs = 0, hid = 0; const p = () => { const x = Math.floor((rnd() * 2 - 1) * lim), z = Math.floor((rnd() * 2 - 1) * lim); return { x: x + 0.5, y: top(x, z), z: z + 0.5 }; }; let ms = 0, looks = 0;
  while (pairs < 400) { const a = p(), b = p(), d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 25 || d < 5) continue; pairs++; const t = realNow(); const part = seenPart(w, eyeOf(w, a.x, a.y, a.z), { x: b.x, y: b.y + 1.7, z: b.z }); ms += realNow() - t; looks++; if (!part) hid++; }
  ok("!! *** the hills hide you: of 400 places in range of a bot, many cannot be seen from where it stands, and many can ***", hid > 40 && hid < 360, `${hid} hidden`); console.log(`  ....  ${(ms / looks * 1000).toFixed(1)} millionths of a second a look`); }
Math.random = realRandom; performance.now = realNow;
console.log(`\nbotSight-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
