// WebGLEngine/tools/ship/handPose-selfcheck.mjs -- 2026-12-23
//
// The gate for a hand in front of a camera moving a character's fingers: render/handPose.mjs, the camera half of finger-layer.html, and the start,
// stop and address of face/MediaPipeHandTracker.js. Run: node tools/ship/handPose-selfcheck.mjs (about 12 seconds; one headless page; no camera and no network:
// the points come from handcraft's own hands, whose bones are known, and from what MediaPipe answered for seven photographs).
// NOT CHECKED HERE, because it needs MediaPipe itself: that was run by hand on 2026-12-23, the page in Chromium with a film of the photographs as its camera.
// SABOTAGED 2026-12-23, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes. T15 and T27 passed at first:
// the body row compared the hand with the layer's own idea of it, and nothing looked at the camera's picture size. Both rows were tightened and both are red now.
//   T1  the outer joints follow the points freely                    -> 1 red (only bend and straighten)
//   T2  no limit to how far a joint bends                            -> 1 red (only bend and straighten)
//   T3  the thumb's roll is left out                                 -> 1 red (the thumb)
//   T4  one of the roll's seven numbers is wrong                     -> 2 red (the thumb, the roll fitted again)
//   T5  the other hand gets the same shape, not its mirror image     -> 2 red (the mirror image, the photographs)
//   T6  the picture is taken for a square                            -> 4 red (the motions, the thumb, the roll, the fitted clips)
//   T7  depth is left out                                            -> 5 red (those and the bad answers)
//   T8  MediaPipe's label is not read                                -> 1 red (the motions)
//   T9  the second hand with one label is dropped                    -> 2 red (the photographs, the bad answers)
//   T10 a hand takes over at the first answer                        -> 1 red (the clock)
//   T11 a hand is given back at once                                 -> 1 red (the clock)
//   T12 never a mirror                                               -> 4 red (the clock, over a body, both page rows)
//   T13 no smoothing                                                 -> 1 red (the smoothing)
//   T14 smoothing too heavy                                          -> 1 red (the smoothing)
//   T15 the live clip keeps its first pose                           -> 1 red (over a body)
//   T16 fingers no longer moved apart                                -> 1 red (the fitted clips)
//   T17 the hand tracker's address rewritten by a mail filter        -> 1 red (the address)
//   T18 the face tracker loads whatever version is newest            -> 1 red (the address)
//   T19 stopping while it loads does not stop it                     -> 1 red (the camera)
//   T20 stop leaves the camera running                               -> 1 red (the camera)
//   T21 the preview opens over the panel                             -> 1 red (the camera)
//   T22 the mirror box does nothing                                  -> 1 red (the sample hands)
//   T23 stopping leaves the hand where it was                        -> 2 red (both page rows)
//   T24 choosing a motion takes the hand from the camera             -> 1 red (the camera)
//   T25 a refused camera reads as none found                         -> 2 red (both page rows: the script stops there)
//   T26 the sample hands have two photographs swapped                -> 1 red (the photographs)
//   T27 the camera's picture size is not asked for                   -> 1 red (the camera)
//   T28 the live layer moves the wrist too                           -> 2 red (the clock, over a body)
"use strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, rd = (f) => fs.readFileSync(path.join(ENG, f));
const THREE_URL = pathToFileURL(path.join(ENG, "vendor/three/three.module.js")).href;
registerHooks({ resolve: (s, c, next) => (s === "three" ? { url: THREE_URL, shortCircuit: true } : next(s, c)) });   // the page's import map, for Node
globalThis.self ??= globalThis;   // GLTFLoader reads self.URL
const THREE = await import(THREE_URL), FL = await import("../../render/fingerLayer.mjs"), HP = await import("../../render/handPose.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const deg = (r) => r * 180 / Math.PI, r2 = (x) => +x.toFixed(2), V = (...a) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion();
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, at = (v, p) => v.slice().sort((a, b) => a - b)[Math.floor((v.length - 1) * p)];

const load = (f) => { const b = rd(f); return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ""); };
const HANDS = "vendor/handcraft/library/hands.glb", WHO = "vendor/emotes/pack/Emotes.glb", SAMPLES = JSON.parse(rd("render/handPoseSamples.json"));
const [H, E] = await Promise.all([load(HANDS), load(WHO)]), hands = FL.unpack(rd(HANDS)), who = FL.unpack(rd(WHO)), cat = JSON.parse(rd("vendor/handcraft/library/catalog.json"));
const raw = Object.fromEntries(FL.SIDES.map((s) => [s, FL.layerSource(hands, who, s, { fit: false })])), solver = Object.fromEntries(FL.SIDES.map((s) => [s, HP.handSolver(who, s)]));
const found = new Map(), node = (root, n) => { const k = root.uuid + n; if (!found.has(k)) found.set(k, root.getObjectByName(n)); return found.get(k); };
const put = (root, clip, f) => { for (const t of clip.tracks) node(root, t.name.split(".")[0]).quaternion.fromArray(t.values, f * 4); };
const pose = (s, qs) => solver[s].joints.forEach((j, i) => node(E.scene, j).quaternion.copy(qs[i]));
const settle = (root, s) => { const up = []; for (let o = node(root, `hand_${s}`); o; o = o.parent) up.unshift(o); for (const o of up) { o.updateMatrix(); if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); } node(root, `hand_${s}`).updateMatrixWorld(true); };
const turnsOf = (s) => { settle(E.scene, s); return FL.fingerJoints(s).map((j) => node(E.scene, j).getWorldQuaternion(Q())); };
const shape = (s) => { settle(E.scene, s); return FL.palmShape(s, (n) => V().setFromMatrixPosition(node(E.scene, n).matrixWorld), (n) => node(E.scene, n).getWorldQuaternion(Q())); };
/** handcraft's hand as MediaPipe's 21 points, in metres: its joints, and a fingertip 22 mm along each last bone. */
function marks(s) {
    settle(H.scene, s); const p = (n) => V().setFromMatrixPosition(node(H.scene, `${n}_${s}`).matrixWorld), out = [p("hand")];
    for (const d of ["thumb", "index", "middle", "ring", "pinky"]) { for (const k of [1, 2, 3]) out.push(p(`${d}_0${k}`)); out.push(V(0.022, 0, 0).applyMatrix4(node(H.scene, `${d}_03_${s}`).matrixWorld)); }
    return out;
}
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
/** What MediaPipe would answer for these points: turned any way round, at any size, as fractions of a W by H picture, y down and z away from the camera. */
const W = 640, HH = 480, LABEL = { l: "Left", r: "Right" };
const answer = (list) => { const landmarks = list.map(({ points }) => { const t = Q().set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), size = 400 + 2000 * rnd(), x = 100 + 400 * rnd(), y = 100 + 300 * rnd();
        return points.map((p) => { const v = p.clone().sub(points[0]).applyQuaternion(t).multiplyScalar(size); return { x: (x + v.x) / W, y: (y - v.y) / HH, z: -v.z / W }; }); });
    return { landmarks, handedness: list.map(({ side, score = 0.95 }) => [{ categoryName: LABEL[side], score }]) }; };

