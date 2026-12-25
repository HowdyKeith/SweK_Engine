// WebGLEngine/tools/ship/headToHead181-selfcheck.mjs -- gate for Round H181 (brain/HEAD_TO_HEAD.md): tools/ship/headToHead181.mjs.
// The loops are H179's and the arms H177's, each gated by its own selfcheck; this one holds the cells, what each is run with, and the
// round's arithmetic. Rows 1-6 touch no GPU (5 runs cells on stand-in arms); row 7 takes two real steps of a cell of each kind headless.
// SABOTAGED 2026-12-22 in a scratch worktree beside an unbroken control, 44 ways, all run again after the amendment, 43 red by name: H179's cells timed again (2, 6), every
// cell 300 steps (2, 3b, 6); the count not passed on, GT's pairs arm with contact off, contact on everywhere, the paired run at another length (5); a software adapter, pins,
// the contact and free minima and the paired runs' finiteness unchecked, moves or a verdict though a check failed (4). SAME STEP: an unlisted miss (3, 3b), any gap taken, one
// touchy step enough, 8 x or 12 x the lab's own move, big gaps held to 1, 3 or 10 x, the cap's own gap taken as big or big only from twice it, a gap or a lab's move that is
// no number taken, the first rule graded, sheets or cells moved by it (3); the first rule's count, its two limits and any gap explained, or the new rule read out as the first
// (3b); the least touchy steps shown, or only the shown ones counted (6). 0.8 not asked, only the lab's own count asked, free steps or the contact median ungraded, any crossing
// fails (3, 6), crossings graded with contact off, a differing sheet still moves, slower or crossing cells stay (3). Missed at first and mended: sheets moved by the first rule
// (no sheet with self-contact off was touchy past it). EQUIVALENT: writing the count into the sheet itself instead of a copy, since sceneFor builds a new sheet on every call.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead181.mjs";
import * as H35 from "./headToHead135.mjs";
import * as H179 from "./headToHead179.mjs";
import { ARMS } from "./headToHead177.mjs";
import { LAB_ITERS } from "../../physics/learned/nedoLabScene.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const J = JSON.stringify, tried = async (f) => { try { return await f(); } catch (e) { return "threw " + e.message; } };
console.log("headToHead181-selfcheck -- the lab's cloth with self-contact off, and at iteration counts set by hand");

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H181, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5), sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers and its amendment's are the library's, and the counts are the ones a person can pick in the lab", ["**20 cells**", "12 with it off", "**150 steps**", "8 with it on", "**300 steps**", "**0.8 x LT**", "**1.0 x LT**", "**5e-6 m**", "**2.5e-4 m**", "**2%**", "6 of 300, 3 of 150", "at least **50** steps", "at least **10**", "**AMENDED 2026-12-22", "at least **a tenth** as far", "at least **half** as far"].every((t) => sec.includes(t))
   && J([H.COUNTS, H.STEPS_ON, H.STEPS_OFF, H.OVER_SHARE, H179.WORTH, H179.NOT_SLOWER, H179.PAIRED_TOL, H179.MAX_GAP, H179.MIN_CONTACT, H179.MIN_FREE, H.OWN_MOVES, H.OWN_MOVES_BIG]) === "[[5,10,20],300,150,0.02,0.8,1,0.000005,0.00025,50,10,10,2]" && J(H.COUNTS) === J(LAB_ITERS)
   && J([ARMS.LT, ARMS.GT, ARMS.DT]) === '[["host","tiled"],["resident","tiled",{"devicePairs":true}],["resident","tiled",{"dispatch":"direct"}]]');
const off = H.CELLS.filter((c) => !c.contact).map((c) => c.key), on = H.CELLS.filter((c) => c.contact).map((c) => c.key);
ok("2 the 20 cells: every sheet at every count without self-contact, 150 steps; with it, 300 steps, the two counts H179 did not time", J(off) === J(["DRAPE", "FOLD", "HANG", "TWIST"].flatMap((s) => [5, 10, 20].map((k) => `${s} ${k} off`)))
   && J(on) === '["DRAPE 5 on","DRAPE 20 on","FOLD 10 on","FOLD 20 on","HANG 5 on","HANG 20 on","TWIST 5 on","TWIST 10 on"]' && H.CELLS.every((c) => c.steps === (c.contact ? 300 : 150) && c.key === `${c.sheet} ${c.iterations} ${c.contact ? "on" : "off"}` && c.auto === (H35.sceneFor(c.sheet).iterations === c.iterations))
   && J(H.CELLS.filter((c) => c.auto).map((c) => c.key)) === '["DRAPE 10 off","FOLD 5 off","HANG 10 off","TWIST 20 off"]', J(on));

