// WebGLEngine/tools/ship/handPose-selfcheck.mjs -- 2026-12-23
//
// The gate for a hand in front of a camera moving a character's fingers and arm: render/handPose.mjs, render/armPose.mjs, the camera half of finger-layer.html, and the
// start, stop and address of face/MediaPipeHandTracker.js. Run: node tools/ship/handPose-selfcheck.mjs (about 25 seconds; one headless page; no camera and no network:
// the points come from handcraft's own hands, whose bones are known, and from what MediaPipe answered for seven photographs).
// NOT CHECKED HERE, because it needs MediaPipe itself: that was run by hand on 2026-12-23, the page in Chromium with a film of the photographs as its camera, first the
// fingers and then the arm as well. MediaPipe's own palm was 18 degrees off at the median on 740 hands drawn with known bones
// (6 degrees in the plane of the picture alone), and it named the wrong hand on 77 of 120 seen from the back.
// SABOTAGED 2026-12-23, 61 ways, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes. T15 and T27 passed at first:
// the body row compared the hand with the layer's own idea of it, and nothing looked at the camera's picture size. W13 and W14 passed at first too: nothing asked whether
// the palm the arm is given follows the camera. Rows were tightened or added, and all four are red now. P6 passed at first with the sideways half of the same limit taken out:
// that half did nothing, the end of the arm's own travel being the picture's edge, so it is gone from the module, and P6 is the up-and-down half.
//   T1  the outer joints follow the points freely                  -> 1 red (only bend and straighten)
//   T2  no limit to how far a joint bends                          -> 1 red (only bend and straighten)
//   T3  the thumb's roll is left out                               -> 1 red (the thumb)
//   T4  one of the roll's seven numbers is wrong                   -> 2 red (the thumb, the roll fitted again)
//   T5  the other hand gets the same shape, not its mirror image   -> 2 red (the mirror image, the photographs)
//   T6  the picture is taken for a square                          -> 8 red (every row that reads points)
//   T7  depth is left out                                          -> 7 red (most of the same rows, and the bad answers)
//   T8  MediaPipe's label is not read                              -> 2 red (the motions, the palm)
//   T9  the second hand with one label is dropped                  -> 2 red (the photographs, the bad answers)
//   T10 a hand takes over at the first answer                      -> 1 red (the clock)
//   T11 a hand is given back at once                               -> 2 red (the clock, the live palm)
//   T12 never a mirror                                             -> 6 red (the clock, the live palm, over a body, the raised finger, both page rows)
//   T13 no smoothing of the fingers or the palm                    -> 2 red (the live palm, the smoothing)
//   T14 smoothing too heavy                                        -> 3 red (those two and over a body)
//   T15 the live clip keeps its first pose                         -> 1 red (over a body)
//   T16 fingers no longer moved apart                              -> 1 red (the fitted clips)
//   T17 the hand tracker's address rewritten by a mail filter      -> 1 red (the address)
//   T18 the face tracker loads whatever version is newest          -> 1 red (the address)
//   T19 stopping while it loads does not stop it                   -> 1 red (the camera)
//   T20 stop leaves the camera running                             -> 1 red (the camera)
//   T21 the preview opens over the panel                           -> 1 red (the camera)
//   T22 the mirror box does nothing                                -> 1 red (the sample hands)
//   T23 stopping leaves the hand where it was                      -> 2 red (both page rows)
//   T24 choosing a motion takes the hand from the camera           -> 1 red (the camera)
//   T25 a refused camera reads as none found                       -> 2 red (both page rows: the script stops there)
//   T26 the sample hands have two photographs swapped              -> 1 red (the photographs)
//   T27 the camera's picture size is not asked for                 -> 1 red (the camera)
//   T28 the live layer moves the wrist itself                      -> 2 red (the clock, over a body)
//   W1  the palm is not mirrored                                   -> 2 red (the palm on the arm, the raised finger)
//   W2  the viewer's left and right swapped                        -> 5 red (every row with a raised arm)
//   W3  no limit to the forearm's roll                             -> 1 red (an arm's pose)
//   W4  no limit to the wrist's bend                               -> 1 red (an arm's pose)
//   W5  a palm that is not reached is not told                     -> 2 red (the palm on the arm, an arm's pose)
//   W6  the clip's own arm is not put back                         -> 2 red (both page rows)
//   W7  the shoulder is taken where it rests                       -> 1 red (the raised arm over a body)
//   W8  the shoulder's own turn is ignored                         -> 1 red (the raised arm over a body)
//   W9  the elbow jumps to its place                               -> 1 red (turned right over)
//   W10 the wrist box does nothing                                 -> 1 red (the sample hands)
//   W11 the arm is never let down                                  -> 2 red (both page rows)
//   W12 the elbow folds the other way                              -> 4 red (rows with a raised arm)
//   W13 the palm follows without smoothing                         -> 1 red (the live palm)
//   W14 the palm keeps the way it was first seen                   -> 1 red (the live palm)
//   W15 the elbow hangs on the wrong side                          -> 3 red (rows with a raised arm)
//   W16 one side of the palm read for the other                    -> 8 red (every row that reads points)
//   W17 the page counts 15 joints when the arm is raised too       -> 2 red (both page rows)
//   P1  left and right swapped                                     -> 1 red (the place in the picture)
//   P2  up is down                                                 -> 1 red (the place in the picture)
//   P3  the picture's shape is left out                            -> 3 red (the place, clear of the body, the page's camera)
//   P4  a hand may go right across the body                        -> 3 red (the place, clear of the body, the crossing hand)
//   P5  a hand does not come forward in front of the chest         -> 2 red (the place, clear of the body)
//   P6  a hand above the picture is followed out of it             -> 1 red (the place in the picture)
//   P7  the elbow does not mind the body                           -> 1 red (clear of the body)
//   P8  the body is taken for half its width                       -> 1 red (clear of the body)
//   P9  the place is not mirrored                                  -> 1 red (the live hands' place)
//   P10 the arm jumps to the place                                 -> 1 red (the live hands' place)
//   P11 the arm never leaves its first place                       -> 2 red (the live hands' place, the page's camera)
//   P12 it starts from the middle                                  -> 2 red (the same two)
//   P13 the wrong hand of the tracker's answer                     -> 1 red (the live hands' place)
//   P14 the page holds the hand in one spot                        -> 1 red (the page's camera)
//   P15 the middle knuckle taken for the wrist                     -> 2 red (the live hands' place, the page's camera)
//   P16 a hand that is gone still points at an answer              -> 1 red (the live hands' place)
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
const THREE = await import(THREE_URL), FL = await import("../../render/fingerLayer.mjs"), HP = await import("../../render/handPose.mjs"), AP = await import("../../render/armPose.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js");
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
const answer = (list) => { const turns = [], landmarks = list.map(({ points }) => { const t = Q().set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), size = 400 + 2000 * rnd(), x = 100 + 400 * rnd(), y = 100 + 300 * rnd(); turns.push(t);
        return points.map((p) => { const v = p.clone().sub(points[0]).applyQuaternion(t).multiplyScalar(size); return { x: (x + v.x) / W, y: (y - v.y) / HH, z: -v.z / W }; }); });
    return { turns, landmarks, handedness: list.map(({ side, score = 0.95 }) => [{ categoryName: LABEL[side], score }]) }; };

