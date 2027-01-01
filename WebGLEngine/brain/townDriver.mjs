// WebGLEngine/brain/townDriver.mjs -- 2026-12-24 -- A CAR FOR AVATAR TOWN, DRIVEN BY A BRAIN ON ANOTHER COMPUTER.
//
// Keith: "We have brains in cars too?", then "build the car first". It is the racing city's car (physics/raceCar.mjs, on box3d) and the racing city's driver (brain/drivePolicy.mjs: nine
// things it can sense, 46 units wired like the compass neurons of a real fruit fly, a wheel and a pedal), put on the town's streets (world/townStreets.mjs).
//
// WHAT IS THE BRAIN'S AND WHAT IS NOT, SAID PLAINLY:
//   the brain's   the wheel, all the time, and the pedal for as long as nobody is in the way. Its weights were learned on streets that are NOT the town's (tools/ship/trainTownDriver.mjs).
//   the fly's     only WHICH of the 46 units may talk to each other: 842 real synapses of the fly's E-PG ring. How strongly they do is learned; no fly ever did this.
//   ice and fire  2026-12-30: rules too. On ice the tyres hold a fifth as well: it goes slower, and stops from farther off. Where fire burns in the street its line is bent round it; the brain follows the line.
//   mine          stopping for people, creeping past them, the horn, and going round somebody who will not move. The brain is told of nobody, so these are rules, and they win over it.
// Pure but for the physics world it is handed: no picture, no clock, no Math.random. Gate: tools/ship/townCar-selfcheck.mjs.
"use strict";
import * as D from "./drivePolicy.mjs";
import * as C from "../physics/raceCar.mjs";
import { generateTrack } from "../world/raceTrack.mjs";
import { townLine, townSurface, streetLine, surfaceOf, bulge, SCALE, LANE } from "../world/townStreets.mjs";

export const KIND = "car/", PACE = 4.4, NOSE = C.CAR.half[2], WIDE = C.CAR.half[0], DT = C.CAR.dt;   // the car's units (SCALE metres): 4.4 a second is 5.5 m/s, 20 km/h
/** Where in the weights the strengths of the fly's synapses are, in brain/epgTopology.mjs's order. */
export const SYNAPSES = D.FEATURES * D.HIDDEN + D.HIDDEN;
/** The way round the town, in metres, for a map. */
export const townRoute = () => townLine().map(([x, z]) => [x * SCALE, z * SCALE]);
/** The rule-of-thumb driver the learning starts from, at a town's pace. */
export const handDriver = () => D.handWeights({ drive0: 0.8, turn: 0.2, speed: 3.4 });

// ---- learning ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Streets to learn on, to choose by and to be judged on. A loop of tiles for each seed, driven both ways, with a bulge or two in the line so that going round something is learned too. */
export const LEARN = Object.freeze([11, 12, 13]), CHOOSE = Object.freeze([21, 22]), JUDGE = Object.freeze([31, 32, 33]);
const made = new Map();
export function practice(seed, way) {
    const k = seed + "/" + way; if (!made.has(k)) { let line = streetLine(generateTrack({ seed, cols: 9, rows: 8, bumps: 4 }).cells, { way }); const n = line.length, r = D.mulberry(seed * 7 + way); for (const at of [0.2, 0.6]) { const i = Math.floor((at + 0.2 * r()) * n); line = bulge(line, i, (i + 12) % n, 2.2, 8); } made.set(k, surfaceOf(line)); } return made.get(k);
}
/**
 * One drive: `seconds` from a place on the line, put down a little crooked. The mark is in car units: distance made good, never more than PACE would give, less twice the time spent away
 * from the line times how far, less haste, less sawing at the wheel, less wheels off the asphalt.
 */
