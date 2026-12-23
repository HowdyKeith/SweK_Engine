// WebGLEngine/tools/ship/letterReader-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE GATE FOR render/letterReader.mjs (the manual alphabet read off a hand in front of a camera) AND FOR "COPY IT WITH YOUR HAND" ON fingerspell.html. Run: node tools/ship/letterReader-selfcheck.mjs
// (about 20 seconds; one headless page; no camera and no network: the page's camera is a canvas and its MediaPipe a stand-in that answers with recorded hands).
//
//   1  PEOPLE'S HANDS        the 48 recordings of still letters the classifier was never shown, each held for a second: which are read, which are not
//   2  WHICH HAND            a left hand is read like a right one, whatever the tracker calls it
//   3  THE CHARACTER'S HAND  every letter, on both hands, seen from the front with a camera's shake; J and Z as they are drawn
//   4  J AND Z               drawn by recorded hands at any size, slant and speed; and what is not one of them
//   5  THE WATCH             what it waits for, what it forgets, two hands, and answers that are no hand
//   6  THE PAGE              a word copied letter by letter through the tracker's own start
//
// MEASURED ONCE ON MORE HANDS (2026-12-23; the full set of recordings is not in the tree). 240 drawings each by hands picked from sixty recorded I's and sixty D's, 0.8 to 2 palms high, slanted up to 17 degrees, up to
// a quarter wider or narrower, 0.5 to 1.7 seconds, with a wobble and a camera's shake: 233 J's and 221 Z's were read. The same hands waved about at random, 120 times 3 seconds: an I's hand was read as J 13 times
// when it was waved widely and once when it shook, a D's hand as Z never.
//
// NOT CHECKED: a person's own J or Z (the recordings are single pictures), a live camera, and whether a signer would agree with any of it.
//
// SABOTAGED 2026-12-23, 31 ways, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes. R11 and R23 passed at first: no row drew a letter with an open hand,
// and none looked at the letter over the picture when a word has the same letter twice. Rows were added for both. A rule on the length of a drawing also passed when broken and changed nothing on the
// recordings, so it was taken out of the reader; R15 took its number.
//   R1  the unsure are told too                            -> 1 red (the recordings)
//   R2  it asks for a long lead                            -> 2 red (the recordings, the character)
//   R3  a letter is told at once                           -> 1 red (the watch)
//   R4  one odd picture drops the letter                   -> 1 red (the watch)
//   R5  the tracker's label decides which hand it is       -> 2 red (the recordings, the mirror image)
//   R6  a left hand is not turned into a right one         -> 3 red (those two and the character)
//   R7  a hand that is gone is never forgotten             -> 1 red (the watch)
//   R8  it is forgotten at once                            -> 1 red (the watch)
//   R9  of two hands the lower one is read                 -> 1 red (two hands)
//   R10 any finger may draw                                -> 1 red (what is not a J or a Z)
//   R11 the other fingers are not asked about              -> 1 red (the same row)
//   R12 no slant is allowed for                            -> 1 red (drawn J's and Z's)
//   R13 anything near the shape is a letter                -> 2 red (what is not one, the random waving)
//   R14 a drawing of any size will do                      -> 2 red (those two)
//   R15 the camera's picture stays wide                    -> 1 red (the page)
//   R16 no stillness is asked before a drawing             -> 1 red (the random waving)
//   R17 the camera's shake is not smoothed                 -> 1 red (the character)
//   R18 half the time to draw                              -> 4 red (the character, drawn J's and Z's, the page twice)
//   R19 J's path upside down                               -> 4 red (the same four)
//   R20 a drawn letter does not stand                      -> 1 red (the character)
//   R21 the picture's shape is left out                    -> 3 red (the recordings, the character, drawn J's and Z's)
//   R22 the page waits for no letter                       -> 2 red (both page rows)
//   R23 a double letter needs the hand down twice          -> 1 red (the page)
//   R24 skipping counts as read                            -> 1 red (the page)
//   R25 the camera is kept after stopping                  -> 1 red (the refusals)
//   R26 a stop while it loads is ignored                   -> 1 red (the refusals)
//   R27 the page never says what it reads                  -> 2 red (both page rows)
//   R28 a letter without its sentence                      -> 1 red (the sentences)
//   R29 one of the classifier's weights changes sign       -> 2 red (the recordings, the character)
//   R30 the page's figure for the recordings is wrong      -> 1 red (the recordings)
//   R31 the refusal is silent                              -> 2 red (both page rows)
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
const THREE = await import(THREE_URL), LR = await import("../../render/letterReader.mjs"), HP = await import("../../render/handPose.mjs"), FS = await import("../../render/fingerspell.mjs"), FL = await import("../../render/fingerLayer.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const READER = JSON.parse(rd("render/fingerspellReader.json")), W = READER.weights, STEP = 1 / 30, V = (...a) => new THREE.Vector3(...a);
let seed = 20261223; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, bell = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const answer = (hands, labels = ["Right", "Right"]) => ({ landmarks: hands, handedness: hands.map((_, i) => [{ categoryName: labels[i] }]) });
/** A watch shown a hand for a time: at(t) gives the landmarks. What it told, in order, and the watch. */
function show(at, seconds, { label = "Right", fps = 30, shake = 0, watch = null, from = 0 } = {}) { const said = [], w = watch ?? new LR.LetterWatch(W); w.onLetter = (l) => said.push(l); for (let i = 0; i <= seconds * fps; i++) { const lm = at(i / fps); w.see(answer(lm ? [lm.map((p) => p.map((x) => x + shake * bell()))] : [], [label]), 640, 480, from + i / fps); } return { said, w }; }

// 1. people's hands
const still = READER.kept.filter((k) => LR.STILL.includes(k.letter)), read = still.map(({ letter, points }) => [letter, show(() => points, 1).w.letter]), wrong = read.filter(([a, b]) => a !== b).map(([a, b]) => `${a}:${b}`);
ok("!! of 48 recordings of people's letters the classifier was never shown, held for a second, 44 are read; an O, a P and an R are read as another letter, and it does not say what one M is, as the page tells its reader",
    still.length === 48 && J(wrong) === J(["M:null", "O:E", "P:T", "R:U"]) && /It read 44 right, was unsure of an M, and got an O, a P and an R wrong\./.test(rd("fingerspell.html").toString()), J(wrong));
ok("the reader's file is the one the alphabet's gate reads, with a weight for each of 51 numbers and a constant, for 26 letters", Object.keys(W).length === 26 && Object.values(W).every((w) => w.length === 52 && w.every(Number.isFinite)) && /render\/fingerspellReader\.json/.test(rd("tools/ship/fingerspell-selfcheck.mjs")) && !fs.existsSync(path.join(ENG, "tools/ship/fingerspellReader.json")));

// 2. which hand
const other = (pts) => pts.map(([x, y, z]) => [1 - x, y, z]), curls = still.map(({ points }) => LR.curl(HP.handPoints(points, 640, 480))), clear = still.filter((_, i) => Math.abs(curls[i]) > 0.2);
const sides = still.map(({ points }, i) => { const mine = curls[i] > 0 ? "Right" : "Left", a = show(() => points, 1, { label: mine }).w, b = show(() => other(points), 1, { label: mine === "Right" ? "Left" : "Right" }).w; return a.letter === b.letter && a.side !== b.side; });
const lied = clear.map(({ points }) => { const a = show(() => points, 1, { label: "Right" }).w, b = show(() => points, 1, { label: "Left" }).w; return a.letter === b.letter && a.side === b.side; });
ok("!! a hand and its mirror image are read as the same letter on opposite hands; and where the fingers curl enough to say which hand it is (47 of the 48), the tracker's label changes nothing", sides.every(Boolean) && clear.length === 47 && lied.every(Boolean) && curls.some((c) => c > 0) && curls.some((c) => c < 0), J({ sides: sides.filter((x) => !x).length, clear: clear.length }));

// 3. the character's own hand
const bytes = rd("vendor/emotes/pack/Emotes.glb"), gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), ""), who = FL.unpack(bytes), root = gltf.scene, spell = Object.fromEntries(FL.SIDES.map((s) => [s, new FS.Speller(who, s)]));
/** The 21 points of the character's hand as fractions of a 640 by 480 picture taken from the front, 1.4 metres wide. */
function picture(s) {
    root.updateMatrixWorld(true); const at = (n) => V().setFromMatrixPosition(root.getObjectByName(n).matrixWorld), out = [at(`hand_${s}`)];
    for (const d of ["thumb", "index", "middle", "ring", "pinky"]) { for (const k of [1, 2, 3]) out.push(at(`${d}_0${k}_${s}`)); out.push(V(0.02, 0, 0).applyMatrix4(root.getObjectByName(`${d}_03_${s}`).matrixWorld)); } return out.map((v) => [0.5 - v.z / 1.4, (1.6 - v.y) / 1.05, -v.x / 1.4]);
}
const LETTERS = [...FS.ALPHABET], film = {}; for (const s of FL.SIDES) for (const l of LETTERS) { const sp = spell[s].say(l, { rate: 1 }), m = sp.marks[0], out = []; for (let t = m.arrive; t < m.leave; t += STEP) { sp.show(root, sp.at(t)); out.push(picture(s)); } film[l + s] = out; }
const play = (id, wait = 0.3) => (t) => film[id][Math.max(0, Math.min(film[id].length - 1, Math.round((t - wait) / STEP)))], own = {}, shaken = {};
for (const s of FL.SIDES) { const label = s === "l" ? "Left" : "Right"; own[s] = LETTERS.map((l) => show(play(l + s), 1.6, { label }).said.at(-1) ?? "-").join(""); shaken[s] = LETTERS.map((l) => show(play(l + s), 1.6, { label, shake: 0.0015 }).said.at(-1) ?? "-").join(""); }
ok("!! every letter the character makes is read as that letter from the front, on both hands, J and Z by their movement, and with a pixel of a camera's shake no more than two of the 52 are not", own.r === LETTERS.join("") && own.l === LETTERS.join("") && FL.SIDES.reduce((n, s) => n + [...shaken[s]].filter((x, i) => x !== LETTERS[i]).length, 0) <= 2, J({ own, shaken }));
ok("every letter has its sentence for someone copying it, and none has two", J(Object.keys(FS.HOW)) === J(LETTERS) && LETTERS.every((l) => /^[A-Z].{15,75}\.$/.test(FS.HOW[l])) && new Set(Object.values(FS.HOW)).size === 26);

