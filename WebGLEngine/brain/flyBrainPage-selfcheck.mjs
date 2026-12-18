// WebGLEngine/brain/flyBrainPage-selfcheck.mjs -- the gate for fly-brain.html, the live view of the whole-brain LIF model (brain/lifShiuWgsl.mjs).
//
// What it holds, in a real headless browser at the engine's own origin:
//   1. the page boots a random brain from its URL (?auto=random) on WebGPU and, once Run is pressed, steps it: model time advances, spikes land,
//      the raster gets painted, and no page error is thrown;
//   2. the page's own self-test (GPU kernel against the CPU reference, inside this browser) gives the same spikes, step for step;
//   3. the FlyWire route reads files the way a user hands them over (the file inputs, never a fetch from the network) -- the synthetic Brotli
//      fixture (tools/ship/fixtures/flywire, no FlyWire data) -- and shows exactly the neuron and connection counts Node reads from the same files;
//   4. Pause stops the clock and Reset puts the model back to t = 0.
// The real connectome is never touched here: the licence rule in brain/FLYSIM_REVIEW.md keeps it out of the tree, and the page only reads it from disk.
//
// Sabotages (run in a scratch worktree, each restored):
//   P1 run() replaced by an empty result in frame()             -> row 1 red by name
//   P2 the page's self-test compares the GPU with itself         -> 0 red at first: the gate trusted the page's own "same". Fixed: the gate steps
//      its own CPU reference in the browser and compares the page's GPU spikes with it. Re-sabotaged, P2 still reads 0 red, and that is now
//      right: it breaks only the page's own comparison, which the gate no longer relies on. P2b (the page's GPU run on another seed, so its
//      spikes really differ) -> row 2 red by name
//   P3 the reader takes only the first row group                 -> the reader's own row-count refusal fires; at first the gate died at its Node
//      read (exit 1, no row named). Fixed: row 0 catches it; re-sabotaged -> red by name (H142's gate also exits 1 on it, at its first read)
//   P4 the Reset button skips model.reset()                      -> row 4 red by name
//   P5 the random drive removed                                  -> row 1 red by name
//   P6 the page reads only the CSV's first 100 ids               -> row 3 red by name
//   Also: one clean run in five read row 1 and row 4 red -- the gate clicked Run before the page had enabled it. Fixed by waiting for the button;
//   three clean runs after the fix all passed.
//   Row 5, the CPU engine (2026-12-17): W2 makeLifCpu on stepCpu (every neuron) -> 5 red; W3 a new seed each run -> 5 red; W4 the page's
//   snap at 1e-2 -> 5 red; W5 ?engine=cpu ignored -> 5 red. W1 (setInputs no longer wakes sleeping neurons) -> 0 red here: this gate never
//   switches the drive mid-run. It is held by brain/lifShiuWgsl-selfcheck.mjs row 12, where W1 goes red by name.
// Rows 6-7 (H148: the Fastest setting and the running window sum): Z10 the window never taken off on leaving -> 7 red; Z11 no doubling cap
//   -> 6 red; Z12 a fixed setting ignored -> 7 red. Z9 (Fastest never adapts) -> 0 red here, since its starting 90 is a valid batch: it is
//   held by tools/ship/headToHead148-selfcheck.mjs row 2b, where it goes red by name.
// Rows 8-8b (the speed readout end to end, after H148): R1 the readout back on model time only -> 8b red; R2 the wall-clock anchor not reset
//   on Run -> 8b red; R4 the state reports no figure -> 8, 8b red. R3 (the text built from the model's speed, the state's figure end to end)
//   -> 0 red at first: at Fastest on this box both read "1.8x slower", so row 8 could not tell them apart. 8b now checks the text where the
//   two differ about 5x (18 steps a frame), and R3 re-sabotaged (the text built from 0.1 / msPer) reads red at 8 and 8b by name.
//   Rows 2 and 9, the refractory-rule selector (H167, 2026-12-18): W6 the GPU model ignores the rule -> 9. W7 the CPU model ignores it -> 5.
//   W8 the self-test's GPU ignores it -> 2. W9 `selected` removed from Brian2's option -> GREEN: it is the first option, so still selected
//   (an equivalent change); W9b flysim's option marked selected -> 2, 5, 9. W10 ?rule=port ignored -> 9. W11 the status omits the rule -> 9.
//   Row 2's self-test runs 600 steps: at 180 the two rules give the same 162 spikes on its net.
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import * as F from "./flywireData.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "../tools/ship/webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const FIX = path.join(ENG, "tools", "ship", "fixtures", "flywire");

