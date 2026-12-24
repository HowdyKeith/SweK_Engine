// WebGLEngine/tools/ship/handGrab-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE FOR PICKING THINGS UP WITH A HAND IN FRONT OF A CAMERA: render/handGrab.mjs and "Things to pick up" on finger-layer.html. Run: node tools/ship/handGrab-selfcheck.mjs (about 15 seconds; one
// headless page; no camera and no network: the camera is a canvas, and MediaPipe a stand-in that answers with a recorded track, two people's hands, one open and one pinching, moved about the picture).
//
//   1  THE METRIC            which recorded hands the tracker's own numbers call a pinch or a fist
//   2  WHAT IS TAKEN         along the line of sight, as the pinch closes, one thing a hand, and from the other hand
//   3  THE CHARACTER         its hands reach all four things from inside the picture, and a thing sits between its fingertips and turns with its palm
//   4  LETTING GO            on opening, not on a slip; when the hand is lost; and everything back in its place
//   5  THE PAGE              a recorded track takes the ball, carries it and leaves it
//
// RUN BY HAND 2026-12-23, because it needs MediaPipe itself: the page in Chromium with photographs of an open hand and a fist as its camera took the ring, carried it and let it go.
//
// NOT CHECKED: a live camera and a person's own pinch. Where a thing is held off from the fingers is not seen by the eye that looks along the hand, so a thing taken comes to the hand from in front or behind.
//
// SABOTAGED 2026-12-23, 21 ways, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes. G14 and G16 passed at first: no two things were ever within reach
// together, and the page's track only pinched. A row and a fist were added.
//   G1  the thing nearest the hand itself, not the line of sight   -> 4 red (what is under, the closing, the other hand, letting go)
//   G2  a thing at any distance                                    -> 1 red (what is under)
//   G3  a reach of 12 cm                                           -> 1 red (what is under)
//   G4  a closed hand gathers what it passes                       -> 2 red (the closing, the other hand)
//   G5  no slip is allowed                                         -> 1 red (letting go)
//   G6  it never lets go                                           -> 3 red (letting go, both page rows)
//   G7  two hands may hold one thing                               -> 1 red (the other hand)
//   G8  the thing does not come to the hand                        -> 2 red (coming to the hand, letting go)
//   G9  it jumps there                                             -> 1 red (letting go: after a slip)
//   G10 it does not turn with the palm                             -> 1 red (coming to the hand)
//   G11 it follows the fingers while they open                     -> 2 red (letting go, the page's track)
//   G12 a hand that is lost keeps it                               -> 1 red (letting go)
//   G13 reset leaves things where they lie                         -> 2 red (letting go, the page's box)
//   G14 the last thing in reach, not the nearest                   -> 1 red (the nearer of two)
//   G15 the page does not read the pinch                           -> 2 red (both page rows)
//   G16 the page does not read a fist                              -> 2 red (both page rows)
//   G17 the things show without being asked for                    -> 1 red (the page's box)
//   G18 the arm is not raised for them                             -> 2 red (both page rows)
//   G19 a thing out of reach                                       -> 1 red (the character's reach)
//   G20 the page does not say what is held                         -> 2 red (both page rows)
//   G21 the page reads the other hand's pinch                      -> 2 red (both page rows)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, rd = (f) => fs.readFileSync(path.join(ENG, f));
const THREE_URL = pathToFileURL(path.join(ENG, "vendor/three/three.module.js")).href;
registerHooks({ resolve: (s, c, next) => (s === "three" ? { url: THREE_URL, shortCircuit: true } : next(s, c)) });   // the page's import map, for Node
globalThis.self ??= globalThis;   // GLTFLoader reads self.URL
const THREE = await import(THREE_URL), HG = await import("../../render/handGrab.mjs"), HP = await import("../../render/handPose.mjs"), AP = await import("../../render/armPose.mjs"), FL = await import("../../render/fingerLayer.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js"), { computeHandMetrics } = await import("../../face/MediaPipeHandTracker.js");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), r3 = (x) => +x.toFixed(3), KEPT = JSON.parse(rd("render/fingerspellReader.json")).kept;

