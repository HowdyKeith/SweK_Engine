// WebGLEngine/tools/ship/flyEngineRender.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEngineRender-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md
//
//   node tools/ship/flyEngineRender.mjs --out <dir> [--name N] [--backend webgpu|webgl2] [--size 256] [--pose p0|p1] [--ball-dist 6] [--frames 1] [--approach 0.6] [--eyemap <json, OUTSIDE this repository>]
//
// What a fly in the ENGINE'S OWN SCENE sees. The scene is brain/flyEngineView.mjs's field (a checker ground, a sky, one lit red ball of radius 1.5 cm at fly azimuth 60 and elevation 10, --ball-dist
// cm away); it is drawn through gfx/device.js by the engine's own camera (render/liveCubeCapture.mjs), six cube faces, in a headless browser via tools/ship/webgpuHarness.mjs, then gathered by the
// gated gather into one number per ommatidium. --pose p0 faces world +x; p1 is pitched and banked (forward (0.5, 0.2, -0.84), rolled 25 degrees). With --frames N > 1 the fly flies STRAIGHT at the
// ball, keeping its heading, N viewpoints from the start to --approach of the way (0 to 0.9): the ball keeps its azimuth and elevation and grows, and the ground flows past.
// Written into <dir>, per frame i: <name>-f<i>-generic-right.svg and -left.svg (the left eye is the right eye's mirror image), and <name>-generic.json (every frame's viewpoint and values).
// With --eyemap: <name>-f<i>-zhao-right.svg, -left.svg and <name>-zhao.json for the REAL eye.
//
// *** ZHAO'S VALUES STAY OUTSIDE THE REPOSITORY (GPL-3; Keith 2026-11-30, Part 46). *** With --eyemap this REFUSES a map inside the repository, a map at any commit but the one Part 46 names, and an
// --out inside the repository: the pictures and the json carry the cells' positions, which are the map. Inside is asked of path.relative, not of a prefix test on two strings (the v4945 rig verify:
// the drive letter's case). The json holds the picture's plane positions and the values; no viewing direction and no hex index. The generic eye holds none of Zhao's values and may be written anywhere.
// Exit status: 0 done, 2 refused (a bad option or a path that is not allowed), 3 this machine has no render path (a render the gate cannot grade is not made).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("flyEngineRender", { values: { "--out": "string", "--name": "string", "--backend": "string", "--size": "string", "--pose": "string", "--ball-dist": "string", "--frames": "string", "--approach": "string", "--eyemap": "string" }, flags: [] });
const TAG = "[flyEngineRender]";
const repoRoot = () => { try { return fs.realpathSync(execFileSync("git", ["-C", ENG, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()); } catch { return fs.realpathSync(path.dirname(ENG)); } };
const insideOf = (root, p) => { const r = path.relative(root, p); return r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r); };   // win32-ok: only a leading ".." + path.sep is read, so the backslashes are the platform's own; "" is the root itself
const realOrSelf = (p) => { let q = path.resolve(p); const tail = []; for (;;) { try { return path.join(fs.realpathSync(q), ...tail); } catch { const up = path.dirname(q); if (up === q) return path.resolve(p); tail.unshift(path.basename(q)); q = up; } } };
const refuse = (msg, code = 2) => { console.error(`${TAG} REFUSED: ${msg}`); process.exit(code); };
const num = (s, what, lo, hi, int = false) => { const v = Number(s); if (!Number.isFinite(v) || v < lo || v > hi || (int && !Number.isInteger(v))) refuse(`${what} ${s} -- ${int ? "a whole number" : "a number"} from ${lo} to ${hi}`); return v; };

const v = cli.values, outDir = v["--out"], eyemapPath = v["--eyemap"], name = v["--name"] || "fly";
if (!outDir && !eyemapPath && !v["--backend"] && !v["--pose"] && !v["--frames"]) {
    console.log(`${TAG} would draw the engine's field through gfx/device.js from the fly's viewpoint (--pose p0|p1, the ball --ball-dist cm away, --frames N viewpoints flying at it), gather the generic eye's 757 cells and write <name>-f<i>-generic-{right,left}.svg and <name>-generic.json into --out; with --eyemap <json outside this repository> and --out outside it too, the real eye's as well. Nothing was drawn.`);
    process.exit(0);
}
if (!outDir) refuse("--out is needed to run");
if (!/^[A-Za-z0-9_.-]{1,60}$/.test(name)) refuse(`--name ${name} -- letters, digits, _ . - only`);
const backend = v["--backend"] || "webgpu", pose = v["--pose"] || "p0";
if (!["webgpu", "webgl2"].includes(backend)) refuse(`--backend ${backend} -- webgpu or webgl2`);
if (!["p0", "p1"].includes(pose)) refuse(`--pose ${pose} -- p0 or p1`);
const size = num(v["--size"] || "256", "--size", 32, 1024, true), ballDist = num(v["--ball-dist"] || "6", "--ball-dist", 3, 50), frames = num(v["--frames"] || "1", "--frames", 1, 16, true), approach = num(v["--approach"] || "0.6", "--approach", 0, 0.9);
// added after the first sweep, from a probe: --frames 3 --approach 0.8 at the default 6 cm drew frame 2 INSIDE the ball (the surface is reached at (6 - 1.5) / 6 = 0.75) and the whole view was the ball's inside, dark, with nothing said.
// A flight that ends in the ball is a different picture from the one asked for, so it is refused (with one frame the eye does not move and --approach is not used).
const BALL_R = 1.5, reach = (ballDist - BALL_R) / ballDist;
if (frames > 1 && approach >= reach) refuse(`--approach ${approach} with --ball-dist ${ballDist} puts the eye inside the ball (radius ${BALL_R}): it reaches the surface at ${reach.toFixed(3)}; use less than that`);
const root = repoRoot();

let zhao = null;
if (eyemapPath) {
    const emReal = realOrSelf(eyemapPath);
    if (insideOf(root, emReal)) refuse(`--eyemap ${eyemapPath} is inside this repository; Zhao's values are kept outside it (Part 46)`);
    if (insideOf(root, realOrSelf(outDir))) refuse(`--out ${outDir} is inside this repository and --eyemap was given: the pictures hold the cells' positions, which are Zhao's map; write them outside it (Part 46)`);
    const map = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (map.commit !== C.CAL.eyemapCommit) refuse(`the map is from commit ${map.commit}, Part 46 names ${C.CAL.eyemapCommit}`);
    if (!Array.isArray(map.columns) || map.columns.length < 3 || !map.columns.every((c) => Array.isArray(c.dir) && c.dir.length === 3)) refuse("the map has no columns with a dir");
    zhao = F.latticeFromDirections(map.columns.map((c) => c.dir));
}
const skip = webgpuSkipReason();
if (skip) refuse(`no render path on this machine: ${skip}`, 3);

// the viewpoints: a straight flight at the ball, the heading kept
const P0 = pose === "p1" ? V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }) : V.makePose();
const ball = V.bodyAt(P0, 60, 10, ballDist, BALL_R), scene = V.makeScene({ balls: [ball] });
const views = Array.from({ length: frames }, (_, i) => { const t = frames > 1 ? (approach * i) / (frames - 1) : 0; return { t, P: V.makePose({ eye: P0.eye.map((e, k) => e + (ball.c[k] - e) * t), forward: P0.f, up: P0.u }) }; });

