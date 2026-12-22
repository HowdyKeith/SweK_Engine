// WebGLEngine/tools/ship/headToHead179-selfcheck.mjs -- gate for Round H179 (brain/HEAD_TO_HEAD.md): tools/ship/headToHead179.mjs.
// The resident step and its pair search are gated by headToHead177-selfcheck.mjs; this one holds the round's own arithmetic. Rows 1-6 touch
// no GPU (4 and 5 run the loops on stand-in arms); row 7 takes two real steps headless.
// SABOTAGED 2026-12-22 in a scratch worktree, 26 ways, each red by name at the first try. Timing: contact needs either arm, free needs either arm
// (4, 5); arms not alternated, clock not differenced, a lost vertex forgotten, simulator not freed (5). Crossings: not the visible count, every
// step read off the last state (5b). Paired: from its own state, worst step lost, over counted from the worst, simulator not freed (5c). Grading:
// one touching sheet enough, one plain sheet enough, the whole-run median in contact, free steps ungraded, a move despite a differing step, a move
// despite crossings (2); LT's crossings graded, the bar flipped (2, 6); pins, contact minimum and free minimum unchecked, a move when not weighed
// (3); GT without self-contact (5, 7); 150 steps (1, 2, 3, 6).
// The rule for steps over the bar, 12 more ways: pinned vertices nudged, only the last nudge kept (5d); nudges a thousand times too big (5c, 5d); moves
// measured from the start or from GT, steps over not listed (5c); nudges taken from the step's end (5e, added: NOT CAUGHT AT FIRST, 5c's sheet stands
// still); any gap explained, no limit on their number, a worst with no list (2); explained without the lab's own failure (2, 5d); one explained enough (2, 6).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead179.mjs";
import * as H35 from "./headToHead135.mjs";
import { ARMS } from "./headToHead177.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const J = JSON.stringify, tried = async (f) => { try { return await f(); } catch (e) { return "threw " + e.message; } };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H179, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5), sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers, sheets and arms are the library's", ["300 steps", "**0.8 x LT**", "**1.0 x LT**", "**5e-6 m**", "at least **50** steps", "at least **10**", "by at most **1e-9 m**", "**8** tries", "at most **6** steps", "**2.5e-4 m**", "DRAPE and HANG at 10 iterations, FOLD at 5, TWIST at 20"].every((x) => sec.includes(x))
   && J([H.STEPS, H.WORTH, H.NOT_SLOWER, H.PAIRED_TOL, H.MIN_CONTACT, H.MIN_FREE, H.NUDGE, H.NUDGES, H.MAX_OVER, H.MAX_GAP]) === "[300,0.8,1,0.000005,50,10,1e-9,8,6,0.00025]" && J([H.TOUCHING, H.PLAIN, H.SHEETS]) === '[["DRAPE","FOLD"],["HANG","TWIST"],["DRAPE","FOLD","HANG","TWIST"]]'
   && H.SHEETS.map((s) => H35.sceneFor(s).iterations).join() === "10,5,10,20" && J([ARMS.LT, ARMS.GT]) === '[["host","tiled"],["resident","tiled",{"devicePairs":true}]]');

// 2, 3: a hand reading exactly on every bar, and each way off it
const sheet = () => ({ arms: Object.fromEntries(["LT", "GT"].map((a) => [a, { steps: 300, contactSteps: 60, firstPair: 9, maxPairs: 5, crossingSteps: a === "LT" ? 7 : 0, firstCrossing: -1, finite: true, pins: true, retakes: 0 }])),
    times: { contact: { steps: 50, LT: 10, GT: 8 }, free: { steps: 10, LT: 5, GT: 5 }, all: { steps: 300, LT: 10, GT: 8 } } });
