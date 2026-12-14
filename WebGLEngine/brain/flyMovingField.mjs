// WebGLEngine/brain/flyMovingField.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMotionFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 19 (committed at 924ebbbf6, before this file existed).
//
// STAGE 1'S FIELD, IN MOTION. flyEngineView.buildField hands render/gpuDriven.mjs the field's records as a Float32Array: the scene is static for its life. This builds the SAME field (the same three fleets, meshes,
// pipeline and lamp, the same rows in the same order: the ground's tiles, then the bodies) with its records as a SOURCE whose GPU buffer this module owns ({ count, buffer, cpu }: on WebGPU the cull reads the buffer
// every frame), so setScene(scene) moves the bodies by writing one buffer. Only the CENTRES and RADII move: a scene with another number of rows, or a body of another kind in a row (a ball where a marker was), is
// refused, because the fleet of each row and its extras are uploaded once.
// And the flight of register 19 (motionFlight): pose P1 (17's), the eye advancing along its forward axis, the ball sweeping from fly azimuth 60 to 0 at elevation 10, 6 cm away, so it crosses the frontal field.
// And register 24's (2n): turnFlight, the eye fixed and its heading yawed, and needsCapture, which says when last frame's cube is still exact (a turn alone).
// Pure: no node import, so a page loads it (the engine's origin serves /brain/) and a gate loads it in node.
// NO DEVICE NUMBER WAS READ WHEN THIS FILE WAS WRITTEN.
"use strict";
import * as V from "./flyEngineView.mjs";
import { sphereMesh, litPipelineDesc, litBind } from "../render/litSphere.mjs";
import { LAYOUTS, makeGpuDrivenScene } from "../render/gpuDriven.mjs";

/** Register 19's flight: P1's heading (17's COST_SCENE), the ball 6 cm away of radius 1.5 at elevation 10 sweeping azimuth 60 -> 0, the eye advancing `advance` cm in all over `frames` frames. */
export const MOTION_FLIGHT = Object.freeze({ forward: Object.freeze([0.5, 0.2, -0.84]), rollDeg: 25, ball: Object.freeze({ azFrom: 60, azTo: 0, el: 10, dist: 6, r: 1.5 }), frames: 6, advance: 1.5 });

/**
 * The flight: `frames` views { k, eye, P, scene }. Frame 0's pose is P1 from the field's eye; frame k's eye is frame 0's moved advance * k / (frames - 1) cm along the forward axis (the heading kept); the ball is placed
 * relative to FRAME 0's pose (a fixed path in the world, not one that follows the eye), at azimuth azFrom + (azTo - azFrom) * k / (frames - 1). One frame: the start. Refuses frames below 1 and a negative advance.
 */
export function motionFlight({ frames = MOTION_FLIGHT.frames, advance = MOTION_FLIGHT.advance, ball = MOTION_FLIGHT.ball, forward = MOTION_FLIGHT.forward, rollDeg = MOTION_FLIGHT.rollDeg } = {}) {
    if (!Number.isInteger(frames) || frames < 1) throw new Error("motionFlight: frames " + frames + " -- a whole number, at least 1");
    if (!(Number.isFinite(advance) && advance >= 0)) throw new Error("motionFlight: advance " + advance + " -- a number, 0 or more (cm)");
    const P0 = V.makePose({ forward: [...forward], rollDeg });
    return Array.from({ length: frames }, (_, k) => {
        const t = frames > 1 ? k / (frames - 1) : 0;
        const eye = P0.eye.map((e, i) => e + P0.f[i] * advance * t), P = V.makePose({ eye, forward: [...forward], rollDeg });
        const az = ball.azFrom + (ball.azTo - ball.azFrom) * t;
        return Object.freeze({ k, t, eye: Object.freeze(eye), P, scene: V.makeScene({ balls: [V.bodyAt(P0, az, ball.el, ball.dist, ball.r)] }) });
    });
}

/** Register 24's turning flight: P1's pose (19's), the eye FIXED, the heading yawed about the world's up axis (+y, right-handed) by yawDeg * k / (frames - 1); the ball static in the world. */
export const TURN_FLIGHT = Object.freeze({ forward: MOTION_FLIGHT.forward, rollDeg: MOTION_FLIGHT.rollDeg, ball: Object.freeze({ az: 30, el: 10, dist: 6, r: 1.5 }), frames: 6, yawDeg: 90 });

