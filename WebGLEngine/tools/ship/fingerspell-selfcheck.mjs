// WebGLEngine/tools/ship/fingerspell-selfcheck.mjs -- 2026-12-23
//
// The gate for a character that fingerspells: render/fingerspell.mjs and fingerspell.html. The arm that carries the hand is render/armPose.mjs, whose own rows are in
// handPose-selfcheck.mjs. Run: node tools/ship/fingerspell-selfcheck.mjs (about 8 seconds; one headless page; no network).
// Every row about a letter is measured on the character's own joints after the pose is put on it, as someone facing it sees them, not on the module's numbers.
// NOT CHECKED HERE, and nowhere else: whether a fluent signer finds these letters right.
// SABOTAGED 2026-12-23, 29 ways, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes. F17 and F23 passed at
// first: nothing measured that the arm hangs at rest, nor that the Left button changes the picture. Both rows were tightened and both are red now. F11 also turned the
// letter buttons red once, by the clock: the row could look at Z while it rests between two drawings. It looks for longer now.
//   F1  H gets I's fingers                                   -> 3 red (straight fingers, how it is held, the classifier)
//   F2  fingers are moved apart, so R is not crossed         -> 1 red (what tells letters apart)
//   F3  the left hand gets the right hand's shape            -> 5 red (every row about a letter)
//   F4  the left hand is turned like the right               -> 3 red (how it is held, the classifier, the sentence)
//   F5  T and N change places                                -> 2 red (what tells letters apart, the classifier)
//   F6  A's thumb goes across the fist                       -> 2 red (the same two)
//   F7  J hooks to the signer's right                        -> 1 red (J and Z)
//   F8  Z is printed for the viewer, not the signer          -> 1 red (J and Z)
//   F9  a double letter is not slid                          -> 1 red (the timing)
//   F10 no pause between words                               -> 1 red (the timing)
//   F11 the first letter is held no longer                   -> 1 red (the timing)
//   F12 letters change at once                               -> 1 red (the sentence)
//   F13 what is left out is not told                         -> 2 red (the timing, the page)
//   F14 accents are not dropped                              -> 1 red (the timing)
//   F15 Q is held like G                                     -> 1 red (how it is held)
//   F16 G is held palm out                                   -> 1 red (how it is held)
//   F17 the arm stays up at the end                          -> 1 red (the sentence)
//   F18 the rate is not used                                 -> 2 red (the timing, the sentence)
//   F19 K's thumb is off the finger                          -> 1 red (what tells letters apart)
//   F20 M without its third finger over the thumb            -> 2 red (fingers through each other, the classifier)
//   F21 the classifier's K and V change places               -> 1 red (the classifier)
//   F22 the lit letter stays at the first                    -> 1 red (the page)
//   F23 the Left button does nothing                         -> 1 red (the buttons)
//   F24 the time in the address is ignored                   -> 1 red (the page)
//   F25 the page no longer says nobody has checked it        -> 1 red (the page)
//   F26 Z does not move on its button                        -> 1 red (the buttons)
//   F27 the thumb goes through the finger in G               -> 1 red (fingers through each other)
//   F28 the elbow is not chosen but hangs                    -> 2 red (how it is held, the classifier)
//   F29 the page asks another site for something             -> 1 red (the page)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { gateReport } from "./gateReport.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, rd = (f) => fs.readFileSync(path.join(ENG, f));
const THREE_URL = pathToFileURL(path.join(ENG, "vendor/three/three.module.js")).href;
registerHooks({ resolve: (s, c, next) => (s === "three" ? { url: THREE_URL, shortCircuit: true } : next(s, c)) });   // the page's import map, for Node
globalThis.self ??= globalThis;   // GLTFLoader reads self.URL
const THREE = await import(THREE_URL), FL = await import("../../render/fingerLayer.mjs"), HP = await import("../../render/handPose.mjs"), FS = await import("../../render/fingerspell.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js");
const { resolve } = await import("../../vendor/handcraft/retarget/adapter.js"), { measure } = await import("../../vendor/handcraft/retarget/fit.js");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const deg = (r) => r * 180 / Math.PI, r2 = (x) => +x.toFixed(2), V = (...a) => new THREE.Vector3(...a);

