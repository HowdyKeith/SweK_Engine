// WebGLEngine/tools/ship/bomberSternAimOld.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE OLD JET'S AIM ASTERN AT SCALE 2 (registered first in docs/BOMBER-STERN-AIM-OLD.md, before this code). NO CHANGE TO THE FIGHT: the stern aim round's recorder (tools/ship/bomberSternAim.mjs
// flyCond, imported) on the plain fight, astern, regular gunners: OLD-S2 (jet: "fighting"), NEW-S2 (the default), NEW-S4 (the default, the reference); seeds 6101-6132. CHECK: the nose re-run's,
// 99% per arm. Writes brain/rig-results/bomber-stern-aim-old.json unread; --read reads it once. The gate is tools/ship/bomberSternAimOld-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as SA from "./bomberSternAim.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-stern-aim-old.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 6101 + i));
export const CONDS = Object.freeze({ "old-s2": Object.freeze({ kind: "stern", scale: 2, gunners: "regular", jet: "fighting" }), "new-s2": Object.freeze({ kind: "stern", scale: 2, gunners: "regular" }), "new-s4": Object.freeze({ kind: "stern", scale: 4, gunners: "regular" }) });
export const ARMS = Object.freeze(Object.keys(CONDS));
const median = (v) => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r4 = (x) => (x === null ? null : Math.round(x * 1e4) / 1e4);

export const flyArm = (seed, arm) => ({ ...SA.flyCond(seed, CONDS[arm]), arm });
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), T = F.flatMap((f) => f.ticks), m = (k) => r4(median(T.map(k)));
        per[a] = { shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, lost: F.reduce((s, f) => s + f.lost, 0), agree: F.reduce((s, f) => s + f.agree, 0), checked: F.reduce((s, f) => s + f.checked, 0),
            ticks: T.length, trig: T.filter((t) => t.fire).length, medAng: m((t) => t.ang), medRel: m((t) => t.rel), medAbsPitch: m((t) => Math.abs(t.pitch)), medAbsYaw: m((t) => Math.abs(t.yaw)) };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), O = per["old-s2"], N = per["new-s2"], R = per["new-s4"], valid = ARMS.every((a) => per[a].checked > 0 && per[a].agree >= SA.AGREE * per[a].checked);
    return { per, valid, r1: !valid ? "VOID" : N.medAng !== null && O.medAng !== null && N.medAng >= 1.5 * O.medAng ? "THE NEW DEFAULT MADE IT WORSE" : "NOT SHOWN",
        r2: !valid ? "VOID" : O.medAng !== null && R.medAng !== null && O.medAng >= 2 * R.medAng ? "THE OLD JET HAS IT TOO" : "NOT SHOWN" };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-stern-aim-old", registered: "docs/BOMBER-STERN-AIM-OLD.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
