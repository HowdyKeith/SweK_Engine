#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarBake.mjs -- Round R (docs/fly-avatar-r.md, RA1, RA5): bake the six trained episodes the fly avatar replays.
//
//   node tools/ship/flyAvatarBake.mjs            print what the weights replay (a summary; writes nothing)
//   node tools/ship/flyAvatarBake.mjs --write    write render/flyTrainedEpisodes.json
//   node tools/ship/flyAvatarBake.mjs --check    exit 1 if the file on disk is not what the weights replay
//
// WHAT IT DOES. render/flyActivity.mjs names six trained episodes: FLY draw 1 of round 3 and GF draw 1 of round 5, on seeds 1 to 3. Their weights are in two committed result
// files (brain/flyEscapeFreshRound.jsonl and brain/flyEscapeVisionRound.jsonl). This tool plays each fly in the escape environment through brain/flyEscapeShow.mjs (the same
// module the escape page uses, so the same episodes) and keeps, per tick, the four fields the five-line rule reads as one number (render/flyActivity.mjs MASK) and, for a GF
// episode, the 42 cells' activity on that frame's own observation, in thousandths. The avatar page reads this small file; it never reads a result file or runs a fly.
// bakeAll() is exported so the gate (tools/ship/flyAvatarR-selfcheck.mjs) can re-record and compare: the file cannot drift from the weights without a red.
//
// THE ACTIVITY AT TICK k is the circuit's state on frame k's own observation: what the fly sees at that frame. The action that produced frame k was chosen on frame k-1's.
// Pure but for reading the two result files; no clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as A from "../../render/flyActivity.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "render/flyTrainedEpisodes.json";
export const FORMAT = 1;
export const DECIMALS = 3;   // activity is stored as whole thousandths

const readText = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");

/** Play the trained flies: { sources, runs: [{ key, kind, seed, extra, ep, circuit }] }, `circuit` the 42-cell policy of a GF fly (null for a FLY one). `read(rel)` returns a file's text (the gate can hand it something else). */
export async function recordAll(read = readText) {
    const M = await import("../../brain/flyEscapeShow.mjs");
    const sources = {}, runs = [];
    for (const t of A.TRAINED) {
        const rec = M.recordsOf(read(t.file)).get(`${t.kind} ${t.draw}`);
        if (!rec) throw new Error(`flyAvatarBake: ${t.file} has no record for ${t.kind} draw ${t.draw}`);
        sources[t.kind] = { round: t.round, draw: t.draw, file: t.file, weightCount: rec.weightCount, weightsHash: rec.weightsHash };
        const fly = M.flyOf(t.kind, { round: t.round, draw: t.draw, record: rec });
        // the circuit inside a GF fly, for its cells' activity (a FLY fly has no cells that mean eyes: its 34 units are all given the whole observation)
        let circuit = null;
        if (t.kind === "GF") { const policy = M.policyFor(t.round, t.kind, t.draw); policy.setParams(M.unpackWeights(rec.weights)); circuit = policy.inner; }
        for (const seed of [...A.SEEDS, ...A.TRAINED_EXTRAS.filter((x) => x.kind === t.kind).map((x) => x.seed)]) runs.push({ key: `${t.kind}/${seed}`, kind: t.kind, seed, extra: !A.SEEDS.includes(seed), ep: M.episode(fly, seed), circuit });
    }
    return { sources, runs };
}

/** Record the six episodes and the two extras into the baked object. */
export async function bakeAll(read = readText) { return bakeFrom(await recordAll(read)); }
/** The baked object of a recording (recordAll's result), so a gate that needs both the frames and the object plays the flies once. */
export function bakeFrom({ sources, runs }) {
    const episodes = {};
    for (const r of runs) {
        const e = { seed: r.seed, ticks: r.ep.ticks, hash: r.ep.hash, timeline: A.timelineOf(r.ep).hash, masks: r.ep.frames.map(A.maskOf) };
        if (r.extra) e.extra = true;   // added after the register, after looking (render/flyActivity.mjs TRAINED_EXTRAS)
        if (r.circuit) e.units = r.ep.frames.map((f) => Array.from(r.circuit.activity(f.obs), (v) => Math.round(v * 10 ** DECIMALS)));
        episodes[r.key] = e;
    }
    return { format: FORMAT, decimals: DECIMALS, note: "Baked by tools/ship/flyAvatarBake.mjs from the committed weights; tools/ship/flyAvatarR-selfcheck.mjs re-records and compares. masks: caught 1, mover 2, home 4, at food 8. units: the 42 cells in brain/gfVisualTopology.mjs order, thousandths.", sources, episodes };
}

/** The file's text for a baked object: one episode a line, so a change reads as a change of an episode. */
export function textOf(baked) {
    const head = { format: baked.format, decimals: baked.decimals, note: baked.note, sources: baked.sources };
    const lines = Object.keys(baked.episodes).map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(baked.episodes[k])}`);
    return JSON.stringify(head).slice(0, -1) + ",\n \"episodes\": {\n" + lines.join(",\n") + "\n }}\n";
}

export function summary(baked) {
    const rows = [];
    for (const [k, e] of Object.entries(baked.episodes)) {
        const ep = { frames: e.masks.map((m) => ({ caught: !!(m & A.MASK.caught), mover: !!(m & A.MASK.mover), home: !!(m & A.MASK.home), atFood: !!(m & A.MASK.atFood) })) }, tl = A.timelineOf(ep);
        rows.push(`${k.padEnd(6)} ${String(e.ticks).padStart(3)} ticks  ${JSON.stringify(tl.counts)}  episode ${e.hash}  timeline ${tl.hash}${e.units ? "  (42 cells)" : ""}`);
    }
    return rows;
}

const RUN = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (RUN) {
    const CLI = parseOrExit("flyAvatarBake", { values: {}, flags: ["--write", "--check"] });
    const baked = await bakeAll(), text = textOf(baked);
    for (const l of summary(baked)) console.log(l);
    console.log(`[flyAvatarBake] ${text.length} bytes`);
    if (CLI.flags.has("--write")) { fs.writeFileSync(path.join(ENG, OUT), text); console.log(`[flyAvatarBake] wrote ${OUT}`); }
    else if (CLI.flags.has("--check")) {
        let disk = null; try { disk = fs.readFileSync(path.join(ENG, OUT), "utf8"); } catch (e) { disk = null; }
        if (disk !== text) { console.log(`[flyAvatarBake] ${OUT} is NOT what the weights replay`); process.exit(1); }
        console.log(`[flyAvatarBake] ${OUT} is what the weights replay`);
    }
}