// 1. the metric
const xyz = (pts) => pts.map(([x, y, z]) => ({ x, y, z })), metric = (pts, label = "Right") => computeHandMetrics([xyz(pts)], { handedness: [[{ categoryName: label }]] }).hands[0], closed = (pts) => { const m = metric(pts); return m.pinch.active || m.fist; }, of = (l) => KEPT.filter((k) => k.letter === l).map((k) => k.points);
ok("!! by the tracker's own numbers people's hands with thumb and index finger together (F) are a pinch and people's fists (A, S) are a pinch or a fist; open hands (B), one, two and three fingers up (D, L, U, V, W) are neither",
    ["F", "A", "S"].every((l) => of(l).length === 2 && of(l).every(closed)) && of("F").every((p) => metric(p).pinch.active) && [..."BDLUVW"].every((l) => of(l).length === 2 && !of(l).some(closed)));

// 2. what is taken
const eye = V(2.3, 1.36, 0), box = () => { const events = [], things = [["near", 0.2, 1.4, 0.2], ["far", 0.0, 1.4, -0.2], ["low", 0.2, 1.1, 0.2]].map(([name, x, y, z]) => { const object = new THREE.Object3D(); object.position.set(x, y, z); return { name, size: 0.04, object }; }); return { events, things, g: new HG.HandGrab(things, { onTake: (s, t) => events.push(`${s}+${t.name}`), onDrop: (s, t) => events.push(`${s}-${t.name}`) }) }; };
/** A point on the line from the eye through a place, so many metres nearer the eye, and off it by so much upward. */
const before = (p, nearer, up = 0) => p.clone().add(eye.clone().sub(p).normalize().multiplyScalar(nearer)).add(V(0, up, 0)), hand = (at, pinch, turn = Q()) => ({ at, turn, pinch });
const a = box(), P = a.things[0].object.position.clone(), see = (nearer, up) => a.g.under(before(P, nearer, up), eye)?.name ?? null, seen = [see(0, 0), see(0.3, 0), see(-0.3, 0), see(0.4, 0), see(-0.4, 0), see(0.2, 0.06), see(0.2, 0.085), a.g.under(V(0.2, 1.25, 0.2), eye)];
ok("!! what the fingertips cover as you see them is under them, up to 35 cm nearer or further than they are and no more, and 3 cm past its edge and no more; between two things there is nothing", J(seen) === J(["near", "near", "near", null, null, "near", null, null]), J(seen));
const n2 = box(); n2.things[1].object.position.copy(P).add(V(0, 0.05, 0)); const nearest = [0, 0.02, 0.03, 0.05].map((up) => n2.g.under(P.clone().add(V(0, up, 0)), eye)?.name);
ok("where two are within reach the nearer to the line of sight is the one", J(nearest) === J(["near", "near", "far", "far"]), J(nearest));
const step = (g, s, now, n = 1) => { let t = null; for (let i = 0; i < n; i++) t = g.update(s, now, eye, 1 / 30); return t?.name ?? null; }, b = box(), at0 = before(P, 0.2), got = [step(b.g, "r", hand(V(0.3, 1.8, 0), true)), step(b.g, "r", hand(at0, true), 5), step(b.g, "r", hand(at0, false), 10), step(b.g, "r", hand(at0, true)), step(b.g, "r", hand(before(b.things[2].object.position, 0.1), true), 20)];
ok("!! a pinch takes hold as it closes: one closed beforehand sweeps past, and one that holds a thing takes no other as it passes over it", J(got) === J([null, null, null, "near", "near"]) && J(b.events) === J(["r+near"]) && b.g.hands.r.over === b.things[0], J({ got, events: b.events }));
const c = box(), two = [step(c.g, "r", hand(at0, false), 5), step(c.g, "r", hand(at0, true)), step(c.g, "l", hand(at0, false), 5), step(c.g, "l", hand(at0, true), 3), c.g.holding("r")]; step(c.g, "r", hand(before(V(0, 1.4, -0.2), 0.1), false), 10); const other = step(c.g, "r", hand(before(V(0, 1.4, -0.2), 0.1), true));
ok("the other hand can take it over, and then each hand holds its own", J(two) === J([null, "near", null, "near", null]) && other === "far" && J(c.events) === J(["r+near", "r-near", "l+near", "r+far"]) && c.g.holding("l").name === "near", J(c.events));