export function drive(worldFrom, w, surface, { seconds = 30, at = 0, off = 0, askew = 0 } = {}) {
    const line = surface.centreline, n = line.length, i = Math.floor(at * n) % n, a = line[i], h = D.pathAhead(surface, i, 0.5).heading, world = worldFrom(), car = C.createCar(world, { x: a[0] + off * Math.cos(h), z: a[1] - off * Math.sin(h), yaw: h + askew, groundY: 0 }), go = D.policyDriver(w, surface, car);
    let s = surface.along(a[0], a[1]).s, metres = 0, away = 0, haste = 0, sawing = 0, wide = 0, was = 0, worst = 0; const steps = Math.round(seconds / DT); let k = 0; for (; k < steps; k++) {
        const r = C.stepCar(world, car, surface, go(C.carPose(world, car)), DT), q = surface.along(r.pose.pos[0], r.pose.pos[2]); metres += D.metresBetween(surface, s, q.s); s = q.s; away += q.d * DT; worst = k > 180 ? Math.max(worst, q.d) : worst; haste += Math.max(0, r.pose.speed - PACE) * DT; sawing += Math.abs(r.input.steer - was); was = r.input.steer; for (const v of r.wheels) if (v.kind !== "asphalt") wide++;
        if (q.d > 6) { k++; break; }   // lost
    } world.destroy(); const t = k * DT, made = Math.min(metres, PACE * t); return { mark: made - 2 * away - 3 * haste - 0.3 * sawing - 0.1 * wide - (steps - k) * DT * PACE, metres, away: away / Math.max(DT, t), worst, haste, sawing, wide, seconds: t };
}
/** The mean mark of a driver over streets, each driven both ways from three places. */
export function mark(worldFrom, w, seeds, opts = {}) {
    const runs = []; for (const seed of seeds) for (const way of [1, -1]) { const r = D.mulberry(seed * 31 + way); for (let i = 0; i < (opts.places || 1); i++) runs.push({ seed, way, ...drive(worldFrom, w, practice(seed, way), { ...opts, at: r(), off: 1.2 * (r() - 0.5), askew: 0.5 * (r() - 0.5) }) }); } return { mark: runs.reduce((q, v) => q + v.mark, 0) / runs.length, runs };
}
/** A child of w: a few of its numbers moved, or now and then all of them a little. */
export function child(w, r, size) { const o = Float32Array.from(w), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); if (r() < 0.25) { for (let i = 0; i < o.length; i++) o[i] += 0.04 * size * g(); } else for (let k = 1 + Math.floor(12 * r()); k > 0; k--) o[Math.floor(r() * o.length)] += size * g(); return o; }
/** (1+1)-ES: a child is kept only if it does better on LEARN. onTry(i, best) lets the caller say how it goes. */
export function learn(worldFrom, { seed = 1, tries = 400, start = handDriver(), size = 0.3, onTry = null, seconds = 30 } = {}) {
    const r = D.mulberry(seed); let best = Float32Array.from(start), top = mark(worldFrom, best, LEARN, { seconds }).mark, kept = 0; for (let i = 1; i <= tries; i++) { const c = child(best, r, size), m = mark(worldFrom, c, LEARN, { seconds }).mark; if (m > top) { best = c; top = m; kept++; size = Math.min(0.8, size * 1.1); } else size = Math.max(0.03, size * 0.99); if (onTry) onTry(i, { mark: top, kept, size }); } return { weights: best, mark: top, kept, tries };
}

// ---- the car in the town ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const STOP = 4.2, EASY = 4, SOON = [0, 0.4, 0.8, 1.2, 1.6], PATIENCE = 3, HONK = 1.1, ROUND_AFTER = 9, GIVE_UP = 45, clamp = (v, a, b) => Math.max(a, Math.min(b, v));   // car units short of somebody; braking it likes; seconds ahead it looks; seconds before the horn, of the horn, before going round, and before it gives the street up
const wide = (p) => (p.wide === undefined ? 0.35 : p.wide) / SCALE;
/** What is in the way: the nearest of `folk` ([{ x, z, vx, vz, wide? }], metres) who stands on the line, or will in the next second and a half, and how much room there is before the nose. */
export function inTheWay(surface, pose, folk) {
    const here = surface.along(pose.pos[0], pose.pos[2]).s, v = Math.max(0, pose.speed); let gap = Infinity, who = null, beside = false; for (const p of folk) {
        const x = p.x / SCALE, z = p.z / SCALE, r = wide(p); if (Math.hypot(x - pose.pos[0], z - pose.pos[2]) > 26) continue; for (const t of SOON) {
            const q = surface.along(x + (p.vx || 0) / SCALE * t, z + (p.vz || 0) / SCALE * t), on = D.metresBetween(surface, here, q.s); if (on < 0) break; const room = on - NOSE - r - (t ? Math.max(0, v * t - 1) : 0); if (q.d < WIDE + r + 0.3) { if (room < gap) { gap = room; who = p; } break; } if (!t && q.d < 2.6 && on < 9) beside = true;
        } } return { gap, who, beside };
}
/** How well tyres hold on ice, of what they do on a dry road. */
export const ICE = 0.18;
/** A line round what burns on it, { x, z, r } in the car's units: by the side that is nearer, within the asphalt. The line itself when nothing burns there. */
export function roundFires(lane, surface, fires) {
    const n = lane.length; let l = lane; for (const f of fires) { const s = Math.round(surface.along(f.x, f.z).s) % n, h = D.pathAhead(surface, s, 0.5).heading, a = lane[s], left = (f.x - a[0]) * Math.cos(h) - (f.z - a[1]) * Math.sin(h), need = f.r + WIDE + 0.3; if (Math.abs(left) >= need || Math.hypot(f.x - a[0], f.z - a[1]) > 5) continue; const by = left > 0.35 ? Math.max(-0.45, left - need) : Math.min(2 * LANE / SCALE + 0.2, left + need); l = bulge(l, (s - 3 + n) % n, (s + 3) % n, by, 9); } return l;
}
/**
 * The car. folk are the others in the town, in metres. Everything it does is in step(dt, folk, sky), sky being { ice, fires } as world/townRace.mjs has it: how icy the street is, 0 to 1, and what burns there, { x, z, r }, in metres; tells(name) is what the bridge is told, and mind() is what the brain made of the last
 * thing it sensed, for a page that shows it thinking.
 */