// 1. from exact points, however the hand is turned and however big it is, the character's fingers make the same shape
const X = V(1, 0, 0), off = { dir: [], thumbDir: [], turn: [], thumbTurn: [], free: [] }, rolls = []; let frames = 0, unread = 0, swapped = 0;
for (const t of cat.takes) for (const s of FL.SIDES) { const from = H.animations.find((a) => a.name === `${t.id}_${s}`), to = raw[s].clip(t.id);
    for (let f = 0; f < from.tracks[0].times.length; f += 20) { put(H.scene, from, f); frames++; const other = s === "l" ? "r" : "l", got = HP.sortHands(answer([{ points: marks(s), side: s }]), W, HH), dirs = got[s];
        if (got[other]) swapped++; if (!dirs) { unread++; continue; }
        put(E.scene, to, f); const T = turnsOf(s); pose(s, solver[s].solve(dirs, { fit: false })); const G = turnsOf(s);
        G.forEach((q, i) => { const a = deg(X.clone().applyQuaternion(q).angleTo(X.clone().applyQuaternion(T[i]))), b = deg(q.angleTo(T[i])); (i > 11 ? off.thumbDir : off.dir).push(a); (i > 11 ? off.thumbTurn : off.turn).push(b); });
        if (s === "r") rolls.push({ take: t.id, d1: dirs[12], d2: dirs[13], turn: T[12] }); } }
