// WebGLEngine/tools/ship/bomberPageJet.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S JET, WITH THE LINE-UP, ON EVERY ATTACK AT SCALE 2 (registered first in docs/BOMBER-PAGE-JET.md, before this code). tools/ship/bomberDefaultFights.mjs's plain fight (the jet default,
// regular gunners, scale 2, three fighters, 300 s), with and without its lineup option (brain/bomberJetLineup.mjs wrapJets, as bomber.html flies its jets), for stern, beam, head-on and mixed;
// seeds 5801-5832. Check: the scale-2 rounds' collision check. Readings: each LINEUP arm against its kind's PLAIN arm. Writes brain/rig-results/bomber-page-jet.json unread; --read reads it once.
// The gate is tools/ship/bomberPageJet-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as DF from "./bomberDefaultFights.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-jet.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 5801 + i));
export const KINDS = Object.freeze(["stern", "beam", "head-on", "mixed"]);
export const CONDS = Object.freeze({ "plain-stern": Object.freeze({ kind: "stern", scale: 2, gunners: "regular" }), "lineup-stern": Object.freeze({ kind: "stern", scale: 2, gunners: "regular", lineup: true }), "plain-beam": Object.freeze({ kind: "beam", scale: 2, gunners: "regular" }), "lineup-beam": Object.freeze({ kind: "beam", scale: 2, gunners: "regular", lineup: true }), "plain-head-on": Object.freeze({ kind: "head-on", scale: 2, gunners: "regular" }), "lineup-head-on": Object.freeze({ kind: "head-on", scale: 2, gunners: "regular", lineup: true }), "plain-mixed": Object.freeze({ kind: "mixed", scale: 2, gunners: "regular" }), "lineup-mixed": Object.freeze({ kind: "mixed", scale: 2, gunners: "regular", lineup: true }),  });
export const ARMS = Object.freeze(Object.keys(CONDS));
export const flyArm = (seed, arm) => ({ ...DF.flyPlain(seed, CONDS[arm]), arm });
export const report = (fights) => Object.fromEntries(ARMS.map((a) => [a, DF.summarise(fights.filter((f) => f.arm === a))]));
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => DF.checkOk(per[a])), out = { per, valid };
    for (const k of KINDS) { const P = per[`plain-${k}`], L = per[`lineup-${k}`];
        out[k] = { r1: !valid ? "VOID" : L.toGunners <= P.toGunners - 12 ? "THE LINE-UP SAVES JETS" : "NOT SHOWN", r2: !valid ? "VOID" : L.shotDown >= 24 ? "GUNFIRE WINS" : "NOT SHOWN",
            r3: !valid ? "VOID" : L.shotDown + L.rammed >= P.shotDown + P.rammed + 6 ? "THE LINE-UP BRINGS MORE DOWN" : "NOT SHOWN", r4: !valid ? "VOID" : L.rammed >= P.rammed + 3 ? "THE LINE-UP ADDS RAMS" : "NOT SHOWN" }; }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-jet", registered: "docs/BOMBER-PAGE-JET.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
