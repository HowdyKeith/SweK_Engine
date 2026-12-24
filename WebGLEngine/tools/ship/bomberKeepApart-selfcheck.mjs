// WebGLEngine/tools/ship/bomberKeepApart-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberKeepApart.mjs (docs/BOMBER-KEEP-APART.md). Run: node tools/ship/bomberKeepApart-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   E1 the turn toward the team-mate               -> 3 red (the turn row, the pilot row, seed 15)
//   E2 mates felt within 60 m                      -> 4 red (the arms row, the turn row, the pilot row, seed 15)
//   E3 a mate shot down still avoided              -> 2 red (the pilot row, seed 15)
//   E4 APART's pilot never wrapped                 -> 1 red (seed 15)
//   E5 both turning the same way dead ahead        -> 1 red (the turn row)
//   E6 PARTS aiming all at the centre              -> 1 red (seed 15)
//   E7 the first mate found, not the nearest       -> 1 red (the turn row)
//   E8 reading 1's quarter raised to a third       -> 1 red (the readings)
//   E9 reading 2's 16 lowered to 15                -> 1 red (the readings)
//   E10 reading 3 forgetting head-on               -> 1 red (the readings)
//   E11 reading 4 asking only for fewer crashes    -> 1 red (the readings)
//   E12 reading 5's single-start rule dropped      -> 1 red (the readings)
//   E13 reading 6's 3 raised to 4                  -> 1 red (the readings)
//   E14 a ramming counted as a loss to each other  -> 2 red (the readings, the rammed row)
// SABOTAGED 2026-12-22 (the rule moved to brain/bomberKeepApart.mjs and the page took it), each restored after:
//   G1 turned toward the mate -> 4 red | G2 a lost mate still avoided -> 3 red | G3 the craft avoiding itself -> 2 red | G4 askedOf ignoring the state it is given -> 2 red (it first crashed the gate instead: the
//   pilot row's craft had no state of its own) | G5 the first trainer left off the rule -> 1 red | G6 the bomber on the rule too -> 1 red | X3 bomber.html's jets kept apart too -> 1 red (the page row; the page gate's
//   one jet fight never brings two jets within 30 m, so it cannot see it).
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberKeepApart.mjs";
import * as SL from "./bomberSmallLead.mjs";
import * as FS from "./bomberFighterSpacing.mjs";
import * as K from "../../brain/bomberKeepApart.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-KEEP-APART.md"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const shares = J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS), six = (f) => J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]);
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), pin = J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`));
ok("!! the guide is the page's: bomber.html gives trainers GUIDE with alphaTrim on (every one until 2026-12-23, since then those trained to fight), and flies 240 s", J(T.PAGE_GUIDE) === J(SL.AIM_GUIDES.trim.slow) && /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && T.SECONDS === 240);
ok("!! seeds 9801-9864, above every earlier bomber round's; PAGE, PARTS, APART x two pilots x four starts; 30 m and 0.15 rad; the shares are the seeds, each once; PARTS are the fighter spacing round's; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9801 + i)) && Math.max(...SL.SEEDS) < T.SEEDS[0] && J(T.PILOTS) === J(["fly", "gpu"]) && J(T.RULES) === J(["page", "parts", "apart"]) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 24 && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.pilot}-${S.rule}-${S.kind}`; }) &&
    T.NEAR_M === 30 && T.TURN_RAD === 0.15 && T.ABREAST_M === 0.5 && J(T.AIM_PARTS) === J(FS.AIM_PARTS) && J(T.AIM_PARTS.slice(1)) === J(["left wing tip", "right wing tip"]) && shares && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-keep-apart.json");