// 1. from exact points, however the hand is turned and however big it is, the character's fingers make the same shape
const X = V(1, 0, 0), off = { dir: [], thumbDir: [], turn: [], thumbTurn: [], palm: [] }, rolls = []; let frames = 0, unread = 0, swapped = 0;
for (const t of cat.takes) for (const s of FL.SIDES) { const from = H.animations.find((a) => a.name === `${t.id}_${s}`), to = raw[s].clip(t.id);
    for (let f = 0; f < from.tracks[0].times.length; f += 20) { put(H.scene, from, f); frames++; const other = s === "l" ? "r" : "l", pts = marks(s), a = answer([{ points: pts, side: s }]), got = HP.sortHands(a, W, HH), dirs = got[s]?.dirs;
        if (got[other]) swapped++; if (!dirs) { unread++; continue; }
        const seen = (v) => { v.applyQuaternion(a.turns[0]); return V(v.x, -v.y, -v.z); }, long = seen(pts[9].clone().lerp(pts[13], 0.5).sub(pts[0])), across = seen(pts[5].clone().sub(pts[17]));   // toward the fingertips, and to the index side, in the picture
        off.palm.push(deg(X.clone().applyQuaternion(got[s].palm).angleTo(long)), Math.abs(90 - deg(V(0, 0, 1).applyQuaternion(got[s].palm).angleTo(across))), V(0, 1, 0).applyQuaternion(got[s].palm).dot(across) > 0 ? 0 : 180);
        put(E.scene, to, f); const T = turnsOf(s); pose(s, solver[s].solve(dirs, { fit: false })); const G = turnsOf(s);
        G.forEach((q, i) => { const a = deg(X.clone().applyQuaternion(q).angleTo(X.clone().applyQuaternion(T[i]))), b = deg(q.angleTo(T[i])); (i > 11 ? off.thumbDir : off.dir).push(a); (i > 11 ? off.thumbTurn : off.turn).push(b); });
        if (s === "r") rolls.push({ take: t.id, d1: dirs[12], d2: dirs[13], turn: T[12] }); } }
const tell = Object.fromEntries(Object.entries(off).filter(([, v]) => v.length).map(([k, v]) => [k, { median: r2(at(v, 0.5)), mean: r2(mean(v)), max: r2(Math.max(...v)) }]));
ok("!! all 64 hand motions, either hand, read back from 21 image points at a random turn and size each: every finger bone points within 9 degrees of where the motion puts it, 2 on average, and is rolled right too",
    frames > 1100 && unread === 0 && swapped === 0 && tell.dir.max < 9 && tell.dir.mean < 2 && tell.turn.max < 12 && tell.turn.mean < 3.5, J({ frames, unread, swapped, dir: tell.dir, turn: tell.turn }));