// 3. the character
const bytes = rd("vendor/emotes/pack/Emotes.glb"), who = FL.unpack(bytes), root = (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "")).scene, arm = Object.fromEntries(FL.SIDES.map((s) => [s, AP.armSolver(who, s)])), solver = Object.fromEntries(FL.SIDES.map((s) => [s, HP.handSolver(who, s)])), node = (n) => root.getObjectByName(n);
const things = HG.fourThings(), named = Object.fromEntries(things.map((t) => [t.name, t])), W = 640, H = 480; for (const t of things) root.add(t.object);
/** A recorded hand put into the camera's picture: 0.35 of its height tall, its wrist at x, y. An open hand and a pinching one, both right hands. */
const RIGHT = (pts) => { const d = HP.boneDirections(HP.handPoints(pts, W, H)); let bend = 0; for (let f = 0; f < 4; f++) for (const k of [0, 1]) bend += V().crossVectors(d[f * 3 + k], d[f * 3 + k + 1]).y; return bend < 0 ? pts.map(([x, y, z]) => [1 - x, y, z]) : pts; };
const OPEN = RIGHT(of("V")[0]), SHUT = RIGHT(of("F")[0]), FIST = RIGHT(of("A").find((p) => metric(p).fist && !metric(p).pinch.active)), put = (pts, x, y) => { const tall = Math.hypot((pts[9][0] - pts[0][0]) * W, (pts[9][1] - pts[0][1]) * H), k = 0.17 * H / tall; return pts.map(([a, b, c]) => [x + (a - pts[0][0]) * k, y + (b - pts[0][1]) * k, c * k]); };
/** The character's hand for those points, by the page's own way: the middle between its fingertips, and how its palm is turned. */
const live = new HP.LiveHands(who, { settle: 0 }), reachOf = (pts, label) => { live.clear(); live.see({ landmarks: [pts], handedness: [[{ categoryName: label }]] }, W, H); live.update(1); const s = FL.SIDES.find((x) => live.has(x)); live.hands[s].pose.forEach((q, i) => node(solver[s].joints[i]).quaternion.copy(q)); const p = arm[s].solve(live.place(s), live.palm(s)); arm[s].names.forEach((n, i) => node(n).quaternion.copy(p.joints[i])); root.updateMatrixWorld(true);
    const tip = (d) => node(`${d}_03_${s}`).localToWorld(V(0.018, 0, 0)); return { s, at: tip("thumb").add(tip("index")).multiplyScalar(0.5), turn: live.palm(s).clone(), short: p.wrist.distanceTo(live.place(s)) }; };
const left = (pts) => pts.map(([x, y, z]) => [1 - x, y, z]), aim = (pts, label, goal) => { let x = 0.5, y = 0.5, r = null; for (let i = 0; i < 40; i++) { r = reachOf(put(pts, x, y), label); const k = 1 / (2.1 * arm[r.s].reach); x = Math.min(1.2, Math.max(-0.2, x - (goal.z - r.at.z) * -k)); y = Math.min(1.2, Math.max(-0.2, y - (goal.y - r.at.y) * k / 0.75)); } return { ...r, x, y }; };
const spots = {}; for (const [name, side] of [["ball", "r"], ["cube", "r"], ["ring", "l"], ["cone", "l"]]) { const t = named[name].object.position, d = eye.clone().sub(t), goal = t.clone().addScaledVector(d, 0.02), [pts, label] = side === "l" ? [SHUT, "Right"] : [left(SHUT), "Left"], r = aim(pts, label, goal), g = new HG.HandGrab(things); g.update(r.s, hand(r.at, false, r.turn), eye, 1); spots[name] = { side: r.s, x: r3(r.x), y: r3(r.y), over: g.hands[r.s].over?.name ?? null, short: r3(r.short) }; }
ok("!! the character's hands reach all four things, two on its left and two on its right, with your hand well inside the picture", Object.entries(spots).every(([n, p]) => p.over === n && p.side === (["ball", "cube"].includes(n) ? "r" : "l") && p.x > 0.12 && p.x < 0.88 && p.y > 0.25 && p.y < 0.85 && p.short < 0.002), J(spots));
const g3 = new HG.HandGrab(things), ball = named.ball, home = ball.object.position.clone(), start = reachOf(left(put(SHUT, 1 - spots.ball.x, spots.ball.y)), "Left"); g3.update("r", hand(start.at, false, start.turn), eye, 1); g3.update("r", hand(start.at, true, start.turn), eye, 1 / 60); const first = ball.object.position.distanceTo(home); for (let i = 0; i < 18; i++) g3.update("r", hand(start.at, true, start.turn), eye, 1 / 60); const came = ball.object.position.distanceTo(start.at);
const tilt = Q().setFromAxisAngle(V(1, 0, 0), 0.6), far3 = start.at.clone().add(V(0, -0.2, 0.1)), q0 = ball.object.quaternion.clone(); g3.update("r", hand(far3, true, tilt.clone().multiply(start.turn)), eye, 1 / 60); const carried = ball.object.position.distanceTo(far3), turned = ball.object.quaternion.angleTo(tilt.clone().multiply(q0));
ok("!! a thing that is taken comes to the fingertips in three tenths of a second without a jump, then goes where they go and turns as the palm turns", first < 0.05 && came < 0.001 && carried < 0.001 && turned < 1e-6, J({ firstFrameCm: r3(first * 100), cameWithinMm: r3(came * 1000), carried: r3(carried), turned: r3(turned) }));