const bytes = rd("vendor/emotes/pack/Emotes.glb"), load = () => new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), ""), E = await load(), who = FL.unpack(bytes), READER = JSON.parse(rd("tools/ship/fingerspellReader.json"));
const root = E.scene, spell = Object.fromEntries(FL.SIDES.map((s) => [s, new FS.Speller(who, s)])), DIGIT = { I: "index", M: "middle", R: "ring", P: "pinky", T: "thumb" }, LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], MOVING = ["J", "Z"];
const at = (n) => V().setFromMatrixPosition(root.getObjectByName(n).matrixWorld), inView = (v) => V(-v.z, -v.y, -v.x);   // it faces +x: x to the viewer's right, y down, z away
/** The hand as it stands: MediaPipe's 21 points as the viewer sees them, in metres, and every bone as a rod in the palm's frame, in palm widths, a left hand mirrored. */
function read(s) {
    root.updateMatrixWorld(true); const pts = [inView(at(`hand_${s}`))]; for (const d of ["thumb", "index", "middle", "ring", "pinky"]) { for (const k of [1, 2, 3]) pts.push(inView(at(`${d}_0${k}_${s}`))); pts.push(inView(V(0.02, 0, 0).applyMatrix4(root.getObjectByName(`${d}_03_${s}`).matrixWorld))); }
    const w = pts[5].distanceTo(pts[17]), k = s === "l" ? -1 : 1, x = pts[9].clone().lerp(pts[13], 0.5).sub(pts[0]).normalize(), z = V().crossVectors(x, pts[5].clone().sub(pts[17])).normalize(), y = V().crossVectors(z, x), own = (p) => { const v = p.clone().sub(pts[0]).divideScalar(w); return V(v.dot(x), v.dot(y), k * v.dot(z)); };
    const first = { T: 1, I: 5, M: 9, R: 13, P: 17 }, rod = {}; for (const d in first) for (const n of [1, 2, 3]) rod[d + n] = { a: own(pts[first[d] + n - 1]), b: own(pts[first[d] + n]), r: radius[s][d + n] };
    return { pts, long: x, out: z.clone().multiplyScalar(-k), rod, tip: Object.fromEntries(Object.keys(first).map((d) => [d, rod[d + 3].b])) };
}
const radius = Object.fromEntries(FL.SIDES.map((s) => { const m = measure(who, resolve(who, s)); return [s, Object.fromEntries(["I", "M", "R", "P", "T"].flatMap((d, i) => [1, 2, 3].map((n) => [d + n, m.shafts[i * 3 + n].radius / m.width])))]; }));
/** How far apart two rods are, less than 0 when they pass through each other. */
function gap(p, q) {
    const d1 = p.b.clone().sub(p.a), d2 = q.b.clone().sub(q.a), r = p.a.clone().sub(q.a), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b, c01 = (x) => Math.min(1, Math.max(0, x));
    let s = den > 1e-9 ? c01((b * f - c * e) / den) : 0, t = (b * s + f) / e; if (t < 0) { t = 0; s = c01(-c / a); } else if (t > 1) { t = 1; s = c01((b - c) / a); }
    return p.a.clone().addScaledVector(d1, s).distanceTo(q.a.clone().addScaledVector(d2, t)) - p.r - q.r;
}
const hands = {}; for (const s of FL.SIDES) for (const l of LETTERS) { const sp = spell[s].say(l, { rate: 1 }), p = sp.at(sp.marks[0].arrive); sp.show(root, p); hands[l + s] = { ...read(s), letter: p.letter }; }
const each = (f) => LETTERS.flatMap((l) => FL.SIDES.filter((s) => !f(hands[l + s], l, s)).map((s) => l + s)), bendOf = (h, d, n) => deg(h.rod[d + n].b.clone().sub(h.rod[d + n].a).angleTo(h.rod[d + (n + 1)].b.clone().sub(h.rod[d + (n + 1)].a)));

