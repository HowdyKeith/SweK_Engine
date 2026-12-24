// WebGLEngine/tools/ship/bomberPageConfirm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PAGE'S NEW JET SETUP, FLOWN WHOLE (registered first in docs/BOMBER-PAGE-CONFIRM.md, before this code). The page's jets at scale 2 (the jet default, 300 s, regular gunners, three fighters) from the beam,
// behind, head-on and mixed: NEW (exactly as bomber.html builds it now: BF.build with no radius option, so the jet fight's 1.15x default, then JL.wrapPage by each jet's own start) and OLD (the page as it was:
// bomberRadiusScale null, then JL.wrapJets); seeds 8401-8432. Per fight the bomber's end and each jet's; the height round's unflyable-arm rule.
// Writes brain/rig-results/bomber-page-confirm.json unread; --read reads it once. The gate is tools/ship/bomberPageConfirm-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-confirm.json");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8401 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}-new`, Object.freeze({ kind, page: "new" })], [`${kind}-old`, Object.freeze({ kind, page: "old" })]])));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS));
export const UNFLYABLE_AT = 4, FELL = Object.freeze(["touchdown", "crashed"]);

/** The arm's arena. NEW is bomber.html's jet fight today; OLD is the page as it was before the three decisions. */
export function armArena(seed, name) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageConfirm: no arm ${name}`);
    const opts = { scale: 2, gunners: "regular", fighterClass: "jet", seconds: SECONDS };
    if (S.page === "new") { const b = BF.build(seed, S.kind, opts); JL.wrapPage(b.arena, b.scenario.fighters.map((q) => q.kind)); return b; }
    const b = BF.build(seed, S.kind, { bomberRadiusScale: null, ...opts }); JL.wrapJets(b.arena); return b;
}
export function flyArm(seed, name) {
    const { arena } = armArena(seed, name), b = arena.crafts[0];
    A.runArena(arena);
    return { seed, arm: name, bomberStatus: b.status, jets: arena.crafts.slice(1).map((c) => c.status) };
}
export function report(fights) {
    const per = {};
    for (const a of ARMS) {
        const F = fights.filter((f) => f.arm === a), J = F.flatMap((f) => f.jets), ends = {}, lostBy = {};
        for (const f of F) ends[f.bomberStatus] = (ends[f.bomberStatus] || 0) + 1;
        for (const s of J) if (s !== "airborne") lostBy[s] = (lostBy[s] || 0) + 1;
        per[a] = { fights: F.length, shotDown: F.filter((f) => f.bomberStatus === "destroyed").length, bomberEnds: ends, fell: F.filter((f) => FELL.includes(f.bomberStatus)).length, jetsLost: J.filter((s) => s !== "airborne").length, lostBy };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].fights === SEEDS.length), unflyable = ARMS.filter((a) => per[a].fell >= UNFLYABLE_AT), gate = (...as) => (!valid ? "VOID" : as.some((a) => unflyable.includes(a)) ? "VOID (UNFLYABLE)" : null);
    const up = (k) => per[`${k}-new`].shotDown - per[`${k}-old`].shotDown, others = ["stern", "head-on", "mixed"], all = ARMS;
    const newSurvivors = KINDS.reduce((s, k) => s + per[`${k}-new`].fights - per[`${k}-new`].shotDown, 0), extraJetsLost = KINDS.reduce((s, k) => s + per[`${k}-new`].jetsLost - per[`${k}-old`].jetsLost, 0);
    return { per, valid, unflyable, newSurvivors, extraJetsLost,
        r1: gate("beam-new", "beam-old") ?? (up("beam") >= 8 ? "THE NEW PAGE WINS MORE BEAMS" : "NOT SHOWN"),
        r2: gate(...others.flatMap((k) => [`${k}-new`, `${k}-old`])) ?? (others.every((k) => up(k) >= -2) ? "NO START IS WORSE" : "NOT SHOWN"),
        r3: gate(...KINDS.map((k) => `${k}-new`)) ?? (newSurvivors >= 12 ? "THE NEW PAGE STAYS TWO-SIDED" : "NOT SHOWN"),
        r4: gate(...all) ?? (extraJetsLost <= 5 ? "IT COSTS NO JETS" : "NOT SHOWN") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a)));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-confirm", registered: "docs/BOMBER-PAGE-CONFIRM.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
