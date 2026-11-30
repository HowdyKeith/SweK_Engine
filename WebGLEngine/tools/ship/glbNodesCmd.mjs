#!/usr/bin/env node
// WebGLEngine/tools/ship/glbNodesCmd.mjs -- the model inspector's command (export-free on purpose; the library is tools/ship/glbNodes.mjs, held by its gate).
//
//   node tools/ship/glbNodesCmd.mjs <file.glb>            the report: totals, extensions, the model's box, every node (name, triangles, centre, size, pivot), the parts maps it matches
//   node tools/ship/glbNodesCmd.mjs <file.glb> --json     the same as JSON (for a parts map written by hand or by a tool)
//
// It reads the file's JSON header only: no mesh, texture or code in the file is decoded or run. Use it on a downloaded model to find the names of its turrets, barrels and nozzles for render/modelRigs.mjs.
"use strict";
import fs from "node:fs";
import { inspectGlb, reportLines } from "./glbNodes.mjs";

const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--"));
if (!file) { console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n")); process.exit(args.length ? 2 : 0); }
if (args.some((a) => a.startsWith("--") && a !== "--json")) { console.error(`[glbNodes] unknown option: ${args.filter((a) => a.startsWith("--") && a !== "--json").join(" ")}`); process.exit(2); }
let bytes;
try { bytes = fs.readFileSync(file); } catch (e) { console.error(`[glbNodes] cannot read ${file}: ${e.message}`); process.exit(2); }
const r = inspectGlb(bytes);
if (args.includes("--json")) console.log(JSON.stringify(r, null, 1)); else for (const l of reportLines(r)) console.log(l);
process.exit(r.ok ? 0 : 1);