// 4. letting go
g3.reset(); const back4 = things.every((t, i) => t.object.position.equals(g3.home[i][0]) && t.object.quaternion.equals(g3.home[i][1])) && ball.object.position.distanceTo(home) < 1e-12, d = box(); step(d.g, "r", hand(at0, false), 5); step(d.g, "r", hand(at0, true), 10); const slip = [step(d.g, "r", hand(at0, false), 3), step(d.g, "r", hand(at0, true)), step(d.g, "r", hand(at0, false), 3), step(d.g, "r", hand(at0, false), 2)], left4 = d.things[0].object.position.clone(); step(d.g, "r", hand(V(0.2, 1.7, 0), false), 10); const stays = d.things[0].object.position.equals(left4) && left4.distanceTo(at0) < 0.001;
step(d.g, "r", hand(at0, false), 5); step(d.g, "r", hand(at0, true), 2); const e4 = box(); step(e4.g, "r", hand(at0, false), 5); step(e4.g, "r", hand(at0, true), 10); const lower = at0.clone().add(V(0, -0.1, 0)), rest4 = e4.things[0].object.position.clone(); step(e4.g, "r", hand(lower, false), 3); const still4 = e4.things[0].object.position.distanceTo(rest4) < 1e-12 && e4.g.holding("r") !== null; step(e4.g, "r", hand(lower, true)); const eased = e4.things[0].object.position.distanceTo(rest4); step(e4.g, "r", hand(lower, true), 20); const again4 = e4.things[0].object.position.distanceTo(lower) < 0.001;
const lost = [d.g.holding("r")?.name, d.g.update("r", null, eye, 1 / 30), d.g.holding("r"), d.g.hands.r.over];
ok("!! it is let go when the fingers open and stays from the moment they begin to; a slip of a tenth of a second lets nothing go, and it comes to the hand again without a jump; a hand that is lost lets go; and reset puts everything back where it began", back4 && J(slip) === J(["near", "near", "near", null]) && stays && still4 && eased < 0.08 && again4 && J(lost) === J(["near", null, null, null]) && J(d.events) === J(["r+near", "r-near", "r+near", "r-near"]), J({ slip, stays, still4, eased: r3(eased), again4, lost, events: d.events, back4 }));

