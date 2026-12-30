// WebGLEngine/world/townRace.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** YOU DRIVE THE CAR IN AVATAR TOWN, AND RACE THE FLY'S COMPASS ROUND THE STREETS. *** 2026-12-30, the owner: "lets do 1 through 4", the third of which was this. Until now only a brain drove there.
//
// Both cars are the racing city's (physics/raceCar.mjs, on box3d), in one world, so they lean on each other as two cars do. Nothing is done for yours that is not done for the other.
//   the other driver   the brain of brain/townDriver.mjs, with the weights it learned at 20 km/h, let go faster: it keeps to the speed it learned, so in a race its
//                      speedometer is made to read low (by PACED / LEVELS). The wheel and the pedal are its own; how fast it may go at most, and stopping for people, are rules.
//   the kerbs          walls, for whoever drives: the pavement, the pond and the plaza are for those on foot. They stand where the kerbstones are and are not seen.
//   people             the car brakes by itself for whoever is before it, whoever is driving. Nobody is ever driven into.
//   ice, and fire      2026-12-30, the owner: "cars can slide around in ice and try and avoid fire". On ice the tyres hold a fifth as well: both cars slide, the brain drives slower, and whoever is before a car is braked for from farther off. Where fire
//                      burns in the street the brain's line is bent round it; you steer round it yourself, and driving through only slows you down.
// Inside, lengths are the car's own units, SCALE metres each; what goes in and comes out is in metres. Pure but for the physics world it is handed: no picture, no clock, no Math.random. Gate: tools/ship/townRace-selfcheck.mjs.
"use strict";
import * as C from "../physics/raceCar.mjs";
import * as D from "../brain/drivePolicy.mjs";
import { inTheWay } from "../brain/townDriver.mjs";
import { MAP, TILE, ASPHALT } from "./avatarTown.mjs";
import { SCALE, LANE, townLine, townSurface, bulge } from "./townStreets.mjs";

export const PARK = Object.freeze({ x: 1.95, z: 23, head: Math.PI }), LAPS = 2, TOP = 9, BACK = 3, LEVELS = Object.freeze([4.9, 5.7, 6.6, 7.2]), PACED = 4.4, COUNT = 3.2;   // metres; laps; metres a second forward and backward; how fast the brain goes, by how good it is, and at what speed it learned, in the car's units (SCALE metres each); seconds before "Go"
export const SIZE = Object.freeze({ wide: C.CAR.half[0] * SCALE, long: C.CAR.half[2] * SCALE });
const DT = C.CAR.dt, ROAD = "|-=L+", clamp = (v, a, b) => Math.max(a, Math.min(b, v)), road = (i, j) => !!MAP[j] && !!MAP[j][i] && ROAD.includes(MAP[j][i]);

