// WebGLEngine/ui/flyQuake.js -- 2026-12-27 -- A FLY LIVES IN QUAKE: it sees the level from where the player stands, walks, and gets out of the way of what grows.
//
// SweK adds this to the page of WebQuake (github.com/Triang3l/WebQuake, GPL, NOT part of SweK: you put it in ~/.swek/quake, ai-bridge/quakeHost.js) and works through its globals.
// EYES: five views a moment before each frame (ahead, left, right, up, down), so the fly sees to the sides as well; they are brought up in brightness, for Quake is dark.
// BRAIN: the looming model (flyReact.mjs) on the views ahead, left and right. It runs from what grows.
// WALKING AND STANDING: while it walks everything grows, walls above all, so it goes in bursts and trusts the model only while it stands (2026-12-27, measured with the game's own list of monsters beside it: always
// listening, it jumped no more often at something coming than at nothing). While it walks it is blind to danger; what grows then foretells a wall too badly to steer by, so that was left out.
// IT SHOOTS (2026-12-28, as in Doom), AND THAT IS A RULE ADDED HERE, NOT ITS BRAIN'S. It turns to what its brain jumps at, holds the trigger for two thirds of a second and then runs; and while it stands it does the same to what moves most in
// its three views; and it turns on whatever hurt it, for Quake tells whoever plays from where. Up and down too, and from the walls and the ceilings. It leaves alone what bursts, for that hurts who fires it, and runs when it has nothing to fire.
// WHAT MOVES: with Doom's rule it shot at torches. Measured 2026-12-28 on LibreQuake with the game's own list beside each picture: chosen on 4 levels, then on 5 others, put down near something alive 118 times, 81 bursts, 64 of them at it
// (Doom's rule: 98 and 67). It leaves out what has flickered in the same place before, and what changes little.
// WHAT IT GAINS (2026-12-28, LibreQuake, 8 levels, 12 runs of 80 seconds of the game each way): 38 monsters killed against 7 when it only runs. It dies about as often: 25 times against 30, and that may be chance.
// IT FLIES (2026-12-28, Keith: "lets do all 5"; the flight is ui/flyFlight.mjs): off when it is startled, away from that side, when it is hurt with nothing to fire, and now and then for no reason; across the room, and down on a wall, a ceiling or the floor.
// It does not shoot in the air, and its brain is not asked there: everything grows for a fly that flies. window.flyQuake.flies = false keeps it from it.
// BADLY HURT IT ONLY WALKS (2026-12-29, Keith: "Build the hurt fly"): below 25 health no wings, until it has 40 again; on walls and ceilings it goes on. window.flyQuake.limps = false keeps its wings whole.
// Measured the same day on 8 levels, a minute of the game on each with it and without: it reached 253 places and not 128, and died 3 times and not 7 (too few to say it helps). 32 flights, most of them two to four seconds; nearly all ended on a wall.
// WHILE IT WALKS it notices only what hurts it. TRIED 2026-12-28 AND LEFT OUT (Keith: "lets do all 5", the third): walking straight on, whatever stands still slides outwards along lines known beforehand, so what slides another way moves by itself.
// Recorded on LibreQuake: of what stood out most, 71% was alive on the 14 levels it was tuned on and 52% on 6 it had not seen (14 of 27; any place at random: 13%). Those had
// monsters put near it: in three minutes of ordinary play (e0m1, e0m6, e0m4) it never fired at all. And 8 ms a look. Standing it is right 79% of the time.
// TWO OF THEM (2026-12-28, Keith: "lets do all 5", the fourth): with "-two" in the page's address a second fly lives in the same game (ui/flyQuakeSeat.js), with eyes and a will of its own. Each sees the other as a fly (ui/flyQuakeBody.mjs), and holds its
// fire when it is the other that moves; that is not its brain's. You can take the first one's place, and a friend in Avatar Town the second's (ui/flyQuakeHands.mjs). Gate: tools/ship/flyQuakeTwo-selfcheck.mjs.
// AGAINST EACH OTHER (2026-12-28, Keith: "Let's do 2 through 5", the first of them): with "-duel" they fight, in the arenas that come with the game, first to five (ui/flyQuakeMatch.mjs). TWO MORE RULES ADDED HERE FOR THAT, NOT THE BRAIN'S, AND NOT BY
// ITS EYES: the game tells it where the other is when nothing stands between them, and it turns its gun there and keeps it there; and three times in four it sets off towards the other, as a player goes by what he hears. Without them they hardly met:
// in twelve arenas and about nine minutes of the game neither shot the other once. With them, in six of the arenas and three and a half minutes, five times. Gate: tools/ship/flyQuakeMatch-selfcheck.mjs.
// A CUP (2026-12-28, Keith: "1, 2, and 3, 5, and 6"): with "-cup" four flies play each against each and then a final (ui/flyCup.mjs). They differ in habits only, which are rules added there. Gate: tools/ship/flyCup-selfcheck.mjs.
// IT REMEMBERS THE LEVEL (2026-12-28, Keith: "Let's do 2 through 5"; ui/flyMemory.mjs): where it has been, the openings it passed, and where it died; when it sets off it heads for what is new, and back to what it left. ADDED HERE, NOT ITS BRAIN'S, and
// how far each way is open the game tells it, not its eyes. Kept in the browser between visits; not in a match. Tuned on 6 levels, then measured on 13 others, 130 seconds of the game each, by a rule set before (floor squares of 160 it reached): 400, against
// 307 for the fly that goes straight on until it bumps, and 329 for one that heads for open space and remembers nothing. By chance alone that would come out about once in 16 times. IT DIES MORE: 17 times against 4 (18 without the memory), and kills 33 against 18,
// for it gets to where the monsters are. window.flyQuake.remembers = false takes it away; .forget() empties it.
// IT MINDS WHERE IT FALLS (2026-12-28, Keith: "Do the more careful fly"): a step short of lava or slime it stops and turns, it lets go of no wall or ceiling over them, and tired in the air it goes back to where there is ground (flyFlight.mjs): it used to
// drop after nine seconds, whatever was below. A RULE ADDED HERE, NOT ITS BRAIN'S. On three levels with lava, 130 seconds of the game each and 8 runs each way: 2 deaths against 8 and 405 floor squares against 296; on the two of them it was not made on, none against 6. window.flyQuake.wary = false takes it away.
// GOING FOR HEALTH WHEN HURT: TRIED THE SAME DAY, AND OFF. With window.flyQuake.careful = true it remembers the health, armour, guns and shot it could go straight to, goes back for what it needs, and below 60 runs instead of standing to shoot. Put down again and again
// before monsters with half its health it died less so (50 times against 65 to 70 on 4 levels). In ordinary play it did not: by a rule set before (fewer deaths, and no less ground) 22 deaths against 22 on 14 levels it was not tuned on, two runs each, though it got
// a sixth further, and 21 in 16 runs against 19 in 17 on 3 more. What it goes back for lies where it was hurt.
// ITS FACE (2026-12-27, Keith: "put in a fly head instead of human head"): the bar below shows the real fly's head where Quake has the man's, at each of his five states of health, hit, and with each power
// (vendor/flybody/heads.png, tools/ship/flyHeadBake.mjs). The game's own files are not changed: the pictures are changed in its memory.
// IT CLIMBS (2026-12-28, Keith: "can doom or quake allow our fly to either walk on walls or ceiling and rotate the view?"): it goes up the walls it comes to, over the ceilings and down again (ui/flyClimb.mjs), and the game's view and
// its own five turn with it. The player is really there: the game's own boxes say where he fits, monsters find him, doors push him. It goes up no sky, no door and into no water. When it jumps at something it lets go and falls.
// Now and then it lets go by itself (one start in ten), or it would hardly come down. window.flyQuake.climbs = false keeps it on the floor.
// NOT THE BRAIN'S: walking, climbing and stopping, and a bump reflex that turns it when it has not moved. Gate: tools/ship/flyQuake-selfcheck.mjs.
/* global Cmd, COM, Con, NET, S, Sys, CL, SV, SCR, R, V, VID, PR, GL, Sbar, ED, gl */
"use strict";
import { createFlyView } from "./flyTv.mjs";
import { createReactor, createMover, STANDING, ASKEW } from "./flyReact.mjs"; import { createFlyLight, feel } from "./flyLight.mjs";
import * as Climb from "./flyClimb.mjs"; import * as Air from "./flyFlight.mjs"; import { createBehind } from "./flyBehind.mjs";
import { FIRST, SECOND, forTwo, seat } from "./flyQuakeSeat.js"; import { bodyOf, STROKES, SHADES } from "./flyQuakeBody.mjs"; import { createMatch, arenas, after, NAMES } from "./flyQuakeMatch.mjs"; import { createMemory } from "./flyMemory.mjs"; import { wayTo } from "../world/roomWays.mjs"; import { createCup, PLAIN, CUP_TO, CUP_LONG, CUP_REST } from "./flyCup.mjs"; import { createLine, YARD } from "./flyBreed.mjs"; import { createSteadyClock } from "./steadyClock.mjs"; import { createTap, ride as rideAlong } from "./flyQuakeAlong.mjs";

/** 2026-12-29 -- Where the browser knows of headsets the game gets WebGL 2, which draws the same: the ride's fly, board and lenses need it (ui/flyQuakeRide.mjs). Before the game asks for its own. */
if (navigator.xr && window.top === window) { const c = document.getElementById("mainwindow"), get = c && c.getContext.bind(c); if (c) c.getContext = (kind, how) => (kind === "webgl" && get("webgl2", how)) || get(kind, how); }
/** "-duel" in the page's address: two of them against each other. */
const BREED = /[?&+\s-]breed\b/.test(decodeURIComponent((globalThis.location && location.search) || "")), CUP = BREED || /[?&+\s-]cup\b/.test(decodeURIComponent((globalThis.location && location.search) || "")), DUEL = CUP || /[?&+\s-]duel\b/.test(decodeURIComponent((globalThis.location && location.search) || ""));
export const FACE = 128, LOOK = 1 / 15, WALK = 1.2, STAND = 0.9;
const WINGS = 0.2, PACE = 0.6, RUN = 320, EYE = 22, WALKS = 3, HANGS = 5, ON_GROUND = 512, SIGHT = 1500;   // of Quake's own walking speed; how far its eye is from what it hangs on; Quake's names for how a body moves, and that it stands
/** While the game goes as fast as it can (fly.fast), what is only for whoever watches is drawn no oftener than every so many ms: what the fly sees is not that. */
const hurried = (o, ms) => { if (!window.flyQuake.fast) return false; const t = performance.now(); if (t - (o.shown || 0) < ms) return true; o.shown = t; return false; };
/** A fly on one of the game's two places (ui/flyQuakeSeat.js). */
function createQuakeFly(me) {
const view = createFlyView({ faces: FACE }), reactors = { ahead: createReactor(STANDING), left: createReactor(STANDING), right: createReactor(STANDING) }, mover = createMover({ side: FACE, lag: 1, by: 10, share: 0.15, fresh: true });
const atlas = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), a = atlas.getContext("2d", { willReadFrequently: true });
const fly = { view, atlas, reactors, walking: true, until: 0, still: 0, stood: 0, faced: null, gain: 3, driving: true, jumps: 0, bumps: 0, looks: 0, last: "", yaw: null, left: 0, hop: 0, at: null, moved: null, climbs: true, climb: null, eye: null, climbed: 0, flies: true, flight: null, flights: 0, limps: true, lame: false, wise: true, shoot: "moving", shot: null, shots: 0, hurts: 0, nod: 0, row: 0, rest: 0, remembers: true, memory: null, /** Water and flicker stand still in its eyes: look(). */ stills: true, careful: false, wary: true, temper: PLAIN,
    /** Whether it holds the trigger: for the gun of Avatar Town's big fly too. */
    get firing() { return !!fly.shot && fly.shot.aimed && fly.shot.hold > 0; },
    /** Whether it is in the air. */
    get aloft() { return !!fly.flight; },
    /** How much of "up" is ahead of it, to its left and over its back: [0, 0, 1] on the floor. For the big fly of Avatar Town. */
    get tilt() { const e = fly.eye; return e ? [e.f[2], e.u[0] * e.f[1] - e.u[1] * e.f[0], e.u[2]] : [0, 0, 1]; } };

