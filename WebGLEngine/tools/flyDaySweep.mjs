// WebGLEngine/tools/flyDaySweep.mjs -- the sabotage sweep of tools/ship/flyDay-selfcheck.mjs (A Day in the Life, stage 1). Each mutant is one exact text replacement in one file; the file is restored after each.
// A mutant must (a) apply (its text occurs exactly once) and (b) turn the gate red. Prints one line a mutant and the count; exit 1 if any mutant is green or does not apply.
//   node tools/flyDaySweep.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GATE = path.join(ENG, "tools", "ship", "flyDay-selfcheck.mjs");
const A2B = "tools/flyDayStage1bAgg.mjs", W = "brain/flyDay.mjs", PG = "brain/flyDayPage.mjs", SH = "brain/flyDayShow.mjs", CMD = "tools/ship/flyDay.mjs", AG = "tools/flyDayStage1Agg.mjs";
export const MUTANTS = [
    [W, "if (v < P.vMin) v = P.vMin;", ""],
    [W, "const I = t === 0 ? 0 :", "const I = t < 0 ? 0 :"],
    [W, "v = P.vRe; spiked = true;", "spiked = true;"],
    [W, "((n - prev) / 1000 / P.step)", "((n - prev) / 1000)"],
    [W, "Vs.push(v); prev = n; t++;", "Vs.push(v); t++;"],
    [W, "mulberry32(seed * 7919 + DAY_THREAT.kinds.indexOf(kind))", "mulberry32(seed * 7919)"],
    [W, "az: Object.freeze([50, 70])", "az: Object.freeze([50, 80])"],
    [W, "takeoff: Object.freeze({ speed: 60, climbDeg: 30 })", "takeoff: Object.freeze({ speed: 50, climbDeg: 30 })"],
    [W, "takeoff: Object.freeze({ speed: 60, climbDeg: 30 })", "takeoff: Object.freeze({ speed: 60, climbDeg: 20 })"],
    [W, "const hx = h > 0 ? d[0] / h : -1", "const hx = h > 0 ? -d[0] / h : -1"],
    [W, "{ takeoffFrame = k; vel", "{ takeoffFrame = k + 1; vel"],
    [W, "const scale = (w * h) / nUnits;", "const scale = (w * h) / 57;"],
    [W, "gf.step(st.nAct * scale)", "gf.step(st.nAct)"],
    [W, "[P.eye[0] + vel[0] * dtS,", "[P.eye[0] + vel[0] * dtS * 2,"],
    [W, "k <= Math.min(th.length - 1, run.takeoffFrame + frames)", "k <= Math.min(th.length - 1, run.takeoffFrame + frames + 5)"],
    [W, "if (th[k] - th[k - 1] <= ratio * (tl[k] - tl[k - 1])) return { held: true, frame: k };\n    return { held: false, frame: null };\n}\n\n/** D1", "if (th[k] - th[k - 1] < ratio * (tl[k] - tl[k - 1])) return { held: true, frame: k };\n    return { held: false, frame: null };\n}\n\n/** D1"],
    [W, "run.takeoffFrame < run.frames - 1", "run.takeoffFrame <= run.frames - 1"],
    [W, "balls: [{ c, r, kind: \"ball\" }]", "balls: [{ c, r, kind: \"marker\" }]"],
    [W, "theta = B.ballAngleDeg(r, dist)", "theta = B.ballAngleDeg(r, dist + 0.01)"],
    [W, "thetaLoom: path.rows.map((row) => row.theta)", "thetaLoom: path.rows.map((row) => row.theta * 1.001)"],
    [W, "if (g.spiked && firstSpikeFrame === null) firstSpikeFrame = k;", ""],
    [PG, "makeFrameMap(eye, \"mosaic\")", "makeFrameMap(eye, \"smooth\")"],
    [PG, "nUnits: units.length, now,", "nUnits: 57, now,"],
    [PG, "rec.ms.whole = rec.ms.frame + rec.ms.draw;", "rec.ms.whole = rec.ms.frame;"],
    [SH, "for (let k = 0; k < eye.n; k++) {", "for (let k = 0; k < eye.n - 100; k++) {"],
    [SH, "if (b) { g.fillStyle = \"#121212\";", "if (false && b) { g.fillStyle = \"#121212\";"],
    [SH, "if (img && typeof g.createImageData === \"function\") {", "if (false) {"],
    [CMD, "const scale = (w * h) / nUnits, g = M.gfSimulate", "const scale = (w * h) / (nUnits + 1), g = M.gfSimulate"],
    [CMD, "equal: JSON.stringify(g.spikes) === JSON.stringify(run.spikes)", "equal: true"],
    [CMD, "const d2 = tryout ? null : await K.d2({ eye, units, lead });", "const d2 = null;"],
    [CMD, "D.DAY_THREAT.seeds.map((seed) => ({ kind, seed }))", "D.DAY_THREAT.seeds.slice(0, 9).map((seed) => ({ kind, seed }))"],
    [CMD, "if (!v[\"--out\"]) return bad(", "if (false) return bad("],
    [AG, "x.kind === \"loom\" ? x.takeoffFrame !== null && x.takeoffFrame < x.frames - 1 && x.spikes.length >= 1 : x.spikes.length === 0", "x.kind === \"loom\" ? x.takeoffFrame !== null && x.takeoffFrame < x.frames - 1 && x.spikes.length >= 1 : x.spikes.length <= 1"],
    [AG, "x.kind === \"loom\" ? x.takeoffFrame !== null && x.takeoffFrame < x.frames - 1", "x.kind === \"loom\" ? x.takeoffFrame !== null && x.takeoffFrame <= x.frames - 1"],
    [AG, "(s[n / 2 - 1] + s[n / 2]) / 2", "s[n / 2]"],
    [AG, "Math.ceil(p * s.length) - 1", "Math.floor(p * s.length)"],
    [AG, "if (r.tryout) why.push(", "if (false) why.push("],
    [AG, "held: same && w.eyeFixed === true", "held: same"],
    [AG, "by(\"D3\") === null ? \"OPEN (D1 and D2 held; D3 is read on the rig)\"", "by(\"D3\") === null ? \"SUPPORTED\""],
    [AG, "if (th[k] - th[k - 1] <= ratio * (tl[k] - tl[k - 1]))", "if (th[k] - th[k - 1] < ratio * (tl[k] - tl[k - 1]))"],
    [AG, "med <= STAGE1.d3.median && p95 <= STAGE1.d3.p95", "med <= STAGE1.d3.median"],
    [AG, "x.equal === true)) why.push(", "x.equal !== undefined)) why.push("],
    [AG, "const runs = r.page.runs, d1n = runs.filter(d1Run).length", "const runs = r.page.runs, d1n = runs.filter((x) => x.d1).length"],
    // stage 1b (section 7)
    [W, "leadFrames: 50, hide:", "leadFrames: 49, hide:"],
    [W, "hide: Object.freeze({ az: -120, el: 0, dist: 1000 })", "hide: Object.freeze({ az: -120, el: 0, dist: 100 })"],
    [W, "seeds1b: Object.freeze([11, 12, 13, 14, 15, 16, 17, 18, 19, 20])", "seeds1b: Object.freeze([1, 12, 13, 14, 15, 16, 17, 18, 19, 20])"],
    [W, "const dist = d0 - v * -j;", "const dist = d0 - v * -(j + 1);"],
    [W, "az: spec.az - half + (2 * half * -j) / (n - 1)", "az: spec.az - half + (2 * half * -j) / n"],
    [W, "return js.map(() => ({ ...rows[0], lead: \"hold\" }));", "return js.map(() => ({ ...rows[1], lead: \"hold\" }));"],
    [W, "rows = [...pre, ...flight];", "rows = [...flight, ...pre];"],
    [W, "const path = threatPath(spec, V.makePose(), lead), gf", "const path = threatPath(spec, V.makePose()), gf"],
    [W, "if (lead === \"none\") return [];", "if (lead === \"none\" || lead === \"sky\") return [];"],
    [CMD, "const d2 = tryout ? null : await K.d2({ eye, units, lead });", "const d2 = tryout ? null : await K.d2({ eye, units });"],
    [CMD, "args: { size, hear: !!hardware, lead, units:", "args: { size, hear: !!hardware, units:"],
    [CMD, "if (stage === \"1\" && lead !== null) return bad(", "if (false) return bad("],
    [CMD, "...D.DAY_THREAT.extras1b.map((x) => ({ kind: x.kind, seed: x.seed, extra: true }))]", "]"],
    [CMD, "registration: stage === \"1b\" ? { note: D.REGISTRATION.note, section: 7 } : D.REGISTRATION", "registration: D.REGISTRATION"],
    [A2B, "if (r.stage !== \"1b\" || !STAGE1B.leads.includes(r.lead))", "if (!STAGE1B.leads.includes(r.lead))"],
    [A2B, "x.lead === r.lead && x.leadFrames === STAGE1B.leadFrames", "x.lead === r.lead"],
    [A2B, "if (!r.d2 || r.d2.lead !== r.lead)", "if (!r.d2)"],
    [A2B, "return f < x.leadFrames ? `lead ${f}` : `flight ${f - x.leadFrames}`;", "return `flight ${f}`;"],
    [A2B, "held: eSilent === extras.length && extras.length === 2", "held: eSilent >= 1"],
    [A2B, "const d1n = fresh.filter(d1Run).length;", "const d1n = fresh.filter((x) => x.kind === \"recede\" || d1Run(x)).length;"],
    [A2B, "held: soft ? null : med <= STAGE1.d3.median && p95 <= STAGE1.d3.p95", "held: soft ? null : med <= STAGE1.d3.median"],
    [A2B, "by(\"D3b\") === null ? \"OPEN (D1b and D2b held; D3b is read on the rig)\"", "by(\"D3b\") === null ? \"SUPPORTED\""],
    [A2B, "const loom = fresh.filter((x) => x.kind === \"loom\"), d4 =", "const loom = r.page.runs.filter((x) => x.kind === \"loom\").slice(1), d4 ="],
];

let green = 0, missing = 0;
const dry = process.argv.includes("--dry");   // only check that every mutant applies once: nothing is written. It writes into the tree otherwise, so do not kill it: look at git diff if it was.
MUTANTS.forEach(([rel, from, to], i) => {
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, to));
    try {
        const r = spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 120000 }), red = r.status !== 0;
        if (!red) green++;
        const why = (r.stdout.split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 110);
        console.log(`  M${i + 1}  ${red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${why}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${MUTANTS.length - missing}/${MUTANTS.length} mutants apply once; ${missing} do not (dry: the gate was not run)` : `\n${MUTANTS.length - green - missing}/${MUTANTS.length} mutants red; ${green} green, ${missing} do not apply`);
process.exit(green || missing ? 1 : 0);