// 3, 4: a hand reading exactly on every bar, and each way off it
const one = (c) => ({ timed: { arms: Object.fromEntries(["LT", "GT"].map((a) => [a, { steps: c.steps, finite: true, pins: true, crossingSteps: 4 }])),
    times: { contact: { steps: 50, LT: 10, GT: 10 }, free: { steps: 10, LT: 5, GT: 5 }, all: { steps: c.steps, LT: 10, GT: c.auto ? 8 : 10 } } }, paired: { steps: c.steps, worst: 5e-6, worstStep: 3, overs: [], finite: true } });
const good = () => ({ adapter: "nvidia / pascal", cells: Object.fromEntries(H.CELLS.map((c) => [c.key, one(c)])) });
const of = (f) => { const r = good(); f(r.cells, r); const m = H.movesOf(r); return `${H.verdictOf(r)} | ${m.off.join()} | ${m.back.join()}`; };
const ALL = "DRAPE, FOLD, HANG, TWIST", said = (w, s, d, x, moves, back) => `CONTACT OFF: ${w ? `WORTH IT (${w})` : "NOT WORTH IT"}; BY HAND: ${s ? `SLOWER (${s})` : "NOT SLOWER"}; SAME STEP: ${d ? `DIFFERS (${d})` : "AGREES"}; ${x ? `CROSSES MORE (${x})` : "CLEAN"} | ${moves} | ${back}`;
const over = (q, k, gap, lab) => { q.paired.worst = gap; q.paired.overs = Array.from({ length: k }, (_, step) => ({ step, gap, lab })); }, A = "DRAPE,FOLD,HANG,TWIST", T = 2 ** -20, B = 2 ** -12;
const table = [
    ["on every bar", () => {}, said(ALL, "", "", "", A, "")],
    ["FOLD off over 0.8 at its own count", (c) => { c["FOLD 5 off"].timed.times.all.GT = 8.01; }, said("DRAPE, HANG, TWIST", "", "", "", "DRAPE,HANG,TWIST", "")],
    ["HANG off slower at another count", (c) => { c["HANG 20 off"].timed.times.all.GT = 10.01; }, said("DRAPE, FOLD, TWIST", "", "", "", "DRAPE,FOLD,TWIST", "")],
    ["no sheet worth it off", (c) => { for (const k of off) c[k].timed.times.all.GT = 10.01; }, said("", "", "", "", "", "")],
    ["DRAPE on slower in contact", (c) => { c["DRAPE 5 on"].timed.times.contact.GT = 10.01; }, said(ALL, "DRAPE 5 on", "", "", A, "DRAPE 5 on")],
    ["FOLD on slower while free", (c) => { c["FOLD 20 on"].timed.times.free.GT = 5.01; }, said(ALL, "FOLD 20 on", "", "", A, "FOLD 20 on")],
    ["a touching sheet's whole-run median is not graded", (c) => { c["FOLD 20 on"].timed.times.all.GT = 99; }, said(ALL, "", "", "", A, "")],
    ["HANG on slower", (c) => { c["HANG 5 on"].timed.times.all.GT = 10.01; }, said(ALL, "HANG 5 on", "", "", A, "HANG 5 on")],
    ["a plain sheet has no steps in contact to grade", (c) => { c["TWIST 5 on"].timed.times.contact = { steps: 0, LT: null, GT: null }; }, said(ALL, "", "", "", A, "")],
    ["every step touchy, each gap ten times the lab's own move", (c) => over(c["DRAPE 20 on"], 300, 10 * T, T), said(ALL, "", "", "", A, "")],
    ["just past ten times", (c) => over(c["DRAPE 20 on"], 1, 10.01 * T, T), said(ALL, "", "DRAPE 20 on", "", A, "DRAPE 20 on")],
    ["one such step among touchy ones", (c) => { over(c["DRAPE 20 on"], 7, 10 * T, T); c["DRAPE 20 on"].paired.overs[4].lab = 0.99 * T; }, said(ALL, "", "DRAPE 20 on", "", A, "DRAPE 20 on")],
    ["a gap at the cap is still held to ten times", (c) => over(c["FOLD 20 on"], 1, 2.5e-4, 2.6e-5), said(ALL, "", "", "", A, "")],
    ["over the cap the lab's own step goes half as far", (c) => over(c["FOLD 10 on"], 1, 2 * B, B), said(ALL, "", "", "", A, "")],
    ["over the cap and just past twice", (c) => over(c["FOLD 10 on"], 1, 2.001 * B, B), said(ALL, "", "FOLD 10 on", "", A, "FOLD 10 on")],
    ["just over the cap at three times", (c) => over(c["FOLD 10 on"], 1, 2.51e-4, 8.4e-5), said(ALL, "", "FOLD 10 on", "", A, "FOLD 10 on")],
    ["with self-contact off, touchy on every step, the sheet still moves", (c) => over(c["DRAPE 20 off"], 150, 10 * T, T), said(ALL, "", "", "", A, "")],
    ["with self-contact off the sheet stays, though worth it", (c) => over(c["DRAPE 20 off"], 1, 10.01 * T, T), said(ALL, "", "DRAPE 20 off", "", "FOLD,HANG,TWIST", "")],
    ["a gap that is no number", (c) => over(c["FOLD 10 on"], 1, NaN, 1), said(ALL, "", "FOLD 10 on", "", A, "FOLD 10 on")],
    ["a gap that was no number, read back from the file", (c) => over(c["FOLD 10 on"], 1, null, 1), said(ALL, "", "FOLD 10 on", "", A, "FOLD 10 on")],
    ["a lab's own move that is no number", (c) => over(c["FOLD 10 on"], 1, 6e-6, Infinity), said(ALL, "", "FOLD 10 on", "", A, "FOLD 10 on")],
    ["over the bar with no step listed", (c) => { c["HANG 5 off"].paired.worst = 5.1e-6; }, said(ALL, "", "HANG 5 off", "", "DRAPE,FOLD,TWIST", "")],
    ["GT crosses on more steps than LT", (c) => { c["DRAPE 5 on"].timed.arms.GT.crossingSteps = 5; }, said(ALL, "", "", "DRAPE 5 on", A, "DRAPE 5 on")],
    ["LT crosses on more steps", (c) => { c["DRAPE 5 on"].timed.arms.LT.crossingSteps = 5; }, said(ALL, "", "", "", A, "")],
    ["crossings with self-contact off are not graded", (c) => { c["FOLD 5 off"].timed.arms.GT.crossingSteps = 99; }, said(ALL, "", "", "", A, "")],
    ["two reasons, one cell back once", (c) => { c["DRAPE 5 on"].timed.arms.GT.crossingSteps = 5; c["DRAPE 5 on"].timed.times.contact.GT = 11; }, said(ALL, "DRAPE 5 on", "", "DRAPE 5 on", A, "DRAPE 5 on")],
];
const wrong = table.filter(([, f, want]) => of(f) !== want);
ok("3 the verdict's four parts, the sheets that move and the cells that go back, on every bar and just off each", wrong.length === 0, wrong.map(([n, f]) => `${n}: ${of(f)}`).join(" / "));
// the rule as first registered, read out beside the verdict: six over of 300 (three of 150), each where the lab's own step is over too, none past the cap
const first = [["none", () => {}, ""], ["six of 300", (c) => over(c["DRAPE 20 on"], 6, 2.5e-4, 5.1e-6), ""], ["a seventh", (c) => over(c["DRAPE 20 on"], 7, 2.5e-4, 5.1e-6), "DRAPE 20 on"], ["three of 150", (c) => over(c["DRAPE 20 off"], 3, 2.5e-4, 5.1e-6), ""], ["a fourth", (c) => over(c["DRAPE 20 off"], 4, 2.5e-4, 5.1e-6), "DRAPE 20 off"],
    ["over the cap", (c) => over(c["FOLD 10 on"], 1, 2.6e-4, 1), "FOLD 10 on"], ["where the lab's own step holds", (c) => over(c["FOLD 10 on"], 1, 1e-5, 4e-6), "FOLD 10 on"], ["none listed", (c) => { c["HANG 5 off"].paired.worst = 5.1e-6; }, "HANG 5 off"]];
