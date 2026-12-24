// WebGLEngine/tools/ship/avatarSees-selfcheck.mjs -- 2026-12-24
//
// The gate for an avatar that sees you: ui/avatarSees.mjs, the relay in ui/avatarSwitch.js, and the heads and eyes that turn.
// Run: node tools/ship/avatarSees-selfcheck.mjs (about 40 s; three headless pages at once). NO REAL CAMERA AND NO REAL FACE: the tracker is stood in for, with
// results of MediaPipe's shape. How well a real face is found, and whether .45 is a real person's smile, is not measured here.
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "../../ui/avatarSees.mjs";
import { turnHead } from "../../face/headTurn.mjs";
import { MOODS } from "../../ui/engineMoods.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const res = (x, y, l = 0, r = l) => ({ faceLandmarks: [[{ x: 0, y: 0 }, { x, y }]], faceBlendshapes: [{ categories: [{ categoryName: "mouthSmileLeft", score: l }, { categoryName: "mouthSmileRight", score: r }] }] });
{
    const f = W.readFace(res(0.2, 0.3, 0.8, 0.1)); ok("!! someone at the picture's left is at the screen's right, and higher is up; half a smirk is not a smile", Math.abs(f.x - 0.6) < 1e-9 && Math.abs(f.y - 0.4) < 1e-9 && f.smile === 0.1, J(f));
    ok("no face, or a broken result, is nobody", [null, {}, { faceLandmarks: [] }, { faceLandmarks: [[{}]] }, res(NaN, 0)].every((r) => W.readFace(r) === null));
    const run = (at, to) => { const w = W.createWatcher(), out = []; let s; for (let t = 0; t <= to; t += 80) { s = w.push(at(t), t); if (s.news) out.push(s.news + "@" + Math.round(t / 100) / 10); } return [out.join(), s]; }, face = (smile = 0, x = 0) => ({ x, y: 0, smile });
    const come = run((t) => (t > 2000 ? face() : null), 9000)[0]; ok("!! it greets you once when you come, after a moment and not at a flicker", come === "arrived@2.8" && run((t) => (t % 1600 < 300 ? face() : null), 9000)[0] === "", come);
    const cup = run((t) => (t > 4000 && t < 8000 ? null : face()), 12000)[0], bye = run((t) => (t > 4000 && t < 15000 ? null : face()), 20000)[0], long = run((t) => (t > 4000 && t < 40000 ? null : face()), 45000)[0];
    ok("!! hidden for four seconds is not gone; gone is told once; back soon is not greeted again, back later is", cup === "arrived@0.7" && bye === "arrived@0.7,left@10" && /^arrived@0.7,left@10,arrived@40.\d$/.test(long), J([cup, bye, long]));
    const grin = run((t) => face(t > 3000 ? 0.8 : 0.1), 60000)[0], twice = run((t) => face((t > 3000 && t < 5000) || t > 25000 ? 0.8 : 0.1), 30000)[0], quick = run((t) => face(t > 3000 && t < 3300 ? 0.9 : 0.1), 9000)[0];
    ok("!! a held smile is answered once, a second one again, and a twitch not at all", grin === "arrived@0.7,smiled@3.6" && /^arrived@0.7,smiled@3.6,smiled@25.\d$/.test(twice) && quick === "arrived@0.7", J([grin, twice, quick]));
    const jit = W.createWatcher(); let most = 0, prev = 0; for (let t = 0; t < 4000; t += 80) { const s = jit.push(face(0, 0.5 + 0.1 * (Math.round(t / 80) % 2 ? 1 : -1)), t); if (t > 1500) most = Math.max(most, Math.abs(s.x - prev)); prev = s.x; } ok("a jitter of a fifth of the way across is more than halved", most < 0.1 && Math.abs(prev - 0.5) < 0.08, J([most, prev]));
    ok("only two numbers and a yes or no pass, held to -1..1", J(W.cleanSee({ x: 9, y: -9, here: 1, picture: "x" })) === J({ x: 1, y: -1, here: true }) && [null, {}, { x: "1", y: 0 }, { x: NaN, y: 0 }].every((d) => W.cleanSee(d) === null));
    { const rot = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; }, h = Math.SQRT1_2;
        const seenBy = (P, back) => (yaw, pitch) => { const q = turnHead([...back], P, yaw, pitch), f = rot(q, [0, 0, 1]); return [0, 1, 2].map((r) => +(P[r] * f[0] + P[4 + r] * f[1] + P[8 + r] * f[2]).toFixed(3)); };   // where the face points, in the model
        const lying = seenBy([0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1], [0.5, 0.5, 0.5, 0.5]), tilted = seenBy([1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1], [-h, 0, 0, h]);
        ok("!! a head on a bone that lies on its side still turns about the model's own up, and tips about its side", [lying, tilted].every((s) => J(s(0, 0)) === J([0, 0, 1]) && Math.abs(s(0.5, 0)[0] - Math.sin(0.5)) < 2e-3 && Math.abs(s(0.5, 0)[1]) < 2e-3 && Math.abs(s(0, -0.3)[1] - Math.sin(0.3)) < 2e-3), J([lying(0, 0), lying(0.5, 0), tilted(0.5, 0), tilted(0, -0.3)])); }
    ok("each piece of news is a mood", ["arrived", "left", "smiled"].every((k) => MOODS[k]));
    const why = async (win, make) => { try { await W.watch({ see() {}, news() {}, win, make }); return "started"; } catch (e) { return e.message; } }; let off = 0; const bad = (name) => () => ({ onUpdate: () => () => { off++; }, stop() { off++; }, start: async () => { throw Object.assign(new Error("x"), { name }); } });
    const said = [await why({ isSecureContext: false, navigator: {} }), await why({}, bad("NotAllowedError")), await why({}, bad("NotFoundError")), await why({}, bad("TypeError"))]; ok("a camera that cannot be used says why, and nothing is left running", /secure page/.test(said[0]) && /not allowed/.test(said[1]) && /no camera/.test(said[2]) && /could not be loaded/.test(said[3]) && off === 6, J(said));
}
const page = (mode, body) => `async () => { localStorage.setItem("swek.serverAvatarMode", "${mode}"); const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 25000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(30); } }, out = {};
    const f = document.createElement("iframe"); f.style.cssText = "width:1200px;height:800px"; f.src = "/server.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); const w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id); await until(() => w._swekMoods && w._avatarSwitch && $("chatSee").onclick);
    let tell = null, stopped = 0, made = 0; w._faceTracker = () => { made++; return { onUpdate(fn) { tell = fn; return () => { tell = null; }; }, async start() {}, stop() { stopped++; } }; }; const res = (x, y, s = 0) => ({ faceLandmarks: [[{ x: 0, y: 0 }, { x, y }]], faceBlendshapes: [{ categories: [{ categoryName: "mouthSmileLeft", score: s }, { categoryName: "mouthSmileRight", score: s }] }] });
    const feed = async (x, y, s, ms) => { for (const t = performance.now(); performance.now() - t < ms; await wait(60)) if (tell) tell(null, x === null ? {} : res(x, y, s)); };
    ${body} return out; }`;
