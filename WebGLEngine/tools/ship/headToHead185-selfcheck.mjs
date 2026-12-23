// WebGLEngine/tools/ship/headToHead185-selfcheck.mjs -- the gate for Round H185 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead185.mjs).
// Rows 1 to 6 open no device: the registration's numbers, the loop on a stand-in card that slows after a gap, the digest, and every bar with a
// reading on each side. Row 7 takes a few real steps headless and says so when there is no device.
// SABOTAGED 2026-12-23 in scratch worktrees beside an unbroken control (row 7 left out there), 34 ways, 34 red by name: the bars and the run's
// length (1, 5f-5j); the filled gap forgotten or spun (3); the gap counted in the step, a refused stamp read as zero (3c); binds leaked (3d);
// the older arm bound or stamped as the new (3e); a clockless card stamped, finiteness or pins untracked (3g); the clock asked everywhere or
// every step (3f); the page's pace or the lab's path dropped (3b, 3h); medians over the whole run (4); the order not rotated (1c); the older
// files' imports, a blank clock line (2, 2c); every check loosened (5b-5e); every part's sign, pair or condition changed (5g-5k); a verdict
// after a failed check, a software card quoted (6).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as H from "./headToHead185.mjs";
import * as H35 from "./headToHead135.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), J = JSON.stringify;
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };

// ---- 1: the registration
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = MD.slice(MD.indexOf("## Round H185, REGISTERED")).split("\n## ")[0], has = (...l) => l.every((t) => sec.includes(t));
ok("1 the registration's numbers are the library's", has("episodes of 300 steps", "runs for 30 s after 10 s of settling", "last 15 s", "1.3 x BUSY's in two cells", "at most 1.15 x", "at most 0.8 x", "within 15% of BUSY's", "at least 1.2 x", "by at most 10%", "at least 20 clock readings", "ends step 100", "twice a second")
   && H.EPISODE === 300 && H.RUN_S === 30 && H.SETTLE_S === 10 && H.TAIL_S === 15 && H.SLOW === 1.3 && H.RESTORED === 1.15 && H.DROP === 0.8 && H.EXPLAINED === 0.15 && H.PACE === 1.2 && H.SAME_TREE === 0.15 && H.READ_FREE === 0.1 && H.MIN_READS === 20 && H.SAME_AT === 100 && H.READ_EVERY_MS === 500 && H.TWO === 2 && Math.abs(H.FRAME_MS * 60 - 1000) < 1e-9);
ok("1b the cells, the mixes and the parts are the registration's", J(H.CELLS.map((c) => [c.key, c.sheet, c.iterations])) === J([["HANG 5", "HANG", 5], ["HANG 20", "HANG", 20], ["TWIST 20", "TWIST", 20]]) && H.MIX_IDS.length === 10 && H.MIX_IDS.every((m) => sec.includes(`**${m}**`)) && H.PARTS.length === 7 && H.PARTS.every((p) => sec.includes(`**${p}:**`))
   && J(H.NEW_IDS) === J(H.MIX_IDS.slice(0, 8)) && J(H.READ_IDS) === J(H.MIX_IDS.slice(0, 6)) && H.MIXES.GAP10.gap === 10 && H.MIXES.GAP30.gap === 30 && H.MIXES.FILL30.gap === 30 && H.MIXES.GAP30Q.gap === 30 && H.MIXES.OLDLAB.how === "lab");
ok("1c every cell takes every mix once, starting somewhere else", [0, 1, 2].every((i) => new Set(H.orderOf(i)).size === 10) && new Set([0, 1, 2].map((i) => H.orderOf(i)[0])).size === 3);

// ---- 2: the older tree and the clock's line
const im = "import";   // spelled apart: the made-up sources below are text, and tools/ship/deadImportScan.mjs reads an import statement wherever it stands
const srcs = H.oldSources((f) => `${im} { a } from "./nedoNet.mjs"; ${im} { b } from "./nedoResidentPairs.mjs"; ${im} { c } from "../xpbd/q.mjs"; // ${f}`, (p) => "URL:" + p);
ok("2 the older files' imports point at this tree, and at each other", J(Object.keys(srcs)) === J(["nedoResidentPairs.mjs", "nedoResident.mjs"]) && Object.keys(srcs).length === H.OLD_FILES.length && srcs["nedoResident.mjs"] === `${im} { a } from "URL:./nedoNet.mjs"; ${im} { b } from "./nedoResidentPairs.mjs"; ${im} { c } from "URL:../xpbd/q.mjs"; // nedoResident.mjs`);
ok("2b the older commit is the one named", sec.includes(H.OLD_COMMIT.slice(0, 9)) && H.OLD_COMMIT.length === 40);
ok("2c a clock line is read, and anything else is refused", J(H.parseRead("1607, 5005, P2, 61, 98\n")) === J({ sm: 1607, mem: 5005, pstate: "P2", temp: 61, util: 98 }) && H.parseRead("") === null && H.parseRead("[N/A], 1, P0, 1, 1") === null && H.parseRead("1, 2, 3") === null && H.READ_ARGS[0].includes("clocks.sm,clocks.mem,pstate,temperature.gpu,utilization.gpu") && H.READ_ARGS[1].includes("nounits"));

