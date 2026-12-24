// WebGLEngine/render/flyRealPose.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
// HOW THE REAL FLY MOVES: the nine states of today's fly (render/flyBody.mjs), as angles of the flybody rig (registered first: docs/fly-real.md).
//
//   makePoser(rig)                    a poser; it keeps no memory of what it was asked before
//     .poseOf(state, t, { gait, seed })   the pose of a state at t seconds
//     .mix(a, b, u)                   a pose between two poses, u 0 to 1; feet that stand in both stay on the ground, and one that has to move is lifted on the way
//     .stillUntil(state, t, { seed })     the time up to which that state does not move at all (rest between its small movements, and freeze)
//     .partsOf(pose)                  what the picture needs: every body's 3 x 4 rows, the wings' rows once per beat, and round numbers for the lights and the ground, all at the fly's own size (rig.size)
//   blendTime(from, to)               how long a change from one state to another takes, in seconds
//   createMover(poser)                the page's own: hand it the state every frame and it blends from what was on the screen
//
// A POSE is { q, root, feet, beats, slide }: 102 angles; the thorax's place; where each foot is asked to be (null when the leg is only angles); the wings' angles, once for a still wing and BEATS
// times for a beating one (a camera would see the blur of a stroke, so the picture is drawn once per beat, each a little of it); and how far the ground has gone by.
// THE FRAME is the ground's: +x forward, +y left, +z up, the ground at 0, millimetres, seconds, radians.
// *** EVERY POSE IS A RULE WRITTEN HERE. None of it is measured from a fly. *** The leg timing of the walk is today's fly's own (stepPhase), so both flies step together.
// Pure: no I/O, no clock, no random source, no DOM; `seed` picks which small movements come, the same ones every time for the same seed.
"use strict";
import { LEGS, restAngles, clampAngles, placeBodies, boneRows, pointOn, legOf, solveLeg, axisTurn, qmul, qrot } from "./flyRealRig.mjs";
import { STATES, TAKEOFF, stepPhase } from "./flyBody.mjs";

export { STATES };
export const BEATS = 32;
const TAU = 6.283185307179586, SWING = 0.35, STEP_S = 0.5;                        // stepPhase's own numbers: the first 0.35 of a step is the swing, and a step takes 0.5 s at gait 1
export const WING_HZ = 210;                                                       // a small fly beats its wings about two hundred times a second
export const STRIDE = 0.86;                                                       // mm a foot travels against the body while it stands
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
/** 0 outside 0..1, 1 in the middle, and smooth at both ends. */
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 2);
/** Up within `rise`, held, down within `fall` before `end`. */
const hold = (x, rise, end, fall) => (x <= 0 || x >= end ? 0 : smooth(x / rise) * smooth((end - x) / fall));
/** A number from 0 to 1 that two whole numbers choose. */
export function pick(a, b) { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; }

// ---- wings: [stroke, off the stroke's plane, feathering]. The model's zero is a wing held straight out and level; folded is the authors' own rest
const FOLDED = Object.freeze([1.5, 0.7, -1]), OUT = Object.freeze([0, 0, 0]), RAISED = Object.freeze([1.22, -0.05, 0.62]);
const mixWing = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/** One moment of a flying fly's stroke, tau 0 to 1: down and forward in the first half, back up in the second, the wing turned over at both ends. */
function strokeAt(tau, big = 1) {
    const s = Math.sin(TAU * tau + 0.22), flat = s / Math.sqrt(s * s + 0.16);
    return [0.14 + 1.20 * big * Math.cos(TAU * tau), 0.07 * Math.sin(2 * TAU * tau), 0.74 - 0.70 * flat];
}