// 1. the fingers that stand and the fingers that are folded, letter by letter, from Wikipedia's chart of the alphabet
const UP = { A: "", B: "IMRP", C: "", D: "I", E: "", F: "MRP", G: "I", H: "IM", I: "P", J: "P", K: "IM", L: "I", M: "", N: "", O: "", P: "IM", Q: "I", R: "IM", S: "", T: "", U: "IM", V: "IM", W: "IMR", X: "", Y: "P", Z: "I" };
const outer = (h, d) => bendOf(h, d, 1) + bendOf(h, d, 2), wrongUp = each((h, l) => [..."IMRP"].every((d) => (UP[l].includes(d) ? outer(h, d) < 25 : outer(h, d) > 40)));
ok("!! every letter, on either hand, keeps straight the fingers the chart has straight and bends the others", LETTERS.length === 26 && wrongUp.length === 0, J({ wrong: wrongUp, bend: Object.fromEntries(["B", "C", "O", "X"].map((l) => [l, [..."IMRP"].map((d) => Math.round(outer(hands[l + "r"], d)))])) }));

// 2. what tells apart letters whose fingers are alike: where the thumb is, and how two straight fingers lie
const mid = (r) => r.a.clone().lerp(r.b, 0.5), between = (h, a, b) => { const p = mid(h.rod[a + 2]).y, q = mid(h.rod[b + 2]).y; return h.tip.T.y < p && h.tip.T.y > q; }, touch = (h, ...pairs) => pairs.some(([a, b]) => gap(h.rod[a], h.rod[b]) < 0.06);
const under = (h, d) => mid(h.rod[d + 2]).z < mid(h.rod.T3).z, KNOWN = {   // z is out of the back of the hand: a finger over the thumb has less
    A: (h) => touch(h, ["T3", "I2"], ["T3", "I1"]) && h.tip.T.y > mid(h.rod.I2).y && h.rod.T3.b.x - h.rod.T3.a.x > 0.2, S: (h) => touch(h, ["T3", "I2"], ["T3", "M2"], ["T3", "I3"], ["T3", "M3"]) && !under(h, "I") && !under(h, "M") && h.tip.T.y < mid(h.rod.I2).y,
    T: (h) => between(h, "I", "M") && under(h, "I"), N: (h) => between(h, "M", "R") && under(h, "I") && under(h, "M"), M: (h) => between(h, "R", "P") && ["I", "M", "R"].every((d) => under(h, d)), E: (h) => touch(h, ["T3", "I3"], ["T3", "M3"]),
    B: (h) => h.tip.T.y < h.rod.I1.a.y && h.tip.T.x < 1.3, D: (h) => touch(h, ["T3", "M3"], ["T3", "M2"]), F: (h) => touch(h, ["T3", "I3"]), O: (h) => touch(h, ["T3", "I3"], ["T3", "M3"]), C: (h) => gap(h.rod.T3, h.rod.I3) > 0.4, K: (h) => touch(h, ["T3", "M1"], ["T3", "M2"]) && gap(h.rod.I3, h.rod.M3) > 0.3, P: (h) => touch(h, ["T3", "M1"], ["T3", "M2"]),
    L: (h) => h.tip.T.y > h.rod.I1.a.y + 0.5, Y: (h) => h.tip.T.y > h.rod.I1.a.y + 0.5 && h.tip.P.y < h.rod.P1.a.y - 0.15, U: (h) => gap(h.rod.I3, h.rod.M3) < 0.1, H: (h) => gap(h.rod.I3, h.rod.M3) < 0.1, V: (h) => gap(h.rod.I3, h.rod.M3) > 0.3, W: (h) => gap(h.rod.I3, h.rod.M3) > 0.1 && gap(h.rod.M3, h.rod.R3) > 0.1,
    R: (h) => h.tip.I.y < h.tip.M.y - 0.15 && mid(h.rod.I3).z < mid(h.rod.M3).z && touch(h, ["I2", "M2"], ["I2", "M3"], ["I3", "M2"]), X: (h) => h.rod.I1.b.x - h.rod.I1.a.x > 0.4 && bendOf(h, "I", 1) > 60 && h.tip.I.x > h.tip.M.x + 0.2, G: (h) => gap(h.rod.T3, h.rod.I3) > 0.15, Q: (h) => gap(h.rod.T3, h.rod.I3) > 0.15 && gap(h.rod.T3, h.rod.I2) > 0.1, I: (h) => touch(h, ["T3", "I2"], ["T3", "M2"], ["T3", "I3"], ["T3", "M3"]), Z: (h) => touch(h, ["T3", "M2"], ["T3", "M3"]) };