const firstOff = first.filter(([, f, want]) => { const r = good(); f(r.cells); return H.partsOf(r).differsFirst.join() !== want || !H.report(r).includes(`SAME STEP by the rule as first registered (at most 2% of a cell's steps over the bar): ${want ? `DIFFERS (${want})` : "AGREES"}`); });
ok("3b the rule as first registered is still read out beside the verdict, at its own bars", firstOff.length === 0, firstOff.map(([n]) => n).join(", "));
const bad = [[1, (c, r) => { r.adapter = "google / swiftshader"; }], [2, (c) => { c["HANG 5 off"].timed.arms.LT.steps = 149; }], [2, (c) => { c["TWIST 10 on"].timed.arms.GT.finite = false; }], [2, (c) => { c["DRAPE 5 off"].timed.arms.GT.pins = false; }], [2, (c) => { c["TWIST 5 off"].timed.times.all.LT = NaN; }],
    [3, (c) => { c["DRAPE 5 on"].timed.times.contact.steps = 49; }], [3, (c) => { c["FOLD 20 on"].timed.times.free.steps = 9; }], [4, (c) => { c["HANG 20 on"].paired.steps = 299; }], [4, (c) => { c["FOLD 5 off"].paired.finite = false; }]];
const slipped = bad.filter(([id, f]) => !new RegExp(`^NOT WEIGHED \\(${id}; unweighed: CONTACT OFF.*\\|  \\| $`).test(of(f)));
ok("4 each check fails alone, by number, and then nothing moves; a missing cell is NOT WEIGHED too", slipped.length === 0 && of((c) => { delete c["FOLD 20 on"]; }) === "NOT WEIGHED (2, 3, 4) |  | " && H.checks(good()).every((c) => c.pass) && of(() => {}) && H.partsOf(good()).worth.length === 4, slipped.map(([id, f]) => id + ": " + of(f)).join(" / "));

