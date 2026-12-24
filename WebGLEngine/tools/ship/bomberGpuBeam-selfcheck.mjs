// WebGLEngine/tools/ship/bomberGpuBeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberGpuBeam.mjs (docs/BOMBER-GPU-BEAM.md). Run: node tools/ship/bomberGpuBeam-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   H1 START's trim taken from every trainer           -> 1 red (seed 15)
//   H2 START never taking the trim                     -> 1 red (seed 15)
//   H3 HALF giving back all of the trim                -> 2 red (the HALF row, seed 15)
//   H4 HALF also while the guidance breaks off         -> 2 red (the HALF row, seed 15)
//   H5 HALF never flown                                -> 1 red (seed 15)
//   H6 HALF on the craft's state, not the one handed   -> 1 red (the state row)
//   H7 the trainers not kept apart                     -> 1 red (seed 15)
//   H8 both pilots the GPU Brain                       -> 1 red (seed 15)
//   H9 reading 1's 16 lowered to 15                    -> 1 red (the readings)
//   H10 reading 2's 6 raised to 7                      -> 1 red (the readings)
//   H11 reading 3 content with 5 surviving             -> 2 red (the readings, the rammed row)
//   H12 the 192 down in all raised to 193              -> 1 red (the readings)
//   H13 reading 4's 10 fewer raised to 11              -> 1 red (the readings)
//   H14 reading 4's single-start rule dropped          -> 1 red (the readings)
//   H15 reading 5's 3 raised to 4                      -> 1 red (the readings)
//   H16 rammed bombers counted as survivors            -> 1 red (the rammed row)
// A planted-reading error was fixed before the sabotages: a world meant to fail reading 4 on its total alone also dropped one start by 18.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberGpuBeam.mjs";
import * as SL from "./bomberSmallLead.mjs";
import * as KA from "./bomberKeepApart.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8"), N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-GPU-BEAM.md"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const shares = J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS), six = (f) => J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]);
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), pin = J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`));
ok("!! the guide is the page's: bomber.html gives trainers GUIDE with alphaTrim on (every one until 2026-12-23, since then those trained to fight), and flies 240 s", J(T.PAGE_GUIDE) === J(SL.AIM_GUIDES.trim.slow) && /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page) && T.SECONDS === 240);
ok("!! the page keeps its trainers apart, as every arm does", /KA\.wrapTrainers\(arena\);/.test(page));
ok("!! bomber.html took START for the GPU Brain trained to fight and nobody else (2026-12-22, Keith: \"Put it on for GPU\"), so PAGE here is its page as it was at registration, and still the page for the fruit fly", /if \(pilots\.f\.id === "gpuDogfight"\) arena\.crafts\.slice\(1\)\.forEach\(\(c, i\) => \{ if \(fight\.scenario\.fighters\[i\]\.kind === "beam"\) c\.guide = GUIDE; \}\);/.test(page) &&
    // the page sets a fighter's guide in three places: every trainer's, that one, and since 2026-12-23 the jets' (docs/BOMBER-JETS-BEAM.md), which is for jets alone
    /if \(fc === "jet"\) arena\.crafts\.slice\(1\)\.forEach\(\(c\) => \{ c\.guide = Object\.freeze\(\{ \.\.\.c\.guide, \.\.\.JET_AIM \}\); \}\);/.test(page) && (page.match(/c\.guide = /g) || []).length === 3);
ok("!! seeds 10001-10064, above every earlier bomber round's; GPU on PAGE, START, HALF and FLY on PAGE, START x four starts; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 10001 + i)) && Math.max(...KA.SEEDS, 9964) < T.SEEDS[0] && J(T.RULES) === J({ gpu: ["page", "start", "half"], fly: ["page", "start"] }) && J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.ARMS.length === 20 && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.pilot}-${S.rule}-${S.kind}`; }) &&
    T.PLAIN_GUIDE === D.GUIDE && D.GUIDE.alphaTrim === false && shares && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-gpu-beam.json");