const PINS = H35.sceneFor("HANG").sc.pins;
// ---- 3: the loop, on a stand-in card whose pass takes 3 ms, or 9 ms when it has idled for more than 8 ms
function bench(o = {}) {
    let T = 0, last = 0; const log = { binds: [], destroyed: 0, loads: 0, reads: 0, slept: [] };
    const bind = (old) => (model, graph, opts) => {
        const ns = []; log.binds.push({ old, ...opts });
        return { load() { log.loads++; }, destroy() { log.destroyed++; }, readStamps: async () => ns,
                 async step(s, ctx) { const pass = T - last > 8 ? 9 : 3; T += pass + 1; last = T; ns.push(ns.length === 1 ? 0 : pass * 1e6); const x = Float64Array.from(s.positions); x[0] += 1e-6; PINS.forEach((v, r) => { for (let q = 0; q < 3; q++) x[3 * v + q] = ctx.pinTargets[3 * r + q]; }); if (o.bad && ns.length === 5) x[7] = NaN; if (o.slip && ns.length === 5) x[3 * PINS[0]] += 1e-3; s.positions = x; return s; } };
    };
    const n3 = (i) => ({ update: new Float64Array(i.gradient.length), logScale: Array.from(i.logScale), rawGradient: i.gradient });
    return { log, parts: { stampable: o.stampable ?? true, networks: { tiled: async (i) => { T += 2; return n3(i); } }, residents: { new: { bind: bind(false) }, old: { bind: bind(true) } } },
             io: { now: () => (T += 0.001), sleep: async (ms) => { log.slept.push(ms); T += ms; }, read: async () => { log.reads++; return o.blind ? null : { sm: 1600, mem: 5000, pstate: "P2", temp: 60, util: 90 }; } } };
}
const C5 = H.CELLS[0], play = async (id, seconds = 3, o = {}) => { const b = bench(o); return { b, r: await H.runMix(C5, id, b.parts, b.io, { seconds, sameAt: 10 }) }; };
const med = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1], passes = (r) => r.samples.filter((x) => x.gpu !== null).map((x) => x.gpu);
const P = {}; for (const m of ["BUSY", "GAP10", "GAP30", "FILL30", "FRAME", "OLDBUSY", "BUSYQ"]) P[m] = await play(m);
ok("3 the stand-in's gaps slow its pass and filling them does not", med(passes(P.BUSY.r)) === 3 && med(passes(P.GAP10.r)) === 9 && med(passes(P.GAP30.r)) === 9 && med(passes(P.FILL30.r)) === 3 && med(passes(P.FRAME.r)) === 9, J(Object.fromEntries(["BUSY", "GAP30", "FILL30", "FRAME"].map((m) => [m, med(passes(P[m].r))]))));
ok("3b the gaps are as long as asked, and the page's pace is 60 steps a second", med(P.BUSY.r.gaps) < 0.1 && Math.abs(med(P.GAP10.r.gaps) - 10) < 0.1 && Math.abs(med(P.GAP30.r.gaps) - 30) < 0.1 && med(P.FILL30.r.gaps) >= 30 && Math.abs(P.FRAME.r.samples.length - 180) <= 2 && P.FRAME.b.log.slept.length > 170);
ok("3c the step's own time leaves the gap out, and a refused stamp is no number", Math.abs(med(P.GAP30.r.samples.map((x) => x.ms)) - 10) < 0.1 && P.BUSY.r.samples[1].gpu === null && P.BUSY.r.samples[1].ms > 3);
ok("3d a run lasts its seconds in episodes of 300 from rest, each bind released", P.BUSY.r.seconds >= 3 && P.BUSY.r.seconds < 3.1 && P.BUSY.r.episodes === Math.ceil(P.BUSY.r.samples.length / 300) && P.BUSY.r.episodes === P.BUSY.b.log.binds.length && P.BUSY.b.log.destroyed === P.BUSY.b.log.binds.length && P.FILL30.b.log.destroyed === P.FILL30.b.log.binds.length && P.BUSY.r.same.length === 1323, `${P.BUSY.r.samples.length} steps, ${P.BUSY.r.episodes} episodes`);
ok("3e the arm under test is H184's, stamped; the older arm is the older module, unstamped", P.BUSY.b.log.binds.every((o) => !o.old && o.devicePairs && o.selfContact && o.stampSteps === 300) && P.OLDBUSY.b.log.binds.every((o) => o.old && o.devicePairs && o.selfContact && !("stampSteps" in o)) && P.OLDBUSY.r.samples.every((x) => x.gpu === null) && P.FILL30.b.log.binds[0].dispatch === "direct" && !P.FILL30.b.log.binds[0].selfContact && P.FILL30.b.log.loads > 0);
ok("3f the clock is asked twice a second, and only where the mix says", P.BUSY.r.reads.length === 6 && P.BUSY.r.reads[1].at - P.BUSY.r.reads[0].at >= 0.5 && P.BUSY.r.reads[0].sm === 1600 && P.BUSYQ.b.log.reads === 0 && P.OLDBUSY.b.log.reads === 0 && (await play("BUSY", 1, { blind: true })).r.reads.length === 0);
const nan = (await play("BUSY", 1, { bad: true })).r, slip = (await play("BUSY", 1, { slip: true })).r, dark = (await play("BUSY", 1, { stampable: false }));
ok("3g a broken step, a slipped pin and a card with no clock are all noticed", !nan.finite && !slip.pins && P.BUSY.r.finite && P.BUSY.r.pins && dark.r.samples.every((x) => x.gpu === null) && !("stampSteps" in dark.b.log.binds[0]));
const lab = await play("LAB", 0.3), oldLab = await play("OLDLAB", 0.3);
ok("3h the lab's path steps before every one of ours, and both trees can take it", med(lab.r.gaps) >= 10 && lab.r.samples.length > 3 && lab.r.finite && med(oldLab.r.gaps) >= 10 && oldLab.b.log.binds.every((o) => o.old), `gap ${med(lab.r.gaps).toFixed(1)} ms`);