const ready = me.ready, edict = me.edict, vec = (k) => Array.from(edict().v_float.slice(k, k + 3)), body = () => vec(PR.entvars.origin);

// ---- on the walls
function trace(a, b, all = false) { const e = edict(), t = SV.Move(a, vec(PR.entvars.mins), vec(PR.entvars.maxs), b, all ? SV.move.normal : SV.move.nomonsters, e); return { fraction: t.fraction, endpos: [...t.endpos], normal: [...t.plane.normal], startsolid: t.startsolid === true || t.allsolid === true, world: t.ent === SV.server.edicts[0] }; }
const deep = (n) => Climb.depth(vec(PR.entvars.mins), vec(PR.entvars.maxs), n);
/** Something solid under it, and neither sky nor what only the player's box runs into; and itself not in water, slime or lava. */
function good(o, n) { const is = Mod.contents, at = SV.PointContents(o); if (at === is.water || at === is.slime || at === is.lava) return false; const feet = Climb.feet(o, n, deep(n) + 2), under = feet.map(SV.PointContents); return under.includes(is.solid) && !under.includes(is.sky) && !feet.some((p) => Climb.skyAt(SV.server.worldmodel, p, n)); }
/** Whether the middle of it is on something: stone, no more than a hand deep. */
function firm(o, n) { const d = deep(n); return [2, 10].some((k) => { const p = o.map((v, i) => v - (d + k) * n[i]); return SV.PointContents(p) === Mod.contents.solid && !Climb.skyAt(SV.server.worldmodel, p, n); }); }
/** There it is: no weight, no speed of its own, and whatever it touches there is touched. */
function hold(o) { const e = edict(), v = e.v_float; v[PR.entvars.movetype] = HANGS; v[PR.entvars.flags] &= ~ON_GROUND; ED.SetVector(e, PR.entvars.velocity, [0, 0, 0]); ED.SetVector(e, PR.entvars.origin, o); SV.LinkEdict(e, true); }
function hang(at) { fly.climb = { o: at.o, n: at.n, f: at.f }; hold(at.o); }
/** Lets go, with a push, and faces where it faced, or away from the wall when that was straight up or down. */
function letGo(push = [0, 0, 0]) {
    const { f, n } = fly.climb, w = Math.hypot(f[0], f[1]) > 0.3 ? f : n; fly.climb = null; land(push);
    fly.yaw = Math.hypot(w[0], w[1]) > 0.01 ? Math.atan2(w[1], w[0]) * 180 / Math.PI : fly.yaw || 0; me.angles[0] = 0; me.angles[1] = ((fly.yaw % 360) + 360) % 360;
}
const wet = (p) => { const is = Mod.contents, at = SV.PointContents(p); return at === is.water || at === is.slime || at === is.lava; }, here = () => (fly.climb ? { f: fly.climb.f, u: fly.climb.n } : Climb.upright(fly.yaw ?? me.angles[1]));
/** Whether its wings are too hurt (ui/flyFlight.mjs), by the server's count too. In the air it then sits down on the first thing it can, and does not fall: under it may be lava. */
function wings() { const was = fly.lame; fly.lame = fly.limps && Air.lame(was, edict().v_float[PR.entvars.health]); if (fly.lame && !was) view.say("", "WINGS HURT"); if (fly.lame && fly.flight) fly.flight.least = 0; return !fly.lame; }
/** Off it goes, if it lives by the server's count: the page's own is a frame late, and a dead one that hung in the air left a body behind that stopped the game (2026-12-28). From the floor or from what it hangs on: the way it faces, turned by so many degrees. No room over it: false. */
function takeOff(deg = 0) {
    if (!fly.flies || fly.flight || edict().v_float[PR.entvars.health] <= 0 || !wings()) return false; const { f, u } = here(), o = body(), up = o.map((v, i) => v + 24 * u[i]), t = trace(o, up, true); if (t.startsolid || t.fraction < 1) return false;
    fly.eye = fly.eye || { f, u, eye: [0, 0, me.tall] }; fly.climb = fly.shot = null; fly.left = fly.hop = 0; fly.flight = Air.off(Climb.spin(f, u, deg * Math.PI / 180), u, Math.random); fly.flights++; hold(o); return true;
}
/** One frame in the air. */
function soar(dt) {
    const o = body(), s = fly.flight; if (edict().v_float[PR.entvars.movetype] !== HANGS) { fly.flight = fly.goal = null; return; } if (fly.goal && !Air.headFor(s, fly.goal, o, trace, dt)) fly.goal = null; const r = Air.flap((a, b) => trace(a, b, true), (p, n) => (!fly.goal || Air.near(fly.goal, p)) && good(p, n) && firm(p, n), wet, s, o, dt, Math.random, (p) => wary() && burns(p)); fly.yaw = s.yaw;
    if (r.how === "on") { hold(r.o); return; } fly.flight = null; fly.walking = false; fly.until = SV.server.time + STAND; if (fly.goal) { if (r.how === "sat") { fly.came = (fly.came || 0) + 1; fly.until += 4; } fly.goal = null; } if (r.how === "sat" && r.n[2] <= Climb.FLOOR && fly.climbs) { const { f, u } = Air.pose(s); fly.climbed++; hang({ o: r.o, n: r.n, f: Climb.bend(f, u, r.n) }); } else { hold(r.o); land(); }
}
/** Called to a place, o with n what faces away from there (2026-12-29, from the headset: ui/flyQuakeRide.mjs): it flies there, or, when it cannot fly or water is in it, turns and walks that way. */
function call(o, n = [0, 0, 1]) {
    if (!ready() || me.health <= 0 || !fly.driving || DUEL) return false; const t = toward(o); if (t.far < 48) return false; fly.shot = null; fly.goal = null; if (!wet(body()) && !wet(o) && (fly.flight || takeOff(t.left))) { fly.goal = { o: [...o], n, t: 0 }; return true; }
    turn(t.left); fly.walking = true; fly.until = SV.server.time + Math.min(6, 0.3 + t.far / (PACE * CL.forwardspeed.value)); return true;
}
/** Its weight comes back. */
function land(push = [0, 0, 0]) { const e = edict(), v = e.v_float; if (v[PR.entvars.movetype] === HANGS) { v[PR.entvars.movetype] = WALKS; ED.SetVector(e, PR.entvars.velocity, push); } }
/** One frame on the walls: where it is now is asked of the game, for a door may have pushed it. */
function crawl(dt) {
    if (edict().v_float[PR.entvars.movetype] !== HANGS) { letGo(); return; } const o = body(), c = Climb.creep(trace, good, firm, { ...fly.climb, o }, fly.walking && !fly.shot ? PACE * CL.forwardspeed.value * dt : 0);
    if (c.how === "lost") letGo(); else { if (c.how === "edge" && fly.eye) fly.eye = { ...fly.eye, eye: fly.eye.eye.map((v, i) => v + o[i] - c.o[i]), there: false }; hang(c);   // round an edge the body goes in one step, and the eye swings after it
        if (c.how === "back") { if (!fly.left && !fly.shot) turn((Math.random() < 0.5 ? -1 : 1) * (100 + 80 * Math.random())); } else if (fly.climb && c.n[2] > Climb.FLOOR) letGo(); }   // a floor is for walking
}
/** Its eye comes after its body; upright again, the game's own view does. */
function settle(dt) {
    if (!fly.eye) return; const c = fly.climb, a = fly.flight, to = a ? { ...Air.pose(a), eye: [0, 0, EYE] } : c ? { f: c.f, u: c.n, eye: c.n.map((x) => x * (EYE - deep(c.n))) } : { ...Climb.upright(me.angles[1]), eye: [0, 0, me.tall] };
    fly.eye = Climb.follow(fly.eye, to, dt); if (!c && !a && fly.eye.there) fly.eye = null;
}

/** Turns by `deg` (left is positive) over the next frames; while it turns it does not see (a fly's saccade). */
function turn(deg) { fly.left = deg; for (const r of Object.values(reactors)) r.reset(); }