ok("the registration says the same", /Fresh seeds 10001-10064/.test(N) && /raised by half of range x \(angle of attack \+ the gun's boresight\)/.test(N) && /at least 16 more of 64 beam bombers than PAGE/.test(N) && /no other start downs more than 6 fewer of 64 than PAGE/.test(N) && /at least 6 of 64 are down and at least 6 survive from each start, and between 64 and 192 of 256 are down/.test(N) &&
    /no more than 10 fewer of 256 bombers than with PAGE, no single start downs more than 12 fewer of 64, and between 64 and 192 are down/.test(N) && /each lose no more than 3 more of 256 bombers to collisions than PAGE/.test(N));
const guides = (a) => T.armArena(15, a).arena.crafts.slice(1).map((c) => (c.guide === T.PAGE_GUIDE ? "trim" : c.guide === T.PLAIN_GUIDE ? "plain" : "?")).join();
// HALF, held tick by tick beside a real fight: the height asked is midway between the guidance's with and without the trim, and the guidance's own while it breaks off
const halves = (() => { const { arena } = T.armArena(15, "gpu-page-head-on"), b = arena.crafts[0], c = arena.crafts[1]; let n = 0, brk = 0, bad = 0, big = 0; while (!arena.done && c.status === "airborne") { const on = D.pursuit(c.state, b.state, c.spec, T.PAGE_GUIDE), off = D.pursuit(c.state, b.state, c.spec, T.PLAIN_GUIDE), h = T.halfAsked(c, b, on.target); n++; if (on.breaking) { brk++; if (h !== on.target) bad++; } else { if (Math.abs(h.altitude - (on.target.altitude + off.target.altitude) / 2) > 1e-9 || h.heading !== on.target.heading || h.airspeed !== on.target.airspeed) bad++; big = Math.max(big, Math.abs(h.altitude - on.target.altitude)); } A.stepArena(arena); } return { n, brk, bad, big: +big.toFixed(1) }; })();
ok("!! HALF asks the height midway between the guidance's with the trim and without it, to 1e-9 m on every tick of a head-on fight, touches nothing else, and leaves the guidance alone while it breaks off", halves.bad === 0 && halves.n > 300 && halves.brk > 10 && halves.big > 1, J(halves));
const st2 = (() => { const { arena } = T.armArena(15, "gpu-page-beam"), b = arena.crafts[0], c = arena.crafts[1], t = { heading: 1, altitude: 500, airspeed: 45 }, far = { ...c.state, pos: c.state.pos.map((v, k) => v + (k === 0 ? 300 : 0)) }; return T.halfAsked(c, b, t, far).altitude !== T.halfAsked(c, b, t).altitude; })();
ok("...on the state the pilot is handed, not another", st2);
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PAGE's fights are the keep-apart round's APART; START takes the trim from every beam-start trainer and only those (the second in the mixed start), and leaves the fights from behind and head-on as they were; HALF's trainers keep the trim's guide; the ends as written",
    Object.keys(T.RULES).every((p) => T.KINDS.every((k) => six(get(`${p}-page-${k}`)) === six(KA.flyArm(15, `${p}-apart-${k}`)))) && guides("gpu-start-beam") === "plain,plain,plain" && guides("gpu-start-mixed") === "trim,plain,trim" && ["gpu-start-stern", "gpu-start-head-on", "gpu-page-beam", "gpu-page-mixed", "gpu-half-beam", "gpu-half-mixed"].every((a) => guides(a) === "trim,trim,trim") &&
    Object.keys(T.RULES).every((p) => ["stern", "head-on"].every((k) => six(get(`${p}-start-${k}`)) === six(get(`${p}-page-${k}`)))) && ["start", "half"].every((r) => six(get(`gpu-${r}-beam`)) !== six(get("gpu-page-beam"))) && pin === J("gpu-page-beam:a:ddd:22:1195 gpu-page-stern:d:aaa:60:709 gpu-page-head-on:d:aaa:60:4651 gpu-page-mixed:d:aad:60:688 gpu-start-beam:d:aaa:61:907 gpu-start-stern:d:aaa:60:709 gpu-start-head-on:d:aaa:60:4651 gpu-start-mixed:d:aad:60:688 gpu-half-beam:d:ada:60:967 gpu-half-stern:d:aaa:60:956 gpu-half-head-on:a:ddd:58:4972 gpu-half-mixed:a:ccd:10:641 fly-page-beam:a:ddd:30:1401 fly-page-stern:d:aaa:60:1304 fly-page-head-on:a:ddd:17:4141 fly-page-mixed:d:add:60:1272 fly-start-beam:d:aaa:60:806 fly-start-stern:d:aaa:60:1304 fly-start-head-on:a:ddd:17:4141 fly-start-mixed:d:add:60:1301".split(" ")), J(all.map((f) => f.tick)));
