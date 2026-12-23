// WebGLEngine/render/flyBody.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// A FLY'S BODY AND ITS POSE, drawn by rules written here (registered before this was written: docs/fly-avatar.md, Round Q).
//
//   JOINTS             the names of a pose's numbers, in order (43); a POSE is a flat record { [name]: number }
//   STATES             nine: rest, groom, walk, feed, freeze, sing, takeoff, flight, caught
//   poseAt(state, t, { gait })   the pose of a state at t seconds, a pure function (walk's gait is its speed, 1 = 2 steps a second)
//   blend(a, b, u)     the smoothstep mix of two poses, u in 0..1
//   mirrorPose(p)      the pose seen in a mirror (left and right swapped, the yaws and the roll negated)
//   primitivesOf(p)    what the painter draws: ellipsoids, capsules and flat ellipses ("plates") in the world frame, each tagged with its part
//   isSwing(leg, t, gait), LEGS, tripodOf(leg), TAKEOFF, PARTS
//
// FRAME: +x forward (the head), +y LEFT, +z up, the body's thorax at the origin; the units are millimetres, roughly.
// *** THE PROPORTIONS ARE FROM MY MEMORY OF A FRUIT FLY'S GROSS ANATOMY, NOT MEASURED FROM A SPECIMEN OR FROM ANY MODEL FILE, and this makes no claim to be
// anatomically exact. *** The poses are rules: a tripod gait (left front, right middle, left hind together; the other three half a cycle later), a takeoff
// ORDERED BY A RULE WRITTEN HERE (wings raised, then the legs extend, then the first downstroke; not a measurement of a fly), a song that is one wing held
// out and vibrated, and a wing beat that is DRAWN as three ghosts of the stroke because a painter at ten or twenty frames a second cannot show a beat of a
// couple of hundred a second. Pure: no I/O, no clock, no random source, no DOM. Runs in node and in a page.
"use strict";

export const SIDES = Object.freeze(["L", "R"]);
export const LEGS = Object.freeze(["L1", "L2", "L3", "R1", "R2", "R3"]);
export const STATES = Object.freeze(["rest", "groom", "walk", "feed", "freeze", "sing", "takeoff", "flight", "caught"]);
export const TAKEOFF = Object.freeze({ wingsRaised: 0.10, legsExtended: 0.20, firstDownstroke: 0.28, airborne: 0.70 });   // seconds, a rule written here
export const PARTS = Object.freeze({ tagmata: 3, eyes: 2, ocelli: 3, wings: 2, halteres: 2, legs: 6, legSegments: 3 });

const LEG_NAMES = LEGS;
const LEG_JOINTS = ["Swing", "Ef", "Et", "Es"];
export const JOINTS = Object.freeze([
    "headYaw", "headPitch", "proboscis",
    "abdPitch", "abdCurl",
    "bodyX", "bodyY", "bodyZ", "bodyYaw", "bodyPitch", "bodyRoll",
    "wingLSweep", "wingLElev", "wingLPitch", "wingRSweep", "wingRElev", "wingRPitch", "wingStroke",
    "haltPhase",
    ...LEG_NAMES.flatMap((l) => LEG_JOINTS.map((j) => `leg${l}${j}`)),
]);
const ANGLE_FREE = new Set(["proboscis", "bodyX", "bodyY", "bodyZ"]);
/** The joints whose number is in radians (an angle, a stroke or a phase); the rest are a position or an extension of 0 to 1. */
export const isAngle = (name) => !ANGLE_FREE.has(name);

// the leg's rest: outward azimuth from +x, the attachment point on the thorax (for the LEFT side; the right mirrors y), the three segment lengths and the three rest elevations
const LEG_DEF = Object.freeze({
    1: Object.freeze({ az: 0.90, att: [0.34, 0.20, -0.32], len: [0.62, 0.66, 0.64], rest: [0.75, -1.00, -1.40] }),
    2: Object.freeze({ az: 1.65, att: [0.00, 0.28, -0.34], len: [0.64, 0.78, 0.52], rest: [0.70, -1.05, -1.45] }),
    3: Object.freeze({ az: 2.30, att: [-0.30, 0.26, -0.32], len: [0.78, 0.88, 0.58], rest: [0.62, -0.95, -1.42] }),
});
const LEG_R = Object.freeze([0.075, 0.055, 0.034]);