// 4. J and Z drawn by people's hands
const hand = (l) => READER.kept.filter((k) => k.letter === l).map((k) => (LR.curl(HP.handPoints(k.points, 640, 480)) < 0 ? other(k.points) : k.points)), HANDS = { J: hand("I"), Z: hand("D") }, palmOf = (h) => Math.hypot((h[9][0] - h[0][0]) * 4 / 3, h[9][1] - h[0][1]), soft = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const PATH = { J: new THREE.CatmullRomCurve3(FS.MOVES.J.path.map(([x, y]) => V(x, y, 0)), false, "centripetal").getPoints(40).map((p) => [p.x, p.y]), Z: FS.MOVES.Z.path }, TALL = { J: 0.128, Z: 0.09 };
const along = (P, share) => { const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])); let left = share * L.reduce((a, b) => a + b, 0); for (let i = 0; ; i++) { if (left <= L[i] || i === L.length - 1) { const x = Math.min(1, left / L[i]); return [0, 1].map((k) => P[i][k] + (P[i + 1][k] - P[i][k]) * x); } left -= L[i]; } };
/** A hand moved so that it draws a path: half a second still, the drawing, half a second still. */
const drawn = (h, path, tall, { height = 1.2, slant = 0, wide = 1, seconds = 1, fps = 30, shake = 0 } = {}) => { const k = height * palmOf(h) / tall, [c, s] = [Math.cos(slant), Math.sin(slant)], P = path.map(([x, y]) => [k * (wide * x * c - y * s), k * (wide * x * s + y * c)]); return show((t) => { const m = along(P, soft((t - 0.5) / seconds)); return h.map(([x, y, z]) => [x + m[0] * 0.75, y + m[1], z]); }, seconds + 1, { fps, shake }).said; };
const ways = [{}, { height: 0.8 }, { height: 2 }, { slant: 0.3 }, { slant: -0.3 }, { wide: 0.8 }, { wide: 1.25 }, { seconds: 0.5 }, { seconds: 1.7 }, { fps: 15 }, { fps: 60 }, { shake: 0.002 }], count = {}; for (const l of ["J", "Z"]) count[l] = ways.map((o) => HANDS[l].filter((h) => { const s = drawn(h, PATH[l], TALL[l], o); return s.includes(l) && !s.includes(l === "J" ? "Z" : "J"); }).length);
ok("!! J and Z are read from a person's I and D hand moved along the letter's path: small or large, slanted 17 degrees either way, narrow or wide, in half a second or nearly two, at 15 to 60 pictures a second", HANDS.J.length === 2 && HANDS.Z.length === 2 && count.J.every((n) => n === 2) && count.Z.every((n) => n === 2), J(count));
const ring = Array.from({ length: 41 }, (_, i) => [Math.cos(i * Math.PI / 20) * 0.06, Math.sin(i * Math.PI / 20) * 0.06]), flip = (P) => P.map(([x, y]) => [-x, y]), NOT = { "a J the other way round": ["J", flip(PATH.J), 0.128], "a J drawn upward": ["J", [...PATH.J].reverse(), 0.128], "a line down": ["J", [[0, 0], [0, 0.12]], 0.12], "a ring": ["J", ring, 0.12], "a Z the other way round": ["Z", flip(PATH.Z), 0.09], "a line across": ["Z", [[0, 0], [0.12, 0.004]], 0.12],
    "a ring by the index finger": ["Z", ring, 0.12] }, taken = Object.entries(NOT).filter(([, [l, P, tall]]) => HANDS[l].some((h) => drawn(h, P, tall).some((x) => "JZ".includes(x)))).map(([k]) => k), small = ["J", "Z"].filter((l) => HANDS[l].some((h) => drawn(h, PATH[l], TALL[l], { height: 0.35 }).includes(l))), otherHand = ["S", "B"].filter((l) => hand(l).some((h) => drawn(h, PATH.J, 0.128).includes("J") || drawn(h, PATH.Z, 0.09).includes("Z")));
