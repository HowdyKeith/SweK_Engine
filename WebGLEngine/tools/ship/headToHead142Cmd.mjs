// WebGLEngine/tools/ship/headToHead142Cmd.mjs -- runs Round H142 (brain/HEAD_TO_HEAD.md) on this machine's GPU.
//   node tools/ship/headToHead142Cmd.mjs read [--trials N]   (the rig runner's phase; writes brain/rig-results/head-to-head142.json)
// First it puts the FlyWire files in $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloading what is missing (~104 MB);
// the data never enters the tree. With no GPU, no download, or a file that does not match its pin, it writes NOT RUN and why.
// --trials other than 30 is a smoke and writes head-to-head142-smoke.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead142.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--trials"), trials = at >= 0 ? Number(args[at + 1]) : H.TRIALS, SMOKE = trials !== H.TRIALS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head142-smoke.json" : "head-to-head142.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h142] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    if (!(trials >= 1)) throw new Error("h142: --trials needs a positive number");
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H142", notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    let got, graph;
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H142", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); exitCleanly(0); return; }
    console.log(`[h142] data in ${got.dir}: ${graph.ids.length} neurons, ${graph.rows} connections`);
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h142Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize, maxBufferSize: adapter.limits.maxBufferSize } });
    const card = await startCard(), t0 = Date.now(), reading = await H.readOn(dev, graph, { trials, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    // the loader refuses a file off its pin and a weight that is not whole, so reaching here means both held
    const full = { round: "H142", adapter: name, smoke: SMOKE, card: await card.end(), data: { dir: got.dir, files: Object.fromEntries(Object.entries(got.files).map(([k, f]) => [k, { sha256: f.sha256, downloaded: f.downloaded }])) }, ...reading };
    const cks = H.checks(full, { hashesOk: true, wholeCounts: true });
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
    console.log(full.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead142Cmd.mjs read [--trials N]"); process.exitCode = 2; }
