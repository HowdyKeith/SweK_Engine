#!/usr/bin/env node
// WebGLEngine/brain/subRidgePass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subRidgePass-selfcheck.mjs
// FOLLOW-UP 47 of brain/SUB_FIELD_NAV_WIP.md: the pass through the Sub Aquarium's ridge and the plan that goes round (brain/subTankRidge.mjs passOf, shallows, clearOfRidge, roomFor; brain/subTankNav.mjs crossing and round; render/subAquariumSim.mjs setRidge pass and round). The full ridge is brain/subTankRidge-selfcheck.mjs's.
// The page is driven in tools/ship/subAquariumPage-selfcheck.mjs; the registered run is tools/ship/subRidgePassStudy.mjs.
// SABOTAGES (2026-12-23, 19, each in a copy, restored and compared by checksum; all red): P1 the gap's shape, P2 cut where the sea is crowded, P3 the last place on a tie, P4 ships count: section 1 | P5 capsules pulled in twice, P6 a run too long, P7 the need ignored, P8 goals 20 m clear, P9 no water under the goal: section 2 |
//   P10 goals anywhere, P11 the plan never told, P12 no second plan, P13 it is not counted, P14 told without being asked: section 3 | P15 the tank's floor without the pass, P16 round not handed on, P17 crossing not handed on, P18 round without a pass, P19 the page's `over` goes round: section 4
"use strict";
import * as R from "./subTankRidge.mjs";
import * as TN from "./subTankNav.mjs";
import * as SM from "../physics/mechanics/subModel6dof.mjs";
import { segmentDistance } from "./subFieldNav.mjs";
import { createTank } from "../render/subAquariumSim.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const lineX = (r, y) => r.mid + r.sway * Math.sin(2 * Math.PI * y / r.wave + r.phase), SIZE = { length: 500, width: 300 };