// planted worlds: pilot-rule -> [down per start]; x: arm -> { rammed, fell }
const D0 = { "gpu-page": [10, 56, 40, 40], "gpu-start": [26, 50, 34, 34], "gpu-half": [30, 58, 46, 58], "fly-page": [47, 50, 8, 37], "fly-start": [55, 38, 8, 31] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.pilot}-${S.rule}`, d = (o[p] ?? D0[p])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: ["airborne", "destroyed", "airborne"], hits: 0, tick: 900 }; }); });
const rr = (r) => [r["r1@start"], r["r2@start"], r["r3@start"], r["r1@half"], r["r2@half"], r["r3@half"], r.r4, r.r5], R = (...a) => T.reading(W(...a)), three = ["THE BEAM COMES BACK", "IT COSTS NOTHING ELSEWHERE", "THE FIGHT IS FAIR"], Y = [...three, ...three, "START SUITS THE FRUIT FLY TOO", "NEITHER RAMS"];
const Ry = R({}, { "gpu-start-beam": { rammed: 2 }, "gpu-start-head-on": { rammed: 2 }, "gpu-page-head-on": { rammed: 1 } }), Rn = R({ "gpu-start": [25, 49, 34, 33], "gpu-half": [30, 59, 46, 58], "fly-start": [47, 37, 8, 37] }, { "gpu-start-beam": { rammed: 3 }, "gpu-start-head-on": { rammed: 2 }, "gpu-page-head-on": { rammed: 1 } });
const Rt = R({ "gpu-half": [58, 58, 58, 19], "fly-start": [58, 58, 52, 25] }), Rl = R({ "gpu-page": [5, 6, 6, 6], "gpu-start": [40, 6, 11, 6], "fly-page": [20, 20, 8, 20], "fly-start": [20, 20, 3, 20] }), R10 = R({ "fly-start": [46, 45, 3, 37] }), Ru = R({}, { "gpu-half-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: 16 more from the beam, 6 fewer elsewhere, 6 surviving, 192 down in all, 12 and 10 fewer for the fruit fly and 3 more rammed name every one; one short of each names what fails; 193 and 63 down are not fair; the page's own fairness is said beside them",
    J(rr(Ry)) === J(Y) && Ry.total["gpu-half"].down === 192 && J(Ry.pageFair) === "[]" && J(T.report(W())) === J(R().per) && J(rr(Rn)) === J(["NOT SHOWN", "NOT SHOWN (stern: 49 down against 56; mixed: 33 down against 40)", three[2], three[0], three[1], "NOT SHOWN (stern: 5 survive; 193 down in all)", "NOT SHOWN (129 down against 142; stern: 37 down against 50)", "NOT SHOWN"]) &&
    Rt["r3@half"] === "NOT SHOWN (193 down in all)" && Rt.r4 === "NOT SHOWN (193 down in all)" && Rl["r3@start"] === "NOT SHOWN (63 down in all)" && J(Rl.pageFair) === J(["beam: 5 down", "23 down in all"]) && Rl.r4 === "NOT SHOWN (63 down in all)" && R10.r4 === "NOT SHOWN (131 down against 142)", J([Ry, Rn, Rt, Rl].map(rr)));
const Rm = R({}, { "gpu-half-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves HALF 5 survivors there", Rm["r3@half"] === "NOT SHOWN (stern: 5 survive)" && Rm.total["gpu-half"].down === 192 && Rm.total["gpu-half"].rammed === 1);
ok("a fallen HALF beam arm VOIDs HALF's readings and 5 only; a missing fight VOIDs everything", J(rr(Ru)) === J([...three, "VOID (UNFLYABLE)", "VOID (UNFLYABLE)", "VOID (UNFLYABLE)", Y[6], "VOID (UNFLYABLE)"]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberGpuBeam.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
