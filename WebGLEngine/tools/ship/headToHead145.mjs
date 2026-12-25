// WebGLEngine/tools/ship/headToHead145.mjs -- Round H145 (brain/HEAD_TO_HEAD.md): the live page runs the real fly brain as H142 did.
// drivePage loads fly-brain.html in a browser, hands it the two files through its file inputs and runs its own model through the
// page's test hook (flyBrainRunExact); checks, verdict and report. The command is headToHead145Cmd.mjs; the gate runs drivePage on the
// synthetic fixture.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { adapterIsHardware } from "./headToHead103.mjs";
import { RIG_H142 } from "./headToHead144.mjs";
import * as F from "../../brain/flywireData.mjs";
import { HEADLESS_SHELL } from "./playwrightResolve.mjs";   // the browser this box has, not the one build this Playwright would download (v4952: Greener has another)

export const STEPS = 10000, GPU_SEEDS = Object.freeze([0, 1, 2, 3, 4]), CPU_SEEDS = Object.freeze([0, 1]);
const LIVE_STEPS = 10000;
export const ROWS_V783 = 15091983;
export { adapterIsHardware, RIG_H142 };

const MIME = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".parquet": "application/octet-stream", ".csv": "text/csv" };
export function serve(root) {
    const srv = http.createServer((req, res) => {
        const f = path.join(root, decodeURIComponent(req.url.split("?")[0]));
        if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
    });
    return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}

/** Drive the page. drive/watch: ids (default: the page's own sugar drive; MN9 left, right). Returns what the page did. */
export async function drivePage({ chromium, launchArgs, engRoot, csvPath, pqPath, steps = STEPS, gpuSeeds = GPU_SEEDS, cpuSeeds = CPU_SEEDS, drive = null,
                                   watch = [F.MN9.left, F.MN9.right], liveSteps = LIVE_STEPS, loadTimeoutMs = 600000 }) {
    const srv = await serve(engRoot), b = await chromium.launch({ ...(HEADLESS_SHELL && { executablePath: HEADLESS_SHELL }), args: [...launchArgs] }), errors = [];
    try {
        const p = await b.newPage();
        p.on("pageerror", (e) => errors.push(String(e).split("\n")[0]));
        p.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`HTTP ${r.status()} ${r.url()}`); });
        await p.goto(`http://127.0.0.1:${srv.address().port}/fly-brain.html?rule=port`, { waitUntil: "load" });   // H168: the rule this round was run on
        await p.setInputFiles("#csvFile", csvPath); await p.setInputFiles("#pqFile", pqPath);
        const st = () => p.evaluate(() => window.__flyBrain.state());
        const t0 = Date.now(); await p.click("#useFiles");
        await p.waitForFunction(() => { const s = window.__flyBrain.state(); return (s.kind === "flywire" && !document.getElementById("run").disabled) || /failed|error|refus|Stopped|no WebGPU|lost/i.test(s.status); }, null, { timeout: loadTimeoutMs, polling: 250 });
        const out = { loadSeconds: (Date.now() - t0) / 1000, loaded: await st(), gpu: [], cpu: [], errors };
        if (out.loaded.kind !== "flywire") return out;
        const run = (seed) => p.evaluate((a) => window.flyBrainRunExact(a), { steps, seed, drive, watch });
        for (const s of gpuSeeds) out.gpu.push({ seed: s, ...(await run(s)) });
        // live: the page as a user runs it, its own drive, until the model clock passes liveSteps
        await p.click("#run");
        await p.waitForFunction((n) => window.__flyBrain.state().steps >= n, liveSteps, { timeout: 600000, polling: 250 });
        await p.click("#run");
        out.live = await p.evaluate(() => ({ ...window.__flyBrain.state(), watched: [...document.querySelectorAll("#watched .row")].map((r) => r.textContent), speed: document.getElementById("speedOut").textContent }));
        // the CPU engine, picked in the page's own menu
        await p.selectOption("#engine", "cpu");
        try { await p.waitForFunction(() => window.__flyBrain.state().engine === "cpu" && !document.getElementById("run").disabled, null, { timeout: 120000, polling: 250 }); }
        catch (e) { errors.push("the page did not switch to its CPU engine: " + String(e.message).split("\n")[0]); return { ...out, final: await st() }; }
        for (const s of cpuSeeds) out.cpu.push({ seed: s, ...(await run(s)) });
        out.final = await st();
        return out;
    } finally { await b.close(); srv.close(); }
}

/** expect(seed) -> [left, right] the spike counts the page must give. */
export function checks(r, { expectNeurons = F.V783_NEURONS, expectRows = ROWS_V783, expectSugar = 20, expectMn9 = 2, needPinned = true, needHardware = true } = {}) {
    const l = r.loaded || {};
    return [
        { name: "1 the page's WebGPU adapter is hardware", ok: !needHardware || adapterIsHardware(l.adapter), detail: String(l.adapter) },
        { name: "2 the page reports the pinned files, 138,639 neurons, 15,091,983 connections, 20 sugar GRNs and both MN9", ok: l.kind === "flywire" && (!needPinned || l.pinned === true) && l.n === expectNeurons && l.E === expectRows && l.sugar === expectSugar && l.mn9 === expectMn9,
          detail: JSON.stringify({ kind: l.kind, pinned: l.pinned, n: l.n, E: l.E, sugar: l.sugar, mn9: l.mn9 }) },
        { name: "3 no page error", ok: (r.errors || []).length === 0, detail: (r.errors || []).slice(0, 3).join(" | ") },
    ];
}

export function verdictOf(r, cks, expect = (s) => RIG_H142[s], { gpuSeeds = GPU_SEEDS, cpuSeeds = CPU_SEEDS } = {}) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const same = (rows, seeds, engine) => rows.length === seeds.length && rows.every((x, k) => x.seed === seeds[k] && x.engine === engine && JSON.stringify(x.counts) === JSON.stringify(expect(x.seed)));
    const g = same(r.gpu, gpuSeeds, "gpu"), c = same(r.cpu, cpuSeeds, "cpu");
    return { weighed: true, gpuSame: g, cpuSame: c, verdict: g && c ? "THE PAGE IS THE MODEL" : "DIFFERS" };
}

export function report(r) {
    if (r.notRun) return ["[h145] NOT RUN: " + r.notRun];
    const out = [`[h145] page loaded the files in ${r.loadSeconds != null ? r.loadSeconds.toFixed(1) : "?"} s; adapter ${r.loaded && r.loaded.adapter}`];
    for (const x of r.gpu || []) out.push(`  gpu seed ${x.seed}: MN9 ${JSON.stringify(x.counts)} (${x.seen} spikes, ${(x.ms / 1000).toFixed(2)} s)`);
    for (const x of r.cpu || []) out.push(`  cpu seed ${x.seed}: MN9 ${JSON.stringify(x.counts)} (${x.seen} spikes, ${(x.ms / 1000).toFixed(2)} s)`);
    if (r.live) out.push(`  live: ${r.live.steps} steps; ${r.live.watched.join("; ")}; ${r.live.speed}`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) out.push("[h145] " + r.verdict.verdict);
    return out;
}