// ---- small movements at rest: a fly mostly stands still, and then something short happens
const SLOT = 3.4;
const LIFE = Object.freeze([
    { share: 0.18, s: 0 },                                                                       // nothing at all
    { share: 0.24, s: 0.62, do: (w, x, r) => { const k = r < 0.5 ? ["left", "right"] : ["right", "left"]; add(w, `antenna_abduct_${k[0]}`, 0.34 * bump(x / 0.20) + 0.22 * bump((x - 0.24) / 0.18)); add(w, `antenna_${k[0]}`, 0.16 * bump(x / 0.26)); add(w, `antenna_abduct_${k[1]}`, 0.20 * bump((x - 0.10) / 0.22) + 0.26 * bump((x - 0.40) / 0.20)); } },
    { share: 0.20, s: 1.05, do: (w, x, r) => { const g = hold(x, 0.09, 1.05, 0.11), side = r < 0.5 ? 1 : -1; add(w, "head_abduct", 0.15 * side * g); add(w, "head_twist", 0.24 * side * g); add(w, "head", -0.05 * g); add(w, `antenna_abduct_${side > 0 ? "left" : "right"}`, 0.18 * bump((x - 0.3) / 0.2)); } },
    { share: 0.14, s: 1.15, do: (w, x) => { const p = bump(x / 0.36) + bump((x - 0.38) / 0.36) + 0.8 * bump((x - 0.77) / 0.36); for (const n of ["abdomen_2", "abdomen_3", "abdomen_4", "abdomen_5", "abdomen_6"]) add(w, n, -0.032 * p); add(w, "abdomen", 0.02 * p); } },
    { share: 0.16, s: 0.36, do: (w, x, r) => { const i = Math.min(5, Math.floor(r * 6)), g = bump(x / 0.36); w.legs[i].at[2] += 0.20 * g; w.legs[i].at[0] += 0.07 * g; w.legs[i].free = 0.8 * g; w.body.y += (i < 3 ? -1 : 1) * 0.022 * g; w.body.z -= 0.012 * g; w.body.roll += (i < 3 ? 1 : -1) * 0.014 * g; } },
    { share: 0.08, s: 0.42, do: (w, x) => { const g = bump(x / 0.17) + 0.7 * bump((x - 0.21) / 0.17); w.wings = [mixWing(FOLDED, [1.28, 0.42, -0.72], g), mixWing(FOLDED, [1.30, 0.44, -0.74], g)]; } },
]);
// ---- a front leg over the head: its eleven angles before the face, over the top of the eye, across it, and below the mouth. A search looked for them once and kept each leg inside the published ranges, on its own side,
//      with its foot brushing the head a few hundredths of a millimetre off the real skin. The left leg's, then the right leg's: the model is not quite a mirror image of itself
const PASS = Object.freeze([
    [[0, [-0.975, -0.044, -0.175, -0.98, 0.354, 0.369, -0.573, -0.327, -0.327, -0.333, -0.337]], [0.24, [-0.915, 0.488, 0.307, -0.98, -0.13, 0.085, 0.108, -0.34, -0.34, -0.34, -0.34]], [0.54, [-0.98, 0.374, -0.071, -0.98, -0.13, 0.211, -0.68, -0.34, -0.34, -0.34, -0.34]], [0.84, [-0.916, -0.245, 0.15, -0.941, 0.48, -0.054, -0.455, -0.34, -0.34, -0.34, -0.34]]],
    [[0, [-0.922, -0.014, -0.147, -0.878, 0.334, 0.476, -0.594, -0.34, -0.34, -0.34, -0.34]], [0.24, [-0.957, 0.509, -0.045, -0.98, -0.13, 0.22, 0.049, -0.34, -0.34, -0.34, -0.34]], [0.54, [-0.98, 0.224, 0.106, -0.975, -0.13, 0.125, -0.583, -0.335, -0.337, -0.312, -0.333]], [0.84, [-0.857, -0.303, 0.234, -0.932, 0.485, -0.035, -0.418, -0.33, -0.333, -0.336, -0.34]]],
]);
/** The angles of one side's leg at f (0 to 1) of a pass: a smooth closed curve through the four. */
function passAt(side, f) {
    const keys = PASS[side], n = keys.length, key = (i) => { const j = ((i % n) + n) % n; return { f: keys[j][0] + Math.floor(i / n), a: keys[j][1] }; }; let i = n - 1; while (i > 0 && keys[i][0] > f) i--;
    const [p, a, b, q] = [i - 1, i, i + 1, i + 2].map(key), h = b.f - a.f, u = (f - a.f) / h, u2 = u * u, u3 = u2 * u;
    return a.a.map((x, k) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * (b.a[k] - p.a[k]) / (b.f - p.f) + (3 * u2 - 2 * u3) * b.a[k] + (u3 - u2) * h * (q.a[k] - x) / (q.f - a.f));
}
const add = (w, name, by) => { w.set[name] = (w.set[name] || 0) + by; };
/** What happens in slot k: which small movement, when it starts and how long it takes. */
function lifeOf(seed, k) { let c = pick(seed, k * 3 + 1), i = 0; while (i < LIFE.length - 1 && (c -= LIFE[i].share) >= 0) i++; return { ...LIFE[i], at: 0.7 + 1.3 * pick(seed, k * 3 + 2), r: pick(seed, k * 3 + 3) }; }

const TO_GROUND = Object.freeze(new Set(["rest", "groom", "walk", "feed", "freeze", "sing"])), IN_AIR = Object.freeze(new Set(["takeoff", "flight", "caught"]));
/** How long a change of state takes: a start is quick, a landing is not. */
export const blendTime = (from, to) => (to === "takeoff" ? (from === "groom" ? 0.18 : TO_GROUND.has(from) ? 0.10 : 0.26) : IN_AIR.has(from) && TO_GROUND.has(to) ? 0.46 : to === "caught" ? 0.34 : 0.26);