console.log("\n1. the pass");
{
    const full = R.tankRidge(3), cut = R.tankRidge(3, { pass: { y: 150, w: 50 } }), at = (r, y) => r.floor(lineX(r, y), y);
    ok("in its middle the floor is the flat 50 m, a width and a half away it is the ridge as it was to a quarter of a metre; the ridge's numbers do not change", at(cut, 150) === 50 && Math.abs(at(cut, 225) - at(full, 225)) < 0.25 && Math.abs(at(cut, 60) - at(full, 60)) < 0.01 && cut.crest === full.crest && cut.mid === full.mid && full.pass === null, `${at(cut, 225) - at(full, 225)}`);
    const half = (y) => 50 - (50 - at(full, y)) * (1 - Math.exp(-(((y - 150) / 50) ** 4))); ok("between them by the registered rule, both sides alike", [110, 130, 175, 190].every((y) => Math.abs(at(cut, y) - half(y)) < 1e-9));
    const flat = [120, 135, 150, 165, 180].map((y) => 50 - at(cut, y)); ok("it is flat-bottomed: within 5 m of flat over 60 m", flat.every((v) => v <= 5), flat.map((v) => v.toFixed(1)).join());
    const seas = Array.from({ length: 40 }, (_, i) => 47001 + i), room = (r, sc, y) => Math.min(...sc.obstacles.filter((o) => !o.lane).map((o) => Math.hypot(o.x - lineX(r, y), o.y - y) - o.r)), ys = Array.from({ length: 41 }, (_, i) => 70 + 4 * i);
    ok("it is cut where the sea is most open: of the 41 places none has more room, 40 seas; ships, which move, do not count", seas.every((s) => { const r = R.tankRidge(s), sc = TN.tankScene(s), p = R.passOf(r, sc.obstacles); return ys.includes(p.y) && p.w === 50 && ys.every((y) => room(r, sc, y) <= room(r, sc, p.y)); }) && same(R.passOf(full, [{ x: lineX(full, 70), y: 70, r: 10, lane: {} }]), { y: 70, w: 50 }));
    ok("the lower place on a tie, and the width asked for", R.passOf(full, []).y === 70 && R.passOf(full, [], { w: 38 }).w === 38 && R.PASS.w === 50);
}
console.log("\n2. what the plan is told");
{
    const cut = R.tankRidge(5, { pass: { y: 150, w: 50 } }), shapes = R.shallows(cut.floor, SIZE), s = shapes(40), dist = (x, y) => Math.min(...s.map((q) => segmentDistance(x, y, q.ax, q.ay, q.bx, q.by) - q.r));
    let covered = 0, missed = 0, far = 0; for (let y = 5; y < 300; y += 10) for (let i = 0; i <= 200; i++) { const x = 2.5 * i; if (cut.floor(x, y) < 40) { covered++; if (dist(x, y) > 1e-9) missed++; } else if (dist(x, y) < -2.5) far++; }
    ok("every reading shallower than what is needed lies in a capsule, and no reading deep enough lies more than 2.5 m inside one", covered > 400 && missed === 0 && far === 0, `${covered} readings, ${missed} missed, ${far} too many`);
    ok("the pass is left open and the deeper the need the more is closed", dist(lineX(cut, 150), 150) > 15 && s.length > 15 && shapes(48).reduce((a, q) => a + q.bx - q.ax, 0) > s.reduce((a, q) => a + q.bx - q.ax, 0) && shapes(10).length === 0);
    const two = R.shallows((x) => (Math.abs(x - 100) < 20 || Math.abs(x - 300) < 1 ? 10 : 50), { length: 500, width: 20 })(30);
    ok("two shoals on one line are two capsules; a narrow one is a disc of 5 m on its middle", two.length === 4 && same(two[0], { ax: 87.5, ay: 5, bx: 112.5, by: 5, r: 5 }) && same(two[1], { ax: 300, ay: 5, bx: 300, by: 5, r: 5 }), JSON.stringify(two));
    ok("a goal 28 m from a shoal's edge is clear of it and one nearer is not; the floor a goal asks for is its depth and 10 m", R.clearOfRidge([{ ax: 0, ay: 0, bx: 10, by: 0, r: 5 }], { x: 43, y: 0 }) && !R.clearOfRidge([{ ax: 0, ay: 0, bx: 10, by: 0, r: 5 }], { x: 42.9, y: 0 }) && R.clearOfRidge([], { x: 0, y: 0 }) && R.roomFor({ depth: 30 }) === 40);
}
console.log("\n3. the courier");
const st = (x, y, d) => SM.createState({ depth: d, pos: [x, y, -d], speed: 2, heading: 0, model: SM.createSubModel(SM.EXPLORER) }), sea = { seed: 1, length: 500, width: 300, obstacles: [] };
{
    const r = R.tankRidge(3, { pass: { y: 80, w: 50 } }), nav = (o, seed) => { const v = TN.createNavigator(sea, { arm: "any", seed, floor: r.floor, ...o }), s = st(80, 200, 34); v.step(s, 0, 0.05); return { v, g: v.snapshot().goal, len: v.routeLength(80, 200), s }; };
    const goals = (o) => Array.from({ length: 80 }, (_, i) => nav(o, i).g), sh = R.shallows(r.floor, sea), near = (g) => !R.clearOfRidge(sh(R.roomFor(g)), g), free = goals({}), kept = goals({ crossing: true });
    ok("over the pass floor no goal is drawn near what is too shallow for it; without that rule some would be, and a goal that was clear anyway is the same goal", free.some(near) && !kept.some(near) && kept.every((g, i) => near(free[i]) || same(g, free[i])), `${free.filter(near).length} of 80 would`);
    ok("both plans draw the same goals", same(goals({ crossing: true, round: true }), kept));
    const seed = Array.from({ length: 300 }, (_, i) => i).find((i) => { const g = nav({ crossing: true }, i).g; return g.x > 380 && g.y > 180 && g.depth > 30; }), over = nav({ crossing: true }, seed), round = nav({ crossing: true, round: true }, seed), snap = round.v.snapshot();
    ok("to a deep goal straight behind the ridge the plan that goes round is longer, by the way through the pass, and has a route", round.len > over.len + 20 && round.len < 700 && snap.noRoute === false && snap.overs === 0 && over.v.snapshot().overs === 0, `${over.len.toFixed(0)} m, ${round.len.toFixed(0)} m`);
    const y = (() => { let s = [80, 200], best = 999; for (let k = 0; k < 400; k++) { const t = round.v.step(st(s[0], s[1], 34), 0, 0.05); s = [s[0] + 2 * Math.cos(t.heading), s[1] - 2 * Math.sin(t.heading)]; if (Math.abs(s[0] - lineX(r, s[1])) < 5) best = s[1]; } return best; })();
    ok("followed, that plan crosses the ridge's line in the pass", Math.abs(y - 80) < 35, `at y ${y.toFixed(0)}`);
    const shallow = nav({ crossing: true, round: true }, Array.from({ length: 300 }, (_, i) => i).find((i) => { const g = nav({ crossing: true }, i).g; return g.x > 380 && g.depth < R.tankRidge(3).crest - 11; }) ?? 0);
    const wall = (x) => (Math.abs(x - 250) < 20 ? 20 : 50), shut = (o) => { const v = TN.createNavigator(sea, { arm: "any", seed, floor: wall, crossing: true, ...o }); v.step(st(80, 200, 34), 0, 0.05); return { len: v.routeLength(80, 200), q: v.snapshot() }; }, a = shut({}), b = shut({ round: true });
    ok("where there is no way round the plan is made again over it, the same plan, and counted", b.q.overs === 1 && b.q.noRoute === false && b.len === a.len && a.q.overs === 0 && b.q.replans === 1 && !!shallow, JSON.stringify([a.len, b.len, b.q.overs]));
    const deep = TN.createNavigator(sea, { arm: "any", seed: 5, floor: () => 90, crossing: true, round: true }), bare = TN.createNavigator(sea, { arm: "any", seed: 5 }), s = st(80, 200, 34);
    ok("over a deep floor, and without a floor, both rules change nothing", same(deep.step(s, 0, 0.05), bare.step(s, 0, 0.05)) && same(deep.snapshot(), bare.snapshot()) && same(TN.createNavigator(sea, { arm: "any", seed: 5, crossing: true, round: true }).step(s, 0, 0.05), bare.step(s, 0, 0.05)));
}
console.log("\n4. the tank");
{
    const sub = (id) => ({ id, name: id, hue: 1, from: "gate", local: true }), make = (ids, ridge, { scene = 47001, nav = "any" } = {}) => { const t = createTank(); t.sync(ids.map(sub)); t.setScene(scene); if (ridge !== undefined) t.setRidge(ridge); for (const id of ids) t.setNav(id, nav); return t; }, ids = Array.from({ length: 12 }, (_, i) => "p" + i);
    const t = make(ids, R.CHOICES.round), full = R.tankRidge(47001), p = R.passOf(full, TN.tankScene(47001).obstacles);
    ok("setRidge says where the pass is and how the plans go; the view and the losses use that floor", same(t.ridge, { seed: 47001, look: 40, ice: false, crest: full.crest, pass: p, round: true }) && t.floorAt(lineX(full, p.y), p.y) === 50 && t.ridgeFloor(lineX(full, p.y), p.y) === 50 && full.floor(lineX(full, p.y), p.y) < 30 && make([], R.CHOICES.over).ridge.round === false);
    ok("without a pass everything is as it was: no pass named, the full ridge", same(make([], { look: 40 }).ridge, { seed: 47001, look: 40, ice: false, crest: full.crest }) && make([], { look: 40 }).floorAt(lineX(full, p.y), p.y) === full.floor(lineX(full, p.y), p.y));
    ok("a plan round a ridge without a pass is refused by name and nothing changes; a new sea has its own pass and keeps the plans' rule", throws(() => t.setRidge({ round: true }), /only through a pass/) && t.ridge.round === true && (() => { t.setScene(47003); const q = t.ridge; return q.seed === 47003 && q.round === true && same(q.pass, R.passOf(R.tankRidge(47003), TN.tankScene(47003).obstacles)) && t.floorAt(lineX(R.tankRidge(47003), q.pass.y), q.pass.y) === 50; })());
    const len = (o) => { const k = make(ids, o); k.step(0.05); return k.snapshot().map((s) => [k.subs.get(s.id).nav.routeLength(s.x, s.y), JSON.stringify(s.nav.goal), s.nav.margin]); }, a = len(R.CHOICES.over), b = len(R.CHOICES.round), c = len({ look: 40 });
    ok("the tank gives its couriers the two rules: with `round` some of 12 go a longer way to the same goal, and a shorter only where the plan had to keep a smaller margin; with a pass some goals are others than without", a.every((v, i) => v[1] === b[i][1] && (b[i][0] >= v[0] - 1e-6 || b[i][2] < v[2])) && b.some((v, i) => v[0] > a[i][0] + 5) && a.some((v, i) => v[1] !== c[i][1]), `${b.filter((v, i) => v[0] > a[i][0] + 5).length} longer, ${a.filter((v, i) => v[1] !== c[i][1]).length} other goals`);
    ok("the page's two choices over the pass differ in the plan alone", same({ ...R.CHOICES.round, round: 0 }, { ...R.CHOICES.over, round: 0 }) && R.CHOICES.round.look === R.LOOK && R.CHOICES.over.pass === true && R.CHOICES.over.round === false);
}
console.log(fails ? `\n[subRidgePass-selfcheck] ${fails} of ${n} FAILED` : `\n[subRidgePass-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