ok("!! and the palm: how it is turned in the picture is read exactly, whichever way round", off.palm.length === 3 * frames && tell.palm.max < 0.01, J(tell.palm));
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
let mirrorOff = 0; for (const id of ["Point", "Handle", "Two", "Crimp"]) for (const s of FL.SIDES) { const o = s === "l" ? "r" : "l"; put(H.scene, H.animations.find((a) => a.name === `${id}_${s}`), 60); const dirs = HP.sortHands(answer([{ points: marks(s), side: s }]), W, HH)[s].dirs;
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
for (const t of cat.takes) { const from = H.animations.find((a) => a.name === `${t.id}_r`); for (let f = 0; f < from.tracks[0].times.length; f += 60) { put(H.scene, from, f); const dirs = HP.sortHands(answer([{ points: marks("r"), side: "r" }]), W, HH).r.dirs;
    put(E.scene, fitted.clip(t.id), f); const a = shape("r"); pose("r", solver.r.solve(dirs)); const b = shape("r"); pose("r", solver.r.solve(dirs, { fit: false })); shape("r").forEach((v, i) => { gap.bones++; gap.off.push(deg(b[i].angleTo(a[i]))); if (deg(v.angleTo(b[i])) > 1) gap.moved++; }); } }
ok("fingers that would meet on the character's thicker hand are moved apart, a few bones in a hundred, as the layer's own fitted clips do", gap.moved / gap.bones > 0.01 && gap.moved / gap.bones < 0.3 && mean(gap.off) < 2.5, J({ bones: gap.bones, movedShare: +(gap.moved / gap.bones).toFixed(3), offTheClipDeg: r2(mean(gap.off)) }));

// 4. what MediaPipe saw in seven photographs, on the character's hand
const bends = (s) => { const v = shape(s); return [0, 1, 2, 3].map((d) => Math.round(deg(v[d * 3].angleTo(X)) + deg(v[d * 3].angleTo(v[d * 3 + 1])) + deg(v[d * 3 + 1].angleTo(v[d * 3 + 2])))); };
// each finger's bend in all, palm to tip, in degrees: under 50 in the straight ones here, over 140 in the closed ones
const read = {}; for (const p of SAMPLES.poses) { const got = HP.sortHands(p, p.width, p.height); for (const s of FL.SIDES) if (got[s]) { pose(s, solver[s].solve(got[s].dirs)); read[`${p.id} ${s}`] = bends(s); const o = s === "l" ? "r" : "l"; if (!got[o]) { pose(o, solver[o].solve(HP.otherHand(got[s].dirs))); read[`${p.id} ${s} on ${o}`] = bends(o); } } }
const like = (key, want) => read[key] && read[key].every((b, i) => (want[i] ? b < 75 : b > 120)), both = (id, want) => like(`${id} r`, want) && like(`${id} r on l`, want);
ok("!! photographs of a fist, a pointing finger, two fingers and a thumb up close the right fingers and leave the others straight, on either hand; open hands are open, and two hands go to two",
    SAMPLES.poses.length === 7 && both("fist", [0, 0, 0, 0]) && both("pointing_up", [1, 0, 0, 0]) && both("victory", [1, 1, 0, 0]) && both("thumb_up", [0, 0, 0, 0]) && ["left_hands l", "left_hands r", "right_hands l", "right_hands r"].every((k) => like(k, [1, 1, 1, 1])) && read["woman_hands l"] && read["woman_hands r"], J(read));

// 5. bad points, two hands with one label, and the clock
const good = answer([{ points: marks("r"), side: "r" }]), hole = structuredClone(good); hole.landmarks[0][7].x = NaN; const flat = { landmarks: [Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }))], handedness: good.handedness };
const none = (r) => { const g = HP.sortHands(r, W, HH); return !g.l && !g.r; };
put(H.scene, H.animations.find((a) => a.name === "Point_r"), 60); const pointing = marks("r"); put(H.scene, H.animations.find((a) => a.name === "Handle_r"), 90); const gripping = marks("r");
const straight = (d) => deg(d[0].angleTo(d[1])) < 30, two = HP.sortHands(answer([{ points: gripping, side: "r", score: 0.7 }, { points: pointing, side: "r", score: 0.9 }]), W, HH);
ok("no hand comes from no answer, too few points, a missing number or 21 points in one place; of two hands with one label the surer keeps it and the other goes to the other hand",
    none(null) && none({ landmarks: [] }) && none({ landmarks: [good.landmarks[0].slice(0, 20)], handedness: good.handedness }) && none(hole) && none(flat) && !none(good) && two.r && two.l && straight(two.r.dirs) && !straight(two.l.dirs));
const log = [], live = new HP.LiveHands(who, { onTake: (s, c) => log.push(`+${s}${c.tracks.length}`), onLose: (s) => log.push(`-${s}`) }), nothing = { landmarks: [], handedness: [] }, run = (r, seconds) => { live.see(r, W, HH); for (let i = 0; i < Math.round(seconds * 60); i++) live.update(1 / 60); };
const when = {}; run(good, 0.05); run(nothing, 1); when.blink = J(log); run(good, 0.2); when.seen = J([log, live.has("l"), live.has("r")]); run(nothing, 0.3); when.gap = live.has("l"); run(good, 0.1); run(nothing, 0.3); when.gap2 = live.has("l"); run(nothing, 0.3); when.lost = J([log, live.has("l")]);
live.mirror = false; run(good, 0.2); when.plain = J([log.at(-1), live.has("r")]); live.clear(); when.clear = J([log.at(-1), live.has("r")]);
ok("!! a hand takes over once it has stayed in view, not for one stray answer, is held over a short gap and given back after a longer one; as a mirror a right hand moves the left, otherwise the right",
    J(when) === J({ blink: "[]", seen: J([["+l15"], true, false]), gap: true, gap2: true, lost: J([["+l15", "-l"], false]), plain: J(["+r15", true]), clear: J(["-r", false]) }), J(when));
const q90 = Q().setFromAxisAngle(X, Math.PI / 2), move = Q(); let steps = 0; while (deg(move.angleTo(q90)) > 9 && steps < 100) { move.slerp(q90, HP.follow(move.angleTo(q90), 1 / 60)); steps++; }
const shake = [], calm = Q(); for (let i = 0; i < 600; i++) { const jolt = Q().setFromAxisAngle(X, (rnd() - 0.5) * 4 * Math.PI / 180), was = calm.clone(); for (let k = 0; k < 2; k++) calm.slerp(jolt, HP.follow(calm.angleTo(jolt), 1 / 60)); shake.push(deg(calm.angleTo(was))); }
const o0 = good.landmarks[0][0], tilted = { ...good, landmarks: [good.landmarks[0].map((p) => { const c = Math.cos(40 / 180 * Math.PI), k = Math.sin(40 / 180 * Math.PI), x = (p.x - o0.x) * W, y = (p.y - o0.y) * HH; return { x: o0.x + (x * c - y * k) / W, y: o0.y + (x * k + y * c) / HH, z: p.z }; })] };   // the same hand, turned 40 degrees in the picture
const lp = new HP.LiveHands(who), pass = (r, n) => { lp.see(r, W, HH); for (let i = 0; i < n; i++) lp.update(1 / 60); return r2(deg(from.angleTo(lp.palm("l")))); }; let from = Q(); pass(good, 12); from = lp.palm("l").clone(); const palmTurned = [pass(good, 12), pass(tilted, 1), pass(tilted, 40), pass(nothing, 12)];
ok("!! the palm the arm is given follows the camera's the same way: a hand turned 40 degrees in the picture is part of the way there a frame later and there within two thirds of a second, and stays when the hand is lost",
    lp.has("l") && palmTurned[0] < 0.01 && palmTurned[1] > 10 && palmTurned[1] < 32 && Math.abs(palmTurned[2] - 40) < 1 && palmTurned[3] === palmTurned[2], J(palmTurned));
