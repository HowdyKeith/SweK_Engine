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
// SABOTAGE LOG: (none yet)
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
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
    ok("the flight moves the eye TOWARD the ball (the ball's centre minus the eye, times the fraction of the way), keeping the heading", /ball\.c\[k\] - e\) \* t/.test(src) && /forward: P0\.f, up: P0\.u/.test(src));
}

console.log(`\nflyEngineRender-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
process.exit(fails ? 1 : 0);