ok("!! and other movements are neither: a J or a Z the other way round, a J upward, a line, a ring; nor a J or a Z a third of a palm high, nor one drawn with a fist or an open hand", taken.length === 0 && small.length === 0 && otherHand.length === 0, J({ taken, small, otherHand }));
const waves = (h, amp) => { const f = [0, 1].map(() => [0, 1, 2].map(() => [bell() * amp * palmOf(h) / 1.7, 2 * Math.PI * (0.2 + 1.3 * rnd()), rnd() * 7])); return show((t) => { const [x, y] = f.map((c) => c.reduce((a, [A, w, p]) => a + A * Math.sin(w * t + p), 0)); return h.map((p) => [p[0] + x * 0.75, p[1] + y, p[2]]); }, 3, { shake: 0.002 }).said; };
const false_ = { wideI: 0, shakyI: 0, wideD: 0, shakyD: 0 }; for (let i = 0; i < 30; i++) for (const [l, k, n] of [["J", "I", i % 2], ["Z", "D", i % 2]]) { if (waves(HANDS[l][n], 0.6).some((x) => "JZ".includes(x))) false_[`wide${k}`]++; if (waves(HANDS[l][n], 0.1).some((x) => "JZ".includes(x))) false_[`shaky${k}`]++; }
ok("a hand waved about at random for 3 seconds, 30 times each: shaking it is never taken for a J or a Z, and waving it widely is at most 4 times in 60", false_.shakyI === 0 && false_.shakyD === 0 && false_.wideI + false_.wideD <= 4, J(false_));