/** The rest pose: every number at its rest value (a plain object; a new one each call). */
export function restPose() {
    const p = {}; for (const j of JOINTS) p[j] = 0;
    p.wingLSweep = 0.12; p.wingRSweep = 0.12; p.wingLElev = 0.08; p.wingRElev = 0.08;
    for (const l of LEG_NAMES) { const d = LEG_DEF[l[1]]; p[`leg${l}Ef`] = d.rest[0]; p[`leg${l}Et`] = d.rest[1]; p[`leg${l}Es`] = d.rest[2]; }
    return p;
}
const REST = Object.freeze(restPose());
const sideOf = (l) => (l[0] === "L" ? 1 : -1);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const TAU = Math.PI * 2;
const frac = (x) => x - Math.floor(x);

// ---- the gait ----
const STEP_PERIOD = 0.5, SWING_SHARE = 0.35;
export const tripodOf = (leg) => (leg === "L1" || leg === "R2" || leg === "L3" ? 0 : 1);
/** The leg's phase in a step, 0..1: the first SWING_SHARE of it is the swing, the rest the stance. */
export const stepPhase = (leg, t, gait = 1) => frac(t * gait / STEP_PERIOD + tripodOf(leg) * 0.5);
export const isSwing = (leg, t, gait = 1) => stepPhase(leg, t, gait) < SWING_SHARE;

function walkLegs(p, t, gait, amp) {
    for (const l of LEG_NAMES) {
        const ph = stepPhase(l, t, gait);
        // swing: the foot lifts and goes forward (+1 from -1); stance: it goes back (+1 to -1) in contact
        const sw = ph < SWING_SHARE, s = sw ? -1 + 2 * smooth(ph / SWING_SHARE) : 1 - 2 * ((ph - SWING_SHARE) / (1 - SWING_SHARE));
        const lift = sw ? Math.sin(Math.PI * (ph / SWING_SHARE)) : 0;
        p[`leg${l}Swing`] = amp * s; p[`leg${l}Ef`] += 0.30 * lift; p[`leg${l}Et`] += 0.45 * lift;
    }
}

