#!/usr/bin/env node
// WebGLEngine/tools/ship/takeFlyLatticeCalibration.mjs -- UNNUMBERED (the version is chosen at ship time). Export-free on purpose: the library is brain/flyLatticeCalibration.mjs, held by its gate.
//
//   node tools/ship/takeFlyLatticeCalibration.mjs                               the dry run: what it would read and write
//   node tools/ship/takeFlyLatticeCalibration.mjs --write --eyemap <json>       Part 46's calibration, run ONCE to brain/flyLatticeCalibrationRun.json (refused if it exists)
//   node tools/ship/takeFlyLatticeCalibration.mjs --read                        reads the committed file once: each side's fit, the reading, Part 42's population in degrees (writes nothing)
//   node tools/ship/takeFlyLatticeCalibration.mjs --round 48 [--write --eyemap <json> | --read]   Part 48's corrected calibration (indices as given) to brain/flyLatticeCalibration48Run.json, the same way
//
// <json> is what tools/flyEyemapRead.py writes from a clone of Zhao's repository, OUTSIDE this repository (GPL-3: none of its values are committed, Keith 2026-11-30);
// an --eyemap inside this repository is refused. The output holds the per-cell angles and the fit's own numbers only. The registration is Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";
import * as P from "../../brain/lplc2Population.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", "flyLatticeCalibrationRun.json"), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const LANDMARKS = path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), RETINO = path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json");
const cli = parseOrExit("takeFlyLatticeCalibration", { values: { "--eyemap": "string", "--round": "number" }, flags: ["--write", "--read"] });
const TAG = "[takeFlyLatticeCalibration]";
const repoRoot = () => { try { return fs.realpathSync(execFileSync("git", ["-C", ENG, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()); } catch { return fs.realpathSync(path.dirname(ENG)); } };
const f1 = (x) => (x === null || x === undefined ? "n/a" : x.toFixed(1)), f2 = (x) => (x === null || x === undefined ? "n/a" : x.toFixed(2)), pct = (x) => (100 * x).toFixed(1) + " %";

if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error(`${TAG} REFUSED: --read and --write together`); process.exit(2); }
const eyemapOrExit = () => {
    const em = cli.values["--eyemap"];
    if (!em) { console.error(`${TAG} REFUSED: --write needs --eyemap <json> (tools/flyEyemapRead.py's output)`); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = repoRoot();
    // 2026-12-11 -- INSIDE IS ASKED OF path.relative, NOT OF A PREFIX TEST ON TWO STRINGS. On Windows git spells the repository's drive letter 'C:/' and a console that was
    // entered as `pushd c:\...` hands this process a cwd spelled 'c:\', so the map inside the repository did not start with the root and was read instead of refused (the v4945
    // rig verify, c:\SweK_Engine_v4945_clone). path.relative compares the two case-insensitively on win32 and is the same answer as before on posix.
    const relIn = path.relative(root, emReal), insideRepo = relIn !== ".." && !relIn.startsWith(".." + path.sep) && !path.isAbsolute(relIn);   // win32-ok: only a leading ".." + path.sep is read, so the backslashes are the platform's own; "" is the root itself, another drive comes back absolute
    if (insideRepo) { console.error(`${TAG} REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
    const eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`${TAG} REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    return eyemap;
};
if (cli.values["--round"] !== undefined && cli.values["--round"] !== 48) { console.error(`${TAG} REFUSED: --round ${cli.values["--round"]} -- the rounds are Part 46 (no --round) and 48`); process.exit(2); }
if (cli.values["--round"] === 48) {
    const out48 = path.join(ENG, "brain", "flyLatticeCalibration48Run.json");
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out48)) { console.error(`${TAG} ${rel(out48)} does not exist -- run --round 48 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out48, "utf8"));
        for (const s of ["R", "L"]) {
            const d = run.sides[s], ft = d.fit, ru = d.runnerUp;
            console.log(`${TAG} PART 48, SIDE ${s}: the outline's set ${d.setSize} candidates (at least ${d.need} of Zhao's columns); ${d.gShifts} shifts for the fit's symmetry, sliding up to ${f2(d.slide)} columns`);
            if (!ft) { console.log("  NO FIT: the outline's set is empty"); continue; }
            console.log(`  the fit: ${ft.g} + (${ft.t.join(", ")}): the DRA's mean distance ${f2(ft.draMeanDist)} columns, ${d.draOn} of ${d.draMale} DRA columns on Zhao's ${d.draFafb}, mean angle ${f1(d.draMeanDeg)} degrees (${d.draDegN}); ${pct(d.cover)} of Zhao's covered; ${d.maleOff} male-cns columns on none`);
            console.log(`  the runner-up: ${ru ? `${ru.g} + (${ru.t.join(", ")}), the DRA's mean distance ${f2(ru.draMeanDist)} (margin ${f2(ru.draMeanDist - ft.draMeanDist)})` : "none (no other symmetry in the set)"}`);
            console.log(`  each symmetry's best cover: ${d.coverByG.map((x) => x.g + " " + x.cover).join(", ")}`);
            console.log(`  the cells: ${pct(d.insideFrac)} of ${d.cells} inside`);
        }
        console.log(`${TAG} dropped cells: ${run.dropped.length}`);
        const reading = C.readCalibration48(run.sides);
        console.log(`${TAG} READING (the calibration): ${reading}`);
        const p = run.population;
        if (p) {
            console.log(`${TAG} PART 42'S POPULATION: its mean position (${p.lattice.map(f2).join(", ")}) at azimuth ${f1(p.centre.az)}, elevation ${f1(p.centre.el)} degrees (${p.centre.inside ? "inside" : "outside"}); ${p.countedInside} of its ${p.counted} counted cells inside, median ${f2(p.medianDegPerCol)} degrees a column (Part 42 used ${p.part42.degPerCol}); the farthest counted cell inside ${f1(p.maxFromCentre)} degrees from the centre (Part 42 counted to ${p.part42.reach})`);
            for (const [k, v] of Object.entries(p.steps)) console.log(`  the (${k}) step: ${v ? f2(v.deg) + " degrees, " + f1(v.fromHorizontal) + " degrees from the horizontal" : "off the map"} (Part 42: ${f2(p.part42.stepDeg)})`);
            console.log(`  the angle between the two steps: ${f1(p.between)} degrees (Part 42: 90)`);
            console.log(`${TAG} READING (Part 42's scale): ${reading === "NOT CALIBRATED" ? "NOT READ (the calibration is NOT CALIBRATED)" : C.readScale42(p.steps)}`);
        }
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`${TAG} --round 48: would read Zhao's map (--eyemap, outside this repository), ${rel(LANDMARKS)} and ${rel(RETINO)}, fit each side with the indices as given (Part 48) and write ${rel(out48)}; pass --write --eyemap <json> to run (once)`); process.exit(0); }
    const eyemap = eyemapOrExit();   // its refusals first, so the gate can hold them after the run exists
    if (fs.existsSync(out48)) { console.error(`${TAG} REFUSED: ${rel(out48)} exists -- the round is run once`); process.exit(2); }
    const landmarks = JSON.parse(fs.readFileSync(LANDMARKS, "utf8")), retino = JSON.parse(fs.readFileSync(RETINO, "utf8"));
    const counted = P.placeCells(retino).filter((c) => c.counted).map((c) => c.bodyId), r = C.calibrate48(eyemap, landmarks, retino, counted);
    const strip = (c) => c && { g: c.g, t: c.t, cover: c.cover, draMeanDist: c.draMeanDist, draOn: c.draOn };
    for (const s of ["R", "L"]) { r.sides[s].fit = strip(r.sides[s].fit); r.sides[s].runnerUp = strip(r.sides[s].runnerUp); }
    fs.writeFileSync(out48, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 48",
        credit: "Derived from Zhao et al. 2025's eye map (github.com/reiserlab/eyemap_T4 at " + C.CAL.eyemapCommit.slice(0, 7) + ", GPL-3): the per-cell angles are derived from it; none of its files or values are in this file or this repository",
        inputs: { eyemapCommit: eyemap.commit, landmarks: rel(LANDMARKS), retinotopy: rel(RETINO), part42Counted: counted.length, indices: "male-cns as given (no conversion)" },
        frame: "azimuth positive to the right of the fly, 0 at the front; elevation from the eye's own equator (Zhao's frame); left-side cells mirrored", reading: C.READING48, scale42: C.SCALE42, ...r }, null, 1) + "\n");
    console.log(`${TAG} wrote ${rel(out48)} -- commit it before reading it (--round 48 --read)`);
    process.exit(0);
}
if (cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`${TAG} ${rel(out)} does not exist -- run --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8"));
    for (const s of ["R", "L"]) {
        const d = run.sides[s], f = d.fit;
        console.log(`${TAG} SIDE ${s}: the fit (the DRA's choice) ${d.gStar} + (${d.tStar.join(", ")}); the outline's choice ${d.gO} + (${d.tO.join(", ")}); the outline's shift for ${d.gStar} (${d.tOgStar.join(", ")})`);
        console.log(`  the DRA: ${f.draOn} of ${f.draMale} male-cns DRA columns on Zhao's ${f.draFafb}; mean distance ${f2(f.draMeanDist)} columns; mean angle ${f1(f.draMeanDeg)} degrees (${f.draDegN} on the map)`);
        console.log(`  the outline: ${pct(f.cover)} of Zhao's columns receive one; ${f.maleOff} male-cns columns land on none; the shifts ${f2(f.shiftGap)} columns apart; orientations ${f.agree ? "AGREE" : "DIFFER"}`);
        console.log(`  the cells: ${pct(f.insideFrac)} of ${f.cells} inside`);
    }
    const p = run.population;
    console.log(`${TAG} PART 42'S POPULATION: its mean position (${p.lattice.map(f2).join(", ")}) at azimuth ${f1(p.centre.az)}, elevation ${f1(p.centre.el)} degrees (${p.centre.inside ? "inside" : "outside"});`
        + ` ${p.countedInside} of its ${p.counted} counted cells inside, median ${f2(p.medianDegPerCol)} degrees a column (Part 42 used ${p.degPerColUsed})`);
    for (const [k, v] of Object.entries(p.diagonals)) console.log(`  the lattice's (${k}) diagonal there: ${v ? f1(v.fromHorizontal) + " degrees from the horizontal, " + f2(v.deg) + " degrees a step" : "not inside"}`);
    console.log(`${TAG} dropped cells: ${run.dropped.length}`);
    console.log(`${TAG} READING: ${C.readCalibration({ R: run.sides.R.fit, L: run.sides.L.fit })}`);
    process.exit(0);
}
if (!cli.flags.has("--write")) {
    console.log(`${TAG} would read Zhao's map (--eyemap, written OUTSIDE this repository by tools/flyEyemapRead.py), ${rel(LANDMARKS)} and ${rel(RETINO)}, fit each side (Part 46) and write ${rel(out)}; pass --write --eyemap <json> to run (once: the round is registered)`);
    process.exit(0);
}
if (fs.existsSync(out)) { console.error(`${TAG} REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
const eyemap = eyemapOrExit();
const landmarks = JSON.parse(fs.readFileSync(LANDMARKS, "utf8")), retino = JSON.parse(fs.readFileSync(RETINO, "utf8"));
const counted = P.placeCells(retino).filter((c) => c.counted).map((c) => c.bodyId);
const r = C.calibrate(eyemap, landmarks, retino, counted);
fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: C.CAL.registered,
    credit: "Derived from Zhao et al. 2025's eye map (github.com/reiserlab/eyemap_T4 at " + C.CAL.eyemapCommit.slice(0, 7) + ", GPL-3): the per-cell angles are derived from it; none of its files or values are in this file or this repository",
    inputs: { eyemapCommit: eyemap.commit, landmarks: rel(LANDMARKS), retinotopy: rel(RETINO), part42Counted: counted.length },
    frame: "azimuth positive to the right of the fly, 0 at the front; elevation from the eye's own equator (Zhao's frame); left-side cells mirrored", reading: C.READING, ...r }, null, 1) + "\n");
console.log(`${TAG} wrote ${rel(out)} -- commit it before reading it (--read)`);
process.exit(0);