const tell = Object.fromEntries(Object.entries(off).filter(([, v]) => v.length).map(([k, v]) => [k, { median: r2(at(v, 0.5)), mean: r2(mean(v)), max: r2(Math.max(...v)) }]));
ok("!! all 64 hand motions, either hand, read back from 21 image points at a random turn and size each: every finger bone points within 9 degrees of where the motion puts it, 2 on average, and is rolled right too",
    frames > 1100 && unread === 0 && swapped === 0 && tell.dir.max < 9 && tell.dir.mean < 2 && tell.turn.max < 12 && tell.turn.mean < 3.5, J({ frames, unread, swapped, dir: tell.dir, turn: tell.turn }));
ok("!! and the thumb, whose roll the points do not carry: its bones point within 7 degrees and are rolled within 6 on average, 24 at the worst", tell.thumbDir.max < 7 && tell.thumbTurn.mean < 6.5 && tell.thumbTurn.max < 24, J({ dir: tell.thumbDir, turn: tell.thumbTurn }));

// 2. the thumb's learned roll is what handcraft's file gives, and holds on motions it was not learned from
const ref = Object.fromEntries(["hand", "index_01", "middle_01", "ring_01", "pinky_01", "thumb_01", "thumb_02"].map((n) => [n, null]));
for (const j of FL.fingerJoints("r")) node(E.scene, j).quaternion.fromArray(who.doc.nodes.find((n) => n.name === j).rotation); settle(E.scene, "r");
for (const n in ref) ref[n] = V().setFromMatrixPosition(node(E.scene, `${n}_r`).matrixWorld); const restThumb = node(E.scene, "thumb_01_r").getWorldQuaternion(Q());
const frame = (a, b) => { const x = a.clone().normalize(), z = V().crossVectors(x, b).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); };
const palm = frame(ref.middle_01.clone().lerp(ref.ring_01, 0.5).sub(ref.hand), ref.index_01.clone().sub(ref.pinky_01)), restFrame = frame(ref.thumb_02.clone().sub(ref.thumb_01), V(0, 1, 0).applyQuaternion(palm));
for (const r of rolls) { const is = palm.clone().invert().multiply(r.turn.clone().multiply(restThumb.clone().invert())).multiply(restFrame), q = HP.thumbUnrolled(r.d1).invert().multiply(is); r.roll = deg(2 * Math.atan2(q.x, q.w)); r.roll -= 360 * Math.round(r.roll / 360); r.x = [1, ...r.d1.toArray(), ...r.d2.toArray()]; }
/** Ridge least squares, the constant left free: the fit THUMB.roll was made with. */
function fit(rows, ridge = 1e-3) { const n = 7, A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (j < n ? rows.reduce((a, r) => a + r.x[i] * r.x[j], 0) + (i === j && i ? ridge * rows.length : 0) : rows.reduce((a, r) => a + r.x[i] * r.roll, 0))));
    for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const m = A[r][i] / A[i][i]; for (let j = i; j <= n; j++) A[r][j] -= m * A[i][j]; } }
    return A.map((r, i) => r[n] / r[i]); }
