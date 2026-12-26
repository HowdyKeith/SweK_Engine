// WebGLEngine/tools/ship/headToHead98Cmd.mjs -- Round H98: the run.
//
//   node tools/ship/headToHead98Cmd.mjs run [--steps N] [--no-browser]   (writes tools/ship/head-to-head98.json)
//   node tools/ship/headToHead98Cmd.mjs --from-json [file]               (the report from a saved run)
//
// Opens a GPU through node-webgpu (tools/ship/headlessGpu.mjs), loads H97's weights and fixtures, runs the
// comparisons in headToHead98.mjs, runs the lab scene headless for 300 steps in each scene with each solver, and loads
// physics-lab.html in headless Chromium (WebGPU enabled where the browser can) for check 5.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead98.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "tools/ship/head-to-head98.json");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

async function browserRun() {
    const { resolvePlaywright, browserSkipReason } = await import("./playwrightResolve.mjs");
    const { chromium, from } = resolvePlaywright(createRequire(import.meta.url));
    const why = browserSkipReason(chromium, from);
    if (why) return { skipped: why, errors: [], status: "" };
    const MIME = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".css": "text/css" };
    const srv = http.createServer((req, res) => {
        const f = path.join(ENG, decodeURIComponent(req.url.split("?")[0]));
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const port = srv.address().port, b = await chromium.launch({ args: ["--enable-unsafe-webgpu"] });
    try {
        const p = await b.newPage(), errors = [];
        p.on("response", (r) => { if (r.status() >= 400) errors.push({ kind: "http", url: r.url(), status: r.status() }); });
        p.on("pageerror", (e) => errors.push({ kind: "pageerror", message: String(e).split("\n")[0] }));
        await p.goto(`http://127.0.0.1:${port}/physics-lab.html`, { waitUntil: "load" });
        await p.waitForTimeout(1500);
        await p.selectOption("#sceneSel", "cloth");
        const t0 = Date.now(); let status = "";
        while (Date.now() - t0 < 120000) {
            status = await p.textContent("#status");
            const frame = +((status.match(/frame (\d+)/) || [])[1] || 0);
            if (frame >= H.BROWSER_FRAMES && /NeDO on/.test(status)) break;
            await p.waitForTimeout(500);
        }
        return { errors, status, path: /WebGPU/.test(status) ? "webgpu" : /the CPU/.test(status) ? "cpu" : "?" };
    } finally { await b.close(); srv.close(); }
}

async function run() {
    const steps = +val("--steps", H.LAB_STEPS);
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("NOT RUN: " + skip); exitCleanly(3); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h98Instance = inst;   // a node-webgpu instance that is collected takes its device with it
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice();
    const info = adapter.info || {};
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const fixtures = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const gpu = makeNedoGpu(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const network = (i, p, g) => gpu.forward(i, p, g);
    const r = { steps, adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed" };
    r.forward = await H.forwardCompare(fixtures, W, network);
    r.solver = await H.solverCompare(fixtures, W, network);
    const card = await startCard();
    r.timing = await H.timing(W, network);
    r.card = await card.end();
    r.lab = H.labRuns(W, steps);
    r.page = H.pageWiring(fs.readFileSync(path.join(ENG, "physics-lab.html"), "utf8"), fs.readFileSync(path.join(ENG, "physics/labBench.mjs"), "utf8"));
    r.browser = flag("--no-browser") ? null : await browserRun();
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of H.report(r, { steps })) console.log(l);
    console.log(r.card.line);
    exitCleanly(0);
}

if (args[0] === "run") await run();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r, { steps: r.steps })) console.log(l); }
else { console.log("usage: node tools/ship/headToHead98Cmd.mjs run [--steps N] [--no-browser] | --from-json [file]"); process.exitCode = 2; }
