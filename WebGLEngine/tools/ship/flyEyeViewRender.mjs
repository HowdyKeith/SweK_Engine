// WebGLEngine/tools/ship/flyEyeViewRender.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/flyEyeView-selfcheck.mjs section 8. Registered: brain/FLY_EYE_VIEW_WIP.md
//
//   node tools/ship/flyEyeViewRender.mjs --pano <file.fep1.gz> --out <dir> [--name N] [--eyemap <json, OUTSIDE this repository>]
//
// What the fly's eye gathers from one panorama (brain/flyEyeView.mjs). The panorama is tools/flyEyeMitsuba.py's file (gzip of FEP1). Written into <dir>:
//   <name>-generic-right.svg, <name>-generic-left.svg, <name>-generic.json   the GENERIC eye (a stand-in lattice, brain/flyEyeView.mjs makeEye)
//   with --eyemap: <name>-zhao-right.svg, <name>-zhao-left.svg, <name>-zhao.json   the REAL eye: the 778 viewing directions of Zhao et al. 2025's map, handed in
// Both eyes look from one viewpoint; the left eye is the right eye's mirror image (the same cells, y negated).
//
// *** ZHAO'S VALUES STAY OUTSIDE THE REPOSITORY (GPL-3; Keith 2026-11-30, Part 46). *** With --eyemap this REFUSES a map inside the repository, a map at any commit but the one
// Part 46 names, and an --out inside the repository: the pictures and the json it writes carry the cells' positions, which are the map. Inside is asked of path.relative, not of a prefix
// test on two strings (the v4945 rig verify: the drive letter's case). The json holds the picture's plane positions and the values; no viewing direction and no hex index.
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("flyEyeViewRender", { values: { "--pano": "string", "--out": "string", "--name": "string", "--eyemap": "string" }, flags: [] });
const TAG = "[flyEyeViewRender]";
const repoRoot = () => { try { return fs.realpathSync(execFileSync("git", ["-C", ENG, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()); } catch { return fs.realpathSync(path.dirname(ENG)); } };
const insideOf = (root, p) => { const r = path.relative(root, p); return r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r); };   // win32-ok: only a leading ".." + path.sep is read, so the backslashes are the platform's own; "" is the root itself
const realOrSelf = (p) => { let q = path.resolve(p); const tail = []; for (;;) { try { return path.join(fs.realpathSync(q), ...tail); } catch { const up = path.dirname(q); if (up === q) return path.resolve(p); tail.unshift(path.basename(q)); q = up; } } };
const refuse = (msg) => { console.error(`${TAG} REFUSED: ${msg}`); process.exit(2); };

const pano = cli.values["--pano"], outDir = cli.values["--out"], eyemapPath = cli.values["--eyemap"], name = cli.values["--name"] || "view";
if (!pano && !outDir && !eyemapPath) {
    console.log(`${TAG} would read a panorama (--pano, tools/flyEyeMitsuba.py's .fep1.gz), gather the generic eye's 757 cells and write <name>-generic-{right,left}.svg and <name>-generic.json into --out; with --eyemap <json outside this repository> also the real eye (<name>-zhao-*). Pass --pano and --out to run.`);
    process.exit(0);
}
if (!pano || !outDir) refuse("--pano and --out are both needed to run");
if (!/^[A-Za-z0-9_.-]{1,60}$/.test(name)) refuse(`--name ${name} -- letters, digits, _ . - only`);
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

const panorama = F.parsePanorama(zlib.gunzipSync(fs.readFileSync(pano)));
fs.mkdirSync(outDir, { recursive: true });
const summary = (v) => { const s = Float64Array.from(v).sort(); return `min ${s[0].toFixed(3)} median ${s[s.length >> 1].toFixed(3)} max ${s[s.length - 1].toFixed(3)}`; };
const write = (label, eye, pitch) => {
    const left = F.mirrorEye(eye), vr = F.eyeView(panorama, eye), vl = F.eyeView(panorama, left), hi = Math.max(...vr, ...vl);
    const o = (s) => path.join(outDir, `${name}-${label}-${s}`);
    fs.writeFileSync(o("right.svg"), F.eyeSvg(eye, vr, { lo: 0, hi, pitchDeg: pitch, title: `${label} right eye, ${name}` }) + "\n");
    fs.writeFileSync(o("left.svg"), F.eyeSvg(left, vl, { lo: 0, hi, pitchDeg: pitch, title: `${label} left eye, ${name}` }) + "\n");
    fs.writeFileSync(path.join(outDir, `${name}-${label}.json`), JSON.stringify({ name, pano: path.basename(pano), eye: label, n: eye.n, pitchDeg: pitch, scale: hi, right: { plane: Array.from(eye.plane), values: Array.from(vr) }, left: { plane: Array.from(left.plane), values: Array.from(vl) } }) + "\n");
    console.log(`${TAG} ${label}: ${eye.n} cells per eye; right ${summary(vr)}; left ${summary(vl)}`);
};
write("generic", F.makeEye(), F.EYE.pitchDeg);
if (zhao) {
    const nn = []; for (let k = 0; k < zhao.n; k++) { let m = 1e9; for (let q = 0; q < zhao.n; q++) if (q !== k) m = Math.min(m, F.angleDeg([zhao.dirs[3 * k], zhao.dirs[3 * k + 1], zhao.dirs[3 * k + 2]], [zhao.dirs[3 * q], zhao.dirs[3 * q + 1], zhao.dirs[3 * q + 2]])); nn.push(m); }
    nn.sort((a, b) => a - b); const pitch = nn[nn.length >> 1];
    console.log(`${TAG} the handed-in map: ${zhao.n} cells, axis at azimuth ${F.azelOf(zhao.axis).az.toFixed(1)}, elevation ${F.azelOf(zhao.axis).el.toFixed(1)}; the nearest neighbour is ${pitch.toFixed(2)} degrees away (median)`);
    write("zhao", zhao, pitch);
}