const says = (w, r) => r.x.reduce((a, v, i) => a + v * w[i], 0), again = fit(rolls), agree = mean(rolls.map((r) => Math.abs(says(again, r) - HP.thumbRoll(r.d1, r.d2)))), left = [];
for (let k = 0; k < 8; k++) { const out = new Set(cat.takes.filter((_, i) => i % 8 === k).map((t) => t.id)), w = fit(rolls.filter((r) => !out.has(r.take))); for (const r of rolls) if (out.has(r.take)) left.push(Math.abs(says(w, r) - r.roll)); }
const without = mean(rolls.map((r) => Math.abs(r.roll - mean(rolls.map((q) => q.roll)))));
ok("!! the thumb's roll, fitted again here, is the one the module carries; on motions left out of the fit it is 6 degrees off on average, against 17 or more for one fixed roll",
    rolls.length > 550 && agree < 0.6 && mean(left) < 6 && without > 17, J({ rows: rolls.length, fromTheModule: r2(agree), leftOut: r2(mean(left)), fixedRoll: r2(without) }));

// 3. a hand on the other hand is its mirror image
let mirrorOff = 0; for (const id of ["Point", "Handle", "Two", "Crimp"]) for (const s of FL.SIDES) { const o = s === "l" ? "r" : "l"; put(H.scene, H.animations.find((a) => a.name === `${id}_${s}`), 60); const dirs = HP.sortHands(answer([{ points: marks(s), side: s }]), W, HH)[s];
    pose(s, solver[s].solve(dirs)); const a = shape(s); pose(o, solver[o].solve(HP.otherHand(dirs))); shape(o).forEach((v, i) => { mirrorOff = Math.max(mirrorOff, deg(V(v.x, v.y, -v.z).angleTo(a[i]))); }); }
ok("a right hand laid on the character's left is its mirror image, and the other way round", mirrorOff < 0.6, J({ worstDeg: +mirrorOff.toFixed(3) }));

// 3b. what no finger does is not followed, and fingers that would meet are moved apart
const inPalm = (k, d) => { const c = Math.cos(d * Math.PI / 180), n = Math.sin(d * Math.PI / 180); return k === "aside" ? V(c, n, 0) : V(c, 0, k === "in" ? -n : n); };   // a right hand's palm is toward -z
const fingers = (dirs) => { pose("r", solver.r.solve(dirs, { fit: false })); const v = shape("r"); return [1, 2, 4, 5].map((i) => [deg(Math.asin(v[i].y)), deg(Math.atan2(-v[i].z, v[i].x))]); };   // index and middle, the two outer bones: sideways, and in
const open5 = () => FL.fingerJoints("r").map(() => V(1, 0, 0)), set = (kind, a, b) => { const d = open5(); for (const f of [0, 1]) { d[f * 3 + 1] = inPalm(kind, a); d[f * 3 + 2] = inPalm(kind, b); } return fingers(d); };
const bent = { aside: set("aside", 35, 35), in: set("in", 60, 100), back: set("back", 50, 50) }, near = (v, want) => v.every(([, x], i) => Math.abs(x - want[i % 2]) < 2);
ok("!! the outer joints of a finger only bend and straighten: points that put them 35 degrees to the side do not, 60 and 40 degrees in are followed, and 50 back stops at 12",
    bent.aside.every(([y, z]) => Math.abs(y) < 12 && Math.abs(z) < 1) && near(bent.in, [60, 100]) && near(bent.back, [-12, -24]), J(Object.fromEntries(Object.entries(bent).map(([k, v]) => [k, v.map((x) => x.map(Math.round))]))));
const fitted = FL.layerSource(hands, who, "r"), gap = { off: [], moved: 0, bones: 0 };
for (const t of cat.takes) { const from = H.animations.find((a) => a.name === `${t.id}_r`); for (let f = 0; f < from.tracks[0].times.length; f += 60) { put(H.scene, from, f); const dirs = HP.sortHands(answer([{ points: marks("r"), side: "r" }]), W, HH).r;
    put(E.scene, fitted.clip(t.id), f); const a = shape("r"); pose("r", solver.r.solve(dirs)); const b = shape("r"); pose("r", solver.r.solve(dirs, { fit: false })); shape("r").forEach((v, i) => { gap.bones++; gap.off.push(deg(b[i].angleTo(a[i]))); if (deg(v.angleTo(b[i])) > 1) gap.moved++; }); } }
