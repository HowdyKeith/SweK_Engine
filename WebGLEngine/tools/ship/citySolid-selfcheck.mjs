// WebGLEngine/tools/ship/citySolid-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). (~2 s)
//
// Run: node tools/ship/citySolid-selfcheck.mjs
//
// The gate for render/citySolid.mjs: the buildings under the bomber are solid. A tower is put in the way of a real fight (brain/bomberFight.mjs), and the same fight is flown without it.
// NOT GRADED: how an explosion looks, and that pilots keep clear of buildings: they do not see them.
"use strict";
import * as S from "../../render/citySolid.mjs"; import * as BF from "../../brain/bomberFight.mjs"; import * as A from "../../brain/dogfightArena.mjs";
let failed = 0;
const ok = (name, cond, detail = "") => { if (cond) console.log("  pass  " + name); else { failed++; console.log("  FAIL  " + name + "   " + detail); } }, near = (a, b, e = 0.01) => Math.abs(a - b) <= e;
/** A box from x0,z0 to x1,z1, h high, as triangles (y up). */
const box = (x0, z0, x1, z1, h) => { const v = [], q = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d); q([x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0]); for (const [a, b, c, d] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) q([a, 0, b], [a, h, b], [c, h, d], [c, 0, d]); return { pos: new Float32Array(v) }; };
console.log("citySolid-selfcheck"); console.log(" 1 the map of heights");
const R = S.roofs([box(100, -230, 140, -200, 80), box(-50, 10, -40, 20, 9)], 400);
ok("over a building its roof, beside it nothing, outside nothing", near(R.top(120, -215), 80) && near(R.top(-45, 15), 9) && R.top(90, -215) === 0 && R.top(120, 215) === 0 && R.top(5000, 0) === 0);
ok("a roof has no holes in it", (() => { for (let x = 102; x < 138; x += 0.7) for (let z = -228; z < -202; z += 0.7) if (!near(R.top(x, z), 80)) return false; return true; })());
const slope = S.roofs([{ pos: new Float32Array([0, 0, 0, 0, 0, 40, 40, 20, 0]), index: new Uint32Array([0, 1, 2]) }], 60); ok("a sloping roof slopes, and a mesh with an index is read by it", near(slope.top(10, 5), 5, 0.6) && near(slope.top(30, 5), 15, 0.6));
ok("a big city is looked at more coarsely, not with more memory", S.roofs([], 6000).at.length <= S.MOST_CELLS * 1.01 && S.roofs([], 6000).cell === 4);
console.log(" 2 what flies into it");
const m = S.meets(R, [120, 0, 40], [120, 400, 40]); ok("*** north in the fight is -z in the city: a shot north meets the tower at its near wall ***", m && near(m.point[1], 200, R.cell), JSON.stringify(m)); ok("over it, beside it and south of it nothing is met", !S.meets(R, [120, 0, 81], [120, 400, 81]) && !S.meets(R, [80, 0, 40], [80, 400, 40]) && !S.meets(R, [120, 0, 40], [120, -400, 40]));
ok("a fast shot does not jump over a thin wall", (() => { const T = S.roofs([box(-50, -51.6, 50, -50, 30)], 200); return !!S.meets(T, [3, 0, 10], [3, 190, 10]); })());
const fight = () => BF.build(3, "beam", {}).arena, plain = fight(); for (let i = 0; i < 400; i++) A.stepArena(plain); const path3 = fight(), ways = []; for (let i = 0; i < 400; i++) { A.stepArena(path3); ways.push([...path3.crafts[0].state.pos]); }
const empty = S.roofs([], 1500), free = fight(); for (let i = 0; i < 400; i++) { A.stepArena(free); S.strike(empty, free); } ok("with nothing standing the fight is the same to the last digit", JSON.stringify(free.crafts.map((c) => [c.status, c.state.pos, c.taken])) === JSON.stringify(plain.crafts.map((c) => [c.status, c.state.pos, c.taken])) && free.rounds.length === plain.rounds.length);
const w = ways[250], tower = S.roofs([box(w[0] - 15, -w[1] - 15, w[0] + 15, -w[1] + 15, 900)], 1500), hit = fight(); let when = -1, seen = null, after = 0; for (let i = 0; i < 400 && !hit.done; i++) { A.stepArena(hit); const out = S.strike(tower, hit, { name: () => "Tall Tower" }); if (when < 0 && out.some((o) => o.craft === hit.crafts[0].id)) { when = i; seen = hit.events.find((e) => e.type === "ended" && e.craft === hit.crafts[0].id); after = hit.done; } }
ok("*** the bomber flies into a tower that stands in its way: crashed, and the log says into what ***", when > 150 && when <= 250 && hit.crafts[0].status === "crashed" && seen && seen.status === "flew into Tall Tower", JSON.stringify([when, hit.crafts[0].status, seen]));
ok("  ...at its wing or its nose, before its middle is there", when < 250); ok("  ...and the fight is over at once, won by those still flying", after === true && hit.over === "one team left flying" && BF.tally(hit).winner === "fighters", JSON.stringify([after, hit.over, BF.tally(hit).winner]));
{ const a = { dt: 1 / 60, t: 1, events: [], done: false, crafts: [], rounds: [{ pos: [120, 203, 40], vel: [0, 600, 0] }, { pos: [120, 203, 90], vel: [0, 600, 0] }] }, out = S.strike(R, a); ok("a shot stops at the wall and the one over the roof flies on", a.rounds.length === 1 && a.rounds[0].pos[2] === 90 && out.length === 1 && out[0].craft === undefined); }
console.log(" 3 bombs");
{ const b = S.letGo({ state: { pos: [120, -180, 500], vel: [0, 45, 0] } }), dt = 1 / 60; let h = null, n = 0; while (!(h = S.fall(R, b, dt)) && n < 5000) n++; const t = n * dt, want = Math.sqrt(2 * 497 / S.G); ok("let go at 500 m it falls to the ground as long as it should and as far on", h && h.ground && near(t, want, 0.05) && near(h.point[1], -180 + 45 * want, 3) && h.point[2] === 0, JSON.stringify([t, want, h])); }
{ const soup = [box(100, -230, 140, -200, 80)], Q = S.roofs(soup, 400), b = S.letGo({ state: { pos: [120, 215, 300], vel: [0, 0, 0] } }); let h = null; while (!(h = S.fall(Q, b, 1 / 60))); ok("over a building it stops at the roof", !h.ground && near(h.point[2], 80, 2), JSON.stringify(h)); S.dent(Q, soup, h.point); ok("*** the roof is lower there, in the middle most, and not beyond the blast ***", near(Q.top(120, -215), h.point[2] - S.DEEP, 1) && Q.top(120 + S.BLAST * 0.7, -215) > Q.top(120, -215) + 3 && near(Q.top(138.5, -201.5), 80), JSON.stringify([Q.top(120, -215), Q.top(131, -215)]));
  const small = [box(-5, -5, 5, 5, 9)], q = S.roofs(small, 100); ok("a small house is flattened, in the picture too, and never below the ground", S.dent(q, small, [0, 0, 9]) > 0 && q.top(0, 0) === 0.5 && Math.min(...small[0].pos.filter((_, i) => i % 3 === 1)) === 0 && Math.max(...small[0].pos.filter((_, i) => i % 3 === 1)) < 4); }
console.log(failed ? `citySolid-selfcheck: ${failed} FAILED` : "citySolid-selfcheck: all checks pass"); process.exit(failed ? 1 : 0);