export function createTownCar({ world, weights, rand }) {
    const lane = townLine(), base = townSurface(lane), n = lane.length, dry = base.at(lane[0][0], lane[0][1]), wet = { ...dry }, burnt = { ...dry, rolling: 0.9 }, icy = (s) => ({ ...s, at: (x, z) => { const g = s.at(x, z); return g !== dry && g.kind !== "asphalt" ? g : fires.some((f) => Math.hypot(x - f.x, z - f.z) < f.r) ? burnt : wet; } }); let ice = 0, fires = [], bent = "", street = icy(base), surface = street, detour = null, car = null, left = 0, state = "drive", waited = 0, horn = 0, honks = 0, stuck = 0, sees = null, was = new Map(), last = null, starts = 0, gone = 0, spot = null; const round = lane.reduce((q, a, i) => q + Math.hypot(lane[(i + 1) % n][0] - a[0], lane[(i + 1) % n][1] - a[1]), 0);
    const put = (folk) => { let i = 0, top = -1; for (let k = 0; k < 24; k++) { const j = Math.floor(rand() * n), d = Math.min(60, ...folk.map((p) => Math.hypot(p.x - lane[j][0] * SCALE, p.z - lane[j][1] * SCALE))); if (d > top) { top = d; i = j; } } const h = D.pathAhead(base, i, 0.5).heading, y = C.rideHeight(); surface = street; detour = null; waited = stuck = horn = honks = 0; starts++; spot = i;
        if (car) { world.setTransform(car.body, [lane[i][0], y, lane[i][1]], C.yawQuat(h)); world.setVelocity(car.body, [0, 0, 0]); car.prevQ = C.yawQuat(h); car.steps = 0; } else car = C.createCar(world, { x: lane[i][0], z: lane[i][1], yaw: h, groundY: 0 }); };
    const clear = (line, from, to, folk, but) => { const s = townSurface(line); return !folk.some((p) => { if (p === but) return false; const q = s.along(p.x / SCALE, p.z / SCALE), on = ((q.s - from) % n + n) % n; return on < ((to - from) % n + n) % n + 14 && q.d < WIDE + wide(p) + 0.9; }); };
    /** Round whoever will not move, by the other lane, if that is free and the road is straight here. How far out depends on where in the lane they stand. */
    function goRound(folk, who) {
        const x = who.x / SCALE, z = who.z / SCALE, s = Math.round(base.along(x, z).s), burning = fires.map((f) => ({ x: f.x * SCALE, z: f.z * SCALE, wide: f.r * SCALE })), way = (i) => D.pathAhead(base, (s + i + n) % n, 0.5).heading, h = way(0), bend = way(12) - way(-10); if (Math.abs(Math.atan2(Math.sin(bend), Math.cos(bend))) > 0.05) return false;
        const at = lane[s % n], left = (x - at[0]) * Math.cos(h) - (z - at[1]) * Math.sin(h), out = left + wide(who) + WIDE + 1.3; if (out > 3.1) return false; const line = bulge(lane, (s - 2 + n) % n, (s + 3) % n, Math.max(1.5, Math.min(2.75, out)), 8);
        if (!clear(line, (s - 10 + n) % n, (s + 11) % n, [...folk, ...burning], who)) return false; detour = { line, end: (s + 12) % n }; surface = icy(townSurface(line)); return true;
    }
    const api = {
        get state() { return state; }, get pose() { return last; }, get starts() { return starts; }, get ice() { return ice; }, get fires() { return fires.length; }, get surface() { return surface; }, get lap() { return gone / round; },   // how many times round the town it has been
        step(dt, folk, sky = {}) {
            ice = clamp(+sky.ice || 0, 0, 1); wet.grip = dry.grip * (1 - (1 - ICE) * ice); burnt.grip = 0.8 * wet.grip; fires = (sky.fires || []).map((f) => ({ x: f.x / SCALE, z: f.z / SCALE, r: f.r / SCALE })); { const key = fires.map((f) => f.x.toFixed(2) + "," + f.z.toFixed(2)).join(); if (key !== bent) { bent = key; const l = roundFires(lane, base, fires), was = street; street = l === lane ? icy(base) : icy(townSurface(l)); if (surface === was) surface = street; } }
            const now = folk.filter((p) => !(p.y > 1.2)).map((p) => { const q = was.get(p.n), k = 1 - Math.exp(-dt * 8), vx = q && dt > 0 ? q.vx + ((p.x - q.x) / dt - q.vx) * k : 0, vz = q && dt > 0 ? q.vz + ((p.z - q.z) / dt - q.vz) * k : 0; return { ...p, vx: clamp(vx, -8, 8), vz: clamp(vz, -8, 8) }; }); was = new Map(now.map((p) => [p.n, p])); if (!car) put(now); left = Math.min(0.3, left + dt); let did = "";
            for (; left >= DT; left -= DT) {
                const pose = C.carPose(world, car), kind = car.last && !car.last.wheels.every((q) => q.kind === "asphalt") ? "off" : "asphalt"; sees = D.features(surface, pose, kind); const [steer, pedal] = D.forward(weights, sees), way = inTheWay(surface, pose, now), v = pose.speed;
                let most = detour ? 1.9 : way.beside ? 2.6 : PACE * (1 - 0.22 * ice); most = Math.min(most, Math.sqrt((2 * EASY - 5 * ice) * Math.max(0, way.gap - STOP))); let throttle = Math.max(0, pedal), brake = Math.max(0, -pedal); if (most < 0.25) { throttle = 0; brake = 1; } else if (v > most) { throttle = 0; brake = clamp((v - most) / 1.2, 0, 1); } else throttle = Math.min(throttle, (most - v) * 1.5); if (detour && v < 1.2 && most > 0.5) throttle = Math.max(throttle, 0.35);
                const r = C.stepCar(world, car, surface, { steer, throttle, brake }, DT); last = r.pose; const on = base.along(last.pos[0], last.pos[2]).s; gone += D.metresBetween(base, spot, on); spot = on;
                if (way.who && most < 0.25 && v < 0.4) { waited += DT; if (horn > 0) horn -= DT; else if (waited > PATIENCE + 5 * (2 ** honks - 1)) { horn = HONK; honks++; did = "honked"; }   // after 3 seconds, 8, 18, 38: a horn that goes on for ever is no fun to live beside
                    if (waited > ROUND_AFTER && !detour && goRound(now, way.who)) { waited = 0; did = "goes round"; } if (waited > GIVE_UP) { put(now); did = "gave up"; } } else { waited = Math.max(0, waited - 2 * DT); horn = 0; if (!waited) honks = 0; }
                if (detour && ((on - detour.end) % n + n) % n < 12) { detour = null; surface = street; }
                state = horn > 0 ? "honk" : waited > 0 && v < 0.4 ? "wait" : detour ? "round" : most < PACE * (1 - 0.22 * ice) - 0.1 && v > most - 0.3 ? "slow" : "drive"; const lost = surface.along(last.pos[0], last.pos[2]).d > 4 || last.up[1] < 0.5 || last.pos[1] < -3; stuck = lost || (v < 0.2 && !way.who) ? stuck + DT : 0; if (lost && stuck > 1.5 || stuck > 12) { put(now); did = "starts again"; }
            } return did;
        },
        /** What the room is told: like the fly's, the kind travels in the word for what a guest is doing. */
        tells: (name) => ({ name, avatar: "", x: last.pos[0] * SCALE, y: 0, z: last.pos[2] * SCALE, head: last.yaw, doing: KIND + state, aboard: false }),
        /** The nine things it sensed, what each of the 46 units made of them after the last of the three rounds, and the wheel and the pedal. */
        mind() { if (!sees) return null; const layers = D.layersOf(weights); let h = Float32Array.from(sees); for (let i = 0; i < layers.length - 1; i++) { const { nIn, nOut, W, b } = layers[i], y = new Float32Array(nOut); for (let o = 0; o < nOut; o++) { let a = b[o]; for (let k = 0; k < nIn; k++) a += h[k] * W[o * nIn + k]; y[o] = Math.max(0, a); } h = y; } const [steer, pedal] = D.forward(weights, sees); return { sees, units: h, steer, pedal }; },
    }; return api;
}