ok("fingers that would meet on the character's thicker hand are moved apart, a few bones in a hundred, as the layer's own fitted clips do", gap.moved / gap.bones > 0.01 && gap.moved / gap.bones < 0.3 && mean(gap.off) < 2.5, J({ bones: gap.bones, movedShare: +(gap.moved / gap.bones).toFixed(3), offTheClipDeg: r2(mean(gap.off)) }));

// 4. what MediaPipe saw in seven photographs, on the character's hand
const bends = (s) => { const v = shape(s); return [0, 1, 2, 3].map((d) => Math.round(deg(v[d * 3].angleTo(X)) + deg(v[d * 3].angleTo(v[d * 3 + 1])) + deg(v[d * 3 + 1].angleTo(v[d * 3 + 2])))); };
// each finger's bend in all, palm to tip, in degrees: under 50 in the straight ones here, over 140 in the closed ones
const read = {}; for (const p of SAMPLES.poses) { const got = HP.sortHands(p, p.width, p.height); for (const s of FL.SIDES) if (got[s]) { pose(s, solver[s].solve(got[s])); read[`${p.id} ${s}`] = bends(s); const o = s === "l" ? "r" : "l"; if (!got[o]) { pose(o, solver[o].solve(HP.otherHand(got[s]))); read[`${p.id} ${s} on ${o}`] = bends(o); } } }
const like = (key, want) => read[key] && read[key].every((b, i) => (want[i] ? b < 75 : b > 120)), both = (id, want) => like(`${id} r`, want) && like(`${id} r on l`, want);
ok("!! photographs of a fist, a pointing finger, two fingers and a thumb up close the right fingers and leave the others straight, on either hand; open hands are open, and two hands go to two",
    SAMPLES.poses.length === 7 && both("fist", [0, 0, 0, 0]) && both("pointing_up", [1, 0, 0, 0]) && both("victory", [1, 1, 0, 0]) && both("thumb_up", [0, 0, 0, 0]) && ["left_hands l", "left_hands r", "right_hands l", "right_hands r"].every((k) => like(k, [1, 1, 1, 1])) && read["woman_hands l"] && read["woman_hands r"], J(read));

// 5. bad points, two hands with one label, and the clock
const good = answer([{ points: marks("r"), side: "r" }]), hole = structuredClone(good); hole.landmarks[0][7].x = NaN; const flat = { landmarks: [Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }))], handedness: good.handedness };
const none = (r) => { const g = HP.sortHands(r, W, HH); return !g.l && !g.r; };
put(H.scene, H.animations.find((a) => a.name === "Point_r"), 60); const pointing = marks("r"); put(H.scene, H.animations.find((a) => a.name === "Handle_r"), 90); const gripping = marks("r");
const straight = (d) => deg(d[0].angleTo(d[1])) < 30, two = HP.sortHands(answer([{ points: gripping, side: "r", score: 0.7 }, { points: pointing, side: "r", score: 0.9 }]), W, HH);
ok("no hand comes from no answer, too few points, a missing number or 21 points in one place; of two hands with one label the surer keeps it and the other goes to the other hand",
    none(null) && none({ landmarks: [] }) && none({ landmarks: [good.landmarks[0].slice(0, 20)], handedness: good.handedness }) && none(hole) && none(flat) && !none(good) && two.r && two.l && straight(two.r) && !straight(two.l));