// 5. the watch
const B = READER.kept.find((k) => k.letter === "B").points, L = READER.kept.find((k) => k.letter === "L").points, w = new LR.LetterWatch(W), told = []; w.onLetter = (l) => told.push([l, +now.toFixed(2)]); let now = 0; const step = (lm, n, labels) => { const out = []; for (let i = 0; i < n; i++) { w.see(Array.isArray(lm) ? answer(lm, labels) : lm, 640, 480, now); out.push(w.letter); now += STEP; } return out; };
const first = step([B], 15), before = first.indexOf("B"), heldAt = w.held; step([L], 2); const blink = w.letter; step([B], 10); const back = [w.letter, told.length]; step([], 5); const gap = [w.letter, w.seen]; step([], 12); const gone = [w.letter, w.guess, w.seen]; step([L], 20); const next = told.map((x) => x[0]).join("");
ok("!! a letter is told once, after it has been held for 0.3 seconds; two odd pictures do not change it; a hand out of sight for a sixth of a second is waited for, and after a third of a second it is forgotten", before >= 9 && before <= 10 && heldAt > 0.1 && blink === "B" && J(back) === J(["B", 1]) && J(gap) === J(["B", false]) && J(gone) === J([null, null, false]) && next === "BL", J({ before, heldAt, blink, back, gap, gone, told }));
const high = (p, d) => p.map(([x, y, z]) => [x, y + d, z]); w.clear(); step([high(B, 0.2), high(L, -0.2)], 15); const upper = w.letter; w.clear(); step([high(B, -0.2), high(L, 0.2)], 15); const swapped = w.letter; w.clear();
const bad = [null, {}, { landmarks: [] }, answer([B.slice(0, 20)]), answer([B.map(() => [0.5, 0.5, 0])]), answer([B.map(([x, y], i) => [x, i === 7 ? NaN : y, 0])]), { landmarks: [B.map(([x, y, z]) => ({ x, y, z }))] }].map((r) => { let threw = null; try { step(r, 12); } catch (e) { threw = String(e); } const out = [threw, w.letter, w.seen]; w.clear(); return out; });
ok("with two hands in sight the higher one is read; an answer with no hand, 20 points, one point 21 times or a number missing is no hand; points given as x, y, z with no label are read", upper === "L" && swapped === "B" && J(bad.slice(0, 6)) === J(Array(6).fill([null, null, false])) && J(bad[6]) === J([null, "B", true]), J({ upper, swapped, bad }));