const SVG = page("svg", `out.before = made; const seen = []; w.addEventListener("swek:ai", (e) => seen.push([e.detail.from, e.detail.feeling, e.detail.move])); $("chatSee").click(); await until(() => tell); await wait(50); out.on = $("chatSee").getAttribute("aria-pressed"); await feed(0.1, 0.5, 0, 1800); const eye = () => d.querySelector(".botEyes circle").getAttribute("transform"); out.right = eye(); out.hello = seen[0];
    await feed(0.9, 0.5, 0.9, 1500); out.left = eye(); await until(() => seen.length > 1, 1500); out.smile = seen[1]; $("chatSee").click(); await wait(100); out.off = [stopped, tell === null, $("chatSee").getAttribute("aria-pressed"), eye()];`);
const LOOKS = (mode, page2) => page(mode, `const face = () => d.querySelector('iframe[src*="${page2}"]').contentWindow; await until(() => face().document.body.dataset.ai === "ready" || face().document.body.dataset.visi === "running"); $("chatSee").click(); await until(() => tell);
    ${mode === "visi" ? `let at = null; face().addEventListener("pointermove", (e) => { at = [e.clientX / face().innerWidth, e.clientY / face().innerHeight]; }); await until(() => { tell(null, res(0.1, 0.2)); return at && at[0] > 0.8; }, 8000); out.at = at;` : `out.heads = {}; const s = () => face().avatarStage;
    for (const m of ["stickman", "rigged", "person"]) { await w._avatarSwitch.set(m); await until(() => s() && s().clipNames().length && s().headPose); await wait(400); const turn = async (x, y) => { await feed(x, y, 0, 2600); return s().headPose(); }; const r = await turn(0.05, 0.5), l = await turn(0.95, 0.5), up = await turn(0.5, 0.05), down = await turn(0.5, 0.95); out.heads[m] = r && [r.bone, r.matrix, l.matrix, up.matrix, down.matrix]; }`}`);
