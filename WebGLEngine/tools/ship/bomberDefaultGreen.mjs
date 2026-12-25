// WebGLEngine/tools/ship/bomberDefaultGreen.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE NEW JET DEFAULT AGAINST GREEN GUNNERS (registered first in docs/BOMBER-DEFAULT-GREEN.md, before this code). The plain fight of tools/ship/bomberDefaultFights.mjs (imported). Writes brain/rig-results/bomber-default-green.json unread; --read reads it once.
// The gate is tools/ship/bomberDefaultGreen-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-default-green.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5501 + i));
export const CONDS = Object.freeze({ "old-s2": Object.freeze({ kind: "head-on", scale: 2, gunners: "green", jet: "fighting" }), "new-s2": Object.freeze({ kind: "head-on", scale: 2, gunners: "green" }), "old-s4": Object.freeze({ kind: "head-on", scale: 4, gunners: "green", jet: "fighting" }), "new-s4": Object.freeze({ kind: "head-on", scale: 4, gunners: "green" }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const flyArm = (seed, arm) => ({ ...DF.flyPlain(seed, CONDS[arm]), arm });
export const report = (fights) => Object.fromEntries(ARMS.map((a) => [a, DF.summarise(fights.filter((f) => f.arm === a))]));
export function reading(fights) { const per = report(fights), valid = ARMS.every((a) => DF.checkOk(per[a])); return { per, valid, s2: DF.oldNew(per["old-s2"], per["new-s2"], valid), s4: DF.oldNew(per["old-s4"], per["new-s4"], valid) }; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-default-green", registered: "docs/BOMBER-DEFAULT-GREEN.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