// ---- the nine states ----
function groomPose(t) {
    const p = restPose(), w = Math.sin(TAU * 2.5 * t);
    p.headPitch = -0.12 + 0.05 * w;
    for (const l of ["L1", "R1"]) {
        p[`leg${l}Swing`] = 0.55 + 0.12 * w; p[`leg${l}Ef`] = 1.15 + 0.12 * w; p[`leg${l}Et`] = -0.15 - 0.2 * w; p[`leg${l}Es`] = -0.55;
    }
    p.abdPitch = 0.04 * Math.sin(TAU * 0.5 * t);
    return p;
}
function restPoseAt(t) { const p = restPose(); p.abdPitch = 0.035 * Math.sin(TAU * t / 2.2); p.bodyZ = 0.012 * Math.sin(TAU * t / 2.2); return p; }
function walkPose(t, gait) {
    const p = restPose(); walkLegs(p, t, gait, 0.42);
    p.bodyZ = 0.02 * Math.sin(TAU * t * gait / STEP_PERIOD * 2); p.bodyRoll = 0.025 * Math.sin(TAU * t * gait / STEP_PERIOD);
    p.headYaw = 0.05 * Math.sin(TAU * t * gait / STEP_PERIOD); p.abdPitch = 0.02;
    return p;
}
function feedPose(t) {
    const p = restPose(), w = 0.5 + 0.5 * Math.sin(TAU * 1.4 * t);
    p.headPitch = -0.38 - 0.08 * w; p.proboscis = 0.55 + 0.45 * w; p.bodyPitch = -0.06;
    p.legL1Swing = 0.18; p.legR1Swing = 0.18; p.legL1Ef = 0.55; p.legR1Ef = 0.55;
    return p;
}
function freezePose(t) {
    const p = restPose();
    for (const l of LEG_NAMES) { p[`leg${l}Ef`] -= 0.30; p[`leg${l}Et`] += 0.25; }
    p.bodyZ = -0.16; p.headPitch = 0.10; p.wingLSweep = 0.05; p.wingRSweep = 0.05; p.wingLElev = 0.02; p.wingRElev = 0.02;
    p.bodyRoll = 0.006 * Math.sin(TAU * 9 * t);
    return p;
}
function singPose(t) {
    const p = restPose(), v = Math.sin(TAU * 5 * t);
    p.wingLSweep = 1.45 + 0.10 * v; p.wingLElev = 0.10 + 0.04 * v; p.wingLPitch = 0.25;
    p.abdPitch = 0.12; p.headYaw = -0.15; p.bodyYaw = 0.0; p.bodyZ = -0.02;
    for (const l of ["L1", "R1"]) { p[`leg${l}Swing`] = 0.1; }
    return p;
}
const FLIGHT_STROKE = 0.62;
function flightPose(t, lift = 0.9) {
    const p = restPose();
    p.wingLSweep = 1.30; p.wingRSweep = 1.30; p.wingLElev = 0.32; p.wingRElev = 0.32; p.wingLPitch = 0.35; p.wingRPitch = 0.35; p.wingStroke = FLIGHT_STROKE;
    p.bodyPitch = 0.45; p.bodyZ = lift + 0.05 * Math.sin(TAU * 1.1 * t); p.abdPitch = -0.25; p.haltPhase = TAU * 3 * t;
    for (const l of LEG_NAMES) { p[`leg${l}Ef`] = 0.35; p[`leg${l}Et`] = -0.25; p[`leg${l}Es`] = -0.55; p[`leg${l}Swing`] = 0.25 * (l[1] === "3" ? -1 : 1) * 0.5; }
    return p;
}
function takeoffPose(t) {
    // the rule: wings raised by TAKEOFF.wingsRaised, the legs extended by TAKEOFF.legsExtended, the first downstroke at TAKEOFF.firstDownstroke, airborne by TAKEOFF.airborne
    const p = restPose(), T = TAKEOFF;
    const wr = smooth(t / T.wingsRaised), le = smooth((t - T.wingsRaised) / (T.legsExtended - T.wingsRaised)), ds = smooth((t - T.legsExtended) / (T.firstDownstroke - T.legsExtended));
    const air = smooth((t - T.legsExtended) / (T.airborne - T.legsExtended));
    const f = flightPose(t, 0.9);
    const wingElev = 0.08 + (1.05 - 0.08) * wr * (1 - ds) + 0.32 * ds, wingSweep = 0.12 + (0.9 - 0.12) * wr + (1.30 - 0.9) * ds;
    p.wingLSweep = p.wingRSweep = wingSweep; p.wingLElev = p.wingRElev = wingElev; p.wingLPitch = p.wingRPitch = 0.35 * ds;
    p.wingStroke = FLIGHT_STROKE * ds;
    for (const l of LEG_NAMES) { p[`leg${l}Ef`] = REST[`leg${l}Ef`] + (l[1] === "2" ? 0.55 : 0.2) * le + (f[`leg${l}Ef`] - REST[`leg${l}Ef`] - (l[1] === "2" ? 0.55 : 0.2)) * air; p[`leg${l}Et`] = REST[`leg${l}Et`] + 0.9 * le + (f[`leg${l}Et`] - REST[`leg${l}Et`] - 0.9) * air; p[`leg${l}Es`] = REST[`leg${l}Es`] + 0.6 * le + (f[`leg${l}Es`] - REST[`leg${l}Es`] - 0.6) * air; }
    p.bodyPitch = 0.45 * air - 0.1 * le * (1 - air); p.bodyZ = 0.9 * air + 0.05 * le; p.abdPitch = -0.25 * air; p.haltPhase = TAU * 3 * t * ds;
    return p;
}
function caughtPose(t) {
    const p = restPose();
    for (const l of LEG_NAMES) { p[`leg${l}Ef`] = 1.05; p[`leg${l}Et`] = 0.35; p[`leg${l}Es`] = 0.05; p[`leg${l}Swing`] = -0.2 + 0.08 * Math.sin(TAU * 1.3 * t + (l.charCodeAt(1) * 1.7)); }
    p.bodyRoll = 1.0; p.bodyZ = -0.55; p.wingLSweep = 0.9; p.wingLElev = 0.5; p.wingRSweep = 0.05; p.wingRElev = 0.0; p.headPitch = 0.2; p.abdCurl = 0.35;
    return p;
}

/** The pose of `state` at `t` seconds. Pure. `gait` (walk only) scales the speed: 1 is two steps a second. */
export function poseAt(state, t, { gait = 1 } = {}) {
    switch (state) {
        case "rest": return restPoseAt(t);
        case "groom": return groomPose(t);
        case "walk": return walkPose(t, gait);
        case "feed": return feedPose(t);
        case "freeze": return freezePose(t);
        case "sing": return singPose(t);
        case "takeoff": return takeoffPose(t);
        case "flight": return flightPose(t);
        case "caught": return caughtPose(t);
        default: throw new Error(`flyBody.poseAt: ${JSON.stringify(state)} is not one of ${STATES.join(", ")}`);
    }
}

