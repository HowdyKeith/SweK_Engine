// WebGLEngine/tools/ship/bomberTrimConfirm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberTrimConfirm.mjs (docs/BOMBER-TRIM-CONFIRM.md). Run: node tools/ship/bomberTrimConfirm-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   C1 every arm flown by the fruit fly                -> 1 red (seed 15)
//   C2 the GPU Brain's trained-to-fly weights          -> 2 red (the page row, seed 15)
//   C3 the guides never set                            -> 1 red (seed 15)
//   C4 the fight flown at 90 s                         -> 2 red (the arms row, seed 15)
//   C5 reading 1 content with 5 down                   -> 1 red (the readings)
//   C6 reading 1 content with 5 surviving              -> 2 red (the readings, the rammed row)
//   C7 reading 1's 192 raised to 200                   -> 1 red (the readings)
//   C8 reading 1's 64 lowered to 60                    -> 1 red (the readings)
//   C9 reading 2's 40 lowered to 39                    -> 1 red (the readings)
//   C10 readings 3 and 4's 10 fewer raised to 11       -> 1 red (the readings)
//   C11 readings 3 and 4's 24 survivors lowered to 23  -> 2 red (the readings, the rammed row)
//   C12 reading 5's 3 raised to 4                      -> 1 red (the readings)
//   C13 rammed bombers counted as survivors            -> 1 red (the rammed row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberTrimConfirm.mjs";
import * as HA from "./bomberHeadonAim.mjs";
import * as AG from "./bomberAimGunners.mjs";
import * as T2 from "./bomberTrainer240.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as MF from "../../brain/pilotFlightMlp.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 9601-9664, above every earlier bomber round's; three pilots x BASE and TRIM x four starts, 240 s; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9601 + i)) && Math.max(...AG.SEEDS, ...HA.SEEDS) < T.SEEDS[0] && J(T.PILOTS) === J(["fly", "gpu", "pd"]) && J(T.AIMS) === J(["base", "trim"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 240 && T.ARMS.length === 24 &&
    T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.pilot}-${S.aim}-${S.kind}`; }) && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-trim-confirm.json");
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-TRIM-CONFIRM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9601-9664/.test(N) && /at least 6 of 64 bombers are down and at least 6 survive from each start, and between 64 and 192 of 256 are down/.test(N) && /TRIM downs at least 40 more of 256 bombers than BASE/.test(N) &&
    /TRIM downs no more than 10 fewer of 256 bombers than BASE, and at least 24 of 256 survive/.test(N) && /no more than 3 more of 192 head-on bombers to collisions than BASE/.test(N));
ok("!! the pilots are the page's: \"dogfight\" (which it opens on) and \"gpuDogfight\" load these files, \"pd\" is the autopilot, and trainers fly 240 s", new RegExp(`id: "dogfight"[^\\n]*policy: PF,[^\\n]*file: "/brain/${T.PILOT_FILES.fly}"`).test(page) && new RegExp(`id: "gpuDogfight"[^\\n]*policy: MF,[^\\n]*file: "/brain/${T.PILOT_FILES.gpu}"`).test(page) && /id: "pd", label: "PD autopilot"/.test(page) && /const TRAINER_SECONDS = 240;/.test(page));
const GPU = MF.pilotFor(Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "pilotDogfightMlpWeightsDefault.json"), "utf8")).weights));
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), six = (f) => J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): FLY's fights are the head-on aim round's, PD's BASE the 240 s round's, GPU's BASE the page's own build on the GPU Brain; every trainer has its arm's aim; the ends as written",
    T.AIMS.every((a) => T.KINDS.every((k) => six(get(`fly-${a}-${k}`)) === six(HA.flyArm(15, `${a}-${k}`)))) && T.KINDS.every((k) => { const f = get(`pd-base-${k}`), t = T2.flyArm(15, `reg-3-${k}`), g = get(`gpu-base-${k}`), b = A.runArena(BF.build(15, k, { pilot: GPU, seconds: 240 }).arena);
        return J([f.bomber, f.trainers, f.hits, f.tick]) === J([t.bomber, t.trainers, t.hits, t.tick]) && J([g.bomber, g.trainers, g.tick]) === J([b.crafts[0].status, b.crafts.slice(1).map((c) => c.status), b.i]); }) &&
    T.ARMS.every((a) => { const b = T.armArena(15, a); return b.gunners === BF.GUNNERS.regular && b.arena.crafts.slice(1).every((c) => c.guide === HA.GUIDES[T.ARM_SPECS[a].aim]); }) &&
    J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("fly-base-beam:d:add:60:1214 fly-base-stern:d:dad:60:1733 fly-base-head-on:a:ddd:26:4081 fly-base-mixed:a:ddd:21:1335 fly-trim-beam:d:ada:60:1129 fly-trim-stern:d:aaa:60:1304 fly-trim-head-on:a:ddd:17:4141 fly-trim-mixed:d:add:60:1272 gpu-base-beam:a:dcc:22:1097 gpu-base-stern:d:daa:60:1036 gpu-base-head-on:a:ddd:0:4676 gpu-base-mixed:a:ccd:8:630 gpu-trim-beam:a:dcc:22:1112 gpu-trim-stern:d:aaa:60:709 gpu-trim-head-on:d:aaa:60:4651 gpu-trim-mixed:d:aad:60:688 pd-base-beam:a:ddd:0:1319 pd-base-stern:a:ddd:0:1713 pd-base-head-on:a:ddd:0:4674 pd-base-mixed:a:ddd:0:1257 pd-trim-beam:a:dcc:0:1214 pd-trim-stern:a:ddd:0:1714 pd-trim-head-on:a:ddd:0:5376 pd-trim-mixed:a:ddd:0:1260".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: pilot-aim -> [down per start]; x: arm -> { rammed, fell }
const D0 = { "fly-base": [10, 8, 1, 5], "fly-trim": [30, 58, 6, 6], "gpu-base": [40, 30, 5, 15], "gpu-trim": [58, 12, 5, 5], "pd-base": [0, 0, 0, 0], "pd-trim": [58, 58, 58, 58] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.pilot}-${S.aim}`, d = (o[p] ?? D0[p])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: ["airborne", "destroyed", "collided"], hits: 0, tick: 900 }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5], R = (o, x) => T.reading(W(o, x)), Y = ["THE TRIM IS FAIR ON FRESH SEEDS", "THE TRIM BEATS TODAY'S AIM", "THE GPU BRAIN'S FIGHT IS NOT SPOILED", "THE AUTOPILOT'S FIGHT IS NOT SPOILED", "THE TRIM DOES NOT RAM"], Ry = R({}, { "fly-trim-head-on": { rammed: 2 }, "gpu-trim-head-on": { rammed: 2 }, "pd-base-head-on": { rammed: 1 } });
const Rn = R({ "fly-base": [24, 24, 6, 6], "fly-trim": [30, 58, 5, 6], "gpu-trim": [58, 12, 4, 5], "pd-trim": [59, 58, 58, 58] }, { "fly-trim-head-on": { rammed: 2 }, "gpu-trim-head-on": { rammed: 3 }, "pd-base-head-on": { rammed: 1 } });
const Rt = R({ "fly-trim": [59, 58, 58, 18] }), Rl = R({ "fly-trim": [20, 20, 6, 17] }), Rh = R({ "fly-trim": [58, 58, 58, 18] }), R4 = R({ "fly-base": [15, 15, 15, 15] }), R3 = R({ "fly-base": [15, 15, 15, 16] }), Ru = R({}, { "gpu-trim-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: 6 down and 6 surviving at the edges, 40 more than today, 10 fewer for the GPU Brain, 24 surviving for the autopilot and 3 more rammed name all five; one short of each names what fails; 192 down in all is fair and 193 and 63 are not; 40 more is a win and 39 is not",
    J(rr(Ry)) === J(Y) && J(Ry.headOnRammed) === J({ base: 1, trim: 4 }) && J(T.report(W())) === J(R().per) && J(rr(Rn)) === J(["NOT SHOWN (head-on: 5 down)", "NOT SHOWN", "NOT SHOWN (79 down against 90)", "NOT SHOWN (23 survive)", "NOT SHOWN"]) && Rh.r1 === Y[0] && Rh.total["fly-trim"].down === 192 &&
    Rt.r1 === "NOT SHOWN (beam: 5 survive; 193 down in all)" && Rl.r1 === "NOT SHOWN (63 down in all)" && R4.r2 === Y[1] && R3.r2 === "NOT SHOWN", J([Ry, Rn, Rt, Rl].map(rr)));
const Rm = R({}, { "fly-trim-stern": { rammed: 1 }, "pd-trim-beam": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves FLY 5 survivors there, one from the beam leaves the autopilot 23", Rm.r1 === "NOT SHOWN (stern: 5 survive)" && Rm.r4 === "NOT SHOWN (23 survive)" && Rm.total["fly-trim"].down === 100 && Rm.total["fly-trim"].rammed === 1);
ok("a fallen GPU TRIM beam arm VOIDs 3 only; a missing fight VOIDs everything", J(rr(Ru)) === J([Y[0], Y[1], "VOID (UNFLYABLE)", Y[3], Y[4]]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberTrimConfirm.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
