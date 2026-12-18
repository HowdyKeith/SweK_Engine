// WebGLEngine/tools/ship/flyEngineRender-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyEngineRender-selfcheck.mjs
//
// THE GATE OF tools/ship/flyEngineRender.mjs (registered with brain/FLY_ENGINE_VIEW_WIP.md, step 3 of its code list). The command draws the engine's field through gfx/device.js and gathers the
// fly's eye; brain/flyEngineView-selfcheck.mjs holds the module's numbers, this holds the COMMAND: its refusals, that a run writes what it says, that what it writes is the module's own
// numbers (recomputed here from a second, separate capture of the same viewpoints on the same backend), that a flight at the ball moves the eye along the line to the ball and puts the change in the
// RIGHT eye, that a handed-in map (a SYNTHETIC one here: no value of Zhao's eye map is read or written anywhere in this gate) is drawn only as positions and values, and the three refusals that keep a
// real map outside the repository.
//   1  THE REFUSALS   a dry run, every bad option named, an unknown option, a map inside the repository, a map at another commit, an output inside the repository when a map is given
//   2  A RUN          the files, the json, the module's numbers, the flight's geometry, the right eye, the left eye as a mirror, both backends
//   3  A HANDED-IN MAP  drawn, and written as positions and values only
//   4  THE TEXT       what the command's source must keep doing
// SABOTAGE LOG (2026-12-12; 21 single mutations of tools/ship/flyEngineRender.mjs, each run against this gate, the command restored and md5-checked after each):
//   FIRST SWEEP, 38 rows. 18 of 21 red BY NAME (the number is how many rows went red):
//     T1 the map-inside-the-repo check off (1)          T2 the commit check off (1)                 T3 the out-inside-the-repo check off (1)    T4 "inside" asked as a prefix test (1)
//     T5 the json also writes the viewing directions (2) T6 frames ignored (4)                       T7 approach ignored (2)                      T8 the flight flies AWAY from the ball (3)
//     T9 the left eye not mirrored (3)                   T10a --backend ignored (2)                  T11 --size not passed to the page (1)        T12 --pose ignored (1)
//     T13 the --name pattern loosened (1)                T16 panorama sub-sampling 1 (1)             T17 the ball one cm farther (2)              T18 --size lower bound 1 (1)
//     T19 an unknown backend accepted (1)                T20 the json does not say the pose (1)
//   THREE SURVIVORS, 0 red, each a finding about THIS gate:
//     T10b  the json said "webgl2" and the page drew on webgpu: nothing compared the webgl2 numbers with anything. Now two rows: the numbers equal the module's on a webgl2 capture made here (1e-12), and they are not the
//           webgpu run's (the backends differ by 0.227 of full scale in the worst cell at size 64).
//     T14   the scale taken from frame 0's right eye alone: EQUIVALENT on every run measured (3-frame p0, p1, webgl2, 1-frame p0, all at size 64 -- the largest value, the light ground's 0.7815, is in frame 0's right eye in each;
//           the scene has no brighter thing). No data row can see it; a text row now holds the shape of the max over every frame and both eyes. Said plainly: this guard reads code, not numbers.
//     T15   "no render path" exiting 2 instead of 3: this machine HAS a render path, and the only row was a text row. A loader hook now swaps playwrightResolve for a stub that says no, and the command is run for real: status 3,
//           the reason in the message, nothing written.
//   SECOND SWEEP, 42 rows, the survivors again plus new ones, all red BY NAME: T10b 2, T14 1, T14b (frame 0 of both eyes) 1, T14c (right eye only) 1, T15 1, T21 (the no-render-path check off) 1, T22 (the message drops the reason) 1,
//     T24 (the output folder made before the render path is checked) 1, T27 (the json does not say the backend) 2.
//   ONE MORE 0-red, reported and left: T26 webgl2 drawn with offscreen:true is EQUIVALENT -- the device-level `offscreen` option is read only on the webgpu path (gfx/device.js, requestDevice, the webgpu branch); the webgl2
//     path reads offscreen per frame, and the capture asks per frame.
//   A GUARD ADDED AFTER THE SWEEP, from a probe (--frames 3 --approach 0.8 at the default 6 cm drew frame 2 INSIDE the 1.5 cm ball: the surface is reached at (6 - 1.5) / 6 = 0.75, the view was the ball's dark inside, and nothing
//     said so): a flight that ends at or past the surface is refused, with one frame excepted (the eye does not move). THIRD SWEEP, 45 rows, 8 mutants, all red BY NAME: U1 the refusal off (2), U2 on the surface allowed (1),
//     U3 refused even with one frame (1), U4 the reach too small (7), U5 the reach too big (2), U6 the ball drawn with another radius than the guard's (2), T17 re-anchored, the ball a cm farther (3), U7 the message drops the number (2).
//   NOT mutated, and why: the ball's fixed fly-frame direction (az 60, el 10, r 1.5) and the start eye, because the gate rebuilds them from the same module constants (a change to both together is not one this gate can see).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
const CMD = path.join(HERE, "flyEngineRender.mjs");
let n = 0, fails = 0;
const sec = (s) => console.log("\n" + s);
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const run = (args) => { const r = spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 200000 }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyEngineRender-"));
const rd = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x));
const stray = path.join(ENG, "..", "scratch-not-written"), fixture = path.join(HERE, "__flyEngineRender-fixture-map.json");
const cleanup = () => { fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(stray, { recursive: true, force: true }); fs.rmSync(fixture, { force: true }); };
process.on("exit", cleanup);

