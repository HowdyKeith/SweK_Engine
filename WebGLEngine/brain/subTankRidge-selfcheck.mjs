#!/usr/bin/env node
// WebGLEngine/brain/subTankRidge-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subTankRidge-selfcheck.mjs
// FOLLOW-UP 46 of brain/SUB_FIELD_NAV_WIP.md: the ridge of the Sub Aquarium, the depth held off it, the touch, the ice rule, the tank and its couriers over it (render/subAquariumSim.mjs setRidge, brain/subTankNav.mjs floor and iceLook), and how the page draws it (render/subTankRidgeView.mjs).
// SABOTAGES (2026-12-23, 27, each in a copy, restored and compared by checksum; all red): K1 a crest above its number, K2 the ridge stops half way: the crossing | K3 look 0 still held, K4 no goal rule, K5 looks past the goal, K6 pitch adds nothing, K7 the look not round the berg, K8 islands blocked: section 2 |
//   K11 a touch is no loss, K12 wanderers not held, K13 the panel shows the wish, K14 boats left inside the ridge, K15 boats started under it, K16 a new sea keeps the old ridge, K17 a survey over it, K18 it outlives its sea, K25 losses not counted: section 3 | K9 goals under it, K10 the ice rule not in the plan: section 4 |
//   K20 the mesh upside down, K21 faces down, K22 the flat floor in it, K23 the skyline deepest, K24 the line at y 0, K27 its foot in another colour than the flat floor's: section 5 | K19 the couriers not told the floor, K26 the ice rule not handed on: no row of their own at first; the two rows on 24 couriers were written for them
//   2026-12-24, four more for FOLLOW-UP 47's helpers, all red: K28 ships count for the pass, K29 a shoal read a step late, K30 the goal's room forgotten, K31 no water over the boat.
// The page itself is driven in tools/ship/subAquariumPage-selfcheck.mjs; the registered run is tools/ship/subTankRidgeStudy.mjs.
"use strict";
import fs from "node:fs";
import * as R from "./subTankRidge.mjs";
import * as V from "../render/subTankRidgeView.mjs";
import * as TN from "./subTankNav.mjs";
import * as SM from "../physics/mechanics/subModel6dof.mjs";
import { createTank } from "../render/subAquariumSim.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

