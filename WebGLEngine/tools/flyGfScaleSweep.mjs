// WebGLEngine/tools/flyGfScaleSweep.mjs -- the sabotage sweep of tools/ship/flyGfScale-selfcheck.mjs (the Giant Fiber scale round, brain/FLY_DAY_DEMO_WIP.md section 8). Each mutant is one exact text replacement; the file is
// restored after each. Every mutant must apply once and turn the gate red.   node tools/flyGfScaleSweep.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyGfScale-selfcheck.mjs");
const RUN = "tools/flyGfScaleRun.mjs", AG = "tools/flyGfScaleAgg.mjs";
export const MUTANTS = [
    [RUN, "seeds: Object.freeze([21, 22, 23, 24, 25, 26, 27, 28, 29, 30])", "seeds: Object.freeze([11, 22, 23, 24, 25, 26, 27, 28, 29, 30])"],
    [RUN, "pano: 512, section: 8", "pano: 256, section: 8"],
    [RUN, "[...D.DAY_THREAT.kinds.map((kind) => ({ kind, seed: null })), ...", "["],
    [RUN, "{ width: SCALE_ROUND.pano, height: SCALE_ROUND.pano / 2, ss: 2 }).values;", "{ width: SCALE_ROUND.pano, height: SCALE_ROUND.pano / 2, ss: 1 }).values;"],
    [RUN, "const K = { values: keyValuesOf, paper:", "const K = { values: (sc, P, e) => V.keyEyeView(sc, P, e, { width: 256, height: 128, ss: 2 }).values, paper:"],
    [RUN, "B.makeFrameMap(eye, \"mosaic\")", "B.makeFrameMap(eye, \"smooth\")"],
    [RUN, "dense = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units: null })", "dense = createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units })"],
    [RUN, "n57.push(lat.step(img).nAct); nDense.push(dense.step(img).nAct);", "nDense.push(dense.step(img).nAct); n57.push(dense.step(img).nAct);"],
    [RUN, "paperTheta: kind === \"loom\" ? K.paper(B.STIM.r / spec.speed) : null", "paperTheta: kind === \"loom\" ? K.paper(spec.speed / B.STIM.r) : null"],
    [RUN, "theta: rows.map((r) => r.theta)", "theta: rows.map((r) => r.theta * 1.01)"],
    [RUN, "rows = frames ? all.slice(0, frames) : all,", "rows = all,"],
    [AG, "const s = (SCALE.w * SCALE.h) / f.nUnits;", "const s = (SCALE.w * SCALE.h) / 57;"],
    [AG, "G1: M.gfSimulate(f.n57).spikes", "G1: M.gfSimulate(f.n57.map((v) => v * 10)).spikes"],
    [AG, "G2: M.gfSimulate(f.nDense).spikes", "G2: M.gfSimulate(f.n57).spikes"],
    [AG, "Math.floor(t / 0.01 + 1e-9)", "Math.round(t / 0.01)"],
    [AG, "if (r.tryout) why.push(", "if (false) why.push("],
    [AG, "if (r.path !== \"key\" || r.pano !== 512)", "if (r.path !== \"key\")"],
    [AG, "if (JSON.stringify(got) !== JSON.stringify(want))", "if (got.length !== want.length)"],
    [AG, "f.theta.length !== f.frames || f.frames < 100", "f.theta.length !== f.frames"],
    [AG, "g.length === ref.spikes && Math.abs(g[0] - ref.first) < 1e-9", "g.length === ref.spikes"],
    [AG, "ref: Object.freeze({ spikes: 90, first: 1.5205 })", "ref: Object.freeze({ spikes: 90, first: 1.52 })"],
    [AG, "const a = at.every((y) => y.ff === y.fa)", "const a = true"],
    [AG, "ones / spk.length >= SCALE.h1Share", "ones / spk.length >= 0.6"],
    [AG, "held: lf === 10 && qs === 20", "held: lf === 10"],
    [AG, "held: g1 === 0,", "held: g1 <= 1,"],
    [AG, "Math.abs(t - x.f.paperTheta) <= SCALE.h4Deg", "Math.abs(t - x.f.paperTheta) <= SCALE.h4Deg + 1"],
    [AG, "held: h4.filter((y) => y.ok).length >= SCALE.h4Need", "held: h4.filter((y) => y.ok).length >= 7"],
    [AG, "(${k <= SCALE.onset ? \"onset\" : \"later\"})", "(${k < 50 ? \"onset\" : \"later\"})"],
    [AG, "${by(\"H2 G2\") ? \"SUPPORTED\" : \"NOT SUPPORTED\"}", "${by(\"H2 G0\") ? \"SUPPORTED\" : \"NOT SUPPORTED\"}"],
    [AG, "${by(\"H1\") ? \"SUPPORTED\" : \"NOT SUPPORTED\"}", "${\"SUPPORTED\"}"],
];
let green = 0, missing = 0;
MUTANTS.forEach(([rel, from, to], i) => {
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    fs.writeFileSync(f, orig.replace(from, to));
    try {
        const r = spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 120000 }), red = r.status !== 0;
        if (!red) green++;
        console.log(`  M${i + 1}  ${red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60)}   ${(r.stdout.split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(`\n${MUTANTS.length - green - missing}/${MUTANTS.length} mutants red; ${green} green, ${missing} do not apply`);
process.exit(green || missing ? 1 : 0);
