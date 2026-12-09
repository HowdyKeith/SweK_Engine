// WebGLEngine/tools/extractFish4bEWeights.mjs -- pulls the trained weights of every 4b-E (escape task) circuit out of the rig's result files into one standalone JSON.
//   node tools/extractFish4bEWeights.mjs [--out brain/rig-results/fishVestibular4bE-weights.json]
// Reads brain/rig-results/fishVestibularStageA.4b-with-lambda.jsonl and fishVestibularGen3.jsonl (rows with task "E", family not "refs"). Each entry keeps the row's own fields (spec, family, arm, seed of the champion search, recipe, the three audit scores, weights) and nothing is recomputed.
// It checks every entry's weights are finite numbers and as many as the row's own weightCount, and that the output file read back equals what was written.
import fs from "node:fs";
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "brain/rig-results/fishVestibular4bE-weights.json";
const FILES = ["brain/rig-results/fishVestibularStageA.4b-with-lambda.jsonl", "brain/rig-results/fishVestibularGen3.jsonl"], entries = [];
for (const file of FILES) {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        if (!line.trim()) continue; const r = JSON.parse(line);
        if (r.task !== "E" || r.family === "refs") continue;
        if (!Array.isArray(r.weights) || r.weights.length !== r.weightCount || !r.weights.every(Number.isFinite)) throw new Error(`extractFish4bEWeights: ${file} ${r.spec} has bad weights`);
        const sc = r.scores && r.scores.champion ? Object.fromEntries(Object.entries(r.scores.champion).map(([k, v]) => [k, v.score])) : null;
        entries.push({ file, spec: r.spec, family: r.family, arm: r.arm, index: r.index, championSeed: r.champion, asStart: r.asStart, recipe: r.recipe, reach: r.reach, auditScores: sc, weightCount: r.weightCount, weights: r.weights });
    }
}
if (!entries.length) throw new Error("extractFish4bEWeights: no 4b-E rows found");
const text = JSON.stringify({ note: "Trained 4b-E circuit weights copied from the rig's result files; nothing recomputed. auditScores are the row's scores.champion a1..a3 (higher is better; the autopilot's own scores are in the source rows).", count: entries.length, entries });
fs.writeFileSync(out, text);
const back = JSON.parse(fs.readFileSync(out, "utf8"));
if (back.count !== entries.length || JSON.stringify(back.entries) !== JSON.stringify(entries)) throw new Error("extractFish4bEWeights: read-back differs");
const by = {}; for (const e of entries) { const k = `${e.file.split("/").pop()} ${e.family}/${e.arm}`; by[k] = (by[k] || 0) + 1; }
console.log(`${entries.length} entries written to ${out}`); for (const [k, v] of Object.entries(by)) console.log(`  ${k}: ${v}`);