const wrongKnown = each((h, l) => (KNOWN[l === "J" ? "I" : l])(h));
ok("!! and what tells apart letters whose fingers are alike: the thumb beside the fist (A), across it (S), under one, two or three fingers (T, N, M), touching (D, E, F, O, K) or held off (C, G, Q, L, Y); two fingers together (U), apart (V) or crossed (R); a hook (X)",
    wrongKnown.length === 0, J({ wrong: wrongKnown }));
const worst = { g: 1 }; for (const [id, h] of Object.entries(hands)) { const n = Object.keys(h.rod); n.forEach((a, i) => n.slice(i + 1).forEach((b) => { if (a[0] === b[0] || (a[1] === "1" && b[1] === "1" && a[0] !== "T" && b[0] !== "T")) return; const g = gap(h.rod[a], h.rod[b]); if (g < worst.g) Object.assign(worst, { g, id, pair: a + "-" + b }); })); }
ok("no finger passes through another on this character's hand: the deepest any two bones meet, over all 26 letters and both hands, is a twentieth of the palm's width", worst.g > -0.05, J({ ...worst, g: r2(worst.g) }));

// 3. how each letter is held, as the viewer sees it; the left hand is the mirror image
const flip = (v, s) => (s === "l" ? V(-v.x, v.y, v.z) : v), dir = (h, s, a, b) => flip(h.pts[b].clone().sub(h.pts[a]).normalize(), s), heldWrong = each((h, l, s) => { const long = flip(h.long.clone(), s), out = flip(h.out.clone(), s), up = deg(long.angleTo(V(0, -1, 0))), toMe = deg(out.angleTo(V(0, 0, -1)));
    if ("GH".includes(l)) { const f = dir(h, s, 5, 8); return f.x > 0.7 && Math.abs(f.y) < 0.45 && out.z > 0.5; }   // sideways, across the body, the palm toward the signer
    if (l === "P") return out.y > 0.6 && dir(h, s, 9, 12).y > 0.6; if (l === "Q") return out.y > 0.6 && dir(h, s, 5, 8).y > 0.6; if ("CO".includes(l)) return up < 12 && out.x > 0.5 && out.z < -0.5; if (l === "Z") return up < 35 && toMe < 40; return up < 3 && toMe < 14; });
let mirrored = 0; for (const l of LETTERS) hands[l + "r"].pts.forEach((p, i) => { mirrored = Math.max(mirrored, flip(hands[l + "l"].pts[i].clone(), "l").distanceTo(p)); });
ok("!! each letter is held the way it is made: most upright with the palm to the viewer, C and O turned part way in, G and H across the body with the palm to the signer, P and Q pointing down; the left hand is the right one's mirror image to a millimetre",
    heldWrong.length === 0 && mirrored < 0.001, J({ wrong: heldWrong, mirrorMm: r2(mirrored * 1000) }));

// 4. a classifier taught people's recordings of the alphabet reads the letters off the character's joints
const features = (h, s) => { const raw = h.pts.map((p) => flip(p.clone(), s)), d = HP.boneDirections(raw), q = HP.palmTurn(raw); return [...d.flatMap((v) => v.toArray()), ...V(1, 0, 0).applyQuaternion(q).toArray(), ...V(0, 0, -1).applyQuaternion(q).toArray()]; };
const scores = (v) => LETTERS.map((l) => [READER.weights[l].reduce((a, w, i) => a + w * (i < v.length ? v[i] : 1), 0), l]).sort((a, b) => b[0] - a[0]), name = (v) => scores(v)[0][1];
const people = READER.kept.map(({ letter, points }) => { const side = (m) => { const p = HP.handPoints(points.map(([x, y, z]) => [m * x, y, z]), 1, 0.75), d = HP.boneDirections(p); let b = 0; for (let f = 0; f < 4; f++) for (const k of [0, 1]) b -= V().crossVectors(d[f * 3 + k], d[f * 3 + k + 1]).y; return { p, b }; }, a = side(1), h = a.b > 0 ? side(-1) : a; return [letter, name(features({ pts: h.p }, "r"))]; });
const said = Object.fromEntries(FL.SIDES.map((s) => [s, LETTERS.map((l) => name(features(hands[l + s], s))).join("")])), wantSaid = LETTERS.map((l) => ({ J: "I", Z: "D" }[l] ?? l)).join(""), right = people.filter(([a, b]) => a === b).length;
ok("!! a classifier taught 2,070 recordings of people's hands names all 24 letters that stand still, on either hand, and takes J, before it moves, for I and Z for D; of 52 people's hands it was never shown it names 47", people.length === 52 && right === 47 && said.r === wantSaid && said.l === wantSaid, J({ people: `${right}/52`, said }));

