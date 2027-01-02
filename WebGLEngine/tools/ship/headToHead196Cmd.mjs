// WebGLEngine/tools/ship/headToHead196Cmd.mjs -- runs Round H196 (brain/HEAD_TO_HEAD.md) on this box's CPU; no exports.
//   node tools/ship/headToHead196Cmd.mjs read [--steps N] [--only "CHAIN,HEAP"]
// Writes brain/rig-results/head-to-head196.json; a short or partial run writes nothing.
"use strict";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead196.mjs";
import { CELLS, STEPS, STRIDE } from "./headToHead194.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
if (args[0] !== "read") { console.log('usage: node tools/ship/headToHead196Cmd.mjs read [--steps N] [--only "CHAIN,HEAP"]'); process.exit(args[0] ? 1 : 0); }
const steps = Number(opt("--steps", STEPS)), only = opt("--only", "").split(",").filter(Boolean);
if (!Number.isInteger(steps) || steps < STRIDE) { console.error(`--steps must be a whole number of at least ${STRIDE}`); process.exit(1); }
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo");
const W = loadWeights(JSON.parse(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-rigid-pr8.f32.bin"))));
const t0 = Date.now(), say = (m) => console.log(`[h196] ${Math.round((Date.now() - t0) / 1000)} s: ${m}`);
const { sha, record } = H.record(), r = { round: "H196", node: process.version, sha, onDisk: H.record().sha, record, cells: {} };
for (const c of CELLS) if (!only.length || only.includes(c.key)) r.cells[c.key] = H.readCell(c, W, { steps, log: say });
for (const l of H.report(r)) console.log("[h196] " + l);
if (steps !== STEPS || only.length) { console.log("[h196] a short or partial run: writing nothing"); process.exit(0); }
const { record: _, ...rest } = r, out = { ...rest, seconds: Math.round((Date.now() - t0) / 1000), checks: H.checks(r), parts: H.partsOf(r), verdict: H.verdictOf(r) };
const file = path.join(ENG, "brain/rig-results/head-to-head196.json"); fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n"); say("wrote brain/rig-results/head-to-head196.json");
process.exit(out.verdict.startsWith("NOT WEIGHED") ? 1 : 0);
