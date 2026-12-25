// WebGLEngine/tools/ship/bomberSmallLead-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSmallLead.mjs (docs/BOMBER-SMALL-LEAD.md). Run: node tools/ship/bomberSmallLead-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   D1 PASS's lead 2 s                             -> 2 red (the arms row, seed 15)
//   D2 PASS's lead on at all times                 -> 1 red (seed 15)
//   D3 PASS's lead on while NOT closing fast       -> 1 red (seed 15)
//   D4 the threshold 20 m/s                        -> 2 red (the arms row, seed 15)
//   D5 only the first trainer steered              -> 1 red (seed 15)
//   D6 closing speed with its sign turned          -> 2 red (seed 15, the closing row)
//   D7 reading 1 and 4 content with 5 down         -> 1 red (the readings)
//   D8 reading 2's 8 lowered to 7                  -> 1 red (the readings)
//   D9 reading 3 looking at one pilot only         -> 1 red (the readings)
//   D10 reading 5's single-start rule dropped      -> 1 red (the readings)
//   D11 reading 5's 10 fewer raised to 11          -> 1 red (the readings)
//   D12 reading 6's 3 raised to 4                  -> 1 red (the readings)
//   D13 rammed bombers counted as survivors        -> 1 red (the rammed row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSmallLead.mjs";
import * as TC from "./bomberTrimConfirm.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, ENG = path.join(HERE, "..", ".."), page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const g = (leadTime) => ({ ...D.GUIDE, alphaTrim: true, leadTime });
ok("!! seeds 9701-9764, above every earlier bomber round's; TRIM is the trim alone, SMALL a 1 s lead always, PASS a 3 s lead above 70 m/s; two pilots x four starts, 240 s; the shares are the seeds, each once; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 64 }, (_, i) => 9701 + i)) && Math.max(...TC.SEEDS) < T.SEEDS[0] && J(T.AIM_GUIDES) === J({ trim: { slow: g(0), fast: g(0) }, small: { slow: g(1), fast: g(1) }, pass: { slow: g(0), fast: g(3) } }) && T.PASS_CLOSING === 70 && J(T.PILOTS) === J(["fly", "gpu"]) && J(T.AIMS) === J(["trim", "small", "pass"]) &&
    J(T.KINDS) === J(["beam", "stern", "head-on", "mixed"]) && T.SECONDS === 240 && T.ARMS.length === 24 && T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return a === `${S.pilot}-${S.aim}-${S.kind}`; }) && J(Array.from({ length: T.SHARES }, (_, i) => T.shareSeeds(i)).flat().sort((a, b) => a - b)) === J(T.SEEDS) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-small-lead.json");
const N = fs.readFileSync(path.join(ENG, "..", "docs", "BOMBER-SMALL-LEAD.md"), "utf8");
ok("the registration says the same", /Fresh seeds 9701-9764/.test(N) && /the trim and `leadTime` 1 at all times/.test(N) && /`leadTime` 3 on every tick a trainer is closing on the bomber faster than \*\*70 m\/s\*\*/.test(N) && /at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down/.test(N) &&
    /PASS downs at least 8 more of 64 head-on bombers than with TRIM/.test(N) && /no more than 10 fewer of 256 bombers than with TRIM, at least 24 of 256 survive, and no single start downs more than 12 fewer of 64/.test(N) && /no more than 3 more of 128 head-on bombers to collisions than TRIM/.test(N));
