// WebGLEngine/tools/ship/bomberRadiusPage.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// 1.15x HIT-SPHERE RADII ON THE PAGE'S LINE-UP AND FOR TRAINERS (registered first in docs/BOMBER-RADIUS-PAGE.md, before this code). Scale 2 as it is, regular gunners, three fighters: the page's jets (the jet
// default under brain/bomberJetLineup.mjs wrapJets, 300 s, as bomber.html builds them) and trainers (the trainer class, BF.SECONDS), from the beam, behind and head-on, at radius factors 1.0 and 1.15 (build's
// bomberRadiusScale); seeds 7701-7732. Per fight the bomber's end and each fighter's; the height round's unflyable-arm rule. Writes brain/rig-results/bomber-radius-page.json unread; --read reads it once.
// The gate is tools/ship/bomberRadiusPage-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-radius-page.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 7701 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on"]), FACTORS = Object.freeze([1, 1.15]), PAGE_SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries(["page", "trainer"].flatMap((cls) => KINDS.flatMap((kind) => FACTORS.map((f) => [`${cls}-${kind}-${f}`, Object.freeze({ cls, kind, factor: f })])))));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena: the page's jets as bomber.html builds them (BF.build at the jet default for 300 s, then wrapJets) or the trainers' fight, with the arm's radius factor. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberRadiusPage: no arm ${name}`);
    const opts = { scale: 2, gunners: "regular", bomberRadiusScale: S.factor === 1 ? null : S.factor };
    if (S.cls === "trainer") return BF.build(seed, S.kind, { ...opts, fighterClass: "trainer" });
    const b = BF.build(seed, S.kind, { ...opts, fighterClass: "jet", seconds: PAGE_SECONDS }); JL.wrapJets(b.arena); return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0];
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: b.status, fighters: arena.crafts.slice(1).map((c) => c.status) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.fighters), ends = {}, lostBy = {};
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, fightersLost: J.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const d = (cls, k) => per[`${cls}-${k}-1.15`].shotDown - per[`${cls}-${k}-1`].shotDown, both = (cls, ks) => ks.flatMap((k) => [`${cls}-${k}-1`, `${cls}-${k}-1.15`]);
    const survivors = KINDS.reduce((s, k) => s + per[`page-${k}-1.15`].fights - per[`page-${k}-1.15`].shotDown, 0);
    return { per, valid, unflyable, pageSurvivors: survivors,
        r1: gate(...both("page", ["beam"])) ?? (d("page", "beam") >= 8 ? "THE PAGE'S BEAM WINS MORE" : "NOT SHOWN"),
        r2: gate(...both("page", ["stern", "head-on"])) ?? (["stern", "head-on"].every((k) => d("page", k) >= -2) ? "THE PAGE IS NO WORSE ELSEWHERE" : "NOT SHOWN"),
        r3: gate(...both("trainer", KINDS)) ?? (KINDS.every((k) => Math.abs(d("trainer", k)) <= 2) ? "TRAINER OUTCOMES DO NOT MOVE" : "NOT SHOWN"),
        r4: gate(...KINDS.map((k) => `page-${k}-1.15`)) ?? (survivors >= 10 ? "THE PAGE STAYS TWO-SIDED" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-radius-page", registered: "docs/BOMBER-RADIUS-PAGE.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
