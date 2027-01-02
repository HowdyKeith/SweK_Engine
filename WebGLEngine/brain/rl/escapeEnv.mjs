// WebGLEngine/brain/rl/escapeEnv.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FLY ESCAPES TO ITS HOME (backlog `fly-escapes-home`; Keith, 2026-11-14: "Let's do all 3"). A fly feeds in the yard of its house; things fly at it or past it; it must run home for the ones on a
// collision course and keep feeding through the ones that are not. Same drop-in interface as brain/rl/buildEnv.mjs (obsDim / actDim / maxSteps / reset / step), so brain/rl/dockPolicy.js's trainDockES
// drives it. WHY THIS TASK: the fruit fly's Giant Fiber Circuit is its escape circuit -- in the animal it fires on a LOOMING object and triggers take-off -- so this is the one task in the tree whose
// decision is the one that circuit makes: escape now, or not.
//
// THE WORLD is real voxels: the house of brain/rl/buildEnv.mjs's homePlan(seed), built whole in a miniWorld, in a 14 x 14 yard. A cell is walkable when its ground-level voxel is air, so the walls and
// the windows are in the way and THE DOOR IS THE WAY IN (the plan's two voxels of air). The room inside is the only safe place.
//
// *** WHAT THE POLICY DOES NOT HAVE TO LEARN: the way. *** The action is ONE number: above 0 the fly goes HOME, otherwise it goes to its FOOD (and feeds when it is there). The body walks the shortest
// way over the cells (a breadth-first field to the room, another to the food), half a cell a tick. What the policy chooses is WHEN -- the trigger.
//
// THE MOVERS come one at a time, from 12 to 16 cells away at any bearing, at 0.4 to 0.7 cells a tick, a disc 0.6 in radius:
//   strike   aimed at the fly every tick (pure pursuit). It catches a fly it comes within 0.7 of that is not in the room; a fly in the room is given up on.
//   pass     a straight line that misses where the fly was by 3 to 6 cells. Harmless.
// The fly cannot outrun a strike in the open (it is slower), and it can always be home in time if it goes at once: 6 to 16 ticks of walking against 17 to 40 of flight.
//
//   OBS (13)   a mover is there (0 / 1) | its angular size (2 atan(radius / distance), x 2) | ITS LOOMING RATE (the size's change a tick, x 20) | ITS BEARING RATE (the bearing's change a tick, x 5)
//              | the bearing's cosine and sine | the way home and the way to the food, in cells / 10 | in the room | at the food | the step over maxSteps | two noise draws
//              The two rates are seen through 20 percent noise, and the bearing rate includes the fly's own walking, as an eye's would.
//   ACTION (1) above 0: go home. Otherwise: go to the food and feed.
//   REWARD     0.5 / maxSteps for a tick spent feeding, and 0.5 at the end for being alive: an episode's return is 0.5 x (the share of the time it fed) + 0.5 x (it lived). Hiding all day is 0.5.
//
// REPORT (the option `report`). brain/rl/dockPolicy.js's trainDockES hands back the iteration that scored best by `dockRate x 1000 - avgDist - crashes x 200`, read from a step's info. With
// report "lived" (the default, and the escape round 1's) docked is LIVED and crashed is CAUGHT, so the trainer keeps the weights whose flies lived most -- which round 1 found is the fly that hides.
// With report "return" no episode is docked or crashed, so that rule is `-avgDist` and dist is 1 - the return: THE TRAINER KEEPS THE BEST RETURN. The reward it climbs is the same either way.
//
// RULES are four flies written by hand, the floors a trained fly is measured against: freeze (never flee), hide (never leave), fleeAll (home whenever anything is in the sky), and reflex -- home when
// the thing LOOMS ON A STEADY BEARING (the collision course), and, once it has left its food, for as long as the thing still looms. reflex's one threshold is from the geometry; the rule was written
// twice (the first asked for a steady bearing all the way home, and the fly's own walking unsteadied it: 96 of 205 strikes caught) and is not tuned beyond that.
// Pure but for the world it writes: no I/O, no clock, no Math.random.
"use strict";
import { miniWorld } from "../../render/voxelDevice.mjs";
import { homePlan, SITE, ORIGIN, BLOCKS } from "./buildEnv.mjs";