ok("the smoothing lets a real move through and holds back the camera's shaking: a finger that closes 90 degrees at once is nearly there within a tenth of a second, and a 2 degree shake is cut to a third or less", steps <= 6 && mean(shake) < 0.45, J({ frames: steps, shakeDeg: r2(mean(shake)) }));

// 6. laid over a body clip it moves the fingers and nothing else, and gives them back
const plain = await load(WHO), skin = []; E.scene.traverse((o) => { if (o.isSkinnedMesh) for (const b of o.skeleton.bones) if (!skin.includes(b.name)) skin.push(b.name); });
const every = (root) => new Map(skin.map((n) => { const o = node(root, n); return [n, [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()]]; })), wave = E.animations.find((a) => a.name === "RoyalWave"), mixer = new THREE.AnimationMixer(plain.scene); mixer.clipAction(wave).play();
const L = new FL.FingerLayer(E.scene).playBody(wave), on = new HP.LiveHands(who, { onTake: (s, c) => L.lay(s, c, { fade: 0 }), onLose: (s) => L.lift(s, { fade: 0 }) }), left15 = new Set(FL.fingerJoints("l")), tally = { moved: 0, off: 0, away: 0, back: 0 };
const grip = answer([{ points: gripping, side: "r" }]), point = answer([{ points: pointing, side: "r" }]), last = solver.l.solve(HP.otherHand(HP.sortHands(point, W, HH).r.dirs));   // the hand closes, then points: the character's must be where the last answer puts it
for (let i = 0; i < 90; i++) { on.see(i < 25 ? grip : i < 50 ? point : nothing, W, HH); on.update(1 / 30); L.update(1 / 30); mixer.update(1 / 30); const a = every(plain.scene), b = every(E.scene), laid = on.has("l");
    for (const [n, v] of b) { const same = v.every((x, k) => x === a.get(n)[k]); if (!left15.has(n)) { if (!same) tally.moved++; } else if (laid && i > 40 && i < 50) { const w = last[FL.fingerJoints("l").indexOf(n)]; tally.off = Math.max(tally.off, deg(node(E.scene, n).quaternion.clone().normalize().angleTo(w))); if (!same) tally.away++; } else if (i > 80 && !same) tally.back++; } }
L.dispose();
ok("!! over a moving body the camera's hand moves its 15 joints and no other, following it from one shape to the next, and the body clip's own fingers are back once it is gone", skin.length === 53 && tally.moved === 0 && tally.off < 1 && tally.away > 100 && tally.back === 0, J({ ...tally, off: +tally.off.toFixed(5) }));

// 7. the wrist: the arm is raised and the palm turned as the camera sees it. Everything is measured on the character's own joints, as someone in front of it sees them
const place = (s) => V(0.22, 1.25, s === "l" ? -0.29 : 0.29), arm = Object.fromEntries(FL.SIDES.map((s) => [s, AP.armSolver(who, s)])), fresh = await load(WHO), joint = (n) => V().setFromMatrixPosition(node(fresh.scene, n).matrixWorld);
const inView = (v) => V(-v.z, -v.y, -v.x), put3 = (s, joints) => { arm[s].names.forEach((n, i) => node(fresh.scene, n).quaternion.copy(joints[i])); fresh.scene.updateMatrixWorld(true); };   // it faces +x: its left is the viewer's right
const palmSeen = (s) => { const x = inView(joint(`middle_01_${s}`).lerp(joint(`ring_01_${s}`), 0.5).sub(joint(`hand_${s}`))), y = inView(joint(`index_01_${s}`).sub(joint(`pinky_01_${s}`))); return { long: x.normalize(), out: V().crossVectors(x, y).multiplyScalar(s === "l" ? 1 : -1).normalize() }; };
const held = { reached: 0, asked: 0, off: 0, wrist: 0, says: 0 }, angles = { roll: [0, 0], bend: [0, 0], tip: [0, 0] }, bad = [];
for (let i = 0; i < 400; i++) { const s = i % 2 ? "l" : "r", mirror = i % 4 < 2, from = mirror ? (s === "l" ? "r" : "l") : s;
    const spin = (rnd() - 0.5) * 2.4, tilt = (rnd() - 0.5) * 2, lean = (rnd() - 0.5) * 1.6, long = V(Math.sin(spin) * Math.cos(tilt), -Math.cos(spin) * Math.cos(tilt), Math.sin(tilt)), faces = V(Math.sin(lean), 0, -Math.cos(lean)); faces.addScaledVector(long, -faces.dot(long)).normalize();
    const turn = AP.palmFacing(from, long, faces), want = AP.seenFrom(mirror ? HP.mirrorTurn(turn) : turn), p = arm[s].solve(place(s), want); put3(s, p.joints); held.asked++;
    const got = palmSeen(s), as = (v) => (mirror ? V(-v.x, v.y, v.z) : v), a = deg(got.long.angleTo(as(long))), b = deg(got.out.angleTo(as(faces)));
    held.wrist = Math.max(held.wrist, joint(`hand_${s}`).distanceTo(place(s))); for (const n in angles) angles[n] = [Math.min(angles[n][0], p[n]), Math.max(angles[n][1], p[n])];
    if (p.off < 0.5) { held.reached++; held.off = Math.max(held.off, a, b); } else if (Math.max(a, b) > p.off + 0.5) held.says++;
    // measured here: the forearm folds to the front, and the hand is never bent further from it than a wrist goes
    const u = joint(`lowerarm_${s}`).sub(joint(`upperarm_${s}`)), f = joint(`hand_${s}`).sub(joint(`lowerarm_${s}`)), h = joint(`middle_01_${s}`).lerp(joint(`ring_01_${s}`), 0.5).sub(joint(`hand_${s}`)); if (deg(u.angleTo(f)) < 30 || deg(f.angleTo(h)) > 86 || joint(`lowerarm_${s}`).y > joint(`upperarm_${s}`).y + 0.12) bad.push(i); }
