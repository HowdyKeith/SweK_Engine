// WebGLEngine/tools/ship/headToHead166Cmd.mjs -- runs Round H166 (brain/HEAD_TO_HEAD.md) on this machine's CPU (Part A also on its WebGPU device).
//   node --max-old-space-size=6000 tools/ship/headToHead166Cmd.mjs read --part A|151|154|155|157|163   (writes brain/rig-results/head-to-head166-<part>.json)
//   node tools/ship/headToHead166Cmd.mjs grade                                                           (writes brain/rig-results/head-to-head166.json)
// The parts are independent and may run at once. The connectome and H153's annotations come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire),
// hash-pinned, downloaded if missing; they never enter the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead166.mjs";
import { ANNOT_PIN } from "./headToHead153.mjs";
import { parseAnnotations } from "./headToHead158.mjs";
import { h162Reference } from "./headToHead163.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), RES = path.join(ENG, "brain/rig-results");
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; }, partFile = (k) => path.join(RES, `head-to-head166-${k}.json`);
const h162 = () => JSON.parse(fs.readFileSync(path.join(RES, "head-to-head162.json"), "utf8"));

if (args[0] === "read" && H.PARTS.includes(opt("--part"))) {
    const part = opt("--part"), repoRoot = path.resolve(ENG, ".."), log = (l) => console.log(l), t0 = Date.now();
    const con = await ensureData({ repoRoot, log }), graph = await loadLocal(con);
    const ann = part === "157" || part === "163" ? parseAnnotations(fs.readFileSync((await ensureData({ repoRoot, pins: ANNOT_PIN, log })).files.annotations.path, "utf8")) : null;
    const lb3b = h162().singles.map((s) => s.id);
    let r;
    if (part === "A") {
        let gpu = null;
        if (!headlessGpuSkipReason()) { configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h166Instance = inst;
            const dev = await (await inst.requestAdapter()).requestDevice(); gpu = { dev, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }; }
        r = await H.partA(graph, gpu, { rightLB3b: lb3b });
    } else if (part === "151") r = H.run151(graph, { log });
    else if (part === "154") r = H.run154(graph);
    else if (part === "155") r = H.run155(graph, { log });
    else if (part === "157") r = H.run157(graph, ann);
    else r = H.run163(graph, ann, { order: h162Reference().order, log });
    fs.writeFileSync(partFile(part), JSON.stringify({ round: "H166", part, ...r, seconds: (Date.now() - t0) / 1000 }) + "\n");
    console.log(`[h166] part ${part} written (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    exitCleanly(0);
} else if (args[0] === "grade") {
    const parts = {}; for (const k of H.PARTS) if (fs.existsSync(partFile(k))) parts[k] = JSON.parse(fs.readFileSync(partFile(k), "utf8"));
    const cks = H.checks(parts), r = { round: "H166", parts, checks: cks, verdict: H.verdictOf(parts, cks) };
    fs.writeFileSync(path.join(RES, "head-to-head166.json"), JSON.stringify(r) + "\n");
    for (const l of H.report(r)) console.log(l);
} else { console.log("usage: node tools/ship/headToHead166Cmd.mjs read --part A|151|154|155|157|163 | grade"); process.exitCode = 2; }
