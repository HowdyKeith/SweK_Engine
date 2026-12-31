// WebGLEngine/ui/townRobots.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE ROBOTS FOR THE TOWN'S PAGE, AND THE TOWN HANDED TO THE GPU BRAIN (world/townGround.mjs).
//
// Only the owner's page hands it over: every AGAIN ms, and at once when there is a new goal. A page of a friend only gets the brain's ways with the statue's map (ui/townMind.mjs), and its robots go by them; where exactly each stands is worked out on every page by itself,
// so two people see them in the same places give or take a step or two. Without anybody's wish they go from one sight of the town to the next. Gate: tools/ship/townGround-selfcheck.mjs.
"use strict";
import { heightAt } from "../world/avatarTown.mjs"; import { wallsOf, openFrom, nearestOpen, createRobots, ERRANDS, cellOf } from "../world/townGround.mjs"; import { createRobotsScene } from "../world/townRobotsScene.mjs";
const AGAIN = 7000, WALLS = 20000, LONG = 55000, STAY = 6000, SENT = 25000;
export function createTownRobots({ scene, data = {}, member = () => null, live = () => true, still = false, eye, folk = () => [], cars = () => [], fires = () => [], danger = () => [], fetcher = (...a) => fetch(...a), random = Math.random }) {
    const robots = createRobots(), room = createRobotsScene(scene, robots, { high: heightAt, still }), clock = () => performance.now(); let owner = true, walls = null, open = null, drawn = -1e9, goal = null, sent = false, since = 0, there = 0, posted = -1e9, busy = false, state = "off", leg = Math.floor(random() * ERRANDS.length), why = "";
    const fresh = () => { if (clock() - drawn > WALLS) { drawn = clock(); walls = wallsOf(); open = openFrom(walls); } }, away = () => { const m = member(); return !!(m && m.door); }, may = () => owner && !away();
    function set(p, by) { fresh(); const o = nearestOpen(open, p[0], p[1], by ? 5 : 3); if (!o) return false; goal = [o.x, o.z]; sent = by; since = clock(); there = 0; posted = -1e9; return true; }
    const next = () => { for (let k = 0; k < ERRANDS.length; k++) { leg = (leg + 1 + Math.floor(random() * (ERRANDS.length - 1))) % ERRANDS.length; if (set(ERRANDS[leg], false)) return; } };
    async function post() {
        if (busy) return; busy = true; posted = clock(); fresh(); if (walls[cellOf(...goal)] !== "0") { goal = null; busy = false; return; }
        try { const r = await fetcher("/town/mind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ walls, goal, fires: fires().map((f) => [f.x, f.z]), danger: danger().map((f) => [f.x, f.z]) }) }), j = await r.json().catch(() => ({})); if (r.status === 403 || r.status === 404) owner = false; why = j.why || ""; } catch (e) {} busy = false;
    }
    return {
        robots, room, get owner() { return may(); }, get goal() { return goal; }, get awake() { return state === "live" && !!robots.ground; }, get why() { return why; },
        /** What ui/townMind.mjs heard. */
        heard(o) { state = o.state; if (!o.same) robots.ground = o.ground || null; data.robots = this.awake ? "awake" : "asleep"; },
        /** The owner points at the ground, or calls them. Answers what to say, or null when it is not theirs to say or there is no brain. */
        send(x, z) { if (!may() || !this.awake) return null; return set([x, z], true) ? "The robots are on their way." : "The robots cannot get there."; },
        step(dt) {
            const now = clock(), awake = this.awake; robots.step(Math.min(dt, 0.1), { awake, folk: folk(), cars: cars() }); room.step(dt, { eye: eye(), awake, sent: sent && may() });
            if (!may() || !live()) return; if (!goal) next(); if (!goal) return; const arrived = robots.ground && robots.ground.goal[0] === goal[0] && robots.ground.goal[1] === goal[1] && robots.there >= robots.all.length - 1; if (arrived && !there) there = now; if (awake && ((there && now - there > (sent ? SENT : STAY)) || now - since > LONG)) next();
            if (now - posted > (posted < 0 ? 0 : AGAIN)) post();
        },
    };
}