const good = () => ({ adapter: "nvidia / pascal", sheets: Object.fromEntries(H.SHEETS.map((s) => [s, sheet()])), paired: Object.fromEntries(H.SHEETS.map((s) => [s, { steps: 300, worst: 5e-6, worstStep: 3, overs: [], contactSteps: 1, countDiffers: 2, finite: true }])) });
const of = (f) => { const r = good(); f(r); return `${H.verdictOf(r)} | ${H.movesOf(r).join()}`; };
const said = (t, p, d, c, m) => `IN CONTACT: ${t ? "" : "NOT "}WORTH IT; HANG AND TWIST: ${p ? "" : "NOT "}WORTH IT; SAME STEP: ${d ? `DIFFERS (${d})` : "AGREES"}; ${c ? `NOT CLEAN (${c})` : "CLEAN"} | ${m}`;
const overs = (r, s, k, gap, lab) => { r.paired[s].worst = gap; r.paired[s].overs = Array.from({ length: k }, (_, step) => ({ step, gap, lab })); };
const table = [
    ["on every bar", () => {}, said(1, 1, "", "", "DRAPE,FOLD,HANG,TWIST")],
    ["FOLD in contact over 0.8", (r) => { r.sheets.FOLD.times.contact.GT = 8.01; }, said(0, 1, "", "", "HANG,TWIST")],
    ["DRAPE in contact over 0.8", (r) => { r.sheets.DRAPE.times.contact.GT = 8.01; }, said(0, 1, "", "", "HANG,TWIST")],
    ["FOLD slower where free", (r) => { r.sheets.FOLD.times.free.GT = 5.01; }, said(0, 1, "", "", "HANG,TWIST")],
    ["a touching sheet's whole-run median is not graded", (r) => { r.sheets.FOLD.times.all.GT = 99; }, said(1, 1, "", "", "DRAPE,FOLD,HANG,TWIST")],
    ["TWIST over 0.8", (r) => { r.sheets.TWIST.times.all.GT = 8.01; }, said(1, 0, "", "", "DRAPE,FOLD")],
    ["HANG over 0.8", (r) => { r.sheets.HANG.times.all.GT = 8.01; }, said(1, 0, "", "", "DRAPE,FOLD")],
    ["FOLD's step differs", (r) => { overs(r, "FOLD", 1, 5.1e-6, 5e-6); }, said(1, 1, "FOLD", "", "HANG,TWIST")],
    ["TWIST's step differs", (r) => { overs(r, "TWIST", 1, 5.1e-6, 5e-6); }, said(1, 1, "TWIST", "", "DRAPE,FOLD")],
    ["six steps over, each one the lab's own step also fails, gaps at the cap", (r) => { overs(r, "DRAPE", 6, 2.5e-4, 5.1e-6); }, said(1, 1, "", "", "DRAPE,FOLD,HANG,TWIST")],
    ["a seventh", (r) => { overs(r, "DRAPE", 7, 2.5e-4, 5.1e-6); }, said(1, 1, "DRAPE", "", "HANG,TWIST")],
    ["a gap over the cap", (r) => { overs(r, "DRAPE", 1, 2.6e-4, 1); }, said(1, 1, "DRAPE", "", "HANG,TWIST")],
    ["one of two unexplained", (r) => { overs(r, "DRAPE", 2, 1e-5, 1e-5); r.paired.DRAPE.overs[1].lab = 1e-9; }, said(1, 1, "DRAPE", "", "HANG,TWIST")],
    ["over the bar with no step listed", (r) => { r.paired.HANG.worst = 1e-5; }, said(1, 1, "HANG", "", "DRAPE,FOLD")],
    ["DRAPE crosses on GT", (r) => { r.sheets.DRAPE.arms.GT.crossingSteps = 1; }, said(1, 1, "", "DRAPE", "HANG,TWIST")],
    ["HANG crosses on GT", (r) => { r.sheets.HANG.arms.GT.crossingSteps = 1; }, said(1, 1, "", "HANG", "DRAPE,FOLD")],
];
const off = table.filter(([, f, want]) => of(f) !== want);
ok("2 the verdict's four parts and the sheets that move, on every bar and just off each", off.length === 0, off.map(([n, f]) => `${n}: ${of(f)}`).join(" / "));
const bad = [[1, (r) => { r.adapter = "google / swiftshader"; }], [2, (r) => { r.sheets.HANG.arms.LT.steps = 299; }], [2, (r) => { r.sheets.TWIST.arms.GT.finite = false; }], [2, (r) => { r.sheets.DRAPE.arms.GT.pins = false; }], [2, (r) => { r.sheets.TWIST.times.all.LT = NaN; }],
    [3, (r) => { r.sheets.FOLD.times.contact.steps = 49; }], [3, (r) => { r.sheets.DRAPE.times.contact.steps = 49; }], [3, (r) => { r.sheets.FOLD.times.free.steps = 9; }], [4, (r) => { r.paired.HANG.steps = 299; }], [4, (r) => { r.paired.FOLD.finite = false; }]];
