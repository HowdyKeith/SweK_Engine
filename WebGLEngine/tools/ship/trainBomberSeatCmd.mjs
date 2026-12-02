#!/usr/bin/env node
// WebGLEngine/tools/ship/trainBomberSeatCmd.mjs -- the command for tools/ship/trainBomberSeat.mjs (docs/BOMBER-GUNNER-TRAINING.md). Export-free on purpose.
//
//     node tools/ship/trainBomberSeatCmd.mjs --net fruitfly            # the recipe, report only
//     node tools/ship/trainBomberSeatCmd.mjs --net mlp --write         # write brain/bomberSeatGunnerMlpWeights.json (fruitfly: bomberSeatGunnerWeights.json) ONLY if the champion qualifies
// The options are trainSeatGunner.parseArgs' (an unknown one is refused); the default output is the bomber's file, not the battleship's.
"use strict";
import fs from "node:fs";
import { parseArgs } from "./trainSeatGunner.mjs";
import { run, blobOf, DEFAULT_OUT } from "./trainBomberSeat.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as MG from "../../brain/seatGunnerMlp.mjs";
import { weightsHash } from "../../brain/drivePolicy.mjs";

const argv = process.argv.slice(2);
let opts; try { opts = parseArgs(argv); } catch (e) { console.error("trainBomberSeatCmd: " + e.message); process.exit(2); }
if (!argv.includes("--out")) opts.out = DEFAULT_OUT[opts.net];
const net = opts.net === "mlp" ? MG : SG;
const result = run(net, opts, opts.quiet ? () => {} : (m) => console.log(m));
if (opts.write) {
    if (!result.verdict.ok) { console.log("not written: " + result.verdict.reasons.join("; ")); process.exit(1); }
    const blob = blobOf(net, result, opts); fs.writeFileSync(opts.out, JSON.stringify(blob) + "\n");
    console.log(`wrote ${opts.out}: ${blob.weightCount} weights, hash ${weightsHash(result.champion.weights)}`);
}