ok("!! TRIM is the page's aim (since this round the page's trainers also keep apart, docs/BOMBER-KEEP-APART.md): bomber.html gives trainers GUIDE with alphaTrim on (every one until 2026-12-23, since then those trained to fight, as this round's are), and flies 240 s", /const TRAINER_GUIDE = Object\.freeze\(\{ \.\.\.GUIDE, alphaTrim: true \}\);/.test(page) && /if \(fc === "trainer"\) (?:\{ )?arena\.crafts\.slice\(1\)\.forEach\(\(c\) => \{ c\.guide = TRIM_PILOTS\.has\(pilots\.f\.id\) \? TRAINER_GUIDE : GUIDE; \}\);/.test(page) && /const TRIM_PILOTS = new Set\(\["dogfight", "gpuDogfight"\]\);/.test(page) && /const TRAINER_SECONDS = 240;/.test(page));
const all = T.ARMS.map((a) => T.flyArm(15, a)), get = (a) => all.find((f) => f.arm === a), six = (f) => J([f.bomber, f.endAt, f.trainers, f.hits, f.tick]);
// the lead's ticks, read beside the fight: by each start, whether PASS's lead was ever on inside the trigger's reach, and that it is on exactly while closing over 70
const leadTicks = (kind) => { const { arena } = T.armArena(15, `fly-pass-${kind}`), b = arena.crafts[0]; let on = 0, wrong = 0, near = 0; while (!arena.done) { const want = arena.crafts.slice(1).map((c) => D.pursuit(c.state, b.state, c.spec) && -(b.state.pos.reduce((n, v, k) => n + (v - c.state.pos[k]) * (b.state.vel[k] - c.state.vel[k]), 0)) / Math.hypot(...b.state.pos.map((v, k) => v - c.state.pos[k])) > 70), r = arena.crafts.slice(1).map((c) => Math.hypot(...b.state.pos.map((v, k) => v - c.state.pos[k]))); T.stepArm(arena, "pass"); arena.crafts.slice(1).forEach((c, i) => { const led = c.guide.leadTime === 3; on += led; near += led && r[i] <= 450; wrong += led !== want[i]; }); } return { on, near, wrong }; };
const L = Object.fromEntries(T.KINDS.map((k) => [k, leadTicks(k)]));
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): TRIM's fights are the trim confirmation round's; PASS's lead is on exactly while a trainer closes over 70 m/s, head-on and mixed inside the trigger's reach, never from the beam or behind, where its fights are TRIM's; the ends as written",
    T.PILOTS.every((p) => T.KINDS.every((k) => six(get(`${p}-trim-${k}`)) === six(TC.flyArm(15, `${p}-trim-${k}`)))) && T.KINDS.every((k) => L[k].wrong === 0) && L["head-on"].near > 100 && L.mixed.near > 30 && L.beam.on === 0 && L.stern.on === 0 && T.PILOTS.every((p) => ["beam", "stern"].every((k) => six(get(`${p}-pass-${k}`)) === six(get(`${p}-trim-${k}`)))) &&
    six(get("fly-pass-head-on")) !== six(get("fly-trim-head-on")) && J(all.map((f) => `${f.arm}:${f.bomber[0]}:${f.trainers.map((s) => s[0]).join("")}:${f.hits}:${f.tick}`)) === J("fly-trim-beam:d:ada:60:1129 fly-trim-stern:d:aaa:60:1304 fly-trim-head-on:a:ddd:17:4141 fly-trim-mixed:d:add:60:1272 fly-small-beam:d:ada:60:954 fly-small-stern:d:daa:60:1280 fly-small-head-on:a:ddd:51:1615 fly-small-mixed:d:add:60:1280 fly-pass-beam:d:ada:60:1129 fly-pass-stern:d:aaa:60:1304 fly-pass-head-on:d:aaa:60:1277 fly-pass-mixed:d:add:60:1272 gpu-trim-beam:a:dcc:22:1112 gpu-trim-stern:d:aaa:60:709 gpu-trim-head-on:d:aaa:60:4651 gpu-trim-mixed:d:aad:60:688 gpu-small-beam:a:dcc:0:1086 gpu-small-stern:d:aaa:60:670 gpu-small-head-on:d:aaa:60:4871 gpu-small-mixed:d:aad:60:655 gpu-pass-beam:a:dcc:22:1112 gpu-pass-stern:d:aaa:60:709 gpu-pass-head-on:d:dad:60:4342 gpu-pass-mixed:d:aad:60:690".split(" ")), J(L));