// kept as this gate's report (written only under SWEK_GATE_REPORT=1), for whoever looks at a letter next: the lead is how clearly the classifier told it from the next one
gateReport("tools/ship/fingerspell-selfcheck.mjs").table("the right hand's 26 letters, read off the character's joints", ["letter", "index bend, degrees", "middle bend", "ring bend", "little bend", "the classifier says", "lead over the next letter"],
    LETTERS.map((l) => { const h = hands[l + "r"], [a, b] = scores(features(h, "r")); return [l, ...[..."IMRP"].map((d) => Math.round(outer(h, d))), a[1], r2(a[0] - b[0])]; })).table("people's hands the classifier was never shown", ["what", "hands"], [["shown", people.length], ["named right", right]])
    .skip("a fluent signer's opinion", "nobody has been asked yet").write();

// 5. J and Z are drawn with a fingertip. The signer sees the printed letter; the viewer sees it mirrored
const trail = (l, s) => { const sp = spell[s].say(l, { rate: 1 }), m = sp.marks[0], out = []; for (let i = 0; i <= 60; i++) { sp.show(root, sp.at(m.arrive + (m.leave - m.arrive) * i / 60 * 0.99999)); root.updateMatrixWorld(true); const p = inView(V(0.02, 0, 0).applyMatrix4(root.getObjectByName(`${l === "J" ? "pinky" : "index"}_03_${s}`).matrixWorld)); out.push([-p.x * 100 * (s === "l" ? -1 : 1), p.y * 100]); } return out.map(([x, y]) => [x - out[0][0], y - out[0][1]]); };   // in cm as a right-handed signer sees it, y down
const drawn = {}, good = {}; for (const s of FL.SIDES) { const j = trail("J", s), z = trail("Z", s), low = j.reduce((a, p, i) => (p[1] > j[a][1] ? i : a), 0), end = j.at(-1), corner = (f) => z.reduce((a, p, i) => (f(p) > f(z[a]) ? i : a), 0), a = corner((p) => p[0] - p[1]), b = corner((p) => p[1] - p[0]), e = z.at(-1);
    drawn[s] = { J: [j[low], end].map((p) => p.map(r2)), Z: [z[a], z[b], e].map((p) => p.map(r2)) };
    good[s] = j[low][1] > 11 && Math.max(...j.slice(0, Math.floor(low * 0.7)).map((p) => Math.abs(p[0]))) < 1.5 && end[0] < -6 && end[1] < j[low][1] - 2 &&   // down, round to the signer's left, and up
        a < b && z[a][0] > 8 && Math.abs(z[a][1]) < 1.5 && z[b][1] > 7.5 && Math.abs(z[b][0]) < 1.5 && e[0] > 8 && e[1] > 7.5; }   // across to the right, down and back to the left, across again
ok("!! J and Z are drawn: the little finger goes straight down and hooks to the signer's left, the index finger makes three strokes, and a right-handed signer sees both as they are printed; the left hand draws the mirror image", good.r && good.l, J(drawn));

