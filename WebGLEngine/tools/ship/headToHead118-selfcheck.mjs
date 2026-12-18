// WebGLEngine/tools/ship/headToHead118-selfcheck.mjs -- Round H118 held (tools/ship/headToHead118.mjs): is H113's GPU-CPU fold
// difference float32 rounding, amplified? (~6s: two real steps per arm kind, the rest on fabricated numbers.)
// Sabotage log (2026-12-10, each in a scratch copy, restored after):
//   S1 f32Network forgets to round the log scale           -> section 2 "every output is rounded" red by name
//   S2 nudged() moves pinned vertices too                   -> section 1 "pinned vertices untouched" red by name
//   S3 verdictOf's band is 1/5..50 instead of 1/5..5         -> section 3 "six times the GPU's" red by name
//   S4 check 2 compares inScope only                         -> section 4 "all crossings differ" red by name
//   S5 the NUDGE arm skips the nudge                         -> section 2 "the NUDGE arm starts moved" red by name
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead118.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as LS from "../../physics/learned/nedoLabScene.mjs";

let fails = 0; const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (cond || detail === undefined ? "" : "  -- " + detail)); if (!cond) fails++; };
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(ENG, "physics/learned/nedo");
const W = loadWeights(JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))));
const h113 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head113.json"), "utf8"));

console.log("1. the nudge");
{
    const c = LS.makeCloth({ scene: "FOLD", iterations: 5, weights: W }), x = c.x, a = H.nudged(x, c.pinned, 1), b = H.nudged(x, c.pinned, 1), d = H.nudged(x, c.pinned, 2);
    let most = 0, free = 0, pinnedMoved = false;
    for (let v = 0; v < c.pinned.length; v++) for (let q = 0; q < 3; q++) { const m = Math.abs(a[3 * v + q] - x[3 * v + q]); if (c.pinned[v]) { if (m !== 0) pinnedMoved = true; } else { most = Math.max(most, m); if (m > 0) free++; } }
    ok("seeded: the same seed gives the same start, another seed another", a.every((u, i) => u === b[i]) && a.some((u, i) => u !== d[i]));
    ok("every free coordinate moves, by at most 1e-7 m, and the largest is close to it", most <= H.NUDGE && most > 0.9 * H.NUDGE && free === 3 * c.pinned.filter((p) => !p).length);
    ok("pinned vertices untouched", !pinnedMoved);
}

console.log("\n2. the arms, two real steps");
{
    const base = await H.runArm("BASE", 5, W, { steps: 2 }), same = await H.runArm("F32", 5, W, { steps: 2, round: (u) => u });
    ok("F32 with the identity in place of rounding is BASE bit for bit (only the rounding differs)", base.traj.every((u, i) => u === same.traj[i]) && same.changed === false);
    const f = await H.runArm("F32", 5, W, { steps: 2 });
    ok("F32 with rounding differs from BASE, a little", H.largest(base.traj, f.traj) > 0 && H.largest(base.traj, f.traj) < 1e-5 && f.changed === true);
    const net = H.f32Network(W); const c = LS.makeCloth({ scene: "FOLD", iterations: 5, weights: W });
    let seen = null; const probe = H.f32Network(W, Math.fround, (r, o) => { seen = { r, o }; });
    c.setNetwork(probe); await c.step();
    ok("every output is rounded: the update and the log scale equal Math.fround of the port's", !!seen && Array.from(seen.o.update).every((u, i) => u === Math.fround(seen.r.update[i])) && Array.from(seen.o.logScale).every((u, i) => u === Math.fround(seen.r.logScale[i])) && typeof net === "function");
    const nu = await H.runArm("NUDGE-1", 5, W, { steps: 1 });
    ok("the NUDGE arm starts moved, within the bound, and BASE does not", nu.start > 0 && nu.start <= H.NUDGE && base.start === 0);
    ok("the rows carry H113's metric and the cloth's own pin check", ["inScope", "all", "finite", "pins", "clothPins"].every((k) => k in base.rows[0]));
    ok("BASE's first two rows equal H113's CPU-5 rows", base.rows.every((r, n) => r.inScope === h113.pairs[0].cpu[n].inScope && r.all === h113.pairs[0].cpu[n].all));
    ok("an unknown arm is refused", await H.runArm("GPU", 5, W, { steps: 1 }).then(() => false, () => true));
}