ok("!! the arm puts the character's palm the way the camera saw yours, to half a degree wherever an arm can, on either hand, as a mirror or not; the wrist is where it was asked to be, and where the palm cannot get that far the solver says by how much",
    held.reached > 200 && held.off < 0.6 && held.wrist < 0.001 && held.says === 0, J({ ...held, off: r2(held.off), wrist: +held.wrist.toFixed(5) }));
const within = (n) => angles[n][0] >= AP.LIMITS[n][0] - 1e-6 && angles[n][1] <= AP.LIMITS[n][1] + 1e-6, noArm = arm.r.solve(place("r"), AP.seenFrom(AP.palmFacing("r", V(0, 1, 0), V(0, 0, -1))));
ok("!! and it is an arm's pose: forearm roll, wrist bend and tip stay within their limits, the elbow is bent and not above the shoulder, and a palm held out with the fingers straight down, which no arm does here, is refused by 20 degrees or more",
    ["roll", "bend", "tip"].every(within) && bad.length === 0 && noArm.off > 20, J({ angles: Object.fromEntries(Object.entries(angles).map(([k, v]) => [k, v.map(Math.round)])), bad: bad.slice(0, 5), fingersDownShortBy: Math.round(noArm.off) }));
// what MediaPipe saw in the photographs with one hand in them: the finger or the thumb that is up in the picture is up on the character
const ups = {}; for (const [id, digit, tip] of [["pointing_up", "index", [5, 8]], ["victory", "middle", [9, 12]], ["thumb_up", "thumb", [2, 4]]]) { const p = SAMPLES.poses.find((x) => x.id === id), px = HP.handPoints(p.landmarks[0], p.width, p.height), inPicture = px[tip[1]].clone().sub(px[tip[0]]), lives = new HP.LiveHands(who, { settle: 0 }); lives.see(p, p.width, p.height); lives.update(1);
    const s = ["l", "r"].find((x) => lives.has(x)); lives.hands[s].pose.forEach((q, i) => node(fresh.scene, solver[s].joints[i]).quaternion.copy(q)); put3(s, arm[s].solve(place(s), lives.palm(s)).joints);
    const v = inView(joint(`${digit}_03_${s}`).sub(joint(`${digit}_0${digit === "thumb" ? 2 : 1}_${s}`))), flat = (x, y) => deg(Math.atan2(x, -y)); ups[id] = [flat(-inPicture.x, inPicture.y), flat(v.x, v.y)].map(Math.round); }
ok("!! in the photographs a finger, two fingers and a thumb held up are up on the character too, within 20 degrees of how the mirrored picture has them", Object.values(ups).length === 3 && Object.values(ups).every(([a, b]) => Math.abs(b) < 40 && Math.abs(a - b) < 20), J(ups));
// over a moving body, raised, held and let down again
const E2 = await load(WHO), F2 = new FL.FingerLayer(E2.scene).playBody(E2.animations.find((a) => a.name === "RoyalWave")), ra = new AP.RaisedArm(E2.scene, arm.l), three = new Set(arm.l.names), up = AP.seenFrom(AP.palmFacing("l", V(0, -1, 0), V(0, 0, -1))), away = AP.seenFrom(AP.palmFacing("l", V(0.5, -0.8, 0), V(-0.3, 0, 1)));
const m2 = new THREE.AnimationMixer(plain.scene); m2.clipAction(wave).play(); const note2 = { moved: 0, arm: 0, back: 0, wrist: 0, still: 0 }; let lastArm = null; F2.update(0.4); m2.update(0.4);
for (let i = 0; i < 150; i++) { const run = i < 60 || i > 90 ? 1 / 30 : 0; ra.before(); F2.update(run); m2.update(run); ra.weight = i < 10 || i > 120 ? 0 : Math.min(1, (i - 9) / 10); ra.after(place("l"), i < 40 ? up : away, 1 / 30); E2.scene.updateMatrixWorld(true);
    const a = every(plain.scene), b = every(E2.scene); for (const [n, v] of b) { const same = v.every((x, k) => Math.abs(x - a.get(n)[k]) < 1e-12); if (!three.has(n)) { if (!same) note2.moved++; } else if (ra.weight === 0) { if (!same) note2.back++; } else if (!same) note2.arm++; }
    if (ra.weight === 1) note2.wrist = Math.max(note2.wrist, V().setFromMatrixPosition(node(E2.scene, "hand_l").matrixWorld).distanceTo(place("l")));
    const now = arm.l.names.map((n) => node(E2.scene, n).quaternion.clone()); if (lastArm && i > 62 && i < 90) note2.still = Math.max(note2.still, ...now.map((q, k) => deg(q.angleTo(lastArm[k])))); lastArm = now; }
ok("!! over a moving body the raised arm is three joints and no other, keeps the wrist in its place while the shoulder moves under it, stays put while the body is paused, and gives the arm back exactly",
    note2.moved === 0 && note2.arm > 250 && note2.back === 0 && note2.wrist < 0.002 && note2.still < 0.5, J({ ...note2, wrist: +note2.wrist.toFixed(5), still: r2(note2.still) }));
// a palm that turns over in two seconds: nothing jumps
let jump = 0, prior = null; const rb = new AP.RaisedArm(fresh.scene, arm.r); for (let i = 0; i <= 120; i++) { const x = i / 120 * Math.PI, w = AP.seenFrom(AP.palmFacing("r", V(0, -1, 0), V(Math.sin(x), 0, -Math.cos(x)))); rb.before(); rb.weight = 1; const joints = rb.after(place("r"), w, 1 / 60).joints; if (prior) joints.forEach((q, k) => { jump = Math.max(jump, deg(q.angleTo(prior[k]))); }); prior = joints; }
ok("a palm turned right over in two seconds takes the arm with it smoothly: no joint turns more than 5 degrees in a frame", jump < 5, J({ worst: r2(jump) }));