/** v turned by deg about the world's +y axis (right-handed). Pure. */
export function yawAboutUp(v, deg) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; }

/**
 * 2n (register 24): `frames` views { k, t, eye, P, scene }, all from frame 0's eye (P1's), frame k's forward frame 0's yawed by yawDeg * k / (frames - 1) about the world's up axis with the roll kept; ONE scene for
 * all (the ball placed from frame 0's pose at ball.az, ball.el, ball.dist). Refuses frames below 1 and a yaw that is not a finite number.
 */
export function turnFlight({ frames = TURN_FLIGHT.frames, yawDeg = TURN_FLIGHT.yawDeg, ball = TURN_FLIGHT.ball, forward = TURN_FLIGHT.forward, rollDeg = TURN_FLIGHT.rollDeg } = {}) {
    if (!Number.isInteger(frames) || frames < 1) throw new Error("turnFlight: frames " + frames + " -- a whole number, at least 1");
    if (!Number.isFinite(yawDeg)) throw new Error("turnFlight: yawDeg " + yawDeg + " -- a finite number (degrees)");
    const P0 = V.makePose({ forward: [...forward], rollDeg }), eye = Object.freeze([...P0.eye]);
    const scene = V.makeScene({ balls: [V.bodyAt(P0, ball.az, ball.el, ball.dist, ball.r)] });
    return Array.from({ length: frames }, (_, k) => {
        const t = frames > 1 ? k / (frames - 1) : 0;
        return Object.freeze({ k, t, eye, P: V.makePose({ eye: [...eye], forward: yawAboutUp(forward, yawDeg * t), rollDeg }), scene });
    });
}

/** Whether two scenes are the same: the same ground and the same bodies, each the same kind, centre and radius (exactly). Pure. */
export function sameScene(a, b) {
    return !!a && !!b && a.ground === b.ground && a.balls.length === b.balls.length && a.balls.every((x, i) => { const y = b.balls[i]; return x.kind === y.kind && x.r === y.r && x.c.length === y.c.length && x.c.every((c, j) => c === y.c[j]); });
}

/** 2n (register 24): whether `view` needs the cube captured again after `prev`'s: false ONLY when the eye is the same point and the scene the same (a turn alone); no previous view, a moved eye or a moved body: true. Pure. */
export function needsCapture(prev, view) {
    if (!view || !view.eye || !view.scene) throw new Error("needsCapture: a view with an eye and a scene");
    if (!prev) return true;
    return !(prev.eye.length === view.eye.length && prev.eye.every((e, i) => e === view.eye[i]) && sameScene(prev.scene, view.scene));
}

/** Whether two scenes have the same rows: the same ground, the same number of bodies, each body the same kind. (The records of one can then be written over the other's.) Pure. */
export function sameRows(a, b) {
    return !!a && !!b && a.ground === b.ground && a.balls.length === b.balls.length && a.balls.every((x, i) => (x.kind === "marker") === (b.balls[i].kind === "marker"));
}

/**
 * 2m (register 23): `count` scenes of the field sharing ONE records buffer, so each face can have its own scene (its own cull uniforms and pipelines: a deferred frame of one scene would read another face's
 * uniforms) while setScene still writes the bodies once for all. Returns { scenes, count: rows, setScene(next), recordsNow(), destroy() }; refusals as buildMovingField's, and a count below 1.
 * 2x (register 35): `coarse: { subdiv, threshold }` gives every fleet TWO levels and the ladder one threshold (gpuDriven's metric r / distance; below it the coarse level draws): the ball and the marker at
 * FIELD.ballSubdiv ("fine") and coarse.subdiv ("coarse"), the ground tile its one mesh twice, so the ground draws the same at either level. Without it, one level, as before. Refused: a subdiv that is not a whole
 * number from 0 to FIELD.ballSubdiv - 1, a threshold that is not a positive finite number.
 */