// ---- its gun
const GUNS = [[64, 9, 8], [8, 7, 5], [4, 7, 4], [2, 6, 3], [1, 6, 2]];   // Quake's bit for a gun, the count of what it fires, and the key that takes it out: the best first. Not what bursts, which would hurt the fly
/** Whether it has something to shoot with; what bursts, and the axe, it changes for something better. */
function armed() { const bit = me.gun; for (const [b, n, key] of GUNS) if ((me.items & b) && me.count(n) > (b === 2 ? 1 : 0)) { if (!GUNS.some(([g, m]) => g === bit && me.count(m) > (g === 2 ? 1 : 0))) me.take(key); return true; } return false; }
/** left, up: where to, in degrees from where it faces; from: which side what its brain jumped at came from, or "" for what only moved. */
function aim(left, up, from) { fly.shot = { from, up: Math.max(-85, Math.min(85, up)), hold: 0.67, rest: 0.4, aimed: false }; fly.shots++; fly.still = 0; turn(left); }
/** Whether what moves there is the other fly. */
function mate({ left, up }) {
    const p = !DUEL && fly.other && fly.other.placed(); if (!p) return false; const t = toward(p), off = (t.left - left + 540) % 360 - 180; return Math.hypot(off, t.up - up) < 8 + Math.atan2(30, t.far) * 180 / Math.PI;
}
/** Which way a place is from how it stands, in degrees to the left and up, and how far. */
function toward(p) {
    const { f, n } = fly.climb || { ...Climb.upright(fly.yaw ?? me.angles[1]), n: [0, 0, 1] }, l = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]], o = body(), d = p.map((x, i) => x - o[i]), on = (v) => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], far = Math.hypot(...d);
    return { left: Math.atan2(on(l), on(f)) * 180 / Math.PI, up: Math.asin(Math.max(-1, Math.min(1, on(n) / Math.max(1, far)))) * 180 / Math.PI, far };
}
/** In a match: where the other is, if it lives; `seen`: only when nothing stands between them. */
function rival(seen) { const p = DUEL && fly.other && fly.other.alive() && fly.other.placed(); if (!p) return null; const o = body(), t = toward(p); return !seen || (SV.Move([o[0], o[1], o[2] + 16], [0, 0, 0], [0, 0, 0], [p[0], p[1], p[2] + 16], SV.move.nomonsters, edict()).fraction === 1) ? t : null; }
/** What it remembers of this level. */
const levels = new Map(), KEPT = "swek.fly.levels", mapNow = () => PR.GetString(PR.globals_int[PR.globalvars.mapname]);
/** It is kept in this browser between visits, for the first fly and the last dozen levels; not of your own room, which is another whenever you scan again. */
const kept = () => { try { return JSON.parse(localStorage.getItem(KEPT)) || {}; } catch (e) { return {}; } }, keeps = () => me === FIRST && !DUEL && fly.remembers;
function level() { const map = mapNow(); if (!levels.has(map)) levels.set(map, createMemory(keeps() && map !== "myroom" ? kept()[map] : null)); return fly.memory = levels.get(map); }
fly.keep = () => { const map = ready() && mapNow(), m = map && levels.get(map); if (!m || !m.size || !keeps() || map === "myroom") return; const all = kept(); delete all[map]; all[map] = m.save(); const names = Object.keys(all); for (const n of names.slice(0, -12)) delete all[n]; try { localStorage.setItem(KEPT, JSON.stringify(all)); } catch (e) {} };
fly.forget = () => { levels.clear(); fly.memory = null; try { localStorage.removeItem(KEPT); } catch (e) {} };
/** Where to, by what it remembers: degrees to turn, or null. `not`: a direction it has just bumped into. */
function roam(not = null) {
    const need = needs(); if (need !== null && (not === null || Math.abs(need) > 50)) return need;
    if (!fly.remembers || DUEL || !fly.driving) return null; const { f, n } = fly.climb || { ...Climb.upright(fly.yaw ?? me.angles[1]), n: [0, 0, 1] }, o = body(), up = fly.climb ? 0 : 18, from = o.map((v, i) => v + up * n[i]), start = trace(from, from).startsolid ? o : from, ways = [];
    for (let d = -180; d < 180; d += 30) { if (not !== null && Math.abs((d - not + 540) % 360 - 180) < 50) continue; const g = Climb.spin(f, n, d * Math.PI / 180), t = trace(start, start.map((v, i) => v + 640 * g[i])); if (!t.startsolid) ways.push({ deg: d, f: g, free: wary() && !fly.climb ? dry(start, g, 640 * t.fraction) : 640 * t.fraction }); }
    const w = level().way(o, ways, (q) => trace(start, q.map((v, i) => v + up * n[i])).fraction === 1, Math.random); fly.how = w && w.how; if (!w) return null; if (w.to && fly.climb) { const d = w.to.map((v, i) => v - o[i]), l = Math.hypot(...d) || 1; if ((d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / l > 0.5 && !over()) letGo(n.map((x) => 120 * x)); } /* what it wants is not on this wall */ return w.to ? toward(w.to).left : w.deg ? w.deg + 20 * (Math.random() - 0.5) : 0;
}
// ---- care: not its brain's
const WEAK = 60, FEW = 8, STUFF = { item_health: "health", item_armor1: "armour", item_armor2: "armour", item_armorInv: "armour", item_shells: "shells", item_spikes: "nails", item_cells: "cells", weapon_supershotgun: 2, weapon_nailgun: 4, weapon_supernailgun: 8, weapon_lightning: 64 };
const wary = () => fly.wary && me.health > 0, cares = () => fly.careful && fly.remembers && !DUEL && me.health > 0, weak = () => cares() && me.health < WEAK;
/** Badly hurt, and careful then: it does not shoot, runs out of sight of what it can see, and takes the health it knows of. The rule Doom's fly has (ui/flyDoom.mjs), not its brain's.
 * MEASURED, 2026-12-29, LibreQuake, 20 health, put where a monster of the level sees it, both games from the same spot: in 54 pairs it lived longer with this in 28 and shorter in 9 (by chance 3 in 1000), the middle one 5.9 seconds and not 2.1; within 30 seconds
 * 40 died and not 44. So it buys time, and seldom saves it. It is NOT that nobody sees it: they come after it, and it is seen as much as before; it is
 * a quarter to a half further from them. wise = false leaves it out. */
const shy9 = () => fly.wise && fly.lame && fly.driving && !DUEL && me.health > 0, notes = () => cares() || (fly.wise && fly.remembers && !DUEL && me.health > 0), MONSTER = 32;
/** The nearest that lives and that it could see, near or not behind it: { p, far }, or null. */
function enemy() {
    const V = PR.entvars, all = SV.server.edicts, o = body(), eye = [o[0], o[1], o[2] + (fly.climb ? 0 : 22)]; let best = null; for (let i = 1; i < SV.server.num_edicts; i++) {
        const e = all[i]; if (!e || e.free === true) continue; const v = e.v_float; if (!(v[V.flags] & MONSTER) || v[V.health] <= 0) continue; const p = [0, 1, 2].map((k) => v[V.origin + k] + (k === 2 ? 0.5 * (v[V.mins + 2] + v[V.maxs + 2]) : 0)), far = Math.hypot(...p.map((x, k) => x - o[k])); if (far > 1400 || (best && far > best.far)) continue; if (far > 300 && Math.abs(toward(p).left) > 135) continue;
        if (SV.Move(eye, [0, 0, 0], [0, 0, 0], p, SV.move.nomonsters, edict()).fraction === 1) best = { p, far };
    } return best;
}
/** 2026-12-29 -- for your real lamps (ui/flyLight.mjs), a few times a second: how much danger it is in, 0..1, and how often a button of the game was pressed, by whomever. A button is at rest where it is when the level begins; pressed or shot, it moves, and it knows by whom: a level also moves some by itself. */
function sense9(dt) {
    const e = me.health > 0 ? (DUEL ? rival(true) : enemy()) : null; fly.danger = feel({ was: fly.danger, dt, near: e ? Math.max(0, 1 - e.far / 1400) : 0, health: me.health, jolt: me.health < fly.health8 || fly.jumps > fly.jumps8 }); if (e) fly.side = e.p ? toward(e.p).left : e.left; else if (fly.jumps > fly.jumps8 && fly.last) fly.side = { left: 90, right: -90 }[fly.last] || 0; else if (!fly.danger) fly.side = null; fly.wet = wet(body()); fly.well = me.health; fly.health8 = me.health; fly.jumps8 = fly.jumps;
    const V = PR.entvars, all = SV.server.edicts, now = SV.server.time; if (!pads || pads.map !== mapNow() || now < pads.t) { pads = { map: mapNow(), t: now, all: [] }; for (let i = 1; i < SV.server.num_edicts; i++) { const b = all[i]; if (b && b.free !== true && PR.GetString(b.v_int[V.classname]) === "func_button") pads.all.push({ b, o: [0, 1, 2].map((k) => b.v_float[V.origin + k]), out: false }); } } pads.t = now;
    for (const q of pads.all) { const out = [0, 1, 2].some((k) => Math.abs(q.b.v_float[V.origin + k] - q.o[k]) > 0.5); if (out && !q.out && q.b.v_int[V.enemy] > 0 && q.b.v_int[V.enemy] <= SV.svs.maxclients) fly.presses++; q.out = out; }
}
/** 2026-12-29 -- a switch in your house opens a door in here: the nearest that is shut, within 60 metres, as if a button of the level had done it. Whether there was one. */
fly.open = () => {
    if (!ready()) return false; const V = PR.entvars, G = PR.globalvars, o = body(); let best = null; if (!gates || gates.map !== mapNow() || SV.server.time < gates.t) { gates = { map: mapNow(), all: [] }; for (let i = 1; i < SV.server.num_edicts; i++) { const b = SV.server.edicts[i]; if (b && b.free !== true && /^(func_)?door$/.test(PR.GetString(b.v_int[V.classname]))) gates.all.push({ b, o: [0, 1, 2].map((k) => b.v_float[V.origin + k]) }); } } gates.t = SV.server.time;
    for (const q of gates.all) { const v = q.b.v_float; if (q.b.free === true || !q.b.v_int[V.use] || !v[V.solid] || [0, 1, 2].some((k) => Math.abs(v[V.origin + k] - q.o[k]) > 0.5 || Math.abs(v[V.velocity + k]) > 0.01)) continue; const far = Math.hypot(...[0, 1, 2].map((k) => (v[V.absmin + k] + v[V.absmax + k]) / 2 - o[k])); if (far < 1920 && (!best || far < best.far)) best = { b: q.b, far }; }
    if (!best) return false; const keep = [PR.globals_int[G.self], PR.globals_int[G.other]]; PR.globals_int[G.self] = best.b.num; PR.globals_int[G.other] = edict().num; PR.globals_float[G.time] = SV.server.time; try { PR.ExecuteProgram(best.b.v_int[V.use]); } finally { [PR.globals_int[G.self], PR.globals_int[G.other]] = keep; } return true;
};
let gates = null, pads = null, felt = 0; fly.side = null; fly.wet = false; fly.well = 100; fly.danger = fly.presses = fly.jumps8 = 0; fly.health8 = 100;
/** Away from it, to the farthest place it can run to that it is not seen at; and there it stays a while. */
function sneak(now) {
    if (now < (fly.peeks || 0) && fly.peeks < now + 5) return; fly.peeks = now + 0.35; const e = enemy(); if (!e) { if (now >= fly.until - 0.1 && !fly.walking && (fly.hid = (fly.hid || 0) + 0.35) < HIDES) fly.until = now + 0.6; else if (fly.hid > HIDES + 10) fly.hid = 0; else if (fly.hid >= HIDES) fly.hid += 0.35; return; }
    fly.hid = 0; if (now < (fly.runs || 0) && fly.runs < now + 5) return; const { f, n } = fly.climb || { ...Climb.upright(fly.yaw ?? me.angles[1]), n: [0, 0, 1] }, o = body(), up = fly.climb ? 0 : 18, from = o.map((v, i) => v + up * n[i]), start = trace(from, from).startsolid ? o : from; let best = null;
    for (let k = 0; k < 12; k++) { const g = Climb.spin(f, n, k * Math.PI / 6), t = trace(start, start.map((v, i) => v + 480 * g[i]), true); if (t.startsolid) continue; let d = 480 * t.fraction; if (!fly.climb && wary()) d = dry(start, g, d); if (d < 40) continue; for (const q of d > 200 ? [d, d / 2] : [d]) { const p = start.map((v, i) => v + (q - 8) * g[i]), out = SV.Move([p[0], p[1], p[2] + 4], [0, 0, 0], [0, 0, 0], e.p, SV.move.nomonsters, edict()).fraction < 1, v = (out ? 900 - 0.5 * q : 0) + Math.hypot(...p.map((x, i) => x - e.p[i])); if (!best || v > best.v) best = { v, k, d: q }; } }
    if (!best) return; fly.shot = null; turn(((30 * best.k + 180) % 360) - 180); fly.walking = true; fly.until = fly.runs = now + Math.max(0.5, Math.min(2.2, best.d / CL.forwardspeed.value + 0.3)); fly.sneaks = (fly.sneaks || 0) + 1;
}
const HIDES = 20;
/** Whether who steps off there comes down in lava or slime, or in it stands. */
function burns(p) { const is = Mod.contents, t = SV.Move(p, [0, 0, 0], [0, 0, 0], [p[0], p[1], p[2] - 4096], SV.move.nomonsters, edict()), at = SV.PointContents([t.endpos[0], t.endpos[1], t.endpos[2] + 1]); return at === is.lava || at === is.slime; }
/** Whether it hangs over that: then it does not let go. */
const over = () => wary() && burns(body());
/** How far it could walk that way, of `free`, before that. */
const dry = (o, f, free) => { for (let d = 48; d < free; d += 48) if (burns(o.map((v, i) => v + d * f[i]))) return d - 48; return free; };
/** Whether it could use one of those now. */
function wants(what) { const has = me.items; return typeof what === "number" ? !(has & what) : what === "health" ? me.health < 75 : what === "armour" ? !(has & 57344) : what === "shells" ? me.count(6) < 3 * FEW : what === "nails" ? !!(has & 12) && me.count(7) < 3 * FEW : what === "cells" && !!(has & 64) && me.count(9) < 3 * FEW; }
/** Nothing in its gun, or nearly: then it goes for what fills it. */
const short = () => cares() && !GUNS.some(([b, n]) => (me.items & b) && me.count(n) >= FEW);
/** What lies about and it can go straight to: remembered, a few of the level's things at each look. */
function spot() {
    if (!notes()) return; const V = PR.entvars, all = SV.server.edicts, n = SV.server.num_edicts, o = body(), at = fly.climb ? o : [o[0], o[1], o[2] + 18], m = level(); if (SV.server.time < fly.when) m.anew(); fly.when = SV.server.time;
    for (let i = 0; i < 40; i++) { const e = all[fly.nth = ((fly.nth || 0) + 1) % n]; if (!e || e.free === true) continue; const what = STUFF[PR.GetString(e.v_int[V.classname])]; if (!what) continue; const v = e.v_float, p = [0, 1].map((k) => v[V.origin + k] + 0.5 * (v[V.mins + k] + v[V.maxs + k])); p.push(v[V.origin + 2] + 26); if (Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) > 900) continue; if (trace(at, p).fraction < 1) continue; m.saw(what, p, o, v[V.solid] === 1); }
}
/** The way to what it needs most, or null: health when weak, then what fills its gun; and what it could use and lies near. */
function needs() {
    if (!(cares() || shy9()) || fly.shot) return null; const n = fly.climb ? fly.climb.n : [0, 0, 1], o = body(), up = fly.climb ? 0 : 18, from = o.map((v, i) => v + up * n[i]), start = trace(from, from).startsolid ? o : from, clear = (q) => { const d = q.map((v, i) => v - o[i]), l = Math.hypot(...d) || 1; return trace(start, [q[0], q[1], q[2] + up]).fraction > 0.97 && dry(start, d.map((v) => v / l), l) === l; }, m = level();
    const w = (!cares() && m.seek(o, (k) => k === "health", clear)) || (weak() && m.seek(o, (k) => k === "health", clear)) || (cares() && short() && m.seek(o, (k) => k !== "health" && k !== "armour" && wants(k), clear)) || (cares() && m.seek(o, wants, clear, 2)); if (!w) return null; if (fly.climb && over()) return null; fly.how = "needs"; if (fly.climb) letGo(fly.climb.n.map((x) => 60 * x)); return toward(w.to).left;
}
/** It was hurt, and the game says from where, as it says to whoever plays: it turns on that, also while it walks. */
function hurt(from) {
    if (!fly.driving || fly.flight || !ready() || me.health <= 0) return; const { f, n } = fly.climb || { ...Climb.upright(fly.yaw ?? me.angles[1]), n: [0, 0, 1] }, l = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]], on = (v) => v[0] * from[0] + v[1] * from[1] + v[2] * from[2];
    const shy = DUEL && me.health < fly.temper.shy; fly.hurts++; if (fly.shot && !shy) return; if (shy) fly.shot = null; fly.row = 0; if (fly.shoot && !shy9() && armed() && !weak() && !shy) aim(Math.atan2(on(l), on(f)) * 180 / Math.PI, Math.asin(Math.max(-1, Math.min(1, on(n)))) * 180 / Math.PI, ""); else if (fly.flies) flee(on(l) > 0.4 ? "left" : on(l) < -0.4 ? "right" : "ahead");
}
/** From what was coming, and away, without stopping to look. */
function flee(side) { if (takeOff(side === "left" ? -100 : side === "right" ? 100 : (Math.random() < 0.5 ? -1 : 1) * 150)) return; const hung = fly.climb && !over() && fly.climb; if (hung) letGo(hung.n.map((x) => 220 * x)); turn(side === "left" ? -100 : side === "right" ? 100 : (Math.random() < 0.5 ? -1 : 1) * 150); fly.hop = hung || fly.climb ? 0 : 4; fly.walking = true; fly.until = SV.server.time + 2; fly.still = 0; }
/** It turns to it, fires, and then: from what was coming it runs, for the rest it looks again when the smoke is gone. */
function gun(dt) {
    const s = fly.shot, to = s && s.hold > 0 ? s.up : 0, d = to - fly.nod; fly.nod += Math.sign(d) * Math.min(Math.abs(d), 300 * dt); if (!s) return;
    if (s.hunts) { const r = rival(true); if (r) { const left = r.left + (s.off ? s.off[0] : 0), up = r.up + (s.off ? s.off[1] : 0); fly.left = Math.abs(left) < 1 ? 0 : left; s.up = Math.max(-85, Math.min(85, up)); } }   // in a match its gun stays on the other for as long as it sees it
    if (!s.aimed) { s.aimed = !fly.left && fly.nod === s.up; return; } if (s.hold > 0) { s.hold -= dt; return; } if ((s.rest -= dt) > 0) return; fly.shot = null; fly.walking = fly.rest > SV.server.time; fly.until = SV.server.time + (fly.walking ? WALK : 0.7); if (s.from) flee("ahead");
}