const skip = webgpuSkipReason();
// ============================================================================================================================================
sec("1. THE REFUSALS");
{
    const dry = run([]), before = fs.readdirSync(tmp).length;
    ok("with no options it says what it would do, draws nothing and exits 0", dry.status === 0 && /would draw the engine's field/.test(dry.stdout) && /Nothing was drawn/.test(dry.stdout) && fs.readdirSync(tmp).length === before);
    const bad = [
        [["--frames", "2"], 2, /--out is needed/], [["--out", tmp, "--name", "a b"], 2, /--name a b/], [["--out", tmp, "--backend", "foo"], 2, /--backend foo/], [["--out", tmp, "--pose", "p9"], 2, /--pose p9/],
        [["--out", tmp, "--size", "8"], 2, /--size 8/], [["--out", tmp, "--size", "2000"], 2, /--size 2000/], [["--out", tmp, "--size", "64.5"], 2, /--size 64.5/], [["--out", tmp, "--ball-dist", "1"], 2, /--ball-dist 1/],
        [["--out", tmp, "--frames", "0"], 2, /--frames 0/], [["--out", tmp, "--frames", "17"], 2, /--frames 17/], [["--out", tmp, "--frames", "1.5"], 2, /--frames 1.5/], [["--out", tmp, "--approach", "1"], 2, /--approach 1/],
        [["--out", tmp, "--approach", "-0.1"], 2, /--approach -0.1/], [["--out", tmp, "--size", "abc"], 2, /--size abc/],
    ];
    for (const [args, status, re] of bad) { const r = run(args); ok(`${args.join(" ")} is refused by name`, r.status === status && re.test(r.stderr), r.stderr.trim().slice(0, 110)); }
    const unk = run(["--out", tmp, "--nope", "1"]);
    ok("an unknown option is refused (cliArgs), not ignored", unk.status !== 0 && /nope/.test(unk.stderr + unk.stdout), `${unk.status} ${(unk.stderr + unk.stdout).trim().slice(0, 100)}`);
    const dirs = Array.from(F.makeEye().dirs), cols = []; for (let k = 0; k < dirs.length; k += 3) cols.push({ dir: [dirs[k], dirs[k + 1], dirs[k + 2]] });
    const goodMap = { commit: C.CAL.eyemapCommit, columns: cols }, mapOut = path.join(tmp, "map.json"); fs.writeFileSync(mapOut, JSON.stringify(goodMap));
    fs.writeFileSync(fixture, JSON.stringify(goodMap));
    const inRepo = run(["--out", path.join(tmp, "o1"), "--eyemap", fixture]);
    ok("a map INSIDE the repository is refused for being inside", inRepo.status === 2 && /inside this repository/.test(inRepo.stderr), inRepo.stderr.trim().slice(0, 110));
    fs.rmSync(fixture, { force: true });
    const badCommit = path.join(tmp, "badcommit.json"); fs.writeFileSync(badCommit, JSON.stringify({ commit: "0".repeat(40), columns: cols }));
    const wrong = run(["--out", path.join(tmp, "o2"), "--eyemap", badCommit]);
    ok("a map at another commit is refused", wrong.status === 2 && /Part 46 names/.test(wrong.stderr), wrong.stderr.trim().slice(0, 110));
    const outIn = run(["--out", stray, "--eyemap", mapOut]), made = fs.existsSync(stray); fs.rmSync(stray, { recursive: true, force: true });
    ok("an --out inside the repository is refused when a map is given, and nothing is created there", outIn.status === 2 && /--out .* inside this repository/.test(outIn.stderr) && !made, outIn.stderr.trim().slice(0, 110));
    const noCols = path.join(tmp, "nocols.json"); fs.writeFileSync(noCols, JSON.stringify({ commit: C.CAL.eyemapCommit, columns: [{ hex: 1 }, { hex: 2 }, { hex: 3 }] }));
    const nc = run(["--out", path.join(tmp, "o3"), "--eyemap", noCols]);
    ok("a map with no viewing directions is refused", nc.status === 2 && /no columns with a dir/.test(nc.stderr), nc.stderr.trim().slice(0, 110));

    // a machine with no render path (added after the command's sweep: the status-3 mutant went 0 red, because this machine HAS a render path and the only row was a text row). A loader hook swaps the module that
    // answers "can this machine render" for one that says no; the command is otherwise untouched, so the whole of its own route to the refusal runs.
    const hk = path.join(tmp, "hook"); fs.mkdirSync(hk, { recursive: true });
    const realUrl = pathToFileURL(path.join(HERE, "playwrightResolve.mjs")).href, stubUrl = pathToFileURL(path.join(hk, "stub.mjs")).href, hooksUrl = pathToFileURL(path.join(hk, "hooks.mjs")).href;
    fs.writeFileSync(path.join(hk, "hooks.mjs"), `export async function resolve(spec, ctx, next) { if (/(^|\\/)playwrightResolve\\.mjs$/.test(spec)) return { url: ${JSON.stringify(stubUrl)}, shortCircuit: true }; return next(spec, ctx); }\n`);
    fs.writeFileSync(path.join(hk, "register.mjs"), `import { register } from "node:module"; register(${JSON.stringify(hooksUrl)});\n`);
    fs.writeFileSync(path.join(hk, "stub.mjs"), `export * from ${JSON.stringify(realUrl + "?real")};\nexport function resolvePlaywright() { return { chromium: null, from: "" }; }\nexport function browserSkipReason() { return "stub: this machine has no render path"; }\n`);
    // the hook as a file URL, named once (Windows needs a URL for --import; tools/ship/windowsImport-selfcheck reads a variable assigned through pathToFileURL, not a call nested in a call)
    const HOOK_URL = pathToFileURL(path.join(hk, "register.mjs")).href;
    const noPath = spawnSync(process.execPath, ["--import", HOOK_URL, CMD, "--out", path.join(tmp, "o4"), "--size", "32"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("a machine with no render path is refused with status 3 (not 2, not a silent 0), says why, and writes nothing", noPath.status === 3 && /no render path on this machine: stub: this machine has no render path/.test(noPath.stderr || "") && !fs.existsSync(path.join(tmp, "o4")), `${noPath.status} ${(noPath.stderr || "").trim().slice(0, 100)}`);

    // a flight that ends INSIDE the ball (added after the sweep, from a probe: --frames 3 --approach 0.8 at 6 cm drew frame 2 inside the 1.5 cm ball, the whole view its dark inside, with nothing said). The surface is reached at
    // (dist - 1.5) / dist: 0.75 at 6 cm, 0.5 at 3 cm. With one frame the eye does not move and --approach is not used. The no-render-path stub makes "was not refused" visible as status 3 without drawing anything.
    const inside = run(["--out", path.join(tmp, "o5"), "--frames", "3", "--approach", "0.8"]);
    ok("a flight that would end inside the ball is refused by name (0.8 of the way to a ball 6 cm off, whose surface is at 0.75), and writes nothing", inside.status === 2 && /puts the eye inside the ball/.test(inside.stderr) && /0\.750/.test(inside.stderr) && !fs.existsSync(path.join(tmp, "o5")), inside.stderr.trim().slice(0, 130));
    const onSurface = run(["--out", path.join(tmp, "o6"), "--frames", "2", "--ball-dist", "3", "--approach", "0.5"]);
    ok("and a flight that ends EXACTLY on the surface (0.5 of the way to a ball 3 cm off) is refused too: the eye is on the ball, not looking at it", onSurface.status === 2 && /puts the eye inside the ball/.test(onSurface.stderr) && /0\.500/.test(onSurface.stderr), onSurface.stderr.trim().slice(0, 130));
    const hookRun = (args) => spawnSync(process.execPath, ["--import", HOOK_URL, CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    const oneFrame = hookRun(["--out", path.join(tmp, "o7"), "--ball-dist", "3", "--approach", "0.9"]), justShort = hookRun(["--out", path.join(tmp, "o8"), "--frames", "2", "--approach", "0.74"]);
    ok("with ONE frame --approach is not used, so 0.9 at 3 cm is not refused (the run goes on to the no-render-path stub, status 3), and 0.74 at 6 cm with two frames, just short of the surface, is not refused either", oneFrame.status === 3 && justShort.status === 3 && !/inside the ball/.test((oneFrame.stderr || "") + (justShort.stderr || "")), `${oneFrame.status} ${justShort.status}`);
}

// ============================================================================================================================================
sec("2. A RUN (the engine's own render; the second capture below is the gate's, not the command's)");
const SIZE = 64, APPROACH = 0.6;
let J = null;
if (skip) ok("the engine's render path is available here (a gate that cannot render cannot grade the command)", false, skip);
else {
    const out = path.join(tmp, "run1"), r = run(["--out", out, "--name", "g", "--size", String(SIZE), "--frames", "2", "--approach", String(APPROACH)]);
    ok("a two-frame run exits 0 and says so for each frame", r.status === 0 && /generic frame 0/.test(r.stdout) && /generic frame 1/.test(r.stdout), r.status === 0 ? "" : r.stderr.trim().slice(0, 200));
    const files = fs.existsSync(out) ? fs.readdirSync(out).sort() : [];
    ok("it writes four pictures and one json (two frames, two eyes)", files.join(",") === "g-f0-generic-left.svg,g-f0-generic-right.svg,g-f1-generic-left.svg,g-f1-generic-right.svg,g-generic.json", files.join(","));
    J = files.includes("g-generic.json") ? rd(path.join(out, "g-generic.json")) : null;
    if (J) {
        ok("the json carries 757 cells, two frames and 757 values for each eye in each", J.n === 757 && J.frames.length === 2 && J.frames.every((f) => f.right.length === 757 && f.left.length === 757) && J.backend === "webgpu" && J.size === SIZE, `n ${J.n}, frames ${J.frames.length}`);
        const pics = files.filter((f) => f.endsWith(".svg")).map((f) => (fs.readFileSync(path.join(out, f), "utf8").match(/<polygon/g) || []).length);
        ok("each picture is 757 hexagons", pics.length === 4 && pics.every((c) => c === 757), pics.join(","));
        const P0 = V.makePose(), ball = V.bodyAt(P0, 60, 10, 6, 1.5), want = P0.eye.map((e, k) => e + (ball.c[k] - e) * APPROACH);
        ok("frame 0 is the start (0.7, 2, 0.3) and frame 1 is 0.6 of the way to the ball along the straight line (the heading kept)", J.frames[0].eye.every((e, k) => Math.abs(e - P0.eye[k]) < 1e-9) && J.frames[1].eye.every((e, k) => Math.abs(e - want[k]) < 1e-9) && Math.abs(J.frames[1].t - APPROACH) < 1e-12, `${J.frames[1].eye.map(f4)} vs ${want.map(f4)}`);
        const all = J.frames.flatMap((f) => [...f.right, ...f.left]);
        ok("the json's scale is the largest value over BOTH eyes and ALL frames, so the pictures are comparable with each other", Math.abs(J.scale - Math.max(...all)) < 1e-12, `${f4(J.scale)}`);
        const left = F.mirrorEye(F.makeEye()), pr = Array.from(F.makeEye().plane), pl = Array.from(left.plane);
        ok("the left eye's cells are the right eye's with y negated (the picture's plane differs, the cells' count and order do not)", J.planeRight.length === pr.length && J.planeRight.every((x, i) => Math.abs(x - pr[i]) < 1e-12) && J.planeLeft.every((x, i) => Math.abs(x - pl[i]) < 1e-12));
        const med = (a) => { const t = Float64Array.from(a).sort(); return t[t.length >> 1]; }, dark = (a) => a.filter((v) => v < 0.4).length;
        const mr = [med(J.frames[0].right), med(J.frames[1].right)], ml = [med(J.frames[0].left), med(J.frames[1].left)], dr = dark(J.frames[1].right) - dark(J.frames[0].right), dl = dark(J.frames[1].left) - dark(J.frames[0].left);
        say(`flying at the ball: the right eye's median ${f4(mr[0])} -> ${f4(mr[1])}, the left's ${f4(ml[0])} -> ${f4(ml[1])}; cells darker than 0.4 change by ${dr} on the right and ${dl} on the left`);
        ok("a flight at a ball on the fly's RIGHT darkens the right eye and not the left: the right eye's median falls by more than 0.1 of full scale and the left's moves by less than 0.02, and the dark cells grow by 100 or more on the right and by fewer than 60 on the left (the first draft counted cells that change by more than 5 percent and expected the left to hold still: wrong, the ground flows past BOTH eyes, 456 and 238 cells)",
            mr[0] - mr[1] > 0.1 && Math.abs(ml[0] - ml[1]) < 0.02 && dr >= 100 && Math.abs(dl) < 60, `${f4(mr[0] - mr[1])} ${f4(ml[0] - ml[1])} ${dr} ${dl}`);

        // the module's own numbers, from a separate capture of the same two viewpoints
        const eyes = J.frames.map((f) => f.eye), cap = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 200000, args: { scene: V.makeScene({ balls: [ball] }), eyes, size: SIZE }, script: `async (a) => {
            const { requestDevice } = await import("/gfx/device.js"); const V = await import("/brain/flyEngineView.mjs");
            const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
            const cubes = []; for (const eye of a.eyes) cubes.push(V.packCube(await V.captureField(dev, a.scene, eye, { size: a.size }))); dev.destroy(); return { cubes };
        }` });
        if (cap.ok && cap.result) {
            const eye = F.makeEye(); let worst = 0;
            J.frames.forEach((f, i) => { const P = V.makePose({ eye: f.eye, forward: P0.f, up: P0.u }), pano = V.panoramaFromCube(V.unpackCube(cap.result.cubes[i]), P, { width: 1024, height: 512, ss: 2 }), vr = F.eyeView(pano, eye), vl = F.eyeView(pano, F.mirrorEye(eye));
                for (let k = 0; k < 757; k++) worst = Math.max(worst, Math.abs(vr[k] - f.right[k]), Math.abs(vl[k] - f.left[k])); });
            ok("what the command wrote is the MODULE'S numbers: a second capture of the same two viewpoints, gathered here, matches the json to 1e-12 in all 3028 values", worst < 1e-12, worst.toExponential(1));
        } else ok("the gate's own capture ran", false, String(cap.reason || cap.error || "").slice(0, 200));
    }
    const w2 = run(["--out", path.join(tmp, "run2"), "--name", "w", "--size", String(SIZE), "--backend", "webgl2"]), j2 = fs.existsSync(path.join(tmp, "run2", "w-generic.json")) ? rd(path.join(tmp, "run2", "w-generic.json")) : null;
    ok("--backend webgl2 runs the other backend (the json says which) and writes one frame", w2.status === 0 && j2 && j2.backend === "webgl2" && j2.frames.length === 1, w2.stderr.trim().slice(0, 150));
    if (j2) {
        // added after the command's sweep: the mutant that told the JSON "webgl2" and ran the page on webgpu went 0 red, because nothing here compared the numbers. At size 64 the two backends differ by 0.227 of full scale in the worst cell
        // (measured when this row was written), so a run on the wrong backend cannot match this capture and the gate can tell them apart.
        const P0w = V.makePose(), ballw = V.bodyAt(P0w, 60, 10, 6, 1.5);
        const cw = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 200000, args: { scene: V.makeScene({ balls: [ballw] }), eyes: [P0w.eye], size: SIZE }, script: `async (a) => {
            const { requestDevice } = await import("/gfx/device.js"); const V = await import("/brain/flyEngineView.mjs");
            const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const dev = await requestDevice(cv, { backend: "webgl2", offscreen: false });
            const cubes = []; for (const eye of a.eyes) cubes.push(V.packCube(await V.captureField(dev, a.scene, eye, { size: a.size }))); dev.destroy(); return { cubes };
        }` });
        if (cw.ok && cw.result) {
            const eye = F.makeEye(), pano = V.panoramaFromCube(V.unpackCube(cw.result.cubes[0]), P0w, { width: 1024, height: 512, ss: 2 }), vr = F.eyeView(pano, eye), vl = F.eyeView(pano, F.mirrorEye(eye));
            let worst = 0, vsGpu = 0; const g0 = J ? J.frames[0] : null;
            for (let k = 0; k < 757; k++) { worst = Math.max(worst, Math.abs(vr[k] - j2.frames[0].right[k]), Math.abs(vl[k] - j2.frames[0].left[k])); if (g0) vsGpu = Math.max(vsGpu, Math.abs(j2.frames[0].right[k] - g0.right[k]), Math.abs(j2.frames[0].left[k] - g0.left[k])); }
            ok("what a --backend webgl2 run wrote is the module's numbers on a webgl2 capture made here (1e-12 in all 1514 values)", worst < 1e-12, worst.toExponential(1));
            ok("and they are NOT the webgpu run's: the two backends disagree by more than 0.05 of full scale in some cell at this size, so a run that said webgl2 and drew webgpu would not pass", vsGpu > 0.05, vsGpu.toFixed(3));
        } else ok("the gate's own webgl2 capture ran", false, String(cw.reason || cw.error || "").slice(0, 200));
    }
    const p1 = run(["--out", path.join(tmp, "run3"), "--name", "p", "--size", String(SIZE), "--pose", "p1"]), j3 = fs.existsSync(path.join(tmp, "run3", "p-generic.json")) ? rd(path.join(tmp, "run3", "p-generic.json")) : null;
    ok("--pose p1 (pitched and banked) is a different view from p0: its json says p1 and its values are not p0's", p1.status === 0 && j3 && j3.pose === "p1" && J && j3.frames[0].right.some((v, i) => Math.abs(v - J.frames[0].right[i]) > 0.01), p1.stderr.trim().slice(0, 150));

    // ========================================================================================================================================
    sec("3. A HANDED-IN MAP (SYNTHETIC: the generic lattice's own directions, in a file outside the repository)");
    const dirs = Array.from(F.makeEye().dirs), cols = []; for (let k = 0; k < dirs.length; k += 3) cols.push({ dir: [dirs[k], dirs[k + 1], dirs[k + 2]], hex: [k, k], mi1: "secret" });
    const mapFile = path.join(tmp, "synthetic.json"); fs.writeFileSync(mapFile, JSON.stringify({ commit: C.CAL.eyemapCommit, columns: cols }));
    const outZ = path.join(tmp, "runz"), rz = run(["--out", outZ, "--name", "z", "--size", String(SIZE), "--eyemap", mapFile]), fz = fs.existsSync(outZ) ? fs.readdirSync(outZ).sort() : [];
    ok("with a map it writes the generic eye's files AND the handed-in eye's (zhao) files", rz.status === 0 && fz.includes("z-f0-zhao-right.svg") && fz.includes("z-f0-zhao-left.svg") && fz.includes("z-zhao.json") && fz.includes("z-generic.json") && /the handed-in map: 757 cells/.test(rz.stdout), rz.stderr.trim().slice(0, 150));
    if (fz.includes("z-zhao.json")) {
        const txt = fs.readFileSync(path.join(outZ, "z-zhao.json"), "utf8"), Z = JSON.parse(txt);
        ok("the handed-in eye's json holds the picture's plane positions and the values, and NOTHING else of the map: no dir, no hex, no mi1 (the synthetic map's columns carried all three)", !/"dirs?"|"hex"|"mi1"|secret/.test(txt) && Z.planeRight.length === 2 * 757 && Z.frames[0].right.length === 757);
        const G = rd(path.join(outZ, "z-generic.json"));
        ok("a map that IS the generic lattice gathers the generic eye's numbers (the same cells, the same panorama): a pipeline check, not a finding about any eye", Z.frames[0].right.every((v, i) => Math.abs(v - G.frames[0].right[i]) < 1e-9), "");
    }
}

// ============================================================================================================================================
sec("4. THE TEXT (what the command's source must keep doing)");
{
    const src = fs.readFileSync(CMD, "utf8");
    ok("the command asks path.relative whether a path is inside the repository, and keeps no prefix test on two spelled strings (the drive letter's case is not the repository's)", /path\.relative\(root/.test(src) && !/startsWith\(\s*root\s*\+/.test(src) && !/startsWith\(\s*ENG\s*\+/.test(src));
    const js = src.match(/JSON\.stringify\(\{[\s\S]*?\}\) \+ "\\n"\)/);
    ok("it writes the real eye's files only as positions and values (the json is built from the planes and the values, and the object it stringifies names no dirs, no hex index, no column, no mi1)", !!js && /planeRight: Array\.from\(eye\.plane\)/.test(js[0]) && !/dirs|hex|columns|mi1/.test(js[0]), js ? "" : "the writer was not found");
    ok("a machine with no render path is refused with status 3, not 2 and not a silent success", /refuse\(`no render path on this machine/.test(src) && /, 3\)/.test(src));
    // the scale: every run measured (a 3-frame p0, a p1, a webgl2, a 1-frame p0, at size 64) has its largest value, 0.7815 (the light ground, whole 8-bit 200,200,190), in frame 0's right eye -- so a scale taken from frame 0's right eye
    // alone gives the same number and went 0 red; no data row can see it, and the row below reads the code instead. The data row above (scale = the largest value of all frames and both eyes) is still the right row to hold.
    ok("the scale is the largest value over every frame and BOTH eyes (the code takes the max of the right eye's frames and the left eye's frames together, not one frame or one eye)", /hi = Math\.max\(\.\.\.vr\.flatMap\(\(a\) => Array\.from\(a\)\), \.\.\.vl\.flatMap\(\(a\) => Array\.from\(a\)\)\)/.test(src));
    ok("the flight moves the eye TOWARD the ball (the ball's centre minus the eye, times the fraction of the way), keeping the heading", /ball\.c\[k\] - e\) \* t/.test(src) && /forward: P0\.f, up: P0\.u/.test(src));
}

console.log(`\nflyEngineRender-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
process.exit(fails ? 1 : 0);