const wrapPi = (x) => x - TAU * Math.round(x / TAU);
/** The smoothstep mix of two poses: u 0 is `a`, 1 is `b`. A phase (the halteres') takes the shortest arc, because two phases are places on a circle. */
export function blend(a, b, u) {
    const k = smooth(u), out = {};
    for (const j of JOINTS) out[j] = a[j] + (j === "haltPhase" ? wrapPi(b[j] - a[j]) : b[j] - a[j]) * k;
    return out;
}

const NEGATED = new Set(["headYaw", "bodyY", "bodyYaw", "bodyRoll", "abdCurl"]);
/** The pose seen in a mirror: left and right swapped, the yaws, the sideways position, the roll and the curl negated. */
export function mirrorPose(p) {
    const q = {};
    for (const j of JOINTS) {
        let src = j;
        if (j.startsWith("wingL")) src = "wingR" + j.slice(5); else if (j.startsWith("wingR")) src = "wingL" + j.slice(5);
        else if (j.startsWith("legL")) src = "legR" + j.slice(4); else if (j.startsWith("legR")) src = "legL" + j.slice(4);
        q[j] = (NEGATED.has(j) ? -1 : 1) * p[src];
    }
    return q;
}

// ---- small vector helpers ----
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const rotZ = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };   // positive: z toward x
const rotX = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
/** The body's pitch (nose up positive), roll and yaw, in the order roll, pitch, yaw. */
const rotBody = (v, p) => rotZ(rotY(rotX(v, p.bodyRoll), -p.bodyPitch), p.bodyYaw);

// ---- the colours ----
const TAN = [0.70, 0.52, 0.26], DARK = [0.22, 0.13, 0.07], THORAX = [0.58, 0.40, 0.18], EYE = [0.78, 0.10, 0.10], LEG = [0.55, 0.42, 0.24], TARSUS = [0.30, 0.22, 0.12], WING = [0.88, 0.91, 0.95], PALE = [0.95, 0.90, 0.70];

