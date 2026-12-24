// WebGLEngine/tools/ship/headToHead148-selfcheck.mjs -- the gate for Round H148 (the live view runs as fast as the card allows).
// The real connectome never enters the tree, so drivePage -- the routine the rig runs -- is driven here on the synthetic fixture
// (tools/ship/fixtures/flywire) in this box's browser: its exact runs are held against stepCpu in Node, its live timings must come back
// at every setting with a zero window drift, and the checks and verdict are held on made-up readings at their bars.
// Sabotages (scratch worktree, each restored): Z1 the 2x bar at 1.5x -> 1, 3b; Z2 the fps bar strict -> 3, 3b; Z3 the base read from 900 -> 3,
// 3b; Z4 check 2 ignores the engine -> 3c; Z5 check 3 ignores the drift -> 3c; Z6 the setting never picked -> 2b; Z7 the exact runs ignore
// the drive -> 2; Z8 the command launched without HARDWARE_ARGS -> 1; and on the page: Z10 the window never taken off -> page 7; Z11 no
// doubling cap -> page 6; Z12 a fixed setting ignored -> page 7 and 2b. One went 0 red at first: Z9 (Fastest never adapts, staying at its
// starting 90) passed both gates, since 90 is a valid whole batch; 2b now requires Fastest to climb past 90 on the fixture (it reaches
// 720 here), and Z9 re-sabotaged reads red at 2b by name.
// v4952: the browser opened without the path the tree found -> 1b (row 1b came with the fix, after Greener died here at the launch).
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead148.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";
import { LAUNCH_ARGS } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const FIX = path.join(ENG, "tools/ship/fixtures/flywire"), csv = path.join(FIX, "completeness.csv"), pq = path.join(FIX, "conn-brotli.parquet");