const [a, b, c] = await Promise.all([SVG, LOOKS("visi", "visi"), LOOKS("stickman", "avatarstage")].map((script) => runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 110000 })));
// 1.4 is asked for (0.7 each way); RobotExpressive's own idle clip sways its head by a third of that, on top.
/** The turn from one head pose to another, about the model's own axes: [x, y, z] in radians. */
const turned = (p, q) => { const n = (m) => [0, 1, 2].map((i) => { const v = m.slice(i * 4, i * 4 + 3), k = Math.hypot(...v); return v.map((x) => x / k); }), A = n(p), B = n(q), R = (i, j) => A[0][j] * B[0][i] + A[1][j] * B[1][i] + A[2][j] * B[2][i], ang = Math.acos(Math.max(-1, Math.min(1, (R(0, 0) + R(1, 1) + R(2, 2) - 1) / 2))), k = ang / (2 * Math.sin(ang) || 1); return [(R(2, 1) - R(1, 2)) * k, (R(0, 2) - R(2, 0)) * k, (R(1, 0) - R(0, 1)) * k]; };
if (a.skipped) console.log(`  ----  the browser rows were not run: ${a.reason}`);
else {
    const x = a.result || {}, y = b.result || {}, z = c.result || {};
    ok("!! no camera until the button is pressed; then the SVG robot's eyes go to you, and it waves", x.before === 0 && x.on === "true" && /translate\(1\./.test(x.right || "") && /translate\(-1\./.test(x.left || "") && J(x.hello) === J(["engine", "warm", "wave"]), J(x) + (a.ok ? "" : a.reason));
    ok("!! a smile delights it", J(x.smile) === J(["engine", "delighted", "nod"]), J(x.smile)); ok("!! pressed again the camera is let go and it looks ahead", J(x.off) === J([1, true, "false", "translate(0.00,0.00)"]), J(x.off));
    ok("!! Visi's eyes follow, to the right and up", y.at && y.at[0] > 0.8 && y.at[1] < 0.35, J(y.at) + (b.ok ? "" : b.reason));
    for (const m of ["stickman", "rigged", "person"]) { const h = (z.heads || {})[m]; if (!h) { ok(`!! ${m}'s head turns to you`, false, c.reason); continue; } const side = turned(h[2], h[1]), tall = turned(h[4], h[3]); ok(`!! ${m}'s head turns to you: about upright for left and right, and looks up when you are up`, side[1] > 0.9 && side[1] < 2 && Math.abs(side[0]) < 0.35 && Math.abs(side[2]) < 0.35 && tall[0] < -0.35 && tall[0] > -0.95, h[0] + " " + J([side, tall].map((v) => v.map((n) => +n.toFixed(2))))); }
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