const log = [], live = new HP.LiveHands(who, { onTake: (s, c) => log.push(`+${s}${c.tracks.length}`), onLose: (s) => log.push(`-${s}`) }), nothing = { landmarks: [], handedness: [] }, run = (r, seconds) => { live.see(r, W, HH); for (let i = 0; i < Math.round(seconds * 60); i++) live.update(1 / 60); };
const when = {}; run(good, 0.05); run(nothing, 1); when.blink = J(log); run(good, 0.2); when.seen = J([log, live.has("l"), live.has("r")]); run(nothing, 0.3); when.gap = live.has("l"); run(good, 0.1); run(nothing, 0.3); when.gap2 = live.has("l"); run(nothing, 0.3); when.lost = J([log, live.has("l")]);
live.mirror = false; run(good, 0.2); when.plain = J([log.at(-1), live.has("r")]); live.clear(); when.clear = J([log.at(-1), live.has("r")]);
ok("!! a hand takes over once it has stayed in view, not for one stray answer, is held over a short gap and given back after a longer one; as a mirror a right hand moves the left, otherwise the right",
    J(when) === J({ blink: "[]", seen: J([["+l15"], true, false]), gap: true, gap2: true, lost: J([["+l15", "-l"], false]), plain: J(["+r15", true]), clear: J(["-r", false]) }), J(when));
const q90 = Q().setFromAxisAngle(X, Math.PI / 2), move = Q(); let steps = 0; while (deg(move.angleTo(q90)) > 9 && steps < 100) { move.slerp(q90, HP.follow(move.angleTo(q90), 1 / 60)); steps++; }
const shake = [], calm = Q(); for (let i = 0; i < 600; i++) { const jolt = Q().setFromAxisAngle(X, (rnd() - 0.5) * 4 * Math.PI / 180), was = calm.clone(); for (let k = 0; k < 2; k++) calm.slerp(jolt, HP.follow(calm.angleTo(jolt), 1 / 60)); shake.push(deg(calm.angleTo(was))); }
ok("the smoothing lets a real move through and holds back the camera's shaking: a finger that closes 90 degrees at once is nearly there within a tenth of a second, and a 2 degree shake is cut to a third or less", steps <= 6 && mean(shake) < 0.45, J({ frames: steps, shakeDeg: r2(mean(shake)) }));

// 6. laid over a body clip it moves the fingers and nothing else, and gives them back
const plain = await load(WHO), skin = []; E.scene.traverse((o) => { if (o.isSkinnedMesh) for (const b of o.skeleton.bones) if (!skin.includes(b.name)) skin.push(b.name); });
const every = (root) => new Map(skin.map((n) => { const o = node(root, n); return [n, [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()]]; })), wave = E.animations.find((a) => a.name === "RoyalWave"), mixer = new THREE.AnimationMixer(plain.scene); mixer.clipAction(wave).play();
const L = new FL.FingerLayer(E.scene).playBody(wave), on = new HP.LiveHands(who, { onTake: (s, c) => L.lay(s, c, { fade: 0 }), onLose: (s) => L.lift(s, { fade: 0 }) }), left15 = new Set(FL.fingerJoints("l")), tally = { moved: 0, off: 0, away: 0, back: 0 };
const grip = answer([{ points: gripping, side: "r" }]), point = answer([{ points: pointing, side: "r" }]), last = solver.l.solve(HP.otherHand(HP.sortHands(point, W, HH).r));   // the hand closes, then points: the character's must be where the last answer puts it
for (let i = 0; i < 90; i++) { on.see(i < 25 ? grip : i < 50 ? point : nothing, W, HH); on.update(1 / 30); L.update(1 / 30); mixer.update(1 / 30); const a = every(plain.scene), b = every(E.scene), laid = on.has("l");
    for (const [n, v] of b) { const same = v.every((x, k) => x === a.get(n)[k]); if (!left15.has(n)) { if (!same) tally.moved++; } else if (laid && i > 40 && i < 50) { const w = last[FL.fingerJoints("l").indexOf(n)]; tally.off = Math.max(tally.off, deg(node(E.scene, n).quaternion.clone().normalize().angleTo(w))); if (!same) tally.away++; } else if (i > 80 && !same) tally.back++; } }