/** Draws in a corner of the game's own canvas, and leaves everything as it was. across, down: the tangent of half the view. */
function aside(corner, across, down, gamma, draw) {
    const rect = R.refdef.vrect, keep = { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, angles = [...R.refdef.viewangles], org = [...R.refdef.vieworg];
    const fov = [R.refdef.fov_x, R.refdef.fov_y], per = [R.perspective[0], R.perspective[5]], was = [V.gamma.value, R.drawviewmodel.value, R.waterwarp.value];
    Object.assign(rect, corner); [R.refdef.fov_x, R.refdef.fov_y] = [across, down].map((x) => 2 * Math.atan(x) * 180 / Math.PI); R.perspective[0] = 1 / across; R.perspective[5] = 1 / down;
    V.gamma.value = gamma; R.drawviewmodel.value = 0; R.waterwarp.value = 0;
    try { draw(); } finally {
        Object.assign(rect, keep); [R.refdef.fov_x, R.refdef.fov_y] = fov; [R.perspective[0], R.perspective[5]] = per; [V.gamma.value, R.drawviewmodel.value, R.waterwarp.value] = was;
        for (let i = 0; i < 3; i++) { R.refdef.viewangles[i] = angles[i]; R.refdef.vieworg[i] = org[i]; }
    }
}
/** 2026-12-29 -- WHILE IT STANDS, WATER, SKY, TORCHES AND FLICKERING LIGHTS HOLD STILL IN ITS EYES, and only there: the game's own picture goes on. It took their waves for something that comes, and jumped from the same pond again and again. Its views are drawn
 * at the moment it stopped (`held`); who moves, moves, for that comes from the server. window.flyQuake.stills = false gives it the waves back. A RULE and no fly's: a real one gets used to such things, and that was tried first and helped only where it was tuned.
 * MEASURED, LibreQuake, the same places with and without, jumps a minute with nobody there: on six levels that settings were tried on 1.9 and 0.9, on six others 6.4 and 0; beside water 1.6 and 0. Comings it noticed: 55 of 63 without, 46 of 51 with; no sooner, all in all. */
let held = null;
/** In a headset one of the five a picture, and the brain is asked when all are there: five at once, read back from the graphics card, would be a picture too late. */
function look(only = null) {
    const side = FACE / (SCR.devicePixelRatio || 1), player = body();
    const eye = fly.eye || { ...Climb.upright(me.angles[1]), eye: [0, 0, me.tall] };
    if (!fly.still || held === null || held.map !== mapNow()) held = { map: mapNow(), real: Host.realtime, t: CL.state.time };
    const keep = [Host.realtime, CL.state.time, CL.state.oldtime]; if (fly.stills) { /* what has burnt out by now would shine again then */ for (const l of [R.particles, CL.dlights]) for (const x of l || []) if (x.die < CL.state.time) x.die = -1; Host.realtime = held.real; CL.state.time = CL.state.oldtime = held.t; }
    try { aside({ x: 0, y: VID.height - side, width: side, height: side }, 1, 1, 0.55, () => {
        for (let i = 0; i < 3; i++) R.refdef.vieworg[i] = player[i] + eye.eye[i];
        Climb.viewsOf(eye.f, eye.u).forEach(([f, u], i) => {
            if (only !== null && i !== only) return;
            Climb.anglesOf(f, u).forEach((v, k) => { R.refdef.viewangles[k] = v; });
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); me.seeing(R.RenderScene);
            a.filter = `brightness(${fly.gain.toFixed(2)})`;
            a.drawImage(VID.mainwindow, 0, VID.mainwindow.height - FACE, FACE, FACE, i * FACE, 0, FACE, FACE);
        });
    }); } finally { [Host.realtime, CL.state.time, CL.state.oldtime] = keep; if (fly.stills) R.AnimateLight(); }
}