// ---- 4: the digest reads the last fifteen seconds
const raw = { mix: "BUSY", seconds: 30, episodes: 1, finite: true, pins: true, same: null, gaps: [0, 0, 0], samples: Array.from({ length: 300 }, (_, i) => ({ at: i / 10, ms: i < 150 ? 100 : 7, gpu: i % 3 ? (i < 150 ? 50 : 5) : null })), reads: Array.from({ length: 60 }, (_, i) => ({ at: i / 2, sm: i < 30 ? 1900 : 1000, mem: 5000, pstate: i < 30 ? "P2" : "P5", temp: 60, util: 50 })) }, dg = H.digest(raw);
ok("4 medians are over the last fifteen seconds, the bins over all thirty", dg.wall === 7 && dg.gpu === 5 && dg.sm === 1000 && dg.reads === 60 && J(dg.pstates) === J(["P2", "P5"]) && dg.bins.length === 6 && dg.bins[0].gpu === 50 && dg.bins[5].gpu === 5 && dg.bins[0].sm === 1900 && dg.bins[2].steps === 50);

// ---- 5: the checks and the parts, each bar from both sides
const same = Float64Array.from([1, 2, 3]), D = (gpu, sm, wall = gpu + 1) => ({ seconds: 30, finite: true, pins: true, wall, gpu, sm, reads: 60, same, gap: 0, steps: 9, pstates: ["P2"], bins: [] });
const reading = (edit = () => {}) => {
    const cells = Object.fromEntries(H.CELLS.map((c) => [c.key, { BUSY: D(4, 1800), GAP10: D(5, 1600), GAP30: D(8, 900), FILL30: D(4.2, 1800), FRAME: D(6, 1200), LAB: D(8, 900), BUSYQ: D(4.1, null), GAP30Q: D(8.2, null), OLDBUSY: D(null, null, 5.1), OLDLAB: D(null, null, 9.2) }]));
    const r = { adapter: "nvidia / pascal", clock: true, old: true, cells }; edit(r, (f) => H.CELLS.forEach((c, i) => f(cells[c.key], i))); return r;
};
const all = (r) => H.partsOf(r), part = (p, edit) => all(reading(edit))[p], pass = (id, edit) => H.checks(reading(edit)).find((c) => c.id === id).pass;
ok("5 the whole story reads YES on every part, and as a verdict", Object.values(all(reading())).every((v) => v === true) && H.verdictOf(reading()) === H.PARTS.join("; ") && H.checks(reading()).every((c) => c.pass));
ok("5b check 1: a software adapter fails", !pass(1, (r) => { r.adapter = "google / swiftshader"; }) && pass(1));
ok("5c check 2: a short, missing, broken or slipped mix fails, the older ones only when they were read", [["seconds", 29.9], ["finite", false], ["pins", false], ["wall", null]].every(([k, v]) => !pass(2, (r) => { r.cells["HANG 20"].GAP10[k] = v; })) && !pass(2, (r) => { delete r.cells["TWIST 20"]; }) && !pass(2, (r) => { delete r.cells["HANG 5"].OLDLAB; }) && pass(2, (r) => { r.old = false; delete r.cells["HANG 5"].OLDLAB; }));
ok("5d check 3: one mix ending elsewhere fails; the older tree is not held to it", !pass(3, (r) => { r.cells["HANG 5"].LAB.same = Float64Array.from([1, 2, 3 + 1e-12]); }) && !pass(3, (r) => { r.cells["HANG 5"].FRAME.same = null; }) && pass(3, (r) => { r.cells["HANG 5"].OLDLAB.same = null; }));
ok("5e check 4: a clock reading that costs 11%, or too few of them, fails; no clock skips it", !pass(4, (r) => { r.cells["HANG 5"].BUSYQ.gpu = 4 / 1.11; }) && !pass(4, (r) => { r.cells["HANG 5"].GAP30Q.gpu = 8 / 0.89; }) && pass(4, (r) => { r.cells["HANG 5"].BUSYQ.gpu = 4 / 1.09; }) && !pass(4, (r) => { r.cells["HANG 5"].FRAME.reads = 19; }) && pass(4, (r) => { r.clock = false; r.cells["HANG 5"].FRAME.reads = 0; }));
const at = (n, m, f, v) => (r, each) => each((c, i) => { if (i < n) c[m][f] = v; });
ok("5f GAPS SLOW IT: two cells of three, at 1.3", part("GAPS SLOW IT", at(1, "GAP30", "gpu", 4)) === true && part("GAPS SLOW IT", at(2, "GAP30", "gpu", 4)) === false && part("GAPS SLOW IT", at(3, "GAP30", "gpu", 5.25)) === true && part("GAPS SLOW IT", at(3, "GAP30", "gpu", 5.15)) === false);
ok("5g FILLING RESTORES IT: every slow cell, at 1.15, and not asked without one", part("FILLING RESTORES IT", at(1, "FILL30", "gpu", 4.65)) === false && part("FILLING RESTORES IT", at(3, "FILL30", "gpu", 4.55)) === true && part("FILLING RESTORES IT", at(3, "GAP30", "gpu", 4)) === "NOT ASKED" && part("FILLING RESTORES IT", (r) => { r.cells["HANG 5"].GAP30.gpu = 4; r.cells["HANG 5"].FILL30.gpu = 9; }) === true);
ok("5h THE CLOCK DROPS: two cells, at 0.8, and not run without a clock", part("THE CLOCK DROPS", at(3, "GAP30", "sm", 1430)) === true && part("THE CLOCK DROPS", at(2, "GAP30", "sm", 1450)) === false && part("THE CLOCK DROPS", at(1, "GAP30", "sm", 1450)) === true && part("THE CLOCK DROPS", (r) => { r.clock = false; }) === "NOT RUN");
ok("5i THE CLOCK EXPLAINS IT: pass x clock within 15% either way in every slow cell", part("THE CLOCK EXPLAINS IT", at(1, "GAP30", "sm", 1050)) === false && part("THE CLOCK EXPLAINS IT", at(1, "GAP30", "sm", 1020)) === true && part("THE CLOCK EXPLAINS IT", at(1, "GAP30", "sm", 750)) === false && part("THE CLOCK EXPLAINS IT", at(3, "GAP30", "gpu", 4)) === "NOT ASKED" && part("THE CLOCK EXPLAINS IT", (r) => { r.clock = false; }) === "NOT RUN");
ok("5j the page's pace at 1.2 and the lab's path at 1.3, two cells each", part("THE PAGE'S PACE IS SLOWED", at(2, "FRAME", "gpu", 4.75)) === false && part("THE PAGE'S PACE IS SLOWED", at(3, "FRAME", "gpu", 4.85)) === true && part("LAB SLOWS IT", at(2, "LAB", "gpu", 5.15)) === false && part("LAB SLOWS IT", at(3, "LAB", "gpu", 5.25)) === true && part("LAB SLOWS IT", at(1, "LAB", "gpu", 4)) === true);
const OT = "THE OLD TREE IS THE SAME SPEED";
ok("5k THE OLD TREE: both pairs, every cell, either way, and not run when it could not be read", part(OT, at(1, "OLDBUSY", "wall", 5.1 * 1.16)) === false && part(OT, at(1, "OLDLAB", "wall", 9 * 0.84)) === false && part(OT, at(3, "OLDLAB", "wall", 9 * 1.14)) === true && part(OT, (r) => { r.old = false; }) === "NOT RUN");