L.dispose();
ok("!! over a moving body the camera's hand moves its 15 joints and no other, following it from one shape to the next, and the body clip's own fingers are back once it is gone", skin.length === 53 && tally.moved === 0 && tally.off < 1 && tally.away > 100 && tally.back === 0, J({ ...tally, off: +tally.off.toFixed(5) }));

// 7. the address MediaPipe is loaded from. Both trackers once carried "[email" "protected]" where the package and version belong, and no camera page could start
const { MediaPipeHandTracker } = await import("../../face/MediaPipeHandTracker.js"), { MediaPipeFaceTracker } = await import("../../face/MediaPipeFaceTracker.js"), PIN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision" + "@0.10.21";
const hurt = "[email" + String.fromCharCode(160) + "protected]", hurt2 = "[email" + " protected]", files = execFileSync("git", ["ls-files", "*.js", "*.mjs", "*.html"], { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((f) => f && !f.startsWith("vendor/") && fs.existsSync(path.join(ENG, f)));
const damaged = files.filter((f) => { const t = rd(f); return t.includes(hurt) || t.includes(hurt2); });
ok("!! both camera trackers load the MediaPipe that was tried here, by package and version, and no script or page carries an address a mail filter has rewritten",
    new MediaPipeHandTracker().opts.cdnBase === PIN && new MediaPipeFaceTracker().opts.cdnBase === PIN && files.length > 1000 && damaged.length === 0, J({ files: files.length, damaged }));

// 8. the page: sample hands, and the camera path with the tracker's own start and stop, a canvas for a camera and a stand-in for MediaPipe
const SCRIPT = `async (fist) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:900px;border:0"; f.src = "/finger-layer.html?shot&t=1.6&body=RoyalWave&hand=&view=l"; document.body.appendChild(f);
  const $ = (id) => f.contentDocument.getElementById(id), text = (id) => $(id).textContent, until = async (what, ok, ms = 20000) => { const end = Date.now() + ms; while (!ok()) { if (Date.now() > end) throw new Error("never: " + what + " | " + text("live") + " | " + text("state")); await wait(40); } };
  await until("ready", () => f.contentDocument.body && f.contentDocument.body.dataset.ready, 60000); await wait(300);
  const shot = () => { const o = document.createElement("canvas"); o.width = o.height = 150; const g = o.getContext("2d"); g.drawImage(f.contentDocument.querySelector("#stage canvas"), 0, 0, 150, 150); return g.getImageData(0, 0, 150, 150).data; };
  const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  const own = shot(); out.before = [text("live"), text("state"), text("cam")];
  $("demo").click(); await until("a sample", () => /^15 finger/.test(text("state"))); await wait(300); out.sample = [text("live"), text("state")]; const s1 = shot(); out.moved = differ(own, s1);
  $("mirror").click(); await until("the other hand", () => /^15 finger/.test(text("state"))); await wait(400); out.right = differ(own, shot()); $("mirror").click(); await until("back", () => /^15 finger/.test(text("state")));
  $("demo").click(); await wait(400); out.stopped = [text("live"), text("state"), differ(own, shot())];
  const w = f.contentWindow, T = (await w.eval('import("/face/MediaPipeHandTracker.js")')).MediaPipeHandTracker, start = T.prototype.start, tracks = []; let slow = 0; w.__answer = fist; w.__closed = 0;
  const fake = "export const FilesetResolver={forVisionTasks:async(u)=>u};export const HandLandmarker={createFromOptions:async(v,o)=>({detectForVideo:()=>globalThis.__answer,close(){globalThis.__closed++;}})};//";
  T.prototype.start = function () { this.opts.cdnBase = "data:text/javascript," + encodeURIComponent(fake) + "//"; return start.call(this); };
  const camera = (make) => Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: make } });
  camera(async () => { throw new w.DOMException("no", "NotAllowedError"); }); $("cam").click(); await until("refused", () => /not allowed/.test(text("live"))); out.refused = [text("cam"), f.contentDocument.querySelectorAll("video").length];
  camera(async () => { throw new w.DOMException("no", "NotFoundError"); }); $("cam").click(); await until("no camera", () => /No camera/.test(text("live")));
  const c = f.contentDocument.createElement("canvas"); c.width = 480; c.height = 240; const g = c.getContext("2d"); let n = 0; const paint = setInterval(() => { g.fillStyle = n++ % 2 ? "#345" : "#543"; g.fillRect(0, 0, 480, 240); }, 40);
  camera(async () => { await wait(slow); const s = c.captureStream(30); tracks.push(...s.getTracks()); return s; });
  $("cam").click(); await until("the camera's hand", () => /^15 finger joints follow your hand/.test(text("state"))); await wait(400); out.cam = [text("live"), text("state"), text("cam")]; out.camMoved = differ(own, shot()); out.asSample = differ(s1, shot());
  const held = shot(); $("hand").value = "Point"; $("hand").dispatchEvent(new Event("change")); await wait(400); out.over = [text("state"), differ(held, shot())];
  const pre = [...f.contentDocument.querySelectorAll("canvas")].find((x) => !$("stage").contains(x)); out.preview = pre ? [pre.style.left, pre.style.right] : null;
  $("cam").click(); await wait(400); out.under = [text("state"), differ(held, shot())]; $("hand").value = ""; $("hand").dispatchEvent(new Event("change")); await wait(400); out.off = [text("live"), text("state"), text("cam"), f.contentDocument.querySelectorAll("video").length, f.contentDocument.querySelectorAll("canvas").length, tracks.map((t) => t.readyState).join(), w.__closed, differ(own, shot())];
  slow = 300; $("cam").click(); await wait(100); $("cam").click(); await wait(900); out.early = [text("live"), text("cam"), f.contentDocument.querySelectorAll("video").length, tracks.map((t) => t.readyState).join()];
  clearInterval(paint); return out; }`;
// the camera's picture is twice as wide as high and the fist's was nearly square: the same fist only if the page asks for the picture's size
const fist = SAMPLES.poses.find((p) => p.id === "fist"), rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { landmarks: fist.landmarks.map((l) => l.map(([x, y, z]) => ({ x: x * fist.width / 480, y: y * fist.height / 240, z: z * fist.width / 480 }))), handedness: fist.handedness }, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors }), OWN = "All 53 joints follow Royal Wave.", MOVING = "Moving the character's left hand.";
    ok("!! the page plays the sample hands without a camera: they move the hand in view, or the other one when it is not a mirror, and stopping gives the body clip its fingers back",
        rr.ok && (rr.pageErrors || []).length === 2 && rr.pageErrors.every((e) => /webcam denied or unavailable: no$/.test(e)) && J(x.before) === J(["", OWN, "Use my camera"]) && /^A fist: /.test(x.sample?.[0] || "") && x.sample[1] === "15 finger joints follow the sample hand; the other 38 follow Royal Wave." && x.moved > 200 && x.right === 0 && J(x.stopped) === J(["", OWN, 0]), note);
    ok("!! the page follows a camera through the tracker's own start: says so when it is refused or missing, moves the hand and keeps it when a motion is chosen for the rest, shows the preview clear of the panel; stopping, or stopping while it loads, lets go of the camera",
        J(x.refused) === J(["Use my camera", 0]) && J(x.cam) === J([MOVING, "15 finger joints follow your hand; the other 38 follow Royal Wave.", "Stop the camera"]) && x.camMoved > 200 && x.asSample < 20 && J(x.preview) === J(["16px", ""]) &&
        J(x.over) === J(["15 finger joints follow your hand; 15 follow Point to a landmark; the other 23 follow Royal Wave.", 0]) && x.under?.[0] === "30 finger joints follow Point to a landmark; the other 23 follow Royal Wave." && x.under[1] > 200 &&
        J(x.off) === J(["", OWN, "Use my camera", 0, 1, "ended", 1, 0]) && J(x.early) === J(["", "Use my camera", 0, "ended,ended"])); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