export const OBS_DIM = 13, ACT_DIM = 1, MAX_STEPS = 160;
// 2026-12-04 (escape round 15, brain/FLY_ESCAPE_SIDES_WIP.md) -- THE SIDED VIEW, an option off by default (`sides: true`): the fly has a FACING, the way it last walked (at the start, the way from the middle of
// its room to its food), and the observation gains four numbers, 13 to 16: the size and the looming rate seen by the LEFT eye, then by the RIGHT -- obs[1] and obs[2] when the mover is on that side, 0
// otherwise. Left is up x forward with y up: (dx, dz) . (fz, -fx) > 0; a product of 0 (dead ahead or behind) is both. They are copies, so the scene draws nothing new, and the first 13 numbers are the
// same to the bit with the option on or off.
export const SIDED_OBS_DIM = 17, SIZE_L = 13, LOOM_L = 14, SIZE_R = 15, LOOM_R = 16;
// 2026-12-05 (escape receptive-fields round, brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md) -- THE RECEPTIVE-FIELD VIEW, an option off by default (`fields: [{ az, reads }, ...]`, only with `sides: true`):
// one number more for each field, after the sided view's 17. A field is a Gaussian in azimuth around `az` degrees (positive to the fly's right, 0 ahead), sigma FIELD_SIGMA degrees; its number is
// exp(-0.5 (d / FIELD_SIGMA)^2) times obs[reads] (1 the size, 2 the looming rate), d the mover's azimuth less az wrapped to [-180, 180]; 0 with no mover. Products of numbers already drawn, so the scene
// draws nothing new, and the first 17 numbers are the same to the bit with the option on or off.
export const FIELD_SIGMA = 30;
/** The mover's azimuth from a facing [fx, fz], in degrees, positive to the right (left is (dx, dz) . (fz, -fx) > 0), 0 ahead, in (-180, 180]. */
export function azimuthOf(bearing, facing) { const dx = Math.cos(bearing), dz = Math.sin(bearing), fwd = dx * facing[0] + dz * facing[1], right = dz * facing[0] - dx * facing[1]; return Math.atan2(right, fwd) * 180 / Math.PI; }
/** A field's weight for a mover at azimuth `az` degrees: the Gaussian of the wrapped difference. */
export function fieldWeight(az, centre, sigma = FIELD_SIGMA) { let d = ((az - centre) % 360 + 540) % 360 - 180; return Math.exp(-0.5 * (d / sigma) ** 2); }
// 2026-12-06 (the receptive-field inputs round, brain/FLY_ESCAPE_RF_INPUTS_WIP.md) -- A FIELD MAY CARRY ITS OWN WIDTH AND A FACTOR, both off by default: `sigma` (degrees, above 0) in place of FIELD_SIGMA,
// and `gain` (above 0), the number times it. A field with neither is computed exactly as before, so every scene without them is the same to the bit.
const posNum = (x) => x === undefined || (Number.isFinite(x) && x > 0);
/** Whether f is a field the scene takes: { az in [-180, 180], reads 1 or 2, sigma? above 0, gain? above 0 }. */
export const fieldOk = (f) => !!f && Number.isFinite(f.az) && f.az >= -180 && f.az <= 180 && (f.reads === 1 || f.reads === 2) && posNum(f.sigma) && posNum(f.gain);
/** A field's frozen copy: az and reads, and sigma and gain only when given. */
export const fieldOf = (f) => Object.freeze({ az: f.az, reads: f.reads, ...(f.sigma !== undefined ? { sigma: f.sigma } : {}), ...(f.gain !== undefined ? { gain: f.gain } : {}) });
// 2026-12-05 (escape round 19, brain/FLY_ESCAPE_GF_NEAR_WIP.md) -- TAKE-OFF, an option off by default (`takeoff: true`): the fly does not walk. Above 0 it JUMPS: from that tick it is away -- out of
// reach, not feeding, not at its food -- and a strike gives it up, as one gives up a fly in its room. It stays away AWAY ticks, and lands back at its food on the first tick after that on which it
// does not ask to be away. Obs[8] (in the room) reads 1 while it is away and obs[9] (at the food) 0. Without the option nothing changes.
export const AWAY = 8;
// 2026-12-23 (escape round 34, brain/FLY_ESCAPE_LATE_JUMP_WIP.md) -- THE TIME TO CONTACT, an option off by default (`near: true`): one number more, the observation's last: NEAR_GAIN x (the size's change a
// tick) / (the size), through the looming rate's own noise draw, held to [-1, 1]; 0 whenever the looming rate is. For a small mover coming straight in it is NEAR_GAIN over the ticks left before contact, so
// it goes on growing where the size has stopped at 1. It draws nothing new: the numbers before it are the same to the bit with the option on or off.
export const NEAR_GAIN = 2;
// 2026-12-25 (escape round 38, brain/FLY_ESCAPE_OPEN_EYE_WIP.md) -- THE OPEN EYE, an option off by default (`open: true`): the size and the looming rate are not held to 1 and go on growing as a mover nears
// (at the catch the size reads 2.8 and the rate up to about 15). They stop growing about 2.1 cells out without it, which no eye does. Same gains and the same draws, so a number under 1 is the same to the
// bit with the option on or off; the bearing rate and the time to contact are held as before.
// 2026-12-25 (escape round 39, brain/FLY_ESCAPE_SPEEDS_WIP.md) -- STRIKES AT OTHER SPEEDS, an option off by default (`speeds: [least, most]`, cells a tick): every mover's speed is drawn from there and not from
// BIRD_SPEED, with the same draw, so a life's first mover comes at the same tick, from the same place and of the same kind at any speed; [0.4, 0.7] by name is the scene without it, to the bit. A strike
// nearer than one tick's way still ends on the fly and not past it.
//
// 2026-12-25 (escape round 41, brain/FLY_ESCAPE_POUNCE_WIP.md) -- STRIKES THAT STOP AND POUNCE, an option off by default (`pounce: { at, wait, dash }`): a strike comes at its own speed until it is `at` cells
// off, stands there `wait` ticks, and goes the rest at `dash` cells a tick. A pass, the draws of chance and every number the fly is told of a mover where it is are as without it.
// 2027-01-01 (escape round 43, brain/FLY_ESCAPE_WARY_WIP.md) -- SOME STRIKES STALK, an option off by default (`stalk: { share, from, creep, at, wait, dash }`; from, creep, at and wait are [least, most]): that share
// of the strikes begins `from` cells off and comes as one of `pounce` does, each with its own creep (drawn evenly on a log scale), its own place to stop and its own ticks to stand; the rest come as without it. One
// whose place to stop is under CATCH creeps to the end. Five more draws for every mover, a pass too, and only with the option. It is not had together with `pounce`, which is every strike's.
export const YARD_LO = -4, YARD = SITE + 8;                       // cells YARD_LO .. YARD_LO + YARD - 1 each way: the site and four cells around it
export const FLY_SPEED = 0.5, BIRD_RADIUS = 0.6, CATCH = 0.7, P_STRIKE = 0.5, RATE_NOISE = 0.2;
export const BIRD_SPEED = Object.freeze([0.4, 0.7]), BIRD_START = Object.freeze([12, 16]), PASS_MISS = Object.freeze([3, 6]), GAP = Object.freeze([6, 14]), FOOD_WAY = Object.freeze([3, 8]), PASS_BEYOND = 6;
export const REFLEX = Object.freeze({ steady: 0.02 });   // the reflex rule's one threshold, in the observation's units: a bearing changing less than this a tick is STEADY (a pass's least, from the geometry: 0.023)

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), idx = (x, z) => (z - YARD_LO) * YARD + (x - YARD_LO), inYard = (x, z) => x >= YARD_LO && z >= YARD_LO && x < YARD_LO + YARD && z < YARD_LO + YARD;
const STEPS4 = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);