{ // 5: a cell of each kind on stand-in arms: the still network counts its calls, one an iteration; the resident notes what it was bound and stepped with
    const stand = () => { let clock = 0; const log = { bound: [], its: [], L: 0, gone: 0 }, still = async (i) => { clock += 1; log.L++; return { update: new Float64Array(i.gradient.length), logScale: [-9, -9, -9] }; };
        const bind = (m, g, o) => { log.bound.push(o); const stats = { pairs: 0, submissions: 0, halts: 0, retakes: 0 }; return { stats, load: () => {}, destroy: () => { log.gone++; }, step: async (s, ctx, q) => { clock += 7; stats.submissions++; log.its.push(q.iterations); } }; };
        return { log, now: () => clock, parts: { networks: { tiled: still }, dat: { fractions: async (o) => new Float64Array(o.length / 3).fill(1) }, residents: { tiled: { bind } } } }; };
    const cell = (k) => H.CELLS.find((c) => c.key === k), go = async (k) => { const z = stand(), r = await tried(() => H.runCell(cell(k), z.parts, { steps: 2, now: z.now })); return { z: z.log, r }; };
    const a = await go("HANG 5 off"), b = await go("FOLD 20 on"), t = stand(), whole = await tried(() => H.runCell({ ...cell("HANG 5 off"), steps: 3 }, t.parts)), own = H35.sceneFor("FOLD").iterations;
    const bound = (x, f) => x.z.bound.length === 2 && x.z.bound.every(f) && x.z.gone === 2;
    ok("5 a cell runs both loops at its own count and leaves the sheet's alone; without self-contact GT is bound for direct dispatch and no pairs, with it the pairs are found on the device; its own number of steps unless told", bound(a, (o) => o.dispatch === "direct" && !o.selfContact && !o.devicePairs && o.gradient === "exact") && bound(b, (o) => o.devicePairs === true && !!o.selfContact && !o.dispatch && o.gradient === "exact")
       && J(a.z.its) === "[5,5,5,5]" && J(b.z.its) === "[20,20,20,20]" && a.r.timed.times.all.LT === 5 && b.r.timed.times.all.LT === 20 && a.r.timed.times.all.GT === 7 && a.r.paired.steps === 2 && b.r.paired.steps === 2 && whole.timed.arms.LT.steps === 3 && whole.paired.steps === 3 && own === 5 && H35.sceneFor("FOLD").iterations === 5,
       typeof a.r === "string" ? a.r : typeof b.r === "string" ? b.r : J([a.z.its, b.z.its, a.r.timed.times.all, a.z.bound.map((o) => Object.keys(o))]));
}
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead181Cmd.mjs"), "utf8"), lines = H.report(good()), part = good(); part.cells = { "DRAPE 5 on": part.cells["DRAPE 5 on"] };
const touched = good(); over(touched.cells["FOLD 20 on"], 4, 10 * T, 10 * T); touched.cells["FOLD 20 on"].paired.overs[2].lab = T;
ok("6 the command has no exports, refuses a software adapter without --allow-software, and a smoke writes no file and alone may be shortened; the report has a line a cell and ends on the moves and the verdict", !/^export /m.test(cmd) && /!adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /if \(SMOKE\) return;/.test(cmd) && /i >= 0 && SMOKE \? args\[i \+ 1\] : d/.test(cmd) && /network: "tiled"/.test(cmd) && /for \(const c of H\.CELLS\)/.test(cmd)
   && lines.length === 2 + 20 + 1 + 4 + 2 && lines.at(-2) === `MOVES self-contact off to the device step: ${ALL}; back to the per-iteration path: none` && lines.at(-1) === "VERDICT " + H.verdictOf(good()) && /^DRAPE 10 off \(auto\): all 10\.00 \/ 8\.00 \(0\.80 x, 150\); steps with/.test(lines[3]) && /^DRAPE 5 on: .*in contact 10\.00 \/ 10\.00 \(1\.00 x, 50\); free 5\.00/.test(lines[14])
   && / paired worst 9\.54e-6 m at step 3, 4 over 0\.000005, the furthest past the lab's own moves: step 2, 9\.5e-6 to its 9\.5e-7; step 0, 9\.5e-6 to its 9\.5e-6; step 1, 9\.5e-6 to its 9\.5e-6$/.test(H.report(touched).find((l) => l.startsWith("FOLD 20 on")))
   && H.report(part).length === 2 + 1 + 4 + 2 && /^NOT RUN: x$/.test(H.report({ notRun: "x" })[1]));

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  7 not run: " + skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h181gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), d = path.join(ENG, "physics/learned/nedo"); let errors = 0; dev.addEventListener("uncapturederror", (e) => { if (!errors++) console.log("  GPU: " + e.error.message.slice(0, 300)); });
    const o = { manifest: JSON.parse(fs.readFileSync(path.join(d, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(d, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, T = makeNedoGpuTiled(dev, o);
    const parts = { networks: { tiled: (i, p, g) => T.forward(i, p, g) }, dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), residents: { tiled: makeNedoResident(dev, { ...o, network: "tiled" }) } }, got = [];
    for (const k of ["HANG 5 off", "FOLD 10 on"]) got.push(await tried(() => H.runCell(H.CELLS.find((c) => c.key === k), parts, { steps: 2 })));
    ok("7 on a real device a cell of each kind takes two steps, the arms agree, and the device reports no error", got.every((g) => g.paired && g.paired.steps === 2 && g.paired.worst > 0 && g.paired.worst <= H179.PAIRED_TOL && g.timed.arms.GT.finite && g.timed.arms.GT.pins && g.timed.arms.GT.halts === 0 && g.timed.times.all.LT > 0 && g.timed.times.all.GT > 0) && errors === 0, got.map((g) => (typeof g === "string" ? g : g.paired.worst.toExponential(2))).join(" / "));
}
const resF = path.join(ENG, "brain/rig-results/head-to-head181.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("8 the recorded result re-grades to its own checks, moves and verdict", !!r.cells && J(H.checks(r)) === J(r.checks) && J(H.movesOf(r)) === J(r.moves) && H.verdictOf(r) === r.verdict, r.verdict); }
console.log(fails ? `[h181] ${fails} FAILED` : "[h181] all checks pass");
exitCleanly(fails ? 1 : 0);