// 6. the timing
const sp = spell.r, gaps = () => sp.marks.slice(1).map((m, i) => r2(m.arrive - sp.marks[i].arrive)); sp.say("Ada Bell", { rate: 2 }); const time = { letters: sp.marks.map((m) => m.letter).join(""), gaps: gaps(), stay: sp.marks.map((m) => r2(m.leave - m.arrive)), slid: sp.marks.map((m) => m.slid).join("") };
const slideAt = (i) => { sp.show(root, sp.at(sp.marks[i].arrive)); root.updateMatrixWorld(true); return at("hand_r").z; }, slide = r2((slideAt(6) - slideAt(5)) * 100); sp.say("JAZ", { rate: 4 }); const slow = sp.marks.map((m) => r2(m.leave - m.arrive));
sp.say("Zo\u00eb, 24!"); const odd = [sp.marks.map((m) => m.letter).join(""), sp.skipped.join("")]; sp.say(" 7 "); const nothing = [sp.marks.length, sp.duration, sp.at(3).letter];
ok("!! the timing: two letters a second at rate 2, the first of a word held longer, a pause between words, a double letter slid 3 cm outward; J and Z take the half second they need; accents are dropped, and digits and marks are reported, not spelled",
    time.letters === "ADABELL" && J(time.gaps) === J([0.67, 0.5, 0.85, 0.67, 0.5, 0.5]) && time.stay[0] > time.stay[1] && time.slid === "0000001" && slide > 2.9 && slide < 3.1 && slow[0] >= 0.5 && slow[2] >= 0.5 && slow[1] < 0.15 && J(odd) === J(["ZOE", ",24!"]) && J(nothing) === J([0, 0, null]), J({ ...time, slide, slow, odd, nothing }));

// 7. nothing jumps, the arm comes up and goes down, and the rest of the body is left alone
const text = "The quick brown fox jumps over the lazy dog", all = []; root.traverse((o) => { if (o.isBone) all.push(o); }); const keep = Object.fromEntries(FL.SIDES.map((s) => { spell[s].say(""); spell[s].show(root, spell[s].at(0)); return [s, spell[s].at(0).joints]; })), before = new Map(all.map((o) => [o.name, o.quaternion.toArray()]));
const steps = {}; for (const [s, rate] of [["r", 1.5], ["l", 3]]) { const q = spell[s].say(text, { rate }), mine = new Set(q.names), moved = new Set(); let was = null, most = 0, spelled = ""; for (let t = 0; t <= q.duration + 0.05; t += 1 / 60) { const p = q.at(t); q.show(root, p); if (was) p.joints.forEach((x, i) => { most = Math.max(most, deg(x.angleTo(was[i]))); }); was = p.joints; if (p.letter && p.index !== steps.last) { spelled += p.letter; steps.last = p.index; } for (const o of all) if (!mine.has(o.name) && before.get(o.name).some((v, i) => v !== o.quaternion.toArray()[i])) moved.add(o.name); }
    const twice = q.at(2.345).joints.every((x, i) => x.equals(q.at(2.345).joints[i])), down = was.every((x, i) => deg(x.angleTo(keep[s][i])) < 0.01), low = r2((q.show(root, q.at(0)), root.updateMatrixWorld(true), at(`hand_${s}`).y)); q.show(root, q.at(q.marks[0].arrive)); root.updateMatrixWorld(true); const high = r2(at(`hand_${s}`).y); q.show(root, q.at(0)); steps[s] = { most: r2(most), spelled: spelled === text.replaceAll(" ", "").toUpperCase(), others: moved.size, joints: mine.size, twice, down, wristHeight: [low, high] }; delete steps.last; }
ok("!! a whole sentence, on either hand: every letter in order, 18 joints and no other, no joint turning more than 12 degrees a frame at 1.5 letters a second and 21 at 3, the same pose for the same moment, and the arm hanging before the first letter and after the last",
    ["r", "l"].every((s) => steps[s].spelled && steps[s].others === 0 && steps[s].joints === 18 && steps[s].twice && steps[s].down && steps[s].wristHeight[0] < 0.85 && steps[s].wristHeight[1] > 1.15) && steps.r.most < 12 && steps.l.most < 21, J(steps));