ok("closing() is a closing speed: 90 m/s nose to nose, 10 from behind at 53 on 43, 0 abreast, negative going away", [[[100, 0, 0], [-43, 0, 0], [47, 0, 0], 90], [[100, 0, 0], [43, 0, 0], [53, 0, 0], 10], [[0, 100, 0], [43, 0, 0], [43, 0, 0], 0], [[100, 0, 0], [60, 0, 0], [45, 0, 0], -15]].every(([pos, vb, va, want]) => Math.abs(T.closing({ pos: [0, 0, 0], vel: va }, { pos, vel: vb }) - want) < 1e-9));
// planted worlds: pilot-aim -> [down per start]; x: arm -> { rammed, fell, late } (late: fights whose tick differs)
const D0 = { "fly-trim": [25, 30, 3, 30], "fly-small": [58, 58, 6, 30], "fly-pass": [25, 30, 11, 30], "gpu-trim": [12, 50, 50, 44], "gpu-small": [5, 50, 40, 44], "gpu-pass": [12, 50, 38, 46] };
const W = (o = {}, x = {}) => T.ARMS.flatMap((arm) => { const S = T.ARM_SPECS[arm], p = `${S.pilot}-${S.aim}`, d = (o[p] ?? D0[p])[T.KINDS.indexOf(S.kind)], { rammed = 0, fell = 0, late = 0 } = x[arm] ?? {};
    return T.SEEDS.map((seed, i) => { const bomber = i < d ? "destroyed" : i < d + rammed ? "collided" : i < d + rammed + fell ? "crashed" : "airborne"; return { seed, arm, bomber, endAt: bomber === "airborne" ? null : 20, trainers: ["airborne", "destroyed", "collided"], hits: 0, tick: i < late ? 901 : 900 }; }); });
const rr = (r) => [r.r1, r.r2, r.r3, r.r4, r.r5, r.r6], R = (o, x) => T.reading(W(o, x)), Y = ["THE LEAD ON THE PASS IS FAIR", "THE LEAD ON THE PASS WINS HEAD-ON", "IT TOUCHES ONLY HEAD-ON", "THE SMALL LEAD IS FAIR", "THE GPU BRAIN'S FIGHT IS NOT SPOILED", "IT DOES NOT RAM"];
const Ry = R({}, { "fly-pass-head-on": { rammed: 2 }, "gpu-pass-head-on": { rammed: 2 }, "fly-trim-head-on": { rammed: 1 } }), Rn = R({ "fly-pass": [25, 30, 5, 30], "fly-small": [59, 58, 6, 30], "gpu-pass": [12, 50, 37, 46] }, { "fly-pass-head-on": { rammed: 3 }, "gpu-pass-head-on": { rammed: 2 }, "fly-trim-head-on": { rammed: 1 }, "gpu-pass-beam": { late: 1 }, "fly-pass-stern": { late: 2 } });
const R2 = R({ "fly-pass": [25, 30, 10, 30] }), Rg = R({ "gpu-trim": [12, 54, 52, 44], "gpu-pass": [12, 50, 43, 46] }), Rs = R({ "gpu-pass": [59, 58, 58, 58] }), Rt = R({ "fly-pass": [58, 58, 58, 19] }), Rl = R({ "fly-pass": [20, 20, 11, 12] }), Ru = R({}, { "fly-small-beam": { fell: 4 } }), Rv = T.reading(W().slice(0, -1));
ok("the readings: the edges name all six (6 surviving, 8 more head-on, no beam or stern change, 12 fewer in one start, 3 more rammed); one short of each names what fails; 11 fewer in all and 23 surviving spoil the GPU Brain's fight; 193 and 63 down in all are not fair",
    J(rr(Ry)) === J(Y) && J(T.report(W())) === J(R().per) && J(rr(Rn)) === J(["NOT SHOWN (head-on: 5 down)", "NOT SHOWN", "NOT SHOWN (3 of 256 differ)", "NOT SHOWN (beam: 5 survive)", "NOT SHOWN (145 down against 156; head-on: 37 down against 50)", "NOT SHOWN"]) && R2.r2 === "NOT SHOWN" && Rg.r5 === "NOT SHOWN (151 down against 162)" && Rs.r5 === "NOT SHOWN (23 survive)" &&
    Rt.r1 === "NOT SHOWN (193 down in all)" && Rl.r1 === "NOT SHOWN (63 down in all)", J([Ry, Rn, Rg, Rs, Rt, Rl].map(rr)));
const Rm = R({}, { "fly-small-stern": { rammed: 1 } });
ok("!! a rammed bomber is neither down nor a survivor: one from behind leaves SMALL 5 survivors there", Rm.r4 === "NOT SHOWN (stern: 5 survive)" && Rm.total["fly-small"].down === 152 && Rm.total["fly-small"].rammed === 1);
ok("a fallen SMALL beam arm VOIDs 4 only; a missing fight VOIDs everything", J(rr(Ru)) === J([...Y.slice(0, 3), "VOID (UNFLYABLE)", ...Y.slice(4)]) && !Rv.valid && rr(Rv).every((x) => x === "VOID"));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberSmallLead.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("refuses to fly twice; this gate flies no seed of the round", /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