console.log("\n3. the verdict, on fabricated results");
const fake = (f5, f20, nudges5 = [0, 0, 0], nudges20 = [0, 0, 0], tweak = null) => {
    const steps = 300, row = { inScope: 0, all: 0, finite: true, pins: true, clothPins: true };
    const arm = (big, start = 0, changed = null) => ({ rows: Array.from({ length: steps }, (_, n) => ({ ...row, inScope: h113.pairs[0].cpu[n].inScope, all: h113.pairs[0].cpu[n].all })), distance: Array.from({ length: steps }, (_, n) => (n === 150 ? big : big / 10)), start, changed, ms: 1 });
    const res = { steps, ks: {} };
    for (const [k, f, nu] of [[5, f5, nudges5], [20, f20, nudges20]]) {
        res.ks[k] = { arms: { BASE: arm(0), F32: arm(f, 0, true), "NUDGE-1": arm(nu[0], 5e-8), "NUDGE-2": arm(nu[1], 5e-8), "NUDGE-3": arm(nu[2], 5e-8) } };
        for (const id of H.ARMS) res.ks[k].arms[id].rows = res.ks[k].arms[id].rows.map((r, n) => ({ ...r, inScope: h113.pairs[k === 5 ? 0 : 1].cpu[n].inScope, all: h113.pairs[k === 5 ? 0 : 1].cpu[n].all }));
    }
    if (tweak) tweak(res);
    return res;
};
{
    let v = H.verdictOf(fake(0.03, 0.002, [0.02, 0.03, 0.001], [0.001, 0, 0]), h113);
    ok("both within x5 -> ROUNDING ACCOUNTS FOR IT, and the nudge line counts past 1 cm", v.weighed && v.line === "ROUNDING ACCOUNTS FOR IT; A 1E-7 M NUDGE GROWS PAST 1 CM IN 2 OF 3 SEEDS AT 5 ITERATIONS AND 0 OF 3 AT 20", v.line);
    v = H.verdictOf(fake(0.001, 0.001), h113);
    ok("F32-5 under a fifth of the GPU's -> NOT ACCOUNTED FOR AT 5", v.line.startsWith("NOT ACCOUNTED FOR AT 5;") && !v.line.includes("AT 20;"), v.line);
    v = H.verdictOf(fake(0.04342 * 6, 0.00112), h113);
    ok("six times the GPU's at 5 (over the band, not under) -> the ratios printed", /^AT 5: F32 2\.61e-1 M IS 6\.00 OF THE GPU'S; AT 20: F32 1\.12e-3 M IS 1\.00 OF THE GPU'S;/.test(v.line), v.line);
    ok("the band's edges: exactly 1/5 and exactly 5 match", H.verdictOf(fake(0.04342 / 5, 0.00112 * 5), h113).line.startsWith("ROUNDING ACCOUNTS FOR IT"));
}

console.log("\n4. the checks");
{
    const nw = (t) => H.verdictOf(fake(0.03, 0.002, [0, 0, 0], [0, 0, 0], t), h113);
    ok("a non-finite row -> NOT WEIGHED on check 1", nw((r) => { r.ks[20].arms["NUDGE-2"].rows[200].finite = false; }).line === "NOT WEIGHED: 1 check(s) failed -- 1");
    ok("the cloth's own pin check failing -> check 1", nw((r) => { r.ks[5].arms.F32.rows[9].clothPins = false; }).line === "NOT WEIGHED: 1 check(s) failed -- 1");
    ok("a short arm -> check 1", nw((r) => { r.ks[5].arms.BASE.rows.pop(); }).line.includes("-- 1"));
    ok("BASE's crossings in scope differ from H113's at one step -> check 2", nw((r) => { r.ks[5].arms.BASE.rows[40].inScope += 1; }).line === "NOT WEIGHED: 1 check(s) failed -- 2");
    ok("all crossings differ (in scope the same) -> check 2", nw((r) => { r.ks[20].arms.BASE.rows[7].all += 1; }).line === "NOT WEIGHED: 1 check(s) failed -- 2");
    ok("a nudge of 0, or over 1e-7, or F32 unchanged -> check 3", nw((r) => { r.ks[5].arms["NUDGE-3"].start = 0; }).line.endsWith("-- 3") && nw((r) => { r.ks[20].arms["NUDGE-1"].start = 1.01e-7; }).line.endsWith("-- 3") && nw((r) => { r.ks[5].arms.F32.changed = false; }).line.endsWith("-- 3"));
    const h2 = JSON.parse(JSON.stringify(h113)); h2.pairs[1].distance.pop();
    ok("H113's series short -> check 4", H.verdictOf(fake(0.03, 0.002), h2).line.endsWith("-- 2, 4") || H.verdictOf(fake(0.03, 0.002), h2).line.endsWith("-- 4"));
    ok("the registered GPU largest values are H113's own, to 1 percent", Math.abs(Math.max(...h113.pairs[0].distance) - H.GPU_LARGEST[5]) / H.GPU_LARGEST[5] < 0.01 && Math.abs(Math.max(...h113.pairs[1].distance) - H.GPU_LARGEST[20]) / H.GPU_LARGEST[20] < 0.01);
    ok("the constants are the registered ones", H.NUDGE === 1e-7 && H.SEED0 === 20261211 && H.BAND === 5 && H.CM === 0.01 && H.STEPS === 300 && H.ITERS.join() === "5,20" && H.ARMS.join() === "BASE,F32,NUDGE-1,NUDGE-2,NUDGE-3");
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
process.exit(fails ? 1 : 0);