/** Where the two cars stand before a race, in metres: the brain's, and yours to the left of it. */
export const startLine = () => [{ x: -9, z: 16 + LANE }, { x: -9, z: 16 - LANE }];
/** Where the kerbs are: { x, z, a, b }, the middle and half the breadth of each, in metres. */
export function kerbs() {
    const out = [], n = MAP.length, h = TILE / 2, k = ASPHALT * TILE + 0.12, t = (h - k) / 2; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
        const x = (i + 0.5 - n / 2) * TILE, z = (j + 0.5 - n / 2) * TILE; if (!road(i, j)) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => road(i + a, j + b))) out.push({ x, z, a: h, b: h }); continue; }
        const c = MAP[j][i]; if (c === "+") for (const s of [-1, 1]) for (const r of [-1, 1]) out.push({ x: x + s * (k + t), z: z + r * (k + t), a: t, b: t }); else for (const s of [-1, 1]) out.push(c === "|" || c === "L" ? { x: x + s * (k + t), z, a: t, b: h } : { x, z: z + s * (k + t), a: h, b: t });
    } return out;
}
/** The fastest a car at `pose` may go toward where it is going, for whoever stands or walks there: metres of room to none, by the brakes it has. Units are the car's. */
export const ICE = 0.18, brakes = (ice) => 7 - 5.2 * ice;   // how well tyres hold on ice, of what they do on a dry road; and the braking that can be relied on, in the car's units
export function mayGo(pose, dir, folk, ice = 0) {
    const [vx, , vz] = pose.vel || [0, 0, 0], v = Math.hypot(vx, vz), slides = ice > 0 && v > 0.8, s = slides ? vx / v : Math.sin(pose.yaw) * dir, c = slides ? vz / v : Math.cos(pose.yaw) * dir, askew = slides ? 0.6 * Math.min(1, v / 3) : 0; let most = Infinity;   // a car that slides goes where it slides, not where it points
    for (const p of folk) { if (p.y > 1.2) continue; const x = p.x / SCALE - pose.pos[0], z = p.z / SCALE - pose.pos[2], r = (p.wide === undefined ? 0.35 : p.wide) / SCALE, on = x * s + z * c, off = Math.abs(x * c - z * s); if (on < 0 || off > C.CAR.half[0] + r + 0.25 + askew + 0.04 * on + 0.08 * ice * Math.min(on, 5) * Math.min(1, v / 3)) continue; most = Math.min(most, Math.sqrt(2 * brakes(ice) * Math.max(0, on - C.CAR.half[2] - r - 0.5 - 0.6 * ice))); } return most;
}
/** What the wheel and the pedals do for `go` (up, 1, or down, -1) and `turn` (left is 1): down brakes while you roll forward, and backs when you stand. The faster, the less the wheels turn. */
export function pedals(go, turn, v, most = Infinity) {
    const top = go < 0 ? BACK / SCALE : TOP / SCALE, steer = clamp(turn, -1, 1) / (1 + (v / 5.5) ** 2); if (Math.abs(v) > most) return { steer, throttle: 0, brake: clamp((Math.abs(v) - most) * 1.5, 0.3, 1) }; if (go > 0.05) return v < -0.3 ? { steer, throttle: 0, brake: go } : { steer, throttle: v > top ? 0 : go * clamp((top - v) * 1.2, 0, 1), brake: 0 };
    if (go < -0.05) return v > 0.4 ? { steer, throttle: 0, brake: -go } : { steer, throttle: -v > top ? 0 : 0.5 * go * clamp((top + v) * 2, 0, 1), brake: 0 }; return { steer, throttle: 0, brake: Math.abs(v) < 0.4 ? 0.6 : 0.12 };
}