ok("the registration says the same", /Fresh seeds 9801-9864/.test(N) && /within \*\*30 m\*\*/.test(N) && /0\.15 rad x \(1 - distance \/ 30\)/.test(N) && /at most a quarter as many of 768 trainers as with PAGE/.test(N) && /at least 16 more of 256 bombers than with PAGE/.test(N) && /at least 6 of 64 down and 6 surviving from the beam, behind and mixed, between 64 and 192 of 256 down in all, and no more than 4 fewer head-on bombers/.test(N) &&
    /at most half as many trainers as with PAGE and downs at least 16 more/.test(N) && /no more than 10 fewer of 256 bombers than with PAGE, at least 24 survive, and no single start downs more than 12 fewer of 64/.test(N) && /no more than 3 more bombers to collisions than PAGE/.test(N));
const me0 = { id: 3, pos: [0, 0, 0], vel: [50, 0, 0] }, t = (id, x, y, z = 0) => T.turnAway(me0, [{ id, pos: [x, y, z] }]), near = (a, b) => Math.abs(a - b) < 1e-12;   // flying +X: heading 0, right is -Y, a right turn is positive
ok("!! the turn: a mate on the right turns it left and on the left right, 0.075 rad at 15 m, nothing at 30, more the nearer, from the nearest of two; dead ahead the higher number goes right and the lower left; height counts in the distance",
    near(t(2, 0, -15), -0.075) && near(t(2, 0, 15), 0.075) && t(2, 0, 30) === 0 && near(t(2, 0, 3), 0.135) && near(T.turnAway(me0, [{ id: 2, pos: [0, 20, 0] }, { id: 4, pos: [0, -10, 0] }]), -0.1) && near(t(2, 15, 0), 0.075) && near(t(4, 15, 0), -0.075) && t(2, 0, 20, 25) === 0 && T.turnAway(me0, []) === 0 &&
    near(T.turnAway({ id: 3, pos: [0, 0, 0], vel: [0, 50, 0] }, [{ id: 2, pos: [15, 0, 0] }]), -0.075));
const asked = []; const wrapped = T.apartPilot((s, g) => { asked.push(g); return 7; }, { id: 3, state: { pos: [0, 500, 0], vel: [50, 0, 0] } }, [{ id: 2, status: "airborne", state: { pos: [0, -15, 0] } }]), tg = { heading: 1, altitude: 500, airspeed: 45 };
const dead = T.apartPilot((s, g) => { asked.push(g); return 7; }, { id: 3, state: { pos: [0, 500, 0], vel: [50, 0, 0] } }, [{ id: 2, status: "destroyed", state: { pos: [0, -15, 0] } }]);
ok("the pilot is handed the page's target with only the heading turned, untouched when no flying mate is near, and a mate shot down is not avoided", wrapped({ pos: [0, 0, 0], vel: [50, 0, 0] }, tg) === 7 && near(asked[0].heading, 0.925) && asked[0].altitude === 500 && asked[0].airspeed === 45 && dead({ pos: [0, 0, 0], vel: [50, 0, 0] }, tg) === 7 && asked[1] === tg);
// 2026-12-22 (Keith: "Put it on the page"): the rule moved to brain/bomberKeepApart.mjs, which the page loads; this gate is that module's too
const mate = (id, y, status = "airborne") => ({ id, status, state: { pos: [0, y, 0], vel: [50, 0, 0] } }), me3 = mate(3, 0);
ok("!! brain/bomberKeepApart.mjs is the rule the round flew: the tool's turnAway, apartPilot and three numbers are the module's own; askedOf is the target with the turn in it, on the craft's own state or another given, the same object with no flying team-mate near, and never avoids itself",
    T.turnAway === K.turnAway && T.apartPilot === K.apartPilot && T.NEAR_M === K.NEAR_M && T.TURN_RAD === K.TURN_RAD && T.ABREAST_M === K.ABREAST_M && near(K.askedOf(me3, [me3, mate(2, -15)], tg).heading, 0.925) && K.askedOf(me3, [me3, mate(2, -15)], tg, { pos: [0, 100, 0], vel: [50, 0, 0] }) === tg && K.askedOf(me3, [me3], tg) === tg && K.askedOf(me3, [me3, mate(2, -15, "collided")], tg) === tg);