export function buildMovingFields(device, scene, count, { coarse = null } = {}) {
    if (!Number.isInteger(count) || count < 1) throw new Error("flyMovingField.buildMovingFields: count " + count + " -- a whole number, at least 1");
    if (coarse !== null) {
        if (!Number.isInteger(coarse.subdiv) || coarse.subdiv < 0 || coarse.subdiv >= V.FIELD.ballSubdiv) throw new Error("flyMovingField.buildMovingFields: coarse subdiv " + coarse.subdiv + " -- a whole number from 0 to " + (V.FIELD.ballSubdiv - 1));
        if (!(Number.isFinite(coarse.threshold) && coarse.threshold > 0)) throw new Error("flyMovingField.buildMovingFields: coarse threshold " + coarse.threshold + " -- a positive number (r / distance)");
    }
    const first = V.sceneRecords(scene);
    if (!first.count) throw new Error("flyMovingField.buildMovingFields: a scene with no ground and no body has nothing to draw");
    let now = first.records.slice(), shape = scene;
    const buffer = device.buffer({ data: now, usage: ["storage"] });
    const source = { count: first.count, buffer, cpu: () => now };
    const mk = (name, lods) => ({ name, lods, layout: LAYOUTS.lit, pipeline: litPipelineDesc({ tints: [] }), bind: litBind(V.FIELD.lamp) });
    const sphere = (sub, c) => sphereMesh(sub, [c[0] / 255, c[1] / 255, c[2] / 255, 1]);
    const body = (c) => (coarse ? [{ name: "fine", mesh: sphere(V.FIELD.ballSubdiv, c) }, { name: "coarse", mesh: sphere(coarse.subdiv, c) }] : [{ name: "only", mesh: sphere(V.FIELD.ballSubdiv, c) }]);
    const tile = V.tileMesh(), ground = coarse ? [{ name: "fine", mesh: tile }, { name: "coarse", mesh: tile }] : [{ name: "only", mesh: tile }];
    const scenes = Array.from({ length: count }, () => makeGpuDrivenScene(device, { fleets: [mk("ground", ground), mk("ball", body(V.FIELD.ball)), mk("marker", body(V.FIELD.marker))], fleetOf: first.fleetOf, thresholds: coarse ? [coarse.threshold] : [], records: source, headings: first.extras }));
    return {
        scenes, count: first.count,
        setScene(next) {
            if (!sameRows(shape, next)) throw new Error("flyMovingField.setScene: the next scene's rows are not this field's (" + (next ? next.balls.length : "no") + " bodies against " + shape.balls.length + ", ground " + (next ? next.ground : "?") + " against " + shape.ground + ") -- only centres and radii move");
            now = V.sceneRecords(next).records; shape = next; buffer.write(now);
        },
        recordsNow: () => now,
        destroy() { for (const sc of scenes) { try { sc.destroy(); } catch (e) { /* the device is going away */ } } try { buffer.destroy(); } catch (e) { /* already gone */ } },
    };
}

/**
 * The field of `scene` on `device` (a gfx/device.js device), its records a source this returns { scene: the gpuDriven scene, count, setScene(next), recordsNow(), destroy() }.
 * setScene writes next's records (refused when its rows are not scene's: see sameRows). recordsNow() is the CPU copy the cull's twin reads (WebGL2) and a gate compares.
 */
export function buildMovingField(device, scene) {
    const first = V.sceneRecords(scene);
    if (!first.count) throw new Error("flyMovingField.buildMovingField: a scene with no ground and no body has nothing to draw");
    let now = first.records.slice(), shape = scene;
    const buffer = device.buffer({ data: now, usage: ["storage"] });
    const source = { count: first.count, buffer, cpu: () => now };
    const mk = (name, mesh) => ({ name, lods: [{ name: "only", mesh }], layout: LAYOUTS.lit, pipeline: litPipelineDesc({ tints: [] }), bind: litBind(V.FIELD.lamp) });
    const body = (c) => sphereMesh(V.FIELD.ballSubdiv, [c[0] / 255, c[1] / 255, c[2] / 255, 1]);
    const fleets = [mk("ground", V.tileMesh()), mk("ball", body(V.FIELD.ball)), mk("marker", body(V.FIELD.marker))];
    const sc = makeGpuDrivenScene(device, { fleets, fleetOf: first.fleetOf, thresholds: [], records: source, headings: first.extras });
    return {
        scene: sc, count: first.count,
        setScene(next) {
            if (!sameRows(shape, next)) throw new Error("flyMovingField.setScene: the next scene's rows are not this field's (" + (next ? next.balls.length : "no") + " bodies against " + shape.balls.length + ", ground " + (next ? next.ground : "?") + " against " + shape.ground + ") -- only centres and radii move");
            now = V.sceneRecords(next).records; shape = next; buffer.write(now);
        },
        recordsNow: () => now,
        destroy() { try { sc.destroy(); } catch (e) { /* the device is going away */ } try { buffer.destroy(); } catch (e) { /* already gone */ } },
    };
}