/** What the painter draws for a pose: an array of { kind: "ell" | "cap" | "plate", part, ... } in the world frame. */
export function primitivesOf(p) {
    const out = [], B = (v) => rotBody(v, p), place = (v) => add(B(v), [p.bodyX, p.bodyY, p.bodyZ]);
    const ell = (part, c, axes, color, shine = 0) => out.push({ kind: "ell", part, c: place(c), a: axes.map((v) => B(v)), color, shine });
    const cap = (part, p0, p1, r, color) => out.push({ kind: "cap", part, p0: place(p0), p1: place(p1), r, color });

    // thorax
    ell("thorax", [0, 0, 0], [[0.58, 0, 0], [0, 0.44, 0], [0, 0, 0.46]], THORAX);
    // head: its own frame turned about the neck
    const neck = [0.50, 0, -0.02], H = (v) => add(neck, rotZ(rotY(v, -p.headPitch), p.headYaw));
    const head = (v) => H(v), hax = (v) => rotZ(rotY(v, -p.headPitch), p.headYaw);
    ell("head", head([0.27, 0, -0.02]), [hax([0.26, 0, 0]), hax([0, 0.38, 0]), hax([0, 0, 0.30])], TAN);
    for (const s of SIDES) {
        const sd = s === "L" ? 1 : -1;
        out.push({ kind: "ell", part: `eye:${s}`, c: place(head([0.32, sd * 0.29, 0.06])), a: [B(hax([0.19, 0, 0])), B(hax([0, 0.20, 0])), B(hax([0, 0, 0.24]))], color: EYE, shine: 1 });
    }
    for (const [i, o] of [[0, [0.38, 0, 0.30]], [1, [0.32, 0.07, 0.29]], [2, [0.32, -0.07, 0.29]]]) {
        out.push({ kind: "ell", part: `ocellus:${i}`, c: place(head(o)), a: [[0.04, 0, 0], [0, 0.04, 0], [0, 0, 0.04]].map((v) => B(hax(v))), color: PALE, shine: 1 });
    }
    if (p.proboscis > 0.02) {
        const p0 = head([0.50, 0, -0.18]), dir = hax(norm([0.5, 0, -0.85]));
        cap("proboscis", p0, add(p0, mul(dir, 0.55 * p.proboscis)), 0.06, [0.80, 0.60, 0.50]);
    }
    // abdomen: four segments along an arc from the pivot
    const ap = [-0.50, 0, -0.04], adir = norm([-Math.cos(p.abdPitch) * Math.cos(p.abdCurl), -Math.cos(p.abdPitch) * Math.sin(p.abdCurl), Math.sin(p.abdPitch)]);
    const alat = norm(rotZ([0, 1, 0], p.abdCurl)), aup = norm(cross(adir, alat));
    const SEG = [[0.30, 0.32, 0.40, 0.36], [0.78, 0.28, 0.39, 0.34], [1.24, 0.26, 0.36, 0.31], [1.64, 0.22, 0.30, 0.26]];
    SEG.forEach(([dist, rl, rw, rh], i) => ell(`abdomen:${i}`, add(ap, mul(adir, dist)), [mul(adir, rl), mul(alat, rw), mul(aup, rh)], i % 2 === 0 ? TAN : DARK));
    // wings: a plate (or three ghosts of the stroke) on each side
    for (const s of SIDES) {
        const sd = s === "L" ? 1 : -1, pivot = [0.12, sd * 0.30, 0.34];
        const sweep = p[`wing${s}Sweep`], elev = p[`wing${s}Elev`], pitch = p[`wing${s}Pitch`];
        const ghosts = p.wingStroke > 0.01 ? [[-p.wingStroke, 0.16], [0, 0.26], [p.wingStroke, 0.16]] : [[0, 0.42]];
        for (const [de, alpha] of ghosts) {
            const th = elev + de, dir = norm([-Math.cos(sweep) * Math.cos(th), sd * Math.sin(sweep) * Math.cos(th), Math.sin(th)]);
            let b = mul(norm(cross([0, 0, 1], dir)), sd);
            if (Math.hypot(b[0], b[1], b[2]) < 1e-9) b = [0, sd, 0];
            const sp = sd * pitch, b2 = add(mul(b, Math.cos(sp)), mul(cross(dir, b), Math.sin(sp)));   // sd * pitch: the same number on both sides is a mirror image
            out.push({ kind: "plate", part: `wing:${s}`, c: place(add(pivot, mul(dir, 1.15))), u: B(mul(dir, 1.15)), v: B(mul(b2, 0.42)), n: B(norm(cross(dir, b2))), color: WING, alpha });
        }
    }
    // halteres: a stalk and a knob, swinging
    for (const s of SIDES) {
        const sd = s === "L" ? 1 : -1, base = [-0.20, sd * 0.26, 0.18], ph = p.haltPhase, d = norm([-0.25, sd * 0.75 * Math.cos(ph), -0.3 + 0.5 * Math.sin(ph)]);
        const tip = add(base, mul(d, 0.30));
        cap(`haltere:${s}`, base, tip, 0.03, PALE);
        out.push({ kind: "ell", part: `haltere:${s}:knob`, c: place(tip), a: [[0.06, 0, 0], [0, 0.06, 0], [0, 0, 0.06]].map((v) => B(v)), color: PALE, shine: 0 });
    }
    // legs: three capsules each, from the attachment, by the joints
    for (const l of LEG_NAMES) {
        const d = LEG_DEF[l[1]], sd = sideOf(l), psi = d.az - p[`leg${l}Swing`];
        let at = [d.att[0], sd * d.att[1], d.att[2]];
        const es = [p[`leg${l}Ef`], p[`leg${l}Et`], p[`leg${l}Es`]], names = ["femur", "tibia", "tarsus"];
        for (let i = 0; i < 3; i++) {
            const e = es[i], dir = [Math.cos(e) * Math.cos(psi), sd * Math.cos(e) * Math.sin(psi), Math.sin(e)], nx = add(at, mul(dir, d.len[i]));
            cap(`leg:${l}:${names[i]}`, at, nx, LEG_R[i], i === 2 ? TARSUS : LEG);
            at = nx;
        }
    }
    return out;
}

/** The colours the parts are drawn in (0 to 1 per channel), by name: what a reader of the picture can compare a pixel with. */
export const COLORS = Object.freeze({ thorax: THORAX, head: TAN, eye: EYE, wing: WING, leg: LEG, tarsus: TARSUS, tan: TAN, dark: DARK, pale: PALE });
export { REST as REST_POSE };
