// WebGLEngine/tools/ship/headToHead133-selfcheck.mjs -- gate for Round H133 (brain/HEAD_TO_HEAD.md): the lab's cloth timed
// on the resident step. Rows 1-6 need no GPU; row 7 runs one warm-up-free, one-step reading on a headless GPU.
// Sabotages (2026-12-16, each in a scratch copy, restored):
//   S1 FASTER as R < 0.8 P (strict)           -> row 2
//   S2 the resident step handed to every arm   -> row 7 (P and Q ran resident)
//   S3 Q keeps self-contact on                 -> row 3
//   S4 timeArm never checks the path           -> row 4
//   S5 check 4 always true                     -> row 2
//   S6 warm-up steps not awaited               -> 0 red at first: row 4's fake ended every step at once, so overlapping steps
//      were invisible. Row 4 now steps a fake whose steps take a turn of the event loop and counts overlaps -> row 4.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead133.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead133-selfcheck -- the lab's cloth on the resident step, timed\n");

ok("1 the registration's cells, steps, bound and threshold", JSON.stringify(H.CELLS) === '[["HANG",5],["HANG",10],["TWIST",5],["TWIST",20]]' && H.WARMUP === 5 && H.TIMED === 60 &&
   H.AGREE_STEPS === 3 && H.AGREE_TOL === 1e-6 && H.FASTER === 0.8 && JSON.stringify(H.ARMS) === '{"R":"resident","P":"webgpu","Q":"webgpu"}');

const arm = (median, extra = {}) => ({ median, onPath: true, finite: true, pins: true, ...extra });
const cell = (r, p, q = p, extra = {}) => ({ arms: { R: arm(r), P: arm(p), Q: arm(q) }, agree: 0, ...extra });
const four = (r, p) => ({ cells: [cell(r, p), cell(r, p), cell(r, p), cell(r, p)] });
{
    const hw = "nvidia / pascal / D3D12";
    const edge = H.verdictOf(four(8, 10)) === "FASTER", over = H.verdictOf({ cells: [cell(8, 10), cell(8, 10), cell(8, 10), cell(8.01, 10)] }) === "NOT FASTER";
    const good = H.checks(four(1, 2), hw).weighed;
    const bad = [["software", H.checks(four(1, 2), "Google / swiftshader").c1], ["off path", H.checks({ cells: [cell(1, 2), { ...cell(1, 2), arms: { ...cell(1, 2).arms, Q: arm(2, { onPath: false }) } }] }, hw).c2],
                 ["non-finite", H.checks({ cells: [{ ...cell(1, 2), arms: { ...cell(1, 2).arms, P: arm(2, { finite: false }) } }] }, hw).c3],
                 ["pin off", H.checks({ cells: [{ ...cell(1, 2), arms: { ...cell(1, 2).arms, R: arm(1, { pins: false }) } }] }, hw).c3],
                 ["apart", H.checks({ cells: [cell(1, 2, 2, { agree: 1.01e-6 })] }, hw).c4]].filter(([, v]) => v !== false);
    ok("2 FASTER needs R <= 0.8 P in every cell (exactly 0.8 passes, 0.801 in one cell does not); each check fails on its own flag", edge && over && good && bad.length === 0 &&
       H.median([3, 1, 2]) === 2 && H.median([4, 1, 2, 3]) === 2.5, `edge ${edge}, over ${over}, good ${good}${bad.length ? ", wrongly passed: " + bad.map((b) => b[0]).join(", ") : ""}`);
}
{
    const fake = { bind() { throw new Error("bound"); } }, env = { weights: null, network: null, resident: fake };
    const r = H.clothFor("R", "HANG", 5, env), p = H.clothFor("P", "TWIST", 20, env), q = H.clothFor("Q", "HANG", 10, env);
    let threw = false; try { H.clothFor("X", "HANG", 5, env); } catch { threw = true; }
    r.setResident(null); const rDropped = r.bound === null;
    ok("3 the arms: R and P keep self-contact on, Q turns it off; only R is handed the resident step; an unknown arm is refused",
       r.selfContact && p.selfContact && !q.selfContact && p.scene === "TWIST" && p.iterations === 20 && q.iterations === 10 && threw && rDropped);
}
{
    let t = 0; const now = () => t;
    const c = { path: "resident", finite: true, pinsOk: true, n: 0, step() { this.n++; t += this.n; return Promise.resolve(); } };
    const a = await H.timeArm(c, "resident", 2, 3, now);
    const d = { path: "resident", finite: true, pinsOk: true, n: 0, step() { this.n++; if (this.n === 4) this.path = "webgpu"; return null; } };
    const b = await H.timeArm(d, "resident", 1, 4, () => 0);
    // a step that takes time: a step started before the last one ended is an overlap (S6: warm-up steps left unawaited)
    const e = { path: "resident", finite: true, pinsOk: true, n: 0, busy: false, overlaps: 0,
                step() { this.n++; if (this.busy) this.overlaps++; this.busy = true; return new Promise((r) => setImmediate(() => { this.busy = false; r(); })); } };
    await H.timeArm(e, "resident", 3, 2, () => 0);
    ok("4 timeArm: warm-up steps are not timed, every step (warm-up too) ends before the next starts, each timed step is the time to its awaited end, and one step off the path marks the arm",
       c.n === 5 && JSON.stringify(a.ms) === "[3,4,5]" && a.onPath && !b.onPath && d.n === 5 && e.n === 5 && e.overlaps === 0,
       `steps ${c.n}, ms ${JSON.stringify(a.ms)}, off-path seen ${!b.onPath}, overlaps ${e.overlaps}`);
}
{
    const nr = H.report({ adapter: "Google / swiftshader" }), w = H.report({ adapter: "nvidia", ...four(1, 2), cells: four(1, 2).cells.map((c, i) => ({ ...c, scene: H.CELLS[i][0], iterations: H.CELLS[i][1] })), checks: { c1: true, c2: true, c3: true, c4: false, weighed: false }, verdict: "FASTER" });
    ok("5 the report says NOT RUN without a reading and NOT WEIGHED (with the unweighed verdict) when a check fails", /NOT RUN/.test(nr.join("\n")) && /NOT WEIGHED \(FASTER unweighed\)/.test(w.at(-1)) && w.length === 7);
}
{
    const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead133Cmd.mjs"), "utf8"), plan = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8"));
    const job = plan.jobs.find((j) => j.round === "133");
    ok("6 the command offers the read phase, writes verdict and checks, and the rig order holds a GPU-required H133", /args\[0\] === "read"/.test(cmd) && /verdict: H\.verdictOf\(reading\)/.test(cmd) && /checks: H\.checks\(reading, name\)/.test(cmd) &&
       !!job && job.target && job.target.gpu === "required", job ? "rig-h133 " + JSON.stringify(job.target) : "no rig-h133");
}
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 7 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h133Instance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const r = await H.readOn(dev, G, ENG, { warm: 0, timed: 1 }), c = H.checks(r, "nvidia / pascal / D3D12");
    ok("7 a one-step reading on this box's GPU: every arm on its path, finite, pins held, and R within 1e-6 m of Q after 3 steps in all four cells", r.cells.length === 4 && c.c2 && c.c3 && c.c4,
       r.cells.map((x) => `${x.scene} ${x.iterations}: ${x.agree.toExponential(2)} m`).join(", "));
}
console.log("headToHead133-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