/** The street with your car on it. weights: the other driver's, or null for none; at: where the car stands, { x, z, head } in metres. */
export function createDrive({ world, weights = null, at = PARK, level = 1 }) {
    for (const k of kerbs()) world.addBox({ type: "static", pos: [k.x / SCALE, 0.6, k.z / SCALE], half: [k.a / SCALE, 1.2, k.b / SCALE] });
    const lane = townLine(), surface = townSurface(lane), dry = surface.at(0, 16 / SCALE), road9 = { ...dry }, burnt = { ...dry, rolling: 0.9 }, flat = { ...surface, at: (x, z) => (fires.some((f) => Math.hypot(x - f.x, z - f.z) < f.r) ? burnt : road9) }, n = lane.length, round = lane.reduce((q, a, i) => q + Math.hypot(lane[(i + 1) % n][0] - a[0], lane[(i + 1) % n][1] - a[1]), 0), put = (car, x, z, yaw) => { world.setTransform(car.body, [x, C.rideHeight(), z], C.yawQuat(yaw)); world.setVelocity(car.body, [0, 0, 0]); car.prevQ = C.yawQuat(yaw); car.steps = 0; };
    const mine = C.createCar(world, { x: at.x / SCALE, z: at.z / SCALE, yaw: at.head, groundY: 0 }), line0 = Math.round(surface.along(-9 / SCALE, (16 + LANE) / SCALE).s) % n, h0 = D.pathAhead(surface, line0, 0.5).heading; let other = null, left = 0, state = "free", clock = 0, runs = null, pose = C.carPose(world, mine), theirs = null, held = false, wrong = 0, sees = null, ice = 0, fires = [], path = surface, bent = "", jam = 0, tries = 0;
    /** The brain's line, round what burns on it: on the side that is nearer, within the asphalt. */
    function around() { const key = fires.map((f) => f.x.toFixed(2) + "," + f.z.toFixed(2)).join(); if (key === bent) return; bent = key; let l = lane; for (const f of fires) { const s = Math.round(surface.along(f.x, f.z).s) % n, h = D.pathAhead(surface, s, 0.5).heading, a = lane[s], left = (f.x - a[0]) * Math.cos(h) - (f.z - a[1]) * Math.sin(h), need = f.r + C.CAR.half[0] + 0.3; if (Math.abs(left) >= need || Math.hypot(f.x - a[0], f.z - a[1]) > 5) continue; const by = left > 0.35 ? Math.max(-0.45, left - need) : Math.min(2 * LANE / SCALE + 0.2, left + need); l = bulge(l, (s - 3 + n) % n, (s + 3) % n, by, 9); } path = l === lane ? surface : townSurface(l); }
    const lap = (r) => clamp(1 + Math.floor(Math.max(0, r.gone) / round), 1, LAPS), follow = (r, p) => { const s = surface.along(p.pos[0], p.pos[2]).s; const d = D.metresBetween(surface, r.s, s); r.gone += d; r.s = s; return d; };
    function brain(folk) {
        const p = theirs, v = p.speed; sees = D.features(path, runs && !runs.other.time ? { ...p, speed: v * PACED / LEVELS[level] } : p, "asphalt"); const [steer, pedal] = D.forward(weights, sees), way = inTheWay(path, p, folk); if (state === "count") { jam = 0; return { steer: 0, throttle: 0, brake: 1 }; }
        const most = Math.min(runs && !runs.other.time ? LEVELS[level] * (1 - ice) + (2.8 + 0.2 * level) * ice : PACED * (1 - 0.2 * ice), fires.some((f) => { const x = f.x - p.pos[0], z = f.z - p.pos[2]; return Math.hypot(x, z) < 11 && x * Math.sin(p.yaw) + z * Math.cos(p.yaw) > -1; }) ? PACED : Infinity, mayGo(p, 1, folk, ice), Math.sqrt((8 - 5 * ice) * Math.max(0, way.gap - 1.6 - ice)));
        // whoever slid into a kerb, or stands behind a car that does not move, backs off it: a rule too, and the brain drives on. Wedged, it is put back in its lane after the second try
        if (jam >= 0) jam = Math.abs(v) > 0.15 ? 0 : most > 0.5 ? jam + DT : folk.some((q) => q.wide > 0.6) && mayGo(p, 1, folk.filter((q) => !(q.wide > 0.6)), ice) > 0.5 && !(way.who && !(way.who.wide > 0.6)) ? jam + DT / 3 : 0; else jam = Math.min(0, jam + DT); if (Math.abs(v) > 2) tries = 0; if (jam > 1) { jam = -1.6; if (++tries > 2) { const i = Math.round(surface.along(p.pos[0], p.pos[2]).s) % n; put(other, lane[i][0], lane[i][1], D.pathAhead(surface, i, 0.5).heading); jam = tries = 0; } } if (jam < 0) return mayGo(p, -1, folk, ice) > 0.5 ? { steer: -Math.sign(steer) * 0.7, throttle: -0.35, brake: 0 } : { steer, throttle: 0, brake: 1 }; return v > most ? { steer, throttle: 0, brake: clamp((v - most) / 1.2, 0, 1) } : { steer, throttle: Math.min(Math.max(0, pedal), (most - v) * 1.5), brake: Math.max(0, -pedal) };
    }
    const told = (p) => ({ x: p.pos[0] * SCALE, z: p.pos[2] * SCALE, y: (p.pos[1] - C.rideHeight()) * SCALE, head: p.yaw, speed: p.speed * SCALE });
    return {
        get state() { return state; }, get level() { return level; }, set level(v) { level = Math.max(0, Math.min(LEVELS.length - 1, v | 0)); }, get held() { return held; }, get me() { return told(pose); }, get other() { return theirs && told(theirs); }, get clock() { return clock; }, round: round * SCALE,
        /** Who is where: your lap and theirs, how far you are ahead in metres, and once it is over who won and in what time. */
        race() { return runs && { state, count: state === "count" ? Math.max(1, Math.ceil(COUNT - 0.2 - clock)) : 0, lap: lap(runs.me), theirs: lap(runs.other), ahead: (runs.me.gone - runs.other.gone) * SCALE, time: runs.me.time || clock, wrong: wrong > 1, won: runs.won, mine: runs.me.time, other: runs.other.time }; },
        /** Side by side on the south street, the other in the lane and you beside it. */
        start() { if (!weights) return false; const [x, z] = lane[line0], l = [Math.cos(h0), -Math.sin(h0)], off = 2 * LANE / SCALE; if (!other) other = C.createCar(world, { x, z, yaw: h0, groundY: 0 }); put(other, x, z, h0); put(mine, x + l[0] * off, z + l[1] * off, h0); pose = C.carPose(world, mine); theirs = C.carPose(world, other); state = "count"; clock = left = wrong = 0; runs = { me: { s: line0, gone: 0, time: 0 }, other: { s: line0, gone: 0, time: 0 }, won: null }; return true; },
        /** sky: { ice, fires }: how icy the street is, 0 to 1, and what burns there, { x, z, r }. go, turn: -1 to 1, up and left. folk: whoever is on foot, and any other car ({ x, z, wide }), in metres. */
        step(dt, { go = 0, turn = 0 } = {}, folk = [], sky = {}) {
            ice = clamp(sky.ice || 0, 0, 1); road9.grip = dry.grip * (1 - (1 - ICE) * ice); burnt.grip = 0.8 * road9.grip; fires = (sky.fires || []).map((f) => ({ x: f.x / SCALE, z: f.z / SCALE, r: f.r / SCALE })); around();
            left = Math.min(0.25, left + dt); for (; left >= DT; left -= DT) {
                const v = pose.speed, most = mayGo(pose, v < -0.1 || (go < 0 && v < 0.4) ? -1 : 1, folk, ice), u = state === "count" ? { steer: 0, throttle: 0, brake: 1 } : pedals(go, turn, v, most); held = most < Math.abs(go) * 1.5; const all = [mine], us = [u]; if (other) { all.push(other); us.push(brain([...folk, { ...told(pose), y: 0, wide: SIZE.wide }])); }
                const xf = world.readTransforms(), vel = world.readVelocities(); all.forEach((c, i) => C.carForces(world, c, flat, us[i], DT, C.carPose(world, c, xf, vel))); world.step(DT, C.CAR.substeps); pose = C.carPose(world, mine); if (other) theirs = C.carPose(world, other); if (pose.up[1] < 0.4) put(mine, pose.pos[0], pose.pos[2], pose.yaw); if (theirs && theirs.up[1] < 0.4) put(other, theirs.pos[0], theirs.pos[2], theirs.yaw);
                if (!runs) continue; clock += DT; if (state === "count") { if (clock >= COUNT) { state = "race"; clock = 0; } continue; } const d = follow(runs.me, pose); follow(runs.other, theirs); wrong = d < -1e-3 && pose.speed > 0.5 ? wrong + DT : 0;
                for (const k of ["me", "other"]) if (!runs[k].time && runs[k].gone >= LAPS * round) { runs[k].time = clock; if (!runs.won) runs.won = k; } if (runs.me.time) state = "done";   // the other is timed to its end all the same
            }
        },
    };
}
/** Where you stand when you get out: beside the car, on whichever side there is room. */
export function outOf(car, blocked) { const s = Math.sin(car.head), c = Math.cos(car.head), side = SIZE.wide + 0.6; for (const [l, f] of [[side, 0], [-side, 0], [side, -1.2], [-side, -1.2], [0, -SIZE.long - 0.7], [0, SIZE.long + 0.7]]) { const x = car.x + c * l + s * f, z = car.z - s * l + c * f; if (!blocked(x, z)) return { x, z }; } return null; }
/** Within an arm and a step of its side, wherever along it. */
export function canEnter(p, car) { const s = Math.sin(car.head), c = Math.cos(car.head), x = p.x - car.x, z = p.z - car.z; return Math.hypot(Math.max(0, Math.abs(x * c - z * s) - SIZE.wide), Math.max(0, Math.abs(x * s + z * c) - SIZE.long)) < 1.5; }