const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, args: { scene, eyes: views.map((x) => x.P.eye), size, backend }, script: `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: a.backend, offscreen: a.backend === "webgpu" });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const cubes = []; for (const eye of a.eyes) cubes.push(V.packCube(await V.captureField(dev, a.scene, eye, { size: a.size })));
    dev.destroy(); return { errs, cubes };
}` });
if (!r.ok || !r.result) refuse(`the engine's render did not run: ${String(r.reason || r.error || (r.pageErrors || []).join(" | ")).slice(0, 300)}`, 3);
if (r.result.errs.length) refuse(`the device reported errors: ${r.result.errs.join(" | ").slice(0, 300)}`, 3);

fs.mkdirSync(outDir, { recursive: true });
const summary = (a) => { const s = Float64Array.from(a).sort(); return `min ${s[0].toFixed(3)} median ${s[s.length >> 1].toFixed(3)} max ${s[s.length - 1].toFixed(3)}`; };
const panos = views.map((x, i) => V.panoramaFromCube(V.unpackCube(r.result.cubes[i]), x.P, { width: 1024, height: 512, ss: 2 }));
const write = (label, eye, pitch) => {
    const left = F.mirrorEye(eye), vr = panos.map((p) => F.eyeView(p, eye)), vl = panos.map((p) => F.eyeView(p, left)), hi = Math.max(...vr.flatMap((a) => Array.from(a)), ...vl.flatMap((a) => Array.from(a)));
    views.forEach((x, i) => {
        const o = (s) => path.join(outDir, `${name}-f${i}-${label}-${s}`);
        fs.writeFileSync(o("right.svg"), F.eyeSvg(eye, vr[i], { lo: 0, hi, pitchDeg: pitch, title: `${label} right eye, ${name} frame ${i}` }) + "\n");
        fs.writeFileSync(o("left.svg"), F.eyeSvg(left, vl[i], { lo: 0, hi, pitchDeg: pitch, title: `${label} left eye, ${name} frame ${i}` }) + "\n");
        console.log(`${TAG} ${label} frame ${i}: eye (${x.P.eye.map((e) => e.toFixed(2)).join(", ")}), t ${x.t.toFixed(2)}; right ${summary(vr[i])}; left ${summary(vl[i])}`);
    });
    fs.writeFileSync(path.join(outDir, `${name}-${label}.json`), JSON.stringify({ name, eye: label, backend, size, pose, ballDist, approach, n: eye.n, pitchDeg: pitch, scale: hi, planeRight: Array.from(eye.plane), planeLeft: Array.from(left.plane),
        frames: views.map((x, i) => ({ eye: x.P.eye, t: x.t, right: Array.from(vr[i]), left: Array.from(vl[i]) })) }) + "\n");
};
write("generic", F.makeEye(), F.EYE.pitchDeg);
if (zhao) {
    const nn = []; for (let k = 0; k < zhao.n; k++) { let m = 1e9; for (let q = 0; q < zhao.n; q++) if (q !== k) m = Math.min(m, F.angleDeg([zhao.dirs[3 * k], zhao.dirs[3 * k + 1], zhao.dirs[3 * k + 2]], [zhao.dirs[3 * q], zhao.dirs[3 * q + 1], zhao.dirs[3 * q + 2]])); nn.push(m); }
    nn.sort((a, b) => a - b); const pitch = nn[nn.length >> 1];
    console.log(`${TAG} the handed-in map: ${zhao.n} cells, axis at azimuth ${F.azelOf(zhao.axis).az.toFixed(1)}, elevation ${F.azelOf(zhao.axis).el.toFixed(1)}; the nearest neighbour is ${pitch.toFixed(2)} degrees away (median)`);
    write("zhao", zhao, pitch);
}