/** The fewest steps over walkable cells from each cell to any of `targets` ([x, z] cells); Infinity where there is no way. */
export function wayField(walk, targets) {
    const d = new Float64Array(YARD * YARD).fill(Infinity), queue = [], reach = (i, way) => { if (walk[i] && d[i] === Infinity) { d[i] = way; queue.push(i); } };   // the queue holds cells by idx
    for (const [x, z] of targets) if (inYard(x, z)) reach(idx(x, z), 0);
    for (let h = 0; h < queue.length; h++) { const i = queue[h], x = i % YARD, next = d[i] + 1; if (x < YARD - 1) reach(i + 1, next); if (x > 0) reach(i - 1, next); if (i < YARD * (YARD - 1)) reach(i + YARD, next); if (i >= YARD) reach(i - YARD, next); }
    return d;
}

export class EscapeEnv {
    constructor(opts = {}) {
        if (opts.sides !== undefined && opts.sides !== true) throw new Error(`escapeEnv.EscapeEnv: sides is true or left out (got ${opts.sides})`);
        this.sides = opts.sides === true;
        if (opts.takeoff !== undefined && opts.takeoff !== true) throw new Error(`escapeEnv.EscapeEnv: takeoff is true or left out (got ${opts.takeoff})`);
        this.takeoff = opts.takeoff === true; this.away = 0;
        if (opts.fields !== undefined && !(this.sides && Array.isArray(opts.fields) && opts.fields.length >= 1 && opts.fields.every(fieldOk))) throw new Error("escapeEnv.EscapeEnv: fields is a list of { az in [-180, 180], reads 1 or 2, sigma? above 0, gain? above 0 }, and only with sides: true");
        this.fields = opts.fields === undefined ? null : Object.freeze(opts.fields.map(fieldOf));
        if (opts.near !== undefined && opts.near !== true) throw new Error(`escapeEnv.EscapeEnv: near is true or left out (got ${opts.near})`);
        this.near = opts.near === true;
        if (opts.open !== undefined && opts.open !== true) throw new Error(`escapeEnv.EscapeEnv: open is true or left out (got ${opts.open})`);
        this.open = opts.open === true;
        if (opts.speeds !== undefined && !(Array.isArray(opts.speeds) && opts.speeds.length === 2 && opts.speeds.every((v) => Number.isFinite(v) && v > 0) && opts.speeds[0] <= opts.speeds[1])) throw new Error(`escapeEnv.EscapeEnv: speeds is [least, most] in cells a tick, above 0, or left out (got ${JSON.stringify(opts.speeds)})`);
        this.speeds = opts.speeds === undefined ? BIRD_SPEED : Object.freeze([...opts.speeds]);
        const P = opts.pounce; if (P !== undefined && !(P && typeof P === "object" && Object.keys(P).sort().join() === "at,dash,wait" && Number.isFinite(P.at) && P.at > 0 && Number.isInteger(P.wait) && P.wait >= 0 && Number.isFinite(P.dash) && P.dash > 0)) throw new Error(`escapeEnv.EscapeEnv: pounce is { at (cells, above 0), wait (whole ticks), dash (cells a tick, above 0) } or left out (got ${JSON.stringify(P)})`);
        this.pounce = P === undefined ? null : Object.freeze({ ...P });
        const K = opts.stalk, span = (v, least, whole) => Array.isArray(v) && v.length === 2 && v.every((x) => Number.isFinite(x) && x >= least && (!whole || Number.isInteger(x))) && v[0] <= v[1];
        if (K !== undefined && !(K && typeof K === "object" && P === undefined && Object.keys(K).sort().join() === "at,creep,dash,from,share,wait" && Number.isFinite(K.share) && K.share > 0 && K.share <= 1 && span(K.from, CATCH) && span(K.creep, 1e-6) && span(K.at, 1e-6) && span(K.wait, 0, true) && Number.isFinite(K.dash) && K.dash > 0)) throw new Error(`escapeEnv.EscapeEnv: stalk is { share (above 0, at most 1), from, creep, at, wait ([least, most]), dash }, without pounce, or left out (got ${JSON.stringify(K)})`);
        this.stalk = K === undefined ? null : Object.freeze({ ...K });
        this.obsDim = (this.sides ? SIDED_OBS_DIM : OBS_DIM) + (this.fields ? this.fields.length : 0) + (this.near ? 1 : 0); this.actDim = ACT_DIM; this.maxSteps = opts.maxSteps || MAX_STEPS;
        this.world = opts.world || miniWorld(); this.at = opts.at || ORIGIN;
        if (opts.report !== undefined && opts.report !== "lived" && opts.report !== "return") throw new Error(`escapeEnv.EscapeEnv: report is "lived" or "return" (got ${opts.report})`);
        this.report = opts.report || "lived";   // what the last step tells a trainer: see REPORT below
        for (let z = YARD_LO; z < YARD_LO + YARD; z++) for (let x = YARD_LO; x < YARD_LO + YARD; x++) this.world.setVoxel(this.at.x + x, this.at.y - 1, this.at.z + z, BLOCKS.ground);
        this.plan = null; this.reset(opts.seed || 1);
    }
    reset(seed = 1) {
        const W = this.world, at = this.at;
        if (this.plan) for (const c of this.plan.cells) W.setVoxel(at.x + c.x, at.y + c.y, at.z + c.z, BLOCKS.air);   // the last house is taken down
        const p = this.plan = homePlan(seed); for (const c of p.cells) W.setVoxel(at.x + c.x, at.y + c.y, at.z + c.z, c.id);   // and this one stands whole
        this.walk = new Uint8Array(YARD * YARD);
        for (let z = YARD_LO; z < YARD_LO + YARD; z++) for (let x = YARD_LO; x < YARD_LO + YARD; x++) this.walk[idx(x, z)] = W.voxelAt(at.x + x, at.y, at.z + z) === 0 ? 1 : 0;
        const room = []; for (let z = 1; z < p.d - 1; z++) for (let x = 1; x < p.w - 1; x++) room.push([x, z]);
        this.homeWay = wayField(this.walk, room);
        const r = this._r = mulberry32((seed >>> 0) ^ 0x2545f491), spots = [];
        for (let z = YARD_LO; z < YARD_LO + YARD; z++) for (let x = YARD_LO; x < YARD_LO + YARD; x++) { const w = this.homeWay[idx(x, z)], inHouse = x >= 0 && z >= 0 && x < p.w && z < p.d; if (!inHouse && w >= FOOD_WAY[0] && w <= FOOD_WAY[1]) spots.push([x, z]); }
        if (!spots.length) throw new Error(`escapeEnv.EscapeEnv: plan ${seed} has no place to feed within ${FOOD_WAY[0]} to ${FOOD_WAY[1]} steps of its room`);
        this.food = spots[Math.floor(r() * spots.length)]; this.foodWay = wayField(this.walk, [this.food]);
        this.x = this.food[0] + 0.5; this.z = this.food[1] + 0.5;
        { const fx = this.x - p.w / 2, fz = this.z - p.d / 2, n = Math.hypot(fx, fz) || 1; this.facing = [fx / n, fz / n]; }   // it walked out from the middle of its room to its food
        this.away = 0; this.t = 0; this.fed = 0; this.caught = false; this.mover = null; this.wait = this._gap(); this.log = []; this.ret = 0;
        this._n1 = r() * 2 - 1; this._n2 = r() * 2 - 1;
        return this._obs(null, null);
    }
    _gap() { return GAP[0] + Math.floor(this._r() * (GAP[1] - GAP[0] + 1)); }
    cellOf() { return [Math.floor(this.x), Math.floor(this.z)]; }
    inRoom() { if (this.takeoff) return this.away > 0; const [x, z] = this.cellOf(); return inYard(x, z) && this.homeWay[idx(x, z)] === 0; }
    atFood() { if (this.takeoff && this.away > 0) return false;
        return this._atFood(); }
    _atFood() { return Math.abs(this.x - this.food[0] - 0.5) < 1e-9 && Math.abs(this.z - this.food[1] - 0.5) < 1e-9; }
    /** The side a bearing lies on for the fly's facing: 1 left, -1 right, 0 dead ahead or behind (both). */
    sideOf(bearing) { const c = Math.cos(bearing) * this.facing[1] - Math.sin(bearing) * this.facing[0]; return c > 0 ? 1 : c < 0 ? -1 : 0; }
    /** What an eye at the fly sees of the mover: its distance, its angular size and its bearing. */
    sight() { const m = this.mover; if (!m) return null; const dx = m.x - this.x, dz = m.z - this.z, d = Math.hypot(dx, dz); return { d, size: 2 * Math.atan(BIRD_RADIUS / Math.max(d, 1e-6)), bearing: Math.atan2(dz, dx) }; }
    _obs(before, now) {
        const o = new Float32Array(this.obsDim), [cx, cz] = this.cellOf();
        if (now) {
            const top = this.open ? Infinity : 1; o[0] = 1; o[1] = clamp(now.size * 2, 0, top); o[4] = Math.cos(now.bearing); o[5] = Math.sin(now.bearing);
            if (before) {
                let turn = now.bearing - before.bearing; if (turn > Math.PI) turn -= 2 * Math.PI; else if (turn < -Math.PI) turn += 2 * Math.PI;
                const seen = 1 + RATE_NOISE * (this._r() * 2 - 1);
                o[2] = clamp((now.size - before.size) * 20 * seen, -top, top);
                if (this.near) o[this.obsDim - 1] = clamp(NEAR_GAIN * (now.size - before.size) / now.size * seen, -1, 1);
                o[3] = clamp(turn * 5 * (1 + RATE_NOISE * (this._r() * 2 - 1)), -1, 1);
            }
        }
        o[6] = Math.min(1, this.homeWay[idx(cx, cz)] / 10); o[7] = Math.min(1, this.foodWay[idx(cx, cz)] / 10); o[8] = this.inRoom() ? 1 : 0; o[9] = this.atFood() ? 1 : 0;
        o[10] = this.maxSteps ? this.t / this.maxSteps : 0; o[11] = this._n1; o[12] = this._n2;
        if (this.sides && now) { const side = this.sideOf(now.bearing); if (side >= 0) { o[SIZE_L] = o[1]; o[LOOM_L] = o[2]; } if (side <= 0) { o[SIZE_R] = o[1]; o[LOOM_R] = o[2]; } }
        if (this.fields && now) { const az = azimuthOf(now.bearing, this.facing); this.fields.forEach((f, i) => { o[SIDED_OBS_DIM + i] = f.sigma === undefined && f.gain === undefined ? fieldWeight(az, f.az) * o[f.reads] : fieldWeight(az, f.az, f.sigma ?? FIELD_SIGMA) * (f.gain ?? 1) * o[f.reads]; }); }
        return o;
    }
    _walk(field) {
        const [cx, cz] = this.cellOf(); let best = [cx, cz], least = field[idx(cx, cz)];
        for (const [dx, dz] of STEPS4) { const nx = cx + dx, nz = cz + dz; if (inYard(nx, nz) && this.walk[idx(nx, nz)] && field[idx(nx, nz)] < least) { least = field[idx(nx, nz)]; best = [nx, nz]; } }
        const tx = best[0] + 0.5, tz = best[1] + 0.5, dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
        if (d <= FLY_SPEED) { this.x = tx; this.z = tz; } else { this.x += dx / d * FLY_SPEED; this.z += dz / d * FLY_SPEED; }
        if (d > 0) this.facing = [dx / d, dz / d];   // the way it last walked
    }
    /** How far a strike that pounces goes this tick from d cells off: at its own speed until it is `at` away, not a step for `wait` ticks, then `dash` a tick. */
    _stalk(m, d) {
        const P = m.pounce || this.pounce; if (m.dash) return P.dash;
        if (m.stood === undefined) { const left = d - P.at; if (left > 1e-9) return Math.min(m.speed, left); m.stood = 0; }
        if (m.stood < P.wait) { m.stood++; m.life++; return 0; }   // the ticks it stands are not counted against its flight
        m.dash = true; return P.dash;
    }
    _spawn() {
        const r = this._r, strike = r() < P_STRIKE; let speed = this.speeds[0] + r() * (this.speeds[1] - this.speeds[0]), bearing = r() * 2 * Math.PI, far = BIRD_START[0] + r() * (BIRD_START[1] - BIRD_START[0]), pounce = null;
        if (this.stalk) { const K = this.stalk, u = Array.from({ length: 5 }, r), on = ([a, b], x) => a + x * (b - a); if (strike && u[0] < K.share) { far = on(K.from, u[1]); speed = K.creep[0] * (K.creep[1] / K.creep[0]) ** u[2]; pounce = { at: on(K.at, u[3]), wait: Math.floor(on([K.wait[0], K.wait[1] + 1], u[4])), dash: K.dash }; } }
        const m = { kind: strike ? "strike" : "pass", speed, x: this.x + far * Math.cos(bearing), z: this.z + far * Math.sin(bearing), age: 0, life: Math.ceil((far + (strike ? far : PASS_BEYOND)) / speed), fled: false, ...(pounce ? { pounce } : {}) };   // a pass is gone once it is PASS_BEYOND cells past where the fly was; a strike that has not ended by twice its flight is given up
        const miss = (PASS_MISS[0] + r() * (PASS_MISS[1] - PASS_MISS[0])) * (r() < 0.5 ? 1 : -1);   // drawn for a strike too, so the stream does not depend on the kind
        if (!strike) { const ax = this.x - Math.sin(bearing) * miss - m.x, az = this.z + Math.cos(bearing) * miss - m.z, a = Math.hypot(ax, az); m.dx = ax / a; m.dz = az / a; }
        return m;
    }
    step(action) {
        const home = Number.isFinite(action[0]) && action[0] > 0, before = this.sight();
        if (!this.takeoff) this._walk(home ? this.homeWay : this.foodWay);
        else if (home && this.away === 0) this.away = 1;                     // the jump: away from this tick
        else if (this.away > 0) { if (this.away >= AWAY && !home) this.away = 0; else this.away++; }   // away AWAY ticks, then it lands when it does not ask to stay
        let reward = 0; if (!home && this.atFood()) { this.fed++; reward += 0.5 / this.maxSteps; }
        let m = this.mover;
        if (m) {
            if (!this.atFood()) m.fled = true;
            if (m.kind === "strike") { const dx = this.x - m.x, dz = this.z - m.z, d = Math.hypot(dx, dz) || 1, go = Math.min(this.pounce || m.pounce ? this._stalk(m, d) : m.speed, d); m.x += dx / d * go; m.z += dz / d * go; } else { m.x += m.dx * m.speed; m.z += m.dz * m.speed; }
            m.age++;
            const d = Math.hypot(m.x - this.x, m.z - this.z), safe = this.inRoom();
            if (m.kind === "strike" && d < CATCH && !safe) this.caught = true;
            if (this.caught || (m.kind === "strike" && safe) || m.age >= m.life) { this.log.push({ kind: m.kind, fled: m.fled, caught: this.caught, age: m.age }); this.mover = m = null; this.wait = this._gap(); }
        } else if (--this.wait <= 0) { this.mover = this._spawn(); }
        this.t++; this._n1 = this._r() * 2 - 1; this._n2 = this._r() * 2 - 1;
        const done = this.caught || this.t >= this.maxSteps; if (done && !this.caught) reward += 0.5;
        this.ret += reward;
        const now = this.sight(), obs = this._obs(m && before && now ? before : null, now);
        return { obs, reward, done, info: { caught: this.caught, fed: this.fed, t: this.t, movers: this.log.length, docked: this.report === "lived" && done && !this.caught, crashed: this.report === "lived" && this.caught, dist: 1 - this.ret } };
    }
}

/** See the header: four flies written by hand. Each is act(obs) -> [number]. */
export const RULES = Object.freeze({
    freeze: () => [-1],
    hide: () => [1],
    fleeAll: (o) => [o[0] > 0 ? 1 : -1],
    reflex: (o) => [o[0] > 0 && o[2] > 0 && (Math.abs(o[3]) < REFLEX.steady || o[9] === 0) ? 1 : -1],   // it looms, and either its bearing is steady or the fly has already left its food (its own walking then turns the bearing, so the bearing is no longer asked)
});
export default EscapeEnv;
