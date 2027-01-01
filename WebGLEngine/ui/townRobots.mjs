// WebGLEngine/ui/townRobots.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE ROBOTS FOR THE TOWN'S PAGE, AND THE TOWN HANDED TO THE GPU BRAIN (world/townGround.mjs).
//
// Only the owner's page hands it over: every AGAIN ms, and at once when there is a new goal. A page of a friend only gets the brain's ways with the statue's map (ui/townMind.mjs), and its robots go by them; where exactly each stands is worked out on every page by itself,
// so two people see them in the same places give or take a step or two. Without anybody's wish they go from one sight of the town to the next. Gate: tools/ship/townGround-selfcheck.mjs.
// 2026-12-30: when something burns they are the fire brigade (world/townBrigade.mjs). The owner's page picks the fire, or the owner does with a click on one; on every page they put out what burns there, within reach of their hoses.
"use strict";
import { heightAt } from "../world/avatarTown.mjs"; import { wallsOf, openFrom, nearestOpen, createRobots, ERRANDS, cellOf } from "../world/townGround.mjs"; import { createRobotsScene } from "../world/townRobotsScene.mjs"; import { burning, pickFire, standFor, pointedAt, createHoses, HOT, REACH, RUSH } from "../world/townBrigade.mjs";
const AGAIN = 7000, WALLS = 20000, LONG = 55000, STAY = 6000, SENT = 25000;
export function createTownRobots({ scene, data = {}, member = () => null, live = () => true, still = false, eye, folk = () => [], cars = () => [], fires = () => [], danger = () => [], blaze = () => null, top = () => 3, say = () => {}, fetcher = (...a) => fetch(...a), random = Math.random }) {
    const robots = createRobots(), room = createRobotsScene(scene, robots, { high: heightAt, still }), clock = () => performance.now(); let owner = true, walls = null, open = null, drawn = -1e9, goal = null, sent = false, since = 0, there = 0, posted = -1e9, busy = false, state = "off", leg = Math.floor(random() * ERRANDS.length), why = "", target = null, alarm = 0, told = false, chosen = false, picked = -1e9; const hoses = createHoses(robots), middle = () => ({ x: robots.all.reduce((a, r) => a + r.x, 0) / robots.all.length, z: robots.all.reduce((a, r) => a + r.z, 0) / robots.all.length });
    const fresh = () => { if (clock() - drawn > WALLS) { drawn = clock(); walls = wallsOf(); open = openFrom(walls); } }, away = () => { const m = member(); return !!(m && m.door); }, may = () => owner && !away();
    function set(p, by) { fresh(); const o = nearestOpen(open, p[0], p[1], by ? 5 : 3); if (!o) return false; goal = [o.x, o.z]; sent = by; since = clock(); there = 0; posted = -1e9; return true; }
    const next = () => { for (let k = 0; k < ERRANDS.length; k++) { leg = (leg + 1 + Math.floor(random() * (ERRANDS.length - 1))) % ERRANDS.length; if (set(ERRANDS[leg], false)) return; } };
    const go = (o, p, by) => { target = o; chosen = by; goal = [p.x, p.z]; sent = by; since = picked = clock(); there = 0; posted = -1e9; };
    /** One look at the fires: where to next. True while there is a call. */
    function brigade(dt, list) {
        const hot = list.some((o) => o.heat > HOT); if (!hot) { if (told && !list.length) { say("The fire is out."); told = false; } if (target) { target = null; chosen = false; goal = null; } alarm = list.length ? alarm : 0; return false; }
        alarm += dt; if (!told && alarm > 1.5) { if (this_.awake) { told = true; say("Fire! The robots are off to put it out. Click on a fire to send them there first."); } else if (alarm > 6 && state === "off") { told = true; say("The robots could put this out, but the GPU brain is not running."); } }
        if (!this_.awake) return true; fresh(); const now = clock(), here = goal && list.some((o) => o.heat > HOT && Math.hypot(o.x - goal[0], o.z - goal[1]) < REACH - 1); if (sent && !chosen && now - since < SENT) return true;   // the owner sent them somewhere: there first
        if (target && here && now - picked < LONG) return true; const p = pickFire(open, list, middle()); if (p) go(p.o, p, false); return true;
    }
    async function post() {
        if (busy) return; busy = true; posted = clock(); fresh(); if (walls[cellOf(...goal)] !== "0") { goal = null; busy = false; return; }
        try { const r = await fetcher("/town/mind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ walls, goal, fires: fires().map((f) => [f.x, f.z]), danger: danger().map((f) => [f.x, f.z]) }) }), j = await r.json().catch(() => ({})); if (r.status === 403 || r.status === 404) owner = false; why = j.why || ""; } catch (e) {} busy = false;
    }
    const this_ = {
        robots, room, hoses, get target() { return target; }, get owner() { return may(); }, get goal() { return goal; }, get awake() { return state === "live" && !!robots.ground; }, get why() { return why; },
        /** What ui/townMind.mjs heard. */
        heard(o) { state = o.state; if (!o.same) robots.ground = o.ground || null; data.robots = this.awake ? "awake" : "asleep"; },
        /** The owner points at the ground, or calls them. Answers what to say, or null when it is not theirs to say or there is no brain. */
        send(x, z) { if (!may() || !this.awake) return null; return set([x, z], true) ? "The robots are on their way." : "The robots cannot get there."; },
        /** The owner clicks: is it on something that burns? from and along: the look. */
        order(from, along) { if (!may() || !this.awake) return null; const list = burning(blaze()), o = pointedAt(list.filter((q) => q.heat > HOT), from, along); if (!o) return null; fresh(); const p = standFor(open, o, middle(), blaze().pits.filter((q) => q.heat > 0)); if (!p) return "The robots cannot get there."; go(o, p, true); return "The robots are on their way to that fire."; },
        step(dt) {
            const now = clock(), awake = this.awake, list = burning(blaze()), call = awake && list.some((o) => o.heat > HOT); hoses.step(Math.min(dt, 0.1), blaze(), awake); robots.step(Math.min(dt, 0.1), { awake, folk: folk(), cars: cars(), pace: call ? RUSH : undefined, aims: hoses.at }); data.brigade = call ? "out" : ""; room.step(dt, { eye: eye(), awake, sent: sent && may(), brigade: call, jets: hoses.at.map((o) => o && { x: o.x, y: top(o), z: o.z }) });
            if (!may() || !live()) return; const busy9 = brigade(dt, list); if (!goal && !busy9) next(); if (!goal) return; const arrived = robots.ground && robots.ground.goal[0] === goal[0] && robots.ground.goal[1] === goal[1] && robots.there >= robots.all.length - 1; if (arrived && !there) there = now; if (awake && !busy9 && ((there && now - there > (sent ? SENT : STAY)) || now - since > LONG)) next();
            if (now - posted > (posted < 0 ? 0 : AGAIN)) post();
        },
    }; return this_;
}