export function makePoser(rig) {
    const J = rig.jointIndex, zero = restAngles(rig), P0 = placeBodies(rig, zero), legs = LEGS.map((l) => legOf(rig, l)), sideOf = (i) => (i < 3 ? 1 : -1);
    const feet0 = legs.map((L) => pointOn(P0, L.foot.body, L.foot.point)), HEIGHT = -Math.min(...feet0.map((p) => p[2])), STAND = feet0.map((p) => [p[0], p[1], 0]);
    // the claw's root and the ankle, seen from the foot, in the authors' own standing pose: what a standing foot tries to keep
    const CLAW = legs.map((L, i) => { const b = L.bodies[7]; return { body: b, from: [0, 1, 2].map((k) => P0.p[b * 3 + k] - feet0[i][k]) }; }), ANKLE = legs.map((L, i) => { const b = L.bodies[3]; return { body: b, from: [0, 1, 2].map((k) => P0.p[b * 3 + k] - feet0[i][k]) }; });
    const SPRING = rig.joints.map((j) => Math.max(j.lo, Math.min(j.hi, j.spring))), MOUTH = { rostrum: SPRING[J.rostrum], haustellum: SPRING[J.haustellum] }, WING = [["wing_yaw_left", "wing_roll_left", "wing_pitch_left"], ["wing_yaw_right", "wing_roll_right", "wing_pitch_right"]].map((s) => s.map((n) => J[n]));
    const W = [rig.index.wing_left, rig.index.wing_right], HEAD = rig.index.head, AIR = Object.freeze([0, 0, 1]);   // AIR: a foot off the ground whose leg goes by its angles while the others stand

    /** Standing on all six, wings folded, mouth drawn in: what every state starts from. */
    const stand = () => ({ set: { ...MOUTH }, body: { x: 0, y: 0, z: HEIGHT, yaw: 0, pitch: 0, roll: 0 }, legs: STAND.map((p) => ({ at: p.slice(), free: 0 })), wings: [FOLDED, FOLDED], beats: null, slide: 0 });
    /** The thorax's place: turned about its own middle, first rolled, then pitched (nose up is positive), then yawed. */
    const rootOf = (b) => ({ p: [b.x, b.y, b.z], q: qmul(qmul(axisTurn([0, 0, 1], b.yaw), axisTurn([0, -1, 0], b.pitch)), axisTurn([1, 0, 0], b.roll)) });
    const intoWorld = (root, v) => { const o = qrot(root.q, v); return [root.p[0] + o[0], root.p[1] + o[1], root.p[2] + o[2]]; };

    /** From a wish to a pose: the named joints, then every leg either by its angles or by where its foot should be. */
    function settle(w) {
        const q = restAngles(rig), root = rootOf(w.body), feet = []; for (const k in w.set) { if (J[k] === undefined) throw new Error(`flyRealPose: no joint named ${k}`); q[J[k]] = w.set[k]; }
        legs.forEach((L, i) => {
            const g = w.legs[i]; if (g.angles) { L.joints.forEach((j, k) => { q[j] = g.angles[k]; }); feet.push(g.air ? AIR : null); return; }
            if (g.start) L.joints.forEach((j, k) => { q[j] = g.start[k]; });
            const at = g.near ? intoWorld(root, g.at) : g.at, toe = g.ankle ? { body: ANKLE[i].body, point: [0, 0, 0], target: g.near ? intoWorld(root, g.ankle) : g.ankle, weight: g.weight ?? 0.5 } : { body: CLAW[i].body, point: [0, 0, 0], target: [at[0] + CLAW[i].from[0], at[1] + CLAW[i].from[1], at[2] + CLAW[i].from[2]], weight: 0.6 * (1 - (g.free || 0)) };
            solveLeg(rig, L, q, at, { root, steps: 22, last: 9, keep: g.keep ?? 0.3, toe }); feet.push(at.slice());
        });
        const beats = (w.beats || [w.wings]).map(([l, r]) => [...l, ...r]); for (let k = 0; k < 3; k++) { q[WING[0][k]] = beats[0][k]; q[WING[1][k]] = beats[0][k + 3]; }
        clampAngles(rig, q); for (const b of beats) for (let k = 0; k < 3; k++) for (let s = 0; s < 2; s++) { const j = rig.joints[WING[s][k]]; b[s * 3 + k] = Math.max(j.lo, Math.min(j.hi, b[s * 3 + k])); }
        return { q, root, feet, beats, slide: w.slide };
    }

    // ---- the nine ----
    function rest(t, o) {
        const w = stand(), k = Math.floor(t / SLOT), l = lifeOf(o.seed, k), x = t - k * SLOT - l.at; if (l.do && x > 0 && x < l.s) l.do(w, x, l.r); return w;
    }
    function walk(t, { gait }) {
        const w = stand(), turn = TAU * t * gait / STEP_S, stance = (1 - SWING) * STEP_S / gait, speed = STRIDE / stance; w.slide = speed * t;
        legs.forEach((L, i) => {
            const ph = stepPhase(LEGS[i], t, gait), g = w.legs[i], mid = WALK[i]; let x, z = 0;
            if (ph < SWING) {
                // the swing is a curve that leaves and arrives at the ground's own speed, so the foot neither scuffs nor stops dead
                const u = ph / SWING, v = -speed * SWING * STEP_S / gait, u2 = u * u, u3 = u2 * u; x = (2 * u3 - 3 * u2 + 1) * -STRIDE / 2 + (u3 - 2 * u2 + u) * v + (-2 * u3 + 3 * u2) * STRIDE / 2 + (u3 - u2) * v;
                const up = Math.sin(Math.PI * Math.pow(u, 0.8)); z = LIFT[i % 3] * up * up * (1.15 - 0.15 * up); g.free = 0.85 * up;
            } else x = STRIDE / 2 - STRIDE * (ph - SWING) / (1 - SWING);
            g.at = [mid[0] + x, mid[1], z];
        });
        w.body.z += 0.014 * Math.sin(2 * turn + 0.6) - 0.02; w.body.y += 0.028 * Math.sin(turn); w.body.yaw = 0.022 * Math.sin(turn + 0.5); w.body.roll = 0.016 * Math.sin(turn); w.body.pitch = 0.03 + 0.008 * Math.sin(2 * turn);
        w.set.head_abduct = -0.02 * Math.sin(turn + 0.5); w.set.head = -0.03; w.set.head_twist = -0.03 * Math.sin(turn);
        w.set.antenna_abduct_left = 0.05 + 0.05 * Math.sin(2 * turn); w.set.antenna_abduct_right = 0.05 + 0.05 * Math.sin(2 * turn + 2.4); for (const n of ["abdomen_2", "abdomen_3", "abdomen_4"]) w.set[n] = -0.012 + 0.008 * Math.sin(2 * turn + 1.1);
        for (const n of ["abdomen_abduct", "abdomen_abduct_2", "abdomen_abduct_3"]) w.set[n] = 0.016 * Math.sin(turn + 0.9);
        return w;
    }
    function freeze() { const w = stand(); w.body.z -= 0.20; w.body.x -= 0.05; w.body.pitch = -0.02; w.set.head = 0.06; w.set.antenna_abduct_left = w.set.antenna_abduct_right = 0.22; w.set.antenna_left = w.set.antenna_right = 0.10; return w; }
    function feed(t) {
        // the mouth goes down to the ground and dabs; the body leans down to it and stays there
        const w = stand(), d = 0.5 + 0.5 * Math.cos(TAU * 1.4 * t - Math.PI * 0.85), e = 0.55 + 0.45 * smooth(d);
        w.body.pitch = -0.235; w.body.z -= 0.17; w.body.x += 0.10; w.set.head = -0.22 - 0.05 * e; w.set.rostrum = lerp(MOUTH.rostrum, -0.92, e); w.set.haustellum = lerp(MOUTH.haustellum, -0.78, e); w.set.labrum_left = w.set.labrum_right = 0.55 * smooth((d - 0.55) / 0.45);
        w.set.antenna_abduct_left = 0.10 + 0.05 * Math.sin(TAU * 0.7 * t); w.set.antenna_abduct_right = 0.10 + 0.05 * Math.sin(TAU * 0.7 * t + 1.9); w.set.abdomen = 0.04; w.set.abdomen_2 = 0.03; return w;
    }
    /** The angles that bring a leg's knee, ankle and foot (thorax frame, left side; the right leg gets the mirror image) near three wanted places. Worked out once, when the poser is made. */
    function posture(i, places) {
        const L = legs[i], q = restAngles(rig), at = places.map((v) => [v[0], v[1] * sideOf(i), v[2]]), pts = [L.bodies[2], L.bodies[3]].map((body) => ({ body, point: [0, 0, 0] })), root = { p: [0, 0, 0], q: [1, 0, 0, 0] };
        for (let n = 0; n < 60; n++) { solveLeg(rig, L, q, at[0], { root, steps: 1, last: 1, keep: 0, foot: pts[0] }); solveLeg(rig, L, q, at[1], { root, steps: 1, last: 1, keep: 0, foot: pts[1] }); solveLeg(rig, L, q, at[2], { root, steps: 1, last: 1, keep: 0 }); }
        return { ankle: at[1], foot: at[2], angles: L.joints.map((j) => q[j]) };
    }
    const both = (i, places) => [posture(i, places), posture(i + 3, places)];
    // knee, ankle, foot of a front leg rubbed against the other one before the face, and of a hind leg under the end of the abdomen
    const FRONT = both(0, [[0.86, 0.60, -0.60], [1.17, 0.21, -0.74], [1.70, 0.025, -1.04]]), HIND = both(2, [[-1.05, 0.58, -0.36], [-1.58, 0.34, -0.72], [-2.30, 0.03, -0.98]]);
    const GROOM_S = 2.4, SWEEP_AT = 1.02, SWEEP_S = 0.46;
    function groom(t, o) {
        const w = stand(), n = Math.floor(t / GROOM_S), c = t - n * GROOM_S, hind = pick(o.seed, 700 + n) < 0.32, ask = (i, g) => { w.legs[i] = { at: g.foot, ankle: g.ankle, start: g.angles, near: true, weight: 0.6, keep: 0.45 }; };
        // two legs slide along each other, in turn; the shoulders follow a little
        const rubbing = (P, first, dir, fast) => { const beat = Math.sin(TAU * fast * c); P.forEach((g, s) => { const by = 0.085 * beat * (s ? -1 : 1); ask(first + 3 * s, { ankle: [g.ankle[0] + dir[0] * by, g.ankle[1], g.ankle[2] + dir[2] * by], foot: [g.foot[0] + dir[0] * by, g.foot[1], g.foot[2] + dir[2] * by], angles: g.angles }); }); return beat; };
        if (hind) {
            const beat = rubbing(HIND, 2, [0.93, 0, 0.34], 4.6); w.body.x += 0.06; w.body.pitch = -0.055; w.body.z -= 0.02; w.body.roll = 0.006 * beat; w.set.head = 0.04; w.set.antenna_abduct_left = 0.10; w.set.antenna_abduct_right = 0.07;
            for (const k of ["abdomen", "abdomen_2", "abdomen_3", "abdomen_4"]) w.set[k] = 0.045 + 0.006 * beat; return w;
        }
        w.body.x -= 0.05; w.body.pitch = 0.07; w.body.z += 0.01; const x = c - SWEEP_AT;
        if (x < 0) { const beat = rubbing(FRONT, 0, [0.87, 0, -0.49], 5.2); w.set.head = -0.06 + 0.012 * beat; w.set.head_twist = 0.02 * beat; w.set.antenna_abduct_left = w.set.antenna_abduct_right = 0.04; w.body.roll = 0.005 * beat; return w; }
        // over the head, three passes, each begun and ended below the mouth: away and up, over the eyes from the top down; the head bows into each pass, a little to one side and then to the other
        const turn = x / SWEEP_S + 0.80, k = Math.floor(turn), f = turn - k, into = smooth(x / 0.15) * smooth((GROOM_S - c) / 0.15), side = (k & 1 ? -1 : 1) * Math.sin(Math.PI * f);
        for (const s of [0, 1]) w.legs[3 * s] = { air: true, angles: passAt(s, f).map((v, j) => lerp(FRONT[s].angles[j], v, into)) };
        w.set.head = -0.06 - 0.05 * into * Math.sin(Math.PI * f); w.set.head_twist = 0.05 * into * side; w.set.head_abduct = 0.03 * into * side; w.set.antenna_abduct_left = w.set.antenna_abduct_right = 0.04 - 0.14 * into * bump((f - 0.2) / 0.6); return w;
    }
    const LIFT = [0.30, 0.26, 0.24], WALK = STAND.map((p, i) => (i % 3 === 0 ? [p[0] - 0.06, p[1] - 0.05 * sideOf(i), 0] : i % 3 === 1 ? [p[0] - 0.12, p[1] - 0.10 * sideOf(i), 0] : [p[0] + 0.24, p[1] - 0.02 * sideOf(i), 0]));
    function sing(t) {
        // one wing out and level, shaken so fast that it is a blur; the bursts come and go as in a song
        const w = stand(), loud = 0.35 + 0.65 * smooth(1.4 * Math.sin(TAU * 1.15 * t) + 0.9), k0 = SING_BEATS; w.beats = [];
        for (let k = 0; k < k0; k++) { const s = Math.cos(TAU * k / (2 * k0 - 2)); w.beats.push([[0.23 + 0.13 * loud * s, -0.05, 0.10 + 0.22 * loud * s], FOLDED]); }
        w.wings = w.beats[0]; w.body.roll = -0.035; w.body.y -= 0.03; w.body.yaw = 0.05 * Math.sin(TAU * 0.23 * t); w.set.head_abduct = -0.08 + 0.05 * Math.sin(TAU * 0.31 * t); w.set.head_twist = -0.10; w.set.haltere_left = 0.15 * Math.sin(TAU * 7 * t);
        for (const n of ["abdomen", "abdomen_2", "abdomen_3", "abdomen_4", "abdomen_5", "abdomen_6"]) w.set[n] = -0.05 + 0.006 * Math.sin(TAU * 1.15 * t); return w;
    }
    const SING_BEATS = 7, TUCK = legs.map((L, i) => L.joints.map((j, k) => SPRING[j] + (i % 3 === 2 && k === 1 ? 0.10 : 0)));
    /** The legs of a flying fly: the authors' own tucked places, hanging a little loose, the hind pair turned out just enough to clear the abdomen. */
    const tucked = (i, t) => TUCK[i].map((a, k) => a + (k === 4 || k === 5 ? 0.05 * Math.sin(TAU * 0.9 * t + i * 1.3) : 0));
    function fly(t, o, w = stand()) {
        const turnAt = (k) => (pick(o.seed, 900 + k) - 0.5) * 0.7, n = Math.floor(t / 1.3), into = smooth((t - n * 1.3 - 0.9) / 0.14), yaw = lerp(n ? turnAt(n) : 0, turnAt(n + 1), into), lean = bump((t - n * 1.3 - 0.86) / 0.26) * Math.sign(turnAt(n + 1) - (n ? turnAt(n) : 0));   // a flying fly holds its course and then turns all at once, banking into it
        w.body.z = HEIGHT + 1.08 + 0.05 * Math.sin(TAU * 0.9 * t) + 0.02 * Math.sin(TAU * 2.3 * t); w.body.x = 0.05 * Math.sin(TAU * 0.37 * t); w.body.y = 0.06 * Math.sin(TAU * 0.53 * t); w.body.pitch = 0.70 + 0.03 * Math.sin(TAU * 0.9 * t + 1); w.body.yaw = yaw; w.body.roll = -0.30 * lean;
        const phase = (t * WING_HZ) % 1; w.beats = Array.from({ length: BEATS }, (_, k) => { const s = strokeAt((k + phase) / BEATS), l = [s[0] + 0.08 * lean, s[1], s[2]], r = [s[0] - 0.08 * lean, s[1], s[2]]; return [l, r]; }); w.wings = w.beats[0]; w.legs = legs.map((_, i) => ({ angles: tucked(i, t) }));
        w.set.head = -0.34; w.set.head_abduct = 0.12 * lean; w.set.head_twist = 0.22 * lean; w.set.antenna_abduct_left = w.set.antenna_abduct_right = 0.16; w.set.haltere_left = 0.18 * Math.sin(TAU * 11 * t); w.set.haltere_right = 0.18 * Math.sin(TAU * 11 * t + 0.4);
        for (const n2 of ["abdomen", "abdomen_2", "abdomen_3", "abdomen_4"]) w.set[n2] = -0.02 + 0.012 * Math.sin(TAU * 0.9 * t + 2); return w;
    }
    function takeoff(t, o) {
        // the order is today's fly's (TAKEOFF): the wings go up, the legs push, the first stroke comes down, and it is away
        const T = TAKEOFF, up = smooth(t / T.wingsRaised), push = smooth((t - T.wingsRaised) / (T.legsExtended - T.wingsRaised)), stroke = smooth((t - T.legsExtended) / (T.firstDownstroke - T.legsExtended)), away = smooth((t - T.legsExtended) / (T.airborne - T.legsExtended));
        const w = stand(), f = fly(t, o); w.body.z = HEIGHT + 0.42 * push * (1 - away) + (f.body.z - HEIGHT) * away; w.body.x = 0.10 * push * (1 - away) + f.body.x * away; w.body.y = f.body.y * away; w.body.pitch = 0.16 * push * (1 - away) + f.body.pitch * away; w.body.yaw = f.body.yaw * away; w.body.roll = f.body.roll * away;
        for (const k in f.set) w.set[k] = lerp(w.set[k] || 0, f.set[k], away);
        const from = mixWing(FOLDED, RAISED, up); w.beats = f.beats.map(([l, r]) => [mixWing(from, l, stroke), mixWing(from, r, stroke)]); w.wings = w.beats[0];
        w.leave = smooth((t - 0.21) / 0.26); return w;   // how far the legs are from standing to tucked
    }
    function caught(t, o) {
        // on its back, wings under it, legs drawn in and working at the air
        void o; const w = stand(); w.body = { x: 0, y: 0, z: LYING.z, yaw: 0.25, pitch: LYING.pitch, roll: LYING.roll }; w.legs = legs.map((L, i) => ({ angles: L.joints.map((j, k) => { const s = SPRING[j], own = i * 1.9, kick = Math.sin(TAU * 1.3 * t + own) + 0.5 * Math.sin(TAU * 3.1 * t + 2 * own); return s + (k === 2 ? 0.14 * kick : k === 4 ? 0.22 * kick : k === 5 ? 0.25 * Math.sin(TAU * 1.3 * t + own + 1.2) : k > 5 ? 0.10 : 0); }) }));
        w.set.head = 0.10 + 0.04 * Math.sin(TAU * 0.7 * t); w.set.head_twist = 0.10 * Math.sin(TAU * 0.45 * t); for (const n of ["abdomen", "abdomen_2", "abdomen_3", "abdomen_4", "abdomen_5", "abdomen_6", "abdomen_7"]) w.set[n] = 0.05 + 0.03 * Math.sin(TAU * 0.6 * t); return w;
    }
    const LYING = { roll: 2.72, pitch: -0.1, z: 0.474 };                            // the thorax and both wings touch the ground at this turn
    const NINE = { rest, walk, freeze, feed, groom, sing, flight: fly, takeoff, caught };

    /** A leg that goes by its angles does not know where the ground is: if a foot would be under it, the whole fly is that much higher. */
    const clear = { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) };
    function aboveGround(p) { placeBodies(rig, p.q, p.root, clear); let low = 0; legs.forEach((L, i) => { if (!p.feet[i]) low = Math.min(low, pointOn(clear, L.foot.body, L.foot.point)[2]); }); if (low < 0) p.root = { p: [p.root.p[0], p.root.p[1], p.root.p[2] - low], q: p.root.q }; return p; }

    function poseOf(state, t, { gait = 1, seed = 0 } = {}) {
        const f = NINE[state]; if (!f) throw new Error(`flyRealPose.poseOf: ${JSON.stringify(state)} is not one of ${STATES.join(", ")}`);
        const w = f(t, { gait, seed }); if (w.leave === undefined || w.leave === 0) return settle(w);
        // a leg on its way from the ground to its tucked place: both are worked out, and the angles go from one to the other
        const p = settle(w); legs.forEach((L, i) => { const a = tucked(i, t); L.joints.forEach((j, k) => { p.q[j] = lerp(p.q[j], a[k], w.leave); }); p.feet[i] = null; }); clampAngles(rig, p.q); return aboveGround(p);
    }

    function mix(a, b, u) {
        const s = smooth(u); if (s <= 0) return a; if (s >= 1) return b;
        const q = new Float64Array(rig.joints.length); for (let i = 0; i < q.length; i++) q[i] = lerp(a.q[i], b.q[i], s);
        let d = 0; for (let k = 0; k < 4; k++) d += a.root.q[k] * b.root.q[k]; const g = d < 0 ? -1 : 1, r = [0, 1, 2, 3].map((k) => lerp(a.root.q[k], g * b.root.q[k], s)), l = Math.hypot(...r), root = { p: [0, 1, 2].map((k) => lerp(a.root.p[k], b.root.p[k], s)), q: r.map((x) => x / l) };
        const feet = legs.map((L, i) => {
            const A = a.feet[i], B = b.feet[i]; if (!A || !B) return null; if (Math.max(A[2], B[2]) >= 0.05) return AIR;
            const far = Math.hypot(A[0] - B[0], A[1] - B[1]), at = [0, 1, 2].map((k) => lerp(A[k], B[k], s)); if (far > 0.02) at[2] += Math.min(0.20, 0.7 * far) * bump(u);
            solveLeg(rig, L, q, at, { root, steps: 7, last: 7, keep: 0 }); return at;
        });
        // a leg that is in the air at either end goes by its angles, which cannot snap; it is only kept a little above the ground
        if (feet.includes(AIR)) { placeBodies(rig, q, root, clear); legs.forEach((L, i) => { if (feet[i] !== AIR) return; const at = pointOn(clear, L.foot.body, L.foot.point), low = 0.03 * bump(u); if (at[2] < low) { at[2] = low; solveLeg(rig, L, q, at, { root, steps: 7, last: 7, keep: 0 }); } feet[i] = at; }); }
        const n = Math.max(a.beats.length, b.beats.length), beats = Array.from({ length: n }, (_, k) => { const x = a.beats[a.beats.length === 1 ? 0 : k % a.beats.length], y = b.beats[b.beats.length === 1 ? 0 : k % b.beats.length]; return x.map((v, j) => lerp(v, y[j], s)); });
        const p = { q, root, feet, beats, slide: b.slide }; return feet.includes(null) ? aboveGround(p) : p;
    }

    function stillUntil(state, t, { seed = 0 } = {}) {
        if (state === "freeze") return Infinity; if (state !== "rest") return t;
        for (let k = Math.floor(t / SLOT), n = 0; n < 40; n++, k++) { const l = lifeOf(seed, k), from = k * SLOT + l.at; if (!l.do) continue; if (t < from) return from; if (t < from + l.s) return t; }
        return t + 1;
    }

    const places = { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) }, one = { p: new Float64Array(3), q: new Float64Array(4) }, BALLS = [["head", 0.40, [0.15, 0, -0.03]], ["thorax", 0.47, [0.18, 0, 0]], ["thorax", 0.47, [-0.20, 0, 0]], ["abdomen_2", 0.40, [0, 0, 0]], ["abdomen_4", 0.42, [0, 0, 0]], ["abdomen_6", 0.36, [0, 0, 0]]].map(([b, r, at]) => ({ body: rig.index[b], r, at }));
    /** What the picture needs of a pose. The arrays are new ones unless `out` is handed back in. */
    function partsOf(pose, out = {}) {
        placeBodies(rig, pose.q, pose.root, places); const rows = boneRows(places, out.rows), n = pose.beats.length, wingRows = out.wingRows && out.wingRows.length === n * 24 ? out.wingRows : new Float32Array(n * 24);
        const pq = pose.root.q; W.forEach((b, s) => { const B = rig.bodies[b], at = pointOn(places, B.parent, B.pos), base = qmul(pq, B.quat); one.p.set(at); for (let k = 0; k < n; k++) { let turn = base; for (let j = 0; j < 3; j++) turn = qmul(turn, axisTurn(rig.joints[WING[s][j]].axis, pose.beats[k][s * 3 + j])); one.q.set(turn); wingRows.set(boneRows(one), (k * 2 + s) * 12); } });
        // how open the fan of a beating wing is: a wing that is only about to beat still has solid veins, and one in full beat (`fan` 1) is a haze without any
        let open = 0; for (let k = 1; k < n; k++) for (let j = 0; j < 6; j++) open = Math.max(open, Math.abs(pose.beats[k][j] - pose.beats[0][j]));
        // a smaller fly: everything shrinks toward the ground's zero, so a foot on the ground stays on it, and the ground goes by as much more slowly
        const k = rig.size; if (k !== 1) for (const a of [rows, wingRows]) for (let i = 0; i < a.length; i++) a[i] *= k;
        const balls = BALLS.map((b) => [...pointOn(places, b.body, b.at), b.r].map((x) => x * k)), lift = k * Math.max(0, pose.root.p[2] - HEIGHT), middle = [pose.root.p[0] - 0.35, pose.root.p[1], Math.max(0.6, pose.root.p[2] - 0.5)].map((x) => x * k);
        return { rows, wingRows, beats: n, open: Math.min(1, open / 0.04), fan: clamp01((open - 0.7) / 0.7), balls, middle, lift, slide: pose.slide * k, places };
    }
    return { poseOf, mix, stillUntil, partsOf, stand: { height: HEIGHT, feet: STAND, legs }, head: HEAD };
}