// 5. the page
const SCRIPT = `async ({ open, shut, away, there, fist }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:900px;border:0"; f.src = "/finger-layer.html?shot&t=1.6&body=RoyalWave&hand="; document.body.appendChild(f);
  const $ = (id) => f.contentDocument.getElementById(id), text = (id) => $(id).textContent, until = async (what, ok, ms = 15000) => { const end = Date.now() + ms; while (!ok()) { if (Date.now() > end) throw new Error("never: " + what + " | " + text("live")); await wait(20); } };
  await until("ready", () => f.contentDocument.body && f.contentDocument.body.dataset.ready, 60000); await wait(300);
  const red = () => { const o = document.createElement("canvas"); o.width = o.height = 300; const g = o.getContext("2d"); g.drawImage(f.contentDocument.querySelector("#stage canvas"), 0, 0, 300, 300); const d = g.getImageData(0, 0, 300, 300).data; let n = 0, x = 0, y = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 190 && d[i + 1] > 70 && d[i + 1] < 175 && d[i + 2] < 130 && d[i] - d[i + 1] > 70) { n++; x += (i / 4) % 300; y += Math.floor(i / 1200); } return n > 20 ? [n, Math.round(x / n), Math.round(y / n)] : [0]; };   // the ball, by its colour; the character's armbands have a few pixels of it
  out.before = [red()[0], $("things").checked]; $("viewF").click(); await wait(300); $("viewB").click(); $("wrist").click(); $("things").click(); await wait(300); out.shown = [red(), $("wrist").checked, $("viewF").getAttribute("aria-pressed"), text("live")];
  const w = f.contentWindow, T = (await w.eval('import("/face/MediaPipeHandTracker.js")')).MediaPipeHandTracker, start = T.prototype.start; w.__answer = { landmarks: [], handedness: [] };
  const fake = "export const FilesetResolver={forVisionTasks:async(u)=>u};export const HandLandmarker={createFromOptions:async(v,o)=>({detectForVideo:()=>globalThis.__answer,close(){}})};//";
  T.prototype.start = function () { this.opts.cdnBase = "data:text/javascript," + encodeURIComponent(fake) + "//"; return start.call(this); };
  const c = f.contentDocument.createElement("canvas"); c.width = 640; c.height = 480; const g = c.getContext("2d"); let n = 0; const paint = setInterval(() => { g.fillStyle = n++ % 2 ? "#345" : "#354"; g.fillRect(0, 0, 640, 480); }, 40);
  Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => c.captureStream(30) } }); const show = (lm) => { w.__answer = lm ? { landmarks: [lm], handedness: [[{ categoryName: "Left", score: 0.9 }]] } : { landmarks: [], handedness: [] }; };
  $("cam").click(); show(open); await until("the hand", () => /Moving the character's right hand/.test(text("live"))); await wait(1500); out.open = text("live"); show(shut); await until("held", () => /Holding/.test(text("live"))); await wait(500); out.held = [text("live"), red()];
  show(away); await wait(2000); out.carried = [text("live"), red()]; show(there); await until("let go", () => !/Holding/.test(text("live"))); const lay = red(); show(null); await until("no hand", () => /Looking for a hand/.test(text("live"))); await wait(800); out.left = [lay, red()];
  $("things").click(); await wait(200); out.hidden = red()[0]; $("things").click(); await wait(200); out.again = red(); $("wrist").click(); await wait(200); out.noArm = [$("things").checked, red()[0]]; $("things").click(); show(open); await until("the hand", () => /Moving/.test(text("live"))); await wait(1200); show(fist); await until("held in a fist", () => /Holding/.test(text("live"))); out.fist = text("live"); $("cam").click(); await wait(300); out.off = text("live"); clearInterval(paint); return out; }`;
const mine = (pts, x, y) => xyz(left(put(pts, 1 - x, y))), rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { open: mine(OPEN, spots.ball.x, spots.ball.y), shut: mine(SHUT, spots.ball.x, spots.ball.y), away: mine(SHUT, spots.ball.x - 0.1, spots.ball.y + 0.25), fist: mine(FIST, spots.ball.x, spots.ball.y), there: mine(OPEN, spots.ball.x - 0.1, spots.ball.y + 0.25) }, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors }), near = (p, q, d) => p?.length === 3 && q?.length === 3 && Math.hypot(p[1] - q[1], p[2] - q[2]) <= d;
    ok("!! on the page a recorded track takes the ball as the fingers close, carries it as the hand moves and leaves it there when they open, and the line under the button says so",
        rr.ok && (rr.pageErrors || []).length === 0 && x.open === "Moving the character's right hand. Pinch a thing to take it, and open your fingers to leave it." && x.held?.[0] === "Moving the character's right hand. Holding the ball." && near(x.held[1], x.shown?.[0], 14) && x.carried?.[0] === x.held[0] && x.carried[1]?.[2] - x.held[1][2] > 40 && near(x.left?.[0], x.carried[1], 3) && near(x.left[1], x.left[0], 8), note);
    ok("!! the things are there only when asked for: ticking the box raises the arm again and turns to the front, unticking hides them and puts them back, and an arm that no longer follows has none; closing the hand on the ball takes it as a pinch does",
        J(x.before) === J([0, false]) && x.shown?.[0]?.length === 3 && x.shown[1] === true && x.shown[2] === "true" && x.shown[3] === "" && x.hidden === 0 && near(x.again, x.shown[0], 1) && J(x.noArm) === J([false, 0]) && x.fist === x.held[0] && x.off === ""); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