// 6. the page
const SCRIPT = `async ({ hands, film }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
  const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:900px;border:0"; f.src = "/fingerspell.html?word=CAB"; document.body.appendChild(f);
  const $ = (id) => f.contentDocument.getElementById(id), text = (id) => $(id).textContent, until = async (what, ok, ms = 15000) => { const end = Date.now() + ms; while (!ok()) { if (Date.now() > end) throw new Error("never: " + what + " | " + text("copy") + " | " + text("state")); await wait(20); } };
  await until("ready", () => f.contentDocument.body && f.contentDocument.body.dataset.ready, 60000);
  const word = () => [...$("word").children].map((e) => (e.tagName === "B" ? "[" + e.textContent + "]" : e.textContent) + (e.className ? ":" + e.className : "")).join(" ");
  const w = f.contentWindow, T = (await w.eval('import("/face/MediaPipeHandTracker.js")')).MediaPipeHandTracker, start = T.prototype.start, tracks = []; let slow = 0; w.__answer = { landmarks: [], handedness: [] };
  const fake = "export const FilesetResolver={forVisionTasks:async(u)=>u};export const HandLandmarker={createFromOptions:async(v,o)=>({detectForVideo:(v,now)=>{const a=globalThis.__answer;if(!a.film)return a;a.from??=now;return{landmarks:[a.film[Math.min(a.film.length-1,Math.floor((now-a.from)*0.03))]],handedness:[[{categoryName:'Right'}]]};},close(){}})};//";
  T.prototype.start = function () { this.opts.cdnBase = "data:text/javascript," + encodeURIComponent(fake) + "//"; return start.call(this); };
  const camera = (make) => Object.defineProperty(w.navigator, "mediaDevices", { configurable: true, value: { getUserMedia: make } }), hold = (l) => { w.__answer = l ? { landmarks: [hands[l]], handedness: [[{ categoryName: "Right" }]] } : { landmarks: [], handedness: [] }; };
  out.before = [text("cam"), text("copy"), $("skip").hidden];
  camera(async () => { throw new w.DOMException("no", "NotAllowedError"); }); $("cam").click(); await until("refused", () => /not allowed/.test(text("copy"))); out.refused = [text("cam"), $("skip").hidden, f.contentDocument.querySelectorAll("video").length];
  camera(async () => { throw new w.DOMException("no", "NotFoundError"); }); $("cam").click(); await until("no camera", () => /No camera/.test(text("copy")));
  const c = f.contentDocument.createElement("canvas"); c.width = 640; c.height = 480; const g = c.getContext("2d"); let n = 0; const paint = setInterval(() => { g.fillStyle = n++ % 2 ? "#345" : "#543"; g.fillRect(0, 0, 640, 480); }, 40);
  camera(async () => { await wait(slow); const s = c.captureStream(30); tracks.push(...s.getTracks()); return s; });
  $("cam").click(); await until("the first letter", () => /^C\\. .*Hold your hand up/.test(text("copy"))); out.asks = [text("copy"), word(), text("cam"), $("skip").hidden, f.contentDocument.body.dataset.letter, $("viewH").getAttribute("aria-pressed")];
  hold("V"); await until("another letter", () => /Yours reads as/.test(text("copy"))); out.other = [text("copy"), word()];
  hold("C"); await until("C read", () => /was read/.test(text("copy"))); out.read = [text("copy"), $("copy").className, word()]; hold(); await until("on to A", () => /^A\\. /.test(text("copy")) && f.contentDocument.body.dataset.letter === "A"); out.on = [word(), f.contentDocument.body.dataset.letter];
  $("skip").click(); await until("on to B", () => /^B\\. /.test(text("copy"))); hold("B"); await until("the end", () => /^Read /.test(text("copy"))); out.end = [text("copy"), word(), $("skip").hidden]; hold(); await wait(200);
  [...$("letters").children].find((b) => b.textContent === "J").click(); await until("J asked", () => /^J\\. /.test(text("copy"))); out.j = [text("copy")]; w.__answer = { film: [...Array(20).fill(film[0]), ...film] }; await until("J read", () => /Your J was read/.test(text("copy"))); hold(); await until("one letter", () => /^Read /.test(text("copy"))); out.j.push(text("copy"));
  $("text").value = "ll!"; $("form").requestSubmit(); await until("L asked", () => /^L\\. /.test(text("copy"))); hold("L"); await until("L read", () => /was read/.test(text("copy"))); out.twice = [word()]; await until("a double letter", () => /^Read /.test(text("copy"))); out.twice.push(text("copy"), word()); hold();
  $("text").value = "42"; $("form").requestSubmit(); out.none = [text("copy"), $("skip").hidden]; await wait(200);
  $("cam").click(); await wait(200); out.stopped = [text("copy"), text("cam"), $("skip").hidden, tracks.map((t) => t.readyState).join(), f.contentDocument.querySelectorAll("video").length, $("viewF").getAttribute("aria-pressed")]; $("text").value = "cab"; $("form").requestSubmit(); await until("spelling again", () => word() === "C [A] B"); out.again = text("state");
  slow = 300; $("cam").click(); await wait(100); $("cam").click(); await wait(700); out.early = [text("copy"), text("cam"), tracks.map((t) => t.readyState).join()];
  out.outside = w.performance.getEntriesByType("resource").map((e) => e.name).filter((n) => !n.startsWith(location.origin) && !/^(blob|data):/.test(n)); clearInterval(paint); return out; }`;