// 7b. the arm goes where the hand goes in the picture
const spots = { beside: arm.l.place(0.765, 0.56, 0.75), other: arm.r.place(0.235, 0.56, 0.75), up: arm.l.place(0.765, 0.36, 0.75), down: arm.l.place(0.765, 0.76, 0.75), middle: arm.l.place(0.5, 0.5, 0.75), across: arm.l.place(0.2, 0.5, 0.75), edge: arm.l.place(1, 0.5, 0.75), beyond: arm.l.place(1.7, 0.5, 0.75), above: arm.l.place(0.6, -3, 0.75), top: arm.l.place(0.6, 0, 0.75), square: arm.l.place(0.765, 0.36, 1) }, R3 = arm.l.reach;
ok("!! a hand's place in the picture is a place in front of the character: beside you is beside it, up is up by the same share of the picture's width as sideways, either hand is the other's mirror image, a hand comes forward in front of the chest and stops 22 hundredths of a reach past the middle, and outside the picture is its edge",
    spots.beside.distanceTo(place("l")) < 0.01 && V(spots.other.x, spots.other.y, -spots.other.z).distanceTo(spots.beside) < 1e-9 && Math.abs(spots.up.y - spots.beside.y - 0.2 * 0.75 * 2.1 * R3) < 1e-9 && Math.abs(spots.beside.y - spots.down.y - 0.2 * 0.75 * 2.1 * R3) < 1e-9 && Math.abs(spots.beside.z - spots.edge.z - 0.235 * 2.1 * R3) < 1e-9 && spots.up.x === spots.beside.x &&
    spots.middle.x > spots.beside.x + 0.08 && spots.middle.z === 0 && Math.abs(spots.across.z - 0.22 * R3) < 1e-9 && spots.beyond.distanceTo(spots.edge) === 0 && spots.above.distanceTo(spots.top) === 0 && spots.square.y > spots.up.y, J(Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.toArray().map(r2)]))));
/** The body from the front: for every 2 cm square, how far forward and back its skin reaches; and the forearm's and hand's own skin, in their joints' frames. */
const skinOf = (scene) => { const out = {}; scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isSkinnedMesh) return; const g = o.geometry.attributes, p = V(); for (let i = 0; i < g.skinIndex.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (g.skinWeight.getComponent(i, j) > g.skinWeight.getComponent(i, k)) k = j; o.getVertexPosition(i, p); (out[o.skeleton.bones[g.skinIndex.getComponent(i, k)].name] ??= []).push(p.applyMatrix4(o.matrixWorld).clone()); } }); return out; };
const bare = await load(WHO), hide = skinOf(bare.scene), front = new Map(), square = (v) => Math.round(v.y / 0.02) + "," + Math.round(v.z / 0.02), limb = Object.fromEntries(FL.SIDES.map((s) => [s, [`lowerarm_${s}`, `hand_${s}`, ...FL.fingerJoints(s)].map((n) => { const back = node(bare.scene, n).matrixWorld.clone().invert(); return [n, (hide[n] ?? []).filter((_, i) => i % 5 === 0).map((v) => v.clone().applyMatrix4(back))]; })]));
for (const n in hide) if (/^(spine|neck|head|pelvis|thigh)/.test(n)) for (const v of hide[n]) { const k = square(v), b = front.get(k) ?? [9, -9]; front.set(k, [Math.min(b[0], v.x), Math.max(b[1], v.x)]); }
const clear = { l: [0, 0], r: [0, 0] }, v7 = V(), WAYS = [[[0, -1, 0], [0, 0, -1]], [[0, -1, 0], [0, 0, 1]], [[0, -1, 0], [-1, 0, 0]], [[-1, 0, 0], [0, 0, -1]], [[0.5, -0.8, 0], [0, 0, -1]], [[-0.5, -0.8, 0], [0, 0, -1]]]; let inBody = 0, tried = 0;
for (const s of FL.SIDES) for (const [long, faces] of WAYS) for (let u = 0.05; u < 1; u += 0.1) for (let w = 0.15; w < 0.9; w += 0.14) { const k = s === "l" ? 1 : -1, p = arm[s].solve(arm[s].place(s === "l" ? u : 1 - u, w, 0.75), AP.seenFrom(AP.palmFacing(s, V(k * long[0], long[1], long[2]), V(k * faces[0], faces[1], faces[2])))); arm[s].names.forEach((n, i) => node(bare.scene, n).quaternion.copy(p.joints[i])); bare.scene.updateMatrixWorld(true);
    let deep = 0; for (const [n, pts] of limb[s]) { const m = node(bare.scene, n).matrixWorld; for (const q of pts) { const b = front.get(square(v7.copy(q).applyMatrix4(m))); if (b) deep = Math.max(deep, v7.x >= (b[0] + b[1]) / 2 ? b[1] - v7.x : v7.x - b[0]); } } clear[s][0] = Math.max(clear[s][0], deep); if (deep > 0.01) clear[s][1]++; tried++; }
