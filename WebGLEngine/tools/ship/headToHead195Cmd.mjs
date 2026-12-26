// WebGLEngine/tools/ship/headToHead195Cmd.mjs -- runs Round H195 (brain/HEAD_TO_HEAD.md). No exports: the library is tools/ship/headToHead195.mjs.
//   node tools/ship/headToHead195Cmd.mjs read [--steps N] [--only "CHAIN,HEAP"] [--no-cloth]
// Everything is float64 and deterministic; it writes brain/rig-results/head-to-head195.json and nothing else.
"use strict";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead195.mjs";

const args = process.argv.slice(2);
if (args[0] !== "read") { console.log('usage: node tools/ship/headToHead195Cmd.mjs read [--steps N] [--only "CHAIN,HEAP"] [--no-cloth]'); process.exit(args[0] ? 1 : 0); }
const flag = (name, fallback = null) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const steps = Number(flag("--steps", String(H.STEPS))), only = (flag("--only") || "").split(",").filter(Boolean), noCloth = args.includes("--no-cloth");
if (!Number.isInteger(steps) || steps < H.STRIDE) { console.error(`--steps must be a whole number of at least ${H.STRIDE}`); process.exit(1); }
const started = Date.now(), say = (m) => console.log(`[h195] ${Math.round((Date.now() - started) / 1000)} s: ${m}`);

const { sha, record } = H.h194Record();
say(`H194's record read: sha256 ${sha.slice(0, 16)}..., verdict ${JSON.stringify(record.verdict).slice(0, 60)}`);

const cells = [];
for (const c of H.CELLS) {
    if (only.length && !only.includes(c.key)) continue;
    say(`${c.key}: reading ${Math.ceil(steps / H.STRIDE)} graded steps of ${steps}`);
    cells.push(H.readCell(c, say, steps));
}
const cloth = [];
if (!noCloth) for (const name of H.CLOTH) { cloth.push(H.readCloth(name)); say(`${name} cloth read`); }

const out = { round: "H195", h194: sha, h194OnDisk: sha, steps, cells, cloth, seconds: Math.round((Date.now() - started) / 1000) };
out.checks = H.checks(out); out.parts = H.partsOf(out); out.verdict = H.verdictOf(out);
for (const line of H.report(out)) console.log(`[h195] ${line}`);

if (steps === H.STEPS && !only.length && !noCloth) {
    const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../brain/rig-results/head-to-head195.json");
    fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
    console.log(`[h195] wrote ${path.relative(process.cwd(), file).split(path.sep).join("/")}`);
} else console.log("[h195] a short or partial run: writing nothing");
process.exit(out.verdict.startsWith("NOT WEIGHED") ? 1 : 0);