const pick = (l) => READER.kept.find((k, i) => k.letter === l && read.some(([a, b], j) => still[j] === k && a === b)).points.map(([x, y, z]) => ({ x, y, z }));
const rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { hands: Object.fromEntries([..."CVBL"].map((l) => [l, pick(l)])), film: film.Jr.map((h) => h.map(([x, y, z]) => ({ x, y, z }))) }, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors }), C = `C. ${FS.HOW.C}`;
    ok("!! the page asks for a word's letters one at a time with the hand close up, says what it reads instead, goes on when the letter is read or skipped, and counts them at the end; a double letter is copied once; J is read when it is drawn",
        rr.ok && (rr.pageErrors || []).length === 2 && rr.pageErrors.every((e) => /webcam denied or unavailable: no$/.test(e)) && J(x.asks) === J([`${C} Hold your hand up to the camera.`, "[C] A B", "Stop the camera", false, "C", "true"]) && J(x.other) === J([`${C} Yours reads as V.`, "[C] A B"]) && J(x.read) === J(["Your C was read.", "ok", "[C]:ok A B"]) &&
        J(x.on) === J(["C:ok [A] B", "A"]) && J(x.end) === J(["Read 2 of 3 letters. Spell another word, or press a letter.", "C:ok A:skipped B:ok", true]) && /^J\. /.test(x.j?.[0] || "") && x.j[1] === "Read 1 of 1 letter. Spell another word, or press a letter." && J(x.twice) === J(["L:ok [L]:ok !", "Read 2 of 2 letters. Spell another word, or press a letter.", "L:ok L:ok !"]) && J(x.none) === J(["There are no letters in that to copy.", true]), note);
    ok("!! it says so when the camera is refused or missing; stopping, or stopping while it loads, lets go of the camera and gives the page back; and no picture or anything else goes outside",
        J(x.before) === J(["Use my camera", "", true]) && J(x.refused) === J(["Use my camera", true, 0]) && J(x.stopped) === J(["", "Use my camera", true, "ended", 0, "true"]) && x.again === "Spelling 3 letters." && J(x.early) === J(["", "Use my camera", "ended,ended"]) && J(x.outside) === "[]"); }
// kept as this gate's report (written only under SWEK_GATE_REPORT=1), for whoever changes the reader next
gateReport("tools/ship/letterReader-selfcheck.mjs").table("48 recordings the classifier was never shown, each held for a second", ["the letter", "read as"], read.map(([a, b]) => [a, b ?? "not told"]))
    .table("J and Z drawn by two recorded hands each", ["how", "J read, of 2", "Z read, of 2"], ways.map((o, i) => [J(o).replace(/[{}"]/g, "") || "plain", count.J[i], count.Z[i]]))
    .table("a hand waved at random, 30 times 3 seconds", ["how", "read as J or Z"], Object.entries(false_)).skip("a person's own J or Z", "the recordings are single pictures").write();
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