const five = () => { const b = BF.build(15, "stern", { fighters: 5, seconds: 60 }); b.arena.crafts.slice(1).forEach((c) => { c.guide = T.PAGE_GUIDE; }); return b.arena; }, ends = (a) => J([a.i, a.crafts.map((c) => c.status)]), plain5 = five(), wrap5 = five(), hand5 = five(), bomberPilot = wrap5.crafts[0].pilot, before = wrap5.crafts.map((c) => c.pilot);
K.wrapTrainers(wrap5); { const t = hand5.crafts.slice(1); t.forEach((c) => { c.pilot = T.apartPilot(c.pilot, c, t); }); }
ok("!! wrapTrainers puts every trainer on the rule, five as well as three, among all the others, and leaves the bomber's pilot alone (seed 15, behind: the fight wrapped by hand, and not the plain one)", wrap5.crafts[0].pilot === bomberPilot && wrap5.crafts.slice(1).every((c, i) => c.pilot !== before[i + 1]) && ends(A.runArena(wrap5)) === ends(A.runArena(hand5)) && ends(wrap5) !== ends(A.runArena(plain5)), `${ends(wrap5)} / plain ${ends(plain5)}`);
ok("!! bomber.html flies its trainers on it, and only its trainers, and its brain window shows the target with the turn in", /if \(fc === "trainer"\) \{ arena\.crafts\.slice\(1\)\.forEach\(\(c\) => \{ c\.guide = TRIM_PILOTS\.has\(pilots\.f\.id\) \? TRAINER_GUIDE : GUIDE; \}\); KA\.wrapTrainers\(arena\); \}/.test(page) && /fight\.fighterClass === "trainer" \? KA\.askedOf\(c, arena\.crafts\.slice\(1\), guided\) : guided;/.test(page));
const crafts = (a) => T.armArena(15, a).arena.crafts.slice(1);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PAGE's fights are the small lead round's TRIM; PARTS aims trainers at the three parts and APART at none; APART changes the fruit fly's beam fight; the ends as written",
    T.PILOTS.every((p) => T.KINDS.every((k) => six(get(`${p}-page-${k}`)) === six(SL.flyArm(15, `${p}-trim-${k}`)))) && J(crafts("fly-parts-beam").map((c) => c.aimPart)) === J(T.AIM_PARTS) && ["page", "apart"].every((r) => crafts(`fly-${r}-beam`).every((c) => c.aimPart === null)) && T.ARMS.every((a) => crafts(a).every((c) => c.guide === T.PAGE_GUIDE)) &&
    six(get("fly-apart-beam")) !== six(get("fly-page-beam")) && pin === J("fly-page-beam:d:ada:60:1129 fly-page-stern:d:aaa:60:1304 fly-page-head-on:a:ddd:17:4141 fly-page-mixed:d:add:60:1272 fly-parts-beam:d:aaa:60:905 fly-parts-stern:d:aaa:60:1304 fly-parts-head-on:a:ddd:53:2620 fly-parts-mixed:d:add:60:1284 fly-apart-beam:a:ddd:30:1401 fly-apart-stern:d:aaa:60:1304 fly-apart-head-on:a:ddd:17:4141 fly-apart-mixed:d:add:60:1272 gpu-page-beam:a:dcc:22:1112 gpu-page-stern:d:aaa:60:709 gpu-page-head-on:d:aaa:60:4651 gpu-page-mixed:d:aad:60:688 gpu-parts-beam:a:ddd:18:1156 gpu-parts-stern:d:aaa:60:709 gpu-parts-head-on:a:cdc:5:4798 gpu-parts-mixed:d:aad:60:692 gpu-apart-beam:a:ddd:22:1195 gpu-apart-stern:d:aaa:60:709 gpu-apart-head-on:d:aaa:60:4651 gpu-apart-mixed:d:aad:60:688".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: pilot-rule -> [down per start]; coll: pilot-rule -> trainers collided per start (of 192); x: arm -> { rammed, fell }
const D0 = { "fly-page": [29, 39, 7, 38], "fly-parts": [35, 45, 7, 42], "fly-apart": [35, 53, 3, 38], "gpu-page": [30, 50, 30, 40], "gpu-parts": [30, 50, 30, 40], "gpu-apart": [18, 52, 30, 40] }, C0 = { "fly-page": [40, 30, 6, 4], "fly-parts": [20, 16, 2, 2], "fly-apart": [10, 6, 2, 2], "gpu-page": [9, 9, 9, 9], "gpu-parts": [0, 0, 0, 0], "gpu-apart": [0, 0, 0, 0] };
const W = (o = {}, x = {}, cc = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.pilot}-${S.rule}`, i0 = T.KINDS.indexOf(S.kind), d = (o[p] ?? D0[p])[i0], { rammed = 0, fell = 0 } = x[arm] ?? {}, c = (cc[p] ?? C0[p])[i0] + rammed; let k = 0;
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: [0, 1, 2].map(() => (k++ < c ? "collided" : "airborne")), hits: 0, tick: 900 }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6], R = (...a) => T.reading(W(...a)), Y = ["TURNING AWAY KEEPS THEM APART", "IT PAYS", "THE FIGHT STAYS FAIR", "THE BUILT-IN OPTION WOULD DO", "THE GPU BRAIN'S FIGHT IS NOT SPOILED", "IT DOES NOT RAM"];
const Ry = R({}, { "fly-apart-stern": { rammed: 2 }, "gpu-apart-head-on": { rammed: 2 }, "fly-page-beam": { rammed: 1 } }), Rn = R({ "fly-parts": [35, 45, 6, 42], "fly-apart": [35, 53, 2, 38], "gpu-apart": [17, 52, 30, 40] }, { "fly-apart-stern": { rammed: 3 }, "gpu-apart-head-on": { rammed: 2 }, "fly-page-beam": { rammed: 1 } }, { "fly-apart": [11, 6, 2, 2] });
const Rp = R({}, {}, { "fly-parts": [21, 16, 2, 2] }), Rs = R({ "fly-apart": [35, 59, 7, 38] }), Rl = R({ "fly-apart": [20, 20, 7, 16] }), Rg = R({ "gpu-page": [30, 50, 30, 40], "gpu-apart": [25, 45, 30, 39] }), Rk = R({ "gpu-apart": [59, 58, 58, 58] }), Ru = R({}, { "fly-parts-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: a quarter of the collisions, 16 more down, 4 fewer head-on, half the collisions with 16 more for PARTS, 12 fewer in one start and 3 more rammed name all six; one short of each names what fails; 5 surviving, 63 down in all, 11 fewer and 23 surviving are each said",
    J(rr(Ry)) === J(Y) && J(Ry.total["fly-page"]) === J({ down: 113, survived: 142, rammed: 1, toEachOther: 80 }) && Ry.total["fly-apart"].toEachOther === 20 && J(T.report(W())) === J(R().per) && J(rr(Rn)) === J(["NOT SHOWN", "NOT SHOWN", "NOT SHOWN (head-on: 2 down against 7)", "NOT SHOWN", "NOT SHOWN (139 down against 150; beam: 17 down against 30)", "NOT SHOWN"]) && Rp.r4 === "NOT SHOWN" &&
    Rs.r3 === "NOT SHOWN (stern: 5 survive)" && Rl.r3 === "NOT SHOWN (63 down in all)" && Rg.r5 === "NOT SHOWN (139 down against 150)" && Rk.r5 === "NOT SHOWN (23 survive)", J([Ry, Rn, Rs, Rl, Rg, Rk].map(rr)));
ok("!! a rammed bomber is neither down nor a survivor, and the trainer that rammed it was not lost to another", Ry.total["fly-apart"].survived === 256 - 129 - 2 && Ry.total["fly-apart"].rammed === 2 && Ry.per["fly-apart-stern"].lostBy.collided === 8 && Ry.per["fly-apart-stern"].toEachOther === 6);
ok("a fallen PARTS arm VOIDs 4 only; a missing fight VOIDs everything", J(rr(Ru)) === J([...Y.slice(0, 3), "VOID (UNFLYABLE)", ...Y.slice(4)]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberKeepApart.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