/** The page's own: remembers what was on the screen when the state changed, and goes on from there. */
export function createMover(poser) {
    let now = null, key = "", from = null, since = 0, long = 0, gone = 0, was = 0, last = null;
    return {
        /** `id` names this stretch of a state (the state, when it began and its gait); `t` is seconds since it began, `clock` seconds of the page. `step` is how long ago the last picture was: a change that began since then
         *  has already gone on for that long, so the first picture of it moves, and a machine that needs half a second a picture does not spend one of them on standing still. */
        update(state, t, clock, { gait = 1, seed = 0, id = state, step = 0 } = {}) {
            const p = poser.poseOf(state, t, { gait, seed }); if (id !== key) { long = now ? blendTime(last, state) : 0; from = now; since = clock - Math.max(0, Math.min(t, step)); key = id; was = p.slide; }
            const u = from && long > 0 ? (clock - since) / long : 1; gone += (p.slide - was) * (u >= 1 ? 1 : smooth(u)); was = p.slide;   // the ground gathers speed as the feet do
            now = { ...(u >= 1 ? p : poser.mix(from, p, u)), slide: gone }; if (u >= 1) from = null; last = state; return now;
        },
        get blending() { return from !== null; }, get pose() { return now; }, reset() { now = null; key = ""; from = null; gone = 0; },
    };
}