const slipped = bad.filter(([id, f]) => !new RegExp(`^NOT WEIGHED \\(${id}; unweighed: IN CONTACT.*\\| $`).test(of(f)));
ok("3 each check fails alone, by number; the verdict is then NOT WEIGHED and nothing moves; a missing sheet is NOT WEIGHED too", slipped.length === 0 && of((r) => { delete r.sheets.FOLD; }) === "NOT WEIGHED (2, 3) | " && of((r) => { delete r.paired.TWIST; }) === "NOT WEIGHED (4) | ", slipped.map(([id, f]) => id + ": " + of(f)).join(" / "));

{ // 4: the split, by hand: contact only where BOTH carry a pair, free only where NEITHER does
    const t = H.split({ LT: [1, 2, 3, 4, 50], GT: [10, 20, 30, 40, 5] }, { LT: [0, 0, 7, 7, 7], GT: [0, 3, 0, 2, 2] });
    ok("4 split grades contact where both arms carry a pair, free where neither does, and counts the rest only in all", J(t) === '{"contact":{"steps":2,"LT":27,"GT":22.5},"free":{"steps":1,"LT":1,"GT":10},"all":{"steps":5,"LT":3,"GT":20}}' && J(H.split({ LT: [1], GT: [1] }, { LT: [0], GT: [0] }).contact) === '{"steps":0,"LT":null,"GT":null}', J(t)); }

// 5: the loops on stand-ins: a resident that moves the sheet as told, and a still network, against a clock that is only what the arms cost
const fake = (move, pairs, drift = 0) => { let clock = 0; const log = { bound: [], order: [], loads: 0, gone: 0 }, still = async (i) => { clock += 1; log.order.push("L"); return { update: new Float64Array(i.gradient.length).fill(drift), logScale: [-9, -9, -9] }; };
    const resident = { bind: (m, g, o) => { log.bound.push(o); const stats = { pairs: 0, submissions: 0, halts: 0, retakes: 0 }; return { stats, load: () => { log.loads++; }, destroy: () => { log.gone++; }, step: async (s, ctx) => { clock += 3; log.order.push("G"); stats.pairs = pairs(stats.submissions++); move(s, ctx, stats.submissions); } }; } };
    return { log, now: () => clock, parts: { networks: { tiled: still }, dat: { fractions: async (o) => new Float64Array(o.length / 3).fill(1) }, residents: { tiled: resident } } }; };