// 8. the page
const SCRIPT = `async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:900px;border:0"; f.src = "/fingerspell.html?shot&word=CAB&t=0.6&view=hand"; document.body.appendChild(f);
  const $ = (id) => f.contentDocument.getElementById(id), text = (id) => $(id).textContent, now = () => f.contentDocument.body.dataset.letter, until = async (what, ok, ms = 20000) => { const end = Date.now() + ms; while (!ok()) { if (Date.now() > end) throw new Error("never: " + what + " | " + text("state")); await wait(15); } };
  await until("ready", () => f.contentDocument.body && f.contentDocument.body.dataset.ready, 60000); await wait(300);
  const shot = () => { const o = document.createElement("canvas"); o.width = o.height = 150; const g = o.getContext("2d"); g.drawImage(f.contentDocument.querySelector("#stage canvas"), 0, 0, 150, 150); return g.getImageData(0, 0, 150, 150).data; };
  const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  const settled = async () => { let a = shot(), same = 0; for (let i = 0; i < 60 && same < 3; i++) { await wait(120); const b = shot(); same = differ(a, b) ? 0 : same + 1; a = b; } return a; };   // the hand has stopped moving
  const lit = () => [...$("word").children].map((e) => (e.tagName === "B" ? "[" + e.textContent + "]" : e.textContent)).join(""), on = () => [...$("letters").children].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent).join("");
  out.stopped = [now(), lit(), text("state"), text("play")]; const c1 = shot(); await wait(200); out.still = differ(c1, shot());
  $("rate").value = "4"; $("rate").dispatchEvent(new Event("input")); out.rate = text("rateSays"); $("text").value = "Dad 2"; $("form").requestSubmit(); let seen = "", bold = "", last = null; const end = Date.now() + 20000;
  while (Date.now() < end) { const l = now(), b = lit(); if (l && b.includes("[") && b !== last) { seen += l; bold += b + " "; last = b; } if (seen && !l && text("play") === "Play") break; await wait(5); } out.word = [seen, bold.trim(), text("state"), text("play")];
  const btn = (l) => [...$("letters").children].find((b) => b.textContent === l); out.buttons = $("letters").children.length;
  btn("V").click(); const v = await settled(); out.v = [now(), lit(), on(), text("state")]; btn("U").click(); out.u = [differ(v, await settled()), now(), on()]; btn("V").click(); out.again = differ(v, await settled());
  btn("Z").click(); await wait(500); const z1 = shot(); let most = 0; for (let i = 0; i < 12; i++) { await wait(150); most = Math.max(most, differ(z1, shot())); } out.z = [now(), most, text("state")];   // it draws, rests a moment and draws again
  btn("V").click(); await settled(); $("sideL").click(); out.left = [differ(v, await settled()), now(), $("sideL").getAttribute("aria-pressed")]; $("viewS").click(); await wait(200); out.view = [$("viewS").getAttribute("aria-pressed"), differ(v, shot())];
  $("text").value = "42"; $("form").requestSubmit(); await wait(200); out.none = [now(), text("state")];
  out.outside = f.contentWindow.performance.getEntriesByType("resource").map((e) => e.name).filter((n) => !n.startsWith(location.origin) && !n.startsWith("blob:")); out.says = /not signing/.test(f.contentDocument.body.textContent) && /No fluent signer has checked/.test(f.contentDocument.body.textContent);
  return out; }`;
const rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: null, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors });
    ok("!! the page spells what is typed, a letter at a time with that letter lit, says what it cannot spell, stops at a time given in its address, loads nothing from outside and says it is spelling, not signing, and unchecked by a signer",
        rr.ok && (rr.pageErrors || []).length === 0 && J(x.stopped) === J(["C", "[C]AB", "Spelling 3 letters.", "Play"]) && x.still === 0 && x.rate === "Speed: 4 letters a second" && J(x.word) === J(["DAD", "[D]AD 2 D[A]D 2 DA[D] 2", "Spelling 3 letters. Not spelled: 2 (this alphabet has the 26 letters only).", "Play"]) && J(x.none) === J(["", "There are no letters in that to spell."]) && J(x.outside) === "[]" && x.says, note);
    ok("!! its letter buttons show one letter each and hold it, Z keeps drawing, and the other hand and the signer's own view work",
        x.buttons === 26 && J(x.v) === J(["V", "[V]", "V", "V, held."]) && x.u?.[1] === "U" && x.u[2] === "U" && x.u[0] > 100 && x.again === 0 && x.z?.[0] === "Z" && x.z[1] > 100 && x.left?.[1] === "V" && x.left[2] === "true" && x.left[0] > 1000 && x.view?.[0] === "true" && x.view[1] > 1000); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