console.log("\n1. the ridge");
{
    const rs = Array.from({ length: 200 }, (_, i) => R.tankRidge(46001 + i)), ys = [0, 60, 150, 240, 300], topOf = (r, y) => { let d = 99; for (let x = 0; x <= 500; x += 0.5) d = Math.min(d, r.floor(x, y)); return d; };
    ok("it crosses the whole width: at every y of 200 ridges the shallowest floor is the crest or up to 2 m under it, 15 to 26 m deep", rs.every((r) => ys.every((y) => { const t = topOf(r, y); return t >= r.crest - 1e-9 && t <= r.crest + 2.1 && t >= 15 && t <= 26.1; })));
    ok("the floor is 50 m by both ends and never below it, and the top lies in the middle fifth or so of the length", rs.every((r) => ys.every((y) => r.floor(0, y) > 49.99 && r.floor(500, y) > 49.99 && r.floor(120, y) <= 50) && r.mid >= 220 && r.mid <= 280));
    ok("the same sea has the same ridge and another sea another; its line wanders 4 to 12 m", R.tankRidge(7).crest === R.tankRidge(7).crest && R.tankRidge(7).floor(250, 90) === R.tankRidge(7).floor(250, 90) && new Set(rs.map((r) => r.crest)).size === 200 && rs.every((r) => r.sway >= 4 && r.sway <= 12));
    ok("the slopes are those of FOLLOW-UP 34's ridges: 22 m of sigma", R.RIDGE.sigma === 22 && R.RIDGE.base === 50);
}
console.log("\n2. the depth held off it");
{
    const wall = (x) => (x > 30 ? 20 : 50);
    ok("10 m over the shallowest reading as far as the look goes, and what was wanted where that is shallower", R.holdOff(wall, 0, 0, 0, 38, 40) === 10 && R.holdOff(wall, 0, 0, 0, 38, 20) === 38 && R.holdOff(wall, 0, 0, 0, 6, 40) === 6);
    ok("no look, nothing held", R.holdOff(wall, 40, 0, 0, 38, 0) === 38);
    ok("a courier 40 m or less from its goal is held 3 m off, and nothing past the goal is looked at", R.holdOff(wall, 35, 0, 0, 38, 40, { x: 70, y: 0 }) === 17 && R.holdOff(wall, 35, 0, 0, 38, 40, { x: 80, y: 0 }) === 10 && R.holdOff((x) => (x > 50 ? 5 : 50), 20, 0, 0, 47, 40, { x: 45, y: 0 }) === 47);
    const spec = { radius: 0.6, length: 8 };
    ok("the water under the hull: the half height when level, less what the pitch adds, the same nose up or down", near(R.underKeel(wall, spec, 0, 0, 30, 0), 19.4) && near(R.underKeel(wall, spec, 0, 0, 30, 0.3), 20 - 0.6 * Math.cos(0.3) - 4 * Math.sin(0.3)) && R.underKeel(wall, spec, 0, 0, 30, 0.3) === R.underKeel(wall, spec, 0, 0, 30, -0.3));
    const berg = (keel) => ({ r: 10, keel }), flat = () => 40;
    ok("the ice rule: a keel plus 5.6 m deeper than the floor less 10 m is blocked, an island is left as it is", R.blockedByFloor(flat, berg(24.5), [0, 0], 40) === true && R.blockedByFloor(flat, berg(24.3), [0, 0], 40) === false && R.blockedByFloor(flat, berg(Infinity), [0, 0], 40) === false);
    ok("the look counts round the berg, at the place it is given: a shoal 45 m from its middle blocks at a look of 40 m and not of 20", R.blockedByFloor((x) => (x >= 145 ? 20 : 50), berg(20), [100, 0], 40) === true && R.blockedByFloor((x) => (x >= 145 ? 20 : 50), berg(20), [100, 0], 20) === false && R.blockedByFloor((x) => (x >= 145 ? 20 : 50), berg(20), [0, 0], 40) === false);
}
console.log("\n3. the tank");
const sub = (id) => ({ id, name: id, hue: 1, from: "gate", local: true }), make = (ids, { sea = 3, ridge, nav } = {}) => { const t = createTank(); t.sync(ids.map(sub)); if (sea !== null) t.setScene(sea); if (ridge !== undefined) t.setRidge(ridge); if (nav) for (const id of ids) t.setNav(id, nav); return t; }, run = (t, s) => { for (let i = 0; i < 10 * s; i++) t.step(0.1); return t; };   // a long step is clipped by the tank
/** Put a sub at (x, y, depth) heading along +x at 2.5 m/s and give it a wandering target it keeps. */
const place = (t, id, x, y, depth) => { const s = t.subs.get(id); s.state = SM.createState({ depth, pos: [x, y, -depth], speed: 2.5, heading: 0, model: SM.createSubModel(SM.EXPLORER) }); s.target = { depth, heading: 0, speed: 2.5 }; s.nextTarget = 1e9; s.wasInside = true; };
{
    const a = make(["a", "b"], { nav: "any+predict" }), b = make(["a", "b"], { nav: "any+predict" }); b.setRidge({ look: 40 }); b.setRidge(null); const plain = make(["a", "b"], { nav: "any+predict" }); b.subs.get("a").state = plain.subs.get("a").state;
    ok("the floor is flat until a ridge is asked for: ridge null, no floor to draw, 50 m everywhere", a.ridge === null && a.ridgeFloor === null && a.floorAt(250, 150) === 50 && b.ridge === null && b.ridgeFloor === null);
    const t = make(["a"], { ridge: { look: 40 } }), f = t.ridgeFloor;
    ok("setRidge says what it laid, 40 m and no ice rule unless told, and the view gets that floor, the same function every time", same(t.ridge, { seed: 3, look: 40, ice: false, crest: R.tankRidge(3).crest }) && f === t.ridgeFloor && f(250, 90) === R.tankRidge(3).floor(250, 90) && t.floorAt(250, 90) === f(250, 90) && same(make([], { ridge: {} }).ridge, t.ridge));
    ok("a new sea gets a new ridge with the same look; no sea, no ridge", (() => { t.setRidge({ look: 20, ice: true }); t.setScene(9); const r = t.ridge; t.setScene(null); return r.seed === 9 && r.look === 20 && r.ice === true && t.ridge === null && t.ridgeFloor === null; })());
    ok("refused by name, nothing changed: no sea, a bad look, a survey running; and a survey over a ridge", throws(() => make(["a"], { sea: null }).setRidge({}), /start a sea first/) && throws(() => make(["a"]).setRidge({ look: -1 }), /look must be/) && throws(() => make(["a"]).setRidge({ look: NaN }), /look must be/) && (() => { const s = make(["a"]); s.setSurvey("a"); return throws(() => s.setRidge({}), /survey/) && s.ridge === null; })() && throws(() => make(["a"], { ridge: {} }).setSurvey("a"), /no survey over the ridge/));
}
{
    const r = R.tankRidge(3), go = (o, sec) => { const t = make(["a"], { ridge: o }); place(t, "a", 150, 150, 38); run(t, sec); return t; }, blind = go({ look: 0 }, 36), seen = go({ look: 40 }, 60);   // the ridge is struck after 35 s
    ok("a wanderer at 38 m heading for the ridge strikes it when nothing holds it off: lost, aground, put back in the water", blind.snapshot()[0].aground === 1 && blind.snapshot()[0].lost === 1 && blind.snapshot()[0].status === "swimming");
    const s = seen.subs.get("a").state.pos, top = seen.snapshot()[0].trail.reduce((m, p) => Math.min(m, r.floor(p[0], p[1]) - p[2]), 99);
    ok("the same wanderer reading 40 m ahead goes over it and down again on the far side", seen.snapshot()[0].aground === 0 && s[0] > r.mid + 30 && top > 0 && seen.snapshot()[0].lost === 0, `x ${s[0].toFixed(0)} m, least water under it ${top.toFixed(1)} m`);
    const g = make(["a"], { ridge: { look: 40 } }); place(g, "a", r.mid - 30, 150, 12); g.subs.get("a").target.depth = 38; g.step(0.1);
    ok("the target the pilot is given is the held one (what the brain panel shows); the wish is kept for later", near(g.probe("a").target.depth, R.holdOff(r.floor, r.mid - 30, 150, 0, 38, 40), 0.3) && g.subs.get("a").target.depth === 38);
    const leak = (look) => { const t = make(["a"], { ridge: { look } }); place(t, "a", 150, 150, 22); t.setEvent("a", "flood"); run(t, 60); return t; }, held = leak(40), sunk = leak(0);
    ok("an event's own depth is held off it too: a flooded boat told to hold 22 m crosses at a look of 40 m and strikes at none", held.snapshot()[0].aground === 0 && held.snapshot()[0].lost === 0 && held.subs.get("a").state.pos[0] > r.mid + 20 && sunk.snapshot()[0].aground >= 1);
    const u = make(["a", "b"]); place(u, "a", r.mid, 150, 38); place(u, "b", 60, 150, 38); u.setRidge({ look: 40 }); const q = u.snapshot();
    ok("laid over a boat, the ridge puts that boat back clear of it and leaves the others where they are; that is no loss", r.floor(q[0].x, q[0].y) - q[0].depth > 3 && q[1].x === 60 && q[1].depth === 38 && q[0].lost === 0);
    const many = make([], { ridge: { look: 0 } }); many.sync(Array.from({ length: 200 }, (_, i) => sub("m" + i))); ok("no boat starts nearer than 10 m to it", many.snapshot().every((p) => r.floor(p.x, p.y) - p.depth >= 9.9));
}
console.log("\n4. the couriers");
{
    const scene = TN.tankScene(3), r = R.tankRidge(3), st = (x, y, d) => SM.createState({ depth: d, pos: [x, y, -d], speed: 2, heading: 0, model: SM.createSubModel(SM.EXPLORER) }), goals = (o) => Array.from({ length: 120 }, (_, i) => { const v = TN.createNavigator(scene, { arm: "straight", seed: i, ...o }); v.step(st(60, 150, 20), 0, 0.05); return v.snapshot().goal; });
    const free = goals({}), kept = goals({ floor: r.floor }), low = (g) => r.floor(g.x, g.y) - g.depth < 3;
    ok("a goal is drawn at least 3 m above the ridge; without one some would lie under it; a goal clear of it is the same goal", free.some(low) && !kept.some(low) && kept.filter((g, i) => same(g, free[i])).length === free.filter((g) => !low(g)).length, `${free.filter(low).length} of 120 would`);
    const sea = { seed: 1, length: 500, width: 300, obstacles: [{ type: "berg", group: 1, x: 250, y: 150, r: 20, keel: 18, vx: 0, vy: 0 }] }, hump = (x) => (Math.abs(x - 250) < 50 ? 30 : 50);
    const seed = Array.from({ length: 500 }, (_, i) => i).find((i) => { const v = TN.createNavigator(sea, { arm: "any", seed: i, floor: hump }); v.step(st(100, 150, 36), 0, 0.05); const g = v.snapshot().goal; return g.x > 340 && Math.abs(g.y - 150) < 15 && g.depth > 30; });   // a deep goal straight behind the berg
    const way = (o) => { const v = TN.createNavigator(sea, { arm: "any", seed, ...o }); const s = st(100, 150, 36); v.step(s, 0, 0.05); return { v, len: v.routeLength(100, 150), g: v.snapshot().goal }; }, without = way({ floor: hump }), withIce = way({ floor: hump, iceLook: 40 });
    ok("the ice rule reaches the plan: a berg over a hump, drawn as passed under without it, is planned round with it", same(without.g, withIce.g) && withIce.len > without.len + 1, `to (${without.g.x.toFixed(0)}, ${without.g.y.toFixed(0)}): ${without.len.toFixed(0)} m, ${withIce.len.toFixed(0)} m`);
    const deep = way({ floor: () => 90, iceLook: 40 }); ok("over a deep floor the ice rule changes nothing", deep.len === without.len);
    const t = make(["a", "b", "c"], { sea: 46999, ridge: { look: 40, ice: true }, nav: "any+predict" }), g0 = t.snapshot().map((s) => s.nav.arm); run(t, 60);
    ok("three couriers fly a minute over a ridge: goals clear of it, nobody aground; the tank hands them the floor", g0.every((x) => x === "any+predict") && t.snapshot().every((s) => s.aground === 0 && t.floorAt(s.nav.goal.x, s.nav.goal.y) - s.nav.goal.depth >= 3));
}
{
    const ids = Array.from({ length: 24 }, (_, i) => "c" + i), low = (o) => { const t = make(ids, { ridge: o, nav: "straight" }); t.step(0.05); const f = R.tankRidge(3).floor; return t.snapshot().filter((s) => f(s.nav.goal.x, s.nav.goal.y) - s.nav.goal.depth < 3).length; }, late = make(ids, { nav: "straight" }); late.step(0.05); late.setRidge({}); late.step(0.05);
    ok("the tank gives its couriers the floor: of 24 none is sent to a goal under the ridge, also when it is laid while they swim; on the flat floor some goals lie there", low({}) === 0 && low(null) > 0 && late.snapshot().every((s) => late.floorAt(s.nav.goal.x, s.nav.goal.y) - s.nav.goal.depth >= 3), `${low(null)} on the flat floor`);
    const ice = (on) => { const t = make(ids, { sea: 11, ridge: { look: 40, ice: on }, nav: "any" }); t.step(0.05); return t.snapshot().map((s) => t.subs.get(s.id).nav.routeLength(s.x, s.y)); }, x = ice(false), y = ice(true);
    ok("and the ice rule when it is asked for: some routes of the 24 differ", x.some((v, i) => v !== y[i]), `${x.filter((v, i) => v !== y[i]).length} differ`);
}
console.log("\n5. how it is drawn");
{
    const f = R.tankRidge(3).floor, size = { length: 500, width: 300 }, m = V.raisedMesh(f, size), at = (k) => [...m.positions.slice(3 * k, 3 * k + 3)];
    ok("the mesh lies on the floor in the scene's frame (X = x, Y = -depth, Z = y)", [0, 777, 3000, 9000].every((k) => { const [X, Y, Z] = at(k); return near(Y, -f(X, Z), 1e-4) && X >= 0 && X <= 500 && Z >= 0 && Z <= 300; }) && m.positions.length === 126 * 76 * 3);
    const tri = (i) => m.index.slice(3 * i, 3 * i + 3).map(at), ups = Array.from({ length: m.index.length / 3 }, (_, i) => { const [a, b, c] = tri(i), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]); return u[2] * w[0] - u[0] * w[2]; });
    ok("only the raised part is in it, its faces look up, and it reaches from wall to wall", m.index.length / 3 > 3000 && m.index.length / 3 < 9000 && ups.every((v) => v > 0) && Array.from({ length: m.index.length / 6 }, (_, i) => Math.max(...[...tri(2 * i), ...tri(2 * i + 1)].map((p) => p[1]))).every((y) => y > -49.7) && new Set(m.index.map((k) => at(k)[2])).size === 76);
    const own = /MeshStandardMaterial\(\{ color: 0x([0-9a-f]{6}), roughness: 1 \}\)\); floor\.rotation/.exec(fs.readFileSync(new URL("../render/subAquarium3d.mjs", import.meta.url), "utf8")), foot = (() => { let lo = 0; for (let k = 1; k < m.positions.length / 3; k++) if (at(k)[1] < at(lo)[1]) lo = k; return [...m.colors.slice(3 * lo, 3 * lo + 3)]; })();
    ok("at its foot it has the flat floor's own colour, so no edge is seen there", !!own && foot.every((v, c) => Math.abs((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255 - parseInt(own[1].slice(2 * c, 2 * c + 2), 16)) < 1), foot.map((v) => v.toFixed(4)).join(" "));
    ok("a flat floor has no mesh, and the top is the lightest", V.raisedMesh(() => 50, size).index.length === 0 && (() => { let hi = 0; for (let k = 1; k < m.positions.length / 3; k++) if (at(k)[1] > at(hi)[1]) hi = k; return m.colors[3 * hi] === Math.max(...m.colors); })());
    const sky = V.skyline(f, size), line = V.lineAt(f, 150, size);
    ok("the skyline is the shallowest over the width, never under the line at any one y; the line is the floor at that y", sky.length === 126 && sky.every(([x, d], i) => d <= line[i][1] + 1e-9 && x === line[i][0]) && line[60][1] === f(240, 150) && Math.min(...sky.map((p) => p[1])) < 26);
    const sh = V.shade(f, size), hi = sh.reduce((a, c) => (c.up > a.up ? c : a));
    ok("the plan's shade has a square wherever the floor stands more than a metre up, in steps of a tenth, darkest on the ridge", sh.length > 500 && sh.every((c) => 50 - f(c.x + 2.5, c.y + 2.5) > 1 && near(c.up * 10, Math.round(c.up * 10), 1e-9) && c.up <= 1) && Math.abs(hi.x - R.tankRidge(3).mid) < 25 && V.shade(() => 50, size).length === 0);
}
{   // FOLLOW-UP 47's helpers, each on a case worked by hand; what they do to the couriers is brain/subRidgePass-selfcheck.mjs's
    const straight = R.tankRidge(3), at = (y) => straight.mid + straight.sway * Math.sin(2 * Math.PI * y / straight.wave + straight.phase), isle = { x: at(70), y: 70, r: 60 };
    ok("passOf: beside an island at the ridge's low end the pass is cut at its far end; a ship there (it has a lane) does not count", R.passOf(straight, [isle]).y === 230 && R.passOf(straight, [{ ...isle, lane: true }]).y === 70, R.passOf(straight, [isle]).y);
    ok("ROUND and shallows: a shoal 5 m long on a strip 10 m wide is one disc of radius 5 at its middle, and none where the floor is deep enough", same(R.ROUND, { step: 2.5, line: 10, goalClear: 28 }) && same(R.shallows((x) => (Math.abs(x - 100) <= 2.5 ? 10 : 50), { length: 200, width: 10 })(30), [{ ax: 100, ay: 5, bx: 100, by: 5, r: 5 }]) && R.shallows(() => 50, { length: 200, width: 10 })(50).length === 0);
    const disc = [{ ax: 100, ay: 5, bx: 100, by: 5, r: 5 }];
    ok("clearOfRidge: 33 m from that disc's middle is clear, 32.9 is not; roomFor: a goal 20 m down asks for 30 m of water", R.clearOfRidge(disc, { x: 133, y: 5 }) && !R.clearOfRidge(disc, { x: 132.9, y: 5 }) && R.roomFor({ depth: 20 }) === 30);
}
ok("the page's two looks: LOOK is the one the round chose, OLD_LOOK the 20 m it had", R.CHOICES.ahead.look === R.LOOK && R.CHOICES.old.look === R.OLD_LOOK && R.OLD_LOOK === 20 && R.LOOK > R.OLD_LOOK);
ok("the page's choices: flat, 40 m, 20 m", R.CHOICES[""] === null && R.CHOICES.ahead.look === 40 && same(R.CHOICES.old, { look: 20, ice: false }) && R.GOAL_FLOOR === 3 && same(R.GOAL_RULE, { within: 40, altitude: 3 }));
console.log(fails ? `\n[subTankRidge-selfcheck] ${fails} of ${n} FAILED` : `\n[subTankRidge-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