ok("!! wherever in the picture the hand goes, the forearm and hand stay out of the body: held six ways at 60 places, on either side, their skin is a centimetre inside it in no more than 4 of 720, and never 6 centimetres", tried === 720 && clear.l[1] + clear.r[1] <= 4 && Math.max(clear.l[0], clear.r[0]) < 0.06 && front.size > 300, J({ tried, deepestCm: [r2(clear.l[0] * 100), r2(clear.r[0] * 100)], over: [clear.l[1], clear.r[1]] }));
const palmUp = SAMPLES.poses.find((x) => x.id === "victory"), moved = (dx, dy, shake = 0) => ({ landmarks: palmUp.landmarks.map((l) => l.map(([x, y, z]) => [x + dx + shake * (rnd() - 0.5), y + dy + shake * (rnd() - 0.5), z])), handedness: palmUp.handedness }), Lp = new HP.LiveHands(who, { settle: 0 }), show = (dx, dy, n, shake) => { const path = []; for (let i = 0; i < n; i++) { Lp.see(moved(dx, dy, shake), palmUp.width, palmUp.height); Lp.update(1 / 30); path.push(Lp.place(sp).clone()); } return path; }, sp = (() => { const l = new HP.LiveHands(who, { settle: 0 }); l.see(palmUp, palmUp.width, palmUp.height); l.update(1); return FL.SIDES.find((s) => l.has(s)); })();
const w0 = palmUp.landmarks[0][0], ratio = palmUp.height / palmUp.width, seen0 = show(0, 0, 1)[0], turn0 = Lp.palm(sp).clone(), fing0 = Lp.hands[sp].pose.map((q) => q.clone()), from0 = Lp.from(sp), went = show(-0.2, 0.1, 30), end0 = arm[sp].place(1 - (w0[0] - 0.2), w0[1] + 0.1, ratio), quiet = show(-0.2, 0.1, 60, 0.008), spread = Math.max(...quiet.map((v) => v.distanceTo(end0)));
const same0 = deg(Lp.palm(sp).angleTo(turn0)) < 3 && Lp.hands[sp].pose.every((q, i) => deg(q.angleTo(fing0[i])) < 6), Ln = new HP.LiveHands(who, { settle: 0, mirror: false }); Ln.see(moved(0, 0), palmUp.width, palmUp.height); Ln.update(1); const so = sp === "l" ? "r" : "l", plainAt = Ln.place(so).distanceTo(arm[so].place(w0[0], w0[1], ratio));
Lp.see({ landmarks: [] }, 1, 1); Lp.update(1 / 30); const lost0 = Lp.place(sp).distanceTo(end0) < 0.02 && Lp.from(sp) === null;
ok("!! and the live hands say where: at once where the hand is when it takes over, then after it, there in a second, with a camera's shake held under a centimetre; the palm and the fingers do not change because the hand has moved; without the mirror it is the other way about; a lost hand stays where it was",
    seen0.distanceTo(arm[sp].place(1 - w0[0], w0[1], ratio)) < 1e-9 && from0 === 0 && went[0].distanceTo(end0) > 0.1 && went[29].distanceTo(end0) < 0.005 && went.every((v, i) => i === 0 || v.distanceTo(end0) <= went[i - 1].distanceTo(end0) + 1e-12) && spread < 0.01 && same0 && plainAt < 1e-9 && lost0, J({ start: r2(seen0.distanceTo(end0) * 100), afterASecondCm: +(went[29].distanceTo(end0) * 100).toFixed(3), shakeCm: r2(spread * 100), same0, plainAt, lost0 }));
let quick = 0, prior2 = null; const rc = new AP.RaisedArm(fresh.scene, arm.l), toViewer = AP.seenFrom(AP.palmFacing("l", V(0, -1, 0), V(0, 0, -1))); for (let i = 0; i <= 60; i++) { const x = (1 - Math.cos(i / 60 * Math.PI)) / 2; rc.before(); rc.weight = 1; const joints = rc.after(arm.l.place(0.95 - 0.8 * x, 0.75 - 0.5 * x, 0.75), toViewer, 1 / 60).joints; if (prior2) joints.forEach((q, k) => { quick = Math.max(quick, deg(q.angleTo(prior2[k]))); }); prior2 = joints; }
ok("a hand that crosses the whole picture in a second takes the arm with it smoothly: no joint turns more than 8 degrees in a frame", quick < 8, J({ worst: r2(quick) }));