// 1. the registration, the command, the rig order
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H148, REGISTERED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead148Cmd.mjs"), "utf8"), order = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8"));
const job = order.jobs.find((j) => j.round === "148");
ok("1 seeds 0-4, 10,000 steps, settings 90 / 900 / Fastest timed from 2,000 to 32,000 steps; bars 2x, real time, 20 fps; the command launches with HARDWARE_ARGS, exports nothing; rig-h148 needs a GPU",
   H.SEEDS.join() === "0,1,2,3,4" && H.STEPS === 10000 && H.SETTINGS.join() === "90,900,auto" && H.WARM === 2000 && H.END === 32000 && H.FASTER_X === 2 && H.REAL_TIME === 10000 && H.MIN_FPS === 20
   && /seeds 0-4/.test(sec) && /2,000 steps to the moment it passes 32,000/.test(sec) && /no fewer than 20 frames/.test(sec)
   && /drivePage\(\{ chromium, launchArgs: HARDWARE_ARGS,/.test(cmd) && !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && !!job && job.target && job.target.gpu === "required", job ? JSON.stringify(job.target) : "no rig-h148 in rigOrder.json");

// 2. drivePage on the fixture
const g = await F.connectomeFrom({ csvText: fs.readFileSync(csv, "utf8"), parquetBytes: new Uint8Array(fs.readFileSync(pq)), compressors: F.nodeCompressors(zlib) });
const drive = g.ids.slice(0, 20), rate = new Float64Array(g.net.n); for (const id of drive) rate[g.index.get(id)] = 150;
const inp = L.inputsOf(g.net.n, { rate }), steps = 3000, ref = (seed) => { const st = L.makeState(g.net.n, 36); L.stepCpu(g.net, inp, st, steps, { seed }); return st.counts; };
const c0 = ref(0), busiest = [...c0.keys()].filter((i) => i >= 20).sort((a, b) => c0[b] - c0[a]).slice(0, 2), watch = busiest.map((i) => g.ids[i]);
const expect = (s) => { const c = ref(s); return busiest.map((i) => c[i]); };
const { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } = await import("./playwrightResolve.mjs");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason(chromium, from);
// v4952: on the rig the two gates of this kind died here, looking for a build of the browser it did not have; every other browser gate uses the one the tree finds
if (!why) {
    const asked = []; await H.drivePage({ chromium: { launch: async (o) => { asked.push(o); return { newPage: async () => { throw new Error("no page"); }, close: async () => {} }; } }, launchArgs: ["--x"], engRoot: ENG }).catch(() => {});
    ok("!! 1b drivePage opens the browser this box has been found to have, not the one build Playwright would download", !!HEADLESS_SHELL && asked.length === 1 && asked[0].executablePath === HEADLESS_SHELL && asked[0].args.join() === "--x", JSON.stringify(asked));
}
const opts = { expectNeurons: 200, expectRows: 3000, needPinned: false, needHardware: false, expect, seeds: [0, 2], end: 2700 };
let r = null;
if (why) { console.log("  SKIP  " + why); console.log("  ----  *** NOT A PASS. ***"); fails++; }
else {
    r = await H.drivePage({ chromium, launchArgs: LAUNCH_ARGS, engRoot: ENG, csvPath: csv, pqPath: pq, steps, drive, watch, seeds: [0, 2], warm: 900, end: 2700 });
    const cks = H.checks(r, opts);
    ok("!! 2 drivePage loads the fixture, its exact runs give Node's stepCpu counts exactly (seeds 0, 2), and every setting comes back past its end with a zero window drift and no page error",
       cks.every((c) => c.ok) && expect(0).some((x) => x > 0), cks.filter((c) => !c.ok).map((c) => c.name + " " + (c.detail || "")).join("; ") || JSON.stringify(r.exact.map((x) => x.counts)));
    const at = (s) => r.live.find((x) => x.setting === s);
    ok("2b the settings were the ones asked for: 90 and 900 ran at those steps per frame, Fastest in whole batches of 18 and adapted past 90 on this small brain; every rate and frame rate is a positive number",
       at("90").stepsPerFrame === 90 && at("900").stepsPerFrame === 900 && at("auto").stepsPerFrame % 18 === 0 && at("auto").stepsPerFrame > 90 && r.live.every((x) => x.stepsPerSecond > 0 && x.fps > 0),
       JSON.stringify(r.live.map((x) => [x.setting, x.stepsPerFrame, Math.round(x.stepsPerSecond), +x.fps.toFixed(1)])));
    ok("2c this box's adapter is software, so check 1 refuses it when hardware is required", !H.checks(r, { ...opts, needHardware: true })[0].ok && /swiftshader/i.test(r.loaded.adapter), r.loaded.adapter);
}

// 3. checks and verdicts on made-up readings
const live = (setting, sps, fps, extra = {}) => ({ setting, steps: 32000, stepsPerSecond: sps, fps, stepsPerFrame: 90, drift: { worst: 0, runs: 5 }, ...extra });
const mk = (b, f, fps, extra = {}) => ({ loaded: { adapter: "nvidia / pascal", kind: "flywire", pinned: true, n: F.V783_NEURONS, E: 15091983 }, exact: H.SEEDS.map((s) => ({ seed: s, engine: "gpu", counts: [...H.RIG_H142[s]] })),
                                         live: [live("90", b, 60), live("900", b * 3, 15), live("auto", f, fps)], errors: [], ...extra });
const vd = (r) => H.verdictOf(r, H.checks(r)).verdict;
ok("3 at the bars exactly (Fastest 2x the 90 setting, 10,000 steps a second, 20 fps) every check passes and the round reads FASTER", H.checks(mk(5000, 10000, 20)).every((c) => c.ok) && vd(mk(5000, 10000, 20)) === "FASTER");
ok("3b just past each bar names that one and only that one",
   vd(mk(5001, 10001, 20)) === "NOT FASTER: under 2x the 90 setting" && vd(mk(4000, 9999, 20)) === "NOT FASTER: under real time" && vd(mk(4000, 20000, 19.9)) === "NOT FASTER: under 20 frames a second"
   && vd(mk(9000, 9000, 5)) === "NOT FASTER: under 2x the 90 setting, under real time, under 20 frames a second");
const off = mk(5000, 20000, 30); off.exact[3].counts[1] += 1;
const offL = mk(5000, 20000, 30); offL.exact[0].counts[0] -= 1;
const cpu = mk(5000, 20000, 30); cpu.exact[1].engine = "cpu";
const drift = mk(5000, 20000, 30); drift.live[1].drift = { worst: 1, runs: 5 };
const short = mk(5000, 20000, 30); short.live[2].steps = 31999;
const missing = mk(5000, 20000, 30); missing.live.pop();
const soft = mk(5000, 20000, 30); soft.loaded.adapter = "google / swiftshader";
const unp = mk(5000, 20000, 30); unp.loaded.pinned = false;
const err = mk(5000, 20000, 30, { errors: ["Error: boom"] });
ok("3c one spike off H142 on either MN9 or an exact run on the CPU fails check 2; a drift, a short run or a missing setting fails check 3; software or unpinned fails check 1; a page error fails check 4; each NOT WEIGHED",
   !H.checks(off)[1].ok && !H.checks(offL)[1].ok && !H.checks(cpu)[1].ok && !H.checks(drift)[2].ok && !H.checks(short)[2].ok && !H.checks(missing)[2].ok && !H.checks(soft)[0].ok && !H.checks(unp)[0].ok && !H.checks(err)[3].ok
   && [off, cpu, drift, short, missing, soft, unp, err].every((x) => vd(x) === "NOT WEIGHED"));
console.log(fails ? `headToHead148-selfcheck: ${fails} FAILED` : "headToHead148-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
