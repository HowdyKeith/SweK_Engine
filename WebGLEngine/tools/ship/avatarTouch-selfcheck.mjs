// WebGLEngine/tools/ship/avatarTouch-selfcheck.mjs -- the gate for ui/handGreeting.mjs and avatar-touch.html: a high five, a fist bump and a wave with a
// hand in front of a camera. Run: node tools/ship/avatarTouch-selfcheck.mjs (about 20 s; one headless page, no camera, no network).
//
// The hands go through the tracker's own metric (face/MediaPipeHandTracker.js). Two kinds: people's, recorded (render/fingerspellReader.json: B is an open
// palm, A and S are fists), and the page's drawn one. NOT CHECKED: a live camera, how MediaPipe sees a hand that comes close to the lens, or the sound.
// Broken on copies 2026-12-23, each caught: any size a push, growth however slow, a hand lost always gone, no wave, moving hands offering, fingers down counted,
// a figure that does not wait, the wrong hand, never left hanging, a camera left on, one missed picture ending it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { computeHandMetrics } from "../../face/MediaPipeHandTracker.js";
import { createGreeting, readHand, drawnHand, demoHands } from "../../ui/handGreeting.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
const ok = (n, c, d) => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d !== undefined ? "   " + (typeof d === "string" ? d : J(d)) : ""}`); if (!c) fails++; };

const read = (pts, id = "right", aspect = 4 / 3) => { const label = id === "left" ? "Left" : "Right"; return readHand(pts, computeHandMetrics([pts], { handedness: [[{ categoryName: label }]] }).hands[0], aspect); };
/** Runs a hand through time: at(t) gives { shape, size, x, y, id } or null. Returns "type:kind:hand@seconds" for what was said. */
function run(at, seconds, fps = 30, make = (h) => drawnHand(h.shape, h.size, h.x ?? 0.6, h.y ?? 0.45, 4 / 3, h.id ?? "right")) {
    const g = createGreeting(), out = []; for (let i = 0; i < seconds * fps; i++) { const h = at(i / fps); for (const e of g.update(h ? [read(make(h), h.id ?? "right")] : [], 1 / fps)) out.push({ ...e, t: i / fps }); } return out;
}
const words = (r) => r.map((e) => [e.type, e.kind, e.hand].filter(Boolean).join(":")), ramp = (t, a, b, k) => 1 + (k - 1) * Math.max(0, Math.min(1, (t - a) / (b - a)));

// 1. what a hand is
const kept = JSON.parse(fs.readFileSync(path.join(ENG, "render/fingerspellReader.json"), "utf8")).kept, xyz = (p) => p.map(([x, y, z]) => ({ x, y, z })), shapes = (l) => kept.filter((k) => k.letter === l).map((k) => read(xyz(k.points)).shape);
ok("!! people's open hands are a palm, their fists are a fist, and one, two and three fingers up are neither", ["B"].every((l) => shapes(l).length && shapes(l).every((s) => s === "palm")) && ["A", "S"].every((l) => shapes(l).length && shapes(l).every((s) => s === "fist")) && [..."DLUVW"].every((l) => shapes(l).length && shapes(l).every((s) => s === "other")), Object.fromEntries([..."BASDLUVW"].map((l) => [l, shapes(l)])));
const down = drawnHand("palm", 0.15, 0.6, 0.45).map((p) => ({ ...p, y: 0.9 - p.y })), wide = read(drawnHand("palm", 0.15, 0.6, 0.45, 16 / 9), "left", 16 / 9);
ok("a hand hanging down offers nothing, and a hand is the same size in a wide picture", read(down).shape === "other" && Math.abs(wide.size - 0.15) < 0.01 && Math.abs(wide.x - 0.6) < 0.02 && wide.id === "left", [read(down).shape, wide]);

// 2. what it does
const push = (shape, id) => (t) => ({ shape, id, size: 0.15 * ramp(t, 1.5, 1.8, 1.5) }), five = run(push("palm"), 2.4), bump = run(push("fist", "left"), 2.4);
ok("!! a palm held up is an offered high five, pushed forward it touches; a fist the same", J(words(five)) === J(["offer:highfive:right", "touch:highfive:right"]) && J(words(bump)) === J(["offer:fistbump:left", "touch:fistbump:left"]) && five[0].t < 0.5 && five[1].t > 1.5 && five[1].t < 1.8, [five, bump]);
ok("!! at ten pictures a second it is the same", J(words(run(push("palm"), 2.4, 10))) === J(["offer:highfive:right", "touch:highfive:right"]), words(run(push("palm"), 2.4, 10)));
ok("!! leaning slowly toward the camera is not a push: half as big again over six seconds", J(words(run((t) => ({ shape: "palm", size: 0.15 * ramp(t, 1, 7, 1.5) }), 7))) === J(["offer:highfive:right"]));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5, shaky = run(() => ({ shape: "palm", size: 0.15 * (1 + 0.12 * rnd()), x: 0.6 + 0.02 * rnd(), y: 0.45 + 0.02 * rnd() }), 8);
ok("!! a hand that shakes, and is measured six per cent out either way, is one offer and nothing else for eight seconds", J(words(shaky)) === J(["offer:highfive:right"]), words(shaky));
ok("!! a hand lost while it is growing has arrived; one lost while it is still was taken away", J(words(run((t) => (t < 1.62 ? { shape: "palm", size: 0.15 * ramp(t, 1.5, 1.8, 1.5) } : null), 3))) === J(["offer:highfive:right", "touch:highfive:right"]) && J(words(run((t) => (t < 1.5 ? { shape: "palm", size: 0.15 } : null), 3))) === J(["offer:highfive:right", "gone:highfive:right"]));
ok("a third of a second without the hand is not its end, and closing the palm to a fist is", J(words(run((t) => (t > 1.2 && t < 1.5 ? null : { shape: "palm", size: 0.15 }), 3))) === J(["offer:highfive:right"]) && words(run((t) => ({ shape: t < 1.2 ? "palm" : "fist", size: 0.15 }), 2.2))[1] === "gone:highfive:right");
const wave = (n) => run((t) => ({ shape: "palm", size: 0.15, x: 0.6 + 0.08 * Math.sin(t * 2 * Math.PI * n) }), 1.9);
ok("!! a palm going from side to side is a wave, not an offer; one slow sweep is not a wave", J(words(wave(1.5))) === J(["wave:right"]) && !words(run((t) => ({ shape: "palm", size: 0.15, x: 0.4 + 0.1 * t }), 3)).includes("wave:right"), words(wave(1.5)));
ok("a hand passing through, or too far away, is not an offer", run((t) => (t < 0.8 ? { shape: "palm", size: 0.15, x: 0.1 + t } : null), 2).length === 0 && run(() => ({ shape: "palm", size: 0.04 }), 2).length === 0);
const both = (() => { const g = createGreeting(), out = []; for (let i = 0; i < 75; i++) { const t = i / 30; out.push(...g.update([read(drawnHand("fist", 0.15, 0.3, 0.5, 4 / 3, "left"), "left"), t > 0.8 ? read(drawnHand("palm", 0.15 * ramp(t, 1.2, 1.5, 1.6), 0.7, 0.4)) : null], 1 / 30)); } return words(out); })();
ok("with two hands up, the first to offer is the one that is followed", J(both) === J(["offer:fistbump:left"]), both);

// 3. the page: its demo, frame by frame
const script = `async (a) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); while (performance.now() - t < ms) { try { const v = f(); if (v) return v; } catch (e) {} await wait(40); } return null; };
  const fr = document.createElement("iframe"); fr.style.cssText = "width:640px;height:480px;border:0"; fr.src = "/avatar-touch.html"; document.body.append(fr); const w = fr.contentWindow, out = {}; if (!(await until(() => w.touchPage))) return { why: w.document.getElementById("say")?.textContent };
  const p = w.touchPage, d = w.document, q = (id) => d.getElementById(id), V = p.root.position.clone(); p.by(true); const D = d.body.dataset;
  const hand = (n) => { p.root.updateMatrixWorld(true); p.root.getObjectByName(n).getWorldPosition(V); return [V.x, V.y, V.z]; }, log = [], go = (s) => { for (let i = 0; i < s * 30; i++) { p.tick(1 / 30); const k = D.act || ""; if (log[log.length - 1] !== k) log.push(k); } };
  q("demo").click(); go(1.9); out.wave = [D.act, q("say").textContent]; go(4.6); out.five = [D.act, hand("hand_l"), hand("hand_r")]; go(0.3); const still = hand("hand_l"); out.held = Math.hypot(...still.map((v, i) => v - out.five[1][i])); go(0.8); out.touched = [D.act, D.touches, q("say").textContent];
  go(4.2); out.bump = [D.act, hand("hand_l"), hand("hand_r")]; go(1.2); out.bumped = [D.act, D.touches]; go(3.9); out.left = [D.act, hand("hand_r")]; go(1.8); out.hanging = [D.act, D.touches, q("say").textContent]; go(6); out.end = [D.act, D.feed, q("demo").disabled, q("say").textContent]; out.log = log;
  q("five").click(); go(1); out.button = [D.act, D.touches]; go(5); out.back = D.act; q("demo").click(); go(6.5); q("stop").click(); out.stop = [D.feed, q("stop").disabled]; go(4); out.stopped = D.act;
  // the camera, with a stand-in: refused, then two pictures of a real person's palm
  const media = w.navigator.mediaDevices; if (media) media.getUserMedia = async () => { throw new w.DOMException("no", "NotAllowedError"); }; const M = await w.eval('import("/face/MediaPipeHandTracker.js")'), T = M.MediaPipeHandTracker.prototype, was = T.start;
  T.start = async function () { throw new w.DOMException("no", "NotAllowedError"); }; q("cam").click(); await until(() => /allowed/.test(q("say").textContent), 5000); out.refused = [q("say").textContent, D.feed, q("cam").disabled];
  let see = null, off = 0; T.start = async () => {}; T.stop = () => { off++; }; T.frameSize = () => ({ width: 640, height: 480 }); T.onUpdate = (f) => { see = f; }; q("cam").click(); await until(() => see, 5000); const mid = a.palm[9], pic = (k) => ({ landmarks: [a.palm.map((v) => ({ x: mid.x + (v.x - mid.x) * k, y: mid.y + (v.y - mid.y) * k, z: v.z * k }))], handedness: [[{ categoryName: "Right" }]] });
  for (let i = 0; i < 36; i++) { see(null, pic(1)); p.tick(1 / 30); } out.live = D.act; for (let i = 0; i < 30; i++) { see(null, pic(1 + 0.05 * Math.min(i, 9))); p.tick(1 / 30); } out.live2 = [D.act, D.touches]; q("stop").click(); out.off = off; return out; }`;
const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { palm: xyz(kept.find((k) => k.letter === "B").points) }, timeoutMs: 90000 }), x = r.result || {};
if (!x.five) ok("the page opened", false, J([r.reason, r.pageErrors, x])); else {
    ok("!! it waves back, and says so", x.wave[0] === "RoyalWave" && /waves back/.test(x.wave[1]), x.wave);
    ok("!! your right palm is met by its hand on the same side of the picture, up and out in front, which then stays there", x.five[0] === "HighFlyersB:waiting" && x.five[1][2] < 0 && x.five[1][0] > 0.4 && x.five[1][1] > 1.4 && x.held < 1e-6, [x.five, x.held]);
    ok("!! pushed forward, they touch: it is counted, said, and the move goes on", x.touched[0] === "HighFlyersB:touched" && x.touched[1] === "1" && /high five/.test(x.touched[2]), x.touched);
    ok("!! your left fist is met by its other hand", x.bump[0] === "ShockwaveA:waiting" && x.bump[2][2] > 0 && x.bump[2][0] > 0.4 && x.bumped[1] === "2", [x.bump, x.bumped]);
    ok("!! taken away, it is left hanging, and nothing is counted", x.left[0] === "HighFlyersA:waiting" && x.hanging[0] === "LeftHangingA" && x.hanging[1] === "2" && /hanging/.test(x.hanging[2]), [x.left, x.hanging]);
    ok("after the demo it stands at rest and the demo can be played again", x.end[0] === "" && !x.end[1] && x.end[2] === false, x.end);
    ok("the buttons do it without a camera; Stop lets go of a hand held out", x.button[0] === "HighFlyersB:touched" && x.button[1] === "3" && x.back === "" && !x.stop[0] && x.stop[1] === true && x.stopped === "", [x.button, x.back, x.stop, x.stopped]);
    ok("a camera that is refused is said in words, and can be tried again", /not allowed/.test(x.refused[0]) && !x.refused[1] && x.refused[2] === false, x.refused);
    ok("!! a person's own recorded palm, through the page's camera path, is met and touched, and Stop stops the camera", x.live === "HighFlyersB:waiting" && x.live2[0] === "HighFlyersB:touched" && x.live2[1] === "4" && x.off >= 1, [x.live, x.live2, x.off]);
    ok("nothing was thrown", r.pageErrors.length === 0, r.pageErrors);
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