// 8. the address MediaPipe is loaded from. Both trackers once carried "[email" "protected]" where the package and version belong, and no camera page could start
const { MediaPipeHandTracker } = await import("../../face/MediaPipeHandTracker.js"), { MediaPipeFaceTracker } = await import("../../face/MediaPipeFaceTracker.js"), PIN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision" + "@0.10.21";
const hurt = "[email" + String.fromCharCode(160) + "protected]", hurt2 = "[email" + " protected]", files = execFileSync("git", ["ls-files", "*.js", "*.mjs", "*.html"], { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((f) => f && !f.startsWith("vendor/") && fs.existsSync(path.join(ENG, f)));
const damaged = files.filter((f) => { const t = rd(f); return t.includes(hurt) || t.includes(hurt2); });
ok("!! both camera trackers load the MediaPipe that was tried here, by package and version, and no script or page carries an address a mail filter has rewritten",
    new MediaPipeHandTracker().opts.cdnBase === PIN && new MediaPipeFaceTracker().opts.cdnBase === PIN && files.length > 1000 && damaged.length === 0, J({ files: files.length, damaged }));

// 9. the page: sample hands, and the camera path with the tracker's own start and stop, a canvas for a camera and a stand-in for MediaPipe
const SCRIPT = `async (fist) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:900px;border:0"; f.src = "/finger-layer.html?shot&t=1.6&body=RoyalWave&hand=&view=l"; document.body.appendChild(f);
  const $ = (id) => f.contentDocument.getElementById(id), text = (id) => $(id).textContent, until = async (what, ok, ms = 20000) => { const end = Date.now() + ms; while (!ok()) { if (Date.now() > end) throw new Error("never: " + what + " | " + text("live") + " | " + text("state")); await wait(40); } };
  await until("ready", () => f.contentDocument.body && f.contentDocument.body.dataset.ready, 60000); await wait(300);
  const shot = () => { const o = document.createElement("canvas"); o.width = o.height = 150; const g = o.getContext("2d"); g.drawImage(f.contentDocument.querySelector("#stage canvas"), 0, 0, 150, 150); return g.getImageData(0, 0, 150, 150).data; };
  const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  const own = shot(); out.before = [text("live"), text("state"), text("cam")];
  $("demo").click(); await until("a sample", () => /^15 finger/.test(text("state"))); await wait(900); out.sample = [text("live"), text("state")]; const s1 = shot(); out.moved = differ(own, s1);
  $("wrist").click(); await wait(900); out.flat = [text("state"), differ(own, shot())]; const f1 = shot(); $("wrist").click(); await wait(900); out.raised = [text("state"), differ(f1, shot())];
  $("mirror").click(); await until("the other hand", () => /^15 finger/.test(text("state"))); await wait(900); out.right = differ(own, shot()); $("mirror").click(); await until("back", () => /^15 finger/.test(text("state")));
  $("demo").click(); await wait(900); out.stopped = [text("live"), text("state"), differ(own, shot())];
  const w = f.contentWindow, T = (await w.eval('import("/face/MediaPipeHandTracker.js")')).MediaPipeHandTracker, start = T.prototype.start, tracks = []; let slow = 0; w.__answer = fist; w.__closed = 0;
  const fake = "export const FilesetResolver={forVisionTasks:async(u)=>u};export const HandLandmarker={createFromOptions:async(v,o)=>({detectForVideo:()=>globalThis.__answer,close(){globalThis.__closed++;}})};//";
  T.prototype.start = function () { this.opts.cdnBase = "data:text/javascript," + encodeURIComponent(fake) + "//"; return start.call(this); };
  const camera = (make) => Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: make } });
  camera(async () => { throw new w.DOMException("no", "NotAllowedError"); }); $("cam").click(); await until("refused", () => /not allowed/.test(text("live"))); out.refused = [text("cam"), f.contentDocument.querySelectorAll("video").length];
  camera(async () => { throw new w.DOMException("no", "NotFoundError"); }); $("cam").click(); await until("no camera", () => /No camera/.test(text("live")));
  const c = f.contentDocument.createElement("canvas"); c.width = 480; c.height = 240; const g = c.getContext("2d"); let n = 0; const paint = setInterval(() => { g.fillStyle = n++ % 2 ? "#345" : "#543"; g.fillRect(0, 0, 480, 240); }, 40);
  camera(async () => { await wait(slow); const s = c.captureStream(30); tracks.push(...s.getTracks()); return s; });
  $("cam").click(); await until("the camera's hand", () => /^15 finger joints and the arm follow your hand/.test(text("state"))); await wait(900); out.cam = [text("live"), text("state"), text("cam")]; out.camMoved = differ(own, shot()); out.asSample = differ(s1, shot());
  w.__answer = { ...fist, landmarks: fist.landmarks.map((l) => l.map((p) => ({ ...p, x: p.x - 0.15 }))) }; await wait(900); out.moved2 = differ(s1, shot()); w.__answer = fist; await wait(2600); out.back2 = differ(s1, shot());
  const held = shot(); $("hand").value = "Point"; $("hand").dispatchEvent(new Event("change")); await wait(400); out.over = [text("state"), differ(held, shot())];
  const pre = [...f.contentDocument.querySelectorAll("canvas")].find((x) => !$("stage").contains(x)); out.preview = pre ? [pre.style.left, pre.style.right] : null;
  $("cam").click(); await wait(900); out.under = [text("state"), differ(held, shot())]; $("hand").value = ""; $("hand").dispatchEvent(new Event("change")); await wait(400); out.off = [text("live"), text("state"), text("cam"), f.contentDocument.querySelectorAll("video").length, f.contentDocument.querySelectorAll("canvas").length, tracks.map((t) => t.readyState).join(), w.__closed, differ(own, shot())];
  slow = 300; $("cam").click(); await wait(100); $("cam").click(); await wait(900); out.early = [text("live"), text("cam"), f.contentDocument.querySelectorAll("video").length, tracks.map((t) => t.readyState).join()];
  clearInterval(paint); return out; }`;
// the camera's picture is twice as wide as high and the fist's was nearly square: the same fist in the same place only if the page asks for the picture's size
const fist = SAMPLES.poses.find((p) => p.id === "fist"), rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { landmarks: fist.landmarks.map((l) => l.map(([x, y, z]) => ({ x: l[0][0] + (x - l[0][0]) * fist.width / 480, y: 0.5 + (l[0][1] - 0.5) * (fist.height / fist.width) / 0.5 + (y - l[0][1]) * fist.height / 240, z: z * fist.width / 480 }))), handedness: fist.handedness }, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors }), OWN = "All 53 joints follow Royal Wave.", MOVING = "Moving the character's left hand.", ARM = "15 finger joints and the arm follow the sample hand; the other 35 follow Royal Wave.";
    ok("!! the page plays the sample hands without a camera: they move the hand in view and raise its arm, or leave the arm alone when that box is off, or move the other hand when it is not a mirror; stopping gives the body clip all of it back",
        rr.ok && (rr.pageErrors || []).length === 2 && rr.pageErrors.every((e) => /webcam denied or unavailable: no$/.test(e)) && J(x.before) === J(["", OWN, "Use my camera"]) && /^A fist: /.test(x.sample?.[0] || "") && x.sample[1] === ARM && x.moved > 200 && x.flat?.[0] === "15 finger joints follow the sample hand; the other 38 follow Royal Wave." && x.flat[1] > 200 && x.raised?.[0] === ARM && x.raised[1] > 200 && x.right === 0 && J(x.stopped) === J(["", OWN, 0]), note);
    ok("!! the page follows a camera through the tracker's own start: says so when it is refused or missing, moves the hand, and the arm when the hand moves in the picture, and keeps it when a motion is chosen for the rest, shows the preview clear of the panel; stopping, or stopping while it loads, lets go of the camera",
        J(x.refused) === J(["Use my camera", 0]) && J(x.cam) === J([MOVING, "15 finger joints and the arm follow your hand; the other 35 follow Royal Wave.", "Stop the camera"]) && x.camMoved > 200 && x.asSample < 20 && x.moved2 > 200 && x.back2 < 20 && J(x.preview) === J(["16px", ""]) &&
        J(x.over) === J(["15 finger joints and the arm follow your hand; 15 follow Point to a landmark; the other 20 follow Royal Wave.", 0]) && x.under?.[0] === "30 finger joints follow Point to a landmark; the other 23 follow Royal Wave." && x.under[1] > 200 &&
        J(x.off) === J(["", OWN, "Use my camera", 0, 1, "ended", 1, 0]) && J(x.early) === J(["", "Use my camera", 0, "ended,ended"])); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