/** In a match it goes to the other three times in four, more or less: Quake lets whoever plays hear where the other is. Which way, or null. */
function hunt() {
    fly.stretch = 0; const r = Math.random() < fly.temper.hunts ? rival(false) : null; if (!r) return null; if (room && room.walk && mapNow() === ROOM && !rival(true)) { const o = body(), w = wayTo(room.walk, o, fly.other.placed()); if (w && w.far > 24) { fly.stretch = w.far; fly.guided = (fly.guided || 0) + 1; return toward([w.p[0], w.p[1], o[2]]).left + 6 * (Math.random() - 0.5); } }   // 2026-12-28 -- in your house: through the door and round the sofa (world/roomWays.mjs)
    return r.left + 50 * (Math.random() - 0.5);
}
function think() {
    if (!ready()) return; const now = SV.server.time, dt = fly.at === null ? 0 : now - fly.at; if (dt < 0) { fly.at = fly.moved = null; return; } if (fly.rides && fly.nthFace < 5) look(fly.nthFace++); if (fly.at !== null && (dt < LOOK - 0.004 || (fly.rides && fly.nthFace < 5))) return; fly.at = now;   // the game's own clock, which goes slower than ours where the pictures take long
    if (fly.rides) fly.nthFace = 0; else look(); fly.looks++; const alive = me.health > 0; if (alive) { level().note(body(), dt); spot(); } else if (fly.lived) { level().died(body()); fly.keep(); } fly.lived = alive;
    if (!fly.shot && !fly.flight && (now >= fly.until || fly.until > now + 5)) { if (!fly.walking) fly.row = 0; fly.walking = !fly.walking; if (weak() || (shy9() && !(fly.hid > 0 && fly.hid < HIDES))) fly.walking = true; fly.until = now + (fly.walking ? WALK : STAND); fly.moved = null; if (fly.driving && fly.walking && alive && Math.random() < (DUEL ? fly.temper.wings : WINGS) && takeOff(hunt() ?? roam() ?? 60 * (Math.random() - 0.5))) { /* and off, for no reason but its own */ } else if (fly.climb && fly.driving && fly.walking) { if (Math.random() < 0.1 && !over()) letGo(fly.climb.n.map((x) => 60 * x)); else turn(hunt() ?? roam() ?? 100 * (Math.random() - 0.5)); } else if (fly.driving && fly.walking && alive) { const h = hunt() ?? roam(); if (h !== null) turn(h); if (h !== null && fly.stretch) fly.until = now + Math.min(2 * WALK, 0.15 + fly.stretch / (PACE * CL.forwardspeed.value) + Math.abs(h) / 300); } }
    const m = edict().v_float, moves = Math.hypot(m[PR.entvars.velocity], m[PR.entvars.velocity1], m[PR.entvars.velocity2]) > 5; const yaw = me.angles[1], turns = yaw !== fly.faced || !!(fly.eye && !fly.eye.there); fly.faced = yaw; fly.still = moves || turns || (fly.driving && (fly.left || fly.walking || fly.shot || fly.nod || fly.flight)) ? 0 : fly.still + 1;   // you drive: whenever you stand still
    if (fly.still) fly.stood++; else for (const r of Object.values(reactors)) r.reset();
    if (fly.still && !fly.left) for (const [i, name] of ["ahead", "left", "right"].entries()) {
        const d = a.getImageData(i * FACE, 0, FACE, FACE).data, j = reactors[name].push(d, FACE, FACE, dt); if (!j || fly.left) continue;
        const side = name === "ahead" ? j.side : name; fly.jumps++; fly.last = side; view.say(side, side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${side}`);
        if (fly.driving && alive) { if (fly.shoot && !shy9() && armed()) aim(ASKEW[i] - j.az, j.up, side); else flee(side); }
    }
    if (DUEL && fly.driving && alive && !fly.shot && !fly.flight && !fly.left && now >= (fly.again || 0)) { const r = rival(true); if (r && r.far < SIGHT && armed()) { const T = fly.temper, by = () => T.off * (2 * Math.random() - 1); aim(r.left, r.up, ""); Object.assign(fly.shot, { hunts: true, hold: T.hold, rest: 0.2, off: [by(), by()] }); fly.again = now + T.again + Math.random(); } }
    if (!(now - felt < 0.2 && now >= felt)) { sense9(Math.min(1, now - felt)); felt = now; }
    if (shy9() && !fly.flight) sneak(now);
    if (fly.shoot === "moving" && !shy9() && fly.driving && alive && fly.still && !fly.left && (now >= fly.rest || fly.rest > now + 9)) { if (fly.still === 1) mover.reset(); const b = mover.push(a.getImageData(0, 0, 3 * FACE, FACE).data, 3); if (b && !mate(b) && armed()) { aim(b.left, b.up, ""); if (++fly.row > 2) { fly.row = 0; fly.rest = now + 4; } } }   // three in a row, and it goes on: a slipgate moves for ever
    if (!hurried(fly, 60)) view.draw(atlas, atlas);
    // the eye gets used to the light: slowly, so that it is not itself taken for something moving
    if (!fly.still) { const d = a.getImageData(0, 0, FACE, FACE).data; let sum = 0; for (let i = 0; i < d.length; i += 64) sum += d[i] + d[i + 1] + d[i + 2]; const mean = sum / (3 * d.length / 64); fly.gain = Math.max(1, Math.min(8, fly.gain * Math.pow(70 / Math.max(2, mean), 0.05))); }   // and not while it stands and listens for what moves
    // the bump reflex: not the brain's
    const p = body(); if (!fly.walking || fly.shot || fly.flight) fly.moved = null; else if (!fly.moved || now - fly.moved.at > 0.5) { if (fly.moved && fly.driving && !fly.left && Math.hypot(p[0] - fly.moved.p[0], p[1] - fly.moved.p[1], fly.climb ? p[2] - fly.moved.p[2] : 0) < 24) { fly.bumps++; if (fly.memory) fly.memory.blocked(); turn(roam(0) ?? (Math.random() < 0.5 ? -1 : 1) * (90 + 90 * Math.random())); } fly.moved = { at: now, p }; }
}

/** Where its gun looks when it hangs: as it faces, and up or down by its nod. */
const tip = (f, n) => { const l = [n[1] * f[2] - n[2] * f[1], n[2] * f[0] - n[0] * f[2], n[0] * f[1] - n[1] * f[0]], r = -fly.nod * Math.PI / 180; return [Climb.spin(f, l, r), Climb.spin(n, l, r)]; };
/** The fly's hand on the controls, after yours. */
function steer() {
    const dt = Math.min(0.1, Host.frametime), on = ready(), alive = me.health > 0; if (on && fly.climb && !(alive && fly.driving && fly.climbs)) letGo(); if (on && fly.flight && !(alive && fly.driving && fly.flies)) { fly.flight = null; land(); me.angles[0] = 0; } if (!on || !alive) fly.climb = fly.flight = fly.eye = null; if (on) wings();   // in your hands it falls, and dead
    if (on && !fly.climb && !fly.flight && edict().v_float[PR.entvars.movetype] === HANGS) edict().v_float[PR.entvars.movetype] = WALKS;   // a game saved while it hung there, and loaded: Quake itself never has a player so
    if (!fly.driving || !on) { if (fly.held) { me.press(me.n ? 0 : null, false, false); fly.held = false; } fly.yaw = null; fly.shot = null; fly.nod = 0; if (on) settle(dt); return; }
    if (fly.yaw === null) fly.yaw = me.angles[1];
    if (fly.left) { const step = Math.sign(fly.left) * Math.min(Math.abs(fly.left), 300 * dt); if (fly.climb) fly.climb.f = Climb.spin(fly.climb.f, fly.climb.n, step * Math.PI / 180); else fly.yaw += step; fly.left -= step; if (Math.abs(fly.left) < 0.5) fly.left = 0; }
    if (alive) gun(dt); else { fly.shot = null; fly.nod = 0; }
    if (fly.flight) soar(dt); else if (fly.climb) crawl(dt); else if (fly.climbs && alive && fly.walking && !fly.left && !fly.shot && (edict().v_float[PR.entvars.flags] & ON_GROUND) && edict().v_float[PR.entvars.movetype] === WALKS) {
        const o = body(), { f } = Climb.upright(fly.yaw), wall = Climb.meet(trace, good, o, f), at = wall && Climb.creep(trace, good, firm, wall, 0); if (at && at.how !== "back" && at.how !== "lost") { const from = fly.eye || { f, u: [0, 0, 1], eye: [0, 0, me.tall] }; fly.eye = { ...from, eye: from.eye.map((v, i) => v + o[i] - at.o[i]), there: false }; fly.climbed++; hang(at); }
    }
    settle(dt); const [pitch, yaw] = fly.flight ? Climb.anglesOf(...Object.values(Air.pose(fly.flight))) : fly.climb ? Climb.anglesOf(...tip(fly.climb.f, fly.climb.n)) : [-fly.nod, fly.yaw]; me.angles[0] = pitch; me.angles[1] = ((yaw % 360) + 360) % 360;
    let halt = false; if (wary() && !fly.climb && !fly.flight && !fly.shot && (fly.walking || fly.left) && (edict().v_float[PR.entvars.flags] & ON_GROUND)) { const o = body(), { f } = Climb.upright(fly.yaw); halt = burns([o[0] + 48 * f[0], o[1] + 48 * f[1], o[2]]) && !burns(o); if (halt && !fly.left) { if (fly.memory) fly.memory.blocked(); fly.balks = (fly.balks || 0) + 1; turn(roam(0) ?? 180); } }   // a step short of lava it stands, and turns
    const jump = fly.hop > 0; if (jump) fly.hop--; fly.held = true;
    me.press(!halt && !fly.climb && !fly.shot && !fly.flight && (fly.walking || fly.left) ? (weak() || shy9() ? 1 : PACE) * CL.forwardspeed.value : 0, jump, alive ? fly.firing : SV.server.time % 2 < 0.1);   // dead: the button that starts the level again, or puts it back in it
}
/** How it stands there, for who sees it: which way it faces, what is up for it, where its feet are, and which picture of it. */
function stance() {
    const o = body(), dead = me.health <= 0, { f, u } = (!dead && (fly.eye || (fly.climb && { f: fly.climb.f, u: fly.climb.n }))) || Climb.upright(me.angles[1]), low = fly.climb ? deep(fly.climb.n) : fly.flight ? 8 : 24, n = fly.climb ? fly.climb.n : fly.flight ? u : [0, 0, 1];
    return dead ? { f, u: [0, 0, -1], at: [o[0], o[1], o[2] - 24 + 21], dead } : { f, u, at: o.map((x, i) => x - low * n[i]), beats: !!fly.flight };   // a dead fly lies on its back
}
/** Somebody's hands on the second place (ui/flyQuakeHands.mjs), or null: it is the fly's again. They turn and look up and down from where it faces. */
function hands(h) {
    if (!me.hand) return; if (!h) { if (!fly.driving) { fly.driving = true; me.press(0, false, false); } return; } if (fly.driving) { fly.driving = false; fly.left = 0; } const a = me.angles, H = me.hand;
    a[1] = (((a[1] + h.left) % 360) + 360) % 360; a[0] = Math.max(-70, Math.min(80, (a[0] > 180 ? a[0] - 360 : a[0]) - h.up)); H.ahead = RUN * h.ahead; H.side = RUN * h.side; H.jump = h.jump; H.fire = h.fire; if (h.gun) H.key = h.gun;
}
/** The game as anybody would see it from there, on the canvas fly.window, for who plays there: no more than thirty times a second. */
function sight() {
    const t = performance.now(); if (!ready()) return; if (fly.window && t - (fly.drawn || 0) >= 32) { fly.drawn = t; gunsight(fly.window); fly.frames = (fly.frames || 0) + 1; }
    // 2026-12-28 -- and for the highlights (ui/flyReel.mjs): so many times a second of the game, and fewer where the game goes slower than life
    const now = SV.server.time, L = fly.lens; if (!L || L.off || window.flyQuake.fast || (now >= L.t && now - L.t < L.each)) return; const real = (t - L.at) / 1000, went = now - L.t; if (went > 0 && went < 2 && real > 0) L.each = Math.max(1 / 12, Math.min(0.4, L.each * 0.8 + 0.2 / 12 / Math.min(1, Math.max(0.2, went / real)))); L.t = now; L.at = t; gunsight(L.canvas, false); L.took(now);
}
/** 2026-12-29 -- where the camera behind it is (ui/flyBehind.mjs), and the fly as that camera sees it. A dot goes the way there: the fly's own box would stop at every step. */
function behind(tall) { const s = stance(), n = s.f && s.dead ? [0, 0, 1] : s.u, t = performance.now(), dt = Math.min(0.2, (t - (fly.chasedAt || t)) / 1000); fly.chasedAt = t; fly.follow = fly.follow || createBehind(); const c = fly.follow({ mid: s.at.map((x, i) => x + 12 * n[i]), at: s.at, f: s.f, u: n }, (a, b) => { const r = SV.Move(a, [0, 0, 0], [0, 0, 0], b, SV.move.nomonsters, edict()); return r.startsolid || r.allsolid ? 0 : r.fraction; }, dt); return { ...c, fov: 2 * Math.atan(tall), dead: !!s.dead }; }
/** plain: with its health and its shots; without, for a replay: brighter, for it is seen small and Quake is dark. */
function gunsight(to, plain = true) {
    const ratio = SCR.devicePixelRatio || 1, w = Math.min(to.width, VID.mainwindow.width), h = Math.min(Math.round(w * to.height / to.width), VID.mainwindow.height), tall = h / w, e = fly.eye || { ...Climb.upright(me.angles[1]), eye: [0, 0, me.tall] }, g = to.getContext("2d");
    const c = plain && fly.behind ? behind(tall) : null; if (plain) fly.chased = c; aside({ x: 0, y: VID.height - h / ratio, width: w / ratio, height: h / ratio }, 1, tall, plain ? V.gamma.value : Math.min(0.62, V.gamma.value), () => {
        const o = c ? c.eye : body(), a = c ? Climb.anglesOf(c.f, c.u) : fly.eye ? Climb.anglesOf(e.f, e.u) : me.angles; for (let i = 0; i < 3; i++) { R.refdef.vieworg[i] = o[i] + (c ? 0 : e.eye[i]); R.refdef.viewangles[i] = a[i]; } gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); me.seeing(R.RenderScene); g.drawImage(VID.mainwindow, 0, VID.mainwindow.height - h, w, h, 0, 0, to.width, to.height);
    }); const W = to.width, H = to.height, left = { 1: 6, 2: 6, 4: 7, 8: 7, 16: 8, 32: 8, 64: 9 }[me.gun];
    if (!c) { g.fillStyle = "#fffc"; g.fillRect(W / 2 - 1, H / 2 - 5, 2, 10); g.fillRect(W / 2 - 5, H / 2 - 1, 10, 2); } if (!plain) return; g.font = "700 22px system-ui, sans-serif"; g.textBaseline = "bottom"; g.fillStyle = "#000a"; g.fillRect(8, H - 38, fly.lame ? 540 : 300, 30); g.fillStyle = "#ffd9a0"; g.textAlign = "left"; g.fillText(me.health > 0 ? `Health ${Math.round(me.health)}     Shots ${left ? me.count(left) : "-"}${fly.lame ? "     Wings hurt: it walks" : ""}` : "Dead. Fire to start again.", 16, H - 11);
}
/** 2026-12-28 -- put down at p, on its feet, turned to q: the cup's face-off. */
function put(p, q) { fly.climb = fly.flight = fly.eye = fly.shot = null; fly.left = fly.hop = fly.nod = 0; const e = edict(); land(); ED.SetVector(e, PR.entvars.origin, p); ED.SetVector(e, PR.entvars.velocity, [0, 0, 0]); SV.LinkEdict(e, true); fly.yaw = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; me.angles[1] = ((fly.yaw % 360) + 360) % 360; fly.walking = false; fly.until = SV.server.time + 1; fly.again = SV.server.time + 0.4 + 0.5 * Math.random(); }
/** For the ride in a headset: stance(), and where its eye is; null where there is no game. */
const stance9 = () => { if (!ready()) return null; const e = fly.eye || { eye: [0, 0, me.tall] }, o = body(); return { ...stance(), eye: o.map((v, i) => v + e.eye[i]) }; };
return Object.assign(fly, { call, stance9, health9: () => me.health, sees: (draw) => me.seeing(draw), rides: false, nthFace: 0, goal: null, came: 0, takeOff, put, meets: () => !!rival(true), think, steer, hurt, hands, sight, window: null, stance, placed: () => (ready() ? body() : null), alive: () => ready() && me.health > 0 });
}
/* global Host, Mod, MSG */

/** How many of them live here: 2 with "-two" in the page's address (or "+two"). The first is window.flyQuake, and what it was before; the second, if there is one, is flyQuake.other. */
const TWO = /[?&+\s-]two\b/.test(decodeURIComponent((globalThis.location && location.search) || "")) || DUEL, fly = createQuakeFly(FIRST), flies = [fly]; window.flyQuake = fly;
if (TWO) { forTwo(DUEL); const second = createQuakeFly(SECOND); second.other = fly; fly.other = second; flies.push(second); SECOND.hurt = (from) => { try { second.hurt(from); } catch (e) { second.error = String((e && e.message) || e); } }; }
// ---- a level that is not one of the game's: your scanned room, from the town this page is in (world/roomLevel.mjs)
const room = (() => { try { return window.parent !== window && window.parent.swekLevel || null; } catch (e) { return null; } })(), ROOM = "myroom";
if (room) {
    const load = COM.LoadFile; COM.LoadFile = function (name) { return String(name).toLowerCase() === `maps/${ROOM}.bsp` ? room.file.slice(0) : load.apply(this, arguments); };
    // its pictures in all their colours: the game's own have 256, most of them brown
    const pictures = Mod.LoadTextures; Mod.LoadTextures = function () { pictures.apply(this, arguments); if (Mod.loadmodel.name !== `maps/${ROOM}.bsp`) return; room.atlas.forEach((s, i) => { GL.Bind(0, Mod.loadmodel.textures[i].texturenum); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, s.w, s.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(s.rgba)); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }); };
}

// ---- a level with more walls than WebQuake has room for the light of: it stops the game for good ("AllocBlock: full"), and after a dozen arenas a cup came to one. What finds no room shares the last corner, and the next match is elsewhere
const lay = R.AllocBlock, crowded = new Set(); R.AllocBlock = function (surf) {
    const w = (surf.extents[0] >> 4) + 1, h = (surf.extents[1] >> 4) + 1, A = R.allocated; for (let i = 0; i < 1024 - w; i++) { let top = 0, j = 0; for (; j < w; j++) { const v = A[i + j]; if (v + h > 1024) break; if (v > top) top = v; } if (j === w) return lay.apply(this, arguments); i += j; }
    surf.light_s = 1024 - w; surf.light_t = 1024 - h; fly.dim = (fly.dim || 0) + 1; crowded.add(String(R.currentmodel.name).replace(/^maps\/|\.bsp$/g, ""));
};

// ---- the two of them against each other
const CUPS = "swek.fly.cups", LINE = "swek.fly.line", stored = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const line = BREED ? createLine({ kept: stored(LINE) }) : null, cup = line ? createCup({ flies: line.tempers }) : CUP ? createCup({ cups: stored(CUPS) }) : null;
/** Who plays the next match takes the two places, with his habits. */
function enter() { const two = match.yard >= 0 ? [cup.flies[match.yard], YARD] : cup.pair.map((i) => cup.flies[i]); two.forEach((t, k) => { flies[k].temper = t; }); match.names = two.map((t) => t.name); }
/** FLIES THAT GET BETTER (ui/flyBreed.mjs; "-breed" in the page's address): after the final the champion plays the plain fly, and then the next generation has its cup. True: that was it for this match. */
function generations(go) {
    if (!line) return false; if (match.yard >= 0) { if (!match.told) { match.told = true; line.measured(match.yard, ...match.score); store(LINE, line.save()); } else if (go) { const order = [match.yard, ...cup.table().map((r) => r.i).filter((i) => i !== match.yard)]; line.next(order, Math.random); store(LINE, line.save()); cup.renew(line.tempers); match.yard = -1; match.told = false; enter(); } return true; }
    if (go && cup.champion >= 0) { match.yard = cup.champion; enter(); return true; } return false;
}
/** Another cup now, with whoever has come (ui/flyCupGuests.mjs). */
if (cup && !line) fly.newCup = () => { cup.renew(match.four ? match.four() : cup.flies); match.over = true; match.ended = SV.server.time - match.rest; match.skip = true; };
if (line) fly.anew = () => { line.reset(); store(LINE, line.save()); cup.renew(line.tempers); match.yard = -1; match.told = false; match.over = true; match.ended = SV.server.time - match.rest; enter(); };
let match = null; if (DUEL) { match = fly.match = createMatch(line ? { to: CUP_TO, long: CUP_LONG, rest: 3 } : CUP ? { to: CUP_TO, long: CUP_LONG, rest: CUP_REST } : {}); if (cup) { match.cup = cup; match.line = line; match.yard = -1; enter(); } fetch("/quake/status").then((r) => r.json()).then((s) => { match.arenas = arenas(s.arenas); }).catch(() => { match.arenas = []; }); }
/** Whose places they are, as the page's player sees it. */
const names = () => { const n = match.names || NAMES; return [fly.driving ? n[0] : "You", fly.other.driving ? n[1] : "A friend"]; };
/** A FACE-OFF, a rule of the cup's (ui/flyCup.mjs): two flies that have not had each other in sight for APART seconds are brought together: one is put down in clear sight of the other, on the same floor. Without it they hardly met: in 105 seconds of the game
 *  on one arena and 58 on another nobody shot anybody. Not when somebody plays one of them. */
let met = 0; const APART = 12; function faceOff(now) {
    if (now < met || fly.meets()) met = now; if (now - met < APART || match.over || !flies.every((f) => f.driving && f.alive())) return; met = now - APART + 1; const [a, b] = Math.random() < 0.5 ? flies : [...flies].reverse(), e = [FIRST, SECOND][flies.indexOf(a)].edict(), lo = [-16, -16, -24], hi = [16, 16, 32], go = (p, q) => SV.Move(p, lo, hi, q, SV.move.nomonsters, e), o = a.placed(), foot = go(o, [o[0], o[1], o[2] - 600]).endpos; if (SV.PointContents([foot[0], foot[1], foot[2] - 20]) !== Mod.contents.empty) return; const at = [foot[0], foot[1], foot[2] + 1], turn = Math.random() * 6.28; if (go(at, at).startsolid === true) return;
    for (const far of [380, 280, 200]) for (let i = 0; i < 12; i++) { const w = turn + i * Math.PI / 6, p = [at[0] + far * Math.cos(w), at[1] + far * Math.sin(w), at[2]], t = go(at, p); if (t.startsolid === true || t.fraction < 1) continue; const d = go(p, [p[0], p[1], p[2] - 200]).endpos; if (at[2] - d[2] > 40 || SV.PointContents([d[0], d[1], d[2] - 20]) !== Mod.contents.empty) continue; const q = [d[0], d[1], d[2] + 1]; b.put(q, at); a.put(at, q); match.faceOffs = (match.faceOffs || 0) + 1; met = now; return; }
}
const next = (map) => { let to = after(match.arenas, map); for (let k = 0; k < match.arenas.length && crowded.has(to); k++) to = after(match.arenas, to); return to; };
function referee() { if (!match || !SECOND.ready()) return; const on = PR.entvars.frags, map = PR.GetString(PR.globals_int[PR.globalvars.mapname]); match.who = names(); if (cup) faceOff(SV.server.time); const go = match.step([0, 1].map((i) => SV.svs.clients[i].edict.v_float[on]), SV.server.time); if (match.skip && go) { match.skip = false; enter(); } else if (cup && match.over && !match.skip && !generations(go)) { if (!cup.last) { cup.done(match.score); if (cup.champion >= 0 && !line) store(CUPS, cup.cups); } else if (go) { const done = cup.champion >= 0; cup.next(); if (done && match.four) cup.renew(match.four()); enter(); } } if (go && (match.arenas || map === ROOM)) Cmd.text += `changelevel ${map === ROOM ? ROOM : next(map)}\n`; else if (match.arenas && match.arenas.length && map !== ROOM && !match.arenas.includes(map) && match.moved !== map) { match.moved = map; Cmd.text += `changelevel ${match.arenas[0]}\n`; } }
globalThis.addEventListener?.("pagehide", () => fly.keep());
const each = (what) => { for (const f of flies) try { f[what](); } catch (e) { f.error = String((e && e.message) || e); } }, here = FIRST.ready;

// ---- its face
const heads = new Image(); heads.src = new URL("../vendor/flybody/heads.png", import.meta.url).href;
/** Puts the fly's head where the man's was, once the game has its own and ours has come. */
function wear() {
    if (fly.face || typeof Sbar === "undefined" || !Sbar.face_quad || !Sbar.faces || Sbar.faces.length !== 5 || !heads.complete || !heads.naturalWidth) return;
    const side = heads.naturalWidth / 7, at = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), x = at.getContext("2d");
    const pic = (i, was) => {
        x.clearRect(0, 0, 128, 128); x.drawImage(heads, (i % 7) * side, Math.floor(i / 7) * side, side, side, 0, 0, 128, 128); const texnum = gl.createTexture(); GL.Bind(0, texnum);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return { width: was.width, height: was.height, data: was.data, texnum };
    };
    Sbar.faces = Sbar.faces.map((two, i) => two.map((was, hit) => pic(2 * i + hit, was))); ["face_invis", "face_invuln", "face_invis_invuln", "face_quad"].forEach((k, i) => { Sbar[k] = pic(10 + i, Sbar[k]); }); fly.face = true;
}

// ---- its body, where there are two of them to see each other
let shape = null;
if (TWO) {
    const w = new Worker(new URL("../world/townFlyStandWorker.mjs", import.meta.url), { type: "module" }); w.onmessage = ({ data }) => { w.terminate(); if (data.ok) shape = bodyOf(data.fly); else fly.error = data.why; }; w.onerror = () => { fly.error = "its body did not come"; }; w.postMessage(0);
    const draw = R.DrawAliasModel; R.DrawAliasModel = function (e) {
        const who = e === CL.entities[1] ? fly : e === CL.entities[2] ? fly.other : null; if (!who || !shape || !e.model || e.model.name !== "progs/player.mdl") return draw.apply(this, arguments);
        if (!shape.model) {
            const { data, tris, frames, tint } = shape, texnum = gl.createTexture(), cmds = gl.createBuffer(); GL.Bind(0, texnum); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADES * SHADES, SHADES, 0, gl.RGBA, gl.UNSIGNED_BYTE, tint); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.bindBuffer(gl.ARRAY_BUFFER, cmds); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
            shape = { model: { name: "a fly", type: e.model.type, player: false, boundingradius: 40, flags: 0, numtris: tris, numframes: frames.length, frames: frames.map((cmdofs) => ({ cmdofs })), numskins: 1, skins: [{ texturenum: { texnum } }], cmds } };
        }
        const s = who.stance(), [pitch, yaw, roll] = Climb.anglesOf(s.f, s.u); return draw.call(this, { ...e, model: shape.model, origin: s.at, angles: [-pitch, yaw, roll], frame: s.beats ? 1 + Math.floor(40 * CL.state.time) % STROKES : 0, skinnum: 0 });
    };
}

/** How the game stands, for the best moments of it (ui/flyMoments.mjs). A monster is counted for whoever fired last: the game does not say whose it was. */
let gunner = 0; fly.tally = () => { if (!ready9()) return null; const two = flies.length > 1 && SECOND.ready(), E = PR.entvars, body = (i) => SV.svs.clients[i].edict.v_float, all = flies.slice(0, two ? 2 : 1); all.forEach((f, i) => { if (f.firing) gunner = i; }); const dead = PR.globals_float[PR.globalvars.killed_monsters]; if (dead > fly.felled) all[gunner % all.length].own = (all[gunner % all.length].own || 0) + dead - fly.felled; fly.felled = dead;
    return { t: SV.server.time, map: mapNow9(), duel: DUEL && two, final: !!(cup && cup.final), over: !!(match && match.over), winner: match ? match.winner : -1, flies: all.map((f, i) => ({ name: match ? (match.names || NAMES)[i] : two ? NAMES[i] : "The fly", health: body(i)[E.health], kills: DUEL ? body(i)[E.frags] : f.own || 0 })) }; };
const ready9 = FIRST.ready, mapNow9 = () => PR.GetString(PR.globals_int[PR.globalvars.mapname]);

// ---- how fast it goes
/** 2026-12-28 -- A browser slows the timers of a page nobody sees to one a second, and the game with them: then it is driven from here (ui/steadyClock.mjs), at its own pace. And fly.fast: as fast as this computer has time for, in steps of a thirtieth of a
 *  second of the game, with half of the time left to the page it is in (ui/flyBreed.mjs's generations need many matches). Not while somebody plays. */
const steady = createSteadyClock(), PACED = 1 / 30; fly.fast = false; fly.pace = 1;
(async () => {
    let at = performance.now(), game = 0; for (;;) {
        await steady.pause(document.hidden ? 12 : 8); try {
            if (!Host.framerate) continue; /* the game has not begun */ const fast = fly.fast && !fly.rides && here() && flies.every((f) => f.driving) && !SCR.disabled_for_loading; Host.framerate.value = fast ? PACED : 0; const t = performance.now(); if (!fast) { if (document.hidden && !fly.rides && typeof Sys !== "undefined" && Sys.frame) Host.Frame(); at = t; game = fly.pace = 0; continue; }
            do { const s = SV.server.time; Host.Frame(); const d = SV.server.time - s; if (d > 0 && d < 1) game += d; } while (performance.now() - t < (document.hidden ? 24 : 8) && fly.fast); const w = performance.now() - at; if (w > 3000) { fly.pace = game / w * 1000; at = performance.now(); game = 0; }
        } catch (e) { fly.error = String((e && e.message) || e); }
    }
})();

// ---- on WebQuake's page
const update = SCR.UpdateScreen, shown = {};
SCR.UpdateScreen = function () { try { wear(); } catch (e) { fly.face = String((e && e.message) || e); } if (here() && !SCR.disabled_for_loading) { each("think"); each("sight"); if (fly.rides || hurried(shown, 100)) return; } else if (fly.rides) return; return update.apply(this, arguments); };
const move = CL.BaseMove;
CL.BaseMove = function () { move.apply(this, arguments); if (TWO) seat(); each("steer"); try { referee(); } catch (e) { fly.error = String((e && e.message) || e); } };
const harm = V.ParseDamage;
V.ParseDamage = function () {   // armour and blood it cost, and where what did it is
    const at = MSG.readcount, cost = MSG.ReadByte() + MSG.ReadByte(), o = CL.entities[CL.state.viewentity].origin, d = [0, 1, 2].map((i) => MSG.ReadCoord() - o[i]), far = Math.hypot(...d); MSG.readcount = at; const r = harm.apply(this, arguments);
    if (cost > 0 && far > 8) try { fly.hurt(d.map((v) => v / far)); } catch (e) { fly.error = String((e && e.message) || e); } return r;
};
/** The picture of who watches is turned as the fly is. */
const frame = V.CalcRefdef;
V.CalcRefdef = function () {
    const r = frame.apply(this, arguments), e = fly.eye; if (!e || !here()) return r; const o = Array.from(FIRST.edict().v_float.slice(PR.entvars.origin, PR.entvars.origin + 3)), a = Climb.anglesOf(e.f, e.u), gun = CL.state.viewent;
    for (let i = 0; i < 3; i++) { R.refdef.vieworg[i] = gun.origin[i] = o[i] + e.eye[i]; R.refdef.viewangles[i] = a[i]; gun.angles[i] = i ? a[i] : -a[i]; } return r;
};

// ---- riding with it in a headset
/** The game from there, for one eye: P the headset's projection, which looks more to one side than to the other. Everything is left as it was. */
function eyeFrom(v, P, o, f, u) {
    const D = R.refdef, rect = D.vrect, keep = [rect.x, rect.y, rect.width, rect.height, SCR.devicePixelRatio, VID.height, D.fov_x, D.fov_y, V.gamma.value, R.drawviewmodel.value, R.waterwarp.value], per = [0, 5, 8, 9].map((i) => R.perspective[i]), org = [...D.vieworg], ang = [...D.viewangles], wide = (a, b) => 2 * Math.atan(Math.max(Math.abs(b - 1), Math.abs(b + 1)) / a) * 180 / Math.PI;
    try { SCR.devicePixelRatio = 1; VID.height = v[1] + v[3]; Object.assign(rect, { x: v[0], y: 0, width: v[2], height: v[3] }); [D.fov_x, D.fov_y] = [wide(P[0], P[8]), wide(P[5], P[9])]; for (const i of [0, 5, 8, 9]) R.perspective[i] = P[i]; R.drawviewmodel.value = R.waterwarp.value = 0; Climb.anglesOf(f, u).forEach((x, i) => { D.viewangles[i] = x; D.vieworg[i] = o[i]; }); again(); fly.sees(R.RenderScene); GL.StreamFlush(); }
    finally { [rect.x, rect.y, rect.width, rect.height, SCR.devicePixelRatio, VID.height, D.fov_x, D.fov_y, V.gamma.value, R.drawviewmodel.value, R.waterwarp.value] = keep; [0, 5, 8, 9].forEach((i, k) => { R.perspective[i] = per[k]; }); for (let i = 0; i < 3; i++) { D.vieworg[i] = org[i]; D.viewangles[i] = ang[i]; } }
}
/** What the ride draws leaves another place for pictures active than Quake believes. */
const again = () => gl.activeTexture(gl.TEXTURE0 + (GL.activetexture || 0));
const rideGame = () => ({ gl, eye: eyeFrom, step: () => Host.Frame(), after() { again(); gl.clearColor(0, 0, 0, 0); gl.viewport(0, 0, VID.mainwindow.width, VID.mainwindow.height); }, light: (p) => R.LightPoint(p),
    reach(a, b) { const t = SV.Move(a, [0, 0, 0], [0, 0, 0], b, SV.move.nomonsters, FIRST.edict()); return { fraction: t.fraction, endpos: [...t.endpos], normal: [...t.plane.normal], startsolid: t.startsolid === true || t.allsolid === true }; },
    /** How much of the way from a to b lies on the same side of the water: Quake's water hides what is in it. */ dryTo(a, b) { const wet = (p) => { const c = SV.PointContents(p); return c <= Mod.contents.water && c >= Mod.contents.lava; }, was = wet(a), N = 24; for (let k = 1; k <= N; k++) if (wet(a.map((v, i) => v + (b[i] - v) * k / N)) !== was) return (k - 1) / N; return 1; },
    clock(on) { if (Sys.frame) clearInterval(Sys.frame); Sys.frame = on ? setInterval(Host.Frame, 1000 / 60) : null; if (on) { fly.nthFace = 0; } } });
/** 2026-12-29 -- what the game says to its picture, for whoever rides along (ui/flyQuakeAlong.mjs). */
const ALONG = window.top === window && /[?&+\s-]along\b/.test(decodeURIComponent(location.search)), tapId = [...crypto.getRandomValues(new Uint32Array(4))].map((v) => v.toString(36)).join("-"); let signed = -1;
const tap = fly.tap = createTap({ call: (o, n) => fly.call(o, n), stance() { const s = fly.stance9(); return s && { t: SV.server.time, at: s.at, f: s.f, u: s.u, eye: s.eye, health: fly.health9(), turn: fly.left || 0, dead: !!s.dead, aloft: !!fly.aloft, walking: !!(fly.walking && fly.driving && !fly.firing), firing: !!fly.firing, lame: !!fly.lame, going: !!fly.goal }; },
    post: async (b) => (await fetch("/quake/along/host?id=" + tapId, { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: b })).json() });
if (window.top === window && !ALONG) { const said = CL.GetMessage; CL.GetMessage = function () { const r = said.apply(this, arguments); if ((r === 1 || r === 2) && !CL.cls.demoplayback) { const s = CL.cls.signon; try { tap.take(new Uint8Array(NET.message.data, 0, NET.message.cursize), s === 0 && signed !== 0, s < 4 || r === 1); } catch (e) { tap.share(false); } signed = s; } return r; }; }
/** The port falls over some sounds whose file ends a little early (LibreQuake has such): that sound is missing then, as one that is not there, and the level comes. */
{ const load = S.LoadSound; S.LoadSound = function (s) { try { return load.call(S, s); } catch (e) { Con.Print("sound/" + s.name + " cannot be read\n"); } }; }
fly.ride = null; const rideHere = async () => fly.ride || (fly.ride = (await import("./flyQuakeRide.mjs")).createQuakeRide({ fly, game: rideGame() }));

if (ALONG) {   // somebody else's game, on this screen or in this headset
    const box = document.createElement("div"), said = document.createElement("div"), here9 = document.createElement("button"), head9 = document.createElement("button"); box.style.cssText = "position:fixed;left:8px;top:8px;z-index:5;max-width:calc(100vw - 32px);font:16px system-ui,sans-serif;color:#fff;background:#000c;padding:8px;border-radius:8px"; said.setAttribute("role", "status"); here9.type = head9.type = "button"; here9.textContent = "Ride along on this screen"; head9.textContent = "Ride along in my headset"; head9.hidden = true; for (const b of [here9, head9]) { b.style.cssText = "font:inherit;min-height:44px;margin-top:6px"; b.disabled = true; } box.append(said, here9, " ", head9); document.body.append(box); document.body.style.cursor = "default";
    /* Quake has begun, and what it starts with has started */ const up = async () => { while (typeof gl === "undefined" || !gl || !(Host.framecount > 5)) await new Promise((d) => setTimeout(d, 100)); }; up().then(() => rideAlong({ game: rideGame() })).then((A) => {
        window.flyAlong = A; const R9 = A.ride; let note = ""; R9.check().then((c) => { head9.hidden = !c.ok; }); const paint = () => { const t = R9.on ? A.told || (R9.look ? "Drag to look round. Tap the ground to call the fly." : "") : A.told || note || "The game is here."; if (said.textContent !== t) said.textContent = t; here9.disabled = head9.disabled = !A.shows; here9.textContent = R9.look ? "Stop" : "Ride along on this screen"; }; setInterval(paint, 300); paint();
        const how = { eyes: false, calm: true, lenses: true }; R9.over = () => { note = R9.said; paint(); }; here9.addEventListener("click", () => { if (R9.on) R9.exit(); else R9.watch(how); paint(); }); head9.addEventListener("click", async () => { const r = await R9.enter(how); if (!r.ok) note = `The headset was not given to this page: ${r.reason}.`; paint(); });
    });
} else if (window.top === window) {   // on its own page: the eyes in a corner, and who drives
    const box = document.createElement("div"), who = document.createElement("button"), more = document.createElement("button"), fight = document.createElement("button"), four = document.createElement("button");
    box.style.cssText = `position:fixed;right:8px;top:8px;width:min(${TWO ? "36vw,360px" : "46vw,460px"});z-index:5;font:13px system-ui,sans-serif;color:#fff;background:#000c;padding:6px;border-radius:8px;cursor:default`;
    who.type = more.type = fight.type = four.type = "button"; four.textContent = "Flies' cup"; four.hidden = CUP; fight.textContent = "Fly against fly"; fight.hidden = DUEL && !CUP; const say = () => { who.textContent = fly.driving ? (TWO ? "Two flies. Take the first one's place" : "The fly drives. Take over") : "You drive. Give it back"; more.textContent = TWO ? "One fly" : "Two flies"; };
    who.addEventListener("click", (e) => { fly.driving = !fly.driving; fly.left = 0; say(); who.blur(); e.stopPropagation(); }); say();
    more.addEventListener("click", (e) => { e.stopPropagation(); window.onbeforeunload = null; const q = decodeURIComponent(location.search); location.search = TWO ? q.replace(/ ?-(two|duel|cup)\b/g, "") : (q || "?") + " -two"; });
    const play = (b, how) => b.addEventListener("click", (e) => { e.stopPropagation(); window.onbeforeunload = null; location.search = (decodeURIComponent(location.search).replace(/ ?-(two|duel|cup)\b/g, "") || "?") + how; }); play(fight, " -duel"); play(four, " -cup");
    if (match) { const n = document.createElement("div"); n.style.font = "700 16px system-ui, sans-serif"; box.append(n); setInterval(() => { const w = match.who || NAMES; n.textContent = (cup && cup.last && `${cup.says()}. ${cup.then()}`) || match.says(w) || `${w[0]} ${match.score[0]}, ${w[1]} ${match.score[1]}`; }, 300); }   // the game starts anew
    for (const f of flies) { const note = document.createElement("div"); f.view.canvas.style.cssText = "position:static;display:block;width:100%"; box.append(f.view.canvas, note); setInterval(() => { note.textContent = `jumped ${f.jumps}, bumped ${f.bumps}, climbed ${f.climbed}, flew ${f.flights}, shot ${f.shots}${f.lame ? ". Its wings are hurt: it walks" : ""}`; }, 500); }
    const rideB = document.createElement("button"), said = document.createElement("div"); rideB.type = "button"; rideB.hidden = DUEL; rideB.textContent = location.protocol === "https:" ? "Ride with it in my headset" : "Ride along: headset or phone"; said.setAttribute("role", "status"); said.style.cssText = "margin-top:4px;font-size:15px;user-select:text";
    rideB.addEventListener("click", async (e) => {   // where there is a headset it goes in; else it says where to go with one
        e.stopPropagation(); rideB.blur(); rideB.disabled = true; try { const ride = await rideHere(), can = await ride.check(); if (can.ok) { ride.over = () => { said.textContent = ride.said || "The ride is over."; }; const r = await ride.enter({ eyes: false, calm: true, lenses: true }); said.textContent = r.ok ? "" : `The headset was not given to this page: ${r.reason}.`; }
            else if (location.protocol === "https:") said.textContent = "This browser has no headset."; else { const r = await fetch("/town/scan/corners/pair", { method: "POST" }), d = await r.json(); said.textContent = d.short ? `In the browser of the headset or the phone, on the same network, type ${d.short.replace(/\/quest$/, "/ride")}. Press Advanced, then Proceed. It rides along in this game, so leave this page open; a second one can come too. The address is good for half an hour.` : "Nothing can reach this computer: it is on no network."; if (d.short) tap.share(true); } } catch (x) { said.textContent = "That did not work: " + ((x && x.message) || x); } rideB.disabled = false; });
    const who9 = document.createElement("div"); who9.setAttribute("role", "status"); setInterval(() => { const t = tap.on ? tap.said : ""; if (who9.textContent !== t) who9.textContent = t; }, 500);
    /* the lamps of the house, as in Avatar Town's panel: also while a headset rides along */ const lamps = location.protocol === "https:" ? null : createFlyLight({ where: "Connect one in Avatar Town first, under My home.", act: () => (fly.open() ? "a door opens in the game." : "there is no shut door near in the game."), source: () => { if (!Number.isFinite(fly.danger)) return null; const T = fly.tally(), k = T ? T.flies.map((q) => q.kills) : []; return T && { danger: fly.danger, presses: fly.presses || 0, side: fly.side, health: fly.well, wet: !!fly.wet, ...(T.duel ? { lead: k[0] === k[1] ? -1 : k[0] > k[1] ? 0 : 1 } : { kills: k[0] }) }; } }); if (lamps) { lamps.root.style.marginTop = "6px"; for (const l of lamps.root.querySelectorAll("label")) l.style.cssText = "display:block;margin-top:6px"; lamps.show(true); lamps.root.addEventListener("keydown", (e) => e.stopPropagation()); }
    box.append(who, " ", more, " ", fight, " ", four, " ", rideB, said, who9, ...(lamps ? [lamps.root] : [])); document.body.append(box); document.body.style.cursor = "default";
}
