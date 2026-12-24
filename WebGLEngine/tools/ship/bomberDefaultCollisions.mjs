// WebGLEngine/tools/ship/bomberDefaultCollisions.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE NEW JET DEFAULT'S COLLISIONS WITH EACH OTHER, AT SCALE 2 (registered first in docs/BOMBER-DEFAULT-COLLISIONS.md, before this code). The plain fight of tools/ship/bomberDefaultFights.mjs (imported). Writes brain/rig-results/bomber-default-collisions.json unread; --read reads it once.
// The gate is tools/ship/bomberDefaultCollisions-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-default-collisions.json");
export const SEEDS = Object.freeze(Array.from({ length: 64 }, (_, i) => 5701 + i));
export const CONDS = Object.freeze({ "default": Object.freeze({ kind: "head-on", scale: 2, gunners: "regular" }), "default-spaced": Object.freeze({ kind: "head-on", scale: 2, gunners: "regular", spaced: true }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const flyArm = (seed, arm) => ({ ...DF.flyPlain(seed, CONDS[arm]), arm });
export const report = (fights) => Object.fromEntries(ARMS.map((a) => [a, DF.summarise(fights.filter((f) => f.arm === a))]));
export function reading(fights) { const per = report(fights), valid = ARMS.every((a) => DF.checkOk(per[a])); const D = per["default"], X = per["default-spaced"]; return { per, valid, r1: !valid ? "VOID" : X.jetJet <= 0.5 * D.jetJet && X.jetJet <= D.jetJet - 6 ? "SPACING CUTS THE JET COLLISIONS" : "NOT SHOWN", r2: !valid ? "VOID" : X.rammed <= D.rammed - 4 ? "SPACING CUTS THE RAMS" : "NOT SHOWN", r3: !valid ? "VOID" : X.shotDown >= 48 ? "GUNFIRE WINS" : "NOT SHOWN", r4: !valid ? "VOID" : X.shotDown + X.rammed <= D.shotDown + D.rammed - 10 ? "IT COSTS THE KILL" : "NOT SHOWN" }; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-default-collisions", registered: "docs/BOMBER-DEFAULT-COLLISIONS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