const pinned = (s, ctx) => { const t = ctx.pinTargets, sc = H35.sceneFor("FOLD").sc; sc.pins.forEach((v, r) => { for (let q = 0; q < 3; q++) s.positions[3 * v + q] = t[3 * r + q]; }); };
{   // GT carries pairs from its second step and, on its third, one vertex is pushed through the sheet and another off to infinity afterwards
    const F = H35.sceneFor("FOLD"), v = 220, z = fake((s, ctx, k) => { pinned(s, ctx); if (k === 4) s.positions[3 * v] = NaN; }, (k) => (k >= 1 ? 4 : 0));
    const t = await tried(() => H.runSheet("FOLD", z.parts, { steps: 4, now: z.now })), its = F.iterations, o = z.log.bound[0] || {}, first = z.log.order.filter((c, i, a) => i === 0 || a[i - 1] !== c).join("");
    ok("5 runSheet binds GT with pairs on the device, self-contact and the lab's gradient, alternates who goes first, books each arm's own time and pairs, and notices a lost vertex", t.arms && z.log.bound.length === 1 && o.devicePairs === true && !!o.selfContact && o.gradient === "exact" && first === "LGLGL" && t.times.all.LT === its && t.times.all.GT === 3
       && t.arms.GT.contactSteps === 3 && t.arms.GT.firstPair === 1 && t.arms.GT.maxPairs === 4 && t.arms.LT.contactSteps === 0 && t.arms.LT.firstPair === -1 && t.times.free.steps === 1 && t.times.contact.steps === 0 && t.arms.GT.finite === false && t.arms.LT.finite && t.arms.LT.pins && z.log.gone === 1, typeof t === "string" ? t : J([first, t.times]));
    // crossings: from its third step GT's sheet is folded flat through itself
    const folded = Float64Array.from(F.sc.rest, (c, i) => c); { const x = F.sc.rest, ax = [0, 1, 2].map((q) => { const w = Array.from({ length: F.model.n }, (_, i) => x[3 * i + q]); return Math.max(...w) - Math.min(...w); }), u = ax.indexOf(Math.max(...ax)), lo = Math.min(...Array.from({ length: F.model.n }, (_, i) => x[3 * i + u])), t3 = ax.indexOf(Math.min(...ax)), mid = ax[u] / 2; for (let i = 0; i < F.model.n; i++) { const a = x[3 * i + u] - lo; if (a > mid) { folded[3 * i + u] = lo + 2 * mid - a + 0.004; folded[3 * i + t3] += 0.01 * Math.sin(1.7 * i); } } }
    const y = fake((s, ctx, k) => { if (k >= 3) s.positions.set(folded); pinned(s, ctx); }, () => 0), c = await tried(() => H.runSheet("FOLD", y.parts, { steps: 4, now: y.now }));
    ok("5b a sheet passed through itself is counted, step by step, on the arm that did it", c.arms && c.arms.GT.crossingSteps === 2 && c.arms.GT.firstCrossing === 2 && c.arms.LT.crossingSteps === 0 && c.arms.LT.firstCrossing === -1, typeof c === "string" ? c : J([c.arms.GT.crossingSteps, c.arms.GT.firstCrossing]));
    const w = fake((s, ctx, k) => { pinned(s, ctx); s.positions[3 * v + 1] = (k === 2 ? 1 : 0) + s.positions[3 * v + 1]; }, (k) => (k === 2 ? 1 : 0)), p = await tried(() => H.runPaired("FOLD", w.parts, { steps: 3 }));
    ok("5c runPaired reloads GT from LT's state every step, and reports the worst difference, its step, the steps over the bar with how far LT's own step moves there, and a pair count that differs", p.steps === 3 && w.log.loads === 3 && w.log.gone === 1 && p.worstStep === 1 && p.worst > 0.9 && p.worst < 1.1 && p.overs && p.overs.length === 1 && p.overs[0].step === 1 && p.overs[0].gap === p.worst && p.overs[0].lab > 1e-10 && p.overs[0].lab < 1e-8 && !H.explained(p.overs[0]) && p.contactSteps === 0 && p.countDiffers === 1 && p.finite, typeof p === "string" ? p : J(p));
}
{   // 5e: with LT really moving, its nudged steps still start where the step began: taken from its end they would be a whole step off
    const z = fake((s, ctx) => pinned(s, ctx), () => 0, 1), p = await tried(() => H.runPaired("FOLD", z.parts, { steps: 3 }));
    ok("5e the nudged steps start from the state the step started from", p.overs && p.overs.length === 3 && p.overs.every((x) => x.gap > 1e-5 && x.lab > 0 && x.lab < 1e-8), typeof p === "string" ? p : J(p.overs)); }
{   // 5d: a lab step made touchy (its update flips with the last bits of what it is fed) is seen as such by a nanometre's nudge; pinned vertices are never nudged
    const S = H35.sceneFor("FOLD"), start = { positions: Float64Array.from(S.sc.rest), velocity: new Float64Array(3 * S.model.n), pairs: null, reference: null, previousVelocity: null, history: null }, seen = [];
    const L = (gain) => ({ step: async (s) => { seen.push(H35.maxDiff(s.positions, start.positions)); s.pinned = S.sc.pins.every((v) => [0, 1, 2].every((q) => s.positions[3 * v + q] === start.positions[3 * v + q])); if (!s.pinned) seen.push(1); for (let i = 0; i < s.positions.length; i++) s.positions[i] = start.positions[i] + gain * (s.positions[i] - start.positions[i]); } });
    const calm = await tried(() => H.labMoves(S, L(1), start, start.positions, 4)), touchy = await tried(() => H.labMoves(S, L(1e4), start, start.positions, 4));
    ok("5d labMoves takes LT's step again from 8 starts nudged by at most a nanometre, pins left alone, and returns the largest move", seen.length === 16 && new Set(seen).size === 8 && Math.max(...seen) <= 1.0001e-9 && Math.min(...seen) > 9e-10 && calm === Math.max(...seen) && touchy > 9e-6 && touchy < 1.01e-5 && H.explained({ gap: 1e-4, lab: touchy }) && !H.explained({ gap: 1e-4, lab: calm }) && !H.explained({ gap: NaN, lab: 1 }) && !H.explained({ gap: null, lab: 1 }), JSON.stringify([calm, touchy, seen.length])); }
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead179Cmd.mjs"), "utf8"), lines = H.report(good());
ok("6 the command has no exports, refuses a software adapter without --allow-software, and a smoke writes no file; the report ends on the moves and the verdict", !/^export /m.test(cmd) && /!adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /if \(SMOKE\) return;/.test(cmd) && /i >= 0 && SMOKE \? args\[i \+ 1\] : d/.test(cmd) && /network: "tiled"/.test(cmd) && !/Fused/.test(cmd)
   && lines.length === 1 + 4 + 4 + H.checks(good()).length + 2 && lines.at(-2) === "MOVES DRAPE, FOLD, HANG, TWIST" && lines.at(-1) === "VERDICT " + H.verdictOf(good()) && /in contact LT 10\.00, GT 8\.00 \(0\.80 x, 50 steps\)/.test(lines[1]) && /^NOT RUN: x$/.test(H.report({ notRun: "x" })[1]));

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  7 not run: " + skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h179gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), d = path.join(ENG, "physics/learned/nedo"); let errors = 0; dev.addEventListener("uncapturederror", (e) => { if (!errors++) console.log("  GPU: " + e.error.message.slice(0, 300)); });
    const o = { manifest: JSON.parse(fs.readFileSync(path.join(d, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(d, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, T = makeNedoGpuTiled(dev, o);
    const parts = { networks: { tiled: (i, p, g) => T.forward(i, p, g) }, dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), residents: { tiled: makeNedoResident(dev, { ...o, network: "tiled" }) } };
    const p = await tried(() => H.runPaired("FOLD", parts, { steps: 2 })), t = await tried(() => H.runSheet("FOLD", parts, { steps: 2 }));
    ok("7 on a real device both loops run FOLD's first two steps, the arms agree, and the device reports no error", p.steps === 2 && p.worst > 0 && p.worst <= H.PAIRED_TOL && t.arms && t.arms.GT.finite && t.arms.GT.pins && t.arms.GT.halts === 0 && t.times.all.LT > 0 && t.times.all.GT > 0 && errors === 0, typeof p === "string" ? p : `worst ${p.worst.toExponential(1)} m`);
}
const resF = path.join(ENG, "brain/rig-results/head-to-head179.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("8 the recorded result re-grades to its own checks, moves and verdict", !!r.sheets && J(H.checks(r)) === J(r.checks) && J(H.movesOf(r)) === J(r.moves) && H.verdictOf(r) === r.verdict, r.verdict); }
console.log(fails ? `[h179] ${fails} FAILED` : "[h179] all checks pass");
exitCleanly(fails ? 1 : 0);