console.log("0. NODE'S READING of the synthetic Brotli fixture (what the page must show)");
let node = { net: { n: 0, E: 0 } }, nodeErr = "";
try { node = await F.connectomeFrom({ csvText: fs.readFileSync(path.join(FIX, "completeness.csv"), "utf8"), parquetBytes: new Uint8Array(fs.readFileSync(path.join(FIX, "conn-brotli.parquet"))), compressors: F.nodeCompressors(zlib) }); } catch (e) { nodeErr = e.message; }
ok("the fixture reads in Node", node.net.n > 0 && node.net.E > 0, nodeErr || `${node.net.n} neurons, ${node.net.E} connections`);
const src = fs.readFileSync(path.join(ENG, "fly-brain.html"), "utf8");
ok("the page carries its index metas and imports no FlyWire data by URL", /name="demo:title"/.test(src) && /name="demo:category" content="science"/.test(src) && !/Connectivity_783\.parquet["']\s*\)/.test(src) && !/fetch\([^)]*(flywire|Connectivity)/i.test(src));

console.log("\n1-4. THE PAGE in its own browser");
const skip = webgpuSkipReason();
if (skip) { console.log("  SKIP  " + skip); console.log("  ----  *** NOT A PASS. ***"); fails++; }
else {
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 300000, script: `async () => {
        const f = document.createElement("iframe"); f.style.cssText = "width:1200px;height:800px;border:0"; f.src = "/fly-brain.html?auto=random&n=6000&e=240000"; document.body.appendChild(f);
        const waitFor = async (fn, ms) => { const t = performance.now(); while (performance.now() - t < ms) { try { if (fn()) return true; } catch (e) {} await new Promise((r) => setTimeout(r, 100)); } return false; };
        // ready = the model built and Run enabled (brain is set before the GPU model exists, so n > 0 alone raced the click: a flake seen once in five)
        await waitFor(() => f.contentWindow.__flyBrain && f.contentWindow.__flyBrain.state().n > 0 && !f.contentDocument.getElementById("run").disabled, 60000);
        const w = f.contentWindow, d = f.contentDocument, st = () => w.__flyBrain.state(), out = {};
        out.ready = st();
        d.getElementById("run").click();
        await waitFor(() => st().steps >= 6000, 180000); const ea = { steps: st().steps, t: performance.now() };
        await waitFor(() => st().steps >= 12000 && st().spikes > 0, 180000); const eb = { steps: st().steps, t: performance.now() };
        out.ran = st(); out.mine = ((eb.steps - ea.steps) * 0.1) / (eb.t - ea.t); out.speedText = d.getElementById("speedOut").textContent;
        {   // the same at 18 steps a frame, where the display's frames, not the model, set the pace
            const sp = d.getElementById("speed"); sp.value = "18"; sp.dispatchEvent(new w.Event("change"));
            d.getElementById("run").click(); await new Promise((r) => setTimeout(r, 300)); d.getElementById("run").click();
            const s0 = st().steps; await waitFor(() => st().steps >= s0 + 900, 60000); const fa = { steps: st().steps, t: performance.now() };
            await waitFor(() => st().steps >= fa.steps + 1800, 60000); const fb = { steps: st().steps, t: performance.now() };
            out.slow = { page: st().xRealTime, mine: ((fb.steps - fa.steps) * 0.1) / (fb.t - fa.t), model: 0.1 / st().msPerStep, text: d.getElementById("speedOut").textContent };
            sp.value = "auto"; sp.dispatchEvent(new w.Event("change"));
        } out.win = w.flyBrainWindowDrift();
        out.auto = [[90, 5], [90, 100], [3600, 1], [18, 1000], [90, 25]].map(([s, ms]) => w.flyBrainNextAuto(s, ms));
        const cv = d.getElementById("raster"), px = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
        let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i + 1] > 120 && px[i + 2] < 80) lit++;
        out.lit = lit;
        d.getElementById("run").click(); await new Promise((r) => setTimeout(r, 600));
        const a = st().steps; await new Promise((r) => setTimeout(r, 600)); out.paused = { a, b: st().steps };
        d.getElementById("reset").click(); await waitFor(() => st().steps === 0, 10000); out.reset = st();
        out.rule = { select: d.getElementById("rule").value, model: st().rule };
        const selfB = await w.flyBrainSelfTest(3000, 120000, 600), selfP = await w.flyBrainSelfTest(3000, 120000, 600, "port");   // 600 steps: at 180 the two rules happen to agree
        {   // the gate's own CPU reference, not the page's: the same net, drive and seed as the page's self-test, stepped here, under each rule
            const L = await import("/brain/lifShiuWgsl.mjs"), n = 3000, net = L.randomNet(n, 120000, { seed: 5 }), inp = L.inputsOf(n, { rate: Array.from({ length: n }, (_, i) => (i % 50 === 0 ? 150 : 0)) });
            const mine = (self, rules) => { const st = L.makeState(n, 36); L.stepCpu(net, inp, st, 600, { seed: 2, rules }); const g = self.gpuSpikes || [];
                return { same: self.same, rules: self.rules, gpu: g.length, cpu: st.spikes.length, mine: g.length === st.spikes.length && g.every((s, j) => s[0] === st.spikes[j][0] && s[1] === st.spikes[j][1]) }; };
            out.self = mine(selfB, "brian2"); out.selfPort = mine(selfP, "port");
        }
        // 3 -- the file route, handed files the way a user does
        const put = async (id, url, name) => { const b = await (await fetch(url)).arrayBuffer(), dt = new w.DataTransfer(); dt.items.add(new w.File([b], name)); const el = d.getElementById(id); el.files = dt.files; el.dispatchEvent(new w.Event("change", { bubbles: true })); };
        await put("csvFile", "/tools/ship/fixtures/flywire/completeness.csv", "Completeness_783.csv");
        await put("pqFile", "/tools/ship/fixtures/flywire/conn-brotli.parquet", "Connectivity_783.parquet");
        out.filesEnabled = !d.getElementById("useFiles").disabled;
        d.getElementById("useFiles").click();
        await waitFor(() => st().kind === "flywire" || /Stopped|error|refus/i.test(st().status), 60000);
        out.files = { ...st(), nN: d.getElementById("nN").textContent, nE: d.getElementById("nE").textContent, drive: [...d.getElementById("drive").options].map((o) => o.value) };
        // 5 -- the CPU engine (skipping neurons at rest), as a browser without WebGPU gets it
        f.remove();
        {   // ?rule=port picks flysim's rule, and the model is built on it
            const q = document.createElement("iframe"); q.style.cssText = "width:1200px;height:800px;border:0"; q.src = "/fly-brain.html?auto=random&n=3000&e=60000&engine=cpu&rule=port"; document.body.appendChild(q);
            await waitFor(() => q.contentWindow.__flyBrain && q.contentWindow.__flyBrain.state().n > 0 && !q.contentDocument.getElementById("run").disabled, 60000);
            out.portPage = { select: q.contentDocument.getElementById("rule").value, model: q.contentWindow.__flyBrain.state().rule, status: q.contentWindow.__flyBrain.state().status }; q.remove();
        }
        const c = document.createElement("iframe"); c.style.cssText = "width:1200px;height:800px;border:0"; c.src = "/fly-brain.html?auto=random&n=6000&e=240000&engine=cpu"; document.body.appendChild(c);
        await waitFor(() => c.contentWindow.__flyBrain && c.contentWindow.__flyBrain.state().n > 0 && !c.contentDocument.getElementById("run").disabled, 60000);
        const cw = c.contentWindow, cd = c.contentDocument, cs = () => cw.__flyBrain.state();
        const sp = cd.getElementById("speed"); sp.value = "900"; sp.dispatchEvent(new cw.Event("change"));
        cd.getElementById("run").click(); await waitFor(() => cs().steps >= 1800, 90000); cd.getElementById("run").click();
        await waitFor(() => !cs().running, 5000); await new Promise((r) => setTimeout(r, 300));
        out.cpu = { ...cs(), speed: cd.getElementById("speedOut").textContent };
        {   // the gate's own reference: the page's random brain, drive and seed, on the active-set step for the same number of steps
            const L = await import("/brain/lifShiuWgsl.mjs"), n = 6000, net = L.randomNet(n, 240000, { seed: 1 }), rate = new Float64Array(n);
            for (let i = 0; i < n; i += 100) rate[i] = 150;
            const st = L.makeState(n, 36); L.stepCpuActive(net, L.inputsOf(n, { rate }), st, out.cpu.steps, { seed: 1, rules: "brian2" });
            out.cpuRef = { spikes: st.spikes.length, active: st.activeSum / (out.cpu.steps * n) };
        }
        return out;
    }` });
    const errs = (r.pageErrors || []).filter((e) => !/favicon/.test(e));
    ok("the harness booted fly-brain.html with no page error", r.ok && r.result && errs.length === 0, r.ok ? errs.join(" | ").slice(0, 300) : String(r.reason || r.error || "").slice(0, 300));
    if (r.ok && r.result) {
        const p = r.result;
        ok("!! 1. a random brain from the URL (6,000 neurons) RUNS: model time advances, spikes land and the raster is painted", p.ready.n === 6000 && p.ready.kind === "random" && p.ran.steps >= 3600 && p.ran.spikes > 0 && p.lit > 0,
            `${p.ran.steps} steps, ${p.ran.spikes} spikes, ${p.lit} lit pixels`);
        ok("!! 2. the page's self-test, in this browser: the GPU kernel gives the CPU reference's spikes exactly, under Brian2's rule (the default) and under flysim's, and the two rules differ",
           p.self.rules === "brian2" && p.self.same && p.self.mine && p.self.cpu > 0 && p.self.gpu === p.self.cpu && p.selfPort.rules === "port" && p.selfPort.same && p.selfPort.mine && p.selfPort.gpu === p.selfPort.cpu && p.selfPort.cpu !== p.self.cpu,
           JSON.stringify({ brian2: p.self, port: p.selfPort }));
        ok("!! 9. Brian2's rule is the default (the selector and the built model), ?rule=port builds flysim's, and the status line names the rule",
           p.rule.select === "brian2" && p.rule.model === "brian2" && p.portPage.select === "port" && p.portPage.model === "port" && /flysim's refractory rule/.test(p.portPage.status), JSON.stringify({ rule: p.rule, port: p.portPage }));
        ok("!! 3. the FlyWire route reads files handed to its inputs and shows exactly Node's counts for them, with the sugar drive offered",
            p.filesEnabled && p.files.kind === "flywire" && p.files.n === node.net.n && p.files.E === node.net.E && p.files.nN === node.net.n.toLocaleString("en-US") && p.files.nE === node.net.E.toLocaleString("en-US") && p.files.drive[0] === "sugar",
            JSON.stringify(p.files).slice(0, 300));
        ok("!! 5. the CPU engine (skipping neurons at rest) runs the same brain: its spike total equals the gate's own active-set reference over the same steps, it steps only part of the brain, and the page says so",
            p.cpu.engine === "cpu" && p.cpu.steps >= 1800 && p.cpu.spikes > 0 && p.cpu.spikes === p.cpuRef.spikes && Math.abs(p.cpu.active - p.cpuRef.active) < 1e-12 && p.cpu.active < 1 && /% of neurons stepped/.test(p.cpu.speed),
            JSON.stringify({ steps: p.cpu.steps, spikes: p.cpu.spikes, ref: p.cpuRef.spikes, active: p.cpu.active && +p.cpu.active.toFixed(4), speed: p.cpu.speed }));
        ok("!! 6. Fastest is the default and adapts: it doubles at most when a run is short, falls to 18 when slow, stays inside 18..3600 in whole batches of 18, and the live run's own steps per frame obey that",
           p.ready.stepsPerFrame === 0 && JSON.stringify(p.auto) === "[180,18,3600,18,90]" && p.ran.stepsPerFrame >= 18 && p.ran.stepsPerFrame <= 3600 && p.ran.stepsPerFrame % 18 === 0, JSON.stringify({ auto: p.auto, spf: p.ran.stepsPerFrame, msPerStep: p.ran.msPerStep, fps: p.ran.fps }));
        ok("!! 7. the last second's counts kept as a running sum equal a fresh re-sum after the window has rolled over (the model passed 10,000 steps), and a fixed setting is honoured (900 on the CPU engine)",
           p.ran.steps >= 12000 && p.win.worst === 0 && p.win.runs > 1 && p.cpu.stepsPerFrame === 900, JSON.stringify({ steps: p.ran.steps, win: p.win, cpuSpf: p.cpu.stepsPerFrame }));
        ok("!! 8. the speed readout is end to end: its x real time is within 25% of the gate's own wall-clock measure of model time (frames and drawing included) and the text says that number",
           p.ran.xRealTime > 0 && Math.abs(p.ran.xRealTime / p.mine - 1) <= 0.25 && p.speedText.startsWith((p.ran.xRealTime >= 1 ? p.ran.xRealTime.toFixed(1) : (1 / p.ran.xRealTime).toFixed(1)) + "x") && /\(model [0-9.]+ ms\/step/.test(p.speedText),
           JSON.stringify({ page: p.ran.xRealTime, gate: p.mine, text: p.speedText }));
        ok("!! 8b at 18 steps a frame, where frames set the pace, the readout still matches the gate's wall clock within 25% and is well under the model's own speed",
           Math.abs(p.slow.page / p.slow.mine - 1) <= 0.25 && p.slow.model > 2 * p.slow.mine && p.slow.text.startsWith((1 / p.slow.page).toFixed(1) + "x slower than real time"), JSON.stringify(p.slow));
        ok("!! 4. Pause stops the clock and Reset returns the model to t = 0", p.paused.a === p.paused.b && p.reset.steps === 0 && p.reset.spikes === 0, JSON.stringify({ paused: p.paused, reset: p.reset.steps }));
    }
}
console.log(fails ? `\n[flyBrainPage] ${fails} FAILED` : "\n[flyBrainPage] all checks pass");
process.exit(fails ? 1 : 0);
