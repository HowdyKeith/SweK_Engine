// WebGLEngine/tools/ship/bomberPageTrainers.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// TRAINER FIGHTS UNCHANGED BY THE THREE DECISIONS (registered first in docs/BOMBER-PAGE-TRAINERS.md, before this code). Two trees: PRE (brain/bomberFight.mjs as at 77cf6cb^, written beside today's under a
// temporary name at run time, imported, and deleted after; everything it imports is the same file in both trees) and NOW (today's). Flown in both: TRAINER (scale 2, BF.SECONDS, three fighters, default pilots, no
// wrapping; perfect, ace, regular and green gunners), OLDPAGE (bomberRadiusScale null, JL.wrapJets, regular, 300 s) and JETDEFAULT (no radius option, JL.wrapJets, regular, 300 s -- the control, which should
// differ); the beam, behind, head-on and mixed; seeds 8901-8932. Per fight the bomber's end, each fighter's and the tick the arena stopped on.
// Writes brain/rig-results/bomber-page-trainers.json unread; --read reads it once. The gate is tools/ship/bomberPageTrainers-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JL from "../../brain/bomberJetLineup.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(HERE, "..", "..", "brain", "rig-results", "bomber-page-trainers.json");
export const PRE_COMMIT = "77cf6cb^", PRE_FILE = path.join(HERE, "..", "..", "brain", "bomberFight.pre-decisions.tmp.mjs");
export const SEEDS = Object.freeze(Array.from({ length: 32 }, (_, i) => 8901 + i));
export const KINDS = Object.freeze(["beam", "stern", "head-on", "mixed"]), SKILLS = Object.freeze(["perfect", "ace", "regular", "green"]), JET_SECONDS = 300;
export const ARM_SPECS = Object.freeze(Object.fromEntries([
    ...SKILLS.flatMap((gunners) => KINDS.map((kind) => [`trainer-${gunners}-${kind}`, Object.freeze({ group: "trainer", gunners, kind })])),
    ...KINDS.map((kind) => [`oldpage-${kind}`, Object.freeze({ group: "oldpage", gunners: "regular", kind })]),
    ...KINDS.map((kind) => [`jetdefault-${kind}`, Object.freeze({ group: "jetdefault", gunners: "regular", kind })])]));
export const ARMS = Object.freeze(Object.keys(ARM_SPECS)), TREES = Object.freeze(["pre", "now"]);

/** Runs fn with PRE's bomberFight module: written from git beside today's, imported, and deleted before fn runs (2026-12-23: it was after, and a sweep that killed the gate at its cap mid-flight left the file in the tree). */
export async function withPre(fn) {
    const src = execFileSync("git", ["show", `${PRE_COMMIT}:WebGLEngine/brain/bomberFight.mjs`], { cwd: HERE, encoding: "utf8", maxBuffer: 1 << 26 });
    fs.writeFileSync(PRE_FILE, src);
    let pre; try { pre = await import(pathToFileURL(PRE_FILE).href); } finally { fs.rmSync(PRE_FILE, { force: true }); }
    return await fn(pre);
}
/** The arm's arena, built by the given bomberFight module (PRE's or today's). */
export function armArena(seed, name, bf = BF) {
    const S = ARM_SPECS[name]; if (!S) throw new Error(`bomberPageTrainers: no arm ${name}`);
    if (S.group === "trainer") return bf.build(seed, S.kind, { gunners: S.gunners, fighterClass: "trainer" });
    const b = bf.build(seed, S.kind, { gunners: "regular", fighterClass: "jet", seconds: JET_SECONDS, ...(S.group === "oldpage" ? { bomberRadiusScale: null } : {}) });
    JL.wrapJets(b.arena); return b;
}
export function flyArm(seed, name, tree, bf = BF) {
    const { arena } = armArena(seed, name, bf), b = arena.crafts[0];
    A.runArena(arena);
    return { seed, arm: name, tree, bomberStatus: b.status, jets: arena.crafts.slice(1).map((c) => c.status), tick: arena.i };
}
export function report(fights) {
    const per = {}, key = (f) => JSON.stringify([f.bomberStatus, f.jets, f.tick]);
    for (const a of ARMS) {
        const P = fights.filter((f) => f.arm === a && f.tree === "pre"), N = fights.filter((f) => f.arm === a && f.tree === "now");
        per[a] = { pre: P.length, now: N.length, differ: SEEDS.filter((s) => { const p = P.find((f) => f.seed === s), n = N.find((f) => f.seed === s); return !p || !n || key(p) !== key(n); }).length, nowShotDown: N.filter((f) => f.bomberStatus === "destroyed").length };
    }
    return per;
}
export function reading(fights) {
    const per = report(fights), valid = ARMS.every((a) => per[a].pre === SEEDS.length && per[a].now === SEEDS.length);
    const differ = (g) => ARMS.filter((a) => ARM_SPECS[a].group === g).reduce((n, a) => n + per[a].differ, 0), d = { trainer: differ("trainer"), oldpage: differ("oldpage"), jetdefault: differ("jetdefault") };
    const r3 = !valid ? "VOID" : d.jetdefault >= 1 ? "THE CHECK CAN SEE A CHANGE" : "NOT SHOWN", blind = r3 !== "THE CHECK CAN SEE A CHANGE";
    return { per, valid, differ: d, r3,
        r1: !valid ? "VOID" : blind ? "VOID (BLIND)" : d.trainer === 0 ? "TRAINER FIGHTS UNCHANGED" : `NOT SHOWN (${d.trainer} of 512 differ)`,
        r2: !valid ? "VOID" : blind ? "VOID (BLIND)" : d.oldpage === 0 ? "THE OLD PAGE IS REPRODUCED" : `NOT SHOWN (${d.oldpage} of 128 differ)` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes("--read")) { const r = reading(JSON.parse(fs.readFileSync(OUT, "utf8")).fights); for (const a of ARMS) console.log(`${a}: ${JSON.stringify(r.per[a])}`); const { per, ...rest } = r; console.log(JSON.stringify(rest)); process.exit(0); }
    if (fs.existsSync(OUT)) { console.error(`${path.relative(process.cwd(), OUT).split(path.sep).join("/")} exists -- the round is flown once and not flown again; --read reads it`); process.exit(1); }
    const fights = await withPre((pre) => TREES.flatMap((tree) => SEEDS.flatMap((s) => ARMS.map((a) => flyArm(s, a, tree, tree === "pre" ? pre : BF)))));
    fs.writeFileSync(OUT, JSON.stringify({ round: "bomber-page-trainers", registered: "docs/BOMBER-PAGE-TRAINERS.md", flownAt: new Date().toISOString(), fights }) + "\n");
    console.log(`wrote ${path.relative(process.cwd(), OUT).split(path.sep).join("/")} (${fights.length} fights) -- unread; commit it, then --read once`);
}