// ---- 6: what is printed
const failed = reading((r) => { r.adapter = "google / swiftshader"; }), text = H.report(reading()).join("\n");
ok("6 a failed check gives no verdict, a missing answer is said, and a software card prints nothing it could be quoted on", H.verdictOf(reading((r) => { r.cells["HANG 5"].BUSY.finite = false; })) === "NOT WEIGHED" && H.verdictOf(reading((r) => { r.clock = false; r.cells["HANG 5"].GAP30.gpu = r.cells["HANG 20"].GAP30.gpu = 4; })).startsWith("NOT GAPS SLOW IT; FILLING RESTORES IT; THE CLOCK DROPS: NOT RUN") && J(H.report(failed)) === J(["adapter google / swiftshader: software, measuring nothing (H103's rule)"]) && H.report({ ...failed, smoke: true }).at(-1) === "VERDICT: none (a rehearsal)" && J(H.report({ notRun: "x" })) === J(["NOT RUN: x"]) && text.includes("HANG 20 GAP30: pass 8.00 ms, wall 9.00 ms") && text.includes("SM 900 MHz") && text.includes("VERDICT: GAPS SLOW IT;"));

// ---- 7: real steps, both trees
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  row 7 NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h185gate = inst;
    const ad = await inst.requestAdapter(), stampable = ad.features.has("timestamp-query"), dev = await ad.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {}), dir = path.join(ENG, "physics/learned/nedo");
    const o = { manifest: JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, T = makeNedoGpuTiled(dev, o);
    let old = null, why = ""; const tmp = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "h185-gate-"));
    try { for (const [f, s] of Object.entries(H.oldSources((f) => execFileSync("git", ["show", `${H.OLD_COMMIT}:WebGLEngine/physics/learned/${f}`], { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }), (p) => pathToFileURL(path.resolve(ENG, "physics/learned", p)).href))) fs.writeFileSync(path.join(tmp, f), s); old = (await import(pathToFileURL(path.join(tmp, "nedoResident.mjs")).href)).makeNedoResident; } catch (e) { why = String(e.message).split("\n")[0]; }
    fs.rmSync(tmp, { recursive: true, force: true });
    const parts = { stampable, networks: { tiled: (i, p, g) => T.forward(i, p, g) }, residents: { new: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), old: old && old(dev, { ...o, network: "tiled", edgeForm: "gram" }) } };
    // the clock here counts time stamps, not seconds, so each mix takes the same few steps however slow this device is
    const few = (steps) => { let n = 0; return { now: () => (n += 1), sleep: async () => {}, read: async () => null, stop: steps }; }, run = (m) => H.runMix(C5, m, parts, few(), { seconds: 0.03, sameAt: 2 });
    const a = await run("BUSYQ"), b = await run("LAB"), c = old ? await run("OLDBUSY") : null;
    ok("7 real steps: the lab's path beside it, or the older tree, ends our second step in the same place", a.samples.length >= 2 && a.finite && a.pins && a.same && b.same && H35.maxDiff(a.same, b.same) === 0 && (!c || H35.maxDiff(a.same, c.same) === 0) && (!stampable || a.samples.some((x) => x.gpu > 0)), `${a.samples.length} steps; ${c ? "older tree 0 m apart" : "older tree not read: " + why}`);
}
console.log(fails ? `FAILED: ${fails}` : "all checks pass"); exitCleanly(fails ? 1 : 0);
