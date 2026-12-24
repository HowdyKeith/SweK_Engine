// WebGLEngine/tools/ship/bomberWatchConfirm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberWatchConfirm.mjs (docs/BOMBER-WATCH-CONFIRM.md). Run: node tools/ship/bomberWatchConfirm-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// The fights are tools/ship/bomberJetsBehind.mjs's, held by its own gate; here, that they are flown through it and that every limit is that round's, doubled.
// SABOTAGED 2026-12-23, before any fight of the round, each restored after:
//   V1 the GPU Brain's gunners in place of the page's  -> 2 red (the arms row, the fights row)
//   V2 every share flying PAGE only                    -> 1 red (the fights row)
//   V3 steps of 23                                     -> 2 red (the arms row, the readings)
//   V4 reading 1 on the fewest alone                   -> 1 red (the readings)
//   V6 reading 3 not asking for the step               -> 1 red (the readings)
//   V7 reading 4 one way only                          -> 1 red (the readings)
//   V8 reading 6 for fewer down, not for further from even -> 1 red (the readings)
//   V9 reading 6 at 53                                 -> 2 red (the arms row, the readings)
//   V10 fair with 23 each way                          -> 2 red (the arms row, the rammed row)
//   V11 fair with the round before's 128 to 384        -> 3 red (the arms row, the readings, the rammed row)
//   V12 even at 256, as for half the seeds             -> 1 red (the readings)
//   V13 unflyable from 8 fallen, as for half the seeds -> 2 red (the arms row, the fallen row)
//   V14 reading 5 voided by PAGE's fallen arm          -> 1 red (the fallen row)
//   V15 reading 1 not voided by a fallen arm           -> 1 red (the fallen row)
//   V16 rammed bombers counted as survivors            -> 1 red (the rammed row)
//   V17 a missing fight not noticed                    -> 1 red (the fallen row)
//   V18 the round before's seeds                       -> 1 red (the arms row)
//   V19 128 seeds                                      -> 4 red (the arms row, the readings, the rammed row, the fallen row)
//   V20 the refusal to fly twice commented out         -> 1 red (the refusal row)
//   V5 reading 2 on head-on                            -> 1 red (the readings)
//   V21 reading 3 on the attack from behind            -> 1 red (the readings)
//   A control copy with nothing broken stayed green. V5 went 0 RED THE FIRST TIME: in every planted world the attack from behind and head-on moved together. Two worlds now part them.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberWatchConfirm.mjs";
import * as JB from "./bomberJetsBehind.mjs";
import { noComments } from "./sourceScan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, N = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-WATCH-CONFIRM.md"), "utf8").replace(/\s+/g, " "), src = noComments(fs.readFileSync(path.join(HERE, "bomberWatchConfirm.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
ok("!! seeds 11201-11456, above every earlier bomber round's and twice the round before's; PAGE and WATCH x four starts, as registered; the shares are the seeds, each once; every limit is the round before's, doubled: unflyable from 16 fallen, 24 each way, 256 to 768 in all, steps of 24, 52 further from even",
    J(T.SEEDS) === J(Array.from({ length: 256 }, (_, i) => 11201 + i)) && Math.max(...JB.SEEDS) < T.SEEDS[0] && T.SEEDS.length === 2 * JB.SEEDS.length && J(T.ARMS) === J(["page-beam", "page-stern", "page-head-on", "page-mixed", "watch-beam", "watch-stern", "watch-head-on", "watch-mixed"]) && J([JB.SETUPS.page.window, JB.SETUPS.watch.window]) === "[0.5,1.5]" &&
    J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) && T.UNFLYABLE_AT === 2 * JB.UNFLYABLE_AT && T.LEAST === 2 * JB.LEAST && J(T.TOTAL) === J(JB.TOTAL.map((n) => 2 * n)) && T.STEP === 24 && T.FURTHER === 52 && path.basename(T.OUT) === "bomber-watch-confirm.json");
ok("the registration says the same", /Fresh seeds 11201-11456 \(256, twice that round's/.test(N) && /8 arms, 2048 fights/.test(N) && /at least 24 of 256 down and at least 24 surviving from each start, and between 256 and 768 of 1024 down in all/.test(N) && /less the fewest is at least 24 smaller for WATCH than for PAGE/.test(N) && /from behind, WATCH loses at least 24 fewer of 256 bombers than PAGE/.test(N) &&
    /head-on, WATCH loses at least 24 fewer of 256 bombers than PAGE/.test(N) && /from the beam, WATCH downs within 24 of 256 bombers of PAGE/.test(N) && /at most 52 further from 512 of 1024 than PAGE's/.test(N) && /An arm is unflyable with 16 bombers fallen/.test(N));
// the tool builds no fight itself: its source has one call that flies, that round's flyArm; and that flyArm still flies seed 15 as that round's gate has it
ok("!! the fights are that round's own: the shares fly its flyArm on these arms and nothing else, and its seed 15 is as its gate pins it (seen before the round, said in the RESULT)",
    /import \{ KINDS, FELL, flyArm \} from "\.\/bomberJetsBehind\.mjs";/.test(src) && /shareSeeds\(Number\(at\)\)\.flatMap\(\(s\) => ARMS\.map\(\(a\) => flyArm\(s, a\)\)\)/.test(src) && (src.match(/flyArm\(/g) || []).length === 1 && !/bomberFight|dogfightArena/.test(src) &&
    J(T.ARMS.map((a) => { const f = JB.flyArm(15, a); return `${a}:${f.bomber[0]}:${f.hits}:${f.landed}:${f.fired}:${f.tick}`; })) === J("page-beam:a:28:40:2719:3642 page-stern:a:57:40:1992:5182 page-head-on:a:55:36:1657:9000 page-mixed:d:60:19:3095:3566 watch-beam:a:28:40:2334:3589 watch-stern:a:35:40:949:575 watch-head-on:d:60:22:1321:5670 watch-mixed:d:60:33:2492:3566".split(" ")));
// planted worlds: setup -> [down per start]; x: arm -> { rammed, fell }
const D0 = { page: [70, 190, 160, 140], watch: [94, 166, 136, 112] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const [, s, k] = arm.match(/^(\w+?)-(.*)$/), d = (o[s] ?? D0[s])[JB.KINDS.indexOf(k)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: null, fighters: [i < 7 ? "destroyed" : "airborne", "collided"], hits: 0, landed: 2, fired: 100 + i, tick: 900 + 30 * i }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6], R = (...a) => T.reading(W(...a)), Y = ["THE FOUR STARTS ARE MORE ALIKE", "WATCHING LONGER OPENS THE ATTACK FROM BEHIND", "HEAD-ON GAINS TOO", "THE BEAM STAYS AS IT WAS", "THE FIGHT STAYS FAIR", "THE WHOLE STAYS ABOUT AS EVEN"];
const Ry = R(), Rn = R({ watch: [95, 167, 137, 12] }), Ra = R({ watch: [46, 142, 136, 134] }), Rb = R({ watch: [46, 143, 136, 133] }), Rc = R({ watch: [45, 166, 136, 110] }), Rd = R({ watch: [64, 64, 64, 64] }), Re = R({ watch: [64, 64, 64, 63] }), Rf = R({ page: [128, 128, 128, 128], watch: [152, 104, 104, 256] }), Rg = R({ page: [128, 128, 128, 128], watch: [152, 153, 104, 156] }), Rh = R({ watch: [193, 193, 193, 190] }), Ri = R({ page: [128, 128, 128, 128], watch: [152, 153, 104, 155] }), Rj = R({ watch: [70, 180, 100, 140] }), Rk = R({ watch: [70, 100, 150, 140] });
ok("the readings: starts 24 closer together, 24 fewer from behind and head-on, 24 either way from the beam, 24 down and surviving, 256 and 768 in all, and 52 further from even name all six; one past each says what fails and by how much, whichever side of even it is; from behind and head-on are each their own",
    J(rr(Ry)) === J(Y) && J(Ry.total) === J({ page: { down: 560, survived: 464, rammed: 0 }, watch: { down: 508, survived: 516, rammed: 0 } }) && J(Ry.spread) === J({ page: 120, watch: 72 }) && Ry.per["page-beam"].medianS === 157.5 && Ry.per["page-beam"].medianFired === 227.5 && Ry.per["page-beam"].landed === 512 && Ry.per["page-beam"].shot === 7 && Ry.per["page-beam"].lostBy.collided === 256 && J(T.report(W())) === J(Ry.per) &&
    J(rr(Rn)) === J(["NOT SHOWN (most less fewest: 120 -> 155)", "NOT SHOWN (stern: 190 -> 167)", "NOT SHOWN (head-on: 160 -> 137)", "NOT SHOWN (beam: 70 -> 95)", "NOT SHOWN (mixed: 12 down)", "NOT SHOWN (560 -> 411 of 1024)"]) && Ra.r1 === Y[0] && Ra.r4 === Y[3] && Rb.r1 === "NOT SHOWN (most less fewest: 120 -> 97)" && Rc.r4 === "NOT SHOWN (beam: 70 -> 45)" &&
    Rd.r5 === Y[4] && Re.r5 === "NOT SHOWN (255 down in all)" && Rf.r5 === "NOT SHOWN (mixed: 0 survive)" && Rh.r5 === "NOT SHOWN (769 down in all)" && Rg.r6 === "NOT SHOWN (512 -> 565 of 1024)" && Ri.r6 === Y[5] &&
    Rj.r2 === "NOT SHOWN (stern: 190 -> 180)" && Rj.r3 === Y[2] && Rk.r2 === Y[1] && Rk.r3 === "NOT SHOWN (head-on: 160 -> 150)", J([Ry, Rn, Ra, Rb, Rc, Re, Rf, Rg, Ri].map(rr)));
const Rm = R({ watch: [94, 232, 136, 112] }, { "watch-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves WATCH 23 survivors there", R({ watch: [94, 232, 136, 112] }).r5 === Y[4] && Rm.r5 === "NOT SHOWN (stern: 23 survive)" && Rm.total.watch.down === 574 && Rm.total.watch.rammed === 1);
const fell = (a) => rr(R({}, { [a]: { fell: 16 } })).map((x, i) => (x === "VOID (UNFLYABLE)" ? i + 1 : 0)).filter(Boolean).join(""), Rv = T.reading(W().slice(0, -1));
ok("a fallen arm VOIDs what reads it: PAGE all but 5, WATCH all six; fifteen fallen VOID nothing; a missing fight VOIDs everything", J(["page-beam", "page-head-on", "watch-mixed", "watch-head-on"].map(fell)) === J(["12346", "12346", "123456", "123456"]) && R({}, { "page-beam": { fell: 15 } }).unflyable.length === 0 && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
